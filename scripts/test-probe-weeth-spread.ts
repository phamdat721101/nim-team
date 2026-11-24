import { createPublicClient, http, formatUnits, parseUnits } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

const WETH = '0x4200000000000000000000000000000000000006' as const;
const weETH = '0x04C0599Ae5A44757c0af6F9eC3b93da8976c150A' as const;
const wstETH = '0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452' as const;
const USDe = '0x5d3a536E4D6DbD6114cc1Ead35777bAB948E3643' as const;
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as const;

const AERO_ROUTER = '0xcF77a3Ba9A5CA399B7c74d54e5b1Beb874E43' as const;
const UNI_QUOTER_V2 = '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a' as const;

const AERO_ROUTER_ABI = [
  {
    type: 'function',
    name: 'getAmountOut',
    inputs: [
      { name: 'amountIn', type: 'uint256' },
      { name: 'tokenIn', type: 'address' },
      { name: 'tokenOut', type: 'address' }
    ],
    outputs: [
      { name: 'amount', type: 'uint256' },
      { name: 'stable', type: 'bool' }
    ],
    stateMutability: 'view'
  }
] as const;

const UNI_QUOTER_ABI = [
  {
    type: 'function',
    name: 'quoteExactInputSingle',
    inputs: [
      {
        components: [
          { name: 'tokenIn', type: 'address' },
          { name: 'tokenOut', type: 'address' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'fee', type: 'uint24' },
          { name: 'sqrtPriceLimitX96', type: 'uint160' }
        ],
        name: 'params',
        type: 'tuple'
      }
    ],
    outputs: [
      { name: 'amountOut', type: 'uint256' },
      { name: 'sqrtPriceX96After', type: 'uint160' },
      { name: 'initializedTicksCrossed', type: 'uint32' },
      { name: 'gasEstimate', type: 'uint256' }
    ],
    stateMutability: 'nonpayable'
  }
] as const;

async function probePair(name: string, tokenIn: `0x${string}`, tokenOut: `0x${string}`, testAmounts: bigint[], decimalsIn: number, decimalsOut: number) {
  console.log(`\n================================================================================`);
  console.log(`   PROBING REAL ON-CHAIN SPREAD & SLIPPAGE: ${name}`);
  console.log(`================================================================================`);

  for (const amtIn of testAmounts) {
    const formattedIn = formatUnits(amtIn, decimalsIn);
    console.log(`\n--- Test Amount In: ${formattedIn} tokens ---`);

    // 1. Uniswap v3 Quote (tokenIn -> tokenOut)
    let uniOut: bigint = 0n;
    try {
      const res = await client.simulateContract({
        address: UNI_QUOTER_V2,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{
          tokenIn,
          tokenOut,
          amountIn: amtIn,
          fee: 100, // 0.01%
          sqrtPriceLimitX96: 0n
        }]
      });
      uniOut = (res.result as any)[0];
      const rateUni = Number(formatUnits(uniOut, decimalsOut)) / Number(formattedIn);
      console.log(`  [Uni v3 100 bps] Out: ${formatUnits(uniOut, decimalsOut)} | Rate: ${rateUni.toFixed(6)}`);
    } catch (e: any) {
      console.log(`  [Uni v3 100 bps] Reverted: ${e.shortMessage || e.message}`);
    }

    // 2. Aerodrome Quote (tokenIn -> tokenOut)
    let aeroOut: bigint = 0n;
    try {
      const res = await client.readContract({
        address: AERO_ROUTER,
        abi: AERO_ROUTER_ABI,
        functionName: 'getAmountOut',
        args: [amtIn, tokenIn, tokenOut]
      });
      aeroOut = (res as any)[0];
      const isStable = (res as any)[1];
      const rateAero = Number(formatUnits(aeroOut, decimalsOut)) / Number(formattedIn);
      console.log(`  [Aerodrome (${isStable ? 'sAMM' : 'vAMM'})] Out: ${formatUnits(aeroOut, decimalsOut)} | Rate: ${rateAero.toFixed(6)}`);
    } catch (e: any) {
      console.log(`  [Aerodrome] Reverted: ${e.shortMessage || e.message}`);
    }

    // 3. Round-Trip Simulation: Buy on Uni v3 -> Sell on Aerodrome
    if (uniOut > 0n) {
      try {
        const roundTripRes = await client.readContract({
          address: AERO_ROUTER,
          abi: AERO_ROUTER_ABI,
          functionName: 'getAmountOut',
          args: [uniOut, tokenOut, tokenIn]
        });
        const returnAmt = (roundTripRes as any)[0];
        const diff = returnAmt - amtIn;
        const profitPct = (Number(diff) / Number(amtIn)) * 100;
        console.log(`  [CIRCULAR ARB: Uni -> Aero] In: ${formattedIn} -> Intermediate: ${formatUnits(uniOut, decimalsOut)} -> Return: ${formatUnits(returnAmt, decimalsIn)} | PnL: ${profitPct >= 0 ? '+' : ''}${profitPct.toFixed(3)}% (${diff > 0n ? 'PROFIT' : 'LOSS'})`);
      } catch (e: any) {
        console.log(`  [CIRCULAR ARB: Uni -> Aero] Sell Reverted: ${e.shortMessage || e.message}`);
      }
    }

    // 4. Reverse Round-Trip Simulation: Buy on Aerodrome -> Sell on Uni v3
    if (aeroOut > 0n) {
      try {
        const resReverse = await client.simulateContract({
          address: UNI_QUOTER_V2,
          abi: UNI_QUOTER_ABI,
          functionName: 'quoteExactInputSingle',
          args: [{
            tokenIn: tokenOut,
            tokenOut: tokenIn,
            amountIn: aeroOut,
            fee: 100,
            sqrtPriceLimitX96: 0n
          }]
        });
        const returnAmtReverse = (resReverse.result as any)[0];
        const diffReverse = returnAmtReverse - amtIn;
        const profitPctReverse = (Number(diffReverse) / Number(amtIn)) * 100;
        console.log(`  [CIRCULAR ARB: Aero -> Uni] In: ${formattedIn} -> Intermediate: ${formatUnits(aeroOut, decimalsOut)} -> Return: ${formatUnits(returnAmtReverse, decimalsIn)} | PnL: ${profitPctReverse >= 0 ? '+' : ''}${profitPctReverse.toFixed(3)}% (${diffReverse > 0n ? 'PROFIT' : 'LOSS'})`);
      } catch (e: any) {
        console.log(`  [CIRCULAR ARB: Aero -> Uni] Sell Reverted: ${e.shortMessage || e.message}`);
      }
    }
  }
}

async function main() {
  // Test WETH -> weETH
  await probePair(
    'WETH -> weETH -> WETH',
    WETH,
    weETH,
    [parseUnits('1', 18), parseUnits('5', 18), parseUnits('20', 18)],
    18,
    18
  );

  // Test WETH -> wstETH
  await probePair(
    'WETH -> wstETH -> WETH',
    WETH,
    wstETH,
    [parseUnits('1', 18), parseUnits('5', 18), parseUnits('20', 18)],
    18,
    18
  );

  // Test USDC -> USDe
  await probePair(
    'USDC -> USDe -> USDC',
    USDC,
    USDe,
    [parseUnits('1000', 6), parseUnits('10000', 6)],
    6,
    18
  );
}

main().catch(console.error);
