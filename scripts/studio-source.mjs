import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { join, relative, sep, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const recipes = Object.assign({}, ...await Promise.all(['group-a.json','group-b.json'].map(async name =>
  JSON.parse(await readFile(new URL('studio-patches/' + name, import.meta.url), 'utf8')))));
export function recipe(id) {
  if (!Object.hasOwn(recipes,id)) throw new Error('Unknown studio: ' + id);
  return recipes[id];
}
export const studioLocalDirectory = id => id + '-local-' + recipe(id).version;
const gitBlob = bytes => createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const sha256 = async path => {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
};
export function applyEdits(text, edits) {
  for (const {before, after} of edits) {
    if (!before || text.split(before).length !== 2) throw new Error('Patch context changed');
    text = text.replace(before, after);
  }
  return text;
}
async function recipeHash(id) {
  const hash = createHash('sha256');
  hash.update(JSON.stringify(recipe(id)));
  for (const name of ['studio-source.mjs','prepare-studio.sh','filmcraft-local.mjs','prepare-filmcraft.sh']) hash.update(await readFile(new URL(name,import.meta.url)));
  return hash.digest('hex');
}
async function inventory(root) {
  const entries = await readdir(root, { recursive:true, withFileTypes:true });
  if (entries.some(e => !e.isFile() && !e.isDirectory())) throw new Error('Nonregular package entry');
  const names = entries.filter(e=>e.isFile()).map(e=>relative(root,join(e.parentPath,e.name)).split(sep).join('/'))
    .filter(name=>name!=='studio-source-build.json').sort();
  return Promise.all(names.map(async name=>({name,sha256:await sha256(join(root,name))})));
}
async function verifyLock(id, source) {
  if (gitBlob(await readFile(join(source,'Cargo.lock'))) !== recipe(id).lock) throw new Error(id + ': Cargo.lock changed');
}
async function apply(id, source) {
  const r = recipe(id);
  if (execFileSync('git',['-C',source,'rev-parse','HEAD'],{encoding:'utf8'}).trim()!==r.commit) throw new Error('Source commit mismatch');
  await verifyLock(id,source);
  for (const file of r.files) {
    const path = join(source,file.path);
    const bytes=await readFile(path);
    if (gitBlob(bytes)!==file.blob) throw new Error('Original blob mismatch: '+file.path);
    await writeFile(path,applyEdits(bytes.toString('utf8'),file.edits));
  }
}
async function record(id,root,source) {
  await verifyLock(id,source);
  const patchedFiles = await Promise.all(recipe(id).files.map(async file=>({path:file.path,sha256:await sha256(join(source,file.path))})));
  const files=await inventory(root);
  if (!['index.html','LICENSE-MIT','NOTICE'].every(name=>files.some(f=>f.name===name)) || !files.some(f=>f.name.endsWith('.wasm') || /\.part-[a-z]+$/.test(f.name))) throw new Error('Incomplete studio source package: '+id);
  await writeFile(join(root,'studio-source-build.json'),JSON.stringify({id,version:recipe(id).version,commit:recipe(id).commit,recipeSha256:await recipeHash(id),patchedFiles,files},null,2)+'\n');
}
export async function verifyStudioRoot(id,root) {
  const p=JSON.parse(await readFile(join(root,'studio-source-build.json'),'utf8'));
  const r=recipe(id);
  if (p.id!==id || p.version!==r.version || p.commit!==r.commit || p.recipeSha256!==await recipeHash(id)) throw new Error('Wrong source build provenance: '+id);
  if (!Array.isArray(p.patchedFiles) || p.patchedFiles.length!==r.files.length || p.patchedFiles.some((f,i)=>f.path!==r.files[i].path || !/^[a-f0-9]{64}$/.test(f.sha256))) throw new Error('Incomplete patch provenance');
  if (JSON.stringify(await inventory(root))!==JSON.stringify(p.files)) throw new Error('Source build inventory mismatch: '+id);
  return p;
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const [mode,id,...args]=process.argv.slice(2);
  if(mode==='meta') console.log([recipe(id).version,recipe(id).commit,recipe(id).lock,recipe(id).rust,recipe(id).build,recipe(id).bindgen,recipe(id).fonts??'-',recipe(id).i18n??'-'].join(' '));
  else if(mode==='patch') await apply(id,...args);
  else if(mode==='record') await record(id,...args);
  else if(mode==='verify') await verifyStudioRoot(id,...args);
  else throw new Error('Unknown mode');
}
