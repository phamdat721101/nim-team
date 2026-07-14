# Mon Jul 6 Execution Package — 3-chain Sun Jul 5 signals converted to shippable artifacts

**Session type**: Execution artifacts closing the 3-chain Sun Jul 5 daily-research trifecta (XRPL v4.3 + Flare v3.7-interim + Stellar v4). Translates unified workspace-wide signal-stack into 6 concrete deliverables that Pham executes over Mon Jul 6 - Sun Jul 20 window.

**Owned by**: Pham (bd-team)
**Ships by**: Mon Jul 6, 12:00 UTC (T-14h from this doc)

---

## Files in this package

| # | Artifact | Format | Ship day |
|---|---|---|---|
| 1 | **Mon Jul 6 outreach DM drafts** (6 lanes) | ready-to-send DMs | **Mon Jul 6, 15:00-17:00 UTC** |
| 2 | **Substack #14 (Flare) full 5-pillar outline** | Substack draft outline | **Fri Jul 10 05:00 UTC publish** |
| 3 | **Substack #17 (XRPL) 8-pillar outline** | Substack draft outline | **Wed Jul 8 05:00 UTC OR Sun Jul 13 publish** (post-Protocol 27 vote + DTCC showcase) |
| 4 | **Substack #18 (Stellar) 6-pillar outline** | Substack draft outline | **Sun Jul 20 05:00 UTC publish** (post-DTCC + SCF #44 results known) |
| 5 | **OpenX-S PRD-M OS-4 unblocking status delta** | PRD update note | **Immediate (Mon Jul 6 20:00 UTC)** — update in-tree PRD doc |
| 6 | **n-payment v0.27 (Flare) + v0.28 (Stellar) sprint PRD deltas** | Sprint scope updates | **Immediate (Mon Jul 6 20:00 UTC)** — update in-tree docs |

---

## 1. Mon Jul 6 outreach DM drafts (6 lanes)

