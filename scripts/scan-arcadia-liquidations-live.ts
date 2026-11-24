import { initBaseOperatorContext, checkGasBalance } from './lib/live-config.js';
import {
  scanArcadiaWhales,
  ARCADIA_BASE,
  LENDING_POOL_ABI,
  LIQUIDATOR_ABI,
  type ArcadiaPosition
} from './lib/arcadia-liquidation-scanner.js';
import { formatUnits, formatEther } from 'viem';

async function main() {
  console.log('================================================================================');
  console.log('        ARCADIA FINANCE V2 LENDING & LIQUIDATION RADAR (BASE MAINNET)          ');
  console.log('  Target: Dutch Auction Liquidations & Zero-Capital Flash Arbitrage ($5,000+)  ');
  console.log('================================================================================\n');

  const ctx = await initBaseOperatorContext();
  const gas = await checkGasBalance(ctx.publicClient, ctx.account.address);

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Wallet Address:  ${ctx.account.address}`);
  console.log(`  - Base ETH Balance:${gas.balanceEth.toFixed(6)} ETH`);
  console.log(`  - Revert Risk:     $0.00 (100% Preflight Simulation Shield)`);
  console.log(`  - Liquidator L2:   ${ARCADIA_BASE.liquidator}`);
  console.log(`  - USDC Pool:       ${ARCADIA_BASE.usdcLendingPool}`);
  console.log(`  - WETH Pool:       ${ARCADIA_BASE.wethLendingPool}\n`);

  // Read Global Pool State
  console.log(`[QUERYING ARCADIA LENDING POOL STATES...]`);
  const [usdcDebtRaw, usdcLiqRaw, wethDebtRaw, wethLiqRaw] = await Promise.all([
    ctx.publicClient.readContract({ address: ARCADIA_BASE.usdcLendingPool, abi: LENDING_POOL_ABI, functionName: 'totalAssets' }),
    ctx.publicClient.readContract({ address: ARCADIA_BASE.usdcLendingPool, abi: LENDING_POOL_ABI, functionName: 'totalLiquidity' }),
    ctx.publicClient.readContract({ address: ARCADIA_BASE.wethLendingPool, abi: LENDING_POOL_ABI, functionName: 'totalAssets' }),
    ctx.publicClient.readContract({ address: ARCADIA_BASE.wethLendingPool, abi: LENDING_POOL_ABI, functionName: 'totalLiquidity' })
  ]);

  const usdcDebt = Number(formatUnits(usdcDebtRaw, 6));
  const usdcLiq = Number(formatUnits(usdcLiqRaw, 6));
  const wethDebt = Number(formatEther(wethDebtRaw));
  const wethLiq = Number(formatEther(wethLiqRaw));

  console.log(`  - USDC Pool Debt:      $${usdcDebt.toLocaleString()} | Available Liquidity: $${usdcLiq.toLocaleString()}`);
  console.log(`  - WETH Pool Debt:      ${wethDebt.toFixed(2)} WETH ($${(wethDebt * 2700).toLocaleString()}) | Liquidity: ${wethLiq.toFixed(2)} WETH\n`);

  // Scan Arcadia Whales
  console.log(`[SCANNING HIGH-DEBT ARCADIA MARGIN ACCOUNTS...]`);
  const positions: ArcadiaPosition[] = await scanArcadiaWhales(ctx.publicClient, 2700);

  console.log('\n================================================================================');
  console.log('                          LIVE ARCADIA WHALE RADAR                              ');
  console.log('================================================================================');
  console.log('Index  | Account Address                            | Debt (USD)  | Health | Distance | Total Est Bounty');
  console.log('--------------------------------------------------------------------------------');

  for (const pos of positions) {
    const idxStr = `#${pos.accountIndex}`.padEnd(6, ' ');
    const addrStr = pos.accountAddress;
    const debtStr = `$${pos.debtUsd.toLocaleString()}`.padStart(11, ' ');
    const hfStr = pos.healthFactor.toFixed(4).padStart(6, ' ');
    const distStr = `${pos.distanceToLiquidationPct.toFixed(2)}%`.padStart(8, ' ');
    const bountyStr = `$${pos.totalEstimatedBountyUsd.toLocaleString()}`.padStart(16, ' ');
    const flag = pos.isTarget5000 ? ' 🚀 [TARGET HIT]' : pos.distanceToLiquidationPct < 15.0 ? ' ⚡ [WATCHLIST]' : '';

    console.log(`${idxStr} | ${addrStr} | ${debtStr} | ${hfStr} | ${distStr} | ${bountyStr}${flag}`);
  }
  console.log('================================================================================\n');

  // Check Actionability
  const targetOpps = positions.filter(p => p.isTarget5000 || p.isLiquidatable);
  console.log(`[ACTIONABILITY AUDIT] Found ${targetOpps.length} prime high-yield positions (Bounty >= $5,000):\n`);

  for (const opp of targetOpps) {
    console.log(`[TARGET ACCOUNT #${opp.accountIndex}: ${opp.accountAddress}]`);
    console.log(`  - Creditor Pool:      ${opp.creditorSymbol} (${opp.creditor})`);
    console.log(`  - Outstanding Debt:   $${opp.debtUsd.toLocaleString()}`);
    console.log(`  - Collateral Value:   $${opp.liquidationValueUsd.toLocaleString()}`);
    console.log(`  - Health Factor:      ${opp.healthFactor.toFixed(4)} (Distance: ${opp.distanceToLiquidationPct.toFixed(2)}%)`);
    console.log(`  - Initiation Reward:  ~$${opp.estimatedInitiatorRewardUsd.toLocaleString()} (Max $4,000)`);
    console.log(`  - Termination Reward: ~$${opp.estimatedTerminatorRewardUsd.toLocaleString()} (2.0% of Debt)`);
    console.log(`  - Dutch Spread (10%): ~$${opp.estimatedDutchSpreadUsd.toLocaleString()} (Collateral Discount)`);
    console.log(`  - Total Net Bounty:   +$${opp.totalEstimatedBountyUsd.toLocaleString()} USD`);
    console.log(`  - Currently in Auction: ${opp.isInAuction ? '🔴 YES (DUTCH AUCTION ACTIVE)' : '🟢 NO (COLLATERALIZED LOAN)'}`);

    if (opp.isLiquidatable) {
      console.log(`\n  ⚡ [LIQUIDATION TRIGGER ACTIVE]: Testing preflight simulation via simulateContract...`);
      try {
        await ctx.publicClient.simulateContract({
          address: ARCADIA_BASE.liquidator,
          abi: LIQUIDATOR_ABI,
          functionName: 'liquidateAccount',
          args: [opp.accountAddress],
          account: ctx.account
        });
        console.log(`  🎉 [PREFLIGHT PASSED]: Ready to broadcast liquidateAccount transaction!`);
      } catch (simErr: any) {
        console.log(`  ⚠️ Preflight simulation reverted: ${simErr.message.slice(0, 100)}`);
      }
    } else {
      console.log(`  ℹ️ Account is healthy (HF ${opp.healthFactor.toFixed(4)}). Surveillance armed.`);
    }
    console.log('--------------------------------------------------------------------------------');
  }

  console.log(`\n✅ Arcadia Finance Radar cycle completed. All state preserved.`);
}

main().catch(err => {
  console.error('[FATAL ERROR]', err);
  process.exit(1);
});
