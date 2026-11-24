# How AI agents operate and verify UI apps

**Date:** 2026-10-31 · **Topic:** [Cross-product](../README.md) · **Method:** 18 primary-source pages, pinned local gstack source inspection, and a real browser experiment against a synthetic local app.

## Main answer

An agent operates a UI through a loop: observe the current interface, choose a grounded action, ask a browser or desktop driver to execute it, observe the changed state, and check a predefined outcome. The model supplies decisions; tools supply access to the application. Skills supply workflow instructions. An independent verification layer determines whether the intended result actually happened.

The gstack example is concrete: its browser skill instructs the coding agent to obtain snapshots, click/fill controls, compare changes, inspect errors, and collect screenshots. Its bundled driver maps accessibility-tree references to Playwright locators and controls Chromium. Its QA skills add exploration, triage, repair and re-test procedures. These layers improve evidence collection, but do not automatically establish application correctness.

## Takeaways

1. Browser agents can act through accessibility/DOM controls, screenshots and coordinates, or application-exposed tools. These are different observation and control surfaces.
2. The installed gstack build is version 1.84.1 at commit `71f6048e8ada25180e61438abc1d98cb151fe9a7`; its inspected source files match that commit. Current upstream is newer. Findings distinguish this local implementation from current public documentation.
3. In the local experiment, a defective button produced a new row and “Saved successfully” with no console error. Backend readback, database inspection and reload proved that no corresponding record was saved.
4. A screenshot proves a rendered state; a successful click proves a driver action. Neither proves the business outcome.
5. For your apps, use a small acceptance contract, semantic browser control, visual inspection, and a fresh read from the expected durable state. Capture task identity and evidence in nim-memory; keep new procedures provisional until approved.

## Files and recommended reading order

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Fast answer, tool choices and findings |
| [01-how-agents-operate-ui-apps.md](./01-how-agents-operate-ui-apps.md) | Observation, grounding, execution and verification loop |
| [02-tool-landscape-and-selection.md](./02-tool-landscape-and-selection.md) | gstack, Playwright MCP, browser-use, computer use, native automation and WebMCP |
| [03-gstack-code-and-skill-walkthrough.md](./03-gstack-code-and-skill-walkthrough.md) | Installed implementation, exact commands and enforced/advisory boundaries |
| [04-verification-and-live-experiment.md](./04-verification-and-live-experiment.md) | Experiment, screenshots, evidence strength and limitations |
| [05-practical-workflow-for-your-apps.md](./05-practical-workflow-for-your-apps.md) | Proposed workflow and concrete acceptance examples |
| [06-reusable-ui-research-prompt.md](./06-reusable-ui-research-prompt.md) | Draft task prompt for owner review |
| [07-quality-review-and-limitations.md](./07-quality-review-and-limitations.md) | Internal review, risks, unsupported claims and changed state |
| [08-source-ledger.md](./08-source-ledger.md) | Primary citations, retrieval metadata and reproducibility |

Start with 00, 03 and 04. Read 05 before adopting a workflow.

## Context, signals, impact and build

| State | Finding |
|---|---|
| Context | Prior working-performance audit found gaps between command success, memory storage and accepted outcomes |
| Signals | Official tools expose semantic browser actions, screenshot-driven computer use, and application-defined operations; real task evaluations use functional state checks |
| Impact | UI automation can exercise what users actually see, but needs outcome evidence and careful attribution |
| Build | Propose one acceptance-driven pilot using existing gstack and nim tools; no new autonomous-agent product or fleet rollout is justified by this research alone |

## Cross-references

- [Working-performance audit](../2026-10-31-connected-project-working-performance/README.md): motivation for stronger outcome evidence.
- [WebMCP research](../../webmcp/README.md): related application-tool surface; this session verifies current specification terminology independently.
- [Raw source archive](../../../_ingest/2026-10-31-ai-ui-agents/manifest.json): immutable fetched text and metadata.

**Locked sentence:** Let the agent act through a grounded UI tool, and accept completion only when evidence establishes the intended application state.
