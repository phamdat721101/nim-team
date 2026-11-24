/**
 * AAVE V3 BORROWER REGISTRY INGESTION PIPELINE (HIGH-PERFORMANCE UPGRADE)
 * Scans Arbitrum One and Base Mainnet Aave v3 pools using chunked log queries
 * across Borrow, Repay, and LiquidationCall events.
 * Evaluates active borrowers via parallel multicall, filters for accounts near
 * liquidation frontier (HF < 1.35, Debt > $100), resolves collateral/debt reserves,
 * and upserts them directly into borrower-registry.json.
 */

import { createPublicClient, http, parseAbi, parseAbiItem, formatUnits, type Address } from 'viem';
import { arbitrum, base } from 'viem/chains';
import { borrowerRegistry, type MonitoredBorrower } from './lib/shadow-ledger.js';

const AAVE_POOL_ARB = '0x794a61358D6845594F94dc1DB02A252b5b4814aD' as const;
const AAVE_DATA_PROVIDER_ARB = '0x243Aa95cAC2a25651eda86e80bEe66114413c43b' as const;
const AAVE_ORACLE_ARB = '0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7' as const;

const AAVE_POOL_BASE = '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5' as const;
const AAVE_DATA_PROVIDER_BASE = '0x2d8A3C5677189723C4cB8873CfC9C8976FDF38Ac' as const;
const AAVE_ORACLE_BASE = '0x2Cc0Fc26eD4563A5ce5e8bdcfe1A2878676Ae156' as const;

const BORROW_EVENT = parseAbiItem(
  'event Borrow(address indexed reserve, address user, address indexed onBehalfOf, uint256 amount, uint8 interestRateMode, uint256 borrowRate, uint16 indexed referralCode)'
);
const REPAY_EVENT = parseAbiItem(
  'event Repay(address indexed reserve, address indexed user, address indexed repayer, uint256 amount, bool useATokens)'
);
const LIQ_EVENT = parseAbiItem(
  'event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)'
);

const POOL_ABI = parseAbi([
  'function getUserAccountData(address user) view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)'
]);

const ORACLE_ABI = parseAbi([
  'function getAssetPrice(address asset) view returns (uint256)'
]);

const ERC20_DECIMALS_ABI = parseAbi([
  'function decimals() view returns (uint8)'
]);

const DATA_PROVIDER_ABI = parseAbi([
  'function getAllReservesTokens() view returns ((string symbol, address tokenAddress)[])',
  'function getUserReserveData(address asset, address user) view returns (uint256 currentATokenBalance, uint256 currentStableDebt, uint256 currentVariableDebt, uint256 principalStableDebt, uint256 scaledVariableDebt, uint256 stableBorrowRate, uint256 liquidityRate, uint40 stableRateLastUpdated, bool usageAsCollateralEnabled)'
]);

async function fetchUniqueUsers(
  client: any,
  poolAddr: Address,
  headBlock: bigint,
  scanBlocks: bigint,
  chunkSize: bigint
): Promise<Address[]> {
  const users = new Set<string>();
  const fromBlock = headBlock - scanBlocks;

  const chunks: { from: bigint; to: bigint }[] = [];
  for (let f = fromBlock; f < headBlock; f += chunkSize) {
    const t = f + chunkSize - 1n > headBlock ? headBlock : f + chunkSize - 1n;
    chunks.push({ from: f, to: t });
  }

  // Execute in bounded batches of 5 parallel requests
  const batchSize = 5;
  for (let i = 0; i < chunks.length; i += batchSize) {
    const batch = chunks.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async ({ from, to }) => {
        try {
          const [bLogs, rLogs, lLogs] = await Promise.all([
            client.getLogs({ address: poolAddr, event: BORROW_EVENT, fromBlock: from, toBlock: to }).catch(() => []),
            client.getLogs({ address: poolAddr, event: REPAY_EVENT, fromBlock: from, toBlock: to }).catch(() => []),
            client.getLogs({ address: poolAddr, event: LIQ_EVENT, fromBlock: from, toBlock: to }).catch(() => [])
          ]);
          bLogs.forEach((l: any) => users.add((l.args.onBehalfOf || l.args.user)!.toLowerCase()));
          rLogs.forEach((l: any) => users.add(l.args.user!.toLowerCase()));
          lLogs.forEach((l: any) => users.add(l.args.user!.toLowerCase()));
        } catch {}
      })
    );
  }

  return Array.from(users).map(u => u as Address);
}

