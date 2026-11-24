/**
 * scripts/hypermove-auth.ts
 * -------------------------
 * Authentication manager for HyperMove MCP Gateway.
 *
 * Implements terminal device-code auth (RFC-8628-shaped flow) and local token
 * persistence inside nim-skill's runHarnessed() safety envelope (strict enforcer +
 * error-handler retry + monitor trace recording):
 *
 *   1. POST /api/mcp/device/start   -> mint { device_code, user_code, interval, expires_in }
 *   2. POST /api/mcp/device/approve -> approve user_code ('y')
 *   3. POST /api/mcp/device/poll    -> poll device_code until status === 'approved' -> bearer token
 *   4. Save to local .nim/hypermove-auth.json (gitignored)
 *
 * Resolution precedence for callers:
 *   1. HYPERMOVE_MCP_TOKEN environment variable (if non-empty)
 *   2. Saved local token in .nim/hypermove-auth.json (if present and non-expired)
 *   3. Fresh device-auth flow (mint, approve, poll, save)
 *
 * Can be imported as a library or executed directly via CLI:
 *   npx tsx scripts/hypermove-auth.ts [--origin https://hypermove.duckdns.org] [--force]
 */

import { runHarnessed, type SkillDef, type SkillContext } from 'nim-skill';
import { existsSync, readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

export const DEFAULT_HYPERMOVE_ORIGIN = 'https://hypermove.duckdns.org';
export const DEFAULT_AUTH_FILE = '.nim/hypermove-auth.json';

export interface StoredAuthToken {
  token: string;
  token_type: 'Bearer';
  origin: string;
  issued_at: string;
  expires_at?: string;
  user_id?: string;
}

export interface DeviceStartResult {
  device_code: string;
  user_code: string;
  expires_in: number;
  interval: number;
}

export interface DeviceApproveResult {
  ok: boolean;
  status: string;
}

export interface DevicePollResult {
  status: 'pending' | 'approved' | 'denied' | 'expired';
  token?: string;
  token_type?: 'Bearer';
}

export interface AuthOptions {
  origin?: string;
  authFile?: string;
  forceRefresh?: boolean;
  autoApprove?: boolean;
  maxPollAttempts?: number;
  agentId?: string;
}

// ─── Local Token Persistence ────────────────────────────────────────────────

export function getAuthFilePath(customPath?: string): string {
  return resolve(process.cwd(), customPath || DEFAULT_AUTH_FILE);
}

export function loadLocalToken(filePath?: string): StoredAuthToken | null {
  const target = getAuthFilePath(filePath);
  if (!existsSync(target)) return null;
  try {
    const raw = readFileSync(target, 'utf-8');
    const parsed = JSON.parse(raw) as StoredAuthToken;
    if (!parsed.token || typeof parsed.token !== 'string') return null;

    // Check optional expiration if recorded
    if (parsed.expires_at) {
      const expires = new Date(parsed.expires_at).getTime();
      if (Date.now() >= expires) {
        return null; // expired
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalToken(tokenData: StoredAuthToken, filePath?: string): void {
  const target = getAuthFilePath(filePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, JSON.stringify(tokenData, null, 2), 'utf-8');
}

export function clearLocalToken(filePath?: string): void {
  const target = getAuthFilePath(filePath);
  if (existsSync(target)) {
    try {
      unlinkSync(target);
    } catch {
      // ignore
    }
  }
}

// ─── Harnessed HTTP Call Skills ─────────────────────────────────────────────

function normalizeOrigin(origin?: string): string {
  const raw = origin || process.env.HYPERMOVE_MCP_ORIGIN || process.env.HYPERMOVE_MCP_URL || DEFAULT_HYPERMOVE_ORIGIN;
  // Strip trailing /api/mcp or /mcp or /
  return raw.replace(/\/api\/mcp\/?$/, '').replace(/\/mcp\/?$/, '').replace(/\/+$/, '');
}

export function makeDeviceStartSkill(origin: string): SkillDef<Record<string, unknown>, { status: string; data: DeviceStartResult }> {
  return {
    name: 'hypermove.deviceAuth.start',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 12, maxCostUsd: 0 },
      errorHandler: { retries: 2, backoff: 'exp-jitter', baseDelayMs: 1000 },
      enforcer: {
        strategies: [
          'json',
          { kind: 'schema', required: ['status', 'data'] },
        ],
        mode: 'strict',
        maxHeals: 0,
      },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute() {
      const url = `${origin}/api/mcp/device/start`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`device/start HTTP ${res.status}: ${await res.text()}`);
      }
      const raw = (await res.json()) as Partial<DeviceStartResult>;
      if (!raw.device_code || !raw.user_code) {
        throw new Error('device/start response missing device_code or user_code');
      }
      const data: DeviceStartResult = {
        device_code: raw.device_code,
        user_code: raw.user_code,
        expires_in: raw.expires_in ?? 300,
        interval: raw.interval ?? 5,
      };
      return { status: 'ok', data };
    },
  };
}

export function makeDeviceApproveSkill(
  origin: string,
  userCode: string,
  decision: 'y' | 'n' = 'y',
): SkillDef<Record<string, unknown>, { status: string; data: DeviceApproveResult }> {
  return {
    name: 'hypermove.deviceAuth.approve',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 12, maxCostUsd: 0 },
      errorHandler: { retries: 2, backoff: 'exp-jitter', baseDelayMs: 1000 },
      enforcer: {
        strategies: [
          'json',
          { kind: 'schema', required: ['status', 'data'] },
        ],
        mode: 'strict',
        maxHeals: 0,
      },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute() {
      const url = `${origin}/api/mcp/device/approve`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ user_code: userCode, decision }),
      });
      if (!res.ok) {
        throw new Error(`device/approve HTTP ${res.status}: ${await res.text()}`);
      }
      const raw = (await res.json()) as Record<string, unknown>;
      const okVal = raw.ok === true || raw.status === 'approved';
      const statusVal = String(raw.status ?? (okVal ? 'approved' : 'denied'));
      return { status: 'ok', data: { ok: okVal, status: statusVal } };
    },
  };
}

