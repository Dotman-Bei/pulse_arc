"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Address, formatUnits, Hex } from "viem";
import {
  useAccount,
  useReadContract,
  useSendTransaction,
  useSwitchChain,
  useWaitForTransactionReceipt,
} from "wagmi";
import { PulseLogo } from "@/components/EkgLine";
import { Scout } from "@/components/Scout";
import { Badge, Label, StatCard } from "@/components/ui";
import { Footer } from "@/components/Footer";
import { WalletButton } from "@/components/WalletButton";
import { OpportunityCard } from "@/components/OpportunityCard";
import { ProofEngine, RouteSteps, RouteThesis, SettlementRail } from "@/components/ProofEngine";
import { AutopsyCard } from "@/components/AutopsyCard";
import { CctpFlow } from "@/components/CctpFlow";
import { Autopsy, buildAutopsy, ExecutionTx, Opportunity, QuoteProvider } from "@/lib/engine";
import { ARC_FAUCET_URL, ARC_USDC_PROOF_AMOUNT, erc20ProofAbi } from "@/lib/arc-usdc";
import { ARC_TESTNET, QUOTE_CHAINS } from "@/lib/tokens";

type Mode = "MANUAL" | "GUARDED";
type ScanState = "idle" | "loading" | "live" | "config" | "error";
type SupportedChainId = 1 | 10 | 8453 | 42161 | 5042002 | 11155111 | 84532;

interface ScanResponse {
  opportunities: Opportunity[];
  status: "LIVE" | "CONFIG_REQUIRED" | "ERROR";
  message?: string;
  provider: QuoteProvider;
  chainId: number;
  chainName: string;
  scannedAt: number;
}

interface PendingExecution {
  hash: Hex;
  op: Opportunity;
  tx: ExecutionTx;
  startedAt: number;
  chainId: SupportedChainId;
  chainName: string;
}

const TESTNET_CHAIN_ID = Number(process.env.NEXT_PUBLIC_PULSE_TESTNET_CHAIN_ID ?? ARC_TESTNET.id);
const AUTOPSY_STORAGE_KEY = "pulse.arc.autopsies.v1";

