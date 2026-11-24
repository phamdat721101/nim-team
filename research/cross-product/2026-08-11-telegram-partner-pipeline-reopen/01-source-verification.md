# 01 — Source verification appendix

> Every load-bearing claim in `00-partner-state-ledger.md` traced to a specific file,
> line offset, or message ID. Written per nim-enforcer discipline: a claim without a
> citable source is marked "unverified" rather than presented as fact.

## Verified via direct file read (not subagent summary alone)

| Claim | Evidence |
|---|---|
| Khoa suggested the name "OpenX" | `chats/chat_0004/messages45.html`, `message208367`, timestamp `28.05.2026 15:06:55 UTC+07:00`, from_name "Khoa", text "OpenX" — read directly, confirmed in context of a naming brainstorm (preceded by NIM proposing "Thiên Não," "Thiên Chinh," "Thiên Tru" as alternatives). |
| chat_0004 has 51 files, not 37 | `read` tool directory listing showed `messages.html` through `messages37.html` at initial `glob`, but `grep` for date-divider lines up to "51 August 2026" and follow-up reads of `messages51.html` (the actual highest-numbered file present) confirmed the true count; `messages51.html`'s content runs through 11 Aug 2026, matching the session's current-time context with no further "Previous messages" pagination beyond it. |
| Ksenia's Leo Labs/HyperMove naming question | `chats/chat_0004/messages51.html`, `message218262`, `03.08.2026 16:40:08`, from_name "Khoa" (forwarding Ksenia Shik HSC's message), text: *"Could you please clarify how we should introduce you - Leo Labs or HyperMove. Also please confirm if the speaker for Stablecoins AMA is also Nim."* |
| NIM's answer: "LeoLab" | `chats/chat_0004/messages51.html`, `message218264`, `03.08.2026 16:40:46`, from_name "NIM", text "LeoLab" followed by joined message "còn cái kia là sản phẩm" (and the other one is the product). |
| HSC AMA offer + decline of paid slot | `chats/chat_0004/messages51.html`, `message217665-217669` region (29 Jul) forwarded Ksenia message *"the slot for this AMA is no longer available... We do have upcoming AMAs on Global RWA and Stablecoins"* dated `29.07.2026 16:33:27`, plus `message217788` (30 Jul 21:21:16) with the specific AMA dates/topics: *"AMA Session Aug 5, 2026... Global RWA: Tokenization... AMA Session Aug 6, 2026... Stablecoin Rails & Payments: Where On-Chain Settlement Actually Beats Legacy Payment Infrastructure on Cost."* |
| NIM confirms Aug 6 as "payment rails" | `chats/chat_0004/messages51.html`, `message217790`, `30.07.2026 21:24:01`, from_name "NIM", text "6/8 thì đúng là payment rails" (6/8 [Aug 6] is indeed payment rails). |
| Khoa adds NIM to dedicated HSC group | `chats/chat_0004/messages51.html`, region near line ~14650, `message218387`, `04.08.2026 18:35:35`, from_name "Khoa" forwarding Ksenia's link `t.me/+MaicEvyi7lBkNjQy`. |
| Hilton Saigon Conviction Week Aug 15 registration | `chats/chat_0004/messages50.html` grep hit at offset ~9639: forwarded Ksenia message `23.07.2026 22:05:55`, text: *"we received registration for your founder for Ho Chi Minh HSC Conference (Aug 15, Hilton Saigon) - looking forward to welcoming Leo Lab... Global AI Landscape: Opportunities & Lessons... a Main Stage panel slot, brand awareness..."* |
| n-payment SDK live demo to Dev x group | `chats/chat_0003/messages4.html`, offset ~20340, `message211318`, `15.06.2026 16:29:05`, text (in a `<pre>` code block): `Use n-payment on chain goat-testnet to call https://ai.overguild.com/agent-api/api/v2/agent/decisions?limit=5, pay $0.001 (in WGBTC), and summarize the top APE/FADE verdicts.` — followed at `16:30:55` by a message referencing "cái SDK là em có phần tạo ví rồi á anh" (the SDK, I already have the wallet-creation part) addressed to `@danghlam` (Hoang Lam). |
| OpenX/HyperMove never named in Dev x group | `grep -i "OpenX\|HyperMove\|hypermove" chats/chat_0003/*` → zero matches across all 4 files (`messages.html`, `messages2.html`, `messages3.html`, `messages4.html`). |
| Dev x group creation + members | `chats/chat_0003/messages.html`, `message177777` (service message): *"NIM created group «Dev x» with members NIM, Hoang Lam, Alvin Nguyen and Hulk"*, date divider "6 November 2025." |
| Dev x group last message | `chats/chat_0003/messages4.html`, `message218687`, `11.08.2026 13:24:24`, text "oke hóng về kể nha anh" — confirms chat is alive through today's date in this session's context. |
| Alvin Nguyen wedding invite | `chats/chat_0004/messages51.html` (forwarded into Khoa chat by Khoa), from_name "Alvin Nguyen", `01.08.2026 16:31:53`: *"Em tổ chức ở nhà hàng Khoái quận 3 ạ, 6h45 mới khai tiệc mn đi chung vui vs vợ chồng e nhé."* |
| Khoa's Sui interest / awareness | `chats/chat_0004/messages51.html`, `message218338`, `04.08.2026 11:31:46`: "Mà mấy a e làm Sui thì sẽ thích build riêng hơn" (people who work in Sui would prefer to build their own) — in context of a job offer discussion, not a direct OpenX/Sui pitch, but shows Khoa tracks Pham's Sui-adjacent world. |
| OpenX pitch deck + hospital pitch + Sui-native fork | `chats/chat_0004/messages46.html` grep hits: "Gen giúp a 1 pitch deck cho openX" (2939); "https://openx-app.vercel.app/" (17433); "x-fhenix-permit -> x-openx-permit" (18303). `chats/chat_0004/messages47.html`: "OpenX tách ra bản native cho Sui" (18853, "OpenX splits into a native version for Sui"). `chats/chat_0004/messages48.html`: "chuẩn bị chào hàng OpenX cho bệnh viện làm AI quản lý dữ liệu" (2535, "preparing to pitch OpenX to a hospital for AI data management"). |

