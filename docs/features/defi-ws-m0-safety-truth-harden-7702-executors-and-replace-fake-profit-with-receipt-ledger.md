# defi-ws-m0-safety-truth: harden 7702 executors and replace fake profit with receipt ledger

Spec source: [research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/](../../research/all-defi-protocol/2026-11-22-ai-native-defi-workspace-spec/) (files 01 §C, 04 Contracts, 08 M0).

## Client outcome

- The owner's delegated EOA can't be taken over through the executor. Every profit number the engine reports comes from a mined receipt.

## Audience

- The owner/operator, who runs the engine and reads cash-gate. Later, pilot users who delegate a sub-wallet.

## Scope

- `DeFiWorkspaceExecutor7702.sol`, built from `FlashJITRelayer7702.sol`. It adds self-only session config, a nonce map, an always-on allowlist, a recipient check on transfer and approve, a `msg.sender` check on callbacks, and the computed ERC-7201 slot.
- `EIP7702BatchFlashExecutor` gets a used-nonce map, and `maxSvrBidBps` is either enforced or removed. It is redeployed, and the old session key is revoked.
- `reconcile(txHash) → LedgerEntry` replaces the fake profit at `unified-alpha-engine.ts` L2059, L2207 and L2225.
- Registry seed: Base/Arbitrum canonical tokens, WETH events, ERC20ETH wrapper, RLUSD issuer, FXRP `expected`.

## Non-goals

- No new lanes, RFQ, MCP or UI. No change to strategy logic beyond profit accounting.

## Alternatives considered

- Patch only the live contract in place. Rejected: 7702 delegate code can't be changed in place; the fix needs a redeploy and re-delegation.
- Keep estimated profit but label it. Rejected: the summed estimates already misled the operator (lane-4 autopsy).

## Selected approach and why

- Fork, harden and redeploy, with Foundry unit tests on each attack: anyone calling `configureSession`, `sessionKey == 0` bypass, sig replay, spoofed callback, transfer to a foreign EOA. Plus a receipt-only ledger, because INV-03 makes realized profit verifiable.

## Risks

- Re-delegation window: the old delegation stays active until the new type-4 tx lands. Mitigation: revoke the session first, then delegate.
- Ledger pricing artifacts (native ETH, wrappers). Mitigation: reuse the lane-4 `reprice.py` rules and mark unpriced outputs `unpriced`.

## Acceptance criteria

- `forge test --match-contract Executor7702Test`: the five attack tests revert with their expected custom errors, and the happy path passes.
- `unified-alpha-engine.ts` has no `totalRealizedProfitUsd +=` without a `LedgerEntry` (`grep` proof).
- The registry JSON validates against its schema, and the FXRP `expected` address matches `ContractRegistry` on Flare.

## Rollout and rollback

- Testnet deploy (Base Sepolia), then mainnet deploy, then revoke the old session key, then re-delegate the sub-wallet. Rollback: delegate to `address(0)` (kill switch), then re-delegate to the previous build only if the defect is in the new code.

## Environment contract

- `.nim/deliver/defi-workspace-contract.json`: RPC URLs as placeholders, `OPERATOR_PK` placeholder (hardware wallet at runtime), TLS verify on, side effects listed as on-chain deploy and type-4 delegation.

## Post-delivery evidence

- Deploy tx hashes, a basescan-verified source, a type-4 tx hash, and the first `LedgerEntry` from a real receipt. Recorded with `nim-skill deliver record`.
