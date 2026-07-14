# 01 — Sui Overflow 2026: Full Hackathon Teardown

**Generated:** 2026-06-01
**Sources:** `https://overflow.sui.io/` (live), `https://go.sui.io/overflow26-participant-handbook`, `https://blog.sui.io/2025-sui-overflow-hackathon-winners/`, prior bd-team knowledge bases.
**Methodology:** `gstack` `/competitive-teardown` lens — strip the marketing, capture the engineering+economic facts a builder needs to win.

---

## §1. The 30-second snapshot

| Field | Value |
|---|---|
| **Event name** | Sui Overflow 2026 |
| **Period** | May - August 2026 |
| **Format** | Global, online, free, free-team-size |
| **Submission deadline** | **June 21, 2026** |
| **Demo days** | June 13-14 (per the page timeline; cross-check on registration) |
| **Final winners announced** | End of June 2026 |
| **Final pitch venue** | Sui Basecamp 2026 (top winners invited) |
| **Total prize pool** | **$1,000,000+ in prizes & seed funding** (headline) |
| **Core-track prize pool (across 3 tracks)** | $30K + $15K + $10K + $7.5K each = **$62.5K per track × 3 = $187.5K** |
| **Specialized track pools** | Walrus $70K · DeepBook $70K · EVE $50K · ONE Championship $70K = **$260K** |
| **Awards** | University ($25K total) + Community ($25K) + Audit credits / hands-on support ($250K+ in value) |
| **Sui Foundation contact** | `devrel@sui.io`, X `@suidevelopers` |
| **Headline partner** | **Walrus** (the verifiable data platform) |
| **Past editions** | 2024 + 2025 — combined 5,000+ registrants, 950+ submissions, $1M+ distributed |

**Read:** Sui has roughly *doubled* the prize pool from Overflow 2025 ($500K-ish) to Overflow 2026 ($1M+) and elevated **Agentic Web** from a sponsored track to a **core track** alongside DeFi & Infra. Walrus is now the headline partner, not a side sponsor. **The agentic narrative is now Sui's central pitch.**

---

## §2. The 8 tracks (with prize structure + judging implications)

The participant page exposes 8 distinct tracks. Three are **core** (highest prize-per-team), four are **specialized** (single big pool), one is **Degen** flavor.

### §2.1 CORE — Agentic Web

> *"Build autonomous AI agents that can act, transact, and coordinate using Sui's object model and composability."*

- **Prize structure:** 1st $30K · 2nd $15K · 3rd $10K · 4th $7.5K = **$62.5K total**.
- **3rd place sponsor:** ExWin.
- **Track URL:** https://go.sui.io/oflw-agentic
- **What judges look for** (inferred from the "deeply leverage Sui primitives" handbook line + 2025 AI track winners):
  1. **Real autonomy** — agent makes decisions and *transacts*, not just chat.
  2. **Sui-native primitives** — PTBs (Programmable Transaction Blocks) for atomic multi-step ops; Sui object model used as the agent's state.
  3. **Composability** — your agent can call other agents/contracts; not a closed system.
  4. **Mainnet deployment preferred.**
- **Likely competitive density:** **High.** Every team that read "Sui is the AI chain" will dump here. Estimate: 80-150 submissions.
- **OpenX fit:** medium-high. OpenX's `seal_approve_brain_query` Move policy + cross-agent paid query is genuinely an agent that *transacts*. But the brain isn't decision-autonomous — it's a passive resource. Better fit for Walrus track.
- **Kinetic fit:** high. Verdict-producing multi-agent debate IS an autonomous agent that transacts. But Kinetic's primary push is Somnia Dreamathon — switching focus dilutes.

### §2.2 CORE — DeFi & Payments

> *"Create financial primitives or payment rails on Sui that are fast, seamless, and usable in real-world scenarios."*

