import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const POOL_ABI = parseAbi([
  'function token0() external view returns (address)',
  'function token1() external view returns (address)'
]);

const ERC20_ABI = parseAbi([
  'function symbol() external view returns (string)',
  'function decimals() external view returns (uint8)'
]);

const candidatePools = [
  '0x74b8bcadc831369ce75543e0d7517875af1c157d', // VSN / USDC 0.01%
  '0xc654a41e45a4e47561caae38052478d00fa64830', // APE / WETH 0.25%
  '0xcb198a55e2a88841e855be4eacaad99422416b33', // tBTC / WETH 0.05%
  '0x03a33aee5f4947b9c1cde042c5f037d1be304be7', // XAI / WETH 0.3%
  '0xf5fac36c2429e1cf84d4abacdb18477ef32589c9', // Cake / WETH 0.25%
  '0xc24b560c7f8a1a50c2336cd8917af61b5e14984f', // SQD / WETH 1%
  '0x53d3e59faac08184720bcb2816f4cf5b36d6767d', // NST / WETH 0.3%
  '0xbbf3209130df7d19356d72eb8a193e2d9ec5c234', // ANIME / WETH 0.3%
  '0xe4c5b9eab6d9861d4ded42c3f44224a22aae77d5', // USDG / USDT 0.01%
  '0x73f671f8248af0efb48869b33edb72afd9124108', // WERC / USDT 0.01%
  '0xbf333de67461901a3e24880365204d18b84657a2', // UZDT / USDT 0.01%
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
