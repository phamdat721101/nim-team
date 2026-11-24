import {
  createPublicClient,
  http,
  parseAbi,
  parseUnits,
  formatUnits,
  getAddress,
  decodeErrorResult
} from 'viem';
import { arbitrum } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import * as path from 'path';
import * as fs from 'fs';

function loadEnvFileDirectly() {
  const envPaths = [
    path.resolve(process.env.HOME || '', '.flashloan-agent/flashloan-skill/.env'),
    path.resolve(process.cwd(), 'scripts/.env'),
    path.resolve(process.cwd(), '.env')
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
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      } catch {}
    }
  }
}
loadEnvFileDirectly();

import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const rawKey = process.env.OPERATOR_PRIVATE_KEY || process.env.WALLET_PRIVATE_KEY || process.env.PRIVATE_KEY;
if (!rawKey) throw new Error('Missing OPERATOR_PRIVATE_KEY');
const account = privateKeyToAccount(rawKey.startsWith('0x') ? rawKey : `0x${rawKey}`);

const EXECUTOR = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');

async function testSim() {
  console.log('Testing Direction A: Buy LINK on Camelot v3 -> Sell LINK on Uniswap v3 (50 USDC)');
  const paramsA = {
    flashToken: USDC,
    flashAmount: parseUnits('110', 6),
    minProfit: 1n,
    legs: [
      {
        targetToken: LINK,
        amountIn: parseUnits('50', 6),
        buyVenue: 1, // CAMELOT_V3
        sellVenue: 2, // UNISWAP_V3
        buyFee: 0,
        sellFee: 3000 // 30 bps
      }
    ]
  };

  try {
    await client.simulateContract({
      account,
      address: EXECUTOR,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [paramsA]
    });
    console.log('Direction A PASSED!');
  } catch (err: any) {
    const data = err.data || err.cause?.data;
    if (data) {
      try {
        console.log('Direction A Decoded Error:', decodeErrorResult({ abi: MULTI_SPLIT_EXECUTOR_ABI, data }));
      } catch {
        console.log('Direction A Raw:', data);
      }
    } else {
      console.log('Direction A error:', err.shortMessage || err.message);
    }
  }

  console.log('\nTesting Direction B: Buy LINK on Uniswap v3 -> Sell LINK on Camelot v3 (50 USDC)');
  const paramsB = {
    flashToken: USDC,
    flashAmount: parseUnits('110', 6),
    minProfit: 1n,
    legs: [
      {
        targetToken: LINK,
        amountIn: parseUnits('50', 6),
        buyVenue: 2, // UNISWAP_V3
        sellVenue: 1, // CAMELOT_V3
        buyFee: 3000,
        sellFee: 0
      }
    ]
  };

  try {
    await client.simulateContract({
      account,
      address: EXECUTOR,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [paramsB]
    });
    console.log('Direction B PASSED!');
  } catch (err: any) {
    const data = err.data || err.cause?.data;
    if (data) {
      try {
        console.log('Direction B Decoded Error:', decodeErrorResult({ abi: MULTI_SPLIT_EXECUTOR_ABI, data }));
      } catch {
        console.log('Direction B Raw:', data);
      }
    } else {
      console.log('Direction B error:', err.shortMessage || err.message);
    }
  }
}

testSim().catch(console.error);
