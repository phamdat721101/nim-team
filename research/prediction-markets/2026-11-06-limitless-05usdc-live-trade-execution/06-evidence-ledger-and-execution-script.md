# Evidence Ledger & Execution Script

## 1. Local Tool Artifacts

The analysis and transaction preparation were executed by [`scripts/analyze-and-prepare-limitless-trade.mjs`](file:///Users/phamdat/biz-team/bd-team/scripts/analyze-and-prepare-limitless-trade.mjs) using `@limitless-exchange/sdk@1.3.0` and `ethers@^6.16.0`.

### Executable Command:
```bash
cd scripts && node analyze-and-prepare-limitless-trade.mjs
```

### Generated Specification Ledger:
Saved to [`scripts/limitless-05usdc-trade-spec.json`](file:///Users/phamdat/biz-team/bd-team/scripts/limitless-05usdc-trade-spec.json):

```json
{
  "timestamp": "2026-11-06T15:55:36.454Z",
  "network": "Base L2 (Chain ID 8453)",
  "wallet": {
    "address": "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a",
    "baseEth": "0.002295186208702288",
    "baseUsdc": "0.737833",
    "isFunded": true
  },
  "market": {
    "title": "BTC Up or Down - 5 Min",
    "slug": "btc-up-or-down-5-min-1793980500",
    "exchange": "0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5",
    "tokens": {
      "yes": "22195372230667289008227759459787082104707064305775351008992659409007178642065",
      "no": "73361546850064506509618073007179043940251147570498767905188836526147495333552"
    },
    "bestBid": {
      "price": 0.417,
      "size": 200000000,
      "side": "BUY"
    },
    "bestAsk": {
      "price": 0.95,
      "size": 12000000,
      "side": "SELL"
    }
  },
  "trade": {
    "fundingUSDC": 0.5,
    "price": 0.95,
    "estimatedShares": "0.5263",
    "potentialProfitUSDC": "0.0263"
  },
  "approvalEnvelope": {
    "chainId": 8453,
    "to": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    "from": "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a",
    "data": "0x095ea7b300000000000000000000000005c748e2f4dcde0ec9fa8ddc40de6b867f923fa50000000000000000000000000000000000000000000000000000000000989680",
    "value": "0x0",
    "maxFeePerGas": "11000000",
    "maxPriorityFeePerGas": "1000000",
    "estimatedGas": "45000",
    "estimatedGasCostUsd": "$0.0008"
  },
  "unsignedOrder": {
    "salt": "1793980536453235",
    "maker": "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a",
    "signer": "0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a",
    "taker": "0x0000000000000000000000000000000000000000",
    "tokenId": "22195372230667289008227759459787082104707064305775351008992659409007178642065",
    "makerAmount": 500000,
    "takerAmount": 526315,
    "expiration": "0",
    "nonce": 0,
    "feeRateBps": 0,
    "side": 0,
    "signatureType": 0
  },
  "domain": {
    "name": "Limitless CTF Exchange",
    "version": "1",
    "chainId": 8453,
    "verifyingContract": "0x05c748E2f4DcDe0ec9Fa8DDc40DE6b867f923fa5"
  }
}
```

---

## 2. Mathematical Invariants Established

$$\mathbf{INV-01}: \text{USDC}_{\text{wallet}} \ge 0.50 \text{ USDC} \implies \text{Funding is 100\% satisfied.}$$
$$\mathbf{INV-02}: \text{Base Gas Cost } \approx \$0.0008 \ll \text{Funding Stake } (\$0.50) \implies \text{Trade overhead is } <0.20\%.$$
$$\mathbf{INV-03}: \text{Trade Size } (\$0.50) < \text{Top Level Depth } (\$11.40) \implies \text{Slippage } = 0.00\%.$$
$$\mathbf{INV-04}: \text{Custody Invariant: Zero private keys exposed in logs or prompt context.}$$
