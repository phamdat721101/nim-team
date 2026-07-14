# 02-openzeppelin-erc7984-integration.md — OpenZeppelin + Nethermind implementation

## The 3 canonical Stellar-native pieces

Stellar's Confidential Tokens shipped via 3 coordinated components:

### 1. Stellar Foundation (SDF) — SEP-41 base standard extension

SDF authored the SEP-41 Confidential extension spec. Compatible with:
- Existing SEP-41 wallets (backward-compatible reads via legacy `balance()` returning 0 for confidential-only tokens)
- Existing SEP-41 explorers (Stellar.Expert etc.)
- New Confidential-aware clients (Freighter with FHE decryption plugin)

### 2. OpenZeppelin — ERC-7984 standard authorship + Contract Wizard integration

OpenZeppelin co-authored ERC-7984 with Zama. Ships:
- ERC-7984 base contract (Solidity + Rust variants)
- ERC-7984 Hooked extension (pre/post-transfer hooks)
- Contract Wizard "Confidential" toggle for Stellar/Soroban targets
- Formal audit report via Zama Confidential Contracts 0.3.0 (Q4 2026)

### 3. Nethermind — Stellar-side FHE integration + Privacy Pool PoC

Nethermind's contribution:
- Stellar-Soroban integration for Zama fhEVM co-processor
- Reference Confidential MGUSD deployment on Stellar testnet Jun 30
- Nethermind Stellar-private-payments PoC (Circom + Groth16 + Soroban) — the Privacy Pool complement
- Integration between Confidential Tokens + Privacy Pool for max-privacy (amounts + relationships)

---

## The 5-file OpenZeppelin Confidential Contracts library

Per `docs.openzeppelin.com/confidential-contracts/`:

```
@openzeppelin/confidential-contracts/
├── token/
│   ├── ERC7984.sol                          # Base confidential fungible token
│   ├── extensions/
│   │   ├── ERC7984Hooked.sol                # Pre/post-transfer hooks
│   │   ├── ERC7984Permit.sol                # Meta-transactions
│   │   ├── ERC7984Snapshot.sol              # Governance snapshots (encrypted)
│   │   └── ERC7984Metadata.sol              # Confidential metadata (encrypted URIs)
│   └── mocks/
│       └── ERC7984Mock.sol                  # Testing helper
├── governance/
│   └── ConfidentialGovernor.sol             # Confidential DAO voting
├── access/
│   └── ConfidentialAccessControl.sol        # Role-based with encrypted role checks
├── utils/
│   ├── FHEHelpers.sol                       # Common FHE operations
│   └── EncryptedTypes.sol                   # Type aliases (euint32, ebool, etc.)
└── stellar/
    ├── SEP41Confidential.rs                 # Soroban port of ERC-7984 for Stellar
    └── FHECoprocessor.rs                    # Zama fhEVM client integration
```

**Total LOC**: ~3 500 LOC Solidity + ~1 200 LOC Rust for Stellar port.

---

## Contract Wizard workflow — the 5-minute path

Per Stellar's own tutorial:

**Step 1** — Open Contract Wizard at `wizard.openzeppelin.com`

**Step 2** — Select target:
```
Chain: Stellar (Soroban)
Standard: SEP-41
Confidential: ☑ Yes (checkbox — this triggers ERC-7984 pattern)
```

**Step 3** — Configure token parameters:
```
Name: Confidential MGUSD
Symbol: cMGUSD
Decimals: 6
Initial supply: 0 (mint after deploy)
Owner: <deployer address>
```

**Step 4** — Toggle extensions:
- ☑ Hooked (pre/post-transfer callbacks for compliance)
- ☑ Permit (meta-transactions for gasless UX)
- ☐ Snapshot (governance — skip for MGUSD)

**Step 5** — Copy generated Rust code:
```rust
#[contract]
pub struct ConfidentialMGUSD;

#[contractimpl]
impl SEP41Confidential for ConfidentialMGUSD {
    fn balance_handle(env: Env, id: Address) -> BytesN<32> {
        // Returns ciphertext handle
    }
    fn transfer_confidential(env: Env, from: Address, to: Address, amount_handle: BytesN<32>) {
        // Delegates to fhEVM co-processor
    }
    // ...
}
```

**Step 6** — Deploy via Stellar CLI:
```bash
stellar contract deploy --network testnet ./confidential-mgusd.wasm
# Returns: CBQF7EXPY... (deployed contract address)
```

**Step 7** — Bind fhEVM co-processor:
```bash
stellar contract invoke \
  --id CBQF7EXPY... \
  --network testnet \
  -- \
  init_fhevm \
    --coprocessor_address <ZAMA_STELLAR_FHEVM_ADDRESS>
```

**Step 8** — Mint first confidential balance:
```bash
stellar contract invoke \
  --id CBQF7EXPY... \
  --network testnet \
  -- \
  mint_confidential \
    --to <user_address> \
    --amount_handle <fhevm_encrypted_100_handle>
```

**Total time**: 5-10 minutes for developer familiar with Soroban.

---

## Client-side integration

