import { initSuiContext } from './lib/sui-operator.js';
import { getHealthFactor, getLendingPositions } from '@naviprotocol/lending';

async function main() {
  const ctx = initSuiContext();
  console.log('Querying live BorrowEvents on NAVI Protocol...');

  const res: any = await ctx.client.listEvents({
    filter: {
      eventType: '0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::BorrowEvent'
    },
    limit: 50,
    order: 'descending'
  });

  const rawEvents = res.data || res.events || [];
  const users = Array.from(new Set(rawEvents.map((e: any) => e.parsedJson?.user || e.json?.user || e.sender).filter(Boolean))) as string[];
  console.log(`Discovered ${users.length} active unique borrowers from ${rawEvents.length} BorrowEvents.`);

  const targets = [];
  for (const u of users.slice(0, 15)) {
    try {
      const hf = await getHealthFactor(u);
      if (hf > 0 && hf < 10) {
        const pos = await getLendingPositions(u);
        let debtUsd = 0;
        let colUsd = 0;
        for (const p of pos) {
          const val = Number(p[p.type]?.valueUSD || 0);
          if (p.type.includes('borrow')) debtUsd += val;
          else if (p.type.includes('supply')) colUsd += val;
        }
        targets.push({ user: u, hf, debtUsd: Math.round(debtUsd), colUsd: Math.round(colUsd) });
      }
    } catch {}
  }

  targets.sort((a, b) => a.hf - b.hf);
  console.log('\n--- LIVE SUI BORROWER DISCOVERY RESULTS ---');
  for (const t of targets) {
    const tier = t.debtUsd >= 200 && t.debtUsd <= 2500 ? '🎯 MID-TIER (OUR SWEET SPOT)' : (t.debtUsd > 2500 ? '🐋 WHALE' : '🐟 RETAIL');
    console.log(`[${tier}] User: ${t.user.slice(0, 14)}... | HF: ${t.hf.toFixed(4)} | Debt: $${t.debtUsd.toLocaleString()} | Col: $${t.colUsd.toLocaleString()}`);
  }
}

main().catch(console.error);
