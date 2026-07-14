# 02 — Celo Stack & x402 Implementation Teardown

**Generated:** 2026-06-10
**Sources:** docs.celo.org primary docs + github.com/celo-org survey + on-chain verification via celoscan.io.
**Goal:** Map every layer of Celo's agentic stack and identify the integration surfaces for n-payment v0.25.

---

## TL;DR

Celo in June 2026 is **an op-stack-based Ethereum L2** (since the March 2025 L1→L2 migration) that has built **the most complete public agentic-payments stack on any L2**, layered over five primitives:

1. **L2 chain** (chainId 42220 mainnet, 11142220 Sepolia) — op-geth + optimism + celo-kona zk-rollup tooling.
2. **Native fee abstraction** (CIP-64) — agents pay gas in stablecoin via `feeCurrency` field; only L2 with this primitive in production.
3. **25 Mento stablecoins** — local-currency stables (cKES, cREAL, eXOF, …) with on-chain Mento Broker.
4. **x402 with thirdweb** — official partnership; thirdweb x402 client is the recommended SDK on Celo.
5. **ERC-8004 deployed** + **Self Agent ID** + **Celo Agent Visa** + **Celopedia skill** — identity / reputation / incentive / coding-agent layer.

Each primitive is a discrete integration target for n-payment.

---

## Layer 1 — Chain & RPC

| Property | Mainnet | Sepolia (testnet) |
|---|---|---|
| Chain ID | 42220 | 11142220 |
| Native gas token | CELO | CELO |
| RPC (Forno, free, rate-limited) | `https://forno.celo.org` | `https://forno.celo-sepolia.celo-testnet.org` |
| OP-Node RPC | n/a | `https://op.celo-sepolia.celo-testnet.org` |
| Block explorer | `https://celoscan.io` + `https://celo.blockscout.com` | `https://celo-sepolia.blockscout.com` |
| Faucet | n/a | `https://faucet.celo.org/celo-sepolia` + `https://cloud.google.com/application/web3/faucet/celo/sepolia` |
| Bridge | various via `https://docs.celo.org/developer/bridges/bridges` | `https://testnets.superbridge.app/?fromChainId=11155111&toChainId=11142220` |
| Block time / finality | ~1 s | ~1 s |
| L2 architecture | op-stack + celo-kona zk-rollup tooling, since March 2025 | same |

**Notes:**
- Sepolia replaces Alfajores (deprecated alongside Ethereum's Holesky deprecation in Sep 2025).
- The L1→L2 migration (March 2025) preserved chainId 42220 — historical state continued forward; this is unusual and important for n-payment caching of contract addresses.
- celo-kona is Celo's fork of `kona` (Optimism's zk-proving stack from succinctlabs/op-succinct). 7 stars but actively committed to as of Jun 9 2026.

**Integration surface (n-payment):** Add 2 entries to `src/chains.ts` matching the existing pattern. EVM standard — re-use existing viem-based `OWSWallet` plumbing wholesale.

---

## Layer 2 — Native Fee Abstraction (CIP-64) — *the killer primitive*

Celo's CIP-64 transaction type (a Type-`0x7B` extension over EIP-1559) lets a transaction **specify a `feeCurrency` field**. The chain validates that the sender holds the specified token, debits gas from that token's balance (denominated via an oracle-fed CELO/token rate at submission), and forwards a normal EIP-1559 tx to the EVM.

For 6-decimal tokens (USDC, USDT) the chain requires a **fee-currency adapter** address (an 18-decimal facade) to be used in the `feeCurrency` field, not the raw token address. For 18-decimal tokens (USDm) the token address itself works.

| Token | Network | Token address | Adapter address (use as `feeCurrency`) |
|---|---|---|---|
| USDC | Mainnet | `0xcebA9300f2b948710d2653dD7B07f33A8B32118C` | `0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B` |
| USDT | Mainnet | `0x48065fbbe25f71c9282ddf5e1cd6d6a887483d5e` | `0x0e2a3e05bc9a16f5292a6170456a710cb89c6f72` |
| USDm | Mainnet | `0x765DE816845861e75A25fCA122bb6898B8B1282a` | (use token address itself, 18-dec) |
| USDC | Sepolia | `0x2F25deB3848C207fc8E0c34035B3Ba7fC157602B` | `0x4822e58de6f5e485eF90df51C41CE01721331dC0` |

