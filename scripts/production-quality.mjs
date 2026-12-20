import { chromium, devices } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { site } from '../site.config.mjs';
import { studioGuides } from '../src/studio-guides.mjs';
import { studioApps } from '../src/studio-config.mjs';
const expectedRevision = process.env.SITE_QUALITY_EXPECTED_REVISION || '';

const origin = new URL('https://everyhub.github.io');
const errors = [], warnings = [], inventory = [], performanceSamples = [];
let deployedRevision = null;
const fail = (path, message) => errors.push({ path, message });
const warn = (path, message) => warnings.push({ path, message });
async function get(path) {
  const url = new URL(path, origin);
  if (url.origin !== origin.origin) throw Error('Unexpected external URL');
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error('HTTP ' + response.status);
  return response;
}
const browser = await chromium.launch();
try {
  const parser = await browser.newPage();
  const snapshot = await (await get('/news-data.json')).json();
  deployedRevision = snapshot.revision;
  if (!/^[a-f0-9]{40}$/.test(deployedRevision ?? '')) fail('/news-data.json','Missing deployed revision');
  if (expectedRevision && deployedRevision !== expectedRevision) fail('/news-data.json','Deployed revision mismatch: expected '+expectedRevision+', received '+deployedRevision);
  const robots = await (await get('/robots.txt')).text();
  if (!robots.includes('Sitemap: ' + new URL('/sitemap.xml', origin).href)) fail('/robots.txt', 'Missing sitemap declaration');
  if (/^\s*Disallow:\s*\/\s*$/mi.test(robots)) fail('/robots.txt','Whole-site crawling is disallowed');
  const sitemap = await (await get('/sitemap.xml')).text();
  const urls = await parser.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.querySelector('parsererror')) throw Error('Invalid sitemap XML');
    return [...doc.getElementsByTagNameNS('*','loc')].map(n => n.textContent.trim());
  }, sitemap);
  if (!urls.length || new Set(urls).size !== urls.length) fail('/sitemap.xml','Empty or duplicate sitemap URLs');
  const paths = [];
  for (const raw of new Set(urls)) {
    try {
      const url = new URL(raw);
      if (url.origin !== origin.origin || url.search || url.hash || !url.pathname.endsWith('/')) throw Error('Unexpected URL');
      paths.push(url.pathname);
    } catch { fail('/sitemap.xml','Invalid public URL: ' + raw); }
  }
  if (!paths.includes('/')) fail('/sitemap.xml','Homepage missing');
  const titles = new Map(), descriptions = new Map();
  for (let offset = 0; offset < paths.length; offset += 6) {
    const batch = await Promise.all(paths.slice(offset,offset+6).map(async path => {
      try { return {path, html:await (await get(path)).text()}; }
      catch(error) { fail(path,error.message); return null; }
    }));
    const parsed = await parser.evaluate(batch => batch.filter(Boolean).map(({path,html}) => {
      const doc = new DOMParser().parseFromString(html,'text/html');
      const all = sel => [...doc.querySelectorAll(sel)];
      const content = name => all('meta').find(n=>n.getAttribute('name')===name)?.content?.trim() ?? '';
      const property = name => all('meta').find(n=>n.getAttribute('property')===name)?.content?.trim() ?? '';
      let jsonldValid = true;
      for (const script of all('script[type="application/ld+json"]')) {
        try { JSON.parse(script.textContent); } catch { jsonldValid = false; }
      }
      return {path,title:doc.title.trim(),description:content('description'),lang:doc.documentElement.lang,
        canonicals:all('link[rel="canonical"]').map(n=>n.getAttribute('href')),
        robots:content('robots'),viewport:content('viewport'),h1:all('main h1').length,
        csp:doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content ?? '',
        ogURL:property('og:url'),ogTitle:property('og:title'),ogDescription:property('og:description'),
        jsonldValid, jsonldCount:all('script[type="application/ld+json"]').length,
        adCode:all('script[src*="adsbygoogle"], [data-ad-slot], [data-ad-client]').length,
        adsense:content('google-adsense-account'),referrer:content('referrer'),
        guideHeading:doc.querySelector('.studio-example h2')?.textContent?.trim() ?? '',
        guideLink:doc.querySelector('.studio-example a')?.getAttribute('href') ?? '',
        guideSteps:all('.studio-example ol li').length,
        googleVerification:content('google-site-verification'),naverVerification:content('naver-site-verification'),
        privacy:all('a[href]').some(n=>new URL(n.getAttribute('href'),'https://everyhub.github.io'+path).pathname==='/privacy/')};
    }), batch);
    for (const item of parsed) {
      const {path,title,description,canonicals}=item, expected=new URL(path,origin).href;
      inventory.push({path,title,description,robots:item.robots});
      if (!title || !description || !item.lang.startsWith('ko') || !item.viewport.includes('width=device-width')) fail(path,'Missing title, description, Korean language or responsive viewport');
      if (canonicals.length!==1 || canonicals[0]!==expected) fail(path,'Missing or incorrect canonical');
      if (/\bnoindex\b/i.test(item.robots)) fail(path,'Noindex page is included in sitemap');
      if (item.h1!==1) warn(path,'Expected one main H1; found '+item.h1);
      if (!item.jsonldValid || !item.jsonldCount || item.ogURL!==expected || !item.ogTitle || !item.ogDescription) warn(path,'Incomplete or invalid sharing/structured metadata');
      if (!item.csp.includes("object-src 'none'") || !item.csp.includes("base-uri 'none'")) fail(path,'Missing CSP object/base restriction');
      if (item.referrer!=='no-referrer') warn(path,'Unexpected referrer policy');
      if (item.adCode) fail(path,'Ad delivery code present before explicit approval');
      const studio = studioApps.find(app=>path==='/'+app.path);
      if (studio && (expectedRevision || item.guideHeading)) {
        const guide=studioGuides[studio.id];
        if (item.guideHeading!=='실제 활용 예시: '+guide.title || item.guideSteps!==guide.steps.length || new URL(item.guideLink,expected).pathname!=='/'+guide.related) fail(path,'Missing or incorrect practical guide');
      }
      if (path==='/' && (!item.privacy || item.adsense!==site.adsenseAccount)) fail(path,'Missing privacy link or AdSense ownership verification');
      if (path==='/' && (!item.googleVerification || !item.naverVerification)) fail(path,'Missing search engine ownership metadata');
      for (const [key,value,map] of [['title',title,titles],['description',description,descriptions]]) {
        if (value && map.has(value)) warn(path,'Duplicate '+key+' with '+map.get(value));
        else if (value) map.set(value,path);
      }
    }
  }
  if (expectedRevision) {
    for (const app of studioApps) {
      if (!paths.includes('/'+app.path)) fail('/sitemap.xml','Studio guide page missing: '+app.id);
      if (paths.includes('/'+app.path+'window/')) fail('/sitemap.xml','Detached workspace must not be indexed: '+app.id);
    }
    for (const path of new Set(Object.values(studioGuides).map(g=>g.related))) {
      try { await get('/'+path); } catch(error) { fail('/'+path,'Guide related link failed: '+error.message); }
    }
  }
  await get('/privacy/');
  const ads = await (await get('/ads.txt')).text();
  const publisher = site.adsenseAccount.replace(/^ca-/,'');
  if (!ads.split(/\r?\n/).some(line=>line.split(',').map(v=>v.trim()).slice(0,3).join(',')==='google.com,'+publisher+',DIRECT'))
    fail('/ads.txt','Publisher authorization missing');
  await parser.close();
  const representative = ['/', '/tools/salary-calculator/', '/tools/background-removal/', '/studio/', '/news/', '/play/'];
  for (const profile of ['desktop','pixel']) {
    const context = await browser.newContext({ ...(profile==='pixel'?devices['Pixel 7']:{viewport:{width:1440,height:900}}), serviceWorkers:'block' });
    for (const path of representative) {
      const page = await context.newPage();
      const external = [], runtime = [];
      page.on('pageerror', error=>runtime.push(error.message));
      await page.route('**/*', async route=>{
        const u=new URL(route.request().url());
        if (['http:','https:'].includes(u.protocol) && u.origin!==origin.origin) {
          external.push(u.origin); await route.abort();
        } else await route.continue();
      });
      await page.addInitScript(()=>{
        window.__siteQuality={lcp:null,cls:0};
        for (const type of ['largest-contentful-paint','layout-shift']) {
          try { new PerformanceObserver(list=>{
            for (const entry of list.getEntries()) {
              if(type==='largest-contentful-paint') window.__siteQuality.lcp=entry.startTime;
              else if(!entry.hadRecentInput) window.__siteQuality.cls+=entry.value;
            }
          }).observe({type,buffered:true}); } catch {}
        }
      });
      try {
        const start=Date.now();
        const response=await page.goto(new URL(path,origin).href,{waitUntil:'load',timeout:30000});
        if (!response?.ok()) throw Error('Navigation failed');
        const loadMs=Date.now()-start;
        await page.waitForTimeout(1000);
        const data=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,
          lcp:window.__siteQuality.lcp,cls:window.__siteQuality.cls,
          resourceBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0),
          earlyStudioDownloads:performance.getEntriesByType('resource').filter(e=>new URL(e.name).pathname.startsWith('/studio-runtime/')).length}));
        performanceSamples.push({profile,path,loadMs,...data});
        if(data.overflow>1) fail(path,profile+' horizontal overflow: '+data.overflow);
        if(external.length) fail(path,profile+' external requests: '+[...new Set(external)].join(', '));
        if(runtime.length) fail(path,profile+' runtime errors: '+runtime.join('; '));
        if(data.earlyStudioDownloads) fail(path,profile+' premature editor resource requests');
        if(data.lcp!==null && data.lcp>2500) warn(path,profile+' lab LCP exceeds 2.5s');
        if(data.cls>.1) warn(path,profile+' lab layout-shift sum exceeds 0.1');
      } catch(error) { fail(path,profile+' '+error.message); }
      finally { await page.close(); }
    }
    await context.close();
  }
} catch(error) { fail('/',error.message); }
finally {
  await browser.close();
  await mkdir('quality-report',{recursive:true});
  const report={checkedAt:new Date().toISOString(),deployedRevision,expectedRevision:expectedRevision||null,inventoryCount:inventory.length,inventory,performanceSamples,errors,warnings,
    limitations:'Cold-ish lab samples only; layout-shift sum is not the official session-window CLS. No field INP, AdSense account approval, index counts, actual phone GPU or end-to-end source data validation.'};
  await writeFile('quality-report/site.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({deployedRevision,pages:inventory.length,performanceSamples,errors,warnings},null,2));
  if(process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY,
    '# Production site quality\n\n- Sitemap pages: '+inventory.length+'\n- Browser samples: '+performanceSamples.length+'\n- Errors: '+errors.length+'\n- Warnings: '+warnings.length+'\n\nSee the JSON artifact for evidence and limitations.\n',{flag:'a'});
}
if(errors.length) process.exitCode=1;
