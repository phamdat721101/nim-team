/**
 * Dedicated Preflight Simulation & Strike Trigger for Target 0x3c0edac25bb0a5d1
 *
 * Target: 0x3c0edac25bb0a5d1ac67223f20b7c6756f796c496c2cac61ab82993797c00bc7
 * Debt: $198.67 USDC (Pool 10)
 * Collateral: $233.74 wUSDC (Pool 1)
 * Current HF: 1.0000296 (buffer: 0.296 bps)
 */

import { initSuiContext, DEEPBOOK_PACKAGE_ID, DEEPBOOK_SUI_USDC_POOL, SUI_TYPE, USDC_TYPE } from './lib/sui-operator.js';
import { getHealthFactor, getPriceFeeds, updateOraclePricesPTB, liquidatePTB } from '@naviprotocol/lending';
import { Transaction } from '@mysten/sui/transactions';

const WUSDC_TYPE = '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN';

export async function testStrikeTarget() {
  const ctx = initSuiContext();
  const targetUser = '0x3c0edac25bb0a5d1ac67223f20b7c6756f796c496c2cac61ab82993797c00bc7';

  const hf = await getHealthFactor(targetUser);
  console.log(`[TARGET] ${targetUser}`);
  console.log(`[HEALTH FACTOR] ${hf.toFixed(7)} (Buffer: ${((hf - 1.0) * 10000).toFixed(3)} bps)`);

  const tx = new Transaction();
  tx.setSender(ctx.address);
  tx.setGasBudget(50_000_000); // 0.05 SUI

  // 1. JIT Oracle Update
  const feeds = await getPriceFeeds();
  const suiFeed = feeds.find((x: any) => x.coinType.includes('::sui::SUI'));
  const usdcFeed = feeds.find((x: any) => x.coinType.includes('::usdc::USDC'));
  const wusdcFeed = feeds.find((x: any) => x.coinType.includes('5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf'));
  const updateList = [suiFeed, usdcFeed, wusdcFeed].filter(Boolean);
  await updateOraclePricesPTB(tx as any, updateList);

  // Sizing: 35% statutory close factor (~$69.50 USDC)
  const repayUnits = 69_500_000n; // 69.5 USDC

  // 2. Borrow Flashloan from DeepBook v3 (0% fee)
  const [borrowedDebtCoin, loanReceipt] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_quote`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(repayUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  // Convert Coin to Balance for NAVI
  const [borrowedDebtBalance] = tx.moveCall({
    target: '0x02::coin::into_balance',
    arguments: [borrowedDebtCoin],
    typeArguments: [USDC_TYPE]
  });

  // 3. Liquidate Target (debtPoolId=10 USDC, collPoolId=1 wUSDC)
  const [collateralBalance, remainDebtBalance] = await liquidatePTB(
    tx as any,
    10, // debtPoolId
    borrowedDebtBalance,
    1,  // collateralPoolId (wUSDC)
    targetUser,
    { env: 'prod' }
  );

  // Convert collateral balance to coin (wUSDC)
  const [collateralCoin] = tx.moveCall({
    target: '0x02::coin::from_balance',
    arguments: [collateralBalance],
    typeArguments: [WUSDC_TYPE]
  });

  // Convert remainDebtBalance to coin
  const [remainDebtCoin] = tx.moveCall({
    target: '0x02::coin::from_balance',
    arguments: [remainDebtBalance],
    typeArguments: [USDC_TYPE]
  });

  // 4. Swap seized wUSDC to native USDC via Cetus
  const route = await ctx.cetus.findRouters({
    from: WUSDC_TYPE,
    target: USDC_TYPE,
    amount: Number(repayUnits) * 1.08, // estimated seized collateral
    byAmountIn: true
  });

  let convertedCoin: any;
  if (route) {
    convertedCoin = await ctx.cetus.routerSwap({
      router: route,
      txb: tx as any,
      inputCoin: collateralCoin,
      slippage: 0.01
    });
    tx.mergeCoins(convertedCoin, [remainDebtCoin]);
  } else {
    convertedCoin = remainDebtCoin;
    tx.transferObjects([collateralCoin], tx.pure.address(ctx.address));
  }

  // Split exact repayment amount for DeepBook
  const [repayCoin] = tx.splitCoins(convertedCoin, [tx.pure.u64(repayUnits)]);

  // Return DeepBook v3 flashloan
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_quote`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayCoin, loanReceipt],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  // Transfer remaining surplus USDC to operator
  tx.transferObjects([convertedCoin], tx.pure.address(ctx.address));

  console.log('[SIMULATION] Running off-chain preflight simulation shield...');
  const commands = tx.getData().commands;
  console.log(`Commands count: ${commands.length}`);
  commands.forEach((c: any, i: number) => {
    console.log(`Command ${i}:`, JSON.stringify(c));
  });
  const sim: any = await ctx.client.simulateTransaction({ transaction: tx });
  console.log(`[SIMULATION RESULT] $kind: ${sim.$kind}`);

  if (sim.$kind === 'Transaction') {
    console.log('✅ [SIMULATION SUCCESS] Target is liquidatable!');
    console.log('Balance Changes:', JSON.stringify(sim.Transaction?.balanceChanges || sim.effects?.balanceChanges, null, 2));

    if (hf < 1.000000) {
      console.log('🚀 [EXECUTING LIVE STRIKE] Broadcasting to Sui Mainnet...');
      const res = await ctx.client.signAndExecuteTransaction({
        signer: ctx.keypair,
        transaction: tx
      });
      console.log('🎉 [BROADCAST SUCCESS] Tx Digest:', res.digest);
    } else {
      console.log(`⏳ [ARMED & READY] HF is ${hf.toFixed(7)} (buffer: ${((hf - 1.0) * 10000).toFixed(3)} bps). Trigger will fire upon crossing 1.000000.`);
    }
  } else {
    const err = sim.FailedTransaction?.status?.error || sim.status?.error;
    console.log(`🛡️ [SIMULATION SHIELD CAUGHT] Status: ${JSON.stringify(err)}`);
    console.log('Wallet gas preserved: $0.00 loss.');
  }
}

testStrikeTarget().catch(console.error);
