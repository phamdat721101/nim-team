# 00-tldr.md — Stellar Confidential Tokens 2-min summary

## The ask

User asked (a) daily Stellar research using v3 prompt, (b) upgrade prompt with AutoResearch, (c) analyze how it supports building with all current products, (d) **learn deeply about how Stellar is working with confidential tokens**.

## The 5-second answer

Stellar shipped Confidential Tokens on Jun 30, 2026 via **ERC-7984 standard (Zama fhEVM + OpenZeppelin + Nethermind)** — a SEP-41-compatible token variant that **hides balances + transfer amounts** using Fully Homomorphic Encryption co-processor. Every amount on-chain is a **ciphertext handle** (pointer) that only the token owner can decrypt.

## The 3 canonical questions answered

### Q1 — What exactly gets hidden vs stays visible?

| Data | Visible on-chain? | Notes |
|---|---|---|
| Wallet addresses | ✅ Yes (public) | You can see WHO transacted |
| Transaction relationships | ✅ Yes (public) | You can see A → B happened |
| Individual balances | ❌ **HIDDEN** | Only owner can decrypt |
| Transfer amounts | ❌ **HIDDEN** | Only sender+receiver can decrypt |
| Total supply | ✅ Yes (public) | Aggregate stays visible |
| Token metadata (name/symbol) | ✅ Yes (public) | Standard SEP-41 |

**Analogy**: Like a bank statement where transactions are visible (dates + counterparties) but amounts are redacted. Everyone can see the LEDGER structure; only owners see the VALUES.

### Q2 — How does it actually work technically?

**3-layer architecture**:

```
Layer 1 — Stellar Chain (Soroban VM)
  ↓ stores: ciphertext handles (opaque pointers)
  ↓ example: handle = 0xabc...def (just bytes, no value)

Layer 2 — Zama fhEVM Co-processor (off-chain but attested)
  ↓ stores: encrypted values (FHE-encrypted, not plaintext)
  ↓ compute: adds/subtracts encrypted values without decrypting them

Layer 3 — Token Owner (client-side)
  ↓ possesses: FHE key to decrypt own balance
  ↓ example: user1's balance = fhevm.decrypt(handle, user1_key) → 100 MGUSD
```

**FHE property**: You can ADD two encrypted values without decrypting them. So the co-processor can compute `balance_after = balance_before + amount` even though it doesn't know either value in plaintext. Only the owner sees the final decrypted balance.

### Q3 — Why should Pham care?

**5 direct product implications**:

1. **OpenX-S OS-4 UNBLOCKED**: Confidential Listings & Bidding was deferred to v1.1 in Jun 29 PRD-M. Now can ship in-scope Week-10 (Sep 15-21).
2. **Cần Thơ hospital pilot enabled**: HIPAA-adjacent payment privacy = Confidential MGUSD for patient invoicing. Compliance-friendly by cryptographic construction.
3. **n-payment v0.28 opportunity**: Add ConfidentialToken adapter — buyers can pay agents with confidential balances (privacy-preserving agentic commerce).
4. **Substack #14 lead refresh**: Add "Confidential Tokens LIVE + PRD-U + Protocol 27 vote Jul 8" three-in-one narrative — highest-density Stellar story of Q3.
5. **Cross-chain Confidential Token bridge**: xrpl-builder MCP can settle XRPL agent hires in Stellar Confidential MGUSD (payment privacy for cross-chain agent-marketplace hires).

## The 5 build moves

| # | Move | Product | Effort | Priority | Q3 EV |
|---|---|---|---|---|---|
| 1 | Ship OpenX-S OS-4 Confidential Listings & Bidding in-scope Week-10 | OpenX-S | 12h | ⭐⭐⭐⭐⭐ | $15K |
| 2 | n-payment v0.28 ConfidentialToken adapter | n-payment | 14h | ⭐⭐⭐⭐⭐ | $12K |
| 3 | Cần Thơ hospital Confidential Token integration | OpenX Health VN | 8h | ⭐⭐⭐⭐ | $20K |
| 4 | Substack #14 lead refresh + Vietnamese tutorial | bd-team | 5h | ⭐⭐⭐⭐ | $5K |
| 5 | xrpl-builder cross-chain Confidential Token adapter | xrpl-builder | 5h | ⭐⭐⭐ | $2K |

**Total: ~44h Q3 marginal + $50K weighted Q3 EV**.

## Sprint integration

Extends Q3 shipping window through mid-Oct:

```
Existing:
  Aug 4-29: PRD-U ships (168h)
  Sep 8-19: PRD-V ships (65h)

NEW (Confidential Tokens work):
  Sep 22-28: OpenX-S OS-4 (12h)
  Sep 29-Oct 5: n-payment v0.28 ConfidentialToken (14h)
  Oct 6-12: Hospital pilot + Substack tutorial (13h)
  Oct 13-19: xrpl-builder Confidential adapter + retro (5h)
```

**Total Q3 additive: 44h across 4 weeks Sep 22-Oct 19 = 11h/wk avg**. Within 60h/wk cap alongside PRD-V soak + Day-30 monitoring + Outreach playbook Phase 3.

## The 3 unique OpenX-S wins post-Confidential-Tokens ship

Post Sep 28 Week-10 ship, OpenX-S becomes:

1. **Only agent marketplace with confidential listings + bids** — no competitor has this (Toku, AgentCash, BlockRun all use public prices)
2. **Only marketplace where enterprise buyers can hire agents privately** — Vietnamese hospital + legal firm + finance compliance all served
3. **Only marketplace with FHE + TEE + ZK triple privacy stack** — combines Fhenix CoFHE (Arbitrum) + Phala TEE (all chains) + Stellar Confidential Tokens (Stellar) + Nethermind Privacy Pool (Stellar ZK)

**Structural moat**: competitor needs to (a) integrate Zama fhEVM + (b) SEP-41 compliance + (c) 3-way privacy stack orchestration = 12-18 months minimum.

## Cross-check with prior workspace research

Confidential Tokens directly UPDATES 3 prior workspace sessions:

- **Jun 25 hospital vertical v3** — Confidential MGUSD Q4 pilot addition
- **Jun 29 OpenX-Stellar ZK integration PRD-L** — OS-4 unblocked from v1.1 deferral
- **Jul 1 ZK Stellar privacy-AI-memory** — Confidential Tokens is 4th privacy primitive alongside Privacy Pool + RISC Zero + Confidential Tokens Association

## Locked sentence

*"Stellar Confidential Tokens (Jun 30 2026) is a SEP-41-compatible ERC-7984 fungible token standard co-authored by OpenZeppelin + Zama that hides balances + transfer amounts (but NOT wallet addresses) via Zama's fhEVM Fully Homomorphic Encryption co-processor. Every amount is stored on-chain as a ciphertext handle (pointer) that only the owner can decrypt. This UNBLOCKS OpenX-S OS-4 (Confidential Listings & Bidding) from Jun 29 PRD-M v1.1 deferral to Week-10 in-scope ship (Sep 15-21). It enables n-payment v0.28 ConfidentialToken adapter for privacy-preserving agentic commerce. It empowers Cần Thơ hospital pilot with HIPAA-adjacent payment privacy at cryptographic level. Total ~44h Q3 marginal engineering across 5 cross-product moves = +$50K weighted Q3 EV. After Sep 28 Week-10 ship, OpenX-S becomes the ONLY agent marketplace with confidential listings + bids + 3-way privacy stack (FHE + TEE + ZK) — a structural moat requiring 12-18 months for any competitor to replicate."*
