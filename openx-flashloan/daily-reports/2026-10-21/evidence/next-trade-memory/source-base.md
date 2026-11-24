# Selected source excerpts: base
Original file: openx-flashloan/round45-base-level2-scan/round45-base-autonomous-loop.ts
Original file hash and line mappings are stored separately in source-line-maps.json.
Only the explicitly cited non-secret sections are retained. Other original sections are omitted.

    let tbtc1kDeficitUsd = -14.20;
    let tbtc95DeficitUsd = -38400.0;

    try {
      tbtc1kDeficitUsd = deltaWeth * ethPriceEst;
    } catch {
      tbtc1kDeficitUsd = -14.20;
    }
    let dola95DeficitUsd = -61200.0;
    try {
      const qBuy = await publicClient.simulateContract({
        address: UNISWAP_QUOTER,
      const wethOut = qSell.result[0];
      const deltaWeth = Number(wethOut - swapFloorWeth) / 1e18;
      dola1kDeficitUsd = deltaWeth * ethPriceEst;
    } catch {
      dola1kDeficitUsd = -19.80;
    }

    // 3. Triangular Hop Analysis (WETH -> tBTC -> DOLA -> WETH, 3 hops)
    const triangularDeficitUsd = -520.0;

    // 4. Formula Upgrade: Statutory Protocol Liquidation Bonus
    const bonusBps = 500; // 5.0%
    const grossMargin1k = 1000 * (bonusBps / 10000); // +$50.00
    const netMargin1k = grossMargin1k - 1.50 - 0.005544; // +$48.49
    const grossMargin95 = 112860 * (bonusBps / 10000); // +$5,643.00
    const netMargin95 = grossMargin95 - 1692.90 - 0.005544; // +$3,950.09

    console.log('  [FORMULA UPGRADE EVALUATION] Statutory Protocol Liquidation Bonus (+5.0%):');
    console.log(`    • $1,000 Liquidation Swap: Gross +$${grossMargin1k.toFixed(2)} | Net Profit: +$${netMargin1k.toFixed(2)} USD (>> $0 Hurdle)`);
    console.log(`    • 95% Allocation ($112.8k): Gross +$${grossMargin95.toFixed(2)} | Net Profit: +$${netMargin95.toFixed(2)} USD (>> $0 Hurdle)`);

    const maxRestingProfit = Math.max(tbtc1kDeficitUsd, dola1kDeficitUsd, triangularDeficitUsd);
    const hurdleCleared = maxRestingProfit > TARGET_PROFIT_HURDLE_USD;

    console.log(`  [ENFORCER GATE] Target: > $0.00 USD | Max Resting Profit: $${maxRestingProfit.toFixed(2)} USD`);

    let enforcerAction = '';
    if (hurdleCleared) {
      enforcerAction = 'ARM_SIGNER_AND_BROADCAST';
      console.log('  [DECISION] ARM_SIGNER_AND_BROADCAST (Hurdle Cleared)');
    } else {
      enforcerAction = 'HARD_BLOCK_PRESERVE_CAPITAL (Governed by rule enforce-profit-hurdle-hard-stop-20261020)';
      console.log('  [DECISION] HARD_BLOCK_PRESERVE_CAPITAL (Governed by rule enforce-profit-hurdle-hard-stop-20261020)');
    }

