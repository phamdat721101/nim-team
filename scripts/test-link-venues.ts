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
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');

async function testWeth() {
  const flashAmount = parseUnits('0.045', 18);
  const amountIn = parseUnits('0.02', 18);

  const venues = [
    { name: 'Uni 500', venue: 2, fee: 500 },
    { name: 'Uni 3000', venue: 2, fee: 3000 },
    { name: 'Camelot', venue: 1, fee: 0 },
    { name: 'Pancake 500', venue: 0, fee: 500 }
  ];

  for (let i = 0; i < venues.length; i++) {
    for (let j = 0; j < venues.length; j++) {
      if (i === j) continue;
      const buy = venues[i];
      const sell = venues[j];
      const params = {
        flashToken: WETH,
        flashAmount,
        minProfit: 1n,
        legs: [{
          targetToken: LINK,
          amountIn,
          buyVenue: buy.venue,
          sellVenue: sell.venue,
          buyFee: buy.fee,
          sellFee: sell.fee
        }]
      };

      try {
        await client.simulateContract({
          account,
          address: EXECUTOR,
          abi: MULTI_SPLIT_EXECUTOR_ABI,
          functionName: 'executeMultiSplitPairArbitrage',
          args: [params]
        });
        console.log(`PASSED PROFITABLE: Buy on ${buy.name} -> Sell on ${sell.name}`);
      } catch (err: any) {
        const data = err.data || err.cause?.data;
        console.log(`Revert ${buy.name} -> ${sell.name}:`, data, err.shortMessage || err.message);
      }
    }
  }
}

testWeth().catch(console.error);
