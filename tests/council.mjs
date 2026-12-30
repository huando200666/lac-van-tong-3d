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
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-shop="'+a+'"]',{timeout:6500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 const cave=async()=>run(async()=>{
    await Frontier.ready();await SkyVault.settled();
    const c=Dwelling.spot()||Dwelling.closest();
    offshore=false;hero.p=[c.x,c.y,c.z+.03];hero.viewZ=c.z;hero.flying=true;hero.air=1;
    Gameplay.healHero(1,1000);steps(16)
 });
 await boot();await p.click('[data-f=start]');
 await run(()=>{
   Object.assign(Fate.data,{step:3,tier:23,exam:'Nội môn',merit:14});
   dao.stage=1;Object.assign(market.player,{money:390,bag:[40,25,10,0]});steps(12)
 });
 await cave();
 await key('[');await btn('tab4');await btn('claim');await btn('upgrade');await btn('found');
 await btn('tab6');await btn('tower');await check(()=>!Council.data.tower);
 await btn('pledge');await check(()=>Council.data.ally===-1);await key('Escape');
 await run(()=>{
   goto(24);steps(30);
   const m=Array.from(Society.active).find(m=>m.village&&m.rank===1);
   Society.meet(m);m.life.r.trust=30;
   if(!Dwelling.handle('invite').startsWith('Đã thu'))throw Error('Recruit');
   const h=Dwelling.data;
   if(!h.members[0])throw Error('No member')
 });
 await cave();await key('[');await btn('tab4');await btn('member0');
 for(const id of [0,0,0,0,0,1,1,2])await btn('store'+id);
 await btn('plant');
 const rate=await run(()=>Workshop.bonus());
 await btn('tab6');await btn('tower');await btn('vein');await btn('prev');await btn('next');await btn('chief0');await btn('send0');
 await check(()=>Council.data.job?.g===18&&Dwelling.data.members[0].elder&&Council.data.tower===1);
 assert(Math.abs((await run(()=>Workshop.bonus()))/rate-1.08)<1e-6);
 await btn('tab4');await btn('member0');await check(()=>Dwelling.data.members[0].elder);await key('Escape');
 await run(()=>{
    const ids=[];Council.draw([0,0,0],1,id=>ids.push(id),()=>{},()=>{});
    if(!ids.includes('daotower')||!ids.includes('shard'))throw Error('Missing building');
    inspectDraw();snapshot();Dwelling.tick(8);savePath()
 });
 await boot();await cave();await check(()=>Council.data.job.left>20&&Council.data.job.left<25&&Council.data.vein===1);
 console.log('Delivery',await run(()=>{
   const m=Society.find(Dwelling.data.members[0].id),exp=m.life.r.xp;
   if(!Council.duty(m))throw Error('Missing duty');
   const before=Almanac.data.power[18];Dwelling.tick(25);
   if(Council.data.job||m.life.r.xp<exp+15||Almanac.data.power[18]!==before+1||Council.data.relation[18]!==2)throw Error(Council.data.report);
   return [Council.data.report,Almanac.data.news[0]]
 }));
 await key('[');await btn('tab6');await btn('send1');await key('Escape');
 await run(()=>Dwelling.tick(49));
 await check(()=>Council.data.relation[18]===3&&Dwelling.data.storage[2]===3&&Dwelling.data.crop===5);
 await key('[');await btn('tab6');await btn('pledge');await check(()=>Council.data.ally===18);
 await key('Escape');await boot();await cave();
 console.log('Treaty + league event',await run(()=>{
    const h=Dwelling.data,d=Council.data,f=Fate.data;
    if(d.ally!==18)throw Error('Alliance lost');
    const mark=h.honor,merit=f.merit;
    Council.event(18,2,true);
    if(h.honor!==mark+3||f.merit!==merit+2||d.relation[18]!==4)throw Error('Aid failed');
    const stock=Exchange.data.stock[0];stock[0]=8;
    const was=h.storage[0];Council.handle('send2');Dwelling.tick(56);
    if(stock[0]!==5||h.storage[0]<was+3||d.ally!==-1||d.relation[18]!==2)throw Error('Extraction failed '+d.report);
    return [h.honor,d.report]
 }));
 console.log('Blocked job',await run(()=>{
    const h=Dwelling.data,d=Council.data;
    Council.handle('send0');const o=Society.find(h.members[0].id);
    if(!d.job)throw Error('Job did not start');
    o.life.r.hp=10;Dwelling.tick(33);
    if(d.job||!d.report.includes('thất bại')||d.relation[18]!==2)throw Error('Duplicate reward or hidden failure');
    return d.report
 }));
 await p.setViewportSize({width:390,height:810});await key('[');await btn('tab6');
 await check(()=>$('#fBook').scrollWidth<=$('#fBook').clientWidth+2);
 await key('Escape');await boot('');await check(()=>!Fate.mode&&!Council.data.job&&!Dwelling.data.sect);
 assert.deepEqual(errors,[]);console.log('Construction, save, delivery, escort, ore, ally, failure, phone and legacy passed')
}finally{await b.close()}
