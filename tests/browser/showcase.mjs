import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
const root=process.argv[2],out=path.join(root,'artifacts/browser/showcase');
await mkdir(out,{recursive:true});
const server=spawn(process.execPath,[path.join(root,'node_modules/vite/bin/vite.js'),'preview','--host','127.0.0.1','--port','4174','--strictPort'],{cwd:root,stdio:'inherit'});
const browser=await chromium.launch({headless:true});
const report=[];
try{
 for(let i=0;i<45;i++){try{if((await fetch('http://127.0.0.1:4174/showcase.html')).ok)break;}catch{/* preview not ready */} await new Promise(r=>setTimeout(r,400));}
 for(const width of [320,390,768,1024,1280,1440,1920]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  const resp=await page.goto('http://127.0.0.1:4174/showcase.html',{waitUntil:'networkidle'});
  assert.ok(resp?.ok());
  await page.getByRole('heading',{name:'Seu espaço de criação digital.'}).waitFor();
  const state=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,width:window.innerWidth,kpiLabels:[...document.querySelectorAll('.stats section small:first-child')].map(n=>n.textContent),examples:document.querySelectorAll('.project').length}));
  assert.ok(state.scrollWidth<=width+2,'Horizontal overflow at '+width+'px: '+state.scrollWidth);
  assert.equal(state.examples,3);
  assert.ok(!documentTextIncludes(state.kpiLabels,'Leads fictícios'));
  assert.equal(errors.length,0,'JavaScript errors at '+width+': '+errors.join('; '));
  await page.screenshot({path:path.join(out,'dashboard-'+width+'.png'),fullPage:true,animations:'disabled'});
  if(width===390||width===1440){
   await page.getByRole('button',{name:/Design Studio/}).click();
   await page.getByRole('link',{name:'Abrir editor funcional'}).waitFor();
   await page.getByRole('button',{name:/Leads & Conversion/}).click();
   await page.getByText('Gerador de UTMs').waitFor();
   const link=await page.locator('output').textContent();
   assert.ok(link?.includes('utm_campaign=lancamento'));
   await page.screenshot({path:path.join(out,'utm-'+width+'.png'),fullPage:true,animations:'disabled'});
  }
  report.push({width,status:'passed',...state});console.log('PASS showcase',width);
  await page.close();
 }
}finally{await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await browser.close();server.kill();}
function documentTextIncludes(xs,needle){return xs.some(x=>x?.includes(needle))}
