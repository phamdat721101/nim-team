# 06 — Ecosystem use-case map: XRPL applications and the Flare connection

Every use case below starts from a gap **measured in this session** ([01](01-network-and-user-activity.md), [02](02-liquidity-and-products.md), [05](05-flare-and-connected-chains.md)). Each is mapped to the Core filter (OpenX = hire, HyperMove = pay/platform) and to a contribution others can reuse. Trading and liquidation tooling (Flashloan MCP, [04](04-flashloan-mcp-upgrade.md)) is one lane here, not the centre.

## What the data says the ecosystem lacks

| Gap | Evidence |
|---|---|
| Fresh on-ledger prices | The main XRPL Oracle object (DIA) is about 4 h old. There were 6 OracleSet txs in 125 ledgers. FTSO refreshes every block. |
| Real application traffic | 97% of Batch is arbitrage self-payments. There are about 1,200 payment senders an hour and about 130 new accounts an hour. |
| Use of new amendments | No new MPT holders. PermissionedDEX and Credentials do not appear in the sample. |
| RLUSD velocity on XRPL | 756M supply, about 400× DEX liquidity. 118 senders in the sample, with the top 5 sending 98% of value. |
| An XRPL-wallet path into XRP DeFi | 144.8M FXRP on Flare, about 73× XRPL's top AMM. Only about 60 FXRP addresses are active per hour. Smart-account mints run at 2/h. |
| A cross-chain proof layer for apps | FDC is used heavily by FAssets (35 block updates/h). No general app pattern is visible. |

## The map

