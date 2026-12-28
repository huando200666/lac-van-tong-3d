'use strict';
// Hải trình. X east, Y north, Z up. Navigation and trail history use the continuous world frame.
const Voyage=(()=>{
// All rigid parts share the existing instanced vertex/index buffers. Produce a coarser
// silhouette for long shots; no model or texture requests during the crossing.
function geometry(bytes,shapes){
 const start=new Uint32Array(bytes,0,1)[0], base=start/40, offset=(bytes.byteLength-start-4)/4;
 const V=[],F=[];
 const navy=[.026,.087,.147],pine=[.033,.28,.288],wood=[.37,.084,.055],gold=[.98,.61,.209,1],
 brass=[.64,.315,.086,1],ivory=[1,.872,.586],silk=[.84,.123,.046,3],sun=[1,.663,.146,2],
 light=[.141,.952,1,2],deep=[.032,.053,.144],sea=[.038,.399,.419],pearl=[.649,.941,.855,1];
 let far=false;
 const diff=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 function grid(u,v,point,mat){
    const start=base+V.length/10, pts=[];
    for(let i=0;i<=u;i++)for(let j=0;j<=v;j++)pts.push(point(i/u,j/v));
    for(let i=0;i<=u;i++)for(let j=0;j<=v;j++){
       const k=i*(v+1)+j,b=start+k,p=pts[k];
       let m=typeof mat==='function'?mat(i/u,j/v,p):mat;
       const a=diff(pts[i===u?k:k+v+1],pts[i?k-v-1:k]),d=diff(pts[j===v?k:k+1],pts[j?k-1:k]);
       const n=unit(cross(a,d));
       V.push(...p,...n,m[0],m[1],m[2],m[3]||0);
       if(i&&j)F.push(b-v-2,b-v-1,b,b-v-2,b,b-1)
    }
 }
 function orb(p,r,c,n=10,m=7){
    grid(far?6:n,far?4:m,(i,j)=>{
       const u=i*tau,v=(j-.5)*3.1415;
       return [p[0]+r[0]*cos(u)*cos(v),p[1]+r[1]*sin(u)*cos(v),p[2]+r[2]*sin(v)]
    },c)
 }
 function rod(a,b,r,c,s=r,n=6){
    const dir=unit(diff(b,a)),left=unit(cross(dir,abs(dir[2])>.9?X:Z)),up=cross(left,dir);
    grid(1,far?4:n,(i,j)=>{
       const rad=i?s:r;
       return add(add(i?b:a,left,cos(j*tau)*rad),up,sin(j*tau)*rad)
    },c)
 }
 function pipe(path,r,c,n=6){
    for(let j=1;j<path.length;j++)rod(path[j-1],path[j],r[j-1],c,r[j],n)
 }
 function box(x,y,z,w,d,h,c){
    for(let s of [-.5,.5]){
       grid(1,1,(i,j)=>[x+s*w,y+(i-.5)*d,z+(j-.5)*h],c);
       grid(1,1,(i,j)=>[x+(i-.5)*w,y+s*d,z+(j-.5)*h],c);
       grid(1,1,(i,j)=>[x+(i-.5)*w,y+(j-.5)*d,z+s*h],c)
    }
 }
 function palace(y,z,w,d){
    box(0,y,z+2,w,d,4,wood);
    box(0,y,z+.26,w+.83,d+.83,.54,gold);
    for(let s of [-1,1]){
       box(s*.502*w,y,z+2.2,.12,d*.92,2.1,sun);
       box(0,y+s*.503*d,z+2.2,w*.91,.13,2.1,sun);
       if(!far){
          for(let i=-5;i<=5;i++)box(s*.514*w,y+i*d/11,z+2,.44,.38,4,navy);
          for(let i=-4;i<=4;i++)box(i*w/9,y+s*.51*d,z+2,.39,.45,4,navy)
       }
    }
    function edge(i,j){
       const x=2*i-1,b=2*j-1;
       return [x*(w*.5+2.8),y+b*(d*.5+2.8),z+4.1+3.7*(1-max(abs(x),abs(b)))**1.67+1.92*(x*b)**4]
    }
    grid(far?4:12,far?4:12,edge,pine);
    for(let s of [0,1]){
       const n=far?2:8;
       for(let k=0;k<n;k++)for(let rev of [0,1]){
          const tip=i=>rev?edge(i,s):edge(s,i);
          rod(tip(k/n),tip((k+1)/n),.29,gold, .29,4)
       }
       for(let b of [0,1]){
          const p=edge(s,b);
          rod(p,add(p,[2*s-1,2*b-1,1.45],1),.39,gold,0);
          if(!far)orb(add(p,Z,-1.34),[.59,.59,.99],sun,6,4)
       }
    }
 }
 function ship(){
    // Raised prow and stern, layered lacquer hull with a gilt waterline.
    const H=(i,k,s)=>{
       const y=2*i-1,b=1-y*y;
       return [s*(.94+12.2*b**.57)*(1-.71*k*k),51*y-2*k*y,6.7*y**4+1.8*y-12*k*(.62+.38*b)]
    };
    const n=far?10:24;
    grid(n,1,(i,j)=>H(i,0,j*2-1),[.61,.252,.112]);
    for(let s of [-1,1]){
       grid(n,6,(i,j)=>H(i,j,s),(i,j)=>j<.34?wood:navy);
       for(let k of (far?[0,.47]:[0,.095,.37,.456,.78,1])){
          for(let j=0;j<n;j++)rod(H(j/n,k,s),H((j+1)/n,k,s),k===0?.48:.21,k===.456?light:gold,undefined,4)
       }
       if(!far)for(let j=2;j<n-1;j++){
          const p=H(j/n,0,s);
          rod(H(j/n,.73,s),add(p,Z,1.7),.178,brass);
          rod(add(p,Z,1.57),add(H((j+1)/n,0,s),Z,1.57),.115,gold);
          if(j%2===0)orb(add(H(j/n,.25,s),X,s*.25),[.61,.72,.84],sun,7,4)
       }
       // Outrigger vanes and thrusters.
       for(let k=0;k<3;k++){
          const wing=(a,b)=>[s*(10+a*(17-3*k)),18-k*11-23*a+b*(10-9*a),-3+10*a*a+2.2*b*(1-a)];
          grid(5,2,wing,k===1?gold:pine);
          for(let j=0;j<5;j++)rod(wing(j/5,1),wing((j+1)/5,1),.39,k===1?gold:light,.19,4)
       }
       rod([s*6,-22,-7],[s*8,-42,-4],2.35,brass,1.52,9);
       orb([s*8,-42,-4],[1.59,2.44,1.59],light);
       // Angled battens hold a billowing silk sail. Edge, ribs and sun crest follow the same curve.
       for(const [y,z,w,h] of [[3,5,20,43],[28,6,12,29],[-26,15,12,20]]){
          const g=[...gold.slice(0,3),5],rib=[...brass.slice(0,3),5],cream=[...ivory,4],shine=[...sun.slice(0,3),6];
          const sheet=(i,j,d=0)=>[s*(.61+i*w*(1-.34*j**3)),y+5.23*sin(i*3.14159)+2.05*sin(j*3.14159)-.19*w*i+d,z+h*j+i*(2.8-8*j)+2.9*i*i*j];
          grid(far?5:16,far?5:16,sheet,silk);
          const edge=far?4:8;
          for(let j=0;j<=edge;j++){
             for(let i=0;i<edge;i++)
                rod(sheet(i/edge,j/edge),sheet((i+1)/edge,j/edge),j===edge||!j?.28:.136,j===edge||!j?g:rib,undefined,4);
             if(j<edge)rod(sheet(1,j/edge),sheet(1,(j+1)/edge),.22,g)
          }
          if(!far){
             for(let side of [-.23,.23]){
                grid(24,2,(a,b)=>sheet(.43+(.24+.041*b)*sin(a*tau),.54+(.123+.022*b)*cos(a*tau),side),cream);
                grid(12,3,(a,b)=>sheet(.43+.149*b*sin(a*tau),.54+.076*b*cos(a*tau),side),shine);
                for(let k=0;k<3;k++)grid(15,1,(a,b)=>sheet(a,.14+.038*k+.021*sin(a*12+2*k)+.009*b,side),cream)
             }
             rod([s*10,y-11,1],[0,y,z+h+1],.1,brass);
             rod([0,y,z+h+1],[s*10,y+10,1],.1,brass)
          }
          if(s===1){
             rod([0,y,0],[0,y,z+h+3.6],.81,wood,.35,9);
             orb([0,y,z+h+3.6],[.82,.82,1.33],sun)
          }
       }
       // Dragon figurehead and a pair of antlers.
       pipe([[s*2,45,5],[s*1.8,52,14],[s*1,58,15]],[2.6,2.25,1.1],gold,8);
       pipe([[s*1.8,52,14],[s*4,48,18],[s*6,44,21]],[.94,.55,0],gold);
       orb([s*2.98,54.2,15.3],[.77,.84,.86],light)
    }
    grid(n,1,(i,j)=>[...H(i,1,2*j-1)],navy);
    palace(-26,1.45,16,19);palace(-26,8.6,10,11);
    palace(17,0,13,11);
    rod([0,-41,-6],[0,-53,-1],2.71,navy,1.22,9)
 }
 function serpent(){
    // The neck pierces the surface twice. A ribbon of gilded spines runs along the vertebrae.
    const center=t=>[8*sin(8*t),-34+116*t,33*cos(13*t)-8+6*(1-t)];
    const ring=(i,j,ex=0)=>{
       const a=j*tau,b=unit(diff(center(i+.001),center(i-.001))),h=unit(cross(X,b)),r=(7.2-5.8*i)+ex;
       return add(add(center(i),X,r*cos(a)),h,r*sin(a))
    };
    const n=far?38:90;
    grid(n,far?12:24,ring,(a,b)=>b<.5?sea:pearl);
    for(let s of [-1,1]){
       for(let j=0;j<n;j+=2){
          const k=s>0?.122:.378;
          rod(ring(j/n,k,.05),ring((j+2)/n,k,.05),.24,light,.15,4)
       }
    }
    for(let i=1;i<36;i++){
       const a=i/37,b=1-a;
       const root=ring(a,.25,-1),tip=add(ring(a,.25,7*b),Y,3.5*b);
       rod(root,tip,1.54*b,gold,.046);
       grid(1,1,(u,v)=>blend(u?ring(a+.035,.25,-.6):root,tip,v),pine)
    }
    const face=add(center(0),Y,-3);
    orb(face,[8.6,9.77,7.6],pine,21,13);
    orb([0,-44,32],[6.8,9.7,4.54],sea,16);
    orb([0,-44,27.5],[6.74,7.71,3.13],[.094,.037,.065]);
    orb([0,-44,24.7],[6.77,8.15,2.15],pearl,16);
    for(let s of [-1,1]){
       const x=s*6.64;
       orb([x,-41.8,34.3],[1.77,2.18,1.72],deep);
       orb([x,-43.1,34.3],[1.34,1.36,1.24],sun);
       orb([x,-44.24,34.3],[.34,.47,.85],deep);
       orb([s*7.91,-43.48,34.28],[.32,.39,.88],navy);
       orb([s*7.44,-44.16,34.73],[.23,.23,.23],light);
       pipe([[x*.62,-45,35],[x*1.17,-42,36.4],[x*1.91,-36,39.2]],[1.18,1.47,.03],gold,8);
       pipe([[x*.52,-36,37],[x,-33,42],[x*1.11,-27,47],[x*1.67,-26,50]],[2.23,1.24,.66,.01],gold,9);
       rod([x,-33,42],[x*1.37,-33,48],.96,ivory,0);
       for(let i=0;i<4;i++){
          let k=37-i*2;
          rod([s*6,-34,k],[s*(14-i),-24+i,k-3],2.5,sea,.08);
          rod([s*6,-36,k+.8],[s*(14-i),-24+i,k-3],.66,light,.04)
       }
       for(let i=0;i<7;i++){
          const a=i*.235,q=[s*6.43*cos(a),-44-8.47*sin(a),29.74];
          rod(q,add(q,Z,i===4?-5.4:-2.68),.82,ivory,.05);
          rod(add(q,Z,-4.54),add(q,Z,-3),.69,pearl,.01)
       }
       orb([s*3,-51.6,33.2],[1.22,1.53,.88],navy);
       pipe([[s*5,-48,32],[s*12,-51,29],[s*21,-49,26],[s*23,-42,20],[s*21,-35,18]],[.78,.51,.39,.24,.04],gold);
    }
 }
 function kraken(){
    const plum=[.255,.056,.293],red=[.645,.089,.255],flame=[1,.202,.063,2],rose=[1,.279,.671,2];
    orb([0,3,6],[14,14,20],plum,22,18);
    orb([0,0,19],[10,9,11],red,18,12);
    for(let i=0;i<9;i++){
       const a=tau*i/9;
       rod([9*cos(a),3+9*sin(a),18],[16*cos(a),3+16*sin(a),33+6*(i%2)],2.91,brass,.02,8)
    }
    for(let s of [-1,1]){
       for(let k=0;k<3;k++){
          const p=[s*(4.5+k*3.04),-10+1.79*k,10.9-k*1.64];
          const u=2.6-.69*k;
          orb(p,[u*1.42,2.1,u*1.21],deep);
          orb(add(p,Y,-1.4),[u,1.79,u*.83],flame);
          if(!far)orb(add(p,Y,-3.07),[u*.27,.33,u*.72],deep)
       }
       pipe([[s*1.2,-10,14],[s*6,-10,17],[s*13,-7,16]],[1.33,1.59,.12],gold)
    }
    for(let k=0;k<9;k++){
       const a=tau*(k+.33)/9,H=27+17*cos(2*a)+k%3*4,r=[cos(a),sin(a),0],l=[-r[1],r[0],0];
       const limb=t=>sum(mul(r,8+36*sin(t*2.15)+6*sin(8*t)),mul(l,6*sin(t*6+k)),mul(Z,1.1-8*sin(t*4.5)+H*t**2));
       function skin(i,j){
          let d=unit(diff(limb(i+.001),limb(i-.001))),u=unit(cross(l,d)),b=cross(d,u);
          const radius=5.84*(1-i)**.76+.09;
          return add(add(limb(i),u,radius*cos(j*tau)),b,radius*sin(j*tau))
       }
       grid(far?14:28,far?6:12,skin,(_,v)=>v>.41&&v<.59?red:plum);
       for(let j=3;j<=13;j++){
          let t=j/14;
          if(!far||j%2===0){
             const p=skin(t,.5),d=2.1*(1-t)+.26;
             orb(p,[d,d,d],rose,6,3);
             if(!far)orb(add(p,r,-d*.57),[.69*d,.69*d,.69*d],deep,6,3)
          }
          if(!far&&j%2===0)rod(skin(t,0),add(skin(t,0),r,5.82*(1-t)),1.33,ivory,.01)
       }
    }
 }
 function ray(){
    const sapphire=[.028,.167,.391],blue=[.125,.444,.731],mint=[.236,1,.935,2];
    orb([0,0,1],[14,24,7.94],sapphire,22,13);
    orb([0,-3,-2.53],[11.27,19,5.86],pearl);
    for(let s of [-1,1]){
       function fin(i,j){
          return [s*(6+53*i),-19+39*i+37*j*(1-i)**1.25,3+15*i**2+6*sin(j*3.1415)*(1-i)-5*i*j]
       }
       grid(far?8:18,far?6:12,fin,(i,j)=>j<.144||j>.76?sapphire:blue);
       for(let k=0;k<=8;k++){
          const u=k/9,v=(k+1)/9;
          rod(fin(u,0),fin(v,0),1.88*(1-u),gold,1.88*(1-v)+.1);
          for(let j of [.18,.74])rod(fin(u,j),fin(v,j),.38,mint,.27);
          if(k&&k<8){
             let r=.42+sin(u*3)*.73;
             orb(fin(u,.42),[r,.92*r,.7*r],sun,7,4)
          }
       }
       pipe([[s*6,-12,1],[s*14,-24,3],[s*12,-33,9],[s*8,-37,12]],[4.74,3.29,1.68,.07],blue,9);
       orb([s*8.61,-15,4],[2.72,3.1,2.33],deep);
       orb([s*8.85,-17,4],[1.74,2.16,1.54],sun);
       for(let j=0;j<6;j++)rod([s*6,7-4*j,5],[s*10,12-4*j,14-1.11*j],2.02,light,0)
    }
    for(let j=0;j<12;j++){
       const p=t=>[6*sin(t*.47),14+4*t,3+6*sin(t*.41)];
       rod(p(j),p(j+1),2.99-.24*j,j%2?blue:mint,2.99-.24*(j+1))
    }
 }
 for(const [key,make] of Object.entries({barge:ship,jiao:serpent,zhang:kraken,kun:ray})){
    for(far of [false,true]){
       const a=F.length;
       make();shapes[key+(far?'Far':'')]=[offset+a,F.length-a]
    }
 }
 const len=start+V.length*4,dest=new ArrayBuffer(bytes.byteLength+4*(V.length+F.length));
 new Uint32Array(dest,0,1)[0]=len;
 new Uint8Array(dest,4,start).set(new Uint8Array(bytes,4,start));
 new Float32Array(dest,4+start,V.length).set(V);
 new Uint8Array(dest,4+len,offset*4).set(new Uint8Array(bytes,4+start));
 new Uint32Array(dest,bytes.byteLength+V.length*4,F.length).set(F);
 return dest
}

// Vertex animation stays on the GPU, including the distant meshes.
function shaders(v,f){
 const vertex=v.replace(' modelPt=v;',`
 if(style==14&&C.a>2.9){
    float billow=smoothstep(.4,8.,abs(v.x));
    v.y+=billow*(.73*sin(2.05*f+.16*v.z+.085*abs(v.x))+.28*cos(.54*v.z+f*3.1));
 }
 if(style==15){
    float u=f*1.22-v.y*.086+tint.w;
    v.z+=2.9*sin(u)+1.4*sin(.37*u);
    v.x+=4.2*cos(.77*u);
    v.z+=smoothstep(10.,21.,abs(v.x))*1.9*sin(2.8*f+v.x*.23);
 }
 if(style==16){
    float a=atan(v.y,v.x),r=length(v.xy),s=smoothstep(15.,38.,r),phase=f*1.34+tint.w+3.*a-.073*v.z;
    float curve=s*smoothstep(-6.,26.,v.z);
    v.xy+=curve*(vec2(-sin(a),cos(a))*sin(phase)*5.65+vec2(cos(a),sin(a))*cos(phase)*3.35);
    v.z+=s*(sin(phase)*4.55+curve*3.66*cos(.76*f+2.*a))+.78*sin(f*1.81);
 }
 if(style==17){
    float k=smoothstep(8.,62.,abs(v.x));
    v.z+=k*17.82*sin(f*1.32-abs(v.x)*.054+tint.w);
    v.x+=smoothstep(18.,62.,v.y)*8.*sin(.138*v.y-f*1.87+tint.w);
 }
 modelPt=v;`);
 const pixel=f.replace('smoothstep(140.,550.,d)*.97','smoothstep(140.,550.,d)').replace(' if(style==13){frag=',`
 if(style>=14){
    float d=length(eye-pt),a=pigment.a;
    if(a>3.9)a-=4.;
    float gilt=1.-smoothstep(.1,.4,abs(a-1.)),lit=1.-smoothstep(.15,.42,abs(a-2.));
    vec3 dye=(a>2.9&&a<3.1)?tone.rgb:col;
    float sun=.57+.27*n.z+.43*max(0.,t);
    vec3 c=dye*sun*mix(vec3(1.,1.01,1.04),vec3(.33,.51,.78),motion.w);
    if(style==14){
       if(a>2.9)c+=dye*(.17+.08*sin(modelPt.z*6.));
       c+=(.09+.42*gilt)*gloss*vec3(1.,.92,.68)+vec3(.059,.116,.178)*rim;
       c*=.88+.17*smoothstep(-12.,2.,modelPt.z);
    }else{
       vec2 uv=modelPt.yz*.64+vec2(.83,-.61)*modelPt.x;
       uv.x+=.5*floor(uv.y);
       float fleck=1.-smoothstep(.23,.48,length(fract(uv)-.5));
       c*=.92+.14*fleck;
       c+=gloss*.52*vec3(.76,.94,1.)+vec3(.106,.267,.341)*rim*(.6+fleck);
       c+=vec3(.115,.496,.58)*(1.-smoothstep(0.,1.35,abs(pt.z-.17)));
    }
    c=mix(c,col*(1.19+.18*sin(motion.x*3.+.27*modelPt.y)),lit);
    float haze=smoothstep(95.,style==14?685.:488.,d);
    frag=vec4(mix(c,brume(),haze*.98),1.);return;
 }
 if(style==13){frag=`);
 return [vertex,pixel]
}
// A continuous racetrack. Both turns have the same tangent and speed as the adjoining straight.
const fleet=10,radius=108,home=5,port=4860,span=port-home,bend=Math.PI*radius,loop=2*(span+bend);
const colors=[[.945,.164,.059],[.032,.484,.53],[.336,.183,.617],[.957,.497,.06]];
const fleetNames=['Xích Vân','Bích Tiêu','Tử Hà','Kim Ô'];
function vessel(i,t){
 const u=(t*34+i*loop/fleet+174)%loop;
 let x,y,a,bank=0;
 if(u<span){x=radius;y=home+u;a=0}
 else if(u<span+bend){a=(u-span)/radius;x=radius*cos(a);y=port+radius*sin(a);bank=sin(a)}
 else if(u<2*span+bend){x=-radius;y=port-(u-span-bend);a=Math.PI}
 else{a=Math.PI+(u-2*span-bend)/radius;x=radius*cos(a);y=home+radius*sin(a);bank=-sin(a)}
 const f=t*.23+i*2.127;
 return [x,y,111+(i%3)*8+4.21*sin(f)+31*(1-smooth(0,255,y))+17*smooth(4440,4860,y),a,.025*sin(f*1.8)+.126*bank]
}
const beasts=[
 ['jiao',74,-845,1.21,-.29],['zhang',-64,-568,.86,.29],['kun',48,-312,1.27,-.12],
 ['zhang',-385,-500,1.21,.71],['jiao',401,-442,1,.89],['kun',-390,181,1.21,1.9],
 ['jiao',605,194,1.17,-.51],['zhang',-314,-735,1.22,1.44],['kun',-221,-313,.95,.52]
];
const titles={jiao:'Bích Hải Giao Long',zhang:'Tử Ma Chương',kun:'Lôi Dực Côn'};
function monster(i,t){
 const [name,x,y,s,a]=beasts[i],q=t*.38+i*3.5;
 if(name==='kun')return [x+36*cos(q*.47),y+32*sin(q*.47),8.9+10.6*sin(q),q*.47+Math.PI,.2*cos(q)];
 if(name==='zhang')return [x+2*sin(q),y+2*cos(q),.19+1.67*sin(q*1.65),a+.66*sin(q*.46),0];
 return [x+9*cos(q),y+7*sin(q),1.65+4.1*sin(q*1.15),a+.33*cos(q*.82),.074*sin(q)]
}
function paintTraffic(g,x,y,scale,range,t){
 for(let i=0;i<fleet;i++){
    const [a,b,z,rot]=vessel(i,t);
    if(hypot(a-x,b-y)>range*.94)continue;
    g.save();g.translate(a,-b);g.scale(1/scale,1/scale);g.rotate(-rot);
    g.lineWidth=1.14;g.strokeStyle='#152431';g.fillStyle='#c6ecff';
    g.beginPath();g.moveTo(0,-6);g.lineTo(3.6,1);g.lineTo(2.6,4.3);g.lineTo(-2.6,4.3);g.lineTo(-3.6,1);g.closePath();g.fill();g.stroke();
    g.fillStyle='#316987';g.fillRect(-1.55,-.9,3.1,3.1);
    g.restore()
 }
 if(y<3500)return;
 for(let i=0;i<beasts.length;i++){
    const [a,b]=monster(i,t);
    if(hypot(a-x,b+oceanSpan-y)>range*.94)continue;
    g.save();g.translate(a,-b-oceanSpan);g.scale(1/scale,1/scale);
    g.fillStyle='#bb3745';g.strokeStyle='#ffd6a2';g.lineWidth=1.1;g.beginPath();
    g.moveTo(-5,-4.7);g.lineTo(0,-2.6);g.lineTo(5,-4.7);g.lineTo(3,2);g.lineTo(0,4.5);g.lineTo(-3,2);g.closePath();g.fill();g.stroke();
    g.fillStyle='#fff4bf';g.fillRect(-2.5,-.9,1.8,1.6);g.fillRect(.7,-.9,1.8,1.6);g.restore()
 }
}
let lastSeen='',lastSeenAt=-50;
function sceneObjects(t,h,eye,instance,glow,rune,beam){
 const shift=offshore?oceanSpan:0,lat=eye[1]+shift,limit=[192,276,385][quality];
 const dist=p=>hypot(eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]);
 let seen='',nearest=154;
 function tag(d,name){
    if(d>=nearest||!h||h.watch||h.inspect||h.cast>=0)return;
    nearest=d;seen=name
 }
 for(let i=0;i<fleet;i++){
    const [x,y,z,a,roll]=vessel(i,t);
    if(abs(lat-y)>695)continue;
    const p=[x,y-shift,z],d=dist(p);
    if(d>688||!visible([x,p[1],z+18,69,69,55],0,false))continue;
    const k=1-smooth(415,672,d);
    const M=compose(at(p),RZ(a),RY(roll),RX(.021*cos(t*.58+i)));
    instance(d<limit?'barge':'bargeFar',M,colors[i%4],i,14);
    tag(d,'Phi thuyền · '+fleetNames[i%4]);
    if(d>510)continue;
    const aura=i%2?Mint:Ice;
    for(let s of [-1,1]){
       const q=place(M,s*8,-42,-4);
       glow(q,7.2,aura,.78*k);
       const tail=place(M,s*8.6,-87,-3.35+1.2*cos(t*2.47));
       beam(q,tail,2.15,aura,.52*k);
       beam(q,tail,.46,W,.84*k);
       if(d<limit)for(let j=0;j<7;j++){
          const f=(t*.74+j/7)%1;
          glow(add(blend(q,tail,f),X,1.3*sin(22*f)),.95,aura,(1-f)*.88,true)
       }
    }
    glow(place(M,0,52,16),6.6,Gold,k*.6);
    if(d<limit){
       rune('gua',place(M,0,1,-13.7),M[0],M[1],15.88,t*.26,Gold,.55);
       glow(place(M,0,1,-13),20,aura,.28)
    }
 }
 if(offshore&&lat>3600&&eye[2]<340)for(let i=0;i<beasts.length;i++){
    const [name,,,s]=beasts[i], [x,y,z,a,b]=monster(i,t),pt=[x,y,z],d=dist(pt);
    if(d>509||!visible([x,y,24,93*s,93*s,62*s],0,false))continue;
    tag(d,titles[name]+' · Hải thú');
    const m=compose(at(pt),RZ(a),RX(b),sc(s)),c=name==='zhang'?[1,.214,.462]:Mint;
    instance(name+(d<limit?'':'Far'),m,W,i,({jiao:15,zhang:16,kun:17})[name]);
    if(d>412)continue;
    const fade=1-smooth(240,412,d);
    const water=(x,y)=>[x,y,.27];
    instance('glow',[mul(X,s*49),mul(Y,s*41),Z,water(x,y)],[.013,.038,.082],.87*fade,3);
    const sprays=name==='jiao'?[-22,8,45]:[0];
    for(const offset of sprays){
       const b=place(m,0,offset,0),r=s*(name==='zhang'?33:name==='kun'?21:11),count=d>limit?8:16+quality*6;
       const amp=fade*(name==='kun'?1-smooth(6,16,z):1);
       if(amp<.01)continue;
       for(let j=0;j<count;j++){
          const u=t*.19+j*tau/count+offset,v=u+4.73/count,r1=r*(.92+.15*cos(4*u+1.45*t));
          const f=(t*.93+j*.381)%1,rx=r1*(.8+.46*f);
          const p=water(b[0]+r1*cos(u),b[1]+r1*sin(u)),q=water(b[0]+r1*cos(v),b[1]+r1*sin(v));
          beam(p,q,1.34,W,amp*.65);
          if(d<limit){
             const pos=[b[0]+rx*cos(u),b[1]+rx*sin(u),.47+f*(1-f)*(7+6*sin(11*u))];
             glow(pos,(1.86-f)*s,W,amp*(1-f)*.98,true)
          }
       }
    }
    if(name!=='kun')for(let side of [-1,1]){
       let p=name==='zhang'?place(m,side*4.5,-13,11):place(m,side*7,-44.2,34.3);
       if(name==='jiao'){
          const u=t*1.22+44.2*.086+i;
          p=place(m,side*7+4.2*cos(.77*u),-44.2,34.3+2.9*sin(u)+1.4*sin(.37*u))
       }
       glow(p,4.89*s,name==='jiao'?Gold:c,.56*fade)
    }
 }
 if(seen&&h&&h.noticeTime<=0&&lastSeen!==seen&&(t<lastSeenAt||t-lastSeenAt>5)){
    h.notice=seen;h.noticeTime=2.28;lastSeen=seen;lastSeenAt=t
 }else if(!seen&&t-lastSeenAt>8)lastSeen=''
}


// Flight turns into a comet only while the character actually travels at speed.
// Store distance-spaced positions, not a tail attached to the direction the camera faces.
function strength(h){
 return !h||h.watch||h.inspect||h.cast>=0||h.attack>=0||!h.flying?0:h.quang?.amount||0
}
function trailStep(h,before,dt,fast){
 passBy(h,dt);
 if(!h.flying||h.watch||h.inspect||h.cast>=0||h.drop||h.attack>=0||h.channel>clock){h.quang=null;return}
 const p=[h.p[0],latitude(),h.p[2]],speed=hypot(p[0]-before[0],p[1]-before[1],p[2]-before[2])/dt;
 const active=(fast&&speed>25.2)||speed>45;
 if(!active&&!h.quang)return;
 const q=h.quang||(h.quang={amount:0,path:[before],time:0});
 q.time+=dt;
 q.amount+=(+active-q.amount)*(1-exp(-(active?8.9:10)*dt));
 if(q.amount<.006&&!active){h.quang=null;return}
 let top=q.path[0],d=hypot(p[0]-top[0],p[1]-top[1],p[2]-top[2]);
 if(d>45){q.path=[p];return}
 if(d>.7){
    const n=Math.ceil(d/1.86);
    for(let j=1;j<=n;j++)q.path.unshift(blend(top,p,j/n));
    if(q.path.length>68)q.path.length=68
 }
}
// Batched, depth-tested ribbons and billboards. A single dynamic buffer holds every visible trail.
let pr,vao,buffer,buf,count=0;
function setupFX(){
 pr=program(`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec4 rgba;
 uniform vec3 eye,forward,right,up;
 uniform vec2 lens;
 out vec2 v;
 out vec4 color;
 void main(){
    vec3 q=pos-eye;
    float w=dot(q,forward);
    gl_Position=vec4(dot(q,right)*lens.x,dot(q,up)*lens.y,w*1.000133-.16,w);
    v=uv;
    color=vec4(rgba.xyz,rgba.w*smoothstep(.9,3.25,w));
 }`,`#version 300 es
 precision highp float;
 in vec2 v;
 in vec4 color;
 out vec4 frag;
 void main(){
    float r=length(v);
    float mist=pow(max(0.,1.-r),2.35),fire=exp(-r*r*41.),spine=exp(-r*r*710.);
    float a=color.w;
    vec3 c=color.rgb*(.74*mist+.53*fire)+vec3(.94,1.,.87)*spine*.71;
    frag=vec4(c*a,min(.98,(.78*mist+.51*fire)*a));
 }`);
 vao=gl.createVertexArray();buffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 buf=new Float32Array(9*24576);
 gl.bufferData(gl.ARRAY_BUFFER,buf.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,[3,2,4][i],gl.FLOAT,false,36,[0,12,20][i])
 }
 gl.bindVertexArray(null)
}
function vert(p,u,v,c,a){
 buf[count++]=p[0];buf[count++]=p[1];buf[count++]=p[2];
 buf[count++]=u;buf[count++]=v;
 buf[count++]=c[0];buf[count++]=c[1];buf[count++]=c[2];buf[count++]=a
}
function star(p,w,h,c,a){
 if(count+54>buf.length||a<.002)return;
 const l=add(p,right,-w),r=add(p,right,w);
 const A=add(l,up,-h),B=add(r,up,-h),C=add(r,up,h),D=add(l,up,h);
 vert(A,-1,-1,c,a);vert(B,1,-1,c,a);vert(C,1,1,c,a);
 vert(A,-1,-1,c,a);vert(C,1,1,c,a);vert(D,-1,1,c,a)
}
function ribbon(pts,eye,w,color,weight,age){
 if(pts.length<2)return;
 let prev=null,L,R,alpha;
 for(let j=0;j<pts.length;j++){
    const p=pts[j],u=age?age[j]:j/(pts.length-1);
    let tangent=add(pts[max(0,j-1)],pts[min(pts.length-1,j+1)],-1);
    let tangentSide=cross(tangent,add(eye,p,-1));
    let side=hypot(...tangentSide)<.001?(prev||right):unit(tangentSide);
    if(prev&&side[0]*prev[0]+side[1]*prev[1]+side[2]*prev[2]<0)side=mul(side,-1);
    prev=side;
    const width=w*(.97-.71*u),l=add(p,side,-width),r=add(p,side,width);
    const a=weight*(1-u)**1.22;
    if(j&&count+54<=buf.length){
       vert(L,0,-1,color,alpha);vert(R,0,1,color,alpha);vert(l,0,-1,color,a);
       vert(l,0,-1,color,a);vert(R,0,1,color,alpha);vert(r,0,1,color,a)
    }
    L=l;R=r;alpha=a
 }
}
const jade=[.032,1,.756],pale=[.67,1,.945],spark=[1,.635,.137];
function spirit(eye,h,t,shift){
 const k=strength(h);
 if(k<.005)return;
 const start=add(h.p,Z,1.16),pts=[start],age=[0];
 const maxLen=h.wings?59:29;
 let len=0;
 for(const v of h.quang.path){
    const p=[v[0],v[1]-shift,v[2]+1.16],q=pts[pts.length-1];
    const d=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
    if(d<.08)continue;
    len+=d;if(len>maxLen||d>40)break;
    age.push(len/maxLen);pts.push(p)
 }
 const r=(.87+.19*sin(16*t)**2)*(.44+.56*k),dye=h.wings?jade:[.19,.62,1];
 const glow=k**1.22;
 ribbon(pts,eye,1.06,dye,1.14*glow,age);
 ribbon(pts,eye,.185,pale,.61*glow,age);
 for(let j=0;j<4+quality*2;j++){
    const twist=t*(j%2?-2.7:3.11)+j*2.399;
    const ray=pts.map((p,i)=>{
       const a=twist+age[i]*(j%2?17:-23),w=(.12+.26*sin(min(1,age[i]*8)*1.571))*(.79+.39*sin(i*.72+twist));
       return add(add(p,right,w*cos(a)),up,w*sin(a))
    });
    ribbon(ray,eye,j%3?.083:.127,j%3?dye:spark,.88*glow,age)
 }
 star(start,1.84,1.84,dye,1.03*glow);
 star(start,.89*r,.89*r,pale,1.89*glow);
 star(start,1.45*r,.106,pale,.98*glow);
 star(start,.115,.73*r,spark,.84*glow);
 if(pts.length<2)return;
 for(let j=0;j<27+quality*14;j++){
    const f=(h.quang.time*(1.18+j%7*.045)+j*.618)%1,at=f*min(pts.length-1,10);
    const index=Math.floor(at),p=blend(pts[index],pts[index+1],at-index),a=j*17.52+.24*sin(t*4+j);
    const w=(.087+(j%12)*.036)*(1+4*f),k=add(add(p,right,w*cos(a)),up,w*sin(a));
    const v=add(k,add(pts[index+1],pts[index],-1),.32+.22*sin(j*52));
    ribbon([k,v],eye,.033+.025*(j%4),j%2?spark:pale,(1-f)*glow*1.32);
    if(j%4===0)star(k,.069,.069,pale,glow*(1-f))
 }
}
const fellowColors=[[1,.12,.025],[.55,.313,1],[1,.522,.04],[.18,.915,1],[.9,.94,1],[1,.242,.099]];
function travelers(eye,t,shift){
 // Staggered groups of distant cultivators sweep through the strait in either direction.
 const lat=eye[1]+shift;
 if(lat<285||eye[2]>215||abs(eye[0])>380||hero.riders)return;
 for(let g=0;g<4;g++){
    const s=g%2?-1:1;
    const z=(t*94+g*1867+815)%7400-600,travel=s>0?z:4990-z;
    if(abs(travel-lat)>385)continue;
    const group=1+(g%2),f=t*1.03+g*4.59;
    for(let j=0;j<group;j++){
       const dx=(j-(group-1)*.5)*(13+4*sin(f*.83));
       const at=u=>[dx+27*sin(f-u*.9)+7*sin(f*1.76+j*1.679-u),travel+s*(21*cos(3*j+.32*g)-u*94)-shift,108+8.7*cos(j*2.364+u+g)+8*sin(.91*f+j*.617-u*.86)];
       const p=at(0),dist=hypot(...add(p,eye,-1));
       if(dist>364||!visible([...p,33,90,22],0,false))continue;
       const c=fellowColors[(g+j)%6],r=.68+min(1,dist/184)*1.37;
       const energy=(1-smooth(208,356,dist))*smooth(3,24,dist)*smooth(-315,-65,z)*(1-smooth(5330,5650,z));
       if(energy<.01)continue;
       const tail=[],n=quality===0?10:18;
       for(let a=0;a<=n;a++)tail.push(at(a/n*(.69+.21*sin(j*3.3+g))));
       star(p,2.56*r,2.56*r,c,1.39*energy);
       star(p,.72*r,.74*r,pale,1.11*energy);
       ribbon(tail,eye,r*1.7,c,1.39*energy);
       for(let i of [-1,1]){
          let strand=tail.map((b,k)=>add(add(b,right,i*(.23+k/n*1.73)*r),up,.31*r*sin(k*.73+i+t*3)));
          ribbon(strand,eye,r*.154,c,.84*energy)
       }
    }
 }
}
// A small party overtakes the player on the long leg. Once launched it follows its
// own heading even if the player slows down, stops or turns through 180 degrees.
function passBy(h,dt){
 const y=latitude();
 if(h.riders){
    h.riders.age+=dt;
    if(h.riders.age>=11)h.riders=null
 }
 if(h.riders||!h.quang||strength(h)<.94||abs(h.p[0])>60||y<northCape||y>southReef||h.p[2]<66)return;
 const s=cos(h.heading)>0?1:-1;
 if(abs(sin(h.heading))>.42||clock<(h.nextRiders||0))return;
 h.riders={x:h.p[0],y,z:h.p[2],s,age:0,speed:(h.wings?86.42:34)*(1+dao.stage*.048)};
 h.nextRiders=clock+45
}
function procession(eye,shift){
 const group=hero.riders;
 if(!group)return;
 const {x,y,z,s,age,speed}=group;
 const colors=[fellowColors[4],fellowColors[0],fellowColors[2],fellowColors[1]];
 for(let i=0;i<2;i++){
    const side=i%2?1:-1,v=speed+[16,12,14,11][i];
    const mark=u=>{
       const t=age-u;
       return [x+side*(5.7+i*2.4+.74*t+2.3*sin(t*1.18+i*5)),y-shift+s*(-23+v*t-i*1.7),z+6+3.57*cos(i*7.88+t*1.21)+t*1.28]
    };
    const p=mark(0),d=hypot(...add(p,eye,-1));
    if(d>306||!visible([...p,8,96,14],0,false))continue;
    const w=.85+.003*d,alpha=curve(.2,1.48,6.71,10.95,age)*(1-smooth(152,304,d));
    const pts=[],n=12+quality*4;
    for(let k=0;k<=n;k++)pts.push(mark(k*.86/n));
    const color=colors[i];
    ribbon(pts,eye,1.43*w,color,1.17*alpha);
    for(let side of [-1,1]){
       const thread=pts.map((q,k)=>add(add(q,X,side*(.23+.054*k)*w),Z,.36*sin(k*.5+side+2.9*age)));
       ribbon(thread,eye,.127*w,color,.93*alpha)
    }
    star(p,w*2.24,w*2.24,color,1.49*alpha);
    star(p,w*.64,w*.62,pale,1.36*alpha)
 }
}

function lights(eye,fx,aspect,tone){
 count=0;
 const shift=offshore?oceanSpan:0;
 spirit(eye,hero,clock,shift);
 if(hero.cast<0){travelers(eye,clock,shift);procession(eye,shift)}
 if(!count)return;
 gl.useProgram(pr);gl.bindVertexArray(vao);
 for(const [name,v] of Object.entries({eye,forward,right,up}))gl.uniform3fv(loc(pr,name),v);
 gl.uniform2f(loc(pr,'lens'),fx,fx*aspect);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferSubData(gl.ARRAY_BUFFER,0,buf,0,count);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.drawArrays(gl.TRIANGLES,0,count/9);triangles+=count/27;
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
}
return {geometry,shaders,sceneObjects,paintTraffic,setupFX,lights,trailStep,strength,vessel,monster};
})();
