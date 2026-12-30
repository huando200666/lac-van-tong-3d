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
 await boot();await p.click('[data-f=start]');await run(()=>steps(10));
 await key('F6');await btn('open');await btn('buy0');await check(()=>market.player.money===0);
 await key('Escape');
 await run(async()=>{
   await Frontier.ready();await SkyVault.settled();
   Object.assign(Fate.data,{step:3,tier:23,merit:30,exam:'Nội môn'});
   dao.stage=3;Object.assign(market.player,{money:790,bag:[60,54,16,0]});steps(28);
 });
 await key('[');await btn('buy0');await btn('sell0');await btn('book1');
 await check(()=>market.player.money===782&&Exchange.data.order.good===1);
 await btn('bid');for(let i=0;i<7;i++)await btn('bid');
 await check(()=>Exchange.data.bid.value===28);
 await key('Escape');await run(()=>savePath());await boot();
 await run(()=>{if(!nearMarket())goto(24);steps(8);Exchange.tick(91)});
 await check(()=>Exchange.data.won===1&&market.player.bag[2]===18);
 await key('[');await btn('receive');await check(()=>!Exchange.data.order&&market.player.bag[1]===55);
 await btn('tab1');await btn('fine');await btn('boil');await btn('heat0');await key('Escape');
 await run(()=>savePath());await boot();
 await run(()=>{if(!nearMarket())goto(24);steps(17)});
 await key('[');await btn('tab1');await btn('heat1');await btn('heat0');
 await check(()=>Workshop.data.pills[0][1]===1&&!Workshop.data.batch);
 await btn('take0');await key('Escape');
 console.log('Commerce, auction, reservation and interrupted brew passed');
 console.log('Medicine',await run(()=>{
    const w=Workshop,d=w.data,f=Fate.data;Gameplay.healHero(1,500);
    w.handle('tab1');
    const h=['010','100','120','021','210','101'];
    for(let i=1;i<6;i++){
       w.handle('recipe'+i);w.handle('learn');w.handle('boil');
       for(const a of h[i])w.handle('heat'+a);
       if(!d.pills[i].some(Boolean))throw Error('Missing recipe '+i);
       inspectDraw();w.handle('take'+i)
    }
    w.handle('recipe0');w.handle('boil');for(let i=0;i<3;i++)w.handle('heat2');
    if(!d.poison)throw Error('No poison');
    w.handle('recipe1');w.handle('boil');for(const a of '100')w.handle('heat'+a);w.handle('take1');
    if(d.poison||f.guard!==1||dao.xp<=0)throw Error('Wrong result');
    Relics.buy(Treasury.catalog[0]);w.handle('tab2');w.handle('refine');w.handle('engrave1');
    if(Relics.mod('relic')<.18)throw Error('Engraving');
    inspectDraw();return [d.known,d.skill,Relics.mod('relic')]
 }));
 console.log('Fields',await run(()=>{
    const w=Workshop;w.handle('tab3');const results=[];
    const source=Gameplay.enemies.find(e=>!e.isBoss);if(!source)throw Error('No source');
    for(let i=0;i<6;i++){
       goto(24);steps(5);Gameplay.healHero(1,500);w.data.cool=0;
       const p=hero.p.slice(),e={...source,p:add(p,Y,2),hp:9999,stun:0,maxHp:9999,sea:false};
       Gameplay.enemies.length=0;Gameplay.enemies.push(e);
       if(w.handle('seal'+i)!=='close')throw Error('Placement '+i+' '+[hero.p,hero.floor,hero.flying]);
       clock+=2;w.tick(hero,.025);inspectDraw();
       if(i===0&&w.bonus()<=1||i===1&&w.defend(hero)>.63||i===2&&e.hp===9999||i===3&&e.hp===9999||i===4&&!e.slow)throw Error('Wrong field '+i);
       if(i===5){hero.p[0]+=6;if(w.handle('return')!=='close'||Math.abs(hero.p[0]-p[0])>.01)throw Error('Wrong warp '+hero.p+' '+p)}
       results.push([i,e.hp,e.slow||0])
    }
    return results
 }));
 await run(async()=>{
    await Frontier.ready();await SkyVault.settled();
    window.cave=()=>{
       const c=Dwelling.spot()||Dwelling.closest();
       offshore=false;hero.p=[c.x,c.y,c.z+.03];hero.viewZ=c.z;hero.flying=true;hero.air=1;
       Gameplay.healHero(1,1000);steps(16)
    };cave()
 });
 await key('[');await btn('tab4');await btn('claim');await btn('upgrade');await btn('plant');await btn('store0');await btn('found');
 await check(()=>Dwelling.home()&&Dwelling.data.level===2&&Dwelling.data.sect===1&&Dwelling.data.seed>0);
 await btn('tab1');await btn('recipe6');await btn('learn');await btn('boil');for(const i of '012')await btn('heat'+i);await btn('take6');
 await check(()=>Workshop.data.years>0);
 await key('Escape');
 console.log('Sect',await run(()=>{
    const w=Workshop;w.handle('tab3');w.data.cool=0;
    if(w.handle('seal6')!=='close'||w.defend(hero)>=1)throw Error('Guard');
    Dwelling.tick(80);if(!Dwelling.data.crop)throw Error('No growth');
    Dwelling.handle('plant');Dwelling.handle('spring');inspectDraw();snapshot();
    goto(24);steps(30);let m=Array.from(Society.active).find(m=>m.village&&m.rank===1);
    if(!m)throw Error('No student');
    Society.meet(m);m.life.r.trust=24;
    const report=Dwelling.handle('invite');if(!Dwelling.data.members.length)throw Error(report);
    cave();Dwelling.handle('member0');Relics.study(Treasury.manuals.find(m=>m.id==='train'));
    const msg=Dwelling.handle('teach');Dwelling.tick(91);savePath();inspectDraw();
    if(!Dwelling.data.members[0].elder||!Dwelling.data.lesson||Dwelling.data.honor<=6)throw Error(msg);
    return [report,msg,Dwelling.data.honor,Dwelling.data.deed]
 }));
 await boot();await check(()=>Dwelling.data.members.length===1&&Dwelling.data.storage[0]>=1&&Workshop.data.years>0&&Workshop.data.etch['jian-0']===1);
 await p.setViewportSize({width:390,height:810});await key('[');
 for(let i=0;i<5;i++){await btn('tab'+i);await check(()=>$('#fBook').scrollWidth<=$('#fBook').clientWidth+2)}
 await key('Escape');await boot('');await check(()=>!Fate.mode&&!Dwelling.data.deed&&!Workshop.data.years);
 assert.deepEqual(errors,[]);console.log('Saved estate, seven formations, phone, free slot and WebGL passed')
}finally{await b.close()}
