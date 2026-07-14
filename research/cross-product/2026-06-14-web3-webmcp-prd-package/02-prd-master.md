# 02 — PRD Master: `@phamnim/web3-webmcp` v0.1.0

> **Goal**: Ship a TypeScript SDK + companion MCP server emitter that any web3 dApp installs to expose its actions as agent-callable tools — Chrome 146 native + polyfilled for older browsers.

## 1. Problem statement

Web3 dApps are unreachable to DOM-scanning AI agents. Wallet popups, chain switches, EIP-712 signing, multi-step settlement (approve → swap → confirm) are wallet-internal or browser-level flows that page-DOM scans can't see. Even the best agent-friendly site (per Tara: semantic HTML + accessibility + page perf) breaks the moment a wallet popup appears.

Result: AI agents can't use any web3 dApp reliably. Per OnlyCLI 2026 benchmark, even simple tasks burn 4-32× per-operation tokens vs CLI equivalents. For multi-step web3 flows the cost is unbounded.

## 2. Objectives + success metrics

**Primary objective**: any web3 dApp installs `@phamnim/web3-webmcp`, declares its actions in 5 minutes, and becomes agent-callable with **89% token cost reduction** matching Tara's WebMCP benchmark.

**Day-30 KPIs**:
- 30-50 npm downloads/week
- 5+ reference dApps integrated (3 ours: arb-mem, xrpl-mpt, flare-fxrp; 2+ external partners)
- 200+ GitHub stars
- Substack #X published in EN + VN, 2K+ views

**Day-90 KPIs**:
- 200+ npm downloads/week
- 25+ external dApps integrated
- 800+ GitHub stars
- Featured in Anthropic Skills Catalog + Cursor MCP catalog
- 1 Chrome team mention or retweet (Tara / DevRel)

**Anti-metrics** (things to NOT optimize):
- Tool count per dApp — quality > quantity
- Server-side MCP popularity — that's mcp-generator's lane
- Browser support beyond Chromium-family — defer until WebMCP graduates from preview

## 3. Audience segments

| Segment | Use case |
|---|---|
| **Vietnamese web3 dApp builders** (sqrDAO, APAC DAO, Superteam VN cohorts) | First adopters; 5-min integration |
| **EVM dApp teams** (Uniswap, Aave, OpenSea, Lido) | Reference architecture targets |
| **Cross-chain dApps** (Wormhole bridges, LayerZero) | Use bridge primitive |
| **AI agent platforms** (arb-mem, AgentCash, BlockRun) | Consume via in-browser agent runtime |
| **Cursor / Claude Desktop / Gemini in Chrome** users | Indirect — they call our tools |

## 4. Solution overview

### 4.1 Core SDK (`@phamnim/web3-webmcp`)

Single npm package, ~1,200 LOC:

```
src/
├── index.ts                    # Main entry, exports
├── declarative/
│   ├── parser.ts               # Parse data-tool-name HTML attributes
│   └── auto-schema.ts          # Auto-generate JSON schema from form fields
├── imperative/
│   ├── register.ts             # Wrapper around navigator.webMCP.registerTool
│   └── helpers.ts              # Wallet-aware tool registration helpers
├── primitives/
│   ├── wallet.ts               # 1-3: wallet.connect / disconnect / chain.switch
│   ├── tx.ts                   # 4-6: tx.send / signMessage / signTypedData
│   ├── payment.ts              # 7-8: payment.send / x402
│   ├── defi.ts                 # 9-10: swap.execute / lend.deposit/borrow/repay
│   ├── nft.ts                  # 11: nft.buy / list / transfer
│   ├── bridge.ts               # 12: bridge.send (LayerZero / Wormhole adapters)
│   ├── governance.ts           # 13-14: dao.vote / stake.deposit/withdraw
│   └── identity.ts             # 15: reputation.read (ERC-8004)
├── adapters/
│   ├── wagmi.ts                # wagmi v2 adapter
│   ├── privy.ts                # Privy embedded wallet adapter
│   ├── walletconnect.ts        # WalletConnect v2 adapter
│   └── rainbowkit.ts           # RainbowKit adapter
├── emitter/
│   ├── mcp-server.ts           # Auto-generate remote MCP server from declarations
│   └── manifest.ts             # Build manifest.yml (compatible with mcp-generator)
└── polyfill/
    └── shim.ts                  # Wraps @mcp-b/global polyfill for non-Chrome-146
```

