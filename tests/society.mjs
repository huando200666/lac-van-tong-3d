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
 await boot();await p.click('[data-f=start]');
 await run(()=>{Object.assign(Fate.data,{step:3,tier:2});market.player.bag[1]=5;market.player.money=22;steps(6)});
 await check(()=>Society.count===298&&Society.active.size<14&&Society.active.has(novice));
 const before=await run(()=>[...Society.active].map(m=>m.life.p.slice()));
 await run(()=>steps(120));
 const after=await run(()=>[...Society.active].map(m=>m.life.p.slice()));
 assert.notDeepEqual(after,before);
 console.log('Village motion',before,after);
 await run(()=>chase(novice));await key('l');await key('F7');
 await check(()=>Fate.open&&$('#fBook').textContent.includes(novice.name));
 await btn('gift');await check(()=>market.player.bag[1]===4&&novice.life.r.bond===14&&novice.life.r.trust===15);
 await btn('escort');await check(()=>novice.life.r.partner===1);
 await btn('spar');await check(()=>Society.battle&&!Fate.open);
 for(let i=0;i<3;i++){await key('j');await run(()=>steps(35))}
 await check(()=>!Society.battle&&Fate.data.merit===3&&novice.life.r.notes.some(t=>t.includes('tỉ thí')));
 await run(()=>{savePath();Society.persist()});
 await boot();await run(()=>steps(12));
 await check(()=>novice.life.r.trust===19&&novice.life.r.partner===1&&market.player.bag[1]===4);
 console.log('Gift, follow, duel and reload passed');
 const letter=await run(()=>{
    for(let i=0;i<7&&!novice.life.r.invited;i++){Fate.data.time+=20;steps(30)}
    chase(novice);return {...novice.life.r}
 });
 assert(letter.invited,JSON.stringify(letter));
 await key('F6');await btn('list');await p.locator('[data-social="pick-'+await run(()=>novice.id)+'"]').first().click();
 await btn('accept');await btn('fulfil');await check(()=>market.player.bag[1]===3&&market.player.money===30&&novice.life.r.trust===34);
 await btn('insult');await check(()=>novice.life.r.partner===0&&novice.life.r.trust===18);
 await key('Escape');
 await run(()=>{Fate.data.time+=20;steps(28);novice.life.r.herb=1;chase(novice)});
 await key('l');await key('F7');await btn('buy');await key('Escape');
 await check(()=>market.player.bag[1]===4&&market.player.money===25&&novice.life.r.herb===0);
 console.log('Letter, trade, payment, insult passed');
 const history=await run(()=>{
   const pool=Orders.folk.filter(m=>!m.chief&&!m.village&&m.rank===0);
   for(const m of pool)m.life.r.xp=200;
   pool[0].life.r.age=125;Fate.data.age++;steps(35);
   const wins=pool.filter(m=>m.rank>0),fail=pool.filter(m=>m.life.r.notes.includes('Thất bại trước thiên lôi'));
   return [pool[0].life.r.gen,wins.length,fail.length,Math.max(...Orders.folk.map(m=>m.life.r.at))-Math.min(...Orders.folk.map(m=>m.life.r.at))]
 });
 assert(history[0]===1&&history[1]>1&&history[2]>1&&!history[3],String(history));
 console.log('Succession, NPC breakthrough, failures, lag',history);
 const combat=await run(()=>{
   const h=hero;chase(novice);const pt=novice.life.p;
   const e=Gameplay.enemies.find(e=>!e.isBoss);
   if(!e)throw Error('missing enemy');
   Object.assign(e,{home:[pt[0],pt[1]+1,pt[2]],p:[pt[0],pt[1]+1,pt[2]],hp:32,veinId:null,aiNext:clock+40});
   const kills=Gameplay.data.kills,money=market.player.money;
   steps(24);const err=frameTest();steps(500);
   const result=[err,e.hp,Gameplay.data.kills-kills,market.player.money-money];
   const q={hp:10,isBoss:true};Gameplay.npcHit(q,12,0);
   return [...result,q.hp]
 });
 assert.deepEqual(combat,[0,0,0,0,1]);console.log('Autonomous battle and no unearned rewards',combat);
 await run(()=>{novice.life.r.hp=90;Society.enemiesHit(novice.life.p,1.1,14)});
 await check(()=>novice.life.r.hp<90);
 await p.setViewportSize({width:390,height:844});
 await run(()=>chase(novice));await key('l');await key('F7');
 await check(()=>Fate.open&&$('#fBook').scrollWidth<=390);
 await key('Escape');await run(()=>{Fate.data.tier=23;dao.stage=5;dao.xp=1200;steps(1)});
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 await run(()=>steps(40));await key('l');await key('F7');
 await check(()=>Fate.open&&Society.count===438&&Spirit.folk[0].life.r.known&&$('#fBook').textContent.includes('Doãn Thương'));
 await key('Escape');await check(()=>frameTest()===0);
 await key('F4');await p.click('[data-sp=leave]');
 await run(()=>{steps(30);savePath();Society.persist()});await boot();await run(()=>steps(6));
 await check(()=>!Spirit.active&&novice.life.r.known&&Object.keys(JSON.parse(localStorage.getItem('LacVanTong.DaoHuu.1.PhamNhan.1')).people).length===438);
 assert.deepEqual(errors,[]);console.log('Mobile, two-world census, render, return and persistence passed')
}finally{await b.close()}
