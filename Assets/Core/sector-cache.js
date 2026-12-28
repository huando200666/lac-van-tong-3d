// Assemble the currently visible index ranges on the GPU. Keep only two selection
// arrays per group, with separate storage for each view. No readback or vertex copy.
const VisibleGeometry=(()=>{
 const batches=new WeakMap();
 function submit(entry,n){
   if(!n)return;
   if(![-1,-22,-23].includes(entry.id)){submitTiles(n);return}
   const E=gl.ELEMENT_ARRAY_BUFFER,src=gl.COPY_READ_BUFFER,dst=gl.COPY_WRITE_BUFFER;
   let c=batches.get(entry);
   if(!c){
     const original=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
     const joined=gl.createBuffer();
     gl.bindBuffer(E,joined);
     c={original,joined,capacity:0,len:-1,start:new Int32Array(batchSizes.length),size:new Int32Array(batchSizes.length)};
     batches.set(entry,c)
   }
   let change=n!==c.len,total=0;
   for(let j=0;j<n;j++){
     if(batchOffsets[j]!==c.start[j]||batchSizes[j]!==c.size[j])change=true;
     total+=batchSizes[j]
   }
   if(change){
     gl.bindBuffer(src,c.original);
     gl.bindBuffer(dst,c.joined);
     if(c.capacity<total){
       c.capacity=Math.ceil(total/65536)*65536;
       gl.bufferData(dst,c.capacity*4,gl.DYNAMIC_COPY)
     }
     let off=0;
     for(let j=0;j<n;j++){
        const size=c.size[j]=batchSizes[j],start=c.start[j]=batchOffsets[j];
        gl.copyBufferSubData(src,dst,start,off,size*4);
        off+=size*4
     }
     c.len=n;
     gl.bindBuffer(src,null);gl.bindBuffer(dst,null)
   }
   gl.bindBuffer(E,c.joined);gl.drawElements(gl.TRIANGLES,total,gl.UNSIGNED_INT,0);gl.bindBuffer(E,c.original)
 }
 return {submit}
})();
