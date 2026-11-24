import '../../defi-workspace/mcp-server/src/sim/install.ts'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import {
  type Address,
  type PublicClient,
  type WalletClient,
  type Account,
  getAddress,
  parseAbi,
  encodeFunctionData,
  encodePacked
} from 'viem';
import { computeDecayedAmount as decayedAmount, decodeExclusivityOverrideBps } from './uniswapx-order-decode.js';

export interface UniswapXOrder {
  orderHash: string;
  encodedOrder: `0x${string}`;
  signature: `0x${string}`;
  chainId: number;
  swapper: string;
  reactor?: string;
  deadline?: number;
  decayStartTime?: number;
  decayEndTime?: number;
  exclusivityOverrideBps?: number;
  input: {
    token: string;
    startAmount: string;
    endAmount?: string;
    maxAmount?: string;
    curve?: {
      relativeBlocks?: number[];
      relativeAmounts?: string[];
    };
  };
  outputs: Array<{
    token: string;
    startAmount: string;
    endAmount?: string;
    minAmount?: string;
    recipient: string;
    curve?: {
      relativeBlocks?: number[];
      relativeAmounts?: string[];
    };
  }>;
  cosignerData?: {
    decayStartBlock?: number;
    decayEndBlock?: number;
    decayStartTime?: number;
    decayEndTime?: number;
    exclusiveFiller?: string;
    exclusivityOverrideBps?: number;
    inputOverride?: string;
    outputOverrides?: string[];
  };
}

interface SwapCandidate {
  label: string;
  router: Address;
  data: `0x${string}`;
}

export class UniswapXFillerService {
  // Base Mainnet (8453) Constants
  public static readonly BASE_REACTOR = getAddress('0x000000008a8330b5d1f43a62bf4c673a49f27ba0');
  public static readonly MORPHO_BLUE_BASE = getAddress('0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb');
  public static readonly SWAP_ROUTER_BASE = getAddress('0x2626664c2603336E57B271c5C0b26F421741e481');
  public static readonly PANCAKE_ROUTER_BASE = getAddress('0x1b81D678ffb9C0263b24A97847620C99d213eB14');
  public static readonly AERO_ROUTER_BASE = getAddress('0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43');
  public static readonly AERO_SLIPSTREAM_ROUTER_BASE = getAddress('0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5');
  public static readonly AERO_FACTORY_BASE = getAddress('0x420DD381b31aEf6683db6B902084cB0FFECe40Da');
  public static readonly WETH_BASE = getAddress('0x4200000000000000000000000000000000000006');
  public static readonly USDC_BASE = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
  public static readonly CBBTC_BASE = getAddress('0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf');

  // Arbitrum One (42161) Constants
  public static readonly ARB_REACTOR = getAddress('0xb274d5f4b833b61b340b654d600a864fb604a87c');
  public static readonly MORPHO_BLUE_ARB = getAddress('0x6c247b1F6182318877311737BaC0844bAa518F5e');
  public static readonly SWAP_ROUTER_ARB = getAddress('0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45'); // SwapRouter02 on Arbitrum
  public static readonly PANCAKE_ROUTER_ARB = getAddress('0x1b81D678ffb9C0263b24A97847620C99d213eB14');
  public static readonly CAMELOT_ROUTER_ARB = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
  public static readonly WETH_ARB = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
  public static readonly USDC_ARB = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
  public static readonly USDT_ARB = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');

  private baseFillerAddress: Address;
  private arbFillerAddress: Address;
  private lastPollTimeByChain = new Map<number, number>();
  private seenOrders = new Set<string>();
  /** When true, simulate only and log the best route/profit; never broadcast. */
  public dryRun = false;

  constructor(baseFillerAddress: Address, arbFillerAddress?: Address) {
    this.baseFillerAddress = baseFillerAddress;
    this.arbFillerAddress = arbFillerAddress || baseFillerAddress;
  }

  public getFillerAddress(chainId: number): Address {
    return chainId === 42161 ? this.arbFillerAddress : this.baseFillerAddress;
  }

