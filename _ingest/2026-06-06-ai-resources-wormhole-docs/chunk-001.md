---
source: https://wormhole.com/docs/ai-resources/ai-resources/
type: url
title: AI Resources | Wormhole Docs
chunk: 1
total_chunks: 1
heading_path: []
content_hash: 417d0b787b715173c0f29cb4ce94c4e74697d042fd6ec7e8d91a8991ea027dee
ingested_at: 2026-06-06T05:48:56.447Z
---

Skip to content
Configuration
Concepts
FAQs
Reference
Transceivers
Wrapped Token Transfers
Tutorials
Concepts
FAQs
Reference
Portal Bridge
Connect
Guides
Tutorials
Concepts
FAQs
Reference
Settlement
FAQs
Reference
Messaging
Interact with Core Contracts
Query NTT Data and Transfers
Concepts
Tutorials
Reference
Reference
Protocol
Infrastructure Guides
Developer Tools
Wormhole CLI
Wormholescan Explorer
Wormholescan API
Reference
AI Resources
Page Actions      Edit this page
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
-->       Was this helpful?
Thanks for your feedback!
Thanks for your feedback! Help us improve this page by submitting additional feedback.
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to
deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:
The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.
THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.
-->   AI Resources＃
Wormhole provides files to make documentation content available in a structure optimized for use with large language models (LLMs) and AI tools. These resources help build AI assistants, power code search, or enable custom tooling trained on Wormhole's documentation.
How to Use These Files＃
Quick navigation: Use llms.txt to give models a high-level map of the site.
Lightweight context: Use site-index.json for smaller context windows or when you only need targeted retrieval.
Full content: Use llms-full.jsonl for large-context models or preparing data for RAG pipelines.
Focused bundles: Use category files (e.g., basics.md, reference.md) to limit content to a specific theme or task for more focused responses.
These AI-ready files do not include any persona or system prompts. They are purely informational and can be used without conflicting with your existing agent or tool prompting.
Access LLM Files＃
Category Description File Actions
Index Markdown URL index for documentation pages, links to essential repos, and additional resources in the llms.txt standard format. llms.txt  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Site index (JSON) Lightweight site index of JSON objects (one per page) with metadata and content previews. site-index.json  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Full site contents (JSONL) Full content of documentation site enhanced with metadata. llms-full.jsonl  Copy file  Download file in Markdown Open in ChatGPT  Open in Claude
Basics Wormhole's architecture, security, and core components to help understand how the protocol works. basics.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
NTT All NTT docs, including architecture, deployment guides, CLI usage, and configuration for EVM and Solana. ntt.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Connect Setup, features, and configuration details for integrating the Connect widget into your dApp. connect.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
WTT Architecture overview, transfer flows, and smart contract methods for cross-chain token transfers using WTT. wtt.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Settlement Architecture, integration guides, and setup instructions for building on the Wormhole Settlement protocol. settlement.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Executor Guides and reference for using the Executor shared execution framework to deliver Wormhole messages across chains. executor.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
MultiGov Architecture, deployment steps, and upgrade instructions for multichain governance on EVM and Solana. multigov.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Queries Guides for using the Wormhole Query SDK and Proxy to construct, test, and verify on-chain data queries across chains. queries.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Transfer Comprehensive documentation for Wormhole transfer products. transfer.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
TypeScript SDK Docs for working with VAAs, payloads, and cross-chain message structures using the TypeScript SDK. typescript-sdk.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Solidity SDK Docs for integrating Wormhole in Solidity, including contract interfaces, examples, and cross-chain messaging patterns. solidity-sdk.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
CCTP Guides and reference for sending USDC across chains using Circle's CCTP and the Wormhole messaging protocol. cctp.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Reference Reference details such as chain IDs, contract addresses, and finality levels. reference.md  Copy file  View file in Markdown Download file in Markdown Open in ChatGPT  Open in Claude
Note
The llms-full.jsonl file may exceed the input limits of some language models due to its size. If you encounter limitations, consider using the smaller site-index.json or category bundle files instead.
Last update: June 5, 2026
| Created: June 5, 2026
