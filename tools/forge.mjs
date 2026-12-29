import {gzipSync} from 'node:zlib';
// Offline source meshes. Authoring uses metres and +Z up, GLB is Y up.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../Assets/',import.meta.url)));
const {cos,sin,PI,hypot,abs,max,min,sqrt}=Math,T=2*PI;
let seed=735;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let P,N,C,U,F,I,lite;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),norm=v=>v.map(x=>x/(hypot(...v)||1)),cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
const manifest={},stone=0,wood=1,tile=2,gold=3,window=4,leaf=5,grass=6,flag=7,water=8,falls=9,soil=10,shade=11,ore=12,fur=13;
const chalk='e0d4b9',black='273444',slate='414856',snow='ece9df',red='91382b',oak='623825',brass='d8a449',trim='f4ce7a',teal='358780',rock='747674',amber='ffce7a',blue='295580';
const colors=new Map();
function rgb(c){
 if(!colors.has(c))colors.set(c,[0,2,4].map(i=>parseInt(c.slice(i,i+2),16)/255));
 return colors.get(c)
}
const up=([x,y,z])=>[x,z,-y];
function v(p,n,c,m,u,v,k=1){
 P.push(...up(p));N.push(...up(n));C.push(...rgb(c).map(x=>Math.min(1,x*k)**2));U.push(u,v);F.push(m);return F.length-1
}
function quad(a,b,c,d,t,m=0,k=1){
 const n=norm(cross(sub(b,a),sub(d,a)));if(hypot(...n)<.1)return;
 const j=v(a,n,t,m,0,0,k);
 v(b,n,t,m,1,0,k);v(c,n,t,m,1,1,k);v(d,n,t,m,0,1,k);
 I.push(j,j+1,j+2,j,j+2,j+3)
}
function grid(w,h,at,c,m=0){
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
   const u=i/w,y=j/h,p=at(u,y),a=sub(at(min(u+.001,1),y),at(max(0,u-.001),y)),b=sub(at(u,min(1,y+.001)),at(u,max(0,y-.001)));
   let n=norm(cross(a,b));if(hypot(...n)<.1)n=[0,0,1];
   const k=v(p,n,c,m,u,y);if(i&&j)I.push(k-w-2,k-w-1,k,k-w-2,k,k-1)
 }
}
function box(x,y,z,w,d,h,c,m=0){
 const pts=Array.from({length:8},(_,i)=>[x+(i&1?.5:-.5)*w,y+(i&2?.5:-.5)*d,z+(i&4?h:0)]);
 for(let [a,b,c1,d] of [[0,1,5,4],[1,3,7,5],[3,2,6,7],[2,0,4,6],[4,5,7,6],[2,3,1,0]])quad(pts[a],pts[b],pts[c1],pts[d],c,m)
}
function ring(x,y,z,r,R,h,c,m=0,s=10){
 const p=(i,r,z)=>[x+r*cos(T*i/s),y+r*sin(T*i/s),z];
 for(let i=0;i<s;i++){
  const a=p(i,r,z),b=p(i+1,r,z),d=p(i,R,z+h),e=p(i+1,R,z+h);
  quad(a,b,e,d,c,m);
  if(R>.001)quad(d,e,[x,y,z+h],[x,y,z+h],c,m)
 }
}
function tube(a,b,r,c,m=0,s=5,R=r){
 const d=norm(sub(b,a)),u=norm(cross(d,abs(d[2])>.91?[1,0,0]:[0,0,1])),w=cross(d,u);
 const p=(o,i,r)=>o.map((x,j)=>x+r*(u[j]*cos(i*T/s)+w[j]*sin(i*T/s)));
 for(let i=0;i<s;i++)quad(p(a,i,r),p(a,i+1,r),p(b,i+1,R),p(b,i,R),c,m)
}
function cord(points,r,c,m=0,s=4){for(let i=1;i<points.length;i++)tube(points[i-1],points[i],r,c,m,s)}
function oval(x,y,z,w,d,h,c,m=0,n=6,k=4){
 grid(n,k,(u,v)=>[x+w*cos(u*T)*sin(.01+v*3.12159),y+d*sin(u*T)*sin(.01+v*3.12159),z-h*cos(.01+v*3.12159)],c,m)
}
function loop(x,y,z,r,t,c,m=3,n=28){
 cord(Array.from({length:n+1},(_,i)=>[x+cos(T*i/n)*r,y,z+sin(T*i/n)*r]),t,c,m)
}
let set=[],folder,zone;
function asset(name,fn,levels=false){
 for(let l of levels?[0,1]:[0]){
   lite=l;P=[];N=[];C=[];F=[];I=[];U=[];fn();
   const id=name+(l?'Far':'');
   if(P.some(x=>!Number.isFinite(x))||!I.length||F.length>=65535)throw Error(id+' '+F.length);
   set.push({name:id,P,N,C,F,I,U})
 }
}
function save(group,slug,region){
 const views=[],accessors=[],meshes=[],nodes=[],list=[];let length=0;
 function data(array,type,isIndex=false){
   const ar=isIndex?new Uint16Array(array):new Float32Array(array),n={VEC3:3,VEC2:2,SCALAR:1}[type];
   const a={bufferView:views.length,type,count:ar.length/n,componentType:isIndex?5123:5126};
   if(type==='VEC3'){
     a.min=[Infinity,Infinity,Infinity];a.max=a.min.map(()=>-Infinity);
     ar.forEach((x,i)=>{const j=i%3;a.min[j]=min(a.min[j],x);a.max[j]=max(a.max[j],x)})
   }
   views.push({buffer:0,target:isIndex?34963:34962,byteOffset:length,byteLength:ar.byteLength});
   const b=Buffer.alloc((ar.byteLength+3)&~3);Buffer.from(ar.buffer).copy(b);length+=b.length;list.push(b);
   return accessors.push(a)-1
 }
 const path=group+'/'+slug+'.glb.gz';
 for(const {name,P,N,C,F,I,U} of set){
   let start=length;
   const attributes={POSITION:data(P,'VEC3'),NORMAL:data(N,'VEC3'),COLOR_0:data(C,'VEC3'),TEXCOORD_0:data(U,'VEC2'),_SURFACE:data(F,'SCALAR')};
   nodes.push({name,mesh:meshes.length});
   meshes.push({name,primitives:[{attributes,indices:data(I,'SCALAR',true),material:0}]});
   const a=accessors[attributes.POSITION];
   manifest[name]={path,type:group,region,bytes:length-start,metres:a.max.map((x,j)=>+(x-a.min[j]).toFixed(2)),triangles:I.length/3,materials:[...new Set(F)].map(i=>['stone','wood','tile','gold','light','leaves','grass','silk','lake','cascade','earth','shade','crystal','hide','mist'][i])}
 }
 const doc={asset:{version:'2.0',generator:'Lac Van Tong • Eastern journey'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],materials:[{name:'Vertex pigments',doubleSided:true,pbrMetallicRoughness:{metallicFactor:.06,roughnessFactor:.72}}],nodes,meshes,buffers:[{byteLength:length}],bufferViews:views,accessors};
 const json=Buffer.from(JSON.stringify(doc)),j=Buffer.alloc((json.length+3)&~3,32);json.copy(j);
 const bin=Buffer.concat(list),header=Buffer.from(new Uint32Array([0x46546c67,2,28+j.length+bin.length,j.length,0x4e4f534a]).buffer);
 const output=Buffer.concat([header,j,Buffer.from(new Uint32Array([bin.length,0x004e4942]).buffer),bin]);
 fs.writeFileSync(path,gzipSync(output,{level:9}));console.log(path,output.length);set=[]
}
// Four swept eaves meet along the ridge. Curved hips, glazed ribs and gilded tips.
function roof(z,w,d,h,c=slate,x=0,y=0){
 for(const [sx,sy] of [[0,-1],[0,1],[1,0],[-1,0]]){
   const pt=(u,v,dz=0)=>{
     const f=2*u-1,r=max(0,w-d)*.81;
     const a=sx?x+sx*(r+v*(w-r)):x+f*(r+v*(w-r)),b=sy?y+sy*v*d:y+f*v*d;
     return [a,b,z+h*((1-v)**2*.78+.22*(1-v)+.49*v**3*abs(f)**5)+dz]
   };
   grid(lite?6:14,lite?3:6,pt,c,tile);
   const n=lite?5:13;
   const edge=Array.from({length:n+1},(_,k)=>pt(k/n,1));
   cord(edge,max(.06,.053*h),brass,gold,4);
   if(!lite){
     cord(edge.map(([a,b,v])=>[a,b,v-.13*h]),.079,oak,wood);
     for(let k=1;k<=(sx?10:18);k++)cord([0,.27,.54,.78,1].map(t=>pt(k/((sx?10:18)+1),t,.029)),.036,c===brass?trim:'829192',tile,3);
     for(const end of [0,1]){
       const pts=[0,.22,.43,.65,.82,.94,1].map(t=>pt(end,t,.08));
       cord(pts,.13,brass,gold);const [a,b,q]=pts.at(-1);
       tube([a,b,q],[a+Math.sign(a-x)*.31,b+Math.sign(b-y)*.29,q+.58],.18,trim,gold,6,.015);
       if(sx){tube([a,b,q],[a,b,q-.62],.028,oak,wood);oval(a,b,q-.72,.145,.145,.227,amber,window)}
     }
   }
 }
 const span=max(.3,w-d)*.84;
 tube([x-span,y,z+h],[x+span,y,z+h],.16,brass,gold,6);
 for(const a of [-span,span])ring(x+a,y,z+h,.243,.033,.61,trim,gold,6)
}
function hall(w,d,h,c,paint=red,open=false){
 box(0,0,-.42,2*w+1.8,2*d+1.8,.57,chalk);
 if(!open)box(0,0,0,w*1.74,d*1.68,h,paint,wood);
 for(const sy of [-1,1]){
   box(0,sy*d,h-.61,2*w+.65,.44,.54,paint,wood);
   if(!lite)box(0,sy*d,h-.28,2*w+.79,.49,.10,brass,gold);
   const n=max(2,Math.round(w/2)*2);
   for(let i=0;i<=n;i++){
     const a=w*(2*i/n-1);
     ring(a,sy*d,0,.215,.185,h,paint,wood,lite?4:8);
     if(!lite){
       ring(a,sy*d,0,.34,.27,.62,stone===0?chalk:rock,stone,6);
       box(a,sy*d,h-.8,.64,.68,.23,brass,gold);
       box(a,sy*d,h-.51,1.32,.51,.18,teal,wood)
     }
     if(!open&&i<n){
       const mid=a+w/n,v=sy*(d*.84+.06),door=abs(mid)<2;
       box(mid,v,door?.18:h*.24,w/n*1.64,.112,h*(door?.70:.49),door?'6c3026':amber,door?wood:window);
       if(!lite)for(const s of [-1,0,1])box(mid+s*w/n*.57,v+sy*.08,.21,w/n*.066,.07,h*.73,door?brass:oak,wood)
     }
   }
 }
 for(const s of [-1,1]){
   box(s*w,0,h-.46,.36,d*2,.34,paint,wood);
   if(!lite)for(let j=-1;j<=1;j++)ring(s*w,j*d*.5,.12,.21,.172,h,paint,wood,6)
 }
 roof(h,w+1.59,d+1.35,h*.56,c);
 if(!lite){
   box(0,-d-.32,h-.89,w*.59,.14,.93,black,wood);
   for(const i of [-1,0,1])loop(i*w*.156,-d-.42,h-.43,.20,.039,brass,gold,7)
 }
}
for(const [name,c,col] of [['court',brass,red],['jade',teal,'61514a'],['inn',slate,red],['villa','364857','eed8a2'],['pavilion',teal,red]]){
 asset(name,()=>hall(5.5,3.95,5.2,c,col,name==='pavilion'),true)
}
asset('eave',()=>roof(0,7,5,3),true);
asset('post',()=>{ring(0,0,0,.3,.27,5,red,wood);for(let z of [0,4.63])ring(0,0,z,.43,.41,.37,brass,gold)});
asset('doors',()=>{box(0,0,0,3,.18,4,red,wood);for(let s of [-1,1]){box(s*1.44,0,0,.12,.31,4,brass,gold);loop(.36*s,-.11,1.9,.31,.044,trim)}});
save('Architecture','dian','Đại Tấn • Thiên Vân');
asset('block',()=>box(0,0,0,1,1,1,'ffffff'));
asset('timber',()=>box(0,0,0,1,1,1,'ffffff',wood));
asset('rail',()=>{
 for(let k=-2;k<=2;k++){
   box(k*2,0,0,.29,.29,1.26,chalk);
   if(!lite)ring(k*2,0,1.26,.22,.023,.44,trim,gold,6)
 }
 for(const z of [.12,.89])box(0,0,z,8,.19,.19,chalk);
 box(0,0,.38,8,.13,.38,'86b2a2')
},true);
asset('wall',()=>{
 box(0,0,-3,12,4,15,'727680');box(0,0,11.53,12,4.63,.65,chalk);
 for(let i=-2;i<=2;i++)box(i*2.4,0,12,1.28,3.84,1.15,'8c8c86');
 for(let a of [-5.5,5.5])box(a,0,-1,1.21,4.44,13,'9b9b92');
 if(!lite)for(let s of [-1,1]){
   box(0,s*2.03,3.9,2.74,.1,7.46,red,flag);
   loop(0,s*2.16,7.77,.98,.083,brass)
 }
},true);
asset('stair',()=>{for(let i=0;i<24;i++)box(0,(i+.5)*.5,0,10,.51,(i+1)*.21,snow)});
asset('lamp',()=>{
 ring(0,0,0,.43,.32,.61,rock);ring(0,0,.61,.14,.108,2.7,oak,wood);
 ring(0,0,3.32,.53,.43,.87,amber,window,6);
 for(let k=0;k<6;k++)tube([.5*cos(k*T/6),.5*sin(k*T/6),3.3],[.43*cos(k*T/6),.43*sin(k*T/6),4.2],.046,brass,gold);
 ring(0,0,4.19,.78,.12,.54,brass,gold,6);ring(0,0,4.73,.121,.01,.34,trim,gold,6)
});
asset('urn',()=>{
 for(let i=0;i<3;i++)ring(.58*cos(T*i/3),.58*sin(T*i/3),0,.129,.17,.8,brass,gold);
 ring(0,0,.78,.6,1.19,.67,oak,gold,16);ring(0,0,1.45,1.22,.88,.39,brass,gold,16);
 ring(0,0,1.86,1.16,.17,.64,brass,gold,16);oval(0,0,2.53,.21,.21,.19,trim,gold);
 for(let s of [-1,1])loop(1.13*s,0,1.62,.41,.093,brass)
});
asset('arch',()=>{
 for(const a of [-1,1]){
   box(a*6.5,0,-2,5,7,14,rock);box(a*6.5,0,0,5.38,7.51,1.55,stone===0?chalk:slate);
   for(let s of [-1,1])box(a*6.5,s*3.52,3.2,1.71,.2,6.68,red,flag)
 }
 box(0,0,9,18,7,3,rock);box(0,0,11.7,19,7.5,.44,chalk);
 for(let s of [-1,1])for(let j=0;j<12;j++){
   const p=(k,r)=>[r*cos(PI*k/12),3.58*s,5+r*sin(PI*k/12)];
   const a=p(j,4),b=p(j+1,4);
   quad(a,b,[b[0],b[1],9.1],[a[0],a[1],9.1],rock);
   quad(a,b,p(j+1,4.4),p(j,4.4),chalk);
   if(s===1)quad(a,b,[b[0],-3.58,b[2]],[a[0],-3.58,a[2]],rock)
 }
 roof(12.3,10.66,5.1,3.19,slate)
},true);
asset('span',()=>{
 for(let j=0;j<16;j++){
   const a=-20+j*2.5,b=a+2.5,H=x=>4.8*(1-x*x/400);
   for(const s of [-1,1]){
     const p=x=>[x,s*4,H(x)];
     quad(p(a),p(b),[b,s*4,H(b)-1.42],[a,s*4,H(a)-1.42],chalk);
     tube(p(a),[a,s*4,H(a)+1.46],.157,chalk);
     tube([a,s*4,H(a)+1.14],[b,s*4,H(b)+1.14],.124,teal);
     if(!lite)oval(a,s*4,H(a)+1.46,.19,.19,.23,brass,gold,5,3)
   }
   quad([a,-4,H(a)],[a,4,H(a)],[b,4,H(b)],[b,-4,H(b)],chalk);
   quad([a,-4,H(a)-1.42],[a,4,H(a)-1.42],[b,4,H(b)-1.42],[b,-4,H(b)-1.42],rock)
 }
},true);
asset('ropeway',()=>{
 for(let j=0;j<40;j++){
   let x=j-19.5;
   box(x,0,-.27-.9*(1-x*x/400),.984,4,.27,oak,wood)
 }
 for(let s of [-1,1])for(let i=0;i<=20;i++){
   const a=i*2-20,z=-.9*(1-a*a/400);
   tube([a,s*1.95,z],[a,s*1.95,z+1.5],.077,oak);
   if(i<20)tube([a,s*1.95,z+1.5],[a+2,s*1.95,.6+.9*(a+2)**2/400],.06,brass,wood)
 }
});
save('Architecture','gong','Đại Tấn • Thiên Môn Quan • Thiên Vân');
asset('yurt',()=>{
 const n=lite?10:24;
 ring(0,0,-.58,5.18,5.06,.85,oak,wood,n);
 ring(0,0,.27,5.06,4.89,3.36,snow,stone,n);
 ring(0,0,.3,5.08,5.06,.75,blue,wood,n);
 ring(0,0,3.24,5.19,5.36,.57,blue,wood,n);
 ring(0,0,3.81,5.46,1.44,1.83,chalk,stone,n);
 ring(0,0,5.64,1.51,1.24,.35,brass,gold,n);
 ring(0,0,5.98,1.4,.21,.64,blue,wood,n);
 ring(0,0,6.62,.21,.01,.84,brass,gold);
 box(0,-5,.12,2.54,.43,3.27,oak,wood);
 for(let s of [-1,1]){box(1.11*s,-5.25,.2,.18,.12,3.3,brass,gold);box(.48*s,-5.25,.21,.87,.1,2.98,blue,wood)}
 loop(0,-5.39,1.84,.53,.058,brass);
 if(!lite)for(let i=0;i<16;i++){
   let p=(r,z,a=i)=>[cos(a*T/16)*r,sin(a*T/16)*r,z];
   cord([p(1.4,5.76),p(5.47,3.85),p(5.73,.05)],.073,brass,gold);
   ring(...p(5.73,0),.117,.093,.63,oak,wood,5);
   if(i===11||i===12)continue;
   const a=i+.5;
   quad(p(5.05,1.43,a),p(5.07,2.18,a+.25),p(5.05,3.16,a),p(5.07,2.18,a-.25),blue,wood)
 }
},true);
asset('pennant',()=>{
 ring(0,0,-1,.14,.106,10,oak,wood,6);ring(0,0,9,.28,.001,1.28,brass,gold,6);
 grid(14,4,(u,v)=>[u*(5-v*1.7),.17*sin(u*T),6+2.84*v-.54*u],'ecf3fe',flag);
 for(let z of [6,8.72])grid(14,1,(u,v)=>[u*(z===6?5:3.3),.17*sin(u*T)-.04,z+.12*v-.54*u],brass,flag)
});
asset('watch',()=>{
 for(let x of [-2,2])for(let y of [-2,2]){
   ring(x,y,-1,.42,.22,12,oak,wood,6);
   tube([x,y,0],[-x,y,5],.13,oak,wood);tube([x,y,4],[x,-y,8],.13,oak,wood)
 }
 box(0,0,7.62,6,6,.42,oak,wood);roof(11,3.66,3.65,2.55,blue)
},true);
asset('totem',()=>{
 ring(0,0,-1,2.48,1.72,2.85,rock);ring(0,0,1.85,1.7,1.33,.54,brass,gold);
 ring(0,0,2.39,1.33,.82,6.83,slate,stone,6);ring(0,0,9.22,1.26,.75,.57,brass,gold);
 loop(0,0,11.88,2.34,.27,brass);
 for(let s of [-1,1])cord([[0,s*.31,13.34],[1*s,s*.31,11.65],[0,s*.31,10.33],[-s,s*.31,11.65],[0,s*.31,13.34]],.15,teal,ore)
});
asset('altar',()=>{
 for(let j=0;j<5;j++)ring(0,0,j*.23,8.4-.45*j,8.4-.45*j,.23,j===3?brass:slate,j===3?gold:stone,28);
 for(let k=0;k<8;k++){
   const x=6*cos((k+.5)*T/8),y=6*sin((k+.5)*T/8);
   ring(x,y,1.15,.33,.20,.59,brass,gold);ring(x,y,1.74,.26,0,.66,teal,ore)
 }
});
asset('skiff',()=>{
 for(let s of [-1,1]){
   grid(16,2,(u,v)=>[12*u-6,s*(.82+.68*v)*sin(u*PI),v+.69*(2*u-1)**4],oak,wood);
   tube([s*1,-1,0],[s*1,-1,2.3],.09,brass,gold)
 }
 box(0,0,.75,7,1.96,.16,oak,wood);
 grid(12,2,(u,v)=>[v*4-2,1.54*cos(u*PI),.88+1.87*sin(u*PI)],chalk,wood)
});
asset('coffer',()=>{box(0,0,0,1.55,1,1.2,oak,wood);for(let i of [-.68,0,.68])box(i,0,0,.121,1.09,1.24,brass,gold);box(0,0,.78,1.57,1.06,.09,trim,gold)});
save('Architecture','steppe','Mộ Lan • chợ ven sông');
for(let name of ['wolf','stag','idol'])asset(name,()=>{
 const idol=name==='idol',deer=name==='stag',c=deer?'bb7a48':idol?rock:'4b565a',b=deer?chalk:idol?slate:'9a9da1';
 const z=deer?1.14:.81,h=idol?1.92:z+.49;
 oval(0,0,z,.31,.72,.34,c,fur,9,5);
 for(let s of [-1,1])for(let t of [-1,1]){
   cord([[s*.19,t*.41,z],[s*.18,t*.47-.13,z*.51],[s*.18,t*.47+.11,.08]],.096,c,fur,5);
   oval(s*.18,t*.47+.11,.07,.09,.14,.07,black)
 }
 tube([0,.38,z],[0,.67,h],.33,c,fur,8,.19);
 oval(0,.73,h,.226,.286,.263,b,fur);
 tube([0,.82,h],[0,1.18,h+.05],.172,c,fur,7,.088);
 for(let s of [-1,1]){
    tube([s*.135,.65,h+.09],[s*.233,.51,h+.42],.117,c,fur,5,.012);
    oval(s*.148,.923,h+.077,.039,.046,.038,amber,window);
    if(deer)for(let j of [0,1])cord([[s*.11,.64,h+.1],[s*.34,.56,h+.45],[s*(.37+.21*j),.48,h+.89]],.041,chalk)
 }
 if(idol){loop(0,.11,h,1.28,.062,brass);ring(0,0,-.46,1.32,1.24,.53,rock);ring(0,0,.03,1.27,1.26,.13,brass,gold)}
 else tube([0,-.49,z],[0,-1.24,z-.47],.148,b,fur,6,.048)
});
save('Characters','fauna','Mộ Lan • Linh Thú');
asset('rock',()=>grid(10,6,(u,v)=>{const a=u*T,r=(.9+.12*sin(3*a+v)+.1*cos(a*7))*sin(.92+2.21*v);return [r*cos(a)+.14*v,r*sin(a),1.37*v-.37]},'9c9d97'));
asset('isle',()=>{
 grid(lite?15:36,lite?6:14,(u,v)=>{const a=u*T,r=(v**.61+.03)*(1+.075*sin(5*a+v*.88)+.045*cos(a*13+v*2)+.041*sin(a*26+v));return [r*cos(a),r*sin(a),v]},'9498a0');
 ring(0,0,.94,.95,.944,.06,'718047',stone,28)
},true);
asset('crystal',()=>{for(let i=0;i<5;i++){let x=.8*cos(i*2.2),y=.8*sin(i*2.2),z=1+i*.42;ring(x,y,0,.26,.443,z,'27afad',ore,5);ring(x,y,z,.443,.002,1,'8ffae2',ore,5)}});
for(const name of ['pond','cascade','cloud','shade'])asset(name,()=>{
 if(name==='cascade')grid(9,14,(u,v)=>[u-.5,.023*sin(u*31)-.15*v*v,1-v],'bdeafa',falls);
 else quad([-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0],name==='pond'?'389aaf':'ffffff',name==='pond'?water:name==='shade'?shade:14)
});
save('Terrain','mount','Đông Lĩnh • Thiên Vân');
// Bent blade geometry and small secondary branches. Fully modeled near crowns,
// simple irregular silhouettes at range. Coordinates follow a seeded growth spiral.
function spray(x,y,z,r,a,base,tip,num=9,wide=.12){
 for(let j=0;j<num;j++){
   const b=a+2.399*j,dx=cos(b),dy=sin(b),v=.44+.66*rnd();
   const X=x+r*v*dx,Y=y+r*v*dy,H=z+r*(rnd()-.45)*.63,w=wide*r;
   quad([x,y,z],[X-w*dy,Y+w*dx,H],[X+.38*r*dx,Y+.38*r*dy,H-r*.15],[X+w*dy,Y-w*dx,H+.067*r],j%3?base:tip,leaf)
 }
}
for(const name of ['pine','bloom','bamboo','willow'])asset(name,()=>{
 const bamboo=name==='bamboo',pink=name==='bloom',willow=name==='willow';
 const cols=pink?['a94d68','e58a9c','ffcabb']:bamboo?['356535','62974b','93b649']:willow?['4b712e','77933d','adc756']:['173c30','305e39','70904c'];
 const stems=bamboo?(lite?4:8):1,h0=willow?6.9:pink?6.25:8.66;
 for(let j=0;j<stems;j++){
   const a0=j*2.39,dx=cos(a0),dy=sin(a0),x=j?.897*dx:0,y=j?1.29*dy:0,H=h0+(bamboo?1.94*sin(j*4.33):0);
   const knot=t=>[x+.62*dx*t+.37*sin(t*4)*(!bamboo),y+.39*t*dy-.27*t*(1-t),H*t];
   const radius=bamboo?.083:.425;
   if(lite)tube([x,y,-1],knot(1),radius,bamboo?'668841':oak,wood,5,.074);
   else for(let i=0;i<6;i++){
      let r=radius*(1-.124*i);
      tube(knot(i?i/6:-.17),knot((i+1)/6),r,bamboo?'6b9344':oak,wood,bamboo?5:8,r-.122*radius);
      if(bamboo)tube(knot(i/6),knot(i/6+.007),r*1.26,'b3bc61',wood,5)
   }
   const count=bamboo?(lite?2:4):lite?7:13;
   for(let i=0;i<count;i++){
     const t=i/count,a=2.399*i+a0+.28*sin(i),r=bamboo?.925:willow?2.98-t*.72:3.27-2.52*t;
     const o=knot(.34+.61*t),u=cos(a),v=sin(a),end=[o[0]+r*u,o[1]+r*v,o[2]+(bamboo?.62:1.27+.42*sin(i))];
     const mid=[o[0]+.55*r*u-v*.24,o[1]+.55*r*v+u*.24,o[2]+.36];
     if(lite)tube(o,end,bamboo?.034:.11,oak,wood,4,.031);
     else{
       tube(o,mid,bamboo?.04:.153,bamboo?'617938':oak,wood,5,bamboo?.035:.095);
       tube(mid,end,bamboo?.036:.098,bamboo?'617938':oak,wood,5,.025)
     }
     let [p,q,z]=end,w=bamboo?.674:1.843-.61*t;
     if(lite){
        oval(p,q,z,w,w*.84,w*(pink?.51:.32),cols[i%2],leaf,5,3);
        continue
     }
     if(bamboo){spray(p,q,z,w,a,cols[1],cols[2],13,.083);continue}
     for(let k=0;k<3;k++){
        const b=a+2.39*k,R=w*(k?.74:1);
        let X=p+.54*R*cos(b),Y=q+.54*R*sin(b),Z=z+.31*k;
        if(k)tube(mid,[X,Y,Z],.053,oak,wood,4,.023);
        grid(7,4,(u,v)=>{
          let s=T*u,d=sin(.03+3.09*v)*R*(1+.122*cos(s*4+k)+.11*sin(s*6));
          return [X+d*cos(s),Y+.84*d*sin(s),Z-(pink?.47:.259)*R*cos(.03+3.09*v)+.109*cos(s*3)*d]
        },cols[k],leaf);
        for(let m=0;m<6;m++){
          let b2=b+T*m/6,px=X+cos(b2)*R*.85,py=Y+sin(b2)*R*.69,pz=Z+.18*sin(3*m);
          spray(px,py,pz,R*.4,b2,cols[k],cols[2],5,.188);
          if(pink&&k===2)oval(px,py,pz,.25,.25,.256,'ffdfd9',leaf,5,3);
          if(willow&&k===0){
            const d=1.2+2*rnd();
            for(let a=0;a<6;a++){
              let h=pz-a*d/6;
              quad([px-.105,py,h],[px+.102,py+.095,h],[px+.08,py+.12,h-d/6],[px-.063,py,h-d/6],cols[1+((m+a)%2)],leaf)
            }
          }
        }
     }
   }
 }
},true);
for(let name of ['tuft','herb','wild'])asset(name,()=>{
 for(let i=0;i<30;i++){
   const a=i*2.399,x=cos(a)*rnd(),y=sin(a)*rnd(),h=.145+rnd()*.367,d=.069+.268*rnd(),w=.011+.026*rnd(),X=cos(2*a),Y=sin(2*a);
   const glume=name==='wild',c=name==='herb'?'5d9331':glume?'698943':['8e9d43','728939','b7ac57','b8a447'][i%4];
   const tip=[x+X*d,y+Y*d,h];
   quad([x-w*Y,y+w*X,-.09],[x+w*Y,y-w*X,-.09],[tip[0]+.006*Y,tip[1]-.006*X,h],tip,c,grass);
   if(name!=='tuft'&&i%5===0){
      const color=glume?(i%2?'d7a7dc':'f9db66'):'ec715f';
      oval(...tip,.046,.047,.047,color,grass,5,3)
   }
 }
});
asset('waterlily',()=>{
  for(let j=0;j<5;j++){
    const a=j*2.399,r=.29+.27*rnd(),x=.563*cos(a),y=.569*sin(a);
    grid(10,2,(u,v)=>[x+r*cos(5.99*u)*v,y+.91*r*sin(5.99*u)*v,.041+j*.009+.038*v*v],['316839','619341','507c36'][j%3],leaf)
  }
  tube([0,0,-.32],[0,0,.263],.023,'5f7c32',leaf);
  for(let j=0;j<19;j++){
    const a=T*j/9+(j>=9?.44:0),h=j>=9?.412:.25,r=j>=9?.177:.321;
    grid(4,5,(u,v)=>{
       const w=.124*(2*u-1)*sin(v*3.106),d=r*v;
       return [d*cos(a)-w*sin(a),d*sin(a)+w*cos(a),.243+h*v*v+.06*(2*u-1)**2*sin(3.106*v)]
    },j>=9?'fff2ec':j%2?'ef8aa8':'f5afbf',leaf)
  }
  oval(0,0,.356,.086,.086,.1,'ffbc34',gold)
});
asset('creeper',()=>{
  for(let j=0;j<5;j++){
    const x=j*.41,d=1.73+1.28*rnd();
    for(let i=0;i<8;i++){
       const q=x+.135*cos(i+j),z=-d*i/8;
       tube([q,0,z],[x+.135*cos(i+j+1),0,z-d/8],.022,'566d31',leaf,3);
       spray(q,-.034,z,.19,i, i%2?'62883a':'458040','a0b742',4,.27)
    }
  }
});

save('Vegetation','forest','Toàn tuyến');
import {sculpt} from "./spirits.mjs";
import {pack} from "./pack.mjs";
sculpt({asset,grid,tube,oval,cord,loop,save,low:()=>lite});
await pack("Creatures/guardians.glb.gz");
fs.writeFileSync('manifest.json',JSON.stringify(manifest,null,1)+'\n');
