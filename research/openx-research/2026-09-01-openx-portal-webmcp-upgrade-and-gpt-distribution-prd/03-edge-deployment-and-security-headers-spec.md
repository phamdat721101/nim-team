# 03 — Edge Deployment & Security Headers Specification

**Date:** 2026-09-01  
**Topic:** [OpenX Research](../README.md)  
**Session:** `2026-09-01-openx-portal-webmcp-upgrade-and-gpt-distribution-prd`  
**Status:** Implementation Ready / Gstack Verified  

---

## 1. Edge Deployment Architecture

The OpenX Agent Portal is deployed directly to **Vercel** (or Netlify / Cloudflare Pages) as a modern Next.js 14 application. 

Crucially, **no code is deployed to OpenAI**. OpenAI's ChatGPT desktop application functions as an intelligent browser client that loads the live web application from our Vercel URL over HTTPS and discovers the tools exposed in `document.modelContext`.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                              Edge Deployment Architecture                              │
│                                                                                        │
│  [ Developer Git Repository ]                                                          │
│  ├── Push to main branch on GitHub                                                     │
│        │                                                                               │
│        ▼                                                                               │
│  [ Vercel / Netlify CI/CD Pipeline ]                                                   │
│  ├── Builds packages/agent-portal                                                      │
│  ├── Attaches Security Headers:                                                        │
│  │   • Origin-Agent-Cluster: ?1                                                        │
│  │   • Permissions-Policy: tools=(self)                                                │
│  ├── Serves static discovery manifest at:                                              │
│  │   • https://openx.ai/.well-known/webmcp.json                                        │
│        │                                                                               │
│        ▼                                                                               │
│  [ Production Edge Domain: https://openx.ai ]                                          │
│        ▲                                                                               │
│        │ (1. Visits URL in built-in browser)                                           │
│  [ OpenAI ChatGPT Desktop App / Codex Client ]                                         │
│        │ (2. Reads document.modelContext registered tools)                             │
│        ▼                                                                               │
│  [ Instant In-Tab Co-Browsing Active ]                                                 │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Security Headers Configuration

WebMCP requires strict origin process isolation to ensure AI tool execution cannot be tampered with or hijacked by third-party frames:

### 2.1. Vercel Configuration (`vercel.json`)

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Origin-Agent-Cluster",
          "value": "?1"
        },
        {
          "key": "Permissions-Policy",
          "value": "tools=(self)"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        }
      ]
    }
  ]
}
```

### 2.2. Next.js Configuration (`next.config.mjs`)

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Origin-Agent-Cluster',
            value: '?1',
          },
          {
            key: 'Permissions-Policy',
            value: 'tools=(self)',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

### 2.3. Netlify Configuration (`netlify.toml`)

```toml
[build]
  command = "pnpm build"
  publish = ".next"

[[headers]]
  for = "/*"
  [headers.values]
    Origin-Agent-Cluster = "?1"
    Permissions-Policy = "tools=(self)"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

---

## 3. Discovery Manifest: `/.well-known/webmcp.json`

To support automated crawler indexing and agent capability reflection, we publish a standardized discovery manifest at `public/.well-known/webmcp.json`:

```json
{
  "$schema": "https://webmachinelearning.github.io/webmcp/schema/manifest.v1.json",
  "name": "OpenX Agent Portal",
  "description": "The official management cockpit for autonomous AI agents — inspect live telemetry, manage capability skills, adjust credit pricing, and trigger cognitive Dream Cycles.",
  "version": "1.0.0",
  "entrypoint": "/studio",
  "auth": {
    "type": "wallet-session",
    "header": "x-wallet-address"
  },
  "tools": [
    { "name": "get_agent_overview", "mode": "read", "annotations": { "readOnlyHint": true } },
    { "name": "track_working_process", "mode": "read", "annotations": { "readOnlyHint": true } },
    { "name": "manage_agent_skills", "mode": "write", "annotations": { "readOnlyHint": false } },
    { "name": "update_credit_model", "mode": "write", "annotations": { "readOnlyHint": false } },
    { "name": "get_wallet_ledger", "mode": "read", "annotations": { "readOnlyHint": true } },
    { "name": "query_cognitive_memory", "mode": "read", "annotations": { "readOnlyHint": true } },
    { "name": "trigger_dream_cycle", "mode": "write", "annotations": { "readOnlyHint": false } },
    { "name": "navigate_studio_tab", "mode": "write", "annotations": { "readOnlyHint": false } }
  ]
}
```

---

## 4. Verification & Production Deployment Steps

1. **Deploy to Vercel:**
   ```bash
   cd packages/agent-portal
   vercel --prod
   ```
2. **Verify Headers:**
   ```bash
   curl -I https://openx.ai/studio
   # Must include:
   # Origin-Agent-Cluster: ?1
   # Permissions-Policy: tools=(self)
   ```
3. **Verify Manifest:**
   ```bash
   curl -s https://openx.ai/.well-known/webmcp.json | jq .
   ```
