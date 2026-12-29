// Authored as local joint-space surfaces, in metres. Parents & runtime motion in kin.js.
export function sculpt({asset,grid,tube,oval,cord,loop,save,low}){
 const {sin,cos,PI}=Math,T=2*PI;
 const pearl='fff4dc',ink='202337',ruby='c43725',brass='edb34b',sea='45d9bf';
 const part=(name,fn)=>asset('ling'+name,fn,true);
 const o=(x,y,z,r,w,h,c,k=13)=>oval(x,y,z,r,w,h,c,k,low()?7:14,low()?4:8);
 const spike=(a,b,r,c)=>tube(a,b,r,c,13,low()?4:7,.003);
 const sides=[-1,1];
 // A closed tapered cross section along the axial curve, for bodies, necks and feather shafts.
 function loft(knots,c,n=14,k=13){
    grid(low()?6:n,knots.length-1,(u,v)=>{
      const j=v*(knots.length-1),a=Math.floor(j),b=Math.min(a+1,knots.length-1);
      const [y,z,w,h,x=0]=knots[a].map((p,i)=>p+(knots[b][i]-p)*(j-a));
      return [x+cos(u*T)*w,y,z-sin(u*T)*h]
    },c,k)
 }
 const species=[
   ['Ho','efe7d7','343040','65eaef'],['Lan','248881','11354a','ffc656'],
   ['HoLy','fff0d2','ac512c','ff89a4'],['Ma','ae623d','412320','f2c994'],['Lang','405369','162639','ffb048']
 ];
 for(const [id,coat,dark,light] of species){
   const elk=id==='Lan',wolf=id==='Lang',fox=id==='HoLy',tiger=id==='Ho',hoof=elk||id==='Ma';
   part(id,()=>{
     loft([[-.94,0,.04,.04],[-.82,.04,.29,.3],[-.6,.06,.37,.38],[-.26,.0,.34,.32],[.08,-.017,.36,.34],[.42,.02,.4,.411],[.64,.084,.34,.355],[.79,.1,.05,.03]],coat);
     if(hoof){
       loft([[.17,.16,.04,.09],[.38,.28,.26,.34],[.56,.41,.27,.396],[.78,.587,.22,.34],[.94,.663,.16,.246],[1.07,.71,.043,.1]],coat);
       for(let j=0;j<10;j++)spike([0,.18+.063*j,.413+.059*j],[.046*cos(j),-.21+.071*j,.44+.062*j],.108,elk?brass:dark);
     }else o(0,.54,.205,.31,.34,.35,coat);
     for(const s of sides){
       if(wolf)for(let j=0;j<12;j++){
         spike([s*.198,.144+j*.044,.222-j*.012],[s*(.397+.109*sin(j*.76)),-.238+j*.053,.58-j*.078],.143,j%3?dark:'778898');
         spike([s*.095,.26+j*.032,.26],[s*.175,-.29+j*.041,.671-j*.024],.099,j%3?coat:'8b9da7')
       }
       if(tiger)for(let j=0;j<7;j++){
          let y=-.66+j*.202;
          spike([s*.07,y,.358+.046*cos(6*y)],[s*.379,y-.136,-.046+.09*sin(j)],.068,dark);
          spike([s*.29,y-.08,.214],[s*.383,y+.014,-.16],.044,dark)
       }
       if(elk&&!low())for(let j=0;j<6;j++)for(let k=0;k<3;k++){
         o(s*(.339-.043*k),-.62+.2*j-.04*k,-.011+.128*k,.065,.145,.112,(j+k)%2?'60baa0':'50a18c');
       }
       cord([[s*.24,.65,.32],[s*.38,.43,.042],[s*.262,.504,-.19],[0,.705,-.238]],.029,brass,3);
       if(fox||elk)for(let j=0;j<6;j++)spike([s*.19,.494,.21-j*.043],[s*(.526-.015*j),.32,.41-.137*j],.128,pearl)
     }
     o(0,.719,-.22,.077,.045,.096,light,12);
   });
   part(id+'Face',()=>{
     const muzzle=hoof?.42:wolf?.379:fox?.34:.286;
     o(0,.028,.007,.272,.25,.268,coat);
     loft([[.065,-.063,.21,.177],[.178,-.085,.197,.154],[muzzle+.074,-.132,hoof?.14:.108,.092],[muzzle+.115,-.116,.03,.042]],hoof?coat:pearl);
     o(0,muzzle+.081,-.098,.081,.045,.053,ink);
     for(const s of sides){
        const cheek=s*.172;
        o(cheek,.201,.046,.072,.044,.042,ink);
        o(cheek,.228,.045,.042,.028,.029,light,12);
        if(!low())o(cheek,.254,.045,.011,.01,.026,ink);
        spike([s*.093,.23,.084],[s*.272,.141,.153],.039,elk?brass:dark);
        if(tiger){
          for(let j=0;j<3;j++)spike([s*.076,.195,.166+.018*j],[s*(.201-.036*j),.149,.109+.051*j],.023,dark);
          if(!low())for(let j=0;j<4;j++)spike([s*.06,.344,-.12+j*.014],[s*(.37+.033*j),.34+.027*j,-.197+.041*j],.005,pearl);
          
          o(s*.177,-.048,.226,.114,.066,.102,dark);
          for(let j=0;j<3;j++)spike([s*.24,.115,.047-j*.082],[s*.34,.01,-.098-j*.062],.063,dark)
        }else{
          spike([s*.149,-.034,.179],[s*.268,-.062,fox?.425:.388],.137,coat);
          spike([s*.149,.027,.206],[s*.261,-.032,fox?.478:.384],.083,fox?'d26c52':ink)
        }
        if(elk){
           cord([[s*.107,.01,.18],[s*.188,-.166,.474],[s*.282,-.345,.56]],.052,brass,3,7);
           for(let j=0;j<3;j++)spike([s*(.15+.066*j),-.136-.114*j,.43+.065*j],[s*(.265+.063*j),-.126-.178*j,.69+.06*j],.041,brass)
        }
        if(wolf){
          spike([s*.173,.07,.19],[s*.24,-.15,.491],.129,dark);
          spike([s*.104,.314,-.11],[s*.117,.355,-.243],.037,pearl);
          for(let k=0;k<6;k++)spike([s*.134,.073,-.037*k],[s*.43,-.098,.175-.091*k],.094,k%2?'8899ad':dark)
        }
        if(fox||elk)for(let j=0;j<4;j++)spike([s*.168,.034,-.03*j],[s*.41,-.11,.176-j*.15],.081,pearl);
     }
     spike([0,.167,.225],[0,.281,.068],.057,elk||fox?brass:dark)
   });
   part(id+'Arm',()=>{
      o(0,.015,-.146,.152,.2,.324,coat);
      tube([0,0,-.208],[0,.022,-.485],.138,coat,13,8,.069);
      if(tiger)spike([.124,.118,-.126],[.148,-.158,-.089],.044,ink)
   });
   part(id+'Foot',()=>{
      tube([0,0,0],[0,0,-.412],.086,hoof?dark:coat,13,7,.066);
      tube([0,0,-.216],[0,0,-.282],.082,brass,3,8,.087);
      o(0,.045,-.412,.096,.14,.095,hoof?ink:pearl);
      if(!hoof&&!low())for(let j=-1;j<2;j++)spike([.053*j,.13,-.412],[.061*j,.238,-.465],.02,brass)
   });
   part(id+'Tail',()=>{
      if(wolf){
        loft([[-1.49,-.23,.008,.008],[-1.25,-.36,.112,.126],[-.88,-.271,.162,.197],[-.46,-.083,.151,.198],[0,.015,.044,.078]],dark);
        for(let j=0;j<6;j++)spike([0,-.15*j,-.03*j],[.086*cos(5*j),-.15*j-.498,.164-.037*j],.082,coat)
      }else if(fox){
        loft([[-1.4,.53,.003,.003],[-1.23,.286,.086,.09],[-.988,.171,.177,.143],[-.74,.102,.174,.179]],pearl);
        loft([[-.955,.157,.161,.149],[-.671,.076,.187,.183],[-.424,0,.139,.137],[0,0,.038,.05]],'e59050')
      }else{
        for(let j=0;j<8;j++){
          const p=i=>[0,-i*.126,hoof?-i*.072:-.29*sin(i*.492)];
          tube(p(j),p(j+1),hoof?.152-j*.014:.05,hoof?(elk?brass:dark):j%2?ink:coat,13,6,hoof?.138-j*.014:.051)
        }
      }
   })
 }
 for(const id of ['Hac','Tuoc']){
   const fire=id==='Tuoc',c=fire?'dc4022':pearl,w=fire?'ffaf3c':'c1d3dd',end=fire?'e94b14':ink;
   part(id,()=>{
     loft([[-.87,0,.029,.02],[-.45,-.02,.186,.138],[0,-.02,.226,.234],[.264,.012,.188,.168],[.48,.023,.049,.069]],c);
     for(const s of sides)tube([s*.08,-.37,0],[s*.106,-1.31,-.044],.032,ink,13,5,.013)
   });
   part(id+'Neck',()=>{
     loft([[0,0,.104,.12],[.18,.093,.11,.129],[.295,.28,.069,.157],[.372,.437,.071,.16],[.516,.525,.082,.093],[.59,.544,.023,.045]],fire?ruby:pearl);
     o(0,.58,.528,.111,.174,.106,c);o(0,.572,.605,.087,.093,.046,ruby);
     spike([0,.697,.529],[0,1.124,.493],.067,brass);
     for(const s of sides){
       o(s*.095,.63,.54,.024,.03,.023,ink);
       if(fire)spike([s*.046,.527,.59],[s*.104,.173,.752],.065,brass)
     }
   });
   part(id+'Wing',()=>{
     for(let j=0;j<14;j++){
        let a=.08+j*.115;
        const x=.118+.65*sin(a),y=-.166+.492*sin(a)-.33*cos(a);
        const b=[.12+.72*sin(a),-.91+.86*sin(a),.047+.143*sin(a)];
        if(low()&&j%2)continue;
        tube([x*.31,y*.26,.068],b,low()?.128:.088,j%2?c:w,13,6,.008)
     }
     o(.361,.071,.087,.482,.246,.092,c);
     if(!low())for(let j=0;j<12;j++){
        const x=j*.06+.063,y=.19*sin(.68+j*.155);
        const a=[x,y,.144+.04*sin(j*.26)];
        spike(a,[x+.096,-.445+.17*j/12,.098],.064,j%3?c:w)
     }
   });
   part(id+'Tip',()=>{
     for(let j=0;j<12;j++){
       if(low()&&j%2)continue;
       let a=j*.137;
       const tip=[.386+.84*sin(a),-1+.986*sin(a)-.14*a,.139+.211*sin(a)];
       tube([.03,.129-.094*cos(a),0],tip,low()?.155:.104,j<7?end:w,13,7,.002);
       spike([.02,.151-.16*cos(a),.057],tip.map(x=>x*.72),.069,j%3===0?brass:c)
     }
   });
   part(id+'Tail',()=>{
     const d=fire?2.12:.49;
     loft([[-d,.12,.003,.003],[-.84*d,.05,.068,.042],[-.46*d,-.066,.083,.045],[0,0,.029,.028]],end);
     if(fire){o(0,-.79*d,.111,.059,.24,.037,brass);o(0,-.81*d,.15,.044,.13,.03,'fff282',12)}
   })
 }
 part('Quy',()=>{
    o(0,0,0,.765,1,.432,'204751');o(0,0,-.121,.78,1.059,.256,'b39864');
    for(let j=0;j<=12;j++){
       let a=T*j/12,r=j===12?0:.707;
       const x=r*.74*cos(a),y=r*sin(a),z=r?.238:.43;
       o(x,y,z,r?.234:.4,r?.283:.489,.137,j%2?'29796b':'315666');
       spike([x,y,z],[x*1.21,y*1.21-.094,z+(r?.329:.561)],.123,brass)
    }
    for(let j=0;j<20;j++){
      let a=T*j/20;
      o(.734*cos(a),sin(a),.005,.109,.145,.064,j%2?sea:brass,3)
    }
 });
 part('QuyHead',()=>{
    loft([[0,0,.164,.141],[.46,.19,.188,.175],[.762,.28,.264,.247],[.93,.21,.16,.132],[1.016,.162,.008,.008]],'3f8673');
    for(const s of sides){
       o(s*.178,.829,.308,.049,.063,.048,sea,12);
       spike([s*.178,.644,.377],[s*.38,.245,.62],.087,brass)
    }
 });
 part('QuyFin',()=>loft([[-.608,-.38,.015,.02,.62],[-.305,-.24,.304,.093,.448],[0,-.114,.29,.113,.264],[.203,0,.013,.01,0]],'5f9789'));
 part('QuySnake',()=>tube([0,0,0],[0,.205,0],.065,'195457',13,9,.069));
 save('Creatures','guardians','Linh thú')
}
