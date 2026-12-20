import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';
import { studioApps } from '../src/studio-config.mjs';

const root=resolve('dist'), out=resolve('ui-review');
await mkdir(out,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  try {
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const file=resolve(root,'.'+path+(path.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep)||!(await stat(file)).isFile())throw Error('Invalid path');
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
    createReadStream(file).pipe(res);
  }catch{res.writeHead(404).end();}
});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
const origin='http://127.0.0.1:'+server.address().port;
const routes=['/','/tools/salary-calculator/','/tools/background-removal/','/studio/','/news/','/play/','/sitemap/',...studioApps.map(app=>'/'+app.path)];
const browser=await chromium.launch();
const results=[], issues=[];
try {
  for(const width of [320,390,768,1440]){
    const page=await browser.newPage({viewport:{width,height:900},deviceScaleFactor:1});
    for(const path of routes){
      try{
        const response=await page.goto(origin+path,{waitUntil:'load'});
        assert.ok(response?.ok(),'HTTP '+response?.status());
        await page.evaluate(()=>document.fonts.ready);
        const result=await page.evaluate(()=>{
          const header=[...document.querySelectorAll('.site-head :is(a,button)')].filter(n=>n.getBoundingClientRect().height>0);
          const links=[...document.querySelectorAll('.studio-window-link')];
          const clipped=[...header,...links].filter(n=>{const r=n.getBoundingClientRect();return r.left<-.5||r.right>innerWidth+.5||r.height<43.75||n.scrollWidth>n.clientWidth+1;}).map(n=>n.textContent.trim());
          const collisions=[];
          for(const nodes of [header,links])for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i].getBoundingClientRect(),b=nodes[j].getBoundingClientRect();if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)collisions.push(nodes[i].textContent.trim()+' / '+nodes[j].textContent.trim());}
          return {overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),clipped,collisions,playHeader:header.some(n=>n.matches('a')&&new URL(n.href).pathname.startsWith('/play/')),windowLinks:links.length,earlyEditor:!!document.querySelector('[data-studio-frame][src]')};
        });
        const name=String(width)+'-'+(path.split('/').filter(Boolean).join('_')||'home');
        await page.screenshot({path:resolve(out,name+'.png'),fullPage:true,animations:'disabled'});
        results.push({width,path,...result});
        if(result.overflow>1||result.clipped.length||result.collisions.length||result.playHeader||result.earlyEditor)issues.push({width,path,...result});
      }catch(error){issues.push({width,path,error:String(error.message||error)});}
    }
    await page.close();
  }
}finally{
  await browser.close();
  await new Promise(ok=>server.close(ok));
  await writeFile(resolve(out,'report.json'),JSON.stringify({revision:process.env.GITHUB_SHA??null,results,issues},null,2));
}
console.log('UI review: '+results.length+' screenshots; '+issues.length+' issues.');
assert.equal(issues.length,0,JSON.stringify(issues));
