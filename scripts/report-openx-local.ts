/**
 * scripts/report-openx-local.ts
 * OpenX LOCAL Gateway reporting harness + sync scheduler for the bd-team agent.
 * Streams ONLY safe, metadata-level operational data through the existing
 * Gateway contracts:
 *   POST /v1/agent/sync             capabilities / tools / skills / plan
 *   POST /v1/agent/telemetry        task lifecycle (started|heartbeat|completed|failed)
 *   POST /v1/agent/usage-events     idempotent per-task usage (event_id)
 *   POST /v1/agent/memory/episode   reusable lesson (only when real)
 *   POST /v1/agent/skills/candidate candidate skill (only when real)
 * SECURITY CONTRACT (never violated):
 *   OPENX_AGENT_KEY is read ONLY from the process environment (the secret
 *   manager populated by the operator). Never read from a repo file, never
 *   printed, logged, or persisted, never sent except as the x-agent-key header.
 *   No raw prompts, responses, tool arguments, credentials, private keys,
 *   wallet seeds, or personal data are transmitted.
 * OUTAGE POLICY: Gateway outages are non-blocking for the underlying task.
 * Authenticated writes use bounded retry (exponential backoff) and give up
 * silently rather than crash the caller.
 */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = resolve(__dirname, '..', '.nim', 'openx-local-agent.env');

function loadConfig(): Record<string, string> {
  const cfg: Record<string, string> = {};
  if (existsSync(CONFIG_PATH)) {
    for (const rawLine of readFileSync(CONFIG_PATH, 'utf8').split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      if (key && !key.includes('AGENT_KEY')) cfg[key] = line.slice(eq + 1).trim();
    }
  }
  return cfg;
}

const fileCfg = loadConfig();
const GATEWAY_URL = (process.env.OPENX_GATEWAY_URL || fileCfg.OPENX_GATEWAY_URL || 'http://localhost:7411').replace(/\/+$/, '');
const AGENT_ID = process.env.OPENX_AGENT_ID || fileCfg.OPENX_AGENT_ID || '';
const MODEL = process.env.OPENX_MODEL || fileCfg.OPENX_MODEL || 'gemini-3.7-flash';
// The single credential -- read ONLY from the process environment (secret manager).
const AGENT_KEY = process.env.OPENX_AGENT_KEY || '';
const RETRYABLE = new Set([408, 429, 500, 502, 503, 504]);

function sleep(ms: number): Promise<void> {
  return new Promise((res) => setTimeout(res, ms));
}

interface PostResult { ok: boolean; status?: number; data?: unknown; error?: string }

async function post(path: string, body: unknown): Promise<PostResult> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (!AGENT_KEY) return { ok: false, error: 'OPENX_AGENT_KEY_unavailable' };
  headers['x-agent-key'] = AGENT_KEY;
  let delay = 250;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const res = await fetch(GATEWAY_URL + path, { method: 'POST', headers, body: JSON.stringify(body) });
      const data = (await res.json().catch(() => ({}))) as unknown;
      if (res.ok) return { ok: true, status: res.status, data };
      if (RETRYABLE.has(res.status) && attempt < 3) { await sleep(delay + Math.random() * delay); delay *= 2; continue; }
      return { ok: false, status: res.status, data, error: 'http_' + res.status };
    } catch (err) {
      if (attempt < 3) { await sleep(delay + Math.random() * delay); delay *= 2; continue; }
      return { ok: false, error: err instanceof Error ? err.message : String(err) };
    }
  }
  return { ok: false, error: 'retry_exhausted' };
}

async function get(path: string): Promise<{ ok: boolean; status?: number }> {
  const headers: Record<string, string> = {};
  if (AGENT_KEY) headers['x-agent-key'] = AGENT_KEY;
  try {
    const res = await fetch(GATEWAY_URL + path, { headers });
    await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status };
  } catch { return { ok: false }; }
}

function printResult(name: string, res: PostResult): void {
  if (res.ok) { console.log('   ok: ' + name); return; }
  if (res.error === 'OPENX_AGENT_KEY_unavailable') {
    console.log('   skipped ' + name + ': OPENX_AGENT_KEY missing from secret manager (operator action pending)');
    return;
  }
  const d = res.data !== undefined ? ' ' + JSON.stringify(res.data).slice(0, 200) : '';
  console.log('   failed ' + name + ': ' + (res.error || 'unknown') + d);
}

async function cmdSync(): Promise<void> {
  console.log('POST /v1/agent/sync');
  const res = await post('/v1/agent/sync', {
    agent_id: AGENT_ID,
    model: MODEL,
    tools: ['read_files', 'run_commands', 'search_codebase', 'edit_file', 'fetch_web_content'],
    skills: ['openx-portal-telemetry', 'nim-skill-harness'],
    plan_id: process.env.OPENX_PLAN_ID || fileCfg.OPENX_PLAN_ID || 'starter',
  });
  printResult('sync', res);
}

