import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { ROBINHOOD_CONFIG, ROBINHOOD_TOKENS } from './lib/robinhood-scanner.js';

const client = createPublicClient({
  transport: http(ROBINHOOD_CONFIG.rpcUrl)
});

// Let's inspect the Uniswap v4 PoolManager state for HIMS / USDG
const V4_POOL_MANAGER = ROBINHOOD_CONFIG.v4PoolManager;
const V4_STATE_QUOTER = ROBINHOOD_CONFIG.v4StateQuoter;

// In V4 State Quoter or PoolManager, let's see what methods exist
const ERC20_ABI = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)'
]);

async function main() {
  const block = await client.getBlockNumber();
  console.log(`Connected to Robinhood Chain at Block #${block}`);

  const [himsBal, usdgBal, himsDec, usdgDec] = await Promise.all([
    client.readContract({
      address: ROBINHOOD_TOKENS.HIMS,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [V4_POOL_MANAGER]
    }),
    client.readContract({
      address: ROBINHOOD_TOKENS.USDG,
      abi: ERC20_ABI,
      functionName: 'balanceOf',
      args: [V4_POOL_MANAGER]
    }),
    client.readContract({
      address: ROBINHOOD_TOKENS.HIMS,
      abi: ERC20_ABI,
      functionName: 'decimals'
    }),
    client.readContract({
      address: ROBINHOOD_TOKENS.USDG,
      abi: ERC20_ABI,
      functionName: 'decimals'
    })
  ]);

  const himsTokens = Number(formatUnits(himsBal, himsDec));
  const usdgTotal = Number(formatUnits(usdgBal, usdgDec));
  console.log(`HIMS in PoolManager: ${himsTokens.toLocaleString()} HIMS`);
  console.log(`Total USDG in PoolManager: $${usdgTotal.toLocaleString()} USDG`);
  
  // Real world reference price
  const realPremarketPrice = 18.92; // live pre-market price from search
  console.log(`\nReal-World Premarket HIMS Price: $${realPremarketPrice} USD`);
  console.log(`Estimated Notional Value of HIMS Reserve in Pool: $${(himsTokens * realPremarketPrice).toLocaleString('en-US', {maximumFractionDigits: 2})} USD`);
}

main().catch(console.error);
