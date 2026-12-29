// Serve the repository via HTTP. Usage: node tests/elemental.mjs <url> [chromium-path]
// The existing suite checks keys/cooldowns. This suite additionally compares
// the active WebGL framebuffer immediately before and after the new pass.
import {chromium} from 'playwright-core';
import {checkSkills} from './skills.mjs';
import assert from 'node:assert/strict';
const [url='http://127.0.0.1:8000/', executablePath]=process.argv.slice(2);
const browser=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try {
  const p=await browser.newPage({viewport:{width:480,height:288}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('Elemental /'))errors.push(m.text())});
  p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
  const controls=await checkSkills(p,url);
  assert.equal(controls.length,33);
  console.log('Controls, motion and cooldowns',controls.length);
  await p.evaluate(async()=>{
    await Frontier.ready();
    selectQuality(0);
    await SkyVault.settled();
    const original=Elemental.draw;
    let diff=0,signature=0;
    const read=()=>{
      const data=new Uint8Array(canvas.width*canvas.height*4);
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      return data
    };
    Elemental.draw=(...args)=>{
      const a=read();
      if(!original(...args))return false;
      const b=read();
      for(let i=0;i<b.length;i+=4){
        const d=Math.abs(b[i]-a[i])+Math.abs(b[i+1]-a[i+1])+Math.abs(b[i+2]-a[i+2]);
        if(d>=4){diff++;signature=(signature+d*(1+i))>>>0}
      }
      return true
    };
    window.measure=()=>{
      diff=signature=0;
      playing=false;
      render(performance.now());
      return {diff,signature,err:gl.getError(),tier:Elemental.tier,...Elemental.stats}
    };
    window.resetStage=()=>{
      clock+=35;placeHero(2);Frontier.preview(2);
      hero.p=[2320,3720,30.021];hero.heading=hero.yaw=0;hero.tilt=.18;hero.viewZ=30.021;
      hero.flying=false;hero.air=0;hero.floor=30;playing=true;hud()
    };
  });
  const cases=[['2',41],['3',52],['4',79],['5',65],['6',69],['7',45],
               ['x',34],['z',6],['Space',9],['j',12],['r',120]];
  const validate=(frame,tier)=>{
    assert.equal(frame.programs,11);assert.equal(frame.tier,tier);
    assert.equal(frame.err+frame.errors+frame.skipped,0);
    assert.ok(frame.instances>=frame.draws&&frame.draws>0&&frame.draws<=11);
    assert.ok(frame.diff>=10,'No visible change '+JSON.stringify(frame))
  };
  let tested=0;
  for(const tier of [0,1,2]){
    await p.evaluate(tier=>{
      const b=document.querySelectorAll('#effectsQuality button')[tier];
      if(Seals.level()!==tier)b.click();
      if(Seals.level()!==tier)throw Error('Bad tier '+tier)
    },tier);
    for(const [key,ticks] of cases){
      await p.evaluate(()=>resetStage());
      if(key==='z'||key==='Space'){
        await p.keyboard.press('Space');
        await p.evaluate(()=>advance(27))
      }
      await p.keyboard.press(key);
      const data=await p.evaluate(([key,ticks])=>{
        const frames=[];
        advance(ticks);frames.push(measure());
        advance(4);frames.push(measure());
        if(key==='r'){advance(235);frames.push(measure());advance(50);frames.push(measure())}
        playing=true;return frames
      },[key,ticks]);
      for(const v of data)validate(v,tier);
      assert.notEqual(data[0].signature,data[1].signature,'Frozen '+key);
      if(key==='x'||key==='z')await p.keyboard.press('x');
      const end=await p.evaluate(()=>{
        advance(670);return measure()
      });
      assert.equal(end.instances+end.err+end.draws+end.diff,0,'Lingering '+key);
      console.log(tier,key,'pixels',data.map(f=>f.diff).join('/'),'draws',data[0].draws,'end',end.instances);
      tested++
    }
  }
  await p.setViewportSize({width:390,height:844});
  await p.evaluate(()=>resetStage());
  for(const key of ['2','3','4','5','6','7']){
    await p.keyboard.press(key);
    await p.evaluate(()=>advance(15));
  }
  const combo=await p.evaluate(()=>[measure(),hero.arts.length]);
  validate(combo[0],2);
  assert.equal(combo[1],6);
  console.log('Portrait viewport, overlapping casts',combo);
  assert.deepEqual(errors,[]);
  console.log('Elemental OK',tested);
}finally{await browser.close()}