**Cadence**: All 6 DMs sent Mon Jul 6 15:00-17:00 UTC (Pham's local afternoon). Each DM is 3 paragraphs, ~150-200 words, ends with a specific ask.

### DM Lane 1 — Flare Foundation grants team (@maxluck95 + @fassko + @ConnorSullie)

**Channel**: X DM (primary) + telegram if available
**Recipient**: Max Luck (Head of Growth) + Kristaps Sprogis (@fassko, developer-hub maintainer) + Connor Sullivan
**Trigger**: STP.13 voting starts today Mon Jul 6; 3-sub-component architecture confirmed (FCC TEE + PMW + FDC V2); PMW dev docs LIVE at dev.flare.network/fcc/overview BEFORE vote

```
Hi Max, Kristaps, Connor — voting day, congrats on the moment.

I'm Pham (n-payment SDK — 8 files, ~84K LOC at src/flare/, HyperMove × 
GOAT-funded Jun 16 2026). Publicly voting yes on STP.13. Loved the 
3-sub-component architecture reveal — especially seeing PMW dev docs 
already LIVE at dev.flare.network/fcc/overview before the vote. The 
cross-chain signing primitive ("XRPL, BTC via smart contract calls") 
is exactly the primitive we've been trying to compose across 27 chains 
via a single fetchWithPayment() call.

For our v0.27 sprint (Sep 1-7), we're scoping a 3-sub-component adapter: 
`@n-payment/flare-fcc-tee` + `@n-payment/flare-pmw` + `@n-payment/flare-
fdc-v2`. Post-Songbird canary Jul 13-14 (if approved), we'd love to be 
a 3rd-party developer reference for the cross-chain signing story. 
Substack #14 publishing Fri Jul 10 mid-voting-week will lead with the 
3-sub-component architecture + Ainvest "$3B XRPL Secret-Logic Trade-off" 
frame.

Two asks: (1) is there a PMW SDK release timeline post-Songbird approval 
we can align our v0.27 sprint to? (2) FAssets Incentive Program T-26 to 
Jul 31 end — n-payment's 8 Flare files qualify for the reference-impl 
track. Happy to open a GitHub PR against flare-foundation/flare-ai-kit 
with a full working example if that's the fastest path.

Best,
Pham (github.com/phamdat721701)
```

### DM Lane 2 — Red Hat AI product team

**Channel**: developers.redhat.com contact form + LinkedIn (Red Hat AI research team members)
**Trigger**: Rule #12 count = 3 CONFIRMED via Red Hat CVM 4-article series; Confidential MCP × Confidential AI composition cohort at Critical

```
Hi Red Hat AI team —

I've been tracking your 4-article Confidential AI + Zero Trust series 
(May 13 CVM + May 21 AI-agent delegation + Feb 26 autonomous AI + 
Oct 23 confidential LLM inference). The composition thesis you're 
building — Zero Trust + CVMs + Confidential AI + Agentic execution — 
lines up almost 1:1 with what we're shipping in Q3 2026 across two 
adjacent primitives:

(1) OpenX (public repo: /Users/phamdat/openx/fhe-ai-context) — agent 
marketplace running on Phala TEE + x402 USDC per-query settlement. 
PRD-U (Aug 4-29 sprint) adds `.well-known/openx-agent.json` with 
`confidential_computing{}` metadata field for cohort discovery: 
Anthropic MCP × CC + Red Hat CVM × CC + Cloudflare Zero Trust × MCP 
+ Apple PCC + Phala TEE = 5-provider composition stack.

(2) n-payment SDK — 27-chain agentic-payment SDK now integrating 
Flare Confidential Compute (STP.13 Songbird deployment starts voting 
today). Composes with Phala TEE (via OpenX) so any n-payment paid 
call runs in a sealed-box confidential environment.

Ask: could we chat 30 min about listing Red Hat CVMs as one of the 
5 supported confidential-computing providers in the OpenX Agent 
Protocol OAP registry, and whether there's a Red Hat reference-impl 
publication we could co-author for Q3 2026? Would love to build the 
Red Hat CVM × Flare FCC × Phala TEE composition demo as a case study.

Pham
LinkedIn: [Pham Nim] | GitHub: phamdat721701
```

### DM Lane 3 — Ripple Insights editorial + Monica Long team

**Channel**: ripple.com/insights editorial contact + X DM
**Trigger**: Monica Long publicly locks Ripple multichain thesis Jul 1-3 (6-source cluster); n-payment 27-chain multichain positioning directly validates thesis

```
Hi Ripple Insights team —

Monica's multichain interoperability thesis this past week (6-source 
cluster including Bitget Jul 3, AInvest Jul 2, TimesTabloid Jul 3) 
is exactly the thesis we've been executing against for 6 months at 
n-payment — a 27-chain agentic-payment SDK (~765 npm downloads/week, 
GitHub-funded via HyperMove × GOAT Jun 16 2026) that routes across 
XRPL + 26 other chains via a single `fetchWithPayment(url)` call.

XRPL is our first-mover flagship rail: 9 files at src/xrpl/ + XLS-547 
AMM v2 curve-aware routing + XLS-65 vault (returns MPTokenIssuanceID 
directly per v0.21+) + RLUSD settlement + DID agent identity + full 
x402 adapter. We've been tracking the coordinated Ripple mint-XRPL/
burn-Ethereum policy driving XRPL to $896M RLUSD vs Ethereum $727.8M 
gap widening — this is a strategic policy, not organic whipsaw.

Ask: I'd like to submit n-payment as a 3rd-party developer reference 
for the multichain-interoperable-XRPL narrative — either as an Insights 
blog case study OR as a technical developer post co-authored with the 
Ripple team. Substack #17 publishing week of Jul 8-13 will lead with 
Monica's quote as anchor. Would love to align messaging with your team.

Pham
Twitter: @phamnim | GitHub: phamdat721701/n-payment
```

### DM Lane 4 — SDF DevRel + Confidential Tokens team

**Channel**: X (@stellarorg + @stellar) + stellar.org DevRel form
**Trigger**: SDF Developer Preview post LIVE Jun 30 at stellar.org/blog/developers/developer-preview-confidential-tokens-on-stellar; escalates cryptotimes signal to canonical

```
Hi Stellar DevRel team —

The Confidential Tokens Developer Preview post Jun 30 was the 
canonical confirmation we've been waiting for. The scope quote 
("deliberately scoped: they hide balances and transfer amounts while 
keeping sender and recipient addresses visible") + the ERC-7984 × 
Zama fhEVM co-processor architecture + OpenZeppelin Contract Wizard 
integration is exactly the primitive that unblocks our OpenX-S 
Stellar-native marketplace PRD-M OS-4 (Confidential Listings & Bidding) 
from a deferred v1.1 scope to in-scope Week-10 Sep 15-21 window.

We're shipping OS-4 as a Soroban Confidential SEP-41 paywall router 
that lets agent-sellers list agents with confidential balance/pricing 
+ agent-buyers pay via ciphertext-handle transfers. Direct developer 
integration via OpenZeppelin Contract Wizard's "Stellar/Soroban" + 
"Confidential" toggle. Our full PRD-M package (12-week sprint 
Jul 1-Sep 21) ties this to MGUSD + OUSD (5-chain rollout with Stellar 
day-1 per Cryptobriefing/Etherworld/Forbes) as regulated-stablecoin 
settlement + SEC/CFTC digital-commodity designation (Mar 17 2026) as 
regulatory anchor.

Two asks: (1) is there a Confidential Tokens mainnet activation 
timeline we can align our OpenX-S OS-4 ship (Week-10 Sep 15-21) to? 
(2) SCF #44 results window Day-1 opens today — if our n-payment 
Stellar Session SDK v0.21 (submitted per Jun 4 v0.21 PRD) is awarded, 
would love to co-publish a Confidential Tokens × n-payment developer 
tutorial as follow-up.

Pham
GitHub: phamdat721701/n-payment
```

### DM Lane 5 — MoneyGram Digital Assets team

**Channel**: LinkedIn (MoneyGram Digital Assets leadership) + email via moneygram.com corporate contact
**Trigger**: TheDefiant Jun 30 podcast confirms MoneyGram multichain-operator status (MGUSD-Stellar + Tempo validator + Kraken partnership + $2B+ settlements)

```
Hi MoneyGram Digital Assets team —

Congrats on the multichain-operator positioning — MGUSD-on-Stellar 
(60M customers + 500K retail locations Jun 2 2026) + Tempo validator 
seat + Kraken partnership + $2B+ stablecoin settlements running. 
The pace as CEO Anthony Soohoo described on TheDefiant Jun 30 is 
accelerating exactly the way we mapped in our Jun 4 v0.21 PRD.

I'm Pham — running n-payment, the 27-chain agentic-payment SDK 
that already ships `@n-payment/mgusd-adapter` (Stellar-primary path 
via Stellar Anchor SEP-24). We just locked v0.28 sprint scope 
(post-v0.27 Flare Sep 7 ship) to add a Tempo fast-follower path so 
agents can route MGUSD across Stellar (issuer) + Tempo (validator 
seat) transparently. Plus our OpenX-S Stellar-native marketplace 
(12-week PRD-M sprint Jul 1-Sep 21) has MGUSD as one of two primary 
stablecoins (with OUSD via 5-chain rollout confirmed).

Ask: could we chat 30 min about listing MoneyGram + MGUSD as a 
first-class integrated rail in the n-payment SDK v0.28 release notes 
(Sep 7 target) + as the launch stablecoin partner for the OpenX-S 
Vietnamese hospital pilot (v5 landing page shipped Jun 25 targeting 
Cần Thơ hospitals; Vietnamese-language AI regulation grace period 
extends to Sep 1 2027)? The Mekong Delta corridor is a natural 
MGUSD volume driver + MoneyGram already has 500K retail locations 
in-market.

Pham
LinkedIn: [Pham Nim] | Substack: phamnim.substack.com
```

### DM Lane 6 — Cloudflare Agents SDK team (partnership pivot, not competition)

**Channel**: X DM (@cloudflare + @CloudflareDev) + LinkedIn (Cloudflare AI product team)
**Trigger**: flare-ai-kit vs Cloudflare Agents SDK release ratio 0:6 sustained Q2 2026; Cloudflare Agents SDK ships x402 payment integration natively; Cloudflare Agents Week 2026 declared "2026 is the year agent harnesses go to production"

```
Hi Cloudflare Agents team —

The Agents Week 2026 declarative ("2026 is the year agent harnesses 
go to production") + your Feb 9 x402 payment protocol v2 migration + 
Jun 26 v0.17.0 background sub-agents + unified runTurn = 6 major 
Q2 2026 releases while flare-ai-kit stays at 0 releases (297 commits). 
That's a 6:0 ratio we've been tracking as a competitive-positioning 
signal, but I think it's actually a partnership signal — the primitives 
compose cleanly.

I run n-payment SDK — 27-chain agentic-payment SDK, HyperMove × GOAT-
funded Jun 16 2026, shipping since May with ~765 npm downloads/week. 
Our Q3-Q4 2026 sprint adds Cloudflare Agents SDK as a first-class 
integration surface: `@n-payment/cloudflare-adapter` (mirrors your 
x402 v2 payment path) + Cloudflare Workers deployment templates for 
paid MCPs + Anthropic Claude Managed Agents on Cloudflare Sandboxes 
composition (Feb 2026 partnership announcement). Our OpenX Agent 
Protocol (OAP) `.well-known/openx-agent.json` registry will declare 
Cloudflare as one of the 5 supported confidential-computing providers 
in the composition stack.

Ask: could we chat 30 min about co-marketing the Cloudflare Agents SDK 
× n-payment SDK × Anthropic Claude Managed Agents composition story 
for Q4 2026? Potential deliverables: (1) developers.cloudflare.com/
agents/x402/ tutorial featuring n-payment as reference SDK; (2) 
Substack #21 (Oct/Nov 2026 target) co-authored developer post; 
(3) if you have Cloudflare Agents SDK Q4 roadmap slots, would love to 
be a reference-impl 3rd-party.

Pham
GitHub: phamdat721701/n-payment
```

---

## 2. Substack #14 (Flare) — Full 5-pillar outline

**Publish**: Fri Jul 10 05:00 UTC (mid-voting-week; STP.13 voting Jul 6-13 Day-4)
**Target audience**: XRPL builders + institutional-DeFi devs + Flare ecosystem watchers
**Length**: ~2,200 words, 12-15 min read

### Structure

**Hero paragraph** (~150 words):
> Monica Long said the future of payments will be multichain, interoperable, built on institutional-grade blockchain infrastructure. On Sun Jul 5 Ripple locked that thesis publicly across 6 sources. On Mon Jul 6 Flare's STP.13 governance vote begins, deciding whether Confidential Compute launches on Songbird — bringing Flare 2.0's 3-sub-component architecture (FCC TEE + Protocol Managed Wallets + Flare Data Connector V2) to a live canary network. And developer docs for PMW went LIVE at dev.flare.network/fcc/overview BEFORE the vote, confirming the primitive that lets one Flare-native smart contract sign transactions on XRPL and Bitcoin. This is the moment Flare stops being "the FTSO chain" and becomes the sealed-box confidential-computation composition layer atop every public rail.

**Pillar 1 — STP.13 vote + 3-sub-component architecture** (~350 words)
- Vote timing (Jun 29-Jul 5 notice + Jul 6-13 voting)
- FCC TEE = sealed-box execution environment
- PMW = cross-chain execution primitive (dev docs LIVE quote)
- FDC V2 = upgraded data attestation layer
- 87.4% "For August 1" turnout baseline (flarevoting.info)
- Songbird canary Jul 13-14 if approved
- SDF blog quote sustained

**Pillar 2 — Ainvest "$3B Secret-Logic Trade-off" institutional pivot** (~300 words)
- XRPL RWA crossed $3B baseline (SDF Cryptobriefing Jul 3)
- Kinexys-Mastercard-Ripple-Ondo May 6 XRPL Treasury 4.2s settlement
- DTCC Jul 13 institutional showcase (50+ firms)
- FCC unlocks confidential-computation for institutional XRPL flows
- Ripple decoupling XRP thesis: $1B infrastructure-as-a-service revenue

**Pillar 3 — Red Hat CVM Confidential AI cohort count = 3** (~300 words)
- Rule #12 count = 3 CONFIRMED via Red Hat 4-article series
- Anthropic Managed Agents MCP + Cloudflare Zero Trust + Red Hat CVMs + Apple PCC + Phala TEE = 5-provider composition
- OpenX Agent Protocol will declare all 5 in `.well-known/openx-agent.json`
- Flare FCC positions natively in this stack

**Pillar 4 — Corporate-chain-land-grab defense positioning** (~300 words)
- Robinhood Chain LIVE Jul 1 + Tempo scaling + Base + Circle Arc + Tether-backed
- "Owning the road beats paying tolls on it" (Cryptonews Jul 3)
- Flare's differentiation: FCC + PMW + FDC V2 architecture that corporate chains LACK
- Flare is NOT a competing chain but the CC layer they will all need
- Multichain agentic-payment operator narrative (n-payment 27 chains)

**Pillar 5 — PMW dev docs LIVE + n-payment v0.27 preview** (~350 words)
- Direct quote from dev.flare.network/fcc/overview about XRPL + BTC signing
- n-payment v0.27 sprint scope (Sep 1-7): 3-sub-component adapter
- `@n-payment/flare-pmw`: one Flare-native wallet signs cross-chain transactions
- Post-Songbird canary deploy: production-testable
- Substack #18 (Stellar) trifecta close Sun Jul 20

**Close** (~150 words):
> If STP.13 passes and Songbird canary deploys Jul 13-14 without incident, Flare mainnet follows in Q3 2026. When that happens, n-payment ships v0.27 alpha on Sep 7 with the 3-sub-component adapter, HyperMove Sprint 1 hero refresh includes the sealed-box CC layer framing, and OpenX Agent Protocol has 5-provider CC composition declared in every agent registration. Meanwhile Robinhood Chain, Tempo, Base, Circle Arc, and Tether-backed chains keep launching — each of them will need a confidential-computation layer that isn't proprietary to their own stack. Flare is that layer. Vote Monday.

**Tags**: Flare, XRPL, Confidential Compute, PMW, n-payment, agentic payments, Ripple, Monica Long, Red Hat, Cloudflare

---

## 3. Substack #17 (XRPL) — 8-pillar outline

**Publish**: Wed Jul 8 (post-Protocol 27 vote if Stellar passes) OR Sun Jul 13 (post-DTCC showcase). Pham picks.
**Target audience**: XRPL institutional-DeFi watchers + Ripple builders + agentic-payment devs
**Length**: ~2,500 words, 14-16 min read

**Anchor quote**: Monica Long (Ripple President, Jul 1-3 2026): *"The future of payments will be multichain, interoperable, and built on institutional-grade blockchain infrastructure."*

**8 pillars**:
1. **Monica Long multichain thesis publicly locked** (6-source cluster Jul 1-3)
2. **Coordinated Ripple mint-XRPL/burn-Ethereum policy** ($225M in 48h; XRPL $896M vs Ethereum $727.8M; strategic not organic)
3. **Ripple $2.7B Wall Street acquisitions** (Hidden Road + treasury-mgmt + stablecoin-payments + Fortress + Citadel + Fed master account bid)
4. **XRPL adoption metrics acceleration** ($3B RWA + 2.5M daily tx + 5,000 new wallets/day + MVRV -47%)
5. **XLS-96 Confidential MPT LIVE spec** (EC-ElGamal + ZKPs; institutional privacy parallel to Stellar Confidential Tokens)
6. **DTCC Jul 13 institutional showcase** (50+ firms incl. BlackRock + JPMorgan + Goldman + Ripple Prime)
7. **Corporate-chain-land-grab as market pattern** (Robinhood Chain + Tempo + Base + Circle Arc + Tether-backed; n-payment routes across all of them)
8. **n-payment v0.30 multichain-stablecoin-router primitive** (fetchWithPayment across 27 chains × 7 stablecoin rails × 4-paradigm privacy stack)

**Close**: n-payment positioned as ONLY multichain-native agentic-payment SDK operational today (36 npm versions v0.6.0 → v0.29.1; HyperMove × GOAT funded Jun 16 2026; ~765 weekly npm downloads).

---

## 4. Substack #18 (Stellar) — 6-pillar outline

**Publish**: Sun Jul 20 05:00 UTC (post-DTCC showcase + SCF #44 results known)
**Target audience**: Stellar builders + institutional-tokenization watchers + SDF ecosystem partners
**Length**: ~2,000 words, 11-13 min read

**Anchor quote**: SDF Developer Preview post (Jun 30 2026): *"Confidential Tokens are deliberately scoped: they hide balances and transfer amounts while keeping sender and recipient addresses visible."*

**6 pillars**:
1. **On-chain activity breakout** — XLM +14% weekly + TVL $199M → $223M + stablecoin Mcap $4.83B ATH per DefiLlama
2. **SEC/CFTC digital-commodity designation Mar 17 2026** (opening anchor — institutional regulatory clarity)
3. **SDF Confidential Tokens Developer Preview + ERC7984 extensions rollout** (Hooked + ERC20Wrapper + Freezable Q3-Q4)
4. **MoneyGram multichain-operator status** (MGUSD-Stellar + Tempo validator + Kraken + $2B+ settlements) — branded-remittance operator pattern
5. **OUSD 5-chain rollout** (Solana + Stellar + Base + Polygon + Tempo) + Stripe defaults business payments
6. **Protocol 27 Zipper vote outcome + DTCC production testing T-27 to Aug 1** (assumes Jul 8 vote passes — will fact-check pre-publish)

**Close**: OpenX-S Stellar-native marketplace PRD-M ships Sep 21 with Confidential SEP-41 paywall router (OS-4 unblocked). n-payment v0.28 3-component Stellar sprint ships post-v0.27 Flare Sep 7. Combined workspace-wide 3-chain narrative-coherence week complete.

---

## 5. OpenX-S PRD-M OS-4 unblocking status delta

**Action**: Update in-tree PRD document at `/Users/phamdat/openx/stellar-openx/docs/PRD-M-openx-stellar-native-marketplace.md`

### Status change

**Before (Jun 29 v2 PRD-M)**: OS-4 Confidential Listings & Bidding = "deferred v1.1" (dependent on Confidential Tokens standard shipping timing).

**After (Sun Jul 5 Sun update)**: OS-4 = **"in-scope Week-10 Sep 15-21 window"** in current PRD-M sprint.

### Scope delta

**New scope for OS-4 (in-scope)**:
- Soroban Confidential SEP-41 paywall router (~10-12h engineering)
- Integration with OpenZeppelin Contract Wizard Stellar/Soroban + Confidential toggle
- Support for ERC7984ERC20Wrapper (wrap USDC-Stellar → confidential USDC-Stellar)
- Support for ERC7984Freezable (compliance role for healthcare/legal vertical pilots)
- Integration with Zama fhEVM co-processor (via SDF-provided infrastructure)

### Cross-references

- SDF Developer Preview post canonical: stellar.org/blog/developers/developer-preview-confidential-tokens-on-stellar
- OpenZeppelin Confidential Contracts changelog: docs.openzeppelin.com/confidential-contracts/changelog
- ERC7984 standard docs: docs.openzeppelin.com/confidential-contracts/token
- Zama fhEVM co-processor explanation: zama.org/post/erc-7984-the-confidential-token-standard-explained

### Sprint impact

**Total PRD-M sprint change**:
- Previous 12-week scope: OS-1 through OS-6 (OS-4 deferred v1.1)
- New 12-week scope: OS-1 through OS-6 (OS-4 in-scope Week-10)
- Marginal effort added: ~10-12h Stellar-sprint work
- Pipeline impact: +$12K weighted (OS-4 was previously $8K deferred EV; now in-scope + accelerated)

**Ship gate for OS-4** (Sep 21): Confidential Listings & Bidding functional on OpenX-S with ≥1 seed agent listed with confidential price + ≥1 bidder demonstrating confidential-transfer settlement.

---

## 6. n-payment v0.27 (Flare) + v0.28 (Stellar) sprint PRD deltas

**Action**: Update in-tree docs at `/Users/phamdat/payment/n-payment/docs/`

### v0.27 sprint (Sep 1-7): EXPAND from FCC TEE-only to 3-sub-component adapter

**Before (prior scope)**: v0.27 = `@n-payment/flare-fcc-tee` adapter only (~12-16h)

**After (Sun Jul 5 update)**: v0.27 = 3-sub-component adapter (~30h total)

**Component 1**: `@n-payment/flare-fcc-tee` (~10h)
- Flare Confidential Compute TEE attestation wrapper
- Composes with existing `@n-payment/*` chain adapters
- Post-Songbird canary Jul 13-14 = testable if approved

**Component 2**: `@n-payment/flare-pmw` (~12h) — **KILLER integration primitive**
- Protocol Managed Wallets integration
- Enables n-payment SDK to programmatically sign XRPL + BTC transactions via Flare smart contract calls
- Direct API integration per dev.flare.network/fcc/overview
- One Flare-native wallet across chains

**Component 3**: `@n-payment/flare-fdc-v2` (~8h)
- Flare Data Connector V2 attestation wrapper
- Composes with xrpl-builder MCP for XRPL data attestation
- Enhanced state connector functionality vs FDC v1

**Sprint impact**:
- Total effort: ~30h (up from ~12-16h)
- Ship target: v0.27.0-alpha on npm by Sep 7 (pending STP.13 approval + Songbird canary Jul 13-14 success)
- Cross-product: PMW cross-chain signing is the KILLER primitive that no other SDK ships

### v0.28 sprint (post-v0.27 Sep 7): NEW Stellar 3-component sprint

**Sprint window**: Sep 8 - Sep 21 (~28h engineering)

**Component 1**: `@n-payment/ousd-adapter` (~12h)
- OUSD 5-chain rollout support: Stellar (day-1) + Base (day-1) initially
- Solana + Polygon + Tempo as Q4 fast-followers
- OUSD-native paywall settlement path
- Stripe Merchants → OUSD → n-payment routing (defaults business payments to OUSD)

**Component 2**: `@n-payment/stellar-confidential-tokens` (~10h)
- SEP-41 Confidential variant support
- ERC7984 compatibility (Q3-Q4 2026 extensions rollout)
- Cross-product with OpenX-S PRD-M OS-4 Confidential Listings & Bidding

**Component 3**: `@n-payment/mgusd-adapter` extension (~6h)
- Currently Stellar-primary via v0.21
- Add Tempo fast-follower path when MoneyGram Tempo integration matures Q4
- Preserve Stellar as MGUSD-issuer chain

**Sprint impact**:
- Total effort: ~28h post-v0.27 Flare ship
- Ship target: v0.28.0-alpha on npm by Sep 21
- Cross-product: Positions n-payment as first-mover on OUSD 5-chain + Confidential SEP-41 support + MGUSD multichain-operator alignment

### Combined n-payment Q3 addition

- Marginal effort v0.27 + v0.28: ~58h added to existing Q3 sprint queue
- Combined n-payment Q3-Q4 pipeline impact: +$30K weighted floor (v0.27 Flare) + $15K weighted floor (v0.28 Stellar) = **+$45K weighted floor**

---

## Execution timeline (Mon Jul 6 - Sun Jul 20)

| Day | Action | Owner |
|---|---|---|
| **Mon Jul 6 05:00 UTC** | Verify WFLR holdings + cast STP.13 vote (approve) | Pham |
| **Mon Jul 6 12:00 UTC** | First v3.7-interim (Flare) + v4.3 (XRPL) + v4 (Stellar) in-cadence Mon primaries | 3 chain briefings |
| **Mon Jul 6 15:00-17:00 UTC** | Send 6 outreach DMs (Lanes 1-6) | Pham |
| **Mon Jul 6 20:00 UTC** | Update in-tree PRD docs (OpenX-S OS-4 + n-payment v0.27/v0.28 sprint) | Pham |
| **Tue Jul 7** | T-1 to Rule #7 XRPL Grants Day-14 escalation | Pham monitoring |
| **Wed Jul 8** | **Stellar Protocol 27 Zipper mainnet vote T0** + n-payment v0.21.1 hotfix if approved | Pham |
| **Thu Jul 9** | T+1 vote retrospective if approved + Substack #14 final draft | Pham |
| **Fri Jul 10 05:00 UTC** | **Substack #14 (Flare) PUBLISHES** (5-pillar) | Pham |
| **Fri Jul 10 - Sun Jul 13** | SCF #44 results window active — check communityfund.stellar.org/awards daily | Pham monitoring |
| **Sun Jul 13** | **STP.13 voting ENDS + Songbird canary Jul 13-14 if approved + DTCC institutional showcase T0** + full v3.7 Flare patch ships | Pham |
| **Mon Jul 14 - Tue Jul 15** | Post-DTCC + post-STP.13 retro briefings + Substack #17 (XRPL) draft | Pham |
| **Wed Jul 15 - Fri Jul 17** | Substack #17 final draft + Substack #18 (Stellar) draft | Pham |
| **Sun Jul 20 05:00 UTC** | **Substack #18 (Stellar) PUBLISHES** (6-pillar) — closes 3-chain narrative trifecta | Pham |

---

## Total Pham time this window (Mon Jul 6 - Sun Jul 20)

| Activity | Hours |
|---|---|
| 6 outreach DMs (Mon Jul 6) | ~4h |
| PRD updates + sprint scope updates | ~3h |
| Substack #14 Flare draft + publish | ~10h |
| Substack #17 XRPL draft + publish | ~10h |
| Substack #18 Stellar draft + publish | ~10h |
| Daily briefings continuation (XRPL/Flare/Stellar Mon-Fri primaries) | ~20h |
| n-payment v0.21.1 hotfix (if Stellar Protocol 27 passes Jul 8) | ~4h |
| GOAT catch-up (see separate briefing) | ~2h |
| Substack Vietnamese translations x3 | outsourced ($150-200 each) |
| **Total (2-week window)** | **~63h = ~4.5h/day within 60h/week cap** |

## Locked one-liner

*"6 outreach DMs Mon Jul 6 + 3 Substack outlines (Flare #14 Fri Jul 10 + XRPL #17 Wed Jul 8-Sun Jul 13 + Stellar #18 Sun Jul 20) + OpenX-S PRD-M OS-4 unblocked to in-scope Week-10 + n-payment v0.27 Flare 3-sub-component adapter (~30h Sep 1-7) + n-payment v0.28 Stellar 3-component sprint (~28h Sep 8-21) = the 6 concrete artifacts that convert the Sun Jul 5 3-chain unified signal-stack into shippable execution over the Jul 6-20 window. Combined Pham time ~63h = ~4.5h/day. Combined pipeline impact +$45K weighted floor n-payment + $12K OpenX-S OS-4 + ~$40K institutional-relationship warm-up multiplier."*
