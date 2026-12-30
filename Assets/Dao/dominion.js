'use strict';
// A duel is a temporary instance. Only conquered gates, research and records
// survive a load. All three challenges use the normal player attack clock.
const Dominion=(()=>{
 const {cos,sin,hypot,min,max,ceil,floor,PI}=Math;
 const rivals=[
   ['Tạ Vân Trì','Kiếm giới',13,'Lôi chỉ · Rời vùng sét trước khi sét giáng',[.51,.78,1]],
   ['Mộc Dao','Diễm giới',10,'Liên hỏa · Tránh cả hai ấn lửa',[1,.49,.25]],
   ['Cổ Trường Khanh','Hư giới',9,'Hư không · Vào trong vòng ngọc để tránh ngoại lực',[.51,1,.74]]
 ].map(([name,realm,site,tip,color],i)=>({name,realm,site,tip,n:700+i,rank:9,chief:true,group:{color,i}}));
 const d={v:1,flags:0,wins:0,losses:0,seen:0,law:-1,reinforced:false};
 const open=()=>Fate.mode&&!Fate.early()&&dao.stage===cost.length-1&&Spirit.data.step===7;
 const count=()=>Number(!!(d.flags&1))+Number(!!(d.flags&2))+Number(!!(d.flags&4));
 const maxN=x=>Number.isInteger(x)?max(0,min(99999,x)):0;
 let match=null,note='',panelEl;
 const spot=i=>SpiritLand.sites[rivals[i].site];
 const home=i=>{const {x,y,z}=spot(i);return [x,y,z+.06]};
 const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 function restore(r){
   if(r?.v!==1||!Fate.mode)return;
   d.wins=maxN(r.wins);d.losses=maxN(r.losses);
   d.seen=maxN(r.seen)&7;d.flags=maxN(r.flags)&d.seen;
   d.reinforced=d.seen===7&&r.reinforced===true;
   if(Number.isInteger(r.law)&&Treasury.laws[r.law]&&Relics.data.depth[r.law])d.law=r.law;
 }
 function mod(id){
    if(!d.flags||!open())return 0;
    const law=Treasury.laws[d.law],r=Relics.data;
    if(id==='relic'&&d.reinforced&&r.soul&&r.soul===r.equip&&r.items[r.soul]?.feed===9)return .12;
    return law&&law[1]===id&&d.law!==r.law?min(3,r.depth[d.law],count())*law[2]*.5:0
 }
 const btn=(key,label)=>'<button data-domain="'+key+'">'+label+'</button>';
 const summary=()=>'<div class="fRow"><small>'+(!open()?'Chí Tôn · Hoàn tất bảy thử thách Linh Giới':count()+' / 3 giới môn · '+d.wins+' chiến thắng')+'</small>'+btn('open','Trấn giới')+'</div>';
 function panel(){
   let s='<div class="fRow"><small>'+d.wins+' thắng · '+d.losses+' bại</small>'+btn('back','Đạo lộ')+'</div>';
   if(!open())return s+'<p>Đạt Chí Tôn và hoàn tất bảy thử thách Linh Giới để tranh ba giới môn. Dấu ấn của mỗi giới giúp phối hợp thêm một pháp tắc phụ.</p>';
   if(note)s+='<p class="fMail" role="status">'+note+'</p>';
   if(match)return s+'<p>Đang giao đấu với '+rivals[match.i].name+'</p>'+btn('quit','Nhận thua');
   s+='<p>Phá hộ thể bằng J trong 4 m hoặc dùng kỹ năng 2–5 trong 9 m. Né đòn theo vòng báo trước. Khi mất nửa hộ thể, đối thủ dời chỗ và xuất chiêu nhanh hơn. Hết 45 giây hoặc rời sân quá 17 m sẽ thua.</p>';
   for(const [i,m] of rivals.entries()){
     s+='<h3>'+m.realm+' · '+(d.flags&1<<i?'Đang trấn giữ':'Tranh đoạt')+'</h3><p>Chí Tôn '+m.name+' · '+spot(i).name+'<small>'+m.tip+'</small></p>'+
       '<div class="baoNav">'+btn('go'+i,'Chỉ đường')+btn('duel'+i,d.flags&1<<i?'Thủ giới':'Khiêu chiến')+'</div>'
   }
   const r=Relics.data,law=i=>Treasury.laws[i]?.[0]||'Chưa định';
   s+='<h3>Hợp đạo · '+law(r.law)+' và '+law(d.law)+'</h3><p>Chọn một pháp tắc đã lĩnh ngộ làm phụ. Mỗi giới môn cho phép dùng thêm nửa tầng, tối đa bằng nửa số tầng đã học. Đổi chính đạo ở F8.</p>';
   s+='<div class="baoNav">'+Treasury.laws.map((t,i)=>i===r.law||!r.depth[i]?'':btn('law'+i,t[0]+' · '+r.depth[i])).join('')+'</div>';
   return s+'<p>Chiếm đủ ba giới và bồi dưỡng bản mệnh đến 9 bậc để luyện giới ấn. Khi còn trấn giữ, tăng 12% hiệu lực cho bản mệnh đã viên mãn.</p>'+(d.reinforced?'Đã luyện giới ấn':btn('seal','Luyện giới ấn'))
 }
 function say(s){hero.notice=s;hero.noticeTime=3.1}
 function finish(won){
   const b=match;if(!b)return;
   const key=1<<b.i,m=rivals[b.i],a=Dwelling.data;
   match=null;panelEl.hidden=true;
   if(won){
     const fresh=!(d.seen&key);
     d.wins=min(99999,d.wins+1);d.flags|=key;d.seen|=key;
     if(fresh){market.player.money+=40;Fate.data.merit+=10}
     if(a.sect){a.honor=min(9999,a.honor+6);a.defense=180}
     note='Giữ vững '+m.realm+(fresh?' · +40 linh thạch, +10 cống hiến':' · Thắng thủ giới');
     Ambience.mark('spark')
   }else{
     d.losses=min(99999,d.losses+1);d.flags&=~key;
     if(a.sect&&a.defense<=0)a.honor=max(0,a.honor-2);
     note='Thất thủ '+m.realm+' · Có thể tái đấu ngay'
   }
   say(note);savePath()
 }
 function handle(cmd){
   if(cmd==='back'||cmd==='open'){note='';return cmd}
   if(!open())return;
   if(match){if(cmd==='quit')finish(false);return}
   if(cmd==='seal'){
     if(d.flags!==7||Relics.data.items[Relics.data.soul]?.feed!==9){note='Cần giữ ba giới và bồi dưỡng bản mệnh đến bậc 9';return}
     d.reinforced=true;savePath();note='Giới ấn đã thành';return
   }
   const p=/^(go|duel|law)(\d+)$/.exec(cmd);if(!p)return;
   const i=+p[2],r=Relics.data;
   if(p[1]==='law'){
     if(!d.flags||!r.depth[i]||r.law===i){note='Giữ ít nhất một giới và chọn đạo khác chính đạo';return}
     d.law=i;savePath();note='Đã hợp đạo';return
   }
   if(!rivals[i])return;
   if(!Spirit.active){note='Qua giới môn bằng F4 trước';return}
   if(p[1]==='go')return {site:rivals[i].site};
   const center=home(i);
   if(gap(center,hero.p)>11){note='Đến trong 11 m quanh '+spot(i).name;return}
   if(Society.battle||Gameplay.inWave||hero.cast>=0||hero.inspect||hero.watch){note='Kết thúc hoạt động hiện tại trước';return}
   const total=7+2*i;
   match={h:hero,center,i,elapsed:0,at:2.55,number:0,aim:null,total,guard:total,life:4+(Dwelling.data.defense>0?1:0),cut:hero.attack,arts:new WeakSet(hero.arts||[]),p:center.slice(),flash:-1};
   if(!panelEl){
     panelEl=document.createElement('div');panelEl.id='realmWar';panelEl.setAttribute('role','status');$('#hud').append(panelEl)
   }
   panelEl.hidden=false;panelEl.textContent=rivals[i].tip;note='';Ambience.mark('storm');return 'start'
 }
 function tick(h,dt){
   const b=match;if(!b)return;
   b.elapsed+=dt;
   if(h!==b.h||!Spirit.active||gap(h.p,b.center)>17||b.elapsed>=45||film){finish(false);return}
   const k=b.i,m=rivals[k],rage=b.guard*2<=b.total;
   const a=b.elapsed*.66+k*1.71,r=rage?2.55:1.55;
   b.p=add(b.center,[r*cos(a),r*sin(a),.33+.13*sin(2*a)],1);
   const distance=gap(h.p,b.p);
   let hit=h.attack>=.22&&b.cut<.22&&distance<4?1:0;
   b.cut=h.attack;
   for(const art of h.arts||[]){
      if(!art.fired||b.arts.has(art)||art.i>3)continue;
      b.arts.add(art);if(distance<9)hit+=2
   }
   if(hit){
     b.guard-=hit;b.flash=b.elapsed;audioCue('clang',.22);
     if(b.guard<=0){finish(true);return}
   }
   const left=b.at-b.elapsed;
   if(left<=1.52&&!b.aim){
     b.aim=[k===2?b.p.slice():h.p.slice()];
     if(k===1)b.aim.push(add(h.p,[cos(a)*3.4,sin(a)*3.4,0],1));
     b.radius=k===2?3.25:k===0?2.72:2.28;
     audioCue('swirl',.27)
   }
   if(left<=0){
      const inside=b.aim.some(p=>gap(p,h.p)<b.radius);
      if(k===2?!inside:inside){b.life--;audioCue('burst',.34)}
      if(!b.life){finish(false);return}
      b.impact=b.aim;b.then=b.elapsed;b.aim=null;b.number++;b.at=b.elapsed+(rage?1.94:2.65)-k*.09
   }
   const label=m.name+'　Hộ thể '+b.guard+' / '+b.total+'　·　Khiên '+b.life+'　·　'+ceil(45-b.elapsed)+' s'+(b.aim?'　'+m.tip:'');
   if(panelEl.textContent!==label)panelEl.textContent=label
 }
 function draw(t,h,monk,rune,glow,beam,bolt){
   const b=match;if(!b||!Spirit.active)return;
   const m=rivals[b.i],p=b.p,c=m.group.color;
   const a=Math.atan2(p[0]-h.p[0],h.p[1]-p[1]);
   monk(m,p,1.28,a,0,b.aim?.91:.17);
   rune('fretLite',b.center,X,Y,9.6,t*.16,c,.54);
   rune('lotus',p,X,Y,b.guard*2>b.total?1.78:2.36,-t,c,.81);
   glow(add(p,Z,1.44),2,c,b.elapsed-b.flash<.25?.97:.23);
   if(b.aim)for(const q of b.aim){
     const danger=b.i===2?[.47,1,.72]:[1,.32,.16];
     const v=add(q,Z,.13);
     rune('sigil',v,X,Y,b.radius,t,danger,.74);
     rune('ring',v,X,Y,max(.04,b.radius*(b.at-b.elapsed)/1.52),-t,danger,.93);
     beam(add(p,Z,1.7),v,.065,danger,.82)
   }
   if(b.impact&&b.elapsed-b.then<.48)for(const q of b.impact){
     const u=(b.elapsed-b.then)/.48;
     bolt(add(q,Z,12),q,c,1-u);rune('ring',q,X,Y,.27+u*4.45,t,c,1-u)
   }
 }
 return {restore,summary,panel,data:d,mod,handle,tick,draw,get battle(){return match}}
})();
