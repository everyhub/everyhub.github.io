import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { cp, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { studioApps } from './src/studio-config.mjs';

const cache = fileURLToPath(new URL('./.studio-cache/', import.meta.url));
const slash = path => path.split(sep).join('/');
const exists = path => stat(path).then(() => true, () => false);

async function hashFile(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

async function packageRoot(app) {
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
  const root = join(cache, name);
  const marker = join(cache, name + '.verified');
  if (await exists(marker) && (await readFile(marker, 'utf8')) === app.sha256 && await exists(join(root, 'index.html'))) return root;
  // GNU tar on Linux cannot read ZIP archives. Windows/macOS tar supports ZIP via libarchive.
  const linux = process.platform === 'linux';
  const entries = execFileSync(linux ? 'unzip' : 'tar', linux ? ['-Z', '-1', zip] : ['-tf', zip], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }).trim().split(/\r?\n/);
  if (entries.some(entry => !entry.startsWith(name + '/') || entry.split('/').includes('..') || entry.includes('\\') || entry.includes(':'))) {
    throw new Error(`Unexpected archive path in ${name}`);
  }
  await mkdir(root, { recursive: true });
  execFileSync(linux ? 'unzip' : 'tar', linux ? ['-oq', zip, '-d', cache] : ['-xf', zip, '-C', cache], { stdio: 'ignore' });
  await writeFile(marker, app.sha256);
  return root;
}

function editorDocument(html, files, compressed) {
  const hostScript = `
(() => {
  if (window.top === window.self) { location.replace('../../../studio/'); return; }
  // The enclosing sandbox gives this document an opaque origin. Requests made
  // by the editor itself are limited to versioned, fixed, local assets.
  const assetNames = new Set(${JSON.stringify(files)});
  const compressedNames = new Set(${JSON.stringify(compressed)});
  const nativeFetch = window.fetch.bind(window);
  const base = new URL('.', location.href);
  window.fetch = async (input, options = {}) => {
    const url = new URL(input instanceof Request ? input.url : String(input), base);
    const name = decodeURIComponent(url.pathname.slice(base.pathname.length));
    if ((options.method || (input instanceof Request ? input.method : 'GET')).toUpperCase() !== 'GET' ||
        options.body || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
      throw new TypeError('External or non-GET request blocked by the editor');
    }
    if (name === 'fonts/manifest.txt' && !assetNames.has(name)) return new Response('', { status: 200 });
    const zipped = compressedNames.has(name);
    if (!assetNames.has(name) && !zipped) throw new TypeError('Unknown editor asset');
    if (zipped) url.pathname += '.gz';
    url.search = '';
    url.hash = '';
    const response = await nativeFetch(url, { credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' });
    if (!zipped || !response.ok) return response;
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip')), {
      headers: { 'Content-Type': 'application/wasm' }
    });
  };
  // Opaque-origin sandboxed documents cannot construct a worker directly from
  // a same-site URL. Bootstrap only bundled module workers via a local blob.
  const NativeWorker = window.Worker;
  if (NativeWorker) window.Worker = class extends NativeWorker {
    constructor(script, options) {
      const url = new URL(script, base);
      const name = decodeURIComponent(url.pathname.slice(base.pathname.length));
      if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname) ||
          !assetNames.has(name) || !name.endsWith('.js') || options?.type !== 'module') {
        throw new DOMException('Only bundled module workers are allowed', 'SecurityError');
      }
      const bootstrap = URL.createObjectURL(new Blob(['import ' + JSON.stringify(url.href) + ';'], { type: 'text/javascript' }));
      try { super(bootstrap, options); }
      finally { URL.revokeObjectURL(bootstrap); }
    }
  };
})();`;
  // Keep the upstream application binaries as released. Adapt only the hosting
  // document, remove installation hooks, and omit preloads for compressed wasm.
  html = html.replaceAll('\r\n', '\n')
    .replace(/<link\b[^>]*\brel="(?:manifest|apple-touch-icon)"[^>]*>/gi, '')
    .replace(/<link\b[^>]*\bas="fetch"[^>]*>/gi, tag => compressed.some(name => tag.includes(name)) ? '' : tag);
  const inlineHashes = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(([, code]) => code).concat(hostScript)
    .map(code => `'sha256-${createHash('sha256').update(code).digest('base64')}'`);
  const policy = `default-src 'none'; script-src 'self' 'wasm-unsafe-eval' ${inlineHashes.join(' ')}; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' blob: data:; font-src 'self' data:; media-src blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'`;
  const charset = /<meta charset="utf-8"\s*\/?\s*>/i;
  if (!charset.test(html)) throw new Error('Editor document has no supported charset declaration');
  return html.replace(charset, `<meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="${policy}"><script>${hostScript}</script>`);
}

export async function buildStudio(dist) {
  await mkdir(cache, { recursive: true });
  for (const app of studioApps) {
    const root = await packageRoot(app);
    const dest = join(dist, 'studio-runtime', app.id, app.version);
    await mkdir(dest, { recursive: true });
    await cp(root, dest, { recursive: true, filter: path => {
      const name = slash(relative(root, path));
      return !['index.html', '_headers', '.htaccess', 'sw.js'].includes(name)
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
      if (await exists(bundled)) await cp(bundled, path + '.gz');
      else await pipeline(createReadStream(path), createGzip({ level: 6 }), createWriteStream(path + '.gz'));
      compressed.push(file);
      await rm(path);
    }
    const html = await readFile(join(root, 'index.html'), 'utf8');
    await writeFile(join(dest, 'editor.html'), editorDocument(html, files, compressed));
    console.log(`Studio: ${app.original} v${app.version}`);
  }
}
