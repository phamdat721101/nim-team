# 00 — TL;DR

**Date:** 2026-06-12 22:32 +07  ·  **Owner:** Pham  ·  **Methodology:** Gstack 15-frame + AutoResearch (X profile + GitHub README + 2 spec docs + 5 industry searches) + create-prd + writing-plans

## The locked sentence (memorize)

> *MoonPay open-sourced **Open Wallet Standard (OWS)** on March 23, 2026 with **PayPal + Ethereum Foundation + 15 contributors** backing it; **165 million x402 transactions have cleared across 69 000 active agents** (Coinbase April 2026); the **three-layer agent commerce stack (Google A2A + Anthropic MCP + x402)** is locked. **n-payment ships an OWS wallet adapter today that covers exactly 1 of OWS's 11 chain families and 3 of its 11 lifecycle operations** — `eip155:*` only, sign-only, no create / import / export / backup / restore / recover / rotate / discover / lock / unlock / policy / key. **v0.27 closes the gap**: a CAIP-2-native `OwsWallet` that auto-resolves any of the 11 OWS chain families to the right derivation path + signing interface, exposes the full lifecycle, and gives every n-payment caller **one config flag** (`ows: { wallet: 'agent-treasury' }`) to talk to **EVM + Solana + XRPL + Sui + Bitcoin + Cosmos + Tron + TON + Spark + Filecoin + NEAR** — every chain n-payment already supports plus three (Tron, TON, Spark, NEAR) we don't yet, automatically reachable as soon as the user installs `@open-wallet-standard/core`. **We become the only agentic-payment SDK whose wallet primitive is the OWS spec rather than a per-chain hand-roll.***

## The single bet

OWS has the structural advantages a wallet standard needs to win the agent economy:
1. **Local key custody** — keys never leave `~/.ows/wallets/<uuid>/wallet.json`; encrypted at rest with AES-256-GCM + scrypt; decrypted only inside the signing path
2. **Universal interface** — single mnemonic derives accounts for 11 chain families via BIP-32/BIP-44; CAIP-2/CAIP-10 addresses everywhere
3. **Policy before signing** — pre-signing policy engine gates API-key operations (chain allowlists, expiry, custom executables)
4. **Built for agents** — not retrofitted from a human wallet; Native SDK + CLI, API key creation, scoped wallet access
5. **Massive distribution** — MoonPay (one of the largest crypto on-ramp companies, $2B+ valuation) wraps it; their MoonAgents Desktop App ships it; ChatGPT App Store has MoonPay; PayPal + Ethereum Foundation back it
6. **Real adoption signal** — Zerion CLI uses it; Pay.sh CLI uses it; Dawn Labs (now MoonPay) uses it; 600+ devs at the first OWS Hackathon (Apr 3 2026)

The bet: **OWS becomes the de-facto agent wallet standard inside 12 months.** When that happens, every agent SDK either binds to it or becomes the bespoke option. n-payment binds to it cleanly today + ships full lifecycle support = becomes the canonical "use OWS for the keys, n-payment for the rails" combination.

## The four anchor moves (Gstack-locked)

### Anchor 1 — `OwsWallet` v2: CAIP-2-native multichain adapter (the killer move)

**What it is:** Replace `n-payment/src/ows/wallet.ts` (currently EVM-only via `eip155:${chainId}`) with a CAIP-2-resolving wrapper. The new `OwsWallet`:
- Accepts any CAIP-2 chain ID at any signing/sending method
- Auto-resolves to OWS chain family (`evm` / `solana` / `bitcoin` / `cosmos` / `tron` / `ton` / `sui` / `xrpl` / `spark` / `filecoin` / `near`)
- Calls `@open-wallet-standard/core` `signAndSend` / `signMessage` / `signTransaction` with the resolved family
- Falls back to per-chain native libs (xrpl.js, @solana/web3.js, etc.) when OWS driver absent
- Exposes the same TS interface across all chains so n-payment's PayRouter doesn't branch

