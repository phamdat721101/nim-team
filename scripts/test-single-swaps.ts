import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const PANCAKE_ROUTER = getAddress('0x1b81D678ffb9C0263b24A97847620C99d213eB14');
const CAMELOT_ROUTER = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const weETH = getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe');

const PANCAKE_ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) external payable returns (uint256 amountOut)'
]);

const CAMELOT_ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 limitSqrtPrice)) external payable returns (uint256 amountOut)'
]);

async function main() {
  const amountIn = parseUnits('0.05', 18);
  console.log('Testing Leg 1: 0.05 WETH -> weETH on PancakeSwap Router (fee 100)...');
  try {
    const res1 = await client.simulateContract({
      address: PANCAKE_ROUTER,
      abi: PANCAKE_ROUTER_ABI,
      functionName: 'exactInputSingle',
      args: [
        {
          tokenIn: WETH,
          tokenOut: weETH,
          fee: 100,
          recipient: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a',
          deadline: BigInt(Math.floor(Date.now() / 1000) + 1200),
          amountIn,
          amountOutMinimum: 0n,
          sqrtPriceLimitX96: 0n
        }
      ],
      account: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a'
    });
    console.log('Leg 1 Output:', formatUnits(res1.result, 18), 'weETH');
  } catch (e: any) {
    console.log('Leg 1 Error:', e.shortMessage || e.message);
  }

  console.log('\nTesting Leg 2: 0.05 weETH -> WETH on Camelot Router...');
  try {
    const res2 = await client.simulateContract({
      address: CAMELOT_ROUTER,
      abi: CAMELOT_ROUTER_ABI,
      functionName: 'exactInputSingle',
      args: [
        {
          tokenIn: weETH,
          tokenOut: WETH,
          recipient: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a',
          deadline: BigInt(Math.floor(Date.now() / 1000) + 1200),
          amountIn,
          amountOutMinimum: 0n,
          limitSqrtPrice: 0n
        }
      ],
      account: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a'
    });
    console.log('Leg 2 Output:', formatUnits(res2.result, 18), 'WETH');
  } catch (e: any) {
    console.log('Leg 2 Error:', e.shortMessage || e.message);
  }
}

main().catch(console.error);
