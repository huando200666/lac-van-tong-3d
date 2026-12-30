'use strict';
// Extra geometry for the horizon is indexed into the existing vertex buffers.
// The grid is shared across sectors and split by material so neighbouring tiles
// pick the same vertex at a seam. Cell counts remain in their original order.
const Landscape=(()=>{
 function distant(id,buffer,offset,nv,ne,tiles,levels){
   const feature=id<=-32&&id>=-36;
   if(!tiles||!(feature||id===-1||id<=-20&&id>=-25||id===-51))return null;
   const pos=new Float32Array(buffer,offset,nv*4);
   const bytes=new Uint8Array(buffer,offset,nv*16);
   const src=new Uint32Array(buffer,offset+nv*16,ne);
   const count=levels[levels.length-1],extra=new Uint32Array(count);
   const grid=new Map(),mapping=new Uint32Array(nv);
   const original=new Uint32Array(Math.min(count,nv)+1);
   // Reuse indices, including those of faces that collapse to a line.
   function vertex(i){
     if(mapping[i])return mapping[i];
     const k=bytes[i*16+15];
     const s=feature?(id===-32||id===-33 ? .39 : .64):
         k===3?5.42:k===4||k===14?1.94:k===1||k===2||k===26?1.12:2.47;
     const x=Math.round(pos[4*i]/s),y=Math.round(pos[4*i+1]/s),z=Math.round(pos[4*i+2]/s);
     const cell=((x*8192+y)*8192+z)*64+k;
     let target=grid.get(cell);
     if(target===undefined){target=grid.size+1;grid.set(cell,target);original[target]=i}
     mapping[i]=target;
     return target;
   }
   // Several cliff faces collapse onto exactly the same three source
   // vertices. Only merge within a tile so independent LODs stay watertight.
   // Give each grid cell a compact index. The 3 x 17-bit key fits in 53 bits.
   const faces=new Set();
   let cursor=ne-count,w=0;
   for(const tile of tiles){
     const start=w,end=cursor+tile[5+levels.length];
     faces.clear();
     for(;cursor<end;cursor+=3){
        const a=vertex(src[cursor]),b=vertex(src[cursor+1]),c=vertex(src[cursor+2]);
        if(a===b||b===c||c===a)continue;
        if(grid.size<131072){
           const lo=Math.min(a,b,c),hi=Math.max(a,b,c),mid=a+b+c-lo-hi;
           const key=(lo*131072+mid)*131072+hi;
           if(faces.has(key))continue;
           faces.add(key)
        }
        extra[w++]=original[a];extra[w++]=original[b];extra[w++]=original[c]
     }
     tile.farStart=ne+start;tile.farCount=w-start;tile.distant=false;
   }
   return extra.subarray(0,w)
 }
 // A single repeatable mipmapped texture supplies the cloud density, rock
 // grain and fine surface detail. No texture downloads or per-frame uploads.
 function textures(gl,programs){
   let seed=192237;
   const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
   const sat=v=>Math.max(0,Math.min(1,v));
   const lerp=(a,b,t)=>a+(b-a)*t;
   const fade=t=>t*t*(3-2*t);
   const N=256,n=N*N,data=new Uint8Array(n*4);
   const octaves=[];
   for(let w=4;w<=N;w*=2){
     const values=Float32Array.from({length:w*w},random),plane=new Float32Array(n);
     for(let i=0;i<n;i++){
       const x=i%N*w/N,y=(i>>8)*w/N,u=x|0,v=y|0,a=(u+1)%w,b=(v+1)%w;
       plane[i]=lerp(lerp(values[v*w+u],values[v*w+a],fade(x-u)),lerp(values[b*w+u],values[b*w+a],fade(x-u)),fade(y-v))
     }
     octaves.push(plane)
   }
   const [a,b,c,d,e,f,g]=octaves;
   for(let i=0;i<n;i++){
      const vapor=.47*a[i]+.255*b[i]+.139*c[i]+.076*d[i]+.039*e[i]+.021*g[i];
      const vein=Math.abs(.6*c[i]+.21*d[i]+.12*e[i]+.07*g[i]-.49);
      data[i*4]=255*sat(.5+1.34*(vapor-.5));
      data[i*4+1]=255*sat(.13+1.18*vein+.24*e[i]+.26*f[i]+.19*g[i]);
      data[i*4+2]=255*sat(.56*d[i]+.27*e[i]+.17*f[i]);
      data[i*4+3]=255*g[i]
   }
   function upload(unit,name,w,h,arr){
      const T=gl.TEXTURE_2D;
      gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,gl.createTexture());
      gl.texImage2D(T,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,arr);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(T);
      for(const program of programs){
         const loc=gl.getUniformLocation(program,name);
         if(loc!==null){gl.useProgram(program);gl.uniform1i(loc,unit)}
      }
   }
   upload(2,'grainMap',N,N,data);
   // Three irregular karst skylines, wrapped over 360 degrees. Their projected
   // height and parallax depend on the camera. All are behind playable terrain.
   const width=4096,skyline=new Uint8Array(4*width);
   for(let layer=0;layer<3;layer++){
     const profile=new Float32Array(width);
     for(let i=0;i<53+12*layer;i++){
       const center=Math.floor(random()*width),r=18+random()*52,height=.165+random()*.73;
       for(let x=-Math.ceil(r);x<=r;x++){
          const l=(center+x+width)%width;
          const s=sat(1-((x/r)**2));
          const tooth=.055*(e[l]-.5)+.078*(d[l]-.5)+.15*(b[l]-.5);
          profile[l]=Math.max(profile[l],(height+tooth)*s**.425);
       }
     }
     for(let i=0;i<width;i++){
       const trees=Math.abs(g[i]-.44)*.043+.031*(f[i]-.5);
       skyline[4*i+layer]=255*sat(profile[i]+trees)
     }
   }
   upload(3,'peaksMap',width,1,skyline);
   gl.activeTexture(gl.TEXTURE0);
 }
 // Soft ribbons above gullies only. Never wrap the hero in a fog sprite.
 function banks(e,t,rt,up,instance,light){
    if(e[2]<-23||e[2]>206||e[1]>205)return;
    const q=quality,limit=[190,250,330][q]*landZoom;
    const fade=(1-smooth(135,206,e[2]))*smooth(-23,1,e[2]);
    if(fade<.005)return;
    for(let j=0;j<38;j++){
       const x=216*Math.sin(j*13.426)+10*Math.cos(t*.062+j),
             y=-4+145*Math.cos(j*5.714)+6*Math.sin(t*.04+.47*j),
             z=-6+7*Math.cos(j*7.26);
       const d=Math.hypot(e[0]-x,e[1]-y,e[2]-z);
       if(d>limit||d<44||!visible([x,y,z,59,59,21],0,false))continue;
       const a=fade*smooth(44,90,d)*(1-smooth(limit*.78,limit,d))*(.425+.137*Math.sin(14*j));
       const w=32+15*Math.sin(j*16.52);
       instance('hPuff',[mul(rt,w*1.26),mul(up,w*.368),Z,[x,y,z]],[.9-.62*light,.97-.58*light,1-.48*light],a,3);
    }
 }
 // Tufts follow branches and share the original per-species draw calls.
 // Foliage density falls with distance. The shadow pass uses the
 // original solid canopy, never the camera-facing leaves.
 function leaves(data,offset,nv,ne,levels,id){
   const raw=new Uint8Array(data,offset,nv*16);
   const anchors=[];
   for(let i=0;i<nv;i++)if(raw[i*16+15]===6)anchors.push(i);
   if(!anchors.length)return null;
   const base=(nv+3)&~3,tier=[80,49,26,9],trunk=base+tier[0]*4,vertices=new Uint8Array(16*(trunk+9));
   vertices.set(raw);
   let seed=id*2731;
   const rand=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
   for(let i=0;i<tier[0];i++){
      let a=16*anchors[Math.floor(anchors.length*rand())];
      for(let j=0;j<4;j++){
          const w=(base+i*4+j)*16;
          vertices.set(raw.subarray(a,a+16),w);vertices[w+15]=39
      }
   }
   const src=new Uint32Array(data,offset+nv*16,ne);
   // A thin trunk can collapse to a line when the model is decimated.
   // Join the two far crowns to the root with a tapered triangular stem.
   const coords=new Float32Array(vertices.buffer);
   let dx=0,dy=0,top=0;
   for(const i of anchors){dx+=coords[4*i];dy+=coords[4*i+1];top+=coords[4*i+2]}
   dx/=anchors.length;dy/=anchors.length;top/=anchors.length;
   const trunkIx=[];
   for(let l=0;l<3;l++)for(let j=0;j<3;j++){
      const u=l*.5,angle=j*2.0944,r=.335-.18*u,idx=trunk+l*3+j;
      const lean=l===1?.26:0;
      coords.set([dx*u+lean+r*Math.cos(angle),dy*u-lean+r*Math.sin(angle),-1+(top+1.14)*u],idx*4);
      vertices.set([76,53,39,0],idx*16+12);
      if(l<2){
         const next=trunk+3*l+(j+1)%3;
         trunkIx.push(idx,next,idx+3,idx+3,next,next+3)
      }
   }
   const indices=new Uint32Array(ne+tier.reduce((s,x)=>s+6*x,0)+trunkIx.length*2);
   let pos=0,start=0;
   for(let i=0;i<4;i++){
      const end=start+levels[i];
      indices.set(src.subarray(start,end),pos);pos+=levels[i];
      for(let j=0;j<tier[i];j++){
         const k=base+j*4;
         indices.set([k,k+1,k+2,k+2,k+1,k+3],pos);pos+=6
      }
      if(i>1){indices.set(trunkIx,pos);pos+=trunkIx.length;levels[i]+=trunkIx.length}
      levels[i]+=tier[i]*6;start=end
   }
   return {vertices,indices}
 }
 return {distant,textures,banks,leaves}
})();
