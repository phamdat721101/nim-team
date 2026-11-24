# XRPL daily research, lending architecture and contribution proposal

2026-11-13 · Friday primary cadence · PUBLISHED RESEARCH. Product implementations, upstream messages, procedures and transactions remain proposals. Research captured around 02:13–02:29 UTC. Previous baseline: November 12 contribution scan; canonical prompt v4.74, 93 rules / 151 claimed surfaces. Proposed v4.75 remains unapproved.

## Decision

**Contribute a versioned vault/loan evidence fixture and fix the local vault response mapping first.** Reuse Flashloan MCP as a market-depth sidecar. It does not supply a verified XRPL flash lender. This prioritization is a provisional inference, not an adopted operating rule.

Today produced two newly observed SDK review targets, a fresh market sample and a locally reproduced product defect. It did not produce three independently new protocol announcements. The official blog's newest visible entry remains the November 9 reset advisory. Prior lending activation, counterparty demand and APY narratives must not be carried forward as facts.

## Current verified state

| Network | Node version | Network ID | Validated ledger from server_info | LendingProtocol / V1_1 / SingleAssetVault |
|---|---|---|---|---|
| Mainnet | 3.4.1 | 0 | 108294356 | false / false / false |
| Testnet | 3.4.1 | 1 | 22282132 | false / false / false |
| Devnet | 3.4.1 | 2 | 6903059 | true / true / true |

Direct browser WebSocket observations are in [nodes-current.json](05-node-snapshot.json), with endpoint, timestamp, ledger hash and raw responses. `feature` and `server_info` were separate requests: their results are not an atomic ledger snapshot. Mainnet BatchV1_1, fixBatchV1_2, PermissionDelegationV1_1 and fixCleanup3_4_0 remain enabled. No activation ETA is inferred.

