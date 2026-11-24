import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const AERO_ROUTER = '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43';
const AERO_FACTORY = '0x420DD381b31aEf6683db6B902084cB0FFECe40Da';
const TOSHI = '0xAC1Bd2486aAf3B5C0fc3Fd868558b082a531B2B4';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';

const ROUTER_ABI = parseAbi([
  'function getAmountsOut(uint256 amountIn, (address from, address to, bool stable, address factory)[] routes) view returns (uint256[])'
]);

async function main() {
  const ctx = await initBaseOperatorContext();
  const toshiAmount = 2323894392825638334552206n; // 2.323M TOSHI
  
  const routes = [{
    from: TOSHI,
    to: USDC,
    stable: false,
    factory: AERO_FACTORY
  }];

  try {
    const amounts = await ctx.publicClient.readContract({
      address: AERO_ROUTER,
      abi: ROUTER_ABI,
      functionName: 'getAmountsOut',
      args: [toshiAmount, routes]
    });
    const usdcOut = amounts[1];
    console.log(`DEX Quote on Aerodrome for 2.323M TOSHI:`);
    console.log(`  USDC Output: ${usdcOut.toString()} ($${Number(usdcOut)/1e6} USD)`);
    console.log(`  Debt to Repay: 199361271 ($199.36 USD)`);
    console.log(`  Net DEX PnL:   $${(Number(usdcOut) - 199361271)/1e6} USD`);
  } catch (e: any) {
    console.log('Aerodrome quote error:', e.message);
  }
}

main().catch(console.error);
