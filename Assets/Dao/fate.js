'use strict';
// "Chứng đạo" has a separate, opt-in save namespace. No legacy realm index
// changes. Early ranks live in the prologue, high ranks extend the same table.
const Fate=(()=>{
 const mode=new URLSearchParams(location.search).get('phamnhan')==='1';
 const key=k=>mode?k+'.PhamNhan.1':k;
 const {min,max,hypot,round,ceil,floor,cos,sin}=Math;
 const periods=['sơ kỳ','trung kỳ','hậu kỳ','viên mãn'];
 const tiers=[
   ['pham','Phàm Nhân',12,86],['the','Luyện Thể',24,96],
   ...Array.from({length:13},(_,i)=>['khi-'+(i+1),'Luyện Khí tầng '+(i+1),26+5*i+floor(i*i*.67),106+i*3]),
   ...periods.map((a,i)=>['truc-'+i,'Trúc Cơ '+a,[195,236,296,371][i],210+i*10]),
   ...periods.map((a,i)=>['dan-'+i,'Kết Đan '+a,[410,490,605,780][i],490+i*25])
 ].map(([id,name,cap,limit],i)=>({id,name,cap,limit,waves:i===14?2:i===18?3:i===22?4:0}));
 const immortal=[
   ['Kim Tiên',5700,'Kim Hà Tẩy Tủy','fff2ac','lotus',9],
   ['Thái Ất',7300,'Tử Vi Hợp Đạo','b897ff','gua',10],
   ['Đại La',9600,'Bách Xuyên Hợp Nhất','54efe9','sigil',11],
   ['Đạo Tổ',12800,'Thiên Địa Quy Nguyên','ffe296','ring',12],
   ['Chí Tôn',16500,'Vạn Giới Triều Thiên','ffbc79','fret',13]
 ];
 const roots=[
   {name:'Mộc linh căn',desc:'Tụ khí mạnh khi có linh thảo. Mỗi lần hái nhận thêm một nhánh.'},
   {name:'Lôi linh căn',desc:'Thêm một tầng hộ thể khi độ kiếp. Kiếm pháp mạnh hơn.'},
   {name:'Thủy linh căn',desc:'Căn cơ phục hồi nhanh hơn khi điều tức. Tĩnh tâm dễ hơn.'}
 ];
 const houses=[
   {name:'Nhà hái thuốc',desc:'Lâm Nghi quen mặt bạn, tặng một phần linh thảo sau việc đầu.',clan:0},
   {name:'Nhà thợ rèn',desc:'Dư Hoài để dành hai phần huyền thiết khi bạn lập công.',clan:1},
   {name:'Nhà chèo đò',desc:'Thẩm gia trả thêm tiền công và chỉ cách rèn thể.',clan:2}
 ];
 const d={v:1,origin:-1,root:0,tier:0,qi:0,step:0,cuts:0,choice:'',age:16,time:0,body:0,calm:0,base:60,injury:0,
   merit:0,exam:'',peer:false,allegiance:-2,manual:'',breaths:0,insight:0,laws:0,guard:0,heart:0,tribulation:false,years:0,history:[]};
 const early=()=>mode&&d.tier<tiers.length;
 const current=()=>tiers[d.tier];
 const cap=()=>early()?current().cap:cost[dao.stage];
 const xp=()=>early()?d.qi:dao.xp;
 const full=()=>cap()>0&&xp()>=cap();
 const title=()=>early()?current().name:dao.stage===12&&d.tribulation?'Độ Kiếp':
   [2,5,8,11].includes(dao.stage)&&full()?stages[dao.stage].replace('hậu kỳ','viên mãn'):stages[dao.stage];
 const limit=()=>(early()?current().limit:[1000,1100,1200,2000,2100,2200,4500,5000,5500,9000,10000,11000,20000][dao.stage]??Infinity)+Workshop.data.years;
 const canFly=()=>!early()||d.tier>=15;
 const stage=()=>early()?d.tier:tiers.length+dao.stage;
 const family=()=>houses[d.origin];
 const skills=[3,5,8,11,14,4];
 const sense=()=>min(1,(d.base+20)/100);
 const site=(x,y,name)=>({x,y,z:-51.92,name,quest:'prologue'});
 const herb=site(-2.2,-277.8,'Bờ thuốc Thanh Khê'),post=site(.15,-273.1,'Sân tập kiếm'),doctor=site(1.68,-270.3,'Hẹn Lâm Nghi');
 const lesson=[
  [herb,'L · Hái linh thảo cho Lâm Nghi'],[post,'J · Luyện ba đường kiếm'],[doctor,'L · Mang thuốc tới chỗ hẹn']
 ];
 const point=()=>early()?lesson[d.step]?.[0]:null;
 const inRange=m=>!!m&&!offshore&&!Spirit.active&&hypot(hero.p[0]-m.x,hero.p[1]-m.y,hero.p[2]-m.z)<2.55;
 function restore(rec){
    if(!mode||!rec||rec.v!==1||!houses[rec.origin]||!Number.isInteger(rec.origin))return;
    const bounds={origin:2,root:2,tier:23,step:3,cuts:3,qi:780,age:9999999,time:1199.999,body:100,base:100,injury:5,calm:100,merit:999999,breaths:999999,insight:100,laws:100,guard:2,heart:30,years:999999};
    for(const [k,m] of Object.entries(bounds)){
       if(!Number.isFinite(rec[k]))continue;
       const v=max(0,min(rec[k],m));d[k]=['qi','time','body','calm','base'].includes(k)?v:floor(v)
    }
    d.peer=rec.peer===true;
    if(d.tier>=15&&Number.isInteger(rec.allegiance)&&rec.allegiance>=-1&&rec.allegiance<20)d.allegiance=rec.allegiance;
    if(early())d.qi=min(current().cap,d.qi);
    d.tribulation=rec.tribulation===true;
    for(const [k,values] of Object.entries({choice:['give','sell'],exam:['Tạp dịch','Ngoại môn','Nội môn'],manual:['Trường Xuân','Thiết Cốt','Tĩnh Thủy']}))if(values.includes(rec[k]))d[k]=rec[k];
    // Only named events are rendered. Save contents never become markup.
    if(Array.isArray(rec.history))d.history=rec.history.filter(x=>typeof x==='string').slice(-8).map(x=>x.slice(0,100))
 }
 function log(text){d.history.push(d.age+' tuổi · '+text);if(d.history.length>8)d.history.shift()}
 function say(text,t=3.8){hero.notice=text;hero.noticeTime=t;redraw()}
 function deny(gate){
   if(!early()||d.tier>=gate)return false;
   say('Mở tại '+(tiers[gate]?.name||'Nguyên Anh sơ kỳ'),2.3);return true
 }
 let dialog,quick,choice=0,gift=0,tab=0,resume=false,stamp=0;
 function unlock(){
   if(!mode)return;
   const locks=[['#ultimate',23],['#wings',19],['#blink',19],['#raceSkillBtn',2]];
   for(const [k,i] of locks)$(k)?.classList.toggle('fLocked',stage()<i);
   [...$('#artPanel').children].forEach((b,i)=>b.classList.toggle('fLocked',stage()<skills[i]));
   document.body.classList.toggle('apprentice',early());
   Journal.sync()
 }
 function gain(n){
   if(!early()||d.origin<0||!Number.isFinite(n)||n<=0||d.step<3)return;
   const old=full();d.qi=min(d.qi+n,current().cap);
   if(!old&&full()){
     hero.meditating=false;
     say(need()||'Tu vi đã đủ · K để đột phá');savePath();pin()
   }
 }
 function factor(){
    if(!mode)return 1;
    const root=d.root===0&&market.player.bag[1]?1.21:d.root===2?1.09:1;
    const method=d.manual==='Trường Xuân'?1.22:d.manual==='Tĩnh Thủy'?1.06:1;
    const field=d.allegiance===-1&&!Exchange.atStall()&&!Dwelling.home()&&!Orders.retreat(hero);
    return root*method*(field?1.12:1)*Workshop.bonus()*(Chronicle.benefit('oath',1)?1.08:1)*(1+Relics.mod("train"))*(.68+.31*sense()+d.insight*.002+d.calm*.0017)*(1-.1*d.injury)*(d.age>=limit()?.5:1)
 }
 function power(){
   if(!mode)return 1;
   return (early()?.4+d.tier*.026:1)*(d.root===1?1.1:1)*(d.manual==='Thiết Cốt'?1.12:1)*(1-d.injury*.05)
 }
 function target(){
   if(d.step<3)return lesson[d.step][1]+(d.step===1?' · '+d.cuts+'/3':'');
   if(d.tier>=4&&!d.exam)return 'Khảo hạch tông môn · F6';
   return full()?need()||'K · Đột phá':d.injury?'F6 · Điều dưỡng':'K · Tụ khí, Enter đúng nhịp'
 }
 function guide(){
   if(Spirit.active)return;
   if(early()&&point()){Frontier.track(point());if(d.step)Frontier.aim();lastMap=-Infinity}
   else if(Frontier.target?.quest==='prologue')Frontier.cancel()
 }
 function pin(){
    if(!early()||!$('#daoPin'))return;
    const b=$('#daoPin');b.querySelector('b').textContent=d.step<3?'Thanh Khê · '+(d.step+1)+'/3':d.exam||'Đường nhập môn';
    b.querySelector('small').textContent=target();b.title=target();b.setAttribute('aria-label',target()+' · F3')
 }
 function action(){
    if(!early()||!inRange(point()))return false;
    if(d.step===0){
       market.player.bag[1]+=d.root===0?3:2;d.step++;log('Hái thuốc bên bến');say('Mang kiếm ra sân tập · Dùng J ba lần')
    }else if(d.step===1){say('Chém ba lần bằng phím J hoặc nút Chém');return true}
    else{show(1);return true}
    guide();pin();savePath();return true
 }
 function cut(){
   if(!early()||d.step!==1||!inRange(post))return;
   d.cuts++;d.body+=6;
   if(d.cuts===3){d.step=2;guide();say('Đã luyện đủ ba đường kiếm · Gặp Lâm Nghi')}
   else say('Đường kiếm thứ '+d.cuts+' / 3',1);
   pin();savePath()
 }
 function deliver(give){
   if(!early()||d.step!==2||!inRange(doctor))return;
   const a=market.player;
   if(!a.bag[1]){d.step=0;d.cuts=0;guide();pin();savePath();say('Hái lại linh thảo bên bến');return}
   a.bag[1]--;d.choice=give?'give':'sell';
   market.clans[0].trust+=give?22:3;market.people[3].bond+=give?12:3;
   a.money+=(give?8:24)+(d.origin===2?12:0);
   if(d.origin===0)a.bag[1]++;
   if(d.origin===1)a.bag[0]+=2;
   if(d.origin===2)d.body+=12;
   if(give)a.bag[2]++;
   d.step=3;d.calm+=give?14:4;d.merit+=give?4:2;
   log(give?'Tặng thuốc cứu người':'Bán dược liệu lấy vốn');
   guide();gain(12);pin();savePath();say(roots[d.root].name+' · Nhấn K để luyện thể')
 }
 function breath(){
    if(!mode)return;
    d.breaths++;d.calm=min(100,d.calm+(d.root===2?17:11));d.base=min(100,d.base+5);
    if(d.breaths%2===0)d.insight=min(100,d.insight+1);
    pin()
 }
 function grade(){
    return min(3,+(d.body>=28)+ +(d.calm>=20)+ +(d.breaths>=1)+Number(d.peer))
 }
 function ties(){
    const partner=d.allegiance,known=Orders.groups.filter(g=>g.i===18||g.leader.life?.r.known&&g.leader.life.r.trust>=10);
    const current=partner===-2?'Chưa chọn':partner===-1?'Tán tu':'Minh hữu '+Orders.groups[partner].name;
    return '<h3>Thân phận · '+current+'</h3><p>Tán tu tụ khí nhanh hơn 12% ngoài phường thị và động phủ. Giúp môn phái đã kết giao trong Lịch thế sự nhận thêm 2 cống hiến. Từ 10 tín nhiệm với một tông chủ đã gặp, có thể chọn môn phái của họ.</p>'+
       '<small>'+(partner===-2?'Lần chọn đầu miễn phí':'Đổi thân phận tốn 3 cống hiến')+' · Giữ công pháp đã học.</small><div class="baoNav">'+
       (partner===-1?'':btn('tie-1','Làm tán tu'))+known.filter(g=>g.i!==partner).map(g=>btn('tie'+g.i,'Kết giao '+g.name)).join('')+'</div>'
 }
 function study(i){
   if(!early()||d.tier<4||d.exam)return;
   d.exam=grade()>=3?'Nội môn':grade()===2?'Ngoại môn':'Tạp dịch';
   d.manual=['Trường Xuân','Thiết Cốt','Tĩnh Thủy'][i];
   d.merit+=1+2*grade();market.player.money+=8*grade();
   log('Nhập '+d.exam+' · '+d.manual);pin();savePath()
 }
 // Every gate has a repeatable recovery route. A missed strike never spends
 // the ascension item and a failed trial does not consume a campaign rank.
 const mastery=()=>d.insight+d.laws*3;
 function need(){
    if(!mode)return '';
    if(early()){
      if(d.step<3)return target();
      if(d.tier>=4&&!d.exam)return 'Khảo hạch tông môn · F6';
      if(d.tier===14&&d.body<30)return 'Rèn thể · Chạy thêm '+ceil((30-d.body)*2)+' m';
      if(d.tier===18&&d.calm<28)return 'Tĩnh tâm đạt 28 · F6';
      if(d.tier===22&&mastery()<4)return 'Cần 4 ngộ tính · F6'
    }else{
      if(dao.stage>=5&&Spirit.needsEntry())return '';
      if(dao.stage>=5&&!Spirit.active)return 'Trở về Linh Giới · F4';
      if(dao.stage>=5&&Spirit.data.step<min(7,dao.stage-3))return 'Hoàn thành thử thách Linh Giới '+min(7,dao.stage-3)+' · F4';
      if(dao.stage>=5&&d.laws<dao.stage-4)return 'Cần '+(dao.stage-4)+' lần ngộ pháp tắc · F6';
      if([2,5,8,11,12,13,14,15,16,17].includes(dao.stage)&&d.heart<dao.stage-1)return 'Vượt tâm ma ở Đạo lộ · F6'
    }
    if(d.injury>=3)return 'Cần điều dưỡng · F6';
    if(d.base<40)return 'Căn cơ yếu · Điều dưỡng ở Đạo lộ';
    if(d.age>=limit()&&d.calm<24)return 'Thọ nguyên cạn · Tĩnh tâm để nghịch mệnh';
    return ''
 }
 function openTrial(){
    if(!mode)return false;
    const reason=need();
    if(reason){say(reason);show();return true}
    if(early()){
      const {waves}=current();
      if(waves)Heaven.test(waves,d.tier===14?1:d.tier===18?2:3);
      else advance();
      return true
    }
    if(dao.stage===12&&!d.tribulation){Heaven.test(8,12);return true}
    return false
 }
 function advance(){
    if(!mode||!full())return;
    if(!early()&&dao.stage===12&&!d.tribulation){
      d.tribulation=true;d.age+=12;d.guard=0;d.insight=min(100,d.insight+4);
      log('Đã nhập Độ Kiếp');Heaven.announce(12,'Độ Kiếp');savePath();return
    }
    if(!early())return;
    const prev=current();
    d.age+=prev.waves?3:1;d.tier++;d.qi=0;d.base=min(100,d.base+3);d.merit+=1;
    d.insight=min(100,d.insight+(prev.waves?3:0));d.guard=0;
    if(!early()){dao.stage=0;dao.xp=0;hero.noticeTime=0}
    log('Đột phá '+title());unlock();savePath();
    Heaven.announce(prev.waves?prev.waves:1+d.tier%2,title())
 }
 function after(){
    if(!mode)return;
    d.age+=dao.stage>=12?32:dao.stage>=5?9:4;
    d.insight=min(100,d.insight+2);d.guard=0;d.merit+=dao.stage+2;log('Đột phá '+title())
 }
 function fail(){
   if(!mode)return;
   d.injury=min(5,d.injury+1);d.base=max(15,d.base-9);d.guard=0;
   log('Lôi kiếp thất bại · Cần điều dưỡng');savePath()
 }
 function shields(){return mode?d.guard+ +(d.root===1)+ +(d.manual==='Thiết Cốt'):0}
 function consume(i,n=1){
   if(market.player.bag[i]<n)return false;
   market.player.bag[i]-=n;return true
 }
 function use(action){
    if(!mode||d.step<3)return;
    if(Heaven.trial||Heaven.bloom||hero.cast>=0||heart){say('Hãy chờ kết thúc thử thách');return}
    let note='';
    if(/^tie(-1|[0-9]|1[0-9])$/.test(action)){
       const id=Number(action.slice(3)),g=Orders.groups[id],fee=d.allegiance===-2?0:3;
       if(d.tier<15||!d.exam||id===d.allegiance)return;
       if(id>=0&&id!==18&&(!g.leader.life?.r.known||g.leader.life.r.trust<10))return;
       if(d.merit<fee){say('Cần 3 cống hiến để đổi thân phận');return}
       d.merit-=fee;d.allegiance=id;note=id===-1?'Rời môn làm tán tu':'Kết giao với '+g.name;
       log(note);savePath();pin();say(note);return
    }
    switch(action){
      case 'quiet':
        if(!Gameplay.spendMp(20)){say('Cần 20 linh lực · Chờ hồi phục');return}
        d.calm=min(100,d.calm+12);d.base=min(100,d.base+4);d.insight=min(100,d.insight+1);
        note='Điều tức · Tâm cảnh +12';break;
      case 'heal':
        if(!consume(1)&&!Gameplay.spendMp(40)){say('Cần linh thảo hoặc 40 linh lực');return}
        d.injury=max(0,d.injury-2);d.base=min(100,d.base+21);Gameplay.healHero(.27);
        note='Điều dưỡng · Căn cơ +21';break;
      case 'guard':
        if(d.guard>=2)return;
        if(!consume(2)&&!consume(0,2)){say('Cần 1 Tụ Khí Đan hoặc 2 huyền thiết');return}
        d.guard++;note='Khắc hộ phù · Thêm một tầng hộ thể cho lần độ kiếp tới';break;
      case 'retreat':{
        if(d.age+1>=limit()){say('Thọ nguyên không đủ cho một năm bế quan');return}
        if(full()||!cap()){say('Không cần tích lũy thêm tu vi');return}
        if(!nearMarket()&&!Dwelling.home()&&!Orders.retreat(hero)&&!(Spirit.active&&hypot(hero.p[0]+782,hero.p[1]-253,hero.p[2]-156)<19)){say('Tới Thanh Khê, động phủ hoặc Linh địa tu luyện');return}
        if(!consume(2)){say('Cần Tụ Khí Đan · Mua ở Thanh Khê');return}
        Ambience.mark('breath');d.age++;d.years++;d.calm=min(100,d.calm+7);d.insight=min(100,d.insight+2);
        const n=min(cap()-xp(),round(cap()*.31*factor())+15);learn(n);
        note='Bế quan một năm · +'+round(n)+' tu vi';break
      }
      case 'law':
        if(!Spirit.active||Spirit.data.step<2){say('Nhận Diệt Trần Đan tại Phi Linh Điện');return}
        if(![5,11,12].some(i=>{const m=SpiritLand.sites[i];return hypot(m.x-hero.p[0],m.y-hero.p[1],m.z-hero.p[2])<17})){
          say('Tìm Trưởng Lão Hội, Thánh Đảo hoặc Linh địa tu luyện');return
        }
        if(d.laws>=dao.stage-3){say('Cần đột phá để lĩnh ngộ tiếp');return}
        if(d.calm<13||!Gameplay.spendMp(42)){say('Cần tâm cảnh 13 và 42 linh lực');return}
        if(Relics.data.depth[Relics.data.law]>=5){Gameplay.healHero(0,42);say('Đạo này đã đầy · Đổi pháp tắc trong F8');return}
        d.calm-=13;d.laws++;Relics.enlighten();note='Ngộ '+Treasury.laws[Relics.data.law][0]+' đạo · Pháp tắc '+d.laws;break;
      case 'heart':
        if(early()||d.heart>=dao.stage-1)return;
        if(d.calm<20){say('Tâm cảnh chưa đủ 20 · Điều tức hoặc nhập định');return}
        d.calm-=20;heart={time:0,order:[(dao.stage+d.heart)%3,(dao.stage*2+d.heart+1)%3,(dao.stage+2)%3],index:0};
        if(dao.stage>=5)heart.order.push((d.root+dao.stage+1)%3);
        if(dao.stage>=12)heart.order.push((d.years+d.laws+2)%3);
        note='Tâm ma · Nhớ '+heart.order.length+' ấn rồi chạm theo đúng thứ tự';break;
      default:return
    }
    if(!heart)log(note);
    savePath();pin();say(note);audioCue('swirl',.26)
 }
 let heart=null;
 const seals=['Sơn','Nguyệt','Hải'];
 function memory(i){
    if(!heart||heart.time<3.2)return;
    if(i!==heart.order[heart.index]){
      heart=null;d.injury=min(5,d.injury+1);say('Tâm ma nhiễu loạn · Điều tức để thử lại')
    }else if(++heart.index===heart.order.length){
      heart=null;d.heart=max(d.heart+1,dao.stage-1);log('Đã vượt tầng tâm ma '+d.heart);say('Đạo tâm vững vàng · Vượt tâm ma');audioCue('clang',.42)
    }
    savePath()
 }
 function step(h,dt){
   if(!mode||d.origin<0)return;
   d.time+=dt;
   if(d.time>=1200){d.time-=1200;d.age++;savePath()}
   if(heart){
     heart.time+=dt;
     if(heart.time>24||Heaven.trial){heart=null;say('Tâm ma tan đi · Có thể thử lại')}
   }
   const e=$('#fHeart');
   if(heart){
     const t=heart.time,caption=t<3.2?heart.order.map(i=>seals[i]).join('　·　'):'Kết ấn  '+heart.index+' / '+heart.order.length+'　·　'+ceil(24-t)+' s';
     e.firstChild.textContent=caption;e.hidden=false;
     e.classList.toggle('recall',t>=3.2)
   }else if(!e.hidden)e.hidden=true;
   if(!h.flying&&h.run>.08)d.body=min(100,d.body+dt*2.7*h.run);
   if(h.meditating)d.calm=min(100,d.calm+dt*(d.manual==='Tĩnh Thủy'?1.5:.8));
   if(!early()){if(!quick.hidden)quick.hidden=true;return}
   const ready=inRange(point())&&h.cast<0&&!h.inspect&&!Heaven.trial;
   if(quick.hidden===ready)quick.hidden=!ready;
   if(ready){
     const line=target();if(quick.textContent!==line)quick.textContent=line
   }
   if(clock>stamp){pin();stamp=clock+.5}
 }
 function draw(h,t,instance,rune,glow,beam){
    if(!mode)return;
    if(heart){
       const a=add(h.p,Z,.1);rune('gua',a,X,Y,3.8,t*.5,[.9,.41,1],.7);
       for(let i=0;i<3;i++){
         const w=i*2.094+t,tip=add(a,[sin(w)*2,cos(w)*2,1.1+.7*sin(w+t)],1);
         glow(tip,1.2,[.65,.48,1],.52);beam(tip,add(tip,Z,3),.25,[.98,.55,1],.51)
       }
    }
    const m=point();if(!m||offshore||Spirit.active||hypot(h.p[0]-m.x,h.p[1]-m.y)>89)return;
    const a=[m.x,m.y,m.z+.1],g=add(a,Z,.93+.22*sin(t*2.73)),c=[[.27,1,.63],[1,.75,.28],[.32,.9,1]][d.step];
    rune('lotus',a,X,Y,1.26,t*.47,c,.88);rune('ring',a,X,Y,1.46,-t*.38,Gold,.84);
    instance('shard',compose(at(g),RZ(t),sc(.24,.24,.62)),c,71.81,3);
    beam(a,add(a,Z,4),.18,c,.71);glow(g,.97,c,.61)
 }
 const btn=(id,text,cls='')=>'<button data-f="'+id+'" class="'+cls+'">'+text+'</button>';
 function render(){
   const newLife=mode&&d.origin<0;
   const caption=!mode?'Hai con đường':newLife?'Xuất thân':tab===1?'Đơn thuốc còn thiếu':tab===2?'Đạo hữu':tab===3?'Tàng Bảo Các':tab===4?'Du hành':tab===5?'Mật thư':tab===8?'Trấn giới':tab===7?'Lịch thế sự':tab===6?'Bách Nghệ':'Đạo lộ';
   let body='';
   if(!mode){
     body='<p>Chơi từ một phàm nhân ở bến Thanh Khê với hành trang riêng. Nhân vật hiện tại vẫn ở ô lưu Tự do.</p><a href="?phamnhan=1" class="fGold">Mở ô Phàm Nhân　→</a>'
   }else if(newLife){
     const choose=(list,prefix,k)=>'<div class="fGrid">'+list.map((o,i)=>'<button data-f="'+prefix+i+'" aria-pressed="'+(i===k)+'"><b>'+o.name+'</b><small>'+o.desc+'</small></button>').join('')+'</div>';
     body='<p>Bạn mười sáu tuổi. Một toa thuốc gấp đưa bạn tới bến Thanh Khê, nơi người phàm và tu sĩ cùng tìm đường qua sông.</p>'+choose(houses,'o',choice)+'<h3>Thiên phú</h3>'+choose(roots,'r',gift)+'<div class="fRow"><small>Lựa chọn này theo bạn suốt hành trình.</small>'+btn('start','Đến Thanh Khê　→','fGold')+'</div>'
   }else if(tab===8){
     body=Dominion.panel()
   }else if(tab===7){
     body=Almanac.panel()
   }else if(tab===6){
     body=Workshop.panel()
   }else if(tab===5){
     body=Chronicle.panel()
   }else if(tab===4){
     body=Hangar.panel()
   }else if(tab===3){
     body=TreasuryBook.panel()
   }else if(tab===2){
     body=Society.panel()
   }else if(tab===1){
     body='<p>“Mẹ con người lái đò đang chờ ở bờ bên kia. Ta có thể trả tiền mua thuốc, nhưng chỉ còn một viên Tụ Khí Đan để phòng thân.”</p><div class="fStack">'+btn('give','Tặng thuốc · Lâm gia tin cậy, nhận đan và tiền công','fGold')+btn('sell','Bán với giá chợ · Nhận thêm 16 linh thạch')+'</div>'
   }else{
     const a=market.player,maxAge=limit(),exam=early()&&d.tier>=4&&!d.exam;
     const subtitle=early()?target():full()?need()||'K · Đột phá':!cap()?'Đạo thành · Tiếp tục du hành':Spirit.active?'Chạm vào bản đồ để tìm thử thách':'F3 · Tiếp tục Thiên thư';
     const meter=(name,value)=>'<span>'+name+'<b>'+value+'</b></span>';
     body='<div class="fHeading"><b>'+title()+'</b><small>'+family().name+'　·　'+roots[d.root].name+'　·　'+(d.exam||'Chưa nhập môn')+'</small></div>'+
       '<div class="fStats">'+meter('Tu vi',floor(xp())+' / '+(cap()||'Viên mãn'))+meter('Thọ nguyên',d.age+' / '+(Number.isFinite(maxAge)?maxAge:'∞'))+meter('Thể chất',floor(d.body))+meter('Tâm cảnh',floor(d.calm))+meter('Căn cơ',round(d.base))+meter('Ngộ tính',d.insight)+meter('Thương thế',d.injury+' / 5')+meter('Tâm ma đã vượt',d.heart)+meter('Pháp tắc',d.laws)+meter('Hộ phù',d.guard+' / 2')+meter('Cống hiến',d.merit)+meter('Linh thạch',a.money)+'</div>'+
       '<div class="fRow"><strong>'+subtitle+'</strong>'+btn('guide',point()?'Về bến và dẫn đường':'Trở lại','fGold')+'</div>';
     body+=Society.summary()+TreasuryBook.summary()+Hangar.summary()+Chronicle.summary()+Workshop.summary()+Almanac.summary()+Dominion.summary();
     if(exam)body+='<h3>Khảo hạch · '+grade()+' / 3</h3><p>Đạt 28 thể chất bằng chạy bộ, 20 tâm cảnh bằng nhập định, tụ khí đúng nhịp một lần bằng Enter. Điểm hiện tại xếp bạn vào '+(grade()===3?'nội môn':grade()===2?'ngoại môn':'hàng tạp dịch')+'. '+(d.peer?'Đã thắng đồng môn, cộng một điểm dự phòng.':'Tùy chọn ở Thanh Khê · Dùng F7 tỉ thí với một đệ tử ở bến, thắng được bù một điểm còn thiếu.')+'</p><div class="fGrid">'+btn('study0','Trường Xuân · Tụ khí +22%')+btn('study1','Thiết Cốt · Hộ thể +1')+btn('study2','Tĩnh Thủy · Tịnh tâm nhanh')+'</div>';
     if(d.exam&&d.tier>=15)body+=ties();
     if(d.step===3)body+='<h3>'+(d.manual||'Nhập môn')+'</h3><small>Linh thảo × '+a.bag[1]+'　 Tụ Khí Đan × '+a.bag[2]+'　 Huyền thiết × '+a.bag[0]+'</small><div class="fGrid">'+btn('quiet','Điều tức<small>20 linh lực · Tâm cảnh +12, ngộ tính +1</small>')+btn('heal','Điều dưỡng<small>1 linh thảo hoặc 40 linh lực · Hồi căn cơ, trị thương</small>')+btn('guard','Khắc hộ phù<small>1 đan hoặc 2 huyền thiết · Đỡ thêm một đợt</small>')+btn('retreat','Bế quan một năm<small>1 đan · Tại Thanh Khê, động phủ hoặc linh địa</small>')+(!early()?btn('heart','Phá tâm ma<small>20 tâm cảnh · Ghi nhớ ba ấn</small>')+btn('law','Ngộ pháp tắc<small>13 tâm cảnh và 42 linh lực · Tại các thánh địa</small>'):'')+'</div>';
     body+='<p class="fHint">'+(early()?'Space để nhảy trước Trúc Cơ. Mở Tộc Kỹ ở Luyện Khí, ngự kiếm ở Trúc Cơ, Phong Lôi Sí ở Kết Đan và Đại Canh khi kết Nguyên Anh. ':'')+'Một năm trôi qua sau 20 phút chơi. Cạn thọ nguyên làm chậm tụ khí. Tĩnh tâm để đột phá và kéo dài tuổi thọ.</p><div id="fHistory"></div><div class="fRow"><small>Ô lưu Phàm Nhân · '+(dao.saveOK?'Trên thiết bị':'Chỉ trong phiên này')+'</small><a href="./">Ô Tự do　↗</a></div>'
   }
   dialog.innerHTML='<div class="fHero"><div><small>PHÀM NHÂN CHỨNG ĐẠO</small><h2>'+caption+'</h2></div>'+(newLife?'':btn('close','×','fClose'))+'</div><div class="fBody">'+body+'</div>';
   if($('#fHistory'))$('#fHistory').textContent=d.history.slice(-3).reverse().join('　•　')
 }
 function show(page=0){
   if(dialog?.open||!ready||!hero||film||Heaven.trial||Orders.trial||Spirit.busy||document.querySelector('dialog[open]'))return;
   if(!bookPanel.hidden)toggleLedger(false);
   stopMovement();hidePanel();$('#hint').hidden=true;tab=page;resume=playing;playing=false;last=0;
   if(tab===7)Almanac.select();
   if(tab===6)Workshop.select();
   if(tab===5)Chronicle.select();
   if(tab===4)Hangar.select();
   if(tab===3)TreasuryBook.select();
   if(tab===2)Society.select();
   render();dialog.showModal();if(tab===3)TreasuryBook.paint()
 }
 function close(){
   if(!dialog.open||mode&&d.origin<0)return;
   dialog.close();playing=resume;last=0;state();redraw()
 }
 function start(){
    if(d.origin>=0||!mode)return;
    d.origin=choice;d.root=gift;market.clans[choice].trust+=9;
    Object.assign(market.player,{money:0,bag:[0,0,0,0],tier:0,due:0});
    Gameplay.data.pills={hp:0,mp:0};Gameplay.save();
    log('Vào Thanh Khê · '+family().name);close();goto(24);guide();pin();savePath();
    say('Theo ánh xanh bên bến · L để hái thuốc',5)
 }
 function install(){
   dialog=document.createElement('dialog');dialog.id='fBook';dialog.setAttribute('aria-label','Phàm Nhân Chứng Đạo');
   document.body.append(dialog);
   dialog.oncancel=e=>{e.preventDefault();close()};
   dialog.onclick=e=>{
     const domain=e.target.closest('[data-domain]');
     if(domain&&mode&&d.origin>=0){
       const result=Dominion.handle(domain.dataset.domain);
       if(result==='start'){close();return}
       if(result?.site!=null){close();Spirit.followSite(result.site);return}
       tab=result==='back'?0:8;render();dialog.scrollTop=0;return
     }
     const season=e.target.closest('[data-event]');
     if(season&&mode&&d.origin>=0){
       const result=Almanac.handle(season.dataset.event);
       if(typeof result==='object'){close();Almanac.guide(result);return}
       if(result==='market')Workshop.select();
       tab=result==='back'?0:result==='market'?6:7;render();dialog.scrollTop=0;return
     }
     const shop=e.target.closest('[data-shop]');
     if(shop&&mode&&d.origin>=0){
       const code=shop.dataset.shop,scroll=dialog.scrollTop,result=Workshop.handle(code);
       if(result==='close'||result==='retreat'||result==='guide'){
          close();if(result==='guide')Dwelling.guide();else if(result==='retreat')use('retreat');return
       }
       tab=result==='back'?0:6;render();dialog.scrollTop=/^(tab|open|back)/.test(code)?0:scroll;return
     }
     const ink=e.target.closest('[data-ink]');
     if(ink&&mode&&d.origin>=0){
       const result=Chronicle.handle(ink.dataset.ink);
       if(result==='route'||result==='fight'){
          close();if(result==='route')Expedition.guide();return
       }
       if(result==='guide'||result==='boss'){close();Chronicle[result]();return}
       tab=result==='back'?0:5;render();dialog.scrollTop=0;return
     }
     const trip=e.target.closest('[data-trip]');
     if(trip&&mode&&d.origin>=0){
       const scroll=dialog.scrollTop,code=trip.dataset.trip,result=Hangar.handle(code);
       if(result==='launch'){
          close();exitPortrait();hero.wings=false;hero.drop=false;if(!hero.flying)takeFlight();return
       }
       tab=result==='back'?0:4;render();if(tab===4)Hangar.paint();dialog.scrollTop=/^(open|back|pick)/.test(code)?0:scroll;return
     }
     const treasure=e.target.closest('[data-vault]');
     if(treasure&&mode&&d.origin>=0){
       const code=treasure.dataset.vault,scroll=dialog.scrollTop;
       const result=TreasuryBook.handle(code);
       if(result==='portrait'||result==='use'){
          close();if(result==='portrait'){if(!hero.inspect)togglePortrait()}else{exitPortrait();Relics.use()}return
       }
       tab=result==='back'?0:3;render();TreasuryBook.paint();
       dialog.scrollTop=/^(tab|open|back)/.test(code)?0:scroll;return
     }
     const social=e.target.closest('[data-social]');
     if(social&&mode&&d.origin>=0){
       const result=Society.handle(social.dataset.social);
       if(result==='close'){close();return}
       tab=result==='back'?0:2;render();dialog.scrollTop=0;return
     }
     const el=e.target.closest('[data-f]');if(!el)return;
     const a=el.dataset.f;
     if(/^o[012]$/.test(a)){choice=+a[1];render();return}
     if(/^r[012]$/.test(a)){gift=+a[1];render();return}
     if(a==='start'){start();return}
     close();
     if(a==='guide'&&point()){if(!nearMarket())goto(24);guide();return}
     if(a==='give'||a==='sell')deliver(a==='give');
     else if(a.startsWith('study'))study(+a.slice(-1));
     else if(a!=='close'&&a!=='guide')use(a)
   };
   window.addEventListener('keydown',e=>{
     if(e.ctrlKey||e.metaKey||e.altKey)return;
     if(dialog.open){
       e.stopImmediatePropagation();if(e.code==='Escape'||e.code==='F6'||e.code==='F7'||e.code==='F8'||e.code==='F9'||e.code==='F10'||e.code==='BracketLeft'){e.preventDefault();close()}return
     }
     if(mode&&e.code==='BracketRight'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show(7);return}
     if(mode&&e.code==='BracketLeft'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show(6);return}
     if(mode&&e.code==='F10'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show(5);return}
     if(mode&&e.code==='F9'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show(4);return}
     if(mode&&e.code==='F8'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show(3);return}
     if(mode&&e.code==='F7'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show(2);return}
     if(e.code==='F6'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();show()}
   },true);
   if(!mode)return;
   quick=document.createElement('button');quick.id='fQuick';quick.hidden=true;
   quick.onclick=()=>{if(d.step===1)attempt(slash);else action()};
   const panel=document.createElement('div');panel.id='fHeart';panel.hidden=true;
   panel.innerHTML='<strong></strong>'+seals.map((s,i)=>'<button data-i="'+i+'">'+s+'</button>').join('');
   panel.onclick=e=>{if(e.target.dataset.i!=null)memory(+e.target.dataset.i)};
   $('#hud').append(quick,panel);
   const role=document.createElement('button');role.id='fRole';role.textContent='Đạo lộ';role.title='Hồ sơ tu luyện · F6';role.onclick=()=>show();
   $('#marketButtons').append(role);unlock();
   if(early()){
     goto(24);guide();
     if(d.origin<0)show();
     else say(target())
   }
 }
 return {mode,key,tiers,immortal,early,canFly,restore,data:d,skills,install,show,step,draw,gain,factor,power,title,limit,cap,xp,full,pin,deny,need,openTrial,advance,after,fail,shields,action,cut,breath,
   get open(){return !!dialog?.open},get testing(){return !!heart}}
})();
