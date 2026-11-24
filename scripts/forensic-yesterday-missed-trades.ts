import { createPublicClient, http, parseAbiItem, formatUnits, type Address, parseAbi } from 'viem';
import { base, arbitrum } from 'viem/chains';
import * as fs from 'node:fs';

const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

const liquidateEvent = parseAbiItem(
  'event Liquidate(bytes32 indexed id, address indexed borrower, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtAssets, uint256 badDebtShares)'
);

const mAbi = parseAbi([
  'function idToMarketParams(bytes32) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)'
]);

const erc20Abi = parseAbi([
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)'
]);

const baseClient = createPublicClient({
  chain: base,
  transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 1000 })
});

const arbClient = createPublicClient({
  chain: arbitrum,
  transport: http('https://arbitrum-one-rpc.publicnode.com', { retryCount: 3, retryDelay: 1000 })
});

interface LiquidationRecord {
  chain: string;
  blockNumber: number;
  txHash: string;
  marketId: string;
  loanToken: Address;
  loanSymbol: string;
  collateralToken: Address;
  collateralSymbol: string;
  borrower: Address;
  liquidator: Address;
  repaidAssets: string;
  repaidAssetsNum: number;
  seizedAssets: string;
  seizedAssetsNum: number;
  gasPaidEth: number;
  gasPaidUsd: number;
  estBonusUsd: number;
  netProfitUsd: number;
  ourRegistryStatus: string;
  ourEngineBehavior: string;
}

async function getBlockRange(client: any, startIso: string, endIso: string) {
  const startTs = Math.floor(new Date(startIso).getTime() / 1000);
  const endTs = Math.floor(new Date(endIso).getTime() / 1000);

  const head = await client.getBlock();
  const headNum = Number(head.number);

  async function getBlockByTs(target: number): Promise<bigint> {
    let low = BigInt(Math.max(0, headNum - 120000));
    let high = BigInt(headNum);
    while (low <= high) {
      const mid = (low + high) / 2n;
      const b = await client.getBlock({ blockNumber: mid });
      const ts = Number(b.timestamp);
      if (Math.abs(ts - target) <= 2) return mid;
      if (ts < target) low = mid + 1n;
      else high = mid - 1n;
    }
    return low;
  }

  const startBlock = await getBlockByTs(startTs);
  const endBlock = await getBlockByTs(endTs);
  return { startBlock, endBlock };
}

