import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const IRIS_TESTNET = "https://iris-api-sandbox.circle.com";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sourceDomain = searchParams.get("sourceDomain");
  const txHash = searchParams.get("txHash");

  if (!sourceDomain || !txHash) {
    return NextResponse.json({ error: "sourceDomain and txHash are required." }, { status: 400 });
  }
  if (!/^\d+$/.test(sourceDomain) || !/^0x[0-9a-fA-F]{64}$/.test(txHash)) {
    return NextResponse.json({ error: "sourceDomain must be numeric and txHash must be a transaction hash." }, { status: 400 });
  }

  const response = await fetch(`${IRIS_TESTNET}/v2/messages/${sourceDomain}?transactionHash=${txHash}`, {
    cache: "no-store",
  });
  const body = await response.text();
  const payload = parseJsonBody(body);

  if (response.status === 404) {
    return NextResponse.json(
      { status: "pending", message: "Circle Iris has not observed the burn transaction yet.", payload },
      { status: 404 },
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: payload?.message ?? payload?.error ?? (body.slice(0, 280) || "Circle attestation request failed."), payload },
      { status: response.status },
    );
  }

  const messages = Array.isArray(payload?.messages) ? payload.messages : [];
  const message = messages[0];

  return NextResponse.json({
    status: message?.status ?? payload?.status ?? "pending",
    message: message?.message,
    attestation: message?.attestation,
    eventNonce: message?.eventNonce,
    payload,
  });
}

function parseJsonBody(body: string) {
  try {
    return JSON.parse(body) as Record<string, any>;
  } catch {
    return {};
  }
}
