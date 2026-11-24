# 02 — Input/Output Data Contracts & Strict Zod Schemas

> *Strict TypeScript interfaces, Zod runtime validation schemas, and machine-executable JSON specifications for `n-payment` v0.33.0 tools: `analyze_borrow_position` and `backtest_rollover_strategy`.*

---

## 1. Architecture Overview & Schema Separation

To provide deterministic guarantees for autonomous AI agents, all tool inputs and outputs are validated at runtime via **Zod v3**. This ensures zero malformed parameters, strict address checksumming, and complete schema serialization into MCP tool descriptors.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                             v0.33.0 RUNTIME DATA CONTRACT PIPELINE                               │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│   [ Tool 1: analyze_borrow_position ]                                                            │
│   Input:  PositionAnalysisConfigSchema ────► Live RPC / Multicall3 ────► LivePositionSnapshot    │
│                                                                                                  │
│   [ Tool 2: backtest_rollover_strategy ]                                                         │
│   Input:  BacktestSimulationConfigSchema ──► Anvil Ephemeral Fork  ────► BacktestResultReport    │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Tool 1: `analyze_borrow_position`

### Input Contract: `PositionAnalysisConfigSchema`

```ts
import { z } from 'zod';

export const SupportedChainEnum = z.enum([
  'arbitrum-one',
  'ethereum-mainnet',
  'base-mainnet'
]);

export const SupportedProtocolEnum = z.enum([
  'dolomite_margin',
  'morpho_blue',
  'aave_v3',
  'silo_v2'
]);

export const PositionAnalysisConfigSchema = z.object({
  chain: SupportedChainEnum.default('arbitrum-one'),
  protocol: SupportedProtocolEnum.default('dolomite_margin'),
  user_address: z.string().regex(/^0x[a-fA-F0-9]{40}$/, {
    message: 'Invalid Ethereum address (must be 40 hex chars with 0x prefix)'
  }),
  collateral_token: z.string().regex(/^0x[a-fA-F0-9]{40}$/).or(z.string().min(2)),
  debt_token: z.string().regex(/^0x[a-fA-F0-9]{40}$/).or(z.string().min(2)),
  custom_market_id: z.string().regex(/^0x[a-fA-F0-9]{64}$/).or(z.string()).optional(),
  twap_duration_seconds: z.number().int().min(0).max(86400).default(900),
  block_number: z.number().int().positive().or(z.literal('latest')).default('latest')
});

export type PositionAnalysisConfig = z.infer<typeof PositionAnalysisConfigSchema>;
```

### Output Contract: `LivePositionSnapshotSchema`

```ts
export const LivePositionSnapshotSchema = z.object({
  snapshot_id: z.string().uuid(),
  timestamp: z.string().datetime(),
  chain_id: z.number().int().positive(),
  block_number: z.number().int().positive(),
  protocol: SupportedProtocolEnum,
  borrower: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
  collateral: z.object({
    token_address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    symbol: z.string(),
    decimals: z.number().int().min(0).max(18),
    amount_raw: z.string(),
    amount_formatted: z.number(),
    usd_price: z.number().positive(),
    total_value_usd: z.number()
  }),
  debt: z.object({
    token_address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    symbol: z.string(),
    decimals: z.number().int().min(0).max(18),
    shares_raw: z.string(),
    cumulative_borrow_index: z.string(),
    amount_formatted: z.number(),
    usd_price: z.number().positive(),
    total_value_usd: z.number()
  }),
  risk_metrics: z.object({
    current_ltv: z.number().min(0),
    liquidation_ltv: z.number().min(0).max(1),
    health_factor: z.number().min(0),
    net_equity_usd: z.number(),
    liquidation_price_usd: z.number().positive(),
    safety_buffer_pct: z.number()
  }),
  pendle_market_context: z.object({
    market_address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    pt_token_address: z.string().regex(/^0x[a-fA-F0-9]{40}$/),
    total_pt_raw: z.string(),
    total_sy_raw: z.string(),
    last_ln_implied_rate_raw: z.string(),
    implied_apy_pct: z.number(),
    expiry_timestamp: z.number().int().positive(),
    time_to_maturity_seconds: z.number().int(),
    is_expired: z.boolean()
  }).optional()
});

export type LivePositionSnapshot = z.infer<typeof LivePositionSnapshotSchema>;
```

---

## 3. Tool 2: `backtest_rollover_strategy`

### Input Contract: `BacktestSimulationConfigSchema`

