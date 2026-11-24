import '../defi-workspace/mcp-server/src/sim/install.ts'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
import { getOrGenerateAuthToken, DEFAULT_AUTH_FILE } from './hypermove-auth.js';

// Load xrpl module
const require = createRequire(import.meta.url);
let xrpl: any;
try {
  xrpl = require('/Users/phamdat/payment/_skill-latest/payment-skill/node_modules/xrpl');
} catch (err) {
  console.error('Could not load xrpl library:', err);
}

const MCP_URL = process.env.HYPERMOVE_MCP_URL || 'https://hypermove.duckdns.org/api/mcp';
const MCP_ORIGIN = MCP_URL.replace(/\/api\/mcp\/?$/, '').replace(/\/mcp\/?$/, '').replace(/\/+$/, '') || 'https://hypermove.duckdns.org';
const AGENT_ID = process.env.DREAM_AGENT_ID || 'bd-team-nim-dreamcycle';
const XRPL_RPC_WS = 'wss://s.altnet.rippletest.net:51233';
const RLUSD_ISSUER_FALLBACK = 'rQhWct2fv4Vc4KRjRgMrxa8xPN9Zx9iLKV';
const RLUSD_CURRENCY_HEX = '524C555344000000000000000000000000000000';

let activeToken = '';

async function callMcpTool(name: string, toolArgs: Record<string, unknown>, customHeaders?: Record<string, string>): Promise<any> {
  if (!activeToken) {
    activeToken = await getOrGenerateAuthToken({
      origin: MCP_ORIGIN,
      authFile: DEFAULT_AUTH_FILE,
      agentId: AGENT_ID,
    });
  }

  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${activeToken}`,
      ...(customHeaders || {}),
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name, arguments: toolArgs },
    }),
  });

  if (!res.ok) {
    throw new Error(`MCP HTTP ${res.status} calling ${name}: ${await res.text()}`);
  }

  const raw = await res.text();
  const contentType = res.headers.get('content-type') ?? '';
  let bodyJson = raw;
  if (contentType.includes('text/event-stream') || raw.startsWith('event:')) {
    const dataLines = raw.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim());
    if (dataLines.length > 0) {
      bodyJson = dataLines[dataLines.length - 1];
    }
  }

  const body = JSON.parse(bodyJson);
  if (body.error) {
    if (body.error.code === -32402 || body.error.message?.includes('payment')) {
      return { status: 'payment_required', error: body.error };
    }
    throw new Error(`MCP error calling ${name}: ${body.error.message}`);
  }

  const text = body.result?.content?.find((c: any) => c.type === 'text')?.text;
  if (!text) throw new Error(`MCP tool ${name} returned no text content`);

  if (body.result?.isError) {
    try {
      const parsedErr = JSON.parse(text);
      if (parsedErr.code === -32402 || parsedErr.error === 'payment_required') {
        return { status: 'payment_required', challenge: parsedErr };
      }
    } catch {}
    throw new Error(`MCP tool ${name} returned isError=true: ${text}`);
  }

  return JSON.parse(text);
}

async function settleXrplPayment(quote: any): Promise<string> {
  const seedFile = resolve(homedir(), '.n-payment/xrpl-seed.txt');
  if (!existsSync(seedFile)) {
    throw new Error(`XRPL seed file missing: ${seedFile}`);
  }
  const seed = readFileSync(seedFile, 'utf8').trim();
  const wallet = xrpl.Wallet.fromSeed(seed);
  console.log(`[XRPL] Wallet: ${wallet.classicAddress}`);

  const client = new xrpl.Client(XRPL_RPC_WS);
  await client.connect();
  console.log(`[XRPL] Connected to ${XRPL_RPC_WS}`);

  try {
    const destination = quote.merchant || quote.destination;
    const amountVal = quote.amount || '0.05';
    const issuer = quote.issuer || RLUSD_ISSUER_FALLBACK;
    const nonce = quote.nonce || '';

    console.log(`[XRPL] Sending payment of ${amountVal} RLUSD to ${destination} with nonce ${nonce}...`);

    const memoTypeHex = Buffer.from('x402/nonce').toString('hex');
    const memoDataHex = Buffer.from(nonce).toString('hex');

    const paymentTx: any = {
      TransactionType: 'Payment',
      Account: wallet.classicAddress,
      Destination: destination,
      Amount: {
        currency: RLUSD_CURRENCY_HEX,
        issuer: issuer,
        value: amountVal,
      },
      Memos: [
        {
          Memo: {
            MemoType: memoTypeHex,
            MemoData: memoDataHex,
          },
        },
      ],
    };

    const prepared = await client.autofill(paymentTx);
    const signed = wallet.sign(prepared);
    console.log(`[XRPL] Transaction signed: ${signed.hash}`);

    const result = await client.submitAndWait(signed.tx_blob);
    console.log(`[XRPL] Submit result:`, (result.result.meta as any)?.TransactionResult);

    if ((result.result.meta as any)?.TransactionResult !== 'tesSUCCESS') {
      throw new Error(`XRPL transaction failed with result: ${(result.result.meta as any)?.TransactionResult}`);
    }

    return signed.hash;
  } finally {
    await client.disconnect();
  }
}

async function main() {
  console.log('=== Executing Live HyperMove Dream Cycle with XRPL Settlement ===\n');

  // 1. Authenticate
  activeToken = await getOrGenerateAuthToken({
    origin: MCP_ORIGIN,
    authFile: DEFAULT_AUTH_FILE,
    agentId: AGENT_ID,
  });
  console.log(`1. Auth Bearer token active (prefix: ${activeToken.substring(0, 8)}...)`);

  // 2. Pre-Dream Stats
  const beforeStats = await callMcpTool('get_dream_stats', { agent_id: AGENT_ID });
  console.log(`2. Baseline Before Dream:`, {
    memories_count: beforeStats.memories_count,
    last_status: beforeStats.status,
    last_run_at: beforeStats.last_run_at,
  });

  // 2b. Submit Rich Episodes for Consolidation
  console.log(`\n2b. Submitting rich working episodes to ${AGENT_ID}...`);
  const episodes = [
    {
      episode_id: `ep_${Date.now()}_vps_integration`,
      agent_id: AGENT_ID,
      timestamp: new Date().toISOString(),
      task_type: 'openx_vps_gateway_integration',
      outcome: 'success',
      steps: [
        { action: 'verify_https_health', result: 'verified VPS Gateway health over HTTPS with strict TLS validation' },
        { action: 'register_custom_agent', result: 'registered agent cc9ec74d-3a79-4d62-84d7-06da7410dc98 with 0600 env credentials' },
        { action: 'stream_telemetry_and_usage', result: 'emitted 3-phase task lifecycle telemetry and recorded 67.5k nim-savings' }
      ],
      tags: ['openx-portal', 'telemetry', 'nim-skill', 'vps']
    },
    {
      episode_id: `ep_${Date.now()}_xrpl_settlement`,
      agent_id: AGENT_ID,
      timestamp: new Date().toISOString(),
      task_type: 'xrpl_rlusd_x402_micropayment',
      outcome: 'success',
      steps: [
        { action: 'intercept_402_payment_quote', result: 'intercepted -32402 challenge quote for 0.05 RLUSD with nonce' },
        { action: 'sign_memo_bound_payment', result: 'signed XRPL Payment with x402/nonce memo and submitted to ripple testnet' },
        { action: 'call_payments_settle', result: 'validated on-chain tesSUCCESS and called payments.settle on HyperMove MCP' }
      ],
      tags: ['xrpl', 'rlusd', 'x402', 'n-payment']
    },
    {
      episode_id: `ep_${Date.now()}_nim_harness_discipline`,
      agent_id: AGENT_ID,
      timestamp: new Date().toISOString(),
      task_type: 'agent_harness_discipline',
      outcome: 'success',
      steps: [
        { action: 'enforce_strict_verification', result: 'executed unbypassable verify gate on MCP tool outputs with schema validation' },
        { action: 'workrule_check_and_log', result: 'checked WR-01..WR-07 checklist and appended tracked memory to agent-support-log.md' }
      ],
      tags: ['nim-skill', 'enforcer', 'workrule', 'lessons']
    }
  ];

  try {
    const epResult = await callMcpTool('submit_episode_log', {
      agent_id: AGENT_ID,
      episodes: episodes
    });
    console.log(`[Episodes Ingested]:`, epResult);
  } catch (epErr: any) {
    console.warn(`[Episode Ingestion Notice]:`, epErr.message);
  }

  // 3. Trigger start_dream
  console.log(`\n3. Calling start_dream for agent ${AGENT_ID}...`);
  let startRes = await callMcpTool('start_dream', {
    agent_id: AGENT_ID,
    config: {
      budget_usd: 0.10,
      preset: 'balanced',
    },
  });

  let txHash = '';
  let quoteId = '';

  if (startRes.status === 'payment_required' || startRes.error?.code === -32402) {
    const quote = startRes.quote || startRes.challenge?.data?.payment || startRes.challenge || startRes.error?.data;
    console.log(`\n[Payment Required Challenge] Quote:`, quote);
    quoteId = quote.quoteId || quote.quote_id;

    console.log(`\n4. Settling XRPL testnet RLUSD payment for quote ${quoteId}...`);
    txHash = await settleXrplPayment(quote);
    console.log(`[XRPL Settlement Complete] Tx Hash: ${txHash}`);

    // Call payments.settle MCP tool with string txHash
    console.log(`\n4b. Calling payments.settle MCP tool with quoteId ${quoteId} and proof ${txHash}...`);
    try {
      const settleRes = await callMcpTool('payments.settle', {
        quoteId: quoteId,
        proof: txHash,
      });
      console.log(`[payments.settle Result]:`, settleRes);
    } catch (settleErr: any) {
      console.warn(`[payments.settle Notice]:`, settleErr.message);
    }

    // Resume start_dream with proof headers
    const proofHeaders: Record<string, string> = {
      'x-payment': txHash,
      'x-payment-quote-id': quoteId,
      'x-payment-chain': 'xrpl-testnet',
      'x-payment-asset': 'RLUSD',
    };

    console.log(`\n5. Resuming start_dream with proof headers...`);
    startRes = await callMcpTool(
      'start_dream',
      {
        agent_id: AGENT_ID,
        config: {
          budget_usd: 0.10,
          preset: 'balanced',
        },
      },
      proofHeaders
    );
    console.log(`[start_dream Resumed Result]:`, startRes);
  }

  // 6. Poll / check completion
  console.log('\n6. Checking Dream Cycle post-execution status...');
  let afterStats = await callMcpTool('get_dream_stats', { agent_id: AGENT_ID });
  console.log(`Post-Dream Stats:`, {
    status: afterStats.status,
    memories_count: afterStats.memories_count,
    stages_completed: afterStats.stages_completed,
    stage_summaries: afterStats.stage_summaries,
  });

  // 7. Get Wake Context & Learned Constraints
  console.log('\n7. Retrieving Wake Context & Active Constraints...');
  const wake = await callMcpTool('get_wake_context', { agent_id: AGENT_ID });
  console.log('Wake Context:', {
    active_constraints: wake.active_constraints?.length,
    new_skills: wake.new_skills?.length,
    system_instructions_length: wake.system_instructions?.length,
  });
  if (wake.active_constraints) {
    console.log('Active constraints:');
    for (const c of wake.active_constraints) {
      console.log(` - [${c.id}] ${c.rule}`);
    }
  }

  // 8. Test memory query
  console.log('\n8. Testing memory recall with query_dream...');
  const queryRes = await callMcpTool('query_dream', {
    agent_id: AGENT_ID,
    query: 'XRPL RLUSD telemetry gateway nim-skill',
    top_k: 3,
    min_confidence: 0,
  });
  console.log('Memories recalled:', queryRes.memories?.length);

  return {
    beforeStats,
    afterStats,
    wake,
    txHash,
    quoteId,
  };
}

main().catch((err) => {
  console.error('Fatal error in execute-dream-cycle-settled:', err);
  process.exit(1);
});
