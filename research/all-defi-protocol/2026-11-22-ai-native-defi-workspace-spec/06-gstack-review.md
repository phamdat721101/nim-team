# 06 — Gstack review (15 frames + pre-mortem) of files 02–05

Scored per [`.claude/skills/gstack-review/SKILL.md`](../../../.claude/skills/gstack-review/SKILL.md). Rule §8 applies: when unsure, score lower. F13 is N/A (no token), so the maximum is 42.

## 15 frames: today vs. after M0–M5

| Frame | Today | After spec | Reasoning |
|---|---|---|---|
| F1 Cash flow | 0 | 1 | Today the engine books fake profit (01-C7) and the measured non-quoter lane earns about $0.5/day (01-B1). After the build, cash is *measurable* (receipt ledger), but the only scalable lane (RFQ quoter) depends on Uniswap's vetting. No named paying segment. |
| F2 Convergence | 1 | 2 | Four signals line up: XLS-56 and XLS-75 enabled (verified 2026-11-22), FXRP direct minting, the UniswapX quoter program, and 7702 already deployed. XLS-65/66 are still off, so not 3. |
| F3 Only-X | 1 | 1 | XRPL-native plus EVM 7702 plus FXRP in one critic-gated loop is rare, but nothing is proven live. |
| F4 Leader | 0 | 0 | No external adopters. |
| F5 Authenticity | 1 | 2 | Non-custodial, works in VN and non-US regions, no CEX dependency. |
| F6 Reflexive loop | 1 | 2 | The dreamer turns traces into replay-tested proposals (05). It reaches 3 only after measured improvements land. |
| F7 Burden inverted | 0 | 1 | Every verdict carries a reason code and a receipt. Still unproven at scale. |
| F8 Tail optionality | 1 | 2 | Named paths: list `analyze_intent` as an OpenX agent, sell it as a HyperMove x402 paid endpoint, act as the n-payment rail's treasury allocator. |
| F9 Structural forcing | 1 | 1 | The shift from intents to solvers is real, but nothing compels adoption. |
| F10 Convenience | 0 | 1 | A `.mcpb` with 4-step onboarding is the target. Today setup takes hours of scripts. |
| F11 Composability | 2 | 3 | Morpho, Uniswap v4, UniswapX, XRPL AMM/Batch, and Flare FAssets. |
| F12 Contrarian | 1 | 2 | Demotes the crowded fallback-hunting lane on evidence and puts the gate before the agent. |
| F13 Low-float | N/A | N/A | — |
| F14 Rebalancing | 0 | 0 | No distribution channel. |
| F15 OSS | 1 | 1 | nim-skill is MIT. The workspace itself is private. |
| **Total** | **10/42** | **19/42** | **Δ +9** clears the "≥ 5 lift" rule for upgrades. The absolute **19/42 is below 36**, so the rule requires **descoping**. |

## Verdict → descoping (folded into 02, 05 and 08)
1. **Green-light only M0 (safety and truth) and M1 (deterministic core at `LEVEL_1_DRAFT`).** They fix live hazards and make cash measurable whatever the upside.
2. **M2–M5 are each gated on evidence from the milestone before.** M2 starts only if M1's 72 h shadow shows `simMatchBps ≥ 9,950` and at least one lane with positive *replayed* net. The quoter application needs owner `approved`.
3. **Path to ≥ 36:**
   - F1 → 3 needs quoter approval plus 30 days of positive `LEDGER`.
   - F4 and F14 → 2 need OpenX listing (Core filter) and 3 pilot sub-wallets.
   - F10 → 3 needs the `.mcpb`.

## Pre-mortem

### 5 Tigers (probability × impact)
| # | Failure mode | P | I | Score | Mitigation (where) |
|---|---|---|---|---|---|
| T1 | Someone exploits the live 7702 replay or session takeover before M0 ships (01-C1–C3, C6) | 15% | 3 | 0.45 | **Do first:** revoke the live session key and check whether `FlashJITRelayer7702` is delegated anywhere (08 M0-T0) |
| T2 | The quoter application is rejected or slow, so there is no scalable revenue lane | 50% | 3 | 1.50 | M2 gate. The workspace still pays for itself through the yield lanes plus correct accounting. |
| T3 | Approval fatigue: the owner rubber-stamps proposals, which is unsafe learning | 40% | 2 | 0.80 | Cap of 5 proposals per day, ranked by replay delta. Parameter clamps. Auto-revert proposal after 3 days (05). |
| T4 | The Mac sleeps or RPC 403/429 errors gut the 72 h shadow evidence | 60% | 2 | 1.20 | M1 adds a `caffeinate`/launchd host-awake guard and a trace gap detector. Memory notes: sentinel host sleep, free RPC limits. |
| T5 | Three-chain scope stalls M0/M1 | 50% | 2 | 1.00 | EVM first. XRPL and Flare stay in M4 behind gates. |
| | **Aggregate** | | | **4.95/15** | 3–6 means ship with the named mitigations above. |

### 5 Paper Tigers
1. **"No revm."** `eth_call` with `stateOverride` meets the S4 budget. revm stays an option behind the same interface.
2. **"50 golden evals are expensive."** They are pure-function fixtures that run in milliseconds. No live end-to-end run is needed.
3. **"XLS-65/66 aren't live."** They are adapters behind an amendment gate, and nothing depends on them.
4. **"MCP packaging is hard."** It is M3 and not on the safety path.
5. **"LLM cost."** The LLM is used only for proposal prose and briefings, capped at $5/day, with no hot path.

### 5 Elephants
1. **The owner is a single point of failure for approvals.** Mitigation: L1/L2 is safe by default, and the breaker demotes automatically.
2. **The profit may not exist at our scale.** November data shows this. Mitigation: the spec optimizes for *truthful measurement first*, and each milestone is gated on evidence.
3. **The workspace's own logs overclaim**, for example "zero loss" entries and fake profit. Mitigation: INV-03. Only receipts count, and the briefing quotes only `LEDGER`.
4. **Regulatory exposure.** An automated solver plus pilot users' funds could count as managed funds. Mitigation: pilots use their own sub-wallets with self-signed delegation, and the workspace has no custody.
5. **Core-vision drift** (CLAUDE.md filter). Mitigation: F8 path. `analyze_intent` and `evaluateIntent` get listed as an OpenX agent and a HyperMove paid MCP endpoint in M3, so the work feeds the App Store and the iOS layer.

## Changes folded back
- 02: autonomy ladder unchanged. Added the **milestone gating rule** (see 08 header).
- 05: added a cap of 5 proposals per day, ranked by replay delta (T3).
- 08: added **M0-T0, the emergency revoke and audit task**, the host-awake guard in M1, the evidence gates between milestones, and the OpenX/HyperMove listing in M3.
