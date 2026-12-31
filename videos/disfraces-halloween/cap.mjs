import {createRequire} from 'module';const require=createRequire('/home/claude/.npm-global/lib/node_modules/x.js');const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true});
await p.goto('https://construmartmx.com',{waitUntil:'networkidle'});
async function buscar(t){await p.evaluate(()=>window.scrollTo(0,0));const q=p.locator('#q');await q.click();await q.fill('');await q.type(t,{delay:40});await p.waitForTimeout(400);await q.press('Enter');await p.waitForTimeout(1800)}
async function agregar(id,n){const card=p.locator(`[data-id="${id}"]`).first();await card.scrollIntoViewIfNeeded();
 const sel=card.locator('select');if(await sel.count()){await sel.first().selectOption({index:1}).catch(()=>{})}
 await p.waitForTimeout(300);await p.evaluate(()=>window.scrollBy(0,-160));await p.waitForTimeout(400);
 await p.screenshot({path:`pantallas/${n}-antes.png`});const btn=card.locator('button.addbtn');const rb=await btn.boundingBox();await btn.click();await p.waitForTimeout(900);await p.screenshot({path:`pantallas/${n}-agregado.png`});return [Math.round(rb.x+rb.width/2),Math.round(rb.y+rb.height/2)]}
const L=[['overol desechable','pmvu02etq','ov'],['respirador cartuchos','pmvr9rlt8','re'],['lentes seguridad','pmvra2vge','le'],['guantes nitrilo','pmvrbu2iq','gu'],['overol desechable','pmvu05b4l','ov2'],['aerosol','pmvld7hr1','ae'],['aerosol neon','pmvle70fm','ne'],['bota seguridad','pmvu0r8pf','bo']];
const out={};for(const [q,id,n] of L){try{await buscar(q);out[n]=await agregar(id,n)}catch(e){out[n]='ERR '+e.message.slice(0,80)}}
console.log(JSON.stringify(out));await b.close();
