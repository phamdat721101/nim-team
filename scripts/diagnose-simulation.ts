import { createPublicClient, http, parseUnits, getAddress, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const FLASH_EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const OPERATOR = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');

const FLASH_EXECUTOR_ABI = [
  {
    type: 'function',
    name: 'executeDexPairArbitrage',
    inputs: [
      {
        name: 'params',
        type: 'tuple',
        components: [
          { name: 'flashToken', type: 'address' },
          { name: 'flashAmount', type: 'uint256' },
          { name: 'targetToken', type: 'address' },
          { name: 'buyVenue', type: 'uint8' },
          { name: 'sellVenue', type: 'uint8' },
          { name: 'uniFee', type: 'uint24' },
          { name: 'minProfit', type: 'uint256' }
        ]
      }
    ],
    outputs: [],
    stateMutability: 'nonpayable'
  }
] as const;

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529')
};

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

async function main() {
  console.log('Testing wstETH / WETH arbitrage on live contract:', FLASH_EXECUTOR);

  // Direction A: Buy on Uni (fee 100) -> Sell on Camelot
  console.log('\n--- Direction A: Buy Uni (100) -> Sell Camelot ---');
  for (const eth of ['1.0', '0.5', '0.1']) {
    try {
      const res = await client.simulateContract({
        address: FLASH_EXECUTOR,
        abi: FLASH_EXECUTOR_ABI,
        functionName: 'executeDexPairArbitrage',
        args: [
          {
            flashToken: TOKENS.WETH,
            flashAmount: parseUnits(eth, 18),
            targetToken: TOKENS.wstETH,
            buyVenue: 1, // UNISWAP_V3
            sellVenue: 0, // CAMELOT_V3
            uniFee: 100,
            minProfit: 1n // test minimal profit hurdle
          }
        ],
        account: OPERATOR
      });
      console.log(`🎉 Direction A SUCCEEDED for ${eth} WETH!`);
    } catch (e: any) {
      console.log(`❌ Direction A Failed for ${eth} WETH:`, e.shortMessage || e.message);
    }
  }

  // Direction B: Buy on Camelot -> Sell on Uni (fee 100)
  console.log('\n--- Direction B: Buy Camelot -> Sell Uni (100) ---');
  for (const eth of ['1.0', '0.5', '0.1']) {
    try {
      const res = await client.simulateContract({
        address: FLASH_EXECUTOR,
        abi: FLASH_EXECUTOR_ABI,
        functionName: 'executeDexPairArbitrage',
        args: [
          {
            flashToken: TOKENS.WETH,
            flashAmount: parseUnits(eth, 18),
            targetToken: TOKENS.wstETH,
            buyVenue: 0, // CAMELOT_V3
            sellVenue: 1, // UNISWAP_V3
            uniFee: 100,
            minProfit: 1n
          }
        ],
        account: OPERATOR
      });
      console.log(`🎉 Direction B SUCCEEDED for ${eth} WETH!`);
    } catch (e: any) {
      console.log(`❌ Direction B Failed for ${eth} WETH:`, e.shortMessage || e.message);
    }
  }
}

main().catch(console.error);
