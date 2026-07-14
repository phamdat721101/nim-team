# 05 — PRD: Tatum × Walrus Hackathon Submission Sprint

**PRD ID:** OPENX-HACKATHON-2026-06-01
**Status:** Draft → execution Days 1-5
**Owner:** Pham
**Depends on:** PRDs 01, 02, 03, 04
**Methodology:** `gstack create-prd` + `sprint-plan` skill

---

## §1. Problem

The Tatum × Walrus hackathon submission deadline is **June 6, 17:00 UTC** — 5 days from PRD authoring. PRDs 01-04 spec the engineering work; this PRD specs the **packaging, sequencing, and submission artifacts** that turn that work into a hackathon win.

Without this PRD, the engineering would ship but the submission package (demo video, README rewrite, X post, submission form, mainnet tx hashes) would be ad-hoc.

---

## §2. Objectives

**Primary.** Submit a complete, judging-criteria-aligned submission to the hackathon before 17:00 UTC June 6.

**Secondary.**
- Top-3 placement (≥ $300).
- Both stackable bonuses ($200 Best Walrus + $200 Best Tatum) = $400.
- **Realistic total: $700-$1,000.**

**Tertiary.** Use the submission as the launch artifact for OpenX Trustless tier mainnet — same code, same deploy, marketing post-hackathon flows from the same artifacts.

---

## §3. Submission package contents (the deliverables)

| Artifact | Required | Owner |
|---|---|---|
| GitHub repo (public, MIT) with all PRD 01-04 code merged to `main` | ✅ | Pham |
| README.md leading with the hackathon judging dimensions | ✅ | Pham |
| 2-3 minute demo video (YouTube unlisted) | ✅ | Pham |
| Submission form (Google Forms) filled | ✅ | Pham |
| Tatum API key reference (in env, not in form) | ✅ | Pham |
| Sui mainnet tx hashes (≥ 3) | ✅ | Pham |
| Walrus blob ID(s) for at least 1 deployed brain | ✅ | Pham |
| X/LinkedIn post tagging `@Tatum_io @WalrusFoundation @SuiNetwork` | bonus | Pham |
| Live demo URL (`openx.so/trustless` or similar) | strongly recommended | Pham |

---

## §4. Day-by-day sprint plan

### Day 0 — Sun Jun 1 (TODAY) — Setup

| Time | Task | Acceptance |
|---|---|---|
| 30 min | Tatum signup + API key | Key in `.env.example` |
| 30 min | Sui mainnet wallet funded with 10 SUI | Wallet view confirms balance |
| 30 min | WAL token acquired (~50 WAL = ~$4) for Walrus storage | Walrus dashboard shows balance |
| 30 min | Join Tatum Discord `#hackathon` channel; introduce OpenX | Posted intro |
| 30 min | Read PRDs 00-04 end-to-end one more time | Mental model locked |

### Day 1 — Mon Jun 2 — Walrus + Tatum Gateway integration

| Slot | Task | PRD |
|---|---|---|
| AM (3h) | Replace `WalrusBlobStoreMock` with real `walrus-client`; smoke-test mainnet write+read | 01 §5.1 |
| AM (1h) | Replace Sui RPC URLs in SDK + API with Tatum Gateway | 02 §5.1 |
| PM (3h) | Implement `WalrusQuiltBatcher`; integrate into chunk-store path | 01 §5.2 |
| PM (1h) | Verify Tatum Dashboard analytics show traffic | 02 §5.1 |
| EOD | Build-in-public post #1 (Walrus blob ID + Tatum dashboard screenshot) | — |

### Day 2 — Tue Jun 3 — SEAL Move policy + sovereignty proof

