'use strict';
// The local origin is the lower court of Deep Heaven City. No mortal map
// coordinates or buffers are used to lay out these settlements.
const SpiritLand=(()=>{
 const {PI,abs,max,min,sin,cos,floor,hypot}=Math,T=PI*2;
 const sites=[
  ['Phi Linh Đài',0,-270,83.12,'Nơi tiếp dẫn tu sĩ từ hạ giới','Hộ tống người phi thăng'],
  ['Thiên Uyên Thành',0,-78,68,'Trung lộ giữa hai khu Nhân và Yêu','Phòng tuyến Nhân Yêu'],
  ['Phi Linh Điện',-62,-64,73.04,'Tiếp nhận tu sĩ phi thăng, cấp Diệt Trần Đan','Nơi nhận Diệt Trần Đan'],
  ['Phường thị Nhân tộc',-164,-12,68,'Dược lư và lầu luyện khí bên tây thành','Phía tây Thiên Uyên'],
  ['Phường thị Yêu tộc',164,-12,68,'Cổ mộc, linh hồ và các tộc hóa hình','Phía đông Thiên Uyên'],
  ['Trưởng Lão Hội',0,46,83.12,'Các trưởng lão Hợp Thể giảng đạo dưới tháp đá xanh','Thanh tháp Thiên Uyên'],
  ['Cửa Man Hoang',0,192,68,'Bức thành liên quân trấn thủ cửa ải','Bắc thành'],
  ['Man Hoang',-112,804,97,'Rừng đá và linh mạch ngoài tường thành','Vùng hoang dã'],
  ['Thiên Nguyên Thành',-854,-528,110,'Kinh thành Nhân tộc giữa các tầng hoa viên','Thiên Nguyên Cảnh'],
  ['Lạc Nhật Chi Mộ',-525,-977,38,'Tàn tích dưới đáy vực hoàng hôn','Giáp Nam Ly Yêu Địa'],
  ['Nam Ly Yêu Địa',603,-786,94,'Thung đỏ và các đàn tế của yêu tu','Rừng cổ thụ phương nam'],
  ['Thánh Đảo',844,134,176,'Thiên Thư Các và vách tinh thạch trên đảo','Thánh địa hai tộc'],
  ['Linh địa tu luyện',-782,253,156,'Động phủ bên thác ngọc, thích hợp nhập định','Ngoại vi Thiên Uyên'],
  ['Đài quan chiến',19,209,103.26,'Đài cao nhìn về phía Man Hoang','Tuyến phòng ngự phía bắc']
 ].map(([name,x,y,z,desc,region],id)=>({id,name,x,y,z,desc,region}));
 const south=-1220,north=1240,edge=1280;
 const cache=new Map(),pads=[],runes=[],spires=[],birds=[];
 const plains=[[0,12,222,215,64],[-854,-520,164,145,107],[603,-780,135,118,91],[-525,-977,93,83,36],
   [-112,804,101,96,95],[844,134,111,110,19],[-782,253,75,80,38],[0,-260,50,39,19]];
 function sample(x,y){
   const s=Math.sin,c=Math.cos;
   const faults=s(.013*x+.004*y)*c(.011*y-.006*x),vein=s(x*.048+y*.03)+.6*c(y*.06-x*.025);
   const ridge=.5+.3*c(x*.026+s(.011*y))+.22*s(y*.034+c(.017*x));
   let z=19+14*faults+2.8*vein+max(0,ridge)**4*(96+83*min(1,abs(x)*.001)+54*s(.017*x));
   const basin=hypot((x+525)/1.2,y+977);
   z+=98*Math.exp(-((basin-166)**2)/2400);
   const stream=x-82*sin(y*.009);
   if(y>214)z-=smooth(214,410,y)*(1-smooth(38,108,abs(stream)))*(z-10);
   for(const [u,v,w,d,h] of plains) {
     const l=max(abs(x-u)-w,abs(y-v)-d);
     if(l<74)z=h+(z-h)*smooth(0,74,l)
   }
   z=max(19,z);
   return [z,0,.35+.25*vein,0]
 }
 function cell(x,y){
   const key=x+8192*y;
   let a=cache.get(key);
   if(!a){a=sample(x,y);cache.set(key,a)}
   return a
 }
 function ground(x,y){
   const a=8*floor(x/8),b=8*floor(y/8),u=(x-a)/8,v=(y-b)/8;
   return cell(a,b)[0]*(1-max(u,v))+cell(a+8,b+8)[0]*min(u,v)+(u>v?cell(a+8,b):cell(a,b+8))[0]*abs(u-v)
 }
 const stone=[.76,.82,.92],blue=[.36,.53,.71],pearl=[.98,.98,.96],ink=[.19,.28,.42],gold=[1,.79,.39],jade=[.26,.83,.8],wine=[.72,.36,.53],ruby=[1,.51,.31];
 let built;
 function init(){
   if(built)return;
   const land=makeProvince(ground);
   const {put,collider,hall,flag,tile,peak,fort}=land;
   const rnd=RangeLand.random(19,21);
   function court(x,y,z,w,d,c=stone){
     const h=max(2,z-ground(x,y)+1);
     tile(x,y,z,w,d,h,c);
     tile(x,y,z-.43,w+.75,d+.75,.3,gold);
     for(const s of [-1,1]){
       tile(x+s*(w/2-1),y,z+.045,.47,d,.08,ink);
       tile(x+s*(w/2-1.41),y,z+.046,.126,d,.08,gold)
     }
     pads.push([x,y,w,d,z])
   }
   function path(x,y,z,w,d){
     tile(x,y,z+.033,w,d,.69,pearl);
     for(const s of [-1,1])for(const [margin,width,c] of [[.54,.71,blue],[1.09,.14,gold],[1.52,.28,ink]]){
       tile(x+s*(w*.5-margin),y,z+.064,width,d,.075,c)
     }
   }
   function stairs(x,y,z,count,scale=1,dy=1,dir=1){
     for(let i=0;i<count;i++){
       const a=y+12*dy*i*dir,top=z+5.04*i;
       put('stair',x,a,top,scale,dir===1?0:PI,dy,1);
       for(const s of [-1,1])put('lamp',x+s*(5*scale+.5),a,top,1)
     }
   }
   function plinth(x,y,z,r,h,c=blue){
     put('spire',x,y,z,r,0,r,h,c);collider(x,y,z,r*.92,r*.92,h,0,'round')
   }
   function tower(x,y,z,r,h,c=stone,n=2){
     spires.push([x,y,z,r,h]);
     plinth(x,y,z,r,h,c);hall(c===wine?'court':'jade',x,y,z+h,r*.15,n);
     if(h>57)runes.push([x,y,z+h*.76,r*1.56,c===wine?ruby:jade,true])
   }
   function shrine(x,y,z,s=1,tint=jade){
     put('altar',x,y,z,s);runes.push([x,y,z+s*1.15,s*5.65,tint,false])
   }
   function lake(x,y,w,d,z){
     put('pond',x,y,z,w,0,d,1);
     for(let i=0;i<22;i++){
       const a=(rnd()-.5)*w*.87,b=(rnd()-.5)*d*.87;
       put('waterlily',x+a,y+b,z+.072,.75+rnd(),i)
     }
   }
   function grove(x,y,z,n,r,red=false){
     for(let j=0;j<n;j++){
       const a=T*j/n,l=r*(.94+.15*rnd());
       if(abs(sin(a))>.9)continue;
       const u=x+l*cos(a),v=y+l*sin(a);
       put(red?(j%2?'bloom':'willow'):(j%3?'pine':'bloom'),u,v,z,1.05+rnd()*1.42,a,1.7,1.4+rnd(),red?[1.15,.77,.84]:pearl);
       if(j%2===0)put('rock',u,v,z-.73,2.8,a,2.1,2)
     }
   }
   function circle(x,y,z,r,amount,fn){
     for(let j=0;j<amount;j++){
       const a=j*T/amount;fn(x+cos(a)*r,y+sin(a)*r,z,a,j)
     }
   }
   function terrace(x,y,z,size,kind,tint){
     court(x,y+10,z,65*size,58*size);
     hall(kind,x,y+21*size,z,size*2.28,3);
     for(const s of [-1,1]){
       flag(x+s*11,y+1,z,1.15,tint);
       put('urn',x+s*6,y+6,z,1.18);put('lamp',x+8*s,y-8,z,1.45);
       hall('pavilion',x+25*s*size,y+5*size,z,1.21);
       for(let j=0;j<4;j++)put(j%2?'pine':'bloom',x+s*size*(18+2*sin(j)),y-10+j*9,z,1.32,j)
     }
     runes.push([x,y,z+.119,5.8,tint,false])
   }
   // Lower and upper courts share a continuous north-south footpath.
   court(0,11,68,442,408);path(0,-94,68,22,140);
   court(0,-273,83.12,56,70,stone);
   path(0,-266,83.12,21,55);
   stairs(0,-187,68,3,2.1,17/12,-1);
   shrine(0,-282,83.19,1.26);put('arch',0,-302,83.12,1.17,PI);
   for(const s of [-1,1]){
     put('spire',s*16,-283,83.12,2.31,0,2.31,16);
     for(let j=0;j<7;j++){
       put('rail',s*26,-295+8*j,83.12,1,PI/2);
       put(j%2?'lamp':'pennant',s*11.4,-294+9*j,83.12,1,s===1?0:PI,1,1,j%2?pearl:jade)
     }
     for(let j=0;j<5;j++)put(j%2?'bloom':'pine',s*21,-297+12*j,83.12,1.85,j);
     for(let j=0;j<3;j++){
       const x=s*(23+8*j),z=76-j*3;
       put('rock',x,-209,30,13,j,23,z-29);put('pine',x,-210,z,1.84)
     }
     put('cascade',s*21,-244,18,11,0,1,65);
     for(let j=0;j<9;j++){
       put(j%2?'lamp':'urn',s*12,-150+j*15,68,j%2?1.35:1.08);
       if(j%3===0)flag(s*14,-143+j*15,68,1.46,jade)
     }
   }
   fort(0,-151,68,0,9,1.82);
   fort(0,209,68,0,10,1.74);
   for(const s of [-1,1]){
     for(let j=0;j<15;j++)put('wall',s*220,-139+j*23.8,68,1.99,PI*.5);
     for(let j=0;j<5;j++){
       const x=s*(36+39*j);tower(x,-151,68,7+j%2*3,32+(j%3)*10,blue,2);
       if(j!==0)tower(x,209,68,10,52+j%3*16,stone)
     }
     tower(s*220,23,68,15,74,blue,3)
   }
   court(19,209,103.26,22,22);
   hall('pavilion',19,214,103.26,1.14);
   stairs(0,-18,68,3,2.17,1.2);
   court(0,78,83.12,105,105.6);path(0,58,83.12,23,64.8);
   tower(0,87,83.12,28,156,stone,4);
   for(const s of [-1,1]){
     tower(41*s,45,83.12,9,64,stone);tower(41*s,108,83.12,10,88,blue);
     put('crystal',s*14,38,83.12,1.68);
     for(let j=0;j<5;j++)put('lamp',s*11,30+j*6,83.2,1.12);
     hall('pavilion',s*25,43,83.12,1.38)
   }
   runes.push([0,46,83.27,8.2,gold,false]);
   for(let j=0;j<4;j++)put('cascade',-36+24*j,25.1,68,10,0,1,15);
   terrace(-62,-64,73.04,1,'jade',jade);
   stairs(-62,-95,68,1,1.26);
   terrace(62,-64,73.04,1,'court',gold);
   stairs(62,-95,68,1,1.26);
   // West is a human trading ward. The eastern courtyards belong to the demon races.
   for(const s of [-1,1]){
     const x=s*164,kind=s===1?'court':'villa',tint=s===1?wine:jade;
     for(let j=0;j<5;j++){
       const v=-118+j*55;
       hall(s===1?'jade':'inn',s*105,v,68,1.62,2+j%3);
       tower(s*202,v+8,68,8,26+13*(j%2),s===1?wine:blue);
       for(let b=0;b<2;b++){
         if(v===-8)continue;
         hall(kind,s*(133+b*38),v+5,68,1.29+j%2*.29,1+j%3);
         flag(s*(133+b*38),v-6,68,1,tint);
         put(s===1?'bloom':'pine',s*(148+b*34),v-2,68,1.7+j*.12);
         put('lamp',s*(133+b*38),v-10,68,.89)
       }
     }
     path(x,-22,68,13,68);
     hall(kind,x,12,68,2.48,2);
     if(s===1){grove(x,-3,68,19,26,true);put('totem',x-8,-12,68,1.08);put('totem',x+8,-12,68,1.08)}
     else for(let j=0;j<4;j++)for(let b of [-1,1])put('coffer',x+8*b,-19+4*j,68,1.08,j);
     for(let j=0;j<5;j++){
       const v=41+j*30;put('pond',s*76,v,68.19,30,30*.001,30.3,1);
       if(j===1||j===3)put('span',s*76,v,68.1,1);
       put('willow',s*93,v+13,68,1.19,j);
       put('skiff',s*74,v+7,68.42,1,.8).sail=true
     }
     for(let j=0;j<3;j++){
       const a=s*(82+48*j),v=157;
       hall(j%2?'pavilion':kind,a,v,68,2,2);
       grove(a,v,68,9,18,s===1)
     }
     // Sky islands orbit the central tower at different heights.
     for(let j=0;j<5;j++){
       const u=s*(126+48*j+36*cos(j*4)),v=-85+j*79,z=158+24*(j%3)+16*s,r=22+j*3;
       peak(u,v,z,r,49+j*7,j===2?'pavilion':'jade',1.65);
       put('cascade',u,v-r*.95,30,6+j,0,1,z-30);
       runes.push([u,v,z-9,r*1.38,jade,true])
     }
   }
   // Three distinct landscapes outside the fortress.
   const x=-854,y=-528;
   court(x,y+2,110,294,236);fort(x,y-94,110,0,7,1.45);
   stairs(x,y+9,110,3,2.4);terrace(x,y+65,125.12,1.4,'court',gold);
   for(const s of [-1,1]){
     tower(x+s*71,y+29,110,13,54,stone,3);
     for(let j=0;j<4;j++)for(let k=0;k<3;k++){
       const a=x+s*(31+39*k),b=y-67+42*j;
       if(j>=2&&k<2)continue;
       hall(k?'court':'inn',a,b,110,1.9,1+j%3);
       put('bloom',a+15,b,110,1.96);put('lamp',a,b-12,110)
     }
     lake(x+s*38,y-23,32,30,110.32);flag(x+10*s,y-4,110,1.8,gold)
   }
   // Holy island. The crystal wall is a physical, freestanding landmark.
   peak(844,139,176,102,135);terrace(844,134,176,1.42,'jade',jade);
   for(let i=-6;i<=6;i++)put('crystal',844+i*2.44,197,176,2.2,i,2.9,8.1-abs(i)*.45);
   for(const s of [-1,1]){
     tower(844+54*s,124,176,9,42,stone);
     peak(844+153*s,129,176,39,76,'pavilion',2);
     put('ropeway',844+104*s,129,176.18,2.36);
     put('cascade',844+48*s,60,20,22,0,1,155)
   }
   runes.push([844,134,154,121,gold,true]);
   peak(-782,258,156,71,98);terrace(-782,253,156,1,'pavilion',jade);
   for(let s of [-1,1]){
     peak(-782+117*s,246,156,37,86,'jade',1.75);
     put('span',-782+s*62,246,156,1.87,0,1.28,1);
     put('cascade',-782+117*s,211,22,19,0,1,133)
   }
   court(-525,-977,38,98,90,ink);
   circle(-525,-977,38,38,14,(u,v,z,a,i)=>{
     plinth(u,v,z,2+i%2,10+i%3*8,blue);
     put('rock',u+8*sin(a),v-8*cos(a),z,6,a,5,4+i%5);
     put('crystal',u,v,z+10+i%3*8,1.4)
   });
   runes.push([-525,-977,38.1,26,ruby,false],[-525,-977,81,26,gold,true]);
   court(603,-786,94,168,166,wine);grove(603,-786,94,65,72,true);
   hall('court',603,-740,94,3.08,4);
   for(let s of [-1,1]){
     tower(603+39*s,-793,94,9,36,wine);
     for(let i=0;i<5;i++)put('totem',603+13*s,-822+i*15,94,1.17)
   }
   court(-112,804,97,60,48,blue);
   put('arch',-112,825,97,1.52);grove(-112,804,97,24,31);
   for(let j=0;j<30;j++){
     const u=-112+sin(j*7)*(94+j*5),v=804+cos(j*7)*(184+j*3),z=ground(u,v);
     put('rock',u,v,z-15,16+j%5,j,16,47+j%5*25);
     put('crystal',u+16,v-5,z,2+j%6,0,2,6)
   }
   // Compact groves and distant mountain spines are generated just once.
   for(let i=0;i<5700;i++){
     const x=rnd()*2820-1410,y=rnd()*2720-1360,z=ground(x,y);
     if(plains.some(([u,v,w,d])=>abs(x-u)<w+15&&abs(y-v)<d+15))continue;
     if(z<20.1)continue;
     const n=rnd(),a=2+rnd()*2.56;
     if(n<.065){
       const h=24+rnd()*89;
       put('rock',x,y,z-10,12+a,rnd()*T,11+a,h);
       if(n<.017)put('crystal',x+9,y,z,3.2,i,4,6)
     }else if(n<.22)put('rock',x,y,z-1.1,a,i,a,a*1.6);
     else put(y>431?'pine':x>254&&y<0?'bloom':n<.4?'bamboo':'pine',x,y,z,a*.66,i)
   }
   for(let j=0;j<18;j++){
     const a=j*2.4,x=cos(a)*(411+32*j),y=sin(a)*(451+30*j);
     peak(x,y,256+sin(a*3)*69,22+j%3*10,60+j%3*15,j%3?'pavilion':'jade',1.49)
   }
   built=land
 }
 function limit(id,l,q){
   if(['wild','tuft','herb','creeper','waterlily'].includes(id))return 62+34*q;
   if(['lamp','rail','pennant','urn','crystal','skiff','coffer'].includes(id))return 109+66*q;
   if(['willow','bloom','pine','bamboo'].includes(id))return 172+85*q;
   if(id==='rock'&&l<8)return 138+91*q;
   return 1700
 }
 function scan(x,y,r,place,queue,q){
   built.scan(x,y,r,place);
   // A single sheet at the same sea level as the basin floor.
   queue('pond',x,y,19.07,2.3*r,0,2.3*r,1);
   for(let i=0;i<14+q*8;i++){
     const a=i*2.4,v=i*167%r;
     queue('cloud',x+v*cos(a),y+v*sin(a),54+21*sin(i*1.4),202+i%3*8,0,159,1)
   }
 }
 function hit(x,y,lo,hi,solid){return built.hit(x,y,lo,hi,solid)}
 return {init,scan,limit,cell,ground,hit,sites,pads,runes,spires,edge,south,north}
})();
