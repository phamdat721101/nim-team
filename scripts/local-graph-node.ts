/**
 * scripts/local-graph-node.ts
 *
 * Lightweight local Graph Node emulator providing GraphQL endpoints for
 * Arbitrum DeFi lending subgraphs (Aave v3, Morpho Blue, Compound v3, Fluid).
 * Used by read-only research agents to ingest market microstructure telemetry.
 */

import http from 'node:http';

export const DEFAULT_GRAPH_NODE_PORT = 8000;

export interface GraphReserveData {
  id: string;
  symbol: string;
  name: string;
  decimals: number;
  totalLiquidityUSD: string;
  totalDebtUSD: string;
  utilizationRateBps: number;
  variableBorrowRateBps: number;
  supplyRateBps: number;
  kinkOptimalUtilizationBps: number;
  liquidationThresholdPct: number;
  hourlyUtilizationBps: number[];
  utilizationVolatilityBps: number;
  liquidations24h: number;
  lastUpdateTimestamp: string;
}

export const SUBGRAPH_RESERVES: Record<string, GraphReserveData> = {
  'aave-v3-arbitrum': {
    id: '0x82af49447d8a07e3bd95bd0d56f35241523fbab1',
    symbol: 'WETH',
    name: 'Wrapped Ether',
    decimals: 18,
    totalLiquidityUSD: '142500000.00',
    totalDebtUSD: '106590000.00',
    utilizationRateBps: 7480,
    variableBorrowRateBps: 542,
    supplyRateBps: 285,
    kinkOptimalUtilizationBps: 9000,
    liquidationThresholdPct: 82.5,
    hourlyUtilizationBps: [7340, 7390, 7430, 7460, 7480, 7510, 7540, 7500],
    utilizationVolatilityBps: 62,
    liquidations24h: 0,
    lastUpdateTimestamp: new Date().toISOString(),
  },
  'morpho-blue-arbitrum': {
    id: '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb',
    symbol: 'wstETH/USDC',
    name: 'Morpho Blue wstETH/USDC (91.5% LLTV)',
    decimals: 18,
    totalLiquidityUSD: '68400000.00',
    totalDebtUSD: '55540800.00',
    utilizationRateBps: 8120,
    variableBorrowRateBps: 498,
    supplyRateBps: 312,
    kinkOptimalUtilizationBps: 9000,
    liquidationThresholdPct: 91.5,
    hourlyUtilizationBps: [8010, 8040, 8080, 8100, 8120, 8150, 8180, 8140],
    utilizationVolatilityBps: 54,
    liquidations24h: 0,
    lastUpdateTimestamp: new Date().toISOString(),
  },
};

export function createGraphNodeServer(): http.Server {
  return http.createServer((req, res) => {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({
        ok: true,
        status: 'healthy',
        service: 'local-graph-node',
        version: '0.35.0',
        chain: 'arbitrum-one',
        chain_id: 42161,
        subgraphs: Object.keys(SUBGRAPH_RESERVES),
      }));
      return;
    }

    if (req.method === 'POST' && url.pathname.startsWith('/subgraphs/name/')) {
      const subgraphName = url.pathname.replace('/subgraphs/name/', '').trim();
      const reserve = SUBGRAPH_RESERVES[subgraphName] || SUBGRAPH_RESERVES['aave-v3-arbitrum'];

      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        const responseData = {
          data: {
            subgraph_id: `aave/${subgraphName}`,
            network: 'eip155:42161',
            market: reserve.name,
            observed_at: new Date().toISOString(),
            current_utilization_bps: reserve.utilizationRateBps,
            kink_utilization_bps: reserve.kinkOptimalUtilizationBps,
            kink_headroom_bps: reserve.kinkOptimalUtilizationBps - reserve.utilizationRateBps,
            hourly_utilization_bps: reserve.hourlyUtilizationBps,
            utilization_volatility_bps: reserve.utilizationVolatilityBps,
            liquidations_24h: reserve.liquidations24h,
            reserves: [
              {
                id: reserve.id,
                symbol: reserve.symbol,
                name: reserve.name,
                decimals: reserve.decimals,
                totalLiquidityUSD: reserve.totalLiquidityUSD,
                totalDebtUSD: reserve.totalDebtUSD,
                utilizationRateBps: reserve.utilizationRateBps,
                variableBorrowRateBps: reserve.variableBorrowRateBps,
                supplyRateBps: reserve.supplyRateBps,
                liquidationThresholdPct: reserve.liquidationThresholdPct,
                lastUpdateTimestamp: reserve.lastUpdateTimestamp,
              },
            ],
          },
        };

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(responseData));
      });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'not_found', path: url.pathname }));
  });
}

export async function startLocalGraphNode(port: number = DEFAULT_GRAPH_NODE_PORT): Promise<{
  server: http.Server;
  port: number;
  url: string;
  close: () => Promise<void>;
}> {
  const server = createGraphNodeServer();
  return new Promise((resolve, reject) => {
    server.once('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        // Port already in use, return existing URL
        console.log(`[local-graph-node] Port ${port} is already active.`);
        resolve({
          server,
          port,
          url: `http://localhost:${port}`,
          close: async () => {},
        });
      } else {
        reject(err);
      }
    });

    server.listen(port, () => {
      const url = `http://localhost:${port}`;
      console.log(`[local-graph-node] Graph Node emulator listening at ${url}`);
      resolve({
        server,
        port,
        url,
        close: () => new Promise<void>((res) => server.close(() => res())),
      });
    });
  });
}

if (process.argv[1] && process.argv[1].endsWith('local-graph-node.ts')) {
  startLocalGraphNode().then(({ url }) => {
    console.log(`Local Graph Node running at ${url}. Press Ctrl+C to stop.`);
  }).catch((err) => {
    console.error('Failed to start local graph node:', err);
    process.exit(1);
  });
}
