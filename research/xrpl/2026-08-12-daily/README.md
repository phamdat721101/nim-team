# XRPL daily research — 2026-08-12

**Day status:** SIGNAL-RICH day (Wed, in-cadence primary, first v4.34 run).

AutoResearch sweep surfaces three new signal classes:
- **Coreum XRPL bridge loses ~200,000 XRP (~$200K) after a relayer logic flaw (Aug 11-12)** —
  relayers treated attacker self-payments as legitimate deposits; an **app/bridge-layer** flaw,
  NOT an XRPL L1 consensus bug. First concrete dated security incident on the XRPL settlement path.
- **XRP ETF/derivatives weakness vs protocol strength (Aug 6-12)** — Canary XRP ETF -$81.6M net
  assets on $159.7M unrealized depreciation; Bitwise -$3.58M redemption; open interest at a 6-month
  low — while XLS-65/66 vote + RLUSD institutional adoption advance. Positioning ≠ fundamentals.
- **Institutional settlement layer accelerating (~Aug 5-12)** — RLUSD now borrowable as collateral
  on a major on-chain lending protocol without selling; Monica Long: bank pilots going live (ZILO +
  Licuido expanding XRPL institutional stack); Mastercard stablecoin credential reframed as a
  "compliance passport."

**Prompt upgrade:** XRPL v4.34→**v4.35** (2 new rules + 1 refine → 48): Rule #46 XRP
ETF/derivatives positioning tracker + Rule #47 XRPL bridge/relayer security tracker + Rule #45
CLARITY Act refined to soft/slidable (recession-grave risk). Surfaces 45→48.

**Build focus:** **K7** — n-payment bridge-relayer deposit-verification audit (Coreum flaw as
acceptance test); **K8** — x402 "compliance passport" narrative (Mastercard + RLUSD-as-collateral
+ bank pilots). Carried: K1 (XLS-65/66 vote-% tracker), K6 (XRPL Grants Fall 2026 window eval),
K2 (EU MiCA CASP RLUSD rail), Clearstar, FCC. XRP trades at **$1.02** (+0.59% 24h, $63.9B mcap),
still on the $1 floor as Bitcoin slips below $64K ahead of Wed CPI.

## Files
- `00-daily-report.md` — context + 3 signal classes + 7 sustained + impact + locked sentence
- `01-build-with-all-products.md` — cross-product build brainstorm (n-payment/HyperMove/OpenX/etc.)
- `PROMPT-UPGRADE-2026-08-12.md` — AutoResearch upgrade: v4.35 (signal-catch + discipline, 48 rules)
