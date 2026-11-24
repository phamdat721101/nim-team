import { createPublicClient, http, parseAbi, parseUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arbitrum-one-rpc.publicnode.com')
});

const EXECUTOR = '0xb1aAc2079C52fd31e038Ec348505a0F55859D60f' as const;
const OPERATOR = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a' as const;

// Token Addresses
const ARB_USDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' as const;
const ARB_WETH = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1' as const;

async function diagnose() {
  console.log('--- Diagnosing Arbitrum Triangular Arbitrage Simulation ---');
  
  const UNISWAP_V3_POOL_ABI = parseAbi([
    'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)'
  ]);

  const [uWethS0, pWethS0] = await Promise.all([
    client.readContract({ address: '0x6f38e884725a116C9C7fBF208e79FE8828a2595F', abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
    client.readContract({ address: '0x7fCDC35463E3770c2fB992716Cd070B63540b947', abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
  ]);

  console.log(`Uni v3 tick: ${uWethS0[1]}, Pancake v3 tick: ${pWethS0[1]}`);
  const tickDiff = Math.abs(uWethS0[1] - pWethS0[1]);
  console.log(`Tick diff: ${tickDiff}`);

  const uniIsCheaper = uWethS0[1] < pWethS0[1];
  const buyVenueId = uniIsCheaper ? 2 : 0; // 2 = UNISWAP_V3, 0 = PANCAKESWAP_V3
  const sellVenueId = uniIsCheaper ? 0 : 2;

  const params = {
    flashToken: ARB_USDC,
    flashAmount: parseUnits('500', 6),
    minProfit: 1n,
    hops: [
      {
        tokenIn: ARB_USDC,
        tokenOut: ARB_WETH,
        venue: buyVenueId,
        fee: 100,
        amountIn: parseUnits('500', 6)
      },
      {
        tokenIn: ARB_WETH,
        tokenOut: ARB_USDC,
        venue: sellVenueId,
        fee: 100,
        amountIn: 0n
      }
    ]
  };

  try {
    const res = await client.simulateContract({
      address: EXECUTOR,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeTriangularArbitrage',
      args: [params],
      account: OPERATOR
    });
    console.log('SIMULATION SUCCESS!', res);
  } catch (err: any) {
    console.error('SIMULATION REVERTED:');
    console.error('Short message:', err.shortMessage);
    console.error('Details:', err.cause?.message || err.details || err.message);
    if (err.data) {
      console.error('Revert data:', err.data);
    }
  }
}

diagnose();
