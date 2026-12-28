// Local-only interchange. Use the built-in bind pose and joint names when
// sculpting. Geometry replaces named slots, never the input or gameplay rig.
const origin=[0,0,0],parts=[],bones=[],chains=new Map();
function bone(name,p,parent){
 const j=bones.length;bones.push({name,p,parent});return j
}
function part(name,j,offset=origin,chain=null){parts.push({name,j,offset,chain})}
const hips=bone('Hips',[0,0,1.066]),chest=bone('Spine',[0,0,1.066],hips),head=bone('Head',[0,0,1.6],chest);
part('body',chest);part('head',head);part('pin',head);
for(const [name,j,z,l,list] of [
 ['Hem',hips,1.072,.243,['robe','jadeSilk','sash-1','sash1']],
 ['Hair',chest,1.733,.286,['tail']],['Charm',hips,1.114,.162,['bi']]
]){
 const chain=[j];
 for(let i=0;i<4;i++)chain.push(bone(name+(i+1),[0,0,z-i*l],chain[i]));
 chains.set(name,{z,l,chain});
 for(const n of list)part(n,j,origin,name)
}
for(const s of [-1,1]){
 const side=s===1?'R':'L';
 const arm=[s*.238,0,1.458],wrist=[s*.238,0,1.17],leg=[s*.089,0,.987],calf=[s*.089,0,.497];
 const a=bone('UpperArm.'+side,arm,chest),b=bone('Forearm.'+side,wrist,a);
 const c=bone('Thigh.'+side,leg,hips),d=bone('Shin.'+side,calf,c);
 part('upper'+s,a,arm);part('lower'+s,b,wrist);part('thigh'+s,c,leg);part('shin'+s,d,calf);
 if(s===1){
   const grip=[s*.238,.006,.779],j=bone('Weapon.R',grip,b);
   part('blade',j,grip);part('inscription',j,grip)
 }
}
// Tilt the sword out of the forearm in the editable bind pose.
function sword(name,[x,y,z],sign){
 if(name!=='blade'&&name!=='inscription')return [x,y,z];
 const r=sign*1.978;
 return [x*Math.cos(r)+z*Math.sin(r),y,-x*Math.sin(r)+z*Math.cos(r)]
}
const toY=([x,y,z])=>[x,z,-y],toZ=([x,y,z])=>[x,-z,y];
const plus=(v,b,f=1)=>v.map((x,i)=>x+f*b[i]);
const pad=n=>Math.ceil(n/4)*4;
const materials=[['Silk',0,.52],['Hair',.5,.39],['Skin',1,.57],['Gilt',2,.29],['Jade',3,.24],['Rune',4,.29]];
const dye=a=>a<=.3?0:a<.8?1:a<1.38?2:a<2.45?3:a<3.49?4:5;
export function template(bytes,table){
 const length=new Uint32Array(bytes)[0],V=new Float32Array(bytes,4,length/4),I=new Uint32Array(bytes,4+length);
 const chunks=[],nodes=[],meshes=[],accessors=[],bufferViews=[];
 let size=0;
 function pack(data,type,componentType=5126,bounds=false){
   const dim={SCALAR:1,VEC3:3,VEC4:4,MAT4:16}[type],count=data.length/dim;
   const c=componentType===5126?new Float32Array(data):componentType===5123?new Uint16Array(data):new Uint32Array(data);
   const a={type,count,componentType,bufferView:chunks.length};
   if(bounds){
     a.min=Array(dim).fill(Infinity);a.max=Array(dim).fill(-Infinity);
     for(let i=0;i<c.length;i++){const j=i%dim;a.min[j]=Math.min(a.min[j],c[i]);a.max[j]=Math.max(a.max[j],c[i])}
   }
   chunks.push(new Uint8Array(c.buffer));bufferViews.push({buffer:0,byteOffset:size,byteLength:c.byteLength});size+=pad(c.byteLength);
   return accessors.push(a)-1
 }
 const ib=[];
 for(const {name,p,parent} of bones){
   const node={name,translation:toY(plus(p,bones[parent]?.p||origin,-1))};
   const j=nodes.push(node)-1;
   if(parent!==undefined)(nodes[parent].children??=[]).push(j);
   ib.push(1,0,0,0,0,1,0,0,0,0,1,0,...toY(p).map(x=>-x),1)
 }
 const skins=[{name:'KiemTu',joints:bones.map((_,i)=>i),skeleton:0,inverseBindMatrices:pack(ib,'MAT4')}];
 const roots=[0];
 for(const {name,j,offset,chain} of parts){
   const [a,n]=table[name],map=new Map(),P=[],N=[],C=[],W=[],J=[],sets=materials.map(()=>[]);
   for(let i=a;i<a+n;i++){
     const id=I[i],v=id*10;
     if(!map.has(id)){
       map.set(id,map.size);
       let p=Array.from(V.subarray(v,v+3));const normal=Array.from(V.subarray(v+3,v+6));
       P.push(...toY(plus(sword(name,p,1),offset)));
       const len=Math.hypot(...normal);
       N.push(...(len>1e-5?toY(sword(name,normal.map(m=>m/len),1)):[0,1,0]));
       const col=Array.from(V.subarray(v+6,v+9)),tag=dye(V[v+9]);
       if(!tag&&col[0]<.32&&col[2]>.39&&col[2]>col[1]+.115)col.splice(0,3,.918,.893,.841);
       if(name==='blade'&&tag===4&&p[2]>.183)col.splice(0,3,.74,.825,.87);
       C.push(...col.map(c=>Math.min(1,c*c)));
       if(chain){
         const b=chains.get(chain),weight=Math.max(0,Math.min(3.99999,(b.z-p[2])/b.l)),i=Math.floor(weight),t=weight-i;
         J.push(b.chain[i],t>0?b.chain[i+1]:0,0,0);W.push(1-t,t,0,0)
       }else{J.push(j,0,0,0);W.push(1,0,0,0)}
     }
     sets[dye(V[I[i-i%3]*10+9])].push(map.get(id))
   }
   const attributes={POSITION:pack(P,'VEC3',5126,true),NORMAL:pack(N,'VEC3'),COLOR_0:pack(C,'VEC3'),WEIGHTS_0:pack(W,'VEC4'),JOINTS_0:pack(J,'VEC4',5123)};
   const primitives=[];sets.forEach((s,material)=>{if(s.length)primitives.push({attributes,indices:pack(s,'SCALAR',5125),material})});
   roots.push(nodes.push({name,mesh:meshes.length,skin:0})-1);meshes.push({name,primitives})
 }
 for(const mesh of meshes)for(const p of mesh.primitives){
    for(const index of Object.values(p.attributes))bufferViews[accessors[index].bufferView].target=34962;
    bufferViews[accessors[p.indices].bufferView].target=34963
 }
 const times=pack([0,.75,1.5,2.25,3],'SCALAR',5126,true),samplers=[],channels=[];
 for(const [node,angle,axis] of [[chest,.019,0],[head,.053,1],[chains.get('Hair').chain[2],.071,2],[chains.get('Hem').chain[3],-.042,2]]){
   const v=[];
   for(const t of [0,1,0,-1,0]){
     const q=[0,0,0,Math.cos(angle*t/2)];q[axis]=Math.sin(angle*t/2);v.push(...q)
   }
   channels.push({sampler:samplers.length,target:{node,path:'rotation'}});
   samplers.push({input:times,output:pack(v,'VEC4')})
 }
 const doc={asset:{version:'2.0',generator:'Lac Van Tong • Kiem Tu'},scene:0,scenes:[{nodes:roots}],nodes,meshes,skins,
  animations:[{name:'Idle',samplers,channels}],materials:materials.map(([name,a,r])=>({name,doubleSided:true,pbrMetallicRoughness:{metallicFactor:a===2?.84:0,roughnessFactor:r}})),accessors,bufferViews,buffers:[{byteLength:size}]};
 const json=new TextEncoder().encode(JSON.stringify(doc)),end=20+pad(json.length),out=new Uint8Array(end+8+size);
 new Uint32Array(out.buffer,0,5).set([0x46546c67,2,out.length,end-20,0x4e4f534a]);
 out.fill(32,20,end);out.set(json,20);new Uint32Array(out.buffer,end,2).set([size,0x004e4942]);
 chunks.forEach((c,i)=>out.set(c,end+8+bufferViews[i].byteOffset));
 return out.buffer
}
export function importMesh(data,bytes,table){
 function check(ok){if(!ok)throw Error('GLB không đúng mẫu. Hãy dùng tệp mẫu, giữ tên mesh, màu đỉnh và tư thế gốc.')}
 check(data.byteLength>28&&data.byteLength<=16*1024*1024);
 const hdr=new Uint32Array(data,0,5),offset=28+hdr[3];
 check(hdr[0]===0x46546c67&&hdr[1]===2&&hdr[2]===data.byteLength&&hdr[4]===0x4e4f534a&&offset<=data.byteLength);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,hdr[3])));
 check(doc.asset.version==='2.0'&&doc.buffers.length===1&&!doc.buffers[0].uri&&new Uint32Array(data,offset-4,1)[0]===0x004e4942);
 function read(id,dim,idx=false){
   const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],C=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType];
   const d=({SCALAR:1,VEC3:3,VEC4:4})[a.type];
   check(C&&d===dim&&v.buffer===0&&!a.sparse&&Number.isInteger(a.count)&&a.count>0&&a.count<=(idx?720000:180000));
   const s=C.BYTES_PER_ELEMENT,step=v.byteStride||s*d,b=offset+(v.byteOffset||0)+(a.byteOffset||0);
   check(b>=offset&&step>=s*d&&b+step*(a.count-1)+d*s<=data.byteLength);
   const w=a.normalized&&s<4?1/(2**(8*s)-1):1;
   const arr=new C(data,b,((a.count-1)*step)/s+d);
   return {n:a.count,get(i){return Array.from(arr.subarray(i*step/s,i*step/s+d),x=>x*w)}}
 }
 const V=[],I=[],changes={},old=new Uint32Array(bytes)[0],off=(bytes.byteLength-4-old)/4;
 for(const mesh of doc.meshes){
   const slot=parts.find(p=>p.name===mesh.name||p.name===doc.nodes?.find(n=>n.mesh===doc.meshes.indexOf(mesh))?.name);
   if(!slot)continue;
   const start=I.length;
   for(const p of mesh.primitives){
     check((p.mode??4)===4&&p.indices!=null);
     const a=p.attributes,P=read(a.POSITION,3),N=read(a.NORMAL,3),C=read(a.COLOR_0,doc.accessors[a.COLOR_0].type==='VEC4'?4:3),ind=read(p.indices,1,true);
     check(P.n===N.n&&P.n===C.n&&ind.n%3===0&&I.length+ind.n<=720000);
     const mat=materials.find(([m])=>m===doc.materials[p.material].name);check(mat);
     const map=new Map();
     for(let i=0;i<ind.n;i++){
       const id=ind.get(i)[0];check(Number.isInteger(id)&&id>=0&&id<P.n);
       if(!map.has(id)){
         const pos=sword(slot.name,plus(toZ(P.get(id)),slot.offset,-1),-1),n=sword(slot.name,toZ(N.get(id)),-1),rgb=C.get(id).slice(0,3).map(Math.sqrt);
         check(pos.every(v=>Math.abs(v)<3)&&n.every(Number.isFinite)&&rgb.every(v=>v>=0&&v<=1.001)&&V.length<1800000);
         map.set(id,old/40+V.length/10);
         V.push(...pos,...n,...rgb,mat[1])
       }
       I.push(map.get(id))
     }
   }
   check(I.length>start);changes['hero'+slot.name]=[off+start,I.length-start]
 }
 check(I.length);
 if(changes.herojadeSilk)changes.herojadeLite=changes.herojadeSilk;
 const output=new ArrayBuffer(bytes.byteLength+V.length*4+I.length*4),len=old+V.length*4;
 new Uint32Array(output)[0]=len;
 new Uint8Array(output,4).set(new Uint8Array(bytes,4,old));new Float32Array(output,4+old,V.length).set(V);
 new Uint32Array(output,4+len).set(new Uint32Array(bytes,4+old));new Uint32Array(output,4+len+off*4).set(I);
 Object.assign(table,changes);return output
}
export function choose(bytes,table){
 const el=document.createElement('dialog');el.id='workshop';
 el.innerHTML='<h2>Xưởng kiếm tu</h2><p>Thử trang phục và hình thể từ GLB ngay trên máy. Mẫu sẽ trở về bản gốc khi tải lại trang.</p><button id="getRig">Tải mẫu GLB</button><label>Thử tệp GLB<input type="file" accept=".glb"></label><p role="alert"></p><button id="originalRig">Vào game với mẫu gốc</button>';
 document.body.append(el);
 return new Promise(resolve=>{
   function done(data){el.close();el.remove();resolve(data)}
   el.querySelector('#originalRig').onclick=()=>done(bytes);
   el.oncancel=e=>{e.preventDefault();done(bytes)};
   el.querySelector('#getRig').onclick=()=>{
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([template(bytes,table)],{type:'model/gltf-binary'}));
     a.download='Kiem-Tu.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
   };
   el.querySelector('input').onchange=async e=>{
     const file=e.target.files[0];if(!file)return;el.querySelector('p[role]').textContent='';
     try{
       if(file.size>16*1024*1024)throw Error('Tệp GLB tối đa 16 MiB.');
       const buf=await file.arrayBuffer();if(el.isConnected)done(importMesh(buf,bytes,table))
     }catch(err){el.querySelector('p[role]').textContent=err.message; e.target.value=''}
   };
   el.showModal()
 })
}
