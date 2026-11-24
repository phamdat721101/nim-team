import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';
const client = createPublicClient({ chain: arbitrum, transport: http(RPC_URL) });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

enum Venue { UNI = 0, CAMELOT = 1 }

async function quote(v: Venue, tIn: `0x${string}`, tOut: `0x${string}`, fee: number, amtIn: bigint): Promise<bigint | null> {
  if (amtIn <= 0n) return null;
  try {
    if (v === Venue.CAMELOT) {
      const res = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [tIn, tOut, amtIn, 0n]
      });
      return res.result[0];
    } else {
      const res = await client.simulateContract({
        address: UNI_QUOTER,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: tIn, tokenOut: tOut, amountIn: amtIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    }
  } catch {
    return null;
  }
}

const CANDIDATES = [
  { name: 'PEAR', address: getAddress('0x3212dc0F8c834e4DE893532d27CC9B6001684DB0') },
  { name: 'Boop', address: getAddress('0x13a7dedb7169a17be92b0e3c7c2315b46f4772b3') },
  { name: 'WINR', address: getAddress('0xd77b108d4f6cefaa0cae9506a934e825becca46e') },
  { name: 'MAGIC', address: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342') },
  { name: 'RAIN', address: getAddress('0x25118290e6A5f4139381D072181157035864099d') },
  { name: 'ODYS', address: getAddress('0x018D6a98555686bE1CA5b6896ef6c42cf67E2BD1') },
  { name: 'MOR', address: getAddress('0x092bAaDB7DEf4C3981454dD9c0A0D7FF07bCFc86') },
  { name: 'NST', address: getAddress('0x88a269df8fe7f53e590c561954c52fccc8ec0cfb') }
];

async function main() {
  console.log('Testing Arbitrage Cycles for Screenshot Candidates with Borrow $50, $100, $250...');

  for (const c of CANDIDATES) {
    console.log(`\n================ Testing ${c.name} (${c.address}) ================`);

    for (const testUsd of [50, 100, 250]) {
      const amtIn = parseUnits(testUsd.toString(), 6);
      const aaveOwed = amtIn + (amtIn * 5n) / 10000n; // 5 bps Aave flash fee

      // Topo 1: USDC -> WETH (Uni 500) -> TOKEN (Camelot) -> WETH (Uni) -> USDC (Uni 500)
      for (const uniFee of [500, 3000, 10000]) {
        const l1 = await quote(Venue.UNI, USDC, WETH, 500, amtIn);
        const l2 = l1 ? await quote(Venue.CAMELOT, WETH, c.address, 0, l1) : null;
        const l3 = l2 ? await quote(Venue.UNI, c.address, WETH, uniFee, l2) : null;
        const l4 = l3 ? await quote(Venue.UNI, WETH, USDC, 500, l3) : null;
        if (l4) {
          const profit = Number(formatUnits(l4 - aaveOwed, 6));
          const bps = (profit / testUsd) * 10000;
          console.log(`  [USDC->WETH->${c.name}(Cam)->WETH(Uni ${uniFee})->USDC] Size $${testUsd} | Out: $${formatUnits(l4, 6)} | Net: $${profit.toFixed(4)} (${bps.toFixed(1)} bps)`);
        }
      }

      // Topo 2: USDC -> WETH (Uni 500) -> TOKEN (Uni) -> WETH (Camelot) -> USDC (Uni 500)
      for (const uniFee of [500, 3000, 10000]) {
        const l1 = await quote(Venue.UNI, USDC, WETH, 500, amtIn);
        const l2 = l1 ? await quote(Venue.UNI, WETH, c.address, uniFee, l1) : null;
        const l3 = l2 ? await quote(Venue.CAMELOT, c.address, WETH, 0, l2) : null;
        const l4 = l3 ? await quote(Venue.UNI, WETH, USDC, 500, l3) : null;
        if (l4) {
          const profit = Number(formatUnits(l4 - aaveOwed, 6));
          const bps = (profit / testUsd) * 10000;
          console.log(`  [USDC->WETH->${c.name}(Uni ${uniFee})->WETH(Cam)->USDC] Size $${testUsd} | Out: $${formatUnits(l4, 6)} | Net: $${profit.toFixed(4)} (${bps.toFixed(1)} bps)`);
        }
      }

      // Topo 3: Cross-Pool Direct (USDC -> TOKEN (Camelot) -> WETH (Uni) -> USDC (Uni 500))
      for (const uniFee of [500, 3000, 10000]) {
        const l1 = await quote(Venue.CAMELOT, USDC, c.address, 0, amtIn);
        const l2 = l1 ? await quote(Venue.UNI, c.address, WETH, uniFee, l1) : null;
        const l3 = l2 ? await quote(Venue.UNI, WETH, USDC, 500, l2) : null;
        if (l3) {
          const profit = Number(formatUnits(l3 - aaveOwed, 6));
          const bps = (profit / testUsd) * 10000;
          console.log(`  [USDC->${c.name}(Cam)->WETH(Uni ${uniFee})->USDC] Size $${testUsd} | Out: $${formatUnits(l3, 6)} | Net: $${profit.toFixed(4)} (${bps.toFixed(1)} bps)`);
        }
      }

      // Topo 4: Cross-Pool Reverse (USDC -> WETH (Uni 500) -> TOKEN (Uni) -> USDC (Camelot))
      for (const uniFee of [500, 3000, 10000]) {
        const l1 = await quote(Venue.UNI, USDC, WETH, 500, amtIn);
        const l2 = l1 ? await quote(Venue.UNI, WETH, c.address, uniFee, l1) : null;
        const l3 = l2 ? await quote(Venue.CAMELOT, c.address, USDC, 0, l2) : null;
        if (l3) {
          const profit = Number(formatUnits(l3 - aaveOwed, 6));
          const bps = (profit / testUsd) * 10000;
          console.log(`  [USDC->WETH->${c.name}(Uni ${uniFee})->USDC(Cam)] Size $${testUsd} | Out: $${formatUnits(l3, 6)} | Net: $${profit.toFixed(4)} (${bps.toFixed(1)} bps)`);
        }
      }

      // Topo 5: Cross-Fee Uni Intra-DEX (USDC -> WETH (Uni 500) -> TOKEN (Uni feeA) -> TOKEN (Uni feeB) -> WETH -> USDC)
      // e.g. for RAIN or ADoge
      for (const feeA of [500, 3000]) {
        for (const feeB of [3000, 10000]) {
          if (feeA === feeB) continue;
          const l1 = await quote(Venue.UNI, USDC, WETH, 500, amtIn);
          const l2 = l1 ? await quote(Venue.UNI, WETH, c.address, feeA, l1) : null;
          const l3 = l2 ? await quote(Venue.UNI, c.address, WETH, feeB, l2) : null;
          const l4 = l3 ? await quote(Venue.UNI, WETH, USDC, 500, l3) : null;
          if (l4) {
            const profit = Number(formatUnits(l4 - aaveOwed, 6));
            const bps = (profit / testUsd) * 10000;
            console.log(`  [USDC->WETH->${c.name}(Uni ${feeA}->${feeB})->WETH->USDC] Size $${testUsd} | Out: $${formatUnits(l4, 6)} | Net: $${profit.toFixed(4)} (${bps.toFixed(1)} bps)`);
          }
        }
      }
    }
  }
}

main().catch(console.error);
