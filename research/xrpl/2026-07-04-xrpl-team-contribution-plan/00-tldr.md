# 00-tldr.md — 12-month plan in one page

## The ask

User asks: study Tequ (@_tequ_) + Joel Mun (@9oelM) → understand how they got to XRPL team roles → make a plan for Pham to do the same.

## The answer in 4 sentences

1. **Tequ** took 9 years (Sep 2017 → Feb 2025) to earn rippled C++ contributor status via compounding pattern of Japanese-language content + `*.tequ.dev` utility cluster + XLS-30d authorship + sustained daily engagement + owning the Japanese XRPL ecosystem.
2. **Joel Mun** is Senior DevRel @ Ripple APAC (Korea-based) — the exact APAC-region role Pham could target.
3. **Pham is already at ~70% of Tequ's pre-XLS-30d state** via 30 days of shipped proof-of-work (n-payment v0.29.1 + xrpl-builder MCP + xrpl-cli-ng + payment-skill + 3 Substack + HyperMove funded).
4. **Compress Tequ's 9-year path to 1 year** via 3 anchors (XLS-x402-on-XRPL spec + rippled C++ patch + Vietnamese XRPL builder cohort) + direct warm-DM to Joel Mun.

## The 12-month plan visualized

```
┌──────────────────────────────────────────────────────────────────────┐
│ Q3 2026 (Jul-Sep) — Foundation compounds (~60h)                     │
│  ▸ Publish XLS-x402-on-XRPL v0.1 draft at XRPLF/XRPL-Standards      │
│  ▸ Launch phamnim.dev cluster (3 sites)                             │
│  ▸ Publish 6 Vietnamese XRPL tutorials                              │
│  ▸ 3 warm DMs: Joel Mun + Tequ + Ripple DevRel APAC team            │
│  ▸ XRPL Apex 2026 NYC early-bird registered (Oct 27-29)             │
└──────────────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────────────┐
│ Q4 2026 (Oct-Dec) — Ecosystem contribution ramp (~65h)              │
│  ▸ XLS-x402 formal author status established                        │
│  ▸ First rippled C++ PR submitted to XRPLF/clio                     │
│  ▸ Attend XRPL Apex 2026 NYC in-person (Oct 27-29)                  │
│  ▸ Ripple × Tenity Cohort VIII apply (window Jan 2027)              │
│  ▸ XRPL Grants Wave 9 or 10 apply ($75K)                            │
│  ▸ 6 more Vietnamese tutorials (total 12)                            │
└──────────────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────────────┐
│ Q1 2027 (Jan-Mar) — Community leadership (~65h)                     │
│  ▸ rippled C++ PR merged (target Feb 2027)                          │
│  ▸ XLS-x402 amendment vote entered                                   │
│  ▸ XRPL Apex 2027 speaker slot pitched                              │
│  ▸ Vietnamese XRPL builder cohort ≥10 devs building                 │
│  ▸ Ripple Insights blog cross-authored                              │
└──────────────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────────────┐
│ Q2 2027 (Apr-Jun) — Team offer target (~60h)                        │
│  ▸ XLS-x402 activated on mainnet                                    │
│  ▸ XRPLF org membership applied                                     │
│  ▸ Xahau org membership applied                                     │
│  ▸ Speak at XRPL Apex + XRP Tokyo 2027                              │
│  ▸ FORMAL RIPPLE DEVREL APAC OFFER OR RIPPLE VENTURES PARTNERSHIP   │
└──────────────────────────────────────────────────────────────────────┘
```

**Total Pham time**: ~250h over 12 months = ~5h/week — well within 60h/week cap alongside existing PRD-U + PRD-V + n-payment v0.30 sprints.

## The 3 anchor moves

### Anchor A — XLS-x402-on-XRPL specification (parallel to Tequ's XLS-30d)

**What**: Author the first canonical XLS proposal for agentic paid-tool envelope on XRP Ledger. Covers:
- Payload format: x402-request Memo field on XRPL
- Settlement: RLUSD (canonical) with USDC fallback
- Routing: XLS-547 AMM v2 curve-aware routing
- Attestation: Phala TEE + XRPL DID-based agent identity
- Wire format: 2 modes (on-ledger via DID + off-ledger via attestation hash)
- Error codes: 6 mapped to HTTP semantics

**Prior workspace research**: Jun 11 session locked this as Anchor A of 90-day XRPL developer contribution pipeline. Reference implementation in n-payment v0.25 `src/xrpl/x402.ts` (~300 LOC).

**Timing**: Draft Q3 2026 → formal authorship Q4 2026 → validator vote Q1 2027 → mainnet activation Q2 2027.

**Effort**: ~50h across 12 months

**Impact**: Puts Pham in same tier as Tequ (XLS-30d author) + Denis Angell + Roman Thpt (XLS-547 co-authors). All are members of XRPLF org.

### Anchor B — First rippled C++ PR merged (parallel to Tequ's NFTokenMintOffer)

**What**: Submit one small C++ patch to XRPLF/clio or XRPLF/rippled. Candidate PR ideas:
1. `feat(clio): decode XLS-x402 envelope in tx response` — adds `parseX402Envelope` helper + 4 unit tests + integration test
2. `feat(rippled): expose active-amendments in ledger_data method` — small extension of existing method
3. `perf(clio): batch account_lines query optimization` — quick-win perf improvement

**Prior workspace research**: Jun 11 session locked this as Anchor C1 (~30h).

