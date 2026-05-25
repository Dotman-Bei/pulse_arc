export interface TokenDefinition {
  symbol: string;
  address: `0x${string}`;
  decimals: number;
}

export interface RouteTemplate {
  id: string;
  label: string;
  strategy: "ETH_BTC_ARC_SETTLEMENT" | "DIRECT_ROUND_TRIP" | "STABLE_ETH_ARC";
  summary: string;
  priority: number;
  path: string[];
}

export interface QuoteChain {
  id: number;
  name: string;
  gasBufferPct: number;
  tokens: Record<string, TokenDefinition>;
  paths: RouteTemplate[];
}

export interface ExecutionChain {
  id: number;
  name: string;
  rpcUrl: string;
  explorerUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  usdc: TokenDefinition;
}

export const ARC_USDC: TokenDefinition = {
  symbol: "ARC_USDC",
  address: "0x3600000000000000000000000000000000000000",
  decimals: 6,
};

export const ARC_TESTNET: ExecutionChain = {
  id: 5042002,
  name: "Arc Testnet",
  rpcUrl: "https://rpc.testnet.arc.network",
  explorerUrl: "https://testnet.arcscan.app",
  nativeCurrency: {
    name: "USDC",
    symbol: "USDC",
    decimals: 6,
  },
  usdc: ARC_USDC,
};

export const EXECUTION_CHAINS: ExecutionChain[] = [
  ARC_TESTNET,
  {
    id: 11155111,
    name: "Sepolia",
    rpcUrl: "https://rpc.sepolia.org",
    explorerUrl: "https://sepolia.etherscan.io",
    nativeCurrency: {
      name: "Sepolia Ether",
      symbol: "ETH",
      decimals: 18,
    },
    usdc: {
      symbol: "USDC",
      address: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238",
      decimals: 6,
    },
  },
  {
    id: 84532,
    name: "Base Sepolia",
    rpcUrl: "https://sepolia.base.org",
    explorerUrl: "https://sepolia.basescan.org",
    nativeCurrency: {
      name: "Sepolia Ether",
      symbol: "ETH",
      decimals: 18,
    },
    usdc: {
      symbol: "USDC",
      address: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
      decimals: 6,
    },
  },
];

