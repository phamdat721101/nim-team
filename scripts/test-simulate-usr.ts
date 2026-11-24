import { initBaseOperatorContext } from './lib/live-config.js';
import { encodeFunctionData, parseAbi, formatUnits } from 'viem';
import { borrowerRegistry } from './lib/shadow-ledger.js';

async function testSimulate() {
  const baseCtx = await initBaseOperatorContext();
  const executor = '0x68c850bb0d8dc5be5584aca725dfaca00d7f384a' as `0x${string}`;

  const borrowers = borrowerRegistry.getAll();
  const usrBorrower = borrowers.find(b => b.collateralSymbol === 'USR');
  if (!usrBorrower) {
    console.log('Borrower not found in registry');
    return;
  }

  console.log('Testing simulation on USR/USDC borrower:', usrBorrower.userAddress);
  console.log('Market ID:', usrBorrower.marketId);
  console.log('Loan Token (USDC):', usrBorrower.loanToken);
  console.log('Collateral Token (USR):', usrBorrower.collateralToken);

  const morphoAbi = parseAbi([
    'function idToMarketParams(bytes32) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)'
  ]);

  const morphoAddress = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as `0x${string}`;
  const params = await baseCtx.publicClient.readContract({
    address: morphoAddress,
    abi: morphoAbi,
    functionName: 'idToMarketParams',
    args: [usrBorrower.marketId]
  });

  console.log('On-chain market params:', params);

  const executorAbi = parseAbi([
    'function executeMorphoMarketLiquidation((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, address borrower, uint256 seizedAssets, uint256 minProfit) external'
  ]);

  try {
    const simResult = await baseCtx.publicClient.simulateContract({
      address: executor,
      abi: executorAbi,
      functionName: 'executeMorphoMarketLiquidation',
      args: [
        {
          loanToken: params[0],
          collateralToken: params[1],
          oracle: params[2],
          irm: params[3],
          lltv: params[4]
        },
        usrBorrower.userAddress,
        1000000000000000000n, // 1 token
        0n
      ],
      account: baseCtx.account
    });
    console.log('Simulation SUCCESS:', simResult);
  } catch (err: any) {
    console.log('Simulation REVERTED:');
    console.log(err.shortMessage || err.message);
  }
}

testSimulate().catch(console.error);
