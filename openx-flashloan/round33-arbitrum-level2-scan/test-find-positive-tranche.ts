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

const WSTETH = getAddress('0x5979D7b546E38E414F7E9822514be443A4800529');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');
const GMX = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const CRV = getAddress('0x11cDb42B0EB467341f31Fb579555944EdB272153');

async function testWstethCombo() {
  const institutionalBorrow = parseUnits('45', 18);

  const testTranches = [
    parseUnits('0.00005', 18),
    parseUnits('0.0001', 18),
    parseUnits('0.0005', 18),
    parseUnits('0.001', 18),
    parseUnits('0.01', 18),
    parseUnits('0.1', 18),
    parseUnits('0.38', 18), // $1k
    parseUnits('42.75', 18) // 95%
  ];

  console.log('Testing wstETH (Uni500 -> Camelot) across tranche sizes:');
  for (const amt of testTranches) {
    try {
      await client.simulateContract({
        address: EXECUTOR_ADDRESS,
        abi: EXECUTOR_ABI,
        functionName: 'executeMultiSplitPairArbitrage',
        args: [{
          flashToken: WETH,
          flashAmount: institutionalBorrow,
          minProfit: parseUnits('1000', 18),
          legs: [{
            targetToken: WSTETH,
            amountIn: amt,
            buyVenue: DexVenue.UNISWAP_V3,
            sellVenue: DexVenue.CAMELOT_V3,
            buyFee: 500,
            sellFee: 0
          }]
        }],
        account: OPERATOR_ADDRESS
      });
    } catch (err: any) {
      if (err.cause?.data?.args && err.cause.data.errorName === 'InsufficientProfit') {
        const actual = err.cause.data.args[0] as bigint;
        const profitUsd = Number(formatEther(actual)) * 2630.0;
        console.log(`  Size ${formatUnits(amt, 18).padStart(10)} WETH: Profit = ${actual.toString().padStart(12)} wei (+${(Number(actual)/1e9).toFixed(2)} Gwei / $${profitUsd.toFixed(6)} USD) | >$10: ${profitUsd > 10}`);
      } else {
        console.log(`  Size ${formatUnits(amt, 18).padStart(10)} WETH: REVERT (${err.cause?.data?.errorName || err.shortMessage?.slice(0, 30)})`);
      }
    }
  }
}

testWstethCombo().catch(console.error);
