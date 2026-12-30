'use strict';
// A parallel F10 story with a dated field journal. The next checkpoint
// is recovered from the geographic IDs, never from the last map pointer.
const Expedition=(()=>{
 const {min,max,floor,hypot,sin,cos}=Math;
 const state={v:1,stage:0,day:0,path:-1,decision:-1,sand:0,losses:0};
 const names=['Chiếc vòng đồng','Hai dấu chân','Tế đàn giữa trời','Vòng sơ tuyển','Trận bán kết','Trận quyết thắng','Lời hẹn trên cỏ'];
 const rules=['Rời vòng son trước khi vòng vàng khép lại.','Tránh cả vị trí hiện tại và vị trí hai giây trước.','Bước vào vòng ngọc dưới chân đối thủ để tránh sát trận.'];
 const d=state,now=()=>floor(((Fate.data.age-16)*1200+Fate.data.time)/80);
 const eligible=()=>Fate.mode&&Fate.data.step>=3&&Relics.can(2);
 const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
 const foe=()=>d.stage>=3&&d.stage<=5?Orders.groups[6].roster[d.stage-2]:null;
 const here=()=>!Spirit.active&&!offshore;
 const nav=p=>({x:p.x,y:p.y,z:p.z,name:p.name,quest:'wolf'});
 function target(){
   if(d.stage===0)return Orders.groups[2].gate;
   if(d.stage===1)return Orders.places.find(p=>p.cat==='caves'&&p.group===Orders.groups[3]);
   if(d.stage===2)return Orders.groups[3].summit;
   const m=foe();
   if(!m)return null;
   const p=Society.point(m);
   return p?{name:m.name,x:p[0],y:p[1],z:p[2]}:m
 }
 const distance=p=>here()&&p?hypot(hero.p[0]-p.x,hero.p[1]-p.y,hero.p[2]-p.z):Infinity;
 let note='',opened=false;
 function restore(raw){
    if(!raw)return;
    if(raw.v!==1)throw Error('Unknown expedition save');
    if(!valid(raw.stage,6)||raw.stage>=2&&!valid(raw.path,1)||raw.stage>=3&&!valid(raw.decision,1))return;
    d.stage=raw.stage;
    if(d.stage>=2)d.path=raw.path;
    if(d.stage>=3)d.decision=raw.decision;
    d.day=valid(raw.day,160000000)?min(raw.day,now()):now();
    d.sand=d.stage>=3&&valid(raw.sand,4)?raw.sand:0;
    d.losses=valid(raw.losses,9999)?raw.losses:0
 }
 function guide(){
    const p=target();
    if(!p||!here())return;
    Frontier.guide(nav(p));hero.notice=p.name+' · F10 mở Dấu chân sói';hero.noticeTime=4
 }
 function advance(){
    if(Frontier.target?.quest==='wolf')Frontier.cancel();
    d.stage++;d.day=now();savePath()
 }
 // Four twenty-second shifts make one field day. Camping advances market,
 // crops and event deadlines, with no simulated attacks or free progress.
 function camp(){
    const f=Fate.data,skip=80-f.time%80;
    if(f.age+Number(f.time+skip>=1200)>=Fate.limit())return false;
    f.time+=skip;
    if(f.time>=1200){f.age++;f.time-=1200}
    Dwelling.tick(skip);Exchange.tick(skip);
    Almanac.tick({watch:true,attack:-1},skip);
    return true
 }
 function progress(cmd){
    const q=target(),m=market.player,b=m.bag,f=Fate.data;
    if(!eligible()||!q)return 'Từ Trúc Cơ, sau khi giao thuốc';
    if(!here())return 'Trở lại đất liền Nhân Giới';
    if(Orders.trial||Heaven.trial||Society.battle||Gameplay.inWave||hindered())return 'Hãy kết thúc trận hiện tại';
    if(distance(q)>(foe()?7:13))return 'Cần đến gần '+q.name;
    if(d.stage===0&&['herbs','silver'].includes(cmd)){
       if(cmd==='herbs'){
          if(b[1]<2)return 'Cần 2 linh thảo';
          b[1]-=2
       }else{
          if(m.money<10)return 'Cần 10 linh thạch';
          m.money-=10
       }
       advance();return 'Đã chuẩn bị hai phần lương khô. Dẫn đường tới hang đá ở Kim Ô.'
    }
    if([1,2].includes(d.stage)&&cmd==='camp'&&now()===d.day){
       if(!camp())return 'Sắp hết thọ nguyên, cần điều dưỡng';
       savePath();return 'Đã sang ngày mới. Kiểm tra hạn các sự kiện ở Lịch thế sự.'
    }
    if([1,2].includes(d.stage)&&now()<=d.day)return 'Dựng trại hoặc tự đi tiếp qua ngày mới';
    if(d.stage===1&&['rescue','dig'].includes(cmd)){
       if(cmd==='rescue'){
          if(!b[1])return 'Cần 1 linh thảo để băng bó';
          b[1]--;d.path=0;f.calm=min(100,f.calm+8);
          Society.recordLetter(Orders.groups[2].leader,'Cứu linh lang đưa thư',5)
       }else{
          if(b[0]<2)return 'Cần 2 huyền thiết để gia cố vách động';
          b[0]-=2;d.path=1;f.insight=min(100,f.insight+4)
       }
       advance();return d.path?'Tìm thấy mạch tinh sa dưới hốc đá.':'Vòng đồng vừa khít cổ sói. Một bức thư rơi ra.'
    }
    if(d.stage===2&&['pact','secret'].includes(cmd)){
       d.decision=Number(cmd==='secret');
       d.sand=1+d.decision+d.path;
       if(d.decision)m.money+=16;
       else f.merit+=6;
       Almanac.diplomacy(2,d.decision?-1:2,d.decision?'Đội đào quặng giữ kín đường mạch':'Hai bộ lạc chung đường vận tải');
       Almanac.diplomacy(3,1,'Kim Ô mở đường tới kỳ hội Long Khuyết');
       advance();return 'Nhận '+d.sand+' tinh sa · Có thể bồi dưỡng pháp bảo bản mệnh tại xưởng rèn'
    }
    if(foe()&&cmd==='duel'){
       if(!Relics.can(3))return 'Cần Kết Đan để dự đại hội';
       const rival=foe();
       if(!Society.challenge(rival,d.stage-3))return 'Tới gần đối thủ và chờ cả hai sẵn sàng';
       return 'fight'
    }
    return ''
 }
 function hindered(){return hero.watch||hero.inspect||Spirit.busy||Heaven.bloom||hero.cast>=0}
 function finish(m,round,won){
   if(round!==d.stage-3||m!==foe())return;
   if(won){
      if(d.stage===5){d.sand++;Fate.data.merit+=8;Almanac.diplomacy(6,1,'Hội đấu Long Khuyết đã tìm được quán quân')}
      advance()
   }else{d.losses=min(9999,d.losses+1);savePath()}
 }
 function forge(o){
   const r=Relics.data.items[o.id];
   if(!d.sand||Relics.data.soul!==o.id||r.feed===9)return 'Cần tinh sa và pháp bảo bản mệnh chưa viên mãn';
   d.sand--;r.feed=min(9,r.feed+2);r.wear=30;Relics.grow(5);return 'Tinh sa đã hòa vào '+o.name+' · Phục hồi toàn bộ độ bền'
 }
 function handle(cmd){
   note='';
   if(cmd==='wolf'){opened=true;return}
   if(cmd==='journal'){opened=false;return}
   if(cmd==='route'&&eligible()&&target()){
      if(!here()){note='Hãy trở về đất liền Nhân Giới';return}
      return 'route'
   }
   note=progress(cmd);if(note==='fight'){note='';return 'fight'}
 }
 function draw(h,t,instance,rune,glow,beam){
   if(!here()||!eligible()||d.stage>2||(!d.stage&&Frontier.target?.quest!=='wolf'))return;
   const q=target();if(distance(q)>90)return;
   const p=[q.x,q.y,q.z+.09],c=d.stage===1?[.45,.89,.87]:Gold;
   rune('gua',p,X,Y,2.15,-t*.19,c,.69);
   for(let j=0;j<3;j++){
      const a=j*2.0944+t*.6,x=add(p,[cos(a),sin(a),.69+.17*sin(t*2+j)],1.32);
      instance('shard',compose(at(x),RZ(a),sc(.16,.16,.51)),c,71.8,3);
      glow(x,.61,c,.63)
   }
   beam(p,add(p,Z,5.5),.095,c,.46)
 }
 function panel(btn){
   let html='<div class="fRow"><b>Mộ Lan · Dấu chân sói</b>'+btn('journal','Mật thư')+'</div>'+
      '<h3>'+names[d.stage]+'</h3><small>Ngày đường '+(now()+1)+' · '+d.sand+' tinh sa · '+d.losses+' trận chưa vượt</small>';
   if(note)html+='<p class="fMail" role="status">'+note+'</p>';
   if(!eligible())return html+'<p>Giao thuốc ở Thanh Khê rồi đạt Trúc Cơ để lên đường.</p>';
   const at=target(),dist=distance(at);
   if(at)html+='<div class="fRow"><b>'+at.name+' · '+(Number.isFinite(dist)?Math.round(dist)+' m':'Nhân Giới')+'</b>'+btn('route','Dẫn đường')+'</div>';
   if(d.stage===0)return html+'<p>Người giữ cổng Trường Phong nhặt được một vòng đồng khắc tên đứa con đã mất. Từ đó có vết chân sói kéo về phía bắc. Chuẩn bị lương khô cho chuyến đi ba ngày.</p><div class="baoNav">'+btn('herbs','Đổi dược lấy lương','2 linh thảo')+btn('silver','Mua lương khô','10 linh thạch')+'</div>';
   if(d.stage<3&&now()<=d.day)return html+'<p>Đến đích rồi dựng trại để sang ngày mới, hoặc tự đi qua bốn ca. Dựng trại làm thời hạn chợ, thư và sự kiện trôi nhanh.</p>'+btn('camp','Dựng trại tại đích','Dùng lương dự trữ');
   if(d.stage===1)return html+'<p>Vết chân tách làm hai. Con sói bị kẹp chân dưới đá. Bên kia, nước sắp cuốn trôi mạch quặng phát sáng. Chỉ kịp cứu một bên.</p><div class="baoNav">'+btn('rescue','Cứu sói','1 thảo · +8 tâm cảnh')+btn('dig','Gia cố hầm','2 thiết · +4 ngộ tính, thêm 1 tinh sa')+'</div>';
   if(d.stage===2)return html+'<p>'+(d.path?'Trong vỉa quặng có mảnh bản đồ của người thợ cuối cùng.':'Thư buộc trên cổ sói nói người con năm xưa đã tìm thấy một con đường.')+' Đường mạch nối hai bộ lạc. Ai được quyền biết?</p><div class="baoNav">'+btn('pact','Chia bản đồ','Hai bộ cùng mạnh lên · +6 cống hiến')+btn('secret','Bán cho Kim Ô','Trường Phong suy yếu · +16 linh thạch và 1 tinh sa')+'</div>';
   if(d.stage===6)return html+'<p>Long Khuyết treo vòng đồng trên đài. '+(d.decision?'Thương nhân mang quặng đi. Người Trường Phong vẫn tìm lối qua núi.':'Hai bộ lạc cùng dìu những đoàn xe đầu tiên qua đường núi.')+' Quán quân nhận 1 tinh sa và 8 cống hiến.</p>';
   return html+'<p>Đại Tấn · Hội đấu Long Khuyết · '+(d.stage-2)+'/3</p><p>'+foe().art+' · '+rules[d.stage-3]+' Dùng J trong 3,8 m để phá hộ thể. Mỗi trận 35 giây, rời xa 20 m sẽ hủy. Có thể thử lại.</p>'+btn('duel','Thách đấu '+foe().name,'Từ Kết Đan · Đứng cách dưới 7 m')
 }
 return {state,target,restore,handle,panel,draw,guide,finish,forge,reset(){opened=false;note=''},get opened(){return opened}}
})();
