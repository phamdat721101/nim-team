# Packaging + GTM playbook — winning SoDEX users with Kinetic

Applies the Gstack (Garry Tan / YC) framework stack — ICP → beachhead → value prop → GTM motions → growth loops → north-star → customer journey → competitive battlecard — to the question Pham asked: **how do we package and deliver Kinetic to acquire actual users from the SoDEX trader base, not just submit a Buildathon entry?**

> Companion: [`05-kinetic-on-sosovalue-build-plan.md`](./05-kinetic-on-sosovalue-build-plan.md) for *what* to build; this doc covers *who to ship it for and how they find it.*
> Session: [`README.md`](./README.md)

## TL;DR

- **Beachhead segment = SoDEX-active retail crypto traders ($1K–$50K accounts) who already use SoDEX for crypto perps and want AI to call the trade.** Not whales (they have OTC desks). Not first-time buyers (they're not on SoDEX yet). The middle ~10K addresses with weekly trade volume.
- **The Kinetic packaging for SoDEX users is FIVE surfaces, not one:** (1) `/sosovalue` native page, (2) Telegram bot (`@KineticBot`), (3) Discord bot (in `discord.gg/sodex` `#api-traders`), (4) browser extension overlaying `sodex.com`, (5) embed widget for the SoSoValue Terminal sidebar. Each is a different "distribution context" for the same conviction primitive.
- **The single-most-leveraged GTM motion is community-led PLG.** The SoDEX builder Discord (`#api-traders`) and SoSoValue Telegram are already filtering for our exact user. Buildathon submission becomes the entry credential.
- **The dominant growth loop is the public track-record loop.** Every resolved prediction is a social proof artifact. 5,816 → 7,000 → 10,000 predictions compound into "you can verify yourself" trust that no SoDEX competitor can replicate in <12 months.
- **North star = Weekly SoDEX trades originated by Kinetic.** Not swipes, not signups, not API calls — *trades that hit SoDEX with Kinetic as the originator,* which is the only metric that compounds with both Kinetic and SoSoValue's revenue.
- **30-60-90:** Days 0–30 = Buildathon launch + Discord penetration + Telegram bot beta. Days 30–60 = referral fee economy + browser extension + first 100 paid execution users. Days 60–90 = SoSoValue Terminal embed partnership + B2B verdict marketplace go-live + first $5K weekly trade volume routed through Kinetic.

## Step 1 — Ideal Customer Profile (ICP)

Applying the `ideal-customer-profile` skill to SoDEX's user base.

### Who lives on SoDEX in 2026-05-30?

SoDEX has been mainnet-public since Feb 1, 2026. SoPoints Season 1 + 150M $SOSO incentives drew an early base. The Closed Alpha API gating ($10K account or $300K cumulative volume or Gold tier) tells us the activity distribution.

### Primary ICP (the "must-win" user)

| Attribute | Value |
|---|---|
| **Persona name** | "Vinh the SoDEX-native Perp Trader" |
| **Demographic** | Age 24–38. Crypto-native ≥3 years. Lives in APAC (Vietnam, Indonesia, Korea, Philippines) or Eastern Europe (Türkiye, Ukraine, Russia, Romania). |
| **Account size** | $1,000 – $50,000 USD on SoDEX. (Whales have OTC; below $1K not yet API-eligible.) |
| **Trading frequency** | 5–30 trades / week. Mostly perps. |
| **Tools they use today** | TradingView for charts, SoSoValue Terminal for fundamentals, Twitter/X for narratives, Discord for alpha. |
| **Pains** | Information overload (50 charts, 10 Discord servers, 200 Twitter accounts). FOMO + revenge trading. No verifiable track record of own predictions. Spending 4+ hours/day in front of the screen. |
| **Jobs To Be Done** | (1) "Tell me what to trade and when, with reasoning I can verify." (2) "Stop me from over-trading by giving me a structured 24h conviction commitment." (3) "Build me a public track record so I can prove I'm not just lucky." |
| **Willingness to pay** | $5–$50/month for signals. $100+/month if execution is automated. Already paying SoDEX 0.04–0.07% in trading fees. |
| **Tech sophistication** | High. Comfortable with EVM wallets, EIP-712 signing, GitHub README, Discord bots. |

### Secondary ICPs (the "expand" users)

| Persona | Why they matter | When to pursue |
|---|---|---|
| **Quantitative trader / API user** ($10K+ account, runs strategies) | Direct API access via Closed Alpha; will pay for verifiable AI signals to enrich their own bots. | Days 30+ |
| **AI agent developer** (building on Sodex API, Virtuals, Holoworld) | Will integrate Kinetic's `KineticSosoIndexAgent` as a buyer contract. B2B revenue. | Days 60+ |
| **Crypto-stocks perp speculator** (trades $TSLA, $NVDA, $MSTR on SoDEX) | New TAM unlocked by SoDEX listings. Less crypto-native; benefits more from AI handholding. | Days 30–60 |
| **Passive SSI index buyer** (holds $MAG7.ssi, $DEFI.ssi, $USSI) | Less active — but Kinetic predicts rebalances, so they care about timing buys/sells. | Days 60–90 |
| **DeFAI thesis believer** (held $aixbt, $virtual, $kaito) | Sector at -11.07%; recovering narrative; Kinetic is the substantive product they wanted. | Days 0–30 (cheap acquisition during sector drawdown) |

### Anti-ICP (do NOT chase)

- **Whales >$500K accounts.** They have OTC desks and broker relationships. Kinetic's value-add is irrelevant.
- **First-time crypto buyers.** SoDEX is too sophisticated; Kinetic is too sophisticated. They go to Coinbase first.
- **Alameda-style props desks.** They build their own signal infra; Kinetic competes with their own quants.
- **Memecoin-only retail.** They don't care about ETF flows or SSI rebalances; they want pump.fun. Wrong product.

## Step 2 — Beachhead segment (Garry Tan frame)

Applying the `beachhead-segment` skill against four criteria.

| Segment | Burning Pain | Willingness to Pay | Winnable Share | Referral Potential | Score |
|---|---|---|---|---|---|
| **SoDEX-native perp traders ($1K–$50K)** | High — overtrading, FOMO, no track record | High — already paying SoDEX fees | High — Kinetic is the *only* product on SoDEX with on-chain track record | High — Discord-active, X-active, referral-friendly | **★★★★★** |
| Quants / API users | Medium — they have own infra | Very high — pay for verified signals | Medium — they may build their own | Low — quants don't viral-share alpha | ★★★ |
| AI agent developers | Medium — they want B2B contracts | Medium — they want code, not subscriptions | Low — small population on SoDEX in 2026-Q2 | Low | ★★ |
| Crypto-stocks perp speculators | High — new asset class, no AI tools yet | Medium — less crypto-native | Medium — TAM still small | Medium | ★★★★ |
| SSI passive holders | Low — set-and-forget | Low — passive | High — Kinetic owns the rebalance prediction surface | Low | ★★ |
| DeFAI thesis believers | Medium — sector underperforming | Medium | High — they want a substantive product to point at | Medium | ★★★ |

**Decision: Beachhead = SoDEX-native perp traders ($1K–$50K).** Five-star score across all four criteria. Roughly 5,000–10,000 addresses based on SoDEX's pre-Closed-Alpha eligibility floor. ~$50M weekly volume base (rough estimate from CoinDesk Q1 derivatives split).

## Step 3 — Value proposition (Garry Tan / 6-part JTBD frame)

Applying the `value-proposition` skill in the "Who · Why · What before · How · What after · Alternatives" template.

### Value proposition (Kinetic for SoDEX-native perp traders)

| Field | Statement |
|---|---|
| **WHO** | SoDEX-native perp traders trading $1K–$50K weekly volume |
| **WHY** (the JTBD) | "I'm overtrading 30+ times a week, second-guessing myself, and have no public track record to prove I'm actually skilled (vs. lucky)." |
| **WHAT BEFORE** (current alternative) | Stares at TradingView charts, juggles 5 Discord servers, watches CT alpha, places trades manually. No verifiable record. Average outcome: -30% YTD per Coinmarketcap retail data. |
| **HOW** (what Kinetic does) | "Swipe APE or FADE on AI-curated cards. Each swipe writes a 24h prediction on-chain. SoDEX execution happens automatically with TP/SL set to the card's targets. Win-rate accumulates publicly. Tier NFTs prove your skill on-chain." |
| **WHAT AFTER** (the new state) | "I make 5–10 *committed* 24h conviction trades per week, not 30 panicky ones. My ProofOfAlpha tier NFT proves I'm a Gold_Ape. My on-chain track record is queryable. SoDEX trade volume is up but my P&L is up more — because the AI catches the Fed-meeting macro that I miss." |
| **ALTERNATIVES** | (a) Pure manual trading (free, but losing). (b) Copy-trader services (off-chain, not verifiable). (c) Subscribing to Discord alpha groups ($50–$500/mo, no track record). (d) DIY bots (high effort, no AI). |

### Headline statements (test in copy)

- **Statement 1 (recommended):** *"Kinetic — turn your SoDEX trading into a public track record. AI calls the trade. You commit on-chain. Your skill becomes verifiable."*
- **Statement 2:** *"The only AI co-pilot for SoDEX with 5,816 resolved predictions on-chain. APE / FADE in one swipe. Auto-execute on SoDEX."*
- **Statement 3:** *"Stop overtrading. Start committing. Kinetic + SoDEX = 5–10 conviction trades a week, not 30 panicky ones."*

## Step 4 — Product packaging — five distribution surfaces

The mistake most agentic-DeFi products make is shipping one surface. Kinetic must ship **five surfaces** for SoDEX user acquisition, each tuned to a different distribution context.

### Surface 1 — `/sosovalue` native landing + feed (already in build plan)

| Field | Value |
|---|---|
| Audience | First-time visitors from Twitter, Buildathon submission, organic search |
| Form factor | Web app at `ai.overguild.com/sosovalue` and `ai.overguild.com/feed?surface=sosovalue` |
| Hook | Live counter: 5,816 predictions @ 60.8% accuracy; demo mode w/o wallet |
| Conversion goal | Connect wallet → first APE swipe |
| Status | In build plan (Day 1 Owner A) |

### Surface 2 — Telegram bot `@KineticBot`

| Field | Value |
|---|---|
| Audience | Active SoSoValue Community Telegram users (`t.me/SoSoValueCommunity`) and adjacent crypto Telegram groups |
| Form factor | A bot that pushes 1 conviction card per asset per day, with `/ape <id>`, `/fade <id>`, `/track-record`, `/leaderboard` commands |
| Hook | "/start → free signal → see real example → /ape costs $0.001 in USDC, executes on SoDEX" |
| Conversion goal | First wallet link → first paid `/ape` |
| Status | New — ~2 days of work using existing agent_api routes via Telethon or python-telegram-bot |
| Why it wins | Telegram is the dominant trading-community channel in APAC + Eastern Europe — exactly the ICP geography |

### Surface 3 — Discord bot in `discord.gg/sodex` `#api-traders`

| Field | Value |
|---|---|
| Audience | Self-selected SoDEX builders + power users in the official Discord |
| Form factor | A bot that posts daily card updates + win-rate stats; reacts to user `/track <wallet>` commands |
| Hook | "I'll show you my 60.8% accuracy. Will you show me yours?" — peer-pressure social loop |
| Conversion goal | Discord user mentions → linkout to web app → first swipe |
| Status | New — ~1 day after Surface 2 (shares command schema) |
| Why it wins | Highest density of SoDEX power users in any single channel; pre-filtered for our ICP |

### Surface 4 — Browser extension overlaying `sodex.com`

| Field | Value |
|---|---|
| Audience | SoDEX traders who already spend hours on `sodex.com` daily |
| Form factor | Chrome / Firefox / Brave extension that injects a "Kinetic Card" panel on the right-hand side of the SoDEX trading UI; live cards for whatever pair you're viewing |
| Hook | "Click to APE / FADE → Kinetic places the SoDEX trade you'd have placed manually, but with conviction logged on-chain" |
| Conversion goal | First in-context swipe → first auto-executed trade |
| Status | New — 2–3 days of work; requires Manifest V3 extension + content-script + signed-message wallet integration |
| Why it wins | **Highest intent-conversion surface possible.** User is already on SoDEX, already has the wallet open, already deciding what to trade. Kinetic presents the AI verdict at the exact moment of decision. |

### Surface 5 — SoSoValue Terminal sidebar embed

| Field | Value |
|---|---|
| Audience | SoSoValue Terminal users browsing token research / sector spotlights |
| Form factor | Iframe embed Kinetic ships, that SoSoValue can choose to integrate as a sidebar widget on `sosovalue.com/coins/<id>` and `/spotlights/<sector>` |
| Hook | "AI verdict on this token: APE 73% / FADE 27% — see Kinetic's track record" |
| Conversion goal | Click-through to Kinetic feed → first swipe |
| Status | New — 1 day to build, weeks/months to negotiate SoSoValue partnership |
| Why it wins | Only path to SoSoValue's existing user funnel; lifetime distribution if it lands. Buildathon submission is the credible first step toward this conversation with Levi. |

### Surface comparison

| Surface | Acquisition cost | Daily-active retention | Time-to-build | When to ship |
|---|---|---|---|---|
| `/sosovalue` web | High (need to drive traffic) | Medium | 0.5 day | Day 1 |
| Telegram bot | Low (community-resident) | High | 2 days | Days 7–10 |
| Discord bot | Very low (channel-resident) | High | 1 day | Days 8–10 |
| Browser extension | Medium (install friction) | Very high | 2–3 days | Days 14–21 |
| Terminal embed | Free (partner-driven) | Highest | 1 day code + N weeks negotiation | Days 30–60 |

## Step 5 — GTM motions ranked

Applying the `gtm-motions` skill across the seven motion types.

### Ranking for Kinetic-on-SoDEX (in execution order)

| Rank | Motion | Specific channel | Effort | Cost | Expected user volume (90 days) |
|---|---|---|---|---|---|
| **1** | **Community-led** | SoDEX Discord `#api-traders`, SoSoValue Telegram, X/Twitter @SoSoValueCrypto retweets | 2h/day for 90 days | $0 | 200–500 |
| **2** | **PLG (product-led)** | Free swipe → paid execute funnel; track-record loop; tier NFT mint social shares | Built into product | $0 | 100–300 organic |
| **3** | **Partner-led** | SoSoValue Terminal embed; AKINDO Buildathon directory; SSI vault dashboard; @LeviSoSoValue retweet | Need partnership effort | $0 in cash, high in BD | 200–1000 if Terminal embed lands |
| **4** | **Inbound content** | Long-form posts on SoSoValue blog; "I let an AI trade for me on SoDEX for 30 days, here's what happened" Twitter thread; Substack writeups | 4h/week | $0 | 100–300 |
| **5** | **Outbound (targeted)** | DM 100 SoDEX whales/power users via X with a personalized "I see you traded $TSLA — here's our verdict on the next move" | 5h/week, 1 sender | $0 | 20–50 |
| **6** | **ABM (Account-Based Marketing)** | $SOSO whales (~30 addresses); top-100 SoPoints earners; flagship perp traders | Slow + expensive | Time only | 5–20 high-LTV |
| **7** | **Paid digital** | NOT ranked — agentic-DeFi audience is too niche, paid CAC will exceed LTV. Skip. | n/a | n/a | n/a |

### Why community-first is the right ordering

- **The audience is small enough to know.** SoDEX has ~10,000 active addresses. Discord has ~few hundred power users. Twitter has 500–2000 engaged. Each can be reached by hand.
- **The audience is technical.** Inbound content, Discord engagement, and PLG self-onboarding all work without paid ads.
- **The Buildathon submission is itself a community-trust signal.** Once Kinetic is in AKINDO's official ecosystem listings, the SoSoValue team retweets, Levi DMs, the Discord notices.

## Step 6 — Growth loops

Applying the `growth-loops` skill (Reforge / Casey Winters frame). The five loop types: Viral, Usage, Collaboration, User-Generated, Referral.

### Loop 1 — Track-record viral loop (PRIMARY — uniquely Kinetic's)

```
User makes a prediction → ConvictionEngine commits on-chain → 24h later, oracle resolves
  → win = ProofOfAlpha tier NFT minted → user shares NFT screenshot on X
  → "60.8% accuracy across 5,816 predictions, here's mine"
  → followers click link → land on /sosovalue → first swipe
  → repeat
```

Triggers: Every minted tier NFT auto-generates a shareable image (composed by the existing card content engine) with the user's wallet, accuracy %, and tier badge.

**Why this is the dominant loop:** Track records compound. Every new prediction adds to the moat; every win is a fresh viral asset; every share recruits the next user. **Non-clonable in <12 months.**

### Loop 2 — Verdict-marketplace usage loop (B2B, compounding revenue)

```
KineticSosoIndexAgent.sol live → first buyer contract registers
  → buyer pays $5/verdict in USDC mirror → Kinetic delivers verdict on next $MAG7.ssi rebalance
  → buyer's contract acts on verdict → other buyer contracts see verdict in event logs
  → "wait, Kinetic predicts the next rebalance? we want that too"
  → second buyer registers → repeat
```

**Why this is the second-most important loop:** Each new buyer adds to Kinetic's USDC revenue *and* signals to other on-chain agents that paid verdicts are a thing. First-mover defensibility.

### Loop 3 — Tier NFT collaboration / status loop

```
User reaches Diamond_Hands tier (50 wins, 60% acc) → Tier NFT minted
  → Discord bot posts "@user just hit Diamond_Hands. Show your tier with /tier."
  → Other users want to /tier check → see leaderboard
  → "If they hit Diamond_Hands, I can hit Gold_Ape"
  → competitive pressure → more swipes
```

### Loop 4 — User-generated content loop (Twitter / X focused)

```
User makes a winning trade → tweets "@KineticAI called this $TSLA breakout 24h ago.
  +18% in a day. 5,816 predictions @ 60.8% acc proven on-chain"
  → Kinetic-owned account quote-tweets with the on-chain receipt
  → followers see "this is real, not pump-and-dump alpha"
  → click → land → swipe
```

Triggers: Top-performing trades each day get a "share template" on the resolution screen.

### Loop 5 — Referral loop (built-in fee economy)

```
User invites a friend → friend swipes & trades on SoDEX via Kinetic
  → 30% of Kinetic's x402 paid-execute fee + 10% of SoDEX trading fee shared back to the inviter as $SOSO
  → inviter sees passive $SOSO accumulating → posts "I'm earning $SOSO from referrals"
  → friends ask "how"
  → repeat
```

Requires: Coordination with SoDEX on the referral-fee partnership (already a feature — see "Referral Rebate Claim Is Now Live" Sodex announcement).

## Step 7 — North Star Metric (Garry Tan / Sean Ellis frame)

Applying the `north-star-metric` skill. Per Sean Ellis, the North Star should be:

- A leading indicator of long-term success
- Captures customer value
- Measurable
- Movable by the team

### Candidate North Stars

| Candidate | Captures customer value | Movable | Leading indicator | Choose? |
|---|---|---|---|---|
| Weekly swipes | Partial — engagement, not value | Yes | Weak | No |
| Weekly signups | No — can be vanity | Yes | Weak | No |
| Weekly **SoDEX trades originated by Kinetic** | Yes — both Kinetic and SoSoValue benefit | Yes | Strong | **★ Choose** |
| Cumulative on-chain track-record predictions | Yes — moat compounding | Yes | Lagging | No (lagging) |
| Weekly USDC revenue | Yes — but lagging | Yes | Lagging | No |
| Weekly active wallets | Partial | Yes | Strong | No (engagement only) |

### **North Star Metric (chosen)**

> **Weekly SoDEX trades originated by Kinetic.**

Rationale:
- Captures the value the user receives (an executed trade with conviction commitment).
- Captures the value Kinetic captures (x402 fee + SoDEX referral fee).
- Captures the value SoSoValue / SoDEX capture (trading fees + new user volume).
- Aligns all three parties to grow the same number.

### Supporting metrics constellation (3–5)

| Metric | Captures | Target by Day 90 |
|---|---|---|
| Weekly active wallets on Kinetic | Engagement | 500 |
| Weekly swipe → trade conversion rate | Funnel health | ≥30% |
| Cumulative on-chain track record (predictions resolved) | Moat depth | 7,500 (from 5,816 today) |
| Win rate (60-day rolling) | Quality | ≥60% |
| Weekly verdict-marketplace transactions ($KineticSosoIndexAgent) | B2B revenue | 100 |

These five form the **metrics dashboard** that the team reviews every Monday.

## Step 8 — Customer journey map

Applying the `customer-journey-map` skill across the five stages.

### Stage 1 — Awareness (Day 0)

- **Touchpoint:** Twitter thread post-Buildathon submission, AKINDO listing, SoSoValue blog post, SoDEX Discord post, Telegram bot intro.
- **Emotion:** Curiosity / skepticism. *"Another AI trading bot? Probably another rug."*
- **Pain to address in copy:** "Show me the on-chain receipt. Don't tell me your accuracy — prove it."
- **Conversion goal:** Click through to `/sosovalue`.

### Stage 2 — Consideration (Day 0–3)

- **Touchpoint:** `/sosovalue` landing → live demo cards → 5,816-prediction counter → tier-NFT examples.
- **Emotion:** Cautious interest. *"OK, this is real. Can it work for me?"*
- **Pain:** "I don't trust claims. I trust queries."
- **Conversion goal:** Wallet connect → first FREE swipe (no $ required).

### Stage 3 — First conviction (Day 0–3)

- **Touchpoint:** Connected wallet → APE / FADE swipe on a $MAG7.ssi rebalance card → conviction committed on-chain → resolution promised in 24h.
- **Emotion:** Anticipation. *"Let's see if it works."*
- **Pain:** "What if the AI is wrong and I look stupid?"
- **Conversion goal:** Wait 24h. See resolution. Win → ProofOfAlpha Bronze NFT mint.

### Stage 4 — First paid execution (Day 1–10)

- **Touchpoint:** After 1–3 winning predictions, the swipe UI prompts: *"You've won 3/3. Want Kinetic to actually execute on SoDEX next time?"* → consent flow → deposit USDC → SoDEX wallet linked.
- **Emotion:** Trust building. *"OK, this is the moment of truth."*
- **Pain:** "Real money. What if I lose?"
- **Conversion goal:** First paid `/ape` with `execute_trade=true`. SoDEX TP/SL placed automatically. Cap at $50 first trade.

### Stage 5 — Loyalty + advocacy (Day 10–90)

- **Touchpoint:** Daily active swiping. Tier NFT progress. Leaderboard ranking. Referral fee accumulating. Discord status as Diamond_Hands.
- **Emotion:** Identity + belonging. *"I'm a Gold_Ape. I'm a Kinetic-trader."*
- **Pain:** "What's next? I want more cards."
- **Conversion goal:** (a) refer 1+ friend (b) hit Gold_Ape tier (c) post a winning trade publicly.

## Step 9 — Competitive battlecard (vs the only meaningful peer)

Applying the `competitive-battlecard` skill against `whale-mind-ai.vercel.app`.

| Dimension | Kinetic | whale-mind-ai |
|---|---|---|
| Surface | 5 (web, Telegram, Discord, browser ext, Terminal embed) | 1 (single-page web) |
| Track record | 5,816 resolved on-chain predictions @ 60.8% acc | None visible |
| Conviction primitive | ConvictionEngine + ProofOfAlpha tier NFTs | Dashboard analytics only |
| Multi-rail | 5 chains (Base + Morph + X Layer + Somnia + ValueChain) | 1 (ValueChain) |
| B2B verdict marketplace | KineticSosoIndexAgent.sol planned (mirror of SomniaAgentMarket) | None |
| x402 paid agent API | 8 routes, 4 rails live, 1 rail planned | None visible |
| Card-swipe consumer ritual | Yes — Tinder-style, the front door | No — dashboard |
| AI engine | Multi-agent debate (Bedrock + Claude) | Single-agent inference |
| Asset coverage | BTC + ETH + SSI indices + crypto-stocks perps + (planned) tradfi indices | Crypto only |
| Open source | Source code visible (`/Users/phamdat/initia/signal/`) | Closed dashboard |
| Buildathon participation | AKINDO Wave 1 submission | Unknown |

### Common objections and how to handle

| Objection | Counter |
|---|---|
| *"Aren't you just another AI trading bot?"* | "Most AI trading bots are off-chain Discord groups with no track record. We have **5,816 predictions resolved on-chain at 60.8% accuracy**, queryable at `ai.overguild.com/api/v2/agent/track-record`. Show me another product with this." |
| *"How do I know the predictions are AI and not the team manually picking winners?"* | "Each prediction has a `dataHash` committed before the resolution, signed by our backend wallet. The on-chain `SignalRegistry` event log is public. The dataHash includes the Bedrock/Claude prompt hash. **Verifiable, not just claimed.**" |
| *"Why should I trust an AI with my money?"* | "You shouldn't, at first. Free-swipe mode requires zero deposit. After 3 winning predictions, you can opt into auto-execute with a $50 cap. We graduate trust progressively." |
| *"What if the AI hallucinates and gives me a bad call?"* | "Every card has its `confidence` score visible. Below 60% confidence the card is auto-FADE'd. Above 80% confidence is rare and high-conviction only. Plus — we cap first-trades at $50; you can never lose more than your appetite." |
| *"Won't SoDEX just build this themselves?"* | "Possibly. But (a) we're already 50% built and they're not, (b) our 12-month head start on track record is non-clonable, (c) building on top of SoDEX is *better than competing* — we make their volume go up." |

## Step 10 — 30-60-90 launch plan

The **launch plan** that converts the Buildathon submission (Day 7) into a *user acquisition machine*.

### Day 0–30 (post-Buildathon-submission)

| Week | Action | Owner | Target |
|---|---|---|---|
| 1 | AKINDO Wave 1 submission + tweet thread + Discord post + Telegram intro + Levi DM | A + B | 100 first-swipe users |
| 1 | Kinetic Telegram bot `@KineticBot` ships | B | 50 bot-installed users |
| 2 | Kinetic Discord bot deploys in `discord.gg/sodex` | B | 30 Discord-active users |
| 2 | First "I let AI trade for me on SoDEX for 7 days" Twitter thread (Pham's account) | A | 3 inbound DMs |
| 3 | "How to verify Kinetic's 60.8% track record" SoSoValue blog cross-post | A | 50 inbound clicks |
| 3 | First 10 winning prediction → ProofOfAlpha Bronze tier NFTs minted publicly | (auto) | 10 NFT tweets |
| 4 | First $5K weekly trade volume routed through Kinetic on SoDEX | both | 5 paid-execute users |
| 4 | Kinetic Wave 2 AKINDO submission with Wave 1 metrics | A | Milestone funding triggered |

**Target by Day 30:** 200 weekly active wallets, 50 paid-execute users, $5K weekly trade volume routed.

### Day 30–60

| Week | Action | Owner | Target |
|---|---|---|---|
| 5 | Browser extension (Chrome / Brave) ships beta — 50 invited testers | B | 30 active extensions |
| 5 | Referral fee economy live — invite-link drives $SOSO to inviter | both | 20 referrals |
| 6 | First $US500 / $USTech100 / $SILVER perp cards live | A | New TAM unlocked |
| 6 | KineticSosoIndexAgent.sol mainnet deploy on ValueChain | B | First B2B buyer registers |
| 7 | Outbound DM campaign to top-100 SoDEX power users | A | 10 conversions |
| 7 | "Build a buyer contract" tutorial post for AI agent developers | B | 3 buyer contracts integrated |
| 8 | Kinetic profile in @SoSoValueCrypto's monthly partner newsletter (negotiate via Levi) | A | 200 inbound clicks |
| 8 | First $25K weekly trade volume on SoDEX | both | 100 paid-execute users |

**Target by Day 60:** 500 weekly active wallets, 100 paid-execute users, $25K weekly trade volume, 3 B2B buyer contracts.

### Day 60–90

| Week | Action | Owner | Target |
|---|---|---|---|
| 9 | SoSoValue Terminal sidebar embed launches as partner integration (negotiate via Levi) | A | 1000 inbound clicks |
| 9 | Cumulative track record passes 7,000 predictions | (auto) | Marketing milestone |
| 10 | Kinetic case-study post on SSI rebalance prediction accuracy | A | 200 inbound clicks |
| 10 | Browser extension public release on Chrome Web Store | B | 200 installs |
| 11 | First Pham appearance on a SoSoValue / SoDEX X Space (negotiate via Jazon) | A | 500 listeners → 50 conversions |
| 11 | Verdict-marketplace runs 100 transactions / week | both | $500/week B2B revenue |
| 12 | Kinetic Wave 3 AKINDO submission with cumulative Wave 1+2+3 metrics | A | Continuing milestone funding |
| 12 | Apply for follow-on $SOSO ecosystem grant via Levi | A | $30K+ ecosystem grant |

**Target by Day 90:** 800 weekly active wallets, 200 paid-execute users, $50K weekly trade volume, 5+ B2B buyer contracts, 1 partnership integration with SoSoValue Terminal, $30K ecosystem grant pending.

### What success looks like at Day 90

- North Star: **800 SoDEX trades originated by Kinetic per week.**
- 200 weekly active wallets.
- 7,500+ resolved predictions @ ≥60% accuracy.
- 5 B2B buyer contracts; verdict marketplace doing 100 tx/week.
- Browser extension at 200+ installs; Telegram bot at 500+; Discord bot at 200+ active.
- Referral fee economy generating $SOSO flows.
- $50K+ weekly volume on SoDEX = ~$20–35 weekly trading fees to SoSoValue + Kinetic.
- 1 SoSoValue Terminal partnership signed, embed live or in beta.
- Kinetic in monthly @SoSoValueCrypto partner newsletter rotation.
- Personal relationship with Levi + Jazon established; pre-seed conversations possible.

## Step 11 — Marketing ideas (5 cost-effective tactics)

Applying the `marketing-ideas` skill — each costed at $0–$500.

### Idea 1 — *"30 days. 30 trades. $1,000. Verifiable."* (FREE, ★★★★★)

Pham personally documents 30 days of Kinetic-driven SoDEX trades on a public Twitter thread. Each trade is on-chain, hash-verifiable. Pham's loss / win is real.

- **Cost:** $0 (Pham's own capital, $1K cap).
- **Engagement rationale:** Founder-personal-skin is the strongest social proof. Replicates `@levelsio` model.
- **Channel:** X/Twitter thread → restitched into Substack post → repackaged as LinkedIn carousel.

### Idea 2 — Live X Space "SSI Rebalance Predictions Live" (FREE, ★★★★)

Run a live X Space the day before the next $MAG7.ssi rebalance. Pham shares Kinetic's prediction. The audience sees the prediction *before* the rebalance. The rebalance happens. Audience verifies.

- **Cost:** $0 + Pham's time.
- **Engagement rationale:** Live audience-witness-verification compounds trust faster than any blog post.
- **Channel:** X Space + recorded for YouTube.

### Idea 3 — Tier-NFT physical merch giveaway ($300, ★★★)

First 50 Diamond_Hands tier-NFT holders get a physical Kinetic hoodie + sticker pack mailed to them.

- **Cost:** $300 (50 hoodies @ $6).
- **Engagement rationale:** Status objects → hoodies on stream → ambient marketing.
- **Channel:** Announcement on Discord + Telegram + X.

### Idea 4 — Lazy-launch landing page split test ($0, ★★★)

`/sosovalue` page A/B tests three taglines (the three from Step 3) across 3 weeks. Real conversion data drives the tagline pick.

- **Cost:** $0 (Plausible / built-in analytics).
- **Engagement rationale:** Concrete data > opinion. Buildathon judges respect rigor.
- **Channel:** Existing landing page + Vercel feature flags.

### Idea 5 — "Beat Kinetic" referral bounty ($500 / month, ★★★★)

Anyone who beats Kinetic's 60.8% accuracy over a 30-day window with ≥100 trades gets a $500 bounty in $SOSO.

- **Cost:** $500/month, capped at one winner.
- **Engagement rationale:** Frames Kinetic as the benchmark. Even *trying* to beat it is a Kinetic-volume-generating activity.
- **Channel:** Discord + Telegram + X.

## Step 12 — Risk register

| Risk | Severity | Mitigation |
|---|---|---|
| SoDEX API Closed Alpha eligibility blocks production access | High | Buildathon submission is the unlock; if not granted, ship browser extension that uses user's own SoDEX session cookies (legal grey area but technically possible). |
| Track record drops below 60% accuracy during launch month | High | Only show 60-day-rolling accuracy; 1 bad week shouldn't break the social proof; can pause new card generation if accuracy drops. |
| Levi/Jazon don't engage post-Buildathon | Medium | Personal DMs + tag in tweet + show up in Discord daily for 30 days. Persistence wins. |
| Browser extension rejected by Chrome Web Store for "trading-related app" | Medium | Submit to Brave + Firefox + Edge in parallel; or ship as a sideloadable .crx hosted on `ai.overguild.com`. |
| User loses real money on first paid execution and rage-tweets | High | $50 first-trade cap; explicit "this is risky" copy; auto-FADE on confidence <60%; immediate response from Pham personally. |
| SoDEX bans Kinetic from referral-fee program | Low | Build organically without referral fee initially; layer referral when relationship is solid. |
| AKINDO Wave 1 submission rejected | Low | Multi-wave format means Wave 2 is always possible; even rejection is data. |
| Competing Buildathon submissions copy Kinetic's pattern | Low | The 5,816-prediction track record is non-cloneable; competitors would need 12 months. |

## Take-aways

- **Beachhead = SoDEX-native perp traders ($1K–$50K accounts).** Five-star score across burning-pain, willingness-to-pay, winnable-share, and referral-potential.
- **Five distribution surfaces, not one.** Native page is the hub; Telegram + Discord bots reach the community; browser extension owns the trading-moment-of-truth; Terminal embed is the long-term partner play.
- **Community-led PLG is the dominant motion** — the SoDEX Discord + SoSoValue Telegram filter for our exact ICP. Buildathon submission is the entry credential.
- **The track-record viral loop is uniquely Kinetic's.** 12 months of resolved predictions is non-clonable. Every win is a fresh viral asset. The moat compounds.
- **North star = Weekly SoDEX trades originated by Kinetic.** Aligns Kinetic + SoSoValue + SoDEX revenue.
- **Day 90 target: 800 SoDEX trades / week, 200 paid-execute users, 5 B2B buyer contracts, 1 SoSoValue Terminal partnership.** $30K ecosystem grant pending, pre-seed conversations possible.
- **The biggest risk is *not shipping all five surfaces.*** The single web page + Buildathon submission gets you to 100 users; the five-surface stack gets you to 800.

This concludes the Gstack-framework user-acquisition playbook. Read it in conjunction with [`05-kinetic-on-sosovalue-build-plan.md`](./05-kinetic-on-sosovalue-build-plan.md) (what to build) and [`06-buildathon-action-list.md`](./06-buildathon-action-list.md) (the 7-day build sprint that *launches* this playbook).
