# 01-what-are-confidential-tokens.md — Technical architecture deep-dive

## The core primitive — ciphertext handles

Every "amount" in Confidential Tokens is stored as a **ciphertext handle** on-chain, not a plaintext number.

**Traditional (ERC-20 / SEP-41)**:
```
balances[address] = 100  // plaintext number, on-chain
transfer(A, B, 50)       // amount 50 visible on-chain
```

**Confidential (ERC-7984)**:
```
balances[address] = 0xa3f7b2...  // ciphertext handle (opaque pointer)
transfer(A, B, 0xc8d1e4...)      // amount handle visible; value hidden
```

The handle is a **32-byte pointer**. It references a value stored in **Zama's fhEVM co-processor** (off-chain but attested compute).

Only entities with the FHE decryption key can convert `0xa3f7b2...` → `100`. Everyone else sees only the pointer.

---

## Zama fhEVM — the FHE co-processor

**What is fhEVM?**

Zama's fhEVM (Fully Homomorphic Encryption Virtual Machine) is an off-chain compute environment that:
1. Stores encrypted values (encrypted under a public key)
2. Performs arithmetic on encrypted values **without decrypting them**
3. Returns encrypted results that only the owner can decrypt

**Key FHE property**: `Enc(a) + Enc(b) = Enc(a+b)` — you can add encrypted numbers without knowing their plaintext values.

**Applied to Confidential Tokens**:

```
Before transfer:
  A_balance_handle → fhEVM → Enc(100)  (only A can decrypt)
  B_balance_handle → fhEVM → Enc(50)   (only B can decrypt)

transfer(A, B, Enc(30))
  → fhEVM computes:
     A_new = Enc(100) - Enc(30) = Enc(70)  (still encrypted)
     B_new = Enc(50) + Enc(30) = Enc(80)   (still encrypted)
  → Returns new handles:
     A_balance_handle_new → fhEVM → Enc(70)
     B_balance_handle_new → fhEVM → Enc(80)

Observer sees:
  A transferred to B (public)
  A_balance = 0xnew_pointer_for_A (opaque)
  B_balance = 0xnew_pointer_for_B (opaque)

Only A can decrypt their balance: fhevm.decrypt(A_balance_handle_new, A_key) → 70
Only B can decrypt their balance: fhevm.decrypt(B_balance_handle_new, B_key) → 80
```

**This is the magic**: the co-processor does math on encrypted values, gets encrypted results, updates ciphertext handles on-chain — all without ever knowing the plaintext amounts.

---

## The ERC-7984 standard

**Status**: Draft (as of Jul 2026); OpenZeppelin + Zama co-authored

**Interface** (simplified):

```solidity
interface IERC7984 {
  // Query encrypted balance (returns handle only)
  function balanceOf(address account) external view returns (bytes32);
  
  // Transfer encrypted amount (amount as handle input)
  function transfer(address to, bytes32 amountHandle) external returns (bool);
  
  // Approve encrypted allowance
  function approve(address spender, bytes32 amountHandle) external returns (bool);
  
  // Confidential mint (only issuer)
  function mintConfidential(address to, bytes32 amountHandle) external;
  
  // Confidential burn
  function burnConfidential(address from, bytes32 amountHandle) external;
  
  // Reveal own balance (client-side, requires FHE key)
  // (This is not an on-chain function; client decrypts via fhevm)
}
```

**Key deviations from ERC-20**:
- `balanceOf` returns `bytes32` (handle) not `uint256` (value)
- `transfer` takes `bytes32 amountHandle` not `uint256 amount`
- All arithmetic happens off-chain via fhEVM
- Client must possess FHE key to see own balance

---

## Stellar's SEP-41 integration

**SEP-41** is Stellar's native fungible token standard (similar to ERC-20).

**SEP-41 Confidential Extension** (Jun 30, 2026 launch):

```rust
// Soroban contract — SEP-41 base
pub trait SEP41 {
  fn balance(env: Env, id: Address) -> i128;      // standard, plaintext
  fn transfer(env: Env, from: Address, to: Address, amount: i128);
  // ...
}

// SEP-41 Confidential extension (via ERC-7984 pattern)
pub trait SEP41Confidential {
  fn balance_handle(env: Env, id: Address) -> BytesN<32>;  // ← ciphertext handle
  fn transfer_confidential(env: Env, from: Address, to: Address, amount_handle: BytesN<32>);
  fn mint_confidential(env: Env, to: Address, amount_handle: BytesN<32>);
  // ...
}
```

Contracts can implement:
- **SEP-41 only** — traditional plaintext token (like USDC on Stellar)
- **SEP-41 + Confidential extension** — token with both plaintext + confidential balance types
- **Confidential-only** — token where all balances are encrypted (privacy-first)

## OpenZeppelin Contract Wizard integration

Per Stellar's blog (`stellar.org/blog/developers/how-to-use-the-openzeppelin-contract-wizard`):

**Tutorial walkthrough**:
```bash
# 1. Open Contract Wizard at wizard.openzeppelin.com
# 2. Select "Stellar/Soroban" chain
# 3. Select "SEP-41" template
# 4. Toggle "Confidential" extension
# 5. Set token params (name, symbol, initial supply)
# 6. Copy generated Rust code
# 7. Deploy via Stellar CLI

stellar contract deploy --network testnet ./generated-confidential-token.wasm
```

