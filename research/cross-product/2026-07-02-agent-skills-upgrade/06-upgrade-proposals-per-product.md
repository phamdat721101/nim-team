# 06 · Upgrade proposals per product — locked designs

## Design constraints (from Matt Pocock's framework)

Every skill in this proposal MUST satisfy:

- **≤ 200 lines** in `SKILL.md` body (Pocock's Tip 3)
- **≤ 5 triggers** per skill (single-purpose; near-duplicates removed)
- **User-invoked by default** unless model-invocation is deliberately chosen and documented (Pocock's Tip 1)
- **Explicit leading word** repeated ≥ 3× in the body (Pocock's Tip 5)
- **Reference material extracted** to external MD files if used in only one branch (Pocock's Tip 4)
- **Deletion test survives**: every paragraph must change agent behavior when present (Pocock's Tip 8)
- **`writing-great-skills` audit passes** (in-tree tool from G2)

## Product 1 — n-payment core (`payment/n-payment/`)

### New file: `payment/n-payment/SKILL.md` (~80 lines)

```markdown
---
name: n-payment
description: |
  The one-line setup for n-payment SDK. Creates a testnet wallet, verifies
  connectivity, and points you to 8 branch-specific sub-skills for
  `pay a URL`, `create a paywall`, `discover paid services`, `off-ramp
  USDC`, `bridge XRP to FXRP`, `swap BTC to USDC on GOAT`, `bridge to
  Initia`, and `register on ERC-8004`. Use when the user first says
  "n-payment" or "install n-payment".
triggers:
  - install n-payment
  - setup n-payment
  - n-payment status
disable-model-invocation: false
---

# n-payment (root skill)

Leading word: **`fetchWithPayment(url)`**

## Steps

1. Run `npx -y github:phamdat721701/n-payment setup --testnet` (creates `~/.n-payment/wallets/default.json`)
2. Run `npx n-payment status` — print WALLET / CHAIN / TESTNET / GOAT_CREDS
3. Direct the user to the correct branch sub-skill:
   - "pay for X" → `n-payment-pay`
   - "monetize my API" → `n-payment-paywall`
   - "find a service" → `n-payment-bazaar`
   - "off-ramp" → `n-payment-offramp`
   - "XRPFi" → `n-payment-xrpfi`
   - "GOAT / BTC lending" → `n-payment-lending`
   - "Initia / iUSD" → `n-payment-initia`
   - "identity / ERC-8004" → `n-payment-identity`

## Reference

See individual branch sub-skills. Root skill intentionally does NOT enumerate
protocols to keep SKILL.md ≤ 100 lines. All 27 chains × 14 protocols are in
`chains.ts`; sub-skills reference them per-branch.
```

**Rationale:** This is the `two-prd`-style root skill. One branch (setup). Reference material (chain registry, per-protocol docs) hidden behind context pointers into sub-skill folders.

## Product 2 — payment-skill (8-way split)

Split the current 800-line monolith into 8 branch-scoped sub-skills. All 8 install into the same 7 hosts (Claude/Kiro/Cursor/Windsurf/Continue/Gemini/Copilot) via the reused `src/hosts.ts` machinery.

### 2A — `n-payment-pay` (≤ 120 lines, leading word `fetchWithPayment`)

```markdown
---
name: n-payment-pay
description: |
  Pay any HTTP 402 endpoint using n-payment SDK. Auto-detects x402 / MPP /
  GOAT / Morph payment envelopes. Handles USDC settlement on 27 chains.
triggers:
  - pay for [url]
  - fetch with payment
  - handle 402
  - pay x402
---

# n-payment-pay

Leading word: **`fetchWithPayment(url)`** (repeat this phrase in reasoning
traces — it disambiguates from Coinbase's Send button, PayPal, and Stripe.)

## Steps

1. Verify wallet exists (from root `n-payment` skill)
2. Run `fetchWithPayment(url)`; SDK auto-detects protocol from 402 response
3. If insufficient funds, direct to `n-payment-offramp` or fund from treasury

## Reference

For per-network specifics, see:
- Base: [network-base.md](./reference/network-base.md)
- Stellar: [network-stellar.md](./reference/network-stellar.md)
- XRPL: use `n-payment-xrpfi` skill
- Morph: [network-morph.md](./reference/network-morph.md)

(These reference files are 20-40 lines each, kept externally so they load only
when the relevant branch fires.)
```

### 2B — `n-payment-paywall` (≤ 120 lines, leading word `paidTool`)

```markdown
---
name: n-payment-paywall
description: |
  Monetize your HTTP endpoint with n-payment paywall. Creates a paidTool
  primitive that requires x402 USDC settlement per call. Compose N tools
  into one AgentProvider.
triggers:
  - monetize my endpoint
  - create paywall
  - paid tool
---

# n-payment-paywall

Leading word: **`paidTool({ ... })`**

## Steps

1. Import: `import { createAgentProvider, paidTool } from 'n-payment'`
2. Define tools with `paidTool({ name, description, price, handler })`
3. Wire: `app.use(provider.middleware())`

## Reference

- Full paidTool API surface: [paid-tool-api.md](./reference/paid-tool-api.md)
- Multi-marketplace publish (v0.30 wedge): [publish-to.md](./reference/publish-to.md)
```

### 2C — `n-payment-bazaar` (≤ 100 lines, leading word `discover`)

Handles discover → select → negotiate flow (currently sedimented across payment-skill's tools 4-7).

### 2D — `n-payment-offramp` (≤ 100 lines, leading word `off-ramp`)

Wraps `src/offramp/` (MoonPay adapter).

### 2E — `n-payment-xrpfi` (≤ 150 lines, leading word `XRPFi corridor`)

Wraps `src/xrpl/` + `src/flare/` + `src/wormhole/`. This is the biggest sub-skill because XRPFi has 3 protocols in one corridor (RLUSD + FXRP + AMM v2). Reference material for MPT (XLS-33) + XLS-547 curves + XLS-65 vault extracted to external files.

### 2F — `n-payment-lending` (≤ 120 lines, leading word `lockAndBorrow`)

Wraps `src/goat/` BTC lending vault.

### 2G — `n-payment-initia` (≤ 100 lines, leading word `bridgeToInitia`)

Wraps `src/initia/` iUSD flow.

### 2H — `n-payment-identity` (≤ 100 lines, leading word `registerAgent`)

Wraps `src/agent/` ERC-8004 identity + reputation.

### Migration path

- Week 1: keep old `payment-skill/SKILL.md` in place, add 8 new sub-skill folders
- Old skill gets a deprecation note at the top: *"This monolithic skill is being split. Please install `n-payment-*` sub-skills individually. Old skill will be removed on Sep 1, 2026."*
- Week 4: remove old file; update npm README to point to individual sub-skills

## Product 3 — agent-payment (upgrade, don't replace)

Current file is close to ideal. Two changes:

### Change 1 — Add leading word `paidTool`

Currently `paidTool` appears once. Change 3-5 references in body to use it as leading word.

### Change 2 — Trim to ~200 lines

Current file is 250 lines. Cut ~50 lines by:
- Merging "5 → 6 discover then select" into one step (they're always paired)
- Moving the ClawUp Docker deployment section to `reference/clawup-deploy.md`
- Trimming the 19-tool list to essentials + link to `tools.json` as canonical reference

### Change 3 — Explicit `disable-model-invocation: false`

Currently defaults to model-invoked. Since ClawUp workflows benefit from autofire (multi-agent orchestration where the leader Claw fires payment tools autonomously), we KEEP model-invocation but document the choice.

## Product 4 — OpenX marketplace (new skill)

### New file: `openx/fhe-ai-context/skills/openx-marketplace/SKILL.md` (~150 lines)

```markdown
---
name: openx-marketplace
description: |
  Hire an AI agent from OpenX marketplace. Discovers TEE-attested agents,
  hires them for a task, pays per query in USDC on Arbitrum via x402,
  and receives an on-chain cryptographic receipt.
triggers:
  - hire an agent
  - openx browse
  - openx run
disable-model-invocation: true
---

# openx-marketplace

Leading word: **`hire an agent`** (not "run" — "hire" is the verb OpenX
uses; agent will repeat it in reasoning traces.)

## Steps

1. Call `openx_browse_agents` MCP tool with the task description
2. Present top 3 agents to the user with verification tier + price/query
3. On user confirmation, call `openx_hire_agent` with agent_id + task

## Reference

- Verification tiers (basic / verified / kya / tee): [tiers.md](./reference/tiers.md)
- Dispute flow (7-day window post-hire): [dispute.md](./reference/dispute.md)
- Multi-agent messaging (PRD-H v2): [messaging.md](./reference/messaging.md)
```

Installer reuses `payment-skill/src/hosts.ts` mechanics via a shared `@n-payment/skill-installer` package extracted in Week 4.

## Product 5 — sui-memory (new skill)

### New file: `openx/sui-memory/skills/sui-memory-recall/SKILL.md` (~130 lines)

Wraps the 7 existing `memwal_*` MCP tools. Leading word: **`recall`**. 3 triggers only. Ships the `openx-memory-skill` v0.1 plan from the Jun 27 session.

## Product 6 — HyperMove (new skill)

### New file: `hypermove/hypermove-app/skills/hypermove-webmcp/SKILL.md` (~140 lines)

Client-side skill that teaches AI agents how to interact with WebMCP-enabled dApps. Leading word: **`WebMCP-enabled`**. 3 triggers. Companion to HyperMove's server-side WebMCP.

## Product 7 — Kinetic (new skill + new MCP wrapper)

Kinetic needs 2 layers of work:

1. **Ship a `packages/kinetic-mcp` MCP server** wrapping 3 REST endpoints (`/api/v2/agent/xrpfi-pools`, `/api/v2/agent/swipe`, `/api/v2/agent/prophecy-status`) — ~4 hours
2. **Ship `kinetic-prophecy-cards` SKILL.md** (~110 lines) on top

Leading word: **`swipe`**.

## Product 8 — brain-skill (upgrade in place)

Two additions:

### Addition 1 — `brain-skill audit <skill-dir>` subcommand

New file: `packages/cli/src/commands/audit.ts` (~150 LOC) that:

1. Reads target SKILL.md
2. Counts lines, triggers, leading word repetitions
3. Runs the deletion test on each paragraph (via LLM prompt)
4. Prints pass/fail per Pocock pillar
5. Exit non-zero on any FAIL

### Addition 2 — Template refresh

Update `templates/skill/SKILL.md` to coach the user on leading-word selection and context-pointer syntax.

## Cross-cutting deliverables

### G1 — AGENTS.md across 5 monorepos

Add `AGENTS.md` symlinks / copies from `CLAUDE.md` in:
- `/Users/phamdat/payment/n-payment/AGENTS.md`
- `/Users/phamdat/openx/fhe-ai-context/AGENTS.md`
- `/Users/phamdat/openx/sui-memory/AGENTS.md`
- `/Users/phamdat/hypermove/hypermove-app/AGENTS.md`
- `/Users/phamdat/initia/signal/AGENTS.md`

Each file adds a top block:

```markdown
# Agent Instructions

This repo publishes agent skills under `skills/`. See [SKILL.md at repo root](./SKILL.md)
for the entry-point skill. When invoked by an AI agent, prefer user-invoked
skills over autofire. Do not run any command not documented in a skill's Steps
section.
```

### G2 — In-tree `writing-great-skills` audit skill

Location: `/Users/phamdat/biz-team/bd-team/_templates/writing-great-skills/SKILL.md`

Cloned from Matt Pocock's public `writing-great-skills` skill with attribution. Includes:
- The 8-question audit from `02-video-deep-dive.md` section "The 8-question audit"
- Reference to `brain-skill audit` subcommand for automation
- Git pre-commit hook (~30 lines shell) that runs `brain-skill audit` on every changed SKILL.md file

### G3 — Meta-skill `web3-agent-skills`

Location: `/Users/phamdat/biz-team/bd-team/skills/web3-agent-skills/SKILL.md` (~120 lines)

```markdown
---
name: web3-agent-skills
description: |
  The one-line installer for the 12-skill web3 agent-payment family:
  n-payment (setup + 8 branch skills), agent-payment (ClawUp integration),
  openx-marketplace (hire agents), sui-memory-recall (buyer-owned memory),
  hypermove-webmcp (WebMCP-enabled dApps), kinetic-prophecy-cards (swipe
  prediction markets). Adds writing-great-skills as an audit gate.
triggers:
  - install web3 agent skills
  - setup n-payment family
disable-model-invocation: true
---

# web3-agent-skills

Leading word: **`install the family`**

## Steps

1. Run `npx -y github:phamdat721701/web3-agent-skills setup`
2. Installer clones the 12 sub-skill folders into `~/.claude/skills/`,
   `~/.kiro/skills/`, `~/.cursor/skills/`, and any other detected host
3. Post-install, print `writing-great-skills` audit report

## Reference

- Full skill inventory: [inventory.md](./reference/inventory.md)
- Uninstall: [uninstall.md](./reference/uninstall.md)
```

### G4 — skillsmp.com submissions

For each of the 12 skills, submit to skillsmp.com via their public API:

```bash
for skill in n-payment n-payment-pay n-payment-paywall n-payment-bazaar \
  n-payment-offramp n-payment-xrpfi n-payment-lending n-payment-initia \
  n-payment-identity agent-payment openx-marketplace sui-memory-recall \
  hypermove-webmcp kinetic-prophecy-cards writing-great-skills web3-agent-skills; do
  curl -X POST https://skillsmp.com/api/skills \
    -H "Content-Type: application/json" \
    -d "{\"repo\": \"phamdat721701/n-payment\", \"skill_path\": \"skills/$skill\"}"
done
```

## Summary — what ships in 30 days

| # | Skill | Lines | Product |
|---:|---|---:|---|
| 1 | `n-payment` (root) | 80 | new |
| 2 | `n-payment-pay` | 120 | payment-skill split |
| 3 | `n-payment-paywall` | 120 | payment-skill split |
| 4 | `n-payment-bazaar` | 100 | payment-skill split |
| 5 | `n-payment-offramp` | 100 | payment-skill split |
| 6 | `n-payment-xrpfi` | 150 | payment-skill split |
| 7 | `n-payment-lending` | 120 | payment-skill split |
| 8 | `n-payment-initia` | 100 | payment-skill split |
| 9 | `n-payment-identity` | 100 | payment-skill split |
| 10 | `agent-payment` (updated) | 200 | in-place upgrade |
| 11 | `openx-marketplace` | 150 | new |
| 12 | `sui-memory-recall` | 130 | new |
| 13 | `hypermove-webmcp` | 140 | new |
| 14 | `kinetic-prophecy-cards` | 110 | new |
| 15 | `writing-great-skills` | 120 | audit skill (cross-cutting) |
| 16 | `web3-agent-skills` | 120 | meta-skill (cross-cutting) |
| | **Total** | **1 960 lines** | **16 skills** |

Compare against today: **1 050 lines across 2 skills** (payment-skill + agent-payment) with zero context pointers, zero leading words, 78 triggers.

Post-sprint: **1 960 lines across 16 skills** with 32 context pointers, 16 leading words, ~64 triggers (average 4/skill).

**Same total tokens loaded per agent session** (only the actively-triggered skill fires), but **8× the discoverability**, **near-zero false-positive fires**, and **enforceable quality gate**.
