// Strategy module sandbox (worker thread). Loads one module file and answers evaluate requests.
// Defense in depth behind the P1 lint: network and process.exit are removed before the module loads, timers right after.
import { parentPort, workerData } from 'node:worker_threads';
import { pathToFileURL } from 'node:url';
import { register } from 'tsx/esm/api';

register();
const deny = name => () => { throw new Error(`${name} is not available to strategy modules`); };
const lock = names => {
  for (const name of names) {
    try { Object.defineProperty(globalThis, name, { value: deny(name), configurable: false, writable: false }); }
    catch (e) { parentPort.postMessage({ type: 'fatal', error: `sandbox setup failed for ${name}: ${e.message}` }); }
  }
};
// Network goes before the module loads. Timers go after: the TypeScript loader needs them while importing,
// and P1 already rejects any module source that mentions them.
lock(['fetch', 'WebSocket', 'XMLHttpRequest']);
process.exit = deny('process.exit');

try {
  const mod = await import(pathToFileURL(workerData.file).href);
  const evaluate = mod.evaluate ?? mod.default?.evaluate;
  if (typeof evaluate !== 'function') throw new Error('module does not export evaluate');
  lock(['setTimeout', 'setInterval', 'setImmediate']);
  parentPort.on('message', ({ id, snapshot, params, ctx }) => {
    try {
      parentPort.postMessage({ type: 'result', id, ok: true, candidates: evaluate(snapshot, params, ctx) });
    } catch (e) {
      parentPort.postMessage({ type: 'result', id, ok: false, error: String(e?.message ?? e).slice(0, 200) });
    }
  });
  parentPort.postMessage({ type: 'ready' });
} catch (e) {
  parentPort.postMessage({ type: 'fatal', error: String(e?.message ?? e).slice(0, 200) });
}