**Deployed contract has**:
- Standard SEP-41 interface (backward-compatible with existing Stellar wallets)
- Confidential extension enabled (fhEVM co-processor address configured)
- ERC7984Hooked support (pre/post-transfer hooks for extending)

---

## ERC7984Hooked extensions

**Added Q4 2026** to OpenZeppelin confidential contracts:

```solidity
abstract contract ERC7984Hooked is ERC7984 {
  // Called BEFORE any transfer
  function _beforeTransfer(
    address from,
    address to,
    bytes32 amountHandle
  ) internal virtual { /* override in subclass */ }
  
  // Called AFTER any transfer (post-state-change)
  function _afterTransfer(
    address from,
    address to,
    bytes32 amountHandle
  ) internal virtual { /* override in subclass */ }
}
```

**Use cases enabled by hooks**:
- **Compliance-flag emission**: emit event when transfer > threshold (regulatory)
- **Fee collection**: charge platform fee (encrypted) on every transfer
- **Access control**: gate transfers by whitelist/blacklist (public list, private amounts)
- **Rate limiting**: enforce max transfers per period (per-address, per-day)

---

## What's HIDDEN vs VISIBLE — the full matrix

| Data type | Traditional SEP-41 | Confidential SEP-41 (ERC-7984) | Note |
|---|---|---|---|
| Wallet addresses | Visible | **Visible** | Not hidden by design |
| Transaction relationships | Visible | **Visible** | You see A → B transacted |
| Individual balances | Visible | **HIDDEN** | Only owner can decrypt |
| Transfer amounts | Visible | **HIDDEN** | Only sender + receiver decrypt |
| Total supply | Visible | Visible | Aggregate stays public |
| Token metadata (name, symbol) | Visible | Visible | Standard fields |
| Contract owner/issuer | Visible | Visible | Standard governance |
| Frozen accounts (if any) | Visible | Visible | Compliance-visible |
| Blacklist addresses | Visible | Visible | Compliance-visible |
| Compliance flags (via ERC7984Hooked) | N/A | Emitted publicly | Configurable per-token |

**Threat model**:
- ✅ Protects against: casual observers, exchanges scraping balance data, competitors seeing transaction sizes
- ❌ Does NOT protect against: chain analytics detecting transaction *relationships*, timing-based inference on transaction *frequency*, side-channel attacks on FHE keys
- ⚠️ Requires: correct FHE key management (client-side decryption + secure key storage)

---

## Comparison with other privacy tech on Stellar

Stellar's privacy stack is now 4-primitive:

| Primitive | Hides | Doesn't hide | Availability |
|---|---|---|---|
| **Confidential Tokens (ERC-7984)** | Amounts + balances | Addresses + tx graph | LIVE Jun 30 2026 |
| **Nethermind Privacy Pool** (Stellar-private-payments PoC) | Amounts + payer/receiver | Deposit/withdraw events | PoC only (not audited) |
| **Notarion.xyz ZK attestation** | Off-chain data content | Attestation proof | LIVE |
| **Stellar Zipper Protocol 27** delegated signers | Auth source | Delegate identity | Jul 8 vote (T-4 today) |

**Combined**: any 2-primitive combination gives different privacy guarantee. E.g., Confidential Tokens + Privacy Pool = both amount AND payer/receiver hidden (max privacy).

---

## Performance considerations

**Latency**:
- Standard SEP-41 transfer: ~5 seconds (Stellar block time)
- Confidential SEP-41 transfer: ~7-10 seconds (adds fhEVM co-processor round-trip)
- Additional 2-5s per transfer due to FHE computation

**Cost**:
- Standard SEP-41 transfer: ~0.00001 XLM fee
- Confidential SEP-41 transfer: **~0.00005-0.0001 XLM fee** (5-10x higher due to fhEVM compute cost)

**Throughput**:
- Standard Stellar: ~1000 TPS
- Confidential Stellar: ~200-500 TPS (fhEVM co-processor bottleneck; scales as Zama adds capacity)

**Trade-offs**: 5-10x fee increase + 2-5s latency vs full amount privacy. Reasonable for enterprise + high-value use cases; not for micro-payments.

---

## What's NEXT for Confidential Tokens

**Q3 2026 (per OpenZeppelin roadmap)**:
- Zama fhEVM v0.4 with 2x compute speedup
- ERC7984Hooked extension GA
- Nethermind Privacy Pool integration for full amount + relationship hiding

**Q4 2026-Q1 2027**:
- Cross-chain Confidential Token bridging (Stellar → Ethereum via LayerZero)
- Confidential OUSD launch (Open USD by 140+ firms + Confidential variant)
- Confidential MGUSD (MoneyGram remittance privacy)

**H1 2027**:
- Quantum-resistant Confidential Tokens (post Stellar Protocol Quantum Preparedness Stage 2)
- DTCC × Stellar tokenized asset with Confidential variant

---

## Locked observation

*"Confidential Tokens on Stellar are ERC-7984-compatible SEP-41 tokens with amounts + balances stored as ciphertext handles pointing to values in Zama's fhEVM co-processor. The FHE property allows on-chain arithmetic on encrypted values without decrypting them. Wallet addresses stay public (auditable relationships), but amounts are cryptographically hidden (only owners decrypt). Ships via OpenZeppelin Contract Wizard as one-click Stellar deployment. Trade-off: 5-10x higher fees + 2-5s more latency = full amount privacy for enterprise + high-value flows. Combines with Privacy Pool + Notarion + Zipper for 4-primitive Stellar privacy stack."*
