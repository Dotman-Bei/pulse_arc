"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Connector, useAccount, useConnect, useDisconnect } from "wagmi";

function walletMeta(connector: Connector): { name: string; icon: string } {
  const id = connector.id.toLowerCase();
  const name = connector.name;

  if (id.includes("metamask") || name.toLowerCase().includes("metamask")) {
    return { name: "MetaMask", icon: "🦊" };
  }
  if (id.includes("coinbase") || name.toLowerCase().includes("coinbase")) {
    return { name: "Coinbase Wallet", icon: "🔵" };
  }
  if (id.includes("walletconnect") || name.toLowerCase().includes("walletconnect")) {
    return { name: "WalletConnect", icon: "🔗" };
  }
  if (id.includes("safe")) {
    return { name: "Safe", icon: "🛡️" };
  }
  if (id === "injected") {
    return { name: "Browser Wallet", icon: "🌐" };
  }
  return { name, icon: "👛" };
}

interface WalletButtonProps {
  className?: string;
  size?: "sm" | "md";
}

export function WalletButton({ className = "", size = "sm" }: WalletButtonProps) {
  const { address, isConnected, connector: activeConnector, chain } = useAccount();
  const { connect, connectors, isPending, error } = useConnect();
  const { disconnect } = useDisconnect();
  const [open, setOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const uniqueConnectors = useMemo(() => {
    const seen = new Set<string>();
    return connectors.filter((c) => {
      const key = walletMeta(c).name;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [connectors]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", handler);

    const scrollY = window.scrollY;
    const prev = {
      htmlOverflow: document.documentElement.style.overflow,
      bodyOverflow: document.body.style.overflow,
      bodyPosition: document.body.style.position,
      bodyTop: document.body.style.top,
      bodyWidth: document.body.style.width,
    };
    // Lock both html and body; pin body to current scroll so iOS / mobile don't bleed scroll into the page.
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";

    return () => {
      document.removeEventListener("keydown", handler);
      document.documentElement.style.overflow = prev.htmlOverflow;
      document.body.style.overflow = prev.bodyOverflow;
      document.body.style.position = prev.bodyPosition;
      document.body.style.top = prev.bodyTop;
      document.body.style.width = prev.bodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [open]);

  useEffect(() => {
    if (isConnected) {
      setOpen(false);
      setPendingId(null);
    }
  }, [isConnected]);

  const label = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "CONNECT WALLET";

  const sizeClass =
    size === "md"
      ? "px-4 py-2 text-[12px]"
      : "px-3 py-1.5 text-[11px]";

  const modal = open && mounted
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          onClick={() => setOpen(false)}
          style={{ animation: "wallet-fade 180ms ease-out forwards" }}
        >
          <div
            className="absolute inset-0 bg-bg-deep/85"
            style={{ backdropFilter: "blur(16px) saturate(140%)", WebkitBackdropFilter: "blur(16px) saturate(140%)" }}
          />
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[420px] max-h-[calc(100dvh-2rem)] overflow-y-auto bg-card border border-border-hi rounded-xl shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8),0_0_60px_-30px_rgba(45,224,166,0.25)]"
            style={{ animation: "wallet-pop 260ms cubic-bezier(0.2,0.7,0.2,1) forwards" }}
          >
            {/* Accent line */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-teal/60 to-transparent" />

            <div className="flex items-start justify-between px-5 sm:px-6 pt-5 pb-4 border-b border-border">
              <div>
                <div className="font-mono text-[10px] tracking-[2.5px] text-teal inline-flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-teal animate-breathe" />
                  {isConnected ? "WALLET CONNECTED" : "CONNECT A WALLET"}
                </div>
                <div
                  className="font-display text-white text-2xl sm:text-[26px] mt-1.5 leading-tight"
                  style={{ fontWeight: 360 }}
                >
                  {isConnected ? (
                    <>Your <span className="italic text-teal">account</span></>
                  ) : (
                    <>Choose a <span className="italic text-teal">provider</span></>
                  )}
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="shrink-0 w-8 h-8 -mt-1 -mr-2 flex items-center justify-center text-text-muted hover:text-text hover:bg-surface rounded-md transition-colors text-lg leading-none"
              >
                ×
              </button>
            </div>

            {isConnected ? (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="bg-surface border border-border rounded-lg px-4 py-3">
                  <div className="text-[10px] tracking-[1.5px] text-text-muted mb-1.5">ADDRESS</div>
                  <div className="font-mono text-[12px] sm:text-[13px] text-text break-all leading-relaxed">
                    {address}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-surface border border-border rounded-lg px-3 py-2.5">
                    <div className="text-[10px] tracking-[1.5px] text-text-muted">NETWORK</div>
                    <div className="font-mono text-[12px] text-text mt-0.5 truncate">
                      {chain?.name ?? "Unknown"}
                    </div>
                  </div>
                  <div className="bg-surface border border-border rounded-lg px-3 py-2.5">
                    <div className="text-[10px] tracking-[1.5px] text-text-muted">PROVIDER</div>
                    <div className="font-mono text-[12px] text-text mt-0.5 truncate">
                      {activeConnector ? walletMeta(activeConnector).name : "—"}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    disconnect();
                    setOpen(false);
                  }}
                  className="w-full font-mono text-[11px] tracking-[1.5px] bg-red-bg border border-red/40 text-red px-4 py-3 rounded-lg hover:bg-red/15 hover:border-red/60 transition-colors"
                >
                  DISCONNECT WALLET
                </button>
              </div>
            ) : (
              <div className="p-3 sm:p-4 space-y-2">
                {uniqueConnectors.map((c) => {
                  const meta = walletMeta(c);
                  const isThisPending = isPending && pendingId === c.id;
                  return (
                    <button
                      key={c.uid ?? c.id}
                      disabled={isPending}
                      onClick={() => {
                        setPendingId(c.id);
                        connect({ connector: c });
                      }}
                      className="group w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-lg border border-border bg-surface/60 hover:border-teal/40 hover:bg-teal-bg/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="text-xl leading-none shrink-0">{meta.icon}</span>
                        <span className="font-mono text-[13px] text-text truncate">{meta.name}</span>
                      </span>
                      <span className="font-mono text-[10px] tracking-[1.5px] text-text-dim group-hover:text-teal transition-colors shrink-0">
                        {isThisPending ? "CONNECTING…" : "CONNECT →"}
                      </span>
                    </button>
                  );
                })}
                {error && (
                  <div className="bg-red-bg border border-red/40 rounded-lg px-3 py-2.5 text-[11px] text-red mt-2 leading-relaxed">
                    {error.message}
                  </div>
                )}
                <p className="text-[10px] text-text-dim leading-[1.7] px-2 pt-3 pb-1">
                  By connecting, you agree to Pulse&apos;s Terms and Privacy.
                  Pulse never holds custody of your funds.
                </p>
              </div>
            )}
          </div>

          <style jsx>{`
            @keyframes wallet-fade {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes wallet-pop {
              from { opacity: 0; transform: translateY(8px) scale(0.97); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
          `}</style>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`font-mono tracking-[1.5px] rounded font-medium transition-colors ${sizeClass} ${
          isConnected
            ? "border border-teal-dim bg-teal-bg text-teal hover:bg-teal/10"
            : "bg-teal text-bg hover:bg-teal-light"
        } ${className}`}
      >
        {isConnected ? (
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse" />
            {label}
          </span>
        ) : (
          label
        )}
      </button>
      {modal}
    </>
  );
}
