// npm run ws:clear-halt -- --note "<why>"  (owner act after reviewing why automation stopped)
import { clearHalt, readHalt } from '../mcp-server/src/chains/killswitch.ts';
import { loadRuntime } from '../mcp-server/src/config/runtime.ts';
const note = process.argv[process.argv.indexOf('--note') + 1];
if (!process.argv.includes('--note') || !note) { console.error('usage: ws:clear-halt -- --note "<why>"'); process.exit(2); }
const rt = loadRuntime();
console.log(`clearing HALT ${JSON.stringify(readHalt(rt.stateDir) ?? null)} — ${note}`);
clearHalt(rt.stateDir);
