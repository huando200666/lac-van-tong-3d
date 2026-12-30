// Run from the game directory with Node. Compare each horizon tile with
// the complete set of distinct, non-collapsed faces of the original grid.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import vm from 'node:vm';
const {distant}=vm.runInNewContext(readFileSync('landscape.js','utf8')+';Landscape');
const [sectors,,lods]=JSON.parse(readFileSync('game.js','utf8').match(/^const \[sectors,forest,lods\]=(.+);$/m)[1]);
const all=gunzipSync(Buffer.concat(readdirSync('.').filter(q=>/^data-\w+-\d+\.bin$/.test(q)).sort().map(q=>readFileSync(q))));
const a=all.buffer.slice(all.byteOffset,all.byteOffset+all.length);
const face=(a,b,c)=>[a,b,c].sort((x,y)=>x-y).join(',');
let offset=4,tiles=0,total=0,unique=0;
for(let i=0;i<new Int32Array(a)[0];i++){
   const [id,n,v,e]=new Int32Array(a,offset,4),start=offset+16;
   offset=start+v*16+e*4+n*48;
   if(!sectors[id])continue;
   const coords=new Int32Array(a,start,4*v),pos=new Float32Array(a,start,4*v),bytes=new Uint8Array(a,start,v*16);
   const sums=[0,0,0];
   for(let j=0;j<coords.length;j+=4)for(let t=0;t<3;t++)pos[j+t]=(sums[t]+=coords[j+t])/2048;
   const src=new Uint32Array(a,start+v*16,e);
   for(let j=1;j<e;j++)src[j]+=src[j-1];
   const levels=lods[id],cells=sectors[id],far=distant(id,a,start,v,e,cells,levels);
   if(!far)continue;
   const grid=new Map(),cache=new Map();
   function vertex(i){
      if(cache.has(i))return cache.get(i);
      const k=bytes[i*16+15];
      const size=id<=-32&&id>=-36?(id>=-33?.39:.64):
         k===3?5.42:k===4||k===14?1.94:[1,2,26].includes(k)?1.12:2.47;
      const key=[k,...[0,1,2].map(z=>Math.round(pos[i*4+z]/size))].join(',');
      if(!grid.has(key))grid.set(key,i);
      cache.set(i,grid.get(key));return cache.get(i)
   }
   let j=e-levels.at(-1),out=0;
   for(const box of cells){
      tiles++;
      const set=new Set(),end=j+box[5+levels.length];
      for(;j<end;j+=3){
         const x=vertex(src[j]),y=vertex(src[j+1]),z=vertex(src[j+2]);
         if(x===y||x===z||y===z)continue;
         total++;set.add(face(x,y,z))
      }
      assert.equal(box.farStart-e,out);unique+=set.size;
      const limit=out+box.farCount;
      for(;out<limit;out+=3)assert(set.delete(face(far[out],far[out+1],far[out+2])),'Repeated or unexpected face');
      assert.equal(set.size,0,'Missing distant geometry')
   }
   assert.equal(out,far.length);assert.equal(j,e)
}
assert(tiles&&unique<total);
console.log({tiles,total,unique,removed:total-unique})
