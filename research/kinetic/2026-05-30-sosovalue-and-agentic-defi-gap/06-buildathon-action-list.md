# 7-day sprint — AKINDO Buildathon Wave 1 submission

Day-by-day action list to ship Kinetic on SoSoValue, register on AKINDO, and capture the first wave grant.

> Companion: [`05-kinetic-on-sosovalue-build-plan.md`](./05-kinetic-on-sosovalue-build-plan.md) for the implementation-grade detail.
> Session: [`README.md`](./README.md)

## TL;DR

- **7 calendar days** from kickoff to AKINDO submission.
- **2 owners** (A: narrative, frontend, content; B: backend SoDEX, Solidity, tests).
- **Daily standups** at 09:00 (15 min) + end-of-day status to a shared scratch doc.
- **Day 7 target:** Wave 1 submission live on AKINDO, demo video posted, GTM push to `@SoSoValueCrypto`, `@LeviSoSoValue`, `@sodex_official`.

## Day 0 — Friday 2026-05-30 (this session)

- [x] Re-audit Kinetic's existing SoSoValue surface (`product_context.md`, `sosovalue_client.py`, 4 PRDs, `SOSOVALUE-INTEGRATION.md`).
- [x] Capture SoSoValue / SoDEX / ValueChain ground truth ([`02-sosovalue-ecosystem-map.md`](./02-sosovalue-ecosystem-map.md)).
- [x] Run agentic-DeFi market scan ([`03-agentic-defi-market-state.md`](./03-agentic-defi-market-state.md)).
- [x] 9-gap competitive scan ([`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md)).
- [x] Implementation-grade build plan ([`05-kinetic-on-sosovalue-build-plan.md`](./05-kinetic-on-sosovalue-build-plan.md)).
- [x] Day-by-day action list (this file).
- [ ] **Owner check-in:** Pham assigns A and B, schedules kickoff.

## Day 1 — Saturday 2026-05-31

### 09:00 — Kickoff (1h, both owners)

- Walk through this action list together.
- Confirm AKINDO portal access — sign in with wallet at `https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/`.
- Verify SoSoValue API key already configured in `backend/.env` (it is — `sosovalue_client.py` shipped May 17).
- Check SoDEX account state at `sodex.com/apikeys` — eligibility for Closed Alpha API.
- Identify the SoDEX testnet equivalent or fallback strategy if mainnet is API-blocked.

### Owner A — `/sosovalue` landing page

- [ ] Copy `frontend/src/pages/Morph.tsx` → `frontend/src/pages/SoSoValue.tsx`.
- [ ] Strip Morph-specific copy. Replace with SoSoValue-first language.
- [ ] Hero: *"Kinetic on SoSoValue — research-to-execution in one card swipe."*
- [ ] Sub-hero: live counter — "5,816+ resolved predictions @ 60.8% accuracy."
- [ ] Stack diagram (use existing Mermaid pattern from Morph page): `SoSoValue Terminal → Kinetic Card → SoDEX Trade → ConvictionEngine → ProofOfAlpha`.
- [ ] Three CTAs: "Try it now" (→ `/feed?surface=sosovalue`), "Trade on SoDEX" (→ sodex.com), "Learn about the Buildathon" (→ akindo.io).
- [ ] Add route to `App.tsx`: `<Route path="/sosovalue" element={<SoSoValue />} />`.
- [ ] Local smoke test: `npm run dev` → http://localhost:5173/sosovalue loads.

### Owner B — SoDEX signer + client

- [ ] Read `https://sodex.com/documentation/trading-api/go-sdk-signing-guide` end-to-end.
- [ ] Read `https://sodex.com/documentation/trading-api/rest-v1/schema` for the order payload format.
- [ ] Create `backend/app/sodex_signer.py` — implement EIP-712 signing with 0x01 prefix byte. Test against the Go SDK's reference signature output.
- [ ] Create `backend/app/sodex_client.py` — minimal: `get_orderbook`, `place_market_order`. ~150 LOC.
- [ ] Smoke test against the SoDEX testnet (or Closed Alpha sandbox if access granted).

### End of day — sync (15 min)

- Demo `/sosovalue` page, demo `sodex_client.get_orderbook("BTC_USDC")` output.

## Day 2 — Sunday 2026-06-01

### Owner A — SsiCard + CryptoStockCard

- [ ] Create `frontend/src/components/SsiCard.tsx` — variant of existing `TokenCard.tsx` with SSI-specific UI (composition donut, momentum bar).
- [ ] Create `frontend/src/components/CryptoStockCard.tsx` — variant for $TSLA/$NVDA/$MSTR perps (candle chart, earnings calendar context from SoSoValue macro).
- [ ] Backend: extend `tracked_assets` in `db.py` with `TSLA`, `NVDA`, `MSTR` placeholder addresses + `MAG7.ssi`, `DEFI.ssi`, `MEME.ssi`.
- [ ] Backend: `content_engine.py` — add `_assemble_ssi_card()` and `_assemble_cryptostock_card()` branches.
- [ ] Backend: `signal_engine.py` — add `generate_ssi_rebalance_signals()` (watches `get_index_constituents()` for changes).

### Owner B — TP/SL + open orders + positions

- [ ] Extend `sodex_client.py` with `place_order_with_tp_sl`, `get_open_orders`, `cancel_order`, `get_positions`, `get_trade_history`.
- [ ] Smoke test full order flow on SoDEX testnet (place market BUY → cancel → reissue with TP/SL → confirm fill).
- [ ] Begin `KineticSosoIndexAgent.sol` — write the contract structure, types, errors, events. ~80 LOC.

### End of day — sync (15 min)

- Demo SsiCard rendering with $MAG7.ssi data. Demo full SoDEX order lifecycle.

## Day 3 — Monday 2026-06-02

### Owner A — Skill manifest + README rewrite

- [ ] Author `frontend/public/.well-known/sosovalue-skill.json` (use template in `05-build-plan.md`).
- [ ] Rewrite `README.md` of the `/Users/phamdat/initia/signal/` repo. Front door now leads with: *"Kinetic — research-to-execution agentic DeFi on SoSoValue + Somnia + Base + Morph + X Layer."*
- [ ] Update repo's docs/README.md with the new SoSoValue rail listed.
- [ ] Author `docs/PRD-SosoValue-Buildathon-Wave1.md` (Buildathon-specific PRD; can be one-pager).

### Owner B — Solidity contract complete + tests

- [ ] Finish `KineticSosoIndexAgent.sol` per the spec in `05-build-plan.md`.
- [ ] Write 6 Foundry tests (mirror SomniaAgentMarket test pattern).
- [ ] Run `forge build --via-ir && forge test`. All green.
- [ ] Author `contracts/script/06_DeployValueChain.s.sol`.
- [ ] Try mainnet deploy (or testnet if mainnet RPC unavailable).

### End of day — sync (15 min)

- Demo: README front door, `forge test` green, contract deployed (or staged for next morning).

## Day 4 — Tuesday 2026-06-03

### Owner A — AKINDO submission paragraph + draft video script

- [ ] Write the 200-word AKINDO submission paragraph (template in `05-build-plan.md`).
- [ ] Submit Wave 1 entry on `https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/`. Confirm wallet sign-in. Capture submission URL.
- [ ] Write the 2-minute demo video script (six beats, see `05-build-plan.md`).
- [ ] Set up screen-recording (OBS / QuickTime) and run a dry rehearsal.

### Owner B — `/sosovalue-api/*` x402 rail

- [ ] Copy `backend/app/somnia_payment.py` → `backend/app/sosovalue_payment.py`.
- [ ] Pin to ValueChain mainnet chain ID (need to confirm — check `https://sodex.com/documentation` or scan).
- [ ] Wire to a Coinbase-CDP-or-equivalent x402 facilitator that can resolve ValueChain payments. (May need to fall back to a synthetic facilitator that signs on behalf of Kinetic for testnet purposes.)
- [ ] Add `SOSOVALUE_X402_ENABLED` flag in `config.py`.
- [ ] Smoke test: `curl https://ai.overguild.com/sosovalue-api/api/v2/agent/decisions` returns 402 with payment instructions.

### End of day — sync (15 min)

- Demo: submission entry on AKINDO, x402 rail returning 402 challenge.

## Day 5 — Wednesday 2026-06-04

### Owner A — Demo video recording + landing page polish

- [ ] Record the 2-minute demo. Re-take as needed.
- [ ] Edit (cuts only — no captions or graphics overhead). Export at 1080p.
- [ ] Upload to YouTube + Twitter/X. Get URLs.
- [ ] Polish `/sosovalue` page — fix any UI bugs, ensure 5,816 prediction counter is live (not hardcoded).
- [ ] Verify the entire `/feed?surface=sosovalue` flow on production at `ai.overguild.com`.

### Owner B — End-to-end APE→trade smoke test

- [ ] Wire `SODEX_ENABLED=true` in `backend/.env`. Wire `SODEX_PRIVATE_KEY` (test wallet only). Set `SODEX_MAX_ORDER_USD=10`.
- [ ] Test the modified `/api/cards/{id}/ape` endpoint with `execute_trade=true`. Confirm the trade row in `trades` table has a non-null `sodex_order_id`.
- [ ] Verify the position resolves on SoDEX testnet (TP/SL hits expected).
- [ ] Run the `KineticSosoIndexAgent` test buyer contract → request verdict → backend agent delivers verdict → callback fires.

### End of day — sync (30 min)

- Watch the demo video together. Run through the end-to-end flow live.
- Identify any blocking issues and assign to next day.

## Day 6 — Thursday 2026-06-05

### Both owners — integration sweep

- [ ] Add `/sosovalue-api/*` to the existing `/api/v2/agent/stats` health check.
- [ ] Run `pytest backend/tests/` — confirm all green.
- [ ] Run `forge test` (contracts) — confirm all green.
- [ ] Run `npm run build` (frontend) — confirm clean dist build.
- [ ] Update `frontend/public/manifest.json` if needed (add `/sosovalue` to the start URL allowlist).
- [ ] Cross-link sessions: add a "see also: SoSoValue session" pointer to the Somnia + Morph session READMEs.
- [ ] Final pass on `README.md` front door — make sure SoSoValue is in the first three lines.

### Both owners — GTM prep

- [ ] Draft the launch tweet thread (5–7 tweets). Voice: builder, not marketing.
  - Tweet 1: "We just submitted Kinetic to the @SoSoValueCrypto Buildathon Wave 1. Research-to-execution agentic DeFi in one card swipe."
  - Tweet 2: "5,816 resolved predictions on Initia EVM @ 60.8% accuracy — public, queryable, soulbound to ProofOfAlpha tier NFTs."
  - Tweet 3: "Now extending to ValueChain via SoDEX. APE/FADE on $MAG7.ssi rebalances + $TSLA/$NVDA/$MSTR perps + $DEFI.ssi DeFAI contrarian thesis."
  - Tweet 4: "B2B: KineticSosoIndexAgent.sol is the first contract on ValueChain that lets one contract pay another for SSI rebalance verdicts. Full code below."
  - Tweet 5: "x402 paid agent API on ValueChain → 5 rails total (Base + Morph + X Layer + Somnia + ValueChain). Most chain-portable agentic-DeFi product in market."
  - Tweet 6: "Demo: [video link]. Page: ai.overguild.com/sosovalue. Submission: [AKINDO link]. cc @LeviSoSoValue @sodex_official @SoSoValueCrypto"
  - Tweet 7: "Next: Wave 2 ships KineticSosoIndexAgent on ValueChain mainnet, SSI vaults consume verdicts, $US500/$USTech100/$SILVER cards."
- [ ] Draft Discord post for `discord.gg/sodex` `#api-traders` channel — same content, more technical.
- [ ] Draft LinkedIn post (for Pham's professional network) — focus on the research-to-execution thesis, not the tech.

### End of day — sync (30 min)

- Final go/no-go for Day 7 publish. Identify any last issues.

## Day 7 — Friday 2026-06-06

### Both owners — launch day

- [ ] **09:00** — Final sweep. Run all tests. Verify `ai.overguild.com/sosovalue` is live and demoes work.
- [ ] **10:00** — Submit final Wave 1 entry on AKINDO (if Day 4 submission was placeholder, replace with full entry now). Confirm submission goes through.
- [ ] **10:30** — Post tweet thread (Owner A's account). Tag @LeviSoSoValue, @SoSoValueCrypto, @sodex_official, @SoSoValue.
- [ ] **10:45** — Post in Discord `#api-traders` and `#general`.
- [ ] **11:00** — Cross-post to Telegram `t.me/SoSoValueCommunity`.
- [ ] **11:30** — Send personal DM to Levi via X (`@LeviSoSoValue`) with the submission link. Brief — 2 sentences.
- [ ] **12:00** — LinkedIn post.
- [ ] **14:00** — Hacker News submission (if Pham has karma; else skip).
- [ ] **15:00** — Reply to early comments. Update tweet thread with any clarifications.
- [ ] **17:00** — End-of-week retro. What worked, what to improve in Wave 2.

## Post-launch (Days 8+)

### Wave 1 follow-through (next 2 weeks)

- Monitor AKINDO submission for evaluation feedback. Iterate based on milestone criteria.
- Engage with the SoSoValue Discord — answer questions, demo to other builders.
- Track $MAG7.ssi rebalance performance — if Kinetic correctly predicts the next rebalance, post the result with on-chain proof.
- Add 3 more crypto-stocks cards ($HOOD, $COIN, $PLTR) — same pattern as $TSLA.

### Wave 2 prep (weeks 3–4)

- Deploy `KineticSosoIndexAgent.sol` on **ValueChain mainnet** (was testnet for Wave 1). Requires real $SOSO for gas.
- Onboard at least one external buyer contract — ideally an SSI vault or another agent project.
- Ship `$US500`, `$USTech100`, `$SILVER` perp cards.
- Apply for follow-on $SOSO ecosystem grant.

### Long-term (months 1–3)

- Cross-promotion: every SoSoValue rail shipment gets a corresponding Somnia rail shipment (and vice versa). The two builds compound.
- Pursue ERC-8004 deployment on ValueChain — first-mover identity registration.
- Engage with Robinhood-Agentic-Trading developer community via MCP standard. Cross-port a Kinetic agent to MCP.
- Approach Robinhood / Coinbase / Kraken brokerage business development teams with the on-chain analog story.

## Risk register (live)

| Risk | Owner | Status | Mitigation |
|---|---|---|---|
| AKINDO portal requires unfamiliar wallet flow | A | open | Test on Day 1 morning during kickoff. |
| SoDEX Closed Alpha eligibility blocked | B | open | Submit Wave 1 partial submission first; request access via Buildathon. |
| EIP-712 signing incompatibility | B | open | Day 1 deliverable includes signature-vs-Go-SDK validation. |
| ValueChain RPC unstable for testnet contract deploy | B | open | Day 3 deliverable; fall back to a forked-mainnet for testing. |
| Crypto-stocks perp data unavailable for backtesting | A | open | Skip if data-gated; ship in Wave 2. |
| Levi/Jazon don't engage with the submission | A | open | Day 7 personal DM + tweet tag; if no response by Day 9, reach out via Buildathon Discord. |
| Demo video quality below bar | A | open | Day 5 record + Day 6 review; re-record if needed before Day 7. |

## What success looks like at Day 7+0

- Wave 1 entry visible on `https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/` with Kinetic's submission.
- `https://ai.overguild.com/sosovalue` live with 3 working card examples ($MAG7.ssi, $DEFI.ssi, $TSLA).
- Demo video (2 min) on YouTube + Twitter, ≥1 retweet from `@SoSoValueCrypto` or `@LeviSoSoValue`.
- `KineticSosoIndexAgent.sol` deployed (testnet OK), Foundry tests green.
- `SODEX_ENABLED=true` end-to-end working in production at `ai.overguild.com`.
- 200-word submission paragraph posted, tweet thread out, Discord post out, LinkedIn post out.

## Take-aways

- **The clock is favorable.** SoSoValue Buildathon is multi-wave; Wave 1 is reachable. Even a partial submission is fundable.
- **Owner split is clean.** A on narrative + frontend + content; B on backend + Solidity + tests. Day-by-day standups stay short.
- **The unique submission asset is the 5,816-prediction track record.** No other Buildathon submission can claim this.
- **Wave 2 compounds.** A submitted Wave 1 increases the chance Wave 2 gets read carefully; the submission narrative gets stronger every wave.
- **The cross-pollination with Somnia Dreamathon is the multiplier.** Same product, two parallel chain pushes, three submissions in 4 weeks. The narrative is "five rails, one card, one verdict, one execution layer."

This concludes the SoSoValue × Kinetic agentic-DeFi research session. Read `00-tldr.md` to refresh the headline; read `05-kinetic-on-sosovalue-build-plan.md` for the implementation detail.
