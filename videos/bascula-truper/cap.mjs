import {createRequire} from 'module';const require=createRequire('/home/claude/.npm-global/lib/node_modules/x.js');const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true});
await p.goto('https://construmartmx.com',{waitUntil:'networkidle'});
async function buscar(t,n){const q=p.locator('#q');await q.click();await q.fill('');await q.type(t,{delay:50});await p.waitForTimeout(500);await q.press('Enter');await p.waitForTimeout(1800);await p.screenshot({path:`pantallas/${n}-encontrado.png`})}
async function agregar(id,n){const card=p.locator(`[data-id="${id}"]`).first();await card.scrollIntoViewIfNeeded();
 const sel=card.locator('select');if(await sel.count()){await sel.first().selectOption({index:2}).catch(()=>sel.first().selectOption({index:1}))}
 await p.waitForTimeout(300);const btn=card.locator('button.addbtn');const r=await btn.boundingBox();await p.evaluate(()=>window.scrollBy(0,-120));await p.waitForTimeout(300);
 await p.screenshot({path:`pantallas/${n}-antes.png`});const rb=await btn.boundingBox();await btn.click();await p.waitForTimeout(900);await p.screenshot({path:`pantallas/${n}-agregado.png`});return rb}
await buscar('bascula','b1');const r1=await agregar('pmyarzb8h','b1');
await p.evaluate(()=>window.scrollTo(0,0));await buscar('overol','o1');const r2=await agregar('pmvu02etq','o1');
console.log(JSON.stringify({b1:r1,o1:r2}));
await p.locator('a.cart').first().click();await p.waitForTimeout(1500);await p.screenshot({path:'pantallas/lista.png'});
await b.close();
