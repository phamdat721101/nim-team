import { createPublicClient, http, parseAbi, parseUnits, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import * as path from 'path';
import * as fs from 'fs';

function loadEnv() {
  const p = path.resolve(process.env.HOME || '', '.flashloan-agent/flashloan-skill/.env');
  if (fs.existsSync(p)) {
    for (const line of fs.readFileSync(p, 'utf-8').split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [k, ...v] = trimmed.split('=');
      if (k && !process.env[k.trim()]) process.env[k.trim()] = v.join('=').trim().replace(/^["']|["']$/g, '');
    }
  }
}
loadEnv();

import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const rawKey = process.env.OPERATOR_PRIVATE_KEY || process.env.WALLET_PRIVATE_KEY || process.env.PRIVATE_KEY;
const account = privateKeyToAccount((rawKey.startsWith('0x') ? rawKey : '0x' + rawKey) as any);
const EXECUTOR = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

const CANDIDATES = [
  { name: 'LINK', addr: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4') },
  { name: 'GMX', addr: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a') },
  { name: 'MAGIC', addr: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342') },
  { name: 'JONES', addr: getAddress('0x10393c20975cF177a3513071bC110f7962CD67da') }
];

async function main() {
  console.log('Testing arbitrage simulation across candidates with minProfit = 1n...');
  for (const c of CANDIDATES) {
    for (const size of [50, 100]) {
      for (const [buyV, buyFee, sellV, sellFee] of [
        [1, 0, 2, 500],   // Cam -> Uni 500
        [2, 500, 1, 0],   // Uni 500 -> Cam
        [1, 0, 2, 3000],  // Cam -> Uni 3000
        [2, 3000, 1, 0],  // Uni 3000 -> Cam
        [2, 500, 0, 500], // Uni 500 -> Pan 500
        [0, 500, 2, 500]  // Pan 500 -> Uni 500
      ]) {
        try {
          await client.simulateContract({
            account,
            address: EXECUTOR,
            abi: MULTI_SPLIT_EXECUTOR_ABI,
            functionName: 'executeMultiSplitPairArbitrage',
            args: [{
              flashToken: USDC,
              flashAmount: parseUnits('110', 6),
              minProfit: 1n,
              legs: [{
                targetToken: c.addr,
                amountIn: parseUnits(size.toString(), 6),
                buyVenue: buyV,
                sellVenue: sellV,
                buyFee,
                sellFee
              }]
            }]
          });
          console.log(`PROFIT FOUND! ${c.name} size=${size} buy=${buyV} sell=${sellV}`);
        } catch {}
      }
    }
  }
  console.log('Search finished.');
}
main().catch(console.error);
