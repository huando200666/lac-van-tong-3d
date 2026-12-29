'use strict';
const Journal=(()=>{
 let dialog,pin,content,tabs,breatheBtn,wasPlaying=false,page=0,reading=0;
 const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
 const button=(id,s,cls='')=>'<button data-job="'+id+'" class="'+cls+'">'+s+'</button>';
 const art=id=>'url("'+new URL('./docs/mon-phai/'+id+'.jpg',document.baseURI).href+'")';
 const fmt=v=>Math.round(v).toLocaleString('vi-VN');
 const path=()=>Saga.data.path==='wood'?'Mộc · Tụ khí +25%':Saga.data.path==='thunder'?'Lôi · Hộ thể +1':'Chưa định đạo tâm';
 const distance=p=>fmt(Saga.dist(p))+' m · Cao '+fmt(p.z)+' m';
 const currentName=()=>Saga.current()?.name||'Chuông ngân se duyên';
 function sync(){
   if(!pin)return;
   if(Fate.early())return Fate.pin();
   if(Spirit.active)return Spirit.pin();
   const a=Saga.task();
   pin.querySelector('b').textContent='Thiên thư'+(a?' · '+roman[Saga.data.chapter]:'');
   pin.querySelector('small').textContent=a?a.label:'Hậu ký · '+currentName();
   pin.title=currentName()+' · F3';
   pin.setAttribute('aria-label','Thiên thư · '+(a?a.label:currentName())+' · F3');
   pin.classList.toggle('choice',a?.type==='path')
 }
 function breath(t,used){
   if(!breatheBtn)return;
   if(t===0){if(!breatheBtn.hidden)breatheBtn.hidden=true;return}
   if(breatheBtn.hidden)breatheBtn.hidden=false;
   breatheBtn.querySelector('i').style.transform='translateX('+(t*25)+'%)';
   const label=used?'Đợi nhịp mới':t>=2.35&&t<=3.35?'Tụ khí ngay · Enter':'Chờ vạch tới vùng vàng';
   const l=breatheBtn.querySelector('span');
   if(l.textContent!==label)l.textContent=label;
   breatheBtn.classList.toggle('active',!used&&t>=2.35&&t<=3.35)
 }
 function cover(img,small,big){
   return '<div class="daoCover" style=\'--view:'+art(img)+'\'><span>'+small+'</span><h2>'+big+'</h2></div>'
 }
 function story(){
   const d=Saga.data,ch=Saga.chapters[reading],active=reading===d.chapter,a=Saga.task();
   const index='<div class="daoIndex" aria-label="Các hồi">'+roman.map((r,i)=>'<button data-job="read'+i+'" '+(i>d.chapter?'disabled':'')+' title="'+(i>d.chapter?'Chưa mở':Saga.chapters[i].name)+'" aria-pressed="'+(reading===i)+'">'+r+'</button>').join('')+'</div>';
   if(!ch)return cover('thanh-van','Hậu ký  /  Đạo tâm '+path().split(' ·')[0],d.path==='wood'?'Mùa hoa trắng':'Song kiếm vượt biển')+index+
     '<p>'+Saga.ending()+'</p><div class="daoActions"><small>Đã hoàn thành 10 hồi</small>'+button('explore','Tiếp tục phiêu lưu','primary')+'</div>';
   const goals=ch.tasks.map((v,j)=>{
     const done=!active||j<d.step;
     return '<li class="'+(done?'done':j===d.step?'now':'')+'"><b>'+(done?'✓':j+1)+'</b>'+v.label+'</li>'
   }).join('');
   let CTA=button('live',d.chapter===10?'Đọc hậu ký':'Hồi hiện tại','primary');
   if(active){
     if(a.type==='path')CTA=button('wood','Mộc · Tụ khí +25%')+button('thunder','Lôi · Hộ thể +1');
     else if(a.site)CTA=button('go','Dẫn đường　→','primary');
     else if(dao.stage>=a.i)CTA=button('back','Tiếp tục','primary');
     else CTA=button('sit',Heaven.bloom?'Về thế giới':hero.meditating?'Tiếp tục nhập định':dao.xp>=cost[dao.stage]&&cost[dao.stage]?'Đột phá · K':'Nhập định · K','primary')
   }
   const extra=active?'<div class="daoTip">'+(a.site?'<b>'+a.site.name+'　'+distance(a.site)+'</b>':'')+a.tip+'</div>':'';
   return cover(ch.art,'Hồi '+roman[reading]+'　/　'+ch.voice,ch.name)+index+
    '<p>'+ch.story+'</p><ol>'+goals+'</ol>'+extra+
    '<div class="daoActions"><small>'+(active?'Thưởng':'Đã nhận')+'　'+(ch.xp&&(!active||cost[dao.stage])?fmt(ch.xp)+' tu vi　':'')+ch.coin+' linh thạch</small><div>'+CTA+'</div></div>'
 }
 function treasure(){
   const p=Saga.offer();
   return cover('dao-nguyet-boi','Đã tìm '+fmt(Saga.data.finds)+' linh ngọc','Tầm bảo')+
    '<p>Mỗi viên linh ngọc chứa một mạch khí. Men theo la bàn, tìm cột sáng xanh ngọc và chạm vào tinh thể. Bạn có thể tầm bảo nhiều lần giữa các hồi truyện.</p>'+
    '<div class="daoRoute"><b>'+p.name+'</b><span>'+distance(p)+'</span></div>'+
    '<div class="daoTip"><b>X mở cánh　·　Shift tăng tốc　·　O xoay về đích</b>Bay lên bằng E, hạ thấp bằng Q. Khi tới gần, hãy so độ cao với la bàn. Mốc vàng thuộc cốt truyện, mốc xanh là linh ngọc.</div>'+
    '<div class="daoActions"><small>'+(Saga.prize()?'+'+fmt(Saga.prize())+' tu vi　':'')+'+'+(32+Saga.data.finds%5*4)+' linh thạch</small>'+button('hunt',Saga.hunt()?'Dẫn đường　→':'Nhận manh mối　→','primary')+'</div>'
 }
 function realms(){
   const n=dao.stage,d=Saga.data,cap=cost[n];
   const rows=Heaven.events.map((e,i)=>'<div class="'+(i===n?'active':'')+'"><i style="--ink:'+e.tint+'">'+(i<n?'✓':i===n?'◆':'◇')+'</i><b>'+stages[i]+'</b><span>'+e.name+'</span><em>'+(e.waves?e.waves+' lôi':'')+'</em></div>').join('');
   const next=Heaven.events.slice(n+1).find(e=>e.waves)||Heaven.events[13];
   return cover('van-kinh',path(),stages[n])+
    '<div class="daoRoute"><b>'+(cap?fmt(Math.floor(dao.xp))+' / '+fmt(cap)+' tu vi':'Đã viên mãn')+'</b><span>Tích trữ '+fmt(d.bank)+' tu vi</span></div>'+
    '<p>Tốc độ bay tăng '+(n*4.8).toLocaleString('vi-VN',{maximumFractionDigits:1})+'% so với Nguyên Anh sơ kỳ. Mỗi bậc giúp Đại Canh Kiếm Trận mở rộng thêm.</p>'+
    '<p>Nhấn K để nhập định. Chạm khi vạch sáng vào vùng vàng hoặc nhấn Enter để tụ khí nhanh hơn. Động phủ, Kim Liên và Hư Thiên Đỉnh giúp tăng tốc. Tu vi dư từ quà sẽ chuyển sang bậc sau.</p>'+
    '<div class="daoTip"><b>Độ kiếp · '+next.name+' · '+next.waves+' đợt</b>Tu vi đầy, nhấn K để đột phá. Khi nút sáng, nhấn K hoặc chạm Hộ thể. Cũng có thể né khỏi vòng sét 3,6 m nhưng phải ở trong lôi đài 21 m. Đợt cuối buộc phải đỡ. Thất bại vẫn giữ tu vi.</div>'+
    '<div class="daoActions"><small>Diễn luyện không đổi cảnh giới</small>'+button('demo','Diễn luyện độ kiếp','primary')+'</div><div class="daoList">'+rows+'</div>'
 }
 function repaint(){
   tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===page)));
   content.innerHTML=[story,treasure,realms][page]();
   content.scrollTop=0;
   $('#daoNote').textContent=dao.saveOK?'Đã lưu trên thiết bị này':'Không thể lưu ngoài phiên này'
 }
 function show(tab=0){
   if(Fate.early())return Fate.show();
   if(Spirit.active||Spirit.busy)return Spirit.book();
   if(!ready||!hero||document.querySelector('dialog[open]')||film)return;
   if(Heaven.trial){return}
   if(!bookPanel.hidden)toggleLedger(false);
   if(!musicBox.hidden)toggleMusicPanel(false);
   stopMovement();hidePanel();$('#hint').hidden=true;wasPlaying=playing;
   playing=false;last=0;savePath();reading=Saga.data.chapter;page=tab;
   repaint();dialog.showModal()
 }
 function close(){
   if(!dialog.open)return;
   dialog.close();playing=wasPlaying;last=0;state();redraw()
 }
 function handle(el){
   const id=el.dataset.job;
   if(id.startsWith('read')){reading=Number(id.slice(4));repaint();return}
   switch(id){
     case 'origin':close();Fate.show();return;
     case 'live':reading=Saga.data.chapter;repaint();return;
     case 'wood':case 'thunder':Saga.choose(id);reading=Saga.data.chapter;repaint();return;
     case 'explore':page=1;repaint();return;
     case 'go':close();Saga.guide();return;
     case 'hunt':close();Saga.startHunt();return;
     case 'sit':close();Saga.follow();if(!hero.meditating&&!Heaven.bloom)attempt(practice);return;
     case 'demo':close();attempt(()=>Heaven.begin(true));return;
     case 'back':close()
   }
 }
 function install(){
    pin=document.createElement('button');pin.id='daoPin';pin.setAttribute('aria-label','Thiên thư · Mở nhiệm vụ và tu luyện (F3)');
    pin.innerHTML='<svg width="22" height="27" viewBox="0 0 26 32" fill="none" stroke="currentColor" stroke-width="1.45"><path d="M3 5h19v22H3zM6 2v28M19 2v28M9 10h7M9 22h7m-3-10 3 4-3 4-3-4Z"/></svg><span><b></b><small></small></span><kbd>F3</kbd>';
    pin.onclick=()=>show();$('#hud').append(pin);
    breatheBtn=document.createElement('button');breatheBtn.id='daoBreath';breatheBtn.hidden=true;
    breatheBtn.innerHTML='<span></span><div><i></i></div>';breatheBtn.onclick=Saga.breathe;$('#hud').append(breatheBtn);
    dialog=document.createElement('dialog');dialog.id='daoBook';dialog.setAttribute('aria-label','Thiên thư');
    dialog.innerHTML='<div class="daoTop"><strong>Thiên thư</strong><button data-job="origin" class="fGate">Đạo lộ · F6</button><button aria-label="Đóng Thiên thư" data-job="back">×</button></div><div class="daoTabs"><button>Cốt truyện</button><button>Tầm bảo</button><button>Tu luyện</button><button>Linh Giới</button></div><div class="daoPages" tabindex="0"></div><div id="daoNote"></div>';
    document.body.append(dialog);content=dialog.querySelector('.daoPages');
    tabs=[...dialog.querySelectorAll('.daoTabs button')];
    tabs.forEach((el,i)=>el.onclick=()=>{if(i===3){close();Spirit.book();return}page=i;reading=Saga.data.chapter;repaint()});
    dialog.onclick=e=>{const el=e.target.closest('[data-job]');if(el)handle(el)};
    dialog.oncancel=e=>{e.preventDefault();close()};
    window.addEventListener('keydown',e=>{
      if(dialog.open){
        e.stopImmediatePropagation();
        if(e.code==='Escape'||e.code==='F3'){e.preventDefault();if(!e.repeat)close()}
        return
      }
      if(e.ctrlKey||e.metaKey||e.altKey||!hero||film||document.querySelector('dialog[open]'))return;
      if(e.code==='F3'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)show()}
      if(e.code==='Enter'&&hero.meditating&&playing&&bookPanel.hidden){
         e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)Saga.breathe()
      }
    },true);
    sync();
    const link=new URLSearchParams(location.search);
    if(link.has('truyen')||link.has('kiep'))requestAnimationFrame(()=>show(link.has('kiep')?2:0))
 }
 return {install,sync,breath,show,get open(){return !!dialog?.open}}
})();
