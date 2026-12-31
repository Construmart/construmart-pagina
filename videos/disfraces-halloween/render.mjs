import {createRequire} from 'module';import {spawn} from 'child_process';const require=createRequire('/home/claude/.npm-global/lib/node_modules/x.js');const {chromium}=require('playwright');
const [,,out,T0,T1]=process.argv;const b=await chromium.launch({args:['--allow-file-access-from-files','--disable-web-security']});const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file:///home/claude/construmart-pagina/videos/disfraces-halloween/v.html');
await p.evaluate(async()=>{await document.fonts.load('900 80px I');await document.fonts.load('800 54px I')});await p.waitForTimeout(1200);
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','30',out]);
const N=Math.round((T1-T0)*30);for(let i=0;i<N;i++){const d=await p.evaluate(t=>{R(t);return document.getElementById('c').toDataURL('image/jpeg',.92)},+T0+i/30);const buf=Buffer.from(d.split(',')[1],'base64');if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();
