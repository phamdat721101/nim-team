import { createPublicClient, http, slice, getAddress, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const CAMELOT_FACTORY = getAddress('0x1a3c9b1d2f0529d97f2afc5136cc23e58f1fd35b');

const factoryAbi = [{
  type: 'function',
  name: 'getPool',
  inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }, { name: 'fee', type: 'uint24' }],
  outputs: [{ name: 'pool', type: 'address' }],
  stateMutability: 'view'
}] as const;

const camelotFactoryAbi = [{
  type: 'function',
  name: 'poolByPair',
  inputs: [{ name: 'tokenA', type: 'address' }, { name: 'tokenB', type: 'address' }],
  outputs: [{ name: 'pool', type: 'address' }],
  stateMutability: 'view'
}] as const;

const erc20BalanceAbi = [{
  type: 'function',
  name: 'balanceOf',
  inputs: [{ name: 'account', type: 'address' }],
  outputs: [{ name: '', type: 'uint256' }],
  stateMutability: 'view'
}] as const;

const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const weETH = getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe');

async function checkDetails() {
  console.log('=== 1. CHECKING weETH / WETH ===');
  const uWeethPool = await client.readContract({
    address: UNI_FACTORY,
    abi: factoryAbi,
    functionName: 'getPool',
    args: [weETH, WETH, 500]
  });
  const cWeethPool = await client.readContract({
    address: CAMELOT_FACTORY,
    abi: camelotFactoryAbi,
    functionName: 'poolByPair',
    args: [weETH, WETH]
  });

  const [uWethBal, uWeethBal, cWethBal, cWeethBal] = await Promise.all([
    client.readContract({ address: WETH, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [uWeethPool] }),
    client.readContract({ address: weETH, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [uWeethPool] }),
    client.readContract({ address: WETH, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [cWeethPool] }),
    client.readContract({ address: weETH, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [cWeethPool] }),
  ]);

  console.log(`Uni weETH pool (${uWeethPool}):`);
  console.log(`  WETH Bal:  ${formatUnits(uWethBal, 18)} WETH`);
  console.log(`  weETH Bal: ${formatUnits(uWeethBal, 18)} weETH`);
  console.log(`Camelot weETH pool (${cWeethPool}):`);
  console.log(`  WETH Bal:  ${formatUnits(cWethBal, 18)} WETH`);
  console.log(`  weETH Bal: ${formatUnits(cWeethBal, 18)} weETH`);

  console.log('\n=== 2. CHECKING LINK / USDC ===');
  const uLinkPool = await client.readContract({
    address: UNI_FACTORY,
    abi: factoryAbi,
    functionName: 'getPool',
    args: [LINK, USDC, 3000]
  });
  const cLinkPool = await client.readContract({
    address: CAMELOT_FACTORY,
    abi: camelotFactoryAbi,
    functionName: 'poolByPair',
    args: [LINK, USDC]
  });

  const [uLinkBal, uUsdcBal, cLinkBal, cUsdcBal] = await Promise.all([
    client.readContract({ address: LINK, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [uLinkPool] }),
    client.readContract({ address: USDC, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [uLinkPool] }),
    client.readContract({ address: LINK, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [cLinkPool] }),
    client.readContract({ address: USDC, abi: erc20BalanceAbi, functionName: 'balanceOf', args: [cLinkPool] }),
  ]);

  console.log(`Uni LINK/USDC pool (${uLinkPool}):`);
  console.log(`  LINK Bal: ${formatUnits(uLinkBal, 18)} LINK`);
  console.log(`  USDC Bal: ${formatUnits(uUsdcBal, 6)} USDC`);
  console.log(`Camelot LINK/USDC pool (${cLinkPool}):`);
  console.log(`  LINK Bal: ${formatUnits(cLinkBal, 18)} LINK`);
  console.log(`  USDC Bal: ${formatUnits(cUsdcBal, 6)} USDC`);
}
checkDetails().catch(console.error);
