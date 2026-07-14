# 02 — Video deep-dive: Pedro (Manifest) on MCP Apps

**Source:** YouTube `sAOBXCDiDOs` — "MCP Apps: primitives, distribution, why you should care." Brain-skill ingest at [`_ingest/2026-07-06-www-youtube-com-watch/`](../../../_ingest/2026-07-06-www-youtube-com-watch/), 1 chunk, 24 851 chars.

**Speaker:** Pedro, co-founder of Manifest (a.k.a. MnpAct, YC S25) — MCP vertical cloud company. Manifest ships:
- `mcp-use` — open-source SDKs for MCP servers/clients/agents. **8 million+ downloads**, **10 000+ GitHub stars**. Abstraction over the official SDKs.
- MCP Inspector — open-source local testing tool comparable to the official MCP Inspector.
- **Manifold Cloud (manifester.com)** — hosted platform: ship servers from GitHub repo, run tests, run submission compliance pre-checks, generate submission artifacts (screenshots, test cases), share with team.

---

## Section 1: The timeline

- **Nov 2024** — MCP launched by Anthropic.
- **May 2025** — Ido Salomon (with Liad Yosef) proposes **MCP UI** — MCP servers that return UI components.
- **Late 2025** — ChatGPT Apps SDK ships (interactive MCP apps). Character AI and Claude open MCP stores (design-partners-only initially).
- **Jan 26, 2026** — **MCP UI officially converted to MCP Apps** — the first official MCP extension (**SEP-1865**), co-authored by Anthropic + OpenAI.
- **2026 mid-year** — stores open to self-serve submission for everyone.

Pedro's frame: **"Two major things happened. First, MCP apps — MCP servers not only returning JSON. Second, and maybe even bigger, the stores opened. This is the moment to publish yours."**

---

## Section 2: How MCP Apps work — the 8 primitives

The model is in the host. Tools are in an MCP server. But now the server returns a **widget in a sandboxed iframe** rendered underneath the tool call. The iframe has bidirectional communication with the host.

### Primitive 1: Model context via `setState`

The widget can call `setState` (MCP Use syntax over the raw MCP Apps postMessage) to update what the model knows about UI state:

> "In the UI you can show whatever information you want... But the model doesn't really cannot really introspect in real time what is going on in the UI. But the protocol mandates this state or this setState primitive where you can update the state of the model with respect to the UI components."

**Direct HyperMove application:** the payment widget can `setState` after payment settles → model knows "payment confirmed, tx hash = 0xabc..., $0.01 USDC charged to wallet 0xdef..." and can continue the conversation with that fact grounded.

### Primitive 2: `send-follow-up-message`

The widget can send a message back to the model as if the user typed it:

> "Not only the interaction is 'I am a user, I have my chat interface, I see the UI, and I want to send another message.' From the UI element the UI widget that your tool returns, you can send messages back to the model."

Behavior varies:
- **Claude** — displays the message in the chat input; user has choice to send.
- **OpenAI** — sends directly, streams model response immediately.

**HyperMove application:** on the payment widget, a "Show my recent payments" button sends `follow-up-message: 'list my last 10 payments on Base'` — the model then calls another tool without the user retyping.

### Primitive 3: Streaming into the widget

Model streams input tokens into the tool arguments; the widget can consume the partial input and update the UI incrementally:

> "You can, for example, imagine like you could have a UI component that renders something like an SVG, and there is MCP MCP apps doing that. The Excalidraw MCP app is the coolest demo — it renders a diagram as tokens stream in."

**HyperMove application:** as the model composes a multi-chain payment ("pay 0.05 USDC on Base to alice.eth and 0.02 RLUSD on XRPL to bob.wallet"), the widget renders each hop as it comes.

### Primitive 4: Call other tools from within the widget

> "From the widget itself, you can call other tools. So first of all, you can call the tool in the tool that was originally called to gather other data, but from the UI, for example, you can have a button that triggers another tool call to gather additional data about what is there in the MCP server."

**HyperMove application:** "Confirm payment" button in the widget invokes `hypermove.settle` (a separate tool) after showing the payment preview.

### Primitive 5: Structured output separation — privacy-preserving

The killer primitive:

