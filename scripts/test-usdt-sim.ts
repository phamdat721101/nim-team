import {
  createPublicClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  slice,
  type PublicClient
} from 'viem';
import { arbitrum } from 'viem/chains';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const TOKENS = {
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f')
};

const EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const WALLET = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

async function fetchUniTick(c: PublicClient, pool: `0x${string}`): Promise<number> {
  const res = await c.call({ to: pool, data: '0x3850c7bd' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

async function fetchCamelotTick(c: PublicClient, pool: `0x${string}`): Promise<number> {
  const res = await c.call({ to: pool, data: '0xe76c01e4' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

async function main() {
  console.log('=== TESTING USDT ARBITRAGE SIMULATION ON NITRO ===\n');

  // Candidate pairs with USDT as flash token
  const testCandidates = [
    // 1. ARB / USDT: Pancake 100 vs Uni 100 vs Uni 500
    {
      name: 'ARB / USDT (Pancake 100 vs Uni 100)',
      targetToken: TOKENS.ARB,
      targetDecimals: 18,
      p1: { name: 'Pancake 100', addr: getAddress('0xB19005B42E2Dcc65FB6A5598db329EDFe365A0b2'), venue: DexVenue.PANCAKESWAP_V3, fee: 100 },
      p2: { name: 'Uni 100', addr: getAddress('0xdB9F3540955B3c5Df246Dba83b96727Fcb3424A1'), venue: DexVenue.UNISWAP_V3, fee: 100 },
      feeBps: 2.0
    },
    {
      name: 'ARB / USDT (Pancake 100 vs Uni 500)',
      targetToken: TOKENS.ARB,
      targetDecimals: 18,
      p1: { name: 'Pancake 100', addr: getAddress('0xB19005B42E2Dcc65FB6A5598db329EDFe365A0b2'), venue: DexVenue.PANCAKESWAP_V3, fee: 100 },
      p2: { name: 'Uni 500', addr: getAddress('0xB791Ad21ba45C76629003b4A2f04c0d544406e37'), venue: DexVenue.UNISWAP_V3, fee: 500 },
      feeBps: 6.0
    },
    // 2. WETH / USDT: Pancake 100 vs Uni 100 vs Camelot
    {
      name: 'WETH / USDT (Pancake 100 vs Uni 100)',
      targetToken: TOKENS.WETH,
      targetDecimals: 18,
      p1: { name: 'Pancake 100', addr: getAddress('0x389938CF14Be379217570D8e4619E51fBDafaa21'), venue: DexVenue.PANCAKESWAP_V3, fee: 100 },
      p2: { name: 'Uni 100', addr: getAddress('0x42161084d0672e1d3F26a9B53E653bE2084ff19C'), venue: DexVenue.UNISWAP_V3, fee: 100 },
      feeBps: 2.0
    },
    {
      name: 'WETH / USDT (Camelot vs Uni 500)',
      targetToken: TOKENS.WETH,
      targetDecimals: 18,
      p1: { name: 'Camelot', addr: getAddress('0x7CcCBA38E2D959fe135e79AEBB57CCb27B128358'), venue: DexVenue.CAMELOT_V3, fee: 500, isCamelot: true },
      p2: { name: 'Uni 500', addr: getAddress('0x641C00A822e8b671738d32a431a4Fb6074E5c79d'), venue: DexVenue.UNISWAP_V3, fee: 500 },
      feeBps: 10.0
    },
    // 3. USDC / USDT: Pancake 100 vs Uni 100 vs Camelot
    {
      name: 'USDC / USDT (Pancake 100 vs Uni 100)',
      targetToken: TOKENS.USDC,
      targetDecimals: 6,
      p1: { name: 'Pancake 100', addr: getAddress('0x7e928afb59f5dE9D2f4d162f754C6eB40c88aA8E'), venue: DexVenue.PANCAKESWAP_V3, fee: 100 },
      p2: { name: 'Uni 100', addr: getAddress('0xbE3aD6a5669Dc0B8b12FeBC03608860C31E2eef6'), venue: DexVenue.UNISWAP_V3, fee: 100 },
      feeBps: 2.0
    },
    {
      name: 'USDC / USDT (Camelot vs Uni 100)',
      targetToken: TOKENS.USDC,
      targetDecimals: 6,
      p1: { name: 'Camelot', addr: getAddress('0xa17aFCAb059F3C6751F5B64347b5a503C3291868'), venue: DexVenue.CAMELOT_V3, fee: 100, isCamelot: true },
      p2: { name: 'Uni 100', addr: getAddress('0xbE3aD6a5669Dc0B8b12FeBC03608860C31E2eef6'), venue: DexVenue.UNISWAP_V3, fee: 100 },
      feeBps: 1.5
    }
  ];

  for (const cand of testCandidates) {
    let tick1: number, tick2: number;
    try {
      tick1 = cand.p1.isCamelot ? await fetchCamelotTick(client, cand.p1.addr) : await fetchUniTick(client, cand.p1.addr);
      tick2 = cand.p2.isCamelot ? await fetchCamelotTick(client, cand.p2.addr) : await fetchUniTick(client, cand.p2.addr);
    } catch (e: any) {
      console.log(`Failed to fetch ticks for ${cand.name}: ${e.message}`);
      continue;
    }

    const price1 = Math.pow(1.0001, tick1);
    const price2 = Math.pow(1.0001, tick2);
    const spreadBps = Math.abs((price1 - price2) / ((price1 + price2) / 2)) * 10000;
    const netBps = spreadBps - cand.feeBps;

    console.log(`Candidate: ${cand.name}`);
    console.log(`  - Price 1 (${cand.p1.name}): tick=${tick1}`);
    console.log(`  - Price 2 (${cand.p2.name}): tick=${tick2}`);
    console.log(`  - Spread: ${spreadBps.toFixed(2)} bps | Round-trip fee: ${cand.feeBps} bps | Est Net: ${netBps.toFixed(2)} bps`);

    // Determine direction
    let buyVenue: DexVenue;
    let sellVenue: DexVenue;
    let uniFee: number;

    // Price is token1/token0. Let's test both directions!
    const directions = [
      { buy: cand.p1.venue, sell: cand.p2.venue, label: `${cand.p1.name} -> ${cand.p2.name}`, uniFee: cand.p2.fee },
      { buy: cand.p2.venue, sell: cand.p1.venue, label: `${cand.p2.name} -> ${cand.p1.name}`, uniFee: cand.p1.fee }
    ];

    for (const dir of directions) {
      for (const size of [1, 2, 5, 10, 25, 50, 100]) {
        const flashAmount = parseUnits(size.toString(), 6);
        const arbParams = {
          flashToken: TOKENS.USDT,
          flashAmount,
          targetToken: cand.targetToken,
          buyVenue: dir.buy,
          sellVenue: dir.sell,
          uniFee: dir.uniFee,
          minProfit: 1n // Strictly positive (> 0 wei)
        };

        try {
          await client.simulateContract({
            address: EXECUTOR,
            abi: FLASH_EXECUTOR_ABI,
            functionName: 'executeDexPairArbitrage',
            args: [arbParams],
            account: WALLET
          });
          console.log(`  🎉 [PROFITABLE SIMULATION FOUND!]`);
          console.log(`     Direction: ${dir.label} at $${size} USDT notional`);
          console.log(`     Target Token: ${cand.targetToken}`);
          console.log(`     Parameters:`, arbParams);
        } catch (simErr: any) {
          // Reverted or not profitable
        }
      }
    }
    console.log('');
  }
}

main().catch(console.error);
