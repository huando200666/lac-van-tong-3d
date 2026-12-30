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
 await boot();await p.click('[data-f=start]');
 await run(async()=>{
    await Frontier.ready();await SkyVault.settled();goto(24);
    Object.assign(Fate.data,{step:3,tier:2});
    Object.assign(market.player,{money:800,bag:[10,10,10,0]});steps(25);
    const people=new Set();
    for(let c=0;c<200;c++){
       Exchange.data.cycle=c;
       for(const d of [0,30,60]){
          Exchange.data.elapsed=d;
          for(let g=0;g<5;g++)for(const v of Caravans.guests(g))people.add(v.id)
       }
    }
    if(people.size!==2000)throw Error('Unreachable traveller records');
    Exchange.data.cycle=0;Exchange.data.elapsed=1;
    const draw=[];Caravans.draw(clock,hero,(m,pos)=>draw.push([m.n,pos]));
    if(draw.length!==2||!draw.every(([i,p])=>p.every(Number.isFinite)))throw Error('Missing models');
    inspectDraw();snapshot()
 });
 const v=await run(()=>Caravans.guests()[0]);
 await key('[');await btn('tab5');await btn('offer'+v.i);
 const sale=await run(()=>[Caravans.guests()[0],market.player]);
 assert.equal(sale[0].stock,v.stock-1);assert.equal(sale[0].cash+sale[1].money,v.cash+800);
 await btn('supply'+v.i);await key('Escape');await boot();
 await check(()=>Caravans.guests()[0].trust===2&&Exchange.data.caravan.people.length===13336);
 const note=await run(i=>{
   goto(24);steps(2);
   const initial=Exchange.data.caravan.people;
   Exchange.tick(31);
   if(Caravans.handle('offer'+i)!=='Khách đã lên đường')throw Error('Stale order');
   for(let j=0;j<3;j++)Exchange.tick(90-Exchange.data.elapsed);
   if(initial===Exchange.data.caravan.people||!Caravans.deals)throw Error('No autonomous traders');
   return [Caravans.deals,Exchange.artifact()?.id,market.player.money]
 },v.i);
 console.log('Traveller count, models, trades, receipts, shifts, autonomous supply',note);
 assert.equal(note[1],'jian-1');
 await key('[');await btn('bid');await check(()=>!Exchange.data.bid);
 await run(()=>Fate.data.tier=15);
 for(let j=0;j<7;j++)await btn('bid');
 await check(()=>Exchange.data.bid.item==='jian-1'&&Exchange.data.bid.value===36);
 await key('Escape');await boot();
 await run(()=>{goto(24);steps(3);Exchange.tick(90)});
 await check(()=>Exchange.data.won===1&&Relics.data.items['jian-1'].wear===30&&!Relics.data.equip);
 await key('F8');await p.click('[data-vault=pickjian-1]');await p.click('[data-vault=make]');await key('Escape');
 await check(()=>Relics.current()?.id==='jian-1');
 await run(()=>{
   const a=Exchange.data,storage=JSON.parse(localStorage.getItem(daoKey));
   // Old saves with a bid on the fourth auction must still deliver two pills.
   storage.exchange.cycle=3;storage.exchange.elapsed=82;
   delete storage.exchange.caravan;
   storage.exchange.bid={value:40,region:0,at:3};
   localStorage.setItem(daoKey,JSON.stringify(storage));dao.protected=true
 });
 await boot();await check(()=>!Exchange.artifact()&&Exchange.data.bid?.value===40&&!dao.protected);
 console.log('Bids, legacy settlement, duplicates, rival',await run(()=>{
   goto(24);steps(3);
   const a=Exchange.data,p=market.player;
   const pills=p.bag[2];Exchange.tick(10);
   if(p.bag[2]!==pills+2||a.bid)throw Error('Legacy lot failed');
   a.cycle=7;const o=Exchange.artifact();Fate.data.tier=23;dao.stage=1;
   const cash=p.money;
   Exchange.handle('bid');if(!a.bid)throw Error('No bid');
   Relics.buy(o);Relics.data.items[o.id].wear=12;
   Exchange.tick(90);
   if(p.money!==cash-o.price||Relics.data.items[o.id].wear!==12)throw Error('Duplicate refund failed');
   a.cycle=3;delete Relics.data.items['jian-1'];
   const m=Orders.groups[18].leader;m.life.r.cash=199;m.life.r.hp=100;
   for(const n of Orders.groups[18].roster)if(n!==m)n.life.r.cash=0;
   if(!Exchange.competitor(0).offer)throw Error('No offer');
   Exchange.handle('bid');const rival=Exchange.competitor(0);
   if(rival.offer<=a.bid.value)throw Error('Expected higher bid');
   const before=p.money+a.bid.value;
   Exchange.tick(90);savePath();
   if(m.life.r.treasure!=='jian-1'||p.money!==before||m.life.r.cash!==199-rival.offer)throw Error('NPC award');
   return [a.result,p.bag[2],o.name,m.life.r.treasure]
 }));
 await boot();await run(async()=>{await Frontier.ready();goto(24);steps(8)});
 await check(()=>Orders.groups[18].leader.life.r.treasure==='jian-1');
 await p.setViewportSize({width:390,height:810});await key('[');await btn('tab5');
 await check(()=>$('#fBook').scrollWidth<=$('#fBook').clientWidth+2);
 await key('Escape');
 await run(()=>{
    window.stallCheck=(g,o)=>{
       offshore=g===3;
       hero.p=[o.x,o.y,o.z];hero.viewZ=o.z;hero.flying=true;hero.air=1;
       const bodies=[];
       Caravans.draw(clock,hero,(m,p)=>bodies.push([m.n,p]));
       if(Exchange.local()!==g||!Exchange.atStall()||bodies.length!==2)throw Error('No stall '+g);
       for(const [id,p] of bodies){
          if(!Caravans.guests().some(v=>v.i===id)||!p.every(Number.isFinite))throw Error('Actor mismatch');
          if(Math.abs(surface(p[0],p[1],p[2]+.1)+.03-p[2])>.1)throw Error('Foot height')
       }
    };
    stallCheck(0,{x:0,y:-274,z:-51.926});stallCheck(3,{x:15,y:-104,z:4});
    for(const i of [2,6])stallCheck(i===2?1:2,Orders.places.find(m=>m.cat==='clans'&&m.group.i===i));
    goto(24);Fate.data.tier=23;dao.stage=5;dao.xp=1200;steps(2)
 });
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 await run(()=>{for(const i of [3,4])stallCheck(4,SpiritLand.sites[i]);inspectDraw();snapshot()});
 console.log('3D visitor identities and height checks at six markets passed');
 await boot('');await check(()=>!Fate.mode&&!Exchange.data.bid&&Caravans.deals===0);
 assert.deepEqual(errors,[]);console.log('Mobile, free slot, NPC save and WebGL passed')
}finally{await b.close()}
