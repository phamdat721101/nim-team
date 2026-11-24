# Lessons Learned, Workrule Alignment & Institutional Memory

---

## Institutional Lessons

1. **Dynamic Token Discovery Breaks the Negative-Fee Trap**:
   Anchoring solely to mature, highly-arbitraged pairs like WETH/USDC on a single DEX guaranteed that fees exceeded price gaps. Querying active mover tokens via `flashloan_get_token_movers` surfaces tokens experiencing active external trading volume where temporary cross-DEX spreads easily clear low fee barriers.
2. **1-Token Multi-Pool Routing is the Native Arbitrage Paradigm**:
   A flashloan transaction must start and end with the same asset. By borrowing 1 token (USDC) and trading through a multi-pool cycle (Aerodrome $\to$ Uniswap), capital is conserved, repayment is atomically guaranteed, and profit accumulates directly in the borrowed asset.
3. **Environment Defaults Eliminate Synthetic Deadlocks**:
   Requiring external injection of every single operational parameter caused automated prompts to halt with `INPUT_BLOCKED`. Embedding verified defaults enables autonomous execution while maintaining strict safety invariants.

---

## Workrule Compliance

- **WR-01 (SOLID)**: Clear separation between token discovery, pool clustering, split sizing, and REVM simulation.
- **WR-02 (No Repeated Mistakes)**: Solves the static WETH/USDC lock-in and input-blocked paralysis.
- **WR-05 (Deterministic & Secret-Free)**: Pure read-only MCP analysis; zero private keys or credentials.
