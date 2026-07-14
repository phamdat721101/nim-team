# 03 — Sub-PRD: Mode A (Self-Host) — ZIP download + signing CLI + n-payment

> **Document type:** Sub-PRD (Mode A)
> **Format:** pm-skill 8-section
> **Parent:** [`01-prd-master.md`](./01-prd-master.md) + [`02-prd-A1-generator-shared.md`](./02-prd-A1-generator-shared.md)
> **Effort:** ~12h, Days 11-14 of mini-sprint (post A1 ship)
> **Honest Gstack:** 39/45 (per [`00-gstack-15-frame-verification.md`](./00-gstack-15-frame-verification.md) A3 score)
> **Feature flag:** `FEATURE_WEBMCP_MODE_A=true`

---

## §1 — Problem Statement

Site owners with technical capacity (engineers, dApps, SaaS with DevOps team) want **full sovereignty** over their MCP server:
- Own domain serves `.well-known/webmcp.json`
- Own infrastructure runs the MCP server
- Own ed25519 signature controls publisher identity
- 100% USDC revenue (no platform fee)
- No vendor lock-in to webmcp.phamnim.dev

**Mode A is the principled path** — Pham gives them tools, they own the runtime.

---

## §2 — Objectives

### 2.1 Primary

- **OBJ-MA-1**: ZIP download endpoint streams the 4-file bundle as `webmcp-{domain}-{timestamp}.zip`
- **OBJ-MA-2**: emitted `webmcp-server.ts` deploys cleanly to Vercel + Cloudflare Workers + Node + Bun + Deno
- **OBJ-MA-3**: `npx webmcp-sign` CLI generates ed25519 keypair + DNS-TXT record for the site's domain
- **OBJ-MA-4**: emitted server wraps each tool with `paidTool({ price, handler, payTo })` from n-payment SDK
- **OBJ-MA-5**: 100% USDC revenue flows to owner's `payTo` (no platform fee)

### 2.2 Performance

- ZIP download <2s for typical 4-file bundle (~50KB)
- Signing CLI completes in <10s

### 2.3 Compatibility

- Server runtime works on Node 20+ / Bun 1.2+ / Deno 2.0+ / Cloudflare Workers / Vercel Edge

---

## §3 — Target Users

**Primary: Alex (technical site owner)** — wants sovereignty + 100% revenue + integration with own infra. Includes:
- Indie founders running Vercel + custom backend
- Web3 dApps (already have wallet + smart contract infra)
- SaaS with DevOps team
- Open-source projects

---

## §4 — Value Proposition

> *"Mode A: download a ZIP, deploy server.ts to your stack, run `npx webmcp-sign your-domain.com`, done. Your domain serves WebMCP. You keep 100% of every USDC tool call."*

---

## §5 — Solution Design

### 5.1 The ZIP bundle structure

```
webmcp-store-alex-coffee-com-2026-08-15.zip
├── public/
│   └── .well-known/
│       └── webmcp.json              ← discovery + signature placeholder
├── src/
│   ├── webmcp-server.ts              ← n-payment paidTool wiring
│   └── webmcp-tools.js               ← navigator.webMCP.registerTool calls
└── README-deployment.md             ← framework-specific deploy instructions
```

### 5.2 Emitted `webmcp-server.ts` reference

```typescript
// emitted from packages/generator/src/emit.ts
import { createPaidMcpServer, paidTool } from 'n-payment/mcp';

const server = createPaidMcpServer({
  name: 'store.alex-coffee.com WebMCP',
  payTo: '0xAlex...', // user's payTo from MonetizePanel
  chain: 'base-mainnet',
  tools: [
    paidTool({
      name: 'search-products',
      description: 'Search the catalog by query',
      price: 0n, // free tool
      handler: async ({ query, limit }) => {
        const res = await fetch(`https://store.alex-coffee.com/api/search?q=${query}&limit=${limit}`);
        return await res.json();
      },
    }),
    paidTool({
      name: 'create-order',
      description: 'Place an order',
      price: 10_000n, // $0.01 USDC (basis-point)
      handler: async ({ items, shipping }) => {
        const res = await fetch('https://store.alex-coffee.com/api/order', {
          method: 'POST',
          body: JSON.stringify({ items, shipping }),
        });
        return await res.json();
      },
    }),
    // ...remaining tools
  ],
});

// Express deployment
import express from 'express';
const app = express();
app.use(server.toExpressMiddleware());
app.listen(3000);

// OR Cloudflare Workers deployment:
export default { fetch: server.handle };

// OR Bun deployment:
Bun.serve({ port: 3000, fetch: server.handle });
```

### 5.3 The signing CLI

```typescript
// packages/generator/src/signing-cli.ts (~120 LOC)

import { generateKeyPair } from '@noble/ed25519';
import dns from 'node:dns/promises';

