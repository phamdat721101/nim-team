import {
  createPublicClient,
  http,
  getAddress,
  parseAbi,
  parseUnits,
  formatUnits,
  formatEther
} from 'viem';
import { arbitrum } from 'viem/chains';
import * as path from 'path';
import * as fs from 'fs';

function loadEnv() {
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
            if (!process.env[key]) process.env[key] = val;
          }
        }
      } catch {}
    }
  }
}
loadEnv();

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';
const client = createPublicClient({ chain: arbitrum, transport: http(RPC_URL) });

export const EXECUTOR_ADDRESS = getAddress('0xb1aac2079c52fd31e038ec348505a0f55859d60f');
export const OPERATOR_ADDRESS = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
export const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WSTETH = getAddress('0x5979D7b546E38E414F7E9822514be443A4800529');
const UNI = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1F7f0');

export const EXECUTOR_ABI = parseAbi([
  'struct SplitPairLeg { address targetToken; uint256 amountIn; uint8 buyVenue; uint8 sellVenue; uint24 buyFee; uint24 sellFee; }',
  'struct MultiSplitPairParams { address flashToken; uint256 flashAmount; uint256 minProfit; SplitPairLeg[] legs; }',
  'function executeMultiSplitPairArbitrage((address flashToken, uint256 flashAmount, uint256 minProfit, (address targetToken, uint256 amountIn, uint8 buyVenue, uint8 sellVenue, uint24 buyFee, uint24 sellFee)[] legs) params) external',
  'error InsufficientProfit(uint256 actualProfit, uint256 minRequired)'
]);

export enum DexVenue {
  PANCAKESWAP_V3 = 0,
  CAMELOT_V3 = 1,
  UNISWAP_V3 = 2
}

async function sim() {
  const institutionalBorrow = parseUnits('45', 18);
  const leg1In = parseUnits('0.00005', 18); // wstETH
  const leg2In = parseUnits('0.00005', 18); // UNI

  const params = {
    flashToken: WETH,
    flashAmount: institutionalBorrow,
    minProfit: 1n, // Profit > 0
    legs: [
      {
        targetToken: WSTETH,
        amountIn: leg1In,
        buyVenue: DexVenue.UNISWAP_V3,
        sellVenue: DexVenue.CAMELOT_V3,
        buyFee: 500,
        sellFee: 0
      },
      {
        targetToken: UNI,
        amountIn: leg2In,
        buyVenue: DexVenue.PANCAKESWAP_V3,
        sellVenue: DexVenue.UNISWAP_V3,
        buyFee: 500,
        sellFee: 500
      }
    ]
  };

  console.log('Simulating 2-leg multi-split arbitrage with minProfit = 1 wei...');
  try {
    await client.simulateContract({
      address: EXECUTOR_ADDRESS,
      abi: EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [params],
      account: OPERATOR_ADDRESS
    });
    console.log('✅ Combined Simulation Status: SUCCESS (true)!');
  } catch (err: any) {
    console.error('❌ Combined Simulation Failed:', err.cause?.data?.errorName || err.shortMessage || err.message);
  }

  console.log('\nChecking exact net profit via threshold probe...');
  try {
    await client.simulateContract({
      address: EXECUTOR_ADDRESS,
      abi: EXECUTOR_ABI,
      functionName: 'executeMultiSplitPairArbitrage',
      args: [{ ...params, minProfit: parseUnits('100', 18) }],
      account: OPERATOR_ADDRESS
    });
  } catch (err: any) {
    if (err.cause?.data?.args && err.cause.data.errorName === 'InsufficientProfit') {
      const actual = err.cause.data.args[0] as bigint;
      const profitEth = Number(formatEther(actual));
      const profitUsd = profitEth * 2630.0;
      console.log(`• Exact Combined Net Profit: ${actual.toString()} wei WETH (+${(Number(actual)/1e9).toFixed(2)} Gwei / $${profitUsd.toFixed(6)} USD)`);
      console.log(`• Clears > $10 USD hurdle: ${profitUsd > 10}`);
    }
  }
}

sim().catch(console.error);