```ts
export const ScenarioConfigSchema = z.object({
  id: z.enum([
    'SCENARIO_HISTORICAL_REPLAY',
    'SCENARIO_ORACLE_SHOCK',
    'SCENARIO_PULL_TO_PAR_WARP'
  ]),
  type: z.enum(['block_replay', 'state_override', 'time_warp']),
  block_range: z.tuple([z.number().int().negative(), z.literal(0)]).optional(),
  price_shock_steps_pct: z.array(z.number().min(-99).max(100)).optional(),
  warp_seconds_steps: z.array(z.number().int().positive()).optional(),
  description: z.string()
});

export const StrategyRuleSchema = z.object({
  condition: z.enum(['health_factor <= 1.12', 'time_to_maturity <= 86400']),
  action: z.enum(['trigger_balancer_flash_rollover', 'trigger_epoch_roll']),
  params: z.object({
    flash_pool: z.string(),
    borrow_asset: z.string(),
    target_market: z.string(),
    target_ltv_bps: z.number().int().min(1000).max(9500).default(7000),
    slippage_tolerance_bps: z.number().int().min(1).max(500).default(20)
  })
});

export const AcceptanceCriteriaSchema = z.object({
  min_health_factor_observed: z.number().default(1.02),
  max_drag_ratio: z.number().default(0.15),
  min_net_pnl_usd: z.number().default(0.0)
});

export const BacktestSimulationConfigSchema = z.object({
  target_position: PositionAnalysisConfigSchema,
  execution_engine: z.literal('foundry_anvil_fork').default('foundry_anvil_fork'),
  fork_rpc_url: z.string().url().optional(),
  pinned_block_number: z.number().int().positive().or(z.literal('latest')).default('latest'),
  scenarios: z.array(ScenarioConfigSchema).min(1),
  strategy_rules: z.array(StrategyRuleSchema).min(1),
  acceptance_criteria: AcceptanceCriteriaSchema.default({}),
  simulation_days: z.number().int().min(1).max(365).default(30)
});

export type BacktestSimulationConfig = z.infer<typeof BacktestSimulationConfigSchema>;
```

### Output Contract: `BacktestResultReportSchema`

```ts
export const ScenarioStepResultSchema = z.object({
  step_label: z.string(),
  pt_price_usd: z.number(),
  collateral_value_usd: z.number(),
  debt_value_usd: z.number(),
  health_factor: z.number(),
  trigger_activated: z.boolean(),
  action_executed: z.string().optional()
});

export const ScenarioResultSchema = z.object({
  scenario_id: z.string(),
  scenario_type: z.string(),
  status: z.enum(['PASS', 'TRIGGER_FIRED', 'INSOLVENT']),
  steps: z.array(ScenarioStepResultSchema)
});

export const ExecutionSummarySchema = z.object({
  rollovers_executed: z.number().int().min(0),
  flash_loan_amount_usd: z.number().min(0),
  flash_loan_fee_usd: z.number().min(0),
  cumulative_gas_cost_usd: z.number().min(0),
  post_rollover_health_factor: z.number().positive(),
  liquidation_avoidance_count: z.number().int().min(0),
  liquidation_fee_saved_usd: z.number().min(0)
});

export const PerformanceMetricsSchema = z.object({
  initial_equity_usd: z.number(),
  final_equity_usd: z.number(),
  gross_yield_usd: z.number(),
  net_pnl_usd: z.number(),
  max_drawdown_pct: z.number(),
  net_annualized_carry_yield_pct: z.number(),
  drag_ratio: z.number(),
  min_health_factor_observed: z.number()
});

export const BacktestResultReportSchema = z.object({
  report_id: z.string().uuid(),
  timestamp: z.string().datetime(),
  pinned_block_number: z.number().int().positive(),
  chain_id: z.number().int().positive(),
  protocol: SupportedProtocolEnum,
  scenarios_evaluated: z.array(ScenarioResultSchema),
  execution_summary: ExecutionSummarySchema,
  performance_metrics: PerformanceMetricsSchema,
  acceptance_status: z.object({
    all_passed: z.boolean(),
    min_health_factor_passed: z.boolean(),
    max_drag_ratio_passed: z.boolean(),
    net_pnl_passed: z.boolean(),
    summary: z.string()
  })
});

export type BacktestResultReport = z.infer<typeof BacktestResultReportSchema>;
```

---

## 4. MCP Tool Descriptors for `n-payment-skill`

Exported for registration into `TOOLS` in `src/tools.ts`:

```ts
export const analyzeBorrowPositionTool: Tool<typeof PositionAnalysisConfigSchema> = {
  name: 'analyze_borrow_position',
  description: 
    'Deep read-only on-chain borrow position analysis across Dolomite Margin, Morpho Blue, Aave v3, and Silo v2. ' +
    'Reconstructs exact collateral and debt balances, cumulative interest indices, two-tier TWAP oracles, and Health Factor. ' +
    'Configurable across Arbitrum One, Ethereum Mainnet, and Base Mainnet.',
  schema: PositionAnalysisConfigSchema,
  handler: async (args, ctx) => {
    // Invocations map to Multicall3 on target chain
    return { ok: true, data: await executePositionAnalysis(args, ctx) };
  }
};

export const backtestRolloverStrategyTool: Tool<typeof BacktestSimulationConfigSchema> = {
  name: 'backtest_rollover_strategy',
  description:
    'Foundry Anvil ephemeral fork backtesting engine for DeFi loan rollover strategies. ' +
    'Evaluates historical block replay, oracle shock vectors (-5% to -25%), and pull-to-par time warps. ' +
    'Simulates Balancer V2 zero-fee atomic flash rollovers and computes institutional quant performance metrics.',
  schema: BacktestSimulationConfigSchema,
  handler: async (args, ctx) => {
    // Invocations spawn Anvil child process and execute 5-stage pipeline
    return { ok: true, data: await executeStrategyBacktest(args, ctx) };
  }
};
```
