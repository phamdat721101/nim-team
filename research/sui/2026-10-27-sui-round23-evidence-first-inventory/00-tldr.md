# Sui R23 — fresh inventory and native coverage gate

Outcome: **COVERAGE_BLOCKED**, with **INPUT_BLOCKED** economic inputs. Readiness **RESEARCH_ONLY**. No sizing, native simulation or transaction performed.

Fresh corrected discovery returned **60 pool identities**. Responses are complete within provider scope, not exhaustive chain coverage. All returned state/quote/funding/simulation capabilities remain unverified. The live public registry marks Sui discovery enabled, native research disabled pending verification, and lists no reviewed Sui deployments.

The R22 USDC type was not Circle mainnet USDC. It returned zero pools; [Circle's published mainnet type](https://developers.circle.com/stablecoins/usdc-contract-addresses) matches the different package found in live discovery. This round corrected the request and retained both responses. The corrected USDC request returned 30 provider results. [Exact identity evidence](./evidence/identity-correction.json). Historical files were preserved.

No executable price gap, fee threshold, depth pattern, trigger band, route or P&L can be claimed from this inventory. USD price fields do not establish a coherent checkpoint or quote orientation. The sheet uses PARAMETRIC as its lowest evidence tier with subtype PROVIDER_INVENTORY_ONLY; no parametric economics were calculated.

Next: admit verified Sui pool/lender deployments through a supported native adapter, then capture canonical state. Actionable sizing also needs owner-approved risk profile/cap, borrow asset, valuation, costs and sender.

[Inventory](./evidence/inventory.json), [typed records](./evidence/round-records.json), [recall checks](./evidence/recall-application.json), [integrity](./evidence/artifact-integrity.json), [verification](./evidence/verification.json).
