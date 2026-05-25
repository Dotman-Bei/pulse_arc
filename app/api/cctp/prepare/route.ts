import { NextResponse } from "next/server";
import { formatUnits, isAddress } from "viem";
import {
  CCTP_ARC_DESTINATION,
  CCTP_BURN_AMOUNT,
  CCTP_MAX_FEE,
  CCTP_STANDARD_FINALITY,
  encodeCctpApprove,
  encodeCctpBurn,
  getCctpSource,
} from "@/lib/cctp";
import { ExecutionTx } from "@/lib/engine";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { address?: string; sourceChainId?: number; amount?: string }
    | null;

  const address = body?.address;
  if (!address || !isAddress(address)) {
    return NextResponse.json({ error: "A connected EVM wallet address is required." }, { status: 400 });
  }

  const source = getCctpSource(Number(body?.sourceChainId ?? 84532));
  if (!source) {
    return NextResponse.json({ error: "Unsupported CCTP testnet source chain." }, { status: 400 });
  }

  let amount = CCTP_BURN_AMOUNT;
  if (body?.amount) {
    try {
      amount = BigInt(body.amount);
    } catch {
      return NextResponse.json({ error: "amount must be a uint256 string." }, { status: 400 });
    }
  }
  if (amount <= 0n) {
    return NextResponse.json({ error: "amount must be greater than zero." }, { status: 400 });
  }

  const approveTx: ExecutionTx = {
    chainId: source.id,
    chainName: source.name,
    to: source.usdc.address,
    data: encodeCctpApprove(source.tokenMessenger, amount),
    value: "0",
    description: `Approve ${formatUnits(amount, source.usdc.decimals)} ${source.usdc.symbol} for CCTP burn on ${source.name}.`,
    assetSymbol: source.usdc.symbol,
    assetAddress: source.usdc.address,
    assetAmount: amount.toString(),
    assetDecimals: source.usdc.decimals,
    recipient: source.tokenMessenger,
    explorerUrl: source.explorerUrl,
  };

  const burnTx: ExecutionTx = {
    chainId: source.id,
    chainName: source.name,
    to: source.tokenMessenger,
    data: encodeCctpBurn({
      amount,
      recipient: address as `0x${string}`,
      burnToken: source.usdc.address,
    }),
    value: "0",
    description: `Burn ${formatUnits(amount, source.usdc.decimals)} ${source.usdc.symbol} on ${source.name} for minting on Arc domain ${CCTP_ARC_DESTINATION.domain}.`,
    assetSymbol: source.usdc.symbol,
    assetAddress: source.usdc.address,
    assetAmount: amount.toString(),
    assetDecimals: source.usdc.decimals,
    recipient: address as `0x${string}`,
    explorerUrl: source.explorerUrl,
  };

  return NextResponse.json({
    source,
    destination: CCTP_ARC_DESTINATION,
    amount: amount.toString(),
    maxFee: CCTP_MAX_FEE.toString(),
    minFinalityThreshold: CCTP_STANDARD_FINALITY,
    approveTx,
    burnTx,
  });
}
