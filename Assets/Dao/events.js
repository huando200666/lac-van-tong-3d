'use strict';
// Events keep world indices and NPC generation numbers, never object references.
// One opportunity per season, at most one pending NPC trial + one departure.
const Almanac=(()=>{
 const {min,max,ceil,floor,hypot,sin,cos}=Math;
 const types=[
   ['Đại hội tông môn','Diễn kiếm ba lần trong vòng son','Góp mặt · +4 cống hiến','Khai hội, môn phái nhận hội phí'],
   ['Linh mạch thức tỉnh','Tĩnh tọa 4 giây cạnh tinh thạch','Dẫn mạch · +2 huyền thiết','Phường thị thu hết quặng'],
   ['Tu sĩ mất tích','Lần theo đèn cầu cứu, đem 1 linh thảo','Cứu người · +8 tín nhiệm','Nạn nhân tự thoát, trọng thương'],
   ['Tranh chấp tài nguyên','Chia 2 huyền thiết cho hai đoàn','Hòa giải · +2 đan','Hao tổn khoáng thạch và môn lực'],
   ['Bí cảnh mở cửa','Chạm ba phong ấn quanh cửa theo thứ tự','Mở ấn · +2 linh thảo, +1 đan','Đồng môn thu di vật, cửa khép'],
   ['Linh thú xuất thế','Đến cạnh linh thú với 2 linh thảo','Thuần dưỡng · +12 linh thạch','Linh thú ăn dược liệu trong vùng'],
   ['Độ thiên kiếp','Hộ pháp bằng 1 Tụ Khí Đan','Hộ pháp · +6 tín nhiệm','Đạo hữu tự vượt kiếp, có thể bị thương'],
   ['Cường giả phi thăng','Tĩnh tọa 3 giây dưới cột tiếp dẫn','Ngộ đạo · +3 ngộ tính','Lưu lại truyền thừa cho môn phái']
 ];
 const hues=[[1,.58,.22],[.31,1,.82],[1,.45,.27],[.97,.77,.31],[.45,.82,1],[.66,1,.49],[.76,.61,1],[1,.91,.6]];
 const d={v:1,time:0,next:1,season:0,id:0,list:[],news:[],power:Array(34).fill(0),arrivals:0};
 const clamp=(x,n,lo=0)=>Number.isFinite(x)?min(n,max(lo,x)):lo;
 const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n;
 const clean=s=>String(s).replace(/[<>&]/g,'').slice(0,145);
 let note='',chase=null,flare=null,lastSwing=false;
 function restore(r){
   if(!Fate.mode||r?.v!==1)return;
   d.time=clamp(r.time,1e9);d.next=clamp(r.next,d.time+60,d.time);
   for(const k of ['season','id','arrivals'])d[k]=floor(clamp(r[k],1e9));
   d.power=d.power.map((_,i)=>Math.round(clamp(r.power?.[i]??0,6,-6)));
   if(Array.isArray(r.news))d.news=r.news.slice(0,12).map(clean);
   if(!Array.isArray(r.list))return;
   for(const e of r.list.slice(0,5)){
     if(!e||!valid(e.id,d.id)||!valid(e.g,33)||!valid(e.k,7)||!valid(e.reg,4)||!valid(e.gen,9999)||
       !valid(e.rank,7)||!(Number.isFinite(e.n)&&e.n>=0&&e.n<=([0,4].includes(e.k)?3:5)&&([1,7].includes(e.k)||Number.isInteger(e.n)))||!(e.end>d.time&&e.end<=d.time+151)||typeof e.who!=='string'||
       !/^[a-z0-9_-]{1,60}$/i.test(e.who)||d.list.some(x=>x.id===e.id||x.who===e.who))continue;
     d.list.push({id:e.id,g:e.g,k:e.k,who:e.who,reg:e.reg,gen:e.gen,rank:e.rank,n:e.n,end:+e.end,help:e.k===6&&!!e.help})
   }
 }
 const school=g=>g<20?Orders.groups[g].name:SpiritLand.sites[g-20].name;
 const group=m=>m.site===undefined?m.group.i:m.site+20;
 const fame=m=>d.power[group(m)]||0;
 const player=e=>{const m=Society.find(e.who);return m?.life.r.gen===e.gen?m:null};
 const origin=e=>e.g>=20?SpiritLand.sites[e.g-20]:Orders.groups[e.g].gate;
 const near=e=>(e.g>=20)===Spirit.active;
 const position=e=>player(e)||origin(e);
 const gap=e=>{if(!near(e))return Infinity;const s=position(e);return hypot(hero.p[0]-s.x,latitude()-s.y,hero.p[2]-s.z)};
 const pt=e=>{const p=position(e);return [p.x,p.y-(offshore?oceanSpan:0),p.z+.12]};
 const remain=e=>ceil(max(0,e.end-d.time));
 const record=s=>{d.news.unshift('Năm '+Fate.data.age+' · '+clean(s));if(d.news.length>12)d.news.pop()};
 const say=s=>{hero.notice=s;hero.noticeTime=3.25};
 const stock=(e,i,n)=>{const a=Exchange.data.stock[e.reg];a[i]=clamp(a[i]+n,18)};
 const region=m=>m.site!=null?4:m.x>4650?2:m.x>816?(m.y>2100?1:0):m.y>oceanSpan*.5?3:0;
 function shift(e,amount){
   const g=e.g,was=d.power[g];d.power[g]=clamp(was+amount,6,-6);
   const tier=v=>v<=-2?-1:v>=2?1:0;
   if(tier(was)!==tier(d.power[g]))record(school(g)+[' suy yếu · khan hiếm',' hồi ổn',' hưng thịnh · đệ tử luyện nhanh hơn'][tier(d.power[g])+1])
 }
 function open(k,m,duration){
   const r=m.life.r;
   const e={id:++d.id,g:group(m),who:m.id,gen:r.gen,rank:m.rank,reg:region(m),k,n:0,end:d.time+duration,help:false};
   d.list.push(e);
   if(near(e)&&!hero.noticeTime&&gap(e)<330)say(types[k][0]+' · '+m.name+'　] Lịch thế sự');
   return e
 }
 function schedule(){
   const turn=d.season++,k=turn%6;
   d.next=d.time+48;
   const busy=new Set(d.list.map(e=>e.who)),pool=[];
   // Favor the current region and disciples with relevant jobs, not a uniform lottery.
   const people=Spirit.active?Spirit.folk:Orders.folk;
   for(const m of people){
      if(!m.life||m.life.boarded||m.air||busy.has(m.id)||Society.battle?.m===m)continue;
      if(k===2&&(m.chief||m.leader||m.life.r.partner||m.life.r.request||m.village))continue;
      const dist=hypot(hero.p[0]-m.x,latitude()-m.y,hero.p[2]-m.z);
      const fit=[m.chief,m.life.job===1,m.life.job===5||m.life.r.hp<46,m.life.goal===3,m.life.goal===2,m.life.goal===4][k];
      pool.push({m,score:dist+(fit?0:28)+(turn?(m.life.seed+13*turn)%59:0)})
   }
   pool.sort((a,b)=>a.score-b.score);
   if(!pool.length)return;
   // A full ore reserve prevents a dispute. A shortage turns the next
   // prospecting expedition into a supply dispute instead.
   const m=pool[0].m,ore=Exchange.data.stock[region(m)][0];
   const kind=k===3&&ore>=9?1:k===1&&ore<=1?3:k;
   const e=open(kind,m,kind===2?140:108);
   if(kind===2){m.life.r.hp=min(m.life.r.hp,35);Society.recordLetter(m,'Mắc kẹt sau chuyến tuần sơn',0)}
   if(kind===3)record('Hai đoàn tranh mỏ ở '+school(e.g)+' · kho còn '+ore+' huyền thiết')
 }
 // Called only at the threshold of an actual breakthrough. Other NPCs
 // continue resolving their trials normally while this slot is in use.
 function pending(m){
   return d.list.find(e=>e.who===m.id&&e.gen===m.life.r.gen&&(e.k===2||e.k>=6))
 }
 function defer(m){
   if(Fate.data.step<3||m.air||m.rank>6)return false;
   if(pending(m))return true;
   if(d.list.length>=4||d.list.some(e=>e.k===6||e.who===m.id)||(!Society.active.has(m)&&m.rank!==4))return false;
   open(6,m,72);return true
 }
 function ascended(m){
   if(Fate.data.step<3||m.site!==undefined||m.rank!==4)return;
   if(d.list.length<5&&!d.list.some(e=>e.who===m.id||e.k===7))open(7,m,55);
   else{d.arrivals++;record(m.name+' đã vượt giới · lưu phân thân trấn môn')}
 }
 function resolve(e,success){
   const m=player(e),r=m?.life.r,k=e.k,bag=market.player.bag,f=Fate.data;
   d.list.splice(d.list.indexOf(e),1);
   if(chase===e)cancel();
   if(m&&k===6){
     const won=Society.finishTrial(m,e.rank,e.help);
     if(won==null){record('Kiếp vân ở '+school(e.g)+' tan đi');return}
     shift(e,won?1:-1);record(m.name+(won?' vượt kiếp thành công':' vượt kiếp thất bại')+(e.help?' · Đã hộ pháp':''));
     return
   }
   if(k===7){if(m&&Society.point(m)){m.life.p[2]=m.z;m.life.air=false}d.arrivals++;stock(e,2,1)}
   if(success){
     if(k===0)f.merit+=4;
     if(k===1){bag[0]+=2;stock(e,0,1)}
     if(k===2)r.hp=96;
     if(k===3){stock(e,0,2);bag[2]+=2}
     if(k===4){bag[1]+=2;bag[2]++}
     if(k===5)market.player.money+=12;
     if(k===7)f.insight=min(100,f.insight+3);
     if(k!==0)f.merit++;
     if(f.allegiance===e.g){f.merit+=2;record('Minh hữu '+school(e.g)+' ghi thêm 2 cống hiến')}
     r.known=1;Society.recordLetter(m,types[k][1],k===2?8:3);
     flare={p:pt(e),k,at:clock,world:Spirit.active,sea:offshore};
     audioCue('clang',.27)
   }else{
     if(k===0)Exchange.data.cash[e.reg]=min(5000,Exchange.data.cash[e.reg]+8);
     if(k===1)stock(e,0,4);
     if(k===2&&r)r.hp=14;
     if(k===3)stock(e,0,-2);
     if(k===4&&r)r.xp=min(4000,r.xp+28);
     if(k===5)stock(e,1,-2);
     if(m)Society.recordLetter(m,types[k][3],0)
   }
   Council.event(e.g,k,success);
   shift(e,success?2:[1,1,-1,-2,1,-1,0,1][k]);
   record((m?.name||school(e.g))+' · '+(k===7?'Phi thăng, lưu phân thân · ':'')+types[k][success?2:3])
 }
 const seal=(p,i)=>add(p,[cos(i*2.094),sin(i*2.094),.12],3.4);
 function cancel(){
   if(Frontier.target?.quest==='season'&&Frontier.target.eventId===chase?.id)Frontier.cancel();
   chase=null
 }
 function tick(h,dt){
   if(Fate.data.step<3||film||Spirit.busy)return;
   d.time+=dt;
   const swing=h.attack>=.19;
   let changed=false;
   for(let i=d.list.length-1;i>=0;i--){
     const e=d.list[i];
     if(e.end<=d.time){
       if(e.k===6&&!player(e)&&e.g>=20&&!Spirit.folk.length){e.end=d.time+1;continue}
       resolve(e,false);changed=true;continue
     }
     if(!near(e)||gap(e)>14||h.watch||h.inspect||Orders.trial||Heaven.trial)continue;
     if(e.k===0&&e.n<3&&gap(e)<7&&swing&&!lastSwing)e.n++;
     if((e.k===1||e.k===7)&&!e.help){
       const still=h.meditating||Fate.full()&&!h.flying&&h.run<.1&&h.attack<0&&h.cast<0;
       if(still&&gap(e)<7)e.n=min(5,e.n+dt)
     }
     if(e.k===4&&e.n<3){
       const q=seal(pt(e),e.n);
       if(hypot(q[0]-h.p[0],q[1]-h.p[1],q[2]-h.p[2])<2.35){
         e.n++;changed=true;audioCue('clang',.22);say('Phong ấn '+e.n+' / 3')
       }
     }
     if([0,1,4,7].includes(e.k)&&e.n>=(e.k===1?4:3)&&!e.help){e.n=e.k===1?4:3;e.help=true;say('Cơ duyên đã chín · ] nhận thưởng trước khi hết hạn');changed=true}
   }
   lastSwing=swing;
   if(d.time>=d.next){schedule();changed=true}
   if(changed)savePath()
 }
 function guide(e){
   if(!d.list.includes(e))return;
   if(!near(e)){say('F4 · '+(Spirit.active?'Về Nhân Giới':'Qua giới môn'));return}
   cancel();chase=e;
   if(e.g>=20)Spirit.followSite(e.g-20);
   else{
     const {x,y,z}=position(e);
     Frontier.guide({x,y,z,name:types[e.k][0],quest:'season',eventId:e.id})
   }
 }
 function assist(e){
   const m=player(e),b=market.player.bag,k=e.k;
   if(!m||e.end<=d.time)return 'Cơ duyên đã khép';
   if(gap(e)>10)return 'Cần đến trong phạm vi 10 m';
   if([0,1,4,7].includes(k)&&e.n<(k===1?4:3))return types[k][1];
   if(k===2||k===3||k===5||k===6){
     if(k===6&&e.help)return 'Đã có người hộ pháp';
     const i=k===3?0:k===6?2:1,n=k===3||k===5?2:1;
     if(b[i]<n)return types[k][1];
     b[i]-=n
   }
   if(k===6){
     e.help=true;m.life.r.known=1;Society.recordLetter(m,'Được hộ pháp trong lôi trận',6);
     return 'Đã bố trí hộ pháp · +6 tín nhiệm'
   }
   resolve(e,true);return types[k][2]+' · Đã ghi vào biên niên'
 }
 function animals(t,animal){
   for(const e of d.list)if(e.k===5&&gap(e)<67){
      const p=pt(e),a=.61*t;
      animal([1,3,4][e.g%3],add(p,[1.8*cos(a),1.8*sin(a),2.03+.3*sin(t*2)],1),a,1.27,t,1,.6,false)
   }
 }
 function draw(t,h,instance,rune,glow,beam,bolt){
   if(h.inspect||h.cast>=0||Heaven.trial||Orders.trial)return;
   if(flare&&t-flare.at<1.28&&flare.world===Spirit.active&&flare.sea===offshore){
      const k=(t-flare.at)/1.28;
      rune('lotus',flare.p,X,Y,1.8+4*k,t,Gold,1-k)
   }
   for(const e of d.list){
     const len=gap(e);if(len>210)continue;
     const k=e.k,p=pt(e),c=hues[k],g=add(p,Z,2.86+.19*sin(t*2));
     if(len>14)beam(g,add(g,Z,17),.62,c,.58);
     if(len>82)continue;
     rune(k===1?'lotus':k===2?'sigil':'gua',p,X,Y,k===0?5:2.28,t*.31,c,.67);
     if(k===4){
       for(let j=e.n;j<3;j++){
         const q=seal(p,j);rune('ring',q,X,Y,1.15,t,j===e.n?Gold:c,j===e.n?.96:.29);
         if(j===e.n)beam(q,add(q,Z,3),.24,Gold,.81)
       }
     }else if(k===6||k===7){
       const top=add(p,Z,8.9);
       rune('ring',top,X,Y,3.4,-t*.416,c,.86);
       if(k===6&&t%2.2<.26)bolt(top,add(p,Z,1.5),c,.82);
       if(e.help||k===7)rune('lotus',add(p,Z,1.8),X,Y,2.6,t,Gold,.63);
       if(k===7)for(let i=0;i<7;i++){
         const a=t*.86+i*6.283/7,v=add(p,[1.7*cos(a),1.7*sin(a),(i+t*1.88)%7],1);
         beam(v,add(v,Z,2),.12,Gold,.81)
       }
     }
     instance('shard',compose(at(g),RZ(t),sc(.32,.32,.67)),c,71.74,3);glow(g,1.04,c,.69)
   }
 }
 const btn=(cmd,label)=>'<button data-event="'+cmd+'">'+label+'</button>';
 const summary=()=>'<div class="fRow"><small>'+d.list.length+' cơ duyên · Phiên chợ còn '+ceil(90-Exchange.data.elapsed)+' giây</small>'+btn('open','Lịch thế sự')+'</div>';
 const status=p=>p>=2?'Hưng thịnh':p<=-2?'Suy yếu':'Bình ổn';
 function panel(){
   const ex=Exchange.data;
   let html='<div class="fRow"><small>Năm '+Fate.data.age+' · Thời gian dừng khi mở sổ</small>'+btn('back','Đạo lộ')+'</div>';
   if(Fate.data.step<3)return html+'<p>Giao thuốc ở Thanh Khê để nhận tin từ hai giới.</p>';
   if(note)html+='<p class="fMail" role="status">'+note+'</p>';
   html+='<h3>Cơ duyên đang mở</h3>';
   if(!d.list.length)html+='<small>Tin từ trạm dịch sau '+ceil(max(0,d.next-d.time))+' giây</small>';
   for(const e of d.list){
     const k=e.k,[name,task,claim,lose]=types[k],m=player(e),left=remain(e);
     const loc=near(e)?Math.round(gap(e))+' m':e.g>=20?'Linh Giới':'Nhân Giới',p=d.power[e.g];
     const progress=[0,1,4,7].includes(k)?'　'+floor(e.n)+' / '+(k===1?4:3):'';
     html+='<div class="fRow"><b>'+name+'</b><strong>'+left+' giây</strong></div><small>'+school(e.g)+' · '+(m?.name||'Khác giới')+' · '+loc+' · '+status(p)+' ('+p+')</small>'+
        '<p>'+task+progress+'<small>Hết hạn · '+lose+'</small></p><div class="baoNav">'+btn('go'+e.id,'Chỉ đường')+(k===6&&e.help?'Đã hộ pháp':btn('aid'+e.id,claim))+'</div>'
   }
   const z=ex.bid?.region??ex.cycle%5;
   html+='<h3>Thương hội</h3><div class="fRow"><small>Đấu giá · '+Exchange.region[z]+' · còn '+ceil(90-ex.elapsed)+' giây<br>Đặt giá tại quầy trong vùng để chuyển lô về đó.</small>'+btn('market','Phường thị')+'</div>';
   for(const port of [0,1]){
     let best=Infinity,no=0;
     for(let j=0;j<10;j++){
       const [,y,,a]=Voyage.vessel(j,clock);
       if(a!==(port?0:Math.PI))continue;
       const sec=(port?4810-y:y-56)/34;
       if(sec>0&&sec<best){best=sec;no=j+1}
     }
     html+='<small>'+['Vân Cảng','Thiên Tinh Thành'][port]+' · '+Travel.data.stock[port]+' lô hàng'+(isFinite(best)?' · Thuyền '+no+' cập bến sau '+ceil(best)+' giây':'')+'</small>'
   }
   html+='<h3>Biên niên · '+d.arrivals+' lần phi thăng</h3>';
   for(const t of d.news)html+='<p class="fMail">'+t+'</p>';
   if(!d.news.length)html+='<small>Hội phí, kho hàng và tín nhiệm sẽ thay đổi khi cơ duyên kết thúc.</small>';
   return html
 }
 function handle(cmd){
   note='';
   if(cmd==='back'||cmd==='market')return cmd;
   const id=/^(go|aid)(\d+)$/.exec(cmd);if(!id)return;
   const e=d.list.find(e=>e.id===+id[2]);if(!e)return;
   if(id[1]==='go')return e;
   note=assist(e);savePath()
 }
 return {data:d,region,diplomacy(g,n,text){shift({g},n);record(text)},restore,draw,animals,pending,defer,ascended,fame,tick,summary,panel,handle,guide,select(){note=''}}
})();
