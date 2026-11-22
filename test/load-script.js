// Load a classic browser script (one that attaches globals to window) into a
// fresh Node vm context and return that context.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export function loadScripts(...names) {
  const ctx = { console, Date, Math, JSON };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const name of names) {
    const path = fileURLToPath(new URL('../' + name, import.meta.url));
    vm.runInContext(readFileSync(path, 'utf8'), ctx, { filename: name });
  }
  return ctx;
}
