'use strict';
// A deed references the original seat. Scene meshes, surface probes, the
// compass and return portals resolve the same seat even after world streaming.
const Dwelling=(()=>{
 const {min,max,hypot,floor,sin,cos}=Math;
 const d={v:1,council:Council.data,deed:'',level:0,seed:0,crop:0,spring:0,storage:[0,0,0],sect:0,members:[],honor:0,lesson:'',next:0,defense:0};
 const caves=()=>Orders.places.filter(p=>p.cat==='caves');
 let seat;
 const spot=()=>{
   if(!d.deed)return null;
   if(seat?.name!==d.deed)seat=caves().find(p=>p.name===d.deed);
   return seat
 };
 const gap=p=>p&&!Spirit.active&&!offshore?hypot(hero.p[0]-p.x,hero.p[1]-p.y,hero.p[2]-p.z):Infinity;
 const home=()=>!!d.deed&&gap(spot())<18;
 const closest=()=>caves().sort((a,b)=>gap(a)-gap(b))[0];
 const safe=(v,m)=>Number.isFinite(v)?floor(min(m,max(0,v))):0;
 const slots=()=>d.storage.reduce((t,n)=>t+n,0);
 function restore(r){
    if(!Fate.mode||r?.v!==1||typeof r.deed!=='string'||!r.deed)return;
    if(!/^[\p{L}\p{M}\d ·’-]{1,80}$/u.test(r.deed))return;
    Council.load(r.council);
    d.deed=r.deed;d.level=max(1,safe(r.level,3));
    d.seed=safe(r.seed,120);d.crop=safe(r.crop,8);d.spring=safe(r.spring,90);
    d.storage=d.storage.map((_,i)=>safe(r.storage?.[i],48));
    d.sect=safe(r.sect,3);d.honor=safe(r.honor,9999);d.next=safe(r.next,120);d.defense=safe(r.defense,180);
    d.lesson=Treasury.manuals.some(m=>m.id===r.lesson)?r.lesson:'';
    if(Array.isArray(r.members))for(const m of r.members){
       if(!m||typeof m.id!=='string'||m.id.length>87||d.members.some(n=>n.id===m.id)||d.members.length>=9)continue;
       d.members.push({id:m.id,gen:safe(m.gen,99999),elder:!!m.elder})
    }
 }
 const nearby=()=>Array.from(Society.active).filter(m=>!m.chief&&!m.leader&&m.life.p&&m.life.r.known&&hypot(...add(m.life.p,hero.p,-1))<15);
 const actor=m=>{const o=Society.find(m.id);return o?.life.r.gen===m.gen?o:null};
 function name(m){return actor(m)?.name||'Vắng mặt'}
 const count=()=>d.members.filter(m=>actor(m)&&actor(m).life.r.hp>20).length;
 const influence=()=>d.sect?min(.15,(d.honor*.0008)+d.sect*.012):0;
 function tick(dt){
    if(!d.deed)return;
    d.spring=max(0,d.spring-dt);d.defense=max(0,d.defense-dt);
    if(d.seed>0){d.seed=max(0,d.seed-dt);if(d.seed===0)d.crop=d.level+2+d.council.vein}
    if(!d.sect)return;
    Council.tick(dt);
    d.next-=dt;if(d.next>0)return;d.next=90;
    let earned=0;
    for(const m of d.members){
      const o=actor(m);if(!o||o.life.r.hp<=20||Council.active(m))continue;
      const r=o.life.r;
      if(d.lesson){r.xp=min(4000,r.xp+18);r.rep=min(999,r.rep+1)}
      if(m.elder||r.trust>15)earned+=m.elder?3:1;
    }
    d.honor=min(9999,d.honor+earned);
    if(earned&&slots()<16*d.level)d.storage[earned%2]++;
    if(d.honor>=d.sect*42&&d.sect<3)d.sect++;
    savePath()
 }
 function handle(cmd){
    const a=market.player,b=a.bag;
    if(cmd==='guide')return 'guide';
    if(cmd==='invite'){
       if(!d.sect||d.members.length>=3*d.sect)return 'Chưa lập tông hoặc hết chỗ';
       const m=nearby().find(o=>o.life.r.trust>=15&&!d.members.some(t=>t.id===o.id));
       if(!m)return 'Tới gần một đạo hữu có ít nhất 15 tín nhiệm và còn tự do';
       d.members.push({id:m.id,gen:m.life.r.gen,elder:false});
       m.life.r.school=1;Society.recordLetter(m,'Gia nhập môn phái của bạn',3);
       return 'Đã thu nhận '+m.name+' · Vẫn giữ lịch trình riêng'
    }
    if(!d.deed){
       const c=closest();if(!c||gap(c)>=18)return 'Đến gần một động phủ ở Nhân Giới';
       if(!Relics.can(2)||a.money<25)return 'Cần Trúc Cơ và 25 linh thạch';
       if(cmd==='claim'){d.deed=c.name;d.level=1;a.money-=25;return 'Đã lập khế ước tại '+d.deed}
       return ''
    }
    if(!home())return 'Về '+d.deed+' để sử dụng';
    if(cmd==='upgrade'){
       if(d.level>=3)return 'Động phủ đã đạt cấp tối đa';
       if(a.money<20*d.level||b[0]<3)return 'Thiếu linh thạch hoặc huyền thiết';
       a.money-=20*d.level;b[0]-=3;d.level++;return 'Mở rộng kho, nâng cấp đan lô và linh điền'
    }
    if(cmd==='plant'){
       if(d.crop){b[1]+=d.crop;d.crop=0;return 'Đã thu hoạch linh thảo'}
       if(!b[1]||d.seed>0)return 'Thiếu hạt giống hoặc đang chờ chín';
       b[1]--;d.seed=75;return 'Đã gieo một nhánh linh thảo'
    }
    if(cmd==='spring'){
       if(d.spring>0)return 'Cần chờ linh tuyền đầy lại';
       d.spring=90;Gameplay.healHero(.34,60);Fate.data.calm=min(100,Fate.data.calm+6);return 'Linh tuyền hồi máu, linh lực và tăng tâm cảnh'
    }
    if(cmd==='nurse'){
       const o=Travel.friend();if(!o||!b[1])return 'Cần thú đồng hành và 1 linh thảo';
       const r=Travel.data.items[o.id];if(r.bond===100&&r.xp>=120)return 'Đã đầy';
       b[1]--;r.bond=min(100,r.bond+28);r.xp=min(120,r.xp+7);return 'Linh thú được chăm sóc'
    }
    if(cmd==='retreat')return 'retreat';
    if(cmd==='greet'){
       const m=nearby()[0]||Society.find(Orders.folk.find(o=>o.role==='Động chủ'&&gap(o)<22)?.id);
       if(!m||!b[1])return 'Cần một vị khách gần đây và 1 linh thảo';
       b[1]--;Society.meet(m);Society.recordLetter(m,'Dùng trà tại động phủ',4);return 'Vừa cùng '+m.name+' thưởng trà'
    }
    if(/^store[012]$/.test(cmd)){
       const i=Number(cmd.slice(-1));if(!b[i]||slots()>=16*d.level)return 'Kho đầy hoặc thiếu vật phẩm';
       b[i]--;d.storage[i]++;return 'Đã chuyển vào kho'
    }
    if(cmd==='take'){d.storage.forEach((n,i)=>{b[i]+=n;d.storage[i]=0});return 'Đã chuyển về hành trang'}
    if(cmd==='found'){
       if(d.sect)return 'Đã lập tông';
       if(!Relics.can(4)||d.level<2||a.money<65||Fate.data.merit<10)return 'Cần Nguyên Anh, động phủ cấp 2, 10 cống hiến và 65 linh thạch';
       a.money-=65;Fate.data.merit-=10;d.sect=1;d.honor=6;d.next=90;
       return 'Đã sáng lập Thanh Khê Môn tại '+d.deed
    }
    if(!d.sect)return 'Chưa lập tông';
    if(cmd==='teach'){
       const id=Relics.data.study[0];if(!id||!count()||!Gameplay.spendMp(22))return 'Cần một môn đang học, một đệ tử và 22 linh lực';
       d.lesson=id;
       for(const m of d.members){
          const o=actor(m);if(!o)continue;
          o.life.r.xp=min(4000,o.life.r.xp+45);Society.recordLetter(o,'Được truyền '+Treasury.manuals.find(x=>x.id===id).name,2)
       }
       return 'Đã truyền pháp · Mỗi 90 giây đệ tử nhận thêm kinh nghiệm'
    }
    if(cmd.startsWith('member')){
       const i=Number(cmd.slice(6)),m=d.members[i];if(!m)return '';
       const o=actor(m);
       if(Council.active(m))return 'Đợi chuyến đi kết thúc trước khi đổi chức vụ';
       if(!o){d.members.splice(i,1);return 'Đã thu hồi lệnh bài cũ'}
       if(m.elder){m.elder=false;return 'Đã thu lại ấn trưởng lão'}
       if(o.rank<1||o.life.r.trust<20)return 'Cần Trúc Cơ và 20 tín nhiệm';
       m.elder=true;Society.recordLetter(o,'Được trao ấn trưởng lão',4);return 'Đã bổ nhiệm '+o.name
    }
 }
 function guide(){
    if(Spirit.active||offshore){hero.notice='Trở về Thiên Nam trước khi tìm động phủ';hero.noticeTime=4;return}
    const p=spot()||closest();if(p)Frontier.guide({...p,quest:'cave'})
 }
 function draw(t,h,instance,rune,glow,beam){
    const q=spot();if(!q||gap(q)>87)return;
    const c=d.defense>0?[.72,.65,1]:[.46,.96,.75],p=[q.x,q.y,q.z+.04];
    rune('gua',p,X,Y,2.42,t*.12,c,.44);
    for(let i=0;i<d.level;i++){
       const s=add(p,[2.4,-3.75+i*1.7,.84+.17*sin(i+t)],1);
       instance('shard',compose(at(s),RZ(i+t*.6),sc(.31,.28,.74)),c,71.8,3);glow(s,.71,c,.61)
    }
    if(d.seed||d.crop)for(let i=0;i<4;i++)rune('lotus',add(p,[-3,-3+1.1*i,.45],1),X,Y,d.crop?.59:.29,t*.32,c,.82);
    if(d.sect)Council.draw(p,t,instance,rune,glow);
    if(d.sect)for(const s of [-1,1]){
       const x=add(p,[s*3.6,-5,0],1);beam(x,add(x,Z,4+d.sect),.13,Gold,.8);
       rune('ring',add(x,Z,4.2),X,Z,.93,t*.3,Gold,.66)
    }
 }
 function panel(btn,nav){
    if(!d.deed)return '<h3>Chọn động phủ</h3><p>Khế ước có hiệu lực lâu dài. Cần Trúc Cơ và 25 linh thạch. Đến trong 18 m quanh bồ đoàn ở một động phủ phía đông để lập khế ước.</p>'+
       nav([btn('guide','Tìm động gần nhất'),btn('claim','Nhận '+(closest()?.name||'động phủ'))]);
    let s='<h3>'+d.deed+' · Cấp '+d.level+'</h3><p>Kho '+slots()+' / '+(16*d.level)+' · '+d.storage.join(' / ')+' (thiết, thảo, đan)</p>';
    if(!home())s+=nav([btn('guide','Dẫn về động phủ')]);
    else s+=nav([btn('upgrade','Nâng cấp',20*d.level+' linh thạch và 3 thiết'),btn('plant',d.crop?'Thu '+d.crop+' thảo':d.seed?'Chín sau '+Math.ceil(d.seed)+' s':'Gieo 1 thảo'),btn('spring','Linh tuyền',d.spring?Math.ceil(d.spring)+' s':'Hồi phục'),btn('retreat','Bế quan','1 năm · 1 đan'),btn('greet','Mời trà','1 thảo'),btn('nurse','Chăm linh thú','1 thảo'),...['Thiết','Thảo','Đan'].map((n,i)=>btn('store'+i,'Cất '+n)),btn('take','Lấy hết')]);
    if(!d.sect)return s+nav([btn('found','Lập Thanh Khê Môn','Nguyên Anh · Cấp 2 · 65 linh thạch · 10 cống hiến')]);
    s+='<h3>Thanh Khê Môn · Bậc '+d.sect+'</h3><p>Danh vọng '+d.honor+' · Đệ tử '+d.members.length+' / '+d.sect*3+' · '+(Treasury.manuals.find(o=>o.id===d.lesson)?.name||'Chưa truyền công')+'</p>';
    return s+nav([btn('invite','Chiêu mộ người gần nhất','Tín nhiệm từ 15'),btn('teach','Truyền công pháp đầu tiên','22 linh lực'),...d.members.map((m,i)=>btn('member'+i,name(m),m.elder?'Thu ấn':actor(m)?'Bổ nhiệm trưởng lão':'Thu lệnh bài'))])+'<small>Thu nhận ở nơi gặp. Về động để truyền pháp hoặc bổ nhiệm trưởng lão. Đệ tử vẫn tu luyện và tiếp tục công việc riêng.</small>'
 }
 return {data:d,handle,restore,guide,tick,panel,draw,home,closest,spot,influence,count}
})();
