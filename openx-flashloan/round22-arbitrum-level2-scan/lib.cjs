// Round 22 shared helpers: Arbitrum client, tokens, factories, quoters, executor ABI.
const SKILL = '/Users/phamdat/.flashloan-agent/flashloan-skill';
const v = require(`${SKILL}/node_modules/viem`);
const { arbitrum } = require(`${SKILL}/node_modules/viem/chains`);
const fs = require('fs');

function loadEnv() {
  for (const line of fs.readFileSync(`${SKILL}/.env`, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i > 0 && !process.env[t.slice(0, i)]) process.env[t.slice(0, i)] = t.slice(i + 1).replace(/^['"]|['"]$/g, '');
  }
}
loadEnv();

const RPC = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';
// Read-only fallback set; broadcasts never use these (they go through PRIVATE_RELAY_URL only).
const READ_RPCS = [RPC, 'https://arbitrum-one-rpc.publicnode.com', 'https://arbitrum.drpc.org', 'https://1rpc.io/arb'];
const client = v.createPublicClient({ chain: arbitrum, batch: { multicall: { batchSize: 1024, wait: 20 } }, transport: v.fallback(READ_RPCS.map((u) => v.http(u, { retryCount: 3, retryDelay: 800 })), { rank: false }) });

const T = {
  WETH: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1',
  USDC: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
  USDT: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
  // Fresh Round 22 subject assets (never used in Rounds 1-21)
  rETH: '0xEC70Dcb4A1EFa46b8F2D97C310C9c4790ba5ffA8',
  cbETH: '0x1DEBd73E752bEaF79865Fd6446b0c970EaE7732f',
  GHO: '0x7dfF72693f6A4149b17e7C6314655f6A9F7c8B33',
  ZRO: '0x6985884C4392D348587B19cb9eAAf157F13271cd',
  LUSD: '0x93b346b6BC2548dA6A1E7d98E9a421B42541425b',
  DOLA: '0x6A7661795C374c0bFC635934efAddFf3A7Ee23b6',
  sUSDe: '0x211Cc4DD073734dA055fbF44a2b4667d5E5fE5d2',
  USDS: '0x6491c05A82219b8D1479057361ff1654749b876b',
  PYUSD: '0x46850aD61C2B7d64d08c9C754F45254596696984',
  XAI: '0x4Cb9a7AE498CEDcBb5EAe9f25736aE7d428C9D66',
  EIGEN: '0x606C3e5075e5555e79Aa15F1E9FACB776F96C248',
  ENA: '0x58538e6A46E07434d7E7375Bc268D3cb839C0133',
  W: '0xB0fFa8000886e57F86dd5264b9582b2Ad87b2b91',
  tBTC: '0x6c84a8f1c29108F47a79964b5Fe888D4f4D0dE40',
  osETH: '0xf7d4e7273E5015C96728A6b02f31C505eE184603',
  ETHx: '0xED65C5085a18Fa160Af0313E60dcc7905E944Dc7',
};

const UNI_FACTORY = '0x1F98431c8aD98523631AE4a59f267346ea31F984';
const PAN_FACTORY = '0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865';
const CAMELOT_FACTORY = '0x1a3c9B1d2F0529D97f2afC5136Cc23e58f1FD35B'; // Algebra v1.9
const UNI_QUOTER = '0x61fFE014bA17989E743c5F6cB21bF9697530B21e';
const PAN_QUOTER = '0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997';
const CAMELOT_QUOTER = '0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E';
const EXECUTOR = '0xb1aac2079c52fd31e038ec348505a0f55859d60f';
const MORPHO = '0x6c247b1F6182318877311737BaC0844bAa518F5e';
const VENUE = { pancake: 0, camelot: 1, uni: 2 };

const A = {
  erc20: v.parseAbi(['function decimals() view returns (uint8)', 'function symbol() view returns (string)', 'function balanceOf(address) view returns (uint256)']),
  v3factory: v.parseAbi(['function getPool(address,address,uint24) view returns (address)']),
  algFactory: v.parseAbi(['function poolByPair(address,address) view returns (address)']),
  v3pool: v.parseAbi([
    'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16, uint16, uint16, uint32, bool)',
    'function liquidity() view returns (uint128)',
    'function token0() view returns (address)',
    'function tickSpacing() view returns (int24)',
    'function fee() view returns (uint24)',
  ]),
  algPool: v.parseAbi([
    'function globalState() view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16, uint8, uint8, bool)',
    'function liquidity() view returns (uint128)',
    'function token0() view returns (address)',
    'function tickSpacing() view returns (int24)',
  ]),
  uniQuoter: v.parseAbi(['function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) returns (uint256 amountOut, uint160, uint32, uint256)']),
  algQuoter: v.parseAbi(['function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) returns (uint256 amountOut, uint16 fee)']),
  executor: v.parseAbi([
    'function executeTriangularArbitrage((address flashToken, uint256 flashAmount, uint256 minProfit, (address tokenIn, address tokenOut, uint8 venue, uint24 fee, uint256 amountIn)[] hops) params)',
    'function executeMultiSplitPairArbitrage((address flashToken, uint256 flashAmount, uint256 minProfit, (address targetToken, uint256 amountIn, uint8 buyVenue, uint8 sellVenue, uint24 buyFee, uint24 sellFee)[] legs) params)',
    'function owner() view returns (address)',
    'error InsufficientProfit(uint256 actualProfit, uint256 minRequired)',
    'error Unauthorized()',
    'error OnlyMorphoCaller()',
    'error SwapFailed(uint256 legIndex)',
  ]),
};

// Exact on-chain quote for one hop; returns null when the quoter reverts.
async function quote(venue, tokenIn, tokenOut, fee, amountIn, blockNumber) {
  try {
    if (venue === 'camelot') {
      const r = await client.simulateContract({ address: CAMELOT_QUOTER, abi: A.algQuoter, functionName: 'quoteExactInputSingle', args: [tokenIn, tokenOut, amountIn, 0n], blockNumber });
      return r.result[0];
    }
    const r = await client.simulateContract({ address: venue === 'uni' ? UNI_QUOTER : PAN_QUOTER, abi: A.uniQuoter, functionName: 'quoteExactInputSingle', args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }], blockNumber });
    return r.result[0];
  } catch {
    return null;
  }
}

const json = (o) => JSON.stringify(o, (_, x) => (typeof x === 'bigint' ? x.toString() : x), 2);

module.exports = { v, client, T, UNI_FACTORY, PAN_FACTORY, CAMELOT_FACTORY, EXECUTOR, MORPHO, VENUE, A, quote, json, RPC };
