# 00 · TL;DR

**nim-skill harness delivers proven reliability** (90.3% trace pass, 806K tokens saved, zero uncontained crashes) **but the Liventy admin-tool timelog reveals a systemic "Component Isolation Illusion"** where individual UI components pass all tests while end-to-end user journeys are broken.

## Key numbers

| Metric | Value |
|---|---|
| Workspaces audited | 10 |
| Trace pass rate | 90.3% (241/267) |
| Tokens saved (logged) | 806,365 |
| Lessons codified | 26 (6 critical) |
| Admin-tool static→real gaps | 6 found |
| High-cost sessions (>30K) | 18 in 5 days |

## Three actions that move the needle

1. **Per-Page Journey Smoke Gates** in nim-enforcer → catches the #1 static-UI failure mode
2. **Cap cross-workspace analysis to 3 repos/session** → cuts 30K–65K token sessions by ~50%
3. **Global `nim-skill lessons sync`** → stops re-learning the same lesson across silos