The [official reset advisory](https://xrpl.org/blog/2026/testnet-devnet-reset) schedules Testnet and Devnet resets for November 25. Ledger objects and balances are removed; endpoints and Network IDs remain. Fixture IDs and ledger continuity therefore need reset handling. This is sustained news, not today's announcement.

Latest GitHub releases captured: xrpl.js 5.3.0, rippled 3.4.1 and Clio 2.8.0. The npm metadata fetch failed from the GitHub browser origin; no fresh npm-tag claim is made. Market price, TVL, reserve attestations, x402 usage and commercial pipeline value were not refreshed and do not support the engineering conclusions below.

## Signals → impact → build

1. **NEW versus yesterday's captured queue: precision migration has concrete 6.0 PRs.** [SDK #3589](https://github.com/XRPLF/xrpl.js/pull/3589) is open, unmerged and targets `xrpl-6.0.0`. It proposes BigNumber results for dropsToXrp and getXrpBalance. [#3585](https://github.com/XRPLF/xrpl.js/pull/3585) proposes the coordinated Node >=22.12.0/package-major transition on that branch. Their test results are author reports; this session did not run those suites. Build: a consumer compatibility fixture for 5.x and the pinned proposed major branch, keeping amounts as strings at product boundaries.
2. **NEW local observation: existing n-payment maps the wrong vault fields.** The current [vault_info reference](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/vault-methods/vault_info) exposes `vault.ShareMPTID` and `vault.shares.OutstandingAmount`. Local `src/xrpl/vault.ts` reads `MPTokenIssuanceID` and `SharesTotal`, defaults missing values to empty/zero, and returns a 1:1 rate when its derived shares are zero. Two offline cases against the actual imported source reproduce this: the official example loses its share identifier; a clearly synthetic nonzero-share extension is reported as zero shares. See [reproduction.json](09-vault-mapping-reproduction.json). No live vault/account transaction was performed. Build: a minimal response-mapping correction plus versioned fixture, before yield or liquidity recommendations.
3. **SUSTAINED, freshly verified: native credit remains a Devnet lane.** Current node evidence and the [Batch reference](https://xrpl.org/docs/references/protocol/transactions/types/batch) block a native borrow→trade→repay Batch claim: LoanSet, LoanPay and the vault operations are currently disabled as Batch inner transaction types. Build: a read-only credit statement; separately label market estimates, unsigned native simulations and funded execution.

## How XLS and the repositories work

An XLS is a proposal/specification, not deployment proof. `XRPLF/XRPL-Standards` hosts the specification and nested amendments. `XRPLF/rippled` implements transaction validation, ledger formats, accounting and invariant tests in C++. The amendment state of the actual network determines availability. SDK packages encode, sign and expose models; an open SDK PR is neither a release nor protocol activation. `xrpl-dev-portal` explains APIs and tutorials. Clio/rpc-spec affect read compatibility and error contracts; they do not create lending credit.

| Layer | Relevant source | What to inspect/contribute |
|---|---|---|
| XLS-65 | [Single Asset Vault](https://github.com/XRPLF/XRPL-Standards/tree/master/XLS-0065-single-asset-vault) | Asset custody, share issuance, withdrawals, phase gates and accounting version |
| XLS-66 | [Lending Protocol](https://github.com/XRPLF/XRPL-Standards/tree/master/XLS-0066-lending-protocol) | Broker/borrower agreement, repayment, grace, impairment, default and first-loss cover |
| Native formats | `include/xrpl/protocol/detail/ledger_entries.macro` | Distinguish SoeRequired, SoeOptional and omitted-zero SoeDefault; inspect the exact server version |
| Native implementation | `src/libxrpl/tx/transactors/lending/LoanSet.cpp`, `LoanPay.cpp`, `LoanManage.cpp`, `LoanBrokerSet.cpp`; `transactors/vault/` | Trace preflight → preclaim → application and related helpers; never infer semantics from names |
| Native tests | `src/test/app/lending/LoanCashBasis_test.cpp`, `LoanLifecycle_test.cpp`, `LoanRounding_test.cpp`, `src/test/app/vault/VaultClosedEnded_test.cpp` | Extend a missing case rather than duplicate existing coverage |
| SDK tests | `packages/xrpl/test/integration/transactions/lendingProtocol.test.ts` | Capture complete node objects and versioned absent-zero fields |
| Consumer | n-payment `src/xrpl/vault.ts`; payment-skill and reporting UIs | Preserve evidence completeness, exact amounts, asset units and network identity |

Core develop tree captured at `8ab065668a02f9525f200c72d58aefb3bd5351e1`; SDK main tree at `0ce90e29186139036018bac23b7b3ef2596dd990`. Individual source blob hashes and capture URLs are retained in the raw API packets. Source reads are not compiled/binary-attested execution. Current 3.4.1 ledger format was fetched separately; it also specifies ShareMPTID and explicitly excludes SharesTotal.

### What lending creates, and where value comes from

Depositors commit one asset to a vault and receive MPT shares. A broker originates fixed-term credit with a borrower; repayment and default update ledger state. Underwriting remains off-chain. First-loss cover absorbs only the losses it can cover, and credit, issuer freeze/clawback, operational and liquidity risk remain. The [lending concept](https://xrpl.org/docs/concepts/tokens/lending-protocol) does not describe an Aave-style permissionless collateral liquidation engine.

The [vault concept](https://xrpl.org/docs/concepts/tokens/single-asset-vaults) documents closed-ended Subscription → Investment → Redemption phases. Repaid cash can exist while withdrawals remain blocked during Investment. Show `AssetsAvailable` separately from withdrawal eligibility and liquid market depth.

Accounting is object-version-specific: cash-basis vaults recognize received interest; older vaults can retain instant interest recognition. The current vault_info reference defines `LEVersion=1` as cash basis and absent LEVersion as the legacy model. Only interpret an omitted default after establishing a complete, successful, version-compatible response. A partial response or absent object is not a zero balance. Future versions must remain unknown until explicitly supported.

Potential product customers are lending operators, treasury teams and SDK integrators who need reconciled state, evidence and migration fixtures. That is a customer hypothesis, with no verified demand, adoption, APY or revenue estimate in this run. The near-term value is avoiding incorrect statements and integration failures; arbitrage yield is separate.

### Amendments still being discussed

- [Standards #582](https://github.com/XRPLF/XRPL-Standards/pull/582): open cash-basis specification patch. Comments explicitly correct an obsolete cross-reference; inspect the latest split files rather than repeat the old issue.
- [#570](https://github.com/XRPLF/XRPL-Standards/pull/570): open V1_2 two-step loan proposal, including LoanAccept and reserved assets. This changes wallet signature choreography; it is not current Mainnet behavior.
- [#680](https://github.com/XRPLF/XRPL-Standards/pull/680): open V1_2 Loan Data patch, with implementation #8684 referenced by its author. No merge or activation inferred.
- [Closed-ended vault discussion #590](https://github.com/XRPLF/XRPL-Standards/discussions/590): November 9 comment proposes opt-in open-ended broker behavior and reports Devnet reproduction. The comment's patch is explicitly uncompiled; its results were not reproduced here.
- [Collateral Lock #676](https://github.com/XRPLF/XRPL-Standards/discussions/676): author requests review of lapse/liveness and reserve treatment and links an evidence repository. Results and draft implementation are author-reported. Treat collateral locking as proposed, not a property of ordinary XLS-66 loans.

## Where to contribute now

The scan covered the latest 15 open issues/PRs in 11 successful repository queues, plus one guessed standalone codec queue returning 404; binary codec lives in the SDK monorepo. It also read five focused standards discussions and selected PR/comments. This is a bounded public scan, not all git history, every ecosystem repository, private Discord, Telegram or authenticated chats. No claim of vacancy follows from no assignee or an empty sampled comment list.

| Priority | Live entry point | Concrete contribution | Overlap and evidence gate |
|---|---|---|---|
| 1 | n-payment local vault client + [SDK #3534](https://github.com/XRPLF/xrpl.js/pull/3534) | Fix local response mapping; offer a complete raw-object fixture plus expected statement, covering omitted-zero fields and LEVersion | #3534 already changes optional types and has node integration assertions. Do not open duplicate typing PRs. Current gap reproduction is local, not proof the upstream SDK has the same bug |
| 2 | [SDK #3589](https://github.com/XRPLF/xrpl.js/pull/3589), [#3585](https://github.com/XRPLF/xrpl.js/pull/3585), precision [#3316](https://github.com/XRPLF/xrpl.js/issues/3316) | Consumer migration example: exact decimal serialization, BigNumber result handling, minimum Node/package-major matrix | Target pinned 6.0 branch for breaking code; neither PR is released |
| 3 | [Standards #582](https://github.com/XRPLF/XRPL-Standards/pull/582), [#590](https://github.com/XRPLF/XRPL-Standards/discussions/590) | Worked cash-basis versus legacy statement and closed-ended phase fixture with explicit expected balances | Existing core tests cover these cases extensively. First identify a missing consumer/documentation case and agree placement |
| 4 | [Collateral Lock #676](https://github.com/XRPLF/XRPL-Standards/discussions/676) | Review maturity/grace/CancelAfter boundaries, pending acceptance and issuer freeze paths; compare author evidence before proposing tests | Do not say tests pass until independently replayed on the pinned implementation |
| 5 | [Clio #3293](https://github.com/XRPLF/clio/issues/3293), [rpc-spec #38](https://github.com/XRPLF/rpc-spec/pull/38) | One versioned RPC error/response parity fixture useful to statement readers | Core and Clio responses may differ; state exact API version, transport and ledger |
| 6 | [X-address #672](https://github.com/XRPLF/XRPL-Standards/issues/672) | Shared JS/Python zero-versus-absent tag and boundary fixtures | Existing issue already requests this; schema/location require maintainer agreement |
| 7 | [Core #8558](https://github.com/XRPLF/rippled/pull/8558) | Independent Batch inner Payment Amount/DeliverMax API-v1/v2 compatibility replay | Existing PR is open; do not duplicate the patch or confuse inner Payment support with inner Loan support |
| 8 | [Spending limits #675](https://github.com/XRPLF/XRPL-Standards/discussions/675), [expiry #657](https://github.com/XRPLF/XRPL-Standards/discussions/657) | Agent policy counterexample and replace/revoke semantics review | Both remain proposals; current delegation alone does not enforce amount caps or expiry |

Other sampled queues: xrpl-py #1061 VaultCreate fee autofill and #1081 MPT boundaries; xrpl4j #880 MPT boundary validation; xrpl-rust #380 runtime reuse; XUMM-SDK #25 subscription resolution; Xaman-App #167 destination tag preservation. Many already have PRs. They are secondary review options, not vacant tasks or verified defects in our products.

The prior CredentialCreate work is already [draft docs PR #4068](https://github.com/XRPLF/xrpl-dev-portal/pull/4068), still open/draft at capture. Do not propose starting that work again. Docs #4069 is another public seller-check discussion surface, separate from lending scope.

### Draft discussion contribution, not posted

For #582 / #590:

“I am building a read-only XRPL vault statement consumer. The current vault_info response exposes ShareMPTID and shares.OutstandingAmount; our existing consumer was reading different names. I reproduced that mapping error offline using the documentation example and a synthetic nonzero-share variant. I would like to contribute a small versioned fixture that shows legacy versus cash-basis balances, omitted-zero fields, and the distinction between available cash and phase-permitted withdrawals. I have not replayed your native accounting tests. Is there a preferred fixture location, and which pinned server build should the consumer examples target?”

For #676, offer review questions, not endorsements: does the escrow lapse remain safe at the exact maturity+grace boundary; how does pending LoanAccept interact with the pledge; what happens under issuer freeze/clawback; and can final repayment/default be reconciled from complete ledger objects? Read the author evidence and latest draft first.

## Flashloan MCP and skill: demonstrated fit

Fresh MCP discovery: ledger **108294250**, hash `F70F6337F9C5E24BC8966632C59A2091655A608AE2C71B0513A4C95BD4C20C96`, hypothetical 10 XRP funding. It sampled **1 XRP** inputs, not the entire declared balance. The two cycles returned estimated profit **-0.0017247788100101 XRP** and **-0.0054916864227575 XRP**, before network/issuer costs. The second call, with the original proof-bearing object unchanged, returned `ESTIMATE_ONLY`, `atomicity_proven:false`, `execution:false`. Discovery proof expires at 02:23:38.596 UTC; it is historical evidence after expiry, not a usable current quote. See [mcp-discovery.json](06-mcp-discovery.json), [mcp-estimate.json](07-mcp-estimate.json).

Coverage is XRP/RLUSD and captured AMM/books only; book depth is capped at 200 offers. `complete:true` describes that bounded sampled search, not all routes, tokens or sizes. A service-issued HS256 envelope does not prove transaction inclusion, flash liquidity, external audit or profitability. The capabilities response includes XRPL operations but omits an XRPL row in chain_capabilities. Do not invent the missing capability flags.

The installed Flashloan skill source's SOURCE_CAPABILITIES has EVM/Sui lanes, without an XRPL source lane. Running its `sources` CLI failed with missing `@mysten/sui`: that command cannot currently establish runtime readiness. Source absence in that registry is narrower than proving no XRPL code exists anywhere. No dependency repair, risk-limit change or execution was attempted.

Proposed integration has three explicit host adapters:

1. **XRPL read adapter:** network/version/validated ledger, feature status, complete vault/loan/broker objects and share issuance. Keep decimal strings and distinguish unsupported, missing, incomplete and real omitted defaults. No wallet dependency.
2. **Market adapter:** consume the MCP's unchanged proof-bearing route packet with hypothetical/account funding and expiry; store negative results and limited coverage. Call unsigned native simulation only with an exact supported transaction, and preserve its fidelity limits.
3. **Statement host:** join credit state and market sidecar by provenance, never equate source ledger differences or market estimates with credit cash flow. Signing and transaction submission remain separate capabilities.

### Minimal acceptance contract for the proposed product change

- Map ShareMPTID and shares.OutstandingAmount, retain raw response and network/ledger provenance, and reject an unsuccessful or partial object before applying defaults.
- Preserve asset union (XRP / issued currency / MPT), Scale, LEVersion, VaultKind, phase dates, AssetsAvailable and LossUnrealized. Do not replace an unknown asset with RLUSD.
- Preserve amounts as exact strings; account for share scale and protocol rounding before quoting a deposit/redemption. Return unknown instead of an invented 1:1 rate when share evidence is missing.
- Cover complete zero-valued objects, nonzero shares, pending/error response, legacy/cash-basis, Subscription/Investment/Redemption and post-reset fixture IDs.
- Separate Mainnet unsupported from Devnet testability. Do not add loan transactions to Batch or label swaps as flash funding.
- Existing n-payment source is unchanged. The compiled specification verifies named dependency availability only; no adapter implementation or deployment is claimed.

## Build with the existing product family

See [the 13-product map and five proposed compositions](02-build-with-products.md).

## Review gate and risks

Four-state research matrix: Context = fixed-term native credit and network gates; Signals = major-branch SDK changes and local mapping defect; Impact = consumer correctness/version risk; Build = fixture plus statement adapter with separate market evidence.

Scoped **F2 effective unlocks: 3/5** (consumer mapping reproduction, concrete major-branch migration review, versioned accounting/phase fixture opportunity). This is a qualitative opportunity count, not three new external announcements or a revenue forecast. Previous November 12 draft also reported 3/5; delta 0. F2 convergence frame 2/3, F3 only-X 1/3 (no exclusivity established), F7 1/3 (more native and consumer evidence required). Grade **B, bounded engineering proposal**. No full sprint approval claimed; a product sprint has not met the skill's 40/45 threshold. No prompt update is adopted.

Five Tigers, subjective probability × impact: incorrect zero defaults .6×3=1.8; version/accounting mismatch .4×3=1.2; native proof overstated .3×3=.9; duplicate upstream work .4×2=.8; reset fixture decay .5×2=1.0. Total 5.7/15, requiring the mitigations above before implementation/release. These estimates are review judgments, not measured failure rates.

Five paper tigers for this read-only proposal: lack of flash credit does not block statements; Mainnet lending disabled does not block Devnet fixtures; no frontend redesign is needed for a JSON fixture; missing optional products do not block the two available consumers; no new chain deployment is needed to correct response mapping.

Five elephants and mitigations: owner time → one fixture first; no proven customer demand → operator interview before paid product; maintainer acceptance → ask placement on existing thread; reputation from inflated return claims → show negative samples and fidelity limits; upstream churn → pin source hashes and test explicit versions.

## Verification and publication state

The [evidence and verification ledger](03-evidence-verification-and-handoff.md) records source coverage, immutable capture hashes, tests, interventions and remaining limits. The research is published; product fixes, external posting, prompt adoption and procedures remain unimplemented or unapproved as labeled.

**Locked sentence:** Contribute exact, versioned XRPL credit-state evidence first; attach Flashloan market estimates without turning them into lending, liquidity or atomicity guarantees.
