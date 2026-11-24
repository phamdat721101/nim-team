import { createPublicClient, http, parseAbi, formatUnits, getAddress } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({
  chain: base,
  transport: http('https://mainnet.base.org')
});

const MORPHO_BLUE = getAddress('0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb');

const MORPHO_ABI = parseAbi([
  'function position(bytes32 id, address user) external view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function idToMarketParams(bytes32 id) external view returns (address loanAsset, address collateralAsset, address oracle, address irm, uint256 lltv)',
  'function market(bytes32 id) external view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

const ORACLE_ABI = parseAbi([
  'function price() external view returns (uint256)'
]);

// Top 8 Whale Target Positions identified from global scan
const TARGETS = [
  { pair: 'wstETH/WETH', user: getAddress('0xD29ce5711c79Cd0B8679A8146603F2D99df77650'), marketId: '0x10c53e80a221f7596ecc1e61be67a92358cb6b46ba860c41da3fe3c8de849503', lltv: 860000000000000000n },
  { pair: 'wstETH/WETH', user: getAddress('0xC955bE1cFE587c67c83fdf08B99E7b5E3c6B283e'), marketId: '0x10c53e80a221f7596ecc1e61be67a92358cb6b46ba860c41da3fe3c8de849503', lltv: 860000000000000000n },
  { pair: 'wstETH/WETH', user: getAddress('0xC4C0fe91FeD6448378c3b169542aF5c777d168Ec'), marketId: '0x10c53e80a221f7596ecc1e61be67a92358cb6b46ba860c41da3fe3c8de849503', lltv: 860000000000000000n },
  { pair: 'cbETH/WETH',  user: getAddress('0xC42e88a536968d0B657b567b5D70081C49774C45'), marketId: '0x004dc5492d3080ff9f4b50c5aa44ff74ad699e1d8825c9b740523ec4b127ffea', lltv: 860000000000000000n },
  { pair: 'wstETH/WETH', user: getAddress('0x03a0Ea1A4B022425b0451C81134B384F93233FD1'), marketId: '0x10c53e80a221f7596ecc1e61be67a92358cb6b46ba860c41da3fe3c8de849503', lltv: 860000000000000000n },
  { pair: 'weETH/WETH',  user: getAddress('0x13B39794e7b45A822D68fE9E4a747976e1F31BBB'), marketId: '0xee92701e63a1fa44b360b37bc440eb514937ae1a6f8b655513ab4597b8307c08', lltv: 860000000000000000n },
  { pair: 'wstETH/WETH', user: getAddress('0xc8DF8A977DFF853e4c414614A70e281Beb4b39FD'), marketId: '0x10c53e80a221f7596ecc1e61be67a92358cb6b46ba860c41da3fe3c8de849503', lltv: 860000000000000000n },
  { pair: 'cbETH/WETH',  user: getAddress('0x0e28D5bA81615f7957754b2aFe2D7D0B76F14cFE'), marketId: '0x004dc5492d3080ff9f4b50c5aa44ff74ad699e1d8825c9b740523ec4b127ffea', lltv: 860000000000000000n }
];

async function main() {
  const blockNumber = await client.getBlockNumber();
  console.log(`Connected to Base Mainnet at Block #${blockNumber}`);
  console.log('Evaluating Top 8 Scaled Whales via Multicall (Total Bounties: >$240,000 USD)...\n');
  
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log('| Pair        | Borrower           | Collateral (ETH) | Borrow Debt (ETH) | Health Factor | Margin to Liq | Prospective Bounty |');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  
  for (const t of TARGETS) {
    try {
      const [pos, mParams, mState] = await Promise.all([
        client.readContract({
          address: MORPHO_BLUE,
          abi: MORPHO_ABI,
          functionName: 'position',
          args: [t.marketId as `0x${string}`, t.user]
        }),
        client.readContract({
          address: MORPHO_BLUE,
          abi: MORPHO_ABI,
          functionName: 'idToMarketParams',
          args: [t.marketId as `0x${string}`]
        }),
        client.readContract({
          address: MORPHO_BLUE,
          abi: MORPHO_ABI,
          functionName: 'market',
          args: [t.marketId as `0x${string}`]
        })
      ]);
      
      const oraclePrice = await client.readContract({
        address: mParams[2],
        abi: ORACLE_ABI,
        functionName: 'price'
      });
      
      const collateral = Number(formatUnits(pos[2], 18));
      const borrowShares = pos[1];
      const totalBorrowAssets = mState[2];
      const totalBorrowShares = mState[3];
      
      const debtAssets = totalBorrowShares > 0n 
        ? (borrowShares * totalBorrowAssets) / totalBorrowShares 
        : 0n;
      const debtEth = Number(formatUnits(debtAssets, 18));
      
      // Calculate HF: (collateral * oraclePrice * LLTV) / debt
      // Oracle price is in 1e36
      const collateralVal = (pos[2] * oraclePrice) / 10n**36n;
      const maxBorrow = (collateralVal * mParams[4]) / 10n**18n;
      const hf = debtAssets > 0n ? Number(maxBorrow) / Number(debtAssets) : 999;
      const marginBps = ((hf - 1.0) * 10000).toFixed(1);
      const prospectiveBountyUsd = debtEth * 2700 * 0.045; // 4.5% bounty at $2700 ETH
      
      const borrower = `${t.user.slice(0, 6)}...${t.user.slice(-4)}`;
      console.log(`| ${t.pair.padEnd(11)} | ${borrower.padEnd(18)} | ${collateral.toFixed(2).padStart(16)} | ${debtEth.toFixed(2).padStart(17)} | ${hf.toFixed(5).padStart(13)} | ${(marginBps + ' bps').padStart(13)} | +$${prospectiveBountyUsd.toLocaleString('en-US', {maximumFractionDigits: 0}).padStart(16)} |`);
    } catch (err: any) {
      console.log(`| ${t.pair.padEnd(11)} | Error reading: ${err.message}`);
    }
  }
  console.log('------------------------------------------------------------------------------------------------------------------------');
}

main();
