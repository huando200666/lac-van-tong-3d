'use strict';
// A ca is 20 in-game seconds. Remote actors settle the results of their
// schedules in small batches. Only actors in the spatial index can fight.
const Society=(()=>{
 const {floor,max,min,abs,hypot,cos,sin}=Math;
 const enabled=Fate.mode,storage=Fate.key('LacVanTong.DaoHuu.1');
 const names=['Luyện Khí','Trúc Cơ','Kết Đan','Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể','Đại Thừa'];
 const span=[126,240,560,1200,2300,5600,12000,22000];
 const goals=['Tìm linh thảo cứu người','Lên chức hộ pháp','Tìm truyền thừa thất lạc','Lập thương đoàn','Bảo vệ đồng môn'];
 const arts=[
  ['Kiếm quyết','Bạch Lộ Kiếm','Kiếm tu',10,1.9],
  ['Hộ tâm kinh','Huyền Quy Thuẫn','Thủ trận',7,2.9],
  ['Trường sinh quyết','Ngọc Tịnh Bình','Y tu',13,2.5],
  ['Thần lôi ấn','Lôi quang kỳ','Pháp tu',15,2.7],
  ['Liệt hỏa tâm pháp','Chu Tước Phiến','Cận chiến',3.2,1.6]
 ];
 const hours=['Bình minh','Ban ngày','Chiều muộn','Canh khuya'];
 const chores=['Luyện kiếm','Hái linh thảo','Bán thuốc ở chợ','Bế quan','Tuần sơn','Săn yêu thú','Thăm bí cảnh','Dự đấu giá','Dưỡng thương','Ngự kiếm','Độ kiếp','Kết giao','So tài','Viện thủ','Hồi sơn'];
 const patterns=[[1,5,2,3],[0,4,5,3],[6,1,11,3],[2,7,1,3],[4,0,11,3]];
 const seal=['Kim','Mộc','Thủy','Hỏa','Thổ'],temper=['Hào hiệp','Thận trọng','Hiếu thắng','Trọng lợi','Ôn hòa'];
 const all=[],actors=new Map(),active=new Set(),state=new Map();
 const same=m=>Spirit.active===(m.site!==undefined)&&(Spirit.active||m.x>=816||offshore===(m.y>oceanSpan*.5));
 const sq=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
 const home=m=>[m.x,m.y-(offshore?oceanSpan:0),m.z];
 const spot=m=>active.has(m)?m.life.p:home(m);
 const now=()=>max(0,(Fate.data.age-16)*60+floor(Fate.data.time/20));
 const clamp=(n,l,h)=>min(h,max(l,Number.isFinite(n)?floor(n):0));
 const die=(seed,day)=>{let n=Math.imul(seed+day,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)%100};
 const announce=(text,sec=3.7)=>{hero.notice=text;hero.noticeTime=sec};
 const cap=m=>85+45*m.rank+18*m.rank*m.rank;
 let saved={},protectedSave=false,idx=0,dayIndex=-1,remaining=0,focus=null,scan=-1,battle=null,locationId=-1,lastSave=0,dirty=false;
 let note='',listMode=false;
 const mem=(r,t)=>{r.notes.push(t);if(r.notes.length>5)r.notes.shift();dirty=true};
 const bond=(r,n,trust=n)=>{r.bond=clamp(r.bond+n,-100,100);r.trust=clamp(r.trust+trust,-100,100);dirty=true};
 const legacy=()=>{try{
   const v=JSON.parse(localStorage.getItem(storage));
   if(!v)return;
   if(v.v!==1||!v.people||typeof v.people!=='object'){protectedSave=true;return}
   saved=v.people
 }catch{protectedSave=true}};
 function persist(){
   if(!enabled||!dirty||protectedSave||Fate.data.origin<0)return;
   // Keep records from the other world even when its assets haven't loaded.
   for(const [id,r] of state)saved[id]=r;
   try{localStorage.setItem(storage,JSON.stringify({v:1,people:saved}));dirty=false;lastSave=clock}
   catch{protectedSave=true}
 }
 function enroll(people){
   if(!enabled)return;
   for(const m of people){
     if(actors.has(m.id))continue;
     const seed=[...m.id].reduce((s,c)=>Math.imul(31,s)+c.charCodeAt(0)|0,7)>>>0;
     const rank=m.rank,day=now(),o=saved[m.id]||{};
     const r={at:day,age:18+die(seed,2)*floor(span[rank]/280+1),rank,xp:0,cash:8+seed%26,rep:rank*6,hp:100,
       herb:seed%3,dan:seed%2,bond:0,trust:0,gen:0,school:0,known:0,invited:0,request:0,deal:-1,spar:-1,partner:0,edge:0,notes:[]};
     const limits={age:[16,22010],at:[0,day],rank:[rank,7],xp:[0,4000],cash:[0,99999],rep:[0,999],hp:[0,100],herb:[0,24],dan:[0,6],
       bond:[-100,100],trust:[-100,100],gen:[0,9999],school:[0,2],known:[0,1],invited:[0,day+4],request:[0,day+5],deal:[-1,day],spar:[-1,day],partner:[0,1],edge:[-100,100]};
     for(const [k,[a,b]] of Object.entries(limits))if(Number.isFinite(o[k]))r[k]=clamp(o[k],a,b);
     r.treasure=o.treasure&&Treasury.catalog.some(x=>x.id===o.treasure)?o.treasure:'';
     if(Array.isArray(o.notes))r.notes=o.notes.filter(t=>typeof t==='string').slice(-5).map(s=>s.slice(0,90));
     const type=seed%5;
     m.life={r,seed,rank,goal:die(seed,9)%5,type,nature:die(seed,10)%5,job:0,original:m.name,role:m.role,
       p:null,angle:0,walking:false,air:false,task:'',next:0,cast:null,impact:null,weather:null,rest:0,slow:0,attack:0};
     remaining++;all.push(m);actors.set(m.id,m);state.set(m.id,r);apply(m)
   }
 }
 function apply(m){
   const a=m.life,r=a.r;
   m.rank=r.rank;
   a.job=r.hp<45?8:patterns[a.goal][r.at%4];
   if((a.job===4||a.job===6)&&m.rank>0&&!m.chief&&!m.leader)a.job=9;
   if(m.air)a.job=9;
   m.name=r.gen?a.original+' · đời '+(r.gen+1):a.original;
   if(!m.chief&&!m.leader)m.role=r.school===2?'Tán tu':m.rank>a.rank&&m.rank>=3?'Trưởng lão':r.school===1?'Đệ tử':a.role
 }
 function friend(m){
   const group=m.site===undefined?m.group.roster:Spirit.folk.slice(m.site*10,m.site*10+10);
   return group[(group.indexOf(m)+1)%group.length]
 }
 function trial(m,day,prepared=false,help=false){
   const a=m.life,r=a.r;
   if(m.rank===7||r.hp<50||r.xp<cap(m))return;
   if(!prepared&&Almanac.defer(m))return;
   const win=die(a.seed,day)<min(help?100:94,68+(help?48:0)+(r.dan?17:0)+floor(r.rep/18)-m.rank*5);
   if(r.dan)r.dan--;
   if(win){
     r.rank++;r.xp=0;r.rep=min(999,r.rep+12);mem(r,'Đột phá '+names[r.rank]);Almanac.ascended(m)
   }else{
     r.xp=floor(r.xp*.72);r.hp=max(6,r.hp-36);mem(r,'Thất bại trước thiên lôi')
   }
   if(active.has(m)){a.weather={t:clock,win};a.cast=null}
   return win
 }
 function finishTrial(m,rank,help){
   if(rank!==m.rank)return;
   const result=trial(m,now(),true,help);
   apply(m);dirty=true;persist();return result
 }
 function settle(m,day){
   const a=m.life,r=a.r,delta=day-r.at;
   if(delta<=0)return;
   const yrs=floor(day/60)-floor(r.at/60);
   // Years skipped by seclusion are calculated once, with a bounded yield.
   if(yrs>0){
     r.age+=yrs;r.xp+=min(240,yrs*(8+a.type));r.cash=min(99999,r.cash+yrs*2);
     if(r.age>=span[m.rank]){
       if(!m.chief&&!m.leader){
         Object.assign(r,{age:18,hp:100,treasure:'',gen:r.gen+1,rank:a.rank,xp:0,rep:0,known:0,school:0,bond:0,trust:0,partner:0,request:0,invited:0,edge:0,notes:[]});
         mem(r,'Thừa kế y bát của tiền nhân')
       }else{
         r.age=span[m.rank]-45;r.cash=floor(r.cash*.4);mem(r,'Dùng thọ đan giữ lời hẹn trấn môn')
       }
     }
   }
   if(a.boarded||Almanac.pending(m)){r.at=day;dirty=true;return}
   const rolls=die(a.seed,day);
   if(r.request&&day>r.request){r.request=0;bond(r,-3,-6);mem(r,'Lỡ hẹn giao thuốc')}
   if(r.invited&&day>r.invited)r.invited=0;
   if(r.hp<45){r.hp=min(100,r.hp+(r.herb?48:23));if(r.herb)r.herb--}
   else switch(a.job){
     case 0:r.xp+=6;break;
     case 1:r.herb=min(24,r.herb+1+rolls%2);break;
     case 2:if(r.herb){r.cash+=4+rolls%3;r.herb--}else if(r.cash>=(r.request||r.invited?13:5)){r.cash-=5;r.herb++}break;
     case 3:r.xp+=9+(r.treasure?2:0)+(a.nature===1?3:0)+Math.trunc(Almanac.fame(m)/2);r.hp=min(100,r.hp+10);break;
     case 5:case 6:if(rolls>=22){r.xp+=4;r.cash+=3;r.rep++}else r.hp-=25;break;
     case 7:if(!r.invited&&!r.request&&r.cash>=12&&rolls>=43&&r.dan<5){r.dan++;r.cash-=12}break;
     case 11:{
       const peer=friend(m),other=peer.life?.r;
       const inc=a.nature===2||a.nature===3?-6:5;
       r.edge=clamp(r.edge+inc,-100,100);
       if(other&&other.herb>1&&r.hp<80&&r.edge>0){other.herb--;r.hp+=15}
       if(abs(r.edge-inc)<18&&abs(r.edge)>=18)mem(r,(inc>0?'Kết giao với ':'Bất hòa với ')+peer.name);
       break
     }
     default:r.xp+=2
   }
   if((a.role==='Du tu'||a.role==='Tộc nhân')&&!r.school&&r.rep>=8&&r.cash>=15){
     r.school=1;mem(r,'Bái nhập '+m.group.name)
   }else if(r.school===1&&r.edge< -28&&rolls<27){r.school=2;mem(r,'Rời môn phái làm tán tu')}
   if(r.known&&r.trust>=5&&!r.invited&&!r.request&&r.deal<day-1&&r.cash>=13&&(day+a.seed)%4===0){
     r.invited=day+3;mem(r,'Nhờ tìm linh thảo');
     if(!hero.noticeTime)announce(m.name+' gửi thư · F7')
   }
   r.at=day;r.rep=min(999,r.rep);r.cash=min(99999,r.cash);r.xp=min(4000,r.xp);
   trial(m,day);apply(m);dirty=true
 }
 function meet(m){
   if(!enabled||!m.life)return;
   const r=m.life.r;
   if(!r.known){r.known=1;bond(r,3,5);mem(r,'Gặp nhau tại '+m.group.name)}
   focus=m;m.life.rest=clock+3;Chronicle.meet(m);persist()
 }
 function busy(m){return m.chief||m.leader||m.air||m.role==='Gia chủ'||m.role==='Động chủ'}
 function point(m){return active.has(m)?m.life.p:null}
 function reset(m){
   const a=m.life;
   a.p=a.view=null;a.air=a.walking=false;a.task='';a.cast=a.impact=a.weather=null;a.next=0;a.attack=0;active.delete(m)
 }
 function refresh(h){
   const scene=Spirit.active?2:offshore?1:0;
   if(locationId!==scene){for(const m of active)reset(m);battle=null;locationId=scene}
   for(const m of active)if(sq(home(m),h.p)>94)reset(m);
   for(const m of Orders.neighbors()){
     if(!m.life||m.life.boarded||m.air||active.has(m)||sq(home(m),h.p)>83)continue;
     const a=m.life;
     a.p=home(m);a.view=a.p.slice();a.rest=0;active.add(m)
   }
 }
 const to=(p,q)=>Math.atan2(p[0]-q[0],q[1]-p[1]);
 function move(m,q,v,dt,air){
   const a=m.life,p=a.p,dx=q[0]-p[0],dy=q[1]-p[1],len=hypot(dx,dy);
   const d=min(dt*v,.64,len)/max(.02,len);
   if(len>.13)a.angle=to(p,q);
   a.walking=false;
   for(const sign of [0,.92,-.92]){
     const x=p[0]+d*(dx*cos(sign)-dy*sin(sign)),y=p[1]+d*(dy*cos(sign)+dx*sin(sign));
     if(hypot(x-m.x,y-home(m)[1])>27)continue;
     const f=surface(x,y,p[2]+.6);
     if(f===null||!Number.isFinite(f))continue;
     const z=air?max(f+.04,min(p[2]+dt*4,q[2],max(p[2]-dt*4,f+3.4))):max(p[2]-dt*5,f+.03);
     if(!air&&!a.air&&p[2]-f>1.1||barrier(x,y,z+.08,z+1.77))continue;
     if(!air&&a.air&&p[2]-f>1.1&&z<=f+.03)continue;
     a.air=air||z-f>.24;a.walking=len>.14;p[0]=x;p[1]=y;p[2]=z;return
   }
 }
 function localEnemy(e){return [e.p[0],e.p[1]-(e.sea?oceanSpan:0),e.p[2]]}
 function foes(m){
   const p=m.life.p;
   let best=null,dist=22;
   for(const e of Gameplay.enemies){
     if(e.hp<=0||e.sea!==offshore)continue;
     const d=sq(p,localEnemy(e));
     if(d<dist){best=e;dist=d}
   }
   return best
 }
 function enemiesHit(aim,radius,dmg){
   if(!enabled)return;
   const q=[aim[0],aim[1]-(offshore?oceanSpan:0),aim[2]];
   for(const m of active){
     const a=m.life,r=a.r;
     if(sq(a.p,q)>radius||r.hp<=0)continue;
     r.hp=max(0,r.hp-max(2,floor(dmg*(a.type===1?.44:.92)/(1+m.rank*.18))));
     if(r.hp<20){a.cast=null;a.job=8}
     dirty=true
   }
 }
 function provoke(e,dist){
   if(!enabled||dist<4||e.isBoss||e.waveTag)return;
   const p=localEnemy(e);
   let best=null,d=min(10,dist);
   for(const m of active){
     const a=m.life;if(!a.target||a.target!==e.id||a.r.hp<=5)continue;
     const l=sq(a.p,p);
     if(l<d){best=m;d=l}
   }
   return best?.life.p
 }
 function strike(m,a){
   const hit=a.cast;a.cast=null;a.impact={...hit,t:clock};
   const e=hit.enemy;
   if(e.hp<=0||!Gameplay.enemies.includes(e)||sq(hit.q,localEnemy(e))>hit.width)return;
   const r=a.r,killed=Gameplay.npcHit(e,hit.power,a.type);
   if(killed){
     r.xp+=6;r.rep++;r.cash+=2;dirty=true;
     if(e.taggedUntil>clock&&r.known){
       bond(r,4);mem(r,'Hợp lực hạ '+e.name);
       if(Fate.data.step>=3)Fate.data.merit+=1
     }
   }
 }
 function think(m,h,elapsed){
   const a=m.life,p=a.p,r=a.r,b=home(m),t=clock;
   a.walking=false;a.task='';a.target=0;
   if(a.cast&&a.cast.until<=t)strike(m,a);
   if(a.weather&&t-a.weather.t<3.6){a.task=chores[10];return}
   if(battle?.m===m){a.task=chores[12];a.angle=to(p,h.p);return}
   const ev=Almanac.pending(m);
   if(ev){
     a.cast=null;a.task=ev.k===2?'Mắc kẹt':ev.k===6?'Hộ thể độ kiếp':'Phi thăng';
     if(ev.k===7){a.air=true;p[2]=b[2]+min(12,max(0,8-(ev.end-Almanac.data.time))*1.5)}
     else if(sq(p,b)>.28)move(m,b,2,elapsed,false);
     return
   }
   if(a.rest>t){a.angle=to(p,h.p);return}
   if(r.hp<46&&r.dan){r.dan--;r.hp=min(100,r.hp+46);a.ward=t+1.3;dirty=true}
   const e=foes(m);
   if(e){
     const q=localEnemy(e),d=sq(p,q),spec=arts[a.type];
     const danger=e.diff+(e.isBoss?1:0)-m.rank;
     const dangerRadius=e.aim&&sq(p,[e.aim[0],e.aim[1]-(offshore?oceanSpan:0),e.aim[2]])<e.aimR+.7;
     if(r.hp<24||danger>(a.nature===1?1:a.nature===2?3:2)||dangerRadius){
       a.cast=null;
       const s=to(q,p)+(dangerRadius?(a.seed%2?.72:-.72):0);
       a.task=dangerRadius?'Né chiêu':'Rút lui';
       if(!busy(m))move(m,[p[0]-sin(s)*6,p[1]+cos(s)*6,p[2]],dangerRadius?6:4,elapsed,false);
       return
     }
     a.target=e.id;a.angle=to(p,q);a.task=m.art;
     const assist=r.trust>=12&&r.bond>0&&sq(p,h.p)<13;
     if(a.type===2||a.type===1){
       if(t>=a.attack&&assist&&Gameplay.hp<.7*Gameplay.maxHp()){
         if(a.type===2)Gameplay.healHero(.11);else Gameplay.grantShield(3,.23);
         a.ward=t+1.2;a.attack=t+6;a.task=chores[13];return
       }
       if(t>=a.attack)for(const ally of active){
         if(ally===m||ally.life.r.hp>=42||sq(p,ally.life.p)>11||ally.group.name!==m.group.name)continue;
         ally.life.r.hp+=18;ally.life.ward=t+1.1;a.attack=t+5;a.task=chores[13];dirty=true;return
       }
     }
     if(!busy(m)&&!a.cast&&d>spec[3]+.8)move(m,q,3.8,elapsed,false);
     else if(!busy(m)&&d<spec[3]*.45&&!a.cast)move(m,[p[0]+p[0]-q[0],p[1]+p[1]-q[1],p[2]],2,elapsed,false);
     if(!a.cast&&t>=a.attack&&d<spec[3]+1.6){
       a.cast={q,enemy:e,t,until:t+.62+(a.type%2)*.17,width:a.type===3?3.1:1.8,power:8+3*m.rank+3*(a.type===4)+2*(a.nature===2)};
       a.attack=t+spec[4];m.last=t
     }
     return
   }
   const duty=Council.duty(m);
   if(duty){
     a.task=duty;
     const w=a.seed%11+t*.63,q=[b[0]+3.8*cos(w),b[1]+2.2*sin(w),b[2]];
     if(!busy(m))move(m,q,2.4,elapsed,false);
     return
   }
   if(busy(m))return;
   const w=a.seed%26+t*.32,reach=[3,5,3.8,0,7,9,6,4,0,8,0,2][a.job]||0;
   const follow=r.partner&&r.trust>=15&&sq(p,h.p)<18&&sq(b,h.p)<23&&r.hp>=45;
   const flight=!follow&&a.job===9;
   const q=follow?[h.p[0]-cos(h.yaw)*2,h.p[1]-sin(h.yaw)*2,h.p[2]]:
     [b[0]+reach*cos(w),b[1]+reach*.76*sin(w),b[2]+(flight?3.2+sin(w*2)*.75:0)];
   if(follow)a.task='Đồng hành';
   if(sq(p,q)>.21)move(m,q,follow?4.9:flight?4.1:1.86,elapsed,flight);
   else a.angle=to(p,h.p)
 }
 function tick(h,dt){
   if(!enabled||Fate.data.origin<0||!all.length||film||Spirit.busy)return;
   const day=now();
   // Each calendar boundary enqueues a single sweep. New arrivals append
   // to the tail. A time jump supersedes the old sweep because settle()
   // integrates every missed year from the actor's own last checkpoint.
   if(dayIndex!==day){dayIndex=day;idx=0;remaining=all.length}
   for(let i=0;i<14&&remaining>0;i++,remaining--)settle(all[idx++],day);
   if(clock>=scan||locationId!==(Spirit.active?2:offshore?1:0)){refresh(h);scan=clock+.26}
   const k=1-Math.exp(-dt*14);
   for(const m of active){
     const a=m.life;
     // Keep the visible walk continuous between the relatively infrequent decisions.
     for(let j=0;j<3;j++)a.view[j]+=(a.p[j]-a.view[j])*k;
     if(clock<a.next)continue;
     const d=sq(a.p,h.p),interval=d<31?.09:d<60?.3:.8;
     think(m,h,min(.45,max(.03,clock-(a.thought??clock-.06))));
     a.next=clock+interval;a.thought=clock
   }
   if(battle)duelStep(h);
   if(clock-lastSave>=12)persist()
 }
 // A friendly duel has its own guard counters. Strikes are sampled on
 // the sword's active frame and the other duellist commits to a marked point.
 function challenge(m,round){
   if(!enabled||!near(m)||battle||m.life.r.hp<=20||m.life.boarded||Almanac.pending(m)||hero.attack>=0||hero.cast>=0||Gameplay.inWave||Orders.trial||Heaven.trial)return false;
   meet(m);m.life.cast=null;
   battle={m,h:hero,round,guard:4+round*2,health:3,end:clock+35,at:clock+1.3,last:-1,mark:null,old:hero.p.slice(),delay:1.33-.12*round};
   announce('Long Khuyết · Dùng J trong 3,8 m · '+m.name);
   return true
 }
 function duelStep(h){
   const b=battle,m=b.m,p=point(m),r=m.life.r;
   if(!p||sq(p,h.p)>20||h!==b.h||Heaven.trial||Orders.trial||Gameplay.inWave||clock>b.end){
     battle=null;mem(r,'Tỉ thí dang dở');announce('Trận tỉ thí đã khép lại');persist();return
   }
   const a=h.attack;
   if(a>=.22&&b.last<.22&&sq(p,h.p)<3.8){
     b.guard--;m.life.ward=clock+.48;audioCue('clang',.27);
     announce('Phá thế '+m.name+' · Hộ thể còn '+max(0,b.guard),1)
   }
   b.last=a;
   if(clock>=b.at){
     if(!b.mark){
       b.mark=b.round===2?p.slice():h.p.slice();
       if(b.round===1)b.extra=b.old;
       b.at=clock+(b.delay||1.33);m.last=clock;
       announce((b.round===2?'Vào vòng ngọc · ':'Rời vùng đỏ · ')+m.art,1.24)
     }
     else{
       const hit=b.round===2?sq(h.p,b.mark)>2.36:sq(h.p,b.mark)<2.36||b.extra&&sq(h.p,b.extra)<2.36;
       if(hit&&h.blink<0){b.health--;announce('Trúng chiêu · Còn '+b.health+' tầng hộ thể',1)}
       if(b.round===1)b.old=h.p.slice();
       b.mark=null;b.at=clock+1.4
     }
   }
   if(!b.guard||!b.health){
     const won=!b.guard;
     battle=null;r.spar=now();r.xp+=won?5:9;
     bond(r,won?7:3,4);mem(r,won?'Thua bạn trong trận tỉ thí':'Thắng bạn trong trận tỉ thí');
     if(won&&m.village&&Fate.data.tier>=4&&!Fate.data.exam)Fate.data.peer=true;
     if(b.round!==undefined)Expedition.finish(m,b.round,won);
     if(won||b.round===undefined){
       Fate.data.merit+=won?3:1;Fate.data.body=min(100,Fate.data.body+3);learn(won?8:2)
     }
     savePath();persist();
     if(!won&&b.round!==undefined){announce('Mất hộ thể · Mở ngoại truyện F10 để đấu lại');return}
     announce((won?'Thắng '+m.name+' · Cống hiến +3':'Thua '+m.name+' · Cống hiến +1')+' · Thể chất +3')
   }
 }
 function draw(m,p,t,instance,rune,glow,beam,bolt){
   const a=m.life;if(!a||!a.p)return;
   Ambience.reveal(m,p,t,rune,glow,beam);
   const c=m.group.color,base=add(p,Z,.08),hand=add(p,Z,1.31);
   if(a.cast){
     const k=min(1,max(0,(t-a.cast.t)/(a.cast.until-a.cast.t)));
     const q=add(a.cast.q,Z,.16),d=add(q,hand,-1),u=mul(d,1/max(.04,hypot(...d)));
     rune('ring',q,X,Y,a.cast.width,-t,c,.56);
     const tip=add(hand,d,k*k);
     if(a.type===0||a.type===4)instance('spirit',compose(direct(tip,u),sc(1.52)),c,.31,1);
     glow(tip,1.15,c,.86);beam(add(tip,u,-1.6),tip,.14,c,.77)
   }
   if(a.impact&&t-a.impact.t<.36){
     const k=max(0,(t-a.impact.t)/.36),q=add(a.impact.q,Z,.67);
     if(a.type===3)bolt(add(q,Z,13),q,c,1-k);
     else beam(hand,q,.32,c,1-k);
     rune('gua',q,X,Y,.56+1.8*k,-t,c,1-k)
   }
   if(a.ward>t)rune('lotus',base,X,Y,1.51,t,c,min(1,(a.ward-t)*2));
   if(a.weather&&t-a.weather.t<3.6){
     const k=max(0,t-a.weather.t),s=a.weather.win?Gold:[1,.39,.28];
     const power=min(1,3.6-k);
     rune('gua',base,X,Y,2.3,-t,s,power);
     if(k<2.5){rune('ring',add(base,Z,7),X,Y,3.1,t,s,power);bolt(add(base,Z,7.1),hand,[.63,.57,1],.85)}
     else{rune('ring',base,X,Y,1+3*(k-2.5),t,s,power);beam(base,add(base,Z,5.8),.49,s,power)}
   }
   if(battle?.m===m&&battle.mark){
     const r=battle.round===2?[.21,1,.71]:[1,.21,.11];
     for(const center of [battle.mark,battle.extra]){
        if(!center)continue;
        const q=add(center,Z,.13);
        rune('sigil',q,X,Y,2.36,-t,r,1);
        rune('ring',q,X,Y,max(.06,2.36*(battle.at-t)/(battle.delay||1.33)),t,Gold,1)
     }
   }
 }
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const button=(code,title,desc='')=>'<button data-social="'+code+'"><b>'+title+'</b>'+(desc?'<small>'+desc+'</small>':'')+'</button>';
 const dayTitle=()=>hours[now()%4]+'　·　Năm '+(Fate.data.age-15);
 const numberLetters=()=>all.reduce((n,m)=>n+ +(m.life.r.invited>0||m.life.r.request>0),0);
 const near=m=>m&&same(m)&&sq(spot(m),hero.p)<7.2;
 function label(m){
   const a=m.life;
   return battle?.m===m?'Tỉ thí · '+battle.guard+' / '+battle.health:
      a?(a.task||chores[a.job])+(a.r.hp<100?' · '+a.r.hp+'%':''):''
 }
 function summary(){
   if(!enabled)return '';
   const n=numberLetters();
   return '<div class="fRow"><small>'+dayTitle()+(protectedSave?' · Lỗi lưu quan hệ':'')+'</small>'+button('list','Đạo hữu　F7'+(n?' · '+n+' thư':''))+'</div>'
 }
 function listing(){
   const local=all.filter(m=>!m.air&&same(m)&&sq(spot(m),hero.p)<45).sort((a,b)=>sq(spot(a),hero.p)-sq(spot(b),hero.p));
   const friends=all.filter(m=>m.life.r.known&&!local.includes(m)).sort((a,b)=>b.life.r.trust-a.life.r.trust);
   const letters=all.filter(m=>m.life.r.request||m.life.r.invited);
   const entry=m=>{
     const r=m.life.r;
     const n=r.request?'Đã hẹn giao thuốc':r.invited?'Thư cầu viện':label(m);
     const range=local.includes(m)?' · '+Math.round(sq(spot(m),hero.p))+' m':'';
     return button('pick-'+m.id,esc(m.name)+range,n+' · '+m.group.name+' · '+names[m.rank])
   };
   const section=(title,list)=>list.length?'<h3>'+title+'</h3><div class="fGrid">'+list.map(entry).join('')+'</div>':'';
   return '<div class="fRow"><strong>'+dayTitle()+'</strong>'+button('back','Đạo lộ')+'</div>'+
     section('Thư truyền âm',letters)+section('Người ở gần',local)+
     (!local.length?'<p>Chưa gặp ai quanh đây. Tìm người ở bến Thanh Khê, tông môn hoặc động phủ và đến gần trong 7 m.</p>':'')+
     section('Cố nhân',friends)+'<p class="fHint">Nhấn L khi gặp mặt để làm quen. Chọn tên để xem hồ sơ, tặng quà, nhận lời hẹn hoặc so kiếm.</p>'
 }
 function panel(){
   if(listMode||!focus)return listing();
   const m=focus,a=m.life,r=a.r,s=arts[a.type],close=near(m),peer=friend(m),date=now();
   const info=(k,v)=>'<span>'+k+'<b>'+esc(v)+'</b></span>';
   const relation=r.trust<0?'Bất hòa':r.trust>=30?'Tri kỷ':r.trust>=15?'Bằng hữu':r.known?'Sơ giao':'Chưa gặp';
   const mail=r.request?'Đã hứa mang thuốc · Còn '+(r.request-date+1)+' ca':r.invited?'“Ta cần một nhánh thảo dược trước chuyến đi. Đạo hữu giúp ta được chứ?” · Còn '+(r.invited-date+1)+' ca':'';
   let view='<div class="fRow"><div class="fHeading"><b>'+esc(m.name)+'</b><small>'+m.role+' · '+m.group.name+' · '+names[m.rank]+'</small></div>'+button('list','Danh sách')+'</div>'+
     '<div class="fStats">'+info('Tuổi / thọ',r.age+' / '+span[m.rank])+info('Giới tính',a.seed%2?'Nữ':'Nam')+info('Linh căn',seal[die(a.seed,5)%5])+info('Tính cách',temper[a.nature])+info('Tu vi',m.rank===7?'Viên mãn':Math.min(cap(m),r.xp)+' / '+cap(m))+info('Linh thạch',r.cash)+info('Thảo dược / đan',r.herb+' / '+r.dan)+info('Danh vọng',r.rep)+info('Thiện cảm',r.bond)+info('Tín nhiệm',r.trust)+info('Quan hệ',relation)+info('Sinh lực',r.hp+'%')+'</div>'+
     '<p><strong>'+label(m)+'</strong> · '+goals[a.goal]+'<br>'+s[2]+' · '+s[0]+' · '+s[1]+' · '+m.art+'<br>'+(r.edge<=-18?'Kình địch':r.edge>=18?'Thân hữu':'Đồng môn')+' · '+esc(peer.name)+'</p>'+
     (r.treasure?'<p>Bảo vật đấu giá · '+Treasury.catalog.find(x=>x.id===r.treasure).name+' · Tĩnh tu +2</p>':'')+
     (Travel.npc(m)?'<p>Đồng hành · '+Travel.npc(m).name+'</p>':'')+
     (mail?'<p class="fMail">'+mail+'</p>':'')+(note?'<p role="status" class="fMail">'+esc(note)+'</p>':'');
   let cmds='';
   if(r.invited)cmds+=button('accept','Nhận lời','Tặng 1 linh thảo tại chỗ hẹn');
   if(r.request)cmds+=button('cancel','Thất hứa','Mất tín nhiệm');
   if(close){
     if(!Fate.early()||Fate.data.step>=3){
       if(r.request)cmds+=button('fulfil','Giao thuốc','Nhận 8 linh thạch');
       else if(r.deal!==date)cmds+=button('gift',r.hp<46?'Cứu chữa':'Tặng linh thảo','Dùng 1 linh thảo');
       if(r.deal!==date)cmds+=button('buy','Mua linh thảo','5 linh thạch · Còn '+r.herb);
       if(r.spar!==date&&!r.request)cmds+=button('spar','Tỉ thí','Dùng J gần đối phương, né vùng đỏ');
       if(!busy(m)&&r.trust>=15)cmds+=button('escort',r.partner?'Chia tay':'Kết bạn đồng hành','Bảo vệ nhau quanh nơi cư trú');
       if(r.bond> -65)cmds+=button('insult','Khiêu khích','Mất thiện cảm và tín nhiệm')
     }else cmds+=button('greet','Chào hỏi','Xong việc ở bến để tặng quà và so kiếm')
   }else view+='<p>Hẹn gặp tại '+(m.village?'Thanh Khê':m.group.name)+' · '+Math.round(m.x)+', '+Math.round(m.y)+'. Đến gần trong 7 m để giao dịch.</p>';
   return view+'<div class="fGrid">'+cmds+'</div><h3>Ký ức</h3><small>'+r.notes.slice().reverse().map(esc).join('　·　')+'</small>'
 }
 function select(){
   const pool=all.filter(near).sort((a,b)=>sq(spot(a),hero.p)-sq(spot(b),hero.p));
   if(!near(focus))focus=pool[0]||null;
   if(focus)meet(focus);
   note='';listMode=!focus
 }
 function handle(code){
   note='';
   if(code==='list'){listMode=true;return}
   if(code==='back')return 'back';
   if(code.startsWith('pick-')){
     const picked=actors.get(code.slice(5));if(!picked)return;
     focus=picked;listMode=false;
     if(near(picked))meet(picked);
     return
   }
   const m=focus;if(!m)return;
   const r=m.life.r,day=now(),bag=market.player;
   if(code==='accept'&&r.invited&&day<=r.invited){
     r.request=day+4;r.invited=0;mem(r,'Bạn đã hẹn giao thuốc');note='Đã hẹn. Mỗi ca kéo dài 20 giây trong game.'
   }else if(code==='cancel'&&r.request){
     r.request=0;bond(r,-8,-17);r.partner=0;mem(r,'Bạn đã thất hứa');note='Tín nhiệm giảm 17'
   }else if(!near(m))return;
   else{
     meet(m);
     if(code==='greet')note='Đã kết giao';
     else if(Fate.data.step<3)return;
     else if(code==='gift'&&r.deal!==day||code==='fulfil'&&r.request>=day&&r.request>0){
       const order=code==='fulfil',rescue=r.hp<46;
       if(bag.bag[1]<1){note='Cần một nhánh linh thảo';return}
       if(order&&r.cash<8){note='Đạo hữu chưa gom đủ linh thạch';return}
       bag.bag[1]--;r.deal=day;
       if(rescue)r.hp=min(100,r.hp+52);else r.herb=min(24,r.herb+1);
       if(order){r.request=0;r.cash-=8;bag.money+=8;Fate.data.merit+=2}
       bond(r,rescue?20:order?14:11,rescue?18:order?15:10);
       note=rescue?'Bạn đã cứu mạng':order?'Đúng hẹn · Nhận 8 linh thạch':'Tặng một nhánh linh thảo';mem(r,note)
     }else if(code==='buy'&&r.deal!==day){
       if(!r.herb||bag.money<5){note='Cần 5 linh thạch và một nhánh còn bán';return}
       r.herb--;r.cash+=5;bag.money-=5;bag.bag[1]++;r.deal=day;bond(r,2);mem(r,'Bán thuốc cho bạn');note='Đã mua một nhánh linh thảo'
     }else if(code==='insult'){
       bond(r,-15,-16);r.partner=0;note='Đạo hữu không hài lòng';mem(r,'Bị bạn xúc phạm')
     }else if(code==='escort'&&!busy(m)&&r.trust>=15){
       r.partner=1-r.partner;note=r.partner?'Theo bạn trong 23 m quanh chỗ ở':'Hẹn ngày gặp lại';mem(r,note)
     }else if(code==='spar'&&r.spar!==day&&!battle&&!Heaven.bloom&&!Gameplay.inWave&&hero.cast<0&&hero.attack<0){
       battle={m,h:hero,guard:min(9,3+m.rank),health:3,end:clock+35,at:clock+1.9,last:-1,mark:null};
       announce('Tỉ thí · Dùng J trong 3,8 m và tránh vòng đỏ',3.8);
       return 'close'
     }else note='Chờ kết thúc chiêu thức rồi thử lại'
   }
   savePath();persist()
 }
 function install(){
   if(!enabled)return;
   legacy();enroll(Orders.folk);enroll(Spirit.folk);
   addEventListener('pagehide',persist);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()})
 }
 function recordLetter(m,s,n){
   if(!enabled||!m?.life)return;
   const r=m.life.r;bond(r,n,n);mem(r,s);persist()
 }
 return {challenge,embark(m){reset(m);m.life.boarded=true},finishTrial,install,enroll,point,meet,find:id=>actors.get(id),recordLetter,draw,tick,enemiesHit,provoke,label,summary,panel,handle,select,persist,
   get active(){return active},get battle(){return battle},get count(){return all.length},get work(){return remaining}}
})();
