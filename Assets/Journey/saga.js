'use strict';
// A step is committed on its real world event. The reward and cursor are
// written together, so a reload doesn't hand out the same chapter twice.
const Saga=(()=>{
 const data={chapter:0,step:0,bank:0,path:'',finds:0,hunt:-1};
 const chapters=[],routes=[];
 let dwell=0,beat=0,used=false,tracked=false,echo=null;
 const cap=(n,m)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,m):0;
 function restore(d){
   if(!d||typeof d!=='object')return;
   data.chapter=cap(d.chapter,10);data.step=cap(d.step,3);data.bank=cap(d.bank,50000);
   data.path=['wood','thunder'].includes(d.path)?d.path:'';
   data.finds=cap(d.finds,999999);data.hunt=d.hunt>=0&&Number.isInteger(d.hunt)?d.hunt:-1
 }
 const dist=p=>hypot(p.x-hero.p[0],p.y-latitude(),p.z-hero.p[2]);
 const current=()=>chapters[data.chapter],task=()=>current()?.tasks[data.step],hunt=()=>routes[data.hunt];
 const trainRate=h=>daoRate(h)*Fate.factor()*(data.path==='wood'?1.25:1);
 function install(){
   const g=Orders.groups;
   const talk=i=>({type:'talk',site:g[i].summit,label:'Gặp '+g[i].chief+' · L',tip:'Đến gần tông chủ tại '+g[i].name+' rồi nhấn L hoặc chạm tên nhân vật.'});
   const fight=i=>({type:'boss',site:g[i].arena,label:'Thắng '+g[i].guardian.name,tip:'Đến linh đài, nhấn L trong 14 m. Né vùng đỏ, đánh bằng J, 2–5 hoặc R. Chiến thắng cũ vẫn được tính.'});
   const rank=i=>({type:'rank',i,label:'Đạt '+Heaven.stages[i],tip:'Nhập định hoặc đi tầm bảo để tích tu vi. Mỗi khi đầy, nhấn K. Đỡ đợt sét cuối để vượt đại cảnh giới.'});
   const pick=site=>({type:'pick',site,label:'Thu '+site.name,tip:'Chạm vào mảnh ngọc nổi trong vòng sáng. Đi sát hoặc bay qua ở đúng độ cao.'});
   const site=(name,x,y,z)=>({name,x,y,z});
   const home=Orders.places.find(p=>p.cat==='clans'&&p.group===g[2]);
   const cave=Orders.places.find(p=>p.cat==='caves'&&p.group===g[0]);
   const write=(name,voice,story,xp,coin,art,...tasks)=>chapters.push({name,voice,story,xp,coin,art,tasks});
   write('Chuông không tiếng','Bức thư ướt sương',
     'Chuông Lạc Vân đã câm lặng bảy năm. Đêm qua, từ đáy túi kiếm của bạn lại vang lên một tiếng ngân. Trên mảnh thư của sư muội A Ninh, nét mực cuối cùng đang nhạt dần. “Huynh thử ngồi tĩnh tâm xem. Có nghe thấy muội không?”',
     95,18,'thanh-van',
     {type:'sit',label:'Nhập định 5 giây · K',tip:'Nhấn K một lần và đứng yên. Nếu tu vi đã đầy, bước này tự hoàn thành. Có thể ngồi ngay khi đang bay.'},
     pick(site('Mảnh chuông vỡ',-4,-4,18.3)),talk(18));
   write('Vết kiếm trên đồng','Giang Thừa Vân',
     '“A Ninh đã đem quả chuông thật đi chặn một vết nứt ngoài biển. Thứ con cầm là tiếng vọng của nó. Mang đến Cửu Kiếm Môn, lấy kiếm khí gõ lên mảnh đồng. Con sẽ thấy lối nàng đã đi.”',
     265,30,'thanh-van',talk(13),
     {type:'cast',i:0,site:site('Cửu Kiếm Đài',489,-138,112.2),label:'Vạn Kiếm tại kiếm đài · 2',tip:'Đứng trong vòng sáng ở Cửu Kiếm Môn và thi triển Vạn Kiếm bằng phím 2 hoặc nút pháp thuật.'},
     rank(2));
   write('Động phủ bỏ trống','Lục Trường Không',
     '“Ta từng dạy cô bé mài kiếm. Giờ dấu kiếm ấy đã hóa thành một cành trúc. Tìm động phủ của Trúc Ảnh Môn. Hãy ngồi vào tâm trận, thắp Kim Liên rồi nhập định. Cửa đá sẽ nhớ mặt người quen.”',
     510,42,'van-kinh',talk(0),
     {type:'lotus',site:cave,label:'Kim Liên rồi nhập định · 6, K',tip:'Tới tâm trận trong '+cave.name+'. Dùng Kim Liên và nhấn K để nhập định 2 giây. Nếu tu vi đầy, chỉ cần Kim Liên.'},
     {type:'path',label:'Chọn đạo tâm trong Thiên thư',tip:'Bạn chỉ chọn một lần. Đạo tâm ảnh hưởng tới cách tu luyện và đoạn kết.'});
   write('Người đưa thư trên cỏ','Nhật ký của A Ninh',
     '“Lúc qua Mộ Lan, muội giúp một đứa trẻ tìm sói con lạc mẹ. Nó bảo bầy sói nghe được tiếng chuông dưới lòng đất. Muội để chuông gió trước nhà cậu bé, nhờ gió thảo nguyên chuyển lời.”',
     940,58,'dao-nguyet-boi',rank(3),pick({...home,name:'Phong linh Mộ Lan'}),talk(2));
   write('Mắt sói trong đêm','A Tố Vân',
     '“Sói con ngày ấy đã thành Lang Vương. Nó giữ một giọt nước biển không bao giờ khô. Thắng nó trong thí luyện, rồi soi mảnh chuông qua giọt nước ấy. Đừng sợ khi thấy chính mình ở bờ bên kia.”',
     1540,82,'lang-vuong',talk(10),fight(10),rank(5));
   write('Hai vầng trăng','Ô Lạc',
     '“Trong giọt nước có hai mặt trăng. Một vầng nhìn xuống Đại Tấn, vầng còn lại treo ngược dưới đáy biển. Có kẻ đang tráo trời với nước. Tới Long Khuyết Cung, hỏi Tần Dực ai từng mượn thiên ấn.”',
     1990,105,'kim-giap',talk(6),fight(6),rank(6));
   write('Kẻ mang tên ta','Tần Dực',
     '“Ta giao ấn cho chính ngươi bảy năm trước. Thật lạ, người ấy thuận tay trái và trên ngực không có nhịp tim.” Trong gương đồng, bóng bạn rời đi trước một bước, hướng về Vân Kính Tiên Phủ.',
     2580,132,'van-kinh',talk(8),
     {type:'cast',i:3,site:g[8].gate,label:'Đóng băng bóng gương · 5',tip:'Dùng Huyền Băng trong vòng sáng dưới chân núi Vân Kính để giữ bóng phản chiếu.'},
     rank(8));
   write('Vượt biển tìm chuông','Cố Hoài Ngọc',
     '“Cái bóng đã lấy đi những năm tháng mà A Ninh trả cho phong ấn. Tìm đến Hư Thiên Điện, nơi biển trời gặp nhau. Chuyến đi này rất dài, hãy mở Phong Lôi Sí và bám theo la bàn.”',
     3220,160,'dao-nguyet-boi',rank(9),pick(site('Giọt nguyệt quang',0,5546,280.2)),talk(19));
   write('Bên kia tiếng vọng','Dung Thiên Kính',
     '“Ngươi đã tới muộn bảy năm, hoặc vừa đúng một khắc. Dùng Đại Canh Kiếm Trận đánh thức Hư Thiên Đỉnh. Nếu đủ sức bước vào Đại Thừa, hãy gọi tên người phía bên kia.”',
     4200,200,'kim-giap',
     {type:'seal',site:site('Hư Thiên Đỉnh',0,5838,321.7),label:'Khai đỉnh bằng kiếm trận · R',tip:'Lại gần đỉnh trong 12 m rồi nhấn R. Đợi kiếm trận khai ấn.'},rank(12));
   write('Chín khúc thiên âm','Giọng nói trong chuông',
     '“Huynh có nghe thấy muội không? Chuông không cần người ở lại giữ nữa. Mỗi đạo lôi sẽ đánh thức một âm đã mất. Khi tiếng thứ chín vang lên, hãy về dưới mái hiên xưa. Muội chờ huynh.”',
     0,500,'thanh-van',rank(13),talk(18));
   // Stable indices use the original world directory, never an arbitrary saved coordinate.
   for(const p of Orders.places)if(['clans','sects','caves'].includes(p.cat))routes.push(p);
   if(!hunt())data.hunt=-1;
   if(!current()||data.step>=current().tasks.length)data.step=0;
   if(data.chapter>2&&!data.path)data.path='wood';
   Heaven.install();Journal.install()
 }
 function ending(){
   return data.path==='thunder'?
    'Bạn đón tia sét cuối vào lưỡi kiếm. Chín tiếng chuông vượt qua đại hải. A Ninh bước ra từ bóng của bạn, đá nhẹ bao kiếm rồi cười. “Đã hẹn về nhà cùng nhau cơ mà.” Từ đó, trên mỗi chuyến vượt biển, lữ khách đều thấy hai vệt kiếm quang dẫn lối.':
    'Bạn gieo mảnh chuông xuống đất. Qua một đêm, cả sườn núi nở đầy hoa trắng. A Ninh tựa dưới gốc cây, đang buộc một chiếc phong linh mới. Từ đó mỗi mùa hoa nở, người ở tận bên kia biển cũng nghe được tiếng gió Lạc Vân.'
 }
 function give(xp,coins){
   if(cost[dao.stage]){
     const gain=min(xp,cost[dao.stage]-dao.xp);
     data.bank+=xp-gain;
     if(gain)learn(gain)
   }
   market.player.money+=coins;
   return (xp&&cost[dao.stage]?'+'+xp+' tu vi · ':'')+'+'+coins+' linh thạch'
 }
 function notify(s,n=4.8){hero.notice=s;hero.noticeTime=n}
 function advance(){
   const ch=current(),prev=task();if(!ch||!prev||Heaven.trial?.rehearse)return;
   dwell=0;
   const was=Frontier.target;
   if(was?.quest==='story')Frontier.cancel();
   let msg='Đã xong · '+prev.label;
   if(++data.step>=ch.tasks.length){
     data.chapter++;data.step=0;
     msg=(current()?'Hồi '+(data.chapter+1)+' · '+current().name+' (F3)':'Kết truyện · F3 xem hậu ký')+' · '+give(ch.xp,ch.coin);
     audioCue('clang',.44)
   }else{
     msg=(prev.type==='talk'?prev.site.name+' · ':'Tiếp theo · ')+task().label;
     audioCue('swirl',.24)
   }
   if(prev.site&&prev.type!=='rank')echo={p:hero.p.slice(),sea:offshore,h:hero,t:0};
   if(tracked&&task()?.site&&!Orders.trial&&!Heaven.trial&&!Journal.open&&(!was||was.quest==='story')){
      // The next leg is marked without swinging the camera mid-cast.
      Frontier.track({...task().site,quest:'story'})
   }
   savePath();notify(msg);Journal.sync()
 }
 function choose(path){
   if(task()?.type!=='path'||data.path||!['wood','thunder'].includes(path)||Heaven.trial)return;
   data.path=path;advance()
 }
 function talk(m){
   if(Fate.early())return;
   if(task()?.type==='talk'&&task().site.group.leader===m)advance()
 }
 function seal(){if(task()?.type==='seal')advance()}
 function follow(){
   // Starting from the book opts in to guidance even for a non-spatial step.
   tracked=true
 }
 function guide(side=false){
    const target=side?hunt():task()?.site;
    if(!target)return;
    tracked=!side;Frontier.guide({...target,quest:side?'treasure':'story'})
 }
 function offer(){
   if(hunt())return hunt();
   const options=routes.filter(p=>dist(p)>65).sort((a,b)=>dist(a)-dist(b));
   return options[data.finds%min(options.length,4)]
 }
 function startHunt(){
   if(!hunt()){data.hunt=routes.indexOf(offer());savePath()}
   guide(true);Journal.sync()
 }
 function prize(){return Math.round((cost[dao.stage]||0)*.24)+ (cost[dao.stage]?20:0)}
 function collect(){
   const msg=give(prize(),32+data.finds%5*4);
   data.finds++;data.hunt=-1;
   if(Frontier.target?.quest==='treasure')Frontier.cancel();
   echo={h:hero,t:0,sea:offshore,p:hero.p.slice()};audioCue('clang',.43);
   savePath();notify('Tìm được linh ngọc · '+msg);Journal.sync()
 }
 function breathe(){
    if(!hero.meditating||!cost[dao.stage]||Heaven.trial||!playing||used)return;
    used=true;
    if(beat>=2.35&&beat<=3.35){
      Fate.breath();const n=min(Fate.cap()-Fate.xp(),Math.ceil(trainRate(hero)*2));
      learn(n);savePath();audioCue('swirl',.25);
      if(hero.meditating)notify('Khí tụ đan điền · +'+Math.ceil(n)+' tu vi',1.2)
    }else notify('Lệch nhịp · Đợi dòng sáng vào vùng vàng',1.4)
 }
 function step(h,dt){
   if(!chapters.length)return;
   if(echo&&(echo.h!==h||echo.sea!==offshore||(echo.t+=dt)>1.41))echo=null;
   if(h.meditating&&cost[dao.stage]){
     beat+=dt;if(beat>=4){beat-=4;used=false}
   }else{beat=0;used=false}
   Journal.breath(beat,used);
   if(Spirit.active||Fate.early())return;
   if(Heaven.trial||h.watch)return;
   if(hunt()&&dist(hunt())<4.3)collect();
   const a=task();if(!a)return;
   const full=cost[dao.stage]&&dao.xp>=cost[dao.stage];
   switch(a.type){
     case 'sit':case 'lotus':{
       const lotus=a.type==='lotus';
       const ok=!lotus||dist(a.site)<4.3&&Arts.active(h,4);
       dwell=ok&&h.meditating?dwell+dt:0;
       if(ok&&(full||dwell>=(lotus?2:5)))advance();
       break
     }
     case 'pick':if(dist(a.site)<4.3)advance();break;
     case 'cast':if(h.arts?.some(s=>s.i===a.i&&s.fired&&hypot(s.source[0]-a.site.x,s.source[1]+s.shift-a.site.y,s.source[2]-a.site.z)<10))advance();break;
     case 'boss':if(Orders.defeated(a.site.group))advance();break;
     case 'rank':if(dao.stage>=a.i&&!Heaven.bloom)advance();break
   }
 }
 function draw(h,t,instance,rune,glow,beam){
   if(!chapters.length||Heaven.trial)return;
   if(echo){
     const k=echo.t/1.41,o=add(echo.p,Z,.2);
     rune('ring',o,X,Y,.5+5*k,t,Gold,1-k);
     for(let j=0;j<17;j++)glow(add(o,[cos(j*2.4),sin(j*2.4),j%4+.5],k),.15,Mint,1-k,true)
   }
   function mark(m,side,type){
     if(!m)return;
     const d=dist(m);if(d>300)return;
     const c=side?Mint:Gold,o=[m.x,m.y-(offshore?oceanSpan:0),m.z+.21];
     const r=type==='cast'?9:type==='seal'?11.8:side||type==='pick'?3.9:2.55;
     const anchor=add(o,Z,side||type==='pick'?1.52:3.64);
     const gem=add(anchor,Z,sin(2.1*t)*.23);
     const k=1-smooth(215,300,d);
     beam(gem,add(gem,Z,9+min(40,d*.36)),.21+d*.007,c,(.21+.48*smooth(6,39,d))*k);
     rune('ring',o,X,Y,r,t*.28,c,k*.61);rune('fretLite',o,X,Y,.91*r,-t*.41,c,k*.52);
     instance('shard',compose(at(gem),RZ(t*1.9),sc(.32,.32,.79)),c,71+.82*k,3);
     glow(gem,1.21+d*.022,c,k*.66);
     if(d<48)for(let j=0;j<10;j++){
        const f=(j*.65+t*.53)%1,v=t+j*2.4;
        glow(add(o,[cos(v),sin(v),f*2.4],.82),.091,c,k*sin(f*Math.PI),true)
     }
   }
   const a=task();
   if(!Orders.trial&&!Heaven.bloom){
     mark(a?.site,false,a?.type);mark(hunt(),true)
   }
 }
 return {data,restore,install,chapters,current,task,step,talk,seal,choose,hunt,guide,follow,startHunt,offer,trainRate,prize,breathe,ending,dist,draw}
})();
