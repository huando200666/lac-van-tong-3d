'use strict';
// Local, non-musical effects. The four short filtered-noise transients are
// synthesized once per audio context, then replayed through a shared mixer.
const Ambience=(()=>{
 const {sin,cos,min,max,hypot,exp,PI}=Math;
 let ctx,gain,buffer,voices=[],last=-9,ritual=null,previous=null,wind=false,cue='',lastStrong=-30;
 const sounds={breath:[1.56,420,2140],spark:[.57,3610,520],storm:[1.19,665,53],wake:[.85,1580,286]};
 const palette={breath:[.44,.94,.83],spark:[1,.74,.26],storm:[.65,.62,1],wake:[.34,.83,1]};
 function unlock(){
    if(!Fate.mode||!noiseEnabled||!window.AudioContext)return;
    if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
    try{
      ctx=new AudioContext();gain=ctx.createGain();gain.connect(ctx.destination);
      buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*1.6),ctx.sampleRate);
      const a=buffer.getChannelData(0);
      for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
    }catch{ctx=null;gain=null}
 }
 function silence(){
   if(gain)gain.gain.value=0;
   for(const n of voices)n.stop();voices.length=0;cue=''
 }
 function play(id){
    if(!ctx||!gain||!everTouched||!noiseEnabled||!playing||document.hidden||clock-last<.14||voices.length>=3)return;
    const [sec,a,b]=sounds[id],t=ctx.currentTime;
    const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),vol=ctx.createGain();
    gain.gain.value=player.volume;n.buffer=buffer;
    f.type=id==='storm'?'lowpass':'bandpass';f.Q.value=.85;
    f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+sec);
    vol.gain.setValueAtTime(.0001,t);vol.gain.linearRampToValueAtTime(id==='storm'?.27:.116,t+(id==='breath'?.39:.042));
    vol.gain.exponentialRampToValueAtTime(.0001,t+sec);
    n.connect(f).connect(vol).connect(gain);
    voices.push(n);
    n.onended=()=>{n.disconnect();f.disconnect();vol.disconnect();voices=voices.filter(o=>o!==n)};
    n.start(t,0,sec);last=clock
 }
 function mark(kind){
    if(!Fate.mode||!hero||film)return;
    cue=kind;
    ritual={kind,start:clock,h:hero,world:Spirit.active,sea:offshore,p:hero.p.slice(),length:kind==='breath'?3.35:1.35}
 }
 function tick(h){
    if(ritual&&(ritual.h!==h||ritual.world!==Spirit.active||ritual.sea!==offshore||clock-ritual.start>ritual.length))ritual=null;
    const fast=h.flying&&h.run>.68;
    if(!cue&&fast&&!wind)cue='wake';
    wind=fast;
    if(!cue&&h.meditating&&previous===false)cue='breath';
    previous=h.meditating;
    if(cue){play(cue);cue=''}
 }
 function draw(t,h,instance,rune,glow,beam){
    if(!ritual||ritual.h!==h||h.cast>=0||h.inspect||Heaven.trial||film)return;
    const {p,kind,start,length}=ritual,k=(t-start)/length;
    if(k<0||k>=1||hypot(p[0]-h.p[0],p[1]-h.p[1],p[2]-h.p[2])>14)return;
    const c=palette[kind],a=sin(PI*k)**.65,o=add(p,Z,.09),v=kind==='breath';
    const r=(v?3.1:1.69)*(.54+.46*sin(min(1,k*2)*PI/2));
    rune(v?'fretLite':'sigil',o,X,Y,r,-t*.61,c,.81*a);
    rune('lotus',add(o,Z,.036),X,Y,r*.63,t*.89,Gold,a*.65);
    if(v)rune('ring',add(o,Z,.37+1.87*k),X,Y,1.25+.31*sin(PI*k),t*.57,c,.46*a);
    const count=[10,16,26,32][chosenQuality]||10;
    for(let i=0;i<count;i++){
       const w=t*2.7+i*2.4,u=(k*(v?2.35:1.3)+i*.618)%1,rr=(v?1-u:u)*r;
       const q=add(o,[rr*cos(w),rr*sin(w),.12+u*1.45+.13*sin(3*w)],1);
       const b=add(q,[.18*sin(w),-.18*cos(w),-.14],1);
       const color=i%3?c:Gold;
       glow(q,.09+.042*(i%2),color,a*sin(PI*u),true);
       if(i%3===0)beam(b,q,.038,color,.7*a)
    }
 }
 // Short local reveal for a newly encountered superior. Never covers the camera.
 function reveal(m,p,t,rune,glow,beam){
    if(!Fate.mode||m.rank<4||!hero||hero.inspect||hero.cast>=0||Heaven.trial||m.rank+1<=[2,15,19,23,26,29,32,35].filter(x=>Relics.rank()>=x).length)return;
    const a=m.life;if(!a)return;
    const d=hypot(p[0]-hero.p[0],p[1]-hero.p[1],p[2]-hero.p[2]);
    if(d>13)return;
    if(a.arrived==null&&t-lastStrong>6){a.arrived=t;lastStrong=t;cue='storm'}
    const k=(t-(a.arrived??-60))/2.5;if(k<0||k>=1)return;
    const f=sin(k*PI),c=m.group.color,o=add(p,Z,.11);
    rune('sigil',o,X,Y,1.8+3*k,t*.35,c,.61*f);rune('ring',o,X,Y,1.2+1.8*k,-t,Gold,.68*f);
    for(let i=0;i<6;i++){
       const q=add(o,[1.41*cos(i*1.047+t),1.41*sin(i*1.047+t),.14+k],1);
       beam(q,add(q,Z,1.64),.082,c,.65*f);glow(q,.31,Gold,.42*f)
    }
 }
 return {unlock,silence,mark,tick,draw,reveal,get running(){return ctx?.state},get count(){return voices.length},get effect(){return ritual?.kind}}
})();

