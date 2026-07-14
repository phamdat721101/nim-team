# 01 · Bug Diagnosis — 6 Structural Causes

> Source-cited diagnosis of *why detection results return same things for all site*.

## The user's observation (verified)

For ANY non-web3 site (e.g., `https://example.com`, `https://news.ycombinator.com`, `https://wikipedia.org`), `scan(url)` returns:

```json
{
  "url": "https://example.com",
  "scannedAt": "2026-06-20T...",
  "primitives": [
    { "name": "wallet.connect",     "detected": false, "confidence": 0, "evidence": [] },
    { "name": "wallet.disconnect",  "detected": false, "confidence": 0, "evidence": [] },
    { "name": "chain.switch",       "detected": false, "confidence": 0, "evidence": [] },
    { "name": "tx.send",            "detected": false, "confidence": 0, "evidence": [] },
    { "name": "tx.signMessage",     "detected": false, "confidence": 0, "evidence": [] },
    { "name": "tx.signTypedData",   "detected": false, "confidence": 0, "evidence": [] },
    { "name": "payment.send",       "detected": false, "confidence": 0, "evidence": [] },
    { "name": "payment.x402",       "detected": false, "confidence": 0, "evidence": [] },
    { "name": "swap.execute",       "detected": false, "confidence": 0, "evidence": [] },
    { "name": "lend.deposit",       "detected": false, "confidence": 0, "evidence": [] },
    { "name": "lend.borrow",        "detected": false, "confidence": 0, "evidence": [] },
    { "name": "lend.repay",         "detected": false, "confidence": 0, "evidence": [] },
    { "name": "nft.buy",            "detected": false, "confidence": 0, "evidence": [] },
    { "name": "nft.list",           "detected": false, "confidence": 0, "evidence": [] },
    { "name": "nft.transfer",       "detected": false, "confidence": 0, "evidence": [] },
    { "name": "bridge.send",        "detected": false, "confidence": 0, "evidence": [] },
    { "name": "dao.vote",           "detected": false, "confidence": 0, "evidence": [] },
    { "name": "stake.deposit",      "detected": false, "confidence": 0, "evidence": [] },
    { "name": "stake.withdraw",     "detected": false, "confidence": 0, "evidence": [] },
    { "name": "reputation.read",    "detected": false, "confidence": 0, "evidence": [] }
  ],
  "walletAdapter": "unknown",
  "chains": [],
  "durationMs": 800,
  "genericTools": []
}
```

**Same shape for every non-web3 site.** Even for many web3 sites (Cause B). The portal page at `apps/portal/src/app/page.tsx:208-225` then renders this as 15 unchecked checkboxes — same UI for every site. **The bug is structural, not configuration.**

## Cause A · 15 detectors are all crypto-specific patterns

**Source**: `packages/scanner/src/detectors.ts:31-185`.

Every detector requires crypto-specific signals:

| Detector | What it requires | Source line |
|---|---|---|
| `wallet.connect` | imports of `wagmi`, `@privy-io/react-auth`, `@walletconnect/sign-client`, `@rainbow-me/rainbowkit`, `ethers`, `viem` OR patterns `useConnect(`, `ConnectButton`, `WalletConnectModal`, `Web3Modal`, `BrowserProvider` | line 31-37 |
| `wallet.disconnect` | `useDisconnect(`, `disconnect()` | line 41-43 |
| `chain.switch` | `wallet_switchEthereumChain`, `switchChain(`, `chains: [` | line 47-50 |
| `tx.send` | `eth_sendTransaction`, `sendTransaction(`, `writeContract(` | line 52-55 |
| `tx.signMessage` | `personal_sign`, `signMessage(` | line 57-59 |
| `tx.signTypedData` | `eth_signTypedData`, `signTypedData(`, `EIP712`, `EIP-712` | line 61-63 |
| `payment.send` | `0xa9059cbb` (ERC-20 transfer selector) OR `USDC` / `USDT` / `RLUSD` | line 65-67 |
| `payment.x402` | `402 Payment Required`, `X-PAYMENT`, `x402-USDC`, `@phamnim/n-payment` | line 69-71 |
| `swap.execute` | Uniswap router addresses (`0xe592...`, `0x68b34...`, `0x9008d...`, `0xd9e1c...`) OR `exactInputSingle`, `swapExactTokensFor*`, `UniswapV[23]`, `@uniswap/sdk` | line 73-83 |
| `lend.deposit` | Aave addresses (`0x87870b...`, `0x794a61...`, `0xc3d688...`) OR `@aave/contract-helpers`, `AavePool`, `0x617ba037`, `supply(address,uint256` | line 85-95 |
| `lend.borrow` | `borrow(address,uint256,uint256`, `0xa415bcad`, `@aave/contract-helpers` | line 97-99 |
| `lend.repay` | `repay(address,uint256,uint256`, `0x573ade81` | line 101-103 |
| `nft.buy` | Seaport addresses (`0x0000...adc04c56bf30ac9d3c0aaf14dc`) OR `Seaport`, `fulfillBasicOrder`, `fulfillAdvancedOrder`, `@opensea/seaport`, `0xfb0f3ee1` | line 105-115 |
| `nft.list` | `createListing`, `setApprovalForAll(`, `0xa22cb465` | line 117-119 |
| `nft.transfer` | `safeTransferFrom(address,address`, `0x42842e0e`, `0xb88d4fde` | line 121-123 |
| `bridge.send` | LayerZero/Wormhole/Across addresses + `@layerzerolabs`, `@wormhole-foundation`, `lzReceive`, `lzSend`, `publishMessage`, `across-protocol`, `spokePool` | line 125-135 |
| `dao.vote` | `snapshot.org/#`, `snapshot.box/`, `tally.xyz/`, `castVote(`, `governanceTokenVote`, `0x56781388` | line 137-139 |
| `stake.deposit` | Lido/EigenLayer/RocketPool addresses + `stETH`, `EigenLayer`, `@lidofinance`, `rEth`, `0xa1903eab` | line 141-152 |
| `stake.withdraw` | `unstake(`, `claimWithdrawal(`, `requestWithdrawal(` | line 154-156 |
| `reputation.read` | `ERC-?8004`, `AgentVisa`, `getReputation(`, `agent-identity` | line 158-160 |

