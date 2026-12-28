// Provide a new Playwright page and a URL served from the repository root.
// Only the frame scheduler is frozen. Keys are sent to the real game handlers.
export async function checkSkills(page,url){
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='render'?0:raf(fn);
 });
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero,null,{timeout:75000});
 await page.evaluate(()=>{
    window.advance=(n,keys=[])=>{
      const pressed=new Set(keys);
      for(let i=0;i<n;i++){clock+=.025;moveHero(.025,pressed,clock)}
    };
    window.sample=(which)=>{
      const shot=heroCamera(1.6,.45),eye=shot.eye;
      forward=unit(add(shot.target,eye,-1));right=unit(cross(forward,Z));up=unit(cross(right,forward));frustum(eye,1.2,2);
      const {guard,list}=pose(hero,clock,eye,right,up,.45,1);
      for(const group of [guard,list]){
        let count=0;
        for(const [name,v] of Object.entries(group)){
          count+=v.length;
          if(!shapes[name.split('_')[1]]||v.some(x=>!Number.isFinite(x)))throw Error('Invalid batch '+name)
        }
        if(count>heroBatch.length)throw Error('Budget '+count)
      }
      return (list[which]||guard[which]||[]).join(',')
    };
    $('#load').hidden=true;$('#hint').hidden=true;
 });
 const cases=[
    ['2','1_spirit',25,5],['3','2_artBolt',36,6],['4','3_crag',40,7],
    ['5','3_frost',49,6],['6','3_petal',33,13],['7','3_bud',41,15],
    ['x','9_feathers',22],['z','2_rift',4],['Space','3_crag',11],
    ['j','2_moon',8],['r','2_tablet',130]
 ];
 const checked=[];
 for(const q of [0,1,2]){
   await page.evaluate(q=>{
     selectQuality(q); if(Seals.level()!==q)throw Error('VFX override in fresh context');
   },q);
   for(const [key,mesh,ticks,cd] of cases){
     await page.evaluate(()=>{clock+=35;goto(2);hero.tilt=0;playing=true;hud()});
     if(key==='Space'||key==='z'){
       await page.keyboard.press('Space');await page.evaluate(()=>advance(27))
     }
     await page.keyboard.press(key);
     await page.evaluate(([key,mesh,ticks,cd])=>{
       if(cd){
         if(hero.arts?.[0]?.i!==Number(key)-2)throw Error(key+' blocked');
         const meter=document.querySelectorAll('#artPanel em')[Number(key)-2];
         if(Number(meter.textContent)!==cd)throw Error('Cooldown '+key);
       }
       advance(ticks);
       if(key==='Space'&&hero.flying)throw Error('No landing');
       if(key==='z'&&Math.abs(hero.cool-1.45)>.001)throw Error('Blink cooldown');
       if(key==='r'&&sample('1_spirit').split(',').length!==72*16)throw Error('Sword count');
       const a=sample(mesh);if(key==='2'&&a.split(',').length<18*16)throw Error('Volley missing');advance(3);const b=sample(mesh);
       if(!a||!b||a===b)throw Error('No animation '+key)
     },[key,mesh,ticks,cd]);
     if(key==='x')await page.keyboard.press('x');
     await page.evaluate(([key,mesh])=>{
       advance(652);hud();
       if((key!=='2'&&sample(mesh))||hero.arts?.length||hero.blink>=0||hero.cast>=0||hero.attack>=0||hero.cool||gl.getError())throw Error('Lingering skill '+key)
     },[key,mesh]);
     checked.push([q,key]);
   }
 }
 await page.evaluate(()=>{
   goto(2);advance(19,['KeyW']);const walk=sample('40_thigh1');
   advance(18,['KeyW','ShiftLeft']);const running=sample('40_thigh1');
   if(walk===running||KiemTu.rig(hero).fast<.5)throw Error('Walk/run');
   advance(80);if(KiemTu.rig(hero).f>.01)throw Error('Spring not settled');
   const idle=sample('40_body');advance(10);if(sample('40_body')===idle)throw Error('Idle');
   practice();advance(70);if(hero.focus<.95)throw Error('Meditation');
   practice();advance(70);takeFlight();advance(9);
   if(!hero.launch||!sample('46_spirit'))throw Error('Jump / sword flight');
   advance(20);takeFlight();advance(27);
   for(let i=0;i<3;i++){slash();if(KiemTu.rig(hero).combo!==i)throw Error('Combo');advance(21)}
   clock+=30;Arts.cast(0);advance(16);Arts.cast(5);hud();
   if($('#artPanel em').textContent!=='1.1')throw Error('Hồi Xuân')
 });
 if(errors.length)throw Error(errors.join('\n'));
 return checked
}
