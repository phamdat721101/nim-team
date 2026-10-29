import { createPublicClient, http, parseAbi, keccak256 } from '/Users/phamdat/.flashloan-agent/flashloan-skill/node_modules/viem/_esm/index.js';
const owner = process.argv[2];
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { timeout: 15000, retryCount: 0 }) });
const erc = parseAbi(['function balanceOf(address) view returns(uint256)','function symbol() view returns(string)','function decimals() view returns(uint8)']);
const MORPHO='0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010', PM='0x8366a39cc670b4001a1121b8f6a443a643e40951', WETH='0x0bd7d308f8e1639fab988df18a8011f41eacad73';
const t0=Date.now(); const block=await c.getBlockNumber();
const pmHash=keccak256(await c.getCode({address:PM}));
const wethCode=await c.getCode({address:WETH});
const out={chainId:await c.getChainId(),block:String(block),pmCodeHashMatchesPin:pmHash==='0xbd3881180b547f5fe817545743cfb4343e96b1bc6640dcd70c106b0066e95626',wethCodePresent:!!wethCode&&wethCode!=='0x',
 morphoWETH:String(await c.readContract({address:WETH,abi:erc,functionName:'balanceOf',args:[MORPHO]})),
 ownerBalanceWei:String(await c.getBalance({address:owner})),gasPriceWei:String(await c.getGasPrice()),ms:Date.now()-t0};
console.log(JSON.stringify(out));
