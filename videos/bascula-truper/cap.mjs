import {createRequire} from 'module';const require=createRequire('/home/claude/.npm-global/lib/node_modules/x.js');const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true});
await p.goto('https://construmartmx.com',{waitUntil:'networkidle'});
async function buscar(t){const q=p.locator('#q');await q.click();await q.fill('');await q.type(t,{delay:50});await p.waitForTimeout(500);await q.press('Enter');await p.waitForTimeout(1800)}
async function agregar(id,n){const card=p.locator(`[data-id="${id}"]`).first();await card.scrollIntoViewIfNeeded();
 const sel=card.locator('select');if(await sel.count()){await sel.first().selectOption({index:2}).catch(()=>sel.first().selectOption({index:1}))}
 await p.waitForTimeout(300);await p.evaluate(()=>window.scrollBy(0,-120));await p.waitForTimeout(400);
 await p.screenshot({path:`pantallas/${n}-antes.png`});const btn=card.locator('button.addbtn');const rb=await btn.boundingBox();await btn.click();await p.waitForTimeout(900);await p.screenshot({path:`pantallas/${n}-agregado.png`});return [Math.round(rb.x+rb.width/2),Math.round(rb.y+rb.height/2)]}
const out={};await buscar('bascula');out.b0=await agregar('pmyarwxeq','b0');out.b1=await agregar('pmyarzb8h','b1');
await p.evaluate(()=>window.scrollTo(0,0));await buscar('impermeable ligero');out.i1=await agregar('pmvtzzn2x','i1');await p.evaluate(()=>window.scrollTo(0,0));await buscar('respirador cartuchos');out.r1=await agregar('pmvr9rlt8','r1');
console.log(JSON.stringify(out));await b.close();
