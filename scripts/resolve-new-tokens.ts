import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc', { batch: true })
});

const POOL_ABI = parseAbi([
  'function token0() external view returns (address)',
  'function token1() external view returns (address)'
]);

const ERC20_ABI = parseAbi([
  'function symbol() external view returns (string)',
  'function decimals() external view returns (uint8)'
]);

const candidatePools = [
  '0x49340dbb8fb5ece2f9b594e77ab774e65725e9d8', // CHIP / USDC
  '0x299c7d6f2ef82cb52b2ab83b14f05c6b2b803aba', // PEAR / USDC
  '0xc35aa1cec34e02a8acc3e5f79c22be364823094c', // WINR / USDC
  '0xbf24f38243392a0b4b7a13d10dbf294f40ae401b', // ANT / USDC
  '0x4cef551255ec96d89fec975446301b5c4e164c59', // ZRO / WETH
  '0x7e9cb8ad4a7683070e233f3eb1d07d87272b9b26', // ETHFI / WETH
  '0x4fd47e5102dfbf95541f64ed6fe13d4ed26d2546', // LPT / WETH
  '0x5cbddc44f31067df328aa7a8da03aca6f2edd2ad', // ATH / WETH
  '0xb49eae16e45faebaa406e57c93263a5fcbc0c8d3', // ORDER / WETH
  '0x0eb43b37539a4261aa1860f9476094bb2c00a894', // RLC / WETH
  '0xbc4D874430834e90a4C9BaEb3dB470CACB0dCce2', // LDO / USDC
  '0x1B4AEC3617c2A70CF34d0b17eAF2bA0C2036A661', // RDNT / USDC
  '0x8767EA4A95dd91aE337e58a1F4b75A1ad76ad292', // STG / USDC
  '0x2fFC817BffaCA4f167D5073D112a9AbAD24D4Ed4', // COMP / USDC
  '0xbEC22ca49E499C752542ca242B708c97739e4bAF', // GRT / USDC
];

async function main() {
  const t0Calls = candidatePools.map(p => ({ address: getAddress(p), abi: POOL_ABI, functionName: 'token0' }));
  const t1Calls = candidatePools.map(p => ({ address: getAddress(p), abi: POOL_ABI, functionName: 'token1' }));
  
  const [t0Res, t1Res] = await Promise.all([
    client.multicall({ contracts: t0Calls, allowFailure: true }),
    client.multicall({ contracts: t1Calls, allowFailure: true })
  ]);

  const uniqueTokens = new Set<string>();
  for (let i = 0; i < candidatePools.length; i++) {
    if (t0Res[i].status === 'success') uniqueTokens.add(t0Res[i].result as string);
    if (t1Res[i].status === 'success') uniqueTokens.add(t1Res[i].result as string);
  }

  const tokenList = Array.from(uniqueTokens).map(t => getAddress(t));
  console.log(`Discovered ${tokenList.length} unique tokens from candidate pools.`);

  const symCalls = tokenList.map(t => ({ address: t, abi: ERC20_ABI, functionName: 'symbol' }));
  const decCalls = tokenList.map(t => ({ address: t, abi: ERC20_ABI, functionName: 'decimals' }));

  const [symRes, decRes] = await Promise.all([
    client.multicall({ contracts: symCalls, allowFailure: true }),
    client.multicall({ contracts: decCalls, allowFailure: true })
  ]);

  const tokens = [];
  for (let i = 0; i < tokenList.length; i++) {
    const sym = symRes[i].status === 'success' ? (symRes[i].result as string) : 'UNKNOWN';
    const dec = decRes[i].status === 'success' ? (decRes[i].result as number) : 18;
    tokens.push({ symbol: sym, address: tokenList[i], decimals: dec });
  }

  console.log(JSON.stringify(tokens, null, 2));
}

main().catch(console.error);
