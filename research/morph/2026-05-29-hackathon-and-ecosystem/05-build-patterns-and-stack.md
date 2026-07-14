# Building on Morph — Stack, Patterns, and Reference Architecture

A practical engineering brief for any team about to build on Morph. Pulls together what the docs, monorepo, and partner stack imply about the right way to architect a Morph-native product.

## TL;DR

- Morph is **EVM-equivalent**. Solidity contracts, viem/ethers/web3.py clients, MetaMask/Bitget Wallet — all work.
- The settlement layer is **Hoodi (testnet)** today, mainnet for production. Bridge from L1 Hoodi → Morph Hoodi.
- Use **USDC + BGB** as your dual unit of account. USDC for stability, BGB for ecosystem alignment.
- Use **Morph Rails** (`morph-rails-hoodi.morph.network`) for x402-style HMAC-authenticated paid endpoints — Morph's analog of Coinbase's CDP x402 facilitator.
- The reference architecture for any consumer payment app is: **Web2 auth → Soroban-equivalent EVM contracts → USDC settlement → Morph partner for fiat off-ramp.**

## The Morph technical stack

### L1 anchor
- **Hoodi** Ethereum testnet (for hackathon).
- L1 Mainnet for production deployments.

### L2 execution
- EVM-equivalent chain.
- Two execution clients:
  - `morph/go-ethereum` (geth fork) — production-ready.
  - `morph-reth` (Rust) — in development, ships next.

### Consensus / sequencer
- Tendermint-based decentralized sequencer.
- Confirmed by the morph-l2/tendermint fork.
- Sequencer rotation among participating nodes.

### Proving system
- **Responsive Validity Proof (RVP)** — optimistic by default, ZK-prove-on-challenge.
- Prover crate in Rust (`prover/` in monorepo).

### Network parameters
| Param | Value |
|---|---|
| Average tx cost | $0.003 |
| Block time | 0.3 seconds |
| Throughput | 3,000+ TPS |
| EVM equivalence | Full |
| Native gas token | BGB |
| Default settlement asset | USDC (and other stablecoins) |

### Network IDs (from Kinetic's `MORPH-DEPLOY.md`)
- **Morph chain ID:** `eip155:2910` for testnet (Hoodi-anchored)
- Verify in `chain.id` before submitting transactions.

## Morph SDK and developer surfaces

### Primary
- **Morph SDK** — `docs.morph.network/docs/build-on-morph/sdk/globals/`. JavaScript/TypeScript client.
- **Morph Rails** — `https://morph-rails-hoodi.morph.network/x402` — HMAC-authenticated paid-endpoint platform. The Morph analog of x402.
- **Skill Hub manifest** — `/.well-known/morph-skill.json` on a builder's domain advertises x402 endpoints to agent discovery layers.

### Public infrastructure
- **Testnet faucet** (Morph Rails Hoodi) — `morph-rails-hoodi.morph.network/faucet`
- **Hoodi ETH faucet** (QuickNode) — `faucet.quicknode.com/ethereum/hoodi`
- **Hoodi → Morph bridge** — `bridge-hoodi.morph.network`
- **Block explorer** — Morph Hoodi explorer (linked from morph.network)
- **Token list infra** — `morph-l2/morph-list` (Go service)

## The reference architecture for a Morph payment product

Distilled from the partner stack + Kinetic's already-shipped Morph integration:

```
┌──────────────────────────────────────────────────────────────────────┐
│                         User device (mobile-first)                   │
│                                                                      │
│  Web2-style auth → Passkey / Email / Google / Bitget Wallet         │
│                              │                                       │
└──────────────────────────────┼───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                         Frontend (React + viem/wagmi)                │
│                                                                      │
│  Morph chainID injected. USDC + BGB balances visible.               │
│  No seed phrases ever. Smart wallet under the hood.                 │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                  Morph L2 Smart Contracts (Solidity)                 │
│                                                                      │
│   Payment / Escrow / Settlement / NFT / Receipts                     │
│   USDC token + BGB token + custom dApp logic                         │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Morph Rails (HMAC + x402)                      │
│                                                                      │
│   Backend issues paid endpoints. Receives 402, settles on-chain,     │
│   returns x-morph-reference-key for receipts.                        │
└──────────────────────────────┬───────────────────────────────────────┘
                               │
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      Morph Foundation Partners                       │
│                                                                      │
│   Fiat off-ramp: OSL Pay, Alchemy Pay                                │
│   Merchant accept: Paydify, Aeon                                     │
│   Wallet UX: Bitget Wallet                                           │
└──────────────────────────────────────────────────────────────────────┘
```

## Reference patterns

### Pattern 1 — x402 endpoint on Morph Rails (the Kinetic recipe)

This is the pattern Kinetic already implements for its `/morph-api/*` agent surface.

```python
# Backend env (FastAPI, Python — works the same in Node/TS)
MORPH_X402_ENABLED=true
MORPH_FACILITATOR_URL=https://morph-rails-hoodi.morph.network/x402
MORPH_NETWORK=eip155:2910
MORPH_RECEIVER_ADDRESS=0x...
MORPH_ASSET_ADDRESS=0xEcF966Cc754BC411E1F1106fbb4e343b835E85E4  # HoodiTestToken
MORPH_ACCESS_KEY=morph_ak_...
MORPH_ACCESS_SECRET=morph_sk_...
MORPH_PUBLIC_BASE_URL=https://your-domain.com/morph-api
```

