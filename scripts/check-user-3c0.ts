import { getHealthFactor, getLendingPositions } from '@naviprotocol/lending';
import { initSuiContext } from './lib/sui-operator.js';

async function main() {
  const ctx = initSuiContext();
  const res = await ctx.client.listEvents({
    filter: {
      eventType: '0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::LiquidationEvent'
    },
    limit: 50,
    order: 'descending'
  });
  console.log('Total events fetched:', res.events.length);
  for (const e of res.events) {
    const u = e.json?.user as string;
    if (u) {
      const hf = await getHealthFactor(u);
      if (hf > 0.5 && hf < 1.1) {
        const pos = await getLendingPositions(u);
        let debt = 0;
        let coll = 0;
        for (const p of pos) {
          const val = Number(p[p.type]?.valueUSD || 0);
          if (p.type.includes('borrow')) debt += val;
          if (p.type.includes('supply')) coll += val;
        }
        console.log(`Candidate: ${u} | HF: ${hf} | Debt: $${debt.toFixed(2)} | Coll: $${coll.toFixed(2)}`);
      }
    }
  }
}

main().catch(console.error);
