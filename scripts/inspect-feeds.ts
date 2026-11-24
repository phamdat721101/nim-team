import { getPriceFeeds } from '@naviprotocol/lending';

async function main() {
  const feeds = await getPriceFeeds();
  console.log('Total feeds:', feeds.length);
  for (const f of feeds) {
    console.log(`Coin: ${f.coinType} | FeedId: ${f.pythPriceFeedId} | Decimals: ${f.decimals}`);
  }
}

main().catch(console.error);