export async function sign(args: { domain: string; manifestPath?: string }): Promise<{
  publicKeyHex: string;
  privateKeyHex: string;
  dnsTxtRecord: string;
  manifestSignature: string;
}> {
  const { publicKey, privateKey } = await generateKeyPair();
  const manifest = await readManifest(args.manifestPath);
  const signature = await signManifest(manifest, privateKey);
  
  const dnsTxt = `_webmcp.${args.domain} TXT "v=webmcp1; pubkey=${toHex(publicKey)}"`;
  
  console.log(`
    ✓ Generated ed25519 keypair for ${args.domain}
    
    Public key: ${toHex(publicKey)}
    Private key: ${toHex(privateKey)} (KEEP SECRET — store in .env)
    
    Add this DNS-TXT record to your domain:
      ${dnsTxt}
    
    Manifest signature: ${signature}
    
    To verify: npx webmcp-verify ${args.domain}
  `);
  
  return { publicKeyHex: toHex(publicKey), privateKeyHex: toHex(privateKey), dnsTxtRecord: dnsTxt, manifestSignature: signature };
}

// CLI entry
// $ npx webmcp-sign store.alex-coffee.com
```

### 5.4 The verifier CLI

```bash
$ npx webmcp-verify store.alex-coffee.com

✓ Resolving DNS-TXT _webmcp.store.alex-coffee.com...
✓ Found pubkey: 0x...
✓ Fetching .well-known/webmcp.json...
✓ Verifying ed25519 signature...
✓ All checks passed.
```

### 5.5 The README-deployment.md reference (emitted)

```markdown
# Deploying your WebMCP

## Quick start (Vercel)

1. Place .well-known/webmcp.json in your `public/` directory
2. Add to `pages/api/webmcp.ts`:
   ```typescript
   import { server } from '../../src/webmcp-server';
   export default server.toNextApiHandler();
   ```
3. Deploy: `vercel --prod`
4. Run: `npx webmcp-sign your-domain.com`
5. Add the DNS-TXT record from step 4
6. Verify: `npx webmcp-verify your-domain.com`

## Cloudflare Workers
... (similar instructions)

## Node.js
... (similar instructions)
```

---

## §6 — Acceptance Criteria

### 6.1 Backend

| ID | Criterion | Test |
|---|---|---|
| **BE-MA-1** | ZIP download endpoint returns valid 4-file ZIP | curl + unzip test |
| **BE-MA-2** | Emitted `webmcp-server.ts` compiles in TypeScript strict mode | tsc --noEmit |
| **BE-MA-3** | Server runs on all 5 runtimes (Node/Bun/Deno/CF Workers/Vercel) | manual deploy test on each |
| **BE-MA-4** | `paidTool({ price: 0n })` returns 200 free | E2E smoke |
| **BE-MA-5** | `paidTool({ price: 10_000n })` returns 402 → after payment, 200 | E2E smoke with test wallet |

### 6.2 Frontend

| ID | Criterion | Test |
|---|---|---|
| **FE-MA-1** | "Download ZIP" button triggers <2s download | manual test |
| **FE-MA-2** | Generated bundle filename includes domain + timestamp | inspection test |
| **FE-MA-3** | Modal shows "Run `npx webmcp-sign your-domain.com` next" with copy button | UI test |

### 6.3 Signing CLI

| ID | Criterion | Test |
|---|---|---|
| **CLI-MA-1** | `npx webmcp-sign store.alex-coffee.com` succeeds in <10s | smoke test |
| **CLI-MA-2** | Generates valid ed25519 keypair | `@noble/ed25519` validates |
| **CLI-MA-3** | DNS-TXT record format matches RFC 1035 | DNS validator |
| **CLI-MA-4** | `npx webmcp-verify` validates signature successfully | smoke test |

### 6.4 End-to-end

| ID | Criterion | Test |
|---|---|---|
| **E2E-MA-1** | Pham deploys to phamnim.dev/test-mode-a, agent fetches manifest, invokes free tool, succeeds | manual flow |
| **E2E-MA-2** | Same flow with paid tool: agent gets 402, signs payment via n-payment, retries, gets 200 | manual flow with test wallet |
| **E2E-MA-3** | 100% USDC of paid tool flows to phamnim's `payTo` (no platform fee) | on-chain verification |

---

## §7 — Release Plan

Days 11-14 of master sprint, parallel with A2 + A3:

- Day 11 (Mon Aug 18): ZIP download endpoint + emit refinement (~3h)
- Day 12 (Tue Aug 19): Signing CLI implementation (~4h)
- Day 13 (Wed Aug 20): Verifier CLI + DNS-TXT validation (~3h)
- Day 14 (Thu Aug 21): E2E smoke on phamnim.dev/test-mode-a (~2h)

**Day-14 ship-gate**: all 4 BE + 3 FE + 4 CLI + 3 E2E = 14 acceptance criteria pass.

---

## §8 — Open Questions / Out of Scope

### 8.1 Open questions

| Q | Decision |
|---|---|
| Bundle includes example `.env.example`? | YES |
| Bundle includes minimal Dockerfile? | NO Day-1 (Day-30 if requested) |
| Custom domain branding (e.g., `mcp.alex-coffee.com`)? | NO Day-1 (Day-90) |
| Auto-deploy via Vercel "Deploy" button? | NO Day-1 (Day-60 if Vercel partnership) |

### 8.2 Out of scope

- ❌ Auto-deploy buttons (Day-60)
- ❌ Multi-server clustering (Day-180)
- ❌ Backup signing keys / rotation (Day-90)
- ❌ Client-side wallet integration in browser bundle (Day-60)

End of Mode A sub-PRD.
