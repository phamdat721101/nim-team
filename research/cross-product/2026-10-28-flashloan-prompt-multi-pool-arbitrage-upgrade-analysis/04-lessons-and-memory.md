# Lessons Learned, Workrule Alignment & Institutional Memory

---

## Institutional Lessons

1. **2-Pool Same-DEX Arbitrage is Structurally Flawed at Rest**:
   Evaluating two pools of the same asset pair on the same DEX (Uniswap v3 5 bp vs 30 bp) guarantees a fee barrier (40 bps) that exceeds resting price divergence. Real flashloan arbitrage requires **multi-venue cross-DEX routing** or **triangular multi-hop paths**.
2. **Verified Environment Defaults Prevent Input Paralysis**:
   Prompts that stop when operator inputs are omitted force autonomous sentinels into `INPUT_BLOCKED` loops. Pre-binding verified default assets (USDC, WETH), lender profiles, and conservative caps unlocks autonomous research without compromising risk.
3. **Force-Trade Must Map to Minimal Positive Solvency**:
   Operator directives such as "force trade" cannot break atomic loan repayment. They must be translated into minimal positive solvency mode ($>0 net profit covering fees and gas), allowing trades with razor-thin margins to execute safely.

---

## Workrule Compliance

- **WR-01 (SOLID & Single Responsibility)**: Clear separation between multi-pool discovery, split sizing, simulation, and execution.
- **WR-02 (No Repeated Mistakes)**: Solves the resting deficit and input-blocked paralysis observed across Base R70-R76.
- **WR-03 (Essential Files Only)**: Self-contained research artifacts following repository conventions.
- **WR-05 (Deterministic & Secret-Free)**: Pure read-only MCP analysis; zero private keys or credentials.
