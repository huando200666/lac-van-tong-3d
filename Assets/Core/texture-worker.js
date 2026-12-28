// Decode off the render thread. KTX data remains GPU-compressed where supported.
'use strict';
let codec;
async function decodeKTX(buffer,format){
 if(!codec){
   importScripts('../Vendor/basis_transcoder.js');
   codec=BASIS({locateFile:name=>'../Vendor/'+name}).then(m=>{m.initializeBasis();return m})
 }
 const api=await codec,file=new api.KTX2File(new Uint8Array(buffer)),levels=[];
 try{
   const width=file.getWidth(),height=file.getHeight();
   if(!file.isValid()||width!==height||width>4096||!file.startTranscoding())throw Error('KTX2');
   for(let m=0;m<file.getLevels();m++){
     let data=new Uint8Array(file.getImageTranscodedSizeInBytes(m,0,0,format));
     if(!file.transcodeImage(data,m,0,0,format,0,-1,-1))throw Error('Basis level '+m);
     levels.push({w:Math.max(1,width>>m),h:Math.max(1,height>>m),data})
   }
   return levels
 }finally{file.close();file.delete()}
}
// Radiance RGBE scanlines to RGBM. Square-root transfer keeps shading stable across mips.
function sky(bytes){
 const b=new Uint8Array(bytes);
 let index=0;
 function line(){let v='';while(index<b.length&&b[index]!==10&&v.length<1024)v+=String.fromCharCode(b[index++]);index++;return v}
 while(line()&&index<1024){}
 const match=line().match(/^-Y (\d+) \+X (\d+)/);
 if(!match||match[2]>4096||match[1]>2048)throw Error('RGBE header');
 const w=+match[2],h=+match[1],row=new Uint8Array(w*4),data=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++){
   if(b[index]!==2||b[index+1]!==2||(b[index+2]<<8|b[index+3])!==w)throw Error('RGBE row');index+=4;
   for(let k=0;k<4;k++)for(let i=0;i<w;){
      const n=b[index++],len=n>128?n-128:n;
      if(!n||i+len>w)throw Error('RGBE packet');
      if(n>128)row.fill(b[index++],k*w+i,k*w+i+len);
      else{row.set(b.subarray(index,index+len),k*w+i);index+=len}
      i+=len
   }
   for(let i=0;i<w;i++){
      const m=4*(i+j*w),s=2**(row[3*w+i]-136);
      const peak=Math.max(1,Math.min(255,Math.ceil(s*Math.max(row[i],row[w+i],row[w*2+i])*255/16)));
      data[m+3]=peak;
      for(let k=0;k<3;k++)data[m+k]=Math.min(255,Math.sqrt(s*row[w*k+i]*255/(peak*16))*255)
   }
 }
 return [{w,h,data}]
}
self.onmessage=async({data:{id,bytes,format}})=>{
 try{
   const levels=format===-1?sky(bytes):await decodeKTX(bytes,format);
   postMessage({id,levels},levels.map(l=>l.data.buffer))
 }catch(err){postMessage({id,error:err.message})}
};
