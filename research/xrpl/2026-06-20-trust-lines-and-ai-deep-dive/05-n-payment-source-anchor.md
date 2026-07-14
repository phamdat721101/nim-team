# 05 · n-payment Source-Code Anchor — Production Trust-Line Code

> Concrete code citations from `payment/n-payment/src/xrpl/`. n-payment is the only third-party agentic-payment SDK with production XRPL trust-line support today (per `bd-team/README.md` n-payment topic + 2026-06-15 XRPL ecosystem deep-dive session).

## 5.1 What's already shipped (v0.22 — May 2026)

n-payment ships these primitives in production today:

| File | Function | Purpose |
|---|---|---|
| `src/xrpl/payments.ts:25` | `ensureTrustLine` | Idempotent trust-line bootstrap |
| `src/xrpl/payments.ts:80` | `getRLUSDBalance` | Read RLUSD balance from `account_lines` |
| `src/xrpl/payments.ts:130` | `readAccountState` | Bundle `account_info` + `account_lines` in one call |
| `src/xrpl/client.ts:52` | `XrplPaymentClient.ensureTrustLine` | Class method wrapping the above |
| `src/xrpl/client.ts:66` | `preflight()` | Diagnostic: connection + trust line + AMM liquidity |

## 5.2 The killer primitive — `ensureTrustLine`

`src/xrpl/payments.ts:25-50`:

```ts
// ─── Trust-line bootstrap ────────────────────────────────────────────────────

export async function ensureTrustLine(
  connection: XrplConnection,
  wallet: Wallet,
  opts: { issuer: string; currency?: string; limit?: string },
): Promise<string | null> {
  const client = connection.client;
  const address = wallet.classicAddress;

  // Read existing trust lines (idempotency check)
  const lines = await client.request({ command: 'account_lines', account: address });
  const exists = lines.result.lines?.some(
    (l) => l.account === opts.issuer && l.currency === (opts.currency ?? 'USD'),
  );
  if (exists) return null;          // already exists → no-op (returns null)

  // Build TrustSet payload
  const tx = {
    TransactionType: 'TrustSet',
    Account: address,
    LimitAmount: {
      currency: opts.currency ?? 'USD',
      issuer: opts.issuer,
      value: opts.limit ?? '1000000',
    },
  };

  // ... sign + submit + return tx hash
}
```

**Three load-bearing properties**:

1. **Idempotent**: caller can invoke `ensureTrustLine` blindly. If line exists → returns null (no on-chain transaction). If absent → submits TrustSet. **Agent-friendly contract**: agents don't need to track state.

2. **Limit-aware**: `opts.limit` defaults to 1,000,000 (high enough not to bounce most agentic payments). Caller can override to enforce tighter caps (per Schwartz "limit precisely calibrated" heuristic).

3. **Currency-aware**: handles both 3-letter codes (e.g., `USD`, `RLUSD`) and 40-char hex codes (e.g., FUZZY = `4655...`). The XRPL spec mandates hex for non-standard currency codes; n-payment normalizes both.

## 5.3 The diagnostic primitive — `readAccountState`

`src/xrpl/payments.ts:130-150`:

```ts
/**
 * Read xrpDrops + rlusdBalance + trustlineExists + sequence in one round-trip
 * pair (`account_info` + `account_lines`). Cached for ~1 ledger close.
 */
export async function readAccountState(
  connection: XrplConnection,
  address: string,
  issuer: string,
): Promise<AccountState> {
  const [info, lines] = await Promise.all([
    client.request({ command: 'account_info', account: address }),
    client.request({ command: 'account_lines', account: address }),
  ]);

  const rlusdLine = lines.result.lines?.find(
    (l) => l.account === issuer && l.currency === 'RLUSD',
  );

  return {
    xrpDrops: info.result.account_data.Balance,
    rlusdBalance: rlusdLine?.balance ?? '0',
    trustlineExists: !!rlusdLine,           // ← key surface for agents
    sequence: info.result.account_data.Sequence,
  };
}
```

**Why this matters for AI**: agents need `trustlineExists` as a precondition check before sending any RLUSD. The `Promise.all` pattern keeps the latency to a single ledger close (~3-5s on XRPL).

## 5.4 The class-level API — `XrplPaymentClient`

`src/xrpl/client.ts:23-115`:

```ts
class XrplPaymentClient {
  private connection: XrplConnection;
  private wallet: Wallet;
  private issuer: string;

  // ─── Trust line management ──────────────────────────────────────

  ensureTrustLine(): Promise<string | null> {
    return ensureTrustLine(this.connection, this.wallet, { issuer: this.issuer });
  }

  // ─── Preflight diagnostic ───────────────────────────────────────

  async preflight(): Promise<PreflightReport> {
    const warnings: string[] = [];
    let trustlineReady = false;

    try {
      const state = await readAccountState(...);
      trustlineReady = state.trustlineExists;
      if (!trustlineReady) {
        warnings.push('No RLUSD trust line — call ensureTrustLine() before paying.');
      }
    } catch (err) {
      warnings.push(`Preflight read failed: ${(err as Error).message}`);
    }

    return {
      connectionReady: this.connection.isConnected(),
      trustlineReady,
      // ... other fields (AMM liquidity check, etc.)
      warnings,
    };
  }
}
```

**The agentic-friendly pattern**: `preflight()` returns a struct with `trustlineReady: boolean` + human-readable `warnings`. Agents call this BEFORE any payment attempt. If `trustlineReady === false`, agent calls `ensureTrustLine()` first, then retries `preflight()`.

## 5.5 Mapping the 8 AI verbs to n-payment surface

