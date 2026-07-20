# 02 — How MCP connectivity generates output for web3 builders (overview)

**Research task 3.** nim-guard applied: every claim below is source-labeled or read-from-source. The synthesis (the 3-tier model) is a design argument, flagged as such.

## What MCP actually is, in one line

MCP is "the discovery and invocation layer that every agentic commerce protocol now uses to find and call tools across hosts" (eco.com, "MCP and Payments: A 2026 Guide"). It is **not** a payment protocol and **not** a data format — it is the *USB-C between an LLM agent and any external system* (raftlabs, popularaitools). Server side exposes **tools / resources / prompts**; client side has **sampling / roots / elicitation**; transport is **stdio + Streamable HTTP** (HTTP+SSE deprecated) (modelcontextprotocol.io 2025-06-18). Adoption: 28% of Fortune 500 have implemented MCP servers, 80% run agents in production (synvestable, early 2026).

## The problem: two shallow MCP archetypes dominate web3

Almost every "web3 MCP server" shipping today is one of two shallow types, and neither produces **output a builder can decide on**:

1. **Docs MCP** — returns documentation text. Example: Ripple's **XRPL AI Starter Kit Phase 1** is literally "Query XRPL docs through the XRPL Docs MCP Server" (ripple.com/insights/xrpl-ai-starter-kit, verified). Useful for *"how do I issue an MPT?"*. Useless for *"is XLS-66 lending live on mainnet right now, and should I settle in XRP or RLUSD?"*
2. **Raw RPC MCP** — returns raw ledger/block JSON. HyperMove's own XRPL adapter today (7 generic reads) is this. Useful for a script. The agent still has to interpret the raw `account_info` blob into a decision.

A web3 builder does not want raw `account_info` JSON or a doc paragraph. They want the answer to a **build decision**: *"Is my trustline healthy? What's RLUSD-vs-XRP settlement cost right now? Is this XLS feature callable on mainnet today? What's FXRP's mint capacity? Is my GOAT BTC-yield position accruing?"*

## The design thesis: MCP for builders should produce THREE tiers of output

*(This is the load-bearing design argument of the whole package. Flagged as synthesis, not a cited fact.)*

```
Tier R — READS        live, chain-native, typed reads          "what is the state?"
   ↓
Tier S — SYNTHESIS    builder.brief: compose reads + corpus     "given the state, what should I build / check / settle in?"
   ↓                   + news into a decision-ready answer
Tier A — ACTION       x402 / MPP settlement over MCP            "pay for it right now, in the right asset"
```

- **Tier R** is table-stakes and where HyperMove is shallow (XRPL) or absent (Flare, GOAT).
- **Tier S** is the missing layer and the user's literal ask ("generate output for web3 builder"). It is a per-chain `builder.brief` primitive that turns raw reads into a decision.
- **Tier A** is HyperMove's structural advantage: it is the only web3 MCP that closes the loop *Read → Synthesize → Pay* in one session, because settlement (`payments.settle`) is already built. eco.com confirms the pattern: "Adding x402 turns each tool call into a paid API request settled in stablecoins, with no account, API key, or session token between agent and service."

**The unique position:** Ripple's XRPL AI Starter Kit = docs + skills + x402 on ONE chain. HyperMove v3.0 = live-state + synthesis + settlement across THREE, with the settlement asset chosen per Rule #33. That's the moat: nobody else composes Read→Synthesize→Pay cross-chain.

## Underused standard MCP primitives (Gap G6 → concrete upgrades)

HyperMove exposes everything as **tools**. The 2025-06-18 spec has two more server primitives that map perfectly to builder output:

- **Resources** — subscribable, addressable state. A Flare FTSO feed (`flare://ftso/BTC-USD`) or an XRPL amendment-vote status (`xrpl://amendments`) is a *resource*, not a tool call. Exposing live chain state as MCP resources lets a builder's agent *subscribe* to "notify me when XLS-66 activates" instead of polling a tool. **Concrete v3.0 upgrade: expose the highest-value live reads (FTSO feeds, amendment status, FXRP mint capacity) as MCP resources.**
- **Prompts** — reusable templates the host surfaces to the user. A `builder-brief` workflow ("give me the XRPL builder state") is a *prompt*, not something the agent has to discover. **Concrete v3.0 upgrade: ship one `*.builder.brief` prompt per chain.**
- **Tasks** (2026-07-28 RC) — long-running work. A "full cross-chain scan for my dApp" brief that reads XRPL + Flare + GOAT is a *task*. **Deferred to a v3.1 once the RC ships; noted so the architecture leaves room.**

## Token economics — where nim-cache directly makes this cheaper

Every `builder.brief` synthesis re-sends the same **static context** on every call: the XLS spec corpus, the FTSO feed catalog, the GOAT Stack docs, the tool schemas. This is the textbook prompt-caching case.

- `nim-cache` (provider-agnostic): assemble the request stable-prefix-first (static corpus first, the builder's live query last), emit the right cache directive per provider, and read cache-hit fields back to prove savings. Documented range: **45-80% input-cost cut** on long agentic runs, break-even-aware (warns when a low hit-rate means writes subsidize waste).
- For a synthesis primitive that fires many times a day with a ~fixed corpus prefix, this is net-token-negative by construction. **The `builder.brief` tier is the exact workload nim-cache was built for**, and wiring it in is a v3.0 line-item, not an afterthought.

## Why HyperMove is the right host for this (not a generic MCP)

- It already settles (Tier A shipped) — the hard, differentiated part.
- It is structurally bound to exactly the three chains where "builder output" is most valuable and least served: XRPL (n-payment's 10 XRPL files + T54), Flare (FXRP is XRP's DeFi home; FTSO is a free oracle), GOAT (its own funder).
- It already has the registry/catalog/flag/mock-fallback seams that make new chains a config, not a rewrite (see `01-source-and-gap-map.md`).
- nim-skill wraps the whole thing: guard (agentjacking on tool input), enforcer (verify every synthesized on-chain claim before ship), cache (the 45-80% cut), monitor (traces). The reliability harness is the credibility layer under a paid, autonomous, cross-chain gateway.

**Overview verdict:** the upgrade is not "add more chains." It is "add the Synthesis tier + fill the two absent chains (Flare, GOAT) + deepen the shallow one (XRPL) + expose resources/prompts + cache the static corpus" — turning a read gateway into the decision-ready output gateway a web3 builder actually hires.
