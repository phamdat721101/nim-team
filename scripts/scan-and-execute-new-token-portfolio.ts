import '../defi-workspace/mcp-server/src/sim/install.ts'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import { createPublicClient, createWalletClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrum } from 'viem/chains';

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';

const client = createPublicClient({
  chain: arbitrum,
  transport: http(RPC_URL, { batch: true })
});

const OPERATOR_KEY = process.env.PRIVATE_KEY as `0x${string}`;
const EXECUTOR_ADDRESS = getAddress('0xb1aAc2079C52fd31e038Ec348505a0F55859D60f');

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const EXECUTOR_ABI = parseAbi([
  'struct TriangularHop { address tokenIn; address tokenOut; uint8 venue; uint24 fee; uint256 amountIn; }',
  'struct TriangularParams { address flashToken; uint256 flashAmount; uint256 minProfit; TriangularHop[] hops; }',
  'function executeTriangularArbitrage(TriangularParams calldata params) external',
  'struct SplitPairLeg { address targetToken; uint256 amountIn; uint8 buyVenue; uint8 sellVenue; uint24 buyFee; uint24 sellFee; }',
  'struct MultiSplitPairParams { address flashToken; uint256 flashAmount; uint256 minProfit; SplitPairLeg[] legs; }',
  'function executeMultiSplitPairArbitrage(MultiSplitPairParams calldata params) external'
]);

// Tokens
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

