import { formatUnits, isAddress, parseUnits } from "viem";
import { Opportunity, QuoteProvider, Risk, RouteStep, Verdict } from "@/lib/engine";
import { buildArcSettlementLeg } from "@/lib/settlement";
import { getQuoteChain, QuoteChain, RouteTemplate, TokenDefinition } from "@/lib/tokens";

const DEFAULT_PROVIDER: QuoteProvider =
  process.env.PULSE_QUOTE_PROVIDER === "1inch" ? "1inch" : "0x";
const TRADE_SIZES = [100];
const MAX_OPPORTUNITIES = 6;
const MAX_SCAN_CANDIDATES = 8;
const SLIPPAGE_BPS = 50;
const QUOTE_THROTTLE_MS = 300;

type HexAddress = `0x${string}`;

interface ScanResult {
  opportunities: Opportunity[];
  status: "LIVE" | "CONFIG_REQUIRED" | "ERROR";
  message?: string;
  provider: QuoteProvider;
  chainId: number;
  chainName: string;
  scannedAt: number;
}

interface QuoteStep {
  sellAmount: string;
  buyAmount: string;
  sources: string[];
  gasUnits?: number;
}

class QuoteConfigError extends Error {}
class NoLiquidityError extends Error {}

export async function scanLiveOpportunities({
  address,
  chainId,
  provider = DEFAULT_PROVIDER,
}: {
  address: string;
  chainId: number;
  provider?: QuoteProvider;
}): Promise<ScanResult> {
  if (!isAddress(address)) {
    return {
      opportunities: [],
      status: "ERROR",
      message: "Connect a valid EVM wallet before scanning live liquidity.",
      provider,
      chainId,
      chainName: "Unknown",
      scannedAt: Date.now(),
    };
  }

  const chain = getQuoteChain(chainId) ?? getQuoteChain(1);
  if (!chain) {
    return {
      opportunities: [],
      status: "ERROR",
      message: "No quote chain configured.",
      provider,
      chainId,
      chainName: "Unknown",
      scannedAt: Date.now(),
    };
  }

  try {
    const candidates = buildCandidates(chain);
    const opportunities: Opportunity[] = [];
    let firstFailure: unknown;

    for (const [index, candidate] of candidates.entries()) {
      try {
        const opportunity = await buildOpportunity({
          address: address as HexAddress,
          amount: candidate.amount,
          chain,
          route: candidate.route,
          provider,
          index,
        });
        opportunities.push(opportunity);
        if (opportunities.length >= MAX_OPPORTUNITIES) break;
      } catch (error) {
        if (error instanceof QuoteConfigError) throw error;
        firstFailure ??= error;
      }
    }

    const sortedOpportunities = opportunities
      .sort((a, b) => {
        const aPriority = chain.paths.find((route) => route.id === a.routeId)?.priority ?? 0;
        const bPriority = chain.paths.find((route) => route.id === b.routeId)?.priority ?? 0;
        return bPriority - aPriority || b.netProfitPct - a.netProfitPct;
      })
      .slice(0, MAX_OPPORTUNITIES);
    if (sortedOpportunities.length === 0) {
      if (firstFailure) throw firstFailure;
    }

    return {
      opportunities: sortedOpportunities,
      status: "LIVE",
      provider,
      chainId: chain.id,
      chainName: chain.name,
      scannedAt: Date.now(),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown quote error.";
    return {
      opportunities: [],
      status: error instanceof QuoteConfigError ? "CONFIG_REQUIRED" : "ERROR",
      message,
      provider,
      chainId: chain.id,
      chainName: chain.name,
      scannedAt: Date.now(),
    };
  }
}

function buildCandidates(chain: QuoteChain) {
  return [...chain.paths]
    .sort((a, b) => b.priority - a.priority)
    .flatMap((route, pathIndex) =>
      TRADE_SIZES.map((amount, amountIndex) => ({
        route,
        amount,
        sortKey: pathIndex * TRADE_SIZES.length + amountIndex,
      })),
    )
    .slice(0, MAX_SCAN_CANDIDATES);
}

async function buildOpportunity({
  address,
  amount,
  chain,
  route,
  provider,
  index,
}: {
  address: HexAddress;
  amount: number;
  chain: QuoteChain;
  route: RouteTemplate;
  provider: QuoteProvider;
  index: number;
}): Promise<Opportunity> {
  const path = route.path;
  const steps: RouteStep[] = [];
  let currentAmount = parseUnits(amount.toString(), chain.tokens[path[0]].decimals);
  let gasUnits = 0;

  for (let i = 0; i < path.length - 1; i += 1) {
    const from = chain.tokens[path[i]];
    const to = chain.tokens[path[i + 1]];
    const quote = await quoteSwap({ address, chain, from, to, sellAmount: currentAmount.toString(), provider });
    await sleep(QUOTE_THROTTLE_MS);
    const sellHuman = Number(formatUnits(currentAmount, from.decimals));
    const buyHuman = Number(formatUnits(BigInt(quote.buyAmount), to.decimals));
    const rate = sellHuman > 0 ? buyHuman / sellHuman : 0;

    steps.push({
      from: from.symbol,
      to: to.symbol,
      venue: quote.sources.slice(0, 2).join(" + ") || provider,
      chain: chain.name,
      rate: +rate.toPrecision(6),
      fee: provider === "0x" ? 0.05 : 0.06,
      slippage: SLIPPAGE_BPS / 100 / Math.max(1, path.length - 1),
      sellAmount: quote.sellAmount,
      buyAmount: quote.buyAmount,
    });

    currentAmount = BigInt(quote.buyAmount);
    gasUnits += quote.gasUnits ?? 0;
  }

  const startToken = chain.tokens[path[0]];
  const finalOutput = Number(formatUnits(currentAmount, startToken.decimals));
  const quotedProfitPct = +(((finalOutput - amount) / amount) * 100).toFixed(4);
  const swapFees = +(steps.reduce((total, step) => total + step.fee, 0)).toFixed(3);
  const slippage = +(steps.reduce((total, step) => total + step.slippage, 0)).toFixed(3);
  const gas = +(chain.gasBufferPct + Math.min(gasUnits / 10_000_000, 0.06)).toFixed(3);
  const settlement = buildArcSettlementLeg(chain.name, chain.id);
  const bridge = settlement.estimatedCostPct;
  const delayRisk = +(steps.length * 0.015 + settlement.delayRiskPct).toFixed(3);
  const totalCostPct = swapFees + slippage + gas + bridge + delayRisk;
  const rawSpreadPct = +(quotedProfitPct + swapFees + slippage).toFixed(4);
  const netProfitPct = +(rawSpreadPct - totalCostPct).toFixed(4);
  const netProfit = +((amount * netProfitPct) / 100).toFixed(4);
  const expectedOutput = +(amount + netProfit).toFixed(4);
  const confidence = scoreConfidence({ netProfitPct, steps: steps.length, slippage, gas });
  const verdict = getVerdict({ netProfit, confidence });
  const killedBy = verdict === "REJECT" ? getDominantCost({ swapFees, slippage, gas, bridge, delayRisk }) : undefined;
  const etaSeconds = +(steps.length * 2.1 + gas * 10 + settlement.etaSeconds).toFixed(1);

  return {
    id: `${provider}_${chain.id}_${path.join("-")}_${amount}_${index}_${Date.now()}`,
    routeId: route.id,
    routeLabel: route.label,
    routeStrategy: route.strategy,
    routeSummary: route.summary,
    path,
    steps,
    startAmount: amount,
    expectedOutput,
    rawSpreadPct,
    netProfit,
    netProfitPct,
    costs: { swapFees, slippage, gas, bridge, delayRisk },
    confidence,
    risk: getRisk(confidence),
    verdict,
    reason: buildReason({ verdict, netProfit, netProfitPct, confidence, killedBy, provider }),
    killedBy,
    etaSeconds,
    detectedAt: Date.now(),
    chainId: chain.id,
    chainName: chain.name,
    provider,
    quoteStatus: "LIVE",
    settlement,
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function quoteSwap({
  address,
  chain,
  from,
  to,
  sellAmount,
  provider,
}: {
  address: HexAddress;
  chain: QuoteChain;
  from: TokenDefinition;
  to: TokenDefinition;
  sellAmount: string;
  provider: QuoteProvider;
}): Promise<QuoteStep> {
  return provider === "1inch"
    ? quoteOneInch({ chain, from, to, sellAmount })
    : quoteZeroX({ address, chain, from, to, sellAmount });
}

async function quoteZeroX({
  address,
  chain,
  from,
  to,
  sellAmount,
}: {
  address: HexAddress;
  chain: QuoteChain;
  from: TokenDefinition;
  to: TokenDefinition;
  sellAmount: string;
}): Promise<QuoteStep> {
  const apiKey = process.env.ZEROX_API_KEY;
  if (!apiKey) throw new QuoteConfigError("Set ZEROX_API_KEY to enable live 0x quote scanning.");

  const params = new URLSearchParams({
    chainId: String(chain.id),
    sellToken: from.address,
    buyToken: to.address,
    sellAmount,
    taker: address,
    slippageBps: String(SLIPPAGE_BPS),
  });

  const response = await fetch(`https://api.0x.org/swap/allowance-holder/quote?${params}`, {
    headers: {
      "0x-api-key": apiKey,
      "0x-version": "v2",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readableQuoteError(response, "0x"));
  }

  const data = (await response.json()) as {
    buyAmount?: string;
    sellAmount?: string;
    liquidityAvailable?: boolean;
    gas?: string;
    transaction?: { gas?: string };
    route?: { fills?: { source?: string }[] };
  };

  if (data.liquidityAvailable === false || !data.buyAmount) {
    throw new NoLiquidityError(`0x returned no liquidity for ${from.symbol}->${to.symbol}.`);
  }

  return {
    sellAmount: data.sellAmount ?? sellAmount,
    buyAmount: data.buyAmount,
    sources: (data.route?.fills?.map((fill) => fill.source).filter(Boolean) as string[] | undefined) ?? [],
    gasUnits: Number(data.transaction?.gas ?? data.gas ?? 0),
  };
}

async function quoteOneInch({
  chain,
  from,
  to,
  sellAmount,
}: {
  chain: QuoteChain;
  from: TokenDefinition;
  to: TokenDefinition;
  sellAmount: string;
}): Promise<QuoteStep> {
  const apiKey = process.env.ONEINCH_API_KEY;
  if (!apiKey) throw new QuoteConfigError("Set ONEINCH_API_KEY to enable live 1inch quote scanning.");

  const params = new URLSearchParams({
    src: from.address,
    dst: to.address,
    amount: sellAmount,
    includeProtocols: "true",
    includeTokensInfo: "false",
  });

  const response = await fetch(`https://api.1inch.com/swap/v6.1/${chain.id}/quote?${params}`, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(await readableQuoteError(response, "1inch"));
  }

  const data = (await response.json()) as {
    dstAmount?: string;
    toAmount?: string;
    gas?: number;
    protocols?: unknown;
  };
  const buyAmount = data.dstAmount ?? data.toAmount;
  if (!buyAmount) throw new NoLiquidityError(`1inch returned no liquidity for ${from.symbol}->${to.symbol}.`);

  return {
    sellAmount,
    buyAmount,
    sources: extractOneInchSources(data.protocols),
    gasUnits: Number(data.gas ?? 0),
  };
}

function scoreConfidence({
  netProfitPct,
  steps,
  slippage,
  gas,
}: {
  netProfitPct: number;
  steps: number;
  slippage: number;
  gas: number;
}) {
  const score = 84 + netProfitPct * 12 - steps * 4 - slippage * 26 - gas * 30;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function getVerdict({ netProfit, confidence }: { netProfit: number; confidence: number }): Verdict {
  if (netProfit <= 0.01) return "REJECT";
  if (confidence < 72 || netProfit < 0.05) return "SIMULATE";
  return "EXECUTE";
}

function getRisk(confidence: number): Risk {
  if (confidence >= 80) return "LOW";
  if (confidence >= 60) return "MEDIUM";
  return "HIGH";
}

function getDominantCost(costs: { swapFees: number; slippage: number; gas: number; bridge: number; delayRisk: number }) {
  const entries = [
    ["swap fees", costs.swapFees],
    ["slippage buffer", costs.slippage],
    ["gas", costs.gas],
    ["Arc settlement", costs.bridge],
    ["execution delay", costs.delayRisk],
  ] as const;
  return [...entries].sort((a, b) => b[1] - a[1])[0][0];
}

function buildReason({
  verdict,
  netProfit,
  netProfitPct,
  confidence,
  killedBy,
  provider,
}: {
  verdict: Verdict;
  netProfit: number;
  netProfitPct: number;
  confidence: number;
  killedBy?: string;
  provider: QuoteProvider;
}) {
  if (verdict === "REJECT") {
    return `Live ${provider} quotes complete the route at ${netProfitPct.toFixed(3)}%. ${killedBy ?? "Cost"} destroys the spread, so Pulse rejects it.`;
  }
  if (verdict === "SIMULATE") {
    return `Live ${provider} quotes show +${netProfit.toFixed(4)} USDC after Arc settlement costs, but confidence is ${confidence}%. Pulse keeps it in simulation.`;
  }
  return `Live ${provider} quotes keep the ETH/BTC route positive after CCTP/Gateway settlement into Arc. Pulse marks it ARC USDC executable.`;
}

function extractOneInchSources(protocols: unknown): string[] {
  const names = new Set<string>();
  const visit = (value: unknown) => {
    if (!value) return;
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (typeof value === "object") {
      const record = value as Record<string, unknown>;
      if (typeof record.name === "string") names.add(record.name);
      Object.values(record).forEach(visit);
    }
  };
  visit(protocols);
  return [...names];
}

async function readableQuoteError(response: Response, provider: QuoteProvider) {
  const body = await response.text();
  try {
    const json = JSON.parse(body) as { message?: string; reason?: string; validationErrors?: unknown };
    return `${provider} quote failed (${response.status}): ${json.message ?? json.reason ?? body}`;
  } catch {
    return `${provider} quote failed (${response.status}): ${body.slice(0, 280)}`;
  }
}
