import { createPublicClient, http, getAddress, parseUnits } from 'viem';
import { arbitrum } from 'viem/chains';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const OPERATOR = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const ARB = getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548');

async function testSim() {
  const arbParams = {
    flashToken: USDC,
    flashAmount: parseUnits('500', 6), // $500 USDC
    targetToken: ARB,
    buyVenue: 2, // PANCAKESWAP_V3 (Buy cheap)
    sellVenue: 1, // UNISWAP_V3 (Sell expensive)
    uniFee: 500,
    minProfit: parseUnits('0.01', 6) // $0.01
  };

  try {
    console.log('Simulating executeDexPairArbitrage (Buy Pancake, Sell Uni)...');
    const res = await client.simulateContract({
      address: EXECUTOR,
      abi: FLASH_EXECUTOR_ABI,
      functionName: 'executeDexPairArbitrage',
      args: [arbParams],
      account: OPERATOR
    });
    console.log('Simulation SUCCEEDED!', res);
  } catch (err: any) {
    console.log('Simulation reverted:');
    console.log('Short message:', err.shortMessage);
    if (err.cause) console.log('Cause:', err.cause.reason || err.cause.message);
  }
}
testSim().catch(console.error);
