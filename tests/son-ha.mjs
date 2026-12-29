// Run in a fresh context. Never touch a real player's save or workshop files.
export async function mountain(p,url){
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.addInitScript(()=>{
    localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
    const f=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=cb=>cb.name==='render'?0:f(cb)
 });
 await p.setViewportSize({width:456,height:271});
 await p.goto(url+'?xuong',{waitUntil:'domcontentloaded'});
 const download=p.waitForEvent('download',{timeout:90000});
 await p.click('#getRig',{timeout:75000});
 const rig=await download;
 await p.setInputFiles('#workshop input',await rig.path());
 await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero,null,{timeout:75000});
 const results=await p.evaluate(async()=>{
    await Frontier.ready();playing=false;clock=112;night=.225;
    const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
    const px=new Uint8Array(4),reports=[];
    const draw=()=>{
       render(performance.now());
       gl.readPixels(8,9,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
       assert(!gl.getError(),'WebGL');
       assert(px[3]>0,'Blank frame')
    };
    const choose=(id,v)=>{
       const el=document.getElementById(id);
       el.value=v;el.dispatchEvent(new Event('change'));
       assert(el.value===String(v),id)
    };
    for(const q of [0,1,2,3,0]){
       selectQuality(q);await SkyVault.settled();
       const {maps,decoding}=SkyVault.status();
       assert(maps.length===(q<2?2:3)&&!decoding,'Atlas '+q);
       Frontier.preview(7);
       draw();assert(!!Cinema.size===!!q,'Framebuffer '+q);
       reports.push([q,...maps.map(m=>m[0])])
    }
    const names=[],samples=[];
    for(let i=1;i<=6;i++){
       choose('linh-thu',i);Frontier.preview(2);hero.zoom=9;draw();
       const stats=Familiars.stats;
       assert(stats.ready&&stats.selected===i&&stats.partCount>4,'Rig '+i);
       const posture=t=>{
          const shot=heroCamera(1.6,.25);
          const data=pose(hero,t,shot.eye,right,up,.25,1).guard;
          const parts=Object.entries(data).filter(([k])=>k.startsWith('36_ling'));
          assert(parts.length>1&&parts.every(([,m])=>m.every(Number.isFinite)),'Bones '+i);
          return parts.map(([,m])=>m.join(',')).join(';')
       };
       assert(posture(clock)!==posture(clock+.31),'Motion '+i);
       names.push(document.getElementById('linh-thu').selectedOptions[0].text)
    }
    choose('linh-thu',0);
    for(let i=0;i<12;i++){
       Frontier.preview(i);choose('east-weather',i%7);
       moveHero(.026,new Set(),clock+=.26);draw();
       assert(EastView.stats.active>0&&Frontier.weather()===i%7,'Region '+i);
       samples.push([i,EastView.stats.active,triangles])
    }
    for(const i of [25,33]){
       placeHero(i);land(i);moveHero(.024,new Set(),clock+=.24);draw();
       assert(offshore&&triangles>0,'Offshore '+i);
       samples.push([i,hero.p,triangles])
    }
    placeHero(2);land(2);moveHero(.025,new Set(),clock+=42);
    assert(EastView.stats.active==null,'Chunks retained');
    await Frontier.ready();Frontier.preview(8);draw();
    assert(EastView.stats.active>0,'Reload');
    return {reports,names,samples}
 });
 if(errors.length)throw Error(errors.join('\n'));
 return results
}
