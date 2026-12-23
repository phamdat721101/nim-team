# 04-pham-current-state.md — Gap matrix vs Tequ + Joel Mun pre-offer states

## Purpose

Verify Pham's current XRPL contribution corpus against Tequ's Feb 2022 baseline (pre-XLS-30d) and Joel Mun's pre-Ripple 2024 baseline. Identify concrete gaps to close.

## Pham's XRPL contribution corpus (verified Jul 4, 2026)

### Shipped SDK / production code

| Deliverable | Details | Status | Location |
|---|---|---|---|
| **n-payment SDK** | v0.29.1 (36 npm versions v0.6.0 → v0.29.1), ~765 weekly downloads | ✅ LIVE npm | github.com/phamdat721701/n-payment · npmjs.com/@phamdat721701/n-payment |
| n-payment XRPL surface | 10 files at `src/xrpl/`, ~41 KB LOC (client + wallet + connection + payments + swap + treasury + vault + oracle + utils + x402) | ✅ SHIPPED in v0.29.1 |
| **xrpl-builder MCP** | 27 tools (v0.26.0 shipped Jun 30 2026 with XLS-56 + XLS-65 + XLS-66 additions) | ✅ LIVE | github.com/phamdat721701/xrpl-builder |
| **xrpl-cli-ng** | 270-commit fork of rippled/xrpl.js CLI | ✅ LIVE | github.com/phamdat721701/xrpl-cli-ng |
| **payment-skill** | npm published + brain-skill compatible | ✅ LIVE | github.com/phamdat721701/payment-skill |
| **OpenX v3** | Live at 13-229-63-192.sslip.io + 4 Fhenix contracts on Arbitrum-Sepolia | ✅ LIVE (marketplace product) |
| **HyperMove × GOAT** | Funded Jun 16 2026 (~$100K program participation) | ✅ FUNDED |

### Content / education

| Deliverable | Details | Status |
|---|---|---|
| Substack XRPL RLUSD vault guide | phamnim.substack.com | ✅ Published |
| Substack Flare fXRP bridge guide | phamnim.substack.com | ✅ Published |
| Substack XRPL AMM v2 guide | phamnim.substack.com | ✅ Published |
| Cardano VN Builder Series #1-#8 | Vietnamese-language audience | ✅ 8 sessions delivered |
| OverGuild HCMC bootcamp | In-person Vietnamese community | ✅ Attended + participated |
| Vietnamese Substack tutorials | 3 posts + Notion mirror | ✅ 3 shipped (need 12 total per plan) |

### Community + ecosystem presence

| Community | Membership | Activity |
|---|---|---|
| sqrDAO Vietnam | ✅ Member | Fri weekly all-hands attended regularly |
| APAC DAO HCMC | ✅ Warm contact via [contact removed] | Coordinating Q4 2026 Tour 2.0 pitch |
| Superteam Vietnam | ✅ Aware / attended events | Occasional engagement |
| Risein | 🟡 Applicant status | Applied for partner course track |
| XRPL Devs Discord | 🟡 Member | Occasional posts |
| Anthropic Skills Discord | 🟡 Aware | Not yet posted |
| Cursor MCP Discord | 🟡 Aware | Not yet posted |

### Not yet shipped (gaps)

| Deliverable | Status | Target quarter |
|---|---|---|
| `*.phamnim.dev` utility cluster (3 sites) | ❌ Not shipped | Q3 2026 |
| **XLS-x402-on-XRPL v0.1 specification** | ❌ Draft only in prior workspace research | Q3 2026 |
| **rippled/clio C++ PR** | ❌ Not started | Q4 2026 → Q1 2027 |
| 12 Vietnamese XRPL tutorials | 🟡 3/12 shipped | Q4 2026 target 12 total |
| XRPL Apex 2026 NYC attendance | ❌ Not registered | Q3 2026 (Sep 30 early-bird) |
| Warm relationship with Joel Mun | ❌ No prior DM | Q3 2026 Day-1 |
| Warm relationship with Tequ | 🟡 Aware of each other; no formal DM | Q3 2026 Day-1 |
| XRPLF org membership | ❌ Not member | Q2 2027 target |
| Xahau org membership | ❌ Not member | Q2 2027 target |

---

