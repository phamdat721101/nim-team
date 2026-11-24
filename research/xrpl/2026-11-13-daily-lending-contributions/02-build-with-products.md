# Build with current products: XRPL credit evidence

2026-11-13. Proposed integration work; publication of this research does not implement or authorize the products.


Inventory refreshed with product-sync; checkout commits/manifest versions are not deployment tests.

| Product | Proposed role | Current evidence / limit |
|---|---|---|
| n-payment | Correct vault mapping and expose statement data | Existing client; defect reproduced offline; SDK manifest peer range >=4.0.0 is not proof all versions work |
| payment-skill | Read-only statement/research tool | Existing package 2.1.0; xrpl dependency ^4.6.0; no current native lending integration verified |
| HyperMove | Compose statement + market evidence | Existing Flashloan MCP works; proposed credit adapter not verified shipped |
| OpenX | Evidence task output and review provenance | Checkout exists; no new XRPL production module verified |
| openx-rollover | Display maturity/phase/default evidence | Existing reporting UI checkout; native XRPL loan rollover unimplemented in this run |
| agent-payment | Optional explicit settlement host after separate admission | Existing checkout; no loan or flash-funding capability inferred |
| test-payment | Reset-aware demo consuming unsigned/read-only examples | Existing checkout; no Mainnet credit demo claim |
| OverGuild Page | Publish a fixture explanation after approval | Existing checkout; no post sent |
| OpenX-S | Potential Stellar comparison only | Checkout missing |
| Kinetic (signal) | No direct dependency in this experiment | Checkout missing |
| brain-skill | Potential ingestion host | Checkout missing; use explicit existing acquisition instead |
| openx-builder-skill | Future packaging, if needed | Checkout missing |
| openx-deep-research-analyst | Future composed research UI | Checkout missing |

Five possible compositions, all provisional: (1) vault statement in n-payment → payment-skill tool; (2) HyperMove credit report + Flashloan market sidecar; (3) OpenX evidence/review task → openx-rollover display; (4) test-payment reset-aware sample → OverGuild technical explanation; (5) SDK consumer compatibility fixture shared by payment-skill and n-payment. Prefer the first composition until its correctness is verified.


**Locked sentence:** Correct the available consumer before composing credit statements with market estimates.
