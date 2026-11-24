import fs from 'fs';
import { createPublicClient, http, parseAbi, getAddress } from 'viem';
import { arbitrum, base } from 'viem/chains';

async function main() {
  const regPath = 'logs/borrower-registry.json';
  if (!fs.existsSync(regPath)) {
    console.log('No borrower-registry.json found.');
    return;
  }

  const raw = fs.readFileSync(regPath, 'utf8');
  const all: any[] = JSON.parse(raw);
  console.log(`Initial borrower registry entries: ${all.length}`);

  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

  const aavePoolBase = getAddress('0xA238Dd80C259a72e81d7e4664a9801593F98d1c5');
  const aavePoolArb = getAddress('0x794a61358D6845594F94dc1DB02A252b5b4814aD');
  const poolAbi = parseAbi([
    'function getUserAccountData(address user) view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)'
  ]);

  // Denylisted tokens (including frozen LUSD on Arbitrum)
  const ZOMBIE_DENYLIST = new Set([
    'KTA', 'TOSHI', 'wbCOIN', 'COPS', 'thBILL', 'WXRWA1',
    'RLP', 'USR', 'PT-USR', 'PT-USR-25SEP2025', 'mBASIS',
    'CASHCAT', 'DELTA', 'AI', 'spUSDG', 'syrupUSDG', 'mGLO', 'sbUSDG', 'LUSD'
  ]);

  let purgedCount = 0;
  const kept: any[] = [];

  // 1. Filter out denylisted tokens & dust
  for (const b of all) {
    const col = (b.collateralSymbol || '').toUpperCase();
    const loan = (b.loanSymbol || '').toUpperCase();
    if (ZOMBIE_DENYLIST.has(col) || ZOMBIE_DENYLIST.has(loan)) {
      purgedCount++;
      continue;
    }
    if (b.lastDebtUsd && b.lastDebtUsd < 1.0) {
      purgedCount++;
      continue;
    }
    kept.push(b);
  }

  console.log(`After initial denylist & dust filter: kept ${kept.length}, purged ${purgedCount}`);

  // 2. Multicall check for Aave borrowers to remove closed positions ($0 debt)
  const aaveEntries = kept.filter(b => b.protocol === 'aave_v3');
  console.log(`Checking ${aaveEntries.length} Aave v3 borrowers on-chain...`);

  const deadAaveKeys = new Set<string>();
  const chunkSize = 50;

  for (let i = 0; i < aaveEntries.length; i += chunkSize) {
    const chunk = aaveEntries.slice(i, i + chunkSize);
    const isArb = chunk[0].chainId === 42161;
    const client = isArb ? arbClient : baseClient;
    const pool = isArb ? aavePoolArb : aavePoolBase;

    try {
      const calls = chunk.map(b => ({
        address: pool,
        abi: poolAbi,
        functionName: 'getUserAccountData',
        args: [getAddress(b.userAddress)]
      }));
      const results = await client.multicall({ contracts: calls });
      for (let j = 0; j < chunk.length; j++) {
        const r = results[j];
        if (r.status === 'success' && r.result) {
          const res = r.result as any;
          const debtUsd = Number(res[1]) / 1e8;
          const hf = Number(res[5]) / 1e18;
          if (debtUsd < 1.0) {
            deadAaveKeys.add(chunk[j].key.toLowerCase());
          } else {
            // Update real on-chain debt & HF
            chunk[j].lastDebtUsd = debtUsd;
            chunk[j].lastUpdatedHf = hf;
          }
        }
      }
    } catch (e: any) {
      console.warn(`multicall chunk error: ${e.message?.slice(0, 50)}`);
    }
  }

  console.log(`Identified ${deadAaveKeys.size} closed Aave accounts with $0 debt.`);

  const finalKept = kept.filter(b => !deadAaveKeys.has(b.key.toLowerCase()));
  console.log(`Final active borrower registry size: ${finalKept.length} (total purged: ${all.length - finalKept.length})`);

  fs.writeFileSync(regPath, JSON.stringify(finalKept, null, 2), 'utf8');
  console.log('Successfully saved purged registry to logs/borrower-registry.json.');
}

main().catch(console.error);