> "Sometimes what happens is you want your MCP server to return certain informations, but you want to not show the full information because maybe is there's private information that you don't want to give to the model providers. Therefore, you might want to redact that... You can return other outputs as well. As in normal MCP servers, the return of an MCP tool is a list of outputs of different types. You can imagine there is a structured output which is sent into the widget itself, and there is an additional output that can be sent directly to the model."

Pattern: **widget receives the sensitive data; model receives only a redacted summary.** Example: the widget shows a full credit-card form; the model sees only "The user is entering their card details in the widget above."

**HyperMove application:** wallet private key derivation, seed phrase entry, agent identity verification — none of that ever leaks to the LLM even when the widget handles it. This is the same architecture Apple Private Cloud Compute + Anthropic Confidential Inference build for compute; MCP Apps enables it at the UX layer.

### Primitive 6: Display modes

Widgets can render in three modes:
- **Inline** — underneath the tool call in the chat (default).
- **Fullscreen** — the entire chat becomes the widget with the input box overlaid.
- **Picture-in-picture** — floating widget while chat continues.

**HyperMove application:** the payment widget defaults to inline for a tip; fullscreen for a multi-step wallet-migration flow; picture-in-picture for a live-tracking payment status window.

### Primitive 7: Open external links

Widget can trigger `openExternalLink(url)` from within the sandbox — the host opens it in a real browser tab.

**HyperMove application:** "View on Basescan" / "View on Etherscan" links after a payment settles.

### Primitive 8: Theme sync

The widget listens to the host OS's dark/light theme and adapts automatically.

---

## Section 3: Live examples Pedro showed

- **Cursor + Pulsar MCP** — widget shows analytics chart of MCP server usage. Model reads the analytics; user sees the chart.
- **Claude + Excalidraw MCP** — user asks for a diagram; model calls `excalidraw.create`; widget shows the canvas; **tokens stream into the canvas in real-time as the model produces mermaid syntax** — Pedro calls this "one of the coolest animations around."
- **ChatGPT + Manifold analytics widget** — same as Pulsar but with better native rendering.

---

## Section 4: Client support (Jul 2026)

| Host | MCP Apps support | Widget rendering | Notes |
|---|---|---|---|
| **Claude Desktop** | ✅ Full | Sandboxed iframe | Also supports `send-follow-up-message` with user-approval flow |
| **Claude Cowork** | ✅ Full | Sandboxed iframe | Enterprise focus |
| **ChatGPT** (web + Codex) | ✅ Full | Sandboxed iframe | Best-in-class widget rendering per Pedro |
| **Cursor** (agent mode + side chat) | ✅ Full | Sandboxed iframe | |
| **VS Code Copilot** | ✅ Basic | Sandboxed iframe | |
| **Goose** | ✅ Basic | Sandboxed iframe | |
| **Others** (Windsurf, Continue, Amp) | Partial | Rendering incomplete | |

Pedro's tip: **use MCP Use's client-support detection API** (`ctx.host === 'claude-desktop'`, etc.) to fall back to text-only output when the client doesn't support MCP Apps, so the same MCP server works everywhere.

---

## Section 5: Distribution + discovery

### Store submission (all 3 self-serve as of Jul 2026)

- **ChatGPT Apps directory** — self-serve since Oct 6 2025. 800M+ ChatGPT users. Fastest acceptance turnaround per Pedro.
- **Claude Connectors Directory** — self-serve for Team + Enterprise Claude accounts since Nov 2026. Slower than ChatGPT ("going to take maybe a bit more on Claude for now").
- **Cursor MCP directory** — self-serve; native "Add to Cursor" one-click install button.

### The submission process

1. Link remote MCP server URL.
2. Store scans tools + arguments + annotations for correctness.
3. Store scans authentication (declares OAuth / API key / anonymous).
4. Store runs partial-automatic + partial-manual test cases (developer provides test prompts + screenshots).
5. Accepted → published to directory with one-click install URL.
6. Rejected → resubmit after fixes.

### Dynamic MCP discovery — the paradigm shift

> "It's very important that dynamic discovery of MCP server is happening. Today Claude is the only client that actually does this, but for all apps in the stores, when Claude is like assigned a task that doesn't have a specific tool to do, it will actually search in the MCP registry for the right connector to do the task. So imagine what this means for your particular product. All the people... more than billion active users which will manifest an intent directly in the chat and through the intelligence of the model, the model will choose what is the best connector. And if you're there, and you do your work to be the connector that is selected, this is going to be like a huge wave of high intent individuals that want to need your product and will find it dynamically and organically on those platforms."

