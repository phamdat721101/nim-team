# 02 — Fhenix Deep Dive: CoFHE, Ecosystem, Buildathon

> Source: fhenix.io, cofhe-docs.fhenix.zone, github.com/FhenixProtocol, app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W, x.com/fhenix, x.com/laurenmxv, luma.com/fhenix-buildathon, htx.com news Feb–Mar 2026.
> Session: [`README.md`](./README.md)

## TL;DR

- **Fhenix is no longer the "first FHE-powered L2."** It pivoted to **Confidentiality-as-a-Service** via the **CoFHE coprocessor** — and the bet paid: CoFHE is now **live on Ethereum mainnet + Arbitrum mainnet + Base testnet**.
- **$22M+ raised**: $15M Series A led by Hack VC, $7M seed led by Multicoin + Collider, plus strategic from **Tandem (Offchain Labs / Arbitrum venture arm)**. Arbitrum is intentionally Fhenix's home L2.
- **Performance:** ~5,000× throughput improvement on Base; up to 50× faster decryption than competing FHE stacks (per Founder Guy Zyskind, HTX Feb 2026).
- **Repos are alive *today* (May 29, 2026)**: `cofhesdk` updated literally today; `cofhe-contracts` yesterday; `fhenix-toolkit` (Claude Code plugin!) on May 26. This is not vaporware.
- **`@cofhe/sdk` replaces `cofhejs`.** Browser entrypoint uses IndexedDB + TFHE WASM + Web Workers. Lifecycle is `createCofheConfig → createCofheClient → client.connect`. Hardhat + Foundry plugins ship with mock contracts so dev loops don't hit the coprocessor.
- **The Buildathon ($50K grant pool)** is a *milestone-based* AKINDO program — 10-day build cycles + 4-day evaluations, *not* a weekend hackathon. **Privacy-preserving AI is one of six named tracks.** That track is OpenX's bullseye.
- **DevRel is Lauren Dutton (`@laurenmxv`)** — a single human gatekeeper. A 30-min Calendly is published on the homepage. Direct relationship is achievable.

## 1. The pivot — what Fhenix is in 2026

Fhenix's FAQ says it cleanly: *"Originally launched as the first FHE-powered Layer 2 blockchain, Fhenix has evolved into a confidential DeFi infrastructure company with core products including CoFHE."*

That sentence is the entire pivot. The new shape:

- **Not a chain** — a coprocessor that any EVM-compatible chain can plug in.
- **Not a token-first thesis** — an infrastructure thesis (Hack VC + Tandem investment shape).
- **Solidity-native** — `import { FHE } from "@fhenixprotocol/fhe-library";` and you can compute on encrypted data with one line.
- **Composable** — Uniswap v4 hook templates exist (`marronjo/fhe-hook-template`); Redact (encrypted ERC-20) is live; shielded stablecoin is in PoC.

The strategic implication is that **Fhenix is courting application builders, not chain operators.** The Buildathon, the SDK, the Hardhat/Foundry plugins, the Claude Code plugin (`fhenix-toolkit`), and the active blog/manifesto all point at one persona: a builder shipping on Arbitrum or Base who needs privacy added to an existing dApp. That is exactly OpenX's profile.

## 2. CoFHE architecture — what it actually does

```
┌────────────── Solidity contract on Arbitrum / Ethereum / Base ──────────────┐
│  import { FHE, euint128 } from "@fhenixprotocol/fhe-library";                │
│                                                                              │
│  function deposit(InEuint128 calldata enc) external {                        │
│      euint128 amount = FHE.asEuint128(enc);                                  │
│      balances[msg.sender] = FHE.add(balances[msg.sender], amount);           │
│      FHE.allowThis(balances[msg.sender]);                                    │
│      FHE.allow(balances[msg.sender], msg.sender);                            │
│  }                                                                           │
└────────────────────────────────┬─────────────────────────────────────────────┘
                                 │ emits FHE op event
                                 ▼
              ┌──────────────────────────────────────────┐
              │  CoFHE Coprocessor (off-chain)            │
              │  • watches events                          │
              │  • performs FHE add/mul/select on ciphertext│
              │  • returns proof + ciphertext handle       │
              └──────────────────────────────────────────┘
                                 │
                                 ▼
              ┌──────────────────────────────────────────┐
              │  Threshold Decryption Network            │
              │  • EigenLayer-secured optimistic rollup  │
              │  • economic staking                       │
              │  • only authorized parties get plaintext │
              └──────────────────────────────────────────┘
```

