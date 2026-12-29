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
          if(!shapes[key.split('_')[1]]||!v.every(Number.isFinite))throw Error('Invalid mesh '+key+' '+Chronicle.current()?.id)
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
 const begin=async()=>{
   await boot();await p.click('[data-f="start"]');
   await run(async()=>{
      await Frontier.ready();await SkyVault.settled();
      window.reach=()=>{
         const m=Chronicle.target;
         offshore=!Spirit.active&&m.y>4202&&m.x<816;
         const q=[m.x,m.y-(offshore?5100:0),m.z+.021];
         Object.assign(hero,{p:q,origin:q.slice(),viewZ:q[2],yaw:0,heading:0,tilt:.12,zoom:6,
           flying:true,air:1,cast:-1,attack:-1,drop:false,wings:false,meditating:false,arts:[]});
         clock+=12;steps(4)
      };
      steps(4)
   });
   await key('F6');await btn('open');await check(()=>Fate.open&&!document.querySelector('[data-ink=ink-0]'));await key('Escape');
   await run(()=>{
     Object.assign(Fate.data,{step:3,tier:23,merit:22,exam:'Nội môn',choice:'give'});dao.stage=3;
     Object.assign(market.player,{money:130,bag:[23,20,25,0]});steps(3)
   })
 };
 for(const path of [0,1]){
   if(path)await p.addInitScript(()=>{if(!sessionStorage.secondRoute){localStorage.clear();sessionStorage.secondRoute=1}});
   await begin();
   for(let i=0;i<13;i++){
     const o=await run(()=>Chronicle.current()?.id||'');
     if(!o)break;
     if(o==='witness'){
       await run(async()=>{dao.stage=6;dao.xp=0;await Spirit.enter();Spirit.data.step=5});
       await p.waitForFunction(()=>Spirit.active&&!Spirit.busy)
     }
     const val=o==='bell'||o==='seal'?1-path:path;
     await key('F10');await btn('guide');
     if(o==='plains'){
        await run(()=>{
           const {data:d}=Chronicle;hero.p=[0,10,130];steps(50);
           if(d.progress)throw Error('Courier advanced away from escort');
           let i=0;
           for(;i<4900&&d.progress<1;i++){
             const m=Chronicle.target;
             hero.p=[m.x,m.y-2,m.z];hero.viewZ=m.z;hero.meditating=false;steps(2);
             if(i===48)inspectDraw()
           }
           if(d.progress!==1)throw Error('Escort did not arrive '+d.progress)
        })
     }
     await run(()=>{reach();inspectDraw()});
     if(['bell','oath'].includes(o))await key('l');
     if(['echo','cross','after'].includes(o)){await key('k');await run(()=>steps(173))}
     if(o==='passage'&&path){await key('5');await run(()=>steps(58))}
     if(o==='seal'){await key('r');await run(()=>{steps(76);inspectDraw();steps(414)})}
     await key('F10');await btn(o+'-'+val);
     if(o==='ink'){await btn('undo');await check(()=>!Chronicle.benefit('ink',0));await btn(o+'-'+val)}
     const res=await run(()=>[Chronicle.target.name,document.querySelector('.fMail')?.textContent,Chronicle.data.marks,hero.p]);
     if(!await p.locator('[data-ink=sign]').count())throw Error(o+' '+JSON.stringify(res));
     await btn('sign');await key('Escape');
     const count=await run(()=>Object.keys(Chronicle.data.choices).length);
     assert.equal(count,i+1);console.log(path,o,res[0],val)
   }
   const expected=path?11:12;
   await check(()=>!Chronicle.current());
   assert.equal(await run(()=>Object.keys(Chronicle.data.choices).length),expected);
   assert.equal(await run(()=>Travel.fee(Travel.list[10])),path?48:56);
   await run(()=>{steps(3);snapshot();savePath()});await boot();
   await p.setViewportSize({width:390,height:820});await key('F10');
   await check(()=>!Chronicle.current()&&Fate.open&&$('#fBook').scrollWidth<=$('#fBook').clientWidth+1&&$('#fBook').textContent.includes('Quyết định'));
   await key('Escape');
   await run(()=>{if(Spirit.active)Spirit.leave()});await p.setViewportSize({width:1090,height:742})
 }
 assert.deepEqual(errors,[]);console.log('Two routes, hidden correspondence, transfers, realm boundary, VFX and phone passed')
}finally{await b.close()}
