import { createPublicClient, http, parseAbi, toFunctionSelector } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const impl = await c.readContract({ address: '0xe10b6f6b275de231345c20d14ab812db62151b00', abi: parseAbi(['function implementation() view returns (address)']), functionName: 'implementation' });
const code = (await c.getCode({ address: impl }))!.toLowerCase(); console.log('impl', impl, 'bytes', code.length / 2 - 1);
const sigs = ['paused()','pause()','unpause()','isBlocked(address)','isBlacklisted(address)','blacklist(address)','isFrozen(address)','freeze(address)','isAllowed(address)','isAllowlisted(address)','allowlist(address)','compliance()','complianceModule()','transferRestrictions()',
 'mint(address,uint256)','burn(address,uint256)','burnFrom(address,uint256)','forceTransfer(address,address,uint256)','seize(address,address,uint256)','multiplier()','uiMultiplier()','newMultiplier()','sharesToTokens(uint256)','scaledBalanceOf(address)','oracle()','price()','redeem(uint256)',
 'setName(string)','setSymbol(string)','hasRole(bytes32,address)','MINTER_ROLE()','PAUSER_ROLE()','BURNER_ROLE()','owner()','nonces(address)','permit(address,address,uint256,uint256,uint8,bytes32,bytes32)','updateMultiplier(uint256,uint256)','multiplierEffectiveAt()','balanceOfShares(address)'];
for (const s of sigs) { const sel = toFunctionSelector(s).slice(2); if (code.includes('63' + sel)) console.log('has', s); }
