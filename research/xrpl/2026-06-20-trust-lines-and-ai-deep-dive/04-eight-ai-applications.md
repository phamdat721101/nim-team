# 04 · Eight Concrete AI Agent Applications to Trust-Line Management

> Each verb maps to a specific operational gap on XRPL today. All 8 + 1 bonus build directly toward the n-payment v0.27 "trust-line-skill" PRD candidate.

## Quick reference matrix

| # | Verb | Closes which gap | Effort | Already shipped? |
|---|---|---|---|---|
| 1 | Natural-language trust line setup | UX cliff for new XRPL users | small | ✓ xrpl.org Claude tutorial |
| 2 | Issuer risk scoring | FUZZY-style misreads + AI impersonation scams | medium | candidate |
| 3 | Limit auto-tuning | Over-trust + bounce-on-incoming | medium | candidate |
| 4 | Authorization request/approval bot | RequireAuth UX cliff | medium | candidate |
| 5 | Freeze monitor | Compliance freeze surprise | small | candidate |
| 6 | No-Ripple flag management | The #1 stablecoin issuer mistake | small | candidate |
| 7 | Cross-chain RLUSD provisioning | Squid + Wormhole NTT routing | medium | partial via n-payment v0.22 |
| 8 | Trust-line garbage collection | 0.2 XRP-per-line reserve drag | small | candidate |
| 9 (bonus) | MPT migration assistant | Trust-line vs MPT decision tree | medium | candidate (n-payment v0.26) |

---

## 4.1 Natural-language trust line setup

**Verb**: *"Open a trust line to RLUSD."*

**AI logic flow**:
```
1. Parse → "RLUSD"
2. Resolve → canonical RLUSD issuer (rMxC9aujH92Aqgw99cGmqwEZQA9pPpRrer)
   via xrpl.org/docs/concepts/tokens/canonical-issuers
3. Check → does NoRipple flag default need to be set?
4. Check → 0.2 XRP reserve availability (account balance ≥ 1.2 XRP)
5. Preview → show user the TrustSet payload with limit, fee, flags
6. Sign → request user signature via wallet
7. Submit → broadcast via WebSocket
8. Confirm → poll account_lines until line exists
9. Report → "Trust line opened. tx: rXXX..."
```

**Implementation hint** (from n-payment + xrpl.org Claude tutorial):
```ts
const tx = {
  TransactionType: 'TrustSet',
  Account: userAddress,
  LimitAmount: { currency: 'RLUSD', issuer: '<canonical>', value: '1000' },
  Flags: 0x00020000, // tfSetNoRipple
};
const signed = await wallet.sign(tx);
const result = await client.submit(signed);
```

**Already shipped**: `xrpl.org/docs/agents/getting-started-with-agentic-transactions` Claude tutorial walks Claude through this flow with the XRPL Agent Wallet skill + XRPL Payments skill combination. Time-to-completion ≈ 30 min.

**Gap to close**: extend from "30-minute tutorial" to "production-ready npm package + Claude skill" (n-payment v0.27 PRD candidate).

---

## 4.2 Issuer risk scoring (the FUZZY mitigation)

**Verb**: *"Should I open a trust line to issuer X?"*

This is the **single most leverage-positive AI verb** because it directly mitigates two Schwartz-flagged risks: the FUZZY-style misread (May 2026) and AI-impersonation scams (Oct 2025).

**AI inputs (data sources)**:

| Input | Source | Signal |
|---|---|---|
| Issuer account age | `account_info` → `Sequence` + first ledger | Newer = riskier |
| `RequireAuth` flag enabled? | `account_info` → `flags` | Yes = compliance-grade (lower risk) |
| `Blackholed` (regulatory key disabled) | `account_info` → `RegularKey` + master key state | Yes = stablecoin issuer (lower risk) |
| Number of holders | `gateway_balances` reverse lookup | More = network effect (lower risk) |
| Freeze history | tx history filter for `Freeze` flag toggles | Frequent = compliance-active issuer (mixed signal) |
| ERC-8004 KYA reputation | Trustless Agents identity protocol lookup | Optional cross-chain reputation |
| Cross-reference scam DB | Maintained scam-token registry (e.g., XRPL Foundation maintained) | In list = block |
| Token age | tx history filter for first MintTokenInstruction | Newer = riskier |
| Schwartz heuristic check | Reject "famous wallet trust-line endorsement" weight | Always weight 0 |
| Off-chain attestation | Issuer's website / Twitter / regulatory filings | Optional context |

