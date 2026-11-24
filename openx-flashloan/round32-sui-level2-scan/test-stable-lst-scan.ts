import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const USDT_TYPE = '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN'; // Wormhole USDT / Native USDT
const BUCK_TYPE = '0xce7ff77a83ea0cb6fd39bd8748e2ec89a3f41e8efdc3f4eb123e0ca37b184db2::buck::BUCK';
const HASUI_TYPE = '0xbde4ba4c2e274a60ce15c1c0f9a942cd8b6817509d292722d42236082f98f7ab::hasui::HASUI';
const VSUI_TYPE = '0x5449a8c160e9e86dd61aa0337d6bb30ff70a5750e535ca44475467484a20b0ee::vsui::VSUI';
const AFSUI_TYPE = '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI';

async function scanStableLst() {
  const cetus = new AggregatorClient({});
  console.log('Testing LST & Stablecoin triangular paths for $1k and 95% borrow sizes...\n');

  // Test SUI -> haSUI -> SUI
  const swap1k = 444_444_444_444; // 444.44 SUI = $1,000 USD
  console.log('1. SUI -> HASUI -> SUI at $1,000:');
  try {
    const r1 = await cetus.findRouters({ from: SUI_TYPE, target: HASUI_TYPE, amount: swap1k, byAmountIn: true });
    if (r1 && r1.amountOut) {
      const mid = Number(r1.amountOut.toString());
      const r2 = await cetus.findRouters({ from: HASUI_TYPE, target: SUI_TYPE, amount: mid, byAmountIn: true });
      if (r2 && r2.amountOut) {
        const out = Number(r2.amountOut.toString());
        const diff = (out - swap1k) / 1e9;
        console.log(`   Out: ${(out/1e9).toFixed(4)} SUI | Diff: ${diff >= 0 ? '+' : ''}${diff.toFixed(4)} SUI ($${(diff*2.25).toFixed(4)} USD)`);
      }
    }
  } catch (e: any) { console.log('   Error:', e.message); }

  console.log('2. SUI -> AFSUI -> SUI at $1,000:');
  try {
    const r1 = await cetus.findRouters({ from: SUI_TYPE, target: AFSUI_TYPE, amount: swap1k, byAmountIn: true });
    if (r1 && r1.amountOut) {
      const mid = Number(r1.amountOut.toString());
      const r2 = await cetus.findRouters({ from: AFSUI_TYPE, target: SUI_TYPE, amount: mid, byAmountIn: true });
      if (r2 && r2.amountOut) {
        const out = Number(r2.amountOut.toString());
        const diff = (out - swap1k) / 1e9;
        console.log(`   Out: ${(out/1e9).toFixed(4)} SUI | Diff: ${diff >= 0 ? '+' : ''}${diff.toFixed(4)} SUI ($${(diff*2.25).toFixed(4)} USD)`);
      }
    }
  } catch (e: any) { console.log('   Error:', e.message); }

  console.log('3. SUI -> USDC -> SUI at $1,000:');
  try {
    const r1 = await cetus.findRouters({ from: SUI_TYPE, target: USDC_TYPE, amount: swap1k, byAmountIn: true });
    if (r1 && r1.amountOut) {
      const mid = Number(r1.amountOut.toString());
      const r2 = await cetus.findRouters({ from: USDC_TYPE, target: SUI_TYPE, amount: mid, byAmountIn: true });
      if (r2 && r2.amountOut) {
        const out = Number(r2.amountOut.toString());
        const diff = (out - swap1k) / 1e9;
        console.log(`   Out: ${(out/1e9).toFixed(4)} SUI | Diff: ${diff >= 0 ? '+' : ''}${diff.toFixed(4)} SUI ($${(diff*2.25).toFixed(4)} USD)`);
      }
    }
  } catch (e: any) { console.log('   Error:', e.message); }

  console.log('4. SUI -> USDC -> BUCK -> SUI at $1,000:');
  try {
    const r1 = await cetus.findRouters({ from: SUI_TYPE, target: USDC_TYPE, amount: swap1k, byAmountIn: true });
    if (r1 && r1.amountOut) {
      const mid1 = Number(r1.amountOut.toString());
      const r2 = await cetus.findRouters({ from: USDC_TYPE, target: BUCK_TYPE, amount: mid1, byAmountIn: true });
      if (r2 && r2.amountOut) {
        const mid2 = Number(r2.amountOut.toString());
        const r3 = await cetus.findRouters({ from: BUCK_TYPE, target: SUI_TYPE, amount: mid2, byAmountIn: true });
        if (r3 && r3.amountOut) {
          const out = Number(r3.amountOut.toString());
          const diff = (out - swap1k) / 1e9;
          console.log(`   Out: ${(out/1e9).toFixed(4)} SUI | Diff: ${diff >= 0 ? '+' : ''}${diff.toFixed(4)} SUI ($${(diff*2.25).toFixed(4)} USD)`);
        }
      }
    }
  } catch (e: any) { console.log('   Error:', e.message); }
}

scanStableLst().catch(console.error);
