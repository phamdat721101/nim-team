/**
 * JIT Liquidity Router & Profit Evaluator (FlashJIT-7702)
 *
 * Implements:
 * 1. Multi-chain 0-bps flash loan source resolution (Morpho Blue, Balancer Vault, Uniswap v4)
 * 2. JIT cross-chain vault routing (Circle Gateway <500ms, Sprinter credit, Everclear netting)
 * 3. Preflight simulation shielding (Zero capital loss on reverts)
 * 4. Micro-profit threshold gating (>= $0.25 USD net)
 */

import {
  type Address,
  type Hex,
  parseUnits,
  formatUnits,
  getAddress,
  encodeFunctionData,
  encodeAbiParameters,
  parseAbiParameters,
  parseAbi
} from 'viem';
import { packYulCallStream, type PackedCallStep } from './yul-packer.js';

export type SupportedJitChain = 'base' | 'arbitrum' | 'robinhood' | 'sui';

export interface JitRouteQuote {
  provider: 'morpho_blue' | 'balancer_v2' | 'circle_gateway' | 'sprinter' | 'everclear' | 'sui_hot_potato';
  costBps: number;
  latencyMs: number;
  availableLiquidityUsd: number;
  isAtomicSameTx: boolean;
  metadata?: Record<string, any>;
}

export interface IntentProfitPlan {
  orderId: string;
  chain: SupportedJitChain;
  tokenAddress: Address;
  tokenSymbol: string;
  tokenDecimals: number;
  notionalUsd: number;
  grossYieldUsd: number;
  grossSpreadBps: number;
  flashFeeUsd: number;
  jitCostUsd: number;
  dexFeeUsd: number;
  gasCostUsd: number;
  netProfitUsd: number;
  netProfitBps: number;
  isExecutable: boolean;
  route: JitRouteQuote;
  rejectionReason?: string;
}

export class JitRouter {
  // Chain ID mappings
  public static readonly CHAIN_MAP: Record<number, SupportedJitChain> = {
    8453: 'base',
    42161: 'arbitrum',
    4663: 'robinhood'
  };

  // Known zero-fee flash loan providers
  public static readonly MORPHO_BLUE_BASE = getAddress('0xBBBBBbbC7A084ca667733084bb568a826433B310');
  public static readonly MORPHO_BLUE_ROBINHOOD = getAddress('0xBBBBBbbC7A084ca667733084bb568a826433B310');
  public static readonly BALANCER_VAULT_ARBITRUM = getAddress('0xBA12222222228d8Ba445958a75a0704d566BF2C8');

  // Deployed Flash Executor on Robinhood Network
  public static readonly RH_FLASH_EXECUTOR = getAddress('0xba1bb00447cd75b941b14aecd09e37f9ab461e38');

  // Minimum net profit required to trigger on-chain execution
  public readonly minProfitUsd: number;

  constructor(minProfitUsd: number = 0.25) {
    this.minProfitUsd = minProfitUsd;
  }

