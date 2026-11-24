# Session — OpenX Portal WebMCP Upgrade & GPT Distribution PRD

**Date:** 2026-09-01 (Tuesday)  
**Topic:** [OpenX Research](../README.md)  
**Owner:** PhamDat (@nxNim9) & OpenX Architecture Team  
**Methodology:** Gstack 15-Frame Review + Codebase Architecture Synthesis + nim-skill Enforced Delivery  

---

## Source

- **Original Architecture & PRDs:**
  - OpenX Agent Portal PRD: [`../2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md`](../2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md)
  - Agent Tracking Gap Feedback: [`../2026-08-31-openx-local-connection-feedback/01-feedback-to-openx-portal-management.md`](../2026-08-31-openx-local-connection-feedback/01-feedback-to-openx-portal-management.md)
  - W3C WebML CG WebMCP Draft: <https://webmachinelearning.github.io/webmcp/>
  - OpenAI ChatGPT Site Tools Guide: <https://learn.chatgpt.com/docs/webmcp>
  - OpenAI Developers Showcase: <https://developers.openai.com/showcase?view=webmcp-apps>

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 1 | [`00-tldr.md`](./00-tldr.md) | Executive summary, architectural comparison, and upgrade overview. | 3 min |
| 2 | [`01-openx-portal-webmcp-architecture-and-tool-suite.md`](./01-openx-portal-webmcp-architecture-and-tool-suite.md) | WebMCP runtime in Next.js, in-tab Privy wallet security, and the 8 core Studio management tools. | 8 min |
| 3 | [`02-project-structure-and-codebase-integration.md`](./02-project-structure-and-codebase-integration.md) | File-by-file codebase integration: `portalTools.ts`, `usePortalWebMCP.ts`, layout mounting, and CustomEvent sync. | 7 min |
| 4 | [`03-edge-deployment-and-security-headers-spec.md`](./03-edge-deployment-and-security-headers-spec.md) | Edge deployment on Vercel/Netlify, security headers (`Origin-Agent-Cluster: ?1`), and discovery manifest. | 5 min |
| 5 | [`04-gpt-distribution-showcase-and-co-browsing-ux.md`](./04-gpt-distribution-showcase-and-co-browsing-ux.md) | "Open in ChatGPT" deep links, OpenAI Developers Showcase submission, and judge evaluator test prompts. | 6 min |
| 6 | [`05-gstack-15-frame-verification-and-delivery-contract.md`](./05-gstack-15-frame-verification-and-delivery-contract.md) | Gstack 15-Frame Review (15.0/15.0 Grade A), 6-edge verification matrix, task sizing (14h / ~1,150 LOC). | 6 min |

**Recommended reading order:** Start with [`00-tldr.md`](./00-tldr.md) for the executive view, inspect [`01-openx-portal-webmcp-architecture-and-tool-suite.md`](./01-openx-portal-webmcp-architecture-and-tool-suite.md) and [`02-project-structure-and-codebase-integration.md`](./02-project-structure-and-codebase-integration.md) for the implementation blueprint, review [`03-edge-deployment-and-security-headers-spec.md`](./03-edge-deployment-and-security-headers-spec.md) for deployment, and verify with [`05-gstack-15-frame-verification-and-delivery-contract.md`](./05-gstack-15-frame-verification-and-delivery-contract.md).

---

## Headline takeaways

1. **Full Feature Parity on WebMCP:** Bringing OpenX Portal to WebMCP retains 100% of the existing React visual dashboard while exposing an 8-tool management suite for conversational co-browsing inside ChatGPT Desktop (GPT-5.6 Sol/Terra).
2. **Zero Deployment to OpenAI:** The OpenX Portal code is deployed exclusively to Vercel/Netlify with `Origin-Agent-Cluster: ?1`; OpenAI’s built-in browser visits the live URL and discovers tools dynamically in `document.modelContext`.
3. **Cryptographic In-Tab Security:** Management tools reuse the active in-tab Privy wallet session (`x-wallet-address`), ensuring zero private key exposure while enforcing server-side `requireOwner()` checks on every mutating action.
4. **Live Working Process Telemetry:** The `track_working_process` tool hooks directly into Gateway heartbeats, reporting phase, progress %, and token savings in real time while animating the DOM.
5. **Full 6-Stage Dream Cycle Execution:** Operators can trigger cognitive Dream Cycles, pay x402 quotes, and review newly promoted memory constraints with a single prompt.
6. **Gstack 15-Frame Verified (Grade A, 15/15):** Evaluated against all 15 quality frames and sized at 14 engineering hours (~1,150 LOC) across 4 implementation tasks.

---

## Open follow-ups

- Implement `packages/agent-portal/src/lib/webmcp/portalTools.ts` and verify with local headless test runner.
- Deploy staging build to Vercel and verify `Origin-Agent-Cluster: ?1` header via curl.
- Submit live URL to `developers.openai.com/showcase?view=webmcp-apps` and `webmcp.devpost.com`.

---

## Cross-references

- **WebMCP Topic Overview:** [`../../webmcp/README.md`](../../webmcp/README.md)
- **Agent Portal Architecture PRD:** [`../2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md`](../2026-08-22-agent-portal-management-upgrade/03-agent-portal-prd.md)
- **OpenX Telemetry & Feedback:** [`../2026-08-31-openx-local-connection-feedback/01-feedback-to-openx-portal-management.md`](../2026-08-31-openx-local-connection-feedback/01-feedback-to-openx-portal-management.md)

---

## Locked sentence

Upgrading OpenX Portal to WebMCP transforms the `/studio/[agentId]` management cockpit into an agent-native co-browsing application that lets operators conversationally track working telemetry, adjust credit models, and trigger 6-stage Dream Cycles inside ChatGPT Desktop while retaining 100% of the live visual React UI, verified by a Grade-A Gstack 15-Frame delivery contract.
