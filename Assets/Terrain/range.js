// Metres east, north, up. One lattice for streaming, survey chart and contact queries.
const RangeLand=(()=>{
 const {sin,cos,abs,min,max,floor,hypot,sqrt}=Math,edge=816,step=8,chunk=160;
 const sites=[
 ['Đông Lĩnh',952,-136,-31,1,'Mở lối qua rừng trúc','Tiêu Hạ'],
 ['Biên cảnh Thiên Nam',1792,1192,38,2,'Tìm quặng cho quân trấn ải','Vệ Trì'],
 ['Mộ Lan Thảo Nguyên',2320,3760,30,2,'Hái linh dược cho đàn thú','A Lam'],
 ['Mộ Lan Thánh Điện',3072,5000,108,4,'Dẹp Sói Đồng bên thánh đàn','Tế tư Hạc'],
 ['Thiên Môn Quan',4896,3808,122,4,'Tuần tra lũy phía đông','Mạnh Du'],
 ['Đại Tấn Ngoại Thành',6576,2072,26,2,'Tìm linh dược ven làng','Hứa An'],
 ['Đại Tấn Hoàng Thành',7744,1352,26,3,'Tìm rương hàng thất lạc','Lưu Việt'],
 ['Đại Tấn Hoàng Cung',7744,1568,26,5,'Phá ấn của Cấm Vệ','Tần Kính'],
 ['Thiên Vân Tiên Sơn',8592,4904,148,5,'Thu ngọc trên đảo treo','Vân Thanh'],
 ['Thượng Cổ Bí Cảnh',10120,6024,95,6,'Dẹp thú giữ cửa bí cảnh','Sơ Ảnh'],
 ['Linh Thú Sơn Mạch',5184,6184,74,5,'Trấn áp Lang Vương','Linh Tố'],
 ['Vô Danh Cốc',10552,-784,24,4,'Tìm bảo rương trong hoang cốc','Mặc Nhiên']
 ];
 const pts=sites.map(s=>s.slice(1,4)),roads=[
 [0,[1264,264,18],1,[2040,2064,46],[1936,2880,34],2,3,[3984,4544,84],4,[5560,3048,56],5,[7184,1560,26],[7408,1352,26],6,7,[8064,2280,55],[7984,3352,91],[8720,4112,129],8,9],
 [2,[3552,3424,32],4], [3,[3744,6000,82],10,9], [6,[8480,864,42],[9224,64,65],11],[4,[6600,3960,66],8]
 ].map(r=>r.map(p=>pts[p]||p)),segments=[];
 for(const r of roads)for(let j=1;j<r.length;j++){
   const [a,b,h]=r[j-1],[x,y,z]=r[j],dx=x-a,dy=y-b;
   segments.push([a,b,h,dx,dy,z-h,1/(dx*dx+dy*dy),min(x,a)-66,max(x,a)+66,min(y,b)-66,max(y,b)+66])
 }
 const clamp=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k;
 function s(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
 const river=y=>2496+68*sin((y-3760)*.005)+39*sin((y-3760)*.011);
 function region(x,y){
   if(abs(x-7744)<175&&y>1414&&y<1712)return 7;
   let k=0,m=Infinity;
   for(let i=0;i<sites.length;i++){const p=sites[i],d=(x-p[1])**2+(y-p[2])**2;if(m>d){k=i;m=d}}
   return k
 }
 // Foundations have a flat core and a smooth shoulder. Index them by chunk
 // so distant estates never add work to a ground contact or a terrain vertex.
 const pads=new Map(), padKey=(x,y)=>floor(x/chunk)+256*floor(y/chunk);
 function reserve(x,y,w,d,shoulder){
   const z=Math.round(sample(x,y)[0]*8)/8;
   const pad={x,y,w,d,z,shoulder};
   for(let a=floor((x-w-shoulder)/chunk);a<=floor((x+w+shoulder)/chunk);a++)
    for(let b=floor((y-d-shoulder)/chunk);b<=floor((y+d+shoulder)/chunk);b++){
     const k=a+256*b;if(!pads.has(k))pads.set(k,[]);
     pads.get(k).push(pad)
    }
   cache.clear();
   return z
 }
 function reserved(x,y){
   const group=pads.get(padKey(x,y));
   return group&&group.some(p=>abs(x-p.x)<p.w+3&&abs(y-p.y)<p.d+3)
 }
 function sample(x,y){
   const i=region(x,y),p=sites[i],d=hypot(x-p[1],y-p[2]),steppe=s(1750,2700,y)*s(5770,4940,y)*s(4610,3810,x);
   let road=100,level=0;
   for(let j=0;j<segments.length;j++){
     const e=segments[j];if(x<e[7]||x>e[8]||y<e[9]||y>e[10])continue;
     const a=x-e[0],b=y-e[1],t=clamp((a*e[3]+b*e[4])*e[6]),ds=(a-e[3]*t)**2+(b-e[4]*t)**2;
     if(ds<road*road){road=sqrt(ds);level=e[2]+t*e[5]}
   }
   const high=s(5800,7100,y)+s(4200,4750,y)*s(6820,8200,x)*s(10700,9430,x);
   const f=sin(x*.007+y*.003)*cos(y*.009)+.44*sin(x*.014-y*.018)+.28*sin(x*.032+y*.023)+.106*cos(x*.055-y*.081);
   const ridge=abs(sin(x*.004+2*cos(y*.002))*cos(y*.0045));
   let h=32+f*mix(17,7,steppe)+(1-steppe*.86)*(46+high*106)*ridge**2;
   h+=max(0,1-abs(x-4896)/400)*(106+67*ridge);
   h+=s(0,1,max((x-11200)/650,(y-6830)/580,(-y-1440)/550))*(135+83*ridge);
   h=mix(h,level,s(62,11,road));
   const r=[46,105,128,132,152,150,100,105,100,93,86,73][i];
   h=mix(h,p[3],s(r+184,r,d));
   if(x<1420)h=mix(y<=192?-52.5:.29,h,s(edge,edge+180,x));
   if(i===0)h=mix(h,-31,s(109,51,d));
   const city=max(abs(x-7744),abs(y-1432)*1.03),mr=abs(x-river(y)),ml=hypot((x-2800)*.72,y-3336);
   h=mix(h,26,s(530,347,city));
   let water=0;
   if(y>=1992&&y<=5480&&mr<105||ml<179){
     const k=min(mr,ml*.23),t=ml<179?1:min(s(1992,2140,y),s(5480,5260,y));
     h=mix(h,30-5*s(27,12,k),s(94,34,k)*t);water=k<23&&t>.94?28.54:0
   }
   // Canal loops round the central avenue. Three pairs of bridges span the parallel reaches.
   const canal=max(abs(abs(x-7744)-88),abs(y-1336)-128);
   if(canal<=16){h=26-4*s(16,8,canal);water=canal<16?24.81:0}
   const group=pads.get(padKey(x,y));
   if(group)for(const p of group){
     const t=max(abs(x-p.x)-p.w,abs(y-p.y)-p.d);
     if(t<p.shoulder)h=mix(h,p.z,s(p.shoulder,0,t))
   }
   let turf=steppe*.84+.21*sin(x*.024)*cos(y*.033)+.06*f;
   return [h,1-s(2,10,road),turf,water]
 }
 const cache=new Map();
 function cell(x,y){
   const key=x+y*32768;
   let q=cache.get(key);
   if(!q){q=sample(x,y);if(cache.size>68000)cache.clear();cache.set(key,q)}
   return q
 }
 function height(x,y){
   let a=floor(x/step)*step,b=floor(y/step)*step,u=(x-a)/step,v=(y-b)/step;
   let h=cell(a,b)[0],k=cell(a+step,b+step)[0];
   return u>v?h*(1-u)+k*v+cell(a+step,b)[0]*(u-v):h*(1-v)+k*u+cell(a,b+step)[0]*(v-u)
 }
 function random(x,y){let i=(x*137+y*677+76123)|0;return ()=>((i=Math.imul(1664525,i)+1013904223>>>0)/4294967296)}
 return {reserve,reserved,edge,chunk,step,sites,roads,river,s,region,sample,cell,height,random}
})();
