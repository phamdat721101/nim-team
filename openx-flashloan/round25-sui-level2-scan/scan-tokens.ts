import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';

// 40 previously traded tokens to STRICTLY EXCLUDE:
// WAL, SUI, CETUS, DEEP, USDB, NAVX, haSUI, afSUI, suiUSDT, NS, HIPPO, AUSD, SCA, vSUI, USDSUI,
// BUCK, TRUTH, LBTC, MAGMA, HAEDAL, MMT, SEND, IKA, USDY, DMC, xBTC, enzoBTC, FUD, BLUB, LOFI,
// JACKSON, TURBOS, NEOM, AIMOVORO, ETH, STSUI, SOL, wUSDC, wUSDT, WBTC

const freshCandidates = [
  { name: 'Native USDT', type: '0x375e64307b500333961d69ba741faf1e0b503027b6bd10f983638b939a89793c::usdt::USDT' },
  { name: 'sSUI (Spring SUI)', type: '0x83556891f4a0f233ce7b05cfe7f957d4020492a34f5405b2cb9377d060bef4bf::spring_sui::SPRING_SUI' },
  { name: 'Wormhole WETH', type: '0xaf8cd5edc19c4512d47c86494d34724c1bb5522f59159947752f27d41440e94f::coin::COIN' },
  { name: 'Native USDC', type: '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC' },
  { name: 'BLUE', type: '0xe8265be715c0aa66eb680954b85c889311311ff9b7e7136eb788b17316719597::blue::BLUE' },
  { name: 'PEPE', type: '0x53d6eb6a58b68851352e4668b37e2ab7a2a0c6d5ec8c819bc5a420556e5aa81e::pepe::PEPE' },
  { name: 'TYPUS', type: '0xf8a88370154e15da6f7efb0c2db9c6d32aa6c382103f4f722a45d064cf6e6ff6::typus::TYPUS' },
  { name: 'UP', type: '0x07936a7eb49392e21b79f6e6fb12ea354c498305c6d376eb80a0680db45d7d80::up::UP' },
  { name: 'kSUI', type: '0x2c986414dbb108855e927c49156499878bb7c5d376fe74cc9e28f24416198f1f::ksui::KSUI' }
];

async function scan() {
  const cetus = new AggregatorClient({});
  console.log('--- SCANNING FRESH CANDIDATES ON SUI ---');
  for (const c of freshCandidates) {
    try {
      const r1 = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: 10_000_000, byAmountIn: true });
      if (r1 && r1.amountOut.toString() !== '0') {
        const out = Number(r1.amountOut.toString());
        const r2 = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: out, byAmountIn: true });
        if (r2 && r2.amountOut.toString() !== '0') {
          const back = Number(r2.amountOut.toString());
          const net = back - 10_000_000;
          console.log(`[PASS: 10M MIST] ${c.name}: Net = ${net > 0 ? '+' : ''}${net} MIST (${(net*10000/10000000).toFixed(2)} bps)`);
          console.log(`  Leg 1: ${r1.paths.map(p => p.provider).join(' -> ')}`);
          console.log(`  Leg 2: ${r2.paths.map(p => p.provider).join(' -> ')}`);
        } else {
          console.log(`[NO_BACK] ${c.name}`);
        }
      } else {
        console.log(`[NO_ROUTE] ${c.name}`);
      }
    } catch (e: any) {
      console.log(`[ERR] ${c.name}:`, e.message?.slice(0, 60));
    }
  }

  // Also test $1000 USD size (444.44 SUI = 444,444,444,444 MIST)
  const size1000UsdMist = 444_444_444_444; // $1000 USD
  console.log('\n--- TESTING $1,000 USD SWAP SIZE (444.44 SUI) ---');
  for (const c of freshCandidates.slice(0, 4)) {
    try {
      const r1 = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: size1000UsdMist, byAmountIn: true });
      if (r1 && r1.amountOut.toString() !== '0') {
        const out = Number(r1.amountOut.toString());
        const r2 = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: out, byAmountIn: true });
        if (r2 && r2.amountOut.toString() !== '0') {
          const back = Number(r2.amountOut.toString());
          const net = back - size1000UsdMist;
          console.log(`[$1,000 TEST] ${c.name}: Return = ${(back/1e9).toFixed(2)} SUI | Net Delta = ${(net/1e9).toFixed(2)} SUI (${(net*10000/size1000UsdMist).toFixed(2)} bps)`);
        }
      }
    } catch (e: any) {
      console.log(`[$1,000 ERR] ${c.name}:`, e.message?.slice(0, 60));
    }
  }
}

scan().catch(console.error);
