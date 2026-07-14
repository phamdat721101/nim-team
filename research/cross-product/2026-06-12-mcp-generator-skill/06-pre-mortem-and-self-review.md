# 06 — Pre-mortem and self-review

**Date:** 2026-06-12  ·  **Method:** pre-mortem skill (5 Tigers + 5 Paper Tigers + 5 Elephants)  ·  **Frame:** assumes we shipped `mcp-generator` v0.1 + 2 reference deployments by Sep 15, 2026, ran 90 days, and now (Dec 14, 2026) ask what went wrong / what looked scary but was fine / what nobody wanted to bring up

## 5 Tigers (real risks, must mitigate)

### T1 — FastMCP 4.0 ships with built-in token-cost optimization before Day-30

**Probability:** 35 % by Sep 30, 2026
**Impact:** Our key technical differentiator (8 baked-in optimizations) becomes "FastMCP also has this." Reduces F3 (asymmetric only-X) from 3/3 → 2/3.

**Why it's a Tiger:** FastMCP 3.0 shipped Jan 2026 with multi-provider support and OpenTelemetry; the framework is on a 6-month cadence; token-cost is the single biggest 2026 MCP pain point per industry coverage; the Pydantic team is paying attention. A 4.0 release in Q3 2026 is very plausible.

**Mitigation:**
- Position differently: "FastMCP for any-language MCP; mcp-generator for **token-cost-optimized + XRPL/Flare/x402-paid** MCP." Specialization > generic.
- Land Anchor 3 (reference deployments) early — they prove the ecosystem-specialist value FastMCP cannot match because it doesn't bundle xrpl-builder + Flare lib.
- DM Pydantic team within Day 1 of v0.1 ship — offer mcp-generator as a "generator that emits FastMCP-runtime servers" (not a competitor). If FastMCP 4.0 includes optimization, we offer "generator that emits FastMCP-4.0-runtime + Web3-stdlibs."

**Decision:** Accept; pivot positioning to "generator on top of best-in-class runtime" before sprint kicks off.

### T2 — Cloudflare McpAgent expands to XRPL or Flare officially

**Probability:** 25 % by Sep 30, 2026
**Impact:** Cloudflare has the deployment moat; if they wire XRPL/Flare into McpAgent stdlib, our `--cloudflare-workers` deploy target becomes mostly redundant. Drops F12 from 3/3 → 2/3.

**Why it's a Tiger:** Cloudflare Agents docs already list 'x402' and 'MPP' under their agentic-payments section. They've shown willingness to ship chain-specific primitives. XRPL has the AI Starter Kit; Cloudflare could partner with Ripple.

**Mitigation:**
- Ship **before** Cloudflare can — Sep 8-15 sprint deadline is firm.
- Cloudflare McpAgent is a runtime, not a generator. Even if they add XRPL stdlib, our generator still adds value (manifest-driven, Web MCP companion, x402 paid wiring, audit reports).
- Partner instead of compete: DM Cloudflare DevRel offering mcp-generator as a "preferred generator for McpAgent-on-Workers."

**Decision:** Ship fast; partner-ahead-of-compete posture.

### T3 — Web MCP spec changes between Sep 15 and Dec 14, breaking our companion emitter