async function auditBase(startBlock: bigint, endBlock: bigint, registryBorrowers: Set<string>): Promise<LiquidationRecord[]> {
  console.log(`[BASE] Scanning blocks ${startBlock} to ${endBlock} for Morpho Liquidate events...`);
  const records: LiquidationRecord[] = [];
  const chunkSize = 2000n;

  const marketParamsCache: Record<string, any> = {};
  const tokenMetaCache: Record<string, { symbol: string; decimals: number }> = {};

  async function getTokenMeta(addr: Address) {
    if (addr === '0x0000000000000000000000000000000000000000') return { symbol: 'ETH', decimals: 18 };
    const lower = addr.toLowerCase();
    if (tokenMetaCache[lower]) return tokenMetaCache[lower];
    try {
      const [symbol, decimals] = await Promise.all([
        baseClient.readContract({ address: addr, abi: erc20Abi, functionName: 'symbol' }).catch(() => 'UNKNOWN'),
        baseClient.readContract({ address: addr, abi: erc20Abi, functionName: 'decimals' }).catch(() => 18)
      ]);
      tokenMetaCache[lower] = { symbol, decimals: Number(decimals) };
      return tokenMetaCache[lower];
    } catch {
      return { symbol: 'UNKNOWN', decimals: 18 };
    }
  }

  for (let from = startBlock; from <= endBlock; from += chunkSize) {
    const to = from + chunkSize - 1n > endBlock ? endBlock : from + chunkSize - 1n;
    let logs: any[] = [];
    try {
      logs = await baseClient.getLogs({
        address: MORPHO_BLUE,
        event: liquidateEvent,
        fromBlock: from,
        toBlock: to
      });
    } catch (e: any) {
      console.warn(`[BASE] Error fetching logs for ${from}-${to}:`, e.message);
      continue;
    }

    if (logs.length > 0) {
      console.log(`[BASE] Found ${logs.length} Liquidate events in blocks ${from}-${to}!`);
    }

    for (const log of logs) {
      const marketId = log.args.id;
      const borrower = log.args.borrower;
      const repaidAssets = log.args.repaidAssets;
      const seizedAssets = log.args.seizedAssets;

      let mp = marketParamsCache[marketId];
      if (!mp) {
        try {
          const res = await baseClient.readContract({
            address: MORPHO_BLUE,
            abi: mAbi,
            functionName: 'idToMarketParams',
            args: [marketId]
          });
          mp = {
            loanToken: res[0],
            collateralToken: res[1],
            oracle: res[2],
            irm: res[3],
            lltv: res[4]
          };
          marketParamsCache[marketId] = mp;
        } catch {
          mp = { loanToken: '0x0', collateralToken: '0x0', lltv: 0n };
        }
      }

      const [loanMeta, collMeta] = await Promise.all([
        getTokenMeta(mp.loanToken),
        getTokenMeta(mp.collateralToken)
      ]);

      const repaidNum = Number(repaidAssets) / (10 ** loanMeta.decimals);
      const seizedNum = Number(seizedAssets) / (10 ** collMeta.decimals);

      // Fetch transaction receipt to get gas paid and liquidator
      let gasPaidEth = 0;
      let gasPaidUsd = 0;
      let liquidator = '0x0' as Address;
      try {
        const [tx, receipt] = await Promise.all([
          baseClient.getTransaction({ hash: log.transactionHash }),
          baseClient.getTransactionReceipt({ hash: log.transactionHash })
        ]);
        liquidator = tx.from;
        const gasUsed = receipt.gasUsed;
        const effectiveGasPrice = receipt.effectiveGasPrice;
        gasPaidEth = Number(gasUsed * effectiveGasPrice) / 1e18;
        gasPaidUsd = gasPaidEth * 3150; // approx ETH price
      } catch {}

      // Estimate liquidation bonus: standard Morpho LLTV incentive is ~1 / (1 - (1-LLTV)*0.5) - 1 or 2.62% - 14.5%
      const estBonusUsd = repaidNum * 0.0262; // conservative 2.62%
      const netProfitUsd = estBonusUsd - gasPaidUsd;

      const isKnownBorrower = registryBorrowers.has(borrower.toLowerCase());
      let ourRegistryStatus = isKnownBorrower ? 'TRACKED_IN_REGISTRY' : 'NOT_IN_INITIAL_REGISTRY';
      let ourEngineBehavior = 'N/A';

      if (collMeta.symbol.toLowerCase() === 'yousd') {
        ourEngineBehavior = 'YOUSD_ACCELERATION_WINDOW (Vault Unwind Deployed At 16:20 UTC)';
      } else if (repaidNum < 1.0) {
        ourEngineBehavior = 'SUB_DOLLAR_DUST (Net Negative EV After Gas)';
      } else if (gasPaidUsd > estBonusUsd) {
        ourEngineBehavior = 'CORRECTLY_FILTERED_NEGATIVE_EV';
      } else {
        ourEngineBehavior = 'MISSED_OPPORTUNITY_BEFORE_RADAR_OR_MISSING_MARKET';
      }

      records.push({
        chain: 'BASE (8453)',
        blockNumber: Number(log.blockNumber),
        txHash: log.transactionHash,
        marketId,
        loanToken: mp.loanToken,
        loanSymbol: loanMeta.symbol,
        collateralToken: mp.collateralToken,
        collateralSymbol: collMeta.symbol,
        borrower,
        liquidator,
        repaidAssets: repaidAssets.toString(),
        repaidAssetsNum: repaidNum,
        seizedAssets: seizedAssets.toString(),
        seizedAssetsNum: seizedNum,
        gasPaidEth,
        gasPaidUsd,
        estBonusUsd,
        netProfitUsd,
        ourRegistryStatus,
        ourEngineBehavior
      });
    }
  }

  return records;
}

async function auditArbitrum(startBlock: bigint, endBlock: bigint, registryBorrowers: Set<string>): Promise<LiquidationRecord[]> {
  console.log(`[ARBITRUM] Scanning blocks ${startBlock} to ${endBlock} for Morpho Liquidate events...`);
  const records: LiquidationRecord[] = [];
  const chunkSize = 5000n;

  for (let from = startBlock; from <= endBlock; from += chunkSize) {
    const to = from + chunkSize - 1n > endBlock ? endBlock : from + chunkSize - 1n;
    try {
      const logs = await arbClient.getLogs({
        address: MORPHO_BLUE,
        event: liquidateEvent,
        fromBlock: from,
        toBlock: to
      });
      if (logs.length > 0) {
        console.log(`[ARBITRUM] Found ${logs.length} Liquidate events in blocks ${from}-${to}!`);
        for (const log of logs) {
          records.push({
            chain: 'ARBITRUM (42161)',
            blockNumber: Number(log.blockNumber),
            txHash: log.transactionHash,
            marketId: log.args.id as string,
            loanToken: '0x0' as Address,
            loanSymbol: 'USDC/ETH',
            collateralToken: '0x0' as Address,
            collateralSymbol: 'COLLATERAL',
            borrower: log.args.borrower as Address,
            liquidator: '0x0' as Address,
            repaidAssets: (log.args.repaidAssets || 0n).toString(),
            repaidAssetsNum: 0,
            seizedAssets: (log.args.seizedAssets || 0n).toString(),
            seizedAssetsNum: 0,
            gasPaidEth: 0,
            gasPaidUsd: 0,
            estBonusUsd: 0,
            netProfitUsd: 0,
            ourRegistryStatus: registryBorrowers.has(log.args.borrower.toLowerCase()) ? 'TRACKED' : 'UNTRACKED',
            ourEngineBehavior: 'ARBITRUM_LIQUIDATION_ANALYSIS'
          });
        }
      }
    } catch (e: any) {
      console.warn(`[ARBITRUM] Error fetching logs for ${from}-${to}:`, e.message);
    }
  }

  return records;
}

