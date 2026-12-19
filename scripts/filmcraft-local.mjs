import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { join, relative, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const filmcraftSource = Object.freeze({
  version: '0.21.1',
  filmcraftCommit: 'b2853f13f27f3bafdaf96666f9c5f121bf98f7df',
  craftLibsCommit: 'a4db799563c9ccd7217e1731ec34c58f6ba57248',
  encoderBlob: '1627d145855fa5b3ef160366f23e95380657fb7f',
  cargoLockBlob: 'e9a8a1ef2305abe0cc92d8840fbea121b4ab1992',
  rust: '1.95.0',
  wasmBindgen: '0.2.129',
  patch: 'h264-wasm-inline-pool-v1',
});
export const localFilmcraftDirectory = 'filmcraft-local-' + filmcraftSource.version;
const provenanceName = 'local-build.json';

export function patchEncoder(source) {
  const old = '#[cfg(feature = "threads")]\n        let pool = Pool {\n            pool: Some(';
  const next = '#[cfg(all(feature = "threads", target_arch = "wasm32"))]\n        let pool = Pool { pool: None };\n        #[cfg(all(feature = "threads", not(target_arch = "wasm32")))]\n        let pool = Pool {\n            pool: Some(';
  if (source.split(old).length !== 2) throw new Error('Pinned FilmCraft encoder patch context mismatch');
  return source.replace(old, next);
}
const gitBlob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
async function sha256(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}
const slash = value => value.split(sep).join('/');
async function inventory(root) {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  if (entries.some(e => !e.isFile() && !e.isDirectory())) throw new Error('Unexpected nonregular FilmCraft build entry');
  const names = entries.filter(e => e.isFile()).map(e => slash(relative(root, join(e.parentPath, e.name))))
    .filter(name => name !== provenanceName && name !== 'studio-source-build.json').sort();
  return Promise.all(names.map(async name => ({ name, sha256: await sha256(join(root, name)) })));
}
async function recipeHash() {
  const hash = createHash('sha256');
  for (const name of ['filmcraft-local.mjs', 'prepare-filmcraft.sh']) hash.update(await readFile(new URL(name, import.meta.url)));
  return hash.digest('hex');
}
export async function writeFilmcraftProvenance(root, encoder, lock) {
  const bytes = await readFile(encoder);
  const cargo = await readFile(lock);
  if (gitBlob(cargo) !== filmcraftSource.cargoLockBlob) throw new Error('FilmCraft Cargo.lock changed');
  const files = await inventory(root);
  if (!['index.html', 'filmcraft_web.js', 'filmcraft_web_bg.wasm', 'LICENSE-MIT', 'NOTICE'].every(name => files.some(file => file.name === name))) throw new Error('Incomplete local FilmCraft package');
  await writeFile(join(root, provenanceName), JSON.stringify({
    ...filmcraftSource, recipeSha256: await recipeHash(),
    patchedEncoderSha256: createHash('sha256').update(bytes).digest('hex'), files,
  }, null, 2) + '\n');
}
export async function verifyFilmcraftRoot(root) {
  const provenance = JSON.parse(await readFile(join(root, provenanceName), 'utf8'));
  for (const [key, value] of Object.entries(filmcraftSource)) {
    if (provenance[key] !== value) throw new Error('Unexpected FilmCraft provenance: ' + key);
  }
  if (provenance.recipeSha256 !== await recipeHash()) throw new Error('FilmCraft build recipe changed; rebuild required');
  if (!/^[a-f0-9]{64}$/.test(provenance.patchedEncoderSha256)) throw new Error('Missing patched encoder hash');
  if (JSON.stringify(await inventory(root)) !== JSON.stringify(provenance.files)) throw new Error('FilmCraft local package hash mismatch');
  return provenance;
}
async function main() {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === 'patch') {
    const bytes = await readFile(args[0]);
    if (gitBlob(bytes) !== filmcraftSource.encoderBlob) throw new Error('Pinned encoder Git blob mismatch');
    await writeFile(args[0], patchEncoder(bytes.toString('utf8')));
  } else if (mode === 'record') await writeFilmcraftProvenance(...args);
  else if (mode === 'verify') await verifyFilmcraftRoot(args[0]);
  else throw new Error('Use patch, record or verify');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
