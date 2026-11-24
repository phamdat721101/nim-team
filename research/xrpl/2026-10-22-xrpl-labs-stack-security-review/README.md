# XRPL Labs technology stack and security review

**Date:** 2026-10-22 · **Topic:** [XRPL](../README.md) · **Method:** all-repository source census; Gstack `/cso` current-source review; independent local verification; nim strict harness and cited memory.

## Takeaways

- All 79 public repositories received a pinned-commit root-tree census. 131 root source files were acquired. Focused current-tree scanning covered 18 checked-out repositories including the issue-policy repository; security tracing concentrated on wallet, DeFi, signing, OAuth and webhook boundaries.
- Xaman is React Native/TypeScript with native iOS/Android crypto and secure storage; DeFi xApps use Vue 3 plus XRPL clients; authentication/platform components include Node/Express, JWT/PKCE, MySQL and Redis. The Developer Console uses Vue 2/Auth0.
- Independent tests confirm two OAuth source issues. A webhook validator bypass is also reproduced locally; its externally exploitable deployment path remains unverified. No private-key theft, unauthorized ledger signing or production compromise was demonstrated.
- The app dependency audit reports 72 affected package entries, including seven critical entries. These are dependency findings requiring reachability work, not seven proven wallet exploits.
- Detailed security findings and synthetic verification evidence are local-only under `.nim/xrpl-labs-security-review/`. No application code was changed and no security report was sent externally.

## Files

| File | Contents |
|---|---|
| [00-tldr.md](00-tldr.md) | Outcome and risk priorities |
| [01-current-tech-stack.md](01-current-tech-stack.md) | Runtime stack, versions, architecture and data classes |
| [02-security-review-summary.md](02-security-review-summary.md) | Assessment, verification limits and proposed remediation |
| [03-all-repository-census.md](03-all-repository-census.md) | Human-readable map of all 79 repositories |
| [04-repository-census.json](04-repository-census.json) | Pinned revisions, source hashes and manifest declarations |
| [05-handoff.md](05-handoff.md) | Changed state and pending follow-up |

## Cross-references

- [Prior Xaman contribution audit](../2026-10-22-xaman-contribution-audit/README.md): two earlier draft PRs; this review adds security assessment and does not modify those PRs.
- [Local security report](../../../.nim/xrpl-labs-security-review/security-report.md): detailed source citations and conditional threat scenarios; gitignored.
- [Workspace harness](../../../_brain/nim-memory-harness.md).

## Open follow-ups

- Owner/maintainer review of the local findings and deployment assumptions before any disclosure or remediation rollout.
- Reachability assessment for flagged dependencies, deeper native/device review, and review of private platform services unavailable here.
- Approval of any proposed reusable procedure remains separate; no procedure or rule was activated.

**Locked sentence:** The public source shows confirmed OAuth boundary defects and a locally reproduced webhook validation defect, while production exploitability and wallet-key compromise remain unproven.
