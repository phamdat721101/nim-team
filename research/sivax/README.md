# Topic — SIVAX

> *SIVAX — XRPL-based structured income platform ("XRPFi").* An always-on fund product: users deposit XRP (RLUSD announced), an off-ledger structured-products strategy (FCN-style notes, covered calls, reserve capital, dynamic delta hedging) generates yield, and distributions land back in the vault daily. Operated by RiskX (Seoul).

This topic tracks **daily research on SIVAX and the XRPL structured-yield ecosystem around it**, and translates each session's signals into a cross-product build brainstorm. SIVAX is a **LIGHTHOUSE-adjacent partner target**: it is an XRPL yield product with an explicit stated goal of "machine-readable structured products that AI agents can compare and execute". That is the OpenX (hire/compare) and HyperMove (agent-callable) thesis, applied to XRPFi.

| | |
|---|---|
| **Homepage** | https://www.sivax.io |
| **App** | https://app.sivax.io |
| **Docs** | https://docs.sivax.io (index: `/llms.txt`, 18 pages on 2026-10-26) |
| **Wallets** | Xaman xApp (`xapp:sivax.yield`) · Girin |
| **Social** | https://x.com/sivax_official · https://t.me/sivax_channel |
| **Operator** | RiskX, Seoul. Founder Janghyuk Youn |
| **Owner** | Pham (solo / lead) |
| **Daily prompt** | [`00-daily-research-prompt.md`](./00-daily-research-prompt.md) (v1.00) |
| **Sister context** | [`xrpl/`](../xrpl/README.md) · [XRPL lending protocol deep-dive (Oct 18)](../xrpl/2026-10-18-lending-protocol-deep-dive/) · [Xaman contribution audit (Oct 22)](../xrpl/2026-10-22-xaman-contribution-audit/) · [Lending protocol + RLUSD liquidity (Sep 25)](../xrpl/2026-09-25-lending-protocol-rlusd-liquidity-retail-builders/) |

## Grounding facts (verified 2026-10-26)

| Fact | Source | Evidence tier |
|---|---|---|
| "Built on XRPL" structured-yield vault; 7.1% **target** APR (labelled illustrative); daily distributions; partners XRPL Korea + Squid | [sivax.io](https://www.sivax.io/) | Company site |
| Live app: XRP Vault, daily yield updates, withdrawals within 24h; **0% est. base APR + 2% event bonus** (XRP Seoul 2026, until Nov 10) | [app.sivax.io](https://app.sivax.io/) via search snippet | Company app (re-check live) |
| XRP est. base 5.1% + 2% bonus; RLUSD est. base 7.1% + 3% bonus; yield from structured products/options/hedging, **not** native XRP staking; Xaman access; KFIP 2026 1st place (Jun 25); operator RiskX; machine-readable products for AI agents | [firstcryptonews, Aug 28 2026](https://firstcryptonews.com/kfip-2026-winner-sivax-expands-xrpl-structured-finance-access-through-xaman/) | Press release (company-sourced) |
| Squid partnership: cross-chain liquidity for subscription/settlement/redemption; RWA-tokenized structured products planned | [TechBullion, May 14 2026](https://techbullion.com/sivax-teams-up-with-squid-pushes-into-rwa-territory/) · [VentureSquare](https://www.venturesquare.net/fr/1079006/) | Press |
| Allocation: FCN-style structures (core), covered calls, reserve capital in bond-like instruments, hedged exposures. **No venues, percentages, or custody disclosed** | [docs: capital allocation](https://docs.sivax.io/products/how-capital-is-allocated.md) | Company docs |
| Hedging: delta hedging named; no venues, triggers, or cadence disclosed | [docs: dynamic hedging](https://docs.sivax.io/products/dynamic-hedging.md) | Company docs |
| Deposit = request processed **00:00 UTC next day**, cancellable until then | [docs: deposit](https://docs.sivax.io/user-guide/how-to-deposit.md) | Company docs |
| Reporting = portfolio-level posture only; no NAV, reserve addresses, or attestation on that page | [docs: reporting](https://docs.sivax.io/products/reporting.md) | Company docs |

**Open questions (for slice 2):** the APR disagreement (app 0% base vs. PR 5.1%); options venues and custody; whether any XRPL-native primitive (XLS-65 SAV, MPT share tokens) is used; what the Transparency page's reserve addresses hold on-ledger; RLUSD product live status.

## Working hypotheses (provisional, slice 3 to test)

1. SIVAX's "agent-comparable structured products" goal is a direct fit for an **OpenX-listed XRPFi comparison agent** and a **HyperMove WebMCP read-only manifest** of SIVAX's product terms.
2. The disclosure gaps (venues, custody, NAV) are the pitch: OpenX's APSD-L verified statements could become SIVAX's third-party reporting layer.
3. RLUSD + Squid routing overlaps n-payment's RLUSD and XRPL x402 rails, so an agent could fund a SIVAX deposit intent cross-chain. That stays read-only/draft per Rule #03 until a PRD is approved.

## Sessions

| Date | Session | Locked sentence |
|---|---|---|
| — | *(slice 2 creates the first `2026-10-26-daily` session)* | — |
