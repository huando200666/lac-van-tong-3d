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
 await p.click('[data-f="r2"]');await p.click('[data-f="start"]');await run(()=>steps(4));
 await key('F9');await btn('own');await check(()=>!Travel.data.items[0]);await key('Escape');
 await run(()=>{Object.assign(Fate.data,{tier:2,step:3});market.player.money=900;market.player.bag=[71,56,11,0];steps(24)});
 await key('F6');await btn('open');await btn('tab2');await btn('own');await btn('ride');
 await check(()=>Travel.friend()?.id===16&&Travel.data.ride<0&&Fate.open);
 await btn('train');await btn('train');await btn('feed');await btn('evolve');
 await check(()=>Travel.data.items[16].level===1&&market.player.bag[2]===10);
 await key('Escape');await run(()=>{Fate.data.tier=15;steps(3);snapshot()});
 await key('F9');await btn('tab0');await btn('own');await btn('ride');
 await run(()=>{steps(24);snapshot()});
 await check(()=>hero.flying&&inspectDraw().includes('47_daojian'));
 await key('Space');await run(()=>steps(46));
 await check(()=>!hero.flying);
 await run(()=>{Fate.data.tier=23;dao.stage=16;steps(6)});
 await key('F9');await btn('tab1');await btn('pick10');await btn('preview');await check(()=>$('#fBook canvas').toDataURL().length>1600);await btn('preview');await btn('craft');await btn('upgrade');await btn('ore');await btn('herb');await btn('sell');
 await check(()=>Travel.data.items[10].ore===1);
 await btn('fuel');await btn('ride');await run(()=>{steps(32);snapshot()});
 await check(()=>Travel.protect(hero)<1&&Travel.data.ride===10&&inspectDraw().includes('47_cloudDeck'));
 await run(()=>savePath());await boot();
 await check(()=>Travel.data.items[10].herb===1&&Travel.data.items[10].level===1&&Travel.data.items[10].fuel<60&&Travel.data.ride===10&&Travel.data.items[16].level===1);
 console.log('F9, beginner gate, training, landing, shipyard, hold and reload passed');
 console.log('24 rides',await run(()=>{
   if(Spirit.active)Spirit.leave();goto(24);steps(35);const source=Gameplay.enemies.find(e=>!e.isBoss);
   if(!source)throw Error('Need combat target');
   const {data:d,list,handle}=Travel;
   const a=market.player;a.money=5000;
   const speed=new Set(),attacks=[],gates=[];
   for(const o of list){
      const {id,group,place}=o;
      if(group===2&&!d.items[id]){
         goto(24);handle(o,'own');if(d.items[id])throw Error('Out of reach '+o.name);
         placeHero(place)
      }
      if(!d.items[id])handle(o,'own');
      placeHero(0);hero.wings=false;hero.air=1;hero.flying=true;hero.p=[0,320,75];
      Gameplay.healHero(1,500);if(handle(o,'ride')!=='launch')throw Error('Ride '+id);
      const start=hero.p.slice();steps(20,'KeyW','ShiftLeft');speed.add(Math.round((hero.p[1]-start[1])*10));
      if(group===1&&!inspectDraw().includes('47_cloudDeck'))throw Error('Lost deck during boost');steps(20);const tags=inspectDraw();if(group<2&&!tags.includes(group?'47_cloudDeck':id===6?'47_daoheavy':'47_daojian'))throw Error('No mesh '+id);
      const top=Travel.ceiling(o);hero.p[2]=top-.17;steps(6,'KeyE');
      if(Math.abs(hero.p[2]-top)>.001)throw Error('Altitude '+id+' '+hero.p[2]+' v '+top);
      gates.push(top);
      if(group===1){
        d.items[id].fuel=.01;steps(2);if(d.ride!==-1)throw Error('Empty tank');handle(o,'fuel');
        if(id===15){handle(o,'ride');snapshot();inspectDraw()}
      }
      if(group===2){
         Gameplay.enemies.length=0;d.cool=0;
         const target={...source,sea:false,p:add(hero.p,Y,4),hp:10000,maxHp:10000,stun:5,veinId:null};Gameplay.enemies.push(target);
         steps(11);attacks.push(10000-target.hp);inspectDraw();
         if(target.hp>=10000||d.cool===0)throw Error('Pet cast '+id);
         if(id===23)snapshot()
      }
   }
   if(speed.size<15||new Set(gates).size<10)throw Error('Flat stats');
   return [speed.size,attacks]
 }));
 console.log('Sea crossing',await run(()=>{
    const {data:d,list,handle}=Travel,o=list[10],r=d.items[10];
    Gameplay.enemies.length=0;placeHero(12);handle(o,'cargo');
    if(r.freight!==0)throw Error('Missing waybill '+Travel.dock());
    placeHero(26);handle(o,'cargo');
    if(d.deliveries>0)throw Error('Fast travel exploit');
    placeHero(12);hero.p=[69,149,125];hero.yaw=0;hero.viewZ=125;handle(o,'ride');
    for(let n=0;n<6&&r.fuel<=150;n++)handle(o,'fuel');
    for(let j=0;j<5000&&latitude()<4990;j++)steps(1,'KeyW','ShiftLeft');
    if(!offshore||latitude()<4989||r.miles<3000)throw Error('Flight '+hero.p+' '+r.miles+' '+hero.notice);
    const metres=r.miles;placeHero(26);const before=market.player.money;
    handle(o,'cargo');handle(o,'unload');savePath();
    if(market.player.money!==before+48||r.herb||r.ore||d.deliveries!==1)throw Error('Freight handoff');
    const prev=d.stock.join();
    for(let n=0;n<236;n++){clock+=.91;Travel.tick(hero,.025)}
    if(d.stock.join()===prev)throw Error('No NPC shipments');
    return [Math.floor(metres),d.deliveries,d.stock]
 }));
 await p.setViewportSize({width:390,height:820});await key('F9');await btn('tab2');await btn('pick23');
 await check(()=>$('#fBook').scrollWidth<=$('#fBook').clientWidth+1&&$('#fBook').textContent.includes('Vân long'));
 await key('Escape');await boot('');await run(()=>{steps(8);snapshot()});
 await check(()=>!Fate.mode&&Travel.data.ride===-1&&!Travel.friend());
 assert.deepEqual(errors,[]);console.log('Phone, WebGL and free-roam slot passed')
}finally{await b.close()}
