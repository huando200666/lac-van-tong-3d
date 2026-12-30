'use strict';
// Regional stock, tenders, NPC budgets and bids all advance on simulation time.
// A paused menu, closing the tab or reloading it does not renew a stall.
const Exchange=(()=>{
 const {min,max,floor,ceil,hypot}=Math;
 const region=['Thiên Nam','Mộ Lan','Đại Tấn','Loạn Tinh Hải','Linh Giới'];
 const titles=['Huyền thiết','Linh thảo','Tụ Khí Đan'];
 const base=[[5,4,13],[7,3,15],[4,6,11],[8,6,14],[6,7,16]];
 const defaults=[6,7,3];
 const d={v:1,elapsed:0,cycle:0,stock:region.map(()=>defaults.slice()),cash:region.map(()=>65),bid:null,order:null,won:0,result:''};
 Object.defineProperty(d,'caravan',{enumerable:true,get:Caravans.save});
 const price=(i,g=local())=>max(3,base[g][i]+floor((defaults[i]-d.stock[g][i])*.7));
 const local=()=>Spirit.active?4:offshore?3:hero.p[0]>4650?2:hero.p[0]>816&&hero.p[1]>2100?1:0;
 const close=(x,y,z,r)=>hypot(hero.p[0]-x,hero.p[1]-y,hero.p[2]-z)<r;
 function stall(){
    if(Spirit.active)return [3,4].map(i=>SpiritLand.sites[i]).find(p=>close(p.x,p.y,p.z,32));
    if(offshore)return close(15,-104,4,86)?{x:15,y:-104,z:4}:null;
    if(nearMarket())return {x:quay[0],y:quay[1],z:quay[2]};
    return Orders.places.find(m=>m.cat==='clans'&&close(m.x,m.y,m.z,38))
 }
 const atStall=()=>!!stall();
 const merchant=()=>{
    const v=nearby();
    return v&&v.life.r.hp>12&&v.life.r.trust>=0?v:null
 };
 function nearby(){
    for(const m of Society.active){
       const a=m.life;if(a?.p&&a.r.known&&a.r.trust>=0&&!a.air&&close(...a.p,9))return m
    }
 }
 const safe=(v,k)=>Number.isFinite(v)?max(0,min(k,floor(v))):0;
 function restore(raw){
    if(!Fate.mode||raw?.v!==1)return;
    d.elapsed=Number.isFinite(raw.elapsed)&&raw.elapsed>=0&&raw.elapsed<90?raw.elapsed:0;
    Caravans.load(raw.caravan,d.elapsed);
    d.cycle=safe(raw.cycle,9999999);d.won=safe(raw.won,99999);
    for(let i=0;i<region.length;i++){
      d.cash[i]=safe(raw.cash?.[i],5000);
      d.stock[i]=defaults.map((n,k)=>safe(raw.stock?.[i]?.[k],18))
    }
    const b=raw.bid,r=raw.order;
    if(b&&safe(b.value,2000)===b.value&&b.value>=10&&b.region===safe(b.region,4)&&b.at===d.cycle){
       // A bid from the previous build always refers to the original commodity.
       if(b.item&&!Treasury.catalog.some(o=>o.id===b.item))throw Error('Missing auction item');
       d.bid={value:b.value,region:b.region,at:b.at,item:b.item||''}
    }
    if(r&&safe(r.good,2)===r.good&&safe(r.region,4)===r.region&&[0,1].includes(r.ready))d.order={good:r.good,region:r.region,ready:r.ready};
    if(typeof raw.result==='string')d.result=raw.result.slice(0,147).replace(/[<>&]/g,'')
 }
 // Every cycle has exactly one lot. A solvent bidder is required for a
 // rival offer. The highest bid is reserved until settlement, including reload.
 const lot=()=>d.cycle%3;
 const lots=['2 viên Tụ Khí Đan','4 huyền thiết và 2 linh thảo','3 viên Tụ Khí Đan'];
 function artifact(){
    if(d.bid)return d.bid.item?Treasury.catalog.find(o=>o.id===d.bid.item):null;
    if(d.cycle%4!==3)return null;
    return Treasury.catalog[(1+floor(d.cycle/4)*7)%Treasury.catalog.length]
 }
 const reserve=()=>artifact()?ceil(artifact().price*.62):[14,18,23][lot()];
 const title=()=>artifact()?.name||lots[lot()];
 function competitor(g){
    const candidates=g===4?Spirit.folk:Orders.groups[[18,2,6,19][g]].roster;
    const o=artifact();
    let best=null,offer=0;
    for(const m of candidates){
       const a=m.life;if(!a||a.r.hp<20)continue;
       if(o&&(o.level>m.rank+1||a.r.treasure===o.id))continue;
       const proposed=min(a.r.cash,reserve()+((a.seed+7*d.cycle)%12));
       if(proposed>=reserve()&&proposed>offer){best=m;offer=proposed}
    }
    return {best,offer}
 }
 function auction(){
    const m=market.player,g=d.bid?.region??d.cycle%5,{best,offer}=competitor(g),lotId=lot();
    const o=artifact();
    if(d.bid&&o&&(Relics.data.items[o.id]||!Relics.can(o.level))){
       m.money+=d.bid.value;d.bid=null;d.result='Đã hoàn tiền vì đã có bảo vật hoặc không đủ cảnh giới';
       return
    }
    const prize=lotId===1?[4,2,0]:[0,0,lotId===0?2:3];
    if(d.bid&&d.bid.value>=offer){
       if(o)Relics.data.items[o.id]={wear:30,feed:0};
       else for(let i=0;i<3;i++)m.bag[i]+=prize[i];
       d.cash[g]=min(5000,d.cash[g]+d.bid.value);d.won++;d.result='Trúng '+title()+(o?' · Mở F8 để trang bị':' · Đã giao vào hành trang')
    }else if(best){
       const r=best.life.r;r.cash-=offer;d.cash[g]=min(5000,d.cash[g]+offer);
       if(o)r.treasure=o.id;
       else if(lotId===1){r.herb=min(24,r.herb+2);r.rep=min(999,r.rep+1)}else r.dan=min(6,r.dan+prize[2]);
       Society.recordLetter(best,'Mua '+title()+' tại hội đấu giá',0);
       if(d.bid){m.money+=d.bid.value;d.result=best.name+' trả '+offer+' linh thạch · Đã hoàn tiền đặt'}
    }
    d.bid=null
 }
 function tick(dt){
    if(Fate.data.step<3)return;
    d.elapsed+=dt;Caravans.tick(d);
    if(d.elapsed<90)return;
    d.elapsed%=90;auction();d.cycle++;
    if(d.order)d.order.ready=1;
    for(let i=0;i<5;i++){
       const k=(d.cycle+i)%3,j=(k+1)%3;
       d.stock[i][k]=min(18,d.stock[i][k]+(k===2?1:2));
       if(d.stock[i][j]>0){d.stock[i][j]--;d.cash[i]=min(5000,d.cash[i]+base[i][j])}
    }
    Caravans.tick(d);savePath()
 }
 function handle(cmd){
    const p=market.player,g=local(),v=atStall()?null:merchant(),stock=d.stock[g];
    if(!v&&!atStall())return 'Hãy tới quầy hoặc đứng gần đạo hữu đã quen đang đi đường';
    if(v){
       const r=v.life.r;
       if(cmd==='buy1'&&r.herb>0&&p.money>=price(1)){
          r.herb--;r.cash+=price(1);p.money-=price(1);p.bag[1]++;
          Society.recordLetter(v,'Bán linh thảo dọc đường',0);return 'Mua từ '+v.name
       }
       if(cmd==='sell1'&&p.bag[1]&&r.cash>=price(1)-2&&r.herb<8){
          r.herb++;r.cash-=price(1)-2;p.money+=price(1)-2;p.bag[1]--;
          Society.recordLetter(v,'Mua thuốc dọc đường',0);return 'Bán cho '+v.name
       }
       return 'Thiếu tiền, thuốc hoặc đạo hữu đã đủ dùng'
    }
    if(cmd==='bid'){
       const o=artifact();
       if(o&&!Relics.can(o.level))return 'Cần '+Treasury.gateNames[o.level]+' để nhận bảo vật';
       if(o&&Relics.data.items[o.id])return 'Đã có bảo vật này';
       const add=d.bid?2:reserve();
       if(d.bid&&d.bid.region!==g)return 'Đã dự hội ở vùng khác';
       if(p.money<add||d.bid?.value>=2000)return 'Chưa đủ tiền hoặc đã đạt trần';
       p.money-=add;d.bid={at:d.cycle,region:g,item:o?.id||'',value:(d.bid?.value||0)+add};return 'Đã giữ tiền dự đấu'
    }
    if(cmd==='receive'){
       if(!d.order?.ready||d.order.region!==g)return 'Hãy đợi sang phiên mới và tới đúng quầy';
       p.bag[d.order.good]++;d.order=null;return 'Đã nhận hàng đặt trước'
    }
    const i=Number(cmd.slice(-1));if(![0,1,2].includes(i))return '';
    const cost=price(i);
    if(cmd==='book'+i){
       if(d.order||p.money<cost+2)return 'Chỉ có thể đặt một món và phải trả trước';
       d.order={region:g,good:i,ready:0};p.money-=cost+2;d.cash[g]+=cost;return 'Đã trả trước · Nhận tại đây từ phiên kế tiếp'
    }
    if(cmd==='buy'+i){
       if(p.money<cost||!stock[i])return 'Hết hàng hoặc thiếu tiền';
       p.money-=cost;stock[i]--;p.bag[i]++;d.cash[g]+=cost;return 'Đã mua '+titles[i]
    }
    if(cmd==='sell'+i){
       if(!p.bag[i]||d.cash[g]<cost-2||stock[i]>=18)return 'Kiểm tra túi đồ, sức mua hoặc kho tại quầy';
       stock[i]++;p.money+=cost-2;p.bag[i]--;d.cash[g]-=cost-2;return 'Đã bán '+titles[i]
    }
 }
 function panel(btn,nav){
    const g=local(),open=atStall(),m=open?null:merchant();
    let s='<h3>'+region[g]+' · Phiên '+(d.cycle+1)+'</h3><small>Còn '+ceil(90-d.elapsed)+' giây trong thế giới · Đóng sổ để thời gian tiếp tục.</small>';
    if(!open&&!m)return s+'<p>Đến bên quầy Thanh Khê, một gia tộc, bến Thiên Tinh Thành, hai phường thị Thiên Uyên hoặc gặp đạo hữu đã quen trên đường.</p>';
    if(m)return s+'<p>'+m.name+' mang '+m.life.r.herb+' linh thảo và '+m.life.r.cash+' linh thạch.</p>'+nav([btn('buy1','Mua thuốc · '+price(1)),btn('sell1','Bán thuốc · '+(price(1)-2))]);
    s+='<p>Ngân quỹ '+d.cash[g]+' linh thạch</p>';
    for(let i=0;i<3;i++)s+='<div class="fRow"><b>'+titles[i]+' · '+d.stock[g][i]+'</b>'+nav([btn('buy'+i,'Mua '+price(i)),btn('sell'+i,'Bán '+(price(i)-2)),btn('book'+i,'Đặt '+(price(i)+2))])+'</div>';
    if(d.order)s+=btn('receive','Nhận '+titles[d.order.good],region[d.order.region]+(d.order.ready?' · Đã tới':' · Đang giao'));
    const {best,offer}=competitor(d.bid?.region??g);
    const o=artifact();
    const grade=o?'<small>'+Treasury.grades[o.level]+' · Cần '+Treasury.gateNames[o.level]+' · '+o.f.info+'</small>':'';
    return s+'<h3>Đấu giá · '+title()+'</h3>'+grade+'<p>'+(best?best.name+' có thể chi '+offer+' linh thạch':'Chưa có đối thủ')+'. Đồng giá ưu tiên người đặt trước. Khi hết phiên, người thua được hoàn tiền.</p>'+
       nav([btn('bid',d.bid?'Nâng giá +2':'Đặt '+reserve()+' linh thạch','Đang giữ '+(d.bid?.value||0))])+'<p>'+d.result+'</p>'
 }
 return {data:d,restore,tick,panel,handle,local,stall,atStall,price,region,competitor,artifact}
})();
