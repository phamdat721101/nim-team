import { kyber, clients } from './lib.mts';
console.log(await clients.base.getBlockNumber(), await clients.arb.getBlockNumber());
console.log(await kyber('base','0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913','0x5875eEE11Cf8398102FdAd704C9E96607675467a',1000_000000n));
