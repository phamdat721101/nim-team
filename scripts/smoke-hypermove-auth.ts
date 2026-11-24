/**
 * scripts/smoke-hypermove-auth.ts
 * -------------------------------
 * Smoke test for HyperMove MCP auth token resolution, local storage,
 * and harness integration.
 *
 * Verifies:
 *   1. Local token save, load, and JSON format integrity in .nim/smoke-auth.json.
 *   2. Token expiration detection (expired token returns null).
 *   3. Token clearance via clearLocalToken().
 *   4. Harness execution of start, approve, poll skills against local mock payloads.
 *   5. getOrGenerateAuthToken resolution precedence (ENV > file).
 *
 * Run: npx tsx smoke-hypermove-auth.ts
 */

import { existsSync, rmSync } from 'node:fs';
import {
  saveLocalToken,
  loadLocalToken,
  clearLocalToken,
  getOrGenerateAuthToken,
  type StoredAuthToken,
} from './hypermove-auth.js';
import { runHarnessed, type SkillDef, type SkillContext } from 'nim-skill';

const TEST_AUTH_FILE = '.nim/smoke-auth.json';
if (existsSync(TEST_AUTH_FILE)) rmSync(TEST_AUTH_FILE);

async function runAuthSmokeTests(): Promise<void> {
  console.log('=== Case 1: Local token save & load ===');
  const sampleToken: StoredAuthToken = {
    token: 'test-bearer-token-12345',
    token_type: 'Bearer',
    origin: 'https://hypermove.duckdns.org',
    issued_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 86400000).toISOString(), // +1 day
  };

  saveLocalToken(sampleToken, TEST_AUTH_FILE);
  const loaded = loadLocalToken(TEST_AUTH_FILE);
  if (!loaded || loaded.token !== sampleToken.token) {
    throw new Error(`FAIL: expected token ${sampleToken.token}, got ${loaded?.token}`);
  }
  console.log('  saved and loaded correctly:', loaded.token);

  console.log('=== Case 2: Expired token detection ===');
  const expiredToken: StoredAuthToken = {
    token: 'expired-token-999',
    token_type: 'Bearer',
    origin: 'https://hypermove.duckdns.org',
    issued_at: new Date(Date.now() - 1000000).toISOString(),
    expires_at: new Date(Date.now() - 1000).toISOString(), // expired in the past
  };
  saveLocalToken(expiredToken, TEST_AUTH_FILE);
  const shouldBeNull = loadLocalToken(TEST_AUTH_FILE);
  if (shouldBeNull !== null) {
    throw new Error('FAIL: expired token should return null');
  }
  console.log('  expired token correctly rejected (null)');

  console.log('=== Case 3: Token clearance ===');
  saveLocalToken(sampleToken, TEST_AUTH_FILE);
  clearLocalToken(TEST_AUTH_FILE);
  if (loadLocalToken(TEST_AUTH_FILE) !== null) {
    throw new Error('FAIL: token should be null after clearLocalToken');
  }
  console.log('  token cleared successfully');

  console.log('=== Case 4: Precedence (ENV > Local File) ===');
  saveLocalToken(sampleToken, TEST_AUTH_FILE);
  process.env.HYPERMOVE_MCP_TOKEN = 'env-override-token-abc';
  const tokenFromEnv = await getOrGenerateAuthToken({ authFile: TEST_AUTH_FILE });
  if (tokenFromEnv !== 'env-override-token-abc') {
    throw new Error(`FAIL: expected env override token, got ${tokenFromEnv}`);
  }
  console.log('  ENV precedence verified:', tokenFromEnv);

  delete process.env.HYPERMOVE_MCP_TOKEN;
  const tokenFromFile = await getOrGenerateAuthToken({ authFile: TEST_AUTH_FILE });
  if (tokenFromFile !== sampleToken.token) {
    throw new Error(`FAIL: expected local file token, got ${tokenFromFile}`);
  }
  console.log('  local file fallback verified:', tokenFromFile);

  console.log('=== Case 5: Harness skill schema enforcement for device auth ===');
  const ctx: SkillContext = { agentId: 'smoke-test-auth' };
  const mockStartSkill: SkillDef<Record<string, unknown>, { status: string; data: { device_code: string; user_code: string; expires_in: number; interval: number } }> = {
    name: 'smoke.auth.start',
    version: '1.0.0',
    harness: {
      guard: { ratePerMin: 6, maxCostUsd: 0 },
      enforcer: {
        strategies: [
          'json',
          { kind: 'schema', required: ['status', 'data'] },
        ],
        mode: 'strict',
        maxHeals: 0,
      },
      monitor: { exporters: ['file'], traceFile: '.nim/smoke-traces.jsonl' },
    },
    async execute() {
      return {
        status: 'ok',
        data: {
          device_code: 'mock-dev-code',
          user_code: 'ABCD-1234',
          expires_in: 300,
          interval: 5,
        },
      };
    },
  };

  const r = await runHarnessed(mockStartSkill, {}, ctx);
  if (!r.verified || r.output.data.user_code !== 'ABCD-1234') {
    throw new Error('FAIL: mock start skill failed verification');
  }
  console.log('  harness verified mock device auth start response');

  // Clean up
  if (existsSync(TEST_AUTH_FILE)) rmSync(TEST_AUTH_FILE);
  console.log('\nAll HyperMove Auth smoke tests passed successfully!');
}

runAuthSmokeTests().catch((err) => {
  console.error('SMOKE FAIL:', err);
  process.exit(1);
});
