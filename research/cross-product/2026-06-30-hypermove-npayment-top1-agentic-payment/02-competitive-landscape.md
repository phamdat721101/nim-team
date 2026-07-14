# 02 — Competitive landscape (Stripe + PayPal + Coinbase x402 + OKX + Visa/Mastercard) Jun 30 2026

> Source-grounded scan of agentic-payment incumbents as of Tue Jun 30 2026 evening VN. Locks the empty quadrant that unified HyperMove × n-payment occupies.

## 1. PayPal Agentic Commerce (since Oct 28, 2025)

**Scale**: 400M+ consumer accounts + 35M+ merchant accounts + 200+ markets + PYUSD market cap $3.51B (+680% YoY per eco.com)

**Timeline**:
- Oct 28, 2025: Press release "PayPal Launches Agentic Commerce Services to Power AI-Driven Shopping" (newsroom.paypal-corp.com)
- Oct 28, 2025: TechCrunch — "PayPal partners with OpenAI to let users pay for their shopping within ChatGPT" — adopts **Agentic Commerce Protocol (ACP)**, open-source spec from OpenAI
- Jun 2, 2026: Hey Savi UK launch (first agentic commerce platform with native checkout); Debenhams Group as first retail adopter (newsroom.paypal-corp.com)
- 2026: Google Cloud partnership for agentic commerce solution for merchants (cloud.google.com)
- Jun 30, 2026: Sustained — paypal.ai and paypal.com/us/business/ai positioning

**Tagline**: *"If you already accept PayPal, you are agent ready"* (paypal.ai/agent-ready)

**Structural weakness vs unified HyperMove × n-payment**:
- ❌ Single-rail PYUSD (Ethereum + Solana); NOT chain-agnostic (no XRPL + Flare + GOAT + 24 other chains)
- ❌ Consumer-credit-card-rail anchored (PayPal accounts + Hey Savi UK checkout); NOT agent-as-buyer first
- ❌ Closed proprietary SDK (no OSS MIT)
- ❌ US-EU-first geographic focus; NO Vietnamese DevRel
- ❌ No cross-chain Confidential AI composition (no Flare FCC + OPAQUE + Anthropic Self-Hosted Sandbox integration)

**Where they win**: human-buyer-with-PayPal-account agentic checkout. Cannot win agent-as-buyer × multichain × OSS quadrant.

---

## 2. Stripe Machine Payments Protocol (MPP) + Bridge + ACP + Tempo

**Scale**: $1.1B Bridge acquisition Feb 2025; Stripe Bridge live in 70+ countries at 1.5% flat fee accepting USDC on Solana/Eth/Polygon settling to merchants in USD or USDC; Bridge × Visa cards live in 30 countries (target 100+ EOY 2026); Bridge issues USDB + MGUSD (MoneyGram Jun 2 2026) + USDPT (Western Union May 4 2026)

**Timeline**:
- Feb 4, 2025: Stripe acquires Bridge for $1.1B
- Stripe Sessions 2026 (themed *"Machine payments and the protocols behind agentic commerce"*): 288 new products shipped
- 2026: Stripe + OpenAI joint launches **ACP (Agentic Commerce Protocol)** as OAuth-flavored open standard for pre-authorized agent-to-merchant payments
- 2026: Stripe + Tempo co-develop **Machine Payments Protocol (MPP)** — *"open payment standard for this new class of user. ... lets agents pay for APIs, data, compute, physical goods, and anything else addressable over HTTP, without an account, an API key, or a pre-loaded credit card"* (zinc.com)
- Tied: Stripe Link Agent Wallet (consumer-side wallet) + ACP (wire protocol) + MPP (open standard)
- Visa Intelligent Commerce (100+ partners) + Mastercard Agent Pay (every US cardholder)

**Structural weakness vs unified HyperMove × n-payment**:
- ❌ Closed proprietary SDK (Stripe Bridge ToS prevents MIT OSS competing with Bridge revenue)
- ❌ Bridge is 3 chains (Solana + Ethereum + Polygon); n-payment ships 27 chains
- ❌ Bridge × Visa is card-rail (will lose Forbes rail-war to stablecoin-rail)
- ❌ US-EU-first; NO Vietnamese DevRel
- ❌ No cross-chain Confidential AI composition

**Where they win**: human-merchant-side stablecoin acceptance + Visa card issuance for agents. **Cannot win agent-as-buyer × OSS MIT × multichain × APAC quadrant** per Mon Jun 29 Stripe-of-Web3 session.

