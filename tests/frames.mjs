// GPU confirmation for all eleven controls. Run alongside tests/check.mjs.
import {chromium} from 'playwright-core';
const [url='http://127.0.0.1:8000/',executablePath]=process.argv.slice(2);
const browser=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const page=await browser.newPage({viewport:{width:640,height:400}});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.addInitScript(()=>{
    const cb=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='render'?0:cb(f)
 });
 await page.goto(url,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero,null,{timeout:75000});
 await page.evaluate(async()=>{
    selectQuality(1);
    await Promise.all([Frontier.ready(),SkyVault.settled()]);
    $('#load').hidden=true;$('#hint').hidden=true;
    window.stepTest=n=>{for(let i=0;i<n;i++)moveHero(.025,new Set(),clock+=.025)};
    window.frameTest=()=>{
       playing=false;render(performance.now());
       const bytes=new Uint8Array(32*32*4);
       gl.readPixels(canvas.width>>1,canvas.height>>1,32,32,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
       const e=gl.getError();
       if(e||!Cinema.size||!EastView.stats.active||!bytes.some((x,i)=>i%4!==3&&x>1))throw Error('Frame '+e);
       return triangles
    };
 });
 for(const [key,ticks] of [['2',54],['3',37],['4',61],['5',42],['6',67],['7',39],['x',21],['z',6],['Space',11],['j',7],['r',125]]){
    await page.evaluate(()=>{
       clock+=35;placeHero(2);Frontier.preview(2);
       hero.p=[2320,3720,30.021];hero.heading=hero.yaw=0;hero.tilt=.18;hero.viewZ=30.021;
       hero.flying=false;hero.air=0;hero.floor=30;playing=true;hud()
    });
    if(key==='z'||key==='Space'){
       await page.keyboard.press('Space');await page.evaluate(()=>stepTest(27))
    }
    await page.keyboard.press(key);
    console.log(key,await page.evaluate(ticks=>{
       stepTest(ticks);const a=frameTest();
       stepTest(4);const b=frameTest();
       stepTest(654);if(hero.arts?.length||hero.blink>=0||hero.cast>=0||hero.attack>=0)throw Error('Unfinished skill');
       return [a,b,frameTest()]
    },ticks));
 }
 if(errors.length)throw Error(errors.join('\n'))
}finally{await browser.close()}
