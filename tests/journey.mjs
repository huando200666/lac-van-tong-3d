// Run in a clean browser context with Playwright and a static HTTP server.
// node tests/journey.mjs http://127.0.0.1:8812/game/ /tmp/chromium
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const [url='http://localhost:8000/',executablePath]=process.argv.slice(2);
const browser=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']});
try {
 const p=await browser.newPage({viewport:{width:960,height:610}});
 const errors=[];
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await p.addInitScript(()=>{
   localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=f=>f.name==='render'?0:raf(f)
 });
 const run=(fn,v)=>p.evaluate(fn,v),key=k=>p.keyboard.press(k);
 const check=async fn=>assert(await run(fn),String(fn));
 const boot=async()=>{
   await p.goto(url+'?truyen=1',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero&&Journal.open,null,{timeout:95000});
   await run(async()=>{
     await Frontier.ready();await SkyVault.settled();
     $('#load').hidden=true;
     window.skip=(frames,keys=[])=>{
       for(let i=0;i<frames;i++)moveHero(.025,new Set(keys),clock+=.025)
     };
     // Only the trip between encounters is shortened. Use the actual collision
     // frames, interactions, spells, combat clock, and tier gates at each site.
     window.arrive=(m,offset=0)=>{
       offshore=m.y>4202&&m.x<816;
       const p=[m.x,m.y-(offshore?5100:0)-offset,m.z+.021];
       Object.assign(hero,{p,origin:p.slice(),viewZ:p[2],yaw:0,heading:0,tilt:.12,zoom:6,
         flying:true,air:1,cast:-1,attack:-1,drop:false,wings:false,meditating:false,arts:[]});
       clock+=18;skip(2)
     };
     window.verifyPose=()=>{
       const cam=heroCamera(1.6,.31),eye=cam.eye;
       forward=unit(add(cam.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
       const {guard}=pose(hero,clock,eye,right,up,.44,1);
       for(const [name,v] of Object.entries(guard))if(!shapes[name.split('_')[1]]||!v.every(Number.isFinite))throw Error('VFX '+name);
       return guard
     };
     window.defend=()=>{
       let n=0;
       while(Heaven.trial&&n++<1800){
         skip(1);
         if(Heaven.trial?.aim&&!Heaven.trial.guarded)practice()
       }
       if(Heaven.trial)throw Error('trial timed out')
     }
   })
 };
 await boot();
 await check(()=>!playing&&Saga.task().type==='sit'&&Heaven.events.length===14);
 await p.click('[data-job="sit"]');
 await run(()=>skip(100));
 const xp=await run(()=>dao.xp);
 await key('Enter');await check(()=>hero.meditating);assert((await run(()=>dao.xp))>xp);
 await run(()=>skip(103));
 await check(()=>Saga.task().type==='pick'&&Frontier.target.quest==='story');
 await key('F3');await p.click('[data-job="go"]');
 await check(()=>Frontier.target.quest==='story'&&Frontier.target.z===18.3);
 await run(()=>{arrive(Saga.task().site);arrive(Saga.task().site,2)});
 await key('l');
 await check(()=>Saga.data.chapter===1&&Saga.data.bank>0&&dao.xp===120);
 const bank=await run(()=>Saga.data.bank);
 await key('k');await run(()=>skip(50));await check(()=>Heaven.bloom.i===1&&dao.stage===1);
 assert.equal(await run(()=>dao.xp),bank);
 await run(()=>{verifyPose();skip(150)});
 await check(()=>!Heaven.bloom);
 await key('F3');await p.click('.daoTabs button:nth-child(2)');await p.click('[data-job="hunt"]');
 await check(()=>Saga.hunt()&&Frontier.target.quest==='treasure');
 const purse=await run(()=>market.player.money);
 await run(()=>{arrive(Saga.hunt());skip(10);savePath()});
 await check(()=>Saga.data.finds===1&&!Saga.hunt());
 assert.equal(await run(()=>market.player.money),purse+32);
 await boot();await check(()=>Saga.data.chapter===1&&dao.stage===1&&Saga.data.finds===1);
 await p.setViewportSize({width:390,height:790});
 await p.click('.daoTabs button:nth-child(3)');await p.click('[data-job="demo"]');
 await check(()=>Heaven.trial.rehearse&&Heaven.trial.waves===3);
 await key('k');await check(()=>!Heaven.trial.guarded);
 await run(()=>skip(90));await p.click('#thunder button');
 await check(()=>Heaven.trial.guarded);
 const levels=await run(()=>{
   const counts=[];
   for(const q of [0,1,2]){
     selectQuality(q);
     const batch=verifyPose();
     counts.push(batch['2_thunder'].length/16)
   }
   selectQuality(0);return counts
 });
 assert(levels[0]>0&&levels[1]>levels[0]&&levels[2]>levels[1]);
 console.log('Lightning mesh counts',levels);
 await run(()=>{verifyPose();skip(155);skip(14,['KeyD']);skip(25)});
 await check(()=>Heaven.trial.dodge&&Heaven.trial.left===3);
 await run(()=>defend());
 await check(()=>!Heaven.trial&&dao.stage===1&&!Heaven.bloom);
 console.log('intro, navigation, meditation, reserve, hunt, reload, mobile guard and dodge passed');
 await run(()=>{dao.stage=2;dao.xp=cost[2];savePath()});
 await key('k');await run(()=>skip(490));
 await check(()=>dao.stage===2&&dao.xp===400&&!Heaven.trial);
 await key('k');await run(()=>{skip(2);hero.p[0]+=23;skip(2)});
 await check(()=>!Heaven.trial&&dao.xp===400);
 await key('k');await run(()=>{skip(85);practice();skip(156);practice();skip(150);skip(16,['KeyD']);skip(75)});
 await check(()=>!Heaven.trial&&dao.xp===400&&dao.stage===2);
 await key('k');await run(()=>skip(83));await key('k');await run(()=>defend());
 await check(()=>dao.stage===3&&Heaven.bloom.i===3);
 await run(()=>skip(250));
 console.log('death, leaving arena, mandatory final guard, retry passed');
 // Replay from chapter 2. Cap only XP grind, never promote directly.
 await run(()=>{dao.stage=1;dao.xp=0;savePath()});
 await p.setViewportSize({width:920,height:620});
 const visited=new Set();
 const vfx=await run(()=>Heaven.events.slice(1));
 for(let i=1;i<vfx.length;i++){
   assert(vfx[i].duration>vfx[i-1].duration&&vfx[i].radius>vfx[i-1].radius);
 }
 const data=()=>run(()=>[Saga.data.chapter,Saga.data.step,Saga.task()?.type,dao.stage,Saga.task()?.i]);
 for(let count=0;count<60;count++){
    // A large chapter reward can also fill Hóa Thần on the promotion frame.
    if(await run(()=>Spirit.busy||Spirit.active)){
       await p.waitForFunction(()=>Spirit.active&&!Spirit.busy);
       await check(()=>Spirit.leave())
    }
    const [chapter,step,type,stage,target]=await data();
    if(chapter===10)break;
    const here=chapter+'-'+step+'-'+stage;
    console.log(here,type);
    assert(!visited.has(here),'stuck '+here);visited.add(here);
    if(type==='rank'){
       if(stage<target){
         await run(()=>{learn(cost[dao.stage]);savePath()});
         if(stage===5&&await run(()=>Spirit.needsEntry())){
           await key('k');await p.waitForFunction(()=>Spirit.active);
           await check(()=>dao.stage===5&&!Heaven.trial)
         }
         await key('k');
         await run(()=>{
           defend();if(!Heaven.bloom)throw Error('no promotion');
           const e=Heaven.events[dao.stage];
           skip(Math.round(e.duration*16));
           for(const q of [0,1,2]){selectQuality(q);verifyPose()}
           selectQuality(0);skip(Math.ceil(e.duration*24)+4)
         });
         await check(()=>!Heaven.bloom&&!Heaven.trial);
         if(await run(()=>Spirit.active))await check(()=>Spirit.leave())
       }else await run(()=>skip(2));
       continue
    }
    if(type==='path'){
       await key('F3');await p.click('[data-job="thunder"]');await key('Escape');
       await check(()=>Saga.data.path==='thunder');continue
    }
    await run(type=>arrive(Saga.task().site,type==='boss'?12:type==='talk'?2:0),type);
    if(type==='talk')await key('l');
    if(type==='cast'){await key(String(target+2));await run(()=>skip(81))}
    if(type==='lotus'){await key('6');await key('k');await run(()=>skip(85))}
    if(type==='boss'){
       await key('l');await check(()=>Orders.trial);
       await key('r');await run(()=>skip(485));
       for(const k of ['2','3','4','5']){
         if(await run(()=>!Orders.trial))break;
         await key(k);await run(()=>skip(32))
       }
       await check(()=>!Orders.trial)
    }
    if(type==='seal'){await key('r');await run(()=>skip(490))}
    await run(()=>skip(10))
 }
 await check(()=>Saga.data.chapter===10&&dao.stage===13&&Orders.wins===2);
 await boot();await check(()=>Saga.data.chapter===10&&document.querySelector('#daoBook h2').textContent.includes('Song kiếm'));
 // Replace after leaving the game so its normal pagehide save can't undo the fixture.
 await p.goto(url+'README.md');await run(()=>localStorage.setItem('LacVanTong.TuVi.1',JSON.stringify({stage:5,xp:0,learned:[1,23,77]})));
 await boot();await check(()=>dao.stage===5&&cost[5]===1200&&dao.learned.join(',')==='1,23,77'&&Saga.data.chapter===0);
 await p.goto(url+'README.md');
 await run(()=>localStorage.setItem('LacVanTong.TuVi.1',JSON.stringify({stage:2,xp:315,learned:[4],journey:{chapter:2,step:2}})));
 await boot();await p.click('[data-job="wood"]');await key('Escape');
 await check(()=>Saga.data.path==='wood'&&Saga.data.chapter===3&&Saga.trainRate(hero)===5);
 await key('k');await check(()=>Heaven.trial?.left===3);
 await run(()=>defend());await check(()=>dao.stage===3&&Saga.ending().includes('hoa trắng'));
 assert.deepEqual(errors,[]);console.log('10 chapters, 2 guardians, Hư Thiên Đỉnh, 13 promotions, both saves passed')
} finally {await browser.close()}
