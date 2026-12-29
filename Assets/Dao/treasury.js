'use strict';
const TreasuryBook=(()=>{
 const {catalog,schools,gateNames,grades,modes,manuals,suits,weapons,laws,lawText}=Treasury;
 const {data:d,can,current,currentWeapon}=Relics;
 const sections=['Pháp bảo','Công pháp','Võ khí','Ngoại hình','Đạo tu'];
 let page=0,school=0,item=catalog[0],note='',only=false;
 const pad=(key,title,detail='',active=false)=>'<button data-vault="'+key+'" aria-pressed="'+active+'"><b>'+title+'</b>'+(detail?'<small>'+detail+'</small>':'')+'</button>';
 const rows=arr=>'<div class="fGrid">'+arr.join('')+'</div>';
 const nav=arr=>'<div class="baoNav">'+arr.join('')+'</div>';
 const summary=()=>'<div class="fRow"><small>'+(current()?.name||'Chưa trang bị')+' · '+currentWeapon()[0]+'</small>'+pad('open','Tàng Bảo Các　F8')+'</div>';
 function model(o){return '<div class="baoModel"><canvas width="370" height="298" aria-label="Mô hình '+o.name+'"></canvas><small>Kéo xoay · Cuộn hoặc chạm đúp để phóng to</small></div>'}
 function inspect(){
   const r=d.items[item.id],f=item.f,owned=Object.keys(d.items).length,soul=d.soul===item.id;
   const stack=catalog.filter(x=>only?d.items[x.id]:x.f.school===school);
   let s=nav([...schools.map((name,i)=>pad('school'+i,name,'',!only&&school===i)),pad('own','Túi đồ '+owned,'',only)]);
   const list=stack.map(x=>pad('pick'+x.id,(d.equip===x.id?'◆ ':d.items[x.id]?'◇ ':'')+x.name,grades[x.level]+' · '+x.f.name,item===x)).join('');
   s+='<div class="baoLab"><div class="baoList">'+(list||'Chưa sở hữu pháp bảo')+'</div><div class="baoInfo">'+model(item)+
      '<h3>'+item.name+'</h3><small>'+grades[Math.min(8,item.level+Relics.tier(item))]+' · '+gateNames[item.level]+' · '+item.mp+' linh lực · '+item.cd+' s'+(f.range?' · '+f.range+' m':'')+'</small>'+
      '<p>'+f.info+' <em>'+modes[item.k][0]+'</em> · '+modes[item.k][1]+'</p>';
   if(!r)s+=nav([pad('make',can(item.level)?'Rèn và đeo · '+item.price+' linh thạch':'Cần '+gateNames[item.level])]);
   else{
     s+='<small>Độ bền '+r.wear+' / 30 · Bồi dưỡng '+r.feed+' / 9'+(soul?' · Bản mệnh':'')+(Relics.resonant(item)?' · Cộng hưởng +16%':'')+'</small>'+
       nav([pad('make',d.equip===item.id?'Đang đeo':'Trang bị','',d.equip===item.id),pad('use','Kích hoạt'),pad('mend','Sửa · 6 linh thạch'),soul?pad('feed','Bồi dưỡng','25 linh lực · 1 huyền thiết'):pad('bind','Kết bản mệnh','Thay pháp bảo gắn kết')]);
     if(soul)s+='<small>Cứ ba lần bồi dưỡng sẽ thăng phẩm. Đạt chín lần để mở chấn động và hồi sinh lực mỗi lần sử dụng.</small>'
   }
   return s+'</div></div><p class="fHint">Dùng phím bên trái số 1 hoặc chạm Pháp bảo. Mỗi lần phát động tốn 1 độ bền. Đổi bảo vật giữ nguyên thời gian hồi.</p>'
 }
 function schoolPage(){
   const info=manuals.map(m=>{
     const p=Math.floor(d.progress[m.id]||0),lv=1+Math.floor(p/100),root=['Mộc','Lôi','Thủy'][m.root];
     return pad('learn'+m.id,m.name,m.kind+' · '+grades[m.gate]+' · '+m.element+'<br>'+gateNames[m.gate]+(root?' · Căn '+root:'')+'<br>'+m.desc+' +'+Math.round(100*m.rate*lv)+'%<br>Tầng '+lv+' · '+p+' / 300',d.study.includes(m.id))
   });
   return '<p>Phối tối đa hai môn. Chạm lại để thu công. Nhập định, hạ địch và thi triển pháp bảo để tăng bậc.</p>'+rows(info)+
     '<h3>Pháp tắc · '+laws[d.law][0]+'</h3><p>Chọn một đạo để vận dụng. Lĩnh ngộ bằng F6 tại Linh Giới. Mỗi tầng cộng thêm hiệu quả đã ghi.</p>'+
     rows(laws.map(([name],i)=>pad('law'+i,name+' · '+d.depth[i]+' / 5',lawText[i],d.law===i)))
 }
 function weaponPage(){
   const w=currentWeapon();
   return '<div class="baoWeapon">'+model({name:w[0]})+'<div><h3>'+w[0]+'</h3><p>'+w[4]+'</p><small>Uy lực ×'+w[2]+' · Tầm '+(7.5+w[3]).toFixed(1)+' m</small></div></div>'+
     rows(weapons.map(([name,g,damage,reach,desc],i)=>pad('weapon'+i,name,gateNames[g]+' · '+desc,d.weapon===i)))+
     '<p class="fHint">Dùng J khi đã rút vũ khí. Võ khí đổi lối đánh, độc lập với màu áo và pháp bảo.</p>'
 }
 function paths(){
   const a=Discipline.data;
   return '<p>Chọn một đường tu. Đổi trường phái sẽ mất phần tích lực đang có. Hiệu ứng tự kích hoạt trong giao chiến.</p>'+
     rows(Discipline.paths.map(([name,gauge,cap,g,desc],i)=>pad('path'+i,name,gateNames[g]+' · '+gauge+' '+(a.id===i?Math.floor(a.n):0)+' / '+cap+'<br>'+desc,a.id===i)))
 }
 function clothes(){
   const swatches=(k,i)=>nav(suits.map(([name,...clr],n)=>pad(k+n,'<span class="baoSilk" style="background:#'+clr[i]+'"></span>'+name,'',d[k]===n)));
   return '<p>Chọn riêng tông lụa và viền áo. Các lựa chọn này không cộng chỉ số.</p>'+
      '<h3>Lụa · '+suits[d.coat][0]+'</h3>'+swatches('coat',0)+'<h3>Viền và đai · '+suits[d.trim][0]+'</h3>'+swatches('trim',1)+
      '<h3>Tóc và trang sức</h3>'+nav(['Mặc','Nâu','Ngân','Sương'].map((name,i)=>pad('hair'+i,name,'',d.hair===i)))+
      nav(['crown','cape','pendant'].map((k,i)=>pad(k,['Kim quan','Áo choàng','Ngọc bội'][i],'',d[k])))+
      '<h3>Phối đồ</h3>'+rows([0,1,2].map(i=>pad('save'+i,'Lưu bộ '+(i+1),d.saved[i]?'Ghi lại phối màu':'Ô trống')))+
      nav([0,1,2].filter(i=>d.saved[i]).map(i=>pad('load'+i,'Mặc bộ '+(i+1))).concat([pad('portrait','Ngắm nhân vật 3D · B')]))
 }
 function panel(){
   let body=nav(sections.map((x,i)=>pad('tab'+i,x,'',i===page)));
   const p=market.player;
   body+='<div class="fRow"><small>'+p.money+' linh thạch　·　'+p.bag[0]+' huyền thiết　·　'+p.bag[1]+' linh thảo　·　'+Math.floor(Gameplay.mp)+' linh lực</small>'+pad('back','Đạo lộ')+'</div>';
   if(note)body+='<p class="fMail" role="status">'+note+'</p>';
   return body+[inspect,schoolPage,weaponPage,clothes,paths][page]()
 }
 function select(){
   note='';only=false;item=current()||catalog[0];school=item.f.school;page=0
 }
 function paint(){
   const canvas=$('#fBook canvas');
   if(!canvas)return;
   const selected=page===0?item:catalog.find(x=>x.f.id===currentWeapon()[5]);
   Forging.preview(canvas,selected);
   const list=$('#fBook .baoList'),b=list?.querySelector('[aria-pressed=true]');
   if(b)list.scrollTop=b.offsetTop-list.clientHeight*.32
 }
 function handle(k){
   note='';
   if(k==='open'){select();return}
   if(k==='back'||k==='portrait')return k;
   if(k.startsWith('tab')){page=+k.at(-1);return}
   if(k.startsWith('school')){
     only=false;school=+k.at(-1);
     if(item.f.school!==school)item=catalog.find(x=>x.f.school===school);return
   }
   if(k==='own'){
     only=true;item=current()||catalog[0];if(!current())note='Hãy chọn một trong bốn nhóm để rèn pháp bảo.';return
   }
   if(k.startsWith('pick')){item=catalog.find(x=>x.id===k.slice(4))||item;return}
   if(Fate.data.step<3&&page!==3){note='Hãy hoàn tất đơn thuốc ở Thanh Khê trước.';return}
   const i=+k.at(-1);
   if(k==='make')note=Relics.buy(item);
   if(['bind','mend','feed'].includes(k))note=Relics.forge(item,k);
   if(k==='use'){
     if(!d.items[item.id])return;
     d.equip=item.id;savePath();return 'use'
   }
   if(k.startsWith('learn'))note=Relics.study(manuals.find(x=>x.id===k.slice(5)));
   if(k.startsWith('law')){d.law=+k.slice(3);note='Đang theo '+laws[d.law][0]+' đạo'}
   if(k.startsWith('path'))note=Discipline.pick(+k.slice(4));
   if(k.startsWith('weapon')){
     if(can(weapons[i][1]))d.weapon=i;else note='Cần đạt '+gateNames[weapons[i][1]]
   }
   for(const id of ['coat','trim','hair'])if(k.startsWith(id))d[id]=+k.slice(id.length);
   if(['cape','crown','pendant'].includes(k))d[k]=!d[k];
   if(k.startsWith('save')){
     const {coat,trim,hair,crown,cape,pendant}=d;
     d.saved[i]={coat,trim,hair,crown,cape,pendant};note='Đã lưu bộ '+(i+1)
   }
   if(k.startsWith('load')&&d.saved[i])Relics.dress(d.saved[i]);
   Relics.dye();savePath()
 }
 return {summary,panel,paint,select,handle}
})();
