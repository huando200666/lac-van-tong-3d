'use strict';
const Workshop=(()=>{
 const {min,max,abs,floor,ceil,hypot,cos,sin,PI}=Math;
 const recipes=[
   ['Hồi Nguyên','Hồi 18% sinh lực mỗi phẩm',1,0,[0,1,0]],
   ['Thanh Độc','Giải đan độc và chữa một thương thế',1,0,[1,0,0]],
   ['Tụ Khí','Bổ sung tu vi theo cảnh giới',2,1,[1,2,0]],
   ['Cố Bản','Củng cố căn cơ',2,1,[0,2,1]],
   ['Hộ Kiếp','Thêm một tầng hộ thể cho kỳ đột phá kế',3,2,[2,1,0]],
   ['Tỉnh Thần','Phục hồi linh lực và tâm cảnh',2,2,[1,0,1]],
   ['Diên Thọ','Kéo dài thọ nguyên, tối đa 30 năm',4,4,[0,1,2]]
 ];
 const seals=[['Tụ linh','Tăng 36% tốc độ nhập định',0],['Phòng ngự','Giảm 38% sát thương từ quái',1],
    ['Sát trận','Đánh tối đa 6 quái trong vòng mỗi giây',2],['Huyễn trận','Xóa thế công và đẩy lui quái thường',2],
    ['Khốn trận','Làm chậm và giữ chân kẻ địch',2],['Truyền tống','Quay lại điểm đặt trong 120 giây, cùng vùng bản đồ',3],
    ['Hộ sơn','Bảo vệ động phủ và hồi sinh lực trong 180 giây',4]];
 const tones=[[.3,.99,.75],[.44,.76,1],[1,.33,.14],[.84,.46,1],[1,.68,.31],[.2,1,.98],[.96,.81,.34]];
 const d={v:1,known:[0,1],pills:recipes.map(()=>[0,0,0]),skill:0,kiln:1,poison:0,years:0,ingot:0,etch:{},cool:0,batch:null};
 const safe=(x,n)=>Number.isFinite(x)?floor(min(n,max(0,x))):0;
 let tab=0,note='',art=0,fine=false,field=null,warp=null,next=0,puff=null;
 function restore(r){
    if(!Fate.mode||r?.v!==1)return;
    for(const [key,n] of Object.entries({skill:30,kiln:3,poison:30,years:30,ingot:200,cool:35}))d[key]=safe(r[key],n);
    d.kiln=max(1,d.kiln);
    d.known=recipes.map((o,i)=>i).filter(i=>i<2||Array.isArray(r.known)&&r.known.includes(i));
    d.pills=d.pills.map((a,i)=>a.map((v,j)=>safe(r.pills?.[i]?.[j],100)));
    for(const {id} of Treasury.catalog)if(Relics.data.items[id]&&[1,2,3].includes(r.etch?.[id]))d.etch[id]=r.etch[id];
    const b=r.batch;
    if(b&&d.known.includes(b.i)&&[0,1,2].includes(b.step))d.batch={i:b.i,step:b.step,hits:safe(b.hits,b.step),bonus:safe(b.bonus,4)}
 }
 const scene=()=>Spirit.active?2:offshore?1:0;
 const atBench=()=>Exchange.atStall()||Dwelling.home()||Orders.retreat(hero);
 const skills=['Trống','Phá quân','Bền tâm','Tụ khí'];
 function etching(id){
    if(!Fate.mode)return 0;
    const glyph=d.etch[Relics.data.equip];
    return glyph===1&&id==='relic'?.18:glyph===2&&id==='armor'?.065:glyph===3&&id==='regen'?.2:0
 }
 function spawn(id,color){
    puff={world:scene(),p:add(hero.p,[-sin(hero.yaw),cos(hero.yaw),0],1.47),time:clock,id,color};
    Ambience.mark('spark')
 }
 function brew(cmd){
   const a=market.player,b=a.bag,job=d.batch;
   if(cmd.startsWith('take')){
      const i=Number(cmd.slice(4)),q=d.pills[i]?.findIndex(n=>n>0);
      if(!(q>=0))return 'Chưa có đan';
      const n=q+1,f=Fate.data;
      if(i===6&&d.years>=30||i===4&&f.guard>=2||i===2&&(!Fate.cap()||Fate.full()))return 'Đã đạt giới hạn, giữ lại đan dược';
      if(i===0)Gameplay.healHero(.18*n);
      if(i===1){d.poison=0;f.injury=max(0,f.injury-1)}
      if(i===2)learn(min(Fate.cap()-Fate.xp(),ceil((8+.038*Fate.cap())*n)));
      if(i===3)f.base=min(100,f.base+8*n);
      if(i===4)f.guard++;
      if(i===5){Gameplay.healHero(0,28*n);f.calm=min(100,f.calm+6*n)}
      if(i===6)d.years=min(30,d.years+4*n);
      d.pills[i][q]--;spawn('daofocus',tones[i]);return 'Đã dùng '+recipes[i][0]+' Đan phẩm '+n
   }
   if(!atBench())return 'Tìm lò tại phường thị, gia tộc hoặc động phủ';
   if(job){
      if(!/^heat[012]$/.test(cmd))return 'Hãy kết thúc mẻ đang luyện';
      const r=recipes[job.i],match=+cmd[4]===r[4][job.step];
      job.hits+=+match;job.step++;
      if(job.step<3)return match?'Lửa vừa độ':'Hơi thuốc thoát ra · Giảm chất lượng';
      const score=job.hits*2+job.bonus,q=score>=8?2:score>=6?1:0;
      d.batch=null;d.skill=min(30,d.skill+1);
      if(!job.hits){d.poison=30;return 'Hỏng mẻ · Đan độc giảm 20% tốc độ tụ khí trong 30 giây'}
      d.pills[job.i][q]++;spawn('daopot',tones[job.i]);return 'Thu được '+r[0]+' Đan phẩm '+(q+1)
   }
   if(cmd==='kiln'){
      if(d.kiln===3||!d.ingot||a.money<9)return 'Cần một thỏi tinh thiết và 9 linh thạch, tối đa cấp 3';
      d.kiln++;d.ingot--;a.money-=9;return 'Đã nâng đan lô'
   }
   if(cmd==='fine'){fine=!fine;return ''}
   if(cmd.startsWith('recipe')){art=Number(cmd.slice(6));return ''}
   const [name,,cost,rank]=recipes[art];
   if(!Relics.can(rank))return 'Cần '+Treasury.gateNames[rank];
   if(cmd==='learn'&&!d.known.includes(art)){
      const need=4+3*art;
      if(art===6&&!Dwelling.home()&&!Spirit.active)return 'Tìm di thư Diên Thọ ở động phủ riêng hoặc Linh Giới';
      if(a.money<need)return 'Thiếu linh thạch mua đan phương';
      a.money-=need;d.known.push(art);return 'Đã học đan phương '+name
   }
   if(cmd==='boil'&&d.known.includes(art)){
      if(d.pills[art].some(n=>n>=100))return 'Dùng bớt đan để còn chỗ trong túi';
      if(b[1]<cost+Number(fine)||!Gameplay.spendMp(12))return 'Cần đủ linh thảo và 12 linh lực';
      b[1]-=cost+Number(fine);
      d.batch={i:art,step:0,hits:0,bonus:min(4,+fine+d.kiln-1+floor(d.skill/8)+(Dwelling.home()?Dwelling.data.level-1:0))};
      return 'Giữ đúng ba nhịp hỏa lực ghi trong đan phương'
   }
   return ''
 }
 function craft(cmd){
    if(!atBench())return 'Tới xưởng rèn ở phường thị, gia tộc hoặc động phủ';
    const a=market.player,o=Relics.current();
    if(cmd==='refine'){
       if(a.bag[0]<2||d.ingot>=200||!Gameplay.spendMp(10))return 'Thiếu 2 huyền thiết, 10 linh lực hoặc kho đầy';
       a.bag[0]-=2;d.ingot++;spawn('daostamp',Gold);return 'Đã tinh luyện 1 thỏi'
    }
    if(!o)return 'Rèn và đeo một pháp bảo trong F8 trước';
    if(cmd==='sand'){
       const n=Expedition.state.sand,msg=Expedition.forge(o);
       if(Expedition.state.sand<n)spawn(o.model,Gold);
       return msg
    }
    if(cmd==='repair')return Relics.forge(o,'mend');
    if(cmd==='raise')return Relics.forge(o,'feed');
    if(/^engrave[123]$/.test(cmd)){
       const n=+cmd[7];if(!d.ingot||d.etch[o.id]===n||!Gameplay.spendMp(15))return 'Kiểm tra dấu đã có, tinh thiết và linh lực';
       d.etch[o.id]=n;d.ingot--;spawn(o.model,tones[n]);return 'Đã khắc '+skills[n]+' lên '+o.name
    }
 }
 const dist=(p,q)=>hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
 const within=(i,h=hero)=>field?.i===i&&field.world===scene()&&dist(h.p,field.p)<field.radius;
 const guarded=()=>Dwelling.data.defense>0&&Dwelling.home();
 const defend=h=>!Fate.mode?1:within(1,h)?.62:guarded()?.69:1;
 const bonus=()=>!Fate.mode?1:(d.poison>0?.8:1)*(within(0)?1.36:1)*(1+Dwelling.influence())*(Dwelling.home()?1+.08*Council.data.vein:1);
 function form(cmd){
    if(hero.cast>=0||Heaven.trial||Orders.trial||hero.watch||Gameplay.inWave)return 'Hãy kết thúc thử thách trước';
    if(cmd==='return'){
      if(!warp||warp.world!==scene()||warp.expires<=clock||barrier(...warp.p,warp.p[2]+1.8))return 'Điểm truyền tống đã khép hoặc đường về bị chắn';
      const p=warp.p.slice(),z=surface(p[0],p[1],p[2]+.14);
      if(z===null||abs(z-p[2])>.2)return 'Đã mất mặt đất ở đầu bên kia';
      Object.assign(hero,{p,origin:p.slice(),viewZ:p[2],floor:z,flying:false,wings:false,air:0,launch:0,drop:false,attack:-1,meditating:false});
      crossing(hero);warp=null;spawn('daoplate',tones[5]);return 'close'
    }
    const i=Number(cmd.slice(4)),o=seals[i];
    if(!o||!Relics.can(o[2]))return 'Chưa đủ cảnh giới';
    if(d.cool>0)return 'Trận bàn đang hồi';
    if(i===5&&(hero.flying||hero.p[0]>816||hero.floor===null))return 'Đặt khi đứng trên nền cứng ở Thiên Nam, Loạn Tinh Hải hoặc Linh Giới';
    if(i===6&&!Dwelling.home())return 'Chỉ lập Hộ sơn ở động phủ của bạn';
    if(market.player.bag[0]<1||!Gameplay.spendMp(20))return 'Cần 1 huyền thiết và 20 linh lực';
    market.player.bag[0]--;d.cool=12;
    const stamp={i,p:hero.p.slice(),world:scene(),expires:clock+(i===5?120:24),radius:8};
    if(i===5)warp=stamp;else if(i===6)Dwelling.data.defense=180;else field=stamp;
    hero.notice=o[0]+' · '+o[1];hero.noticeTime=3;audioCue('swirl',.32);return 'close'
 }
 function tick(h,dt){
    Dwelling.tick(dt);Exchange.tick(dt);
    d.cool=max(0,d.cool-dt);d.poison=max(0,d.poison-dt);
    if(field&&(field.world!==scene()||clock>=field.expires))field=null;
    if(warp&&(warp.world!==scene()||clock>=warp.expires))warp=null;
    if(puff&&(puff.world!==scene()||clock-puff.time>2.2))puff=null;
    if(clock<next)return;next=clock+1;
    if(guarded())Gameplay.healHero(.02,4);
    if(!field||field.i<2)return;
    let n=0;
    for(const e of Gameplay.enemies){
      if(e.sea!==offshore||e.hp<=0||dist(field.p,[e.p[0],e.p[1]-(offshore?oceanSpan:0),e.p[2]])>field.radius)continue;
      if(field.i===2)Gameplay.hitRelic(e,12+Relics.rank());
      if(!e.isBoss&&field.i===3){e.aim=null;Gameplay.hitRelic(e,3,{knock:2})}
      if(field.i===4){e.slow=2.5;if(!e.isBoss)e.stun=max(.81,e.stun)}
      if(++n>=6)break
    }
 }
 function draw(t,h,instance,rune,glow,beam){
    Dwelling.draw(t,h,instance,rune,glow,beam);
    if(puff&&puff.world===scene()){
       const a=(clock-puff.time)/2.2,p=add(puff.p,Z,.65+.34*sin(a*PI));
       instance(puff.id,compose(at(p),RZ(a*6),sc(.93*(1-a*a))),puff.color,.1,47);
       rune('ring',puff.p,X,Y,1.21,t,puff.color,.7);glow(p,1.4,puff.color,.46)
    }
    for(const f of [field,warp]){
      if(!f||f.world!==scene()||dist(f.p,h.p)>100)continue;
      const p=add(f.p,Z,.07),c=tones[f.i],r=f.radius,fade=min(1,f.expires-clock);
      rune('ring',p,X,Y,r,t*.24,c,.8*fade);rune('gua',p,X,Y,r*.78,-t*.21,Gold,.49*fade);
      for(let i=0;i<8;i++){
        const a=PI*i/4,q=add(p,[cos(a),sin(a),0],r);
        const v=add(q,Z,.85+.41*sin(i+t*1.83));
        instance('shard',compose(at(v),RZ(t+i),sc(.19,.19,.56)),c,71.7,3);
        glow(v,.43,c,.57);beam(q,add(q,Z,f.i===1||f.i===4?3.7:1),.11,c,.76*fade)
      }
    }
 }
 const btn=(cmd,label,detail='')=>'<button data-shop="'+cmd+'"><b>'+label+'</b>'+(detail?'<small>'+detail+'</small>':'')+'</button>';
 const nav=parts=>'<div class="baoNav">'+parts.join('')+'</div>';
 const summary=()=>'<div class="fRow"><small>'+(Dwelling.data.deed||'Đan lô · Luyện khí · Trận pháp')+'</small>'+btn('open','Phường thị và động phủ')+'</div>';
 const heats=['Ôn','Vượng','Liệt'];
 function kitchen(){
    const j=d.batch;if(j)art=j.i;
    const [name,what,cost,rank,fire]=recipes[art];
    const choices=j?[]:recipes.map(([n],i)=>btn('recipe'+i,(i===art?'◆ ':'')+n,d.known.includes(i)?'Đã học':Treasury.gateNames[recipes[i][3]]));
    let s=nav(choices)+'<h3>'+name+' Đan · '+Treasury.gateNames[rank]+'</h3><p>'+what+' · '+(cost+Number(fine))+' linh thảo, 12 linh lực</p>';
    if(!d.known.includes(art))return s+btn('learn','Học đan phương · '+(4+3*art)+' linh thạch');
    s+='<p>Hỏa quyết　'+fire.map(i=>heats[i]).join(' → ')+'　·　'+(j?'Nhịp '+(j.step+1)+' / 3':'Đan lô cấp '+d.kiln+' · Tay nghề '+d.skill+' / 30')+'</p>';
    if(j)return s+nav(heats.map((t,i)=>btn('heat'+i,t)));
    const q=d.pills[art];return s+nav([btn('boil','Khai lò'),btn('fine',fine?'Dùng thường':'Tuyển dược','Tốn thêm 1 linh thảo'),btn('kiln','Nâng lò','1 tinh thiết · 9 linh thạch'),btn('take'+art,'Dùng một viên','Phẩm I, II, III · '+q.join(' / '))])
 }
 function smith(){
    const o=Relics.current();
    return '<h3>'+(o?.name||'Chưa đeo pháp bảo')+'</h3><p>Rèn pháp bảo trong Tàng Bảo Các. Mỗi món giữ một dấu. Khắc dấu mới thay dấu cũ.</p>'+
       nav([btn('refine','Tinh luyện','2 thiết · 10 linh lực'),btn('repair','Sửa pháp bảo','6 linh thạch'),btn('raise','Bồi dưỡng','Pháp bảo bản mệnh')])+
       (Expedition.state.sand?btn('sand','Luyện tinh sa · Còn '+Expedition.state.sand,'Dùng 1 tinh sa · Bản mệnh +2 bồi dưỡng và đầy độ bền'):'')+
       (o?nav(['Uy lực +18%','Giáp +6,5%','Hồi linh lực +20%'].map((t,i)=>btn('engrave'+(i+1),(d.etch[o.id]===i+1?'◆ ':'')+skills[i+1],t)))+'<small>Chi phí khắc · 1 tinh thiết và 15 linh lực</small>':'')
 }
 function matrix(){
    return '<p>Đặt một trận tại chỗ bằng 1 huyền thiết và 20 linh lực. Trận chiến đấu kéo dài 24 giây, bán kính 8 m. Rời vùng sẽ mất trận tạm thời.</p>'+
      '<div class="fGrid">'+seals.map(([n,m,g],i)=>btn('seal'+i,n,Treasury.gateNames[g]+' · '+m)).join('')+'</div>'+
      (warp?btn('return','Truyền tống về trận'):'')+'<p>Hồi trận '+ceil(d.cool)+' s · Hộ sơn '+ceil(Dwelling.data.defense)+' s</p>'
 }
 const tabs=['Phường thị','Đan phòng','Xưởng rèn','Trận pháp','Động phủ','Khách thương'];
 function select(){tab=0;note='';fine=false}
 function panel(){
    const a=market.player;
    return nav((Dwelling.data.sect?[...tabs,'Hội đường']:tabs).map((n,i)=>btn('tab'+i,(i===tab?'◆ ':'')+n)).concat(btn('back','Đạo lộ')))+
      '<small>'+a.money+' linh thạch · '+a.bag[0]+' huyền thiết · '+d.ingot+' tinh thiết · '+a.bag[1]+' linh thảo · '+a.bag[2]+' đan · '+floor(Gameplay.mp)+' linh lực</small>'+
      (note?'<p class="fMail" role="status">'+note+'</p>':'')+[()=>Exchange.panel(btn,nav),kitchen,smith,matrix,()=>Dwelling.panel(btn,nav),()=>Caravans.panel(btn,nav),()=>Council.panel(btn,nav)][tab]()
 }
 function handle(cmd){
    if(cmd==='open'){select();return}
    if(cmd==='back')return cmd;
    if(cmd.startsWith('tab')){tab=+cmd[3];note='';return}
    if(Fate.data.step<3){note='Giao thuốc ở Thanh Khê trước';return}
    const result=[Exchange.handle,brew,craft,form,Dwelling.handle,Caravans.handle,Council.handle][tab](cmd);
    if(['close','guide','retreat'].includes(result)){savePath();return result}
    note=result||'';savePath()
 }
 return {data:d,restore,draw,tick,panel,summary,select,handle,etching,defend,bonus,get field(){return field},get warp(){return warp}}
})();