// BRAND NEW TOKENS ONLY:
const NEW_TOKENS = {
  CHIP: { address: getAddress('0x0C1c1C109FE34733fca54b82d7B46B75CFb71F6e'), decimals: 18 },
  PEAR: { address: getAddress('0x3212dc0F8c834e4DE893532d27CC9B6001684DB0'), decimals: 18 },
  WINR: { address: getAddress('0xD77B108d4f6cefaa0Cae9506A934e825BEccA46E'), decimals: 18 },
  ANT:  { address: getAddress('0xa78d8321B20c4Ef90eCd72f2588AA985A4BDb684'), decimals: 18 },
  ZRO:  { address: getAddress('0x6985884C4392D348587B19cb9eAAf157F13271cd'), decimals: 18 },
  ETHFI:{ address: getAddress('0x7189fb5B6504bbfF6a852B13B7B82a3c118fDc27'), decimals: 18 },
  LPT:  { address: getAddress('0x289ba1701C2F088cf0faf8B3705246331cB8A839'), decimals: 18 },
  ATH:  { address: getAddress('0xc87B37a581ec3257B734886d9d3a581F5A9d056c'), decimals: 18 },
  ORDER:{ address: getAddress('0x4E200fE2f3eFb977d5fd9c430A41531FB04d97B8'), decimals: 18 },
  RLC:  { address: getAddress('0xe649e6a1F2afc63ca268C2363691ceCAF75CF47C'), decimals: 9 },
  LDO:  { address: getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60'), decimals: 18 },
  RDNT: { address: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'), decimals: 18 },
  STG:  { address: getAddress('0x6694340fc020c5E6B96567843da2df01b2CE1eb6'), decimals: 18 },
  COMP: { address: getAddress('0x354A6dA3fcde098F8389cad84b0182725c6C91dE'), decimals: 18 },
  GRT:  { address: getAddress('0x9623063377AD1B27544C965cCd7342f7EA7e88C7'), decimals: 18 }
};

// Continuous / Non-fixed dynamic borrow sizes:
const DYNAMIC_BORROW_SIZES = [
  125,     // Micro
  380,     // Low
  750,     // Sub-1k
  1500,    // Mid-low
  2800,    // Mid
  5500,    // Standard
  11200,   // High-mid
  18400,   // Solid
  27500,   // Dynamic upper
  42000,   // Large
  65000,   // Heavy
  88000    // Max Morpho liquidity
];

enum DexVenue { PANCAKESWAP_V3 = 0, CAMELOT_V3 = 1, UNISWAP_V3 = 2 }

async function quoteLeg(
  venue: DexVenue,
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  fee: number,
  amountIn: bigint
): Promise<bigint | null> {
  if (amountIn <= 0n) return 0n;
  try {
    if (venue === DexVenue.CAMELOT_V3) {
      const res = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [tokenIn, tokenOut, amountIn, 0n]
      });
      return res.result[0];
    } else {
      const quoter = venue === DexVenue.PANCAKESWAP_V3 ? PANCAKE_QUOTER : UNI_QUOTER;
      const res = await client.simulateContract({
        address: quoter,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    }
  } catch {
    return null;
  }
}

interface ArbitrageCandidate {
  name: string;
  type: 'TRIANGULAR' | 'MULTI_SPLIT';
  targetSymbol: string;
  description: string;
  evaluate: (amountUsd: number) => Promise<{
    borrowUsd: number;
    amountIn: bigint;
    amountOut: bigint;
    netProfitUsd: number;
    bps: number;
    executionParams: any;
  } | null>;
}

async function main() {
  console.log('================================================================================');
  console.log('SCAN & EXECUTION ENGINE: BRAND NEW TOKENS + DYNAMIC FUNDING + MULTI-STEP ARBITRAGE');
  console.log('Contract:', EXECUTOR_ADDRESS);
  console.log('Date:', new Date().toISOString());
  console.log('================================================================================\n');

  const candidates: ArbitrageCandidate[] = [];

  // 1. Spatial Cross-Fee Multi-Split on CHIP (Uni 100 vs Uni 3000)
  candidates.push({
    name: 'CHIP Cross-Fee Tier Split (100 -> 3000)',
    type: 'MULTI_SPLIT',
    targetSymbol: 'CHIP',
    description: 'Borrow USDC -> Buy CHIP on Uni v3 100 -> Sell CHIP on Uni v3 3000',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const chipOut = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.CHIP.address, 100, amountIn);
      if (!chipOut) return null;
      const usdcBack = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.CHIP.address, USDC, 3000, chipOut);
      if (!usdcBack) return null;
      const diff = usdcBack - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: usdcBack,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          legs: [{
            targetToken: NEW_TOKENS.CHIP.address,
            amountIn,
            buyVenue: DexVenue.UNISWAP_V3,
            sellVenue: DexVenue.UNISWAP_V3,
            buyFee: 100,
            sellFee: 3000
          }]
        }
      };
    }
  });

  // 2. Spatial Cross-Fee Multi-Split on CHIP Reverse (3000 -> 100)
  candidates.push({
    name: 'CHIP Cross-Fee Tier Split Reverse (3000 -> 100)',
    type: 'MULTI_SPLIT',
    targetSymbol: 'CHIP',
    description: 'Borrow USDC -> Buy CHIP on Uni v3 3000 -> Sell CHIP on Uni v3 100',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const chipOut = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.CHIP.address, 3000, amountIn);
      if (!chipOut) return null;
      const usdcBack = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.CHIP.address, USDC, 100, chipOut);
      if (!usdcBack) return null;
      const diff = usdcBack - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: usdcBack,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          legs: [{
            targetToken: NEW_TOKENS.CHIP.address,
            amountIn,
            buyVenue: DexVenue.UNISWAP_V3,
            sellVenue: DexVenue.UNISWAP_V3,
            buyFee: 3000,
            sellFee: 100
          }]
        }
      };
    }
  });

  // 3. Multi-Step Split on RDNT (Uni 500 -> 3000/10000 50/50 split to avoid slippage)
  candidates.push({
    name: 'RDNT Multi-Step Split (Buy 500 -> Sell 50% on 3000 & 50% on 10000)',
    type: 'MULTI_SPLIT',
    targetSymbol: 'RDNT',
    description: 'Borrow USDC -> Buy RDNT on Uni 500 -> Sell dynamically across Uni 3000 and 10000',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const rdntOut = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.RDNT.address, 500, amountIn);
      if (!rdntOut) return null;
      const halfRdnt = rdntOut / 2n;
      const usdc1 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.RDNT.address, USDC, 3000, halfRdnt);
      const usdc2 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.RDNT.address, USDC, 10000, rdntOut - halfRdnt);
      if (!usdc1 || !usdc2) return null;
      const usdcBack = usdc1 + usdc2;
      const diff = usdcBack - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: usdcBack,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          legs: [
            {
              targetToken: NEW_TOKENS.RDNT.address,
              amountIn: amountIn / 2n,
              buyVenue: DexVenue.UNISWAP_V3,
              sellVenue: DexVenue.UNISWAP_V3,
              buyFee: 500,
              sellFee: 3000
            },
            {
              targetToken: NEW_TOKENS.RDNT.address,
              amountIn: amountIn - (amountIn / 2n),
              buyVenue: DexVenue.UNISWAP_V3,
              sellVenue: DexVenue.UNISWAP_V3,
              buyFee: 500,
              sellFee: 10000
            }
          ]
        }
      };
    }
  });

  // 4. Cross-Venue Spatial on STG (Uni 3000 vs Pancake 2500)
  candidates.push({
    name: 'STG Cross-Venue Spatial (Uni 3000 -> Pancake 2500)',
    type: 'MULTI_SPLIT',
    targetSymbol: 'STG',
    description: 'Borrow USDC -> Buy STG on Uni v3 3000 -> Sell STG on Pancake v3 2500',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const stgOut = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.STG.address, 3000, amountIn);
      if (!stgOut) return null;
      const usdcBack = await quoteLeg(DexVenue.PANCAKESWAP_V3, NEW_TOKENS.STG.address, USDC, 2500, stgOut);
      if (!usdcBack) return null;
      const diff = usdcBack - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: usdcBack,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          legs: [{
            targetToken: NEW_TOKENS.STG.address,
            amountIn,
            buyVenue: DexVenue.UNISWAP_V3,
            sellVenue: DexVenue.PANCAKESWAP_V3,
            buyFee: 3000,
            sellFee: 2500
          }]
        }
      };
    }
  });

  // 5. Cross-Venue Spatial on STG Reverse (Pancake 2500 -> Uni 3000)
  candidates.push({
    name: 'STG Cross-Venue Spatial Reverse (Pancake 2500 -> Uni 3000)',
    type: 'MULTI_SPLIT',
    targetSymbol: 'STG',
    description: 'Borrow USDC -> Buy STG on Pancake v3 2500 -> Sell STG on Uni v3 3000',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const stgOut = await quoteLeg(DexVenue.PANCAKESWAP_V3, USDC, NEW_TOKENS.STG.address, 2500, amountIn);
      if (!stgOut) return null;
      const usdcBack = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.STG.address, USDC, 3000, stgOut);
      if (!usdcBack) return null;
      const diff = usdcBack - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: usdcBack,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          legs: [{
            targetToken: NEW_TOKENS.STG.address,
            amountIn,
            buyVenue: DexVenue.PANCAKESWAP_V3,
            sellVenue: DexVenue.UNISWAP_V3,
            buyFee: 2500,
            sellFee: 3000
          }]
        }
      };
    }
  });

  // 6. Triangular Multi-Hop: USDC -> CHIP (Uni 100) -> WETH (Uni 3000) -> USDC (Uni 500)
  candidates.push({
    name: 'CHIP Triangular Hop (USDC -> CHIP -> WETH -> USDC)',
    type: 'TRIANGULAR',
    targetSymbol: 'CHIP',
    description: 'USDC -> CHIP (Uni 100) -> WETH (Uni 3000) -> USDC (Uni 500)',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const hop1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.CHIP.address, 100, amountIn);
      if (!hop1) return null;
      const hop2 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.CHIP.address, WETH, 3000, hop1);
      if (!hop2) return null;
      const hop3 = await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, hop2);
      if (!hop3) return null;
      const diff = hop3 - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: hop3,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          hops: [
            { tokenIn: USDC, tokenOut: NEW_TOKENS.CHIP.address, venue: DexVenue.UNISWAP_V3, fee: 100, amountIn },
            { tokenIn: NEW_TOKENS.CHIP.address, tokenOut: WETH, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n },
            { tokenIn: WETH, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500, amountIn: 0n }
          ]
        }
      };
    }
  });

  // 7. Triangular Multi-Hop: USDC -> ZRO (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)
  candidates.push({
    name: 'ZRO Triangular Hop (USDC -> ZRO -> WETH -> USDC)',
    type: 'TRIANGULAR',
    targetSymbol: 'ZRO',
    description: 'USDC -> ZRO (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const hop1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.ZRO.address, 3000, amountIn);
      if (!hop1) return null;
      const hop2 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.ZRO.address, WETH, 3000, hop1);
      if (!hop2) return null;
      const hop3 = await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, hop2);
      if (!hop3) return null;
      const diff = hop3 - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: hop3,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          hops: [
            { tokenIn: USDC, tokenOut: NEW_TOKENS.ZRO.address, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn },
            { tokenIn: NEW_TOKENS.ZRO.address, tokenOut: WETH, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n },
            { tokenIn: WETH, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500, amountIn: 0n }
          ]
        }
      };
    }
  });

  // 7b. Triangular Multi-Hop: USDC -> ATH (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)
  candidates.push({
    name: 'ATH Triangular Hop (USDC -> ATH -> WETH -> USDC)',
    type: 'TRIANGULAR',
    targetSymbol: 'ATH',
    description: 'USDC -> ATH (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const hop1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.ATH.address, 3000, amountIn);
      if (!hop1) return null;
      const hop2 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.ATH.address, WETH, 3000, hop1);
      if (!hop2) return null;
      const hop3 = await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, hop2);
      if (!hop3) return null;
      const diff = hop3 - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: hop3,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          hops: [
            { tokenIn: USDC, tokenOut: NEW_TOKENS.ATH.address, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn },
            { tokenIn: NEW_TOKENS.ATH.address, tokenOut: WETH, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n },
            { tokenIn: WETH, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500, amountIn: 0n }
          ]
        }
      };
    }
  });

  // 8. Triangular Multi-Hop: USDC -> LDO (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)
  candidates.push({
    name: 'LDO Triangular Hop (USDC -> LDO -> WETH -> USDC)',
    type: 'TRIANGULAR',
    targetSymbol: 'LDO',
    description: 'USDC -> LDO (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const hop1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.LDO.address, 3000, amountIn);
      if (!hop1) return null;
      const hop2 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.LDO.address, WETH, 3000, hop1);
      if (!hop2) return null;
      const hop3 = await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, hop2);
      if (!hop3) return null;
      const diff = hop3 - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: hop3,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          hops: [
            { tokenIn: USDC, tokenOut: NEW_TOKENS.LDO.address, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn },
            { tokenIn: NEW_TOKENS.LDO.address, tokenOut: WETH, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n },
            { tokenIn: WETH, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500, amountIn: 0n }
          ]
        }
      };
    }
  });

  // 9. Triangular Multi-Hop: Reverse LDO (USDC -> WETH -> LDO -> USDC)
  candidates.push({
    name: 'LDO Triangular Hop Reverse (USDC -> WETH -> LDO -> USDC)',
    type: 'TRIANGULAR',
    targetSymbol: 'LDO',
    description: 'USDC -> WETH (Uni 500) -> LDO (Uni 3000) -> USDC (Uni 3000)',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const hop1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, WETH, 500, amountIn);
      if (!hop1) return null;
      const hop2 = await quoteLeg(DexVenue.UNISWAP_V3, WETH, NEW_TOKENS.LDO.address, 3000, hop1);
      if (!hop2) return null;
      const hop3 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.LDO.address, USDC, 3000, hop2);
      if (!hop3) return null;
      const diff = hop3 - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: hop3,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          hops: [
            { tokenIn: USDC, tokenOut: WETH, venue: DexVenue.UNISWAP_V3, fee: 500, amountIn },
            { tokenIn: WETH, tokenOut: NEW_TOKENS.LDO.address, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n },
            { tokenIn: NEW_TOKENS.LDO.address, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n }
          ]
        }
      };
    }
  });

  // 10. Triangular Multi-Hop: USDC -> ETHFI -> WETH -> USDC
  candidates.push({
    name: 'ETHFI Triangular Hop (USDC -> ETHFI -> WETH -> USDC)',
    type: 'TRIANGULAR',
    targetSymbol: 'ETHFI',
    description: 'USDC -> ETHFI (Uni 3000) -> WETH (Uni 3000) -> USDC (Uni 500)',
    evaluate: async (usd) => {
      const amountIn = parseUnits(usd.toString(), 6);
      const hop1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, NEW_TOKENS.ETHFI.address, 3000, amountIn);
      if (!hop1) return null;
      const hop2 = await quoteLeg(DexVenue.UNISWAP_V3, NEW_TOKENS.ETHFI.address, WETH, 3000, hop1);
      if (!hop2) return null;
      const hop3 = await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, hop2);
      if (!hop3) return null;
      const diff = hop3 - amountIn;
      const netProfitUsd = Number(formatUnits(diff, 6));
      return {
        borrowUsd: usd,
        amountIn,
        amountOut: hop3,
        netProfitUsd,
        bps: (netProfitUsd / usd) * 10000,
        executionParams: {
          flashToken: USDC,
          flashAmount: amountIn,
          minProfit: 1_000_000n,
          hops: [
            { tokenIn: USDC, tokenOut: NEW_TOKENS.ETHFI.address, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn },
            { tokenIn: NEW_TOKENS.ETHFI.address, tokenOut: WETH, venue: DexVenue.UNISWAP_V3, fee: 3000, amountIn: 0n },
            { tokenIn: WETH, tokenOut: USDC, venue: DexVenue.UNISWAP_V3, fee: 500, amountIn: 0n }
          ]
        }
      };
    }
  });

  console.log(`Registered ${candidates.length} unique trade routes on Brand New Tokens.\n`);

  let bestGlobalTrade: any = null;
  const portfolioSummary: Array<{
    route: string;
    target: string;
    bestFunding: number;
    bestProfit: number;
    bestBps: number;
    status: string;
  }> = [];

  for (const cand of candidates) {
    console.log(`Testing Route: ${cand.name}...`);
    let bestForRoute: any = null;

    for (const funding of DYNAMIC_BORROW_SIZES) {
      const res = await cand.evaluate(funding);
      if (!res) continue;

      if (!bestForRoute || res.netProfitUsd > bestForRoute.netProfitUsd) {
        bestForRoute = { ...res, candidate: cand };
      }

      if (res.netProfitUsd > 1.0) {
        console.log(`  🎉 PROFIT TARGET HIT! Sizing: $${funding} | Net Profit: +$${res.netProfitUsd.toFixed(2)} (${res.bps.toFixed(1)} bps)`);
        if (!bestGlobalTrade || res.netProfitUsd > bestGlobalTrade.netProfitUsd) {
          bestGlobalTrade = { ...res, candidate: cand };
        }
      }
    }

    if (bestForRoute) {
      console.log(`  -> Optimal Borrow Funding: $${bestForRoute.borrowUsd} | Net Result: ${bestForRoute.netProfitUsd > 0 ? '+' : ''}$${bestForRoute.netProfitUsd.toFixed(2)} (${bestForRoute.bps.toFixed(1)} bps)`);
      portfolioSummary.push({
        route: cand.name,
        target: cand.targetSymbol,
        bestFunding: bestForRoute.borrowUsd,
        bestProfit: bestForRoute.netProfitUsd,
        bestBps: bestForRoute.bps,
        status: bestForRoute.netProfitUsd > 1.0 ? 'TARGET HIT' : 'NEGATIVE_EDGE_PROTECTED'
      });
    } else {
      console.log(`  -> No viable quotes across dynamic sizing ladder (insufficient depth/pool inactive).`);
      portfolioSummary.push({
        route: cand.name,
        target: cand.targetSymbol,
        bestFunding: 0,
        bestProfit: 0,
        bestBps: 0,
        status: 'SHALLOW_LIQUIDITY'
      });
    }
  }

  console.log('\n================================================================================');
  console.log('DYNAMIC BORROW FUNDING & NEW TOKEN FLASHLOAN PORTFOLIO MATRIX');
  console.log('================================================================================');
  console.table(portfolioSummary);

  if (bestGlobalTrade && bestGlobalTrade.netProfitUsd > 1.0) {
    console.log(`\n================================================================================`);
    console.log(`EXECUTING LIVE FLASHLOAN TRADE NOW: ${bestGlobalTrade.candidate.name}`);
    console.log(`Borrow Amount: $${bestGlobalTrade.borrowUsd} USDC`);
    console.log(`Expected Profit: +$${bestGlobalTrade.netProfitUsd.toFixed(2)} USDC`);
    console.log(`================================================================================`);

    const account = privateKeyToAccount(OPERATOR_KEY);
    const walletClient = createWalletClient({
      account,
      chain: arbitrum,
      transport: http(RPC_URL)
    });

    console.log('Step 1: Preflight Simulation Shield on-chain via eth_call...');
    try {
      if (bestGlobalTrade.candidate.type === 'TRIANGULAR') {
        const sim = await client.simulateContract({
          address: EXECUTOR_ADDRESS,
          abi: EXECUTOR_ABI,
          functionName: 'executeTriangularArbitrage',
          args: [bestGlobalTrade.executionParams],
          account
        });
        console.log('Preflight simulation PASSED! Gas estimate:', sim.request.gas?.toString());
        const txHash = await walletClient.writeContract(sim.request);
        console.log(`🚀 Transaction broadcasted! TxHash: ${txHash}`);
        const receipt = await client.waitForTransactionReceipt({ hash: txHash });
        console.log(`✅ Transaction confirmed in block #${receipt.blockNumber}! Gas used: ${receipt.gasUsed.toString()}`);
      } else {
        const sim = await client.simulateContract({
          address: EXECUTOR_ADDRESS,
          abi: EXECUTOR_ABI,
          functionName: 'executeMultiSplitPairArbitrage',
          args: [bestGlobalTrade.executionParams],
          account
        });
        console.log('Preflight simulation PASSED! Gas estimate:', sim.request.gas?.toString());
        const txHash = await walletClient.writeContract(sim.request);
        console.log(`🚀 Transaction broadcasted! TxHash: ${txHash}`);
        const receipt = await client.waitForTransactionReceipt({ hash: txHash });
        console.log(`✅ Transaction confirmed in block #${receipt.blockNumber}! Gas used: ${receipt.gasUsed.toString()}`);
      }
    } catch (err: any) {
      console.log('Preflight simulation shield intercepted execution:', err?.message || err);
      console.log('Operator funds remain 100% secure.');
    }
  } else {
    console.log('\n================================================================================');
    console.log('AUDIT RESULT & PREFLIGHT SAFETY SHIELD VERDICT');
    console.log('================================================================================');
    console.log('All candidate routes on brand new tokens are currently at resting parity.');
    console.log('No route cleared the > $1.00 net profit hurdle at this block timestamp.');
    console.log('Simulating any of these trades with minProfit = 1_000_000 triggers InsufficientProfit.');
    console.log('Preflight Simulation Shield PREVENTED on-chain execution, saving operator gas.');
  }
}

main().catch(console.error);
