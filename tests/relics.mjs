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
          if(!shapes[key.split('_')[1]]||!v.every(Number.isFinite))throw Error('Invalid mesh '+key+' '+Relics.data.equip)
       }
       return Object.keys(guard).concat(Object.keys(list))
    }
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-vault="'+a+'"]',{timeout:6500});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:85000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 await boot();
 await p.click('[data-f="r2"]');await p.click('[data-f="start"]');await run(()=>steps(4));
 await key('F8');await btn('make');await check(()=>!Relics.current());await key('Escape');
 await run(()=>{Object.assign(Fate.data,{step:3,tier:2});market.player.money=99;market.player.bag=[18,20,0,0];steps(20)});
 await key('F6');await btn('open');
 const model=await run(()=>{
   const c=$('#fBook canvas'),b=c.getBoundingClientRect(),holder=c.parentNode.getBoundingClientRect();
   return b.top>=holder.top&&b.left>=holder.left&&b.bottom<=holder.bottom&&b.right<=holder.right&&c.toDataURL()
 });
 assert(model&&model.length>1100);
 await p.locator('#fBook canvas').hover();await p.mouse.down();await p.mouse.move(529,314,{steps:3});await p.mouse.up();
 assert.notEqual(await run(()=>$('#fBook canvas').toDataURL()),model);
 await btn('pickjian-3');await btn('make');await check(()=>!Relics.current()&&market.player.money===99);
 await btn('pickjian-0');await btn('make');await check(()=>Relics.current().id==='jian-0'&&market.player.money===91);
 await btn('use');await run(()=>{steps(12);snapshot()});
 await check(()=>Relics.effects.length===1&&Relics.data.items['jian-0'].wear===29&&Relics.data.cool>0);
 await key('Backquote');await check(()=>Relics.data.items['jian-0'].wear===29);
 await run(()=>savePath());await boot();
 await check(()=>Relics.data.cool>0&&Relics.data.items['jian-0'].wear===29&&market.player.money===91);
 await run(()=>{Fate.data.tier=23;dao.stage=16;market.player.money=90000;steps(14)});
 await key('F8');await btn('mend');await btn('bind');
 await check(()=>Relics.data.soul==='jian-0'&&Relics.data.items['jian-0'].wear===30);
 await run(()=>Gameplay.healHero(1,900));
 for(let j=0;j<9;j++)await btn('feed');
 await check(()=>Relics.tier(Relics.current())===3&&market.player.bag[0]===9);
 await btn('tab1');await btn('learnarmor');await check(()=>!Relics.data.study.length);
 await btn('learntrain');await btn('learnrelic');await btn('learnlife');
 await check(()=>Relics.data.study.length===2&&Relics.resonant(Relics.current()));
 await btn('law8');await run(()=>Relics.enlighten());await check(()=>Relics.mod('range')===1);
 await btn('tab2');await btn('weapon5');await btn('tab3');await btn('coat10');await btn('trim4');await btn('hair2');await btn('cape');await btn('crown');await btn('save0');
 await btn('coat3');await btn('load0');await key('Escape');await key('j');
 await run(()=>{steps(9);snapshot()});
 await check(()=>Relics.data.coat===10&&Relics.data.weapon===5&&inspectDraw().includes('47_daobow')&&inspectDraw().includes('41_daoCape'));
 await run(()=>{steps(33);savePath()});await boot();await run(()=>steps(8));
 await check(()=>Relics.data.study.length===2&&Relics.data.weapon===5&&Relics.data.crown&&Relics.data.saved[0].coat===10&&Relics.data.depth[8]===1&&Relics.tier(Relics.current())===3);
 console.log('Preview, gates, mana, bind, nourish, repair, outfit and reload passed');
 console.log('Catalog',await run(()=>{
   let seen=new Set(),pulses=0,damaging=0;
   const bag=market.player.bag;
   if(Spirit.active)Spirit.leave();goto(24);steps(28);const source=Gameplay.enemies.find(e=>!e.isBoss);
   if(!source)throw Error('No combat target');
   for(const item of Treasury.catalog){
     if(!Forging.models.has(item.model)||seen.has(item.id))throw Error('Missing or repeated model ID '+item.id);
     seen.add(item.id);
     Gameplay.enemies.length=0;hero.yaw=0;
     const hp=40000;
     for(const i of [2,4,6,8]){
       Gameplay.enemies.push({...source,p:add(hero.p,Y,i),hp,maxHp:hp,veinId:null})
     }
     Relics.buy(item);Relics.data.cool=0;Gameplay.healHero(1,1000);
     const herbs=bag[1],dan=bag[2],prevHp=Gameplay.hp,mp=Gameplay.mp;
     if(!Relics.use()||Relics.data.equip!==item.id)throw Error('Unable to use '+item.id+' '+hero.notice);
     if(mp-Gameplay.mp!==item.mp||item.k===2&&prevHp===Gameplay.hp)throw Error('Wrong cost '+item.id);
     const fx=Relics.effects[0];
     for(let t=0;t<190;t++){
       clock+=.05;Relics.tick(hero,.05);
       if(t===6||t===22){
          const ids=inspectDraw();if(!ids.includes('47_'+item.model))throw Error('Missing '+item.id)
       }
     }
     if(fx.count!==[1,2,1,3][item.k]||Relics.effects.length)throw Error('Lifetime '+item.id);
     pulses+=fx.count;
     if(item.f.id==='pot'&&(bag[1]!==herbs-2||bag[2]!==dan+1))throw Error('Wrong alchemy cost');
     if([0,3].includes(item.f.school)){
       if(!Gameplay.enemies.some(e=>e.hp<hp))throw Error('No enemy affected '+item.id);
       damaging++
     }
   }
   if(seen.size!==124)throw Error('incomplete catalogue');
   return {items:seen.size,pulses,damaging}
 }));
 const results=await run(()=>{
   const source=Gameplay.enemies[0],out=[];
   for(let i=0;i<6;i++){
     Relics.data.weapon=i;hero.attack=-1;
     Gameplay.enemies.length=0;const distance=[4,4,9,6,4,20][i];
     const e={...source,p:add(hero.p,Y,distance),hp:9999,stun:7,burn:0};
     Gameplay.enemies.push(e);slash();steps(11);inspectDraw();
     if(e.hp===9999)throw Error('Missed point-blank attack '+i);
     out.push(9999-e.hp)
   }
   Relics.data.cool=0;Relics.buy(Treasury.catalog[3]);Gameplay.healHero(1,1000);Relics.use();
   const f=Relics.effects.at(-1);Relics.tick(hero,.01);clock+=.31;Relics.tick(hero,.31);
   hero.p[0]+=10;clock+=2.1;Relics.tick(hero,.1);hero.p[0]-=10;
   if(f.count!==f.limit||Relics.effects.includes(f))throw Error('Failed to break channel');
   savePath();return out
 });
 console.log('Weapons and channel exit',results);
 await key('F8');await btn('tab4');await btn('path0');await key('Escape');
 await check(()=>Discipline.data.id===0);
 console.log('Path triggers',await run(()=>{
    const e=Gameplay.enemies[0];
    const conditions=['cut','spell','hurt','spell','spell','spell','spell','cut','cut','pill','cast','spell'];
    const outcomes=[];
    for(let i=0;i<12;i++){
       Discipline.pick(i);const spec=Discipline.paths[i],type=conditions[i];
       if(i===6||i===7){hero.run=0;hero.meditating=true;Discipline.tick(hero,4);hero.meditating=false}
       const n=i===6||i===7?1:spec[2];
       e.hp=6000;e.p=add(hero.p,Y,2);
       for(let j=0;j<n;j++){
         const result=Discipline.trigger(type,e,i===3?1:i===5?3:0);
         if(result!==(j===n-1))throw Error('Invalid trigger '+spec[0])
       }
       if(Discipline.data.n!==0)throw Error('Gauge did not reset');
       inspectDraw();outcomes.push(spec[0]);clock+=7;Discipline.tick(hero,.04)
    }
    return outcomes.length
 }));
 await p.setViewportSize({width:390,height:844});await key('F8');
 await check(()=>Fate.open&&$('#fBook').scrollWidth<390&&$('#fBook canvas').getBoundingClientRect().left>0);
 await btn('own');await check(()=>document.querySelectorAll('.baoList button').length===124);
 await key('Escape');await boot('');
 await check(()=>!Fate.mode&&!Relics.current()&&!$('#baoUse')&&Relics.mod('sword')===0);
 await run(()=>snapshot());
 assert.deepEqual(errors,[]);console.log('Phone, old slot, meshes and WebGL passed')
}finally{await b.close()}
