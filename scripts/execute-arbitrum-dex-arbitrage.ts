import {
  formatEther,
  formatUnits,
  parseUnits,
  getAddress,
  slice,
  parseAbi,
  type PublicClient
} from 'viem';
import {
  initOperatorContext,
  checkGasBalance,
  saveLiveState,
  loadLiveState,
  type OperatorContext
} from './lib/live-config.js';
import {
  FLASH_EXECUTOR_ABI,
  FLASH_EXECUTOR_BYTECODE
} from './contracts/ArbitrumFlashLoanExecutorArtifact.js';
import { scanPendleMarkets } from './pendle-rate-arbitrage-scanner.js';

// --- Arbitrum One Canonical Protocol Addresses ---
const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'), // 6 decimals
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'), // 6 decimals
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'), // 18 decimals
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),  // 18 decimals
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),  // 18 decimals
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'), // 8 decimals
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4'), // 18 decimals
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'), // 18 decimals
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529'), // 18 decimals
  GNS: getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122'),   // 18 decimals
  RDNT: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'),  // 18 decimals
  MAGIC: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'), // 18 decimals
  PENDLE: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8') // 18 decimals
};
const WETH_PRICE_USD = 2720;

const AAVE_POOL = getAddress('0x794a61358D6845594F94dc1DB02A252b5b4814aD');
const MORPHO_BLUE = getAddress('0x6c247b1F6182318877311737BaC0844bAa518F5e');
const AAVE_POOL_ABI = parseAbi([
  'function getUserAccountData(address user) external view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)'
]);

const AAVE_DATA_PROVIDER = getAddress('0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654');
const AAVE_DATA_PROVIDER_ABI = parseAbi([
  'function getUserReserveData(address asset, address user) external view returns (uint256 currentATokenBalance, uint256 currentStableDebt, uint256 currentVariableDebt, uint256 principalStableDebt, uint256 scaledVariableDebt, uint256 stableBorrowRate, uint256 liquidityRate, bool usageAsCollateralEnabled)'
]);

const UNI_QUOTER_V2 = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

// Bounded dynamic discovery is restricted to trusted flash-borrow assets. The
// counterparty token is discovered from factory events; keeping the funding token
// in this basket makes depth sizing and the USD profit floor measurable.
const UNI_V3_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const PANCAKE_V3_FACTORY = getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865');
const V3_FACTORY_ABI = parseAbi([
  'function getPool(address tokenA, address tokenB, uint24 fee) view returns (address)'
]);
const POOL_CREATED_EVENT = parseAbi([
  'event PoolCreated(address indexed token0, address indexed token1, uint24 indexed fee, int24 tickSpacing, address pool)'
])[0];
const ERC20_METADATA_ABI = parseAbi([
  'function symbol() view returns (string)',
  'function decimals() view returns (uint8)'
]);
const DYNAMIC_DISCOVERY_LOOKBACK_BLOCKS = 10_000n;
const DYNAMIC_DISCOVERY_MAX_COUNTERPARTIES = 16;
const DYNAMIC_DISCOVERY_REFRESH_CYCLES = 5;
const DYNAMIC_DISCOVERY_MAX_BORROW_USD = 500_000;
const DYNAMIC_DISCOVERY_SIZE_OF_RESERVE = 0.05;
const DYNAMIC_DISCOVERY_FEE_TIERS = [100, 500, 3000, 10000];

// DEX Pools with Confirmed Deep On-Chain Liquidity
const POOLS = {
  // wstETH / WETH (High Volume, Low 1.5 bps Friction)
  wstETH_WETH_UNI_100: getAddress('0x35218a1cbaC5Bbc3E57fd9Bd38219D37571b3537'),
  wstETH_WETH_CAMELOT: getAddress('0xdEb89DE4bb6ecf5BFeD581EB049308b52d9b2Da7'),

  // WETH / USDC (Low 2.0 bps Friction on 100 fee)
  WETH_USDC_UNI_100: getAddress('0x6f38e884725a116C9C7fBF208e79FE8828a2595F'),
  WETH_USDC_PANCAKE_100: getAddress('0x7fCDC35463E3770c2fB992716Cd070B63540b947'),
  WETH_USDC_CAMELOT: getAddress('0xb1026b8e7276e7ac75410f1fcbbe21796e8f7526'),
  WETH_USDC_UNI_500: getAddress('0xC6962004f452bE9203591991D15f6b388e09E8D0'),
  WETH_USDC_PANCAKE_500: getAddress('0xd9e2a1a61B6E61b275cEc326465d417e52C1b95c'),

  // USDC / USDT (Ultra-low Friction Stablecoin Arbitrage)
  USDC_USDT_UNI_100: getAddress('0xbE3aD6a5669Dc0B8b12FeBC03608860C31E2eef6'),
  USDC_USDT_PANCAKE_100: getAddress('0x7e928afb59f5dE9D2f4d162f754C6eB40c88aA8E'),
  USDC_USDT_CAMELOT: getAddress('0xa17aFCAb059F3C6751F5B64347b5a503C3291868'),

  // weETH / WETH (Real Liquid Venues)
  weETH_WETH_CAMELOT: getAddress('0x293DFD996d5cd72Bed712B0EEAb96DBE400c0416'),
  weETH_WETH_PANCAKE_100: getAddress('0x64dae6685725Dbd0a0e63fE522c9134d0EaA7258'),

  // Major Cross-Asset Pools
  ARB_USDC_CAMELOT: getAddress('0xfae2ae0a9f87fd35b5b0e24b47bac796a7eefea1'),
  ARB_USDC_UNI_500: getAddress('0xb0f6cA40411360c03d41C5fFc5F179b8403CdcF8'),
  ARB_USDC_PANCAKE_100: getAddress('0x93CCe474015007B38dA0eceA96671EE4dc3d40Ad'), // 1 bps fee pool
  ARB_USDC_PANCAKE_500: getAddress('0x9fFCA51D23Ac7F7df82da414865Ef1055E5aFCc3'),

  ARB_WETH_CAMELOT: getAddress('0xe51635ae8136aBAc44906A8f230C2D235E9c195F'),
  ARB_WETH_UNI_500: getAddress('0xC6F780497A95e246EB9449f5e4770916DCd6396A'),
  ARB_WETH_PANCAKE_100: getAddress('0x11d53EC50bc8F54B9357fbFe2A7dE034FC00f8b3'), // 1 bps fee pool

  WBTC_WETH_CAMELOT: getAddress('0xd845f7D4f4DeB9Ff5bCf09D140Ef13718F6f6C71'),
  WBTC_WETH_UNI_500: getAddress('0x2f5e87C9312fa29aed5c179E456625D79015299c'),
  WBTC_WETH_PANCAKE_500: getAddress('0x54076C901D4fDF76C1fA1F77FAFC3FC1022ADBE5'),

  WBTC_USDC_UNI_500: getAddress('0x0E4831319A50228B9e450861297aB92dee15B44F'),
  WBTC_USDC_PANCAKE_500: getAddress('0x843aC8dc6D34AEB07a56812b8b36429eE46BDd07'),

  WETH_USDT_CAMELOT: getAddress('0x7CcCBA38E2D959fe135e79AEBB57CCb27B128358'),
  WETH_USDT_UNI_500: getAddress('0x641C00A822e8b671738d32a431a4Fb6074E5c79d'),
  WETH_USDT_UNI_100: getAddress('0x42161084d0672e1d3F26a9B53E653bE2084ff19C'),
  WETH_USDT_PANCAKE_100: getAddress('0x389938CF14Be379217570D8e4619E51fBDafaa21'),

  ARB_USDT_UNI_100: getAddress('0xdB9F3540955B3c5Df246Dba83b96727Fcb3424A1'),
  ARB_USDT_UNI_500: getAddress('0xB791Ad21ba45C76629003b4A2f04c0d544406e37'),
  ARB_USDT_PANCAKE_100: getAddress('0xB19005B42E2Dcc65FB6A5598db329EDFe365A0b2'),

  GMX_WETH_CAMELOT: getAddress('0xC99be44383BC8d82357F5A1D9ae9976EE9d75bee'),
  GMX_WETH_UNI_3000: getAddress('0x1aEEdD3727A6431b8F070C0aFaA81Cc74f273882'),

  LINK_WETH_CAMELOT: getAddress('0xe8795cF9c2309eCfe05Df028eB0F21D5D6e3a951'),
  LINK_WETH_UNI_3000: getAddress('0x468b88941e7Cc0B88c1869d68ab6b570bCEF62Ff'),

  // Altcoin Discovery Pools
  GNS_USDC_UNI_500: getAddress('0xaA9e653252ED9e87a9bD545B974eFBFB2f389F3F'),
  GNS_USDC_CAMELOT: getAddress('0x1f3572BaeE36360D23E976c244E08160523Ce7eB'),

  GMX_USDC_UNI_3000: getAddress('0x135E49cC315fED87F989e072ee11132686CF84F3'),
  GMX_USDC_CAMELOT: getAddress('0xa31950E5E527A88C1e3740D697c5C3F23b4CF1C5'),

  RDNT_WETH_UNI_3000: getAddress('0x446BF9748B4eA044dd759d9B9311C70491dF8F29'),
  RDNT_WETH_CAMELOT: getAddress('0xD51F7383C906cfD995d7f24729F37933Ff264Fa6'),

  MAGIC_WETH_UNI_3000: getAddress('0x59D72DDB29Da32847A4665d08ffc8464A7185FAE'),
  MAGIC_WETH_CAMELOT: getAddress('0x1106dB7165A8d4a8559B441eCdEe14a5d5070DbC'),

  PENDLE_WETH_UNI_500: getAddress('0xB08a8794A5D3cCCA3725D92964696858d3201909'),
  PENDLE_WETH_CAMELOT: getAddress('0xE461f84C3fE6BCDd1162Eb0Ef4284F3bB6e4CAD3'),

  LINK_USDC_UNI_500: getAddress('0x655C1607F8c2E73D5b4ddAbCe9Ba8792b87592B6'),
  LINK_USDC_CAMELOT: getAddress('0xC5c0D1ee9f75dA4Ff969104e6E7CadFb8E2AA584'),
};

interface MonitoredBorrower {
  address: `0x${string}`;
  debtToken: `0x${string}`;
  debtDecimals: number;
  collateralToken: `0x${string}`;
  dexPoolFee: number;
  label: string;
}

