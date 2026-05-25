import { encodeFunctionData } from "viem";
import { ARC_TESTNET } from "@/lib/tokens";

export const ARC_USDC_PROOF_AMOUNT = 1n;

export const erc20ProofAbi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "transfer",
    stateMutability: "nonpayable",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

export function encodeArcUsdcProofTransfer(to: `0x${string}`, amount: bigint = ARC_USDC_PROOF_AMOUNT) {
  return encodeFunctionData({
    abi: erc20ProofAbi,
    functionName: "transfer",
    args: [to, amount],
  });
}

export const ARC_FAUCET_URL = "https://faucet.circle.com";
export const ARC_EXPLORER_URL = ARC_TESTNET.explorerUrl;
