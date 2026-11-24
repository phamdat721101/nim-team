import { createPublicClient, http, parseAbi, formatUnits, getAddress } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;

const MORPHO_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function idToMarketParams(bytes32 id) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)'
]);

const IRM_ABI = parseAbi([
  'function borrowRateView((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee) market) view returns (uint256)'
]);

async function checkAccrual() {
  const yoUsdMarket = '0x99249de21568297b4ec94b9cae432c63efcce32d20739c366fffa18260bf1525' as `0x${string}`;
  const yoUsdUser = getAddress('0x108b85347B0901A8A2dE169c9ff4c2954a7f05E2');

  const [pos, mkt, params, block] = await Promise.all([
    client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'position', args: [yoUsdMarket, yoUsdUser] }),
    client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'market', args: [yoUsdMarket] }),
    client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'idToMarketParams', args: [yoUsdMarket] }),
    client.getBlock()
  ]);

  const lastUpdate = Number(mkt[4]);
  const currentTimestamp = Number(block.timestamp);
  const elapsedSecs = currentTimestamp - lastUpdate;

  console.log('=== BASE MORPHO yoUSD/USDC ACCRUAL AUDIT ===');
  console.log(`Last Update Timestamp: ${lastUpdate} (${new Date(lastUpdate * 1000).toISOString()})`);
  console.log(`Current Block Time:     ${currentTimestamp} (${new Date(currentTimestamp * 1000).toISOString()})`);
  console.log(`Elapsed Seconds:        ${elapsedSecs}s (${(elapsedSecs / 60).toFixed(1)} mins)`);
  console.log(`Total Borrow Assets:    ${formatUnits(BigInt(mkt[2]), 6)} USDC`);
  console.log(`Borrower Collateral:    ${formatUnits(BigInt(pos[2]), 18)} yoUSD`);
  console.log(`Borrower Borrow Shares: ${pos[1].toString()}`);
  console.log(`Market IRM Address:     ${params[3]}`);
  console.log(`Market LLTV:            ${formatUnits(params[4], 16)}%`);

  // Let's query the IRM borrow rate
  try {
    const borrowRate = await client.readContract({
      address: params[3],
      abi: IRM_ABI,
      functionName: 'borrowRateView',
      args: [
        {
          loanToken: params[0],
          collateralToken: params[1],
          oracle: params[2],
          irm: params[3],
          lltv: params[4]
        },
        {
          totalSupplyAssets: mkt[0],
          totalSupplyShares: mkt[1],
          totalBorrowAssets: mkt[2],
          totalBorrowShares: mkt[3],
          lastUpdate: mkt[4],
          fee: mkt[5]
        }
      ]
    });
    const ratePerSec = Number(borrowRate) / 1e18;
    const apy = (Math.pow(1 + ratePerSec, 31536000) - 1) * 100;
    console.log(`Current Borrow APY:     ${apy.toFixed(2)}% (${borrowRate.toString()} wei/sec)`);

    // Calculate accrued debt since last update
    const interestFactor = 1 + (ratePerSec * elapsedSecs);
    const unaccruedBorrowAssets = Number(formatUnits(BigInt(mkt[2]), 6)) * interestFactor;
    console.log(`Projected Total Borrow Assets (with unaccrued interest): $${unaccruedBorrowAssets.toFixed(4)} USDC`);
  } catch (err: any) {
    console.log(`Could not query IRM: ${err.message}`);
  }
}

checkAccrual().catch(console.error);
