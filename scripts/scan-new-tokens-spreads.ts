import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_ROUTER = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
const CAMELOT_ROUTER_ABI = parseAbi([
  'function exactInputSingle((address tokenIn, address tokenOut, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 limitSqrtPrice)) external returns (uint256 amountOut)'
]);

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'),
  CRV:  getAddress('0x11cDb42B0EB467a7f012670e30d71a17Edf33c30'),
  LDO:  getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60'),
  UNI:  getAddress('0xFa7F8980b0f1E64A2062791ce3b0878370f300d0')
};

async function scan() {
  console.log('Scanning cross-DEX spreads for NEW tokens: LINK, CRV, LDO, UNI...');
  const inAmt = parseUnits('50', 6); // 50 USDC

  const candidates = [
    { token: TOKENS.LINK, name: 'LINK', feeUni: 3000, feePan: 500 },
    { token: TOKENS.CRV,  name: 'CRV',  feeUni: 3000, feePan: 2500 },
    { token: TOKENS.LDO,  name: 'LDO',  feeUni: 3000, feePan: 2500 }
  ];

  for (const c of candidates) {
    console.log(`\nChecking ${c.name} / USDC:`);
    try {
      const qUni = await client.simulateContract({
        address: UNI_QUOTER,
        abi: QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: TOKENS.USDC, tokenOut: c.token, amountIn: inAmt, fee: c.feeUni, sqrtPriceLimitX96: 0n }]
      });
      console.log(`  Uni (${c.feeUni / 100} bps): ${formatUnits(qUni.result[0], 18)} ${c.name}`);
    } catch (e: any) {
      console.log(`  Uni failed:`, e.shortMessage || e.message);
    }
  }
}

scan().catch(console.error);
