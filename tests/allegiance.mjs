// Chromium, accelerated simulation in an isolated campaign profile.
// Hostile mobs and NPC ages are seeded to make the two outcomes reproducible.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const b=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const p=await b.newPage({viewport:{width:960,height:640}}),errors=[];
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.addInitScript(()=>{
    localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='render'?0:raf(f);
    window.steps=(n,...k)=>{const keys=new Set(k);for(let j=0;j<n;j++)moveHero(.025,keys,clock+=.025)};
    window.chase=m=>{
      const [x,y,z]=m.life.p;hero.p=[x,y-1.3,z];hero.yaw=0;hero.viewZ=z;hero.floor=z-.021;steps(2)
    };
    window.frameTest=()=>{const old=playing;playing=false;render(performance.now());playing=old;return gl.getError()}
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-social="'+a+'"]',{timeout:4500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async ()=>{
   await p.goto(url+'?phamnhan=1',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true;window.novice=Orders.folk.find(m=>m.village)})
 };
 const f=cmd=>p.click('[data-f="'+cmd+'"]',{timeout:6000});
 await boot();await f('start');
 await run(async()=>{
   await Frontier.ready();await SkyVault.settled();
   Object.assign(Fate.data,{step:3,tier:4,body:35,calm:28,breaths:0});steps(54)
 });
 await key('F6');await check(()=>$('#fBook').textContent.includes('Khảo hạch · 2 / 3'));
 await key('Escape');await run(()=>chase(novice));await key('l');await key('F7');await btn('spar');
 for(let i=0;i<3;i++){await key('j');await run(()=>steps(35))}
 await check(()=>Fate.data.peer&&Fate.data.breaths===0);
 await key('F6');await check(()=>$('#fBook').textContent.includes('Khảo hạch · 3 / 3'));await f('study1');
 await check(()=>Fate.data.exam==='Nội môn');
 await run(()=>{Fate.data.tier=15;Fate.data.merit=0;steps(3)});
 await key('F6');await f('tie18');await check(()=>Fate.data.allegiance===18);
 await key('F6');await f('tie-1');await check(()=>Fate.data.allegiance===18);
 await key(']');await p.click('[data-event=go1]');
 await run(()=>{const m=Society.find(Almanac.data.list[0].who);hero.p=[m.x,m.y,m.z];hero.viewZ=m.z;steps(10)});
 for(let j=0;j<3;j++){await key('j');await run(()=>steps(30))}
 await key(']');await p.click('[data-event=aid1]');await key('Escape');
 await check(()=>Fate.data.merit===6);
 await run(()=>{goto(2);steps(25)});
 const base=await run(()=>Fate.factor());
 await key('F6');await f('tie-1');await check(()=>Fate.data.allegiance===-1&&Fate.data.merit===3);
 assert(Math.abs((await run(()=>Fate.factor()))/base-1.12)<.0001);
 await boot();await check(()=>Fate.data.allegiance===-1&&Fate.data.peer&&Fate.data.exam==='Nội môn');
 await p.setViewportSize({width:390,height:810});await key('F6');
 await check(()=>$('#fBook').scrollWidth<=$('#fBook').clientWidth+2&&!document.querySelector('[data-f=tie2]'));
 await key('Escape');
 await run(()=>{const m=Orders.groups[2].leader;Society.meet(m);Society.recordLetter(m,'Cứu viện',11)});
 await key('F6');await f('tie2');await check(()=>Fate.data.allegiance===2&&Fate.data.merit===0);
 assert.deepEqual(errors,[]);console.log('Exam rival, merit gate, event reward, solo cultivation, other leader, phone and save passed')
}finally{await b.close()}
