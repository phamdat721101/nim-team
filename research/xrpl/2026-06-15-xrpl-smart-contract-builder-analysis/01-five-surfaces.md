# 01 — The Five Smart-Contract Surfaces (Builder's View)

## S1 — XRPL Mainnet Native Amendments ("asset-layer programmability")

**What it is**: Built-in protocol primitives that compose like Lego blocks via standard XRPL transactions. Not "smart contracts" in the EVM sense — there is no Turing-complete execution. Instead, primitives are pre-baked.

**Live primitives (as of Jun 2026)**:
- **AMM v2 (XLS-547)** — pluggable curves: ConstantProduct + ConcentratedLiquidity + StableSwap + Binned. Authored by Denis Angell + Roman Thpt.
- **MPT (XLS-33)** — Multi-Purpose Tokens; mainnet Oct 1, 2025 (28/38 validators). Compliance flags + immutable XLS-89 metadata.
- **XLS-65 Single Asset Vault** — vaults whose shares ARE MPTs. (`n-payment vault.ts` line 14: `sharesMPTId: v.MPTokenIssuanceID`)
- **XLS-66d Lending** — fixed-term, fixed-rate institutional loans. Validator voting active since Jan 28, 2026. Formal verification by Common Prefix.
- **NFTokens (XLS-20)** — native NFTs.
- **Token Escrow (XLS-85)** — live Nov 13, 2025.
- **Credentials + Deep Freeze + Permissioned Domains** — compliance primitives.
- **DID** — decentralized identifiers.
- **Native DEX (XRP order book)** — original primitive.

**Builder pattern**: write off-chain code that submits XRPL transactions with the right flags. No deployment, no SC fees, no mempool risk. Direct ledger composition.

**Toolchain**: `xrpl.js`, `xrpl-py`, `xrpl-builder` (23 MCP tools), `n-payment SDK`.

**Fees**: ~10 drops per tx (sub-cent USD).

**Examples**:
- Doppler Finance (XRPFi DeFi)
- Archax (institutional tokenization)
- FortStock (RWA)
- Ripple Prime (Hidden Road)
- **n-payment** (`src/xrpl/` 9 files: vault + payments + swap + treasury + oracle)

---

## S2 — XLS-0101 Native Smart Contracts (`ContractCall`)

**What it is**: New native smart-contract proposal at `xls.xrpl.org/xls/XLS-0101-smart-contracts.html`. Introduces `ContractCall` transaction type. **Pivotal node upgrade Apr 6, 2026** marks formal launch (per Gate research).

**Status**: Just shipped Apr 2026. Early days. **First-mover lane open.**

**Builder pattern (inferred — formal docs still being published)**:
- Define contract in XRPL-native bytecode (likely WASM-compatible)
- Deploy via dedicated tx
- Invoke via `ContractCall` tx (specifies contract address + method + args)
- State stored in dedicated ledger entries

**Differs from Hooks**: Hooks run *attached to an account*. ContractCall executes a *standalone contract* with its own state. More EVM-like.

**Toolchain**: in flux as of Jun 2026. Watch `xls.xrpl.org` + dev.xrpl.org for stabilizing tooling.

**Fees**: TBD per the XLS-0101 spec.

**Examples**: too early — first dApps in production are still being announced.

**Strategic note**: this is the surface to **monitor weekly** for ecosystem adoption signals. First mover in agentic-payment ContractCalls = strong F3 only-X claim.

---

## S3 — Xahau Hooks (WebAssembly)

**What it is**: WASM modules attached to individual accounts on **Xahau** (XRPL fork by XRPL Labs / Wietse Wind, 2024-launched). Hooks run *before* and/or *after* every transaction touching the account.

**Capabilities**:
- 1KB-32KB WASM payload
- C-hooks (mature, stable APIs)
- JS-hooks (alpha — `Xahau/jshooks-alpha` repo)
- Rust-hooks (`hooks-rs` crate)

**Builder pattern**:
1. Write hook source (C, JS, or Rust)
2. Compile to WASM
3. Submit `SetHook` transaction to attach hook to account
4. Hook runs on every relevant tx

**Toolchain**:
- `hooks-toolkit.com` — official TypeScript library
- `hooks-rs` — Rust crate
- Tequ's templates: `jshooks-template` (JS) + `chooks-template` (C)
- Hooks Builder web IDE: `hooks-builder.xrpl.org`

**Fees**: 10,000 drops per byte = **10 XRP per 1KB hook**. Storage cost is real; hooks must be efficient.

