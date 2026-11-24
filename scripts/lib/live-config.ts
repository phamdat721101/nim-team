import '../../defi-workspace/mcp-server/src/sim/install.ts'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import fs from 'fs';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import {
  createPublicClient,
  createWalletClient,
  http,
  fallback,
  formatEther,
  formatUnits,
  isAddress,
  type PublicClient,
  type WalletClient,
  type Account
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrum, base, robinhood } from 'viem/chains';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const SCRIPTS_DIR = path.resolve(__dirname, '..');
const STATE_FILE = path.join(SCRIPTS_DIR, '.live-state.json');

/**
 * Lightweight .env parser with zero external dependencies
 * Inspects local .env files and global ~/.flashloan-agent/flashloan-skill/.env
 */
function loadEnvFile() {
  const envPaths = [
    path.join(SCRIPTS_DIR, '.env'),
    path.join(ROOT_DIR, '.env'),
    path.join(os.homedir(), '.flashloan-agent', 'flashloan-skill', '.env')
  ];

  for (const p of envPaths) {
    if (fs.existsSync(p)) {
      try {
        const content = fs.readFileSync(p, 'utf-8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.slice(0, eqIdx).trim();
            let val = trimmed.slice(eqIdx + 1).trim();
            // Remove wrapping quotes if present
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      } catch (err) {
        // ignore read error
      }
    }
  }
}

export interface LiveState {
  flashExecutorAddress?: `0x${string}`;
  deployTxHash?: string;
  baseFlashExecutorAddress?: `0x${string}`;
  baseDeployTxHash?: string;
  arcadiaBidderAddress?: `0x${string}`;
  arcadiaDeployTxHash?: string;
  robinhoodExecutorAddress?: `0x${string}`;
  robinhoodMultiVenueExecutorAddress?: `0x${string}`;
  flashJitRelayerArbitrum?: `0x${string}`;
  flashJitRelayerArbitrumDeployTx?: string;
  flashJitRelayerBase?: `0x${string}`;
  flashJitRelayerBaseDeployTx?: string;
  uniswapXFlashFillerAddress?: `0x${string}`;
  uniswapXFlashFillerDeployTx?: string;
  uniswapXFlashFillerArbAddress?: `0x${string}`;
  uniswapXFlashFillerArbDeployTx?: string;
  totalExecutions?: number;
  totalProfitUsd?: number;
  lastRunAt?: string;
}

export function loadLiveState(): LiveState {
  if (fs.existsSync(STATE_FILE)) {
    try {
      return JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
    } catch {
      return {};
    }
  }
  return {};
}

export function saveLiveState(state: Partial<LiveState>) {
  const existing = loadLiveState();
  const merged = { ...existing, ...state, lastRunAt: new Date().toISOString() };
  fs.writeFileSync(STATE_FILE, JSON.stringify(merged, null, 2), 'utf-8');
}

export interface OperatorContext {
  account: Account;
  publicClient: PublicClient;
  walletClient: WalletClient;
  rpcUrl: string;
  executorAddress?: `0x${string}`;
  treasuryAddress: `0x${string}`;
  minProfitUsd: number;
  pollIntervalMs: number;
}

export async function initOperatorContext(): Promise<OperatorContext> {
  loadEnvFile();

  const rawKey = process.env.OPERATOR_PRIVATE_KEY || process.env.PRIVATE_KEY;
  if (!rawKey || rawKey.includes('0000000000000000000000000000000000000000')) {
    throw new Error(
      `[CONFIG ERROR] No valid private key found!\n` +
      `Please configure your Arbitrum One private key in scripts/.env:\n` +
      `  1. Copy template: cp scripts/.env.example scripts/.env\n` +
      `  2. Set: OPERATOR_PRIVATE_KEY=0x...\n` +
      `  3. Ensure wallet has ~0.002 to 0.005 ETH on Arbitrum One for gas fees.`
    );
  }

  const formattedKey = (rawKey.startsWith('0x') ? rawKey : `0x${rawKey}`) as `0x${string}`;
  const account = privateKeyToAccount(formattedKey);
  const rpcUrl = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';

  const transport = fallback([
    http(rpcUrl),
    http('https://arbitrum-one-rpc.publicnode.com'),
    http('https://arbitrum.drpc.org')
  ], { rank: false });

  const publicClient = createPublicClient({
    chain: arbitrum,
    transport
  });

  const walletClient = createWalletClient({
    account,
    chain: arbitrum,
    transport
  });

  // Check state file for deployed executor if not in env
  const state = loadLiveState();
  let executorAddress = process.env.FLASH_EXECUTOR_ADDRESS as `0x${string}` | undefined;
  if (!executorAddress && state.flashExecutorAddress) {
    executorAddress = state.flashExecutorAddress;
  }

  const treasuryAddress = (process.env.TREASURY_ADDRESS && isAddress(process.env.TREASURY_ADDRESS))
    ? (process.env.TREASURY_ADDRESS as `0x${string}`)
    : account.address;

  const minProfitUsd = parseFloat(process.env.MIN_NET_PROFIT_USD || '10.0');
  const pollIntervalMs = parseInt(process.env.POLL_INTERVAL_MS || '2000', 10);

  return {
    account,
    publicClient,
    walletClient,
    rpcUrl,
    executorAddress,
    treasuryAddress,
    minProfitUsd,
    pollIntervalMs
  };
}

export async function initBaseOperatorContext(): Promise<OperatorContext> {
  loadEnvFile();

  const rawKey = process.env.OPERATOR_PRIVATE_KEY || process.env.PRIVATE_KEY;
  if (!rawKey || rawKey.includes('0000000000000000000000000000000000000000')) {
    throw new Error(`[CONFIG ERROR] No valid private key found!`);
  }

  const formattedKey = (rawKey.startsWith('0x') ? rawKey : `0x${rawKey}`) as `0x${string}`;
  const account = privateKeyToAccount(formattedKey);
  const rpcUrl = process.env.BASE_RPC_URL || 'https://mainnet.base.org';

  const transport = fallback([
    http(rpcUrl),
    http('https://base-rpc.publicnode.com'),
    http('https://base.drpc.org'),
    http('https://1rpc.io/base')
  ], { rank: false });

  const publicClient = createPublicClient({
    chain: base,
    transport
  });

  const walletClient = createWalletClient({
    account,
    chain: base,
    transport
  });

  const state = loadLiveState();
  let executorAddress = process.env.BASE_FLASH_EXECUTOR_ADDRESS as `0x${string}` | undefined;
  if (!executorAddress && state.baseFlashExecutorAddress) {
    executorAddress = state.baseFlashExecutorAddress;
  }

  const treasuryAddress = (process.env.TREASURY_ADDRESS && isAddress(process.env.TREASURY_ADDRESS))
    ? (process.env.TREASURY_ADDRESS as `0x${string}`)
    : account.address;

  const minProfitUsd = parseFloat(process.env.MIN_NET_PROFIT_USD || '10.0');
  const pollIntervalMs = parseInt(process.env.BASE_POLL_INTERVAL_MS || '200', 10);

  return {
    account,
    publicClient,
    walletClient,
    rpcUrl,
    executorAddress,
    treasuryAddress,
    minProfitUsd,
    pollIntervalMs
  };
}

export async function initRobinhoodOperatorContext(): Promise<OperatorContext> {
  loadEnvFile();

  const rawKey = process.env.OPERATOR_PRIVATE_KEY || process.env.PRIVATE_KEY;
  if (!rawKey || rawKey.includes('0000000000000000000000000000000000000000')) {
    throw new Error(`[CONFIG ERROR] No valid private key found for Robinhood Chain!`);
  }

  const formattedKey = (rawKey.startsWith('0x') ? rawKey : `0x${rawKey}`) as `0x${string}`;
  const account = privateKeyToAccount(formattedKey);
  const rpcUrl = process.env.ROBINHOOD_RPC_URL || 'https://rpc.mainnet.chain.robinhood.com';

  const publicClient = createPublicClient({
    chain: robinhood,
    transport: http(rpcUrl)
  });

  const walletClient = createWalletClient({
    account,
    chain: robinhood,
    transport: http(rpcUrl)
  });

  const state = loadLiveState();
  let executorAddress = (process.env.ROBINHOOD_EXECUTOR_ADDRESS || state.robinhoodExecutorAddress || '0xba1bb00447cd75b941b14aecd09e37f9ab461e38') as `0x${string}`;

  const treasuryAddress = (process.env.TREASURY_ADDRESS && isAddress(process.env.TREASURY_ADDRESS))
    ? (process.env.TREASURY_ADDRESS as `0x${string}`)
    : account.address;

  const minProfitUsd = parseFloat(process.env.MIN_NET_PROFIT_USD || '10.0');
  const pollIntervalMs = parseInt(process.env.ROBINHOOD_POLL_INTERVAL_MS || '250', 10);

  return {
    account,
    publicClient,
    walletClient,
    rpcUrl,
    executorAddress,
    treasuryAddress,
    minProfitUsd,
    pollIntervalMs
  };
}

export async function checkGasBalance(client: PublicClient, address: `0x${string}`) {
  const balanceWei = await client.getBalance({ address });
  const balanceEth = Number(formatEther(balanceWei));
  const gasPriceWei = await client.getGasPrice();
  const gasPriceGwei = Number(formatUnits(gasPriceWei, 9));

  return {
    balanceWei,
    balanceEth,
    gasPriceWei,
    gasPriceGwei,
    isFunded: balanceEth >= 0.0008, // At least enough for 20 executions or 1 deploy
    estimatedExecutionsRemaining: Math.floor(balanceEth / 0.000040)
  };
}
