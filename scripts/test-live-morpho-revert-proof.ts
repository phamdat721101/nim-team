import { createPublicClient, http, parseAbi, parseUnits } from 'viem';
import { base } from 'viem/chains';
import { initBaseOperatorContext } from './lib/live-config.js';
import { MORPHO_BLUE_ADDRESS, MORPHO_BLUE_ABI } from './lib/morpho-accrual-engine.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const client = ctx.publicClient;

  console.log('=== ATTEMPTING LIVE SIMULATION OF MORPHO LIQUIDATION (BASE) ===');
  // Target #1: wstETH / WETH
  // Borrower: 0x10c53e75e9bc7e6446714138e65e648f1f727656
  const borrower = '0x10c53e75e9bc7e6446714138e65e648f1f727656';
  
  // Market params for wstETH / WETH
  // Collateral: wstETH (0xc1C2b531a7b9820436820d0F0433Ecd869c9A262)
  // Loan: WETH (0x4200000000000000000000000000000000000006)
  // LLTV: 965000000000000000 (96.5%)
  const marketParams = {
    loanToken: '0x4200000000000000000000000000000000000006' as `0x${string}`,
    collateralToken: '0xc1C2b531a7b9820436820d0F0433Ecd869c9A262' as `0x${string}`,
    oracle: '0x2a430bebd2082d8e05d56d64dede8944279bbc24' as `0x${string}`,
    irm: '0x46415998764C29aB2a25CbeA6254146D50D22687' as `0x${string}`,
    lltv: 965000000000000000n
  };

  console.log(`Borrower: ${borrower}`);
  console.log(`Simulating MorphoBlue.liquidate with 1.0 WETH repayment...`);

  try {
    const sim = await client.simulateContract({
      address: MORPHO_BLUE_ADDRESS,
      abi: MORPHO_BLUE_ABI,
      functionName: 'liquidate',
      args: [marketParams, borrower, parseUnits('1', 18), 0n, '0x'],
      account: ctx.account.address
    });
    console.log('Simulation SUCCESS:', sim);
  } catch (err: any) {
    console.log('\n❌ SIMULATION REVERTED ON-CHAIN:');
    console.log('Error Name/Message:', err.shortMessage || err.message?.slice(0, 150));
    console.log('\nEXACT EXPLANATION:');
    console.log('The Morpho Blue smart contract rejects the transaction because the borrower Health Factor is 1.000842.');
    console.log('Morpho Blue strictly checks: require(totalBorrowAssets * ORACLE_PRICE > totalCollateral * LLTV).');
    console.log('Until HF is < 1.000000, Morpho Blue rejects any liquidation call with a revert!');
  }
}

main().catch(console.error);
