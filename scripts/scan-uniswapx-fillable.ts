/**
 * Dry-run UniswapX fillability scan (Base + Arbitrum). Simulates every open order against the
 * deployed UniswapXFlashFiller v2 and reports best route + expected profit. Never broadcasts.
 * Usage: cd scripts && npx tsx scan-uniswapx-fillable.ts [seconds=90]
 */
import { initBaseOperatorContext, initOperatorContext, loadLiveState } from './lib/live-config.js';
import { UniswapXFillerService } from './lib/uniswapx-filler-service.js';

async function main() {
  const seconds = Number(process.argv[2] || 90);
  const [base, arb] = await Promise.all([initBaseOperatorContext(), initOperatorContext()]);
  const s = loadLiveState();
  const svc = new UniswapXFillerService(
    s.uniswapXFlashFillerAddress as `0x${string}`,
    s.uniswapXFlashFillerArbAddress as `0x${string}`
  );
  svc.dryRun = true;

  let polled = 0;
  const seen = new Set<string>();
  const end = Date.now() + seconds * 1000;
  while (Date.now() < end) {
    for (const [chainId, ctx] of [[8453, base], [42161, arb]] as const) {
      const orders = await svc.pollOpenOrders(chainId);
      for (const o of orders) {
        polled++;
        seen.add(`${chainId}:${o.orderHash}`);
        await svc.processOrder({ ...o, chainId }, ctx.publicClient, ctx.walletClient, ctx.account, (m) => {
          if (m.includes('DRY-RUN') || m.includes('SIM REVERT')) console.log(m);
        });
      }
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  console.log(`SCAN DONE: ${seen.size} unique open orders seen over ${seconds}s (${polled} evaluations)`);
}
main().catch((e) => { console.error(e); process.exit(1); });
