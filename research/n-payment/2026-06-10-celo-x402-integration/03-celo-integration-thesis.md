# 03 — n-payment × Celo Integration Thesis

**Generated:** 2026-06-10
**Position:** locked. The integration ships in v0.25.0 between Jul 7 → Jul 16 2026.

---

## The locked thesis

> *Circle minted the dollar. Mento minted the world. Celo built the only L2 where an AI agent pays for an API in USDC and pays the gas in the same USDC — one balance, one transaction, sub-cent fees, one-second finality, ERC-8004 identity already on-chain. n-payment is the only agentic-payment SDK that exposes that primitive — `fetchWithPayment(url)` on Celo means the agent never holds CELO, never bridges, never fails for "out of gas," and qualifies for Celo Citizenship after 10 000 calls.*

---

## The three "first-and-only" claims

### Claim 1 — First agentic SDK with native fee abstraction

**The market position:** As of June 10 2026, no other agentic-payment SDK ships a chain-aware `feeCurrency` injection. Coinbase MCP, AgentCash, BlockRun, thirdweb x402, Olas, Stripe Agent Toolkit — all require the agent to hold the chain's native gas token in addition to its payment asset.

**The math** (single API call, $0.01 USDC payment, on Celo mainnet):

| Step | Without fee abstraction | With fee abstraction (n-payment v0.25) |
|---|---|---|
| Agent holds CELO for gas? | YES (must rebalance) | NO |
| Agent gas-cost path | Swap USDC → CELO (1-3% slippage) → pay gas | Direct: pay gas in USDC, no swap |
| Settlement leg | EIP-1559 tx, gas in CELO | CIP-64 tx, gas in USDC |
| Net cost (gas) | ~$0.001 (CELO) + 1-3% swap fee on rebalance | ~$0.001 (USDC) |
| Net cost (payment) | $0.01 USDC | $0.01 USDC |
| Total | $0.011 + ~$0.0003 amortized swap | $0.011 |
| Failure modes | "out of CELO" (silent gas exhaustion) | none |

**Why this is durable:** CIP-64 is a chain-protocol primitive. A competitor SDK must not just add Celo support but also add CIP-64 transaction support — which means they must use a viem version with CIP-64, run a non-trivial CELO/USDC oracle mapping, and implement adapter-address resolution. **Most won't bother because Celo is "just one chain."** That's the moat.

**Competitive copy time:** ~2 weeks for thirdweb to add (they already have viem + Celo support, just need the wrapper). Probability they add it in 90 days: medium. Mitigation: ship first, contribute it back to thirdweb upstream as PR.

### Claim 2 — First SDK with built-in Celo Agent Visa attribution

**The market position:** Agent Visa is brand-new (May 2026 launch via Self.xyz). No SDK today exposes "you have N transactions toward Citizenship" as a developer-visible metric. Yet Celo Core Co. funding tiers are tied to it — Work tier = 1K tx + Self ID, Citizenship = 10K tx OR $15K vol.

**The math** (lighthouse agent shipping on n-payment v0.25, 90-day plan):

| Day | Cumulative tx | Cumulative volume (USD) | Tier reached |
|---|---|---|---|
| 1 | 1 | $0.01 | Tourist |
| 7 | ~50 | $0.50 | Tourist |
| 14 | ~500 | $5 | Tourist |
| 30 | ~3 000 | $30 | Work (assuming Self ID provisioned by Day 7) |
| 60 | ~7 500 | $75 | Work |
| 90 | ~15 000 | $150 | **Citizenship** (passes 10K tx criterion) |

This assumes a sustained ~10 tx/min cadence for one agent — easily achievable for a marketing or research agent making cheap API queries (per-tweet research call at $0.005-0.01).

**Why this is durable:** The Agent Visa is **chain-specific to Celo** — it's a Celo Core Co. program. Other chains can copy the *concept*, but the program lives on Celo. Our role is to make the metric visible and the criteria automatic. **Competitive copy time:** instant if any competitor wants to. **Mitigation:** ship first AND make it a reputational symbol — **n-payment-powered agents are the first ones to hit Citizenship**.

### Claim 3 — First SDK with composable Mento corridor

**The market position:** No agentic SDK today routes Mento local-currency stables (cKES, cREAL, eXOF, etc.) → USDC. Yet:
- 16M+ MiniPay wallets hold local stables.
- 25 Mento stablecoins are live.
- Mento Broker quotes are sub-second on-chain.
- Real-world merchants want USDC; real-world consumers want their local currency.

**The math** (consumer pays cKES, merchant wants USDC):

| Without n-payment Mento corridor | With n-payment v0.25 |
|---|---|
| Consumer manually swaps cKES → cUSD on Mento UI (~30s + fee) | One `fetchWithPayment(url, { sourceAsset: 'cKES' })` call |
| Then sends cUSD → USDC via Mento or Uniswap (~30s + fee) | Mento corridor selects path (Mento Broker direct, or via USDm intermediate), settles in one user signature |
| Then signs x402 authorization | (continues into the same flow) |
| Total UX steps | 4 user signatures, 3 dialogs | 1 signature |
| Total time | ~90 s | ~3 s |

