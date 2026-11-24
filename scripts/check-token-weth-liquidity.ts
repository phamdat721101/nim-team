import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const UNI_FACTORY = getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984');
const FACTORY_ABI = parseAbi(['function getPool(address, address, uint24) external view returns (address)']);
const POOL_ABI = parseAbi(['function liquidity() external view returns (uint128)']);

const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');

const TOKENS: Record<string, `0x${string}`> = {
  LDO: getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60'),
  RDNT: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'),
  STG: getAddress('0x6694340fc020c5E6B96567843da2df01b2CE1eb6'),
  COMP: getAddress('0x354A6dA3fcde098F8389cad84b0182725c6C91dE'),
  GRT: getAddress('0x9623063377AD1B27544C965cCd7342f7EA7e88C7'),
  ZRO: getAddress('0x6985884C4392D348587B19cb9eAAf157F13271cd'),
  ETHFI: getAddress('0x7189fb5B6504bbfF6a852B13B7B82a3c118fDc27'),
  LPT: getAddress('0x289ba1701C2F088cf0faf8B3705246331cB8A839'),
  ATH: getAddress('0xc87B37a581ec3257B734886d9d3a581F5A9d056c'),
  ORDER: getAddress('0x4E200fE2f3eFb977d5fd9c430A41531FB04d97B8'),
  RLC: getAddress('0xe649e6a1F2afc63ca268C2363691ceCAF75CF47C'),
  CRV: getAddress('0x11cDb42B0EB467a7f012670e30d71a17Edf33c30')
};

const FEES = [500, 3000, 10000];

async function main() {
  console.log('Checking Uni v3 pools between New Tokens and WETH...');
  for (const [sym, addr] of Object.entries(TOKENS)) {
    for (const fee of FEES) {
      try {
        const pool = await client.readContract({
          address: UNI_FACTORY,
          abi: FACTORY_ABI,
          functionName: 'getPool',
          args: [addr, WETH, fee]
        });
        if (pool !== '0x0000000000000000000000000000000000000000') {
          const liq = await client.readContract({
            address: pool,
            abi: POOL_ABI,
            functionName: 'liquidity'
          });
          if (liq > 0n) {
            console.log(`✅ ${sym} <-> WETH (Fee: ${fee}) | Liq: ${liq.toString()} | Pool: ${pool}`);
          }
        }
      } catch {}
    }
  }
}

main().catch(console.error);
