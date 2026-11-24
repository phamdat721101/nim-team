import { createPublicClient, http, parseAbi, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const CAMELOT_FACTORY = '0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B';
const UNI_FACTORY = '0x1F98431c8aD98523631AE4a59f267346ea31F984';
const PANCAKE_FACTORY = '0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865';

const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const USDT = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');

// Test all active new tokens
const TOKENS: Record<string, string> = {
  LINK: '0xf97f4df75117a78c1A5a0DBb814Af92458539FB4',
  GMX: '0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a',
  MAGIC: '0x539bdE0d7Dbd336b79148AA742883198BBF60342',
  JONES: '0x10393c20975cF177a3513071bC110f7962CD67da',
  RDNT: '0x3082CC23568eA640225c2467653dB90e9250AaA0',
  GRAIL: '0x3d9907F9a307030A11EA44213454c6Da4BFDE26A'
};

async function getCamelotPool(tokenA: string, tokenB: string) {
  const [t0, t1] = tokenA.toLowerCase() < tokenB.toLowerCase() ? [tokenA, tokenB] : [tokenB, tokenA];
  try {
    const pool = await client.readContract({
      address: CAMELOT_FACTORY,
      abi: parseAbi(['function poolByPair(address, address) view returns (address)']),
      functionName: 'poolByPair',
      args: [t0, t1]
    });
    if (!pool || pool === '0x0000000000000000000000000000000000000000') return null;
    const state = await client.readContract({
      address: pool,
      abi: parseAbi(['function globalState() view returns (uint160, int24, uint16, uint16, uint16, uint16, uint16, bool)']),
      functionName: 'globalState'
    });
    const liq = await client.readContract({
      address: pool,
      abi: parseAbi(['function liquidity() view returns (uint128)']),
      functionName: 'liquidity'
    });
    return { pool, tick: state[1], fee: state[2], liq };
  } catch {
    return null;
  }
}

async function getUniPool(tokenA: string, tokenB: string, fee: number) {
  try {
    const pool = await client.readContract({
      address: UNI_FACTORY,
      abi: parseAbi(['function getPool(address, address, uint24) view returns (address)']),
      functionName: 'getPool',
      args: [tokenA, tokenB, fee]
    });
    if (!pool || pool === '0x0000000000000000000000000000000000000000') return null;
    const slot0 = await client.readContract({
      address: pool,
      abi: parseAbi(['function slot0() view returns (uint160, int24, uint16, uint16, uint16, uint8, bool)']),
      functionName: 'slot0'
    });
    const liq = await client.readContract({
      address: pool,
      abi: parseAbi(['function liquidity() view returns (uint128)']),
      functionName: 'liquidity'
    });
    return { pool, tick: slot0[1], fee, liq };
  } catch {
    return null;
  }
}

async function getPancakePool(tokenA: string, tokenB: string, fee: number) {
  try {
    const pool = await client.readContract({
      address: PANCAKE_FACTORY,
      abi: parseAbi(['function getPool(address, address, uint24) view returns (address)']),
      functionName: 'getPool',
      args: [tokenA, tokenB, fee]
    });
    if (!pool || pool === '0x0000000000000000000000000000000000000000') return null;
    const slot0 = await client.readContract({
      address: pool,
      abi: parseAbi(['function slot0() view returns (uint160, int24, uint16, uint16, uint16, uint8, bool)']),
      functionName: 'slot0'
    });
    const liq = await client.readContract({
      address: pool,
      abi: parseAbi(['function liquidity() view returns (uint128)']),
      functionName: 'liquidity'
    });
    return { pool, tick: slot0[1], fee, liq };
  } catch {
    return null;
  }
}

async function main() {
  console.log('=== ARBITRUM CROSS-DEX LEVEL-2 OPPORTUNITY SCAN ===\n');

  for (const [sym, addr] of Object.entries(TOKENS)) {
    const token = getAddress(addr);
    for (const [baseSym, baseAddr] of Object.entries({ WETH, USDC, USDT })) {
      const base = getAddress(baseAddr);

      const cam = await getCamelotPool(token, base);
      const uni500 = await getUniPool(token, base, 500);
      const uni3000 = await getUniPool(token, base, 3000);
      const pan500 = await getPancakePool(token, base, 500);

      const pools: { venue: string; tick: number; fee: number; liq: bigint }[] = [];
      if (cam && cam.liq > 0n) pools.push({ venue: `Camelot v3 (fee ${cam.fee})`, tick: cam.tick, fee: cam.fee, liq: cam.liq });
      if (uni500 && uni500.liq > 0n) pools.push({ venue: 'Uni v3 (fee 500)', tick: uni500.tick, fee: 500, liq: uni500.liq });
      if (uni3000 && uni3000.liq > 0n) pools.push({ venue: 'Uni v3 (fee 3000)', tick: uni3000.tick, fee: 3000, liq: uni3000.liq });
      if (pan500 && pan500.liq > 0n) pools.push({ venue: 'Pancake v3 (fee 500)', tick: pan500.tick, fee: 500, liq: pan500.liq });

      if (pools.length >= 2) {
        console.log(`\n--- Pair: ${sym} / ${baseSym} (${pools.length} active venues) ---`);
        for (const p of pools) {
          console.log(`  ${p.venue.padEnd(25)} | Tick: ${String(p.tick).padStart(8)} | Liq: ${p.liq.toString()}`);
        }

        // Compare every pair of venues
        for (let i = 0; i < pools.length; i++) {
          for (let j = i + 1; j < pools.length; j++) {
            const p1 = pools[i];
            const p2 = pools[j];
            const tickDiff = Math.abs(p1.tick - p2.tick);
            const bpsDiff = tickDiff; // 1 tick ≈ 1 bps
            // fee hurdle: fee1 + fee2 in bps (e.g. 500 = 5 bps in 1000000, or in 10000? Uni fee 500 is 0.05% = 5 bps. Camelot fee 1006 is 0.1006% = 10 bps)
            const feeHurdleBps = (p1.fee > 100 ? p1.fee / 100 : p1.fee) + (p2.fee > 100 ? p2.fee / 100 : p2.fee);
            const netEdgeBps = bpsDiff - feeHurdleBps;

            console.log(`    Spread [${p1.venue.split(' ')[0]} vs ${p2.venue.split(' ')[0]}]: ${bpsDiff} bps | Fee hurdle: ${feeHurdleBps.toFixed(1)} bps | Net Edge: ${netEdgeBps > 0 ? '+' : ''}${netEdgeBps.toFixed(1)} bps`);
          }
        }
      }
    }
  }
}

main().catch(console.error);
