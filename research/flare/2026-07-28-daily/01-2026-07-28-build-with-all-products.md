# Build with all products — Flare — 2026-07-28

## Decision

Build the **Flare DeFi product surface awareness** into n-payment and HyperMove now, while maintaining FCC capability-gating. The verified XRPFi products (D'CENT, MXRPY, Morpho/Mystic, FAssets v1.3) are deployable today — they do not require FCC to provide value to users.

## K1 — Institutional XRPFi provider registry (NEW, highest priority)

**Products:** n-payment + HyperMove + payment-skill  
**Build:** Create a machine-readable Flare institutional provider registry covering:
- **Minting:** Hex Trust, FAssets v1.3 direct minting
- **Yield:** D'CENT, MXRPY
- **Trading:** Hyperliquid FXRP/USDH

Expose as `flare.providers` with status (`available`, `roadmap`, `unknown`), source URL, and verification date.

**Why now:** Three independent institutional providers are now live. Products should reference these when routing FXRP mint/redemption/yield requests instead of treating all Flare flows as homogeneous.

**Acceptance:** `payment-skill` `xrpfi_mint` and `xrpfi_redeem` tools can recommend the optimal institutional provider path.

## K2 — FAssets v1.3 direct-minting awareness (NEW)

**Products:** n-payment + HyperMove  
**Build:** Update n-payment Flare tooling to reference FAssets v1.3 direct FXRP minting as the default mint path:
- Detect whether user has XRP → prefer direct mint via v1.3 over older two-step bridge
- Update tool descriptions to mention direct minting

**Why now:** FAssets v1.3 (Apr 28) simplifies XRP → FXRP flow. Our tools should route through the lowest-friction path.

## K3 — XRPFi DeFi product composition layer (NEW, medium priority)

**Products:** OpenX + HyperMove + n-payment  
**Build:** Enable agents to discover and interact with live XRPFi DeFi products:
- **MXRPY vault** → deposit/withdraw XRP yield positions
- **Morpho/Mystic lending** → supply/borrow XRP in modular markets
- **Xaman curated vault** → one-click Flare DeFi entry

**Why now:** These products are live and generating yield. Agents on HyperMove + OpenX should be able to discover and use them.

**Acceptance:** An agent can ask "what XRP yield products are on Flare?" and receive a machine-readable list with current TVL, APY range, and deposit instructions.

## K4 — Honest FCC status resource (carried forward, maintained)

**Products:** HyperMove + bd-team dashboard  
**Build:** Expose FCC status object with outcome, deployment, builder_availability.

**Jul 28 update:** FCC outcome still unverified. The resource is maintained as a `status_unknown` gate.

## Explicit non-actions

- Do **not** claim FCC is deployed or rejected
- Do **not** build production Confidential Compute flows without verified Songbird deployment
- Do **not** promise PMW signing capability until an official testable interface exists

## Locked recommendation

*"The immediate Flare deliverable is an institutional-provider registry (K1) and FAssets v1.3 direct-minting awareness (K2): both capture live, verified ecosystem maturity without waiting for FCC; the XRPFi DeFi composition layer (K3) follows as the medium-term unlock that turns live yield/lending products into agent-callable tools on HyperMove + OpenX, making Flare's 'XRPFi is live' thesis product-relevant today."*