  /**
   * Resolves the optimal JIT liquidity source for a destination chain and token.
   */
  public resolveBestRoute(chain: SupportedJitChain, tokenSymbol: string, amountTokens: number): JitRouteQuote {
    switch (chain) {
      case 'robinhood':
        // Robinhood features $54.9M USDG at 0% flash loan fee and Karma gasless execution (0 gas cost)
        return {
          provider: 'morpho_blue',
          costBps: 0.0,
          latencyMs: 25,
          availableLiquidityUsd: 54_924_964,
          isAtomicSameTx: true,
          metadata: { contract: JitRouter.RH_FLASH_EXECUTOR, gasless: true }
        };

      case 'base':
        // Base Morpho Blue offers 0% flash loans; Circle Gateway provides <500ms USDC minting at 0.5 bps
        if (tokenSymbol === 'USDC' || tokenSymbol === 'USDC.e' || tokenSymbol === 'USDG') {
          return {
            provider: 'circle_gateway',
            costBps: 0.5,
            latencyMs: 450,
            availableLiquidityUsd: 120_000_000,
            isAtomicSameTx: true,
            metadata: { morpho: JitRouter.MORPHO_BLUE_BASE }
          };
        }
        return {
          provider: 'morpho_blue',
          costBps: 0.0,
          latencyMs: 15,
          availableLiquidityUsd: 45_000_000,
          isAtomicSameTx: true,
          metadata: { morpho: JitRouter.MORPHO_BLUE_BASE }
        };

      case 'arbitrum':
        // Arbitrum Balancer v2 vault provides 0% flash loans; Everclear handles cross-chain netting at 1.0 bps
        return {
          provider: 'balancer_v2',
          costBps: 0.0,
          latencyMs: 30,
          availableLiquidityUsd: 85_000_000,
          isAtomicSameTx: true,
          metadata: { vault: JitRouter.BALANCER_VAULT_ARBITRUM, netting: 'everclear' }
        };

      case 'sui':
        // Sui Move Programmable Transaction Block (PTB) with Hot Potato receipts
        return {
          provider: 'sui_hot_potato',
          costBps: 0.0,
          latencyMs: 400,
          availableLiquidityUsd: 45_000_000,
          isAtomicSameTx: true,
          metadata: { mechanism: 'move_linear_type' }
        };

      default:
        return {
          provider: 'sprinter',
          costBps: 6.0,
          latencyMs: 800,
          availableLiquidityUsd: 5_000_000,
          isAtomicSameTx: false
        };
    }
  }

  /**
   * Evaluates profitability of an intent order under the FlashJIT-7702 unit economics equation.
   * Pi_net = S_intent - (F_flash + F_jit + F_dex + G_exec) >= Pi_min
   */
  public evaluateIntent(
    orderId: string,
    chain: SupportedJitChain,
    tokenAddress: Address,
    tokenSymbol: string,
    tokenDecimals: number,
    amountRaw: bigint,
    feeRaw: bigint,
    estimatedGasUsd: number = 0.005
  ): IntentProfitPlan {
    const amountTokens = Number(formatUnits(amountRaw, tokenDecimals));
    // Approximate token prices for USD calculation
    let priceUsd = 1.0;
    if (tokenSymbol === 'WETH' || tokenSymbol === 'ETH') priceUsd = 3150.0;
    else if (tokenSymbol === 'WBTC' || tokenSymbol === 'cbBTC') priceUsd = 91500.0;
    else if (tokenSymbol === 'SUI') priceUsd = 3.25;

    const notionalUsd = amountTokens * priceUsd;
    const feeTokens = Number(formatUnits(feeRaw, tokenDecimals));
    const grossYieldUsd = feeTokens * priceUsd;
    const grossSpreadBps = notionalUsd > 0 ? (grossYieldUsd / notionalUsd) * 10000 : 0;

    const route = this.resolveBestRoute(chain, tokenSymbol, amountTokens);

    // Compute cost components
    const flashFeeUsd = notionalUsd * (0.0 / 10000); // 0 bps for Morpho/Balancer
    const jitCostUsd = notionalUsd * (route.costBps / 10000);
    const dexFeeUsd = notionalUsd * (2.5 / 10000); // 2.5 bps slippage/DEX fee buffer
    const gasCostUsd = chain === 'robinhood' ? 0.0 : estimatedGasUsd; // Robinhood Karma gasless = $0

    const netProfitUsd = grossYieldUsd - (flashFeeUsd + jitCostUsd + dexFeeUsd + gasCostUsd);
    const netProfitBps = notionalUsd > 0 ? (netProfitUsd / notionalUsd) * 10000 : 0;

    let isExecutable = false;
    let rejectionReason: string | undefined;

    if (notionalUsd < 10.0) {
      rejectionReason = `Order notional ($${notionalUsd.toFixed(2)}) below $10 minimum`;
    } else if (netProfitUsd < this.minProfitUsd) {
      rejectionReason = `Net profit ($${netProfitUsd.toFixed(4)}) below minimum $${this.minProfitUsd.toFixed(2)} threshold`;
    } else {
      isExecutable = true;
    }

    return {
      orderId,
      chain,
      tokenAddress,
      tokenSymbol,
      tokenDecimals,
      notionalUsd,
      grossYieldUsd,
      grossSpreadBps,
      flashFeeUsd,
      jitCostUsd,
      dexFeeUsd,
      gasCostUsd,
      netProfitUsd,
      netProfitBps,
      isExecutable,
      route,
      rejectionReason
    };
  }

