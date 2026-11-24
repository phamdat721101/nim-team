import { createPublicClient, http, parseUnits } from 'viem';
import { base } from 'viem/chains';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const executor = '0x68c850bb0d8dc5be5584aca725dfaca00d7f384a';
const operator = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a';

async function test() {
  console.log('[TEST PREFLIGHT SHIELD ON BASE CONTRACT]');
  console.log(`  Executor: ${executor}`);
  console.log(`  Operator: ${operator}`);

  // Test wstETH / WETH position
  const params = {
    flashToken: '0x4200000000000000000000000000000000000006' as const, // WETH
    flashAmount: parseUnits('1', 18),
    marketParams: {
      loanToken: '0x4200000000000000000000000000000000000006' as const,
      collateralToken: '0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452' as const,
      oracle: '0xaE10cbdAa587646246c8253E4532A002EE4fa7A4' as const,
      irm: '0x46415998764C29aB2a25CbeA6254146D50D22687' as const,
      lltv: 965000000000000000n
    },
    borrower: '0x10c53e75fE7A7E6bF58a9e68B6a30Fcc7D4e6e2c' as const,
    seizedAssets: 0n,
    repaidShares: 1000000000000000n,
    sellVenue: 0, // UNISWAP_V3
    dexPoolFee: 100, // 0.01%
    minProfit: 1n
  };

  try {
    const res = await client.simulateContract({
      address: executor,
      abi: BASE_FLASH_EXECUTOR_ABI,
      functionName: 'executeMorphoMarketLiquidation',
      args: [params],
      account: operator
    });
    console.log('✅ Simulation returned SUCCESS! Ready to broadcast:', res);
  } catch (err: any) {
    console.log('🛡️  Preflight Simulation Shield Active:');
    console.log('   Revert message:', err.shortMessage || err.message);
  }
}

test().catch(console.error);
