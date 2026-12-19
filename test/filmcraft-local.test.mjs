import test from 'node:test';
import assert from 'node:assert/strict';
import { patchEncoder } from '../scripts/filmcraft-local.mjs';

test('FilmCraft patch uses an inline pool only for wasm, preserving native thread pool', () => {
  const source = '    #[cfg(feature = "threads")]\n        let pool = Pool {\n            pool: Some(\n                rayon::ThreadPoolBuilder::new()\n            ),\n        };\n        #[cfg(not(feature = "threads"))]\n        let pool = Pool {};';
  const result = patchEncoder(source);
  assert.match(result, /#\[cfg\(all\(feature = "threads", target_arch = "wasm32"\)\)\]\s*let pool = Pool \{ pool: None \}/);
  assert.match(result, /#\[cfg\(all\(feature = "threads", not\(target_arch = "wasm32"\)\)\)\]\s*let pool = Pool \{\s*pool: Some\(/);
  assert.match(result, /#\[cfg\(not\(feature = "threads"\)\)\]/);
  assert.throws(() => patchEncoder(result), /context mismatch/);
  assert.throws(() => patchEncoder('unexpected source'), /context mismatch/);
});
