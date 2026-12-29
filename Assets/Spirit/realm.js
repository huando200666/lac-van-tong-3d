'use strict';
// The Spirit Realm is a separate simulation. Saving a shrine ID (instead of the
// raw coordinates of a flight) gives a safe landing even after terrain updates.
const Spirit=(()=>{
 const {sin,cos,hypot,abs,min,max,PI}=Math;
 const {sites}=SpiritLand;
 const story=[
   [0,'Gặp người tiếp dẫn','Đường phi thăng đã khép. Hãy mang ngọc bài đến Phi Linh Điện, trước khi linh khí hạ giới nhiễu loạn kinh mạch.'],
   [2,'Nhận Diệt Trần Đan','Đan này giúp gột khí tức hạ giới. Đến trung lộ lĩnh lệnh tuần thành.'],
   [1,'Nhận lệnh tuần thành','Tín phù ngoài tường thành đã tắt. Hãy tìm đội Thiên Vệ ở cửa bắc.'],
   [6,'Hỏi thăm tiền tuyến','Một yêu lang đã phá phong ấn. Vượt qua cửa ải, bay về phía bắc đến rừng đá.'],
   [7,'Hạ Huyền Giác Lang Vương','Thú triều đã lui. Mang mảnh ngọc trong sừng sói về Trưởng Lão Hội.'],
   [5,'Nghe trưởng lão giảng đạo','Bí văn trong ngọc thuộc về hai tộc. Qua phía đông, tìm vị ẩn tu đang giữ vách đá Thánh Đảo.'],
   [11,'Lĩnh ngộ tại Thánh Đảo','Ngươi đã hiểu phép Thanh Hư. Khi nhập định tại Linh Giới, linh khí ngưng tụ nhanh hơn.']
 ];
 const data={v:1,crossed:false,inside:false,shrine:0,attuned:[],met:[],step:0,slain:false};
 let active=false,busy=false,mortal=null,dest=0,nearestSite=0,arrival=-10,entered=0,scanAt=-1,closest=null;
 const folk=[],nearby=[],chiefs=[],names=['Doãn Thương','Hạ Bạch Du','Đường Lăng Sa','Ôn Vân Chu','La Xích Hồ','Giản Vấn Tâm','Cố Thiết Y','Phong Ly','Du Nhược Hà','Tần Thương Tuyết','Tịch Dạ','Ninh Huyền Ca','Chu Lạc Y','Trình Vạn Lý'];
 const ranks=['','','','','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa'];
 const colors=[[.22,.87,.92],[1,.76,.24],[.82,.55,1],[.93,1,.88]];
 const titles=['Tiếp dẫn sứ','Thiên Vệ','Chấp sự Phi Linh Điện','Đan sư','Linh hồ hóa hình','Trưởng lão','Thủ lĩnh Thiên Vệ','Trinh sát','Cung phụng','Tán tu','Yêu vương','Ẩn tu','Động chủ','Giám sát sứ'];
 const arts=['Lưu Ly Kiếm Khí','Kim Diễm','Vân Hạc Quyết','Ngọc Lôi','Bích Ba Ấn','Thất Tinh Chú','Huyền Hỏa','Băng Tâm','Khóa Linh','Phong Nhận'];
 const unlocked=()=>dao.stage>5||dao.stage===5&&dao.xp>=cost[5];
 const needsEntry=()=>!active&&!data.crossed&&dao.stage===5&&unlocked();
 const quest=()=>story[data.step];
 const distance=(p,m)=>hypot(p[0]-m.x,p[1]-m.y,p[2]-m.z);
 function restore(d){
    if(!d||d.v!==1)return;
    data.crossed=d.crossed===true;data.inside=data.crossed&&d.inside===true;
    data.step=Number.isInteger(d.step)?max(0,min(story.length,d.step)):0;
    data.slain=!!d.slain||data.step>4;
    for(const k of ['met','attuned'])data[k]=[...new Set(Array.isArray(d[k])?d[k].filter(i=>Number.isInteger(i)&&i>=0&&i<(k==='met'?140:sites.length)):[])];
    data.shrine=data.attuned.includes(d.shrine)?d.shrine:0
 }
 function notice(msg,sec=4){hero.notice=msg;hero.noticeTime=sec}
 function census(){
   if(folk.length)return;
   const family=['Bạch','Ôn','Tạ','Kỷ','Hà','An','Giang','Thẩm','Khúc','Sở','Lữ','Liễu','Mộc','Yến'];
   const middle=['Vân','Tĩnh','Thất','Thanh','Như','Tử','Trường','Liên','Băng','Nhã'];
   const given=['Hành','Sương','Cầm','Mặc','Quân','Ca','Tiêu','Sơn','Hòa','Nghi','Hạ'];
   for(const s of sites){
     const i=s.id;
     for(let j=0;j<10;j++){
       const n=i*10+j,air=j>=8;
       const rank=!j?[5,5,5,5,6,6,5,5,6,5,6,7,6,5][i]:(i===5||i===11)&&j<5?6:(j%3===1||j===8)?5:4;
       const name=j?family[i]+' '+middle[j]+' '+given[(i+j*5)%given.length]:names[i];
       const role=!j?titles[i]:rank===6?'Trưởng lão':i===4||i===10?'Yêu tu':rank===5?'Thiên Vệ':'Thanh Minh Vệ';
       const a=n*2.4,r=i===13?6:9+j*.95;
       let x=s.x+(j?r*cos(a):i===0?1.85:0),y=s.y+(j?r*sin(a):i===0?-9.6:0);
       if(i===0&&j&&y< -275)y=-269+3*j;
       const z=surface(x,y,s.z+3)??s.z;
       const tint=colors[rank-4],style=(i+j)%10;
       const m={n,id:'spirit-'+n,x,y,z:z+.04,role,name,rank,type:'cultivator',site:i,air,leader:!j,chief:rank>=6&&!j,
         group:{i,name:s.name,color:tint,rig:0,form:['Thái Hư','Thiên La','Minh Nguyệt','Trường Sinh'][i%4]+' pháp tướng'},
         style,art:arts[style],twist:(j%2?-1:1)*(.58+.05*j),petals:6+j%4,last:-200};
       folk.push(m);if(!j)chiefs.push(m)
     }
   }
 }
 function update(h,force=false){
   if(force||clock>=scanAt){
     scanAt=clock+.18;nearby.length=0;
     let low=1e6;
     for(const s of sites){
       const d=distance(h.p,s);
       if(d<low){nearestSite=s.id;low=d}
     }
     if(low<12&&data.shrine!==nearestSite){
       data.shrine=nearestSite;
       if(!data.attuned.includes(nearestSite)){
         data.attuned.push(nearestSite);notice('Đã khai mở truyền tống · '+sites[nearestSite].name,2.7)
       }
       savePath()
     }
     for(const m of folk){
       const s=sites[m.site];if(distance(h.p,s)<154)nearby.push(m)
     }
   }
   closest=null;let best=6;
   for(const m of nearby){
     if(m.air){
       const s=sites[m.site],a=m.n+clock*.22,r=18+9*(m.n%2);
       m.x=s.x+r*cos(a);m.y=s.y+r*sin(a);m.z=s.z+19+sin(a*3)*3+5*(m.n%2);m.angle=a;
       continue
     }
     const p=Society.point(m);
     const d=(p?hypot(p[0]-h.p[0],p[1]-h.p[1],p[2]-h.p[2]):distance(h.p,m))/(m.leader?1.15:1);
     if(d<best){best=d;closest=m}
   }
   const el=$('#orderAction');
   el.hidden=!closest||h.cast>=0||h.inspect||!!Heaven.trial;
   if(!el.hidden){
     const a=closest.leader&&quest()?.[0]===closest.site&&data.step!==4?quest()[1]:closest.role;
     const msg='L  ·  '+closest.name+'  ·  '+a;if(el.textContent!==msg)el.textContent=msg
   }
 }
 function pin(){
   if(!active)return;
   const el=$('#daoPin');
   el.querySelector('b').textContent='Linh Giới  ·  '+(quest()?(data.step+1)+' / '+story.length:'Thanh Hư');
   el.querySelector('small').textContent=quest()?.[1]||'Mở bản đồ Linh Giới';
   el.classList.remove('choice');el.title='Mở bản đồ Linh Giới · F4';el.setAttribute('aria-label',el.title)
 }
 function complete(){
   const a=quest();if(!a)return;
   data.step++;dest=quest()?.[0]??12;
   market.player.money+=50+data.step*10;
   if(data.step===2)Gameplay.healHero(1,150);
   if(data.step===6)Gameplay.grantShield(30,.45);
   notice(a[2],6);pin();savePath();audioCue('swirl',.45);lastMap=-Infinity
 }
 function action(){
   const m=closest;
   if(!m||Heaven.trial||hero.cast>=0)return true;
   m.last=clock;Society.meet(m);
   const first=!data.met.includes(m.n);
   if(first){data.met.push(m.n);market.player.money+=5;savePath()}
   if(m.leader&&m.site===quest()?.[0]&&data.step!==4)complete();
   else notice(m.name+' · '+ranks[m.rank]+' · '+m.art+(first?' · +5 linh thạch':''));
   redraw();return true
 }
 let dialog,veil,wasPlaying,retryAfter=-1;
 function ok(){
   if(!hero||film||busy||document.querySelector('dialog[open]'))return false;
   if(Heaven.trial||Heaven.bloom||Orders.trial||Gameplay.inWave||hero.cast>=0){
     notice('Hãy hoàn tất trận hiện tại trước khi qua giới');return false
   }
   return true
 }
 function arrive(id){
   const s=sites[id],x=s.x,y=s.y-(id===0?12:4),floor=surface(x,y,s.z+4)??s.z;
   const z=floor+.021;
   Object.assign(hero,{p:[x,y,z],floor,origin:[x,y,z],viewZ:z,heading:0,yaw:0,tilt:id?.13:-.064,zoom:id?6.7:8.7,
     flying:false,air:0,wings:false,span:0,meditating:false,drop:false,launch:0,attack:-1,blink:-1,rush:0,run:0,arts:[],focus:0});
   arrival=clock;data.shrine=id;
   if(!data.attuned.includes(id))data.attuned.push(id);
   update(hero,true);lastMap=-Infinity;stopMovement();savePath();redraw()
 }
 async function enter(){
   if(active||!unlocked()||!ok())return false;
   busy=true;veil.hidden=false;stopMovement();hero.meditating=false;
   const resume=playing;
   playing=false;exitPortrait();hidePanel();$('#hint').hidden=true;
   if(!bookPanel.hidden)toggleLedger(false);
   try{
     await Frontier.ready();
     SpiritLand.init();SpiritSky.prepare();
   }catch(e){
     console.warn(e);retryAfter=clock+25;notice('Chưa tải được Linh Giới · F4 để thử lại',8);
     busy=false;veil.hidden=true;playing=resume;last=0;state();redraw();return false
   }
   mortal={hero,offshore,target:Frontier.target};Frontier.cancel();
   nearest=selectedMonk=null;nameTags.length=0;
   active=true;offshore=false;
   placeHero(2);Gameplay.changeRealm();census();Society.enroll(folk);
   document.body.classList.add('spiritRealm');document.body.classList.remove('clean');
   dest=quest()?.[0]??12;
   const first=!data.crossed;
   data.crossed=data.inside=true;
   entered=clock;arrive(data.shrine);
   notice(first?'Phi thăng thành công · L gặp người tiếp dẫn':'Linh Giới · '+sites[data.shrine].name,4.5);
   busy=false;veil.hidden=true;playing=true;last=0;pin();state();hud();redraw();audioCue('swirl',.47);return true
 }
 function leave(){
   if(!active||!ok())return false;
   active=data.inside=false;
   stopMovement();exitPortrait();document.body.classList.remove('spiritRealm');
   $('#orderAction').hidden=true;
   Gameplay.changeRealm();
   offshore=mortal.offshore;hero=mortal.hero;hero.meditating=false;hero.arts=[];hero.attack=-1;
   if(mortal.target)Frontier.track(mortal.target);
   mortal=null;lastMap=-Infinity;
   notice('Nhân Giới · F4 để trở về Linh Giới');
   playing=true;last=0;Journal.sync();savePath();state();hud();redraw();return true
 }
 function tick(h){
   if(active)update(h);
   else if(needsEntry()&&clock>retryAfter&&!busy&&!Heaven.trial&&!Heaven.bloom&&!Orders.trial&&!Gameplay.inWave&&h.cast<0&&!h.inspect&&!h.watch&&!document.querySelector('dialog[open]'))enter()
 }
 function region(){
    const s=sites[nearestSite];
    const name=distance(hero.p,s)<101?s.name:hero.p[1]>228?'Man Hoang':'Thiên Uyên ngoại cảnh';
    const label='Linh Giới · '+name;
    if($('#here').textContent!==label)$('#here').textContent=label
 }
 function day(t){return smooth(.18,.83,-cos((t-entered)*.023))}
 function rate(h){
    return (distance(h.p,sites[12])<19?29:Arts.active(h,4)?24:17)+(data.step===story.length?5:0)
 }
 function quarry(){
   const boss=Gameplay.enemies.find(e=>e.spotId==='linh-lang'&&e.hp>0);
   if(boss){const [x,y,z]=boss.p;return {x,y,z,name:boss.name}}
   return sites[7]
 }
 function target(){return dest===quest()?.[0]?(data.step===4?quarry():chiefs[dest]):sites[dest]}
 function face(){
   const s=target(),p=hero.p;
   hero.yaw=Math.atan2(p[0]-s.x,s.y-p[1]);hero.tilt=Math.max(-.45,Math.min(.91,Math.atan2(p[2]-s.z,Math.max(6,hypot(p[0]-s.x,p[1]-s.y)))+.09));
   lastMap=-Infinity;redraw()
 }
 function draw(t,h,eye,instance,glow,rune,beam){
   const jade=[.31,1,.92],gold=[1,.78,.34],q=chosenQuality;
   for(const [x,y,z,r,col,air] of SpiritLand.runes){
     const d=hypot(x-eye[0],y-eye[1],z-eye[2]);
     if(d>(air?534:113)+q*88||!visible([x,y,z,r,r,9],0,false))continue;
     const p=[x,y,z+(air?sin(t*.57+x)*1.74:0)];
     rune(air?'fretLite':'sigil',p,X,Y,r,.14*t,col,.54);
     if(d<201)rune('ring',add(p,Z,.1),X,Y,r*.87,-.18*t,gold,.63)
   }
   if(h.cast>=0||Heaven.trial||Heaven.bloom)return;
   const s=target(),d=distance(h.p,s);
   if(d<210){
     const gem=[s.x,s.y,s.z+3.18+.29*sin(t*2.16)];
     instance('shard',compose(at(gem),RZ(t*1.9),sc(.31,.31,.72)),gold,71.89,3);
     glow(gem,1.55,gold,.58);rune('ring',[s.x,s.y,s.z+.13],X,Y,1.68,t*.6,gold,.78);
     if(d>18)beam(gem,add(gem,Z,20),.62,jade,.61)
   }
   const age=t-arrival;
   if(age<4.25){
     const a=curve(-.1,.49,2.3,4.25,age),base=add(h.origin,Z,.15);
     for(let i=0;i<3;i++){
       rune(['sigil','ring','fret'][i],add(base,Z,age*.15*i),X,Y,1.79+age*1.46+i*.69,(i%2?-1:1)*age*.52,i%2?gold:jade,a*.8)
     }
     for(let j=0;j<9+q*6;j++){
       const f=(age*.54+j*.618)%1,w=j*2.4+t*.78,r=2.15+f*1.7;
       const p=add(base,[cos(w)*r,sin(w)*r,f*8],1),c=j%3?jade:gold;
       beam(p,add(p,Z,2+f*8),.12,c,a*.52);glow(p,.18,c,a*sin(f*PI),true)
     }
   }
 }
 const hunts=[
    {id:'linh-lang',x:-112,y:804,z:97,diff:7,name:'Huyền Giác Lang Vương',model:'lingLang',kind:'beast',isBoss:true},
    {id:'linh-ho',x:-510,y:-975,z:38,diff:6,name:'Hồ yêu Lạc Nhật',model:'lingHoLy',kind:'beast'},
    {id:'linh-canh',x:25,y:430,z:100,diff:8,name:'Hoang Vực Cổ Thú',model:'lingHo',kind:'beast',isBoss:true}
 ];
 function slain(m){
    if(m.spotId==='linh-lang'&&data.step===4&&!data.slain){
      data.slain=true;complete()
    }
 }
 function compass(g){
   const [x,y,h]=hero.p,s=target(),dx=s.x-x,dy=s.y-y,d=hypot(dx,dy),a=Math.atan2(dx,dy);
   const dif=Math.atan2(sin(a+hero.yaw),cos(a+hero.yaw)),dz=Math.round(s.z-h);
   const put=(k,v)=>{const el=$(k);if(el.textContent!==v)el.textContent=v};
   put('#sailName',s.name);put('#navDist',meters(d));put('#heightReadout',Math.round(h)+' m');
   put('#turnHint',d<85&&abs(dz)>4?(dz>0?'↑':'↓')+abs(dz)+' m':d<6?'Đã đến':abs(dif)<.15?'Thẳng':abs(dif)>2.9?'Quay lại':dif>0?'Phải':'Trái');
   $('#sailArrow').style.transform='rotate('+dif+'rad)';$('#returnSail').hidden=true;
   put('#sailText','Linh Giới · F4');$('#navFocus').title='Xoay về '+s.name+' (O)';
   g.setTransform(2,0,0,2,152,152);g.clearRect(-76,-76,152,152);
   g.save();
   function circle(x,y,r,fill,edge){
     g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.stroke()}
   }
   circle(0,0,70,'#0d2635ef','#e5c987');g.clip();
   const k=abs(x)<350&&abs(y)<375?.32:.144;
   g.save();g.scale(k,-k);g.translate(-x,-y);
   g.fillStyle='#264955';g.fillRect(-220,-151,440,360);
   g.strokeStyle='#8abbad';g.lineWidth=2/k;g.strokeRect(-220,-151,440,360);
   for(const [u,v,w,b] of SpiritLand.pads){g.fillStyle='#497474';g.fillRect(u-w/2,v-b/2,w,b)}
   g.fillStyle='#91b6a7';g.fillRect(-7,-284,14,493);
   for(const p of sites)circle(p.x,p.y,3/k,data.attuned.includes(p.id)?'#6cebd9':'#fff5d2');
   for(const p of nearby)circle(p.x,p.y,1/k,'#7affe1');
   for(const m of Gameplay.enemies)if(m.hp>0)circle(m.p[0],m.p[1],2.4/k,'#fb7950');
   g.restore();g.rotate(a);g.strokeStyle='#ebd28e';g.setLineDash([3,4]);g.beginPath();g.moveTo(0,-12);g.lineTo(0,-min(65,d*k));g.stroke();g.setLineDash([]);
   circle(0,-min(63,d*k),4,'#ffcc57','#fff8cd');g.rotate(-a-hero.yaw);
   g.fillStyle='#a6fff6';g.beginPath();g.moveTo(0,-10);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.fill();
   g.restore();g.fillStyle='#f2d593';g.textAlign='center';g.font='bold 11px serif';g.fillText('B',0,-54)
 }
 let selected=0;
 function close(){
   if(!dialog.open)return;
   dialog.close();playing=wasPlaying;last=0;state();redraw()
 }
 function pick(i){
   selected=i;
   const s=sites[i],m=chiefs[i],lit=data.attuned.includes(i);
   for(const el of dialog.querySelectorAll('[data-site]'))el.setAttribute('aria-pressed',String(+el.dataset.site===i));
   $('#spLocation').textContent=s.name;
   $('#spSummary').textContent=s.desc+' · '+(lit?'Đã mở truyền tống':'Đến gần trong 12 m để mở truyền tống');
   $('#spSage').textContent=m.name+' · '+ranks[m.rank]+'　/　'+m.role;
   $('#spDistance').textContent='Cách '+meters(distance(hero.p,s))+'  ·  Cao '+Math.round(s.z)+' m';
   $('#spWarp').disabled=!lit||data.shrine===i&&distance(hero.p,s)<12;
   const city=abs(s.x)<260&&abs(s.y)<320;
   const scale=city?.58:.131;
   const at=(x,y)=>[200+x*scale,167-(y+(city?30:0))*scale];
   const [u,v]=at(...hero.p),[a,b]=at(s.x,s.y);
   let chart='<svg viewBox="0 0 400 334" aria-label="Địa hình Linh Giới" role="img">';
   chart+='<g fill="none" stroke="#87d9c035" stroke-width="1">';
   for(let j=0;j<8;j++)chart+='<ellipse cx="200" cy="167" rx="'+(53+j*21)+'" ry="'+(54+j*20)+'"/>';
   chart+='<path d="M200 0V334 M0 167H400" stroke-dasharray="3 7"/></g>';
   if(city)chart+='<path d="M72 63H328V271H72Z M172 83H228V135H172Z M184 288H216V328H184Z" stroke="#beae77" fill="#173e42" fill-rule="evenodd"/><path d="M200 310V54 M104 157H296 M72 190H328 M72 237H328" stroke="#87c2aa" fill="none" opacity=".65" stroke-width="3"/>';
   else{
     for(let j=0;j<31;j++){
       const x=15+(j*137)%385,y=20+(j*55)%302;
       chart+='<path transform="translate('+x+' '+y+')" d="M-15 8L-4 -9 1 1 6 -6 16 8M-9 8L-4 -4 -1 3" fill="#22525b" stroke="#50817f" opacity=".65"/>'
     }
     chart+='<path d="M88 236Q120 182 201 177L185 62M130 295L88 236M201 177L280 270M201 177L311 149M201 177L98 134" stroke="#91c8b8" stroke-dasharray="3 4" fill="none"/>'
   }
   chart+='<path d="M'+u+' '+v+'L'+a+' '+b+'" stroke="#e9c679" stroke-dasharray="4 4"/>';
   for(const p of sites){
      const [x,y]=at(p.x,p.y);
      if((!city&&p.id!==1&&abs(p.x)<260&&abs(p.y)<320)||x<0||x>400||y<0||y>334)continue;
      const dx=p.id===13?68:p.id===6?-63:p.id===2?-45:0;
      chart+='<g data-site="'+p.id+'" transform="translate('+x+' '+y+')"><circle r="6" fill="'+(p.id===i?'#ffdd81':data.attuned.includes(p.id)?'#73ebd0':'#668c93')+'" stroke="#fcf1ce"/><text x="'+dx+'" y="'+(p.id===0?-14:p.id===2?-12:p.id===13?-5:21)+'">'+p.name+'</text></g>'
   }
   $('#spChart').innerHTML=chart+'<circle cx="'+a+'" cy="'+b+'" r="11" fill="none" stroke="#ffdb85"/><path d="M0 -8L5 6 0 3 -5 6Z" transform="translate('+u+' '+v+') rotate('+(-hero.yaw*180/PI)+')" fill="#fff"/><text x="200" y="16">BẮC</text></svg>'
 }
 function book(){
   if(dialog.open){close();return}
   if(!hero||!ready||busy||film||document.querySelector('dialog[open]')||Heaven.trial)return;
   if(!bookPanel.hidden)toggleLedger(false);
   stopMovement();hidePanel();wasPlaying=playing;playing=false;last=0;$('#hint').hidden=true;
   const top='<div class="spTop"><div><small>NHÂN YÊU LƯỠNG TỘC</small><h2>Linh Giới</h2></div><button data-sp="close" aria-label="Đóng">×</button></div>';
   const bottom='<footer><span>'+(dao.saveOK?'Lưu trên thiết bị':'Chỉ lưu trong phiên này')+'</span><span>F4　·　Bản đồ Linh Giới</span></footer>';
   if(!active){
     const ok=unlocked();
     dialog.innerHTML=top+'<div class="spHero"><div><small>PHI LINH ĐÀI</small><h3>Thiên Uyên Thành</h3></div></div><div class="spIntro"><h3>'+(ok?'Giới môn đã mở':'Đạt Hóa Thần viên mãn để phi thăng')+'</h3><p>'+ (ok?'Bước vào thế giới của hai tộc. Bản lưu và tu vi được giữ lại.':'Khi tu vi Hóa Thần hậu kỳ đạt 1.200, bạn sẽ tự động phi thăng. Nhấn K để tu luyện hoặc vượt kiếp.')+'</p><div><b>'+ (dao.stage===5&&ok?'Hóa Thần viên mãn':stages[dao.stage])+'</b> · '+(cost[dao.stage]?Math.floor(dao.xp)+' / '+cost[dao.stage]:'Viên mãn')+'</div><button class="spGold" data-sp="'+(ok?'enter':'journey')+'">'+(ok?'Vào Linh Giới':'Mở Thiên thư')+'</button></div>'+bottom
   }else{
     const item=quest(),goal=item?.[0]??12;
     const copy=item?item[1]:'Thanh Hư · Nhập định nhanh hơn';
     dialog.innerHTML=top+'<div class="spBody"><div><button class="spQuest" data-site="'+goal+'"><small>'+(item?'THỬ THÁCH　'+(data.step+1)+' / 7':'ĐÃ LĨNH NGỘ')+'</small><b>'+copy+'</b></button><div id="spChart"></div></div><section><div class="spList">'+sites.map(s=>'<button data-site="'+s.id+'">'+(data.attuned.includes(s.id)?'◆':'◇')+'　'+s.name+'</button>').join('')+'</div><div class="spInfo"><small id="spDistance"></small><h3 id="spLocation"></h3><b id="spSage"></b><p id="spSummary"></p><div><button class="spGold" data-sp="guide">Dẫn đường</button><button id="spWarp" data-sp="warp">Truyền tống</button></div></div></section></div><div class="spBottom"><span>'+data.attuned.length+' / '+sites.length+' điểm　 ·　'+data.met.length+' / '+folk.length+' tu sĩ</span><button data-sp="leave">Về Nhân Giới</button></div>'+bottom;
     pick(dest)
   }
   dialog.showModal()
 }
 function install(){
   dialog=document.createElement('dialog');dialog.id='spBook';dialog.setAttribute('aria-label','Linh Giới');
   veil=document.createElement('div');veil.id='spVeil';veil.hidden=true;
   veil.innerHTML='<div><b>Phi thăng</b><br>Đang mở giới môn…</div>';
   document.body.append(dialog,veil);
   dialog.oncancel=e=>{e.preventDefault();close()};
   dialog.onclick=e=>{
      const el=e.target.closest('[data-sp],[data-site]');if(!el)return;
      if(el.dataset.site!=null){pick(+el.dataset.site);return}
      const job=el.dataset.sp;close();
      switch(job){
        case 'enter':enter();break;
        case 'leave':leave();break;
        case 'journey':Journal.show(2);break;
        case 'guide':dest=selected;face();notice('Theo la bàn · E bay lên, Q hạ thấp, L trò chuyện');break;
        case 'warp':if(active&&data.attuned.includes(selected)&&ok()){arrive(selected);dest=quest()?.[0]??selected;notice('Truyền tống · '+sites[selected].name)}break
      }
   };
   window.addEventListener('keydown',e=>{
     if(e.metaKey||e.ctrlKey||e.altKey)return;
     if(dialog.open||busy){
       e.stopImmediatePropagation();
       if(['Escape','F4','KeyM'].includes(e.code)){e.preventDefault();if(!e.repeat)close()}
       return
     }
     if(e.code==='F4'||active&&['KeyM','KeyV','KeyG','Digit9','Home','KeyI','KeyY','KeyN','F2'].includes(e.code)){
       e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)book()
     }
   },true);
   const link=new URLSearchParams(location.search);
   if(Fate.early()||['vung','mon','kiep','truyen'].some(k=>link.has(k)))return;
   if(unlocked()&&(data.inside||link.has('linhgioi')||!data.crossed))enter();
   else if(link.has('linhgioi'))book()
 }
 return {data,restore,install,enter,leave,needsEntry,unlocked,tick,action,region,compass,day,rate,draw,folk,nearby,face,book,slain,hunts,pin,
    followSite(i){if(active&&sites[i]){dest=i;face()}},get active(){return active},get busy(){return busy},get open(){return dialog?.open},get target(){return active?target():null}}
})();
