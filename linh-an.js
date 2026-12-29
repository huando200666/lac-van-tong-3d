'use strict';
const Seals=(()=>{
 const bar=[],dials=[],storage='LacVanTong.LinhAn.v1';
 let tier=-1;
 function install(){
   const buttons=[...document.querySelectorAll('#artPanel button'),...['wings','blink','fly','cut','ultimate'].map(k=>$('#'+k))];
   buttons.forEach((b,i)=>{
     const face=b.querySelector('i'),img=new Image(512,512);
     img.src='./icons/'+['2','3','4','5','6','7','x','z','space','j','r'][i]+'.webp';
     img.alt='';img.draggable=false;face.querySelector('svg')?.remove();
     face.prepend(img);
     if(!face.querySelector('em'))face.appendChild(document.createElement('em'));
     bar.push(b);dials.push(face.querySelector('em'));
   });
   try{const t=localStorage.getItem(storage);if(['0','1','2'].includes(t))tier=Number(t)}catch{}
   const box=document.createElement('div');box.id='effectsQuality';box.setAttribute('role','group');
   box.setAttribute('aria-label','Chất lượng hiệu ứng');
   box.innerHTML='<span>Hiệu ứng</span>';
   for(const [i,title] of ['Thấp','Trung bình','Cao'].entries()){
     const b=document.createElement('button');b.type='button';b.textContent=title;
     b.onclick=()=>{
       tier=tier===i?-1:i;
       try{localStorage.setItem(storage,String(tier))}catch{}
       sync();redraw()
     };
     b.title='Chọn lại để đồng bộ với đồ họa';
     box.appendChild(b)
   }
   $('#qualityPanel .qfoot').before(box);sync()
 }
 function sync(){
   document.querySelectorAll('#effectsQuality button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===level())));
   const title=$('#effectsQuality span');if(title)title.textContent=tier<0?'Hiệu ứng · Tự động':'Hiệu ứng'
 }
 function level(){return tier<0?quality:tier}
 function flash(i){
   if(!bar[i]||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   bar[i].querySelector('img').animate([{filter:'brightness(1.68) drop-shadow(0 0 8px #ffde98)',transform:'scale(1.14)'},{filter:'brightness(1)',transform:'scale(1)'}],{duration:295,easing:'ease-out'})
 }
 function dial(i,time,total){
   const active=time>.00001;
   bar[i].classList.toggle('timed',active);
   const txt=active?(time>2?Math.ceil(time):Math.max(.1,time).toFixed(1))+'':'';
   if(dials[i].textContent!==txt)dials[i].textContent=txt;
   if(active)dials[i].style.setProperty('--wait',(Math.min(1,time/total)*360).toFixed(2)+'deg')
 }
 function refresh(h){
   dial(7,h.cool,1.55);dial(9,h.attack>=0?.48-h.attack:0,.48);
   dial(10,h.cast>=0?12-h.castTime:0,12);
 }
 return {level,flash,install,dial,refresh,sync}
})();

// One shared vertex/index store for the native renderer. Surface coordinates
// can also carry optical depth and vein distance for the translucent shaders.
const JadeMesh=(()=>{
 function enrich(bytes,table){
   const old=new Uint32Array(bytes)[0],off=(bytes.byteLength-4-old)/4,V=[],I=[];
   function mesh(name,build){
     const start=I.length;build();table[name]=[off+start,I.length-start]
   }
   function vertex(p,n,c){V.push(...p,...n,...c);return old/40+V.length/10-1}
   function patch(n,m,pos,col){
     for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
       const u=i/n,v=j/m,p=pos(u,v);
       const a=add(pos(min(1,u+.002),v),pos(max(0,u-.002),v),-1);
       const b=add(pos(u,min(1,v+.002)),pos(u,max(0,v-.002)),-1);
       const k=vertex(p,unit(cross(a,b)),typeof col==='function'?col(u,v):col);
       if(i&&j)I.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
     }
   }
   function thread(path,r,c,n=4){
     let prev=null;
     for(let j=0;j<path.length;j++){
       const d=unit(add(path[min(j+1,path.length-1)],path[max(j-1,0)],-1));
       const x=unit(cross(d,prev|| (abs(d[2])>.92?Y:Z))),y=cross(x,d);prev=y;
       for(let i=0;i<n;i++){
         const a=tau*i/n,w=add(mul(x,cos(a)),y,sin(a));
         const k=vertex(add(path[j],w,typeof r==='function'?r(j/(path.length-1)):r),w,c);
         if(j){const h=i?k-1:k+n-1;I.push(k,h,h-n,k,h-n,k-n)}
       }
     }
   }
   const line=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(i/n));
   const light=a=>[1,1,1,a];
   const arc=(a,r,z=0)=>[r*cos(a),r*sin(a),z];
   for(const small of [false,true])mesh(small?'fretLite':'fret',()=>{
     // Engraved scrollwork, interlocking diamonds and eight mirrored clouds.
     const steps=small?72:144;
     for(const r of [.885,.913,.993])patch(steps,1,(u,v)=>arc(u*tau,r+v*.006),light(.81));
     const n=small?8:12;
     for(let i=0;i<n;i++){
       const a=tau*i/n,p=(x,y)=>arc(a+x,y);
       for(const s of [-1,1]){
         thread([p(0,.841),p(s*.041,.95),p(0,1.034)],.006,light(1),3);
         thread([p(0,.896),p(s*.018,.947),p(0,.986)],.004,light(.92),3);
         thread(line(t=>p(s*(.135+.095*cos(5.6*t+.1)*(1-t*.84)),.951+.035*sin(5.6*t+.1)),small?7:14),.0047,light(.89),3);
         thread([p(s*.05,.92),p(s*.112,.915),p(s*.201,.95),p(s*.253,.952)],.005,light(.88),3);
         if(!small)for(let k=0;k<6;k++)thread([p(s*(.06+k*.035),.861),p(s*(.06+k*.035),k%2?.885:.902)],.0026,light(.92),3);
       }
     }
   });
   mesh('tablet',()=>{
     for(const s of [-1,1]){
       thread([[0,0,.71],[s*.17,0,.52],[s*.17,0,-.5],[0,0,-.76]],.011,light(.88),3);
       thread([[0,0,.44],[s*.113,0,.22],[0,0,.099],[s*.12,0,-.19],[0,0,-.54]],.016,light(1),3);
       for(let j=0;j<3;j++)thread([[s*.125,0,.29-j*.24],[-s*.089,0,.27-j*.24]],.008,light(.72),3)
     }
     thread([[0,0,.82],[0,0,-.81]],.009,light(.9),3)
   });
   mesh('snowseal',()=>{
     for(let i=0;i<6;i++){
       const a=i*tau/6,p=(r,y)=>add(arc(a,r),arc(a+1.571,y));
       thread([O,p(.99,0)],.008,light(.98));
       for(const s of [-1,1]){
         thread([p(.1,0),p(.38,.115*s),p(.61,0)],.006,light(.83));
         thread([p(.728,0),p(.844,.079*s),p(1,0)],.006,light(.84));
         for(let k=0;k<3;k++)thread([p(.39+k*.108,0),p(.55+k*.101,s*(.15-.021*k))],.006,light(.86))
       }
       thread([p(.457,0),arc(a+tau/12,.329),arc(a+tau/6,.457)],.006,light(.95))
     }
   });
   mesh('petal',()=>patch(12,16,(u,v)=>[(u-.5)*.8*Math.pow(max(.0002,sin(v*3.14159)),.73),v*v*.61+sin(v*3.14159)*(.12+(u-.5)**2*.83),v],(u,v)=>[u,v,0,40]));
   mesh('bud',()=>patch(4,6,(u,v)=>[(u-.5)*.46*sin(v*3.14),.27*v*v+.25*abs(u-.5)*sin(v*3.14),v],(u,v)=>[u,v,0,42]));
   mesh('frost',()=>{
     const row=[[.44,0],[.67,.19],[.51,.7],[.002,1]];
     for(let j=0;j<3;j++)for(let i=0;i<6;i++){
       const [a,b]=row[j],[c,d]=row[j+1];
       patch(1,1,(u,v)=>arc(tau*(u+i)/6,a+(c-a)*v,b+(d-b)*v),(u,v)=>[u,v,.25+.15*(i%4),41])
     }
   });
   mesh('crag',()=>{
     const at=(i,j)=>arc(tau*(i+j*.4)/6,(.02+sin(j*1.047))*(1+.21*cos(i*4.19+j)),cos(j*1.047));
     for(let j=0;j<3;j++)for(let i=0;i<6;i++)patch(1,1,(u,v)=>at(i+u,j+v),(u,v)=>[u,v,.5+.3*sin(i*4+j),43]);
   });
   for(let k=0;k<2;k++)mesh(k?'edge':'moon',()=>patch(58,4,(u,v)=>arc(-.35+3.84*u,1-sin(3.14159*u)*v*(k?.021:.34),.04*v), (u,v)=>light((k?1.4:.86)*Math.pow(1-v,k?.35:1.72)*sin(3.14159*u)**.42)));
   mesh('silkwind',()=>patch(44,3,(u,v)=>arc(u*5.1,1-.51*u,1.17*u+(v-.5)*.106*sin(u*3.14)),(u,v)=>light(sin(u*3.14)**.68*(1-v*.94))));
   mesh('rift',()=>patch(64,3,(u,v)=>arc(u*tau,(1+.044*sin(u*44)+.021*cos(u*85))*(1-v*.42)),(u,v)=>light((1-v)**2*(.69+.3*sin(38*u)))));
   KiemTu.tailor({mesh,patch,thread,line,arc});
   Forging.build({mesh,patch,thread,line})
   const total=old+V.length*4,output=new ArrayBuffer(total+4+4*(off+I.length));
   new Uint32Array(output)[0]=total;
   const v=new Float32Array(output,4,total/4);v.set(new Float32Array(bytes,4,old/4));v.set(V,old/4);
   const ind=new Uint32Array(output,total+4);ind.set(new Uint32Array(bytes,old+4));ind.set(I,off);
   return output
 }
 return {enrich}
})();
