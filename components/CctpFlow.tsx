"use client";

import { useMemo, useState } from "react";
import { formatUnits, Hex } from "viem";
import { useAccount, usePublicClient, useReadContract, useSendTransaction, useSwitchChain } from "wagmi";
import {
  CCTP_ARC_DESTINATION,
  CCTP_BURN_AMOUNT,
  CCTP_TESTNET_SOURCES,
  CctpChain,
  cctpErc20Abi,
} from "@/lib/cctp";
import { ExecutionTx, Opportunity } from "@/lib/engine";
import { Badge, DataRow, Label } from "./ui";

type SupportedChainId = 1 | 10 | 8453 | 42161 | 5042002 | 11155111 | 84532;
type StageState = "idle" | "running" | "done" | "error";

interface CctpPrepareResponse {
  source: CctpChain;
  destination: CctpChain;
  amount: string;
  approveTx: ExecutionTx;
  burnTx: ExecutionTx;
}

interface CctpAttestationResponse {
  status: string;
  message?: `0x${string}`;
  attestation?: `0x${string}`;
  error?: string;
}

async function readJsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(text.startsWith("<!DOCTYPE") ? "Server returned an HTML error page. Check the dev server console and retry." : text);
  }
}

const stageTone = (state: StageState) => {
  if (state === "done") return "teal";
  if (state === "running") return "blue";
  if (state === "error") return "red";
  return "ghost";
};

const shortHash = (value?: string) => (value ? `${value.slice(0, 10)}...${value.slice(-6)}` : "-");
const ATTESTATION_POLL_INTERVAL_MS = 10_000;
const ATTESTATION_MAX_WAIT_MS = 25 * 60 * 1000;

