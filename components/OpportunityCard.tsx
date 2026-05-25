import { Opportunity } from "@/lib/engine";
import { Badge, DataRow } from "./ui";

export function OpportunityCard({ op, onSelect }: { op: Opportunity; onSelect?: (op: Opportunity) => void }) {
  const borderClass =
    op.verdict === "EXECUTE"
      ? "border-l-teal"
      : op.verdict === "REJECT"
        ? "border-l-red"
        : "border-l-blue";

  const verdictBadge =
    op.verdict === "EXECUTE" ? (
      <Badge tone="teal">EXECUTE</Badge>
    ) : op.verdict === "REJECT" ? (
      <Badge tone="red">REJECTED</Badge>
    ) : (
      <Badge tone="blue">SIMULATE</Badge>
    );

  const riskTone = op.risk === "LOW" ? "teal" : op.risk === "MEDIUM" ? "amber" : "red";

  return (
    <button
      onClick={() => onSelect?.(op)}
      className={`text-left bg-card border border-border border-l-[3px] ${borderClass} rounded-lg p-4 hover:border-border-hi transition-colors w-full min-w-0 animate-slidein`}
    >
      <div className="flex justify-between items-center mb-2.5">
        {verdictBadge}
        <span className="text-[10px] text-text-muted">~{op.etaSeconds}s</span>
      </div>
      <p className="text-[10px] text-text-dim tracking-[1px] mb-0.5">
        {op.provider ?? "router"} / {op.chainName ?? "chain"}
      </p>
      <div className="flex items-center gap-2 mb-2.5 min-w-0">
        <p className="text-[13px] font-medium text-text truncate min-w-0">{op.path.join(" -> ")}</p>
        {op.routeStrategy === "ETH_BTC_ARC_SETTLEMENT" && (
          <Badge tone="teal" className="!text-[8px] shrink-0">
            ETH/BTC
          </Badge>
        )}
      </div>
      {op.routeLabel && <DataRow label="Strategy" value={op.routeLabel} />}
      <DataRow label="Raw spread" value={`${op.rawSpreadPct >= 0 ? "+" : ""}${op.rawSpreadPct}%`} />
      <DataRow
        label="Net profit"
        value={`${op.netProfit >= 0 ? "+" : ""}${op.netProfit} USDC`}
        valueClass={op.netProfit >= 0 ? "text-teal" : "text-red"}
      />
      {op.verdict === "REJECT" && op.killedBy ? (
        <DataRow label="Killed by" value={op.killedBy} valueClass="text-red" />
      ) : (
        <DataRow label="Confidence" value={`${op.confidence}%`} />
      )}
      <DataRow
        label="Risk"
        value={
          <Badge tone={riskTone as "teal" | "amber" | "red"} className="!text-[9px]">
            {op.risk}
          </Badge>
        }
      />
      <div className="bg-surface rounded mt-2.5 px-3 py-2 text-[11px] text-text-muted leading-[1.6] italic">
        &quot;{op.reason}&quot;
      </div>
    </button>
  );
}