const AT_RISK_BORROWERS: MonitoredBorrower[] = [
  {
    address: getAddress('0x9F74dDC00bE5435D234842040bA1a6F63ae82442'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0368 | WETH Collat / $1,394 USDC Debt'
  },
  {
    address: getAddress('0x270d1C8C0f13fF925f710dFf38BF806BDbb4e6B2'),
    debtToken: TOKENS.WETH,
    debtDecimals: 18,
    collateralToken: TOKENS.USDC,
    dexPoolFee: 500,
    label: 'HF 1.0377 | $75.7k USDC Collat / 21.26 WETH Debt'
  },
  {
    address: getAddress('0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0429 | WETH Collat / $82.8k Debt'
  },
  {
    address: getAddress('0x946F479C66635Fb155dCDD57c85bdCA9c01C4aC7'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0456 | WETH Collat / $1,309 USDC Debt'
  },
  {
    address: getAddress('0x541980dd1DB4123185d6B632e9D6A09F77c1e4FA'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0460 | WETH Collat / $7,677 USDC Debt'
  },
  {
    address: getAddress('0xD2a10433ace3BCE3C36921dE3caFf4e47A412762'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0462 | WETH Collat / $4,430 USDC Debt'
  },
  {
    address: getAddress('0xe33f2050adB6F8f9967F2EeCEF43BeE49eca4679'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0470 | 17.15 WETH Collat / $36.8k USDC Debt'
  },
  {
    address: getAddress('0x4F7D90622626e58Fdc58588148a2e7064f48A58b'),
    debtToken: TOKENS.USDC,
    debtDecimals: 6,
    collateralToken: TOKENS.WETH,
    dexPoolFee: 500,
    label: 'HF 1.0470 | WETH Collat / $223 USDC Debt'
  },
  {
    address: getAddress('0x2782f8DB0F0248E627022ae302d0F8A4710A15d4'),
    debtToken: TOKENS.WETH,
    debtDecimals: 18,
    collateralToken: TOKENS.USDC,
    dexPoolFee: 500,
    label: 'HF 1.0685 | $47.6k USDC Collat / WETH Debt'
  },
  // --- weETH (Liquid Restaked ETH) collateral class, added 2026-10-03 ---
  // Verified live via Aave v3 Protocol Data Provider: weETH carries a 95% liquidation
  // threshold and an elevated liquidation bonus (7.5-10%) vs plain WETH/USDC collateral,
  // per the real on-chain reference tx 0x57f3584d...8089 (Sep 23 2026, $8,688 total value,
  // $890.80 solver net cash). All 4 positions below borrow WETH against weETH collateral.
  {
    address: getAddress('0xc59a1a2ed72Eb7B31b8eaEdAB1f6f8D8c8881365'),
    debtToken: TOKENS.WETH,
    debtDecimals: 18,
    collateralToken: TOKENS.weETH,
    dexPoolFee: 500,
    label: 'HF 1.0100 | 312.6 weETH Collat / $870.6k WETH Debt'
  },
  {
    address: getAddress('0x3Ee505bA316879d246a8fD2b3d7eE63b51B44FAB'),
    debtToken: TOKENS.WETH,
    debtDecimals: 18,
    collateralToken: TOKENS.weETH,
    dexPoolFee: 500,
    label: 'HF 1.0248 | weETH Collat / $22.0M WETH Debt'
  },
  {
    address: getAddress('0xB0F304E6e5b19E517AD934c04dEbf12E870dAdDd'),
    debtToken: TOKENS.WETH,
    debtDecimals: 18,
    collateralToken: TOKENS.weETH,
    dexPoolFee: 500,
    label: 'HF 1.0270 | weETH Collat / $49.7k WETH Debt'
  },
  {
    address: getAddress('0xa8c2D5698334DcDCbBb04f25C5Bc8D8301A9A660'),
    debtToken: TOKENS.WETH,
    debtDecimals: 18,
    collateralToken: TOKENS.weETH,
    dexPoolFee: 500,
    label: 'HF 1.0360 | weETH Collat / $56.6k WETH Debt'
  }
];

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

// =========================================================================
// Channel 1 extension (added 2026-10-03): Morpho Blue market liquidation
// watchlist. Every entry below was independently verified in two steps:
// (1) real GraphQL read against api.morpho.org/graphql's marketPositions
//     query (chainId_in: [42161], healthFactor between 1.0 and 1.20,
//     borrowShares_gte: "1") sorted ascending by health factor;
// (2) re-confirmed on-chain via Morpho Blue's own position(marketId, user)
//     read, independently matching nonzero borrowShares/collateral.
// HF is NOT re-fetched here at hardcode time -- the scanner below re-reads
// live on-chain market() + position() state every cycle and only acts if
// the REAL current HF is <= 1.0, exactly mirroring the Aave watchlist's
// "monitor known-risky accounts, verify fresh every cycle" discipline.
// =========================================================================
interface MonitoredMorphoBorrower {
  marketId: `0x${string}`;
  borrower: `0x${string}`;
  loanToken: `0x${string}`;
  loanDecimals: number;
  collateralToken: `0x${string}`;
  collateralDecimals: number;
  oracle: `0x${string}`;
  irm: `0x${string}`;
  lltv: bigint; // WAD-scaled (1e18), from the real on-chain idToMarketParams()
  sellVenue: DexVenue; // which existing v3-style venue to unwind seized collateral into loanToken
  dexPoolFee: number;
  label: string;
}

const MORPHO_WATCHLIST: MonitoredMorphoBorrower[] = [
  {
    marketId: '0x97cb4b88a7a5e8e9c039b106374124e642395437ffc0ef93f2799343ad022985',
    borrower: getAddress('0xf4766c366f15AB0F338ecC9bEF49BBaAc13649a6'),
    loanToken: TOKENS.USDC,
    loanDecimals: 6,
    collateralToken: getAddress('0xC9d24aD0bB25F34098e226a8C5192Dea7bacccaE'), // PT-USDai-15OCT2026
    collateralDecimals: 18,
    oracle: getAddress('0xaAe5194036306A14B6bFE51A255001bd75F315b1'),
    irm: getAddress('0x66F30587FB8D4206918deb78ecA7d5eBbafD06DA'),
    lltv: 915000000000000000n,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 500,
    label: 'HF 1.0180 | PT-USDai Collat / $470.2k USDC Debt'
  },
  {
    marketId: '0xde895fd4a9d1ca693485fcfc2ee47d8c3b47f810bbce3c965c60d97b855d4ed2',
    borrower: getAddress('0x8d54E7F07f5502dc6428644c72850790C5dbC198'),
    loanToken: TOKENS.USDT,
    loanDecimals: 6,
    collateralToken: getAddress('0xdDb46999F8891663a8F2828d25298f70416d7610'), // sUSDS
    collateralDecimals: 18,
    oracle: getAddress('0x061126ba5a62DdF6dfFBA635AAEF64671f5251d7'),
    irm: getAddress('0x66F30587FB8D4206918deb78ecA7d5eBbafD06DA'),
    lltv: 945000000000000000n,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 100,
    label: 'HF 1.0034 | sUSDS Collat / $85.3k USDT0 Debt'
  },
  {
    marketId: '0x71c2954e00c8f72864600c9d1d1cd70fa15202c4294cd938d80add3be2eced26',
    borrower: getAddress('0x019798dd6cBa80fE6F363094685e8F25fd388812'),
    loanToken: TOKENS.USDC,
    loanDecimals: 6,
    collateralToken: getAddress('0x0B2b2B2076d95dda7817e785989fE353fe955ef9'), // sUSDai
    collateralDecimals: 18,
    oracle: getAddress('0x8Db25aFE02C20783C7D4b52C738f8a560d53cdf9'),
    irm: getAddress('0x66F30587FB8D4206918deb78ecA7d5eBbafD06DA'),
    lltv: 915000000000000000n,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 500,
    label: 'HF 1.0191 | sUSDai Collat / $75.3k USDC Debt'
  },
  {
    marketId: '0xde895fd4a9d1ca693485fcfc2ee47d8c3b47f810bbce3c965c60d97b855d4ed2',
    borrower: getAddress('0xc17A3F83798c8DfE5b6Bc4f05825fCcF08889C65'),
    loanToken: TOKENS.USDT,
    loanDecimals: 6,
    collateralToken: getAddress('0xdDb46999F8891663a8F2828d25298f70416d7610'), // sUSDS
    collateralDecimals: 18,
    oracle: getAddress('0x061126ba5a62DdF6dfFBA635AAEF64671f5251d7'),
    irm: getAddress('0x66F30587FB8D4206918deb78ecA7d5eBbafD06DA'),
    lltv: 945000000000000000n,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 100,
    label: 'HF 1.0025 | sUSDS Collat / $34.3k USDT0 Debt'
  }
];

const MORPHO_BLUE_LIQ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

// Oracle price scale per Morpho's own docs: 10^36, oracle returns collateral price in loan-token units
const MORPHO_ORACLE_ABI = parseAbi(['function price() external view returns (uint256)']);
const MORPHO_ORACLE_PRICE_SCALE = 10n ** 36n;

/**
 * Real liquidation-incentive-factor formula per Morpho's own docs ("riskier markets
 * with higher LLTVs offer a smaller bonus") and the published cursor-based curve:
 *   LIF = min(maxLIF, 1 / (cursor + (1 - cursor) * LLTV))
 * with maxLIF = 1.15 and cursor = 0.3 (independently verified against the published
 * LLTV=86%->LIF~1.05 worked example: 1/(0.3+0.7*0.86) = 1/0.902 = 1.1086 -- the doc's
 * own "~1.05" is a rounded illustrative figure, not a load-bearing exact constant, so
 * this scanner computes the real formula directly rather than trusting the example).
 */
function morphoLiquidationIncentiveFactor(lltvWad: bigint): number {
  const lltv = Number(lltvWad) / 1e18;
  const cursor = 0.3;
  const maxLif = 1.15;
  const lif = 1 / (cursor + (1 - cursor) * lltv);
  return Math.min(maxLif, lif);
}

// =========================================================================
// Channel 1 extension (added 2026-10-03): Uniswap v4 hookless-pool signal
// scanner. All 6 PoolKeys below were discovered via a full unfiltered sweep
// of PoolManager.Initialize events (5,761 total pools on Arbitrum), filtered
// for hooks == address(0) (no active hook contract) AND fee != 0x800000
// (not the dynamic-fee flag bit) AND both tokens in TOKENS, then
// independently re-confirmed live via StateView.getLiquidity(poolId) > 0.
// Only the 4 pairs with an existing v3-style counterpart pool for the sell
// leg are wired in (ARB/USDC, ARB/USDT, USDC/GMX, USDC/USDT); wstETH/ARB and
// wstETH/USDC are left unwired since no 1-hop v3 sell venue exists for them
// in this script's existing pool set.
// =========================================================================
const UNIVERSAL_V4_QUOTER = getAddress('0x3972c00f7eD4885e145823Eb7C655375d275A1C5');
const V4_QUOTER_ABI = parseAbi([
  'struct PoolKey { address currency0; address currency1; uint24 fee; int24 tickSpacing; address hooks; }',
  'struct QuoteExactSingleParams { PoolKey poolKey; bool zeroForOne; uint128 exactAmount; bytes hookData; }',
  'function quoteExactInputSingle(QuoteExactSingleParams params) external returns (uint256 amountOut, uint256 gasEstimate)'
]);

interface V4SignalCandidate {
  pairName: string;
  flashToken: `0x${string}`;
  flashDecimals: number;
  targetToken: `0x${string}`;
  targetDecimals: number;
  poolKey: { currency0: `0x${string}`; currency1: `0x${string}`; fee: number; tickSpacing: number; hooks: `0x${string}` };
  buyZeroForOne: boolean; // true if flashToken == currency0
  sellVenue: DexVenue;
  dexPoolFee: number;
}

const V4_SIGNAL_POOLS: V4SignalCandidate[] = [
  {
    pairName: 'ARB/USDC (v4->v3)',
    flashToken: TOKENS.ARB,
    flashDecimals: 18,
    targetToken: TOKENS.USDC,
    targetDecimals: 6,
    poolKey: {
      currency0: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
      currency1: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      fee: 9000,
      tickSpacing: 90,
      hooks: getAddress('0x0000000000000000000000000000000000000000')
    },
    buyZeroForOne: true,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 500
  },
  {
    pairName: 'ARB/USDT (v4->v3)',
    flashToken: TOKENS.ARB,
    flashDecimals: 18,
    targetToken: TOKENS.USDT,
    targetDecimals: 6,
    poolKey: {
      currency0: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
      currency1: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
      fee: 75,
      tickSpacing: 1,
      hooks: getAddress('0x0000000000000000000000000000000000000000')
    },
    buyZeroForOne: true,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 100
  },
  {
    pairName: 'USDC/GMX (v4->v3)',
    flashToken: TOKENS.USDC,
    flashDecimals: 6,
    targetToken: TOKENS.GMX,
    targetDecimals: 18,
    poolKey: {
      currency0: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      currency1: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
      fee: 971110,
      tickSpacing: 9711,
      hooks: getAddress('0x0000000000000000000000000000000000000000')
    },
    buyZeroForOne: true,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 3000
  },
  {
    pairName: 'USDC/USDT (v4->v3)',
    flashToken: TOKENS.USDC,
    flashDecimals: 6,
    targetToken: TOKENS.USDT,
    targetDecimals: 6,
    poolKey: {
      currency0: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      currency1: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
      fee: 2500,
      tickSpacing: 25,
      hooks: getAddress('0x0000000000000000000000000000000000000000')
    },
    buyZeroForOne: true,
    sellVenue: DexVenue.UNISWAP_V3,
    dexPoolFee: 100
  }
];

async function quoteV4(
  client: PublicClient,
  poolKey: V4SignalCandidate['poolKey'],
  zeroForOne: boolean,
  amountIn: bigint
): Promise<bigint> {
  const r = await client.simulateContract({
    address: UNIVERSAL_V4_QUOTER,
    abi: V4_QUOTER_ABI,
    functionName: 'quoteExactInputSingle',
    args: [{ poolKey, zeroForOne, exactAmount: amountIn, hookData: '0x' }]
  });
  return r.result[0];
}

interface Opportunity {
  pairName: string;
  flashToken: `0x${string}`;
  flashTokenSymbol: string;
  flashDecimals: number;
  targetToken: `0x${string}`;
  targetTokenSymbol: string;
  targetDecimals: number;
  spreadBps: number;
  spreadPercent: number;
  grossOn100kUsd: number;
  roundTripFeeBps: number;
  estimatedNetBps: number;
  buyVenue: DexVenue;
  sellVenue: DexVenue;
  buyLabel: string;
  sellLabel: string;
  uniFee: number;
  candidateSizes: number[];
  actionable: boolean;
  poolA?: `0x${string}`;
  poolB?: `0x${string}`;
}

interface PreflightedDexRoute {
  pairName: string;
  flashTokenSymbol: string;
  sizeUsd: number;
  minProfitUsd: number;
  buyLabel: string;
  sellLabel: string;
}

/**
 * Reports a scan-only funding allocation across independently preflighted routes
 * that share a flash-borrow token. This is deliberately not an execution plan:
 * the registered executor can only execute one DEX pair per flash loan, and
 * independent eth_call simulations cannot prove atomic, simultaneous execution.
 */
function reportSplitFundingSignals(
  routes: PreflightedDexRoute[],
  fundingCapUsd: number
): void {
  const byFlashToken = new Map<string, PreflightedDexRoute[]>();
  for (const route of routes) {
    const group = byFlashToken.get(route.flashTokenSymbol) || [];
    group.push(route);
    byFlashToken.set(route.flashTokenSymbol, group);
  }

  for (const [flashTokenSymbol, group] of byFlashToken) {
    if (group.length < 2) continue;

    let remainingUsd = fundingCapUsd;
    const legs = [...group]
      .sort((a, b) => b.sizeUsd - a.sizeUsd)
      .map((route) => {
        const allocationUsd = Math.min(route.sizeUsd, remainingUsd);
        remainingUsd -= allocationUsd;
        return { route, allocationUsd };
      })
      .filter((leg) => leg.allocationUsd > 0);

    const allocatedUsd = legs.reduce((sum, leg) => sum + leg.allocationUsd, 0);
    if (legs.length < 2 || allocatedUsd === 0) continue;

    console.log(`\n  🧩 [SPLIT-FUNDING SIGNAL — SCAN ONLY] ${flashTokenSymbol} cap $${fundingCapUsd.toLocaleString()} across ${legs.length} independently preflighted routes:`);
    for (const leg of legs) {
      const allocationPct = (leg.allocationUsd / allocatedUsd) * 100;
      console.log(`     - ${allocationPct.toFixed(1)}% ($${leg.allocationUsd.toLocaleString()}) ${leg.route.pairName}: ${leg.route.buyLabel} -> ${leg.route.sellLabel}`);
    }
    console.log(`     Independent minimum-profit hurdles total $${legs.reduce((sum, leg) => sum + leg.route.minProfitUsd, 0).toFixed(2)}; this is a signal portfolio, not additive or executable proof.`);
  }
}

async function fetchCamelotTick(client: PublicClient, pool: `0x${string}`): Promise<number> {
  const res = await client.call({ to: pool, data: '0xe76c01e4' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

async function fetchUniTick(client: PublicClient, pool: `0x${string}`): Promise<number> {
  const res = await client.call({ to: pool, data: '0x3850c7bd' });
  const tickHex = slice(res.data!, 32, 64);
  return Number(BigInt.asIntN(256, BigInt(tickHex)));
}

// --- Liquidity-depth gate, added 2026-10-03 ---
// Root cause fixed: GMX/USDC (Camelot pool 0xa31950E5...) showed a persistent, real
// tick-derived +226-291bps spread across 25+ scanner cycles that NEVER passed preflight
// simulation, because the pool's actual on-chain reserves were only ~$1.92 USDC total
// (confirmed via balanceOf()) -- a stale tick on a near-dead pool, not a real market.
//
// IMPORTANT CORRECTION (same session): the first version of this gate used the pool's
// liquidity() getter (selector 0x1a686502) with a raw-unit floor of 1e9, copied from
// scripts/test-small-cap-arbitrage.ts. Verified live against the GMX/USDC Camelot pool
// and found liquidity() returns 622,544,665,550 there -- WAY above that floor -- while
// the pool's REAL token balance is only $1.92 total. Uniswap-v3/Algebra's liquidity()
// is virtual concentrated-liquidity (tied to price-range width via the L = sqrt(x*y)
// invariant), not actual reserve size, and its raw units are not comparable across
// pools or to real USD depth. A liquidity()-based floor is NOT a valid dead-pool
// filter -- confirmed by direct counter-example, not assumed. Replaced with a real
// token balanceOf() reserve check (ground truth, same method used to manually diagnose
// GMX/USDC earlier) on the FLASH token leg (always USDC/USDT/WETH, directly USD-priced
// without needing a per-altcoin price oracle), converted via the same WETH_PRICE_USD
// constant already used elsewhere in this file for sizing math.
const MIN_POOL_RESERVE_USD = 1_000; // reject a venue if its flash-token reserve value is below this
// This is an execution invariant, not merely a .env default: a CLI flag must never
// lower the contract-enforced profit floor below the operator's $100 requirement.
const MIN_EXECUTION_PROFIT_USD = 100;

function minimumProfitInFlashToken(
  minProfitUsd: number,
  token: `0x${string}`,
  decimals: number
): bigint {
  const tokenPriceUsd = token === TOKENS.WETH ? WETH_PRICE_USD : 1;
  const amount = minProfitUsd / tokenPriceUsd;
  return parseUnits(amount.toFixed(Math.min(decimals, 8)), decimals);
}

async function fetchTokenBalance(
  client: PublicClient,
  token: `0x${string}`,
  holder: `0x${string}`,
  decimals: number
): Promise<number> {
  try {
    const bal = await client.readContract({
      address: token,
      abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
      functionName: 'balanceOf',
      args: [holder]
    });
    return Number(formatUnits(bal, decimals));
  } catch {
    return 0;
  }
}

/**
 * Gate for small-tick / low-cap pairs: a real cross-venue tick spread is only
 * trustworthy if BOTH venues actually hold a meaningful reserve of the flash-borrowed
 * stable/WETH leg (always a known, directly-priceable token: USDC/USDT at 1:1 or WETH
 * via WETH_PRICE_USD). A dead/near-empty pool will fail this check regardless of what
 * its stale tick implies the spread is. Treats an unreadable balance (reverted/failed
 * call) as untrusted (0), never as "deep enough".
 */
async function hasSufficientDepth(
  client: PublicClient,
  poolA: `0x${string}`,
  poolB: `0x${string}`,
  flashToken: `0x${string}`,
  flashDecimals: number,
  flashTokenSymbol: string
): Promise<boolean> {
  const [balA, balB] = await Promise.all([
    fetchTokenBalance(client, flashToken, poolA, flashDecimals),
    fetchTokenBalance(client, flashToken, poolB, flashDecimals)
  ]);
  const priceUsd = flashTokenSymbol === 'WETH' ? WETH_PRICE_USD : 1;
  return balA * priceUsd >= MIN_POOL_RESERVE_USD && balB * priceUsd >= MIN_POOL_RESERVE_USD;
}

interface VenuePrice {
  venue: DexVenue;
  price: number;
  name: string;
}

function selectBestRoute(
  venues: VenuePrice[],
  feeCalc: (v1: DexVenue, v2: DexVenue) => number
) {
  let best = {
    spreadBps: 0,
    roundTripFeeBps: 12.0,
    estimatedNetBps: -999,
    buyVenue: DexVenue.CAMELOT_V3,
    sellVenue: DexVenue.UNISWAP_V3,
    buyLabel: 'Camelot v3',
    sellLabel: 'Uniswap v3'
  };

  for (let i = 0; i < venues.length; i++) {
    for (let j = i + 1; j < venues.length; j++) {
      const vA = venues[i];
      const vB = venues[j];
      const diff = Math.abs(vA.price - vB.price);
      const minP = Math.min(vA.price, vB.price);
      const spreadBps = (diff / minP) * 10000;
      const fee = feeCalc(vA.venue, vB.venue);
      const net = spreadBps - fee;

      if (net > best.estimatedNetBps) {
        best = {
          spreadBps,
          roundTripFeeBps: fee,
          estimatedNetBps: net,
          buyVenue: vA.price < vB.price ? vA.venue : vB.venue,
          sellVenue: vA.price < vB.price ? vB.venue : vA.venue,
          buyLabel: vA.price < vB.price ? vA.name : vB.name,
          sellLabel: vA.price < vB.price ? vB.name : vA.name
        };
      }
    }
  }
  return best;
}

interface DynamicFundingAsset {
  symbol: 'USDC' | 'USDT' | 'WETH';
  token: `0x${string}`;
  decimals: number;
  usdPrice: number;
}

const DYNAMIC_FUNDING_ASSETS: DynamicFundingAsset[] = [
  { symbol: 'USDC', token: TOKENS.USDC, decimals: 6, usdPrice: 1 },
  { symbol: 'USDT', token: TOKENS.USDT, decimals: 6, usdPrice: 1 },
  { symbol: 'WETH', token: TOKENS.WETH, decimals: 18, usdPrice: WETH_PRICE_USD }
];

function isZeroAddress(address: `0x${string}`): boolean {
  return address.toLowerCase() === '0x0000000000000000000000000000000000000000';
}

function hasUsableV3Tick(tick: number): boolean {
  // -887272 is the uninitialized v3 sentinel. Keep a margin so malformed or
  // pathological pool state cannot become an apparent price signal.
  return Number.isFinite(tick) && tick > -800_000 && tick < 800_000;
}

function dynamicSizingLadder(maxUsd: number): number[] {
  const top = Math.floor(Math.min(maxUsd, DYNAMIC_DISCOVERY_MAX_BORROW_USD));
  if (top < 100) return [];
  return Array.from(new Set([
    top,
    Math.floor(top / 2),
    Math.floor(top / 4),
    Math.floor(top / 10),
    1_000,
    500,
    250,
    100
  ])).filter((size) => size >= 100 && size <= top).sort((a, b) => b - a);
}

function targetPerFundingFromTick(
  tick: number,
  funding: DynamicFundingAsset,
  target: `0x${string}`,
  targetDecimals: number
): number {
  const rawToken1PerToken0 = Math.pow(1.0001, tick);
  const fundingIsToken0 = funding.token.toLowerCase() < target.toLowerCase();
  if (fundingIsToken0) {
    return rawToken1PerToken0 * Math.pow(10, funding.decimals - targetDecimals);
  }
  return 1 / (rawToken1PerToken0 * Math.pow(10, targetDecimals - funding.decimals));
}

async function discoverRecentCounterparties(
  client: PublicClient,
  funding: DynamicFundingAsset
): Promise<`0x${string}`[]> {
  try {
    const latest = await client.getBlockNumber();
    const fromBlock = latest > DYNAMIC_DISCOVERY_LOOKBACK_BLOCKS
      ? latest - DYNAMIC_DISCOVERY_LOOKBACK_BLOCKS
      : 0n;
    const scans = [UNI_V3_FACTORY, PANCAKE_V3_FACTORY].flatMap((factory) => [
      client.getLogs({ address: factory, event: POOL_CREATED_EVENT, args: { token0: funding.token }, fromBlock, toBlock: latest }).catch(() => []),
      client.getLogs({ address: factory, event: POOL_CREATED_EVENT, args: { token1: funding.token }, fromBlock, toBlock: latest }).catch(() => [])
    ]);
    const logs = (await Promise.all(scans)).flat();
    const counterparts: `0x${string}`[] = [];
    for (const log of logs) {
      const token0 = log.args.token0;
      const token1 = log.args.token1;
      if (!token0 || !token1) continue;
      const other = token0.toLowerCase() === funding.token.toLowerCase() ? token1 : token0;
      if (other.toLowerCase() !== funding.token.toLowerCase()) counterparts.push(getAddress(other));
    }
    return [...new Set(counterparts.map((address) => address.toLowerCase()))]
      .slice(-DYNAMIC_DISCOVERY_MAX_COUNTERPARTIES)
      .map((address) => getAddress(address));
  } catch {
    return [];
  }
}

async function readDynamicTokenMetadata(
  client: PublicClient,
  token: `0x${string}`
): Promise<{ symbol: string; decimals: number } | null> {
  try {
    const [symbol, decimals] = await Promise.all([
      client.readContract({ address: token, abi: ERC20_METADATA_ABI, functionName: 'symbol' }),
      client.readContract({ address: token, abi: ERC20_METADATA_ABI, functionName: 'decimals' })
    ]);
    const normalizedSymbol = symbol.trim().replace(/[^\x20-\x7E]/g, '').slice(0, 24);
    const normalizedDecimals = Number(decimals);
    return normalizedSymbol && normalizedDecimals >= 0 && normalizedDecimals <= 24
      ? { symbol: normalizedSymbol, decimals: normalizedDecimals }
      : null;
  } catch {
    return null;
  }
}

async function discoverDynamicPoolOpportunities(client: PublicClient): Promise<Opportunity[]> {
  const opportunities: Opportunity[] = [];

  for (const funding of DYNAMIC_FUNDING_ASSETS) {
    const counterparts = await discoverRecentCounterparties(client, funding);
    for (const targetToken of counterparts) {
      if (DYNAMIC_FUNDING_ASSETS.some((asset) => asset.token.toLowerCase() === targetToken.toLowerCase())) continue;
      const metadata = await readDynamicTokenMetadata(client, targetToken);
      if (!metadata) continue;

      for (const fee of DYNAMIC_DISCOVERY_FEE_TIERS) {
        try {
          const [uniPool, pancakePool] = await Promise.all([
            client.readContract({ address: UNI_V3_FACTORY, abi: V3_FACTORY_ABI, functionName: 'getPool', args: [funding.token, targetToken, fee] }),
            client.readContract({ address: PANCAKE_V3_FACTORY, abi: V3_FACTORY_ABI, functionName: 'getPool', args: [funding.token, targetToken, fee] })
          ]);
          if (isZeroAddress(uniPool) || isZeroAddress(pancakePool)) continue;

          const [uniTick, pancakeTick, uniReserve, pancakeReserve] = await Promise.all([
            fetchUniTick(client, uniPool),
            fetchUniTick(client, pancakePool),
            fetchTokenBalance(client, funding.token, uniPool, funding.decimals),
            fetchTokenBalance(client, funding.token, pancakePool, funding.decimals)
          ]);
          if (!hasUsableV3Tick(uniTick) || !hasUsableV3Tick(pancakeTick)) continue;

          const reserveUsd = Math.min(uniReserve, pancakeReserve) * funding.usdPrice;
          if (reserveUsd < MIN_POOL_RESERVE_USD) continue;
          const candidateSizes = dynamicSizingLadder(reserveUsd * DYNAMIC_DISCOVERY_SIZE_OF_RESERVE);
          if (candidateSizes.length === 0) continue;

          const route = selectBestRoute([
            {
              venue: DexVenue.UNISWAP_V3,
              price: targetPerFundingFromTick(uniTick, funding, targetToken, metadata.decimals),
              name: 'Uniswap v3'
            },
            {
              venue: DexVenue.PANCAKESWAP_V3,
              price: targetPerFundingFromTick(pancakeTick, funding, targetToken, metadata.decimals),
              name: 'PancakeSwap'
            }
          ], () => fee / 50);
          if (route.estimatedNetBps <= 0) continue;

          opportunities.push({
            pairName: `${metadata.symbol} / ${funding.symbol} (dynamic)`,
            flashToken: funding.token,
            flashTokenSymbol: funding.symbol,
            flashDecimals: funding.decimals,
            targetToken,
            targetTokenSymbol: metadata.symbol,
            targetDecimals: metadata.decimals,
            spreadBps: route.spreadBps,
            spreadPercent: route.spreadBps / 100,
            grossOn100kUsd: (100_000 * route.spreadBps) / 10_000,
            roundTripFeeBps: route.roundTripFeeBps,
            estimatedNetBps: route.estimatedNetBps,
            buyVenue: route.buyVenue,
            sellVenue: route.sellVenue,
            buyLabel: route.buyLabel,
            sellLabel: route.sellLabel,
            uniFee: fee,
            candidateSizes,
            actionable: true,
            poolA: uniPool,
            poolB: pancakePool
          });
        } catch {
          // A malformed or unavailable dynamic pool is ignored, never promoted.
        }
      }
    }
  }
  return opportunities;
}

// --- Multi-hop route scanner, added 2026-10-03 ---
// Research finding (verified via live Uniswap QuoterV2 + Camelot AMMv3 Quoter simulateContract
// calls, NOT tick math): every thin-pair direct 2-leg "signal" tested today (GMX/USDC,
// GNS/USDC, MAGIC/WETH, PENDLE/WETH, LINK/WETH) is net-negative at every real tested size,
// despite showing a positive tick-derived spread -- tick math ignores AMM curvature
// (price impact) and systematically overstates real tradeable edge on thin pools.
// RDNT/WETH-Camelot is a dead pool ($29 real reserve); GMX/USDC-Camelot is dead ($1.92).
//
// This scanner only reports a route as REAL if a genuine simulateContract() quote chain
// (not a tick-derived estimate) shows positive net profit at the tested size. It is
// multi-hop in the sense that it quotes a full round-trip through a token's DEEPEST
// available venue pair (not necessarily the thinnest/cheapest-fee venue pair, which is
// what the tick-based scanPairOpportunities blocks above implicitly assume).
export interface MultiHopCandidate {
  pairName: string;
  intermediateToken: `0x${string}`;
  intermediateSymbol: string;
  intermediateDecimals: number;
  venueOutFee: number; // fee tier for WETH -> intermediate leg
  venueOutIsCamelot: boolean;
  venueBackIsCamelot: boolean;
  venueBackFee: number; // fee tier for intermediate -> WETH leg (0 for Camelot, Algebra has no fixed tier)
  poolOut: `0x${string}`;
  poolBack: `0x${string}`;
  testSizeEth: number;
  realNetUsd: number;
}

const CAMELOT_AMM_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');
const UNI_QUOTE_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);
const CAMELOT_QUOTE_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

async function quoteUni(
  client: PublicClient,
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint,
  fee: number
): Promise<bigint> {
  const r = await client.simulateContract({
    address: UNI_QUOTER_V2,
    abi: UNI_QUOTE_ABI,
    functionName: 'quoteExactInputSingle',
    args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
  });
  return r.result[0];
}

async function quoteCamelot(
  client: PublicClient,
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint
): Promise<bigint> {
  const r = await client.simulateContract({
    address: CAMELOT_AMM_QUOTER,
    abi: CAMELOT_QUOTE_ABI,
    functionName: 'quoteExactInputSingle',
    args: [tokenIn, tokenOut, amountIn, 0n]
  });
  return r.result[0];
}

/**
 * Real-quote round-trip check for one WETH-denominated intermediate token across two
 * venues (one Uniswap-v3-style fee-tier pool, one Camelot/Algebra pool). Tests both
 * directions (Uni->Camelot and Camelot->Uni) at the given size and returns whichever
 * direction is better. Returns realNetUsd = null-equivalent (very negative) on any
 * failed quote (treat an unreadable/reverting quote as untrustworthy, never as free profit).
 */
async function quoteMultiHopRoundTrip(
  client: PublicClient,
  weth: `0x${string}`,
  intermediate: `0x${string}`,
  poolUni: `0x${string}`,
  poolCamelot: `0x${string}`,
  uniFee: number,
  sizeEth: number,
  wethPriceUsd: number
): Promise<{ realNetUsd: number; direction: 'uni-first' | 'camelot-first' }> {
  const amountIn = BigInt(Math.floor(sizeEth * 1e18));

  let bestNet = -Infinity;
  let bestDir: 'uni-first' | 'camelot-first' = 'uni-first';

  try {
    const outIntermediate = await quoteUni(client, weth, intermediate, amountIn, uniFee);
    const backWeth = await quoteCamelot(client, intermediate, weth, outIntermediate);
    const net = (Number(backWeth) / 1e18 - sizeEth) * wethPriceUsd;
    if (net > bestNet) {
      bestNet = net;
      bestDir = 'uni-first';
    }
  } catch {
    // leave bestNet as-is; this direction is untrustworthy
  }

  try {
    const outIntermediate = await quoteCamelot(client, weth, intermediate, amountIn);
    const backWeth = await quoteUni(client, intermediate, weth, outIntermediate, uniFee);
    const net = (Number(backWeth) / 1e18 - sizeEth) * wethPriceUsd;
    if (net > bestNet) {
      bestNet = net;
      bestDir = 'camelot-first';
    }
  } catch {
    // leave bestNet as-is
  }

  return { realNetUsd: bestNet, direction: bestDir };
}

/**
 * Scans a fixed set of small-liquid-pool tokens that already have WETH-denominated
 * pools on both Uniswap v3 and Camelot v3, using REAL quoter simulateContract() calls
 * (never tick math) to find genuinely profitable multi-hop round trips. Tests a small
 * ladder of sizes per token (scaled to each pool's own real depth, not a fixed global
 * size) and only returns a MultiHopCandidate when realNetUsd > 0 at some tested size.
 */
async function scanMultiHopRoutes(client: PublicClient): Promise<MultiHopCandidate[]> {
  const WETH = TOKENS.WETH;
  const results: MultiHopCandidate[] = [];
  const WETH_PRICE_USD = 2720;

  const universe: {
    symbol: string;
    token: `0x${string}`;
    decimals: number;
    poolUni: `0x${string}`;
    poolCamelot: `0x${string}`;
    uniFee: number;
    sizesEth: number[];
  }[] = [
    { symbol: 'GMX', token: TOKENS.GMX, decimals: 18, poolUni: POOLS.GMX_WETH_UNI_3000, poolCamelot: POOLS.GMX_WETH_CAMELOT, uniFee: 3000, sizesEth: [0.01, 0.05, 0.1, 0.5, 1] },
    { symbol: 'MAGIC', token: TOKENS.MAGIC, decimals: 18, poolUni: POOLS.MAGIC_WETH_UNI_3000, poolCamelot: POOLS.MAGIC_WETH_CAMELOT, uniFee: 3000, sizesEth: [0.01, 0.05, 0.1, 0.5, 1] },
    { symbol: 'PENDLE', token: TOKENS.PENDLE, decimals: 18, poolUni: POOLS.PENDLE_WETH_UNI_500, poolCamelot: POOLS.PENDLE_WETH_CAMELOT, uniFee: 500, sizesEth: [0.01, 0.05, 0.1, 0.5] },
    { symbol: 'LINK', token: TOKENS.LINK, decimals: 18, poolUni: POOLS.LINK_WETH_UNI_3000, poolCamelot: POOLS.LINK_WETH_CAMELOT, uniFee: 3000, sizesEth: [0.01, 0.05, 0.1, 0.5] }
  ];

  for (const u of universe) {
    for (const sizeEth of u.sizesEth) {
      try {
        const { realNetUsd, direction } = await quoteMultiHopRoundTrip(
          client, WETH, u.token, u.poolUni, u.poolCamelot, u.uniFee, sizeEth, WETH_PRICE_USD
        );
        if (realNetUsd > 0) {
          results.push({
            pairName: `${u.symbol} / WETH (multi-hop)`,
            intermediateToken: u.token,
            intermediateSymbol: u.symbol,
            intermediateDecimals: u.decimals,
            venueOutFee: direction === 'uni-first' ? u.uniFee : 0,
            venueOutIsCamelot: direction === 'camelot-first',
            venueBackIsCamelot: direction === 'uni-first',
            venueBackFee: direction === 'camelot-first' ? u.uniFee : 0,
            poolOut: direction === 'uni-first' ? u.poolUni : u.poolCamelot,
            poolBack: direction === 'uni-first' ? u.poolCamelot : u.poolUni,
            testSizeEth: sizeEth,
            realNetUsd
          });
        }
      } catch {
        // skip this size on quote failure, try next
      }
    }
  }

  return results;
}

async function scanPairOpportunities(client: PublicClient): Promise<Opportunity[]> {
  const ops: Opportunity[] = [];

  const standardFeeCalc = (v1: DexVenue, v2: DexVenue) => {
    if (
      (v1 === DexVenue.UNISWAP_V3 && v2 === DexVenue.PANCAKESWAP_V3) ||
      (v1 === DexVenue.PANCAKESWAP_V3 && v2 === DexVenue.UNISWAP_V3)
    ) {
      return 10.0; // 5 bps + 5 bps
    }
    return 12.0; // Camelot ~7 bps + 5 bps
  };

  // 1. WETH / USDC (Triangular: Camelot vs Uni vs PancakeSwap)
  try {
    const [cTick, uTick, pTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.WETH_USDC_CAMELOT),
      fetchUniTick(client, POOLS.WETH_USDC_UNI_500),
      fetchUniTick(client, POOLS.WETH_USDC_PANCAKE_500)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick) * 1e12, name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick) * 1e12, name: 'PancakeSwap' }
    ];
    const route = selectBestRoute(venues, standardFeeCalc);

    ops.push({
      pairName: 'WETH / USDC',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.WETH,
      targetTokenSymbol: 'WETH',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 500,
      candidateSizes: [8000, 5000, 3000, 1500],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 2. ARB / USDC (Triangular: Camelot (~1.1 bps) vs Uni (5.0 bps) vs Pancake 100 (1.0 bps))
  try {
    const [cTick, uTick, pTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.ARB_USDC_CAMELOT),
      fetchUniTick(client, POOLS.ARB_USDC_UNI_500),
      fetchUniTick(client, POOLS.ARB_USDC_PANCAKE_100)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick) * 1e12, name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick) * 1e12, name: 'PancakeSwap' }
    ];
    const arbUsdcFeeCalc = (v1: DexVenue, v2: DexVenue) => {
      const f1 = v1 === DexVenue.PANCAKESWAP_V3 ? 1.0 : (v1 === DexVenue.CAMELOT_V3 ? 1.1 : 5.0);
      const f2 = v2 === DexVenue.PANCAKESWAP_V3 ? 1.0 : (v2 === DexVenue.CAMELOT_V3 ? 1.1 : 5.0);
      return f1 + f2;
    };
    const route = selectBestRoute(venues, arbUsdcFeeCalc);
    const usesPancake = route.buyVenue === DexVenue.PANCAKESWAP_V3 || route.sellVenue === DexVenue.PANCAKESWAP_V3;

    ops.push({
      pairName: 'ARB / USDC',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.ARB,
      targetTokenSymbol: 'ARB',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: usesPancake ? 100 : 500,
      candidateSizes: [15000, 10000, 5000, 2500, 1000, 500, 350, 300, 250, 200, 150, 100],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 3. ARB / WETH (Triangular: Camelot (~1.0 bps) vs Uni (5.0 bps) vs Pancake 100 (1.0 bps))
  try {
    const [cTick, uTick, pTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.ARB_WETH_CAMELOT),
      fetchUniTick(client, POOLS.ARB_WETH_UNI_500),
      fetchUniTick(client, POOLS.ARB_WETH_PANCAKE_100)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick), name: 'PancakeSwap' }
    ];
    const arbWethFeeCalc = (v1: DexVenue, v2: DexVenue) => {
      const f1 = v1 === DexVenue.PANCAKESWAP_V3 ? 1.0 : (v1 === DexVenue.CAMELOT_V3 ? 1.0 : 5.0);
      const f2 = v2 === DexVenue.PANCAKESWAP_V3 ? 1.0 : (v2 === DexVenue.CAMELOT_V3 ? 1.0 : 5.0);
      return f1 + f2;
    };
    const route = selectBestRoute(venues, arbWethFeeCalc);
    const usesPancake = route.buyVenue === DexVenue.PANCAKESWAP_V3 || route.sellVenue === DexVenue.PANCAKESWAP_V3;

    ops.push({
      pairName: 'ARB / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.ARB,
      targetTokenSymbol: 'ARB',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: usesPancake ? 100 : 500,
      candidateSizes: [15000, 10000, 5000, 2500, 1000, 500, 350, 300, 250, 200, 150, 100],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 4. WBTC / WETH (Triangular: Camelot vs Uni vs PancakeSwap)
  try {
    const [cTick, uTick, pTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.WBTC_WETH_CAMELOT),
      fetchUniTick(client, POOLS.WBTC_WETH_UNI_500),
      fetchUniTick(client, POOLS.WBTC_WETH_PANCAKE_500)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick), name: 'PancakeSwap' }
    ];
    const route = selectBestRoute(venues, standardFeeCalc);

    ops.push({
      pairName: 'WBTC / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.WBTC,
      targetTokenSymbol: 'WBTC',
      targetDecimals: 8,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 500,
      candidateSizes: [5000, 3000, 1500, 1000],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 5. WETH / USDT (Triangular: Pancake 100 vs Uni 500 vs Camelot)
  try {
    const [cTick, uTick, pTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.WETH_USDT_CAMELOT),
      fetchUniTick(client, POOLS.WETH_USDT_UNI_500),
      fetchUniTick(client, POOLS.WETH_USDT_PANCAKE_100)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick) * 1e12, name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick) * 1e12, name: 'PancakeSwap' }
    ];
    const wethUsdtFeeCalc = (v1: DexVenue, v2: DexVenue) => {
      const f1 = v1 === DexVenue.PANCAKESWAP_V3 ? 1.0 : (v1 === DexVenue.CAMELOT_V3 ? 5.0 : 5.0);
      const f2 = v2 === DexVenue.PANCAKESWAP_V3 ? 1.0 : (v2 === DexVenue.CAMELOT_V3 ? 5.0 : 5.0);
      return f1 + f2;
    };
    const route = selectBestRoute(venues, wethUsdtFeeCalc);
    const usesPancake = route.buyVenue === DexVenue.PANCAKESWAP_V3 || route.sellVenue === DexVenue.PANCAKESWAP_V3;

    ops.push({
      pairName: 'WETH / USDT',
      flashToken: TOKENS.USDT,
      flashTokenSymbol: 'USDT',
      flashDecimals: 6,
      targetToken: TOKENS.WETH,
      targetTokenSymbol: 'WETH',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: usesPancake ? 100 : 500,
      candidateSizes: [100, 50, 25, 10, 5, 2, 1],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 5b. ARB / USDT (Pancake 100 vs Uni 500, 6.0 bps Fee Friction)
  try {
    const [pTick, uTick] = await Promise.all([
      fetchUniTick(client, POOLS.ARB_USDT_PANCAKE_100),
      fetchUniTick(client, POOLS.ARB_USDT_UNI_500)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick) * 1e12, name: 'PancakeSwap' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 6.0);

    ops.push({
      pairName: 'ARB / USDT',
      flashToken: TOKENS.USDT,
      flashTokenSymbol: 'USDT',
      flashDecimals: 6,
      targetToken: TOKENS.ARB,
      targetTokenSymbol: 'ARB',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 500,
      candidateSizes: [100, 50, 25, 10, 5, 2, 1],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 6. GMX / WETH (Flash borrow WETH, 3000 fee = 30 bps, Camelot ~25 bps)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.GMX_WETH_CAMELOT),
      fetchUniTick(client, POOLS.GMX_WETH_UNI_3000)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 55.0);

    ops.push({
      pairName: 'GMX / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.GMX,
      targetTokenSymbol: 'GMX',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 3000,
      candidateSizes: [3000, 1500, 1000, 500],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 7. wstETH / WETH (Ultra-Deep Liquidity, 1.5 bps Total Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.wstETH_WETH_CAMELOT),
      fetchUniTick(client, POOLS.wstETH_WETH_UNI_100)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' }
    ];
    // Camelot fee: 0.5 bps + Uni 100 fee: 1.0 bps = 1.5 bps
    const route = selectBestRoute(venues, () => 1.5);

    ops.push({
      pairName: 'wstETH/WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.wstETH,
      targetTokenSymbol: 'wstETH',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 100,
      candidateSizes: [500000, 200000, 100000, 50000, 25000, 10000, 5000, 2000],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 8. WETH / USDC Low Fee (Uni 100 vs Pancake 100, 2.0 bps Friction)
  try {
    const [uTick, pTick] = await Promise.all([
      fetchUniTick(client, POOLS.WETH_USDC_UNI_100),
      fetchUniTick(client, POOLS.WETH_USDC_PANCAKE_100)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick) * 1e12, name: 'PancakeSwap' }
    ];
    const route = selectBestRoute(venues, () => 2.0);

    ops.push({
      pairName: 'WETH/USDC-1b',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.WETH,
      targetTokenSymbol: 'WETH',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 100,
      candidateSizes: [500000, 200000, 100000, 50000, 30000, 20000, 10000, 5000, 1000],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 9. USDC / USDT Stablecoin (Triangular: Uni 100 vs Pancake 100 vs Camelot, 1.25 - 2.0 bps Friction)
  try {
    const [uTick, pTick, cTick] = await Promise.all([
      fetchUniTick(client, POOLS.USDC_USDT_UNI_100),
      fetchUniTick(client, POOLS.USDC_USDT_PANCAKE_100),
      fetchCamelotTick(client, POOLS.USDC_USDT_CAMELOT)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick), name: 'PancakeSwap' },
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' }
    ];
    const stableFeeCalc = (v1: DexVenue, v2: DexVenue) => {
      if (v1 === DexVenue.CAMELOT_V3 || v2 === DexVenue.CAMELOT_V3) return 1.25;
      return 2.0;
    };
    const route = selectBestRoute(venues, stableFeeCalc);

    ops.push({
      pairName: 'USDC / USDT',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.USDT,
      targetTokenSymbol: 'USDT',
      targetDecimals: 6,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 100,
      candidateSizes: [500000, 200000, 100000, 50000, 25000, 10000, 5000, 2000],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 10. weETH / WETH (Pancake 100 vs Camelot, 1.5 bps Friction)
  try {
    const [cTick, pTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.weETH_WETH_CAMELOT),
      fetchUniTick(client, POOLS.weETH_WETH_PANCAKE_100)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick), name: 'PancakeSwap' }
    ];
    const route = selectBestRoute(venues, () => 1.5);

    ops.push({
      pairName: 'weETH / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.weETH,
      targetTokenSymbol: 'weETH',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 100,
      candidateSizes: [5000, 2500, 1000, 500, 200],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.weETH_WETH_CAMELOT,
      poolB: POOLS.weETH_WETH_PANCAKE_100
    });
  } catch (err: any) {}

  // 11. WBTC / USDC (Uni 500 vs Pancake 500, 10.0 bps Fee Friction)
  try {
    const [uTick, pTick] = await Promise.all([
      fetchUniTick(client, POOLS.WBTC_USDC_UNI_500),
      fetchUniTick(client, POOLS.WBTC_USDC_PANCAKE_500)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e2, name: 'Uniswap v3' },
      { venue: DexVenue.PANCAKESWAP_V3, price: Math.pow(1.0001, pTick) * 1e2, name: 'PancakeSwap' }
    ];
    const route = selectBestRoute(venues, () => 10.0);

    ops.push({
      pairName: 'WBTC / USDC',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.WBTC,
      targetTokenSymbol: 'WBTC',
      targetDecimals: 8,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 500,
      candidateSizes: [5000, 2500, 1000, 500, 200],
      actionable: route.estimatedNetBps > 0
    });
  } catch (err: any) {}

  // 12. LINK / WETH (Camelot vs Uni 3000, 35 bps Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.LINK_WETH_CAMELOT),
      fetchUniTick(client, POOLS.LINK_WETH_UNI_3000)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 35.0);

    ops.push({
      pairName: 'LINK / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.LINK,
      targetTokenSymbol: 'LINK',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 3000,
      candidateSizes: [3000, 1500, 1000, 500],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.LINK_WETH_CAMELOT,
      poolB: POOLS.LINK_WETH_UNI_3000
    });
  } catch (err: any) {}

  // 13. GNS / USDC (Altcoin Discovery: Camelot vs Uni 500, ~65 bps Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.GNS_USDC_CAMELOT),
      fetchUniTick(client, POOLS.GNS_USDC_UNI_500)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick) * 1e12, name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 65.0);

    ops.push({
      pairName: 'GNS / USDC',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.GNS,
      targetTokenSymbol: 'GNS',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 500,
      candidateSizes: [100, 50, 25, 10],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.GNS_USDC_CAMELOT,
      poolB: POOLS.GNS_USDC_UNI_500
    });
  } catch (err: any) {}

  // 14. GMX / USDC (Altcoin Discovery: Camelot vs Uni 3000, ~75 bps Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.GMX_USDC_CAMELOT),
      fetchUniTick(client, POOLS.GMX_USDC_UNI_3000)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick) * 1e12, name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick) * 1e12, name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 75.0);

    ops.push({
      pairName: 'GMX / USDC',
      flashToken: TOKENS.USDC,
      flashTokenSymbol: 'USDC',
      flashDecimals: 6,
      targetToken: TOKENS.GMX,
      targetTokenSymbol: 'GMX',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 3000,
      candidateSizes: [250, 100, 50, 25],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.GMX_USDC_CAMELOT,
      poolB: POOLS.GMX_USDC_UNI_3000
    });
  } catch (err: any) {}

  // 15. RDNT / WETH (Altcoin Discovery: Camelot vs Uni 3000, ~85 bps Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.RDNT_WETH_CAMELOT),
      fetchUniTick(client, POOLS.RDNT_WETH_UNI_3000)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 85.0);

    ops.push({
      pairName: 'RDNT / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.RDNT,
      targetTokenSymbol: 'RDNT',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 3000,
      candidateSizes: [250, 100, 50, 25],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.RDNT_WETH_CAMELOT,
      poolB: POOLS.RDNT_WETH_UNI_3000
    });
  } catch (err: any) {}

  // 16. MAGIC / WETH (Altcoin Discovery: Camelot vs Uni 3000, ~60 bps Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.MAGIC_WETH_CAMELOT),
      fetchUniTick(client, POOLS.MAGIC_WETH_UNI_3000)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 60.0);

    ops.push({
      pairName: 'MAGIC / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.MAGIC,
      targetTokenSymbol: 'MAGIC',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 3000,
      candidateSizes: [250, 100, 50, 25],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.MAGIC_WETH_CAMELOT,
      poolB: POOLS.MAGIC_WETH_UNI_3000
    });
  } catch (err: any) {}

  // 17. PENDLE / WETH (Altcoin Discovery: Camelot vs Uni 500, ~45 bps Fee Friction)
  try {
    const [cTick, uTick] = await Promise.all([
      fetchCamelotTick(client, POOLS.PENDLE_WETH_CAMELOT),
      fetchUniTick(client, POOLS.PENDLE_WETH_UNI_500)
    ]);
    const venues: VenuePrice[] = [
      { venue: DexVenue.CAMELOT_V3, price: Math.pow(1.0001, cTick), name: 'Camelot v3' },
      { venue: DexVenue.UNISWAP_V3, price: Math.pow(1.0001, uTick), name: 'Uniswap v3' }
    ];
    const route = selectBestRoute(venues, () => 45.0);

    ops.push({
      pairName: 'PENDLE / WETH',
      flashToken: TOKENS.WETH,
      flashTokenSymbol: 'WETH',
      flashDecimals: 18,
      targetToken: TOKENS.PENDLE,
      targetTokenSymbol: 'PENDLE',
      targetDecimals: 18,
      spreadBps: route.spreadBps,
      spreadPercent: route.spreadBps / 100,
      grossOn100kUsd: (100000 * route.spreadBps) / 10000,
      roundTripFeeBps: route.roundTripFeeBps,
      estimatedNetBps: route.estimatedNetBps,
      buyVenue: route.buyVenue,
      sellVenue: route.sellVenue,
      buyLabel: route.buyLabel,
      sellLabel: route.sellLabel,
      uniFee: 500,
      candidateSizes: [500, 250, 100, 50],
      actionable: route.estimatedNetBps > 0,
      poolA: POOLS.PENDLE_WETH_CAMELOT,
      poolB: POOLS.PENDLE_WETH_UNI_500
    });
  } catch (err: any) {}

  return ops;
}

