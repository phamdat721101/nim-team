import {
  createPublicClient,
  http,
  parseAbi,
  parseUnits,
  formatUnits,
  getAddress,
  decodeErrorResult
} from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrum } from 'viem/chains';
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
const DAI = getAddress('0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');

async function testSim() {
  const params = {
    flashToken: USDC,
    flashAmount: parseUnits('110', 6),
    minProfit: 1n,
    legs: [
      {
        targetToken: DAI,
        amountIn: parseUnits('50', 6),
        buyVenue: 0, // PANCAKESWAP_V3
        sellVenue: 2, // UNISWAP_V3
        buyFee: 100, // 1 bps
        sellFee: 100 // 1 bps
      },
      {
        targetToken: WBTC,
        amountIn: parseUnits('50', 6),
        buyVenue: 0, // PANCAKESWAP_V3
        sellVenue: 2, // UNISWAP_V3
        buyFee: 500, // 5 bps
        sellFee: 500 // 5 bps
      }
    ]
  };

  try {
    await client.simulateContract({
      account,
      address: EXECUTOR,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [params]
    });
    console.log('Simulation PASSED!');
  } catch (err: any) {
    console.log('Error name:', err.name);
    console.log('Short message:', err.shortMessage);
    const data = err.data || err.cause?.data;
    if (data) {
      try {
        const decoded = decodeErrorResult({
          abi: MULTI_SPLIT_EXECUTOR_ABI,
          data
        });
        console.log('Decoded Error:', decoded);
      } catch (e) {
        console.log('Could not decode error data:', data);
      }
    }
  }
}

testSim().catch(console.error);
