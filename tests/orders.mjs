// Run against a static server from a clean, disposable Chromium context.
// node tests/orders.mjs http://127.0.0.1:8812/game/ [chromium-path]
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const browser=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
try{
 const p=await browser.newPage({viewport:{width:820,height:510}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 await p.addInitScript(()=>{
   localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='render'?0:raf(f)
 });
 const boot=async query=>{
   await p.goto(url+'?mon='+query,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&hero.p[0]>816,null,{timeout:90000});
   await p.evaluate(async()=>{
     playing=true;await Frontier.ready();await SkyVault.settled();$('#hint').hidden=$('#load').hidden=true;
     window.stepOrder=(n,keys=[])=>{
       for(let i=0;i<n;i++)moveHero(.025,new Set(keys),clock+=.025)
     };
     window.drawOrder=()=>{
       playing=false;render(performance.now());
       const pixel=new Uint8Array(4);gl.readPixels(12,20,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
       if(!pixel[3]||gl.getError())throw Error('WebGL');playing=true
     };
     window.stand=(x,y,z)=>{
       offshore=y>4202&&x<816;
       const p=[x,y-(offshore?5100:0),z+.021];
       Object.assign(hero,{p,floor:z,viewZ:p[2],yaw:0,heading:0,tilt:.06,zoom:6.5,flying:false,air:0,cast:-1,attack:-1,wings:false,drop:false});
       clock+=.2;Orders.tick(hero)
     };
     stepOrder(2)
   })
 };
 await boot('long-khuyet');
 const run=fn=>p.evaluate(fn);
 const press=k=>p.keyboard.press(k);
 const check=async fn=>assert(await run(fn),String(fn));
 await check(()=>!hero.flying&&hero.p[0]===7120);
 await press('F2');
 for(const [id,n] of Object.entries({sects:20,masters:20,clans:34,caves:24,boss:20})){
   await p.selectOption('#lineageFilter',id);
   assert.equal(await p.locator('#destinations button').count(),n)
 }
 await p.locator('#destinations button').first().click();await p.click('#follow');
 await check(()=>Frontier.target.cat==='boss'&&Frontier.target.group===Orders.groups[0]);
 console.log('map and guidance passed');
 console.log(await run(()=>{
   const assert=(v,msg)=>{if(!v)throw Error(msg)};
   const count=Orders.folk.length;
   assert(count===295,'roster');
   for(let k of ['name','art','id'])assert(new Set(Orders.folk.map(o=>o[k])).size===count,'duplicate '+k);
   for(let k of ['chief','art','form'])assert(new Set(Orders.groups.map(o=>o[k])).size===20,'duplicate '+k);
   const gate=Frontier.target;
   stand(gate.x,gate.y,gate.z+62);Frontier.tick(hero,.025);
   assert(Frontier.target===gate,'lost altitude guidance');
   stand(gate.x,gate.y,gate.z);Frontier.tick(hero,.025);
   assert(!Frontier.target,'failed to arrive');
   let steps=0;
   function travel(name,x,y,z,d,top){
     stand(x,y,z);
     for(let i=0;i<Math.ceil(d/.12);i++){
       assert(slide(0,.12)&&!hero.flying,'blocked '+name+' '+hero.p);steps++
     }
     assert(Math.abs(hero.p[2]-top)<.12,'floor '+name+' '+hero.p)
   }
   travel('Lạc Vân Tông',3,-38,4,79,31.125);
   travel('Hư Thiên Điện',0,oceanSpan+446,280,264,320);
   for(let o of Estates.east)travel(o.name,o.x,o.y-69,o.z+.16,87,o.top);
   for(let o of Estates.caves){
     travel(o.name,o.x,o.y-16,o.z,22,o.z+.1+.38*1.15);
     assert(daoRate(hero)===12,'retreat '+o.name);
     assert(!barrier(o.x,o.y,hero.p[2]+.05,hero.p[2]+1.85),'headroom')
   }
   for(let o of Estates.clans)travel(o.name,o.x,o.y-39,o.z,51,o.z+.13+5.04);
   for(const [a,b] of Estates.islands)travel('sea',a,b+oceanSpan-13,1.041,19,6.041);
   for(const [k,row] of Highlands.sites.entries()){
     const [u,v,w]=Highlands.branch(k);travel('annex',u,v-12,w,18,w+5);
     let {x,y,z}=Highlands.ascent(k);travel(row[0],x,y-2,z,82,z+48);
     for(let i=0;i<163;i++)assert(slide((k%2?-1:1)*.118,0)&&!hero.flying,'bend '+row[0])
   }
   for(const g of Orders.groups){
     assert([0,1,2,3,4].every(v=>g.roster.some(m=>m.rank===v)),'tiers '+g.name);
     for(const m of [...g.roster,g.guardian]){
       const y=m.y-(g.i===19?oceanSpan:0);offshore=g.i===19;
       const z=surface(m.x,y,m.z+.32);
       assert(z!=null&&Math.abs(z-m.z)<.25&&!barrier(m.x,y,m.z+.07,m.z+1.89),'placement '+m.name+' '+z+' vs '+m.z)
     }
     const m=g.leader;stand(m.x,m.y-2,m.z);
     assert(Orders.action()&&m.last===clock,'audience '+m.name);
     stepOrder(65);
     const shot=heroCamera(1.6,.31),eye=shot.eye;
     forward=unit(add(shot.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
     const {guard}=pose(hero,clock,eye,right,up,.44,1);
     assert(Object.keys(guard).some(k=>k.startsWith(g.rig?'3_ling':'3_sect')),'missing spirit '+m.name);
     for(const [name,v] of Object.entries(guard))assert(shapes[name.split('_')[1]]&&v.every(Number.isFinite),'invalid '+name);
     clock+=12
   }
   // Exercise the individual signatures and verify that each rig submitted to
   // the character renderer is a real shape with finite transforms.
   const any=(...args)=>assert(args.flat(3).every(v=>typeof v!=='number'||Number.isFinite(v)),'non-finite');
   let casts=0;
   for(const m of Orders.folk){
     stand(m.x,m.y-1.5,m.z);
     assert(Orders.action()&&m.last===clock,'wrong NPC '+m.name);
     clock+=1.56;
     const eye=add(hero.p,[0,-9.5,2.1],1);
     forward=unit(add(hero.p,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
     let runes=0;
     Orders.draw(clock,hero,eye,(id,...args)=>{assert(shapes[id],id);any(...args)},any,(id,...args)=>{assert(shapes[id],id);any(...args);runes++},any,any);
     assert(runes>0,'missing art '+m.name);casts++;clock+=10
   }
   return {count,casts,steps,hamlets:Estates.hamlets.length,forms:Orders.groups.length}
 }));
 await run(()=>{const m=Orders.groups[6].leader;stand(m.x,m.y-4,m.z)});
 await press('l');await run(()=>{stepOrder(84);drawOrder()});
 await check(()=>Orders.focus(hero)>.9);
 await press('l');await check(()=>Frontier.target===Orders.groups[6].arena);
 await run(()=>{const m=Orders.groups[0].guardian;stand(m.x,m.y-6,m.z)});
 await press('l');await check(()=>Orders.trial?.hp===7);
 await run(()=>{stepOrder(73);drawOrder()});await check(()=>Orders.trial?.aim?.length>0);
 await run(()=>{stepOrder(365);drawOrder()});
 await check(()=>Orders.trial.help?.m===Orders.groups[6].leader&&!Orders.trial.ally);
 await run(()=>stepOrder(445));await check(()=>!Orders.trial&&!Orders.wins);
 await press('l');await run(()=>{stepOrder(77);stepOrder(43,['KeyS']);stepOrder(14)});
 await check(()=>Orders.trial.shield===3);
 await run(()=>{const b=Orders.trial.b;stand(b.x,b.y-45,b.z)});
 await check(()=>!Orders.trial);
 await run(()=>{const b=Orders.groups[0].guardian;stand(b.x,b.y-4,b.z);window.cash=market.player.money});
 await press('l');await press('j');await run(()=>stepOrder(32));await check(()=>Orders.trial.hp===6);
 await press('r');await run(()=>stepOrder(162));await check(()=>Orders.trial.hp===2&&Orders.trial.phase===1);
 await run(()=>stepOrder(324));await check(()=>Orders.trial.hp===2);
 await run(()=>{const b=Orders.trial.b;stand(b.x,b.y-17,b.z)});
 await press('2');await run(()=>stepOrder(33));
 await check(()=>!Orders.trial&&market.player.money===window.cash+43&&Orders.wins===1);
 await boot('truc-anh&den=boss');
 await press('l');await check(()=>!Orders.trial&&Orders.wins===1);
 await p.setViewportSize({width:390,height:790});await press('F2');
 await p.selectOption('#lineageFilter','clans');
 await p.locator('#destinations button').last().click();await p.click('#follow');
 await check(()=>Frontier.target===Orders.places.filter(o=>o.cat==='clans').at(-1));
 assert.deepEqual(errors,[]);console.log('audience, boss phases, evasion, defeat, reset, victory, save, mobile map passed')
}finally{await browser.close()}
