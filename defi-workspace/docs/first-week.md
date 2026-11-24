# Your first week with defi-workspace

A walkthrough for someone new to DeFi. The outputs below are real, captured from simulate-only runs on Base on 2026-11-24. No money moved.

## What this is, for a newcomer

Think of it as a **flight simulator for DeFi**. It watches real trades on Base, works out whether you could have taken part profitably, and explains every "no". In its default mode nothing leaves your computer: no wallet, no key, no money.

## Day 1: set up and check it is safe (10 minutes)

```bash
npm install
npm test                                          # 44 checks pass
npm run ws:policy -- init                         # your policy, at LEVEL_1_DRAFT
npm run ws:policy -- lock --note "first policy"   # you approve it
npm run ws:policy -- show                         # expect "autonomy": "LEVEL_1_DRAFT", "inSync": true
```

`LEVEL_1_DRAFT` means **simulate only**.

## Day 1: watch the real market for 3 minutes

```bash
npm run ws:daemon -- --minutes 3
npm run ws:explain
```

The daemon prints a line like:

```text
[SIM-GUARD] mode=SIMULATE (autonomy LEVEL_1_DRAFT) — no transaction or order will leave this machine
[daemon] batch ticks=60 traces=2 | {"REJECTED_UNPROFITABLE:PROFIT_BELOW_FLOOR":2}
```

### One decision, in plain words

Someone on Base placed a UniswapX order: **swap 2,593.58 USDC for at least 0.04344765 cbBTC** (Coinbase-wrapped Bitcoin). UniswapX lets anyone, called a *filler*, deliver that swap and keep the difference. The workspace asked whether you could be that filler:

| Check | Answer | What it teaches |
|---|---|---|
| 1. Do we know both tokens? | ✅ USDC and cbBTC are in the registry | Unknown tokens can be traps (transfer fees, blacklists) |
| 2. Is there time left? | ✅ | Orders expire, sometimes within seconds |
| 3. Can we deliver it for less? | ❌ The best route (USDC→WETH→cbBTC on Uniswap v3) gives 0.04342810 cbBTC. The order needs 0.04355627 once the 25 bps fee for taking it from the reserved filler is added. **Short by 0.00012817 cbBTC, about $7.64.** | Prices across pools are close; small fees decide everything |
| 4. Simulate the fill | not reached | |
| 5. Policy rules | not reached | |

**Result:** `REJECTED_UNPROFITABLE`. Filling it would have lost about $7.64. Nothing was sent.

## Days 2–5: ask an AI co-pilot

Open the folder in an AI coding assistant (Claude Code, Cursor, or similar) and ask in plain language:

- "Run ws:explain and explain today's rejected orders like I'm new to DeFi."
- "What is cbBTC, and why did the route go through WETH?"
- "What would need to change for that order to be profitable?"
- "Which order came closest to profit this week?"

The assistant reads the records in `state/traces/` and the code for the stage that said no. It can show you the exact line. It cannot send anything: in `SIMULATE` mode every send is intercepted.

**The first big lesson, from real data:** of 1,098 decisions on 2026-11-24, **none** had positive expected profit. Easy DeFi profit is mostly an illusion; specialists with faster infrastructure take the real gaps. Learning that for free is the point.

## Day 6: your first real DeFi action (you do it, the workspace explains it)

The workspace does **not** do beginner actions such as a swap or a lending deposit for you. Do one small action yourself in a normal wallet, for example a $10 USDC→ETH swap on Base. Then let the workspace account for it:

```bash
npm run ws:reconcile -- eip155:8453 <your-tx-hash> <your-wallet-address>
```

It reads the mined receipt and writes your actual token changes, gas cost and net result to `state/ledger.jsonl`. Then ask your assistant: "Explain my swap's cost line by line."

## Day 7: decide what's next

| If you want to… | Do this |
|---|---|
| Keep learning | Run the 3-minute watch daily and `ws:explain` each evening; ask for a weekly summary of why trades were rejected |
| Build | Add a token to `config/registries/`, a new lane, or a better route in `mcp-server/src/adapters/swapRoutes.ts`, and open a pull request |
| Let it trade real money | **Not for newcomers.** It needs your own deployed filler and executor contracts, a funded wallet, a locked policy at `LEVEL_3_COORDINATE`, and `DW_EXECUTION=live`. Even then, every live send must pass the allowlist and a successful simulation. |

## Known gaps

1. **No beginner actions.** There is no swap, lend or deposit flow; the workspace only evaluates fills.
2. **UniswapX on Base and Arbitrum is the only built-in lane.** Other lanes come from wrapping your own scripts with `ws:sim`.
3. **Contracts are not bundled yet**, so stage 4 reports `SIM_UNAVAILABLE` until you configure your own filler.