**Probability:** 40 % (Tara's exact words: *"the API has been changing over the past few weeks"*)
**Impact:** Our `web-mcp.ts` template emits stale code; users complain.

**Why it's a Tiger:** Tara explicitly said the Chrome 146 spec is in early preview, may change weekly. We commit to a target schema at v0.1 ship.

**Mitigation:**
- Pin `webmcp_spec_version` in the manifest; emit conditional code with feature-detection (`if ('webMCP' in navigator) { … }` already does this).
- Subscribe to the Chrome DevRel early-preview program (Tara mentioned a sign-up); get spec-change notice 2 weeks ahead.
- Day-30 release: `mcp-generator v0.2` updates the Web MCP emitter to whatever current spec is. Frame it as "mcp-generator tracks the standard; one upgrade re-emits all your code."

**Decision:** Accept; document the spec-pin in v0.1 README; commit to v0.2 by Day-30.

### T4 — Roman Thpt or Tequ ships a competing XRPL generator first

**Probability:** 20 % by Sep 15, 2026
**Impact:** Our XRPL stdlib bundling story weakens; Roman is XLS-547 author and `RomThpt/mcp-xrpl` maintainer; Tequ is XRPLF/Xahau member. Either has structural credibility we don't.

**Why it's a Tiger:** Both are watching the same ecosystem signals. Roman might extend his MCP into a generator; Tequ has shipped 4+ utilities.

**Mitigation:**
- DM both within Day 1 of this session: *"Building a generator that imports your XRPL MCP work as stdlib (with attribution); want to align on tool naming + schema conventions before I ship."* — offer collaboration before they see us as competition.
- Position: our generator is **complementary** to their MCPs (we generate; they wrote a specific server). They become stdlib options, not competitors.
- If they ship first, pivot to Flare-only Tier-1; or partner-to-acquire (offer joint maintenance).

**Decision:** DM both today; partner-first posture.

### T5 — Token-cost numbers we promise can't be verified by skeptical buyers

**Probability:** 15 %
**Impact:** Our "61% reduction in tools/list" headline becomes "your numbers are cherry-picked." Reduces F1 + F7 from 3/3 → 2/3.

**Why it's a Tiger:** Token counts depend on the specific tokenizer (Claude vs GPT-4 vs Gemini vary 5-10%). Hand-rolled baselines are highly variable. A skeptical Hacker News commenter will find one outlier and call FUD.

**Mitigation:**
- Publish a **token-audit reproduction script** in the repo: every claim is reproducible from a fixed manifest + the user's tokenizer of choice.
- Compare against **multiple tokenizers** (Anthropic Claude, OpenAI GPT-4, Google Gemini) — show the variance.
- Default the audit report to **Anthropic + OpenAI averaged** — the most common combo in Q3 2026 deployments.
- Use **conservative claims** in marketing — "60-80% reduction" not "94%" — leaves room for variance without compromising the headline.

**Decision:** Build audit reproducer into v0.1; conservative numbers in marketing.

## 5 Paper Tigers (look scary, are fine)

### PT1 — "Anthropic mcp 1.27.0 already does most of this"

**Why it looks scary:** Anthropic's official SDK is well-maintained, has TypeScript + Python, ships with Claude Desktop integration, has the Anthropic brand.

**Why it's fine:** Anthropic's SDK is a **runtime + protocol library**, not a generator. It expects you to write the manifest + tools by hand. Our generator outputs servers that target the Anthropic SDK as a runtime — we **complement**, not compete. Same relationship as `create-react-app` to React: nobody competes with React; everyone competes with the bootstrappers.

### PT2 — "13 000 MCP servers is the saturated market"

**Why it looks scary:** 13K servers means everyone already has one.

**Why it's fine:** The opposite — 13K servers means **13K candidates for migration to a token-cost-optimized version**. The audit-and-migrate path (`npx mcp-generator audit existing-server.js`) is a v0.2 feature with massive TAM. Plus 28% Fortune 500 implementing means 72% have not — the next wave is bigger than the current one.

### PT3 — "Flare ecosystem is too small to matter"

**Why it looks scary:** Flare's TVL is far behind Ethereum / Solana / Base / Sui.

**Why it's fine:** Small + empty space + first-mover beats large + crowded. Flare has FAssets bringing 200+ XRP-pegged assets, FTSO with 250+ data feeds, state connector for cross-chain proofs — all primitives nobody else exposes natively. **One Flare grant ($25K) at 45% probability is more weighted dollars than a 5% chance at a $200K Ethereum grant.**

### PT4 — "Web MCP is too early — Chrome 146 isn't even mainline"

**Why it looks scary:** Web MCP is flag-gated; users have to enable it manually.

**Why it's fine:** Generator emits Web MCP code OFF by default. The flag turns it on. When Web MCP goes mainline (likely Q4 2026 - Q1 2027), every project that already used our generator gets a free upgrade. **We don't bet on Web MCP being mainline at v0.1 ship; we bet on it being mainline by v0.3.**

### PT5 — "FastMCP is in Python; we're Node-first; we lose the Python audience"

**Why it looks scary:** Python has the deepest "thing I want my agent to use" catalog (SQLAlchemy / pandas / boto3 etc.).

**Why it's fine:** Web3 ecosystem code is overwhelmingly TS/JS — viem, wagmi, xrpl.js, ripple-py exists but is much smaller. Our XRPL + Flare bundling is TS-first by ecosystem reality. Python users can use FastMCP for their pandas pipelines and our generator for their Web3 surfaces. **Different specializations; not zero-sum.**

## 5 Elephants (unspoken worries)

### E1 — Are we adding a 7th product to the portfolio when bd-team is already stretched?

**Why it's an Elephant:** OpenLoop (Sui) + arb-loop (EVM) + n-payment (multichain) + OpenX (cognitive memory) + Kinetic (prediction-cards on Somnia) + bd-team itself + now `mcp-generator` = 7 surfaces for a 1-person operation.

**Why it's manageable:** `mcp-generator` is **not a product** — it's a distribution mechanism for the products we already ship. Every generated MCP server pulls in n-payment + xrpl-builder + payment-skill, multiplying their downloads. It's an amplifier, not a 7th front.

**Action:** Frame the v0.1 release explicitly as "n-payment + xrpl-builder + payment-skill distribution channel" rather than "new product." Update READMEs accordingly.

### E2 — Does this dilute the Tequ playbook (XRPL-only) we locked in 2026-06-11?

**Why it's an Elephant:** The Tequ session said "Vietnamese-language XRPL-only specialization." Adding Flare seems to dilute.

**Why it's fine:** The Tequ playbook is about earning a seat at XRPLF + Xahau orgs through community contribution. Adding Flare doesn't compete with that — Flare is a different community + different grant pipeline. The two pipelines are **independent revenue streams** that share a common skill (mcp-generator). Tequ himself shipped on Xahau too — multi-network is fine.

**Action:** Keep the 2026-06-11 XRPL anchor pipeline running independently; mcp-generator joins it as an additional anchor (Anchor D in the original Tequ plan), not a replacement.

### E3 — Are we over-promising on the "60-second pitch"?

**Why it's an Elephant:** First-time users will hit corner cases — auth mis-config, deploy failures, dependency conflicts. The 60-second number is aspirational.

**Why it's worth flagging:** Every demo failure compounds over the first 30 days. We need (a) realistic expectation-setting in the README ("60-90 seconds in the happy path; 5-10 minutes for first-time setup"), (b) a Day-1 blocking-issue Discord channel, (c) one community member volunteer for fast-help in v0.1.

**Action:** README hedges to "60 seconds in the happy path; first-time setup includes credential prompts that may take 5-10 minutes." Discord set up Day-1.

### E4 — Will Roman Thpt take this as competition rather than collaboration?

**Why it's an Elephant:** Roman authored XLS-547 + maintains `RomThpt/mcp-xrpl`. Our generator using his MCP as stdlib could read as us "wrapping his work and taking the credit."

**Why it should be fine:** We attribute every imported tool to its origin (`xrpl-builder` for ours; `RomThpt/mcp-xrpl` for his when imported); we offer co-maintenance status; we cite him in every Substack post. The Tequ playbook from 2026-06-11 already has us reaching out — this strengthens that DM rather than introducing a new ask.

**Action:** Day-1 DM is explicit: *"I want to use your `RomThpt/mcp-xrpl` as one of the stdlib options in my generator (with attribution). Co-maintainer status if you're up for it. If not, I'll respect that and not import."* — opt-in not opt-out.

### E5 — What if the entire MCP standard gets superseded by something better in 12 months?

**Why it's an Elephant:** A2A protocol (Google) + MCP (Anthropic) + MCP-X (proposed) + agent-to-agent specs are all jockeying. A 24-month bet on MCP could age poorly.

**Why it's manageable:** We design the manifest schema as **protocol-neutral** — the manifest describes "what tools exist + their semantics + their pricing"; the **emitter** translates to MCP. If A2A wins, we add an `--a2a` emitter target (~10% LOC delta) and the same manifest produces A2A-compatible code. Specialization in tooling + agnosticism in protocol is the durable bet.

**Action:** v0.1 ships MCP-only emitter; v0.2 (Q1 2027) adds A2A or whatever wins; manifest schema stays stable.

## Net pre-mortem verdict

5 Tigers — all mitigated within sprint scope.
5 Paper Tigers — none disqualifying.
5 Elephants — all addressable; E1 + E4 require explicit positioning work in messaging.

**GO.** Sprint **Sep 8-15, 2026** confirmed. v0.1.0 ships **Sep 15**. Wave 9 + Flare grant submissions Sep 18. Substack #12 publishes Mon Sep 21. Vietnamese tutorial slots into Anchor C (XRPL Tequ pipeline) Week 6.

## Ship/no-ship gate at Day-7 of sprint

If by **Sep 15 EOD** any of the following are not true, defer the v0.1.0 release by 7 days and re-evaluate:

- [ ] `manifest.yml` schema published with zod parser + 8 working examples
- [ ] Init wizard creates 3 distinct project types (XRPL paid, Flare paid, generic free)
- [ ] At least 1 reference deployment (`xrpl-mpt.phamnim.dev/mcp` or `flare-fxrp.phamnim.dev/mcp`) is live
- [ ] Token-cost audit report runs and matches the headline numbers within 10% variance
- [ ] Smoke tests pass on the 3 distinct project types
- [ ] Substack draft + Vietnamese tutorial outline both ≥80% complete
- [ ] At least 1 of the 3 Day-1 DMs (Roman / Tara / Flare DevRel) has received a reply

If 5 of 7 are green, ship. If 4 or fewer, defer 7 days.
