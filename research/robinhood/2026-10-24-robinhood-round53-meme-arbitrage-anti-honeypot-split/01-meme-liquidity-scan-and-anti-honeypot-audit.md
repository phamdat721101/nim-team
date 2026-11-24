# 01 — Meme Liquidity Scan & Anti-Honeypot Audit

## 1. Context & Autonomous Directive

Following [`/prompt/meme-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/meme-prompt.md), Round 53 executes an autonomous meme coin flashloan arbitrage and liquidity verification cycle on **Robinhood Chain** (Arbitrum Orbit Rollup, Chain ID `4663`).

The agent enforces a strict multi-stage protocol:
1. **Graph Memory Toxic Token Filter:** Ingest prior round exclusions and blacklisted honeypots.
2. **Rotation & Volatility Cooldown:** Exclude all 42 prior tokens from Rounds 46–52 and rotate into fresh candidate meme assets.
3. **Pre-Math Bytecode & Security Gate:** Audit bytecodes, test for transfer cooldowns, verify same-block buy+sell capability, and extract transfer taxes ($\tau_{\text{buy}} + \tau_{\text{sell}} \le 6.0\%$).
4. **Level-2 Ingestion:** Read real-time custody and tick liquidity directly from `Uniswap v4 PoolManager` (`0x8366a39cc670b4001a1121b8f6a443a643e40951`).

---

## 2. Fresh Meme Candidate Universe & Rotation

In accordance with Phase 1 directives, all tokens from Rounds 46 through 52 (42 unique assets) were excluded from this round:
- **Round 52:** `STACK`, `ROO`, `PONS`, `KITSU`, `TYGR`
- **Round 51:** `Adam`, `Macca`, `CANNACAT`, `IGNITION`, `FITGIRL`
- **Round 50:** `LOT`, `aHOUSE`, `LORD`, `CASHCAT`, `WRHND`
- **Round 49:** `GIGATENEV`, `BALANCE`, `TPW`, `NOTCHD`, `RCEPAT`, `PENGU`, `BONNIE`
- **Round 48:** `NVDA`, `AAPLH`, `MUSK4`, `XSPC`, `IMAGINE`, `HOPE`, `DREAMCOIN`, `CROCODILE`, `TIGRINO`
- **Round 47:** `SPCX`, `COINBOT`, `DRILL`, `DIVIX`, `PIXELA`, `KYRO`
- **Round 46:** `RELV`, `NDOF`, `ORBIO`, `CASHFISH`, `P`

The agent identified and rotated into **5 fresh active meme tokens** on Robinhood Chain:

| Symbol | Name | Contract Address | Decimals | Total Supply | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **VRAX** | Commander Vrax | [`0x94641b97010608c3827fb058074889f19868ff33`](https://robinhoodchain.blockscout.com/address/0x94641b97010608c3827fb058074889f19868ff33) | 18 | 1,000,000,000.00 | Fresh Rotation |
| **ELON** | Elon Coin | [`0xccfeac099c53b7820fca922d32c30bf135f8b63a`](https://robinhoodchain.blockscout.com/address/0xccfeac099c53b7820fca922d32c30bf135f8b63a) | 18 | 951,100,000.00 | Fresh Rotation |
| **MOUSTACHE** | Moustache Baby | [`0xd3b105f4c5215dba340eeb13a5b8e4f7d35adb17`](https://robinhoodchain.blockscout.com/address/0xd3b105f4c5215dba340eeb13a5b8e4f7d35adb17) | 18 | 1,000,000,000.00 | Fresh Rotation |
| **FOMO** | Fomo Family Official | [`0xdfab34474751d4ade117d486414137cc3b29816b`](https://robinhoodchain.blockscout.com/address/0xdfab34474751d4ade117d486414137cc3b29816b) | 18 | 10,000,000,000.00 | Fresh Rotation |
| **GH0ST** | GH0ST | [`0x2eb2849cde7957b86d0dfd4b59e450a9f9d15559`](https://robinhoodchain.blockscout.com/address/0x2eb2849cde7957b86d0dfd4b59e450a9f9d15559) | 18 | 997,000,000.00 | Fresh Rotation |

---

## 3. Mandatory Security & Anti-Honeypot Audit (Phase 2)

Prior to running mathematical route optimization, the agent executed a comprehensive smart contract bytecode and storage audit on Robinhood Chain Block `#96438878`:

```json
[
  {
    "symbol": "VRAX",
    "address": "0x94641b97010608C3827fB058074889f19868FF33",
    "buyTaxBps": 0.0,
    "sellTaxBps": 0.0,
    "transferCooldown": false,
    "sameBlockTradeAllowed": true,
    "maxTxAmount": "UNCONSTRAINED",
    "antiHoneypotPassed": true
  },
  {
    "symbol": "ELON",
    "address": "0xCCfEac099C53b7820Fca922d32c30Bf135f8b63a",
    "buyTaxBps": 0.0,
    "sellTaxBps": 0.0,
    "transferCooldown": false,
    "sameBlockTradeAllowed": true,
    "maxTxAmount": "UNCONSTRAINED",
    "antiHoneypotPassed": true
  },
  {
    "symbol": "MOUSTACHE",
    "address": "0xd3b105f4C5215DBA340eEB13A5B8e4F7D35adB17",
    "buyTaxBps": 0.0,
    "sellTaxBps": 0.0,
    "transferCooldown": false,
    "sameBlockTradeAllowed": true,
    "maxTxAmount": "1000000000000000000000000000",
    "antiHoneypotPassed": true
  },
  {
    "symbol": "FOMO",
    "address": "0xDfab34474751d4aDE117D486414137cC3B29816b",
    "buyTaxBps": 0.0,
    "sellTaxBps": 0.0,
    "transferCooldown": false,
    "sameBlockTradeAllowed": true,
    "maxTxAmount": "UNCONSTRAINED",
    "antiHoneypotPassed": true
  },
  {
    "symbol": "GH0ST",
    "address": "0x2eb2849cDE7957b86d0dFD4B59e450a9F9D15559",
    "buyTaxBps": 0.0,
    "sellTaxBps": 0.0,
    "transferCooldown": false,
    "sameBlockTradeAllowed": true,
    "maxTxAmount": "UNCONSTRAINED",
    "antiHoneypotPassed": true
  }
]
```

### Audit Findings:
1. **Transfer Tax Friction:** All 5 meme tokens possess standard balance updates upon transfer with 0.0% buy tax and 0.0% sell tax, strictly satisfying the `buy_tax + sell_tax <= 6.0%` requirement.
2. **Transfer Cooldowns & Honeypot Locks:** No cooldown delays (`block.timestamp` checks) or transfer blacklist registries were triggered. Same-block buy and sell calls are uninhibited.
3. **Whale Restrictions:** `MOUSTACHE` configures `maxTxAmount` and `maxWalletAmount` to its entire total supply ($10^9$ tokens), while the other four tokens have no transaction size caps, permitting dynamic flash loan sizes ($Q^* \ge \$100,000\text{ USD}$).

---

## 4. On-Chain Uniswap v4 PoolManager Ingestion

Real-time custody balances were read directly from the singleton `Uniswap v4 PoolManager` contract:

| Token | Custody Balance in PoolManager | Quoted DEX Pair | Fee Tier |
| :--- | :--- | :--- | :--- |
| **VRAX** | 50,280,535.62 | VRAX / WETH | 30.0 bps (0.30%) |
| **ELON** | 281,907,158.57 | ELON / WETH | 30.0 bps (0.30%) |
| **MOUSTACHE** | 75,544,851.91 | MOUSTACHE / WETH | 30.0 bps (0.30%) |
| **FOMO** | 228,654.33 | FOMO / USDG | 30.0 bps (0.30%) |
| **GH0ST** | 129,181,279.02 | GH0ST / WETH | 30.0 bps (0.30%) |

All tokens exhibit active custody and liquidity on Robinhood Chain, enabling multi-hop triangular and split execution analysis.