**Result**: a non-web3 site has 0 hits across all 15 detectors. Every site looks the same.

## Cause B · Regex on minified bundles is fragile

**Source**: `packages/scanner/src/index.ts:79-87` (`runDetector`).

Production dApps ship minified bundles. After minification:

```js
// Before (development source):
import { useConnect } from 'wagmi'
const { connect } = useConnect()
// → matches detector pattern: useConnect\(

// After (production minified bundle):
import{a as c}from"./wagmi.bundle.js"
const{e:t}=c.U()
// → does NOT match useConnect\( — variable renamed to `c.U()`
```

Even imports are obfuscated:
- `import { useConnect } from 'wagmi'` → `from"wagmi"` may survive (matches `imports: ['wagmi']`)
- But many bundlers (esbuild + rollup with `--minify` + tree-shaking) replace string literals or inline modules

**Verification**: scanner.test.ts only asserts `every((p) => !p.detected)` for an UNREACHABLE URL (line 7) — the tests don't exercise positive detection on real production dApps. False negatives on real dApps are uncaught.

## Cause C · Static-fetch returns minimal HTML for SPAs

**Source**: `packages/scanner/src/index.ts:13-31` (`fetchText` via `undici.request()`).

For React/Vue/Svelte SPAs, the response is typically:

```html
<!DOCTYPE html>
<html><head>
  <meta charset="utf-8">
  <title>Uniswap Interface</title>
  <link rel="manifest" href="/manifest.json">
  <script defer src="/static/js/main.abc123.js"></script>
</head><body>
  <noscript>You need to enable JavaScript</noscript>
  <div id="root"></div>
</body></html>
```

That's it. **No `<form>`, no router-driven links, no semantic structure, no JSON-LD.** The bundle URL extraction at `index.ts:33-46` then fetches `main.abc123.js` (10MB minified) and concatenates with the empty HTML. The corpus the LLM sees is mostly minified JS the LLM cannot read.

## Cause D · HTML DOM structure is never inspected

**Source**: `packages/scanner/src/analyze.ts:148-177` (`extract` and `extractLinks`).

The scanner does NOT use a DOM parser. No `cheerio`, no `linkedom`, no `node-html-parser`. Only raw regex extraction:

```ts
function extract(text: string, re: RegExp, max: number): string[] {
  // ... runs the regex up to `max` times
}

function extractLinks(html: string, max: number): { href: string; text: string }[] {
  const re = /<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  // ... extracts up to `max` <a href> matches
}
```

Result: even when HTML has rich structure, the scanner ignores:
- `<nav>`, `<header>`, `<main>`, `<article>`, `<section>`, `<aside>` (semantic HTML5)
- `aria-label`, `aria-describedby`, `aria-controls`, `role` attributes (accessibility tree = navigation hints for agents)
- `<button>` elements with `onclick` or `data-action` (interactive surfaces)
- `<input>`, `<select>`, `<textarea>` outside `<form>` (modern controlled-component React)
- `<a href>` with `data-*` attributes (e.g., `data-action="add-to-cart"`)
- `<dialog>`, `<details>`, `<summary>` (interactive disclosure)
- `<table>`, `<thead>`, `<tbody>` (data structure agents can reason about)
- Microdata (`itemscope`, `itemprop`)