export function makeDevicePollSkill(
  origin: string,
  deviceCode: string,
): SkillDef<Record<string, unknown>, { status: string; data: DevicePollResult }> {
  return {
    name: 'hypermove.deviceAuth.poll',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 30, maxCostUsd: 0 },
      errorHandler: { retries: 1, backoff: 'fixed', baseDelayMs: 500 },
      enforcer: {
        strategies: [
          'json',
          { kind: 'schema', required: ['status', 'data'] },
        ],
        mode: 'strict',
        maxHeals: 0,
      },
      monitor: { exporters: ['file'], traceFile: '.nim/traces.jsonl' },
    },
    async execute() {
      const url = `${origin}/api/mcp/device/poll`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ device_code: deviceCode }),
      });
      if (!res.ok) {
        throw new Error(`device/poll HTTP ${res.status}: ${await res.text()}`);
      }
      const raw = (await res.json()) as Record<string, unknown>;
      const pollStatus = (raw.status as DevicePollResult['status']) || 'pending';
      const token = typeof raw.token === 'string' ? raw.token : undefined;
      const tokenType = (raw.token_type as 'Bearer') || (token ? 'Bearer' : undefined);
      return { status: 'ok', data: { status: pollStatus, token, token_type: tokenType } };
    },
  };
}

// ─── High-Level Functions ───────────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Execute the full RFC-8628 device auth flow through runHarnessed() safety envelope.
 */
