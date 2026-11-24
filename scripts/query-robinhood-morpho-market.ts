import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

const MORPHO_ABI = parseAbi([
  'function idToMarketParams(bytes32 id) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)'
]);

async function main() {
  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  const marketId = '0xc845da65a020ddca5f132efa8fea79676d8edfdea504226a4c01e7a9e34cddd6';
  console.log('Querying MarketParams for Market:', marketId);

  try {
    const params = await client.readContract({
      address: ROBINHOOD_CONFIG.morphoBlue,
      abi: MORPHO_ABI,
      functionName: 'idToMarketParams',
      args: [marketId]
    });
    console.log('MarketParams:');
    console.log('  loanToken:       ', params[0]);
    console.log('  collateralToken: ', params[1]);
    console.log('  oracle:          ', params[2]);
    console.log('  irm:             ', params[3]);
    console.log('  lltv:            ', params[4].toString());

    const mState = await client.readContract({
      address: ROBINHOOD_CONFIG.morphoBlue,
      abi: MORPHO_ABI,
      functionName: 'market',
      args: [marketId]
    });
    console.log('Market State:');
    console.log('  totalSupplyAssets: ', formatUnits(mState[0], 6));
    console.log('  totalBorrowAssets: ', formatUnits(mState[2], 6));

    // Check borrower position 0x44abc1d6ccff2696d98890b92e2157af242179c2
    const pos = await client.readContract({
      address: ROBINHOOD_CONFIG.morphoBlue,
      abi: MORPHO_ABI,
      functionName: 'position',
      args: [marketId, '0x44abc1d6ccff2696d98890b92e2157af242179c2']
    });
    console.log('Borrower Position (0x44abc1...):');
    console.log('  collateral:   ', pos[2].toString());
    console.log('  borrowShares: ', pos[1].toString());
  } catch (e: any) {
    console.log('Error:', e.message);
  }
}

main().catch(console.error);
