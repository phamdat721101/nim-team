import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const USDT = '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN';
const AUSD = '0x2053d9e621994a0d7258444a8b7928757424b9f12354160a4f74f76050a01844::ausd::AUSD';
const HASUI = '0xbde4ba4c2e274a60ce15c1c0f9a942cd8b6817509d292722d42236082f98f7ab::hasui::HASUI';
const VSUI = '0x5449a8c160e9e86dd61aa0337d6bb30ff70a5750e535ca44475467484a20b0ee::vsui::VSUI';
const AFSUI = '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI';

async function scan() {
  const cetus = new AggregatorClient({});
  console.log('Testing pairs for $1,000 swap profitability...\n');

  const pairs = [
    { name: 'SUI <-> USDC', from: SUI, to: USDC, inAmount: 444_444_444_444 },
    { name: 'USDC <-> USDT', from: USDC, to: USDT, inAmount: 1000_000_000 },
    { name: 'USDC <-> AUSD', from: USDC, to: AUSD, inAmount: 1000_000_000 },
    { name: 'SUI <-> AFSUI', from: SUI, to: AFSUI, inAmount: 444_444_444_444 },
    { name: 'SUI <-> HASUI', from: SUI, to: HASUI, inAmount: 444_444_444_444 },
    { name: 'SUI <-> VSUI', from: SUI, to: VSUI, inAmount: 444_444_444_444 },
  ];

  for (const p of pairs) {
    try {
      const r1 = await cetus.findRouters({ from: p.from, target: p.to, amount: p.inAmount, byAmountIn: true });
      if (!r1 || !r1.amountOut) {
        console.log(`${p.name}: Hop 1 no route`);
        continue;
      }
      const mid = Number(r1.amountOut.toString());
      const r2 = await cetus.findRouters({ from: p.to, target: p.from, amount: mid, byAmountIn: true });
      if (!r2 || !r2.amountOut) {
        console.log(`${p.name}: Hop 2 no route`);
        continue;
      }
      const out = Number(r2.amountOut.toString());
      const diff = out - p.inAmount;
      const bps = (diff / p.inAmount) * 10000;
      console.log(`${p.name.padEnd(20)}: In ${p.inAmount} -> Out ${out} | Diff: ${diff} (${bps.toFixed(2)} bps)`);
    } catch (e: any) {
      console.log(`${p.name}: Error ${e.message?.slice(0, 50)}`);
    }
  }
}

scan().catch(console.error);
