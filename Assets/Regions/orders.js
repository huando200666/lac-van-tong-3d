'use strict';
// Coordinates stored here are absolute, including the offshore latitude.
// Only convert to the local rendering frame on the way to the GPU.
const Orders=(()=>{
 const {cos,sin,PI,hypot,min,max,abs,floor}=Math,turn=2*PI;
 const tiers=['Luyện Khí','Trúc Cơ','Kim Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa'];
 // Abbot, school art, manifestation, spectral rig (0 = humanoid),
 // guardian, guardian rig, accent. Index also selects the school's orbit.
 const schools=[
  ['Lâm Thiều','Trúc Diệp Xuyên Vân','Thanh Trúc Kiếm Tiên',0,'Bích Vũ Tiên Hạc',1,'66efae'],
  ['Đường Chấn','Dung Nham Phần Thiên','Hỏa Đức Chân Quân',0,'Xích Diệm Kỳ Lân',6,'ff7745'],
  ['A Tố Vân','Phong Sa Vô Ảnh','Thiên Lang Khiếu Nguyệt',8,'Khiếu Phong Lang',8,'ffcb70'],
  ['Tát Minh','Kim Ô Chiếu Nhật','Đại Nhật Thần Điểu',3,'Thái Dương Chu Tước',3,'ffad36'],
  ['Vệ Trấn Nhạc','Hàm Sơn Trấn Ấn','Phục Hổ La Hán',0,'Thiết Giáp Bạch Hổ',2,'ffa469'],
  ['Từ Nhược Thủy','Bích Ba Triều Sinh','Thủy Nguyệt Linh Hồ',5,'Thương Hải Huyền Vũ',4,'4fdbe4'],
  ['Tần Dực','Cửu Tiêu Đế Kiếm','Kim Giáp Đế Quân',0,'Hoàng Kim Kỳ Lân',6,'ffda70'],
  ['Mặc Uyên','Thiên Cơ Tỏa Hồn','Huyền Cơ Chiến Khôi',0,'U Minh Linh Hồ',5,'b398ff'],
  ['Cố Hoài Ngọc','Vân Kính Hồi Quang','Thanh Minh Hạc Tổ',1,'Lưu Ly Tiên Hạc',1,'63f6e2'],
  ['Tô Ly Tinh','Thất Tinh Hoán Vị','Tinh Hà Đạo Tôn',0,'Tinh Túc Huyền Vũ',4,'da9aff'],
  ['Ô Lạc','Vạn Linh Quy Tâm','Sơn Hải Thần Lân',6,'Thương Sơn Lang Vương',8,'a3ec66'],
  ['Bạch Nghi','Hàn Sương Phong Vực','Tuyết Nguyệt Cửu Hồ',5,'Ngân Tuyết Linh Hồ',5,'a7deff'],
  ['Khương Dung','Lục Hợp Luyện Kim','Lục Tí Thiên Công',0,'Đồng Lô Hỏa Thú',6,'ff9354'],
  ['Lục Trường Không','Cửu Kiếm Quy Nhất','Vô Cực Kiếm Tôn',0,'Kiếm Phách Bạch Hổ',2,'61ceff'],
  ['Phùng Giáng','Đan Hà Liên Hỏa','Hồng Liên Tước Mẫu',3,'Xích Hà Linh Hồ',5,'ff84a2'],
  ['Sầm Mộng Dao','Nguyệt Phách Băng Tâm','Thái Âm Huyền Vũ',4,'Băng Phách Ngân Lang',8,'90bcff'],
  ['Cảnh Vân Chi','Thanh Vân Dẫn Lộ','Lưu Phong Chân Nhân',0,'Thanh Thiên Thần Hạc',1,'58fabb'],
  ['Tạ Dẫn Lôi','Tử Tiêu Thần Lôi','Lôi Đình Pháp Quân',0,'Tử Điện Chu Tước',3,'c18aff'],
  ['Giang Thừa Vân','Lạc Vân Thiên Hà','Vân Hải Tiên Tôn',0,'Thủ Sơn Tường Lân',6,'92ffdb'],
  ['Dung Thiên Kính','Hư Không Tinh Hỏa','Kim Dực Thiên Tôn',0,'Hư Thiên Thần Điểu',3,'ffe4a1']
 ];
 const roots='Trúc Ảnh|Xích Viêm|Trường Phong|Kim Ô|Hổ Lao|Bích Thủy|Long Khuyết|Thiên Cơ|Vân Kính|Tinh La|Vạn Thú|Tịch Tuyết|Bách Xảo|Cửu Kiếm|Đan Hà|Hàn Nguyệt|Thanh Vân|Tử Tiêu|Lạc Vân|Hư Thiên'.split('|');
 const forms='Kiếm Khí|Liên Đài|Dẫn Lôi|Phi Hỏa|Băng Trụ|Toàn Phong|Lưu Vũ|Hải Triều|Tỏa Liên|Nhật Ấn'.split('|');
 const schoolsFX=[0,3,5,9,4,7,0,8,6,9,1,4,3,0,1,4,5,2,7,6];
 const given='Thanh Huyền Minh Dạ Vãn Tịnh Mặc Huy Lạc Bích Cảnh Thiên Nhược Nghi Dương Hoài Cẩm Thanh Yên Thất Xuân Thương Uyển Kỳ'.split(' ');
 const end='Du Châu Khê Vũ Linh Hà Phong Trúc Nghi Yến Hành Thần Ngạn Ngọc Dương'.split(' ');
 const houses='Hồ Châu Tống Bùi Lạc Đàm Thẩm Lý Tôn Cù Phan Lưu Chung Mã Vương Ngô Hàn Trác Viên Tào'.split(' ');
 const groups=[],folk=[],places=[],dens=[],seats=[],cells=new Map(),book=Fate.key('LacVanTong.lineages.v1');
 let record={won:{},seen:{},until:{}},temporary=false;
 try{
   const d=JSON.parse(localStorage.getItem(book));
   if(d?.won&&d.seen&&d.until)record=d
 }catch{}
 const status=msg=>{hero.notice=msg+(temporary?' · Chỉ lưu trong phiên':'');hero.noticeTime=4.4};
 function write(){try{localStorage.setItem(book,JSON.stringify(record))}catch{temporary=true}savePath()}
 const cd=b=>max(0,Math.ceil(((record.until[b.id]||0)-Date.now())/1000));
 const key=(x,y)=>floor(x/128)+256*floor(y/128);
 const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const local=m=>[m.x,m.y-(offshore?oceanSpan:0),m.z];
 const here=(m,h)=>hypot(h.p[0]-m.x,latitude()-m.y,h.p[2]-m.z);
 function register(m){
   const k=key(m.x,m.y);
   if(!cells.has(k))cells.set(k,[]);
   cells.get(k).push(m);return m
 }
 function addPlace(cat,name,[x,y,z],group,detail){
   const m={cat,name,x,y,z,group,detail};
   places.push(m);return m
 }
 function inhabit(g,[x,y,z],rank,role,family){
   const n=folk.length,k=g.roster.length,chief=k===0;
   let name=chief?g.chief:(family||houses[(n+g.i)%houses.length])+' '+given[(g.i+k*3)%given.length]+' '+end[k%end.length];
   if(!chief&&folk.some(o=>o.name===name))name=name.split(' ')[0]+' An '+end[k%end.length];
   const style=chief?schoolsFX[g.i]:(k*3+g.i)%10;
   // The pair (lineage, ordinal) fixes a signature across reloads and LODs.
   const art=chief?g.art:roots[g.i]+' '+['','Huyền ','Thiên ','Vô Cực '][floor((k-1)/10)]+forms[style];
   const m=register({x,y,z,id:g.key+'-'+k,group:g,name,role,rank,chief,art,style,phase:k,
      petals:3+(g.i+k*2)%7,twist:((n%2)*2-1)*(.68+.049*k+.016*g.i),
      last:-100,n,type:'cultivator'});
   g.roster.push(m);folk.push(m);return m
 }
 function order(name,key,seat,entry,arena,pupils){
   const i=groups.length;
   const [chief,art,form,rig,guardian,kind,rgb]=schools[i];
   const color=rgb.match(/../g).map(s=>parseInt(s,16)/255);
   const g={i,key,name,chief,form,rig,art,color,roster:[],seat,entry};groups.push(g);
   const b=register({x:arena[0],y:arena[1],z:arena[2],id:key,group:g,name:guardian,kind,type:'guardian',hp:7+i%4+Number(i>=16)*2});
   g.guardian=b;dens.push(b);
   g.leader=inhabit(g,seat,4,'Tông chủ');
   pupils.forEach((p,j)=>inhabit(g,p,j,['Ngoại môn','Nội môn','Hộ pháp','Trưởng lão'][j]));
   g.gate=addPlace('sects',name,entry,g,chief+' · '+form);
   g.summit=addPlace('masters',chief,seat,g,name+' · '+art);
   g.arena=addPlace('boss',guardian,arena,g,name+' · '+b.hp+' tầng hộ thể')
 }
 function census(){
   for(const {name,key,x,y,top,z,base} of Estates.east){
     const h=z+.16;
     order(name,key,[x,y+18,top],[x,y+base-3,h],[x-55,y-25,h],
       [[x-5,y-53,h],[x+6,y-52,h],[x-7,y+22,top],[x+10,y+17,top]])
   }
   for(const [i,[name,x,y,z]] of Highlands.sites.entries()){
     const a=Highlands.ascent(i),side=i%2?-1:1;
     order(name,['bach-xao','cuu-kiem','dan-ha','han-nguyet','thanh-van','tu-tieu'][i],
        [x,y+66,z+48],[a.x,a.y-3,z],[x,y-107,z],
        [[x+8,y-32,z],[x-9,y-29,z],[x+side*7,y+3,z],[x-side*10,y+66,z+48]])
   }
   order('Lạc Vân Tông','lac-van',[0,41,31.125],[0,-38,4],[6,-65,4.1875],
     [[-7,-70,4],[7,-47,4.1875],[-5,-4,18.1875],[5,31,31.0625]]);
   order('Hư Thiên Điện','hu-thien',[0,5810,320],[0,5546,280],[22,5745,310],
     [[-6,5540,280],[7,5594,290],[-9,5744,310],[-7,5815,320]]);
   for(const {i,j,family,x,y,z,name} of Estates.clans){
     const g=groups[i],seat=[x,y+13,z+5.17];
     const chief=inhabit(g,seat,j?3:2,'Gia chủ',family);
     inhabit(g,[x-8,y-11,z+.13],0,'Tộc nhân',family);
     inhabit(g,[x+8,y-19,z+.13],1,'Tộc nhân',family);
     addPlace('clans',name,seat,g,chief.name+' · '+g.name)
   }
   function house(g,family,estate,x,y,z){
     const seat=[x,y+6,z+5];
     const head=inhabit(g,seat,3,'Gia chủ',family);
     inhabit(g,[x-6,y-10,z],1,'Tộc nhân',family);inhabit(g,[x+6,y-11,z],2,'Tộc nhân',family);
     addPlace('clans',family+' gia · '+estate,seat,g,head.name+' · '+g.name)
   }
   const branches=[['Phí','Thần Lô'],['Hàn','Tẩy Kiếm'],['Lê','Xuân Đào'],['Yến','Băng Hà'],['Ứng','Liên Vân'],['Cao','Lôi Đài']];
   branches.forEach(([family,name],i)=>house(groups[12+i],family,name,...Highlands.branch(i)));
   for(const [x,y,family,name] of Estates.islands)house(groups[19],family,name,x,y+oceanSpan,1.041);
   for(const {x,y,z,i,name} of Estates.caves){
     const g=groups[i],p=[x,y+6,z+.1+.38*1.15];
     const m=inhabit(g,[x-3,y+2,z+.1],i%2?3:2,'Động chủ');
     const seat=addPlace('caves',name,p,g,m.name+' · K để tu luyện');
     seats.push(seat)
   }
   for(const {x,y,z,i,j} of Estates.hamlets)inhabit(groups[i],[x,y-5,z+.11],j%4,'Du tu')
   if(Fate.mode){
     // The recruits share Lạc Vân's arts. Append after all legacy slots.
     const students=[['Lâm Chiêu',-3.8,-270],['Dư Hoài Thanh',4.5,-271],['Thẩm Nhược',-6.4,-280]];
     for(const [i,[name,x,y]] of students.entries()){
       const m=inhabit(groups[18],[x,y,-51.917],i===2?1:0,'Đệ tử ở bến');m.name=name;m.village=true
     }
   }
 }
 let nearby=[],anchorX=-99999,anchorY=-99999,near=null,trial=null,burst=null;
 let prompt,banner,bar,caption,ward,slots=[],witness,patron;
 function spar(h){
   return trial&&h.cast<0&&!h.inspect&&!h.watch?smooth(0,.74,clock-trial.start):0
 }
 function focus(h){
   if(Spirit.active)return 0;
   if(!witness||h.cast>=0||h.inspect||h.watch||trial)return 0;
   const d=here(witness,h);
   return d<11?curve(0,1.16,6.35,8,clock-witness.last)*(1-smooth(6,11,d)):0
 }
 function neighbors(){
   if(Spirit.active)return Spirit.nearby;
   const x=hero.p[0],y=latitude();
   if(abs(x-anchorX)<32&&abs(y-anchorY)<32)return nearby;
   anchorX=x;anchorY=y;nearby=[];
   for(let a=floor((x-216)/128);a<=floor((x+216)/128);a++)
    for(let b=floor((y-216)/128);b<=floor((y+216)/128);b++){
     const group=cells.get(a+256*b);if(group)nearby.push(...group)
    }
   return nearby
 }
 function retreat(h){
   if(h.p[0]<816)return false;
   return seats.some(p=>abs(p.x-h.p[0])<3&&here(p,h)<3.1)
 }
 function pick(h){
   let best=null,score=1;
   for(const m of neighbors()){
     if(m.life?.boarded)continue;
     const boss=m.type==='guardian';
     const d=(boss?here(m,h):distance(position(m,clock),h.p))/(boss?14:5.3);
     if(d>=score||boss&&cd(m))continue;
     best=m;score=d
   }
   return best
 }
 function action(){
   if(Spirit.active)return Spirit.action();
   if(Heaven.trial)return true;
   if(film||!hero||hero.cast>=0||hero.inspect||hero.watch)return false;
   if(retreat(hero)){practice();redraw();return true}
   const m=pick(hero);if(!m)return false;
   const g=m.group;
   if(m.type==='guardian'){
     if(!trial)challenge(m);
     else status('Né vùng đỏ · J cận chiến · 2–5 từ xa · R trong 21 m')
   }else{
     Society.meet(m);
     const first=!record.seen[m.id];
     if(first){record.seen[m.id]=1;learn(3+m.rank*2);write()}
     if(m.chief&&clock-m.last<9){
       Frontier.guide(g.arena);status(g.guardian.name+' · Theo la bàn đến linh đài, nhấn L để khiêu chiến')
     }else{
       m.last=clock;patron=m;if(m.chief)witness=m;
       status(m.name+' · '+m.art+(m.chief?' · Pháp tướng '+g.form:' · Nhận phù hộ thân'))
     }
     Saga.talk(m)
   }
   redraw();return true
 }
 const danger=['Lôi kích','Vòng chấn địa','Song trảo'];
 function challenge(b){
   const shields=3+(typeof Races!=='undefined'?Races.current().stats.extraShield:0);
   trial={b,start:clock,hp:b.hp,ally:patron,help:null,shield:shields,maxShield:shields,phase:0,next:clock+1.55,aim:null,impact:-100,struck:new WeakSet(),count:0};
   burst=null;status('Thí luyện · Tránh vùng đỏ, mất '+shields+' lớp hộ thân sẽ kết thúc')
 }
 function resolve(win,reason){
   const f=trial,b=f.b;
   if(win){
     const n=22+b.hp*3;
     market.player.money+=n;learn(18);
     record.until[b.id]=Date.now()+600000;record.won[b.id]=(record.won[b.id]||0)+1;write();
     burst={p:local(b),time:clock,c:b.group.color};
     reason='Đánh bại '+b.name+' · +'+n+' linh thạch · Ấn '+b.group.name
   }
   status(reason);trial=null;banner.hidden=true;lastMap=-Infinity
 }
 // The trial uses private shields. Player stats, combat timers, existing
 // attack reach and the independent quest bosses remain untouched.
 function battle(h){
   const f=trial,b=f.b,p=local(b),d=distance(h.p,p);
   if(d>37||h.watch){resolve(false,'Đã rời linh đài · Có thể thử lại');return}
   let damage=0;
   if(h.cast>=2&&h.from&&d<21&&!f.struck.has(h.from)){damage+=4;f.struck.add(h.from)}
   const dx=p[0]-h.p[0],dy=p[1]-h.p[1];
   if(h.attack>=.19&&h.attack<.6&&h.cutPos&&d<6&&dy*cos(h.cutYaw)-dx*sin(h.cutYaw)>0&&!f.struck.has(h.cutPos)){
     damage++;f.struck.add(h.cutPos)
   }
   for(const a of h.arts||[]){
     if(a.i<4&&clock-a.start>=.74&&clock<=a.end&&distance(p,a.target)<10&&!f.struck.has(a)){damage+=2;f.struck.add(a)}
   }
   if(typeof Races!=='undefined'&&Races.activeSkill&&d<22&&!f.struck.has(Races.activeSkill)){
     damage+=Races.activeSkill.id==='than'?2:1;f.struck.add(Races.activeSkill)
   }
   if(Fate.mode)damage+=Relics.bossHit(p,f.struck);
   if(damage){
     f.hp-=damage;f.hit=clock;
     if(f.hp<=0){resolve(true);return}
     if(f.hp*2<=b.hp&&!f.phase){f.phase=1;status('Cuồng nộ · Linh thú ra chiêu nhanh hơn')}
   }
   // R locks movement and the camera for 12 s. Don't start an undodgeable
   // telegraph while input is locked. The array still hits only once.
   if(h.cast>=0){
     f.next=clock+1.35;f.aim=null
   }else if(f.aim&&clock>=f.strike){
      f.next=clock+(f.phase?1.25:2.1);
      if(f.aim.some(a=>distance(h.p,a.p)<a.r)){
        if(f.shield===1&&f.ally){
          // Only the last contacted cultivator can intervene. Their own art
          // absorbs one lethal strike, then the ward must be earned again.
          const m=f.ally,dir=normDirection(h.p,p);
          f.help={m,p:add(h.p,dir,2.8),since:clock};f.ally=null;patron=null;
          if(m.style===1||m.style===7)f.shield++;
          else if([2,4,5,8].includes(m.style))f.next+=1.7+.26*m.rank;
          else{f.hit=clock;f.hp--;if(f.hp<=0){resolve(true);return}}
          if(f.hp*2<=b.hp)f.phase=1
        }else{
          KiemTu.impact(h);
          if(!--f.shield){resolve(false,'Hộ thể đã vỡ · Nhấn L gần linh thú để thử lại');return}
        }
      }
      f.traces=f.aim;f.impact=clock;f.aim=null;
   }else if(!f.aim&&clock>=f.next){
     f.mode=(b.kind+f.count++)%3;
     const aim=h.p.slice(),n=normDirection(aim,p);
     f.aim=f.mode===1?[{p,r:8.5+f.phase}]:[{p:aim,r:f.mode===2?3.2:4.1+f.phase*.72}];
     if(f.mode===2)for(const j of [-1,1])f.aim.push({p:add(aim,n,j*5.8),r:2.9});
     f.strike=clock+(f.phase?1.1:1.55)
   }
   const guardian=f.help&&clock-f.help.since<2.28?f.help.m:null;
   const uiKey=[f.hp,f.shield,!!guardian,h.cast>=0?-2:f.aim?f.mode:-1].join('/');
   if(uiKey===f.uiKey)return;
   f.uiKey=uiKey;
   bar.style.transform='scaleX('+f.hp/b.hp+')';
   caption.textContent=b.name+'   '+f.hp+' / '+b.hp+(f.phase?'  ·  Cuồng nộ':'');
   const ms=f.maxShield||3;
   ward.textContent='◆'.repeat(f.shield)+'◇'.repeat(max(0,ms-f.shield))+'  '+(h.cast>=0?'Đại Canh hộ thể':f.aim?danger[f.mode]+' · Né vùng đỏ':guardian?guardian.art:f.ally?'Hộ thân · '+f.ally.name:'J  ·  2–5  ·  R');
   banner.hidden=false;banner.classList.toggle('danger',!!f.aim)
 }
 function normDirection(a,b){const r=Math.atan2(a[1]-b[1],a[0]-b[0]);return [-sin(r),cos(r),0]}
 function tick(h){
   if(!prompt)return;
   if(trial)battle(h);
   near=pick(h);
   const hide=film||h.inspect||h.watch||h.cast>=0||!bookPanel.hidden;
   const cave=h.p[0]>=816&&retreat(h);
   prompt.hidden=!!(hide||trial||!near&&!cave);
   if(!prompt.hidden){
     const m=near;
     const label=cave?'K  ·  '+(h.meditating?'Thu công':'Tụ linh tại động phủ')+'  ·  '+Saga.trainRate(h)+' tu vi/s':
       m.type==='guardian'?'L  ·  Khiêu chiến '+m.name:
       m.chief&&clock-m.last<9?'L  ·  Tìm '+m.group.guardian.name:
       'L  ·  '+m.name+'  ·  '+(m.chief?'Hiện pháp tướng':m.art);
     if(prompt.textContent!==label)prompt.textContent=label
   }
 }
 // Signature arts. A short draw-in, then release, then a slow dissolve.
 // Local practice is staggered. Talking to someone restarts their full spell.
 function strengthAt(m,t){
   const age=t-m.last,span=m.chief?8:4.3;
   const time=age<10?age:(t+4.31*m.n)%(m.chief?18:15+m.n%7);
   return time<0||time>span?0:curve(0,.8,span*.71,span,time)
 }
 function position(m,t){
   if(m.life&&Society.point(m))return m.life.p;
   const p=local(m);
   if(m.chief||m.role==='Gia chủ'||m.role==='Động chủ'||m.rank>1)return p;
   const phase=m.n*1.74;
   p[0]+=.78*sin(t*.58+phase);p[1]+=.36*cos(t*.58+phase);
   return p
 }
 function facing(p,h){return Math.atan2(p[0]-h.p[0],h.p[1]-p[1])}
 function manifestation(m,t){
   const p=local(m);
   return [p[0],p[1]+5.2,p[2]+.72+.32*sin(t*1.9)]
 }
 function height(b){return b.kind===1||b.kind===3?3.7:b.kind===4?1.5:0}
 function beasts(t,h,eye,animal){
   for(const b of dens){
     const p=local(b),g=b.group;
     if(abs(p[0]-eye[0])>170||abs(p[1]-eye[1])>170||distance(eye,p)>153||cd(b))continue;
     if(trial?.b!==b&&!visible([p[0],p[1],p[2]+4,13,13,16],0,false))continue;
     const f=trial?.b===b?trial:null;
     const lift=height(b),leap=f?curve(-.26,0,.14,.47,t-(f.aim?f.strike:f.impact)):0;
     p[2]+=lift+(lift ? .3*sin(t*1.9) : 0)+.69*leap;
     const scale=2.85+(g.i%4)*.23+(f?.phase ? .38 : 0);
     animal(b.kind,p,facing(p,h),scale,t*(lift?2.76:1.73)+g.i,f ? .76 : .13,lift?1:0)
   }
   if(h.cast>=0||trial)return;
   for(const g of groups){
     if(!g.rig||here(g.leader,h)>46)continue;
     const alpha=strengthAt(g.leader,t);if(!alpha)continue;
     const p=manifestation(g.leader,t);
     p[2]+=5.7;
     animal(g.rig,p,PI+.16*sin(t),4.7*(.54+.46*alpha),t*1.9,.28,1,false,{color:g.color,alpha})
   }
 }
 function draw(t,h,eye,instance,glow,rune,beam,bolt){
   const q=chosenQuality,fx=Frontier.settings.fx??[.32,.65,1,1][q];
   const signs=['gua','lotus','sigil','ring','fretLite'];
   function monk(m,p,size,angle,alpha,power){
     const g=m.group,ghost=alpha>0;
     const body=compose(at(p),RZ(angle),sc(size));
     const tint=ghost?g.color:blend(m.rank>2?[.89,.86,.74]:[.111,.19,.24],g.color,.22+.092*(m.n%5));
     const part=(id,M)=>instance(id,M,tint,ghost?71+alpha:0,ghost?3:10);
     for(const id of ['sectbody','sectgold','secthead'])part(id,body);
     for(let s of [-1,1]){
       const arms=ghost&&g.i===12?3:ghost&&g.i%3===0?2:1;
       for(let j=0;j<arms;j++){
         const lift=.19+.07*sin(t*1.67+m.n)+power*(1.14+.51*sin(t*1.84+s+.4*m.n)+j*.57);
         const M=compose(body,at([s*.201,0,1.434]),RY(-s*(.32+power*(.7+j*.38))),RX(lift));
         part('sectarm',M);
         if(ghost)glow(place(M,0,0,-.59),1.22,g.color,alpha*.77)
       }
       part('sectfoot',compose(body,at([.103*s,!ghost&&m.life?.walking ? .14*s*cos(t*8):!ghost&&!m.life&&m.rank<2 ? .09*s*cos(t*.58+m.n*1.74):0,0])))
     }
   }
   function art(m,p,A,angle){
     const g=m.group,c=g.color,k=m.style,wide=m.chief,r=(wide?5.9:1.58+.27*m.rank)*(.48+.52*A);
     const spin=t*m.twist,base=add(p,Z,.105);
     rune(signs[g.i%5],base,X,Y,r,spin*.38,c,A*.78);
     rune('ring',add(base,Z,.021),X,Y,r*1.05,-spin*.33,Gold,A*.76);
     if(wide&&!trial){
       const a=manifestation(m,t),v=add(a,Z,6.3);
       if(!g.rig)monk(m,a,5.65*(.74+.26*A),PI+.11*sin(t),A,A);
       rune('fret',add(v,Y,2),X,Z,6.7,-spin*.19,Gold,A*.77);
       rune(signs[(g.i+1)%5],add(v,Y,2.08),X,Z,5.89,spin*.31,c,A*.75);
       glow(v,9.2,c,A*.26);
       if(g.i===0||g.i===13||g.i===6||g.i===18){
         const tip=add(a,[-3.6,-1.1,9.8],1);
         instance('spirit',compose(direct(tip,[.15,0,-1]),sc(6*A)),c,.22,1);
         beam(tip,add(tip,Z,-7*A),.36,c,A)
       }
     }
     const count=wide?7+g.i%4:m.petals,spokes=q||wide?count:min(4,count);
     for(let j=0;j<spokes;j++){
       const phase=j*turn/spokes,w=phase+spin,v=(t*.69+j*.618)%1;
       const path=(a,d,h)=>[p[0]+cos(a)*d,p[1]+sin(a)*d,p[2]+h];
       const v1=path(w,r*.78,.72+r*(.29+.16*sin(w*2+t))),v2=path(w-.52,r*.96,1.28);
       switch(k){
         case 0:{
           const mtx=compose(direct(v1,[.65*cos(w),.65*sin(w),1]),sc(r*.34*A));
           instance('spirit',mtx,c,.23,1);beam(v1,v2,.061*r,c,A*.76);
           glow(place(mtx,0,0,1.25),r*.15,c,A,true);break
         }
         case 1:
           rune('lotus',v1,X,Z,.224*r,t+j,Gold,A*.88);
           beam(base,v1,.073*r,c,A*.66);glow(v1,.39*r,c,A*.78);break;
         case 2:
           if(j%2===0)bolt(path(phase,.89*r,.06),path(phase,.56*r,1.8*r),c,A*.83);
           glow(v1,.25*r,c,A,true);break;
         case 3:{
           const a=path(phase,r*v,(1-v)*1.2*r+.28);
           glow(a,r*.25,Gold,A);beam(a,add(a,Z,r*.34),r*.14,c,A);
           rune('ring',path(phase,r,.11),X,Y,r*.18,phase,c,A*v);break
         }
         case 4:{
           const a=path(phase,r,.08);
           instance('shard',compose(at(a),RZ(w),RY(.29),sc(.13*r*A,.13*r*A,r*(.61+.31*cos(phase*2+t))*A)),c,71+A,3);
           beam(a,add(a,Z,r*.76*A),.043*r,c,A*.52);break
         }
         case 5:case 7:{
           let last=v1;
           const steps=wide?7:4;
           for(let u=1;u<=steps;u++){
             const f=u/steps;
             const a=path(w-f*1.18,r*(.78+.18*f),v1[2]-p[2]+f*(k===5?r*.63:r*.24*sin(phase+t*2)));
             beam(last,a,(.045+.038*(1-f))*r,j%3?c:Gold,A*(1-f*.71));last=a
           }
           if(k===7)rune('ring',add(base,Z,.45*v),X,Y,r*v,spin,c,A*(1-v));break
         }
         case 6:
           instance('windLeaf',compose(at(v1),RZ(w),RX(t+j),sc(.23*r*A)),c,.94*A,3);
           beam(v1,v2,.062*r,c,A);break;
         case 8:
           beam(v1,path(w+2*turn/spokes,r*.78,1.31),.037*r,c,A);
           rune('gua',v1,[cos(w),sin(w),0],Z,.16*r,w,Gold,A);break;
         case 9:
           glow(v1,.27*r,c,A);
           if(j===0){
             const sun=path(angle+.5*PI,0,1.52*r);
             glow(sun,.98*r,c,A);
             rune('sigil',sun,X,Y,r*.59,spin,Gold,A);beam(sun,base,.076*r,c,A*.75)
           }
           beam(v1,path(w,r*.74,1.51*r),.061*r,c,A*.63);break
       }
       if(j<fx*spokes)glow(path(w*2,r*.87,v*r*1.4),.086*r,Gold,A*sin(v*PI),true)
     }
   }
   if(Fate.mode)Caravans.draw(t,h,monk);
   if(Fate.mode&&Dominion.battle)Dominion.draw(t,h,monk,rune,glow,beam,bolt);
   for(const m of neighbors()){
     if(m.life?.boarded)continue;
     const p=m.type==='guardian'?local(m):m.life?.view||position(m,t),d=distance(p,eye);
     if(m.type==='guardian'){
       if(d>136||cd(m))continue;
       const a=add(p,Z,.12),c=m.group.color;
       rune('sigil',a,X,Y,6.42,.16*t,c,.69);
       rune('ring',a,X,Y,6.68,-.21*t,Gold,.66);
       // Halo behind the guardian, oriented to the challenger.
       const theta=facing(a,h),axis=[cos(theta),sin(theta),0];
       const crest=add(add(a,Z,height(m)+2.62),[-sin(theta),cos(theta),0],-2.2);
       rune(signs[m.group.i%5],crest,axis,Z,3.54,t*.14,c,.68);
       rune('ring',crest,axis,Z,3.71,-t*.18,Gold,.78);
       if(d<47)for(let j=0;j<(q?8:4);j++){
         const phase=turn*j/(q?8:4)+t*.18;
         const spark=add(add(crest,axis,3.7*cos(phase)),Z,3.7*sin(phase));
         glow(spark,.44,c,.61,true)
       }
       if(trial?.b===m){
         const f=trial,rage=[1,.19,.082],danger=[1,.38,.105];
         if(f.phase)rune('gua',add(a,Z,1.03),X,Y,4.83,-t,rage,.85);
         for(const u of f.aim||[]){
           const v=add(u.p,Z,.16),k=1-(f.strike-t)/(f.phase?1.1:1.55);
           rune('sigil',v,X,Y,u.r,.1*t,rage,.92);
           rune('ring',v,X,Y,u.r,-t,danger,1.15);
           rune('ring',v,X,Y,max(.1,u.r*(1-k)),t,Gold,1);
           for(let j=0;j<8;j++){
             const w=add(v,[cos(j*PI/4),sin(j*PI/4),0],u.r);
             beam(w,add(w,Z,.55+1.42*k),.16,rage,.87)
           }
         }
         if(t-f.impact<.63)for(const u of f.traces||[]){
           const v=add(u.p,Z,.18),k=(t-f.impact)/.63;
           if(f.mode===0)bolt(add(v,Z,19),v,c,1-k);
           else beam(add(a,Z,2.1),v,1.4,c,1-k);
           rune('gua',v,X,Y,u.r*k,t,danger,1-k);glow(v,u.r*.85,c,1-k)
         }
         if(t-f.hit<.34)glow(add(a,Z,2.41),5,Gold,.65*(1-(t-f.hit)/.34))
       }
       continue
     }
     if(d>(m.chief?125:49+q*14)||!visible([...p,6,6,m.chief?19:6],0,false))continue;
     const A=(!trial&&h.cast<0&&d<(m.chief?54:22+12*fx))?strengthAt(m,t):0;
     const angle=m.air?m.angle:m.life?.p?m.life.angle:facing(p,h);
     if(m.air||m.life?.air){
       const d=[-sin(angle),cos(angle),0],a=add(p,d,1.77);
       instance('spirit',compose(direct(a,mul(d,-1)),sc(2.7)),m.group.color,.28,1);
       beam(p,add(p,d,-5),.14,m.group.color,.74)
     }
     monk(m,p,1+.029*m.rank,angle,0,A);
     if(m.chief){
       rune('lotus',add(p,Z,.096),X,Y,2.47,.16*t,m.group.color,.69);
       glow(add(p,Z,2.55),.61,Gold,.61)
     }
     if(A>.014)art(m,p,A,angle);
     if(m.life&&d<43)Society.draw(m,p,t,instance,rune,glow,beam,bolt)
   }
   if(trial?.help&&h.cast<0){
     const {p,m,since}=trial.help,A=curve(0,.31,1.57,2.28,t-since);
     if(A>.01){
       const dir=facing(p,h);
       monk(m,p,1.35,dir,A,A);
       art(m,p,A,dir);
       beam(add(p,Z,1.77),add(h.p,Z,1.06),.13,m.group.color,.76*A);
       rune('gua',add(h.p,Z,.13),X,Y,1.8,-t,Gold,A)
     }
   }
   if(burst){
     const f=(t-burst.time)/2;
     if(f>=1||f<0)burst=null;
     else{
       rune('fret',add(burst.p,Z,.27),X,Y,4+6*f,t,Gold,1-f);
       for(let j=0;j<17;j++){
         const a=turn*j/17,v=add(burst.p,[cos(a),sin(a),0],4*(1-f));
         beam(v,add(v,Z,11*f),.28,j%2?burst.c:Gold,1-f)
       }
     }
   }
 }
 function install(){
   if(prompt)return;
   census();
   prompt=document.createElement('button');prompt.id='orderAction';prompt.hidden=true;
   prompt.onclick=action;
   banner=document.createElement('div');banner.id='beastTrial';banner.hidden=true;
   banner.innerHTML='<strong></strong><div><i></i></div><small></small>';
   caption=banner.querySelector('strong');ward=banner.querySelector('small');bar=banner.querySelector('i');
   $('#hud').append(prompt,banner);
   for(let i=0;i<4;i++){
     const s=document.createElement('span');s.hidden=true;slots.push(s);$('#disciples').append(s)
   }
 }
 function labels(eye,fx,aspect){
   const points=[];
   let i=0;
   if(slots.length&&!hero.inspect&&!hero.watch&&hero.cast<0&&bookPanel.hidden){
     const dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2];
     const items=[];
     for(const m of neighbors()){
     if(m.life?.boarded)continue;
       const boss=m.type==='guardian',range=m.life?distance(position(m,clock),hero.p):here(m,hero);
       if(range>(boss?58:m.chief?33:16)||boss&&cd(m)||trial||!m.chief&&!boss&&hero.attack>=0)continue;
       const u=add(add(boss?local(m):position(m,clock),Z,boss?height(m)+5.34:2.22+.07*m.rank),eye,-1),d=dot(u,forward);
       if(d<=.66)continue;
       const x=(1+fx*dot(u,right)/d)*innerWidth*.5,y=(1-fx*aspect*dot(u,up)/d)*innerHeight*.5;
       if(x<80||x>innerWidth-80||y<62||y>innerHeight*.77)continue;
       if(innerWidth<690&&(y<innerHeight*.33||y>innerHeight*.53))continue;
       if(m.chief&&clock-m.last<7)continue;
       items.push({x,y,m,boss,sort:range-(m===near?24:0)})
     }
     for(const {x,y,m,boss} of items.sort((a,b)=>a.sort-b.sort)){
       if(points.some(p=>abs(p.x-x)<191&&abs(p.y-y)<48))continue;
       const tag=slots[i++];
       const title=boss?'✦ '+m.name+' · Boss':m.name+' · '+tiers[m.rank];
       const state=boss?m.group.name:m.chief?(strengthAt(m,clock)>.1?m.group.form:(Spirit.active?m.role:'Tông chủ')+' · '+m.group.name):strengthAt(m,clock)>.1?m.art:m.role+' · '+m.group.name;
       const text=title+'\n'+(m.life&&!m.chief?Society.label(m):state);
       if(tag.textContent!==text){tag.textContent=text;tag.className=boss?'guardianTag':'tier'+m.rank}
       tag.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-100%)';
       tag.hidden=false;points.push({x,y});
       if(i===(innerWidth<630?2:4))break
     }
   }
   for(;i<slots.length;i++)slots[i].hidden=true;
   return points
 }
 function mini(g,x,y,s,r){
   g.save();
   for(const o of places){
     if(o.cat==='masters'||abs(x-o.x)>r||abs(y-o.y)>r)continue;
     const boss=o.cat==='boss';
     if(boss&&cd(o.group.guardian))continue;
     g.fillStyle=colors[o.cat];g.font='bold '+(boss?15:12)/s+'px serif';g.textAlign='center';
     g.fillText(symbols[o.cat],o.x,-o.y+4/s)
   }
   g.restore()
 }
 function placeName(x,y){
   for(const m of places){
     if(m.cat==='clans'&&abs(x-m.x)<36&&abs(y-m.y)<37||m.cat==='caves'&&abs(x-m.x)<23&&abs(y-m.y)<31)return m.name
   }
   for(const p of Estates.east)if(abs(x-p.x)<86&&abs(y-p.y)<79)return p.name;
   return ''
 }
 const colors={sects:'#f7d494',masters:'#f6dfa5',boss:'#ff967d',clans:'#bcf8b7',caves:'#9edeff'};
 const symbols={sects:'◆',masters:'✧',boss:'✦',clans:'⌂',caves:'◇'};
 const headings={sites:'Địa danh',sects:'Tông môn',masters:'Tông chủ',boss:'Linh thú',clans:'Gia tộc',caves:'Động phủ'};
 function badge(o){
   if(o.cat==='boss'){
     const b=o.group.guardian,n=cd(b);
     return n?Math.ceil(n/60)+' ph':record.won[b.id]?'✓ '+record.won[b.id]:'✦ '+b.hp
   }
   if(o.cat==='masters')return record.seen[o.group.leader.id]?'✓':'Hóa Thần';
   return symbols[o.cat]||o.level+' ◆'
 }
 return {neighbors,defeated:g=>!!record.won[g.key],placeName,spar,focus,install,action,draw,beasts,tick,labels,retreat,places,groups,folk,headings,colors,symbols,badge,mini,
   get trial(){return trial},get busy(){return !!prompt&&!prompt.hidden},get wins(){return Object.keys(record.won).length}}
})();
