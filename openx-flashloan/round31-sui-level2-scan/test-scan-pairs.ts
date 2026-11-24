import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const WAL_TYPE = '0x9f992e89545447886474f01869d2b9c52e61b702336494167104b60086888136::wal::WAL';
const BUCK_TYPE = '0xce7ff77a83ea0cb6fd39bd8748e2ec89a3f41e8efdc3f4eb123e0ca37b184db2::buck::BUCK';
const NAVX_TYPE = '0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX';
const SUDENG_TYPE = '0x8993129d72e733985f7f1a00396cbd055bad6f817fee36576ce483c8bbb8b87b::sudeng::SUDENG';
const NS_TYPE = '0x5145494a5f5100e645e4b0aa950fa6b68f614e8c59e17bc5ded3495123a79178::ns::NS';
const HASUI_TYPE = '0xbde4ba4c2e274a60ce15c1c0f9a942cd8b6817509d292722d42236082f98f7ab::hasui::HASUI';

const candidates = [
  { name: 'WAL', type: WAL_TYPE },
  { name: 'BUCK', type: BUCK_TYPE },
  { name: 'NAVX', type: NAVX_TYPE },
  { name: 'SUDENG', type: SUDENG_TYPE },
  { name: 'NS', type: NS_TYPE },
  { name: 'HASUI', type: HASUI_TYPE }
];

async function scan() {
  const cetus = new AggregatorClient({});
  console.log('Testing fresh tokens across multiple trade sizes...\n');

  const testSizes = [
    { label: '0.01 SUI (10M MIST)', amount: 10_000_000 },
    { label: '0.05 SUI (50M MIST)', amount: 50_000_000 },
    { label: '1 SUI (1B MIST)', amount: 1_000_000_000 },
    { label: '10 SUI (10B MIST)', amount: 10_000_000_000 },
    { label: '445 SUI ($1,000 USD)', amount: 445_000_000_000 },
    { label: '47,500 SUI (95% of 50k SUI)', amount: 47_500_000_000_000 }
  ];

  for (const c of candidates) {
    console.log(`=== Candidate: ${c.name} ===`);
    for (const s of testSizes) {
      try {
        const r1 = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: s.amount, byAmountIn: true });
        if (!r1 || !r1.amountOut) {
          console.log(`  [${s.label}] Hop 1 (SUI -> ${c.name}) NO ROUTE`);
          continue;
        }
        const mid = Number(r1.amountOut.toString());
        const r2 = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: mid, byAmountIn: true });
        if (!r2 || !r2.amountOut) {
          console.log(`  [${s.label}] Hop 2 (${c.name} -> SUI) NO ROUTE`);
          continue;
        }
        const out = Number(r2.amountOut.toString());
        const diff = out - s.amount;
        const bps = (diff / s.amount) * 10000;
        console.log(`  [${s.label}] In: ${s.amount} -> Mid: ${mid} -> Out: ${out} | Diff: ${diff > 0 ? '+' : ''}${diff} MIST (${bps.toFixed(2)} bps)`);
      } catch (err: any) {
        console.log(`  [${s.label}] Error: ${err.message?.slice(0, 80)}`);
      }
    }
    console.log('');
  }
}

scan().catch(console.error);
