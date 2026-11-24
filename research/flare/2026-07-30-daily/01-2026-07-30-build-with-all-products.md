# Build with all products — Flare — 2026-07-30

## Decision — THESIS IS NOW LIVE

FSA v1.3 is **Live** since Jul 28. FCC is **Accepted** since Jul 12. The "wait" posture is retired. Build priorities: (1) capture FSA v1.3 one-signature flow in n-payment/HyperMove, (2) integrate Clearstar vault as a new yield surface, (3) prepare PMW-aware tooling for Songbird bootstrap.

## K1 — FSA v1.3 one-signature awareness (CARRY FORWARD, HIGHEST)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Update n-payment Flare tooling to recognize and route through single-signature FSA v1.3 flow:
- Detect single-signature XRPL memo transactions vs two-signature legacy
- Route FXRP mint+deposit through v1.3 path automatically
- Update tool descriptions to mention "one signature" capability
- Support all 5 wallet connections (D'CENT, Xaman, Joey Wallet, Ledger, WalletConnect)

**Why now:** FSA v1.3 launched Jul 28. Default path for new users.

## K2 — Clearstar XRP Yield Vault integration (CARRY FORWARD, HIGH)

**Products:** n-payment + payment-skill + HyperMove
**Build:** Add Clearstar vault as yield destination:
- `xrpfi_clearstar_deposit(amount, source_wallet, vault_type)`
- `xrpfi_clearstar_withdraw(amount, destination_wallet)`
- `xrpfi_clearstar_balance(address)`
- Document fully on-chain DeFi strategy (Avant + Euler)

**Why now:** Clearstar held 33M+ FXRP. Available through FSA v1.3.

## K3 — FCC-aware capability gate (CARRY FORWARD, HIGH)

**Products:** HyperMove + n-payment + xrpl-builder
**Build:** Add FCC Songbird acceptance state to capability object:
- `flare.protocol.fcc.status`: `accepted_on_songbird` → `songbird_trial_phase` → `songbird_bootstrap_phase`
- `flare.protocol.fcc.pmw_available`: boolean

**Why now:** FCC is approved. PMW availability is next gating factor.

## K4 — Institutional XRPFi provider registry (CARRY FORWARD)

**Products:** n-payment + HyperMove + payment-skill
**Build:** Machine-readable Flare institutional provider registry. Includes Joey Wallet as distribution channel.

## K5 — XRPFi DeFi composition layer (CARRY FORWARD)

**Products:** OpenX + HyperMove + n-payment
**Build:** Agents discover/interact with live XRPFi DeFi products via FSA v1.3 single-signature flow.

## Explicit non-actions

- Do **not** build production Confidential Compute flows without verified Songbird bootstrap phase
- Do **not** promise PMW signing capability until testable interface exists on Songbird
- Do **not** claim FSA v1.3 metrics as our own metrics
- Do **not** rebuild Flare adapters before reading FSA v1.3 dev docs
- Do **not** conflate FSA v1.3 one-signature flow with XRPL Lending Protocol (distinct ecosystems)

## Locked recommendation

*"The Flare build thesis has transitioned from 'wait' to 'build now': FSA v1.3 one-signature flow (K1), Clearstar vault integration (K2), and FCC-aware capability gating (K3) are the three highest-velocity builds this week — they capture live, verified surfaces from the past 48 hours; the institutional provider registry (K4) and DeFi composition layer (K5) follow as medium-term unlocks that turn this new surface into agent-callable tools on HyperMove + OpenX."*
