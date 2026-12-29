'use strict';
// All geometry here is in game coordinates (+Z up), built with gl_VertexID.
// One persistent instance buffer. Each material submits one strip draw for
// the whole frame, including spells from simultaneous casts.
const Elemental = (() => {
 const fields = ElementalMaterials;
 // Geometry, instances per frame, blend. The two absorptive fields draw first.
 const spec = {
   magma:['PLANE',4,true], horizon:['PLANE',4,true],
   mark:['PLANE',8], nature:['PLANE',6], sigil:['PLANE',8], shock:['PLANE',32],
   ward:['CYLINDER',3], pillar:['CYLINDER',24],
   trail:['CURVE',160], wisp:['SPIRAL',56], star:['PLANE',128]
 };
 const vertex = `#version 300 es
 precision highp float;
 layout(location=0) in vec3 center;
 layout(location=1) in vec3 i;
 layout(location=2) in vec3 j;
 layout(location=3) in vec3 k;
 layout(location=4) in vec4 color;
 layout(location=5) in vec4 packet;
 uniform vec3 cameraPosition,forward,right,skyUp;
 uniform vec2 lens;
 uniform float slices;
 out vec2 vUv;
 out vec3 vWorld, vNormalW;
 flat out vec4 paint, wave;

 vec3 safeUnit(vec3 v) { return v*inversesqrt(max(dot(v,v),1.e-12)); }
 void main() {
   float u = float(gl_VertexID >> 1)/slices;
   float v = float(gl_VertexID & 1);
   paint = color;
   wave = packet;
   vUv = vec2(u,v);
   vNormalW = skyUp;
   #ifdef PLANE
     vWorld = center + i*(2.*u-1.) + j*(2.*v-1.);
   #elif defined(CYLINDER)
     float a = 6.28318530718*u;
     vec3 radial = i*cos(a)+j*sin(a);
     vNormalW = safeUnit(radial);
     #ifdef WARD_SURFACE
       float crest = .96+.045*sin(a*8.+packet.x*2.6)+.018*sin(a*16.-packet.x*3.);
       vWorld = center+radial*(.95+.07*v)+k*v*crest;
     #else
       vWorld = center+radial*(1.13-.35*v)+k*v;
     #endif
   #else
     vec3 path, tangent;
     float width = packet.y;
     #ifdef CURVE
       // Cubic Bezier with an analytic tangent, including at both ends.
       vec3 a = mix(center,i,u), b = mix(i,j,u), c = mix(j,k,u);
       path = mix(mix(a,b,u),mix(b,c,u),u);
       tangent = mix(b-a,c-b,u);
       width *= (1.-.63*u)*(.72+.28*sin(3.14159*u));
     #else
       float a = packet.w*u*(.85+.15*u);
       vec3 radial = i*cos(a)+j*sin(a);
       float s = mix(1.,packet.z,u);
       path = center + s*radial+k*u;
       tangent = (packet.z-1.)*radial+s*packet.w*(.85+.3*u)*(j*cos(a)-i*sin(a))+k;
       width *= .53+.47*sin(3.141593*u);
     #endif
     vec3 dir = safeUnit(cross(tangent,cameraPosition-path));
     vWorld = path+dir*width*(v*2.-1.);
   #endif
   vec3 rel = vWorld-cameraPosition;
   float w = dot(rel,forward);
   gl_Position = vec4(dot(rel,right)*lens.x,dot(rel,skyUp)*lens.y,w*1.000133-.16,w);
 }`;
 const common = `#version 300 es
 precision highp float;
 precision highp int;
 in vec2 vUv;
 in vec3 vWorld,vNormalW;
 flat in vec4 paint,wave;
 uniform vec3 cameraPosition,subject;
 uniform int quality;
 out vec4 frag;
 #define tint (paint.rgb)
 #define coreTone (mix(tint,vec3(1.,.995,.94),.76))
 #define deepTone (tint*tint*.64)
 #define vLocal (vUv*2.-1.)
 #define localWave (vLocal*5.32)
 #define vViewDir (cameraPosition-vWorld)
 #define vPacket (wave.z)
 #define vClimb (vUv.y)
 #define vAround (vUv.x)
 #define vStrand (wave.w)
 #define vT (vUv.x)
 #define vV (vUv.y*2.-1.)
 #define vSeed (fract(wave.w*.277))
 #define vTone (fract(wave.w*.72))
 #define vAlong (vUv.x)
 #define vAcross (vV)
 float sq(float f) {return f*f;}
 `;
 const composePixel = `
 void main(){
   vec4 sampleFx = material();
   vec3 ray = normalize(vWorld-cameraPosition);
   vec3 toCaster = subject-cameraPosition;
   vec3 clearance = toCaster - ray*dot(toCaster,ray);
   float silhouette = smoothstep(.35,1.26,length(clearance*vec3(1.,1.,.64)));
   float fade = smoothstep(.48,1.86,length(vWorld-cameraPosition));
   float alpha = clamp(sampleFx.a,0.,1.)*paint.a*mix(.145,1.,silhouette)*fade;
   // Supply a premultiplied colour even for additive light so that all
   // instances can share one blend state in the native transparent pass.
   #ifdef ABSORB
     frag = vec4(sampleFx.rgb*alpha,alpha);
   #else
     vec3 radiance = max(sampleFx.rgb,vec3(0.));
     frag = vec4(radiance*alpha/(1.+radiance*.67),0.);
   #endif
 }`;
 const streams = Object.create(null);
 const floats=20, stride=floats*4;
 const stats = {programs:0,draws:0,instances:0,skipped:0,errors:0};
 let gpu, vao, tier=0, visible=false, eyePos;
 // No secondary canvas, animation loop, render target or additional texture.
 function init(){
   if(vao)return;
   vao=gl.createVertexArray();gpu=gl.createBuffer();
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gpu);
   let total=0;
   for(const [name,[form,capacity,absorb]] of Object.entries(spec)){
     const header = '#define '+form+'\n'+(name==='ward'?'#define WARD_SURFACE\n':'');
     const vs=vertex.replace('precision highp float;',header+'precision highp float;');
     const fs=common+(name==='wisp'?'#undef vClimb\n#define vClimb (vUv.x)\n':'')+
       (absorb?'#define ABSORB\n':'')+fields.noise+fields[name]+composePixel;
     try{
       const pr = program(vs,fs);
       streams[name]={pr,form,count:0,offset:total,data:new Float32Array(floats*capacity)};
       total+=capacity*stride;
       stats.programs++;
     }catch(err){
       // Individual unsupported shader stages leave the original VFX available.
       stats.errors++; console.warn('Elemental / '+name,err.message);
     }
   }
   gl.bufferData(gl.ARRAY_BUFFER,total,gl.DYNAMIC_DRAW);
   for(let a=0;a<6;a++){
     gl.enableVertexAttribArray(a);gl.vertexAttribDivisor(a,1);
   }
   gl.bindVertexArray(null);
 }
 function begin(eye){
   tier=Seals.level();eyePos=eye;
   stats.draws=stats.instances=stats.skipped=0;visible=false;
   for(const n in streams)streams[n].count=0;
 }
 function put(id,p,x,y,z,col,alpha,time,growth,pulse,seed){
   if(alpha<.006||!eyePos)return;
   const s=streams[id];
   if(!s)return;
   const d=s.data,m=s.count*floats;
   if(m>=d.length){stats.skipped++;return}
   d.set(p,m);d.set(x,m+3);d.set(y,m+6);d.set(z,m+9);d.set(col,m+12);
   d[m+15]=Math.min(1,alpha);
   d[m+16]=time;d[m+17]=growth;d[m+18]=pulse;d[m+19]=seed;
   s.count++;visible=true
 }
 function plane(id,p,r,c,a,t,g=1,b=0,seed=4,x=X,y=Y){
   if(r<.009||a<.006)return;
   put(id,p,mul(x,r),mul(y,r),Z,c,a,t,g,b,seed)
 }
 function spark(p,r,c,a,t,pulse=.3){
   plane('star',p,r,c,a,t,1,pulse,.36,right,up)
 }
 function column(id,p,r,height,c,a,t,g=1,pulse=0,axis=Z){
   if(height<.03||r<.004||a<.006)return;
   const base=direct(p,axis);
   put(id,p,mul(base[0],r),mul(base[1],r),mul(axis,height),c,a,t,g,pulse,.39)
 }
 function trail(p,b,d,end,width,c,a,t,seed){
   put('trail',p,b,d,end,c,a,t,width,0,seed)
 }
 function spiral(p,r,h,phase,angle,ratio,w,c,a,t){
   if(r<.01||a<.006)return;
   const x=cos(phase)*r,y=sin(phase)*r;
   put('wisp',p,[x,y,0],[-y,x,0],mul(Z,h),c,a,t,w,ratio,angle)
 }
 function impact(p,age,life,r,c,a){
   const u=age/life;
   if(u<0||u>=1)return;
   plane('shock',p,r*1.33*(.11+.89*(1-(1-u)**2)),c,a*curve(-.04,.1,.32,1,u),age,1,1-u,.23)
 }
 function draw(fx,aspect,h){
   if(!visible||!h)return false;
   visible=false;
   gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gpu);
   gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
   for(const name in streams){
     const {pr,form,count,offset,data}=streams[name];
     if(!count)continue;
     const n=form==='PLANE'?1:form==='CYLINDER'?24+tier*16:form==='CURVE'?9+tier*5:24+tier*12;
     gl.useProgram(pr);
     gl.uniform3fv(loc(pr,'cameraPosition'),eyePos);
     gl.uniform3fv(loc(pr,'forward'),forward);gl.uniform3fv(loc(pr,'right'),right);gl.uniform3fv(loc(pr,'skyUp'),up);
     gl.uniform3f(loc(pr,'subject'),h.p[0],h.p[1],h.p[2]+1.09);
     gl.uniform2f(loc(pr,'lens'),fx,fx*aspect);
     gl.uniform1i(loc(pr,'quality'),tier);
     gl.uniform1f(loc(pr,'slices'),n);
     gl.bufferSubData(gl.ARRAY_BUFFER,offset,data,0,count*floats);
     for(let a=0;a<6;a++)gl.vertexAttribPointer(a,a<4?3:4,gl.FLOAT,false,stride,offset+(a<5?a*12:64));
     gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,n*2+2,count);
     triangles+=2*n*count;
     stats.instances+=count; stats.draws++;
   }
   return true // caller immediately restores the hero VAO, its instance buffer and blend state
 }
 return {init,begin,draw,plane,column,trail,spiral,spark,impact,stats,get tier(){return tier}}
})();
