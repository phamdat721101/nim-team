import {
  createPublicClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  parseAbi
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

// Uni v3 Factory on Arbitrum
const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const CAMELOT_FACTORY = getAddress('0x521aa84c16204c247467752e61688501da27d8ac');

const FACTORY_ABI = parseAbi([
  'function getPool(address tokenA, address tokenB, uint24 fee) external view returns (address pool)'
]);

const CAMELOT_FACTORY_ABI = parseAbi([
  'function poolByPair(address tokenA, address tokenB) external view returns (address pool)'
]);

async function main() {
  console.log('=== USDT FLASH LOAN & DEX RADAR ===\n');

  // Check Morpho Blue
  const morphoAddr = await client.readContract({
    address: EXECUTOR,
    abi: FLASH_EXECUTOR_ABI,
    functionName: 'MORPHO_BLUE'
  });
  console.log('Morpho Blue Address:', morphoAddr);

  const morphoUsdt = await client.readContract({
    address: TOKENS.USDT,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [morphoAddr]
  });
  console.log('Morpho Blue USDT Liquidity:', formatUnits(morphoUsdt, 6), 'USDT');

  const walletUsdt = await client.readContract({
    address: TOKENS.USDT,
    abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
    functionName: 'balanceOf',
    args: [WALLET]
  });
  console.log('Operator Wallet USDT Balance:', formatUnits(walletUsdt, 6), 'USDT\n');

  // Discover pools for ARB/USDT, WETH/USDT, USDC/USDT, WBTC/USDT
  const targetPairs = [
    { name: 'ARB/USDT', tokenA: TOKENS.ARB, tokenB: TOKENS.USDT },
    { name: 'WETH/USDT', tokenA: TOKENS.WETH, tokenB: TOKENS.USDT },
    { name: 'USDC/USDT', tokenA: TOKENS.USDC, tokenB: TOKENS.USDT },
    { name: 'WBTC/USDT', tokenA: TOKENS.WBTC, tokenB: TOKENS.USDT }
  ];

  for (const pair of targetPairs) {
    console.log(`Checking pools for ${pair.name}:`);
    // Camelot pool
    try {
      const cPool = await client.readContract({
        address: CAMELOT_FACTORY,
        abi: CAMELOT_FACTORY_ABI,
        functionName: 'poolByPair',
        args: [pair.tokenA, pair.tokenB]
      });
      console.log(`  - Camelot v3: ${cPool}`);
    } catch (e: any) {
      console.log(`  - Camelot v3: Error ${e.message}`);
    }

    // Uni pools: 100, 500, 3000
    for (const fee of [100, 500, 3000]) {
      try {
        const uPool = await client.readContract({
          address: UNI_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [pair.tokenA, pair.tokenB, fee]
        });
        if (uPool !== '0x0000000000000000000000000000000000000000') {
          console.log(`  - Uniswap v3 (${fee}): ${uPool}`);
        }
      } catch {}
    }

    // Pancake pools: 100, 500, 2500
    for (const fee of [100, 500, 2500]) {
      try {
        const pPool = await client.readContract({
          address: PANCAKE_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [pair.tokenA, pair.tokenB, fee]
        });
        if (pPool !== '0x0000000000000000000000000000000000000000') {
          console.log(`  - PancakeSwap v3 (${fee}): ${pPool}`);
        }
      } catch {}
    }
    console.log('');
  }
}

main().catch(console.error);
