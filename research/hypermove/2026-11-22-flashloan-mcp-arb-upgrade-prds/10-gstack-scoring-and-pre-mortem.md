# 10 — Gstack 15-frame scoring + pre-mortem (workspace canonical, `.claude/skills/gstack-review`)

**Scored object:** the PRD-A…F package, as a HyperMove (CORE "iOS") platform capability plus an internal profit instrument.
**F13 = N/A** (no token). **Max = 42.** Following rule §8, I scored low wherever I was unsure.

## 15 frames

| Frame | Score | Reasoning and evidence |
|---|---|---|
| F1 Cash flow > narrative | **1** | The only cash path is the backrun engine, estimated at $2–4/h net on a quiet hour ([all-defi file 03](../../all-defi-protocol/2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/03-zero-capital-profit-estimate-live.md)). That number is unproven until the PRD-E replay. The paid tier (F3) has no customer. |
| F2 Convergence | **1** | One real signal: L2 DEX arb is measurable and concentrated (243 arbs/h, 15 bots). Agent-MCP demand is a narrative, not a measured signal. |
| F3 Only-X | **2** | A public, signed MCP that returns **measured** closed-loop arb ground truth, plus a one-call backrun replay, is rare. Fragments exist (EigenPhi, libmev dashboards), but none of them is agent-callable or sized. |
| F4 Leader / adopters | **0** | 0 external users of the flashloan MCP are confirmed. |
| F5 Anti-establishment | **1** | Independent research tooling, but no community signal yet. |
| F6 Reflexive loop | **2** | PRD-C ground truth ranks the PRD-B universe. Engine fills feed back into ground truth (F4 step 4). The loop is real, but it covers one user. |
| F7 Burden of proof inverted | **2** | Every profit claim must survive PRD-C measured net, which ends the phantom-opportunity pattern (Nov 17–22). Not 3, because the gate thresholds are still provisional. |
| F8 Tail optionality | **2** | Named paths: (1) reuse for the liquidation lanes (same event-sourced state); (2) an OpenX-listed "arb-truth" agent; (3) the x402 paid tier; (4) a Base/Sui port. None is started. |
| F9 Structural forcing | **0** | None. |
| F10 Convenience moat | **2** | `backrun_replay` answers in one call what took us 6 sessions and a 24 h shadow. But it is MCP-only and has no client SDK. |
| F11 Composability | **3** | 9 primitives verified on-chain: Uni V3/V4, Pancake V3, Camelot Algebra, Sushi V2, Slipstream, Morpho, Balancer, Aave, plus Chainlink. |
| F12 Contrarian-defensible | **2** | Contrarian claim: "the money is latency, not coverage", backed by data (2.4% vs 98%). It is defensible because the measurement stack is the moat. Not 3, because incumbents already know this. |
| F13 Low float | N/A | |
| F14 Rebalancing / channels | **1** | One channel: the public MCP. The skill directory and HyperMove portal listing are planned. |
| F15 OSS | **1** | The hypermove-app license is not confirmed MIT. The public MCP is free. |
| **Total** | **20 / 42** | **Below 36 → descope or re-design before shipping** (gstack-review §2) |

## Verdict and descoping (decided)

As a **product**, the package is not ship-ready (20/42). As an **internal measurement instrument**, it is justified, because it is the cheapest way to settle the go/no-go question for the only profit path left. So:

1. **Ship now, as an instrument:** PRD-A, PRD-C, a minimal PRD-B (structural ranking only), PRD-D and PRD-E. The output is the GO/NO_GO verdict.
2. **Defer:** F3 (paid tier) and the F1 public Ed25519 key publication, until GO **and** at least 1 external user. F2 cache stays, because it protects the 6/min public budget.
3. **Path to ≥ 36:**

   | Frame | How it rises |
   |---|---|
   | F1 → 2 | Replay GO with ≥ $2/h measured |
   | F4 → 1–2 | First external MCP users |
   | F14 → 2 | Skill directory + HyperMove portal listing |
   | F15 → 2 | MIT license for the public MCP module |
   | F10 → 3 | Thin TypeScript client in n-payment |
   | F2 | Re-score weekly |

## Pre-mortem

### 5 Tigers (probability × impact)

