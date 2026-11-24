# Quality review and limitations

## Distinguish the two gstack names in this workspace

This repository's `.agents/skills/gstack-review/SKILL.md` is an internal 15-frame business/investment rubric with a Capital Flows/PURR lineage. It is distinct from the upstream `garrytan/gstack` browser implementation, `/review` and `/qa` workflows inspected here. Its scoring cannot establish UI correctness, and its “burden of proof inverted” frame must never replace a technical acceptance test.

The research workflow requested that internal review. The table below applies it only to the proposed pilot as a business proposition; it is not a browser benchmark or product endorsement.

| Frame | Score | Evidence-based assessment |
|---|---:|---|
| F1 Cash flow | 1 | Possible engineering savings; no measured revenue or ROI |
| F2 Convergence | 2 | Semantic browser tools, computer use, app tools and execution-based evaluation coexist; no market timing thesis established |
| F3 Unique composition | 0 | These patterns are widely available |
| F4 Adoption | 0 | No three external adopters of this proposed workflow verified |
| F5 Anti-establishment | N/A | Internal engineering workflow |
| F6 Feedback loop | 2 | Outcome-linked episodes could improve future action selection; prevention effect unmeasured |
| F7 Burden of proof | 0 | Technical correctness requires positive evidence |
| F8 Optionality | 2 | QA, operational workflows and regression generation are plausible paths |
| F9 Structural forcing | 0 | No verified forcing mechanism |
| F10 Convenience | 1 | Existing tools reduce setup effort; no measured 10x improvement |
| F11 Composability | 3 | Browser driver, deterministic verifier and nim-memory can be composed |
| F12 Defensibility | 0 | No established moat |
| F13 Low float | N/A | No token product |
| F14 Distribution | 0 | No distribution program evaluated |
| F15 Open source | 3 | Core inspected gstack/Playwright/browser-use implementations are publicly available |

Total: **14/39 across 13 applicable frames**. This does not justify launching a new business or a broad rollout. The recommendation is a small acceptance-driven pilot inside existing projects, with measured outcomes before expansion. Revenue/pipeline contribution remains unestimated.

## Pre-mortem for the proposed pilot

Probabilities are not estimated from the corpus. The following are qualitative risks and mitigations, rather than fabricated probability-weighted scores.

| Real risk | Consequence | Proposed mitigation |
|---|---|---|
| Optimistic UI mistaken for success | False completion | Durable readback and re-open assertion |
| Wrong actor or environment | Data corruption or misleading evidence | Pin origin/account/workspace and require authorization for effects |
| Refs or coordinates become stale | Wrong target/action | Refresh observation after relevant state changes |
| Retry after ambiguous write | Duplicate operation | Read current state or use an idempotency contract |
| Shared diagnostics misattributed | Wrong diagnosis | Isolate owned tabs and establish a clean/time-scoped baseline |

Concerns that do not by themselves defeat the pilot: headless browsers still render real apps; MCP is not mandatory when an authorized CLI suffices; a vision model is not mandatory for semantic browser tasks; screenshots do not need to replace structured assertions; every workflow does not need a new agent framework.

Systemic open issues: owner availability for privileged actions, representative test data, maintenance of locators/contracts, model/tool-version drift, and privacy of retained screenshots/traces. Proposed mitigations are a test-account boundary, small reviewed fixtures, versioned evidence, minimal artifacts and explicit owner decisions before procedural adoption.

## Research limitations

- Eighteen primary-source pages were retrieved; some are separate views of the same project. This is not eighteen independent experimental validations.
- gstack source findings are pinned to the installed 1.84.1 checkout. Current upstream is newer; no automatic update was performed.
- The browser experiment is synthetic and narrow, not a head-to-head agent benchmark or a production acceptance run.
- No native desktop, Android, iOS, authenticated customer app, real transaction or external-account mutation was tested.
- No provider usage telemetry was available, so cost advantages and cache savings are not claimed.
- WebMCP's draft API and implementation support are evolving; the fetched specification is evidence of its defined contract, not universal browser availability.
- Old benchmark statistics were not interpreted as current model capability.

## Actual interventions and changed state

The required Chromium revision was absent and was installed after host approval. A sandboxed source collector reported a busy daemon despite healthy direct browser access; running the approved collector with the correct loopback permissions resolved it. Source acquisition remained read-only.

The lab revealed shared diagnostic-buffer attribution and misleading UI-only success. It also exposed snapshot-renumbering/diff-noise when representation flags change. These observations support provisional lessons; no new shared operating rule or approved procedure was activated.

Added this report, immutable source snapshots, the synthetic lab, browser evidence and screenshots. Updated the cross-product session index and rebuilt the offline dashboard. The local lab uses only Python's standard library; no production runtime dependencies or existing application behavior were changed. The lab's stored record is test data only.
