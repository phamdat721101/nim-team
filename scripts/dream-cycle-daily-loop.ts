/**
 * scripts/dream-cycle-daily-loop.ts
 * ----------------------------------
 * Daily "learn and improve" loop for an agent registered on HyperMove MCP's
 * Dream Cycle, run inside nim-skill's harness (enforce mode + memory +
 * workrule + auto device authentication).
 *
 * One `runHarnessed()` call per Dream Cycle stage the harness can meaningfully gate:
 *   0. authenticate      -> ensures valid bearer token (env / local .nim/hypermove-auth.json / device auth)
 *   1. get_dream_stats   -> baseline BEFORE today's cycle (memories_count, last run's stage_summaries)
 *   2. submit_episodes   -> (optional) ingest new work episodes before dreaming
 *   3. start_dream       -> the actual learn step (budget-capped, preset-driven, payment-aware)
 *   4. get_dream_stats   -> AFTER, to measure delta (if dream started)
 *   5. query_dream       -> smoke-test that today's memories (if any) are retrievable
 *   6. get_wake_context  -> retrieve active constraints, preferences, rules & wake prompt
 *
 * nim-skill's role at each stage:
 *   - guard        : `harness.guard` on a skill defends within execute() calls (Zod/injection/rate).
 *   - enforcer     : `mode: 'strict'` in nim.json ensures malformed responses fail verification.
 *   - memory       : tracks rolling trend prior (`dream_delta`) and cumulative lifetime budget
 *                    prior (`cumulative_spend_usd`) in `.nim/dream-loop-memory.jsonl`.
 *   - monitor      : every run's trace appended to `.nim/traces.jsonl`.
 *   - workrule     : WR-06 tracked memory entry appended to `.nim/agent-support-log.md`.
 *
 * Usage:
 *   npx tsx scripts/dream-cycle-daily-loop.ts [--preset balanced] [--budget 0.10] [--total-budget-limit 5] [--force]
 */

import { runHarnessed, createWorkruleHelper, createMemoryHelper } from 'nim-skill';
import type { SkillContext, SkillDef } from 'nim-skill';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  getOrGenerateAuthToken,
  clearLocalToken,
  DEFAULT_HYPERMOVE_ORIGIN,
  DEFAULT_AUTH_FILE,
} from './hypermove-auth.js';

// ─── Config ─────────────────────────────────────────────────────────────────

const args = parseArgs(process.argv.slice(2));

const MCP_URL = process.env.HYPERMOVE_MCP_URL || (args['mcp-url'] ?? 'https://hypermove.duckdns.org/api/mcp');
const AGENT_ID = process.env.DREAM_AGENT_ID || (args['agent-id'] ?? 'bd-team-workspace-nim-dreamcycle');
const PRESET = (args.preset ?? 'balanced') as 'frugal' | 'balanced' | 'thorough';
const BUDGET_USD = Number(args.budget ?? '0.10');
const TOTAL_BUDGET_LIMIT_USD = Number(args['total-budget-limit'] ?? '5');
const AUTH_FILE = args['auth-file'] ?? DEFAULT_AUTH_FILE;

function parseArgs(argv: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        out[key] = 'true';
      } else {
        out[key] = next;
        i++;
      }
    }
  }
  return out;
}

/** Derive origin URL from MCP endpoint */
function deriveOrigin(url: string): string {
  return url.replace(/\/api\/mcp\/?$/, '').replace(/\/mcp\/?$/, '').replace(/\/+$/, '') || DEFAULT_HYPERMOVE_ORIGIN;
}

const MCP_ORIGIN = deriveOrigin(MCP_URL);

/** Active bearer token, dynamically initialized */
let activeToken: string = process.env.HYPERMOVE_MCP_TOKEN || '';

/**
 * External once-per-day gate for the LEARN stage.
 */
const LAST_RUN_FILE = '.nim/dream-loop-last-run.json';

function alreadyRanToday(): boolean {
  if (!existsSync(LAST_RUN_FILE)) return false;
  try {
    const { date } = JSON.parse(readFileSync(LAST_RUN_FILE, 'utf8')) as { date: string };
    return date === new Date().toISOString().slice(0, 10);
  } catch {
    return false;
  }
}

