import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const USDT_TYPE = '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN';

const candidates: Record<string, string> = {
  USDC: USDC_TYPE,
  USDT: USDT_TYPE,
  DEEP: '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP',
  WAL: '0x9f992e89545447886474f01869d2b9c52e61b702336494167104b60086888136::wal::WAL',
  BUCK: '0xce7ff77a83ea0cb6fd39bd8748e2ec89a3f41e8efdc3f4eb123e0ca37b184db2::buck::BUCK',
  AUSD: '0x2053d08c1e2bd02791056171aab073ff5884fb6fa41357537224da9acf1d09ba::ausd::AUSD',
  HASUI: '0xbde4ba4c2e274a60ce15c1cfff9e5c42e41654ac8b6d906a57efa4bd3c29f47d::hasui::HASUI',
  AFSUI: '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI',
  CETUS: '0x06864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS',
  ETH: '0xd0e89b2af5e4910726fbcd8b8dd37bb79b29e5f83f7491bca830e94f7f226d29::eth::ETH'
};

async function testTriangular() {
  const client = new AggregatorClient({});
  console.log('Searching triangular routes: SUI -> TokenA -> TokenB -> SUI...');
  const amounts = [10_000_000, 50_000_000, 100_000_000, 1_000_000_000, 10_000_000_000, 445_000_000_000];

  const keys = Object.keys(candidates);
  for (let i = 0; i < keys.length; i++) {
    for (let j = 0; j < keys.length; j++) {
      if (i === j) continue;
      const nameA = keys[i];
      const nameB = keys[j];
      const typeA = candidates[nameA];
      const typeB = candidates[nameB];

      for (const amt of amounts) {
        try {
          const r1 = await client.findRouters({ from: SUI_TYPE, target: typeA, amount: amt, byAmountIn: true });
          if (!r1 || !r1.amountOut || Number(r1.amountOut.toString()) === 0) continue;
          const mid1 = Number(r1.amountOut.toString());

          const r2 = await client.findRouters({ from: typeA, target: typeB, amount: mid1, byAmountIn: true });
          if (!r2 || !r2.amountOut || Number(r2.amountOut.toString()) === 0) continue;
          const mid2 = Number(r2.amountOut.toString());

          const r3 = await client.findRouters({ from: typeB, target: SUI_TYPE, amount: mid2, byAmountIn: true });
          if (!r3 || !r3.amountOut || Number(r3.amountOut.toString()) === 0) continue;
          const out = Number(r3.amountOut.toString());

          const diff = out - amt;
          if (diff > 0) {
            const diffSui = diff / 1e9;
            const diffUsd = diffSui * 2.25;
            console.log(`🎯 PROFIT FOUND! SUI -> ${nameA} -> ${nameB} -> SUI (amt: ${(amt/1e9).toFixed(4)} SUI): +${diffSui.toFixed(6)} SUI ($${diffUsd.toFixed(4)})`);
          }
        } catch {}
      }
    }
  }
  console.log('Search complete.');
}

testTriangular().catch(console.error);