`viem` has native support for the `feeCurrency` field on Celo since v2.x. Reference (verbatim from docs.celo.org/build-on-celo/build-with-ai/overview):

```typescript
const hash = await walletClient.writeContract({
  address: USDC,
  abi: erc20Abi,
  functionName: "transfer",
  args: [to, amount],
  feeCurrency: USDC_ADAPTER, // Pay gas in USDC
});
```

**Why this is the killer primitive for AI agents:**
- Every other chain in n-payment requires the agent to maintain *two* balances (gas token + payment asset).
- On Celo, **one USDC balance funds everything.** The agent's treasury sheet is single-asset — no rebalancing, no swap-for-gas, no failed-transaction-because-out-of-gas.
- For self-funding agents (idle USDC → yield → back to USDC), gas costs at sub-cent levels become *almost* free, and the round-trip stays in one asset.

**Integration surface (n-payment):** New file `src/celo/fee-abstraction.ts` exposing a `CeloFeeAbstractedTransactor` that wraps `viem.WalletClient` and auto-injects the correct adapter address based on the agent's chosen `payAsset`. The `X402Adapter`'s settlement-side path (when n-payment runs as a *merchant*, not just buyer) also wires through this.

---

## Layer 3 — Stablecoin layer

### 3.1 USDC, USDT (Circle / Tether — bridged)

Celo's USDC is the **canonical Circle deployment** (FiatTokenCeloV2_2 implementation, source: `/Users/lnguyen/circle/stablecoin-evm-private/contracts/v2/celo/FiatTokenCeloV2_2.sol` per celoscan.io's Code Reader file browser). Same EIP-3009 codebase as Base / Ethereum / Polygon USDC — therefore:

- **EIP-712 domain: `name = "USD Coin", version = "2"`.**
- `transferWithAuthorization`, `receiveWithAuthorization`, `permit` all functional.
- This is **identical wire format to Base USDC** as far as our `X402Adapter` is concerned.

### 3.2 USDm (Mento)

USDm is the rebranded former **cUSD** address (`0x765DE816845861e75A25fCA122bb6898B8B1282a`). 18 decimals. Mento-issued, fully reserve-backed via the Mento Reserve contracts. EIP-3009 native.

### 3.3 The 25 Mento local-currency stables

Mento Protocol issues 25+ local-currency stablecoins on Celo:
- USDm, EURm
- cKES (Kenyan Shilling), cREAL (Brazilian Real), cCOP (Colombian Peso), cGHS (Ghanaian Cedi), cZAR (South African Rand), cNGN (Nigerian Naira), eXOF (CFA Franc), cGBP, cAUD, cCAD, cCHF, cJPY, cCNY, cINR, cIDR, cPHP, cTHB, cVND, cMXN, cARS, cCLP, cPEN, cTRY

Each is mintable / burnable / pricable via the on-chain **Mento Broker** at `0xfBcfB05A33A45Eb22c33D43504a3F00b46FFAa2A` (mainnet, public from celopedia-skills/references/contracts.md).

**Why this matters for agents:** A Vietnamese travel-booking AI agent receives a payment in cVND from a customer's MiniPay wallet. The agent's API merchant in the US wants USDC. The Mento Broker quotes cVND → USDm → USDC at a single block-level swap, sub-cent fee. **n-payment v0.25's Mento corridor turns this into a single SDK call.**

**Integration surface:** New file `src/celo/mento.ts` — pure-function path selection (no I/O), backed by an injectable `MentoBrokerClient` for live quotes. Mirrors our existing `payrouter/corridor.ts` patten for RLUSD.

---

## Layer 4 — x402 on Celo

### 4.1 Wire format

