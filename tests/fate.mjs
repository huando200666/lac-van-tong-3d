// Play through both independent slots in a clean browser. Prepared XP, story and late-game gate values
// are used to exercise every gate without waiting for the full meditation time.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const b=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const p=await b.newPage({viewport:{width:1040,height:720}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.addInitScript(()=>{
    localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
    const raf=window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='render'?0:raf(f);
    window.stepTest=(n,...k)=>{const keys=new Set(k);for(let j=0;j<n;j++)moveHero(.025,keys,clock+=.025)};
    window.defend=(win=true)=>{
       let n=0;while(Heaven.trial&&++n<2600){
         stepTest(1);if(win&&Heaven.trial?.aim&&!Heaven.trial.guarded)practice()
       }
       if(Heaven.trial)throw Error('trial timed out');
    };
    window.inspectPose=()=>{
       const cam=heroCamera(1.6,.27),eye=cam.eye;
       forward=unit(add(cam.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
       const {guard}=pose(hero,clock,eye,right,up,.44,1);
       for(const [name,v] of Object.entries(guard))if(!shapes[name.split('_')[1]]||!v.every(Number.isFinite))throw Error('VFX '+name)
    }
 });
 const run=(f,v)=>p.evaluate(f,v),key=k=>p.keyboard.press(k),btn=a=>p.click('[data-f="'+a+'"]',{timeout:5000});
 const check=async f=>assert(await run(f),String(f));
 const boot=async (suffix='?phamnhan=1')=>{
   await p.goto(url+suffix,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&!Spirit.busy,null,{timeout:95000});
   await run(()=>{$('#hint').hidden=$('#load').hidden=true})
 };
 await boot('');
 await run(()=>{dao.stage=3;dao.xp=385;dao.learned=[4,12];market.player.money=347;savePath()});
 await key('F6');await check(()=>Fate.open&&$('#fBook a').href.includes('phamnhan'));
 await boot();
 await check(()=>Fate.open&&Fate.title()==='Phàm Nhân');
 await btn('o1');await btn('r1');await btn('start');
 await check(()=>Fate.data.root===1&&Fate.data.origin===1&&market.player.money===0&&market.player.bag.every(n=>!n)&&!Races.state.essence);
 for(const k of ['x','z','r','2','8','Space'])await key(k);
 await run(()=>stepTest(6,'KeyE'));
 await check(()=>hero.cast<0&&!hero.flying&&!hero.wings&&!hero.arts?.length&&!Races.activeSkill);
 await key('l');await run(()=>stepTest(40,'KeyW'));await check(()=>Fate.data.step===1&&!$('#fQuick').hidden);
 for(let i=0;i<3;i++){await key('j');await run(()=>stepTest(35))}
 await check(()=>Fate.data.step===2);await run(()=>stepTest(24,'KeyW'));await key('l');
 await check(()=>Fate.open);await btn('give');
 await check(()=>market.player.bag[0]===2&&market.player.bag[2]===1&&Fate.full()&&Fate.data.choice==='give');
 await key('k');await run(()=>stepTest(185));await check(()=>Fate.title()==='Luyện Thể');
 await key('k');await run(()=>stepTest(109));await key('Enter');await run(()=>stepTest(200));
 await check(()=>Fate.full()&&Fate.data.breaths===1);await key('k');await run(()=>stepTest(185));
 await check(()=>Fate.title()==='Luyện Khí tầng 1');
 await key('F6');await btn('retreat');await check(()=>Fate.data.years===1&&Fate.xp()>0);
 await run(()=>{savePath()});await boot();await check(()=>Fate.data.tier===2&&Fate.data.origin===1&&Fate.data.breaths===1&&market.player.bag[2]===0);
 console.log('Separate slot, opening tasks, training, skill locks, branch, retreat and reload passed');
 await run(()=>{stepTest(74,'KeyW');stepTest(74,'KeyS')});
 for(let i=2;i<23;i++){
   await run(()=>{learn(2000);stepTest(1)});
   if(i===4){
     await key('k');await check(()=>Fate.open&&!Fate.data.exam);await btn('study1');
     await check(()=>Fate.data.exam==='Nội môn'&&Fate.data.manual==='Thiết Cốt');
   }
   if(i===14){
     await key('F6');await btn('guard');await check(()=>Fate.data.guard===1);
     await key('k');await check(()=>Heaven.trial.shields===6);
     await run(()=>defend(false));await check(()=>Fate.data.injury===1&&Fate.full()&&!Fate.data.guard);
     await key('F6');await btn('heal');await check(()=>Fate.data.injury===0)
   }
   if(i===22){
     await key('F6');await btn('quiet')
   }
   await key('k');await run(()=>{defend();stepTest(29);inspectPose();stepTest(220)});
   const result=await run(()=>[Fate.data.tier,Fate.need(),Fate.open,hero.notice]);
   assert.equal(result[0],i+1,JSON.stringify(result))
 }
 console.log('23 early transitions, school, injury, shield, retry and VFX passed');
 await check(()=>!Fate.early()&&Fate.title()==='Nguyên Anh sơ kỳ');
 await key('F3');await check(()=>Journal.open);await key('Escape');
 await run(()=>{dao.stage=2;dao.xp=cost[2];Fate.data.calm=75});
 await key('k');await check(()=>Fate.open);await btn('heart');await run(()=>stepTest(8));
 const order=await run(()=>$('#fHeart strong').textContent.split('　·　').map(k=>['Sơn','Nguyệt','Hải'].indexOf(k)));
 await run(()=>stepTest(128));
 for(const j of order)await p.click('#fHeart [data-i="'+j+'"]');
 await check(()=>Fate.data.heart===1&&!Fate.testing);
 await key('k');await run(()=>{defend();stepTest(210)});await check(()=>dao.stage===3);
 console.log('Heart trial and Hóa Thần passed');
 await run(()=>{dao.stage=5;dao.xp=1200;stepTest(1)});
 await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
 await key('k');await check(()=>Fate.open&&Fate.need().includes('Linh Giới'));await btn('close');
 // Check the late gates separately from the full quest in spirit.mjs.
 await run(()=>{Spirit.data.step=7;const s=SpiritLand.sites[11];hero.p=[s.x,s.y-4,s.z+.021];stepTest(40);Fate.data.calm=80});
 await key('F6');await btn('law');await check(()=>Fate.data.laws===1);
 const ranks=await run(()=>{
    const order=[];
    for(let n=0;n<16&&cost[dao.stage];n++){
       Fate.data.heart=17;Fate.data.laws=15;learn(cost[dao.stage]);practice();
       if(!Heaven.trial&&!Heaven.bloom)throw Error('No promotion at '+dao.stage+' '+Fate.need());
       defend();stepTest(61);inspectPose();stepTest(550);order.push(Fate.title());
    }
    savePath();return order
 });
 console.log('Late trials and promotion VFX',ranks);
 assert(ranks.includes('Độ Kiếp')&&ranks.at(-1)==='Chí Tôn');
 await boot('');await check(()=>!Fate.mode&&dao.stage===3&&dao.xp===385&&market.player.money===347&&dao.learned.join()==='4,12');
 await p.setViewportSize({width:393,height:852});await boot();
 await check(()=>Spirit.active&&Fate.title()==='Chí Tôn');
 await key('F6');await check(()=>Fate.open&&$('#fBook').scrollWidth<394);
 assert.deepEqual(errors,[]);
 console.log('Both slots preserved, including endgame and mobile profile')
}finally{await b.close()}
