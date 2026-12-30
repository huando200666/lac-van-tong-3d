// In-browser test with accelerated world ticks. Additional progression, currency
// and stationary targets are injected only in this new Playwright profile.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const b=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const p=await b.newPage({viewport:{width:1090,height:742}}),errors=[];
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.addInitScript(()=>{
    localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='render'?0:raf(f);
    window.steps=(n,...k)=>{const keys=new Set(k);for(let j=0;j<n;j++)moveHero(.025,keys,clock+=.025)};
    window.snapshot=()=>{
      const old=playing;playing=false;render(performance.now());playing=old;
      if(gl.getError())throw Error('WebGL draw');
    };
    window.inspectDraw=()=>{
       const cam=heroCamera(1.6,.27),eye=cam.eye;
       forward=unit(add(cam.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
       const {list,guard}=pose(hero,clock,eye,right,up,.44,1);
       for(const [key,v] of [...Object.entries(guard),...Object.entries(list)]){
          if(!shapes[key.split('_')[1]]||!v.every(Number.isFinite))throw Error('Invalid mesh '+key+' '+Travel.data.ride)
       }
       return Object.keys(guard).concat(Object.keys(list))
    }
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-trip="'+a+'"]',{timeout:6500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 await boot();
 await p.click('[data-f=start]');
 await run(async()=>{
   await Frontier.ready();await SkyVault.settled();
   Object.assign(Fate.data,{step:3,tier:23});
   dao.stage=3;steps(60);
   window.measureWorld=()=>{
     const report={enrolled:Society.count,near:Society.active.size};
     const bench=(n,run)=>{
       let samples=[];
       for(let j=0;j<37;j++){
         const start=performance.now();for(let i=0;i<n;i++)run();
         if(j>5)samples.push((performance.now()-start)/n)
       }
       samples.sort((a,b)=>a-b);
       return [samples[15],samples[29]].map(x=>+x.toFixed(4))
     };
     // The simulation runs on a 60 Hz clock. Only the calendar sweep is
     // accelerated. Frame submission is distinct from physical GPU display.
     const dt=1/60,keys=new Set();
     report.idle=bench(3000,()=>Society.tick(hero,dt));
     report.step=bench(40,()=>moveHero(dt,keys,clock+=dt));
     const cam=heroCamera(1.6,.29),eye=cam.eye;
     forward=unit(add(cam.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
     report.pose=bench(5,()=>pose(hero,clock,eye,right,up,.44,1));
     Fate.data.age++;steps(34);
     report.behind=Orders.folk.filter(m=>m.life.r.at<60*(Fate.data.age-16)).length;
     report.queue=Society.work??null;
     snapshot();return report
   }
 });
 const a=await run(()=>measureWorld());console.log('Thanh Khê',JSON.stringify(a));
 await run(()=>{dao.stage=5;dao.xp=1200;steps(1)});
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 const v=await run(()=>{steps(42);return measureWorld()});console.log('Phi Linh Đài',JSON.stringify(v));
 assert.equal(a.enrolled,298);assert.equal(v.enrolled,438);
 for(const s of [a,v]){assert(s.near<30);assert.equal(s.behind,0);assert((s.queue??0)===0)}
 assert.deepEqual(errors,[])
}finally{await b.close()}
