// Router calldata builders for filling a UniswapX order through the filler's reactorCallback.
// Single-hop, 2-hop (WETH and USDC hubs) and Aerodrome routes on Base (8453) and Arbitrum (42161). Pure: no RPC.
import { type Address, getAddress, parseAbi, encodeFunctionData, encodePacked } from 'viem';

const AERO_FACTORY_BASE = getAddress('0x420DD381b31aEf6683db6B902084cB0FFECe40Da');
const AERO_ROUTER_BASE = getAddress('0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43');
const AERO_SLIPSTREAM_ROUTER_BASE = getAddress('0xBE6D8f0d05cC4be24d5167a3eF062215bE6D18a5');
const CAMELOT_ROUTER_ARB = getAddress('0x1F721E2E82F6676FCE4eA07A5958cF098D339e18');
const PANCAKE_ROUTER_ARB = getAddress('0x1b81D678ffb9C0263b24A97847620C99d213eB14');
const PANCAKE_ROUTER_BASE = getAddress('0x1b81D678ffb9C0263b24A97847620C99d213eB14');
const SWAP_ROUTER_ARB = getAddress('0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45');
const SWAP_ROUTER_BASE = getAddress('0x2626664c2603336E57B271c5C0b26F421741e481');
const USDC_ARB = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const USDC_BASE = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
const WETH_ARB = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WETH_BASE = getAddress('0x4200000000000000000000000000000000000006');

export interface SwapCandidate {
  label: string;
  router: Address;
  data: `0x${string}`;
}

/** Builds candidate swap routes whose output lands on `fillerAddr`. */
export function buildSwapCandidates(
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

  const uniRouter = chainId === 42161 ? SWAP_ROUTER_ARB : SWAP_ROUTER_BASE;
  const weth = chainId === 42161 ? WETH_ARB : WETH_BASE;
  const usdc = chainId === 42161 ? USDC_ARB : USDC_BASE;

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
      router: AERO_ROUTER_BASE,
      data: encodeFunctionData({
        abi: AERO_ROUTER_ABI,
        functionName: 'swapExactTokensForTokens',
        args: [
          inAmt,
          minOut,
          [{ from: inToken, to: outToken, stable: false, factory: AERO_FACTORY_BASE }],
          fillerAddr,
          deadline
        ]
      })
    });

    if (!inIsWeth && !outIsWeth) {
      candidates.push({
        label: 'aerodrome-2hop-WETH',
        router: AERO_ROUTER_BASE,
        data: encodeFunctionData({
          abi: AERO_ROUTER_ABI,
          functionName: 'swapExactTokensForTokens',
          args: [
            inAmt,
            minOut,
            [
              { from: inToken, to: weth, stable: false, factory: AERO_FACTORY_BASE },
              { from: weth, to: outToken, stable: false, factory: AERO_FACTORY_BASE }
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
        router: AERO_SLIPSTREAM_ROUTER_BASE,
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
        router: CAMELOT_ROUTER_ARB,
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
  const pancakeRouter = chainId === 42161 ? PANCAKE_ROUTER_ARB : PANCAKE_ROUTER_BASE;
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
