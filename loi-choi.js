'use strict';
// Hệ thống Lối Chơi trên Bản Đồ: Sinh Lực / Linh Lực, Quái vật & Thủ Lĩnh trên toàn map,
// 10 Linh Mạch Cổ cần khai thông, Chiến đấu chủ động, Né đòn, Thử Thách Đợt Quái và Truy Nã.
const Gameplay=(()=>{
 const {sin,cos,abs,hypot,min,max,floor,ceil,PI}=Math;
 const tau=2*PI;

 // 10 Linh Mạch Cổ trải khắp Thiên Nam, Đại Thế Giới Miền Đông & Loạn Tinh Hải
 const veins=[
  {id:'van-dai',name:'Linh Mạch Vân Đài',zone:'Thiên Nam · Lạc Vân Tông',x:18,y:-74,z:5,sea:false,diff:1,bossName:'Hắc Sát Yêu Lang',kind:'beast',model:'lingLang',color:[1,.38,.25],rewardEssence:2,rewardMoney:25,rewardXp:45},
  {id:'thanh-khe',name:'Linh Mạch Thanh Khê',zone:'Thiên Nam · Thanh Khê Trấn',x:-26,y:-246,z:-50,sea:false,diff:1,bossName:'Huyết Ảnh Tà Tu',kind:'cult',color:[.84,.3,1],rewardEssence:2,rewardMoney:30,rewardXp:55},
  {id:'dong-linh',name:'Linh Mạch Đông Lĩnh',zone:'Miền Đông · Rừng Trúc',x:952,y:-136,z:-31,sea:false,diff:2,bossName:'Trúc Lâm Hổ Yêu',kind:'beast',model:'lingHo',color:[1,.52,.22],rewardEssence:3,rewardMoney:40,rewardXp:80},
  {id:'bien-canh',name:'Linh Mạch Biên Cảnh',zone:'Miền Đông · Biên Cảnh Thiên Nam',x:1792,y:1192,z:38,sea:false,diff:2,bossName:'Thiết Giáp Khôi Lỗi',kind:'golem',color:[.95,.72,.28],rewardEssence:3,rewardMoney:45,rewardXp:95},
  {id:'mo-lan',name:'Linh Mạch Mộ Lan',zone:'Miền Đông · Thảo Nguyên Mộ Lan',x:2320,y:3760,z:30,sea:false,diff:3,bossName:'Cuồng Phong Yêu Lang Vương',kind:'beast',model:'lingLang',color:[1,.45,.18],rewardEssence:4,rewardMoney:60,rewardXp:130},
  {id:'thien-mon',name:'Linh Mạch Thiên Môn',zone:'Miền Đông · Thiên Môn Quan',x:4896,y:3808,z:122,sea:false,diff:4,bossName:'Ma Tướng Trấn Ải',kind:'cult',color:[.75,.32,1],rewardEssence:4,rewardMoney:75,rewardXp:165},
  {id:'hoang-thanh',name:'Linh Mạch Đại Tấn',zone:'Miền Đông · Hoàng Thành Đại Tấn',x:7744,y:1290,z:26,sea:false,diff:4,bossName:'Huyền Thiết Ám Vệ',kind:'golem',color:[1,.8,.32],rewardEssence:5,rewardMoney:90,rewardXp:200},
  {id:'thien-van',name:'Linh Mạch Thiên Vân',zone:'Miền Đông · Thiên Vân Tiên Sơn',x:8592,y:4860,z:148,sea:false,diff:5,bossName:'Cửu Vĩ Yêu Hồ',kind:'beast',model:'lingHoLy',color:[1,.44,.62],rewardEssence:5,rewardMoney:110,rewardXp:240},
  {id:'bi-canh',name:'Linh Mạch Bí Cảnh',zone:'Miền Đông · Thượng Cổ Bí Cảnh',x:10120,y:6024,z:95,sea:false,diff:6,bossName:'Thái Cổ Ma Tôn Ảnh',kind:'cult',color:[.85,.28,1],rewardEssence:6,rewardMoney:140,rewardXp:320},
  {id:'hu-thien',name:'Linh Mạch Hư Thiên',zone:'Loạn Tinh Hải · Hư Thiên Điện',x:0,y:5546,z:280,sea:true,diff:6,bossName:'Hư Thiên Hải Vương',kind:'beast',model:'lingQuy',color:[.26,.94,.95],rewardEssence:6,rewardMoney:150,rewardXp:350}
 ];

 // Các bãi quái dã ngoại khắp 3 vùng
 const wildSpots=[
  {id:'w-son-mon',name:'Yêu Lang Sơn Môn',x:26,y:-142,z:4,sea:false,diff:1,kind:'beast',model:'lingLang',count:2},
  {id:'w-dam-suong',name:'Linh Hồ Đầm Sương',x:-78,y:-42,z:14,sea:false,diff:1,kind:'beast',model:'lingHoLy',count:2},
  {id:'w-vuc-da',name:'Tà Tu Vách Đá',x:82,y:-108,z:22,sea:false,diff:2,kind:'cult',count:2},
  {id:'w-cuu-kiem',name:'Kiếm Khôi Cửu Kiếm',x:470,y:-145,z:110,sea:false,diff:2,kind:'golem',count:2},
  {id:'w-dong-1',name:'Yêu Hổ Đông Lĩnh',x:1120,y:40,z:15,sea:false,diff:2,kind:'beast',model:'lingHo',count:3},
  {id:'w-mo-lan',name:'Bầy Sói Thảo Nguyên',x:2460,y:3620,z:32,sea:false,diff:3,kind:'beast',model:'lingLang',count:3},
  {id:'w-linh-thu',name:'Đàn Yêu Linh Thú Sơn',x:5184,y:6184,z:74,sea:false,diff:5,kind:'beast',model:'lingHo',count:3},
  {id:'w-vo-danh',name:'Ma Tu Vô Danh Cốc',x:10552,y:-784,z:24,sea:false,diff:4,kind:'cult',count:3},
  {id:'w-hai-dao-1',name:'Hải Yêu Đảo Tây',x:-504,y:5100-339,z:2,sea:true,diff:3,kind:'beast',model:'lingQuy',count:2},
  {id:'w-hai-dao-2',name:'Hải Tặc Đảo Đào Hoa',x:468,y:5100-291,z:2,sea:true,diff:3,kind:'cult',count:2}
 ];

 const bountyDefs=[
  {id:'b1',name:'Khởi Đầu Tu Đạo',desc:'Hạ 5 yêu ma hoặc tà tu trên bản đồ.',type:'kills',goal:5,essence:3,money:45,xp:90},
  {id:'b2',name:'Thanh Tẩy Linh Mạch',desc:'Khai thông 2 Linh Mạch Cổ bất kỳ.',type:'veins',goal:2,essence:4,money:80,xp:170},
  {id:'b3',name:'Uy Danh Tộc Kỹ',desc:'Hạ 6 kẻ địch khi đang dùng hoặc trúng Tộc Kỹ (phím 8).',type:'raceKills',goal:6,essence:4,money:100,xp:210},
  {id:'b4',name:'Thân Pháp Xuất Quỷ',desc:'Né thành công 4 đòn địch bằng Dịch chuyển (Z) hoặc tăng tốc.',type:'dodges',goal:4,essence:3,money:90,xp:180},
  {id:'b5',name:'Chinh Phục Tứ Phương',desc:'Khai thông tổng cộng 5 Linh Mạch Cổ khắp thế giới.',type:'veins',goal:5,essence:6,money:220,xp:520}
 ];

 const storeKey=Fate.key('LacVanTong.Gameplay.v1');
 const data={
  kills:0,
  bossKills:0,
  raceKills:0,
  dodges:0,
  score:0,
  veins:{},
  claimed:{},
  pills:{hp:4,mp:3},
  activeBounty:'b1',
  waveWins:0
 };

 function load(){
  try{
   const raw=JSON.parse(localStorage.getItem(storeKey));
   if(raw&&typeof raw==='object'){
    for(const k of ['kills','bossKills','raceKills','dodges','score','waveWins']){
     if(Number.isFinite(raw[k])&&raw[k]>=0)data[k]=Math.floor(raw[k]);
    }
    if(raw.veins&&typeof raw.veins==='object')data.veins=raw.veins;
    if(raw.claimed&&typeof raw.claimed==='object')data.claimed=raw.claimed;
    if(raw.pills&&typeof raw.pills==='object'){
     data.pills.hp=max(0,floor(raw.pills.hp??4));
     data.pills.mp=max(0,floor(raw.pills.mp??3));
    }
    if(typeof raw.activeBounty==='string')data.activeBounty=raw.activeBounty;
   }
  }catch{}
 }
 function save(){
  try{localStorage.setItem(storeKey,JSON.stringify(data))}catch{}
 }
 load();

 let hp=200,mp=100,shield=0,shieldUntil=0,dodgeBuffUntil=0,respawnAt=0;
 let enemies=[],cooldowns=new Map(),waveState=null,lastSlashPos=null,lastArrayPos=null;
 const struckArts=new WeakSet();
 let dialog=null,tabPage=0,tagNodes=[],targetHud=null,combatHud=null,raceBtn=null;
 let lastTargetId=null,lastCheck=0,uiDirty=true,enemyIdSeq=1;

 function veinCount(){return Object.keys(data.veins).length}
 function maxHp(){
  const r=Races.current(),stage=typeof dao!=='undefined'?dao.stage:0,tier=typeof market!=='undefined'?market.player.tier:0;
  return Math.round((180+stage*45+tier*35)*r.stats.hpMul*(1+Relics.mod("life"))*(1+(Races.levelOf()-1)*.08));
 }
 function maxMp(){
  const r=Races.current(),stage=typeof dao!=='undefined'?dao.stage:0;
  return Math.round((100+stage*15+veinCount()*5)*r.stats.mpMul*(1+Relics.mod("mind")));
 }
 function initResources(){hp=maxHp();mp=maxMp()}

 function onRaceChange(){
  hp=min(maxHp(),max(1,Math.round(hp)));
  mp=min(maxMp(),mp);
  uiDirty=true;
 }

 function spendMp(amount){
  if(mp<amount)return false;
  mp-=amount;uiDirty=true;return true;
 }

 function grantShield(dur,reduce=.5){
  shield=reduce;
  shieldUntil=clock+dur;
  uiDirty=true;
 }

 function healHero(pctHp,flatMp=0,label=''){
  const mhp=maxHp(),mmp=maxMp();
  const dh=pctHp>0?Math.round(mhp*pctHp):0;
  hp=min(mhp,hp+dh);
  mp=min(mmp,mp+flatMp);
  if(dh>0&&typeof hero!=='undefined'&&hero)floatText(hero.p,'+'+dh+' HP','heal');
  if(label&&typeof hero!=='undefined'&&hero){hero.notice=label;hero.noticeTime=1.8}
  uiDirty=true;
 }

 function usePill(kind){
  if(typeof hero==='undefined'||!hero||respawnAt>clock)return;
  if(kind==='hp'){
   if(data.pills.hp<=0){hero.notice='Hết Bổ Huyết Đan · Hạ quái để nhặt thêm';hero.noticeTime=1.8;return}
   if(hp>=maxHp()){hero.notice='Sinh Lực đã đầy';hero.noticeTime=1.2;return}
   data.pills.hp--;healHero(.5,0,'Dùng Bổ Huyết Đan · +50% Sinh Lực');
  }else{
   if(data.pills.mp<=0){hero.notice='Hết Hồi Linh Đan · Hạ quái để nhặt thêm';hero.noticeTime=1.8;return}
   if(mp>=maxMp()){hero.notice='Linh Lực đã đầy';hero.noticeTime=1.2;return}
   data.pills.mp--;mp=min(maxMp(),mp+60);floatText(hero.p,'+60 Linh Lực','heal');hero.notice='Dùng Hồi Linh Đan';hero.noticeTime=1.4;
  }
  Discipline.trigger('pill');
  if(typeof audioCue==='function')audioCue('swirl',.3);
  save();uiDirty=true;
 }

 function regenPassive(race,dt){
  if(hp<=0||respawnAt>clock)return;
  const mhp=maxHp(),mmp=maxMp();
  if(race.stats.regenHp){
   const amt=race.stats.regenHp<1?mhp*race.stats.regenHp:race.stats.regenHp;
   hp=min(mhp,hp+amt*dt);
  }
  if(race.stats.regenMp){
   mp=min(mmp,mp+race.stats.regenMp*dt);
  }
 }

 function floatText(worldPos,text,cls=''){
  if(typeof eye==='undefined'||typeof forward==='undefined')return;
  if(!worldPos||typeof innerWidth==='undefined')return;
  const p=[worldPos[0],worldPos[1],worldPos[2]+2.2];
  const v=add(p,eye,-1);
  const d=v[0]*forward[0]+v[1]*forward[1]+v[2]*forward[2];
  if(d<=.5)return;
  const aspect=canvas.width/(canvas.height||1);
  const fx=lens*1.77778/max(.62,aspect);
  const sx=(1+fx*(v[0]*right[0]+v[1]*right[1]+v[2]*right[2])/d)*innerWidth*.5;
  const sy=(1-fx*aspect*(v[0]*up[0]+v[1]*up[1]+v[2]*up[2])/d)*innerHeight*.5;
  if(sx<20||sx>innerWidth-20||sy<20||sy>innerHeight-20)return;
  const el=document.createElement('div');
  el.className='dmgPop'+(cls?' '+cls:'');
  el.textContent=text;
  el.style.left=sx.toFixed(1)+'px';
  el.style.top=sy.toFixed(1)+'px';
  document.body.appendChild(el);
  setTimeout(()=>el.remove(),820);
 }

 // Chuyển tọa độ tuyệt đối (có tính oceanSpan) sang tọa độ local hiện hành
 function toLocal(x,y,sea){
  const off=typeof offshore!=='undefined'&&offshore;
  if(sea!==off)return null;
  return [x,sea?y-oceanSpan:y];
 }

 function resolveGround(x,y,guessZ,sea){
  if(Spirit.active)return surface(x,y,guessZ+22)??SpiritLand.ground(x,y);
  if(sea&&typeof seaFloor==='function'){
   const ly=y-oceanSpan;
   const g=seaFloor(x,ly,-9,guessZ+18,false);
   return g!==null?g:guessZ;
  }
  if(x>=816&&typeof RangeLand!=='undefined'){
   if(typeof Provinces!=='undefined'&&Provinces.hit){
    const g=Provinces.hit(x,y,-100,guessZ+25,false);
    if(g!==null)return g;
   }
   return RangeLand.height(x,y);
  }
  if(typeof surface==='function'){
   const g=surface(x,y,guessZ+18);
   if(g!==null)return g;
  }
  return guessZ;
 }

 function makeEnemy(cfg){
  const diff=cfg.diff||1;
  const maxEhp=cfg.isBoss?(120+diff*85):(48+diff*32);
  const z=resolveGround(cfg.x,cfg.y,cfg.z,cfg.sea);
  return {
   id:enemyIdSeq++,
   name:cfg.name,
   isBoss:!!cfg.isBoss,
   veinId:cfg.veinId||null,
   spotId:cfg.spotId||null,
   waveTag:!!cfg.waveTag,
   kind:cfg.kind||'beast',
   model:cfg.model||(cfg.kind==='beast'?'lingLang':'sect'),
   color:cfg.color||(cfg.kind==='cult'?[.76,.28,1]:cfg.kind==='golem'?[.95,.75,.28]:[1,.42,.24]),
   sea:!!cfg.sea,
   diff,
   home:[cfg.x,cfg.y,z],
   p:[cfg.x,cfg.y,z],
   yaw:0,
   hp:maxEhp,
   maxHp:maxEhp,
   atk:9+diff*5+(cfg.isBoss?8:0),
   size:cfg.isBoss?1.65:1.1,
   hitFlash:0,
   stun:0,
   slow:0,
   burn:0,
   burnTick:0,
   aiNext:clock+1.5+Math.random()*1.5,
   aim:null,
   strikeAt:0,
   lastHitFx:-10
  };
 }

 function spawnForSpot(spot){
  const baseZ=spot.z;
  for(let i=0;i<(spot.count||2);i++){
   const a=i*tau/(spot.count||2)+.4,r=4.2;
   const x=spot.x+cos(a)*r,y=spot.y+sin(a)*r;
   enemies.push(makeEnemy({
    name:spot.name,spotId:spot.id,x,y,z:baseZ,sea:spot.sea,diff:spot.diff,
    kind:spot.kind,model:spot.model,isBoss:false
   }));
  }
 }

 function spawnForVein(v){
  const n=1+min(3,floor((v.diff+1)/2));
  for(let i=0;i<n;i++){
   const a=i*tau/n,r=6.5;
   enemies.push(makeEnemy({
    name:(v.kind==='beast'?'Yêu Thú':v.kind==='golem'?'Khôi Lỗi':'Tà Tu')+' Hộ Mạch',
    veinId:v.id,x:v.x+cos(a)*r,y:v.y+sin(a)*r,z:v.z,sea:v.sea,diff:v.diff,
    kind:v.kind,model:v.model,color:v.color,isBoss:false
   }));
  }
  enemies.push(makeEnemy({
   name:v.bossName,veinId:v.id,x:v.x,y:v.y,z:v.z,sea:v.sea,diff:v.diff,
   kind:v.kind,model:v.model,color:v.color,isBoss:true
  }));
 }

 function startWaveChallenge(){
  if(typeof hero==='undefined'||!hero)return;
  if(Fate.deny(2))return;
  if(waveState){hero.notice='Đang trong thử thách đợt quái!';hero.noticeTime=2;return}
  const hx=hero.p[0],hy=typeof latitude==='function'?latitude():hero.p[1];
  const sea=typeof offshore!=='undefined'&&offshore;
  const regionIdx=hx>=816&&typeof RangeLand!=='undefined'?RangeLand.region(hx,hy):0;
  const diff=sea?4:hx>=816?max(2,min(6,floor(regionIdx/2)+2)):2;
  waveState={wave:1,maxWaves:3,center:[hx,hy,hero.p[2]],sea,diff};
  spawnWave(1);
  hero.notice='Trấn Yêu Đài · Đợt 1/3 bắt đầu!';
  hero.noticeTime=3;
 }

 function spawnWave(num){
  if(!waveState)return;
  const {center,sea,diff}=waveState;
  const count=2+num;
  for(let i=0;i<count;i++){
   const a=i*tau/count,r=11;
   const x=center[0]+cos(a)*r,y=center[1]+sin(a)*r;
   const isBoss=num===waveState.maxWaves&&i===0;
   enemies.push(makeEnemy({
    name:isBoss?'Thủ Lĩnh Đợt Yêu':'Yêu Ma Đợt '+num,
    waveTag:true,x,y,z:center[2],sea,diff:diff+(num-1),
    kind:i%2?'cult':'beast',model:i%3?'lingHo':'lingLang',isBoss
   }));
  }
 }

 function changeRealm(){
   enemies=[];lastCheck=0;lastTargetId=null;uiDirty=true;lastSlashPos=lastArrayPos=null;
   if(targetHud)targetHud.hidden=true;
   for(const tag of tagNodes)tag.hidden=true
 }
 function maintainSpawns(){
  if(typeof hero==='undefined'||!hero)return;
  const hx=hero.p[0],hy=typeof latitude==='function'?latitude():hero.p[1],sea=typeof offshore!=='undefined'&&offshore;
  // Prune enemies very far away (>260m) if not in active wave
  enemies=enemies.filter(e=>{
   if(e.hp<=0)return false;
   if(e.waveTag)return true;
   if(e.sea!==sea)return false;
   return hypot(e.home[0]-hx,e.home[1]-hy)<240;
  });
  if(Spirit.active){
    for(const m of Spirit.hunts){
      if(m.id==='linh-lang'&&Spirit.data.step!==4)continue;
      if(hypot(m.x-hx,m.y-hy)<126&&!enemies.some(e=>e.spotId===m.id)&&(cooldowns.get('s_'+m.id)||0)<=clock){
        enemies.push(makeEnemy({...m,spotId:m.id,sea:false}))
      }
    }
    return
  }
  if(Fate.early()&&Fate.data.tier<2)return;
  for(const v of veins){
   if(data.veins[v.id]||v.sea!==sea)continue;
   if(hypot(v.x-hx,v.y-hy)<155&&!enemies.some(e=>e.veinId===v.id)){
    if((cooldowns.get('v_'+v.id)||0)<=clock)spawnForVein(v);
   }
  }
  for(const s of wildSpots){
   if(s.sea!==sea)continue;
   if(hypot(s.x-hx,s.y-hy)<155&&!enemies.some(e=>e.spotId===s.id)){
    if((cooldowns.get('s_'+s.id)||0)<=clock)spawnForSpot(s);
   }
  }
 }

 function damageEnemy(e,rawDmg,opts={}){
  if(!e||e.hp<=0)return;
  if(Fate.mode)e.taggedUntil=clock+14;
  const r=Races.current(),isCrit=opts.crit||Math.random()<.16;
  let dmg=Math.round(rawDmg*(isCrit?1.45:1)*(clock<dodgeBuffUntil?1.25:1));
  if(Races.isSkillActive('nhan'))dmg=Math.round(dmg*1.3);
  e.hp=max(0,e.hp-dmg);
  e.hitFlash=.28;
  if(opts.stun)e.stun=max(e.stun,opts.stun);
  if(opts.slow||Relics.mod("freeze"))e.slow=max(e.slow,opts.slow||0,Relics.mod("freeze"));
  if(r.id==='ma'){e.burn=4.0}
  if(opts.knock&&r.id!=='ma'){
   const dx=e.p[0]-hero.p[0],dy=e.p[1]-(typeof latitude==='function'?latitude():hero.p[1]);
   const d=hypot(dx,dy)||1;
   e.p[0]+=dx/d*opts.knock;e.p[1]+=dy/d*opts.knock;
   e.p[2]=resolveGround(e.p[0],e.p[1],e.p[2],e.sea);
  }
  if(opts.pull){
   const px=opts.pull[0]-e.p[0],py=opts.pull[1]-(e.sea?e.p[1]-oceanSpan:e.p[1]);
   e.p[0]+=px*.22;e.p[1]+=py*.22;
  }
  const ls=(r.stats.lifesteal||0)+(opts.lifesteal||0)+Relics.mod("drain");
  if(ls>0){
   const heal=Math.round(dmg*ls);
   if(heal>0)hp=min(maxHp(),hp+heal);
  }
  const lp=toLocal(e.p[0],e.p[1],e.sea);
  if(lp)floatText([lp[0],lp[1],e.p[2]],(isCrit?'⚡':'')+dmg,isCrit?'crit':'');
  lastTargetId=e.id;

  if(e.hp<=0){
   onEnemyKilled(e,opts);
  }
  uiDirty=true;
 }

 // Untagged NPC kills must never pay the player or clear quest gates.
 function npcHit(e,dmg,type){
   if(e.hp<=0||!Fate.mode)return false;
   const shared=e.taggedUntil>clock;
   const gated=e.isBoss||e.veinId||e.waveTag;
   e.hp=max(!shared&&gated?1:0,e.hp-dmg);
   if(type===3)e.slow=max(e.slow,.86);
   if(type===1)e.stun=max(e.stun,.24);
   e.hitFlash=.2;uiDirty=true;
   if(e.hp)return false;
   if(shared)onEnemyKilled(e);
   else if(e.spotId)cooldowns.set('s_'+e.spotId,clock+40);
   return true
 }
 function onEnemyKilled(e,opts={}){
  if(Spirit.active)Spirit.slain(e);
  data.kills++;Relics.enemyDown();
  if(e.isBoss)data.bossKills++;
  if(opts.fromRace||Races.isSkillActive())data.raceKills++;
  data.score+=e.isBoss?40:12;
  const r=Races.current();
  if(r.id==='ma'){mp=min(maxMp(),mp+20);floatText(hero.p,'+20 MP','heal')}
  const coins=e.isBoss?(18+e.diff*4):(4+e.diff*2);
  if(typeof market!=='undefined')market.player.money+=coins;
  if(typeof learn==='function')learn(e.isBoss?18:6);
  if(e.isBoss||Math.random()<.35){
   Races.addEssence(e.isBoss?2:1);
   if(Math.random()<.45)data.pills.hp++;
   if(Math.random()<.35)data.pills.mp++;
  }
  if(e.spotId){
   const remaining=enemies.some(o=>o.id!==e.id&&o.hp>0&&o.spotId===e.spotId);
   if(!remaining)cooldowns.set('s_'+e.spotId,clock+40);
  }
  if(e.veinId){
   const remaining=enemies.some(o=>o.id!==e.id&&o.hp>0&&o.veinId===e.veinId);
   if(!remaining){
    const v=veins.find(x=>x.id===e.veinId);
    if(v&&!data.veins[v.id]){
     data.veins[v.id]=Date.now();
     Races.addEssence(v.rewardEssence);
     if(typeof market!=='undefined')market.player.money+=v.rewardMoney;
     if(typeof learn==='function')learn(v.rewardXp);
     if(typeof audioCue==='function')audioCue('clang',.48);
     hero.notice='Đã khai thông '+v.name+'! +'+v.rewardEssence+' Tộc Tinh · +'+v.rewardMoney+' linh thạch';
     hero.noticeTime=4.2;
    }
   }
  }
  if(e.waveTag&&waveState){
   const left=enemies.some(o=>o.id!==e.id&&o.hp>0&&o.waveTag);
   if(!left){
    if(waveState.wave<waveState.maxWaves){
     waveState.wave++;
     spawnWave(waveState.wave);
     hero.notice='Trấn Yêu Đài · Đợt '+waveState.wave+'/'+waveState.maxWaves;
     hero.noticeTime=2.8;
    }else{
     data.waveWins++;
     const bonusE=3+waveState.diff;
     Races.addEssence(bonusE);
     if(typeof market!=='undefined')market.player.money+=85;
     if(typeof learn==='function')learn(140);
     data.pills.hp+=2;data.pills.mp+=1;
     hero.notice='Hoàn thành Trấn Yêu Đài! +'+bonusE+' Tộc Tinh · +85 linh thạch';
     hero.noticeTime=4.5;
     waveState=null;
    }
   }
  }
  save();
 }

 function areaHit(centerLocal,radius,dmg,opts={}){
  const sea=typeof offshore!=='undefined'&&offshore;
  const cx=centerLocal[0],cy=sea?centerLocal[1]+oceanSpan:centerLocal[1],cz=centerLocal[2];
  for(const e of enemies){
   if(e.hp<=0||e.sea!==sea)continue;
   if(hypot(e.p[0]-cx,e.p[1]-cy,e.p[2]-cz)<=radius){
    damageEnemy(e,dmg,{...opts,fromRace:true});
   }
  }
 }

 function homingStrike(centerLocal,radius,dmg,label){
  const sea=typeof offshore!=='undefined'&&offshore;
  const cx=centerLocal[0],cy=sea?centerLocal[1]+oceanSpan:centerLocal[1];
  const near=enemies.filter(e=>e.hp>0&&e.sea===sea&&hypot(e.p[0]-cx,e.p[1]-cy)<=radius)
   .sort((a,b)=>hypot(a.p[0]-cx,a.p[1]-cy)-hypot(b.p[0]-cx,b.p[1]-cy))[0];
  if(near)damageEnemy(near,dmg,{fromRace:true,label});
 }

 // Tích hợp Tộc Kỹ (phím 8) đánh vào Boss Tông Môn (Orders) & Boss Miền Đông (Frontier)
 function damageOfficialBoss(skill){
  if(!skill)return;
  if(typeof Orders!=='undefined'&&Orders.trial){
   const b=Orders.trial.b,p=[b.x,b.y-(typeof offshore!=='undefined'&&offshore?oceanSpan:0),b.z];
   const d=hypot(hero.p[0]-p[0],hero.p[1]-p[1],hero.p[2]-p[2]);
   if(d<22){
    const hits=skill.id==='than'?2:1;
    // Direct feedback; Orders.trial.hp is private so we guide player and buff shield
    hero.notice=Races.current().skillName+' tác động lên '+b.name+'!';
   }
  }
 }

 function handlePlayerAttacks(h){
  const r=Races.current(),stage=typeof dao!=='undefined'?dao.stage:0,tier=typeof market!=='undefined'?market.player.tier:0;
  const sea=typeof offshore!=='undefined'&&offshore;
  const hx=h.p[0],hy=sea?h.p[1]+oceanSpan:h.p[1],hz=h.p[2];
  const weapon=Fate.mode?Relics.data.weapon:0,loadout=Treasury.weapons[weapon];
  const baseMelee=loadout[2]*(1+Relics.mod("sword"))*(22+stage*6+tier*7)*r.stats.meleeMul*Races.scaleMult()*Fate.power();
  const baseSpell=(1+Relics.mod("spell"))*(32+stage*8+tier*6)*r.stats.spellMul*Races.scaleMult()*Fate.power();

  // 1. Cận chiến (J)
  if(h.attack>=.14&&h.attack<.55&&h.cutPos&&h.cutPos!==lastSlashPos){
   lastSlashPos=h.cutPos;
   const combo=typeof KiemTu!=='undefined'?KiemTu.rig(h).combo:0;
   const yeuRage=Races.isSkillActive('yeu');
   let cutTarget=null;
   const reach=(yeuRage?16:7.5)+loadout[3]+Relics.mod("range");
   const dmg=baseMelee*(combo===2?1.5:1)*(yeuRage?1.65:1);
   for(const e of enemies){
    if(e.hp<=0||e.sea!==sea)continue;
    const dx=e.p[0]-hx,dy=e.p[1]-hy,d=hypot(dx,dy,e.p[2]-hz);
    const projected=dy*cos(h.cutYaw)-dx*sin(h.cutYaw);
    const aim=weapon===2||weapon===5?projected>0&&Math.abs(dx*cos(h.cutYaw)+dy*sin(h.cutYaw))<(weapon===5?1.6:2.1):d<3||projected>-.3*d;
    if(d<=reach&&aim){
     cutTarget??=e;
     damageEnemy(e,dmg,{knock:weapon===1?3.6:weapon===3?0:combo===2?2.4:1.1,fromRace:yeuRage,
       pull:weapon===3?h.p:null,lifesteal:weapon===4?.21:0});
    }
   }
   if(cutTarget)Discipline.trigger('cut',cutTarget)
  }

  // 2. Pháp thuật (2-5)
  for(const a of h.arts||[]){
   if(a.i>=4||struckArts.has(a)||clock-a.start<.7||clock>a.end)continue;
   struckArts.add(a);let spellTarget=null;
   const tx=a.target[0],ty=a.target[1]+a.shift;
   const rad=[11,10,13,12][a.i];
   const mul=[1.05,1.2,1.35,1.0][a.i];
   const linhBoost=(r.id==='linh'&&(a.i===3||a.i===5))?1.35:1;
   for(const e of enemies){
    if(e.hp<=0||e.sea!==sea)continue;
    if(hypot(e.p[0]-tx,e.p[1]-ty)<=rad){
     spellTarget??=e;
     damageEnemy(e,baseSpell*mul*linhBoost,{
      stun:a.i===1?1.6:0,
      slow:a.i===3?3.0:0,
      knock:a.i===2?3.2:0
     });
    }
   }
   if(spellTarget)Discipline.trigger('spell',spellTarget,a.i)
  }

  // 3. Đại Canh Kiếm Trận (R)
  if(h.cast>=2.1&&h.from&&h.from!==lastArrayPos){
   lastArrayPos=h.from;
   for(const e of enemies){
    if(e.hp<=0||e.sea!==sea)continue;
    if(hypot(e.p[0]-hx,e.p[1]-hy)<=22){
     damageEnemy(e,baseSpell*2.4,{crit:true,stun:1.5,knock:4});
    }
   }
  }

  // 4. Kim Liên (6) hồi máu nhẹ liên tục
  if(typeof Arts!=='undefined'&&Arts.active(h,4)){
   const bonus=r.id==='linh'?1.35:1;
   hp=min(maxHp(),hp+maxHp()*.022*bonus*(1/30));
  }
 }

 function updateEnemies(h,dt){
  const sea=typeof offshore!=='undefined'&&offshore;
  const hx=h.p[0],hy=sea?h.p[1]+oceanSpan:h.p[1],hz=h.p[2];
  const r=Races.current();

  for(const e of enemies){
   if(e.hp<=0)continue;
   e.hitFlash=max(0,e.hitFlash-dt);
   e.stun=max(0,e.stun-dt);
   e.slow=max(0,e.slow-dt);
   if(e.burn>0){
    e.burn=max(0,e.burn-dt);
    e.burnTick+=dt;
    if(e.burnTick>=.9){
     e.burnTick=0;
     damageEnemy(e,8+Races.levelOf()*3,{fromRace:true});
     if(e.hp<=0)continue;
    }
   }
   if(e.sea!==sea)continue;

   const bait=Fate.mode?Society.provoke(e,hypot(hx-e.p[0],hy-e.p[1])):null;
   const tx=bait?bait[0]:hx,ty=bait?bait[1]+(e.sea?oceanSpan:0):hy,tz=bait?bait[2]:hz;
   const dx=tx-e.p[0],dy=ty-e.p[1],dist=hypot(dx,dy);
   if(e.stun>0){e.aim=null;continue}

   // Chạy lại gần hoặc tuần tra
   if(dist<32){
    e.yaw=Math.atan2(dx,-dy);
    if(dist>3.3&&!e.aim){
     const spd=(e.isBoss?4.4:3.6)*(e.slow>0?.5:1);
     const step=min(dist-2.8,spd*dt);
     e.p[0]+=dx/dist*step;
     e.p[1]+=dy/dist*step;
     e.p[2]=resolveGround(e.p[0],e.p[1],e.p[2],e.sea);
    }
    // AI ra chiêu có cảnh báo đỏ
    if(e.aim){
     if(clock>=e.strikeAt){
      Society.enemiesHit(e.aim,e.aimR,e.atk);
      const hitDist=hypot(hx-e.aim[0],hy-e.aim[1]);
      if(hitDist<e.aimR&&abs(hz-e.aim[2])<5&&h.cast<0){
       if(h.blink>=0||h.rush>.48){
        data.dodges++;
        dodgeBuffUntil=clock+4;
        mp=min(maxMp(),mp+15);
        floatText(h.p,'Né hoàn mỹ! +15 MP','heal');
        save();
       }else{
        let taken=e.atk*(1-(r.stats.armor||0))*Travel.protect(h)*Workshop.defend(h);
        if(Races.isSkillActive('nhan'))taken*=.6;
        if(clock<shieldUntil)taken*=(1-shield);
        if(typeof Arts!=='undefined'&&Arts.active(h,4))taken*=.55;
        taken=Relics.protectHit(e,max(2,Math.round(taken)));
        hp=max(0,hp-taken);
        if(taken>0)Discipline.trigger('hurt',e);
        floatText(h.p,'-'+taken,'crit');
        if(typeof KiemTu!=='undefined'&&r.id!=='than')KiemTu.impact(h);
        if(hp<=0)onHeroDefeat(h);
       }
      }
      e.aim=null;
      e.aiNext=clock+(e.isBoss?1.8:2.4);
     }
    }else if(dist<11&&clock>=e.aiNext){
     e.aim=[tx,ty,tz];
     e.aimR=e.isBoss?4.2:3.0;
     e.strikeAt=clock+(e.isBoss?1.15:1.35);
    }
   }else{
    e.aim=null;
    const dh=hypot(e.home[0]-e.p[0],e.home[1]-e.p[1]);
    if(dh>2){
     e.p[0]+=(e.home[0]-e.p[0])/dh*2.2*dt;
     e.p[1]+=(e.home[1]-e.p[1])/dh*2.2*dt;
     e.p[2]=resolveGround(e.p[0],e.p[1],e.p[2],e.sea);
    }
   }
  }
 }

 function onHeroDefeat(h){
  waveState=null;
  respawnAt=clock+1.5;
  hp=Math.round(maxHp()*.65);
  mp=Math.round(maxMp()*.65);
  h.notice='Trọng thương! Đã điều tức hồi phục Sinh Lực';
  h.noticeTime=3.5;
  floatText(h.p,'Hồi phục 65%','heal');
  uiDirty=true;
 }

 function tick(h,dt){
  if(!h||typeof clock==='undefined')return;
  if(clock>=lastCheck){
   lastCheck=clock+.55;
   maintainSpawns();
   uiDirty=true;
  }
  const mmp=maxMp(),mhp=maxHp();
  const baseRegen=(2.4+veinCount()*1.2+(h.meditating?6:0))*(1+Relics.mod("regen"));
  mp=min(mmp,mp+baseRegen*dt);
  if(!enemies.some(e=>e.hp>0&&e.sea===(typeof offshore!=='undefined'&&offshore)&&hypot(e.p[0]-h.p[0],e.p[1]-(typeof latitude==='function'?latitude():h.p[1]))<22)){
   hp=min(mhp,hp+(h.meditating?8:2.2)*dt);
  }
  handlePlayerAttacks(h);
  updateEnemies(h,dt);
  Races.update(h,dt);
  refreshHud();
 }

 function draw(t,h,eye,instance,glow,rune,beam,bolt){
  if(!h)return;
  const sea=typeof offshore!=='undefined'&&offshore;
  const hx=h.p[0],hy=sea?h.p[1]+oceanSpan:h.p[1];

  // Vẽ các Linh Mạch Cổ
  if(!Spirit.active)for(const v of veins){
   if(v.sea!==sea)continue;
   if(hypot(v.x-hx,v.y-hy)>140)continue;
   const ly=sea?v.y-oceanSpan:v.y;
   const vz=resolveGround(v.x,v.y,v.z,sea)+.18;
   const p=[v.x,ly,vz];
   const done=!!data.veins[v.id];
   const c=done?Mint:v.color;
   rune(done?'lotus':'gua',p,X,Y,6.2,t*(done?.25:-.45),c,.82);
   rune('ring',p,X,Y,6.8,-t*.3,done?Gold:c,.75);
   beam(p,add(p,Z,done?14:9),.35,c,done?.34:.48);
   glow(add(p,Z,2.2),1.8,c,.55,true);
  }

  // Vẽ quái vật & cảnh báo đỏ
  const hasBeasts=typeof shapes!=='undefined'&&shapes.lingLang;
  for(const e of enemies){
   if(e.hp<=0||e.sea!==sea)continue;
   const ly=sea?e.p[1]-oceanSpan:e.p[1];
   const p=[e.p[0],ly,e.p[2]];
   const d=hypot(eye[0]-p[0],eye[1]-p[1],eye[2]-p[2]);
   if(d>125)continue;
   const tint=e.hitFlash>0?[1,1,1]:e.color;
   const auraAlpha=e.hitFlash>0?.85:0;
   const s=e.size;
   const body=compose(at(p),RZ(e.yaw),sc(s));

   if(e.kind==='beast'&&hasBeasts){
    const id=e.model==='lingHo'?'lingHo':e.model==='lingHoLy'?'lingHoLy':e.model==='lingQuy'?'lingQuy':'lingLang';
    const root=compose(body,at([0,0,.85]));
    instance(id,root,tint,auraAlpha,36);
    if(shapes[id+'Face'])instance(id+'Face',compose(root,at([0,.72,.32])),tint,auraAlpha,36);
    if(shapes[id+'Head'])instance(id+'Head',compose(root,at([0,.72,-.1])),tint,auraAlpha,36);
    if(shapes[id+'Tail'])instance(id+'Tail',compose(root,at([0,-.7,.05]),RZ(.25*sin(t*4+e.id))),tint,auraAlpha,36);
   }else{
    const mode=10;
    const part=(id,M)=>instance(id,M,tint,auraAlpha,mode);
    for(const id of ['sectbody','sectgold','secthead'])part(id,body);
    for(const side of [-1,1]){
     const arm=compose(body,at([side*.2,0,1.43]),RY(-side*.32),RX(.25+.35*sin(t*3+e.id+side)));
     part('sectarm',arm);
     part('sectfoot',compose(body,at([.1*side,0,0])));
    }
    if(e.kind!=='golem')part('sectblade',compose(body,at([.35,.2,1.1]),RX(.9)));
   }
   rune('ring',add(p,Z,.12),X,Y,e.isBoss?2.4:1.35,t*(e.isBoss?-.8:.5),e.isBoss?Gold:e.color,.75);
   if(e.stun>0)rune('sigil',add(p,Z,2.3),X,Y,.8,t*3,[1,.9,.3],.9);
   if(e.burn>0)glow(add(p,Z,1.1),1.2,[.78,.28,1],.55,true);

   if(e.aim){
    const ay=sea?e.aim[1]-oceanSpan:e.aim[1];
    const ap=[e.aim[0],ay,e.aim[2]+.15];
    const prog=1-max(0,(e.strikeAt-t)/1.35);
    rune('ring',ap,X,Y,e.aimR,t,[1,.24,.12],.95);
    rune('gua',ap,X,Y,max(.2,e.aimR*prog),-t*1.4,[1,.55,.2],.9);
   }
  }
 }

 function updateTags(eye,fx,aspect){
  if(!tagNodes.length||typeof forward==='undefined')return;
  const sea=typeof offshore!=='undefined'&&offshore;
  const hide=typeof film!=='undefined'&&film||typeof hero==='undefined'||!hero||hero.inspect||hero.watch||hero.cast>=0;
  let used=0;
  if(!hide){
   const list=[];
   for(const e of enemies){
    if(e.hp<=0||e.sea!==sea)continue;
    const ly=sea?e.p[1]-oceanSpan:e.p[1];
    const d=hypot(e.p[0]-hero.p[0],ly-hero.p[1],e.p[2]-hero.p[2]);
    if(d>48)continue;
    list.push({d,e,p:[e.p[0],ly,e.p[2]+(e.isBoss?3.1:2.2)]});
   }
   list.sort((a,b)=>a.d-b.d);
   for(const item of list){
    if(used>=tagNodes.length)break;
    const v=add(item.p,eye,-1),dep=v[0]*forward[0]+v[1]*forward[1]+v[2]*forward[2];
    if(dep<=.8)continue;
    const sx=(1+fx*(v[0]*right[0]+v[1]*right[1]+v[2]*right[2])/dep)*innerWidth*.5;
    const sy=(1-fx*aspect*(v[0]*up[0]+v[1]*up[1]+v[2]*up[2])/dep)*innerHeight*.5;
    if(sx<50||sx>innerWidth-50||sy<40||sy>innerHeight*.8)continue;
    const el=tagNodes[used++];
    el.className='eTag'+(item.e.isBoss?' boss':'');
    el.style.transform='translate('+sx.toFixed(1)+'px,'+sy.toFixed(1)+'px) translate(-50%,-100%)';
    el.querySelector('b').textContent=(item.e.isBoss?'✦ ':'')+item.e.name;
    el.querySelector('i').style.transform='scaleX('+(item.e.hp/item.e.maxHp)+')';
    el.hidden=false;
   }
  }
  for(let i=used;i<tagNodes.length;i++)tagNodes[i].hidden=true;
 }

 function refreshHud(){
  if(!combatHud)return;
  const r=Races.current(),mhp=maxHp(),mmp=maxMp();
  combatHud.style.setProperty('--race',r.hex);
  const tag=$('#combatRaceName'),ess=$('#combatEssence');
  if(tag)tag.textContent=r.name+' · Tầng '+Races.levelOf();
  if(ess)ess.textContent='✦ '+Races.state.essence+' Tộc Tinh';
  $('#hpFill').style.transform='scaleX('+max(0,min(1,hp/mhp))+')';
  $('#mpFill').style.transform='scaleX('+max(0,min(1,mp/mmp))+')';
  $('#hpVal').textContent=Math.ceil(hp)+'/'+mhp;
  $('#mpVal').textContent=Math.floor(mp)+'/'+mmp;
  $('#pillHpBtn').textContent='Huyết Đan ('+data.pills.hp+')';
  $('#pillHpBtn').disabled=data.pills.hp<=0||hp>=mhp;
  $('#pillMpBtn').textContent='Linh Đan ('+data.pills.mp+')';
  $('#pillMpBtn').disabled=data.pills.mp<=0||mp>=mmp;

  if(targetHud){
   const tgt=enemies.find(e=>e.id===lastTargetId&&e.hp>0)||null;
   targetHud.hidden=!tgt;
   if(tgt){
    targetHud.querySelector('strong').textContent=(tgt.isBoss?'✦ ':'')+tgt.name;
    targetHud.querySelector('small').textContent=Math.ceil(tgt.hp)+' / '+tgt.maxHp;
    targetHud.querySelector('i').style.transform='scaleX('+(tgt.hp/tgt.maxHp)+')';
   }
  }
  Races.refresh();
 }

 function bountyProgress(b){
  if(b.type==='kills')return data.kills;
  if(b.type==='veins')return veinCount();
  if(b.type==='raceKills')return data.raceKills;
  if(b.type==='dodges')return data.dodges;
  return 0;
 }

 function claimBounty(id){
  const b=bountyDefs.find(x=>x.id===id);
  if(!b||data.claimed[id]||bountyProgress(b)<b.goal)return;
  data.claimed[id]=1;
  Races.addEssence(b.essence);
  if(typeof market!=='undefined')market.player.money+=b.money;
  if(typeof learn==='function')learn(b.xp);
  data.pills.hp++;data.pills.mp++;
  save();
  if(typeof audioCue==='function')audioCue('clang',.44);
  if(typeof hero!=='undefined'&&hero){
   hero.notice='Nhận thưởng '+b.name+' · +'+b.essence+' Tộc Tinh · +'+b.money+' linh thạch';
   hero.noticeTime=3.5;
  }
  renderDialog();
 }

 function travelToVein(v){
  if(Fate.early()&&Fate.deny(15)){closeDialog();return}
  if(Spirit.active||Spirit.busy){closeDialog();Spirit.book();return}
  closeDialog();
  if(v.sea){
   if(typeof steer==='function')steer(33);
   return;
  }
  if(v.x>=816){
   if(typeof Frontier!=='undefined'){
    Frontier.ready().then(()=>{
     if(Spirit.active||Spirit.busy)return;
     const z=resolveGround(v.x,v.y,v.z,false);
     if(typeof offshore!=='undefined')offshore=false;
     Object.assign(hero,{p:[v.x,v.y-12,z+.2],viewZ:z+.2,flying:false,air:0,wings:false,drop:false});
     if(typeof stopMovement==='function')stopMovement();
     Frontier.region();
     hero.notice='Truyền tống · '+v.name;hero.noticeTime=2.5;
     if(typeof redraw==='function')redraw();
    });
   }
   return;
  }
  if(typeof offshore!=='undefined')offshore=false;
  const z=resolveGround(v.x,v.y,v.z,false);
  Object.assign(hero,{p:[v.x,v.y-10,z+.15],viewZ:z+.15,flying:false,air:0,wings:false,drop:false});
  if(typeof stopMovement==='function')stopMovement();
  hero.notice='Truyền tống · '+v.name;hero.noticeTime=2.5;
  if(typeof redraw==='function')redraw();
 }

 function guideToVein(v){
  if(Spirit.active||Spirit.busy){closeDialog();Spirit.book();return}
  closeDialog();
  if(v.sea&&!(typeof offshore!=='undefined'&&offshore)){
   if(typeof steer==='function')steer(25);
   hero.notice='Vượt biển tới '+v.name+' · Bám theo la bàn';hero.noticeTime=3.5;
   return;
  }
  if(!v.sea&&typeof offshore!=='undefined'&&offshore){
   if(typeof steer==='function')steer(0);
   return;
  }
  if(typeof Frontier!=='undefined'&&Frontier.guide){
   Frontier.guide({name:v.name,x:v.x,y:v.y,z:v.z});
  }
 }

 function renderDialog(){
  if(!dialog)return;
  const body=dialog.querySelector('.rBody');
  const tabs=[...dialog.querySelectorAll('.rTabs button')];
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tabPage)));

  const r=Races.current();
  const strip=`<div class="summaryStrip">
   <span>Chủng tộc: <b>${r.name} (Tầng ${Races.levelOf()})</b></span>
   <span>Tộc Tinh: <b>${Races.state.essence}</b></span>
   <span>Linh Mạch: <b>${veinCount()}/${veins.length}</b></span>
   <span>Yêu Ma đã hạ: <b>${data.kills}</b></span>
   <span>Linh Thạch: <b>${typeof market!=='undefined'?market.player.money:0}</b></span>
  </div>`;

  if(tabPage===0){
   const cards=Races.defs.map(d=>{
    const active=d.id===r.id,lv=Races.levelOf(d.id),need=Races.awakenCost(d.id);
    const atkTxt=need?'Thức tỉnh ('+need.essence+' Tinh, '+need.stones+' ◇)':'Đã đạt Tầng 5';
    return `<div class="raceCard ${active?'active':''}" style="--race:${d.hex}">
     <div class="raceCardHead"><strong>${d.name}</strong><span>Tầng ${lv}/5</span></div>
     <div class="raceOrigin">${d.title} · ${d.origin}</div>
     <div class="raceBlock"><b>Nội tại: ${d.passiveName}</b>${d.passiveDesc}</div>
     <div class="raceBlock"><b>Tộc Kỹ (Phím 8): ${d.skillName}</b>${d.skillDesc}</div>
     <div class="raceActions">
      <button class="${active?'':'primary'}" data-act="pick:${d.id}" ${active?'disabled':''}>${active?'Đang dùng':'Chọn Tộc'}</button>
      <button data-act="awaken:${d.id}" ${!need||Races.state.essence<need.essence||(typeof market!=='undefined'&&market.player.money<need.stones)?'disabled':''}>${atkTxt}</button>
     </div>
    </div>`;
   }).join('');
   body.innerHTML=strip+'<div class="raceGrid">'+cards+'</div>';
  }else if(tabPage===1){
   const rows=veins.map(v=>{
    const done=!!data.veins[v.id];
    const dist=typeof hero!=='undefined'&&hero?Math.round(hypot(v.x-hero.p[0],v.y-(typeof latitude==='function'?latitude():hero.p[1]))):0;
    return `<div class="veinRow ${done?'done':''}">
     <div>
      <strong>${done?'✓ ':''}${v.name} <small style="display:inline;color:${done?'#8cffd8':'#ffad8a'}">· ${done?'Đã khai thông':'Nguy hiểm '+v.diff+'/6'}</small></strong>
      <small>${v.zone} · Thủ lĩnh: ${v.bossName} · Cách ${dist.toLocaleString('vi-VN')} m</small>
      <small>Thưởng khai thông: +${v.rewardEssence} Tộc Tinh · +${v.rewardMoney} Linh Thạch · +${v.rewardXp} Tu Vi · +1.2 MP/s vĩnh viễn</small>
     </div>
     <div class="veinBtns">
      <button class="go" data-act="guide:${v.id}">Dẫn đường</button>
      ${done?`<button data-act="tp:${v.id}">Truyền tống</button>`:''}
     </div>
    </div>`;
   }).join('');
   const waveBtn=`<div class="veinRow" style="border-color:#ffd77d88;background:#1a313bc9">
    <div>
     <strong>⚔ Thử Thách Trấn Yêu Đài (3 Đợt Quái)</strong>
     <small>Triệu hồi ngay 3 đợt Yêu Ma & Thủ Lĩnh tại vị trí đang đứng. Đã thắng: ${data.waveWins} lần.</small>
    </div>
    <button class="go" data-act="wave">${waveState?'Đang chiến đấu...':'Khiêu chiến ngay'}</button>
   </div>`;
   body.innerHTML=strip+waveBtn+'<div class="veinList">'+rows+'</div>';
  }else{
   const rows=bountyDefs.map(b=>{
    const prog=min(b.goal,bountyProgress(b)),done=!!data.claimed[b.id],ready=prog>=b.goal&&!done;
    return `<div class="bountyRow ${done?'done':''}">
     <div>
      <strong>${done?'✓ ':''}${b.name} (${prog}/${b.goal})</strong>
      <small>${b.desc}</small>
      <small>Thưởng: +${b.essence} Tộc Tinh · +${b.money} Linh Thạch · +${b.xp} Tu Vi · +1 Huyết/Linh Đan</small>
     </div>
     <button class="${ready?'claim':''}" data-act="claim:${b.id}" ${ready?'':'disabled'}>${done?'Đã nhận':ready?'Nhận thưởng':'Chưa đủ'}</button>
    </div>`;
   }).join('');
   const statsBox=`<div class="raceBlock"><b>Chiến Tích Đạo Lộ</b>
    Tổng Yêu Ma hạ gục: ${data.kills} · Thủ Lĩnh: ${data.bossKills} · Hạ bằng Tộc Kỹ: ${data.raceKills} · Né đòn hoàn mỹ: ${data.dodges} · Trấn Yêu Đài: ${data.waveWins}
   </div>`;
   body.innerHTML=strip+'<div class="bountyList">'+rows+'</div>'+statsBox;
  }
 }

 function openDialog(tab=0){
  if(!dialog||typeof ready==='undefined'||!ready)return;
  if(document.querySelector('dialog[open]')&&!dialog.open)return;
  if(typeof stopMovement==='function')stopMovement();
  tabPage=tab;
  renderDialog();
  if(!dialog.open)dialog.showModal();
 }

 function closeDialog(){
  if(dialog?.open)dialog.close();
 }

 function install(){
  Races.install();
  initResources();

  // Thêm nút Chủng Tộc & Lối Chơi (0) cạnh Thiên thư / Phường thị
  const bar=document.getElementById('marketButtons');
  if(bar){
   raceBtn=document.createElement('button');
   raceBtn.id='raceOpen';
   raceBtn.title='Mở Chủng Tộc & Lối Chơi (Phím 0)';
   raceBtn.innerHTML='Tộc & Lối chơi <kbd>0</kbd>';
   raceBtn.onclick=()=>openDialog(0);
   bar.appendChild(raceBtn);
  }

  // HUD Sinh Lực, Linh Lực & Đan dược
  const hudEl=document.getElementById('hud');
  if(hudEl){
   combatHud=document.createElement('aside');
   combatHud.id='combatHud';
   combatHud.innerHTML=`
    <div class="raceBadge" title="Nhấn để đổi Chủng Tộc hoặc xem Lối Chơi (0)">
     <span class="raceTag"><i class="raceDot"></i><span id="combatRaceName">Nhân Tộc</span></span>
     <span class="essenceTag" id="combatEssence">✦ 3 Tộc Tinh</span>
    </div>
    <div class="statBar">
     <div class="statRow"><b>HP</b><span class="statTrack"><i id="hpFill"></i></span><span class="statVal" id="hpVal">180/180</span></div>
     <div class="statRow"><b>MP</b><span class="statTrack"><i id="mpFill"></i></span><span class="statVal" id="mpVal">100/100</span></div>
    </div>
    <div class="combatQuick">
     <button id="pillHpBtn" type="button">Huyết Đan</button>
     <button id="pillMpBtn" type="button">Linh Đan</button>
     <button id="waveQuickBtn" type="button" title="Thử thách 3 đợt quái tại chỗ">Đợt quái</button>
    </div>`;
   hudEl.appendChild(combatHud);
   combatHud.querySelector('.raceBadge').onclick=()=>openDialog(0);
   $('#pillHpBtn').onclick=()=>usePill('hp');
   $('#pillMpBtn').onclick=()=>usePill('mp');
   $('#waveQuickBtn').onclick=()=>{openDialog(1)};

   targetHud=document.createElement('div');
   targetHud.id='targetHud';targetHud.hidden=true;
   targetHud.innerHTML='<div class="tHead"><strong></strong><small></small></div><div class="tBar"><i></i></div>';
   hudEl.appendChild(targetHud);

   const tagsWrap=document.createElement('div');
   tagsWrap.id='enemyTags';
   for(let i=0;i<5;i++){
    const t=document.createElement('span');t.className='eTag';t.hidden=true;
    t.innerHTML='<b></b><div class="eBar"><i></i></div>';
    tagsWrap.appendChild(t);tagNodes.push(t);
   }
   hudEl.appendChild(tagsWrap);
  }

  dialog=document.createElement('dialog');
  dialog.id='raceDialog';
  dialog.setAttribute('aria-label','Chủng Tộc và Lối Chơi Bản Đồ');
  dialog.innerHTML=`<div class="rWrap">
   <div class="rHead"><div><small>TU TIÊN ĐẠO LỘ</small><h2>Chủng Tộc & Lối Chơi</h2></div><button id="raceClose" aria-label="Đóng">×</button></div>
   <div class="rTabs">
    <button data-tab="0" aria-pressed="true">Chủng Tộc & Tộc Kỹ</button>
    <button data-tab="1">Linh Mạch & Thử Thách</button>
    <button data-tab="2">Truy Nã & Chiến Tích</button>
   </div>
   <div class="rBody"></div>
  </div>`;
  document.body.appendChild(dialog);

  dialog.querySelector('#raceClose').onclick=closeDialog;
  dialog.querySelectorAll('.rTabs button').forEach(b=>{
   b.onclick=()=>{tabPage=Number(b.dataset.tab);renderDialog()};
  });
  dialog.onclick=e=>{
   const btn=e.target.closest('[data-act]');
   if(!btn)return;
   const [act,arg]=btn.dataset.act.split(':');
   if(act==='pick'){Races.select(arg);renderDialog()}
   else if(act==='awaken'){
    const res=Races.awaken(arg);
    if(typeof hero!=='undefined'&&hero){hero.notice=res.msg;hero.noticeTime=2.2}
    renderDialog();
   }else if(act==='guide'){
    const v=veins.find(x=>x.id===arg);if(v)guideToVein(v);
   }else if(act==='tp'){
    const v=veins.find(x=>x.id===arg);if(v)travelToVein(v);
   }else if(act==='wave'){
    closeDialog();startWaveChallenge();
   }else if(act==='claim'){
    claimBounty(arg);
   }
  };

  window.addEventListener('keydown',e=>{
   if(dialog.open){
    e.stopImmediatePropagation();
    if(e.code==='Escape'||e.code==='Digit0'){e.preventDefault();closeDialog()}
    return;
   }
   if(e.ctrlKey||e.metaKey||e.altKey||!hero||film||document.querySelector('dialog[open]'))return;
   if(e.code==='Digit0'&&!e.repeat){
    e.preventDefault();e.stopImmediatePropagation();openDialog(0);return;
   }
   if(e.code==='Digit8'&&!e.repeat){
    e.preventDefault();e.stopImmediatePropagation();
    if(typeof attempt==='function')attempt(()=>Races.cast());
    else Races.cast();
   }
  },true);

  refreshHud();
 }

 return {
  veins,
  data,
  install,
  tick,
  draw,
  updateTags,
  openDialog,
  closeDialog,
  spendMp,
  grantShield,
  healHero,
  regenPassive,
  areaHit,
  homingStrike,
  damageOfficialBoss,
  onRaceChange,
  startWaveChallenge,
  changeRealm,save,npcHit,maxHp,hitRelic:damageEnemy,offerBlood:n=>{hp=max(1,hp-n);uiDirty=true},
  get inWave(){return !!waveState},
  get enemies(){return enemies},
  get hp(){return hp},
  get mp(){return mp}
 };
})();
