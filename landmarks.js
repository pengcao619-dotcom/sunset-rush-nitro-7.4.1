// Foreground landmarks. All units are metres, except the rotation angles.
// Each district reuses one mesh, plus a separately rotating hub on the wind farm.
function streetModels(batch,metalPaint){
 const casting=(build,name,max=28)=>{
  const b=new Bodywork();build(b);const g=b.finish();g.name=name;return batch(g,metalPaint,max);
 };
 const light=surface(0xeae8db,.16),iron=surface(0x344455,.28),verm=surface(0xe34c29,.09),beam=surface(0xf8b549,.16),
  bulb=surface(0xffc670,0,10),aqua=surface(0x50e6ff,0,10),red=surface(0xff5447,0,10),pink=surface(0xff77d9,0,10);
 const fixtures={};
 fixtures.wind=casting(b=>{
  b.rod([0,0,0],[0,.57,0],.59,iron,12,.41);
  b.rod([0,.45,0],[0,8.15,0],.39,light,12,.17);
  b.box([0,8.15,-.24],[.62,.59,1.32],light);
  b.box([0,8.5,-.54],[.08,.12,.08],red);
  for(const h of [1,1.33])b.rod([0,h,0],[0,h+.12,0],.39,verm,12);
 },'wind-nacelle');
 const rotor=casting(b=>{
  b.ell([0,0,0],[.31,.31,.37],light,10);
  for(let i=0;i<3;i++){
   const a=i*TAU/3,c=Math.cos(a),s=Math.sin(a);
   const t=(x,y,z)=>[c*x-s*y,s*x+c*y,z];
   for(const k of [-1,1]){
    b.facet([t(.04,.13,.058*k),t(.24,.79,.045*k),t(.088,2.6,.023*k),t(-.044,2.6,0),t(-.095,.74,0),t(-.041,.14,0)],light);
    b.facet([t(.088,2.6,.023*k),t(0,3.19,0),t(-.044,2.6,0)],verm);
   }
  }
 },'turbine-blades');
 fixtures.cloud=casting(b=>{
  b.rod([0,0,0],[0,7.43,0],.57,light,12,.41);
  for(let y=1;y<6;y+=1.2)b.rod([0,y,0],[0,y+.28,0],.604-y*.019,verm,12);
  b.rod([0,7.1,0],[0,7.83,0],.73,iron,10,1.32);
  b.rod([0,7.81,0],[0,9.3,0],1.32,glass3,10,1.74);
  for(let n=0;n<10;n++){
   const c=Math.cos(n*TAU/10),s=Math.sin(n*TAU/10);
   b.rod([1.33*c,7.82,s*1.33],[1.75*c,9.34,s*1.75],.05,iron,4);
  }
  for(const [y,r,m] of [[7.8,1.43,aqua],[9.29,1.9,light],[9.49,1.72,iron]])b.rod([0,y,0],[0,y+.14,0],r,m,10);
  b.rod([0,9.55,0],[0,11.88,0],.065,iron,6);b.ell([0,11.97,0],[.14,.14,.14],red,6);
 },'observation-tower');
 fixtures.port=casting(b=>{
  for(const s of [-1,1]){
   b.box([0,.38,s*1.73],[1.23,.76,1.72],iron);
   for(const x of [-.43,.43])b.rod([x,.49,s*1.77],[x,6.5,s*.59],.158,beam,5);
   b.rod([0,6.5,.6*s],[0,9.3,0],.094,iron,5);
   b.rod([0,9.2,0],[0,6.7,3.93*s],.034,alloy,5);
  }
  b.box([0,6.48,0],[.92,.43,8.26],beam);b.box([-.47,6.5,0],[.05,.09,8.24],aqua);
  b.box([0,7.22,-1.1],[1.24,1.2,1.37],iron);b.box([0,7.35,-1.1],[1.27,.56,1.39],glass3);
  for(let x of [-.23,.23])for(let z of [2.39,3.38])b.rod([x,6.3,z],[x,4.5,z],.027,alloy,4);
  b.box([0,4,2.88],[.99,1.1,2.28],verm);
  for(let k=0;k<8;k++)b.box([-.5,4,1.91+k*.28],[.06,1.01,.052],iron);
  b.ell([0,9.32,0],[.12,.14,.12],red,6);
 },'dock-hoist');
 fixtures.orbit=casting(b=>{
  b.rod([0,0,0],[0,5.9,0],.164,iron,8,.083);
  b.ell([0,6.54,0],[1.25,1.25,1.25],surface(0x734695,.46),16);
  b.part(new T.TorusGeometry(1.31,.066,5,30),pink,[0,6.54,0]);
  b.part(new T.TorusGeometry(2.09,.068,5,32),aqua,[0,6.54,0],[1.35,.49,0]);
  b.ell([-1.41,7.89,0],[.22,.22,.22],bulb,9);
 },'planet-sculpture');
 for(const theme of ['aurora','lava'])fixtures[theme]=casting(b=>{
  const ice=theme==='aurora',R=rand(728);
  for(let j=-3;j<=3;j++){
   const x=R()*.77-.42,z=j*.43,h=6.88-Math.abs(j)*1.32+R();
   const knot=[x*.84,h*.69,z*1.25],tip=[x*.5,h,z*1.4];
   const wall=surface(ice?0x269eb8:0x553439,.36),top=ice?surface(0x90e7ff,.45):iron;
   b.rod([x,.01,z],knot,.5,wall,5,.42);b.rod(knot,tip,.43,top,5,.034);
   b.rod([x-.45,.12,z],[knot[0]-.42,knot[1],knot[2]],.033,ice?aqua:red,4);
  }
 },theme+'-columns');
 fixtures.bamboo=casting(b=>{
  const bark=surface(0x376041,.04),joint=surface(0x7d9761,.08),R=rand(415);
  for(let i=-2;i<=2;i++){
   const h=5.68+R()*2.59,x=R()-.48,z=i*.45;
   b.rod([x,0,z],[x,h,z*1.97],.09,bark,6,.047);
   for(let n=0;n<6;n++){
    const y=h*(.1+.152*n),a=z*(1+y/h);
    b.rod([x,y,a],[x,y+.045,a],.094-y*.004,joint,5);
    if(n<3)continue;
    for(const s of [-1,1]){
     const dz=s*(.59+R()*.57),dx=s*(.49+R()*.46),end=[x+dx,y+.47,a+dz];
     b.rod([x,y,a],end,.027,bark,4,.012);
     for(let k=0;k<8;k++){
      const f=.24+.12*k,px=x+dx*f,py=y+.47*f,pz=a+dz*f;
      const w=R()*.93-.46,v=R()*.93-.46,t=.17+R()*.48;
      b.facet([[px,py,pz],[px+w*.42-.075,py+.12,pz+v*.5],[px+w,py-t,pz+v],[px+w*.5+.075,py+.042,pz+v*.46]],surface([0x49894b,0x246447,0x5f9546][k%3],.026));
     }
    }
   }
  }
  b.box([0,1.91,0],[.15,3.82,.15],iron);b.box([0,3.82,0],[.24,.18,3.3],verm);
  for(let s of [-1,1]){
   b.rod([0,3.82,s*1.3],[0,2.58,s*1.3],.025,iron,5);
   b.ell([0,3.07,s*1.3],[.29,.41,.29],red,9);
   b.rod([0,2.59,s*1.3],[0,2.72,s*1.3],.14,beam,7);
  }
 },'lantern-grove');
 const cedar=casting(b=>{
  const R=rand(3309),wood=surface(0x654c50,.05),snow=surface(0xf4fbff,.04),shade=surface(0xaccee2,.05),pine=surface(0x214a52,.02);
  b.rod([0,0,0],[0,8.5,0],.21,wood,7,.03);
  for(let j=0;j<11;j++){
   const h=1.05+j*.68,r=2.06-j*.144;
   for(let i=0;i<9;i++){
    const a=(i+.38*j)*TAU/9,d=r*(.79+.25*R()),y=h+R()*.4;
    const p=(da,len,dh)=>[Math.cos(a+da)*d*len,y+dh,Math.sin(a+da)*d*len];
    const p0=p(0,.035,1.33),p1=p(-.45,.73,.11),p2=p(0,1,-.21),p3=p(.45,.73,.13),ridge=p(.03,.57,.58);
    b.facet([p0,p1,p2,p3],pine);b.facet([p0,p1,ridge],shade);b.facet([p0,ridge,p3],snow);
    b.facet([p1,p(-.018,.93,-.055),ridge],shade);b.facet([ridge,p(.018,.93,-.055),p3],snow);
   }
  }
 },'snow-cedar',38);
 const pines=casting(b=>{
  const R=rand(958);
  for(let i=0;i<8;i++){
   const x=R()*6-3,z=i*1.97-7,h=3+R()*6;
   for(let j=0;j<3;j++){
    const y=h*(.09+.27*j),w=h*(.25-.05*j);
    b.rod([x,y,z],[x,y+.43*h,z],w,surface([0x315468,0x59798c,0xc2d9e9][j],.03),6,.024);
   }
  }
 },'cedar-forest',40);
 const fence=casting(b=>{
  const oak=surface(0x926548,.056),white=surface(0xfff4d9,.07);
  for(const y of [.43,.96])b.box([0,y,0],[.096,.134,5.05],white);
  b.box([0,.62,-2.5],[.17,1.24,.17],oak);b.box([0,1.19,-2.5],[.19,.12,.19],white);
 },'meadow-fence',98);
 const yacht=casting(b=>{
  b.rod([0,.1,-2.4],[0,.12,2.5],.164,light,7,.47);
  b.box([0,.39,.34],[1.26,.32,3.39],light);b.box([0,.62,.52],[.91,.22,1.86],iron);
  b.rod([0,.4,0],[0,6.84,0],.044,iron,5,.021);
  b.facet([[0,1.23,-2.82],[.34,1.32,-.93],[.02,6.58,-.12]],light);
  b.facet([[.34,1.32,-.93],[0,1.31,-.08],[.02,6.58,-.12]],light);
  b.facet([[0,1.24,.2],[0,5.7,.19],[.18,1.24,2.08]],beam);
  b.ell([0,6.86,0],[.085,.085,.085],bulb,7);
 },'bay-sail',14);
 const sampan=casting(b=>{
  const wood=surface(0x663f32,.09),reeds=surface(0xaa7747,.02);
  b.box([0,.22,0],[1.24,.36,4.82],wood);
  for(const s of [-1,1]){
   b.box([0,.45,s*2.61],[1.12,.24,.94],wood,[-s*.36,0,0]);
   b.rod([s*.56,.35,0],[s*.56,1.13,0],.05,wood,5);
  }
  for(let j=0;j<10;j++){
   const roof=(a,z)=>[.72*Math.cos(a*PI/10),.82+.83*Math.sin(a*PI/10),z];
   b.facet([roof(j,-1.44),roof(j+1,-1.44),roof(j+1,1.44),roof(j,1.44)],reeds);
   if(!(j%2))b.rod(roof(j,-1.44),roof(j,1.44),.034,wood,5);
  }
  b.rod([.53,.31,-2.08],[.53,1.78,-2.08],.028,wood,5);b.ell([.53,1.41,-1.95],[.152,.22,.15],red,7);
 },'river-skiff',12);
 const mesa=casting(b=>{
  const R=rand(312),layers=[0x652e36,0x783536,0x9d4431,0xb95a39,0x993728,0x984029,0xd67542,0xda8649];
  for(let k=0;k<4;k++){
   const x=R()*6-2,z=k*6-10,w=3.65+R()*4,h=7+R()*15,delta=R();
   const pt=(n,layer)=>{
    const angle=n*TAU/9+delta,inset=[1,.81,.8,.71,.62,.62,.59,.61,.53][layer],r=w*(inset+.062*Math.sin(angle*6+k));
    return [x+r*Math.cos(angle),-.12+h*([0,.22,.28,.43,.65,.76,.87,.97,1][layer]+.008*Math.cos(angle*4)),z+1.19*r*Math.sin(angle)];
   };
   for(let j=0;j<8;j++)for(let n=0;n<9;n++){
    b.facet([pt(n,j),pt(n+1,j),pt(n+1,j+1),pt(n,j+1)],surface(layers[j],.012));
    if(j===7)b.facet([pt(n,8),pt(n+1,8),[x,h,z]],surface(0xedab69,.015));
   }
  }
 },'sandstone-bluff',25);
 const plane=casting(b=>{
  b.ell([0,0,0],[1.07,1.12,10.25],light,13);
  b.ell([0,.48,8.34],[.658,.376,1.04],glass3,8);
  b.facet([[0,.4,-9.67],[0,3.96,-10.02],[0,3.76,-9.22],[0,.45,-5.92]],verm);
  for(const s of [-1,1]){
   b.facet([[0,.24,-3.02],[s*9.54,.75,-4.38],[s*9.54,.75,-3.08],[0,.24,2.3]],light);
   b.facet([[0,.2,-8.7],[s*3.5,.6,-9.1],[s*3.6,.6,-8.66],[0,.2,-7.16]],light);
   b.rod([s*3.23,-.32,-1.17],[s*3.23,-.32,1.4],.57,verm,10,.69);
   b.rod([s*3.23,-.32,1.4],[s*3.23,-.32,1.44],.56,iron,10);
   b.ell([s*9.54,.75,-3.1],[.14,.12,.14],s>0?red:aqua,6);
   for(let i=-5;i<6;i++)b.box([s*(1.02-.009*i*i),.26,i*1.13],[.14,.24,.36],glass3);
  }
 },'departing-airliner',5);
 const freight=casting(b=>{
  for(let i=0;i<5;i++){
   const z=(i%3-1)*6.32,y=i<3?1.22:3.72,m=surface([0xb43839,0x298698,0xdf873d,0x445f89,0xc4343d][i],.15);
   b.box([0,y,z],[2.52,2.42,6.15],m);
   for(let j=-9;j<10;j++)b.box([1.28,y,z+j*.303],[.087,2.24,.092],m);
   for(const s of [-1,1])b.box([s*.42,y,z+3.12],[.053,2.32,.08],light);
  }
 },'quay-cargo',8);
 const planter=casting(b=>{
  b.box([0,.27,0],[.99,.51,2.86],surface(0x7c7372,.08));
  b.box([0,.54,0],[1.07,.102,2.93],light);b.box([0,.594,0],[.92,.035,2.78],iron);
  for(let k=-2;k<=2;k++)b.part(new T.DodecahedronGeometry(.54),surface(k%2?0x416946:0x587440,.025),[.06*Math.sin(k*4),.69,k*.521],[.4,k*.82,.11],[.89,.79,.97]);
 },'pavement-planters',34);
 return (pos,at,orient,time)=>{
  const theme=route.theme,model=fixtures[theme];
  if(theme==='sakura')return;
  // Objects are keyed by world distance, so reversing follows the exact same banks.
  for(const s of [-1,1]){
   const angle=s<0?PI:0;
   const row=(step,offset,draw,end=248)=>{
    for(let j=Math.floor((pos-28-offset)/step);j*step+offset-pos<end;j++){
     const u=j*step+offset-pos;if(u< -26)continue;
     const k=.5+.5*Math.sin(j*23.715+s*1.6+route.seed);
     draw(u,j,k);
    }
   };
   if((theme==='coast'&&s<0)||(theme==='bay'&&s>0)){
    row(61,22,(u,j,k)=>{
     const size=1.13+k*.64;
     yacht(at(u)+s*(19+15*k),-.32+.06*Math.sin(time*1.12+j),-u,orient(u)+.84+j*1.4,size,size,size,0,.048*Math.sin(time+j));
    });
   }else if(theme==='snow'){
    row(11,s>0?10:4,(u,j,k)=>{
     const v=u+k*3,size=.67+.58*k;
     cedar(at(v)+s*(10.9+2.8*(1-k)),.119,-v,j*2.13,size,size,size);
    },155);
    row(16,s*7,(u,j,k)=>pines(at(u)+s*(18+7*k),.08,-u,orient(u)+k,.98,1.03+.56*k,1.2));
   }else if(theme==='wind'){
    row(5,0,(u,j,k)=>{const dx=at(u+2.5)-at(u-2.5);fence((at(u-2.5)+at(u+2.5))*.5+s*9,.112,-u,-Math.atan(dx/5),1,1,Math.hypot(1,dx/5))},196);
    row(47,s>0?40:28,(u,j,k)=>{
     const d=15.7+8*k,v=u+k*6,a=orient(v)-s*.62+.19*k,x=at(v)+s*d,size=1.16+.6*k;
     model(x,.119,-v,a,size,size,size);
     rotor(x+Math.sin(a)*.61*size,.119+8.15*size,-v+Math.cos(a)*.61*size,a,size,size,size,0,j*1.52+s*.76+time*1.44);
    });
   }else if(theme==='desert'){
    row(49,s<0?25:50,(u,j,k)=>{
     if((j+(s>0?1:0))%4!==0)mesa(at(u)+s*(21+9*k),-.18,-u,orient(u)+.42*(k-.5),1.06,.48+.63*k,1.21);
    });
   }else if(theme==='bamboo'){
    row(s<0?32:15,s<0?19:8,(u,j,k)=>{
     const d=u+4*k;model(at(d)+s*9.38,.119,-d,orient(d)+angle+.27*(k-.5),.96,.86+.28*k,1.06);
    });
    if(s<0)row(59,19,(u,j,k)=>sampan(at(u)-16-3*k,-.32+.035*Math.sin(time+j),-u,orient(u)+k,1.2,1.2,1.2));
   }else if(theme==='cloud'){
    if(s>0){
     row(168,45,(u,j,k)=>model(at(u)+22,.119,-u,orient(u),1.43,1.43,1.43));
     row(230,84-time*11,(v,j,k)=>{
      if(v< -15||v>273)return;
      plane(at(v)+27,10.9+8*k+.4*Math.sin(time),-v,-.42,1.18,1.18,1.18,-.082,.12);
     },274);
    }
   }else if(theme==='port'){
    if(s>0)row(39,14,(u,j,k)=>model(at(u)+10.05,.119,-u,orient(u),1.24,1.32+.4*k,1.31));
    else row(52,23,(u,j,k)=>{if(!builtLot('port',-1,j*2+1))freight(at(u)-12.9,.119,-u,orient(u))});
   }else if(theme==='lava'||theme==='aurora'){
    row(26,s<0?12:20,(u,j,k)=>{
     const v=u+k*5,d=10.65+6*k;
     model(at(v)+s*d,.1,-v,orient(v)+angle-.53+.76*k,1.5,.54+k*1.05,1.48,0,s*(k-.4)*.15);
    });
   }else if(theme==='orbit'){
    row(56,s<0?13:31,(u,j,k)=>model(at(u)+s*9.42,.119,-u,orient(u)+angle+.6*k,1,1,1));
    row(26,s<0?3:14,(u,j,k)=>planter(at(u)+s*8.96,.119,-u,orient(u)),190);
   }else if(theme==='pyramid'){
    row(54,s<0?22:38,(u,j,k)=>{
     const v=u+k*4;
     // The event pyramid's footprint is wider than the road, so bluffs only
     // appear on the open desert stretches between skyways.
     if(route.pyramids?.some(e=>pos+v>e.start-6&&pos+v<e.launch+134))return;
     mesa(at(v)+s*(23+9*k),-.18,-v,orient(v)+.42*(k-.5),.98,.46+.58*k,1.12);
    });
   }
  }
 };
}
