import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const CAM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const PAN_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');

const QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAM_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const USDC   = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const LINK   = getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4');
const UNI    = getAddress('0xFa7F8980b0f1E64A2062791cc3b0871572f1f7f0');
const AAVE   = getAddress('0xba5DdD1f9d7F570dc94a51479a000E3BCE967196');
const PENDLE = getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8');
const GMX    = getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a');
const GNS    = getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122');
const MAGIC  = getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342');

const TOKENS = [
  { symbol: 'LINK', address: LINK, decimals: 18 },
  { symbol: 'UNI', address: UNI, decimals: 18 },
  { symbol: 'AAVE', address: AAVE, decimals: 18 },
  { symbol: 'PENDLE', address: PENDLE, decimals: 18 },
  { symbol: 'GMX', address: GMX, decimals: 18 },
  { symbol: 'GNS', address: GNS, decimals: 18 },
  { symbol: 'MAGIC', address: MAGIC, decimals: 18 }
];

async function quoteUni(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: UNI_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quotePan(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint, fee: number): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: PAN_QUOTER, abi: QUOTER_ABI, functionName: 'quoteExactInputSingle',
      args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
    });
    return q.result[0];
  } catch { return null; }
}

async function quoteCam(tokenIn: `0x${string}`, tokenOut: `0x${string}`, amountIn: bigint): Promise<bigint | null> {
  try {
    const q = await client.simulateContract({
      address: CAM_QUOTER, abi: CAM_ABI, functionName: 'quoteExactInputSingle',
      args: [tokenIn, tokenOut, amountIn, 0n]
    });
    return q.result[0];
  } catch { return null; }
}

async function main() {
  console.log('Comparing DEX prices & spreads against USDC for fresh altcoins...\n');
  const testAmountUsdc = parseUnits('1000', 6); // $1,000 USD quote

  for (const t of TOKENS) {
    console.log(`================ Token: ${t.symbol} ================`);
    // Buy token with 1,000 USDC
    const uni500 = await quoteUni(USDC, t.address, testAmountUsdc, 500);
    const uni3000 = await quoteUni(USDC, t.address, testAmountUsdc, 3000);
    const pan500 = await quotePan(USDC, t.address, testAmountUsdc, 500);
    const pan2500 = await quotePan(USDC, t.address, testAmountUsdc, 2500);
    const cam = await quoteCam(USDC, t.address, testAmountUsdc);

    console.log(`  Buy with $1,000 USDC:`);
    if (uni500)  console.log(`    Uni v3 (500):    ${formatUnits(uni500, t.decimals)} ${t.symbol}`);
    if (uni3000) console.log(`    Uni v3 (3000):   ${formatUnits(uni3000, t.decimals)} ${t.symbol}`);
    if (pan500)  console.log(`    Pancake (500):   ${formatUnits(pan500, t.decimals)} ${t.symbol}`);
    if (pan2500) console.log(`    Pancake (2500):  ${formatUnits(pan2500, t.decimals)} ${t.symbol}`);
    if (cam)     console.log(`    Camelot v3:      ${formatUnits(cam, t.decimals)} ${t.symbol}`);

    // Pick best buy venue
    const buys = [
      { name: 'Uni v3 (500)', amt: uni500, venue: 2, fee: 500 },
      { name: 'Uni v3 (3000)', amt: uni3000, venue: 2, fee: 3000 },
      { name: 'Pancake (500)', amt: pan500, venue: 0, fee: 500 },
      { name: 'Pancake (2500)', amt: pan2500, venue: 0, fee: 2500 },
      { name: 'Camelot v3', amt: cam, venue: 1, fee: 0 }
    ].filter(b => b.amt !== null && b.amt > 0n) as Array<{ name: string; amt: bigint; venue: number; fee: number }>;

    if (buys.length === 0) continue;
    buys.sort((a, b) => (b.amt > a.amt ? 1 : -1));
    const bestBuy = buys[0];

    // Now test selling that amount on all venues back to USDC!
    console.log(`  Selling ${formatUnits(bestBuy.amt, t.decimals)} ${t.symbol} (from ${bestBuy.name}) back to USDC:`);
    const sellUni500 = await quoteUni(t.address, USDC, bestBuy.amt, 500);
    const sellUni3000 = await quoteUni(t.address, USDC, bestBuy.amt, 3000);
    const sellPan500 = await quotePan(t.address, USDC, bestBuy.amt, 500);
    const sellPan2500 = await quotePan(t.address, USDC, bestBuy.amt, 2500);
    const sellCam = await quoteCam(t.address, USDC, bestBuy.amt);

    const sells = [
      { name: 'Uni v3 (500)', amt: sellUni500 },
      { name: 'Uni v3 (3000)', amt: sellUni3000 },
      { name: 'Pancake (500)', amt: sellPan500 },
      { name: 'Pancake (2500)', amt: sellPan2500 },
      { name: 'Camelot v3', amt: sellCam }
    ].filter(s => s.amt !== null && s.amt > 0n) as Array<{ name: string; amt: bigint }>;

    for (const s of sells) {
      const net = Number(formatUnits(s.amt, 6)) - 1000;
      console.log(`    -> Sell on ${s.name}: $${formatUnits(s.amt, 6)} USDC (Net: ${net >= 0 ? '+' : ''}$${net.toFixed(2)})`);
    }
  }
}

main().catch(console.error);
