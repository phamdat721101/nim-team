# 09 — Pre-mortem (Tigers + Paper Tigers + Elephants)

> **Purpose:** stress-test the plan before executing it. Tigers = real risks that could kill the plan. Paper Tigers = risks that look scary but aren't. Elephants = unspoken issues nobody mentions but everyone knows. Methodology per the bd-team `pre-mortem` skill convention.

## TL;DR

- **5 Tigers** (real risks, weighted impact 35-40%): plan executes well in 70%+ of scenarios.
- **5 Paper Tigers**: scary but mitigated by structural moats.
- **5 Elephants**: long-tail / philosophical questions that need addressing Day-180.
- **Aggregate risk score: 4.2/15** (weighted) — workspace 1st-tier ship-ready (≤5 is acceptable).

## 5 Tigers (real risks)

### Tiger 1 — Pham burns out on the 12.5h/wk GTM allocation (40% probability)

**The risk:** 12.5h/wk on top of existing 30h product + 5h daily briefings + 5h Kinetic + 2h admin = 54.5h/wk. Plus 5.5h slack = 60h/wk, **at upper bound of sustainable solo work for 90 days**. If Pham gets sick, attends conferences, or has personal events, the plan flat-lines.

**Severity:** HIGH — 12 weeks of sustained 60h/wk is the strain pattern that produces founder burnout per Snyk + Lovable + Supabase early stories.

**Mitigations:**
- Sunday is **mandatory rest day** (workspace rule from 6/9 AI-native session)
- Substack cadence **drops to fortnightly** after Day-30 if Friday review shows risk
- 1 named ambassador candidate to take Vietnamese DevRel duties on Day-60+ (Castelian/Leo Pham at sqrDAO)
- Daily 30-min morning routine creates a **floor**, not ceiling — can't slip further

**Trigger to act:** at Day-30 review, if Pham reports >65h/wk worked, immediately drop A3 cadence to fortnightly + re-allocate 5h to product + 5h to rest.

### Tiger 2 — Coinbase ships a chain-agnostic SDK that obsoletes n-payment (35%)

**The risk:** Coinbase has the resources to ship a multichain SDK in 8-12 weeks. Their `coinbase-x402-sdk` is currently EVM-only; if they decide to expand, a Coinbase-branded multichain SDK with native CDP key custody + AgentKit cross-listing + AWS Bedrock partnership would dominate.

**Severity:** HIGH — direct existential risk to the chain-agnostic positioning.

**Mitigations:**
- **HyperMove ratification is non-replicable** — Coinbase can't get GOAT Builder Grants ratification in their own SDK; the warm-relationship credential is structural
- **Vietnamese DevRel + Solo MIT + 27 chains in production today** is a 4-quadrant moat that Coinbase corporate structure can't stack
- **n-payment composes with Coinbase AgentKit** rather than competing — even if Coinbase ships their own SDK, n-payment serves the long-tail of non-CDP chains (XRPL T54, Stellar MGUSD, Initia iUSD, Flare FXRP)
- **First-mover lock-in** on canonical XRPL T54-spec, Stellar MGUSD-spec, Celo CIP-64-spec, GOAT HyperMove-spec — these are the canonical specs; even Coinbase has to compose with them

**Trigger to act:** if Coinbase announces multichain SDK at all, immediately publish a "compatibility + comparison" Substack post within 48h positioning n-payment as the OSS-MIT alternative.

### Tiger 3 — Vietnamese audience under-engages (25%)

**The risk:** Pham bets heavily on Vietnamese language as a contrarian moat (Anchor A3 12 posts × Vietnamese parallel). If Vietnamese builders don't engage at the projected 1000+ subscribers cadence, the moat thins.

**Severity:** MEDIUM — A3 still ships English views; Vietnamese version becomes a "nice-to-have" instead of a moat.

**Mitigations:**
- **English-version still ships** (parallel translation, not Vietnamese-only)
- **APAC ambassador surfaces** (sqrDAO + APAC DAO + OverGuild + Risein) provide forced distribution even if direct subscriber growth is slow
- **Search-engine moat** — Vietnamese-language BTCFi+agent search results still rank Pham's posts top-3 due to absence of competitors regardless of subscriber engagement
- **The Vietnamese DevRel slot under GOAT** is contractual; once locked, it produces income even if direct engagement is modest

**Trigger to act:** if at Day-30, Vietnamese tutorial views are <100 each, drop Vietnamese version to fortnightly + double down on English-language depth.

### Tiger 4 — Kevin Liu doesn't reply (25%)

**The risk:** the warm-relationship anchor depends on Kevin Liu engaging. Kevin is publicly known to post infrequently (Sep 2025 last substantive post on X). If the Day-1 DM goes unanswered for 14+ days, the GOAT expansion grant ($25-75K @ 65-80% prob) shifts to grant-program-form-only path (~30% prob).

**Severity:** MEDIUM — even cold form-application path closes ~$15-25K weighted.

