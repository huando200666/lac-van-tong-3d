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

// Eliminate the expensive PBR and derivative paths completely on small devices.
const EastLite=fs=>fs.slice(0,fs.indexOf('void main(){'))+`
 uniform highp sampler2D albedoAtlas;
 uniform vec3 library;
 void main(){
   if(pass>0.){frag=vec4(1.);return;}
   vec3 delta=eye-p,N=normalize(n);
   if(k!=10&&dot(N,delta)<0.)N=-N;
   float d=length(delta);
   float fog=smoothstep(farZ*.31,farZ*.98,d);
   fog=min(1.,fog+(1.-fog)*min(.82,(wet*.003+.00068)*d));
   vec3 mist=mix(vec3(.852,.908,.961),vec3(.123,.179,.261),night);
   if(k==11||k==14){
     float f=(k==11?.46:.61*cloud)*(1.-smoothstep(.06,.5,length(uv-.5)));
     frag=vec4(k==11?vec3(.058,.063,.097):mist,f*(1.-fog));return;
   }
   vec3 c=col;
   if(k==10){
     float f=textureLod(grain,p.xy*.0032,2.).r;
     c=mix(vec3(.264,.417,.195),vec3(.701,.614,.32),clamp(.78*col.g+f-.31,0.,1.));
     c=mix(c,vec3(.745,.601,.403),smoothstep(.32,.81,col.r));
     c=mix(vec3(.414,.441,.379),c,smoothstep(.43,.75,N.z));
     if(library.x>.5&&d<112.)c*=.56+textureLod(albedoAtlas,.5*fract(p.xy*.159),clamp(log2(.105*d),.0,4.)).rrr*.815;
     c=mix(c,vec3(.837,.88,.91),smoothstep(173.,210.,p.z)*smoothstep(5190.,6030.,p.y));
   }else if(k==8||k==9){
     float a=textureLod(grain,(k==8?p.xy:p.xz)*.064+vec2(.03,k==9?.82:.073)*t*flow,1.).g;
     c=mix(c,vec3(.867,.953,1.),smoothstep(.44,.96,a)*.77);
   }else if(k==0||k==1||k==2){
     vec2 st=abs(N.z)>.54?p.xy:p.xz+vec2(p.y,0.);
     c*=.805+.346*textureLod(grain,st*.092,1.).r;
   }else if(k==6)c*=.51+.49*uv.y;
   else if(k==7)c=mix(c,vec3(.94,.74,.22),1.-smoothstep(.012,.021,abs(length(uv-.5)-.31)));
   float l=.62*max(.0,dot(N,sun));
   if(shadowPower>.5&&max(abs(lightCoord.x),abs(lightCoord.y))<.994)
     l*=.27+.73*texture(shadowDepth,lightCoord*.5+vec3(.5,.5,.4993));
   vec3 rgb=c*(.615+.072*N.z+l*(1.-.54*wet))*mix(vec3(1.,.969,.861),vec3(.241,.318,.495),night);
   if(k==3)rgb+=vec3(.163,.112,.036);
   if(k==4||k==12)rgb=c*(1.05+.18*night);
   frag=vec4(mix(rgb+storm*.12,mist,fog),k==9?smoothstep(.0,.136,min(uv.x,1.-uv.x))*(1.-smoothstep(.75,.99,uv.y)):1.);
 }`;
