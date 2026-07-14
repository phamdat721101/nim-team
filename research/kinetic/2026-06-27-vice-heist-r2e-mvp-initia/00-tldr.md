# 00 — TLDR

## One-paragraph version

The Nim team at Initia asked for a ~1-month risk-to-earn (R2E) MVP modeled on Cambria Dungeons, Onchain Heroes: Maze of Gains, and Axie: Den of Mysteries — short async runs, player-funded prize pools, no token emissions, one onchain action per run, free demo + onchain mode, browser-first, Base App/Farcaster wrappable, Week-2 playable target. **We ship Vice Heist** — a 3-to-5-minute pixel-art GTA-VI-Vice-City-styled heist game where each run sends the player through 5-8 rooms inside one of four target tiers (Pier, Mansion, Vault, Casino) with three skill-based risk choices per room (Stealth / Loud / Decoy), one bank-or-push decision per cleared room, four items (Lockpick / Shield / Reroll / Multiplier), and one onchain action: purchase of a Vice Key NFT whose price funds the weekly prize pool. **The unique addictive wedge nobody else can copy in 30 days:** a fifth optional "AI Crew Helper" item that costs $0.05 USDC via x402 paid through Pham's production n-payment SDK + Kinetic's existing agent-provider sidecar — the agent reads the room state, returns a hint, a reveal, or a save-a-run, and the call settles onchain. We are the only R2E team that can ship this in 30 days because our agentic-payment rail is already in production at ai.overguild.com.

## The 4 "first-and-only" claims

1. **First risk-to-earn game on Initia.** Initia VIP scoring is "Use Apps, Get Rewarded" — Vice Heist is the only R2E vertical on Initia by ship date.
2. **First R2E game with an agentic-payment item (AI Crew Helper).** Cambria, Onchain Heroes, and Axie DoM all use closed in-game item systems. Vice Heist's AI Crew Helper settles via x402 USDC through n-payment SDK — an onchain agent call inside the run.
3. **First R2E game wrapped in a legendary-game pixel aesthetic (GTA-VI Vice City).** Cambria is medieval fantasy. Onchain Heroes is generic chibi RPG. Axie DoM uses the Axie IP. Vice Heist owns the pink-and-teal Miami sunset / neon-grid / 80s-synthwave pixel aesthetic AAA games are spending nine figures to render at fidelity — we render it at 32x32 sprites and ship in 4 weeks.
4. **First R2E game that reuses ~85% of an already-deployed agentic-DeFi stack.** Kinetic ships 7 contracts on Initia EVM testnet today; Vice Heist adds 3 new contracts (`ViceHeistRun`, `ViceKey721`, `ViceRewardPool`) and reuses everything else. No other Initia-targeting team has this much pre-built infrastructure.

## Why this passes Initia's kill criteria

| Kill criterion (verbatim from brief) | How Vice Heist passes |
|---|---|
| Users do not understand the loop quickly | Heist narrative is universally understood. Free demo shows the entire 3-room intro tier in 90 seconds. |
| Users do not repeat attempts | Skill-based heist mastery + GTA-narrative "what's in the next room" curiosity + AI Crew Helper as the meta-layer = strong replay. Variable-ratio reinforcement on item drops PLUS visible risk profiles = engagement without gambling. |
| Users do not convert from demo to onchain | Heat-meter on demo runs caps demo earnings at "wanted score" 100/100 — converts on the 4th-5th run when the player wants the real leaderboard slot. |
| Choices feel too random / shallow / casino-like | Each room shows the **risk profile of all 3 choices** upfront (e.g., Stealth: 75% success → 1.4× treasure; Loud: 45% success → 2.6× treasure; Decoy: 60% success → 1.9× treasure + item). The player optimizes; the game does not optimize against them. |
| Users do not feel they can improve decision-making | A "Heist Replay" view shows other top-100 players' choice paths through the same procedural seed. Wallet-bound improvement curves are visible on `/profile`. |
| Risk/reward decision does not create tension | The bank-or-push moment after each successful room shows current pot AND next-room expected value AND next-room failure cost. Pure Kelly Criterion tension. |
| Reward model hard to explain | One sentence: "92% of every Vice Key buy goes back to players as a weekly USDC pool — top 10% skill takes 80%, bottom 90% who finished a run splits 20%, 3% Nim rake, 5% streak bonus." |
| Wrapper needs much more content | 4 heist tiers + procedural room generation (existing card_gen scheduler in Kinetic) + 12 item drops = ~600 unique room layouts at launch from ~60 hand-authored room templates. |
| Result system is exploitable | All 5-8 rooms commit to commit-reveal pattern + per-room signed VRF + run nonce sealed at Vice Key burn. Cheat-resistance by construction. |
| MVP cannot ship in 1 month | Kinetic backend + contracts + frontend = ~85% reused. New work fits the 28-day window with mandatory rest Sundays. |

