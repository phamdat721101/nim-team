import { initSuiContext, SUI_TYPE, USDC_TYPE, DEEP_TYPE, NAVX_TYPE } from './lib/sui-operator.js';

const HASUI_TYPE = '0xbde4ba4c2e274a60ce15c1c0f9a942301b794ea454d443be61d033809b18826d::hasui::HASUI';
const AFSUI_TYPE = '0xf325ce1300e8dac124071d3152f5643a60199368f8687f10cb5b4be0f83::afsui::AFSUI';
const CETUS_TYPE = '0x068da44add9594d112f0bda9a4b3d88195a94bb2e60cefb5b290df6270921478::cetus::CETUS';

async function main() {
  const ctx = initSuiContext();
  console.log('Testing Sui Tokens Routing across Cetus Aggregator...\n');

  const pairs = [
    { name: 'Vector B: DEEP/SUI', from: DEEP_TYPE, to: SUI_TYPE, amt: 10000000000 },
    { name: 'Vector B: NAVX/SUI', from: NAVX_TYPE, to: SUI_TYPE, amt: 1000000000 },
    { name: 'Vector B: CETUS/SUI', from: CETUS_TYPE, to: SUI_TYPE, amt: 1000000000 },
    { name: 'Vector C: haSUI/SUI', from: HASUI_TYPE, to: SUI_TYPE, amt: 1000000000 }
  ];

  for (const p of pairs) {
    try {
      const q = await ctx.cetus.findRouters({
        from: p.from,
        target: p.to,
        amount: p.amt,
        byAmountIn: true
      });
      if (q && q.paths.length > 0) {
        console.log(`[${p.name.padEnd(20)}] Route found! Provider: ${q.paths[0]?.provider} | Output: ${q.amountOut}`);
      } else {
        console.log(`[${p.name.padEnd(20)}] No route`);
      }
    } catch (e: any) {
      console.log(`[${p.name.padEnd(20)}] Error: ${e.message}`);
    }
  }
}

main().catch(console.error);
