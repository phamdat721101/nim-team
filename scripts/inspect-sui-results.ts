import { initSuiContext, evaluateSuiOpportunities } from './lib/sui-operator.js';

async function main() {
  const suiCtx = initSuiContext();
  const results = await evaluateSuiOpportunities(suiCtx);
  console.log(JSON.stringify(results, null, 2));
}

main().catch(console.error);