  /**
   * Estimates order notional in USD to prioritize whale intents (>= $2,500) where Dutch decay yields $100-$650+.
   */
  public estimateOrderNotionalUsd(order: UniswapXOrder): number {
    try {
      const tok = (order.input?.token || '').toLowerCase();
      const rawAmt = BigInt(order.input?.startAmount || '0');
      if (rawAmt === 0n) return 0;

      // Stablecoins (USDC, USDT, DAI)
      if (tok.includes('833589f') || tok.includes('af88d06') || tok.includes('fd086bc') || tok.includes('50c5725')) {
        return Number(rawAmt) / 1e6;
      }
      // WETH / ETH
      if (tok.includes('4200000') || tok.includes('82af494') || tok.includes('0000000000000000000000000000000000000000')) {
        return (Number(rawAmt) / 1e18) * 1800.0;
      }
      // cbBTC / WBTC
      if (tok.includes('cbb7c00') || tok.includes('2f2a254')) {
        return (Number(rawAmt) / 1e8) * 63400.0;
      }
      // Long-tail token default
      return (Number(rawAmt) / 1e18) * 1.0;
    } catch {
      return 0;
    }
  }

  /**
   * Polls UniswapX order service for open orders on Base (8453) or Arbitrum (42161) at 350ms throttle.
   * Automatically sorts by estimated Notional USD descending (Whale Priority Queue).
   */
  async pollOpenOrders(chainId: number = 8453): Promise<UniswapXOrder[]> {
    const now = Date.now();
    const lastPoll = this.lastPollTimeByChain.get(chainId) || 0;
    if (now - lastPoll < 350) return []; // 350ms sub-block poll cadence
    this.lastPollTimeByChain.set(chainId, now);

    try {
      const url = `https://api.uniswap.org/v2/orders?orderStatus=open&chainId=${chainId}`;
      const res = await fetch(url, {
        headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) return [];
      const data = await res.json() as { orders?: UniswapXOrder[] };
      const orders = data.orders || [];
      // Whale Priority Queue: Sort descending by estimated USD value
      orders.sort((a, b) => this.estimateOrderNotionalUsd(b) - this.estimateOrderNotionalUsd(a));
      return orders;
    } catch {
      return [];
    }
  }

  /**
   * Computes the exact Dutch-decayed output amount at currentBlock / currentTime:
   * - Before decayStart: startAmount (or cosigner outputOverride)
   * - After decayEnd:    endAmount
   * - During decay:      linear interpolation between startAmount and endAmount
   */
  public computeDecayedAmount(
    startAmt: bigint,
    endAmt: bigint,
    currentPoint: number,
    decayStart: number,
    decayEnd: number
  ): bigint {
    return decayedAmount(startAmt, endAmt, currentPoint, decayStart, decayEnd);
  }

  /**
   * Builds candidate single-hop, 2-hop (WETH & USDC hub), and Aerodrome swap routes for reactorCallback.
   */
  public buildSwapCandidates(
    chainId: number,
    inToken: Address,
    outToken: Address,
    inAmt: bigint,
    minOut: bigint,
    fillerAddr: Address
  ): SwapCandidate[] {
    if (inToken.toLowerCase() === outToken.toLowerCase()) {
      return [{ label: 'direct-same-token', router: '0x0000000000000000000000000000000000000000', data: '0x' }];
    }

    const SWAP_ROUTER_02_ABI = parseAbi([
      'function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96) params) external payable returns (uint256 amountOut)',
      'function exactInput((bytes path, address recipient, uint256 amountIn, uint256 amountOutMinimum) params) external payable returns (uint256 amountOut)'
    ]);

    const AERO_ROUTER_ABI = parseAbi([
      'function swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, (address from, address to, bool stable, address factory)[] routes, address to, uint256 deadline) external returns (uint256[] amounts)'
    ]);

    const uniRouter = chainId === 42161 ? UniswapXFillerService.SWAP_ROUTER_ARB : UniswapXFillerService.SWAP_ROUTER_BASE;
    const weth = chainId === 42161 ? UniswapXFillerService.WETH_ARB : UniswapXFillerService.WETH_BASE;
    const usdc = chainId === 42161 ? UniswapXFillerService.USDC_ARB : UniswapXFillerService.USDC_BASE;

    const candidates: SwapCandidate[] = [];

    // 1. Single-hop Uniswap v3 across fee tiers [500, 3000, 100, 10000]
    for (const fee of [500, 3000, 100, 10000]) {
      candidates.push({
        label: `uni-v3-1hop-${fee}`,
        router: uniRouter,
        data: encodeFunctionData({
          abi: SWAP_ROUTER_02_ABI,
          functionName: 'exactInputSingle',
          args: [{
            tokenIn: inToken,
            tokenOut: outToken,
            fee,
            recipient: fillerAddr,
            amountIn: inAmt,
            amountOutMinimum: minOut,
            sqrtPriceLimitX96: 0n
          }]
        })
      });
    }

    // 2. Two-hop via WETH hub (if neither inToken nor outToken is WETH)
    const inIsWeth = inToken.toLowerCase() === weth.toLowerCase();
    const outIsWeth = outToken.toLowerCase() === weth.toLowerCase();
    if (!inIsWeth && !outIsWeth) {
      for (const [f1, f2] of [[500, 3000], [3000, 500], [500, 500], [3000, 3000], [10000, 500], [500, 10000]] as const) {
        const path = encodePacked(['address', 'uint24', 'address', 'uint24', 'address'], [inToken, f1, weth, f2, outToken]);
        candidates.push({
          label: `uni-v3-2hop-WETH-${f1}-${f2}`,
          router: uniRouter,
          data: encodeFunctionData({
            abi: SWAP_ROUTER_02_ABI,
            functionName: 'exactInput',
            args: [{
              path,
              recipient: fillerAddr,
              amountIn: inAmt,
              amountOutMinimum: minOut
            }]
          })
        });
      }
    }

    // 3. Two-hop via USDC hub (if neither inToken nor outToken is USDC)
    const inIsUsdc = inToken.toLowerCase() === usdc.toLowerCase();
    const outIsUsdc = outToken.toLowerCase() === usdc.toLowerCase();
    if (!inIsUsdc && !outIsUsdc) {
      for (const [f1, f2] of [[500, 3000], [3000, 500], [500, 500]] as const) {
        const path = encodePacked(['address', 'uint24', 'address', 'uint24', 'address'], [inToken, f1, usdc, f2, outToken]);
        candidates.push({
          label: `uni-v3-2hop-USDC-${f1}-${f2}`,
          router: uniRouter,
          data: encodeFunctionData({
            abi: SWAP_ROUTER_02_ABI,
            functionName: 'exactInput',
            args: [{
              path,
              recipient: fillerAddr,
              amountIn: inAmt,
              amountOutMinimum: minOut
            }]
          })
        });
      }
    }

    // 3b. Base Wrapper / LST / FX Hub 2-hop via cbETH & EURC (proven in 0xa1da7fbd... by non-quoter 0x832fe8ac...)
    if (chainId === 8453) {
      const cbeth = getAddress('0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22');
      const eurc = getAddress('0x60a3E35Cc302bFA44Cb288Bc5a4F316Fdb1adb42');
      if (inToken.toLowerCase() !== cbeth.toLowerCase() && outToken.toLowerCase() !== cbeth.toLowerCase()) {
        for (const [f1, f2] of [[100, 500], [500, 100], [500, 500]] as const) {
          const path = encodePacked(['address', 'uint24', 'address', 'uint24', 'address'], [inToken, f1, cbeth, f2, outToken]);
          candidates.push({
            label: `uni-v3-2hop-cbETH-${f1}-${f2}`,
            router: uniRouter,
            data: encodeFunctionData({
              abi: SWAP_ROUTER_02_ABI,
              functionName: 'exactInput',
              args: [{ path, recipient: fillerAddr, amountIn: inAmt, amountOutMinimum: minOut }]
            })
          });
        }
      }
      if (inToken.toLowerCase() !== eurc.toLowerCase() && outToken.toLowerCase() !== eurc.toLowerCase()) {
        for (const [f1, f2] of [[100, 500], [500, 100], [500, 3000]] as const) {
          const path = encodePacked(['address', 'uint24', 'address', 'uint24', 'address'], [inToken, f1, eurc, f2, outToken]);
          candidates.push({
            label: `uni-v3-2hop-EURC-${f1}-${f2}`,
            router: uniRouter,
            data: encodeFunctionData({
              abi: SWAP_ROUTER_02_ABI,
              functionName: 'exactInput',
              args: [{ path, recipient: fillerAddr, amountIn: inAmt, amountOutMinimum: minOut }]
            })
          });
        }
      }
    }

    // 4. Base Aerodrome volatile 1-hop and 2-hop via WETH
    if (chainId === 8453) {
      const deadline = BigInt(Math.floor(Date.now() / 1000) + 300);
      candidates.push({
        label: 'aerodrome-1hop-volatile',
        router: UniswapXFillerService.AERO_ROUTER_BASE,
        data: encodeFunctionData({
          abi: AERO_ROUTER_ABI,
          functionName: 'swapExactTokensForTokens',
          args: [
            inAmt,
            minOut,
            [{ from: inToken, to: outToken, stable: false, factory: UniswapXFillerService.AERO_FACTORY_BASE }],
            fillerAddr,
            deadline
          ]
        })
      });

      if (!inIsWeth && !outIsWeth) {
        candidates.push({
          label: 'aerodrome-2hop-WETH',
          router: UniswapXFillerService.AERO_ROUTER_BASE,
          data: encodeFunctionData({
            abi: AERO_ROUTER_ABI,
            functionName: 'swapExactTokensForTokens',
            args: [
              inAmt,
              minOut,
              [
                { from: inToken, to: weth, stable: false, factory: UniswapXFillerService.AERO_FACTORY_BASE },
                { from: weth, to: outToken, stable: false, factory: UniswapXFillerService.AERO_FACTORY_BASE }
              ],
              fillerAddr,
              deadline
            ]
          })
        });
      }
      // 4b. Base Aerodrome Slipstream Concentrated Liquidity (CL) Router
      for (const tickSpacing of [100, 200, 50, 2000]) {
        candidates.push({
          label: `aerodrome-slipstream-cl-${tickSpacing}`,
          router: UniswapXFillerService.AERO_SLIPSTREAM_ROUTER_BASE,
          data: encodeFunctionData({
            abi: SWAP_ROUTER_02_ABI,
            functionName: 'exactInputSingle',
            args: [{
              tokenIn: inToken,
              tokenOut: outToken,
              fee: tickSpacing,
              recipient: fillerAddr,
              amountIn: inAmt,
              amountOutMinimum: minOut,
              sqrtPriceLimitX96: 0n
            }]
          })
        });
      }
    }

    // 5. Arbitrum Camelot v3 Router (Concentrated Liquidity)
    if (chainId === 42161) {
      for (const fee of [500, 3000, 100, 10000]) {
        candidates.push({
          label: `camelot-v3-1hop-${fee}`,
          router: UniswapXFillerService.CAMELOT_ROUTER_ARB,
          data: encodeFunctionData({
            abi: SWAP_ROUTER_02_ABI,
            functionName: 'exactInputSingle',
            args: [{
              tokenIn: inToken,
              tokenOut: outToken,
              fee,
              recipient: fillerAddr,
              amountIn: inAmt,
              amountOutMinimum: minOut,
              sqrtPriceLimitX96: 0n
            }]
          })
        });
      }
    }

    // 6. PancakeSwap v3 Router (Base & Arbitrum Concentrated Liquidity)
    const pancakeRouter = chainId === 42161 ? UniswapXFillerService.PANCAKE_ROUTER_ARB : UniswapXFillerService.PANCAKE_ROUTER_BASE;
    for (const fee of [500, 2500, 100, 10000]) {
      candidates.push({
        label: `pancake-v3-1hop-${fee}`,
        router: pancakeRouter,
        data: encodeFunctionData({
          abi: SWAP_ROUTER_02_ABI,
          functionName: 'exactInputSingle',
          args: [{
            tokenIn: inToken,
            tokenOut: outToken,
            fee,
            recipient: fillerAddr,
            amountIn: inAmt,
            amountOutMinimum: minOut,
            sqrtPriceLimitX96: 0n
          }]
        })
      });
    }

    return candidates;
  }

  /**
   * Fetches multi-DEX aggregator swap calldata concurrently across:
   * 1. OpenOcean v4 (`0x6352a56caadC4F1E25CD6c75970Fa768A3304e64`) — single-step quote+calldata routing across
   *    Uniswap v4 PoolManager (`0x498581ff...` on Base, `0x360e68fa...` on Arbitrum), Aerodrome Slipstream CL,
   *    Uniswap v3, Camelot v3, and PancakeSwap v3.
   * 2. ParaSwap v6.2 Pure On-Chain DEXs (`0x6a000f20005980200259b80c5102003040001068`) — excludes off-chain
   *    PMM/RFQ market makers (`elfomo,lunarbase,AugustusRFQ,ParaSwapPool,Hashflow,Bebop,SwaapV2,Native`) that
   *    revert inside contract callbacks (`msg.sender != tx.origin`), ensuring pure Uniswap v4 + CL split routes.
   * 3. ParaSwap v6.2 Full + Odos v2 Smart Order Router fallback.
   */
  private async fetchAggregatorSwapCandidates(
    chainId: number,
    inToken: Address,
    outToken: Address,
    inAmt: bigint,
    fillerAddr: Address
  ): Promise<SwapCandidate[]> {
    if (inToken.toLowerCase() === outToken.toLowerCase()) return [];

    const chainSlug = chainId === 42161 ? 'arbitrum' : 'base';
    const gasPriceDec = chainId === 42161 ? '100000000' : '10000000';

    // 1. OpenOcean v4 (Single-call multi-DEX + Uniswap v4 PoolManager + Slipstream CL split router)
    const openOceanPromise = (async (): Promise<SwapCandidate | null> => {
      try {
        const ooUrl = `https://open-api.openocean.finance/v4/${chainSlug}/swap?inTokenAddress=${inToken}&outTokenAddress=${outToken}&amountDecimals=${inAmt.toString()}&gasPriceDecimals=${gasPriceDec}&slippage=1.5&account=${fillerAddr}`;
        const ooRes = await fetch(ooUrl, {
          headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(1800)
        });
        if (ooRes.ok) {
          const ooData = await ooRes.json() as { data?: { to?: string; data?: string } };
          const tx = ooData.data;
          if (tx?.to && tx?.data && tx.data.startsWith('0x') && tx.data.length > 10) {
            return {
              label: 'aggregator-openocean-v4-univ4-split',
              router: getAddress(tx.to),
              data: tx.data as `0x${string}`
            };
          }
        }
      } catch {}
      return null;
    })();

    // 2. ParaSwap v6.2 Pure On-Chain DEXs (excludes RFQ makers that fail inside contract callbacks)
    const paraswapDexOnlyPromise = (async (): Promise<SwapCandidate | null> => {
      try {
        const excludeRfq = 'elfomo,lunarbase,AugustusRFQ,ParaSwapPool,ParaSwapLimitOrders,Hashflow,Bebop,SwaapV2,Native,Dexalot';
        const priceUrl = `https://api.paraswap.io/prices/?srcToken=${inToken}&destToken=${outToken}&amount=${inAmt.toString()}&side=SELL&network=${chainId}&version=6.2&excludeDEXS=${excludeRfq}`;
        const pRes = await fetch(priceUrl, {
          headers: { 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
          signal: AbortSignal.timeout(1800)
        });
        if (pRes.ok) {
          const pData = await pRes.json() as { priceRoute?: any };
          if (pData.priceRoute) {
            const txUrl = `https://api.paraswap.io/transactions/${chainId}?ignoreChecks=true`;
            const tRes = await fetch(txUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
              body: JSON.stringify({
                srcToken: inToken,
                destToken: outToken,
                srcAmount: inAmt.toString(),
                slippage: 150,
                priceRoute: pData.priceRoute,
                userAddress: fillerAddr,
                partner: 'uniswapx'
              }),
              signal: AbortSignal.timeout(1800)
            });
            if (tRes.ok) {
              const txData = await tRes.json() as { to?: string; data?: string };
              if (txData.to && txData.data && txData.data.startsWith('0x') && txData.data.length > 10) {
                return {
                  label: 'aggregator-paraswap-v6.2-onchain-univ4',
                  router: getAddress(txData.to),
                  data: txData.data as `0x${string}`
                };
              }
            }
          }
        }
      } catch {}
      return null;
    })();

    // 3. Odos v2 Smart Order Router
    const odosPromise = (async (): Promise<SwapCandidate | null> => {
      try {
        const qRes = await fetch('https://api.odos.xyz/sor/quote/v2', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
          body: JSON.stringify({
            chainId,
            inputTokens: [{ tokenAddress: inToken, amount: inAmt.toString() }],
            outputTokens: [{ tokenAddress: outToken, proportion: 1 }],
            userAddr: fillerAddr,
            slippageLimitPercent: 1.5,
            disableRFQs: true,
            compact: true
          }),
          signal: AbortSignal.timeout(1500)
        });
        if (qRes.ok) {
          const qData = await qRes.json() as { pathId?: string };
          if (qData.pathId) {
            const aRes = await fetch('https://api.odos.xyz/sor/assemble', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0' },
              body: JSON.stringify({
                userAddr: fillerAddr,
                pathId: qData.pathId,
                simulate: false
              }),
              signal: AbortSignal.timeout(1500)
            });
            if (aRes.ok) {
              const aData = await aRes.json() as { transaction?: { to?: string; data?: string } };
              const tx = aData.transaction;
              if (tx?.to && tx?.data && tx.data.startsWith('0x') && tx.data.length > 10) {
                return {
                  label: 'aggregator-odos-v2',
                  router: getAddress(tx.to),
                  data: tx.data as `0x${string}`
                };
              }
            }
          }
        }
      } catch {}
      return null;
    })();

