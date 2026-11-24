import { initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi, getAddress } from 'viem';

const BASE_SPOKE_POOL = getAddress('0x09aea4b2242abc8bb4bb78d537a67a245a7bec64');
const USDC_ARB = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const USDC_BASE = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');

const BASE_SPOKE_POOL_ABI = parseAbi([
  'function fillV3Relay((address depositor, address recipient, address exclusiveRelayer, address inputToken, address outputToken, uint256 inputAmount, uint256 outputAmount, uint256 originChainId, uint32 depositId, uint32 fillDeadline, uint32 exclusivityDeadline, bytes message) relayData, uint256 repaymentChainId) external'
]);

async function main() {
  const baseCtx = await initBaseOperatorContext();
  const operator = baseCtx.account.address;
  const now = Math.floor(Date.now() / 1000);

  const mockRelayData = {
    depositor: operator,
    recipient: operator,
    exclusiveRelayer: operator,
    inputToken: USDC_ARB,
    outputToken: USDC_BASE,
    inputAmount: 150000n,
    outputAmount: 149000n,
    originChainId: 42161n,
    depositId: 999999999,
    fillDeadline: now + 7200,
    exclusivityDeadline: now + 1800,
    message: '0x' as `0x${string}`
  };

  try {
    const sim = await baseCtx.publicClient.simulateContract({
      address: BASE_SPOKE_POOL,
      abi: BASE_SPOKE_POOL_ABI,
      functionName: 'fillV3Relay',
      args: [mockRelayData, 8453n],
      account: baseCtx.account
    });
    console.log('✅ Base simulateContract passed:', sim);
  } catch (err: any) {
    console.log('Base simulateContract result:', err.shortMessage || err.message?.slice(0, 200));
  }
}

main().catch(console.error);
