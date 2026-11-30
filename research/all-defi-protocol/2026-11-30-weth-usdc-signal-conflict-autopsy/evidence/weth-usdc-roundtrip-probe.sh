#!/usr/bin/env bash
# Read-only probe: exact round-trip quotes on the Arbitrum WETH/USDC pools the engine watches.
# Usage: bash weth-usdc-roundtrip-probe.sh [rpc]   (≈70 eth_calls, < 1 min)
set -euo pipefail
R=${1:-https://arb1.arbitrum.io/rpc}
USDC=0xaf88d065e77c8cC2239327C5EDb3A432268e5831; WETH=0x82aF49447D8a07e3bd95BD0d56f35241523fBab1
UQ=0x61fFE014bA17989E743c5F6cB21bF9697530B21e   # Uniswap QuoterV2
PQ=0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997   # PancakeSwap QuoterV2
B=$(cast block-number --rpc-url "$R"); echo "block $B"
for p in U100:0x6f38e884725a116C9C7fBF208e79FE8828a2595F P100:0x7fCDC35463E3770c2fB992716Cd070B63540b947 U500:0xC6962004f452bE9203591991D15f6b388e09E8D0; do
  echo "${p%%:*} tick=$(cast call ${p#*:} 'slot0()(uint160,int24,uint16,uint16,uint16,uint32,bool)' --rpc-url "$R" -b "$B" | sed -n 2p | awk '{print $1}') L=$(cast call ${p#*:} 'liquidity()(uint128)' --rpc-url "$R" -b "$B" | awk '{print $1}')"
done
q(){ cast call "$1" 'quoteExactInputSingle((address,address,uint256,uint24,uint160))(uint256,uint160,uint32,uint256)' "($2,$3,$4,$5,0)" --rpc-url "$R" -b "$B" 2>/dev/null | head -1 | awk '{print $1}'; }
for usd in 0.5 1 2 5 10 25 125 165 500 1000; do a=$(python3 -c "print(int($usd*1e6))")
  for route in U100:P100 P100:U100 U500:P100 P100:U500 U100:U500 U500:U100; do
    b=${route%%:*}; s=${route##*:}; bq=$UQ; [ "${b:0:1}" = P ] && bq=$PQ; sq=$UQ; [ "${s:0:1}" = P ] && sq=$PQ
    w=$(q $bq $USDC $WETH $a ${b:1}) || true; [ -z "$w" ] && { echo "\$$usd $route quote-error"; continue; }
    o=$(q $sq $WETH $USDC $w ${s:1}) || true; [ -z "$o" ] && { echo "\$$usd $route quote-error"; continue; }
    python3 -c "print(f'\$$usd $route pnl_usd={($o-$a)/1e6:+.6f} bps={($o-$a)/$a*1e4:+.2f}')"
  done
done
echo "gasPrice_gwei=$(cast gas-price --rpc-url "$R" | python3 -c 'import sys;print(int(sys.stdin.read())/1e9)')"