Flow:
1. Caller hits a paid endpoint.
2. Backend returns 402 with payment options (HMAC-signed Morph Rails challenge).
3. Caller signs the payment header and re-submits.
4. Backend verifies via Morph Rails facilitator, settles on-chain.
5. Backend returns response + `x-morph-reference-key` header.
6. Caller can later reconcile the reference key against an on-chain tx hash.

**Why it's the right pattern:** Morph Rails handles the cryptographic settlement primitive. You only write business logic. Same shape as x402 but Morph-native.

### Pattern 2 — Skill Hub manifest for agent discoverability

Drop a `/.well-known/morph-skill.json` on your domain advertising your x402 endpoints. Morph's agent-discovery layer (and downstream consumers like agent.market clones) auto-index it.

Minimal manifest:

```json
{
  "skills": [
    {
      "name": "Crypto Trading Signals",
      "description": "AI-curated APE/FADE/HOLD verdicts",
      "endpoint": "https://your-domain.com/morph-api/api/v2/agent/decisions",
      "method": "GET",
      "price_usd": "0.001",
      "network": "eip155:2910"
    }
  ]
}
```

This is your **discoverability layer**. Without it, agents won't find you.

### Pattern 3 — Dual-asset checkout (USDC + BGB)

For consumer payment apps, the homepage example uses both stablecoins and BGB. Mirror that:

```typescript
// Quote screen
const quote = await getQuote({
  amount: 10,                  // user-entered USD
  payAsset: 'USDC' | 'BGB',    // dropdown
  receiveAsset: 'PHP' | 'USDT' // depends on partner
})
// Show fee in user's chosen unit
```

Why: rubric Criterion 4 (Innovation) gives credit for ecosystem alignment. Dual-asset = alignment.

### Pattern 4 — Sanctions check before high-value transfers

Kinetic's `x402_settler.py` already implements this against an `ICosmos.is_blocked_address` precompile (1h LRU cache, fail-open). On Morph, the same pattern works against any sanctions oracle. Morph's regulated-partner posture (OSL Pay) implies this is the expected hygiene.

```python
async def is_buyer_blocked(buyer: str) -> bool:
    cache = sanctions_cache.get(buyer.lower())
    if cache and cache.expires_at > now():
        return cache.is_blocked
    blocked = await query_sanctions_oracle(buyer)
    sanctions_cache[buyer.lower()] = (blocked, now() + 1h)
    return blocked
```

Without it: a regulated review at the accelerator stage will flag this as a gap.

### Pattern 5 — Idempotent settlement state machine

Kinetic's `x402_settler.py` again is the reference: every paid request gets a `payload_hash = SHA256(x-payment header bytes)` row in `x402_settlements`. Status transitions: `pending → settled | failed`. Reconcile loop retries pending after grace period. Survives crashes.

Apply the same to Morph Rails. Without it, network blips eat user money.

## What to build *and* what to skip

### Build (signal-positive)
- Morph mainnet contracts (or explicit Hoodi acknowledgment).
- USDC + BGB dual-asset support.
- Morph Rails HMAC integration.
- Skill Hub manifest.
- Web2 auth (passkey/email).
- Sanctions check.
- Idempotent settlement.
- Architecture diagram.
- Verified tx hash in demo.

### Skip (signal-neutral or negative)
- A new L2 of your own.
- A new consensus layer.
- An ICO / token launch (off-thesis for a payments hackathon).
- A novel zero-knowledge primitive (Morph already has RVP).
- A multi-chain bridge (Morph wants you on Morph).

## A 1-line architecture description that lands

> "USDC settlement on Morph Rails, BGB for utility, passkey auth, OSL Pay off-ramp, x402 for agent payments, Skill Hub for discovery, sanctions+idempotent settle for ops hygiene."

Use this as the literal description in the 200-word write-up. It hits every alignment lever in one sentence.

## Risk patterns to avoid

| Risk | Why it bites |
|---|---|
| Building primarily on a different chain | Judges will down-score — this is a Morph hackathon. |
| Using a custom token instead of USDC | Adds friction at the off-ramp partner step. |
| Relying on a centralized backend with no on-chain footprint | Fails "Real-World Use Case" because nothing is verifiable. |
| No fallback if Morph Rails is unreachable | Demo fails live, demo score tanks. |
| Building an unrelated demo and slapping "on Morph" on it | Rubric Criterion 1 will catch you. |

## Closing — the one-screen developer brief

```
Stack:        Solidity 0.8.x + Foundry, Python/Node backend, React + viem
Network:      Morph testnet (eip155:2910), Hoodi-anchored
Tokens:       USDC primary, BGB secondary
Auth:         Passkey / email / Google / Bitget Wallet
Settlement:   Morph Rails (HMAC) for paid endpoints, on-chain receipts
Off-ramp:     OSL Pay or Alchemy Pay (partner stack)
Discovery:    /.well-known/morph-skill.json (Skill Hub manifest)
Hygiene:      Sanctions check + idempotent settlement + retry queue
Demo:         Live URL on Morph testnet, public repo, 2-min video
```

Print, pin, build.