Of the 8 + 1 bonus + 1 pattern verbs in `04-eight-ai-applications.md`:

| Verb | Already in n-payment? | Code reference | Gap to close |
|---|---|---|---|
| 1. NL trust line setup | ✓ partial (no NL parser) | `ensureTrustLine` | Wrap in Claude skill / NL parser |
| 2. Issuer risk scoring | ✗ | new | Add `src/xrpl/risk-score.ts` (~250 LOC) |
| 3. Limit auto-tuning | ✗ | new | Add `src/xrpl/auto-tune-limit.ts` (~150 LOC) |
| 4. Auth request/approval bot | ✗ | new | Add `src/xrpl/auth-bot.ts` + `auth-poll.ts` (~300 LOC) |
| 5. Freeze monitor | ✗ | new | Add `src/xrpl/freeze-monitor.ts` (~150 LOC) |
| 6. No-Ripple flag management | ✗ | new | Add `src/xrpl/no-ripple-fixer.ts` (~120 LOC) |
| 7. Cross-chain RLUSD provisioning | ✓ partial (Wormhole only) | `src/wormhole/`, `src/flare/` | Add Squid Router as 2nd routing option (~200 LOC) |
| 8. Trust-line garbage collection | ✗ | new | Add `src/xrpl/garbage-collect.ts` (~150 LOC) |
| 9. MPT migration assistant | ✓ partial (v0.26 in flight) | `src/xrpl/vault.ts` returns `MPTokenIssuanceID` | Add `src/xrpl/mpt-advisor.ts` (~100 LOC) |
| 10. Endorsement detector / disclaimer | ✗ | new | Add `src/xrpl/endorsement-detector.ts` (~150 LOC) |

**Total NEW LOC**: ~1,920 + 600 LOC tests = ~2,520 LOC for the full v0.27 trust-line-skill.

**Total existing reusable**: `ensureTrustLine`, `readAccountState`, `XrplPaymentClient` class, Wormhole NTT bridge → ~80% of plumbing already exists. v0.27 is largely additive.

## 5.6 Why n-payment is structurally well-positioned

Three structural advantages for shipping the trust-line-skill:

### Advantage 1: Already-shipped code surface
n-payment's `ensureTrustLine` is the only third-party prod-deployed XRPL trust-line primitive (per `bd-team/README.md` n-payment topic). All 8 new verbs build ON TOP of this — no foundation work needed.

### Advantage 2: SDK distribution channel
n-payment ships as both:
- npm SDK: `n-payment` (~765 weekly downloads as of Jun 19 2026)
- npx-installable Claude skill: `payment-skill` (matches the xrpl.org/docs/agents/* pattern)

Adding the trust-line-skill is **one new npm package + one new Claude skill** — both leverage the existing distribution.

### Advantage 3: Composability with Ripple's official Claude integration
xrpl.org's "XRPL Payments Skill" is the Ripple-blessed Claude integration. n-payment's trust-line-skill **composes** with it:

```
xrpl.org/docs/agents/xrpl-payments-skill        ← canonical Ripple skill (basic ops)
   ↓ (compositional layer)
@phamnim/n-payment-trustline-skill              ← n-payment skill (8 advanced verbs)
   ↓
Claude with both skills installed → full trust-line management
```

This is **the right relationship to Ripple**: not competing on basics, complementing on advanced verbs. Cross-link in the Claude skill .md, get cross-listing on xrpl.org/docs/agents/* over time.

## 5.7 Specific code-line citations for the v0.27 PRD

If the trust-line-skill PRD ships, these are the lines to extend:

| Line | Current code | v0.27 extension |
|---|---|---|
| `src/xrpl/payments.ts:25` | `ensureTrustLine(connection, wallet, opts)` | Add `opts.skipRiskCheck?: boolean` (default false → calls verb #2 first) |
| `src/xrpl/payments.ts:34` | `client.request({ command: 'account_lines', ... })` | Reuse for verbs 3, 5, 6, 8 (all read-side) |
| `src/xrpl/client.ts:52` | `XrplPaymentClient.ensureTrustLine()` | Add 8 new methods: `scoreIssuer`, `autoTuneLimits`, `authBot`, `freezeMonitor`, `fixNoRipple`, `garbageCollect`, `adviseMptMigration`, `detectEndorsement` |
| `src/xrpl/client.ts:66` | `preflight()` | Extend `PreflightReport` with `riskScore?: number` from verb #2 |

## 5.8 Wire format unchanged — backward compatible

**Critical design constraint**: the v0.27 trust-line-skill must NOT break the existing `n-payment` API. Existing callers of `fetchWithPayment(url)` continue working byte-identically. The 8 new verbs are **net-new methods** added to `XrplPaymentClient`; they don't modify the existing primitives.

This matches the `bd-team/research/n-payment/` discipline: every new version is additive over prior version (v0.22 → v0.23 → v0.24 etc. — each release adds; never removes).

## 5.9 Conclusion — n-payment is the right home

The 8 AI verbs + 1 bonus + 1 pattern have:
- **Foundation already shipped** in n-payment v0.22 (`ensureTrustLine`, `readAccountState`)
- **Distribution channel already established** (npm + npx skill)
- **Compositional position relative to Ripple's official skill** (additive, not competing)
- **Source-code surface roughly 80% reused** (only ~2,500 NEW LOC for full v0.27)

This makes the **v0.27 trust-line-skill PRD a natural fit** for n-payment's roadmap, slotted post-v0.26 MPT (Sep 7) in the Sep 8-15 mini-sprint window — same pattern as the mcp-generator skill PRD from 2026-06-12.
