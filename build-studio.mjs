import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { cp, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip, createGunzip } from 'node:zlib';
import { studioApps } from './src/studio-config.mjs';
import { studioGuardScript } from './src/studio-runtime-guard.mjs';
import { verifyFilmcraftRoot } from './scripts/filmcraft-local.mjs';
import { studioLocalDirectory, verifyStudioRoot } from './scripts/studio-source.mjs';

const cache = fileURLToPath(new URL('./.studio-cache/', import.meta.url));
const slash = path => path.split(sep).join('/');
const exists = path => stat(path).then(() => true, () => false);

async function hashFile(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

async function releaseNotices(app) {
  const name = `${app.id}-web-${app.version}`;
  const zip = join(cache, name + '.zip');
  if (!await exists(zip) || await hashFile(zip) !== app.sha256) {
    const response = await fetch(`https://github.com/storytold/${app.id}/releases/download/v${app.version}/${name}.zip`, { signal: AbortSignal.timeout(300_000) });
    if (!response.ok || !response.body) throw new Error(`Studio archive ${name}: HTTP ${response.status}`);
    const tmp = zip + '.download';
    await pipeline(Readable.fromWeb(response.body), createWriteStream(tmp));
    if (await hashFile(tmp) !== app.sha256) throw new Error(`Studio archive hash mismatch: ${name}`);
    await rename(tmp, zip);
  }
  // GNU tar on Linux cannot read ZIP archives. Windows/macOS tar supports ZIP via libarchive.
  const linux = process.platform === 'linux';
  const entries = execFileSync(linux ? 'unzip' : 'tar', linux ? ['-Z', '-1', zip] : ['-tf', zip], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).trim().split(/\r?\n/);
  if (entries.some(entry => !entry.startsWith(name + '/') || entry.split('/').includes('..') || entry.includes('\\') || entry.includes(':'))) {
    throw new Error(`Unexpected archive path in ${name}`);
  }
  // Only the original legal notices are required from the verified release ZIP.
  // Read them directly to avoid re-extracting hundreds of MB and trusting stale extracted files.
  return Object.fromEntries(['LICENSE-MIT', 'NOTICE'].map(filename => {
    const entry = name + '/' + filename;
    if (entries.filter(value => value === entry).length !== 1) throw Error('Missing or duplicated release notice: ' + entry);
    const text = execFileSync(linux ? 'unzip' : 'tar', linux ? ['-p', zip, entry] : ['-xOf', zip, entry], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    return [filename, text];
  }));
}

async function matchingGzip(gzip, original) {
  if (!await exists(gzip)) return false;
  try {
    const hash = createHash('sha256');
    for await (const chunk of createReadStream(gzip).pipe(createGunzip())) hash.update(chunk);
    return hash.digest('hex') === await hashFile(original);
  } catch { return false; }
}

export function editorDocument(html, assets) {
  const hostScript = studioGuardScript(assets).replace(/\r\n?/g, '\n');
  // Adapt the verified upstream or locally rebuilt application hosting
  // document, remove installation hooks, and omit preloads for compressed wasm.
  html = html.replace(/\r\n?/g, '\n')
    .replace(/<link\b[^>]*\brel\s*=\s*["'](?:manifest|apple-touch-icon|icon|shortcut icon)["'][^>]*>/gi, '')
    .replace(/<img\b[^>]*\bsrc\s*=\s*["']favicon\.(?:svg|png|ico)["'][^>]*>/gi, '')
    .replace(/<link\b[^>]*\bas="fetch"[^>]*>/gi, '');
  const inlineHashes = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(([, code]) => code).concat(hostScript)
    .map(code => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  const policy = `default-src 'none'; script-src 'self' 'wasm-unsafe-eval' ${inlineHashes.join(' ')}; style-src 'unsafe-inline'; connect-src 'none'; img-src blob: data:; font-src blob: data:; media-src blob: data:; worker-src blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'`;
  const charset = /<meta charset="utf-8"\s*\/?\s*>/i;
  if (!charset.test(html)) throw new Error('Editor document has no supported charset declaration');
  return html.replace(charset, `<meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${policy}"><script>${hostScript}</script>`);
}

export async function buildStudio(dist) {
  await mkdir(cache, { recursive: true });
  const notices = {};
  for (const app of studioApps) {
    const originalNotices = await releaseNotices(app);
    const root = join(cache, studioLocalDirectory(app.id));
    const localBuild = await verifyStudioRoot(app.id, root);
    if (app.id === 'filmcraft') await verifyFilmcraftRoot(root);
    const dest = join(dist, 'studio-runtime', app.id, app.version);
    await mkdir(dest, { recursive: true });
    const releaseEntries = await readdir(root, { recursive: true, withFileTypes: true });
    if (releaseEntries.some(entry => !entry.isFile() && !entry.isDirectory())) throw new Error('Unexpected archive entry: ' + app.id);
    await cp(root, dest, { recursive: true, filter: path => {
      const name = slash(relative(root, path));
      return !/(?:^|\/)(?:_headers|\.htaccess|sw\.js|service-worker\.js)$/i.test(name) && !/\.html?$/i.test(name)
        && !/\.(br|gz)$/.test(name);
    } });
    // PhotoCraft's release zip omitted the glue's relative snippets directory.
    if (app.id === 'photocraft' && !await exists(join(dest, 'app', 'snippets'))) {
      await cp(join(dest, 'snippets'), join(dest, 'app', 'snippets'), { recursive: true });
    }
    const files = (await readdir(dest, { recursive: true, withFileTypes: true }))
      .filter(entry => entry.isFile()).map(entry => slash(relative(dest, join(entry.parentPath, entry.name))));
    const compressed = [];
    for (const file of files) {
      if (!file.endsWith('.wasm')) continue;
      const path = join(dest, file);
      if ((await stat(path)).size <= 24 * 1024 * 1024) continue;
      const bundled = join(root, file + '.gz');
      if (await matchingGzip(bundled, path)) await cp(bundled, path + '.gz');
      else await pipeline(createReadStream(path), createGzip({ level: 6 }), createWriteStream(path + '.gz'));
      compressed.push(file);
      await rm(path);
    }
    const html = await readFile(join(root, 'index.html'), 'utf8');
    const assets = await Promise.all(files.sort().map(async name => {
      const gzip = compressed.includes(name);
      const file = gzip ? name + '.gz' : name;
      return { name, file, gzip, bytes: (await stat(join(dest, file))).size, sha256: await hashFile(join(dest, file)) };
    }));
    const indicators = [];
    for (const { name, file } of assets) {
      if (!/\.(?:m?js|css)$/i.test(name)) continue;
      const source = await readFile(join(dest, file), 'utf8');
      const matches = [...new Set(source.match(/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|WebTransport|RTCPeerConnection|sendBeacon|serviceWorker|indexedDB|postMessage)\b/g) ?? [])];
      if (matches.length) indicators.push({ name, matches });
    }
    await writeFile(join(dest, 'asset-manifest.json'), JSON.stringify({ version: app.version, releaseSha256: app.sha256, runtimeSource: localBuild ? 'everyhub-source-build' : 'upstream-release', ...(localBuild ? { localBuild } : {}), assets, indicators }));
    await writeFile(join(dest, 'editor.html'), editorDocument(html, assets));
    if (localBuild) {
      // Preserve release and source-build notices, even if the release bundled extra notices.
      for (const name of ['LICENSE-MIT', 'NOTICE']) {
        const original = originalNotices[name];
        const rebuilt = await readFile(join(root, name), 'utf8');
        if (original !== rebuilt) throw new Error('Studio source/release notice differs: ' + name + '; review before publishing');
      }
    }
    notices[app.id] = { license: await readFile(join(root, 'LICENSE-MIT'), 'utf8'), notice: await readFile(join(root, 'NOTICE'), 'utf8') };
    console.log(`Studio: ${app.original} v${app.version}`);
  }
  return notices;
}