**Constraint**: hooks have computational restrictions to keep runtime predictable. Two callbacks (hook + cbak); use macros for everything inside.

**Examples**:
- Carbon-credit accounting
- Royalty splits
- Time-locked transfers
- Custom KYC gates

**Strategic note**: Xahau is a **separate chain** from XRPL mainnet. Hooks on XRPL mainnet are NOT live; Xahau is the production substrate. This is a mid-priority surface — adoption is real but smaller than XRPL mainnet.

---

## S4 — XRPL EVM Sidechain (Peersyst)

**What it is**: Cosmos SDK + IBC + Solidity sidechain. Mainnet live since Q3 2025. XRP as native gas token.

**Architecture**:
- **Substrate**: Cosmos SDK (custom modules: governance, staking, fees, bridges)
- **VM**: Full EVM, Solidity-compatible
- **Wallet**: MetaMask + Keplr
- **Tooling**: standard Hardhat / Foundry
- **Bridge**: IBC to XRPL mainnet
- **TPS**: 1000

**TVL**: $43.3M per DefiLlama (sub-set of XRPL TVL)

**Builder pattern**:
1. Write Solidity contract
2. Compile + deploy via Hardhat / Foundry
3. Interact via MetaMask
4. Bridge XRP from XRPL mainnet via IBC

**Toolchain**:
- Standard EVM dev stack
- `docs.xrplevm.org`
- Reown AppKit (recommended Next.js dApp scaffold)
- IBC for bridging

**Fees**: standard EVM gas pricing in XRP units.

**Examples**: SparkDEX-equivalent dApps; Ethereum dApp ports; Cosmos protocol ports (via IBC).

**Strategic note**: This is the **EVM crossover surface**. Any builder shipping on Ethereum/Arbitrum/Base can deploy nearly verbatim. **Lowest barrier to entry for non-XRPL-native developers**, but bridge security tradeoff vs S1's pure-protocol model.

---

## S5 — Smart Accounts (Flare FSA Pattern)

**What it is**: Account abstraction enabling XRPL signature → action on another chain. Today's flagship: **Flare Smart Accounts (FSA)**.

**How it works**:
1. User holds XRP on XRPL
2. Sends XRPL transaction with destination tag / memo / address pointing to FSA
3. Flare FAssets system auto-mints FXRP on Flare based on the memo
4. FSA executes the encoded action (deposit Sceptre vault, swap on SparkDEX, etc.)

**Not strictly a smart contract on XRPL** — XRPL is the signature surface, the smart logic runs on the receiving chain. But functionally equivalent for builders building cross-chain agentic flows.

**Builder pattern**:
1. Encode target action in XRPL transaction memo (per `n-payment/src/flare/direct-minting.ts` `encodeDirectMintingMemo32`)
2. User signs ONE XRPL transaction
3. FSA does the rest cross-chain

**Toolchain**:
- Flare Smart Accounts CLI (Python)
- `n-payment SDK` Flare adapter (8 files / ~84K LOC)
- D'CENT wallet (native FSA support)

**Fees**: standard XRPL tx fee + Flare-side gas (gasless via meta-tx if using `n-payment/src/flare/gasless.ts`).

**Examples**:
- D'CENT one-flow XRP → FXRP → Sceptre vault (720K+ users)
- Hex Trust institutional FXRP custody
- **n-payment self-funding agent loops** (planned v0.27)

**Strategic note**: **Highest-leverage agentic surface for cross-chain composition.** Combines XRPL's institutional liquidity with Flare's FCC TEE (Q3 2026). Likely to expand beyond Flare as more chains ship FSA-style abstractions.

---

## Optional S6 — rippled C++ Amendments (the Tequ tier)

The protocol-level path: author an XLS standard, draft rippled C++ implementation, submit PR, get validator vote.

**Examples**:
- Tequ's NFTokenMintOffer (Feb 2025) — first community feature in rippled C++
- Denis Angell + Roman Thpt's XLS-547 AMM Swappable Curves
- Vito Tumas (Common Prefix) formal verification of XLS-66d Lending

**Effort**: months. **Cycle**: 6-12 months from XLS draft to mainnet activation.

**Reward**: org membership at XRPLF + Xahau, structural protocol-level influence.

This is a long-game lane. Pham's 90-day plan (per [`../2026-06-11-xrpl-developer-ecosystem-pipeline/`](../2026-06-11-xrpl-developer-ecosystem-pipeline/)) targets one rippled C++ patch + one XLS authorship (XLS-x402).
