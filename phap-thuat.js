'use strict';
const Arts=(()=>{
 const skills=[
   ['Vạn Kiếm Quy Tông','Vạn Kiếm',5,2.91,'#83fce3'],
   ['Tử Tiêu Thần Lôi','Thần Lôi',6,3.3,'#d2aaff'],
   ['Xích Diệm Lưu Tinh','Lưu Tinh',7,3.95,'#ffab74'],
   ['Huyền Băng Quyết','Huyền Băng',6,3.61,'#94dfff'],
   ['Kim Liên Hộ Thể','Kim Liên',13,8,'#ffdf84'],
   ['Thanh Mộc Hồi Xuân','Hồi Xuân',15,4.54,'#baf79a']
 ];
 const ui=[],next=Array(6).fill(0),stamps=Array(6).fill(-25);
 let last=-2;
 function install(){
   const panel=$('#artPanel'),switcher=$('#artButton');
   function switchPanel(open){
     panel.hidden=!open;switcher.setAttribute('aria-expanded',String(open));
     switcher.title=open?'Thu gọn pháp thuật':'Hiện sáu pháp thuật'
   }
   switchPanel(innerHeight>=540);
   switcher.onclick=()=>switchPanel(panel.hidden);
   skills.forEach(([name,caption,cd,duration,color],i)=>{
     const b=document.createElement('button');
     b.title=name+' · '+(i+2)+' · Hồi '+cd+' giây';
     b.setAttribute('aria-label',name+' ('+(i+2)+')');
     b.style.setProperty('--gem',color);
     b.innerHTML='<i><kbd>'+(i+2)+'</kbd><em></em></i><span>'+caption+'</span>';
     b.onclick=()=>attempt(()=>cast(i));
     ui.push(b);panel.appendChild(b)
   })
 }
 function refresh(h){
   if(clock>=last&&clock-last<.096)return;
   last=clock;
   for(let i=0;i<6;i++){
      const b=ui[i],r=next[i]-clock;
      Seals.dial(i,r,skills[i][2]);
      b.classList.toggle('cool',r>0);
      b.classList.toggle('inUse',!!h.arts?.some(a=>a.i===i&&clock<a.end))
   }
 }
 function cast(i){
   if(Fate.deny(Fate.skills[i]))return;
   const h=hero,[name,,cd,life]=skills[i];
   if(h.cast>=0)return;
   if(next[i]>clock){
      h.notice=name+' · Còn '+(next[i]-clock).toFixed(1)+' giây';h.noticeTime=.79;return
   }
   if(h.arts?.some(a=>a.i<4&&clock-a.start<.35))return;
   h.meditating=false;h.attack=-1;h.drop=false;
   const y=h.yaw,dir=[-sin(y),cos(y),0],base=add(h.p,Z,1.23),target=add(base,dir,17.8);
   const ground=surface(target[0],target[1],target[2]+3);
   target[2]=ground!==null&&abs(ground-target[2])<8?ground+.157:base[2]-1;
   let shrine=-1;
   if(!Spirit.active&&!offshore&&i<4){
      const [k,d]=Highlands.nearest(h.p[0],h.p[1]);
      if(d<48){
         const p=Highlands.sigil(k),v=add(p,base,-1),dist=hypot(...v);
         if(dist<39&&dist>3&&(dir[0]*v[0]+dir[1]*v[1])>.46*dist){
            shrine=k;target[0]=p[0];target[1]=p[1];target[2]=Highlands.sites[k][3]+.2
         }
      }
   }
   h.arts=(h.arts||[]).filter(a=>clock<a.end);
   h.arts.push({i,start:clock,end:clock+life,source:base,target,angle:y,shift:offshore?oceanSpan:0,shrine});
   const cdMul=typeof Races!=='undefined'?Races.current().stats.cdMul:1;
   Seals.flash(i);next[i]=clock+cd*cdMul;h.quang=null;h.channel=clock+.96;h.heading=y;
   h.notice=name;h.noticeTime=1.62;
   if(i===5){
      for(let j=0;j<5;j++)next[j]=max(clock,next[j]-3.5);
      h.cool=0;h.notice+=' · Giảm 3,5 giây hồi chiêu';
      if(typeof Races!=='undefined')Races.reduceCooldown(3.5);
      if(typeof Gameplay!=='undefined')Gameplay.healHero(typeof Races!=='undefined'&&Races.current().id==='linh'?.34:.25,15);
   }
   last=-1;refresh(h)
 }
 function update(h){
   if(!h.arts)return;
   h.arts=h.arts.filter(a=>clock<a.end);
   for(const a of h.arts){
      if(a.fired||clock-a.start<1.19)continue;
      a.fired=true;
      if(a.shrine>=0&&clock-stamps[a.shrine]>=14){
         stamps[a.shrine]=clock;
         let before=dao.xp;learn(12);savePath();
         if(dao.xp<cost[dao.stage]||before===dao.xp){
            h.notice='Linh ấn cộng hưởng'+(dao.xp>before?' · +'+(dao.xp-before)+' tu vi':'');h.noticeTime=2
         }
      }else if(a.i<4)learn(1)
   }
 }
 function active(h,id){return h.arts?.some(a=>a.i===id&&clock<a.end)}
 function mood(h){
    let v=0;
    for(const a of h.arts||[])if(a.i<4)v=max(v,curve(0,.58,a.end-a.start-.77,a.end-a.start,clock-a.start));
    return v
 }
 return {install,cast,fx:VFX.arts,active,mood,update,refresh}
})();
