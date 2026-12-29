// Shared linear-light inputs for both terrain renderers, travelling characters and sky.
const SilkRoad=(()=>{
 const include=`
 uniform highp sampler2D albedoAtlas, reliefAtlas, dome;
 uniform vec3 library;
 uniform vec4 climate;
 uniform vec3 keySun;
 const float TAU_SKY=6.2831853;
 vec3 envLight(vec3 ray,float blur){
   if(library.y<.5)return mix(vec3(.105,.122,.139),vec3(.64,.754,.873),.5+.5*ray.z);
   vec2 coord=vec2(atan(ray.y,ray.x)/TAU_SKY+.317,acos(clamp(ray.z,-1.,1.))/3.14159265);
   vec4 s=textureLod(dome,coord,blur);
   vec3 l=s.rgb*s.rgb*(16.*s.a);
   return min(l*1.44,vec3(3.));
 }
 // The two maps are identically arranged. Keep filtering inside each quadrant.
 vec2 tiles(vec2 q, vec2 tile,float m){
   float edge=min(.18,exp2(m+1.)/float(textureSize(reliefAtlas,0).x));
   return (tile+clamp(fract(q),edge,1.-edge))*.5;
 }
 float lumin(vec3 x){return dot(x,vec3(.26,.65,.09));}
 void surfaceDetail(inout vec3 c,inout vec3 n,inout float rough,vec3 p,float dist,float mat,float influence){
   if(library.x<.5||influence<=.0||dist>(library.z==.0?76.:242.))return;
   vec2 tile=mat<.5?vec2(0.):mat<1.5?vec2(1.,0.):mat<2.5?vec2(0.,1.):vec2(1.);
   float f=mat<.5?.159:mat<1.5?.098:mat<2.5?.316:.339;
   vec3 xyz=p*f;
   float lod=clamp(log2(max(1.,dist*f*(library.z==.0?.97:1.16))),.0,6.);
   vec3 w=pow(abs(n),vec3(5.));
   w/=max(.001,w.x+w.y+w.z);
   vec2 uv=tiles(w.z>=max(w.x,w.y)?xyz.xy:w.x>w.y?xyz.yz:xyz.xz,tile,lod);
   vec3 pigment=textureLod(albedoAtlas,uv,lod).rgb;
   if(mat==1.&&library.z>.5){
     pigment=w.x*textureLod(albedoAtlas,tiles(xyz.yz,tile,lod),lod).rgb+
             w.y*textureLod(albedoAtlas,tiles(xyz.xz,tile,lod),lod).rgb+
             w.z*textureLod(albedoAtlas,tiles(xyz.xy,tile,lod),lod).rgb;
   }
   float gray=lumin(pigment);
   float gain=mat<.5?.545:mat<1.5?.256:mat<2.5?.358:.252;
   vec3 tint=clamp(pigment/max(gray,.12),vec3(.73),vec3(1.27));
   float mask=influence*(1.-smoothstep(55.,library.z==0.?78.:239.,dist));
   vec3 multiplier=mix(vec3(1.),tint,mat==1.?.17:.45)*clamp(1.+(gray-gain)*(mat<1.5?2.17:1.46),.46,1.72);
   c*=mix(vec3(1.),multiplier,mask);
   if(dist<92.&&library.z>.5){
     vec3 b=textureLod(reliefAtlas,uv,lod).rgb;
     vec2 d=(b.xy-.5)*2.;
     vec3 bump=w.x*vec3(0.,d)+w.y*vec3(d.x,0.,d.y)+w.z*vec3(d,0.);
     n=normalize(n+mask*bump*(mat==1.?.84:.54));
     rough=mix(rough,clamp(b.b,.21,.95),.77*mask);
   }
 }
 // GGX distribution and Smith geometry. Inputs from the original renderer are display RGB.
 vec3 sheen(vec3 v,vec3 n,vec3 light,vec3 base,float m,float r,float sunPower){
   vec3 h=normalize(light+v);
   float nl=max(.0001,dot(n,light)),nv=max(.0001,dot(n,v));
   float hv=max(.0,dot(h,v)),nh=max(.0,dot(n,h));
   float a=max(.02,r*r);a*=a;
   float b=nh*nh*(a-1.)+1.;
   float k=(r+1.)*(r+1.)*.125;
   vec3 f=mix(vec3(.04),base*base,m);
   vec3 F=f+(1.-f)*pow(1.-hv,5.);
   float G=(nl*(1.-k)+k)*(nv*(1.-k)+k);
   vec3 l=a*F*nl/(12.56637*b*b*G+.001);
   vec3 sky=envLight(reflect(-v,n),r*6.);
   return min(l*sunPower,vec3(.65))+.28*sky*F*(1.-.63*r);
 }
 `;
 function inject(fs){
   return fs.replace('precision highp float;', 'precision highp float;'+include)
 }
 function mainland(fs){
   return inject(fs)
    .replace('float t=max(dot(norm,sun),0.);',`float t=max(dot(norm,normalize(mix(sun,keySun,.33))),0.);`)
    .replace('if(simplified&&k!=4',`
    float gloss=k==5?.31:k==8?.53:.71;
    if(k==3)surfaceDetail(c,norm,gloss,world,d,1.,.97);
    if(k==0||k==7||k==8||k==31||k==33)surfaceDetail(c,norm,gloss,world,d,3.,k==8?.38:.59);
    if(k==11||k==12||k==25||k==28)surfaceDetail(c,norm,gloss,world,d,2.,.8);
    if(k==6)c*=vec3(.932,1.025,.946);
    if(simplified&&k!=4`)
    .replace('float direct=t*vis;',`float direct=max(.0,dot(norm,normalize(mix(sun,keySun,.33))))*vis*(1.-climate.x*.51);
      if(k==3||k==7||k==0)c*=1.-.128*climate.x;`)
    .replace('if(k==7)rgb',`
    if(d<73.&&library.z>.5&&(k==0||k==5||k==7||k==3||k==8)){
      vec3 ibl=sheen(view,norm,sun,c,k==5?.79:.02,max(.24,gloss-.21*climate.x),vis);
      rgb+=ibl*(.73-.51*night);
    }
    if(k==7)rgb`)
    .replace('vec3 finalColor=mix(palette(rgb,d),mist,fog);',`
    float veil=(1.-exp(-.005*climate.x*max(.0,d-7.)))*(1.-fog);
    vec3 finalColor=mix(palette(rgb,d),mist,fog+veil);`)
 }
 function heavens(fs){
   return inject(fs)
   .replace('smoothstep(.99843,.99872,moon)*night','smoothstep(.99843,.99872,moon)*night*(.65+.35*cos(time*.00225))*(1.-.74*climate.x)')
   .replace('vec3 sunGlow=',`
   if(library.y>.5&&v.z>.0){
     vec3 ray=normalize(vec3(v.xy+vec2(.018,.006)*sin(time*.019),v.z));
     vec3 l=envLight(ray,.37);
     vec3 vault=sqrt(l/(.67+l));
     float mask=smoothstep(0.,.28,v.z)*(1.-night)*(.61-.33*dusk);
     sky=mix(sky,vault*vec3(1.08,1.12,1.15),mask);
   }
   vec3 sunGlow=`)
   .replace('frag=vec4(sky*mix',`
   if(seaHaze<.75){
      float heights=smoothstep(.08,.28,v.z);
      float stratus=textureLod(grainMap,uv0*2.11+layer.r*.052-time*.00046,1.).r;
      float wing=smoothstep(.34,.75,density+.17*stratus);
      sky+=vec3(.117,.086,.052)*(1.-night)*heights*wing*solar*(stratus+.22);
   }
   sky+=climate.y*vec3(.132,.149,.205);
   frag=vec4(sky*mix`)
 }
 function east(fs){
   return inject(fs)
    .replace('float diffuse=max',`
    float rough=k==3?.29:k==8?.158:k==2?.49:.76;
    if(k==10){
      float slope=1.-smoothstep(.44,.88,N.z);
      float path=smoothstep(.37,.78,col.r);
      surfaceDetail(c,N,rough,p,d,0.,1.-slope);
      surfaceDetail(c,N,rough,p,d,1.,slope+path*.19);
      if(p.x>3300.&&p.x<4530.&&p.y>2420.&&p.y<3610.){
         float sand=smoothstep(.05,.34,min(1.-abs((p.x-3915.)/615.),1.-abs((p.y-3015.)/595.)));
         c=mix(c,vec3(.78,.585,.335)+.068*sin(.49*p.x+.16*p.y+.8*sin(.082*p.y))+.24*v,sand);
      }
    }
    if(k==0){
      bool cliff=length(col-vec3(.58,.596,.63))<.05;
      surfaceDetail(c,N,rough,p,d,cliff?1.:3.,cliff?.98:.68);
    }
    if(k==1)surfaceDetail(c,N,rough,p,d,2.,.93);
    if(k==2){
       float roll=.86+.14*sin(14.1*uv.x*6.283);
       c*=roll*(1.-.24*smoothstep(.87,1.,fract(uv.y*11.)));
    }
    if(k==4&&d<220.&&abs(N.z)<.15){
       vec2 bars=abs(fract(q*vec2(5.2,2.34))-.5);
       c*=1.-.58*smoothstep(.374,.462,max(bars.x,bars.y))*(1.-smoothstep(40.,167.,d));
    }
    c*=1.-climate.x*.14;
    float diffuse=max`)
    .replace('if(k==4||k==12)rgb',`
    if(library.z>.5&&d<200.&&(k==0||k==1||k==2||k==3||k==8||k==10)){
      float factor=k==8?.69:k==3?.89:.63;
      rgb+=sheen(view,N,sun,c,metal,max(.176,rough-.21*climate.x),visibility)*factor*(1.-.78*night);
    }
    if(k==8)rgb=mix(rgb,sqrt(envLight(reflect(-view,N),2.4))*(.76-.51*night),.13+.38*pow(1.-clamp(dot(view,N),0.,1.),3.));
    if(k==4||k==12)rgb`)
 }
 function ocean(fs){
   return inject(fs)
   .replace('float a=motion.x;','float a=motion.x+.43*sin(motion.x*.76)*climate.z;')
   .replace('sea+=vec3(.29,.58,.61)*wake*facet;',`
    sea+=vec3(.29,.58,.61)*wake*facet;
    vec3 n=normalize(vec3(phase-.5,facet-.5,3./climate.z));
    if(library.y>.5){
      vec3 ray=reflect(-v,n);
      vec3 light=envLight(ray,2.3);
      sea=mix(sea,sqrt(light/(1.+light)),.092+.29*fres);
    }
    float foam=smoothstep(.69,.873,ripple+.058*climate.z)*smoothstep(.76,2.2,climate.z);
    sea=mix(sea,vec3(.84,.933,.96),foam*.55);
    sea=sea*(1.-.22*climate.x)+climate.y*vec3(.165,.216,.229);`)
   .replace('float h=motion.w;', 'float h=motion.w;')
   .replace('float grain=field(pt.xy*1.45', `float portRough=.71;
     if(abs(key-6.)<.1||abs(key-7.)<.1)surfaceDetail(col,n,portRough,pt,d,abs(key-6.)<.1?1.:3.,.75);
     col*=1.-.113*climate.x;
     float grain=field(pt.xy*1.45`)
   .replace('float groove=0.;',`
     if(library.y>.5)spec+=.24*sheen(v,n,light,c,.78,.286,1.-h);
     float groove=0.;`)
   .replace('vec3 light=normalize(vec3(.661,-.62,.798));',`
     float palaceRough=.61;
     if(key<21.8)surfaceDetail(c,n,palaceRough,pt,d,3.,.49);
     vec3 light=normalize(mix(vec3(.661,-.62,.798),keySun,.28));`)
 }
 function bind(pr){
    SkyVault.bind(pr);
    gl.uniform3fv(loc(pr,'keySun'),Frontier.sun());
    gl.uniform4fv(loc(pr,'climate'),Frontier.climate())
 }
 return {mainland,heavens,east,bind,inject,ocean}
})();
