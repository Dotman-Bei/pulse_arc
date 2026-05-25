import { Autopsy } from "@/lib/engine";
import { Badge, DataRow } from "./ui";

const formatProofAmount = (amount?: string, decimals?: number, symbol?: string) => {
  if (!amount || decimals === undefined) return symbol ?? "ARC USDC";
  const padded = amount.padStart(decimals + 1, "0");
  const whole = padded.slice(0, -decimals) || "0";
  const fraction = padded.slice(-decimals).replace(/0+$/, "");
  return `${whole}${fraction ? `.${fraction}` : ""} ${symbol ?? "ARC USDC"}`;
};

export function AutopsyCard({ a }: { a: Autopsy }) {
  const explorerHref = a.explorerUrl && a.txHash ? `${a.explorerUrl}/tx/${a.txHash}` : undefined;

  return (
    <div className="bg-card border border-border border-l-[3px] border-l-blue rounded-lg p-4 animate-slidein">
      <div className="flex justify-between items-center mb-2.5">
        <Badge tone="blue">AUTOPSY</Badge>
        <Badge tone={a.status === "SUCCESS" ? "teal" : "red"} className="!text-[9px]">
          {a.status}
        </Badge>
      </div>
      <p className="text-[13px] font-medium text-text mb-2.5 truncate">{a.path.join(" -> ")}</p>
      <DataRow label="Expected profit" value={`${a.expectedProfit >= 0 ? "+" : ""}${a.expectedProfit} USDC`} />
      <DataRow
        label="Actual profit"
        value={`${a.actualProfit >= 0 ? "+" : ""}${a.actualProfit} USDC`}
        valueClass={a.actualProfit >= 0 ? "text-teal" : "text-red"}
      />
      <DataRow
        label="Variance"
        value={`${a.variance >= 0 ? "+" : ""}${a.variance}`}
        valueClass={a.variance >= 0 ? "text-teal" : "text-red"}
      />
      <DataRow label="Execution time" value={`${a.executionTime}s`} />
      {a.assetSymbol && <DataRow label="Proof transfer" value={formatProofAmount(a.assetAmount, a.assetDecimals, a.assetSymbol)} />}
      {a.recipient && <DataRow label="Recipient" value={`${a.recipient.slice(0, 10)}...${a.recipient.slice(-6)}`} />}
      {a.txHash && (
        <DataRow
          label={a.chainName ?? "Tx"}
          value={
            explorerHref ? (
              <a href={explorerHref} target="_blank" rel="noreferrer" className="text-blue hover:text-teal">
                {a.txHash.slice(0, 10)}...{a.txHash.slice(-6)}
              </a>
            ) : (
              `${a.txHash.slice(0, 10)}...${a.txHash.slice(-6)}`
            )
          }
        />
      )}
      <div className="bg-surface rounded mt-2.5 px-3 py-2 text-[11px] text-text-muted leading-[1.6] italic">
        &quot;{a.reason}&quot;
      </div>
    </div>
  );
}