Three things make this design distinctive vs Zama's fhEVM:

1. **Coprocessor, not a new VM.** Standard Solidity stays. No new opcodes. No re-deploying contracts onto a separate chain. **Privacy becomes a one-line `import`** — explicitly Fhenix's marketing claim, and largely true in practice.
2. **EigenLayer + optimistic rollup for the threshold network.** This means decryption authority is economically secured, not socially trusted. Slashing is real if the network misbehaves.
3. **Performance via off-chain compute + on-chain proofs.** The coprocessor runs FHE off-chain (where it's expensive but possible), and the chain only verifies. This is why the 5,000× throughput claim is plausible — most chains were never going to run FHE on-chain anyway.

For OpenX, this matters because the BrainKeyVaultV2 contract already uses this pattern: store a `euint128` symmetric-key half on-chain, gate decryption with `FHE.allow(handle, agent)` so only an authorized agent's wallet can request the threshold network to decrypt.

## 3. `@cofhe/sdk` — the new client SDK (replaces cofhejs)

From `cofhe-docs.fhenix.zone/client-sdk/introduction/overview` (read May 29, 2026):

**Entrypoints:**

| Entrypoint | Purpose |
|---|---|
| `@cofhe/sdk` | Core types: `Encryptable`, `FheTypes`, `EncryptStep`, `CofheError` |
| `@cofhe/sdk/web` | Browser config + client (IndexedDB storage, TFHE WASM, Web Workers) |
| `@cofhe/sdk/node` | Node.js config + client (filesystem storage, `node-tfhe`) |
| `@cofhe/sdk/permits` | EIP-712 permit creation, validation, storage |
| `@cofhe/sdk/adapters` | `Ethers5Adapter`, `Ethers6Adapter`, `WagmiAdapter`, `HardhatSignerAdapter` |
| `@cofhe/sdk/chains` | Built-in chain definitions + `getChainById` / `getChainByName` |

**Lifecycle (memorize this — it's everywhere in CoFHE app code):**

```ts
import { createCofheConfig, createCofheClient } from '@cofhe/sdk/web';
import { Encryptable, FheTypes }              from '@cofhe/sdk';
import { chains }                              from '@cofhe/sdk/chains';

// 1. config → 2. client → 3. connect
const config = createCofheConfig({ supportedChains: [chains.arbitrumSepolia] });
const client = createCofheClient(config);
await client.connect(publicClient, walletClient);

// Encrypt a uint64 input and call a contract
const [encrypted] = await client
  .encryptInputs([Encryptable.uint64(100n)])
  .execute();
await contract.deposit(encrypted);

// Read encrypted state via a permit
await client.permits.getOrCreateSelfPermit();
const ctHash  = await contract.getBalance();
const balance = await client.decryptForView(ctHash, FheTypes.Uint64).execute();
```

**Two decrypt modes:**

- **`decryptForView(handle, type)`** — local plaintext for UI; the threshold network signs a value the *client* can read. Not published on-chain.
- **`decryptForTx(handle, type)`** — returns plaintext + threshold-network signature; the contract itself can verify and act on the value (e.g., release funds when an encrypted vote tally reveals the winner).

**Permits are EIP-712 signed delegations** of decryption authority (what BrainKeyVaultV2 uses). `getOrCreateSelfPermit()` creates a self-signed one; `getOrCreateAccessPermit(otherAddress)` lets one wallet authorize another (this is exactly what an agent needs from a brain owner).

## 4. Mock contracts — local-first dev loop

Both Hardhat and Foundry plugins ship **mock CoFHE contracts** so the dev loop doesn't hit the real coprocessor. This is critical for:

- CI tests (no testnet RPC dependency)
- Hackathon-speed iteration
- Anyone trying to onboard

For OpenX, this means the contract test suite (`packages/contracts/test/*.test.ts`) can be re-pointed at the new CoFHE Hardhat mocks and run locally without flakiness.

## 5. Active GitHub repos (status as of 2026-05-29)

Pinned + recently updated under `github.com/FhenixProtocol/`:

| Repo | Language | Last activity | Use |
|---|---|---|---|
| **`cofhesdk`** | TypeScript | **May 29, 2026 (today)** | The new SDK monorepo (`@cofhe/sdk`) |
| **`cofhe-contracts`** | Solidity, MIT | May 28, 2026 | The on-chain `FHE.sol` library and core contracts |
| **`fhenix-toolkit`** | Claude Code plugin | May 26, 2026 | **Anthropic Claude Code plugin** for FHE.sol + `@cofhe/sdk` builds |
| **`fhenix-confidential-contracts`** | Solidity, MIT | May 26, 2026 | Application-level patterns on top of CoFHE |
| **`actions`** | Dockerfile | May 18, 2026 | Reusable GitHub Actions for FHE workflows |
| **`fhenix-developer-docs`** | MDX, MIT | May 18, 2026 | Source for `cofhe-docs.fhenix.zone` |
| **`redact`** | TypeScript, MIT | Apr 28, 2026 | Encrypted ERC-20 wrapper — *live demo at test.redact.money* |
| **`cofhe-foundry-starter`** | Solidity | Apr 27, 2026 | Foundry quick-start template |
| **`cofhe-hardhat-starter`** | TypeScript | Apr 27, 2026 | Hardhat quick-start template |
| **`poc-shielded-stablecoin`** | TypeScript | Apr 27, 2026 | Native shielded stablecoin via the ERC-20 shield extension |

**Inferences for OpenX:**

- The presence of `fhenix-toolkit` as a Claude Code plugin is a powerful signal: Fhenix wants Claude/AI-coded apps. **An AI-memory product that uses Claude Code itself to ship is on-narrative.**
- `cofhesdk` updated *today* means the migration path off `cofhejs` (which OpenX still uses, per `node_modules`) is fresh and well-supported.
- Mock contracts + starters mean a hackathon team can be building real privacy-preserving apps within hours.

## 6. Ecosystem partners — who's already shipping on CoFHE

From `fhenix.io/ecosystem`:

| Partner | Domain | Relevance to OpenX |
|---|---|---|
| **Redact** | Encrypted ERC-20 wrapping; live at `test.redact.money` | Reference impl for "encrypt any token" — useful pattern for OpenX revenue tokens |
| **Coffhee** | Encrypted trading | Sister app — could be a buyer of OpenX's encrypted-knowledge brains for trading agents |
| **Silhouette** | Shielded trading exchange | Same — natural agent buyer |
| **Felend** | DeFi lending with confidential balances | Natural agent buyer (private loan-book intelligence) |
| **Optalysys** | FHE hardware acceleration | Future performance tier |
| **EigenLayer** | Threshold-network economic security | Already in OpenX's trust path through Fhenix |
| **Celestia** | Data availability | Optional storage tier (not OpenX-blocking) |
| **Shielded Stablecoin (PoC)** | Native shielded USD | Future payment rail; complements x402 USDC |

Backers worth name-dropping in any pitch:

> Multicoin Capital · Hack VC · Collider · Bankless · HashKey Capital · GSR · Stake Capital · DAO5 · **Tandem (Offchain Labs / Arbitrum)** · Node Capital · Amber · SoraVC · Primitive

## 7. The Buildathon — $50K grants, 10-day cycles, 6 tracks

**URL:** https://app.akindo.io/wave-hacks/Nm2qjzEBgCqJD90W/
**Workshop:** [Luma](https://luma.com/fhenix-buildathon) — **Lauren Dutton (DevRel) hosts**
**Grant pool:** $50,000

**Format (critical to internalize):**

> "This is not a weekend hackathon. It's a continuous Buildathon designed to help you launch real protocols."
>
> - 10-day build cycles
> - 4-day evaluation periods
> - milestone-based grant funding
> - submissions through AKINDO

This is **not "ship a hackathon repo and disappear."** It's **"keep shipping in 10-day waves and we'll keep funding you."** That format rewards a real product — exactly OpenX's shape.

**Six tracks:**

1. Confidential DeFi
2. Private payments
3. Sealed-bid auctions
4. Institutional trading infrastructure
5. **Privacy-preserving AI** ← OpenX's bullseye
6. Hidden-state gaming

**Privacy-preserving AI** is given equal billing with Confidential DeFi. The named target audience for this track on Luma:

> "AI developers working with sensitive datasets" — a one-line description of OpenX's seller persona.

**Judges' implicit rubric** (inferred from the workshop agenda):

- Practical foundation in CoFHE developer stack (Solidity encrypted types, `@cofhe/sdk`, React hooks, Hardhat mocks).
- Application design that maps to one of the six categories.
- Real progress over time (milestone-based).
- Networking + ecosystem fit.

**AKINDO context** (from Luma): 50k+ builders, 25+ VC partners, has run programs for **Aleo, 0G, Polygon, Filecoin, Linera, Animoca**. AKINDO is itself a credible distribution layer.

## 8. The DevRel relationship — a single, accessible human

**Lauren Dutton — `@laurenmxv` on X / `laurendutton` on LinkedIn — DevRel at Fhenix.**

The Fhenix homepage features a **direct Calendly**: `calendly.com/lauren-fhenix/30min` ("Meet with our DevRel"). This is unusual — most protocol DevRels are gatekept through Discord or grant forms. Fhenix is publicly inviting builders into a 30-min slot.

**Implication:** A direct Lauren intro is achievable in days, not months. Bring a working `@cofhe/sdk` integration + a clear "privacy-preserving AI" story; ask for ecosystem-page placement, mainnet access, intro to Hack VC's portfolio, judge-pool inclusion for the Buildathon, or Twitter co-marketing. **All of these are within Lauren's authority and all are in Fhenix's interest if the product is on-narrative.**

## 9. Six application categories — what would impress Fhenix

Cross-reference Fhenix's six named application categories against OpenX's existing surface:

| Fhenix category | OpenX coverage today | What needs to surface |
|---|---|---|
| Confidential DeFi | indirect — not OpenX's core | Position OpenX brains as "DeFi-strategy brains for trading agents" via partnership with Coffhee/Silhouette |
| Private payments | partial — n-payment privacy mode (FHERC20 + ContextSeal + metadata filter) | Promote `@n-payment` privacy mode as a standalone Fhenix-ecosystem deliverable |
| Sealed-bid auctions | no | Out of scope — defer |
| Institutional trading | possible — encrypted research desks | Pitch OpenX brains as compliance-friendly knowledge stores for regulated trading desks |
| **Privacy-preserving AI** | **directly OpenX's product** — this *is* the brain | Lead with this; the upgrade plan in `04-` doubles down |
| Hidden-state gaming | no | Out of scope |

OpenX has a *primary* fit (Privacy-preserving AI) plus *secondary* fits (Confidential DeFi via partner brains, Private payments via n-payment privacy mode). That's a strong multi-category narrative — Fhenix's ecosystem page wants stories like this.

## Take-aways

- **Fhenix is not a sleepy testnet — it's a well-funded, mainnet-live coprocessor with a Buildathon, an active SDK, a Claude Code plugin, and a public DevRel calendar.** OpenX is already in this ecosystem; the work is to *claim* the slot, not to reach it.
- **`@cofhe/sdk` is the new client primitive** — the migration off `cofhejs` is required-soon work. Plan for it. The lifecycle (`config → client → connect → encryptInputs / decryptForView / decryptForTx`) is what every CoFHE app will look like.
- **The Buildathon's milestone format rewards exactly the project shape OpenX has** — a real, progressing product, not a weekend hack. The Privacy-preserving AI track is a bullseye fit.
- **Lauren Dutton is reachable in 30 minutes via the public Calendly.** The DevRel relationship can be opened the same week as the @cofhe/sdk migration is shipped.
- **Six application categories give OpenX a primary + two secondary narratives** to pitch into the ecosystem page, which compounds visibility well beyond a single hackathon submission.
