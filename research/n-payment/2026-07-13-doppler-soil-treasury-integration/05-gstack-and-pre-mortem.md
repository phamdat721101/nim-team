# 05 — Gstack Review + Pre-Mortem

## Gstack 15-frame review (Garry Tan)

Scored /3 per frame; aggregate on the frames that bear on this integration.

| # | Frame | Score | Reasoning |
|---|---|---|---|
| F1 | Cash flow > narrative | 2/3 | Yield-share/rake on treasury deposits is thin; the value is *retention + self-funding agents*, not a direct fee line. Real but indirect. |
| F2 | Convergence | 3/3 | XRPFi yield boom (Doppler + SOIL both live, $1M pools filling in 72h) + the self-funding-agent thesis + n-payment's shipped treasury machinery converge cleanly. |
| F3 | Asymmetric only-X | 2/3 | First agentic-payment SDK with a *pluggable multi-source XRPL yield treasury* (native SAV + CeDeFi + regulated RWA behind one policy). Differentiated, not utterly unique. |
| F4 | Leader in growing space | 2/3 | XRPFi is early + growing; n-payment is a credible agent-side leader but yield-treasury is a new surface for it. |
| F5 | Anti-establishment authenticity | 2/3 | SDK is OSS/local; but the yield sources themselves are CeDeFi/regulated (custodial) — honest tension the docs must own. |
| F6 | Reflexive loop | 3/3 | earn (paidTool) → yield (autoYield) → buffer funds payments → earn more: a genuine compounding loop. |
| F7 | Burden-of-proof inverted | 2/3 | The T0 discovery gate + "verify programmatic path before building" discipline inverts proof — but the proof isn't in hand yet (that's exactly the risk). |
| F8 | Tail optionality | 2/3 | Interface generalizes to future sources (XLS-66 lending, EVM yield, more XRPFi vaults) — good optionality; capped by the earn-on-surplus liquidity model. |
| F9 | Structural forcing | 2/3 | Idle XRPL treasury + $100B+ XRP seeking yield is a real pull; but not a hard "must-integrate-now" forcing function. |
| F10 | Convenience moat | 3/3 | One `autoYield()` primitive abstracts three sources' custody/liquidity/permission differences — strong convenience. |
| F11 | Composability | 3/3 | Extends shipped `treasury.ts` + `vault.ts` + `paidTool()` + adapter conventions; zero new chains; SOLID-consistent. |
| F12 | Contrarian-defensible | 2/3 | Abstracting heterogeneous CeDeFi/regulated/self-custodial yield behind one honest policy engine is defensible (12-18mo to replicate faithfully), but the underlying protocols are third-party. |
| F14 | Rebalancing | 2/3 | Multi-source + `rebalance()` gives portfolio flexibility; capped by lock/withdrawal constraints. |
| F15 | Anti-establishment OSS | 3/3 | Adapters + engine are MIT-able, local, no proprietary deps in the SDK layer. |

**Aggregate**: workspace **2nd-tier ship-ready**, strong on composability (F11) / reflexive loop (F6) / convenience (F10) / convergence (F2). **Explicitly contingent on T0** — F7 is only truly earned once the programmatic path is confirmed. Weakest on F1 (thin direct revenue) — the honest pitch is "self-funding agents + retention," not "yield rake."

## Pre-mortem — 5 Tigers (real risks), Paper Tigers (dismissed), Elephants (unspoken)

### Tigers (weighted, 0-3 likelihood × 0-3 impact)

- **T1 🐯 No permissionless programmatic deposit path** (likelihood 2 × impact 3 = **6, dominant**). SOIL is KYC-permissioned; Doppler may require a CeDeFi account or be wallet-UI-only. *Mitigation*: T0 gate resolves before building; AMBER/RED branches defined (Doppler-primary + SOIL degraded / advisory-only). This is the make-or-break — the whole package is scoped so a bad T0 outcome degrades gracefully rather than wasting the build.
- **T2 🐯 Custodial/counterparty risk misframed** (2 × 2 = 4). Presenting CeDeFi/regulated yields as "DeFi yield" would be dishonest + reputationally risky. *Mitigation*: `custody` field on every source + explicit docs caveat + conservative default caps + SOIL opt-in only.
- **T3 🐯 Liquidity mismatch breaks payments** (2 × 2 = 4). An agent that deposits too much and can't withdraw for 7 days (Doppler) or until term (SOIL) could fail a payment. *Mitigation*: liquid-buffer-first design; `drawDown()` never blocks on a pending withdrawal; yield is surplus-only; `liquidBufferDays` default 14.
- **T4 🐯 APR/rate assumptions go stale** (2 × 1 = 2). Hard-coding "8% RLUSD" would mislead. *Mitigation*: `quote()` at deposit time with `asOfIso`; no hard-coded APR in logic.
- **T5 🐯 Native SAV never activates** (2 × 1 = 2). XLS-65 amendment is stalled (20-54%). *Mitigation*: native-SAV behind its own sub-flag + amendment guard; Doppler/SOIL are the live paths, so the package ships value without native SAV.

**Weighted risk ≈ 3.6/15** — within the 6/15 ship-it threshold, but the dominant tiger (T1) is a genuine gate, hence **conditional GO**.

### Paper Tigers (raised, dismissed)
- *"Agents won't hold enough idle treasury to matter."* — even small idle RLUSD compounds; the loop's value is autonomy (self-funding), not size.
- *"Just wait for XLS-66 native lending."* — that's borrowing (liquidity), a different primitive; earn-on-surplus is useful now and XLS-66 is stalled.
- *"Doppler/SOIL will build their own agent SDK."* — they're yield protocols, not agent-payment SDKs; the composition (earn + route + cash-out across 27 chains) is n-payment's lane.

### Elephants (unspoken, named)
- **Is programmatic integration even possible today, or is this wallet-UI-only?** — the honest elephant; T0 exists precisely to answer it before any build spend.
- **n-payment does not custody funds — but it does orchestrate deposits into custodial protocols.** The SDK must be crystal-clear it's operating the *agent's own wallet* into third-party custody, with the trust model disclosed; it must never imply n-payment holds or guarantees the yield.
- **SOIL's KYC may exclude the exact autonomous-agent user n-payment targets.** If so, SOIL is an operator/enterprise-treasury feature, not an autonomous-agent feature — and that's fine, as long as it's framed that way.

## Ship decision

**CONDITIONAL GO.** Build **T0 first** (1-2 days). On GREEN/AMBER, proceed with Doppler-primary (T1 → T3 → T4 → T5, ~15 days), SOIL per its permissioning finding (T2, full or degraded), native-SAV behind its sub-flag pending XLS-65 activation. On RED, descope to advisory `quote()` + deposit-instructions and re-plan. Feature-flagged throughout; `yield.enabled=false` preserves today's behavior exactly. Target v0.27/v0.28.

**Cross-product**: this is the concrete implementation of the "HyperMove × XRPL lending/vault" treasury-loop analysis + the multi-rail self-funding-agent thesis — and it composes with the GOAT Bitcoin-yield path (`goat/lending.ts`) and the Stellar/MoneyGram cash-out to complete the earn → yield → cash-out substrate across three chains.
