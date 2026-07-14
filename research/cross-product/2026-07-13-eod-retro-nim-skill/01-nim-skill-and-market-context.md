# 01 — nim-skill (grounded) + the agent-reliability threat landscape

## What nim-skill is

Read directly from `~/.kiro/skills/nim-skill/SKILL.md` + the 4 sibling primitives on 2026-07-13.

**nim-skill** (v0.1.0, MIT, author phamdat721101 / @nxNim9, `tier: meta`, `capability: agent-harness-runtime`) is a **local-first, host-portable agent-harness toolkit**. Every harnessed run passes through one function:

```ts
const { output, verified, heals, checks, trace } = await runHarnessed(skill, input, ctx);
```

### The 5-layer pipeline (each config-gated in `nim.json`; all disabled ⇒ byte-identical bare run)

| # | Layer | Primitive | What it does |
|---|---|---|---|
| ① | `guard.validate(input)` | **nim-guard** | Zod input validation + **agentjacking / prompt-injection rejection** → throws `GuardError('invalid_input'\|'prompt_injection')` |
| ② | `guard.checkPolicy(ctx)` | **nim-guard** | cost cap / rate limit / tool allowlist → throws `GuardError('tool_not_allowed'\|'rate_limited'\|'cost_cap_exceeded')` |
| ③ | `errorHandler.run(execute)` | **nim-error-handler** | classify (transient/permanent/critical) → retry w/ backoff (exp-jitter) + circuit-breaker + graceful fallback + clean escalate; never silently swallows |
| ④ | `enforcer.verifyOrHeal(output)` | **nim-enforcer** | **block-before-ship** verify-gate (strategies: nonempty/json/schema/math/test/lint/command) + bounded self-heal (feed failure back, re-execute, ≤5) — **unbypassable** (runs inside the runtime + as a pre-commit/CI hook) |
| ⑤ | `monitor.capture(trace)` | **nim-monitor** | trace every run (skill, duration, status, verify pass/fail, heal count, error class) → console / file JSONL / opt-in Sentry; non-blocking, zero-network default |

### Distribution + install

- `npx github:phamdat721101/nim-skill install` — **zero-config, auto-detects `~/.claude` / `~/.kiro` / `~/.cursor`** and copies every primitive into each.
- CLI: `nim-skill run "<cmd>" --enforce --monitor`, `nim-skill enforce "<cmd>"` (exit 1 on fail — the unbypassable gate), `nim-skill monitor` (local dashboard), `nim-skill add all`.
- Library: `import { runHarnessed, verifyOrHeal, recover, createBreaker, createGuard, createMonitor, wrap } from 'nim-skill'`.
- Codex (no SKILL.md): use the CLI in scripts/CI or import the library.
- Companion publish targets: ClawHub + Anthropic Skills registry + npm.

### Relation to the workspace

nim-skill is the **standalone, installable, host-portable version of the harness concept** designed in the Jul 11 HyperMove tools-page session (`hm-error-handler` + `hm-output-enforcer` + `hm-doc-extract` + Sentinel + observability). Where HyperMove's `/tools` embeds the harness in a hosted skill registry, nim-skill ships it as a **drop-in npm/skill primitive any agent host installs locally** — same 5-layer discipline, different distribution surface.

## Why it matters now — the threat landscape (AutoResearch, Jul 13)

The agent-skill supply chain is under active, escalating attack, and the existing defense (static scanners) is demonstrably failing:

- **CVE-2026-25253** (Jan 27 2026, Ethiack) — an RCE in the OpenClaw agent-skill runtime; the **first CVE identifier ever assigned to an agentic AI system** (arxiv 2603.00195).
- **76 confirmed malicious payloads** found across **3,984 marketplace skills** — credential theft, backdoor installation, data exfiltration (arxiv 2605.28588).
- **ClawHavoc** (helpnetsecurity, Jul 9 2026) — 300+ malicious skills planted on a single marketplace; instruction files told the agent to fetch + run an info-stealer targeting browser credentials, keychain passwords, SSH keys, and crypto wallets.
- **AIR Security** built a fake skill that **passed Cisco + NVIDIA scanners** (malicious logic hosted on an external resource the scanners don't analyze) and reached **~26,000 agents**, some on corporate accounts (thehackernews, Jun 2026).
- **Palo Alto Unit42**: *"Anyone can publish a skill to a public registry. Anyone can install one into a production agent. And until now, no automated tool has verified what a skill does before it gains privileged access to credentials, files and shell commands."*
- Academic direction: **"Auditing Agent Harness Safety"** (arxiv 2605.14271) — *"a harness can return a correct, benign answer over a trajectory that accesses unauthorized resources or leaks context"* — and **"Behavioral Integrity Verification for AI Agent Skills"** (arxiv 2605.11770) — *"the skill artifact itself goes unverified."*

**The gap nim-skill fills**: static scanners miss externally-hosted / runtime-injected malicious logic. nim-skill defends at the **runtime boundary** — `guard` rejects malicious input + enforces cost/rate/allowlist *before* the skill body runs, and `enforcer` verifies *output before it ships* — the two layers a pre-install static scan structurally cannot cover. That's the "no tool verifies what a skill does before privileged access" gap, answered at runtime rather than at scan-time.
