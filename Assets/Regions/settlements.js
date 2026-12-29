// Settlement plans are data. Render and collision consume the same transforms.
function makeProvince(height=RangeLand.height){
 const {edge,sites,random,river}=RangeLand,{abs,max,min,sin,cos,floor,hypot,PI,sqrt}=Math;
 const bins=new Map(),solids=new Map(),marks=[],actors=[],fx=[],T=PI*2,half=PI/2;
 const ivory=[.89,.86,.78],stone=[.58,.6,.58],wood=[.39,.24,.14],green=[.44,.64,.48],pure=[1,1,1],blue=[.29,.52,.87];
 const key=(x,y)=>floor(x/80)+floor(y/80)*500;
 function register(map,x,y,o){
   let k=key(x,y);if(!map.has(k))map.set(k,[]);map.get(k).push(o)
 }
 function scan(x,y,r,fn){for(let a=floor((x-r)/80);a<=floor((x+r)/80);a++)for(let b=floor((y-r)/80);b<=floor((y+r)/80);b++){
   let items=bins.get(a+500*b);if(items)for(const o of items)fn(o)
 }}
 function collider(x,y,z,w,d,h,a=0,kind='',f=0){
   const ob={x,y,z,w,d,h,c:cos(a),s:sin(a),kind,f},r=hypot(w,d)+1;
   for(let i=floor((x-r)/80);i<=floor((x+r)/80);i++)for(let j=floor((y-r)/80);j<=floor((y+r)/80);j++)register(solids,i*80,j*80,ob)
 }
 function hit(x,y,lo,hi,solid){
   let z=height(x,y);
   if(solid&&lo<z-.001)return true;
   if(z>hi)z=null;
   const group=solids.get(key(x,y));
   if(group)for(const o of group){
     const u=abs((x-o.x)*o.c+(y-o.y)*o.s),v=(y-o.y)*o.c-(x-o.x)*o.s;
     if(u>o.w||abs(v)>o.d)continue;
     let base=o.z,top=base+o.h;
     switch(o.kind){
       case 'round':if(u*u+v*v>o.w*o.w)continue;break;
       case 'arch':if(u<4*o.f)base+=(7+sqrt(16-(u/o.f)**2))*o.f;break;
       case 'bridge':top=base+o.f*(1-(u/o.w)**2);base=top-o.h;if(abs(v)>o.d-.24)top+=1.15;break;
       case 'stair':top=base+min(24,1+floor((v+o.d)*12/o.d))*o.h/24;break;
       case 'peak':{
          const t=hypot(u,v)/o.w;if(t>1)continue;
          base+=o.h*Math.pow(t,1.64);break
       }
     }
     if(solid){if(top>lo&&base<hi)return true}
     else if(top<=hi&&(z===null||top>z))z=top
   }
   return solid?false:z
 }
 let index=0;
 function put(id,x,y,z,l=1,a=0,w=l,h=l,color=pure){
   const o={id,x,y,z,l,a,w,h,color};
   register(bins,x,y,o);
   const b=(width,depth,rise,dz=0,k='',f=0)=>collider(x,y,z+dz*l,width*l,depth*w,rise*h,a,k,f);
   switch(id){
    case 'block':case 'timber':b(.5,.5,1);break;
    case 'yurt':b(5,5,5.5,0,'round');break;
    case 'arch':b(9,3.67,14,-2,'arch',l);break;
    case 'wall':b(6,2.21,15.2,-3);break;
    case 'stair':collider(x-6*w*sin(a),y+6*w*cos(a),z,l*5,6*w,h*5.04,a,'stair');break;
    case 'ropeway':case 'span':b(20,id==='span'?4:2,id==='span'?1.42:.27,0,'bridge',(id==='span'?4.8:-.9)*h);break;
    case 'altar':b(8.4,8.4,.46,0,'round');b(7.5,7.5,.92,0,'round');b(6.65,6.65,1.15,0,'round');break;
    case 'isle':b(.95,.95,1,0,'peak');break;
    case 'rail':b(4,.14,1.21);break;
    case 'lamp':case 'totem':case 'idol':case 'urn':b(id==='lamp'?.29:1,1,id==='lamp'?4:id==='totem'?9:2.5,0,'round');break;
    case 'court':case 'jade':case 'villa':case 'inn':b(4.84,3.39,5.2);
    case 'pavilion':
      for(const s of [-1,1])for(let j=-3;j<=3;j++){
        let u=j*5.5/3*l,v=s*3.95*w;
        collider(x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),z,.26*l,.26*l,h*5.2,0,'round')
      }
      collider(x,y,z+4.89*h,6.77*l,5.11*w,2*h,a);break
   }
   return o
 }
 function mark(type,name,x,y,z,extra={}){
   const obj={id:marks.length,type,name,x,y,z,index,...extra};
   marks.push(obj);
   if(type==='boss')actors.push({...obj,model:'wolf',size:3.8});
   if(['crystal','herb','coffer'].includes(type))put(type,x,y,z,type==='herb'?1.55:1).loot=obj.id;
   if(type==='portal'){
     put('altar',x,y,z,.79);obj.z+=.91;fx.push(obj)
   }
   if(type==='guide'||type==='shop')actors.push({...obj,model:'person'});
   return obj
 }
 function hall(id,x,y,z,size,levels=1,a=0){
   for(let j=0;j<levels;j++){put(id,x,y,z,size,a);z+=size*6.57;size*=.78}
 }
 function flag(x,y,z,l=1,tint=blue){put('pennant',x,y,z,l,0,l,l,tint)}
 function tile(x,y,top,w,d,h=1,c=ivory){put('block',x,y,top-h,w,0,d,h,c)}
 function altar(x,y,z){mark('portal','Truyền tống trận',x,y,z)}
 function patrol(x,y,z,n=1){for(let i=0;i<n;i++)actors.push({model:'person',x:x+i*4,y,z,walk:1,index})}
 function herd(x,y,id,n){for(let i=0;i<n;i++)actors.push({model:id,x:x+sin(i*4)*14,y:y+i*4.1,size:1+sin(i)*.25,index,walk:1})}
 function fort(x,y,z,a,n,l=1){
   put('arch',x,y,z,l,a);
   for(let s of [-1,1])for(let j=0;j<n;j++){
     let u=(15+j*12)*s*l,v=x+u*cos(a),b=y+u*sin(a);
     put('wall',v,b,z,l,a);
     if(j===n-1||j%8===4)hall('inn',v,b,z+12.17*l,l*1.05,2,a)
   }
 }
 function camp(x,y,z,n=10){
   for(let j=0;j<n;j++){
     const a=(j+.3)*T/n,d=46+9*sin(13*j);if(sin(a)<0&&abs(cos(a))<.31)continue;
     const u=x+d*cos(a),v=y+d*sin(a);
     put('yurt',u,v,z,.78+.37*(j%3),a-half);
     flag(u+7,v,z,.77)
   }
   put('yurt',x,y+23,z,2.04);put('watch',x+28,y-24,z,1.11);put('watch',x-28,y-24,z);
   for(let i=-5;i<=5;i++)for(let s of [-1,1]){
     put('timber',x+s*66,y+7*i,z,.38,0,.38,2.16,wood);
     if(i!==5)put('timber',x+s*66,y+7*i+3.5,z+1.17,.23,0,7,.22,wood)
   }
 }
 function village(x,y,z,n){
   for(let i=0;i<n;i++){
     const a=i*T/n,d=39+sin(7*i)*9;
     hall(i%3?'villa':'inn',x+d*cos(a),y+d*sin(a),z,.8+.36*(i%2),1+(i%5===0),a-half)
   }
 }
 function palace(x,y,z){
   tile(x,y-4,z+.12,152,142);
   tile(x,y+21,z+10.2,91,44,10.16);
   for(let side of [-1,1]){
     for(let i=0;i<5;i++)put('rail',x+side*(13+i*7),y,z+10.2,.875);
     for(let i=0;i<4;i++)hall('pavilion',x+side*61,y-42+i*18,z+.14,1.25,1,half);
     hall('court',x+side*35,y+22,z+10.2,1.61,2);
     hall('court',x+side*39,y-39,z+.14,1.62,2);
     put('urn',x+side*19,y-30,z+.13,1.88);
     put('idol',x+side*13,y-12,z+.13,2.6,PI);
     for(let i=0;i<5;i++){put('lamp',x+side*19,y-68+13*i,z+.14,1.54);flag(x+side*26,y-68+13*i,z+.14,1.39,[.81,.17,.12])}
     for(let i=0;i<4;i++)put('bloom',x+side*(76+11*sin(i)),y+18*i,z,1.6);
     for(let i=0;i<3;i++)put('bloom',x+side*(24+i*13),y+60,z+.12,1.44)
   }
   tile(x,y-7,z+5.16,17.76,12,5.04);
   tile(x,y-1.5,z+10.2,17.76,1,10.09);
   for(let i=0;i<2;i++)put('stair',x,y-25+i*12,z+.12+i*5.04,1.78,0,1,1);
   hall('court',x,y+22,z+10.2,3.34,3);
   fort(x,y-72,z,0,6,1.24);
   hall('court',x,y+82,z,1.5,2);mark('coffer','Mật điện',x,y+70,z);
   mark('shop','Tiếp kiến · Tụ Khí Đan',x-3,y+3,z+10.2,{item:2});
   for(let s of [-1,1]){
     for(let i=0;i<8;i++)put('pine',x+s*(122+8*sin(i)),y-53+i*14,z,1.85+.45*sin(i));
     for(let j=0;j<4;j++)put('bloom',x+s*(25+7*j),y-66,z+.1,1.22);
     for(let j=0;j<3;j++)hall('court',x+s*(39+j*40),y+113,z,1.87,3);
     put('pond',x+s*97,y+23,z+.09,32,0,60,1);put('span',x+s*97,y+21,z+.21,.87);for(let j=0;j<11;j++)put('herb',x+s*(97+11*sin(j*6)),y+2+3*j,z+.12,.74)}
   patrol(x-4,y-54,z+.14,3)
 }
 function city(x,y,z){
   const rnd=random(x,y);
   for(let s of [-1,1]){
     fort(x,y+244*s+72,z,0,18,1.12);
     fort(x+s*251,y+72,z,half,18,1.12);
     const u=x+s*88;
     put('pond',u,y-16,z-1.18,31,0,282,1);
     for(let j=0;j<13;j++){
       let v=y-148+21*j,t=j%2?1:-1;
       if(abs(v-y)<12||abs(v-y+112)<12||abs(v-y-72)<12)continue;
       for(let k=0;k<4;k++)put('waterlily',u+t*(10.55+2.6*cos(k*2.4+j)),v+2*k,z-1.107,1.056+.241*sin(k),k*1.157);
       if(j%3===0)put('willow',u+t*17,v,z,1.25,j)
     }
     for(let offset of [-112,0,72])put('span',u,y+offset,z+.18,1,0,1.54,.84);
     for(let a of [-1,1])for(let j=0;j<34;j++){
       const v=y-148+j*8;if(abs(v-y)<9||abs(v-y+112)<9||abs(v-y-72)<9)continue;
       put('rail',u+a*18,v,z,.995,half)
     }
     for(let i=0;i<5;i++)put('skiff',u+4*sin(i),y-139+55*i,z-1.37,.8,half).sail=true;
     for(let i=0;i<11;i++){
       const b=y-146+i*20;
       for(let a of [65,111,214])put(i%3===1?'bloom':'lamp',x+s*a,b,z,1.1+rnd()*.7)
     }
     for(let j=0;j<10;j++){
       let b=y-140+21*j;
       for(let i=0;i<5;i++){
         const a=[26,49,131,160,192][i];
         if(abs(b)<12||abs(b-y)<12||i>1&&j%4===0)continue;
         hall(['inn','villa','pavilion','inn','jade'][(i+j)%5],x+s*a+rnd()*3,b+rnd()*2,z,.88+rnd()*.31,1+(rnd()>.42),-s*half+rnd()*.16)
       }
     }
     for(let j=0;j<4;j++)hall(j%2?'inn':'court',x+s*(142+j%2*53),y+145+floor(j/2)*78,z,1.8,j===0?5:2);
     for(let i=0;i<19;i++)put('lamp',x+s*11,y-161+i*15,z,1.21);
     for(let i=0;i<5;i++)put('bloom',x+s*51,y+85+i*7,z,1+rnd())
   }
   tile(x,y-21,z+.09,28,288);tile(x,y,z+.12,140,21);
   for(let j=0;j<6;j++){
     const name=['Đan Dược Phường','Pháp Khí Các','Đấu Giá Hội','Tàng Kinh Các','Vọng Giang Lâu','Khách điếm'][j];
     mark('shop',name,x+(j%2?-15:15),y-56+floor(j/2)*43,z+.14,{item:[2,3,0,1,2,1][j]})
   }
   for(let j=0;j<4;j++)patrol(x-6,y-119+j*58,z+.16,4)
 }
 function peak(x,y,z,r,h,id,size=1){
   put('isle',x,y,z-h,r,0,r,h);
   for(let j=0;j<10;j++){
     let a=PI*j/5,v=.67+.18*cos(3*a);
     put('rock',x+.78*r*cos(a),y+.78*r*sin(a),z-h*.22,r*.241,a,r*.215,h*.206);
     if(j%2===0)put('pine',x+.79*r*cos(a),y+.79*r*sin(a),z,1.36*v)
   }
   for(let j=0;j<9;j++){
     const angle=2.4*j;
     if(sin(angle)>0)continue;
     const side=cos(angle);
     put('creeper',x+r*.94*side,y+r*.973*sin(angle),z+.03,r*.063,angle+1.571)
   }
   if(id)hall(id,x,y,z,size,2);
   for(let j=0;j<5;j++){
     const a=(j*.92+.12)*PI;
     put(j%4?'pine':'bloom',x+r*.78*cos(a),y+r*.78*sin(a),z,1.25+.6*sin(j*7))
   }
 }
 function mountain(x,y,z){
   const rnd=random(x,y);
   // Walk from the lower plaza to two terraces and a cloud bridge.
   for(let j=0;j<9;j++){
     const u=x-15,v=y-91+12*j;
     if(j>0)tile(u,v+6,z+j*5.04,9.92,12,j*5.04,stone);
     put('stair',u,v,z+5.04*j,1);
     for(let s of [-1,1])put('lamp',u+s*5,v,z+5.04*j,1.26)
   }
   const a=z+45.36;
   tile(x-15,y+29,a,46,24,46);hall('jade',x-15,y+34,a,1.31,3);
   mark('shop','Luyện Đan Đường',x-15,y+23,a,{item:2});
   put('pond',x+18,y+4,z+.26,41,0,35,1);
   for(let j=0;j<25;j++){
     const a=j*2.399;
     put('waterlily',x+18+16*cos(a),y+2+11*sin(a),z+.31,.76+.53*cos(j*9)**2,j)
   }
   for(let j=0;j<5;j++){
      put('creeper',x+9+6*j,y+10,z+38,1.7+j%2,j*.4);
      put('creeper',x-35+j*6,y+16.72,a,1.26+j*.24)
   }
   put('willow',x+41,y+4,z,1.14);
   peak(x+23,y+26,z+38,16,46,'pavilion');
   put('cascade',x+23,y+10,z+.15,18,0,1,38);
   for(let s of [-1,1])for(let j=0;j<5;j++){
      const r=2.5+.85*sin(j*5.67);
      put('rock',x+23+s*(10+2*sin(j)),y+9+cos(j),z+4*j-2,r,j,r*1.123,7.65+1.94*j)
   }
   for(let j=0;j<5;j++)put('crystal',x+18+4*cos(j),y+3*sin(j),z+.27,1.93);
   for(let s of [-1,1]){
     peak(x+s*105-15,y+25,a,32,86,'jade',1.52);
     put(s===1?'ropeway':'span',x+s*50-15,y+25,a+.12,1.51,0,1.32,1);
     mark('coffer',s===1?'Tàng Kinh Các':'Động phủ',x+s*105-15,y+10,a);
     for(let j=0;j<9;j++)put('bamboo',x+s*(29+5*rnd()),y-82+j*7,z,1.53)
   }
   peak(x,y+110,z+121,55,190,'jade',3.13);
   for(let s of [-1,1]){
     peak(x+72*s,y+126,z+94,34,136,'jade',2.15);

     put('cascade',x+67*s,y+92,z+3,16,0,1,91);

   }
   put('cascade',x+7,y+53,z+32,25,0,1,89);
   put('arch',x,y+76,z+121,1.41);
   altar(x,y+86,z+121);
   for(let i=0;i<37;i++){
     const u=x+sin(i*5.7)*(175+rnd()*292),v=y+124+cos(i*5.7)*(102+rnd()*212),h=z+48+rnd()*176,r=18+rnd()*26;
     if(abs(u-x)<157&&v<y+203||hypot(u-x+63,v-y+54)<76)continue;
     peak(u,v,h,r,i%4===0?69:h,i%3?'':'jade',r/22);
     if(i%3===0)mark('crystal','Linh tinh',u,v-r*.53,h);
     if(i%5===0)put('cascade',u,v-r,h-91,11,0,1,91);
     if(i%4===0)fx.push({x:u,y:v,z:h,index})
   }
   peak(x-63,y-54,z+88,19,54,'pavilion');
   // A sheltered grotto, with a walkable eastern entrance and a low vaulted roof.
   for(let s of [-1,1]){
      tile(x+61,y+9*s,z+7,18,5,7,stone);
      for(let j=0;j<6;j++)put('rock',x+54+j*3,y+9*s,z,4,j,3.5,7+2*sin(j));
   }
   tile(x+61,y,z+9,19,19,3,stone);
   put('rock',x+61,y,z+6,11,0,12,7);
   tile(x+52,y,z+6,3,14,6,stone);
   mark('coffer','Thạch động',x+57,y,z);
   put('crystal',x+56,y+4,z,1.18);
   mark('crystal','Thiên ngọc',x-63,y-65,z+88,{quest:8});
   put('altar',x+49,y-47,z,1.5);patrol(x+45,y-47,z+1.73,2)
 }
 function init(){
  if(marks.length)return;
  for(const [name,x,y,z,danger] of sites){
   const i=index;
   mark('guide',sites[i][6],x-(i===4?10:4),y-(i===7?31:9),z);altar(x+11,y-25,z);
   mark('shop','Thương nhân',x-(i===8?6:13),y-(i===1?9:21),z,{item:i%3});
   patrol(x-5,y-16,z,2);
   const target=[3,4,7,9,10].includes(i)?'boss':[6,11].includes(i)?'coffer':i===1?'crystal':'herb';
   if(i!==8)mark(target,({coffer:'Bảo rương',crystal:'Mạch thiết',herb:'Linh thảo',boss:['','','','Sói Đồng','Lang tướng','','','Cấm Vệ','','Thú thủ trận','Lang Vương'][i]})[target],x+(i===7?4:i===6?-10:22),y-(i===7?44:12),z+(i===7?.14:0),{quest:i});
   mark('crystal','Huyền thiết',x-32,y-21,z);
   mark('herb','Dược viên',x-(i===6?7:24),y-(i===3?16:28),z);
   if(i===2){
     for(let j=0;j<15;j++){
       const u=x+103*cos(j*1.94),v=y+102*sin(j*1.94);
       if(abs(y-v)>72||abs(x-u)>78)put(j%3?'yurt':'totem',u,v,z,.8+j%4*.3,j)
     }
     for(let j=0;j<10;j++)put('rock',x-29+j*6,y-47+5*sin(j),z,1.34+.62*sin(j));
     for(let s of [-1,1])put('idol',x+16*s,y-43,z,3.3,PI);
     camp(x,y,z,15);herd(x-94,y-38,'stag',15);
     for(let j=-6;j<=6;j++)flag(x+j*7,y-65,z);
     for(let b of [3760,4016,3536]){
       const u=river(b);
       put('ropeway',u,b,30.18,1.73,0,1.72,.91);
       for(let s of [-1,1]){put('watch',u+s*38,b+7,30);flag(u+s*38,b-5,30)}
     }
   }else if(i===3||i===9||i===10){
     for(let j=0;j<12;j++){let a=T*j/12;put('totem',x+47*cos(a),y+47*sin(a),z,1.5+sin(j)*.37,a)}
     if(i===3){camp(x-58,y,z,6);hall('court',x+14,y+34,z,2.8,2)}
     else{put('arch',x,y+26,z,1.36);put('altar',x,y+54,z,1.4);mark('coffer','Cổ tàng',x,y+54,z+1.61);herd(x-60,y-22,i===10?'wolf':'stag',9)}
     for(let s of [-1,1])put('idol',x+26*s,y-2,z,4.5,PI);
   }else if(i===4){
     fort(x,y,z,half,8,1.38);
     for(let s of [-1,1]){put('watch',x+s*54,y+11,z,2.6);put('idol',x+s*22,y-23,z,3,PI)}
   }else if(i===5){
     village(x,y,z,11);herd(x+99,y-38,'stag',8);
     for(let j=0;j<8;j++){tile(x-88,y-100+26*j,z+.11,56,22,.52,j%2?[.76,.65,.24]:green)}
     hall('jade',x+92,y+52,z,1.82,2);put('pond',x+84,y-21,z+.17,71,0,49,1);
     for(let j=0;j<18;j++){
       put('waterlily',x+88+23*sin(j*2.399),y-21+18*cos(j*2.399),z+.219,.93+.46*sin(j),j);
       if(j%5===0)put('willow',x+122,y-42+j*2.96,z,1.51,j)
     }
     put('skiff',x+83,y-23,z+.23,1.1,half);put('timber',x+57,y-21,z,21,0,5,.77,wood)
   }else if(i===6)city(x,y,z);
   else if(i===7)palace(x,y,z);
   else if(i===8)mountain(x,y,z);
   else if(i===1){fort(x,y+21,z,0,5);hall('inn',x,y+57,z,2,2);village(x-53,y-22,z,5)}
   else {hall(i===11?'jade':'pavilion',x,y+17,z,1.24,2);for(let j=0;j<20;j++)put(i?'rock':'bamboo',x+35*sin(j),y+31*cos(j),z,2+sin(j))}
   index++
  }
  // Way stations, outlying hamlets and the battlefield.
  for(const road of RangeLand.roads)for(let j=1;j<road.length;j++){
    let [u,v]=road[j-1],[a,b]=road[j],x=(u+a)/2,y=(v+b)/2,z=height(x,y);
    index=RangeLand.region(x,y);
    if(hypot(a-u,b-v)<480)continue;
    put('watch',x-9,y,z);flag(x+9,y,z);put(index===2?'yurt':'pavilion',x+14,y+5,height(x+14,y+5),1.1);
    mark('herb','Trạm dịch',x+6,y,height(x+6,y));patrol(x,y,z);
    if(index===2||index===3)herd(x-36,y-14,'stag',5)
  }
  index=2;
  for(let j=0;j<20;j++){let x=2980+56*sin(j),y=3570+65*cos(j);put(j%2?'totem':'rock',x,y,height(x,y)-3,1+j%4*.38)}
  mark('coffer','Cổ chiến trường',2980,3570,height(2980,3570));
  Estates.build({put,hall,flag,tile,collider})
 }
 return {init,marks,actors,fx,scan,hit,put,collider,hall,flag,tile,peak,fort}
}
const Provinces=makeProvince();
