# Lessons, Memory Layer and Upgrade Commitments — 2026-10-28

Lessons extracted from the Prompt v4 teardown and committed to durable memory (`.nim-memory`):

1. **PROMPT_V4_STATIC_BIAS**: Prompt v4's reliance on one-shot snapshots at rest made `NO_TRADE` the inevitable outcome. AMM pools at rest are in equilibrium. An edge exists only as an event-driven back-run against an exogenous trigger swap $\ge S_{\min}$.
2. **VERIFIED_DEFAULTS_PREVENT_INPUT_BLOCKS**: Requiring operators to manually specify risk profile refs, borrow assets, and lender addresses in chat prompts caused repeated `INPUT_BLOCKED` halts. Verified environment defaults must be embedded in the prompt.
3. **FORCE_TRADE_DIRECTIVE_TRANSLATION**: Flatly refusing "force trade" directives halts autonomous execution. Translating the directive to `min_profit = max(1 wei, fee + gas)` respects user intent while strictly preserving atomic loan repayment solvency.
4. **CLOSED_FORM_SIZING_SUPERSEDES_GRIDS**: Iterative heuristic grid sweeps in solver loops waste API calls and hit evaluation budgets. Closed-form analytical sizing $S^*(T)$ provides deterministic, single-step optimal capital allocation.
