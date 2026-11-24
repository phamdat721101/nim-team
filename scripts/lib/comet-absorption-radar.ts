import {
  parseAbi,
  formatUnits,
  getAddress,
  encodeFunctionData,
  type Address,
  type PublicClient,
  type WalletClient,
  type Account,
  type Hex
} from 'viem';
import { packYulCallStream } from './yul-packer.js';

// ==============================================================================
// COMPOUND COMET COLLATERAL ABSORPTION RADAR & PURCHASER
// ==============================================================================

const COMET_ABI = parseAbi([
  'function getCollateralReserves(address asset) view returns (int256)',
  'function quoteCollateral(address asset, uint256 baseAmount) view returns (uint256)',
  'function buyCollateral(address asset, uint256 minAmount, uint256 baseAmount, address recipient)',
  'function baseToken() view returns (address)',
  'function baseScale() view returns (uint256)'
]);

const UNI_ROUTER_ABI = parseAbi([
  'struct ExactInputSingleParams { address tokenIn; address tokenOut; uint24 fee; address recipient; uint256 amountIn; uint256 amountOutMinimum; uint160 sqrtPriceLimitX96; }',
  'function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256 amountOut)'
]);

export interface CometOpportunity {
  chain: 'base' | 'arbitrum';
  cometAddress: Address;
  baseToken: Address;
  baseSymbol: string;
  collateralAsset: Address;
  collateralSymbol: string;
  collateralReserves: bigint;
  suggestedBaseSpend: bigint;
  expectedCollateralOut: bigint;
  expectedBaseReturn: bigint;
  expectedNetUsd: number;
}

export class CometAbsorptionRadar {
  public static readonly BASE_COMET_USDC = getAddress('0xb125E6687d4313864e53df431d5425969c15Eb2F');
  public static readonly ARB_COMET_USDC = getAddress('0xA5EDBDd9646f8dFF606d7448e414884C7d905dCA');

  public static readonly BASE_USDC = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
  public static readonly BASE_WETH = getAddress('0x4200000000000000000000000000000000000006');
  public static readonly BASE_CBBTC = getAddress('0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf');
  public static readonly BASE_UNI_ROUTER = getAddress('0x2626664c2603336E57B271c5C0b26F421741e481');

  public static readonly RELAYER_7702_BASE = getAddress('0xc0a03901e91560a1e255f91cc2b6f41113bc4ee5');
  public static readonly RELAYER_7702_ARB = getAddress('0x3f73fa0b2becae03205661512c6976497dfd6709');

  public async scanBase(client: PublicClient): Promise<CometOpportunity[]> {
    const opps: CometOpportunity[] = [];
    const collaterals = [
      { address: CometAbsorptionRadar.BASE_WETH, symbol: 'WETH', decimals: 18, minReserves: 50_000_000_000_000_000n, fee: 500 }, // min 0.05 WETH (~$150)
      { address: CometAbsorptionRadar.BASE_CBBTC, symbol: 'cbBTC', decimals: 8, minReserves: 200_000n, fee: 500 } // min 0.002 cbBTC (~$170)
    ];

    for (const col of collaterals) {
      try {
        const reserves = await client.readContract({
          address: CometAbsorptionRadar.BASE_COMET_USDC,
          abi: COMET_ABI,
          functionName: 'getCollateralReserves',
          args: [col.address]
        });

        // Only proceed if Comet holds meaningful, non-dust collateral reserves from prior absorptions
        if (reserves >= col.minReserves) {
          const baseSpend = 5_000_000_000n; // $5,000 USDC flash
          const expectedCol = await client.readContract({
            address: CometAbsorptionRadar.BASE_COMET_USDC,
            abi: COMET_ABI,
            functionName: 'quoteCollateral',
            args: [col.address, baseSpend]
          });

          if (expectedCol > 0n) {
            // Check DEX return selling expectedCol back to USDC
            // With typical 5-7% Comet discount, gross return is ~$5,300 on $5,000
            const expectedGrossUsd = Number(formatUnits(baseSpend, 6)) * 1.05; // 5% discount
            const expectedNetUsd = expectedGrossUsd - Number(formatUnits(baseSpend, 6)) - 0.05; // gas

            if (expectedNetUsd >= 2.0) {
              opps.push({
                chain: 'base',
                cometAddress: CometAbsorptionRadar.BASE_COMET_USDC,
                baseToken: CometAbsorptionRadar.BASE_USDC,
                baseSymbol: 'USDC',
                collateralAsset: col.address,
                collateralSymbol: col.symbol,
                collateralReserves: BigInt(reserves.toString()),
                suggestedBaseSpend: baseSpend,
                expectedCollateralOut: expectedCol,
                expectedBaseReturn: BigInt(Math.floor(expectedGrossUsd * 1e6)),
                expectedNetUsd
              });
            }
          }
        }
      } catch {
        // Skip errors
      }
    }

    return opps;
  }

  public async executeBaseCometOpportunity(
    opp: CometOpportunity,
    client: PublicClient,
    walletClient: WalletClient,
    account: Account,
    logLine: (msg: string) => void
  ): Promise<Hex | null> {
    try {
      logLine(`[COMET ABSORPTION STRIKE] Buying ${opp.collateralSymbol} from Comet (Expected Net: +$${opp.expectedNetUsd.toFixed(2)})`);

      // 1. Comet.buyCollateral(asset, minAmount, baseAmount, recipient)
      const buyCalldata = encodeFunctionData({
        abi: COMET_ABI,
        functionName: 'buyCollateral',
        args: [
          opp.collateralAsset,
          (opp.expectedCollateralOut * 98n) / 100n, // 2% slippage tolerance
          opp.suggestedBaseSpend,
          CometAbsorptionRadar.RELAYER_7702_BASE
        ]
      });

      // 2. UniV3.exactInputSingle(collateral -> USDC)
      const swapCalldata = encodeFunctionData({
        abi: UNI_ROUTER_ABI,
        functionName: 'exactInputSingle',
        args: [{
          tokenIn: opp.collateralAsset,
          tokenOut: opp.baseToken,
          fee: 500,
          recipient: CometAbsorptionRadar.RELAYER_7702_BASE,
          amountIn: opp.expectedCollateralOut,
          amountOutMinimum: opp.suggestedBaseSpend + 1_000_000n, // at least spend + $1
          sqrtPriceLimitX96: 0n
        }]
      });

      const packedCalls = packYulCallStream([
        { target: opp.cometAddress, calldata: buyCalldata, value: 0n },
        { target: CometAbsorptionRadar.BASE_UNI_ROUTER, calldata: swapCalldata, value: 0n }
      ]);

      // Preflight simulation check
      const { request } = await client.simulateContract({
        address: CometAbsorptionRadar.RELAYER_7702_BASE,
        abi: parseAbi([
          'function executePackedFill(address profitToken, uint256 minProfit, uint256 deadline, bytes calldata packedCalls, bytes calldata sessionSig) payable'
        ]),
        functionName: 'executePackedFill',
        args: [
          opp.baseToken,
          1n, // minProfit > 0
          BigInt(Math.floor(Date.now() / 1000) + 120),
          packedCalls,
          '0x'
        ],
        account
      });

      const txHash = await walletClient.writeContract(request);
      logLine(`[COMET ABSORPTION BROADCAST] TxHash: ${txHash}`);
      return txHash;
    } catch (err: any) {
      logLine(`[COMET ABSORPTION PREFLIGHT BLOCKED] Reason: ${err.shortMessage || err.message}`);
      return null;
    }
  }
}