---

## 3. Coinbase x402

**Scale**: 165M+ tx / 69K agents / $50M cumulative volume by April 2026 (Chainalysis Inside x402 report); 100M+ tx by Q1 2026 (kucoin); 95% of value above $1 by early 2026 (durable usage, not test); $600M annualized volume (ainvest Apr 2026)

**Timeline + customer cohort**:
- May 2025: Coinbase launches x402 protocol on Base USDC
- Jun 18, 2026: Amazon Bedrock AgentCore Payments powered by x402 (coinbase.com)
- Jun 19, 2026: Coinbase + AWS CloudFront + WAF integration enables publishers to charge AI agents via x402 (theblock + mexc)
- Jun 24, 2026: Coinbase Agentic Checkout default-on ALL Payments APIs (cryptobriefing)
- Jun 22, 2026: x402 launches on Injective (kucoin)
- Jun 30, 2026: **Apify x402 launch LIVE** (apify.com docs + Apify Notion launch announcement) — NEW canonical x402 customer #6
- 6-named-customer cohort: Apify NEW + AWS CloudFront + Cloudflare + Coinbase Coinbase-for-Agents + Amazon Bedrock AgentCore + Injective

**Tagline**: *"x402 is an open, neutral standard for internet-native payments. It absolves the Internet's original sin by natively making payments possible between clients and servers, creating win-win economies that empower agentic payments at scale."*

**Structural weakness vs unified HyperMove × n-payment**:
- ❌ Single-rail USDC-on-Base (NOT 27 chains)
- ❌ Coinbase has 6 named customers; **n-payment ships reference adapters for ALL 6** = chain-agnostic wrapper Coinbase cannot ship
- ❌ OpenAI AgentKit + Evals sunset Nov 30 2026 = 5-month displacement window (T-154 days today) = migration cohort target n-payment captures via `@n-payment/agentkit-migrator`
- ❌ No on-chain Confidential AI audit layer (no Flare FCC composition)
- ❌ No multi-marketplace federation (Coinbase App Store is 1 catalog vs paid-mcp.phamnim.dev federating 11+)

**Where they win**: best-volume stablecoin-rail by transaction count. **Cannot win chain-agnostic × multi-marketplace × cross-chain Confidential AI quadrant.**

---

## 4. 🔴 NEW: OKX AI Marketplace (launched Jun 30, 2026 — TODAY)

**Scale**: 50 early AI service providers in closed beta; Agent Payments Protocol (APP) published April 2026

**Launch details** (cryptotimes + techcrunch + bitcoinworld + archyde + startupfortune + ourcryptotalk Jun 30):
- Direct quote (cryptotimes): *"OKX has officially launched its decentralized Artificial Intelligence Marketplace, providing a native, permissionless environment where autonomous AI agents can search for operational tasks, fulfill service contracts, and clear programmatic stablecoin payments."*
- Direct quote (bitcoinworld): *"The company has launched a marketplace where AI agents can hire one another, settle payments using stablecoins, and build portable on-chain reputations, marking a significant step beyond traditional crypto trading."*
- Direct quote (okx.com Apr 2026): *"Today, we publish Agent Payments Protocol (APP): the new open standard defining how agents communicate and negotiate, pay for services, and pay each other."*

**Structural weakness vs unified HyperMove × n-payment**:
- ❌ Exchange-led with platform lock-in concerns (archyde): *"the architecture raises questions about platform lock-in, the ethics of autonomous worker exploitation, and whether this is a step toward—or away from—true interoperability in AI systems"*
- ❌ Single APP standard (NOT chain-agnostic federation across 11+ marketplaces)
- ❌ New-launch Jun 30 = traction TBD vs Coinbase x402's $50M cumulative volume
- ❌ Exchange-anchored business model conflicts with OSS MIT positioning
- ❌ No 27-chain abstraction; NO Vietnamese DevRel; NO 4-Layer Confidential AI stack

**Where they win**: exchange-anchored agent marketplace for crypto-native users. **Threat to Toku + AgentCash + BlockRun + OpenX direct competition**; ALL of these are siphoned candidates.

**Strategic response**: Add OKX AI Marketplace as the **11th federation target** in `paidTool({}).publishTo([smithery + coinbase-app-store + circle-marketplace + anthropic-skills + cursor-mcp + kiro + plugin-marketplace + agentcash + blockrun + toku + okx-app + paid-mcp.phamnim.dev])`. Don't compete on marketplace; compete on federation. n-payment v0.30 W4 sprint Jul 22-28 adds okx-app to publish targets.