export async function executeDeviceAuthFlow(opts: AuthOptions = {}): Promise<StoredAuthToken> {
  const origin = normalizeOrigin(opts.origin);
  const ctx: SkillContext = { agentId: opts.agentId || 'hypermove-auth-client' };

  // 1. Start device auth
  const startSkill = makeDeviceStartSkill(origin);
  const startResult = await runHarnessed(startSkill, {}, ctx);
  if (!startResult.verified) {
    throw new Error('Device auth start failed output verification');
  }
  const { device_code, user_code, interval } = startResult.output.data;

  // 2. Auto-approve or log user code
  const autoApprove = opts.autoApprove !== false;
  if (autoApprove) {
    const approveSkill = makeDeviceApproveSkill(origin, user_code, 'y');
    const approveResult = await runHarnessed(approveSkill, {}, ctx);
    if (!approveResult.verified || !approveResult.output.data.ok) {
      throw new Error(`Device auth auto-approval failed for user_code: ${user_code}`);
    }
  } else {
    console.log(`[HyperMove Auth] Please approve user code: ${user_code}`);
  }

  // 3. Poll until approved
  const pollSkill = makeDevicePollSkill(origin, device_code);
  const pollIntervalMs = Math.max(1000, (interval || 5) * 1000);
  const maxAttempts = opts.maxPollAttempts || 20;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    await sleep(pollIntervalMs);
    const pollResult = await runHarnessed(pollSkill, {}, ctx);
    if (!pollResult.verified) {
      continue;
    }
    const { status, token, token_type } = pollResult.output.data;

    if (status === 'approved' && token) {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 90 * 86_400_000).toISOString(); // 90 days
      const stored: StoredAuthToken = {
        token,
        token_type: token_type || 'Bearer',
        origin,
        issued_at: now.toISOString(),
        expires_at: expiresAt,
      };

      // 4. Save to local storage
      saveLocalToken(stored, opts.authFile);
      return stored;
    }

    if (status === 'denied' || status === 'expired') {
      throw new Error(`Device auth polling resolved with non-approved status: ${status}`);
    }
  }

  throw new Error(`Device auth polling timed out after ${maxAttempts} attempts`);
}

/**
 * Primary token resolution function.
 * Returns a valid bearer token from ENV, local file, or freshly generated via device auth.
 */
export async function getOrGenerateAuthToken(opts: AuthOptions = {}): Promise<string> {
  // 1. Check environment variable first (if not forcing refresh)
  if (!opts.forceRefresh && process.env.HYPERMOVE_MCP_TOKEN && process.env.HYPERMOVE_MCP_TOKEN.trim().length > 0) {
    return process.env.HYPERMOVE_MCP_TOKEN.trim();
  }

  // 2. Check local file (if not forcing refresh)
  if (!opts.forceRefresh) {
    const local = loadLocalToken(opts.authFile);
    if (local && local.token) {
      return local.token;
    }
  }

  // 3. Generate new token via device auth
  const fresh = await executeDeviceAuthFlow(opts);
  return fresh.token;
}

// ─── CLI Entrypoint ─────────────────────────────────────────────────────────

function parseCliArgs(argv: string[]): Record<string, string> {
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

async function cliMain(): Promise<void> {
  const args = parseCliArgs(process.argv.slice(2));
  const origin = args.origin || DEFAULT_HYPERMOVE_ORIGIN;
  const force = args.force === 'true' || args.refresh === 'true';
  const authFile = args['auth-file'] || DEFAULT_AUTH_FILE;

  console.log(`[HyperMove Auth] Origin: ${origin}`);
  console.log(`[HyperMove Auth] Target file: ${getAuthFilePath(authFile)}`);

  if (!force) {
    const existing = loadLocalToken(authFile);
    if (existing) {
      console.log(`[HyperMove Auth] Valid local token found (issued ${existing.issued_at}).`);
      console.log(`Token: ${existing.token}`);
      return;
    }
  }

  console.log(`[HyperMove Auth] Minting fresh bearer token via device auth...`);
  const result = await executeDeviceAuthFlow({
    origin,
    authFile,
    forceRefresh: force,
    autoApprove: true,
  });

  console.log(`[HyperMove Auth] ✅ Token generated and saved successfully!`);
  console.log(`Token: ${result.token}`);
  console.log(`Saved to: ${getAuthFilePath(authFile)}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  cliMain().catch((err) => {
    console.error('[HyperMove Auth] Error:', err);
    process.exit(1);
  });
}