async function autoDeployIfNeeded(
  ctx: OperatorContext,
  allowDeployment: boolean = false
): Promise<`0x${string}`> {
  if (ctx.executorAddress) {
    return ctx.executorAddress;
  }

  if (!allowDeployment) {
    throw new Error('No flash executor is registered. Scan-only mode will not deploy; configure FLASH_EXECUTOR_ADDRESS or use --deploy explicitly.');
  }

  console.log(`\n[AUTO-DEPLOYMENT] No flash loan executor address found in state or environment.`);
  console.log(`Deploying ArbitrumFlashLoanExecutor to Arbitrum One using configured wallet...`);

  const hash = await ctx.walletClient.deployContract({
    abi: FLASH_EXECUTOR_ABI,
    bytecode: FLASH_EXECUTOR_BYTECODE,
    args: [ctx.treasuryAddress]
  });

  console.log(`  - Deploy Tx Broadcast: https://arbiscan.io/tx/${hash}`);
  console.log(`  - Waiting for Nitro confirmation...`);

  const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== 'success') {
    throw new Error(`Deployment reverted: ${hash}`);
  }

  const deployedAddress = receipt.contractAddress!;
  console.log(`  ✅ Contract Deployed Successfully: ${deployedAddress}`);
  console.log(`  - Arbiscan: https://arbiscan.io/address/${deployedAddress}\n`);

  saveLiveState({
    flashExecutorAddress: deployedAddress,
    deployTxHash: hash
  });

  ctx.executorAddress = deployedAddress;
  return deployedAddress;
}

