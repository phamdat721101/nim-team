# 06 · Risks Schwartz Flagged + Q3-Q4 2026 Roadmap

> 6 risks the protocol's co-architect has personally flagged + the convergence stack heading into Q3-Q4 2026. Every PRD-X1 / x402 / agentic-XRPL roadmap item must respect these.

## 6.1 Six risks Schwartz himself flagged

### Risk 1 — AI-impersonation scams (Oct 2025)

**Schwartz's words**:
> *"Huge escalation lately in airdrop and giveaway scams targeting XRPL users… coordinated wave of XRP scam news campaigns that have grown sharply more sophisticated through AI-generated impersonation and wallet drainer technology."* — cryptonews Oct 2025

**Trust-line-specific manifestation**: AI-cloned famous wallets (fake Schwartz, fake JoelKatz, fake @RippleXDev) opening trust lines to scam tokens to manipulate community signal interpretation. This was the **predicted version** of the FUZZY pattern weaponized.

**Mitigation in `04-eight-ai-applications.md`**: Verb #2 (issuer risk scoring) + Verb #10 (endorsement detector / disclaimer). Both encode the "famous wallet trust line ≠ endorsement" heuristic + cross-check wallet vs known-attestation list.

**Residual risk**: as AI-generation quality improves, behavioral fingerprinting becomes harder. Need cross-chain reputation (ERC-8004) + multi-sig attestation (Schwartz's confirmed wallets list maintained on-chain) as defense.

### Risk 2 — Trust line ≠ endorsement (May 2026 FUZZY)

**Schwartz's words**:
> *"Trust lines serve technical purposes and often help developers test wallet functions across the network. Adding a token does not represent investment support or personal involvement."* — bitget May 17 2026

**Trust-line-specific manifestation**: community over-reads a technical action as portfolio allocation signal. Real money moves based on misread.

**Mitigation**: encode the Schwartz heuristic in every AI agent. Auto-disclaimer on famous-wallet trust lines (Verb #10).

**Residual risk**: human community sentiment is harder to engineer than code. Even with AI auto-disclaimers, retail FOMO-trading on famous wallet activity will continue. Best the AI agent can do is reduce velocity of misinformation spread.

### Risk 3 — 0.2 XRP reserve at scale

**Schwartz's design rationale** (multiple historical posts): the reserve prevents ledger spam (you can't create 1M trust lines to bloat XRPL state). It's analogous to proof-of-stake economic gating.

**Trust-line-specific manifestation**: power-users with 30+ trust lines lock 6+ XRP that can't be spent. At Day-90 scale (per `04-eight-ai-applications.md` §4.12 KPIs), AI verb #8 (garbage collection) reclaims 400 XRP across 2,000 wallets.

**Mitigation**: Verb #8 garbage collection (idempotent close-and-reclaim). MPT for use cases where reserve UX matters (Verb #9 migration assistant).

**Residual risk**: the reserve is structural; can't be removed. AI optimizes around it but can't eliminate it.

### Risk 4 — NoRipple is the silent footgun

**`xrpl.org/docs/concepts/tokens/fungible-tokens/stablecoins/configuration` quote**:
> *"Before asking customers to create trust lines to its issuing address, an issuer should enable the Default Ripple flag on that address. Otherwise, the issuer must individually disable the No Ripple flag for each trust line that other addresses have created."*

**Trust-line-specific manifestation**: stablecoin issuers forget to enable `asfDefaultRipple`. Holders' trust lines accidentally allow rippling. Atomic-swap-bypass routes can drain liquidity in unexpected ways. Issuer reputation hit.

**Mitigation**: Verb #6 (no-ripple flag management). On both sides: holder auto-sets `tfSetNoRipple`; issuer auto-prompted to enable `asfDefaultRipple` at account setup.

**Residual risk**: issuers who don't run AI tooling continue to make this mistake. Cross-product opportunity: distribute the no-ripple-fixer as a free open-source npm package (no n-payment lock-in) — wide adoption at protocol DevRel level.

### Risk 5 — Authorized Trust Lines + KYA UX cliff

**Trust-line-specific manifestation**: regulated stablecoins use `RequireAuth`. Holders create trust line → wait for issuer auth → only then can hold balance. Two-step ceremony. Holder might wait indefinitely if issuer doesn't auto-process.

**Mitigation**: Verb #4 (auth bot — both holder-side polling and issuer-side processing). ERC-8004 KYA cross-reference + Skyfire SDK for compliance.

**Residual risk**: depends on issuer policy execution. If issuer has slow manual review, AI auth bot can only reduce friction so much. Best path: issuers adopt automated AI auth bots; AI processes both sides.

### Risk 6 — Agent attribution missing (xrpl.org/docs/agents/track-agent-behavior)

**xrpl.org quote**:
> *"When an agent transacts on the XRP Ledger, its activity is permanently recorded on a public ledger. That is a feature, not a side effect — but only if you design for it. Without attribution, an agent's transactions are indistinguishable from human-initiated ones."*

**Trust-line-specific manifestation**: AI agent opens trust line → ledger records as just another `TrustSet` → indistinguishable from human user. Compliance teams can't differentiate "user-initiated portfolio allocation" from "agent-initiated paid-API setup."

**Mitigation**: every agent-initiated `TrustSet` must self-attribute via:
- **Memo field**: structured JSON identifying agent + version + intent (e.g., `{"agent": "n-payment-trustline-skill@0.27", "intent": "test-line"}`)
- **AccountSet Domain field**: ERC-8004 binding (agent's identity NFT contract address)
- **Source tag**: optional XRPL field for agent-class identification

**Residual risk**: not every agent will attribute (especially adversarial scam agents). Defense: AI verb #2 risk-scoring weights "no attribution" as a small negative signal.

## 6.2 Q3-Q4 2026 convergence stack

Schwartz's Jun 17 Swell 2026 framing locked the narrative around 5 layers, all touching trust lines:

### Layer 1: Payments

**Window**: Q3 2026 (already shipping per Ripple Bitso LATAM Jun 9 + Flutterwave Jun 16 + K Bank Korea Jun 17)

**Trust-line touchpoint**: cross-currency XRPL payments route through trust-line `RippleState` objects via rippling. AI agents' role: ensure NoRipple flags correct, route discovery via `path_find`, idempotent payment retries.

**n-payment alignment**: v0.22 ships RLUSD via trust-line + Wormhole NTT. Verb #6 (no-ripple management) + verb #7 (cross-chain provisioning) extend this.

### Layer 2: Tokenization

**Window**: Jul 2026 DTCC pilot + Oct 2026 full launch + H1 2027 Stellar (per DTCC May 27)

**Trust-line touchpoint**: every tokenized RWA issuance creates either:
- A trust-line IOU (with RequireAuth + Freeze for compliance)
- An MPT issuance (post Oct 2025 mainnet activation; XLS-89 metadata, KYA permissioned domains)

**AI agents' role**: differentiate between the two for buyers (Verb #9 MPT migration assistant). Process auth requests for permissioned tokens (Verb #4 auth bot).

**n-payment alignment**: v0.26 ships first-class MPT support (Sep 7) + vault.ts already returns `MPTokenIssuanceID`. The DTCC pilot window (Jul-Oct) is when AI agents managing tokenized RWAs become valuable.

### Layer 3: DeFi (XLS-65 vault + XLS-66d Lending)

**Window**: Q2-Q3 2026 (XLS-65 vault active, XLS-66d in validator vote with quorum approaching per Vet's "most rigorously tested" Jun 19 framing)

**Trust-line touchpoint**: XLS-65 vault deposits flow through IOU trust-line tokens (USDC, RLUSD on XRPL). XLS-66d Lending: vault shares are MPTs but lending pools accept trust-line IOU collateral.

**AI agents' role**: Verb #2 (issuer risk-scoring of accepted vault collateral) + Verb #5 (freeze monitor for collateral lines).

**n-payment alignment**: v0.24 ships XLS-547 AMM v2 + XLS-65 vault primitives (Jul 6 ship date). Trust-line-skill (v0.27 Sep 8-15) is the natural follow-on for safe DeFi participation.

### Layer 4: Interoperability (Squid + Wormhole NTT)

**Window**: Squid integration live Jun 16 2026; Wormhole NTT live across 40+ chains since prior

**Trust-line touchpoint**: cross-chain RLUSD requires destination-XRPL trust line setup. Squid handles 100+ chains × 20K+ tokens. AI agents' role: route discovery (Squid vs Wormhole vs DEX), trust-line auto-setup on destination XRPL, cost optimization.

**AI agents' role**: Verb #7 (cross-chain RLUSD provisioning).

**n-payment alignment**: v0.22 already integrates Wormhole NTT; v0.27 adds Squid Router as 2nd routing option.

### Layer 5: AI (the meta-layer)

**Window**: now (Ripple AI Starter Kit Jun 10 + Mastercard AP4M Jun 10 + Coinbase + AWS x402 CloudFront live)

**Trust-line touchpoint**: every agent operating on XRPL must reason about trust lines as gating primitive. Per Blockonomi: *"trust lines give institutions control over AI agent spending."*

**AI agents' role**: ALL 8 verbs in `04-eight-ai-applications.md`. The trust-line-skill is one of the canonical "AI on XRPL" surfaces.

**n-payment alignment**: only third-party agentic-payment SDK with prod XRPL trust-line primitive. v0.27 trust-line-skill is the leverage move.

## 6.3 Pre-mortem on the AI + trust line thesis

### Tiger 1: Ripple ships an official trust-line skill that obsoletes ours

**Probability**: 30%
**Impact**: high
**Mitigation**: compose, don't compete. xrpl.org/docs/agents/xrpl-payments-skill is basic ops; n-payment's trust-line-skill is advanced (8 verbs Ripple's skill doesn't cover). Cross-link from our skill.md to Ripple's; angle as "compositional" not "competing."

### Tiger 2: AI-impersonation scams overwhelm Verb #2 risk-scoring

**Probability**: 40%
**Impact**: medium (we get blamed for missed scams)
**Mitigation**: ship with explicit "best-effort defense" framing. Cross-reference with XRPLF / community-maintained scam DB. Open-source the risk-score module so community can contribute.

### Tiger 3: MPT adoption accelerates faster than expected, dropping trust-line UX altogether

**Probability**: 25%
**Impact**: medium (8 verbs become less relevant if everyone migrates to MPT)
**Mitigation**: Verb #9 (MPT migration assistant) is part of the skill itself. Even if MPT adoption goes 70% by Day-180, 30% of value still flows through trust lines (existing IOU stablecoins, RLUSD on DEX, cross-currency routing).

### Tiger 4: Ripple Foundation announces breaking changes to TrustSet semantics

**Probability**: 5%
**Impact**: catastrophic
**Mitigation**: monitor xrpl.org/blog + @XRPLF + v3.x release notes. Currently `xrpld v3.2.0` (Jun 15 2026) is cleanup-only with NO trust-line semantic changes — risk is dormant. Continue monitoring per daily prompt v2.

### Tiger 5: Skyfire / ERC-8004 lookups have data quality issues for risk-scoring

**Probability**: 35%
**Impact**: low (we just provide weaker risk scores)
**Mitigation**: layer multiple data sources (XRPL on-chain history + ERC-8004 + Skyfire + scam DB + off-chain attestation). No single dependency.

## 6.4 Roadmap — when does each verb ship?

| Sprint window | What ships | Verb count |
|---|---|---|
| **Now (already shipped)** | n-payment v0.22 RLUSD via trust line; ensureTrustLine; preflight | 1 (verb #1 partial) |
| **Jul 6 — n-payment v0.24** | XLS-547 AMM v2 + CL Position SDK + self-funding agent CL-LP loop (no new trust-line verbs, but builds the substrate) | 0 |
| **Sep 7 — n-payment v0.26** | MPT module (XLS-33) + first-class MPT support + 4 new MCP tools | partial verb #9 (mpt-advisor scaffolding) |
| **Sep 8-15 — n-payment v0.27 (trust-line-skill — PRD candidate)** | All 8 verbs + bonus 9 + pattern 10 as one npm package + Claude skill | 8 + 1 + 1 = 10 |
| **Day-90 (Q4 2026)** | Day-90 KPIs measured (npm 800 weekly DLs + 25 AI-impersonation alerts fired + 400 XRP reclaimed) | n/a (post-ship) |

## 6.5 What this analysis does for the broader bd-team workspace

This deep-dive feeds 4 cross-cutting outputs:

### Output 1: PRD candidate for n-payment v0.27 (trust-line-skill)
- 10 verbs (8 + 1 bonus + 1 pattern)
- ~2,500 LOC NEW + ~80% reusing existing primitives
- Sep 8-15 sprint window (after MPT v0.26 ships Sep 7)
- ~32h core engineering + 8h docs/BD = 40h
- Gstack 5-frame ~42/45

### Output 2: Substack post candidate
- Title: "Trust Lines × AI: The Schwartz Heuristic"
- Hook: FUZZY incident May 2026
- Framework: 8 AI verbs as the institutional safety surface
- Closing: trust line = technical permission, not social signal

### Output 3: Vietnamese tutorial #N (12-post pipeline)
- Title: "Trust line là gì? Học từ Schwartz"
- High-leverage explainer for VN audience
- Cite FUZZY case as concrete example
- Walk through `ensureTrustLine` n-payment code

### Output 4: 4 net-new MCP tools for `xrpl-builder`
- `xrpl_open_trust_line` (verb #1)
- `xrpl_score_issuer_risk` (verb #2)
- `xrpl_auto_tune_limit` (verb #3)
- `xrpl_close_unused_trust_lines` (verb #8)

These 4 grow xrpl-builder from 23 → 27 MCP tools (matches the 06-19 XRPL hub APAC synthesis target).

## 6.6 Closing

The combination of:
- **Schwartz's authority** (CTO Emeritus + co-architect of XRPL)
- **The FUZZY case** (perfect 2026 teaching moment)
- **Ripple's official `xrpl.org/docs/agents/` position** (5 canonical pages)
- **n-payment's already-shipped foundation** (`ensureTrustLine` + `readAccountState`)
- **The Q3-Q4 2026 convergence** (DTCC pilot Jul, XLS-66d activation, Swell Oct, Korea KFIP demo Jun 25)

…makes this analysis the foundation for a high-confidence PRD candidate at the intersection of n-payment + xrpl-builder + payment-skill + Vietnamese tutorials. **The 8 AI verbs + Schwartz heuristic encoded in npm-installable form is a Q3 2026 ship.**

The single binding takeaway:

**Trust line = technical permission, not social signal. Encode this in every AI agent that touches XRPL. The protocol co-architect's own pushback in May 2026 is the canonical correction.**
