'use strict';
// Durations use simulation seconds. Never serialize an unfinished tribulation.
const Heaven=(()=>{
 const stages=['Nguyên Anh','Hóa Thần','Luyện Hư','Hợp Thể'].flatMap(n=>[' sơ kỳ',' trung kỳ',' hậu kỳ'].map(s=>n+s)).concat('Đại Thừa','Chân Tiên');
 const cost=[120,240,400,640,920,1200,1450,1770,2120,2540,3000,3600,4200,0];
 if(Fate.mode){
   for(const [rank,required] of Fate.immortal){stages.push(rank);cost[cost.length-1]=required;cost.push(0)}
 }
 const events=[
   ['Nhập đạo','8fedcd','lotus',0],
   ['Ngọc Diệp Khai Tâm','4be6ad','lotus',5],
   ['Băng Phách Ngưng Tinh','64c9ff','sigil',6],
   ['Tử Lôi Hóa Thần','b78aff','gua',8,3],
   ['Kim Liên Tịnh Thế','ffd371','lotus',9],
   ['Vạn Kiếm Quy Nguyên','65eeec','fret',10],
   ['Hư Không Liệt Ảnh','8497ff','sigil',7,4],
   ['Tinh Hà Nhập Mộng','73d7ff','ring',12],
   ['Phượng Hỏa Niết Bàn','ff8046','lotus',9],
   ['Âm Dương Hợp Nhất','79ffbf','gua',12,5],
   ['Cửu Nhật Lăng Không','ffab42','sigil',9],
   ['Thiên Kiếm Khai Môn','a1cdff','fret',14],
   ['Vạn Pháp Triều Tông','e69fff','gua',16,7],
   ['Kim Quang Phi Thăng','ffe393','lotus',18,9],
   ...(Fate.mode?Fate.immortal.map(([,,name,color,sigil,n],i)=>[name,color,sigil,20+i*2,n]):[])
 ].map(([name,tint,seal,count,waves=0],i)=>({
    name,tint:'#'+tint,color:tint.match(/../g).map(c=>parseInt(c,16)/255),
    seal,count,waves,duration:3+i*.62,radius:3.6+i*.81
 }));
 let trial=null,bloom=null,drift=0;
 const tell=(s,n=3.2)=>{hero.notice=s;hero.noticeTime=n};
 const polar=(p,a,r,z=0)=>[p[0]+r*cos(a),p[1]+r*sin(a),p[2]+z];
 const inside=(h,p,r)=>hypot(h.p[0]-p[0],h.p[1]-p[1],h.p[2]-p[2])<=r;
 function ascend(i){
    if(i!==dao.stage+1||!cost[dao.stage]||dao.xp<cost[dao.stage])return;
    hero.meditating=false;hero.attack=-1;
    dao.stage=i;
    dao.xp=min(cost[i],Saga.data.bank);Saga.data.bank-=dao.xp;
    if(!cost[i])Saga.data.bank=0;
    Fate.after();savePath();announce(i,stages[i])
 }
 function announce(i,title){
    hero.meditating=false;hero.attack=-1;
    bloom={i,h:hero,sea:offshore,t:0};
    hero.noticeTime=0;
    banner.querySelector('b').textContent=title;
    banner.querySelector('span').textContent=events[i].name;
    banner.style.setProperty('--tint',events[i].tint);
    banner.hidden=false;
    audioCue('burst',.46)
 }
 function begin(rehearse=false){
    if(!rehearse&&Spirit.needsEntry()){Spirit.enter();return}
    const h=hero;
    if(trial||h.cast>=0||h.watch||Orders.trial||bloom){
      tell('Hãy chờ trận hiện tại kết thúc');return
    }
    if(!rehearse&&Fate.full()&&Fate.openTrial())return;
    if(!rehearse&&(!cost[dao.stage]||dao.xp<cost[dao.stage]))return;
    const i=rehearse?events.findIndex((e,k)=>k>dao.stage&&e.waves):dao.stage+1;
    const stage=i<0?13:i;
    const {waves}=events[stage];
    if(!waves){ascend(stage);return}
    test(waves,stage,rehearse,false)
 }
 function test(waves,stage,rehearse=false,custom=true){
    const h=hero;
    h.attack=-1;h.meditating=false;h.drop=h.wings=false;h.noticeTime=0;
    document.body.classList.remove('clean');
    const shields=(rehearse?0:Fate.shields())+(Saga.data.path==='thunder'?4:3)+(typeof Races!=='undefined'?Races.current().stats.extraShield:0);
    trial={h,i:stage,rehearse,custom,waves,shields,left:shields,anchor:h.p.slice(),sea:offshore,
      wave:1,t:0,period:3.35-.085*waves,window:1.3-.042*waves,aim:null,guarded:false,
      hit:null,age:0,hitAge:10,phase:'charge',early:0};
    audioCue('wind',.45);savePath();updatePanel()
 }
 function guard(){
   const f=trial;
   if(!f||f.phase!=='charge'||f.guarded)return;
   if(f.period-f.t>f.window){f.early=.32;updatePanel();return}
   f.guarded=true;audioCue('clang',.29);updatePanel()
 }
 function finish(pass,why){
   const f=trial;trial=null;updatePanel();
   if(!pass){if(!f.rehearse)Fate.fail();tell(why+(f.rehearse?' · Thử lại trong Thiên thư':' · Giữ nguyên tu vi, nhấn K thử lại'),5);return}
   if(f.rehearse){tell('Vượt qua diễn luyện · Tu vi và cảnh giới giữ nguyên',4);return}
   if(f.custom)Fate.advance();else ascend(f.i)
 }
 function step(h,dt){
   if(bloom){
     bloom.t+=dt;
     if(h!==bloom.h||bloom.sea!==offshore||h.watch||bloom.t>=events[bloom.i].duration){
       bloom=null;banner.hidden=true
     }else{
       const f=bloom.t/events[bloom.i].duration;
       banner.style.opacity=curve(0,.14,.7,.96,f);
       banner.style.transform='translate(-50%,'+(9-9*smooth(0,.18,f))+'px)'
     }
   }
   const f=trial;
   if(f||drift>.0001)drift+=((f?1:0)-drift)*(1-exp(-dt*4.3));
   if(!f)return;
   if(f.h!==h||offshore!==f.sea||!inside(h,f.anchor,21)||h.watch)return finish(false,'Đã rời lôi đài');
   f.t+=dt;f.age+=dt;f.early-=dt;f.hitAge+=dt;
   if(f.phase==='charge'){
     if(f.period-f.t<=f.window&&!f.aim){f.aim=h.p.slice();audioCue('swirl',.27)}
     if(f.t>=f.period){
       const last=f.wave===f.waves;
       f.dodge=!last&&!inside(h,f.aim,3.6);
       f.safe=f.guarded||f.dodge;
       if(!f.safe)f.left--;
       f.hit=last?h.p.slice():f.aim;f.hitAge=0;f.phase='impact';f.t=0;
       audioCue(f.safe?'clang':'burst',.5)
     }
   }else if(f.t>=.82){
     if(!f.left)return finish(false,'Hộ thể đã vỡ');
     if(f.wave===f.waves)return finish(f.safe,'Chưa đỡ được kiếp cuối');
     f.t=0;f.wave++;f.guarded=f.dodge=false;f.aim=null;f.phase='charge'
   }
   updatePanel()
 }
 function zoom(h){
    if(h.cast>=0||h.inspect||h.watch)return 0;
    if(trial)return drift*(.69+trial.i*.023);
    if(!bloom)return drift*.8;
    const d=events[bloom.i].duration;
    return max(drift*.8,curve(0,1,d-1.32,d,bloom.t)*(.5+.068*bloom.i))
 }
 let panel,btn,meter,caption,note,banner;
 function install(){
   banner=document.createElement('div');banner.id='daoRise';banner.hidden=true;
   banner.setAttribute('role','status');
   banner.innerHTML='<span></span><b></b>';
   $('#hud').append(banner);
   panel=document.createElement('section');panel.id='thunder';panel.hidden=true;
   panel.innerHTML='<div></div><div class="thGauge"><i></i></div><button type="button"></button><small></small>';
   caption=panel.firstChild;btn=panel.querySelector('button');meter=panel.querySelector('i');note=panel.lastChild;
   btn.onclick=()=>attempt(guard);
   $('#hud').append(panel)
 }
 function updatePanel(){
   if(!panel)return;
   const f=trial;
   if(!f){panel.hidden=true;document.body.classList.remove('underTrial');return}
   if(panel.hidden){
     panel.hidden=false;document.body.classList.add('underTrial');
     panel.style.setProperty('--interval',100*f.window/f.period+'%')
   }
   const last=f.wave===f.waves,hit=f.phase==='impact',open=f.period-f.t<=f.window&&!hit;
   panel.classList.toggle('open',open);panel.classList.toggle('blocked',f.guarded);
   const set=(el,s)=>{if(el.textContent!==s)el.textContent=s};
   set(caption,(f.rehearse?'Diễn luyện':'Thiên kiếp')+' · '+f.wave+' / '+f.waves+'　'+'◆'.repeat(f.left)+'◇'.repeat(f.shields-f.left));
   meter.style.transform='scaleX('+(hit?1:f.t/f.period)+')';
   set(btn,hit?(f.guarded?'Đỡ thành công':f.dodge?'Đã tránh sét':'Trúng lôi kích'):f.guarded?'Hộ thể đã mở':open?'Hộ thể ngay  ·  K':f.early>0?'Chưa tới nhịp':'Chờ sét  ·  '+(f.period-f.t).toFixed(1)+' s');
   set(note,last?'Kiếp cuối phủ toàn trận · Bắt buộc đỡ khi sáng':'Khi sáng, nhấn K hoặc chạm để đỡ. Có thể né.')
 }
 function storm(f,h,t,rt,up,instance,rune,glow,beam,bolt){
   const p=add(h.p,Z,.17),c=events[f.i].color,armed=!!f.aim,limit=f.wave===f.waves;
   const detail=min(2,Seals.level()),forks=2+detail;
   const a=f.phase==='impact'?1:f.t/f.period,lit=f.guarded;
   const tint=lit?Mint:armed?[1,.37,.16]:[.71,.43,1];
   const center=add(f.anchor,Z,.12),sky=add(p,Z,6.15);
   const site=add(f.aim||h.p,Z,.19),radius=limit?6.8:3.6;
   rune('fret',center,X,Y,20.8,t*.08,c,.25);
   rune('gua',site,X,Y,radius,-.46*t,tint,.86);
   rune('ring',site,X,Y,radius*(2-a),t,tint,.72);
   rune('sigil',sky,X,Y,5.6,t*.34,c,.8);
   rune('ring',sky,X,Y,4.4,-t*.26,Gold,.8);
   for(let j=0;j<10;j++){
     const b=j*tau/10+t*.16,q=polar(sky,b,6.1,1.74+sin(j*2.3)*.7);
     instance('cumulus',[mul(rt,5.62),mul(up,2.97),Z,q],[.135,.135,.265],.67,3);
     if(detail&&j%2===0)bolt(q,polar(sky,b+.53,3.5,-.5),c,(.17+.37*a)*(.79+.2*cos(5*t+j)));
     if(detail>1&&j%2)bolt(polar(sky,b,5.2),polar(sky,b+.9,2.6,-1.1),c,.45*a);
     glow(polar(site,b,radius,.15),.27,tint,a,true)
   }
   if(armed&&f.phase==='charge'){
     const k=smooth(.4,1,a);
     beam(site,sky,.17,c,.53);
     for(let j=0;j<forks;j++){
       const b=t*.81+tau*j/forks;
       const root=polar(sky,b,4.1),joint=polar(sky,b+.34,2.59,-1.67);
       bolt(root,joint,c,.82*k);
       bolt(joint,polar(sky,b+.54,1.57,-2.54),Ice,.47*k);
       if(detail)bolt(polar(site,b,radius*.92,.1),polar(site,b+.47,radius*.97,.2),tint,.45*k)
     }
   }
   if(lit){
     const core=add(p,Z,1.19);
     for(let j=0;j<4;j++){
       const b=j*tau/4+t;
       rune('sigil',polar(core,b,1.41),[-sin(b),cos(b),0],Z,1.09,t*.3,Mint,.89)
     }
     rune('lotus',p,X,Y,2.25,t,Mint,1.1);glow(core,2,Mint,.4)
   }
   if(f.hitAge<.74){
     const k=f.hitAge/.74,v=1-smooth(.09,.9,k),q=add(f.hit,Z,.25),tip=add(q,Z,10);
     for(let j=0;j<forks;j++){
       const b=tau*j/forks+t;
       bolt(polar(tip,b,2),q,j%2?c:Ice,v*1.18);
       const joint=polar(q,b+.64,1.7,4.1+.42*sin(b));
       bolt(add(q,Z,5.81),joint,W,.81*v);
       bolt(joint,polar(q,b,4.4),c,v*.97);
       if(detail)bolt(joint,polar(q,b+.75,3.2,1.84),Ice,.76*v)
     }
     beam(q,tip,.56,c,.82*v);glow(q,3.2,tint,.58*v);
     rune('ring',q,X,Y,.6+7*k,t,tint,v*1.25)
   }
 }
 function trance(h){
   if(!bloom||h.cast>=0||h.attack>=0||h.run>.1||h.launch||h.wings)return 0;
   return curve(0,.14,.51,.74,bloom.t/events[bloom.i].duration)
 }
 function draw(h,t,rt,up,instance,rune,glow,beam,bolt){
   if(trial)storm(trial,h,t,rt,up,instance,rune,glow,beam,bolt);
   const b=bloom;if(!b)return;
   const {i}=b,e=events[i],c=e.color,u=b.t/e.duration;
   const k=curve(0,.16,.74,1,u),lift=smooth(.08,.4,u),r=e.radius*(.21+.79*lift);
   const p=add(h.p,Z,.19),core=add(p,Z,1.22),s=b.t,jade=i===9?Mint:Gold;
   const detail=min(2,Seals.level()),n=e.count,light=curve(.07,.26,.42,.87,u);
   const sides=2+Math.floor(i/4);
   for(let j=0;j<sides;j++){
     const q=add(p,Z,j*.05);
     rune(j===0?'fret':j===1?e.seal:j%2?'ring':'sigil',q,X,Y,r*(1-.175*j),s*(j%2?.32:-.19)+j*.63,j%2?c:jade,k*(i>=11?.65:.92))
   }
   for(let j=0;j<2+detail;j++){
     instance('helix',compose(at(p),RZ(j*tau/(2+detail)+s*1.8),sc(r*.62,r*.62,r*.91)),j%2?c:jade,k*.58,2)
   }
   for(let j=0;j<n;j++){
     const az=tau*j/n+s*(i%2?.56:-.48),v=sin(az*3+s*1.33);
     const q=polar(p,az,r*.83,.18+(1-k)*r*.34);
     const tip=add(q,Z,r*(.61+.14*v));
     if(i===1||i===4||i===9||i===13){
       const a=az+s*.23;
       const m=polar(p,a,r*.6,.32+r*(.08+.075*v));
       rune('lotus',m,[-sin(a),cos(a),0],[cos(a)*.77,sin(a)*.77,.638],k*r*.21,az,j%2?c:jade,.85*k)
     }
     if(i===2||i===6||i===12){
       instance('shard',compose(at(q),RZ(az),RY(.38*lift),sc(.094*r*k,.095*r*k,r*k*(.39+.09*v))),j%3?c:W,71+.69*k,3)
     }
     if(i===5||i===11||i===13){
       const pos=add(q,Z,r*(.13+.17*lift+.064*v));
       instance('spirit',compose(at(pos),RZ(az),RY(3.14-.34*k),sc(k*(1+r*.085)),sc(1,1,1.4)),j%2?c:Mint,.26,1);
       glow(pos,.81,c,.72*k,true)
     }
     if((i===3||i===8||i===12||i===13)&&j%(3-detail)===0)bolt(tip,q,j%2?c:jade,light*(.64+.22*v));
     if(i===7||i===9||i===10||i===11){
       const a=polar(core,az,r*.71,r*(.23+.28*sin(s+az*2)));
       glow(a,r*.17,j%2?c:jade,.86*k);
       rune(i===10?'gua':'ring',a,rt,up,r*.104,s,c,.82*k);
       beam(a,polar(core,az-.59,r*.71,r*(.23+.28*sin(s+az*2-1.18))),.087,c,k*.69)
     }
     if(e.waves||i===4||i===8)beam(q,tip,.18+.1*v,j%2?c:Gold,k*.55);
     glow(q,.46+.36*v,c,k*.95,true)
   }
   if(e.waves||i===6||i===11){
     const sky=add(p,Z,r*(.4+.29*lift+.07*sin(s)));
     rune(e.seal,sky,X,Y,r*.61,-.49*s,c,k*.74);
     rune('fret',sky,X,Y,r*.67,.22*s,jade,k*.8);
     for(let j=0;j<5;j++)beam(polar(sky,j*tau/5+s,r*.4),polar(p,j*tau/5+s,r*.23),.15,c,.48*light)
   }
   if(i===6||i===8||i===11||i===13){
     const m=polar(p,h.heading+Math.PI/2,r*.34,r*.29);
     const right=[cos(h.heading),sin(h.heading),0];
     rune('gua',m,right,Z,r*.49,s*.33,Gold,k*.68);
     rune('ring',m,right,Z,r*.55,-s*.5,c,k*.92)
   }
   // Distinct silhouettes for the bamboo, lotus, phoenix and immortal rites.
   if(i===1||i===8){
     for(let j=0;j<12+detail*4;j++){
       const v=(j*.618+s*.54)%1,a=j*2.41+v*2+s*.68;
       const pos=polar(p,a,r*(i===1?.81-.55*v:.27+.54*v),r*(.21+v*.73));
       instance('bud',compose(at(pos),RZ(a+s),RX(.45+sin(j*7+s*3)),sc(.26+r*.049)),j%4?c:Gold,k*sin(v*Math.PI),3);
       if(i===8)beam(pos,polar(p,a-.4,r*(.16+.54*v),r*(.08+v*.73)),.14,c,.73*k*sin(v*Math.PI))
     }
   }
   if(i===4||i===13){
     for(let row=0;row<2;row++){
       const count=(i===4?8:12)+row;
       for(let j=0;j<count;j++){
         const a=j*tau/count+s*(row?.18:-.17);
         const m=compose(at(polar(p,a,r*(.18+.19*row),.3)),RZ(a-1.57),RX(.04-lift*(.38+row*.35)),sc(r*k*(.27+.087*row)));
         instance('petal',m,row?Gold:c,k*(i===13?.47:.79),3);
         glow(place(m,0,.61,1),.46,Gold,k*.56,true)
       }
     }
   }
   if(i===3||i===12){
     for(let j=0;j<2+detail;j++){
        const a=j*tau/(2+detail)+s*.52;
        const top=polar(p,a,r*.47,r*1.13),v=polar(p,a+.15,r*.61,r*.54);
        bolt(top,v,c,k);bolt(v,polar(p,a+.04,r*.75),W,k*.84);
        bolt(v,polar(p,a-.36,r*.86,.48),c,light*.73)
     }
   }
   if(i===11||i===13){
     const v=polar(p,h.heading+Math.PI/2,r*.42,.3);
     instance('spirit',compose(at(v),RZ(h.heading),sc(r*.51*k)),i===11?Ice:Mint,.28,1);
     beam(v,add(v,Z,r*1.34),.24,c,.79*k);
     for(let j=0;j<3;j++)instance('silkwind',compose(at(v),RZ(s*2+j*2.094),sc(r*.18,r*.18,r*.88)),j?c:Mint,k*.43,2)
   }
   if(i===13)for(let j=0;j<3;j++)rune('fret',add(p,Z,(j+1)*r*.21),X,Y,r*(.79-.14*j),s*.35+j,Gold,k*.46);
   for(let j=0;j<26+i*2+detail*22;j++){
     const f=(s*.38+j*.618)%1,ang=tau*j*.382+f*2.42;
     const q=polar(p,ang,r*(.28+.68*(j%7)/7)*(1-.68*f),r*f*(.6+.36*sin(j*8)));
     glow(q,.042+r*.012,j%3?c:Gold,k*sin(Math.PI*f)*1.25,true)
   }
   rune('ring',p,X,Y,e.radius*1.55*smooth(.1,.87,u),s,Gold,.87*k);
   glow(core,2.24,c,.43*k);beam(p,add(p,Z,r*1.2),.46,c,light*.38)
 }
 return {events,cost,stages,test,announce,install,step,begin,guard,draw,trance,zoom,get trial(){return trial},get bloom(){return bloom}}
})();