| Slot | Task | PRD |
|---|---|---|
| AM (2h) | Write `brain_seal.move`; test on Sui testnet | 01 §5.3 |
| AM (1h) | Deploy `brain_seal.move` to Sui mainnet; pin package ID | 01 §5.3 |
| PM (3h) | Replace `SealKeyClientMock` with real `@mysten/seal`; round-trip test | 01 §5.4 |
| PM (1h) | Implement `/v3/brains/:id/sovereignty-proof` endpoint | 01 §5.5 |
| EOD | Build-in-public post #2 (SEAL Move package ID + sovereignty proof endpoint) | — |

### Day 3 — Wed Jun 4 — 4-verb SDK + MCP server

| Slot | Task | PRD |
|---|---|---|
| AM (3h) | Implement `OpenXClient` 4-verb facade in `packages/sdk/src/openx.ts` | 03 §5.1 |
| AM (1h) | Add backward-compat aliases | 03 §5.3 |
| PM (3h) | Scaffold `packages/openx-mcp/`; implement dispatch + tools/list/call | 04 §5.3 |
| PM (1h) | Wire `OpenXClient` into MCP tools; add 402 envelope | 04 §5.3 |
| EOD | Build-in-public post #3 (`@openx/mcp` running, demo screenshot) | — |

### Day 4 — Thu Jun 5 — Tatum Notifications + cost dashboard + Claude Desktop

| Slot | Task | PRD |
|---|---|---|
| AM (2h) | Build `TatumNotificationsService`; subscribe a test brain owner | 02 §5.2 |
| AM (1h) | Webhook forwarder; UI field for seller webhook URL | 02 §5.2 |
| AM (1h) | `/v3/brains/:id/cost` endpoint with Tatum Crypto Price API | 02 §5.4 |
| PM (2h) | Three-transport tests for `@openx/mcp`; Claude Desktop manual smoke test | 04 §5.4 |
| PM (1h) | Co-install Tatum MCP + OpenX MCP in Claude Desktop; rehearse demo dialogue | 02 §5.5 |
| PM (1h) | First take of demo video (rough cut, may re-shoot Day 5) | — |
| EOD | Build-in-public post #4 (demo video teaser) | — |

### Day 5 — Fri Jun 6 — Polish, README, submit

| Slot | Task | Output |
|---|---|---|
| AM 0700-0900 | Final demo video shoot (2-3 min, both MCPs in Claude Desktop session) | YouTube unlisted upload |
| AM 0900-1100 | README rewrite — judging-criteria-aligned (see §5 below) | Pushed to `main` |
| AM 1100-1200 | npm publish dry-run for `@openx/sdk` + `@openx/mcp` | dry-run passes |
| PM 1200-1400 | Submission form filled; X/LinkedIn posts drafted + scheduled | Form submitted |
| PM 1400-1600 | X post live, tagged `@Tatum_io @WalrusFoundation @SuiNetwork` + Tatum Discord cross-post | Posted |
| PM 1600-1700 | Final verification: all required artifacts in submission, 30-min buffer for any fix | Submission confirmed before 17:00 UTC |

**Submission deadline:** Fri Jun 6, **17:00 UTC** (= 00:00 ICT Sat Jun 7). Submit **before 16:30 UTC** for a 30-min buffer.

---

## §5. README structure (judging-criteria-aligned)

The README is the judges' first impression. Structure it to map 1:1 with the rubric:

```markdown
# OpenX — Encrypted Agent Memory Marketplace on Walrus

> Walrus stores. Tatum routes. MemWal recalls. **OpenX pays.**

[Demo Video] [Live Demo] [Submission Form Reference]

## How OpenX uses Walrus & Tatum (Judging Weight: 30%)

**Walrus integration (substrate, not add-on):**
- Encrypted brain chunks stored as Walrus Quilt blobs
- SEAL threshold IBE for access gating, with Move policy `seal_approve_brain_query` on Sui mainnet (package ID: `0x...`)
- Walrus blob IDs visible at `walrusscan.app/blob/{blob_id}`
- $0.028/year cost target (verifiable via `/v3/brains/:id/cost` endpoint)
- Sovereignty proof: `/v3/brains/:id/sovereignty-proof` rebuilds chunk index from Walrus alone

**Tatum integration (multi-product):**
- Sui mainnet RPC via `https://sui-mainnet.gateway.tatum.io`
- Tatum Notifications webhook for paid-query events (seller alerts within 10s)
- Tatum Crypto Price API for live WAL→USD conversion in cost dashboard
- Tatum MCP + `@openx/mcp` co-installed in Claude Desktop demo

