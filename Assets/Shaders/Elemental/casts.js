'use strict';
// Timelines are sampled, never scheduled. No new gameplay events or cooldowns.
// Coordinates come from VFX after the sea/world origin and target are resolved.
const SpellLight=(()=>{
 const {plane,column,trail,spiral,spark,impact}=Elemental;
 const jade=[.067,.91,.76],brass=[1,.59,.13],pearl=[1,.89,.56],violet=[.59,.24,1],
       fire=[1,.205,.025],frost=[.12,.49,1],leaf=[.29,.94,.21],blue=[.17,.49,1];
 const orbit=(o,angle,r,h=0)=>[o[0]+r*cos(angle),o[1]+r*sin(angle),o[2]+h];

 function art(i,p,foot,hand,c,u,life,power,charge){
   const q=Elemental.tier;
   const bloom=smooth(.04,.57,u),rise=smooth(.0,.38,u);
   const a=curve(.015,.22,.75,1.13,u)*power;
   if(a>.01){
     spark(hand,1.41,c,a*.85,u);
     if(q)plane('mark',foot,2.72,c,a*.67,u,rise,.19);
   }
   const floor=add(p,Z,.033);
   switch(i){
   case 0: {
     const strike=curve(.86,1.41,1.96,2.49,u);
     plane('mark',floor,7.84,jade,power*.89,u,bloom,.61*strike);
     impact(floor,u-1.16,1.16,8.3,jade,power*.83);
     spark(add(floor,Z,.72),4.7,jade,power*strike,u,strike);
     if(q)for(let index=0;index<3;index++){
       const turn=u*1.66+index*tau/3;
       spiral(foot,3.21,3.66,turn,3.75,.57,.168,jade,.9*charge,u)
     }
     break
   }
   case 1: {
     const arc=curve(.38,.68,life-.76,life,u),beat=.48+.28*sin(u*7.9);
     plane('sigil',floor,8.81,violet,power*.93,u,bloom,arc*.63,6);
     const sky=add(floor,Z,11.58+.6*sin(u*3.2));
     if(q)plane('mark',sky,7.7,[.85,.54,1],power*.89,-u,bloom,beat);
     column('pillar',floor,.63,12.41,violet,power*arc*.74,u,smooth(.41,.72,u),beat);
     spark(sky,4.34,violet,power*arc*.89,u,beat);
     spark(add(floor,Z,.47),5.83,[.69,.48,1],power*arc*.92,u,beat);
     for(let k=0;k<2+2*q;k++){
       const turn=tau*k/(2+2*q)-u*1.45;
       spiral(floor,3.31+k*.31,11.56,turn,5.29+.3*k,.32,.091+.091*(k%2),violet,arc*power*.91,u);
     }
     impact(floor,u-.6,1.41,8.4,violet,power*.95);
     impact(floor,u-1.76,1.24,10.1,[.65,.52,1],power);
     break
   }
   case 2: {
     const heat=curve(.76,1.24,life-.93,life,u);
     const growth=smooth(.87,1.83,u);
     if(q>0)plane('magma',floor,7.06,fire,power*heat*.94,u,growth,heat,.73);
     else plane('mark',floor,6.9,fire,power*.69,u,bloom,.52*heat);
     if(q===2)column('ward',floor,6.48,.84,fire,.72*heat,u,growth,smooth(life-1,life,u));
     impact(floor,u-1.05,1.55,8.9,fire,power*.9);
     break
   }
   case 3: {
     const freeze=curve(.32,1,2.45,life,u);
     plane('sigil',floor,8.94,frost,power*.62,u,bloom,freeze*.84,6);
     impact(floor,u-.69,1.37,9.5,frost,power);
     for(let k=0;k<2+q;k++){
       const phase=tau*k/(2+q)-.15*u;
       const o=orbit(floor,phase,5.17);
       spark(orbit(o,phase,1.34*freeze,4.5*freeze),1.81,frost,freeze*power*.75,u);
       spiral(floor,6.58,2.61+.39*(k%3),phase-u*1.52,3.84,.87,.16,frost,power*freeze*.69,u)
     }
     break
   }
   case 4: {
     const unfold=smooth(.11,.92,u),fade=smooth(life-.95,life-.07,u);
     // A solid front would hide the sword master. Tint the edge of the ward only.
     column('ward',floor,2.55*unfold,2.83*unfold,brass,power*.47,u,unfold,fade);
     plane('nature',floor,3.62,brass,power*.7,u,bloom,.19);
     if(q)plane('mark',add(floor,Z,2.67*unfold),2.85,pearl,power*.79,-u,bloom,.09);
     for(let k=0;k<3+q;k++){
       const a=u*.73+tau*k/(3+q);
       spiral(floor,2.83*unfold,3.1*unfold,a,4.33,.39,.114,brass,power*.63,u);
       spark(orbit(floor,a,2.46*unfold,2.6*unfold),.74,pearl,power*.87,u);
     }
     impact(floor,u-.38,.96,4.48,brass,power);
     break
   }
   case 5: {
     const lifeForce=.27+.22*sin(3.7*u);
     plane('nature',floor,5.91,leaf,power,u,bloom,lifeForce);
     if(q)plane('nature',add(floor,Z,3.59*bloom),2.37,pearl,power*.79,-u*.64,bloom,.19);
     for(let k=0;k<3+q;k++){
       const phase=tau*k/(3+q)+u*.83;
       const color=k%3?leaf:pearl;
       spiral(floor,3.95,4.21*bloom,phase,4.7+.24*k,.28,.156,color,power*.76,u);
       const v=(.34*u+.47*k)%1;
       spark(orbit(floor,phase+v*(4.7+.24*k),3.95*(1-.835*v),v*4.21*bloom),.84,color,power*sin(v*3.14),u)
     }
     impact(floor,u-1.1,1.67,5.3,leaf,power*.94);
     break
   }
   }
 }
 // Evaluate from the animated sword's actual flight path, including stagger.
 function volley(point,base,dir,k,j,t,power){
   const q=Elemental.tier;
   if(j%(3-q)||k<.006)return;
   const p=add(point,dir,.29),bend=sin(k*3.14159);
   const tail=blend(point,base,min(1,.81/(k+.042)));
   const b=add(blend(p,tail,.4),Z,bend*(1.8+.85*(j%3)));
   const d=orbit(blend(p,tail,.79),2.41*j,bend*1.9,1.71*bend);
   trail(p,b,d,tail,.16+.11*bend,j%5?jade:pearl,power*.89,t,j*.0618);
   if(q&&j%4===0)spark(p,1.14,jade,power*.92,t);
 }
 function meteor(pos,tip,axis,end,w,j,power,g){
   const q=Elemental.tier;
   if(g>.006){
     // A broken wake of twisting threads trailing each tumbling stone.
     for(let k=0;k<1+q;k++){
       const a=w*7.3+j*2.41+k*2.09;
       const p=orbit(pos,a,.47);
       const b=orbit(blend(pos,tip,.32),a+2.,1.36);
       const d=orbit(blend(pos,tip,.61),a+3.9,1.87);
       trail(p,b,d,add(tip,axis,.68*k),k?.22:.69,k?brass:fire,g,w,k*.25+j*.6);
     }
     spark(pos,2.95,fire,g,w);
   }
   const age=w-1.08;
   if(age<0||age>1.14)return;
   const burst=curve(-.08,.13,.28,1.14,age)*power;
   const x=add(end,Z,.114);
   if(q||j%2===0)impact(x,age,1,3.97,brass,power*.84);
   spark(add(x,Z,.54),3.84,fire,burst,w,1-age);
   if(q)column('pillar',x,.51,4.66-1.58*age,fire,burst*.76,w,smooth(-.1,.16,age),.21)
 }
 function touchdown(p,u,g){
   const spread=smooth(-.04,.48,u);
   plane('sigil',p,4.3,brass,g,u,spread,.42,4);
   impact(p,u,1.21,5.89,pearl,g);
   column('pillar',p,.95,10,pearl,g*(1-smooth(.1,.68,u))*.49,u,1,.21);
   for(let j=0;j<2+Elemental.tier;j++)
     spiral(p,2.88*spread,6.7,2.39*j+u*3.61,4.5,.18,.13,brass,g,u);
 }
 function blink(from,to,x,z,u,g){
   const q=Elemental.tier;
   for(const [id,o] of [from,to].entries()){
     const r=.56+smooth(-.13,.24,u+.08*(1-id))*.97;
     plane('horizon',o,r*1.93,blue,g,u,1,.67,.18,x,z);
     plane('mark',o,r*1.42,[.41,.77,1],g*.87,u,smooth(-.1,.22,u),.18,1,x,z);
     spark(add(o,x,r*(id?1:-1)),r*1.58,blue,g,u);
   }
   for(let i=0;i<3+2*q;i++){
     const phase=2.4*i+u*4.4,dir=add(mul(x,cos(phase)),z,sin(phase));
     const a=add(to,dir,1.05),b=add(blend(to,from,.26),dir,1.94);
     const d=add(blend(to,from,.82),dir,-1.27);
     trail(a,b,d,add(from,dir,.79),.091+(i%3)*.031,blue,g*.96,u,i*.136);
   }
 }
 function flight(M,root,h,g,t,s){
   const q=Elemental.tier,v=h.run+.59*h.rush;
   for(let j=0;j<2+q;j++){
     const k=j/(1+q),f=1.47+k*2.18;
     const p=place(M,f,-.73,.04+1.86*k);
     const b=place(M,f+.38,-1.37-.97*v,k*1.76-.42);
     const d=place(M,f+.63*sin(t*3+s),-2.74-1.67*v,k*1.43+sin(t*3+j)*.57);
     const end=add(place(M,f-1.07,-3.19,k*1.28-.73),root[1],-v*4.32);
     trail(p,b,d,end,.12+.07*v,j%2?jade:[.28,.73,1],g*(.52+.28*v),t,.32*j+s);
     if(j===1+q)spark(p,.92,pearl,g*.88,t)
   }
 }
 function cut(sl,u,g){
   const q=Elemental.tier;
   // Split the crescent into two cubic spans to follow the pre-existing edge.
   for(let j=0;j<=q;j++){
     const r=.988-.1*j,z=.051*j;
     const p=place(sl,0,r,z);
     trail(p,place(sl,r*.63,r,z),place(sl,r,r*.5,z),place(sl,r,-.11,z),.18-j*.038,brass,g,u,j);
     trail(p,place(sl,-r*.63,r,z),place(sl,-r,r*.5,z),place(sl,-r,-.11,z),.18-j*.038,pearl,g*.92,u,j);
   }
   spark(place(sl,0,1,0),2.26,brass,g,u);
 }
 function formation(A,age,target,portal,seal,sky,power){
   const q=Elemental.tier,scale=hero.size,center=add(hero.origin,Z,1.21);
   // The hero draw pass scales the ritual about this pivot after pose().
   const world=v=>add(center,add(v,center,-1),scale);
   const focus=world(place(A,0,1,1.21)),base=world(target),top=world(portal);
   const landing=smooth(4.02,4.66,age);
   const hit=curve(4.14,4.55,4.89,5.77,age),unfold=smooth(.15,1.47,age);
   const light=curve(2.49,3.52,4.88,6.12,age);
   if(seal>.001){
     plane('sigil',focus,7.86*scale,brass,seal*.62,age,unfold,.13,8,A[0],Z);
     if(q)plane('mark',focus,4.47*scale,jade,seal*.5,-age*1.32,unfold,.22,.73,A[0],Z);
     for(let j=0;j<6+q*3;j++){
       const phase=j*tau/(6+q*3)+age*.34;
       const r=5.46*unfold;
       const p=world(place(A,r*cos(phase),1,1.21+r*sin(phase)));
       spark(p,1.44*scale,j%2?pearl:jade,seal*.94,age)
     }
   }
   plane('sigil',base,10.17*scale,brass,power*.73,age,unfold,hit,8);
   plane('nature',top,8.29*scale,jade,sky,-age*1.66,1,.14);
   const rise=smooth(2.55,3.75,age);
   const core=world(place(A,0,9,14.03-4.5*landing));
   spark(core,(4.28+1.68*hit)*scale,pearl,light*.91,age,.51);
   const height=(17.3+5.21*hit)*scale;
   column('pillar',base,scale*(.39+hit*.57),height,jade,light*(.29+.39*hit),age,rise,hit*.32);
   if(q)column('ward',base,7.16*scale,(1.25+1.48*hit)*scale,brass,light*.53,age,rise,smooth(4.77,5.99,age));
   for(let j=0;j<4+2*q;j++){
     const a=tau*j/(4+2*q),r=(4.37+1.05*(j%3))*scale;
     const phase=a+(j%2?age:-age)*1.84;
     const color=j%2?jade:brass;
     spiral(base,r,height*(.67+.13*(j%4)),phase,(j%2?1:-1)*(5.93+.57*(j%4)),.27,.16*scale,color,light*.83,age*1.4);
     if(j%2===0){
       const ray=orbit(base,a+age*.31,6.55*scale);
       column('pillar',ray,.107*scale,height*.58,brass,light*.61,age,rise,hit);
       spark(orbit(ray,0,0,height*.51),1.94*scale,pearl,light*.81,age)
     }
   }
   impact(base,age-4.21,1.51,12.84*scale,brass,power);
   impact(base,age-4.48,1.57,10.89*scale,jade,power);
   spark(add(base,Z,.43*scale),6.69*scale,brass,hit,age,hit*.34)
 }
 return {art,volley,meteor,touchdown,blink,flight,cut,formation}
})();
