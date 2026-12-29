'use strict';
// Stateless spell curves are sampled against the simulation clock (also on pause).
// Events store absolute sea latitude, so origin rebasing cannot move a landing or rift.
const VFX=(()=>{
 const bins=[Object.create(null),Object.create(null)],active=[],free=[];
 const amber=[1,.764,.384],goldleaf=[1,.87,.57],aqua=[.28,.86,.81],azure=[.267,.54,1];
 const orbit=(o,a,r,z=0)=>[o[0]+cos(a)*r,o[1]+sin(a)*r,o[2]+z];
 const band=()=>Seals.level()?'fret':'fretLite';
 function batch(index,key){
   const arr=bins[index][key]||(bins[index][key]=[]);arr.length=0;return arr
 }
 function burst(h,id,p,q=p){
   const shift=offshore?oceanSpan:0,e=free.pop()||{};
   e.h=h;e.id=id;e.start=clock;e.end=clock+(id==='land'?1.23:.75);
   e.p=add(p,Y,shift);e.q=add(q,Y,shift);e.yaw=h.heading;active.push(e)
 }
 function retire(h){
   for(let j=active.length-1;j>=0;j--){
     const e=active[j];
     if(e.h!==h||clock>=e.end||clock<e.start){
       e.h=e.p=e.q=null;free.push(e);active.splice(j,1)
     }
   }
 }
 function debris(o,u,q,count,instance,glow,lit){
   if(u<0||u>=1)return;
   for(let j=0;j<count;j++){
     const a=j*2.4,k=1-u,r=(.7+(j%5)*.22)*u,z=u*k*(2.4+1.76*(j%4));
     const p=orbit(o,a,r*3.3,z),s=(.058+.032*(j%4))*k;
     instance('crag',compose(at(p),RZ(a+u*7),RX(6*u+j),sc(s*1.46,s,s)),lit?[.28,.14,.087]:[.34,.3,.28],k*.94,3);
     if(j<3+q*2)instance('glow',[mul(X,1.66),mul(Y,1.66),Z,orbit(o,a,2.1*r,.12)],lit?[.27,.21,.2]:[.79,.77,.689],.31*k,3);
     if(lit)glow(add(p,Z,.097),.32,amber,k,true)
   }
 }
 // Project the local crack pattern onto the nearby tangent, never onto the sky.
 function imprint(o,r,kind,u,life,instance){
   if(u<=0||life<=u||r<.01)return;
   const floor=surface(o[0],o[1],o[2]+.43);
   if(floor==null||abs(o[2]-floor)>1.55)return;
   const slope=(x,y)=>{
     const a=surface(o[0]+x,o[1]+y,floor+.59);
     return a==null||abs(a-floor)>.56?0:a-floor
   };
   const x=[r,0,r*(slope(.5,0)-slope(-.5,0))],y=[0,r,r*(slope(0,.5)-slope(0,-.5))];
   instance('glow',[x,y,Z,[o[0],o[1],floor+.054]],[-3,kind,u],curve(0,.099,life*.54,life,u)*.82,3)
 }
 function transient(h,t,rt,up,instance,glow,beam,rune,bolt){
   retire(h);
   const q=Seals.level(),shift=offshore?oceanSpan:0;
   for(const e of active){
     const u=t-e.start,p=add(e.p,Y,-shift),end=add(e.q,Y,-shift);
     if(e.id==='land'){
       const g=curve(-.08,.1,.47,1.22,u),fall=1-smooth(0,.49,u),r=.19+smooth(-.04,.89,u)*3.73;
       const base=add(p,Z,.048);
       SpellLight.touchdown(base,u,g);
       if(q>0)imprint(base,2.72,4,u,1.19,instance);
       rune(band(),base,X,Y,r,.7*u,amber,g);
       rune('lotus',base,X,Y,r*.84,-u,goldleaf,g*.77);
       rune('ring',base,X,Y,1.47*r,-u,amber,g*(1-u*.74));
       beam(base,add(base,Z,2.3+fall*9),1.03,goldleaf,fall*.58);
       debris(base,u,q,9+6*q,instance,glow,false);
       for(let j=0;j<11+q*6;j++){
         const a=j*2.4,r0=.81+.33*(j%4),v=(u*1.28+j*.618)%1;
         const a0=orbit(base,a,r0,(1-v)*(4.1+3.17*fall));
         beam(a0,add(a0,Z,1.6),.052,goldleaf,g*sin(v*3.14));
         const b=orbit(base,a,r*.89,.27+.32*sin(j*7+u));
         instance('glow',[mul(rt,1+u),mul(up,.62+u*.38),Z,b],[.83,.79,.723],.33*g,3);
       }
     }else{
       const from=add(p,Z,1),to=add(end,Z,1),f=unit(add(to,from,-1)),x=unit(cross(f,Z)),z=unit(cross(x,f));
       const g=curve(-.12,.083,.26,.75,u);
       SpellLight.blink(from,to,x,z,u,g);
       for(const o of [from,to]){
         const r=.33+smooth(-.15,.36,u);
         rune('rift',o,x,z,r*1.37,-2.41*u,azure,g);
         rune(band(),o,x,z,r*1.46,u*1.57,Ice,g*.893);
         for(let j=0;j<11+q*5;j++){
           const a=j*2.4+u*2.35,w=add(mul(x,cos(a)),z,sin(a));
           const tip=add(add(o,w,r*(1.11+u*(j%4))),f,.36*sin(j*7));
           instance('frost',compose(direct(tip,w),sc(.075,.076,.21*g)),azure,g,3);
           if(j%3===0)bolt(add(o,w,.8),tip,azure,g)
         }
       }
       for(let j=0;j<2+q;j++){
         const ratio=j===0?0:1-j*.098+.076*u;
         const M=compose(at(blend(p,end,ratio)),RZ(e.yaw),RX(-.16));
         for(const part of ['body','robe','head','tail'])instance(shapes['econ'+part]?'econ'+part:part,M,[-1,.772,1],g*(j?.185:.31),3);
         if(q>0)for(const s of [-1,1]){
           const arm=compose(M,at([s*.238,0,1.458]),RY(-s*.61),RX(-.21));
           instance('upper'+s,arm,[-1,.77,1],g*.17,3);
           instance(shapes['econlower'+s]?'econlower'+s:'lower'+s,compose(arm,at([0,0,-.288]),RX(.29)),[-1,.77,1],g*.17,3)
         }
       }
     }
   }
 }
 function wing(M,root,t,s,h,grow,instance,glow,beam){
   const q=Seals.level();
   SpellLight.flight(M,root,h,grow,t,s);
   for(let i=0;i<2+q;i++){
     const u=(t*.58+.258*i)%1,g=sin(u*3.14159)*grow;
     const a=place(M,.48+i*.54+u,-.95-u*(1.3+h.run*3),.47*i+.49*sin(t*2.7+i)-u*.51);
     beam(a,add(a,root[1],-.59-u*1.75),.068,i%2?Mint:Ice,g*.68);
     instance('silkwind',compose(M,at([.87+i*.36,-.55,.22*i]),RX(1.61),RZ(-t*2.31+i),sc(.71,.38,1.47+h.run*2.28)),i?Mint:amber,.52*g,2)
   }
 }
 function crescent(M,age,speed,instance,beam,glow){
   const q=Seals.level();
   for(let j=0;j<2+q;j++){
     const u=age-j*.032,g=curve(.056,.164,.389,.749,u);
     if(g<=.001)continue;
     const r=1.31+2.71*u,sl=compose(M,at([0,.41+max(0,u-.142)*speed,1.19]),RX(.27),RY(.69-.82*u+j*.077),RZ(.72-1.29*u-.14*j),sc(r,r*.86,r));
     if(!j)SpellLight.cut(sl,u,g);
     if(!j)instance('moon',sl,[.86,.421,.069],.79*g,3);
     instance('moon',sl,j?amber:[1,.69,.33],g*(j?.64:1.18),2);
     instance('edge',sl,goldleaf,g,2);
     for(let k=0;k<11;k++){
       const a=k*.32-.15,r=1+.18*sin(k*2.4+j)*u;
       const p=place(sl,r*cos(a),r*sin(a),sin(k+j*7)*.27*u);
       beam(p,add(p,M[1],-.42-.27*cos(k*2.4)),.038,amber,.94*g);
       glow(p,.115,goldleaf,g,true)
     }
   }
 }
 function heaven(A,age,target,portal,seal,sky,instance,glow,beam,rune){
   const q=Seals.level(),power=curve(.13,1.32,4.91,6.36,age),lift=smooth(.24,2.77,age);
   const base=add(target,Z,.037),dir=A[0];
   SpellLight.formation(A,age,target,portal,seal,sky,power);
   for(let i=0;i<3;i++){
     const g=power*smooth(.14*i,.84+i*.37,age),a=(i===1?-1:1)*age*(.66-.157*i);
     const r=(2.9+2.23*i)*(.25+lift*.77);
     const o=add(base,Z,.081+i*.119+sky*i*1.37);
     rune(band(),o,X,Y,r,a,goldleaf,g*1.23);
     rune('ring',o,X,Y,r*.86,a,aqua,g*.86);
     if(seal>0)rune(band(),place(A,0,1.29,1.21),dir,Z,(2.32+1.78*i)*smooth(.13,1.41,age),a,amber,seal*.57);
     instance('silkwind',compose(at(base),RZ(a*2.53+i*2.1),sc(r,.94*r,7.39*lift)),i===1?goldleaf:aqua,g*.34,2)
   }
   for(let j=0;j<10+4*q;j++){
     const a=tau*j/(10+4*q)+age*.346,ray=orbit(base,a,6.55,.79+.31*sin(4*age+j*1.71));
     const o=add(ray,Z,1.51+sky*3.61);
     instance('tablet',compose(at(o),RZ(a-1.571),sc(.871+.14*sin(age*3+j))),amber,power,2);
     beam(ray,add(o,Z,4.54+2.68*sin(j*2.4)),.129,aqua,power*.54);
     glow(o,.63,goldleaf,power*.57,true)
   }
   for(let j=0;j<3+q;j++){
     const r=2.51-.263*j,h=age*2.17+j*tau/(3+q);
     instance('silkwind',compose(at(add(base,Z,j*.41)),RZ(h),sc(r,r,10.4)),j%3?aqua:goldleaf,power*.35,2)
   }
   rune(band(),portal,X,Y,3.84,-age*.95,amber,sky*1.08)
 }
 function shaders(v,f){
   const optics=`
 if(style==3&&tone.r<-2.5){
   vec2 d=modelPt.xy;
   float radius=length(d);
   float cracks=texture(grainMap,d*.7+.28).r;
   float a=atan(d.y,d.x),k=tone.g;
   float drift=.53*sin(radius*17.)+.87*sin(a*3.+radius*10.)+4.*cracks;
   float fissure=abs(sin(a*6.+drift));
   float vein=1.-smoothstep(.012,.129,fissure);
   float hot=exp(-tone.b*1.54);
   float mask=(1.-smoothstep(.52,1.,radius+cracks*.15))*(.49+cracks);
   vec3 edge=k<.5?vec3(.26,.94,.83):k<1.5?vec3(.69,.49,.96):k<2.5?vec3(1.,.48,.09):k<3.5?vec3(.57,.84,.97):vec3(1.,.84,.49);
   vec3 soot=mix(vec3(.081,.04,.033),edge,.09+hot*.21);
   frag=vec4(mix(soot,edge,vein*(.38+hot)),tone.a*mask*(.36+vein+.22*hot));return;
 }
 if(style==3&&tone.r<-.5){
   float rim=1.-abs(dot(normalize(normal),normalize(eye-pt)));
   frag=vec4(.23+.4*rim,tone.g,1.,tone.a*(.47+.64*rim));return;
 }
 if(style==3&&pigment.w>39.5){
   vec2 uv=pigment.xy;
   float line=1.-smoothstep(.004,.055,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
   float rim=1.-abs(dot(normalize(normal),normalize(eye-pt)));
   if(pigment.w<40.5||abs(pigment.w-42.)<.5){
     float vein=1.-smoothstep(.0,.019,abs(uv.x-.5));
     float curl=abs(uv.x-.5);
     float rib=pow(max(0.,cos(44.*(uv.y-.37*curl)+3.*sin(7.*curl))),13.);
     float leaf=step(41.,pigment.w);
     float optical=.21+.28*uv.y+.14*rim+.16*rib+.36*leaf;
     vec3 lit=mix(tone.rgb*.86,vec3(1.,.995,.87),.38*vein+.81*line+.21*rib);
     frag=vec4(lit,tone.a*min(.96,optical+.52*line+.14*vein));return;
   }
   if(pigment.w<41.5){
     // VenomCrystalMaterial, adapted from Elemental Sandbox (MIT, Assets/Vendor).
     float height=clamp(modelPt.z,0.,1.),thickness=clamp(1.3*(1.-rim),0.,1.);
     vec3 spread=pow(vec3(clamp(rim,0.,1.)),vec3(2.17,2.6,3.14));
     vec2 flaw=vec2(modelPt.x+.51*modelPt.y, height);
     float cleave=smoothstep(.41,.76,textureLod(grainMap,flaw*1.92,1.).r);
     float flow=textureLod(grainMap,flaw*vec2(1.7,.81)-vec2(0.,motion.x*.32),1.).g;
     float fluid=pow(clamp(flow,0.,1.),3.)*mix(1.,.65,height)*(.55+1.1*cleave);
     float frost=smoothstep(.55,1.,height)*(.58+.42*cleave);
     vec3 body=mix(tone.rgb,vec3(.036,.15,.65),thickness);
     body=mix(body,vec3(.66,.89,1.),clamp(frost+.14*cleave+.25*pigment.z,0.,1.));
     body+=spread*.36+vec3(.22,.67,.85)*fluid*.71+line*vec3(.46,.57,.68);
     frag=vec4(body,tone.a*(.66+.12*rim+.09*line+.09*frost));return;
   }
   float hot=step(.45,tone.r);
   vec3 rough=textureLod(grainMap,modelPt.xy*.21+modelPt.z*.07,1.).rgb;
   frag=vec4(mix(tone.rgb*(pigment.z+rough.g)*.57,vec3(1.,.755,.26),hot*line),tone.a);return;
 }
`;
   return [v,f.replace('void main(){','uniform vec4 shelter;\nvoid main(){'+optics).replace('frag=style==2?', 'if(shelter.w>0.0){vec3 r=normalize(pt-eye);vec3 from=eye-shelter.xyz;vec3 offset=from-r*dot(from,r);mask*=mix(1.,.09+.91*smoothstep(.71,2.31,length(offset*vec3(1.,1.,.62))),shelter.a);}frag=style==2?')]
 }

 function arts(h,t,eye,instance,glow,rune){
   if(!h.arts||!h.arts.length||h.cast>=0)return;
   function beam(p,q,width,c,power){
      const v=add(q,p,-1),across=unit(cross(v,add(eye,p,-1)));
      instance('artBeam',[v,Z,mul(across,width),p],c,power,2)
   }
   function bolt(p,q,c,power){
      const v=add(q,p,-1),across=unit(cross(v,add(eye,p,-1)));
      instance('artBolt',[v,mul(across,hypot(...v)),Z,p],c,power,2)
   }
   const hues=[Mint,[.601,.384,1],[1,.269,.043],[.12,.61,1],Gold,[.32,1,.5]];
   const q=Seals.level(),mid=add(h.p,Z,1.14);
   for(const a of h.arts){
      const {i,start,end,angle,source,target}=a,u=t-start,len=end-start;
      const power=curve(0,.32,len-.75,len,u)/Math.sqrt(1+.27*(h.arts.length-1));
      if(power<.001)continue;
      const c=hues[i],b=newOrigin(source),p=i<4?newOrigin(target):add(mid,Z,-1.08),side=[cos(angle),sin(angle),0];
      function newOrigin(v){return [v[0],v[1]+a.shift-(offshore?oceanSpan:0),v[2]]}
      function orbit(o,th,r,z=0){return [o[0]+r*cos(th),o[1]+r*sin(th),o[2]+z]}
      function shock(o,elapsed,r,tint){
         if(elapsed<0||elapsed>=1)return;
         const radius=(1-(1-elapsed)**3)*r;
         rune('ring',o,X,Y,radius,elapsed,tint,(1-elapsed)*.97);
         glow(o,.7*r*(1-elapsed),tint,.32*power*(1-elapsed));
         for(let k=0;k<7+3*q;k++){
            const th=k*2.395,tip=orbit(o,th,radius*(.42+.58*sin(k*7.45)**2),4*elapsed*(1-elapsed)*(2+sin(k)*1.6));
            beam(tip,add(tip,Z,.85*(1-elapsed)),.13,tint,power*(1-elapsed));
            glow(tip,.28,tint,power*(1-elapsed),true)
         }
      }
      if(i<4&&hypot(...add(p,eye,-1))>135||i>=4&&Voyage.strength(h)>.15)continue;
      const charge=power*(1-smooth(.63,1.38,u)),hand=add(add(mid,side,-.43),[-side[1],side[0],.12],.51);
      glow(hand,1.38,c,charge*.91);glow(hand,.37,W,charge*1.33,true);
      const size=(i===4?2.25:i===5?4:6.75)*smooth(.01,.53,u);
      const shade=size*1.72;
      instance('glow',[mul(X,shade),mul(Y,shade),Z,add(p,Z,-.018)],Ink,.69*power,3);
      rune(i===5||i===4?'lotus':'gua',p,X,Y,size,.54*u,c,power*.63);
      rune('ring',p,X,Y,size*1.033,-u,Gold,power*.59);
      rune(band(),p,X,Y,size*1.11,-.34*u,i===3?W:amber,power*.77);
      const foot=i<4?add(b,Z,-1.149):p;
      SpellLight.art(i,p,foot,hand,c,u,len,power,charge);
      const contact=[1.27,.71,1.13,.65,.47,.34][i];
      const residue=u-contact;
      if(i<4&&residue>0&&q>0){
         if(i!==2)imprint(p,6.88*smooth(-.17,.38,residue),i,residue,len-contact,instance);
         for(let j=0;j<6*q;j++){
            const a=j*2.4+residue*.38,s=(j*.617+residue*.729)%1;
            const o=orbit(p,a,1.86+.22*j+.47*s,.1+3.6*s);
            glow(o,.138,i===2?amber:c,sin(s*3.14)*power*.81,true);
            if(i===2)beam(o,add(o,Z,.446),.05,goldleaf,power*(1-s))
         }
      }
      if(i===4&&q>0){
         // Orbiting vertical arcs keep the screen centre and player silhouette clear.
         for(let k=0;k<3;k++){
            const a=u*1.16+k*2.094;
            let prev;
            for(let j=0;j<=12;j++){
               const f=j/12,th=a+f*2.85,r=1.79*(.72+.28*sin(f*3.142));
               const tip=orbit(p,th,r,.09+f*2.97);
               if(prev)beam(prev,tip,.064,c,.46*power*sin(f*3.14));
               if(j===4||j===9)glow(tip,.156,goldleaf,power,true);
               prev=tip
            }
         }
      }
      rune(band(),foot,X,Y,1.85+.47*smooth(0,.72,u),u*.74,amber,charge*.89);
      for(let k=0;k<12+q*7&&charge>.01;k++){
        const f=(k*.618+.87*u)%1,sp=orbit(foot,2.4*k+u*2.36,(1-f)*2.74,.32+f*1.31);
        glow(sp,.126,k%3?c:amber,charge*sin(f*3.14),true);
        beam(sp,blend(sp,hand,.15),.047,c,.93*charge*f)
      }
      if(i===0){
         // Three ranks of swords unfold in a fan, then converge in staggered salvos.
         const n=24+q*6;
         rune(band(),add(foot,Z,.14),X,Y,4.46*power,u*.64,Mint,charge);
         for(let j=0;j<6+q*2;j++){
           const a=u*.72+tau*j/(6+q*2);
           instance('tablet',compose(at(orbit(foot,a,4.07,1.76+.49*sin(j+u*3))),RZ(a-1.57),sc(.76)),amber,charge,2)
         }
         for(let j=0;j<n;j++){
            const f=j/(n-1),a0=-1.54+3.08*f,w=u-.22*f-(j%3)*.213;
            const k=smooth(.55,1.36,w),aim=orbit(p,j*2.4,.69+.42*(j%4),.38);
            let base=add(b,side,5.4*sin(a0)*smooth(-.3,.52,w));
            base=add(base,[-side[1],side[0],0],3.35+(j%3)*.45);
            base=add(base,Z,1.24+(1.68+.94*(j%3))*cos(a0));
            const arc=tau*j/n+2.41*u+angle;
            base=blend(orbit(b,arc,3.53,1.28+.77*cos(arc*3)),base,smooth(.07,.64,w));
            const pt=blend(base,aim,k),dir=unit(blend(add(mul(Z,1.25),side,sin(a0)*.88),unit(add(aim,base,-1)),smooth(.08,.68,w)));
            const g=power*curve(-.16,.21,1.25,1.4,w);
            if(g>.03){
              SpellLight.volley(pt,base,dir,k,j,u,g);
              instance('spirit',compose(direct(pt,dir),sc(g*1.51)),Mint,.42*g,1);
              beam(add(pt,dir,1.74*g),add(pt,dir,-.88-4*k),.152,j%3?Mint:Gold,g);
              glow(pt,.57,c,g*.62);
              const tail=add(pt,dir,-.71-4.3*k);
              beam(pt,tail,.044,W,g*.94);
              glow(add(tail,side,.31*sin(j*4.67+t*7)),.18,amber,g,true)
            }
            if(j%3===1)shock(aim,w-1.28,4.1,Mint)
         }
         shock(p,u-1.73,11,Gold)
      }else if(i===1){
         const top=add(p,Z,11.6+.6*sin(u*3.2));
         rune('sigil',top,X,Y,6.6,-u*1.48,c,power);
         rune('glyph',top,X,Y,6.27,1.6*u,Gold,power*.84);
         const pulse=power*(.57+.12*sin(u*8.9));
         for(let j=0;j<7+q*3;j++){
           const th=j*2.4-u*.24,r=smooth(.02,.48,u)*6;
           const a=orbit(p,th,r*.53,.027),tip=orbit(p,th-.19,r,.078);
           bolt(p,a,c,power*1.19);bolt(a,tip,c,power);
           bolt(a,orbit(p,th+.33,r*.89,.15),W,power*.7);
           if(j%2===0)instance('tablet',compose(at(orbit(p,th,5.56,1.4+sin(u*2+j))),RZ(th-1.57)),amber,power,2)
         }
         for(let j=0;j<7;j++){
            const th=tau*j/7+u*.43,head=orbit(top,th,5.8),foot=orbit(p,th+.61,4.74,0);
            const k=curve(.24+.052*j,.74,.91*len,len,u)*(.76+.16*cos(j+u*8.9));
            bolt(head,foot,j%2?Ice:c,k*1.32);glow(head,1.84,c,k*.9);glow(foot,1.97,c,k);
            bolt(foot,add(p,Z,.5),c,k);
            const fork=blend(head,foot,.38+.13*sin(j+u*4));
            for(let l=0;l<=q;l++)bolt(fork,orbit(foot,th+l*1.62,2.45+l,.22),c,1.09*k);
            beam(head,foot,.123,c,k*.7)
            shock(foot,u-.69-j*.21,3.88,c)
         }
         if(u>.54){
           const base=add(p,Z,1.35);
           for(let k=0;k<4;k++)bolt(orbit(top,tau*k/4,.37),base,k?c:W,pulse*1.67);
           beam(top,base,.42,W,pulse*.53);beam(top,base,2.26,c,pulse*.19);glow(top,5.37,c,pulse*.78);glow(base,5.5,c,pulse*.46);shock(p,u-1.75,12.7,Ice)
         }
      }else if(i===2){
         for(let j=0;j<10+q*3;j++){
            const w=u-.15*j,r=smooth(.0,1.17,w);
            const end=orbit(p,j*2.4,1+j%6),start=add(add(end,side,9),Z,17+3*cos(j));
            const pos=blend(start,end,r),g=power*curve(.03,.24,1.04,1.2,w);
            const axis=unit(add(start,end,-1)),tip=add(pos,axis,6.88);
            SpellLight.meteor(pos,tip,axis,end,w,j,power,g);
            if(g>.001){
              instance('crag',compose(at(pos),RX(w*5+j),RZ(w*3),sc(.79*g)),[.69,.173,.05],g,3);
              for(let k=0;k<3+q;k++){
                const f=(j*.272+k*.52+t*1.53)%1,v=orbit(add(pos,axis,f*6),j+k*2.4,.71*f);
                beam(v,add(v,axis,.97),.069,amber,(1-f)*g);
                glow(v,.234,goldleaf,g*(1-f),true)
              }
              instance('glow',[mul(side,1.3),mul(Z,1.72),Y,tip],[.34,.287,.254],g*.32,3);
              beam(pos,tip,1.71,c,g*.43);beam(pos,tip,.41,Gold,g*.91);
              glow(pos,2.91,c,g*.78);glow(pos,.92,Gold,.81*g,true);
              for(let j=0;j<5;j++)glow(orbit(pos,tau*j/5+t*5,.57),.58,c,g,true)
            }
            if(w>1.08&&w<2.6){
               debris(end,w-1.08,q,4+q*2,instance,glow,true);
               shock(end,w-1.08,4.61,Gold);const v=(w-1.08)/1.52;
               for(let k=0;k<5;k++)glow(orbit(end,2.4*k,.784,v*(2.41+sin(k))),2.17*(1-v),c,power*(1-v))
            }
         }
      }else if(i===3){
         rune('snowseal',add(p,Z,.09),X,Y,size,-.15*u,Ice,power*.79);
         for(let j=0;j<6;j++){
           const th=j*tau/6-.15*u,o=orbit(p,th,5.18,.08);
           rune('snowseal',o,X,Y,1.47*power,.51*u,Ice,power);
           instance('glow',[mul(side,3.8),mul(Z,1.45),Y,add(o,Z,.41+.26*sin(u*2+j))],[.74,.92,1],.46*power,3);
           const g=curve(.4,.91,2.64,len,u);
           if(g>.005)instance('frost',compose(at(o),RZ(th),RY(.29),sc(1.27*g,1.27*g,4.76*g)),c,g,3)
         }
         for(let j=0;j<14+q*5;j++){
            const phase=j*2.4,r=1.12+5.63*(j%7)/6,base=orbit(p,phase,r);
            const g=curve(.26+.12*r,.82+.12*r,2.66,len,u),z=(9.7-r)*g;
            if(z<.02)continue;
            const dir=[cos(phase)*r*.089,sin(phase)*r*.089,1];
            instance('frost',compose(direct(base,dir),sc(.92*g,.92*g,z)),c,g,3);
            beam(base,add(base,unit(dir),z),.056,Ice,g*.48);
            glow(add(base,unit(dir),z),.92,c,g*.54);
            if(j%4===0)bolt(base,orbit(p,phase+.39,r*.59),Ice,power*.98)
         }
         shock(p,u-.9,11,W);
         for(let j=0;j<20+13*q;j++)glow(orbit(p,j*2.4-u,3+4*sin(7*j),11*(1-(j*.618+u*.3)%1)),.19,W,power,true)
      }else if(i===4){
         const top=add(p,Z,1.08);
         for(let layer=0;layer<3;layer++){
           const n=7+q+layer,open=smooth(.12*layer,.86+.18*layer,u);
           for(let j=0;j<n;j++){
             const a=j*tau/n+layer*.33+u*(layer===1?-.24:.17),r=.31+.31*layer;
             const m=compose(at(orbit(p,a,r,.38-.171*layer)),RZ(a-1.57),RX(.08-open*(.22+layer*.27)),sc((1.68+.21*layer)*power));
             instance('petal',m,amber,power*(.94-.033*layer),3);
             const tip=place(m,0,.61,1);
             glow(tip,.33,goldleaf,.56*power,true);
             if(j%2)beam(tip,add(tip,Z,1.47+.86*cos(j+u*1.64)),.043,amber,.64*power)
           }
         }
         rune(band(),add(p,Z,2.58),X,Y,1.49*power,-u*.44,goldleaf,power);
         for(let j=0;j<13+q*5;j++){
           const v=(u*.41+.618*j)%1,th=j*2.4+u*.88;
           instance('bud',compose(at(orbit(p,th,1.64+.67*sin(v*3.14),3.12*v)),RZ(th),RY(v*4),sc(.27)),goldleaf,power*sin(v*3.14),3)
         }
         for(let j=0;j<9;j++){
            const a=tau*j/9+t*.762;
            const o=orbit(top,a,1.88,.114*sin(a*3.1+u*2));
            rune('lotus',o,[sin(a),-cos(a),0],Z,.54*power,u*.36,c,.44*power);
            beam(o,orbit(top,a+tau/9,1.88),.054,c,power*.74);
            glow(o,.76,c,power*.35);
            const q=orbit(top,a,1.41,1.24);
            beam(o,q,.041,Gold,power*.61);beam(q,add(top,Z,1.86),.043,Gold,power*.56)
         }
         rune('ring',add(p,Z,2.54),X,Y,1.46*power,-u,c,power);
         shock(p,u-.28,5,Gold)
      }else{
         for(let j=0;j<17+13*q;j++){
            const v=(j*.618+u*.418)%1,th=j*2.41+u*1.36+v*1.33;
            const o=orbit(p,th,3.51-2.71*v,4.27*v);
            instance('bud',compose(at(o),RZ(th+u),RX(.94+sin(j*7+u*3)),sc(.34+.29*sin(v*3.14))),j%4?[.36,.88,.23]:goldleaf,power*sin(v*3.14),3);
            if(j%6===0)rune('lotus',o,side,Z,.35,v,amber,power*sin(v*3.14))
         }
         for(let j=0;j<3;j++){
            const a=tau*j/3+t*.63;
            instance('silkwind',compose(at(p),RZ(a),sc(3.61,3.61,3.34)),c,power*.43,2);let last=orbit(p,a,3.45);
            for(let l=1;l<14;l++){
               const k=l/14,q=orbit(p,a+k*3,3.45-2.88*k,3.9*k+.13*sin(4*t+l));
               beam(last,q,.083,c,power*.37);glow(q,.203,l%3?c:Gold,power*.58,true);last=q
            }
         }
         for(let j=0;j<25+15*q;j++){
            const f=(j*.618+.59*t)%1,v=orbit(p,j*2.42+f,3.91*(1-f),5.13*f);
            glow(v,.21*(1+sin(2*j)*.42),j%2?c:Gold,power*sin(f*Math.PI),true)
         }
         rune('lotus',add(p,Z,3.61),X,Y,2.03*power,-t,c,power*.94);glow(mid,2.81,c,.19*power);
         shock(p,u-1.06,6,c)
      }
   }
 }
 return {arts,transient,burst,retire,batch,wing,crescent,heaven,shaders}
})();
