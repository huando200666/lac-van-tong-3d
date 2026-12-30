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
 const vault=v=>p.click('[data-vault="'+v+'"]',{timeout:4900});
 const lens=i=>p.click('[data-lens="'+i+'"]',{timeout:4900});
 await boot();await p.click('[data-f=start]');
 await run(async()=>{await Frontier.ready();await SkyVault.settled();
   Object.assign(Fate.data,{step:3,tier:15});market.player.money=75;market.player.bag=[20,10,4,0];steps(12)
 });
 await key('F8');await vault('tab3');
 for(const k of ['coat7','trim4','locks2','ribbon','boots3','trousers2','belt3','noSword','noPin','save1','boots2','load1','portrait'])await vault(k);
 await run(()=>{steps(45);snapshot()});
 await check(()=>hero.inspect&&$('#hud').classList.contains('yunLooking')&&Relics.data.boots===3&&Relics.data.belt===3);
 const ids=await run(()=>inspectDraw());
 console.log('Wardrobe',ids.filter(k=>k.includes('yun')));
 for(const s of ['45_yunBun','42_yunKnot','40_yunBelt','49_yunWrap'])assert(ids.includes(s),s);
 assert(!ids.includes('45_pin')&&!ids.includes('42_tail'));
 await lens(1);await check(()=>hero.zoom<2);await lens(2);await lens(0);
 await lens(3);await vault('locks1');await vault('portrait');await run(()=>{steps(8);snapshot()});
 await check(()=>inspectDraw().includes('42_tail'));
 await lens(4);await check(()=>!hero.inspect&&!$('#hud').classList.contains('yunLooking'));
 await boot();await run(()=>steps(4));
 await check(()=>Relics.data.saved[1].locks===2&&Relics.data.locks===1&&Relics.data.trousers===2);
 console.log('Close view, rotation, full body, hair variants, dyes and saved outfit passed');
 await key('F6');await p.click('[data-f="retreat"]',{timeout:5000});
 await run(()=>steps(18));await check(()=>Ambience.effect==='breath'&&inspectDraw().length&&Fate.data.years===1);
 await p.waitForFunction(()=>Ambience.running==='running',null,{timeout:3600});
 await run(()=>{steps(150);Ambience.mark('storm');steps(2);if(!Ambience.count||Ambience.count>3)throw Error('Audio voice count');$('#sfx').click()});
 await check(()=>!noiseEnabled&&!Ambience.count);
 await run(()=>{Ambience.mark('wake');steps(120)});
 await check(()=>!Ambience.count&&!Ambience.effect);
 console.log('Retreat effect, audio activation, bounded voices and mute passed');
 await run(()=>{
   const m=window.ally=Orders.folk.find(m=>m.village),[x,y,z]=m.life.p;
   hero.p=[x,y-1.3,z];hero.yaw=0;hero.viewZ=z;hero.floor=z-.021;steps(2)
 });
 await key('l');await key('F7');
 for(const action of ['gift','escort'])await p.click('[data-social="'+action+'"]',{timeout:6000});
 await key('Escape');await key('F9');
 for(const k of ['tab1','pick10','own','invite'])await btn(k);
 await check(()=>Travel.guest()===ally);
 await btn('ride');await run(()=>{steps(50);snapshot()});
 await check(()=>Travel.seated===ally&&!Society.active.has(ally)&&inspectDraw().includes('47_yunSeat'));
 await key('F9');await btn('leave');await check(()=>Travel.seated===ally);await key('Escape');
 await key('Space');await run(()=>{steps(180);savePath()});
 await check(()=>!Travel.seated&&Society.active.has(ally));
 await boot();await run(()=>steps(4));await check(()=>Travel.guest()?.village&&!Travel.seated);
 await key('F9');await btn('leave');await key('Escape');
 await check(()=>!Travel.data.guest);
 console.log('Invitation, actual flight, no duplicate NPC, landing, reload and dismissal passed');
 await p.setViewportSize({width:375,height:810});await key('b');await run(()=>{steps(8);snapshot()});
 await check(()=>$('#yunLens').scrollWidth<=375&&$('#yunLens').getBoundingClientRect().bottom<=810);
 await lens(3);await check(()=>$('#fBook').scrollWidth<=375);await key('Escape');await lens(4);
 await boot('');await check(()=>!Fate.mode&&!$('#yunLens'));assert.deepEqual(errors,[]);
 console.log('Mobile and previous free slot passed')
}finally{await b.close()}
