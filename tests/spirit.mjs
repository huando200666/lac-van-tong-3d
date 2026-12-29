// Clean Chromium profiles, no mutation of real player saves. Start with
// node tests/spirit.mjs http://localhost:8000/ /path/to/chromium
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
try{
 const p=await browser.newPage({viewport:{width:960,height:596}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.addInitScript(()=>{
   const raf=requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='render'?0:raf(f);
   localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
   window.stepTest=(n,keys=[])=>{for(let i=0;i<n;i++)moveHero(.025,new Set(keys),clock+=.025)};
   window.goToSite=i=>{
      const s=SpiritLand.sites[i],floor=surface(s.x,s.y-3,s.z+4);
      const z=floor+.021;
      Object.assign(hero,{p:[s.x,s.y-3,z],origin:[s.x,s.y-3,z],viewZ:z,floor,tilt:.1,yaw:0,flying:false,air:0,wings:false});
      stepTest(30)
   }
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k);
 const check=async(f,label)=>assert(await run(f),label||String(f));
 async function boot(query=''){
   await p.goto(url+query,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:95000});
   await run(()=>{$('#load').hidden=true})
 }
 await boot('?linhgioi=1');
 await check(()=>Spirit.open&&!Spirit.active&&!Spirit.unlocked());
 await key('Escape');await check(()=>!Spirit.open);
 await run(async()=>{
    dao.stage=5;dao.xp=1199;dao.learned=[2,4,77];savePath();
    if(await Spirit.enter())throw Error('Gate opened too soon');
    await Frontier.ready();
 });
 await key('k');await run(()=>stepTest(24));
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 await check(()=>dao.stage===5&&dao.xp===1200&&Spirit.data.inside&&Spirit.folk.length===140);
 await check(()=>new Set(Spirit.folk.map(m=>m.name)).size===140&&[4,5,6,7].every(k=>Spirit.folk.some(m=>m.rank===k)));
 await check(()=>!offshore&&hero.p[1]===-282&&Spirit.nearby.length&&Spirit.data.attuned.length===1);
 await check(()=>!axisBlocked(-1000,-1000,90,true)&&axisBlocked(1290,-20,70,true));
 console.log('Locked save, automatic crossing, high-rank roster, independent boundaries passed');
 await key('l');await check(()=>Spirit.data.step===1);
 await run(()=>stepTest(1260,['KeyW','ShiftLeft']));
 console.log('Stairs',await run(()=>[hero.p,hero.flying]));
 await check(()=>hero.p[1]>30&&hero.p[2]>82&&!hero.flying);
 await key('F4');await check(()=>Spirit.open&&$('#spBook .spList').childElementCount===14);
 await p.click('#spBook .spList [data-site="0"]');await p.click('#spWarp');
 await check(()=>hero.p[1]===-282&&!Spirit.open);
 await key('m');await p.click('#spBook .spList [data-site="11"]');await check(()=>$('#spWarp').disabled);
 await p.click('#spBook [data-sp="guide"]');await key('o');await check(()=>Spirit.target.id===11&&hero.yaw<0);
 await key('x');await run(()=>stepTest(26,['KeyE','KeyD']));await key('z');
 await check(()=>hero.flying&&hero.wings&&hero.blink>=0);
 await run(()=>stepTest(45));await key('8');await check(()=>!!Races.activeSkill);
 console.log('Chart, unlocked waypoints, flight, teleport and race skill passed');
 for(const [index,n] of [[2,2],[1,3],[6,4]]){
    await run(i=>goToSite(i),index);await key('l');
    assert.equal(await run(()=>Spirit.data.step),n)
 }
 await run(()=>goToSite(7));
 await check(()=>Gameplay.enemies.some(m=>m.spotId==='linh-lang'&&m.isBoss));
 await check(()=>Gameplay.enemies.every(m=>!m.veinId));
 await key('r');await run(()=>stepTest(487));
 for(let i=0;i<30&&await run(()=>Spirit.data.step===4);i++){
   await key('j');await run(()=>stepTest(25))
 }
 console.log('Hunt',await run(()=>[Spirit.data.step,Gameplay.enemies.map(e=>[e.name,e.hp,e.p]),hero.p]));
 await check(()=>Spirit.data.slain&&Spirit.data.step===5);
 for(const id of [5,11]){
   await run(i=>goToSite(i),id);await key('l')
 }
 await check(()=>Spirit.data.step===7&&Spirit.rate(hero)>=22);
 for(let i=0;i<14;i++)await run(i=>{
   goToSite(i);const [x,y,z]=hero.p;
   if(barrier(x,y,z+.06,z+1.7)||!Spirit.data.attuned.includes(i))throw Error('Blocked '+i+' '+hero.p.join(','));
   const cam=heroCamera(1.6,.31),eye=cam.eye;
   forward=unit(add(cam.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
   const {guard}=pose(hero,clock,eye,right,up,.44,1);
   for(const [name,v] of Object.entries(guard))if(!shapes[name.split('_')[1]]||!v.every(Number.isFinite))throw Error('VFX '+name)
 },i);
 await run(()=>{playing=false;render(performance.now());playing=true;savePath()});
 await check(()=>gl.getError()===0&&Spirit.data.attuned.length===14);
 await boot();await check(()=>Spirit.active&&Spirit.data.shrine===13&&Spirit.data.step===7&&dao.learned.join()==='2,4,77');
 await key('k');await check(()=>Heaven.trial&&Heaven.trial.i===6);
 await run(()=>{
   let n=0;while(Heaven.trial&&n++<1400){stepTest(1);if(Heaven.trial?.aim&&!Heaven.trial.guarded)practice()}
   stepTest(480)
 });
 await check(()=>!Heaven.trial&&!Heaven.bloom&&dao.stage===6);
 await p.setViewportSize({width:390,height:844});await key('F3');await check(()=>Spirit.open&&$('#spBook').scrollWidth<391);
 await p.click('#spBook [data-sp="leave"]');
 await check(()=>!Spirit.active&&!Spirit.data.inside);
 await boot();await check(()=>!Spirit.active&&Spirit.unlocked()&&Spirit.data.step===7);
 await key('F3');await p.click('.daoTabs button:nth-child(4)');await p.click('#spBook [data-sp="enter"]');
 await p.waitForFunction(()=>Spirit.active);
 await check(()=>dao.stage===6&&Spirit.active&&Spirit.data.attuned.length===14);
 assert.deepEqual(errors,[]);
 console.log('All seven objectives, 14 sites, combat, persistence, tribulation, phone and return passed')
}finally{await browser.close()}
