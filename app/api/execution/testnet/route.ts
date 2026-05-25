import { NextResponse } from "next/server";
import { isAddress } from "viem";
import { ExecutionTx } from "@/lib/engine";
import { ARC_USDC_PROOF_AMOUNT, encodeArcUsdcProofTransfer } from "@/lib/arc-usdc";
import { ARC_TESTNET, getExecutionChain } from "@/lib/tokens";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { address?: string; opportunityId?: string; path?: string[]; chainId?: number }
    | null;

  const address = body?.address;
  if (!address || !isAddress(address)) {
    return NextResponse.json({ error: "A connected EVM wallet address is required." }, { status: 400 });
  }

  const requestedChainId = Number(body?.chainId ?? process.env.PULSE_TESTNET_CHAIN_ID ?? ARC_TESTNET.id);
  const chain = getExecutionChain(requestedChainId) ?? ARC_TESTNET;
  const configuredRecipient = process.env.PULSE_TESTNET_EXECUTOR_ADDRESS;
  const recipient = configuredRecipient && isAddress(configuredRecipient) ? configuredRecipient : address;
  const isArc = chain.id === ARC_TESTNET.id;

  const tx: ExecutionTx = {
    chainId: chain.id,
    chainName: chain.name,
    to: isArc ? chain.usdc.address : (recipient as `0x${string}`),
    data: isArc ? encodeArcUsdcProofTransfer(recipient as `0x${string}`) : "0x",
    value: "0",
    description:
      isArc
        ? "Transfers one base unit of ARC USDC to the connected wallet or configured executor on Arc Testnet."
        : "Zero-value testnet transaction that writes a Pulse execution proof to chain without moving production funds.",
    assetSymbol: chain.usdc.symbol,
    assetAddress: chain.usdc.address,
    assetAmount: isArc ? ARC_USDC_PROOF_AMOUNT.toString() : "0",
    assetDecimals: chain.usdc.decimals,
    recipient: recipient as `0x${string}`,
    explorerUrl: chain.explorerUrl,
  };

  return NextResponse.json({ tx });
}