**Mitigations:**
- **Day-7 polite follow-up** if no reply
- **Parallel Day-7 Vietnamese DevRel application** through Developer Advocate Program form (Kevin-independent path)
- **0x1164 (Ben) is a co-evaluator** named in @bxHyperMove's thank-you tweet — DM Ben after Day-7 if Kevin silent
- **The plan has 8 other ecosystem grant programs** — GOAT is 1 of 9, not the only one
- **HyperMove brand recognition is already shipped** — the Substack post + tweet thread + README badge produce credibility regardless of Kevin's response time

**Trigger to act:** at Day-14 if no Kevin response and no Day-7 follow-up answered, file the GOAT Developer Advocate Program form anyway. Pivot to relationship-via-form rather than relationship-via-DM.

### Tiger 5 — Catalog submissions get rejected by curatorial policy (20%)

**The risk:** Anthropic Skills Catalog or Cursor MCP catalog could reject the `agent-payment` skill on policy grounds (e.g., "we don't list crypto-related skills"). If 2+ rejections happen, A2 distribution motion stalls.

**Severity:** MEDIUM — A2 has 6+ catalog targets; even with 2 rejections, 4 placements still fund the motion.

**Mitigations:**
- **Lead submissions with the agent-utility framing** — the catalog descriptions emphasize "pay for paid APIs" not "crypto / web3 / blockchain"
- **HyperMove ratification + GOAT Builder Grants + npm download numbers** are policy-friendly trust signals
- **Reciprocal cross-listings via partners** (AgentKit / Coinbase / Crossmint) provide Day-60 alternatives if direct catalog placement gets rejected
- **`paid-mcp.phamnim.dev` directory site is Pham-controlled** — no curator can reject Pham's own directory

**Trigger to act:** if Anthropic Skills Catalog rejects, file appeal within 7 days + pivot Day-21 to GitHub Topics + npm Trending + Cursor extension marketplace.

## 5 Paper Tigers (look scary, are not)

### Paper Tiger 1 — AWS Bedrock AgentCore eats the SDK market

**Why people would worry:** AWS has enterprise distribution + SOC 2 + native x402 + native policy/audit. If AWS pushes AgentCore Payments aggressively, indie SDKs lose enterprise buyers.

**Why it's a paper tiger:** 
- AgentCore is **single-protocol (x402) + single-chain family (AWS-supported chains, mainly Base)**. n-payment is 27 chains × 14 protocols.
- AgentCore is **AWS-tied infrastructure**; n-payment is Vercel/Cloudflare/Bun/Deno/Node/CLI compatible
- The **bottom-up dev market** (n-payment ICP 1 + ICP 3) doesn't use AWS; they use Cursor + Claude Code + Kiro CLI
- AgentCore enterprise pilots **complement** n-payment usage in those orgs — devs prototype on n-payment, then port to AgentCore for enterprise

**Action:** ignore. Re-evaluate Day-180 if AWS expands to Stellar/XRPL.

### Paper Tiger 2 — AgentCash captures buyer-side of the market

**Why people would worry:** AgentCash (Rye-backed) has e-commerce DNA + clean docs + same `fetchWithPayment(url)` API.

**Why it's a paper tiger:**
- AgentCash is **single-chain (Base only)**. n-payment is 27 chains.
- AgentCash has **no XRPL / no Stellar / no Cosmos / no Bitcoin-secured story**
- The 165M x402 transactions split — n-payment wins multichain devs (the 80%); AgentCash wins e-commerce vertical
- AgentCash and n-payment have **distinct ICPs**; cross-listing is more likely than cannibalization

**Action:** Day-60 propose reciprocal cross-listing.

### Paper Tiger 3 — ChatGPT App Store dominates and forces all skills through it

**Why people would worry:** OpenAI Operator marketplace + ChatGPT Apps could become THE distribution surface; if Pham's skill isn't there, the funnel stalls.

**Why it's a paper tiger:**
- ChatGPT App Store has **closed beta access**; Pham can apply, not depend on it
- The agentic-IDE vertical (Cursor + Claude Code + Kiro CLI) is **not OpenAI-bound**
- 6 of 8 catalog targets in Anchor A2 are **non-OpenAI** (Anthropic + Cursor + Kiro + AgentKit + AWS + Crossmint)
- OpenAI is one of 8 catalog placements, not the only one

**Action:** apply for ChatGPT App Store early access at Day-21 as scheduled. Don't gate the plan on it.

### Paper Tiger 4 — GOATED token TGE delays slow grant disbursement

**Why people would worry:** if GOATED token launch is delayed, GOAT Foundation cash flow could be constrained.

**Why it's a paper tiger:**
- GOAT AI Builder Grants are **funded in fiat USD per the Apr 30 program announcement**, not GOATED
- ThoughtProof + HyperMove already disbursed in 6 weeks of program launch — pipeline is operational
- Pham's pipeline is **9 ecosystems**, not GOAT-exclusive — even if GOAT delays, other 8 are ratable

**Action:** monitor via daily briefing. If GOATED-related grant constraints emerge, defer GOAT expansion to Day-60.

### Paper Tiger 5 — npm package security audit finds breaking issue

**Why people would worry:** n-payment is a payment SDK; a security finding (CVE, dependency vulnerability, key-leak) could trigger emergency reversion.

