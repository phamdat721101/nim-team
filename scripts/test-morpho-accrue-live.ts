import { createPublicClient, http, parseAbi, formatUnits, getAddress, keccak256, encodeAbiParameters, parseAbiParameters } from 'viem';
import { base } from 'viem/chains';
import { fetchScaledMorphoPositions } from './scaled-multi-protocol-liquidation-engine.js';
import { initBaseOperatorContext } from './lib/live-config.js';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;

const MORPHO_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function accrueInterest((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams) external',
  'function idToMarketParams(bytes32 id) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)'
]);
const ORACLE_ABI = parseAbi(['function price() view returns (uint256)']);

async function main() {
  const positions = await fetchScaledMorphoPositions();
  const yoUsd = positions.find(p => p.market.collateralAsset.symbol === 'yoUSD' && p.market.morphoBlue.chain.id === 8453);
  if (!yoUsd) return;

  const m = yoUsd.market;
  const marketParams = {
    loanToken: m.loanAsset.address as `0x${string}`,
    collateralToken: m.collateralAsset.address as `0x${string}`,
    oracle: m.oracle!.address as `0x${string}`,
    irm: (m.irmAddress || '0x46415998764C29aB2a25CbeA6254146D50D22687') as `0x${string}`,
    lltv: BigInt(m.lltv)
  };

  const marketId = keccak256(
    encodeAbiParameters(
      parseAbiParameters('address, address, address, address, uint256'),
      [
        marketParams.loanToken,
        marketParams.collateralToken,
        marketParams.oracle,
        marketParams.irm,
        marketParams.lltv
      ]
    )
  );

  const [pos, mkt, prc, block] = await Promise.all([
    client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'position', args: [marketId, yoUsd.user.address as `0x${string}`] }),
    client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'market', args: [marketId] }),
    client.readContract({ address: marketParams.oracle, abi: ORACLE_ABI, functionName: 'price' }),
    client.getBlock()
  ]);

  const lastUpdate = Number(mkt[4]);
  const currentTimestamp = Number(block.timestamp);
  const elapsedSecs = currentTimestamp - lastUpdate;

  const borrowShares = BigInt(pos[1]);
  const collateral = BigInt(pos[2]);
  const totalBorrowAssets = BigInt(mkt[2]);
  const totalBorrowShares = BigInt(mkt[3]);

  const debtAssets = (borrowShares * totalBorrowAssets) / totalBorrowShares;
  const maxBorrow = ((collateral * prc) / (10n ** 36n) * BigInt(m.lltv)) / (10n ** 18n);
  const hf = Number(maxBorrow) / Number(debtAssets);
  const marginBps = (hf - 1.0) * 10000;

  const IRM_ABI = parseAbi([
    'function borrowRateView((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee) market) view returns (uint256)'
  ]);

  let borrowRatePerSec = 0n;
  try {
    borrowRatePerSec = await client.readContract({
      address: marketParams.irm,
      abi: IRM_ABI,
      functionName: 'borrowRateView',
      args: [marketParams, mkt]
    });
  } catch {}

  const ratePerYear = (Number(borrowRatePerSec) / 1e18) * 365 * 86400;
  const unaccruedInterestAssets = totalBorrowAssets > 0n && borrowRatePerSec > 0n
    ? (totalBorrowAssets * borrowRatePerSec * BigInt(elapsedSecs)) / (10n ** 18n)
    : 0n;
  const prospectiveTotalBorrowAssets = totalBorrowAssets + unaccruedInterestAssets;
  const prospectiveDebtAssets = (borrowShares * prospectiveTotalBorrowAssets) / totalBorrowShares;
  const prospectiveHf = Number(maxBorrow) / Number(prospectiveDebtAssets);
  const prospectiveMarginBps = (prospectiveHf - 1.0) * 10000;

  console.log('=== yoUSD/USDC ACCRUAL TIMING AUDIT ===');
  console.log(`Last On-Chain Update:       ${lastUpdate} (${new Date(lastUpdate * 1000).toISOString()})`);
  console.log(`Current Block Time:         ${currentTimestamp} (${new Date(currentTimestamp * 1000).toISOString()})`);
  console.log(`Unaccrued Elapsed Time:     ${elapsedSecs} seconds (${(elapsedSecs / 60).toFixed(1)} minutes)`);
  console.log(`Stored Borrow Assets:       $${formatUnits(totalBorrowAssets, 6)} USDC`);
  console.log(`Borrow Rate (APR):          ${(ratePerYear * 100).toFixed(2)}%`);
  console.log(`Unaccrued Market Interest:  $${formatUnits(unaccruedInterestAssets, 6)} USDC`);
  console.log(`Stored User Debt:           $${formatUnits(debtAssets, 6)} USDC`);
  console.log(`Prospective User Debt:      $${formatUnits(prospectiveDebtAssets, 6)} USDC`);
  console.log(`Stored HF:                  ${hf.toFixed(6)} (Margin: ${marginBps.toFixed(4)} bps)`);
  console.log(`Prospective Accrued HF:     ${prospectiveHf.toFixed(6)} (Margin: ${prospectiveMarginBps.toFixed(4)} bps)`);
}

main().catch(console.error);
