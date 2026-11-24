import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';
import { ARCADIA_BASE, FACTORY_ABI, LIQUIDATOR_ABI, ACCOUNT_ABI, KNOWN_ARCADIA_WHALES } from './lib/arcadia-liquidation-scanner.js';
import { initBaseOperatorContext } from './lib/live-config.js';

async function main() {
  const ctx = await initBaseOperatorContext();
  const client = ctx.publicClient;

  const total = await client.readContract({ address: ARCADIA_BASE.accountFactory, abi: FACTORY_ABI, functionName: 'allAccountsLength' });
  console.log('Total Arcadia accounts registered on Base:', total.toString());

  console.log('\n--- Scanning 50 Most Recent Arcadia Accounts for Instant Opportunities ---');
  const totalNum = Number(total);
  let insolventCount = 0;
  for (let i = totalNum - 1; i >= totalNum - 50; i--) {
    try {
      const addr = await client.readContract({ address: ARCADIA_BASE.accountFactory, abi: FACTORY_ABI, functionName: 'allAccounts', args: [BigInt(i)] });
      const [usedMargin, isLiq, isUnhealthy, info] = await Promise.all([
        client.readContract({ address: addr, abi: ACCOUNT_ABI, functionName: 'getUsedMargin' }).catch(() => 0n),
        client.readContract({ address: addr, abi: ACCOUNT_ABI, functionName: 'isAccountLiquidatable' }).catch(() => false),
        client.readContract({ address: addr, abi: ACCOUNT_ABI, functionName: 'isAccountUnhealthy' }).catch(() => false),
        client.readContract({ address: ARCADIA_BASE.liquidator, abi: LIQUIDATOR_ABI, functionName: 'auctionInformation', args: [addr] }).catch(() => null)
      ]);
      const debt = Number(usedMargin) / 1e6;
      const inAuction = info ? info[8] : false;
      if (debt > 10 || isLiq || inAuction) {
        console.log(`Account #${i} (${addr}): Debt=$${debt.toFixed(2)} | isLiquidatable=${isLiq} | inAuction=${inAuction}`);
      }
      if (isLiq || inAuction) insolventCount++;
    } catch {}
  }
  console.log(`Scan finished: ${insolventCount} active liquidations/auctions found in recent 50 accounts.`);
  for (const w of KNOWN_ARCADIA_WHALES) {
    const [liq, unhealthy, info, usedMargin, liqVal] = await Promise.all([
      client.readContract({ address: w.address, abi: ACCOUNT_ABI, functionName: 'isAccountLiquidatable' }).catch(() => false),
      client.readContract({ address: w.address, abi: ACCOUNT_ABI, functionName: 'isAccountUnhealthy' }).catch(() => false),
      client.readContract({ address: ARCADIA_BASE.liquidator, abi: LIQUIDATOR_ABI, functionName: 'auctionInformation', args: [w.address] }).catch(() => null),
      client.readContract({ address: w.address, abi: ACCOUNT_ABI, functionName: 'getUsedMargin' }).catch(() => 0n),
      client.readContract({ address: w.address, abi: ACCOUNT_ABI, functionName: 'getLiquidationValue' }).catch(() => 0n)
    ]);
    const inAuction = info ? info[8] : false;
    console.log(`Whale #${w.index} (${w.address}):`);
    console.log(`  Debt: $${Number(usedMargin) / 1e6} | LiqValue: $${Number(liqVal) / 1e6} | isLiquidatable: ${liq} | isUnhealthy: ${unhealthy} | inAuction: ${inAuction}`);
  }
}

main().catch(console.error);

