import { NextResponse } from "next/server";
import { isAddress } from "viem";
import { encodeCctpReceive, CCTP_ARC_DESTINATION } from "@/lib/cctp";
import { ExecutionTx } from "@/lib/engine";

export const dynamic = "force-dynamic";

const isHex = (value: unknown): value is `0x${string}` =>
  typeof value === "string" && /^0x[0-9a-fA-F]*$/.test(value);

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { message?: string; attestation?: string; recipient?: string; amount?: string }
    | null;

  if (!isHex(body?.message) || !isHex(body?.attestation)) {
    return NextResponse.json({ error: "message and attestation hex values are required." }, { status: 400 });
  }
  if (body?.recipient && !isAddress(body.recipient)) {
    return NextResponse.json({ error: "recipient must be a valid EVM address." }, { status: 400 });
  }
  if (body?.amount) {
    try {
      if (BigInt(body.amount) <= 0n) {
        return NextResponse.json({ error: "amount must be greater than zero." }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: "amount must be a uint256 string." }, { status: 400 });
    }
  }

  const tx: ExecutionTx = {
    chainId: CCTP_ARC_DESTINATION.id,
    chainName: CCTP_ARC_DESTINATION.name,
    to: CCTP_ARC_DESTINATION.messageTransmitter,
    data: encodeCctpReceive(body.message, body.attestation),
    value: "0",
    description: "Receive the attested CCTP message on Arc Testnet and mint ARC USDC.",
    assetSymbol: CCTP_ARC_DESTINATION.usdc.symbol,
    assetAddress: CCTP_ARC_DESTINATION.usdc.address,
    assetAmount: body?.amount,
    assetDecimals: CCTP_ARC_DESTINATION.usdc.decimals,
    recipient: body?.recipient as `0x${string}` | undefined,
    explorerUrl: CCTP_ARC_DESTINATION.explorerUrl,
  };

  return NextResponse.json({ tx });
}
