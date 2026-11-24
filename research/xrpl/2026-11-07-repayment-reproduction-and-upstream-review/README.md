# XRPL repayment reproduction and upstream review

2026-11-07 · follow-up to the contribution analysis; Docker excluded.

## Takeaways

The existing docs issue3612 is the correct contribution target. The updated patch and pinned upstream repayment capture instrumentation are prepared. Real-node fixtures remain unavailable without an isolated native node.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](00-tldr.md) | Results and incomplete execution steps |
| [01-upstream-review.md](01-upstream-review.md) | Existing issue and overlap correction |
| [02-native-reproduction.md](02-native-reproduction.md) | Native-node requirements, command and evidence contract |
| [03-submission-draft.md](03-submission-draft.md) | Issue-linked draft PR text |
| [04-changed-state-handoff.md](04-changed-state-handoff.md) | Only changed state |
| [05-loan-docs-issue3612.patch](05-loan-docs-issue3612.patch) | Updated16-field documentation patch |
| [06-upstream-capture-instrumentation.patch](06-upstream-capture-instrumentation.patch) | Local fixture capture instrumentation |
| [07-source-and-status-manifest.json](07-source-and-status-manifest.json) | Source hashes, pins and explicit unverified states |

## Cross-references

- [Original contribution analysis and synthetic contract](../2026-11-07-lending-contribution-pattern/README.md)
- [XRPL topic](../README.md)

**Locked sentence:** The contribution is scoped to an existing upstream issue; patch validation and capture preparation do not count as real-node repayment evidence.
