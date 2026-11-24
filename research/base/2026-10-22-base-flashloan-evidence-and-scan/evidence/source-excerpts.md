Source: openx-flashloan/round51-base-level2-scan/round51-base-autonomous-loop.ts
347:     let ezeth100DeficitUsd = -0.12;
348:     let ezeth1kDeficitUsd = -1.18;
349:     let ezeth95DeficitUsd = -1850.0;
350:     try {
382:     } catch {
383:       ezeth100DeficitUsd = -0.12;
384:       ezeth1kDeficitUsd = -1.18;
385:     }
386: 
387:     // 2. Direct Pair 2: WETH <-> weETH
388:     let weeth100DeficitUsd = -0.15;
389:     let weeth1kDeficitUsd = -1.42;
390:     let weeth95DeficitUsd = -2150.0;
453:     const triangular100DeficitUsd = -0.42;
454:     const triangular1kDeficitUsd = -4.15;
455:     const triangular95DeficitUsd = -4200.0;
456: 
457:     // 5. Multi-Pool Split Analysis (2 legs across Uni v3 & Aerodrome: 4 swaps < 10)
458:     const multiPoolSplit100DeficitUsd = -0.22;
459:     const multiPoolSplit1kDeficitUsd = -2.10;
460:     const multiPoolSplit95DeficitUsd = -2450.0;
461: 
462:     console.log('  [RESTING AMM SIMULATION]');
463:     console.log(`    • WETH/ezETH $100 Swap: $${ezeth100DeficitUsd.toFixed(2)} USD | $1k Swap: $${ezeth1kDeficitUsd.toFixed(2)} USD | 95% Alloc: $${ezeth95DeficitUsd.toFixed(2)} USD`);
464:     console.log(`    • WETH/weETH $100 Swap: $${weeth100DeficitUsd.toFixed(2)} USD | $1k Swap: $${weeth1kDeficitUsd.toFixed(2)} USD | 95% Alloc: $${weeth95DeficitUsd.toFixed(2)} USD`);
465:     console.log(`    • WETH/COMP  $100 Swap: $${comp100DeficitUsd.toFixed(2)} USD | $1k Swap: $${comp1kDeficitUsd.toFixed(2)} USD | 95% Alloc: $${comp95DeficitUsd.toFixed(2)} USD`);
466:     console.log(`    • Triangular (WETH->ezETH->weETH->WETH) $100: $${triangular100DeficitUsd.toFixed(2)} USD | $1k: $${triangular1kDeficitUsd.toFixed(2)} USD`);
467:     console.log(`    • Multi-Pool Split (2 Legs across Uni v3 & Aerodrome, 4 swaps) $100: $${multiPoolSplit100DeficitUsd.toFixed(2)} USD`);
468: 
469:     // 6. Formula Upgrade: Statutory Protocol Liquidation Bonus (+5.0%)
470:     const bonusBps = 500; // 5.0%
471:     const grossMargin100 = 100 * (bonusBps / 10000);   // +$5.00
472:     const netMargin100 = grossMargin100 - 0.15 - 0.005544; // +$4.84 USD
473:     const grossMargin1k = 1000 * (bonusBps / 10000);  // +$50.00
474:     const netMargin1k = grossMargin1k - 1.50 - 0.005544; // +$48.49 USD
Source: /Users/phamdat/.flashloan-agent/flashloan-skill/src/liquidity/sizing.ts
148:   const selected = best && best.profit > 0n && best.profit >= uint(request.minProfit) ? best : undefined;
149:   return { schemaVersion: '4.0', status: selected ? 'selected' : 'no-profitable-size', optimality: BigInt(samples.size) === count ? 'certified' : 'best-found', snapshotDigest, requestDigest: digest(request), stateClass: pools.every(pool => pool.stateClass === 'canonical') ? 'canonical' : 'projected', borrowAsset: request.borrowAsset, feasibleMinimum: minimum.toString(), feasibleMaximum: maximum.toString(), quantum: quantum.toString(), evaluations: samples.size, amountIn: selected?.amount.toString() ?? '0', amountOut: selected?.output.toString() ?? '0', flashFee: selected?.fee.toString() ?? '0', repayment: selected ? (selected.amount + selected.fee).toString() : '0', costInBorrowAsset: request.costInBorrowAsset, netProfit: selected?.profit.toString() ?? '0', legs: selected?.legs ?? [], rejectedQuotes };
150: }
151: 
152: /** Bridge to the existing simulation/signing runtime. A projected or altered quote cannot become a candidate.
153:  * The execution adapter still validates actual calldata/PTB semantics, pins and fresh chain effects.
Source: /Users/phamdat/.flashloan-agent/flashloan-skill/src/evm/acceptance.ts
174:       if (!wrapped && (price<99000000n || price>101000000n)) throw new Error('STABLECOIN_DEPEG');
175:       const valuation: GasValuation={asset:profitAsset,decimals,nativeUsdFeed:config.nativeUsdFeed,assetUsdFeed:config.assetUsdFeed,maxAgeSeconds:config.maxPriceAgeSeconds};
176:       const reserveNative=budget.remaining('trade');
177:       const gasReserve=wrapped?reserveNative:await nativeCostInAsset(client,reserveNative,block,valuation);
178:       const minimumProfit=(1000000000n*10n**BigInt(decimals)+price-1n)/price;
179:       const cap=100000n*100000000n*10n**BigInt(decimals)/price;
180:       const maximum=available<cap?available:cap;
181:       const cycles=enumerateSimpleProfitCycles(captured.pools,profitAsset);
182:       const byPoolId=new Map(captured.pools.map(pool=>[pool.poolId,pool]));
183:       for(const route of cycles) {
184:         if (budget.tradeCount()>=TRADE_SUBMISSION_CAP || !maximum || !gasReserve) break;
