/**
 * HIGH-FREQUENCY PRODUCTION SNIPER FOR TARGET 0x3c0edac25bb0a5d1
 *
 * Target: 0x3c0edac25bb0a5d1ac67223f20b7c6756f796c496c2cac61ab82993797c00bc7
 * Debt: $198.67 USDC (Pool 10)
 * Collateral: $233.74 wUSDC (Pool 1)
 * Strategy: Zero-capital DeepBook v3 0% flashloan + Cetus atomic unwind + simulation shield
 */

import { initSuiContext, DEEPBOOK_PACKAGE_ID, DEEPBOOK_SUI_USDC_POOL, SUI_TYPE, USDC_TYPE } from './lib/sui-operator.js';
import { getHealthFactor, getPriceFeeds, updateOraclePricesPTB, liquidatePTB } from '@naviprotocol/lending';
import { Transaction } from '@mysten/sui/transactions';
import * as fs from 'node:fs';
import * as path from 'node:path';

const LOG_FILE = path.resolve(process.cwd(), 'logs', 'snipe-0x3c0.log');
const WUSDC_TYPE = '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN';

function log(msg: string) {
  const ts = new Date().toISOString();
  const line = `[${ts}] ${msg}\n`;
  try {
    fs.appendFileSync(LOG_FILE, line, 'utf8');
  } catch {}
  console.log(msg);
}

export async function runSniper(options: { maxCycles?: number; pollIntervalMs?: number } = {}) {
  const ctx = initSuiContext();
  const targetUser = '0x3c0edac25bb0a5d1ac67223f20b7c6756f796c496c2cac61ab82993797c00bc7';
  const pollIntervalMs = options.pollIntervalMs || 500;
  const maxCycles = options.maxCycles || Infinity;

  console.log('================================================================================');
  console.log('   SUI HIGH-FREQUENCY SNIPER: TARGET 0x3c0edac25bb0a5d1                         ');
  console.log('   Debt: $198.67 USDC | Collateral: $233.74 wUSDC | Flashloan: DeepBook v3 (0%)  ');
  console.log('================================================================================\n');

  let cycle = 0;
  let struck = false;

  while (cycle < maxCycles && !struck) {
    cycle++;
    const t0 = performance.now();

    try {
      const hf = await getHealthFactor(targetUser);
      const bufferBps = (hf - 1.0) * 10000;
      const elapsed = Math.round(performance.now() - t0);

      if (cycle <= 3 || cycle % 10 === 0 || hf < 1.00005) {
        log(`[SNIPE #${cycle} | ${elapsed} ms] Target HF: ${hf.toFixed(7)} | Buffer: ${bufferBps > 0 ? '+' : ''}${bufferBps.toFixed(3)} bps`);
      }

      if (hf < 1.000000) {
        log(`🎯 [TRIGGER MET] HF is ${hf.toFixed(7)} < 1.000000! Composing Atomic PTB...`);

        const tx = new Transaction();
        tx.setSender(ctx.address);
        tx.setGasBudget(50_000_000);

        // 1. JIT Oracle Update
        const feeds = await getPriceFeeds();
        const suiFeed = feeds.find((x: any) => x.coinType.includes('::sui::SUI'));
        const usdcFeed = feeds.find((x: any) => x.coinType.includes('::usdc::USDC'));
        if (suiFeed && usdcFeed) {
          await updateOraclePricesPTB(tx as any, [suiFeed, usdcFeed]);
        }

        // 35% statutory close factor (~$69.50 USDC)
        const repayUnits = 69_500_000n;

        // 2. DeepBook v3 Flashloan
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
          10,
          borrowedDebtBalance,
          1,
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

        // 4. Unwind via Cetus
        const route = await ctx.cetus.findRouters({
          from: WUSDC_TYPE,
          target: USDC_TYPE,
          amount: Number(repayUnits) * 1.08,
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

        const [repayCoin] = tx.splitCoins(convertedCoin, [tx.pure.u64(repayUnits)]);

        tx.moveCall({
          target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_quote`,
          arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayCoin, loanReceipt],
          typeArguments: [SUI_TYPE, USDC_TYPE]
        });

        tx.transferObjects([convertedCoin], tx.pure.address(ctx.address));

        log(`[PREFLIGHT] Simulating off-chain before broadcast...`);
        const sim: any = await ctx.client.simulateTransaction({ transaction: tx });

        if (sim.$kind === 'Transaction') {
          log(`✅ [SIMULATION GREEN] Executing live on-chain strike...`);
          const res = await ctx.client.signAndExecuteTransaction({
            signer: ctx.keypair,
            transaction: tx
          });
          log(`🚀 [TRADE HIT!] Sui Tx Digest: ${res.digest}`);
          struck = true;
          break;
        } else {
          const err = sim.FailedTransaction?.status?.error || sim.status?.error;
          log(`🛡️ [SIMULATION REJECTED] ${JSON.stringify(err)} | Gas loss: $0.00`);
        }
      }
    } catch (err: any) {
      log(`[POLL ERROR] ${err?.message || err}`);
    }

    const wait = Math.max(0, pollIntervalMs - (performance.now() - t0));
    if (wait > 0 && !struck) {
      await new Promise(r => setTimeout(r, wait));
    }
  }
}

if (process.argv[1]?.endsWith('snipe-0x3c0-immediate.ts')) {
  runSniper().catch(console.error);
}
