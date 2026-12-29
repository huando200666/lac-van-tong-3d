import {mountain} from './son-ha.mjs';
// Run in a new browser profile. Arguments are a served URL and an optional Chromium executable.
import {chromium} from 'playwright-core';
import {journey} from './frontier.mjs';
import {checkSkills} from './skills.mjs';
const [url='http://127.0.0.1:8000/',executablePath]=process.argv.slice(2);
const b=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
async function run(fn){
 const page=await b.newPage({viewport:{width:1024,height:600}});
 try{return await fn(page,url)}finally{await page.close()}
}
async function frozen(p){
 await p.addInitScript(()=>{
   localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
   const raf=requestAnimationFrame;
   window.requestAnimationFrame=fn=>fn.name==='render'?0:raf.call(window,fn)
 });
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero,null,{timeout:75000});
 await p.evaluate(async()=>{await Frontier.ready();if(typeof SkyVault!=="undefined")await SkyVault.settled()})
}
async function timing(p){
 await frozen(p);
await p.setViewportSize({width:640,height:360});
p.setDefaultTimeout(150000);
console.log(await p.evaluate(async()=>{
 const buf=new Uint8Array(4),ext=gl.getExtension('WEBGL_debug_renderer_info');
 const profile={device:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',runs:[]};
 for(let i of (typeof Frontier==='undefined'?['Vân Đài']:['Vân Đài','Mộ Lan','Đại Tấn','Thiên Vân'])){
   goto(2);playing=false;clock=90;
   if(i!=='Vân Đài')await Frontier.ready();if(i!=='Vân Đài')Frontier.preview({'Mộ Lan':2,'Đại Tấn':7,'Thiên Vân':8}[i]);
   const draw=()=>{clock+=.025;moveHero(.025,new Set(),clock);render(performance.now());gl.readPixels(4,4,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)};
   draw();draw();draw();
   const ts=[];for(let k=0;k<9;k++){let t=performance.now();draw();ts.push(+(performance.now()-t).toFixed(1))}
   if(i!=='Vân Đài'&&!EastView.stats.active)throw Error('Missing tiles '+i);profile.runs.push([i,canvas.width,canvas.height,quality,ts,triangles,gl.getError()])
 }
 return JSON.stringify(profile)
}));
}
async function tour(p){
 await frozen(p);
await p.setViewportSize({width:420,height:260});
console.log(await p.evaluate(async()=>{
 await Frontier.ready();playing=false;clock=85;
 const buf=new Uint8Array(4),peak=[],opts=$('#east-weather');
 for(let i=0;i<24;i++){
   const q=Math.floor(i/6);
   if(i%6===0){selectQuality(q);$('#east-resolution').value='0.6';$('#east-resolution').dispatchEvent(new Event('change'))}
   const scene=[2,7,8,6,10,3][i%6];
   Frontier.preview(scene);
   if(i%6===5){hero.p=[3103,4960,112];hero.viewZ=112}
   opts.value=String(i%7);opts.dispatchEvent(new Event('change'));
   moveHero(.03,new Set(),clock+=.28);render(performance.now());
   gl.readPixels(4,4,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);let err=gl.getError();
   if(err)throw Error('WebGL '+err);
   peak.push([q,scene,EastView.stats.active,EastView.stats.spare,EastView.stats.assets,triangles])
 }
 return JSON.stringify(peak)
}));
}
try{
 console.log('skills',await run(checkSkills));
 console.log('route',await run(journey));
 await run(timing);
 await run(tour);console.log('Sơn Hà',JSON.stringify(await run(mountain)))
}finally{await b.close()}
