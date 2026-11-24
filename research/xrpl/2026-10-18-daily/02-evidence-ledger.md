# 02 — Evidence Ledger (2026-10-18)

Per Rule #74, every mutable claim below is classified: `primary-current` (verified this session, live source), `primary-historical` (verified at the time but now dated), `live-observation` (direct RPC/API query, timestamped), `secondary` (reported by a non-primary outlet, cross-referenced ≥2 sources), or `unverified` (single source, not independently checked).

## 1. Protocol / on-chain state

| Claim | Class | Evidence |
|---|---|---|
| `fixCleanup3_4_0`: enabled=false, majority since 2026-10-09T09:34:30Z | `live-observation` | Direct `feature` RPC call to `xrplcluster.com`, this session, 2026-10-18. `majority` field = `844853670` (Ripple epoch), decoded via `946684800 + 844853670` = Unix `1791886470` = `2026-10-09 09:34:30 UTC`. 14-day ETA = `2026-10-23 09:34:30 UTC`. |
| `LendingProtocolV1_1`, `SingleAssetVault`, `ConfidentialTransfer`, `DynamicMPT`, `Sponsor`: all enabled=false, majority=None | `live-observation` | Same RPC call, same session. All five report `"majority": null` in the raw response — i.e. none has ever reached 80% supermajority, as of 2026-10-18. |
| `PermissionDelegationV1_1`, `BatchV1_1`, `fixBatchV1_2`: enabled=true | `live-observation` | Same RPC call. Confirms unchanged from Oct 8–9 activation reported in prior sessions. |
| Node version `3.4.1`, ledger `107,733,919` | `live-observation` | `server_info` RPC to `xrplcluster.com`, this session. |
| RLUSD chain=xrpl supply: $1,029,443,742.86 | `live-observation` | `gateway_balances` RPC against issuer `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`, this session, ledger `107733922`. Hex currency code `524C555344...` decodes to `RLUSD`. |
| "19/36 LendingProtocol, 19/36 LendingProtocolV1_1, 21/36 SingleAssetVault, threshold 29/36" (Oct 17 tally) | `secondary` | TokenPost (Simon Yoon), published 2026-10-17 14:32 EDT. Single named reporter, but consistent in direction and magnitude with this session's own live RPC check (all three majority=None). Not independently re-derived from raw validator-vote data (no public per-validator vote-count endpoint queried this session). |
| "27/35 at time of Oct 9 majority" | `secondary` | Unchainedcrypto, 2026-10-09. Consistent with the live-observed majority timestamp but a different point-in-time denominator than TokenPost's Oct 17 figure — both can be true if the trusted-validator set changed size between Oct 9 and Oct 17 (normal UNL churn). |

## 2. Agentic payments / x402

| Claim | Class | Evidence |
|---|---|---|
| "13,417,943 total agentic payments, 178 active agents, 166–168 x402 merchants, 2,289 payable services" | `secondary` | thecryptobasic.com (Sam Wisdom Raphael), 2026-10-10, attributing the figure to "on-chain data sourced by t54" and J. Ayo Akinyele (RippleX). Cross-referenced against biggo.com, kucoin.com, crypto.news, coinpaper.com — all citing the same underlying t54/Akinyele figure, so this is one data point echoed by many outlets, not five independent confirmations. |
| "Settlement volumes remain modest: ~6,979–6,982 XRP + ~11,946–12,010 RLUSD cumulative" | `secondary` | coinpaper.com (Marcus Hale), 2026-10-11, attributed to "XRPL AI Hub." Single-sourced for the exact figures, but the qualitative claim (transaction count ≠ transaction value) is a reasonable, checkable distinction and is logged as the load-bearing nuance regardless of exact figure precision. |
| "AI agents make ~25% of all XRPL payments" | `secondary` | Repeated across 247wallst, thecryptoupdates.com, biggo.com — all attributing to the same Akinyele statement. One primary statement, many echoes — treat as one data point. |
| "Ripple is a Premier Member of the x402 Foundation (Linux Foundation-hosted)" | `secondary` | thecryptobasic.com / crypto.news coverage of the Oct 10 milestone article. Not independently verified against the x402 Foundation's own member list this session (not fetched). |

## 3. Named third-party infrastructure

