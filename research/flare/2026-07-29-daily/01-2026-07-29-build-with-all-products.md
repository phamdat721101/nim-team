# Build with all products — Flare — 2026-07-29

## Decision — THESIS REWRITE

FCC is **Accepted** and FSA v1.3 is **Live**. The prior "wait for FCC" posture is retired. Build priorities shift to: (1) capture FSA v1.3 one-signature flow in n-payment/HyperMove, (2) integrate Clearstar vault as a new yield surface, (3) prepare PMW-aware tooling for when Songbird bootstrap enables user instructions.

## K1 — FSA v1.3 one-signature awareness (NEW, highest priority)

**Products:** n-payment + HyperMove + payment-skill  
**Build:** Update n-payment Flare tooling to recognize and route through FSA v1.3's single-signature flow:
- Detect single-signature XRPL memo transactions vs two-signature legacy
- Route FXRP mint+deposit through the v1.3 path automatically
- Update tool descriptions to mention "one signature" capability

**Why now:** FSA v1.3 launched Jul 28. This is the default path for new users.

## K2 — Clearstar XRP Yield Vault integration (NEW, high priority)

**Products:** n-payment + payment-skill + HyperMove  
**Build:** Add Clearstar vault as a yield destination:
- `xrpfi_clearstar_deposit(amount, source_wallet)` 
- `xrpfi_clearstar_withdraw(amount)`
- `xrpfi_clearstar_balance()`
- Document Clearstar's fully on-chain DeFi strategy (Avant + Euler)

**Why now:** Clearstar vault held 33M+ FXRP. It's the second vault available through FSA v1.3.

## K3 — FCC-aware capability gate (NEW, high priority)

**Products:** HyperMove + n-payment  
**Build:** Add FCC Songbird acceptance state to the capability object:
- `flare.protocol.fcc.status`: `accepted_on_songbird`, `songbird_trial_phase`, `songbird_bootstrap_phase`, etc.
- `flare.protocol.fcc.pmw_available`: boolean

**Why now:** FCC is approved. PMW availability is the next gating factor.

## K4 — Institutional XRPFi provider registry (carried forward from Jul 28)

**Products:** n-payment + HyperMove + payment-skill  
**Build:** Machine-readable Flare institutional provider registry.

**Jul 29 update:** Now includes Joey Wallet as a distribution channel.

## K5 — XRPFi DeFi composition layer (carried forward)

**Products:** OpenX + HyperMove + n-payment  
**Build:** Agents discover/interact with live XRPFi DeFi products.

**Jul 29 update:** Clearstar vault + Monarq vault now available through single-signature FSA flow.

## Explicit non-actions

- Do **not** build production Confidential Compute flows without verified Songbird bootstrap phase
- Do **not** promise PMW signing capability until testable interface exists on Songbird
- Do **not** claim FSA v1.3 metrics as our own metrics
- Do **not** rebuild Flare adapters before reading FSA v1.3 dev docs

## Locked recommendation

*"The Flare build posture has fundamentally changed: FSA v1.3 one-signature flow (K1), Clearstar vault integration (K2), and FCC-aware capability gating (K3) are the three highest-velocity builds this week — they capture live, verified surfaces that went live in the past 48 hours; the institutional provider registry (K4) and DeFi composition layer (K5) follow as medium-term unlocks that turn this new surface into agent-callable tools on HyperMove + OpenX."*