## What we ship by Day 30 (Sun Jul 27)

| Surface | Live | What |
|---|---|---|
| **Contracts** (Initia EVM `evm-1` testnet) | Day 9 | `ViceKey721.sol` (ERC-721 entry NFT, $5 iUSD per key, 92% routes to `ViceRewardPool`), `ViceRewardPool.sol` (PariMutuel pool with weekly settlement), `ViceHeistRun.sol` (run lifecycle + commit-reveal). Reuses `ProofOfAlpha.sol` (player tier), `ConvictionEngine.sol` (skill score), `SessionVault.sol` (vault). |
| **Backend** (`backend/app/heist_engine.py` + 4 new tables) | Day 14 | Procedural room generator (extends `content_engine.py` 5-stage pipeline), VRF seeder, run state machine, leaderboard, weekly pool settler cron. Tracks `runs`, `rooms`, `keys`, `claims`. |
| **Frontend** (`/heist` page) | Day 14 | Pixel-art Vice City landing → Pier tier free demo → Vice Key purchase → in-run room UI with 3-choice risk picker → bank-or-push prompt → leaderboard. Tailwind v4 + DePixel font + Aseprite-exported sprites. |
| **AI Crew Helper** (x402 endpoint at `/heist-api/crew/*`) | Day 21 | New routes on the existing agent-provider sidecar (8003) + 3 paid tools (`reveal-room`, `hint-current`, `save-run`). $0.05 USDC per call. Replays through `agent_api.py` x402 router. |
| **Farcaster Mini App wrapper** | Day 24 | `manifest.json` + quick-auth + cast-share button. One-tap "Play Vice Heist on Farcaster" link. |
| **Base App wrapper** | Day 26 | Coinbase Wallet client tested for full flow. |
| **Backend tracking dashboard** | Day 14 | `/heist/admin` shows runs, RTP, conversion (free → key purchase), retention cohort, AI Crew Helper call rate. Backend tracking from Day 1 per brief. |
| **Initia VIP whitelist application** | Day 30 | Application submitted with Day-30 metrics attached. |

## Day-30 KPIs (the floor we ship at)

| Metric | Floor | Stretch |
|---|---|---|
| Total Vice Keys sold | 1,000 | 5,000 |
| Total runs | 12,000 | 50,000 |
| Free-to-paid conversion | 8% | 18% |
| Median session length | 6 min | 15 min |
| AI Crew Helper call rate (% of runs using ≥1 call) | 10% | 25% |
| Retention 14-day | 25% | 45% |
| Returning-player runs per week | 8 | 22 |
| Weekly prize pool size | $5,000 | $25,000 |
| % runs banking before final room | 50% | 60% (target — high pushes = high tension = retention) |
| RTP feedback "felt fair" survey | 70% | 85% |

## What we need from Nim / Initia

The brief asks for explicit "support needed from us" — here is the verbatim ask back:

1. **Sub-domain on initia.xyz** — `initia.xyz/vice-heist` or `vice-heist.initia.xyz` for distribution credibility.
2. **VIP whitelist fast-track** — review our application within 7 days of submission (Day 37 target). Vice Heist's unique "every run = 1 onchain action" pattern is exactly the user-activity surface VIP scoring rewards.
3. **iUSD on Initia mainnet** — when Vice Heist graduates to mainnet on Day-60, iUSD as the in-game currency would be ideal (we already test against `MockIUSD.sol` on testnet). If iUSD is not mainnet-ready, USDC via Wormhole or LayerZero alternative is acceptable.
4. **Co-marketing post** — one X post from `@Initia_Official` on launch day + Discord announcement to Initia community.
5. **Vice Key NFT mirror** — optional: mirror the Vice Key NFT collection onto Initia L1 NFT module via `CosmosDispatcher.sol` (we already merged the code) so Vice Keys appear in InterwovenKit's L1 NFT view. Improves wallet visibility 10×.

That's it. No grant ask in Week-1; we will ship the demo first and apply for VIP rewards on Day-30 metrics.

---

**Locked sentence (one paragraph, shareable):**

> *"Vice Heist is the only risk-to-earn game on Initia where every run is a 3-to-5-minute pixel-art GTA-VI Vice City heist, every onchain action is one Vice Key NFT purchase that funds a weekly prize pool, every skill choice in every room is provably onchain via commit-reveal, every player can optionally hire an AI Crew Helper agent for $0.05 USDC per call settled via x402 — the only R2E game with an agentic-payment wedge — and 85% of the backing stack is already deployed on Initia EVM testnet at ai.overguild.com. We ship the Week-2 playable on Sat Jul 11, the full MVP on Sun Jul 27, and we apply for Initia VIP whitelist with measured metrics on Day-30."*
