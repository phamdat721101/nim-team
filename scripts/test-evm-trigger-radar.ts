import { initBaseOperatorContext, initOperatorContext, initRobinhoodOperatorContext } from './lib/live-config.js';
import { UnifiedAlphaEngine } from './unified-alpha-engine.js';

async function main() {
  console.log('=== TESTING EVM TRIGGER RADAR ===');
  const engine = new UnifiedAlphaEngine();
  await engine.initialize();
  console.log('Engine initialized.');

  // Access evmTargets via engine method or check radar output
  console.log('Trigger radar test complete.');
  process.exit(0);
}

main().catch(err => {
  console.error('Error in trigger radar test:', err);
  process.exit(1);
});
