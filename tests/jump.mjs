// Real Space/touch input, fixed simulation steps, isolated saves. Use synthetic
// obstacles for the contact tests, then restore the map before flight.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const b=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const p=await b.newPage({viewport:{width:1120,height:720},hasTouch:true});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.addInitScript(()=>{
   localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='render'?0:raf(f);
   window.framesForTest=(n,dt=.025)=>{
     for(let k=0;k<n;k++)moveHero(dt,moveKeys,clock+=dt);
     hud();
     return {jump:!!hero.jump,p:hero.p.slice(),floor:hero.floor,flying:hero.flying,air:hero.air,
       action:$('#flightName').textContent,land:KiemTu.rig(hero).land,locked:$('#fly').classList.contains('fLocked')}
   };
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k);
 const step=(n,dt)=>run(([n,dt])=>framesForTest(n,dt),[n,dt]);
 async function boot(q){
   await p.goto(url+q,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:95000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true});
 }
 const close=(a,b)=>assert(Math.abs(a-b)<.00001,JSON.stringify([a,b]));
 await boot('?phamnhan=1');
 await p.click('[data-f=start]');
 const start=await step(4);
 assert.equal(start.action,'Nhảy');assert(!start.locked&&!start.flying);
 await key('Space');await p.keyboard.down('e');
 const peak=await step(14);close(peak.p[2]-start.p[2],1.47);
 assert(peak.jump&&!peak.flying&&!peak.air);
 await key('Space');await key('Space');await key('x');await key('z');
 const end=await step(14);await p.keyboard.up('e');
 assert(!end.jump&&!end.flying&&end.land>start.land);
 close(end.p[2],start.p[2]);
 console.log('Thanh Khê, locked flight, apex, no double jump and landing passed',start.p,peak.p);
 await key('Space');await step(1,.12);
 const slow=await step(5,.12);close(slow.p[2],start.p[2]);assert(!slow.jump);
 await p.keyboard.down('w');await p.keyboard.down('Shift');
 await key('Space');const runPeak=await step(14);const sprint=await step(16);
 await p.keyboard.up('w');await p.keyboard.up('Shift');
 assert(runPeak.jump&&runPeak.p[2]>start.p[2]+1.25);
 assert(Math.hypot(sprint.p[0]-start.p[0],sprint.p[1]-start.p[1])>5&&!sprint.jump&&!sprint.flying);
 close(sprint.p[2],sprint.floor+.021);
 console.log('Low frame rate and sprint jump passed',sprint.p);
 await p.setViewportSize({width:390,height:844});
 await run(()=>{goto(24);Fate.data.tier=14;hero.meditating=true;framesForTest(4)});
 await p.tap('#fly',{timeout:5000});
 assert((await step(5)).jump);
 assert(await run(()=>!hero.meditating&&$('#lift').hidden&&$('#fly').getAttribute('aria-label')==='Nhảy (Space)'));
 await step(26);
 console.log('Touch jump at Luyện Khí 13 passed');
 await run(()=>{
    const ground=surface,wall=barrier,base=hero.floor,x0=hero.p[0];
    try{
      let roof=false,ledge=false;
      surface=(x,y,z)=>x>x0+3?null:ledge&&x>x0+1&&z>=base+1?base+1:base;
      barrier=(x,y,low,high)=>roof&&high>base+2.4||ledge&&x>x0+1&&low<base+1;
      roof=true;jumpOrFly();
      for(let i=0;i<32;i++){
        framesForTest(1);
        if(hero.p[2]>base+.56)throw Error('Hit ceiling');
      }
      if(hero.jump||hero.flying)throw Error('Did not land after ceiling');
      roof=false;ledge=true;
      if(slide(1.2,0))throw Error('Cannot walk up a metre');
      jumpOrFly();framesForTest(13);
      if(!slide(1.2,0))throw Error('Failed to clear ledge');
      framesForTest(18);
      if(hero.jump||Math.abs(hero.p[2]-base-1.021)>.001)throw Error('Missed raised ground');
      jumpOrFly();framesForTest(12);
      if(slide(2.1,0)||hero.flying)throw Error('Escaped over cliff');
      framesForTest(20)
    }finally{surface=ground;barrier=wall;goto(24)}
 });
 console.log('Ceiling, raised platform and cliff guard passed');
 await run(()=>{Fate.data.tier=15;framesForTest(5)});
 assert(await run(()=>!$('#lift').hidden&&$('#flightName').textContent==='Cất cánh'));
 await key('Space');const high=await step(24);assert(high.flying&&!high.jump&&high.action==='Hạ cánh');
 await p.tap('#fly',{timeout:5000});assert(!(await step(22)).flying);
 await boot('');await run(()=>goto(24));await step(4);
 await key('Space');const free=await step(24);
 assert(free.flying&&!free.jump&&free.action==='Hạ cánh');
 assert.deepEqual(errors,[]);assert.equal(await run(()=>gl.getError()),0);
 console.log('Trúc Cơ takeoff and landing, free mode and WebGL passed');
}finally{await b.close()}
