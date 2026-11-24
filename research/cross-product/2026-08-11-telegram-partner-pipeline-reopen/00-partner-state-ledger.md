# 00 — Partner state ledger (nim-skill enforced extraction)

> Full state of every named individual/deal found in the Aug 11 2026 Telegram export
> (`Downloads/Telegram Desktop/DataExport_2026-08-11/`), verified by direct file reads +
> grep (not summary-only), scoped to OpenX and HyperMove relevance.

## Extraction method (nim-skill discipline applied)

| Layer | What it did |
|---|---|
| **① Guard / memory read** | Checked `_nim-memory/` for prior sessions mentioning Khoa, Hoang Lam, Alvin Nguyen, Hulk — zero hits. Grepped the entire `research/` tree for the same names — zero hits (the 8 "Khoa" hits that did appear were a different persona in a Vietnamese hospital case study, a false positive correctly excluded). This is genuinely new signal, not a duplicate of known state. |
| **② Compact extraction** | Dispatched 3 parallel subagents (one per chat) to extract only deal/partnership/product-relevant lines, dropping pure banter — mirrors `nim-logcompact`'s "errors-only" strategy applied to conversation data (keep signal, drop noise, never silently drop a real signal). |
| **③ Verify (nim-enforcer discipline)** | Subagent outputs were spot-checked against direct file reads + targeted `grep`. One subagent's second-pass attempt to reproduce its own earlier "Saved Messages" report **correctly refused to fabricate** a report shape it hadn't actually verified — an nim-enforcer refusal-to-heal-with-fabrication behavior, treated as a working safeguard, not a failure. All load-bearing dates and dollar figures in this ledger are grep-verified against the raw HTML with line numbers, not accepted from summary alone. |
| **④ Working rule (WR-01..WR-06)** | WR-03: touched only the 3 export chats + the bd-team workspace, no drive-by edits. WR-04: partial reads (grep + targeted offset reads) used throughout; the full 22,398-line Khoa message51.html was read in two chunks, not blindly dumped. WR-06: tracked-memory entry logged at end of session (see `06-self-review.md`). |

## Corpus overview

| Chat | Telegram label | Who | Since | Files | Total msgs | Role in pipeline |
|---|---|---|---|---|---|---|
| chat_0001 | "Saved messages" | Pham Nim, self | 6 Jul 2023 | 1 | ~480 | Self-notes / bookmark dump, sparse BD signal |
| chat_0003 | "Dev x" | NIM + Hoang Lam (@danghlam) + Alvin Nguyen (@AlvinIchikun) + Hulk (@HucHuc06) | 6 Nov 2025 | 4 | 3,903 outgoing | Hands-on builder group, dormant-but-warm |
| chat_0004 | "Khoa" | Pham Nim + Khoa (1:1) | 30 Apr 2022 | 51 | tens of thousands | Deep personal-friend + BD channel, **active deal in flight right now** |

