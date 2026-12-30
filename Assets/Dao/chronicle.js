'use strict';
// A second thread can be started at any point after the medicine quest.
// Branch decisions are stored by stable name, never by an NPC's array index.
const Chronicle=(()=>{
 const {abs,cos,sin,hypot,max,min,floor}=Math;
 const state={v:1,expedition:Expedition.state,choices:{},marks:[],tracking:false,progress:0};
 const choices=state.choices,site=(name,x,y,z)=>({name,x,y,z});
 const way=(k,key='summit')=>()=>Orders.groups[k][key];
 const sky=i=>()=>({...SpiritLand.sites[i],spirit:i});
 const bower=site('Bến Thanh Khê',-2.3,-277.7,-51.92);
 const booth=site('Quầy dược liệu',1.68,-270.3,-51.92),forge=site('Sân tập',.15,-273.1,-51.92);
 const camp=()=>Orders.places.find(p=>p.cat==='clans'&&p.group===Orders.groups[2]);
 const oldCave=()=>Orders.places.find(p=>p.cat==='caves'&&p.group===Orders.groups[0]);
 const pier=()=>{const [x,y,z]=positions[12];return site('Vân Cảng',x,y,z)};
 const port=()=>site('Bến Thiên Tinh Thành',15,oceanSpan-104,offshore?surface(15,-104,120)??3:3);
 const ever=id=>choices[id]!==undefined,left=id=>choices[id]===0;
 const ending=()=>left('oath')?(left('seal')?'Hội thuyền giữ cửa':'Bến hạc tự do'):(left('seal')?'Đèn canh hai giới':'Người chép sử vô danh');
 // Each route has an on-site decision. The first choice is never paid by
 // the second, or vice versa. Costs and available alternatives are shown.
 const road=[
  {id:'ink',gate:0,title:'Vệt mực dưới toa thuốc',area:'Thanh Khê',kind:'Điều tra',
   site:()=>Fate.data.origin===1?forge:bower,goal:'Đọc dấu ngược dưới ánh đèn',test:'visit',
   text:()=>Fate.data.choice==='give'?'Lâm Nghi trả lại tờ đơn. Mực ở mặt sau chỉ nổi khi gặp nước. Nàng đã nhìn thấy nét chữ ấy trên những chuyến thuyền không chở khách.':'Đồng tiền bán thuốc kẹp một mảnh giấy. Trên đó, tên của một người chết được ghi vào sổ xuất bến sáng mai.',
   opts:[['Gửi bản dập cho y quán','Tốn 1 linh thảo · Được 2 đan, tăng tình thân họ Lâm','herb'],['Bán dấu thuyền cho lái đò','Nhận 14 linh thạch · Mở lời khai của người chèo đò']]},
  {id:'school',gate:1,title:'Người điểm danh thứ mười',area:'Thanh Khê',kind:'Tông môn',
   site:()=>left('ink')?booth:forge,goal:'Thi đỗ khảo hạch trong Đạo lộ',test:'exam',
   text:()=>left('ink')?'Trong đơn ghi mười tên, nhưng y quán chỉ nhận chín người. Một học trò xin giữ kín cái tên cuối để mẹ mình khỏi bị đòi nợ.':'Lái đò thừa nhận đã dùng tên giả đưa một đứa trẻ qua sông. Người giám khảo muốn biết ai trả phí qua đò.',
   opts:[['Nhờ đồng môn bảo lãnh','Dùng 2 cống hiến · Lạc Vân Tông nhận lời','merit'],['Tự đứng tên bảo lãnh','Tăng tâm cảnh · Tìm đến người thợ ở Bách Xảo Viện']]},
  {id:'bell',gate:2,title:'Nửa khuôn chuông',area:'Thiên Nam',kind:'Truyền thừa',
   site:()=>way(left('school')?18:12)(),goal:'Dùng L chào tông chủ bên thềm',test:'meet',
   text:()=>left('school')?'Giang Thừa Vân mở hòm gỗ. Trong hòm là nửa khuôn chuông có khắc tên những môn sinh chưa từng trở về.':'Một thợ cả gõ lên nửa khuôn. Âm cuối dội về từ ngọn núi trống phía đông, nơi không còn vị sư phụ nào trông coi.',
   opts:[['Đúc lại theo lối cổ','Dùng 2 huyền thiết · Giảm 15% linh lực để ngự kiếm','ore'],['Giữ nguyên vết nứt','Tăng 8 ngộ tính · Nghe được tiếng vọng trong động phủ']]},
  {id:'echo',gate:2,title:'Tiếng gọi trong vách đá',area:'Biên cảnh Thiên Nam',kind:'Bí cảnh',
   site:oldCave,goal:'Nhập định 4 giây cạnh cửa động hoặc mở ấn bằng Kim Liên',test:'listen',
   text:()=>left('bell')?'Khuôn chuông rung lên. Một bàn tay bé xíu in trên lớp bụi. Từ vách đá vẳng ra tiếng đếm, rồi dừng ở số chín.':'Tiếng thứ mười không đến từ vách đá. Nó nằm trong một ống trúc cột vào chân hạc đưa thư.',
   opts:[['Chép bùa lên cánh hạc','Dùng 20 linh lực · Linh thú nhận thêm tu vi khi chiến đấu','mp'],['Gỡ bùa để hạc tự chọn đường','Nhận 4 linh thảo · Hạc hộ tống bay nhanh hơn']]},
  {id:'plains',gate:3,title:'Qua trảng cỏ cháy',area:'Mộ Lan',kind:'Hộ tống',
   site:camp,goal:'Đưa hạc thư đến thềm Trường Phong Bộ',test:'escort',
   text:()=>state.progress<1?'Một ngọn lửa đang lan ngược gió. Hạc thư không chịu bay khi mất dấu người dẫn. Theo cột sáng từ gia trại lên cao, giữ khoảng cách dưới 34 m.':'Người giữ lửa nhận thư. Ông kể hai bộ tộc chia một giếng nước. Nếu công bố đường ngầm, toán quân phía nam cũng sẽ tìm ra nó.',
   opts:[['Chia đường nước cho hai bộ','Được 6 cống hiến · Tới tế đàn Kim Ô'],['Giữ bí mật cho gia trại','Được 4 huyền thiết và 18 linh thạch · Đến Hổ Lao']]},
  {id:'summit',gate:3,title:'Tế đàn không lửa',area:'Thiên Môn Quan',kind:'Đàm phán',
   site:()=>way(left('plains')?3:4)(),test:'offer',goal:'Đến gặp người giữ ấn. Có thể thách đấu thủ hộ, dùng danh vọng hoặc nộp lễ',
   text:()=>left('plains')?'Kim Ô Thần Điện yêu cầu một lời thề. Nếu ngươi muốn qua cửa, hãy cho ta thấy ngươi xứng đáng giữ chiếc chuông.':'Người của Hổ Lao đã đợi sẵn. Trên bàn là bản sao con dấu ở Thanh Khê. Cùng một con thuyền lại được đăng ký dưới ba tên.',
   opts:[['Xin làm chứng trước đại hội','Cần 16 cống hiến hoặc thắng linh thú của tông môn · Nhận 26 linh thạch','rep'],['Đưa lễ lấy giấy thông hành','Dùng 2 Tụ Khí Đan · Nhận 5 huyền thiết','dan']]},
  {id:'oath',gate:4,title:'Một triều, hai bản sổ',area:'Đại Tấn',kind:'Đại hội',
   site:()=>way(left('summit')?6:7)(),goal:'Đối chiếu tên người mất tích tại đại điện bằng phím L',test:'meet',
   text:()=>left('summit')?'Trước sân rồng, hai người cùng nhận là chủ thuyền. Một người chở khách. Người còn lại đưa bóng của họ sang bờ bên kia.':'Thiên Cơ Lâu giấu hai bản danh sách trong cùng một trục gỗ. Danh tính được bán lại cho tu sĩ sắp hết tuổi thọ.',
   opts:[['Trao chứng cứ cho thương hội','Mở tuyến thương thuyền · Thêm 8 linh thạch mỗi vận đơn'],['Theo dõi bóng người về tiên phủ','Mở tuyến Vân Kính · Tăng 8% tốc độ nhập định']]},
  {id:'passage',gate:4,title:'Người trên chuyến cuối',area:'Đại Tấn và đại hải',kind:'Thương hội',
   site:()=>left('oath')?pier():way(8,'gate')(),test:'passage',
   goal:()=>left('oath')?'Giao một vận đơn F9 rồi trở lại Vân Cảng, hoặc ứng tiền ký quỹ':'Dùng Huyền Băng để hiện hình tấm gương',
   text:()=>left('oath')?'Tại Vân Cảng, sổ hành khách bỏ trống một chỗ. Dưới đáy hòm hàng có một cái bóng đang thở.':'Bóng trong gương chỉ về hướng biển. Ở đó, mỗi khi đổ chuông lại có một hành khách biến mất.',
   opts:[['Cứu người khỏi đáy hòm','Được 2 đan và 5 cống hiến · Gặp lại tại bến'],['Bám theo kẻ giữ chìa khóa','Nhận 45 linh thạch · Theo dấu lên Hư Thiên Điện']]},
  {id:'cross',gate:5,title:'Giá của một năm',area:'Loạn Tinh Hải',kind:'Cơ duyên',
   site:()=>left('passage')?port():way(19,'gate')(),test:'listen',goal:'Nhập định 4 giây hoặc thi triển Kim Liên tại dấu chuông',
   text:()=>left('passage')?'Đứa trẻ năm xưa còn sống. Điều bị lấy đi là ký ức về một năm. Trả lại ký ức cho từng người sẽ phá hỏng bản đồ giới môn.':'Kẻ giữ chìa khóa chỉ là một cái bóng đã học được cách khóc. Hắn sợ khi mọi người nhớ ra, mình cũng phải tan biến.',
   opts:[['Giải ấn ký ức','Dùng 20 linh lực · Phục hồi căn cơ và chữa thương','mp'],['Bảo toàn bản đồ giới môn','Được 6 huyền thiết và 30 linh thạch']]},
  {id:'witness',gate:6,title:'Hai lời khai tại Thiên Uyên',area:'Linh Giới',kind:'Liên minh',
   site:()=>sky(left('cross')?4:3)(),test:'vow',goal:'Phi thăng và hoàn thành chuyến tuần thành đầu tiên tại Linh Giới',
   text:()=>left('cross')?'Yêu tộc gửi đến một tấm da thú ghi ký ức vừa trở về. Những nét mực trùng với đơn thuốc ngày xưa.':'Tại phường thị Nhân tộc, một lão giả ghép bản đồ với phần khuyết trên chuông. Ông muốn độc chiếm lối qua hai giới.',
   opts:[['Mời hai tộc cùng giữ ấn','Dùng 1 linh thảo · Mở hội nghị trên Thánh Đảo','herb'],['Giấu chuông ở Lạc Nhật Chi Mộ','Nhận 3 đan · Tìm bia đá cũ']]},
  {id:'seal',gate:6,title:'Tiếng chuông thứ mười',area:'Linh Giới',kind:'Kết cục',
   site:()=>sky(left('witness')?11:9)(),test:'seal',goal:'Khai Đại Canh Kiếm Trận tại tâm phù, giữ đến lúc trận tan',
   text:()=>left('witness')?'Mười cái tên đã đủ. Một ghế trong hội nghị được dành cho người không có bóng. Ai được quyền rung chuông lần sau?':'Tấm bia không khắc tên ai. Nơi đáng lẽ ghi tên người canh cửa chỉ có một dấu tay nhỏ xíu. Ở đầu bên kia, con đò đang chờ.',
   opts:[['Niêm phong lối buôn thọ','Kết giới trên linh chu mạnh hơn, cộng 8 cống hiến'],['Trả chuông về bến','Thú cưỡi ít mệt hơn, nhận 6 linh thảo']]}
 ];
 const hidden={id:'after',gate:6,title:'Dòng chữ hiện khi ngâm nước',area:'Linh địa',kind:'Ẩn',
    site:sky(12),test:'listen',goal:'Tĩnh tọa 4 giây bên thác hoặc dùng Kim Liên',
    text:()=> 'Mặt trong ống trúc có dòng chữ rất nhỏ. “Nếu ai đọc đến đây, xin đốt lá thư này dưới mưa. Mẹ ta vẫn chờ ở bến.”',
    opts:[['Hóa thư','Nhận 10 cống hiến và 2 đan'],['Giữ lại cho đời sau','Nhận 10 huyền thiết']]};
 const extra=()=>left('ink')&&!left('bell')&&!left('seal');
 const stage=()=>road.find(o=>!ever(o.id))||extra()&&!ever('after')&&hidden||null;
 const current=()=>stage();
 const available=o=>!!o&&Fate.mode&&Fate.data.step===3&&Relics.can(o.gate);
 const loc=o=>o.id==='plains'&&state.progress>=1?way(2,'gate')():o.site();
 const real=p=>('spirit' in p)===Spirit.active;
 const gap=(p,h=hero)=>real(p)?hypot(p.x-h.p[0],p.y-latitude(),p.z-h.p[2]):Infinity;
 const close=p=>gap(p)<(p===bower||p===forge||p===booth?5.6:13);
 const describe=o=>typeof o.goal==='function'?o.goal():o.goal;
 const marked=id=>state.marks.includes(id);
 let note='',ask=-1,blink=-10,rest=0,courier=null,trialStart=null;
 function restore(raw){
   if(!Fate.mode||raw?.v!==1)return;
   Expedition.restore(raw.expedition);
   for(const o of [...road,hidden]){
      if(o===hidden&&!extra())break;
      const v=raw.choices?.[o.id];if(v!==0&&v!==1)break;choices[o.id]=v
   }
   const o=stage();
   if(!o)return;
   if(raw.marks?.[0]===o.id)state.marks=[o.id];
   if(o.id==='plains'&&Number.isFinite(raw.progress))state.progress=min(1,max(0,raw.progress));
   state.tracking=raw.tracking===true
 }
 const benefit=(id,opt)=>Fate.mode&&choices[id]===opt;
 function rule(o,i){
   const f=Fate.data,m=market.player,k=o.opts[i][2];
   if(!available(o))return 'Chưa đạt cảnh giới hoặc chưa giao đơn thuốc';
   if(!close(loc(o)))return 'Cần đến gần dấu chuông tại '+loc(o).name;
   if(o.test==='exam'&&!f.exam)return 'Mở Đạo lộ và hoàn thành khảo hạch trước';
   if(o.test==='escort'&&state.progress<1)return 'Đi sát hạc đưa thư đến hết hành trình';
   if(o.test==='vow'&&Spirit.data.step<5)return 'Hoàn thành tuần thành và hạ Huyền Giác Lang Vương trước';
   if(['listen','seal','meet'].includes(o.test)&&!marked(o.id))return describe(o);
   if(o.test==='passage'&&!left('oath')&&!marked(o.id))return describe(o);
   if(o.test==='passage'&&left('oath')&&!Travel.data.deliveries&&m.money<24)return 'Giao hàng bằng F9 hoặc chuẩn bị 24 linh thạch ký quỹ';
   if(k==='rep'&&f.merit<16&&!Orders.defeated(loc(o).group))return 'Thiếu cống hiến · Có thể thắng linh thú của tông môn hoặc chọn nộp lễ';
   if(k==='merit'&&f.merit<2||k==='herb'&&!m.bag[1]||k==='ore'&&m.bag[0]<2||k==='dan'&&m.bag[2]<2||k==='mp'&&Gameplay.mp<20)
     return 'Chưa đủ điều kiện · '+o.opts[i][1];
   return ''
 }
 function settle(o,i){
   if(o!==stage()||ever(o.id)||!o.opts[i])return;
   const reason=rule(o,i);if(reason){note=reason;return}
   const f=Fate.data,m=market.player,b=m.bag,k=o.opts[i][2];
   if(k==='mp'&&!Gameplay.spendMp(20))return;
   if(k==='ore')b[0]-=2;
   if(k==='herb')b[1]--;
   if(k==='dan')b[2]-=2;
   if(k==='merit')f.merit-=2;
   const p=loc(o);
   if(p.group&&o.test==='meet')Society.recordLetter(p.group.leader,o.opts[i][0],i?2:5);
   choices[o.id]=i;
   switch(o.id){
     case 'ink':if(i)m.money+=14;else{b[2]+=2;market.clans[0].trust+=8}break;
     case 'school':if(i)f.calm=min(100,f.calm+7);break;
     case 'bell':if(i)f.insight=min(100,f.insight+8);break;
     case 'echo':if(i)b[1]+=4;break;
     case 'plains':if(i){b[0]+=4;m.money+=18}else f.merit+=6;break;
     case 'summit':if(i)b[0]+=5;else m.money+=26;break;
     case 'passage':
       if(left('oath')&&!Travel.data.deliveries)m.money-=24;
       if(i)m.money+=45;else{b[2]+=2;f.merit+=5}break;
     case 'cross':if(i){b[0]+=6;m.money+=30}else{f.base=100;f.injury=0}break;
     case 'witness':if(i)b[2]+=3;break;
     case 'seal':if(i)b[1]+=6;else f.merit+=8;break;
     case 'after':if(i)b[0]+=10;else{f.merit+=10;b[2]+=2}break
   }
   f.merit++;state.marks=[];state.progress=rest=0;state.tracking=false;courier=trialStart=null;
   blink=clock;note='Đã ghi · '+o.opts[i][0]+'　+1 cống hiến';ask=-1;
   savePath();audioCue('clang',.26)
 }
 function herald(msg){hero.notice=msg;hero.noticeTime=3.2}
 function mark(o){
   if(marked(o.id))return;
   state.marks=[o.id];blink=clock;savePath();herald('Đã tìm thấy dấu chuông · F10 để quyết định')
 }
 function meet(m){
   const o=stage();
   if(available(o)&&o.test==='meet'&&loc(o).group.leader===m&&close(loc(o)))mark(o)
 }
 function flight(k){
   const a=camp(),b=way(2,'gate')(),high=max(a.z,b.z)+51;
   // Ascend above the village, then cross the ridge and descend at the gate.
   const u=min(1,max(0,(k-.12)/.76));
   return site('Hạc thư · '+floor(k*100)+'%',a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,k<.12?a.z+2+(high-a.z-2)*k/.12:k>.88?high+(b.z+2-high)*(k-.88)/.12:high)
 }
 const bird=o=>o.id==='plains'&&state.progress<1;
 const destination=o=>bird(o)?flight(state.progress):loc(o);
 function guide(){
   const o=stage();if(!available(o))return;
   const q=destination(o);state.tracking=true;savePath();
   if(!real(q)){herald(Spirit.active?'F4 · Về Nhân Giới để tiếp tục':'F4 · Qua giới môn để tiếp tục');return}
   if(Spirit.active)Spirit.followSite(q.spirit);
   else{Frontier.guide({...q,quest:'letter'});if(bird(o))herald('Theo sát hạc thư trong 34 m · E bay lên, Q hạ thấp')}
 }
 function step(h,dt){
   if(!Fate.mode)return;
   const o=stage();if(!available(o)||h.watch||h.inspect||film||Orders.trial||Heaven.trial)return;
   if(bird(o)){
     if(!state.tracking)return;
     const p=flight(state.progress);courier=p;
     if(gap(p)>34)return;
     const k=state.progress,delta=flight(min(1,k+.001)),length=hypot(delta.x-p.x,delta.y-p.y,delta.z-p.z);
     state.progress=min(1,k+min(.006,dt*(left('echo')?8:11)*.001/max(.001,length)));
     if(floor(state.progress*10)>floor(k*10))savePath();
     if(state.progress===1){courier=null;mark(o);Frontier.track({...loc(o),quest:'letter'})}
     else if(floor(state.progress*100)>floor(k*100))Frontier.track({...flight(state.progress),quest:'letter'});
     return
   }
   if(marked(o.id))return;
   const p=loc(o);
   if(!close(p)){rest=0;trialStart=null;return}
   const cast=i=>h.arts?.some(a=>a.i===i&&a.fired&&hypot(a.source[0]-p.x,a.source[1]+a.shift-p.y,a.source[2]-p.z)<13);
   if(o.test==='listen'){
      rest=h.meditating?rest+dt:0;
      if(rest>=4||cast(4))mark(o)
   }else if(o.test==='passage'&&!left('oath')&&cast(3))mark(o);
   else if(o.test==='seal'){
      if(h.cast>=0&&h.castTime<.46)trialStart=h;
      if(trialStart===h&&h.cast<0&&h.castTime>=11.95){mark(o);trialStart=null}
   }
 }
 function draw(h,t,instance,rune,glow,beam){
   if(!Fate.mode)return;
   Expedition.draw(h,t,instance,rune,glow,beam);
   const a=clock-blink;if(a<2.1)rune('lotus',add(h.p,Z,.08),X,Y,1+a*2,t*.47,Gold,.8*(1-a/2.1));
   const o=stage();if(!state.tracking||!available(o))return;
   const q=destination(o);if(gap(q)>138)return;
   const p=[q.x,q.y-(offshore?oceanSpan:0),q.z+.09],c=[.77,.64,1];
   const v=add(p,Z,1.31+.21*sin(t*2));
   if(!bird(o))instance('shard',compose(at(v),RZ(t),sc(.29,.29,.61)),c,71.78,3);
   rune('ring',p,X,Y,1.9+.16*sin(t),t*.5,c,.86);beam(p,add(p,Z,7.7),.16,c,.61);
   glow(v,.94,c,.62)
 }
 function escort(t,animal){
    if(!state.tracking||!courier||Spirit.active||offshore||!stage()||!bird(stage())||gap(courier)>88)return;
    const q=flight(min(.97,state.progress+.03)),p=courier;
    animal(1,[p.x,p.y,p.z],Math.atan2(p.x-q.x,q.y-p.y),1.1,t*4.82,1,1,true)
 }
 const btn=(cmd,title,desc='')=>'<button data-ink="'+cmd+'"><b>'+title+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</button>';
 const summary=()=>'<div class="fRow"><small>'+(stage()?.title||ending())+'</small>'+btn('open','Mật thư　F10')+'</div>';
 function select(){note='';ask=-1;Expedition.reset()}
 function panel(){
   if(Expedition.opened)return Expedition.panel(btn);
   const o=stage(),n=Object.keys(choices).length;
   let html='<div class="fRow"><small>'+n+' dấu chuông đã giải · '+Fate.data.merit+' cống hiến</small>'+btn('back','Đạo lộ')+'</div>'+btn('wolf','Ngoại truyện · Dấu chân sói','Mộ Lan và Đại Tấn');
   if(note)html+='<p class="fMail" role="status">'+note+'</p>';
   if(ever('seal'))html+='<h3>'+ending()+'</h3><p>'+(left('seal')?'Chuông chìm xuống nước. Kết giới của mỗi linh chu mạnh thêm 6 điểm phần trăm.':'Tiếng chuông dẫn hạc về đàn. Sức thú cưỡi tiêu hao chậm hơn 25%.')+'</p>';
   if(o){
     const q=destination(o),dist=gap(q),goal=describe(o);
     html+='<h3>'+o.title+'</h3><p><em>'+o.kind+' · '+o.area+'</em>　'+Treasury.gateNames[o.gate]+'</p><p>'+o.text()+'</p>';
     if(!available(o))html+='<p class="fMail">'+(Fate.data.step<3?'Giao đơn thuốc tại Thanh Khê để đọc thư':'Đạt '+Treasury.gateNames[o.gate]+' để tiếp tục')+'</p>';
     else{
       const amount=o.test==='passage'&&left('oath')&&!Travel.data.deliveries?' · Chưa giao hàng sẽ trừ 24 linh thạch':'';
       html+='<div class="fRow"><div><b>'+q.name+'</b><small>'+(isFinite(dist)?Math.round(dist)+' m · Cao '+Math.round(q.z)+' m':'Bấm F4 để đổi giới')+'<br>'+goal+amount+'</small></div>'+btn('guide',state.tracking?'Định hướng lại':'Dẫn đường')+'</div>';
       if(state.tracking)html+='<p><small>Đến dấu tím rồi mở lại Mật thư. '+(marked(o.id)?'Đã nhận chứng cứ.':bird(o)?'Hạc dừng khi bạn cách quá 34 m.':'')+'</small></p>';
       if(ask===0||ask===1)html+='<p>Ghi quyết định này sẽ khép lựa chọn còn lại.</p><div class="baoNav">'+btn('sign','Xác nhận · '+o.opts[ask][0],o.opts[ask][1]+amount)+btn('undo','Suy nghĩ lại')+'</div>';
       else html+='<div class="fGrid inkGrid">'+o.opts.map(([text,cost],i)=>btn(o.id+'-'+i,text,cost)).join('')+'</div>';
       if(o.test==='offer')html+='<div class="baoNav">'+btn('boss','Tìm linh thú giữ ấn')+'</div>'
     }
   }
   const logs=[...road,hidden].filter(q=>ever(q.id)).reverse();
   if(logs.length)html+='<h3>Quyết định đã ghi</h3>'+logs.map(q=>'<p><b>'+q.title+'</b>　'+q.opts[choices[q.id]][0]+'<small>'+q.opts[choices[q.id]][1]+'</small></p>').join('');
   return html
 }
 function handle(cmd){
   if(cmd==='back'||cmd==='open'){select();return cmd}
   if(cmd==='wolf'||Expedition.opened){
      const code=Expedition.handle(cmd);
      if(code==='route'){state.tracking=false;savePath()}
      return code
   }
   const o=stage();if(!available(o))return;
   if(cmd==='guide'||cmd==='boss'&&o.test==='offer'){select();return cmd}
   note='';
   if(cmd==='sign'){if(ask>=0)settle(o,ask);return}
   ask=cmd===o.id+'-0'?0:cmd===o.id+'-1'?1:-1;
   if(ask>=0){note=rule(o,ask);if(note)ask=-1}
 }
 return {data:state,current,restore,guide,step,meet,draw,escort,panel,summary,select,handle,benefit,
   boss(){Frontier.guide({...loc(stage()).group.arena,quest:'letter'})},
   get target(){const o=stage();return o?destination(o):null}}
})();
