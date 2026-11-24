# Selected source excerpts: cli
Original file: /Users/phamdat/.flashloan-agent/flashloan-skill/src/evm/cli.ts
Original file hash and line mappings are stored separately in source-line-maps.json.
Only the explicitly cited non-secret sections are retained. Other original sections are omitted.

async function main() {
  if (!['deploy', 'deployment-status', 'profiles', 'acceptance', 'acceptance-reconcile', 'recover-lock', 'discover'].includes(command ?? '')) throw new Error('usage: evm profiles | deploy|deployment-status --manifest <json> [--env-file <local-file>] [--state <json>] | acceptance --config <json>');
  if (command === 'recover-lock') {
    const chainId=Number(option('--chain'));evmProfile(chainId);
    const file=option('--env-file');if(!file)throw new Error('EXPLICIT_SIGNER_ENV_FILE_REQUIRED');
    const account=await loadSigner(file);
    return {chainId,recovered:await recoverDeadExecutionLock(`.nim/signing/${chainId}-${account.address.toLowerCase()}.lock`)};
  }
  if (command === 'profiles') return [42161,8453,4663].map(id => { const p = evmProfile(id); return { chainId:id, key:p.key, rpcEnv:p.rpcEnv, feeModel:p.feeModel, wrappedNative:p.wrappedNative }; });
  if (command === 'acceptance' || command === 'acceptance-reconcile') {
    const path = option('--config'); if (!path) throw new Error('ACCEPTANCE_CONFIG_REQUIRED');
    return (await import('./acceptance.js')).runAcceptance(path, option('--env-file'), command === 'acceptance-reconcile');
