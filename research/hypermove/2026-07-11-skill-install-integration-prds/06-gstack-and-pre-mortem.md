# 06 — Aggregate Gstack + pre-mortem

## Aggregate Gstack

Locked layered design (D1 hero + D5 foundation + D2/D3 fast-follow):

- **D1 copy-install-prompt: 44/45**
- **D5 public SKILL.md endpoint: 42/45**
- D2 npx CLI: 41/45 · D3 deep-links: 40/45
- **Aggregate: 43/45** — workspace 2nd-tier ship-ready.

Maxed frames: F3 only-X (only install wiring autoload + harnessed MCP together),
F10 convenience (one paste), F11 composability (reuses shipped SKILL.md +
hypermove.json + MCP endpoint), F12 contrarian-defensible (the install delivers the
guardrail). Weaker: F1 (install is upstream of paid calls, 2/3), F15 (harness
runtime semi-open, 2/3).

## Pre-mortem — Tigers / Paper Tigers / Elephants

### 🐯 Tigers (real risks · weighted)

| Tiger | Prob × Impact | Weighted | Mitigation |
|---|---|---|---|
| agentskill.sh (or ClawHub) adds a harness → erases our differentiator | 20% × MED | 0.60 | ship + list our SKILL.md there too; the harness is 6-12mo of shipped observability+sentinel+enforcer to replicate |
| Install prompt too long for small-context agents → partial installs | 25% × LOW-MED | 0.50 | ship the tightened per-host variant + the one-line "share link" variant; prompt fits a small window |
| Per-host skills-dir paths drift as agents update | 30% × LOW | 0.40 | paths live in a `HOST_HINTS` data table (one edit), not code; prompt also says "otherwise: your host's skills dir" |
| Agents skip step 4 confirm → silent install failures | 25% × LOW | 0.35 | last step forces a report; I4 telemetry surfaces file-placed vs first-call gap |
| Public `GET /api/skills` becomes a scrape/DoS target | 15% × LOW | 0.20 | read-only, cacheable, no metering needed; rate-limit at edge if abused |
| Cursor/VS Code deep-link encodings change | 20% × LOW | 0.25 | D3 is fast-follow not hero; encoders isolated; deep-link is additive to the working paste path |
| **Weighted total** | | **2.30 / 15** | well below 6/15 ship-it threshold |

### 🐘 Paper Tigers (feel scary, aren't)

- *"We need our own npm CLI before anyone can install."* No — the copy-paste prompt
  works in 20+ agents today with zero package published; the CLI (D2) is a
  fast-follow convenience.
- *"We must be in the Anthropic plugin marketplace to be legitimate."* No — the
  marketplace is Claude-Code-only reach; the universal prompt covers every host
  now. Marketplace is a Day-90 reach lever.
- *"One-click deep-links are the modern way; a text prompt is primitive."* Deep-links
  are host-specific (Cursor/VS Code only) and wire only the MCP tool, not the
  autoload; the prompt is more universal *and* two-mode.

### 🐘 Elephants (unspoken)

- **`npx hypermove` was advertised before it existed** — the shipped
  `skills.install` string points at a phantom CLI. I1 keeps that string but the
  *real* install path is now the `installPrompt`; I3 makes the CLI real and swaps
  the string. Until then, the CLI line is clearly secondary to the prompt.
- **The harness only runs if the agent calls `skill.<name>`** — if an agent installs
  only the SKILL.md file and improvises execution instead of calling the MCP tool,
  the harness is bypassed. Mitigation: the SKILL.md body explicitly instructs "call
  `skill.<name>`"; I4 telemetry measures the file-placed → first-call conversion so
  we see if agents are skipping the runtime.
- **Distribution is still the hard part** — a great install flow with zero traffic
  installs nothing. This session ships the *mechanism*; the `/tools` page + Substack
  + listing on agentskill.sh/ClawHub (Day-90) are the demand side, tracked
  separately.

## Ship-gate (Day-30)

Green if ≥3 of 5: ≥50 prompt copies · ≥25 file installs · ≥10 install-and-first-call
· ≥1 external agent completes it · zero P0 from the public routes. Below that →
sharpen the prompt / push distribution before building I2-I4 further.
