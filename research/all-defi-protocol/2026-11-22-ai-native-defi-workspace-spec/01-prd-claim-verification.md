# 01 — PRD claim verification (repo code + live data, 2026-11-22)

Source PRD: [`source/00-master-prd-v1.md`](source/00-master-prd-v1.md) (verbatim copy of `~/Downloads/Web3 Debt Rollover Protocols.md`, read-only).

Verdicts: **CONFIRMED** (evidence attached) · **CORRECTED** (PRD is wrong or stale; spec uses the correction) · **GATE** (unverified; the feature ships behind a runtime check) · **DEMOTED** (true but uneconomic; kept as an opportunistic lane).

## A. Chain and protocol facts

| # | PRD claim | Verdict | Evidence |
|---|---|---|---|
| A1 | XLS-56 `BatchV1_1` usable on XRPL mainnet | **CONFIRMED** | `feature` RPC on `xrplcluster.com`, 2026-11-22: `BatchV1_1 enabled=true`, `fixBatchV1_2 enabled=true` |
| A2 | XLS-75 `PermissionDelegationV1_1` (`DelegateSet`) usable | **CONFIRMED** | Same call: `PermissionDelegationV1_1 enabled=true` |
| A3 | XLS-30 AMM usable | **CONFIRMED** | `AMM`, `fixAMMv1_1..1_3`, `AMMClawback` all enabled |
| A4 | XLS-65 Single Asset Vaults usable "as amendments activate" | **GATE** | `SingleAssetVault enabled=false` (supported, not voted in). The adapter must call `feature` at startup and stay disabled until enabled. |
| A5 | XLS-66 Lending usable | **GATE** | `LendingProtocol` and `LendingProtocolV1_1` both `enabled=false` |
| A6 | Flare FXRP is permissionless 1:1 XRP↔EVM | **CONFIRMED with correction** | dev.flare.network/fassets/{overview,minting,redemption,reference}: "Anyone … can mint". The XRP path is now **direct minting**: pay the Core Vault on XRPL with a memo or destination tag, then anyone calls `executeDirectMinting` with an FDC `XRPPayment` proof. No collateral reservation. Redemption is open to any holder, with a default-premium payout if the agent misses the deadline. The PRD's "reserve collateral" flow is stale. |
| A7 | FXRP addresses | **CONFIRMED (resolve, don't hardcode)** | FXRP `0xAd552A648C74D49E10027AB8a618A3ad4901c5bE`; AssetManager XRP `0x2a3Fe068cD92178554cabcf7c95ADf49B4B0B6A8`; AssetManagerController `0x097B93eEBe9b76f2611e1E7D9665a9d7Ff5280B3`. Flare docs say to resolve via `ContractRegistry.getAssetManagerFXRP()`. The registry pins these as `expected`, and startup asserts equality. |
| A8 | Doppler `earnXRP`, Firelight `stXRP` on Flare | **GATE** | Doppler is not on Flare's docs. Firelight is shown only as a Coston2 ERC-4626 vault (`0xC90D…0361`). Both adapters stay off until a mainnet address is verified on-chain. |
| A9 | Morpho Blue `flashLoan` is 0-fee | **CONFIRMED** | Used live by `EIP7702BatchFlashExecutor.onMorphoFlashLoan` and `UniswapXFlashFiller.executeOrderWithFlashloan`. Morpho Blue charges no flash fee. |
| A10 | Uniswap v4 `PoolManager.unlock` is a 0-fee flash source | **CONFIRMED with caveat** | `FlashJITRelayer7702.unlockCallback` exists. v4 "flash" is `take` followed by `settle` inside `unlock`. The caller's stream must settle, or `CurrencyNotSettled` reverts. Hooks on some pools can charge. Use only hookless pools for flash. |
| A11 | "Abort if `< 2` blocks before `fillDeadline`" | **CORRECTED** | Base moved to **0.2 s** blocks on Nov 5–6 (lane-4 session, file 06 §6). Two blocks is 0.4 s. The rule becomes `runwayMs ≥ policy.minRunwayMs` (default 2,000 ms), stated in seconds on every chain. |
| A12 | Base `cbXRP` `0xcb585250…` is DEX-only for VN users | **GATE** | Policy fact, not verifiable on-chain. Enforced through `region_mode: PERMISSIONLESS_GLOBAL`, which disables CEX-unwrap routes. |

## B. Economics claims

| # | PRD claim | Verdict | Evidence |
|---|---|---|---|
| B1 | UniswapX / Across "permissionless fallback hunting" is a profit lane | **DEMOTED** | November census across 13,696 fills ([lane-4 session file 08](../2026-11-22-lane4-dex-arb-autopsy-and-mcp-dynamic-universe/08-uniswapx-november-non-quoter-census.md)): non-quoters made +$474 on Base, of which about $464 came Nov 1–6. After the 0.2 s block change they made about **$0.5/day**, mostly taken by one incumbent. Arbitrum non-quoters made −$0.74. |
| B2 | RFQ quoter is the scalable intent path | **CONFIRMED (gated by onboarding)** | Quoter vetting via developers.uniswap.org/quoter: 500 ms response, fade breaker, 5 beta fills (memory `reference-uniswapx-quoter-docs`). Applying is an external write and needs `approved`. |
| B3 | `min_flash_fill_profit_usd: 0.15` is a sane floor | **CORRECTED** | The lane-4 autopsy found $15 fills net **−$0.30 over 25 broadcasts**, because gas plus phantom tick gaps exceed the profit. The floor must be **net of receipt gas and the L1 fee**. Default $0.50 on Base and $1.00 on Arbitrum. The dreamer tunes it with approval. |
| B4 | RFQ quote < 150 ms | **CONFIRMED (target)** | Achievable only with no LLM and no RPC on the hot path: pre-warmed pool state plus bigint math. UniswapX's own limit is 500 ms. |
| B5 | "Zero-idle-float ≥ 90% utilization" | **GATE** | Needs a deposit and withdraw path for each vault. Measured by `SlaWindow.utilizationBps`. |

## C. Existing-code facts the PRD assumes but our code breaks

| # | Finding | Severity | Location |
|---|---|---|---|
| C1 | `configureSession` and `revokeSession` have **no access control**. On a 7702-delegated EOA, anyone can install their own session key and allowlist. | **P0 critical** | `contracts/src/FlashJITRelayer7702.sol` L53, L68 |
| C2 | When `sessionKey == 0`, `executePackedFill` skips the signature check and the allowlist, so **any caller** can run arbitrary packed calls as the EOA | **P0 critical** | same file L86 (`msg.sender != address(this) && $.sessionKey != address(0)`), L190/L234 |
| C3 | The session signature has no nonce or used-digest map, so it can be replayed until the deadline | P0 | same file, digest at L90–100 |
| C4 | Callbacks check only the transient lock, not `msg.sender ∈ {Morpho, Balancer, PoolManager}` | P1 | same file `_requireActiveContext` L248 |
| C5 | The ERC-7201 slot constant is a patterned literal, not the computed hash | P2 (collision hygiene) | same file L39 |
| C6 | `EIP7702BatchFlashExecutor` signs `policy.nonce` but never records it as used, so it can be replayed. Its `maxSvrBidBps` check does nothing. **It is deployed live on Base at `0x17dc4f73…231f`** (agent-support-log 2026-11-15). | **P0 (live)** | `contracts/src/EIP7702BatchFlashExecutor.sol` L254, L212 |
| C7 | The engine books **made-up profit**: UniswapX `Math.max(10, notional*0.01)`, and Across counts the fee at broadcast | P0 (truth) | `scripts/unified-alpha-engine.ts` L2207, L2225, L2059 |
| C8 | UniswapX override sim uses a 100 bps default where the real value is 25 bps (decoded from `encodedOrder`) | P1 | `scripts/lib/uniswapx-filler-service.ts` L518 |
| C9 | On-chain `minProfit` is hard-coded to `1n` | P1 | same file L601 |
| C10 | `lessons.jsonl` holds ≥4 record shapes; secret-like files sit in `.nim/` | P2 (learning-loop hygiene) | `.nim/` |

## Bottom line
The PRD's architecture holds. Five of its premises change the build:
- the fallback hunter is demoted (B1);
- the runway rule is stated in seconds (A11);
- the profit floor is net of receipts (B3);
- XLS-65/66 and the Flare yield venues sit behind gates (A4, A5, A8);
- the existing 7702 contracts are unsafe and must be fixed before any session key goes live (C1–C3, C6).
