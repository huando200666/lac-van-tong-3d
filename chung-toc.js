'use strict';
// Hệ thống Chủng Tộc & Tộc Kỹ đặc thù (Nhân, Yêu, Ma, Linh, Cổ Thần)
// Tích hợp trực tiếp vào renderer WebGL 2, shader KiemTu và hệ thống chiến đấu trên bản đồ.
const Races=(()=>{
 const {sin,cos,abs,hypot,min,max,floor,PI}=Math;
 const tau=2*PI;
 const defs=[
  {
   id:'nhan',
   name:'Nhân Tộc',
   title:'Kiếm Tu Chính Thống',
   origin:'Thiên Nam · Lạc Vân Tông',
   hex:'#54f5d2',
   rgb:[.33,.96,.82],
   accent:[1,.85,.45],
   tintStrength:0,
   passiveName:'Đạo Tâm Thông Minh',
   passiveDesc:'Tu vi nhập định & du hành +15%, sát thương Pháp Thuật (2–5) +10%. Mỗi tầng thức tỉnh tăng thêm uy lực kiếm khí.',
   skillName:'Thiên Nhân Hợp Nhất',
   skillShort:'Thiên Nhân',
   skillCost:30,
   skillCd:16,
   skillLife:7,
   skillDesc:'Ngưng tụ 12 thanh linh kiếm hộ thân 7 giây: +30% sát thương kiếm & pháp thuật, giảm 40% sát thương nhận và tự phóng kiếm khí truy kích mục tiêu trong 18 m.',
   stats:{hpMul:1,mpMul:1,speedMul:1,meleeMul:1,spellMul:1.1,cdMul:1,meditateMul:1.15,armor:0,lifesteal:0,regenHp:0,regenMp:0,extraShield:0}
  },
  {
   id:'yeu',
   name:'Yêu Tộc',
   title:'Huyết Mạch Hoang Cổ',
   origin:'Mộ Lan Thảo Nguyên · Linh Thú Sơn Mạch',
   hex:'#ff6742',
   rgb:[1,.36,.2],
   accent:[1,.78,.28],
   tintStrength:.42,
   passiveName:'Yêu Đan Cuồng Bạo',
   passiveDesc:'Tốc độ di chuyển & bay +15%, sát thương cận chiến (J) +35%, hút 15% Sinh Lực theo sát thương gây ra.',
   skillName:'Yêu Hoàng Cuồng Hóa',
   skillShort:'Cuồng Hóa',
   skillCost:35,
   skillCd:18,
   skillLife:8,
   skillDesc:'Bùng phát yêu khí xung kích 14 m làm choáng kẻ địch 2 giây. Hóa Cuồng Hóa 8 giây: tốc độ +35%, mỗi nhát chém (J) phóng trảo ảnh huyết quang tầm 16 m gây sát thương kép.',
   stats:{hpMul:1.12,mpMul:.95,speedMul:1.15,meleeMul:1.35,spellMul:1.0,cdMul:1,meditateMul:1,armor:.08,lifesteal:.15,regenHp:0,regenMp:0,extraShield:0}
  },
  {
   id:'ma',
   name:'Ma Tộc',
   title:'Cửu U Minh Vực',
   origin:'Thượng Cổ Bí Cảnh · Vô Danh Cốc',
   hex:'#c06bff',
   rgb:[.72,.35,1],
   accent:[1,.29,.52],
   tintStrength:.46,
   passiveName:'Thôn Phệ Ma Nguyên',
   passiveDesc:'Đòn đánh và pháp thuật gây Ma Thực đốt máu địch trong 4 giây; hạ gục kẻ địch hồi ngay 20 Linh Lực và +12% sát thương pháp thuật.',
   skillName:'Thiên Ma Giải Thể',
   skillShort:'Ma Vực',
   skillCost:40,
   skillCd:20,
   skillLife:6,
   skillDesc:'Mở Cửu U Ma Vực bán kính 11 m tại phía trước 6 giây: giáng 8 cột Ma Viêm, hút chậm kẻ địch vào tâm trận, gây sát thương liên tục và hút 25% Sinh Lực.',
   stats:{hpMul:1.05,mpMul:1.2,speedMul:1.05,meleeMul:1.1,spellMul:1.18,cdMul:.95,meditateMul:1.05,armor:.05,lifesteal:.08,regenHp:0,regenMp:0,extraShield:0}
  },
  {
   id:'linh',
   name:'Linh Tộc',
   title:'Thảo Mộc Tinh Linh',
   origin:'Thiên Vân Tiên Sơn · Đảo Đào Hoa',
   hex:'#63f59b',
   rgb:[.34,.96,.58],
   accent:[1,.92,.58],
   tintStrength:.36,
   passiveName:'Vạn Mộc Cộng Sinh',
   passiveDesc:'Tự hồi 2% Sinh Lực và 3 Linh Lực mỗi giây khi đứng trên mặt đất; pháp thuật Hồi Xuân, Kim Liên & Huyền Băng tăng 35% hiệu quả.',
   skillName:'Vạn Hoa Quy Nguyên',
   skillShort:'Vạn Hoa',
   skillCost:30,
   skillCd:17,
   skillLife:7,
   skillDesc:'Lập tức hồi 45% Sinh Lực tối đa, làm mới hồi chiêu Dịch chuyển (Z), mở kết giới Hoa Linh 15 m trong 7 giây tung mưa hoa sát thương liên tục.',
   stats:{hpMul:1.08,mpMul:1.25,speedMul:1.06,meleeMul:.95,spellMul:1.22,cdMul:.92,meditateMul:1.2,armor:.08,lifesteal:0,regenHp:.02,regenMp:3,extraShield:0}
  },
  {
   id:'than',
   name:'Cổ Thần Tộc',
   title:'Thái Cổ Kim Thân',
   origin:'Hư Thiên Điện · Đại Tấn Hoàng Cung',
   hex:'#ffd15c',
   rgb:[1,.81,.32],
   accent:[1,.96,.78],
   tintStrength:.44,
   passiveName:'Bất Hoại Kim Thân',
   passiveDesc:'Sinh Lực tối đa +45%, giảm 25% sát thương gánh chịu, miễn nhiễm đẩy lùi và nhận thêm +1 tầng Hộ Thể khi độ kiếp hay khiêu chiến Linh Thú.',
   skillName:'Cổ Thần Giáng Thế',
   skillShort:'Cổ Thần Ấn',
   skillCost:45,
   skillCd:22,
   skillLife:5.5,
   skillDesc:'Giáng Thái Cổ Thần Ấn bán kính 13 m phía trước 12 m: nứt toác mặt đất, gây sát thương xuyên giáp cực đại (phá 2 tầng hộ thể Boss) và tạo Khiên Kim Thân 5 giây.',
   stats:{hpMul:1.45,mpMul:1.0,speedMul:.98,meleeMul:1.25,spellMul:1.12,cdMul:1,meditateMul:1.05,armor:.25,lifesteal:0,regenHp:1,regenMp:0,extraShield:1}
  }
 ];

 const storeKey=Fate.key('LacVanTong.Races.v1');
 const state={
  id:'nhan',
  levels:{nhan:1,yeu:1,ma:1,linh:1,than:1},
  essence:Fate.mode?0:3
 };

 function load(){
  try{
   const raw=JSON.parse(localStorage.getItem(storeKey));
   if(raw&&typeof raw==='object'){
    if(defs.some(d=>d.id===raw.id))state.id=raw.id;
    if(raw.levels&&typeof raw.levels==='object'){
     for(const d of defs){
      const lv=raw.levels[d.id];
      if(Number.isInteger(lv)&&lv>=1&&lv<=5)state.levels[d.id]=lv;
     }
    }
    if(Number.isFinite(raw.essence)&&raw.essence>=0)state.essence=Math.floor(raw.essence);
   }
  }catch{}
  const q=new URLSearchParams(location.search).get('toc');
  if(q){
   const found=defs.find(d=>d.id===q||d.id===q.replace('-toc',''));
   if(found)state.id=found.id;
  }
 }
 function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{}
 }
 load();

 let coolUntil=0,activeSkill=null,autoBladeTick=0,maVucTick=0,flowerTick=0,btnEl=null,dialEl=null,nameEl=null;

 const current=()=>defs.find(d=>d.id===state.id)||defs[0];
 const levelOf=(id=state.id)=>state.levels[id]||1;
 const scaleMult=(id=state.id)=>1+(levelOf(id)-1)*.18;

 function select(id){
  if(!defs.some(d=>d.id===id))return false;
  state.id=id;
  save();
  syncButton();
  if(typeof hero!=='undefined'&&hero){
   const r=current();
   hero.notice=r.name+' · '+r.title+' (Tầng '+levelOf()+')';
   hero.noticeTime=2.6;
  }
  if(typeof Gameplay!=='undefined'&&Gameplay.onRaceChange)Gameplay.onRaceChange();
  if(typeof redraw==='function')redraw();
  return true;
 }

 function awakenCost(id=state.id){
  const lv=levelOf(id);
  return lv>=5?null:{essence:lv*2+1,stones:lv*25+20};
 }

 function awaken(id=state.id){
  const lv=levelOf(id),need=awakenCost(id);
  if(!need)return {ok:false,msg:'Đã thức tỉnh tới tầng tối đa (5/5).'};
  if(state.essence<need.essence)return {ok:false,msg:'Thiếu Tộc Tinh ('+state.essence+'/'+need.essence+').'};
  if(typeof market!=='undefined'&&market.player.money<need.stones)return {ok:false,msg:'Thiếu Linh Thạch ('+market.player.money+'/'+need.stones+').'};
  state.essence-=need.essence;
  if(typeof market!=='undefined')market.player.money-=need.stones;
  state.levels[id]=lv+1;
  save();
  if(typeof savePath==='function')savePath();
  if(typeof hero!=='undefined'&&hero){
   hero.notice=current().name+' thức tỉnh tầng '+(lv+1)+'!';
   hero.noticeTime=3;
  }
  if(typeof audioCue==='function')audioCue('clang',.45);
  if(typeof Gameplay!=='undefined'&&Gameplay.onRaceChange)Gameplay.onRaceChange();
  return {ok:true,msg:'Thức tỉnh thành công lên tầng '+(lv+1)+'!'};
 }

 function addEssence(n){
  if(!n||n<0)return;
  state.essence+=Math.floor(n);
  save();
 }

 function isSkillActive(id=state.id){
  return !!(activeSkill&&activeSkill.id===id&&typeof clock!=='undefined'&&clock<activeSkill.end);
 }

 function reduceCooldown(sec){
  if(typeof clock==='undefined')return;
  coolUntil=max(clock,coolUntil-sec);
 }

 function install(){
  btnEl=document.getElementById('raceSkillBtn');
  if(btnEl){
   dialEl=btnEl.querySelector('em');
   nameEl=btnEl.querySelector('#raceSkillName');
   btnEl.onclick=()=>{
    if(typeof attempt==='function')attempt(cast);
    else cast();
   };
  }
  syncButton();
 }

 function syncButton(){
  const r=current();
  if(btnEl){
   btnEl.style.setProperty('--race',r.hex);
   btnEl.title=r.skillName+' ('+r.name+') · Phím 8 · Hồi '+r.skillCd+'s · '+r.skillCost+' Linh Lực';
   btnEl.setAttribute('aria-label',r.skillName+' (8)');
  }
  if(nameEl&&nameEl.textContent!==r.skillShort)nameEl.textContent=r.skillShort;
 }

 function refresh(){
  if(!btnEl||typeof clock==='undefined')return;
  const rem=max(0,coolUntil-clock);
  const act=!!(activeSkill&&clock<activeSkill.end);
  btnEl.classList.toggle('cool',rem>0);
  btnEl.classList.toggle('inUse',act);
  if(dialEl){
   const txt=rem>0?(rem>2?Math.ceil(rem):Math.max(.1,rem).toFixed(1))+'':'';
   if(dialEl.textContent!==txt)dialEl.textContent=txt;
   if(rem>0)dialEl.style.setProperty('--wait',(min(1,rem/current().skillCd)*360).toFixed(2)+'deg');
  }
 }

 function cast(){
  if(Fate.deny(2))return false;
  if(typeof hero==='undefined'||!hero||hero.cast>=0||typeof clock==='undefined')return false;
  const r=current();
  const rem=coolUntil-clock;
  if(rem>0){
   hero.notice=r.skillName+' · Còn '+rem.toFixed(1)+' giây';
   hero.noticeTime=.9;
   return false;
  }
  if(typeof Gameplay!=='undefined'&&Gameplay.spendMp&&!Gameplay.spendMp(r.skillCost)){
   hero.notice=r.skillName+' · Cần '+r.skillCost+' Linh Lực';
   hero.noticeTime=1.1;
   return false;
  }

  hero.meditating=false;
  hero.drop=false;
  hero.channel=clock+.85;
  hero.heading=hero.yaw;
  const y=hero.yaw,dir=[-sin(y),cos(y),0];
  const base=add(hero.p,Z,1.1);
  let target=add(base,dir,r.id==='ma'?12:r.id==='than'?8:0);
  if(r.id==='ma'||r.id==='than'){
   const ground=surface(target[0],target[1],target[2]+6);
   target[2]=ground!==null&&abs(ground-target[2])<10?ground+.15:base[2]-.9;
  }
  const shift=typeof offshore!=='undefined'&&offshore?oceanSpan:0;
  activeSkill={
   id:r.id,
   start:clock,
   end:clock+r.skillLife,
   origin:hero.p.slice(),
   target,
   yaw:y,
   shift,
   power:scaleMult(r.id),
   struck:new WeakSet(),
   fired:false
  };
  autoBladeTick=maVucTick=flowerTick=clock;
  coolUntil=clock+r.skillCd*(r.stats.cdMul||1);
  hero.notice=r.name+' · '+r.skillName;
  hero.noticeTime=2.2;
  if(typeof audioCue==='function')audioCue('burst',.44);

  // Instant effects on cast
  const dmgBase=(28+((typeof dao!=='undefined'?dao.stage:0)*9)+((typeof market!=='undefined'?market.player.tier:0)*8))*scaleMult(r.id);
  if(r.id==='yeu'){
   if(typeof Gameplay!=='undefined')Gameplay.areaHit(hero.p,14,dmgBase*1.15,{stun:2.0,label:'Yêu Hoàng Xung Kích',lifesteal:.2});
  }else if(r.id==='linh'){
   hero.cool=0;
   if(typeof Gameplay!=='undefined')Gameplay.healHero(.45,0,'Vạn Hoa Quy Nguyên');
  }else if(r.id==='than'){
   if(typeof Gameplay!=='undefined'){
    Gameplay.grantShield(5,0.65);
    Gameplay.areaHit(target,13,dmgBase*1.85,{pierce:true,bossHits:2,label:'Cổ Thần Ấn',knock:5});
   }
  }
  if(typeof Gameplay!=='undefined')Gameplay.damageOfficialBoss(activeSkill);
  refresh();
  return true;
 }

 function update(h,dt){
  if(!h||typeof clock==='undefined')return;
  const r=current();
  // Passive ground regen for Linh Toc & Than Toc
  if(!h.flying&&typeof Gameplay!=='undefined'&&Gameplay.regenPassive){
   Gameplay.regenPassive(r,dt);
  }
  if(activeSkill&&clock>=activeSkill.end){
   activeSkill=null;
  }
  if(!activeSkill)return;
  const s=activeSkill;
  const dmgTick=(14+((typeof dao!=='undefined'?dao.stage:0)*4.5))*s.power;
  if(s.id==='nhan'&&clock-autoBladeTick>=.75){
   autoBladeTick=clock;
   if(typeof Gameplay!=='undefined')Gameplay.homingStrike(h.p,18,dmgTick,'Kiếm Khí Hộ Thân');
  }else if(s.id==='ma'&&clock-maVucTick>=.75){
   maVucTick=clock;
   const center=[s.target[0],s.target[1]+s.shift-(typeof offshore!=='undefined'&&offshore?oceanSpan:0),s.target[2]];
   if(typeof Gameplay!=='undefined')Gameplay.areaHit(center,11,dmgTick*1.15,{pull:center,slow:1.2,lifesteal:.25,label:'Ma Viêm'});
  }else if(s.id==='linh'&&clock-flowerTick>=.9){
   flowerTick=clock;
   if(typeof Gameplay!=='undefined'){
    Gameplay.areaHit(h.p,15,dmgTick*.95,{label:'Mưa Hoa Linh',slow:.8});
    Gameplay.healHero(.035,0);
   }
  }
  refresh();
 }

 function tint(part,baseColor,baseAlpha){
  const r=current();
  if(r.id==='nhan'||!r.tintStrength)return [baseColor,baseAlpha];
  // Do not alter facial skin geometry alpha/tint too strongly, focus on robes/blade/wings
  const k=part==='head'?r.tintStrength*.22:part==='blade'||part==='feathers'?r.tintStrength*.85:r.tintStrength;
  const c=[
   baseColor[0]*(1-k)+r.rgb[0]*k,
   baseColor[1]*(1-k)+r.rgb[1]*k,
   baseColor[2]*(1-k)+r.rgb[2]*k
  ];
  const a=max(baseAlpha,part==='head'?.06:.22+(levelOf()-1)*.04);
  return [c,a];
 }

 function drawHeroFX(h,t,body,skull,root,rt,camUp,instance,glow,beam,rune,bolt){
  const r=current(),lv=levelOf(),skillOn=isSkillActive();
  const boost=skillOn?1.45:1;
  const shift=typeof offshore!=='undefined'&&offshore?oceanSpan:0;
  if(r.id==='yeu'){
   // Fox/Beast spirit horns & flowing tail aura
   for(const s of [-1,1]){
    const ear=compose(skull,at([s*.09,.02,1.81]),RZ(s*.25),RX(-.22),sc(.09,.09,.24*boost));
    instance('shard',ear,r.rgb,71+.75,3);
    glow(place(ear,0,0,.9),.14*boost,r.accent,.55,true);
    const tailTip=place(body,s*(.28+.06*sin(t*3+s)),-.52-.18*h.run,.75+.18*sin(t*2.4+s));
    const tailBase=place(body,0,-.15,.98);
    beam(tailBase,tailTip,.11*boost,r.rgb,.65);
    glow(tailTip,.28*boost,r.accent,.65,true);
    if(skillOn)instance('silkwind',compose(body,at([s*.2,-.38,.95]),RX(1.7),RZ(s*.6+sin(t*4)*.2),sc(.45,.28,1.35)),r.rgb,.48,2);
   }
   if(skillOn){
    rune('gua',add(h.p,Z,.08),X,Y,1.65,-t*1.8,r.rgb,.78);
    glow(place(body,0,0,1.15),1.5,r.rgb,.32);
   }
  }else if(r.id==='ma'){
   // Abyssal violet halo & orbiting dark shards
   const back=place(body,0,-.34,1.32);
   rune('sigil',back,body[0],body[2],(.72+.08*lv)*boost,-t*.9,r.rgb,.62);
   rune('ring',back,body[0],body[2],(.79+.08*lv)*boost,t*1.2,r.accent,.52);
   const n=min(6,2+lv+(skillOn?2:0));
   for(let j=0;j<n;j++){
    const a=t*1.7+j*tau/n;
    const p=place(body,.68*cos(a),-.22+.32*sin(a),1.15+.25*cos(a*2));
    instance('shard',compose(at(p),RZ(a),RX(.4),sc(.06,.06,.24*boost)),j%2?r.rgb:r.accent,71+.8,3);
    glow(p,.16*boost,r.rgb,.6,true);
   }
  }else if(r.id==='linh'){
   // Floating petals, emerald lotus crown & soft blossoms
   const crown=place(skull,0,-.02,1.92);
   rune('lotus',crown,X,Y,.28*boost,t*1.1,r.rgb,.65);
   const count=min(8,3+lv+(skillOn?3:0));
   for(let j=0;j<count;j++){
    const a=t*1.35+j*tau/count,rad=.58+.16*sin(t*2+j);
    const p=place(root,rad*cos(a),rad*sin(a),.55+((t*.38+j*.31)%1)*1.15);
    instance('windLeaf',compose(at(p),RZ(a+t),RX(t*2+j),sc(.13*boost)),j%2?r.rgb:r.accent,.88,3);
    glow(p,.11*boost,r.accent,.55,true);
   }
  }else if(r.id==='than'){
   // Ancient God Star Wheel behind back + golden armor aura
   const wheel=place(body,0,-.32,1.35);
   const rad=(.85+.1*lv)*boost;
   rune('fretLite',wheel,body[0],body[2],rad,t*.65,r.rgb,.84);
   rune('gua',wheel,body[0],body[2],rad*.72,-t*.85,r.accent,.72);
   const stars=min(6,1+lv);
   for(let j=0;j<stars;j++){
    const a=t*.65+j*tau/stars;
    const sp=add(add(wheel,body[0],rad*cos(a)),body[2],rad*sin(a));
    instance('tablet',compose(at(sp),RZ(h.heading),sc(.22*boost)),r.rgb,.85,2);
    glow(sp,.2*boost,r.accent,.7,true);
   }
   if(skillOn){
    rune('lotus',add(h.p,Z,.12),X,Y,1.9,t*.9,r.rgb,.85);
    glow(place(body,0,0,1.15),1.75,r.rgb,.38);
   }
  }else if(skillOn){
   // Nhan Toc active skill: 12 spirit swords orbiting hero
   const n=12;
   for(let j=0;j<n;j++){
    const a=t*2.4+j*tau/n;
    const p=add(h.p,[1.85*cos(a),1.85*sin(a),1.05+.22*sin(t*3+j)],1);
    const dir=[-sin(a),cos(a),.25*cos(t*2+j)];
    const m=compose(direct(p,dir),sc(.72));
    instance('spirit',m,j%2?r.rgb:r.accent,.24,1);
    glow(p,.24,r.rgb,.65,true);
   }
  }

  // Persistent ground/air VFX for active race skills (Ma Vuc, Linh Vuc, Than An)
  if(activeSkill&&clock<activeSkill.end){
   const s=activeSkill,u=clock-s.start,life=s.end-s.start;
   const fade=curve(0,.25,life-.6,life,u);
   const p=[s.target[0],s.target[1]+s.shift-shift,s.target[2]];
   if(s.id==='ma'){
    rune('sigil',p,X,Y,11*smooth(0,.4,u),t*.5,r.rgb,.85*fade);
    rune('gua',add(p,Z,.06),X,Y,9.2,-t*.7,r.accent,.8*fade);
    for(let j=0;j<8;j++){
     const a=j*tau/8+t*.35,q=add(p,[8.2*cos(a),8.2*sin(a),0],1);
     beam(q,add(q,Z,9.5+.9*sin(t*4+j)),.36,j%2?r.rgb:r.accent,.62*fade);
     glow(add(q,Z,1.2),.7,r.rgb,.55*fade,true);
    }
   }else if(s.id==='linh'){
    const c=add(h.p,Z,.08);
    rune('lotus',c,X,Y,15*smooth(0,.45,u),t*.35,r.rgb,.62*fade);
    rune('ring',c,X,Y,15*smooth(0,.45,u),-t*.5,r.accent,.55*fade);
    for(let j=0;j<16;j++){
     const a=j*2.4+t*.6,rad=3+(j%5)*2.5,z=(4.5-((t*1.6+j)%1)*4.5);
     const fp=add(c,[rad*cos(a),rad*sin(a),z],1);
     instance('windLeaf',compose(at(fp),RZ(a+t*2),RX(t+j),sc(.22)),j%2?r.rgb:r.accent,.9*fade,3);
    }
   }else if(s.id==='than'){
    const slam=smooth(0,.35,u);
    const rad=13*slam;
    rune('fret',p,X,Y,rad,t*.25,r.rgb,.95*fade);
    rune('gua',add(p,Z,.08),X,Y,rad*.78,-t*.45,r.accent,.92*fade);
    if(u<1.2){
     const dropZ=18*(1-slam);
     instance('tablet',compose(at(add(p,Z,dropZ+3)),RZ(s.yaw),sc(3.8,3.8,5.2)),r.rgb,.95*fade,2);
     beam(p,add(p,Z,22),.9,r.accent,.7*(1-u/1.2));
    }
    for(let j=0;j<10;j++){
     const a=j*tau/10;
     const sp=add(p,[rad*.9*cos(a),rad*.9*sin(a),0],1);
     beam(sp,add(sp,Z,3.5*fade),.18,r.rgb,.58*fade);
    }
   }
  }
 }

 return {
  defs,
  get state(){return state},
  current,
  levelOf,
  scaleMult,
  select,
  awakenCost,
  awaken,
  addEssence,
  isSkillActive,
  reduceCooldown,
  install,
  refresh,
  cast,
  update,
  tint,
  drawHeroFX,
  get activeSkill(){return activeSkill}
 };
})();