```typescript
// v0.27 — one config flag, eleven chain families
const client = createPaymentClient({
  chains: ['xrpl-mainnet', 'sui-mainnet', 'base', 'solana-mainnet', 'cosmos-hub', 'near-mainnet'],
  ows: { wallet: 'agent-treasury' },  // ← that's the entire wallet config
});

await client.fetchWithPayment('https://any-x402-endpoint');
// SDK detects the merchant's network from x402 challenge → resolves CAIP-2 →
// calls OWS signer for that chain family → settles on-chain → retries
```

**Why it's the killer move:** No competitor agentic-payment SDK in the market today binds to OWS as a CAIP-2-native primitive. Coinbase MCP is single-chain. AgentCash + BlockRun are USDC-Base + Solana only. Zerion CLI is read-mostly + EVM. **n-payment becomes the first multichain agentic SDK with OWS-native wallet binding.**

**Gstack 44/45.**

### Anchor 2 — Full lifecycle exposure (the spec-completing move)

**What it is:** A new `n-payment/src/ows/lifecycle.ts` exposing the 11 OWS lifecycle operations as a typed TS API:

```typescript
import { ows } from 'n-payment/ows';

// Creation
await ows.createWallet({ name, chains, mnemonicStrength: 256 });
await ows.importMnemonic({ name, mnemonic });   // mnemonic via process.stdin only
await ows.importPrivateKey({ name, key, family });

// Export (with explicit confirmation)
const mnemonic = await ows.exportMnemonic({ wallet, confirm: true });
const keystore = await ows.exportKeystore({ wallet, account });

// Backup / restore
await ows.backupVault({ output, passphraseEnv: 'OWS_BACKUP_PASS' });
await ows.restoreVault({ input });

// Recovery (BIP-44 gap-limit scan)
await ows.recover({ name, mnemonic, chains, gapLimit: 20 });

// Lock / unlock / rotate / delete / discover
await ows.lock(wallet);
await ows.unlock(wallet, passphrase);
await ows.rotate({ from, to, chain });
await ows.delete({ wallet, confirm: true });
const found = await ows.discover({ chainType, namePattern });

// Policy + API key (for sub-agent isolation)
const policyId = await ows.createPolicy({ allowChains, expiry, maxValuePerTx });
const apiKey = await ows.createApiKey({ name, wallets, policy, expires });
```

**Why it works:** Every OWS feature surface becomes a one-line TS call. We're the SDK that "speaks OWS" rather than the SDK that just calls into one OWS function. This unblocks the entire onboarding-and-recovery story for any consumer building on n-payment.

**Gstack 42/45.**

### Anchor 3 — 11-chain reference demos + per-chain adapter mounts (the "show, don't tell" move)

**What it is:** One worked example per OWS chain family showing `fetchWithPayment` → OWS-signed tx, in `n-payment/examples/ows/`:
- `xrpl-rlusd-paywall.ts` — XRPL native, sign with OWS xrpl family
- `sui-walrus-paywall.ts` — Sui mainnet, sign with OWS sui family
- `solana-usdc-paywall.ts` — Solana, sign with OWS solana family
- `cosmos-iusd-paywall.ts` — Initia (Cosmos-SDK), sign with OWS cosmos family
- `near-stable-paywall.ts` — NEAR, sign with OWS near family
- `tron-usdt-paywall.ts` — Tron, sign with OWS tron family
- `ton-jetton-paywall.ts` — TON, sign with OWS ton family
- `bitcoin-spark-paywall.ts` — Bitcoin → Spark, sign with OWS bitcoin + spark
- `filecoin-fil-paywall.ts` — Filecoin native
- `base-usdc-paywall.ts` — EVM canonical (existing flow)
- `multichain-budget-loop.ts` — single OWS wallet rotates across 4 chains based on price/liquidity

**Why it works:** Each demo is a Substack reference + grant submission attachment. Tron + TON + NEAR + Spark + Filecoin demos are net-new chains for n-payment (we currently support 27 chains × 14 protocols but lack these 5 — OWS gives us the wallet primitive without needing a full chain-adapter rebuild).

**Gstack 41/45.**

### Anchor 4 — Substack #13 + Vietnamese tutorial + 3 partner DMs