**Freighter wallet Confidential plugin** (Q3 2026):
- Detects Confidential extension in SEP-41 token metadata
- Prompts user to import FHE decryption key on first-open
- Shows both:
  - "USDC balance: 100.00 USDC" (plaintext)
  - "cUSDC balance: [decrypted view: 50.00 cUSDC]" (client-decrypted, only on user's screen)

**JavaScript SDK** (via `@stellar/stellar-sdk` v0.30+):

```javascript
import { StellarSdk } from '@stellar/stellar-sdk';
import { FHEClient } from '@zama/fhevm-client';

// Init FHE client
const fhe = new FHEClient({
  coprocessorUrl: 'https://fhevm-stellar.zama.ai',
  userKey: userFHEKey,  // client-generated FHE key
});

// Query confidential balance
const balanceHandle = await stellar.contract('CONFIDENTIAL_TOKEN_ADDRESS').balanceOf(userAddress);
const decryptedBalance = await fhe.decrypt(balanceHandle, userKey);
console.log(`My confidential balance: ${decryptedBalance}`);

// Send confidential transfer
const encryptedAmount = await fhe.encrypt(50, recipientPubKey);
await stellar.contract('CONFIDENTIAL_TOKEN_ADDRESS').transferConfidential(
  fromAddress,
  toAddress,
  encryptedAmount
);
```

---

## Cross-referencing with n-payment SDK

n-payment v0.28 candidate integration:

```typescript
// packages/sdk/src/adapters/stellar/confidential.ts (~150 LOC)
import { StellarClient, FHEClient } from '@stellar/stellar-sdk';

export class ConfidentialStellarAdapter {
  constructor(
    private stellar: StellarClient,
    private fhe: FHEClient
  ) {}
  
  async payWithConfidential(params: {
    token: 'cMGUSD' | 'cUSDC' | 'cOUSD';
    amount: number;
    to: string;
    memo?: string;
  }) {
    // 1. Encrypt amount via fhEVM
    const encryptedAmount = await this.fhe.encrypt(params.amount, this.recipientKey);
    
    // 2. Submit confidential transfer
    const txHash = await this.stellar.confidentialTransfer({
      contract: this.getContractAddress(params.token),
      from: this.senderAddress,
      to: params.to,
      amountHandle: encryptedAmount,
    });
    
    // 3. Return receipt (no amount visible in receipt to auditor)
    return {
      txHash,
      timestamp: Date.now(),
      confidential: true,
      // amount NOT included in receipt — that's the privacy property
    };
  }
}
```

Integration into `fetchWithPayment(url)` (n-payment public API):
```typescript
// Regular payment
await fetchWithPayment('https://api.example.com/paid', {
  token: 'USDC',
  amount: 10,
});

// Confidential payment (NEW in v0.28)
await fetchWithPayment('https://api.example.com/paid', {
  token: 'cMGUSD',    // ← NEW confidential option
  amount: 10,          // encrypted before submission
  confidential: true,  // explicit opt-in
});
```

---

## Testnet vs mainnet status (Jul 4, 2026)

| Component | Status | Testnet | Mainnet |
|---|---|---|---|
| SEP-41 Confidential extension | LIVE | ✅ testnet | ✅ mainnet (Jun 30) |
| ERC-7984 base contract | Draft standard | ✅ testnet | ✅ mainnet (Jun 30) |
| ERC7984Hooked extension | Preview | ✅ testnet | 🟡 mainnet Q3 2026 |
| Zama fhEVM co-processor | LIVE | ✅ testnet | ✅ mainnet |
| OpenZeppelin Contract Wizard integration | LIVE | ✅ | ✅ |
| Freighter Confidential plugin | Beta | ✅ testnet | 🟡 mainnet Q3 2026 |
| Nethermind Privacy Pool integration | PoC only | ✅ | ❌ not-yet-audited |
| Confidential MGUSD deployment | Reference | ✅ testnet | 🟡 mainnet Q4 2026 |

**Ship-ready today**: SEP-41 Confidential + ERC-7984 + fhEVM + Contract Wizard. **Coming Q3-Q4 2026**: Hooked extension + Confidential MGUSD + Freighter integration.

---

## Locked implementation summary

*"Stellar Confidential Tokens shipped Jun 30 2026 via 3 coordinated components: (1) Stellar Foundation authored SEP-41 Confidential extension spec, backward-compatible with existing SEP-41 wallets + explorers; (2) OpenZeppelin co-authored ERC-7984 standard with Zama (3 500 LOC Solidity + 1 200 LOC Rust for Soroban port), ships via Contract Wizard toggle + 5-minute developer workflow; (3) Nethermind integrated Stellar-side Zama fhEVM co-processor + PoC Privacy Pool for max-privacy combination. Client-side via Freighter Confidential plugin (Q3) + @stellar/stellar-sdk v0.30+ with FHEClient. n-payment v0.28 integration adds `confidential: true` flag to fetchWithPayment(url) enabling agents to pay in Confidential MGUSD or Confidential USDC or Confidential OUSD via single line of code. 5-10x higher fees + 2-5s more latency vs traditional SEP-41 = acceptable for enterprise + high-value flows. Ship-ready mainnet today for developers using OpenZeppelin Contract Wizard; consumer-facing Freighter plugin arrives Q3 2026."*
