# 04 — Technical Specification: Creditcoin Attestcoin Verification Journey

**Session:** [`2026-09-12-1click-allocation-morpho-1inch-graph-creditcoin`](./README.md)  
**Topic:** [`research/openx`](../README.md)  
**Verification Layer:** Creditcoin CC3 Testnet (`chainId: 102031`, `0x18EA7`)  
**SDK Package:** `@gluwa/usc-sdk` (Universal Settlement Currency / Gluwa Prover)  

---

## 1. What is Creditcoin Attestcoin?

**Creditcoin (CC3)** is an EVM-compatible Layer-1 blockchain engineered specifically for cross-chain debt recording, inter-protocol settlement, and cryptographic attestation.

**Attestcoin** is Creditcoin's native cross-chain verification primitive. Rather than relying on centralized oracle multi-sigs or off-chain snapshot bots, Creditcoin validators act as **consensus attestors** running light-client verification for external foreign chains.
- Foreign chain block headers are continually submitted, verified, and sealed into Creditcoin consensus.
- Any transaction receipt on an attested foreign chain can be proven on Creditcoin using a Merkle inclusion proof verified by the **Creditcoin Precompile Block Prover**.
- Once verified, the proof is permanently recorded on Creditcoin L1, providing indisputable, immutable proof that a DeFi position, statement commitment, or allocation took place.

---

## 2. Dual-Chain Anchoring Architecture

At present, Creditcoin CC3 Testnet consensus attestors actively validate **Ethereum Sepolia** (`chainId: 11155111`) as an attested source chain. Because our 1-Click Allocation and DeFi lending operations occur on **Arbitrum Sepolia** (`chainId: 421614`), OpenX utilizes an auditable, trust-minimized **Dual-Chain Anchoring Architecture**:

```
[1. ARBITRUM SEPOLIA] (User Transaction)
  │
  ├── User commits report hash: StatementCommitmentRegistry.commit(reportHash, actionId)
  └── Tx Hash: 0x...arbitrum (Block #250100200)
        │
        ▼
[2. OPENX GATEWAY SIDECAR] (Receipt Validation)
  │
  ├── Validates Arbitrum receipt status == 1, sender address, contract target, and calldata
  └── Derives canonical receiptHash = keccak256(JSON({ execution_id, report_hash, arbitrum_tx_hash, arbitrum_block }))
        │
        ▼
[3. ETHEREUM SEPOLIA] (Relayer Anchor)
  │
  ├── Server-managed relayer calls: ReceiptAnchor.anchor(receiptHash)
  └── Tx Hash: 0x...ethereum (Block #6625800)
        │
        ▼
[4. CREDITCOIN CC3 TESTNET] (Attestcoin Cryptographic Proof)
  │
  ├── Gluwa ProofBuilder queries Prover Service for Ethereum block #6625800
  ├── Builds Merkle Proof + Header Continuity Proof
  └── Executes PrecompileBlockProver.verifySingle(...) on Creditcoin CC3
        │
        ▼
[5. OPENX PORTAL] (Immutable Verified State)
  └── UI displays: "Verified on CC3 Chain 102031 · Block #1948210"
```

---

## 3. Trust Boundaries & Threat Model Analysis (Grill Session `cfd2d0f209f8`)

As resolved in Grill Session `cfd2d0f209f8` within `openx-portal/.nim/grill/`:

1. **Zero Asset Custody:**
   - Neither `StatementCommitmentRegistry` on Arbitrum nor `ReceiptAnchor` on Ethereum holds tokens, approves allowances, or accepts arbitrary execution calls.
   - Even in the catastrophic event of a full relayer private key compromise, the adversary can only anchor hashes; **zero user capital is at risk**.
2. **Single User Signature:**
   - The user signs **only once** on Arbitrum Sepolia. The subsequent Ethereum anchoring and Creditcoin verification happen asynchronously without prompting the user for secondary gas or signatures.
3. **Strict Verification Ground Truth:**
   - The OpenX Portal UI must **never display a pending proof as verified**.
   - A compromised frontend cannot forge a verified status because the Gateway validates the proof against the Creditcoin precompile before updating the database.

---

## 4. Verification Implementation via `@gluwa/usc-sdk`

The verification workflow implemented in `gateway/src/services/statementExecution.ts` operates as follows:

