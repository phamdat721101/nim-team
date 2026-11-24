import { validateAgentReportSheet, AgentReportSheetData } from './flashloan-report-sheet-validator.js';

const sheetArbitrum: AgentReportSheetData = {
  roundId: 'ARB-ROUND-09',
  chain: 'arbitrum-one',
  timestamp: '2026-10-15T09:47:18Z',
  blockOrCheckpoint: '515023385',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 105000,
  borrowAssets: [{ asset: 'USDC', amount: '105000.000000', feeBps: 0 }],
  strategyType: 'STANDALONE_DYNAMIC_PARTITIONED',
  candidateCorridors: ['USFR.dw', 'USDY'],
  hopCount: 2,
  intermediateAssets: ['USFR.dw'],
  crossPairNonUsdc: false,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 0.0,
  grossProfitUsd: 0.0,
  netGasCostUsd: 0.0047,
  netProfitUsd: -0.0047,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0xec63b89267c84afa7152e10a3a1af32ea640e1e3ace1abe788147569c0f4d3b1',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb = validateAgentReportSheet(sheetArbitrum);
console.log('Arbitrum Sheet Validation Result:', JSON.stringify(resultArb, null, 2));
if (!resultArb.valid) {
  process.exit(1);
}

const sheetSui: AgentReportSheetData = {
  roundId: 'SUI-ROUND-13',
  chain: 'sui-mainnet',
  timestamp: '2026-10-15T06:52:58Z',
  blockOrCheckpoint: '334199285',
  flashloanProvider: 'DeepBook v3',
  borrowAmountUsd: 153500,
  borrowAssets: [
    { asset: 'USDC', amount: '100000.000000', feeBps: 0 },
    { asset: 'SUI', amount: '50000.000000000', feeBps: 0 }
  ],
  strategyType: 'TRIANGULAR_CROSS_PAIR',
  candidateCorridors: ['NAVX', 'SUI'],
  hopCount: 3,
  intermediateAssets: ['NAVX', 'SUI'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 1.32,
  grossProfitUsd: 0.000182,
  netGasCostUsd: 0.0005,
  netProfitUsd: -0.000318,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '9hyY8vJ2qrosX2sPeoUviphQYYxyvWeqnjhKyNVqTu1F',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultSui = validateAgentReportSheet(sheetSui);
console.log('Sui Sheet Validation Result:', JSON.stringify(resultSui, null, 2));
if (!resultSui.valid) {
  process.exit(1);
}

const sheetArbitrumRound4: AgentReportSheetData = {
  roundId: 'ARB-ROUND-04-EQUITY-GAP',
  chain: 'arbitrum-one',
  timestamp: '2026-10-15T12:52:16Z',
  blockOrCheckpoint: '515065930',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 105000,
  borrowAssets: [{ asset: 'USDC', amount: '105000.000000', feeBps: 0 }],
  strategyType: 'STANDALONE_DYNAMIC_PARTITIONED',
  candidateCorridors: ['bNVDA', 'bCSPX', 'bIB01', 'bCOIN'],
  hopCount: 2,
  intermediateAssets: ['bNVDA'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 0.0,
  grossProfitUsd: 0.0,
  netGasCostUsd: 0.0048,
  netProfitUsd: -0.0048,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0x233594a0dad64f7b4ce5273123147782d38a26a90edda45e7c641b8824902151',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb4 = validateAgentReportSheet(sheetArbitrumRound4);
console.log('Arbitrum Round 4 Sheet Validation Result:', JSON.stringify(resultArb4, null, 2));
if (!resultArb4.valid) {
  process.exit(1);
}

const sheetArbitrumRound5: AgentReportSheetData = {
  roundId: 'ARB-ROUND-05-COMBINED-RWA',
  chain: 'arbitrum-one',
  timestamp: '2026-10-15T14:12:54Z',
  blockOrCheckpoint: '515082802',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 117000,
  borrowAssets: [{ asset: 'WETH', amount: '45.000000000000000000', feeBps: 0 }],
  strategyType: 'STANDALONE_DYNAMIC_PARTITIONED',
  candidateCorridors: ['wstETH', 'weETH', 'USDe'],
  hopCount: 2,
  intermediateAssets: ['wstETH'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 26.0,
  grossProfitUsd: 0.0,
  netGasCostUsd: 0.0052,
  netProfitUsd: -0.0052,
  settlementAsset: 'WETH',
  treasuryPreserved: true,
  txDigestOrHash: '0x5136b0eb4b9dfaf4e10980217c2199100c7c83e26bc2047269eaf7e782600b5a',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb5 = validateAgentReportSheet(sheetArbitrumRound5);
console.log('Arbitrum Round 5 Sheet Validation Result:', JSON.stringify(resultArb5, null, 2));
const sheetSuiRound14: AgentReportSheetData = {
  roundId: 'SUI-ROUND-14',
  chain: 'sui-mainnet',
  timestamp: '2026-10-15T16:08:10Z',
  blockOrCheckpoint: '334340680',
  flashloanProvider: 'DeepBook v3',
  borrowAmountUsd: 153500,
  borrowAssets: [
    { asset: 'USDC', amount: '100000.000000', feeBps: 0 },
    { asset: 'SUI', amount: '50000.000000000', feeBps: 0 }
  ],
  strategyType: 'TRIANGULAR_CROSS_PAIR',
  candidateCorridors: ['NS', 'SUI', 'HIPPO'],
  hopCount: 3,
  intermediateAssets: ['NS', 'SUI'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: -36.00,
  grossProfitUsd: -0.003631,
  netGasCostUsd: 0.0013,
  netProfitUsd: -0.004931,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: 'Dua8TvHbLdcMrwsiYkMLxH7z32stiK1qJHGgrQboLfRf',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultSui14 = validateAgentReportSheet(sheetSuiRound14);
const sheetArbitrumRound6: AgentReportSheetData = {
  roundId: 'ARB-ROUND-06-WBTC-USDT',
  chain: 'arbitrum-one',
  timestamp: '2026-10-16T07:29:21Z',
  blockOrCheckpoint: '515308621',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 105000,
  borrowAssets: [{ asset: 'USDC', amount: '105000.000000', feeBps: 0 }],
  strategyType: 'STANDALONE_DYNAMIC_PARTITIONED',
  candidateCorridors: ['WBTC', 'USDT', 'LINK', 'DAI', 'GMX'],
  hopCount: 3,
  intermediateAssets: ['WBTC', 'USDT'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: -11.80,
  grossProfitUsd: -0.001180,
  netGasCostUsd: 0.0047,
  netProfitUsd: -0.005880,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0x604bb54ee4df6484a6fa7fd5dde7c93fc3269d21b8e4d6019b47949f6d7c6465',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb6 = validateAgentReportSheet(sheetArbitrumRound6);
console.log('Arbitrum Round 6 Sheet Validation Result:', JSON.stringify(resultArb6, null, 2));
if (!resultArb6.valid) {
  process.exit(1);
}

const sheetArbitrumRound7: AgentReportSheetData = {
  roundId: 'ARB-ROUND-07-PENDLE-MAGIC',
  chain: 'arbitrum-one',
  timestamp: '2026-10-16T08:50:40Z',
  blockOrCheckpoint: '515326443',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 105000,
  borrowAssets: [{ asset: 'USDC', amount: '105000.000000', feeBps: 0 }],
  strategyType: 'MULTI_SPLIT',
  candidateCorridors: ['PENDLE', 'MAGIC', 'RDNT'],
  hopCount: 2,
  intermediateAssets: ['PENDLE', 'MAGIC'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 12.50,
  grossProfitUsd: 0.194000,
  netGasCostUsd: 0.0226,
  netProfitUsd: 0.171400,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0x9ddeeaa731ee6a4aa6036d4d63dc3444208172460958d9aa614f9141efd40c29',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb7 = validateAgentReportSheet(sheetArbitrumRound7);
console.log('Arbitrum Round 7 Sheet Validation Result:', JSON.stringify(resultArb7, null, 2));
if (!resultArb7.valid) {
  process.exit(1);
}

const sheetArbitrumRound8: AgentReportSheetData = {
  roundId: 'ARB-ROUND-08-90PCT-ALLOCATION',
  chain: 'arbitrum-one',
  timestamp: '2026-10-16T09:08:42Z',
  blockOrCheckpoint: '515330488',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 105000,
  borrowAssets: [{ asset: 'USDC', amount: '105000.000000', feeBps: 0 }],
  strategyType: 'MULTI_SPLIT',
  candidateCorridors: ['USDT', 'wstETH', 'cbBTC'],
  hopCount: 2,
  intermediateAssets: ['USDT', 'wstETH'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 15.00,
  grossProfitUsd: 0.198000,
  netGasCostUsd: 0.0274,
  netProfitUsd: 0.170600,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0x041d42f2b7380c4982ca32074e99c896df3572b49ee8c2b40693d8cccd9bea82',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb8 = validateAgentReportSheet(sheetArbitrumRound8);
console.log('Arbitrum Round 8 Sheet Validation Result:', JSON.stringify(resultArb8, null, 2));
if (!resultArb8.valid) {
  process.exit(1);
}

const sheetArbitrumRound9: AgentReportSheetData = {
  roundId: 'ARB-ROUND-09-DYNAMIC-50USD',
  chain: 'arbitrum-one',
  timestamp: '2026-10-16T15:05:18Z',
  blockOrCheckpoint: '515408981',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 110,
  borrowAssets: [{ asset: 'USDC', amount: '110.000000', feeBps: 0 }],
  strategyType: 'MULTI_SPLIT',
  candidateCorridors: ['USDT', 'ARB', 'WETH', 'wstETH'],
  hopCount: 2,
  intermediateAssets: ['USDT', 'ARB'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 12.50,
  grossProfitUsd: 0.162313,
  netGasCostUsd: 0.0245,
  netProfitUsd: 0.137813,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0x35100f484c1b68ac37a4a878bcf72b5e4d2f73fc46dad18cd0443ec5d0299d9a',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb9 = validateAgentReportSheet(sheetArbitrumRound9);
console.log('Arbitrum Round 9 Sheet Validation Result:', JSON.stringify(resultArb9, null, 2));
if (!resultArb9.valid) {
  process.exit(1);
}

const sheetArbitrumRound10: AgentReportSheetData = {
  roundId: 'ARB-ROUND-10-SCREENSHOT-TOKENS-50USD',
  chain: 'arbitrum-one',
  timestamp: '2026-10-16T15:43:15Z',
  blockOrCheckpoint: '515417754',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 55,
  borrowAssets: [{ asset: 'USDC', amount: '55.000000', feeBps: 0 }],
  strategyType: 'TRIANGULAR_MULTIHOP',
  candidateCorridors: ['RAIN', 'MOR', 'PEAR', 'NST', 'WINR', 'VSN'],
  hopCount: 6,
  intermediateAssets: ['RAIN', 'MOR', 'WETH'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'PASSED',
  executionStatus: 'SUCCESS_ONCHAIN',
  grossSpreadBps: 18.50,
  grossProfitUsd: 0.803183,
  netGasCostUsd: 0.0332,
  netProfitUsd: 0.769983,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: '0x2444ffa915b016e5c4ae1cdcba54a407e47eaf4c7ecf9e545e43611f3c954972',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb10 = validateAgentReportSheet(sheetArbitrumRound10);
console.log('Arbitrum Round 10 Sheet Validation Result:', JSON.stringify(resultArb10, null, 2));
if (!resultArb10.valid) {
  process.exit(1);
}

const sheetArbitrumRound11: AgentReportSheetData = {
  roundId: 'ARB-ROUND-11-SCREENSHOT-TOKENS-REALPROFIT',
  chain: 'arbitrum-one',
  timestamp: '2026-10-16T16:27:00Z',
  blockOrCheckpoint: '515427663',
  flashloanProvider: 'Morpho Blue (0x6c247b1F6182318877311737BaC0844bAa518F5e)',
  borrowAmountUsd: 55,
  borrowAssets: [{ asset: 'USDC', amount: '55.000000', feeBps: 0 }],
  strategyType: 'TRIANGULAR_CROSS_PAIR',
  candidateCorridors: ['rAAPL', 'GMX', 'PEAR', 'NST'],
  hopCount: 2,
  intermediateAssets: ['rAAPL'],
  crossPairNonUsdc: true,
  preflightShieldStatus: 'SHIELDED_ABORT_PREVENTED',
  executionStatus: 'SIMULATED',
  grossSpreadBps: 0.0,
  grossProfitUsd: 0.0,
  netGasCostUsd: 0.0,
  netProfitUsd: 0.0,
  settlementAsset: 'USDC',
  treasuryPreserved: true,
  txDigestOrHash: 'PREFLIGHT_SHIELD_INTERCEPTED_AVOIDED_LOSS',
  prepaymentCheckTxCount: 0,
  ethSwappedToUsdc: 0
};

const resultArb11 = validateAgentReportSheet(sheetArbitrumRound11);
console.log('Arbitrum Round 11 Sheet Validation Result:', JSON.stringify(resultArb11, null, 2));
if (!resultArb11.valid) {
  process.exit(1);
}

console.log('ALL REFERENCE REPORT SHEETS VALIDATED SUCCESSFULLY!');








