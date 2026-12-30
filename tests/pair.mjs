// Serve the two independent checkouts over HTTP. Each measurement ends in a GPU readback.
import {chromium} from 'playwright-core';
const [oldUrl,newUrl,executablePath]=process.argv.slice(2);
const b=await chromium.launch({headless:true,executablePath,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try {
 const pages=[],report={chromium:b.version(),samples:[]};
 for(const url of [oldUrl,newUrl]){
    const p=await b.newPage({viewport:{width:640,height:360}});
    await p.addInitScript(()=>{
       localStorage.setItem('LacVanTong.ThienNam.graphics.v2','0');
       const cb=requestAnimationFrame.bind(window);
       window.requestAnimationFrame=f=>f.name==='render'?0:cb(f)
    });
    await p.goto(url,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>typeof ready!=='undefined'&&ready&&hero,null,{timeout:75000});
    if(await p.evaluate(()=>typeof Fate!=='undefined'&&Fate.mode)){
       await p.click('[data-f=start]');
       // A new untrained role cannot select the Vân Đài waypoint.
       await p.evaluate(()=>Object.assign(Fate.data,{step:3,tier:15,exam:'Nội môn'}))
    }
    report.renderer=await p.evaluate(async()=>{
       if(typeof SkyVault!=='undefined')await SkyVault.settled();
       const ext=gl.getExtension('WEBGL_debug_renderer_info'),px=new Uint8Array(4);
       window.frameCost=()=>{
          const t=performance.now();
          moveHero(.025,new Set(),clock+=.025);render(performance.now());
          gl.readPixels(4,4,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
          const cost=performance.now()-t;
          if(gl.getError()||!px[3]||(hero.p[0]>=816&&!EastView.stats.active))throw Error('No scene');
          return +cost.toFixed(1)
       };
       return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Unknown'
    });
    pages.push(p)
 }
 for(const [name,i] of [['Mộ Lan',2],['Đại Tấn',7],['Thiên Vân',8],['Vân Đài',-1]]){
    const info={name,before:[],after:[]};
    for(const p of pages)await p.evaluate(async i=>{
        goto(2);playing=false;clock=90;
        if(i>=0){await Frontier.ready();Frontier.preview(i)}
        else if(Math.hypot(hero.p[0],hero.p[1]+60)>2)throw Error('Vân Đài was not selected');
        for(let w=0;w<3;w++)frameCost()
    },i);
    for(let f=0;f<12;f++)for(let j of f%2?[1,0]:[0,1]){
       const [cost,n,w,h]=await pages[j].evaluate(()=>[frameCost(),triangles,canvas.width,canvas.height]);
       const key=j?'after':'before';
       info[key].push(cost);info[key+'Triangles']=n;
       if(w!==480||h!==270)throw Error('Unexpected viewport '+w+'x'+h)
    }
    report.samples.push(info)
 }
 console.log(JSON.stringify(report,null,1))
}finally{await b.close()}
