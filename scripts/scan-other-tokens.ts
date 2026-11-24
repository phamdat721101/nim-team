import { createPublicClient, http, slice, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const CAMELOT_FACTORY = getAddress('0x1a3c9b1d2f0529d97f2afc5136cc23e58f1fd35b');

const factoryAbi = [{
  type: 'function',
  name: 'getPool',
  inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }, { name: 'fee', type: 'uint24' }],
  outputs: [{ name: 'pool', type: 'address' }],
  stateMutability: 'view'
}] as const;

const camelotFactoryAbi = [{
  type: 'function',
  name: 'poolByPair',
  inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }],
  outputs: [{ name: 'pool', type: 'address' }],
  stateMutability: 'view'
}] as const;

const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const UNI = getAddress('0xFa7F8980b0f1E64A2062791ce3b0878370470d03');
const wstETH = getAddress('0x5979D7b546E38E414F7E9822514be443A4800529');
const weETH = getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe');
const PENDLE = getAddress('0x0c88dc353cd5a0ed2707149a159942a4a7541a54');

const PAIRS = [
  { name: 'wstETH / WETH', t0: wstETH, t1: WETH, fee: 100, roundTripFeeBps: 6.0 },
  { name: 'weETH / WETH', t0: weETH, t1: WETH, fee: 500, roundTripFeeBps: 10.0 },
  { name: 'LINK / USDC', t0: LINK, t1: USDC, fee: 3000, roundTripFeeBps: 55.0 },
  { name: 'LINK / WETH', t0: LINK, t1: WETH, fee: 3000, roundTripFeeBps: 55.0 },
  { name: 'UNI / WETH', t0: UNI, t1: WETH, fee: 3000, roundTripFeeBps: 55.0 },
  { name: 'PENDLE / WETH', t0: PENDLE, t1: WETH, fee: 3000, roundTripFeeBps: 55.0 }
] as const;

async function scanPairs() {
  console.log('--- SCANNING OTHER ASSET SPREADS (Uniswap v3 vs Camelot v3) ---');
  for (const p of PAIRS) {
    try {
      const uPool = await client.readContract({
        address: UNI_FACTORY,
        abi: factoryAbi,
        functionName: 'getPool',
        args: [p.t0, p.t1, p.fee]
      });
      const cPool = await client.readContract({
        address: CAMELOT_FACTORY,
        abi: camelotFactoryAbi,
        functionName: 'poolByPair',
        args: [p.t0, p.t1]
      });

      if (uPool !== '0x0000000000000000000000000000000000000000' && cPool !== '0x0000000000000000000000000000000000000000') {
        const [uRes, cRes] = await Promise.all([
          client.call({ to: uPool, data: '0x3850c7bd' }),
          client.call({ to: cPool, data: '0xe76c01e4' })
        ]);
        const uTick = Number(BigInt.asIntN(256, BigInt(slice(uRes.data!, 32, 64))));
        const cTick = Number(BigInt.asIntN(256, BigInt(slice(cRes.data!, 32, 64))));
        const uPrice = Math.pow(1.0001, uTick);
        const cPrice = Math.pow(1.0001, cTick);
        const diff = Math.abs(uPrice - cPrice);
        const minP = Math.min(uPrice, cPrice);
        const spreadBps = (diff / minP) * 10000;
        const estNetBps = spreadBps - p.roundTripFeeBps;

        console.log(
          `[PAIR] ${p.name.padEnd(14)} | Spread: ${spreadBps.toFixed(1).padStart(5)} bps | ` +
          `Fee: ${p.roundTripFeeBps.toFixed(1).padStart(4)} bps | EstNet: ${(estNetBps >= 0 ? '+' : '')}${estNetBps.toFixed(1)} bps`
        );
      } else {
        console.log(`[PAIR] ${p.name.padEnd(14)} | Missing pool on one or both venues.`);
      }
    } catch (e: any) {
      console.log(`[PAIR] ${p.name.padEnd(14)} | Error: ${e.message}`);
    }
  }
}
scanPairs().catch(console.error);
