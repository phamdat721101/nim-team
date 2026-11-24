# 04 — XRPLF open-source contribution scan (Oct 15)

> I scanned 8 XRPLF repos via the `gh` REST API at ~14:00 UTC Oct 15, covering merged PRs since Sep 28, open issues created since Sep 20, open PRs since Oct 1, releases, and `good first issue` labels. For every candidate I checked the issue timeline for linked PRs, so I'm not proposing work someone has already claimed. Candidates are mapped to the existing plan anchors in the [Jun 11 pipeline](../2026-06-11-xrpl-developer-ecosystem-pipeline/08-90-day-pipeline-and-named-prs.md) and the [Jul 4 12-month plan](../2026-07-04-xrpl-team-contribution-plan/00-tldr.md), whose Q4 target is "first PR submitted to XRPLF/clio".

## 1. Repo pulse

| Repo | Latest release | Merged since Sep 28 | Where the activity is |
|---|---|---|---|
| `rippled` | 3.4.1 (Oct 10) | 49 | FixedPrecision Vault/Loan accounting, MPT/escrow fixes, a WASM module limits fix (#8571), rpc-spec handler migration (#8561), a pre-RC freeze rule (#8574) |
| `clio` | 2.9.0-b4 (Sep 23) + nightly | 30 | clang-tidy cleanup, conformance to the **`xrpl-rpc-spec`** (0.1.19 → 0.1.26 in 2 weeks), shared build with xrpld |
| `xrpl.js` | npm `latest` 5.3.0; 4.7.0/3.2.0/2.15.0 entropy backports (Oct 2) | 10 | A fix requiring the sponsor to sign a Batch (#3483); 7 open LoanSet/VaultCreate validation PRs (kuan121) |
| `xrpl-py` | v5.2.0 (Sep 16) | 0 | 4 parallel LoanSet/VaultCreate PRs (kuan121), fail-closed on unknown flag names (#1058) |
| `XRPL-Standards` | — | 6 | Key rotation spec, XLS-102 float_cmp, `fixCleanup3_4_0` note in delegation (#645); open: XLS-65.4 Vault Donation, XLS-66 LoanPay, XLS-87 TokenPreauth |
| `xrpl-dev-portal` | — | 21 | **Ships agent skills** in `.claude/skills/xrpl-skills/` (`xrpl-agent-wallet`, `xrpl-payments`, `xrpl-trading`) |
| `xrpl-go` | v0.3.1 (Sep 17) | 16 | Weekly "sync XRPL-Standards references" into in-repo **skills** |
| `xrpl4j` | v7.0.0-rc.4 (Oct 7) | 3 | Meta-object models, secp256k1 hardening |

**Meta-signal:** two official XRPLF repos (dev-portal, xrpl-go) now ship agent skills inside the repo. That is the same convention as our payment-skill. It gives us an upstream contribution lane that matches what we already build (SDK role).

## 2. Ranked contribution targets (unclaimed as of the scan)

| Rank | Target | What | Fit | Anchor | Size |
|---|---|---|---|---|---|
| **1** | **xrpl-dev-portal #4000**: harden the agent-wallet skill's "amount cap" guidance against partial or cross-currency payments (`SendMax`) | Two short additions to `.claude/skills/xrpl-skills/xrpl-agent-wallet/SKILL.md`: the cap binds `SendMax` (the debit side), not `Amount`; a partial payment whose `SendMax` exceeds the cap falls back to human confirmation | This is our thesis exactly (XLS-75 has no caps, so the policy layer must exist). We already handle `SendMax` caps in n-payment `src/xrpl/swap.ts` / `padSendMaxDrops`. **Credibility gate:** ship [`03`](./03-intraday-delta-and-policy-gap.md) B1 in n-payment first, so our own engine practises what the PR asks for | A (agent payments standard-adjacent) | S |
| **2** | **clio #3243**: `ledger_entry` `entryNotFound` omits `ledger_index`/`ledger_hash`/`validated`, unlike rippled | In `src/rpc/handlers/LedgerEntry.cpp` (develop ~452–472), set the ledger fields before returning `RpcEntryNotFound`, then add a handler unit test | Exactly the plan's Q4 "first Clio PR". It's small and well specified (the issue cites lines), and it serves agents that need proofs of absence (x402 receipt checks) | C1 | S–M (C++ build env is the main cost) |
| **3** | **XRPL-Standards #661** plus a comment on **rippled #8587**: XLS-85 says `tecNO_ENTRY`, xrpld returns `tecNO_PERMISSION` for a missing MPT holding | Spec-text PR on `XLS-0085-token-escrow/README.md` §1.2.2/§1.2.3 matching the implementation; cross-link #8587 (which asks whether to align the code in a future cleanup amendment) | A first merged Standards PR builds author history for the XLS-x402 draft | A | S |
| **4** | **clio #3224**: expose `clio_build_info{version=…}` as a Prometheus metric | Add a gauge when Prometheus is enabled | Ops-flavoured second Clio PR. **Ask a maintainer first** (it's labelled enhancement and has 0 comments) | C1 | S |
| **5** | **Review, not code**: kuan121's xrpl.js #3531–#3535 and xrpl-py #1059–#1062 (LoanSet/VaultCreate validation) | Test each against openx-rollover's lending scenarios on devnet, and leave reproducible review comments | Lending is openx-rollover's domain; reviews build maintainer familiarity at near-zero cost | B/C | S each |
| 6 | xrpl.js good-first-issue **#2858** ("Make validateRequiredField & validateOptionalField errors more specific") | Clearer validation error messages | A low-risk warm-up if 1–3 stall | — | S |

**Already claimed, so don't duplicate:** rippled #8557 (PR #8558 by dangell7), xrpl-go #447 (PR #449 by Yut0Miura). Note: no linked PR existed for #1–#4 at scan time. Re-check the timeline right before starting, because collisions happen within days.

## 3. Sequencing

1. **Week of Oct 19:** n-payment B1 (pre-sign cap, `SendMax`-aware). Then open dev-portal #4000's PR, citing that pattern. Also open XRPL-Standards #661's spec PR, which takes about 1h.
2. **Before Swell (Oct 27–29):** clio #3243 PR open, with build env set up following the nix/conan files Clio now shares with xrpld (#3246, #3247). Swell gives a chance to meet Clio maintainers in person.
3. **Ongoing:** 1–2 lending PR reviews per week (target 5) until LendingProtocol reaches majority.

**Not done:** no comments, issues or PRs were posted to any XRPLF repo. Every public GitHub write is an external comm under [`communications.md`](../../../.claude/rules/communications.md) and needs Pham's `approved` first.