Correction to the user's stated file count: chat_0004 has **51 message files**, not 37 as estimated pre-extraction — confirmed by reading `messages51.html`'s trailing content through 11 Aug 2026 13:36 (today, matching this session's current-time context), with zero further pagination link.

---

## Ledger — pending deals (open, unresolved)

### D1. HSC AMA slots (Aug 5 + Aug 6) — outcome unknown, execution moved off-chat

| Field | Value |
|---|---|
| Counterparty | HSC (Ho Chi Minh conference org) — contact **Ksenia Shik HSC** |
| Deal type | Free AMA speaking slots |
| Product framed | **"Leo Labs" / branded as HyperMove's payment-rail positioning** |
| Status | **Confirmed booked, execution unverifiable from this export** |
| Key dates | Jul 29 16:33 Ksenia first offer (paid $4,500 → declined) · Jul 30 15:31 Ksenia offers 2 free slots (Global RWA Aug 5, Stablecoin Rails & Payments Aug 6) · Jul 30 21:45 Khoa relays "confirm Aug 6" and NIM agrees ("6/8 thì đúng là payment rails") · Aug 3 16:40 Ksenia asks whether to introduce as "Leo Labs" or "HyperMove" — **NIM answers "LeoLab"**, confirms himself as speaker for both · Aug 4 18:35 Khoa adds NIM directly into a dedicated HSC Telegram group (`t.me/+MaicEvyi7lBkNjQy`) · Aug 5 09:10 Khoa tells NIM "check feedback in the HSC group" |
| **Blind spot (honestly flagged)** | The actual AMA execution + attendee feedback lives in the separate HSC Telegram group, which is **not part of this data export**. This ledger cannot confirm whether the Aug 5/6 AMAs actually happened, how they went, or whether any lead came from them. |
| Action needed | Pham should check the HSC group directly (outside this session's data) for outcome; if positive, this is a ready-made case-study/testimonial source for HyperMove's payment-rails narrative. |

### D2. HSC Hilton Saigon conference sponsorship — "Conviction Week," Aug 15 — separate, bigger, unresolved

| Field | Value |
|---|---|
| Counterparty | Same HSC / Ksenia Shik |
| Deal type | Physical conference sponsorship package |
| Package offered (Jul 23 22:05) | Main Stage panel slot on **"Global AI Landscape: Opportunities & Lessons"** + logo placement across event materials + other benefits (deck: `docsend.com/view/34jtzvbz6duh8wu7`) |
| Venue/date | Hilton Saigon, Aug 15, 2026 ("Conviction Week") |
| Registration status | Confirmed — Jul 23 message confirms "we received registration for your founder for Ho Chi Minh HSC Conference (Aug 15, Hilton Saigon) — looking forward to welcoming Leo Lab" |
| Sister event | HSC Asset Management Conference Singapore (Token2049, Oct 8) — also mentioned, not yet acted on |
| Status | **Registered/confirmed to attend, sponsorship-tier terms not visible past registration in this export** |
| Action needed | Confirm final sponsorship deliverables + prepare a real presence at Aug 15 event (this is 4 days from today, Aug 11 — time-sensitive). |

### D3. HyperMove naming/branding for external audiences — unresolved as of Aug 3

| Field | Value |
|---|---|
| Nature | Not a deal — an internal decision blocking clean external comms |
| Evidence | Ksenia's exact question (Aug 3 16:40): *"Could you please clarify how we should introduce you - Leo Labs or HyperMove."* NIM answered "LeoLab" for HSC specifically, and separately called the product "the other one" (implying HyperMove is the real product name, LeoLab is treated as the speaker/founder-brand at HSC) |
| Risk | If Pham continues splitting external identity between "LeoLab" (personal/founder brand at events) and "HyperMove" (product), it dilutes brand-building momentum — every HSC mention builds "LeoLab" awareness, not "HyperMove" awareness. |
| Recommendation | Decide explicitly: is "LeoLab" the founder/studio brand and "HyperMove" the product (like "Alphabet" vs "Google")? If so, keep doing what's happening now but be intentional about it. If not, standardize on one name going forward for external-facing events. |

---

## Ledger — high-potential reconnects (warm, actionable, not currently pointed at OpenX/HyperMove)

### R1. Hoang Lam (@danghlam) — Dev x group, BE/contracts/hosting lead

| Field | Value |
|---|---|
| Relationship | Warm, technical collaborator since Nov 2025, still reacting to messages as of Aug 10 2026 |
| Verified technical fact | On **15 Jun 2026 16:29**, NIM personally walked this group through the exact n-payment SDK invocation: `Use n-payment on chain goat-testnet to call https://ai.overguild.com/agent-api/api/v2/agent/decisions?limit=5, pay $0.001 (in WGBTC), and summarize the top APE/FADE verdicts.` — Hoang Lam is on record discussing hosting the required server-side piece ("cái đó phải tự host thêm như cái server á"). |
| Product context | Group's own product line: FundX (Nov 2025) → OverGuild → "The Valley" farm-sim → Mar 2026 pivot to "AI Agent City" (ERC-8004 identity on Arbitrum/Celo + Chainlink CRE) → Jun 2026 AI agent marketplace ("signal-api" at `ai.overguild.com`) settling via x402/n-payment on GOAT testnet |
| Why high-potential | Already has hands-on n-payment SDK + x402 + GOAT-testnet experience — the exact stack HyperMove is built on (GOAT-funded, n-payment SDK, x402). This is not a cold technical hire, it's someone who already ran the rails. |
| Current gap | OpenX and HyperMove are never named in this group (grep-verified zero hits) — Hoang Lam has never been told these are Pham's current flagship products. |
| Open question raised in-chat (Jun 2026) | "sang tuần onboard thì đẹp" (would be nice to onboard next week) — re: an unrelated hire ("anh L"), suggesting Hoang Lam has capacity-planning conversations underway; worth checking his current availability. |

### R2. Alvin Nguyen (@AlvinIchikun) — Dev x group, FE/infra

| Field | Value |
|---|---|
| Relationship | Warm, present through recent months, engagement visibly reduced vs Hoang Lam/Hulk per subagent's read of full corpus |
| Life event | Sent a wedding invite to the group Aug 1 2026 ("Em tổ chức ở nhà hàng Khoái quận 3 ạ, 6h45 mới khai tiệc...") — a personal-life signal, still socially in the loop, good moment for a warm non-work touch (congratulate) before any BD ask. |
| Product context | Same "AI Agent City"/signal-api product as Hoang Lam; FE/infra role. |
| Why high-potential | Same reasoning as R1 — hands-on with the exact payment stack HyperMove ships. |

### R3. Hulk (@HucHuc06) — Dev x group, BE/landing pages/external BD

| Field | Value |
|---|---|
| Relationship | Warm, per subagent's read the most externally productive of the three (external BD-facing work on the group's product), but showing signs of split attention toward an outside job opportunity |
| Product context | Same group/product |
| Why high-potential | Already comfortable with external BD motion (landing pages, outward-facing comms) — could be a natural fit for helping OpenX/HyperMove distribution if re-engaged before he's fully absorbed elsewhere. |
| Urgency note | If he's drifting toward an outside role, the reconnect window narrows — worth reaching out sooner rather than later relative to R1/R2. |

### R4. Khoa (chat_0004) — already reconnected, arguably never disconnected

| Field | Value |
|---|---|
| Relationship | 4+ years, daily-contact-level warmth, physically co-located, zero transactional friction |
| Founding-fact | **Khoa personally suggested the name "OpenX"** on 28 May 2026 15:06:55 (message208367, verified by direct read) during a live naming brainstorm with NIM. He is not a passive contact — he is OpenX's namer. |
| Ongoing involvement | Pitch deck creation ("Gen giúp a 1 pitch deck cho openX"), UI/UX feedback loops, hospital-vertical outreach coordination ("chuẩn bị chào hàng OpenX cho bệnh viện làm AI quản lý dữ liệu"), Sui-native-fork discussion for OpenX, live demo link sharing (`openx-app.vercel.app`, `openx.the-valley.xyz`), and — separately — the entire live HSC deal thread above (D1/D2/D3) on HyperMove's behalf. |
| Assessment | This is not a "reconnect" target — Khoa is the single most active external accelerant Pham has for both OpenX and HyperMove right now. The only open item is closing out D1/D2/D3 above and, per this session's brief, formalizing a written thank-you/next-steps message rather than assuming the relationship self-sustains. |

---

## Ledger — dead ends / declined (for completeness, none are total losses)

| Item | Counterparty | Status | Note |
|---|---|---|---|
| HSC $4,500 → ~$4,000 AMA sponsorship | Ksenia Shik/HSC | Declined by NIM (price too high) | Converted into 2 free AMA slots instead (D1) — not a loss, a successful renegotiation. |
| SUCI Blockchain Hub × Lisk incubation pitch | Alexis \| Lisk contact list (Saved Messages) | No confirmed close, no reply logged | Pre-dates OpenX/HyperMove naming; low relevance to current products; not pursued further in this session per scope (user asked specifically about OpenX/HyperMove). |
| SUCI × BTCFi Station/Antdle × Miden/CoreDAO/Sui cold pitches | Various (Saved Messages) | No reply logged | Same — pre-dates current product naming, generic outreach templates not tied to a specific live deal; out of scope for this reopen-focused session. |

**No genuine dead end exists among the 4 people this session was asked to focus on (Khoa, Hoang Lam, Alvin Nguyen, Hulk).** Everyone is warm. The gap is exclusively about *what they're currently pointed at*, not relationship damage.
