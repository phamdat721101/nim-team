// Universal preload for ANY Node process (TS or JS):
//   NODE_OPTIONS="--import /absolute/path/to/defi-workspace/sim-preload.mjs" node|tsx <script>
// or as the first import of an .mjs daemon. Registers tsx (from defi-workspace) and installs the sim guard.
import { register } from './node_modules/tsx/dist/esm/api/index.mjs';
register();
const { installSimulationGuard } = await import('./mcp-server/src/sim/guard.ts');
await installSimulationGuard();
