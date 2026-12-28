'use strict';
const SkyVault=(()=>{
 const root=new URL('./Assets/',document.baseURI),pending=new Map(),textures=new Map(),workers=new Map(),loaders=new Map();
 const url=path=>new URL(path,root).href+'?v=sonha1';
 let worker,serial=0,idle=0,epoch=0,desired=-1,current=Promise.resolve(),streamed=0;
 async function bytes(path){
   if(!pending.has(path)){
     const task=(async()=>{
       const response=await fetch(url(path));
       if(!response.ok)throw Error(path+' · '+response.status);
       let b=await response.arrayBuffer();streamed+=b.byteLength;
       if(path.endsWith('.gz')&&new Uint8Array(b)[0]===31)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
       return b
     })().finally(()=>pending.delete(path));
     pending.set(path,task)
   }
   return pending.get(path)
 }
 function script(path){
   if(!loaders.has(path))loaders.set(path,new Promise((ok,no)=>{
     const s=document.createElement('script');s.src=url(path);s.onload=ok;s.onerror=()=>{loaders.delete(path);no(Error(path))};document.head.appendChild(s)
   }));
   return loaders.get(path)
 }
 async function gltf(path){
   const data=await bytes(path),bin=new DataView(data),json=b=>JSON.parse(new TextDecoder().decode(b));
   let doc,buffers=[];
   if(bin.getUint32(0,true)===0x46546c67){
     if(bin.getUint32(4,true)!==2||bin.getUint32(8,true)!==data.byteLength)throw Error(path);
     const n=bin.getUint32(12,true);doc=json(new Uint8Array(data,20,n));
     buffers[0]=new Uint8Array(data,28+n)
   }else doc=json(data);
   if(!doc.asset.version.startsWith('2.'))throw Error('glTF 2.0');
   await Promise.all(doc.buffers.map(async(b,i)=>{
     if(!b.uri)return;
     const u=new URL(b.uri,new URL(path,root));
     if(!u.href.startsWith(root.href))throw Error('External buffer');
     buffers[i]=new Uint8Array(await bytes(u.href.slice(root.href.length)))
   }));
   const views=await Promise.all(doc.bufferViews.map(async v=>{
     const ex=v.extensions?.EXT_meshopt_compression;
     if(ex){
       await script('Vendor/meshopt_decoder.js');await MeshoptDecoder.ready;
       const out=new Uint8Array(v.byteLength),off=ex.byteOffset||0;
       MeshoptDecoder.decodeGltfBuffer(out,ex.count,ex.byteStride,buffers[ex.buffer].subarray(off,off+ex.byteLength),ex.mode,ex.filter);
       return out
     }
     const start=v.byteOffset||0;return buffers[v.buffer].subarray(start,start+v.byteLength)
   }));
   function view(i){
      const a=doc.accessors[i],offset=a.byteOffset||0;
      return views[a.bufferView].subarray(offset)
   }
   function floats(i){const a=view(i);return new Float32Array(a.buffer,a.byteOffset,a.byteLength/4)}
   const clips=(doc.animations||[]).map(anim=>({name:anim.name,channels:anim.channels.map(ch=>{
     const s=anim.samplers[ch.sampler];return {...ch.target,times:floats(s.input),values:floats(s.output),interpolation:s.interpolation||'LINEAR'}
   })}));
   return {doc,view,clips,floats}
 }
 function releaseWorker(){
   if(worker)worker.terminate();worker=null;
   for(const job of workers.values())job.no(Error('Texture worker'));workers.clear()
 }
 function decode(b,format){
   clearTimeout(idle);
   if(!worker){
     worker=new Worker(url('Core/texture-worker.js'));
     worker.onmessage=({data:{id,levels,error}})=>{
       const job=workers.get(id);workers.delete(id);
       if(!workers.size)idle=setTimeout(releaseWorker,7500);
       if(error)job.no(Error(error));else job.ok(levels)
     };
     worker.onerror=releaseWorker
   }
   return new Promise((ok,no)=>{const id=++serial;workers.set(id,{ok,no});worker.postMessage({bytes:b.slice(0),format,id})})
 }
 async function texture(slot,path,generation){
   if(textures.get(slot)?.path===path)return;
   const buf=await bytes(path);
   if(generation!==epoch)return;
   const bc=gl.getExtension('WEBGL_compressed_texture_s3tc'),etc=gl.getExtension('WEBGL_compressed_texture_etc');
   const format=slot===6?-1:bc?2:etc?0:13;
   let levels=await decode(buf,format);
   if(generation!==epoch)return;
   const tex=gl.createTexture(),T=gl.TEXTURE_2D;
   gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(T,tex);
   let size=0;
   for(const [i,{w,h,data}] of levels.entries()){
     if(format===0||format===2)gl.compressedTexImage2D(T,i,format===0?etc.COMPRESSED_RGB8_ETC2:bc.COMPRESSED_RGB_S3TC_DXT1_EXT,w,h,0,data);
     else gl.texImage2D(T,i,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
     size+=data.byteLength
   }
   if(slot===6){gl.generateMipmap(T);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
   gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.activeTexture(gl.TEXTURE0);
   if(textures.has(slot))gl.deleteTexture(textures.get(slot).tex);
   textures.set(slot,{path,tex,size,format});
   redraw()
 }
 function set(q){
   if(q===desired)return current;
   desired=q;const g=++epoch,tasks=[];
   const ask=(slot,path)=>tasks.push(texture(slot,path,g).catch(err=>console.warn(path,err.message)));
   const size=Math.min([1024,2048,2048,4096][q],gl.getParameter(gl.MAX_TEXTURE_SIZE));
   ask(4,'Textures/dye-'+size+'.ktx2');
   ask(5,'Textures/vector-'+Math.min(2048,size)+'.ktx2');
   if(q>=2)ask(6,'HDRI/kloofendal.hdr');
   else if(textures.has(6)){gl.deleteTexture(textures.get(6).tex);textures.delete(6)}
   current=Promise.all(tasks);return current
 }
 function bind(pr){
   const pbr=textures.has(4)&&textures.has(5),env=textures.has(6);
   for(let i=0;i<3;i++){
     const slot=i+4;
     gl.uniform1i(loc(pr,['albedoAtlas','reliefAtlas','dome'][i]),textures.has(slot)?slot:2)
   }
   gl.uniform3f(loc(pr,'library'),+pbr,+env,desired);
 }
 function status(){return {mb:+(streamed/1048576).toFixed(2),maps:[...textures.values()].map(o=>[o.path,o.format,o.size]),pending:pending.size,decoding:workers.size}}
 return {bytes,gltf,set,bind,status,settled:()=>current}
})();