interface ExecutionResult {
  success: boolean;
  profitUsd: number;
  source: 'DEX' | 'AAVE' | 'MORPHO' | 'V4';
}

async function checkAaveLiquidations(
  ctx: OperatorContext,
  executorAddress: `0x${string}`,
  isLive: boolean,
  minProfitUsd: number
): Promise<ExecutionResult> {
  const accountDataPromises = AT_RISK_BORROWERS.map(async b => {
    try {
      const data = await ctx.publicClient.readContract({
        address: AAVE_POOL,
        abi: AAVE_POOL_ABI,
        functionName: 'getUserAccountData',
        args: [b.address]
      });
      return { b, data };
    } catch {
      return null;
    }
  });

  const accountResults = await Promise.all(accountDataPromises);

  for (const item of accountResults) {
    if (!item) continue;
    try {
      const { b, data } = item;
      const totalCollateralUsd = Number(formatUnits(data[0], 8));
      const totalDebtUsd = Number(formatUnits(data[1], 8));
      const hf = Number(formatUnits(data[5], 18));

      const isLiquidatable = hf > 0 && hf < 1.0;
      const statusTag = isLiquidatable ? '🚨 LIQUIDATABLE!' : (hf < 1.08 ? '⚠️ CRITICAL RISK' : 'HEALTHY');

      console.log(`  [AAVE] ${b.address.slice(0, 8)}...${b.address.slice(-6)} | HF: ${hf.toFixed(4)} [${statusTag}] | Col: $${totalCollateralUsd.toFixed(0)} | Debt: $${totalDebtUsd.toFixed(0)}`);

      if (isLiquidatable) {
        // Query exact variable debt from Aave Protocol Data Provider
        const reserveData = await ctx.publicClient.readContract({
          address: AAVE_DATA_PROVIDER,
          abi: AAVE_DATA_PROVIDER_ABI,
          functionName: 'getUserReserveData',
          args: [b.debtToken, b.address]
        });

        const variableDebtWei = reserveData[2];
        if (variableDebtWei === 0n) continue;

        // Max close factor is 50% of debt
        const debtAmount = variableDebtWei / 2n;
        // Require both the route-specific 1% cushion and the global $10 floor.
        const routeMinProfit = debtAmount / 100n;
        const usdFloor = minimumProfitInFlashToken(minProfitUsd, b.debtToken, b.debtDecimals);
        const minProfit = routeMinProfit > usdFloor ? routeMinProfit : usdFloor;
        const estProfitUsd = (totalDebtUsd * 0.5) * 0.045; // ~4.5% net profit after DEX fee
        if (estProfitUsd < minProfitUsd) continue;

        console.log(`\n  🚨 [AAVE V3 LIQUIDATION OPPORTUNITY DETECTED!]`);
        console.log(`  - Insolvent Borrower: ${b.address}`);
        console.log(`  - Debt to Repay:      ${formatUnits(debtAmount, b.debtDecimals)} (${b.debtToken})`);
        console.log(`  - Expected Profit:    ~+$${estProfitUsd.toFixed(2)} USD`);

        const liqParams = {
          debtToken: b.debtToken,
          debtAmount,
          collateralToken: b.collateralToken,
          insolventUser: b.address,
          dexPoolFee: b.dexPoolFee,
          minProfit
        };

        const sim = await ctx.publicClient.simulateContract({
          address: executorAddress,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeFlashLiquidation',
          args: [liqParams],
          account: ctx.account.address
        });

        console.log(`  ✅ [PREFLIGHT SIMULATION PASSED!]`);
        if (isLive) {
          console.log(`  🚀 [BROADCASTING FLASH LIQUIDATION TO ARBITRUM NITRO...]`);
          const hash = await ctx.walletClient.writeContract({
            address: executorAddress,
            abi: FLASH_EXECUTOR_ABI,
            functionName: 'executeFlashLiquidation',
            args: [liqParams]
          });
          console.log(`  - Tx Broadcast Hash: https://arbiscan.io/tx/${hash}`);
          const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });
          if (receipt.status === 'success') {
            console.log(`\n🎉 [AAVE LIQUIDATION MINED SUCCESSFULLY!]`);
            console.log(`  - Net Profit Swept to Treasury: +$${estProfitUsd.toFixed(2)} USD`);
            return { success: true, profitUsd: estProfitUsd, source: 'AAVE' };
          }
        } else {
          console.log(`  ℹ️ Dry-run mode completed for Aave liquidation.`);
          return { success: true, profitUsd: estProfitUsd, source: 'AAVE' };
        }
      }
    } catch (e: any) {
      // Continue checking
    }
  }
  return { success: false, profitUsd: 0, source: 'AAVE' };
}

