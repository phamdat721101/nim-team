import { parseAbi, parseUnits, formatUnits, formatEther, type Address } from 'viem';
import { initBaseOperatorContext } from './lib/live-config.js';

const WETH_BASE: Address = '0x4200000000000000000000000000000000000006';
const USDC_BASE: Address = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const UNISWAP_ROUTER: Address = '0x2626664c2603336E57B271c5C0b26F421741e481';
const ACROSS_SPOKE_POOL_BASE: Address = '0x09aea4b2242abc8bb4bb78d537a67a245a7bec64';

const WETH_ABI = parseAbi([
  'function deposit() external payable',
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function balanceOf(address account) external view returns (uint256)'
]);

const ERC20_ABI = parseAbi([
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function balanceOf(address account) external view returns (uint256)'
]);

const ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96) params) external payable returns (uint256 amountOut)'
]);

async function main() {
  console.log('================================================================================');
  console.log('   SEEDING $1.00 USDC ON BASE FOR MORNING RELAYER FULFILLMENT                   ');
  console.log('================================================================================\n');

  const ctx = await initBaseOperatorContext();
  const operator = ctx.account.address;
  console.log(`Operator Address: ${operator}`);

  const ethBal = await ctx.publicClient.getBalance({ address: operator });
  console.log(`Current Base ETH Balance: ${formatEther(ethBal)} ETH`);

  const amountToWrap = parseUnits('0.0006', 18); // ~$1.06 USD
  if (ethBal < amountToWrap + parseUnits('0.0005', 18)) {
    throw new Error('Insufficient ETH on Base for wrapping and gas.');
  }

  // 1. Wrap 0.0006 ETH to WETH
  console.log(`\n[STEP 1] Wrapping ${formatEther(amountToWrap)} ETH to WETH...`);
  const wrapSim = await ctx.publicClient.simulateContract({
    address: WETH_BASE,
    abi: WETH_ABI,
    functionName: 'deposit',
    value: amountToWrap,
    account: ctx.account
  });

  const wrapTx = await ctx.walletClient.writeContract({
    address: WETH_BASE,
    abi: WETH_ABI,
    functionName: 'deposit',
    value: amountToWrap
  });
  console.log(`  -> Wrap Tx Broadcasted: ${wrapTx}`);
  const wrapReceipt = await ctx.publicClient.waitForTransactionReceipt({ hash: wrapTx });
  console.log(`  ✅ WETH Wrapped (Block #${wrapReceipt.blockNumber})`);

  // 2. Approve Uniswap Router
  console.log(`\n[STEP 2] Approving Uniswap Router (${UNISWAP_ROUTER})...`);
  const approveTx = await ctx.walletClient.writeContract({
    address: WETH_BASE,
    abi: WETH_ABI,
    functionName: 'approve',
    args: [UNISWAP_ROUTER, amountToWrap]
  });
  console.log(`  -> Approve Tx Broadcasted: ${approveTx}`);
  await ctx.publicClient.waitForTransactionReceipt({ hash: approveTx });
  console.log(`  ✅ WETH Approved`);

  // 3. Swap WETH -> USDC via Uniswap v3 (0.05% fee pool)
  console.log(`\n[STEP 3] Swapping 0.0006 WETH -> USDC on Uniswap v3...`);
  const swapParams = {
    tokenIn: WETH_BASE,
    tokenOut: USDC_BASE,
    fee: 500, // 0.05%
    recipient: operator,
    amountIn: amountToWrap,
    amountOutMinimum: 900000n, // $0.90 USDC minimum
    sqrtPriceLimitX96: 0n
  };

  const swapSim = await ctx.publicClient.simulateContract({
    address: UNISWAP_ROUTER,
    abi: ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [swapParams],
    account: ctx.account
  });
  console.log(`  Simulation successful. Expected USDC Out: ${formatUnits(swapSim.result, 6)} USDC`);

  const swapTx = await ctx.walletClient.writeContract({
    address: UNISWAP_ROUTER,
    abi: ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [swapParams]
  });
  console.log(`  -> Swap Tx Broadcasted: ${swapTx}`);
  const swapReceipt = await ctx.publicClient.waitForTransactionReceipt({ hash: swapTx });
  console.log(`  ✅ Swap Confirmed (Block #${swapReceipt.blockNumber})`);

  // 4. Check final USDC balance
  const usdcBal = await ctx.publicClient.readContract({
    address: USDC_BASE,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [operator]
  });
  console.log(`\n💰 Final Base USDC Balance: ${formatUnits(usdcBal, 6)} USDC`);

  // 5. Pre-approve Across SpokePool on Base
  console.log(`\n[STEP 4] Pre-approving Across SpokePool (${ACROSS_SPOKE_POOL_BASE}) to spend USDC...`);
  const acrossApproveTx = await ctx.walletClient.writeContract({
    address: USDC_BASE,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [ACROSS_SPOKE_POOL_BASE, usdcBal]
  });
  console.log(`  -> Across Approve Tx: ${acrossApproveTx}`);
  await ctx.publicClient.waitForTransactionReceipt({ hash: acrossApproveTx });
  console.log(`  ✅ Across SpokePool Approved for ${formatUnits(usdcBal, 6)} USDC!`);

  console.log(`\n🎉 [SEED COMPLETE] Operator is now armed with ${formatUnits(usdcBal, 6)} USDC on Base ready to fill!`);
}

main().catch(err => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});
