import { createPublicClient, http, parseAbi } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const O = parseAbi(['function BASE_FEED_1() view returns (address)','function BASE_FEED_2() view returns (address)','function QUOTE_FEED_1() view returns (address)','function price() view returns (uint256)','function BASE_VAULT() view returns (address)']);
const F = parseAbi(['function description() view returns (string)','function decimals() view returns (uint8)','function latestRoundData() view returns (uint80,int256,uint256,uint256,uint80)','function aggregator() view returns (address)']);
const now = Math.floor(Date.now() / 1000);
for (const [sym, o] of [['NVDA', '0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a'], ['TSLA', '0xe343124476849d6F161E380d682b9603e97903d3'], ['GOOGL', '0xE8F50Ad9C0d52dd90c324d63Ae936681e6736B2D'], ['AAPL', '0xA39F2c101bCc19aD5d0C7b83281F94a5ADe2a344']] as const) {
  const r = async (fn: any, abi: any = O, a: any = o) => c.readContract({ address: a, abi, functionName: fn }).catch(() => null);
  const [b1, q1, p] = await Promise.all([r('BASE_FEED_1'), r('QUOTE_FEED_1'), r('price')]);
  let info: any = {};
  if (b1 && b1 !== '0x0000000000000000000000000000000000000000') { const [d, dec, lr] = await Promise.all([r('description', F, b1), r('decimals', F, b1), r('latestRoundData', F, b1)]);
    info = { feed: b1, desc: d, dec, answer: lr ? Number(lr[1]) / 10 ** Number(dec) : null, ageMin: lr ? Math.round((now - Number(lr[3])) / 60) : null }; }
  console.log(sym, JSON.stringify({ oracle: o, quoteFeed: q1, morphoPrice: p?.toString(), ...info }));
}