### 4.2 Two install modes

**Declarative (HTML attributes only)**:

```html
<!-- index.html -->
<script type="module">
  import { initWeb3WebMCP } from '@phamnim/web3-webmcp';
  initWeb3WebMCP({ wallet: 'wagmi' });
</script>

<form data-tool-name="payment.send"
      data-tool-description="Send USDC to address">
  <input name="to" type="text" data-tool-format="address" />
  <input name="amount" type="number" data-tool-format="usdc" />
  <button type="submit">Send</button>
</form>
```

**Imperative (TypeScript)**:

```ts
import { registerWeb3Tool, primitives } from '@phamnim/web3-webmcp';

// Use a primitive
registerWeb3Tool(primitives.swap.execute({
  router: 'uniswap-v3',
  defaults: { slippage: 0.5 },
}));

// Or define custom
registerWeb3Tool({
  name: 'lend.deposit.aave-v3',
  description: 'Deposit USDC into Aave V3 lending pool',
  inputSchema: { /* ... */ },
  execute: async (args) => {
    const tx = await aaveV3Pool.supply(args.asset, args.amount, args.onBehalfOf);
    return { txHash: tx.hash };
  },
});
```

### 4.3 Companion MCP server emitter

Same declarations → remote MCP server:

```bash
npx web3-webmcp emit-mcp --output ./mcp-server.ts
# Or
npx web3-webmcp emit-mcp --deploy vercel
```

The emitter reads the `manifest.yml` (or scans HTML attributes) and generates a Node.js MCP server that exposes the same tools as remote (HTTP) endpoints. Tools that require browser context (e.g., wallet signing) are gracefully marked "browser-only" in the server emitter; tools that can run server-side (e.g., read-only `reputation.read`) work in both modes.

## 5. The 15 primitives — full spec

For each primitive: **name** + **JSON schema** + **default execute** + **dApp customization hooks**.

### 5.1 Wallet primitives (1-3)

```ts
// 1. wallet.connect
{
  name: 'wallet.connect',
  description: 'Connect a wallet and return the address',
  inputSchema: {
    type: 'object',
    properties: {
      preferredWallet: { type: 'string', enum: ['metamask', 'coinbase', 'privy', 'walletconnect'] }
    }
  },
  outputSchema: {
    type: 'object',
    properties: { address: { type: 'string' }, chainId: { type: 'number' } }
  }
}

// 2. wallet.disconnect — no params

// 3. chain.switch
{
  name: 'chain.switch',
  description: 'Switch to a specific chain',
  inputSchema: {
    type: 'object',
    properties: { chainId: { type: 'number' } },
    required: ['chainId']
  }
}
```

### 5.2 Transaction primitives (4-6)

```ts
// 4. tx.send
{
  name: 'tx.send',
  description: 'Send a raw transaction',
  inputSchema: {
    type: 'object',
    properties: {
      to: { type: 'string', format: 'address' },
      value: { type: 'string', description: 'Wei amount' },
      data: { type: 'string', description: 'Hex calldata' },
      gasLimit: { type: 'number' }
    },
    required: ['to']
  }
}

// 5. tx.signMessage
{
  name: 'tx.signMessage',
  description: 'Sign an arbitrary message with the connected wallet',
  inputSchema: {
    type: 'object',
    properties: { message: { type: 'string' } },
    required: ['message']
  }
}

// 6. tx.signTypedData (EIP-712)
{
  name: 'tx.signTypedData',
  description: 'Sign EIP-712 typed data',
  inputSchema: { /* domain + types + message */ }
}
```

### 5.3 Payment primitives (7-8)

