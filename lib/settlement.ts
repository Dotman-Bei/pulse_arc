import { SettlementLeg } from "@/lib/engine";
import { ARC_TESTNET } from "@/lib/tokens";

const ARC_CCTP = {
  domain: 26,
  tokenMessenger: "0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA",
  messageTransmitter: "0xE737e5cEBEEBa77EFE34D4aa090756590b1CE275",
  tokenMinter: "0xb43db544E2c27092c107639Ad201b3dEfAbcF192",
  gatewayWallet: "0x0077777d7EBA4688BDeF3E311b846F25870A19B9",
} as const;

export function buildArcSettlementLeg(sourceChain: string, sourceChainId: number): SettlementLeg {
  const isL2 = sourceChainId === 8453 || sourceChainId === 10 || sourceChainId === 42161;
  const estimatedCostPct = isL2 ? 0.035 : 0.065;
  const delayRiskPct = isL2 ? 0.035 : 0.07;
  const etaSeconds = isL2 ? 24 : 45;

  return {
    protocol: "CCTP/Gateway",
    status: "MODELED",
    sourceChain,
    destinationChain: ARC_TESTNET.name,
    destinationDomain: ARC_CCTP.domain,
    assetSymbol: ARC_TESTNET.usdc.symbol,
    assetAddress: ARC_TESTNET.usdc.address,
    estimatedCostPct,
    delayRiskPct,
    etaSeconds,
    tokenMessenger: ARC_CCTP.tokenMessenger,
    messageTransmitter: ARC_CCTP.messageTransmitter,
    tokenMinter: ARC_CCTP.tokenMinter,
    gatewayWallet: ARC_CCTP.gatewayWallet,
    reason:
      "Pulse models USDC settlement into Arc through Circle CCTP/Gateway before allowing the Arc USDC proof transfer.",
  };
}
