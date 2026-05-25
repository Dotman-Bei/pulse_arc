import { describe, expect, it } from "vitest";
import { buildAutopsy, Opportunity } from "@/lib/engine";

const baseOpportunity: Opportunity = {
  id: "op_test",
  path: ["USDC", "WETH", "USDC"],
  steps: [],
  startAmount: 100,
  expectedOutput: 100.25,
  rawSpreadPct: 0.5,
  netProfit: 0.25,
  netProfitPct: 0.25,
  costs: {
    swapFees: 0.1,
    slippage: 0.05,
    gas: 0.2,
    bridge: 0.05,
    delayRisk: 0.02,
  },
  confidence: 84,
  risk: "LOW",
  verdict: "EXECUTE",
  reason: "Test route",
  etaSeconds: 12,
  detectedAt: 1,
};

describe("buildAutopsy", () => {
  it("records a successful testnet proof without assuming production profit", () => {
    const autopsy = buildAutopsy(baseOpportunity, {
      txHash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
      status: "success",
      chainName: "Arc Testnet",
      executionTime: 3.5,
    });

    expect(autopsy.status).toBe("SUCCESS");
    expect(autopsy.expectedProfit).toBe(0.25);
    expect(autopsy.actualProfit).toBe(0);
    expect(autopsy.variance).toBe(-0.25);
    expect(autopsy.executionTime).toBe(3.5);
  });

  it("marks reverted proofs as failed and charges modeled gas cost", () => {
    const autopsy = buildAutopsy(baseOpportunity, {
      status: "reverted",
    });

    expect(autopsy.status).toBe("FAILED");
    expect(autopsy.actualProfit).toBe(-0.2);
    expect(autopsy.variance).toBe(-0.45);
  });
});