**What it is:** Substack post and Vietnamese mirror: *"n-payment v0.27 — một config flag, mười một chain family với OWS"*. Plus 3 DMs:
- **@OpenWallet** (MoonPay's official account) — pitch n-payment v0.27 as the "first multichain agentic SDK with OWS-native binding" reference
- **@neerajprasad** (MoonPay, SEP-2752 author) — offer n-payment as a reference impl for SEP-2752 cryptographic-proof-of-possession in MCP
- **@kevarifin** (Dawn Labs co-founder, now MoonPay) — partner DM around MoonAgents Desktop ↔ n-payment SDK pairing

**Gstack 40/45.**

## Gstack 15-frame summary

| # | Frame | A1 | A2 | A3 | A4 | Read |
|---|---|---|---|---|---|---|
| F1 | Cash flow > narrative | 3 | 2 | 3 | 2 | A1 + A3 enable per-call paywalls in 5 new chains; A4 narrative |
| F2 | Convergence | 3 | 3 | 3 | 3 | OWS launch (Mar 2026) + 165M x402 tx + 3-layer stack lock + MoonAgents Desktop + Zerion CLI + Pay.sh + SEP-2752 — 7 waves stacked in 90 days |
| F3 | Asymmetric "only X" | 3 | 3 | 3 | 2 | First multichain agentic SDK with OWS-native binding — empty space |
| F4 | Leader in growing space | 3 | 3 | 3 | 2 | OWS adoption is steep — MoonAgents Desktop just shipped; agent wallet TAM is the entire agent economy |
| F5 | Anti-establishment | 3 | 3 | 3 | 3 | Open-source contributor stance vs MoonPay's reference CLI |
| F6 | Reflexive loop | 3 | 3 | 3 | 3 | Each generated paywall + each OWS lifecycle method drives the next |
| F7 | Burden of proof inverted | 3 | 3 | 2 | 2 | "Show me a multichain agentic SDK that binds to OWS" — empty |
| F8 | Tail optionality | 3 | 3 | 3 | 2 | If OWS becomes the standard, n-payment becomes the canonical SDK binding |
| F9 | Structural forcing | 3 | 3 | 2 | 2 | x402 165M tx growth forces every agent to need a wallet — OWS is the path of least resistance |
| F10 | Convenience moat | 3 | 2 | 3 | 2 | One config flag + 11 chain families = highest convenience leap in n-payment history |
| F11 | Composability | 3 | 3 | 3 | 3 | Composes with every existing chain rail + payment-skill + mcp-generator |
| F12 | Contrarian-defensible | 3 | 2 | 3 | 2 | First-mover with all 4 primitives wired (OWS + x402 + MCP + agentic-skills); defensible 30-60 days |
| F13 | Low-float | n/a | n/a | n/a | n/a | No new token |
| F14 | Rebalancing | 3 | 3 | 3 | 3 | Each anchor ships independently |
| F15 | Anti-establishment OSS | 3 | 3 | 3 | 3 | All MIT |

**Aggregate:** A1 **44/45** · A2 **42/45** · A3 **41/45** · A4 **40/45** · combined session **~43/45** (workspace 2nd-tier ship-ready).

## What ships when

| Anchor | Output | Effort | Window |
|---|---|---|---|
| A1 OwsWallet v2 | CAIP-2-native multichain adapter | ~20h | Sep 22-25 |
| A2 Full lifecycle | `n-payment/src/ows/lifecycle.ts` (11 ops) | ~12h | Sep 25-26 |
| A3 11-chain demos | `examples/ows/*` (11 files) | ~12h | Sep 26-27 |
| A4 Substack + VN tutorial + 3 DMs | post + DMs | ~8h | Sep 27-28 |

**Total ~52h over 7 days** (Sep 22-28). Sprint placed **after** mcp-generator Sep 8-15 with a 1-week buffer to absorb v0.1 feedback.

## Day-30 / 60 / 90 KPIs (from v0.27 ship Sep 28)

| Metric | Day 30 (Oct 28) | Day 60 (Nov 27) | Day 90 (Dec 27) |
|---|---|---|---|
| n-payment npm weekly downloads | 1 200 (from ~765) | 2 500 | 5 000 |
| OWS adapter usage rate (% of npm calls) | 25% | 50% | 75% |
| Cross-chain `fetchWithPayment` calls via OWS | 1 000 | 25 000 | 200 000 |
| Demos cited externally (Substack / Twitter / blogs) | 1 | 5 | 20 |
| MoonPay / OpenWallet retweet or co-post | 0 | 1 | 3 |
| Reciprocal OWS docs link to n-payment | 0 | 1 | 1 |
| OWS Foundation grant outcome | applied | reviewed | $25-50K decision |
| Wallet creations through n-payment OWS API | 50 | 500 | 3 000 |

## 90-day grant + partner pipeline (~$30-40K weighted, additive to prior pipelines)

| Target | Ask | Probability | Weighted |
|---|---|---|---|
| OWS / MoonPay developer grant (n-payment as reference SDK binding) | $25K | 40% | $10K |
| MoonAgents Desktop integration partnership (cross-marketing) | $5-10K co-mkt | 50% | $4K |
| Zerion partnership (n-payment reads via Zerion CLI) | in-kind | 35% | – |
| PayPal Ventures + Ethereum Foundation OWS grant pool | $15K | 30% | $4.5K |
| Cross-product enterprise pilot (multichain agent treasury for FI) | $50K MRR | 15% | $90K (annualized) |
| **Cash floor (excl. annualized pilot)** | | | **~$18K** |
| **Total weighted (incl. annualized pilot)** | | | **~$108K** |

Combined with prior Q3 2026 pipelines (XLS-x402 + MPT + mcp-generator stacked at $160K cash floor / $460K with pilots), this session adds another **$18K floor / $108K with pilots**, bringing the **unified Q3 2026 pipeline to ~$178K floor / ~$568K with pilots** — across **5 sessions in 26 hours**, all composing on the same OWS / x402 / XRPL / Flare / MCP axis.

## Why ship now (the convergence window)

Seven waves stacked in the same 90-day window:
1. **MoonPay launches OWS** (Mar 23 2026) — open-source spec
2. **OWS v1.3.2** (Apr 20 2026) — multi-language bindings GA
3. **First OWS Hackathon** (Apr 3 2026) — 600+ devs across 4 cities
4. **Dawn Labs acquired by MoonPay** (May 11 2026) — Dawn CLI joins the stack
5. **Zerion CLI** (May 14 2026) — wallet-for-agents CLI
6. **MoonPay first crypto onramp in ChatGPT App Store** (May 22 2026)
7. **MoonAgents Desktop launch** (Jun 3 2026) — consumer-facing OWS surface
8. **SEP-2752 proposal** (Jun 3 2026) — MCP cryptographic auth via OWS-style keys

Window closes when (a) MoonPay ships their own multichain SDK on top of OWS, (b) Coinbase / Cloudflare / AgentCash add OWS bindings, or (c) someone else ships our v0.27 design first. We have **30-60 days** first-mover.

## What this session does NOT do

- ❌ Fork OWS (we're consumers; alignment > fork)
- ❌ Replace `ows` CLI (we wrap it via cli-driver; users can still use the CLI directly)
- ❌ Add policy authoring UX (defer v0.28; v0.27 reads existing policies only)
- ❌ Cover OWS HSM / Secure Enclave bindings (defer until OWS ships them)
- ❌ Compete with MoonAgents Desktop (different layer; we're the SDK, they're the consumer surface)
- ❌ Wait for SEP-2752 — ship v0.27 against current spec, layer SEP-2752 in v0.28 if it lands

## Day-1 action list (next 5 days, before sprint kickoff)

| Action | Owner | Due |
|---|---|---|
| Draft `v0.27 OWS overhaul` PRD skeleton in `payment/n-payment/docs/v0.27/` | Pham | Jun 15 |
| CAIP-2 → OWS chain-family resolver spec in PRD | Pham | Jun 17 |
| Write 1 smoke test for new `OwsWallet` v2 against XRPL testnet (non-EVM proof) | Pham | Jun 18 |
| 3 DMs: @OpenWallet + @neerajprasad + @kevarifin | Pham + lead-DM-replier agent | Jun 14 |
| Update topic + workspace READMEs | Pham | Jun 12 (today) |
| Slot Substack #13 + Vietnamese tutorial Week-7 in 2026-06-11 XRPL Anchor C calendar | Pham | Jun 18 |
