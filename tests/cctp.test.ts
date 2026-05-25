import { decodeFunctionData, parseUnits } from "viem";
import { describe, expect, it } from "vitest";
import {
  CCTP_ARC_DESTINATION,
  CCTP_BURN_AMOUNT,
  CCTP_MAX_FEE,
  CCTP_STANDARD_FINALITY,
  ZERO_BYTES32,
  addressToBytes32,
  cctpErc20Abi,
  encodeCctpApprove,
  encodeCctpBurn,
  encodeCctpReceive,
  messageTransmitterV2Abi,
  tokenMessengerV2Abi,
} from "@/lib/cctp";

const recipient = "0x1111111111111111111111111111111111111111" as const;
const burnToken = "0x2222222222222222222222222222222222222222" as const;
const messenger = "0x3333333333333333333333333333333333333333" as const;
const message = `0x${"ab".repeat(64)}` as const;
const attestation = `0x${"cd".repeat(64)}` as const;

describe("CCTP helpers", () => {
  it("pads an EVM address into bytes32", () => {
    expect(addressToBytes32(recipient)).toBe(`0x${"0".repeat(24)}${recipient.slice(2)}`);
  });

  it("encodes an ERC20 approve for the token messenger", () => {
    const amount = parseUnits("0.25", 6);
    const decoded = decodeFunctionData({
      abi: cctpErc20Abi,
      data: encodeCctpApprove(messenger, amount),
    });

    expect(decoded.functionName).toBe("approve");
    expect(decoded.args).toEqual([messenger, amount]);
  });

  it("encodes a CCTP burn to the Arc destination domain", () => {
    const decoded = decodeFunctionData({
      abi: tokenMessengerV2Abi,
      data: encodeCctpBurn({ recipient, burnToken }),
    });

    expect(decoded.functionName).toBe("depositForBurn");
    expect(decoded.args).toEqual([
      CCTP_BURN_AMOUNT,
      CCTP_ARC_DESTINATION.domain,
      addressToBytes32(recipient),
      burnToken,
      ZERO_BYTES32,
      CCTP_MAX_FEE,
      CCTP_STANDARD_FINALITY,
    ]);
  });

  it("encodes a CCTP receive message call", () => {
    const decoded = decodeFunctionData({
      abi: messageTransmitterV2Abi,
      data: encodeCctpReceive(message, attestation),
    });

    expect(decoded.functionName).toBe("receiveMessage");
    expect(decoded.args).toEqual([message, attestation]);
  });
});
