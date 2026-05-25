import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");

const requiredForRuntime = [
  "NEXT_PUBLIC_PULSE_TESTNET_CHAIN_ID",
  "NEXT_PUBLIC_ARC_RPC_URL",
  "NEXT_PUBLIC_SEPOLIA_RPC_URL",
  "NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL",
];

const optionalButRecommended = [
  "ZEROX_API_KEY",
  "ONEINCH_API_KEY",
  "NEXT_PUBLIC_ETHEREUM_RPC_URL",
  "NEXT_PUBLIC_BASE_RPC_URL",
  "NEXT_PUBLIC_ARBITRUM_RPC_URL",
  "NEXT_PUBLIC_OPTIMISM_RPC_URL",
  "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
  "PULSE_TESTNET_EXECUTOR_ADDRESS",
];

function parseEnvFile(path) {
  if (!existsSync(path)) return new Map();

  const entries = new Map();
  for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const index = line.indexOf("=");
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    entries.set(key, value);
  }
  return entries;
}

const env = parseEnvFile(envPath);
const missingRequired = requiredForRuntime.filter((key) => !env.get(key));
const missingRecommended = optionalButRecommended.filter((key) => !env.get(key));
const hasQuoteProvider = Boolean(env.get("ZEROX_API_KEY") || env.get("ONEINCH_API_KEY"));

console.log("Pulse env check");
console.log(`- .env.local: ${existsSync(envPath) ? "found" : "missing"}`);
console.log(`- live quote provider: ${hasQuoteProvider ? "configured" : "missing ZEROX_API_KEY or ONEINCH_API_KEY"}`);

if (missingRequired.length > 0) {
  console.error(`- missing required runtime vars: ${missingRequired.join(", ")}`);
} else {
  console.log("- required runtime vars: present");
}

if (missingRecommended.length > 0) {
  console.log(`- recommended vars not set: ${missingRecommended.join(", ")}`);
} else {
  console.log("- recommended vars: present");
}

if (missingRequired.length > 0) process.exit(1);
