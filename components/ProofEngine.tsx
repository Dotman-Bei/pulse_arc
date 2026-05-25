import { Opportunity } from "@/lib/engine";
import { Badge, DataRow, Label } from "./ui";

export function ProofEngine({ op }: { op: Opportunity }) {
  const rows: { label: string; value: number; sign: "+" | "-" }[] = [
    { label: "raw spread", value: op.rawSpreadPct, sign: "+" },
    { label: "swap fees", value: op.costs.swapFees, sign: "-" },
    { label: "slippage", value: op.costs.slippage, sign: "-" },
    { label: "gas", value: op.costs.gas, sign: "-" },
  ];
  if (op.costs.bridge > 0) rows.push({ label: "Arc settlement", value: op.costs.bridge, sign: "-" });
  rows.push({ label: "delay risk", value: op.costs.delayRisk, sign: "-" });

  const netColor = op.netProfit >= 0 ? "text-teal" : "text-red";

  return (
    <div className="bg-surface border border-border rounded-md p-5">
      <div className="flex items-center justify-between mb-3">
        <Label accent>PROOF ENGINE</Label>
        <Badge tone={op.verdict === "EXECUTE" ? "teal" : op.verdict === "REJECT" ? "red" : "blue"}>
          {op.verdict}
        </Badge>
      </div>
      <div className="font-mono text-[12px] leading-[1.95] text-text-muted">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between">
            <span>
              {row.sign === "-" ? "- " : ""}
              {row.label}:
            </span>
            <span className={row.sign === "+" ? "text-text" : ""}>
              {row.sign === "+" ? "+" : "-"}
              {row.value.toFixed(3)}%
            </span>
          </div>
        ))}
        <div className="border-t border-border my-2" />
        <div className="flex justify-between">
          <span className={netColor}>net profit:</span>
          <span className={`${netColor} font-medium`}>
            {op.netProfitPct >= 0 ? "+" : ""}
            {op.netProfitPct}% ({op.netProfit >= 0 ? "+" : ""}
            {op.netProfit} USDC)
          </span>
        </div>
      </div>
    </div>
  );
}

const shortAddress = (value: string) => `${value.slice(0, 6)}...${value.slice(-4)}`;

export function RouteThesis({ op }: { op: Opportunity }) {
  const btcLeg = op.path.find((token) => token === "WBTC" || token === "CBBTC");

  return (
    <div className="bg-surface border border-border rounded-md p-5">
      <div className="flex items-center justify-between mb-3">
        <Label accent>ROUTE THESIS</Label>
        <Badge tone={op.routeStrategy === "ETH_BTC_ARC_SETTLEMENT" ? "teal" : "ghost"}>
          {op.routeStrategy === "ETH_BTC_ARC_SETTLEMENT" ? "ETH/BTC" : "BASELINE"}
        </Badge>
      </div>
      <div className="space-y-1">
        <DataRow label="Strategy" value={op.routeLabel ?? "Live quote route"} />
        <DataRow label="Quote chain" value={op.chainName ?? "Unknown"} />
        <DataRow label="BTC leg" value={btcLeg ?? "None"} valueClass={btcLeg ? "text-teal" : "text-text-muted"} />
        <DataRow label="Settlement" value="USDC -> Arc USDC" />
      </div>
      <div className="bg-card rounded mt-3 px-3 py-2 text-[11px] text-text-muted leading-[1.6] italic">
        &quot;{op.routeSummary ?? "Pulse prices each hop, then subtracts Arc settlement costs before assigning a verdict."}&quot;
      </div>
    </div>
  );
}

export function SettlementRail({ op }: { op: Opportunity }) {
  if (!op.settlement) {
    return (
      <div className="bg-surface border border-border rounded-md p-5">
        <Label accent>ARC SETTLEMENT</Label>
        <p className="text-[12px] text-text-muted">No cross-chain settlement leg is attached to this route.</p>
      </div>
    );
  }

  const settlement = op.settlement;

  return (
    <div className="bg-surface border border-border rounded-md p-5">
      <div className="flex items-center justify-between mb-3">
        <Label accent>ARC SETTLEMENT</Label>
        <Badge tone="blue">{settlement.status}</Badge>
      </div>
      <div className="space-y-1">
        <DataRow label="Protocol" value={settlement.protocol} />
        <DataRow label="Route" value={`${settlement.sourceChain} -> ${settlement.destinationChain}`} />
        <DataRow label="Arc domain" value={settlement.destinationDomain.toString()} />
        <DataRow label="Asset" value={`${settlement.assetSymbol} / ${shortAddress(settlement.assetAddress)}`} />
        <DataRow label="Cost buffer" value={`${settlement.estimatedCostPct.toFixed(3)}%`} />
        <DataRow label="Delay risk" value={`${settlement.delayRiskPct.toFixed(3)}%`} />
        <DataRow label="Settlement ETA" value={`~${settlement.etaSeconds}s`} />
        <DataRow label="TokenMessenger" value={shortAddress(settlement.tokenMessenger)} />
      </div>
      <div className="bg-card rounded mt-3 px-3 py-2 text-[11px] text-text-muted leading-[1.6] italic">
        &quot;{settlement.reason}&quot;
      </div>
    </div>
  );
}

export function RouteSteps({ op }: { op: Opportunity }) {
  return (
    <div className="bg-surface border border-border rounded-md p-5">
      <Label accent>ROUTE STEPS</Label>
      <div className="space-y-2 mt-2">
        {op.steps.map((step, index) => (
          <div key={`${step.from}-${step.to}-${index}`} className="flex items-center gap-3 py-2 border-b border-border last:border-b-0">
            <span className="font-mono text-[10px] text-text-dim w-5">{index + 1}.</span>
            <span className="font-mono text-[13px] text-text">
              {step.from} -&gt; {step.to}
            </span>
            <span className="text-[10px] text-text-muted ml-auto truncate max-w-[150px]">
              {step.venue} / {step.chain}
            </span>
            <span className="font-mono text-[10px] text-text-dim w-24 text-right">
              rate {step.rate.toPrecision(4)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