**Timing**: Q4 2026 W2 submitted → Q1 2027 review + revisions → Q1 2027 merged.

**Effort**: ~30h across Q4-Q1

**Impact**: Puts Pham in same tier as Tequ (first C++ community contributor to XRPL, Feb 2025). Once merged, XRPLF org membership becomes achievable (typical path).

### Anchor C — Vietnamese XRPL builder cohort seeding (parallel to Tequ's Japanese ecosystem ownership)

**What**: Publish 12 Vietnamese XRPL tutorials + host monthly Vietnamese XRPL builder AMA + seed 10 Vietnamese devs building on XRPL primitives using Pham's material (n-payment SDK + xrpl-builder MCP).

**Prior workspace research**: Jun 11 session locked this as Anchor C2 (12 Vietnamese tutorials).

**Timing**: 6 tutorials Q3 2026 + 6 tutorials Q4 2026 = 12 total by end 2026. Monthly AMAs Q4 2026 → Q2 2027. Cohort formation Q1 2027 (10+ devs actively building).

**Effort**: ~60h across 12 months (5h per tutorial × 12 = 60h)

**Impact**: Vietnamese/SEA XRPL developer ecosystem = **empty market**. Pham owns it virtually alone (Joel Mun handles Korea, Tequ handles Japan, no one handles Vietnam/SEA). This is what earns "APAC DevRel" recognition from Ripple's team.

## Weighted probability estimate for Jul 2027 outcomes

| Outcome | Probability | Description |
|---|---|---|
| **Full Ripple DevRel APAC role offered** | 25% | Formal employment (like Joel Mun) — Korea/Japan/SEA coverage |
| **Ripple Ventures partnership** | 15% | Non-employment partnership + funding for OpenX + n-payment |
| **XRPLF org contributor status** | 30% | Formal recognition + Xahau org too, but no salary |
| **Wave 9/10 XRPL Grants awarded** | 40% | $75K+ grant for XLS-x402 + Vietnamese cohort seeding |
| **Speaker at XRPL Apex 2027** | 55% | Public recognition + credibility multiplier |
| **NONE of the above by Q2 2027** | 25% | Path continues but slower than plan |

**Combined "meaningful outcome by Q2 2027"**: ~75% probability of at least ONE of employment / partnership / org membership / speaker slot / grant.

## Sprint arithmetic

| Quarter | Effort | Cumulative | Key deliverables |
|---|---|---|---|
| Q3 2026 | 60h | 60h | XLS-x402 draft · phamnim.dev · 6 tutorials |
| Q4 2026 | 65h | 125h | XLS-x402 author · C++ PR · Apex NYC · 6 more tutorials |
| Q1 2027 | 65h | 190h | PR merged · vote entered · cohort seeded |
| Q2 2027 | 60h | 250h | mainnet · org membership · offer landed |

**~5h/week for 12 months** = within 60h/week cap alongside existing engineering + outreach work.

## Aggregate Gstack

**42/45** (12 frames at 3/3 + F1 outcome-uncertain at 2/3 + F4 pre-cohort at 2/3 + F14 rebalancing at 2/3 · F13 low-float N/A). Workspace 3rd-tier ship-ready.

## Pre-mortem weighted risk

**3.10/15** across 4 Tigers (T1 XLS-x402 not accepted 25% × MED · T2 rippled C++ PR review >6mo 40% × LOW · T3 Ripple APAC has no headcount 35% × MED · T4 Pham 12-month calendar overflow 30% × MED) — well below 6/15 ship-it threshold.

## Locked sentence

*"Tequ's 9-year path (Sep 2017 → Feb 2025) to rippled C++ contributor status and XRPLF+Xahau org membership is decodable into 6 patterns Pham can compress to 1 year via 3 anchors: XLS-x402-on-XRPL specification authorship (Q3 draft → Q2 mainnet activation, parallel to XLS-30d), rippled C++ PR merged (Q4 submission → Q1 merge, parallel to NFTokenMintOffer Feb 2025), and Vietnamese XRPL builder cohort seeding (12 tutorials + monthly AMA + 10 devs actively building, parallel to Tequ's ownership of Japanese ecosystem). Direct warm-DM channel to Joel Mun (Senior DevRel @ Ripple APAC Korea) accelerates APAC-recognition-lag by 6-9 months because Vietnamese/SEA is the empty market at Ripple — Tequ owns Japan, Joel owns Korea, no one owns Vietnam/SEA where Pham has 4-priority-room presence (sqrDAO 100 + APAC DAO 3K + Superteam VN 1K + Risein 400K). Pham's existing 30-day proof-of-work (n-payment v0.29.1 41KB LOC XRPL surface + xrpl-builder 27 MCP tools + xrpl-cli-ng 270-commit fork + payment-skill npm + 3 Substack guides + OverGuild HCMC audience + HyperMove × GOAT funded) puts him at ~70% of Tequ's pre-XLS-30d state (Feb 2022 baseline). Weighted probability estimate for Jul 2027 outcomes: 75% chance of at least one meaningful outcome (Ripple DevRel APAC offer OR Ripple Ventures partnership OR XRPLF org membership OR Wave 9/10 grant OR Apex 2027 speaker slot). Total Pham time ~250h over 12 months at 5h/wk avg within 60h/wk cap. Sun Jul 5 kickoff: DM Joel Mun + DM Tequ + register phamnim.dev DNS + draft XLS-x402 v0.1 + XRPL Apex NYC early-bird registration."*