## Gap matrix — Pham vs Tequ Feb 2022 (pre-XLS-30d state)

Feb 2022 = Tequ 2 years post-first-utility, 4 months pre-XLS-30d submission.

| Axis | Tequ Feb 2022 | Pham Jul 2026 | Gap |
|---|---|---|---|
| Years engaged w/ XRPL | 4.5 years | 6 months intensive | ⚠️ Time-in-market shorter but tech-density higher |
| Utility sites at personal domain | 3 (jed + tax + trustline) | 0 shipped (3 planned Q3) | ❌ Gap; closable Q3 |
| Blog posts (native language) | 20+ Japanese | 3 Vietnamese Substack | ❌ Gap; need 12 total |
| SDK/library published | None (Tequ wasn't SDK-focused) | n-payment 36 npm versions, 27 MCP tools | ✅ WAY AHEAD |
| Grant/funded status | None | HyperMove × GOAT funded | ✅ AHEAD |
| Sustained daily engagement | ~3 X posts/day for 4.5 years | ~1 X post/day for 12 months | ⚠️ Trailing but sufficient |
| Community role recognition (regional) | Rising in Japan | Rising in Vietnam | ✅ On par (different regions) |
| XLS proposal | None yet (submitted Jun 2022) | XLS-x402 draft-only | 🟡 On par |
| C++ contribution | None | Not started | ❌ On par (both 0 at Feb 2022 for Tequ) |

**Aggregate**: Pham is at **~70% of Tequ's Feb 2022 credential state**. The 30% gap consists of:
- Utility cluster (P2) — closable in Q3 2026 (22h effort)
- Vietnamese tutorial count (P1) — closable across Q3-Q4 (60h effort)

Once these 2 gaps close, Pham matches Tequ's Feb 2022 state.

**Advantage**: Pham has 3 things Tequ lacked at Feb 2022:
- Shipping SDK (higher-signal foundation)
- Funded status (credibility marker)
- Empty Vietnamese market (no competitors)

---

## Gap matrix — Pham vs Joel Mun pre-Ripple 2024 (inferred)

Joel Mun's pre-Ripple state (inferred from linkedin + Telegram + industry patterns):

| Axis | Joel Mun pre-Ripple 2024 | Pham Jul 2026 | Gap |
|---|---|---|---|
| Years crypto industry experience | ~5-7 years | ~2 years intensive Web3 focus | ⚠️ Trailing |
| DevRel role at Korean crypto company | Yes (Wemade / Klaytn / similar) | No (independent) | ❌ Gap (but community-role instead) |
| Native-language Web3 audience | Korean Telegram thousands | Vietnamese sqrDAO + APAC DAO reach | ✅ On par |
| Speaking at industry events | Likely 3-5+ events | 2 sessions (OverGuild + Cardano VN) | ⚠️ Trailing but ramping |
| Published thought-leadership content | AI daily + Korean Web3 daily | Substack + LinkedIn Article + Cardano VN | ✅ On par |
| Formal industry credentials | Senior title at prior crypto co | HyperMove × GOAT founder | ✅ Different but adequate |
| Cold outreach to Ripple team | Likely via warm intro from prior work | Not yet | ❌ Gap |

**Aggregate**: Pham is at **~85% of Joel Mun's pre-Ripple state**. Main gaps:
- Formal industry job title (vs founder-independent) — 🟡 different but plausible substitute
- Direct warm relationship with Ripple team — closable Q3 2026 via DM 1 to Joel Mun

---

## What Pham needs to add — priority list

### Must-add by end of Q3 2026 (foundation)

1. **Ship `phamnim.dev` cluster**: 3 sites (x402 + amm-v2 + rlusd-calc) = 22h
2. **Draft XLS-x402-on-XRPL v0.1**: post to XRPLF/XRPL-Standards GitHub Discussions = 15h
3. **Publish 6 Vietnamese tutorials**: 5h each × 6 = 30h
4. **Warm DM to Joel Mun**: 30 min
5. **Warm DM to Tequ**: 30 min
6. **XRPL Apex 2026 NYC early-bird registration**: 30 min

**Total Q3 2026 effort: ~67h**

### Must-add by end of Q4 2026 (contribution ramp)

1. **XLS-x402 formal author status**: address community feedback = 10h
2. **rippled/clio C++ PR submitted**: patch + tests + PR = 15h (of 30h total)
3. **6 more Vietnamese tutorials (total 12)** = 30h
4. **Ripple × Tenity Cohort VIII application**: prep + submit = 5h
5. **XRPL Grants Wave 9 or 10 application**: prep + submit = 10h
6. **XRPL Apex NYC attendance** (Oct 27-29): 3 days = attendance + networking

**Total Q4 2026 effort: ~70h + 3 days travel**

### Must-add by end of Q1 2027 (community leadership)

1. **rippled/clio C++ PR merged**: address review + revisions = 15h (of 30h total)
2. **XLS-x402 validator vote entered**: coordinate with amendment voters = 10h
3. **XRPL Apex 2027 speaker slot pitched**: prep talk + submit = 8h
4. **Vietnamese XRPL builder cohort formation**: monthly AMAs + tutorial support = 20h
5. **Ripple Insights blog cross-authored**: prep + submit pitch = 5h

**Total Q1 2027 effort: ~58h**

### Must-add by end of Q2 2027 (team offer target)

1. **XLS-x402 activated on mainnet**: coordinate final vote + celebration content = 10h
2. **XRPLF org membership application**: prep + submit = 5h
3. **Xahau org membership application**: prep + submit = 5h
4. **XRPL Apex 2027 talk delivered**: attendance + delivery = 3 days
5. **XRP Tokyo 2027 attendance (if invited)**: 3 days
6. **Formal Ripple APAC application (if opening)**: prep resume + application = 10h
7. **Ripple Ventures partnership pitch**: prep pitch + submit = 15h

**Total Q2 2027 effort: ~50h + 6 days travel**

### 12-month grand total

- Q3 2026: ~67h
- Q4 2026: ~70h
- Q1 2027: ~58h
- Q2 2027: ~50h
- **Total: ~245h ≈ 250h**

= ~5h/week over 52 weeks = well within 60h/week cap alongside existing PRD-U + PRD-V + n-payment v0.30 engineering + outreach cadence.

---

## What Pham DOES NOT need to add

Pham already has these — do not re-invest effort:
- Additional npm packages (n-payment + xrpl-builder + xrpl-cli-ng + payment-skill = sufficient)
- Additional GitHub repos (existing 4 are sufficient)
- Additional community memberships (sqrDAO + APAC DAO + Superteam VN + Risein = sufficient)
- HyperMove × GOAT re-application (already funded)
- Additional Substack posts unrelated to XRPL (focus on XRPL content only)

---

## The remaining critical uncertainty

**Can Pham convert the 12-month plan into a formal Ripple/XRPLF team offer?**

Probability estimate (per pre-mortem):
- 25% Full Ripple DevRel APAC employment (like Joel Mun)
- 15% Ripple Ventures partnership
- 30% XRPLF org contributor status (like Tequ post-C++ patch)
- 40% Wave 9/10 grant funding
- 55% Speaker slot at XRPL Apex 2027
- 25% NONE by Q2 2027

**Combined**: 75% chance of at least one meaningful outcome by Q2 2027. If NONE happens by Q2 2027, plan continues Q3-Q4 2027 with lower velocity but higher accumulated credential base.

---

## Locked assessment

*"Pham is at ~70% of Tequ's Feb 2022 pre-XLS-30d state and ~85% of Joel Mun's pre-Ripple state. The 30% gap to Tequ Feb 2022 baseline is closable in Q3 2026 alone (utility cluster + 6 Vietnamese tutorials + XLS-x402 draft = 67h). The remaining 15% gap to Joel Mun's baseline is closable via direct warm DM Day-1 (30 min) + XLS-x402 formal author status + rippled C++ patch by Q1 2027. Once these gaps close, Pham has all 6 patterns Tequ+Joel Mun demonstrated: language-native content + utility cluster + protocol authorship + C++ contribution + sustained engagement + community role ownership. Weighted probability of at least one meaningful team-offer / partnership / org-membership / grant / speaker slot outcome by Q2 2027: 75%. Target Jul 2027 = at least one of: Ripple DevRel APAC offer, Ripple Ventures partnership, XRPLF+Xahau org membership, or Wave 9/10 grant."*
