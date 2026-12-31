import {createRequire} from 'module';const require=createRequire('/home/claude/.npm-global/lib/node_modules/x.js');const {chromium}=require('playwright');
const b=await chromium.launch({args:['--allow-file-access-from-files']});
for(const h of [1350,1920]){const p=await b.newPage({viewport:{width:1080,height:h}});p.on('pageerror',e=>console.log(e.message));await p.goto(`file://${process.cwd()}/feliz-ano-logo.html?h=${h}`);await p.waitForFunction(()=>document.title==='listo');await p.screenshot({path:`logo-feliz-ano-${h===1350?'publicacion':'historia'}.png`})}
await b.close();