const Attire=(()=>{
 const {sin,cos,PI}=Math;
 const fields={coat:11,trim:11,hair:3,locks:2,boots:3,trousers:3,belt:3};
 const toggles=['crown','cape','pendant','noPin','noSword','ribbon'];
 const parts=Object.keys(fields).concat(toggles);
 const fabrics=['182441','e2decb','427f74','86333b'];
 const labels=['Huyền','Ngà','Trúc','Chu sa'];
 function controls(d,pad,nav){
   const group=(id,title,list)=>'<h3>'+title+'</h3>'+nav(list.map((name,i)=>pad(id+i,name,'',d[id]===i)));
   return group('locks','Kiểu tóc',['Trường phát','Buộc cao','Búi gọn'])+
     nav([pad('noPin','Trâm ngọc','',!d.noPin),pad('ribbon','Dải lụa','',d.ribbon),pad('noSword','Kiếm sau lưng','',!d.noSword)])+
     group('belt','Đai thêu',labels)+group('trousers','Quần lụa',labels)+group('boots','Hộ thối và giày',labels)
 }
 function meshwork({mesh,patch,wire,gem,gold,jade}){
   const silk=[.73,.87,.8,0];
   mesh('yunBelt',()=>{
     const band=(u,v)=>[(.193+.01*cos(v*PI))*cos(2*PI*u),(.176+.011*cos(v*PI))*sin(2*PI*u),1.033+.114*v];
     patch(34,6,band,silk);
     for(const v of [0,.92])wire(t=>band(t,v),.004,gold,36);
     wire(t=>band(t,.48+.23*sin(14*PI*t)),.0036,gold,74);
     for(const j of [-1,1])gem(.071*j,.168,1.088,.015,.028,jade,7)
   });
   mesh('yunKnot',()=>{
     for(let side of [-1,1]){
       const f=(u,v)=>[side*(.097+.063*v+.035*sin(7*v)+.031*(u-.5)),-.097-.188*v-.082*sin(PI*v),1.858-.696*v+.016*sin(u*PI)];
       patch(4,17,f,silk);for(const i of [0,1])wire(t=>f(i,t),.0026,gold,19)
     }
   });
   mesh('yunWrap',()=>{
     const line=(u,v)=>[.087*cos(2*PI*u),.083*sin(2*PI*u),-.178-.113*v+.033*cos(2*PI*u*2)];
     patch(20,4,line,silk);for(const i of [0,1])wire(t=>line(t,i),.004,gold,23);
     gem(0,.085,-.242,.011,.025,jade,7)
   });
   mesh('yunBun',()=>{
     gem(0,-.128,1.835,.095,.089,[.067,.056,.1,.5],16,.91);
     wire(t=>[.095*cos(PI*2*t),-.128+.09*sin(PI*2*t),1.864+.016*sin(t*PI*6)],.006,gold,28);
     gem(0,-.214,1.85,.026,.032,jade)
   })
 }
 let tools;
 function install(){
   if(!Fate.mode)return;
   tools=document.createElement('div');tools.id='yunLens';
   tools.innerHTML=['Toàn thân','Cận cảnh','Xoay','Phối đồ','Trở lại'].map((n,i)=>'<button data-lens="'+i+'">'+n+'</button>').join('');
   tools.onclick=e=>{
      if(!hero?.inspect||!e.target.matches('button'))return;
      const i=+e.target.dataset.lens;
      if(i<2){hero.zoom=i?1.65:3.64;hero.tilt=i?.055:.087}
      if(i===2)hero.yaw+=PI/2;
      if(i===3)Fate.show(3);
      if(i===4)exitPortrait();
      redraw()
   };
   $('#hud').append(tools)
 }
 function update(){
   if(tools)$('#hud').classList.toggle('yunLooking',!!hero?.inspect)
 }
 return {fields,toggles,parts,fabrics,meshwork,controls,install,update}
})();