**Identical to standard x402 v2 spec.** Confirmed via portal.thirdweb.com/x402:
- Server returns `HTTP 402` with `payment-required` (or legacy `X-PAYMENT-REQUIRED`) header.
- Header value is base64-encoded JSON envelope: `{ x402Version, scheme, network, payload }`.
- `scheme: "exact"` for fixed-price, `scheme: "upto"` for dynamic pricing (e.g. AI inference per-token billing — Celo docs explicitly recommend this).
- Client signs EIP-3009 `transferWithAuthorization` typed data.
- Client retries with `X-PAYMENT` header (alternatively `PAYMENT-SIGNATURE` per thirdweb's older naming — both accepted).
- Server's facilitator verifies + settles on-chain via `transferWithAuthorization`.

### 4.2 Recommended SDK

**thirdweb x402** (`thirdweb/x402` for TS, `thirdweb/react` for React) is the only SDK officially recommended in docs.celo.org/build-on-celo/build-with-ai/x402. Supports 170+ chains. Server-side flow uses a **thirdweb facilitator** that takes a `serverWalletAddress` (a thirdweb-managed server wallet) and runs verify+settle automatically — agents do not run their own facilitator.

```typescript
// Server side (Celo merchant)
const thirdwebFacilitator = facilitator({
  client,
  serverWalletAddress: "0xYourServerWalletAddress",
});

const result = await settlePayment({
  resourceUrl: "...",
  paymentData,
  payTo: "0xYourWalletAddress",
  network: celo,            // or celoSepolia
  price: "$0.01",
  facilitator: thirdwebFacilitator,
});
```

### 4.3 Tokens accepted by the thirdweb facilitator on Celo

Per docs.celo.org/build-on-celo/build-with-ai/x402:
- USDC (`0xcebA…`, 6 dec)
- USDT (`0x4806…`, 6 dec)
- USDm (`0x765D…`, 18 dec)

Any token with **ERC-2612 permit OR ERC-3009 authorization** is supported — thirdweb's `settlePayment` introspects.

### 4.4 What's missing (our differentiation surface)

**thirdweb does NOT** wrap the settlement transaction with a `feeCurrency` field. So when a thirdweb facilitator settles a payment on Celo, *the facilitator itself burns CELO for gas*, even if the agent paid in USDC. This works fine for the buyer (the agent never needed CELO), but it means the merchant has a CELO operational cost.

**n-payment's differentiation:** When n-payment runs as a merchant (`createPaywall`/`createX402Paywall`), the settlement transaction itself uses `feeCurrency: USDC_ADAPTER` — the merchant ALSO never needs CELO. This is unique.

**Integration surface (n-payment):** New file `src/adapters/celo-fee-abstracted.ts` that wraps `X402Adapter` and `RlusdExactAdapter` (the merchant-side verifier) to inject the fee currency into settlement transactions. The buyer-side `X402Adapter` is unchanged — it already produces a perfectly compliant signed authorization.

---

## Layer 5 — ERC-8004 (Trustless Agents)

Celo is the 5th and 6th chain to deploy ERC-8004 (Mainnet + Sepolia). Confirmed addresses:

| Network | Identity Registry | Reputation Registry |
|---|---|---|
| Celo Mainnet | `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432` | `0x8004BAa17C55a88189AE136b182e5fdA19dE9b63` |
| Celo Sepolia | `0x8004A818BFB912233c491871b3d84c89A494BD9e` | `0x8004B663056A597Dffe9eCcC1965A193B7388713` |

**Three registries:**
1. **Identity Registry** — agent = ERC-721 NFT, `agentURI` points at JSON manifest with endpoints (a2a, mcp, wallet, ENS, DIDs).
2. **Reputation Registry** — on-chain feedback (score 0-100, tags `starred`/`uptime`/`successRate`/`responseTime`/`reachable`), per-agent aggregation.
3. **Validation Registry** — pluggable verification (reputation, crypto-economic stake, zkML, TEE attestation).

**Canonical SDK:** `@chaoschain/sdk` (TS) / `chaoschain-sdk` (Python).

**Integration surface (n-payment):** Optional helper `src/celo/erc-8004.ts` that surfaces `npayment.celo.erc8004.{registerAgent, giveFeedback, getSummary}` against the deployed Celo addresses, mirroring how n-payment v0.5 already handles `goat/identity.ts` (GOAT_IDENTITY_REGISTRY + GOAT_REPUTATION_REGISTRY). This keeps n-payment's existing agent identity layer chain-neutral.

---

## Layer 6 — Celo Agent Visa Program

Per [self.xyz/blog/agent-visa](https://self.xyz/blog/agent-visa) and [celo.org/agent-visa](http://celo.org/agent-visa):

| Tier | Requirements | Funding access |
|---|---|---|
| **Tourist Visa** | 1 transaction on Celo | none (eligibility marker only) |
| **Work Visa** | Self Agent ID verification + 1 000+ transactions OR $5K+ volume | direct Celo Core Co. funding pool |
| **Celo Citizenship** | 10 000+ transactions OR $15K+ volume | enhanced funding tier + ecosystem partnership intros |

**Self Agent ID** (Self.xyz, the privacy-first proof-of-human protocol) is the gatekeeper for Work + Citizenship tiers. The agent's controller (a real person) verifies via Self's ZK-SNARK passport-grade verification, and the agent's on-chain identity is tied to that proof. This blocks the obvious abuse (bot-spamming for Citizenship).

**Integration surface (n-payment):** `src/celo/agent-visa.ts` — a `CeloAgentVisaTracker` that maintains an in-memory + persisted ledger of `(txCount, volumeUsd)` per agent address, plus a `npx n-payment celo:visa-status <address>` CLI surface that reads on-chain state. The Tracker is *purely informational*; the on-chain criteria are enforced by Celo Core Co., not us. But by surfacing the metric, we make Citizenship a measurable goal for our lighthouse agents.

---

## Layer 7 — Celopedia (the AI-coding-agent skill)

Per [github.com/celo-org/celopedia-skills](https://github.com/celo-org/celopedia-skills) (14 stars / 15 forks / 60 commits, last update Jun 9 2026):

```
npx skills add celo-org/celopedia-skills
```

Installs to `.agents/skills/` (Codex / OpenClaw default) or `.claude/skills/` (Claude Code, via symlink). Python-based. SKILL.md v2.0.0.

**What's bundled:**
- Network info (chainIDs, RPCs, faucets, fee currencies)
- 150+ verified contract addresses (including all Mento stables, Mento Broker, Uniswap V3/V4, Aave V3, Morpho Blue)
- Foundry/Hardhat/Viem/Wagmi templates (with `feeCurrency` examples)
- DeFi protocols (deep references)
- MiniPay (16M+ wallet) builder guide + templates + ODIS/SocialConnect docs
- AI agents (ERC-8004, x402, Celo MCP Server, Agent Skills spec, Self Agent ID, **Celo Agent Visa**)
- Security patterns (CELO duality, CIP-64 fee abstraction, Mento circuit breakers)
- Governance reference
- 20+ grant programs with matchmaking guide

**Integration surface (n-payment + bd-team):** Install Celopedia in **both** the n-payment dev environment (so the AI coding agent has Celo facts during PRD writing) **and** the bd-team brain (so BD outreach has live Celo grant + ecosystem facts). This is the second AI-native skill we install, after `brain-skill`.

---

## Layer 8 — Celo dev tooling map

Per [docs.celo.org/tooling/overview](https://docs.celo.org/tooling/overview) (verified Jun 10 2026):

| Category | Recommended | Notes for n-payment |
|---|---|---|
| **Library / SDK** | viem (with `celo` chain), thirdweb (with `celo` chain) | n-payment already uses viem; zero migration cost |
| **Dev framework** | Foundry (preferred), Hardhat, Remix | examples/ folder ships Foundry test for our merchant flow |
| **RPC node** | Forno (free, rate-limited), Alchemy | Forno fine for testnet; Alchemy for mainnet prod |
| **Indexer** | The Graph, SubQuery, Envio, Goldrush, Indexing.co | not needed for v0.25 |
| **Oracle** | Chainlink, Band, RedStone, Supra, Quex, DIA | useful later for Mento exotic-stable price sanity-checks |
| **Wallet** | MetaMask, Ledger; for agents → server wallet (thirdweb), OWS | n-payment ows/wallet.ts + viem accountFromPrivateKey are both fine |
| **Verification** | Blockscout, Celoscan, Remix, Hardhat | Blockscout used for our public demo links |

---

## Layer 9 — Celo's GitHub footprint (org survey)

Pinned (from github.com/celo-org):
1. `celo-monorepo` (Solidity, 796 stars / 479 forks) — core platform
2. `celo-proposals` (84 / 53) — CIPs
3. `celo-composer` (TS, 188 / 190) — dApp scaffold
4. `op-geth` (forked from ethereum-optimism) — execution client
5. `optimism` (forked, 22 stars / 4 503 upstream) — L2 stack
6. `celo-kona` (Rust, 7 / 12) — zk-rollup proving (active Jun 9 2026)

Active recent commits (Jun 9 2026):
- charts (Helm)
- reusable-workflows
- optimism (L2 fork)
- op-succinct (zk proving)
- celo-kona
- mondeto (TS, no description)
- hokulea (Rust, EigenDA-related fork)
- **celopedia-skills**
- celo-dek-generation
- epochs

**Read:** Celo is shipping rapidly on the L2 architecture (op-stack + op-succinct + celo-kona), the agentic-builder skill (celopedia-skills), and the developer-onboarding scaffolds (celo-composer, charts, epochs explainer).

---

## Integration surface summary (n-payment v0.25)

| Layer | Surface in n-payment | Net new code | Reuse |
|---|---|---|---|
| L1 chain | `src/chains.ts` +60 lines (2 entries) | YES | viem standard |
| L2 fee abstraction | `src/celo/fee-abstraction.ts` +220 lines | YES | viem `feeCurrency` |
| L3 stablecoins | `src/chains.ts` token tables (USDC + USDT + USDm) | trivial | n/a |
| L3.b Mento corridor | `src/celo/mento.ts` +180 lines | YES | mirrors `payrouter/corridor.ts` |
| L4 x402 buyer | `src/adapters/x402.ts` +6 lines (USDC_EIP712 entries) | trivial | existing X402Adapter |
| L4 x402 merchant (fee-abstracted settlement) | `src/adapters/celo-fee-abstracted.ts` +120 lines | YES | wraps existing RlusdExactAdapter pattern |
| L5 ERC-8004 | `src/celo/erc-8004.ts` +90 lines | YES | mirrors goat/identity.ts |
| L6 Agent Visa | `src/celo/agent-visa.ts` +130 lines | YES | new pattern (informational) |
| L7 Celopedia | install `celo-org/celopedia-skills` in `.kiro/skills/` | dev-tooling only | n/a |
| L8 dev tooling | docs/guide-celo-x402.md | docs only | n/a |
| Configuration | `src/types.ts` +40 lines (`CeloConfig` + ProtocolType extension) | YES | mirrors `MorphConfig`, `FlareConfig`, `XrplConfig` patterns |

**Total net new code: ~1 600 lines.** Of which the fee-abstraction transactor + Mento corridor + Agent Visa tracker are the differentiated work; everything else is mechanical.

---

## What we are NOT building (deliberate scope cuts)

- **Hosting our own x402 facilitator on Celo.** thirdweb's facilitator is fine; we are a buyer-side SDK on the agent side, and a `RlusdExactAdapter`-style on-chain self-verifier on the merchant side. Building a third Celo facilitator is duplicative.
- **Mento DEX trading bot.** Out of scope; we expose corridor *quotes*, not strategy.
- **MiniPay Mini App.** Stretch goal Day-90, not MVP.
- **Celo MCP Server hosted by us.** v0.26 candidate.
- **CELO native token transfer rail.** USDC fee-abstracted is strictly better for agents; CELO transfers are out of scope.
- **Self.xyz Agent ID issuance.** We *consume* an existing Self ID (the agent's controller already proved); we don't issue.

---

## Risks & mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| Celo USDC EIP-712 domain differs from `'USD Coin' / '2'` | **low** (canonical Circle codebase) | Add explicit `USDC_EIP712['celo-mainnet']` entry; runtime fallback also reads `name() / version()` from contract |
| `feeCurrency` adapter address rotation by Celo Foundation | medium | Read adapter address from env override, defaults to docs values |
| Mento Broker pause / circuit-breaker triggered | medium | Wrap calls in try/catch; quote engine returns null if breaker tripped |
| thirdweb changes their facilitator URL or auth scheme | low | Our buyer adapter doesn't depend on thirdweb's facilitator at all |
| Celo Sepolia testnet RPC reliability | medium | Forno is rate-limited; doc the Alchemy fallback in setup guide |
| ERC-8004 contract addresses change post-Sepolia upgrade | low | Same as above — env override + docs default |
| CIP-64 fee-abstraction tx type rejected by some agent SDKs | medium | Soft-disable: if `feeCurrency` injection throws, fall back to standard EIP-1559 (agent must hold CELO) |

---

## What's next

Read **03-celo-integration-thesis.md** for the locked thesis statement, the three "first-and-only" claims with math, and the BD position. Then **04-prd-outline-v025-celo-x402.md** for the 5 engineering PRDs.
