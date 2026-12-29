'use strict';
// One tapered stone tower mesh shared by the battlements and council buildings.
const SpiritSky=(()=>{
 let shader;
 function kit(){
   const p=[],n=[],c=[],u=[],s=[],idx=[],step=Math.PI/6;
   const gold=[1.42,1.04,.45],jade=[.56,1.32,1.12],stone=[.85,.93,.96],ink=[.24,.32,.47];
   function band(a,b,r,R,z,h,col,mat,angle=(a+b)/2){
     const j=p.length/3;
     for(const [t,d,k] of [[a,r,z],[b,r,z],[b,R,h],[a,R,h]]){
       p.push(d*Math.cos(t),k,-d*Math.sin(t));
       n.push((h-z)*Math.cos(angle),r-R,-(h-z)*Math.sin(angle));
       c.push(...col.map(x=>x*x));u.push(t===a?0:1,k===z?0:1);s.push(mat)
     }
     idx.push(j,j+1,j+2,j,j+2,j+3)
   }
   for(let i=0;i<12;i++){
     const a=i*step,b=a+step;
     function ring(r,R,z,h,col,mat=0){band(a,b,r,R,z,h,col,mat)}
     ring(1,.97,0,.048,stone);ring(.97,.89,.048,.06,gold,3);
     for(let j=0;j<5;j++){
       let h=.06+j*.18,r=.889-.033*j;
       ring(r,r-.008,h,h+.147,stone);
       ring(r-.008,r+.059,h+.147,h+.155,ink,2);
       ring(r+.059,r+.054,h+.155,h+.163,gold,3);
       ring(r+.054,r-.033,h+.163,h+.18,stone);
       band(a+.081,b-.081,r,r-.008,h+.012,h+.14,ink,2);
       for(let k=0;k<3;k++){
         let f=a+.173+k*.069;
         band(f,f+.033,r,r-.008,h+.04,h+.119,(i+j)%4?jade:gold,4,(a+b)/2)
       }
     }
     ring(.724,.99,.96,.979,ink,2);ring(.99,1,.979,.989,gold,3);
     ring(1,.98,.989,1,stone);ring(.98,0,1,1,stone)
   }
   const arrays=[p,n,c,u,s].map(x=>new Float32Array(x));arrays.push(new Uint16Array(idx));
   const attributes={POSITION:0,NORMAL:1,COLOR_0:2,TEXCOORD_0:3,_SURFACE:4};
   return {doc:{meshes:[{name:'spire',primitives:[{attributes,indices:5}]}],accessors:arrays.map(a=>({count:a.length}))},view:i=>arrays[i]}
 }
 const sky=`#version 300 es
 precision highp float;
 in vec2 uv;
 uniform vec2 lens;
 uniform vec3 forward,right,up;
 uniform float time,night;
 uniform sampler2D grain;
 out vec4 frag;
 float hash(vec2 p){return fract(43758.5*sin(dot(p,vec2(12.9898,78.233))));}
 void main(){
   vec3 v=normalize(forward+right*uv.x/lens.x+up*uv.y/lens.y);
   float dusk=pow(max(0.,sin(night*3.14159)),4.);
   vec3 horizon=mix(mix(vec3(.818,.883,.928),vec3(.106,.165,.284),night),vec3(.923,.66,.49),.68*dusk);
   float z=max(.0,v.z);
   vec3 zenith=mix(vec3(.129,.395,.615),vec3(.022,.024,.102),night);
   vec3 sky=mix(horizon,zenith,1.-exp(-z*3.4));
   vec2 p=v.xy/(.13+z);
   float stars=hash(floor(p*186.));
   sky+=night*smoothstep(.05,.59,z)*smoothstep(.997,.999,stars)*max(.0,1.-3.*length(fract(p*186.)-.5));
   for(int i=0;i<7;i++){
     float j=float(i)-3.;
     float a=j*.253+.026*sin(time*.009);
     float h=.354+.116*cos(2.45*j+.7)+.038*sin(time*.009+j);
     vec3 dir=normalize(vec3(sin(a),cos(a),h));
     float size=i==2?.065:.019+.014*abs(cos(j*1.92));
     float d=length(dir-v)/size;
     float phase=smoothstep(.03+.098*float(i),.37+.098*float(i),night);
     vec3 tint=mix(vec3(1.,.74,.42),vec3(.49,.89,1.),phase);
     sky+=tint*(.48*exp(-d*1.05)+.126*exp(-d*.3));
     float cres=length(v-normalize(dir+vec3(size*.55,.0,size*.18)))/size;
     float light=1.-phase*(1.-smoothstep(.76,.9,cres))*.78;
     sky=mix(sky,mix(vec3(1.25,1.12,.88),vec3(.72,.98,1.),phase)*light,1.-smoothstep(.95,1.04,d));
     sky+=.12*tint*exp(-abs(d-1.34)*26.);
   }
   vec2 st=p*.136+vec2(time*.00088,0.);
   float veil=.56*textureLod(grain,st,1.).r+.29*textureLod(grain,st*2.7,1.).r+.15*textureLod(grain,st*8.2,0.).r;
   float c=smoothstep(.49,.72,veil)*smoothstep(.0,.11,z);
   sky=mix(sky,horizon*1.16,c*.77);
   frag=vec4(sky,1.);
 }`;
 function prepare(){shader??=program(skyV,sky)}
 function draw(eye,fx,aspect,tone){
   prepare();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(shader);
   gl.uniform2f(loc(shader,'lens'),fx,fx*aspect);
   for(const [name,v] of Object.entries({right,up,forward}))gl.uniform3fv(loc(shader,name),v);
   gl.uniform1f(loc(shader,'time'),clock);gl.uniform1f(loc(shader,'night'),tone);gl.uniform1i(loc(shader,'grain'),2);
   gl.drawArrays(gl.TRIANGLES,0,3);
   gl.depthMask(true);gl.enable(gl.DEPTH_TEST);
   const q=chosenQuality,opt=Frontier.settings;
   EastView.draw(eye,fx,aspect,tone,{q,wet:0,clouds:.78*(opt.clouds??1),water:opt.water??1,storm:0,sun:unit([-.5,-.59,.82]),gust:strength,grade:opt.grade??1,shadow:opt.shadow??q>0,grass:0,distance:[495,690,860,1060][q]*(opt.distance??1),realm:SpiritLand})
 }
 return {kit,draw,prepare}
})();
