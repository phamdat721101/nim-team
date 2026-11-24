import { readFile } from 'node:fs/promises';
const root = process.cwd();
const { createPublicClient, http } = await import(root + '/node_modules/viem/_esm/index.js');
const { runCycleWatch } = await import(root + '/dist/evm/cycle-watch.js');
const [inv, out] = process.argv.slice(2);
const client = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 6, retryDelay: 700, timeout: 60000, batch: { batchSize: 25 } }) });
const features = { activeLiquidity: true, tokenBehavior: true, measuredGas: false, v4Quotes: true, foldSeed: true };
const r = await runCycleWatch(client, { chainId: 4663, inventory: JSON.parse(await readFile(inv, 'utf8')), out, minutes: 0, maxHops: 3, top: 12, concurrency: 4,
  flash: ['0x5fc5360d0400a0fd4f2af552add042d716f1d168', '0x0bd7d308f8e1639fab988df18a8011f41eacad73'], features, v4Manager: '0x8366a39cc670b4001a1121b8f6a443a643e40951' });
console.log(JSON.stringify(r));
