# Kinetic — Product Context Refresh (as of 2026-05-30)

A re-audit of Kinetic the day after the Morph hackathon plan, with focus on the **Somnia surface** that is already shipped but not yet the front door.

> Source code: `/Users/phamdat/initia/signal/`
> Live URL: `https://ai.overguild.com/`
> Branch read: `main` (no new commits since 2026-05-29 audit other than docs)
> Session: [`README.md`](./README.md)

## TL;DR

- Kinetic is not just a multi-rail x402 service. It is **a consumer trading-signal app + a Somnia-native onchain LLM agent + a B2B verdict marketplace** stitched together by one backend.
- The Somnia surface (4 contracts + deploy script + 8+ tests + `/somnia-api/*` rail) is **production-ready** code. It compiles, it tests green, and the deploy script wires every cross-reference correctly.
- Code comments in `SomniaSignalAgent.sol` explicitly use the term "Agentathon path" and reference the design target. The Somnia work was done with this kind of submission in mind.
- The README and live site **don't lead with Somnia.** They lead with Uniswap v4 + X Layer. That's the gap to close.

## What was already documented in the Morph session (carryover)

The May 29 Morph audit ([`../2026-05-29-morph-hackathon-upgrade-plan/01-current-product-audit.md`](../2026-05-29-morph-hackathon-upgrade-plan/01-current-product-audit.md)) established:

- Three card types: 💎 Gem Hunt, 🔮 Prediction, 🐉 Summon LP
- Track record: **5,816+ on-chain resolved predictions @ 60.8% accuracy**
- 8 paid x402 routes ($0.001–$0.01/call)
- Multi-rail x402: Base + Morph + X Layer
- Skill Hub manifest at `/.well-known/morph-skill.json`
- Uniswap v4 hook on X Layer (NFT-as-LP-recipe)
- Initia EVM contracts (ConvictionEngine, ProofOfAlpha, SignalRegistry)

**This file does not re-narrate that.** It focuses on the Somnia delta.

## What's new (Somnia surface, fully shipped, undocumented in the Morph session)

### 4 Somnia contracts at `contracts/src/Somnia*.sol`

| Contract | Lines | Purpose | Single-responsibility |
|---|---|---|---|
| `SomniaOracleAdapter.sol` | ~80 | Wraps Somnia's JSON API Agent (`fetchUint(url, jsonPath, decimals)`) into per-symbol price storage. Validator subcommittee consensus. | Request price → store price → expose via `getPrice()` |
| `SomniaSignalAgent.sol` | ~190 | Two paths: legacy `requestSignal(symbol, context)` returning a JSON verdict string; **batch `requestVerdictAndExecuteBatch`** returning structured (verdict, router, calldata) via Somnia's deterministic LLM Inference (`inferToolsChat` with a tool schema). Forwards to a consumer for atomic execution. | Emit + decode LLM output. Does NOT validate routers. |
| `SomniaCardExecutor.sol` | ~210 | The safety wall. Whitelisted routers + max-calldata + low-level `target.call(data)` dispatch. Captures entry price via oracle. Commits conviction. Mints ProofOfAlpha tier NFTs (BRONZE/SILVER/GOLD_APE, DIAMOND_HANDS, SIGNAL_SAGE) on win-rate/streak thresholds. | LLM is the brain; this contract is the wall. |
| `SomniaAgentMarket.sol` | ~120 | **B2B verdict marketplace.** Other Somnia contracts pay STT to consume Kinetic verdicts via callback. Treasury margin + agent platform deposit + buyer callback. | Pricing + buyer dispatch; no execution policy here. |

**The single most differentiated contract is `SomniaAgentMarket.sol`.** It implements *contract-pays-contract verdict commerce* — a primitive that has no equivalent on Somnia, on Base, on Arbitrum, or anywhere else in the agentic-finance market today. Kinetic ships it as ~120 lines of Solidity.

### The deterministic-LLM tool-call schema

`SomniaSignalAgent.sol` constrains the LLM to a single tool with a fixed schema:

```solidity
string internal constant TOOL_SCHEMA =
    '{"name":"executeOnRouter","verdict":["APE","FADE"],"args":["address router","bytes data"]}';
```