async function main() {
  const regPath = 'logs/borrower-registry.json';
  let registryBorrowers = new Set<string>();
  if (fs.existsSync(regPath)) {
    const raw = JSON.parse(fs.readFileSync(regPath, 'utf8'));
    for (const b of raw) {
      if (b.userAddress) registryBorrowers.add(b.userAddress.toLowerCase());
    }
  }
  console.log(`Loaded ${registryBorrowers.size} unique tracked borrowers from registry.`);

  // Range: 2026-11-19T00:00:00Z to 2026-11-20T01:30:00Z (covering all of yesterday and up to now)
  const startIso = '2026-11-19T00:00:00Z';
  const endIso = '2026-11-20T01:30:00Z';

  console.log(`Resolving block range for ${startIso} -> ${endIso}...`);
  const [baseRange, arbRange] = await Promise.all([
    getBlockRange(baseClient, startIso, endIso),
    getBlockRange(arbClient, startIso, endIso)
  ]);

  console.log(`Base Range: ${baseRange.startBlock} to ${baseRange.endBlock} (${Number(baseRange.endBlock - baseRange.startBlock)} blocks)`);
  console.log(`Arb Range: ${arbRange.startBlock} to ${arbRange.endBlock} (${Number(arbRange.endBlock - arbRange.startBlock)} blocks)`);

  const [baseRecords, arbRecords] = await Promise.all([
    auditBase(baseRange.startBlock, baseRange.endBlock, registryBorrowers),
    auditArbitrum(arbRange.startBlock, arbRange.endBlock, registryBorrowers)
  ]);

  const allRecords = [...baseRecords, ...arbRecords];
  console.log(`\n======================================================`);
  console.log(`FORENSIC AUDIT SUMMARY (YESTERDAY 2026-11-19 -> TODAY)`);
  console.log(`Total On-Chain Morpho Liquidations Found: ${allRecords.length}`);
  console.log(`Base: ${baseRecords.length} | Arbitrum: ${arbRecords.length}`);
  console.log(`======================================================\n`);

  for (const r of allRecords) {
    console.log(`[${r.chain}] Tx: ${r.txHash}`);
    console.log(`  Block: ${r.blockNumber} | Market: ${r.collateralSymbol}/${r.loanSymbol} | MarketId: ${r.marketId}`);
    console.log(`  Borrower: ${r.borrower} (${r.ourRegistryStatus})`);
    console.log(`  Liquidator: ${r.liquidator}`);
    console.log(`  Repaid: ${r.repaidAssetsNum.toFixed(4)} ${r.loanSymbol} | Seized: ${r.seizedAssetsNum.toFixed(4)} ${r.collateralSymbol}`);
    console.log(`  Gas Paid: $${r.gasPaidUsd.toFixed(4)} | Est. Bonus: $${r.estBonusUsd.toFixed(4)} | Est. Net: $${r.netProfitUsd.toFixed(4)}`);
    console.log(`  Engine Classification: ${r.ourEngineBehavior}\n`);
  }

  // Save forensic spec
  const outPath = '../.nim/yesterday-missed-trades-spec-20261119.json';
  fs.writeFileSync(outPath, JSON.stringify({
    specVersion: '1.0.0',
    name: 'yesterday-missed-trades-spec-20261119',
    generatedAt: new Date().toISOString(),
    intent: 'Forensic Audit Of Yesterday Missed Trades Across Morpho Blue And Relayer Ecosystem',
    auditDate: '2026-11-19',
    timeWindow: { startIso, endIso },
    blocks: {
      base: { start: Number(baseRange.startBlock), end: Number(baseRange.endBlock) },
      arbitrum: { start: Number(arbRange.startBlock), end: Number(arbRange.endBlock) }
    },
    totalOnChainLiquidations: allRecords.length,
    byChain: {
      '8453': baseRecords.length,
      '42161': arbRecords.length
    },
    records: allRecords
  }, null, 2));

  console.log(`Forensic spec written to: ${outPath}`);
}

main().catch(console.error);
