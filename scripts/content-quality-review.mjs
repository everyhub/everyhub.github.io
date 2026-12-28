// Inspect the generated public HTML, not the shared menus or vendor editor internals.
// This inventory is a review aid, not an AdSense score or minimum word-count rule.
import assert from 'node:assert/strict';
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { workflowIds } from '../src/editorial-workflows.mjs';
import { newsSections } from '../src/news-config.mjs';

const dist = resolve('dist');
const files = (await readdir(dist, { recursive: true })).map(p => p.split(sep).join('/'))
  .filter(p => /(^|\/)index\.html$/.test(p) && (!/^(assets|studio-runtime)\//.test(p) || p === 'assets/background-removal/index.html')).sort();
const sitemap = new Set([...((await readFile(resolve(dist, 'sitemap.xml'), 'utf8')).matchAll(/<loc>([^<]+)<\/loc>/g))].map(m => new URL(m[1]).pathname));
const routes = new Set(files.map(f => '/' + f.replace(/index\.html$/, '')));
const expected = new Map(workflowIds.map(id => [id === 'studio' ? '/studio/' : ['writing','image-pdf','date-time','everyday','developer'].includes(id) ? '/tools/' + id + '/' : '/' + id + '/', id]));
const news = new Set(newsSections.map(s => '/' + s.path));
const report = [], warnings = [], errors = [];
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  await context.route('**/*', r => r.abort());
  const page = await context.newPage();
  for (const file of files) {
    const route = '/' + file.replace(/index\.html$/, '');
    const html = await readFile(resolve(dist, file), 'utf8');
    const row = await page.evaluate(html => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const main = doc.querySelector('main');
      const clone = main?.cloneNode(true);
      clone?.querySelectorAll('nav,form,script,style,noscript,template,[hidden],.news-entry,.news-dashboard,.news-list').forEach(el => el.remove());
      const text = clone?.textContent.replace(/\s+/g,' ').trim() || '';
      const prose = clone ? [...clone.querySelectorAll('p,ol')].map(el => el.textContent.replace(/\s+/g,' ').trim()).filter(Boolean).join(' ') : '';
      const editorial = main ? [...main.querySelectorAll('[data-editorial-workflow],[data-editorial-news],[data-editorial-standards]')].map(el=>({
        workflow: el.getAttribute('data-editorial-workflow'), news: el.getAttribute('data-editorial-news'),
        standards: el.hasAttribute('data-editorial-standards'), heading: el.querySelector('h2')?.textContent.trim(),
        steps: el.querySelectorAll('ol li').length, links: [...el.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')),
      })) : [];
      return { title:doc.title, canonical:doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
        robots:doc.querySelector('meta[name="robots"]')?.getAttribute('content') || '',
        h1:main ? [...main.querySelectorAll('h1')].map(e=>e.textContent.trim()) : [], hasMain:!!main,
        mainCharacters:[...text].length, proseCharacters:[...prose].length,
        headings:clone?.querySelectorAll('h2,h3').length || 0, editorial, text };
    },html);
    const indexed = sitemap.has(route);
    const editorWindow = /\/window\/$/.test(route);
    const kind = editorWindow ? 'detached-editor' : route.startsWith('/assets/') ? 'embedded-application' :
      route.startsWith('/news/') ? 'news-directory' : /^\/(salary|hourly|severance|median-income)\/\d+\//.test(route) ? 'calculated-example' : 'general';
    if (indexed && (!row.hasMain || row.h1.length !== 1 || !row.title || !row.canonical)) warnings.push({route,reason:'Indexed page structure requires review'});
    if (indexed && /noindex/i.test(row.robots)) warnings.push({route,reason:'Sitemap and robots disagree'});
    if (indexed && row.proseCharacters === 0) warnings.push({route,reason:'No non-form prose found; manual review needed'});
    if (expected.has(route)) {
      const block = row.editorial.find(b=>b.workflow===expected.get(route));
      if (!block || !block.heading || block.steps<2 || block.links.length<2) errors.push({route,reason:'Missing or incomplete original workflow'});
    }
    if (news.has(route) && !row.editorial.some(b=>b.news===''+route.slice(1) && b.heading)) errors.push({route,reason:'Missing news editorial exercise'});
    if (route==='/sitemap/' && !row.editorial.some(b=>b.standards && b.links.length===2)) errors.push({route,reason:'Missing operating standards and verifiable history'});
    for (const block of row.editorial) for (const href of block.links) {
      if (/^https?:/i.test(href)) continue;
      const target = new URL(href, 'https://everyhub.github.io'+route).pathname;
      if (!routes.has(target)) errors.push({route,reason:'Missing editorial link target: '+target});
    }
    report.push({route,indexed,kind,...row});
  }
} finally { await browser.close(); }
const by = (key) => {
  const map=new Map();
  for(const row of report.filter(r=>r.indexed)) {
    const value=row[key];
    if(!value)continue;
    if(!map.has(value))map.set(value,[]);
    map.get(value).push(row.route);
  }
  return [...map.values()].filter(group=>group.length>1);
};
const duplicateTitles=by('title'), exactDuplicateMain=by('text');
for(const route of expected.keys()) if(!routes.has(route)) errors.push({route,reason:'Workflow route missing from build'});
for(const route of news) if(!routes.has(route)) errors.push({route,reason:'News route missing from build'});
for(const route of sitemap) if(!routes.has(route)) errors.push({route,reason:'Sitemap route missing from build'});
const summary={pages:report.length,indexed:report.filter(r=>r.indexed).length,excluded:report.filter(r=>!r.indexed).length,
  workflows:report.filter(r=>r.editorial.some(b=>b.workflow)).length,
  newsExercises:report.filter(r=>r.editorial.some(b=>b.news)).length,
  standards:report.filter(r=>r.editorial.some(b=>b.standards)).length,
  duplicateTitles,exactDuplicateMain,warnings,errors,
  note:'Counts and exact duplicates are review signals only; they do not establish content quality, real traffic, or AdSense approval.'};
await mkdir('content-quality-review',{recursive:true});
await writeFile('content-quality-review/inventory.json',JSON.stringify({summary,pages:report.map(({text,...row})=>row)},null,2));
console.log('CONTENT QUALITY INVENTORY '+JSON.stringify(summary));
assert.equal(errors.length,0,'Original editorial additions and route inventory must be valid');
