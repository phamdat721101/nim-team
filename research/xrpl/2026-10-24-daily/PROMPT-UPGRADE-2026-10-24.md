# Prompt Upgrade — 2026-10-24 (v4.67 → v4.68)

## New rule

### Rule #87 — Upstream x402/Payment-SDK Advisory-Silence Gate

When a reference x402/agent-payment SDK (or any third-party SDK our products depend on for signing/settlement) ships a security fix **without** a formal CVE or security advisory, treat `npm audit`/PyPI/GitHub-advisory silence as **not evidence of safety** — explicitly check every consuming product's pinned/installed dependency version against the actual fix-line version (found via changelog diff, release notes, or direct code comparison), and report the gap even though automated tooling shows nothing.

**Trigger case (this session):** security firm V12 disclosed 25 flaws (3 critical) in the official `@x402/*` reference SDKs on Oct 22, 2026 (via The Hacker News). The x402 Foundation fixed all three in the August 18, 2026 releases but published no advisory; `npm audit` and PyPI showed zero advisories for pre-fix releases as of Oct 23. This session's repo grep found n-payment's installed `@x402/core`/`@x402/evm`/`@x402/fetch` pinned at `2.11.0` — 12 releases behind the `2.23.0` fix line — with open-ended `">=0.1.0"` peerDependency ranges that would silently accept any pre-fix version. Automated tooling would have reported nothing wrong.

**Procedure:**
1. For any product with a `@x402/*` (or equivalent reference-SDK) dependency, record the installed version and the current `latest` version at session time.
2. Check the dependency's changelog/release notes for the gap between installed and latest for any fix that *reads* like a security fix even if unlabeled (spend-limit changes, validation additions, signature-scope changes are the recurring shape).
3. If a gap is found, report it as a build-move proposal (not an emergency unless there's evidence of active exploitation) and tighten the dependency range to exclude the pre-fix versions.
4. Cross-reference against Rule #80/#83/#86: if the upstream fix closes a "cap is a fence, not judgment" / "no pre-sign spend limit" class of gap, treat it as **direct corroborating evidence** (per Rule #86's existing escalation logic) that our own product's equivalent gap (if any) is the same class of real-world-exploitable defect, not a theoretical design nitpick.

**Escalation:** Low/informational if the product doesn't call the vulnerable code path directly (as with n-payment's EVM/Solana custom implementation, which doesn't use the official default-client wrapper). Escalates to Moderate-or-higher if the product *does* call the vulnerable path directly, or if the product's *own* custom implementation has the same flaw class independently (as n-payment's `client.ts` enforcement-order gap does, per Rule #83) — at that point it's a build-priority item, not just a dependency-hygiene note.

## Metric/trend additions

- **RLUSD chain=xrpl supply, now a 5-point series**: $1.0598B (Oct 15) → $1.0294B (Oct 18) → $0.9219B (Oct 21) → ~$0.907B (Oct 22, secondary) → $0.9676B (Oct 24, live). Three-session decline followed by a rebound. Continue the running series; do not declare "trend reversed" on a single rebound data point — require 2+ consecutive confirming points in either direction before upgrading the framing from "one data point" to "a trend."
- **`fixCleanup3_4_0` consensus-reset tracker**: this is the *second* amendment this topic has observed reset mid-countdown (`BatchV1_1` Sep 29→Oct 9; `fixCleanup3_4_0` reset Oct 21). Treat 80%-threshold amendment countdowns as carrying a structural, recurring reset risk — state any ETA this topic cites as "if support holds," not as a fixed date, going forward.

## Surface additions

- **Surface #129:** The Hacker News / V12 x402 SDK security disclosure — `https://thehackernews.com/2026/10/critical-x402-sdk-flaw-could-let.html`. Check for V12's own published report (not yet located this session) and for any follow-up disclosure of additional non-critical flaws from the same 25-flaw set.
- **Surface #130:** `xrplevm.org` / `docs.xrplevm.org` — XRPL EVM Sidechain's own blog and docs, tracked as ecosystem-breadth tech-stack context. Not yet cross-checked via its own chain RPC.
- **Surface #131:** Arf (`arf.one` or equivalent — not directly fetched this session, only via the news cluster) — named third-party RLUSD lending infrastructure provider, now a Rule #79 tracked entity.

## Correction / hygiene note

- **n-payment `src/agent/delegation.ts` path citation**: prior sessions (Oct 15/18/21) cited this exact path as having zero XRPL/XLS-75 references. This session's direct file check found **no file exists at that path** — the "0% built" bottom-line conclusion is unchanged, but the specific path citation should be re-derived from an actual directory listing next session rather than repeated from memory, since a file-not-found result is a different failure mode than "file exists but is XRPL-unaware."

## Daily queries added

- Has V12 published its own full report (beyond the Hacker News summary)? Has the x402 Foundation published a retroactive advisory for the 3 critical flaws?
- Does n-payment's `@x402/*` dependency gap (2.11.0 installed vs 2.23.0+ fix line) get closed? Re-check at next session regardless of whether Build move 1 (01-build-with-all-products.md) has shipped.
- Does the RLUSD chain=xrpl rebound (Oct 21→24, +$45.7M) continue, or was it a single-session artifact? Track as the 6th point in the series next session.
- Is there a primary (not single-outlet-secondary) confirmation of the Ripple Prime × DTCC tokenization partnership?
- Does `fixCleanup3_4_0` support hold through the new Nov 4 ETA, or does a third reset occur?

## Preflight (extends v4.67 §9)

*"...and — new — when an upstream x402/payment reference SDK ships a silently-patched security fix, is every product's pinned dependency version checked against the actual fix line rather than trusted via `npm audit`/PyPI silence (Rule #87), and does a confirmed upstream fix for a 'cap is a fence, not judgment' class of flaw get cross-referenced as corroborating evidence for our own product's equivalent gap per Rule #86's escalation logic?"*
