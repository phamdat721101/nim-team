# Xaman repository analysis and contribution audit

**Date:** 2026-10-22 · **Topic:** [XRPL](../README.md) · **Method:** revision-pinned code review, local regression tests, gstack public GitHub inventory, nim harness.

## Takeaways

- SDK: two reproduced correctness bugs fixed in [draft PR #25](https://github.com/XRPL-Labs/XUMM-SDK/pull/25); 56/56 SDK tests, lint and TypeScript pass.
- App: deep-link destination tags can be lost; a fix in [draft PR #167](https://github.com/XRPL-Labs/Xaman-App/pull/167) preserves embedded tags, explicit zero, and absence. Related known issue: [#469](https://github.com/XRPL-Labs/Xaman-Issue-Tracker/issues/469). Full app suite: 802 tests and 60 snapshots pass; 7 tests skipped.
- Organization: 79 public repositories inventoried. Five implementation repositories received focused inspection; this is not a line-by-line audit of all 79 repositories or a mobile penetration test.
- No exploitable security vulnerability was established. Bridge-origin and WebSocket lifecycle concerns remain provisional leads.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Contribution priorities and current outcomes |
| [01-repository-map.md](01-repository-map.md) | Revisions, dependency map, coverage and security boundaries |
| [02-findings-and-verification.md](02-findings-and-verification.md) | Reproductions, fixes, limits, and test results |
| [03-handoff.md](03-handoff.md) | Changed state, PR links and remaining work |
| [04-org-inventory.json](04-org-inventory.json) | Public repository metadata from GitHub API |
| [05-verification.json](05-verification.json) | Test summaries and artifact hashes |
| [06-sdk-fix.patch](06-sdk-fix.patch) | Portable SDK fix and regression tests |
| [07-app-fix.patch](07-app-fix.patch) | Portable app fix and regression tests |
| [08-sdk-spec.md](08-sdk-spec.md) | AS-SCP compiled specification |

## Sources

[App](https://github.com/XRPL-Labs/Xaman-App), [SDK](https://github.com/XRPL-Labs/XUMM-SDK), [organization](https://github.com/XRPL-Labs), [responsible disclosure](https://github.com/XRPL-Labs/Xaman-Issue-Tracker/blob/a6ec1dd7fab403bcd3f7bb1c3324657f106fb41b/RESPONSIBLE-DISCLOSURE.md).

## Cross-references

- [XRPL contribution planning](../2026-07-04-xrpl-team-contribution-plan/README.md)
- [Recent documentation contribution analysis](../2026-10-18-markdoc-contribution-analysis/README.md)
- [Workspace nim memory harness](../../../_brain/nim-memory-harness.md)

## Open follow-ups

- Review maintainer feedback and CI on contribution PRs.
- Expand the inventory into scheduled repository-specific reviews; select the next target from the dependency map.
- Validate provisional security leads with realistic local host fixtures before escalating them as vulnerabilities.

**Locked sentence:** Two SDK bugs are reproduced and fixed; destination-tag handling has a tested app patch; broader security coverage remains explicitly bounded.
