'use strict';
// Save only the loadout, mastery and cooldown. Active effects belong to a
// particular hero and realm, and expire immediately when crossing worlds.
const Relics=(()=>{
 const {min,max,ceil,floor,abs,hypot,cos,sin,PI}=Math;
 const {catalog,families,gates,manuals,weapons,laws,suits}=Treasury;
 const index=new Map(catalog.map(x=>[x.id,x]));
 const d={v:1,items:{},equip:'',soul:'',cool:0,study:[],progress:{},law:0,depth:Array(12).fill(0),weapon:0,
    coat:0,trim:0,hair:0,locks:0,boots:0,belt:0,trousers:0,noPin:false,noSword:false,ribbon:false,crown:false,cape:false,pendant:true,saved:[]};
 const colors=new Float32Array(21);
 const rank=()=>Fate.early()?Fate.data.tier:23+dao.stage;
 const can=g=>rank()>=gates[g];
 const current=()=>index.get(d.equip);
 const currentWeapon=()=>weapons[d.weapon];
 const safe=(x,a,b)=>Number.isFinite(x)?min(b,max(a,floor(x))):a;
 const buttons=Attire.parts;
 const rgb=hex=>hex.match(/../g).map(x=>parseInt(x,16)/255);
 function dye(){
   colors.set(rgb(suits[d.coat][1]),0);colors.set(rgb(suits[d.trim][2]),3);
   colors.set(rgb(suits[d.trim][3]),6);colors.set(rgb(['171728','34202a','8390a5','adbbbb'][d.hair]),9);
   for(const [i,k] of ['belt','trousers','boots'].entries())colors.set(rgb(Attire.fabrics[d[k]]),12+3*i)
 }
 function dress(o){
   for(const k of buttons)d[k]=k in Attire.fields?safe(o[k],0,Attire.fields[k]):!!o[k];
   dye()
 }
 function restore(raw){
   if(!Fate.mode)return;
   dye();
   if(!raw||raw.v!==1)return;
   for(const x of catalog){
     const r=raw.items?.[x.id];if(!r||typeof r!=='object')continue;
     d.items[x.id]={wear:safe(r.wear,0,30),feed:safe(r.feed,0,9)}
   }
   if(index.has(raw.equip)&&d.items[raw.equip])d.equip=raw.equip;
   if(index.has(raw.soul)&&d.items[raw.soul])d.soul=raw.soul;
   for(const m of manuals)d.progress[m.id]=safe(raw.progress?.[m.id],0,300);
   d.study=manuals.map(m=>m.id).filter(id=>Array.isArray(raw.study)&&raw.study.includes(id)).slice(0,2);
   d.weapon=safe(raw.weapon,0,weapons.length-1);d.cool=safe(ceil(raw.cool),0,42);d.law=safe(raw.law,0,11);
   d.depth=d.depth.map((_,i)=>safe(raw.depth?.[i],0,5));
   if(Array.isArray(raw.saved))d.saved=raw.saved.slice(0,3).map(s=>s&&typeof s==='object'?Object.fromEntries(buttons.map(k=>[k,s[k]])):null);
   dress(raw)
 }
 let effects=[],echoes=[],auras={},target=null,button,last='',arrow=null;
 const buff=(k)=>auras[k]?.end>clock&&(!auras[k].anchor||dist(hero.p,auras[k].anchor)<auras[k].range)?auras[k].value:0;
 const dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
 const tell=s=>{hero.notice=s;hero.noticeTime=3.1};
 function mod(id){
   if(!Fate.mode)return 0;
   let n=0;
   if(d.study.includes(id)){
     const m=manuals.find(m=>m.id===id);
     n+=m.rate*(1+floor((d.progress[id]||0)/100))
   }
   if(laws[d.law][1]===id)n+=d.depth[d.law]*laws[d.law][2];
   if(!target||target===hero)n+=buff(id);
   n+=Workshop.etching(id)+Dominion.mod(id);
   return n
 }
 function addAura(id,dur,value,anchor,range=7){auras[id]={end:clock+dur,value,anchor,range}}
 function study(m){
   if(!can(m.gate)||m.root!==-1&&m.root!==Fate.data.root)return 'Chưa hợp cảnh giới hoặc linh căn';
   if(d.study.includes(m.id)){d.study=d.study.filter(k=>k!==m.id);return 'Đã thu công pháp'}
   if(d.study.length>=2)return 'Hãy thu một môn trước khi phối thêm';
   d.study.push(m.id);d.progress[m.id]??=0;return 'Đã vận '+m.name
 }
 function grow(n){
    if(!Fate.mode)return;
    for(const k of d.study)d.progress[k]=min(300,(d.progress[k]||0)+n)
 }
 function enlighten(){
   if(!Fate.mode)return;
   if(d.depth[d.law]<5)d.depth[d.law]++;
   grow(15)
 }
 function buy(item){
   if(d.items[item.id]){d.equip=item.id;return 'Đã đổi pháp bảo'}
   if(!can(item.level)||Fate.data.step<3)return 'Chưa đủ điều kiện rèn';
   const bag=market.player;
   if(bag.money<item.price)return 'Cần thêm '+(item.price-bag.money)+' linh thạch';
   bag.money-=item.price;d.items[item.id]={wear:30,feed:0};d.equip=item.id;
   return 'Đã rèn và trang bị '+item.name
 }
 function forge(item,code){
   const r=d.items[item.id];if(!r||!can(item.level))return 'Cần sở hữu pháp bảo';
   const bag=market.player;
   if(code==='bind'){
     if(!can(2))return 'Từ Trúc Cơ mới kết bản mệnh';
     d.soul=item.id;d.equip=item.id;return 'Đã kết bản mệnh · '+item.name
   }
   if(code==='mend'){
     if(r.wear>=30)return 'Pháp bảo còn nguyên vẹn';
     if(bag.money<6)return 'Cần 6 linh thạch';
     bag.money-=6;r.wear=30;return 'Đã phục hồi độ bền'
   }
   if(code==='feed'){
     if(d.soul!==item.id||r.feed>=9)return 'Chỉ bồi dưỡng pháp bảo bản mệnh chưa viên mãn';
     if(!bag.bag[0]||!Gameplay.spendMp(25))return 'Cần 1 huyền thiết và 25 linh lực';
     bag.bag[0]--;r.feed++;grow(3);
     return r.feed%3?'Đã hấp thụ huyền thiết':'Thăng phẩm · Linh văn mới đã mở'
   }
 }
 const tier=item=>floor((d.items[item.id]?.feed||0)/3);
 const resonant=item=>d.soul===item.id&&d.study.some(id=>['sword,spell,relic','armor,life','train,mind,regen','speed,spell'][item.f.school].split(',').includes(id));
 function occupants(p,n){
   const out=[];
   for(const e of Gameplay.enemies){
     if(e.hp<=0||e.sea!==offshore)continue;
     const q=[e.p[0],e.p[1]-(offshore?oceanSpan:0),e.p[2]],d=dist(p,q);
     if(d<=n)out.push({e,q,d})
   }
   return out.sort((a,b)=>a.d-b.d)
 }
 function pulse(o){
   const {item,origin:p,forward:f,aim,mag:s}=o;
   const {id,school,range}=item.f,foes=occupants(p,range),nearest=foes[0],q=aim.slice(),base=(22+rank()*2.25)*s;
   const hit=(one,k=1,props={})=>{
     if(!one||one.e.hp<=0)return;
     o.arcs.push(one.q);
     Gameplay.hitRelic(one.e,base*k,props)
   };
   const zone=(center,radius,k,opts)=>occupants(center,radius).forEach(en=>hit(en,k,opts));
   const hold=(k,time,v,a,r)=>addAura(k,time*s,v,a,r);
   const protect=(time,strength)=>Gameplay.grantShield(time*s,strength);
   const bind=()=>{if(Heaven.trial?.aim)Heaven.guard();else hold('block',6,1)};
   o.arcs=[];o.hitAt=clock;o.p=q;o.live=true;
   switch(id){
     case 'jian':hit(nearest,1.02,{crit:true});break;
     case 'fan':zone(q,6,.89,{pull:q});break;
     case 'knife':
       for(const u of [-.47,0,.47])for(const a of foes){
         const x=a.q[0]-p[0],y=a.q[1]-p[1];
         if(x*(f[0]*cos(u)-f[1]*sin(u))+y*(f[1]*cos(u)+f[0]*sin(u))>=a.d*.93-.54)hit(a,.53)
       }break;
     case 'spear':for(const a of foes){
       const x=a.q[0]-p[0],y=a.q[1]-p[1];
       if(abs(x*f[1]-y*f[0])<1.8&&x*f[0]+y*f[1]>0)hit(a,1.11,{knock:2})
     }break;
     case 'bow':hit(foes.at(-1),1.12,{slow:4});break;
     case 'stamp':zone(q,4.5,1.22,{stun:1.45});break;
     case 'fire':for(const a of occupants(q,5)){a.e.burn=4;hit(a,.79)}break;
     case 'ball':{
       let last=p;
       const chain=foes.slice();
       for(let i=0;i<4&&chain.length;i++){
         chain.sort((a,b)=>dist(a.q,last)-dist(b.q,last));const a=chain.shift();
         if(i&&dist(a.q,last)>8)break;
         hit(a,1-.12*i,{stun:.64});last=a.q
       }break
     }
     case 'heavy':zone(p,6,1.1,{knock:3.6,stun:.31});break;
     case 'halberd':hit(nearest,1.03,{pull:p,lifesteal:.35});break;
     case 'seal':zone(q,4,1.21,{knock:1.2});break;
     case 'jade':protect(3,.28);Gameplay.healHero(.13*s);break;
     case 'bell':protect(4,.39);zone(p,6,.47,{knock:4});break;
     case 'aegis':protect(5,.71);hold('speed',5,-.24);break;
     case 'tower':hold('haven',8,1,p,6);break;
     case 'armor':protect(6,.25);hold('sword',6,.35);break;
     case 'ward':bind();break;
     case 'mirror':hold('mirror',6,.72*s);protect(4,.18);break;
     case 'focus':hold('train',10,.67,p);break;
     case 'compass':{
       const here=hero.p;
       if(Spirit.active){Spirit.face();break}
       const v=Gameplay.veins.filter(x=>x.sea===offshore&&!Gameplay.data.veins[x.id]).map(x=>[x,dist([here[0],latitude(),here[2]],[x.x,x.y,x.z])]).sort((a,b)=>a[1]-b[1])[0];
       if(v){
         hero.yaw=Math.atan2(here[0]-v[0].x,v[0].y-latitude());
         tell(v[0].name+' · '+Math.round(v[1])+' m');
         hold('range',8,1.5)
       }else{tell('Khu vực đã khai thông · Linh mạch hồi đáp');Gameplay.healHero(.06*s,11)}
       break
     }
     case 'bag':hold('gold',10,ceil(5*s));break;
     case 'ring':echoes.push({at:clock+3,mp:ceil(38*s)});break;
     case 'pot':Gameplay.healHero(0,ceil(9*s));break;
     case 'plate':hold('spell',9,.48,p);break;
     case 'pet':hit(nearest,.65,{slow:3});if(nearest)o.pet=nearest.q;break;
     case 'urn':Gameplay.healHero(.19*s,ceil(12*s));Fate.data.calm=min(100,Fate.data.calm+ceil(5*s));break;
     case 'chain':for(const a of foes.slice(0,3))hit(a,.55,{pull:q,slow:3});break;
     case 'banner':zone(q,6,.42,{stun:2.3});break;
     case 'maze':zone(q,5.5,.58,{pull:q,stun:1.65,slow:4});break;
     case 'wind':zone(p,8,.63,{knock:5});hold('speed',6,.47);break;
     case 'stop':hit(nearest,.64,{stun:4});break;
   }
   if(d.soul===item.id&&tier(item)>=3&&!o.count){zone(p,8,.42,{stun:.75});Gameplay.healHero(.08)}
   o.count++;grow(1);
   if(id==='pet'&&nearest)echoes.push({at:clock+.35,q:nearest.q,power:base*.4})
 }
 function protectHit(e,dmg){
   if(!Fate.mode)return dmg;
   if(buff('block')){delete auras.block;return 0}
   if(buff('mirror'))Gameplay.hitRelic(e,dmg*buff('mirror'),{});
   return max(1,Math.round(dmg*(1-min(.6,mod('armor')))))
 }
 function enemyDown(){
   if(!Fate.mode)return;
   const bonus=buff('gold');if(bonus)market.player.money+=bonus;
   grow(2)
 }
 function use(){
   if(!Fate.mode||!hero||film||Fate.open||!playing||Spirit.busy||hero.inspect||hero.watch||document.querySelector('dialog[open]'))return false;
   ensureWorld(hero);
   const item=current();
   if(!item||!can(item.level)||Fate.data.step<3){tell('Chọn pháp bảo ở Tàng Bảo Các · F8');return false}
   const r=d.items[item.id],id=item.f.id;
   if(!r.wear){tell('Cần sửa pháp bảo · F8');return false}
   if(d.cool>.001){tell('Đang hồi · '+ceil(d.cool)+' giây');return false}
   if(id==='pot'&&market.player.bag[1]<2){tell('Cần 2 linh thảo để khai lò');return false}
   const blood=item.k===2?ceil(Gameplay.maxHp()*.08):0;
   if(Gameplay.hp<=blood){tell('Không đủ sinh lực hiến tế');return false}
   if(!Gameplay.spendMp(item.mp)){tell('Cần '+item.mp+' linh lực');return false}
   if(blood)Gameplay.offerBlood(blood);
   if(id==='pot'){market.player.bag[1]-=2;market.player.bag[2]++}
   const p=hero.p.slice(),f=[-sin(hero.yaw),cos(hero.yaw),0];
   const list=occupants(p,item.f.range),actor=id==='bow'?list.at(-1):list[0];
   const q=actor?.q||add(p,f,min(8,item.f.range));
   const mag=item.power*(1+item.level*.08+tier(item)*.115+mod('relic')+(resonant(item)?.16:0));
   const delay=id==='seal'?1.04:id==='stamp'?.72:.24;
   const count=[1,2,1,3][item.k];
   effects.push({item,origin:p,aim:q,forward:f,mag,start:clock,hitAt:-10,due:clock+delay,count:0,limit:count,arcs:[],p:q});
   if(!Discipline.trigger('cast'))r.wear--;d.cool=item.cd*(1-mod('recast'));
   Ambience.mark(item.k===2?'storm':'wake');audioCue('swirl',.32);tell(item.name+' · '+Treasury.modes[item.k][0]);savePath();return true
 }
 function bossHit(p,seen){
   let damage=0;
   for(const e of effects){
     if(!e.live||clock-e.hitAt>.46||seen.has(e)||![0,3].includes(e.item.f.school))continue;
     if(dist(p,e.origin)>e.item.f.range+1)continue;
     if([2,3].includes(e.item.f.i)&&((p[0]-e.origin[0])*e.forward[0]+(p[1]-e.origin[1])*e.forward[1]<0))continue;
     seen.add(e);damage+=e.item.k===2?2:1
   }
   return damage
 }
 let healthy=0,world=-1;
 function ensureWorld(h){
   const zone=Spirit.active?2:offshore?1:0;
   if(target!==h||zone!==world){
     target=h;world=zone;effects.length=echoes.length=0;auras={};arrow=null
   }
 }
 function tick(h,dt){
   if(!Fate.mode)return;
   ensureWorld(h);
   d.cool=max(0,d.cool-dt);
   if(h.meditating)grow(.8*dt);
   if(buff('haven')&&clock>=healthy){Gameplay.healHero(.036);healthy=clock+1}
   for(let i=echoes.length-1;i>=0;i--)if(clock>=echoes[i].at){const e=echoes[i];if(e.q)Gameplay.homingStrike(e.q,4,e.power,'Linh ảnh');else Gameplay.healHero(0,e.mp);echoes.splice(i,1)}
   for(let i=effects.length-1;i>=0;i--){
     const e=effects[i],station=e.item.k===3;
     if(e.count<e.limit&&clock>=e.due){
       if(station&&dist(e.origin,h.p)>6)e.count=e.limit;
       else{pulse(e);e.due=clock+(station?2:1.2)}
     }
     if(e.count===e.limit&&clock>max(e.start+.9,e.hitAt+1.26))effects.splice(i,1)
   }
   if(button){
     const item=current();button.hidden=!item||h.inspect||h.watch;
     const val=item?(d.cool>0?ceil(d.cool)+' s':d.items[item.id].wear?'Pháp bảo':'Sửa · F8'):'';
     if(val!==last){last=val;button.textContent=val}
   }
 }
 function install(){
   if(!Fate.mode)return;
   dye();
   button=document.createElement('button');button.id='baoUse';button.hidden=true;
   button.title='Pháp bảo · Phím bên trái số 1';button.setAttribute('aria-label','Kích hoạt pháp bảo');
   button.onclick=use;$('#hud').append(button);
   addEventListener('keydown',e=>{
     if(e.code==='Backquote'&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!Fate.open){e.preventDefault();e.stopImmediatePropagation();use()}
   },true)
 }
 function appearance(h,body,head,root,instance){
   if(!Fate.mode)return;
   if(d.locks===2)instance('yunBun',head,W,0,45);
   if(d.ribbon)instance('yunKnot',body,W,0,42);
   instance('yunBelt',body,W,0,40);
   if(d.cape)instance('daoCape',root,[1,1,1],0,41);
   if(d.crown)instance('daoCrown',head,[1,1,1],0,45)
 }
 function draw(h,t,instance,rune,glow,beam,bolt){
   if(!Fate.mode||!h)return;
   const item=current();
   if(item&&h.cast<0){
     const a=t*1.22;const p=add(h.p,[.74*cos(a),.74*sin(a),1.41+.12*cos(2*a)],1);
     const m=compose(at(p),RZ(-t*.7),sc(.32+tier(item)*.03));
     instance(item.model,m,Forging.shades[item.k],0,47);
     if(d.soul===item.id||tier(item))instance('crest'+item.k,m,Gold,0,47)
   }
   for(const c of Object.values(auras)){
     if(!c.anchor||c.end<t)continue;
     rune(c===auras.haven?'lotus':'gua',add(c.anchor,Z,.117),X,Y,c.range,t*.39,Gold,.6*min(1,c.end-t))
   }
   if(arrow&&t-arrow.t<.42){
     const u=(t-arrow.t)/.42,pt=add(arrow.p,arrow.f,u*23);
     instance('spirit',compose(direct(pt,arrow.f),sc(1.2)),Mint,.26,1);
     beam(pt,add(pt,arrow.f,-3),.09,Gold,1-u)
   }
   for(const e of effects){
     const x=e.item,s=t-e.start,c=Forging.shades[x.k],a=e.count===e.limit?max(0,1-(t-e.hitAt)/1.26):1;
     const p=add(e.origin,Z,.14),pt=add(e.aim,Z,.19),atHero=x.f.school===1||x.f.school===2;
     const pos=atHero?p:pt;
     const height=x.f.id==='stamp'?max(.4,7-9*s):1.73+.27*cos(4*t);
     const model=compose(at(add(pos,Z,height)),RZ(2*t),sc(.74+.39*a));
     instance(x.model,model,c,.16,47);instance('crest'+x.k,model,c,.07,47);
     rune(['sigil','lotus','gua','fretLite'][x.f.school],pos,X,Y,2+min(2,s*2.4),t*.7,c,.75*a);
     if(x.k===3)rune('ring',p,X,Y,6,-.53*t,Gold,.91*a);
     glow(add(pos,Z,height),1.28,c,.52*a);
     if(e.pet){
       const m=compose(at(e.pet),RZ(t*.66),sc(1.52));
       if(shapes.lingLang)instance('lingLang',m,c,71+.53*a,3);
       else rune('lotus',add(e.pet,Z,.12),X,Y,2.1,-t,c,a)
     }
     if(x.f.id==='fan')for(let j=0;j<6;j++){
       const w=j*PI/3+t,q=add(pos,[3*cos(w),3*sin(w),1.1+.5*sin(4*t+w)],1);
       instance('spirit',compose(at(q),RX(PI),sc(1.35)),Gold,.32,1)
     }
     if(t-e.hitAt<.74){
       let a0=add(p,Z,1.25);
       for(const q of e.arcs.slice(0,8)){
         const q0=add(q,Z,.97);
         if(x.f.id==='ball'){bolt(a0,q0,c,.85*a);a0=q0}
         else beam(a0,q0,.27,c,.83*a);
         glow(q0,1.78,c,.69*a)
       }
     }
   }
 }
 function shot(h){
    if(!Fate.mode||d.weapon!==5)return;
    arrow={p:add(h.p,Z,1.2),f:[-sin(h.cutYaw),cos(h.cutYaw),0],t:clock}
 }
 return {data:d,colors,mod,current,rank,can,currentWeapon,study,buy,forge,restore,grow,enlighten,dye,dress,tier,resonant,use,tick,draw,install,bossHit,appearance,shot,protectHit,enemyDown,
   get effects(){return effects}}
})();
