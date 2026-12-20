import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
import { salaries, salaryPath } from '../src/pages.mjs';
import { examplePages, medianPages } from '../src/navigation.mjs';
import { newsSections } from '../src/news-config.mjs';
import { studioApps } from '../src/studio-config.mjs';

const live=process.env.SITE_DETAIL_LIVE==='1', expected=process.env.SITE_DETAIL_EXPECTED_REVISION||'';
const widths=process.env.SITE_DETAIL_WIDTH?[Number(process.env.SITE_DETAIL_WIDTH)]:[320,390,768,1024,1440];
assert.ok(widths.every(w=>[320,390,768,1024,1440].includes(w)));
const root=resolve('dist'), out=resolve('site-detail-audit');
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json','.woff2':'font/woff2'};
let server,origin,revision=process.env.GITHUB_SHA||null;
const results=[],issues=[],findings=[],retries=[];
if(live) origin='https://everyhub.github.io';
else {
  server=createServer(async(req,res)=>{
    try {
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
      if(!file.startsWith(root+sep)||!['GET','HEAD'].includes(req.method))throw Error('Invalid path');
      const info=await stat(file);if(!info.isFile())throw Error('Not a file');
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':info.size});
      if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);
    }catch{res.writeHead(404).end();}
  });
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  origin='http://127.0.0.1:'+server.address().port;
}
const transient=s=>[502,503,504].includes(s);
async function get(path){
  for(let i=0;i<3;i++){
    const response=await fetch(origin+path,{redirect:'error',signal:AbortSignal.timeout(20000)});
    if(response.ok)return response;
    if(!transient(response.status)||i===2)throw Error(path+' HTTP '+response.status);
    retries.push({path,status:response.status,attempt:i+1});
    await response.body?.cancel();await new Promise(ok=>setTimeout(ok,500*(i+1)));
  }
}
async function getRevision(){return (await (await get('/news-data.json')).json()).revision;}
const browser=await chromium.launch();
try{
  let routes;
  if(live){
    revision=await getRevision();
    assert.match(revision,/^[a-f0-9]{40}$/);
    if(expected)assert.equal(revision,expected,'Unexpected production revision');
    const sitemap=await (await get('/sitemap.xml')).text();
    const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
    assert.ok(urls.length&&urls.every(u=>u.origin===origin&&!u.search&&!u.hash));
    routes=[...new Set([...urls.map(u=>u.pathname),'/news/',...newsSections.map(x=>'/'+x.path),...salaries.map(s=>'/'+salaryPath(s)),...[...examplePages,...medianPages].map(x=>'/'+x.path),...studioApps.map(x=>'/'+x.path+'window/'),'/assets/background-removal/'])].sort();
  }else routes=(await readdir(root,{recursive:true})).map(p=>p.split(sep).join('/')).filter(p=>/(^|\/)index\.html$/.test(p)).map(p=>'/'+p.replace(/index\.html$/,'')).sort();
  assert.ok(routes.length>100,'Incomplete site inventory');
  for(const width of widths){
    const height=width<=390?800:900;
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});
    let external=[];
    await context.route('**/*',async route=>{
      const u=new URL(route.request().url());
      if(['http:','https:'].includes(u.protocol)&&u.origin!==origin){external.push(u.origin);return route.abort();}
      await route.continue();
    });
    const folder=resolve(out,String(width));await mkdir(folder,{recursive:true});
    for(const path of routes){
      const page=await context.newPage();external=[];
      const runtime=[],http=[],failed=[];
      page.on('pageerror',e=>runtime.push(e.message));
      page.on('response',r=>{if(r.status()>=400)http.push({url:new URL(r.url()).pathname,status:r.status()});});
      page.on('requestfailed',r=>{if(r.failure()?.errorText!=='net::ERR_ABORTED')failed.push({url:new URL(r.url()).pathname,error:r.failure()?.errorText});});
      await page.addInitScript(()=>{
        window.__detail={lcp:null,layoutShiftSum:0,maxSessionCLS:0,tbt:0,shiftStart:0,shiftLast:0,shiftWindow:0,shiftSources:[]};
        for(const type of ['largest-contentful-paint','layout-shift','longtask'])try{
          new PerformanceObserver(list=>{for(const e of list.getEntries()){
            const m=window.__detail;
            if(type==='largest-contentful-paint')m.lcp=e.startTime;
            else if(type==='longtask')m.tbt+=Math.max(0,e.duration-50);
            else if(!e.hadRecentInput){m.layoutShiftSum+=e.value;
              if(m.shiftSources.length<12)m.shiftSources.push({value:e.value,time:e.startTime,nodes:(e.sources||[]).map(x=>({tag:x.node?.nodeName,id:x.node?.id||null,classes:typeof x.node?.className==='string'?x.node.className.slice(0,120):null,previousY:x.previousRect?.y,currentY:x.currentRect?.y}))});
              if(!m.shiftWindow||e.startTime-m.shiftLast>1000||e.startTime-m.shiftStart>5000){m.shiftStart=e.startTime;m.shiftWindow=0;}
              m.shiftLast=e.startTime;m.shiftWindow+=e.value;m.maxSessionCLS=Math.max(m.maxSessionCLS,m.shiftWindow);
            }
          }}).observe({type,buffered:true});
        }catch{}
      });
      const issue=(kind,detail)=>issues.push({width,path,kind,detail});
      const finding=(kind,detail)=>findings.push({width,path,kind,detail});
      try{
        let response,start;
        for(let i=0;i<3;i++){
          runtime.length=0;http.length=0;failed.length=0;external=[];
          start=performance.now();response=await page.goto(origin+path,{waitUntil:'load',timeout:30000});
          if(!transient(response?.status())||i===2)break;
          retries.push({width,path,status:response.status(),attempt:i+1});
          await page.waitForTimeout(500*(i+1));
        }
        assert.ok(response?.ok(),'HTTP '+response?.status());
        const loadMs=Math.round(performance.now()-start);
        await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(ok=>setTimeout(ok,1500))]));
        await page.waitForTimeout(300);
        const data=await page.evaluate(()=>{
          const visible=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!n.closest('[hidden],[inert]');};
          const describe=n=>({tag:n.tagName.toLowerCase(),id:n.id||null,text:(n.getAttribute('aria-label')||n.textContent||n.getAttribute('name')||'').trim().slice(0,100)});
          const controls=[...document.querySelectorAll('main :is(button,input:not([type=hidden]),select,textarea,a[href],summary),.site-head :is(button,a[href])')].filter(visible);
          const name=n=>n.getAttribute('aria-label')?.trim()||n.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent).join(' ').trim()||[...n.labels||[]].map(x=>x.textContent.trim()).join(' ')||n.getAttribute('title')||n.getAttribute('alt')||n.textContent?.trim()||(['submit','button','reset','image'].includes(n.type)?n.value:null)||n.querySelector('img[alt]')?.alt;
          const rgb=value=>{const m=value.match(/^rgba?\(([^)]+)\)$/);return m?m[1].split(',').map(Number):null;};
          const luminance=c=>c.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
          const lowContrast=[];
          for(const n of document.querySelectorAll('main *,.site-head *')){
            if(!visible(n)||!Array.from(n.childNodes).some(t=>t.nodeType===3&&t.textContent.trim()))continue;
            const fg=getComputedStyle(n),color=rgb(fg.color);if(!color||color.length>3&&color[3]!==1||fg.opacity!=='1')continue;
            let bg=null;
            for(let p=n;p;p=p.parentElement){const style=getComputedStyle(p);
              if(style.backgroundImage!=='none'||style.opacity!=='1')break;
              const c=rgb(style.backgroundColor);if(c&&(c.length===3||c[3]===1)){bg=c;break;}
              if(c&&c[3]>0)break;
            }
            if(!bg)continue;
            const a=luminance(color),b=luminance(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
            const size=parseFloat(fg.fontSize),large=size>=24||(size>=18.66&&Number(fg.fontWeight)>=700);
            if(ratio<(large?3:4.5))lowContrast.push({...describe(n),ratio:Math.round(ratio*100)/100});
          }
          const scrollParent=n=>{for(let p=n.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(['auto','scroll'].includes(s.overflowX)&&p.scrollWidth>p.clientWidth+1)return true;}return false;};
          const clipped=controls.filter(n=>{const r=n.getBoundingClientRect();return !scrollParent(n)&&(r.left<-.75||r.right>innerWidth+.75);}).map(describe);
          const smallTargets=controls.filter(n=>!n.disabled&&n.matches('button,input:not([type=checkbox]):not([type=radio]),select,summary')&&(n.getBoundingClientRect().height<24||n.getBoundingClientRect().width<24)).map(describe);
          const unnamed=controls.filter(n=>!n.disabled&&!name(n)).map(describe);
          const ids=[...document.querySelectorAll('[id]')].map(n=>n.id),duplicates=[...new Set(ids.filter((x,i)=>ids.indexOf(x)!==i))];
          const images=[...document.images].filter(visible),imageAlt=images.filter(n=>!n.hasAttribute('alt')).map(n=>n.getAttribute('src'));
          const brokenImages=images.filter(n=>n.complete&&!n.naturalWidth).map(n=>n.getAttribute('src'));
          const main=document.querySelector('main'),open=document.querySelector('[data-studio-open]');
          const overflowNodes=[...document.querySelectorAll('main *,.site-head *')].filter(n=>{if(!visible(n)||scrollParent(n))return false;const r=n.getBoundingClientRect();return r.right>innerWidth+1||r.left< -1;}).slice(0,15).map(n=>({...describe(n),right:Math.round(n.getBoundingClientRect().right),width:Math.round(n.getBoundingClientRect().width)}));
          const common=document.body.hasAttribute('data-page-path');
          const resources=performance.getEntriesByType('resource');
          const m=window.__detail;
          return {common,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),overflowNodes,clipped,smallTargets,unnamed,duplicates,imageAlt,brokenImages,lowContrast,
            h1:document.querySelectorAll('main h1').length,hasSkip:!!document.querySelector('.skip-link[href="#main-content"]')&&main?.id==='main-content'&&main.tabIndex===-1,
            primaryBottom:open?.getBoundingClientRect().bottom??null,controls:controls.length,
            lcp:m.lcp,layoutShiftSum:m.layoutShiftSum,observedCLS:m.maxSessionCLS,tbt:m.tbt,shiftSources:m.shiftSources,
            resourceBytes:resources.reduce((sum,e)=>sum+e.transferSize,0),requests:resources.length,earlyStudioDownloads:resources.filter(e=>new URL(e.name).pathname.startsWith('/studio-runtime/')).length};
        });
        const file=(path.split('/').filter(Boolean).join('_')||'home')+'.jpg';
        await page.screenshot({path:resolve(folder,file),type:'jpeg',quality:75,animations:'disabled'});
        const strict=!live||!!expected;
        if(data.overflow>1)issue('document-overflow',{pixels:data.overflow,nodes:data.overflowNodes});
        if(data.clipped.length)finding('controls-outside-viewport',data.clipped);
        if(data.smallTargets.length)finding('small-interactive-targets',data.smallTargets);
        if(data.unnamed.length)finding('potential-unnamed-controls',data.unnamed);
        if(data.duplicates.length)finding('duplicate-id',data.duplicates);
        if(data.imageAlt.length)finding('missing-image-alt',data.imageAlt);
        if(data.lowContrast.length)finding('potential-low-text-contrast',data.lowContrast);
        if(data.brokenImages.length)issue('broken-image',data.brokenImages);
        if(data.common&&data.h1!==1)finding('main-h1-count',data.h1);
        if(data.earlyStudioDownloads)issue('premature-editor-download',data.earlyStudioDownloads);
        if(runtime.length)issue('runtime-error',runtime);
        if(http.length)issue('http-error',http);
        if(external.length)issue('external-request',[...new Set(external)]);
        if(failed.length)finding('request-failed',failed);
        if(data.lcp===null)finding('no-observed-lcp',null);
        if(data.lcp>2500||loadMs>3000||data.observedCLS>.1||data.tbt>300)finding('lab-performance-budget',{loadMs,lcp:data.lcp,observedCLS:data.observedCLS,tbt:data.tbt});
        if(data.common){
          if(!data.hasSkip)(strict?issue:finding)('missing-keyboard-skip-link',null);
          else {
            await page.keyboard.press('Tab');
            const first=await page.evaluate(()=>document.activeElement?.classList.contains('skip-link'));
            if(!first)issue('skip-not-first-keyboard-target',null);
            else {await page.keyboard.press('Enter');if(await page.evaluate(()=>document.activeElement?.id)!=='main-content')issue('skip-focus-not-main',null);}
          }
          if(width<=768){
            const toggle=page.locator('.nav-toggle'),menu=page.locator('#site-navigation');
            if(await toggle.isVisible()){
              await toggle.click();
              if(!await menu.isVisible()||await toggle.getAttribute('aria-expanded')!=='true')issue('mobile-menu-open',null);
              await page.keyboard.press('Escape');
              if(await menu.isVisible()||await toggle.getAttribute('aria-expanded')!=='false'||!await toggle.evaluate(n=>document.activeElement===n))issue('mobile-menu-close-focus',null);
            }
          }
        }
        if(data.primaryBottom!==null&&data.primaryBottom>height)(strict?issue:finding)('studio-primary-below-fold',Math.round(data.primaryBottom));
        results.push({width,height,path,file,loadMs,...data});
      }catch(e){issue('page-audit',String(e.message||e));}
      finally{await page.close();}
    }
    await context.close();
    console.log('Detail audit '+width+'px: '+results.filter(r=>r.width===width).length+'/'+routes.length+' captures; '+issues.filter(r=>r.width===width).length+' errors; '+findings.filter(r=>r.width===width).length+' review findings.');
  }
  if(live)assert.equal(await getRevision(),revision,'Production changed during inspection');
  assert.equal(results.length,routes.length*widths.length,'Incomplete screenshot coverage');
}catch(e){issues.push({kind:'inventory-or-revision',detail:String(e.message||e)});}
finally{
  await browser.close();if(server)await new Promise(ok=>server.close(ok));
  await writeFile(resolve(out,'report.json'),JSON.stringify({revision,live,widths,results,issues,findings,retries,limitations:'Chromium viewport captures of every initial page; DOM checks cover entire document. Not a complete WCAG audit, visual review, field Core Web Vitals or hardware GPU verification. LCP/CLS/TBT observed in short lab window; findings require triage.'},null,2));
}
console.log('Detail audit: '+results.length+' captures; '+issues.length+' errors; '+findings.length+' review findings; '+retries.length+' transient HTTP retries.');
if(issues.length)process.exitCode=1;