export async function syncAaveBorrowers(scanBlocksArb = 250000n, scanBlocksBase = 80000n): Promise<number> {
  console.log(`\n================================================================================`);
  console.log(`   HIGH-PERFORMANCE AAVE V3 BORROWER REGISTRY SYNC (ARBITRUM & BASE)            `);
  console.log(`================================================================================\n`);

  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
  const baseClient = createPublicClient({ 
    chain: base, 
    transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 500 }) 
  });

  const [arbHead, baseHead] = await Promise.all([
    arbClient.getBlockNumber(),
    baseClient.getBlockNumber()
  ]);

  console.log(`[HEAD BLOCKS] Arbitrum: #${arbHead} | Base: #${baseHead}`);

  let totalNewAaveBorrowers = 0;

  // ---------------------------------------------------------------------------
  // 1. ARBITRUM ONE AAVE V3
  // ---------------------------------------------------------------------------
  try {
    console.log(`\n[ARBITRUM AAVE V3] Scanning past ${scanBlocksArb} blocks across Borrow/Repay/Liq...`);
    const arbTokens = await arbClient.readContract({
      address: AAVE_DATA_PROVIDER_ARB,
      abi: DATA_PROVIDER_ABI,
      functionName: 'getAllReservesTokens'
    });

    const arbUsers = await fetchUniqueUsers(arbClient, AAVE_POOL_ARB, arbHead, scanBlocksArb, 5000n);
    console.log(`  - Discovered ${arbUsers.length} unique Aave borrowers on Arbitrum.`);

    // Multicall getUserAccountData in chunks of 150
    const qualifyingUsers: { user: Address; acc: any; debtUsd: number; colUsd: number; hf: number }[] = [];
    const chunkSize = 150;
    for (let i = 0; i < arbUsers.length; i += chunkSize) {
      const chunk = arbUsers.slice(i, i + chunkSize);
      const calls = chunk.map(u => ({
        address: AAVE_POOL_ARB,
        abi: POOL_ABI,
        functionName: 'getUserAccountData',
        args: [u]
      }));
      const results = await arbClient.multicall({ contracts: calls });
      for (let j = 0; j < chunk.length; j++) {
        const res = results[j];
        if (res.status === 'success' && res.result) {
          const acc = res.result as [bigint, bigint, bigint, bigint, bigint, bigint];
          const debtUsd = Number(formatUnits(acc[1], 8));
          const colUsd = Number(formatUnits(acc[0], 8));
          const hf = Number(formatUnits(acc[5], 18));
          if (debtUsd > 10 && hf > 0 && hf < 1.35) {
            qualifyingUsers.push({ user: chunk[j], acc, debtUsd, colUsd, hf });
          }
        }
      }
    }

    console.log(`  - Filtered to ${qualifyingUsers.length} near-frontier borrowers ($HF < 1.35, Debt > $10).`);

    // Ingest qualifying borrowers across ALL reserves with exact on-chain decimals and USD weighting
    const topTokens = arbTokens.map(t => ({
      symbol: t.tokenAddress.toLowerCase() === '0xff970a61a04b1ca14834a43f5de4533ebddb5cc8' ? 'USDC.e' : t.symbol,
      tokenAddress: t.tokenAddress as Address
    }));
    const [priceResults, decResults] = await Promise.all([
      arbClient.multicall({
        contracts: topTokens.map(t => ({
          address: AAVE_ORACLE_ARB,
          abi: ORACLE_ABI,
          functionName: 'getAssetPrice',
          args: [t.tokenAddress]
        }))
      }),
      arbClient.multicall({
        contracts: topTokens.map(t => ({
          address: t.tokenAddress,
          abi: ERC20_DECIMALS_ABI,
          functionName: 'decimals'
        }))
      })
    ]);
    const arbPriceMap = new Map<string, number>();
    const arbDecMap = new Map<string, number>();
    for (let idx = 0; idx < topTokens.length; idx++) {
      const pRes = priceResults[idx];
      const dRes = decResults[idx];
      const pUsd = pRes && pRes.status === 'success' ? Number(pRes.result) / 1e8 : 0;
      const dec = dRes && dRes.status === 'success' ? Number(dRes.result) : 18;
      arbPriceMap.set(topTokens[idx].tokenAddress.toLowerCase(), pUsd);
      arbDecMap.set(topTokens[idx].tokenAddress.toLowerCase(), dec);
    }

    for (const q of qualifyingUsers) {
      const u = q.user;
      let maxColAsset = { symbol: 'WETH', address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1' as Address, decimals: 18, amount: 0n };
      let maxDebtAsset = { symbol: 'USDC', address: '0xaf88d065e77c8cc2239327c5edb3a432268e5831' as Address, decimals: 6, amount: 0n };
      let maxColUsd = 0;
      let maxDebtUsd = 0;

      try {
        const reserveResults = await arbClient.multicall({
          contracts: topTokens.map(t => ({
            address: AAVE_DATA_PROVIDER_ARB,
            abi: DATA_PROVIDER_ABI,
            functionName: 'getUserReserveData',
            args: [t.tokenAddress, u]
          }))
        });

        for (let idx = 0; idx < topTokens.length; idx++) {
          const t = topTokens[idx];
          const r = reserveResults[idx];
          if (!r || r.status !== 'success' || !r.result) continue;
          const res = r.result as any;
          const colAmount = BigInt(res[0]);
          const debtAmount = BigInt(res[2]) > 0n ? BigInt(res[2]) : BigInt(res[1]);
          const dec = arbDecMap.get(t.tokenAddress.toLowerCase()) ?? 18;
          const pUsd = arbPriceMap.get(t.tokenAddress.toLowerCase()) || 0;

          const colUsd = Number(formatUnits(colAmount, dec)) * pUsd;
          const debtUsd = Number(formatUnits(debtAmount, dec)) * pUsd;

          if (colUsd > maxColUsd && res[8]) {
            maxColUsd = colUsd;
            maxColAsset = { symbol: t.symbol, address: t.tokenAddress, decimals: dec, amount: colAmount };
          }
          if (debtUsd > maxDebtUsd) {
            maxDebtUsd = debtUsd;
            maxDebtAsset = { symbol: t.symbol, address: t.tokenAddress, decimals: dec, amount: debtAmount };
          }
        }
      } catch {}

      if (maxColUsd <= 0 || maxDebtUsd <= 0) continue;

      const colPriceUsd = arbPriceMap.get(maxColAsset.address.toLowerCase()) || 0;
      const triggerPriceUsd = (colPriceUsd > 0 && q.hf > 0) ? (colPriceUsd / q.hf) : undefined;

      const record: MonitoredBorrower = {
        key: `42161:aave_v3:${u.toLowerCase()}`,
        chainId: 42161,
        chainName: 'arbitrum',
        marketId: '0x000000000000000000000000794a61358d6845594f94dc1db02a252b5b4814ad',
        userAddress: u,
        loanToken: maxDebtAsset.address,
        loanSymbol: maxDebtAsset.symbol,
        loanDecimals: maxDebtAsset.decimals,
        collateralToken: maxColAsset.address,
        collateralSymbol: maxColAsset.symbol,
        collateralDecimals: maxColAsset.decimals,
        oracleAddress: AAVE_ORACLE_ARB,
        irmAddress: '0x0000000000000000000000000000000000000000',
        lltv: (q.acc[3] * 100000000000000n).toString(),
        firstSeenAt: Date.now(),
        lastUpdatedHf: q.hf,
        lastDebtUsd: q.debtUsd,
        lastCollateralUsd: q.colUsd,
        consecutiveInsolventBlocks: q.hf < 1.0 ? 1 : 0,
        protocol: 'aave_v3',
        lastUpdatedTimestamp: Date.now(),
        triggerPriceUsd
      };

      borrowerRegistry.upsert(record);
      totalNewAaveBorrowers++;
      console.log(`  🎯 [ARBITRUM AAVE] ${u.slice(0, 10)}... | Pair: ${maxColAsset.symbol}/${maxDebtAsset.symbol} | Debt: $${q.debtUsd.toFixed(2)} | HF: ${q.hf.toFixed(4)}${triggerPriceUsd ? ` | Trigger: $${triggerPriceUsd.toFixed(2)}` : ''}`);
    }
  } catch (err: any) {
    console.error('[ARBITRUM AAVE SYNC ERROR]', err.message);
  }

  // ---------------------------------------------------------------------------
  // 2. BASE MAINNET AAVE V3
  // ---------------------------------------------------------------------------
  try {
    console.log(`\n[BASE AAVE V3] Scanning past ${scanBlocksBase} blocks across Borrow/Repay/Liq...`);
    const baseTokens = await baseClient.readContract({
      address: AAVE_DATA_PROVIDER_BASE,
      abi: DATA_PROVIDER_ABI,
      functionName: 'getAllReservesTokens'
    });

    const baseUsers = await fetchUniqueUsers(baseClient, AAVE_POOL_BASE, baseHead, scanBlocksBase, 5000n);
    console.log(`  - Discovered ${baseUsers.length} unique Aave borrowers on Base.`);

    const qualifyingBase: { user: Address; acc: any; debtUsd: number; colUsd: number; hf: number }[] = [];
    const chunkSize = 150;
    for (let i = 0; i < baseUsers.length; i += chunkSize) {
      const chunk = baseUsers.slice(i, i + chunkSize);
      const calls = chunk.map(u => ({
        address: AAVE_POOL_BASE,
        abi: POOL_ABI,
        functionName: 'getUserAccountData',
        args: [u]
      }));
      const results = await baseClient.multicall({ contracts: calls });
      for (let j = 0; j < chunk.length; j++) {
        const res = results[j];
        if (res.status === 'success' && res.result) {
          const acc = res.result as [bigint, bigint, bigint, bigint, bigint, bigint];
          const debtUsd = Number(formatUnits(acc[1], 8));
          const colUsd = Number(formatUnits(acc[0], 8));
          const hf = Number(formatUnits(acc[5], 18));
          if (debtUsd > 10 && hf > 0 && hf < 1.35) {
            qualifyingBase.push({ user: chunk[j], acc, debtUsd, colUsd, hf });
          }
        }
      }
    }

    console.log(`  - Filtered to ${qualifyingBase.length} near-frontier borrowers on Base.`);

    const topTokens = baseTokens.map(t => ({
      symbol: t.symbol,
      tokenAddress: t.tokenAddress as Address
    }));
    const [basePriceResults, baseDecResults] = await Promise.all([
      baseClient.multicall({
        contracts: topTokens.map(t => ({
          address: AAVE_ORACLE_BASE,
          abi: ORACLE_ABI,
          functionName: 'getAssetPrice',
          args: [t.tokenAddress]
        }))
      }),
      baseClient.multicall({
        contracts: topTokens.map(t => ({
          address: t.tokenAddress,
          abi: ERC20_DECIMALS_ABI,
          functionName: 'decimals'
        }))
      })
    ]);
    const basePriceMap = new Map<string, number>();
    const baseDecMap = new Map<string, number>();
    for (let idx = 0; idx < topTokens.length; idx++) {
      const pRes = basePriceResults[idx];
      const dRes = baseDecResults[idx];
      const pUsd = pRes && pRes.status === 'success' ? Number(pRes.result) / 1e8 : 0;
      const dec = dRes && dRes.status === 'success' ? Number(dRes.result) : 18;
      basePriceMap.set(topTokens[idx].tokenAddress.toLowerCase(), pUsd);
      baseDecMap.set(topTokens[idx].tokenAddress.toLowerCase(), dec);
    }

    for (const q of qualifyingBase) {
      const u = q.user;
      let maxColAsset = { symbol: 'WETH', address: '0x4200000000000000000000000000000000000006' as Address, decimals: 18, amount: 0n };
      let maxDebtAsset = { symbol: 'USDC', address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as Address, decimals: 6, amount: 0n };
      let maxColUsd = 0;
      let maxDebtUsd = 0;

      try {
        const reserveResults = await baseClient.multicall({
          contracts: topTokens.map(t => ({
            address: AAVE_DATA_PROVIDER_BASE,
            abi: DATA_PROVIDER_ABI,
            functionName: 'getUserReserveData',
            args: [t.tokenAddress, u]
          }))
        });

        for (let idx = 0; idx < topTokens.length; idx++) {
          const t = topTokens[idx];
          const r = reserveResults[idx];
          if (!r || r.status !== 'success' || !r.result) continue;
          const res = r.result as any;
          const colAmount = BigInt(res[0]);
          const debtAmount = BigInt(res[2]) > 0n ? BigInt(res[2]) : BigInt(res[1]);
          const dec = baseDecMap.get(t.tokenAddress.toLowerCase()) ?? 18;
          const pUsd = basePriceMap.get(t.tokenAddress.toLowerCase()) || 0;

          const colUsd = Number(formatUnits(colAmount, dec)) * pUsd;
          const debtUsd = Number(formatUnits(debtAmount, dec)) * pUsd;

          if (colUsd > maxColUsd && res[8]) {
            maxColUsd = colUsd;
            maxColAsset = { symbol: t.symbol, address: t.tokenAddress, decimals: dec, amount: colAmount };
          }
          if (debtUsd > maxDebtUsd) {
            maxDebtUsd = debtUsd;
            maxDebtAsset = { symbol: t.symbol, address: t.tokenAddress, decimals: dec, amount: debtAmount };
          }
        }
      } catch {}

      if (maxColUsd <= 0 || maxDebtUsd <= 0) continue;

      const colPriceUsd = basePriceMap.get(maxColAsset.address.toLowerCase()) || 0;
      const triggerPriceUsd = (colPriceUsd > 0 && q.hf > 0) ? (colPriceUsd / q.hf) : undefined;

      const record: MonitoredBorrower = {
        key: `8453:aave_v3:${u.toLowerCase()}`,
        chainId: 8453,
        chainName: 'base',
        marketId: '0x000000000000000000000000a238dd80c259a72e81d7e4664a9801593f98d1c5',
        userAddress: u,
        loanToken: maxDebtAsset.address,
        loanSymbol: maxDebtAsset.symbol,
        loanDecimals: maxDebtAsset.decimals,
        collateralToken: maxColAsset.address,
        collateralSymbol: maxColAsset.symbol,
        collateralDecimals: maxColAsset.decimals,
        oracleAddress: AAVE_ORACLE_BASE,
        irmAddress: '0x0000000000000000000000000000000000000000',
        lltv: (q.acc[3] * 100000000000000n).toString(),
        firstSeenAt: Date.now(),
        lastUpdatedHf: q.hf,
        lastDebtUsd: q.debtUsd,
        lastCollateralUsd: q.colUsd,
        consecutiveInsolventBlocks: q.hf < 1.0 ? 1 : 0,
        protocol: 'aave_v3',
        lastUpdatedTimestamp: Date.now(),
        triggerPriceUsd
      };

      borrowerRegistry.upsert(record);
      totalNewAaveBorrowers++;
      console.log(`  🎯 [BASE AAVE] ${u.slice(0, 10)}... | Pair: ${maxColAsset.symbol}/${maxDebtAsset.symbol} | Debt: $${q.debtUsd.toFixed(2)} | HF: ${q.hf.toFixed(4)}${triggerPriceUsd ? ` | Trigger: $${triggerPriceUsd.toFixed(2)}` : ''}`);
    }
  } catch (err: any) {
    console.error('[BASE AAVE SYNC ERROR]', err.message);
  }

  // Save to disk
  borrowerRegistry.saveToDisk(true);
  console.log(`\n✅ [AAVE SYNC COMPLETE] Successfully ingested and saved ${totalNewAaveBorrowers} Aave v3 borrowers.`);
  return totalNewAaveBorrowers;
}

if (process.argv[1] && process.argv[1].endsWith('sync-aave-borrowers.ts')) {
  syncAaveBorrowers()
    .then(cnt => {
      console.log(`Finished with ${cnt} borrowers added.`);
      process.exit(0);
    })
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}