**AI output**:

```json
{
  "score": 78,                    // 0-100, higher = safer
  "decision": "OPEN_WITH_LIMIT",  // OPEN | OPEN_WITH_LIMIT | DON_T_OPEN
  "suggested_limit": "100",
  "reasoning": [
    "RLUSD issuer has 1.2M holders (network effect: bullish)",
    "Issuer is blackholed (no master key control: bullish)",
    "Issuer age 18 months (mature: bullish)",
    "Frozen 23 holders historically — compliance-active",
    "Cross-reference scam DB: not present"
  ],
  "warnings": []
}
```

**The Schwartz heuristic (encoded)**:
- Famous wallet (Schwartz, ja_akinyele, etc.) opening trust line → **weight 0** in score
- Cross-check wallet age + behavioral pattern before treating any "famous wallet trust-line" as signal
- Default `OPEN_WITH_LIMIT` to small initial value (e.g., 100) until track record builds

**What ships in this verb**: `n-payment/src/xrpl/risk-score.ts` exporting `scoreIssuer(issuerAddress): Promise<RiskScore>`. ~250 LOC. Calls `account_info` + `gateway_balances` + tx history filter + scam DB lookup. Cached 1-hour TTL.

---

## 4.3 Limit auto-tuning

**Verb**: *"Right-size my trust line limits."*

**Problem**: users tend to set limits as either too high (over-exposure) or too low (incoming payments bounce). Both are bad.

**AI logic flow**:
```
For each active trust line on user's wallet:
  Watch 30-day balance trajectory
  Compute: max_balance, mean_balance, p95_balance
  Compare to current_limit:

  If max_balance / current_limit < 5%:
    Suggest lower limit (e.g., new_limit = max_balance × 1.5)
    Reduces over-trust exposure
    Aligns with Schwartz "limit precisely calibrated" heuristic

  If max_balance >= 95% of current_limit:
    Suggest higher limit (e.g., new_limit = max_balance × 2)
    Prevents incoming payment bounces
    Auto-fix if user has opted in to auto-mode

  Edge case: zero balance for 90 days:
    Suggest closure (delegates to verb #8 GC)
```

**Settlement**: per-line `TrustSet` with new `LimitAmount.value`.

**Implementation hint**:
```ts
const tx = {
  TransactionType: 'TrustSet',
  Account: userAddress,
  LimitAmount: { ...existingLimitAmount, value: newLimit.toString() },
  Flags: existingFlags,
};
```

**Day-90 KPI**: % of user's trust lines with limit precisely calibrated (max_balance / limit between 0.3 and 0.8). Target: ≥80% post-AI tuning vs ~20% baseline.

---

## 4.4 Authorization request/approval bot

**Verb (issuer-side)**: *"Process incoming TrustSet requests for my permissioned token."*

For issuers using `RequireAuth` (regulated stablecoins, permissioned RLUSD pools, KYC-gated tokens):

**AI logic flow**:
```
Subscribe to ledger stream filtered for: TrustSet to my issuer address
For each incoming TrustSet:
  Get holder address
  Look up holder via ERC-8004 (Trustless Agents identity protocol)
  Look up holder via Skyfire KYA
  Apply policy:
    - KYC level passed: AML clean → AUTHORIZE
    - Sanctioned address (OFAC list) → REJECT
    - Restricted jurisdiction → REJECT
    - Insufficient KYC → REQUEST_ADDITIONAL_INFO
  If AUTHORIZE:
    Submit issuer-side TrustSet with tfSetfAuth flag
    Notify holder (email / X DM if known)
  If REJECT:
    Log reason; do not submit
    Optionally notify holder
```