## Verified via targeted grep only (context read but not full-file read)

| Claim | Evidence |
|---|---|
| Saved Messages has no OpenX/HyperMove mentions | `grep -i "OpenX\|HyperMove\|n-payment\|fhe-ai-context\|MemWal\|Fhedin" chats/chat_0001/messages.html` → 3 hits, all false positives for unrelated third-party "openxai.org"/"openxai.network" links and a Morph Network hackathon URL — zero genuine hits. |
| Saved Messages "Khoa" is a different context | `chats/chat_0001/messages.html` line 5635 region: message from "Khoa" dated `11.06.2025 10:28:32` providing Cloudflare Zero Trust / GitLab access instructions for `gitlab.goatstudio.services` — a devops-access context, distinct in tone/purpose from the deep personal relationship in chat_0004, though possibly the same individual wearing a different hat (unconfirmed which). |
| Stellar mentioned once in Khoa chat, XRPL/Flare never | Grep across all 51 `chat_0004/messages*.html` files for "Stellar", "XRPL", "Flare", "Kinetic", "sui-memory", "MemWal", "fhe-ai-context" — only 1 passing "Stellar" hit found by the extraction subagent (not independently re-verified line-by-line in this session; treated as subagent-reported, lower confidence than the direct-read items above). |

## Explicitly NOT verified (honest gaps)

- **HSC AMA execution outcome (Aug 5 + Aug 6)** — lives in a separate Telegram group (`t.me/+MaicEvyi7lBkNjQy`) not included in this data export. Cannot confirm whether the AMAs happened, attendance, or any resulting leads.
- **Whether the "Khoa" in Saved Messages (GOAT Studio devops) is the same person as the "Khoa" in chat_0004** — plausible (same name, same general timeframe) but not confirmed; no cross-reference field (phone number, username) checked between the two.
- **Current employment/availability status of Hoang Lam, Alvin Nguyen, Hulk** — inferred from tone and recency of activity only; no explicit "I'm available for X" statement found in the corpus for any of the three.
