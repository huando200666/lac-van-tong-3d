'use strict';
// Rigid bones share the character's instance buffers. Idle, gait, flight and
// secondary motions are evaluated per visible rig, not per vertex on the CPU.
const Familiars=(()=>{
 const names=['Tự nhiên','Tiên Hạc','Bạch Hổ','Chu Tước','Huyền Vũ','Linh Hồ','Kỳ Lân'];
 const ids=['','Hac','Ho','Tuoc','Quy','HoLy','Lan','Ma','Lang'];
 const queries=['','tien-hac','bach-ho','chu-tuoc','huyen-vu','linh-ho','ky-lan'];
 const colors=[[1,1,1],[.65,.92,1],[.52,.83,1],[1,.45,.063],[.21,.99,.84],[1,.54,.47],[1,.85,.31],[.63,.49,.23],[1,.36,.096]];
 let ready=false,visibleCount=0,partCount=0,selected=0;
 const factor=[0,.71,.81,.706,.73,.622,.723,1],sides=[-1,1];
 function install(panel){
    const opt=document.createElement('select'),label=document.createElement('label');
    label.textContent='Linh thú';opt.id='linh-thu';
    names.forEach((n,i)=>opt.add(new Option(n,i)));
    try{selected=Number(localStorage.getItem('LacVanTong.companion'))||0}catch{}
    const id=queries.indexOf(new URLSearchParams(location.search).get('linh'));
    if(id>=0)selected=id;if(!names[selected])selected=0;
    opt.value=selected;
    opt.onchange=()=>{
       selected=Number(opt.value);
       try{localStorage.setItem('LacVanTong.companion',selected+'')}catch{}
       redraw()
    };
    label.append(opt);panel.append(label)
 }
 async function enrich(base,shapes){
   // Independent instance list for falling leaves and medicinal petals.
   shapes.windLeaf=shapes.bud;
   try{
     const {doc,view,floats}=await SkyVault.gltf('Creatures/guardians.glb.gz');
     let bytes=new Uint32Array(base,0,1)[0],offset=bytes/40,oldSize=(base.byteLength-4-bytes)/4;
     let vertices=offset,indices=oldSize;
     for(const m of doc.meshes){
        const mesh=m.primitives[0];
        vertices+=doc.accessors[mesh.attributes.POSITION].count;indices+=doc.accessors[mesh.indices].count
     }
     const result=new ArrayBuffer(4+40*vertices+indices*4);
     const V=new Float32Array(result,4,10*vertices),I=new Uint32Array(result,4+40*vertices);
     new Uint32Array(result,0,1)[0]=40*vertices;
     V.set(new Float32Array(base,4,bytes/4));I.set(new Uint32Array(base,4+bytes));
     const parts={};let w=offset*10;
     for(const m of doc.meshes){
       const mesh=m.primitives[0],a=mesh.attributes,b=view(mesh.indices),ii=new Uint16Array(b.buffer,b.byteOffset,b.length/2);
       const p=floats(a.POSITION),n=floats(a.NORMAL),c=floats(a.COLOR_0),surface=floats(a._SURFACE);
       parts[m.name]=[oldSize,ii.length];
       for(let i=0;i<p.length;i+=3){
         V[w++]=p[i];V[w++]=-p[i+2];V[w++]=p[i+1];
         V[w++]=n[i];V[w++]=-n[i+2];V[w++]=n[i+1];
         V[w++]=Math.sqrt(c[i]);V[w++]=Math.sqrt(c[i+1]);V[w++]=Math.sqrt(c[i+2]);V[w++]=surface[i/3]
       }
       for(let i=0;i<ii.length;i++)I[oldSize++]=ii[i]+offset;
       offset+=p.length/3
     }
     Object.assign(shapes,parts);ready=true;return result
   }catch(e){console.warn('Linh thú',e);return base}
 }
 function draw(t,h,eye,instance,glow,rune,beam){
   visibleCount=partCount=0;
   if(!ready||!h)return;
   const q=chosenQuality,level=Frontier.settings.fx??1,air=h.air;
   function animal(kind,p,yaw,size,phase,pace=1,hover=0,bond=false,spirit=null){
      const dist=hypot(...add(eye,p,-1)),id=ids[kind],aura=colors[kind];
      if(dist>(70+q*36)*Math.max(1,size)||!visible([...p,size*3,size*3,size*3],0,false))return;
      const lite=dist>size*(12+q*8);
      visibleCount++;
      const piece=(part,m)=>{partCount++;instance('ling'+id+part+(lite?'Far':''),m,spirit?spirit.color:aura,spirit?71+spirit.alpha:1,spirit?3:36)};
      const root=compose(at(p),RZ(yaw),sc(size)),flap=sin(phase),sway=sin(phase*.411);
      if(kind===1||kind===3){
         const fire=kind===3;
         const chest=compose(root,at([0,0,.082*flap]),RX(.042*cos(phase)),RY(.095*sway));
         piece('',chest);
         piece('Neck',compose(chest,at([0,.245,0]),RX(.085*cos(phase+.42)),RZ(.158*sway)));
         for(const s of sides){
           const arm=compose(chest,at([s*.12,.014,.027]),sc(s,1,1),RY(-.44*flap),RZ(.159*cos(phase)));
           const tip=compose(arm,at([.665,.005,.093]),RY(-.48*sin(phase-.94)),RZ(-.266+.26*flap));
           piece('Wing',arm);piece('Tip',tip);
           if(!lite&&level>0)glow(place(tip,1.1,-.15,.27),.205*size,aura,.54*level)
         }
         const span=fire?4:1;
         for(let j=-span;j<=span;j++){
           const tail=compose(chest,at([0,-.612,.035]),RZ(.169*j+.074*sway),RX(.13*sin(phase-j*.54)),sc(1,1.24-.12*abs(j),1));
           piece('Tail',tail);
           if(fire&&level>0&&!lite){
             const v=place(tail,0,-1.86,.066);
             glow(v,.44*size,aura,.58*level);
             beam(v,place(tail,0,-2.79-.36*cos(phase+j),.29),size*.083,aura,.42*level)
           }
         }
      }else if(kind===4){
         const shell=compose(root,RX(.064*sway),RY(.054*flap));
         piece('',shell);
         piece('Head',compose(shell,at([0,.722,-.096]),RZ(.226*sway),RX(-.18+.138*flap)));
         for(const s of sides)for(const f of sides){
            piece('Fin',compose(shell,at([s*.623,.49*f,-.09]),sc(s,1,1),RY(.62*sin(phase+.75*f)),RZ(.27*cos(phase+.75*f))))
         }
         let tail=place(shell,0,-.85,.003);
         for(let i=1;i<=14;i++){
            const a=.258*i,u=place(shell,.849*sin(a),-.91*cos(a)-.14,.043+.435*i/14+.182*sin(a*2+phase));
            const m=direct(tail,add(u,tail,-1));
            piece('Snake',compose(m,RX(1.571),sc(1,hypot(...add(u,tail,-1))/.204,1)));tail=u
         }
         piece('Head',compose(at(tail),RZ(phase*.33),sc(.425*size),RX(.52)));
         if(!bond&&level>0)rune('ring',add(p,Z,-.08*size),X,Y,size*(1.3+.23*sin(phase)),phase*.06,aura,.31*level)
      }else{
         const hoof=kind===6||kind===7,fox=kind===5;
         const gait=pace*(1-.51*hover),rise=(.91+.071*gait*abs(flap)+.013*sway);
         const body=compose(root,at([0,0,rise]),RX(.034*flap*gait),RY(.032*cos(phase)*gait));
         piece('',body);
         const face=compose(body,at(hoof?[0,1.022,.749]:[0,.711,.325]),RX((hoof?-.483:0)+.094*sin(phase-.3)),RZ(.134*sway));
         piece('Face',face);
         for(const s of sides)for(const f of sides){
           const ang=phase+(s===1?0:Math.PI)+(f===1?0:2.57),lift=Math.max(0,cos(ang));
           const arm=compose(body,at([s*.213,.526*f,-.013]),RX(.504*sin(ang)*gait+.64*f*hover+.102*f));
           const foot=compose(arm,at([0,.022,-.436]),RX(-f*(.053+.487*lift*gait+.43*hover)));
           piece('Arm',arm);piece('Foot',foot);
           if(!lite&&hover>.05&&level>0)glow(place(foot,0,0,-.42),.258*size,aura,level*.43*hover)
         }
         for(let j=fox?-3:0;j<=(fox?3:0);j++){
           const tail=compose(body,at([0,-.704,.023]),RZ(j*.351+.275*sin(phase*.61+.33*j)),RX((fox?-.412+.086*abs(j):.064)+.211*cos(phase*.575+.51*j)));
           piece('Tail',tail);
           if(fox&&!lite&&level>0)glow(place(tail,0,-1.17,.32),.255*size,aura,.41*level)
         }
         if(hover<.1&&dist<39)instance('glow',compose(root,at([0,0,.036]),sc(.624,1.172,1)),[.032,.051,.065],.51,3);
      }
      if(kind!==7&&!lite&&level>0){
         const r=kind===1||kind===3?.71:1.17;
         for(let j=0;j<level*(q+1)*2;j++){
           let a=j*2.4+.8*t;
           glow(place(root,r*cos(a),r*sin(a),.254+((t*.62+.384*j)%1)*.902),size*.054,aura,.719,true)
         }
      }
   }
   Travel.animals(t,h,eye,animal,instance,rune,glow,beam);
   if(Fate.mode)Almanac.animals(t,animal);
   if(Spirit.active)return;
   if(Fate.mode)Chronicle.escort(t,animal);
   Orders.beasts(t,h,eye,animal);
   if(selected&&!h.inspect&&!Travel.friend()){
      const bird=[1,3,4].includes(selected),size=factor[selected];
      const frameScale=Math.min(1,Math.max(.48,h.zoom/5.75),Math.max(.57,canvas.width/canvas.height));
      let a=h.heading+sin(t*.63)*.082,k=(1.54+size*.41)*frameScale;
      const pos=place(compose(at(h.p),RZ(a)),k,.235+.26*cos(t*.96),.18*air);
      const land=surface(pos[0],pos[1],pos[2]+.62);
      const floating=bird||land==null||land<pos[2]-1||air>.16;
      if(floating)pos[2]+=(bird?1.483:.36)+.114*sin(t*1.54);
      else pos[2]=land+.012;
      animal(selected,pos,a-.23+.41*sin(t*.67)*(1-h.run),size*(.79+.21*frameScale),t*(bird?3.86:1.4)+h.step*.82,.051+.921*h.run,floating?1:0,true)
   }
   function circle(kind,x,y,z,dist,speed,size,i){
      const a=t*speed+i,u=x+dist*cos(a),v=y+.67*dist*sin(a);
      if(hypot(eye[0]-u,eye[1]-v)>(70+q*36)*Math.max(1,size))return;
      let alt=z==null?surface(u,v,190):z+.823*cos(a*3);
      if(alt==null)return;
      animal(kind,[u,v,alt],Math.atan2(sin(a),.67*cos(a)),size,t*(kind===4?1.23:kind===7?6.285:3.59)+i)
   }
   if(offshore){
      circle(4,-87,-157,.33,56,.078,10.6,3);
      circle(3,0,406,332,31,.23,4.78,0);
      circle(3,0,634,356,41,.185,3.6,2)
   }else if(eye[0]<750){
      for(let i=0;i<(q?4:2);i++)circle(1,-5,-42,9.2+i*1.12,13+i*2,.263,1.05,i*.56);
      circle(5,-4,-280,null,4.35,.278,.609,.7);
      circle(5,-96,-53,null,4.659,.237,.72,2)
   }else{
      for(const m of Provinces.actors){
        if(m.type!=='boss'||Frontier.gone(m.id))continue;
        const dist=hypot(eye[0]-m.x,eye[1]-m.y,eye[2]-m.z);
        if(dist>217)continue;
        const dir=Math.atan2(m.x-h.p[0],h.p[1]-m.y);
        animal(8,[m.x,m.y,m.z],dir,3.33,t*2.8+m.id,.121)
      }
      for(let i=0;i<[3,5,8,10][q];i++)circle(7,2327+i*1.76,3798+i*1.77,null,16+i*.88,.184,1.17,i*.364);
      circle(2,5185,6201,null,10,.182,1.74,0);
      circle(2,3072,4979,null,9.52,.19,1.24,2);
      circle(6,7744,1532,null,5.61,.215,1.35,1);
      circle(6,8592,4908,null,7,.18,1.18,3);
      circle(5,954,-111,null,6.58,.24,.668,0)
   }
 }
 return {install,draw,enrich,get stats(){return {ready,visibleCount,partCount,selected}}}
})();
