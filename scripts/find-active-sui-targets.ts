import { getPools, getLendingPositions } from '@naviprotocol/lending';
import { initSuiContext } from './lib/sui-operator.js';

async function main() {
  const pools = await getPools();
  const validPoolIds = new Set(pools.filter(p => p.liquidationFactor && parseFloat(p.liquidationFactor.ratio) > 0).map(p => p.id));
  console.log(`Active liquidatable pools (${validPoolIds.size}):`, Array.from(validPoolIds));

  // Check running Sui sentinel discovered borrowers or recent borrowers
  // Read scripts/logs/fast-sui-sentinel.log for all unique addresses
  const fs = await import('fs');
  const logContent = fs.readFileSync('logs/fast-sui-sentinel.log', 'utf8');
  const addrs = new Set<string>();
  const matches = logContent.matchAll(/0x[a-fA-F0-9]{64}/g);
  for (const m of matches) {
    addrs.add(m[0]);
  }
  console.log(`Checking ${addrs.size} discovered Sui borrowers for active pools...`);

  for (const addr of addrs) {
    try {
      const positions = await getLendingPositions(addr);
      let totalDebt = 0;
      let totalValidCollateral = 0;
      let hasZeroRatioCollateral = false;

      for (const p of positions) {
        const d = p[p.type];
        if (p.type === 'navi-lending-borrow') {
          totalDebt += parseFloat(d?.valueUSD || '0');
        } else if (p.type === 'navi-lending-supply') {
          if (validPoolIds.has(d?.pool?.id)) {
            totalValidCollateral += parseFloat(d?.valueUSD || '0');
          } else {
            hasZeroRatioCollateral = true;
          }
        }
      }

      if (totalDebt > 10 && totalValidCollateral > 10) {
        console.log(`Valid Candidate: ${addr} | Debt: $${totalDebt.toFixed(2)} | Valid Collateral: $${totalValidCollateral.toFixed(2)}`);
      }
    } catch {}
  }
}

main().catch(console.error);
