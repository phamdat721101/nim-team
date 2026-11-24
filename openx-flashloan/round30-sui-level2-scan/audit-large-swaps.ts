import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';

const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
const USDT_TYPE = '0xc060006111016b8a020ad5b33834984a437aaa7d3c74c18e09a95d48aceab08c::coin::COIN';

const candidates: Record<string, string> = {
  USDC: USDC_TYPE,
  USDT: USDT_TYPE,
  DEEP: '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP',
  WAL: '0x9f992e89545447886474f01869d2b9c52e61b702336494167104b60086888136::wal::WAL',
  NS: '0x5145494a5f5100e645e4b0aa950fa6b68f614e8c59e17bc5ded3495123a79178::ns::NS',
  NAVX: '0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX',
  SUDENG: '0x8993129d72e733985f7f1a00396cbd055bad6f817fee36576ce483c8bbb8b87b::sudeng::SUDENG',
  BUCK: '0xce7ff77a83ea0cb6fd39bd8748e2ec89a3f41e8efdc3f4eb123e0ca37b184db2::buck::BUCK',
  AUSD: '0x2053d08c1e2bd02791056171aab073ff5884fb6fa41357537224da9acf1d09ba::ausd::AUSD',
  SCA: '0x7016aae72cfc67f2fadf55769c0a7dd54291a583b63051a5ed71081cce836ac6::sca::SCA',
  HASUI: '0xbde4ba4c2e274a60ce15c1cfff9e5c42e41654ac8b6d906a57efa4bd3c29f47d::hasui::HASUI',
  AFSUI: '0xf325ce1300e8dac124071d3152c5c5ee6174914f8bc2161e88329cf579246efc::afsui::AFSUI',
  SSUI: '0x83556891f4a0f233ce7b05cfe7f957d4020492a34f5405b2cb9377d060bef4bf::spring_sui::SPRING_SUI',
  CETUS: '0x06864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS',
  FUD: '0x76cb819b01abed502bee8a702b4c2d547532c12f25001c9dea795a5e631c26f1::fud::FUD',
  BLUB: '0xfa7ac3951fdca92c5200d468d31a365eb03b2be9936fde615e69f0c1274ad3a0::BLUB::BLUB',
  TURBOS: '0x5d1f47ea69bb0de31c313d7acf89b890dbb8991ea8e03c6c355171f84bb1ba4a::turbos::TURBOS',
  ETH: '0xd0e89b2af5e4910726fbcd8b8dd37bb79b29e5f83f7491bca830e94f7f226d29::eth::ETH',
  SOL: '0xb7844e289a8410e50fb3ca48d69eb9cf29e27d223ef90353fe1bd8e27ff8f3f8::coin::COIN'
};

async function testLargeSwaps() {
  const client = new AggregatorClient({});
  const amtMist = 445_000_000_000; // $1,000 USD = 445 SUI
  console.log('Testing $1,000 USD swap (445 SUI) round trips across all tokens...');
  for (const [name, type] of Object.entries(candidates)) {
    try {
      const r1 = await client.findRouters({ from: SUI_TYPE, target: type, amount: amtMist, byAmountIn: true });
      if (!r1 || !r1.amountOut || Number(r1.amountOut.toString()) === 0) continue;
      const mid = Number(r1.amountOut.toString());
      const r2 = await client.findRouters({ from: type, target: SUI_TYPE, amount: mid, byAmountIn: true });
      if (!r2 || !r2.amountOut || Number(r2.amountOut.toString()) === 0) continue;
      const out = Number(r2.amountOut.toString());
      const diffMist = out - amtMist;
      const diffSui = diffMist / 1e9;
      const diffUsd = diffSui * 2.25;
      const bps = (diffMist * 10000 / amtMist).toFixed(2);
      console.log(`[${name.padEnd(8)}] In: 445 SUI -> Out: ${(out/1e9).toFixed(4)} SUI | Diff: ${diffSui >= 0 ? '+' : ''}${diffSui.toFixed(4)} SUI ($${diffUsd.toFixed(2)}) | ${bps} bps`);
    } catch (e: any) {
      console.log(`[${name.padEnd(8)}] error: ${e.message}`);
    }
  }
}

testLargeSwaps().catch(console.error);
