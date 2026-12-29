import {createRequire} from 'node:module';
import {gzipSync,gunzipSync} from 'node:zlib';
import fs from 'node:fs';
// Build dependency only. npm install --no-save meshoptimizer@0.24.0
export async function pack(path){
 const {MeshoptEncoder:encoder,MeshoptDecoder:decoder}=createRequire(import.meta.url)('meshoptimizer');
 await Promise.all([encoder.ready,decoder.ready]);
 const file=gunzipSync(fs.readFileSync(path)),n=file.readUInt32LE(12),doc=JSON.parse(file.subarray(20,20+n)),bin=file.subarray(28+n);
 let at=0;const blocks=[],ext='EXT_meshopt_compression';
 for(const [i,view] of doc.bufferViews.entries()){
    const a=doc.accessors.find(a=>a.bufferView===i),src=bin.subarray(view.byteOffset,view.byteOffset+view.byteLength);
    const mode=view.target===34963?'INDICES':'ATTRIBUTES',stride=src.length/a.count;
    const b=encoder.encodeGltfBuffer(src,a.count,stride,mode),test=Buffer.alloc(src.length);
    decoder.decodeGltfBuffer(test,a.count,stride,b,mode);
    if(!src.equals(test))throw Error('Round trip '+i);
    view.buffer=1;view.extensions={[ext]:{buffer:0,byteOffset:at,byteLength:b.byteLength,byteStride:stride,count:a.count,mode,filter:'NONE'}};
    const bytes=Buffer.alloc((b.length+3)&~3);bytes.set(b);at+=bytes.length;blocks.push(bytes)
 }
 doc.extensionsUsed=doc.extensionsRequired=[ext];
 doc.buffers=[{byteLength:at},{byteLength:bin.length,extensions:{[ext]:{fallback:true}}}];
 const json=Buffer.from(JSON.stringify(doc)),j=Buffer.alloc((json.length+3)&~3,32);json.copy(j);
 const header=Buffer.from(new Uint32Array([0x46546c67,2,28+j.length+at,j.length,0x4e4f534a]).buffer);
 const output=Buffer.concat([header,j,Buffer.from(new Uint32Array([at,0x004e4942]).buffer),...blocks]);
 fs.writeFileSync(path,gzipSync(output,{level:9}))
}
