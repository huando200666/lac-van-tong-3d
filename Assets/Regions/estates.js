'use strict';
// Plot coordinates are world coordinates (metres). Roads, the survey and
// the physics grid all see the same flattened foundations before streaming.
const Estates=(()=>{
 const {PI,cos,sin,abs,hypot}=Math;
 const sides=[-1,1],parks=[],east=[],clans=[],caves=[],hamlets=[];
 const chalk=[.91,.88,.77],slate=[.47,.54,.59],pine=[.33,.52,.39],ochre=[.68,.48,.32];
 const surnames='Đường Lâm Diệp Lục Tề Ngụy Hạ Thẩm Tạ Cố Tô Mộ Lôi Bạch Tống Hà Ninh Trình Ôn Tần Đỗ Vũ Từ La'.split(' ');
 // name, short link, centre, flights, hall theme, affiliated villages, retreat
 const islands=[[-740,-739,'Hứa','Tây Sa'],[-754,735,'Trác','Trường Hải'],[675,-95,'Lương','Nguyệt Bối'],[745,540,'Quách','Hải Yến']];
 const plans=[
 ['Trúc Ảnh Môn','truc-anh',1344,-256,2,'jade','Thanh Khê','Linh Trúc','Thính Vũ','U Hoàng'],
 ['Xích Nham Viện','xich-nham',2136,1000,3,'court','Hồng Diệp','Đồng Sơn','Xích Sa','Kim Thạch'],
 ['Trường Phong Bộ','truong-phong',1888,3648,2,'yurt','Tây Phong','Bạch Thảo','Tê Hà','Yên Vũ'],
 ['Kim Ô Thần Điện','kim-o',3496,5216,3,'court','Nhật Lĩnh','Vân Dương','Phù Tang','Nhật Tâm'],
 ['Hổ Lao Tông','ho-lao',4816,3320,4,'inn','An Quan','Trấn Sơn','Bạch Hổ','Thiết Phong'],
 ['Bích Thủy Các','bich-thuy',6376,1616,2,'jade','Liễu Đê','Lạc Hà','Thủy Kính','Triều Âm'],
 ['Long Khuyết Cung','long-khuyet',7120,984,4,'court','Nam Uyển','Đông Đô','Trường Minh','Phượng Tê'],
 ['Thiên Cơ Lâu','thien-co',8384,1128,3,'villa','Cơ Quan','Trầm Mộc','Huyền Vi','Quy Tinh'],
 ['Vân Kính Tiên Phủ','van-kinh',9184,4736,4,'jade','Thiên Hồ','Bạch Vân','Ngọc Tuyền','Lưu Vân'],
 ['Tinh La Đạo Viện','tinh-la',10304,6448,3,'pavilion','Cổ Tinh','Nguyệt Trì','Huyền Tinh','Bắc Đẩu'],
 ['Vạn Thú Cốc','van-thu',5344,6624,2,'villa','Ô Đằng','Linh Sơn','Tầm Hươu','Ngọa Lang'],
 ['Tịch Tuyết Am','tich-tuyet',10192,-1096,3,'jade','Lãnh Mai','Tuyết Cốc','Băng Tâm','Hàn Ngọc']
 ];
 function plot(x,y,w,d,fade,extra){
   const z=RangeLand.reserve(x,y,w,d,fade);
   const p={x,y,w,d,z,...extra};parks.push(p);return p
 }
 for(const [i,[name,key,x,y,n,style,a,b,c,d]] of plans.entries()){
   const p=plot(x,y,88,80,54,{name,key,n,style,i});
   p.top=p.z+.16+n*5.04;p.base=10-12*n-3*(n-1);east.push(p);
   for(let j=0;j<2;j++){
     const s=j*2-1,u=x+s*208,v=y+(j?104:i===7?-264:-120);
     const family=surnames[2*i+j];
     clans.push(plot(u,v,53,47,37,{i,j,family,name:family+' gia · '+(j?b:a),style}));
     caves.push(plot(x+s*144,y-s*(i===3&&!j?284:200),29,30,36,{i,j,name:'Động '+(j?d:c)}))
   }
 }
 // Fill long, empty stretches between countries, keeping existing courier stops,
 // rivers and fortifications clear. No per-frame generation.
 for(const road of RangeLand.roads)for(let j=1;j<road.length;j++){
   const [a,b]=road[j-1],[u,v]=road[j],d=hypot(u-a,v-b),count=Math.floor(d/360);
   for(let k=1;k<=count;k++){
     const t=k/(count+1),s=(j+k)%2?108:-108;
     const x=Math.round((a+(u-a)*t-s*(v-b)/d)/8)*8,y=Math.round((b+(v-b)*t+s*(u-a)/d)/8)*8;
     if(x<1040||x>11560||y>7020||y< -1570||abs(x-7744)<590&&abs(y-1432)<590||
       y>1920&&y<5640&&abs(x-RangeLand.river(y))<170||hypot(x-2800,y-3336)<380||
       parks.some(p=>abs(x-p.x)<p.w+118&&abs(y-p.y)<p.d+118)||
       RangeLand.sites.some(([,X,Y],i)=>hypot(x-X,y-Y)<(i===8?552:255)))continue;
     hamlets.push(plot(x,y,37,33,37,{i:RangeLand.region(x,y),j:hamlets.length}))
   }
 }
 function build({put,hall,flag,tile,collider}){
   const stairs=(x,y,z,w)=>put('stair',x,y,z,w,0,1,1);
   for(const {i,x,y,z,n,style,base,top} of east){
     const tint=[pine,ochre,[.17,.35,.8],[.86,.47,.07],slate,[.29,.76,.73],[.77,.19,.13],ochre,[.41,.84,.78],[.52,.26,.79],pine,[.54,.69,.86]][i];
     const h=z+.16,w=[71,79,96,76,92,65,103,79,76,88,72,58][i];
     const court=(id,u,v,size,levels=1,a=0)=>hall(id,x+u,y+v,top,size,levels,a);
     const yard=(id,u,v,size,levels=1,a=0)=>hall(id,x+u,y+v,h,size,levels,a);
     const lamp=(u,v,H=h,l=1)=>put('lamp',x+u,y+v,H,l);
     const tree=(id,u,v,H=h,l=1.7)=>put(id,x+u,y+v,H,l,u);
     const post=(u,v,H=h,l=1.5)=>flag(x+u,y+v,H,l,tint);
     // Central avenue and side arena share the same level. All flights are
     // built from real 24-tread stair meshes with intermediate landings.
     tile(x,y-30,h,152,80,.95,[.75,.72,.63]);
     tile(x,y+36,top,w,52,top-z+2,i===4||i===7?slate:chalk);
     tile(x,y+36,top-.63,w+1.25,53,.82,i===6?ochre:slate);
     // Graduated stone courses, glazed insets and merlons on the retaining wall.
     for(const s of sides){
       const count=Math.floor((w*.5-10)/6);
       for(let j=0;j<count;j++){
         const u=x+s*(w*.5-j*6-1.15);
         if((i===8||i===5)&&abs(abs(u-x)-24)<7)continue;
         tile(u,y+9.74,top+.36,1.18,1.8,top-z+1.2,slate);
         tile(u,y+9.74,top+.54,1.57,2.15,.31,ochre);
         if(j%2===0)lamp(u-x,9.7,top+.55,.85);
         if(j+1<count){
           const a=u-3*s;
           tile(a,y+9.94,top-1.2,3.9,.35,top-h-2.9,tint);
           tile(a,y+9.61,top-1.15,4.25,.58,.45,ochre);
           tile(a,y+9.61,h+2.15,4.25,.58,.45,ochre)
         }
       }
     }
     for(let k=0;k<n;k++){
       const start=y+base+15*k,level=h+5.04*k;
       const width=(i===6?2.4:i===11?.88:1.52)-.082*k;
       stairs(x,start,level,width);
       if(k+1<n)tile(x,start+13.5,level+5.04,width*10+1,3,level+5.04-z,slate);
       for(const s of sides){
         // Landing buttresses, post lamps and banners alternate up the hill.
         const u=s*(width*5+1.1);
         tile(x+u,start+6,level+4.48,2.18,12,level+4.48-z,slate);
         lamp(u,start-y+9,level+4.48,1.05);
         post(u,start-y+1,level+4.48,1.1);
       }
     }
     if(i===2||i===10){for(const s of sides)put('totem',x+s*10,y-60,h,1.75)}
     else if(i===5||i===9){for(const s of sides)yard('pavilion',s*16,-59,1.35)}
     else put('arch',x,y-60,h,i===6?1.54:1.1);
     for(const s of sides){
       for(let j=0;j<5;j++)put('rail',x+s*(w/2-.22),y+15+j*8,top,1,PI/2);
       for(let j=0;j<3;j++){lamp(s*13.7,-64+j*8);post(s*16,-65+j*8)}
       for(let j=0;j<6;j++){
         const u=s*(39+6*sin(j*4)),v=-62+j*7.3;
         tree([0,5,8].includes(i)?'bamboo':i===2?'rock':j%3?'pine':'bloom',u,v,h,1.23+.3*cos(j)+i%3*.43)
       }
       for(let j=0;j<5;j++)tree(j%2?'pine':'bloom',s*(w/2-5),21+j*8,top,1.38);
       lamp(s*8.7,15,top,1.2);post(s*11,23,top,1.54);
       for(let j=0;j<4;j++){
         const a=s*(.72+j*.54);
         lamp(-55+16*sin(a),-25+16*cos(a),h,1.23)
       }
     }
     // Separate compositions, including silhouettes, forecourts and skyline.
     switch(i){
      case 0: // Bamboo cloister
       court('jade',0,39,2.44,2);
       for(const s of sides){
        court('pavilion',s*23,34,1.41,1,PI/2);
        for(let j=0;j<7;j++)tree('bamboo',s*(18+sin(j)*3),-35+6*j,h,2.12);
        yard('villa',s*28,-6,1.4)
       }
       break;
      case 1: // Cliff forge and copper stacks
       court('court',-8,42,2.69,2);court('inn',21,36,1.47,4);
       for(let j=0;j<4;j++){
         const u=18+j*11;
         put('urn',x+u,y-16,h,2.2);
         tile(x+u,y-4,h+13+j*2.4,6,6,13+j*2.4,slate);
         put('urn',x+u,y-4,h+13+j*2.4,2.17)
       }
       yard('watch',-26,-8,1.68);yard('inn',-26,-31,1.49);
       break;
      case 2: // Encampment
       put('yurt',x,y+38,top,3.06);
       for(const s of sides){
         put('yurt',x+s*27,y+27,top,1.56);
         for(let j=0;j<3;j++)put('yurt',x+s*(20+16*j),y-4-(j%2)*7,h,1.31);
         for(let j=0;j<5;j++)post(s*22,-34-j*7,h,1.8)
       }
       break;
      case 3: // Temple of the sun
       court('court',0,42,2.47,4);
       for(let j=0;j<11;j++){
         const a=(j-5)*.41;
         put('totem',x+27*sin(a),y+35+21*cos(a),top,1.3+1.8*cos(a))
       }
       for(const s of sides){put('idol',x+s*24,y-26,h,3.47,PI);put('yurt',x+s*28,y-5,h,1.68)}
       break;
      case 4: // Fort
       court('inn',0,40,2.52,2);
       for(const s of sides){
         for(let j=0;j<4;j++)put('wall',x+s*(17+j*12),y-61,h,1);
         put('watch',x+s*65,y-60,h,2.39);
         court('court',s*29,25,1.55,3);
         put('watch',x+s*26,y-20,h,2.4)
       }
       break;
      case 5: // Water gardens
       court('jade',0,45,2.37);court('pavilion',-19,23,1.19,2);
       for(const s of sides){
         const u=x+s*25;
         put('pond',u,y-18,h+.045,23,0,46,1);
         for(let j=0;j<12;j++)put('waterlily',u+8*sin(j*4),y-18+18*cos(j*2.6),h+.1,.96,j);
         for(let j=0;j<4;j++)tree('willow',s*35,-35+11*j,h,1.42);
         put('cascade',u,y+9.5,h+.1,12,0,1,top-h);
         yard('pavilion',s*26,-48,1.53)
       }
       break;
      case 6: // Imperial triad, galleries and two ceremonial gates
       court('court',0,42,3.26,3);
       for(const s of sides){
         court('court',s*33,36,1.67,2);
         yard('pavilion',s*28,-23,1.84,2,PI/2);
         put('arch',x+s*28,y-60,h,1);
         for(let j=0;j<4;j++)put('urn',x+s*18,y-44+11*j,h,1.42)
       }
       break;
      case 7: // Observatory
       court('villa',0,43,2.26,6);
       for(const s of sides){
         court('pavilion',s*24,23,1.42,3);
         yard('inn',s*25,-36,1.74,3);
         for(let j=0;j<3;j++)yard('pavilion',s*(18+14*j),-6,1.04)
       }
       break;
      case 8: // Hanging halls and cataracts
       court('jade',0,41,2.48,3);
       for(const s of sides){
         court('jade',s*24,25,1.18,2);
         for(let j=0;j<3;j++){
           const u=x+s*(23+j*17),v=y-13+12*j,r=9+j*2,H=top+9+j*7;
           put('isle',u,v,H-21,r,0,r,21);hall(j?'jade':'pavilion',u,v,H,r*.106,2);
           put('cascade',u,v-r*.83,h,6+j*2,0,1,H-h);
           put('pond',u,v-r,h+.07,15+j*3,0,13,1)
         }
       }
       break;
      case 9: // Constellation court
       court('pavilion',0,39,2.17,3);
       for(let j=0;j<8;j++){
         const a=j*PI/4;
         put('crystal',x+30*cos(a),y+36+18*sin(a),top,3.6,a,3.6,7+j%3*3);
         if(j!==2&&j!==6)put('totem',x+29*cos(a),y-17+23*sin(a),h,1+j%3*.57)
       }
       break;
      case 10: // Shrine of the pack
       court('villa',0,42,2.64,2);
       for(const s of sides){
         for(let j=0;j<4;j++)put('idol',x+s*19,y-48+j*14,h,1.8+.24*j,PI);
         put('watch',x+s*28,y-40,h,1.69);
         put('yurt',x+s*28,y-16,h,1.34);
         court('pavilion',s*22,21,1.4)
       }
       break;
      case 11: // Glacier
       court('jade',0,39,2.19,2);
       for(const s of sides)for(let j=0;j<7;j++){
         const u=s*(16+j*3),v=-35+6*j;
         put('rock',x+u,y+v,h,4,j,4,7+.6*j,[.69,.86,1]);
         put('crystal',x+u,y+v,h+3,3,j,2,9+5*sin(j))
       }
       break
     }
     if(i!==4){
       yard('pavilion',54,-52,1.57);yard('villa',58,-34,1.38,1+i%2)
     }
     for(let j=0;j<3;j++)tree(j%2?'pine':'bloom',64,-18+j*11,h,1.72);
   }
   // Each compound has a raised ancestral hall and a residential courtyard.
   for(const {x,y,z,i,j,style} of clans){
     const h=z+.13,steppe=i===2||i===3||i===10;
     tile(x,y,h,84,77,.76,j?chalk:[.72,.69,.61]);
     tile(x,y+24,h+5.04,47,28,6,j?slate:chalk);stairs(x,y-2,h,.86);
     const home=steppe?'yurt':j?'inn':style;
     hall(home,x,y+24,h+5.04,1.8,steppe?1:j+1);
     if(!steppe)put('arch',x,y-34,h,.69);
     for(const s of sides){
       for(let k=0;k<2+j;k++)hall(steppe?'yurt':j?'villa':'pavilion',x+s*(19+12*(k%2)),y-24+15*k,h,1.14,1,PI/2);
       put('lamp',x+6*s,y-5,h);flag(x+7*s,y-28,h,1.17);
       for(let k=0;k<4;k++)put(k%2?'pine':'bloom',x+s*(34+sin(k)*3),y+6+9*k,h,1.4,k)
     }
   }
   // Stone grottoes: the roof and walls have separate volumes. The aisle is
   // genuinely hollow from the south entrance to the cultivation cushion.
   for(const {x,y,z,j} of caves){
     const h=z+.1;
     tile(x,y+2,h,26,32,.77,slate);
     for(const s of sides){
       tile(x+9*s,y+4,h+9,5,24,10,slate);
       tile(x+5.1*s,y-7,h+8,3.5,4,8,slate);
       for(let k=0;k<6;k++)put('rock',x+s*(11.7+cos(k)),y-9+5*k,h-1,5.1,k,5.7,9+2.5*sin(k));
       put('crystal',x+s*5.2,y+6,h,1.45,0,1.51,2.61);
       put('lamp',x+s*4.9,y-11,h,.84);
       put(j?'bamboo':'pine',x+s*16,y-11,h,1.63);
       put('rock',x+s*6,y-8,h+7,6.58,0,5.7,4.8);
       put('creeper',x+s*5,y-10,h+6.6,2)
     }
     tile(x,y+15,h+9,17,3,9,slate);tile(x,y+3,h+9,23,24,2,slate);
     put('rock',x,y+3,h+8,15,0,14,7);put('pine',x+3,y+4,h+12,1.3);
     put('altar',x,y+6,h,.38)
   }
   for(const {x,y,z,i,j} of hamlets){
     const steppe=i===2||i===3,home=steppe?'yurt':i===8?'jade':j%3?'inn':'villa';
     tile(x,y,z+.11,58,49,.65,j%2?chalk:[.7,.68,.55]);
     hall(home,x+1,y+12,z+.11,1.59,steppe?1:1+j%2);
     for(const s of sides){
       hall(steppe?'yurt':s===1?'villa':'pavilion',x+18*s,y+(j%3-1)*s*6,z+.11,1.23,1,PI/2);
       put('lamp',x+6*s,y-12,z+.11);put('rail',x+13*s,y-20,z+.11);
       put(j%3?'bloom':'willow',x+22*s,y-15,z+.11,1.51)
     }
     if(!(j%3))put('watch',x-21,y+16,z+.11,1.05)
   }
 }
 return {islands,east,clans,caves,hamlets,build}
})();
