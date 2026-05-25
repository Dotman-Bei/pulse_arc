import { NextResponse } from "next/server";
import { QuoteProvider } from "@/lib/engine";
import { scanLiveOpportunities } from "@/lib/live-engine";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address") ?? "";
  const chainId = Number(searchParams.get("chainId") ?? "1");
  const providerParam = searchParams.get("provider");
  const provider: QuoteProvider = providerParam === "1inch" ? "1inch" : "0x";

  const result = await scanLiveOpportunities({ address, chainId, provider });
  const status = result.status === "ERROR" ? 502 : 200;

  return NextResponse.json(result, { status });
}
