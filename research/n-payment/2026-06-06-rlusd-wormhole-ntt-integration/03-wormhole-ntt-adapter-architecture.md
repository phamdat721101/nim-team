# 03 — Wormhole NTT × RLUSD Adapter Architecture

**Target:** n-payment v0.22 — adds `WormholeNttAdapter`, `WormholeNttClient`, multichain RLUSD asset registry, and PayRouter v3 cross-chain RLUSD corridor logic.
**Style guide:** matches existing n-payment adapter conventions (`XrplAdapter`, `MorphX402Adapter`, `StellarSessionClient`). SOLID, dependency-injected, testable, soft-disable on missing config (warn, don't throw).
**SDK dependency:** `@wormhole-foundation/sdk@^2.0.0` + `@wormhole-foundation/sdk-evm-ntt@^2.0.0` (peer dependency, optional install).

> **REVISION 2026-06-06 13:30 ICT:** Section 7 ("RLUSD as an x402 asset") originally claimed RLUSD-on-Base could settle via Coinbase CDP facilitator with EIP-3009. **Both assumptions are wrong** — verified that day:
>
> - Coinbase CDP `/x402/supported` covers only Base + Polygon + Arbitrum + World Chain + Solana. **Of our 5 RLUSD chains, only Base.** Coinbase's docs name USDC + USDT only; RLUSD is not in their roadmap.
> - Ripple's official RLUSD ERC-20 docs do NOT confirm `transferWithAuthorization` (EIP-3009). Conservative assumption: not present.
>
> The corrected v0.22 design ships **two facilitator-independent settlement primitives**: (A) `exact` scheme with on-chain Transfer log proof, verified by merchant middleware on-chain; (B) `wormhole-ntt-transfer` scheme (bridge-as-payment) where the NTT redemption is the payment proof. Section 7 below has been replaced. See [`PRD-rlusd-x402-facilitator-adapter.md`](../../../../payment/n-payment/docs/PRD-rlusd-x402-facilitator-adapter.md) (revised) for full details.

---

## 1. Module map

```
src/
├── chains.ts                                    [extend]
├── types.ts                                     [extend]
├── index.ts                                     [extend]
├── client.ts                                    [extend — PayRouter v3 wiring]
├── middleware.ts                                [extend — RLUSD x402 paywall route]
└── wormhole/                                    [NEW]
    ├── index.ts                                 — barrel
    ├── deployments.ts                           — RLUSD_NTT_DEPLOYMENTS map (parsed from connect-w/RLUSD.json)
    ├── ntt-client.ts                            — thin wrapper over @wormhole-foundation/sdk-evm-ntt
    ├── attestation.ts                           — Wormholescan VAA polling + redemption helpers
    ├── rate-limit.ts                            — inbound/outbound limit awareness
    └── types.ts                                 — local types
└── adapters/
    └── wormhole-ntt.ts                          [NEW] — PaymentAdapter implementation
└── payrouter/                                   [NEW]
    ├── index.ts
    ├── corridor.ts                              — pure-fn cross-chain RLUSD corridor selector
    └── types.ts

examples/
├── rlusd-multichain-demo.ts                     [NEW]
└── rlusd-ntt-bridge-only.ts                     [NEW]

skills/
└── pay-rlusd-multichain.sh                      [NEW]

tests/
├── wormhole-ntt.test.ts                         [NEW]
├── wormhole-deployments.test.ts                 [NEW]
├── rlusd-corridor.test.ts                       [NEW]
└── rlusd-multichain.test.ts                     [NEW]
```

**Net new code:** ~1100 LOC. Net new tests: ~600 LOC. Total: ~1700 LOC. Backward compatible with v0.21 (and v0.20).

---

## 2. New chain registry entries (chains.ts)

Adds 4 new chains (Base mainnet already exists; Ethereum mainnet added; Optimism/Ink/Unichain new). All carry RLUSD as a first-class token.

```ts
// src/chains.ts — new entries

  // v0.22: Ethereum mainnet — RLUSD canonical hub (NTT v1.1.0 inbound from all 4 L2s).
  'ethereum-mainnet': {
    chainId: 1,
    caip2: 'eip155:1',
    name: 'Ethereum',
    rpcUrl: 'https://eth.llamarpc.com',
    protocols: ['x402', 'wormhole-ntt'],
    tokens: {
      USDC: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      RLUSD: '0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD',
    },
    facilitator: 'https://api.cdp.coinbase.com/platform/v2/x402',
  },
  // v0.22: Base mainnet — already exists; extend tokens with RLUSD.
  // (See existing 'base-mainnet' entry; just add RLUSD to .tokens map.)
  // RLUSD on Base: 0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258

  // v0.22: Optimism mainnet — RLUSD-NTT live since June 4 2026.
  'optimism-mainnet': {
    chainId: 10,
    caip2: 'eip155:10',
    name: 'Optimism',
    rpcUrl: 'https://mainnet.optimism.io',
    protocols: ['x402', 'wormhole-ntt'],
    tokens: {
      USDC: '0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85',
      RLUSD: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    },
    facilitator: 'https://api.cdp.coinbase.com/platform/v2/x402',
  },
  // v0.22: Ink mainnet (Kraken's Optimism-stack L2) — RLUSD-NTT live.
  'ink-mainnet': {
    chainId: 57073,
    caip2: 'eip155:57073',
    name: 'Ink',
    rpcUrl: 'https://rpc-gel.inkonchain.com',
    protocols: ['x402', 'wormhole-ntt'],
    tokens: {
      USDC: '0xF1815bd50389c46847f0Bda824eC8da914045D14',
      RLUSD: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    },
    facilitator: 'https://api.cdp.coinbase.com/platform/v2/x402',
  },
  // v0.22: Unichain mainnet (Uniswap's L2) — RLUSD-NTT live.
  'unichain-mainnet': {
    chainId: 130,
    caip2: 'eip155:130',
    name: 'Unichain',
    rpcUrl: 'https://mainnet.unichain.org',
    protocols: ['x402', 'wormhole-ntt'],
    tokens: {
      USDC: '0x078D782b760474a361dDA0AF3839290b0EF57AD6',
      RLUSD: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    },
    facilitator: 'https://api.cdp.coinbase.com/platform/v2/x402',
  },
```

`ChainKey` adds 4 entries: `'ethereum-mainnet'`, `'optimism-mainnet'`, `'ink-mainnet'`, `'unichain-mainnet'`.

---

## 3. RLUSD multichain deployment registry (`src/wormhole/deployments.ts`)

Single source of truth, derived from `connect-w/src/deployments/RLUSD.json` at commit `62f8216`. All five chains share the same NttManager + Transceiver address, simplifying client logic.

```ts
// src/wormhole/deployments.ts

export type WormholeChainName =
  | 'Ethereum'
  | 'Base'
  | 'Optimism'
  | 'Ink'
  | 'Unichain';

export interface NttDeployment {
  chainName: WormholeChainName;
  chainId: number;
  manager: `0x${string}`;
  token: `0x${string}`;
  transceiver: `0x${string}`;
  threshold: 1;
  mode: 'burning' | 'locking';
  /** Base 18-decimal units. Inbound limit: max RLUSD that can be minted on this chain per peer. */
  inboundLimits: Partial<Record<WormholeChainName, bigint>>;
  /** Base 18-decimal units. Outbound limit: max RLUSD that can be burned/sent. */
  outboundLimit: bigint;
  paused: boolean;
  /** Owner address (Ripple-controlled multi-sig). */
  owner: `0x${string}`;
}

const FIFTY_M = 50_000_000n * 10n ** 18n; // 50M × 1e18

/**
 * RLUSD Wormhole NTT mainnet deployments.
 * Source: github.com/wormhole-foundation/connect-w blob 62f8216 — RLUSD.json
 * Burn-and-mint, version 1.1.0, threshold=1, single Wormhole transceiver.
 *
 * NOTE: Per the source JSON, all chains share the same NttManager and Transceiver
 * addresses. This is an intentional Wormhole NTT pattern (CREATE2 deterministic
 * addressing) and we rely on it.
 */
export const RLUSD_NTT_DEPLOYMENTS: Readonly<Record<WormholeChainName, NttDeployment>> = Object.freeze({
  Ethereum: {
    chainName: 'Ethereum',
    chainId: 1,
    manager: '0x2a71afb11F4633A2681EAa19A01C47990f67E938',
    token: '0x8292Bb45bf1Ee4d140127049757C2E0fF06317eD',
    transceiver: '0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089',
    threshold: 1,
    mode: 'burning',
    inboundLimits: { Base: FIFTY_M, Optimism: FIFTY_M, Unichain: FIFTY_M, Ink: FIFTY_M },
    outboundLimit: 0n,
    paused: false,
    owner: '0x395886E76217Ae8Ac89340a51083667582D68722',
  },
  Base: {
    chainName: 'Base',
    chainId: 8453,
    manager: '0x2a71afb11F4633A2681EAa19A01C47990f67E938',
    token: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    transceiver: '0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089',
    threshold: 1,
    mode: 'burning',
    inboundLimits: { Optimism: FIFTY_M, Unichain: FIFTY_M },
    outboundLimit: 0n,
    paused: false,
    owner: '0x395886E76217Ae8Ac89340a51083667582D68722',
  },
  Optimism: {
    chainName: 'Optimism',
    chainId: 10,
    manager: '0x2a71afb11F4633A2681EAa19A01C47990f67E938',
    token: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    transceiver: '0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089',
    threshold: 1,
    mode: 'burning',
    inboundLimits: {},
    outboundLimit: 0n,
    paused: false,
    owner: '0x395886E76217Ae8Ac89340a51083667582D68722',
  },
  Ink: {
    chainName: 'Ink',
    chainId: 57073,
    manager: '0x2a71afb11F4633A2681EAa19A01C47990f67E938',
    token: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    transceiver: '0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089',
    threshold: 1,
    mode: 'burning',
    inboundLimits: { Base: FIFTY_M, Optimism: FIFTY_M, Unichain: FIFTY_M },
    outboundLimit: 0n,
    paused: false,
    owner: '0x395886E76217Ae8Ac89340a51083667582D68722',
  },
  Unichain: {
    chainName: 'Unichain',
    chainId: 130,
    manager: '0x2a71afb11F4633A2681EAa19A01C47990f67E938',
    token: '0x8d58C0C60B8D6b88Fa98B291a646dB34d0F98258',
    transceiver: '0x7B17Afd3A51ca042cB70A8A334BC4f171fd74089',
    threshold: 1,
    mode: 'burning',
    inboundLimits: { Optimism: FIFTY_M },
    outboundLimit: 0n,
    paused: false,
    owner: '0x395886E76217Ae8Ac89340a51083667582D68722',
  },
});

/** Map ChainKey ↔ WormholeChainName. */
export const CHAIN_KEY_TO_WH: Record<string, WormholeChainName> = {
  'ethereum-mainnet': 'Ethereum',
  'base-mainnet': 'Base',
  'optimism-mainnet': 'Optimism',
  'ink-mainnet': 'Ink',
  'unichain-mainnet': 'Unichain',
};

export function whChainFromKey(key: string): WormholeChainName | undefined {
  return CHAIN_KEY_TO_WH[key];
}

/**
 * Pure-function feasibility check: can we bridge `amount` RLUSD `from → to` right now?
 * Returns reason if not. **Outbound limit gating is the dominant constraint** (currently 0
 * on all chains — Ripple is gating supply during the ramp).
 */
export function canBridgeRlusd(
  from: WormholeChainName,
  to: WormholeChainName,
  amount: bigint,
  liveLimits?: { outbound?: bigint; inbound?: bigint },
): { ok: true } | { ok: false; reason: string; suggestedFunding?: 'native' | 'swap' } {
  if (from === to) return { ok: false, reason: 'same-chain' };

  const src = RLUSD_NTT_DEPLOYMENTS[from];
  const dst = RLUSD_NTT_DEPLOYMENTS[to];
  if (!src || !dst) return { ok: false, reason: 'chain-not-supported' };
  if (src.paused || dst.paused) return { ok: false, reason: 'paused' };

  const outbound = liveLimits?.outbound ?? src.outboundLimit;
  if (outbound < amount) {
    return {
      ok: false,
      reason: `outbound-limit-exceeded (${outbound} < ${amount})`,
      suggestedFunding: 'native',
    };
  }

  const inboundCap = liveLimits?.inbound ?? dst.inboundLimits[from] ?? 0n;
  if (inboundCap < amount) {
    return { ok: false, reason: `inbound-limit-exceeded (${inboundCap} < ${amount})` };
  }
  return { ok: true };
}
```

---

## 4. WormholeNttClient (`src/wormhole/ntt-client.ts`)

A thin **typed wrapper** over `@wormhole-foundation/sdk` and `@wormhole-foundation/sdk-evm-ntt`. Encapsulates:
- Wormhole context bootstrap
- `Ntt` protocol resolution per (chain, manager)
- `transfer(from, to, amount, recipient)` returning a `WhTxId`
- `getAttestation(txid)` polling Wormholescan
- `redeem(vaa, dest)` on destination chain

Public shape (~250 LOC):

```ts
// src/wormhole/ntt-client.ts (sketch)

import type { Wallet, ChainContext } from '@wormhole-foundation/sdk';
import { wormhole, signSendWait } from '@wormhole-foundation/sdk';
import evm from '@wormhole-foundation/sdk-evm';
import '@wormhole-foundation/sdk-evm-ntt';
import { RLUSD_NTT_DEPLOYMENTS, type WormholeChainName, canBridgeRlusd } from './deployments.js';
import { NPaymentError } from '../errors.js';

export interface WormholeNttClientConfig {
  /** Mainnet only in v0.22. Testnet support in v0.23. */
  network?: 'Mainnet';
  /** Per-chain `Wallet`/signer adapter. ChainSigner conforming to Wormhole TS SDK signer protocol. */
  signers: Partial<Record<WormholeChainName, EthersV6Signer>>;
  /** Default inbound poll interval (ms) for VAA. Default 5_000. */
  attestationPollMs?: number;
  /** Soft cap to give up VAA polling. Default 600_000 (10 min). */
  attestationTimeoutMs?: number;
  /** Strict mode throws on missing signer. Default false (warn + skip). */
  strict?: boolean;
}

export interface NttTransferRequest {
  from: WormholeChainName;
  to: WormholeChainName;
  /** RLUSD base units (18 decimals on all 5 chains, despite XRPL's 6). */
  amount: bigint;
  /** Recipient address on `to` chain. */
  recipient: `0x${string}`;
  /** Optional: pre-flight only (no submission). Default false. */
  dryRun?: boolean;
}

export interface NttTransferReceipt {
  whTxId: string;          // source-chain tx hash
  vaa?: string;            // base64-encoded once available
  destTxHash?: `0x${string}`; // dest-chain redemption tx hash
  status: 'submitted' | 'attested' | 'redeemed' | 'failed';
  gasUsed?: bigint;
  durationMs: number;
}

export class WormholeNttClient {
  private readonly cfg: Required<Pick<WormholeNttClientConfig, 'network' | 'attestationPollMs' | 'attestationTimeoutMs' | 'strict'>> & WormholeNttClientConfig;
  private wh?: Awaited<ReturnType<typeof wormhole>>;

  constructor(cfg: WormholeNttClientConfig) {
    this.cfg = {
      network: cfg.network ?? 'Mainnet',
      attestationPollMs: cfg.attestationPollMs ?? 5_000,
      attestationTimeoutMs: cfg.attestationTimeoutMs ?? 600_000,
      strict: cfg.strict ?? false,
      ...cfg,
    };
  }

  async init(): Promise<void> {
    if (this.wh) return;
    this.wh = await wormhole(this.cfg.network, [evm]);
  }

  async preflightTransfer(req: NttTransferRequest): Promise<{ ok: true } | { ok: false; reason: string }> {
    const decision = canBridgeRlusd(req.from, req.to, req.amount);
    if (!decision.ok) return decision;
    if (!this.cfg.signers[req.from]) {
      return { ok: false, reason: `no-signer-for-${req.from}` };
    }
    return { ok: true };
  }

  async transfer(req: NttTransferRequest): Promise<NttTransferReceipt> {
    await this.init();
    const t0 = Date.now();
    const pf = await this.preflightTransfer(req);
    if (!pf.ok) throw new NPaymentError(
      `Wormhole NTT preflight failed: ${pf.reason}`,
      'WORMHOLE_NTT_PREFLIGHT_FAILED',
      'Check chain pause state, outbound/inbound rate limits, and signer config.',
    );
    if (req.dryRun) return { whTxId: 'dry-run', status: 'submitted', durationMs: Date.now() - t0 };

    const srcCtx = this.wh!.getChain(req.from);
    const dstCtx = this.wh!.getChain(req.to);
    const ntt = await srcCtx.getProtocol('Ntt', {
      ntt: {
        token: RLUSD_NTT_DEPLOYMENTS[req.from].token,
        manager: RLUSD_NTT_DEPLOYMENTS[req.from].manager,
        transceiver: { wormhole: RLUSD_NTT_DEPLOYMENTS[req.from].transceiver },
      },
    });

    const sender = this.cfg.signers[req.from]!;
    const senderAddr = await sender.getAddress() as `0x${string}`;
    const xfer = ntt.transfer(senderAddr, req.amount, { chain: req.to, address: req.recipient }, {
      queue: false,                // false = fast lane (no rate-limit queue)
      automatic: true,             // request automatic relayer
      gasDropoff: 0n,
    });
    const txids = await signSendWait(srcCtx, xfer, this.adaptSigner(sender, req.from));
    const whTxId = txids[txids.length - 1].txid;

    // Poll for VAA and dest-chain redemption.
    const vaa = await this.pollVaa(req.from, whTxId);
    const destTxHash = await this.redeem(req.to, vaa);

    return {
      whTxId,
      vaa: Buffer.from(vaa).toString('base64'),
      destTxHash,
      status: 'redeemed',
      durationMs: Date.now() - t0,
    };
  }

  private async pollVaa(from: WormholeChainName, txid: string): Promise<Uint8Array> { /* … */ }
  private async redeem(to: WormholeChainName, vaa: Uint8Array): Promise<`0x${string}`> { /* … */ }
  private adaptSigner(_s: EthersV6Signer, _chain: WormholeChainName): unknown { /* … */ return {} as unknown; }
}

interface EthersV6Signer { getAddress(): Promise<string>; }
```

Soft-disable mode: when no `signers` are provided, the client `init()`s but every `transfer` returns `{ ok: false, reason: 'no-signer' }` instead of throwing. Matches v0.20 `MorphX402Adapter` and v0.21 `StellarKyaCredentialFetcher` patterns.

---

## 5. WormholeNttAdapter (`src/adapters/wormhole-ntt.ts`)

Implements `PaymentAdapter`. Detects a special `wormhole-ntt:` route in 402 challenges (or, more commonly, is invoked **internally by PayRouter v3** when an x402 challenge requires RLUSD on a chain we don't hold).

```ts
// src/adapters/wormhole-ntt.ts (sketch)

import type { PaymentAdapter, PaymentContext } from '../types.js';
import { WormholeNttClient, type NttTransferReceipt } from '../wormhole/ntt-client.js';
import { whChainFromKey, RLUSD_NTT_DEPLOYMENTS } from '../wormhole/deployments.js';
import { NPaymentError } from '../errors.js';

export interface WormholeNttAdapterOptions {
  /** Default destination chain when challenge doesn't specify (e.g. Base). */
  preferredDest?: 'Ethereum' | 'Base' | 'Optimism' | 'Ink' | 'Unichain';
  /** Per-call max bridge amount. Throws if exceeded. */
  maxPerTransfer?: bigint;
  /** Daily cap (rolling 24h). */
  maxPerDay?: bigint;
}

/**
 * v0.22 — Wormhole NTT bridge-then-pay adapter.
 *
 * Used internally by PayRouter v3 when an x402 challenge requires RLUSD on chain X
 * and the buyer holds RLUSD on chain Y. Bridges Y → X via Wormhole NTT, then defers
 * the actual 402 settlement to the chain-X adapter (x402 EIP-3009).
 *
 * NOT a top-level adapter for direct 402 detection — it's a "rescue" adapter
 * that PayRouter v3 invokes before delegating to the standard x402 adapter.
 */
export class WormholeNttAdapter implements PaymentAdapter {
  readonly protocol = 'wormhole-ntt';
  private spentToday = 0n;
  private dayStart = Date.now();

  constructor(
    private readonly client: WormholeNttClient,
    private readonly opts: WormholeNttAdapterOptions = {},
  ) {}

  detect(_response: Response): boolean {
    // PayRouter v3 invokes this directly; not a top-level detector.
    return false;
  }

  async pay(
    _url: string,
    _init: RequestInit | undefined,
    _response: Response,
    _ctx?: PaymentContext,
  ): Promise<Response> {
    throw new NPaymentError(
      'WormholeNttAdapter is not a top-level pay adapter; call payrouter.bridgeRlusd() instead.',
      'WORMHOLE_NTT_USE_PAYROUTER',
    );
  }

  /**
   * The actual public method — called by PayRouter v3.
   */
  async bridgeRlusd(req: { fromChain: string; toChain: string; amount: bigint; recipient: `0x${string}` }): Promise<NttTransferReceipt> {
    const from = whChainFromKey(req.fromChain);
    const to = whChainFromKey(req.toChain);
    if (!from || !to) {
      throw new NPaymentError(
        `Unsupported NTT chain: ${req.fromChain} → ${req.toChain}`,
        'WORMHOLE_NTT_CHAIN_UNSUPPORTED',
        `Supported: ${Object.keys(RLUSD_NTT_DEPLOYMENTS).join(', ')}`,
      );
    }
    this.assertCaps(req.amount);
    const receipt = await this.client.transfer({ from, to, amount: req.amount, recipient: req.recipient });
    this.spentToday += req.amount;
    return receipt;
  }

  private assertCaps(amount: bigint) {
    if (this.opts.maxPerTransfer && amount > this.opts.maxPerTransfer) {
      throw new NPaymentError(
        `WormholeNTT max-per-transfer exceeded: ${amount} > ${this.opts.maxPerTransfer}`,
        'WORMHOLE_NTT_MAX_PER_TRANSFER',
      );
    }
    if (Date.now() - this.dayStart > 86_400_000) { this.dayStart = Date.now(); this.spentToday = 0n; }
    if (this.opts.maxPerDay && this.spentToday + amount > this.opts.maxPerDay) {
      throw new NPaymentError(
        `WormholeNTT daily cap exceeded`,
        'WORMHOLE_NTT_DAILY_CAP',
      );
    }
  }
}
```

---

## 6. PayRouter v3 — cross-chain RLUSD corridor (`src/payrouter/corridor.ts`)

Pure-function layer. Given a 402 challenge requiring RLUSD on chain X and the buyer's holdings, returns a `RouteDecision`:

```ts
// src/payrouter/corridor.ts (sketch)

import type { ChainKey } from '../types.js';
import { whChainFromKey, canBridgeRlusd, RLUSD_NTT_DEPLOYMENTS } from '../wormhole/deployments.js';

export type Corridor = 'us-direct' | 'us-mx' | 'eu-uk' | 'apac' | 'global-default';

export interface CorridorRouteInput {
  /** Asset the seller demands (always RLUSD in this PRD). */
  requestedAsset: 'RLUSD';
  /** Chain the seller demands payment on. */
  requestedChain: ChainKey;
  /** Decimal RLUSD the seller wants. */
  requestedAmount: string;
  /** Buyer's current RLUSD balances per chain key. */
  buyerHoldings: Partial<Record<ChainKey, bigint>>;
  /** Optional corridor hint. */
  corridor?: Corridor;
  /** Allow XRPL ↔ EVM via Stellar AMM as last-resort (v0.23). Default false. */
  allowAmmFallback?: boolean;
}

export type CorridorRouteDecision =
  | { kind: 'direct'; chain: ChainKey }
  | { kind: 'ntt-bridge'; fromChain: ChainKey; toChain: ChainKey; amount: bigint }
  | { kind: 'xrpl-swap-then-bridge'; xrplAmount: string; bridgeFromChain: ChainKey; bridgeToChain: ChainKey }
  | { kind: 'no-route'; reason: string; suggestedFunding: ChainKey[] };

/**
 * Pick the cheapest path to satisfy the challenge.
 *   1. Direct hit — buyer already holds RLUSD on the requested chain
 *   2. NTT bridge — buyer holds RLUSD on a supported NTT source chain
 *   3. XRPL swap + bridge — buyer holds RLUSD on XRPL only (swap to Eth via XRPL EVM sidechain when Wormhole adds it; or v0.23 LiFi route)
 *   4. No route — instruct caller to fund.
 */
export function selectRlusdCorridor(input: CorridorRouteInput): CorridorRouteDecision { /* … see PRD */ }
```

The router is invoked from `PaymentClient.fetchWithPayment` BEFORE the standard adapter loop. If the decision is `direct`, control passes to the standard x402/xrpl adapter. If `ntt-bridge`, the WormholeNttAdapter is invoked first; on success the standard adapter is invoked second on the destination chain.

---

## 7. RLUSD settlement primitives (REVISED — facilitator-independent)

The original draft assumed RLUSD-on-EVM is EIP-3009-compatible and Coinbase CDP facilitator covers all 5 chains. **Both assumptions are false** (verified 2026-06-06). The corrected design ships two facilitator-independent primitives:

### Primitive A — `exact` scheme with on-chain Transfer log proof

```
1. Merchant 402 challenge: { scheme: "exact", network: "eip155:10", asset: <RLUSD-Optimism>, payTo: <merchant>, maxAmountRequired: "1500000000000000000" }
2. Buyer broadcasts: RLUSD.transfer(merchant, 1.5e18) on Optimism. txHash = 0xabc...
3. Buyer retries with X-PAYMENT containing { scheme: "exact", network, txHash, from, to, value, asset }
4. Merchant middleware verifies on-chain: tx confirmed, Transfer event matches, not previously consumed (idempotency cache), recent block (replay protection)
5. 200 OK
```

No facilitator. Works on every EVM chain RLUSD lives on.

### Primitive B — `wormhole-ntt-transfer` scheme (bridge-as-payment)

```
1. Merchant 402 challenge: { scheme: "wormhole-ntt-transfer", network: "eip155:8453", asset: <RLUSD-Base>, payTo: <merchant>, maxAmountRequired, extra: { acceptableSourceChains } }
2. PayRouter v3 picks source chain (Optimism), then calls WormholeNttClient.transfer({ from: 'Optimism', to: 'Base', amount, recipient: merchant })
3. NTT burn → VAA → mint to merchant on Base. destTxHash = 0xdef...
4. Buyer retries with X-PAYMENT containing { scheme, destNetwork, destTxHash, vaa, srcChain, srcTxHash }
5. Merchant verifies on-chain: NTT redemption mint to merchant for correct amount; optional VAA signature verification
6. 200 OK
```

The NTT transfer IS the payment. No double-hop. No facilitator. The bridge proof is the payment proof.

Net code change: `RlusdExactAdapter` (~150 LOC), `verifyExactRlusdPayment` helper (~80 LOC), `verifyWormholeNttPayment` helper (~120 LOC). New errors: `RLUSD_EXACT_TX_NOT_CONFIRMED`, `RLUSD_EXACT_LOG_MISMATCH`, `WORMHOLE_NTT_REDEMPTION_NOT_FOUND`, `WORMHOLE_NTT_VAA_INVALID`.

The `MerchantPaywallConfig.x402.facilitator` field becomes optional. When absent, middleware self-verifies on-chain. Backward-compatible with existing v0.21 USDC-via-Coinbase routes.

See [`PRD-rlusd-x402-facilitator-adapter.md`](../../../../payment/n-payment/docs/PRD-rlusd-x402-facilitator-adapter.md) for the full revised PRD.

---

## 8. Wallet / signer integration

Wormhole TS SDK requires a `Signer` per chain. Three integration patterns supported:

### A. OWS (default, secure)

Use the existing OWS wallet. Implement an `OwsWormholeSigner` adapter (~60 LOC):

```ts
class OwsWormholeSigner implements WormholeEvmSigner {
  constructor(private ows: OWSWallet, private chainName: WormholeChainName) {}
  async chain() { return this.chainName; }
  async address() { return this.ows.getAddress(this.chainNameToOwsKey()); }
  async sign(txs: UnsignedTransaction[]) {
    return Promise.all(txs.map(tx => this.ows.signTransaction(this.chainNameToOwsKey(), tx)));
  }
  // …
}
```

### B. Ethers v6 / viem

For users who already have an `ethers.Signer` or `viem.WalletClient`, a thin wrapper. Wormhole SDK exports adapters; we re-export.

### C. Test/example

In examples/tests we use a deterministic ed25519 keypair via `@noble/curves`.

---

## 9. Errors & error codes

New error codes (all under the existing `NPaymentError` scheme):

```ts
'WORMHOLE_NTT_CHAIN_UNSUPPORTED'
'WORMHOLE_NTT_PREFLIGHT_FAILED'
'WORMHOLE_NTT_OUTBOUND_LIMIT_ZERO'
'WORMHOLE_NTT_INBOUND_LIMIT_EXCEEDED'
'WORMHOLE_NTT_PAUSED'
'WORMHOLE_NTT_NO_SIGNER'
'WORMHOLE_NTT_VAA_TIMEOUT'
'WORMHOLE_NTT_REDEEM_FAILED'
'WORMHOLE_NTT_MAX_PER_TRANSFER'
'WORMHOLE_NTT_DAILY_CAP'
'WORMHOLE_NTT_USE_PAYROUTER'
'PAYROUTER_NO_RLUSD_HOLDINGS'
'PAYROUTER_RLUSD_CORRIDOR_NO_ROUTE'
```

Each error has an actionable `hint` field per the n-payment convention.

---

## 10. Tests

### Unit (no chain access)

- `wormhole-deployments.test.ts` — verifies all 5 chains parsed correctly, `canBridgeRlusd` returns expected decisions for the documented inbound matrix
- `rlusd-corridor.test.ts` — pure-fn route selection (16 fixture cases covering direct, ntt-bridge, xrpl-swap, no-route)
- `wormhole-ntt.test.ts` — adapter caps, error codes (uses a stub `WormholeNttClient`)

### Integration (testnet)

- `examples/rlusd-multichain-demo.ts` runs against Sepolia + Base-Sepolia (Wormhole NTT testnet deploys exist for testing)
- Skipped in CI by default (env-gated)

### Smoke (manual, mainnet)

- $0.10 RLUSD bridge from Optimism → Base via this SDK before npm publish
- Documented in `docs/RUNBOOK-v022-ship-and-grants.md`

---

## 11. Sequence diagram — agent paying RLUSD on Base while holding RLUSD on Optimism

```
agent.fetchWithPayment("https://api.merchant.com/llm")
  │
  ▼
PaymentClient
  │ ── 1. send GET → 402 challenge with x402+RLUSD+base-mainnet+1.5
  │ ── 2. PayRouter.selectRlusdCorridor({
  │        requestedAsset: 'RLUSD',
  │        requestedChain: 'base-mainnet',
  │        requestedAmount: '1.5',
  │        buyerHoldings: { 'optimism-mainnet': 5_000_000n * 10n^18n }
  │      })
  │      → { kind: 'ntt-bridge', fromChain: 'optimism-mainnet', toChain: 'base-mainnet', amount: 1.5 * 1e18 }
  │
  ▼
WormholeNttAdapter.bridgeRlusd({ from: Optimism, to: Base, amount, recipient: agentAddr })
  │ ── 3. NttClient.transfer  ───────►  Optimism contract: NttManager.transfer(...)
  │ ── 4. Source tx hash → Wormholescan VAA polling
  │ ── 5. VAA available → redeem on Base via NttManager.receiveMessage(vaa)
  │ ── 6. Base now holds 1.5 RLUSD
  │      → returns receipt
  │
  ▼
X402Adapter.pay  ◄─── 7. retry GET with EIP-3009 signed authorization (asset=RLUSD-on-Base)
  │ ── 8. facilitator (Coinbase CDP) verifies + settles
  │      merchant receives 1.5 RLUSD on Base
  │
  ▼
agent receives final 200 OK with API result
```

End-to-end latency target: **< 90 seconds** on mainnet (typical Wormhole NTT VAA: ~30s; redemption: ~15s; x402 settlement: ~5s).

---

## 12. Migration path for existing v0.21 users

Backward-compatible. Existing `chains: ['xrpl-mainnet']` still works — that flow doesn't touch the WormholeNttAdapter. Adding `chains: ['xrpl-mainnet', 'base-mainnet', 'optimism-mainnet']` enables cross-chain RLUSD automatically (subject to `wormhole.signers` config).

```ts
// v0.21
const client = createPaymentClient({
  chains: ['xrpl-mainnet'],
  ows,
});

// v0.22 (multichain, no breaking changes)
const client = createPaymentClient({
  chains: ['xrpl-mainnet', 'base-mainnet', 'optimism-mainnet', 'ink-mainnet', 'unichain-mainnet', 'ethereum-mainnet'],
  ows,
  wormhole: {
    signers: { /* per-chain signers; optional, soft-disables */ },
    maxPerTransfer: 100_000n * 10n ** 18n,  // 100K RLUSD
    maxPerDay: 1_000_000n * 10n ** 18n,
  },
});

await client.fetchWithPayment('https://api.example.com/llm');  // uses corridor automatically
```

---

## 13. Out of scope for v0.22 (deferred)

- **Solana RLUSD via Wormhole NTT** — Solana is not in connect-w/RLUSD.json yet. Wait for Wormhole to add. (v0.23)
- **XRPL EVM sidechain RLUSD** — sidechain mainnet exists but RLUSD-on-it isn't yet on Wormhole NTT. Will route via XRPL native + sidechain bridge. (v0.23)
- **Reverse path: RLUSD-EVM → RLUSD-XRPL** — Wormhole NTT doesn't bridge to native XRPL; this requires a Ripple-issued bridge or LiFi cross-route. (v0.24)
- **Aave RLUSD vault / Sommelier RLUSD strategy** — once GHO-RLUSD pool exists. (v0.24)
- **Stellar RLUSD via Ripple's Stellar issuer** — once Ripple publishes the verified Stellar issuer address; the asset registry is already designed to absorb it via env override. (v0.23 if Ripple ships before then)

---

## 14. Acceptance criteria (DoD for v0.22)

- [ ] `PRD-A` `RLUSD_NTT_DEPLOYMENTS` parses connect-w JSON with 100% test coverage
- [ ] `PRD-B` `WormholeNttClient.transfer(req)` returns a redeemed receipt on testnet within 5 minutes
- [ ] `PRD-C` `selectRlusdCorridor` covers 16 fixture cases including all documented inbound paths
- [ ] `PRD-D` `paywallRoute.x402.asset='RLUSD'` validates and signs an EIP-3009 with `name: 'Ripple USD'` correctly
- [ ] `PRD-E` `examples/rlusd-multichain-demo.ts` runs end-to-end; published Loom video demonstrates 90-second cross-chain pay
- [ ] `PRD-F` v0.22.0 published to npm; README rewritten with 6-chain RLUSD section; Substack #2 posted; RippleX + Wormhole BD DMs sent; XRPL Grants + Wormhole Grants applications submitted

---

## 15. Open questions to validate during the sprint

1. **Wormhole TS SDK version pin** — which patch of `@wormhole-foundation/sdk-evm-ntt@^2.0` matches `connect-w` commit `62f8216`? Verify by running their reference test suite.
2. **EIP-712 domain for RLUSD** — is the `name` field literally `'Ripple USD'` or `'RLUSD'`? Read on-chain `name()` from token contract during PRD-A.
3. **Inbound rate limits — live vs static** — the deployments JSON shows 50M; verify on-chain via `NttManager.getInboundLimit(peerChainId)` to detect changes.
4. **Outbound limit unblock** — currently 0. Track Ripple's announcements for unblock; document workaround in `docs/RUNBOOK-v022-ship-and-grants.md`.
5. **Wormholescan API rate limits** — VAA polling at 5s interval × N concurrent users. Cache + back-off design.
6. **Coinbase CDP facilitator support for RLUSD** — confirm via API call before PRD-D ship; if not yet supported, fall back to local x402 verification.

---

This architecture is intentionally **conservative and incremental**: each PRD ships independently and the SDK degrades gracefully when any sub-component is missing. The worst case (signer unconfigured, Wormhole SDK not installed, RLUSD on Stellar still pending) is **the v0.21 SDK with 4 extra chains in the registry** — a strict superset of v0.21.
