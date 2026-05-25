import { afterEach, describe, expect, it } from "vitest";
import { scanLiveOpportunities } from "@/lib/live-engine";
import { getQuoteChain } from "@/lib/tokens";

const originalZeroXKey = process.env.ZEROX_API_KEY;

afterEach(() => {
  process.env.ZEROX_API_KEY = originalZeroXKey;
});

describe("scanLiveOpportunities", () => {
  it("rejects invalid wallet addresses before requesting quotes", async () => {
    const result = await scanLiveOpportunities({
      address: "not-an-address",
      chainId: 1,
      provider: "0x",
    });

    expect(result.status).toBe("ERROR");
    expect(result.opportunities).toEqual([]);
    expect(result.message).toContain("valid EVM wallet");
  });

  it("reports missing 0x config without making a quote request", async () => {
    delete process.env.ZEROX_API_KEY;

    const result = await scanLiveOpportunities({
      address: "0x1111111111111111111111111111111111111111",
      chainId: 1,
      provider: "0x",
    });

    expect(result.status).toBe("CONFIG_REQUIRED");
    expect(result.opportunities).toEqual([]);
    expect(result.message).toContain("ZEROX_API_KEY");
  });
});

describe("Base route coverage", () => {
  it("includes expanded Base token and route coverage", () => {
    const base = getQuoteChain(8453);
    expect(base?.tokens).toHaveProperty("CBETH");
    expect(base?.tokens).toHaveProperty("EURC");
    expect(base?.tokens).toHaveProperty("USDT");
    expect(base?.tokens).toHaveProperty("AERO");
    expect(base?.paths.length).toBeGreaterThanOrEqual(10);
  });
});
