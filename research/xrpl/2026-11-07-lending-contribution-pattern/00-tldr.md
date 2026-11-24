# XRPL lending: the most effective contribution pattern now

As of 2026-11-07. Recommendation is provisional: **one reproducible loan lifecycle fixture → a focused upstream documentation contribution → shared read-only product adapters**. This gives maintainers something reviewable while making our products agree on loan state, rather than starting with a new lending standard.

The first concrete contribution is a drafted correction to the Loan reference: **16 fields** marked required are default-valued in pinned core source. Missing zero fields can break repaid-loan detection. The existing SDK fix is already under review in [xrpl.js PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534); contribute complementary documentation and fixtures, and check with that work before duplicating it. See [draft and acceptance criteria](03-upstream-contribution-draft.md) and the [reviewable patch](07-loan-default-fields.patch).

The [live amendment tracker](https://api.xrpscan.com/api/v1/amendments) still reports LendingProtocolV1_1 and SingleAssetVault disabled. Official [institutional credit documentation](https://xrpl.org/docs/use-cases/defi/institutional-credit-facilities) describes uncollateralized credit, vaults, brokers, credentials and first-loss capital. Work on a feature-enabled standalone environment is useful now; Mainnet loan execution is not established.

Flashloan MCP was exercised with hypothetical 10 XRP at ledger **108170186**. Two 1 XRP route samples estimated **−0.0061029018010073 XRP** and **−0.0008360153169175 XRP**, before network and issuer costs. Result: `ESTIMATE_ONLY`, `atomicity_proven: false`, no transaction. This sample says nothing about the entire market or creditworthiness. Its proof expires at 07:56:46 UTC; the capture is retained as historical evidence, not reusable live input.

Use HyperMove for public evidence collection, n-payment for a proposed native loan/vault adapter, OpenX for statement delivery, and the flashloan skill for reusable capture/replay contracts after an explicit XRPL adapter exists. [All product roles and gaps](02-product-and-adapter-map.md) distinguish current code from proposed work.

Completed here: research, source capture, docs patch draft, fixture contract and dependency-checked design. No upstream PR, product implementation, native lending test, signing or broadcast was performed. No procedure or rule was activated.
