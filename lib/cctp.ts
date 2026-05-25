import { encodeFunctionData, padHex, parseUnits } from "viem";
import { ARC_TESTNET, TokenDefinition } from "@/lib/tokens";

export interface CctpChain {
  id: 11155111 | 84532 | 5042002;
  domain: number;
  name: string;
  explorerUrl: string;
  usdc: TokenDefinition;
  tokenMessenger: `0x${string}`;
  messageTransmitter: `0x${string}`;
}

export const CCTP_V2_TESTNET_CONTRACTS = {
  tokenMessenger: "0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA",
  messageTransmitter: "0xE737e5cEBEEBa77EFE34D4aa090756590b1CE275",
} as const;

export const CCTP_ARC_DESTINATION: CctpChain = {
  id: 5042002,
  domain: 26,
  name: ARC_TESTNET.name,
  explorerUrl: ARC_TESTNET.explorerUrl,
  usdc: ARC_TESTNET.usdc,
  tokenMessenger: CCTP_V2_TESTNET_CONTRACTS.tokenMessenger,
  messageTransmitter: CCTP_V2_TESTNET_CONTRACTS.messageTransmitter,
};

export const CCTP_TESTNET_SOURCES: CctpChain[] = [
  {
    id: 11155111,
    domain: 0,
    name: "Ethereum Sepolia",
    explorerUrl: "https://sepolia.etherscan.io",
    usdc: {
      symbol: "USDC",
      address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
      decimals: 6,
    },
    tokenMessenger: CCTP_V2_TESTNET_CONTRACTS.tokenMessenger,
    messageTransmitter: CCTP_V2_TESTNET_CONTRACTS.messageTransmitter,
  },
  {
    id: 84532,
    domain: 6,
    name: "Base Sepolia",
    explorerUrl: "https://sepolia.basescan.org",
    usdc: {
      symbol: "USDC",
      address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
      decimals: 6,
    },
    tokenMessenger: CCTP_V2_TESTNET_CONTRACTS.tokenMessenger,
    messageTransmitter: CCTP_V2_TESTNET_CONTRACTS.messageTransmitter,
  },
];

export const CCTP_BURN_AMOUNT = parseUnits("0.01", 6);
export const CCTP_MAX_FEE = 0n;
export const CCTP_STANDARD_FINALITY = 2000;
export const ZERO_BYTES32 = `0x${"0".repeat(64)}` as const;

export const cctpErc20Abi = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "allowance",
    stateMutability: "view",
    inputs: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
    ],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "approve",
    stateMutability: "nonpayable",
    inputs: [
      { name: "spender", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

export const tokenMessengerV2Abi = [
  {
    type: "function",
    name: "depositForBurn",
    stateMutability: "nonpayable",
    inputs: [
      { name: "amount", type: "uint256" },
      { name: "destinationDomain", type: "uint32" },
      { name: "mintRecipient", type: "bytes32" },
      { name: "burnToken", type: "address" },
      { name: "destinationCaller", type: "bytes32" },
      { name: "maxFee", type: "uint256" },
      { name: "minFinalityThreshold", type: "uint32" },
    ],
    outputs: [],
  },
] as const;

export const messageTransmitterV2Abi = [
  {
    type: "function",
    name: "receiveMessage",
    stateMutability: "nonpayable",
    inputs: [
      { name: "message", type: "bytes" },
      { name: "attestation", type: "bytes" },
    ],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

export function getCctpSource(chainId: number) {
  return CCTP_TESTNET_SOURCES.find((chain) => chain.id === chainId);
}

export function addressToBytes32(address: `0x${string}`) {
  return padHex(address, { size: 32 });
}

export function encodeCctpApprove(spender: `0x${string}`, amount: bigint = CCTP_BURN_AMOUNT) {
  return encodeFunctionData({
    abi: cctpErc20Abi,
    functionName: "approve",
    args: [spender, amount],
  });
}

export function encodeCctpBurn({
  amount = CCTP_BURN_AMOUNT,
  recipient,
  burnToken,
}: {
  amount?: bigint;
  recipient: `0x${string}`;
  burnToken: `0x${string}`;
}) {
  return encodeFunctionData({
    abi: tokenMessengerV2Abi,
    functionName: "depositForBurn",
    args: [
      amount,
      CCTP_ARC_DESTINATION.domain,
      addressToBytes32(recipient),
      burnToken,
      ZERO_BYTES32,
      CCTP_MAX_FEE,
      CCTP_STANDARD_FINALITY,
    ],
  });
}

export function encodeCctpReceive(message: `0x${string}`, attestation: `0x${string}`) {
  return encodeFunctionData({
    abi: messageTransmitterV2Abi,
    functionName: "receiveMessage",
    args: [message, attestation],
  });
}