| # | Failure mode | P | I | Weighted | Mitigation in the PRDs |
|---|---|---|---|---|---|
| T1 | **Ordering is a priority-fee auction plus latency, not plain FCFS.**<br>• Verified 03:55Z: the 12 largest winners paid **0 to 0.36 gwei priority on a 0.02 gwei base** (up to 17×). The $10.74 winner paid 0, so it won on latency.<br>• 0 `SetExpressLaneController` logs in the last 14k blocks. The signature `0xb59adc82…` is reconstructed, so it is not conclusive.<br>• Arbitrum docs point to PGA replacing the Timeboost express lane ([docs](https://docs.arbitrum.io/how-arbitrum-works/timeboost/how-to-use-timeboost)).<br>• Risk: our net is overstated if we price gas at the base fee only. | 60% | 2 | **1.2** | PRD-D gas model gains `priority_bid_wei` (input, default = p75 priority of PRD-C winners per cycle class). PRD-C records each winner's `priority_gwei`. PRD-E prices our hypothetical tx at **the winner's priority + 1 wei** whenever the event was contested. |
| T2 | The PRD-E replay overstates our capture, because it assumes we land at index +1 first. | 60% | 2 | 1.2 | The summary already reports `also_taken` and the winner index. The GO rule must use `hits_not_taken_or_taken_after_index+1`. A 15–30% capture share should be assumed in the go/no-go. |
| T3 | A5 factory-proven pools let a fork with different math (Algebra dynamic fee, Slipstream, a DeltaSwap dynamic V2 fee) be quoted with V3 math, giving wrong sizes. | 20% | 2 | 0.4 | Gated by the capability matrix and parity fixtures (file 11 §A). The venue `status` gates sizing: `research` venues are discovery-only. Each reviewed venue needs a QuoterV2-equivalence test (D-T1 per venue). |
| T4 | Public RPC limits (429/403, no archive) break the C/D/E end-to-end tests and the scheduled jobs. | 50% | 1 | 0.5 | Backoff is already specified. Archive is needed only for D-E2E. Make the RPC configurable per network. |
| T5 | WIP collision: 20 uncommitted flashloan files change `evm.ts`, `math.ts` and `transport.ts`, which are the same files A and D touch. | 40% | 1 | 0.4 | Step 0 = commit or branch the WIP and run the baseline (110 tests) before PRD-A. |
| | **Aggregate** | | | **3.7 / 15** | **Ship with named mitigations** (range 3–6) |

### 5 Paper Tigers

1. **"Ed25519 adds key-management risk."** It only adds an offline-verify path. If unset, behaviour is byte-identical, and HS256 remains.
2. **"A chain-wide getLogs scan is too heavy."** A 1 h Arbitrum scan was 10,490 logs in 7.7 s, measured today.
3. **"An MCP can't be in the HFT hot path."** Correct, and that is by design: the MCP is the control plane, and the edge is local (F4).
4. **"Publishing ground truth helps competitors."** The 15 bots already have better data. Measurement makes our own claims falsifiable, which is worth more.
5. **"Morpho on Arbitrum is at an unusual address."** Verified: `0x6c247b1f…` has code (hash `0xd2bb64e5…`) and a live balance of 370.8k USDC. The canonical `0xBBBB…` address is empty on Arbitrum.

### 5 Elephants

| Elephant | Mitigation |
|---|---|
| **Pham SPOF.** One operator, and the sentinel host sleeps (9.5 h gap on Nov 21). | The MCP jobs run on the VPS, not the Mac. The edge engine must also move to the VPS before going live. |
| **Calendar.** This is the 7th engine-profit session in 6 days. | A hard stop after the PRD-E verdict. NO_GO retires lane 4. |
| **Reputation.** The public MCP publishes "profit" numbers. | Only measured net, with the winner's gas subtracted. Modelled numbers are labelled as such. |
| **Incumbent counter-move.** The 15 bots increase priority fees, or Timeboost centralises backruns. | The PRD-C hourly ground truth detects margin compression. Alert after 3 consecutive hours < 0. |
| **Core drift.** Is this OpenX/HyperMove work, or trading? | It is framed as HyperMove platform capability (agent-callable verified DeFi data). Trading stays in the private engine, not the MCP. |

## Added acceptance (from T1/T2), applied to PRD-E

- **C-T4 (PRD-C):** each arb record carries `priority_gwei` = effectiveGasPrice − block baseFee.
- **E-T3 (PRD-E):** a contested event prices our tx at `winner.priority_gwei + 1 wei`, and `our_net_usd` is net of that gas.
- **Gate (PRD-E):** `would_have_net_usd` counts only events with `our_net_usd > 0` after the priority bid.
- **Timeboost follow-up:** if the express lane turns out to be active, add `taken_by.express_lane` and exclude those wins. This is a reserved schema field for now (`nullable`).
