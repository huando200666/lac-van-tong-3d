// Dedicated short shader for the complex old mainland mesh on integrated GPUs.
const ValleyLite=fs=>fs.slice(0,fs.indexOf('void main(){'))+`
 uniform highp sampler2D albedoAtlas;
 uniform vec3 library;
 uniform vec4 climate;
 void main(){
   vec3 n=normalize(cross(dFdx(world),dFdy(world))),V=eye-world;
   int k=int(material.a*255.+.5);
   float d=length(V),nl=max(0.,dot(n,sun));
   vec2 l=abs(n.z)>.59?world.xy:vec2(abs(n.x)>abs(n.y)?world.y:world.x,world.z);
   float lod=clamp(log2(.036*d+.4),0.,5.);
   vec4 detail=textureLod(grainMap,l*.063,lod);
   float wet=climate.x;
   float haze=textureLod(grainMap,world.xy*.004-vec2(time*.0043,0.),1.).r;
   float dusk=pow(max(.0,sin(night*3.14159)),4.);
   vec3 mist=airColor(dusk)+.124*(haze-.54)*(1.-night);
   float fog=max(valleyHaze(d,haze),smoothstep(24.,260.,d)*wet*.64);
   vec3 c=material.rgb;
   if(k==39&&dot(leafUV,leafUV)>.52+.45*detail.a)discard;
   if(k==6||k==39)c*=.64+.48*detail.g;
   if(k==3)c*=.72+.68*detail.g;
   if(k==3||k==7||k==0||k==33){
     vec2 tc=.5*(vec2(1.,k==3?0.:1.)+clamp(fract(l*(k==3?.088:.33)),.008,.992));
     float h=textureLod(albedoAtlas,tc,lod+1.).r;
     c*=1.+library.x*clamp((h-.26)*1.46,-.53,.43);
   }
   vec3 q=shadowPos(world+n*.065)*.5+.5;
   float vis=texture(shadows,q-vec3(0.,0.,.00045));
   vec3 rgb=c*(vec3(.67,.72,.81)*(.84+.16*n.z)+vec3(.88,.664,.441)*nl*vis*(1.-.49*wet));
   if(k==1||k==2||k==18||k==21||k==23||k==26)rgb=mix(c,vec3(1.,.686,.254),.53+.36*night);
   else{
     if(k==4||k==14||k==20||k==32){
       float t=textureLod(grainMap,(l+vec2(.21,1.)*time*(k==4?8.:.86))*vec2(.37,.18),lod).r;
       rgb=mix(vec3(.064,.35,.402),vec3(.867,1.,1.),.71*t+(k==4?.29:.0));
     }
     if(k==9||k==10)rgb=mix(mist,vec3(.47,.62,.69),.29*(1.-night));
     else rgb*=mix(vec3(1.),vec3(.32,.46,.71),night)*mix(vec3(1.),vec3(1.21,.83,.71),dusk);
   }
   frag=vec4(mix(rgb,mist,fog)*mix(vec3(1.),vec3(.42,.55,.64),ritual),1.);
 }`;
