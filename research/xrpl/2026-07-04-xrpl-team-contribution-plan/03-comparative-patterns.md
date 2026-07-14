# 03-comparative-patterns.md — 6 patterns extracted from Tequ + Joel Mun

## The 6 patterns

Distilled from both paths (community-contributor Tequ + industry-professional Joel Mun). Each pattern is (a) named, (b) evidence from Tequ, (c) evidence from Joel Mun, (d) applicable to Pham.

---

## Pattern 1 — Language-native content ecosystem

**Definition**: Publish deep technical content in a specific language for a specific national/regional developer audience. NOT translations of US-native content; **original content addressing local-market pain points**.

**Tequ evidence**: 40+ Japanese posts on Zenn/Qiita/Note (Japan's technical blogging platforms) since 2017. Each addresses Japanese-market specifics (cryptact tax integration, Japanese NFT platform, Japanese YubaHooks tutorial).

**Joel Mun evidence**: Korean Telegram channel joelweb3kr = Korean-native Web3 daily updates. Plus his Ripple DevRel role explicitly covers "content localization" for APAC.

**Pham application**:
- Currently: 3 Substack posts + OverGuild HCMC Vietnamese talks + Cardano VN Builder Series #1-#8 audience
- Target: **12 Vietnamese XRPL tutorials by end 2026** (per Anchor C2 from Jun 11 workspace research)
- Distribution: phamnim.substack.com (Vietnamese versions) + Notion mirror + sqrDAO Fri weekly + APAC DAO
- Rate: 1 tutorial every 2 weeks Q3-Q4 2026 = 12 tutorials over 6 months
- Each addresses Vietnamese-market pain (Vietnamese tax filing for XRPL income, Vietnamese business use case for RLUSD, Vietnamese OverGuild integration guide)

---

## Pattern 2 — Utility cluster at personal domain

**Definition**: Build a cluster of small useful sites at a personal domain, each solving one specific pain point. Compound over years.

**Tequ evidence**: `*.tequ.dev` since 2020:
- jed.tequ.dev (Jed Balance monitoring, Dec 2020)
- xrpl-tax.tequ.dev (tax calculator, Sep 2021)
- trustline-checker.tequ.dev (trust-line scam detection, Dec 2021)
- xrpeasynft.com (Japan NFT platform, Oct 2022)
- Additional sub-domains

Each site is small (~50-200 LOC frontend), free/no-fees, and solves a real Japanese XRPL user pain.

**Joel Mun evidence**: linktr.ee/9oelm = link aggregator. Simpler pattern (less code, more link-curation) but same principle of personal-brand-owned single URL of value.

**Pham application** (per Jun 11 workspace research Anchor B):
- **`*.phamnim.dev` cluster** with 3 sites:
  1. `x402.phamnim.dev` — paid-MCP catalog browser (7h build)
  2. `amm-v2.phamnim.dev` — XLS-547 curve simulator (8h build)
  3. `rlusd-calc.phamnim.dev` — multichain trust-line + cost calculator (7h build)
- Total ~22h effort
- Deployment: Vercel + Cloudflare DNS on phamnim.dev
- Timing: Ship in Q3 2026 (Jul-Sep)

---

## Pattern 3 — Protocol authorship (XLS or amendment)

**Definition**: Author a canonical XLS (XRPL Standards) proposal that goes through validator review + amendment vote + mainnet activation. Very high credibility signal.

**Tequ evidence**: XLS-30d Native AMM (Jun 30, 2022 submitted → Mar 2024 activated) + XLS-72d xrpl-wallet-standard. Both accepted.

**Joel Mun evidence**: Not applicable (DevRel role doesn't emphasize protocol authorship).

**Pham application** (per Jun 11 workspace research Anchor A):
- **XLS-x402-on-XRPL v0.1 draft** — first canonical XLS for agentic paid-tool envelope on XRP Ledger
- Payload format + settlement + routing + attestation + wire format (see full spec in Jun 11 session)
- Reference implementation in n-payment `src/xrpl/x402.ts` (~300 LOC, MIT)
- Timing:
  - Q3 2026: v0.1 draft posted to XRPLF/XRPL-Standards GitHub Discussions
  - Q4 2026: v0.2 with community feedback + formal author status
  - Q1 2027: validator review begins
  - Q2 2027: amendment vote entered (target ~80% consensus)
  - Q2 2027: mainnet activation (if consensus reached)
- Estimated effort: ~50h across 12 months

---

## Pattern 4 — rippled C++ contribution

**Definition**: Submit at least one C++ patch to XRPLF/rippled or XRPLF/clio that gets reviewed, revised, and merged. Marks transition from "external contributor" to "insider" status.

**Tequ evidence**: NFTokenMintOffer amendment merged into rippled Feb 15, 2025. His first C++ patch. Community precedent.

**Joel Mun evidence**: Not applicable (DevRel, not core-protocol).

**Pham application** (per Jun 11 workspace research Anchor C1):
- **1 small C++ PR to XRPLF/clio** (clio is C++ but more accessible than rippled core)
- Candidate PRs:
  1. `feat(clio): decode XLS-x402 envelope in tx response` — adds parseX402Envelope helper (my recommended pick — ties to Anchor A)
  2. `feat(rippled): expose active-amendments in ledger_data method`
  3. `perf(clio): batch account_lines query optimization`
- Effort: ~30h (research existing code + patch + tests + review + revisions)
- Timing:
  - Q3 2026: familiarize with rippled/clio codebase; write local patch
  - Q4 2026: submit PR + address review comments
  - Q1 2027: PR merged (target Feb 2027, matching Tequ's Feb 2025 milestone)

---

## Pattern 5 — Sustained daily engagement

**Definition**: Post frequently across social/community channels. Not spam — but consistent daily presence.

**Tequ evidence**: 9 530 X posts over 9 years = 2.9 posts/day sustained. 40+ blog posts. Regular attendance at Japanese XRPL events.

**Joel Mun evidence**: 12 years on X (though only 257 posts = high-signal, low-volume). Daily Telegram channel updates for Korean Web3.

**Pham application**:
- Currently: Substack posts (bi-weekly) + X posts (~1/day) + LinkedIn (weekly)
- Target: sustain current cadence + add:
  - Vietnamese Telegram channel `@openx_vn` — daily Vietnamese Web3 updates
  - Vietnamese Notion mirror of Substack + tutorials
  - Weekly sqrDAO all-hands attendance (already planned per outreach cadence)
- **Not the differentiator by itself** — but combined with other patterns amplifies signal-to-noise

---

## Pattern 6 — Community role ownership

**Definition**: Become THE recognized go-to person for a specific niche (either language-region or technical-domain).

**Tequ evidence**: Owns Japanese XRPL ecosystem virtually alone. All Japanese XRPL developers know Tequ. XRPLF recognizes Tequ as the Japan-language reference.

**Joel Mun evidence**: Owns Korean XRPL/Web3 educator role via joelweb3kr Telegram + formal DevRel Ripple APAC role.

**Pham application** — **THIS IS THE UNIQUE EDGE**:
- **Vietnamese/SEA XRPL is empty** — no dedicated Ripple/XRPLF person for Vietnamese/SEA
- Pham has 4-priority-room presence:
  - sqrDAO Vietnam (~100 active members)
  - APAC DAO HCMC (3 000+ members + 4M enthusiasts + Tour 2.0 planned)
  - Superteam Vietnam (~1K members)
  - Risein (400K globally, ~60K APAC)
- Combined = ~3 700+ active builders + 4M+ enthusiasts influence
- **No one at Ripple currently owns Vietnamese/SEA developer relations**

**Path to ownership**:
- Q3-Q4 2026: 12 Vietnamese tutorials establish Pham as the Vietnamese-language XRPL technical writer (patterns 1 + 5)
- Q4 2026 - Q1 2027: Monthly Vietnamese XRPL AMA (Zoom / Zalo / Telegram) — Pham hosts
- Q1 2027: Vietnamese XRPL builder cohort formation — 10+ Vietnamese devs building on XRPL primitives using Pham's material (n-payment SDK + xrpl-builder MCP)
- Q2 2027: Pham recognized informally as "the Vietnamese Tequ"

---

## Pattern combination × 12-month plan mapping

Each pattern has different weighting per quarter:

| Quarter | P1 Language content | P2 Utility cluster | P3 Protocol auth | P4 C++ patch | P5 Sustained engagement | P6 Community ownership |
|---|---|---|---|---|---|---|
| Q3 2026 | 30% (6 tutorials) | 25% (ship 3 sites) | 20% (v0.1 draft) | 5% (research) | 10% | 10% |
| Q4 2026 | 25% (6 more) | 5% (maintenance) | 25% (formal author) | 20% (submit PR) | 10% | 15% |
| Q1 2027 | 15% (retros) | 5% | 20% (vote enters) | 25% (PR merged) | 15% | 20% |
| Q2 2027 | 10% | 5% | 15% (mainnet) | 5% (maintenance) | 15% | 50% (cohort formation) |

**Total 250h effort split**:
- P1 Language content: ~60h (24%)
- P2 Utility cluster: ~25h (10%)
- P3 Protocol authorship: ~50h (20%)
- P4 C++ patch: ~30h (12%)
- P5 Sustained engagement: ~25h (10%)
- P6 Community ownership: ~60h (24%)

---

## What's DIFFERENT from Tequ (Pham's advantages)

3 things Pham has that Tequ didn't:

### Advantage 1 — SDK production before utility

Tequ started with utilities (websites). Pham starts with a shipping SDK (n-payment v0.29.1, 36 npm versions). This is a **higher-signal foundation** — SDKs get downloaded, tracked in package registries, cited in dev tools.

Pham can leverage this by:
- Each utility site at `*.phamnim.dev` **wraps n-payment SDK** for the specific pain point
- Every Vietnamese tutorial references n-payment SDK as the standard
- xrpl-builder MCP + xrpl-cli-ng are **developer-tools moats** Tequ didn't have

### Advantage 2 — Funded status

Tequ had no formal funding until XLS-30d activated (Mar 2024, ~7 years after starting). Pham has **HyperMove × GOAT funded status as of Jun 16 2026** — a $100K+ grant program participation that gives Pham legitimate signaling.

Pham can leverage this by:
- Every DM to Joel Mun / Ripple / XRPLF mentions HyperMove × GOAT as credibility marker
- Grant applications (Wave 9/10) start with strength position vs cold applicants
- Media coverage: HyperMove × GOAT already generated 1 Substack + 1 press mention Jun 2026

### Advantage 3 — Vietnamese/SEA empty market

Tequ competed with existing Japanese-language crypto writers (many). Pham has **no direct competitor in Vietnamese** for XRPL-specific content. **First-mover advantage on the empty seat.**

Pham can leverage this by:
- Vietnamese XRPL builder cohort seeding (Anchor C2) unopposed
- Ripple APAC DevRel Vietnamese-language role application is unopposed
- APAC DAO Tour 2.0 first stop in Vietnamese city = unopposed

---

## What's DIFFERENT from Joel Mun (Pham's tradeoffs)

Joel Mun's path is faster (industry professional → hired) but requires:
- Prior established Korean crypto industry career (which Joel had pre-Ripple)
- Full-time employment commitment (Pham prefers builder-founder path)
- Less protocol-level contribution (DevRel is education, not core-protocol)

Pham's path (community-contributor via Tequ pattern) provides:
- Continued autonomy — Pham keeps OpenX + n-payment
- Deeper protocol influence via XLS-x402
- Multiple credibility axes (SDK + protocol + community)
- Grant-based funding vs employment salary

**Ideal outcome**: **HYBRID** — Pham earns XRPLF org contributor status (Tequ pattern) + Ripple Ventures partnership (industry-adjacent) + optional Ripple DevRel APAC role (Joel Mun pattern). This is why the 12-month plan targets ~75% probability of at least one meaningful outcome.

---

## Locked observation

*"Tequ and Joel Mun represent two valid paths to XRPL team standing: community-contributor (9 years) and industry-professional (5-7 years). Pham can compress both to 12 months by executing 6 patterns in parallel (language-native content, utility cluster, protocol authorship, C++ patch, sustained engagement, community role ownership), leveraging 3 unique advantages (SDK-first foundation, funded status via HyperMove × GOAT, empty Vietnamese/SEA market). The ideal outcome is a hybrid: XRPLF org contributor status via Tequ pattern + Ripple Ventures partnership + optional Ripple DevRel APAC role."*