The LLM's response is decoded as `abi.decode(responses[0].result, (string, address, bytes))` — *byte-identical across the validator subcommittee* because Somnia runs the model with a fixed seed and controlled temperature. This is what makes consensus on AI output possible.

This is the design pattern Somnia advertises in its docs but has not yet been built into a production product anywhere visible. Kinetic's implementation is the reference.

### The atomic verdict→execute flow

Look at the call graph:

```
User swipes APE on a card
  → frontend calls SomniaCardExecutor.batchExecuteFromQueue(swipes[])
    → each swipe forwarded to SomniaSignalAgent.requestVerdictAndExecuteBatch(...)
      → Somnia Agents Platform schedules an LLM Inference job
        → validator subcommittee runs Qwen3-30B with fixed seed
          → consensus on `(string verdictStr, address router, bytes data)`
            → onVerdictResponse() in SomniaSignalAgent
              → calls executeAgentResult() on consumer (CardExecutor or AgentMarket)
                → CardExecutor: validates router whitelist → low-level target.call(data) → commit conviction → record position → maybeMint tier
                → AgentMarket: validates buyer record → forwards via buyer.callbackSelector → emit VerdictDelivered
```

The whole thing settles in one logical flow, with consensus baked in. Off-chain, this would take a webhook, a queue, a retry, an idempotency key. Onchain on Somnia, it's one tool call.

### Deploy script + tests

- `script/05_DeploySomnia.s.sol` deploys the 4 contracts + 6 carry-over Initia contracts to chain 50312, wires authorizations, writes `deployments/50312.json`. Configurable agent IDs and platform address via env.
- `test/Somnia.t.sol` — 8+ Foundry tests:
  - legacy `requestSignal` ABI byte-identical
  - batch `requestVerdictAndExecuteBatch` happy path
  - failed-status-no-consumer-call
  - executor rejects non-whitelisted target
  - executor rejects non-agent caller
  - batch-execute records position
  - resolveExpiredFromCache finalises + mints
  - resolveExpired reverts before expiry
  - AgentMarket dispatches verdict to buyer callback
  - AgentMarket rejects underpriced

### `/somnia-api/*` x402 rail

`backend/app/somnia_payment.py` exposes a 4-route x402 mirror at `/somnia-api/api/v2/agent/{decisions,prices,track-record,context}` pinned to `eip155:50312`. Route descriptions explicitly cite "validator-consensus AI signals on Somnia, the Agentic L1" and "60.8% accuracy across 5,816+ on-chain resolved predictions." Settlement is forwarded to a Somnia-aware facilitator (env `SOMNIA_X402_FACILITATOR_URL`); falls back to disabled if not configured. Net effect: Kinetic is config-flag-toggleable to expose the Somnia rail without disturbing the live Base/Morph rails.

## What changed since the Morph session

