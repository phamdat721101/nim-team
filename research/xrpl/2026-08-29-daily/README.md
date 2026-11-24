# XRPL daily research — 2026-08-29 (Sat, out-of-cadence — user-invoked)

**Day status:** SIGNAL-RICH but MIXED — the biggest NEW item is **Ripple recommending withdrawal of the XChainBridge (XLS-38) amendment** (Axelar replaced its EVM-Sidechain role; weak dev demand; ~10K lines removable), plus an **XRP treasury public company (Evernorth) set a Sept 30 shareholder vote** (SEC S-4 effective; XRPN Nasdaq listing path), **Gemini enabled XRP deposits/withdrawals over XRPL in Singapore** (Aug 25), and **RLUSD crossed $2B mcap with XRPL supply near $1B** — while XRP **pulled back −3.4% to $1.38 (−6.4% 7d)**, testing below the $1.40–$1.42 shelf.

- **AutoResearch sweep** (crypto.news XRP tag, xrpl.org blog, CoinGecko, Gemini announcement):
  1. **Ripple recommends withdrawing XChainBridge (XLS-38).** Mayukha Vadari (RippleX) announced Aug 27: the pending native-bridge amendment's intended XRPL-EVM-Sidechain role is already served by **Axelar**, developer demand hasn't emerged, and withdrawal could remove **10,000+ lines** from xrpld. Still in validator voting, NOT active; Ripple holds one vote so cannot withdraw unilaterally; developers with active XLS-38 projects can present evidence before formal withdrawal.
  2. **Evernorth becomes the first Nasdaq-listed XRP treasury company path.** SEC declared Evernorth's **Form S-4 effective** (Aug 27); Armada Acquisition Corp II shareholders (record Aug 20) vote **Sept 30** (redemptions due Sept 28); planned **XRPN** listing; active XRP treasury strategies.
  3. **Gemini enables XRP deposits/withdrawals over XRPL in Singapore** (Aug 25) — adds real blockchain transfers beyond buy/sell/store; Gemini has in-principle MAS Major Payment Institution license approval; already supports RLUSD over XRPL.
  4. **RLUSD crosses $2B mcap, XRPL supply near $1B.** Ripple reported $2B+ crossed in Aug; ~$1B issued on XRPL (Ethereum holds slightly more); CoinGecko ≈$2.11B on ~2.1B circulating; $1.98B reserves vs $1.87B circulating (Aug 20) under Standard Custody NY oversight.
- **Live market refresh** (CoinGecko/crypto.news Aug 29): XRP **$1.38** (−3.43% 24h, −6.4% 7d), **$86.87B mcap**, **$2.75B 24h vol**, 24h range **$1.36–$1.44** — a pullback testing **below the $1.40–$1.42 support shelf**.
- **Amendments/protocol**: `xrpld 3.3.0` suite advanced — `PermissionDelegationV1_1` gained validator support (XRP briefly rallied 17% to $1.43 on the news ~1 wk ago); `XChainBridge (XLS-38)` withdrawal now recommended; `fixCleanup3_3_0` still in voting; Clio 2.8.0 (Aug 20). Manifest-Flood advisory stands (disclosed Aug 18).
- **Prompt upgrade**: v4.43 → **v4.44** (adds Rule #56 XLS-38 bridge-amendment governance watch, Rule #57 XRP public-treasury-company tracker, Rule #59 exchange/network-distribution support tracker; refines Rule #54 price pullback regime; **59 rules, 66 surfaces**).
- **F2 Gstack score**: **5/5 at 87 effective unlocks (+2 delta)**. Grade: **A-**.

---

## Files

| File | Description | Lines |
|---|---|---|
| [`00-daily-report.md`](./00-daily-report.md) | Full briefing: 4 KILLER signals (XLS-38 withdrawal, Evernorth treasury company, Gemini Singapore, RLUSD $2B), price-refresh, protocol pipeline, locked sentence | ~110 |
| [`01-build-with-all-products.md`](./01-build-with-all-products.md) | 12-product execution matrix (Axelar-bridge pivot, treasury-company rail, Gemini distribution), KILLER compositions, Day-1 actions | ~80 |
| [`PROMPT-UPGRADE-2026-08-29.md`](./PROMPT-UPGRADE-2026-08-29.md) | Prompt upgrade spec: v4.43 → v4.44 (Rule #56/#57/#59 + Rule #54 refine; 59 rules, 66 surfaces) | ~55 |
| [`README.md`](./README.md) | This session index | ~20 |