These are exactly the structures an agent needs to navigate a site.

## Cause E · `navigator.modelContext.*` calls are NOT detected (the paradoxical bug)

**Source**: NO file in `packages/scanner/src/` — the feature does not exist.

The product's own SDK exposes `navigator.modelContext.registerTool({...})` as the imperative WebMCP primitive (per `packages/sdk/src/imperative/register.ts` + AGENTS.md + Rachel Lee's playlist talk). Yet the scanner has **zero detectors for sites that already implement WebMCP**. There is no:

- Pattern for `navigator\.modelContext\.registerTool\(`
- Pattern for `navigator\.webMCP\.registerTool\(` (Chrome 149-156 origin trial spec)
- Detection of `<form data-tool-name="...">` (declarative WebMCP syntax)
- Detection of `<script type="application/webmcp+json">` (alternative declarative)

**This is the most ironic bug**: the product cannot detect its own primitive in the wild. If a site already opted into WebMCP via this SDK, the scanner cannot tell. v0.3-emitted MCPs at the URL would be re-emitted from scratch instead of extended.

Per the Chrome 149-156 origin trial (Jun 9 2026), WebMCP-enabled sites are starting to ship in production. Our scanner can't detect them.

## Cause F · LLM `compressCorpus()` produces similar truncated output across sites

**Source**: `packages/scanner/src/analyze.ts:107-130` (`compressCorpus`).

```ts
function compressCorpus(input: AnalyzeInput): string {
  const chunks: string[] = [];
  const forms = extract(input.html, /<form\b[^>]*>[\s\S]*?<\/form>/gi, 10);
  if (forms.length) chunks.push('## Forms\n' + forms.join('\n---\n'));   // ← empty for SPAs
  const links = extractLinks(input.html, 30);
  if (links.length) chunks.push('## Links\n' + links.map(...).join('\n')); // ← empty for SPAs
  const jsonLd = extract(...);                                            // ← empty for SPAs
  if (jsonLd.length) chunks.push('## JSON-LD\n' + jsonLd.join('\n---\n'));
  const metas = extract(input.html, /<meta\b[^>]*\/?>/gi, 20);            // ← only OG tags
  if (metas.length) chunks.push('## Meta\n' + metas.join('\n'));
  if (input.scriptBundleSamples.length) {
    chunks.push('## Bundles (sampled)\n' + input.scriptBundleSamples.map((s) => s.slice(0, 2000)).join('\n---\n'));
    // ↑ first 2KB of each minified bundle = mostly garbled JS the LLM can't read
  }
  return chunks.join('\n\n').slice(0, MAX_INPUT_CHARS);   // hard cap 12K chars
}
```

For SPAs, the corpus is:
- Empty Forms section (Cause C)
- Empty Links section (Cause C)
- Empty JSON-LD section (Cause C)
- Identical `<meta>` patterns (OG title/description)
- 10KB of minified bundle text (LLM can't parse meaningfully)

**Truncated to 12K chars + same shape across SPAs → the LLM sees nearly identical input → returns nearly identical output.** Often `[]` because nothing useful to extract.

## Cross-cutting failure: detection ≠ translation

The 6 causes above mean:
1. **Detection fails to differentiate sites** (Causes A, B, C, D, E)
2. **Translation has no signal to work with** (Cause F)
3. **Result: every site looks identical to the agent**

The fix must address both layers. v0.3's PRD-A1 crawler (designed earlier today) addresses *page count* but not *page quality* — without v0.2.5 detection-quality fix, multi-page crawl just multiplies the same-looking-result bug.

## Summary table

| Cause | Code anchor | Affects | Severity |
|---|---|---|---|
| A · Crypto-only detectors | `detectors.ts:31-185` | All non-web3 sites | High |
| B · Regex on minified | `index.ts:79-87` | Real production web3 sites | Medium-High |
| C · Static-fetch SPAs | `index.ts:13-31` | All React/Vue/Svelte sites | High |
| D · No DOM inspection | `analyze.ts:148-177` | All sites | High |
| E · No WebMCP detection | (file missing) | WebMCP-enabled sites (paradoxical bug) | High |
| F · Generic corpus | `analyze.ts:107-130` | All sites' LLM analyze step | Medium-High |

**6 causes · 5-layer fix** (next files document each layer's PRD).