| # | Use case | Chain | Who uses it | Our product (Core role) | Contribution to the ecosystem | First concrete step |
|---|---|---|---|---|---|---|
| **1** | **FTSO → XRPL price-oracle relayer** | Flare → XRPL | Any XRPL app needing prices, especially XLS-66 lending and permissioned DEX | n-payment (RAIL): add a staleness guard and an FTSO source. HyperMove: a `price` endpoint. | Open-source relayer that posts FTSO feeds as XLS-47 `OracleSet`, with the Flare voting-round id in the `URI` field for auditability | Fix `n-payment/src/xrpl/oracle.ts` to reject `LastUpdateTime` older than a configured limit (a real bug today). Then a testnet relayer for XRP/USD and RLUSD/USD. |
| **2** | **XRPL-wallet onboarding into Flare DeFi through Smart Accounts** | XRPL → Flare | Xaman/XRPL users who will not install an EVM wallet | n-payment: add a `ToSmartAccount` memo next to the existing recipient-only encoder. HyperMove: an agent-callable "put my XRP to work" flow. payment-skill: the *install* verb. | TS encoder with golden vectors and an end-to-end example (memo → mint → vault deposit) for Flare and XRPL docs | Decode the 2 live `DirectMintingExecutedToSmartAccount` txs from this window to derive the memo layout, then write the encoder and tests |
| **3** | **RLUSD agent payments with verifiable receipts on XRPL** | XRPL | API sellers, agents and merchants who want to be paid in RLUSD | HyperMove (*pay*): an XRPL x402 paid endpoint. OpenX (*hire*): per-query settlement in RLUSD on XRPL. n-payment `xrpl/x402-scheme.ts`. | Open invoice convention (destination tag + memo ↔ request id) and a receipt-verifier library, extracted from the existing `verify_xrpl_payment` check | Write the invoice/receipt spec and verify against 20 real RLUSD payments from this window |
| **4** | **Batch recipes for applications (not arbitrage)** | XRPL | Wallets and apps: onboarding (`TrustSet` + first `Payment`), payroll and split pay, pay + receipt memo | n-payment `XrplBatchClient` (planned on Sep 26, still missing). payment-skill. | xrpl.js example/docs PRs for each recipe, plus the Batch dry-run gap (rippled `simulate` returns `notImpl`; #7210/#5637) as a general developer tool | Testnet recipe for "fund → trust RLUSD → receive" as one AllOrNothing Batch, with its failure modes documented |
| **5** | **FDC-verified XRPL payments for EVM apps** | XRPL → Flare | Any Flare contract that should act on an XRPL payment: payment-gated mint, escrow release, agent settlement | OpenX: a buyer pays on XRPL and settlement verifies on Flare. HyperMove: x402 with an XRPL payment proven on EVM. | Verifier library + example contract for the FDC `Payment` attestation on XRPL sources | Request one FDC Payment attestation for a testnet XRPL tx and verify the Merkle proof in a minimal contract |
| 6 | **MPT issuance and holder tooling** | XRPL | RWA, loyalty and stablecoin issuers | n-payment (today it only reads MPT balances, `xrpl/vault.ts:273`). HyperMove MCP tool. | Issuer CLI/MCP: create, authorize, transfer, metadata, with an indexer query for holders | Issue a test MPT on testnet, authorize 2 holders, document every field |
| 7 | **Credential-gated markets (Credentials + PermissionedDEX)** | XRPL | Institutions, compliant RWA desks | OpenX: credential-gated agent hiring, the "verified agent" idea expressed natively on XRPL. OpenX-S has the compliance analog. | Reference app: credential issuer → permissioned domain → offers that only credentialed accounts can take | Check that both amendments are enabled on Mainnet and Devnet, then build the Devnet demo |
| 8 | **FAssets transparency monitor (for users, not liquidators)** | Flare | FXRP minters and redeemers, especially tagged redemptions to exchanges | HyperMove read-only endpoint | Public tracker: redemption request → performed latency, agent ping responses, collateral health, a "your redemption is late" claim-path hint | Join `RedemptionRequested`/`RedemptionWithTagRequested` to `RedemptionPerformed` by request id over 7 days |
| 9 | **Sybil-adjusted XRPL activity dataset** | XRPL | Ecosystem analysts, grant committees, explorers | brain-skill / daily-research pipeline | Open methodology: outer vs inner Batch, sender concentration, AMM swaps via `AMMID` (lessons in [03](03-how-xrpl-works-lessons.md)) | Publish the capture script with its caveats as a reproducible notebook |
| 10 | **XRP holder yield comparison (XRPL AMM LP vs FXRP vaults)** | XRPL + Flare | Passive XRP holders | Holder report (exists); n-payment Flare state | Read-only comparison that includes FX/redemption risk | Extend the existing holder report inputs with FXRP vault APY ([Nov 21](../2026-11-21-xrp-drawdown-and-passive-yield/README.md)) |
| 11 | Native lending readiness (XLS-65/66) | XRPL Devnet | Lenders and builders | Existing workstream | Fixtures and upstream review ([Nov 23](../2026-11-23-native-lending-status/README.md)) | Continue; it depends on #1 for prices |
| 12 | Trading/arbitrage research tools | XRPL | Searchers | Flashloan MCP ([04](04-flashloan-mcp-upgrade.md)) | Keep only U1 (the capabilities fix) and the shared Batch dry-run (#4) | Deprioritized |
| — | XRPL EVM sidechain apps | XRPL EVM | — | — | — | **Watch only**: 0.06 tx/block |

## Recommended order

1. **#1 Oracle relayer.** It starts with a real bug fix in our own code (the stale oracle is returned as current). It is the clearest Flare ↔ XRPL public good, and native lending (#11) needs it. It serves the RAIL product, which underpins both Core primitives.
2. **#2 Smart Account onboarding.** It goes after the largest measured gap: 144.8M FXRP but about 60 active addresses an hour. It reuses the encoder n-payment already ships and gives HyperMove a flagship "XRPL wallet → DeFi in one payment" flow.
3. **#3 RLUSD payments with receipts.** It is the direct expression of *pay* (HyperMove) and *hire* (OpenX) on XRPL, and the receipt verifier already exists in our code. **It serves both Core primitives.**
4. **#4 Batch app recipes.** It changes Batch from mostly arbitrage noise into app UX. The dry-run work overlaps with the developer tooling from file 04.
5. **#5 FDC-verified payments.** It is the cross-chain settlement pattern behind #3 for EVM apps. Do it after #3, once the receipt spec is stable.

Items 6–10 are good contributions with a weaker product tie. Pick them for grants or devrel content (the Vietnamese rooms in CLAUDE.md), not for the product roadmap.

## Not recommended

- **More arbitrage or liquidation tooling as the XRPL story.** The core pair is efficient, the long tail is risky, and searchers already compete through Batch. It does not strengthen OpenX or HyperMove.
- **XRPL EVM sidechain builds** until activity moves off the floor.
- **Running our own oracle as a new price source.** Relay FTSO's decentralized feed. Being the source would make us a trust point.