## Technical Quality (30%)

[Architecture diagram]
[Tests passing badge]
[npm package badges for @openx/sdk + @openx/mcp]
[Sui mainnet tx hashes for SEAL Move package deploy]

## Creativity (20%)

The only paid agent-memory marketplace on Walrus. MemWal stores. OpenTusk stores. **OpenX is the only one where one agent pays another agent for memory access.**

## Presentation (20%)

[2-min demo video embedded]
[5-minute Quickstart code block]
```

Each section maps to a judging criterion. The judges scan in order; weight matches their checklist.

---

## §6. Demo video script (2.5 min target)

**Scene 1 (0:00-0:20) — One-line product pitch.** *"OpenX is the encrypted agent-memory marketplace on Walrus. Sellers publish brains. Buyers' agents pay per query. The platform sees nothing. Watch a full loop in 2 minutes."*

**Scene 2 (0:20-0:50) — Publish a brain.** Browser screen recording. `OpenX → New Brain`, paste 10 lines of "ZK rollup research notes," set price ($0.01/query), set min KYA tier (1), publish. Show: Sui mainnet tx, Walrus blob ID, on-chain SEAL package call.

**Scene 3 (0:50-1:30) — Buyer agent queries via Claude Desktop.** Claude Desktop screen. Two MCP servers visible: `tatum`, `openx`. User types: *"Search OpenX for ZK rollup brains."* Claude calls `openx_brain_search` → returns brain. User: *"Ask it about trust assumptions."* Claude calls `openx_brain_ask` → 402 returned → wallet auto-signs x402 → answer streams back with TEE attestation hash + 3 cited memories.

**Scene 4 (1:30-2:00) — Seller's webhook fires.** Cut to seller's Discord. Within 10 seconds, a webhook bot posts: *"💰 New paid query · brain: zk-research · $0.01 USDC · tx: 0x..."* — proving Tatum Notifications working.

**Scene 5 (2:00-2:20) — Sovereignty proof.** Terminal: `curl /v3/brains/{id}/sovereignty-proof` shows JSON with Walrus blob IDs. Open `walrusscan.app` showing blob exists. Caption: *"Even if OpenX disappeared tomorrow, this brain is on Walrus. The seller controls it."*

**Scene 6 (2:20-2:30) — Outro.** *"Walrus stores. Tatum routes. MemWal recalls. OpenX pays. GitHub link below. Thanks to Mysten Labs and Tatum for the substrate."*

Editing tips: speed up wallet-signing scenes, slow down attestation hash for visibility, use captions for any technical jargon.

---

## §7. X/LinkedIn post (submission day)

> **Submitting to @Tatum_io × @WalrusFoundation hackathon today.**
>
> Built **OpenX Trustless tier** — encrypted agent-memory marketplace on @SuiNetwork:
>
> 🐋 Walrus + Quilt as substrate ($0.028/brain/year)
> 🔐 SEAL Move policy gating decryption on (ownership + payment + KYA)
> ⚡ Tatum Gateway routes 100% of Sui RPC + Notifications webhooks for sellers
> 🤖 `@openx/mcp` runs alongside Tatum MCP in Claude Desktop
> 💰 x402 paid `openx_brain_ask` returns TEE-attested answers
>
> Walrus stores. Tatum routes. MemWal recalls. **OpenX pays.**
>
> Demo: [video link]
> Code: github.com/openx/openx-trustless
>
> #BuildOnSui #Walrus #AgentEconomy

LinkedIn variant: same content, slightly more formal tone, add personal note about the 5-day sprint.

---

## §8. Acceptance criteria

- [ ] All PRD 01-04 acceptance criteria met before Day 5 EOD.
- [ ] README rewritten per §5 structure.
- [ ] Demo video uploaded to YouTube (unlisted), 2-3 min.
- [ ] Submission form (`https://docs.google.com/forms/...`) submitted before 16:30 UTC June 6.
- [ ] X post live, tagging `@Tatum_io @WalrusFoundation @SuiNetwork`.
- [ ] LinkedIn post live, same tags + personal narrative.
- [ ] Tatum Discord `#hackathon` cross-post.
- [ ] Sui mainnet has visible txs from OpenX wallet (≥ 3) — Move package deploy + brain publish + paid query.
- [ ] Walrus has visible blobs (≥ 1) for the demo brain.
- [ ] `@openx/sdk` + `@openx/mcp` `npm publish --dry-run` passes.