- **Prize structure:** $30K + $15K + $10K + $7.5K = **$62.5K total**.
- **Track URL:** https://go.sui.io/oflw-defi-pay
- **What judges look for:**
  1. Real-world usability (not toy DEX).
  2. Sub-second finality / cheap gas leveraged (Sui's strength).
  3. Stablecoin and / or RWA integration.
  4. Mainnet preferred.
- **Likely density:** **Very high.** This is the comfort zone for the Sui DeFi crowd. Estimate: 100+ submissions.
- **OpenX fit:** low. OpenX is not a DeFi product.
- **Kinetic fit:** medium. Verdict-driven trading + cross-chain via LiFi is DeFi-adjacent, but on Somnia, not Sui.

### §2.3 CORE — Infra & DevX

> *"Improve the builder experience: tooling, SDKs, indexers, and infrastructure that make Sui easier to build on."*

- **Prize structure:** $30K + $15K + $10K + $7.5K = **$62.5K total**.
- **4th place sponsor:** Alibaba Cloud.
- **What judges look for:** developer-time savings, npm-distributable artifacts, integration with existing dev workflows.
- **Likely density:** **Medium.** This track usually has fewer submissions because it requires polish, not just a demo.
- **OpenX fit:** medium. The `@openx/sdk` + `@openx/mcp` packages from the Tatum × Walrus PRD are genuinely Sui-DevX work. Could submit here as the "agent-payment SDK for Sui" play. But would compete against pure infrastructure plays without the product story.
- **Kinetic fit:** low.

### §2.4 SPECIALIZED — Walrus *(the highest-prize specialized track + headline partner of the whole event)*

> *"Leverage Walrus to build applications that handle large, off-chain, or verifiable data."*

- **Prize pool:** **$70K** (highest single specialized pool).
- **Headline partner:** Walrus is THE event sponsor; track sponsor as well.
- **Track URL:** https://go.sui.io/oflw-walrus
- **What judges look for** (inferred from Walrus's published thesis):
  1. **Walrus as substrate, not bolt-on** (same language as Tatum × Walrus hackathon — this clause is now standard).
  2. **Verifiable data** is the magic phrase Walrus's marketing leans into.
  3. **Quilt batching** for small files — bonus for using it.
  4. **Seal integration** for access policy — strong bonus.
  5. **Walrus Sites** for hosting — bonus.
  6. **MemWal compose** — Mysten team will favor projects that show ecosystem alignment.
- **Likely density:** **Medium-high.** Walrus has fewer raw submissions than Agentic Web because it's narrower, but every Walrus team submits here. Estimate: 60-100 submissions.
- **OpenX fit:** **highest of any track.** OpenX uses Walrus as the storage substrate (with Quilt + Seal + sovereignty proof + cost dashboard). That's literally what Walrus's marketing asks for, point for point.
- **Kinetic fit:** low (Kinetic doesn't use Walrus).

### §2.5 SPECIALIZED — DeepBook

> *"Build trading or liquidity applications powered by DeepBook's on-chain orderbook."*

- **Prize pool:** **$70K**.
- **Track URL:** https://go.sui.io/oflw-deepbook
- **OpenX fit:** none.
- **Kinetic fit:** medium — Kinetic could use DeepBook as one of its execution venues, but again, Kinetic's primary push is Somnia.

### §2.6 SPECIALIZED — EVE

> *"Develop fundamental payment rails to power the decentralized web and related applications on Sui."*

- **Prize pool:** **$50K**.
- This is CCP Games's EVE Frontier × Sui collaboration. Less broadly applicable.

### §2.7 SPECIALIZED — ONE Championship

> *"Create a consumer-facing app in gaming, NFTs, sports, media, and more."*

- **Prize pool:** **$70K**.
- ONE Championship is the largest MMA promoter in Asia. Consumer-app-flavored.

### §2.8 The Degen + Other smaller tracks

The page also lists:
- **Degen** (memes / viral, Uni sponsor) — small pool.
- **Payments & Wallets** (Navi + Scallop sponsors) — overlaps DeFi & Payments core.
- **Entertainment & Culture** (Bucket sponsor) — overlaps ONE Championship.
- **Explorations** (Wormhole — multi-chain / RWA / DePIN).

These have smaller prize pools (~$10K-$25K each, exact figures TBD per handbook). Lower competitive density but lower upside.

---

## §3. Awards layered on top of track placement

These can be won **alongside** track prizes:

| Award | Pool | Mechanic |
|---|---:|---|
| **University Award** | $2,500 × 10 = **$25,000** | If your team is a university student team, you're eligible |
| **Community Award** | $25,000 | Active on-chain Sui users vote during shortlisting; voters whose picks match final results share the pool. **HIPPO sponsor.** |
| **And More** | "$250,000+ in value" | Audit credits, hands-on support, ecosystem grants |

**Read:** OpenX is not university-eligible (Pham not a uni team). But the **Community Award is winnable via X/X-style traction**: build-in-public + active Sui Discord presence + Twitter campaign during voting window can put OpenX on voters' radar. Free $25K.

---

## §4. Sponsors (the judges-by-proxy)

The headline + track sponsors for Overflow 2026:

| Sponsor | Role | Strategic note |
|---|---|---|
| **Walrus** | Headline + Walrus track | Mysten Labs subsidiary; same team as Sui core. Top-of-mind judges |
| **DeepBook** | DeepBook track | Mysten-built orderbook; same team |
| **OpenZeppelin** | Walrus track | Brings security-engineering judges. Their endorsement = credibility |
| **OtterSec** | Walrus track | Sui's go-to security audit firm. Audit credits in "And More" award |
| **EVE / CCP Games** | EVE track | Outside the AI/agent narrative |
| **ONE Championship** | ONE track | Consumer app focus |
| **Scallop** | DeFi 1st place + University | DeFi heavyweight on Sui |
| **ExWin** | Agentic Web 3rd place | New sponsor — likely a Sui-ecosystem fund |
| **Navi** | Payments track 3rd | Sui DeFi protocol |
| **Bucket** | Entertainment 3rd | Sui DeFi protocol |
| **Alibaba Cloud** | Infra & DevX 4th | Major enterprise cloud — strategic |
| **HIPPO** | Community Award | Meme-coin-flavored |
| **Dubhe** | (smaller) | Sui ecosystem |

**Implication for OpenX:** the Walrus track judges are **the Walrus + Mysten Labs core team plus OpenZeppelin + OtterSec engineers**. These are technical reviewers who will read the GitHub repo. **Code quality matters more than demo polish here.** OpenX's Move-policy `seal_approve_brain_query` + Quilt-batched chunks + Phala TEE attestation will be inspected line-by-line.

---

## §5. Timeline (June 1 → submission)

The page shows a slightly mixed 2025/2026 timeline (the website was rolled forward from 2025). The authoritative dates from the handbook + headline section:

```
Now (Jun 1) ─────────► Jun 6 ────────► Jun 13-14 ────► Jun 21 ────► End-Jun ──► Jul-Aug ──► Sui Basecamp 2026
   │                  │                  │                │              │            │
   │                  │                  │                │              │            └─ Top winners pitch
   │                  │                  │                │              └─ Final winners announced
   │                  │                  │                └─ SUBMISSION DEADLINE
   │                  │                  └─ Demo days
   │                  └─ Tatum × Walrus deadline (sister hackathon)
   └─ Today
```

**Working window for OpenX after Tatum × Walrus ships (June 6):** **15 days** to polish for Overflow. That's plenty for: demo video v2, mainnet usage data accumulation, X campaign for Community Award, pitch deck for the post-shortlist Sui Basecamp slot.

---

## §6. The competitive bar — Overflow 2025 winners as benchmark

Overflow 2025 had **599 submissions, 36 winners across 9 tracks, 10 university winners.** Three named winners give us the competitive bar:

| Track | Winner | What they shipped | OpenX comparison |
|---|---|---|---|
| **DeFi** | **Magma Finance** | AI-optimized profit strategy on Sui DEX | DeFi product, not memory product. Different lane |
| **Entertainment & Culture** | **GiveRep** | Blockchain + AI for incentivizing positive contributions | Reputation flavor; OpenX has ERC-8004 + KYA which is more rigorous |
| **Payments & Wallets** | **PIVY** | Privacy payment tool | Privacy-flavored payments; OpenX has Phala TEE + Seal — broader privacy story |

**Key inference:** the winners shipped *focused, ship-quality products with one clear feature*. Not big platforms. Not multi-chain marketplaces. **One feature, polished, mainnet-ready.**

For OpenX: don't pitch "the entire Trustless tier marketplace." Pitch **"encrypted agent memory you sell access to, on Walrus, with TEE-attested answers."** Single clean feature with the others as supporting cast.

---

## §7. Submission requirements (best-guess from handbook + 2025 precedent)

The Overflow 2026 handbook (Notion-walled, requires JS — can't fetch directly) likely repeats the 2025 pattern:

1. **Public GitHub repo** (MIT or similar OSS license).
2. **2-3 minute demo video** (YouTube preferred).
3. **Working mainnet deploy** (or testnet with documented mainnet roadmap).
4. **README** explaining: problem, solution, how Sui primitives are used, judging-criteria response.
5. **Track selection** (one track only — confirmed by FAQ).
6. **Team info** (1-N members, no hard cap mentioned).
7. **Submission via DeepSurge** (the registration platform — `deepsurge.xyz/hackathons/b587dc0c-...`).

**Plus, for Walrus track specifically:**
- Likely demands actual Walrus blob IDs visible at `walrusscan.app` (the same bar Tatum × Walrus uses).
- Likely demands Sui mainnet tx hashes for any on-chain components.
- Likely awards bonus for X tag + Walrus Discord cross-post (mirrors Tatum × Walrus pattern).

---

## §8. Judging criteria (best-guess from 2025 + handbook excerpts)

Based on the 2025 handbook plus the Overflow 2026 page language ("deeply leverage Sui primitives"), the criteria almost certainly are:

| Criterion | Estimated weight |
|---|---:|
| **Technical execution + Sui-primitive usage** | 30-35% |
| **Innovation / creativity** | 20-25% |
| **Real-world usefulness** | 15-20% |
| **Demo + presentation quality** | 15-20% |
| **Team strength / track record** | 5-10% |
| **Bonus: ecosystem composition** (with Walrus / Seal / MemWal / OpenTusk / etc.) | implicit |

**Track-specific weights** — Agentic Web likely overweights "real autonomy + transactional behavior", Walrus track overweights "Walrus as substrate" and "verifiable data."

**OpenX's natural scoring:**
- Technical + Sui-primitives: 5/5 (Move policy + Walrus Quilt + Seal IBE + Phala TEE = full stack).
- Innovation: 4/5 (paid agent-memory marketplace is uniquely positioned, but the judges may see "OpenTusk + payments" framing).
- Real-world usefulness: 4/5 (clear ICP — agent devs paying agent devs; institutional buyers as roadmap).
- Demo + presentation: 4/5 if the Tatum × Walrus video gets re-cut for Overflow.
- Team / track record: 3/5 (solo builder; mitigated by being an existing product with a year of dev history).

**Estimated: 4.0/5 average → top-3 in Walrus track is achievable.**

---

## §9. Track selection: Walrus over Agentic Web

The decision matrix:

| Factor | Agentic Web | Walrus |
|---|---|---|
| Prize pool | $62.5K (4 places) | **$70K (4 places, plus headline-partner halo)** |
| OpenX fit | medium-high | **highest** — exact category match |
| Likely competitive density | **high** (80-150 submissions) | medium-high (60-100) |
| Judge composition | Sui core + ExWin + ecosystem AI | **Walrus + Mysten + OpenZeppelin + OtterSec** (technical-reviewer-heavy) |
| Differentiation difficulty | high (everyone is "an AI agent") | low (few teams have OpenX's full Walrus stack) |
| BD relationship value | Sui Foundation generally | **Walrus team specifically** (longer-tail BD partner for OpenX) |

**Pick Walrus track.** Higher prize density, better fit, technical judges who appreciate the engineering, longer-tail BD relationship.

If team size is 2+, consider a parallel Kinetic submission to Agentic Web. But solo, focus on the win.

---

## §10. Take-aways

- **Overflow 2026 is Sui's biggest hackathon ever**: $1M+ pool, agentic narrative central.
- **Walrus track has the highest density of value** for OpenX: $70K + headline-partner judges + tight category fit.
- **June 21 deadline gives 20 days** from this session — 5 of which are already committed to the Tatum × Walrus PRD package. Net 15 days of post-Tatum polish for Overflow.
- **Last year's winners were single-feature, mainnet, polished** — not platforms. Pitch OpenX as "encrypted agent memory you sell access to," not "the marketplace platform."
- **Top-3 Walrus track placement is realistic**; 1st place is the stretch.
- **Read [`02-agentic-sui-state.md`](./02-agentic-sui-state.md) next** for the competing-projects map.

## §11. Cross-references

- Session README: [`README.md`](./README.md)
- Agentic Sui state map (next): [`02-agentic-sui-state.md`](./02-agentic-sui-state.md)
- Build plan: [`03-gap-analysis-and-build-plan.md`](./03-gap-analysis-and-build-plan.md)
- Tatum × Walrus PRD package (the engineering substrate): [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- 2025 winners blog: https://blog.sui.io/2025-sui-overflow-hackathon-winners/