**Why this is durable:** This is *infrastructure work that nobody builds because each chain's corridor is different*. A competitor must understand Mento's exotic stable issuance, run the on-chain Broker integration, and ship a 14-month corridor map (asset × asset → path). **Competitive copy time:** ~6 weeks for a serious competitor. **Mitigation:** make it OSS, document it on Celopedia.

---

## What this thesis predicts

If we ship v0.25 by Jul 16 2026 with all three primitives:

1. **By Jul 23:** Frontier Pool application submitted with a working demo agent. Probability of approval: medium ($25K USDm).
2. **By Aug 9 (Day 30):** 5 lighthouse agents live, all on `fetchWithPayment` with Celo. Total volume >$1K. Two agents cross Work Visa threshold.
3. **By Sep 8 (Day 60):** First Citizenship-eligible agent. Substack #6 ("Why Celo's fee abstraction is the only chain primitive that actually matters for AI agents") published.
4. **By Oct 8 (Day 90):** ≥1 agent at Citizenship tier (10K tx). Direct Celo Core Co. follow-on funding ask via Agent Visa Citizenship benefits. n-payment cited as the canonical Celo agentic SDK in Celopedia's `ai-agents.md`.

If we don't ship v0.25 by Jul 16: **the window is open**. Competitor copy time on the fee-abstraction primitive is ~2 weeks. So a delay from Jul 16 to Aug 1 invites thirdweb (most likely) to ship it first. The window closes hard on Aug 30.

---

## Where this fits in the n-payment roadmap

| Version | Date | Killer feature |
|---|---|---|
| v0.21 | Jun 4 2026 | Stellar MGUSD + multi-stable + KYA |
| v0.22 | Jun 6 2026 | RLUSD multichain via Wormhole NTT (5 EVMs) |
| v0.22.1 | Jun 8 2026 | XRPFi unified corridor (XRP ↔ FXRP ↔ RLUSD) |
| v0.23 | Jun 7 2026 | iUSD on Initia + Cosmos-SDK + LayerZero OFT + self-funding agent loop |
| v0.24 | Jul 6 2026 (target) | XRPL AMM v2 (XLS-547) curve-aware routing + CL Position SDK |
| **v0.25** | **Jul 16 2026 (target)** | **Celo x402 + native fee abstraction + Mento corridor + Agent Visa attribution** |
| v0.26 | Aug 2026 (candidate) | hosted Celo MCP Server / multi-agent Citizenship harness / Stellar MoneyGram off-ramp polish |

**Pattern recognition:** Every v0.21+ has shipped a chain-specific primitive that the chain's foundation can directly fund:
- v0.21 → SCF #44 (Stellar)
- v0.22 → XRPL Grants Wave 8 + Wormhole Foundation
- v0.23 → Initia Foundation + LayerZero Mosaic + Cabal/Agora/Echelon
- v0.24 → XRPL Grants Wave 9 + Ripple Ventures + Flare + Doppler
- **v0.25 → Prezenti Frontier Pool + Celo Core Co. (via Agent Visa Citizenship) + Self.xyz partnership + thirdweb co-marketing**

The cumulative grant pipeline across v0.21-0.25 is **$300K–$500K**, against ~280 hours of cumulative engineering. This works because each chain's foundation is independently funding "the first agentic SDK on our chain" — we don't compete for the same dollars.

---

## What success looks like (locked)

- **Day 7 (Jul 16):** v0.25.0 published to npm. Demo on `mcp-service-gateway.vercel.app` showing a Celo agent paying for an API and the gas in the same USDC, with Celoscan trace links proving fee abstraction.
- **Day 14 (Jul 23):** Frontier Pool application submitted. Substack opener thread published on @phamnim. First 1K-tx agent reached.
- **Day 30 (Aug 9):** 5 lighthouse agents live. Total Celo volume >$1K. ≥2 agents at Work Visa tier.
- **Day 60 (Sep 8):** Frontier Pool decision. Substack #6 published. Volume >$5K. ≥1 agent within striking distance of Citizenship.
- **Day 90 (Oct 8):** ≥1 agent reaches Citizenship. Direct Celo Core Co. ask. Substack #7 retro published. n-payment cited in Celopedia's `ai-agents.md`.

---

## Locked positioning lines (for use in PR / Substack / pitch)

**The hero line:**
> "Celo built the only L2 where an AI agent pays in USDC and pays the gas in USDC. n-payment is the only SDK that exposes that primitive."

**The reflexive-loop line:**
> "Every fetchWithPayment call on Celo earns the agent a step toward Citizenship. We turn the API call into a credentialing event."

**The composability line:**
> "16 million MiniPay wallets hold local-currency stables. n-payment's Mento corridor turns any of them into a USDC payment to a US merchant in one signature."

**The technical line:**
> "1 600 lines of new TypeScript. Two new chain entries. One new transactor that wraps viem's CIP-64. Three new helpers (Mento corridor, Agent Visa tracker, ERC-8004 wiring). v0.25 is the smallest, sharpest version-bump in n-payment's history."

**The strategic line:**
> "Each chain we add is a foundation that funds 'the first agentic SDK on our chain.' Celo is the fifth chain in 60 days. Cumulative grant pipeline is $300K–$500K against ~280 hours. The thesis works because foundations don't compete for the same dollars — they compete for the same agents."
