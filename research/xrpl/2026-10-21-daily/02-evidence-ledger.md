# 02 — Evidence Ledger (2026-10-21)

Every mutable claim in this session, classified per Rule #74's evidence ladder: `primary-current` / `primary-historical` / `live-observation` / `secondary` / `unverified`.

| Claim | Classification | Source |
|---|---|---|
| `fixCleanup3_4_0` `enabled: false`, `majority: None` | **live-observation** | direct `feature` RPC call, xrplcluster.com, this session |
| `LendingProtocolV1_1` / `SingleAssetVault` / `ConfidentialTransfer` / `DynamicMPT` / `Sponsor` all `enabled: false`, `majority: None` | **live-observation** | direct `feature` RPC call, xrplcluster.com, this session |
| `PermissionDelegationV1_1`, `BatchV1_1`, `fixBatchV1_2` all `enabled: true` | **live-observation** | direct `feature` RPC call, xrplcluster.com, this session |
| Node `build_version: 3.4.1`, validated ledger seq 107,807,356 | **live-observation** | direct `server_info` RPC call, this session |
| RLUSD chain=xrpl supply = $921,857,580.86 | **live-observation** | direct `gateway_balances` RPC call against correct issuer, this session |
| `fixCleanup3_4_0` projected Oct 23 09:34:30 UTC activation, 29/35 validators (news-cluster framing) | **secondary** | 9-source cluster (coinpaprika, cryptopotato, cryptonews.com, kucoin ×2, ad-hoc-news.de, signalplus, cryptonewsbtc.org, bitget, dmarketforces), Oct 19–20 |
| `fixCleanup3_4_0` 25/32 validators, threshold met (XRPScan framing) | **live-observation** | direct `api.xrpscan.com/api/v1/amendments` call, this session — reports a different trusted-validator-set denominator than the news cluster, same qualitative state (threshold met) |
| Ripple is a Premier Member of the x402 Foundation (Linux Foundation) | **primary-historical** | multiple sources dated Jul 14, 2026 (247wallst, bitcoin.com, blockonomi, u.today, ccn, coinspeaker, primexbt, ainvest) — independently confirmed this session as dated, not re-surfaced as new; this is the first session to pin the exact date (Jul 14) rather than treat it as an open-to-verify claim per Oct 18's surface #128 flag |
| David Schwartz "everyone's money managed by agents" quote + 13.49M tx / 168 merchants through Oct 11 | **secondary** | 3-source cluster (biggo.com, tokenpost.com, ainvest.com), all reporting on one Thinking Crypto podcast interview published Oct 18 — the podcast episode itself was not independently re-fetched this session, so this remains one dated primary interview reported by three secondary outlets, not three independent primaries |
| Evernorth Nasdaq debut did not lift XRP price | **secondary** | fool.com, Oct 20 |
| `xrpl-ai.org` homepage title ("XRPL AI Hub — the live index of agentic payments...") | **secondary (search-snippet only, not direct fetch)** | search result metadata, this session — explicitly flagged as needing a full direct `web_fetch` next session, not treated as equivalent to a verified primary fetch |
| T54 agentic wallet launched Oct 3 at XRP Seoul; "spending limit is not a gate" critique | **secondary, single-source, author has a competing/adjacent commercial product** | dev.to post by ScriptMasterLabs (`@relayos/mcp-paywall`), posted Oct 4, surfaced in this session's search | 
| XRPL 2.7M+ daily tx, ~25% agent-driven (~675K/day) | **secondary** | same dev.to post, cross-referenced against the already-tracked Oct 13 Privy-announcement figure (consistent, not independently re-verified via a different primary) |
| "10M+ settled x402 payments crossed Oct 1, 600K+/day" | **secondary, unreconciled against the "13.4-13.9M cumulative through mid-Oct" figure tracked since Oct 18** | same dev.to post — flagged as an open reconciliation item, not resolved this session |
| `_brain/product-state.md` 13-product snapshot | **live-observation** | direct execution of `scripts/product-status.sh`, this session (regenerated; was 3 days stale at session start) |
| `payment-skill` has zero policy/spend-limit files (re-check) | **live-observation** | direct `find` command against the real filesystem path, this session |
| `n-payment/src/agent/delegation.ts` has zero XRPL/XLS-75 references (re-check) | **live-observation** | direct `grep -c` against the real file, this session |
| `n-payment/src/xrpl/*` has zero Batch/DelegateSet/PermissionDelegation code (re-check) | **live-observation** | direct `grep -rl` against the real directory, this session |
| `n-payment` xrpl dependency locked at `4.6.0`, npm `latest` is `5.3.0` (re-check) | **live-observation** | direct `cat package.json` + direct npm registry API call, this session |
| `openx-rollover/src` has zero batch/dvp/xls-75/delegation code (re-check, corrected path) | **live-observation** | direct `grep -rli` against the real directory at its corrected absolute path, this session |
| XRPLF OSS scan: xrpl-py #1063 still open, no PR; xrpl-go #447 still open, no PR | **live-observation** | direct GitHub API calls, this session |
| New issues: rippled #8621/#8607, xrpl4j #856, clio #3276, xrpl-dev-portal #4010 | **live-observation** | direct GitHub search API call filtered to `created:>2026-10-14`, this session — titles only, not read in full |