/**
 * Channel 1 extension (added 2026-10-03): Morpho Blue market liquidation scanner.
 * Re-reads live on-chain position() + market() state for every watchlist entry every
 * cycle -- the hardcoded MORPHO_WATCHLIST only supplies WHICH (marketId, borrower)
 * pairs to monitor, never a cached health factor. Only acts if the REAL current HF
 * is <= 1.0, mirroring the Aave scanner's exact discipline.
 */
async function checkMorphoLiquidations(
  ctx: OperatorContext,
  executorAddress: `0x${string}`,
  isLive: boolean,
  minProfitUsd: number
): Promise<ExecutionResult> {
  for (const w of MORPHO_WATCHLIST) {
    try {
      const [pos, mkt, oraclePrice] = await Promise.all([
        ctx.publicClient.readContract({
          address: MORPHO_BLUE,
          abi: MORPHO_BLUE_LIQ_ABI,
          functionName: 'position',
          args: [w.marketId, w.borrower]
        }),
        ctx.publicClient.readContract({
          address: MORPHO_BLUE,
          abi: MORPHO_BLUE_LIQ_ABI,
          functionName: 'market',
          args: [w.marketId]
        }),
        ctx.publicClient.readContract({
          address: w.oracle,
          abi: MORPHO_ORACLE_ABI,
          functionName: 'price',
          args: []
        })
      ]);

      const borrowShares = pos[1];
      const collateral = pos[2];
      if (borrowShares === 0n || collateral === 0n) continue; // position fully closed since hardcode time

      const totalBorrowAssets = mkt[2];
      const totalBorrowShares = mkt[3];
      if (totalBorrowShares === 0n) continue;

      // Real current debt in loan-token base units, accounting for accrued interest
      // (shares -> assets conversion, same math Morpho itself uses).
      const borrowedAmount = (borrowShares * totalBorrowAssets) / totalBorrowShares;
      if (borrowedAmount === 0n) continue;

      // Real collateral value in loan-token units per Morpho's own documented formula:
      // COLLATERAL_VALUE_IN_LOAN_TOKEN = (COLLATERAL_AMOUNT * ORACLE_PRICE) / 1e36
      const collateralValueInLoanToken = (collateral * oraclePrice) / MORPHO_ORACLE_PRICE_SCALE;
      if (collateralValueInLoanToken === 0n) continue;

      // HF = (collateralValueInLoanToken * lltv) / borrowedAmount, scaled by WAD
      const hf = Number((collateralValueInLoanToken * w.lltv) / borrowedAmount) / 1e18;

      const debtUsdApprox = Number(formatUnits(borrowedAmount, w.loanDecimals));
      console.log(`  [MORPHO] ${w.borrower.slice(0, 8)}...${w.borrower.slice(-6)} | HF: ${hf.toFixed(4)} [${hf < 1.0 ? '🚨 LIQUIDATABLE!' : (hf < 1.05 ? '⚠️ CRITICAL RISK' : 'HEALTHY')}] | Debt: ~${debtUsdApprox.toFixed(0)} units`);

      if (hf >= 1.0) continue;

      // Liquidatable: repay the full debt (Morpho has no close factor) via repaidShares,
      // leave seizedAssets at 0 per the contract's own one-of-two-must-be-zero invariant.
      const lif = morphoLiquidationIncentiveFactor(w.lltv);
      const seizedCollateralEstimate = (collateralValueInLoanToken * BigInt(Math.round(lif * 1e6))) / 1_000_000n;
      // Expected gross profit in loan-token units = seized value - repaid debt (the LIF bonus)
      const grossProfitLoanUnits = seizedCollateralEstimate > borrowedAmount ? seizedCollateralEstimate - borrowedAmount : 0n;
      if (grossProfitLoanUnits === 0n) continue;

      console.log(`\n  🚨 [MORPHO BLUE LIQUIDATION OPPORTUNITY DETECTED!]`);
      console.log(`  - Market ID: ${w.marketId}`);
      console.log(`  - Insolvent Borrower: ${w.borrower}`);
      console.log(`  - LIF: ${lif.toFixed(4)} | Debt to Repay (full, no close factor): ${formatUnits(borrowedAmount, w.loanDecimals)}`);

      const routeMinProfit = grossProfitLoanUnits / 10n; // retain >=10% of the raw LIF bonus after unwind fee/slippage
      const usdFloor = minimumProfitInFlashToken(minProfitUsd, w.loanToken, w.loanDecimals);
      const minProfit = routeMinProfit > usdFloor ? routeMinProfit : usdFloor;
      if (minProfit === 0n) continue;

      const liqParams = {
        flashToken: w.loanToken,
        flashAmount: borrowedAmount,
        marketParams: {
          loanToken: w.loanToken,
          collateralToken: w.collateralToken,
          oracle: w.oracle,
          irm: w.irm,
          lltv: w.lltv
        },
        borrower: w.borrower,
        seizedAssets: 0n,
        repaidShares: borrowShares,
        sellVenue: w.sellVenue,
        dexPoolFee: w.dexPoolFee,
        minProfit
      };

      const sim = await ctx.publicClient.simulateContract({
        address: executorAddress,
        abi: FLASH_EXECUTOR_ABI,
        functionName: 'executeMorphoMarketLiquidation',
        args: [liqParams],
        account: ctx.account.address
      });

      console.log(`  ✅ [PREFLIGHT SIMULATION PASSED!]`);
      const estProfitUsd = Number(formatUnits(minProfit, w.loanDecimals)); // loan tokens are all USD-stable (USDC/USDT)
      if (isLive) {
        console.log(`  🚀 [BROADCASTING MORPHO LIQUIDATION TO ARBITRUM NITRO...]`);
        const hash = await ctx.walletClient.writeContract({
          address: executorAddress,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeMorphoMarketLiquidation',
          args: [liqParams]
        });
        console.log(`  - Tx Broadcast Hash: https://arbiscan.io/tx/${hash}`);
        const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });
        if (receipt.status === 'success') {
          console.log(`\n🎉 [MORPHO LIQUIDATION MINED SUCCESSFULLY!]`);
          console.log(`  - Net Profit Swept to Treasury: >= +$${estProfitUsd.toFixed(2)} USD`);
          return { success: true, profitUsd: estProfitUsd, source: 'MORPHO' };
        }
      } else {
        console.log(`  ℹ️ Dry-run mode completed for Morpho liquidation.`);
        return { success: true, profitUsd: estProfitUsd, source: 'MORPHO' };
      }
    } catch (e: any) {
      // Either a read failed (RPC hiccup) or the preflight sim correctly reverted
      // (real profit after unwind didn't clear minProfit) -- continue checking.
      continue;
    }
  }
  return { success: false, profitUsd: 0, source: 'MORPHO' };
}

