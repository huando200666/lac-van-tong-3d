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
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-event="'+a+'"]',{timeout:6500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 await boot();
 await p.click('[data-f="r2"]');await p.click('[data-f="start"]');await run(()=>steps(60));
 await key(']');await check(()=>Fate.open&&!Almanac.data.list.length&&$('#fBook').innerText.includes('Giao thuốc'));await key('Escape');
 await run(async()=>{
   await Frontier.ready();await SkyVault.settled();
   Object.assign(Fate.data,{step:3,tier:2});market.player.bag=[1,0,2,0];steps(50);inspectDraw();snapshot()
 });
 await key('F6');await btn('open');await btn('go1');
 await check(()=>!Fate.open&&Frontier.target.quest==='season'&&Almanac.data.list[0].g===18);
 for(let i=0;i<3;i++){await key('j');await run(()=>steps(29))}
 await check(()=>Almanac.data.list[0].n===3);
 await key(']');await btn('aid1');await check(()=>!Almanac.data.list.length&&Fate.data.merit===4&&Almanac.data.power[18]===2);
 await btn('market');await check(()=>!!document.querySelector('[data-shop=buy1]'));
 await key('Escape');
 await run(()=>{Almanac.tick(hero,48);steps(2)});
 await key('k');await run(()=>{steps(72);savePath()});
 await check(()=>Almanac.data.list[0].n>1&&Almanac.data.list[0].n<2);await boot();
 await check(()=>Almanac.data.list.length===1&&Almanac.data.list[0].n>1&&Fate.data.merit===4);
 await run(()=>{
    window.calendarState=Almanac.data;
    window.lastEvent=()=>calendarState.list.at(-1);
    window.stand=(e=lastEvent())=>{
      const m=Society.find(e.who);
      hero.p=[m.x,m.y-(offshore?oceanSpan:0),m.z];hero.viewZ=m.z;hero.meditating=false;steps(3)
    };
    stand()
 });
 await key('k');await run(()=>steps(124));await key(']');await btn('aid2');await key('Escape');
 await check(()=>market.player.bag[0]===3&&!calendarState.list.length);
 console.log('Assembly, guidance, saved meditation and regional supply passed');
 await run(()=>{Almanac.tick(hero,48);stand();inspectDraw()});
 await key(']');await btn('aid3');await check(()=>lastEvent().k===2&&Society.find(lastEvent().who).life.r.hp<=35);
 await run(()=>{market.player.bag[1]=1});await btn('aid3');await key('Escape');
 await check(()=>market.player.bag[1]===0&&!calendarState.list.length);
 await run(()=>{Almanac.tick(hero,48);stand()});await key(']');await btn('aid4');await key('Escape');
 await check(()=>market.player.bag[0]===1&&market.player.bag[2]===4);
 await run(()=>{
   Almanac.tick(hero,48);stand();const p=hero.p.slice();
   for(let j=0;j<3;j++){
     hero.p=[p[0]+3.4*Math.cos(2.094*j),p[1]+3.4*Math.sin(2.094*j),p[2]];
     Almanac.tick(hero,.02);inspectDraw()
   }
 });
 await key(']');await btn('aid5');await key('Escape');
 await check(()=>market.player.bag[1]===2&&market.player.bag[2]===5);
 await run(()=>{Almanac.tick(hero,48);stand();inspectDraw();snapshot()});
 await key(']');await btn('aid6');await key('Escape');
 await check(()=>market.player.bag[1]===0&&!calendarState.list.length);
 console.log('Distress, ore dispute, seal puzzle, rare beast and unique rewards passed');
 await run(()=>{
    window.trialChief=Orders.groups[18].leader;
    trialChief.life.r.xp=900;Fate.data.time+=20;steps(27)
 });
 await check(()=>lastEvent().k===6&&lastEvent().who===trialChief.id);
 await run(()=>{stand();inspectDraw()});await key(']');await btn('aid7');await run(()=>Almanac.handle('aid7'));await key('Escape');
 await check(()=>lastEvent().help&&market.player.bag[2]===4&&trialChief.rank===4);
 await run(()=>{Almanac.tick(hero,73);steps(23);inspectDraw()});
 await check(()=>trialChief.rank===5&&calendarState.list.some(e=>e.k===7));
 await key('k');await run(()=>steps(130));await key(']');
 const id=await run(()=>calendarState.list.find(e=>e.k===7).id);
 await btn('aid'+id);await key('Escape');await check(()=>calendarState.arrivals===1&&Fate.data.insight>=3);
 await run(()=>{Almanac.tick(hero,151);steps(2);savePath()});
 await check(()=>calendarState.news.some(s=>s.includes('hội phí'))&&calendarState.news.length<=12);
 console.log('Trial preparation, advancement, ascension, deadlines and history passed');
 await p.setViewportSize({width:390,height:844});
 await run(()=>{Fate.data.tier=23;dao.stage=5;dao.xp=1200;steps(1)});
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 await run(()=>{steps(40);Almanac.tick(hero,49);steps(4);inspectDraw();snapshot()});
 await key(']');await check(()=>Fate.open&&lastEvent().g>=20&&$('#fBook').scrollWidth<=390);
 await btn('go'+await run(()=>lastEvent().id));await check(()=>!Fate.open);
 await run(()=>savePath());await boot('');
 await check(()=>!Fate.mode&&!Almanac.data.list.length);await key(']');await check(()=>!Fate.open);
 assert.deepEqual(errors,[]);console.log('Mobile, Spirit world, calendar navigation and free slot passed')
}finally{await b.close()}
