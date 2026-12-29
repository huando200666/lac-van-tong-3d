const EastView=(()=>{
 const V=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 V;
 layout(location=1) in vec3 N;
 layout(location=2) in vec3 C;
 layout(location=3) in vec2 U;
 layout(location=4) in float F;
 layout(location=5) in vec4 A;
 layout(location=6) in vec4 B;
 layout(location=7) in vec3 D;
 uniform vec3 forward,right,up,eye;
 uniform vec2 lens;
 uniform float t,gust;
 uniform bool land;
 uniform vec3 Uaxis,Vaxis,lightDir,origin;
 uniform float pass;
 out vec3 lightCoord;
 out vec3 col,n,p;
 out vec2 uv;
 flat out int k;
 void main(){
   uv=U;
   if(land){p=V;n=N;col=C;k=10;}
   else{
    k=int(F+.5);col=sqrt(C)*D;
    mat2 rot=mat2(A.w,B.w,-B.w,A.w);
    vec3 q=vec3(V.x,-V.z,V.y)*B.xyz;
    p=vec3(rot*q.xy,q.z)+A.xyz;
    n=vec3(N.x,-N.z,N.y)/B.xyz;n.xy=rot*n.xy;n=normalize(n);
    if(k==5||k==6||k==7){
      float wind=sin(p.x*1.27+p.y*.59+t*3.)*.7+sin(p.x*2.7+t*6.)*.28;
      if(k==7)p.y+=gust*wind*.13*U.x;
      else p.xy+=vec2(.95,.34)*gust*wind*(k==6?.113*U.y:.068);
    }
    if(k==14)p.x+=sin(t*.048+A.x)*27.;
    if(k==9){
       p.y-=.52+1.984*sqrt(U.y)+.33*sin(18.*U.x+t*.91);
       p.x+=.19*gust*U.y*sin(t*1.23+U.x*21.);
    }
   }
   vec3 m=p-origin;
   lightCoord=vec3(dot(m,Uaxis)/183.,dot(m,Vaxis)/183.,-dot(m,lightDir)/370.);
   if(pass>0.){gl_Position=vec4(lightCoord,1.);return;}
   vec3 q=p-eye;float w=dot(q,forward);
   gl_Position=vec4(dot(q,right)*lens.x,dot(q,up)*lens.y,w*1.000133-.16,w);
 }`;
 const F=`#version 300 es
 precision highp float;
 in vec2 uv;
 in vec3 p,n,col;
 flat in int k;
 uniform float night,t,farZ,wet,cloud,grade,flow,storm,gust;
 uniform vec3 eye,sun;
 uniform sampler2D grain;
 uniform highp sampler2DShadow shadowDepth;
 uniform float shadowPower,pass;
 in vec3 lightCoord;
 out vec4 frag;
 void main(){
   if(pass>0.){frag=vec4(1.);return;}
   vec3 delta=eye-p,view=normalize(delta),N=normalize(n);
   if(k!=10&&dot(N,view)<0.)N=-N;
   float d=length(delta),r=length(delta.xy);
   float lod=clamp(log2(.024*d+.1),0.,5.);
   float depth=.86*smoothstep(.37*farZ,1.12*farZ,r);
   float dusk=pow(sin(night*3.14159),4.);
   vec3 mist=mix(mix(vec3(.818,.883,.928),vec3(.106,.165,.284),night),vec3(.923,.66,.49),.68*dusk);
   vec2 q=abs(N.z)>.60?p.xy:vec2(abs(N.x)>abs(N.y)?p.y:p.x,p.z);
   vec4 g=textureLod(grain,q*.041,lod);
   float v=g.r-.5;
   float alpha=1.;
   vec3 c=col;
   float ao=1.,metal=0.,shine=0.;
   if(k==11){frag=vec4(.043,.054,.08,.46*(1.-smoothstep(.11,.5,length(uv-.5)))*(1.-depth));return;}
   if(k==14){
     vec2 f=uv-.5;
     float billow=textureLod(grain,p.xy*.006-t*.003,1.).r;
     frag=vec4(mist*1.06,(1.-smoothstep(.07,.51,length(f)))*(.22+.60*billow)*cloud*(1.-depth));return;
   }
   if(k==10){
     float cover=textureLod(grain,p.xy*.0026,1.).r;
     c=mix(vec3(.255,.404,.205),vec3(.679,.585,.289),clamp(.78*col.g+cover-.31,0.,1.));
     c=mix(c,vec3(.423,.432,.405),1.-smoothstep(.48,.84,N.z));
     c=mix(c,vec3(.716,.586,.397),smoothstep(.32,.78,col.r+v*.32));
     c=mix(c,vec3(.85,.896,.916),smoothstep(171.,206.,p.z+v*48.)*smoothstep(5100.,5950.,p.y));
     c*=.78+.33*cover+.54*v+.19*g.g;
     ao=.81+.19*max(0.,N.z);
   }else if(k==0||k==1||k==2){
     vec2 b=q*(k==0?vec2(.67,1.3):k==1?vec2(1.25,.38):vec2(3.6,.99));
     if(k==0)b.x+=.5*mod(floor(b.y),2.);
     vec2 l=abs(fract(b)-.5);
     float edge=max(l.x,l.y);
     float cut=smoothstep(.462,.497,edge)*(1.-smoothstep(21.,84.,d));
     float ridge=sin(6.283*b.x);
     c*=1.+v*.24-cut*.26+(k==2?.14*ridge:.0);
     if(k==2){metal=.29;shine=.16;}
     if(k==0&&length(col-vec3(.58,.596,.63))<.05){
        vec4 granite=textureLod(grain,q*vec2(.085,.025),lod);
        c*=.42+.74*granite.r+.45*g.g;
        c=mix(c,vec3(.26,.368,.202),smoothstep(.48,.8,granite.b+N.z*.4)*.86);
        N=normalize(N+.72*(granite.grb-.5));
     }else N=normalize(N+.105*(g.grb-.5));
   }else if(k==5||k==6){
      float speck=textureLod(grain,(p.xz+p.y*.641)*.17,lod).b;
      c*=.8+.37*g.b+(speck-.5)*.35;
      ao=k==6?.43+.57*uv.y:.84+.15*N.z;
      c+=.069*col*pow(max(.0,dot(view,-sun)),4.);
   }else if(k==7){
      vec2 cloth=uv-.5;
      float r=length(cloth),theta=atan(cloth.y,cloth.x);
      float braid=abs(r-.237-.043*cos(6.*theta+8.*r));
      float border=min(.5-abs(cloth.x),.5-abs(cloth.y));
      float thread=min(min(abs(border-.043),abs(border-.067)),min(braid,min(abs(r-.327),abs(r-.109))));
      float gild=1.-smoothstep(.005,.016,thread);
      c=mix(c*vec3(.81,.834,.94),vec3(.942,.718,.275),gild);
      c*=.883+.163*cos(uv.x*14.8+gust*t*1.81+uv.y*2.8);
      shine=.65*gild;metal=.411*gild;
   }
   else if(k==3){metal=.72;shine=.72;}
   else if(k==8||k==9){
      vec2 U=k==8?p.xy:vec2(p.x,p.z*1.7);
      float a=t*flow;
      vec2 waves=textureLod(grain,U*vec2(.067,.034)+vec2(.021,k==9?.94:.08)*a,lod).rg-.5;
      waves+=.51*(textureLod(grain,U*.14-a*.047,lod).rg-.5);
      if(k==8){
       N=normalize(vec3(.21*waves,1.));
       float f=pow(1.-max(0.,dot(N,view)),3.);
       c=mix(vec3(.094,.422,.47)+waves.x*.17,vec3(.57,.833,.865),.26+.73*f);
       shine=.66;
      }else{
       vec2 st=vec2(p.x*.217+waves.x*.074,p.z*.014+a*.33);
       vec2 streak=textureLod(grain,st,lod).rg;
       float mist=smoothstep(.58,.98,uv.y);
       float curtain=smoothstep(.036,.223,min(uv.x,1.-uv.x)+.13*waves.g);
       float clear=.33+waves.x*.49+.73*streak.r+.12*sin(U.x*19.)+.25*mist;
       c=mix(vec3(.169,.485,.595),vec3(.978,.987,1.),clamp(clear,.0,1.));
       alpha=curtain*(.5+.47*streak.g)*(1.-smoothstep(.75,1.,uv.y));
      }
   }
   float diffuse=max(0.,dot(N,sun));
   float shade=textureLod(grain,(p.xy-t*.47)*.0021,1.).r;
   float visibility=(1.-night)*(1.-.38*wet)*(1.-cloud*.26*smoothstep(.46,.82,shade));
   if(shadowPower>.5){
     vec3 st=lightCoord*.5+.5;
     float border=max(abs(lightCoord.x),abs(lightCoord.y));
     if(border<1.&&st.z>0.&&st.z<1.){
       st.z-=.00028+.00034*(1.-diffuse);
       float light=0.;
       for(int i=0;i<4;i++)light+=.25*texture(shadowDepth,st+vec3(vec2(float(i%2)-.5,float(i/2)-.5)*.00113,0.));
       float occluded=(1.-light)*(1.-smoothstep(.8,.99,border));
       visibility*=1.-.92*occluded;
       ao*=1.-.23*occluded;
     }
   }
   vec3 fill=mix(vec3(.536,.58,.679),vec3(.127,.219,.345),night)*(.91+.12*N.z);
   vec3 sunlight=mix(vec3(1.,.915,.779),vec3(1.,.533,.26),dusk);
   vec3 rgb=c*(fill*ao+sunlight*visibility*(.612*diffuse+.047));
   float spec=pow(max(.0,dot(N,normalize(view+sun))),mix(44.,93.,metal));
   rgb+=shine*(.14+.86*visibility)*mix(vec3(1.),c,metal)*(.14+.94*spec);
   if(k==4)rgb=mix(rgb,c*(1.01+.19*night),.56);
   if(k==12){
     float rim=pow(1.-max(.0,dot(N,view)),2.);
     vec2 sheenUv=vec2(p.x*.1+.08*t,p.z*.4+.14*t);
     float vein=pow(abs(sin(5.*p.z+textureLod(grain,sheenUv,1.).b*6.+p.y)),13.);
     rgb=mix(rgb,c*(.46+.36*diffuse+.29*vein),.42);
     rgb+=vec3(.396,.683,.583)*rim+.08*vein;
   }
   if(k==9)rgb=mix(rgb,c*(.94-.32*night),.65);
   rgb+=storm*.16;
   rgb=mix(rgb,clamp((rgb-.31)*1.093+.306,0.,1.),grade);
   float fog=clamp(depth+.115*(1.-exp(-d/220.))+(1.-exp(-r*(.0004+.0027*wet)))+cloud*.24*exp(-abs(p.z-147.)*.023)*smoothstep(60.,290.,d),0.,1.);
   frag=vec4(mix(rgb,mist,fog),alpha);
 }`;
 const {max,min,sin,cos,hypot,floor,ceil,abs}=Math,{edge,chunk,step,cell,random,height,river}=RangeLand;
 const shapes=new Map(),terrain=new Map(),spare=[],jobs=new Map();
 let lightFbo,depthTexture,shadowSize,shader,regular,economy,stamp=0,eyePos,range,settings,offset=0,stats={};
 function attrib(i,n,stride=0,start=0,inst=false){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,stride,start);if(inst)gl.vertexAttribDivisor(i,1)
 }
 function buffer(type,data,usage=gl.STATIC_DRAW){
   const b=gl.createBuffer();owned.add(b);gl.bindBuffer(type,b);gl.bufferData(type,data,usage);return b
 }
 const owned=new Set();
 function importKit({doc,view}){
   for(const m of doc.meshes){
     const vao=gl.createVertexArray(),p=m.primitives[0];gl.bindVertexArray(vao);
     for(const [i,k] of ['POSITION','NORMAL','COLOR_0','TEXCOORD_0','_SURFACE'].entries()){
        buffer(gl.ARRAY_BUFFER,view(p.attributes[k]));attrib(i,[3,3,3,2,1][i])
     }
     const count=doc.accessors[p.indices].count;
     buffer(gl.ELEMENT_ARRAY_BUFFER,view(p.indices));
     const instances=buffer(gl.ARRAY_BUFFER,44*32,gl.DYNAMIC_DRAW);
     attrib(5,4,44,0,true);attrib(6,4,44,16,true);attrib(7,3,44,32,true);
     shapes.set(m.name,{vao,instances,count,data:new Float32Array(352),n:0})
   }
   gl.bindVertexArray(null)
 }
 function ready(){
   Provinces.init();
   if(!economy)economy=program(V,EastLite(F));
   if(chosenQuality>0&&!regular)regular=program(V,SilkRoad.east(F));
   for(const path of ['Terrain/mount','Vegetation/forest','Architecture/gong','Architecture/dian','Architecture/steppe','Characters/fauna']){
     if(!jobs.has(path))jobs.set(path,(async()=>{
       importKit(await SkyVault.gltf(path+'.glb.gz'))
     })().catch(e=>{jobs.delete(path);console.warn('Đông Lĩnh',e);throw e}))
   }
   return Promise.all(jobs.values())
 }
 const n=chunk/step,inds=[];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let k=i+(n+1)*j;inds.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}
 // Keep the fine perimeter of every distant patch. Border fans match both resolutions.
 const fine=inds.length;
 for(let j=0;j<n;j+=2)for(let i=0;i<n;i+=2){
   const a=i+(n+1)*j,b=a+2,d=a+(n+1)*2,c=d+2;
   if(i&&j&&j<n-2&&i<n-2)inds.push(a,b,c,a,c,d);
   else{
     const edge=[a,...(!j?[a+1]:[]),b,...(i===n-2?[b+n+1]:[]),c,...(j===n-2?[d+1]:[]),d,...(!i?[a+n+1]:[]),a];
     for(let k=1;k<edge.length;k++)inds.push(a+n+2,edge[k-1],edge[k])
   }
 }
 let ebo;
 const mesh=new Float32Array((n+1)**2*9);
 function tile(x,y,other){
   // Separate tile keys even when two realms use the same local coordinates.
   const key=x+32768*y+(other?1e10:0),sample=other?other.cell:cell;
   let obj=terrain.get(key);
   if(obj){obj.used=stamp;return obj}
   obj=spare.pop();
   if(!obj){
     obj={vao:gl.createVertexArray()};gl.bindVertexArray(obj.vao);
     obj.buf=buffer(gl.ARRAY_BUFFER,mesh.byteLength,gl.DYNAMIC_DRAW);
     attrib(0,3,36);attrib(1,3,36,12);attrib(2,3,36,24);
     if(!ebo)ebo=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(inds));else gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ebo);
   }
   let v=0;
   for(let b=y;b<=y+chunk;b+=step)for(let a=x;a<=x+chunk;a+=step){
     const q=sample(a,b);
     mesh[v++]=a;mesh[v++]=b;mesh[v++]=q[0];
     mesh[v++]=(sample(a-step,b)[0]-sample(a+step,b)[0])/(step*2);
     mesh[v++]=(sample(a,b-step)[0]-sample(a,b+step)[0])/(step*2);
     mesh[v++]=1;mesh[v++]=q[1];mesh[v++]=q[2];mesh[v++]=q[3]
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,obj.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh);
   obj.used=stamp;terrain.set(key,obj);return obj
 }
 const white=[1,1,1],bounds=[0,0,0,0,0,0];
 function seen(x,y,z,r,h){
   bounds[0]=x;bounds[1]=y-offset;bounds[2]=z;bounds[3]=bounds[4]=r;bounds[5]=h;
   return visible(bounds,0,false)
 }
 function queue(id,x,y,z,l=1,a=0,w=l,h=l,c=white){
   let m=shapes.get(id);if(!m)return;
   if(m.n*11>=m.data.length){const d=new Float32Array(m.data.length*2);d.set(m.data);m.data=d}
   let k=m.n++*11,b=m.data;b[k++]=x;b[k++]=y;b[k++]=z;b[k++]=cos(a);b[k++]=l;b[k++]=w;b[k++]=h;b[k++]=sin(a);b[k++]=c[0];b[k++]=c[1];b[k]=c[2]
 }
 function place(o){
   if(o.loot!=null&&Frontier.gone(o.loot))return;
   const {id,x,y,z,l,w,h,a,color}=o,dx=x-eyePos[0],dy=y-eyePos[1],d=hypot(dx,dy),r=max(w,l);
   if(settings.realm){
     if(d>range+r*2||!seen(x,y,z+h*2,r*8,h*12))return;
     if(d>settings.realm.limit(id,l,settings.q))return
   }else if(d>range+r*4||!seen(x,y,z+h*3,r*9,h*9))return;
   if(id==='cascade'&&settings.clouds&&settings.q){
      for(let j=0;j<3;j++)queue('cloud',x-sin(.27*clock+j)*7,y-2+j*2,z+1.6+h*(.09+.076*j),20+j*8,0,26+j*9,1)
   }
   if(['wild','creeper','waterlily'].includes(id)&&d>59+settings.q*43)return;
   if(d>range*.78&&['lamp','rail','urn','herb','crystal','coffer','pennant'].includes(id))return;
   let far=d>min(340,(settings.q?52+settings.q*43:29)*max(1,l*.69))&&shapes.has(id+'Far');
   if(settings.realm&&d>(settings.q?45+settings.q*24:33)*max(1,l*.29)&&shapes.has(id+'Far'))far=true;
   const sway=o.sail?.22*sin(clock*.73+x):id==='waterlily'?.023*sin(clock*2.3+x):0;
   queue(id+(far?'Far':''),x,y+sway*(o.sail?9:1),z+sway*(o.sail?.3:1),l,a,w,h,color);
   if(settings.shadow&&d<225&&['inn','court','villa','pavilion','watch','jade','bloom','pine','yurt','idol','lamp'].includes(id)){
     let b=['bloom','pine','idol','lamp'].includes(id)?5:16;
     queue('shade',x+l*1.2,y-l,z+.17,b*l*1.26,a,b*w,1)
   }
 }
 function landscape(x,y,d){
   const rnd=random(x,y),full=d<310;
   const region=RangeLand.region(x+80,y+80),meadow=region===2||region===3;
   for(let i=0;i<(full?59:23);i++){
     const a=x+chunk*rnd(),b=y+chunk*rnd(),v=rnd(),l=.79+2.07*rnd(),q=cell(8*Math.round(a/8),8*Math.round(b/8));
     if(q[1]>.24||q[3]||RangeLand.reserved(a,b)||a<edge+35||!seen(a,b,q[0]+6,11,19))continue;
     const c=RangeLand.sites[RangeLand.region(a,b)];
     if(hypot(a-c[1],b-c[2])<((c===RangeLand.sites[6]||c===RangeLand.sites[7])?346:c===RangeLand.sites[8]?158:117))continue;
     const dx=height(a+6,b)-height(a-6,b),dy=height(a,b+6)-height(a,b-6);
     const steep=hypot(dx,dy)>7.8;
     const id=v<.19||steep?'rock':v<.26?'bloom':v<.42?'bamboo':'pine';
     if(meadow&&i>5)continue;
     const depth=hypot(a-eyePos[0],b-eyePos[1]);
     const lod=depth>(35+settings.q*29);
     const tint=.879+.116*sin(i*27.02);
     queue(id+(id!=='rock'&&lod?'Far':''),a,b,height(a,b)-.51,l,i,l,l*(id==='rock'?2:1),[tint,.96+.09*cos(i),tint]);
     if(!meadow&&!steep&&!lod&&settings.grass>.1&&id!=='rock'&&i%3===0){
       for(let k=0;k<2;k++){
         const x=a+6*cos(k*2.49+i),y=b+8*sin(k*2.49+i),s=l*(.44+.27*k);
         queue(id+'Far',x,y,height(x,y)-.34,s,4.1*i+k,s,s)
       }
     }
   }
   if(settings.grass>0&&d<203){
     const count=ceil(340*settings.grass);
     for(let j=0;j<count;j++){
       const a=x+chunk*rnd(),b=y+chunk*rnd();
       if(hypot(eyePos[0]-a,eyePos[1]-b)>82||!seen(a,b,eyePos[2],2,83))continue;
       const q=cell(8*Math.round(a/8),8*Math.round(b/8));
       if(q[1]>.12||q[3]||abs(a-7744)<298&&abs(b-1432)<288)continue;
       const size=.76+j%4*.108;
       queue(j%8===0&&settings.q>0?'wild':'tuft',a,b,height(a,b),size,j,size,size*(.68+.32*Math.min(1,hypot(a-eyePos[0],b-eyePos[1])/7)))
     }
   }
   if(x<2770&&x+160>2200)for(let j=y+8;j<y+160;j+=16)if(j>2128&&j<5280){
      const a=river(j),theta=Math.atan2(river(j-8)-river(j+8),16);
      if(a>=x&&a<x+160)queue('pond',a,j,28.57,46,theta,39,1)
   }
   if(x<=2800&&x+160>2800&&y<=3336&&y+160>3336)queue('pond',2800,3336,28.54,266,0,199,1);
   if(settings.clouds&&region===8)queue('cloud',x+84,y+65,146+22*sin(x+y),344,0,238,1)
 }
 function shadowPass(eye,options,uniform){
    const size=!options.shadow?1:options.q===0?768:options.q>1?2048:1280;
    if(!depthTexture||size!==shadowSize){
       if(depthTexture){gl.deleteTexture(depthTexture);gl.deleteFramebuffer(lightFbo)}
       depthTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,depthTexture);
       shadowSize=size;
       gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
       for(const [p,v] of [[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,p,v);
       lightFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,lightFbo);
       gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthTexture,0);
       gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
       gl.bindFramebuffer(gl.FRAMEBUFFER,Cinema.target)
    }
    gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.uniform1i(loc(shader,'shadowDepth'),7);uniform('shadowPower',+options.shadow);
    const U=unit(cross(Z,options.sun)),V=unit(cross(options.sun,U));
    uniform('Uaxis',...U);uniform('Vaxis',...V);uniform('lightDir',...options.sun);
    uniform('origin',eye[0]+forward[0]*86,eye[1]+forward[1]*86,eye[2]+forward[2]*86);
    if(options.shadow){
      gl.bindFramebuffer(gl.FRAMEBUFFER,lightFbo);gl.viewport(0,0,size,size);
      gl.clear(gl.DEPTH_BUFFER_BIT);uniform('pass',1);
      gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.45,2);
      for(const [name,m] of shapes){
        if(!m.n||['shade','cloud','pond','cascade','tuft','wild','waterlily','creeper'].includes(name))continue;
        gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.instances);
        gl.bufferData(gl.ARRAY_BUFFER,m.data.subarray(0,m.n*11),gl.DYNAMIC_DRAW);
        gl.drawElementsInstanced(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0,m.n);m.upload=stamp
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,Cinema.target);
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);uniform('pass',0)
    }
    gl.bindTexture(gl.TEXTURE_2D,depthTexture);gl.activeTexture(gl.TEXTURE0)
 }
 function draw(eye,fx,aspect,tone,options){
   shader=options.q===0?economy:(regular??=program(V,SilkRoad.east(F)));
   if(!shader)return;
   if(options.realm&&!shapes.has('spire'))importKit(SpiritSky.kit());
   stamp++;settings=options;offset=offshore?oceanSpan:0;
   const [x,b,z]=eye,y=b+offset;
   eyePos=[x,y,z];range=options.distance;
   gl.useProgram(shader);SilkRoad.bind(shader);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
   const uniform=(k,...args)=>gl['uniform'+args.length+'f'](loc(shader,k),...args);
   for(const [key,u] of Object.entries({eye:eyePos,right,forward,up,sun:options.sun}))uniform(key,...u);
   for(const [key,u] of Object.entries({t:clock,gust:options.gust,wet:options.wet,night:tone,cloud:options.clouds,flow:options.water,grade:options.grade,storm:options.storm,farZ:range}))uniform(key,u);
   uniform('lens',fx,fx*aspect);gl.uniform1i(loc(shader,'grain'),2);
   gl.uniform1i(loc(shader,'shadowDepth'),7);
   gl.uniform1i(loc(shader,'land'),0);
   const other=options.realm;
   if(other)other.scan(x,y,range+165,place,queue,options.q);
   else{
     Provinces.scan(x,y,range+99,place);
     Frontier.animals(x,y,queue,z)
   }
   const tiles=[];
   gl.uniform1i(loc(shader,'land'),1);
   const west=other?-2080:edge,start=west+floor((x-range-west)/chunk)*chunk;
   for(let a=max(start,west);a<x+range;a+=chunk)for(let v=floor((y-range)/chunk)*chunk;v<y+range;v+=chunk){
     const d=hypot(x-a-80,y-v-80);
     if(d>range+114||!seen(a+80,v+80,118,81,212))continue;
     const obj=tile(a,v,other);
     obj.coarse=d>(options.q?225+options.q*49:167);tiles.push(obj);
     if(!other)landscape(a,v,d)
   }
   if(hero?.flying&&!other){
     const ahead=range+chunk*.86;
     const a=edge+floor((x+forward[0]*ahead-edge)/chunk)*chunk,b=floor((y+forward[1]*ahead)/chunk)*chunk;
     if(a>=edge)tile(a,b)
   }
   for(const [k,m] of terrain)if(m.used<stamp-2){
     if(spare.length<32)spare.push(m);
     else{gl.deleteVertexArray(m.vao);gl.deleteBuffer(m.buf);owned.delete(m.buf)}
     terrain.delete(k)
   }
   gl.uniform1i(loc(shader,'land'),0);
   shadowPass(eyePos,options,uniform);
   gl.uniform1i(loc(shader,'land'),1);
   for(const obj of tiles){gl.bindVertexArray(obj.vao);const m=obj.coarse?inds.length-fine:fine;
     gl.drawElements(gl.TRIANGLES,m,gl.UNSIGNED_SHORT,obj.coarse?fine*2:0);triangles+=m/3}
   gl.uniform1i(loc(shader,'land'),0);
   let calls=0;
   function flush(m){
      if(!m?.n)return;calls++;
      gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.instances);if(m.upload!==stamp)gl.bufferData(gl.ARRAY_BUFFER,m.data.subarray(0,m.n*11),gl.DYNAMIC_DRAW);
      gl.drawElementsInstanced(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0,m.n);triangles+=m.n*m.count/3;m.n=0
   }
   for(const [id,m] of shapes)if(id!=='shade'&&id!=='cloud'&&id!=='cascade')flush(m);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
   flush(shapes.get('cascade'));flush(shapes.get('shade'));flush(shapes.get('cloud'));
   gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);
   stats={calls,active:terrain.size,spare:spare.length,assets:shapes.size}
 }
 function release(){
   for(const m of [...shapes.values(),...terrain.values(),...spare])gl.deleteVertexArray(m.vao);
   for(const b of owned)gl.deleteBuffer(b);
   if(depthTexture){gl.deleteTexture(depthTexture);gl.deleteFramebuffer(lightFbo)}
   ebo=depthTexture=lightFbo=null;
   owned.clear();jobs.clear();shapes.clear();terrain.clear();spare.length=0;stats={}
 }
 return {ready,draw,release,get stats(){return stats}}
})();
