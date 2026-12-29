const Frontier=(()=>{
 const {abs,hypot,sin,cos,min,max,floor,PI}=Math;
 const {edge,sites,height,region:zone}=RangeLand,{actors,marks}=Provinces;
 const id=Fate.key('LacVanTong.east.v1'),store={seen:{},visit:{},done:{},take:{},cool:{},opt:{}};
 try{Object.assign(store,JSON.parse(localStorage.getItem(id)))}catch{}
 const opt=store.opt;
 let loaded=false,loading=null,target=null,near=null,idx=-1,grid='',nextCheck=0,portalAt=-99,missed=false;
 function save(){
    try{localStorage.setItem(id,JSON.stringify(store))}catch(e){missed=true}
 }
 function ready(){
   if(!loading)loading=EastView.ready().then(()=>{loaded=true}).catch(e=>{loading=null;throw e});
   return loading
 }
 function notice(msg){hero.notice=msg+(missed?' · Chỉ lưu trong phiên':'');hero.noticeTime=3.4}
 const gone=i=>store.cool[i]>Date.now();
 const light=()=>clock*.0097-1.64;
 const day=t=>.055+.925*RangeLand.s(.15,-.65,cos(t*.0097-1.64));
 const sun=()=>film||lightMode?[-.789,.512,.324]:unit([sin(light()),.52,.34+.44*cos(light())]);
 const skies=['Trong','Mây','Mưa','Sương','Giông','Gió','Tuyết'];
 const skiesByZone=[
   [0,1,3,0,2,0,1,0,4,0],[0,1,5,0,2,3,1,0,4,0],[0,5,0,0,1,5,0,2,5,0],
   [0,5,0,3,0,5,2,0,1,0],[0,1,3,5,0,4,1,0,2,0],[0,1,2,0,1,0,3,0,2,0],
   [0,1,0,2,0,1,0,0,4,0],[0,0,1,2,0,1,0,0,4,0],[0,1,6,3,0,6,0,1,3,0],
   [3,1,4,0,3,1,0,6,3,0],[0,1,3,6,0,2,0,1,6,0],[0,0,5,0,4,5,0,1,0,0],
   [0,1,0,3,0,1,2,0,4,0],[0,1,4,0,5,1,2,0,4,0],[1,3,0,6,1,0,1,0,3,1]
 ];
 const humidity=[0,.14,.59,1,.75,.05,.45],coverages=[0,1,.98,.83,1.46,.24,.62];
 function belt(){return idx>=0?idx:offshore&&hero?.p[1]>305?14:offshore||atSea()?13:12}
 function forecast(shift=0){return skiesByZone[belt()][(floor(clock/58)+shift+10)%10]}
 function transition(list){
    if(opt.weather>=0)return list[opt.weather];
    const a=RangeLand.s(0,5,clock%58),b=list[forecast(-1)];return b+(list[forecast()]-b)*a
 }
 function climate(){
    if(film)return [0,0,1,0];
    return [transition(humidity),weather()===4?max(0,cos(clock*1.1))**125:0,transition([1,1.12,1.41,.6,1.82,2.3,1.16]),weather()]
 }
 function weather(){
   if(opt.weather>=0)return opt.weather;
   return forecast()
 }
 function cover(){return transition(coverages)*(opt.clouds??1)}
 function draw(eye,fx,aspect,tone){
   if(!loaded||eye[0]<170)return;
   const q=chosenQuality,w=weather(),wet=climate()[0];
   EastView.draw(eye,fx,aspect,tone,{q,wet,clouds:(opt.clouds??1)*(.67+.26*wet),water:opt.water??1,storm:w===4?max(0,cos(clock*1.1))**95:0,sun:sun(),gust:climate()[2]*strength,grade:opt.grade??1,shadow:opt.shadow??(q!==0),grass:opt.grass??[.15,.55,1,1.55][q],distance:[391,652,826,1070][q]*(opt.distance??1)*max(.78,landZoom)})
 }
 const tags=['dong-linh','bien-canh','mo-lan','thanh-dien','thien-mon','ngoai-thanh','hoang-thanh','dai-tan','thien-van','bi-canh','linh-thu','vo-danh'];
 function setPosition(x,y,z,tilt){
   offshore=false;previousZone=0;
   const p=[x,y,z];
   Object.assign(hero,{p,viewZ:z,origin:p.slice(),yaw:0,heading:0,zoom:9,air:1,flying:true,launch:0,drop:false,tilt,attack:-1,blink:-1,floor:surface(x,y,z)});
   near=null;idx=-1;nextCheck=0;lastMap=-Infinity;stopMovement();redraw()
 }
 function preview(i){
   const [,x,y,z]=sites[i],dist=i===8?177:i===7?143:i===6?175:99;
   setPosition(x+(i===8?38:i===2?22:i===7?12:0),y-dist,z+(i===8?119:i===7?73:i===6?78:45),i===8?.239:.385);
   hero.yaw=hero.heading=i===2?.15:i===8?.133:i===7?.076:0;
   region();notice(sites[i][0]+' · F2 mở bản đồ')
 }
 function region(){
   const k=zone(hero.p[0],latitude());
   if(k!==idx){idx=k;nextCheck=0}
   const label=Orders.placeName(hero.p[0],latitude())||sites[k][0]+' · '+skies[weather()]+' · '+sites[k][4]+'◆';
   if($('#here').textContent!==label)$('#here').textContent=label
 }
 function bearing(){const lat=latitude(),dx=target.x-hero.p[0],dy=target.y-lat;return {dx,dy,lat,d:hypot(dx,dy)}}
 function aim(){
   if(!target||!gameReady())return;
   const {dx,dy}=bearing();
   hero.yaw=Math.atan2(-dx,dy);hero.tilt=.094;hero.drop=false;
   notice(target.name+' · X mở cánh · E lên cao · Shift tăng tốc');lastMap=-Infinity;redraw()
 }
 function track(m){target=m;lastMap=-Infinity}
 function guide(m){track(m);aim()}
 function cancel(){target=null;near=null;idx=-1;nextCheck=0;if(prompt)prompt.hidden=true}
 const hp=new Map(),struck=new WeakSet();
 function award(m){
   store.cool[m.id]=Date.now()+((m.type==='boss'||m.type==='coffer')?600:120)*1000;
   const p=market.player;
   let message;
   if(m.type==='crystal'||m.type==='herb'){
     const k=+(m.type==='herb');p.bag[k]++;message='+1 '+wares[k]
   }else{let n=m.type==='boss'?32:15;p.money+=n;message='+'+n+' linh thạch'}
   if(m.quest!=null&&store.take[m.index]&&!store.done[m.index]){
      store.done[m.index]=1;p.money+=18;learn(18);message+=' · Hoàn thành '+sites[m.index][0]+' · +18 linh thạch';target=null
   }
   save();savePath();notice(message);near=null;nextCheck=0
 }
 let slashAt=-1,arrayAt=-1;
 function battle(h){
   for(const m of marks){
     if(m.type!=='boss'||gone(m.id))continue;
     const dx=m.x-h.p[0],dy=m.y-h.p[1],d=hypot(dx,dy,m.z-h.p[2]);
     if(d>48)continue;
     let hits=0;
     if(h.cast>=2&&arrayAt!==h.from&&d<21){arrayAt=h.from;hits=4}
     if(h.attack>=.19&&h.attack<.6&&slashAt!==h.cutPos&&d<6&&dy*cos(h.cutYaw)-dx*sin(h.cutYaw)>0){hits++;slashAt=h.cutPos}
     for(const a of h.arts||[]){
       if(a.i>=4||struck.has(a)||clock-a.start<.74||a.end<clock)continue;
       if(hypot(a.target[0]-m.x,a.target[1]-m.y,a.target[2]-m.z)<10){struck.add(a);hits+=2}
     }
     if(typeof Races!=='undefined'&&Races.activeSkill&&d<22&&!struck.has(Races.activeSkill)){
       struck.add(Races.activeSkill);hits+=Races.activeSkill.id==='than'?2:1
     }
     if(Fate.mode)hits+=Relics.bossHit([m.x,m.y,m.z],struck);
     if(hits){
        if(d<4.3)KiemTu.impact(h);
        const n=(hp.get(m.id)??sites[m.index][4])-hits;
        if(n<=0){hp.delete(m.id);award(m)}else{hp.set(m.id,n);notice(m.name+' · Còn '+n+' tầng hộ thể')}
     }
   }
 }
 function action(){
    if(!near||film||hero.cast>=0||hero.p[0]<edge)return false;
    const m=near,p=market.player;
    if(hypot(m.x-hero.p[0],m.y-latitude(),m.z-hero.p[2])>6||gone(m.id))return false;
    if(m.type==='guide'){
      const goal=marks.find(v=>v.quest===m.index);
      if(store.done[m.index])notice(m.name+' · Đa tạ đạo hữu đã ra tay!');
      else{store.take[m.index]=1;save();guide(goal);notice(sites[m.index][5]+' · '+goal.name+(gone(goal.id)?' đang hồi phục':''))}
    }else if(m.type==='boss')notice('Chém ở gần hoặc ngắm cách 18 m và dùng phím 2–5')
    else if(m.type==='shop'){
      const i=m.item;
      if(p.money<priceAsk[i])notice('Không đủ linh thạch');
      else{p.money-=priceAsk[i];p.bag[i]++;savePath();notice('Đã mua '+wares[i]+' · Còn '+p.money+' linh thạch')}
    }else if(m.type==='portal'){
      const gates=marks.filter(a=>a.type==='portal'&&store.visit[a.id]);
      if(gates.length<2)notice('Hãy khám phá thêm một trận khác rồi quay lại');
      else{const q=gates[(gates.indexOf(m)+1)%gates.length];portalAt=clock;setPosition(q.x,q.y,q.z+1,.17);notice('Truyền tống · '+sites[q.index][0]);target=null}
    }else award(m);
    redraw();return true
 }
 function tick(h,dt){
   const x=h.p[0],y=latitude();
   if(x>200&&!loading&&clock>=retry){retry=clock+9;ready().catch(()=>notice('Đang nối lại đường truyền Đông Lĩnh'))}
   if(x>170)lastEast=clock;
   if(loaded&&x<155&&clock-lastEast>38){EastView.release();loaded=false;loading=null}
   if(x>=edge)battle(h);
   if(clock<nextCheck)return;
   nextCheck=clock+.13;
   if(x<edge){near=null;idx=-1;prompt.hidden=true}
   const key=floor(x/320)+','+floor(y/320);
   let dirty=false;
   if(grid!==key){grid=key;if(!store.seen[key]){store.seen[key]=1;dirty=true}}
   if(target&&(target.quest?hypot(bearing().d,target.z-h.p[2])<3.9:bearing().d<6&&(!target.cat||abs(target.z-h.p[2])<5))){notice('Đã tới '+target.name);target=null;lastMap=-Infinity}
   if(x>=edge){
     region();let dist=5.7;near=null;
     for(const m of marks){
       const d=hypot(m.x-x,m.y-y,m.z-h.p[2]);
       if(d<75&&!store.visit[m.id]&&m.type!=='portal'||d<9&&m.type==='portal'&&!store.visit[m.id]){store.visit[m.id]=1;dirty=true}
       if(d<dist&&!gone(m.id)){dist=d;near=m}
     }
     prompt.hidden=!near||h.cast>=0;
     if(near){
       const i=near.item;
       const label=near.name+(i!=null?' · Mua '+wares[i]+' ('+priceAsk[i]+' ◇)':near.type==='guide'?' · '+sites[near.index][5]:near.type==='portal'?' · Tới trận kế tiếp':'');
       if(prompt.textContent!=='L  '+label)prompt.textContent='L  '+label
     }
   }
   if(dirty)save()
 }
 let retry=0,lastEast=0;
 function animals(x,y,queue,eyeHeight){
   for(const a of actors){
      if(a.type==='boss'&&Familiars.stats.ready&&hypot(a.x-x,a.y-y,a.z-eyeHeight)<=217)continue;
      if(a.model==='person'||gone(a.id)||hypot(a.x-x,a.y-y)>257)continue;
      const b=clock*.37+a.x,u=a.x+(a.walk?7*cos(b):0),v=a.y+(a.walk?7*sin(b):0),z=a.walk?height(u,v):a.z,s=a.size;
      queue(a.model,u,v,z+.035*sin(b*19),s,a.walk?b:Math.atan2(a.x-hero.p[0],hero.p[1]-a.y),s,s*(1+.017*sin(b*7)))
   }
 }
 // Local detail around pre-existing landmarks. Reuse the pooled petal, leaf,
 // ripple, glyph and glint meshes rather than loading an extra province.
 function detail(t,h,eye,instance,glow,rune,beam,level){
   const q=chosenQuality;
   if(!q||level<.05||h.p[0]>=edge)return;
   const [x,y,z]=h.p;
   if(offshore){
     if(y>307&&y<783&&z>242){
       const sun=[1,.793,.365];
       for(let j=0;j<8*q;j++){
         const a=j*2.4,r=18+5*(j%4);
         const p=[cos(a)*r,Math.floor(y/60)*60+66+sin(a)*46,306+3*cos(a*2)];
         if(!visible([...p,4,4,104],0,false))continue;
         const f=.5+.5*cos(t*.89+j);
         beam(p,add(p,Z,102),.07+f*.059,sun,(.21+.18*f)*level);
         glow(add(p,Z,93-((t*4+j*16)%90)),.274,sun,level*.88,true)
       }
     }
     return
   }
   if(hypot(x+96,y+39,z-13)<69){
     for(let j=0;j<20;j++){
       const a=j*2.399,r=7+sin(j*41)*3;
       const p=[-96+cos(a)*r,-39+sin(a)*r,13.078+.035*sin(1.71*t+j)];
       if(!visible([...p,1,1,2],0,false))continue;
       const size=.24+.158*(1+sin(j*7));
       const root=compose(at(p),RZ(.19*cos(.5*t+j)),sc(size));
       for(let i=0;i<6;i++)instance('windLeaf',compose(root,RZ(i*1.047),RX(-1.26),sc(1.819,1,1)),[.176,.521,.312],.93,3);
       const tip=place(root,0,0,.289);
       for(let i=0;i<9;i++)instance('windLeaf',compose(root,at([0,0,.29]),RZ(i*2.4),RX(-.896+i*.1),sc(.74)),i>5?[1,.97,.79]:[1,.471,.625],.91,3);
       glow(tip,.219,[1,.79,.256],.41+.16*sin(t+j));
       if(j%3===1)rune('ring',p,X,Y,.5+(t*.46+j*.72)%1,t*.17,Mint,.167*level);
     }
   }
   if(hypot(x,y+60,z-7)<51||hypot(x,y+278,z+49)<67){
     for(let j=0;j<9*q*level;j++){
        let a=j*2.39+t*.113,k=(t*.115+.618*j)%1;
        const p=[cos(a)*18+6*sin(k*4),y< -157?-278+13*sin(a*2):-60+18*sin(a*1.84),(y< -157?-51:4.3)+10*(1-k)];
        instance('windLeaf',compose(at(p),RZ(a+t*1.94),RX(t+j),sc(.135)),j%2?[1,.596,.654]:[1,.784,.386],.84*sin(k*3.14),3)
     }
   }
 }
 function people(t,h,eye,instance,glow,rune,beam){
   const [x,y,z]=h.p,level=opt.fx??[.34,.67,1,1.2][chosenQuality];
   detail(t,h,eye,instance,glow,rune,beam,level);
   const w=weather(),rain=w===2||w===4,gust=climate()[2];
   if(rain||w===6||idx===2||idx===7||idx===8||w===5||(!offshore&&idx<0&&night>.65)){
      for(let j=0;j<(rain?118:46)*level;j++){
        let a=j*13.23,u=floor(x/18)*18+22*sin(a)+4*cos(t+a),v=floor(y/19)*19+26*cos(a*3.1)+5*sin(t+a);
        const p=[u,v,z+19-((rain?t*21:t*1.2)+j*17)%23];
        if(rain)beam(p,add(p,[.18*gust,.05,-1.2],1),.018,W,.28);
        else if(w!==6&&chosenQuality>0&&j%3===0&&(idx===7||idx===8||w===5)){
           const pink=idx===7||idx===8;
           instance('windLeaf',compose(at(p),RZ(a+t*gust),RX(1.93*sin(t+a)),sc(pink?.134:.19)),pink?[1,.65,.74]:[.69,.69,.256],.84,3)
        }else glow(p,.09,idx===7?[1,.52,.58]:w===6?W:night>.65?[.98,1,.51]:Gold,.69,true)
      }
   }
   if(!loaded||h.p[0]<edge||offshore)return;
   for(const a of actors){
      if(a.model!=='person'||hypot(a.x-x,a.y-y,a.z-z)>95)continue;
      let q=t*.41+a.x*.73,u=a.x+(a.walk?2.7*cos(q):0),v=a.y+(a.walk?2.7*sin(q):0);
      const m=compose(at([u,v,a.z+.042+.023*sin(q*15)]),RZ(a.walk?q:Math.atan2(u-x,y-v)));
      const color=a.type==='shop'?[.78,.31,.17]:a.walk?[.175,.38,.55]:[.24,.58,.47];
      const body=(id,M)=>instance(id,M,color,0,10);
      for(const id of ['sectbody','sectgold','secthead'])body(id,m);
      for(const s of [-1,1]){
         const w=a.walk?.36*s*sin(q*15):0;
         body('sectarm',compose(m,at([s*.201,0,1.434]),RY(-s*.31),RX(.17+w)));
         body('sectfoot',compose(m,at([.103*s,w*.52,0])))
      }
   }
   for(const m of marks){
     if(gone(m.id)||m.type==='portal'||hypot(x-m.x,y-m.y,z-m.z)>70)continue;
     const c=m.type==='boss'?[1,.23,.096]:m.type==='guide'?Gold:Mint;
     let p=[m.x,m.y,m.z+(m.type==='boss'?6:2.58)+.21*sin(t*2.2+m.y)];
     glow(p,.67,c,.7);rune('ring',p,eyeRight(),up,.17,t,c,1);
     if(m.type==='boss')rune('sigil',[m.x,m.y,m.z+.25],X,Y,5,t*.23,c,.86)
   }
   for(const a of Provinces.fx){
      let p=[a.x,a.y,a.z+.12];if(hypot(x-a.x,y-a.y,z-a.z)>328)continue;
      const flash=Math.max(0,1-(clock-portalAt)/2),r=a.type?5.5:21;
      rune('sigil',p,X,Y,r,t*.23,Mint,.84);
      rune('fret',add(p,Z,.16),X,Y,r*1.22,-t*.17,Gold,.93);
      rune('ring',add(p,Z,1.74+sin(t)),X,Y,r*.88,-t*.39,Jade,.71);
      beam(p,add(p,Z,21),r*.52,Mint,.14+.66*flash);
      for(let j=0;j<23*level;j++){
        const v=j*2.41+.6*t;
        glow(sum(p,[r*cos(v),r*sin(v),(t*2+j*13)%10]),.16+flash*.3,j%2?Mint:Gold,.83,true)
      }
   }

 }
 function eyeRight(){return right}
 let prompt;
 function start(){
   prompt=document.createElement('button');prompt.id='eastPrompt';prompt.hidden=true;prompt.onclick=action;$('#hud').append(prompt);
   Orders.install();install();recommend(0);
   const params=new URLSearchParams(location.search);
   const school=Orders.groups.find(o=>o.key===params.get('mon'));
   if(school){
     const mode=params.get('den');
     const spawn=()=>{
       const p=mode==='boss'?school.arena:mode==='tong-chu'?school.summit:school.gate;
       const sea=p.y>4202&&p.x<edge;
       let back=mode==='boss'?10:mode==='tong-chu'?5:0;
       const y=p.y-(sea?oceanSpan:0)-back;
       setPosition(p.x,y,p.z+.15,mode==='boss'?.155:-.08);
       offshore=sea;hero.floor=surface(p.x,y,p.z+.45);
       if(hero.floor!=null&&abs(hero.floor-p.z)<.4){
         hero.p[2]=hero.viewZ=hero.floor+.021;hero.flying=false;hero.air=0
       }
       if(p.x>=edge)region();
       notice(school.name+' · '+(mode==='boss'?'L khiêu chiến linh thú':mode==='tong-chu'?'L thỉnh giáo tông chủ':'Lên thang gặp tông chủ · F2 mở bản đồ'));
       lastMap=-Infinity;redraw()
     };
     if(school.gate.x>=edge)ready().then(spawn).catch(()=>notice('Không tải được bản đồ miền đông'));else spawn();
     return
   }
   const i=tags.indexOf(new URLSearchParams(location.search).get('vung'));
   if(i>=0)ready().then(()=>preview(i)).catch(()=>notice('Không tải được bản đồ miền đông'))
 }
 const ink={boss:'#ff816a',crystal:'#81e8ff',coffer:'#ffc151',guide:'#ffda8a',herb:'#92f2a2',portal:'#c3a5ff',shop:'#fff3cc'};
 const locations=sites.map(([name,x,y,z,level],i)=>({name,x,y,z,level,i})).concat([{name:'Lạc Vân Tông',x:34,y:-135,level:1,i:12},{name:'Loạn Tinh Hải',x:0,y:5100,level:4,i:13}]);
 let dialog,map,info,go,base,choice,scale,cx,cy,w,h,points,drag,filter;
 function directory(key){
    filter.value=key;
    const nav=$('#destinations');nav.replaceChildren();
    const legend=dialog.querySelector('.legend');
    if(!legend.dataset.base)legend.dataset.base=legend.innerHTML;
    if(key==='sites')legend.innerHTML=legend.dataset.base;
    else legend.textContent=Orders.symbols[key]+'  '+Orders.headings[key]+(key==='boss'?'   ·   '+Orders.wins+'/'+Orders.groups.length+' ấn   ·   L khiêu chiến':key==='masters'?'   ·   L thỉnh giáo':key==='caves'?'   ·   K nhập định':key==='sects'?'   ·   Lối lên chính điện':'   ·   L luận đạo');
    const pool=key==='sites'?locations:Orders.places.filter(p=>p.cat===key);
    for(const p of pool){
      const b=document.createElement('button');b.place=p;
      const label=document.createElement('span'),note=document.createElement('small');
      label.textContent=p.name;note.textContent=Orders.badge(p);b.append(label,note);
      b.onclick=()=>{choose(p);cx=p.x;cy=p.y;scale=Math.max(scale,p.cat?Math.min(2.1,w/288):.85);paint()};nav.append(b)
    }
    nav.scrollTop=nav.scrollLeft=0
 }
 function install(){
   const panel=$('#fine');Familiars.install(panel);
   for(const [key,title,values] of [
     ['resolution','Độ phân giải',[.6,.8,1,1.1]],['distance','Tầm nhìn',[.72,.9,1,1.18]],['shadow','Bóng đổ',[0,1]],
     ['grass','Mật độ cỏ',[0,.35,1,1.5]],['water','Sóng nước',[0,.5,1]],['clouds','Mây',[0,.55,1]],
     ['fx','Hạt sáng',[0,.4,1]],['grade','Hậu kỳ',[0,1]],['weather','Thời tiết',skies.map((_,i)=>i)]
   ]){
     const label=document.createElement('label'),s=document.createElement('select');
     label.textContent=title;s.add(new Option('Tự động',''));
     for(let v of values)s.add(new Option(key==='weather'?skies[v]:[0,1].includes(v)&&values.length===2?(v?'Bật':'Tắt'):Math.round(v*100)+'%',v));
     s.value=opt[key]??'';s.id='east-'+key;
     s.onchange=()=>{if(s.value==='')delete opt[key];else opt[key]=Number(s.value);save();describeQuality();redraw()};
     label.append(s);panel.append(label)
   }
   dialog=document.createElement('dialog');dialog.id='explore';
   dialog.innerHTML=`<header><h2>Đại thế giới</h2><select id="lineageFilter" aria-label="Loại địa điểm"></select><span id="geo"></span><button aria-label="Đóng" id="fold">×</button></header>
    <div class="spread"><div class="sheet"><canvas id="survey" aria-label="Bản đồ đại thế giới"></canvas>
    <div class="zoomers"><button id="closer" aria-label="Phóng to">+</button><button id="further" aria-label="Thu nhỏ">−</button><button id="locate">Vị trí</button><button id="full">Toàn cảnh</button></div>
    <div class="legend"> <b>◆</b> Địa danh　<em>✦</em> Boss　<i>●</i> Vật phẩm　<span>◎</span> Trận　<b>!</b> Nhiệm vụ</div></div>
    <nav id="destinations" aria-label="Chọn vùng"></nav></div>
    <footer><div><strong id="province"></strong><small id="brief"></small></div><button id="abort">Bỏ mốc</button><button id="follow">Dẫn đường</button></footer>`;
   document.body.append(dialog);map=$('#survey');info=$('#province');go=$('#follow');
   filter=$('#lineageFilter');
   for(const [k,v] of Object.entries(Orders.headings))filter.add(new Option(v,k));
   filter.onchange=()=>{
     directory(filter.value);
     let p=[...$('#destinations').children].map(b=>b.place).sort((a,b)=>
       hypot(a.x-hero.p[0],a.y-latitude())-hypot(b.x-hero.p[0],b.y-latitude()))[0];
     choose(p);fit()
   };
   directory('sites');
   $('#eastButton').onclick=open;
   const btn=document.createElement('button');btn.textContent='Đại thế giới';btn.title='Bản đồ đại thế giới · F2';btn.id='eastMap';btn.onclick=open;$('#compass').append(btn);
   $('#full').onclick=fit;$('#fold').onclick=()=>dialog.close();$('#locate').onclick=()=>{cx=hero.p[0];cy=latitude();scale=1.17;paint()};
   $('#closer').onclick=()=>zoom(1.72);$('#further').onclick=()=>zoom(.58);
   $('#abort').onclick=()=>{target=null;lastMap=-Infinity;dialog.close()};
   go.onclick=()=>{dialog.close();guide(choice)};
   map.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.28:.78,e.offsetX,e.offsetY)};
   map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY,cx,cy]};
   map.onpointermove=e=>{if(!drag)return;cx=drag[2]+(drag[0]-e.offsetX)/scale;cy=drag[3]+(e.offsetY-drag[1])/scale;paint()};
   map.onpointerup=e=>{
     if(drag&&hypot(drag[0]-e.offsetX,drag[1]-e.offsetY)<6){
       const x=cx+(e.offsetX-w/2)/scale,y=cy-(e.offsetY-h/2)/scale;
       let a=points.map(o=>[hypot(x-o.x,y-o.y)*scale,o]).sort((a,b)=>a[0]-b[0])[0];
       if(a&&a[0]<16){if(a[1].cat&&a[1].cat!==filter.value)directory(a[1].cat);choose(a[1])}
       else if(x>=edge&&x<=11800&&y>=-1900&&y<=7350||abs(x)<840&&y>=-900&&y<=6000)choose({name:'Mốc tự chọn',x,y});
       paint()
     }
     drag=null
   };
   map.onpointercancel=()=>drag=null;
   window.addEventListener('resize',()=>{if(dialog.open)fit()});
   window.addEventListener('keydown',e=>{
     if(dialog.open){
       e.stopImmediatePropagation();
       if(e.code==='F2'||e.code==='KeyM'){e.preventDefault();dialog.close()}
     }else if(e.code==='F2'&&!Journal.open&&readyToOpen()){e.preventDefault();e.stopImmediatePropagation();open()}
   },true)
 }
 function readyToOpen(){return !!hero&&!!prompt&&!Spirit.active&&!Spirit.open&&!Spirit.busy}
 function choose(o){
   choice=o;
   info.textContent=o.name+(o.level?'  ·  Nguy hiểm '+o.level+'/6':'');
   const seen=o.i!=null&&store.done[o.i];
   if(o.cat)info.textContent=o.name+'  ·  '+o.detail;
   $('#brief').textContent=(o.cat==='boss'?'Ấn linh thú '+Orders.wins+'/'+Orders.groups.length+'  ·  ':'')+(seen?'Đã hoàn tất  ·  ':sites[o.i]?sites[o.i][5]+'  ·  ':'')+Math.round(hypot(hero.p[0]-o.x,latitude()-o.y))+' m'+(o.z!=null?'  ·  Cao '+Math.round(o.z)+' m':'');
   [...$('#destinations').children].forEach(b=>b.classList.toggle('selected',b.place===o))
 }
 function open(){
   if(Spirit.active||Spirit.busy)return Spirit.book();
   if(!hero)return;
   if(film)resumeRoam();
   if($('#atlas').open)closeAtlas();
   stopMovement();hidePanel();if(!bookPanel.hidden)toggleLedger(false);
   Provinces.init();dialog.showModal();
   $('#geo').textContent=Math.round(hero.p[0])+' Đ   /   '+Math.round(latitude())+' B';
   directory(target?.cat||'sites');
   choose(target||locations[idx<0?0:idx]);fit()
 }
 function fit(){w=map.clientWidth;h=map.clientHeight;scale=min((w-32)/12800,(h-42)/9400);cx=5440;cy=2440;paint()}
 function zoom(k,x=w*.5,y=h*.5){
    const a=scale;scale=min(4.5,max(.012,scale*k));
    cx+=(x-w/2)*(1/a-1/scale);cy-=(y-h/2)*(1/a-1/scale);paint()
 }
 function terrainMap(){
    if(base)return base;
    base=document.createElement('canvas');base.width=370;base.height=309;
    const g=base.getContext('2d'),img=g.createImageData(370,309);
    let j=0;
    for(let b=0;b<309;b++){
       let last=0;
       for(let a=0;a<370;a++){
          const x=edge+30*a,y=7350-30*b,[z,,v,water]=RangeLand.sample(x,y);
          let light=max(.55,min(1.46,.89+(z-last)*.014+z*.0012));
          const rock=z>=115,plain=v>.33;
          let c=water?[31,96,110]:rock?[106,135,136]:plain?[157,134,77]:[66,118,94];
          for(let k of c)img.data[j++]=k*light;
          img.data[j++]=255;last=z
       }
    }
    g.putImageData(img,0,0);return base
 }
 function line(g,list,c,n,pattern=[]){
   g.beginPath();for(const [a,b] of list)g.lineTo(a,-b);g.strokeStyle=c;g.lineWidth=n;g.setLineDash(pattern);g.stroke();g.setLineDash([])
 }
 function routes(g,s){
   for(const road of RangeLand.roads)line(g,road,'#f6d399ba',max(2,1.38/s),[5/s,4/s]);
   line(g,[[34,-135],[952,-136]],'#f8d894',1.48/s,[4/s,3/s]);
   line(g,[[34,-135],[0,5100]],'#8fdfea',1.6/s,[3/s,5/s]);
   line(g,[[7656,1196],[7656,1478]],'#2b798d',27);line(g,[[7832,1196],[7832,1478]],'#2b798d',27);
   const bank=[];for(let y=2128;y<5280;y+=48)bank.push([RangeLand.river(y),y]);line(g,bank,'#5bafbf',max(2/s,37))
 }
 function mini(g,x,y,s,r){
   if(x+r<edge)return;
   g.save();g.fillStyle=idx===2?'#817849':'#376655';g.fillRect(edge,-7350,11000,9250);
   routes(g,s);
   footprints(g,x,y,r);
   for(const m of marks)if(!gone(m.id)&&hypot(m.x-x,m.y-y)<r){
      g.fillStyle=ink[m.type];g.beginPath();g.arc(m.x,-m.y,(m.type==='boss'?3.6:2.35)/s,0,2*PI);g.fill()
   }
   g.restore()
 }
 function footprints(g,x,y,r){
   Provinces.scan(x,y,r+28,o=>{
     if(!['court','villa','inn','jade','yurt','wall','span','arch','watch','pavilion','isle','ropeway','stair','altar'].includes(o.id))return;
     g.save();g.translate(o.x,-o.y);g.rotate(-o.a);g.fillStyle=o.id==='isle'?'#94a470':o.id==='court'?'#e3bf61':'#a89a79';
     if(o.id==='isle'){g.beginPath();g.arc(0,0,o.l,0,2*PI);g.fill()}
     else if(o.id==='stair'){g.fillStyle='#f4daac';for(let j=0;j<6;j++)g.fillRect(-5*o.l,-2*j,10*o.l,1.35)}
     else if(['span','ropeway'].includes(o.id))g.fillRect(-20*o.l,-4*o.w,40*o.l,8*o.w);
     else g.fillRect(-5*o.l,-4*o.w,10*o.l,8*o.w);
     g.restore()
   })
 }
 function paint(){
   const ratio=min(devicePixelRatio||1,2);w=map.clientWidth;h=map.clientHeight;
   map.width=w*ratio;map.height=h*ratio;
   let g=map.getContext('2d');g.scale(ratio,ratio);
   const px=x=>w/2+(x-cx)*scale,py=y=>h/2+(cy-y)*scale;
   g.fillStyle='#0a2632';g.fillRect(0,0,w,h);
   g.save();g.translate(px(0),py(0));g.scale(scale,scale);
   g.drawImage(terrainMap(),edge,-7350,11800-edge,9250);
   g.fillStyle='#436861';g.fillRect(-840,-202,1656,1102);g.fillRect(-840,-6000,1656,1798);
   g.fillStyle='#021e32a8';
   for(let x=-3;x<37;x++)for(let y=-6;y<=23;y++){
     if(!store.seen[x+','+y])g.fillRect(320*x,-320*y-320,321,321)
   }
   routes(g,scale);
   if(scale>.39){
     const reach=.52*max(w,h)/scale;
     if(cx+reach>edge)footprints(g,cx,cy,reach);
     if(cx-reach<edge){
       for(const [a,b,r] of keysOfSea){
         g.fillStyle='#70865c';g.beginPath();g.arc(a,-b-oceanSpan,r*.9,0,2*PI);g.fill()
       }
       for(let i=0;i<6;i++){
         const a=Highlands.ascent(i),p=Highlands.sites[i];
         g.fillStyle='#a4af8766';
         for(const [x,y,r] of [[p[1],p[2],48],[p[1],p[2]+89,24],[p[1],p[2]-102,24]]){
           g.beginPath();g.arc(x,-y,r,0,2*PI);g.fill()
         }
         line(g,[[p[1],p[2]-102],[p[1],p[2]-19],[a.x,a.y],[a.x,a.y+80],[p[1],a.y+80]],'#d8c18c',3)
       }
     }
   }
   if(choice)line(g,[[hero.p[0],latitude()],[choice.x,choice.y]],'#f4e7b6c9',1.2/scale,[3/scale,5/scale]);
   g.restore();
   points=[];
   g.textAlign='center';g.shadowColor='#00171d';g.shadowBlur=4;g.lineWidth=3;
   if(scale>.26&&filter.value==='sites')for(let m of marks){
     if(gone(m.id)||!store.visit[m.id]&&m.type!=='guide'&&m!==choice)continue;
     points.push(m);g.fillStyle=ink[m.type];g.font='bold 16px serif';
     g.fillText(({boss:'✦',portal:'◎',guide:'!',shop:'◇'})[m.type]||'•',px(m.x),py(m.y)+4);
     if(scale>1.7){g.font='11px Arial';g.fillText(m.name,px(m.x),py(m.y)-11)}
   }
   const category=filter.value;
   for(const o of Orders.places){
      if(o!==choice&&(category==='sites'?(scale<.29||o.cat==='masters'):category!==o.cat))continue;
      const x=px(o.x),y=py(o.y);
      if(x< -6||x>w+6||y< -6||y>h+6)continue;
      points.push(o);
      g.font='bold 16px serif';g.fillStyle=Orders.colors[o.cat];g.fillText(Orders.symbols[o.cat],x,y+4);
      if(scale>.56||o===choice){
        g.font='bold 12px Georgia,serif';g.strokeStyle='#123236';g.strokeText(o.name,x,y-12);g.fillText(o.name,x,y-12)
      }
   }
   if(category!=='sites'&&scale>.55&&choice.group)for(const p of [choice.group.gate,choice.group.summit,choice.group.arena]){
     if(p.cat===category||hypot(p.x-choice.x,p.y-choice.y)*scale<22)continue;
     points.push(p);
     g.fillStyle=Orders.colors[p.cat];g.font='bold 16px serif';g.fillText(Orders.symbols[p.cat],px(p.x),py(p.y)+5);
     if(scale>1.15){g.font='bold 11px Arial';g.strokeStyle='#123236';g.strokeText(p.name,px(p.x),py(p.y)-11);g.fillText(p.name,px(p.x),py(p.y)-11)}
   }
   if(category==='sites')for(const o of locations){
      points.push(o);
      const x=px(o.x),y=py(o.y);g.fillStyle=choice===o?'#fff5ce':'#f6ca75';g.font='15px serif';
      g.fillText('◆',x,y+5);
      if((w<580||h<345)&&scale<.13&&o!==choice&&![2,4,6,8,12,13].includes(o.i))continue;
      if(o.i===7&&scale<.17&&choice!==o)continue;
      const t=o.i===7?-17:o.i===6||o.i===0?21:o.i===5?18:-13;
      g.font=w<580?'bold 10px Georgia,serif':'bold 12px Georgia,serif';g.strokeStyle='#0e2726';g.strokeText(o.name,x,y+t);g.fillText(o.name,x,y+t)
   }
   g.beginPath();g.arc(px(choice.x),py(choice.y),11,0,PI*2);g.strokeStyle='#ffe6ab';g.lineWidth=1.7;g.stroke();
   g.translate(px(hero.p[0]),py(latitude()));g.rotate(-hero.yaw);
   g.beginPath();g.moveTo(0,-10);g.lineTo(7,7);g.lineTo(0,4);g.lineTo(-7,7);g.closePath();g.fillStyle='#70fff4';g.fill()
 }

 let avg=0,count=0;
 function recommend(fps){
    if(fps>0){avg=avg?avg*.74+.26*fps:fps;count++}
    let q=(navigator.deviceMemory||4)<4||navigator.maxTouchPoints?0:1;
    if(count>=4)q=avg<24?0:avg<41?Math.min(chosenQuality,1):avg>56?Math.min(chosenQuality+1,3):chosenQuality;
    const hint='Gợi ý '+graphicsProfiles[q].label+(count>=4?' · đo trong game':' · theo thiết bị');
    if($('#suggest').textContent!==hint)$('#suggest').textContent=hint
 }
 return {guide,track,climate,weather,get settings(){return opt},recommend,ready,start,tick,preview,action,draw,region,people,animals,mini,cancel,aim,bearing,day,sun,cover,gone,get target(){return target},get resolution(){return opt.resolution??1}}
})();
