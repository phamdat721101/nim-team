# Native execution: Sui compared with Solana

## Local transaction boundaries

| Concern | Solana | Sui |
|---|---|---|
| Runtime | Programs execute instructions over declared accounts | Move functions operate on typed values and objects |
| User authorization | Native signed transaction; offchain Ed25519 only where a verifier supports the exact signed message | Native transaction signing and object access; custom offchain intents require a compatible explicit verifier |
| Escrow design | Often a PDA-authorized token account plus program-owned order-state account | Shared/order objects or module-held balances/coins with explicit authorization and state |
| Composition | Multiple instructions and CPI inside a transaction | Multiple Move calls and result chaining inside a PTB |
| Concurrency | Writable account conflicts and runtime resource limits affect execution | Shared-object ordering and owned-object references/versions affect execution |
| Rebuilding | Expired blockhash, fee/compute settings or changed accounts can require re-prepare and re-sign | Changed coin/object inputs or gas selection can require re-prepare and re-sign |
| Fee payer | User or a separately authorized sponsor | Sender and gas owner can differ under the chosen supported sponsorship path |
| Cross-chain scope | Local atomicity ends at Solana's transaction boundary | Local atomicity ends at Sui's PTB boundary |

Sources: [official Solana transaction source](https://raw.githubusercontent.com/solana-foundation/solana-com/main/apps/docs/content/docs/en/core/transactions/index.mdx), [PDA source](https://raw.githubusercontent.com/solana-foundation/solana-com/main/apps/docs/content/docs/en/core/pda/index.mdx), [CPI source](https://raw.githubusercontent.com/solana-foundation/solana-com/main/apps/docs/content/docs/en/core/cpi/index.mdx), [Sui PTBs](https://docs.sui.io/concepts/transactions/prog-txn-blocks), [Sui object model](https://docs.sui.io/develop/objects/). The public Solana docs endpoint returned a browser checkpoint; the official Foundation repository supplied the source.

## Solana source → Sui destination

The user signs Solana instructions that transfer/deposit the exact input into the selected protocol. The program checks the token mint, owner, recipient binding, amount, order identity and validity. If a pre-swap and deposit are intentionally packaged together and all constraints allow it, they succeed or revert locally together. A wallet signature that merely approves unrelated arbitrary instructions would not provide that guarantee.

A solver or protocol later executes a Sui transaction containing the required native calls. The output could be delivered directly or, only where supported, combined with a Sui DeFi action. The Sui module must verify the order/evidence under the chosen protocol. A failed Sui PTB cannot reverse an already finalized Solana deposit.

## Sui source → Solana destination

The Sui wallet signs a PTB that consumes or moves the required `Coin<T>`/balance through the designated module, possibly with a source swap. Different package, type, object or recipient inputs are different authority, even when token symbols match. A solver then submits Solana instructions to transfer the output and record or attest the fulfillment. It may need associated token accounts, correct token-program selection and supported CPI accounts. Native/SPL/Token-2022 distinctions must be checked per route; this study does not verify every token extension.

## Why a PDA is not a user signature

A PDA has no private key. Solana permits the deriving program to act for it in a constrained CPI context via `invoke_signed`. This authorizes local program operations; it is not a signature from the user and not evidence about events on Sui. Similarly, possession of a Sui object/capability is not a universal cross-chain claim proof.

## Implementation evidence from Mayan

The inspected SDK exposes Solana instruction construction separately from Sui `Transaction` construction. The latter dispatches by quote method. At pinned commit `db95154...`, SWIFT throws in the Sui source dispatcher. BLINK source builds escrow deposit calls; its gasless path prepares a sponsored transaction, simulates it and requires a wallet signature before submission. That code demonstrates native sponsorship is separate from user spend authority. It does not establish successful production execution. [SDK docs](https://docs.mayan.finance/build/sdk/executing-swaps), [pinned dispatcher](https://raw.githubusercontent.com/mayan-finance/swap-sdk/db95154f6a5793c0c3aaf59a209e69c901f3a6a2/src/sui/suiSwap.ts), [BLINK Sui source](https://raw.githubusercontent.com/mayan-finance/swap-sdk/main/src/sui/suiBlink.ts)

## Proposed receipt contract

Use distinct fields for protocol/method/version, order and quote hashes, source transaction, destination transaction, evidence reference, solver reimbursement and refund transaction. Preserve address family and full asset identifiers. Mark unsigned, signed, submitted, confirmed and settled separately. Network gas can be consumed even when application state reverts; do not promise cost-free failures.
