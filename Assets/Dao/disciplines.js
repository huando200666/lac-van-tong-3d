'use strict';
// Hit-triggered paths. Only genuine attacks can fill a gauge. Bonus hits use
// the damage API directly so they cannot recursively fill the next gauge.
const Discipline=(()=>{
 const paths=[
   ['Kiếm tu','Kiếm ý',3,0,'Ba đòn J trúng đích gọi kiếm xuyên giáp.'],
   ['Pháp tu','Pháp ấn',2,1,'Hai lần phép trúng đích hồi 24 linh lực.'],
   ['Thể tu','Kình lực',3,0,'Chịu ba đòn sẽ bộc phát hộ thể và hất địch.'],
   ['Lôi tu','Lôi tích',2,2,'Hai lần Thần Lôi nối sét qua ba mục tiêu.'],
   ['Hỏa tu','Hỏa chủng',3,1,'Ba lần trúng phép châm lửa vào cả nhóm. Lưu Tinh tích nhanh gấp đôi.'],
   ['Băng tu','Hàn khí',2,2,'Hai lần Huyền Băng làm đóng băng kẻ địch quanh điểm trúng.'],
   ['Trận tu','Trận nhãn',4,2,'Giữ thế đứng 4 giây. Phép kế tiếp hút địch vào trận.'],
   ['Phù tu','Phù lực',4,1,'Nhập định 4 giây. Đòn J trúng đích kế tiếp sẽ trấn hồn.'],
   ['Ngự thú tu','Thú tức',3,2,'Giao chiến ba lần bằng J hoặc phép gọi linh ảnh cắn địch.'],
   ['Đan tu','Dược tính',2,1,'Dùng hai viên hồi phục trong chiến đấu để điều dưỡng thêm.'],
   ['Luyện khí sư','Lửa lò',3,2,'Pháp bảo được bảo dưỡng sau mỗi ba lần phát động.'],
   ['Khôi lỗi sư','Cơ quan',3,3,'Ba lần dùng phép trúng đích đặt khôi lỗi bắn ba lượt trong 6 giây.']
 ];
 let fx=null,sentry=null,actor=null,world=-1;
 const data={id:-1,n:0};
 function restore(raw){
    if(Number.isInteger(raw?.id)&&paths[raw.id]){
      data.id=raw.id;data.n=Number.isFinite(raw.n)?Math.min(paths[data.id][2],Math.max(raw.n,0)):0
    }
 }
 function pick(i){
   if(!paths[i]||!Relics.can(paths[i][3]))return 'Chưa đủ cảnh giới';
   if(data.id===i)return 'Đang vận hành '+paths[i][0];
   data.id=i;data.n=0;fx=sentry=null;
   return 'Chuyển sang '+paths[i][0]+' · Bắt đầu tích lực mới'
 }
 function gain(n=1){
   const cap=paths[data.id][2];data.n=Math.min(cap,data.n+n);return data.n>=cap
 }
 function trigger(type,e,art){
    const i=data.id;if(!Fate.mode||i<0)return false;
    const skill=type==='spell',cut=type==='cut';
    if(![cut,skill,type==='hurt',skill&&art===1,skill,skill&&art===3,skill,cut,skill||cut,type==='pill',type==='cast',skill][i])return false;
    const full=gain(i===6||i===7?0:i===4&&art===2?2:1);
    if(!full)return false;
    const p=e?[e.p[0],e.p[1]-(offshore?oceanSpan:0),e.p[2]]:hero.p.slice();
    const power=12+Relics.rank()*1.8;
    const group=Gameplay.enemies.filter(u=>u.sea===offshore&&u.hp>0&&Math.hypot(p[0]-u.p[0],p[1]+(offshore?oceanSpan:0)-u.p[1],p[2]-u.p[2])<7);
    data.n=0;
    fx={t:clock,p,i};
    if(i===0)Gameplay.hitRelic(e,power,{crit:true});
    if(i===1)Gameplay.healHero(0,24);
    if(i===2){Gameplay.grantShield(3,.42);for(const u of group)Gameplay.hitRelic(u,.38*power,{knock:2})}
    if(i===3)for(const u of group.slice(0,3))Gameplay.hitRelic(u,power,{stun:.75});
    if(i===4)for(const u of group)u.burn=4;
    if(i===5)for(const u of group)Gameplay.hitRelic(u,power*.6,{stun:2.6});
    if(i===6)for(const u of group)Gameplay.hitRelic(u,power*.58,{pull:p,slow:3});
    if(i===7)Gameplay.hitRelic(e,power*.82,{stun:3});
    if(i===8)Gameplay.hitRelic(e,power*1.25,{slow:2});
    if(i===9)Gameplay.healHero(.24,19);
    if(i===10)return true;
    if(i===11)sentry={p,t:clock,count:0};
    return true
 }
 function tick(h,dt){
   if(!Fate.mode||data.id<0)return;
   const z=Spirit.active?2:offshore?1:0;
   if(actor!==h||world!==z){actor=h;world=z;fx=sentry=null}
   if(data.id===6){if(h.run>.08)data.n=0;else gain(dt)}
   if(data.id===7&&h.meditating)gain(dt);
   if(fx&&clock-fx.t>1.16)fx=null;
   if(sentry&&clock-sentry.t>6)sentry=null;
   if(sentry&&clock-sentry.t>=sentry.count*2&&sentry.count<3){
     Gameplay.homingStrike(sentry.p,12,14+Relics.rank(),'Khôi lỗi');sentry.count++
   }
 }
 function draw(t,instance,rune,glow,beam,bolt){
   if(!Fate.mode||data.id<0)return;
   if(sentry){
     const root=compose(at(sentry.p),RZ(t),sc(.9));
     for(const id of ['sectbody','secthead','sectgold'])instance(id,root,Gold,71.74,3);
     rune('gua',sentry.p,X,Y,1.4,t,Gold,.69)
   }
   if(!fx)return;
   const s=t-fx.t,a=Math.max(0,1-s/1.16),o=add(fx.p,Z,.13);
   const c=fx.i===4?[1,.31,.09]:fx.i===5?Ice:fx.i===3?[.68,.46,1]:Mint;
   rune(fx.i===6?'fretLite':'sigil',o,X,Y,.65+2.9*s,-t,c,.85*a);
   glow(add(o,Z,1),1.67,c,.48*a);
   if(fx.i===3)bolt(add(o,Z,9),o,c,a);
   if(fx.i===0)instance('spirit',compose(at(add(o,Z,1+2*a)),RX(Math.PI),sc(2*a)),Gold,.31,1);
   if(fx.i===8&&shapes.lingLang)instance('lingLang',compose(at(add(o,Z,.74)),RZ(t),sc(1.45)),Mint,71+.64*a,3)
 }
 return {data,paths,pick,restore,trigger,tick,draw}
})();