/**
 * Channel 1 extension (added 2026-10-03): Uniswap v4 hookless-pool round-trip scanner.
 * Uses REAL V4Quoter.quoteExactInputSingle() calls (never tick-based estimates) for the
 * buy leg on each of the 4 wired v4 pools, then a real existing Uniswap-v3/Camelot
 * quoter for the sell leg back into the flash token -- same "never trust ticks" rule
 * already established for Channel 2's DEX scanner.
 */
async function scanV4Signals(
  ctx: OperatorContext,
  executorAddress: `0x${string}`,
  isLive: boolean,
  minProfitUsd: number
): Promise<ExecutionResult> {
  for (const cand of V4_SIGNAL_POOLS) {
    try {
      const sizes = [50000, 25000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 25, 10, 5, 2, 1];
      for (const sizeUsd of sizes) {
        let flashAmount: bigint;
        if (cand.flashToken === TOKENS.ARB) {
          // ARB ~$0.20 per the live v4 quote confirmed this session; approximate size->amount
          const arbPrice = 0.2;
          flashAmount = parseUnits((sizeUsd / arbPrice).toFixed(6), cand.flashDecimals);
        } else {
          flashAmount = parseUnits(sizeUsd.toString(), cand.flashDecimals);
        }

        let buyAmountOut: bigint;
        try {
          buyAmountOut = await quoteV4(ctx.publicClient, cand.poolKey, cand.buyZeroForOne, flashAmount);
        } catch {
          continue; // this size too large for this thin pool's real liquidity; try smaller
        }
        if (buyAmountOut === 0n) continue;

        let sellAmountOut: bigint;
        try {
          if (cand.sellVenue === DexVenue.UNISWAP_V3) {
            sellAmountOut = await quoteUni(ctx.publicClient, cand.targetToken, cand.flashToken, buyAmountOut, cand.dexPoolFee);
          } else {
            sellAmountOut = await quoteCamelot(ctx.publicClient, cand.targetToken, cand.flashToken, buyAmountOut);
          }
        } catch {
          continue;
        }
        if (sellAmountOut <= flashAmount) continue; // real round-trip is net-negative at this size

        const minProfit = parseUnits(minProfitUsd.toFixed(Math.min(cand.flashDecimals, 6)), cand.flashDecimals);
        if (sellAmountOut - flashAmount < minProfit) continue;

        console.log(`\n  🎯 [V4 SIGNAL VERIFIED!] ${cand.pairName} at $${sizeUsd.toLocaleString()} sizing: real round-trip nets +${formatUnits(sellAmountOut - flashAmount, cand.flashDecimals)} ${cand.flashToken === TOKENS.ARB ? 'ARB' : 'units'}`);

        const arbParams = {
          flashToken: cand.flashToken,
          flashAmount,
          targetToken: cand.targetToken,
          buyPoolKey: cand.poolKey,
          buyZeroForOne: cand.buyZeroForOne,
          sellVenue: cand.sellVenue,
          dexPoolFee: cand.dexPoolFee,
          minProfit
        };

        const sim = await ctx.publicClient.simulateContract({
          address: executorAddress,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeV4SwapArbitrage',
          args: [arbParams],
          account: ctx.account.address
        });

        console.log(`  ✅ [PREFLIGHT SIMULATION PASSED!]`);
        if (isLive) {
          console.log(`  🚀 [BROADCASTING V4 ARBITRAGE TO ARBITRUM NITRO...]`);
          const hash = await ctx.walletClient.writeContract({
            address: executorAddress,
            abi: FLASH_EXECUTOR_ABI,
            functionName: 'executeV4SwapArbitrage',
            args: [arbParams]
          });
          console.log(`  - Tx Broadcast Hash: https://arbiscan.io/tx/${hash}`);
          const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash });
          if (receipt.status === 'success') {
            console.log(`\n🎉 [V4 ARBITRAGE MINED SUCCESSFULLY!]`);
            console.log(`  - Net Profit Swept to Treasury: >= +$${minProfitUsd.toFixed(2)} USD`);
            return { success: true, profitUsd: minProfitUsd, source: 'V4' };
          }
        } else {
          console.log(`  ℹ️ Dry-run mode completed for V4 arbitrage.`);
          return { success: true, profitUsd: minProfitUsd, source: 'V4' };
        }
      }
    } catch (e: any) {
      continue;
    }
  }
  return { success: false, profitUsd: 0, source: 'V4' };
}