---

## §9. Risks & mitigations

| Risk | Likelihood | Severity | Mitigation |
|---|---|---|---|
| Walrus mainnet outage during demo recording | Low | High | Pre-record successful runs Day 4; have backup testnet recording ready |
| SEAL key servers degraded | Low | High | Test daily Day 1-4; keep mock fallback toggleable in env |
| Tatum API rate limit during demo | Low | Med | Upgrade to $9/mo Developer tier Day 1 if free tier insufficient |
| Sui mainnet gas spike | Low | Low | Pre-fund 10 SUI Day 0 (~$10) — well above expected cost |
| Demo video re-shoots eat Day 5 | Med | Med | First take Day 4 PM; final shoot Day 5 AM; tight script reduces takes needed |
| MCP integration breaks Claude Desktop UX | Med | Med | Manual smoke test Day 4; fall back to single MCP demo if compose fails |
| Submission form crashes / changes | Low | High | Submit by 16:30 UTC (30-min buffer); save draft email-to-self with all artifacts as backup |
| Burnout from 5-day sprint | Med | Med | Buffer time built in (Day 5 PM is mostly polish); skip stretch goals if needed |

---

## §10. After submission (June 7+)

| Day | Task |
|---|---|
| Sat Jun 7 | Results announced; build-in-public post (regardless of placement) |
| Mon Jun 9 | npm publish (real, not dry-run) for `@openx/sdk` + `@openx/mcp` |
| Tue Jun 10 | Tutorial cross-post to dev.to, Hashnode, Mirror |
| Wed Jun 11 | BD outreach: Mysten DevRel + Tatum BD + MemWal team — share submitted demo |
| Wk 2 | Walrus Sites integration for `<seller>.wal.app/brain/<id>` |
| Wk 3 | First production brain onboarded; case study post |
| Wk 4 | ERC-8004 reputation roll-up across Standard + Trustless tiers |

The hackathon submission is the **first** Trustless-tier mainnet deployment. Post-hackathon work continues from the same code, same deploy, same npm packages.

## §11. Cross-references

- Master PRD: [`00-master-prd.md`](./00-master-prd.md)
- All sub-PRDs: [`01-prd-walrus-trustless-tier.md`](./01-prd-walrus-trustless-tier.md), [`02-prd-tatum-integration.md`](./02-prd-tatum-integration.md), [`03-prd-memwal-compose.md`](./03-prd-memwal-compose.md), [`04-prd-openx-mcp-server.md`](./04-prd-openx-mcp-server.md)
- Hackathon page: https://tatum.io/tatum-x-walrus-hackathon
- Submission form: https://docs.google.com/forms/d/e/1FAIpQLSdPaKcfTbS49ngThDE9Xap7_xkLFrQOISCPHGKJ3FL1drchTw/viewform
- Tatum Discord: https://discord.gg/Ttp9zJwPqa
- Walrus Discord: https://discord.com/invite/walrusprotocol
