'use strict';
// Travellers are simulated in the trade ledger, outside the combat AI.
// One slot per traveller per market cycle. Only the current two delegates
// need poses. Their stable IDs address the same records across all regions.
const Caravans=(()=>{
 const count=2000,width=5,span=90,perHub=400;
 const {floor,min,max,sin,cos,hypot}=Math;
 const surnames='Phan Lục Phùng Đinh Hồ Tạ Lưu Trần La Dương Khúc Từ Văn Ngụy Đàm Ôn Giang Mục Vân Đường'.split(' ');
 const middle='Thế Liên Duy Sơ Hoài Tâm Thanh Chiêu Ngọc Huyền'.split(' ');
 const last='Thu Dung Du Lâm Phong Châu Sinh Thần Nhiên Trì'.split(' ');
 const jobs=['Thợ rèn','Dược sư','Đan sư','Thương khách','Hộ tiêu'];
 const aims=['Mở lò rèn','Lập vườn thuốc','Tìm chân truyền','Mở hiệu buôn','Lập tiêu cục'];
 const goods=['huyền thiết','linh thảo','Tụ Khí Đan'];
 const seed=i=>(Math.imul(i+167,2654435761)>>>0);
 const job=i=>(seed(i)>>>14)%5;
 const name=i=>surnames[i%20]+' '+middle[floor(i/20)%10]+' '+last[floor(i/200)];
 const item=i=>job(i)<3?job(i):seed(i)%3;
 const state=new Uint8Array(count*width); // funds, stock, progress, renown, rapport
 let next=0,encoded='',deals=0;
 function reset(){
   for(let i=0;i<count;i++){
      const j=i*width;
      state[j]=10+seed(i)%41;state[j+1]=1+(seed(i)>>>8)%4;
      state[j+2]=(seed(i)>>>16)%21;state[j+3]=state[j+4]=0
   }
   next=0;deals=0;encoded=''
 }
 reset();
 function save(){
   if(!encoded)encoded=btoa(String.fromCharCode(...state));
   return {v:1,next,deals,people:encoded}
 }
 function load(o,elapsed){
   reset();next=floor(elapsed*count/span);
   if(!o)return;
   if(o.v!==1)throw Error('Unknown caravan save');
   if(typeof o.people!=='string'||o.people.length!==4*Math.ceil(state.length/3))throw Error('Incomplete caravan save');
   const raw=atob(o.people);
   if(raw.length!==state.length)throw Error('Incomplete traveller record');
   for(let j=0;j<raw.length;j++)state[j]=raw.charCodeAt(j);
   if(Number.isInteger(o.next)&&o.next>=0&&o.next<=count)next=o.next;
   if(Number.isSafeInteger(o.deals)&&o.deals>=0)deals=o.deals
 }
 // The mortal road rotates between four markets. Spirit merchants stay
 // upstairs. The permutation visits everyone exactly once each cycle.
 const hub=(i,c)=>i>=4*perHub?4:(floor(i/perHub)+c)%4;
 function tick(d){
   const c=d.cycle,stop=min(count,floor(d.elapsed*count/span));
   if(stop===next)return;
   while(next<stop){
     const i=(next++*977+13)%count,j=i*width,g=hub(i,c),k=item(i),stock=d.stock[g];
     const ask=Exchange.price(k,g),trade=(seed(i)>>>12)%80===c%80;
     let money=state[j],cargo=state[j+1],xp=state[j+2];
     if(trade&&cargo&&stock[k]<8&&d.cash[g]>=ask-2&&money+ask-2<=255){
        money+=ask-2;cargo--;stock[k]++;d.cash[g]-=ask-2;deals++;xp+=3
     }else if(trade&&cargo<3&&stock[k]>2&&money>=ask&&d.cash[g]+ask<=5000){
        money-=ask;cargo++;stock[k]--;d.cash[g]+=ask;deals++;xp+=2
     }else if(!cargo||money<6){
        // Work at the home workshop between visits.
        money=min(255,money+2);cargo=min(6,cargo+1);xp++
     }else if(job(i)<3||money>35){
        money-=2;cargo--;xp+=2+(seed(i)+c)%3
     }else{
        cargo--;money=min(255,money+4);xp++
     }
     if(xp>=30&&state[j+3]<9){xp-=30;state[j+3]++}
     state[j]=money;state[j+1]=cargo;state[j+2]=min(30,xp)
   }
   encoded='';
   if(stop===count)next=0
 }
 function guests(g=Exchange.local()){
   const d=Exchange.data,c=d.cycle,shift=floor(d.elapsed/30);
   const base=perHub*(g===4?4:(4+g-c%4)%4);
   return [0,1].map(n=>{
     const i=base+((c*6+shift*2+n)*73+17)%perHub,j=i*width;
     return {i,id:'road-'+i,name:name(i),job:job(i),k:item(i),cash:state[j],stock:state[j+1],
        xp:state[j+2],stars:state[j+3],trust:state[j+4]}
   })
 }
 const quote=(v,sell)=>sell?max(1,Exchange.price(v.k)-2):max(2,Exchange.price(v.k)+1-min(2,floor(v.trust/2)));
 function handle(cmd){
   const m=/^(offer|supply)(\d{1,4})$/.exec(cmd);
   if(!m||!Exchange.atStall())return 'Hãy tới phường thị';
   const v=guests().find(o=>o.i===Number(m[2]));
   if(!v)return 'Khách đã lên đường';
   const sell=m[1]==='supply',cost=quote(v,sell),p=market.player,j=width*v.i;
   if(sell?(!p.bag[v.k]||v.cash<cost||v.stock>=6):(!v.stock||p.money<cost||v.cash+cost>255))return 'Không đủ linh thạch, hàng hoặc chỗ trống';
   const n=sell?1:-1;
   p.money+=cost*n;state[j]-=cost*n;p.bag[v.k]-=n;state[j+1]+=n;
   state[j+4]=min(8,v.trust+1);encoded='';
   return (sell?'Đã bán ':'Đã mua ')+goods[v.k]+' · '+v.name+' · '+cost+' linh thạch'
 }
 function panel(btn,nav){
   const g=Exchange.local(),d=Exchange.data;
   let s='<h3>Khách thương · '+Exchange.region[g]+'</h3><small>Đoàn đổi khách sau '+Math.ceil(30-d.elapsed%30)+' giây. Mỗi hai lần giao dịch với cùng một người giảm một linh thạch khi mua, tối đa hai.</small>';
   if(!Exchange.atStall())return s+'<p>Đến quầy Thanh Khê, phủ gia tộc, bến Thiên Tinh Thành hoặc một phường thị Thiên Uyên.</p>';
   for(const v of guests(g)){
      s+='<h3>'+v.name+' · '+jobs[v.job]+'</h3><small>'+aims[v.job]+' · Bậc '+v.stars+' · '+v.xp+'/30 · Tín nhiệm '+v.trust+'/8</small>'+
         '<p>'+v.cash+' linh thạch · '+v.stock+'/6 '+goods[v.k]+' · '+(g===4?'Lưu lại Linh Giới':'Chặng sau đến '+Exchange.region[(g+1)%4])+'</p>'+
         nav([btn('offer'+v.i,'Mua · '+quote(v,false)),btn('supply'+v.i,'Bán · '+quote(v,true))])
   }
   return s+'<small>Toàn tuyến · '+deals+' giao dịch giữa khách thương và kho vùng.</small>'
 }
 const figures=[0,1].map(()=>({group:{color:[.71,.46,.2]},life:{walking:true}}));
 const colors=[[.89,.38,.16],[.21,.73,.4],[.51,.47,.93],[.86,.64,.26],[.33,.64,.85]];
 function draw(t,h,monk){
   if(Fate.data.step<3||film)return;
   const anchor=Exchange.stall();if(!anchor)return;
   const pair=guests();
   for(let n=0;n<2;n++){
     const v=pair[n],m=figures[n],u=.49*t+n*2.9,side=n?1:-1;
     const a=anchor.x+side*1.48,b=anchor.y-2.4+2.3*sin(u);
     const floorZ=surface(a,b,anchor.z+1.3);
     if(floorZ==null||Math.abs(floorZ-anchor.z)>2.8)continue;
     m.n=v.i;m.rank=min(4,v.stars);m.group.color=colors[v.job];
     m.life.walking=Math.abs(cos(u))>.18;
     monk(m,[a,b,floorZ+.03],1,Math.atan2(side*.22,cos(u)),0,0)
   }
 }
 return {count,save,load,guests,tick,handle,panel,draw,get deals(){return deals}}
})();
