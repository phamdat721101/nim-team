import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const MORPHO_BLUE_ROBINHOOD = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';

const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) external view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) external view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

const ORACLE_ABI = parseAbi([
  'function price() external view returns (uint256)'
]);

const MORPHO_LIQUIDATE_ABI = parseAbi([
  'struct MarketParams { address loanToken; address collateralToken; address oracle; address irm; uint256 lltv; }',
  'function liquidate(MarketParams memory marketParams, address borrower, uint256 seizedAssets, uint256 repaidShares, bytes calldata data) external returns (uint256, uint256)'
]);

async function main() {
  const ctx = await initRobinhoodOperatorContext();
  const marketId = '0x508b47fb12dbb8747644d4436aae65489b5f2819936adefc8a591323f64a5b01';
  const user = '0x12Bed481414A0afF7a6f51f8104E584fFfCB8772';
  const oracleAddr = '0x05dd0593082aEA1f5fBbE560D0a6a4D52451e980';
  const lltv = 625000000000000000n; // 62.5%

  console.log('Inspecting Robinhood COIN/USDG Target...');
  const [oraclePrice, pos, mState] = await Promise.all([
    ctx.publicClient.readContract({
      address: oracleAddr,
      abi: ORACLE_ABI,
      functionName: 'price'
    }),
    ctx.publicClient.readContract({
      address: MORPHO_BLUE_ROBINHOOD,
      abi: MORPHO_READ_ABI,
      functionName: 'position',
      args: [marketId as `0x${string}`, user as `0x${string}`]
    }),
    ctx.publicClient.readContract({
      address: MORPHO_BLUE_ROBINHOOD,
      abi: MORPHO_READ_ABI,
      functionName: 'market',
      args: [marketId as `0x${string}`]
    })
  ]);

  console.log('Oracle price (raw):', oraclePrice.toString());
  console.log('Position: supplyShares:', pos[0].toString(), 'borrowShares:', pos[1].toString(), 'collateral:', pos[2].toString());
  console.log('Market state: totalBorrowAssets:', mState[2].toString(), 'totalBorrowShares:', mState[3].toString());

  const borrowShares = pos[1];
  const collateral = pos[2];
  const totalBorrowAssets = mState[2];
  const totalBorrowShares = mState[3];

  let debtAssets = 0n;
  if (totalBorrowShares > 0n) {
    debtAssets = (borrowShares * totalBorrowAssets) / totalBorrowShares;
  }
  console.log('Borrow shares:', borrowShares.toString(), 'Debt assets (USDG, 6 dec):', debtAssets.toString(), `($${Number(debtAssets)/1e6})`);
  console.log('Collateral (COIN, 18 dec):', collateral.toString(), `(${Number(collateral)/1e18} COIN)`);

  // In Morpho Blue:
  // maxBorrow = collateral * price * lltv / 1e36
  // HF = maxBorrow / debtAssets (with proper 1e36 scaling)
  // Let's compute exact maxBorrow:
  // price is 1e36 scale: price = quoteToken / baseToken * 1e36 * 10^(baseDecimals - quoteDecimals)
  // For collateral COIN (18 dec) and loan USDG (6 dec):
  // collateralPrice = price / 10^(36 + 6 - 18) = price / 10^24 ?
  // Actually Morpho math:
  // collateralQuota = (collateral * price) / 1e36
  // maxBorrow = (collateralQuota * lltv) / 1e18
  // Since collateralQuota is in loanToken decimals, maxBorrow is in loanToken decimals!
  const collateralQuota = (collateral * oraclePrice) / (10n ** 36n);
  const maxBorrow = (collateralQuota * lltv) / (10n ** 18n);

  console.log('collateralQuota (loanToken units):', collateralQuota.toString());
  console.log('maxBorrow (loanToken units):', maxBorrow.toString());
  console.log('debtAssets (loanToken units):', debtAssets.toString());

  const hf = Number(maxBorrow) / Number(debtAssets);
  console.log('Computed Exact HF:', hf);
  console.log('Is Liquidatable (debt > maxBorrow)?', debtAssets > maxBorrow);

  // Now simulate liquidation!
  const marketParams = {
    loanToken: '0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168' as `0x${string}`,
    collateralToken: '0x6330D8C3178a418788dF01a47479c0ce7CCF450b' as `0x${string}`,
    oracle: oracleAddr as `0x${string}`,
    irm: '0x2BD3d5965B26B51814AC95127B2b80dD6CcC0fa1' as `0x${string}`,
    lltv
  };

  try {
    console.log('\nTesting simulation with zero repaidShares (quote)...');
    const sim = await ctx.publicClient.simulateContract({
      address: MORPHO_BLUE_ROBINHOOD,
      abi: MORPHO_LIQUIDATE_ABI,
      functionName: 'liquidate',
      args: [marketParams, user as `0x${string}`, 0n, debtAssets, '0x'],
      account: ctx.account
    });
    console.log('Sim result:', sim.result);
  } catch (e: any) {
    console.log('Simulation failed with error:');
    console.log(e.shortMessage || e.message);
  }
}

main().catch(console.error);