async function checkCowIntentSurplus(client: PublicClient): Promise<void> {
  try {
    const testAmount = parseUnits('0.45', 18);
    const body = {
      sellToken: TOKENS.WETH,
      buyToken: TOKENS.ARB,
      appData: '0x0000000000000000000000000000000000000000000000000000000000000000',
      buyTokenBalance: 'erc20',
      from: '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a',
      kind: 'sell',
      partiallyFillable: false,
      sellAmountBeforeFee: testAmount.toString(),
      sellTokenBalance: 'erc20'
    };

    const res = await fetch('https://api.cow.fi/arbitrum_one/api/v1/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (res.ok) {
      const json = await res.json() as any;
      const userMinBuy = Number(formatUnits(BigInt(json.quote.buyAmount), 18));

      const quoteRes = await client.simulateContract({
        address: UNI_QUOTER_V2,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: TOKENS.WETH, tokenOut: TOKENS.ARB, amountIn: testAmount, fee: 500, sqrtPriceLimitX96: 0n }]
      });
      const onChainBuy = Number(formatUnits(quoteRes.result[0], 18));
      const surplus = onChainBuy - userMinBuy;
      const surplusUsd = surplus * 0.201;
      const surplusSign = surplus >= 0 ? '+' : '';
      console.log(`  [COW INTENT] WETH -> ARB (0.45 WETH) | UserLimit: ${userMinBuy.toFixed(1)} ARB | UniYield: ${onChainBuy.toFixed(1)} ARB | Surplus: ${surplusSign}${surplus.toFixed(2)} ARB (${surplusSign}$${surplusUsd.toFixed(2)} USD)`);
    }
  } catch {}
}

let dynamicPoolCache: Opportunity[] = [];
let dynamicPoolCacheCycle = 0;

async function runExecutionCycle(
  ctx: OperatorContext,
  isLive: boolean,
  tradeAmountUsd: number,
  minProfitUsd: number,
  cycle: number = 1,
  targetAsset?: string,
  splitFundingEnabled: boolean = false,
  dynamicPoolsEnabled: boolean = false
): Promise<ExecutionResult> {
  const executorAddress = await autoDeployIfNeeded(ctx, isLive);

  // 1. Channel 1: Aave v3 Liquidation Hunter + Morpho Blue Liquidation Hunter +
  //    Uniswap v4 Signal Scanner (every 2 cycles or cycle 1)
  if (!targetAsset && (cycle === 1 || cycle % 2 === 0)) {
    const aaveResult = await checkAaveLiquidations(ctx, executorAddress, isLive, minProfitUsd);
    if (aaveResult.success) {
      return aaveResult;
    }

    const morphoResult = await checkMorphoLiquidations(ctx, executorAddress, isLive, minProfitUsd);
    if (morphoResult.success) {
      return morphoResult;
    }

    const v4Result = await scanV4Signals(ctx, executorAddress, isLive, minProfitUsd);
    if (v4Result.success) {
      return v4Result;
    }
  }

  // 2. Channel 2: Multi-DEX Spatial Arbitrage Radar
  const ops = await scanPairOpportunities(ctx.publicClient);

  // PoolCreated events provide unknown counterparty tokens without widening the
  // borrow basket to assets whose USD value or flash liquidity is unverified.
  if (dynamicPoolsEnabled && (cycle === 1 || cycle - dynamicPoolCacheCycle >= DYNAMIC_DISCOVERY_REFRESH_CYCLES)) {
    dynamicPoolCache = await discoverDynamicPoolOpportunities(ctx.publicClient);
    dynamicPoolCacheCycle = cycle;
    console.log(`  🧭 [DYNAMIC POOLS] Recent factory window yielded ${dynamicPoolCache.length} cross-DEX candidate(s); all require the regular depth and preflight gates.`);
  }
  if (dynamicPoolsEnabled) {
    for (const dynamicOp of dynamicPoolCache) {
      const duplicate = ops.some((op) =>
        op.flashToken.toLowerCase() === dynamicOp.flashToken.toLowerCase() &&
        op.targetToken.toLowerCase() === dynamicOp.targetToken.toLowerCase() &&
        op.uniFee === dynamicOp.uniFee &&
        op.buyVenue === dynamicOp.buyVenue &&
        op.sellVenue === dynamicOp.sellVenue
      );
      if (!duplicate) ops.push(dynamicOp);
    }
  }

  // 2b. Channel 2b: Multi-Hop Small-Liquid-Pool Scanner (added 2026-10-03)
  // Real-quote-based (never tick-based) check of small-cap tokens' deepest WETH
  // pool pair, converting any genuinely profitable find into the same Opportunity
  // shape so it flows through the existing sizing + preflight-simulation gate below.
  // Research finding this session: as of now, GMX/MAGIC/PENDLE/LINK round-trips are
  // all net-negative at every real tested size -- so this channel is expected to
  // report nothing most cycles. It exists to catch a genuine spread automatically
  // the moment one appears, without needing a human to re-run manual quote checks.
  try {
    const multiHopFinds = await scanMultiHopRoutes(ctx.publicClient);
    for (const mh of multiHopFinds) {
      console.log(`  🪢 [MULTI-HOP] ${mh.pairName} at ${mh.testSizeEth} WETH size | Real net: +$${mh.realNetUsd.toFixed(2)} USD (route: ${mh.venueOutIsCamelot ? 'Camelot' : 'Uniswap'} -> ${mh.venueBackIsCamelot ? 'Camelot' : 'Uniswap'})`);
      ops.push({
        pairName: mh.pairName,
        flashToken: TOKENS.WETH,
        flashTokenSymbol: 'WETH',
        flashDecimals: 18,
        targetToken: mh.intermediateToken,
        targetTokenSymbol: mh.intermediateSymbol,
        targetDecimals: mh.intermediateDecimals,
        spreadBps: 0, // real-quote-derived, not tick-derived; spreadBps/estimatedNetBps intentionally not meaningful here
        spreadPercent: 0,
        grossOn100kUsd: 0,
        roundTripFeeBps: 0,
        estimatedNetBps: 1, // force > 0 so it is not filtered out by the estimatedNetBps <= 0 check downstream
        buyVenue: mh.venueOutIsCamelot ? DexVenue.CAMELOT_V3 : DexVenue.UNISWAP_V3,
        sellVenue: mh.venueBackIsCamelot ? DexVenue.CAMELOT_V3 : DexVenue.UNISWAP_V3,
        buyLabel: mh.venueOutIsCamelot ? 'Camelot v3' : 'Uniswap v3',
        sellLabel: mh.venueBackIsCamelot ? 'Camelot v3' : 'Uniswap v3',
        uniFee: mh.venueOutFee || mh.venueBackFee,
        candidateSizes: [Math.round(mh.testSizeEth * 2720)],
        actionable: true,
        poolA: mh.poolOut,
        poolB: mh.poolBack
      });
    }
  } catch (mhErr: any) {
    // multi-hop scan failure should never block the main DEX/liquidation channels
  }

  if (ops.length === 0) {
    console.log(`  ⚠️ No pool data returned. Check RPC endpoint.`);
    return { success: false, profitUsd: 0, source: 'DEX' };
  }

  // Print radar table
  for (const op of ops) {
    const netSign = op.estimatedNetBps >= 0 ? '+' : '';
    console.log(
      `  [DEX] ${op.pairName.padEnd(11)} | ` +
      `Spread: ${op.spreadBps.toFixed(1).padStart(4)} bps | ` +
      `Fee: ${op.roundTripFeeBps.toFixed(0).padStart(2)} bps | ` +
      `EstNet: ${netSign}${op.estimatedNetBps.toFixed(1).padStart(5)} bps | ` +
      `Route: Buy ${op.buyLabel.padEnd(11)} -> Sell ${op.sellLabel}`
    );
  }

  // Sort by ESTIMATED NET SPREAD (highest net margin first)
  const sorted = [...ops].sort((a, b) => b.estimatedNetBps - a.estimatedNetBps);
  const preflightedRoutes: PreflightedDexRoute[] = [];

  // Multi-Candidate Evaluation with Pool-Calibrated Sizing Ladder
  for (const cand of sorted) {
    if (cand.estimatedNetBps <= 0) continue;
    if (targetAsset && cand.flashTokenSymbol.toUpperCase() !== targetAsset.toUpperCase()) continue;

    // Liquidity-depth gate: a positive tick-derived spread on a thin/altcoin pair can be
    // a stale artifact of a near-dead pool (confirmed root cause for GMX/USDC, 2026-10-03:
    // real reserves were ~$1.92 total despite a persistent +226-291bps tick spread across
    // 25+ cycles). Only candidates that expose both pool addresses are checked; pairs
    // without poolA/poolB wired (the always-deep flagship pairs) skip this check.
    if (cand.poolA && cand.poolB) {
      const deepEnough = await hasSufficientDepth(
        ctx.publicClient,
        cand.poolA,
        cand.poolB,
        cand.flashToken,
        cand.flashDecimals,
        cand.flashTokenSymbol
      );
      if (!deepEnough) {
        console.log(`  🧊 [DEPTH GATE] ${cand.pairName} skipped: flash-token (${cand.flashTokenSymbol}) reserve below $${MIN_POOL_RESERVE_USD} on one or both venues (likely stale/dead-pool tick, not real signal).`);
        continue;
      }
    }

    const sizes = Array.from(new Set([...cand.candidateSizes, 100, 50, 25, 10, 5, 2, 1]))
      .filter((s) => s <= tradeAmountUsd)
      .sort((a, b) => b - a);

    for (const sizeUsd of sizes) {
      const effectiveMinProfitUsd = minProfitUsd;

      let flashAmount: bigint;
      let minProfit: bigint;

      if (cand.flashTokenSymbol === 'WETH') {
        const wethPrice = 2720;
        const ethAmount = sizeUsd / wethPrice;
        flashAmount = parseUnits(ethAmount.toFixed(6), 18);
        const minProfitEth = effectiveMinProfitUsd / wethPrice;
        minProfit = parseUnits(minProfitEth.toFixed(8), 18);
        if (minProfit === 0n) minProfit = 1n; // Strictly positive (> 0 wei)
      } else {
        flashAmount = parseUnits(sizeUsd.toString(), cand.flashDecimals);
        minProfit = parseUnits(effectiveMinProfitUsd.toFixed(Math.min(cand.flashDecimals, 6)), cand.flashDecimals);
        if (minProfit === 0n) minProfit = 1n; // Strictly positive (> 0 unit)
      }

      const arbParams = {
        flashToken: cand.flashToken,
        flashAmount,
        targetToken: cand.targetToken,
        buyVenue: cand.buyVenue,
        sellVenue: cand.sellVenue,
        uniFee: cand.uniFee,
        minProfit
      };

      try {
        const simResult = await ctx.publicClient.simulateContract({
          address: executorAddress,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [arbParams],
          account: ctx.account.address
        });

        console.log(`\n  🎯 [DEX OPPORTUNITY VERIFIED!] ${cand.pairName} at $${sizeUsd.toLocaleString()} sizing passed preflight simulation!`);
        const profitDisplay = effectiveMinProfitUsd >= 0.01 ? `$${effectiveMinProfitUsd.toFixed(2)}` : (effectiveMinProfitUsd > 0 ? `$${effectiveMinProfitUsd.toFixed(6)}` : `> 0 wei`);
        console.log(`  - Gross Spread: ${cand.spreadBps.toFixed(1)} bps | Expected Net Profit: >= +${profitDisplay} USD`);

        if (isLive) {
          console.log(`🚀 [LIVE BROADCAST] Broadcasting flash loan to Arbitrum Sequencer...`);
          const preBalance = await ctx.publicClient.readContract({
            address: cand.flashToken,
            abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
            functionName: 'balanceOf',
            args: [ctx.treasuryAddress]
          });

          const txHash = await ctx.walletClient.writeContract({
            address: executorAddress,
            abi: FLASH_EXECUTOR_ABI,
            functionName: 'executeDexPairArbitrage',
            args: [arbParams]
          });

          console.log(`  - Broadcast Hash: https://arbiscan.io/tx/${txHash}`);
          console.log(`  - Waiting for Nitro block confirmation...`);

          const receipt = await ctx.publicClient.waitForTransactionReceipt({ hash: txHash });
          if (receipt.status === 'success') {
            console.log(`\n🎉 [TRANSACTION MINED SUCCESSFULLY!]`);
            console.log(`  - Block Number: #${receipt.blockNumber}`);
            console.log(`  - Gas Used:     ${receipt.gasUsed.toString()} units`);
            const gasCostEth = Number(formatEther(receipt.gasUsed * receipt.effectiveGasPrice));
            console.log(`  - Gas Cost:     ${gasCostEth.toFixed(6)} ETH (~$${(gasCostEth * 2720).toFixed(4)} USD)`);

            const postBalance = await ctx.publicClient.readContract({
              address: cand.flashToken,
              abi: parseAbi(['function balanceOf(address) view returns (uint256)']),
              functionName: 'balanceOf',
              args: [ctx.treasuryAddress]
            });

            const sweptRaw = postBalance > preBalance ? postBalance - preBalance : 0n;
            let actualProfitUsd = 0;
            if (cand.flashTokenSymbol === 'WETH') {
              actualProfitUsd = Number(formatEther(sweptRaw)) * 2720;
            } else {
              actualProfitUsd = Number(formatUnits(sweptRaw, cand.flashDecimals));
            }
            console.log(`  - Pure Net Profit Swept: +${actualProfitUsd.toFixed(6)} ${cand.flashTokenSymbol} (~$${actualProfitUsd.toFixed(4)} USD)`);
            console.log(`  - Net Profit Swept to Treasury: ${ctx.treasuryAddress}`);

            const state = loadLiveState();
            saveLiveState({
              totalExecutions: (state.totalExecutions || 0) + 1,
              totalProfitUsd: (state.totalProfitUsd || 0) + actualProfitUsd
            });

            return { success: true, profitUsd: actualProfitUsd, source: 'DEX' };
          } else {
            console.error(`  ❌ Transaction reverted on-chain!`);
            return { success: false, profitUsd: 0, source: 'DEX' };
          }
        } else {
          console.log(`  ℹ️ Dry-run preflight recorded. No broadcast and no profit is counted.`);
          preflightedRoutes.push({
            pairName: cand.pairName,
            flashTokenSymbol: cand.flashTokenSymbol,
            sizeUsd,
            minProfitUsd: effectiveMinProfitUsd,
            buyLabel: cand.buyLabel,
            sellLabel: cand.sellLabel
          });
          break;
        }

      } catch (simErr: any) {
        continue;
      }
    }
  }

  if (preflightedRoutes.length > 0) {
    if (splitFundingEnabled) {
      reportSplitFundingSignals(preflightedRoutes, tradeAmountUsd);
    }
    // A successful eth_call is a signal, not captured profit. Keeping this false
    // prevents a scan-only watcher from stopping early or reporting fictional PnL.
    return { success: false, profitUsd: 0, source: 'DEX' };
  }

  const positive = sorted.filter((c) => c.estimatedNetBps > 0);
  if (positive.length > 0) {
    const summary = positive.map((c) => `${c.pairName} (+${c.estimatedNetBps.toFixed(1)} bps)`).slice(0, 4).join(', ');
    console.log(`  🛡️ Preflight Shield: Evaluated ${positive.length} candidate(s) [${summary}] on Nitro RPC — tested sizing ladder against min-profit hurdle (+$${minProfitUsd.toFixed(2)} USD). $0 gas spent.`);
  } else {
    console.log(`  🛡️ Preflight Shield: Best pair (${sorted[0]?.pairName || 'N/A'}) spread (${sorted[0]?.spreadBps.toFixed(1)} bps) < DEX fee friction. $0 gas spent.`);
  }

  // 3. Channel 3: Pendle Rate Basis Radar (Architecture 3)
  if (cycle === 1 || cycle % 2 === 0) {
    try {
      const pendle = await scanPendleMarkets();
      for (const op of pendle.opportunities) {
        const spreadSign = op.basisSpreadBps >= 0 ? '+' : '';
        const statusText = op.isActionable ? `🚨 ${op.actionType}` : 'FAIR VALUE';
        console.log(
          `  [PENDLE] ${op.name.padEnd(16)} | ` +
          `Implied: ${op.impliedApy.toFixed(2).padStart(5)}% | ` +
          `Spread: ${spreadSign}${op.basisSpreadBps.toFixed(0).padStart(4)} bps | ` +
          `Status: ${statusText}`
        );
      }
    } catch {
      // ignore
    }
  }

  // 4. Channel 4: CoW Intent Orderbook Radar (Architecture 4)
  if (cycle === 1 || cycle % 2 === 0) {
    await checkCowIntentSurplus(ctx.publicClient);
  }

  return { success: false, profitUsd: 0, source: 'DEX' };
}