**Verb (holder-side)**: *"Open a trust line to a permissioned token."*

```
Submit holder-side TrustSet (creates unauthorized RippleState)
Poll for issuer auth (account_lines → authorized: true)
If timeout (default 24h):
  Notify user: "Issuer hasn't authorized yet"
  Optionally retry via different flow (e.g., contact issuer)
```

**Implementation**: `n-payment/src/xrpl/auth-bot.ts` + `auth-poll.ts`. ~300 LOC combined. Uses ledger stream subscription + ERC-8004 lookup + Skyfire SDK.

**Use case**: regulated RLUSD pools (when RippleX rolls out compliant subsets), MPT permissioned-domain auth (post Jul 2026 DTCC pilot).

---

## 4.5 Freeze monitor

**Verb**: *"Alert me when one of my trust lines is frozen."*

**AI logic flow**:
```
Subscribe to account stream via WebSocket (path: account=userAddress)
For each ledger close, compare:
  Previous account_lines snapshot
  vs current account_lines snapshot
For each line where freeze flag changed false → true:
  EMIT alert
  Provide context:
    - Which token (issuer + currency)
    - Current balance (if non-zero, may be stuck)
    - Issuer's historical freeze rate (compliance-active vs surprise-rug)
    - Suggested action:
      a) Move funds out before global freeze (other DEX paths)
      b) Contact issuer for auth restoration (if comp issue)
      c) Wait for freeze to lift (rare)
```

**Why this matters**: stablecoin issuers can freeze trust lines for compliance reasons. AI gives early warning before user's wallet UX shows "balance stuck — can't send."

**Implementation**: `n-payment/src/xrpl/freeze-monitor.ts`. Minimal — ~150 LOC. Uses `subscribe` command for account stream.

**Cross-product link**: PRD-X4 buyer surface (sui-memory) ships SSE `<HireWorkflowModal>` progress UI; same pattern applies — server-side monitor + frontend SSE display.

---

## 4.6 No-Ripple flag management (silent footgun fix)

**Verb**: *"Make sure none of my trust lines accidentally rip."*

**Problem**: per `xrpl.org/docs/concepts/tokens/fungible-tokens/stablecoins/configuration`, the **#1 stablecoin issuer mistake** is forgetting to enable `asfDefaultRipple` on the issuer's account. Side effect: customers' trust lines accidentally allow rippling, exposing issuer to atomic-swap-bypass routes.

**AI logic flow (holder-side)**:
```
Enumerate account_lines
For each line where I'm the holder (not issuer):
  If no_ripple flag = false:
    PRESCRIBE: this line is unintentionally allowing rippling
    Submit TrustSet with tfSetNoRipple flag
    Log: "Line to <issuer> <currency> NoRipple-corrected"
```

**AI logic flow (issuer-side)**:
```
On issuer account setup:
  Check asfDefaultRipple flag
  If not enabled:
    PRESCRIBE: enable it before opening for business
    Submit AccountSet with asfDefaultRipple
For all incoming TrustSet from holders:
  Verify they didn't set NoRipple incorrectly (would block their own DEX routing)
  Optionally suggest correction
```

**Why this is a high-leverage AI verb**: this is exactly the kind of "you have to know it to set it correctly" cliff that AI flattens. New stablecoin issuers don't read xrpl.org/docs cover-to-cover. AI catches the mistake on first issuance.

**Implementation**: `n-payment/src/xrpl/no-ripple-fixer.ts`. ~120 LOC. Read-then-fix pattern.

---

## 4.7 Cross-chain RLUSD provisioning

**Verb**: *"Hold RLUSD on whichever chain has best liquidity."*

