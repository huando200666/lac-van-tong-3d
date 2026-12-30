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
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-ink="'+a+'"]',{timeout:6500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 const open=async()=>{await key('F10');await btn('wolf')};
 const setup=()=>run(async()=>{
   await Frontier.ready();await SkyVault.settled();
   window.arrive=()=>{
     const a=Expedition.target(),q=[a.x,a.y-1.2,a.z+.04];
     offshore=false;Object.assign(hero,{p:q,origin:q.slice(),viewZ:q[2],yaw:0,heading:0,tilt:.13,zoom:6,
        flying:true,air:1,cast:-1,attack:-1,drop:false,wings:false,meditating:false,arts:[]});
     clock+=2;steps(13);inspectDraw()
   }
 });
 for(const path of [0,1]){
    if(path)await run(()=>{dao.protected=true;localStorage.clear()});
    await boot();await p.click('[data-f=start]');await run(()=>steps(6));
    await open();await check(()=>$('#fBook').textContent.includes('Trúc Cơ')&&!document.querySelector('[data-ink=herbs]'));
    await key('Escape');await setup();
    await run(()=>{
      Object.assign(Fate.data,{step:3,tier:15,time:285,exam:'Nội môn'});
      Object.assign(market.player,{money:200,bag:[15,12,2,0]});steps(10)
    });
    await open();await btn('herbs');await check(()=>!Expedition.state.stage);await btn('route');
    await check(()=>!Fate.open&&Frontier.target.quest==='wolf');
    await run(()=>arrive());await open();await btn(path?'silver':'herbs');await btn('route');
    await run(()=>{arrive();snapshot()});await open();await btn('camp');await btn(path?'dig':'rescue');await btn('route');
    await run(()=>arrive());await open();await btn('camp');await btn(path?'secret':'pact');
    await check(()=>Expedition.state.stage===3&&Expedition.state.day===5&&Fate.data.time>=400);
    assert.equal(await run(()=>Expedition.state.sand),path?3:1);
    await btn('route');await run(()=>arrive());await open();await btn('duel');
    await check(()=>!Society.battle&&Fate.open);await key('Escape');
    console.log('Mộ Lan',await run(()=>{savePath();return [Expedition.state,Fate.data.time,Almanac.data.power[2]]}));
    if(path)break;
    await boot();await setup();await check(()=>Expedition.state.stage===3&&Expedition.state.sand===1);
    await run(()=>{Fate.data.tier=19;arrive()});
    await open();await btn('duel');await check(()=>!!Society.battle&&!Fate.open);
    await run(()=>steps(440));await check(()=>!Society.battle&&Expedition.state.losses===1);
    for(let i=0;i<3;i++){
       await run(()=>arrive());await open();await btn('duel');
       assert.equal(await run(()=>Society.battle?.round),i);
       await run(()=>{
          steps(62);inspectDraw();snapshot();
          const b=Society.battle;
          if(!b?.mark||b.round===1&&!b.extra)throw Error('No warning');
          if(b.round===2){hero.p[0]+=4;steps(42);if(b.health!==2)throw Error('No field damage');hero.p[0]-=4}
       });
       for(let j=0;j<12&&await run(()=>!!Society.battle);j++){
          await key('j');await run(()=>steps(23))
       }
       console.log('Long Khuyết',i,await run(()=>[Expedition.state.stage,Society.battle?.guard,Expedition.state.sand]));
       assert.equal(await run(()=>Expedition.state.stage),i+4)
    }
    await run(()=>{
       goto(24);steps(32);
       const o=Treasury.catalog[0];Relics.buy(o);Relics.forge(o,'bind');Relics.data.items[o.id].wear=2
    });
    await key('[');await p.click('[data-shop=tab2]');await p.click('[data-shop=sand]');
    await check(()=>Expedition.state.sand===1&&Relics.data.items['jian-0'].feed===2&&Relics.data.items['jian-0'].wear===30);
    await key('Escape');await boot();await p.setViewportSize({width:390,height:810});
    await open();await check(()=>Expedition.state.stage===6&&Expedition.state.sand===1&&$('#fBook').scrollWidth<=$('#fBook').clientWidth+2);
    await btn('journal');await check(()=>!Expedition.opened&&Chronicle.current().id==='ink');await key('Escape');
    await p.setViewportSize({width:1090,height:742})
 }
 await key('Escape');await boot('');await check(()=>!Fate.mode&&Expedition.state.stage===0);
 assert.deepEqual(errors,[]);console.log('Both stories, day changes, 3 rounds, loss, forging, recovery, legacy and WebGL passed')
}finally{await b.close()}
