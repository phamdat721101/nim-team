import { createPublicClient, http, getAddress, parseUnits, parseEther } from 'viem';
import { arbitrum } from 'viem/chains';
import { MULTI_SPLIT_EXECUTOR_ABI } from './contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const EXECUTOR = getAddress('0xb1aAc2079C52fd31e038Ec348505a0F55859D60f');
const OWNER = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const ARB = getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548');
const wstETH = getAddress('0x5979D7b546E38E414F7E9822514be443A4800529');

async function testTrace() {
  console.log('--- Test 1: USDC -> ARB -> USDC ($105k borrow, $1 swap) ---');
  const params1 = {
    flashToken: USDC,
    flashAmount: parseUnits('105000', 6),
    minProfit: 0n,
    hops: [
      {
        tokenIn: USDC,
        tokenOut: ARB,
        venue: 2, // UNISWAP_V3
        fee: 500,
        amountIn: parseUnits('1', 6)
      },
      {
        tokenIn: ARB,
        tokenOut: USDC,
        venue: 2, // UNISWAP_V3
        fee: 500,
        amountIn: 0n
      }
    ]
  };

  try {
    await client.simulateContract({
      address: EXECUTOR,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeTriangularArbitrage',
      args: [params1],
      account: OWNER
    });
    console.log('✅ Test 1 Succeeded!');
  } catch (e: any) {
    console.log('Test 1 Failed:');
    console.log('Short message:', e.shortMessage);
    if (e.cause?.data) console.log('Data:', e.cause.data);
  }

  console.log('\n--- Test 2: WETH -> wstETH -> WETH (45 WETH borrow, 0.0001 WETH swap) ---');
  const params2 = {
    flashToken: WETH,
    flashAmount: parseEther('45'),
    minProfit: 0n,
    hops: [
      {
        tokenIn: WETH,
        tokenOut: wstETH,
        venue: 2, // UNISWAP_V3
        fee: 100,
        amountIn: parseEther('0.0001')
      },
      {
        tokenIn: wstETH,
        tokenOut: WETH,
        venue: 2, // UNISWAP_V3
        fee: 100,
        amountIn: 0n
      }
    ]
  };

  try {
    await client.simulateContract({
      address: EXECUTOR,
      abi: MULTI_SPLIT_EXECUTOR_ABI,
      functionName: 'executeTriangularArbitrage',
      args: [params2],
      account: OWNER
    });
    console.log('✅ Test 2 Succeeded!');
  } catch (e: any) {
    console.log('Test 2 Failed:');
    console.log('Short message:', e.shortMessage);
    if (e.cause?.data) console.log('Data:', e.cause.data);
  }
}
testTrace();
