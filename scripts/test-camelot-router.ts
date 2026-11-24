import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const CAMELOT_ROUTER = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
const CAMELOT_ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 limitSqrtPrice)) external returns (uint256 amountOut)'
]);

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4')
};

async function testCamelotRouter() {
  console.log('Testing Camelot exactInputSingle simulation on LINK / WETH...');
  const inAmt = parseUnits('0.02', 18);

  try {
    const res = await client.simulateContract({
      address: CAMELOT_ROUTER,
      abi: CAMELOT_ROUTER_ABI,
      functionName: 'exactInputSingle',
      args: [{
        tokenIn: TOKENS.WETH,
        tokenOut: TOKENS.LINK,
        recipient: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a',
        deadline: 9999999999n,
        amountIn: inAmt,
        amountOutMinimum: 0n,
        limitSqrtPrice: 0n
      }],
      account: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a'
    });
    console.log('Camelot Out:', formatUnits(res.result, 18), 'LINK');
  } catch (err: any) {
    console.log('Camelot error:', err.shortMessage || err.message);
  }
}

testCamelotRouter().catch(console.error);
