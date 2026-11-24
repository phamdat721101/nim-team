import { keccak256, encodeAbiParameters, parseAbiParameters } from 'viem';
import { borrowerRegistry, MonitoredBorrower } from './lib/shadow-ledger.js';

interface RawMorphoPosition {
  healthFactor: number | null;
  user: { address: string };
  market: {
    marketId?: string;
    lltv: string;
    oracle?: { address: string } | null;
    irmAddress?: string | null;
    collateralAsset: { symbol: string; address: string; decimals: number };
    loanAsset: { symbol: string; address: string; decimals: number };
    morphoBlue: { chain: { id: number } };
  };
  state: {
    borrowAssets: string | null;
    borrowShares: string | null;
    borrowAssetsUsd: number | null;
    collateral: string | null;
    collateralUsd: number | null;
  };
}

export async function fetchMorphoPage(whereClause: string, skip = 0, first = 1000, orderBy = 'HealthFactor', orderDir = 'Asc'): Promise<RawMorphoPosition[]> {
  const query = `{
    marketPositions(
      first: ${first},
      skip: ${skip},
      where: ${whereClause},
      orderBy: ${orderBy},
      orderDirection: ${orderDir}
    ) {
      items {
        healthFactor
        user { address }
        market {
          marketId
          lltv
          oracle { address }
          irmAddress
          collateralAsset { symbol address decimals }
          loanAsset { symbol address decimals }
          morphoBlue { chain { id } }
        }
        state {
          borrowAssets
          borrowShares
          borrowAssetsUsd
          collateral
          collateralUsd
        }
      }
    }
  }`;

  try {
    const res = await fetch('https://blue-api.morpho.org/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const json = await res.json();
    return json.data?.marketPositions?.items || [];
  } catch (err: any) {
    console.warn(`[MORPHO API ERROR] ${err?.message || err}`);
    return [];
  }
}

export async function syncBorrowerRegistry(): Promise<{ totalIndexed: number; byChain: Record<string, number> }> {
  console.log('[BORROWER SYNC] Starting full borrower registry index across Robinhood, Base, Arbitrum...');
  const initialCount = borrowerRegistry.size();
  let rhCount = 0;
  let baseCount = 0;
  let arbCount = 0;

  // 1. Robinhood Chain 4663: Exhaustive sweep of all active collateral/borrow positions
  let skipRh = 0;
  while (true) {
    const items = await fetchMorphoPage(
      `{ chainId_in: [4663], collateral_gte: "1000000", borrowShares_gte: "1000000" }`,
      skipRh,
      200,
      'HealthFactor',
      'Asc'
    );
    if (items.length === 0) break;

    for (const p of items) {
      if (p.user?.address && p.market.collateralAsset?.address && p.market.loanAsset?.address) {
        const chainId = 4663;
        const chainName = 'robinhood';
        const defaultIrm = '0x2BD3d5965B26B51814AC95127B2b80dD6CcC0fa1';
        const oracleAddr = p.market.oracle?.address || '0x0000000000000000000000000000000000000000';

        const marketId = (p.market.marketId as `0x${string}`) || keccak256(
          encodeAbiParameters(
            parseAbiParameters('address, address, address, address, uint256'),
            [
              p.market.loanAsset.address as `0x${string}`,
              p.market.collateralAsset.address as `0x${string}`,
              oracleAddr as `0x${string}`,
              (p.market.irmAddress || defaultIrm) as `0x${string}`,
              BigInt(p.market.lltv)
            ]
          )
        );

        const key = `${chainId}:${p.market.collateralAsset.address}:${p.user.address}`.toLowerCase();
        borrowerRegistry.upsert({
          key,
          chainId,
          chainName,
          marketId,
          userAddress: p.user.address as `0x${string}`,
          loanToken: p.market.loanAsset.address as `0x${string}`,
          loanSymbol: p.market.loanAsset.symbol,
          loanDecimals: p.market.loanAsset.decimals,
          collateralToken: p.market.collateralAsset.address as `0x${string}`,
          collateralSymbol: p.market.collateralAsset.symbol,
          collateralDecimals: p.market.collateralAsset.decimals,
          oracleAddress: oracleAddr as `0x${string}`,
          irmAddress: (p.market.irmAddress || defaultIrm) as `0x${string}`,
          lltv: p.market.lltv,
          firstSeenAt: Date.now(),
          lastUpdatedHf: p.healthFactor || 1.0,
          lastDebtUsd: Number(p.state.borrowAssetsUsd || 0),
          lastCollateralUsd: Number(p.state.collateralUsd || 0),
          consecutiveInsolventBlocks: 0
        });
        rhCount++;
      }
    }

    skipRh += items.length;
    if (items.length < 200 || skipRh >= 1200) break;
  }

  // 2. Base Mainnet 8453: Deep sweep of near-threshold and retail targets (including full cbBTC/USDC census)
  let skipBase = 0;
  while (true) {
    const baseItems = await fetchMorphoPage(
      `{ chainId_in: [8453], borrowShares_gte: "1", healthFactor_lte: 1.25 }`,
      skipBase,
      1000,
      'HealthFactor',
      'Asc'
    );
    if (baseItems.length === 0) break;

    for (const p of baseItems) {
      if (p.user?.address && p.market.collateralAsset?.address && p.market.loanAsset?.address) {
        if (!p.state.borrowShares || p.state.borrowShares === '0') continue; // Skip repaid loans
        const debtUsd = Number(p.state.borrowAssetsUsd || 0);
        if (debtUsd < 50) continue; // Skip sub-$50 dust loans

        const chainId = 8453;
        const chainName = 'base';
        const defaultIrm = '0x46415998764C29aB2a25CbeA6254146D50D22687';
        const oracleAddr = p.market.oracle?.address || '0x0000000000000000000000000000000000000000';

        const marketId = (p.market.marketId as `0x${string}`) || keccak256(
          encodeAbiParameters(
            parseAbiParameters('address, address, address, address, uint256'),
            [
              p.market.loanAsset.address as `0x${string}`,
              p.market.collateralAsset.address as `0x${string}`,
              oracleAddr as `0x${string}`,
              (p.market.irmAddress || defaultIrm) as `0x${string}`,
              BigInt(p.market.lltv)
            ]
          )
        );

        const key = `${chainId}:${p.market.collateralAsset.address}:${p.user.address}`.toLowerCase();
        borrowerRegistry.upsert({
          key,
          chainId,
          chainName,
          marketId,
          userAddress: p.user.address as `0x${string}`,
          loanToken: p.market.loanAsset.address as `0x${string}`,
          loanSymbol: p.market.loanAsset.symbol,
          loanDecimals: p.market.loanAsset.decimals,
          collateralToken: p.market.collateralAsset.address as `0x${string}`,
          collateralSymbol: p.market.collateralAsset.symbol,
          collateralDecimals: p.market.collateralAsset.decimals,
          oracleAddress: oracleAddr as `0x${string}`,
          irmAddress: (p.market.irmAddress || defaultIrm) as `0x${string}`,
          lltv: p.market.lltv,
          firstSeenAt: Date.now(),
          lastUpdatedHf: p.healthFactor || 1.0,
          lastDebtUsd: Number(p.state.borrowAssetsUsd || 0),
          lastCollateralUsd: Number(p.state.collateralUsd || 0),
          consecutiveInsolventBlocks: 0
        });
        baseCount++;
      }
    }

    skipBase += baseItems.length;
    if (baseItems.length < 1000 || skipBase >= 8000) break;
  }

  // 3. Arbitrum One 42161: Deep sweep of near-threshold targets
  let skipArb = 0;
  while (true) {
    const arbItems = await fetchMorphoPage(
      `{ chainId_in: [42161], borrowShares_gte: "1", healthFactor_lte: 1.25 }`,
      skipArb,
      1000,
      'HealthFactor',
      'Asc'
    );
    if (arbItems.length === 0) break;

    for (const p of arbItems) {
      if (p.user?.address && p.market.collateralAsset?.address && p.market.loanAsset?.address) {
        if (!p.state.borrowShares || p.state.borrowShares === '0') continue; // Skip repaid loans
        const debtUsd = Number(p.state.borrowAssetsUsd || 0);
        if (debtUsd < 50) continue; // Skip sub-$50 dust loans

        const chainId = 42161;
        const chainName = 'arbitrum';
        const defaultIrm = '0x66F30587FB8D4206918deb78ecA7d5eBbafD06DA';
        const oracleAddr = p.market.oracle?.address || '0x0000000000000000000000000000000000000000';

        const marketId = (p.market.marketId as `0x${string}`) || keccak256(
          encodeAbiParameters(
            parseAbiParameters('address, address, address, address, uint256'),
            [
              p.market.loanAsset.address as `0x${string}`,
              p.market.collateralAsset.address as `0x${string}`,
              oracleAddr as `0x${string}`,
              (p.market.irmAddress || defaultIrm) as `0x${string}`,
              BigInt(p.market.lltv)
            ]
          )
        );

        const key = `${chainId}:${p.market.collateralAsset.address}:${p.user.address}`.toLowerCase();
        borrowerRegistry.upsert({
          key,
          chainId,
          chainName,
          marketId,
          userAddress: p.user.address as `0x${string}`,
          loanToken: p.market.loanAsset.address as `0x${string}`,
          loanSymbol: p.market.loanAsset.symbol,
          loanDecimals: p.market.loanAsset.decimals,
          collateralToken: p.market.collateralAsset.address as `0x${string}`,
          collateralSymbol: p.market.collateralAsset.symbol,
          collateralDecimals: p.market.collateralAsset.decimals,
          oracleAddress: oracleAddr as `0x${string}`,
          irmAddress: (p.market.irmAddress || defaultIrm) as `0x${string}`,
          lltv: p.market.lltv,
          firstSeenAt: Date.now(),
          lastUpdatedHf: p.healthFactor || 1.0,
          lastDebtUsd: Number(p.state.borrowAssetsUsd || 0),
          lastCollateralUsd: Number(p.state.collateralUsd || 0),
          consecutiveInsolventBlocks: 0
        });
        arbCount++;
      }
    }

    skipArb += arbItems.length;
    if (arbItems.length < 1000 || skipArb >= 5000) break;
  }

  // Force persist to disk
  borrowerRegistry.saveToDisk(true);
  const finalCount = borrowerRegistry.size();
  console.log(`[BORROWER SYNC COMPLETE] Registry expanded from ${initialCount} to ${finalCount} total borrowers!`);
  console.log(`  Robinhood: +${rhCount} | Base: +${baseCount} | Arbitrum: +${arbCount}`);

  return {
    totalIndexed: finalCount,
    byChain: {
      robinhood: borrowerRegistry.getByChain(4663).length,
      base: borrowerRegistry.getByChain(8453).length,
      arbitrum: borrowerRegistry.getByChain(42161).length
    }
  };
}

if (process.argv[1]?.endsWith('sync-all-borrower-registries.ts')) {
  syncBorrowerRegistry()
    .then(res => {
      console.log('Result:', JSON.stringify(res, null, 2));
      process.exit(0);
    })
    .catch(err => {
      console.error('Fatal sync error:', err);
      process.exit(1);
    });
}
