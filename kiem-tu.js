'use strict';
// The hero uses the game's Z-up mesh and joint space. The transforms of the
// shoulders, elbows, knees, neck and weapon are composed by pose(). Secondary
// chains below are skinned, not independent props attached to every joint.
const KiemTu=(()=>{
 const gold=[.883,.697,.389,2],silk=[.924,.893,.818,0],jade=[.279,.655,.572,3],cyan=[.303,.565,.546,0],ink=[.093,.156,.228,0];
 const skin=new Float32Array(20*16),state=new WeakMap();
 function tailor({mesh,patch,thread,line,arc}){
   function pearl(x,y,z,r,h,c,n=10){
     patch(n,7,(u,v)=>[x+r*cos(tau*u)*sin(v*3.14159),y+r*.73*sin(tau*u)*sin(v*3.14159),z+h*cos(3.14159*v)],c)
   }
   const seam=(fn,w=.003,c=gold,n=21)=>thread(line(fn,n),w,c);
   // Raised cloud scrolls follow the curved surfaces of the four overskirt panels.
   function scroll(fn,x,y,r,d){
     seam(t=>fn(x+d*r*(.83-t*.67)*cos(8.33*t),y+.24*r*(.83-t*.67)*sin(8.33*t)),.0021,gold,24)
   }
   for(let lod=0;lod<2;lod++)mesh(lod?'jadeLite':'jadeSilk',()=>{
     for(const s of [-1,1])for(const face of [-1,1]){
       const rear=face<0;
       const cloth=(u,v,off=0)=>{
         const w=2*u-1;
         const hem=.87+.049*sin(w*2.91+s*.5)+.066*w-.084*w*w;
         const spread=.068+.108*sin(v*2.16);
         const x=.129+.155*v+w*spread+.046*v*v+.014*sin(7*v);
         const wave=.024*sin(9*w+v*2.09)*(.24+v*.76)+.012*cos(w*3.1-v*.61);
         return [s*x,face*(.096+(rear?.42:.089)*v-.15*u*v-.042*w+wave+off),1.08-hem*v+.03*sin(5*w)*v*v]
       };
       patch(lod?7:16,lod?12:26,cloth,(u,v)=>(u<.067||v>.95)?cyan:silk);
       for(const u of [0,1])seam(t=>cloth(u,t,.001),.0039);
       seam(t=>cloth(t,1,.003),.0038);
       if(lod)continue;
       seam(t=>cloth(.067,t,.004),.0026);
       seam(t=>cloth(t,.948,.006),.0027);
       const fn=(u,v)=>cloth(u,v,.004);
       for(const [u,v,w,j] of [[.422,.838,.258,1],[.71,.761,.213,-1],[.213,.629,.18,1],[.67,.44,.174,-1]]){
         scroll(fn,u,v,w,j);
         seam(t=>fn(u+j*w*(.83-.42*t+.28*sin(5.1*t)),v-.112*t+.023*sin(4.7*t)),.0023);
       }
       for(let i=0;i<3;i++)seam(t=>fn(.162+.671*t,.903-.026*sin(t*6.28+i*.39)-i*.012),.0017);
     }
   });
   mesh('cloudSleeve',()=>{
     function drape(u,v){
       const a=tau*u,f=.107+.043*v+.015*sin(7*a+v);
       return [f*cos(a),f*sin(a)-v*v*.101,-.01-v*(.36+.35*(.5-.5*sin(a))+.044*cos(4*a))]
     }
     patch(36,15,drape,(u,v)=>v>.94?cyan:silk);
     for(const v of [.91,1])seam(t=>drape(t,v),.0035,gold,42);
     for(let k=0;k<7;k++){
       const a=k/7;
       seam(t=>drape(a+.117*t,.89-.094*sin(t*3.14)),.0024);
       seam(t=>drape(a+.019*sin(t*6),.47+.4*t),.0021,cyan)
     }
   });
   mesh('bi',()=>{
     seam(t=>[.026*sin(3.14*t),.183+.042*t,1.14-.35*t],.004);
     for(let j=0;j<6;j++)pearl(.026*sin(3.14*j/6),.188+.006*j,1.086-.042*j,.013,.017,j%2?gold:jade);
     for(const r of [.052,.033])seam(t=>[r*cos(tau*t),.222,.803+r*sin(tau*t)],.004);
     seam(t=>[.043*cos(tau*t),.222,.803+.043*sin(tau*t)],.011,jade);
     pearl(0,.225,.804,.018,.028,jade);pearl(0,.219,.724,.017,.025,gold);
     for(let k=0;k<13;k++){
       const a=k*tau/13;
       seam(t=>[(.009+.019*t)*cos(a),.222+(.008+.018*t)*sin(a),.71-.23*t],.0034,k%4?cyan:gold,6)
     }
   });
   mesh('pin',()=>{
     seam(t=>[.356*t-.178,-.042,1.918+.013*t],.0058);
     for(const s of [-1,1]){
       pearl(.141*s,-.043,1.922,.017,.024,jade);
       for(const side of [-1,1])seam(t=>[.052*s*sin(t*4.1),-.04+side*.104,1.909+.104*t],.0041);
       for(let l=0;l<5;l++){
         const a=l*.009;
         seam(t=>[s*(.023+.109*sin(t*1.713)+.009*sin(6.1*t+a*6)),.113-.068*t-.47*a+.009*sin(t*6.8),1.817-.27*t+.041*sin(t*5.12)+a*.76],t=>.0062*(1.01-t),[.105,.083,.111,.5]);
       }
     }
   });
   mesh('inscription',()=>{
     for(const s of [-1,1])for(let j=0;j<6;j++){
       const z=.243+.126*j,w=.022-j*.00178;
       const path=[[0,0],[w,.029],[-w,.036],[w,.071],[0,.09],[0,.016],[-w,.062]];
       thread(path.map(([x,y])=>[s*x,s*.034,z+y]),.0028,[.59,.994,.832,4])
     }
   })
 }
 function init(){
   return {f:0,df:0,fast:0,dfast:0,swing:0,dswing:0,cloth:0,dcloth:0,draw:0,ddraw:0,spell:0,dspell:0,dip:0,ddip:0,turn:0,dturn:0,guard:0,dguard:0,impact:-3,launch:0,land:-2,combo:0,hold:-2,last:-2}
 }
 function rig(h){
   if(!state.has(h))state.set(h,init());
   return state.get(h)
 }
 function spring(o,k,target,dt,freq){
   const v='d'+k,delta=o[k]-target,b=o[v]+delta*freq,decay=exp(-freq*dt);
   o[k]=target+(delta+b*dt)*decay;o[v]=(o[v]-freq*b*dt)*decay
 }
 function attack(h){
   const s=rig(h);s.combo=clock-s.last<1.26?(s.combo+1)%3:0;s.last=clock;s.hold=clock+1.35
 }
 function impact(h){const r=rig(h);if(clock-r.impact>.78)r.impact=clock}
 function landing(h){rig(h).land=clock}
 function step(h,dt,fast){
   const s=rig(h),yaw=h.heading;
   const a=yaw-(s.yaw??yaw);s.yaw=yaw;
   spring(s,'turn',max(-1,min(1,Math.atan2(sin(a),cos(a))/dt*.187)),dt,7);
   spring(s,'fast',fast?h.run:0,dt,12);
   spring(s,'f',h.run*(.54+.34*h.air+.32*s.fast)+.38*h.rush+.41*h.flash,dt,7.5);
   spring(s,'cloth',s.f+.09*(Frontier.climate()[2]-1),dt,9);
   spring(s,'swing',sin(h.step)*h.run*(1-.64*h.air)+s.turn,dt,8.25);
   spring(s,'dip',curve(0,.041,.12,.47,clock-s.land),dt,23);
   spring(s,'spell',h.channel>clock&&h.attack<0&&h.cast<0?1:0,dt,16);
   spring(s,'guard',clock<s.hold&&h.attack<0&&h.cast<0&&!h.flying&&!h.meditating?1-h.run:0,dt,12);
   spring(s,'draw',clock<s.hold||h.cast>=0||s.spell>.012?1:0,dt,clock<s.last+.23?43:14);
 }
 function bones(s,t,wind){
   // Four bind-space chains, each with a root and four weighted joints.
   for(let k=0;k<4;k++){
     let M=at(O);
     const start=[1.072,1.733,.01,1.114][k],len=[.243,.286,.16,.162][k];
     for(let i=0;i<=4;i++){
       if(i){
         const anchor=[0,0,start-(i-1)*len],drag=k===1?s.f:s.cloth;
         const bend=-(.014+.015*i)*wind*sin(t*2.3+.73*k-i*.55)-(k===1?.243:k===3?.046:k===2?.152:.216)*drag;
         const roll=.032*wind*cos(t*2.13+.49*k-.56*i)+.137*s.turn+.061*s.swing*(k===3?2:1);
         M=compose(M,at(anchor),RX(bend),RY(roll),at(mul(anchor,-1)))
       }
       const offset=(k*5+i)*16;
       for(let c=0;c<4;c++){skin.set(M[c],offset+c*4);skin[offset+4*c+3]=+(c===3)}
     }
   }
 }
 function send(pr){
   gl.uniform1f(loc(pr,'daoHair'),Fate.mode?Relics.data.locks:0);
   gl.uniform1f(loc(pr,'daoDress'),+Fate.mode);
   if(Fate.mode)gl.uniform3fv(loc(pr,'daoTones[0]'),Relics.colors);
   gl.uniformMatrix4fv(loc(pr,'clothJoint[0]'),false,skin)}
 function attire(h,t,M,H,root,instance,dist){
   const s=rig(h);
   bones(s,t,strength);
   const near=h.inspect||dist< (quality?11:6);
   instance(near?'jadeSilk':'jadeLite',root,W,0,41);
   if(near||dist<9){
     if(!Fate.mode||Relics.data.pendant)instance('bi',root,W,0,44);
     if(!Fate.mode||!Relics.data.noPin)instance('pin',H,W,0,45)
   }
 }
 function blade(h,t,hand,body,root,power,instance,glow,beam){
   const s=rig(h),k=s.draw,home=compose(body,at([.317,-.252,1.607]),RY(-2.62),RZ(3.02));
   const axis=unit(blend(home[2],hand[2],k));
   const handle=add(blend(home[3],hand[3],k),body[0],.38*sin(k*3.14159));
   const weapon=compose(direct(handle,axis,Y),sc(.804+.196*k));
   if(Fate.mode&&Relics.data.noSword&&k<.02&&power<.02){
     // The scabbard is hidden. The mount still renders below.
   }else if(Fate.mode&&Relics.data.weapon){
     const i=Relics.data.weapon,scale=[1,1.25,1.53,1.35,.86,1.12][i];
     const m=compose(weapon,at([0,0,i===5?0:.38]),sc(scale));
     instance('dao'+Relics.currentWeapon()[5],m,Mint,.05,47)
   }else{
     instance('blade',weapon,Jade,power*.24,46);
     instance('inscription',weapon,Jade,.11,46)
   }
   const air=h.air*(1-smooth(.03,.79,h.span))*(1-power);
   if(air>.04&&!(Fate.mode&&Travel.deck(h,t,root,air,instance,glow,beam))){
     const m=compose(root,at([0,-.96,-.109]),RX(-1.571),sc(2.42*air,1.51*air,2.32*air));
     instance('spirit',m,Mint,.15,46);
     beam(place(m,0,0,-.62-h.run),place(m,0,0,1.214),.32,Mint,.63*air);
     for(const a of [-1,1])beam(place(m,a*.043,0,.84),place(m,a*.079,0,-.55-h.run*1.14),.079,aquaColor,.64*air)
   }
   return weapon
 }
 const aquaColor=[.33,.87,.79];

 function shaders(v,f){
   const joints=`
 vec3 sn=N;
 if(style==40){
   if(V.z>1.199)v.x-=sign(v.x)*max(0.,abs(v.x)-.24)*.428;
   if(V.z<.10&&V.z>-.341)v.xy*=.83;
 }
 if(style==45&&V.z>1.956){
   v.z-=.056*smoothstep(1.956,2.07,V.z);
   v.x*=1.-.29*smoothstep(1.956,2.02,V.z);
 }
 if(style==45&&V.z<1.706&&V.z>1.58&&V.y>.045){
   v.z-=.015*(1.-smoothstep(1.58,1.697,V.z));
   v.x*=1.-.056*(1.-smoothstep(1.616,1.702,V.z));
 }
 if(style==40&&abs(V.x)<.085&&V.z>1.49&&V.z<1.63&&C.a==1.)v.xy*=.83;

 if(style>=41&&style<=44){
   int g=style-41;
   float z0=g==0?1.072:g==1?1.733:g==2?.01:1.114;
   float stepZ=g==0?.243:g==1?.286:g==2?.16:.162;
   float j=clamp((z0-V.z)/stepZ,0.,3.99998);
   int lo=5*g+int(j);
   mat4 skin=clothJoint[lo]*(1.-fract(j))+clothJoint[lo+1]*fract(j);
   vec3 localV=V;
   if(style==42&&daoHair>.5){
     float low=1.-smoothstep(.7,1.79,V.z);
     localV.x*=1.-.48*low;
     localV.y+=.06*low;
     localV.z+=.394*low;
   }
   v=(skin*vec4(localV,1.)).xyz;sn=mat3(skin)*N;
   float tip=j*.25;
   v.x+=tip*tip*.046*motion.z*sin(3.71*f+27.*V.x+V.z*5.);
 }
 if(style==45&&V.y>.09&&abs(V.x)<.077&&V.z>1.688&&V.z<1.722){
   float blink=1.-smoothstep(.017,.096,abs(mod(f+1.48,3.69)-1.84));
   if(C.w<.8||C.g<.34)v.z=mix(V.z,1.702+abs(V.x)*.06,.973*blink);
 }
 if(style==9){
   float t=smoothstep(.41,3.38,V.x);
   float a=atan(V.z+.61,V.x+.012);
   v.y+=t*(.11*sin(f*4.68+11.*a+V.x)+.047*cos(f*3.92+23.*a));
   v.z+=t*.085*sin(f*4.74+19.*a-1.61*V.x);
 }
`;
   v=v.replace('out vec3 modelPt;', 'uniform float daoHair;uniform mat4 clothJoint[20];\nout vec3 modelPt;')
      .replace(' float f=motion.x;', ' float f=motion.x;'+joints)
      .replace(' pigment=C;tone=tint;', ' if(style>=40){modelPt=V;normal=mat3(I,J,K)*sn;}\n pigment=C;tone=tint;');
   const material=`
 uniform vec3 daoTones[7];
 uniform float daoDress;
 vec3 brocade(){
   vec3 V=normalize(eye-pt),N=normalize(normal);
   if(dot(N,V)<0.)N=-N;
   vec3 L=normalize(mix(vec3(-.58,-.41,.78),keySun,.43)),H=normalize(V+L);
   float nl=max(.001,dot(N,L)),nv=max(.001,dot(N,V)),nh=max(.0,dot(N,H));
   vec3 c=pigment.rgb;float a=pigment.a;
   float metal=0.,rough=.52,coat=.0;
   vec3 emissive=vec3(.0);
   vec3 p=modelPt;
   if(a<.3){
     if(c.r<.32){
       if(c.b<.386&&c.g<.21)c=vec3(.095,.164,.231);
       else if(c.b>c.g+.115||c.r<.116&&c.g>.31)c=vec3(.918,.893,.841);
       else c=vec3(.239,.499,.486);
     }else if(c.b>.83&&c.r<.77)c=vec3(.25,.51,.48);
     if(style==40&&p.z>1.04&&p.z<1.194)c=mix(c,vec3(.081,.136,.208),.88);
     if(style==40&&p.z<.08&&p.z>-.33)c=vec3(.855,.852,.802);
     vec2 uv=vec2(7.*p.x+4.*p.y,p.z*6.);
     vec4 weave=texture(grainMap,uv*.37);
     float bro=pow(max(0.,.5+.5*cos(10.4*uv.x+2.5*sin(7.*uv.y+sin(uv.x))+weave.b*3.)),8.);
     c*=.934+.092*weave.a+.064*bro;
     c+=vec3(.046,.043,.022)*bro;
     coat=.125;rough=.49;
   }else if(a<.8){
     if(c.b<.23&&c.r<.32){
       float comb=.52+.47*sin(823.*p.x+478.*p.y+18.*sin(p.z*6.+2.*p.x));
       c=vec3(.047,.049,.075)+vec3(.054,.053,.069)*comb;
       coat=.055;
     }
     rough=.38;
   }else if(a<1.38){
     if(c.g>.45){
       c=mix(c,vec3(.973,.775,.686),.5);
       float cheek=length(vec2((abs(p.x)-.057)*25.,(p.z-1.671)*51.));
       c=mix(c,vec3(.92,.52,.47),.24*exp(-cheek*cheek));
       c*=1.-.27*exp(-pow(abs(p.z-1.715)*67.,2.))*smoothstep(.032,.12,p.y);
       if(style==45){
         float side=smoothstep(.035,.112,abs(p.x));
         c*=1.-.18*side-.15*(1.-smoothstep(1.6,1.66,p.z));
         float nose=smoothstep(.109,.132,p.y)*(1.-smoothstep(.009,.021,abs(p.x)));
         c+=vec3(.098,.067,.047)*nose;
         float socket=length(vec2((abs(p.x)-.038)*29.,(p.z-1.708)*81.));
         c*=1.-.21*exp(-socket*socket);
       }
       c+=vec3(.052,.021,.013)*max(.0,-dot(N,L));
     }
     rough=.54;
   }else if(a<2.45){
     if(c.b<c.r*.83)c=mix(c,vec3(.927,.726,.392),.49);
     else c=mix(c,vec3(.595,.671,.689),.42);
     metal=.84;rough=.324;
   }else if(a<3.49){
     if(style==46&&p.z>.183){
       c=mix(vec3(.464,.632,.677),vec3(.953,.984,1.),smoothstep(.24,.97,c.g)*.69+abs(p.x)*3.);
       metal=.88;rough=.265;
     }else{
       c=mix(vec3(.087,.395,.383),vec3(.58,.906,.747),.68*c.g);
       rough=.23;coat=.24;
       emissive+=vec3(.06,.194,.129)*pow(1.-nv,2.);
     }
   }else{
     c=vec3(.376,.832,.728);
     emissive+=vec3(.12,.251,.21)*(.65+.35*sin(p.z*19.-motion.x*4.));
     rough=.29;
   }
   if(style==47){
     c=pigment.a>2.9?tone.rgb:pigment.rgb;
     metal=pigment.a>2.9?.31:.81;rough=.34;coat=.12;
     emissive=pigment.a>2.9?.14*tone.rgb:vec3(0.);
   }else if(daoDress>.5&&style!=46){
     if(style==48||style==49){
       if(a<1.4)c=daoTones[style==48?5:6]*(.86+.18*c.g);
       else if(a<2.6)c=mix(c,daoTones[2],.5);
     }else if(style==40&&p.z>1.03&&p.z<1.156&&a<.3)c=daoTones[4]*(.88+.18*c.r);
     else if(a<.3){
       float b=dot(c,vec3(.299,.587,.114));
       c=mix(daoTones[1],daoTones[0],smoothstep(.28,.86,b))*(.79+.25*b);
     }else if(a<.8&&pigment.b<.23&&pigment.r<.32)c=daoTones[3]*(.74+1.85*c.b);
     else if(a>1.51&&a<2.49&&pigment.r>pigment.b)c=mix(c,daoTones[2],.68);
   }
   // Cook-Torrance, GGX / Schlick geometry, with an analytic sky reflection.
   vec3 albedo=c*c;
   float r2=rough*rough*rough*rough;
   float den=nh*nh*(r2-1.)+1.,D=r2/(3.14159*den*den);
   float k=(rough+1.)*(rough+1.)*.125;
   float G=nl*nv/((nl*(1.-k)+k)*(nv*(1.-k)+k));
   vec3 F0=mix(vec3(.043),albedo,metal);
   vec3 F=F0+(1.-F0)*pow(1.-max(.0,dot(H,V)),5.);
   vec3 spec=D*F*G/(4.*nl*nv+.0001);
   float edge=pow(1.-nv,2.34);
   float sky=reflect(-V,N).z;
   vec3 ambient=mix(vec3(.52,.55,.65),vec3(.806,.82,.846),.5+.5*N.z);
   vec3 diffuse=albedo*(ambient+.61*nl*vec3(1.,.961,.85))*(1.-.73*metal);
   vec3 result=diffuse+.72*spec*nl+metal*F0*(.32+.47*smoothstep(-.38,.74,sky)+.79*exp(-abs(sky-.39)*8.));
   result+=edge*coat*vec3(.9,.96,1.);
   if(library.z>0.)result+=envLight(reflect(-V,N),rough*6.1)*(.23*metal*F0+.051*edge);
   result*=1.-.136*climate.x;
   result+=vec3(.12,.128,.164)*climate.y;
   result*=mix(vec3(1.),vec3(.586,.706,.958),motion.w);
   result=sqrt(max(vec3(0.),result))+emissive+tone.rgb*tone.a*(edge*.31+.073);
   return min(result,vec3(.84))+.16*(1.-exp(-6.25*max(result-.84,vec3(0.))));
 }
 void main(){
 // Order manifestations share the actual animated bones. The dedicated
 // translucent pass keeps the underlying character and terrain readable.
 if(style==3&&tone.a>71.&&tone.a<=72.){
    vec3 n=normalize(normal),v=normalize(eye-pt);
    float edge=pow(max(0.,1.-abs(dot(n,v))),1.5);
    float pulse=.5+.5*sin(pt.z*3.2-motion.x*3.+sin(pt.x*2.+motion.x));
    float metal=smoothstep(.48,.93,pigment.r)*.53;
    vec3 base=mix(tone.rgb,vec3(1.,.81,.42),metal);
    vec3 radiance=base*(.43+.44*max(n.z,0.)+.27*pulse)+vec3(.81,.96,1.)*edge*.83;
    frag=vec4(radiance,(tone.a-71.)*(.23+.41*edge+.14*pulse));return;
 }
 if(style==36){
    vec3 n=normalize(normal),v=normalize(eye-pt);
    if(dot(n,v)<0.)n=-n;
    float rim=pow(1.-max(.0,dot(n,v)),2.);
    float l=max(.0,dot(n,keySun)),m=abs(pigment.a-3.)<.1?1.:0.;
    vec3 albedo=pigment.rgb;
    if(library.z>.0&&pigment.a>12.5){
      float nap=texture(grainMap,modelPt.xy*vec2(.48,.074)+modelPt.z*.24).r;
      float strand=sin((modelPt.x+modelPt.z*.53)*244.+nap*21.);
      albedo*=.833+.231*nap+.046*strand;
      albedo+=vec3(.086,.068,.054)*pow(max(0.,dot(n,normalize(v+keySun))),18.);
      albedo*=.816+.184*smoothstep(-.41,.17,modelPt.z);
    }
    vec3 lit=albedo*(.674+.32*l+.101*n.z);
    lit+=vec3(.99,.82,.56)*m*pow(max(.0,dot(n,normalize(v+keySun))),25.)*.424;
    lit*=mix(vec3(1.),vec3(.495,.598,.74),motion.w);
    lit+=tone.rgb*(.119*rim+(abs(pigment.a-12.)<.1?.36:0.));
    frag=vec4(lit,1.);return;
 }
 if(style>=40){frag=vec4(brocade(),1.);return;}
`;
   return [v,SilkRoad.ocean(f.replace('void main(){',material))]
 }
 return {tailor,impact,step,rig,attack,landing,attire,blade,shaders,send}
})();
