# OpenX Agent Portal — Header, Token Telemetry, Privy Auth & Brand Refactor PRD

**Date:** 2026-08-29  
**Topic:** [openx-research](../README.md)  
**Owner:** bd-team  
**Visual Inputs:** `/Users/phamdat/Desktop/header.png`, `/Users/phamdat/Desktop/quota.png`, `/Users/phamdat/Desktop/footer.png`  
**Brand Assets:** `/Users/phamdat/Downloads/openx-logo/`  
**Target Codebase:** `/Users/phamdat/openx/openx-deep-research-analyst/portal`  
**Methodology:** Gstack 15-Frame Review & `nim-skill` Enforced Verification.

---

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary, 5-pillar architecture ledger, and locked sentence | 2 min |
| 1 | [`01-header-navigation-and-privy-integration.md`](./01-header-navigation-and-privy-integration.md) | Visual analysis of `header.png`, removal of XRPL highlight badge, centered navigation layout, and `@privy-io/react-auth` integration | 5 min |
| 2 | [`02-credit-model-token-telemetry-and-nim-savings.md`](./02-credit-model-token-telemetry-and-nim-savings.md) | Visual analysis of `quota.png`, detailed token telemetry (input/output/cached/reasoning), unit economics, and `nim-skill` cost-reduction engine | 6 min |
| 3 | [`03-footer-favicon-and-agent-catalog-refactor.md`](./03-footer-favicon-and-agent-catalog-refactor.md) | Visual analysis of `footer.png`, removal of XRPL Testnet/Google ADK, HyperMove link (`https://www.hypermove.xyz/`), OpenX vector favicon, and `Arbitrage Flow Sentinel` purge | 4 min |
| 4 | [`04-gstack-15-frame-verification-and-task-matrix.md`](./04-gstack-15-frame-verification-and-task-matrix.md) | Gstack 15-frame review (15/15, Grade A) and file-by-file 9-task execution plan | 4 min |

**Recommended reading order:** Start with [`00-tldr.md`](./00-tldr.md), review the domain specifications ([`01-*.md`](./01-header-navigation-and-privy-integration.md), [`02-*.md`](./02-credit-model-token-telemetry-and-nim-savings.md), [`03-*.md`](./03-footer-favicon-and-agent-catalog-refactor.md)), and execute via [`04-gstack-15-frame-verification-and-task-matrix.md`](./04-gstack-15-frame-verification-and-task-matrix.md).

---

## Takeaways

1. **Header Symmetry & Multi-Chain Decoupling**: Removing the hardcoded `XRPL Testnet · x402 Micropayment Rail Active` badge and centering the navigation links (`Studio Hub`, `Docs`) elevates OpenX from a single-chain demo to an enterprise-grade multi-chain operator studio.
2. **Real Web3 Identity with Privy**: Replacing the static `MOCK_OWNER_ADDRESS` with `@privy-io/react-auth` enables real embedded (email/social) and injected EVM wallet sessions with zero UX friction.
3. **Comprehensive Token Telemetry**: The Quota tab is upgraded into a full unit-economics cockpit displaying raw input tokens, output tokens, cached prompt tokens (with cache-hit ratios), gross vs net API costs, and margin analysis.
4. **Quantified `nim-skill` Savings**: Operators gain explicit visibility into how `nim-cache` (45–80% prompt caching savings), `nim-search` (91.4% BM25 tool schema reduction), `nim-logcompact` (78.5% log compression), and `nim-enforcer` (verify-cache bypass) protect margins and stop runaway loop spend.
5. **Brand & Ecosystem Cleanliness**: Attaching the official HyperMove anchor (`https://www.hypermove.xyz/`), eliminating stale references (XRPL Testnet, Google ADK), upgrading to the OpenX layered vector favicon, and purging synthetic mock cards (`Arbitrage Flow Sentinel`) delivers a clean production surface.

---

## Cross-References

- **Topic Overview** — [OpenX Research Topic README](../README.md)
- **Target Portal App** — [`openx-deep-research-analyst/portal/`](file:///Users/phamdat/openx/openx-deep-research-analyst/portal)
- **Gateway Telemetry Schemas** — [`openx-deep-research-analyst/gateway/src/types/agentIngestion.ts`](file:///Users/phamdat/openx/openx-deep-research-analyst/gateway/src/types/agentIngestion.ts)
- **Constitution** — [`openx-deep-research-analyst/CONSTITUTION.md`](file:///Users/phamdat/openx/openx-deep-research-analyst/CONSTITUTION.md)

---

## Locked sentence

**"Sat Aug 29: The OpenX Agent Portal refactor unifies brand presentation and real Web3 execution by centering navigation, stripping legacy testnet badges, embedding production Privy EVM wallet authentication, adding granular token-consumption and nim-skill cost-reduction telemetry to the Credit Model tab, linking official HyperMove infrastructure, upgrading to the OpenX layered vector favicon, and purging mock Sentinel agent cards."**