export function CctpFlow({
  selected,
  liveQuoteReady,
}: {
  selected: Opportunity | null;
  liveQuoteReady: boolean;
}) {
  const { address, chainId, isConnected } = useAccount();
  const { switchChainAsync, isPending: switchPending } = useSwitchChain();
  const { sendTransactionAsync, isPending: sendPending } = useSendTransaction();
  const [sourceChainId, setSourceChainId] = useState<11155111 | 84532>(84532);
  const source = useMemo(() => CCTP_TESTNET_SOURCES.find((item) => item.id === sourceChainId)!, [sourceChainId]);
  const sourceClient = usePublicClient({ chainId: sourceChainId });
  const arcClient = usePublicClient({ chainId: CCTP_ARC_DESTINATION.id });

  const [stages, setStages] = useState<Record<string, StageState>>({
    approve: "idle",
    burn: "idle",
    attestation: "idle",
    mint: "idle",
  });
  const [hashes, setHashes] = useState<Record<string, Hex | undefined>>({});
  const [error, setError] = useState("");
  const [attestationStatus, setAttestationStatus] = useState("idle");

  const {
    data: sourceBalance,
    isLoading: balanceLoading,
    refetch: refetchSourceBalance,
  } = useReadContract({
    chainId: source.id,
    address: source.usdc.address,
    abi: cctpErc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(address) },
  });

  const {
    data: sourceAllowance,
    refetch: refetchAllowance,
  } = useReadContract({
    chainId: source.id,
    address: source.usdc.address,
    abi: cctpErc20Abi,
    functionName: "allowance",
    args: address ? [address, source.tokenMessenger] : undefined,
    query: { enabled: Boolean(address) },
  });

  const sourceBalanceText =
    typeof sourceBalance === "bigint"
      ? `${formatUnits(sourceBalance, source.usdc.decimals)} ${source.usdc.symbol}`
      : balanceLoading
        ? "Loading"
        : isConnected
          ? "Unavailable"
          : "Connect wallet";
  const allowanceReady = typeof sourceAllowance === "bigint" && sourceAllowance >= CCTP_BURN_AMOUNT;
  const balanceReady = typeof sourceBalance === "bigint" && sourceBalance >= CCTP_BURN_AMOUNT;
  const cctpReady = isConnected && liveQuoteReady && Boolean(selected) && balanceReady;
  const busy = sendPending || switchPending || Object.values(stages).includes("running");

  const setStage = (stage: string, state: StageState) => setStages((current) => ({ ...current, [stage]: state }));

  const waitForReceipt = async (targetChainId: SupportedChainId, hash: Hex) => {
    const client = targetChainId === CCTP_ARC_DESTINATION.id ? arcClient : sourceClient;
    if (!client) throw new Error("No public client available for transaction receipt polling.");
    const receipt = await client.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error(`Transaction reverted: ${hash}`);
    return receipt;
  };

  const sendPreparedTx = async (tx: ExecutionTx) => {
    if (chainId !== tx.chainId) {
      await switchChainAsync({ chainId: tx.chainId as SupportedChainId });
    }
    return sendTransactionAsync({
      chainId: tx.chainId as SupportedChainId,
      to: tx.to,
      data: tx.data,
      value: BigInt(tx.value),
    });
  };

  const pollAttestation = async (sourceDomain: number, burnHash: Hex) => {
    const startedAt = Date.now();

    while (Date.now() - startedAt < ATTESTATION_MAX_WAIT_MS) {
      const response = await fetch(`/api/cctp/attestation?sourceDomain=${sourceDomain}&txHash=${burnHash}`, {
        cache: "no-store",
      });
      const data = await readJsonResponse<CctpAttestationResponse>(response);

      if (response.status === 404) {
        setAttestationStatus("waiting for Iris");
        await new Promise((resolve) => window.setTimeout(resolve, ATTESTATION_POLL_INTERVAL_MS));
        continue;
      }

      if (response.status === 429) {
        setAttestationStatus("rate limited");
        await new Promise((resolve) => window.setTimeout(resolve, 60_000));
        continue;
      }

      setAttestationStatus(data.status ?? "pending");

      if (response.ok && data.message && data.attestation && data.status?.toLowerCase() === "complete") {
        return data;
      }

      await new Promise((resolve) => window.setTimeout(resolve, ATTESTATION_POLL_INTERVAL_MS));
    }

    throw new Error(
      "Timed out waiting for Circle attestation. Standard CCTP finality on Base/Sepolia can take 15-25 minutes; keep the burn hash and retry attestation.",
    );
  };

  const runCctp = async () => {
    if (!address || !selected) return;
    setError("");
    setAttestationStatus("idle");
    setStages({ approve: "idle", burn: "idle", attestation: "idle", mint: "idle" });
    setHashes({});

    try {
      if (!liveQuoteReady) throw new Error("A live priced opportunity is required before CCTP execution.");
      if (!balanceReady) throw new Error(`You need at least ${formatUnits(CCTP_BURN_AMOUNT, source.usdc.decimals)} ${source.usdc.symbol} on ${source.name}.`);

      const prepareResponse = await fetch("/api/cctp/prepare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, sourceChainId }),
      });
      const prepared = await readJsonResponse<CctpPrepareResponse & { error?: string }>(prepareResponse);
      if (!prepareResponse.ok) throw new Error(prepared.error ?? "Could not prepare CCTP transactions.");

      if (!allowanceReady) {
        setStage("approve", "running");
        const approveHash = await sendPreparedTx(prepared.approveTx);
        setHashes((current) => ({ ...current, approve: approveHash }));
        await waitForReceipt(prepared.approveTx.chainId as SupportedChainId, approveHash);
        await refetchAllowance();
        setStage("approve", "done");
      } else {
        setStage("approve", "done");
      }

      setStage("burn", "running");
      const burnHash = await sendPreparedTx(prepared.burnTx);
      setHashes((current) => ({ ...current, burn: burnHash }));
      await waitForReceipt(prepared.burnTx.chainId as SupportedChainId, burnHash);
      await refetchSourceBalance();
      setStage("burn", "done");

      setStage("attestation", "running");
      const attestation = await pollAttestation(prepared.source.domain, burnHash);
      setStage("attestation", "done");

      setStage("mint", "running");
      const receiveResponse = await fetch("/api/cctp/receive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: attestation.message,
          attestation: attestation.attestation,
          recipient: address,
          amount: prepared.amount,
        }),
      });
      const receiveData = await readJsonResponse<{ tx?: ExecutionTx; error?: string }>(receiveResponse);
      if (!receiveResponse.ok || !receiveData.tx) throw new Error(receiveData.error ?? "Could not prepare Arc receive transaction.");

      const mintHash = await sendPreparedTx(receiveData.tx);
      setHashes((current) => ({ ...current, mint: mintHash }));
      await waitForReceipt(receiveData.tx.chainId as SupportedChainId, mintHash);
      setStage("mint", "done");
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "CCTP execution failed.";
      const runningStage = Object.entries(stages).find(([, state]) => state === "running")?.[0];
      if (runningStage) setStage(runningStage, "error");
      setError(message);
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-5">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <Label accent>CCTP TO ARC</Label>
          <p className="text-[12px] text-text-muted">
            Burn testnet USDC on the source chain, wait for Circle attestation, then mint ARC USDC.
          </p>
        </div>
        <Badge tone={cctpReady ? "teal" : "amber"}>{cctpReady ? "READY" : "BLOCKED"}</Badge>
      </div>

      <div className="grid md:grid-cols-4 gap-3 mb-4">
        <div className="bg-surface border border-border rounded p-3">
          <p className="text-[10px] tracking-[1.5px] text-text-muted mb-1">SOURCE</p>
          <select
            value={sourceChainId}
            onChange={(event) => setSourceChainId(Number(event.target.value) as 11155111 | 84532)}
            className="w-full bg-card border border-border-hi rounded px-2 py-2 font-mono text-[11px] text-text outline-none"
          >
            {CCTP_TESTNET_SOURCES.map((chain) => (
              <option key={chain.id} value={chain.id}>
                {chain.name}
              </option>
            ))}
          </select>
        </div>
        <div className="bg-surface border border-border rounded p-3">
          <p className="text-[10px] tracking-[1.5px] text-text-muted mb-1">BURN AMOUNT</p>
          <p className="font-mono text-[13px] text-text">{formatUnits(CCTP_BURN_AMOUNT, source.usdc.decimals)} USDC</p>
        </div>
        <div className="bg-surface border border-border rounded p-3">
          <p className="text-[10px] tracking-[1.5px] text-text-muted mb-1">SOURCE BALANCE</p>
          <p className={`font-mono text-[13px] ${balanceReady ? "text-teal" : "text-amber"}`}>{sourceBalanceText}</p>
        </div>
        <div className="bg-surface border border-border rounded p-3">
          <p className="text-[10px] tracking-[1.5px] text-text-muted mb-1">DESTINATION</p>
          <p className="font-mono text-[13px] text-teal">Arc domain {CCTP_ARC_DESTINATION.domain}</p>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-2 mb-4">
        {[
          ["approve", "USDC approval"],
          ["burn", "Source burn"],
          ["attestation", "Attestation"],
          ["mint", "Arc mint"],
        ].map(([key, label]) => (
          <div key={key} className="bg-surface border border-border rounded p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] tracking-[1.5px] text-text-muted">{label}</span>
              <Badge tone={stageTone(stages[key]) as "teal" | "blue" | "red" | "ghost"} className="!text-[8px]">
                {stages[key]}
              </Badge>
            </div>
            <p className="font-mono text-[11px] text-text-dim mt-2 truncate">
              {key === "attestation" ? attestationStatus : shortHash(hashes[key])}
            </p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-3 mb-4">
        <div className="bg-surface border border-border rounded p-3">
          <DataRow label="TokenMessenger" value={`${source.tokenMessenger.slice(0, 10)}...${source.tokenMessenger.slice(-6)}`} />
          <DataRow label="MessageTransmitter" value={`${CCTP_ARC_DESTINATION.messageTransmitter.slice(0, 10)}...${CCTP_ARC_DESTINATION.messageTransmitter.slice(-6)}`} />
          <DataRow label="Allowance" value={allowanceReady ? "Ready" : "Approval needed"} valueClass={allowanceReady ? "text-teal" : "text-amber"} />
        </div>
        <div className="bg-surface border border-border rounded p-3 text-[11px] text-text-muted leading-[1.6]">
          This path uses Circle sandbox attestations. Standard finality can take 15-25 minutes on L2 testnets.
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={runCctp}
          disabled={!cctpReady || busy}
          className="font-mono text-[12px] tracking-[1.5px] bg-teal text-bg px-5 py-3 rounded font-medium hover:bg-teal-light transition-colors disabled:opacity-45 disabled:hover:bg-teal"
        >
          {busy ? "CCTP RUNNING" : "RUN CCTP TO ARC"}
        </button>
        {!balanceReady && isConnected && (
          <a
            href="https://faucet.circle.com"
            target="_blank"
            rel="noreferrer"
            className="font-mono text-[12px] tracking-[1.5px] border border-border-hi text-text px-5 py-3 rounded hover:border-teal-dim transition-colors"
          >
            GET TESTNET USDC
          </a>
        )}
      </div>

      {error && (
        <div className="mt-3 bg-red-bg border border-red/40 rounded px-3 py-2 text-[11px] text-red">
          {error}
        </div>
      )}
    </div>
  );
}
