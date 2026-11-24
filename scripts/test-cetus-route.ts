import { initSuiContext, USDC_TYPE } from './lib/sui-operator.js';

const WUSDC_TYPE = '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN';

async function main() {
  const ctx = initSuiContext();
  const route = await ctx.cetus.findRouters({
    from: WUSDC_TYPE,
    target: USDC_TYPE,
    amount: 75_000_000,
    byAmountIn: true
  });
  console.log('Route found:', !!route);
  if (route) {
    console.log('amountIn:', route.amountIn.toString());
    console.log('amountOut:', route.amountOut.toString());
    console.log('paths count:', route.paths.length);
    route.paths.forEach((p, idx) => {
      console.log(`Path ${idx} provider:`, p.provider);
    });
  }
}

main().catch(console.error);