**Context**: as of Jun 19 2026, RLUSD is live on:
- **XRPL** ($760M circulating, 84.1% of XRPL stables) — requires trust line
- **Ethereum** ($879M circulating) — ERC-20, no trust line
- **Base / Optimism / Polygon / 4 other L2s** — bridged via Wormhole NTT
- **100+ chains via Squid Router** (Jun 16 2026 integration)

**AI logic flow**:
```
User says: "I want $500 RLUSD"
AI checks current chain context:
  If XRPL:
    Check trust line to canonical RLUSD issuer
    If absent → open trust line (verb #1)
    Fund via:
      a) Squid swap (USDC/XRPL → RLUSD on XRPL)
      b) Wormhole NTT bridge (from Ethereum)
      c) Direct RLUSD purchase on XRPL DEX
    Pick cheapest route based on current liquidity + fees
  If Ethereum/Base/Optimism:
    No trust line needed; just ERC-20 contract address
    Standard swap via Squid / 1inch / Uniswap
  If user wants multi-chain:
    Recommend XRPL primary (84% of supply, best liquidity)
    Use Squid to bridge as needed
```

**Already partial via n-payment v0.22** (Wormhole NTT integration). v0.27 PRD candidate would add the Squid Router as 2nd routing option.

**Cross-product link**: today's daily report flagged Squid integration as Critical — this verb is the n-payment-side response.

---

## 4.8 Trust-line garbage collection

**Verb**: *"Reclaim XRP locked in unused trust lines."*

**The math**:
- Each trust line locks 0.2 XRP reserve
- Long-time XRPL user often has 30+ unused trust lines
- Recoverable: 30 × 0.2 = 6 XRP (~$7 at current price)
- Cost to close: ~0.001 XRP × 30 = $0.03

**AI logic flow**:
```
Enumerate account_lines
For each line where:
  - Balance = 0
  - No payment activity in 90 days (tx history filter)
  - Limit > 0 (currently active)

  Propose closure:
    Submit TrustSet with limit = 0
    If line has zero balance + zero limit + default flags → ledger auto-deletes RippleState
    Reserve released to spendable balance

Show user dollar value reclaimed
```

**Edge case**: line has small dust balance (e.g., 0.001 of token). AI either:
- Returns dust to issuer first (Payment with `tfPartialPayment`), then closes
- Suggests user manually clean up (if dust value > closing fee)

**Implementation**: `n-payment/src/xrpl/garbage-collect.ts`. ~150 LOC. Includes safety check: never auto-close lines with non-zero balance without explicit user confirmation.

---

## 4.9 (Bonus) MPT migration assistant

**Verb (issuer-side)**: *"Should I migrate my trust-line token to MPT?"*

**AI advice tree** (per `02-trust-line-deep-primer.md` §2.7 comparison):
```
Need cross-currency routing (rippling)?
  YES → Keep trust lines (only IOU tokens route through XRPL DEX)
  NO  → Continue evaluation

Need clawback or transfer-fee?
  YES → Migrate to MPT (XLS-33 supports both natively)
  NO  → Continue

Need on-chain JSON metadata?
  YES → MPT (XLS-89 spec, 1024-byte budget)
  NO  → Continue

Need first-time-user UX without 0.2 XRP reserve?
  YES → MPT (no per-holder reserve)
  NO  → Trust lines fine

Need permissioned domain (KYC-gated holders)?
  YES → MPT (Permissioned Domains feature)
  NO  → Trust lines + RequireAuth

Migration pathway:
  1. Spawn parallel MPT issuance
  2. Dual-list on DEX
  3. Migrate liquidity (incentivize early movers)
  4. Sunset trust-line variant via deprecation event
  5. Notify holders to migrate
```

**Verb (holder-side)**: *"Should I prefer MPT or trust-line version of token X?"*

```
Prefer MPT when:
  - Issuer offers both
  - You don't need DEX routing
  - You want to avoid 0.2 XRP reserve cost
  - You want on-chain compliance metadata

Prefer trust line when:
  - You need DEX rippling
  - Issuer only offers trust-line version
  - You need cross-currency XRPL paths
```

