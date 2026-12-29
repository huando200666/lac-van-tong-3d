'use strict';
// Thiên Nam. A site consists of walkable terraces, peaks and an independent aerial route.
const Highlands=(()=>{
 const sites=[
  ['Bách Xảo Viện',-489,-103,79,.31,[.79,.26,.095],'Lò luyện khí · Tây sơn'],
  ['Cửu Kiếm Môn',489,-115,112,.15,[.065,.37,.515],'Cửu kiếm đài · Đông sơn'],
  ['Đan Hà Cung',-563,-561,65,.425,[.68,.153,.262],'Vườn đào và đan trì'],
  ['Hàn Nguyệt Cung',584,-562,139,.64,[.292,.468,.804],'Đỉnh băng · Nguyệt đài'],
  ['Thanh Vân Điện',0,-700,103,.095,[.042,.412,.308],'Vân kiều và thác bạc'],
  ['Tử Tiêu Các',287,-418,84,.79,[.4,.194,.605],'Linh tháp · Lôi đài']
 ];
 const peaks=[],pieces=[],cells=new Map(),visitors=[],flora=[],spans=[];
 const corner=(x,y)=>Math.floor(x/35)*1000+Math.floor(y/35);
 function block(x,y,z,w,d,base,round=false){
   const b=[x,y,z,w,d,base,round];
   for(let u=Math.floor((x-w)/35);u<=Math.floor((x+w)/35);u++)for(let v=Math.floor((y-d)/35);v<=Math.floor((y+d)/35);v++){
     const key=u*1000+v;
     if(!cells.has(key))cells.set(key,[]);
     cells.get(key).push(b)
   }
 }
 function hit(x,y,lo,hi,solid){
   let top=solid?false:hi>=-52.5?-52.5:null;
   if(solid&&lo< -52.51)return true;
   const list=cells.get(corner(x,y));if(!list)return top;
   for(const [a,b,z,w,d,base,rad] of list){
      const dx=abs(x-a),dy=abs(y-b);
      if(dx>w||dy>d||rad&&dx*dx+dy*dy>w*w)continue;
      if(solid){if(z>=lo&&base<=hi)return true}
      else if(z<=hi&&(top===null||z>top))top=z
   }
   return top
 }
 function nearest(x,y){
   let id=-1,best=Infinity;
   for(let i=0;i<sites.length;i++){
     const d=hypot(sites[i][1]-x,sites[i][2]-y);
     if(d<best){best=d;id=i}
   }
   return [id,best]
 }
 function region(x,y){
   const [id,d]=nearest(x,y);
   return d<172?sites[id][0]:x< -232?'Tây Lĩnh':x>232?'Đông Lĩnh':y< -367?'Nam Thiên Sơn':null
 }
 function plate(x,y,z,w,d,k,h=2){
   pieces.push(['hBlock',x,y,z,w,d,h,k,0,max(w,d)*.67,0]);
   block(x,y,z,w/2,d/2,z-h)
 }
 function peak(x,y,r,z,k,kind=0){
   peaks.push([x,y,r,z,k,kind]);
   if(x<816)block(x,y,z,r*.98,r*.98,-61,true);
   if(kind===1){
      pieces.push(['hDisc',x,y,z+.32,r*.97,r*.97,5,k,0,r,0]);
      block(x,y,z+.32,r*.97,r*.97,z-6,true)
   }
 }
 function sideRadius(k){return k===0?96:k===1?108:91}
 // Reuse the 40 stone treads from the sky citadel. Four flights climb
 // 48 metres. Keep their colliders independent of the visual LOD.
 function ascent(k){
   const [,x,y,z]=sites[k];
   return {x:x+(k%2?1:-1)*19.2,y:y-14,z}
 }
 function stairway(k){
   const {x,y,z}=ascent(k),cx=sites[k][1];
   for(let j=0;j<4;j++){
     const base=z+j*12,v=y+j*16;
     pieces.push(['hSteps',x,v,base,.352,.5,1.2,k,0,21,0]);
     for(let t=0;t<40;t++){
       const H=base+(t+1)*.3;
       block(x,v+(t+.5)*.375,H,2.08,.18751,H-1.65)
     }
     plate(x,v+15.5,base+12,4.23,1,k);
     for(const s of [-1,1]){
        plate(x+s*2.45,v+15.5,base+12,1.1,1.5,k,3);
        pieces.push(['hLight',x+s*2.45,v+15.5,base+12,.34,.34,.34,k,0,6,2])
     }
   }
   plate(x,y+70,z+48,4.24,12,k);
   plate((cx+x)/2,y+80,z+48,abs(cx-x)+5,8,k,3);
   plate(cx,y+85,z+48,7,3,k)
 }
 // Side courtyards branch off the existing gate islands. Their own stairs
 // and upper halls are reached without interfering with the main aisle.
 function branch(k){
   const [,x,y,z]=sites[k];return [x+(k%2?-1:1)*51,y-108,z]
 }
 function branchCourt(k){
   const [x,y,z]=branch(k),cx=sites[k][1];
   plate((cx+x)/2,y-8,z,51,6,k,1.8);
   plate(x,y,z,40,35,k,5);
   plate(x,y+11,z+5,29,16,k,6.5);
   pieces.push(['hSteps',x,y-6,z,.37,.3,.5,k,0,13,0]);
   for(let t=0;t<40;t++){
     const h=z+(t+1)*.125;
     block(x,y-6+(t+.5)*.225,h,2.19,.11251,z-1)
   }
   const tower=k===1||k===5;
   pieces.push([tower?'hPagoda':'hHall',x,y+13,z+5,1.25,1.25,1.25,k,0,31,1]);
   block(x,y+13,z+(tower?32:15),4.9,4.9,z+5);
   for(const s of [-1,1]){
     pieces.push([k%3?'hKiosk':'hHall',x+13*s,y-1,z,1,1,1,k,0,13,1]);
     if(!(k%3))block(x+13*s,y-1,z+9,4,4,z);
     pieces.push(['hLight',x+4*s,y-6,z,.47,.47,.47,k,0,9,2]);
     flora.push([x+17*s,y-14,z,1.5,k===2?'sakura0':'cedar',k,s]);
     // Taper the hanging platform into the cliff below.
     peak(x+10*s,y,10,z-.38,k);
   }
 }
 function build(){
   let seed=7201;
   const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const visitorNames=['Thạch Dung','Trần Tố','Diệp Trì','Lục Vân','Tần Hà','Lý Tinh','Hạ Dao','Mộc Uyển','Phùng Lâm','Lâm Tuyết','Tô Ngưng','Bạch Yến','Quách Tùng','Dư Phong','Vân Thanh','Ngô Giang','Vệ Thanh','Chu Lâm'];
   for(let k=0;k<sites.length;k++){
     const [name,x,y,z]=sites[k];
     const part=(id,u,v,h,s,r,b=0,a=0,detail=1)=>{
        pieces.push([id,x+u,y+v,z+h,s,s,s,k,a,s*r,detail]);
        if(b>0)block(x+u,y+v,z+h+s*b,s*r*.365,s*r*.365,z+h)
     };
     const lamp=(u,v,h,s)=>part('hLight',u,v,h,s,14,0,0,3);
     const walk=(u,v,w,d,h=0)=>{plate(x+u,y+v,z+h,w,d,k);spans.push([x+u,y+v,w,d])};
     const tree=(u,v,h,s,kind)=>flora.push([x+u,y+v,z+h,s,kind,k,rng()*tau]);
     const isGarden=k===2,ice=k===3;
     // Main plaza, forecourt and hanging bridge.
     peak(x,y,49,z-.32,k,1);
     peak(x,y-102,24,z-.32,k,1);
     walk(0,-69,12,64);
     for(let j=0;j<6;j++)part('hSpan',0,-49-6.5*j,0,1.18,9,0,0,2);
     part('hGate',0,-95,0,1.12,23);
     for(const s of [-1,1]){
       block(x+s*6.05,y-95,z+10.2,.83,1.1,z);
       lamp(s*10,-111,0,.64);
       for(let j=0;j<4;j++)lamp(s*6.75,-44-j*13,0,.45);
       const R=sideRadius(k);
       peak(x+s*R,y+1,25,z-.32,k,1);
       walk(s*(R*.5+3),0,R-55,8);
       for(let j=0;j<4;j++)part('hSpan',s*(47+j*(R-67)/3),0,0,.9,8,0,Math.PI/2,2);
       part((k+s+2)%3?'hHall':'hKiosk',s*R,4,0,1.75,11,8);
       part('hPagoda',s*(R+7),-11,0,.95,14,23);
       for(let j=0;j<12;j++){
          const a=tau*j/12;
          tree(s*R+20*cos(a),1+20*sin(a),0,1+rng()*.86,isGarden||j%4===0?'sakura0':'cedar')
       }
       for(let j=0;j<2;j++){
          let u=s*(30-j*4),v=j*34-17;
          part(j?'hPagoda':'hKiosk',u,v,.01,j?1.12:1.14,j?13:9,j?23:0);
          if(!j)lamp(u-s*9,v,.03,.73)
       }
       for(let j=0;j<8;j++){
         const a=-.94+j*.265;
         tree(s*(42+3*rng())*cos(a),44*sin(a),.05,.92+1.37*rng(),isGarden?'sakura0':ice?'cedar':j%2?'autumn':'cedar')
       }
       for(let j=0;j<3;j++){
          part('flag',s*13,-12-8*j,0,1.38,9,0,0,2);
          lamp(s*17,-12-8*j,0,.44)
       }
       // Three ridges flank the upper monastery. Each peak has its own summit.
       for(let j=0;j<3;j++){
          const u=s*(62+j*34),v=65+j*15,h=[34,56,20][j]+rng()*15;
          peak(x+u,y+v,21-j*1.8,z+h-.32,k,1);
          part(j===1||k===5?'hPagoda':'hHall',u,v,h,1.55-j*.12,14,j===1||k===5?23:8);
          for(let b=0;b<6;b++)tree(u+13*cos(b*1.047),v+13*sin(b*1.047),h,.88+rng()*.8,j===0?'autumn':'cedar');
          if(j===0||j===2)pieces.push(['falls',x+u,y+v-22+j,z+h,12,19,z+h+52,k,0,z+h+55,1])
       }
     }
     block(x,y-95,z+17,12,2.8,z+9.9);
     peak(x,y+89,24,z+48-.32,k,1);
     stairway(k);
     part(k===5?'hPagoda':'hPalace',0,89,48,k===5?2.87:1.61,k===5?16:22,k===5?24:22);
     part('hPalace',0,22,0,1.21,23);
     // Recognizable ornaments on the secondary courtyards.
     if(k===0)for(const side of [-1,1]){
       part('hDing',side*21,-3,0,1.11,8);
       part('hLight',side*18,4,0,1.83,15)
     }
     if(k===2)for(const side of [-1,1]){
       for(let j=0;j<12;j++)tree(side*(23+rng()*9),rng()*48-27,0,1.72+rng()*.64,'sakura0');
       for(let j=0;j<4;j++)part('hDing',side*9,-3-7*j,0,.5,6)
     }
     if(k===3)for(const side of [-1,1]){
       for(let j=0;j<10;j++)pieces.push(['shard',x+side*(32+7*sin(j)),y+21-j*4,z-1,4,4,14+23*rng(),k,0,39,1])
     }
     if(k===4){
       for(let side of [-1,1])pieces.push(['falls',x+side*24,y-38,z,13,28,z+52,k,0,z+55,1])
     }
     // Open front aisle and covered hall.
     block(x,y+22,z+30,17,14,z+12);
     block(x,y+34,z+12,14,.8,z);
     for(let s of [-1,1])for(let j=0;j<4;j++)block(x+s*13.88,y+10+j*7.46,z+12,.63,.63,z);
     if(k===0||isGarden)part('hDing',0,-6,.1,k===0?1.73:1.13,11,0);
     if(k===1){
       for(let j=-4;j<=4;j++){
          const a=j*.31,u=39*sin(a)+(j===2?4:0),v=37*cos(a);
          const h=(j===0?76:47-Math.abs(j)*3);
          pieces.push(['greatblade',x+u,y+v,z-2,4.35,3.6,h,k,-a*.14,h,0]);
          block(x+u,y+v,z+h,1.22,1.12,z)
       }
     }
     if(k===4||k===5){
       for(let s of [-1,1])for(let j=0;j<3;j++){
         const u=s*(38+j*21),v=-69-10*j,h=7+j*8;
         peak(x+u,y+v,10,z+h-.32,k,1);
         part('hPagoda',u,v,h,.78+j*.27,13,22)
       }
     }
     for(let j=0;j<3;j++){
        const u=[-4.8,5,12][j],v=[-28,-24,-5][j];
        visitors.push([visitorNames[k*3+j],j===2?2:1,x+u,y+v,z+.025,Math.PI,j===2?'master':'sentinel',
           j===2?'Hãy đứng trên sân trước và thi triển pháp thuật vào linh ấn. Mỗi lần cộng hưởng sẽ giúp đạo hữu tăng tu vi.':'Ta phụng mệnh tuần tra từ '+name+' đến các đỉnh lân cận. Đợi trời yên gió lặng là có thể ngự kiếm xuất phát.'])
     }
   }
   for(const [x,y,r,z,k] of peaks.slice()){
     const n=r>=19?9:4;
     for(let j=0;j<n;j++){
        const a=tau*j/n+k*.73+.25*rng(),w=r*(.81+rng()*.32);
        const u=x+cos(a)*w,v=y+sin(a)*w,h=z-(9+44*rng());
        if(h< -28)continue;
        const radius=4+r*.21*rng(),lane=ascent(k);
        const crossesLane=abs(u-lane.x)<=radius+4&&v>=lane.y-radius&&v<=lane.y+82+radius;
        const crossesBend=abs(v-lane.y-80)<=radius+5&&abs(u-sites[k][1])<=radius+25;
        const clear=h<lane.z-3||!(crossesLane||crossesBend);
        if(clear)peak(u,v,radius,h,k);
        for(let f=0;f<2;f++){
          const size=1.38+rng()*1.39,yaw=rng()*tau;
          if(clear)flora.push([u+f*2,v-f,h,size,'cedar',k,yaw])
        }
     }
   }
   // Valleys, mountain chains and tree clusters outside the old survey.
   for(let i=0;i<1100;i++){
     const x=rng()*1900-950,y=rng()*1120-950;
     if(abs(x)<266&&y> -425||abs(x)<111&&y> -582)continue;
     const [k,d]=nearest(x,y),r=12+rng()*31;
     if(d<132+r||peaks.some(([a,b,w])=>(x-a)**2+(y-b)**2<(w+r*.69)**2))continue;
     const snow=k===3&&d<260,back=y< -860||abs(x)>800;
     const z=-18+rng()**1.65*131+(back?106:snow?39:0);
     peak(x,y,r,z,k);
     for(let j=0;j<7;j++){
       const a=rng()*tau;
       flora.push([x+cos(a)*r*.67,y+sin(a)*r*.67,z,1.2+2*rng(),k===2&&j%2?'sakura0':'cedar',k,rng()*tau])
     }
     if(i%4===0&&z>21)pieces.push(['hPagoda',x,y,z,1,1,1,k,0,24,1])
   }
   for(let k=0;k<sites.length;k++)branchCourt(k)
 }
 // A handful of reusable profiles supply the terrain and the new effects.
 function enrich(bytes,shapes){
   const old=new Uint32Array(bytes)[0],offset=(bytes.byteLength-4-old)/4;
   const V=[],I=[];
   function mesh(name,fn){const start=I.length;fn();shapes[name]=[offset+start,I.length-start]}
   function pt(p,n,c){V.push(...p,...n,...c);return old/40+V.length/10-1}
   const triangle=(a,b,c)=>I.push(a,b,c);
   function band(p,q,n,color,shape=0){
     for(let i=0;i<n;i++){
       const point=(j,[z,r,x=0,y=0])=>{
         const a=j*tau/n;
         const cliff=z<0?min(1,-z*9):0;
         const d=r*(1+shape*(1+cliff*2.25)*(.49*cos(3*a-1.2*z)+.36*sin(7*a)+.23*cos(15*a+z)));
         return [x+d*cos(a),y+d*sin(a),z]
       };
       const a=point(i,p),b=point(i+1,p),c=point(i,q),d=point(i+1,q);
       const norm=unit(cross(add(b,a,-1),add(c,a,-1)));
       const rgb=color.map((m,k)=>k===3?m:m*(1+.065*sin(32*i+n)));
       const i0=pt(a,norm,rgb),i1=pt(b,norm,rgb),i2=pt(c,norm,rgb),i3=pt(d,norm,rgb);
       triangle(i0,i1,i2);triangle(i2,i1,i3)
     }
   }
   for(const far of [false,true])mesh(far?'ridgeFar':'ridge',()=>{
     const rows=far?[[-1.1,2.09],[-.41,1.31],[-.02,1.07],[0,.99],[0,0]]:[[-1.1,2.09],[-.65,1.54],[-.57,1.499],[-.426,1.31],[-.33,1.33],[-.052,1.029],[-.028,1.07],[0,1.014],[0,0]];
     for(let i=1;i<rows.length;i++)
       band(rows[i-1],rows[i],far?12:24,i===rows.length-1?[.138,.352,.189,2]:[.354,.389,.412,1],far?.139:.155)
   });
   mesh('cedar',()=>{
     band([-.42,.18],[4.5,.075],5,[.238,.125,.071,0]);
     for(let j=0;j<4;j++){
       let a=j*2.81,u=.56*cos(a),v=.54*sin(a),z=2.53+j*.81,r=1.67-j*.188;
       band([z-.53,.11],[z,r,u,v],7,[.034,.158,.133,3],.26);
       band([z,r,u,v],[z+.97,0,u*.6,v*.6],7,[.107,.31,.212,3],.26)
     }
   });
   mesh('greatblade',()=>{
     band([0,.063],[.67,.88],4,[.167,.76,.937,6]);
     band([.67,.88],[.79,.77],4,[.249,.746,.91,6]);
     band([.78,.92],[.81,1.74],8,[.98,.608,.15,5]);
     band([.81,1.74],[.833,.45],8,[1,.705,.23,5]);
     band([.833,.344],[1,.34],8,[.077,.177,.226,0]);
     band([.967,.43],[1.02,.045],8,[1,.767,.322,5])
   });
   mesh('falls',()=>{
     for(let j=0;j<6;j++){
       const p=t=>[.5*cos(Math.PI*t/6),-.62*sin(Math.PI*t/6),0];
       const a=p(j),b=p(j+1),n=[0,-1,0],c=[.49,.79,.88,7];
       let m=pt(a,n,c);pt(b,n,c);pt(add(a,Z,-1),n,c);pt(add(b,Z,-1),n,c);
       triangle(m,m+1,m+2);triangle(m+2,m+1,m+3)
     }
   });
   // Beams use soft-edged ribbons even in low quality. Their width is
   // independent of the simplified geometry used by distant NPCs.
   function ribbon(path,axis){
     let prev;
     for(const [x,y,r,power] of path){
       const row=[];
       for(const k of [-1,-.18,0,.18,1]){
         row.push(pt(axis?[x,0,y+k*r]:[x,y+k*r,0],Z,[1,1,1,power*(k===0?1:abs(k)<1?.5:0)]))
       }
       if(prev)for(let j=0;j<4;j++){
         triangle(prev[j],row[j],row[j+1]);triangle(prev[j],row[j+1],prev[j+1])
       }
       prev=row
     }
   }
   mesh('artBeam',()=>ribbon([[0,0,.18,.18],[.09,0,.69,.89],[.54,0,.64,.83],[1,0,.044,.065]],true));
   mesh('artBolt',()=>{
     const path=[];
     for(let j=0;j<=37;j++){
        const t=j/37,edge=sin(t*Math.PI);
        const x=t+.007*edge*sin(j*17.3),y=edge*(sin(t*13)*.038+cos(j*5.2)*.017+sin(j*8)*.018);
        path.push([x,y,.009+.008*edge,.81+.34*sin(j*15.9)**2]);
        if(j===10||j===23){
           const s=j===10?1:-1;
           ribbon([[x,y,.006,.61],[x+.057,y+.041*s,.005,.58],[x+.049,y+.072*s,.005,.45],[x+.16,y+.096*s,.001,.085]])
        }
     }
     ribbon(path)
   });
   mesh('shard',()=>{
     band([0,.56],[.29,1],6,[.32,.69,.884,6]);
     band([.29,1],[.73,.72],6,[.535,.814,.97,6]);
     band([.73,.72],[1,0],6,[.711,.945,1,6])
   });
   const len=old+V.length*4,joined=new ArrayBuffer(bytes.byteLength+4*(V.length+I.length));
   new Uint32Array(joined)[0]=len;
   new Uint8Array(joined,4,old).set(new Uint8Array(bytes,4,old));
   new Float32Array(joined,4+old,V.length).set(V);
   new Uint8Array(joined,4+len,offset*4).set(new Uint8Array(bytes,4+old));
   new Uint32Array(joined,bytes.byteLength+V.length*4,I.length).set(I);
   return joined
 }

 function shaders(v,f){
   return [v.replace('if(style==13||style==11)','if(style>=18||style==13||style==11)'),f.replace(' if(style>=14){',`
 if(style>=18){
    float d=length(eye-pt),m=pigment.a,h=motion.w;
    float detail=1.-smoothstep(85.,260.,d);
    float day=clamp(.61+.28*n.z+.42*t,.37,1.28);
    vec3 base=col;
    float shine=0.,shineGold=0.;
    if(style==19){
       if(m>21.8&&m<23.2){
          float u=abs(n.y)>abs(n.x)?modelPt.x:modelPt.y;
          float groove=.89+.11*cos(18.*u)*detail;
          base=m>22.5?vec3(.926,.639,.267):tone.rgb*groove;
          shineGold=m>22.5?.54:.21;
       }else if(m>23.8&&m<24.2){
          base=vec3(1.,.592,.213)*(.94+.06*sin(modelPt.x*11.+modelPt.y*11.));
          shine=.92;
       }else if(m>24.8&&m<25.2){
          vec2 uv=pt.xy*vec2(.61,.94);
          uv.x+=.5*floor(uv.y);
          vec2 seam=abs(fract(uv)-.5);
          base=vec3(.758,.792,.755)*(.93+.08*seedWave(floor(uv))-.27*detail*smoothstep(.47,.499,max(seam.x,seam.y)));
       }else if(m>25.8&&m<26.2)base=vec3(.46,.418,.376)*(.9+.09*cos(pt.z*.84));
       else base*=vec3(1.,.954,.884);
    }else if(style==20){
       vec2 u=pt.xy*.029;
       float a=field(u)+.31*field(u*5.2);
       base=mix(vec3(.055,.205,.177),vec3(.29,.422,.235),a);
       base*=.83+.17*field(u*15.);
    }else if(style==21){
       float flow=field(vec2(pt.x*1.68,pt.z*.097+motion.x*2.7));
       base=mix(vec3(.149,.545,.702),vec3(.83,.959,1.),flow);
       shine=.28;
    }else if(style==22){
       base=tone.rgb*(.79+.33*max(0.,t));
       shine=.37;shineGold=.72;
    }else if(m>.99&&m<1.01){
       vec2 u=vec2(pt.x*.57+pt.y*.45,pt.z*.083);
       float crag=field(u)+.42*field(u*2.51)+.19*field(pt.xz*1.88);
       base=mix(col*vec3(.94,.99,1.08)*(.59+.58*crag),vec3(.108,.262,.158),smoothstep(.98,1.34,crag+.34*n.z));
       base=mix(base,vec3(.845,.94,1.),tone.w*smoothstep(-.29,-.018,modelPt.z)*(.51+.33*n.z+.14*crag));
       base*=.69+.31*smoothstep(-56.,25.,pt.z);
    }else if(m>1.9&&m<3.1){
       base=mix(base,vec3(.837,.927,.989),tone.w*(.48+.39*max(0.,n.z)));
    }else if(m>4.8){
       shineGold=.66;
       if(m>5.5){base=mix(base,tone.rgb,.46);shine=.45;}
    }
    vec3 ambient=base*day*mix(vec3(1.06,1.028,1.),vec3(.334,.452,.722),h);
    ambient+=vec3(.99,.941,.811)*shineGold*(.31*rim+.93*gloss);
    ambient+=base*shine*(.44+.62*h+.31*rim);
    ambient+=vec3(.097,.14,.192)*rim;
    float fog=smoothstep(51.,516.,d);
    float haze=textureLod(grainMap,pt.xy*vec2(.006,.008)-motion.x*.003,1.).r;
    if(style==19){
       vec3 grain=textureLod(grainMap,(pt.xy+pt.z*vec2(.38,.19))*.125,log2(max(1.,d*.051))).rgb;
       ambient*=.855+.167*grain.g+.1*grain.r;
       ambient=mix(vec3(dot(ambient,vec3(.241,.63,.129))),ambient,.848);
       ambient=min(ambient,vec3(.79))+.21*(1.-exp(-4.76*max(ambient-.79,vec3(0.))));
    }
    fog=max(fog,smoothstep(29.,144.,d)*(1.-smoothstep(-36.,19.,pt.z+haze*16.))*.815);
    fog+=.32*smoothstep(.0,190.,d)*(1.-smoothstep(-47.,45.,pt.z));
    if(m==1.&&style==18)ambient*=.77+.36*field(pt.xy*.29+pt.z*.043);
    frag=vec4(mix(ambient,brume()+.112*(haze-.5)*(1.-motion.w),clamp(fog,0.,1.)),1.);return;
 }
 if(style>=14){`)]
 }
 const effects=[[1,.38,.042],[.15,.828,1],[1,.34,.591],[.514,.804,1],[.185,1,.684],[.665,.385,1]];
 function sigil(k){const [,x,y,z]=sites[k];return [x,y-7,z+(k===0?10:k===2?7:3.31)]}
 function draw(t,h,e,instance,glow,rune,beam,bolt){
   if(e[1]>690||offshore)return;
   const q=landZoom<.83?0:quality,far=[399,481,558][q],near=[94,137,193][q];
   const dist=(x,y,z)=>hypot(x-e[0],y-e[1],z-e[2]);
   const seen=(x,y,z,r)=>abs(x-e[0])<far+r&&abs(y-e[1])<far+r&&visible([x,y,z,r,r,r],0,false);
   const matrix=(x,y,z,w,d,l)=>[[w,0,0],[0,d,0],[0,0,l],[x,y,z]];
   // Valley floor extends below the surveyed area, stopping at the north coast.
   for(const [x,y,w,d] of [[0,-733,2100,712],[-665,-87.5,850,579],[665,-87.5,850,579]]){
     if(visible([x,y,-53,w*.5,d*.5,1],0,false))instance('hBlock',matrix(x,y,-52.51,w,d,7),W,0,20)
   }
   let count=0;
   for(const [x,y,r,z,k,kind] of peaks){
      if(x>=816)continue;
      if(abs(x-e[0])>far+r||abs(y-e[1])>far+r||!visible([x,y,(z-55)/2,r*1.43,r*1.43,(z+66)/2],0,false))continue;
      let d=dist(x,y,z)-r;
      if(d>far||!kind&&r<14&&d>near*1.67)continue;
      instance(d<near*1.15?'ridge':'ridgeFar',matrix(x,y,z,r,r,57+z),W,+(k===3),18);
      if(kind&&d<near)instance('glow',[mul(X,r*.92),mul(Y,r*.91),Z,[x,y,z+.393]],Ink,.21,3)
   }
   for(const [mesh,x,y,z,w,d,l,k,a,r,detail] of pieces){
      if(x>=816)continue;
      if(!seen(x,y,z,r))continue;
      const range=dist(x,y,z);
      if(range>far+r*.18||detail===3&&range>near||detail===2&&range>near*1.58)continue;
      let n=mesh,style=19,c=sites[k][5];
      if(['hHall','hPagoda','hGate','hPalace','hKiosk'].includes(mesh)){
         const fine=range<near,top=quality>0&&range<near*.4&&mesh!=='hPagoda'&&mesh!=='hKiosk';
         n+=top?2:fine?1:0;
         if(mesh==='hPagoda'&&range>near*1.42)n='hFarspire';
         if(range<near&&mesh!=='hGate'){
           const radius=(mesh==='hPalace'?23:8)*w;
           instance('glow',[mul(X,radius),mul(Y,radius*.88),Z,[x+.54*w,y+.41*w,z+.088]],[.066,.035,.027],.87,3)
         }
      }else if(n==='falls')style=21;
      else if(n==='greatblade'){style=18;c=effects[k]}
      else if(n==='hDisc'&&range>near*1.6)n='hFar';
      else if(n==='flag')style=11;
      const M=a?compose(at([x,y,z]),RZ(a),sc(w,d,l)):matrix(x,y,z,w,d,l);
      instance(n,M,c,q,style);
      if(n==='hLight'&&range<near)glow([x,y,z+13.5*l],2.32*w,Gold,.94);
      if(n==='hDing'&&range<near*2.2){glow([x,y,z+4*l],6*w,k===0?[1,.26,.013]:[1,.211,.428],1.15)}
      if(n==='greatblade'&&range<near*1.35){
         glow([x,y,z+.79*l],4.8,c,.83);
         beam([x,y-d*.17,z+.08*l],[x,y-d*.84,z+.771*l],.41,c,.69)
      }
   }
   for(const [x,y,z,r,n,k,angle] of flora){
      if(x>=816)continue;
      if(abs(e[0]-x)>near*2.48||abs(e[1]-y)>near*2.48||dist(x,y,z)>near*2.48||!visible([x,y,z+3*r,5*r,5*r,6*r],0,false))continue;
      if(++count>[120,238,390][q])break;
      const kind=dist(x,y,z)>near*1.6&&n!=='sakura0'?'cedar':n;
      instance(kind,compose(at([x,y,z]),RZ(angle),sc(r*1.243)),W,+(k===3),kind==='cedar'?18:11);
      if(dist(x,y,z)<55)instance('glow',[mul(X,r*3.8),mul(Y,r*3.2),Z,[x+.72*r,y+.6*r,z+.092]],Ink,.6,3)
   }
   for(let k=0;k<sites.length;k++){
     const [,x,y,z]=sites[k],d=dist(x,y,z),c=effects[k];
     if(d>far)continue;
     const p=sigil(k);
     if(d<near*1.86&&seen(...p,24)){
        const energy=1-smooth(near,near*1.86,d);
        rune('lotus',[x,y-7,z+.107],X,Y,10.4,t*.13,c,energy*.84);
        rune('ring',[x,y-7,z+.116],X,Y,10.6,-t*.13,Gold,energy*.65);
        glow(p,2.19,c,energy*.91);
        if(k===0){
           for(let j=0;j<3;j++){
              let a=t*.54+tau*j/3;
              rune('gua',p,[cos(a),sin(a),0],Z,5.85-j*.46,.48*t+j,Gold,.76*energy)
           }
        }else if(k===3){
           const moon=[x,y+59,z+75];
           rune('ring',moon,X,Z,26,-.18*t,c,1.1*energy);
           rune('lotus',moon,X,Z,24,.096*t,c,.57*energy);
           glow(moon,33,c,.47*energy)
        }else if(k===5){
           for(let j=0;j<4;j++){
             const a=t*.55+1.571*j,q=[x+8*cos(a),y-7+8*sin(a),z+5];
             bolt(q,p,c,energy*.81);glow(q,1.72,c,.8*energy)
           }
        }else{
           rune(k===1?'gua':'lotus',p,X,Z,2.76,.37*t,c,energy);
           rune('ring',p,X,Z,2.84,-.58*t,Gold,.79*energy)
        }
        for(let j=0;j<22+q*12;j++){
           const f=(t*.29+j*.618)%1,a=1.59*j+t*.71;
           glow([x+cos(a)*(3+f*3),y-7+sin(a)*(3+f*3),p[2]-2+f*10],.127+.24*f,j%3?c:Gold,energy*sin(Math.PI*f)*1.08,true)
        }
     }
     if(d<357){
        for(let j=0;j<6+q*4;j++){
           const a=t*.017+j*2.4+7*k;
           const pos=[x+cos(a)*143,y+sin(a)*144,z-47+14*sin(a*3)];
           if(visible([...pos,84,84,20],0,false))instance('cumulus',[mul(right,75),mul(up,23),Z,pos],blend([.914,.978,1],[.264,.347,.522],night),.72,3)
        }
     }
   }
 }
 function chart(g,x,y,scale,r){
   if(offshore||y>420)return;
   for(const [a,b,w,z,k,kind] of peaks){
     if(a>=816)continue;
     if(abs(a-x)>r+w||abs(b-y)>r+w)continue;
     g.beginPath();g.arc(a,-b,w,0,6.284);g.fillStyle=kind?'#bba979':k===3?'#9cc3dd':'#427862';g.fill();
     g.beginPath();g.arc(a,-b,w*.74,0,6.284);g.fillStyle=kind?'#ded2b1':k===3?'#cbe6fa':'#639577';g.fill()
   }
   g.fillStyle='#ead5a4';
   for(const [a,b,w,d] of spans)g.fillRect(a-w/2,-b-d/2,w,d)
 }

 // Rank-one disciples leave a physical spot, climb clear of the roofs, then descend
 // to the other courtyard. They stay there to train before flying home.
 const promotions=new Map();
 function flight(t,i,rank,job,x,y,z){
   if(rank!==1||job==='stairs'||job==='elder'||job==='master'||i===1)return;
   const remote=job==='sentinel',sky=job==='sky',trained=job==='practice';
   const side=x>0?1:-1;
   const site=remote?Math.floor((i-legacyCount)/3):i%5===0?4:side===1?1:0;
   const target=sites[site];
   const from=[x,y,z],to=remote?[target[1]+((i-legacyCount)%3?1:-1)*(sideRadius(site)-6),target[2]-11,z]:
     [target[1]+((i*13%17)-8),target[2]-34-i%4,target[3]+.025];
   if(!remote&&!sky){
      const f=surface(x,y,z+.65);
      if(f!==null&&abs(f-z)<4)from[2]=f+.021
   }
   const duration=remote?12:sky?23:27,wait=remote?9:sky?1:trained?48:21;
   const pause=remote?5:sky?3:9,cycle=wait+duration*2+pause;
   if(trained&&!promotions.has(i))promotions.set(i,t);
   let at=((trained?t-promotions.get(i):t)+(i*13.371)%cycle)%cycle;
   if(at<wait&&!sky)return;
   const outbound=at<wait+duration,reverse=at>=wait+duration+pause;
   if(at<=wait)return;
   if(!outbound&&!reverse)return {p:to,sky:false,yaw:Math.PI,activity:'Dừng chân · '+target[0]};
   let f=(at-wait-(reverse?duration+pause:0))/duration;
   const start=reverse?to:from,finish=reverse?from:to;
   const u=smooth(.14,.86,f),rise=smooth(0,.22,f),land=smooth(.76,1,f);
   const p=blend(start,finish,u),top=remote?z+22+(i%3)*6:max(z,target[3])+94+9*(i%4);
   p[1]+=sin(Math.PI*u)*(remote?-22:29*side);
   p[2]=start[2]+(top-start[2])*rise+(finish[2]-top)*land+sin(Math.PI*f)*(remote?5:9);
   const yaw=Math.atan2(start[0]-finish[0],finish[1]-start[1]+Math.PI*cos(Math.PI*u)*(remote?-22:29*side));
   return {p,yaw,sky:true,activity:reverse?'Ngự kiếm hồi sơn':'Ngự kiếm · '+(remote?'Tuần sơn':target[0])}
 }
 let legacyCount;
 function install(sect){
   legacyCount=sect.length;build();
   sect.push(...visitors)
 }
 function append(positions,views,images){
   for(const [name,x,y,z,night] of sites){
     if(positions)positions.push([x,y-41,z+3.2,0,-.096]);
     if(views)views.push([name,[x,y-122,z+36],[x,y,z+18],19,night]);
   }
 }
 return {install,sites,ascent,branch,append,hit,region,nearest,chart,draw,flight,enrich,shaders,sigil,get legacy(){return legacyCount}}
})();
