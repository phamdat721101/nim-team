import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createPublicClient, http, keccak256, encodeAbiParameters } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { timeout: 20000, retryCount: 1 }) });
const owner = JSON.parse(readFileSync('docs/deployments/robinhood-executors.json')).owner;
const WETH = '0x0bd7d308f8e1639fab988df18a8011f41eacad73';
const art = JSON.parse(readFileSync('out/NativeV4FlashExecutor.sol/NativeV4FlashExecutor.json'));
const wcode = await c.getCode({ address: WETH }), whash = keccak256(wcode);
const data = art.bytecode.object + encodeAbiParameters([{ type: 'address' }, { type: 'bytes32' }], [WETH, whash]).slice(2);
const [gas, price, bal, block, nonce] = await Promise.all([c.estimateGas({ account: owner, data }), c.getGasPrice(), c.getBalance({ address: owner }), c.getBlockNumber(), c.getTransactionCount({ address: owner })]);
const sha = b => createHash('sha256').update(b).digest('hex');
const configWei = 2n * 1_125_788_550_000n; // two configure txs, observed on the 2026-10 Robinhood deployment
console.log(JSON.stringify({ chainId: await c.getChainId(), block: String(block), signer: owner, nonce, balanceWei: String(bal), gasPriceWei: String(price),
  deployGas: String(gas), deployCostWei: String(gas * price), configCostWeiObserved: String(configWei), totalWeiEst: String(gas * price + configWei),
  pctOfBalance: Number((gas * price + configWei) * 10000n / bal) / 100, wrappedCodeHash: whash,
  manifestSha256: sha(readFileSync('config/robinhood-native-v4.json')), artifactSha256: sha(readFileSync('out/NativeV4FlashExecutor.sol/NativeV4FlashExecutor.json')) }, null, 1));
