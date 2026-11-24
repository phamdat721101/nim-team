import { initSuiContext, DEEPBOOK_PACKAGE_ID, DEEPBOOK_SUI_USDC_POOL, SUI_TYPE, USDC_TYPE } from './lib/sui-operator.js';
import { getHealthFactor, getPriceFeeds, updateOraclePricesPTB, liquidatePTB, devInspectTransaction } from '@naviprotocol/lending';
import { Transaction } from '@mysten/sui/transactions';

const WUSDC_TYPE = '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN';

async function main() {
  const ctx = initSuiContext();
  const targetUser = '0x3c0edac25bb0a5d1ac67223f20b7c6756f796c496c2cac61ab82993797c00bc7';

  const hf = await getHealthFactor(targetUser);
  console.log(`[TARGET] ${targetUser}`);
  console.log(`[HEALTH FACTOR] ${hf.toFixed(7)}`);

  const tx = new Transaction();
  tx.setSender(ctx.address);
  tx.setGasBudget(50_000_000);

  // 1. Oracle update
  const feeds = await getPriceFeeds();
  const suiFeed = feeds.find((x: any) => x.coinType.includes('::sui::SUI'));
  const usdcFeed = feeds.find((x: any) => x.coinType.includes('::usdc::USDC'));
  const wusdcFeed = feeds.find((x: any) => x.coinType.includes('5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf'));
  await updateOraclePricesPTB(tx as any, [suiFeed, usdcFeed, wusdcFeed]);

  // 2. Flashloan from DeepBook
  const repayUnits = 69_500_000n; // 69.5 USDC
  const [borrowedDebtCoin, loanReceipt] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_quote`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(repayUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [borrowedDebtBalance] = tx.moveCall({
    target: '0x02::coin::into_balance',
    arguments: [borrowedDebtCoin],
    typeArguments: [USDC_TYPE]
  });

  // 3. Liquidate
  const [collateralBalance, remainDebtBalance] = await liquidatePTB(
    tx as any,
    10, // debtPoolId
    borrowedDebtBalance,
    1,  // collateralPoolId (wUSDC)
    targetUser,
    { env: 'prod' }
  );

  const [collateralCoin] = tx.moveCall({
    target: '0x02::coin::from_balance',
    arguments: [collateralBalance],
    typeArguments: [WUSDC_TYPE]
  });

  const [remainDebtCoin] = tx.moveCall({
    target: '0x02::coin::from_balance',
    arguments: [remainDebtBalance],
    typeArguments: [USDC_TYPE]
  });

  // Diagnostic: inspect value of collateralCoin and remainDebtCoin
  tx.moveCall({
    target: '0x02::coin::value',
    arguments: [collateralCoin],
    typeArguments: [WUSDC_TYPE]
  });
  tx.moveCall({
    target: '0x02::coin::value',
    arguments: [remainDebtCoin],
    typeArguments: [USDC_TYPE]
  });

  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_quote`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), remainDebtCoin, loanReceipt],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([collateralCoin], tx.pure.address(ctx.address));

  // Also return flashloan by splitting from a mock or we can just inspect what devInspect returns!
  console.log('[DEV-INSPECT] Running navi devInspectTransaction...');
  const devRes = await devInspectTransaction(tx as any, { env: 'prod' });
  console.log('devRes effects status:', JSON.stringify(devRes.effects?.status));
  if (devRes.results) {
    devRes.results.forEach((r: any, idx: number) => {
      console.log(`Command ${idx} returnValues:`, r.returnValues);
    });
  }
}

main().catch(console.error);
