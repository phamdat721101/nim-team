import { AggregatorClient } from '@cetusprotocol/aggregator-sdk/dist/index.js';

const SUI = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';

const FRESH_TOKENS = [
  { name: 'JACKSON', type: '0x5ffe80c90a653e3ca056fd3926987bf3e8068ca21528bb4fdbc4d487cc152dad::jackson::JACKSON' },
  { name: 'KING', type: '0x5e7b4b2d29c03745c9a78c15b008d5790ca5f2ba76b714c6132e5182e200ee6d::king::KING' },
  { name: 'BLUB', type: '0xfa7ac3951fdca92c5200d468d31a365eb03b2be9936fde615e69f0c1274ad3a0::BLUB::BLUB' },
  { name: 'FUD', type: '0x76cb819b01abed502bee8a702b4c2d547532c12f25001c9dea795a5e631c26f1::fud::FUD' }
];

async function main() {
  const client = new AggregatorClient({});
  console.log('--- SUI ROUND 18: FRESH TOKEN QUOTE DISCOVERY ---');

  for (const token of FRESH_TOKENS) {
    console.log(`\nEvaluating Token: ${token.name}`);
    const testSizesMist = [10_000_000, 50_000_000, 100_000_000, 500_000_000, 1_000_000_000]; // 0.01 to 1 SUI

    for (const size of testSizesMist) {
      try {
        const fwd = await client.findRouters({ from: SUI, target: token.type, amount: size, byAmountIn: true });
        if (!fwd || !fwd.paths || fwd.paths.length === 0) continue;
        const outHex = fwd.amountOut;
        const outUnits = BigInt('0x' + outHex);
        const fwdProviders = fwd.paths.map(p => p.provider).join('->');

        const rev = await client.findRouters({ from: token.type, target: SUI, amount: Number(outUnits), byAmountIn: true });
        if (!rev || !rev.paths || rev.paths.length === 0) continue;
        const backHex = rev.amountOut;
        const backUnits = BigInt('0x' + backHex);
        const revProviders = rev.paths.map(p => p.provider).join('->');

        const netMist = backUnits - BigInt(size);
        const netBps = (Number(netMist) * 10000 / size).toFixed(2);
        console.log(`  Size ${(size / 1e9).toFixed(3)} SUI: Fwd [${fwdProviders}] -> Rev [${revProviders}] | Net = ${netMist.toString()} MIST (${netBps} bps)`);
      } catch (e: any) {
        console.log(`  Size ${(size / 1e9).toFixed(3)} SUI error: ${e.message}`);
      }
    }
  }
}

main().catch(console.error);
