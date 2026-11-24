import { initSuiContext, SUI_TYPE, USDC_TYPE } from './lib/sui-operator.js';

async function main() {
  const ctx = initSuiContext();
  console.log('Testing Sui Liquidity Depth for Lever 2 Scaling (50 SUI vs 5,000 SUI vs 50,000 SUI)...\n');

  const tranches = [50, 5000, 50000]; // 50 SUI, 5k SUI ($4.1k), 50k SUI ($41.5k)

  for (const t of tranches) {
    const borrowUnits = BigInt(t) * 1_000_000_000n;
    try {
      const q1 = await ctx.cetus.findRouters({
        from: SUI_TYPE,
        target: USDC_TYPE,
        amount: Number(borrowUnits),
        byAmountIn: true
      });

      if (q1) {
        const usdcOut = Number(q1.amountOut);
        const q2 = await ctx.cetus.findRouters({
          from: USDC_TYPE,
          target: SUI_TYPE,
          amount: usdcOut,
          byAmountIn: true
        });

        if (q2) {
          const suiBack = BigInt(q2.amountOut);
          const diff = suiBack - borrowUnits;
          const bps = Number(diff * 10000n / borrowUnits);
          const notionalUsd = t * 0.83;
          const profitUsd = (Number(diff) / 1e9) * 0.83;

          console.log(`[Tranche: ${t.toLocaleString()} SUI (~$${notionalUsd.toLocaleString()} USD)]`);
          console.log(`  - Leg 1 Route: ${q1.paths[0]?.provider} -> Output: $${(usdcOut / 1e6).toFixed(2)} USDC`);
          console.log(`  - Leg 2 Route: ${q2.paths[0]?.provider} -> Output: ${(Number(suiBack) / 1e9).toFixed(2)} SUI`);
          console.log(`  - Roundtrip Spread: ${bps} bps | Dollar Drift: ${profitUsd >= 0 ? '+' : ''}$${profitUsd.toFixed(2)} USD\n`);
        }
      }
    } catch (e: any) {
      console.log(`Error on tranche ${t}: ${e.message}`);
    }
  }
}

main().catch(console.error);
