import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function percent(fraction) {
  if (fraction === null || fraction === undefined) return 'unknown';
  const match = String(fraction).match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!match) throw new Error('Invalid decimal rate');
  const [, sign, whole, decimal = ''] = match;
  const scale = 10n ** BigInt(decimal.length);
  const value = BigInt(whole + decimal) * 100n;
  const tail = (value % scale).toString().padStart(decimal.length, '0').replace(/0+$/, '');
  return sign + (value / scale).toString() + (tail ? '.' + tail : '') + '%';
}

export function ratesRequest(digest, requestId = randomUUID()) {
  if (!/^[a-f0-9]{64}$/.test(digest)) throw new Error('Missing current ratesContractDigest');
  return {
    schemaVersion: 'finance.rates.request/1', requestId,
    ratesContractDigest: digest, networks: ['flare'],
    assets: [{ symbol: 'XRP' }, { symbol: 'FXRP' }],
    side: 'both', includeDocumented: false,
  };
}

export function extractRatesDigest(capabilities) {
  const matches = (capabilities.warnings ?? [])
    .filter(w => typeof w === 'string' && /^ratesContractDigest:[a-f0-9]{64}$/.test(w));
  if (matches.length !== 1) throw new Error('Capabilities did not return one current rates digest');
  return matches[0].slice('ratesContractDigest:'.length);
}

function unpack(result) {
  if (result.isError) throw new Error('MCP tool returned an error');
  const body = result.structuredContent ?? JSON.parse(
    result.content.find(c => c.type === 'text')?.text ?? '{}'
  );
  if (body.kind === 'error' || body.ok === false) throw new Error('Finance request was rejected');
  return body;
}

async function connect(url, token) {
  const { Client } = await import('@modelcontextprotocol/sdk/client/index.js');
  const { StreamableHTTPClientTransport } = await import('@modelcontextprotocol/sdk/client/streamableHttp.js');
  const endpoint = new URL(url);
  if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) {
    throw new Error('MCP_URL must be HTTPS without embedded credentials');
  }
  const client = new Client({ name: 'flare-rates-demo', version: '1.0.0' });
  const requestInit = token ? { headers: { authorization: `Bearer ${token}` } } : {};
  await client.connect(new StreamableHTTPClientTransport(endpoint, { requestInit }));
  return client;
}

export async function liveRates(client) {
  const catalog = await client.listTools();
  const names = new Set(catalog.tools.map(t => t.name));
  if (!names.has('finance_get_capabilities_v1') || !names.has('finance_get_lending_rates_v1')) {
    throw new Error('Authenticated Finance rate tools are not exposed by this endpoint');
  }
  const id = randomUUID();
  const capabilities = unpack(await client.callTool({
    name: 'finance_get_capabilities_v1',
    arguments: {
      schemaVersion: 'finance.request/1', requestId: id,
      idempotency_key: id, network: 'xrpl', operation: 'capabilities',
    },
  }));
  const digest = extractRatesDigest(capabilities);
  const rates = unpack(await client.callTool({
    name: 'finance_get_lending_rates_v1', arguments: ratesRequest(digest),
  }));
  if (rates.schemaVersion !== 'finance.rates.response/1' || rates.execution !== false) {
    throw new Error('Unexpected rate response or execution boundary');
  }
  return rates;
}

async function main() {
  const mode = process.argv[2] ?? '--live';
  if (mode === '--request') {
    console.log('Request template - authenticated Finance MCP (not executed)');
    console.log('First: finance_get_capabilities_v1 -> current ratesContractDigest');
    console.log('Then:  finance_get_lending_rates_v1');
    console.log('');
    console.log('  schemaVersion:       finance.rates.request/1');
    console.log('  requestId:           <new unique id>');
    console.log('  ratesContractDigest: <from capabilities warnings>');
    console.log('  networks:            ["flare"]');
    console.log('  assets:              [{"symbol":"XRP"},{"symbol":"FXRP"}]');
    console.log('  side:                "both"');
    console.log('  includeDocumented:   false');
    console.log('');
    console.log('Use the dynamic digest; do not hardcode an old one.');
    return;
  }
  if (mode === '--example') {
    const sample = JSON.parse(fs.readFileSync(process.argv[3] ?? 'recorded-example.json', 'utf8'));
    if (sample.mode !== 'historical-production-summary' || sample.liveRateFetchedForThisVideo !== false) {
      throw new Error('Replay must be explicitly labeled historical');
    }
    console.log('SAVED PRODUCTION SUMMARY - NOT A LIVE RATE FETCH');
    console.log('Captured: ' + sample.capturedAt);
    console.log('');
    console.log('Product             Annualized yield    Rate kind');
    console.log('----------------------------------------------------------');
    for (const row of sample.rates) {
      console.log(row.asset.padEnd(20) + percent(row.annualizedFraction).padEnd(20) + row.rateKind);
    }
    console.log('');
    console.log('Kinetic supply/borrow: not in this saved summary.');
    console.log('These are trailing yields, not guaranteed future returns.');
    console.log('Read each live row\'s window and observation time.');
    return;
  }
  if (mode === '--public-check') {
    const client = await connect('https://mcp.overguild.com');
    try {
      const tools = await client.listTools();
      const exposed = tools.tools.some(t => t.name === 'finance_get_lending_rates_v1');
      console.log('Live check: public flashloan MCP');
      console.log('Finance rate tool exposed: ' + (exposed ? 'yes' : 'no'));
      if (!exposed) console.log('Use the authenticated Finance MCP for live Flare rates.');
    } finally { await client.close(); }
    return;
  }
  if (mode !== '--live') throw new Error('Use --public-check, --request, --example or --live');
  const url = process.env.MCP_URL, token = process.env.MCP_TOKEN;
  if (!url || !token) {
    console.log('AUTH_REQUIRED: configure MCP_URL and MCP_TOKEN privately.');
    console.log('Then run: node flare-rates.mjs --live');
    console.log('No wallet signature or transaction is required.');
    process.exitCode = 2;
    return;
  }
  const client = await connect(url, token);
  try {
    const rates = await liveRates(client);
    console.log(JSON.stringify(rates, null, 2));
  } finally { await client.close(); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(() => {
    // Provider errors may include secret-bearing URLs. Do not print raw exceptions.
    console.error('REQUEST_FAILED: check authentication, endpoint, current contract and coverage.');
    process.exitCode = 1;
  });
}
