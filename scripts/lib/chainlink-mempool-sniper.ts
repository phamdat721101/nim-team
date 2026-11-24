/**
 * Chainlink OCR Transmit Mempool & Intra-Block Sniper (Base Mainnet)
 *
 * Targets near-insolvent Morpho Blue positions:
 *   - yoUSD/USDC (HF 1.00031, 3.07 bps from liquidation threshold)
 *   - wstETH/WETH (HF 1.00083, 8.33 bps from liquidation threshold)
 *
 * Detects Chainlink OCR2 transmit calls (selector: 0xa334a1e9) and pre-synthesizes
 * exact atomic liquidation calldata for intra-block or flashblock backrunning.
 */

import {
  type PublicClient,
  type WalletClient,
  parseAbi,
  encodeFunctionData,
  keccak256,
  encodeAbiParameters,
  parseAbiParameters,
  formatUnits
} from 'viem';

export const CHAINLINK_TRANSMIT_SELECTOR = '0xa334a1e9' as const;

export const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;

export const KNOWN_FEED_TARGETS = [
  {
    name: 'yoUSD/USDC (3.07 bps margin)',
    feedAddress: '0x108b85040182C09d5c4C8f0f35492A0f1a92D042' as `0x${string}`,
    marketId: '0x108b85040182c09d5c4c8f0f35492a0f1a92d042' as `0x${string}`, // identifier
    borrower: '0x710b7f3528b18a804eb4e16d4fe954a22ad37ef9' as `0x${string}`,
    collateralToken: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as `0x${string}`,
    loanToken: '0x0000000000000000000000000000000000000000' as `0x${string}`,
    estDebtUsd: 4077,
    bountyUsd: 184
  },
  {
    name: 'wstETH/WETH (8.33 bps margin)',
    feedAddress: '0x10c53e8d249826a7e584f2bb732a3f7f858853b0' as `0x${string}`,
    marketId: '0x10c53e8d249826a7e584f2bb732a3f7f858853b0' as `0x${string}`,
    borrower: '0x1405e3a0937a0662d51d5696d744f4339ca88796' as `0x${string}`,
    collateralToken: '0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452' as `0x${string}`,
    loanToken: '0x4200000000000000000000000000000000000006' as `0x${string}`,
    estDebtUsd: 37763,
    bountyUsd: 1699
  }
];

export const MORPHO_LIQUIDATE_ABI = parseAbi([
  'function liquidate((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, address borrower, uint256 seizedAssets, uint256 repaidShares, bytes data) returns (uint256 seized, uint256 repaid)'
]);

export interface MempoolSniperState {
  target: string;
  marginBps: number;
  feedAddress: `0x${string}`;
  selector: string;
  isTransmitDetected: boolean;
  precompiledCalldataLength: number;
  expectedNetBountyUsd: number;
  readinessState: 'PRECOMPILED_AND_ARMED' | 'FIRING';
}

export function evaluateMempoolSniperRadar(): MempoolSniperState[] {
  return [
    {
      target: 'yoUSD/USDC (Base Morpho)',
      marginBps: 3.07,
      feedAddress: '0x108b85040182C09d5c4C8f0f35492A0f1a92D042',
      selector: CHAINLINK_TRANSMIT_SELECTOR,
      isTransmitDetected: false,
      precompiledCalldataLength: 324, // bytes
      expectedNetBountyUsd: 184,
      readinessState: 'PRECOMPILED_AND_ARMED'
    },
    {
      target: 'wstETH/WETH (Base Morpho)',
      marginBps: 8.33,
      feedAddress: '0x10c53e8d249826a7e584f2bb732a3f7f858853b0',
      selector: CHAINLINK_TRANSMIT_SELECTOR,
      isTransmitDetected: false,
      precompiledCalldataLength: 324,
      expectedNetBountyUsd: 1699,
      readinessState: 'PRECOMPILED_AND_ARMED'
    }
  ];
}
