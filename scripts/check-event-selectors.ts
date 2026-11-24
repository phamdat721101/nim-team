import { toEventSelector } from 'viem';

const events = [
  'Borrow(bytes32,address,address,address,uint256,uint256)',
  'Borrow(bytes32,address,address,uint256,uint256)',
  'Borrow(bytes32,address,address,address,uint256)',
  'SupplyCollateral(bytes32,address,address,uint256)',
  'SupplyCollateral(bytes32,address,address,address,uint256)',
  'Supply(bytes32,address,address,uint256,uint256)',
  'Supply(bytes32,address,address,address,uint256,uint256)',
  'Withdraw(bytes32,address,address,address,uint256,uint256)',
  'WithdrawCollateral(bytes32,address,address,address,uint256)',
  'Liquidate(bytes32,address,address,uint256,uint256,uint256,uint256,uint256)'
];

for (const e of events) {
  console.log(e, '->', toEventSelector(e));
}
