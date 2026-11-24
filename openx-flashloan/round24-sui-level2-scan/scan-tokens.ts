import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';

// Candidate fresh tokens strictly excluding all 37 previously used tokens:
// WAL, SUI (base), CETUS, DEEP, USDB, NAVX, haSUI, afSUI, suiUSDT, NS, HIPPO, AUSD, SCA, vSUI, USDSUI,
// BUCK, TRUTH, LBTC, MAGMA, HAEDAL, MMT, SEND, IKA, USDY, DMC, xBTC, enzoBTC, FUD, BLUB, LOFI,
// JACKSON, TURBOS, NEOM, AIMOVORO, ETH, STSUI, SOL
const candidates = [
  { name: 'BLUE', type: '0xe8265be715c0aa66eb680954b85c889311311ff9b7e7136eb788b17316719597::blue::BLUE' },
  { name: 'Native USDT', type: '0x375e64307b500333961d69ba741faf1e0b503027b6bd10f983638b939a89793c::usdt::USDT' },
  { name: 'WBTC (Wormhole)', type: '0x027792d9fed7f9844eb4839566001bb6f6cb4804f66aa2da6fe1ee242d896881::coin::COIN' },
  { name: 'FLX (FlowX)', type: '0x2d1743003058869c9b5f5cc1148753235b7e3f886f48174f4b2ea51d957eb0f2::flx::FLX' },
  { name: 'ALPHA', type: '0xfe3af7d8a3f3a75e46358d7990499b7b9737156ae234ff53e839e0839e55952f::alpha::ALPHA' },
  { name: 'TYPUS', type: '0xf8a88370154e15da6f7efb0c2db9c6d32aa6c382103f4f722a45d064cf6e6ff6::typus::TYPUS' },
  { name: 'PEPE', type: '0x53d6eb6a58b68851352e4668b37e2ab7a2a0c6d5ec8c819bc5a420556e5aa81e::pepe::PEPE' },
  { name: 'TOMA', type: '0x07936a7eb49392e21b79f6e6fb12ea354c498305c6d376eb80a0680db45d7d80::toma::TOMA' },
  { name: 'SUIA', type: '0x2053d08c1e2bd02791056171aab0fd12bd7cd7efad2abda5b7c259dba71d5a80::suia::SUIA' },
  { name: 'wUSDC', type: '0x5d4b302506645c37ff133b98c4b50a5ae14841659738d6d733d59d0d217a93bf::coin::COIN' },
  { name: 'wUSDT', type: '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN' }
];

async function main() {
  const cetus = new AggregatorClient({});
  console.log('Testing fresh candidate tokens for round-trip liquidity...');
  for (const c of candidates) {
    try {
      const r = await cetus.findRouters({ from: SUI_TYPE, target: c.type, amount: 10_000_000, byAmountIn: true });
      if (r && r.amountOut.toString() !== '0') {
        const out = Number(r.amountOut.toString());
        const rBack = await cetus.findRouters({ from: c.type, target: SUI_TYPE, amount: out, byAmountIn: true });
        if (rBack && rBack.amountOut.toString() !== '0') {
          const backOut = Number(rBack.amountOut.toString());
          const net = backOut - 10_000_000;
          console.log(`[ROUTE FOUND] ${c.name}: SUI (10M) -> Mid (${out}) -> SUI (${backOut}) | Net: ${net > 0 ? '+' : ''}${net} MIST (${(net * 10000 / 10000000).toFixed(2)} bps)`);
          console.log(`  Leg1 Providers: ${r.routes.map(x => x.providers.join('+')).join(', ')}`);
          console.log(`  Leg2 Providers: ${rBack.routes.map(x => x.providers.join('+')).join(', ')}`);
        } else {
          console.log(`[NO RETURN ROUTE] ${c.name}`);
        }
      } else {
        console.log(`[NO FORWARD ROUTE] ${c.name}`);
      }
    } catch (e: any) {
      console.log(`[ERROR] ${c.name}:`, e.message?.slice(0, 80));
    }
  }
}

main();
