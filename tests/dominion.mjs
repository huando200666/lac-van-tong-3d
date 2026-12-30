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
          if(!shapes[key.split('_')[1]]||!v.every(Number.isFinite))throw Error('Invalid mesh '+key+' '+Dominion.battle?.i)
       }
       return Object.keys(guard).concat(Object.keys(list))
    }
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-domain="'+a+'"]',{timeout:6500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 await boot();await p.click('[data-f=start]');
 await run(()=>{Object.assign(Fate.data,{step:3,tier:23});dao.stage=5;dao.xp=1200;steps(1)});
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 await key('F6');await btn('open');await check(()=>!document.querySelector('[data-domain=duel0]'));await key('Escape');
 await run(()=>{
   dao.stage=12;dao.xp=cost[12];Spirit.data.step=7;Fate.data.calm=95;
   Relics.data.depth[2]=4;Relics.data.law=0;steps(5);
 });
 await key('F6');await p.click('[data-f=heart]',{timeout:3200});await run(()=>steps(6));
 const seals=await run(()=>$('#fHeart strong').textContent.split('　·　').map(k=>['Sơn','Nguyệt','Hải'].indexOf(k)));
 assert.equal(seals.length,5);
 await run(()=>steps(130));
 for(const x of seals)await p.click('#fHeart [data-i="'+x+'"]',{timeout:3800});
 await check(()=>Fate.data.heart===11);
 await run(()=>{
   dao.stage=cost.length-1;dao.xp=0;steps(6);
   window.rivalSpot=i=>{
     const s=SpiritLand.sites[[13,10,9][i]];
     const floor=surface(s.x,s.y,s.z+4)??s.z;
     Object.assign(hero,{flying:false,p:[s.x,s.y,floor+.021],floor,viewZ:floor+.021,attack:-1});steps(4)
   }
 });
 await key('F6');await btn('open');await btn('duel0');await check(()=>!Dominion.battle);
 await btn('go0');await check(()=>!Fate.open);
 for(let i=0;i<3;i++){
   await run(i=>rivalSpot(i),i);
   await key('F6');await btn('open');await btn('duel'+i);
   await check(()=>Dominion.battle&&!Fate.open&&inspectDraw().length>3);
   await run(()=>{steps(54);inspectDraw();if(!Dominion.battle?.aim)throw Error('No cast warning');snapshot()});
   for(let n=0;n<13&&await run(()=>!!Dominion.battle);n++){
     await key('j');await run(()=>{steps(22);inspectDraw()})
   }
   console.log('Gate',i,await run(()=>[Dominion.data.flags,Dominion.battle?.guard,Dominion.data.losses]));
   assert.equal(await run(()=>Dominion.data.flags),(2<<i)-1)
 }
 await p.setViewportSize({width:390,height:844});await key('F6');await btn('open');await btn('law2');
 await check(()=>Dominion.data.law===2&&Math.abs(Dominion.mod('regen')-.18)<1e-7&&$('#fBook').scrollWidth<=390);
 await btn('seal');await check(()=>!Dominion.data.reinforced);
 await run(()=>{Relics.data.soul=Relics.data.equip='jian-0';Relics.data.items['jian-0']={feed:9,wear:26}});
 await btn('seal');await check(()=>Dominion.mod('relic')===.12);
 await btn('duel2');await check(()=>Dominion.battle);await run(()=>{hero.p[0]+=23;steps(1);savePath()});
 await check(()=>!Dominion.battle&&Dominion.data.flags===3&&Dominion.data.losses===1&&Dominion.data.wins===3);
 console.log('Three rivals, failure on exit, secondary law, relic seal and phone passed');
 // Stage the old record after the source page has flushed on pagehide.
 await p.addInitScript(()=>{
    const key='LacVanTong.TuVi.1.PhamNhan.1';
    if(sessionStorage.prepare==='legacy'){
      const v=JSON.parse(localStorage.getItem(key));delete v.v;localStorage.setItem(key,JSON.stringify(v))
    }else if(sessionStorage.prepare==='future'){
      localStorage.setItem(key,JSON.stringify({v:999,stage:2,xp:87}))
    }
    delete sessionStorage.prepare
 });
 await run(()=>{sessionStorage.prepare='legacy'});
 await boot();await run(()=>steps(3));
 await check(()=>Dominion.data.flags===3&&Dominion.data.reinforced&&!Dominion.battle&&localStorage.getItem(daoKey+'.legacy'));
 await run(()=>{savePath();if(JSON.parse(localStorage.getItem(daoKey)).v!==2)throw Error('No migration');sessionStorage.prepare='future'});
 await boot();await run(()=>savePath());await check(()=>dao.protected&&JSON.parse(localStorage.getItem(daoKey)).v===999);
 assert.deepEqual(errors,[]);console.log('Old save backup, reload and future format protection passed')
}finally{await b.close()}
