import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';

// Candidates to test
const candidates: Record<string, string> = {
  // Wormhole WETH
  WETH_WH: '0xaf8cd5edc19c4512d47c8649b5a63ac1100aa71a644bc452925c2d3738b1a47a::coin::COIN',
  // CERT
  CERT: '0x549e8b69270defbfafd4f94e17ec44cdbdd99820b33bda2278dea3b9a32d3f55::cert::CERT',
  // FLX (FlowX Token)
  FLX: '0x2964b3a4a03ee7c4b8e21a224eb976c66cf17f7481cfc65609439a3f9152b1b3::flx::FLX',
  // KRIYA
  KRIYA: '0xa0eba10b173538c8fecca1d3e2148d7f45b8cee0ac656195729175945fa66b53::kriya::KRIYA',
  // AAA Cat
  AAA: '0xdca4d60e7135832a831518f8db23c4a20b22a27ffb2a0c64eb0768c7e997f7fa::aaa::AAA',
  // FISH
  FISH: '0x34c382103f6f3a743126f5bf1fa38fb6ac0794931a28a3f81e6992d192131b79::fish::FISH',
  // SUIS
  SUIS: '0x0093a388b60b2eb3fae73be90d65e236314ff94e073c6832db4eb2149b148a04::suis::SUIS',
  // PEPE on Sui
  PEPE_SUI: '0xa99b8952d439493414856e79b925b642ff7b579ae74558e807aa3d014eb02379::pepe::PEPE',
  // UP
  UP: '0x818e698bb2c2b382cf8b248a31362e3e56a7d5ebc9d4b005fe43160e1d0335e8::up::UP',
  // ALPHA
  ALPHA: '0xfe3af7d46ebd3229b46627f42ef4fe5c635b79e72846f5fed2e8ef5e17a6a43a::alpha::ALPHA',
  // AXOL
  AXOL: '0x5b3310023447fb89b0934bf61cb46fbdf57551c6b12a64bc70356bf0a68d7a1c::axol::AXOL',
  // TETH
  TETH: '0x0ee60b2540f5373903679500d0f88710cbb106d47c6dae028fb9c4795a835dda::coin::COIN'
};

async function scan() {
  const cetus = new AggregatorClient({});
  console.log('--- TESTING FRESH CANDIDATE TOKENS ON SUI ---');
  for (const [name, coinType] of Object.entries(candidates)) {
    try {
      const inMist = 10_000_000; // 0.01 SUI
      const r1 = await cetus.findRouters({ from: SUI_TYPE, target: coinType, amount: inMist, byAmountIn: true });
      if (!r1 || !r1.amountOut || Number(r1.amountOut.toString()) === 0) {
        console.log(`[${name}] Hop 1 (SUI -> ${name}) failed or returned 0`);
        continue;
      }
      const mid = Number(r1.amountOut.toString());
      const r2 = await cetus.findRouters({ from: coinType, target: SUI_TYPE, amount: mid, byAmountIn: true });
      if (!r2 || !r2.amountOut || Number(r2.amountOut.toString()) === 0) {
        console.log(`[${name}] Hop 2 (${name} -> SUI) failed or returned 0`);
        continue;
      }
      const outMist = Number(r2.amountOut.toString());
      const gain = outMist - inMist;
      const bps = (gain * 10000) / inMist;
      console.log(`✅ [${name}]: In ${inMist} MIST -> Mid ${mid} -> Out ${outMist} MIST (Net: ${gain >= 0 ? '+' : ''}${gain} MIST / ${bps.toFixed(2)} bps)`);
    } catch (e: any) {
      console.log(`❌ [${name}] Error:`, e.message);
    }
  }
}

scan().catch(console.error);
