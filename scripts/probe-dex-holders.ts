import { createPublicClient, http, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

// Tokens
const bNVDA = getAddress('0xA34C5e0AbE843E10461E2C9586Ea03E55Dbcc495');
const bCSPX = getAddress('0x1e2C4fb7eDE391d116E6B41cD0608260e8801D59');
const bIB01 = getAddress('0xCA30c93B02514f86d5C86a6e375E3A330B435Fb5');
const bCOIN = getAddress('0xbbcb0356bB9e6B3Faa5CbF9E5F36185d53403Ac9');

const BALANCER_VAULT = getAddress('0xBA12222222228d8Ba5359778271777b184572416');
const BALANCER_ABI = parseAbi([
  'function getPoolTokens(bytes32 poolId) external view returns (address[] tokens, uint256[] balances, uint256 lastChangeBlock)'
]);

const ERC20_ABI = parseAbi([
  'function balanceOf(address account) external view returns (uint256)'
]);

async function main() {
  console.log('Checking balances & pool holders for fresh tokenized stocks...');
  for (const t of [{ name: 'bNVDA', addr: bNVDA }, { name: 'bCSPX', addr: bCSPX }, { name: 'bIB01', addr: bIB01 }]) {
    // Check known DEX addresses or contracts holding these tokens
    const uniswapRouter = getAddress('0xE592427A0AEce92De3Edee1F18E0157C05861564');
    const camelotRouter = getAddress('0xc873fEcbd354f5A56E00E710B90EF4201db2448d');
    const sushiRouter = getAddress('0x1b02dA8Cb0d097eB8D57A175b88c7D8b47997506');
    const bal1 = await client.readContract({ address: t.addr, abi: ERC20_ABI, functionName: 'balanceOf', args: [uniswapRouter] });
    console.log(`${t.name} held by Uniswap Router: ${bal1}`);
  }
}

main().catch(console.error);