function markRanToday(): void {
  mkdirSync(dirname(LAST_RUN_FILE), { recursive: true });
  writeFileSync(LAST_RUN_FILE, JSON.stringify({ date: new Date().toISOString().slice(0, 10) }));
}

/**
 * Single shared memory instance for BOTH trend and cumulative spend priors.
 */
const memory = createMemoryHelper({
  verifyCache: true,
  priors: true,
  ttlMs: 604_800_000,
  store: '.nim/dream-loop-memory.jsonl',
});

interface CumulativeSpend {
  total_usd: number;
  runs: number;
}

function getCumulativeSpend(): CumulativeSpend {
  return (memory.getPrior('cumulative_spend_usd') as CumulativeSpend | undefined) ?? { total_usd: 0, runs: 0 };
}

function recordCumulativeSpend(spentThisRunUsd: number): CumulativeSpend {
  const prior = getCumulativeSpend();
  const next: CumulativeSpend = { total_usd: prior.total_usd + spentThisRunUsd, runs: prior.runs + 1 };
  memory.setPrior('cumulative_spend_usd', next);
  return next;
}

// ─── MCP JSON-RPC Client (Streamable HTTP / SSE aware) ──────────────────────

let rpcId = 0;

export interface McpCallOptions {
  headers?: Record<string, string>;
  retryOn401?: boolean;
}

