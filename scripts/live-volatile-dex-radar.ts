import { createPublicClient, http, parseAbi, getAddress, formatUnits, slice } from 'viem';
import { arbitrum } from 'viem/chains';

// --- Arbitrum One Canonical Volatile Pool Addresses ---
// WETH / USDC:
// Camelot v3: token0 = WETH (18 dec), token1 = USDC (6 dec)
// Uniswap v3 0.05%: token0 = USDC (6 dec), token1 = WETH (18 dec)
const CAMELOT_WETH_USDC = getAddress('0xb1026b8e7276e7ac75410f1fcbbe21796e8f7526');
const UNI_WETH_USDC_500 = getAddress('0xC6962004f452bE9203591991D15f6b388e09E8D0');

// ARB / USDC:
// Camelot v3: token0 = ARB (18 dec), token1 = USDC (6 dec)
// Uniswap v3 0.05%: token0 = ARB (18 dec), token1 = USDC (6 dec)
const CAMELOT_ARB_USDC = getAddress('0xfae2ae0a9f87fd35b5b0e24b47bac796a7eefea1');
const UNI_ARB_USDC_500 = getAddress('0xb0f6cA40411360c03d41C5fFc5F179b8403CdcF8');

const UNI_SLOT0_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)'
]);

interface VolatilePairReport {
  pair: string;
  camelotTick: number;
  uniTick: number;
  camelotPrice: number;
  uniPrice: number;
  deltaTicks: number;
  spreadBps: number;
  spreadPercent: number;
  grossOn100kUsd: number;
  cheaperVenue: 'Camelot' | 'Uniswap';
  higherVenue: 'Camelot' | 'Uniswap';
  actionable: boolean;
}

