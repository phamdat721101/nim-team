import { createPublicClient, http, formatUnits } from 'viem';
import { base } from 'viem/chains';
import { VaultNavScanner } from './lib/vault-nav-scanner.js';
import { CometAbsorptionRadar } from './lib/comet-absorption-radar.js';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });

async function main() {
  console.log('--- TESTING VAULT NAV SCANNER ---');
  const vScanner = new VaultNavScanner();
  const vOpps = await vScanner.scanBase(client);
  console.log(`Vault Opps detected: ${vOpps.length}`);
  for (const o of vOpps) {
    console.log(`  ${o.vaultName}: discount = +${o.discountBps.toFixed(2)} bps | Net = $${o.expectedNetUsd.toFixed(2)}`);
  }

  console.log('\n--- TESTING COMET ABSORPTION RADAR ---');
  const cRadar = new CometAbsorptionRadar();
  const cOpps = await cRadar.scanBase(client);
  console.log(`Comet Opps detected: ${cOpps.length}`);
  for (const o of cOpps) {
    console.log(`  Comet ${o.collateralSymbol}: reserves = ${o.collateralReserves} | Net = $${o.expectedNetUsd.toFixed(2)}`);
  }
}

main().catch(console.error);
