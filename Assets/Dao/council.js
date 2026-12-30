'use strict';
// The council commissions work from named disciples. Their normal jobs,
// relationships, injuries and succession continue to use Society records.
const Council=(()=>{
 const {max,min,ceil,floor,sin}=Math;
 const jobs=[
   ['Gửi dược cứu viện',1,1,32,1,'+2 giao hảo, thêm thuốc cho chợ'],
   ['Hộ tống đoàn buôn',0,1,46,4,'+1 giao hảo, thêm 2 đan vào kho'],
   ['Khai thác độc quyền',2,1,54,6,'−2 giao hảo, chuyển 3 thiết từ chợ vào kho']
 ];
 const goods=['thiết','thảo','đan'];
 const d={v:1,tower:0,vein:0,ally:-1,relation:Array(20).fill(0),job:null,report:''};
 const home=()=>Dwelling.data;
 const clamp=(x,limit,lo=0)=>Number.isFinite(x)?min(limit,max(lo,floor(x))):0;
 const valid=(n,limit)=>Number.isInteger(n)&&n>=0&&n<limit;
 let target=18,selected=0;
 function load(o){
   if(!o)return;
   if(o.v!==1)throw Error('Unknown sect save');
   d.tower=clamp(o.tower,1);d.vein=clamp(o.vein,3);
   d.relation=d.relation.map((_,i)=>clamp(o.relation?.[i],6,-6));
   d.ally=valid(o.ally,20)&&d.relation[o.ally]>=3?o.ally:-1;
   d.report=typeof o.report==='string'?o.report.replace(/[<>&]/g,'').slice(0,196):'';
   const a=o.job;
   if(a&&valid(a.g,20)&&valid(a.k,jobs.length)&&a.left>0&&a.left<=jobs[a.k][3]&&Number.isFinite(a.left)&&
      typeof a.who==='string'&&a.who.length<=87&&valid(a.gen,100000)){
      target=a.g;d.job={g:a.g,k:a.k,left:a.left,who:a.who,gen:a.gen}
   }
 }
 const member=m=>{const o=m&&Society.find(m.id);return o&&o.life.r.gen===m.gen?o:null};
 const active=m=>!!m&&d.job?.who===m.id&&d.job.gen===m.gen;
 const duty=m=>d.job&&d.job.who===m.id&&d.job.gen===m.life.r.gen?jobs[d.job.k][0]:'';
 const link=(g,n)=>{
    d.relation[g]=clamp(d.relation[g]+n,6,-6);
    if(d.ally===g&&d.relation[g]<3)d.ally=-1
 };
 const region=g=>Almanac.region(Orders.groups[g].leader);
 const free=()=>16*home().level-home().storage.reduce((n,m)=>n+m,0);
 const skill=(m,g)=>{
    const o=member(m);
    if(!o||o.life.r.hp<=20)return 0;
    return 1+o.rank+(m.elder?2:0)+d.tower+Number(d.ally===g)+Number(o.life.r.trust>=25)+Number(!!home().defense)
 };
 function assess(k,m,g){
    const o=member(m);
    if(!o||o.life.r.hp<=20||o.life.boarded||Society.battle?.m===o||Almanac.pending(o))return 'Người nhận việc vắng mặt hoặc đang gặp nạn';
    if(skill(m,g)<jobs[k][4])return 'Không đủ sức đảm đương';
    if(k===1&&free()<2||k===2&&free()<3)return 'Kho không đủ chỗ';
    if(k===2&&Exchange.data.stock[region(g)][0]<3)return 'Mỏ đối phương không đủ thiết';
    return ''
 }
 function tick(dt){
   const j=d.job;if(!j)return;
   j.left-=dt;if(j.left>0)return;
   const h=home(),{g,k}=j,m=h.members.find(active),o=member(m),group=Orders.groups[g];
   const reason=assess(k,m,g);
   d.job=null;
   if(reason){
     d.report=jobs[k][0]+' thất bại · '+reason+' · Đã dùng lộ phí';
     if(o)Society.recordLetter(o,'Trở về tay trắng sau chuyến đi tới '+group.name,0)
   }else{
     const goods=Exchange.data.stock[region(g)];
     if(k===0)goods[1]=min(18,goods[1]+1);
     if(k===1){h.storage[2]+=2;goods[0]=min(18,goods[0]+1)}
     if(k===2){h.storage[0]+=3;goods[0]-=3}
     const gain=[2,1,-2][k];link(g,gain);
     h.honor=min(9999,h.honor+(k===1?5:2));
     o.life.r.xp=min(4000,o.life.r.xp+15+k*6);
     d.report=o.name+' · '+jobs[k][0]+' tại '+group.name+' · '+jobs[k][5];
     Society.recordLetter(o,jobs[k][0]+' tại '+group.name,2);
     Society.recordLetter(group.leader,'Thanh Khê Môn · '+jobs[k][0],gain);
     Almanac.diplomacy(g,gain>0?1:-1,d.report)
   }
   hero.notice=d.report;hero.noticeTime=4;savePath()
 }
 function event(g,k,success){
    if(!home().sect||!valid(g,20)||k>=6)return;
    if(success){
       link(g,1);
       if(d.ally===g){home().honor=min(9999,home().honor+3);Fate.data.merit+=2}
    }else if(k===3&&d.ally===g)link(g,-1)
 }
 function handle(cmd){
   const h=home(),a=market.player;
   if(!h.sect)return 'Cần khai tông trước';
   if(cmd==='prev'||cmd==='next'){target=(target+(cmd==='next'?1:19))%20;return ''}
   if(/^chief[0-8]$/.test(cmd)){selected=+cmd[5];return ''}
   if(!Dwelling.home())return 'Về động phủ để ban lệnh';
   if(cmd==='tower'||cmd==='vein'){
      const tower=cmd==='tower',level=tower?1:d.vein+1;
      if(tower?d.tower:level>h.level)return 'Đã đạt mức xây dựng của động phủ';
      if(h.storage[0]<level*2||a.money<12*level)return 'Cất thêm huyền thiết vào kho hoặc bổ sung linh thạch';
      h.storage[0]-=level*2;a.money-=12*level;d[cmd]++;
      return tower?'Vọng lâu đã hoàn tất · Tăng sức điều phái':'Đã dẫn linh mạch tầng '+d.vein+' về động phủ'
   }
   if(cmd==='pledge'){
      if(d.ally===target)return 'Đã ký minh ước';
      if(d.relation[target]<3||h.honor<10)return 'Cần 3 giao hảo và 10 danh vọng';
      if(d.ally>=0)return 'Hãy giải minh ước cũ trước';
      d.ally=target;
      const g=Orders.groups[target];Society.recordLetter(g.leader,'Kết minh với Thanh Khê Môn',3);
      return 'Đã kết minh cùng '+g.name
   }
   if(cmd==='part'&&d.ally===target){d.ally=-1;link(target,-1);return 'Giải minh ước · Giảm 1 giao hảo'}
   if(!/^send[012]$/.test(cmd))return '';
   if(d.job)return 'Đang có một ủy thác';
   const k=+cmd[4],m=h.members[selected],problem=assess(k,m,target);
   if(problem)return problem;
   const [task,good,cost,duration]=jobs[k];
   if(h.storage[good]<cost)return 'Cần cất '+cost+' '+goods[good]+' trong kho';
   h.storage[good]-=cost;d.job={g:target,k,who:m.id,gen:m.gen,left:duration};
   return member(m).name+' đã nhận việc · '+task
 }
 function panel(btn,nav){
   const h=home();if(!h.sect)return '<p>Lập Thanh Khê Môn tại động phủ trước.</p>';
   const g=Orders.groups[target],j=d.job;
   if(!h.members[selected])selected=0;
   const s='<h3>Hội đường · Thanh Khê Môn</h3><p>Danh vọng '+h.honor+' · Kho '+h.storage.join(' / ')+' (thiết, thảo, đan) · Còn '+free()+' chỗ</p>'+
      (j?'<p class="fMail">'+(member(h.members.find(active))?.name||'Vắng mặt')+' · '+jobs[j.k][0]+' · '+Orders.groups[j.g].name+' · Còn '+ceil(j.left)+' giây</p>':'')+
      (d.report?'<p>'+d.report+'</p>':'')+
      '<h3>'+g.name+' · '+g.chief+'</h3><small>Giao hảo '+d.relation[target]+' / 6 · Minh hữu '+(d.ally<0?'chưa có':Orders.groups[d.ally].name)+' · '+Exchange.region[region(target)]+'</small>'+
      nav([btn('prev','‹ Môn trước'),btn('next','Môn kế ›'),d.ally===target?btn('part','Giải minh ước','−1 giao hảo'):btn('pledge','Kết minh','3 giao hảo · 10 danh vọng')])+
      '<small>Giúp môn phái trong Lịch thế sự để tăng giao hảo. Giúp minh hữu nhận thêm 3 danh vọng và 2 cống hiến. Nếu bỏ lỡ tranh chấp, giảm 1 giao hảo. Dưới 3 sẽ mất minh ước.</small>';
   if(!Dwelling.home())return s+'<p>Về động phủ để điều phái và xây dựng.</p>';
   return s+'<h3>Điều phái</h3>'+
      (h.members.length?nav(h.members.map((m,i)=>btn('chief'+i,(selected===i?'◆ ':'')+(member(m)?.name||'Vắng mặt'),(m.elder?'Trưởng lão':'Đệ tử')+' · Sức '+skill(m,target)))):'<p>Thu nhận đệ tử trong mục Động phủ trước.</p>')+
      (j?'':nav(jobs.map(([name,id,n,time,need,detail],i)=>btn('send'+i,name,'Sức '+need+' · '+n+' '+goods[id]+' · '+time+' s<br>'+detail))))+
      '<small>Trừ lộ phí từ kho khi nhận việc. Nếu người đi gặp nạn, kho đầy hoặc mỏ cạn trước khi về, chuyến đi có thể thất bại. Đóng sổ để thời gian tiếp tục.</small>'+
      '<h3>Công trình</h3>'+nav([d.tower?'':btn('tower','Dựng vọng lâu','2 thiết · 12 linh thạch'),d.vein<h.level?btn('vein','Dẫn linh mạch',''+2*(d.vein+1)+' thiết · '+12*(d.vein+1)+' linh thạch'):''])+
      '<small>Vọng lâu '+d.tower+'/1 · +1 sức điều phái. Linh mạch '+d.vein+'/3 · Mỗi tầng tăng 8% tốc độ tu luyện trong động và thêm 1 linh thảo khi thu hoạch.</small>'
 }
 function draw(p,t,instance,rune,glow){
    if(d.tower){
       const b=add(p,[4,-4,1.1],1);
       instance('daotower',compose(at(b),sc(2.6)),[1,.85,.62],0,10);
       glow(add(b,Z,1.42),.58,Gold,.54)
    }
    if(d.vein){
       const a=add(p,[-3.5,-4.7,.04],1),c=[.34,.93,.84];
       rune('lotus',a,X,Y,1.15,t*.16,c,.64);
       for(let j=0;j<d.vein;j++){
         const b=add(a,Z,.55+.6*j+.12*sin(t*1.8+j));
         instance('shard',compose(at(b),RZ(t*.76+j),sc(.42,.42,.65)),c,71.86,3);
         glow(b,.61,c,.45)
       }
    }
 }
 return {data:d,load,tick,active,duty,event,handle,panel,draw}
})();
