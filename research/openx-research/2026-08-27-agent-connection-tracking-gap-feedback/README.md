# Agent Connection/Tracking Gap Feedback

**Session:** 2026-08-27-agent-connection-tracking-gap-feedback  
**Topic:** openx-research  
**Scope:** Analyze OpenX Portal agent connection/tracking behavior and publish detailed gap feedback.

---

## Files

| File | Description |
|------|-------------|
| `00-tldr.md` | Executive summary of connection gaps |
| `01-gap-matrix.md` | Detailed gap matrix with evidence |
| `02-evidence-artifacts.md` | Code citations and trace references |

---

## Locked Sentence

The OpenX Portal/Gateway has working telemetry ingestion, agent registry, and Dream Cycle linking code paths, but autonomous local CLI agents cannot be tracked because: (1) no standardized PostToolUse telemetry hook exists in host environments, (2) the Gateway already supports auto-registration but the Portal UI's `syncLiveTelemetry()` merges dynamic agents with mocks rather than replacing them, and (3) Dream Cycle linking is server-verified but the HyperMove MCP token must be explicitly stored via a privileged admin endpoint before use.