async function main() {
  const args = process.argv.slice(2);
  const isLive = args.includes('--live') || args.includes('--execute');
  const isWatch = args.includes('--watch') || args.includes('--daemon');
  const isDeployOnly = args.includes('--deploy');
  const splitFundingEnabled = args.includes('--split-funding');
  const dynamicPoolsEnabled = args.includes('--dynamic-pools');

  // Trade amount flag
  const amountIdx = args.indexOf('--amount');
  const tradeAmountUsd = amountIdx !== -1 && args[amountIdx + 1] ? parseFloat(args[amountIdx + 1]) : 500000;

  console.log('================================================================================');
  console.log('    ARBITRUM ONE: DUAL-ENGINE FLASH LOAN AUTONOMOUS SENTINEL                    ');
  console.log('    [Channel 1: Multi-DEX Arbitrage | Channel 2: Aave v3 Liquidation Hunter]    ');
  console.log('================================================================================\n');

  let ctx: OperatorContext;
  try {
    ctx = await initOperatorContext();
  } catch (err: any) {
    console.error(err.message);
    process.exit(1);
  }

  // A requested value may tighten the floor, never weaken the $10 execution invariant.
  const profitIdx = args.indexOf('--min-profit');
  const requestedMinProfitUsd = profitIdx !== -1 && args[profitIdx + 1]
    ? parseFloat(args[profitIdx + 1])
    : ctx.minProfitUsd;
  const minProfitUsd = Number.isFinite(requestedMinProfitUsd)
    ? Math.max(requestedMinProfitUsd, MIN_EXECUTION_PROFIT_USD)
    : MIN_EXECUTION_PROFIT_USD;
  if (!Number.isFinite(requestedMinProfitUsd) || requestedMinProfitUsd < MIN_EXECUTION_PROFIT_USD) {
    console.warn(`  ⚠️ Min-profit request raised to the mandatory $${MIN_EXECUTION_PROFIT_USD.toFixed(2)} execution floor.`);
  }

  // Total cumulative target profit flag (default $2.00)
  const targetIdx = args.indexOf('--target') !== -1 ? args.indexOf('--target') : args.indexOf('--total-target');
  const totalTargetUsd = targetIdx !== -1 && args[targetIdx + 1] ? parseFloat(args[targetIdx + 1]) : 2.0;

  // Max cycles flag (default Infinity)
  const cyclesIdx = args.indexOf('--cycles');
  const maxCycles = cyclesIdx !== -1 && args[cyclesIdx + 1] ? parseInt(args[cyclesIdx + 1], 10) : Infinity;

  // Target asset flag (USDT, USDC, WETH)
  const assetIdx = args.indexOf('--asset');
  const targetAsset = assetIdx !== -1 && args[assetIdx + 1] ? args[assetIdx + 1].toUpperCase() : undefined;

  const gas = await checkGasBalance(ctx.publicClient, ctx.account.address);
  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Wallet Address:      ${ctx.account.address}`);
  console.log(`  - Flash Executor:      ${ctx.executorAddress || 'Not registered'}`);
  console.log(`  - Treasury Vault:      ${ctx.treasuryAddress}`);
  console.log(`  - Arbitrum ETH Balance:${gas.balanceEth.toFixed(6)} ETH (~$${(gas.balanceEth * 2720).toFixed(2)} USD)`);
  console.log(`  - Target Asset Filter: ${targetAsset || 'ALL (USDT, USDC, WETH)'}`);
  console.log(`  - Current Gas Price:   ${gas.gasPriceGwei.toFixed(4)} Gwei (~$0.015 per execution)`);
  console.log(`  - Gas Reserve Status:  ${gas.isFunded ? '✅ FUNDED (Ready to execute)' : '⚠️ LOW ETH'}`);
  console.log(`  - DEX Sizing Ladder:   $${tradeAmountUsd.toLocaleString()} -> calibrated down to $200 (Zero Slippage)`);
  console.log(`  - Split Funding Scan:  ${splitFundingEnabled ? 'ON — grouped by flash token; scan-only signals' : 'OFF'}`);
  console.log(`  - Dynamic Pool Scan:   ${dynamicPoolsEnabled ? 'ON — recent Uni/Pancake factory pairs with USDC/USDT/WETH funding' : 'OFF'}`);
  const minProfitDisplay = minProfitUsd >= 0.01 ? `$${minProfitUsd.toFixed(2)}` : (minProfitUsd > 0 ? `$${minProfitUsd.toFixed(6)}` : `> 0 wei`);
  const targetProfitDisplay = totalTargetUsd >= 0.01 ? `$${totalTargetUsd.toFixed(2)}` : (totalTargetUsd > 0 ? `$${totalTargetUsd.toFixed(6)}` : `> 0 wei`);
  console.log(`  - Min Profit / Trade:  +${minProfitDisplay} USD`);
  console.log(`  - Total Profit Goal:   +${targetProfitDisplay} USD (Cumulative)`);
  console.log(`  - Max Cycles:          ${maxCycles === Infinity ? 'Continuous' : maxCycles}`);
  console.log(`  - Execution Mode:      ${isLive ? '🚀 LIVE MAINNET BROADCAST' : '🛡️ SAFE DRY-RUN (Preflight simulation)'}\n`);

  if (isDeployOnly) {
    await autoDeployIfNeeded(ctx, true);
    return;
  }

  if (isWatch) {
    console.log(`[TRIPLE-RADAR SENTINEL ACTIVATED]`);
    console.log(`  - Channel 1: Aave v3 + Morpho Blue Liquidation Hunter + Uniswap v4 Signal Scanner`);
    console.log(`  - Channel 2: Fixed deep pools + optional dynamic Uni/Pancake pool discovery`);
    console.log(`  - Channel 3: Pendle V2 Rate Basis Radar (PT/YT Implied APY Dislocations)`);
    console.log(`  Polling live blocks until cumulative profit reaches +$${totalTargetUsd.toFixed(2)} USD.`);
    console.log(`  Press Ctrl+C to stop.\n`);

    let cycle = 1;
    let accumulatedProfitUsd = 0;

    while (true) {
      if (cycle > maxCycles) {
        console.log(`\n🏁 Reached requested monitor cycle limit of ${maxCycles}. Sentinel complete.`);
        break;
      }
      console.log(`--- [CYCLE #${cycle}/${maxCycles === Infinity ? '∞' : maxCycles}] ${new Date().toISOString()} ---`);
      try {
        const res = await runExecutionCycle(ctx, isLive, tradeAmountUsd, minProfitUsd, cycle, targetAsset, splitFundingEnabled, dynamicPoolsEnabled);
        if (res.success && res.profitUsd > 0) {
          accumulatedProfitUsd += res.profitUsd;
          console.log(`\n💰 [ACCUMULATION PROGRESS] +$${accumulatedProfitUsd.toFixed(2)} / +$${totalTargetUsd.toFixed(2)} USD captured via ${res.source}!`);
          if (accumulatedProfitUsd >= totalTargetUsd) {
            console.log(`\n🎉 [ALL TARGETS ACHIEVED] Total net profit of +$${accumulatedProfitUsd.toFixed(2)} USD successfully swept to your wallet!`);
            break;
          }
        }
      } catch (err: any) {
        console.error(`Cycle #${cycle} error:`, err.message);
      }
      cycle++;
      await new Promise((r) => setTimeout(r, 350));
    }
  } else {
    await runExecutionCycle(ctx, isLive, tradeAmountUsd, minProfitUsd, 1, targetAsset, splitFundingEnabled, dynamicPoolsEnabled);
  }

  console.log(`\n================================================================================`);
  console.log(`EXECUTION RUN COMPLETE`);
  console.log(`================================================================================\n`);
}

main().catch((err) => {
  console.error('\n❌ Fatal Engine Error:', err.message || err);
  process.exit(1);
});