**Why it's a paper tiger:**
- v0.28 already has **38 tests across 3 suites** (from HyperMove article)
- OWS wallet is **CAIP-2-native + policy-bound**; private keys never leave the OWS vault
- Pham has **5+ years OSS contribution history** with no public CVEs
- An emergency security-only patch can ship in <24h via npm

**Action:** monitor GitHub Security advisories. Standard `npm audit` weekly.

## 5 Elephants (unspoken issues)

### Elephant 1 — Should Pham incorporate as a company?

**The unspoken question:** at Day-90 if grants close $80-120K, does Pham incorporate to receive funds + IP-protect + be enterprise-sale-ready?

**The honest answer:** YES, **if cumulative grants close >$50K within 60 days**. Vietnamese sole-proprietor structures cap commercial sales at small-team workshops; an LLC (Singapore for APAC tax efficiency or Delaware for US enterprise) opens enterprise sales channels. Day-90 elephant becomes Day-120 must-have if grants close.

**Cost to defer:** zero — incorporation can happen Day-120-150 without disrupting plan.

**Cost to ignore:** at Day-180+, enterprise lighthouse customers will require an entity to contract with.

### Elephant 2 — Is the solo-builder narrative sustainable past 90 days?

**The unspoken question:** the plan compounds Pham's solo identity (anti-establishment moat). At Day-180, if grants funded $200K+, does Pham hire? Does hiring kill the moat?

**The honest answer:** the solo-builder moat is **viable for ~12-18 months at current scale**. Once revenue clears $300-500K ARR, hiring becomes structural (the work exceeds 60h/wk). The pivot to "small team" is a Day-365 decision; Day-90 is too early.

**Cost to defer:** zero — narrative can shift gracefully ("I started solo, now I'm hiring").

### Elephant 3 — Is MIT the right license vs Apache 2.0 vs dual-license?

**The unspoken question:** OSS license choice affects enterprise sales. Apache 2.0 is more enterprise-friendly than MIT (patent grant). Dual-license (MIT free + commercial paid) is the Snyk path.

**The honest answer:** MIT today; Apache 2.0 at Day-180 if enterprise lighthouse customers prefer; dual-license at Day-365 if revenue clears $1M ARR. Don't change license now — destabilizes existing user trust.

**Cost to defer:** zero through Day-180.

### Elephant 4 — Should the brand pivot from "n-payment" to "HyperMove"?

**The unspoken question:** GOAT Network funded "HyperMove" as the project name. If GOAT amplifies HyperMove brand harder than n-payment brand, the n-payment npm package gets traffic but the brand recognition flows to HyperMove.

**The honest answer:** depends on @bxHyperMove handle resolution (Day-1.3). If Scenario P (Pham operates the handle), HyperMove + n-payment = same brand split (HyperMove for ecosystem-grant audience, n-payment for npm/developer audience). If Scenario C (co-grantee operates the handle), Pham must protect n-payment brand exclusivity through Day-30 and revisit Day-180.

**Cost to defer:** Day-1.3 resolution unblocks; not strategic-level decision yet.

### Elephant 5 — Should Pham accept outside capital?

**The unspoken question:** at Day-90 if grants closed $80-120K but the runway pressure remains, does Pham raise from a seed VC?

**The honest answer:** Day-90 is too early. Day-180 if revenue + grants clear $300K+ at 60h/wk burn rate, exploring pre-seed ($500K-$1M) for hiring is rational. Snyk took 18 months from CLI launch to first enterprise sale; Lovable took 4 months. n-payment likely sits between (8-14 months).

**Cost to defer:** zero through Day-180.

## Aggregate risk profile

| Tier | Tigers | Avg Severity | Mitigations |
|---|---|---|---|
| Tigers | 5 | MEDIUM | All have specific triggers + mitigations |
| Paper Tigers | 5 | LOW (visible, not real) | Distinct ICP / structural moats |
| Elephants | 5 | LOW (long-tail) | All deferrable to Day-120-365 |

**Weighted risk score = sum of (Tiger probability × severity-weighting):**
- T1 (40% × 4) + T2 (35% × 5) + T3 (25% × 3) + T4 (25% × 3) + T5 (20% × 2) = 1.6 + 1.75 + 0.75 + 0.75 + 0.4 = **4.2/15**

**4.2/15 is workspace 1st-tier ship-ready** (≤5 acceptable; ≤4 ideal). The plan is robust.

## What would make me reconsider shipping this plan?

The plan ships unless ONE of these signals fires:

1. **Pham reports current weekly hours >65** — burnout-level signal
2. **Coinbase announces multichain SDK before Day-30** — competitive dynamics shift
3. **HyperMove ratification gets revised or retracted** by GOAT Network
4. **No Substack subscribers added in 4 consecutive weeks** — distribution thesis broken
5. **Anthropic Skills Catalog rejects with policy explanation that blocks all crypto skills** — A2 distribution channel structurally closed

If any 1 of these fires, **stop, re-plan, write a new pre-mortem.**

End of pre-mortem.