export default function DashboardPage() {
  const { address, chainId, isConnected } = useAccount();
  const { switchChainAsync, isPending: switchPending } = useSwitchChain();
  const { sendTransactionAsync, isPending: sendPending } = useSendTransaction();
  const {
    data: arcUsdcBalance,
    isLoading: arcBalanceLoading,
    refetch: refetchArcBalance,
  } = useReadContract({
    chainId: ARC_TESTNET.id as SupportedChainId,
    address: ARC_TESTNET.usdc.address,
    abi: erc20ProofAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  const [feed, setFeed] = useState<Opportunity[]>([]);
  const [autopsies, setAutopsies] = useState<Autopsy[]>([]);
  const [autopsiesLoaded, setAutopsiesLoaded] = useState(false);
  const [selected, setSelected] = useState<Opportunity | null>(null);
  const [mode, setMode] = useState<Mode>("MANUAL");
  const [scanning, setScanning] = useState(true);
  const [provider, setProvider] = useState<QuoteProvider>("0x");
  const [quoteChainId, setQuoteChainId] = useState(1);
  const [scanState, setScanState] = useState<ScanState>("idle");
  const [scanMessage, setScanMessage] = useState("");
  const [pendingExecution, setPendingExecution] = useState<PendingExecution | null>(null);
  const [executionError, setExecutionError] = useState("");

  const receipt = useWaitForTransactionReceipt({
    chainId: pendingExecution?.chainId,
    hash: pendingExecution?.hash,
    query: { enabled: Boolean(pendingExecution?.hash) },
  });

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AUTOPSY_STORAGE_KEY);
      if (saved) setAutopsies(JSON.parse(saved) as Autopsy[]);
    } catch {
      window.localStorage.removeItem(AUTOPSY_STORAGE_KEY);
    } finally {
      setAutopsiesLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!autopsiesLoaded) return;
    window.localStorage.setItem(AUTOPSY_STORAGE_KEY, JSON.stringify(autopsies.slice(0, 12)));
  }, [autopsies, autopsiesLoaded]);

  const loadOpportunities = useCallback(async () => {
    if (!isConnected || !address) {
      setScanState("idle");
      setScanMessage("Connect a wallet to request live router quotes.");
      return;
    }

    setScanState("loading");
    setScanMessage("");

    try {
      const params = new URLSearchParams({
        address,
        chainId: String(quoteChainId),
        provider,
      });
      const response = await fetch(`/api/opportunities?${params}`, { cache: "no-store" });
      const data = (await response.json()) as ScanResponse;

      if (!response.ok || data.status === "ERROR") {
        setScanState("error");
        setScanMessage(data.message ?? "Quote backend failed.");
        return;
      }

      if (data.status === "CONFIG_REQUIRED") {
        setScanState("config");
        setScanMessage(data.message ?? "Quote API key is not configured.");
        return;
      }

      setScanState("live");
      setScanMessage(`${data.provider} live on ${data.chainName}. ${data.opportunities.length} routes priced.`);
      setFeed((prev) => {
        const next = [...data.opportunities, ...prev];
        const seen = new Set<string>();
        return next.filter((op) => {
          if (seen.has(op.id)) return false;
          seen.add(op.id);
          return true;
        }).slice(0, 30);
      });

      const nextSelection =
        data.opportunities.find((op) => op.routeStrategy === "ETH_BTC_ARC_SETTLEMENT" && op.verdict === "EXECUTE") ??
        data.opportunities.find((op) => op.routeStrategy === "ETH_BTC_ARC_SETTLEMENT") ??
        data.opportunities.find((op) => op.verdict === "EXECUTE") ??
        data.opportunities[0];
      if (nextSelection) setSelected((current) => current ?? nextSelection);
    } catch (error) {
      setScanState("error");
      setScanMessage(error instanceof Error ? error.message : "Quote request failed.");
    }
  }, [address, isConnected, provider, quoteChainId]);

  useEffect(() => {
    if (!scanning) return;
    void loadOpportunities();
    const timer = window.setInterval(() => void loadOpportunities(), 15_000);
    return () => window.clearInterval(timer);
  }, [loadOpportunities, scanning]);

  useEffect(() => {
    if (!receipt.data || !pendingExecution) return;
    const executionTime = +((Date.now() - pendingExecution.startedAt) / 1000).toFixed(1);
    setAutopsies((items) => [
      buildAutopsy(pendingExecution.op, {
        txHash: pendingExecution.hash,
        status: receipt.data.status,
        chainName: pendingExecution.chainName,
        executionTime,
        explorerUrl: pendingExecution.tx.explorerUrl,
        assetSymbol: pendingExecution.tx.assetSymbol,
        assetAmount: pendingExecution.tx.assetAmount,
        assetDecimals: pendingExecution.tx.assetDecimals,
        recipient: pendingExecution.tx.recipient,
      }),
      ...items,
    ].slice(0, 8));
    void refetchArcBalance();
    setPendingExecution(null);
  }, [pendingExecution, receipt.data, refetchArcBalance]);

  const executeOnTestnet = async () => {
    if (!selected || !address) return;
    setExecutionError("");

    try {
      if (typeof arcUsdcBalance === "bigint" && arcUsdcBalance < ARC_USDC_PROOF_AMOUNT) {
        throw new Error("Arc USDC balance is too low for the proof transfer. Use the Circle faucet first.");
      }

      const response = await fetch("/api/execution/testnet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address,
          opportunityId: selected.id,
          path: selected.path,
          chainId: TESTNET_CHAIN_ID,
        }),
      });
      const data = (await response.json()) as { tx?: ExecutionTx; error?: string };
      if (!response.ok || !data.tx) throw new Error(data.error ?? "Could not prepare testnet transaction.");

      if (chainId !== data.tx.chainId) {
        await switchChainAsync({ chainId: data.tx.chainId as SupportedChainId });
      }

      const hash = await sendTransactionAsync({
        chainId: data.tx.chainId as SupportedChainId,
        to: data.tx.to as Address,
        data: data.tx.data,
        value: BigInt(data.tx.value),
      });

      setPendingExecution({
        hash,
        op: selected,
        tx: data.tx,
        startedAt: Date.now(),
        chainId: data.tx.chainId as SupportedChainId,
        chainName: data.tx.chainName,
      });
    } catch (error) {
      setExecutionError(error instanceof Error ? error.message : "Execution failed.");
    }
  };

  const stats = useMemo(() => {
    const executed = autopsies.filter((item) => item.status === "SUCCESS").length;
    const profit = autopsies.reduce((total, item) => total + item.actualProfit, 0);
    return {
      scanned: feed.length,
      executed,
      rejected: feed.filter((op) => op.verdict === "REJECT").length,
      simulated: feed.filter((op) => op.verdict === "SIMULATE").length,
      profit: +profit.toFixed(2),
    };
  }, [autopsies, feed]);

  const scoutState = useMemo<"alert" | "happy" | "rejected">(() => {
    const last = feed[0];
    if (!last || scanState === "loading") return "alert";
    if (last.verdict === "EXECUTE") return "happy";
    if (last.verdict === "REJECT") return "rejected";
    return "alert";
  }, [feed, scanState]);

  const walletLabel = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : "CONNECT WALLET";
  const arcHasProofBalance = typeof arcUsdcBalance === "bigint" && arcUsdcBalance >= ARC_USDC_PROOF_AMOUNT;
  const hasLiveSelectedQuote = selected?.quoteStatus === "LIVE" && scanState === "live";
  const executionBusy = sendPending || switchPending || Boolean(pendingExecution);
  const guardedChecks =
    mode === "MANUAL" ||
    Boolean(
      selected &&
        selected.verdict === "EXECUTE" &&
        selected.risk === "LOW" &&
        selected.confidence >= 80 &&
        selected.netProfit > 0.1 &&
        selected.routeStrategy === "ETH_BTC_ARC_SETTLEMENT",
    );
  const selectedCanExecute = selected?.verdict === "EXECUTE" && arcHasProofBalance && hasLiveSelectedQuote && guardedChecks;
  const executionButtonLabel = executionBusy
    ? "EXECUTING"
    : !selected
      ? "SELECT ROUTE"
      : !hasLiveSelectedQuote
        ? "LIVE QUOTE NEEDED"
        : selected.verdict !== "EXECUTE"
          ? `ROUTE ${selected.verdict}`
          : !arcHasProofBalance
            ? "NEED ARC USDC"
            : !guardedChecks
              ? "GUARDS BLOCKED"
              : "EXECUTE ARC USDC TRANSFER";
  const arcBalanceText =
    typeof arcUsdcBalance === "bigint"
      ? `${Number(formatUnits(arcUsdcBalance, ARC_TESTNET.usdc.decimals)).toFixed(6)} USDC`
      : arcBalanceLoading
        ? "Loading"
        : isConnected
          ? "Unavailable"
          : "Connect wallet";
  const arcNetworkReady = chainId === ARC_TESTNET.id;
  const readiness = [
    { label: "Wallet", ready: isConnected, detail: isConnected ? walletLabel : "Connect" },
    {
      label: "Quote API",
      ready: scanState === "live",
      detail: scanState === "config" ? "Key needed" : scanState === "live" ? "Live" : scanState === "error" ? "Error" : "Pending",
    },
    { label: "Arc Network", ready: arcNetworkReady, detail: arcNetworkReady ? "Ready" : "Switch" },
    { label: "ARC USDC", ready: arcHasProofBalance, detail: arcHasProofBalance ? arcBalanceText : "Faucet" },
    { label: "Opportunity", ready: hasLiveSelectedQuote, detail: hasLiveSelectedQuote ? selected.verdict : "None" },
    {
      label: mode,
      ready: guardedChecks,
      detail: mode === "MANUAL" ? "User armed" : guardedChecks ? "Guards pass" : "Guards fail",
    },
  ];

  const scoutStatusLabel =
    scanState === "loading"
      ? "PRICING ROUTES"
      : scanState === "live"
        ? "LIVE ROUTER QUOTES"
        : scanState === "config"
          ? "API KEY NEEDED"
          : scanState === "error"
            ? "QUOTE BACKEND ERROR"
            : "WALLET REQUIRED";

  return (
    <main className="min-h-screen bg-bg overflow-x-hidden">
      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="border-b border-border bg-bg/95 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 min-h-14 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 sm:gap-6 min-w-0">
            <Link href="/" className="shrink-0">
              <PulseLogo />
            </Link>
            <div className="hidden md:flex items-center gap-2 pl-6 border-l border-border">
              <span className={`w-1.5 h-1.5 rounded-full ${scanning && isConnected ? "bg-teal animate-pulse" : "bg-text-dim"}`} />
              <span className="font-mono text-[10px] tracking-[2px] text-text-muted">
                {scanning && isConnected ? "LIVE" : "PAUSED"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 min-w-0">
            <select
              value={quoteChainId}
              onChange={(event) => setQuoteChainId(Number(event.target.value))}
              className="max-w-[120px] sm:max-w-none bg-surface border border-border rounded px-2.5 py-1.5 font-mono text-[11px] text-text-muted outline-none hover:border-border-hi transition-colors"
            >
              {QUOTE_CHAINS.map((chain) => (
                <option key={chain.id} value={chain.id}>
                  {chain.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => setScanning((value) => !value)}
              title={scanning ? "Pause scanning" : "Resume scanning"}
              className="font-mono text-[10px] tracking-[1.5px] border border-border text-text-muted px-2.5 py-1.5 rounded hover:border-teal-dim hover:text-text transition-colors"
            >
              {scanning ? "PAUSE" : "RESUME"}
            </button>
            <WalletButton />

          </div>
        </div>

        {/* Secondary toolbar */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2 min-h-10 flex flex-wrap items-center justify-between gap-3 border-t border-border/60">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[9px] tracking-[2px] text-text-dim">QUOTE</span>
              <div className="flex items-center gap-0.5 bg-surface/60 border border-border rounded p-0.5">
                {(["0x"] as QuoteProvider[]).map((source) => (
                  <button
                    key={source}
                    onClick={() => setProvider(source)}
                    className={`font-mono text-[10px] tracking-[1.5px] px-2 py-1 rounded transition-colors ${
                      provider === source ? "bg-teal-bg text-teal" : "text-text-muted hover:text-text"
                    }`}
                  >
                    {source}
                  </button>
                ))}
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-[9px] tracking-[2px] text-text-dim">MODE</span>
              <div className="flex items-center gap-0.5 bg-surface/60 border border-border rounded p-0.5">
                {(["MANUAL", "GUARDED"] as Mode[]).map((item) => (
                  <button
                    key={item}
                    onClick={() => setMode(item)}
                    className={`font-mono text-[10px] tracking-[1.5px] px-2 py-1 rounded transition-colors ${
                      mode === item ? "bg-teal-bg text-teal" : "text-text-muted hover:text-text"
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {scanMessage && (
            <span className="hidden md:block font-mono text-[10px] text-text-dim truncate max-w-[60%]">
              {scanMessage}
            </span>
          )}
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* ── KPI strip ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-5 gap-3">
          <StatCard label="ROUTES SCANNED" value={stats.scanned.toLocaleString()} />
          <StatCard label="ARC USDC PROOFS" value={stats.executed.toString()} tone="teal" />
          <StatCard label="REJECTED" value={stats.rejected.toLocaleString()} tone="red" />
          <StatCard label="SIMULATED" value={stats.simulated.toString()} tone="amber" />
          <StatCard label="REALIZED PROFIT" value={`${stats.profit >= 0 ? "+" : ""}$${stats.profit}`} tone="teal" />
        </div>

        {/* ── Ops bar (readiness + Arc actions) ────────────────────────── */}
        <div className="bg-surface/70 border border-border rounded-md">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-border/60">
            <div className="flex flex-wrap items-center gap-3 min-w-0">
              <Badge tone={selectedCanExecute ? "teal" : "amber"}>
                {selectedCanExecute ? "READY" : "BLOCKED"}
              </Badge>
              <span className="text-[10px] tracking-[2px] text-text-muted">OPERATIONS</span>
              <span className="text-[10px] text-text-dim font-mono hidden sm:inline">
                ARC USDC · {arcBalanceText}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => switchChainAsync({ chainId: ARC_TESTNET.id as SupportedChainId })}
                disabled={!isConnected || switchPending || arcNetworkReady}
                className="font-mono text-[10px] tracking-[1.5px] border border-border text-text-muted px-2.5 py-1 rounded hover:border-teal-dim hover:text-text transition-colors disabled:opacity-45"
              >
                {arcNetworkReady ? "ON ARC" : "SWITCH TO ARC"}
              </button>
              <a
                href={ARC_FAUCET_URL}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[10px] tracking-[1.5px] bg-teal-bg border border-teal-dim text-teal px-2.5 py-1 rounded hover:bg-teal/10 transition-colors"
              >
                FAUCET
              </a>
            </div>
          </div>
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 sm:divide-x divide-border/60 border-t border-border/0">
            {readiness.map((item) => (
              <div key={item.label} className="px-4 py-2.5 border-t border-border/60 first:border-t-0 sm:border-t-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[1.5px] text-text-muted">{item.label}</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${item.ready ? "bg-teal" : "bg-amber"}`} />
                </div>
                <p className={`font-mono text-[11px] mt-1 truncate ${item.ready ? "text-teal" : "text-text-muted"}`}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Main grid ────────────────────────────────────────────────── */}
        <div className="grid lg:grid-cols-[minmax(0,1fr)_380px] gap-6 items-start">
          <section className="space-y-6 min-w-0">
            {selected ? (
              <>
                {/* Route summary card */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 px-4 sm:px-6 pt-5 pb-4 border-b border-border/60">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] tracking-[2px] text-text-muted">SELECTED ROUTE</span>
                        <span className="text-text-dim">·</span>
                        <span className="font-mono text-[10px] text-text-dim">
                          {selected.provider} / {selected.chainName}
                        </span>
                      </div>
                      <p className="font-display font-semibold text-xl sm:text-2xl text-white tracking-wider break-words">
                        {selected.path.join(" → ")}
                      </p>
                      <p className="text-[11px] text-teal mt-1.5">
                        {selected.routeLabel ?? "Live quote route"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="hidden sm:flex items-center gap-2 pr-3 border-r border-border">
                        <Scout state={scoutState} size={40} />
                        <div className="text-right">
                          <div className="font-display font-semibold text-[11px] text-white">Scout</div>
                          <div className="text-[9px] tracking-[1.5px] text-text-muted">{scoutStatusLabel}</div>
                        </div>
                      </div>
                      <Badge tone={selected.verdict === "EXECUTE" ? "teal" : selected.verdict === "REJECT" ? "red" : "blue"}>
                        {selected.verdict}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-4 gap-3 px-4 sm:px-6 py-4">
                    <StatCard label="START AMOUNT" value={`$${selected.startAmount}`} />
                    <StatCard label="EXPECTED OUT" value={`$${selected.expectedOutput}`} />
                    <StatCard
                      label="NET PROFIT"
                      value={`${selected.netProfit >= 0 ? "+" : ""}$${selected.netProfit}`}
                      tone={selected.netProfit >= 0 ? "teal" : "red"}
                    />
                    <StatCard
                      label="CONFIDENCE"
                      value={`${selected.confidence}%`}
                      tone={selected.confidence > 80 ? "teal" : selected.confidence > 60 ? "amber" : "red"}
                    />
                  </div>

                  <div className="px-4 sm:px-6 pb-5">
                    <div className="bg-surface rounded px-4 py-3 text-[12px] text-text-muted italic leading-[1.7] border-l-2 border-teal-dim">
                      Scout: &quot;{selected.reason}&quot;
                    </div>
                    {mode === "GUARDED" && (
                      <div className="mt-3 bg-surface rounded px-4 py-3 text-[11px] text-text-muted leading-[1.7] border border-border">
                        Guarded mode requires an EXECUTE verdict, LOW risk, at least 80% confidence, more than 0.1 USDC modeled net profit, and an ETH/BTC Arc settlement route.
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 px-4 sm:px-6 py-4 border-t border-border/60 bg-surface/30">
                    <button
                      onClick={executeOnTestnet}
                      disabled={!selectedCanExecute || !address || executionBusy}
                      className={`font-mono text-[12px] tracking-[1.5px] px-5 py-2.5 rounded font-medium transition-colors disabled:cursor-not-allowed ${
                        selectedCanExecute
                          ? "bg-teal text-bg hover:bg-teal-light"
                          : "bg-surface border border-border-hi text-text-muted opacity-75"
                      }`}
                    >
                      {executionButtonLabel}
                    </button>
                    {pendingExecution && (
                      <Badge tone="blue" className="self-center">
                        TX {pendingExecution.hash.slice(0, 8)}...
                      </Badge>
                    )}
                    <span className="md:ml-auto font-mono text-[10px] text-text-dim hidden md:inline">
                      Rail · {ARC_TESTNET.name} / {ARC_TESTNET.usdc.symbol}
                    </span>
                  </div>

                  {(executionError || receipt.error) && (
                    <div className="px-4 sm:px-6 pb-4">
                      <div className="bg-red-bg border border-red/40 rounded px-3 py-2 text-[11px] text-red">
                        {executionError || receipt.error?.message}
                      </div>
                    </div>
                  )}
                </div>

                {/* Detail grid */}
                <div className="grid xl:grid-cols-4 md:grid-cols-2 gap-4">
                  <RouteThesis op={selected} />
                  <ProofEngine op={selected} />
                  <SettlementRail op={selected} />
                  <RouteSteps op={selected} />
                </div>

                <CctpFlow selected={selected} liveQuoteReady={hasLiveSelectedQuote} />
              </>
            ) : (
              <div className="bg-card border border-border rounded-lg p-12 text-center">
                <Scout state="alert" size={140} />
                <p className="font-display font-semibold text-lg text-white mt-4 tracking-wider">
                  Scout is waiting for live liquidity.
                </p>
                <p className="text-text-muted text-sm mt-1">Connect a wallet and let the quote backend price routes.</p>
              </div>
            )}

            {/* Autopsies */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Label accent>RECENT AUTOPSIES</Label>
                  <span className="font-mono text-[10px] text-text-dim">{autopsies.length} logged</span>
                </div>
                {autopsies.length > 0 && (
                  <button
                    onClick={() => setAutopsies([])}
                    className="font-mono text-[10px] tracking-[1.5px] text-text-muted border border-border rounded px-2 py-1 hover:text-text hover:border-teal-dim"
                  >
                    CLEAR
                  </button>
                )}
              </div>
              {autopsies.length === 0 ? (
                <div className="bg-surface/60 border border-dashed border-border rounded-md p-6 text-center text-text-muted text-xs">
                  No on-chain execution proofs yet.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-3">
                  {autopsies.map((item) => (
                    <AutopsyCard key={item.id} a={item} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* ── Feed sidebar ──────────────────────────────────────────── */}
          <aside className="lg:sticky lg:top-[7.5rem]">
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${scanning && isConnected ? "bg-teal animate-pulse" : "bg-text-dim"}`} />
                  <span className="text-[10px] tracking-[2px] text-teal">OPPORTUNITY FEED</span>
                </div>
                <span className="font-mono text-[10px] text-text-dim">{feed.length}</span>
              </div>
              <div className="space-y-2 p-3 max-h-[calc(100vh-220px)] overflow-y-auto">
                {feed.length === 0 && (
                  <div className="bg-surface/60 border border-dashed border-border rounded-md p-6 text-center text-text-muted text-xs">
                    {scanState === "loading" ? "Requesting live router quotes..." : "No live opportunities loaded."}
                  </div>
                )}
                {feed.map((op) => (
                  <OpportunityCard key={op.id} op={op} onSelect={setSelected} />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </main>
  );
}
