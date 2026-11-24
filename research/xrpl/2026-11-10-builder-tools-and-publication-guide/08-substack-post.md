# An AI assistant for your XRPL app should show its evidence

### A practical way to combine market research, native escrow and capability-checked lending

A builder asks an agent to “help manage an escrow.” What should happen next?

The useful answer begins with a ledger observation: which account created the escrow, what asset is locked, which conditions apply, and whether the next native transaction is legal. A market quote or a confident AI explanation cannot replace that observation.

We checked the current Flashloan MCP and local flashloan-agent skill to see which pieces XRPL builders can reuse today.

Read the [complete XRPL builder guide on OverGuild](https://www.overguild.com/blog/xrpl-builder-tools-escrow-lending) for the runnable MCP example, escrow draft helper and detailed capability table.

## The tools already provide a useful research layer

The public MCP at `https://mcp.overguild.com` exposes XRPL market discovery and unsigned route estimation. It requires no wallet for a hypothetical research request.

In a fresh November 10 test, XRP/RLUSD discovery returned four market edges at ledger108235570. Two sampled cycles were negative. The follow-up explicitly returned `ESTIMATE_ONLY`, `atomicity_proven:false`, and `execution:false`.

That is useful product data. An app can explain available routes, show market depth, or tell a user why a proposed conversion fails its assumptions. It cannot call that result a completed payment, a native loan repayment or a profitable trade.

## Escrow is a native workflow your app still owns

An escrow dashboard can combine ledger monitoring with the MCP's market context. Your wallet integration still needs to build and approve EscrowCreate, EscrowFinish or EscrowCancel.

A timer crossing its deadline does not issue the refund transaction. Someone must submit EscrowCancel when permitted. A hash condition proves knowledge of its fulfillment; it does not prove that an off-chain milestone happened.

Start with XRP-only escrow. For issued assets such as RLUSD, verify the correct network-specific issuer and token-escrow prerequisites. The [official escrow reference](https://xrpl.org/docs/concepts/payment-types/escrow) is the source of truth for native semantics.

## Lending needs a network check before a product promise

Our sampled mainnet and public Testnet nodes had LendingProtocol and SingleAssetVault disabled. Devnet had both enabled. That makes a capability-checked Devnet lending prototype a different proposition from a mainnet lending product.

A useful first app is a readable borrower statement: principal, fees, periodic payment, due date, grace state and the underlying asset, all resolved at one validated ledger. A Loan must be joined to its LoanBroker and Vault to interpret its asset correctly.

Do not collapse unknown data to zero debt. Do not label a trailing vault yield as a posted borrow rate. Native lending is a credit workflow, not an EVM collateral-liquidation clone. See [XRPL lending](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## Keep signing authority separate

The published [flashloan-agent skill](https://github.com/phamdat721101/flashloan-skill) now has a separate, default-off Finance lane. Its sequence is read, compare, prepare, simulate, approve, execute, reconcile. On XRPL, its current write adapter supports plain Payment; it does not implement escrow or LoanPay writes.

The authenticated Finance MCP is also distinct from the no-auth public catalog. Discover the actual tools and contract digests before integrating it.

## A good hackathon demo explains its limits

An escrow workspace, borrower statement app or settlement preview can show a complete flow with the pieces available today. The best screen shows the network, ledger, asset, coverage, action and validated result. It also shows why an action is blocked.

Use nim-skill to retain cited observations, classify failures and reject unsupported success claims. Keep generated procedures provisional until the owner approves them. Memory is evidence, not permission to release funds.

No funded action was performed for this guide. The live checks establish research and feature-state observations, not a production escrow or loan deployment. A narrower demo with an honest proof chain is easier for another builder to understand and reproduce.
