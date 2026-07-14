---
source: https://wormhole.com/docs/products/token-transfers/native-token-transfers/overview/
type: url
title: Native Token Transfers Overview | Wormhole Docs
chunk: 1
total_chunks: 1
heading_path: []
content_hash: ea0aeff4b745f8aca577d7bed28982cd6ab21ef7e0a53c4afdeb21825c02f353
ingested_at: 2026-06-06T05:48:56.451Z
---

Skip to content
Get Started
Deployment Guides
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
-->   Overview
Copy page  View page in Markdown Download page in Markdown Open in ChatGPT  Open in Claude
Native Token Transfers Overview＃
Native Token Transfers (NTT) provides an adaptable framework for transferring your native tokens across different blockchains. Unlike traditional wrapped assets, NTT maintains your token's native properties on every chain. This ensures that you retain complete control over crucial aspects, such as metadata, ownership, upgradeability, and custom features.
Key Features＃
Control and customization: Ensure ownership and configurable access controls, permissions, and thresholds, preventing unauthorized calls.
Advanced rate limiting: Set rate limits per chain and period to prevent abuse, manage network congestion, and control deployments.
Global accountant: Ensures the amount burned and transferred on chains never exceeds the amount of tokens minted.
No wrapped tokens: Tokens are used directly within their native ecosystem, eliminating intermediary transfer steps.
Deployment Models＃
NTT offers two operational modes for your existing tokens:
Hub-and-spoke: Locks tokens on a central "hub" chain and mints equivalents on "spoke" chains, maintaining the total supply on the hub. It's ideal for integrating existing tokens onto new blockchains without altering their original contracts. A wethUnwrap variant is available for bridging native gas tokens (e.g., ETH) on EVM chains.
Burn-and-mint: Burns tokens on the source chain and mints new ones on the destination, distributing the total supply across multiple chains. It's best suited for new token deployments or projects willing to upgrade existing contracts for a truly native multichain token.
Supported Token Standards＃
Native Token Transfers primarily support ERC-20 tokens, the most widely used standard for fungible assets on Ethereum and other EVM-compatible chains, including ERC-20 Burnable tokens, which can be burned on the source chain during cross-chain transfers when required. It also supports fungible SPL tokens on SVM-supported chains for secure cross-chain transfers.
The NttManager is a contract that oversees the secure and reliable transfer of native tokens across supported blockchains. It leverages the standard IERC20 interface and OpenZeppelin’s SafeERC20 library to interact with these tokens securely across chains.
NTT does not currently support non-fungible tokens (NFTs) or multi-token standards like ERC-1155. Support is limited to ERC-20 tokens.
Deployment Process＃
Here's a breakdown of the key steps involved when deploying NTT:
Prepare tokens: Ensure your ERC-20 or SPL tokens are ready.
Choose deployment model: Choose your cross-chain token model: either burn-and-mint or hub-and-spoke.
Initialization: Specify target chains and token details, and set up your CLI environment if using it.
Deploy contracts: Deploy NTT Manager contracts to all selected chains, confirming transactions and covering gas fees.
Finalize configurations: Grant minting authority, configure rate limits, establish peer manager connections (bilateral via setPeer / set_peer; local configuration, no cross-chain message), and assign administrative roles.
Monitor and maintain: Verify deployment, monitor total supply with the Global Accountant, and adjust configurations as needed.
Use Cases＃
Cross-Chain Swaps and Liquidity Aggregation
Native Token Transfers: Transmits native assets across chains.
Connect: Manages user-friendly asset transfers.
Queries: Acquires real-time prices for optimal trade execution.
Borrowing and Lending Across Chains
Native Token Transfers: Moves collateral as native assets.
Messaging: Propagates loan requests and liquidations across chains.
Queries: Retrieves interest rates and asset prices in real-time.
Gas Abstraction
Native Token Transfers: Facilitates native token conversion for gas payments.
Messaging: Sends gas fee payments across chains.
Cross-Chain Payment Widgets
Native Token Transfers: Ensures direct, native asset transfers.
Connect: Facilitates seamless payments in various tokens.
Cross-Chain Staking
Native Token Transfers: Transfers staked assets natively between networks.
Messaging: Moves staking rewards and governance signals across chains.
Coordinated Asset Launches
Native Token Transfers: Delivers canonical tokens to the destination chain from day one.
Sunrise: Coordinates bridging, liquidity seeding, and DEX integration on top of NTT so assets arrive tradable across major venues immediately.
Next Steps＃
Follow these steps to get started with NTT:
Get Started with NTT
Start your journey with Wormhole's NTT by learning to install its CLI, deploy test tokens, and set up it's initial structure for seamless token movement.
Deploy NTT
Use these resources to deploy NTT across supported chains:
→ Deploy to EVM
→ Deploy to SVM
Customize NTT
Configure crucial operational and security settings for NTT:
→ Access control
→ Rate limits
Last update: June 5, 2026
| Created: June 5, 2026
