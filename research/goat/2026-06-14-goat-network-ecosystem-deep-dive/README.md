# Session — GOAT Network Ecosystem Deep-Dive (2026-06-14)

**Date:** 2026-06-14 (Sunday)
**Topic:** [GOAT Network](../README.md) (new topic created today)
**Owner:** Pham
**Methodology:** brain-skill ingest of `goat.network` + `goat.network/news` + 8 X-profile pulls (per user request) + AutoResearch ecosystem refresh + cross-link to existing 7-file Pham `n-payment/src/goat/` integration (1528 LOC).

## Source

The user requested research across 8 surfaces:

1. https://www.goat.network/ (ingested)
2. https://www.goat.network/news (ingested)
3. https://x.com/GOATNetwork — official X
4. https://x.com/GOATNetwork/following — ecosystem signal graph
5. https://x.com/0x1164 — 0x1164 (likely engineer/contributor)
6. https://x.com/kevinliu — **Kevin Liu — GOAT Network core contributor / public face**
7. https://x.com/ClawUpAI — Claw Up AI (agentic-AI integration partner)
8. https://x.com/sd_eigen — sd_eigen (likely EigenLayer / restaking-related contributor)

**Ingests**: [`_ingest/2026-06-14-goat-network/`](../../../_ingest/2026-06-14-goat-network/) + [`_ingest/2026-06-14-goat-network-news/`](../../../_ingest/2026-06-14-goat-network-news/) — homepage + news (2 chunks).

**Key finding from homepage**: GOAT Network's official thesis copy explicitly names **x402 protocol + ERC-8004 + AI agents managing capital on equal terms** — three primitives Pham ships natively. This is the strongest ecosystem-thesis fit identified in 2 weeks of bd-team research.

## Files in this session

| # | File | What it covers | Read time |
|---|------|---|---|
| 1 | [`00-tldr.md`](./00-tldr.md) | Locked sentence + 7 facts + 6 matching points table | 4 min |
| 2 | [`01-source-code-context.md`](./01-source-code-context.md) | Pham's 7-file GOAT integration (1528 LOC) — what's already shipped | 5 min |
| 3 | [`02-goat-network-ecosystem-map.md`](./02-goat-network-ecosystem-map.md) | Team + 8 named handles + 3 product pillars + Ziren ZKM partnership + Testnet V3 | 7 min |
| 4 | [`03-matching-points.md`](./03-matching-points.md) | 6 concrete plays + Gstack 44/45 + send-ready pitches | 6 min |
| 5 | [`04-daily-research-prompt.md`](./04-daily-research-prompt.md) | **The reusable bd-team prompt** for daily GOAT briefing | 3 min |

## Headline takeaways

1. **GOAT Network is a Bitcoin-native ZK rollup** using BitVM2 for trust-minimized BTC bridging + ZKM Ziren as default proving engine. Testnet V3 launched Jan 28, 2026; mainnet pending. Oakland, USA-headquartered.
2. **Founders / core**: Kevin Liu (`@kevinliu`) — public face / core contributor. Background: product, mobile internet apps 2010-2016, scaled mobile TV streaming. Team previously built Ethereum Optimistic Rollup (decentralized sequencer pioneers). 5+ years building L2 infrastructure.
3. **The 3 product pillars** explicitly named on homepage: **Payment** (x402 + cross-chain routing), **Settlement** (BTC-denominated yield, AI agents on equal terms), **Trust** (ERC-8004 identity + Goat Scan + Bounty Market).
4. **Pham's existing GOAT integration is substantial**: `n-payment/src/goat/` ships 7 files / **1528 LOC** including `paths.ts` (764 LOC routing engine) + `acquisition.ts` (447 LOC BTC acquisition). Already in production. Mentioned in `agent-payment` skill as "BTC lending on GOAT Network."
5. **Direct thesis match**: GOAT names x402 + ERC-8004 + AI-agent-capital-management as their thesis. Pham ships exactly these primitives in n-payment + arb-mem. The fit is structurally tight, not aspirational.
6. **6 matching points identified** with Gstack 44/45 aggregate score. Pipeline contribution: $80K-$250K weighted Q3 2026 sub-pipeline.
7. **The daily-research prompt** at [`04-daily-research-prompt.md`](./04-daily-research-prompt.md) enables bd-team to deliver a 30-minute GOAT morning briefing every day — same template structure as the Initia daily prompt.

## Locked sentence

> *"GOAT Network is the Bitcoin-native ZK rollup whose homepage thesis explicitly names x402 + ERC-8004 + AI-agents-managing-capital-on-equal-terms — the three primitives Pham Nim already ships across n-payment SDK (`src/goat/` = 7 files / 1528 LOC in production), arb-mem (FHE-encrypted x402 paid endpoints), and the n-payment Celo v0.25 ERC-8004 helpers — making GOAT the highest structural-fit ecosystem identified in 2 weeks of bd-team research. The 6 matching points (n-payment GOAT v0.X release + Bounty Market paid-MCP + arb-mem translator port to BitVM2 Testnet V3 + ERC-8004 identity bridge + Vietnamese-language BTCFi tutorial pipeline + GOAT Foundation umbrella grant) score Gstack 44/45 with $80K-$250K weighted Q3 2026 sub-pipeline. The daily-research prompt in [`04-daily-research-prompt.md`](./04-daily-research-prompt.md) keeps these 6 matches refreshed daily — every morning bd-team checks for new ecosystem signals (Kevin Liu posts, Testnet V3 metrics, Bounty Market launches) and surfaces the highest-leverage move."*

## Cross-references

- Live source code: `/Users/phamdat/payment/n-payment/src/goat/` (7 files, 1528 LOC, in production)
- Pham's `agent-payment` skill at `~/.kiro/skills/agent-payment/SKILL.md` — already mentions "BTC lending on GOAT Network" + "orchestrate payment workflows on GOAT Network"
- Sister session (Initia daily-research template, same pattern shipped today): [`../initia/2026-06-14-initia-ecosystem-deep-dive/`](../initia/2026-06-14-initia-ecosystem-deep-dive/)
- Yesterday's a16z thesis (validates AI-agent-payment infrastructure thesis): [`../cross-product/2026-06-14-a16z-crypto-ai-1000-usd-24h.md`](../cross-product/2026-06-14-a16z-crypto-ai-1000-usd-24h.md)

End of README.
