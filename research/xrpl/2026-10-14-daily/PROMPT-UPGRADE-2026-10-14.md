# Daily XRPL Research Prompt v4.63 — Patch (2026-10-14)

> **Document Type:** Specification / Prompt Upgrade
> **Topic:** [XRPL](../README.md)
> **Previous Version:** [`v4.62`](../2026-10-12-daily/PROMPT-UPGRADE-2026-10-12.md) (Code-Reality Gate & Supply-Scope Labels)
> **New Version:** **`v4.63`** (Named Third-Party Wallet-Infrastructure Tracker) — 79 rules, 114 surfaces
> **Trigger:** Oct 14 session found Ripple × Privy (2026-10-13) is the first named, independent (non-Ripple) payments company shipping wallet infrastructure for the exact agent-wallet-plus-x402 pattern Rule #76 §3 assumes, and v4.62 had no rule distinguishing this signal class from protocol amendments (Rule #76) or our own product code (Rule #77).

---

## 1. Rationale

v4.62 correctly gates claims about *our own* product status (Rule #77) and *protocol* amendment status (Rule #65/#76). It has no rule for a third category: **named external companies shipping wallet/payment infrastructure on top of XRPL that is adjacent to or competitive with our planned build**. The Ripple × Privy announcement is exactly this — Privy is not Ripple, not an amendment, and not our code, but its stated capability set (server-side agent wallets, x402 support, policy controls "ahead") directly overlaps with n-payment's planned `delegate.ts` + payment-skill's PolicyEngine. Without a dedicated rule, future sessions could either over-credit such announcements as validating our thesis without checking for overlap/competition, or ignore them as "not our product, not interesting."

## 2. New rule

### Rule #79 — Named Third-Party Wallet/Payment Infrastructure Tracker
When a **named, independent company** (not Ripple itself, not an amendment, not a workspace product) announces or ships wallet, custody, or payment infrastructure on XRPL that touches agent payments, x402, or delegated/scoped signing:
1. Classify the announcement's evidence tier per Rule #74 (the company's own first-party post/blog = `primary-current`/`primary-historical`; press coverage of it = `secondary`).
2. Explicitly state whether the capability is **shipped** or **planned/announced** — do not conflate "partnership announced" with "feature live" (mirrors Rule #77's discipline, applied to a third party instead of our own code).
3. Compare the announced capability set against our own planned/shipped build (per Rule #77's grep) and classify the relationship as one of: **complementary** (serves a different layer, e.g. UX wallet vs our settlement/policy logic), **competitive** (could substitute for a planned feature), or **compositional** (could be built on top of / wrap each other) — do not default to "validates our thesis" without this check.
4. If the company makes a self-reported usage/adoption claim (e.g. "25% of ledger activity"), apply Rule #32's skepticism discipline: report the claim with its source and any independent analyst pushback found, do not repeat it as settled fact.
5. Escalate to Critical if: (a) the third party ships the exact feature a workspace product has in its current sprint plan before we ship it, or (b) the third party publishes a package/SDK that materially changes the "zero third-party combines x402 + Batch + delegated keys" first-mover claim from the Oct 12 session.

## 3. New canonical surface

- **#115** Privy × Ripple XRPL wallet announcement thread — `https://x.com/privy_io` (first-party; monitor for shipped-vs-planned status changes, package releases, documented policy-control API).

## 4. New mandatory daily query

5. "Has any named, non-Ripple company announced or shipped wallet/payment infrastructure on XRPL in the last 48h? If yes, apply Rule #79 (shipped-vs-planned, complementary/competitive/compositional, skepticism on self-reported usage claims)."

## 5. Mandatory preflight query (extends v4.62 §6)

> *"Is every 'live' claim backed by a `feature` RPC result and a grep/commit; is every supply figure chain-scoped; does any financial Batch use `tfAllOrNothing` with XLS-75 type-scoped keys plus a policy-layer amount cap; and does any named-third-party wallet/payment announcement get classified shipped-vs-planned and complementary/competitive/compositional before being cited as validation?"*

## 6. Adoption

- Propagated to [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md).
- Validated in this session: F2 3 unlocks, Grade A.