**Cross-product link**: n-payment v0.26 ships Sep 7 with first-class MPT support (already returns `MPTokenIssuanceID` from `vault.ts`). This verb pairs with that release.

---

## 4.10 (Pattern) Trust-line endorsement detector / disclaimer

**Verb (defensive)**: *"Don't propagate trust-line-from-famous-wallet as bullish signal."*

This is the **direct response to the FUZZY case** (`03-fuzzy-case-study.md`) and the AI-impersonation scam vector (Oct 2025 Schwartz warning).

**AI logic flow**:
```
Subscribe to global trust-line creation stream (filter: famous wallets watchlist)
For each new TrustSet from a watchlist wallet:
  Cross-reference watchlist vs known-attestation list
  Detect AI-impersonation patterns:
    - Wallet age < 90 days but claims to be famous wallet
    - Behavioral fingerprint mismatch (transaction patterns)
    - Reverse-DM cross-check (does the famous wallet's X confirm?)

  If genuine famous wallet:
    Auto-attach disclaimer:
      "@JoelKatz opened trust line to FUZZY. Limit = 320B FUZZY.
       Per Schwartz: 'Trust lines serve technical purposes... not endorsement.'
       Treat as technical action, not portfolio allocation signal."

  If AI-impersonation suspected:
    EMIT alert: "Possible impersonator wallet — do NOT treat trust line as signal"
    Auto-flag wallet for community review
```

**Why this is critical**: combines the FUZZY heuristic + Schwartz's AI-impersonation warning. Single defensive verb that protects users from both vectors.

---

## 4.11 Composition — the n-payment v0.27 "trust-line-skill" PRD candidate

The 8 verbs + 1 bonus + 1 pattern compose into a single npm-installable Claude skill:

```
@phamnim/n-payment-trustline-skill (npm)
├── ensureTrustLine() ............ verb 1 (already shipped)
├── scoreIssuer() ................ verb 2 (NEW)
├── autoTuneLimits() ............. verb 3 (NEW)
├── authBot() / awaitAuth() ...... verb 4 (NEW)
├── freezeMonitor() .............. verb 5 (NEW)
├── fixNoRipple() ................ verb 6 (NEW)
├── crossChainProvisioning() ..... verb 7 (extends v0.22)
├── garbageCollect() ............. verb 8 (NEW)
├── adviseMptMigration() ......... verb 9 bonus (NEW)
└── endorsementDisclaimer() ...... verb 10 pattern (NEW)
```

**Combined LOC estimate**: ~2,000 LOC + 600 LOC tests + Claude skill .md + npx CLI wrapper
**Estimated effort**: ~32h engineering + 8h docs/BD = 40h
**Sprint window candidate**: Sep 8-15 2026 (after MPT v0.26 mini-sprint Sep 1-7)
**Gstack 5-frame**: ~42/45 (matches mcp-generator skill PRD pattern from 2026-06-12)

This is the **PRD candidate** to ship as part of the n-payment v0.27 release.

---

## 4.12 Day-30 / Day-60 / Day-90 KPIs

If we ship `@phamnim/n-payment-trustline-skill`:

| KPI | Day-30 | Day-60 | Day-90 |
|---|---|---|---|
| npm weekly downloads | 50 | 200 | 800 |
| Claude skill installs | 30 | 120 | 500 |
| Distinct wallets calling | 100 | 500 | 2,000 |
| Trust lines opened via skill | 200 | 1,500 | 8,000 |
| XRP reclaimed via verb 8 GC | 10 XRP | 80 XRP | 400 XRP |
| Issuer risk-score lookups | 500 | 5,000 | 30,000 |
| AI-impersonation alerts fired | 0 (baseline) | 5 | 25 |
| Cross-listing on `xrpl.org/docs/agents` | applied | reviewed | accepted |

**The single highest-leverage metric**: AI-impersonation alerts fired. If this metric > 0, we've prevented at least one FUZZY-style scam at scale — direct measurable outcome from the Schwartz heuristic encoded.