| Item | Morph session said | Reality (post Somnia audit) |
|---|---|---|
| Number of rails | 3 (Base, Morph, X Layer) | **4** (Base, Morph, X Layer, Somnia) once `SOMNIA_X402_ENABLED=true` |
| Number of agentic surfaces | 1 (the off-chain backend's multi-agent debate) | **2** — the off-chain backend, *and* the on-chain Somnia LLM Agent + tool-call schema |
| Kinetic's most differentiated contract | The Uniswap v4 hook on X Layer | **`SomniaAgentMarket.sol`** — no comparable B2B contract on any chain |
| Onchain track record | 5,816 resolved predictions on Initia EVM | Same number, but now **also queryable via Somnia Agent calls** (a JSON API agent can fetch and bring this number on-chain into other Somnia contracts) |
| Hackathon target | Morph Build In! Payments (Track 5 = x402) | **Somnia Dreamathon** (DeFi/InfoFi/Prediction tracks all map) |
| README front door | "Card-Summon DeFi on Uniswap v4" | Still that. **This is the gap to close for the Somnia push.** |

## What Kinetic does *not* yet have on the Somnia surface

| Gap | Severity | Effort | Plan |
|---|---|---|---|
| Mainnet deploy (chain 5031) | High | 1 day | SOMI required for deposit; deploy script supports both chains |
| Somnia-native landing page (`/somnia`) | High | 0.5 day | Mirror the Morph `/morph` route; persona swaps to "any builder who wants AI verdicts onchain" |
| ERC-8004 identity registered for Kinetic on Somnia | Medium | 1 day | First-mover signal; spec is on Eth/Base/BNB/Avalanche/Mantle, NOT yet on Somnia |
| Skill manifest renamed to `agentic-skill.json` | Low | 1h | Currently `morph-skill.json`; rename + add Somnia chain to `chains[]` array |
| Live "agent buys verdict" demo (`SomniaAgentMarket`) | Medium | 0.5 day | Buyer contract + tx → frontend "Try contract pay" CTA |
| Front-door README rewrite | High | 0.5 day | Lead with "Somnia, the Agentic L1"; preserve multi-rail story as proof |
| Somnia x402 rail listed on Kinetic stats endpoint | Low | 1h | Add to the existing `/api/v2/agent/stats` route |
| Build-diary cadence on `@SomniaDevs` / `@SomniaEco` X tags | Medium | 30 min × 7 = 3.5h | Daily build-in-public posts during the 7-day sprint |

Total ~5–7 person-days, parallel-friendly across two builders.

## Architecture diagram (current state)

```
                 ┌──────────────────────────────────────────┐
                 │   Consumer card UX (React + Vite)        │
                 │   ai.overguild.com                       │
                 └──────────────┬──────────────┬────────────┘
                                │              │
                  card swipe (free)         "agent" reads
                                │              │
                ┌───────────────┴──────────────┴─────────────┐
                │  FastAPI backend (40+ Python modules)      │
                │  multi-agent debate · 5-stage card pipe    │
                └──┬──────────┬─────────┬─────────┬──────────┘
                   │          │         │         │
                   │          │         │         └───── /somnia-api/*  ← chain 50312
                   │          │         │                  somnia_payment.py
                   │          │         └─────────────── /morph-api/*   ← chain 2910
                   │          │                            morph_payment.py
                   │          └─────────────────────── /agent-api/*    ← Base mainnet (x402)
                   │                                     x402_payment.py + x402_settler.py
                   └──────────────────────────── (X Layer Uniswap v4 hook surface — incidental)

  On Somnia (the new surface this session focuses on):

      SomniaCardExecutor ──┐                        ┌── ConvictionEngine + ProofOfAlpha (mints tiers)
      SomniaAgentMarket  ──┤── consume verdict ────►│
                          ▲│                        │
                          │└── consensus result ────┤
                          │                          │
                  SomniaSignalAgent ◄───────────────┘
                          │
                Somnia Agents Platform (0x037Bb9...6776)
                          │
                          ├── JSON API Agent  → SomniaOracleAdapter
                          ├── LLM Inference   → Qwen3-30B (deterministic)
                          └── LLM Parse Web   → not yet wired (room to grow)
```

## What this audit unlocks for the build plan

- We don't need to write the Somnia integration; we need to **deploy and demo** it.
- The multi-rail story (Base + Morph + X Layer + Somnia) is now a *4-rail* story — uniquely positioning Kinetic as the most chain-portable agentic-payments product in the market.
- The B2B verdict-marketplace differentiator was already coded in `SomniaAgentMarket.sol`. Pham just needs to *say it.*
- Two writing-only deltas matter most: the **README front door** and a **200-word Dreamathon application paragraph**.

## Take-aways

- Kinetic's Somnia surface is built. The work to win Dreamathon admission is positioning + a mainnet deploy + a 2-minute demo + a Somnia-first README.
- The contract that wins the pitch is **`SomniaAgentMarket.sol`** — a paid B2B verdict marketplace pattern that no other Somnia project (or agentic-finance project anywhere) ships.
- The product story is *consumer card UX + onchain LLM agent + B2B verdict marketplace*, all native to "the Agentic L1." Same product, three surfaces, one chain.
- Read `02-somnia-deep-dive.md` next for the chain context, then `05-kinetic-build-plan.md` for the implementation plan.