async function callMcpTool(
  name: string,
  toolArgs: Record<string, unknown>,
  opts: McpCallOptions = {},
): Promise<unknown> {
  const retryOn401 = opts.retryOn401 !== false;

  if (!activeToken) {
    activeToken = await getOrGenerateAuthToken({
      origin: MCP_ORIGIN,
      authFile: AUTH_FILE,
      forceRefresh: args['refresh-auth'] === 'true',
      agentId: AGENT_ID,
    });
  }

  const customHeaders = opts.headers || {};
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${activeToken}`,
      ...customHeaders,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: ++rpcId,
      method: 'tools/call',
      params: { name, arguments: toolArgs },
    }),
  });

  if (res.status === 401 && retryOn401) {
    console.warn(`[MCP] 401 Unauthorized for tool ${name} — refreshing local auth token...`);
    clearLocalToken(AUTH_FILE);
    activeToken = await getOrGenerateAuthToken({
      origin: MCP_ORIGIN,
      authFile: AUTH_FILE,
      forceRefresh: true,
      agentId: AGENT_ID,
    });
    return callMcpTool(name, toolArgs, { ...opts, retryOn401: false });
  }

  if (!res.ok) {
    throw new Error(`MCP HTTP ${res.status} calling ${name}: ${await res.text()}`);
  }

  const raw = await res.text();
  const contentType = res.headers.get('content-type') ?? '';
  let bodyJson: string;
  if (contentType.includes('text/event-stream') || raw.startsWith('event:')) {
    const dataLines = raw.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim());
    if (dataLines.length === 0) throw new Error(`MCP tool ${name}: SSE response had no data: line`);
    bodyJson = dataLines[dataLines.length - 1];
  } else {
    bodyJson = raw;
  }

  if (process.env.DREAM_LOOP_DEBUG) {
    console.error(`[debug ${name}] status=${res.status} contentType=${contentType} raw=${JSON.stringify(raw)}`);
  }

  const body = JSON.parse(bodyJson) as {
    result?: { content?: Array<{ type: string; text?: string }>; isError?: boolean };
    error?: { message: string; code?: number; data?: unknown };
  };

  if (body.error) {
    // Check if error is a payment challenge
    if (body.error.code === -32402) {
      return { status: 'payment_required', error: body.error };
    }
    throw new Error(`MCP error calling ${name}: ${body.error.message}`);
  }

  const text = body.result?.content?.find((c) => c.type === 'text')?.text;
  if (!text) throw new Error(`MCP tool ${name} returned no text content`);

  if (body.result?.isError) {
    try {
      const parsedErr = JSON.parse(text) as Record<string, unknown>;
      if (parsedErr.code === -32402 || parsedErr.error === 'payment_required') {
        return { status: 'payment_required', challenge: parsedErr };
      }
    } catch {
      // ignore
    }
    throw new Error(`MCP tool ${name} returned isError=true: ${text}`);
  }

  const parsed = JSON.parse(text) as unknown;
  return parsed;
}

// ─── Dream Cycle stage shapes ───────────────────────────────────────────────

interface DreamStats {
  last_run_at?: string;
  status?: string;
  budget_used_usd?: number;
  stages_completed?: string[];
  memories_count?: number;
  per_stage_tokens?: Record<string, number>;
  triggered_by?: 'manual' | 'scheduler';
  stage_summaries?: {
    preprocessing: { episodes_in: number; episodes_discarded: number; discard_reasons: Record<string, number> };
    extraction: { clusters_total: number; clusters_skipped: number; clusters_failed: number; candidates_extracted: number };
    pruning_summary: { candidates_extracted: number; candidates_promoted: number; candidates_removed: number; top_rejection_reason: string | null };
  };
}

interface PaymentQuoteInfo {
  quoteId?: string;
  merchant?: string;
  amount?: string;
  currency?: string;
  issuer?: string;
  nonce?: string;
  instructions?: string;
}

interface StartDreamResult {
  run_id?: string;
  status: 'started' | 'payment_required' | 'error';
  message?: string;
  quote?: PaymentQuoteInfo;
  challenge?: Record<string, unknown>;
}

interface QueryDreamResult {
  memories: Array<{ memory_id: string; type: string; content: string; confidence: number; importance: number }>;
}

interface WakeContextResult {
  active_constraints?: Array<{ id: string; rule: string; confidence?: number }>;
  system_instructions?: string;
  new_skills?: Array<{ name: string; description: string }>;
  prompt_injection_snippet?: string;
  recent_consolidations?: Array<unknown>;
}

interface SubmitEpisodeResult {
  ingested_count: number;
  rejected_count?: number;
  rejected_reasons?: string[];
  status?: string;
}

function assertHasKeys<T extends object>(v: unknown, keys: (keyof T)[]): T {
  if (typeof v !== 'object' || v === null) throw new Error('expected object response');
  for (const k of keys) {
    if (!(k in v)) throw new Error(`response missing required key: ${String(k)}`);
  }
  return v as T;
}

// ─── Per-stage harnessed skills ─────────────────────────────────────────────

function makeGetStatsSkill(): SkillDef<Record<string, unknown>, { status: string; stats: DreamStats }> {
  return {
    name: 'dream.getStats',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 6, maxCostUsd: 0 },
      enforcer: { strategies: ['json'], mode: 'strict', maxHeals: 1 },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute(input) {
      const raw = await callMcpTool('get_dream_stats', { agent_id: input.agentId as string });
      const stats = assertHasKeys<DreamStats>(raw, []);
      return { status: 'ok', stats };
    },
  };
}

function makeStartDreamSkill(proofHeaders?: Record<string, string>): SkillDef<Record<string, unknown>, { status: string; result: StartDreamResult }> {
  return {
    name: 'dream.startDream',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 2, maxCostUsd: 0.5 },
      errorHandler: { retries: 1, backoff: 'fixed', baseDelayMs: 2000 },
      enforcer: {
        strategies: [{ kind: 'schema', required: ['status'] }],
        mode: 'strict',
        maxHeals: 0,
      },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl', tokenAccounting: true },
      memory: { verifyCache: true, priors: true, ttlMs: 604_800_000, store: '.nim/dream-loop-memory.jsonl' },
    },
    async execute(input) {
      const raw = await callMcpTool(
        'start_dream',
        {
          agent_id: input.agentId as string,
          config: {
            budget_usd: input.budgetUsd as number,
            preset: input.preset as string,
          },
        },
        { headers: proofHeaders },
      );

      const obj = raw as Record<string, unknown>;
      if (obj.status === 'payment_required') {
        const chal = obj.challenge as Record<string, unknown> | undefined;
        const data = (chal?.data ?? chal) as Record<string, unknown> | undefined;
        const payment = data?.payment as PaymentQuoteInfo | undefined;
        return {
          status: 'payment_required',
          result: {
            status: 'payment_required',
            quote: payment,
            challenge: chal,
          },
        };
      }

      const result = assertHasKeys<StartDreamResult>(raw, ['status']);
      if (result.status === 'error') {
        throw new Error(`start_dream returned status=error: ${result.message ?? 'no message'}`);
      }
      return { status: 'ok', result };
    },
  };
}

function makeQueryDreamSkill(): SkillDef<Record<string, unknown>, { status: string; result: QueryDreamResult }> {
  return {
    name: 'dream.queryDream',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 6, maxCostUsd: 0.02 },
      enforcer: { strategies: ['json'], mode: 'warn', maxHeals: 0 },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute(input) {
      const raw = await callMcpTool('query_dream', {
        agent_id: input.agentId as string,
        query: input.query as string,
        top_k: 5,
        min_confidence: 0,
      });
      const result = assertHasKeys<QueryDreamResult>(raw, ['memories']);
      return { status: 'ok', result };
    },
  };
}

function makeGetWakeContextSkill(): SkillDef<Record<string, unknown>, { status: string; context: WakeContextResult }> {
  return {
    name: 'dream.getWakeContext',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 6, maxCostUsd: 0 },
      enforcer: { strategies: ['json'], mode: 'warn', maxHeals: 0 },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute(input) {
      const raw = await callMcpTool('get_wake_context', { agent_id: input.agentId as string });
      return { status: 'ok', context: raw as WakeContextResult };
    },
  };
}

function makeSubmitEpisodeSkill(): SkillDef<Record<string, unknown>, { status: string; result: SubmitEpisodeResult }> {
  return {
    name: 'dream.submitEpisodes',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 6, maxCostUsd: 0 },
      enforcer: { strategies: ['json', { kind: 'schema', required: ['status'] }], mode: 'strict', maxHeals: 0 },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute(input) {
      const raw = await callMcpTool('submit_episode_log', {
        agent_id: input.agentId as string,
        episodes: input.episodes,
      });
      const res = raw as SubmitEpisodeResult;
      return { status: 'ok', result: { ingested_count: res.ingested_count ?? 0, status: 'ok' } };
    },
  };
}

// ─── Workrule Logging Helper ────────────────────────────────────────────────

async function logWorkrule(primitive: string, effect: string, tokensSaved?: number): Promise<void> {
  const helper = createWorkruleHelper({ logFile: '.nim/agent-support-log.md' });
  helper.log({ primitive, effect, ...(tokensSaved !== undefined ? { tokensSaved } : {}) });
}

// ─── Main Loop ──────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const ctx: SkillContext = { agentId: AGENT_ID };
  const today = new Date().toISOString().slice(0, 10);

  console.log(`[${today}] dream-cycle-daily-loop: agent=${AGENT_ID} preset=${PRESET} budget=$${BUDGET_USD}`);
  console.log(`  mcp_url=${MCP_URL}`);

  // 0. AUTHENTICATION (env -> local file -> auto device-auth)
  try {
    activeToken = await getOrGenerateAuthToken({
      origin: MCP_ORIGIN,
      authFile: AUTH_FILE,
      forceRefresh: args['refresh-auth'] === 'true',
      agentId: AGENT_ID,
    });
    console.log(`  auth: token active (prefix ${activeToken.slice(0, 8)}..., origin: ${MCP_ORIGIN})`);
  } catch (err) {
    console.error('Failed to obtain or generate HyperMove auth token:', err);
    await logWorkrule('nim-enforcer (hypermove-auth)', `Daily loop BLOCKED at auth token generation: ${(err as Error).message}`);
    process.exitCode = 1;
    return;
  }

  // Once-per-day check
  if (alreadyRanToday() && !args.force) {
    console.log(`  already ran today (see ${LAST_RUN_FILE}) — skipping. Pass --force to override.`);
    await logWorkrule('nim-workrule (once-per-day gate)', 'Dream Cycle daily loop skipped — already ran today; no new call made to start_dream, no budget spent.');
    return;
  }

  // Cumulative budget check
  const spendSoFar = getCumulativeSpend();
  if (spendSoFar.total_usd + BUDGET_USD > TOTAL_BUDGET_LIMIT_USD) {
    console.log(
      `  cumulative budget gate: $${spendSoFar.total_usd.toFixed(6)} spent across ${spendSoFar.runs} prior runs + today's $${BUDGET_USD} would exceed the $${TOTAL_BUDGET_LIMIT_USD} lifetime limit — skipping.`,
    );
    await logWorkrule(
      'nim-memory (cumulative-spend gate)',
      `Dream Cycle daily loop BLOCKED before any call: cumulative spend $${spendSoFar.total_usd.toFixed(6)} across ${spendSoFar.runs} runs + today's $${BUDGET_USD} would exceed the $${TOTAL_BUDGET_LIMIT_USD} lifetime limit.`,
    );
    return;
  }

  // 1. BEFORE snapshot
  let before: DreamStats;
  try {
    const r = await runHarnessed(makeGetStatsSkill(), { agentId: AGENT_ID }, ctx);
    before = r.output.stats;
    if (!r.verified) {
      console.warn('get_dream_stats (before) did not pass verification — proceeding with unverified data.');
    }
  } catch (err) {
    await logWorkrule('nim-enforcer', `Daily loop BLOCKED at BEFORE-snapshot stage: ${(err as Error).message}`);
    console.error('Aborting — cannot establish a before-baseline.', err);
    process.exitCode = 1;
    return;
  }

  const beforeCount = before.memories_count ?? 0;
  console.log(`  before: memories_count=${beforeCount}, last_status=${before.status ?? 'never run'}`);

  // 2. OPTIONAL: Submit episodes if provided
  if (args.episodes) {
    try {
      let episodesData: unknown[];
      if (existsSync(args.episodes)) {
        episodesData = JSON.parse(readFileSync(args.episodes, 'utf-8'));
      } else {
        episodesData = JSON.parse(args.episodes);
      }
      const r = await runHarnessed(makeSubmitEpisodeSkill(), { agentId: AGENT_ID, episodes: episodesData }, ctx);
      console.log(`  episodes ingested: ${r.output.result.ingested_count}`);
    } catch (err) {
      console.warn('Episode submission failed (non-fatal):', (err as Error).message);
    }
  }

  // 3. LEARN (start_dream)
  let proofHeaders: Record<string, string> | undefined;
  if (args['payment-proof'] && args['quote-id']) {
    proofHeaders = {
      'X-Payment': args['payment-proof'],
      'X-Payment-Quote-Id': args['quote-id'],
      'X-Payment-Chain': args['payment-chain'] || 'xrpl-testnet',
      'X-Payment-Asset': args['payment-asset'] || 'RLUSD',
    };
  }

  let started: StartDreamResult;
  try {
    const r = await runHarnessed(
      makeStartDreamSkill(proofHeaders),
      { agentId: AGENT_ID, budgetUsd: BUDGET_USD, preset: PRESET },
      ctx,
    );
    started = r.output.result;

    if (started.status === 'payment_required') {
      const q = started.quote;
      console.log(`  [Payment Challenge] Payment required to start dream pass.`);
      if (q) {
        console.log(`    quoteId:  ${q.quoteId ?? 'n/a'}`);
        console.log(`    merchant: ${q.merchant ?? 'n/a'}`);
        console.log(`    amount:   ${q.amount ?? '0.05'} ${q.currency || 'RLUSD'}`);
        console.log(`    nonce:    ${q.nonce ?? 'n/a'}`);
        console.log(`    memo:     MemoType='x402/nonce', MemoData='${q.nonce ?? ''}'`);
      }
      await logWorkrule(
        'nim-enforcer (payment-gate)',
        `Dream Cycle requested for ${AGENT_ID}: returned -32402 payment_required quote (quoteId=${q?.quoteId ?? 'n/a'}, amount=${q?.amount ?? '0.05'} ${q?.currency ?? 'RLUSD'}). Recorded honestly.`,
      );
      markRanToday();
      return;
    }

    if (!r.verified) {
      await logWorkrule(
        'nim-enforcer',
        `start_dream ran but FAILED verification (heals=${r.heals}) — treat today's cycle as unconfirmed.`,
      );
    }
  } catch (err) {
    await logWorkrule('nim-enforcer', `Daily loop BLOCKED at LEARN stage (start_dream): ${(err as Error).message}`);
    console.error('start_dream failed — no cycle ran today.', err);
    process.exitCode = 1;
    return;
  }

  console.log(`  started: run_id=${started.run_id ?? 'n/a'} status=${started.status}`);

  // 4. AFTER snapshot
  let after: DreamStats;
  try {
    const r = await runHarnessed(makeGetStatsSkill(), { agentId: AGENT_ID }, ctx);
    after = r.output.stats;
  } catch (err) {
    await logWorkrule('nim-enforcer', `Daily loop's AFTER-snapshot failed even though start_dream succeeded: ${(err as Error).message}`);
    console.error('Could not read after-snapshot.', err);
    process.exitCode = 1;
    return;
  }

  const afterCount = after.memories_count ?? 0;
  const delta = afterCount - beforeCount;
  const cumulative = recordCumulativeSpend(after.budget_used_usd ?? 0);

  // 5. SMOKE-TEST retrievability
  let retrievableSample = 0;
  if (delta > 0) {
    try {
      const r = await runHarnessed(
        makeQueryDreamSkill(),
        { agentId: AGENT_ID, query: 'what did I learn today' },
        ctx,
      );
      retrievableSample = r.output.result.memories.length;
    } catch {
      // Non-fatal
    }
  }

  // 6. WAKE CONTEXT
  try {
    const r = await runHarnessed(makeGetWakeContextSkill(), { agentId: AGENT_ID }, ctx);
    const wake = r.output.context;
    const constraintsCount = wake.active_constraints?.length ?? 0;
    const skillsCount = wake.new_skills?.length ?? 0;
    console.log(`  wake_context: ${constraintsCount} active constraints, ${skillsCount} proposed skills`);
  } catch {
    // Non-fatal
  }

  // ─── Honest daily report ──────────────────────────────────────────────────
  const summary = after.stage_summaries;
  const summaryLine = summary
    ? `extraction candidates=${summary.extraction.candidates_extracted}, promoted=${summary.pruning_summary.candidates_promoted}, removed=${summary.pruning_summary.candidates_removed}${summary.pruning_summary.top_rejection_reason ? ` (reason: ${summary.pruning_summary.top_rejection_reason})` : ''}`
    : 'no stage_summaries returned';

  console.log(`  after:  memories_count=${afterCount} (delta=${delta >= 0 ? '+' : ''}${delta})`);
  console.log(`  stages: ${after.stages_completed?.join(' -> ') ?? 'none'}`);
  console.log(`  ${summaryLine}`);
  console.log(`  budget_used_usd=${after.budget_used_usd ?? 0} / ${BUDGET_USD} (cumulative: $${cumulative.total_usd.toFixed(6)} / $${TOTAL_BUDGET_LIMIT_USD} across ${cumulative.runs} runs)`);

  const effect =
    delta > 0
      ? `Dream Cycle #${started.run_id ?? '?'}: memories_count ${beforeCount} -> ${afterCount} (+${delta}); ${summaryLine}; ${retrievableSample}/${delta} sampled-retrievable via query_dream. Cumulative spend $${cumulative.total_usd.toFixed(6)} / $${TOTAL_BUDGET_LIMIT_USD} limit across ${cumulative.runs} runs.`
      : `Dream Cycle #${started.run_id ?? '?'}: memories_count unchanged at ${afterCount}; ${summaryLine}. No promotion today — recorded honestly. Cumulative spend $${cumulative.total_usd.toFixed(6)} / $${TOTAL_BUDGET_LIMIT_USD} limit across ${cumulative.runs} runs.`;

  const tokensSavedTotal = Object.values(after.per_stage_tokens ?? {}).reduce((a, b) => a + b, 0);
  await logWorkrule('nim-monitor+enforcer (dream-cycle-daily-loop)', effect, tokensSavedTotal || undefined);

  // Rolling trend prior
  const priorTrend = memory.getPrior('dream_delta') as { date: string; delta: number; streakZero: number } | undefined;
  const streakZero = delta > 0 ? 0 : (priorTrend?.streakZero ?? 0) + (delta === 0 ? 1 : 0);
  memory.setPrior('dream_delta', { date: today, delta, streakZero });
  if (streakZero >= 3) {
    console.warn(`  note: memories_count has been flat for ${streakZero} consecutive runs.`);
  }

  markRanToday();
  console.log(`[${today}] done. See .nim/agent-support-log.md for the tracked-memory row.`);
}

main().catch((err) => {
  console.error('dream-cycle-daily-loop: unhandled failure', err);
  process.exitCode = 1;
});
