# Prompt Upgrade — 2026-10-18 (v4.65 → v4.66)

## New rule

### Rule #85 — Code-Reality Attribution Gate

A claim that a specific piece of logic (a policy engine, a rate limiter, a delegation wrapper, any named capability) lives in *product X* requires a grep of product X's own repository, not an inference from a design document, a prior session's intent, or a sibling product's blurb. When two products share an SDK relationship (e.g. `payment-skill` wraps `n-payment`), the capability almost certainly lives in the underlying SDK, not the wrapper — verify which one directly before attributing.

**Trigger case (this session):** Rule #80 (2026-10-15) stated *"that is exactly what `payment-skill`'s PolicyEngine already does."* Direct grep of `payment-skill/src/` this session found zero policy/spend-limit files; the real engine is `n-payment/src/policy/index.ts`, and even there the existing `allowlist`/`blocklist` rule types are address-scoped, not permission-type-scoped. The design intent was directionally correct; the attribution and exact mechanism were not.

**Escalation:** Critical if the misattributed claim already drove a shipped build move (none did here — caught before any code was written against the wrong assumption). Moderate (this case) when caught during a later verification pass before any downstream work depended on it.

## Refinements to existing rules (no new rule number)

- **Rule #65 (Standards-to-Activation Gate)**: the "In Validator Voting" bucket must report the live `majority` field's exact value (`None` vs. a Ripple-epoch timestamp), not just a vote-count fraction — a fraction can go stale within a day as the trusted-validator-set denominator churns (32 → 35 → 36 observed across Oct 9–17 sources for the same amendment family), while `majority: null` vs. a real timestamp is a binary, unambiguous state.
- **Rule #74 (Evidence Ladder)**: when a cited primary source returns a non-200 HTTP status on direct fetch (e.g. HTTP 525 this session for `blog.privy.io`), the claim downgrades from `primary-current` to `secondary (primary unreachable)` and must say so explicitly in the evidence ledger — do not silently treat heavy secondary-source corroboration as equivalent to a successful primary fetch.
- **Rule #79 (Named Third-Party Tracker)**: add a **compositional-opportunity sub-check** — if the named third party (here, Privy) is already a vendor relationship in one of our 13 products, flag the specific existing integration point before scoping any "new" build move around the third party's announcement. Skip straight to a config/scope task, not a full build estimate, until that check is done.
- **Rule #84 (Weekly OSS Scan)**: the surface list (#119–#126, the 8 XRPLF repos) needs periodic liveness re-check — `XRPLF/ripple-lib-java` (surface #122) returned HTTP 404 this session and is confirmed dead (superseded by `XRPLF/xrpl4j`, already tracked separately). Removed from the active surface list; replaced with no new surface (xrpl4j already covers the Java-ecosystem gap).

## Metric/figure corrections

- **x402 cumulative payments**: now stated as a range (13.4M–13.9M, multiple sources, same underlying t54/Akinyele data point echoed across outlets — not independent confirmations) rather than a single precise figure, with the **new mandatory caveat**: always report alongside the settlement-value figures (XRP + RLUSD cumulative), since transaction-count growth and dollar-value growth are confirmed diverging (coinpaper.com, Oct 11).
- **RLUSD chain=xrpl supply**: $1,029,443,742.86 (live `gateway_balances`, 2026-10-18), down from $1.0598B (2026-10-15) — a real −$30.4M three-day move. The secondary "$1.34B → $2.5B inflated by promotions" figure (ainvest.com) is confirmed to be an **all-chain** aggregate; do not conflate with the chain=xrpl figure in future sessions.
- **n-payment xrpl dependency**: locked/installed version `4.6.0` (peer-dep range `>=4.0.0`, open-ended) vs. npm `latest` `5.3.0` — drift widened from the Oct 15 session's 1-minor-version framing to a confirmed 2-minor-version gap.

## New canonical surfaces

- #127 — `https://xrpl-ai.org/` (cited by coinpaper.com as the source for agentic-payment aggregate figures; not yet independently verified as primary-authoritative, flag for next-session follow-up fetch)
- #128 — x402 Foundation member list (to independently verify the "Ripple is a Premier Member" claim, not yet fetched)

## Daily queries added

- Does `blog.privy.io` (or any other primary source that returned a non-200 this session) resolve now? Retry before citing as primary.
- Has the xrpl npm `latest` dist-tag moved again since `5.3.0`? Re-check drift gap weekly alongside Rule #84's OSS scan.
- Re-run the `feature` RPC check for the three lending-framework amendments — has any crossed from `majority: null` to a real timestamp?

## Preflight (extends v4.65 §7)

*"...and does every claim about which specific product owns a piece of logic come from a grep of that product's own repository (Rule #85), and does every primary-source fetch that returns a non-200 status get downgraded to secondary-with-unreachable-primary rather than silently trusted via corroborating secondary volume?"*