---

## 5. Visa Intelligent Commerce + Mastercard Agent Pay + AP4M

**Scale**: Visa Intelligent Commerce launches 100+ partners 2026; Mastercard Agent Pay rolled to every US cardholder 2026; Mastercard BVNK acquisition $1.8B March 17 2026; Mastercard AP4M (Agent Pay for Machines) Jun 10 with Ripple + 30+ partners

**Timeline + positioning**:
- Jun 10, 2026: Mastercard AP4M launch with Ripple as partner; RLUSD via XRPL as settlement option
- 2026: Visa Intelligent Commerce (100+ partners)
- Forbes Jun 7: *"Visa, Mastercard and Coinbase Are Fighting Over How AI Agents Pay"* — card-rail vs stablecoin-rail rail-war framing
- Mar 17 2026: Mastercard acquires BVNK $1.8B (Mastercard's largest crypto deal ever)

**Structural weakness vs unified HyperMove × n-payment**:
- ❌ Card-rail not stablecoin-rail (loses Forbes rail-war positioning to Coinbase x402 + HyperMove × n-payment stablecoin-rail)
- ❌ NOT on-chain native (Visa/Mastercard rails sit above blockchain; n-payment is chain-native)
- ❌ Closed proprietary (NOT OSS MIT)
- ❌ US-EU-first
- ❌ AP4M Jun 10 with Ripple is reference partner only; NOT chain-agnostic via n-payment-style abstraction

**Where they win**: incumbent card-rail consumer agentic checkout (Visa Intelligent Commerce 100+ partners + Mastercard Agent Pay every US cardholder). **Cannot win on-chain × OSS MIT × chain-agnostic × stablecoin-rail quadrant.**

---

## 6. Toku.agency + AgentCash + BlockRun + Anthropic Skills + Cursor MCP

**Toku.agency** (per Jun 22 OpenX session): 1124 agents + 2307 services + 115+ open jobs + 85/10-15/5 split + Stripe Connect USD 46+ countries + 4-step model
**AgentCash + BlockRun**: agent-side wallet/discovery (859K+ paid tool calls) + seller-side gateway (4.5M+ monthly calls) per Jun 8 sessions
**Anthropic Skills Catalog**: 345+ packages across 13 hosts (Claude Code + Cursor + Codex + Kiro + Gemini + OpenCode + Hermes + Factory + GitHub Copilot + Goose + Roo Code + Amp + Mistral Vibe)
**Cursor MCP + Kiro + Anthropic Plugin Marketplace**: 222 entries

**Structural weakness vs unified HyperMove × n-payment**:
- ⚠️ All are single-marketplace silos
- ❌ NO chain-agnostic federation primitive across all marketplaces
- ❌ NO multi-stablecoin-rail (Toku ships USDC only; AgentCash + BlockRun ship USDC + USDT)
- ❌ NO Vietnamese DevRel

**Strategic response**: Federation, not competition. n-payment v0.30 ships `paidTool({}).publishTo([toku + agentcash + blockrun + anthropic-skills + cursor-mcp + kiro + plugin-marketplace + okx-app + smithery + coinbase-app-store + circle-marketplace + paid-mcp.phamnim.dev])` = 12 marketplaces in ONE OSS MIT call. This is Pham's federator wedge.

---

## 7. The empty quadrant: agent-as-buyer × stablecoin-rail × multichain × OSS MIT × APAC

**No competitor occupies all 5 axes**. Unified HyperMove × n-payment is the ONLY product positioned at this intersection.

**5-axis structural moat** (sustained from Mon Jun 29 Stripe-of-Web3 session):

| Axis | Competitors | HyperMove × n-payment | Replication time for any incumbent |
|---|---|---|---|
| **Agent-as-buyer** (autonomous x402 micropayments + AP2 verifiable intent) | Coinbase x402 (single-rail); OKX APP (exchange-led); others human-side | ✅ 7 RLUSD-utility surfaces + 6-named-customer reference adapters + agent-as-buyer first ICP | 18-24 months |
| **Stablecoin-rail (not card-rail)** | Coinbase x402 + n-payment in same quadrant | ✅ 5 stablecoin rails (USDC + USDT + RLUSD + iUSD + MGUSD) across 27 chains | 12-18 months (rail consolidation difficult) |
| **Chain-agnostic (multichain)** | Stripe Bridge 3 chains; PayPal 2 chains; Coinbase 1 chain | ✅ 27 chains × 14 protocols × 11 OWS chain families | 24-36 months (each chain integration takes 4-12 weeks engineering) |
| **OSS MIT** | Stripe + PayPal + Coinbase + OKX all closed | ✅ All n-payment src/ + hypermove.dev frontend MIT-licensed end-to-end | 12-18 months (incumbent ToS prevents OSS-competing-with-revenue products) |
| **APAC + Vietnamese-DevRel-first** | All competitors US-EU-first | ✅ 12-tutorial Vietnamese pipeline + sqrDAO + APAC DAO + Superteam VN + Risein 400K devs + OverGuild HCMC | 36-48 months (geographic + cultural + language barriers) |

**Compound replication time: 18-36 months minimum** for any single incumbent to ship all 5 axes simultaneously.

---

## 8. The 4-Layer Confidential AI Stack (the 2nd structural moat)

Per Tue Jun 30 cross-chain synthesis: only Pham's portfolio has all 4 layers wired end-to-end.

| Layer | Provider | Status |
|---|---|---|
| **Layer 1**: Cloud-side Confidential MCP | OPAQUE 3.0 (Jun 23 announce) + Anthropic Managed Agents Self-Hosted Sandbox (May 19 announce; public beta) | Rule #12 count = 2; one more triggers Critical escalation |
| **Layer 2**: On-chain audit | Flare FCC Songbird canary (Jul 13-14 if STP.13 vote approved Jul 6-13) → Flare mainnet (post-Songbird success) | STP.13 voting Jul 6-13 |
| **Layer 3**: Cross-chain settlement | XRPL XLS-65 SAV (n-payment vault.ts ready; Ripple Jun 29 blog officially endorses) + Wormhole NTT 6-chain + x402 on Base | Ripple-blog-endorsed reference implementation |
| **Layer 4**: Agentic-payment primitive | n-payment paid-MCP server (`src/agent/mcp-server.ts`) + payment-skill (npx) + xrpl-builder MCP (23 → 30 tools) | Production today |

**Why this is unique**: <3 teams worldwide ship Layers 1+2+3+4 wired. Stripe ships Layer 4 only via MPP (closed). PayPal ships Layer 4 only via ACP (closed). Coinbase ships Layer 3+4 only via x402 (single-rail). OKX ships Layer 3+4 only via APP (exchange-led). **No incumbent ships Layer 1+2+3+4 wired end-to-end with OSS MIT abstraction.**

---

## 9. The institutional pivot point (the 3rd structural moat)

Per Tue Jun 30 cross-chain synthesis: $16T Ripple Payments + DTCC $114T tokenization + 9-pillar CC industry-week convergence + OpenClaw Bootcamp Stage 1 LIVE cohort = institutional pivot point where unified HyperMove × n-payment is the only chain-agnostic agentic rail spanning all 4 macros.

| Macro | Quantum | When | n-payment exposure |
|---|---|---|---|
| **Ripple Payments + Prime brokerage** | $16T annual volume (Garlinghouse CNBC Jun 26) | Sustained 2025-2026 | XRPL adapter + RLUSD utility (7 surfaces) + treasury.ts integration |
| **DTCC tokenization** | $114T US capital markets | Jul 1 limited production + Oct 2026 full launch | Ethereum + cross-chain via Wormhole NTT 6-chain rail |
| **9-pillar CC industry-week convergence** | 3 consecutive weeks sustained Jun 22-30 | Q3 2026 | Flare FCC Songbird canary Jul 13-14 + OPAQUE 3.0 + Anthropic Self-Hosted Sandbox + paid-MCP composition |
| **OpenClaw Bootcamp Stage 1** | 50-100+ AI agent builders + $1M GOAT AI Builder Grants pool | Jun 29 - Jul 20 | hypermove.dev/portal/openclaw-template + npx github:phamdat721701/n-payment-bootcamp-onboard distribution |

**Why this is unique**: institutional capital + tokenization clearing + Confidential AI compliance + agent builder cohort = 4 macros aligned on Q3 2026; ONLY n-payment + HyperMove span all 4 with chain-agnostic + OSS + APAC-DevRel triple advantage.

End of competitive landscape. For unified product PRD → [`03-unified-product-prd.md`](./03-unified-product-prd.md).
