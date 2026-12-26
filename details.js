// Per-map roadside micro-details. Each theme gets one or two instanced fixtures
// placed on its land or water side, outside the guardrail so the racing line
// stays clear. Geometry is built once and drawn only for the active theme.
function createDetails(scene,U,batch){
 const paint=shade(shellV,shellF,{...U,lacquer:unif(V(1,1,1)),braking:unif(0)});
 const batches=[];
 const casting=(draw,max=40)=>{const b=new Bodywork();draw(b);const place=batch(b.finish(),paint,max);batches.push(place);return place};
 const wood=surface(0x855a3c,.07),darkWood=surface(0x4d3527,.05),stone=surface(0x9a9690,.08),iron=surface(0x343b46,.26);
 const red=surface(0xd94731,.16),gold=surface(0xe6b85c,.28),straw=surface(0xe1b65b,.03),green=surface(0x3d7a48,.06);
 const glowWarm=surface(0xffd890,0,10),glowCyan=surface(0x6cecff,0,10),glowViolet=surface(0xd56bff,0,10),glowLava=surface(0xff6a1e,0,10);
 const fixtures={};
 // 0 coast: a surfboard rack on the land side, bright boards read at speed.
 fixtures.coast=casting(b=>{
  for(const z of [-.55,.55]){
   b.rod([-.85,0,z],[-.85,1.86,z],.07,wood,6);b.rod([.85,0,z],[.85,1.86,z],.07,wood,6);
  }
  b.rod([-1,1.83,0],[1,1.83,0],.055,wood,6);b.rod([-1,.55,0],[1,.55,0],.045,wood,6);
  b.box([0,.025,0],[2.5,.05,1.6],surface(0xc4a36e,.04));
  [0xff6b5a,0x48c9c0,0xffd15a,0xf2ede2].forEach((c,i)=>{
   const x=-.6+i*.4;
   b.rod([x,.15,.02],[x,1.95,.02],.13,surface(c,.3,1),10,.105);
   b.rod([x,1.95,.02],[x,2.12,.02],.105,surface(c,.3,1),8,.012);
  });
  b.rod([-1.02,1.83,0],[-1.02,2.6,0],.022,wood,5);
  b.facet([[-1.02,2.56,0],[-.24,2.37,0],[-1.02,2.22,0]],surface(0xff7a5c,.2));
 },36);
 // 1 bay: striped harbor buoys with a warm lamp, bobbing on the water side.
 fixtures.bay=casting(b=>{
  const redBuoy=surface(0xd84232,.2),whiteBuoy=surface(0xf2eee2,.2);
  b.rod([0,-.32,0],[0,.18,0],.62,redBuoy,10,.55);
  b.rod([0,.18,0],[0,.95,0],.42,whiteBuoy,10,.34);
  b.rod([0,.95,0],[0,1.25,0],.22,redBuoy,10);
  b.rod([0,1.25,0],[0,1.85,0],.045,iron,6);
  b.ell([0,1.94,0],[.14,.14,.14],glowWarm,8);
  b.part(new T.TorusGeometry(.32,.04,5,18),iron,[0,1.36,0],[PI/2,0,0]);
 },30);
 // 2 desert: saguaro cactus clusters with a few yellow blossoms.
 fixtures.desert=casting(b=>{
  const rib=surface(0x6a9a58,.05),bloom=surface(0xf7d65a,.05);
  b.rod([0,0,0],[0,3.05,0],.34,green,9,.27);b.rod([0,3.05,0],[0,3.42,0],.2,green,8,.11);
  b.rod([-.26,1.12,0],[-1.0,1.12,0],.2,green,8,.17);b.rod([-1.0,1.12,0],[-1.0,2.22,0],.19,green,8,.14);
  b.rod([.26,1.52,.04],[.96,1.52,.04],.18,green,8,.15);b.rod([.96,1.52,.04],[.96,2.52,.04],.17,green,8,.12);
  for(const [x,y] of [[0,3.4],[-1,2.21],[.96,2.51]])b.ell([x,y,0],[.11,.09,.11],bloom,6);
  for(let i=0;i<6;i++){const a=i*TAU/6;b.rod([Math.cos(a)*.3,.25,Math.sin(a)*.3],[Math.cos(a)*.25,2.9,Math.sin(a)*.25],.025,rib,4)}
  // a small barrel cactus at the base
  b.ell([1.1,.36,.45],[.38,.42,.38],green,9);b.ell([1.1,.8,.45],[.09,.09,.09],bloom,6);
 },40);
 // 3 sakura: vermilion torii gates over the road and stone lanterns on both banks.
 const torii=casting(b=>{
  for(const s of [-1,1]){
   b.rod([s*9.3,0,0],[s*9.3,5.9,0],.42,red,10,.33);
   b.rod([s*9.3,.3,0],[s*9.3,.8,0],.5,surface(0x55241f,.1),10,.46);
  }
  b.box([0,6.05,0],[21.2,.42,.72],red);
  b.box([0,6.32,0],[22.6,.28,.94],surface(0x5c2a22,.1));
  b.box([0,6.49,0],[22.8,.12,1.0],gold);
  b.box([0,5.2,0],[18.2,.34,.42],red);
  b.box([0,5.86,0],[.62,.9,.5],gold);
  for(const s of [-1,1]){
   b.rod([s*4.8,5.15,0],[s*4.8,4.70,0],.035,darkWood,5);
   b.ell([s*4.8,4.40,0],[.24,.30,.24],glowWarm,9);
  }
 },6);
 const sakuraLantern=casting(b=>{
  b.box([0,.18,0],[.86,.36,.86],stone);
  b.rod([0,.36,0],[0,1.25,0],.19,stone,7,.16);
  b.box([0,1.32,0],[.7,.12,.7],stone);
  b.box([0,1.62,0],[.52,.48,.52],glowWarm);
  for(const sx of [-1,1])for(const sz of [-1,1])b.rod([sx*.3,1.38,sz*.3],[sx*.3,1.86,sz*.3],.045,stone,5);
  b.facet([[-.52,1.86,.52],[.52,1.86,.52],[0,2.2,0]],stone);
  b.facet([[.52,1.86,.52],[.52,1.86,-.52],[0,2.2,0]],stone);
  b.facet([[.52,1.86,-.52],[-.52,1.86,-.52],[0,2.2,0]],stone);
  b.facet([[-.52,1.86,-.52],[-.52,1.86,.52],[0,2.2,0]],stone);
  b.ell([0,2.26,0],[.09,.13,.09],surface(0x7a8a6b,.04),6);
 },40);
 // 4 wind: round hay bales in the pastures.
 fixtures.wind=casting(b=>{
  const band=surface(0xa46b35,.05);
  b.part(new T.CylinderGeometry(.72,.72,.98,14),straw,[0,.74,0],[0,0,PI/2]);
  for(const x of [-.3,.3])b.part(new T.TorusGeometry(.73,.036,5,16),band,[x,.74,0],[0,PI/2,0]);
  b.part(new T.CylinderGeometry(.55,.55,.8,12),straw,[.9,.57,.32],[.1,0,PI/2]);
  b.part(new T.TorusGeometry(.56,.03,5,14),band,[1.02,.57,.32],[0,PI/2,0]);
 },36);
 // 5 cloud: drifting hot-air balloons above the airfield.
 fixtures.cloud=casting(b=>{
  b.ell([0,0,0],[1.7,2.1,1.7],surface(0xff7b6b,.22,1),14);
  b.part(new T.TorusGeometry(1.43,.07,5,18),surface(0xffe6a0,.2),[0,-.55,0],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.93,.07,5,18),surface(0xffe6a0,.2),[0,-1.42,0],[PI/2,0,0]);
  b.box([0,-2.55,0],[.72,.58,.72],wood);
  for(const sx of [-1,1])for(const sz of [-1,1])b.rod([sx*.45,-1.85,sz*.45],[sx*.32,-2.3,sz*.32],.025,darkWood,4);
  b.ell([0,-2.22,0],[.1,.16,.1],glowWarm,6);
 },10);
 // 6 snow: scarf-wearing snowmen beside the road.
 fixtures.snow=casting(b=>{
  const snow=surface(0xf4fbff,.03),coal=surface(0x1a1d24,.06),carrot=surface(0xff8a2a,.12),scarf=surface(0xd94a3c,.12);
  b.ell([0,.62,0],[.68,.62,.62],snow,12);
  b.ell([0,1.42,0],[.5,.5,.48],snow,12);
  b.ell([0,2.05,0],[.35,.36,.34],snow,12);
  for(const s of [-1,1]){
   b.ell([s*.13,2.12,.32],[.055,.065,.05],coal,6);
   b.rod([s*.32,1.52,0],[s*.95,1.86,.05],.035,surface(0x5a4030,.05),5);
   b.rod([s*.8,1.78,.04],[s*.98,1.98,.1],.028,surface(0x5a4030,.05),4);
  }
  b.rod([0,2.04,.33],[0,2.0,.68],.055,carrot,7,.012);
  for(const y of [1.28,1.48,1.68])b.ell([0,y,.47],[.05,.05,.04],coal,6);
  b.part(new T.TorusGeometry(.36,.075,5,16),scarf,[0,1.8,0],[PI/2,0,0]);
  b.box([.28,1.55,.32],[.14,.62,.08],scarf,[.15,0,.25]);
  b.rod([0,2.32,0],[0,2.64,0],.22,coal,9,.25);b.rod([0,2.3,0],[0,2.36,0],.38,coal,10);
 },40);
 // 7 bamboo: a wooden water wheel on the river side; wheel and frame are separate so the wheel can turn.
 const wheelFrame=casting(b=>{
  for(const z of [-.9,.9]){
   b.rod([0,.1,z],[-.95,2.15,z],.09,wood,6);b.rod([0,.1,z],[.95,2.15,z],.09,wood,6);b.rod([0,2.25,z],[0,0,z],.07,darkWood,6);
  }
  b.rod([0,2.15,-1.05],[0,2.15,1.05],.14,darkWood,8);
  b.box([0,.3,0],[1.2,.12,2.5],surface(0x527a50,.04));
 },10);
 const wheel=casting(b=>{
  for(const x of [-.28,.28])b.part(new T.TorusGeometry(2.15,.11,7,26),wood,[x,0,0],[0,PI/2,0]);
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   b.rod([0,0,0],[0,Math.sin(a)*2.1,Math.cos(a)*2.1],.055,wood,5);
   const py=Math.sin(a)*2.18,pz=Math.cos(a)*2.18;
   b.box([0,py,pz],[.82,.16,.42],darkWood,[a+PI/2,0,0]);
  }
  b.rod([-.36,0,0],[.36,0,0],.2,darkWood,8);
 },10);
 // 8 port: a moored workboat with navigation lights on the harbor side.
 fixtures.port=casting(b=>{
  const hull=surface(0x2c3e55,.22),deck=surface(0x9aa4ad,.12),cab=surface(0xe8ecef,.14);
  b.box([0,.35,0],[2.1,.8,5.8],hull);
  b.facet([[-1.05,.75,2.9],[1.05,.75,2.9],[.5,.98,4.2],[-.5,.98,4.2]],hull);
  b.facet([[-1.05,.2,2.9],[1.05,.2,2.9],[1.05,.75,2.9],[-1.05,.75,2.9]],surface(0xd83a32,.15));
  b.box([0,.82,-.3],[1.7,.18,3.3],deck);
  b.box([0,1.44,-.8],[1.3,1.1,1.6],cab);
  b.box([0,1.5,-.02],[1.34,.42,.06],surface(0x172633,.3,2));
  b.rod([0,1.9,-.8],[0,3.5,-.8],.06,deck,6);
  b.ell([0,3.56,-.8],[.12,.12,.12],glowWarm,7);
  b.rod([0,2.8,-.8],[-.9,2.25,-.8],.03,deck,5);b.ell([-.93,2.22,-.8],[.11,.11,.11],glowCyan,6);
  for(const s of [-1,1])for(const z of [-1.5,.5,1.8])b.part(new T.SphereGeometry(1,8,5),surface(0x1c1f24,.05),[s*1.08,.55,z],[0,0,0],[.18,.18,.18]);
 },14);
 // 9 lava: glowing fissure vents with obsidian shards.
 fixtures.lava=casting(b=>{
  const rock=surface(0x241c27,.05),rock2=surface(0x3b2830,.07),hot=surface(0xffc45a,0,10),R=rand(811);
  for(let i=0;i<7;i++){
   const a=i*TAU/7+R()*.3,r=1.25+R()*.45,h=1.3+R()*1.4;
   b.facet([[Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(a+.5)*r,0,Math.sin(a+.5)*r],[Math.cos(a+.22)*.38,h,Math.sin(a+.22)*.38]],rock);
   b.facet([[Math.cos(a+.5)*r,0,Math.sin(a+.5)*r],[Math.cos(a+.22)*.38,h,Math.sin(a+.22)*.38],[Math.cos(a+.34)*.42,h*.7,Math.sin(a+.34)*.42]],rock2);
  }
  b.ell([0,.35,0],[.95,.36,.95],glowLava,10);
  for(let i=0;i<5;i++){const a=i*TAU/5;b.rod([Math.cos(a)*.8,.2,Math.sin(a)*.8],[Math.cos(a+.4)*.2,1.6,Math.sin(a+.4)*.2],.045,hot,5)}
  b.ell([1.6,.12,.5],[.35,.16,.32],glowLava,7);
 },36);
 // 10 aurora: floating ice crystal clusters, bobbing above the snow.
 fixtures.aurora=casting(b=>{
  const ice=surface(0x8fe8ff,.4,2),deep=surface(0x4d9ed8,.3),bright=surface(0xd8fbff,0,10);
  for(let i=0;i<5;i++){
   const a=i*TAU/5,x=Math.cos(a)*.65,z=Math.sin(a)*.65,h=1+((i*37)%5)*.32;
   b.rod([x,0,z],[x+Math.cos(a)*.25,h*1.7,z+Math.sin(a)*.25],.22,ice,6,.035);
   b.rod([x,0,z],[x+Math.cos(a)*.1,-.4,z+Math.sin(a)*.1],.16,deep,6,.02);
  }
  b.ell([0,.35,0],[.45,.55,.45],bright,8);
 },36);
 // 11 orbit: neon relay pylons with tilted holographic rings.
 fixtures.orbit=casting(b=>{
  const dark=surface(0x24203a,.3),metal=surface(0x8b8fa6,.45);
  b.box([0,.35,0],[1.1,.7,1.1],dark);
  b.rod([0,.7,0],[0,4.8,0],.16,metal,8,.1);
  b.ell([0,5.05,0],[.42,.42,.42],surface(0x5f2d8f,.35,2),10);
  for(let i=0;i<3;i++){
   const y=2+i*1,r=1.15-i*.22;
   b.part(new T.TorusGeometry(r,.055,5,20),i%2?glowCyan:glowViolet,[0,y,0],[PI/2+.35*Math.sin(i),i*.7,0]);
  }
  b.ell([0,4.95,0],[.16,.16,.16],glowViolet,8);
  b.box([0,.72,0],[1.14,.08,.18],glowCyan);b.box([0,.72,0],[.18,.08,1.14],glowCyan);
 },40);
 // 12 pyramid: weathered sandstone colonnade ruins in the desert.
 fixtures.pyramid=casting(b=>{
  const sand=surface(0xc98e4e,.11,11),sandLight=surface(0xe3b46b,.08,11);
  b.box([0,.22,0],[3.6,.44,1.7],sandLight);
  for(let i=-1;i<=1;i++){
   const x=i*1.15,h=i===0?4.4:i<0?3.1:3.8;
   b.rod([x,.44,0],[x,h,0],.34,sand,10,.29);
   b.box([x,.52,0],[.86,.16,.86],sandLight);
   b.box([x,h-.12,0],[.92,.24,.92],gold);
   for(let k=0;k<6;k++){const a=k*TAU/6;b.rod([x+Math.cos(a)*.3,.6,Math.sin(a)*.3],[x+Math.cos(a)*.26,h-.25,Math.sin(a)*.26],.03,sandLight,4)}
  }
  b.box([.55,4.05,0],[2.1,.42,1],sandLight);b.box([.55,4.3,0],[2.2,.14,1.1],gold);
  b.box([-1.6,.55,1.1],[1.3,.8,.9],sand,[0,.4,.12]);
 },34);
 for(const extra of [torii,sakuraLantern,wheelFrame,wheel])batches.push(extra);
 const names=['coast','bay','desert','sakura','wind','cloud','snow','bamboo','port','lava','aurora','orbit','pyramid'];
 function update(pos,at,orient,time,quality='balanced'){
  const theme=route.theme,dense=quality!=='fast';
  const row=(s,step,offset,draw,end=235,start=-26)=>{
   for(let j=Math.floor((pos-start-offset)/step);j*step+offset-pos<end;j++){
    if(!dense&&(j&1))continue;
    if(quality==='balanced'&&j%4===3)continue;
    const u=j*step+offset-pos;if(u<start)continue;
    const k=.5+.5*Math.sin(j*23.715+s*1.6+route.seed);
    draw(u,j,k,s);
   }
  };
  if(theme==='coast'){
   row(-1,25,7,(u,j,k)=>{const v=u+2*k;fixtures.coast(at(v)-8.84,.119,-v,orient(v)+.12,.70+.03*k,.70+.03*k,.70+.03*k)});
  }else if(theme==='bay'){
   row(1,27,11,(u,j,k)=>{const v=u+3*k;fixtures.bay(at(v)+14.2+5.5*k,-.23+.09*Math.sin(time*1.3+j),-v,orient(v)+j*.7,.9+.32*k,.9+.32*k,.9+.32*k,0,.06*Math.sin(time*1.1+j))},220);
  }else if(theme==='desert'){
   row(-1,17,8,(u,j,k)=>{const v=u+2*k;fixtures.desert(at(v)-11.2-3.6*k,.119,-v,orient(v)+.4*(k-.5),.85+.35*k,.82+.42*k,.85+.35*k)});
   row(1,19,15,(u,j,k)=>{const v=u+2*k;fixtures.desert(at(v)+11.6+4.2*k,.119,-v,orient(v)+.4*(k-.5),.85+.35*k,.82+.42*k,.85+.35*k)});
  }else if(theme==='sakura'){
   row(1,95,40,(u,j,k)=>{const v=u;torii(at(v),.119,-v,orient(v),1,1,1)});
   row(-1,23,7,(u,j,k)=>sakuraLantern(at(u)-9.45,.119,-u,orient(u),.92,.95+.16*k,.92));
   row(1,23,15,(u,j,k)=>sakuraLantern(at(u)+9.45,.119,-u,orient(u),.92,.95+.16*k,.92));
  }else if(theme==='wind'){
   row(-1,25,9,(u,j,k)=>{const v=u+2*k;fixtures.wind(at(v)-12.4-4.2*k,.119,-v,orient(v)+.4*k,1+.25*k,1+.22*k,1+.25*k)});
   row(1,27,18,(u,j,k)=>{const v=u+2*k;fixtures.wind(at(v)+12.8+4.6*k,.119,-v,orient(v)-.35*k,1+.25*k,1+.22*k,1+.25*k)});
  }else if(theme==='cloud'){
   row(-1,104,38,(u,j,k)=>{const v=u+6*k;fixtures.cloud(at(v)-21-8*k,11+6.5*k+1.2*Math.sin(time*.55+j),-v,orient(v)+j*.8,1.25+.45*k,1.25+.45*k,1.25+.45*k,0,.08*Math.sin(time*.4+j))},280);
   row(1,116,74,(u,j,k)=>{const v=u+6*k;fixtures.cloud(at(v)+24+9*k,13+7*k+1.1*Math.sin(time*.48+j),-v,orient(v)+j*.8,1.25+.45*k,1.25+.45*k,1.25+.45*k,0,.08*Math.sin(time*.4+j))},280);
  }else if(theme==='snow'){
   row(-1,21,8,(u,j,k)=>{const v=u+2*k;fixtures.snow(at(v)-10.5-1.7*k,.119,-v,orient(v)+PI/2+.15*(k-.5),.82+.3*k,.82+.3*k,.82+.3*k)});
   row(1,23,16,(u,j,k)=>{const v=u+2*k;fixtures.snow(at(v)+10.5+1.7*k,.119,-v,orient(v)-PI/2+.15*(k-.5),.82+.3*k,.82+.3*k,.82+.3*k)});
  }else if(theme==='bamboo'){
   row(-1,56,20,(u,j,k)=>{
    const v=u+3*k,x=at(v)-12.6-.9*k,y=-.22,s=1.05+.22*k;
    wheelFrame(x,y,-v,orient(v),s,s,s);
    wheel(x,y+2.15*s,-v,orient(v),s,s,s,time*.62+j*.7,0);
   },250);
  }else if(theme==='port'){
   row(1,50,30,(u,j,k)=>{const v=u+3*k;fixtures.port(at(v)+12.8+1.2*k,-.2+.07*Math.sin(time*1.2+j),-v,orient(v)+.12*Math.sin(j),1.02+.24*k,1.02+.24*k,1.02+.24*k,0,.05*Math.sin(time+j))},250);
  }else if(theme==='lava'){
   row(-1,20,9,(u,j,k)=>{const v=u+2*k;fixtures.lava(at(v)-11.4-3.4*k,.119,-v,orient(v)+.5*(k-.5),.82+.35*k,.78+.42*k,.82+.35*k)});
   row(1,22,17,(u,j,k)=>{const v=u+2*k;fixtures.lava(at(v)+11.8+3.8*k,.119,-v,orient(v)+.5*(k-.5),.82+.35*k,.78+.42*k,.82+.35*k)});
  }else if(theme==='aurora'){
   row(-1,18,7,(u,j,k)=>{const v=u+2*k;fixtures.aurora(at(v)-12.2-3.8*k,2.2+2.6*k+.35*Math.sin(time*.9+j),-v,orient(v)+time*.18+j,1+.3*k,1+.3*k,1+.3*k,.2*Math.sin(time*.6+j),.15*Math.cos(time*.5+j))});
   row(1,21,14,(u,j,k)=>{const v=u+2*k;fixtures.aurora(at(v)+12.6+3.8*k,2.6+2.8*k+.35*Math.sin(time*.85+j),-v,orient(v)-time*.16+j,1+.3*k,1+.3*k,1+.3*k,.2*Math.sin(time*.55+j),.15*Math.cos(time*.5+j))});
  }else if(theme==='orbit'){
   row(-1,23,10,(u,j,k)=>{const v=u+2*k;fixtures.orbit(at(v)-10.6-1.8*k,.119,-v,orient(v)+.35*k,1+.2*k,1+.2*k,1+.2*k)});
   row(1,25,17,(u,j,k)=>{const v=u+2*k;fixtures.orbit(at(v)+10.8+2.1*k,.119,-v,orient(v)-.35*k,1+.2*k,1+.2*k,1+.2*k)});
  }else if(theme==='pyramid'){
   row(-1,27,12,(u,j,k)=>{
    const v=u+3*k;
    if(route.pyramids?.some(e=>pos+v>e.start-8&&pos+v<e.launch+132))return;
    fixtures.pyramid(at(v)-11.8-3.4*k,.119,-v,orient(v)+.12*(k-.5),1+.24*k,1+.24*k,1+.24*k);
   },230);
   row(1,29,19,(u,j,k)=>{
    const v=u+3*k;
    if(route.pyramids?.some(e=>pos+v>e.start-8&&pos+v<e.launch+132))return;
    fixtures.pyramid(at(v)+12.2+3.6*k,.119,-v,orient(v)-.12*(k-.5),1+.24*k,1+.24*k,1+.24*k);
   },230);
  }
 }
 return {themes:names,fixtures,batches,update};
}
