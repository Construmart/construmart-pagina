import {createRequire} from 'module';const require=createRequire('/home/claude/.npm-global/lib/node_modules/x.js');const {chromium}=require('playwright');
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true});
await p.goto('https://construmartmx.com',{waitUntil:'networkidle'});await p.waitForTimeout(1500);await p.screenshot({path:'pagina.png'});await b.close();
