# 02 — Evidence Ledger (2026-10-24)

Every mutable claim in this session, classified per Rule #74's evidence ladder: `primary-current` / `primary-historical` / `live-observation` / `secondary` / `unverified`.

| Claim | Classification | Source |
|---|---|---|
| `fixCleanup3_4_0` `enabled: false`, `majority: 845909182` (→ 2026-10-21T14:46:22Z) | **live-observation** | direct `feature` RPC call, xrplcluster.com, this session |
| `fixCleanup3_4_0` `count: 29, threshold: 25, validations: 32` | **live-observation** | direct `api.xrpscan.com/api/v1/amendments` call, this session |
| `LendingProtocolV1_1` (17/32) / `SingleAssetVault` (19/32) / `ConfidentialTransfer` (18/32) / `DynamicMPT` / `Sponsor` all `enabled: false`, `majority: None` | **live-observation** | direct `feature` RPC + XRPScan amendments API, this session |
| `PermissionDelegationV1_1`, `BatchV1_1`, `fixBatchV1_2` all `enabled: true` | **live-observation** | direct `feature` RPC call, xrplcluster.com, this session |
| Node `build_version: 3.4.1`, validated ledger seq 107,870,917, server time 2026-10-24 12:00:58 UTC | **live-observation** | direct `server_info` RPC call, this session |
| RLUSD chain=xrpl supply = $967,573,548.86 | **live-observation** | direct `gateway_balances` RPC call against correct issuer, this session |
| `fixCleanup3_4_0` support dipped to 26/35 at 12:54 UTC Oct 21, recovered to 29 by 14:46 UTC, restarting the 14-day timer; new ETA 2026-11-04 | **secondary (5+ outlet cluster, consistent framing)** | cryptotimes.io, crypto-economy.com, kucoin.com (×2), cryptoticker.io, cryptopotato.com, cryptonewsbtc.org, ad-hoc-news.de — all Oct 22 |
| V12 x402 SDK security disclosure (25 flaws, 3 critical, fixed Aug 18 2026 without formal advisory) | **primary journalism (The Hacker News), Oct 22, citing a named security firm's code review** | thehackernews.com — treated as high-reliability tech journalism reporting a named researcher's findings; the underlying V12 report itself was not independently located/fetched this session |
| `@x402/core`/`@x402/evm`/`@x402/fetch` current latest = 2.28.0; TypeScript spend-limit fix landed at 2.23.0 | **primary-current** | direct npm registry API calls (`registry.npmjs.org/@x402/<pkg>/latest`), this session |
| n-payment's installed `@x402/core`/`@x402/evm`/`@x402/fetch` = 2.11.0; `@x402/stellar` not installed; `peerDependencies` ranges `">=0.1.0"` | **live-observation** | direct `cat package.json` + `node_modules` inspection, this session |
| n-payment `src/client.ts`: `adapter.pay()` (line 497) executes before `maxCap` check (line 503) | **live-observation** | direct file grep against the real file, this session — re-confirms Oct 15's original Rule #83 finding, zero drift |
| n-payment does not call `@x402/fetch`'s `wrapFetchWithPayment`/default-client wrapper in its own source | **live-observation** | direct `grep -rn` across `src/`, this session — only `@x402/stellar/exact/client`'s signing primitive is imported, in `src/adapters/stellar-x402.ts` |
| `payment-skill` has zero policy/spend-limit files (re-check) | **live-observation** | direct `find` command, this session |
| `openx-rollover/src` has zero batch/dvp/xls-75/delegation code (re-check) | **live-observation** | direct `grep -rli`, this session |
| `n-payment` xrpl dependency locked at `4.6.0`, npm `latest` is `5.3.0` (re-check) | **live-observation** | direct `cat package.json` + npm registry API, this session |
| `_brain/product-state.md` 13-product snapshot | **live-observation** | direct execution of `scripts/product-status.sh`, this session (regenerated; was 3 days stale at session start) |
| Arf × Ripple RLUSD settlement-liquidity partnership, announced Oct 22, ~$10B annual settlement volume claim for Arf | **secondary (6+ outlet cluster)** | cryptobriefing.com, coinpedia.org, econotimes.com, biggo.com, ccn.com, cointribune.com, mexc.com — all Oct 22–23; the ~$10B figure is Arf's own self-reported scale, not independently audited (Rule #32 applies) |
| RLUSD on XRPL dipped to ~$907M on Oct 22 (DefiLlama-sourced), attributed to a $50.6M XRPL burn / $38.6M Ethereum mint reallocation | **secondary** | blockonomi.com, Oct 22, citing DefiLlama + CoinGape |
| Ripple Prime joined DTCC's tokenization initiative with BlackRock and JPMorgan | **secondary, single-outlet, not yet primary-confirmed** | 247wallst.com, Oct 23 — flagged for next-session primary-source check |
| XRP holders hit record 8.24M non-empty wallets; price down ~17% trailing month to ~$1.28–$1.32, market cap ~$80.9–83.2B | **secondary (market-data aggregator snapshot)** | beincrypto.com (Santiment-sourced), coingabbar.com, blockchainreporter.net, coingecko.com — timestamped snapshot, not a product metric |
| XRPL EVM Sidechain: Cosmos SDK-based, Axelar GMP bridge, migrated from Evmos to Cosmos EVM v0.4.1, published a preventive-response note for the Aug 2026 cosmos/evm staking-precompile CVE class | **secondary (project's own blog/docs, not independently verified via its own RPC this session)** | xrplevm.org, docs.xrplevm.org |
| New GitHub issue: `XRPLF/clio` #3283 (clang address-sanitizer report, no linked PR) | **live-observation** | direct GitHub Search API call filtered to `created:>2026-10-21`, this session — title only, not read in full; low relevance to our product surface, not actioned |
