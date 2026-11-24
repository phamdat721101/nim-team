import { createPublicClient, http, getAddress, parseUnits, formatUnits } from 'viem';
import { base } from 'viem/chains';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

const EXECUTOR = getAddress('0x68c850bb0d8dc5be5584aca725dfaca00d7f384a');
const OWNER = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');
const USDC = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
const WETH = getAddress('0x4200000000000000000000000000000000000006');

async function testSimulateArb() {
  const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

  // Test with various flash borrow sizes: $500, $1000, $5000 USDC
  const amounts = [parseUnits('100', 6), parseUnits('500', 6), parseUnits('1000', 6)];

  for (const amt of amounts) {
    console.log(`\nTesting Flash Borrow: ${formatUnits(amt, 6)} USDC...`);
    const params = {
      flashToken: USDC,
      flashAmount: amt,
      minProfit: 0n, // test with 0n first to see gross profitability
      hops: [
        {
          tokenIn: USDC,
          tokenOut: WETH,
          venue: 0, // UNISWAP_V3 (cheaper venue: buy WETH)
          fee: 500,
          amountIn: amt
        },
        {
          tokenIn: WETH,
          tokenOut: USDC,
          venue: 1, // AERODROME (sell WETH)
          fee: 0,   // volatile
          amountIn: 0n // use entire intermediate WETH balance
        }
      ]
    };

    try {
      const sim = await client.simulateContract({
        address: EXECUTOR,
        abi: BASE_FLASH_EXECUTOR_ABI,
        functionName: 'executeTriangularArbitrage',
        args: [params],
        account: OWNER
      });
      console.log(`✅ Simulation SUCCEEDED for ${formatUnits(amt, 6)} USDC! Result:`, sim);
    } catch (e: any) {
      console.log(`❌ Simulation Reverted for ${formatUnits(amt, 6)} USDC:`);
      console.log('Short message:', e.shortMessage || e.message);
      if (e.cause?.data) {
        console.log('Error Data:', e.cause.data);
      }
    }
  }
}

testSimulateArb().catch(console.error);
