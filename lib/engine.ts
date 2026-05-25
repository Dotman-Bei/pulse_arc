export type Verdict = "EXECUTE" | "REJECT" | "SIMULATE";
export type Risk = "LOW" | "MEDIUM" | "HIGH";
export type QuoteProvider = "0x" | "1inch";
export type RouteStrategy = "ETH_BTC_ARC_SETTLEMENT" | "DIRECT_ROUND_TRIP" | "STABLE_ETH_ARC";

export interface RouteStep {
  from: string;
  to: string;
  venue: string;
  chain: string;
  rate: number;
  fee: number;
  slippage: number;
  sellAmount?: string;
  buyAmount?: string;
}

export interface CostBreakdown {
  swapFees: number;
  slippage: number;
  gas: number;
  bridge: number;
  delayRisk: number;
}

export interface ExecutionTx {
  chainId: number;
  chainName: string;
  to: `0x${string}`;
  data: `0x${string}`;
  value: string;
  description: string;
  assetSymbol?: string;
  assetAddress?: `0x${string}`;
  assetAmount?: string;
  assetDecimals?: number;
  recipient?: `0x${string}`;
  explorerUrl?: string;
}

export interface SettlementLeg {
  protocol: "CCTP/Gateway";
  status: "MODELED" | "READY" | "EXECUTED";
  sourceChain: string;
  destinationChain: string;
  destinationDomain: number;
  assetSymbol: string;
  assetAddress: `0x${string}`;
  estimatedCostPct: number;
  delayRiskPct: number;
  etaSeconds: number;
  tokenMessenger: `0x${string}`;
  messageTransmitter: `0x${string}`;
  tokenMinter: `0x${string}`;
  gatewayWallet: `0x${string}`;
  reason: string;
}

export interface Opportunity {
  id: string;
  routeId?: string;
  routeLabel?: string;
  routeStrategy?: RouteStrategy;
  routeSummary?: string;
  path: string[];
  steps: RouteStep[];
  startAmount: number;
  expectedOutput: number;
  rawSpreadPct: number;
  netProfit: number;
  netProfitPct: number;
  costs: CostBreakdown;
  confidence: number;
  risk: Risk;
  verdict: Verdict;
  reason: string;
  killedBy?: string;
  etaSeconds: number;
  detectedAt: number;
  chainId?: number;
  chainName?: string;
  provider?: QuoteProvider;
  quoteStatus?: "LIVE" | "CONFIG_REQUIRED" | "NO_LIQUIDITY" | "ERROR";
  settlement?: SettlementLeg;
  executableTx?: ExecutionTx;
}

export interface Autopsy {
  id: string;
  opportunityId: string;
  path: string[];
  expectedProfit: number;
  actualProfit: number;
  variance: number;
  executionTime: number;
  status: "SUCCESS" | "FAILED";
  reason: string;
  completedAt: number;
  txHash?: `0x${string}`;
  chainName?: string;
  explorerUrl?: string;
  assetSymbol?: string;
  assetAmount?: string;
  assetDecimals?: number;
  recipient?: `0x${string}`;
}

export function buildAutopsy(
  op: Opportunity,
  receipt?: {
    txHash?: `0x${string}`;
    status?: "success" | "reverted";
    chainName?: string;
    executionTime?: number;
    explorerUrl?: string;
    assetSymbol?: string;
    assetAmount?: string;
    assetDecimals?: number;
    recipient?: `0x${string}`;
  },
): Autopsy {
  const actualProfit = receipt?.status === "success" ? 0 : -Math.abs(op.costs.gas * op.startAmount) / 100;
  const roundedActual = +actualProfit.toFixed(2);
  const variance = +(roundedActual - op.netProfit).toFixed(2);

  return {
    id: `aut_${op.id}_${receipt?.txHash?.slice(2, 10) ?? Date.now()}`,
    opportunityId: op.id,
    path: op.path,
    expectedProfit: op.netProfit,
    actualProfit: roundedActual,
    variance,
    executionTime: receipt?.executionTime ?? op.etaSeconds,
    status: receipt?.status === "reverted" ? "FAILED" : "SUCCESS",
    reason:
      receipt?.status === "reverted"
        ? "The ARC USDC testnet proof reverted. Pulse kept the quote in simulation mode and did not assume profit."
        : "ARC USDC transfer proof confirmed on testnet. Mainnet liquidity quotes stayed server-side, and no production capital moved.",
    completedAt: Date.now(),
    txHash: receipt?.txHash,
    chainName: receipt?.chainName ?? op.chainName,
    explorerUrl: receipt?.explorerUrl,
    assetSymbol: receipt?.assetSymbol,
    assetAmount: receipt?.assetAmount,
    assetDecimals: receipt?.assetDecimals,
    recipient: receipt?.recipient,
  };
}
