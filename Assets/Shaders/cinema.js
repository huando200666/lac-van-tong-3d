// Single pass over the game surface only. HUD & labels are composed afterwards.
const Cinema=(()=>{
 let pr,fb,color,depth,width,height,active=false,failed=false;
 const fragment=`#version 300 es
 precision highp float;
 precision highp sampler2D;
 uniform sampler2D frame,zbuf;
 uniform vec2 px,sun;
 uniform vec4 ripple;
 uniform vec4 opt; // quality, focused distance, light shafts, lens ripple
 uniform float age;
 in vec2 uv;
 out vec4 frag;
 float lum(vec3 a){return dot(a,vec3(.299,.587,.114));}
 vec3 filmic(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),.0,1.);}
 float distanceAt(vec2 u){return .08/(1.0000665-texture(zbuf,u).r);}
 vec3 bright(vec3 a){float y=lum(a);return a*smoothstep(.73,.99,y);}
 void main(){
   vec2 q=.5+.5*uv;
   if(opt.w>.0){
     vec2 r=q-.5;r.x*=px.y/px.x;
     float x=length(r)-age;
     q+=.009*opt.w*r*sin(93.*x)*exp(-x*x*178.);
   }
   if(ripple.w>.001){
      vec2 r=q-ripple.xy;r.x*=px.y/px.x;
      float gap=length(r)-ripple.z;
      q+=r*.024*exp(-gap*gap*1300.)*ripple.w;
   }
   vec3 c=texture(frame,q).rgb;
   vec3 a=texture(frame,q+vec2(-px.x,-px.y)).rgb,b=texture(frame,q+vec2(px.x,-px.y)).rgb;
   vec3 d=texture(frame,q+vec2(-px.x,px.y)).rgb,e=texture(frame,q+px).rgb;
   float y=lum(c),la=lum(a),lb=lum(b),ld=lum(d),le=lum(e);
   float lo=min(y,min(min(la,lb),min(ld,le))),hi=max(y,max(max(la,lb),max(ld,le)));
   if(hi-lo>max(.045,.103*hi)){
     vec2 dir=vec2(ld+le-la-lb,la+ld-lb-le);
     vec2 du=px*clamp(dir/(min(abs(dir.x),abs(dir.y))+.03125*(la+lb+ld+le)+.008),-5.,5.);
     vec3 s=.5*(texture(frame,q-du/6.).rgb+texture(frame,q+du/6.).rgb);
     vec3 u=.5*s+.25*(texture(frame,q-du*.5).rgb+texture(frame,q+du*.5).rgb);
     c=mix(c,(lum(u)<lo||lum(u)>hi)?s:u,.82);
   }
   float z=distanceAt(q);
   float coc=opt.y>0.?smoothstep(.26,.95,abs(z-opt.y)/max(.2,z))*.74:0.;
   float ao=.0,shaft=.0;
   vec3 glow=bright(a)+bright(b)+bright(d)+bright(e),bokeh=c;
   if(opt.x>=2.){
     vec2 radius=px*clamp(145./z,1.55,7.);
     for(int j=0;j<6;j++){
       float th=float(j)*1.04719755;
       vec2 v=vec2(cos(th),sin(th));
       vec2 tap=q+px*v*(3.33+3.*coc);
       vec3 bloom=texture(frame,tap).rgb;
       glow+=bright(bloom);
       bokeh+=bloom;
       if(z<76.){
         float dz=(z-distanceAt(q+radius*v))/max(.3,min(z,15.));
         ao+=smoothstep(.003,.026,dz)*(1.-smoothstep(.035,.102,dz));
       }
       if(opt.z>.001)shaft+=step(.99996,texture(zbuf,mix(q,sun,.058*float(j+1))).r);
     }
     c=mix(c,bokeh/7.,coc);
     c*=1.-.044*ao;
     c+=vec3(1.,.809,.52)*shaft*opt.z*.022*(1.-smoothstep(.0,.71,distance(sun,q)));
   }
   c+=glow*(opt.x>1.?.013:.019)*max(.0,1.-y);
   vec3 linear=c*c;
   vec3 mapped=sqrt(filmic(linear*1.37));
   c=mix(c,mapped,.212);
   c+=vec3(.01,.007,-.007)*y+vec3(-.003,.002,.008)*(1.-y);
   frag=vec4(c*(1.-.043*dot(uv,uv)),1.);
 }`;
 function release(){
   if(fb){gl.deleteTexture(color);gl.deleteTexture(depth);gl.deleteFramebuffer(fb);fb=color=depth=null}
   active=false
 }
 function attachment(unit,internal,where,filter){
   const t=gl.createTexture(),T=gl.TEXTURE_2D;
   gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(T,t);
   gl.texStorage2D(T,1,internal,width,height);
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(T,k,filter);
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,k,gl.CLAMP_TO_EDGE);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,where,T,t,0);return t
 }
 function begin(w,h){
   if(failed||!chosenQuality||Frontier.settings.grade===0){release();return}
   if(fb&&(width!==w||height!==h))release();
   if(!fb){
     try{
       pr??=program(skyV,fragment);
       width=w;height=h;
       fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
       color=attachment(8,gl.RGBA8,gl.COLOR_ATTACHMENT0,gl.LINEAR);
       depth=attachment(9,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT,gl.NEAREST);
       if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('FBO');
     }catch(e){
       failed=true;gl.bindFramebuffer(gl.FRAMEBUFFER,null);release();console.warn('Hậu kỳ',e)
     }finally{gl.activeTexture(gl.TEXTURE0)}
   }
   active=!!fb;gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 }
 function resolve(f,aspect,tone,ritual){
   if(!active)return;
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr);gl.bindVertexArray(null);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
   const light=Frontier.sun(),dot=a=>a[0]*light[0]+a[1]*light[1]+a[2]*light[2],w=dot(forward);
   const along=.5*f/Math.max(.002,w);
   gl.uniform2f(loc(pr,'sun'),.5+along*dot(right),.5+along*aspect*dot(up));
   const jump=film?0:curve(.01,.147,.32,.62,hero.blink);
   const fx=Frontier.settings.fx??1;
   gl.uniform4f(loc(pr,'opt'),chosenQuality,chosenQuality===3&&(film||hero?.inspect)?dist:0,
     Math.max(0,w)*(1-tone)*(1-Frontier.climate()[0]),fx*(jump+ritual*.36));
   gl.uniform1f(loc(pr,'age'),jump>0?hero.blink:film?0:(hero.cast*.42)%1);
   let strength=0,cx=0,cy=0,radius=0;
   if(!film&&fx>0)for(const a of hero.arts||[]){
      const t=clock-a.start-[1.27,.71,1.13,.65,.47,.34][a.i];
      if(t<0||t>.62||a.i>=4)continue;
      const v=add(add(a.target,Y,a.shift-(offshore?oceanSpan:0)),add(aim,forward,-dist),-1);
      const project=u=>v[0]*u[0]+v[1]*u[1]+v[2]*u[2];
      const z=project(forward);
      if(z<2.1)continue;
      cx=.5+project(right)*f*.5/z;cy=.5+project(up)*f*aspect*.5/z;
      strength=fx*curve(0,.13,.27,.62,t);
      radius=Math.min(.64,t*f*aspect*7.28/z);
   }
   gl.uniform4f(loc(pr,'ripple'),cx,cy,radius,strength);
   gl.uniform2f(loc(pr,'px'),1/width,1/height);
   gl.uniform1i(loc(pr,'frame'),8);gl.uniform1i(loc(pr,'zbuf'),9);
   gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,color);
   gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,depth);
   gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST);
   active=false
 }
 return {begin,resolve,release,get target(){return active?fb:null},get size(){return fb?[width,height]:null}}
})();
