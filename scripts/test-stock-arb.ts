import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { evaluateRobinhoodV4EquityOpportunities } from './lib/robinhood-v4-arb-engine.js';

async function test() {
  const ctx = await initRobinhoodOperatorContext();
  console.log('Evaluating Robinhood v4 Equity Opportunities...');
  const opps = await evaluateRobinhoodV4EquityOpportunities(ctx.publicClient);
  console.log('Opportunities found:', opps.length);
  for (const o of opps) {
    console.log(o);
  }
}
test();
