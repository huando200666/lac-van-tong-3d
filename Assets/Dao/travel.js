'use strict';
// Persist stable IDs, animal bonds and the contents of each hold. Never
// persist directions, world coordinates or an attack in another realm.
const Travel=(()=>{
 const {min,max,round,ceil,floor,abs,hypot,sin,cos,PI}=Math;
 const inks=[[.45,.84,1],[.3,1,.75],[1,.44,.18],[.68,.9,1],[.77,.55,1],[.43,.71,1],[1,.78,.34],[.42,.99,.92]];
 const list=[
  ['Phi kiếm nhập môn',2,0,1.09,139],['Thanh Ngọc Linh Kiếm',2,18,1.18,176],
  ['Hỏa Diễm Phi Kiếm',2,28,1.25,184],['Băng Tinh Phi Kiếm',3,34,1.29,234],
  ['Lôi Đình Phi Kiếm',3,44,1.49,262],['Vô Ảnh Phi Kiếm',4,56,1.57,310],
  ['Cổ Kiếm',5,74,1.45,411],['Thất Tinh Kiếm Trận',6,92,1.73,448],
  ['Thuyền gỗ phàm nhân',2,12,1.05,114],['Linh chu cá nhân',2,22,1.23,193],
  ['Phi thuyền thương hội',2,32,1.24,206],['Du thuyền tông môn',3,44,1.34,265],
  ['Phi thuyền chiến đấu',3,56,1.42,297],['Vân chu',4,68,1.62,362],
  ['Long hình tiên chu',5,86,1.69,419],['Cổ đại chiến thuyền',6,113,1.61,448],
  // Habitat is a world landmark, never the last-selected map button.
  ['Linh hạc',1,1,1.12,166,1,24,'Hiền lành','Cam Lộ','Hồi sinh lực'],
  ['Thanh phong hồ',2,1,1.27,192,5,9,'Tinh nghịch','Phong Phược','Làm chậm'],
  ['Huyền lộc',2,2,1.21,212,7,8,'Điềm tĩnh','Mộc Tâm','Hồi linh lực'],
  ['Lôi báo',3,2,1.46,263,2,10,'Hiếu chiến','Lôi Kích','Gây choáng'],
  ['Hỏa vũ điểu',3,2,1.39,309,3,11,'Kiêu hãnh','Phượng Hỏa','Thiêu đốt'],
  ['Băng linh lang',4,3,1.38,369,8,28,'Cảnh giác','Băng Nha','Đóng băng'],
  ['Ngọc giác thú',5,3,1.51,406,6,30,'Trầm ổn','Ngọc Thuẫn','Dựng hộ thuẫn'],
  ['Vân long',6,4,1.68,448,9,33,'Uy nghiêm','Vân Lôi','Sét đánh lan']
 ].map(([name,gate,price,speed,top,rig,place,temper,art,gift],id)=>({
   id,name,gate,price,speed,top,rig,place,temper,art,gift,group:floor(id/8),i:id%8,color:inks[id%8]
 }));
 const d={v:1,items:{},guest:null,ride:-1,pet:-1,deliveries:0,stock:[2,2],cool:0};
 const clamp=(v,n)=>Number.isFinite(v)?min(n,max(0,v)):0;
 const valid=i=>Number.isInteger(i)&&list[i]&&d.items[i]&&Relics.can(list[i].gate);
 const current=()=>list[d.ride],friend=()=>list[d.pet],record=o=>d.items[o.id];
 const maxWear=r=>60+r.level*15;
 const cap=o=>o.id===10?12+4*record(o).level:4+o.i+3*record(o).level;
 function restore(raw){
   if(!Fate.mode||!raw||raw.v!==1)return;
   for(const o of list){
     const r=raw.items?.[o.id];if(!r||typeof r!=='object')continue;
     const k=d.items[o.id]={level:floor(clamp(r.level,3))};
     if(o.group===1){
       k.fuel=clamp(r.fuel,180);k.wear=clamp(r.wear,maxWear(k));k.freight=r.freight===1||r.freight===0?r.freight:-1;
       k.miles=k.freight<0?0:clamp(r.miles,5000);
       k.ore=floor(clamp(r.ore,cap(o)));k.herb=floor(clamp(r.herb,cap(o)-k.ore));
     }
     if(o.group===2){k.bond=clamp(r.bond,100);k.xp=clamp(r.xp,120)}
   }
   const g=raw.guest;
   if(g&&valid(g.ship)&&list[g.ship].group===1&&typeof g.id==='string'&&g.id.length<=60&&Number.isInteger(g.gen)&&g.gen>=0){
     d.guest={id:g.id,gen:g.gen,ship:g.ship}
   }
   d.pet=valid(raw.pet)&&raw.pet>=16?raw.pet:-1;
   d.ride=valid(raw.ride)&&(raw.ride<16||raw.ride===d.pet)?raw.ride:-1;
   d.deliveries=floor(clamp(raw.deliveries,99999));d.cool=clamp(raw.cool,10);
   d.stock=d.stock.map((v,i)=>floor(clamp(raw.stock?.[i]??v,5)))
 }
 const distance=p=>hypot(hero.p[0]-p[0],hero.p[1]-p[1],hero.p[2]-p[2]);
 function point(index){
   if(Spirit.active||offshore!==marine(index))return;
   const [x,y,z]=positions[index];
   return [x,y,z??surface(x,y,120)??0]
 }
 const near=(i,range)=>{const p=point(i);return !!p&&distance(p)<range};
 const dock=()=>near(12,90)?0:near(26,78)?1:-1;
 const upkeep=o=>o.id===9?48:o.id===8?40:o.id===12||o.id===15?22:30;
 const ward=o=>min(.52,.08+(Chronicle.benefit('seal',0)?.06:0)+(o.id===12||o.id===15?.2:o.i*.018)+record(o).level*.044);
 const mpRate=o=>[3,3.2,4.1,3.3,4.7,4.4,3.4,5.3][o.i]*(Chronicle.benefit('bell',0)?.85:1);
 const fee=o=>(o.id===10?48:36)+(Chronicle.benefit('oath',0)?8:0);
 const ceiling=o=>min(462,o.top+max(0,Relics.rank()-15)*4+record(o).level*8);
 const multiplier=o=>o.speed*(1+record(o).level*.05+max(0,Relics.rank()-15)*.003);
 const slots=o=>record(o).ore+record(o).herb;
 // The passenger keeps their stable id and home. Suspend their local copy
 // during the trip. A successor cannot inherit a ticket or its trust.
 let seated=null;
 function guest(){
   const g=d.guest;if(!g||Spirit.active)return;
   const m=Society.find(g.id),r=m?.life.r;
   if(r&&r.gen===g.gen&&r.trust>=15&&r.partner&&r.hp>=45)return m
 }
 function board(o){
   if(Spirit.active)return 'Đón khách tại Nhân Giới';
   if(d.guest)return 'Mời khách cũ xuống trước';
   if(hero.flying||Society.battle)return 'Hạ cánh và kết thúc tỉ thí trước';
   let best,range=12;
   for(const m of Society.active){
     const r=m.life.r;
     if(!r.partner||r.trust<15||r.hp<45||Almanac.pending(m))continue;
     const v=distance(m.life.p);if(v<range){best=m;range=v}
   }
   if(!best)return 'Mời đạo hữu đồng hành bằng F7, rồi đến gần trong 12 m';
   d.guest={ship:o.id,id:best.id,gen:best.life.r.gen};
   Society.recordLetter(best,'Nhận lời đi cùng trên '+o.name,1);
   return best.name+' sẽ lên thuyền khi cất cánh'
 }
 function disembark(){
   if(seated)seated.life.boarded=false;
   seated=null;d.guest=null
 }
 function seat(t,m,instance){
    // The seated passenger uses the sect rig, with a foreshortened skirt
    // over the cushion and bent arms resting across the knees.
    if(!seated)return;
    const c=seated.group.color,base=compose(m,at([.45,-1.13,.141]),RZ(.42));
    const torso=compose(base,at([0,0,-.312]),RX(.038+.025*sin(t*2.3)),sc(.86));
    const cloth=compose(base,sc(.94,1.12,.675));
    const part=(shape,T)=>instance(shape,T,c,0,10);
    part('sectbody',cloth);part('secthead',torso);part('sectgold',cloth);
    instance('yunSeat',m,c,0,47);
    for(const s of [-1,1]){
       part('sectarm',compose(torso,at([.201*s,0,1.45]),RY(-s*.27),RX(.56+.08*sin(t*2.4))));
       part('sectfoot',compose(base,at([s*.16,.33,.019]),RZ(-s*.63),sc(.71)))
    }
 }
 function order(o,cmd){
   const {bag:b}=market.player,a=market.player,r=record(o),id=o.id;
   if(Fate.data.step<3)return 'Hãy hoàn thành đơn thuốc ở Thanh Khê';
   if(!Relics.can(o.gate))return 'Cần đạt '+Treasury.gateNames[o.gate];
   if(cmd==='own'||cmd==='craft'){
     if(r)return 'Đã sở hữu';
     if(o.group===2){
       if(!near(o.place,29))return 'Tới gần '+views[o.place][0]+' để kết khế ước';
       if(b[1]<o.price)return 'Thiếu linh thảo';
       b[1]-=o.price;d.items[id]={level:0,bond:54,xp:0};
       if(d.ride>=16)d.ride=-1;d.pet=id;
       return 'Đã thu phục '+o.name+' · Có thể huấn luyện ngay'
     }
     const craft=cmd==='craft',fee=craft?floor(o.price/2):o.price,ore=craft?2+o.i:0;
     if(a.money<fee||b[0]<ore)return 'Chưa đủ linh thạch hoặc huyền thiết';
     a.money-=fee;b[0]-=ore;
     d.items[id]=o.group===1?{level:0,wear:60,fuel:upkeep(o),ore:0,herb:0,freight:-1,miles:0}:{level:0};
     return 'Đã nhận '+o.name+' · Chọn Sử dụng để ra ngoài'
   }
   if(!r)return 'Chưa sở hữu';
   if(o.group===1&&cmd==='invite')return board(o);
   if(o.group===1&&cmd==='leave'&&d.guest?.ship===id){
     if(seated)return 'Hãy hạ cánh để khách xuống';
     disembark();return 'Đạo hữu đã trở về nơi cư trú'
   }
   if(cmd==='ride'){
     if(Fate.early()&&Fate.data.tier<15)return 'Trúc Cơ mới đủ sức phi hành';
     if(o.group===1&&(!r.wear||!r.fuel))return 'Kiểm tra độ bền và nhiên liệu';
     if(o.group===2){
       if(r.bond<40)return 'Cần ít nhất 40 trung thành';
       d.pet=id
     }
     d.ride=id;return 'launch'
   }
   if(o.group===2){
     if(cmd==='call'){
       if(d.ride>=16)d.ride=-1;d.pet=d.pet===id?-1:id;attack=null;
       return d.pet<0?'Đã thu hồi':'Đồng hành cùng '+o.name
     }
     if(cmd==='feed'){
       if(r.bond>=100)return 'Đã no';
       if(!b[1])return 'Cần 1 linh thảo';
       b[1]--;r.bond=min(100,r.bond+24);return 'Lòng trung thành tăng'
     }
     if(cmd==='train'){
       if(r.level===3||r.xp>=120)return 'Đã đạt giới hạn tu vi';
       if(r.bond<30||!Gameplay.spendMp(18))return 'Cần 30 trung thành và 18 linh lực';
       r.bond-=4;r.xp=min(120,r.xp+21);return 'Đã truyền 21 tu vi'
     }
     if(cmd==='evolve'){
       if(r.level>=3)return 'Đã đạt phẩm tối đa';
       if(r.xp<40||r.bond<70||b[2]<1)return 'Cần 40 tu vi, 70 trung thành và 1 Tụ Khí Đan';
       b[2]--;r.xp-=40;r.level++;burst=clock;
       return 'Tiến hóa thành công · Tăng kích thước, tốc độ và uy lực'
     }
   }
   if(o.group!==1)return '';
   if(cmd==='sell'){
     if(slots(o)||r.freight>=0||d.ride===id||d.guest?.ship===id)return 'Hãy dỡ hàng, trả khách và thu thuyền trước';
     delete d.items[id];a.money+=floor(o.price*.4*r.wear/maxWear(r));return 'Đã chuyển nhượng thuyền'
   }
   if(cmd==='repair'){
     if(r.wear>=maxWear(r))return 'Thân tàu còn nguyên vẹn';
     if(a.money<5)return 'Cần 5 linh thạch';
     a.money-=5;r.wear=maxWear(r);return 'Đã vá thân thuyền'
   }
   if(cmd==='fuel'){
     if(!a.money||r.fuel+upkeep(o)>180)return 'Thiếu linh thạch hoặc bình nhiên liệu sắp đầy';
     a.money--;r.fuel+=upkeep(o);return 'Đã nạp linh thạch'
   }
   if(cmd==='upgrade'){
     if(r.level>=3)return 'Đã đạt phẩm tối đa';
     if(a.money<10||b[0]<2)return 'Cần 10 linh thạch và 2 huyền thiết';
     r.level++;r.wear=maxWear(r);a.money-=10;b[0]-=2;return 'Mở thêm khoang, gia cố kết giới và tăng tốc'
   }
   if(cmd==='ore'||cmd==='herb'){
     const i=cmd==='ore'?0:1;
     if(!b[i]||slots(o)>=cap(o))return 'Kho đầy hoặc thiếu vật liệu';
     b[i]--;r[cmd]++;return 'Đã xếp hàng'
   }
   if(cmd==='unload'){b[0]+=r.ore;b[1]+=r.herb;r.ore=r.herb=0;return 'Đã trả hàng vào hành trang'}
   if(cmd==='cargo'){
     const i=dock();
     if(i<0)return 'Hãy đến Vân Cảng hoặc bến Thiên Tinh Thành';
     if(r.freight===i||r.freight<0&&!d.stock[i])return 'Cảng chưa có lô hàng mới cho thuyền này';
     if(r.freight<0){
       r.freight=i;r.miles=0;d.stock[i]--;return 'Đã niêm phong hàng · Lái thuyền qua đại dương'
     }
     if(r.miles<3000)return 'Phải tự lái thuyền ít nhất 3.000 m qua vùng biển';
     r.freight=-1;r.miles=0;d.deliveries++;a.money+=fee(o);
     return 'Giao hàng thành công · Đã nhận tiền công'
   }
   if(cmd==='cancel'&&r.freight>=0){r.freight=-1;r.miles=0;return 'Đã trả lại vận đơn'}
   return ''
 }
 let attack=null,burst=-10,actor,world,prior,nextFleet=0,nextSearch=0;
 const ports=new Int8Array(10).fill(-1);
 function traffic(){
   // Port stocks grow on actual fleet crossings, including the return leg.
   // First observation after reloading is never a delivery.
   for(let i=0;i<10;i++){
     const y=Voyage.vessel(i,clock)[1],target=y>4810?1:y<56?0:-1;
     if(target<0)continue;
     if(ports[i]>=0&&target!==ports[i])d.stock[target]=min(5,d.stock[target]+1);
     ports[i]=target
   }
 }
 const active=h=>Fate.mode&&h.flying&&!h.wings&&h.cast<0&&!h.watch&&current();
 const factor=h=>{const o=active(h);return o?multiplier(o):1};
 const zoom=h=>{const o=current();return !o||!Fate.mode||h.inspect?1:1+h.air*(1-h.span)*[.09,.55,.26][o.group]};
 const protect=h=>{const o=active(h);return o&&o.group===1?1-ward(o):1};
 function dz(h,z){
   const o=active(h);
   return o&&z>0?min(z,max(0,ceiling(o)-h.p[2])):z
 }
 function unmount(h,msg){
    d.ride=-1;h.notice=msg+' · Về ngự kiếm thường';h.noticeTime=3
 }
 function tick(h,dt){
   const scene=Spirit.active?2:offshore?1:0;
   if(actor!==h||world!==scene){attack=null;actor=h;world=scene;prior=null}
   if(!Spirit.active&&clock>=nextFleet){nextFleet=clock+.7;traffic()}
   d.cool=max(0,d.cool-dt);
   const o=active(h),r=o&&record(o);
   if(d.guest){
     const traveller=guest();
     if(!traveller)disembark();
     else{
        const next=o&&o.id===d.guest.ship?traveller:null;
        if(seated!==next){
           if(seated)seated.life.boarded=false;
           seated=next;
           if(next){Society.embark(next);Ambience.mark('wake')}
        }
     }
   }
   if(o&&o.group===0&&!Gameplay.spendMp(mpRate(o)*dt*(.6+.4*h.run)))unmount(h,'Cạn linh lực');
   if(o&&o.group===1){
     r.wear=max(0,r.wear-dt*.14);r.fuel=max(0,r.fuel-dt);
     if(r.freight>=0&&prior&&latitude()>130&&latitude()<4870&&!Spirit.active){
        const dist=hypot(h.p[0]-prior[0],h.p[1]-prior[1]);
        if(dist<dt*175)r.miles=min(5000,r.miles+dist)
     }
     if(!r.wear||!r.fuel)unmount(h,r.wear?'Hết nhiên liệu':'Cần sửa thuyền')
   }
   if(o&&o.group===2){
      r.bond=max(0,r.bond-dt*(Chronicle.benefit('seal',1)?.096:.128));r.xp=min(120,r.xp+dt*.29);
      if(r.bond<20)unmount(h,'Linh thú đã mệt')
   }
   prior=h.p.slice();
   if(attack&&clock-attack.t>.81)attack=null;
   const pet=friend();if(!pet||h.watch||h.inspect||d.cool>0||clock<nextSearch||record(pet).bond<15||Gameplay.hp<=0)return;
   nextSearch=clock+.25;
   let target,dist=17;
   for(const e of Gameplay.enemies){
     if(e.hp<=0||e.sea!==offshore)continue;
     const len=hypot(e.p[0]-h.p[0],e.p[1]-latitude(),e.p[2]-h.p[2]);
     if(len<dist){dist=len;target=e}
   }
   if(!target)return;
   const b=record(pet),k=pet.i,mag=(14+Relics.rank()*1.32)*(1+.28*b.level)*(.6+.005*b.bond);
   d.cool=4.5-.3*b.level;b.xp=min(120,b.xp+(Chronicle.benefit('echo',0)?8:5));b.bond=max(0,b.bond-.85);
   attack={p:[target.p[0],target.p[1]-(offshore?oceanSpan:0),target.p[2]+.95],t:clock};
   if(k===0)Gameplay.healHero(.047);
   if(k===2)Gameplay.healHero(0,12);
   if(k===4)target.burn=max(target.burn||0,4);
   if(k===6)Gameplay.grantShield(2.6,.39);
   if(k===7)for(const e of Gameplay.enemies){
     if(e!==target&&e.sea===offshore&&e.hp>0&&hypot(...add(e.p,target.p,-1))<6)Gameplay.hitRelic(e,.66*mag,{stun:.5})
   }
   Gameplay.hitRelic(target,mag,{slow:k===1?3:k===5?4:0,stun:k===3?1.34:k===5?.75:0})
 }
 // Geometry is built once into the existing shared player vertex store.
 function build({mesh,patch,wire,gem,ring,gold,steel,jade,ink}){
    const cedar=[.42,.17,.082,2],honey=[.66,.34,.13,2];
    mesh('cloudDeck',()=>{
       const deck=(u,v)=>[(2*u-1)*(.12+.94*Math.pow(sin(v*PI),.72)),(v-.5)*5.86,-.04+.42*Math.pow(2*v-1,6)];
       patch(14,28,deck,u=>round(u*14)%2?cedar:honey);
       for(const s of [0,1]){
          const form=(u,v)=>{const [x,y,z]=deck(s,v);return [x*(1-u*.99),y*(1-.18*u),z-.67*sin(u*1.56)]};
          patch(8,24,form,(u,v)=>u<.21?ink:u<.34?jade:cedar);
          for(const f of [0,.31,.76])wire(v=>form(f,v),.036,gold,26);
          for(let j=1;j<12;j++)wire(t=>form(t,j/12),.024,ink,7);
          const rail=v=>add(deck(s,v),Z,.34+.08*cos(v*PI*2));
          wire(rail,.04,gold,27);
          for(let j=1;j<10;j++){
             const v=j/10;wire(u=>blend(deck(s,v),rail(v),u),.048,ink,3);
             gem(...rail(v),.059,.072,j%3?gold:jade,6)
          }
       }
       for(const v of [0,1])wire(t=>blend(deck(0,v),deck(1,v),t),.09,gold,3);
       for(let i=0;i<3;i++)wire(t=>[.46*cos(t*2*PI),.46*sin(t*2*PI),-.018+i*.015],.01,i===1?jade:gold,24);
       // Raised tiller ring at the bow, in front of the player.
       ring(0,.38,.225,.035,gold,.78);gem(0,.78,.38,.102,.102);
       for(const x of [-.19,.19])wire(t=>[x,.78,.36*t],.039,ink,3)
    });
    mesh('yunSeat',()=>{
      gem(.45,-1.13,.033,.335,.107,ink,16);
      for(const z of [.047,.086])wire(t=>[.45+.321*cos(t*PI*2),-1.13+.321*sin(t*PI*2),z],.011,gold,20)
    });
    mesh('cloudFin',()=>{
       const edge=(u,v)=>[.83+u*(.46+.76*sin(v*PI)),-1.45+v*2.42-.93*u,.024+.14*u+.37*u*u+.07*sin(v*PI)];
       patch(5,11,edge,(u,v)=>round(v*11)%3?jade:steel);
       wire(t=>edge(1,t),.036,gold,18);
       for(let j=0;j<=4;j++)wire(t=>edge(t,j/4),.027,gold,6)
    });
    mesh('cloudLamp',()=>{
       wire(u=>[0,0,.89*u],.036,ink,4);gem(0,0,.98,.13,.213);
       for(const z of [.81,1.14])gem(0,0,z,.16,.048,gold);
       wire(u=>[0,0,1.1+.28*u],u=>.051*(1-u)+.005,gold,5)
    });
    mesh('cloudScale',()=>{
       gem(0,0,0,.24,.215,jade,10,1.56);
       gem(0,-.016,.224,.06,.126,gold,7);
       wire(t=>[.241*cos(t*2*PI),.04-.06*abs(sin(t*PI*2)),.215*sin(t*2*PI)],.018,steel,15)
    });
    mesh('cloudHorn',()=>{
       for(const x of [-1,1]){
         const twig=t=>[x*(.098+.24*t),-.19*t,.266+.67*t];
         wire(twig,t=>.042-.032*t,gold,8);
         for(const j of [.33,.6])wire(t=>add(twig(j),[x*.185,.135,.235],t),t=>.028-.021*t,gold,6)
       }
    })
 }
 function deck(h,t,root,air,instance,glow,beam,o=current()){
    if(!o||h.cast>=0)return false;
    const i=o.i,c=o.color,r=record(o)||{level:0},speed=h.run;
    if(o.group===2)return true;
    if(o.group===0){
       const a=compose(root,at([0,-.19,-.082]),RX(-PI/2),sc(air));
       const w=[3.4,3.3,3.57,3.1,3.8,2.9,2.4,3.7][i],len=2.06+i*.068;
       instance(i===6?'daoheavy':'daojian',compose(a,sc(w,1.4,len)),c,.1,47);
       if(i===7)for(let n=0;n<6;n++){
          const angle=t*1.35+n*PI/3;
          const m=compose(root,RZ(angle),at([1.24,.01,.33+.17*sin(angle*3)]),RX(-1.36),sc(.92*air));
          instance('daojian',m,c,.1,47);glow(place(m,0,-.03,.62),.22,c,.6*air)
       }
       for(const s of [-1,1])for(let j=0;j<(i===2||i===4?3:1);j++){
          const p=place(a,s*.14,0,-.77);
          const q=place(a,s*(.16+.18*j)+.11*sin(t*6+j),.083*j,-1.49-speed*(2.31+i*.12)-j*.43);
          beam(p,q,.151-j*.032,c,.71*air);
          const f=(t*1.85+.27*j)%1;glow(blend(p,q,f),.18,c,(1-f)*air)
       }
       return true
    }
    const m=compose(root,sc((.8+.048*i+.049*r.level)*air));
    instance('cloudDeck',m,c,.1,47);
    if(o.id===d.guest?.ship)seat(t,m,instance);
    for(const sign of [-1,1]){
       const side=compose(m,sc(sign,1,1));
       if(i>0)instance('cloudFin',compose(side,RY(-.12*sin(t*2.6)),sc(.86+.044*i,.86+.061*i,.91)),c,.1,47);
       if(i>=4||r.level>1)instance('cloudFin',compose(side,at([0,-1.03,-.15]),sc(.86,.73,.67)),c,.1,47);
       for(let j=0;j<(i>1?2:1);j++){
         const lamp=compose(side,at([.81,j?1.46:-1.46,0]),sc(.81+.12*r.level));
         instance('cloudLamp',lamp,c,.1,47);glow(place(lamp,0,0,.99),.39,c,.61*air)
       }
       for(let j=0;j<r.level;j++)instance('crest0',compose(side,at([1.03,j*.57-.59,.38]),RZ(PI/2),sc(.36)),c,.1,47);
       if(i===4||i===7)instance('daospear',compose(side,at([.97,1.53,.37]),RX(-1.56),sc(1.37)),c,.1,47);
       const p=place(side,.5,-2.4,-.27);
       beam(p,place(side,.81,-3.33-speed*4.83,-.47),.32,c,.68*air);glow(p,.56,c,.66*air)
    }
    if(i===6)instance('lingLanFace',compose(m,at([0,2.68,.6]),RX(-.43),sc(.82)),c,1,36);
    return true
 }
 const npc=m=>m.life?.seed%4===1?list[16+((m.life.seed>>>3)%min(8,1+2*m.rank))]:null;
 function animals(t,h,eye,animal,instance,rune,glow,beam){
    if(!Fate.mode||h.watch||h.inspect)return;
    function draw(o,p,a,s,run,air,k=0){
       const bird=o.rig===1||o.rig===3,root=compose(at(p),RZ(a),sc(s));
       if(o.rig===9){
          for(let i=0;i<18;i++){
             const w=i*.41-2.4*t,part=compose(root,at([.17*sin(w),.98-.28*i,.137*cos(w)+.44*max(0,1-i/4)]),RZ(.24*cos(w)),sc(1.13-.049*i));
             instance('cloudScale',part,o.color,.23,47);
             if(i===0)instance('lingLanFace',compose(part,RX(-.42),sc(.86)),o.color,1,36)
          }
       }else{
          animal(o.rig,p,a,s,bird?t*4.55:t*1.9+h.step*.77,.11+.89*run,air,true);
          if(o.rig===7)instance('cloudHorn',compose(root,at([0,1.02,1.66]),RX(-.43)),o.color,.1,47)
       }
       if(k>0)rune('ring',place(root,0,0,bird?-.42:.08),X,Y,s*(.9+k*.124),t*.42,o.color,.26+.12*k)
    }
    const o=friend(),mount=o&&active(h)===o;
    if(o){
       const r=record(o),bird=[1,3,9].includes(o.rig),s=(.68+r.level*.077)*(mount?1.58:1),yaw=h.heading;
       const root=compose(at(h.p),RZ(yaw));
       const p=mount?place(root,0,0,(bird?-.21:-1.18)*s*h.air):place(root,active(h)?.group===1?2.48:1.79,.2,bird?1.21:.02);
       if(!mount){
          const z=surface(p[0],p[1],p[2]+.6);
          if(!bird&&!h.flying&&z!==null&&abs(p[2]-z)<1.4)p[2]=z+.023;else p[2]+=.22+.14*sin(t*2.2)
       }
       draw(o,p,yaw,s,h.run,h.air,r.level);
       if(attack){
          const u=(clock-attack.t)/.81;
          beam(add(p,Z,(bird?.05:1)*s),attack.p,.188,o.color,.91*(1-u));
          glow(attack.p,.82+u,o.color,1-u)
       }
       if(clock<burst+2)rune('gua',p,X,Y,.37+clock-burst,t,o.color,1-(clock-burst)/2)
    }
    if(!Spirit.active)for(let i=16;i<24;i++){
       const wild=list[i];if(record(wild)||!near(wild.place,57))continue;
       const p=point(wild.place);p[0]-=2.73;p[1]+=1.76;p[2]+=[1,3,9].includes(wild.rig)?1.21:.03;
       draw(wild,p,-2.38,.76,.035,.18,1)
    }
    let n=0;
    for(const m of Society.active){
       const pet=npc(m),a=m.life;if(!pet||!a.p||distance(a.p)>27||a.rest||a.r.hp<=0)continue;
       const p=place(compose(at(a.p),RZ(a.angle)),-1.13,-.74,[1,3,9].includes(pet.rig)?1.17:.07);
       draw(pet,p,a.angle,.46,+a.walking,+a.air);
       if(++n>=(chosenQuality?3:1))break
    }
 }
 const handle=(o,cmd)=>{const result=order(o,cmd);savePath();return result};
 return {guest,get seated(){return seated},list,fee,data:d,restore,handle,tick,current,friend,build,deck,animals,protect,zoom,dz,factor,npc,dock,ceiling,multiplier,cap,maxWear,upkeep,ward,mpRate}
})();
const Hangar=(()=>{
 const {data:d,list,current,friend,fee}=Travel,{round,ceil,floor}=Math;
 const pad=(key,label,detail='',active=false)=>'<button data-trip="'+key+'" aria-pressed="'+active+'"><b>'+label+'</b>'+(detail?'<small>'+detail+'</small>':'')+'</button>';
 const nav=parts=>'<div class="baoNav">'+parts.join('')+'</div>';
 const summary=()=>'<div class="fRow"><small>'+(current()?.name||'Ngự kiếm thường')+' · '+(friend()?.name||'Chưa có linh thú')+'</small>'+pad('open','Du hành　F9')+'</div>';
 const types=['Phi kiếm','Linh chu','Linh thú'];
 let selected=0,note='',preview=false;
 function select(){preview=false;selected=current()?.id??friend()?.id??0;note=''}
 function panel(){
    const o=list[selected],r=d.items[o.id],p=market.player;
    const tab=nav(types.map((n,i)=>pad('tab'+i,n,'',o.group===i)).concat(pad('back','Đạo lộ')));
    const names=list.filter(a=>a.group===o.group).map(a=>pad('pick'+a.id,
     (a===current()?'◆ ':a===friend()?'✦ ':d.items[a.id]?'◇ ':'')+a.name,Treasury.gateNames[a.gate],a===o)).join('');
    let s='<h3>'+o.name+'</h3><small>'+Treasury.gateNames[o.gate]+' · Tốc độ ×'+(r?Travel.multiplier(o):o.speed).toFixed(2)+' · Trần bay '+(r?Travel.ceiling(o):o.top)+' m</small>';
    const act=[];
    if(o.group<2){
       s+=nav([pad('preview',preview?'Cất mẫu':'Xem mẫu 3D')]);
       if(preview)s+='<div class="baoModel"><canvas width="400" height="285" aria-label="Mẫu '+o.name+'"></canvas><small>Kéo để xoay · Cuộn hoặc chạm đúp để thu phóng</small></div>'
    }
    if(o.group===0)s+='<p>Ngự kiếm tiêu hao tối đa '+Number(Travel.mpRate(o).toFixed(2))+' linh lực mỗi giây trước khi hồi tự nhiên. Khi cạn, bạn tự chuyển về kiếm thường.</p>';
    if(o.group===2){
       s+='<p>'+o.temper+' · '+o.art+' · '+o.gift+'<br>Nơi xuất hiện · '+views[o.place][0]+'</p>';
       if(r){
         s+='<small>Phẩm '+(r.level+1)+' / 4　·　Tu vi '+floor(r.xp)+' / 120<br>Trung thành '+floor(r.bond)+' / 100 · '+(r.bond<15?'Cần ăn để trợ chiến':r.bond<40?'Cần ăn để cưỡi':'Sẵn sàng trợ chiến')+'</small>';
         act.push(pad('call',d.pet===o.id?'Thu hồi':'Đồng hành'),pad('feed','Cho ăn','1 linh thảo'),pad('train','Truyền công','18 linh lực'),pad('evolve','Tiến hóa','40 tu vi · 70 trung thành · 1 Tụ Khí Đan'))
       }else s+='<p>Đến trong vòng 29 m và mang theo linh thảo để thu phục. Khi đồng hành, linh thú tự ra chiêu khi địch đến gần.</p>'
    }
    if(!r){
       act.push(pad('own',o.group===2?'Thu phục':o.price?'Mua':'Nhận miễn phí',o.price?o.price+(o.group===2?' linh thảo':' linh thạch'):''));
       if(o.group===1)act.push(pad('craft','Đóng thuyền',floor(o.price/2)+' linh thạch · '+(2+o.i)+' huyền thiết'))
    }else{
       act.unshift(pad('ride',current()===o?'Tiếp tục bay':'Sử dụng',o.group===2?'Cưỡi từ Trúc Cơ':'Tự cất cánh',current()===o));
       if(o.group===1){
         s+='<p>Phẩm '+(1+r.level)+' · Độ bền '+ceil(r.wear)+' / '+Travel.maxWear(r)+'<br>Kết giới giảm '+round(100*Travel.ward(o))+'% sát thương từ quái<br>Nhiên liệu '+ceil(r.fuel)+' giây · Kho '+(r.herb+r.ore)+' / '+Travel.cap(o)+'</p>';
         const g=d.guest?.ship===o.id;
         if(g)s+='<p>Khách trên thuyền · '+(Travel.guest()?.name||'Đã rời bến')+'</p>';
         act.push(g?pad('leave','Trả khách','Khi đã hạ cánh'):pad('invite','Mời lên thuyền','F7 · Bạn đồng hành trong 12 m'));
         act.push(pad('fuel','Nạp '+Travel.upkeep(o)+' giây','1 linh thạch'),pad('upgrade','Nâng cấp','10 linh thạch · 2 huyền thiết'),pad('repair','Sửa','5 linh thạch'),pad('ore','Cất thiết ×1','Đang giữ '+r.ore),pad('herb','Cất thảo ×1','Đang giữ '+r.herb),pad('unload','Dỡ hết'),pad('sell','Bán tàu',floor(o.price*.4*r.wear/Travel.maxWear(r))+' linh thạch'))
       }
    }
    if(current())act.push(pad('off','Về kiếm thường'));
    s+=nav(act);
    if(o.group===1){
       s+='<h3>Vận đơn đường biển</h3><p>Vân Cảng ('+d.stock[0]+') ⇄ Thiên Tinh Thành ('+d.stock[1]+')<br>Đội thương thuyền tiếp hàng tại hai cảng. Lái tàu chở hàng ít nhất 3.000 m trên biển, rồi giao cho cảng đối diện. Tiền công '+fee(o)+' linh thạch.</p>';
       if(r)s+=r.freight>=0?nav([pad('cargo','Giao tại '+(r.freight?'Vân Cảng':'Thiên Tinh Thành'),floor(r.miles)+' m đã đi'),pad('cancel','Trả vận đơn')]):nav([pad('cargo','Nhận tại cảng')])
    }
    return tab+'<small>'+p.money+' linh thạch · '+p.bag[0]+' huyền thiết · '+p.bag[1]+' linh thảo · '+p.bag[2]+' đan</small>'+
       (note?'<p class="fMail" role="status">'+note+'</p>':'')+
       '<div class="baoLab"><div class="baoList">'+names+'</div><div class="baoInfo">'+s+'</div></div><p class="fHint">Space cất hoặc hạ cánh · E và Q thay đổi độ cao · Shift tăng tốc. Dùng Phong Lôi Sí để tạm thu phương tiện.</p>'
 }
 function handle(cmd){
   note='';
   if(cmd==='preview'){preview=!preview;return}
   if(/^(pick|tab)/.test(cmd))preview=false;
   if(cmd==='open'){select();return}
   if(cmd==='back')return cmd;
   if(cmd==='off'){d.ride=-1;savePath();return}
   if(cmd.startsWith('tab')){selected=8*Number(cmd.slice(3));return}
   if(cmd.startsWith('pick')){selected=Number(cmd.slice(4));return}
   note=Travel.handle(list[selected],cmd);
   if(note==='launch'){note='';return 'launch'}
 }
 function paint(){
   const canvas=$('#fBook canvas');if(!canvas)return;
   const parts=[],noop=()=>{};
   Travel.deck({cast:-1,run:0},0,at(O),1,(...args)=>parts.push(args),noop,noop,list[selected]);
   Forging.preview(canvas,null,parts)
 }
 return {select,panel,summary,handle,paint}
})();
