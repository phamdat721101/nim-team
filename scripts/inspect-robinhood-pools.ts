import { createPublicClient, http, parseAbi } from 'viem';

const ROBINHOOD_RPC = 'https://rpc.testnet.chain.robinhood.com';
const client = createPublicClient({
  transport: http(ROBINHOOD_RPC)
});

// Let's inspect the Uniswap v4 StateView and Morpho Blue flash facility
const MORPHO_ROBINHOOD = '0x8a924A22F3ee93c833c84799014168058Ac348eC';
const USDG_TOKEN = '0xa49F90a072fa6daD1100f91CbeC9BE65961d6836';

const MORPHO_ABI = parseAbi([
  'function idToMarketParams(bytes32) external view returns (address loanAsset, address collateralAsset, address oracle, address irm, uint256 lltv)',
  'function market(bytes32) external view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

const ERC20_ABI = parseAbi([
  'function balanceOf(address) external view returns (uint256)',
  'function decimals() external view returns (uint8)',
  'function symbol() external view returns (string)'
]);

async function main() {
  const block = await client.getBlockNumber();
  console.log(`Connected to Robinhood Chain (ID: 4663) at Block #${block}`);
  
  const usdgBalance = await client.readContract({
    address: USDG_TOKEN,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [MORPHO_ROBINHOOD]
  });
  
  const usdgDecimals = await client.readContract({
    address: USDG_TOKEN,
    abi: ERC20_ABI,
    functionName: 'decimals'
  });
  
  const flashLiquidity = Number(usdgBalance) / (10 ** usdgDecimals);
  console.log(`Morpho Blue Uncollateralized 0%-Fee Flash Facility: $${flashLiquidity.toLocaleString('en-US', {maximumFractionDigits: 2})} USDG`);
  
  // Calculate arbitrage profitability curves
  console.log('\nFlash Leverage Capital Multiplier Matrix (At 0 bps Flash Borrow Fee):');
  console.log('--------------------------------------------------------------------------------------------------');
  console.log('| Borrow Size ($ USDG) | 10 bps Spread Profit | 25 bps Spread Profit | 50 bps Spread Profit | 100 bps Spread Profit |');
  console.log('--------------------------------------------------------------------------------------------------');
  
  const sizes = [10000, 50000, 100000, 250000, 500000, 1000000, 2500000, 5000000];
  sizes.forEach(size => {
    const p10 = size * 0.0010;
    const p25 = size * 0.0025;
    const p50 = size * 0.0050;
    const p100 = size * 0.0100;
    console.log(`| $${size.toLocaleString('en-US').padStart(18)} | $${p10.toFixed(0).padStart(18)} | $${p25.toFixed(0).padStart(18)} | $${p50.toFixed(0).padStart(18)} | $${p100.toFixed(0).padStart(19)} |`);
  });
  console.log('--------------------------------------------------------------------------------------------------');
}

main();
