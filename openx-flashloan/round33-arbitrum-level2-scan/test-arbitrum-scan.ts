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

const CANDIDATE_TOKENS = [
  { name: 'WBTC', address: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f') },
  { name: 'UNI', address: getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0') },
  { name: 'wstETH', address: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529') },
  { name: 'PENDLE', address: getAddress('0x0c880f67ed50048506059d3e8e19e74d71b60d7b') },
  { name: 'GMX', address: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a') },
  { name: 'CRV', address: getAddress('0x11cDb42B0EB467341f31Fb579555944EdB272153') },
  { name: 'LDO', address: getAddress('0x13Ad51ed4F1B7e9dc168d8a00cB3f4dDD85EfA60') }
];

async function scanArbitrum() {
  const block = await client.getBlockNumber();
  const balance = await client.getBalance({ address: OPERATOR_ADDRESS });
  console.log(`Arbitrum One Block #${block} | Operator Balance: ${formatEther(balance)} ETH\n`);

  const institutionalBorrow = parseUnits('45', 18); // 45 WETH ($118k USD > $100k)

  const venuePairs = [
    { buyVenue: DexVenue.PANCAKESWAP_V3, sellVenue: DexVenue.CAMELOT_V3, buyFee: 2500, sellFee: 0, label: 'Pan2500 -> Camelot' },
    { buyVenue: DexVenue.PANCAKESWAP_V3, sellVenue: DexVenue.UNISWAP_V3, buyFee: 500, sellFee: 500, label: 'Pan500 -> Uni500' },
    { buyVenue: DexVenue.PANCAKESWAP_V3, sellVenue: DexVenue.UNISWAP_V3, buyFee: 2500, sellFee: 3000, label: 'Pan2500 -> Uni3000' },
    { buyVenue: DexVenue.UNISWAP_V3, sellVenue: DexVenue.CAMELOT_V3, buyFee: 500, sellFee: 0, label: 'Uni500 -> Camelot' },
    { buyVenue: DexVenue.UNISWAP_V3, sellVenue: DexVenue.CAMELOT_V3, buyFee: 3000, sellFee: 0, label: 'Uni3000 -> Camelot' },
    { buyVenue: DexVenue.CAMELOT_V3, sellVenue: DexVenue.UNISWAP_V3, buyFee: 0, sellFee: 500, label: 'Camelot -> Uni500' },
    { buyVenue: DexVenue.CAMELOT_V3, sellVenue: DexVenue.UNISWAP_V3, buyFee: 0, sellFee: 3000, label: 'Camelot -> Uni3000' },
    { buyVenue: DexVenue.CAMELOT_V3, sellVenue: DexVenue.PANCAKESWAP_V3, buyFee: 0, sellFee: 2500, label: 'Camelot -> Pan2500' }
  ];

  const testAmounts = [
    { label: '0.0001 WETH', amount: parseUnits('0.0001', 18) },
    { label: '0.38 WETH ($1,000 USD)', amount: parseUnits('0.38', 18) },
    { label: '42.75 WETH (95% Borrow Allocation)', amount: parseUnits('42.75', 18) }
  ];

  console.log('Testing candidates across sizes and venue pairs...\n');

  for (const token of CANDIDATE_TOKENS) {
    console.log(`=== Token: ${token.name} (${token.address}) ===`);
    for (const vp of venuePairs) {
      for (const ta of testAmounts) {
        try {
          // Probe profit by requesting huge minProfit
          await client.simulateContract({
            address: EXECUTOR_ADDRESS,
            abi: EXECUTOR_ABI,
            functionName: 'executeMultiSplitPairArbitrage',
            args: [{
              flashToken: WETH,
              flashAmount: institutionalBorrow,
              minProfit: parseUnits('1000', 18),
              legs: [{
                targetToken: token.address,
                amountIn: ta.amount,
                buyVenue: vp.buyVenue,
                sellVenue: vp.sellVenue,
                buyFee: vp.buyFee,
                sellFee: vp.sellFee
              }]
            }],
            account: OPERATOR_ADDRESS
          });
        } catch (err: any) {
          if (err.cause?.data?.args && err.cause.data.errorName === 'InsufficientProfit') {
            const actualProfitWei = err.cause.data.args[0] as bigint;
            const profitEth = Number(formatEther(actualProfitWei));
            const profitUsd = profitEth * 2630.0;
            console.log(`  [${vp.label}] [${ta.label}]: PROFIT = ${actualProfitWei.toString()} wei (${(Number(actualProfitWei)/1e9).toFixed(2)} Gwei / $${profitUsd.toFixed(6)} USD) | >$10: ${profitUsd > 10 ? 'YES! 🎉' : 'NO'}`);
          } else {
            // Reverted with other error (e.g. pool not initialized or negative return)
            const errName = err.cause?.data?.errorName || err.shortMessage?.slice(0, 40) || 'Revert';
            if (ta.label.includes('0.0001')) {
              // Only print on small amount to reduce noise if pool doesn't exist
              // console.log(`  [${vp.label}] [${ta.label}]: ${errName}`);
            } else if (ta.label.includes('$1,000')) {
              console.log(`  [${vp.label}] [${ta.label}]: REVERT (${errName}) - Deficit/Loss`);
            }
          }
        }
      }
    }
  }
}

scanArbitrum().catch(console.error);
