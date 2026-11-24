# Unified EVM and non-EVM finance account investigation

Date: 2026-11-09. Topic: cross-product. Status: completed research; proposed product and procedures remain unapproved. No product implementation or deployment performed. Scope upgraded on owner request to XRPL, Arbitrum One, Base and Robinhood Chain; this supersedes the initial Base/Solana priority.

Takeaways: one OpenX Finance account can unify user experience while retaining native execution; XRPL, Arbitrum, Base and Robinhood are now the owner-selected target networks; debt decisions provide a narrower testable job than a general AI money superapp; flashloans and prediction execution are progressive capabilities rather than mandatory onboarding steps.

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Recommendation, scope and evidence limits |
| [01-source-code-context.md](01-source-code-context.md) | Existing code, reuse and real gaps |
| [02-ecosystem-and-competition.md](02-ecosystem-and-competition.md) | Provider matrix, alternatives and competitors |
| [03-user-journey-and-onboarding.md](03-user-journey-and-onboarding.md) | First session, permissions and success metrics |
| [04-architecture-and-capabilities.md](04-architecture-and-capabilities.md) | Native adapters, MCP, flash and prediction boundaries |
| [05-mvp-and-validation.md](05-mvp-and-validation.md) | Pilot stages, acceptance cases and unit economics |
| [06-quality-risks-and-decision.md](06-quality-risks-and-decision.md) | 15-frame review and scoped decision |
| [07-sources-and-search-performance.md](07-sources-and-search-performance.md) | Source ledger, failures and acquisition measurements |
| [08-research-follow-up-prompt.md](08-research-follow-up-prompt.md) | Proposed future research prompt, inactive |
| [09-four-network-support-contract.md](09-four-network-support-contract.md) | XRPL/Arbitrum/Base/Robinhood operation matrix and rollout |
| [10-mcp-and-flashloan-skill-upgrade-plan.md](10-mcp-and-flashloan-skill-upgrade-plan.md) | Existing service/skill seams, proposed Finance lane and staged implementation |

Cross-references: [topic index](../README.md), [prior headless lending thesis](../2026-10-31-headless-agentic-lending-vercel-growth-playbook/README.md), [current daily draft](../../../.nim/research-2026-11-09/proposal/README.md), [AST-verified proposed specification](../../../.nim/specs/SPEC-2026-11092.md). Raw acquisition, validation, cache and knowledge artifacts are local under `.nim/unified-finance-2026-11-09/`; these private working artifacts are not portable research dependencies.

Locked sentence: Build one account across XRPL, Arbitrum, Base and Robinhood; treat each native action, flash route, prediction venue and authority grant as a separately verified capability.

Upgrade evidence and compiled dependency contract: [SPEC-2026-11094](../../../.nim/specs/SPEC-2026-11094.md). Earlier source and verification artifacts remain historical evidence for the initial version. Current upgrade verification lives under `.nim/unified-finance-four-networks-2026-11-09/`.
