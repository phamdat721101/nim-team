import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

function unpack(result) {
  if (result.isError) throw new Error('MCP returned a tool error');
  const body = result.structuredContent ?? JSON.parse(
    result.content.find(item => item.type === 'text')?.text ?? '{}'
  );
  if (body.ok !== true) throw new Error('Research request failed');
  return body;
}

const client = new Client({ name: 'xrpl-builder-readonly', version: '1.0.0' });
try {
  await client.connect(new StreamableHTTPClientTransport(
    new URL('https://mcp.overguild.com')
  ));
  const catalog = await client.listTools();
  const names = new Set(catalog.tools.map(tool => tool.name));
  for (const name of ['flashloan_capabilities', 'xrpl_discover_arbitrage_routes',
    'xrpl_simulate_arbitrage_route']) {
    if (!names.has(name)) throw new Error(`Unavailable tool: ${name}`);
  }
  const caps = unpack(await client.callTool({
    name: 'flashloan_capabilities', arguments: {}
  }));
  const discovered = unpack(await client.callTool({
    name: 'xrpl_discover_arbitrage_routes',
    arguments: {
      network: 'xrpl',
      assets: [
        { kind: 'xrp' },
        { kind: 'issued', currency: '524C555344000000000000000000000000000000',
          issuer: 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De' }
      ],
      funding: { mode: 'hypothetical', balances: [
        { asset: { kind: 'xrp' }, amount: '10' }
      ] }
    }
  }));
  const estimated = unpack(await client.callTool({
    name: 'xrpl_simulate_arbitrage_route',
    arguments: { routes: discovered.data }
  }));
  console.log(JSON.stringify({
    capabilities: caps.data.networks,
    ledger: discovered.data.payload.ledger_index,
    status: estimated.data.status,
    atomicityProven: estimated.data.atomicity_proven,
    routes: estimated.data.routes,
    assumptions: estimated.data.assumptions,
    execution: estimated.execution
  }, null, 2));
} finally {
  await client.close();
}
