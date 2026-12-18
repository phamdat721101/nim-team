import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EvmMarket } from '../src/adapters/evmMarket.ts';
import { resolveTychoProtocols, TychoMarket } from '../src/adapters/tychoMarket.ts';
import type { EvalCtx } from '../src/analyzer/context.ts';
import type { IntentCandidate } from '../src/types.ts';

test('TychoMarket: disabled by default when no sidecarUrl or apiKey', async () => {
  const prevUrl = process.env.TYCHO_SIDECAR_URL;
  const prevKey = process.env.TYCHO_API_KEY;
  delete process.env.TYCHO_SIDECAR_URL;
  delete process.env.TYCHO_API_KEY;
  try {
    const m = new TychoMarket();
    assert.equal(m.isEnabled(), false);
    const h = await m.health();
    assert.equal(h.ok, false);
    assert.equal(h.mode, 'disabled');
    const q = await m.quote({
      chainId: 8453,
      tokenIn: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      tokenOut: '0x4200000000000000000000000000000000000006',
      amountIn: '1000000000',
    });
    assert.equal(q, undefined);
  } finally {
    if (prevUrl !== undefined) process.env.TYCHO_SIDECAR_URL = prevUrl;
    if (prevKey !== undefined) process.env.TYCHO_API_KEY = prevKey;
  }
});

test('TychoMarket: hosted health reports 401 cleanly without throwing', async () => {
  const m = new TychoMarket({ apiKey: 'bad-key', hostedUrl: 'https://tycho.example' });
  assert.equal(m.isEnabled(), true);
  const h = await m.health(async () => new Response('', { status: 401 }));
  assert.equal(h.ok, false);
  assert.equal(h.mode, 'hosted');
  assert.equal(h.status, 401);
});

test('TychoMarket: sidecar quote returns Quote on 200 and undefined on failure', async () => {
  const m = new TychoMarket({ sidecarUrl: 'http://127.0.0.1:8787' });
  const q = await m.quote(
    {
      chainId: 8453,
      tokenIn: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      tokenOut: '0x4200000000000000000000000000000000000006',
      amountIn: '1000000000',
    },
    async () =>
      new Response(JSON.stringify({ amountOut: '712000000000000000', route: 'tycho:uni-v4', gasUnits: 145000, atMs: 12345 }), {
        status: 200,
      }),
  );
  assert.deepEqual(q, {
    amountOut: '712000000000000000',
    route: 'tycho:uni-v4',
    gasUnits: 145000,
    atMs: 12345,
  });

  const qFail = await m.quote(
    {
      chainId: 8453,
      tokenIn: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      tokenOut: '0x4200000000000000000000000000000000000006',
      amountIn: '1000000000',
    },
    async () => new Response('err', { status: 503 }),
  );
  assert.equal(qFail, undefined);
});

test('resolveTychoProtocols: maps defi-workspace venue IDs to Tycho protocol_systems', () => {
  const systems = resolveTychoProtocols(['uniswap-v3', 'uniswap-v4', 'pancake-v3', 'balancer-v3', 'curve']);
  assert.deepEqual(systems, ['uniswap_v3', 'uniswap_v4', 'uniswap_v4_hooks', 'pancakeswap_v3', 'balancer_v3', 'curve']);
});

test('EvmMarket.quote: races TychoMarket.quote when enabled and returns best quote', async () => {
  const tycho = new TychoMarket({ sidecarUrl: 'http://127.0.0.1:8787' });
  tycho.quote = async () => ({ amountOut: '999000000000000000', route: 'tycho:uni-v4', gasUnits: 120000, atMs: 12345 });
  const evm = new EvmMarket(
    { 'eip155:8453': 'http://127.0.0.1:1' },
    {},
    '0x0000000000000000000000000000000000000001',
    { quoteMs: 500, simMs: 500 },
    tycho,
  );
  evm.client = () => ({ simulateContract: async () => { throw new Error('offline'); } }) as unknown as ReturnType<EvmMarket['client']>;
  const cand = {
    destChain: 'eip155:8453',
    inputs: [{ asset: 'eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', amount: { raw: '1000000000', decimals: 6 } }],
    outputs: [{ asset: 'eip155:8453/erc20:0x4200000000000000000000000000000000000006', amount: { raw: '500000000000000000', decimals: 18 }, recipient: '0x0000000000000000000000000000000000000001' }],
  } as unknown as IntentCandidate;
  const q = await evm.quote(cand, {} as EvalCtx);
  assert.deepEqual(q, {
    amountOut: '999000000000000000',
    route: 'tycho:uni-v4',
    gasUnits: 370000,
    atMs: 12345,
  });
});