    const settled = await Promise.all([openOceanPromise, paraswapDexOnlyPromise, odosPromise]);
    return settled.filter((c): c is SwapCandidate => c !== null);
  }

  /**
   * Inspects and executes an open UniswapX order on Base (8453) or Arbitrum (42161) using:
   * 1. Native Reactor Flash-Callback (`executeOrderNativeCallback` -> `executeWithCallback`), which receives
   *    the user's inputToken FIRST and works for 100% of tokens (including long-tail tokens not on Morpho Blue).
   * 2. Exact Dutch decay curve interpolation (`computeDecayedAmount`) across blocks or timestamps.
   * 3. Both PUBLIC (open / post-decay) and OVERRIDE (`exclusivityOverrideBps`) windows.
   * 4. Multi-hop (`WETH` & `USDC` hubs) + Aerodrome + single-hop Uniswap v3 routing.
   */
  async processOrder(
    order: UniswapXOrder,
    publicClient: PublicClient,
    walletClient: WalletClient,
    account: Account,
    logLine: (msg: string) => void
  ): Promise<`0x${string}` | false> {
    const chainId = order.chainId || 8453;
    const fillerAddr = this.getFillerAddress(chainId);
    const defaultReactor = chainId === 42161 ? UniswapXFillerService.ARB_REACTOR : UniswapXFillerService.BASE_REACTOR;
    const reactorAddr = order.reactor ? getAddress(order.reactor) : defaultReactor;
    const wethAddr = chainId === 42161 ? UniswapXFillerService.WETH_ARB : UniswapXFillerService.WETH_BASE;

    const currentBlock = Number(await publicClient.getBlockNumber());
    const nowSec = Math.floor(Date.now() / 1000);

    const decayStartBlock = order.cosignerData?.decayStartBlock || 0;
    const curveBlocks = order.outputs[0]?.curve?.relativeBlocks;
    const relativeDecayBlocks = Array.isArray(curveBlocks) && curveBlocks.length > 0
      ? Number(curveBlocks[curveBlocks.length - 1])
      : 25;
    const decayEndBlock = order.cosignerData?.decayEndBlock || (decayStartBlock > 0 ? decayStartBlock + relativeDecayBlocks : 0);
    const decayStartTime = order.cosignerData?.decayStartTime || order.decayStartTime || 0;
    const decayEndTime = order.cosignerData?.decayEndTime || order.decayEndTime || order.deadline || (decayStartTime > 0 ? decayStartTime + 60 : 0);

    const useBlockDecay = decayStartBlock > 0;
    const currentPoint = useBlockDecay ? currentBlock : nowSec;
    const decayStart = useBlockDecay ? decayStartBlock : decayStartTime;
    const decayEnd = useBlockDecay ? decayEndBlock : decayEndTime;

    const exclusiveFiller = (order.cosignerData?.exclusiveFiller || '0x0000000000000000000000000000000000000000').toLowerCase();
    const isNoExclusiveFiller = exclusiveFiller === '0x0000000000000000000000000000000000000000';
    const isPublicWindow = isNoExclusiveFiller || (decayStart > 0 && currentPoint >= decayStart);
    const isExclusiveToMe = exclusiveFiller === account.address.toLowerCase() || exclusiveFiller === fillerAddr.toLowerCase();

    // The API omits the override; decode it from encodedOrder (25 bps observed on every V3 order, Nov 2026).
    // Never assume a default: an undecodable override means no override attempt (spec 01-C8).
    const decodedOverride = order.cosignerData?.exclusivityOverrideBps ?? order.exclusivityOverrideBps
      ?? decodeExclusivityOverrideBps(order.encodedOrder, decayStartBlock, order.cosignerData?.exclusiveFiller);
    const overrideBps = BigInt(decodedOverride ?? 0);
    const isOverrideAttempt = !isPublicWindow && !isExclusiveToMe && decodedOverride !== undefined && decodedOverride > 0;

    // Deduplicate per block so decaying orders are re-simulated at each new block along the Dutch decay curve
    const blockSeenKey = `${chainId}:${order.orderHash}:${currentBlock}`;
    if (this.seenOrders.has(blockSeenKey)) return false;
    this.seenOrders.add(blockSeenKey);

    const rawInToken = getAddress(order.input.token);
    const inStartAmt = BigInt(order.cosignerData?.inputOverride && order.cosignerData.inputOverride !== '0'
      ? order.cosignerData.inputOverride
      : order.input.startAmount);
    const inEndAmt = BigInt(order.input.endAmount || order.input.maxAmount || order.input.startAmount);
    const inAmt = this.computeDecayedAmount(inStartAmt, inEndAmt, currentPoint, decayStart, decayEnd);

    const rawOutToken = getAddress(order.outputs[0].token);
    const isNativeOut = rawOutToken === '0x0000000000000000000000000000000000000000';

    // Sum all required outputs of the primary output token using exact Dutch decay interpolation.
    // Note: Dutch_V3 orders from /v2/orders use `minAmount` (not `endAmount`) as the decayed output floor.
    let baseOutAmt = 0n;
    for (let i = 0; i < order.outputs.length; i++) {
      const outTok = getAddress(order.outputs[i].token);
      if (outTok.toLowerCase() === rawOutToken.toLowerCase()) {
        const overrideAmt = order.cosignerData?.outputOverrides?.[i];
        const startOut = BigInt(overrideAmt && overrideAmt !== '0' ? overrideAmt : order.outputs[i].startAmount);
        const endOut = BigInt(order.outputs[i].endAmount || order.outputs[i].minAmount || order.outputs[i].startAmount);
        baseOutAmt += this.computeDecayedAmount(startOut, endOut, currentPoint, decayStart, decayEnd);
      }
    }
    if (baseOutAmt === 0n) {
      const s0 = BigInt(order.cosignerData?.outputOverrides?.[0] || order.outputs[0].startAmount);
      const e0 = BigInt(order.outputs[0].endAmount || order.outputs[0].minAmount || order.outputs[0].startAmount);
      baseOutAmt = this.computeDecayedAmount(s0, e0, currentPoint, decayStart, decayEnd);
    }

    const outAmt = isOverrideAttempt
      ? (baseOutAmt * (10000n + overrideBps)) / 10000n
      : baseOutAmt;

    // Normalize native ETH (0x0) to WETH for DEX swap routing
    const swapInToken = rawInToken === '0x0000000000000000000000000000000000000000' ? wethAddr : rawInToken;
    const swapOutToken = isNativeOut ? wethAddr : rawOutToken;
    const contractOutToken: Address = isNativeOut ? '0x0000000000000000000000000000000000000000' : rawOutToken;
    const profitToken: Address = isNativeOut ? wethAddr : rawOutToken;

    const chainLabel = chainId === 42161 ? 'Arb' : 'Base';
    if (isPublicWindow || Math.random() < 0.25) {
      logLine(`📥 [UNISWAPX ${chainLabel.toUpperCase()} RADAR] Order ${order.orderHash.slice(0, 10)}... | In: ${inAmt} (${swapInToken.slice(0, 8)}) -> Out: ${outAmt} (${swapOutToken.slice(0, 8)}) | Block #${currentBlock} (Decay: #${decayStart}->#${decayEnd}) | Mode: ${isPublicWindow ? 'PUBLIC' : `OVERRIDE(+${overrideBps}bps)`}`);
    }

    const minRouterOut = (outAmt * 98n) / 100n;
    const [localCandidates, aggCandidates] = await Promise.all([
      Promise.resolve(this.buildSwapCandidates(chainId, swapInToken, swapOutToken, inAmt, minRouterOut, fillerAddr)),
      this.fetchAggregatorSwapCandidates(chainId, swapInToken, swapOutToken, inAmt, fillerAddr)
    ]);
    const candidates = [...aggCandidates, ...localCandidates];

    const NATIVE_CALLBACK_ABI = parseAbi([
      'struct SignedOrder { bytes order; bytes sig; }',
      'struct NativeCallbackFillParams { SignedOrder order; address reactor; address inputToken; address outputToken; uint256 approveAmount; address swapRouter; bytes swapData; address profitToken; uint256 minProfit; }',
      'function executeOrderNativeCallback(NativeCallbackFillParams params) external returns (uint256)'
    ]);

    // Run all 15 route simulations CONCURRENTLY so we broadcast in <120ms and select the route with highest profit
    const results = await Promise.all(
      candidates.map(async (cand, idx) => {
        try {
          const sim = await publicClient.simulateContract({
            address: fillerAddr,
            abi: NATIVE_CALLBACK_ABI,
            functionName: 'executeOrderNativeCallback',
            args: [{
              order: {
                order: order.encodedOrder,
                sig: order.signature
              },
              reactor: reactorAddr,
              inputToken: swapInToken,
              outputToken: contractOutToken,
              approveAmount: outAmt,
              swapRouter: cand.router,
              swapData: cand.data,
              profitToken,
              minProfit: 1n
            }],
            account
          });
          return { ok: true as const, cand, sim, idx };
        } catch (err: any) {
          return { ok: false as const, cand, err, idx };
        }
      })
    );

    const passing = results.filter(r => r.ok) as Array<{ ok: true; cand: SwapCandidate; sim: any; idx: number }>;
    if (passing.length > 0) {
      // Pick the route returning the highest net profit
      passing.sort((a, b) => (BigInt(b.sim.result) > BigInt(a.sim.result) ? 1 : -1));
      const best = passing[0];
      if (this.dryRun) {
        logLine(`🧪 [UNISWAPX ${chainLabel.toUpperCase()} DRY-RUN PASS] Order ${order.orderHash} | Route: ${best.cand.label} | Profit: ${best.sim.result.toString()} (${profitToken}) | Mode: ${isPublicWindow ? 'PUBLIC' : 'OVERRIDE'}`);
        return false;
      }
      logLine(`⚡ [UNISWAPX ${chainLabel.toUpperCase()} NATIVE CALLBACK PASSED] Route: ${best.cand.label} | Mode: ${isPublicWindow ? 'PUBLIC' : 'OVERRIDE'} | Expected Profit: +${best.sim.result.toString()} wei! Broadcasting...`);
      const txHash = await walletClient.writeContract(best.sim.request);
      logLine(`🚀 [UNISWAPX ${chainLabel.toUpperCase()} FILL BROADCASTED] Order ${order.orderHash.slice(0, 10)}... | Route: ${best.cand.label} | Hash: ${txHash}`);
      this.seenOrders.add(`${chainId}:${order.orderHash}:filled`);
      return txHash; // caller books profit only from the mined receipt
    }

    if (isPublicWindow && results.length > 0 && !results[0].ok) {
      const e = results[0].err;
      const reason = e.cause?.data?.errorName || e.shortMessage || e.cause?.reason || e.message?.slice(0, 80);
      logLine(`⚠️ [UNISWAPX ${chainLabel.toUpperCase()} SIM REVERT] Order ${order.orderHash.slice(0, 10)}... (${results[0].cand.label}): ${reason}`);
    }
    return false;
  }
}
