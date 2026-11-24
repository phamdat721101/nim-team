import { parseAbi, parseUnits, formatUnits, formatEther, type Address } from 'viem';
import { initOperatorContext } from './lib/live-config.js';

const WETH_ARB: Address = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';
const USDC_ARB: Address = '0xaf88d065e77c8cc2239327c5edb3a432268e5831';
const UNISWAP_ROUTER_ARB: Address = '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45';
const ACROSS_SPOKE_POOL_ARB: Address = '0xe35e9842fceaca96570b734083f4a58e8f7c5f2a';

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
  console.log('   SEEDING $0.25 USDC ON ARBITRUM FOR CROSS-LAYER INTENT GENERATION             ');
  console.log('================================================================================\n');

  const ctx = await initOperatorContext();
  const operator = ctx.account.address;
  console.log(`Arbitrum Operator: ${operator}`);

  const ethBal = await ctx.publicClient.getBalance({ address: operator });
  console.log(`Current Arbitrum ETH Balance: ${formatEther(ethBal)} ETH`);

  const amountToWrap = parseUnits('0.00015', 18); // ~$0.26 USD
  if (ethBal < amountToWrap + parseUnits('0.0003', 18)) {
    throw new Error('Insufficient ETH on Arbitrum for wrapping and gas.');
  }

  // 1. Wrap 0.00015 ETH to WETH
  console.log(`\n[STEP 1] Wrapping ${formatEther(amountToWrap)} ETH to WETH on Arbitrum...`);
  const wrapTx = await ctx.walletClient.writeContract({
    address: WETH_ARB,
    abi: WETH_ABI,
    functionName: 'deposit',
    value: amountToWrap
  });
  console.log(`  -> Wrap Tx Broadcasted: ${wrapTx}`);
  const wrapReceipt = await ctx.publicClient.waitForTransactionReceipt({ hash: wrapTx });
  console.log(`  ✅ WETH Wrapped on Arbitrum (Block #${wrapReceipt.blockNumber})`);

  // 2. Approve Uniswap Router on Arbitrum
  console.log(`\n[STEP 2] Approving Uniswap Router (${UNISWAP_ROUTER_ARB})...`);
  const approveTx = await ctx.walletClient.writeContract({
    address: WETH_ARB,
    abi: WETH_ABI,
    functionName: 'approve',
    args: [UNISWAP_ROUTER_ARB, amountToWrap]
  });
  console.log(`  -> Approve Tx Broadcasted: ${approveTx}`);
  await ctx.publicClient.waitForTransactionReceipt({ hash: approveTx });
  console.log(`  ✅ WETH Approved on Arbitrum`);

  // 3. Swap WETH -> USDC via Uniswap v3 (0.05% fee pool)
  console.log(`\n[STEP 3] Swapping 0.00015 WETH -> USDC on Uniswap v3...`);
  const swapParams = {
    tokenIn: WETH_ARB,
    tokenOut: USDC_ARB,
    fee: 500, // 0.05%
    recipient: operator,
    amountIn: amountToWrap,
    amountOutMinimum: 200000n, // $0.20 USDC minimum
    sqrtPriceLimitX96: 0n
  };

  const swapTx = await ctx.walletClient.writeContract({
    address: UNISWAP_ROUTER_ARB,
    abi: ROUTER_ABI,
    functionName: 'exactInputSingle',
    args: [swapParams]
  });
  console.log(`  -> Swap Tx Broadcasted: ${swapTx}`);
  const swapReceipt = await ctx.publicClient.waitForTransactionReceipt({ hash: swapTx });
  console.log(`  ✅ Swap Confirmed on Arbitrum (Block #${swapReceipt.blockNumber})`);

  // 4. Check final USDC balance
  const usdcBal = await ctx.publicClient.readContract({
    address: USDC_ARB,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [operator]
  });
  console.log(`\n💰 Final Arbitrum USDC Balance: ${formatUnits(usdcBal, 6)} USDC`);

  // 5. Pre-approve Across SpokePool on Arbitrum
  console.log(`\n[STEP 4] Pre-approving Across SpokePool (${ACROSS_SPOKE_POOL_ARB}) to spend USDC...`);
  const acrossApproveTx = await ctx.walletClient.writeContract({
    address: USDC_ARB,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [ACROSS_SPOKE_POOL_ARB, usdcBal]
  });
  console.log(`  -> Across Approve Tx: ${acrossApproveTx}`);
  await ctx.publicClient.waitForTransactionReceipt({ hash: acrossApproveTx });
  console.log(`  ✅ Across SpokePool Approved for ${formatUnits(usdcBal, 6)} USDC!`);

  console.log(`\n🎉 [SEED COMPLETE] Operator has ${formatUnits(usdcBal, 6)} USDC on Arbitrum ready for cross-layer deposit!`);
}

main().catch(err => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});