export const QUOTE_CHAINS: QuoteChain[] = [
  {
    id: 1,
    name: "Ethereum",
    gasBufferPct: 0.08,
    tokens: {
      USDC: {
        symbol: "USDC",
        address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
        decimals: 6,
      },
      WETH: {
        symbol: "WETH",
        address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
        decimals: 18,
      },
      WBTC: {
        symbol: "WBTC",
        address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599",
        decimals: 8,
      },
      DAI: {
        symbol: "DAI",
        address: "0x6B175474E89094C44Da98b954EedeAC495271d0F",
        decimals: 18,
      },
    },
    paths: [
      {
        id: "eth-usdc-weth-wbtc-usdc-arc",
        label: "USDC -> ETH -> BTC -> USDC -> Arc",
        strategy: "ETH_BTC_ARC_SETTLEMENT",
        summary: "Rotates USDC through WETH and WBTC on Ethereum, then models USDC settlement into Arc.",
        priority: 100,
        path: ["USDC", "WETH", "WBTC", "USDC"],
      },
      {
        id: "eth-usdc-weth-usdc",
        label: "USDC -> ETH -> USDC",
        strategy: "DIRECT_ROUND_TRIP",
        summary: "Simple ETH round trip used as a baseline route.",
        priority: 20,
        path: ["USDC", "WETH", "USDC"],
      },
      {
        id: "eth-usdc-wbtc-weth-usdc",
        label: "USDC -> BTC -> ETH -> USDC",
        strategy: "ETH_BTC_ARC_SETTLEMENT",
        summary: "Reverse BTC-first route used to compare the ETH/BTC ratio both ways before Arc settlement.",
        priority: 90,
        path: ["USDC", "WBTC", "WETH", "USDC"],
      },
      {
        id: "eth-usdc-dai-weth-usdc",
        label: "USDC -> DAI -> ETH -> USDC",
        strategy: "STABLE_ETH_ARC",
        summary: "Stablecoin-to-ETH comparison route with Arc settlement cost modeling.",
        priority: 10,
        path: ["USDC", "DAI", "WETH", "USDC"],
      },
    ],
  },
  {
    id: 8453,
    name: "Base",
    gasBufferPct: 0.01,
    tokens: {
      USDC: {
        symbol: "USDC",
        address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bDa02913",
        decimals: 6,
      },
      WETH: {
        symbol: "WETH",
        address: "0x4200000000000000000000000000000000000006",
        decimals: 18,
      },
      CBBTC: {
        symbol: "cbBTC",
        address: "0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf",
        decimals: 8,
      },
      CBETH: {
        symbol: "cbETH",
        address: "0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22",
        decimals: 18,
      },
      DAI: {
        symbol: "DAI",
        address: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb",
        decimals: 18,
      },
      EURC: {
        symbol: "EURC",
        address: "0x60a3E35Cc302bFA44Cb288Bc5a4F316Fdb1adb42",
        decimals: 6,
      },
      USDT: {
        symbol: "USDT",
        address: "0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2",
        decimals: 6,
      },
      AERO: {
        symbol: "AERO",
        address: "0x940181a94A35A4569E4529A3CDfB74e38FD98631",
        decimals: 18,
      },
    },
    paths: [
      {
        id: "base-usdc-weth-cbbtc-usdc-arc",
        label: "USDC -> ETH -> BTC -> USDC -> Arc",
        strategy: "ETH_BTC_ARC_SETTLEMENT",
        summary: "Rotates USDC through WETH and Coinbase Wrapped BTC on Base, then models USDC settlement into Arc.",
        priority: 100,
        path: ["USDC", "WETH", "CBBTC", "USDC"],
      },
      {
        id: "base-usdc-cbbtc-usdc-arc",
        label: "USDC -> BTC -> USDC -> Arc",
        strategy: "ETH_BTC_ARC_SETTLEMENT",
        summary: "Tests a direct cbBTC round trip on Base, then models USDC settlement into Arc.",
        priority: 96,
        path: ["USDC", "CBBTC", "USDC"],
      },
      {
        id: "base-usdc-cbbtc-weth-usdc-arc",
        label: "USDC -> BTC -> ETH -> USDC -> Arc",
        strategy: "ETH_BTC_ARC_SETTLEMENT",
        summary: "Runs the BTC-first Base route through cbBTC and WETH before Arc settlement modeling.",
        priority: 92,
        path: ["USDC", "CBBTC", "WETH", "USDC"],
      },
      {
        id: "base-usdc-weth-cbeth-usdc",
        label: "USDC -> ETH -> cbETH -> USDC",
        strategy: "STABLE_ETH_ARC",
        summary: "Compares WETH and Coinbase Wrapped Staked ETH liquidity on Base.",
        priority: 78,
        path: ["USDC", "WETH", "CBETH", "USDC"],
      },
      {
        id: "base-usdc-cbeth-weth-usdc",
        label: "USDC -> cbETH -> ETH -> USDC",
        strategy: "STABLE_ETH_ARC",
        summary: "Reverse cbETH route used to check ETH staking-token pricing on Base.",
        priority: 74,
        path: ["USDC", "CBETH", "WETH", "USDC"],
      },
      {
        id: "base-usdc-eurc-usdc",
        label: "USDC -> EURC -> USDC",
        strategy: "STABLE_ETH_ARC",
        summary: "Stablecoin FX route through Circle EURC on Base with Arc settlement cost modeling.",
        priority: 68,
        path: ["USDC", "EURC", "USDC"],
      },
      {
        id: "base-usdc-usdt-usdc",
        label: "USDC -> USDT -> USDC",
        strategy: "STABLE_ETH_ARC",
        summary: "Stablecoin round trip through bridged USDT on Base.",
        priority: 64,
        path: ["USDC", "USDT", "USDC"],
      },
      {
        id: "base-usdc-aero-usdc",
        label: "USDC -> AERO -> USDC",
        strategy: "DIRECT_ROUND_TRIP",
        summary: "Aerodrome governance token route used to sample Base-native liquidity.",
        priority: 52,
        path: ["USDC", "AERO", "USDC"],
      },
      {
        id: "base-usdc-weth-aero-usdc",
        label: "USDC -> ETH -> AERO -> USDC",
        strategy: "DIRECT_ROUND_TRIP",
        summary: "Multi-hop Base-native route through WETH and AERO.",
        priority: 48,
        path: ["USDC", "WETH", "AERO", "USDC"],
      },
      {
        id: "base-usdc-dai-usdc",
        label: "USDC -> DAI -> USDC",
        strategy: "STABLE_ETH_ARC",
        summary: "Stablecoin round trip through DAI on Base.",
        priority: 44,
        path: ["USDC", "DAI", "USDC"],
      },
      {
        id: "base-usdc-weth-usdc",
        label: "USDC -> ETH -> USDC",
        strategy: "DIRECT_ROUND_TRIP",
        summary: "Simple Base ETH round trip used as a baseline route.",
        priority: 20,
        path: ["USDC", "WETH", "USDC"],
      },
    ],
  },
];

export const getQuoteChain = (chainId: number) => QUOTE_CHAINS.find((chain) => chain.id === chainId);
export const getExecutionChain = (chainId: number) => EXECUTION_CHAINS.find((chain) => chain.id === chainId);