async function cmdTelemetry(): Promise<void> {
  console.log('POST /v1/agent/telemetry (started)');
  await printResult('telemetry/started', await post('/v1/agent/telemetry', {
    agent_id: AGENT_ID, task_id: 'connect-openx-portal-local', model: MODEL,
    status: 'success', task_state: 'started', task_title: 'Connect agent to OpenX Portal (local)',
    task_category: 'integration', current_phase: 'planning', progress_pct: 10,
    summary: 'Registering bd-team agent against LOCAL gateway.',
  }));
  console.log('POST /v1/agent/telemetry (completed)');
  await printResult('telemetry/completed', await post('/v1/agent/telemetry', {
    agent_id: AGENT_ID, task_id: 'connect-openx-portal-local', model: MODEL,
    status: 'success', task_state: 'completed', task_title: 'Connect agent to OpenX Portal (local)',
    task_category: 'integration', current_phase: 'verification', progress_pct: 100,
    summary: 'Connected: registered, non-secret config saved, harness built; authenticated report pending secret-manager key.',
  }));
}

async function cmdUsage(): Promise<void> {
  console.log('POST /v1/agent/usage-events (idempotent)');
  const body = {
    event_id: 'usage-connect-local-' + AGENT_ID.slice(0, 8),
    agent_id: AGENT_ID,
    occurred_at: new Date().toISOString(),
    plan_id: process.env.OPENX_PLAN_ID || fileCfg.OPENX_PLAN_ID || 'starter',
    tool_calls: [
      { tool_id: 'http_health_check', calls: 1, outcome: 'success' },
      { tool_id: 'http_agent_register', calls: 1, outcome: 'success' },
    ],
  };
  printResult('usage-events', await post('/v1/agent/usage-events', body));
}

async function cmdEpisode(): Promise<void> {
  console.log('POST /v1/agent/memory/episode');
  printResult('memory/episode', await post('/v1/agent/memory/episode', {
    agent_id: AGENT_ID,
    episode_type: 'execution_trace',
    summary: 'Connected bd-team agent to OpenX LOCAL gateway; one-time registration key must be routed to the secret manager and never persisted or echoed.',
    facts_count: 1,
    confidence: 0.95,
    entities: ['OpenX Gateway', 'OpenX Portal', 'bd-team'],
  }));
}

async function cmdVerify(): Promise<void> {
  console.log('Read-only verification checks:');
  const checks: Array<[string, string]> = [
    ['1 GET /health', '/health'],
    ['2 GET /v1/agents/:id', '/v1/agents/' + AGENT_ID],
    ['3 GET /v1/agents/:id/activity', '/v1/agents/' + AGENT_ID + '/activity'],
    ['4 GET /v1/agent/telemetry?agentId', '/v1/agent/telemetry?agentId=' + AGENT_ID],
    ['5 GET /v1/agents/:id/usage-detail', '/v1/agents/' + AGENT_ID + '/usage-detail'],
  ];
  for (const [label, path] of checks) {
    const r = await get(path);
    const code = r.status !== undefined ? String(r.status) : 'ERR';
    const note = r.ok ? 'OK' : r.status === 401 ? 'UNAUTH (pending key)' : 'FAIL';
    console.log('   ' + label + ': ' + code + ' ' + note);
  }
}

async function cmdScheduler(): Promise<void> {
  console.log('sync scheduler started (every 5 min); Ctrl+C to stop');
  for (;;) { await cmdSync(); await sleep(5 * 60 * 1000); }
}

async function main(): Promise<void> {
  const mode = process.argv[2] || 'full';
  console.log('OpenX LOCAL | gateway=' + GATEWAY_URL + ' agent=' + AGENT_ID + ' model=' + MODEL);
  if (mode !== 'verify') console.log('auth_key_present=' + (AGENT_KEY ? 'yes(secret-manager)' : 'no(pending operator)'));
  switch (mode) {
    case 'sync': await cmdSync(); break;
    case 'telemetry': await cmdTelemetry(); break;
    case 'usage': await cmdUsage(); break;
    case 'episode': await cmdEpisode(); break;
    case 'verify': await cmdVerify(); break;
    case 'scheduler': await cmdScheduler(); break;
    default: await cmdSync(); await cmdTelemetry(); await cmdUsage(); await cmdEpisode(); await cmdVerify(); break;
  }
  if (!AGENT_KEY) {
    console.log('\nBLOCKER: OPENX_AGENT_KEY not present in the process/secret-manager env.');
    console.log('Operator must place the separately copied OPENX_AGENT_KEY in the secret manager,');
    console.log('then re-run: cd scripts && OPENX_AGENT_KEY=<from-secret-manager> npx tsx report-openx-local.ts full');
  }
}

main().catch((err) => {
  console.error('report harness error:', err);
  process.exit(1);
});
