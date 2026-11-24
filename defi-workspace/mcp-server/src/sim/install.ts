// Side-effect import: `import '<…>/defi-workspace/mcp-server/src/sim/install.ts'` puts the calling
// process under the defi-workspace execution mode (SIMULATE unless L3+ and DW_EXECUTION=live).
import { installSimulationGuard } from './guard.ts';
await installSimulationGuard();
