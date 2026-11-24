# Evidence ledger: XRPL 2026-11-12

## E01 — Current node observations

Read-only gstack browser WebSocket adapter, captured at 2026-11-12T06:27:17.540Z for Mainnet and .541Z for Testnet/Devnet. Requests: server_info, feature and Mainnet gateway_balances. No signing or submission. [Full captured responses](09-live-node-snapshot.json).

| Network / endpoint | Network ID | Server | Validated ledger at server_info | LendingProtocol / LendingProtocolV1_1 / SingleAssetVault |
| --- | --- | --- | --- | --- |
| Mainnet, wss://xrplcluster.com | 0 | 3.4.1 | 108276589 | false / false / false |
| Testnet, wss://s.altnet.rippletest.net:51233 | 1 | 3.4.1 | 22261017 | false / false / false |
| Devnet, wss://s.devnet.rippletest.net:51233 | 2 | 3.4.1 | 6880894 | true / true / true |

Mainnet validated ledger hash: A8209477FDCE9995C8F718376484BBD4DB90F104F192F384BF0B43244046BEFA. gateway_balances also returned ledger 108276589 and issuer rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De, RLUSD currency 524C555344000000000000000000000000000000, obligations 905240927.4515157. This is chain=xrpl issuer obligations, not reserves or trading depth. Feature was a separate request in the same short capture; no atomic ledger pin is claimed for its result.

Mainnet enabled: PermissionDelegationV1_1, BatchV1_1, fixBatchV1_2, fixCleanup3_4_0, TokenEscrow, PriceOracle. Mainnet disabled: ConfidentialTransfer and DynamicMPT. Devnet enables both. Current tracker response reports LendingProtocolV1_1 22 votes / threshold 28, SingleAssetVault 23 / 28, with null majority fields; no countdown or activation ETA is derivable. [XRPScan tracker](https://api.xrpscan.com/api/v1/amendments) is a secondary operational view, separate from direct node evidence.

## E02 — Released software versus branch work

At capture, [npm xrpl latest](https://registry.npmjs.org/xrpl/latest) reports version 5.3.0, Node engine >=20.19.0. [Latest SDK release](https://api.github.com/repos/XRPLF/xrpl.js/releases/latest) is xrpl@5.3.0, published 2026-09-16T17:40:48Z. [Latest core source release](https://api.github.com/repos/XRPLF/rippled/releases/latest) is 3.4.1, published 2026-10-10T00:04:48Z; its notes say binary packages were earlier available, explaining the official blog's September release date. [Latest Clio](https://api.github.com/repos/XRPLF/clio/releases/latest) is 2.8.0, published 2026-08-20T15:52:28Z. These are independent software dates, not feature activation dates.

[Issue #3316](https://github.com/XRPLF/xrpl.js/issues/3316) is open. A maintainer comment dated 2026-11-12T00:44:21Z describes reverting the breaking fix from main and moving it to the 6.0.0 branch. [PR #3534](https://github.com/XRPLF/xrpl.js/pull/3534), [#3535](https://github.com/XRPLF/xrpl.js/pull/3535), [core #8719](https://github.com/XRPLF/rippled/pull/8719) and [#8716](https://github.com/XRPLF/rippled/pull/8716) were open with merged_at null. Their test claims are author-reported, not this session's tests.

## E03 — Official updates and ecosystem context

[Reset advisory](https://xrpl.org/blog/2026/testnet-devnet-reset), publication 2026-11-09: reset scheduled 2026-11-25 for Testnet and Devnet, all objects/data removed, endpoints and network IDs retained. [Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch): current disabled inner types include loan and vault operations. [AI tooling](https://xrpl.org/resources/dev-tools/ai-tools) and [agent payment guide](https://xrpl.org/docs/agents/agentic-payments-x402): current documentation surface, not live service probing. [EVM overview](https://docs.xrplevm.org/): separate L1 execution context.

Ripple's [custody analysis](https://ripple.com/insights/why-custody-is-the-foundation-of-digital-finance/) is dated October 21; its [Latin America survey](https://ripple.com/insights/stablecoins-in-latin-america-mexico-and-brazil/) October 14. Both were current pages successfully read but are sustained context rather than November 12 announcements. Neither verifies our demand, XRPL-specific market share or current payment volume.

## E04 — Contribution sources and access limits

The [source inventory](07-source-inventory.json) includes capture time, URL, response status, raw snapshot digest, local raw path and bounded issue/PR metadata for 49 HTTP resources. Twelve successful queue responses are covered; targeted comments were read for precision #3316, docs #4067, conformance #672 and Clio #3293. Empty comments or absent sampled PRs do not prove availability. Four standards threads were hydrated: #675, #657, #677 and #646.

Guessed URLs ripple/xrpl-ai-starter-kit and Xaman-App/Xaman-SDK returned 404. The latter was corrected to XRPL-Labs/Xaman-App and XRPL-Labs/XUMM-SDK. The former is not used to claim a repository absent globally; official AI docs provide the verified discovery route. No standalone AutoResearch skill was found; the installed research-skill explicitly provides the autoresearch task type. No private discussions or authenticated social feeds were accessed.

No fresh primary verification was obtained for the older prompt's corporate/ETF claims, x402 usage milestones, live bridge liquidity or reserve attestation totals. These are excluded from current conclusions. Price and TVL were not refreshed because they were not needed to assess the shortlisted engineering contributions; no numerical market forecast is provided.

## E05 — Local implementation and provenance

The product snapshot was regenerated with scripts/product-status.sh. Direct source reads verified n-payment src/index.ts facilitator export, src/client.ts payment/check order and src/xrpl/vault.ts, payment-skill/package.json (^4.6.0), and HyperMove/package.json (5.0.0 plus scoped overrides). Package manifests are dependency intent, not a fresh lockfile resolution or deployment test.

Existing unsigned XRP helper: research/xrpl/2026-11-10-builder-tools-and-publication-guide/05-escrow-draft-example.mjs, exported buildXrpEscrowDraft. Symbol hydration and compilation are recorded locally; the verifier independently checks the dependency file and SHA-256. Proposed read/reset adapters are explicitly unimplemented.

Raw captures are retained under .nim/xrpl-20261112, and therefore gitignored. The portable inventory preserves URLs, timestamps and raw hashes; the live node response is included in this session. No _ingest content was modified. Re-fetching produces a new snapshot and must not silently replace historical evidence.
