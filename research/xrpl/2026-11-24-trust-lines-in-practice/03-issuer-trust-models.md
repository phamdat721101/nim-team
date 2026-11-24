# 03 — Issuer trust models: who you are trusting when you open a line

Read from validated ledgers on 2026-11-24 with `account_info` (`signer_lists:true`) and issuer-side `account_lines`. A trust line is credit exposure to the issuer. The issuer's account settings are the whole risk model.

## Three models seen live

| | **RLUSD** (Ripple) | **USDC** (Circle) | **FirstLedger memecoins** (top 6 targets) |
|---|---|---|---|
| Issuer | `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De` | `rGm7WCVp9gb4jZHWTEtGUr4dd74z2XuWhE` | e.g. `rE99nDT3riuM9VjMQkVstMqRGBsnUHw6vm` (RIZZLE) |
| Domain | ripple.com | circle.com | `<random>.toml.firstledger.net` |
| Key control | Master disabled, **SignerList of 26, quorum 25** | Master disabled, **SignerList of 4, quorum 2** | Master disabled, **RegularKey = `rrrrrrrrrrrrrrrrrrrrBZbvji`** (ACCOUNT_ONE), no signers, i.e. **blackholed** |
| DefaultRipple | ✅ | ✅ | ✅ |
| RequireAuth | ❌ (anyone can hold) | ❌ | ❌ |
| **Clawback** | ✅ | **❌** | ❌ (impossible after blackholing) |
| Freeze / deep freeze | Possible (no NoFreeze); 1 line in use | Possible; 1 line in use | Impossible in practice (no key) |
| RequireDestTag | ✅ (redemptions must be tagged) | ❌ | ❌ |
| Transfer fee | 0% | 0% | 0% |
| Obligations | 756.2M ([Nov 24](../2026-11-24-onchain-liquidity-activity-and-flashloan-mcp/02-liquidity-and-products.md)) | 3.74M | RIZZLE: 989.5M units over 926 funded lines |

`r9PfV3…` ("USD", domain xrpl-labs.com) is blackholed to ACCOUNT_ZERO (`rrrrrrrrrrrrrrrrrrrrrhoLvTp`) and **lacks `DefaultRipple`**. Transfers between its holders cannot ripple through the issuer. Anyone integrating it should check that before routing.

**The pattern:**
- **Regulated stablecoins keep powerful, multisig-controlled issuer powers.** RLUSD keeps the strongest set (clawback plus a 25-of-26 quorum). Circle keeps freeze but did not enable clawback on XRPL.
- **Memecoins prove immutability by blackholing.** They disable the master key and set the regular key to an unusable address, so supply, freeze and clawback are permanently gone.
- A wallet or agent that treats "IOU" as one risk class gets this wrong in both directions.

## Who holds the lines (issuer-side census, bounded)

The read was capped at 25 pages (≤10k lines) for each stablecoin. `account_lines` pages are **not ordered by balance**, so these numbers are a sample, not a ranking.

| | RLUSD (first 9,998 lines) | USDC (first 9,971) | RIZZLE (complete, 1,747) |
|---|---|---|---|
| Funded / empty | 7,760 / 2,238 | 9,143 / 828 | 926 / 821 |
| Funded holders below 1 unit | **6,482 (84%)** | **8,388 (92%)** | 142 |
| Holders ≥ 1,000 units | 56 | 30 | 718 |
| Median funded balance | **0.001 RLUSD** | **0.0001 USDC** | 37,437 RIZZLE |
| Top-10 share of the read balance | 99.1% | 96.2% | 48.0% |
| Holder-side NoRipple | 99.8% | 86.6% | 93.7% |
| Frozen / deep-frozen | 1 / 1 | 1 / 1 | 0 |

**How to read it:**
- The stablecoin line counts are mostly **dust**. Most funded RLUSD and USDC lines hold fractions of a cent (airdrops, wallet tests, spam), and a handful of treasury and exchange accounts hold almost everything.
- The memecoin's holders are more evenly spread, with a 48% top-10 share. Its supply is fixed and its distribution was retail.
- "Number of trust lines" is a poor adoption metric for stablecoins on XRPL. Use funded lines above a dust threshold.

## Limitations

- The stablecoin censuses are partial (complete = false). Ledger-wide totals need an indexer or a full-history crawl (an ask-first backfill).
- "Blackholed" here means: master key disabled, RegularKey is ACCOUNT_ONE or ACCOUNT_ZERO, and no SignerList. I did not check for a future amendment that could change key semantics.
