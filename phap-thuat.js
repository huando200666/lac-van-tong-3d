'use strict';
const Arts=(()=>{
 const skills=[
   ['Vạn Kiếm Quy Tông','Vạn Kiếm',5,2.91,'#83fce3','M7 31 20 4l-1 26-5 6z M17 35 30 8l-1 24-6 6z M28 37 40 11l-1 23-5 6z'],
   ['Tử Tiêu Thần Lôi','Thần Lôi',6,3.3,'#d2aaff','M28 3 12 25l10-2-6 19 19-25-10 2z M10 10 5 19l4-1-2 7 M37 23l-3 9 5-2-4 9'],
   ['Xích Diệm Lưu Tinh','Lưu Tinh',7,3.95,'#ffab74','M24 39C5 39 7 22 20 14L39 4 29 18q8-3 11-7c0 16-7 28-16 28z M26 26a7 7 0 1 1-14 0 7 7 0 0 1 14 0z'],
   ['Huyền Băng Quyết','Huyền Băng',6,3.61,'#94dfff','M22 2v40M5 12l34 20M39 12 5 32M16 7l6 6 6-6M16 37l6-6 6 6M6 20l8-3-1-8M38 24l-8 3 1 8M6 24l8 3-1 8M38 20l-8-3 1-8'],
   ['Kim Liên Hộ Thể','Kim Liên',13,8,'#ffdf84','M22 39Q-1 34 4 16q14 3 18 23Q10 20 22 5q12 15 0 34 4-20 18-23 5 18-18 23z M5 35q16 10 34 0'],
   ['Thanh Mộc Hồi Xuân','Hồi Xuân',15,4.54,'#baf79a','M8 38Q19 19 31 14M13 30Q6 12 37 6q2 32-24 24zM24 38q9-12 17-8-5 11-17 8z']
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
   skills.forEach(([name,caption,cd,duration,color,path],i)=>{
     const b=document.createElement('button');
     b.title=name+' · '+(i+2)+' · Hồi '+cd+' giây';
     b.setAttribute('aria-label',name+' ('+(i+2)+')');
     b.style.setProperty('--gem',color);
     b.innerHTML='<i><svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.2"><path d="'+path+'"/></svg><kbd>'+(i+2)+'</kbd><em></em></i><span>'+caption+'</span>';
     b.onclick=()=>attempt(()=>cast(i));
     ui.push([b,b.querySelector('em')]);panel.appendChild(b)
   })
 }
 function refresh(h){
   if(clock>=last&&clock-last<.096)return;
   last=clock;
   for(let i=0;i<6;i++){
      const [b,label]=ui[i],r=next[i]-clock,txt=r>0?(r>1?Math.ceil(r):r.toFixed(1))+'':'';
      if(label.textContent!==txt)label.textContent=txt;
      b.classList.toggle('cool',r>0);
      b.classList.toggle('inUse',!!h.arts?.some(a=>a.i===i&&clock<a.end))
   }
 }
 function cast(i){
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
   if(!offshore&&i<4){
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
   next[i]=clock+cd;h.quang=null;h.channel=clock+.96;h.heading=y;
   h.notice=name;h.noticeTime=1.62;
   if(i===5){
      for(let j=0;j<5;j++)next[j]=max(clock,next[j]-3.5);
      h.cool=0;h.notice+=' · Giảm 3,5 giây hồi chiêu'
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
 function fx(h,t,eye,instance,glow,rune){
   if(!h.arts||!h.arts.length||h.cast>=0)return;
   function beam(p,q,width,c,power){
      const v=add(q,p,-1),across=unit(cross(v,add(eye,p,-1)));
      instance('artBeam',[v,Z,mul(across,width),p],c,power,2)
   }
   function bolt(p,q,c,power){
      const v=add(q,p,-1),across=unit(cross(v,add(eye,p,-1)));
      instance('artBolt',[v,mul(across,hypot(...v)),Z,p],c,power,2)
   }
   const hues=[Mint,[.601,.384,1],[1,.269,.043],[.23,.79,1],Gold,[.32,1,.5]];
   const q=quality,mid=add(h.p,Z,1.14);
   for(const a of h.arts){
      const {i,start,end,angle,source,target}=a,u=t-start,len=end-start;
      const power=curve(0,.32,len-.75,len,u);
      if(power<.001)continue;
      const c=hues[i],b=newOrigin(source),p=i<4?newOrigin(target):add(mid,Z,-1.08),side=[cos(angle),sin(angle),0];
      function newOrigin(v){return [v[0],v[1]+a.shift-(offshore?oceanSpan:0),v[2]]}
      function orbit(o,th,r,z=0){return [o[0]+r*cos(th),o[1]+r*sin(th),o[2]+z]}
      function shock(o,elapsed,r,tint){
         if(elapsed<0||elapsed>=1)return;
         const radius=(1-(1-elapsed)**3)*r;
         rune('ring',o,X,Y,radius,elapsed,tint,(1-elapsed)*1.56);
         glow(o,.7*r*(1-elapsed),tint,.68*power*(1-elapsed));
         for(let k=0;k<13;k++){
            const th=k*2.395,tip=orbit(o,th,radius*(.42+.58*sin(k*7.45)**2),4*elapsed*(1-elapsed)*(2+sin(k)*1.6));
            beam(tip,add(tip,Z,.85*(1-elapsed)),.13,tint,power*(1-elapsed));
            glow(tip,.28,tint,power*(1-elapsed),true)
         }
      }
      if(i<4&&hypot(...add(p,eye,-1))>135||i>=4&&Voyage.strength(h)>.15)continue;
      const charge=power*(1-smooth(.63,1.38,u)),hand=add(add(mid,side,-.43),[-side[1],side[0],.12],.51);
      glow(hand,1.38,c,charge*.91);glow(hand,.37,W,charge*1.33,true);
      const size=(i===4?2.25:i===5?4:6.75)*smooth(.01,.53,u);
      rune(i===5||i===4?'lotus':'gua',p,X,Y,size,.54*u,c,power*.83);
      rune('ring',p,X,Y,size*1.033,-u,Gold,power*.99);
      if(i===0){
         // Three ranks of swords unfold in a fan, then converge in staggered salvos.
         const n=18+q*6;
         for(let j=0;j<n;j++){
            const f=j/(n-1),a0=-1.54+3.08*f,w=u-.22*f-(j%3)*.213;
            const k=smooth(.55,1.36,w),aim=orbit(p,j*2.4,.69+.42*(j%4),.38);
            let base=add(b,side,5.4*sin(a0)*smooth(-.3,.52,w));
            base=add(base,[-side[1],side[0],0],3.35+(j%3)*.45);
            base=add(base,Z,1.24+(1.68+.94*(j%3))*cos(a0));
            const pt=blend(base,aim,k),dir=unit(blend(add(mul(Z,1.25),side,sin(a0)*.88),unit(add(aim,base,-1)),smooth(.08,.68,w)));
            const g=power*curve(-.16,.21,1.25,1.4,w);
            if(g>.03){
              instance('spirit',compose(direct(pt,dir),sc(g*1.51)),Mint,.42*g,1);
              beam(add(pt,dir,1.74*g),add(pt,dir,-.88-4*k),.152,j%3?Mint:Gold,g);
              glow(pt,.68,c,g*.85)
            }
            if(j%3===1)shock(aim,w-1.28,4.1,Mint)
         }
         shock(p,u-1.73,11,Gold)
      }else if(i===1){
         const top=add(p,Z,11.6+.6*sin(u*3.2));
         rune('sigil',top,X,Y,6.6,-u*1.48,c,power);
         rune('glyph',top,X,Y,6.27,1.6*u,Gold,power*.84);
         const pulse=power*(.65+.33*sin(u*18.1));
         for(let j=0;j<7;j++){
            const th=tau*j/7+u*.43,head=orbit(top,th,5.8),foot=orbit(p,th+.61,4.74,0);
            const k=curve(.24+.052*j,.74,.91*len,len,u)*(.72+.27*cos(j+u*16.4));
            bolt(head,foot,j%2?Ice:c,k*2.42);glow(head,1.84,c,k*.9);glow(foot,1.97,c,k);
            bolt(foot,add(p,Z,.5),c,k);
            shock(foot,u-.69-j*.21,3.88,c)
         }
         if(u>.54){
           const base=add(p,Z,1.35);
           for(let k=0;k<4;k++)bolt(orbit(top,tau*k/4,.37),base,k?c:W,pulse*1.67);
           beam(top,base,1.02,W,pulse*1.29);beam(top,base,3.28,c,pulse*.5);glow(top,5.37,c,pulse*.78);glow(base,5.5,c,pulse*.82);shock(p,u-1.75,12.7,Ice)
         }
      }else if(i===2){
         for(let j=0;j<10+q*3;j++){
            const w=u-.15*j,r=smooth(.0,1.17,w);
            const end=orbit(p,j*2.4,1+j%6),start=add(add(end,side,9),Z,17+3*cos(j));
            const pos=blend(start,end,r),g=power*curve(.03,.24,1.04,1.2,w);
            if(g>.001){
              const tip=add(pos,unit(add(start,end,-1)),6.88);
              beam(pos,tip,2.35,c,g*.94);beam(pos,tip,.41,Gold,g*1.17);
              glow(pos,3.26,c,g*1.13);glow(pos,1.2,Gold,1.6*g,true);
              for(let j=0;j<5;j++)glow(orbit(pos,tau*j/5+t*5,.57),.58,c,g,true)
            }
            if(w>1.08&&w<2.6){
               shock(end,w-1.08,4.61,Gold);const v=(w-1.08)/1.52;
               for(let k=0;k<5;k++)glow(orbit(end,2.4*k,.784,v*(2.41+sin(k))),2.17*(1-v),c,power*(1-v))
            }
         }
      }else if(i===3){
         for(let j=0;j<27+q*5;j++){
            const phase=j*2.4,r=1.12+5.63*(j%7)/6,base=orbit(p,phase,r);
            const g=curve(.26+.12*r,.82+.12*r,2.66,len,u),z=(9.7-r)*g;
            if(z<.02)continue;
            const dir=[cos(phase)*r*.089,sin(phase)*r*.089,1];
            instance('shard',compose(direct(base,dir),sc(.84*g,.84*g,z)),c,.7,22);
            glow(add(base,unit(dir),z),1.22,c,g*.7);
            if(j%4===0)bolt(base,orbit(p,phase+.39,r*.59),Ice,power*.98)
         }
         shock(p,u-.9,11,W);
         for(let j=0;j<46;j++)glow(orbit(p,j*2.4-u,3+4*sin(7*j),11*(1-(j*.618+u*.3)%1)),.19,W,power,true)
      }else if(i===4){
         const top=add(p,Z,1.08);
         for(let j=0;j<9;j++){
            const a=tau*j/9+t*.762;
            const o=orbit(top,a,1.88,.114*sin(a*3.1+u*2));
            rune('lotus',o,[sin(a),-cos(a),0],Z,.935*power,u*.36,c,.81*power);
            beam(o,orbit(top,a+tau/9,1.88),.054,c,power*.74);
            glow(o,.76,c,power*.35);
            const q=orbit(top,a,1.41,1.24);
            beam(o,q,.041,Gold,power*.61);beam(q,add(top,Z,1.86),.043,Gold,power*.56)
         }
         rune('ring',add(p,Z,2.54),X,Y,1.46*power,-u,c,power);
         shock(p,u-.28,5,Gold)
      }else{
         for(let j=0;j<5;j++){
            const a=tau*j/5+t*.63;let last=orbit(p,a,3.45);
            for(let l=1;l<14;l++){
               const k=l/14,q=orbit(p,a+k*3,3.45-2.88*k,3.9*k+.13*sin(4*t+l));
               beam(last,q,.137,c,power*.83);glow(q,.235,l%3?c:Gold,power*.87,true);last=q
            }
         }
         for(let j=0;j<55;j++){
            const f=(j*.618+.59*t)%1,v=orbit(p,j*2.42+f,3.91*(1-f),5.13*f);
            glow(v,.21*(1+sin(2*j)*.42),j%2?c:Gold,power*sin(f*Math.PI),true)
         }
         rune('lotus',add(p,Z,3.61),X,Y,2.03*power,-t,c,power*.94);glow(mid,2.81,c,.19*power);
         shock(p,u-1.06,6,c)
      }
   }
 }
 return {install,cast,fx,active,mood,update,refresh}
})();
