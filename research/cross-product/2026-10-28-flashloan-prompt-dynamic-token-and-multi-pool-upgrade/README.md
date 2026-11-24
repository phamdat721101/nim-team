# Flashloan Prompt Dynamic Token & Multi-Pool Upgrade Analysis — 2026-10-28

Takeaways: Solves both prompt v4 bottlenecks by (1) introducing dynamic token mover discovery via `flashloan_get_token_movers` to replace static WETH/USDC lock-in, and (2) upgrading to 1-token multi-pool cross-venue routing (Aerodrome, Uniswap, PancakeSwap), collapsing fee tolls from 40 bps to 6 bps and activating the dynamic route split solver and atomic REVM simulator.

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Executive summary and scorecard |
| [01-mcp-token-discovery-and-multi-pool-mechanics.md](./01-mcp-token-discovery-and-multi-pool-mechanics.md) | Dynamic token pipeline, cross-venue spread ranking, and fee barrier math |
| [02-prompt-v5-complete-specification.md](./02-prompt-v5-complete-specification.md) | Drop-in upgrade specification for `/prompt/flashloan-prompt.md` |
| [03-lessons-and-memory.md](./03-lessons-and-memory.md) | Institutional lessons, memory proposals, and workrule compliance |
| [evidence/](./evidence/) | Spec compilation, verification checks, and memory receipts |

Locked sentence: Dynamic token discovery via MCP movers and 1-token multi-pool cross-DEX routing eliminate static input blocks and activate atomic flashloan arbitrage.
