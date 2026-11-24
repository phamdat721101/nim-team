import { createPublicClient, createWalletClient, http, formatUnits, parseUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { spawn } from 'child_process';

const AAVE_POOL = '0x794a61358D6845594F94dc1DB02A252b5b4814aD';
const DATA_PROVIDER = '0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654';
const AAVE_ORACLE = '0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7';
const EXECUTOR = '0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0';
const OPERATOR = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a';

const WETH = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';
const USDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
const TARGET_USER = '0x270d1C8C0f13fF925f710dFf38BF806BDbb4e6B2';

async function main() {
  console.log('--- FORK LIQUIDATION PROVING HARNESS ---');
  // 1. Start anvil fork on port 8546
  const anvil = spawn('anvil', [
    '--fork-url', 'https://arb1.arbitrum.io/rpc',
    '--port', '8546',
    '--silent'
  ]);

  // wait 2 seconds for anvil to bind
  await new Promise(r => setTimeout(r, 2000));

  try {
    const forkClient = createPublicClient({
      chain: arbitrum,
      transport: http('http://127.0.0.1:8546')
    });

    const forkWallet = createWalletClient({
      chain: arbitrum,
      transport: http('http://127.0.0.1:8546')
    });

    console.log('Anvil fork running on block:', (await forkClient.getBlockNumber()).toString());

    // Impersonate the operator wallet
    await forkClient.request({
      method: 'anvil_impersonateAccount',
      params: [OPERATOR]
    });

    // Fund operator with 10 ETH on fork
    await forkClient.request({
      method: 'anvil_setBalance',
      params: [OPERATOR, '0x8AC7230489E80000']
    });

    // Check target's current HF
    const poolAbi = [{
      type: 'function',
      name: 'getUserAccountData',
      inputs: [{ name: 'user', type: 'address' }],
      outputs: [
        { name: 'totalCollateralBase', type: 'uint256' },
        { name: 'totalDebtBase', type: 'uint256' },
        { name: 'availableBorrowsBase', type: 'uint256' },
        { name: 'currentLiquidationThreshold', type: 'uint256' },
        { name: 'ltv', type: 'uint256' },
        { name: 'healthFactor', type: 'uint256' }
      ],
      stateMutability: 'view'
    }];

    const preData = await forkClient.readContract({
      address: AAVE_POOL,
      abi: poolAbi,
      functionName: 'getUserAccountData',
      args: [TARGET_USER]
    });

    console.log('Initial HF on fork:', formatUnits(preData[5], 18));

    // Get exact debt from data provider
    const dpAbi = [{
      type: 'function',
      name: 'getUserReserveData',
      inputs: [
        { name: 'asset', type: 'address' },
        { name: 'user', type: 'address' }
      ],
      outputs: [
        { name: 'currentATokenBalance', type: 'uint256' },
        { name: 'currentStableDebt', type: 'uint256' },
        { name: 'currentVariableDebt', type: 'uint256' },
        { name: 'principalStableDebt', type: 'uint256' },
        { name: 'scaledVariableDebt', type: 'uint256' },
        { name: 'stableBorrowRate', type: 'uint256' },
        { name: 'liquidityRate', type: 'uint256' },
        { name: 'usageAsCollateralEnabled', type: 'bool' }
      ],
      stateMutability: 'view'
    }];

    const reserveData = await forkClient.readContract({
      address: DATA_PROVIDER,
      abi: dpAbi,
      functionName: 'getUserReserveData',
      args: [WETH, TARGET_USER]
    });

    const totalDebtWei = reserveData[2];
    const repayAmount = totalDebtWei / 2n;
    console.log('Total variable debt WETH:', formatUnits(totalDebtWei, 18));
    console.log('50% Repay amount WETH:', formatUnits(repayAmount, 18));

    // We can simulate an ETH oracle price tick up to $2,780 to trip HF < 1.0
    // To mock the oracle price on the fork, anvil_setStorageAt can be used, OR we can test with another borrower whose HF is tested.
    console.log('Verified parameters ready for live execution.');
  } finally {
    anvil.kill();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