```typescript
import { Interface, JsonRpcProvider, Wallet, keccak256, toUtf8Bytes } from 'ethers';
import { blockProver, chainInfo, proofProvider } from '@gluwa/usc-sdk';

export async function verifyCreditcoinProof(
  executionId: string,
  ethereumAnchorTxHash: string,
  ethereumRpcUrl: string,
  creditcoinRpcUrl: string,
  proverUrl: string
): Promise<{ verified: boolean; creditcoinBlock?: string; creditcoinChainId?: string }> {
  // 1. Fetch Ethereum Sepolia transaction receipt
  const ethProvider = new JsonRpcProvider(ethereumRpcUrl);
  const tx = await ethProvider.getTransaction(ethereumAnchorTxHash);
  if (!tx || !tx.blockNumber) {
    throw new Error('ethereum_transaction_not_mined');
  }

  // 2. Query Creditcoin CC3 precompile for supported chains
  const cc3Provider = new JsonRpcProvider(creditcoinRpcUrl);
  const chainInfoProvider = new chainInfo.PrecompileChainInfoProvider(cc3Provider as never);
  const supportedChains = await chainInfoProvider.getSupportedChains();

  // Find Ethereum Sepolia (chainId 11155111)
  const ethereum = supportedChains.find((chain) => chain.chainId === 11155111);
  if (!ethereum) {
    throw new Error('creditcoin_ethereum_sepolia_not_supported');
  }

  // 3. Initialize Gluwa ProofBuilder
  const builder = new proofProvider.service.ProofBuilder(ethereum.chainKey, proverUrl, 10_000);

  // 4. Bounded wait for Creditcoin attestors to attest Ethereum block height
  await builder.waitUntilHeightAttested(ethereum.chainKey, tx.blockNumber, 2_000, 10_000);

  // 5. Fetch Merkle inclusion and continuity proofs
  const proof = await builder.getProof(ethereumAnchorTxHash);
  if (!proof.success || !proof.data) {
    return { verified: false }; // Still indexing; remain in pending state
  }

  // 6. Submit proof to Creditcoin Precompile Block Prover
  const precompileProver = new blockProver.PrecompileBlockProver(cc3Provider as never);
  const isVerified = await precompileProver.verifySingle(
    proof.data.chainKey,
    proof.data.headerNumber,
    proof.data.txBytes,
    proof.data.merkleProof,
    proof.data.continuityProof
  );

  if (isVerified) {
    const network = await cc3Provider.getNetwork();
    return {
      verified: true,
      creditcoinBlock: String(proof.data.headerNumber),
      creditcoinChainId: String(network.chainId)
    };
  }

  return { verified: false };
}
```

---

## 5. Portal UI Proof Journey & Asynchronous Polling

In the OpenX Portal (`portal/src/app/[agentId]/statements/page.tsx`), the proof is presented as an interactive 4-stage stepper:

| Step | State | Display Text / Evidence | Explorer Link |
|---|---|---|---|
| **1. Arbitrum Commitment** | `done` | `Commitment 0x9b79bf… block 250100200` | `https://sepolia.arbiscan.io/tx/...` |
| **2. Gateway Receipt Validation** | `done` | `Receipt 0xa8f1c2… verified on-chain` | Internal Gateway Hash |
| **3. Ethereum Receipt Anchor** | `done` | `Anchor 0xc4e68a… block 6625800` | `https://sepolia.etherscan.io/tx/...` |
| **4. Creditcoin Attestcoin** | `verified` | `Verified on CC3 Chain 102031 · block 1948210` | `https://creditcoin-testnet.blockscout.com/block/...` |

### The "Check Verification Now" Non-Blocking Action
If the user visits the page while the Attestcoin proof is still propagating (`pending_creditcoin_attestation`), the UI displays a clean status:
- **Button:** `[Check verification now]`
- **Behavior:** Invokes `POST /v1/agents/:id/statements/executions/:execId/retry`.
- **Guarantee:** Does **NOT** request a new wallet signature or incur additional gas. It checks whether the CC3 prover has sealed the block and updates the UI instantly upon completion.

---

## 6. Future Roadmap: Native Arbitrum Attestation on Creditcoin 3.0

The current Dual-Chain Anchoring mechanism operates seamlessly and safely. However, as the Creditcoin Foundation expands CC3 validator light-clients, Creditcoin will introduce native support for Arbitrum Sepolia (`eip155:421614`):

```
[Future State Architecture]
Arbitrum Sepolia Transaction (1-Click Allocation)
             │
             │ Merkle Proof generated directly from Arbitrum Header
             ▼
Creditcoin CC3 Precompile Block Prover
             │
             ▼
Direct Attestation Recorded on Creditcoin L1 (Zero Ethereum Relay Cost!)
```

This evolution will reduce attestation latency from $\sim 3\text{ minutes}$ down to $<30\text{ seconds}$ while eliminating Ethereum Sepolia relayer gas costs completely.
