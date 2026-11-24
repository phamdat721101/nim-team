import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const poolAddr = getAddress('0xC5c0D1ee9f75dA4Ff969104e6E7CadFb8E2AA584');

async function test() {
  const tryAbis = [
    'function globalState() view returns (uint160, int24, uint16, uint16, uint8, uint8, bool)',
    'function globalState() view returns (uint160, int24, uint16, uint16, uint16, uint8, bool)',
    'function globalState() view returns (uint160 price, int24 tick, uint16 lastFee, uint8 pluginConfig, uint16 communityFee, bool unlocked)',
    'function liquidity() view returns (uint128)'
  ];

  for (const a of tryAbis) {
    try {
      const res = await client.readContract({
        address: poolAddr,
        abi: parseAbi([a]),
        functionName: a.split('(')[0].replace('function ', '') as any
      });
      console.log('Success with ABI:', a);
      console.log('Result:', res);
    } catch (e: any) {
      console.log('Failed ABI:', a, '->', e.shortMessage || e.message);
    }
  }
}

test().catch(console.error);