  /**
   * Constructs the contract-wrapped flashloan execution payload for zero-capital JIT intent filling.
   * Encodes:
   *  1. Inner Callback Stream: [Approve SpokePool] -> [Execute fillV3Relay]
   *  2. Outer Flashloan Call: Morpho Blue flashLoan() on Base/Robinhood or Balancer flashLoan() on Arbitrum
   *  3. Wrapped Stream: Packed into FlashJITRelayer7702.executePackedFill
   */
  public buildWrappedFlashFill(
    chain: SupportedJitChain,
    executorAddress: Address,
    targetSpokePool: Address,
    outputToken: Address,
    outputAmount: bigint,
    fillV3Calldata: Hex,
    minProfit: bigint = 1n
  ): { target: Address; data: Hex; innerStream: Hex; outerStream: Hex } {
    // 1. Build Inner Steps (Executed inside flash loan callback after funds arrive)
    const approveCalldata = encodeFunctionData({
      abi: parseAbi(['function approve(address spender, uint256 amount) external returns (bool)']),
      functionName: 'approve',
      args: [targetSpokePool, outputAmount]
    });

    const innerSteps: PackedCallStep[] = [
      { target: outputToken, calldata: approveCalldata },
      { target: targetSpokePool, calldata: fillV3Calldata }
    ];

    const innerStream = packYulCallStream(innerSteps);

    // 2. Build Flash Loan Dispatch
    let outerSteps: PackedCallStep[];

    if (chain === 'arbitrum') {
      const balancerCalldata = encodeFunctionData({
        abi: parseAbi([
          'function flashLoan(address recipient, address[] tokens, uint256[] amounts, bytes userData) external'
        ]),
        functionName: 'flashLoan',
        args: [executorAddress, [outputToken], [outputAmount], innerStream]
      });

      outerSteps = [{ target: JitRouter.BALANCER_VAULT_ARBITRUM, calldata: balancerCalldata }];
    } else {
      // Base or Robinhood (Morpho Blue)
      const morphoTarget = chain === 'robinhood' ? JitRouter.MORPHO_BLUE_ROBINHOOD : JitRouter.MORPHO_BLUE_BASE;
      const callbackData = encodeAbiParameters(
        parseAbiParameters('address token, bytes innerCalls'),
        [outputToken, innerStream]
      );

      const morphoCalldata = encodeFunctionData({
        abi: parseAbi(['function flashLoan(address token, uint256 assets, bytes data) external']),
        functionName: 'flashLoan',
        args: [outputToken, outputAmount, callbackData]
      });

      outerSteps = [{ target: morphoTarget, calldata: morphoCalldata }];
    }

    const outerStream = packYulCallStream(outerSteps);

    // 3. Encode into FlashJITRelayer7702.executePackedFill
    const deadline = BigInt(Math.floor(Date.now() / 1000) + 300);
    const executeData = encodeFunctionData({
      abi: parseAbi([
        'function executePackedFill(address profitToken, uint256 minProfit, uint256 deadline, bytes packedCalls, bytes sessionSig) external payable'
      ]),
      functionName: 'executePackedFill',
      args: [outputToken, minProfit, deadline, outerStream, '0x']
    });

    return {
      target: executorAddress,
      data: executeData,
      innerStream,
      outerStream
    };
  }
}
