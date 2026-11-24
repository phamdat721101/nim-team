import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B');

const FACTORY_ABI = parseAbi([
  'function getPool(address, address, uint24) external view returns (address)'
]);
const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address, address) external view returns (address)'
]);
const POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16, uint16, uint16, uint8, bool)',
  'function liquidity() external view returns (uint128)'
]);
const CAMELOT_POOL_ABI = parseAbi([
  'function globalState() view returns (uint160 price, int24 tick, uint16 fee, uint16, uint16, uint16, uint16, bool)',
  'function liquidity() external view returns (uint128)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  UNI:  getAddress('0xFa7F8980b0f1E64A2062791ce3b0878370f300d0'),
  AAVE: getAddress('0xba5Ad61a7Da265042423F229e0618035D1e3eBFF'),
  CRV:  getAddress('0x11cDb42B0EB467a7f012670e30d71a17Edf33c30'),
  LDO:  getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60'),
  PEPE: getAddress('0x25d887Ce7a35172C62FeBFD67a1856620DA8fbf0'),
  GRAIL: getAddress('0x3d9907F9a368ad0a51Be60f7Da3b97cf940982D8'),
  STG:  getAddress('0x6694340fc020c5E6B96567843da2df01b2CE1eb6')
};

async function main() {
  console.log('Comprehensive Live Cross-DEX Spread Radar (Camelot v3, Uniswap v3, PancakeSwap v3)...');

  const pairs = [
    { name: 'LINK / USDC', tA: TOKENS.LINK, tB: TOKENS.USDC },
    { name: 'LINK / WETH', tA: TOKENS.LINK, tB: TOKENS.WETH },
    { name: 'UNI / WETH',  tA: TOKENS.UNI,  tB: TOKENS.WETH },
    { name: 'AAVE / WETH', tA: TOKENS.AAVE, tB: TOKENS.WETH },
    { name: 'CRV / WETH',  tA: TOKENS.CRV,  tB: TOKENS.WETH },
    { name: 'LDO / WETH',  tA: TOKENS.LDO,  tB: TOKENS.WETH },
    { name: 'GRAIL / WETH', tA: TOKENS.GRAIL, tB: TOKENS.WETH },
    { name: 'PEPE / WETH', tA: TOKENS.PEPE, tB: TOKENS.WETH }
  ];

  for (const p of pairs) {
    const [uni500, uni3000, pan500, pan2500, camPool] = await Promise.all([
      client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [p.tA, p.tB, 500] }),
      client.readContract({ address: UNI_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [p.tA, p.tB, 3000] }),
      client.readContract({ address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [p.tA, p.tB, 500] }),
      client.readContract({ address: PANCAKE_FACTORY, abi: FACTORY_ABI, functionName: 'getPool', args: [p.tA, p.tB, 2500] }),
      client.readContract({ address: CAMELOT_FACTORY, abi: CAMELOT_FACTORY_ABI, functionName: 'poolByPair', args: [p.tA, p.tB] })
    ]);

    const ticks: { venue: string; fee: number; tick: number; liq: bigint }[] = [];

    if (uni500 !== '0x0000000000000000000000000000000000000000') {
      try {
        const [s, l] = await Promise.all([
          client.readContract({ address: uni500, abi: POOL_ABI, functionName: 'slot0' }),
          client.readContract({ address: uni500, abi: POOL_ABI, functionName: 'liquidity' })
        ]);
        if (l > 0n) ticks.push({ venue: 'Uni-5bps', fee: 5, tick: s[1], liq: l });
      } catch {}
    }
    if (uni3000 !== '0x0000000000000000000000000000000000000000') {
      try {
        const [s, l] = await Promise.all([
          client.readContract({ address: uni3000, abi: POOL_ABI, functionName: 'slot0' }),
          client.readContract({ address: uni3000, abi: POOL_ABI, functionName: 'liquidity' })
        ]);
        if (l > 0n) ticks.push({ venue: 'Uni-30bps', fee: 30, tick: s[1], liq: l });
      } catch {}
    }
    if (pan500 !== '0x0000000000000000000000000000000000000000') {
      try {
        const [s, l] = await Promise.all([
          client.readContract({ address: pan500, abi: POOL_ABI, functionName: 'slot0' }),
          client.readContract({ address: pan500, abi: POOL_ABI, functionName: 'liquidity' })
        ]);
        if (l > 0n) ticks.push({ venue: 'Pan-5bps', fee: 5, tick: s[1], liq: l });
      } catch {}
    }
    if (camPool !== '0x0000000000000000000000000000000000000000') {
      try {
        const [s, l] = await Promise.all([
          client.readContract({ address: camPool, abi: CAMELOT_POOL_ABI, functionName: 'globalState' }),
          client.readContract({ address: camPool, abi: CAMELOT_POOL_ABI, functionName: 'liquidity' })
        ]);
        if (l > 0n) ticks.push({ venue: `Camelot-${(s[2]/100).toFixed(1)}bps`, fee: Number(s[2]) / 100, tick: s[1], liq: l });
      } catch {}
    }

    if (ticks.length >= 2) {
      console.log(`\n=== ${p.name} ===`);
      for (const t of ticks) {
        console.log(`  ${t.venue.padEnd(16)} Tick=${t.tick.toString().padStart(8)} | Liq=${t.liq.toString().padStart(22)}`);
      }
      for (let i = 0; i < ticks.length; i++) {
        for (let j = i + 1; j < ticks.length; j++) {
          const tA = ticks[i];
          const tB = ticks[j];
          const rawGapBps = Math.abs(tA.tick - tB.tick);
          const feeTotalBps = tA.fee + tB.fee;
          const netEdgeBps = rawGapBps - feeTotalBps;
          console.log(`  -> Gap ${tA.venue} vs ${tB.venue}: Raw=${rawGapBps.toFixed(1)} bps | FeeHurdle=${feeTotalBps.toFixed(1)} bps | NetEdge=${netEdgeBps > 0 ? '+' : ''}${netEdgeBps.toFixed(1)} bps`);
        }
      }
    }
  }
}

main().catch(console.error);
