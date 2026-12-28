// Call in a fresh, disposable Chromium context with its own storage.
export async function journey(p,url,photo){
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
    const old=requestAnimationFrame;
    window.requestAnimationFrame=f=>f.name==='render'?0:old.call(window,f)
 });
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero);
 const check=async fn=>{const result=await p.evaluate(fn);if(!result)throw Error(String(fn))};
 await p.evaluate(async()=>{await Frontier.ready();$('#load').hidden=true;$('#hint').hidden=true;playing=true});
 await p.keyboard.press('F2');
 await check(()=>$('#explore').open);
 if(photo)await photo('atlas');
 await p.locator('#destinations button').nth(2).click();
 await p.locator('#follow').click();
 await check(()=>Frontier.target?.x===2320);
 await p.keyboard.press('o');
 await check(()=>Math.abs(hero.yaw-Math.atan2(hero.p[0]-2320,3760-latitude()))<.001);
 const result=await p.evaluate(()=>{
   const assert=(v,m)=>{if(!v)throw Error(m)};
   const put=(x,y,z,f=false)=>{
     Object.assign(hero,{p:[x,y,z+.021],viewZ:z,floor:z,flying:f,yaw:0,heading:0,cast:-1,drop:false,step:0});
     clock+=.2;Frontier.tick(hero,.02)
   };
   const forward=(dx,dy,n)=>{let ok=0;for(;ok<n&&slide(dx,dy);ok++);return ok};
   let qa={};
   put(812,-136,-52.5);
   qa.seam=forward(.13,0,1040);
   assert(qa.seam===1040,'Valley approach '+qa.seam+' at '+hero.p);
   put(814,-110,282,true);
   for(let i=0;i<19;i++)moveHero(.05,new Set(['KeyD','ShiftLeft']),clock+=.05);
   assert(hero.p[0]>836&&!offshore,'flight into east');
   hero.p=[817,4800,290];slide(-.1,0);hero.p[0]=815.99;crossing(hero);
   assert(offshore&&latitude()===4800,'west to north sea');
   hero.p[0]=817;crossing(hero);assert(!offshore&&latitude()===4800,'east after sea');
   put(7744,1542,26.12);
   qa.stairs=forward(0,.12,224);assert(hero.p[2]>36,'stairs '+hero.p);
   put(7744,1487,26.12);qa.gate=forward(0,.12,147);assert(qa.gate===147,'gate '+hero.p);
   put(7752,1487,26.12);assert(forward(0,.12,147)<45,'gate wall');
   put(7810,1352,26.12);qa.bridge=forward(.12,0,368);assert(qa.bridge>365&&!hero.flying,'bridge '+hero.p);
   put(8577,4812,148);qa.climb=forward(0,.12,913);assert(qa.climb===913&&hero.p[2]>193,'climb '+hero.p);
   const fly=(i)=>{Frontier.preview(i);clock+=1;moveHero(.016,new Set(),clock);updateRegion();lastMap=-Infinity;updateCompass()};
   for(let i=0;i<12;i++){
      fly(i);const s=RangeLand.sites[i];assert($('#here').textContent.startsWith(s[0]),'zone '+i);
      const o=pose(hero,clock,hero.p,X,Z,.1,1);
      for(const a of Object.values(o.guard))assert(!a.some(x=>!Number.isFinite(x)),'bad vertices '+i)
   }
   const visit=m=>put(m.x,m.y,m.z);
   const find=(type,i)=>Provinces.marks.find(m=>m.type===type&&m.index===i);
   visit(find('guide',2));assert(Frontier.action()&&Frontier.target.quest===2,'guide');
   let m=Frontier.target,b=market.player.bag[1],cash=market.player.money;
   visit(m);assert(Frontier.action()&&market.player.bag[1]===b+1&&market.player.money===cash+18&&Frontier.gone(m.id),'harvest');
   visit(find('shop',6));assert(Frontier.action()&&market.player.money<cash+18,'trade');
   visit(find('guide',10));Frontier.action();m=Frontier.target;
   put(m.x,m.y-4,m.z);
   for(let j=0;j<5;j++){hero.attack=-1;slash();for(let i=0;i<10;i++)moveHero(.08,new Set(),clock+=.08)}
   assert(Frontier.gone(m.id),'boss');
   visit(find('portal',1));visit(find('portal',2));assert(Frontier.action()&&hero.p[0]<2000,'portal');
   goto(2);assert(hero.place===2&&!offshore&&Frontier.target===null,'return');
   const saved=JSON.parse(localStorage.getItem('LacVanTong.east.v1'));
   assert(saved.done[2]&&saved.done[10]&&localStorage.getItem(ledgerKey)&&localStorage.getItem(daoKey),'save');
   qa.marks=Provinces.marks.length;qa.actors=Provinces.actors.length;qa.balance=market.player.money;return qa
 });
 await p.evaluate(()=>{selectQuality(3);openPanel()});
 await check(()=>chosenQuality===3&&quality===2&&$('#tier3').getAttribute('aria-pressed')==='true');
 await p.selectOption('#east-weather','6');await p.click('#qclose');
 await p.setViewportSize({width:390,height:844});
 await p.locator('#eastMap').click({timeout:3000});
 await check(()=>$('#explore').open);
 if(photo)await photo('phone');
 await p.keyboard.press('Escape');await p.keyboard.press('m');
 await check(()=>$('#atlas').open);
 await p.locator('#eastButton').click();await check(()=>$('#explore').open);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero);
 const reloaded=await p.evaluate(()=>[market.player.money,chosenQuality,$('#east-weather').value]);
 if(reloaded[0]!==result.balance||reloaded[1]!==3||reloaded[2]!=='6'||errors.length)throw Error(JSON.stringify({reloaded,errors}));
 return result
}
