'use strict';
// The inspect view and world draw from the same indexed meshes. Each family
// has one base mesh, plus a separate crest determined by its casting method.
const Forging=(()=>{
 const {sin,cos,abs,PI,pow}=Math,tau=2*PI;
 const gold=[1,.74,.31,2],steel=[.82,.91,.97,2],jade=[.21,.83,.69,3],ink=[.13,.21,.32,2],rust=[.72,.23,.11,2];
 const shades=[[.23,.92,.78],[.46,.73,1],[1,.4,.23],[.99,.76,.29]];
 const models=new Map();
 function build({mesh,patch,thread,line}){
   if(!Fate.mode)return;
   const wire=(fn,r=.017,c=gold,n=18)=>thread(line(fn,n),r,c,6);
   const ring=(x,z,r,w=.017,c=gold,y=0)=>wire(u=>[x+r*cos(u*tau),y,z+r*sin(u*tau)],w,c,26);
   const rim=(z,r,w=.017,c=gold)=>wire(u=>[r*cos(u*tau),r*sin(u*tau),z],w,c,26);
   function gem(x,y,z,r,h,c=jade,n=10,depth=1){
     patch(n,6,(u,v)=>[x+r*cos(tau*u)*sin(PI*v),y+depth*r*sin(u*tau)*sin(PI*v),z+h*cos(PI*v)],c)
   }
   function sheet(w,h,z,c,x=0,y=0,wave=0){
     const pos=(u,v)=>[x+w*(u-.5),y+wave*sin(u*7+v*3),z+h*(v-.5)];
     patch(10,5,pos,c);
     for(const s of [0,1]){
       wire(t=>pos(s,t),.012);wire(t=>pos(t,s),.012)
     }
   }
   function edge(x,z,len,w,sweep=0){
     const f=(t,u)=>[x+w*(u*2-1)*(.04+(.65+.35*sin(PI*t))*Math.min(1,(1-t)*4))+t*t*sweep,.028*(1-2*abs(u-.5)),z+t*len];
     patch(4,9,(u,v)=>f(v,u),(u,v)=>u===.5?jade:steel);
     wire(t=>f(t,.5),.012,gold,11);
     for(const i of [0,1])wire(t=>f(t,i),.008,steel,11);
     wire(t=>[x+(t-.5)*w*3.7,0,z+.038*cos(t*tau)],.024,gold,10);
     gem(x,-.03,z,.057,.078)
   }
   function flower(n,r,z){
     for(let i=0;i<n;i++){
       const a=tau*i/n;
       wire(t=>[r*(.65+.27*cos(tau*t))*cos(a+.16*sin(tau*t)),r*(.65+.27*cos(tau*t))*sin(a+.16*sin(tau*t)),z+.1*cos(tau*t)],.012,gold,12)
     }
   }
   for(const {id} of Treasury.families)mesh('dao'+id,()=>{
     switch(id){
       case 'jian':case 'heavy':case 'spear':case 'halberd':case 'knife':{
         const long=id==='spear'||id==='halberd',z=long?.25:-.28;
         wire(t=>[0,0,-.62+(z+.62)*t],long?.033:.042,ink);
         wire(t=>[.043*sin(t*34),.043*cos(t*34),-.56+.24*t],.009,gold,36);
         edge(0,z,.67-z,id==='heavy'?.168:id==='knife'?.117:.071,id==='knife'?.17:0);
         gem(0,0,-.61,.057,.063);
         if(id==='halberd')for(const s of [-1,1])wire(t=>[s*(.23*sin(PI*t)),0,.04+.54*t],t=>.014+.039*sin(t*PI),gold);
         break
       }
       case 'fan':for(let i=-2;i<=2;i++)edge(i*.165,-.41+abs(i)*.068,.98-abs(i)*.17,.043,i*.048);
         ring(0,-.26,.19);break;
       case 'bow':
         for(const s of [-1,1]){
           wire(t=>[.16-.43*t+.08*sin(2*PI*t),0,s*.63*t],t=>.015+.026*sin(PI*t),gold);
           gem(-.26,0,s*.625,.038,.058);wire(t=>[-.26+.025*t,0,s*.62*t],.007,steel)
         }
         wire(t=>[-.31+.79*t,0,0],.015);gem(.49,0,0,.1,.046,steel,6);break;
       case 'plate':case 'mirror':case 'maze':case 'compass':case 'fire':case 'jade':case 'ring':{
         const n=id==='fire'?9:id==='jade'?4:id==='maze'?6:8;
         const r=id==='ring'?.32:.48;
         if(id==='mirror'||id==='compass'||id==='plate')gem(0,0,0,r,r,id==='mirror'?steel:ink,30,.19);
         ring(0,0,r,.034);ring(0,0,.84*r,.016,steel);
         for(let i=0;i<n;i++){
           const a=tau*i/n,q=id==='fire'?.65:r;
           gem(q*cos(a),-.064,q*sin(a),.061,.059,id==='fire'?rust:jade,6);
           if(id==='fire')wire(t=>[(r+t*.21)*cos(a+t*.39),(t-.5)*.08,(r+t*.21)*sin(a+t*.39)],t=>.067*(1-t)+.006,gold,8);
           else if(id==='maze'||id==='plate')wire(t=>[.39*cos(a+t*2.09),-.12,.39*sin(a+t*2.09)],.014,jade,5)
         }
         if(id==='compass')wire(t=>[.38-.76*t,-.143,.23-.46*t],t=>.014+.06*sin(t*PI),gold);
         else if(id!=='ring'){ring(0,0,.21,.019,gold,-.122);gem(0,-.11,0,.115,.18)}
         break
       }
       case 'bell':case 'tower':case 'pot':case 'urn':{
         const n=id==='tower'?4:1;
         for(let j=0;j<n;j++){
           const Z=-.38+j*.22,r=(.39-j*.059);
           if(id==='tower'||id==='bell'){
             const h=id==='tower'?.25:.82;
             patch(24,8,(u,v)=>{const w=r*(.49+.51*pow(1-v,3));return [w*cos(u*tau),w*sin(u*tau),Z+v*h]},id==='tower'?rust:gold);
             rim(Z,r,.024);rim(Z+h*.72,r*.505,.012,jade)
           }else{
             gem(0,0,-.07,r,id==='pot'?.29:.39,id==='pot'?ink:jade,20);
             const high=id==='urn'?.57:.29;
             wire(t=>[0,0,.12+(high-.12)*t],id==='pot'?.22:.128,ink);
             rim(high,id==='pot'?.236:.15,.04);
             for(const s of [-1,1])ring(.37*s,.126,.124,.028)
           }
         }
         if(id==='bell'||id==='tower')ring(0,.51,.091,.022);
         rim(-.285,.307);flower(6,.41,-.135);break
       }
       case 'chain':for(let j=0;j<6;j++)ring(.145*sin(j*.91),-.48+j*.19,.12,.025,j%2?jade:gold,j%2*.047);
         gem(-.149,0,.61,.073,.106);break;
       case 'banner':case 'seal':case 'stop':{
         const big=id==='banner';
         if(big){wire(t=>[-.37,0,-.6+1.16*t],.022);gem(-.37,0,.57,.048,.094)}
         sheet(big?.733:.46,big?.72:1.1,big?.18:0,id==='stop'?ink:rust,0,0,big?.09:0);
         ring(0,.2,.134,.019,gold,-.111);
         wire(t=>[.095*sin(14.3*t),-.13,.31-.69*t],.023,gold,19);
         for(let i=-2;i<=2;i++)wire(t=>[.105*i,.012*sin(t*PI),(big?-.18:-.55)-t*.128],.012,steel,4);break
       }
       case 'aegis':case 'armor':{
         gem(0,0,.04,.4,.56,ink,16,.37);
         for(let s of [-1,1]){
           wire(t=>[s*.41*sin(PI*t),-.035,-.54+1.12*t],.035);
           if(id==='armor')gem(s*.41,0,.325,.19,.128,gold,10);
           for(let k=0;k<4;k++)wire(t=>[s*.32*t,-.143+.076*t*t,.19-k*.153+.19*t],.017,k%2?jade:gold,7)
         }
         gem(0,-.157,.13,.096,.18);break
       }
       case 'stamp':case 'wind':{
         gem(0,0,-.186,.464,.26,id==='wind'?jade:rust,4);
         for(const y of [-.31,-.153])rim(y,.418,.025);
         for(const s of [-1,1])ring(.13*s,.17,.164,.055);
         gem(0,0,.41,.12,.135);break
       }
       case 'bag':case 'pet':
         gem(0,0,-.094,.394,.416,id==='pet'?ink:rust,16,.65);
         rim(.263,.18,.043);ring(0,.401,.159,.037);ring(0,-.08,.177,.022,gold,-.245);
         for(let s of [-1,1])wire(t=>[s*(.04+.28*t),.03*sin(5*t)-.244,.3-.55*t],.018);
         if(id==='pet')for(const s of [-1,1])gem(.094*s,-.28,0,.037,.072);break;
       default:{
         const r=id==='ward'?.37:id==='focus'?.284:.235;
         gem(0,0,0,r,r,jade,20);ring(0,0,r+.09,.027);
         for(let s=0;s<3;s++){
           const a=s*PI/3;
           wire(t=>[.515*cos(a)*sin(t*tau),.47*sin(a)*sin(t*tau),.515*cos(t*tau)],.019,s===1?steel:gold,28)
         }
         if(id==='ball')for(let j=0;j<6;j++)gem(.54*cos(j*PI/3),0,.54*sin(j*PI/3),.072,.084,gold,8)
       }
     }
   });
   for(let i=0;i<4;i++)mesh('crest'+i,()=>{
     const n=i+1;
     for(let j=0;j<n;j++){
       const a=(.5+j*2/n)*PI;
       gem(.705*cos(a),0,.705*sin(a),.054,.087,[...shades[i],3],6);
       wire(t=>[.705*cos(a-.17+t*.34),0,.705*sin(a-.17+t*.34)],.012,steel,9)
     }
   });
   Attire.meshwork({mesh,patch,wire,gem,gold,jade});
   Travel.build({mesh,patch,wire,gem,ring,gold,steel,jade,ink});
   mesh('daoCape',()=>{
     const cape=(u,v)=>[(u-.5)*(.52+.68*v),-.178-.57*v-.04*cos(23*u)*(.38+v),1.47-1.23*v+.085*sin(PI*u)];
     patch(25,18,cape,(u,v)=>u<.08||u>.92||v>.9?gold:ink);
     for(const i of [0,1])wire(t=>cape(i,t),.012)
   });
   mesh('daoCrown',()=>{
     rim(1.888,.131,.012);
     for(let i=0;i<7;i++)gem(.105*cos(tau*i/7),.105*sin(tau*i/7),1.94,.038,i===2?.158:.098,i%2?gold:jade)
   })
 }
 // Extract only the small catalogue models. The main vertex store can then
 // be collected after the single upload performed by preparePlayer.
 function capture(bytes,shapes){
   if(!Fate.mode)return;
   const length=new Uint32Array(bytes,0,1)[0],V=new Float32Array(bytes,4,length/4),I=new Uint32Array(bytes,4+length);
   for(const [id,[start,count]] of Object.entries(shapes)){
     if(!/^(dao|crest|cloudDeck$|cloudFin$|cloudLamp$|lingLanFace$)/.test(id))continue;
     const elements=I.slice(start,start+count),lo=elements[0],end=elements.reduce((a,b)=>Math.max(a,b),lo);
     const begin=elements.reduce((a,b)=>Math.min(a,b),lo);
     models.set(id,{v:V.slice(begin*10,(end+1)*10),i:elements.map(n=>n-begin)})
   }
 }
 function preview(canvas,item,parts=null){
   const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
   let a=parts?-.88:-.38,b=parts?.59:.18,zoom=1,drag=null;
   const draw=()=>{
     const out=[],k=Math.min(W,H)*(parts?.166:.535)*zoom;
     c.clearRect(0,0,W,H);
     const projection=(x,y,z)=>{const u=x*cos(a)+y*sin(a),v=y*cos(a)-x*sin(a);return [W/2+k*u,H/2-k*(z*cos(b)+v*sin(b)),v*cos(b)-z*sin(b)]};
     for(const [key,m,tint] of parts||[[item.model],['crest'+item.k]]){
       const model=models.get(key);if(!model)continue;
       const {v,i}=model,vertices=[];
       for(let j=0;j<v.length;j+=10)vertices.push(m?projection(...place(m,v[j],v[j+1],v[j+2])):projection(v[j],v[j+1],v[j+2]));
       for(let t=0;t<i.length;t+=3){
         const p=vertices[i[t]],q=vertices[i[t+1]],r=vertices[i[t+2]],j=10*i[t];
         const dot=abs((v[j+3]*sin(a)-v[j+4]*cos(a))*.81+v[j+5]*.59);
         const clr=v[j+9]===3?tint||shades[item.k]:[v[j+6],v[j+7],v[j+8]];
         out.push([p,q,r,p[2]+q[2]+r[2],'rgb('+clr.map(f=>Math.round((.43+.63*dot)*f*255+34*pow(dot,10))).join(',')+')'])
       }
     }
     out.sort((x,y)=>y[3]-x[3]);c.lineWidth=.64;
     for(const [p,q,r,,color] of out){
       c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.lineTo(r[0],r[1]);c.closePath();
       c.fillStyle=c.strokeStyle=color;c.fill();c.stroke()
     }
   };
   draw();
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
   canvas.onpointermove=e=>{
     if(!drag)return;
     a+=(e.clientX-drag[0])*.02;b=Math.min(1.48,Math.max(-1.48,b+(e.clientY-drag[1])*.02));drag=[e.clientX,e.clientY];draw()
   };
   canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
   canvas.onwheel=e=>{e.preventDefault();zoom=Math.min(1.85,Math.max(.7,zoom-.001*e.deltaY));draw()};
   canvas.ondblclick=()=>{zoom=zoom>1?1:1.5;draw()}
 }
 return {build,capture,preview,shades,models}
})();
