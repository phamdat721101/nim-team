# 04 — Sample: a new user's first week with the workspace

A worked example for someone new to DeFi. Every output below is real: it was captured from a 3-minute simulate-only run on 2026-11-24, around 08:00 UTC. No money moved.

## What the workspace is, for a newcomer

It is a **flight simulator for DeFi**. It watches real trades happening on Base, works out whether you could have taken part profitably, and explains every "no" it gives. In its default mode nothing ever leaves your computer.

## Day 1 — Set up and check it is safe (10 minutes)

```bash
cd defi-workspace
npm install
npm test                       # 40 checks pass
npm run ws:policy -- show      # expect: "autonomy": "LEVEL_1_DRAFT", "inSync": true
```

`LEVEL_1_DRAFT` means **simulate only**. There is no wallet, no key and no money involved.

## Day 1 — Watch the real market for 3 minutes

```bash
npm run ws:daemon -- --minutes 3
```

Real output:
```
[SIM-GUARD] mode=SIMULATE (autonomy LEVEL_1_DRAFT) — no transaction or order will leave this machine
[daemon] batch ticks=60 traces=2 | {"REJECTED_UNPROFITABLE:PROFIT_BELOW_FLOOR":2}
```

### Reading one decision in plain words

Someone on Base placed an order through UniswapX: **swap 2,593.58 USDC for at least 0.04344765 cbBTC (Coinbase-wrapped Bitcoin)**. UniswapX lets other people (fillers) deliver that swap and keep any difference. The workspace asked whether we could be that filler:

| Check | Answer | What it teaches |
|---|---|---|
| 1. Do we know both tokens? | ✅ USDC and cbBTC are in the registry | Unknown tokens can be traps (fees, blacklists) |
| 2. Is there time left to fill? | ✅ | Orders expire; the window can be seconds |
| 3. Can we deliver it cheaper? | ❌ The best route (USDC→WETH→cbBTC on Uniswap v3) gives 0.04342810 cbBTC. The order needs 0.04355627 once the 25 bps fee for taking it from the reserved filler is added. **Short by 0.00012817 cbBTC ≈ $7.64.** | Prices across pools are close. Small fees decide everything. |
| 4. Simulate the fill | not reached | |
| 5. Policy rules | not reached | |

**Result:** `REJECTED_UNPROFITABLE`. Filling it would have **lost about $7.64**. Nothing was sent.

## Day 2–5 — Ask the AI co-pilot to explain

In Claude Code, inside the workspace, ask in plain language:

- "Explain today's rejected orders like I'm new to DeFi."
- "What is cbBTC, and why did the route go through WETH?"
- "What would need to change for that order to be profitable?"
- "Show me the one closest to profit this week."

The AI reads the decision records (`state/traces/`) and the code for the stage that said no. It answers from that evidence and can show you the line of code. It cannot send anything.

**The first big lesson, from real data:** across 623 decisions today, **0 were profitable**. Easy DeFi profit is mostly an illusion; professionals with faster connections take the real gaps. Learning that for free in a simulator is the point.

## Day 6 — Your first real DeFi action (you do it, the workspace explains it)

The workspace does **not** do beginner actions (a swap, a deposit into lending) for you. Make one small action yourself in a normal wallet, for example a $10 USDC→ETH swap on Base. Then let the workspace account for it:

```bash
npm run ws:reconcile -- eip155:8453 <your-tx-hash> <your-wallet-address>
```

It reads the real receipt and writes your actual token changes, gas cost and net result to `state/ledger.jsonl`. Ask the AI: "Explain my swap's cost line by line."

## Day 7 — Decide what's next

| If you want to… | Path |
|---|---|
| Keep learning | Run the 3-minute watch daily; ask for a weekly summary of why trades were rejected |
| Build | Join ETHGlobal Agentic Markets (Dec 3–10 2026) or a Vietnam builder room ([community baseline](../../cross-product/2026-11-24-web3-community-baseline-refresh/04-channel-map-and-memory-reset.md)) |
| Let it trade with real money | **Not for newcomers.** It needs a deployed executor contract, a funded wallet, an owner-approved policy at LEVEL_3 and `DW_EXECUTION=live`. Plus W7, which isn't built yet. |

## Gaps this sample exposes

1. **No beginner actions.** It has no swap, lend or deposit flow (the lending and Across lanes are off; `propose_rebalance` is in M3).
2. **No plain-language output.** A trace is JSON. The explanation above came from the AI reading it, which is the co-pilot role, but there is no built-in "explain" command.
3. **It assumes the bd-team folder.** The guard expects `../scripts`, and there are absolute paths. A newcomer can't install it alone until the open-source cleanup ([03](03-pitfalls-and-upgrades.md), W1–W7, and the release steps).
