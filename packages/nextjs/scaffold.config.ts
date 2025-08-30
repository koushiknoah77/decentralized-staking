import * as chains from "viem/chains";

export type BaseConfig = {
  targetNetworks: readonly chains.Chain[];
  pollingInterval: number;
  alchemyApiKey: string;
  rpcOverrides?: Record<number, string>;
  walletConnectProjectId: string;
  onlyLocalBurnerWallet: boolean;
};

export type ScaffoldConfig = BaseConfig;

export const DEFAULT_ALCHEMY_API_KEY = "oKxs-03sij-U_N0iOlrSsZFr29-IqbuF";

// Define your custom ShakaLaka chain configuration with explicit typing
const shakaLakaChain: chains.Chain = {
  id: 1313161895, // Chain ID of ShakaLaka
  name: "ShakaLaka Chain",
  network: "shakalaka",
  nativeCurrency: {
    decimals: 18,
    name: "Laka",
    symbol: "LAKA",
  },
  rpcUrls: {
    default: { http: ["https://0x4e4542a7.rpc.aurora-cloud.dev"] },
    public: { http: ["https://0x4e4542a7.rpc.aurora-cloud.dev"] },
  },
  blockExplorers: {
    default: {
      name: "ShakaLaka Explorer",
      url: "https://0x4e4542a7.explorer.aurora-cloud.dev",
    },
  },
  testnet: false,
};

const alchemyApiKey = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;
if (!alchemyApiKey) {
  console.warn(
    "[Warning] No Alchemy API key provided, using default key with possible rate limits."
  );
}

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID;
if (!walletConnectProjectId) {
  console.warn(
    "[Warning] No WalletConnect Project ID provided, using default ID."
  );
}

const pollingIntervalEnv = process.env.NEXT_PUBLIC_POLLING_INTERVAL;
const pollingInterval = pollingIntervalEnv
  ? Number(pollingIntervalEnv)
  : 30000;

const scaffoldConfig = {
  // The networks on which your DApp is live
  targetNetworks: [shakaLakaChain],

  // The interval at which your front-end polls the RPC servers for new data (in milliseconds)
  pollingInterval: pollingInterval,

  // Alchemy API key environment variable or default key
  alchemyApiKey: alchemyApiKey || DEFAULT_ALCHEMY_API_KEY,

  // Custom RPC overrides keyed by chain ID
  rpcOverrides: {
    [shakaLakaChain.id]: "https://0x4e4542a7.rpc.aurora-cloud.dev",
  },

  // WalletConnect project ID environment variable or default
  walletConnectProjectId:
    walletConnectProjectId || "3a8170812b534d0ff9d794f19a901d64",

  // Burner wallet option toggled by environment variable
  onlyLocalBurnerWallet:
    process.env.NEXT_PUBLIC_ONLY_LOCAL_BURNER_WALLET === "true",
} as const satisfies ScaffoldConfig;

export default scaffoldConfig;