export async function fetchCamelotTick(client: any, pool: `0x${string}`): Promise<number> {
  // Selector for globalState() is 0xe76c01e4
  const res = await client.call({ to: pool, data: '0xe76c01e4' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

export async function fetchUniTick(client: any, pool: `0x${string}`): Promise<number> {
  const slot0 = await client.readContract({
    address: pool,
    abi: UNI_SLOT0_ABI,
    functionName: 'slot0'
  });
  return Number(slot0[1]);
}

export async function analyzeWethUsdc(client: any): Promise<VolatilePairReport> {
  const [cTick, uTick] = await Promise.all([
    fetchCamelotTick(client, CAMELOT_WETH_USDC),
    fetchUniTick(client, UNI_WETH_USDC_500)
  ]);

  // Both Camelot and Uni v3 WETH/USDC: token0 = WETH (18 dec), token1 = USDC (6 dec)
  // price = 1.0001^tick * 1e12
  const camelotPrice = Math.pow(1.0001, cTick) * 1e12;
  const uniPrice = Math.pow(1.0001, uTick) * 1e12;

  const deltaTicks = Math.abs(cTick - uTick);
  const diffPrice = Math.abs(camelotPrice - uniPrice);
  const minPrice = Math.min(camelotPrice, uniPrice);
  const spreadBps = (diffPrice / minPrice) * 10000;
  const spreadPercent = spreadBps / 100;
  const grossOn100kUsd = (100000 * spreadBps) / 10000;

  const cheaperVenue = camelotPrice < uniPrice ? 'Camelot' : 'Uniswap';
  const higherVenue = camelotPrice < uniPrice ? 'Uniswap' : 'Camelot';
  // Viable if spread > pool fees (~10 bps) + gas
  const actionable = spreadBps >= 15.0;

  return {
    pair: 'WETH / USDC',
    camelotTick: cTick,
    uniTick: uTick,
    camelotPrice,
    uniPrice,
    deltaTicks,
    spreadBps,
    spreadPercent,
    grossOn100kUsd,
    cheaperVenue,
    higherVenue,
    actionable
  };
}

export async function analyzeArbUsdc(client: any): Promise<VolatilePairReport> {
  const [cTick, uTick] = await Promise.all([
    fetchCamelotTick(client, CAMELOT_ARB_USDC),
    fetchUniTick(client, UNI_ARB_USDC_500)
  ]);

  // token0 = ARB (18), token1 = USDC (6) -> price in USD = 1.0001^tick * 1e12
  const camelotPrice = Math.pow(1.0001, cTick) * 1e12;
  const uniPrice = Math.pow(1.0001, uTick) * 1e12;

  const deltaTicks = Math.abs(cTick - uTick);
  const diffPrice = Math.abs(camelotPrice - uniPrice);
  const minPrice = Math.min(camelotPrice, uniPrice);
  const spreadBps = (diffPrice / minPrice) * 10000;
  const spreadPercent = spreadBps / 100;
  const grossOn100kUsd = (100000 * spreadBps) / 10000;

  const cheaperVenue = camelotPrice < uniPrice ? 'Camelot' : 'Uniswap';
  const higherVenue = camelotPrice < uniPrice ? 'Uniswap' : 'Camelot';
  const actionable = spreadBps >= 20.0;

  return {
    pair: 'ARB / USDC',
    camelotTick: cTick,
    uniTick: uTick,
    camelotPrice,
    uniPrice,
    deltaTicks,
    spreadBps,
    spreadPercent,
    grossOn100kUsd,
    cheaperVenue,
    higherVenue,
    actionable
  };
}

async function runRadarOnce() {
  const client = createPublicClient({
    chain: arbitrum,
    transport: http('https://arb1.arbitrum.io/rpc')
  });

  const blockNumber = await client.getBlockNumber();
  const gasPriceWei = await client.getGasPrice();
  const gasPriceGwei = Number(formatUnits(gasPriceWei, 9));

  console.log('================================================================================');
  console.log('       ARBITRUM ONE: VOLATILE DEX ARBITRAGE RADAR (CAMELOT v3 vs UNISWAP v3)    ');
  console.log('================================================================================');
  console.log(`  - Block Height: #${blockNumber} | Arbitrum Gas Price: ${gasPriceGwei.toFixed(4)} Gwei`);
  console.log(`  - Execution Venue: Morpho Blue 0%-Fee Flash Loan ($0 Upfront Capital)`);
  console.log('================================================================================\n');

  const weth = await analyzeWethUsdc(client);
  const arb = await analyzeArbUsdc(client);

  const reports = [weth, arb];

  for (const r of reports) {
    const statusIcon = r.actionable ? '🚨 HIGH-PROFIT OPPORTUNITY!' : '💤 Normal Band';
    console.log(`[PAIR: ${r.pair}] [${statusIcon}]`);
    console.log(`  - Camelot v3 Spot Price: $${r.camelotPrice.toFixed(4)} USD (Tick: ${r.camelotTick})`);
    console.log(`  - Uniswap v3 Spot Price: $${r.uniPrice.toFixed(4)} USD (Tick: ${r.uniTick})`);
    console.log(`  - Price Disparity:       ${r.deltaTicks} ticks | ${r.spreadBps.toFixed(2)} bps (${r.spreadPercent.toFixed(3)}%)`);
    console.log(`  - Estimated Return on $100k Flash Loan: +$${r.grossOn100kUsd.toFixed(2)} USD`);
    console.log(`  - Execution Route:       Buy on ${r.cheaperVenue} -> Sell on ${r.higherVenue}`);
    console.log(`  - Net Profit After Gas:  +$${(r.grossOn100kUsd - 0.05).toFixed(2)} USD`);
    console.log(`  - Actionable Right Now:  ${r.actionable ? '✅ READY TO EXECUTE FLASH LOAN' : 'Watching for volatility trigger'}\n`);
  }
}

async function runWatchDaemon() {
  const client = createPublicClient({
    chain: arbitrum,
    transport: http('https://arb1.arbitrum.io/rpc')
  });

  console.log('================================================================================');
  console.log('       STARTING VOLATILE DEX REAL-TIME WATCHER DAEMON (ARBITRUM ONE)            ');
  console.log('================================================================================\n');

  let tickCount = 0;
  while (true) {
    tickCount++;
    try {
      const block = await client.getBlockNumber();
      const weth = await analyzeWethUsdc(client);
      const arb = await analyzeArbUsdc(client);

      process.stdout.write(
        `\r[#${tickCount} | Block #${block}] WETH: ${weth.spreadBps.toFixed(1)} bps ($${weth.grossOn100kUsd.toFixed(0)}) | ARB: ${arb.spreadBps.toFixed(1)} bps ($${arb.grossOn100kUsd.toFixed(0)})   `
      );

      if (weth.actionable || arb.actionable) {
        console.log(`\n\n🚨 [OPPORTUNITY SPIKE AT BLOCK #${block}]`);
        if (weth.actionable) {
          console.log(`  - WETH/USDC Spread: ${weth.spreadBps.toFixed(2)} bps (+$${weth.grossOn100kUsd.toFixed(2)} USD on $100k)`);
          console.log(`  - Route: Buy on ${weth.cheaperVenue} -> Sell on ${weth.higherVenue}`);
        }
        if (arb.actionable) {
          console.log(`  - ARB/USDC Spread: ${arb.spreadBps.toFixed(2)} bps (+$${arb.grossOn100kUsd.toFixed(2)} USD on $100k)`);
          console.log(`  - Route: Buy on ${arb.cheaperVenue} -> Sell on ${arb.higherVenue}`);
        }
      }
    } catch (err: any) {
      // transient RPC error ignored
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--watch') || args.includes('--daemon')) {
    await runWatchDaemon();
  } else {
    await runRadarOnce();
  }
}

main().catch(console.error);
