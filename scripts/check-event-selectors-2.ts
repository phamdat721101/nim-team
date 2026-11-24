import { toEventSelector } from 'viem';

const events = [
  'AccrueInterest(bytes32,uint256,uint256,uint256)',
  'AccrueInterest(bytes32,uint256,uint256,uint256,uint256)',
  'FlashLoan(address,address,uint256,bytes)',
  'FlashLoan(address,uint256)',
  'CreateMarket(bytes32,(address,address,address,address,uint256))'
];

for (const e of events) {
  try {
    console.log(e, '->', toEventSelector(e));
  } catch {}
}