Then the closing quote — the load-bearing frame for HyperMove:

> "In fact, just a few days ago, Paul Graham, the founder of Y Combinator, said, **'AI apps are the new browsers.'** And in this case, the AI apps are Claude Code, Codex, Claude Cowork. And I fully agree with this. If you think about it, Google Search in a way has been substituted by looking on ChatGPT. So now that we have connectors where you cannot only search, but you can also do stuff in the real world, all those operations are going to be moved to the chat as well. So in a way, I think that if AI apps are the new browsers, the ChatGPTs are the new websites. And as a website, they can return a UI with MCP apps. So, ship an MCP app. Thank you very much."

---

## Section 6: How Pedro builds an MCP App (MCP Use pattern)

```
mcp-server/
├── src/
│   └── server.ts           # MCP server constructor
├── resources/
│   └── payment-widget.tsx  # React component; auto-registered as UI resource
└── package.json
```

Server code:

```typescript
import { createServer } from '@mcp-use/server';
import { paymentWidget } from './resources/payment-widget';

const server = createServer({
  name: 'hypermove.dev',
  version: '0.4.0',
});

server.registerTool({
  name: 'pay',
  description: 'Pay a paid endpoint via x402.',
  inputSchema: { target: 'string' },
  handler: async ({ target }) => {
    const result = await fetch(target);
    return {
      widget: paymentWidget({ tx: result.txHash, amount: result.amount }),
      structuredContent: { txHash: result.txHash },  // model sees this
      redactedText: 'Payment confirmed, hash shown in widget'  // model sees this too
    };
  }
});
```

Widget file is a plain React component; MCP Use compiles it to HTML+CSS and links it to the tool automatically.

Bootstrap command: **`npx create-mcp-app`** — official Anthropic template. **Pedro emphasizes it multiple times.**

---

## Section 7: Direct implications for HyperMove

1. **Every HyperMove tool should return a widget** — payment progress, receipt, chain badge, agent identity, reputation, invoice.
2. **The 5 privacy primitive** (structured output separation) is the answer to enterprise concerns about wallet keys / seed phrases / KYC data being seen by the LLM. Widget handles it; model sees only "user completed payment in widget."
3. **Store submission is mandatory Q3 2026**, not optional. HyperMove is invisible in the emergent agentic-web browse-tree without it.
4. **Dynamic discovery favors specialization**. Base MCP is "Base wallet only." Coinbase Payments MCP is "Coinbase custody only." HyperMove's angle: "**Pay any web3 endpoint on any chain via x402**" is the widest intent-matcher for the class of prompts like "pay this API for me" / "settle this bill in stablecoin" / "hire an agent that costs $X."
5. **Manifest / mcp-use is the framework we should adopt** — 8M+ downloads is the largest install base for MCP server SDKs. Using their tooling makes submission compliance faster.
6. **Manifester.com is the compliance pre-check** — before submitting, run through their scan to catch policy issues. **Also consider Alpic.ai** (competing submission helper).

Pedro's product is a competitor to any "hosted MCP cloud" ambition HyperMove might have. But it is a **partner** for MCP server distribution — HyperMove hosts its own MCP, uses mcp-use as the SDK, uses Manifester for submission pre-check.

---

## Section 8: The 3 quotes to steal for Substack #19

1. *"AI apps are the new browsers. And ChatGPTs are the new websites. As a website, they can return a UI with MCP apps."* — Paul Graham via Pedro.
2. *"When Claude is assigned a task that doesn't have a specific tool to do, it will actually search in the MCP registry for the right connector to do the task."* — Pedro.
3. *"Personally, as a user of MCP, today I'm checking if a product has an MCP server and that's for me is like the most basic buying decision."* — Pedro.

These three sentences frame Substack #19: HyperMove is not a landing page for a payment SDK. HyperMove is the connector Claude / ChatGPT / Cursor pick when a user asks "pay this on-chain endpoint." If the connector doesn't exist, the user doesn't discover us. **Store submission + widget UI is the distribution channel.**