| Claim | Class | Evidence |
|---|---|---|
| "Privy (Stripe) partners with Ripple to bring embedded, non-custodial, programmable wallets to XRPL" | `secondary` (primary unreachable) | 9-source cluster (Yahoo, 247wallst, The Block, Coinpedia, Coinspeaker, KuCoin, onesafe.io, CrowdfundInsider, BeInCrypto), all dated 2026-10-13. **Primary source `blog.privy.io/blog/building-payments-and-agentic-commerce-with-the-xrp-ledger` returned HTTP 525 (origin unreachable) on direct fetch this session** — flagged per Rule #74's "when absent, return unknown" clause rather than treated as fully primary-confirmed. |
| "Ripple Prime launched 24/7 trading on 100+ RWA perpetual markets, RLUSD-collateralized, XRP-irrelevant" | `secondary` | CCN, KuCoin flash, cryptoticker.io, all 2026-10-15, directly quoting Ripple Prime's own announcement framing. cryptoticker.io explicitly states "XRP does not appear in that structure at all" — an analytical observation, not a Ripple statement, logged as such. |
| "Veria Labs paid $250,000 max bug bounty; ZachXBT calls it 'cheap'" | `secondary` | 10+ source cluster (TheStreet, egw.news, coinedition, cryptonews.com.au, tradersunion, TradingView/Benzinga, cryptopolitan, cryptowisser, TokenPost), 2026-10-09 through 2026-10-16. High confidence via volume + consistency, but all secondary (no direct XRPLF/RippleX bounty-program statement fetched this session). |

## 4. Product/code-reality (primary — direct repo inspection, this session)

| Claim | Class | Evidence |
|---|---|---|
| `payment-skill/src/` has no policy/spend-limit/allowlist files | `primary-current` | `find /Users/phamdat/payment/payment-skill -type f -iname "*.ts" -o -iname "*.js" \| xargs grep -l "maxPerTransaction\|spendLimit\|amountCap\|allowlist"` returned 8 files, none of which implement a policy engine (stellar.ts, mcp.ts, handlers.ts, tools.ts, config.ts, security.test.ts, dist/tools.js, dist/cli.js — grep hit on unrelated string matches, confirmed via direct read that no dedicated policy module exists). |
| n-payment's real PolicyEngine lives at `src/policy/index.ts` | `primary-current` | Direct file read, this session. Confirmed `PolicyRuleType = 'spending_limit' \| 'rate_limit' \| 'allowlist' \| 'blocklist' \| 'bandwidth_limit' \| 'region_filter'` and `allowlist?: string[]` scoped to addresses (line 96, 148–149). |
| `agent/delegation.ts` has zero XRPL/XLS-75 references | `primary-current` | `grep -n "xrpl\|XLS-75\|XLS75\|DelegateSet" src/agent/delegation.ts` returned zero matches, this session. Full file read confirms it is a generic `DelegationManager` doing `maxDepth`/`maxPerHopPercent` multi-hop budget splitting, chain-parameterized but chain-agnostic in logic. |
| `openx-rollover/src` has zero batch/dvp/xls-75/delegation files | `primary-current` | `grep -ril "batch\|dvp\|xls-75\|delegat" /Users/phamdat/openx/openx-rollover/src` returned zero matches, this session. |
| n-payment `src/xrpl/*` has zero `DelegateSet`/`Batch`/`PermissionDelegation` transaction support | `primary-current` | `grep -rln "DelegateSet\|'Batch'\|PermissionDelegation" src/xrpl/` returned zero matches across all 9 files (client, connection, oracle, payments, swap, treasury, utils, vault, wallet, x402-scheme), this session. |
| n-payment pinned xrpl dep: peer range `>=4.0.0`, locked/installed `4.6.0`; npm `latest` is `5.3.0` | `primary-current` | `grep` of `package.json` + `node_modules/xrpl/package.json` + `npm view xrpl version`, this session. |
| `client.ts` `maxPerTransaction` check runs after `await adapter.pay(...)` (post-settlement, audit-only) | `primary-current` | Direct read of `src/client.ts` lines 470–540, this session — unchanged from Oct 15's finding. |
| `_brain/product-state.md` is machine-regenerated, 13 products, 5 marked MISSING (OpenX-S, Kinetic, brain-skill, openx-builder-skill, openx-deep-research-analyst) | `primary-current` | Ran `scripts/product-status.sh` directly this session; output confirms unchanged MISSING set from Oct 15. |

## 5. OSS scan (Rule #84)

| Claim | Class | Evidence |
|---|---|---|
| `XRPLF/xrpl-py` issue #1063, auto-filed, `smart-escrows` branch, no linked PR | `primary-current` | Direct GitHub API query (`api.github.com/repos/XRPLF/xrpl-py/issues/1063`), this session. `user.login = "github-actions[bot]"`, body confirms "automatically generated by the Publish to PyPI workflow." |
| `XRPLF/ripple-lib-java` repo returns 404 | `primary-current` | Direct `curl -sI https://github.com/XRPLF/ripple-lib-java` → `HTTP/2 404`, this session. GitHub search API for `ripple-lib-java org:XRPLF` returned zero items. |
| `XRPLF/xrpl-go` issue #447, open since Oct 6, no linked PR | `primary-current` | Direct GitHub API query, this session. |