```ts
// 7. payment.send (declarative-friendly via HTML form)
{
  name: 'payment.send',
  description: 'Send token or native currency',
  inputSchema: {
    type: 'object',
    properties: {
      to: { type: 'string', format: 'address' },
      asset: { type: 'string', enum: ['ETH', 'USDC', 'USDT', 'RLUSD', 'iUSD'] },
      amount: { type: 'string' }
    },
    required: ['to', 'asset', 'amount']
  }
}

// 8. payment.x402 (calls x402 paid endpoint)
{
  name: 'payment.x402',
  description: 'Call an x402 paid endpoint with auto-payment',
  inputSchema: {
    type: 'object',
    properties: {
      url: { type: 'string', format: 'uri' },
      method: { type: 'string', enum: ['GET', 'POST'] },
      body: { type: 'object' },
      maxPayment: { type: 'string', description: 'Max USDC willing to pay' }
    },
    required: ['url']
  }
}
```

### 5.4 DeFi primitives (9-10)

`swap.execute` (Uniswap V3 / Velodrome / Aerodrome / Curve adapters), `lend.deposit` / `lend.borrow` / `lend.repay` (Aave V3 / Compound V3 / Echelon / Spark adapters). Each adapter ships with sensible defaults; dApp can override.

### 5.5 NFT + Bridge + Governance + Identity primitives (11-15)

`nft.buy` / `nft.list` / `nft.transfer` (Seaport / Blur), `bridge.send` (LayerZero / Wormhole / Hop), `dao.vote` (Snapshot / Tally), `stake.deposit` / `stake.withdraw` (Lido / Rocket Pool / EigenLayer), `reputation.read` (ERC-8004 helpers — bridges to Pham's existing v0.25 Celo Agent Visa Program work).

## 6. Reference dApps (Day-1 ship)

Three reference integrations — each shows a different primitive + a different chain:

1. **arb-mem translator** — `payment.x402` primitive on Arbitrum. Existing demo, port to use `web3-webmcp` declarative API. Buyer drops PDF → agent calls `payment.x402` → translator returns Vietnamese PDF.
2. **xrpl-mpt issuance** — `payment.send` + custom `mpt.issue` primitive on XRPL. Companion to `xrpl-builder` + n-payment v0.26.
3. **flare-fxrp bridge** — `bridge.send` primitive on Flare. First operational Flare paid-MCP from prior `mcp-generator` session.

## 7. Acceptance criteria

For v0.1.0 ship (Sep 30, 2026):

- [ ] `@phamnim/web3-webmcp` published to npm
- [ ] All 15 primitives have working schemas + default implementations
- [ ] Declarative API parses HTML attributes correctly (10+ test fixtures)
- [ ] Imperative API wraps `navigator.webMCP.registerTool` with polyfill fallback
- [ ] 4 wallet adapters working (wagmi, Privy, WalletConnect, RainbowKit)
- [ ] MCP server emitter generates valid remote MCP from declarations
- [ ] 3 reference dApps integrated + smoke-tested in Chrome 146 Canary
- [ ] Polyfill mode tested in Chrome stable + Firefox + Safari
- [ ] Documentation site at `web3-webmcp.phamnim.dev` (mirrors `*.phamnim.dev` cluster)
- [ ] Substack #X published bilingual (EN + VN)
- [ ] 1 Chrome DevRel mention or @WebMCP retweet (stretch goal)

## 8. Non-goals (v0.2.0+)

- ❌ Mobile browser support (defer until WebMCP ships in mobile Chromium)
- ❌ Solana primitives (v0.2.0 — needs `@solana/web3.js` adapter)
- ❌ Cosmos SDK primitives (v0.2.0 — needs `@cosmjs/stargate` adapter)
- ❌ Headless agent runtime (use mcp-generator for that)
- ❌ Visual tool inspector (Chrome extension exists; we won't compete)

## 9. Dependencies + risks

**External**:
- Chrome 146 WebMCP API (early-preview, weekly changing — Tiger #1 risk)
- `@mcp-b/global` polyfill for older browsers
- wagmi v2, Privy SDK, WalletConnect v2, RainbowKit (4 wallet adapters)
- viem, ethers v6, @solana/web3.js (signing libs)

**Risks documented in [`./04-gstack-and-pre-mortem.md`](./04-gstack-and-pre-mortem.md)** — 5 Tigers + 5 Paper Tigers + 5 Elephants stress test.

End of master PRD.
