import { initSuiContext } from './lib/sui-operator.js';
import { Transaction } from '@mysten/sui/transactions';
import { getPool, updateOraclePricesPTB } from '@naviprotocol/lending';

async function main() {
  const ctx = initSuiContext();
  const user = '0x98c768d71204c0aefdf3e5dbed00f5ebf34198a0936662f1b8052a052ae9ec7f';

  console.log('[AUDIT] Target User:', user);
  // Inspect if pool 2 is deprecated and whether liquidations abort
  const poolUSDT = await getPool(2, { env: 'prod' });
  console.log('Pool 2 (wUSDT): isDeprecated =', poolUSDT.isDeprecated, 'ltv =', poolUSDT.ltvValue);
  const poolUSDC = await getPool(1, { env: 'prod' });
  console.log('Pool 1 (wUSDC): isDeprecated =', poolUSDC.isDeprecated, 'ltv =', poolUSDC.ltvValue);
}

main().catch(console.error);
