// 6.5.0 map sculpt pass. One merged instanced set per course adds human-scale
// architecture beside the track without moving the racing line or colliders.
// Each numbered block is one reviewed detail pass; all geometry stays local
// to this function so it can share the existing shell material.
function createSculpt(scene,U,batch){
 const paint=shade(shellV,shellF,{...U,lacquer:unif(V(1,1,1)),braking:unif(0)});
 // Keep large landmark silhouettes and caps crisp while trimming tiny rivets,
 // cables and foliage that cannot show their full authored segment count from
 // the road. Geometry stays inside this pass, so gameplay and colliders do not change.
 function sculptBody(){
  const b=new Bodywork(),pipe=b.pipe;
  // Rounded parts are the main cost in the 300-pass set. Small beads, berries,
  // cables and foliage keep their exact extents and material, but use a coarse
  // ellipsoid / open-ended pin that cannot resolve more facets at road distance.
  b.ell=(p,d,m,n=18)=>{
   const r=Math.max(Math.abs(d[0]),Math.abs(d[1]),Math.abs(d[2]));
   const width=r<.16?6:r<.4?7:r<.9?9:r<1.8?11:r<3?14:16;
   const height=r<.16?3:r<.4?4:r<.9?5:r<1.8?6:r<3?7:8;
   return b.part(new T.SphereGeometry(1,Math.max(5,Math.min(n,width)),height),m,p,[0,0,0],d);
  };
  b.rod=(a,z,rad,m,n=8,rad2=rad)=>{
   const A=vec(a),B=vec(z),d=B.clone().sub(A),r=Math.max(Math.abs(rad),Math.abs(rad2));
   const width=r<.012?4:r<.03?5:r<.07?6:r<.15?8:r<.3?10:14;
   const g=new T.CylinderGeometry(rad2,rad,d.length(),Math.max(4,Math.min(n,width)),1,r<.016);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));
   return b.part(g,m,A.lerp(B,.5));
  };
  b.pipe=(points,r,m,n=16,sections=6)=>{
   const cap=r<.025?5:r<.06?6:r<.12?8:11;
   return pipe.call(b,points,r,m,Math.max(5,Math.min(n,cap)),Math.max(3,Math.min(sections,r<.03?3:r<.07?4:5)));
  };
  return b;
 }
 const P={
  wood:surface(0x855a3c,.07),darkWood:surface(0x4d3527,.05),paleWood:surface(0xc49a62,.06),
  stone:surface(0x9a9690,.08),lightStone:surface(0xd3ccba,.06),darkStone:surface(0x5b6069,.12),
  concrete:surface(0x85878b,.05),iron:surface(0x343b46,.26),steel:surface(0xa5adb6,.4),black:surface(0x151923,.25),
  red:surface(0xd94731,.16),deepRed:surface(0x97291e,.12),orange:surface(0xf07a2f,.14),gold:surface(0xe6b85c,.28),
  straw:surface(0xe1b65b,.03),green:surface(0x3d7a48,.06),leaf:surface(0x2a5d3b,.04),moss:surface(0x5d7f4f,.03),
  snow:surface(0xf4fbff,.03),ice:surface(0x8fe8ff,.4,2),deepIce:surface(0x4d9ed8,.3,2),water:surface(0x2e79a6,.5),
  sand:surface(0xd8b078,.04),sandDark:surface(0xb37c4d,.05),silk:surface(0xfff1d2,.06),
  glass:surface(0x0c1721,.56,2),bronze:surface(0x8b6a3f,.32),rubber:surface(0x11141a,.06),
  lamp:surface(0xffd890,0,10),lampCyan:surface(0x6cecff,0,10),lampPink:surface(0xff77d9,0,10),lampRed:surface(0xff5a3c,0,10),
  lampIce:surface(0xbff8ff,0,10),lampLava:surface(0xff7a22,0,10),lampViolet:surface(0xbb86ff,0,10),
  blossom:surface(0xf5a6b8,.05),blossomLight:surface(0xffd5dc,.04),blossomDeep:surface(0xd9799d,.05),
  bamboo:surface(0x7c9b55,.08),bambooDark:surface(0x4f7548,.06),barnRed:surface(0x9c3f30,.1)
 };
 const kits=new Map(),batches=[],fixtures={};
 const add=(theme,kit,max,label,build)=>{
  let k=kits.get(theme);
  if(!k){k={theme,kit,max,parts:[]};kits.set(theme,k)}
  k.max=Math.max(k.max,max);k.parts.push({label,build});
 };
 add("coast","lookout",14,"001 · 救生瞭望台：混凝土柱脚、斜撑与四根主木桩",((b,P)=>{
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([sx*1.35,.16,sz*1.25],[1.02,.34,1.02],P.concrete);
  b.box([sx*1.35,.35,sz*1.25],[.78,.12,.78],P.darkWood);
  b.rod([sx*1.35,.38,sz*1.25],[sx*1.35,3.62,sz*1.25],.17,P.wood,8,.14);
  b.rod([sx*1.35,.55,sz*1.25],[sx*1.35,1.0,sz*1.25],.19,P.iron,7);
 }
 for(const sz of [-1,1]){
  b.rod([-1.35,.45,sz*1.25],[1.35,3.3,sz*1.25],.06,P.darkWood,6);
  b.rod([1.35,.45,sz*1.25],[-1.35,3.3,sz*1.25],.06,P.darkWood,6);
 }
 b.rod([1.35,.45,-1.25],[1.35,3.3,1.25],.055,P.darkWood,6);
 b.rod([1.35,3.3,-1.25],[1.35,.45,1.25],.055,P.darkWood,6);
 b.rod([-1.35,.45,-1.25],[-1.35,3.3,1.25],.055,P.darkWood,6);
 b.rod([-1.35,3.3,-1.25],[-1.35,.45,1.25],.055,P.darkWood,6);
}));
 add("coast","lookout",14,"002 · 救生瞭望台：层叠甲板、檐口梁与防滑拼缝",((b,P)=>{
 b.box([0,3.68,0],[4.04,.22,3.76],P.paleWood);
 for(const sz of [-1,1])b.box([0,3.57,sz*1.83],[4.1,.18,.14],P.darkWood);
 for(const sx of [-1,1])b.box([sx*1.96,3.57,0],[.14,.18,3.72],P.darkWood);
 for(let i=-4;i<=4;i++)b.box([i*.42,3.798,0],[.025,.012,3.56],P.darkWood);
 for(const sz of [-1,1])b.rod([-1.94,3.5,sz*1.48],[0,3.58,sz*2.06],.05,P.wood,5);
}));
 add("coast","lookout",14,"003 · 救生瞭望台：木板墙、压条、角柱与暗色窗芯",((b,P)=>{
 b.box([0,4.97,0],[3.26,2.34,2.86],P.paleWood);
 for(const sx of [-1,1]){
  b.box([sx*1.65,4.97,0],[1.92,2.2,.12],P.sandDark);
  for(let i=0;i<9;i++)b.box([sx*1.72,3.96+i*.25,0],[.06,.035,2.72],P.paleWood);
 }
 for(const sz of [-1,1]){
  b.box([0,4.99,sz*1.44],[1.5,1.16,.06],P.glass);
  for(let i=0;i<9;i++)b.box([0,3.98+i*.24,sz*1.47],[3.04,.035,.055],P.wood);
 }
 for(const sx of [-1,1])for(const sz of [-1,1])b.box([sx*1.62,4.97,sz*1.42],[.18,2.42,.18],P.darkWood);
}));
 add("coast","lookout",14,"004 · 救生瞭望台：红色双坡屋顶、山墙、屋脊与风向杆",((b,P)=>{
 b.box([-.98,6.55,0],[2.17,.16,3.78],P.red,[0,0,.49]);
 b.box([.98,6.55,0],[2.17,.16,3.78],P.red,[0,0,-.49]);
 for(const sz of [-1,1]){
  b.facet([[-1.66,6.04,sz*1.44],[1.66,6.04,sz*1.44],[0,7.06,sz*1.44]],P.sandDark);
  b.box([-1.0,6.55,sz*1.87],[2.22,.13,.1],P.darkWood,[0,0,.49]);
  b.box([1.0,6.55,sz*1.87],[2.22,.13,.1],P.darkWood,[0,0,-.49]);
 }
 b.box([0,7.09,0],[.18,.17,3.84],P.darkWood);
 b.rod([0,7.1,1.45],[0,8.92,1.45],.045,P.iron,6,.025);
 b.part(new T.SphereGeometry(.12,10,6),P.gold,[0,7.22,0]);
 b.box([-1.9,6.02,0],[.13,.13,3.88],P.wood);b.box([1.9,6.02,0],[.13,.13,3.88],P.wood);
}));
 add("coast","lookout",14,"005 · 救生瞭望台：阳台立柱、栏杆、爬梯与检修口",((b,P)=>{
 for(const sx of [-1,1])for(const sz of [-1,1])b.box([sx*1.9,4.21,sz*1.78],[.13,1.0,.13],P.darkWood);
 for(const sz of [-1,1]){
  b.box([0,4.66,sz*1.8],[3.86,.09,.12],P.paleWood);
  b.box([0,4.28,sz*1.8],[3.86,.06,.08],P.wood);
  for(let i=-4;i<=4;i++)if(i)b.box([i*.45,4.42,sz*1.8],[.045,.84,.045],P.wood);
 }
 for(const sx of [-1,1]){
  b.box([sx*1.92,4.66,0],[.12,.09,3.56],P.paleWood);
  b.box([sx*1.92,4.28,0],[.08,.06,3.56],P.wood);
  for(let i=-3;i<=3;i++)if(i)b.box([sx*1.92,4.42,i*.45],[.045,.84,.045],P.wood);
 }
 for(const s of [-1,1]){
  b.rod([-1.05+s*.26,.18,2.0],[-1.05+s*.26,4.18,2.0],.05,P.iron,6);
  for(let i=0;i<10;i++)b.rod([-1.05+s*.26,.55+i*.36,2.0],[-1.05+s*.26,.55+i*.36,2.0+0],.025,P.iron,4);
 }
 for(let i=0;i<11;i++)b.rod([-1.31,.5+i*.35,2.02],[-.79,.5+i*.35,2.02],.035,P.steel,5);
 b.box([-1.05,2.33,2.09],[.72,.1,.06],P.steel);
}));
 add("coast","lookout",14,"006 · 救生瞭望台：窗框、红色百叶与救生十字标识",((b,P)=>{
 for(const sz of [-1,1]){
  b.box([0,5.26,sz*1.48],[1.7,.07,.09],P.silk);b.box([0,4.62,sz*1.48],[1.7,.07,.09],P.silk);
  b.box([-.83,4.94,sz*1.48],[.08,1.16,.09],P.silk);b.box([.83,4.94,sz*1.48],[.08,1.16,.09],P.silk);
  b.box([0,4.94,sz*1.495],[.045,1.1,.045],P.paleWood);
  for(const sx of [-1,1]){
   b.box([sx*1.06,4.94,sz*1.56],[.38,1.22,.07],P.red);
   for(let i=0;i<5;i++)b.box([sx*1.06,4.46+i*.23,sz*1.605],[.34,.025,.025],P.deepRed);
  }
 }
 for(const sx of [-1,1]){
  b.box([sx*1.72,5.28,0],[.06,1.05,.84],P.silk);
  b.box([sx*1.72,5.28,0],[.075,.07,.9],P.iron);
 }
 b.box([0,5.64,1.5],[.4,.13,.05],P.red);b.box([0,5.64,1.5],[.13,.4,.05],P.red);
 b.box([0,5.64,-1.5],[.4,.13,.05],P.red);b.box([0,5.64,-1.5],[.13,.4,.05],P.red);
}));
 add("coast","lookout",14,"007 · 救生瞭望台：橙色信号旗、双面招牌与舷窗",((b,P)=>{
 b.facet([[0,8.86,1.45],[0,8.25,1.45],[0,8.5,2.52]],P.orange);
 b.facet([[0,8.86,1.45],[0,8.5,2.52],[0,8.44,1.45]],P.silk);
 b.box([0,8.86,1.45],[.11,.11,.11],P.gold);
 for(const sx of [-1,1]){
  b.rod([sx*1.66,5.88,1.0],[sx*2.3,6.1,1.45],.035,P.iron,5);
  b.rod([sx*1.7,5.92,1.22],[sx*2.25,6.2,1.58],.035,P.iron,5);
  b.box([sx*2.27,6.14,1.5],[.07,.62,.9],P.silk,[.2,0,0]);
  b.box([sx*2.32,6.14,1.5],[.045,.36,.54],P.red,[.2,0,0]);
 }
 for(const sx of [-1,1]){
  b.part(new T.TorusGeometry(.31,.09,6,16),P.orange,[sx*1.8,4.92,0],[0,PI/2,0]);
  b.part(new T.TorusGeometry(.31,.04,5,16),P.silk,[sx*1.85,4.92,0],[0,PI/2,0]);
 }
}));
 add("coast","lookout",14,"008 · 救生瞭望台：甲板下冲浪板、储物箱与盘绳",((b,P)=>{
 b.part(new T.SphereGeometry(1,12,7),P.orange,[-.95,1.7,.78],[.22,0,.16],[.27,1.42,.085]);
 b.part(new T.SphereGeometry(1,12,7),P.silk,[-.9,1.72,.82],[.22,0,.16],[.09,1.2,.095]);
 b.part(new T.SphereGeometry(1,12,7),P.lampCyan,[1.0,1.65,.75],[-.16,0,-.18],[.3,1.38,.09]);
 b.part(new T.SphereGeometry(1,12,7),P.red,[1.02,1.67,.8],[-.16,0,-.18],[.1,1.0,.1]);
 b.box([-.85,.72,-.65],[1.2,.73,.82],P.darkWood,[0,.08,0]);
 b.box([-.85,1.11,-.65],[1.25,.09,.87],P.wood,[0,.08,0]);
 for(let i=-2;i<=2;i++)b.part(new T.TorusGeometry(.22,.055,6,14),P.straw,[1.15,.35+i*.11,1.05],[PI/2,0,.05*i]);
 b.rod([1.15,.2,1.05],[1.35,2.1,.85],.025,P.silk,5);
}));
 add("bay","beacon",14,"009 · 蓝湾灯塔：八角混凝土基座、台阶、系缆桩与锁链",((b,P)=>{
 b.rod([0,-.25,0],[0,.34,0],2.55,P.darkStone,10,2.32);
 b.rod([0,.34,0],[0,.62,0],2.05,P.concrete,10,1.9);
 b.rod([0,.62,0],[0,.86,0],1.72,P.lightStone,10,1.62);
 for(let i=0;i<4;i++)b.box([-1.5+i*.42,.98,2.58],[.46,.2,.44],P.lightStone);
 for(const a of [.4,1.97,3.54,5.11]){
  b.rod([Math.cos(a)*2.24,.34,Math.sin(a)*2.24],[Math.cos(a)*2.24,.62,Math.sin(a)*2.24],.09,P.iron,7,.07);
  b.rod([Math.cos(a)*2.24,.62,Math.sin(a)*2.24],[Math.cos(a)*2.24,.78,Math.sin(a)*2.24],.17,P.iron,9,.14);
 }
 b.part(new T.TorusGeometry(2.24,.045,5,20),P.steel,[0,.93,0],[PI/2,0,0]);
}));
 add("bay","beacon",14,"010 · 蓝湾灯塔：红白相间锥形塔身、腰线与检修门",((b,P)=>{
 const bands=[[.86,1.62,1.5,1.35,P.silk],[1.62,2.34,1.35,1.28,P.red],[2.34,3.56,1.28,1.19,P.silk],[3.56,4.3,1.19,1.11,P.red],[4.3,5.54,1.11,1.02,P.silk],[5.54,6.28,1.02,.95,P.red],[6.28,7.34,.95,.85,P.silk]];
 for(const [a,h,r0,r1,m] of bands){b.rod([0,a,0],[0,h,0],r0,m,16,r1);b.rod([0,h-.06,0],[0,h+.06,0],r1+.03,P.lightStone,16,r1+.03)}
 for(const a of [1.62,2.34,3.56,4.3,5.54,6.28]){
  const r=1.5-(a-.86)/6.48*.65;
  b.part(new T.TorusGeometry(r+.015,.035,5,26),P.iron,[0,a,0],[PI/2,0,0]);
 }
 b.box([0,1.38,1.33],[.74,1.4,.16],P.darkWood,[.0,0,0]);
 b.box([0,1.36,1.42],[.6,1.25,.08],P.iron,[0,0,0]);
 b.ell([.25,1.55,1.455],[.045,.045,.03],P.gold,7);
 for(const y of [2.5,4.0,5.2])b.ell([0,y,1.05-(y-2.5)*.05],[.17,.24,.06],P.glass,8);
}));
 add("bay","beacon",14,"011 · 蓝湾灯塔：环形瞭望廊、三角托架、十二根栏杆与扶手",((b,P)=>{
 b.rod([0,7.28,0],[0,7.46,0],1.36,P.iron,24,1.28);
 b.rod([0,7.46,0],[0,7.57,0],1.30,P.lightStone,24,1.26);
 for(let i=0;i<10;i++){
  const a=i*TAU/10,c=Math.cos(a),s=Math.sin(a);
  b.box([c*1.04,6.95,s*1.04],[.72,.11,.14],P.iron,[0,-a,0]);
  b.rod([c*1.22,7.48,s*1.22],[c*1.22,8.22,s*1.22],.045,P.iron,6);
 }
 for(const y of [7.82,8.22])b.part(new T.TorusGeometry(1.22,.045,5,34),P.steel,[0,y,0],[PI/2,0,0]);
 b.part(new T.TorusGeometry(1.29,.06,5,34),P.gold,[0,7.5,0],[PI/2,0,0]);
}));
 add("bay","beacon",14,"012 · 蓝湾灯塔：玻璃灯室、八根窗棂、红穹顶与避雷针",((b,P)=>{
 b.rod([0,7.56,0],[0,7.78,0],1.09,P.iron,20,1.02);
 b.rod([0,7.78,0],[0,8.86,0],.88,P.glass,16,.86);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a);
  b.rod([c*.91,7.76,s*.91],[c*.88,8.88,s*.88],.045,P.iron,5);
 }
 b.part(new T.TorusGeometry(.92,.075,6,28),P.gold,[0,8.88,0],[PI/2,0,0]);
 b.ell([0,9.05,0],[1.07,.62,1.07],P.red,18);
 b.ell([0,9.45,0],[.28,.28,.28],P.gold,12);
 b.rod([0,9.45,0],[0,10.45,0],.04,P.iron,6,.018);
 b.rod([0,10.24,0],[0,10.58,0],.07,P.gold,7,.02);
 b.box([0,10.2,0],[.62,.05,.05],P.steel);
}));
 add("bay","beacon",14,"013 · 蓝湾灯塔：菲涅耳透镜、环带与四面金色反光镜",((b,P)=>{
 b.rod([0,7.82,0],[0,8.2,0],.34,P.bronze,14,.4);
 b.ell([0,8.38,0],[.44,.58,.44],P.lamp,14);
 for(let i=0;i<4;i++){
  const a=i*TAU/4,c=Math.cos(a),s=Math.sin(a);
  b.box([c*.66,8.35,s*.66],[.08,.72,.5],P.gold,[0,-a,0]);
  b.box([c*.72,8.35,s*.72],[.04,.55,.34],P.lamp,[0,-a,0]);
 }
 for(const y of [7.96,8.23,8.72])b.part(new T.TorusGeometry(.5,.035,5,22),P.gold,[0,y,0],[PI/2,0,0]);
 for(let i=0;i<3;i++){const a=i*TAU/3+.4;b.ell([Math.cos(a)*.52,8.36,Math.sin(a)*.52],[.1,.2,.1],P.lampIce,8)}
}));
 add("bay","beacon",14,"014 · 蓝湾灯塔：外壁螺旋检修梯、双扶手与塔身水密舱门",((b,P)=>{
 const rail=[],rail2=[];
 for(let i=0;i<=18;i++){
  const y=.95+i*.39,a=.85+i*.15,r=1.52-(y-.86)*.65/6.48+.3;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  rail.push([x,y,z]);rail2.push([x*1.12,y,z*1.12]);
  b.box([x,y,z],[.46,.055,.24],P.iron,[0,-a-PI/2,0]);
 }
 b.pipe(rail,.045,P.iron,5,20);b.pipe(rail2,.035,P.steel,5,20);
 for(let i=1;i<=17;i+=2){const p=rail[i];b.rod(p,[p[0]*1.12,p[1],p[2]*1.12],.028,P.steel,5)}
 const doorY=1.45,doorZ=1.52-(doorY-.86)*.65/6.48-.62;
 b.box([0,doorY,doorZ],[.95,1.75,.22],P.iron);
 b.box([0,doorY+.04,doorZ+.13],[.74,1.46,.1],P.darkWood);
 b.box([0,doorY+.4,doorZ+.2],[.5,.46,.06],P.steel);
 for(const s of [-1,1])b.box([s*.58,doorY,doorZ+.02],[.12,1.5,.12],P.gold);
 b.rod([-.34,doorY,doorZ+.25],[.42,doorY,doorZ+.25],.04,P.steel,6);
}));
 add("bay","beacon",14,"015 · 蓝湾灯塔：环塔舷窗、救生圈、通风帽与锚链",((b,P)=>{
 for(const a of [.15,1.28,2.5,3.65,4.72,5.55]){
  const y=4.72,r=1.5-(y-.86)*.65/6.48+.04,x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.ell([x,y,z],[.06,.24,.18],P.glass,8);b.part(new T.TorusGeometry(.21,.035,5,16),P.bronze,[x,y,z],[0,0,0]);
  b.box([x*1.01,y,z*1.01],[.02,.035,.44],P.gold);
 }
 for(const a of [.55,4.2]){
  const y=2.15,r=1.5-(y-.86)*.65/6.48+.1,x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.part(new T.TorusGeometry(.3,.09,6,16),P.orange,[x,y,z],[0,-a,0]);
  b.part(new T.TorusGeometry(.3,.04,5,16),P.silk,[x*1.02,y,z*1.02],[0,-a,0]);
 }
 b.rod([.7,7.25,.5],[.7,8.1,.5],.16,P.iron,9,.12);
 b.rod([.48,8.05,.5],[.92,8.05,.5],.23,P.iron,10,.18);
 b.box([.48,8.15,.5],[.26,.08,.48],P.iron);
 for(let i=0;i<18;i++){
  const a=i*.55,x=Math.cos(a)*(2.7-i*.04),z=Math.sin(a)*(2.7-i*.04);
  b.part(new T.TorusGeometry(.16,.042,5,10),P.iron,[x,.55+i*.035,z],[PI/2,a*.5,0]);
 }
 b.part(new T.TorusGeometry(.48,.08,6,18),P.iron,[1.8,.82,1.5],[PI/2,0,0]);
 b.rod([1.8,.84,1.5],[1.8,1.25,1.5],.08,P.steel,7);b.rod([1.15,1.05,1.5],[2.15,1.05,1.5],.065,P.steel,7);
 b.rod([1.15,1.05,1.5],[1.4,1.05,1.82],.065,P.steel,6);b.rod([2.15,1.05,1.5],[1.9,1.05,1.18],.065,P.steel,6);
}));
 add("desert","arch",14,"016 · 赤焰石拱：双列六棱砂岩石墩、分层基座与楔形拱圈",((b,P)=>{
 for(const sx of [-1,1]){
  b.box([sx*2.0,.25,0],[2.55,.5,2.45],P.sandDark);
  b.box([sx*2.0,.62,0],[2.05,.28,1.98],P.sand);
  b.rod([sx*2.0,.8,0],[sx*1.97,2.95,0],1.02,P.sand,6,.92);
  b.rod([sx*1.97,2.95,0],[sx*1.92,4.35,0],.92,P.sandDark,6,.83);
  b.rod([sx*1.92,4.35,0],[sx*1.88,6.32,0],.83,P.sand,6,.72);
  for(const z of [-1.16,1.16])for(const y of [2.95,4.35])b.box([sx*1.94,y,z],[1.9,.09,.1],P.sandDark);
 }
 for(let i=0;i<8;i++){
  const a=PI*(1-(i+.5)/8),x=Math.cos(a)*1.94,y=6.32+Math.sin(a)*1.58;
  const ang=Math.atan2(1.58*Math.cos(a),-1.94*Math.sin(a));
  b.box([x,y,0],[.93,.48,1.32],i%2?P.sandDark:P.sand,[0,0,ang]);
 }
 b.box([0,8.02,0],[.92,.78,1.5],P.sandDark);
 b.box([0,8.03,0],[1.02,.16,1.6],P.gold);
}));
 add("desert","arch",14,"017 · 赤焰石拱：外侧层状扶壁、风化岩层线、台地残块与阴影夹层",((b,P)=>{
 for(const sx of [-1,1]){
  for(let i=0;i<6;i++){
   const w=1.15-i*.09,x=sx*(2.92+.12*Math.sin(i*1.7));
   b.box([x,.42+i*.86,.08*Math.cos(i)],[w,.84,2.55-i*.1],i%2?P.sandDark:P.sand);
   b.box([x-sx*.14,.74+i*.86,.08*Math.cos(i)],[w*.66,.1,2.6-i*.1],P.sand);
  }
  for(const z of [-1.28,1.28]){
   for(const y of [1.35,3.2,5.05])b.box([sx*1.98,y,z],[2.02,.085,.08],P.sandDark);
   b.box([sx*2.0,2.25,z],[.46,.07,1.44],P.sandDark,[0,0,sx*.2]);
   b.box([sx*2.0,4.12,z],[.34,.07,1.25],P.sandDark,[0,0,sx*.16]);
  }
  b.box([sx*3.32,.38,1.35],[1.1,.62,.95],P.sandDark,[.12,sx*.3,.1]);
  b.box([sx*3.5,.9,1.3],[.72,.44,.72],P.sand,[-.1,.4,.15]);
 }
}));
 add("desert","arch",14,"018 · 赤焰石拱：双面景区牌、太阳徽记、八道金光与吊链",((b,P)=>{
 b.box([0,9.28,0],[3.2,1.16,.28],P.darkWood);
 for(const z of [-.16,.16])b.box([0,9.28,z],[2.76,.78,.05],P.sandDark);
 for(const z of [-.22,.22]){
  b.part(new T.TorusGeometry(.33,.055,6,22),P.gold,[0,9.28,z]);
  for(let i=0;i<8;i++){const a=i*TAU/8;b.box([Math.cos(a)*.57,9.28+Math.sin(a)*.57,z],[.3,.07,.05],P.gold,[0,0,a])}
  b.box([-1.15,8.86,z],[.28,.24,.05],P.gold);b.box([1.15,8.86,z],[.28,.24,.05],P.gold);
 }
 for(const sx of [-1,1])for(const z of [-.42,.42]){
  b.rod([sx*1.2,8.72,z*.5],[sx*.65,8.07,z],.045,P.iron,5);
  b.rod([sx*.65,8.07,z],[sx*.65,9.1,z*1.6],.04,P.iron,5);
 }
 b.rod([0,7.86,0],[0,8.7,0],.085,P.iron,6);
}));
 add("desert","arch",14,"019 · 赤焰石拱：崖壁检修梯、木平台、铁箍与拱下吊灯",((b,P)=>{
 for(const x of [-2.38,-1.95]){
  b.rod([x,.55,1.32],[x,6.12,1.32],.055,P.wood,6);
 }
 for(let i=0;i<15;i++)b.rod([-2.38,.82+i*.36,1.32],[-1.95,.82+i*.36,1.32],.032,P.paleWood,5);
 b.box([-2.1,4.72,.2],[1.5,.11,2.1],P.wood);
 for(const z of [-.65,.65])b.rod([-2.86,4.7,z],[-2.2,3.45,z],.055,P.darkWood,5);
 for(const sx of [-1,1]){
  for(const y of [1.55,4.45])b.part(new T.TorusGeometry(.94-y*.026,.06,5,18),P.iron,[sx*1.98,y,0],[0,0,0]);
  const lx=sx*1.05,ly=6.3-Math.sqrt(1.58*1.58-1.05*1.05)+.1;
  b.rod([sx*1.05,ly-0.2,0],[lx,ly-.65,0],.03,P.iron,5);
  b.box([lx,ly-.72,0],[.2,.05,.2],P.bronze);b.ell([lx,ly-.96,0],[.19,.28,.19],P.lamp,9);
  b.rod([lx,ly-1.22,0],[lx,ly-1.36,0],.035,P.gold,5);
 }
}));
 add("desert","arch",14,"020 · 赤焰石拱：三株多臂仙人掌、肋棱、刺座、花冠与桶形仙人掌",((b,P)=>{
 const cactus=(x,z,h,s,bloom)=>{
  b.rod([x,0,z],[x,h*s,z],.29*s,P.green,9,.23*s);
  b.ell([x,h*s,z],[.23*s,.24*s,.23*s],P.green,9,6);
  b.rod([x-.16*s,h*s*.48,z],[x-.62*s,h*s*.5,z],.15*s,P.green,8,.13*s);
  b.rod([x-.62*s,h*s*.5,z],[x-.62*s,h*s*.82,z],.13*s,P.green,8,.11*s);
  b.rod([x+.16*s,h*s*.68,z+.05*s],[x+.58*s,h*s*.67,z+.05*s],.14*s,P.green,8,.12*s);
  b.rod([x+.58*s,h*s*.67,z+.05*s],[x+.58*s,h*s*.88,z+.05*s],.12*s,P.green,8,.1*s);
  for(let i=0;i<7;i++){const a=i*TAU/7,c=Math.cos(a),si=Math.sin(a);b.rod([x+c*.25*s,.2*s,z+si*.25*s],[x+c*.21*s,h*s*.96,z+si*.21*s],.022*s,P.moss,4)}
  b.ell([x,h*s+.14*s,z],[.12*s,.09*s,.12*s],bloom,8);
  b.ell([x-.62*s,h*s*.93,z],[.1*s,.08*s,.1*s],bloom,8);
  b.ell([x+.58*s,h*s*.99,z+.05*s],[.09*s,.075*s,.09*s],bloom,8);
 };
 cactus(-3.45,1.3,3.35,1,P.lamp);cactus(3.25,.9,2.6,.82,P.blossom);cactus(3.85,-.85,3.9,1.08,P.lamp);
 b.ell([-4.15,.34,1.65],[.34,.38,.34],P.green,10);b.ell([-4.15,.73,1.65],[.1,.08,.1],P.blossom,7);
 b.ell([-3.75,.25,2.0],[.22,.26,.22],P.green,9);
}));
 add("desert","arch",14,"021 · 赤焰石拱：旧马车轮、辐条、榆木箱堆、木桶与盘绳",((b,P)=>{
 b.part(new T.TorusGeometry(.82,.075,6,24),P.wood,[2.25,1.65,1.72],[0,0,.09]);
 b.ell([2.25,1.65,1.72],[.18,.18,.22],P.darkWood,10);
 for(let i=0;i<10;i++){const a=i*TAU/10;b.rod([2.25,1.65,1.72],[2.25+Math.cos(a)*.8,1.65+Math.sin(a)*.8,1.72],.035,P.wood,5)}
 b.rod([2.25,1.65,1.72],[2.28,1.65,2.05],.07,P.iron,6);
 for(const y of [1.65])b.part(new T.TorusGeometry(.83,.035,5,24),P.iron,[2.25,y,1.73],[0,0,.09]);
 b.box([-2.85,.62,1.65],[1.15,.95,.9],P.wood,[0,.12,0]);
 for(const y of [.4,.76,1.05])b.box([-2.85,y,1.66],[1.2,.065,.95],P.darkWood,[0,.12,0]);
 b.box([-3.0,1.44,1.72],[.78,.68,.68],P.paleWood,[0,-.15,0]);
 for(const y of [1.31,1.57])b.box([-3.0,y,1.72],[.84,.055,.74],P.wood,[0,-.15,0]);
 b.rod([-1.2,0,1.9],[-1.2,.92,1.9],.39,P.wood,12,.33);
 for(const y of [.22,.68])b.part(new T.TorusGeometry(.36,.04,5,18),P.iron,[-1.2,y,1.9],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.28,.06,5,14),P.straw,[-1.2,.95,1.4],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.27,.06,5,14),P.straw,[-1.2,1.07,1.4],[PI/2,0,0]);
}));
 add("desert","arch",14,"022 · 赤焰石拱：双串三角彩旗、碎石堆、风蚀残柱与干枯灌木",((b,P)=>{
 for(const sx of [-1,1]){
  const pts=[[0,7.4,.98],[sx*.8,6.86,1.1],[sx*1.6,5.85,1.18],[sx*2.35,4.92,1.3]];
  b.pipe(pts,.022,P.iron,5,12);
  for(let i=1;i<=7;i++){
   const t=i/8,p=[sx*(0+2.35*t),7.4-2.48*t*t,1.02+.28*t];
   b.facet([[p[0]-.14,p[1],p[2]],[p[0]+.14,p[1],p[2]],[p[0],p[1]-.34,p[2]+.04]],[P.red,P.gold,P.lampCyan][i%3]);
  }
 }
 for(let i=0;i<9;i++){const a=i*2.39,x=3.1+Math.cos(a)*1.4,z=.5+Math.sin(a)*1.3,r=.22+(i%3)*.09;
  b.part(new T.DodecahedronGeometry(r,0),i%2?P.sandDark:P.sand,[x,r*.5,z],[i*.4,a,.2],[1,.65+(i%2)*.3,.85]);}
 for(const sx of [-1,1]){
  b.rod([sx*3.9,0,-1.65],[sx*4.1,2.3,-1.55],.25,P.sandDark,7,.18);
  b.rod([sx*4.1,2.3,-1.55],[sx*4.15,2.75,-1.5],.18,P.sand,7,.1);
  for(let i=0;i<6;i++){const a=i*TAU/6;b.rod([sx*4.15,2.6,-1.5],[sx*4.15+Math.cos(a)*.52,3.1+Math.sin(a)*.34,-1.5+Math.sin(a)*.45],.018,P.straw,4)}
 }
}));
 add("sakura","pagoda",14,"023 · 樱堤五重塔：三层石基、正面四阶石阶、压顶石与排水沟",((b,P)=>{
 b.box([0,.2,0],[4.65,.4,4.65],P.darkStone);
 b.box([0,.47,0],[4.2,.3,4.2],P.stone);
 b.box([0,.78,0],[3.72,.32,3.72],P.lightStone);
 b.box([0,.98,0],[3.46,.14,3.46],P.stone);
 for(let i=0;i<4;i++)b.box([0,.16+i*.22,2.31+i*.27],[1.95,.22,.42],i%2?P.stone:P.lightStone);
 for(const s of [-1,1]){
  b.box([s*1.1,.65,2.55],[.16,.95,.5],P.darkStone,[.42,0,0]);
  b.box([s*1.92,.63,2.05],[.22,.78,.62],P.stone);
  b.box([0,.43,s*2.19],[3.5,.12,.16],P.darkStone);
 }
}));
 add("sakura","pagoda",14,"024 · 樱堤五重塔：首层朱柱、础石、白壁、格扇门与额枋",((b,P)=>{
 b.box([0,2.16,0],[2.08,2.24,2.08],P.silk);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([sx*1.27,1.13,sz*1.27],[.46,.26,.46],P.stone);
  b.rod([sx*1.27,1.15,sz*1.27],[sx*1.27,3.4,sz*1.27],.17,P.red,10,.15);
  b.part(new T.TorusGeometry(.17,.03,5,14),P.gold,[sx*1.27,3.16,sz*1.27],[PI/2,0,0]);
 }
 for(const s of [-1,1]){
  b.rod([s*1.27,2.3,-1.27],[s*1.27,2.3,1.27],.12,P.red,8);
  b.rod([s*1.27,2.95,-1.27],[s*1.27,2.95,1.27],.1,P.red,8);
  b.box([s*1.24,3.36,0],[.24,.26,3.05],P.red);
  b.box([0,3.36,s*1.24],[3.05,.26,.24],P.red);
  b.box([s*1.31,3.56,0],[.34,.14,3.4],P.darkWood);
  b.box([0,3.56,s*1.31],[3.4,.14,.34],P.darkWood);
  b.box([0,1.24,s*1.055],[1.28,1.9,.09],P.darkWood);
  b.box([0,1.28,s*1.115],[1.04,1.66,.07],P.deepRed);
  for(const x of [-.42,-.14,.14,.42])b.box([x,1.3,s*1.16],[.035,1.6,.035],P.gold);
  for(const y of [.9,1.45,2.0])b.box([0,y,s*1.165],[1.05,.035,.035],P.gold);
  for(const sx of [-1,1]){
   b.box([sx*.86,2.16,s*1.065],[.42,.88,.06],P.glass);
   for(let k=0;k<4;k++)b.box([sx*.86,1.84+k*.21,s*1.1],[.43,.03,.03],P.wood);
  }
 }
}));
 add("sakura","pagoda",14,"025 · 樱堤五重塔：首层宽檐、四坡瓦面、飞檐翘角、脊线筒瓦与檐下椽",((b,P)=>{
 b.box([0,3.74,0],[4.72,.18,4.72],P.darkWood);
 b.box([0,3.86,0],[4.42,.1,4.42],P.iron);
 for(const s of [-1,1]){
  b.facet([[-2.3,3.84,s*2.3],[2.3,3.84,s*2.3],[1.6,4.68,s*1.6],[-1.6,4.68,s*1.6]],P.darkStone);
  b.facet([[s*2.3,3.84,-2.3],[s*2.3,3.84,2.3],[s*1.6,4.68,1.6],[s*1.6,4.68,-1.6]],P.iron);
  b.box([0,3.82,s*2.35],[4.7,.1,.12],P.gold);
  b.box([s*2.35,3.82,0],[.12,.1,4.7],P.gold);
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.pipe([[sx*2.3,3.84,sz*2.3],[sx*2.68,3.9,sz*2.68],[sx*2.96,4.16,sz*2.96]],.075,P.darkWood,7,8);
  b.rod([sx*2.05,3.94,sz*2.05],[sx*1.6,4.7,sz*1.6],.065,P.iron,6);
  b.rod([sx*2.08,3.96,sz*2.08],[sx*1.63,4.72,sz*1.63],.025,P.gold,5);
 }
 for(let i=-4;i<=4;i++){
  for(const s of [-1,1]){
   b.box([i*.5,3.63,s*2.24],[.11,.15,.46],P.wood,[s*.18,0,0]);
   b.box([s*2.24,3.63,i*.5],[.46,.15,.11],P.wood,[0,0,-s*.18]);
  }
 }
 for(let i=-3;i<=3;i++)b.box([i*.42,4.69,0],[.07,.05,3.05],P.iron);
}));
 add("sakura","pagoda",14,"026 · 樱堤五重塔：二三层朱柱白壁、小格窗、两重四坡屋顶与宝顶座",((b,P)=>{
 b.box([0,5.08,0],[1.86,1.32,1.86],P.silk);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([sx*1.02,4.66,sz*1.02],[sx*1.02,5.68,sz*1.02],.13,P.red,9,.12);
  b.part(new T.TorusGeometry(.13,.025,5,12),P.gold,[sx*1.02,5.47,sz*1.02],[PI/2,0,0]);
 }
 for(const s of [-1,1]){
  b.box([0,5.28,s*.955],[.86,.74,.06],P.glass);
  for(const x of [-.28,0,.28])b.box([x,5.28,s*.99],[.035,.78,.035],P.deepRed);
  for(const y of [5.05,5.5])b.box([0,y,s*.99],[.88,.035,.035],P.deepRed);
  b.box([0,5.73,s*1.02],[2.4,.22,.22],P.red);b.box([s*1.02,5.73,0],[.22,.22,2.4],P.red);
 }
 b.box([0,5.7,0],[3.55,.16,3.55],P.darkWood);
 b.box([0,5.81,0],[3.32,.08,3.32],P.iron);
 for(const s of [-1,1]){
  b.facet([[-1.72,5.79,s*1.72],[1.72,5.79,s*1.72],[1.18,6.38,s*1.18],[-1.18,6.38,s*1.18]],P.darkStone);
  b.facet([[s*1.72,5.79,-1.72],[s*1.72,5.79,1.72],[s*1.18,6.38,1.18],[s*1.18,6.38,-1.18]],P.iron);
  b.box([0,5.78,s*1.76],[3.54,.085,.1],P.gold);b.box([s*1.76,5.78,0],[.1,.085,3.54],P.gold);
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.pipe([[sx*1.72,5.79,sz*1.72],[sx*1.96,5.84,sz*1.96],[sx*2.15,6.02,sz*2.15]],.055,P.darkWood,6,7);
  b.rod([sx*1.67,5.83,sz*1.67],[sx*1.18,6.39,sz*1.18],.045,P.gold,5);
 }
 b.box([0,6.72,0],[1.35,1.02,1.35],P.silk);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([sx*.73,6.4,sz*.73],[sx*.73,7.16,sz*.73],.105,P.red,8,.095);
 for(const s of [-1,1])b.box([0,6.8,s*.69],[.55,.58,.05],P.glass);
 b.box([0,7.06,0],[2.65,.14,2.65],P.darkWood);
 for(const s of [-1,1]){
  b.facet([[-1.3,7.13,s*1.3],[1.3,7.13,s*1.3],[.83,7.8,s*.83],[-.83,7.8,s*.83]],P.darkStone);
  b.facet([[s*1.3,7.13,-1.3],[s*1.3,7.13,1.3],[s*.83,7.8,.83],[s*.83,7.8,-.83]],P.iron);
  b.box([0,7.11,s*1.33],[2.66,.075,.09],P.gold);b.box([s*1.33,7.11,0],[.09,.075,2.66],P.gold);
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.pipe([[sx*1.3,7.13,sz*1.3],[sx*1.5,7.18,sz*1.5],[sx*1.68,7.36,sz*1.68]],.05,P.darkWood,6,7);
  b.rod([sx*1.25,7.17,sz*1.25],[sx*.83,7.8,sz*.83],.04,P.gold,5);
 }
}));
 add("sakura","pagoda",14,"027 · 樱堤五重塔：顶层小壁、攒尖顶、九重相轮、水烟与宝珠",((b,P)=>{
 b.box([0,8.05,0],[.95,.9,.95],P.silk);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([sx*.52,7.74,sz*.52],[sx*.52,8.42,sz*.52],.085,P.red,7,.08);
 b.box([0,8.04,0],[.62,.58,.06],P.glass);
 b.box([0,8.44,0],[2.05,.13,2.05],P.darkWood);
 for(const s of [-1,1]){
  b.facet([[-.98,8.51,s*.98],[.98,8.51,s*.98],[.14,9.15,s*.14],[-.14,9.15,s*.14]],P.darkStone);
  b.facet([[s*.98,8.51,-.98],[s*.98,8.51,.98],[s*.14,9.15,.14],[s*.14,9.15,-.14]],P.iron);
  b.box([0,8.49,s*1.0],[2.0,.07,.085],P.gold);b.box([s*1.0,8.49,0],[.085,.07,2.0],P.gold);
 }
 for(const sx of [-1,1])for(const sz of [-1,1])b.pipe([[sx*.98,8.51,sz*.98],[sx*1.18,8.57,sz*1.18],[sx*1.34,8.76,sz*1.34]],.045,P.gold,6,7);
 b.rod([0,9.0,0],[0,9.36,0],.26,P.bronze,12,.2);
 b.rod([0,9.32,0],[0,11.34,0],.055,P.gold,8,.035);
 for(let i=0;i<9;i++)b.part(new T.TorusGeometry(.24-i*.017,.035,5,18),P.gold,[0,9.46+i*.17,0],[PI/2,0,0]);
 b.ell([0,10.98,0],[.24,.28,.24],P.gold,10);
 b.facet([[0,11.1,0],[-.19,11.42,0],[0,11.78,0]],P.gold);b.facet([[0,11.1,0],[.19,11.42,0],[0,11.78,0]],P.gold);
 b.rod([-.35,9.92,0],[-.62,10.1,0],.025,P.gold,5);b.rod([.35,9.92,0],[.62,10.1,0],.025,P.gold,5);
 b.ell([-.68,10.13,0],[.09,.14,.06],P.gold,7);b.ell([.68,10.13,0],[.09,.14,.06],P.gold,7);
}));
 add("sakura","pagoda",14,"028 · 樱堤五重塔：底层回廊、二三层挑台、朱红栏杆与柱头宝珠",((b,P)=>{
 b.box([0,1.07,0],[3.45,.13,3.45],P.paleWood);
 for(const s of [-1,1]){
  for(const x of [-1.62,-.9,0,.9,1.62]){
   if(Math.abs(x)<.85){}
   else {b.rod([x,1.13,s*1.64],[x,1.83,s*1.64],.05,P.red,6);b.ell([x,1.9,s*1.64],[.085,.11,.085],P.gold,7);}
   b.rod([s*1.64,1.13,x],[s*1.64,1.83,x],.05,P.red,6);b.ell([s*1.64,1.9,x],[.085,.11,.085],P.gold,7);
  }
  b.box([0,1.82,s*1.64],[3.28,.07,.08],P.red);b.box([s*1.64,1.82,0],[.08,.07,3.28],P.red);
  b.box([0,1.42,s*1.64],[3.28,.045,.045],P.red);b.box([s*1.64,1.42,0],[.045,.045,3.28],P.red);
 }
 for(const [y,x] of [[4.68,1.35],[6.4,1.0],[7.8,.66]]){
  b.box([0,y,0],[x*2+.22,.1,x*2+.22],P.paleWood);
  for(const s of [-1,1]){
   b.box([0,y+.46,s*(x+.11)],[x*2+.24,.07,.07],P.red);
   b.box([s*(x+.11),y+.46,0],[.07,.07,x*2+.24],P.red);
   for(const k of [-1,0,1]){
    b.rod([k*x*.82,y+.06,s*(x+.11)],[k*x*.82,y+.46,s*(x+.11)],.04,P.red,5);
    b.rod([s*(x+.11),y+.06,k*x*.82],[s*(x+.11),y+.46,k*x*.82],.04,P.red,5);
   }
  }
 }
}));
 add("sakura","pagoda",14,"029 · 樱堤五重塔：檐角铜灯、风铃、匾额、暖帘与石灯笼",((b,P)=>{
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*2.12,z=sz*2.12;
  b.rod([x,3.82,z],[x,3.34,z],.03,P.iron,5);
  b.box([x,3.3,z],[.26,.06,.26],P.bronze);
  b.ell([x,3.06,z],[.22,.3,.22],P.lamp,10);
  b.rod([x,2.78,z],[x,2.58,z],.055,P.red,5);
  b.rod([sx*1.55,5.78,sz*1.55],[sx*1.55,5.45,sz*1.55],.025,P.gold,5);
  b.rod([sx*1.55,5.42,sz*1.55],[sx*1.55,5.1,sz*1.55],.035,P.gold,5);
  b.ell([sx*1.55,5.4,sz*1.55],[.075,.055,.075],P.gold,6);
  b.rod([sx*1.12,7.12,sz*1.12],[sx*1.12,6.84,sz*1.12],.025,P.gold,5);
  b.box([sx*1.12,6.78,sz*1.12],[.06,.16,.06],P.gold);
 }
 b.box([0,3.42,1.35],[1.15,.42,.08],P.gold);
 b.box([0,3.42,1.4],[.98,.28,.06],P.darkWood);
 for(const x of [-.34,-.12,.12,.34])b.box([x,3.42,1.44],[.045,.16,.025],P.gold);
 for(const sx of [-1,1]){
  b.box([sx*.47,2.45,1.29],[.24,1.0,.04],sx<0?P.deepRed:P.bamboo);
  b.box([sx*.47,1.94,1.29],[.24,.08,.04],P.gold);
 }
 for(const sx of [-1,1]){
  const x=sx*2.75,z=1.1;
  b.box([x,.16,z],[.66,.32,.66],P.stone);b.rod([x,.32,z],[x,1.28,z],.17,P.stone,7,.14);
  b.box([x,1.33,z],[.65,.12,.65],P.lightStone);b.box([x,1.62,z],[.46,.46,.46],P.glass);
  for(const a of [-1,1])for(const c of [-1,1])b.rod([x+a*.25,1.38,z+c*.25],[x+a*.25,1.86,z+c*.25],.04,P.stone,5);
  b.facet([[x-.4,1.86,z+.4],[x+.4,1.86,z+.4],[x,2.2,z]],P.stone);
  b.facet([[x+.4,1.86,z+.4],[x+.4,1.86,z-.4],[x,2.2,z]],P.stone);
  b.facet([[x+.4,1.86,z-.4],[x-.4,1.86,z-.4],[x,2.2,z]],P.stone);
  b.facet([[x-.4,1.86,z-.4],[x-.4,1.86,z+.4],[x,2.2,z]],P.stone);
  b.ell([x,1.62,z],[.16,.2,.16],P.lamp,8);b.ell([x,2.27,z],[.07,.09,.07],P.moss,6);
 }
}));
 add("sakura","pagoda",14,"030 · 樱堤五重塔：枝垂樱主干主枝、十三团花冠、落花、石狮与苔石",((b,P)=>{
 b.pipe([[-4.0,0,-.55],[-3.85,1.45,-.5],[-4.25,2.85,-.25],[-3.75,4.35,.05],[-4.1,5.55,.45]],.24,P.darkWood,9,12);
 const branches=[[[-4.15,3.1,-.2],[-5.25,4.0,.2],[-5.75,4.8,.55]],[[-3.95,3.55,.1],[-2.95,4.35,.4],[-2.45,5.2,.7]],[[-4.0,4.4,.1],[-4.9,5.45,.45],[-5.15,6.0,.8]],[[-3.9,2.15,-.4],[-3.05,2.9,-.8],[-2.7,3.55,-1.05]]];
 for(const pts of branches)b.pipe(pts,.09,P.darkWood,6,8);
 for(const [x,y,z,r] of [[-5.7,4.95,.55,.82],[-4.9,5.85,.5,1.02],[-4.05,6.1,.45,.95],[-3.15,5.55,.4,.88],[-2.55,5.25,.7,.74],[-2.75,3.7,-1.0,.68],[-3.55,4.85,.1,1.2],[-4.65,4.2,.15,.95],[-3.65,3.55,-.35,.82],[-5.2,4.35,.15,.64],[-2.15,4.55,.55,.58],[-4.95,5.45,.1,.7]]){
  b.ell([x,y,z],[r,r*.8,r],P.blossom,11);b.ell([x-r*.35,y+r*.22,z+.2],[r*.62,r*.5,r*.65],P.blossomLight,9);
  b.ell([x+r*.42,y-r*.22,z-.15],[r*.55,r*.42,r*.55],P.blossomDeep,9);
 }
 for(const [x,z] of [[-2.2,1.5],[-1.5,2.45],[.4,2.75],[2.3,1.8],[-2.9,.2],[2.75,-.7],[-1.9,1.1],[1.25,2.6]])b.ell([x,.115,z],[.2,.02,.13],P.blossomLight,7);
 for(const sx of [-1,1]){
  const x=sx*.87,z=2.62;
  b.box([x,.38,z],[.55,.76,.55],P.darkStone);b.box([x,.78,z],[.42,.08,.42],P.lightStone);
  b.ell([x,1.05,z],[.26,.33,.28],P.stone,10);b.ell([x,1.44,z-.05],[.25,.25,.24],P.stone,10);
  b.ell([x+sx*.08,1.67,z-.05],[.15,.15,.16],P.stone,9);
  for(const a of [-1,1])b.facet([[x+a*.1,1.55,z-.02],[x+a*.23,1.52,z+.05],[x+a*.2,1.78,z+.04]],P.stone);
  for(const a of [-1,1]){b.ell([x+a*.14,1.04,z-.17],[.15,.18,.18],P.lightStone,8);b.ell([x+a*.14,.83,z-.24],[.14,.1,.16],P.stone,7)}
  b.ell([x,1.52,z-.2],[.06,.06,.06],P.black,6);
 }
 b.box([-4.85,.18,-.3],[.7,.34,.55],P.darkStone);b.ell([-4.8,.55,-.28],[.36,.28,.3],P.moss,7);
}));
 add("wind","barn",14,"031 · 风车谷仓：石砌地梁、六柱木构架、横梁与交叉斜撑",((b,P)=>{
 b.box([0,.28,0],[7.45,.56,4.65],P.stone);
 b.box([0,.61,0],[7.35,.14,4.55],P.wood);
 for(const sz of [-1,1])b.box([0,.72,sz*2.18],[7.0,.2,.24],P.darkWood);
 for(const sx of [-1,1])b.box([sx*3.42,.72,0],[.24,.2,4.55],P.darkWood);
 for(const sz of [-1,1]){
  for(const x of [-3.32,0,3.32]){
   b.box([x,2.95,sz*2.02],[.24,4.6,.26],P.wood);
   b.box([x+.02,2.95,sz*2.17],[.1,4.2,.08],P.darkWood);
  }
  for(const y of [2.1,3.75,5.15])b.box([0,y,sz*2.05],[6.75,.19,.22],P.wood);
  for(const x of [-1.68,1.68])b.rod([x-.95,.8,sz*2.2],[x+.95,3.95,sz*2.2],.075,P.darkWood,6);
 }
 for(const sx of [-1,1]){
  for(const z of [-1.95,0,1.95]){
   b.box([sx*3.4,2.95,z],[.24,4.6,.24],P.wood);
   b.box([sx*3.55,2.95,z],[.08,4.15,.1],P.darkWood);
  }
  for(const y of [2.1,3.75,5.15])b.box([sx*3.43,y,0],[.22,.18,4.35],P.wood);
  for(const z of [-1,1])b.rod([sx*3.58,1.1,z*1.1],[sx*3.58,3.7,z*-.7],.07,P.darkWood,6);
 }
}));
 add("wind","barn",14,"032 · 风车谷仓：大挑檐双坡铁皮屋顶、立缝、木山墙、屋脊与通风天窗",((b,P)=>{
 for(const s of [-1,1]){
  b.box([s*1.96,6.2,0],[4.42,.18,5.14],P.barnRed,[0,0,-s*.475]);
  b.box([s*1.99,6.31,0],[4.42,.05,5.14],P.darkWood,[0,0,-s*.475]);
  for(let i=-5;i<=5;i++)b.box([s*1.96,6.37,i*.46],[4.3,.035,.07],P.iron,[0,0,-s*.475]);
  b.facet([[0,5.2,s*2.04],[-3.45,5.2,s*2.04],[0,7.2,s*2.04]],P.wood);
  b.facet([[0,5.2,s*2.04],[3.45,5.2,s*2.04],[0,7.2,s*2.04]],P.wood);
  b.box([-1.72,6.2,s*2.05],[3.95,.11,.12],P.darkWood,[0,0,.475]);
  b.box([1.72,6.2,s*2.05],[3.95,.11,.12],P.darkWood,[0,0,-.475]);
 }
 b.box([0,7.3,0],[.24,.24,5.28],P.darkWood);
 b.box([0,7.44,0],[.15,.1,5.15],P.steel);
 b.box([0,7.82,-.45],[.86,.72,.86],P.paleWood);
 b.box([0,7.82,-.45],[.92,.09,.92],P.darkWood);
 for(const s of [-1,1])b.box([s*.28,7.82,-.45],[.08,.5,.56],P.darkWood);
 b.facet([[-.64,8.18,-1.07],[.64,8.18,-1.07],[0,8.78,-.45]],P.barnRed);
 b.facet([[.64,8.18,-1.07],[.64,8.18,.17],[0,8.78,-.45]],P.barnRed);
 b.facet([[.64,8.18,.17],[-.64,8.18,.17],[0,8.78,-.45]],P.barnRed);
 b.facet([[-.64,8.18,.17],[-.64,8.18,-1.07],[0,8.78,-.45]],P.barnRed);
 b.rod([0,8.75,-.45],[0,9.45,-.45],.035,P.iron,6);
 b.box([0,9.33,-.45],[.7,.055,.055],P.steel,[0,.3,0]);
 b.ell([0,8.98,-.45],[.24,.08,.06],P.gold);b.rod([0,9.05,-.45],[0,9.32,-.45],.03,P.gold,5);
}));
 add("wind","barn",14,"033 · 风车谷仓：双开红门、白漆交叉撑、铰链、侧窗、草料阁门与吊臂滑轮",((b,P)=>{
 for(const s of [-1,1]){
  b.box([s*.88,2.09,2.2],[1.67,3.12,.12],P.barnRed);
  b.box([s*.88,3.55,2.28],[1.72,.18,.13],P.silk);b.box([s*.88,.62,2.28],[1.72,.18,.13],P.silk);
  b.box([s*.05,2.09,2.28],[.1,3.0,.13],P.darkWood);
  for(const d of [-1,1])b.rod([s*.88-d*.68,1.12,2.3],[s*.88+d*.68,3.2,2.3],.06,P.silk,5);
  for(const y of [1.1,3.15])b.box([s*.88,y,2.29],[1.58,.1,.1],P.darkWood);
  b.box([s*.88,2.15,2.31],[.18,.05,.09],P.iron);
 }
 b.box([0,3.82,2.28],[3.82,.22,.28],P.wood);
 for(const s of [-1,1]){
  b.box([s*2.1,5.62,2.08],[.92,.98,.12],P.barnRed);
  b.box([s*2.1,5.62,2.15],[.76,.82,.04],P.wood);
  b.rod([s*2.1,5.24,2.17],[s*2.1,6.0,2.17],.035,P.darkWood,5);
  for(const x of [-.85,.85]){
   b.box([s*3.43,2.3,x*1.72],[.1,1.05,.75],P.glass);
   b.box([s*3.44,3.01,x*1.72],[.14,.6,.12],P.wood);
  }
 }
 b.box([0,5.62,2.06],[1.05,1.0,.12],P.barnRed);
 b.box([0,5.62,2.13],[.86,.82,.04],P.darkWood);
 b.rod([-.35,5.62,2.16],[.35,5.62,2.16],.035,P.wood,5);b.rod([0,5.3,2.16],[0,5.95,2.16],.035,P.wood,5);
 b.box([0,6.58,2.88],[.16,.18,1.75],P.wood,[.1,0,0]);
 b.rod([0,6.58,3.42],[0,6.05,3.42],.03,P.iron,5);
 b.part(new T.TorusGeometry(.16,.045,5,14),P.iron,[0,5.92,3.42]);
}));
 add("wind","barn",14,"034 · 风车谷仓：侧披屋、木板雨棚、吊绳、滑轮、铁钩与悬吊草捆",((b,P)=>{
 b.box([-4.55,3.38,0],[2.45,.14,3.9],P.darkStone,[0,0,.3]);
 for(const z of [-1.65,1.65])b.rod([-5.55,0,z],[-5.55,3.05,z],.1,P.wood,7,.085);
 b.box([-5.55,3.1,0],[.15,.16,3.8],P.darkWood);
 for(const y of [1.1,2.2])b.box([-5.55,y,0],[.1,.13,3.5],P.wood);
 b.rod([0,5.92,3.42],[0,4.42,3.42],.028,P.straw,5);
 b.rod([0,4.42,3.42],[0,4.16,3.42],.035,P.iron,5);
 b.part(new T.TorusGeometry(.12,.025,5,12),P.iron,[0,4.14,3.42]);
 b.rod([0,3.95,3.42],[0,3.62,3.42],.035,P.iron,5);
 b.part(new T.CylinderGeometry(.47,.47,1.05,14),P.straw,[0,3.1,3.22],[0,0,PI/2]);
 for(const x of [-.28,.28])b.part(new T.TorusGeometry(.49,.035,5,16),P.darkWood,[x,3.1,3.22],[0,PI/2,0]);
 for(let i=0;i<7;i++)b.rod([-2.7+i*.38,3.48,1.87],[-2.7+i*.38,3.6,1.87],.03,P.wood,4);
 b.box([-2.1,1.1,1.9],[1.0,.42,.6],P.darkWood);b.ell([-2.1,1.45,1.9],[.52,.36,.3],P.straw,10);
}));
 add("wind","barn",14,"035 · 风车谷仓：四脚格构泵塔、五层水平框、交叉拉杆、平台与泵杆",((b,P)=>{
 const cx=5.55,cz=-1.2,H=7.5;
 const leg=(y,tx)=>[cx+tx*(.94-(y/H)*.64),y,cz+tx*(.94-(y/H)*.64)];
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([cx+sx*.98,.12,cz+sz*.98],[.48,.24,.48],P.concrete);
  b.rod([cx+sx*.94,.2,cz+sz*.94],[cx+sx*.3,H+.2,cz+sz*.3],.085,P.wood,7,.055);
 }
 b.box([cx,H+.12,cz],[.95,.14,.95],P.darkWood);
 b.rod([cx,H+.12,cz],[cx,.75,cz],.045,P.iron,6);
 for(let tier=0;tier<5;tier++){
  const y0=.9+tier*1.42,y1=y0+1.3,r0=.94-(y0/H)*.64,r1=.94-(y1/H)*.64;
  for(const s of [-1,1]){
   b.rod([cx-r0,y0,cz+s*r0],[cx+r0,y0,cz+s*r0],.055,P.wood,6);
   b.rod([cx+s*r0,y0,cz-r0],[cx+s*r0,y0,cz+r0],.055,P.wood,6);
   b.rod([cx-r1,y1,cz+s*r1],[cx+r1,y1,cz+s*r1],.05,P.wood,6);
   b.rod([cx-r0,y0,cz+s*r0],[cx+r1,y1,cz+s*r1],.04,P.steel,5);
   b.rod([cx+r0,y0,cz+s*r0],[cx-r1,y1,cz+s*r1],.04,P.steel,5);
   b.rod([cx+s*r0,y0,cz-r0],[cx+s*r1,y1,cz+r1],.04,P.steel,5);
   b.rod([cx+s*r0,y0,cz+r0],[cx+s*r1,y1,cz-r1],.04,P.steel,5);
  }
 }
 for(const y of [.55,3.0,5.6,H+.05])b.part(new T.TorusGeometry(.7-(y/H)*.36,.04,5,16),P.iron,[cx,y,cz],[PI/2,0,0]);
}));
 add("wind","barn",14,"036 · 风车谷仓：十四叶风轮、外圈轮缘、轮毂、齿轮箱与尾舵",((b,P)=>{
 const cx=5.55,cy=8.15,cz=-1.66;
 b.ell([cx,cy,cz],[.26,.26,.45],P.barnRed,12);
 b.rod([cx,cy,cz+.2],[cx,cy,cz-.48],.2,P.iron,10,.14);
 b.rod([cx,cy,cz-.45],[cx-1.0,cy,cz-1.55],.075,P.wood,6);
 b.box([cx-1.0,cy,cz-1.55],[.7,.56,.12],P.darkWood);
 for(let i=0;i<14;i++){
  const a=i*TAU/14,c=Math.cos(a),s=Math.sin(a),c2=Math.cos(a+.12),s2=Math.sin(a+.12);
  b.rod([cx,cy,cz],[cx+c*1.38,cy+s*1.38,cz],.035,P.steel,5);
  b.facet([[cx+c*.34,cy+s*.34,cz+.02],[cx+c*1.34,cy+s*1.34,cz+.08],[cx+c2*1.3,cy+s2*1.3,cz+.13],[cx+c2*.38,cy+s2*.38,cz+.08]],P.silk);
 }
 b.part(new T.TorusGeometry(1.39,.045,5,30),P.iron,[cx,cy,cz]);
 b.rod([cx,cy-.2,cz-.4],[cx,cy-1.1,cz-.95],.055,P.wood,6);
 b.rod([cx,cy+.2,cz-.4],[cx,cy+1.05,cz-.95],.055,P.wood,6);
 b.facet([[cx,cy-1.02,cz-.9],[cx,cy+1.0,cz-.9],[cx+.85,cy+1.3,cz-2.5],[cx+.85,cy+1.8,cz-2.5],[cx+.85,cy+1.8,cz-3.1],[cx+.85,cy+1.08,cz-3.1]],P.barnRed);
 b.facet([[cx,cy-1.02,cz-.9],[cx+.85,cy-1.1,cz-2.5],[cx+.85,cy-1.1,cz-3.1],[cx+.85,cy-1.82,cz-3.1],[cx+.85,cy-1.8,cz-2.5],[cx,cy+1.0,cz-.9]],P.barnRed);
 b.box([cx+.42,cy,cz-2.75],[.08,.44,1.25],P.paleWood);
}));
 add("wind","barn",14,"037 · 风车谷仓：牧场围栏、三只草捆、奶桶、水槽、草叉与草垛",((b,P)=>{
 for(let i=0;i<8;i++)b.rod([-5.1+i*1.3,0,2.72],[-5.1+i*1.3,1.18,2.72],.075,P.wood,6,.065);
 for(const y of [.48,.95])b.box([-.25,y,2.78],[9.2,.11,.12],P.paleWood);
 b.part(new T.CylinderGeometry(.54,.54,.95,16),P.straw,[-5.3,.55,1.25],[0,0,PI/2]);
 b.part(new T.CylinderGeometry(.52,.52,.92,16),P.straw,[-4.15,.54,1.45],[0,0,PI/2]);
 b.part(new T.CylinderGeometry(.52,.52,.92,16),P.straw,[-5.0,.55,-.32],[0,0,PI/2]);
 for(const [x,z] of [[-5.3,1.25],[-4.15,1.45],[-5.0,-.32]])for(const d of [-.28,.28])b.part(new T.TorusGeometry(.55,.03,5,16),P.darkWood,[x+d,.55,z],[0,PI/2,0]);
 for(const [x,z] of [[2.75,2.45],[3.25,2.52]]){
  b.rod([x,0,z],[x,.52,z],.27,P.steel,12,.23);b.rod([x,.52,z],[x,.96,z],.22,P.steel,12,.17);
  b.rod([x,.96,z],[x,1.06,z],.22,P.iron,12,.1);b.ell([x,1.1,z],[.12,.09,.12],P.iron,8);
  b.part(new T.TorusGeometry(.13,.025,5,12),P.iron,[x,1.04,z+.2],[PI/2,0,0]);
 }
 b.box([1.4,.47,2.35],[1.75,.38,.56],P.darkWood);
 b.box([1.4,.67,2.35],[1.58,.06,.42],P.water);
 for(const x of [.65,2.15])b.box([x,.24,2.35],[.14,.48,.7],P.wood);
 b.rod([3.85,.12,2.35],[4.75,1.8,2.15],.035,P.wood,6);b.rod([4.5,1.6,2.15],[4.7,1.78,2.1],.035,P.darkWood,4);
 for(const d of [-1,0,1])b.rod([4.72+d*.12,1.78,2.12],[4.82+d*.2,1.95,2.05],.022,P.darkWood,4);
 for(const [x,y,z,w,h,d] of [[-1.8,.72,1.6,1.3,.95,1.1],[-2.72,.6,1.58,1.12,.78,1.0],[-1.8,1.42,1.6,.98,.55,.88]])b.box([x,y,z],[w,h,d],P.straw);
}));
 add("cloud","radar",14,"038 · 云端雷达站：混凝土停机坪、分格缝、设备房、弧形红顶、门窗与通风帽",((b,P)=>{
 b.box([0,.16,0],[5.9,.32,4.5],P.concrete);
 for(let i=-2;i<=2;i++)b.box([i*1.2,.325,0],[.025,.012,4.35],P.darkStone);
 for(let i=-1;i<=1;i++)b.box([0,.325,i*1.35],[5.75,.012,.025],P.darkStone);
 b.box([-1.25,1.18,0],[3.05,1.8,2.42],P.lightStone);
 b.box([-1.25,.5,0],[3.14,.28,2.52],P.darkStone);
 for(const s of [-1,1])b.box([-1.25,2.12,s*1.22],[3.14,.16,.12],P.steel);
 b.ell([-1.25,2.13,0],[1.74,.72,1.44],P.red,18);
 b.box([-1.25,2.89,0],[.36,.16,.36],P.iron);
 b.rod([-1.25,2.95,0],[-1.25,3.26,0],.12,P.iron,8,.2);
 b.box([-1.15,1.26,1.23],[.9,1.58,.1],P.iron);
 b.box([-1.15,1.26,1.29],[.72,1.4,.06],P.glass);
 b.ell([-1.63,1.24,1.35],[.055,.055,.035],P.gold,6);
 for(const x of [-2.32,-.25]){
  b.box([x,1.58,1.23],[.68,.55,.08],P.glass);
  b.box([x,1.58,1.27],[.78,.07,.05],P.silk);b.box([x,1.58,1.27],[.07,.65,.05],P.silk);
 }
 b.rod([-2.7,2.55,-.5],[-2.7,2.95,-.5],.1,P.steel,8);b.rod([-2.45,2.55,.65],[-2.45,2.9,.65],.075,P.steel,8);
}));
 add("cloud","radar",14,"039 · 云端雷达站：四脚钢格构塔、四层交叉拉杆、检修梯、平台与馈线",((b,P)=>{
 const cx=1.9,cz=-.45,H=5.45;
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([cx+sx*.72,.38,cz+sz*.72],[.34,.42,.34],P.iron);
  b.rod([cx+sx*.68,.4,cz+sz*.68],[cx+sx*.31,H+.1,cz+sz*.31],.07,P.steel,7,.05);
 }
 for(let t=0;t<4;t++){
  const y0=.55+t*1.18,y1=y0+1.1,r0=.68-(y0/H)*.37,r1=.68-(y1/H)*.37;
  for(const s of [-1,1]){
   b.rod([cx-r0,y0,cz+s*r0],[cx+r0,y0,cz+s*r0],.04,P.steel,5);
   b.rod([cx+s*r0,y0,cz-r0],[cx+s*r0,y0,cz+r0],.04,P.steel,5);
   b.rod([cx-r0,y0,cz+s*r0],[cx+r1,y1,cz+s*r1],.03,P.iron,5);
   b.rod([cx+r0,y0,cz+s*r0],[cx-r1,y1,cz+s*r1],.03,P.iron,5);
   b.rod([cx+s*r0,y0,cz-r0],[cx+s*r1,y1,cz+r1],.03,P.iron,5);
   b.rod([cx+s*r0,y0,cz+r0],[cx+s*r1,y1,cz-r1],.03,P.iron,5);
  }
 }
 b.box([cx,H+.15,cz],[1.02,.15,1.02],P.darkStone);
 b.box([cx,H+.3,cz],[.66,.18,.66],P.iron);
 for(const s of [-1,1]){
  b.rod([cx+s*.42,.45,cz+.7],[cx+s*.32,H+.1,cz+.36],.03,P.steel,5);
 }
 for(let i=0;i<13;i++){const y=.7+i*.36,r=.68-(y/H)*.37;b.rod([cx-.32,y,cz-r-.08],[cx+.32,y,cz-r-.08],.025,P.steel,5)}
 b.pipe([[cx-.36,H-.4,cz+.6],[cx-.9,3.3,cz+1.4],[cx-1.55,1.05,cz+1.52]],.035,P.black,5,9);
}));
 add("cloud","radar",14,"040 · 云端雷达站：抛物面天线、外翻轮缘、八根肋条、馈源三脚架与配重箱",((b,P)=>{
 const cx=1.9,cy=6.15,cz=-.4,nx=0,ny=-.5,nz=.866;
 b.part(new T.CylinderGeometry(.17,1.38,.52,26,1,true),P.silk,[cx,cy,cz],[-1.047,0,0]);
 b.part(new T.TorusGeometry(1.38,.055,6,32),P.gold,[cx,cy+ny*.26,cz+nz*.26],[.5236,0,0]);
 b.part(new T.TorusGeometry(.74,.03,5,24),P.iron,[cx,cy+ny*.106,cz+nz*.106],[.5236,0,0]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a);
  const px=c*1.38,py=s*1.38;
  b.rod([cx+px*.16,cy+ny*.03+py*.16,cz+nz*.03],[cx+px,cy+ny*.24+py,cz+nz*.24],.028,P.steel,5);
  b.rod([cx+px,cy+ny*.24+py,cz+nz*.24],[cx+px*.4,cy+ny*1.05+py*.4,cz+nz*1.05],.022,P.iron,5);
 }
 b.ell([cx,cy+ny*1.12,cz+nz*1.12],[.16,.16,.16],P.lampCyan,9);
 b.box([cx,cy-.36,cz-.3],[.48,.4,.5],P.iron);
 b.rod([cx,cy,cz-.4],[cx,cy-.1,cz-1.05],.07,P.steel,6);
 b.box([cx,cy-.12,cz-1.12],[.42,.52,.36],P.darkStone);
 b.rod([cx+.35,cy-.2,cz-.5],[cx+1.25,cy+.25,cz-.7],.04,P.steel,5);
 b.ell([cx+1.3,cy+.27,cz-.72],[.1,.1,.1],P.lampRed,7);
}));
 add("cloud","radar",14,"041 · 云端雷达站：风向袋立杆、横臂、五节橙白锥形风袋、箍环与拉索",((b,P)=>{
 const x=3.45,z=1.15;
 b.box([x,.4,z],[.42,.56,.42],P.concrete);
 b.rod([x,.5,z],[x,4.95,z],.065,P.steel,8,.045);
 b.rod([x,4.7,z],[x+1.05,4.88,z],.045,P.steel,6);
 b.rod([x,4.14,z],[x+.68,4.62,z],.03,P.iron,5);
 for(const a of [.6,2.5,4.4])b.rod([x,4.25,z],[x+Math.cos(a)*.85,.42,z+Math.sin(a)*.85],.02,P.iron,4);
 const cols=[P.orange,P.silk,P.orange,P.silk,P.orange];
 for(let i=0;i<5;i++){
  const x0=x+1.05+i*.36,x1=x0+.36,y0=4.86-i*.095,y1=4.86-(i+1)*.105,r0=.33-i*.042,r1=.33-(i+1)*.042;
  b.rod([x0,y0,z],[x1,y1,z],r0,cols[i],12,r1);
 }
 b.part(new T.TorusGeometry(.335,.035,5,16),P.iron,[x+1.06,4.86,z],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.2,.025,5,16),P.iron,[x+2.86,4.34,z],[0,PI/2,0]);
 b.rod([x,4.95,z],[x,5.38,z],.035,P.steel,5);b.ell([x,5.42,z],[.09,.09,.09],P.lampRed,7);
}));
 add("cloud","radar",14,"042 · 云端雷达站：进近灯排、屋顶旋转信标、泛光灯与红色边界灯",((b,P)=>{
 for(let i=0;i<5;i++){
  const x=-3.0+i*1.55,z=2.02;
  b.rod([x,.3,z],[x,.92,z],.035,P.iron,6);
  b.box([x,.95,z],[.22,.08,.22],P.iron);b.ell([x,1.04,z],[.11,.11,.11],i%2?P.lampCyan:P.lamp,7);
 }
 for(const [x,z] of [[-3.35,-2.05],[3.35,-2.05],[3.35,2.05]])b.ell([x,.46,z],[.12,.12,.12],P.lampRed,7);
 b.rod([-1.25,2.85,0],[-1.25,3.78,0],.045,P.steel,6);
 b.part(new T.TorusGeometry(.21,.045,5,16),P.iron,[-1.25,3.58,0]);
 b.ell([-1.25,3.61,0],[.14,.21,.14],P.lampCyan,8);
 for(const [x,z,a] of [[-2.55,2.11,-.5],[-.1,2.11,.5],[-2.9,-1.25,.4]]){
  b.box([x,2.02,z],[.18,.2,.18],P.iron,[0,a,0]);
  b.box([x,2.03,z+.12],[.25,.32,.08],P.steel,[0,a,0]);
  b.box([x,2.06,z+.17],[.18,.23,.025],P.lamp,[0,a,0]);
 }
 b.ell([3.15,.55,-1.85],[.32,.32,.32],P.iron,10);b.rod([3.15,.55,-1.85],[3.15,1.55,-1.85],.06,P.steel,6);
 b.ell([3.15,1.62,-1.85],[.15,.15,.15],P.lampRed,7);
}));
 add("cloud","radar",14,"043 · 云端雷达站：卧式油罐、鞍座、钢箍、输油管、阀门与压力表",((b,P)=>{
 b.rod([-2.95,.86,1.48],[-1.38,.86,1.48],.5,P.silk,16,.5);
 for(const x of [-2.95,-1.38])b.ell([x,.86,1.48],[.42,.5,.5],P.silk,14);
 for(const x of [-2.68,-2.17,-1.66])b.part(new T.TorusGeometry(.51,.045,5,20),P.iron,[x,.86,1.48],[0,PI/2,0]);
 for(const x of [-2.75,-1.58]){b.box([x,.48,1.48],[.3,.42,.95],P.darkStone);b.box([x,.32,1.48],[.46,.12,1.1],P.iron)}
 b.rod([-2.56,.78,-1.48],[-1.29,.78,-1.48],.43,P.barnRed,16,.43);
 for(const x of [-2.32,-1.54])b.part(new T.TorusGeometry(.44,.04,5,18),P.iron,[x,.78,-1.48],[0,PI/2,0]);
 b.pipe([[-1.95,.48,1.48],[-1.68,.24,1.48],[-1.58,.24,.55],[-1.55,.35,.05]],.06,P.steel,6,10);
 b.pipe([[-1.55,.35,-.05],[-1.55,.25,-.8],[-1.95,.28,-1.48]],.05,P.steel,6,9);
 for(const [x,z] of [[-1.62,1.48],[-1.68,-1.48]]){b.part(new T.TorusGeometry(.13,.035,5,14),P.red,[x,.55,z]);b.rod([x,.55,z],[x,.8,z],.03,P.steel,5);b.box([x,.84,z],[.26,.05,.3],P.steel)}
 b.ell([-1.55,.48,.05],[.11,.11,.06],P.lamp,7);
}));
 add("cloud","radar",14,"044 · 云端雷达站：鞭状天线群、小反射面、航空箱、锥桶、工具车与风向牌",((b,P)=>{
 for(const [x,z,h] of [[-2.4,2.65,3.5],[-2.1,2.75,2.8],[-.2,-2.25,4.0]]){
  b.rod([x,.3,z],[x,h,z],.035,P.steel,5,.015);b.ell([x,h,z],[.075,.075,.075],P.lampRed,6);
  b.box([x,.33,z],[.24,.1,.24],P.iron);
 }
 b.part(new T.CylinderGeometry(.09,.48,.24,16,1,true),P.silk,[1.9,7.06,-.4],[-1.1,0,.4]);
 b.rod([1.9,7.0,-.4],[1.9,7.55,-.05],.025,P.steel,5);b.ell([1.9,7.58,-.04],[.07,.07,.07],P.lampCyan,6);
 b.box([2.75,.72,1.78],[1.05,.72,.72],P.iron);b.box([2.75,.8,2.15],[.98,.06,.05],P.steel);
 for(const x of [2.36,3.14])b.box([x,.35,1.78],[.09,.7,.62],P.darkStone);
 b.box([3.45,.58,1.58],[.72,.5,.58],P.paleWood);
 for(const y of [.4,.68])b.box([3.45,y,1.88],[.75,.06,.05],P.wood);
 for(const x of [1.3,1.75,4.05]){
  b.part(new T.ConeGeometry(.22,.58,12),P.orange,[x,.44,(x>3?1.0:1.92)]);
  b.box([x,.27,(x>3?1.0:1.92)],[.48,.07,.48],P.darkStone);
  b.part(new T.TorusGeometry(.13,.025,5,12),P.silk,[x,.51,(x>3?1.0:1.92)]);
 }
 b.rod([-.9,.3,1.8],[-.9,1.9,1.8],.045,P.steel,6);b.rod([-1.2,1.6,1.8],[-.6,1.6,1.8],.04,P.steel,5);
 b.box([-.9,2.05,1.8],[1.15,.66,.09],P.darkWood);b.box([-.9,2.05,1.86],[1.0,.52,.04],P.silk);
 for(const [y,m] of [[2.22,P.gold],[2.02,P.orange],[1.86,P.lampCyan]])b.box([-.9,y,1.89],[.72,.06,.03],m);
}));
 add("snow","chalet",14,"045 · 雪谷木屋：大块毛石基座、角石、木地梁、门廊平台与三级雪阶",((b,P)=>{
 b.box([0,.36,0],[6.2,.72,4.85],P.darkStone);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  for(let i=0;i<4;i++)b.box([sx*(3.0+i*.04),.1+i*.19,sz*(2.33+i*.04)],[.52-i*.05,.18,.5-i*.04],i%2?P.stone:P.lightStone);
 }
 for(const z of [-2.0,0,2.0])for(let i=0;i<3;i++)b.box([-2.8+i*.9,.12+i*.21,z+(i%2)*.12],[.66,.2,.38],P.stone);
 b.box([0,.76,0],[5.75,.14,4.5],P.wood);
 b.box([0,.86,2.48],[3.9,.14,1.25],P.paleWood);
 for(const x of [-1.8,1.8])for(const z of [2.0,2.95])b.rod([x,.76,z],[x,.4,z],.07,P.darkWood,6);
 for(let i=0;i<3;i++)b.box([0,.22+i*.22,3.22+i*.1],[2.0,.2,.42],i%2?P.lightStone:P.stone);
 for(const x of [-1.05,-.55,0,.55,1.05])b.box([x,.9,2.55],[.04,.03,1.12],P.wood);
}));
 add("snow","chalet",14,"046 · 雪谷木屋：九层圆木墙、交错端头、石砌角柱与山墙原木",((b,P)=>{
 b.box([0,2.02,0],[5.28,2.36,3.86],P.darkWood);
 for(let i=0;i<9;i++){
  const y=1.0+i*.285;
  for(const sz of [-1,1])b.box([(i%2?-.05:.05),y,sz*1.98],[5.75,.255,.245],i%2?P.wood:P.paleWood);
  for(const sx of [-1,1])b.box([sx*2.68,y,(i%2?.05:-.05)],[.245,.255,4.34],i%2?P.wood:P.darkWood);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   b.ell([sx*2.9,y,sz*2.14],[.155,.145,.155],i%2?P.paleWood:P.wood,8);
   b.ell([sx*2.89,y,sz*1.83],[.145,.14,.145],i%2?P.wood:P.darkWood,7);
  }
 }
 for(const sz of [-1,1])for(let i=0;i<6;i++){
  const y=3.25+i*.25,w=3.1-i*.42;
  b.box([0,y,sz*1.99],[w,.23,.24],i%2?P.wood:P.darkWood);
  for(const sx of [-1,1])b.ell([sx*w*.5,y,sz*2.1],[.14,.13,.14],P.paleWood,7);
 }
 for(const sx of [-1,1])for(const sz of [-1,1])b.box([sx*2.86,1.9,sz*2.13],[.32,.17,.34],P.stone);
}));
 add("snow","chalet",14,"047 · 雪谷木屋：厚雪双坡屋顶、木檐板、山墙、屋脊积雪、冰凌与檐下撑木",((b,P)=>{
 for(const s of [-1,1]){
  b.box([s*1.6,4.86,0],[4.1,.21,5.36],P.darkWood,[0,0,-s*.696]);
  b.box([s*1.59,5.06,0],[4.15,.23,5.42],P.snow,[0,0,-s*.696]);
  b.box([s*3.03,3.6,0],[.2,.24,5.46],P.darkWood);
  b.facet([[0,3.26,s*1.94],[-2.78,3.26,s*1.94],[0,6.1,s*1.94]],P.wood);
  b.facet([[0,3.26,s*1.94],[2.78,3.26,s*1.94],[0,6.1,s*1.94]],P.darkWood);
  b.box([-1.42,4.68,s*2.05],[3.5,.18,.13],P.paleWood,[0,0,.696]);
  b.box([1.42,4.68,s*2.05],[3.5,.18,.13],P.paleWood,[0,0,-.696]);
  for(let i=-6;i<=6;i++){
   const x=i*.38,y=3.58-Math.abs(x)*.7,len=.25+.18*Math.abs(Math.sin(i*2.3));
   b.rod([x,y,s*2.69],[x,y-len,s*2.69],.04,P.ice,5,.005);
   b.ell([x,y+.03,s*2.67],[.055,.045,.055],P.snow,6);
  }
  for(const x of [-2.35,-1.2,0,1.2,2.35]){
   b.box([x,3.43,s*2.2],[.14,.18,.55],P.darkWood,[0,0,0]);
   b.box([x,3.2,s*2.38],[.11,.42,.11],P.wood);
  }
 }
 b.ell([0,6.09,0],[.35,.24,5.25],P.snow,14);
 b.box([0,6.12,0],[.46,.12,5.32],P.darkWood);
}));
 add("snow","chalet",14,"048 · 雪谷木屋：石砌烟囱、钢箍、烟道帽、雪帽与五团炊烟",((b,P)=>{
 b.box([2.0,5.15,-.75],[.92,3.45,.92],P.darkStone);
 for(let i=0;i<7;i++)b.box([2.0,3.65+i*.46,-.75],[.98,.18,.98],i%2?P.stone:P.darkStone);
 for(const y of [4.25,5.55,6.65])b.part(new T.TorusGeometry(.67,.035,5,4),P.iron,[2.0,y,-.75],[PI/2,PI/4,0]);
 b.box([2.0,7.02,-.75],[1.08,.15,1.08],P.lightStone);
 b.box([2.0,7.15,-.75],[1.16,.1,1.16],P.snow);
 b.rod([2.0,7.1,-.75],[2.0,7.66,-.75],.24,P.iron,12,.2);
 b.box([2.0,7.69,-.75],[.62,.09,.62],P.steel);
 for(const sx of [-1,1])b.rod([2.0+sx*.44,7.4,-.75],[2.0+sx*.44,7.73,-.75],.035,P.steel,5);
 for(const [x,y,z,r] of [[1.85,7.95,-.78,.24],[1.52,8.2,-.82,.31],[1.0,8.52,-.88,.42],[.25,8.95,-.98,.55],[-.7,9.45,-1.1,.68]]){
  b.ell([x,y,z],[r,r*.82,r*.92],P.snow,11);b.ell([x-r*.2,y+r*.22,z],[r*.6,r*.48,r*.58],P.silk,9);
 }
}));
 add("snow","chalet",14,"049 · 雪谷木屋：二层悬挑阳台、斜撑、木栏板、花箱、红花与长凳",((b,P)=>{
 b.box([0,3.55,2.78],[4.75,.16,1.32],P.paleWood);
 b.box([0,3.65,3.43],[4.85,.1,.13],P.darkWood);
 for(const x of [-2.15,2.15])for(const z of [2.25,3.3]){
  b.box([x,2.9,z],[.16,1.46,.16],P.darkWood);
  b.rod([x,2.2,z],[x+Math.sign(x)*-.35,3.46,z],.055,P.wood,5);
 }
 for(const z of [2.28,3.33]){
  b.box([0,4.15,z],[4.45,.1,.1],P.paleWood);
  b.box([0,3.82,z],[4.45,.06,.07],P.wood);
  for(let i=-7;i<=7;i++)if(i)b.box([i*.3,3.95,z],[.055,.44,.055],P.wood);
 }
 b.box([0,4.66,2.25],[4.5,.08,.1],P.paleWood);
 for(let i=-7;i<=7;i++)b.box([i*.3,4.48,2.26],[.05,.38,.05],P.wood);
 for(const x of [-1.35,0,1.35]){
  b.box([x,4.09,2.39],[1.05,.25,.24],P.darkWood);
  b.box([x,4.23,2.39],[.94,.045,.18],P.moss);
  for(let k=-3;k<=3;k++)b.ell([x+k*.14,4.33+(k%2)*.04,2.39+(k%2)*.05],[.075,.07,.075],k%2?P.red:P.blossom,6);
 }
 b.box([-1.1,1.25,2.93],[1.15,.1,.36],P.wood);
 for(const x of [-1.55,-.65])b.box([x,1.02,2.93],[.09,.46,.32],P.darkWood);
 b.box([-1.1,1.66,3.06],[1.15,.34,.08],P.paleWood);
}));
 add("snow","chalet",14,"050 · 雪谷木屋：雕框暖窗、绿百叶、红木门、门把与双灯，以及侧面窗",((b,P)=>{
 for(const sx of [-1,1]){
  b.box([sx*1.55,2.13,2.09],[1.14,1.08,.1],P.glass);
  b.box([sx*1.55,2.7,2.15],[1.32,.1,.13],P.silk);b.box([sx*1.55,2.13,2.15],[.09,1.08,.13],P.silk);b.box([sx*1.55,1.57,2.15],[1.32,.1,.13],P.silk);
  b.box([sx*1.55,2.13,2.15],[.045,1.06,.045],P.silk);
  for(const d of [-1,1]){b.box([sx*1.55+d*.86,2.13,2.13],[.44,1.12,.08],P.green);for(let k=0;k<4;k++)b.box([sx*1.55+d*.86,1.75+k*.25,2.18],[.36,.04,.03],P.moss)}
 }
 b.box([0,1.86,2.08],[1.12,2.02,.12],P.darkWood);
 b.box([0,1.86,2.16],[.88,1.76,.05],P.deepRed);
 b.box([0,2.06,2.2],[.46,.52,.05],P.glass);
 for(const y of [1.3,1.6,2.45])b.box([0,y,2.2],[.78,.035,.035],P.gold);
 b.ell([.31,1.72,2.24],[.055,.055,.04],P.gold,7);
 b.box([0,2.94,2.13],[1.36,.14,.18],P.silk);
 for(const sx of [-1,1]){
  b.rod([sx*.83,2.3,2.2],[sx*.83,2.64,2.2],.025,P.iron,5);
  b.box([sx*.83,2.68,2.2],[.2,.04,.2],P.iron);b.ell([sx*.83,2.55,2.2],[.13,.19,.13],P.lamp,9);
 }
 for(const sx of [-1,1])for(const z of [-.95,.85]){
  b.box([sx*2.72,2.2,z],[.1,.94,.78],P.glass);
  b.box([sx*2.78,2.2,z],[.06,1.06,.92],P.silk);
  b.box([sx*2.82,2.2,z],[.03,.07,.9],P.silk);b.box([sx*2.82,2.2,z],[.03,.9,.07],P.silk);
 }
}));
 add("snow","chalet",14,"051 · 雪谷木屋：柴垛、木雪橇、铁锹、栅栏门、雪堆与檐下冰柱群",((b,P)=>{
 for(let row=0;row<4;row++)for(let i=0;i<5-row;i++){
  const x=-4.3+i*.24+row*.12,y=.68+row*.22;
  b.part(new T.CylinderGeometry(.118,.126,1.02,9),row%2?P.wood:P.paleWood,[x,y,1.38],[0,0,PI/2]);
  b.ell([x-.52,y,1.38],[.06,.12,.12],P.sandDark,6);
 }
 b.box([-4.03,.38,1.38],[1.55,.11,1.2],P.darkWood);b.box([-4.03,3.2,1.38],[1.6,.13,1.3],P.snow);
 for(const z of [2.05,2.38]){
  b.pipe([[3.2,.22,z],[3.5,.04,z],[4.2,.04,z],[4.65,.28,z],[4.72,.54,z]],.04,P.wood,6,10);
  for(const x of [3.55,4.1,4.55])b.rod([x,.1,z],[x,.42,z],.035,P.darkWood,5);
 }
 for(let i=0;i<5;i++)b.box([3.93,.36,2.05+i*.085],[1.4,.055,.07],P.paleWood);
 b.box([3.95,.48,2.42],[.92,.09,.42],P.wood);
 b.rod([4.7,.42,2.38],[4.95,1.8,2.38],.035,P.wood,6);b.box([4.95,1.74,2.38],[.05,.42,.32],P.steel);b.box([4.95,1.95,2.38],[.06,.12,.2],P.wood);
 for(const [x,z,r] of [[-3.55,.5,.72],[3.0,.3,.9],[-2.3,-2.2,.82],[3.55,-1.9,.76],[-5.0,-1.1,.68]])b.ell([x,.04,z],[r,.28,r*.8],P.snow,10);
}));
 add("snow","chalet",14,"052 · 雪谷木屋：五层雪松、枝头雪团、木栅栏、雪丘与冬季灌木",((b,P)=>{
 const tx=-4.65,tz=-1.65;
 b.rod([tx,.05,tz],[tx,7.15,tz],.24,P.darkWood,8,.08);
 const tiers=[[1.0,2.05,1.95],[1.9,1.75,1.7],[2.9,1.4,1.55],[3.95,1.06,1.4],[4.95,.72,1.25],[5.95,.38,1.05]];
 for(const [y,r,h] of tiers){
  b.part(new T.ConeGeometry(r,h,12),P.green,[tx,y+h*.5,tz]);
  b.part(new T.ConeGeometry(r*.76,h*.34,12),P.snow,[tx,y+h*.83,tz]);
  b.part(new T.TorusGeometry(r*.82,.06,5,12),P.snow,[tx,y+h*.18,tz],[PI/2,0,0]);
  for(let i=0;i<5;i++){const a=i*TAU/5+.3;b.ell([tx+Math.cos(a)*r*.5,y+h*.35,tz+Math.sin(a)*r*.5],[.28,.12,.22],P.snow,7)}
 }
 for(let i=0;i<5;i++){
  const x=-5.85+i*1.15;
  b.rod([x,0,-2.82],[x,1.18,-2.82],.07,P.wood,6,.06);
  b.ell([x,1.24,-2.82],[.12,.1,.12],P.snow,6);
 }
 for(const y of [.4,.86])b.box([-3.55,y,-2.86],[4.85,.11,.12],P.paleWood);
 for(const x of [-5.6,-4.9]){
  b.ell([x,.66,1.0],[.55,.45,.45],P.green,8);b.ell([x+.25,.85,1.1],[.36,.26,.32],P.snow,7);
  for(let i=0;i<6;i++)b.rod([x,.25,1.0],[x+Math.cos(i*1.05)*.5,1.05+(i%2)*.12,1.0+Math.sin(i*1.05)*.45],.018,P.darkWood,4);
 }
}));
 add("bamboo","bridge",14,"053 · 竹影拱桥：两端石桥台、条石分层、桥墩帽、系船桩与苔藓水线",((b,P)=>{
 for(const sx of [-1,1]){
  const x=sx*6.92;
  b.box([x,-.05,0],[1.95,1.55,3.5],P.darkStone);
  for(let i=0;i<4;i++)b.box([x,-.45+i*.37,0],[2.04,.3,3.55-i*.04],i%2?P.stone:P.lightStone);
  b.box([x,.66,0],[2.2,.2,3.68],P.lightStone);
  b.box([x,.78,0],[2.0,.08,3.45],P.stone);
  for(const sz of [-1,1]){
   b.box([x,.8,sz*1.55],[.3,.36,.3],P.darkStone);
   for(const dx of [-.48,0,.48])b.box([x+dx,-.02,sz*1.78],[.4,.42,.42],P.darkStone);
   b.rod([x,sz*1.55+.0,sz*1.57],[x,1.35,sz*1.57],.13,P.wood,7,.1);
   b.part(new T.TorusGeometry(.15,.04,5,14),P.straw,[x,1.1,sz*1.57],[PI/2,0,0]);
  }
  for(const z of [-1.55,0,1.55])b.ell([x-.45,.25,z],[.44,.28,.48],P.moss,8);
  for(let i=0;i<3;i++)b.box([x+sx*(.65+i*.23),.36+i*.2,0],[.32,.2,2.35],i%2?P.stone:P.lightStone);
 }
}));
 add("bamboo","bridge",14,"054 · 竹影拱桥：三十七块拱形桥板、三条弧形纵梁、桥面收边与端部压板",((b,P)=>{
 const deck=x=>.36+1.25*Math.cos(x*PI/15),slope=x=>-1.25*(PI/15)*Math.sin(x*PI/15);
 for(let i=0;i<35;i++){
  const x=-7.0+i*.412,ang=Math.atan(slope(x));
  b.box([x,deck(x)+.02,0],[.385,.115,2.96],i%3===0?P.darkWood:i%2?P.wood:P.paleWood,[0,0,ang]);
  if(i%4===0)for(const z of [-1.02,1.02])b.ell([x,deck(x)+.09,z],[.035,.025,.035],P.iron,6);
 }
 for(const z of [-1.12,0,1.12]){
  const pts=[];for(let i=0;i<=14;i++){const x=-7.45+i*14.9/14;pts.push([x,deck(x)-.2,z])}
  b.pipe(pts,.11,z?P.wood:P.darkWood,7,22);
 }
 for(const sz of [-1,1])b.box([0,.34,sz*1.5],[13.6,.18,.24],P.darkWood);
 for(const sx of [-1,1])b.box([sx*7.25,.57,0],[.3,.22,3.3],P.paleWood);
}));
 add("bamboo","bridge",14,"055 · 竹影拱桥：二十根朱栏柱、双层弧形扶手、柱头宝珠、绳结与斜撑",((b,P)=>{
 const deck=x=>.36+1.25*Math.cos(x*PI/15);
 for(const sz of [-1,1]){
  const z=sz*1.44;
  for(const x of [-6.7,-5.4,-4.05,-2.7,-1.35,0,1.35,2.7,4.05,5.4,6.7]){
   const y=deck(x);
   b.box([x,y+.08,z],[.27,.16,.27],P.darkStone);
   b.rod([x,y+.15,z],[x,y+1.16,z],.085,P.red,8,.072);
   b.part(new T.TorusGeometry(.088,.022,5,12),P.gold,[x,y+.92,z],[PI/2,0,0]);
   b.ell([x,y+1.23,z],[.11,.13,.11],P.gold,8);
   if(Math.abs(x)>3){b.rod([x,y+.2,z],[x+.32*Math.sign(x),y+1.02,z],.035,P.darkWood,5)}
  }
  for(const [h,r,m] of [[.72,.055,P.paleWood],[1.07,.07,P.red]]){
   const pts=[];for(let i=0;i<=12;i++){const x=-6.7+i*13.4/12;pts.push([x,deck(x)+h,z])}
   b.pipe(pts,r,m,7,20);
  }
  for(const x of [-4.05,4.05]){b.ell([x,deck(x)+.62,z],[.12,.05,.12],P.straw,7);b.rod([x,deck(x)+.62,z],[x+sz*.07,deck(x)+1.04,z],.025,P.straw,4)}
 }
}));
 add("bamboo","bridge",14,"056 · 竹影拱桥：桥心四柱水榭、坐凳栏杆、四坡攒尖屋顶、翘角与宝珠",((b,P)=>{
 const y0=.36+1.25*Math.cos(PI/15);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([sx*1.02,y0+.1,sz*1.2],[.38,.2,.38],P.stone);
  b.rod([sx*1.02,y0+.18,sz*1.2],[sx*1.02,y0+2.82,sz*1.2],.13,P.red,9,.11);
  b.part(new T.TorusGeometry(.13,.03,5,14),P.gold,[sx*1.02,y0+2.6,sz*1.2],[PI/2,0,0]);
 }
 for(const s of [-1,1]){
  b.box([0,y0+2.72,s*1.2],[2.5,.22,.22],P.red);
  b.box([s*1.02,y0+2.72,0],[.22,.22,2.66],P.red);
  b.box([0,y0+2.85,s*1.23],[2.85,.12,.28],P.darkWood);
  b.box([s*1.23,y0+2.85,0],[.28,.12,2.85],P.darkWood);
 }
 b.box([0,y0+2.92,0],[3.6,.16,3.7],P.darkWood);
 for(const s of [-1,1]){
  b.facet([[-1.83,y0+2.99,s*1.88],[1.83,y0+2.99,s*1.88],[.66,y0+4.72,s*.66],[-.66,y0+4.72,s*.66]],P.darkStone);
  b.facet([[s*1.88,y0+2.99,-1.83],[s*1.88,y0+2.99,1.83],[s*.66,y0+4.72,.66],[s*.66,y0+4.72,-.66]],P.iron);
  b.box([0,y0+2.96,s*1.9],[3.66,.09,.12],P.gold);b.box([s*1.9,y0+2.96,0],[.12,.09,3.66],P.gold);
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.pipe([[sx*1.84,y0+2.98,sz*1.84],[sx*2.22,y0+3.06,sz*2.22],[sx*2.46,y0+3.32,sz*2.46]],.07,P.darkWood,6,8);
  b.rod([sx*1.65,y0+3.08,sz*1.65],[sx*.68,y0+4.72,sz*.68],.055,P.gold,5);
 }
 b.rod([0,y0+4.68,0],[0,y0+5.62,0],.055,P.gold,7,.025);
 b.ell([0,y0+4.84,0],[.24,.2,.24],P.gold,9);
 b.ell([0,y0+5.01,0],[.03,.11,.1],P.bamboo,5);b.ell([0,y0+5.01,0],[.1,.11,.03],P.bamboo,5);
 for(let i=0;i<3;i++)b.part(new T.TorusGeometry(.17-i*.035,.025,5,14),P.gold,[0,y0+5.14+i*.1,0],[PI/2,0,0]);
 for(const sx of [-1,1])for(const sz of [-1,1])b.box([sx*.89,y0+1.0,sz*1.2],[.1,.93,.36],P.red);
 for(const sz of [-1,1])b.box([0,y0+.68,sz*1.2],[2.15,.11,.44],P.paleWood);
}));
 add("bamboo","bridge",14,"057 · 竹影拱桥：四角铜灯笼、栏杆立灯、朱红幡旗、风铃与流苏",((b,P)=>{
 const deck=x=>.36+1.25*Math.cos(x*PI/15),y0=deck(1.02);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*1.74,z=sz*1.74,y=y0+2.9;
  b.rod([x,y+.15,z],[x,y-.38,z],.025,P.iron,5);b.box([x,y-.42,z],[.32,.07,.32],P.bronze);
  b.ell([x,y-.7,z],[.25,.34,.25],P.lamp,11);b.box([x,y-.99,z],[.32,.08,.32],P.gold);
  b.rod([x,y-1.03,z],[x,y-1.24,z],.045,P.red,5);
  b.rod([sx*1.25,y0+2.45,sz*1.25],[sx*1.25,y0+2.05,sz*1.25],.022,P.gold,5);
  b.rod([sx*1.25,y0+2.0,sz*1.25],[sx*1.25,y0+1.78,sz*1.25],.035,P.gold,5);
  b.ell([sx*1.25,y0+1.98,sz*1.25],[.075,.06,.075],P.bronze,6);
  for(const k of [-1,0,1])b.rod([sx*1.25+k*.05,y0+1.98,sz*1.25],[sx*1.25+k*.08,y0+1.58,sz*1.25],.018,P.gold,4);
 }
 for(const x of [-5.4,5.4])for(const sz of [-1,1]){
  const y=deck(x)+1.14,z=sz*1.44;
  b.rod([x,y,z],[x,y+.75,z],.03,P.iron,5);b.rod([x,y+.75,z],[x+.3*Math.sign(x),y+.58,z],.03,P.iron,5);
  b.rod([x+.3*Math.sign(x),y+.58,z],[x+.3*Math.sign(x),y+.32,z],.02,P.iron,5);
  b.ell([x+.3*Math.sign(x),y+.14,z],[.13,.21,.13],P.lamp,8);
 }
 for(const sx of [-1,1])for(const z of [-1.16,1.16]){
  b.facet([[sx*1.55,y0+2.72,z],[sx*1.55,y0+1.8,z],[sx*1.94,y0+2.02,z-sx*.1],[sx*1.75,y0+2.72,z-sx*.08]],sx<0?P.deepRed:P.bamboo);
  b.facet([[sx*1.55,y0+2.34,z-sx*.05],[sx*1.55,y0+1.8,z],[sx*1.94,y0+2.02,z-sx*.1]],P.gold);
 }
}));
 add("bamboo","bridge",14,"058 · 竹影拱桥：双曲下弦竹肋、竖向吊杆、交叉撑、捆扎箍与四组桥墩桩",((b,P)=>{
 const deck=x=>.36+1.25*Math.cos(x*PI/15);
 for(const z of [-1.0,1.0]){
  const pts=[];for(let i=0;i<=12;i++){const x=-5.8+i*11.6/12;pts.push([x,deck(x)-.46,z])}
  b.pipe(pts,.1,P.bamboo,7,18);
  for(let i=0;i<=8;i++){
   const x=-5.6+i*1.4,y=deck(x)-.46;
   b.rod([x,y,z],[x,deck(x)-.12,z],.045,P.bambooDark,6);
   b.part(new T.TorusGeometry(.095,.022,5,12),P.straw,[x,y,z],[PI/2,0,0]);
   if(i%2===0&&i<8){b.rod([x,y,z],[x+.65,deck(x+.2)-.18,z],.03,P.bamboo,5);}
  }
 }
 for(const sx of [-1,1])for(const z of [-1.08,1.08]){
  const x=sx*4.2,y=deck(x)-.35;
  b.rod([x,-1.1,z],[x,y,z],.19,P.darkWood,9,.15);
  for(const h of [-.45,.25])b.part(new T.TorusGeometry(.18,.04,5,14),P.iron,[x,h,z],[PI/2,0,0]);
  b.box([x,-.72,z],[.72,.25,.72],P.darkStone);
  b.rod([x,y,z],[x+sx*-.8,y-.65,z],.065,P.wood,6);
 }
 for(const z of [-1.24,1.24])b.rod([-4.5,deck(4.5)-.35,z],[4.5,deck(4.5)-.35,z],.08,P.darkWood,6);
}));
 add("bamboo","bridge",14,"059 · 竹影拱桥：睡莲、花苞、芦苇丛、石灯笼倒影、乌篷小舟与船桨",((b,P)=>{
 for(const [x,z,r] of [[-5.7,2.25,.38],[-4.95,2.6,.3],[-4.5,-2.3,.36],[-5.3,-2.55,.3],[5.55,2.35,.35],[4.85,2.7,.27],[5.2,-2.25,.33]]){
  b.ell([x,.02,z],[r,.035,r*.78],P.green,12);
  b.ell([x+.12,.04,z+.05],[r*.5,.025,r*.4],P.moss,10);
  if(r>.3){b.ell([x-.05,.09,z],[.14,.15,.14],P.blossomLight,8);b.ell([x-.05,.19,z],[.08,.1,.08],P.blossom,7);b.ell([x-.05,.28,z],[.09,.05,.09],P.blossomLight,7)}
 }
 for(const [x,z,n] of [[-6.1,1.85,7],[-4.1,2.75,6],[-5.7,-2.75,7],[4.0,-2.65,6],[6.2,1.95,8],[4.3,2.9,5]]){
  for(let i=0;i<n;i++){
   const dx=Math.sin(i*2.1+x)*.28,dz=Math.cos(i*1.7+z)*.24,h=.72+(i%4)*.24;
   b.rod([x+dx,0,z+dz],[x+dx*.5,h,z+dz*.4],.018,P.bambooDark,4);
   if(i%3===0)b.rod([x+dx*.5,h-.12,z+dz*.4],[x+dx*.16,h+.28,z+dz*.22],.032,P.straw,5,.01);
  }
 }
 for(const [x,z] of [[-4.0,2.2],[4.5,1.7]]){
  b.ell([x,.03,z],[.26,.05,.48],P.lamp,8);b.ell([x,.04,z],[.43,.025,.21],P.lamp,8);
 }
 b.box([4.35,.16,2.35],[.72,.32,2.15],P.darkWood);
 b.facet([[4.0,.3,1.25],[4.35,.42,1.2],[4.7,.3,1.25],[4.6,.08,1.45],[4.1,.08,1.45]],P.wood);
 b.facet([[4.0,.3,3.45],[4.35,.42,3.5],[4.7,.3,3.45],[4.6,.08,3.25],[4.1,.08,3.25]],P.wood);
 b.box([4.35,.44,2.25],[.72,.08,.28],P.paleWood);b.box([4.35,.44,3.0],[.72,.08,.28],P.paleWood);
 b.rod([4.6,.35,2.0],[5.3,.85,2.3],.025,P.wood,5);b.box([5.33,.87,2.31],[.15,.05,.42],P.paleWood,[.3,0,.35]);
 b.part(new T.TorusGeometry(.32,.045,6,16),P.wood,[4.1,.4,2.34],[0,0,0]);
}));
 add("port","lighthouse",14,"060 · 霓虹货港灯桩：消波块礁石、八角沉箱、混凝土台阶、系缆桩与锚链",((b,P)=>{
 b.rod([0,-.95,0],[0,-.2,0],2.75,P.darkStone,10,2.62);
 b.rod([0,-.2,0],[0,.36,0],2.45,P.concrete,10,2.3);
 b.rod([0,.36,0],[0,.78,0],1.92,P.lightStone,12,1.78);
 b.rod([0,.78,0],[0,.96,0],1.68,P.darkStone,12,1.6);
 for(let i=0;i<4;i++)b.box([-1.25+i*.42,.92,2.1],[.42,.22,.44],P.lightStone);
 for(let i=0;i<9;i++){
  const a=.25+i*TAU/9,r=2.55+(i%2)*.28;
  b.part(new T.DodecahedronGeometry(.68+(i%3)*.16,0),i%2?P.darkStone:P.concrete,[Math.cos(a)*r,-.22+((i%3)-1)*.16,Math.sin(a)*r],[i*.4,a,0],[1.2,.75,.95]);
 }
 for(const a of [.55,2.2,3.85,5.5]){
  const x=Math.cos(a)*2.15,z=Math.sin(a)*2.15;
  b.rod([x,.34,z],[x,.74,z],.1,P.iron,8,.085);b.rod([x,.74,z],[x,.86,z],.19,P.iron,9,.15);b.part(new T.TorusGeometry(.19,.035,5,14),P.steel,[x,.83,z],[PI/2,0,0]);
  for(let k=0;k<6;k++){const aa=a+k*.22;b.part(new T.TorusGeometry(.14,.035,5,10),P.iron,[Math.cos(aa)*2.15,.57,Math.sin(aa)*2.15],[PI/2,aa,0])}
 }
}));
 add("port","lighthouse",14,"061 · 霓虹货港灯桩：七段红白锥塔、石腰线、钢箍、塔基门与通风百叶",((b,P)=>{
 const bands=[[.96,1.8,1.58,1.46,P.silk],[1.8,2.6,1.46,1.39,P.red],[2.6,3.85,1.39,1.3,P.silk],[3.85,4.65,1.3,1.22,P.red],[4.65,5.95,1.22,1.13,P.silk],[5.95,6.75,1.13,1.06,P.red],[6.75,8.08,1.06,.95,P.silk]];
 for(const [a,h,r0,r1,m] of bands){
  b.rod([0,a,0],[0,h,0],r0,m,18,r1);
  b.rod([0,h-.07,0],[0,h+.07,0],r1+.035,P.lightStone,18,r1+.035);
 }
 for(const a of [1.8,2.6,3.85,4.65,5.95,6.75]){const r=1.58-(a-.96)*.63/7.12;b.part(new T.TorusGeometry(r+.018,.035,5,28),P.iron,[0,a,0],[PI/2,0,0])}
 b.box([0,1.55,1.42],[1.0,1.65,.2],P.iron);
 b.box([0,1.52,1.54],[.8,1.4,.1],P.darkWood);
 b.box([0,1.92,1.6],[.5,.5,.06],P.steel);
 b.rod([.33,1.45,1.62],[.33,1.45,1.5],.04,P.gold,6);
 for(const z of [-1.35,1.35]){
  b.box([0,2.35,z],[.72,1.0,.08],P.iron);
  for(let i=0;i<5;i++)b.box([0,1.98+i*.17,z*1.04],[.64,.055,.04],P.darkStone);
 }
}));
 add("port","lighthouse",14,"062 · 霓虹货港灯桩：外壁螺旋钢梯、三十五级踏板、扶手、立杆与悬挑托架",((b,P)=>{
 const R=y=>1.58-(y-.96)*.63/7.12+.36;
 const rail1=[],rail2=[];
 for(let i=0;i<35;i++){
  const y=1.12+i*.19,a=-.5+i*.29,r=R(y),x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.box([x,y,z],[.56,.055,.26],P.iron,[0,-a-PI/2,0]);
  const xr=Math.cos(a)*(r+.28),zr=Math.sin(a)*(r+.28);
  b.rod([xr,y,zr],[xr,y+.93,zr],.035,P.steel,5);
  rail1.push([xr,y+.5,zr]);rail2.push([xr,y+.93,zr]);
  if(i%3===0){const xi=Math.cos(a)*(r-.35),zi=Math.sin(a)*(r-.35);b.rod([xi,y-.28,zi],[x,y,zi],.04,P.iron,5);b.rod([xi,y+.28,zi],[x,y,zi],.04,P.iron,5)}
 }
 b.pipe(rail1,.04,P.iron,5,40);b.pipe(rail2,.05,P.steel,5,40);
 for(let i=2;i<35;i+=3){const p=rail1[i];b.rod(p,[p[0],p[1]+.43,p[2]],.025,P.steel,4)}
 for(let i=0;i<35;i+=5){
  const y=1.12+i*.19,a=-.5+i*.29;
  b.ell([Math.cos(a)*R(y)*.52,y+.05,Math.sin(a)*R(y)*.52],[.075,.035,.075],P.lampCyan,6);
 }
}));
 add("port","lighthouse",14,"063 · 霓虹货港灯桩：环形观景廊、十二道三角托架、栏杆、钢索与红白警示带",((b,P)=>{
 b.rod([0,8.02,0],[0,8.22,0],1.68,P.iron,28,1.58);
 b.rod([0,8.22,0],[0,8.32,0],1.62,P.lightStone,28,1.56);
 for(let i=0;i<12;i++){
  const a=i*TAU/12,c=Math.cos(a),s=Math.sin(a);
  b.box([c*1.38,7.82,s*1.38],[.86,.11,.14],P.iron,[0,-a,0]);
  b.rod([c*1.12,7.55,s*1.12],[c*1.58,8.2,s*1.58],.04,P.steel,5);
  b.rod([c*1.52,8.32,s*1.52],[c*1.52,9.06,s*1.52],.045,P.steel,6);
  if(i%2===0)for(const z of [.48,.82])b.rod([c*1.52,8.32+z,s*1.52],[c*1.52,a*0+8.32+z,s*1.52],[].length||.045,P.steel,5);
 }
 for(const y of [8.68,9.06])b.part(new T.TorusGeometry(1.52,.045,5,38),P.steel,[0,y,0],[PI/2,0,0]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a);
  b.part(new T.TorusGeometry(.18,.06,5,12),i%2?P.red:P.silk,[c*1.56,8.46,s*1.56],[0,-a,0]);
 }
 b.part(new T.TorusGeometry(1.63,.06,5,38),P.gold,[0,8.27,0],[PI/2,0,0]);
}));
 add("port","lighthouse",14,"064 · 霓虹货港灯桩：八棱玻璃灯室、八根窗棂、外廊顶檐、红色穹顶、风向标与避雷针",((b,P)=>{
 b.rod([0,8.32,0],[0,8.5,0],1.09,P.iron,18,1.0);
 b.rod([0,8.5,0],[0,9.55,0],.85,P.glass,16,.83);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a);
  b.rod([c*.9,8.48,s*.9],[c*.86,9.57,s*.86],.05,P.iron,5);
  b.rod([c*.98,8.5,s*.98],[c*.94,9.56,s*.94],.035,P.steel,5);
 }
 b.part(new T.TorusGeometry(.91,.07,6,28),P.gold,[0,9.56,0],[PI/2,0,0]);
 b.rod([0,9.56,0],[0,9.82,0],1.12,P.iron,20,1.05);
 b.ell([0,9.95,0],[1.06,.52,1.06],P.red,18);
 b.rod([0,10.15,0],[0,10.56,0],.2,P.gold,10,.06);
 b.ell([0,10.6,0],[.16,.16,.16],P.gold,10);
 b.rod([0,10.62,0],[0,11.85,0],.04,P.steel,6,.015);
 b.box([0,11.55,0],[.72,.055,.055],P.steel);b.ell([0,11.55,0],[.09,.09,.09],P.iron,7);
 b.box([0,11.08,0],[.5,.035,.035],P.steel,[0,0,.4]);
 b.ell([.2,11.15,.1],[.25,.05,.09],P.orange,8);
}));
 add("port","lighthouse",14,"065 · 霓虹货港灯桩：菲涅耳灯芯、八片金反射镜、环带、廊下四盏泛光灯与光晕灯",((b,P)=>{
 b.rod([0,8.54,0],[0,8.9,0],.34,P.bronze,14,.4);
 b.ell([0,9.03,0],[.49,.55,.49],P.lamp,16);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a);
  b.box([c*.66,9.02,s*.66],[.08,.76,.42],P.gold,[0,-a,0]);
  b.box([c*.71,9.02,s*.71],[.04,.6,.3],P.lamp,[0,-a,0]);
 }
 for(const y of [8.62,9.0,9.42])b.part(new T.TorusGeometry(.52,.04,5,22),P.gold,[0,y,0],[PI/2,0,0]);
 for(let i=0;i<4;i++){
  const a=i*TAU/4+.78,c=Math.cos(a),s=Math.sin(a);
  b.rod([c*1.35,7.78,s*1.35],[c*1.7,7.48,s*1.7],.04,P.iron,5);
  b.box([c*1.73,7.43,s*1.73],[.34,.22,.24],P.iron,[0,-a,0]);
  b.ell([c*1.87,7.4,s*1.87],[.13,.13,.13],P.lamp,8);
 }
 b.ell([0,8.55,0],[.55,.14,.55],P.lampCyan,12);
}));
 add("port","lighthouse",14,"066 · 霓虹货港灯桩：九扇黄铜舷窗、救生圈、排水管、避雷铜带与检修口",((b,P)=>{
 for(const [y,n,off] of [[2.7,6,0],[4.35,6,.3],[6.15,6,.5]]){
  const r=1.58-(y-.96)*.63/7.12;
  for(let i=0;i<n;i++){
   const a=off+i*TAU/n,c=Math.cos(a),s=Math.sin(a),x=c*(r+.04),z=s*(r+.04);
   b.part(new T.TorusGeometry(.21,.045,5,16),P.bronze,[x,y,z],[0,-a,0]);
   b.ell([x,y,z],[.2,.2,.05],P.glass,8);
   b.box([x*1.01,y,z*1.01],[.03,.03,.42],P.gold,[0,-a,0]);
  }
 }
 for(const a of [2.1,5.6]){
  const y=2.05,r=1.58-(y-.96)*.63/7.12,c=Math.cos(a),s=Math.sin(a);
  b.part(new T.TorusGeometry(.31,.09,6,16),P.orange,[c*(r+.1),y,s*(r+.1)],[0,-a,0]);
  b.part(new T.TorusGeometry(.31,.035,5,16),P.silk,[c*(r+.16),y,s*(r+.16)],[0,-a,0]);
  for(let k=0;k<4;k++){const aa=a+.4+k*PI/2;b.box([Math.cos(aa)*(r+.18),y+Math.sin(aa)*.31,Math.sin(aa)*(r+.18)],[.1,.08,.05],P.silk,[0,-a,0])}
 }
 b.rod([.75,1.1,1.2],[.55,7.7,.62],.09,P.steel,7);
 const inner=[],outer=[];
 for(let i=0;i<=12;i++){
  const y=1.1+i*.56,r=1.58-(y-.96)*.63/7.12;
  const a=2.3-y*.05,x=Math.cos(a)*r,z=Math.sin(a)*r;
  inner.push([x,y,z]);outer.push([x*1.08,y,z*1.08]);
 }
 b.pipe(outer,.045,P.iron,5,16);
 for(let i=1;i<12;i+=2){const a=inner[i],c=outer[i];b.rod(a,c,.028,P.steel,5)}
 b.box([1.15,1.02,1.1],[.62,.78,.08],P.iron);b.box([1.15,1.02,1.15],[.48,.64,.04],P.darkWood);
}));
 add("port","lighthouse",14,"067 · 霓虹货港灯桩：舷侧吊艇架、绞盘、钢缆、吊钩、救生浮筒与货箱木桶",((b,P)=>{
 b.box([0,1.12,-1.72],[1.4,.16,1.0],P.wood);
 for(const x of [-.45,.45]){
  b.rod([x,1.1,-1.85],[x,3.72,-1.85],.085,P.wood,7,.07);
  b.rod([x,3.68,-1.85],[x,3.98,-2.85],.07,P.darkWood,6,.06);
 }
 b.rod([-.45,3.55,-1.85],[.45,3.55,-1.85],.055,P.iron,6);
 b.rod([-.45,3.8,-2.4],[.45,3.8,-2.4],.045,P.steel,5);
 b.part(new T.TorusGeometry(.16,.04,5,14),P.iron,[0,3.76,-2.8]);
 b.rod([0,3.62,-2.8],[0,2.02,-2.8],.028,P.straw,5);
 b.rod([0,2.02,-2.8],[0,1.7,-2.8],.035,P.iron,5);
 b.part(new T.TorusGeometry(.14,.03,5,12),P.iron,[0,1.68,-2.8]);
 b.part(new T.CylinderGeometry(.3,.36,.85,14),P.orange,[0,1.2,-2.8],[0,0,.08]);
 for(const y of [1.0,1.4])b.part(new T.TorusGeometry(.36,.04,5,16),P.silk,[0,y,-2.8],[PI/2,0,0]);
 b.box([-.28,1.42,-1.5],[.52,.42,.52],P.iron);b.rod([-.28,1.66,-1.5],[-.28,1.98,-1.5],.04,P.steel,6);
 b.ell([-.28,2.02,-1.5],[.13,.13,.13],P.red,7);
 b.box([.82,.56,-1.62],[.7,.63,.7],P.darkWood);b.box([.82,.89,-1.62],[.74,.06,.74],P.wood);
 b.rod([.25,.34,1.9],[.25,.98,1.9],.31,P.wood,12,.27);for(const y of [.42,.82])b.part(new T.TorusGeometry(.31,.04,5,16),P.iron,[.25,y,1.9],[PI/2,0,0]);
 b.box([-1.8,.52,1.75],[.86,.62,.72],P.paleWood);b.box([-1.8,.86,1.75],[.92,.06,.78],P.wood);
 b.box([-1.8,1.18,1.75],[.72,.54,.62],P.barnRed);b.box([-1.8,1.47,1.75],[.78,.06,.68],P.wood);
}));
 add("port","lighthouse",14,"068 · 霓虹货港灯桩：塔钟、港名牌、天气传感器、VHF天线、信号旗与霓虹灯环",((b,P)=>{
 b.part(new T.TorusGeometry(.38,.06,6,22),P.gold,[0,5.1,1.31]);
 b.ell([0,5.1,1.32],[.32,.32,.05],P.silk,14);
 b.box([0,5.1,1.37],[.035,.24,.025],P.iron,[0,0,.3]);b.box([0,5.1,1.37],[.035,.18,.025],P.iron,[0,0,-1.0]);
 b.ell([0,5.1,1.38],[.045,.045,.03],P.gold,6);
 b.rod([-.75,2.8,1.29],[.75,2.8,1.29],.04,P.iron,6);
 b.box([0,2.8,1.34],[1.28,.42,.08],P.darkWood);
 b.box([0,2.8,1.39],[1.12,.28,.04],P.silk);
 for(let i=-2;i<=2;i++)b.box([i*.21,2.8,1.42],[.06,.17,.03],P.lampCyan);
 for(const x of [-.45,0,.45])b.rod([x,7.8,0],[x,8.15,0],.02,P.steel,5);
 b.box([0,8.58,0],[.75,.05,.05],P.steel,[0,0,.35]);b.ell([-.3,8.45,0],[.1,.1,.1],P.lampCyan,7);
 for(const [x,y,z,h] of [[.25,10.2,.0,1.2],[-.35,10.1,.25,.9],[.1,10.15,-.35,1.45]]){
  b.rod([x,y,z],[x,y+h,z],.025,P.steel,5,.01);b.ell([x,y+h,z],[.05,.05,.05],P.lampRed,6);
 }
 b.box([0,11.35,0],[.8,.05,.05],P.iron);b.rod([0,11.12,0],[0,11.29,0],.04,P.iron,5);
 b.ell([.15,11.38,0],[.09,.09,.09],P.lampRed,7);
 for(const s of [-1,1]){
  b.facet([[0,10.98,0],[s*.46,10.85,0],[s*.3,10.55,0],[0,10.74,0]],s<0?P.lampCyan:P.lampPink);
  b.facet([[0,10.74,0],[s*.3,10.55,0],[s*.05,10.73,0]],P.gold);
 }
 b.part(new T.TorusGeometry(1.2,.035,5,40),P.lampCyan,[0,6.9,0],[PI/2,0,0]);
 b.part(new T.TorusGeometry(1.235,.018,5,40),P.lampPink,[0,6.94,0],[PI/2,0,0]);
}));
 add("lava","forge",14,"069 · 熔岩锻炉：三层玄武岩台基、十道放射熔岩沟、结壳石块与暗红热裂纹",((b,P)=>{
 b.rod([0,-.1,0],[0,.38,0],3.15,P.darkStone,9,2.92);
 b.rod([0,.38,0],[0,.72,0],2.52,P.iron,7,2.34);
 b.rod([0,.72,0],[0,1.0,0],1.82,P.darkStone,7,1.66);
 b.rod([0,.99,0],[0,1.1,0],1.58,P.black,7,1.46);
 for(let i=0;i<10;i++){
  const a=i*TAU/10+.18,r=2.9;
  b.box([Math.cos(a)*r,.08,Math.sin(a)*r],[2.25,.055,.13],i%2?P.lampLava:P.orange,[0,-a,0]);
  b.box([Math.cos(a+.14)*(r+.2),.03,Math.sin(a+.14)*(r+.2)],[1.5,.035,.19],P.deepRed,[0,-a-.14,0]);
  const rr=1.55+(i%3)*.24;
  b.part(new T.DodecahedronGeometry(.27+(i%3)*.08,0),i%2?P.black:P.darkStone,[Math.cos(a+.3)*rr,.16,Math.sin(a+.3)*rr],[i*.5,a,.25],[1,.65,1]);
 }
 for(let i=0;i<7;i++){const a=i*2.33,r=1.4+Math.sin(i*1.9)*.4;b.box([Math.cos(a)*r,1.02,Math.sin(a)*r],[.9,.05,.12],P.lampLava,[0,-a,0])}
}));
 add("lava","forge",14,"070 · 熔岩锻炉：中央七节黑曜岩尖塔、晶体折面、侧向棱柱与塔顶碎晶",((b,P)=>{
 const segs=[[[0,1.05,0],[.08,2.7,.04],1.22,1.02,P.black],[[.08,2.7,.04],[0,4.2,.1],1.02,.9,P.darkStone],[[0,4.2,.1],[.1,5.55,.04],.9,.68,P.black],[[.1,5.55,.04],[.02,6.65,.12],.68,.48,P.iron],[[.02,6.65,.12],[-.06,7.55,.04],.48,.3,P.black],[[-.06,7.55,.04],[-.03,8.18,.02],.3,.16,P.darkStone],[[-.03,8.18,.02],[0,8.5,0],.16,.02,P.black]];
 for(const [a,c,r0,r1,m] of segs)b.rod(a,c,r0,m,7,r1);
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.32,c=Math.cos(a),s=Math.sin(a),h=2.7+(i%3)*.85;
  const p0=[c*1.35,.85,s*1.35],p1=[c*1.86,h*.5,s*1.86],p2=[c*.42,h,s*.42];
  b.facet([p0,[c*1.5,1.15,s*1.5],p2,p1],i%2?P.darkStone:P.black);
  b.facet([p0,p1,[c*.9,.9,s*.9]],P.iron);
 }
 b.ell([-.06,7.82,.02],[.52,.26,.52],P.black,7);b.ell([.18,8.32,.0],[.26,.48,.26],P.iron,6);
 b.box([.12,8.58,.08],[.16,.52,.16],P.lampLava,[.15,0,.2]);
}));
 add("lava","forge",14,"071 · 熔岩锻炉：左右弯角巨岩、四根侧向小尖塔、熔渣锥与外部棱面",((b,P)=>{
 const horn=(s,pts,rads)=>{for(let i=0;i<pts.length-1;i++)b.rod(pts[i],pts[i+1],rads[i],(i%2)?P.darkStone:P.black,7,rads[i+1])};
 horn(-1,[[-1.45,1.15,0],[-2.05,2.2,-.1],[-2.52,3.55,-.22],[-2.88,4.95,-.15],[-2.76,6.15,.02],[-2.35,6.72,.2]],[.67,.54,.4,.27,.13,.015]);
 horn(1,[[1.45,1.15,.05],[1.98,2.32,.1],[2.46,3.7,.04],[2.68,4.9,-.08],[2.48,5.98,-.1],[2.08,6.42,-.04]],[.64,.51,.37,.25,.12,.015]);
 for(const s of [-1,1]){
  for(const z of [-.78,.78]){
   const x=s*2.15,z0=z*1.25;
   b.rod([x,1.0,z0],[x+s*.18,2.5,z0+s*.12],.36,P.black,6,.25);
   b.rod([x+s*.18,2.5,z0+s*.12],[x+s*.35,3.55,z0+s*.26],.25,P.iron,6,.02);
   b.facet([[x,.9,z0*.84],[x+s*.62,.72,z0],[x+s*.25,2.3,z0+s*.1]],P.darkStone);
  }
  b.ell([s*1.55,.98,.62],[.48,.32,.42],P.iron,8);
  b.rod([s*1.68,1.0,.4],[s*2.15,1.34,.18],.13,P.lampLava,7,.035);
 }
 b.part(new T.ConeGeometry(.62,1.35,8),P.darkStone,[2.95,.75,-1.1]);
 b.rod([2.95,1.38,-1.1],[2.87,1.68,-1.1],.17,P.iron,7,.06);
 b.ell([2.88,1.72,-1.1],[.13,.14,.13],P.lampLava,7);
}));
 add("lava","forge",14,"072 · 熔岩锻炉：塔身主岩浆脉、七条分叉脉、发光环带与底座熔岩池",((b,P)=>{
 const main=[[.22,1.15,.99],[.36,1.82,.92],[.18,2.45,.89],[.38,3.08,.78],[.23,3.76,.7],[.38,4.5,.58],[.16,5.22,.48],[.26,5.92,.34],[.04,6.45,.25]];
 for(let i=0;i<main.length-1;i++){
  b.rod(main[i],main[i+1],.058,P.lampLava,5);
  b.rod([main[i][0]+.08,main[i][1],main[i][2]+.015],[main[i+1][0]+.08,main[i+1][1],main[i+1][2]+.015],.028,P.orange,5);
 }
 const branches=[[[.36,1.82,.92],[-.18,2.16,.85],[-.55,2.55,.72]],[[.18,2.45,.89],[-.28,3.05,.8],[-.42,3.5,.66]],[[.38,3.08,.78],[.68,3.5,.58],[.74,4.0,.46]],[[.23,3.76,.7],[-.18,4.2,.55],[-.38,4.68,.48]],[[.38,4.5,.58],[.55,4.95,.4],[.42,5.35,.36]]];
 for(const pts of branches)b.pipe(pts,.04,P.orange,5,7);
 for(const [y,r] of [[2.2,1.04],[3.9,.82],[5.55,.58]]){
  b.part(new T.TorusGeometry(r,.055,5,20),P.lampLava,[0,y,.02],[PI/2,0,0]);
  for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([Math.cos(a)*r,y,Math.sin(a)*r],[.08,.08,.08],P.lamp,6)}
 }
 b.ell([0,1.03,.1],[1.3,.16,1.28],P.lampLava,16);
 b.ell([0,1.08,.3],[.7,.08,.58],P.orange,12);
}));
 add("lava","forge",14,"073 · 熔岩锻炉：双角垂链、十二节铁环、悬吊火盆、炉火与顶链",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*2.28,yTop=5.9,z=.38;
  for(let i=0;i<12;i++){
   const y=yTop-i*.25;
   b.part(new T.TorusGeometry(.14,.038,5,10),P.iron,[x+Math.sin(i*1.5)*.03,y,z+(i%2)*.055],[PI/2,(i%2)?PI/2:0,i*.13]);
  }
  b.ell([x,3.0,z],[.27,.1,.27],P.iron,10);
  b.part(new T.CylinderGeometry(.48,.22,.36,12,1,true),P.bronze,[x,2.82,z]);
  b.ell([x,2.86,z],[.38,.13,.38],P.lampLava,11);
  for(let k=0;k<5;k++){const a=k*TAU/5;b.ell([x+Math.cos(a)*.19,2.94,z+Math.sin(a)*.19],[.1,.09,.1],P.orange,6)}
  b.part(new T.TorusGeometry(.46,.035,5,16),P.iron,[x,2.99,z],[PI/2,0,0]);
 }
 for(const s of [-1,1]){
  b.pipe([[s*2.42,6.45,0],[s*1.4,7.75,0],[0,8.55,0]],.038,P.iron,5,7);
  for(let k=0;k<4;k++){
   const t=.2+k*.16,x=s*2.42*(1-t),y=6.45+2.1*t;
   b.part(new T.TorusGeometry(.11,.028,5,10),P.iron,[x,y,.08],[0,k%2?PI/2:0,0]);
  }
 }
}));
 add("lava","forge",14,"074 · 熔岩锻炉：前庭石砧、铁砧角、铁锤、火钳、三脚火盆与煤堆",((b,P)=>{
 b.box([0,.38,3.3],[1.32,.76,1.05],P.darkStone);
 b.box([0,.79,3.3],[.72,.26,.55],P.iron);
 b.box([0,1.08,3.3],[1.48,.34,.64],P.black);
 b.rod([.7,1.08,3.3],[1.42,1.15,3.3],.26,P.black,9,.025);
 b.box([-.78,1.1,3.3],[.42,.22,.5],P.iron);
 b.box([0,1.27,3.3],[.38,.05,.34],P.lampLava);
 b.rod([-1.2,.1,3.8],[-.66,1.55,3.58],.05,P.wood,7);
 b.box([-.6,1.62,3.55],[.44,.23,.28],P.iron,[0,0,.72]);
 b.rod([-.2,1.15,3.6],[.28,1.48,3.42],.035,P.steel,6);b.rod([-.2,1.15,3.6],[.3,1.2,3.64],.03,P.steel,6);
 for(const [x,z] of [[1.72,3.1],[-1.62,2.78]]){
  for(let i=0;i<3;i++){const a=i*TAU/3+.5;b.rod([x+Math.cos(a)*.34,0,z+Math.sin(a)*.34],[x,1.02,z],.055,P.iron,6)}
  b.rod([x,.95,z],[x,1.12,z],.55,P.bronze,12,.62);
  b.ell([x,1.12,z],[.56,.09,.56],P.lampLava,11);
  for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([x+Math.cos(a)*.27,1.16,z+Math.sin(a)*.27],[.13,.08,.13],P.orange,6)}
 }
 for(let i=0;i<9;i++){const a=i*2.1;b.part(new T.DodecahedronGeometry(.12+(i%3)*.04,0),i%2?P.black:P.iron,[2.25+Math.cos(a)*.35*(i%3),.08,3.2+Math.sin(a)*.3*(i%3)],[0,a,0])}
}));
 add("lava","forge",14,"075 · 熔岩锻炉：双符文黑曜碑、发光刻痕、八块悬浮碎岩与环绕火环",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*3.55,z=2.0;
  b.box([x,.24,z],[1.1,.48,1.15],P.darkStone);
  b.rod([x,.45,z],[x+s*.06,2.25,z],.5,P.black,6,.36);
  b.rod([x+s*.06,2.25,z],[x+s*.02,2.75,z],.28,P.iron,5,.03);
  for(let k=0;k<4;k++)b.box([x+s*.03,1.0+k*.28,z+.45-k*.055],[.32,.055,.055],P.lampLava,[0,s*.2,0]);
  b.part(new T.TorusGeometry(.27,.045,5,14),P.orange,[x,2.15,z],[PI/2,0,0]);
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8+.4,r=2.05+(i%3)*.42,y=2.8+(i%4)*1.36;
  b.part(new T.DodecahedronGeometry(.22+(i%3)*.08,0),i%2?P.black:P.darkStone,[Math.cos(a)*r,y,Math.sin(a)*r],[i*.7,a,i*.3],[1,.8,1]);
  b.part(new T.TorusGeometry(.28+(i%3)*.06,.025,5,12),P.orange,[Math.cos(a)*r,y,Math.sin(a)*r],[0,a,0]);
 }
 b.part(new T.TorusGeometry(2.55,.045,5,34),P.lampLava,[0,4.2,0],[PI/2+.13,.2,0]);
}));
 add("lava","forge",14,"076 · 熔岩锻炉：前庭熔岩池、结壳浮石、玄武岩踏步、三道束环与锚固链",((b,P)=>{
 b.ell([0,.03,3.65],[2.4,.045,1.25],P.lampLava,16);
 for(const [x,z,w,d] of [[-.85,3.6,.85,.48],[.55,3.85,.72,.42],[.1,3.1,.52,.36],[1.0,3.25,.42,.3]]){
  b.ell([x,.075,z],[w,.025,d],P.black,9);b.ell([x-.1,.09,z],[w*.45,.02,d*.4],P.darkStone,8);
 }
 for(let i=0;i<3;i++){
  b.box([0,.12+i*.28,2.55+i*.22],[2.0-i*.18,.28,.52],i%2?P.darkStone:P.black);
  b.box([0,.26+i*.28,2.55+i*.22],[1.55-i*.16,.035,.45],P.lampLava);
 }
 for(const [y,r] of [[2.5,1.05],[4.3,.86],[5.9,.62]]){
  b.part(new T.TorusGeometry(r,.075,6,20),P.iron,[0,y,.05],[PI/2,0,0]);
  for(let i=0;i<6;i++){const a=i*TAU/6;b.ell([Math.cos(a)*(r+.06),y,.05+Math.sin(a)*(r+.06)],[.075,.075,.075],P.steel,6)}
 }
 for(const s of [-1,1]){
  b.pipe([[s*.8,4.9,.25],[s*1.85,3.6,.45],[s*2.95,.25,.75]],.032,P.iron,5,8);
  b.part(new T.TorusGeometry(.13,.03,5,10),P.iron,[s*2.92,.22,.75],[PI/2,0,0]);
 }
 b.part(new T.TorusGeometry(1.55,.06,5,26),P.black,[0,.8,0],[PI/2,0,0]);
}));
 add("aurora","icepalace",14,"077 · 极光冰宫：三层冰晶台基、雪檐、六道霓虹嵌条、霜纹与角部积雪",((b,P)=>{
 b.box([0,.15,0],[8.1,.3,4.1],P.deepIce);
 b.box([0,.43,0],[6.8,.3,3.5],P.ice);
 b.box([0,.77,0],[5.4,.38,2.9],P.snow);
 b.box([0,.99,0],[5.9,.14,3.15],P.ice);
 for(const z of [-1.96,1.96])b.box([0,.18,z],[7.6,.07,.1],P.lampCyan);
 for(let i=0;i<6;i++)for(const s of [-1,1])b.box([s*(2.15+i*.29),.73-((i%2)*.22),1.47],[.12,.06,.12],i%2?P.lampCyan:P.lampIce);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([sx*3.15,.3,sz*1.65],[.68,.38,.68],P.snow,[0,sx*.4,0]);
  b.ell([sx*3.58,.42,sz*1.82],[.46,.25,.38],P.snow,9);
 }
 for(const [x,r] of [[-1.9,.4],[.5,.52],[2.2,.34]])b.ell([x,.98,1.35],[r,.045,r*.3],P.snow,9);
}));
 add("aurora","icepalace",14,"078 · 极光冰宫：左右冰晶巨柱、分节冰芯、六根斜出冰棱、发光核心与雪帽",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*2.9;
  b.box([x,1.12,0],[1.65,.38,1.65],P.deepIce);b.box([x,1.32,0],[1.42,.16,1.42],P.ice);
  b.rod([x,1.28,0],[x+s*.05,2.7,0],.84,P.ice,7,.74);
  b.rod([x+s*.05,2.7,0],[x-s*.05,4.05,.04],.74,P.deepIce,7,.64);
  b.rod([x-s*.05,4.05,.04],[x+s*.02,5.15,0],.64,P.ice,7,.52);
  b.rod([x+s*.02,5.15,0],[x,5.68,0],.52,P.snow,7,.25);
  for(const y of [2.68,4.05,5.13])b.part(new T.TorusGeometry(.76-.12*Math.floor(y/2),.045,5,16),P.snow,[x,y,0],[PI/2,0,0]);
  for(const a of [-1,1]){
   b.rod([x+a*.58,1.45,-.28],[x+a*1.28,3.75,-.55],.23,P.ice,6,.025);
   b.rod([x+a*.42,1.4,.45],[x+a*.95,4.65,.82],.2,P.deepIce,6,.02);
   b.facet([[x+a*.25,1.3,-.62],[x+a*.75,1.3,-.42],[x+a*.82,3.25,-.55]],P.ice);
  }
  b.box([x,3.55,-.57],[.1,1.5,.06],P.lampCyan);b.box([x,3.55,-.64],[.05,1.7,.03],P.lampIce);
  b.ell([x,5.75,0],[.62,.3,.58],P.snow,11);
  for(const z of [-.55,.55])b.ell([x+s*.12,5.62,z],[.3,.18,.26],P.snow,8);
  for(let i=0;i<5;i++)b.rod([x+s*.5,5.3-i*.08,0],[x+s*.5,4.92-i*.08,0],.055,P.ice,5,.005);
 }
}));
 add("aurora","icepalace",14,"079 · 极光冰宫：九段冰拱、拱背雪脊、拱顶巨型冰晶、拱腹冰凌与檐口倒锥",((b,P)=>{
 for(let i=0;i<9;i++){
  const a=PI*(1-(i+.5)/9),x=Math.cos(a)*3.0,y=4.95+Math.sin(a)*3.28;
  const ang=Math.atan2(3.28*Math.cos(a),-3.0*Math.sin(a));
  b.box([x,y,0],[1.08,.56,1.5],i%2?P.ice:P.deepIce,[0,0,ang]);
  b.box([x,y+.33,0],[1.02,.17,1.32],P.snow,[0,0,ang]);
  b.box([x,y-.33,0],[1.06,.12,1.6],P.snow,[0,0,ang]);
 }
 b.rod([0,8.02,0],[0,8.62,0],.46,P.ice,8,.35);
 b.part(new T.OctahedronGeometry(.52,0),P.lampCyan,[0,8.66,0]);
 b.ell([0,8.82,0],[.24,.48,.24],P.lampIce,7);
 for(let i=1;i<15;i++){
  const a=PI*i/15,x=Math.cos(a)*2.86,y=4.95+Math.sin(a)*3.06,len=.26+.34*(i%3)/2;
  b.rod([x,y,0],[x,y-len,0],.075,P.ice,6,.005);
  b.ell([x,y+.04,0],[.09,.06,.1],P.snow,6);
 }
 for(const z of [-.76,.76]){
  for(let i=0;i<11;i++){
   const x=-2.6+i*.52,len=.25+.28*Math.abs(Math.sin(i*2.1));
   b.rod([x,4.7-Math.abs(2.6-Math.abs(x))*.25,z],[x,4.7-Math.abs(2.6-Math.abs(x))*.25-len,z],.065,P.snow,5,.004);
  }
 }
}));
 add("aurora","icepalace",14,"080 · 极光冰宫：拱顶吊链、冰晶吊灯、三层旋转光环、六颗冰晶坠与中央光核",((b,P)=>{
 for(let i=0;i<7;i++)b.rod([0,8.34-i*.12,0],[0,8.2-i*.12,0],.045,P.steel,5);
 b.rod([0,8.3,0],[0,7.55,0],.065,P.deepIce,7,.035);
 b.ell([0,7.05,0],[.36,.46,.36],P.lampCyan,14);
 b.part(new T.OctahedronGeometry(.48,0),P.ice,[0,6.98,0]);
 b.part(new T.OctahedronGeometry(.27,0),P.lampIce,[0,6.98,0]);
 for(const [y,r,tilt] of [[7.48,1.05,.2],[7.14,.9,-.25],[6.78,.72,.3]])b.part(new T.TorusGeometry(r,.045,6,32),y===7.14?P.gold:P.lampIce,[0,y,0],[PI/2+tilt,.2,0]);
 for(let i=0;i<6;i++){
  const a=i*TAU/6,r=1.02,x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.rod([0,7.44,0],[x,7.08,z],.025,P.steel,5);
  b.rod([x,7.08,z],[x,6.86,z],.025,P.steel,5);
  b.part(new T.OctahedronGeometry(.17,0),i%2?P.lampCyan:P.lampIce,[x,6.68,z]);
  b.rod([x,6.5,z],[x,6.28,z],.04,P.snow,5,.004);
 }
 for(let i=0;i<4;i++){const a=i*TAU/4+.5;b.ell([Math.cos(a)*.64,7.82,Math.sin(a)*.64],[.11,.15,.11],P.lampIce,7)}
}));
 add("aurora","icepalace",14,"081 · 极光冰宫：拱背积雪、柱顶雪堆、柱身冰花、拱下霜帘与八处吹雪堆",((b,P)=>{
 for(let i=0;i<8;i++){
  const a=PI*(i+.5)/8,x=Math.cos(a)*3.0,y=5.02+Math.sin(a)*3.42;
  b.ell([x,y,0],[.6,.2,.84],P.snow,10);
  if(i%2===0)for(const s of [-1,1]){
   b.rod([x+s*.18,y+.06,.2],[x+s*.26,y-.5,.2],.07,P.ice,5,.004);
   b.rod([x+s*.18,y+.06,-.2],[x+s*.26,y-.4,-.2],.065,P.ice,5,.004);
  }
 }
 for(let i=0;i<10;i++){
  const a=i*TAU/10+.22,x=Math.cos(a)*3.55,z=Math.sin(a)*2.15;
  b.ell([x,.06,z],[.58+((i%3)*.12),.22,.42],P.snow,9);
 }
 for(const s of [-1,1]){
  b.ell([s*3.25,.1,0],[.82,.26,.95],P.snow,11);
  for(let i=0;i<5;i++)b.ell([s*(2.15+i*.24),1.02,.92+(i%2)*.32],[.3,.13,.26],P.snow,7);
  for(const a of [-.8,.3,1.2]){
   const x=s*2.9,y=2.45+Math.sin(a)*.8,z=Math.cos(a)*.86;
   b.part(new T.OctahedronGeometry(.12,0),P.snow,[x,y,z]);
  }
 }
 for(let i=0;i<11;i++){
  const x=-3.1+i*.62,y=4.58-Math.abs(x)*.38;
  b.rod([x,y,.84],[x,y-(.24+.24*Math.abs(Math.sin(i*1.9))),.84],.055,P.snow,5,.004);
  b.rod([x,y,-.84],[x,y-(.24+.24*Math.abs(Math.cos(i*1.7))),-.84],.055,P.snow,5,.004);
 }
}));
 add("aurora","icepalace",14,"082 · 极光冰宫：四根冰旗杆、三色极光飘带、星晶旗面、风铃与浮空光点",((b,P)=>{
 for(const s of [-1,1]){
  for(const z of [-1.05,1.05]){
   b.rod([s*4.15,0,z],[s*4.15,8.35,z],.085,P.steel,7,.035);
   b.ell([s*4.15,8.48,z],[.16,.18,.16],P.lampCyan,8);
   b.facet([[s*4.15,8.25,z],[s*4.15,7.35,z],[s*4.82,7.55,z+.1],[s*4.55,8.15,z+.05]],P.lampIce);
   b.facet([[s*4.15,7.9,z+.02],[s*4.15,7.35,z],[s*4.82,7.55,z+.1],[s*4.6,7.85,z+.07]],surface(0x58e2c0,.24));
  }
 }
 const ribbons=[[[-4.15,8.0,1.2],[-2.4,8.35,.65],[-.7,8.05,.22],[1.1,8.6,-.08],[2.9,8.88,-.45],[4.15,8.25,-1.05]],
  [[-4.15,7.4,-1.15],[-2.7,8.0,-.5],[-.9,8.65,.05],[.8,8.45,.3],[2.5,9.0,.7],[4.15,9.15,1.05]],
  [[-4.15,6.9,1.05],[-2.6,7.35,.5],[-.6,7.62,.2],[1.2,7.4,0],[2.9,7.82,-.45],[4.15,7.95,-1.05]]];
 const cols=[surface(0x47f0c0,.24),surface(0x55b8ff,.26),surface(0x9c6eff,.22)];
 ribbons.forEach((pts,i)=>{
  for(let k=0;k<pts.length-1;k++){
   const p0=pts[k],p1=pts[k+1];
   b.facet([p0,[p0[0],p0[1]-.28,p0[2]-.12],p1,[p1[0],p1[1]-.32,p1[2]-.12]],cols[(k+i)%3]);
  }
 });
 for(const s of [-1,1])for(const z of [-1.05,1.05]){
  b.rod([s*3.95,8.9,z],[s*3.95,8.62,z],.02,P.steel,5);
  for(const d of [-.1,0,.1])b.rod([s*3.95+d,8.62,z],[s*3.95+d,8.34,z],.028,P.ice,5);
 }
 for(let i=0;i<10;i++){
  const a=i*2.1,r=3.9+(i%3)*.3;
  b.ell([Math.cos(a)*r,2.8+(i%5)*1.2,Math.sin(a)*r*.7],[.075,.11,.075],i%2?P.lampCyan:P.lampIce,6);
 }
}));
 add("aurora","icepalace",14,"083 · 极光冰宫：镜面冰湖、倒伏冰棱、水晶簇、风雪纹石与拱前冰阶",((b,P)=>{
 b.rod([0,-.04,0],[0,.04,0],2.5,P.water,24,2.5);
 b.rod([0,.045,0],[0,.075,0],2.28,P.ice,24,2.28);
 for(let i=0;i<8;i++){const a=i*TAU/8+.2;b.box([Math.cos(a)*1.38,.085,Math.sin(a)*1.38],[1.5,.025,.07],P.lampCyan,[0,-a,0])}
 for(let i=0;i<8;i++){
  const s=i%2?-1:1,x=s*(2.25+((i%4)*.28)),z=(i%3-1)*1.15,a=(i%3-1)*.32;
  b.rod([x,.1,z],[x+s*.35,.1+1.0+(i%3)*.34,z+a],.24,P.ice,6,.02);
  b.rod([x-s*.22,.1,z+.35],[x+s*.12,.72,z+.6],.15,P.deepIce,6,.015);
 }
 for(const sx of [-1,1])for(const z of [-.7,.7]){
  b.rod([sx*3.9,.1,z],[sx*3.65,1.2+(z>0?.2:0),z*.8],.3,P.ice,6,.06);
 }
 for(let i=0;i<3;i++)b.box([0,.14+i*.2,3.12+i*.28],[2.25-i*.2,.2,.46],i%2?P.snow:P.ice);
 for(let i=0;i<8;i++)b.ell([Math.cos(i*2.2)*2.55,.22,Math.sin(i*2.2)*1.7],[.42,.16,.36],P.snow,9);
}));
 add("aurora","icepalace",14,"084 · 极光冰宫：四角冰灯、刻纹冰板、侧翼冰墙、冰护栏、门柱雪冠与冰晶吊坠",((b,P)=>{
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*2.45,z=sz*1.38;
  b.rod([x,.98,z],[x,1.42,z],.11,P.deepIce,6,.08);
  b.box([x,1.44,z],[.4,.12,.4],P.snow);
  b.part(new T.OctahedronGeometry(.3,0),P.lampCyan,[x,1.75,z]);
  b.ell([x,1.77,z],[.1,.17,.1],P.lampIce,7);
  b.rod([x,2.04,z],[x,2.3,z],.03,P.snow,5,.005);
 }
 for(const s of [-1,1]){
  for(let k=0;k<4;k++)b.box([s*2.9,1.4+k*.52,.7-.1*k],[.08,.34,.5],k%2?P.gold:P.lampCyan);
  for(let k=0;k<3;k++){
   b.box([s*(3.9+k*.48),.55+k*.25,0],[.52,.95+k*.46,1.55],k%2?P.deepIce:P.ice);
   b.box([s*(3.9+k*.48),1.03+k*.25,0],[.56,.16,1.62],P.snow);
   for(let j=0;j<4;j++)b.rod([s*(3.9+k*.48),.92+k*.25,-.58+j*.38],[s*(3.9+k*.48),.62+k*.25,-.58+j*.38],.06,P.snow,5,.005);
  }
  for(const z of [-1.1,0,1.1])b.box([s*4.55,.84,z],[.38,.14,.38],P.ice);
  b.box([s*4.55,1.16,0],[.07,.07,2.6],P.snow);
  b.rod([s*2.48,5.58,0],[s*2.48,6.22,0],.29,P.lampCyan,7,.02);
  b.rod([s*2.48,5.7,0],[s*2.48,6.45,0],.14,P.lampIce,6,.04);
 }
 b.box([0,1.12,0],[.8,.12,.8],P.snow);
 b.rod([0,1.1,1.66],[0,1.62,1.66],.13,P.ice,6,.08);b.ell([0,1.7,1.66],[.27,.3,.27],P.lampCyan,9);
}));
 add("orbit","stargate",14,"085 · 星环天城星门：双侧阶梯基座、锥形能量塔柱、金箍、检修门与路缘警示条",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*10.05;
  b.box([x,.25,0],[3.3,.5,3.7],P.black);
  b.box([x,.76,0],[2.75,.52,3.05],P.darkStone);
  b.box([x,1.25,0],[2.15,.46,2.55],P.iron);
  for(const z of [-1.55,1.55]){b.box([x,.52,z],[3.0,.08,.1],P.gold);b.box([x,1.02,z*.84],[2.25,.06,.08],P.lampCyan)}
  b.box([x-s*.2,2.68,0],[1.7,2.5,1.95],P.black);
  b.box([x-s*.26,5.05,0],[1.45,2.3,1.68],P.darkStone);
  b.box([x-s*.3,7.25,0],[1.2,2.15,1.42],P.iron);
  b.box([x-s*.32,8.46,0],[.95,.48,1.18],P.black);
  for(const y of [1.72,3.8,6.05,7.96]){
   const w=y<4?1.78:y<7?1.5:1.25;
   b.box([x-s*.26,y,0],[w,.13,y<4?2.0:y<7?1.73:1.48],y===7.96?P.lampCyan:P.gold);
  }
  b.box([x-s*1.0,2.16,0],[.09,1.32,.9],P.iron);
  b.box([x-s*1.06,2.18,0],[.06,1.12,.68],P.glass);
  b.rod([x-s*1.1,2.16,-.28],[x-s*1.1,2.16,.28],.035,P.gold,5);
  for(const dz of [-.55,.55]){
   b.rod([x-s*.82,1.45,dz*1.9],[x-s*.82,3.1,dz*1.15],.06,P.steel,5);
   b.box([x-s*.84,3.0,dz*1.14],[.12,.12,.3],P.lampViolet);
  }
 }
}));
 add("orbit","stargate",14,"086 · 星环天城星门：巨型主环、外缘金线、十六段分段装甲、基脚与环形格栅",((b,P)=>{
 b.part(new T.TorusGeometry(8.35,.24,8,54),P.iron,[0,.45,0]);
 b.part(new T.TorusGeometry(8.61,.07,6,54),P.gold,[0,.45,0]);
 b.part(new T.TorusGeometry(8.08,.08,6,54),P.darkStone,[0,.45,0]);
 for(let i=0;i<16;i++){
  const a=PI*(i+.5)/16,c=Math.cos(a),s=Math.sin(a),x=c*8.35,y=.45+s*8.35;
  if(y<.35)continue;
  b.box([x,y,0],[1.02,.72,.64],i%3?P.darkStone:P.black,[0,0,a+PI/2]);
  b.box([x+c*.16,y+s*.16,.35],[.56,.34,.06],i%2?P.lampCyan:P.lampViolet,[0,0,a+PI/2]);
  b.box([x+c*.16,y+s*.16,-.35],[.56,.34,.06],i%2?P.lampViolet:P.lampCyan,[0,0,a+PI/2]);
 }
 for(const s of [-1,1]){
  b.box([s*8.33,.55,0],[1.42,1.1,1.72],P.black);
  b.box([s*8.33,1.16,.55],[1.0,.1,1.28],P.gold);
  b.box([s*8.33,1.16,-.55],[1.0,.1,1.28],P.gold);
  b.box([s*8.33,.65,0],[1.02,.24,.16],P.lampCyan);
 }
}));
 add("orbit","stargate",14,"087 · 星环天城星门：三重上拱全息弧、独立环距、高位节点与细金内环（避开行车道）",((b,P)=>{
 const arc=(r,tube,m,z,steps)=>{
  const a0=Math.asin(Math.min(.95,2.05/r));
  b.part(new T.TorusGeometry(r,tube,6,steps,PI-2*a0),m,[0,.45,z],[0,0,a0]);
  return a0;
 };
 const a1=arc(7.55,.075,P.lampCyan,.16,44);
 const a2=arc(6.88,.065,P.lampViolet,-.14,42);
 const a3=arc(6.28,.05,P.lampCyan,.04,40);
 b.part(new T.TorusGeometry(7.96,.045,5,48,PI-.36),P.gold,[0,.45,-.22],[0,0,.18]);
 for(let i=0;i<20;i++){
  const a=a1+(PI-2*a1)*i/19,c=Math.cos(a),s=Math.sin(a);
  const r1=7.55,y1=.45+s*r1;
  b.ell([c*r1,y1,.23],[.14,.14,.14],i%2?P.lampCyan:P.lampIce,7);b.part(new T.TorusGeometry(.25,.022,5,12),P.gold,[c*r1,y1,.23]);
  if(i%2===0&&i>0&&i<19){
   const b1=a2+(PI-2*a2)*(i-1)/17,r2=6.88,y2=.45+Math.sin(b1)*r2;
   b.ell([Math.cos(b1)*r2,y2,-.23],[.13,.13,.13],P.lampViolet,7);
  }
 }
}));
 add("orbit","stargate",14,"088 · 星环天城星门：九道上拱径向辐条、高位节点、分段细杆、外环卡扣与菱形光钉",((b,P)=>{
 const aMin=Math.asin(2.35/6.22),span=PI-2*aMin;
 for(let i=0;i<9;i++){
  const a=aMin+span*(i+.5)/9,c=Math.cos(a),s=Math.sin(a);
  const x0=c*6.22,y0=.45+s*6.22,x1=c*8.05,y1=.45+s*8.05;
  b.rod([x0,y0,.18],[x1,y1,.18],.036,i%2?P.lampCyan:P.lampViolet,5);
  b.rod([x0,y0,-.18],[x1,y1,-.18],.03,P.gold,5);
  b.ell([x0,y0,.2],[.13,.13,.13],P.lampIce,7);
  b.box([x1,y1,.22],[.28,.34,.12],P.steel,[0,0,a+PI/2]);
  b.ell([x1,y1,.34],[.08,.14,.08],i%2?P.lampCyan:P.lampIce,6);
  if(i%2===0){
   const am=Math.min(PI-.4,a+.05);
   b.box([Math.cos(am)*7.35,.45+Math.sin(am)*7.35,.23],[.24,.24,.08],P.gold,[0,0,am]);
  }
 }
 for(let i=0;i<8;i++){
  const a=PI*(i+.5)/8,c=Math.cos(a),s=Math.sin(a);
  b.rod([c*6.9,.45+s*6.9,.02],[c*7.55,.45+s*7.55,.16],.034,P.gold,5);
 }
}));
 add("orbit","stargate",14,"089 · 星环天城星门：顶部塔冠、双翼金角、悬浮八面体、光环徽章、四根 VHF 天线与顶端光矛",((b,P)=>{
 b.box([0,9.06,0],[1.22,.44,.94],P.iron);
 b.box([0,9.32,0],[.84,.26,.72],P.darkStone);
 for(const s of [-1,1]){
  b.facet([[s*.38,9.36,0],[s*1.64,10.86,0],[s*.6,10.12,.28],[s*.46,9.44,.4]],P.iron);
  b.facet([[s*.38,9.36,0],[s*.6,10.12,-.28],[s*1.64,10.86,0],[s*.46,9.44,-.4]],P.darkStone);
  b.rod([s*.45,9.52,.45],[s*1.5,10.72,.45],.045,P.gold,5);
  b.rod([s*.45,9.52,-.45],[s*1.5,10.72,-.45],.045,P.gold,5);
  b.rod([s*.6,10.05,0],[s*1.13,11.33,0],.04,P.steel,5,.015);
  b.ell([s*1.13,11.38,0],[.09,.1,.09],P.lampCyan,7);
 }
 b.rod([0,9.4,0],[0,11.55,0],.085,P.gold,8,.02);
 b.part(new T.OctahedronGeometry(.46,0),P.lampCyan,[0,11.78,0]);
 b.ell([0,12.14,0],[.12,.28,.12],P.lampIce,7);
 b.part(new T.TorusGeometry(.66,.055,6,24),P.gold,[0,9.76,.56]);
 b.ell([0,9.76,.6],[.46,.46,.05],P.glass,14);
 b.ell([0,9.76,.65],[.2,.2,.04],P.lampCyan,10);
 for(const a of [0,0.7,1.2])b.rod([Math.cos(a)*.52,9.76+Math.sin(a)*.52,.68],[Math.cos(a)*.52,9.76+Math.sin(a)*.52,.71],.015,P.gold,4);
 for(const s of [-1,1]){
  b.rod([s*8.15,8.6,0],[s*7.45,9.66,0],.055,P.iron,6);
  b.rod([s*7.8,9.1,0],[s*6.95,9.0,0],.035,P.steel,5);b.ell([s*6.9,9.0,0],[.11,.11,.11],P.lampViolet,7);
 }
}));
 add("orbit","stargate",14,"090 · 星环天城星门：塔侧稳定翼、三根连接撑杆、能量芯、轨道光球与侧鳍散热栅",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*10.05;
  b.box([x+s*1.42,3.5,0],[.32,3.65,1.28],P.iron,[0,0,s*.24]);
  b.box([x+s*1.92,2.72,0],[.22,2.62,.86],P.darkStone,[0,0,s*.3]);
  b.box([x+s*1.39,4.64,0],[.38,.16,1.32],P.gold,[0,0,s*.24]);
  b.box([x+s*1.9,3.58,0],[.25,.12,.9],P.gold,[0,0,s*.3]);
  for(let i=0;i<5;i++)b.box([x+s*(1.5+i*.13),2.0+i*.33,.58],[.08,.14,.26],P.lampCyan,[0,0,s*.24]);
  for(const z of [-.58,.58])b.rod([x+s*.55,6.95,z],[s*7.05,5.7,z*.8],.075,P.steel,6);
  b.rod([x,5.8,0],[s*6.55,4.86,0],.065,P.iron,6);
  b.ell([x-s*.98,3.9,0],[.33,.33,.14],P.lampCyan,10);
  b.part(new T.TorusGeometry(.47,.07,6,22),P.gold,[x-s*1.02,3.9,0],[0,PI/2,0]);
  b.ell([x-s*.98,3.9,.13],[.17,.17,.06],P.lampIce,9);
  for(const [yy,zz] of [[2.9,.7],[4.8,-.6],[6.45,.68]]){
   b.part(new T.TorusGeometry(.27,.045,5,16),P.lampViolet,[x-s*1.38,yy,zz],[PI/2,0,0]);
   b.ell([x-s*1.38,yy,zz],[.12,.12,.12],P.lampIce,7);
  }
 }
}));
 add("orbit","stargate",14,"091 · 星环天城星门：基座警示纹、锚固块、三束地缆、蛇腹管线、导向箭头与检修梯",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*10.05;
  for(let i=0;i<5;i++)b.box([x+s*1.66,.25,-1.35+i*.67],[.06,.36,.36],i%2?P.gold:P.black,[s*.68,0,0]);
  for(const z of [-2.2,2.2]){
   b.box([x+s*.35,.32,z],[1.25,.64,1.15],P.darkStone);
   b.box([x+s*.35,.68,z],[.82,.1,.78],P.steel);
   b.rod([x+s*.35,.72,z],[x+s*.35,1.0,z],.13,P.iron,7);
   b.ell([x+s*.35,1.04,z],[.16,.13,.16],P.lampCyan,8);
  }
  for(const [z,dz] of [[-1.7,-1.1],[-1.45,-.9],[-1.2,-.7]]){
   b.pipe([[x-s*1.2,.35,z],[x-s*1.65,.16,z+dz*.3],[x-s*1.95,.12,z+dz*.85]],.055,P.black,5,7);
  }
  for(const z of [-.4,-.2,0,.2,.4]){
   b.rod([x-s*1.03,1.35,z],[x-s*1.03,2.95,z],.035,P.lampCyan,5);
  }
  for(let i=0;i<3;i++){
   const y=1.55+i*.42;
   b.box([x-s*1.06,y,.75],[.07,.1,.48],P.gold,[-.45,0,0]);
   b.box([x-s*1.06,y+.2,.8],[.07,.1,.48],P.lampCyan,[-.45,0,0]);
  }
  b.rod([x-s*.82,5.6,0],[x-s*.82,8.08,0],.03,P.steel,5);
  for(let i=0;i<7;i++)b.rod([x-s*.82,5.8+i*.3,-.18],[x-s*.82,5.8+i*.3,.18],.025,P.steel,5);
 }
 b.box([0,.11,5.9],[12.8,.09,.8],P.iron);b.box([0,.165,5.9],[12.2,.03,.22],P.lampCyan);
 b.box([0,.11,-5.4],[12.8,.09,.8],P.iron);b.box([0,.165,-5.4],[12.2,.03,.22],P.lampViolet);
}));
 add("orbit","stargate",14,"092 · 星环天城星门：八颗悬浮八面体、四颗环轨卫星、三个全息数据盘、光点与侧廊路标",((b,P)=>{
 for(let i=0;i<8;i++){
  const a=PI*(i+.5)/8,r=9.45+(i%3)*.35,x=Math.cos(a)*r,y=.45+Math.sin(a)*r*.92+1.1;
  b.part(new T.OctahedronGeometry(.24+(i%2)*.1,0),i%2?P.lampCyan:P.steel,[x,y,(i%3-1)*1.4],[i*.4,a,i*.2]);
  b.part(new T.TorusGeometry(.42+(i%3)*.08,.025,5,16),i%2?P.gold:P.lampViolet,[x,y,(i%3-1)*1.4],[PI/2,a*.6,0]);
 }
 for(const [x,y,z] of [[-4.9,7.9,1.8],[4.8,8.1,1.65],[-3.1,5.7,-2.0],[3.15,6.05,-2.05]]){
  b.part(new T.TorusGeometry(.58,.08,6,22),P.gold,[x,y,z],[PI/2,0,0]);
  b.ell([x,y,z],[.28,.13,.28],P.lampCyan,10);b.ell([x,y,z],[.12,.06,.12],P.lampIce,7);
 }
 for(const [x,y,z] of [[-10.05,6.0,1.95],[10.05,5.75,1.95],[-10.05,4.2,-1.9],[10.05,4.4,-1.9]]){
  b.part(new T.TorusGeometry(.4,.05,6,20),P.steel,[x,y,z],[PI/2,0,0]);
  b.ell([x,y,z],[.25,.09,.25],P.lampViolet,9);
 }
 for(let i=0;i<8;i++){
  const a=i*2.3,r=6.2+(i%3)*1.7,y=3.3+((i*7)%5)*1.5;
  b.ell([Math.cos(a)*r,y,Math.sin(a)*r*.45],[.065,.11,.065],i%2?P.lampCyan:P.lampIce,6);
 }
 for(const s of [-1,1]){
  b.rod([s*8.05,0,3.0],[s*8.05,2.45,3.0],.055,P.steel,6);
  b.box([s*8.05,2.55,3.0],[1.35,.72,.12],P.darkStone);b.box([s*8.05,2.55,3.08],[1.16,.52,.05],P.black);
  b.box([s*8.05,2.55,3.12],[.9,.12,.03],P.lampCyan);b.box([s*8.05,2.55,3.12],[.1,.45,.03],P.lampCyan);
 }
}));
 add("pyramid","gate",14,"093 · 黄沙神庙门：双塔三级砂岩台基、临路石阶、转角压石、沟槽与金箔嵌条",((b,P)=>{
 for(const s of [-1,1]){
  const cx=s*10.6;
  b.box([cx,.15,0],[3.75,.3,3.85],P.sandDark);
  b.box([cx,.48,0],[3.15,.36,3.25],P.sand);
  b.box([cx,.84,0],[2.72,.36,2.58],P.lightStone);
  b.box([cx,.96,0],[2.46,.1,2.32],P.sand);
  for(let i=0;i<3;i++)b.box([s*(8.86+i*.28),.18+i*.22,0],[.4,.24,2.0-i*.24],i%2?P.lightStone:P.sand);
  for(const z of [-1.92,1.92])b.box([cx,.16,z],[3.2,.07,.1],P.gold);
  for(const dx of [-1.35,1.35])for(const dz of [-1.42,1.42]){
   b.box([cx+dx,.55,dz],[.42,.36,.42],P.sandDark);b.box([cx+dx,.8,dz],[.3,.16,.3],P.lightStone);
  }
 }
}));
 add("pyramid","gate",14,"094 · 黄沙神庙门：双梯形斜塔、四面收分石壁、五道石箍、金边棱线与塔顶压顶",((b,P)=>{
 const hw=y=>1.25-(y-1.04)/8.05*.39,hd=y=>1.2-(y-1.04)/8.05*.28;
 for(const s of [-1,1]){
  const cx=s*10.6,y0=1.04,y1=9.1;
  const bl=[cx-1.25,cx+1.25,hw(y1)];
  b.facet([[cx-1.25,y0,1.2],[cx+1.25,y0,1.2],[cx+.86,y1,.92],[cx-.86,y1,.92]],P.sand);
  b.facet([[cx+1.25,y0,-1.2],[cx-1.25,y0,-1.2],[cx-.86,y1,-.92],[cx+.86,y1,-.92]],P.sandDark);
  b.facet([[cx-1.25,y0,-1.2],[cx-1.25,y0,1.2],[cx-.86,y1,.92],[cx-.86,y1,-.92]],P.sandDark);
  b.facet([[cx+1.25,y0,1.2],[cx+1.25,y0,-1.2],[cx+.86,y1,-.92],[cx+.86,y1,.92]],P.sand);
  b.box([cx,y1+.02,0],[2.02,.24,2.1],P.sandDark);
  b.box([cx,y1+.2,0],[2.18,.16,2.26],P.lightStone);
  for(const y of [1.22,2.35,4.25,6.2,8.35]){
   b.box([cx,y,0],[hw(y)*2+.09,.23,hd(y)*2+.09],y===8.35?P.gold:P.sandDark);
  }
  for(const sx of [-1,1])for(const sz of [-1,1]){
   b.rod([cx+sx*1.22,y0+.15,sz*1.17],[cx+sx*.84,y1-.08,sz*.89],.07,P.gold,6,.045);
   b.ell([cx+sx*1.22,y0+.14,sz*1.17],[.15,.15,.15],P.gold,7);
  }
  for(const sz of [-1,1])for(let j=0;j<4;j++)b.box([cx,3.05+j*.62,sz*(hd(3.05+j*.62)+.035)],[hw(3.05+j*.62)*1.55,.08,.06],P.sandDark);
 }
}));
 add("pyramid","gate",14,"095 · 黄沙神庙门：跨路巨石梁、凹弧檐口、翼日浮雕、羽翼纹、十七道竖槽与雉堞",((b,P)=>{
 b.box([0,10.1,0],[23.35,.98,1.92],P.sand);
 for(const z of [-.98,.98]){
  b.box([0,10.1,z],[22.1,.52,.07],P.sandDark);
  for(let i=-8;i<=8;i++)b.box([i*1.22,10.1,z*1.04],[.05,.46,.06],P.gold);
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)b.box([s*(1.42+j*.52),10.28-j*.12,z*1.05],[.46,.16,.035],j===0?P.gold:P.sandDark,[0,0,-s*j*.1]);
   for(let j=0;j<3;j++)b.box([s*(1.42+j*.6),9.98-j*.1,z*1.05],[.5,.13,.035],P.sandDark,[0,0,s*j*.08]);
  }
 }
 b.box([0,10.71,0],[23.5,.22,2.06],P.sandDark);
 b.box([0,10.91,0],[24.2,.19,2.3],P.sand);
 b.box([0,11.09,0],[24.75,.18,2.48],P.lightStone);
 b.box([0,11.24,0],[24.9,.11,2.54],P.gold);
 for(const z of [-1.1,1.1]){
  b.part(new T.TorusGeometry(.57,.095,6,26),P.gold,[0,10.12,z]);
  b.ell([0,10.12,z*1.04],[.42,.42,.09],P.lamp,12);
  for(let i=0;i<6;i++){const a=i*TAU/6+.2;b.ell([Math.cos(a)*.65,10.12+Math.sin(a)*.65,z*1.08],[.09,.09,.04],P.lampLava,6)}
 }
 for(let i=0;i<11;i++){
  const x=-11+i*2.2;
  b.box([x,11.44,0],[1.0,.36,1.35],P.sand);
  b.box([x,11.68,0],[.74,.16,.92],P.sandDark);
  b.box([x,11.83,0],[.32,.16,.44],P.lightStone);
 }
 b.rod([0,11.24,0],[0,11.78,0],.25,P.gold,9,.16);
 b.part(new T.TorusGeometry(.36,.07,6,18),P.gold,[0,11.86,0]);
 b.ell([0,11.86,0],[.22,.25,.12],P.lamp,9);
}));
 add("pyramid","gate",14,"096 · 黄沙神庙门：路侧双尖碑、四面收分碑身、金顶尖锥、铭文金片、石座与狮身底座",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*8.72,z=2.75;
  b.box([x,.2,z],[1.15,.4,1.18],P.darkStone);
  b.box([x,.55,z],[.88,.3,.9],P.sandDark);
  b.box([x,.76,z],[.64,.14,.66],P.lightStone);
  const y0=.84,y1=5.75,bw=.39,tw=.23;
  b.facet([[x-bw,y0,z+bw],[x+bw,y0,z+bw],[x+tw,y1,z+tw],[x-tw,y1,z+tw]],P.sand);
  b.facet([[x+bw,y0,z-bw],[x-bw,y0,z-bw],[x-tw,y1,z-tw],[x+tw,y1,z-tw]],P.sandDark);
  b.facet([[x-bw,y0,z-bw],[x-bw,y0,z+bw],[x-tw,y1,z+tw],[x-tw,y1,z-tw]],P.sandDark);
  b.facet([[x+bw,y0,z+bw],[x+bw,y0,z-bw],[x+tw,y1,z-tw],[x+tw,y1,z+tw]],P.sand);
  b.facet([[x-tw,y1,z+tw],[x+tw,y1,z+tw],[x,y1+.86,z]],P.gold);
  b.facet([[x+tw,y1,z-tw],[x-tw,y1,z-tw],[x,y1+.86,z]],P.gold);
  b.facet([[x-tw,y1,z-tw],[x-tw,y1,z+tw],[x,y1+.86,z]],P.gold);
  b.facet([[x+tw,y1,z+tw],[x+tw,y1,z-tw],[x,y1+.86,z]],P.gold);
  b.rod([x,y1+.84,z],[x,y1+1.25,z],.035,P.gold,5,.02);
  b.ell([x,y1+1.29,z],[.09,.11,.09],P.lamp,7);
  for(let k=0;k<6;k++){
   const y=1.35+k*.68,w=.31-k*.018;
   for(const sz of [-1,1])b.box([x,y,z+sz*(w+.015)],[w*1.55,.16,.035],k%2?P.gold:P.sandDark);
  }
  for(const y of [2.4,4.25])b.box([x,y,z],[bw*2.02-(y-y0)*.22,.09,bw*2.02-(y-y0)*.22],P.gold);
  for(const sx of [-1,1])b.facet([[x+sx*.74,.9,z-.45],[x+sx*.74,.9,z+.45],[x+sx*.62,1.28,z+.3],[x+sx*.62,1.28,z-.3]],P.sandDark);
 }
}));
 add("pyramid","gate",14,"097 · 黄沙神庙门：双狮身人面像、卧姿身躯、前爪胡须、条纹头巾、额带、耳朵与卷尾",((b,P)=>{
 for(const s of [-1,1]){
  const ox=s*13.25,oz=1.9,sy=.74;
  b.box([ox,.32,oz],[2.5,.64,1.75],P.darkStone);b.box([ox,.69,oz],[2.78,.16,2.03],P.sandDark);
  b.ell([ox+s*.16,sy+.45,oz],[1.2,.47,.48],P.sand,12);
  b.ell([ox+s*.68,sy+.52,oz],[.49,.54,.56],P.sandDark,11);
  b.ell([ox-s*.42,sy+.54,oz],[.56,.54,.52],P.sand,11);
  for(const dz of [-.28,.28]){
   b.box([ox-s*1.25,sy+.2,oz+dz],[1.2,.2,.2],P.sand);
   b.box([ox-s*1.86,sy+.19,oz+dz],[.4,.2,.27],P.lightStone);
   for(const d of [-1,1])b.box([ox-s*2.02,sy+.17,oz+dz+d*.06],[.1,.11,.05],P.sandDark);
  }
  b.ell([ox+s*.72,sy+.2,oz-.36],[.42,.24,.23],P.sandDark,9);b.ell([ox+s*.72,sy+.2,oz+.36],[.42,.24,.23],P.sandDark,9);
  b.part(new T.TorusGeometry(.3,.075,6,14),P.gold,[ox-s*.85,sy+.92,oz],[0,0,0]);
  b.ell([ox-s*.86,sy+.93,oz],[.38,.4,.34],P.lightStone,11);
  b.box([ox-s*.78,sy+1.0,oz],[.73,.58,.77],P.gold,[0,0,s*.12]);
  for(const dz of [-.32,-.21,-.1,.1,.21,.32])b.box([ox-s*.83,sy+1.0,oz+dz],[.68,.5,.045],dz%0.1<.05?P.black:P.gold);
  b.ell([ox-s*1.0,sy+.98,oz],[.3,.32,.3],P.lightStone,11);
  b.box([ox-s*1.16,sy+.9,oz],[.15,.16,.17],P.sandDark);
  b.box([ox-s*1.1,sy+.79,oz],[.19,.12,.32],P.lightStone);
  for(const dz of [-.13,.13])b.ell([ox-s*1.24,sy+1.02,oz+dz],[.035,.04,.035],P.black,6);
  b.box([ox-s*.9,sy+.62,oz],[.23,.27,.09],P.gold);
  for(const dz of [-.19,.19])b.facet([[ox-s*.68,sy+1.25,oz+dz],[ox-s*.78,sy+1.45,oz+dz*.8],[ox-s*.53,sy+1.34,oz+dz],[ox-s*.54,sy+1.12,oz+dz]],P.sandDark);
  b.pipe([[ox+s*1.18,sy+.68,oz],[ox+s*1.48,sy+.72,oz+.12],[ox+s*1.5,sy+.52,oz+.34],[ox+s*1.25,sy+.36,oz+.38]],.08,P.sandDark,6,9);
 }
}));
 add("pyramid","gate",14,"098 · 黄沙神庙门：八根贴壁莲茎柱、柱础、柱腰箍、莲花柱头、六道凹槽与顶板",((b,P)=>{
 for(const s of [-1,1]){
  const cx=s*10.6;
  for(const z of [-1.06,1.06]){
   for(const dx of [-.55,.55]){
    const x=cx+dx;
    b.box([x,1.22,z],[.54,.26,.5],P.sandDark);
    b.rod([x,1.34,z],[x,8.1,z],.215,P.lightStone,12,.19);
    for(const y of [2.9,5.4])b.part(new T.TorusGeometry(.22,.045,5,16),P.sandDark,[x,y,z],[PI/2,0,0]);
    b.part(new T.TorusGeometry(.19,.05,5,16),P.gold,[x,3.65,z],[PI/2,0,0]);
    for(let i=0;i<6;i++){
     const a=i*TAU/6;b.rod([x+Math.cos(a)*.2,1.55,z+Math.sin(a)*.2],[x+Math.cos(a)*.18,7.92,z+Math.sin(a)*.18],.022,P.sandDark,4);
    }
    b.rod([x,8.04,z],[x,8.28,z],.26,P.sand,12,.38);
    for(let i=0;i<8;i++){
     const a=i*TAU/8;b.facet([[x+Math.cos(a)*.36,8.18,z+Math.sin(a)*.36],[x+Math.cos(a+.4)*.36,8.18,z+Math.sin(a+.4)*.36],[x+Math.cos(a+.2)*.57,8.6,z+Math.sin(a+.2)*.57]],i%2?P.gold:P.sand);
    }
    b.box([x,8.64,z],[.95,.16,.92],P.sandDark);
   }
  }
 }
}));
 add("pyramid","gate",14,"099 · 黄沙神庙门：后侧双火盆、五腿铜架、焰心、金箔祭旗、纸莎草权杖、两对长幡与垂灯",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*8.75,z=-2.55;
  for(let i=0;i<3;i++){const a=i*TAU/3+.4;b.rod([x+Math.cos(a)*.42,0,z+Math.sin(a)*.42],[x,1.2,z],.06,P.iron,6)}
  b.rod([x,1.15,z],[x,1.38,z],.34,P.bronze,12,.46);
  b.ell([x,1.42,z],[.4,.1,.4],P.lampLava,11);
  for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([x+Math.cos(a)*.2,1.5+((i%2)*.1),z+Math.sin(a)*.2],[.13,.2,.13],P.lamp,7)}
  b.rod([x+s*.95,0,-2.0],[x+s*.95,7.55,-2.0],.075,P.wood,7,.045);
  for(let k=0;k<3;k++)b.part(new T.TorusGeometry(.085,.025,5,12),P.gold,[x+s*.95,1.1+k*2.0,-2.0],[PI/2,0,0]);
  b.ell([x+s*.95,7.62,-2.0],[.2,.2,.2],P.gold,8);
  for(let k=0;k<5;k++){const a=k*TAU/5;b.facet([[x+s*.95,7.72,-2.0],[x+s*.95+Math.cos(a)*.28,8.22,-2.0+Math.sin(a)*.28],[x+s*.95+Math.cos(a+.5)*.2,8.3,-2.0+Math.sin(a+.5)*.2]],k%2?P.gold:P.green)}
  b.facet([[x+s*.95,7.3,-2.0],[x+s*.95+Math.sin(s*1.4)*1.1,7.06,-2.36],[x+s*.95+Math.sin(s*1.15)*.96,5.95,-2.5],[x+s*.95,6.14,-2.0]],P.deepRed);
  b.facet([[x+s*.95,6.95,-2.0],[x+s*.95+Math.sin(s*1.3)*.98,6.88,-2.38],[x+s*.95+Math.sin(s*1.15)*.9,5.95,-2.5],[x+s*.95,6.14,-2.0]],P.gold);
  b.rod([x+s*.95,6.2,-2.0],[x+s*.95,5.8,-2.0],.022,P.gold,5);b.ell([x+s*.95,5.66,-2.0],[.14,.2,.14],P.lamp,8);
 }
 b.rod([0,9.4,.35],[0,8.55,.35],.022,P.gold,5);
 for(const dx of [-.5,.5]){b.rod([dx,9.1,.3],[dx,8.1,.3],.028,P.iron,5);b.ell([dx,7.95,.3],[.2,.28,.2],P.lamp,8);b.rod([dx,7.68,.3],[dx,7.45,.3],.045,P.red,5)}
}));
 add("pyramid","gate",14,"100 · 黄沙神庙门：塔壁五层浮雕带、二十四个象形刻块、六道金铭牌、双翼宫墙、脊石与车轮纹",((b,P)=>{
 const finals=[];
 for(const s of [-1,1]){
  const cx=s*10.6;
  for(const z of [-1.04,1.04]){
   const zz=z===1.04?1.24:-1.24;
   for(const y of [2.9,3.8,4.75,7.05,7.85]){
    const h=1.25-(y-1.04)/8.05*.39,w=.2+(y%1)*1.7;
    b.box([cx,y,zz],[h*1.68,.17,.06],P.sandDark);
    for(let k=-2;k<=2;k++)b.box([cx+k*.42,y,zz+Math.sign(z)*.04],[.09,.115,.035],k%2?P.gold:P.sand);
   }
   for(const y of [2.35,4.25,6.2])b.box([cx,y,zz],[.42,.62,.07],P.gold);
  }
  for(const y of [2.4,3.65]){
   b.rod([cx,y,1.25],[cx-s*1.0,y,1.25],.04,P.gold,5);
   b.ell([cx-s*.54,y+.12,1.25],[.16,.16,.07],P.lamp,8);
  }
  for(let k=0;k<2;k++){
   const x0=s*(12.15+k*1.82),w=1.7-k*.06,h=2.35-k*.22,z0=0;
   b.box([x0,h*.5,z0],[w,h,.82],k%2?P.sandDark:P.sand);
   b.box([x0,h+.12,z0],[w+.14,.22,.96],P.lightStone);
   b.facet([[x0-w*.5,h+.22,-.43],[x0+w*.5,h+.22,-.43],[x0+w*.45,h+.58,-.34],[x0-w*.45,h+.58,-.34]],P.sand);
   b.facet([[x0-w*.5,h+.22,.43],[x0+w*.5,h+.22,.43],[x0+w*.45,h+.58,.34],[x0-w*.45,h+.58,.34]],P.sandDark);
   b.box([x0,h*.5,.45],[w*.78,.95,.06],P.sandDark);
   for(let j=0;j<3;j++)b.box([x0-w*.24+j*w*.24,h*.5,.5],[.13,.62,.04],j%2?P.gold:P.sand);
   b.box([x0,.25,.42],[w*.8,.24,.07],P.gold);
  }
  b.box([s*15.52,.55,0],[.55,.9,1.02],P.sandDark);
  b.rod([s*15.52,1.0,0],[s*15.52,1.85,0],.11,P.sand,7,.015);
  b.part(new T.TorusGeometry(.22,.055,5,16),P.gold,[s*15.52,2.05,0],[PI/2,0,0]);
  b.ell([s*15.52,2.05,0],[.11,.11,.11],P.lamp,7);
  b.part(new T.TorusGeometry(.35,.055,5,18),P.gold,[s*9.52,3.7,0],[0,PI/2,0]);
  b.ell([s*9.52,3.7,0],[.1,.1,.1],P.lampCyan,7);
 }
}));
 add("coast","lookout",14,"101 · 救生瞭望台：潮间带木栈道、防滑板、桩柱与双层绳栏",((b,P)=>{
 for(let i=0;i<10;i++)b.box([-1.8+i*.4,.12,-3.35],[.35,.08,.92],i%2?P.paleWood:P.wood);
 for(let i=0;i<5;i++)for(const z of [-2.82,-3.9]){
  b.rod([-1.8+i*.9,-.08,z],[-1.8+i*.9,.8,z],.065,P.darkWood,6,.055);
  b.ell([-1.8+i*.9,.84,z],[.085,.05,.085],P.straw,6);
 }
 for(const z of [-2.8,-3.92]){
  b.rod([-1.9,.78,z],[1.9,.78,z],.026,P.straw,5);
  for(let i=0;i<4;i++)b.rod([-1.55+i*1.02,.8,z],[-1.55+i*1.02,.14,z],.02,P.straw,4);
 }
}));
 add("coast","lookout",14,"102 · 救生瞭望台：救生员高脚椅、红白遮阳伞、救生圈与望远镜",((b,P)=>{
 const x=-3.35,z=1.55;
 b.box([x,.56,z],[.62,.08,.72],P.silk);b.box([x,.97,z-.28],[.62,.74,.08],P.paleWood,[-.2,0,0]);
 for(const dx of [-.28,.28])for(const dz of [-.3,.3])b.rod([x+dx,0,z+dz],[x+dx,.55,z+dz],.035,P.wood,5);
 for(const dx of [-.34,.34]){b.box([x+dx,.72,z],[.07,.07,.72],P.paleWood);b.rod([x+dx,.55,z+.2],[x+dx,.72,z+.2],.03,P.darkWood,4)}
 b.part(new T.TorusGeometry(.24,.075,6,16),P.orange,[x,.9,z-.36]);
 b.part(new T.TorusGeometry(.24,.032,5,16),P.silk,[x,.9,z-.39]);
 b.rod([x+.2,.9,z-.29],[x+.42,1.04,z+.1],.032,P.iron,6);b.rod([x+.42,1.04,z+.1],[x+.55,1.1,z+.36],.036,P.gold,6);
 b.rod([-3.95,0,2.45],[-3.95,2.65,2.45],.045,P.iron,6);
 b.part(new T.ConeGeometry(1.0,.38,12),P.silk,[-3.95,2.75,2.45]);
 for(let i=0;i<6;i++){const a=i*TAU/6;b.box([-3.95+Math.cos(a)*.66,2.65,2.45+Math.sin(a)*.66],[.22,.03,.3],P.red,[0,-a,0]);}
 b.rod([-3.95,2.55,2.45],[-3.95,2.35,2.45],.1,P.gold,7);
}));
 add("coast","lookout",14,"103 · 救生瞭望台：鲨鱼警告牌、潮汐钟、海鸟巢与单筒望远镜",((b,P)=>{
 const x=2.95,z=-1.25;
 b.rod([x,0,z],[x,2.35,z],.07,P.wood,6);b.rod([x-.42,2.22,z],[x+.42,2.22,z],.045,P.darkWood,5);
 b.box([x,2.06,z],[.95,.58,.08],P.darkWood,[0,.18,0]);b.box([x,2.06,z+.055],[.84,.46,.035],P.silk,[0,.18,0]);
 b.box([x,2.06,z+.085],[.07,.36,.025],P.red,[0,.18,0]);b.box([x,2.15,z+.085],[.34,.07,.025],P.red,[0,.18,0]);
 b.facet([[x-.12,1.82,z+.1],[x+.17,1.82,z+.1],[x+.03,1.64,z+.1]],P.red);
 b.box([x,1.54,z+.05],[.5,.08,.04],P.steel,[0,.18,0]);
 b.part(new T.TorusGeometry(.28,.055,6,18),P.gold,[x,2.72,z],[0,.18,0]);
 b.ell([x,2.72,z-.02],[.24,.24,.055],P.silk,12);
 b.box([x,2.72,z+.04],[.035,.2,.025],P.iron,[0,0,.12]);b.box([x,2.72,z+.04],[.035,.7,.025],P.iron,[0,0,.03]);
 b.rod([x+.36,2.5,z],[x+.36,2.9,z],.03,P.iron,5);b.part(new T.TorusGeometry(.17,.04,5,14),P.straw,[x+.36,2.91,z],[PI/2,0,0]);
 b.ell([x+.3,2.96,z],[.11,.08,.11],P.silk,7);b.ell([x+.44,2.95,z],[.1,.08,.1],P.paleWood,7);
 b.rod([x-.5,.85,z+.2],[x-.88,1.42,z+.4],.07,P.iron,8);b.rod([x-.5,.85,z+.2],[x-.88,1.36,z+.4],.08,P.gold,8);
 b.part(new T.TorusGeometry(.1,.025,5,14),P.gold,[x-.9,1.45,z+.41],[0,.4,0]);
}));
 add("coast","lookout",14,"104 · 救生瞭望台：橙色救生艇、船桨、拖绳与木滑轨",((b,P)=>{
 const x=-3.3,z=-2.45;
 b.ell([x,.38,z],[.62,.32,1.42],P.orange,12);
 b.ell([x,.55,z],[.45,.14,1.05],P.silk,10);
 b.box([x,.52,z],[1.16,.07,2.5],P.red);
 for(const dz of [-.7,0,.7])b.box([x,.56,z+dz],[1.08,.09,.22],P.paleWood);
 for(const s of [-1,1]){
  b.rod([x+s*.56,.55,z+1.0],[x+s*.64,.46,z-.9],.075,P.red,8);
  b.rod([x+s*.78,.52,z+1.35],[x+s*.92,.62,z-.4],.032,P.wood,6);
  b.ell([x+s*.96,.66,z+.15],[.17,.045,.4],P.paleWood,8);
 }
 b.rod([x+1.02,.36,z+1.2],[x+1.78,.15,z+2.0],.018,P.straw,5);
 b.rod([x-.5,.14,z+1.1],[x-.5,.14,z-1.1],.08,P.darkWood,7);
 b.rod([x+.5,.14,z+1.1],[x+.5,.14,z-1.1],.08,P.darkWood,7);
 b.part(new T.TorusGeometry(.2,.045,5,14),P.silk,[x-.72,.5,z+1.12],[0,PI/2,0]);
}));
 add("coast","lookout",14,"105 · 救生瞭望台：沙滩排球网、边柱、沙堡、水桶与铲子",((b,P)=>{
 const x=3.05,z=3.55;
 for(const dz of [-1.45,1.45]){b.rod([x,0,z+dz],[x,2.05,z+dz],.055,P.wood,7,.045);b.ell([x,2.12,z+dz],[.1,.1,.1],P.gold,6)}
 for(const y of [1.0,2.0])b.box([x,y,z],[.025,.04,2.9],P.silk);
 for(let i=0;i<10;i++)b.box([x,1.5,z-1.35+i*.3],[.018,1.0,.025],P.silk);
 for(let i=0;i<6;i++)b.box([x,1.1+i*.16,z],[.018,.025,2.8],P.silk);
 b.part(new T.TorusGeometry(.33,.07,6,16),P.orange,[x+.18,1.84,z-.4],[0,PI/2,0]);
 b.box([x+.18,1.84,z-.4],[.12,.5,.5],P.orange,[0,0,.1]);
 const sx=.35,sz=4.15;
 b.box([sx,.12,sz],[1.1,.24,.95],P.sand);
 for(let i=0;i<4;i++)b.box([sx-.42+i*.28,.32,sz-.3+i%2*.3],[.24,.36,.24],P.sandDark,[0,i*.3,0]);
 for(const dx of [-.38,.38]){b.rod([sx+dx,.36,sz],[sx+dx,.88,sz],.065,P.sandDark,6);b.ell([sx+dx,.94,sz],[.11,.11,.11],P.sand,6)}
 b.part(new T.CylinderGeometry(.15,.12,.26,12),P.lampCyan,[sx-.32,.18,sz+.66],[0,0,0]);
 b.rod([sx-.3,.36,sz+.66],[sx+.35,.52,sz+.66],.02,P.paleWood,5);b.box([sx+.38,.55,sz+.66],[.2,.05,.25],P.silk,[0,0,.1]);
}));
 add("coast","lookout",14,"106 · 救生瞭望台：晾晒渔网架、浮球、木桶、鱼竿与鱼篓",((b,P)=>{
 const x=3.15,z=.5;
 for(const dz of [-1.45,1.45]){b.rod([x,0,z+dz],[x,2.0,z+dz],.06,P.wood,6);b.rod([x-.35,1.8,z+dz],[x+.35,1.85,z+dz],.04,P.darkWood,5)}
 b.rod([x-.3,1.85,z-1.35],[x-.3,1.85,z+1.35],.03,P.darkWood,5);b.rod([x+.3,1.85,z-1.35],[x+.3,1.85,z+1.35],.03,P.darkWood,5);
 for(let i=0;i<9;i++)b.box([x,1.42,z-1.2+i*.3],[.02,.72,.02],P.iron,[.15,0,.12]);
 for(let i=0;i<5;i++)b.box([x,1.08+i*.15,z],[.02,.02,2.4],P.straw);
 for(const dz of [-1.05,-.35,.55,1.15])b.ell([x-.3,1.69,z+dz],[.1,.12,.1],dz<0?P.orange:P.lampCyan,8);
 b.rod([x+.62,.3,z-1.5],[x+.62,.92,z-1.5],.28,P.wood,12,.24);
 for(const y of [.4,.85])b.part(new T.TorusGeometry(.28,.035,5,16),P.iron,[x+.62,y,z-1.5],[PI/2,0,0]);
 b.rod([x+.65,.28,z+1.2],[x+1.35,2.2,z+1.5],.018,P.wood,5);
 b.rod([x+1.35,2.2,z+1.5],[x+1.48,1.15,z+1.56],.012,P.silk,4);
 b.part(new T.TorusGeometry(.28,.055,6,18),P.straw,[x+.62,.18,z+1.45],[0,.2,0]);
 for(let i=0;i<4;i++)b.ell([x+.62,.17,z+1.45+(i-1.5)*.08],[.19,.06,.24],P.sandDark,7);
}));
 add("coast","lookout",14,"107 · 救生瞭望台：礁石潮池、海星、海螺、寄居蟹与拍岸浪花",((b,P)=>{
 b.ell([-3.45,.012,-.25],[1.0,.025,.72],P.water,14);
 b.ell([-3.48,.035,-.28],[.72,.015,.48],P.ice,12);
 const rocks=[[-4.15,.3,-.2,.5],[-3.5,.28,-.82,.45],[-2.82,.26,-.15,.42],[-3.55,.22,.55,.4],[-3.0,.16,-.72,.28]];
 for(const [x,y,z,r] of rocks){b.ell([x,y,z],[r,r*.72,r*.85],P.darkStone,9);b.ell([x+.08,y+.14,z+.04],[r*.5,r*.32,r*.5],P.stone,8)}
 for(let i=0;i<5;i++){const a=i*TAU/5+.2;b.rod([-3.5,.08,-.25],[-3.5+Math.cos(a)*.28,.08,-.25+Math.sin(a)*.22],.035,P.orange,5,.012)}
 b.ell([-3.5,.09,-.25],[.1,.045,.1],P.red,7);
 b.part(new T.TorusGeometry(.11,.045,5,10),P.silk,[-3.82,.12,.28],[PI/2,.4,.2]);
 b.part(new T.TorusGeometry(.13,.03,5,10),P.orange,[-3.15,.11,.35],[PI/2,.2,.3]);
 for(const [x,z,s] of [[-4.3,.22,1],[-2.95,.6,.8],[-3.95,-.64,.85]])b.ell([x,.08,z],[.16*s,.08*s,.14*s],P.silk,7);
 for(const [x,z] of [[-3.95,-.7],[-2.85,.4],[-4.1,.65]]){for(let i=0;i<3;i++)b.ell([x+i*.1,.04,z+(i%2)*.06],[.15,.025,.08],P.silk,6)}
}));
 add("coast","lookout",14,"108 · 救生瞭望台：晚霞串灯、海边路标、贝壳风铃与观景长椅",((b,P)=>{
 for(const [x,z] of [[-2.85,2.6],[2.85,2.6],[2.85,-2.6]]){
  b.rod([x,0,z],[x,3.05,z],.055,P.darkWood,6,.04);
  b.ell([x,3.1,z],[.11,.11,.11],P.lamp,7);
 }
 const cable=[[-2.85,3.0,2.6],[-1.25,2.55,1.4],[0,2.4,.4],[1.4,2.6,-1.1],[2.85,3.0,-2.6]];
 b.pipe(cable,.022,P.iron,5,22);
 for(let i=0;i<9;i++){
  const u=i/9,p=[-2.85+5.7*u,3.0-1.3*Math.sin(u*PI*1.2),2.6-5.2*u];
  b.rod([p[0],p[1],p[2]],[p[0],p[1]-.16,p[2]],.012,P.iron,4);
  b.ell([p[0],p[1]-.24,p[2]],[.085,.12,.085],i%3===0?P.lampCyan:i%3===1?P.lampPink:P.lamp,7);
 }
 b.rod([2.95,0,1.0],[2.95,2.2,1.0],.06,P.wood,6);
 for(const [y,a,ww] of [[2.15,1.2,.28],[1.85,1.0,.23]]){b.box([2.92,y,1.0],[.07,a,ww],P.paleWood,[0,.4,0]);b.box([2.87,y,1.0],[.025,a*.78,ww*.6],P.green,[0,.4,0])}
 b.part(new T.TorusGeometry(.14,.035,5,12),P.straw,[2.9,1.93,1.42],[PI/2,0,0]);
 for(const dz of [-.12,0,.12]){b.rod([2.9,1.93,1.42],[2.9,1.62+Math.abs(dz),1.42+dz],.015,P.silk,4);b.ell([2.9,1.58+Math.abs(dz),1.42+dz],[.07,.09,.06],P.silk,7)}
 const bx=-2.6,bz=2.9;
 b.box([bx,.55,bz],[1.5,.09,.42],P.paleWood);b.box([bx,.91,bz-.17],[1.5,.42,.08],P.wood,[-.18,0,0]);
 for(const dx of [-.58,.58]){b.rod([bx+dx,0,bz+.12],[bx+dx,.53,bz+.12],.035,P.iron,5);b.rod([bx+dx,0,bz-.12],[bx+dx,.53,bz-.12],.035,P.iron,5);b.box([bx+dx,.73,bz],[.05,.05,.4],P.darkWood)}
 b.box([bx,.86,bz+.16],[1.45,.16,.045],P.red,[0,0,0]);
}));
 add("bay","beacon",14,"109 · 蓝湾灯塔：环塔礁石群、潮池、海星与拍岸浪花",((b,P)=>{
 const rocks=[[-3.25,.05,1.25,.82],[-2.75,.0,2.45,.58],[3.2,.0,1.5,.72],[2.9,.02,-2.1,.65],[-3.2,-.05,-1.4,.72],[-1.6,-.12,-3.15,.55],[1.55,-.12,3.05,.5],[3.65,-.15,-.5,.42]];
 for(const [x,y,z,r] of rocks){b.ell([x,y,z],[r,r*.6,r*.8],P.darkStone,10);b.ell([x+.15*r,y+.28*r,z],[r*.55,r*.35,r*.55],P.stone,9);b.ell([x-.1,y+.22*r,z+.26*r],[r*.4,r*.22,r*.36],P.moss,7)}
 b.ell([-2.25,.01,-1.75],[1.1,.035,.78],P.water,14);b.ell([-2.3,.028,-1.78],[.85,.02,.56],P.ice,12);
 for(let i=0;i<5;i++){const a=i*TAU/5+.4;b.rod([-2.3,.07,-1.75],[-2.3+Math.cos(a)*.27,.07,-1.75+Math.sin(a)*.23],.032,P.orange,5,.012)}
 b.ell([-2.3,.075,-1.75],[.09,.04,.09],P.red,7);
 for(const [x,z,r] of [[3.35,.55,.48],[-2.55,2.62,.44],[1.55,-2.92,.38],[3.75,-.75,.32]]){
  b.part(new T.TorusGeometry(r,.05,5,14),P.silk,[x,.045,z],[PI/2,0,0]);
  for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([x+Math.cos(a)*r,.05,z+Math.sin(a)*r],[.14,.025,.09],P.silk,6)}
 }
}));
 add("bay","beacon",14,"110 · 蓝湾灯塔：木栈桥、防滑桥板、桩柱、系船柱、缆绳与救生圈",((b,P)=>{
 for(let i=0;i<13;i++)b.box([0,.11,2.9+i*.25],[1.25,.08,.22],i%2?P.paleWood:P.wood);
 for(const x of [-.54,.54]){
  b.box([x,.16,4.4],[.1,.12,3.4],P.darkWood);
  for(const z of [3.1,4.1,5.1,6.0]){b.rod([x,.16,z],[x,-.28,z],.075,P.wood,7,.06);b.part(new T.TorusGeometry(.085,.02,5,12),P.iron,[x,.06,z],[PI/2,0,0]);b.ell([x,-.31,z],[.09,.05,.09],P.darkStone,6)}
 }
 for(const x of [-.56,.56])for(const y of [.42,.76]){
  b.rod([x,y,3.0],[x,y,5.95],.024,P.straw,5);
  for(const z of [3.15,4.4,5.8])b.rod([x,y,z],[x,.15,z],.018,P.straw,4);
 }
 for(const z of [3.05,4.45,5.85]){b.rod([.67,0,z],[.67,.7,z],.11,P.iron,8,.085);b.box([.67,.71,z],[.36,.09,.36],P.iron);b.part(new T.TorusGeometry(.14,.035,5,12),P.steel,[.67,.78,z],[PI/2,0,0])}
 b.pipe([[.67,.62,3.08],[.5,.42,3.8],[.2,.32,4.3],[.67,.6,4.45]],.028,P.straw,5,14);
 b.rod([.66,.65,4.45],[.58,.45,5.1],.022,P.straw,5);
 b.part(new T.TorusGeometry(.3,.085,6,16),P.orange,[.64,1.12,5.0],[0,-.2,0]);
 b.part(new T.TorusGeometry(.3,.033,5,16),P.silk,[.67,1.12,5.0],[0,-.2,0]);
 b.rod([.62,.7,5.0],[.64,1.38,5.0],.035,P.iron,5);
 b.box([-.3,.2,5.7],[.55,.35,.42],P.darkWood);b.box([-.3,.39,5.7],[.59,.05,.46],P.wood);
}));
 add("bay","beacon",14,"111 · 蓝湾灯塔：灯室检修吊臂、滑轮、吊篮、钢索与清洁工具",((b,P)=>{
 const px=1.35,py=8.85,pz=-.35;
 b.rod([1.05,7.5,-.35],[2.15,8.85,-.35],.06,P.steel,7);
 b.rod([1.05,8.1,-.35],[1.95,8.85,-.35],.045,P.iron,6);
 b.rod([2.12,8.85,-.35],[2.55,8.85,-.35],.05,P.steel,6);
 b.part(new T.TorusGeometry(.14,.045,5,14),P.iron,[2.45,8.74,-.35]);
 b.rod([2.45,8.6,-.35],[2.45,6.85,-.35],.022,P.straw,5);
 b.box([2.45,6.78,-.35],[.7,.09,.58],P.paleWood);b.box([2.45,6.63,-.35],[.62,.08,.5],P.darkWood);
 for(const sx of [-1,1])for(const sz of [-1,1]){b.rod([2.45+sx*.28,6.66,-.35+sz*.22],[2.45+sx*.36,6.95,-.35+sz*.27],.022,P.steel,5);b.rod([2.45+sx*.36,6.95,-.35+sz*.27],[2.45+sx*.36,7.34,-.35+sz*.27],.022,P.steel,5)}
 b.box([2.45,7.34,-.35],[.8,.035,.035],P.steel);
 for(let i=0;i<4;i++)b.rod([2.1+i*.2,6.96,-.35],[2.1+i*.2,7.34,-.35],.02,P.iron,4);
 b.rod([2.0,8.86,-.35],[2.0,8.6,-.35],.03,P.iron,5);b.box([2.0,8.58,-.35],[.25,.1,.22],P.steel);
 b.rod([2.15,7.0,.15],[2.55,7.0,.15],.03,P.steel,5);b.rod([2.55,7.0,.15],[2.55,6.6,.15],.03,P.iron,5);
 b.part(new T.TorusGeometry(.12,.035,5,12),P.gold,[2.55,6.55,.15],[0,PI/2,0]);
}));
 add("bay","beacon",14,"112 · 蓝湾灯塔：透镜旋转齿轮组、发条轴、铜管与检修手轮",((b,P)=>{
 for(const [y,r,z] of [[8.38,.31,.12],[8.28,.43,.3],[8.46,.22,-.26]]){
  b.part(new T.TorusGeometry(r,.035,5,20),P.bronze,[z*1.2,y,z*.35],[PI/2,0,0]);
  for(let i=0;i<12;i++){const a=i*TAU/12;b.rod([z*1.2+Math.cos(a)*r,y,z*.35+Math.sin(a)*r],[z*1.2+Math.cos(a)*(r+.12),y,z*.35+Math.sin(a)*(r+.12)],.03,P.gold,4)}
 }
 b.rod([0,7.82,0],[0,8.82,0],.075,P.bronze,8);
 for(const y of [8.06,8.3,8.55])b.part(new T.TorusGeometry(.1,.025,5,12),P.gold,[0,y,0],[PI/2,0,0]);
 b.pipe([[.1,8.2,.1],[.5,8.05,.45],[.62,7.85,.5],[.62,7.6,.45]],.035,P.bronze,6,12);
 b.rod([.62,7.6,.45],[.62,7.42,.45],.045,P.steel,6);
 b.part(new T.TorusGeometry(.17,.04,5,16),P.iron,[.62,7.38,.45],[PI/2,0,0]);
 for(let i=0;i<4;i++){const a=i*PI/2;b.rod([.62,7.38,.45],[.62+Math.cos(a)*.2,7.38,.45+Math.sin(a)*.2],.025,P.steel,5);b.ell([.62+Math.cos(a)*.2,7.38,.45+Math.sin(a)*.2],[.045,.045,.045],P.gold,6)}
 b.rod([-.42,8.12,.35],[-.7,8.12,.55],.035,P.bronze,6);b.ell([-.74,8.12,.58],[.09,.09,.07],P.lamp,7);
}));
 add("bay","beacon",14,"113 · 蓝湾灯塔：塔顶气象风标、风速杯、双色信号旗与延伸避雷索",((b,P)=>{
 const x=.42,z=.22;
 b.rod([x,10.15,z],[x,11.22,z],.045,P.steel,7,.022);
 b.rod([x,10.86,z],[x+.85,10.86,z],.035,P.steel,6);
 for(let i=0;i<3;i++){const a=i*TAU/3;b.rod([x+.85,10.86,z],[x+.85+Math.cos(a)*.28,10.86,z+Math.sin(a)*.28],.02,P.steel,4);b.ell([x+.85+Math.cos(a)*.28,10.86,z+Math.sin(a)*.28],[.11,.09,.11],P.gold,7)}
 b.rod([x,10.55,z],[x+.62,10.55,z],.028,P.steel,5);b.facet([[x+.62,10.55,z],[x+.98,10.58,z+.32],[x+.55,10.6,z-.05]],P.orange);
 b.facet([[x,11.05,z],[x+.55,11.0,z+.28],[x+.36,10.66,z]],P.lampCyan);
 b.rod([x,11.18,z],[x+.95,11.5,z],.025,P.iron,5);
 for(const [sx,sz] of [[1,1],[1,-1],[-1,1]]){
  b.rod([sx*.82,9.25,sz*.82],[sx*1.65,.62,sz*1.65],.017,P.steel,4);
  b.rod([sx*1.62,.65,sz*1.62],[sx*1.62,0,sz*1.62],.022,P.iron,4);
  b.box([sx*1.62,0,sz*1.62],[.24,.1,.24],P.iron);
 }
}));
 add("bay","beacon",14,"114 · 蓝湾灯塔：码头灯柱、潮汐标尺、救生筏架、消防箱与长椅",((b,P)=>{
 const px=-2.85,pz=2.75;
 b.rod([px,0,pz],[px,3.15,pz],.07,P.iron,8,.055);
 b.rod([px,3.02,pz],[px+.55,3.12,pz],.04,P.iron,5);
 b.box([px+.55,3.06,pz],[.38,.16,.3],P.iron);b.box([px+.55,2.98,pz],[.3,.06,.24],P.lamp);
 for(let i=0;i<4;i++)b.rod([px+.55+i*.08,2.9,pz],[px+.55+i*.08,2.74,pz],.012,P.iron,4);
 b.box([px+.7,1.48,pz+.55],[.68,1.28,.08],P.paleWood,[0,.25,0]);
 for(let i=0;i<7;i++)b.box([px+.7,1.92-i*.14,pz+.58+i*.025],[.58,.04,.02],i<4?P.lampCyan:P.darkStone,[0,.25,0]);
 b.box([-1.92,.66,2.7],[1.55,.58,.78],P.silk);b.box([-1.92,1.0,2.7],[1.48,.08,.7],P.orange);
 for(let i=0;i<4;i++)b.box([-2.54+i*.4,.98,2.7],[.05,.13,.72],P.iron);
 b.box([-1.92,.36,2.7],[.42,.5,.86],P.iron);
 b.box([1.05,.62,3.0],[.58,.85,.44],P.red);b.box([1.05,1.08,3.0],[.64,.1,.5],P.iron);
 b.box([1.05,.7,3.25],[.38,.4,.05],P.silk);b.box([1.05,.7,3.29],[.12,.3,.03],P.red);b.box([1.05,.7,3.29],[.3,.12,.03],P.red);
 b.box([-2.6,.62,3.55],[1.65,.09,.4],P.paleWood);b.box([-2.6,1.0,3.38],[1.65,.4,.08],P.wood,[-.18,0,0]);
 for(const dx of [-.62,.62]){b.rod([-2.6+dx,0,3.48],[-2.6+dx,.58,3.48],.04,P.iron,5);b.box([-2.6+dx,.66,3.4],[.06,.06,.45],P.darkWood)}
}));
 add("bay","beacon",14,"115 · 蓝湾灯塔：礁岸帆船、桅杆索具、浮标、航标灯与小锚",((b,P)=>{
 const x=-3.85,z=-.75;
 b.ell([x,-.16,z],[.55,.3,1.35],P.darkWood,10);b.ell([x,.02,z],[.44,.12,1.14],P.paleWood,10);
 b.box([x,.08,z],[.18,.08,2.3],P.wood);
 b.rod([x,.1,z],[x,3.3,z+.05],.045,P.wood,7,.03);
 b.facet([[x,3.18,z+.05],[x,1.15,z+1.05],[x,.78,z+.16]],P.silk);
 b.facet([[x,3.06,z+.05],[x,1.45,z-1.14],[x,1.08,z-.2]],P.silk);
 b.facet([[x,2.86,z+.05],[x,1.8,z+.8],[x,1.42,z+.22]],P.red);
 for(let i=0;i<2;i++){b.rod([x,3.25,z+.05],[x+(i?-.46:.46),.16,z+(i?-.8:.7)],.012,P.silk,4);b.rod([x,3.2,z+.05],[x,1.1,z+(i?-.5:.45)],.01,P.silk,4)}
 b.box([x,.35,z-.25],[.48,.36,.52],P.paleWood);b.box([x,.54,z-.25],[.54,.06,.58],P.red);
 b.rod([x-.28,.32,z-.52],[x-.55,.95,z-.92],.025,P.iron,5);b.box([x-.58,1.0,z-.95],[.22,.28,.08],P.lamp);
 const bx=3.55,bz=2.95;
 b.rod([bx,-.25,bz],[bx,.1,bz],.28,P.red,12,.22);b.rod([bx,.1,bz],[bx,.85,bz],.24,P.orange,12,.14);
 b.rod([bx,.85,bz],[bx,1.35,bz],.025,P.steel,5);b.box([bx,1.36,bz],[.26,.24,.26],P.iron);b.ell([bx,1.5,bz],[.11,.11,.11],P.lampCyan,7);
 b.part(new T.TorusGeometry(.18,.035,5,14),P.iron,[bx,.72,bz],[PI/2,0,0]);
 const ax=.15,az=3.1;
 b.rod([ax,.1,az],[ax,.42,az],.035,P.iron,6);b.rod([ax-.28,.42,az],[ax+.28,.42,az],.035,P.iron,6);b.rod([ax,.42,az],[ax,.24,az],.025,P.iron,5);
 for(let i=0;i<4;i++)b.part(new T.TorusGeometry(.1,.028,5,10),P.iron,[ax+i*.09,.16,az+((i%2)-.5)*.12],[.6,i*.4,0]);
 b.part(new T.TorusGeometry(.16,.04,5,14),P.gold,[ax,3.55,z],[0,0,0]);
}));
 add("bay","beacon",14,"116 · 蓝湾灯塔：守塔人工具棚、油桶、缆绳盘、渔网架与长椅",((b,P)=>{
 const x=3.3,z=-2.35;
 b.box([x,.36,z],[1.75,.72,1.55],P.paleWood);
 b.box([x,.78,z],[1.86,.14,1.65],P.wood);
 for(const s of [-1,1])b.box([x+s*.92,1.06,z],[.12,1.6,.1],P.darkWood,[0,0,s*.18]);
 for(const s of [-1,1])b.box([x,1.06,z+s*.8],[1.85,.12,.1],P.paleWood);
 b.box([x,1.4,z-.05],[1.88,.13,1.92],P.barnRed,[.16,0,0]);
 b.box([x-.4,1.0,z+.79],[.52,.74,.05],P.iron);b.box([x+.34,1.04,z+.79],[.5,.58,.05],P.glass);
 b.rod([x-.4,1.02,z+.83],[x-.68,1.02,z+.83],.025,P.steel,5);
 b.rod([x-.46,1.42,z+.86],[x-.46,1.62,z+.86],.02,P.iron,4);b.ell([x-.46,1.66,z+.86],[.08,.12,.08],P.lamp,7);
 for(const [dx,dz] of [[1.15,.85],[-1.05,1.25],[1.32,1.3]]){
  b.rod([x+dx,.9,z+dz],[x+dx,.9+.7,z+dz],.05,P.wood,7);b.box([x+dx,.64,z+dz],[.5,.58,.05],P.silk,[0,0,.2]);b.box([x+dx,.94,z+dz],[.34,.2,.06],P.red,[0,0,.2]);
 }
 b.rod([x+1.38,.18,z+.95],[x+1.38,.88,z+.95],.26,P.steel,12,.23);
 for(const y of [.35,.8])b.part(new T.TorusGeometry(.26,.032,5,16),P.iron,[x+1.38,y,z+.95],[PI/2,0,0]);
 b.rod([x+.9,.18,z-1.0],[x+.9,.68,z-1.0],.25,P.wood,12,.22);
 for(let i=0;i<4;i++)b.part(new T.TorusGeometry(.24,.032,5,16),P.straw,[x+.9,.25+i*.1,z-1.0],[PI/2,0,0]);
 b.rod([x-.55,.1,z+2.55],[x-.55,.2,z+2.55],.04,P.wood,6);b.box([x-.55,.22,z+2.55],[.15,.06,.36],P.iron);
 b.box([x-.75,.5,z+2.5],[1.35,.09,.4],P.paleWood);b.box([x-.75,.86,z+2.33],[1.35,.4,.08],P.wood,[-.15,0,0]);
}));
 add("desert","arch",14,"117 · 赤焰石拱：入口木栅、砂岩界碑、景区地图牌、火把与拴马桩",((b,P)=>{
 for(const sx of [-1,1]){
  const x=sx*3.55,z=2.45;
  for(const dz of [-1.55,-.75,.05,.85,1.65])b.rod([x,-.05,z+dz],[x,1.26,z+dz],.085,P.darkWood,6,.07);
  for(const y of [.45,.97])b.box([x,y,z],[.11,.12,3.25],P.wood);
  b.rod([x,0,z-1.3],[x,1.12,z-.65],.055,P.darkWood,5);
  b.box([x,.25,z+1.9],[.38,.6,.4],P.sandDark);b.rod([x,.5,z+1.9],[x,1.55,z+1.9],.04,P.darkWood,5);
  b.part(new T.TorusGeometry(.11,.03,5,12),P.iron,[x,1.52,z+1.9],[0,PI/2,0]);
 }
 b.rod([-3.5,0,3.35],[-3.5,1.52,3.35],.07,P.darkWood,6);
 b.box([-3.5,1.35,3.35],[1.3,.78,.1],P.wood);b.box([-3.5,1.35,3.41],[1.16,.64,.04],P.sand);
 for(let i=0;i<3;i++)b.box([-3.85+i*.35,1.35,3.44],[.18,.18,.03],P.sandDark,[0,0,.5]);
 b.box([-3.5,1.8,3.35],[1.42,.12,.16],P.gold);
 b.rod([-3.1,1.9,3.5],[-2.8,2.2,3.55],.035,P.wood,5);b.ell([-2.8,2.22,3.55],[.11,.15,.11],P.lampLava,7);
 for(const [x,z] of [[-3.9,2.35],[3.9,-1.7]]){
  b.rod([x,0,z],[x,1.55,z],.06,P.darkWood,6);b.rod([x,1.5,z],[x,1.65,z],.13,P.bronze,8,.17);
  for(let i=0;i<4;i++)b.ell([x+Math.sin(i*1.6)*.09,1.7+(i%2)*.12,z+Math.cos(i*1.5)*.09],[.11,.19,.11],P.lampLava,6);
 }
}));
 add("desert","arch",14,"118 · 赤焰石拱：拱顶铜兽首排水口、落水管、接水槽与陶罐",((b,P)=>{
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*1.86,y=6.25,z=sz*1.16;
  b.box([x,y,z+sz*.2],[.5,.38,.5],P.bronze);b.ell([x,y-.1,z+sz*.48],[.24,.22,.24],P.bronze,9);
  b.ell([x,y-.17,z+sz*.64],[.13,.13,.05],P.black,7);
  b.pipe([[x,y-.12,z+sz*.6],[x+sx*.16,y-.55,z+sz*.95],[x+sx*.25,y-1.35,z+sz*1.02],[x+sx*.28,y-5.45,z+sz*1.02]],.075,P.bronze,6,18);
  b.part(new T.TorusGeometry(.11,.03,5,12),P.iron,[x+sx*.28,y-2.0,z+sz*1.02],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.11,.03,5,12),P.iron,[x+sx*.28,y-4.35,z+sz*1.02],[PI/2,0,0]);
  b.box([x+sx*.28,y-5.43,z+sz*1.25],[.62,.28,.42],P.sandDark);
 }
 for(const [x,z] of [[-2.45,2.0],[2.5,-2.05],[3.1,1.55]]){
  b.ell([x,.16,z],[.27,.4,.27],P.sandDark,9);b.rod([x,.5,z],[x,.7,z],.16,P.sandDark,9,.23);b.ell([x,.77,z],[.22,.1,.22],P.sand,8);
 }
}));
 add("desert","arch",14,"119 · 赤焰石拱：柱身太阳盘浮雕、象形刻块、铜箍与背阴面雕带",((b,P)=>{
 for(const sx of [-1,1]){
  const x=sx*1.98;
  for(const y of [2.35,3.7,5.15]){
   const z=-1.15,w=.92-(y-2.35)*.07;
   b.box([x,y,z],[w,.52,.09],P.sandDark);b.box([x,y,z-.06],[w*.8,.36,.045],P.sand);
   b.part(new T.TorusGeometry(Math.min(.17,w*.2),.045,5,16),P.gold,[x,y,z-.085]);
   for(const dx of [-.26,.26])b.box([x+dx,y,z-.085],[.07,w*.3,.04],P.sandDark);
  }
  for(const y of [2.75,4.2,5.6]){
   const w=1.52-(y-2.75)*.11;
   b.box([x,y,-1.19],[w*.9,.055,.035],P.gold);
   for(let i=-2;i<=2;i++)b.box([x+i*w*.17,y-.24,-1.2],[.06,.18,.03],i%2?P.gold:P.sand);
  }
  b.box([x,2.96,-1.25],[.28,.32,.06],P.lampLava);
  b.box([x,4.55,-1.25],[.22,.24,.06],P.lampLava);
 }
 b.part(new T.TorusGeometry(.62,.075,6,22),P.gold,[0,8.02,1.02]);
 b.ell([0,8.02,1.04],[.48,.48,.06],P.bronze,14);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([0,8.02,1.1],[Math.cos(a)*.62,8.02+Math.sin(a)*.62,1.1],.035,P.gold,5);b.ell([Math.cos(a)*.67,8.02+Math.sin(a)*.67,1.1],[.075,.075,.04],P.lampLava,6)}
}));
 add("desert","arch",14,"120 · 赤焰石拱：沙漠商队木车、骆驼鞍、水囊、货包、木桶与拴绳",((b,P)=>{
 const x=-3.55,z=-1.5;
 b.box([x,.82,z],[1.35,.16,1.95],P.wood);b.box([x,1.02,z],[1.22,.12,1.72],P.paleWood);
 for(const s of [-1,1]){
  b.part(new T.TorusGeometry(.58,.09,6,18),P.darkWood,[x+s*.78,.58,z-.6],[0,PI/2,0]);
  b.part(new T.TorusGeometry(.58,.035,5,18),P.gold,[x+s*.85,.58,z-.6],[0,PI/2,0]);
  for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([x+s*.8,.58,z-.6],[x+s*.8+Math.sin(a)*.54,.58+Math.cos(a)*.54,z-.6],.032,P.darkWood,4)}
  b.box([x+s*.45,1.17,z-.75],[.28,.7,.32],P.sandDark);b.ell([x+s*.45,1.58,z-.75],[.25,.19,.24],P.darkWood,8);
 }
 b.rod([x-.5,.9,z+1.1],[x-.72,1.45,z+2.35],.055,P.wood,6);b.rod([x+.5,.9,z+1.1],[x+.72,1.45,z+2.35],.055,P.wood,6);
 b.ell([x-.6,1.12,z+.45],[.32,.28,.38],P.sandDark,9);b.ell([x+.55,1.13,z+.25],[.36,.3,.42],P.paleWood,9);
 b.part(new T.TorusGeometry(.38,.09,6,16),P.sandDark,[x,1.68,z-.5],[0,0,.4]);
 b.rod([x,.88,z-1.28],[x,.88,z-1.55],.18,P.wood,9);b.part(new T.TorusGeometry(.19,.04,5,14),P.iron,[x,.88,z-1.4],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.28,.04,5,16),P.straw,[x+.85,1.25,z+.55],[PI/2,0,0]);
 b.rod([x+.55,1.14,z+1.0],[x+1.45,.24,z+2.15],.018,P.straw,5);
}));
 add("desert","arch",14,"121 · 赤焰石拱：绿洲石井、辘轳、木桶、椰枣树、水槽与陶罐",((b,P)=>{
 const x=3.7,z=1.75;
 for(let i=0;i<12;i++){const a=i*TAU/12;b.box([x+Math.cos(a)*.65,.28,z+Math.sin(a)*.65],[.32,.56,.36],i%2?P.sandDark:P.stone,[0,-a,0])}
 b.part(new T.TorusGeometry(.65,.11,5,20),P.lightStone,[x,.58,z],[PI/2,0,0]);
 b.ell([x,.25,z],[.52,.06,.52],P.water,12);
 for(const s of [-1,1]){b.rod([x+s*.62,0,z],[x+s*.62,1.72,z],.06,P.wood,6);b.rod([x+s*.62,1.6,z],[x+s*.62,1.95,z],.11,P.darkWood,8,.08)}
 b.rod([x-.7,1.82,z],[x+.7,1.82,z],.075,P.wood,8);b.part(new T.TorusGeometry(.16,.055,5,14),P.iron,[x,1.82,z]);
 b.rod([x,1.82,z],[x,1.14,z],.022,P.straw,5);b.part(new T.TorusGeometry(.09,.025,5,12),P.iron,[x,1.1,z]);
 b.part(new T.CylinderGeometry(.19,.16,.26,12),P.wood,[x,1.08,z]);b.part(new T.TorusGeometry(.2,.025,5,12),P.iron,[x,1.19,z],[PI/2,0,0]);
 b.rod([x-.28,1.85,z-.28],[x+.28,1.85,z-.28],.035,P.darkWood,5);
 const tx=x+1.45,tz=z-.25;
 const trunk=[[tx,0,tz],[tx+.15,1.3,tz+.05],[tx+.02,2.65,tz-.08],[tx+.14,3.9,tz]];
 b.pipe(trunk,.17,P.darkWood,8,12);
 for(let i=0;i<7;i++){const a=i*TAU/7+.2;b.facet([[tx+.14,3.82,tz],[tx+.14+Math.cos(a)*1.12,3.32,tz+Math.sin(a)*1.12],[tx+.14+Math.cos(a+.28)*1.38,2.92,tz+Math.sin(a+.28)*1.38]],i%2?P.green:P.leaf)}
 for(let i=0;i<5;i++)b.ell([tx+.14+Math.cos(i*1.8)*.26,3.55+((i%2)*.12),tz+Math.sin(i*1.8)*.26],[.13,.15,.13],P.orange,7);
 b.box([x-.55,.36,z+1.45],[1.55,.34,.55],P.sandDark);b.box([x-.55,.55,z+1.45],[1.42,.06,.38],P.water);
 for(const [dx,dz] of [[-.8,.1],[.85,.45],[.25,-.85]]){b.ell([x+dx,.2,z+dz],[.2,.28,.2],P.orange,9);b.rod([x+dx,.44,z+dz],[x+dx,.54,z+dz],.12,P.orange,8,.17);b.ell([x+dx,.56,z+dz],[.15,.05,.15],P.sandDark,7)}
}));
 add("desert","arch",14,"122 · 赤焰石拱：沙丘、风蚀蘑菇石、干裂河床、碎石列与风滚草",((b,P)=>{
 for(const [x,z,r,h] of [[-4.2,-2.6,1.5,.48],[-3.2,-3.4,1.1,.35],[4.2,-2.8,1.35,.42],[3.9,2.9,1.05,.33],[0,4.3,1.8,.3]]){
  b.ell([x,h*.35,z],[r,h,r*.75],P.sand,12);b.ell([x+.4*r,h*.5,z-.2*r],[r*.6,h*.55,r*.48],P.lightStone,10);
 }
 for(const [x,z,h] of [[-4.4,1.9,2.25],[4.35,-.25,1.9]]){
  b.rod([x,0,z],[x,h*.52,z],.32,P.sandDark,8,.25);
  b.ell([x,h*.68,z],[.62,.28,.55],P.sand,12);b.ell([x-.1,h*.8,z],[.45,.15,.42],P.lightStone,10);
 }
 b.box([0,.025,3.55],[7.6,.04,.85],P.sandDark);b.box([0,.04,3.55],[6.8,.03,.55],P.sand);
 for(let i=0;i<12;i++){const x=-3.7+i*.67,z=3.55+Math.sin(i*2.1)*.22;b.box([x,.065,z],[.035,.01,.42],P.darkStone,[0,Math.sin(i)*.5,0])}
 for(let i=0;i<9;i++){const x=-4.2+i*.42,z=-3.05+(i%2)*.15;b.box([x,.09,z],[.28,.18,.23],i%3?P.sandDark:P.stone,[i*.1,i*.2,i*.05])}
 for(const [x,z,r] of [[-4.4,-1.5,.42],[4.5,2.15,.36]]){
  b.part(new T.TorusGeometry(r,.11,5,14),P.straw,[x,r*.7,z]);
  for(let i=0;i<7;i++){const a=i*TAU/7;b.rod([x,r*.7,z],[x+Math.cos(a)*r*.92,r*.7+Math.sin(a)*r*.92,z+Math.sin(i)*.18],.03,P.straw,4)}
 }
}));
 add("desert","arch",14,"123 · 赤焰石拱：日落观景木台、望远镜、围栏、坐凳与双面指路牌",((b,P)=>{
 const x=-4.05,z=1.55;
 b.box([x,.35,z],[2.15,.27,1.7],P.wood);b.box([x,.51,z],[2.25,.09,1.8],P.paleWood);
 for(let i=0;i<6;i++)b.box([x-.98+i*.39,.57,z],[.025,.02,1.7],P.darkWood);
 for(const dx of [-1,1])for(const dz of [-.72,.72])b.rod([x+dx*.95,0,z+dz],[x+dx*.95,.35,z+dz],.06,P.darkWood,5);
 for(const dz of [-.86,.86]){
  for(const dx of [-1.0,-.33,.33,1.0])b.rod([x+dx,.52,z+dz],[x+dx,1.42,z+dz],.055,P.wood,6);
  b.box([x,1.4,z+dz],[2.08,.08,.08],P.paleWood);b.box([x,.96,z+dz],[2.08,.05,.05],P.darkWood);
 }
 const tx=x+.35,tz=z+.25;
 for(let i=0;i<3;i++){const a=i*TAU/3;b.rod([tx, .55,tz],[tx+Math.cos(a)*.42,.55,tz+Math.sin(a)*.42],.03,P.iron,5)}
 b.rod([tx,.55,tz],[tx,1.38,tz],.045,P.steel,6);
 b.rod([tx-.26,1.44,tz-.12],[tx+.58,1.68,tz+.34],.075,P.bronze,10);
 b.rod([tx+.58,1.68,tz+.34],[tx+.7,1.74,tz+.43],.095,P.gold,10);
 b.part(new T.TorusGeometry(.11,.025,5,12),P.iron,[tx+.64,1.71,tz+.38],[0,.9,0]);
 b.box([x-.25,.81,z+.55],[1.2,.09,.35],P.paleWood);
 for(const dx of [-.45,.45])b.box([x-.25+dx,.67,z+.55],[.08,.32,.3],P.wood);
 b.rod([x-.92,0,z-1.1],[x-.92,2.05,z-1.1],.06,P.wood,6);
 for(const [y,a,b2] of [[1.85,1.05,.26],[1.55,.88,.2]]){b.box([x-.91,y,z-1.1],[.07,a,b2],P.sandDark,[0,0,.3]);b.box([x-.86,y,z-1.1],[.025,a*.8,b2*.7],P.gold,[0,0,.3])}
}));
 add("desert","arch",14,"124 · 赤焰石拱：沙漠蜥蜴、盘蛇、鹰巢、展翅沙鹰、兽骨与足迹石",((b,P)=>{
 const lx=-3.3,lz=.95;
 b.ell([lx,.095,lz],[.12,.065,.3],P.green,8);b.ell([lx,.1,lz+.26],[.09,.07,.12],P.moss,7);
 for(const s of [-1,1]){
  b.rod([lx+s*.13,.08,lz+.15],[lx+s*.32,.06,lz+.28],.02,P.green,4);b.rod([lx+s*.13,.08,lz-.15],[lx+s*.3,.06,lz-.3],.02,P.green,4);
  b.ell([lx+s*.16,.12,lz+.2],[.035,.025,.04],P.gold,5);
 }
 b.pipe([[lx,.09,lz-.3],[lx+.12,.06,lz-.65],[lx-.14,.05,lz-.95],[lx+.2,.04,lz-1.28]],.045,P.green,6,12);
 for(let i=0;i<5;i++)b.box([lx+.2,.075,lz-1.28-i*.1],[.06,.035,.08],P.moss, [0,i*.2,0]);
 const nx=2.95,nz=2.35;
 b.part(new T.TorusGeometry(.35,.11,6,14),P.straw,[nx,.35,nz],[0,0,0]);
 for(let i=0;i<7;i++){const a=i*TAU/7;b.rod([nx,.35,nz],[nx+Math.cos(a)*.5,.29,nz+Math.sin(a)*.4],.025,P.darkWood,4)}
 b.ell([nx,.42,nz],[.22,.12,.2],P.wood,8);
 for(const dx of [-.15,0,.15])b.ell([nx+dx,.54,nz],[.07,.08,.07],P.silk,6);
 b.rod([nx-.14,.66,nz], [nx+.15,.65,nz],.05,P.sandDark,7);
 const hx=3.55,hz=-1.65,hy=5.05;
 b.ell([hx,hy,hz],[.2,.15,.35],P.darkWood,9);
 b.facet([[hx,hy,hz+.05],[hx-1.05,hy+.25,hz-.05],[hx-.75,hy+.1,hz-.55],[hx-.15,hy+.08,hz-.15]],P.wood);
 b.facet([[hx,hy,hz+.05],[hx+1.05,hy+.25,hz-.05],[hx+.75,hy+.1,hz-.55],[hx+.15,hy+.08,hz-.15]],P.wood);
 b.facet([[hx,hy,hz+.2],[hx-.55,hy+.12,hz-.35],[hx-.1,hy+.06,hz-.1]],P.paleWood);
 b.facet([[hx,hy,hz+.2],[hx+.55,hy+.12,hz-.35],[hx+.1,hy+.06,hz-.1]],P.paleWood);
 b.ell([hx,hy+.04,hz+.3],[.08,.08,.08],P.gold,6);b.facet([[hx,hy+.05,hz+.34],[hx+.12,hy-.02,hz+.46],[hx+.05,hy+.02,hz+.35]],P.gold);
 for(const [x,z] of [[-2.8,.2],[-2.3,2.3],[2.2,-2.7],[1.55,2.9]]){
  for(let i=0;i<4;i++){const a=i*PI/2+.3;b.box([x+Math.sin(a)*.1,.07,z+Math.cos(a)*.06],[.045,.025,.2],P.sandDark,[0,a,0]);b.ell([x+Math.sin(a)*.24,.07,z+Math.cos(a)*.18],[.04,.018,.055],P.sandDark,6)}
 }
}));
 add("sakura","pagoda",14,"125 · 樱堤五重塔：参道石板、排水沟、苔边、石灯柱与落樱地毯",((b,P)=>{
 for(let i=0;i<7;i++)b.box([0,.085,2.95+i*.36],[1.95,.09,.31],i%2?P.lightStone:P.stone);
 for(const sx of [-1,1]){
  b.box([sx*1.12,.07,4.05],[.17,.12,2.6],P.darkStone);
  for(let i=0;i<5;i++)b.box([sx*1.12,.14,3.05+i*.55],[.21,.03,.36],P.iron);
  for(const z of [3.25,4.8,6.1]){b.rod([sx*1.48,0,z],[sx*1.48,.62,z],.11,P.stone,7,.09);b.box([sx*1.48,.68,z],[.38,.12,.38],P.darkStone);b.box([sx*1.48,.82,z],[.3,.16,.3],P.glass);b.facet([[sx*1.48-.26,.9,z+.26],[sx*1.48+.26,.9,z+.26],[sx*1.48,1.18,z]],P.stone)}
 }
 for(let i=0;i<13;i++){
  const z=2.75+i*.27,x=Math.sin(i*1.7)*.9;
  b.ell([x,.125,z],[.16,.016,.1],i%3?P.blossomLight:P.blossom,7);
 }
 for(const sx of [-1,1])for(let i=0;i<5;i++)b.ell([sx*(1.3+.08*Math.sin(i*2)),.07,2.9+i*.62],[.2,.06,.14],P.moss,7);
 b.part(new T.TorusGeometry(.22,.035,5,14),P.gold,[1.18,.16,6.8],[PI/2,0,0]);
}));
 add("sakura","pagoda",14,"126 · 樱堤锦鲤池：椭圆水面、石岸、木拱桥、锦鲤、睡莲与涟漪",((b,P)=>{
 const x=5.15,z=.15;
 b.ell([x,.015,z],[1.62,.045,2.42],P.water,18);
 b.ell([x,.045,z],[1.5,.015,2.28],P.deepIce,16);
 for(let i=0;i<18;i++){
  const a=i*TAU/18,rx=1.73,rz=2.52;
  b.ell([x+Math.cos(a)*rx,.08,z+Math.sin(a)*rz],[.26,.13,.22],i%3?P.stone:P.darkStone,7);
  if(i%2===0)b.ell([x+Math.cos(a)*rx,.19,z+Math.sin(a)*rz],[.17,.07,.14],P.moss,6);
 }
 for(const dz of [-1.25,-.85,-.45,-.05,.35,.75]){
  b.box([x,.24,z+dz],[3.75,.085,.36],Math.round(dz*10)%2?P.paleWood:P.wood);
 }
 for(const dz of [-.4,.4]){
  b.box([x,.42,z+dz],[3.85,.07,.07],P.red);
  for(const dx of [-1.75,-1.05,-.35,.35,1.05,1.75])b.rod([x+dx,.1,z+dz],[x+dx,.42,z+dz],.035,P.red,5);
 }
 for(const [dx,dz,ang] of [[-.55,.55,.5],[.35,1.2,-.35],[-.35,-.75,.8]]){
  b.ell([x+dx,.075,z+dz],[.11,.03,.3],P.orange,8,b);
  b.facet([[x+dx,.08,z+dz-.28],[x+dx-.12,.08,z+dz-.48],[x+dx+.12,.08,z+dz-.48]],P.silk);
 }
 for(const [dx,dz,r] of [[.7,-.15,.3],[-.9,.25,.25],[.4,1.65,.27],[-.45,-1.55,.24]]){
  b.ell([x+dx,.065,z+dz],[r,.025,r*.8],P.green,9);
  b.ell([x+dx,.075,z+dz],[r*.45,.02,r*.35],P.moss,7);
  if(r>.25){b.ell([x+dx-.08,.14,z+dz],[.11,.14,.11],P.blossomLight,7);b.ell([x+dx-.08,.23,z+dz],[.06,.08,.06],P.blossom,6)}
 }
 for(const [dx,dz] of [[0,1.8,-.4],[.25,-1.9,.3]])b.part(new T.TorusGeometry(.35,.025,5,18),P.silk,[x+dx,.07,z+dz],[PI/2,0,0]);
}));
 add("sakura","pagoda",14,"127 · 樱堤茶亭：四柱歇山顶、竹帘、和伞、石凳、茶桌、茶具与灯笼",((b,P)=>{
 const x=4.65,z=-4.15;
 b.box([x,.12,z],[3.15,.24,2.35],P.darkStone);b.box([x,.27,z],[2.95,.1,2.15],P.paleWood);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([x+sx*1.28,.33,z+sz*.9],[.28,.16,.28],P.stone);
  b.rod([x+sx*1.28,.4,z+sz*.9],[x+sx*1.28,2.65,z+sz*.9],.1,P.red,8,.085);
 }
 for(const s of [-1,1]){
  b.box([x,2.57,z+s*.9],[2.78,.17,.17],P.red);b.box([x+s*1.28,2.57,z],[.17,.17,2.02],P.red);
  b.facet([[x-1.55,2.68,z+s*1.12],[x+1.55,2.68,z+s*1.12],[x+.55,3.48,z+s*.52],[x-.55,3.48,z+s*.52]],P.iron);
  b.facet([[x+s*1.55,2.68,z-1.12],[x+s*1.55,2.68,z+1.12],[x+s*.55,3.48,z+.52],[x+s*.55,3.48,z-.52]],P.darkStone);
 }
 b.box([x,3.46,z],[1.25,.16,1.15],P.darkWood);b.rod([x,3.52,z],[x,3.94,z],.1,P.gold,7);
 b.ell([x,3.98,z],[.18,.16,.18],P.gold,8);
 for(const sx of [-1,1]){
  const lx=x+sx*1.12,lz=z+1.02;
  b.rod([lx,2.64,lz],[lx,2.26,lz],.022,P.iron,5);b.ell([lx,2.1,lz],[.16,.23,.16],P.lamp,10);
  b.box([lx,2.32,lz],[.22,.06,.22],P.darkWood);b.rod([lx,1.86,lz],[lx,1.64,lz],.035,P.red,5);
  for(let i=0;i<5;i++)b.box([x+sx*.52,2.45-i*.3,z+sx*.95],[.94,.055,.035],P.bambooDark,[.18,0,0]);
 }
 b.rod([x-.75,2.46,z+.8],[x+.75,2.46,z+.8],.03,P.darkWood,5);
 for(let i=0;i<3;i++)b.box([x-.55+i*.55,2.1,z+.82],[.38,.08,.025],P.silk,[.2,0,0]);
 b.box([x,.82,z],[.95,.12,.7],P.darkWood);b.box([x,.68,z],[.72,.16,.52],P.wood);
 for(const [dx,dz] of [[-.28,.12],[.08,-.16],[.26,.15]])b.ell([x+dx,.94,z+dz],[.07,.09,.07],P.silk,7);
 b.ell([x,.99,z-.18],[.15,.13,.15],P.green,9);b.rod([x,.98,z-.18],[x+.25,1.08,z-.18],.025,P.green,5);b.ell([x+.27,1.08,z-.18],[.035,.03,.035],P.gold,6);
 for(const dx of [-1.02,1.02]){b.box([x+dx,.55,z],[.38,.1,.38],P.stone);b.rod([x+dx-.12,0+ .02,z],[x+dx-.12,.5,z],.075,P.darkStone,6);b.rod([x+dx+.12,.02,z],[x+dx+.12,.5,z],.075,P.darkStone,6)}
 const ux=x+1.7,uz=z+.35;
 b.rod([ux,.0,uz],[ux,2.3,uz],.035,P.wood,6);b.part(new T.ConeGeometry(.9,.32,12),P.blossomLight,[ux,2.34,uz]);
 for(let i=0;i<8;i++){const a=i*PI/4;b.box([ux+Math.cos(a)*.5,2.26,uz+Math.sin(a)*.5],[.1,.03,.4],i%2?P.blossom:P.red,[0,-a,0])}
}));
 add("sakura","pagoda",14,"128 · 樱堤参道鸟居、注连绳、纸垂、赛钱箱、狛犬与石阶",((b,P)=>{
 const z=6.0;
 for(const sx of [-1,1]){
  b.box([sx*1.4,.28,z],[.62,.4,.62],P.darkStone);b.rod([sx*1.4,.45,z],[sx*1.38,4.18,z],.19,P.red,10,.16);
  for(const y of [.78,4.02])b.part(new T.TorusGeometry(.2,.04,5,16),P.gold,[sx*1.38,y,z],[PI/2,0,0]);
  b.box([sx*1.38,.62,z],[.55,.16,.55],P.red);
 }
 b.box([0,4.16,z],[4.05,.24,.34],P.red);
 b.box([0,4.4,z],[4.55,.2,.42],P.darkStone);
 for(const sx of [-1,1])b.pipe([[sx*2.05,4.4,z],[sx*2.32,4.5,z],[sx*2.65,4.72,z]],.1,P.darkStone,6,7);
 b.box([0,3.72,z],[.6,.72,.16],P.darkWood);b.box([0,3.72,z+.09],[.46,.55,.05],P.silk);
 for(const dx of [-.16,0,.16])b.box([dx,3.72,z+.12],[.055,.34,.025],P.darkStone);
 b.pipe([[-1.38,3.25,z],[-.85,2.95,z],[-.3,3.02,z],[0,3.06,z],[.3,3.02,z],[.85,2.95,z],[1.38,3.25,z]],.07,P.straw,6,18);
 for(let i=0;i<5;i++){const dx=-1.0+i*.5;b.box([dx,2.87,z+.03],[.14,.46,.025],P.silk,[.1,0,.18*(i%2?1:-1)]);b.box([dx,2.58,z+.03],[.11,.28,.025],P.silk,[.1,0,.18*(i%2?1:-1)])}
 for(const sx of [-1,1]){
  const x=sx*.82,zz=5.18;
  b.box([x,.28,zz],[.45,.56,.55],P.darkStone);b.box([x,.62,zz],[.58,.12,.62],P.lightStone);
  b.ell([x,1.0,zz-.06],[.27,.37,.26],P.stone,10);b.ell([x,1.42,zz-.12],[.24,.24,.24],P.stone,9);
  b.ell([x+sx*.07,1.64,zz-.12],[.15,.15,.15],P.stone,8);
  for(const s of [-1,1]){b.ell([x+s*.18,1.01,zz-.25],[.16,.19,.18],P.lightStone,7);b.ell([x+s*.19,.76,zz-.31],[.15,.1,.17],P.stone,7)}
  b.facet([[x-.16,1.55,zz-.15],[x-.32,1.42,zz-.12],[x-.2,1.8,zz-.08]],P.stone);b.facet([[x+.16,1.55,zz-.15],[x+.32,1.42,zz-.12],[x+.2,1.8,zz-.08]],P.stone);
  b.ell([x,1.5,zz-.29],[.06,.06,.06],P.black,5);
 }
 b.box([0,.62,z],[1.05,.65,.65],P.wood);b.box([0,.95,z],[1.15,.08,.75],P.darkWood);
 for(let i=0;i<5;i++)b.box([0,1.0,z-.27+i*.135],[.95,.035,.035],P.darkWood);
 for(const sx of [-1,1])b.rod([sx*.42,.98,z],[sx*.42,1.42,z],.04,P.steel,5);
 b.box([0,1.43,z],[1.05,.07,.1],P.gold);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)b.box([-1.9+i*.9,.06,z+1.0+i*.42],[.86,.06,.35],P.lightStone);
}));
 add("sakura","pagoda",14,"129 · 樱堤绘马架：木架、小屋顶、绘马牌、短册、风铃与祈福绳",((b,P)=>{
 const x=4.35,z=3.15;
 b.box([x,.1,z],[2.15,.16,.48],P.darkStone);
 for(const sx of [-1,1]){b.rod([x+sx*.9,.14,z-.12],[x+sx*.9,2.35,z-.12],.075,P.red,6);b.rod([x+sx*.9,.14,z+.16],[x+sx*.9,2.35,z+.16],.07,P.darkWood,6)}
 for(const y of [1.15,1.65,2.15])b.box([x,y,z],[1.9,.1,.08],P.wood);
 b.box([x,2.42,z],[2.15,.13,.55],P.darkWood);b.facet([[x-1.1,2.5,z+.28],[x+1.1,2.5,z+.28],[x+.55,2.93,z-.02],[x-.55,2.93,z-.02]],P.darkStone);
 b.facet([[x-1.1,2.5,z-.28],[x+1.1,2.5,z-.28],[x+.55,2.93,z+.02],[x-.55,2.93,z+.02]],P.iron);
 b.box([x,2.93,z],[1.2,.1,.12],P.gold);
 for(let row=0;row<3;row++)for(let i=0;i<7;i++){
  if((i+row)%5===0)continue;
  const px=x-.78+i*.26,py=row===0?1.0:row===1?1.5:2.0;
  b.box([px,py,z+.075],[.19,.22,.035],P.paleWood,[0,(i%3-1)*.14,row%2?.08:-.08]);
  for(let k=0;k<3;k++)b.box([px,py+.05-k*.045,z+.098],[.12,.02,.015],k%2?P.darkWood:P.red);
  b.rod([px,py+.11,z+.08],[px,py+.29,z+.08],.012,P.red,4);
 }
 b.rod([x-.95,2.34,z],[x+.95,2.34,z],.022,P.straw,5);
 for(let i=0;i<5;i++){const px=x-.72+i*.36;b.rod([px,2.34,z],[px,1.88-(i%2)*.1,z],.012,P.iron,4);b.box([px,1.77-(i%2)*.1,z],[.085,.22,.025],P.silk);
  b.rod([px,1.66-(i%2)*.1,z],[px+.05,1.4-(i%2)*.1,z],.018,P.steel,4);b.part(new T.TorusGeometry(.07,.02,5,12),P.gold,[px+.06,1.38-(i%2)*.1,z]);b.rod([px+.06,1.3-(i%2)*.1,z],[px+.06,1.05-(i%2)*.1,z],.02,P.gold,4);
 }
 for(const s of [-1,1])b.ell([x+s*.97,2.3,z],[.11,.1,.11],P.lamp,7);
}));
 add("sakura","pagoda",14,"130 · 樱堤枯山水：白砂庭、耙纹、石组、苔岛、石桥与竹制添水",((b,P)=>{
 const x=-3.65,z=-2.75;
 b.box([x,.07,z],[2.6,.1,1.75],P.lightStone);b.box([x,.125,z],[2.45,.03,1.6],P.silk);
 for(let i=0;i<11;i++)b.box([x-.95+i*.19,.15,z],[.025,.025,1.5],P.stone);
 for(const [dx,dz,r,h] of [[-.55,.1,.34,.42],[-.18,.25,.24,.28],[.65,-.3,.39,.5]]){
  b.ell([x+dx,.18+h*.25,z+dz],[r,h,r*.85],P.darkStone,9);b.ell([x+dx+.1,.2+h*.7,z+dz],[r*.55,h*.45,r*.55],P.stone,8);b.ell([x+dx-.2,.19,z+dz+.16],[r*.45,.12,r*.4],P.moss,7);
  b.part(new T.TorusGeometry(r*1.45,.025,5,20),P.stone,[x+dx,.17,z+dz],[PI/2,0,0]);
 }
 for(let i=0;i<4;i++)b.ell([x-1.0+i*.62,.18,.68-(i%2)*.18],[.25,.04,.16],P.moss,7);
 for(const dx of [-.4,.4]){b.rod([x+dx,.16,z-.75],[x+dx,.54,z-.75],.04,P.darkWood,5);b.rod([x+dx,.16,z-.52],[x+dx,.54,z-.52],.04,P.darkWood,5)}
 b.box([x,.54,z-.63],[1.05,.08,.58],P.stone);b.rod([x-.55,.58,z-.63],[x+.55,.58,z-.63],.045,P.darkStone,6);
 const tx=x+1.08,tz=z-.55;
 b.rod([tx,.2,tz],[tx,1.28,tz],.075,P.bamboo,7);b.pipe([[tx,1.28,tz],[tx-.28,1.4,tz],[tx-.62,1.15,tz-.05]],.055,P.bamboo,6,9);
 b.rod([tx-.62,1.15,tz-.05],[tx-.62,.98,tz-.05],.018,P.water,4);b.ell([tx-.62,.95,tz-.05],[.035,.08,.035],P.ice,6);
 b.part(new T.TorusGeometry(.2,.075,6,16),P.darkStone,[tx-.67,.25,tz-.05],[PI/2,0,0]);b.ell([tx-.67,.18,tz-.05],[.18,.04,.18],P.water,8);
 b.rod([tx-.4,1.68,tz-.02],[tx,1.48,tz-.03],.03,P.bambooDark,5);b.box([tx-.73,.2,tz+.25],[.25,.14,.22],P.darkWood);
}));
 add("sakura","pagoda",14,"131 · 樱堤竹篱花径：竹篱、木桩、石径、苔石、花丛、蝴蝶与落花堆",((b,P)=>{
 for(const [x0,z0,n,ax] of [[-4.2,4.15,11,1],[-2.4,3.25,6,0],[3.15,4.95,10,1]]){
  for(let i=0;i<n;i++){
   const px=ax?x0+i*.45:x0+(i%2)*.1,pz=ax?z0+(i%2)*.08:z0+i*.4;
   b.rod([px,0,pz],[px,1.25+(i%3)*.12,pz],.06,P.bamboo,6);
   if(i%2===0)b.ell([px,1.28+(i%3)*.12,pz],[.065,.04,.065],P.straw,5);
   if(i<n-1){const qx=ax?px+.45:px,qz=ax?pz:z0+(i+1)*.4;b.rod([px,.38,pz],[qx,.38,qz],.035,P.bambooDark,5);b.rod([px,.84,pz],[qx,.84,qz],.035,P.bamboo,5)}
  }
 }
 for(let i=0;i<7;i++)b.ell([-2.8+i*.73,.075,4.65+Math.sin(i*1.4)*.16],[.34,.06,.22],P.lightStone,7);
 for(const [x,z,r] of [[-4.65,4.55,.42],[-2.1,4.8,.36],[4.1,4.75,.45],[3.35,4.15,.33]]){b.ell([x,.12,z],[r,.22,r*.8],P.darkStone,8);b.ell([x+.1,.3,z],[r*.55,.12,r*.45],P.moss,7)}
 for(const [x,z,n] of [[-3.3,4.1,7],[-2.2,4.9,6],[3.8,4.6,8],[4.6,3.95,5]]){
  for(let i=0;i<n;i++){const a=i*2.37,dx=Math.cos(a)*(.22+(i%3)*.1),dz=Math.sin(a)*.18;b.rod([x+dx,.04,z+dz],[x+dx,.3+(i%3)*.12,z+dz],.015,P.green,4);b.ell([x+dx,.36+(i%3)*.12,z+dz],[.07+(i%2)*.03,.07,.07+(i%2)*.03],i%2?P.blossom:P.blossomLight,6)}
 }
 for(const [x,y,z] of [[-2.55,1.05,4.45],[3.45,1.25,4.35]]){
  b.ell([x,y,z],[.025,.025,.12],P.black,5);
  b.facet([[x,y,z],[x-.23,y+.16,z-.08],[x-.19,y+.08,z+.18],[x,y,z+.16]],P.blossomLight);
  b.facet([[x,y,z],[x+.23,y+.16,z-.08],[x+.19,y+.08,z+.18],[x,y,z+.16]],P.blossom);
  b.ell([x,y+.02,z-.1],[.025,.025,.025],P.darkWood,5);
 }
 for(const [x,z,r] of [[-3.5,2.95,.6],[2.65,4.15,.72],[-1.95,3.16,.45]]){
  for(let i=0;i<9;i++){const a=i*2.1,d=Math.sin(i*1.7)*r;b.ell([x+Math.cos(a)*d,.15,z+Math.sin(a)*d*.55],[.11,.02,.07],i%2?P.blossomLight:P.blossom,6)}
 }
}));
 add("sakura","pagoda",14,"132 · 樱堤五重塔檐角灯：朱绳、纸灯笼、铜顶盖、流苏、风铃与樱枝挂饰",((b,P)=>{
 for(const [sx,sz,y,ex,ez] of [[-1,1,3.52,2.36,2.36],[1,1,3.52,2.36,2.36],[-1,-1,3.52,2.36,2.36],[1,-1,3.52,2.36,2.36],[-1,1,5.5,1.76,1.76],[1,-1,5.5,1.76,1.76]]){
  const x=sx*ex,z=sz*ez;
  b.rod([x,y,z],[x,y-.3,z],.02,P.deepRed,5);b.rod([x,y-.3,z],[x,y-.58,z],.018,P.gold,5);
  b.part(new T.CylinderGeometry(.13,.15,.32,10),P.silk,[x,y-.74,z]);
  b.box([x,y-.9,z],[.27,.045,.27],P.darkWood);b.ell([x,y-.5,z],[.14,.07,.14],P.red,8);
  for(let i=0;i<6;i++){const a=i*TAU/6;b.box([x+Math.cos(a)*.135,y-.74,z+Math.sin(a)*.135],[.022,.27,.022],P.darkWood,[0,-a,0])}
  b.rod([x,y-.93,z],[x,y-1.14,z],.032,P.red,5);b.rod([x,y-1.14,z],[x,y-1.3,z],.025,P.gold,5);
  for(let i=0;i<3;i++)b.rod([x+(i-1)*.028,y-1.27,z],[x+(i-1)*.05,y-1.56,z],.014,P.red,4);
  if(y>4){b.rod([x+.13,y+.06,z],[x+.36,y-.14,z],.02,P.steel,4);b.part(new T.TorusGeometry(.08,.02,5,12),P.gold,[x+.38,y-.18,z]);b.ell([x+.38,y-.28,z],[.045,.06,.045],P.gold,6)}
  if(sx>0){
   b.pipe([[x,y-.1,z],[x+.35,y-.02,z+.16],[x+.68,y-.22,z+.18]],.02,P.darkWood,5,8);
   for(const [dx,dy,r] of [[.22,-.03,.1],[.38,-.12,.13],[.54,-.16,.12],[.68,-.27,.1]])b.ell([x+dx,y+dy,z+.18],[r,r*.7,r*.9],P.blossom,7);
  }
 }
}));
 add("wind","barn",14,"133 · 风车谷仓：圆筒饲料仓、锥顶、钢箍、进料管、检修梯与卸料口",((b,P)=>{
 const x=-4.95,z=-2.65;
 b.rod([x,0,z],[x,.25,z],1.02,P.concrete,14,.96);
 b.rod([x,.25,z],[x,3.85,z],.88,P.paleWood,16,.84);
 for(const y of [.45,1.3,2.15,3.0,3.78])b.part(new T.TorusGeometry(.875,.045,5,22),P.steel,[x,y,z],[PI/2,0,0]);
 b.part(new T.ConeGeometry(1.02,.85,16),P.barnRed,[x,4.28,z]);
 b.ell([x,4.74,z],[.16,.12,.16],P.gold,8);
 b.pipe([[x+.78,1.3,z],[x+1.25,1.3,z],[x+1.65,.75,z],[x+1.92,.58,z+1.45]],.11,P.steel,8,12);
 for(const [px,py,pz] of [[x+1.25,1.3,z],[x+1.68,.72,z],[x+1.92,.58,z+1.45]])b.part(new T.TorusGeometry(.14,.035,5,14),P.iron,[px,py,pz],[0,0,0]);
 for(const dx of [-.25,.25])b.rod([x+dx,.2,z+.78],[x+dx,3.72,z+.65],.035,P.iron,5);
 for(let i=0;i<12;i++)b.rod([x-.25, .42+i*.28,z+.79],[x+.25,.42+i*.28,z+.79],.025,P.steel,5);
 b.box([x,.55,z+.92],[.55,.55,.06],P.darkWood);b.rod([x+.28,.55,z+.96],[x+.46,.55,z+.96],.025,P.steel,5);
 b.box([x,.18,z+.98],[.8,.24,.42],P.wood);b.rod([x,.38,z+1.18],[x,.45,z+1.55],.03,P.wood,5);
}));
 add("wind","barn",14,"134 · 风车谷仓：菜园围栏、菜垄、南瓜、向日葵、浇水壶与稻草人",((b,P)=>{
 const x=1.1,z=4.15;
 b.box([x,.05,z],[2.55,.12,1.45],P.darkWood);b.box([x,.13,z],[2.35,.07,1.25],P.darkWood);
 for(const dz of [-.68,.68]){b.rod([x-1.25,0,z+dz],[x-1.25,.72,z+dz],.055,P.wood,5);b.rod([x+1.25,0,z+dz],[x+1.25,.72,z+dz],.055,P.wood,5);b.box([x,.62,z+dz],[2.55,.06,.05],P.paleWood);b.box([x,.32,z+dz],[2.55,.04,.04],P.wood)}
 for(let i=0;i<4;i++){
  const zz=z-.42+i*.28;b.box([x,.18,zz],[2.0,.1,.16],P.darkWood);
  for(let k=0;k<7;k++){const px=x-.85+k*.28;b.ell([px,.27,zz],[.16,.12,.15],P.green,7);b.ell([px+.04,.38,zz],[.08,.06,.08],P.leaf,6)}
 }
 for(const [dx,dz,r] of [[-.55,-.15,.19],[.15,.05,.23],[.62,-.2,.16]]){b.ell([x+dx,.28,z+dz],[r,r*.8,r],P.orange,9);b.rod([x+dx,.42,z+dz],[x+dx,.5,z+dz],.035,P.green,5)}
 for(const [dx,dz] of [[-.95,.38],[.95,.38]]){b.rod([x+dx,.2,z+dz],[x+dx,1.25,z+dz],.028,P.green,5);b.ell([x+dx,1.34,z+dz],[.19,.09,.19],P.gold,10);b.ell([x+dx,1.37,z+dz],[.08,.05,.08],P.darkWood,7)}
 const cx=x+.28,cz=z-.35;
 b.rod([cx,0,cz],[cx,1.65,cz],.035,P.wood,5);b.box([cx,1.15,cz],[.75,.045,.045],P.darkWood);
 b.ell([cx,1.0,cz],[.22,.3,.17],P.red,8);b.box([cx,1.3,cz],[.38,.38,.06],P.sand);
 b.ell([cx,1.62,cz],[.2,.21,.19],P.straw,9);b.part(new T.ConeGeometry(.3,.24,10),P.straw,[cx,1.87,cz]);b.box([cx,1.58,cz+.17],[.42,.06,.06],P.straw);
 b.box([cx+.3,1.0,cz],[.12,.35,.05],P.silk);b.box([cx,1.33,cz],[.8,.08,.04],P.blue||P.iron);
 b.part(new T.TorusGeometry(.16,.035,5,8),P.steel,[x-.95,.22,z-.35],[0,0,PI/2]);
 b.rod([x-.95,.22,z-.35],[x-1.3,.22,z-.35],.045,P.steel,6);b.facet([[x-1.32,.18,z-.35],[x-1.38,.3,z-.35],[x-1.15,.32,z-.35],[x-1.12,.2,z-.35]],P.steel);
}));
 add("wind","barn",14,"135 · 风车谷仓：鸡舍、歇山顶、栖木、饲料槽、鸡蛋、公鸡风向标与鸡群",((b,P)=>{
 const x=3.95,z=-3.45;
 b.box([x,.8,z],[1.45,1.0,1.45],P.paleWood);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([x+sx*.62,0,z+sz*.6],[x+sx*.62,.45,z+sz*.6],.06,P.darkWood,5);
 b.box([x,.6,z],[1.55,.12,.12],P.wood);
 b.facet([[x-.82,1.3,z-.82],[x+.82,1.3,z-.82],[x+.1,1.95,z-.82],[x-.1,1.95,z-.82]],P.barnRed);
 b.facet([[x-.82,1.3,z+.82],[x+.82,1.3,z+.82],[x+.1,1.95,z+.82],[x-.1,1.95,z+.82]],P.barnRed);
 b.facet([[x-.82,1.3,z-.82],[x-.82,1.3,z+.82],[x-.1,1.95,z+.1]],P.darkWood);
 b.facet([[x+.82,1.3,z-.82],[x+.82,1.3,z+.82],[x+.1,1.95,z+.1]],P.wood);
 b.box([x,1.22,z+.83],[.42,.5,.08],P.glass);for(let i=0;i<4;i++)b.box([x,1.05+i*.13,z+.875],[.46,.03,.03],P.paleWood);
 b.box([x,.66,z+.86],[.84,.12,.16],P.darkWood);
 for(let i=0;i<3;i++){const px=x-.62+i*.62;b.rod([px,0,z+1.25],[px,.62,z+1.55],.03,P.wood,5);b.box([px,.63,z+1.57],[.12,.04,.5],P.wood)}
 b.box([x+1.05,.17,z+.25],[.9,.12,.38],P.darkWood);b.box([x+1.05,.24,z+.25],[.12,.04,.36],P.wood);
 for(let i=0;i<4;i++)b.ell([x-.4+(i%2)*.44,.18,z-.45+i*.22],[.065,.085,.065],P.silk,7);
 for(const [dx,dz,c] of [[.95,.9,P.silk],[-.9,1.1,P.paleWood],[.85,-.15,P.blond||P.sandDark]]){
  b.ell([x+dx,.18,z+dz],[.15,.14,.21],c,8);b.ell([x+dx,.31,z+dz+.1],[.085,.09,.08],c,7);b.facet([[x+dx,.34,z+dz+.15],[x+dx,.3,z+dz+.3],[x+dx+.04,.38,z+dz+.16]],P.gold);
  for(const s of [-1,1])b.rod([x+dx+s*.07,.07,z+dz],[x+dx+s*.07,.13,z+dz],.015,P.gold,4);
 }
 const vx=x+.95,vz=z+1.2;
 b.rod([vx,0,vz],[vx,1.95,vz],.04,P.wood,6);b.rod([vx-.55,1.85,vz],[vx+.55,1.85,vz],.03,P.iron,5);b.box([vx+.42,1.85,vz],[.26,.22,.025],P.iron);
 b.facet([[vx-.05,1.98,vz],[vx-.26,2.16,vz],[vx-.02,2.15,vz]],P.red);b.facet([[vx-.05,1.9,vz],[vx-.45,1.82,vz],[vx-.24,2.02,vz]],P.gold);b.rod([vx,2.05,vz],[vx+.16,2.05,vz],.045,P.red,6);
}));
 add("wind","barn",14,"136 · 风车谷仓：红色拖拉机、犁具、拖车、排气管、方向盘与备用轮胎",((b,P)=>{
 const x=1.35,z=-4.0;
 b.box([x,.86,z],[1.15,.5,2.25],P.barnRed);b.box([x,.63,z-.1],[1.0,.28,1.75],P.darkWood);
 b.box([x,.94,z+1.02],[1.05,.25,.52],P.barnRed);b.box([x,1.08,z+1.02],[.95,.08,.42],P.iron);
 for(const s of [-1,1]){
  b.rod([x+s*.7,.58,z+1.05],[x+s*.98,.58,z+1.05],.48,P.rubber,16);
  b.rod([x+s*.93,.58,z+1.05],[x+s*.995,.58,z+1.05],.3,P.gray||P.steel,12);
  b.rod([x+s*.62,.36,z-1.05],[x+s*.86,.36,z-1.05],.32,P.rubber,14);
  b.rod([x+s*.82,.36,z-1.05],[x+s*.875,.36,z-1.05],.19,P.steel,10);
  b.box([x+s*.5,1.01,z+1.05],[.22,.07,.86],P.barnRed);
 }
 b.box([x,1.45,z-.35],[.85,1.05,.78],P.barnRed);b.box([x,1.65,z-.35],[.74,.65,.05],P.glass);
 b.box([x,1.45,z+.02],[.9,.08,.9],P.darkWood);
 b.box([x,1.02,z-.82],[.56,.16,.45],P.darkWood);b.box([x,1.36,z-.92],[.54,.46,.1],P.wood,[-.2,0,0]);
 b.rod([x,1.12,z+.55],[x,1.45,z+.58],.035,P.iron,6);b.part(new T.TorusGeometry(.19,.04,5,16),P.darkWood,[x,1.55,z+.64],[PI/2,0,0]);
 b.rod([x+.36,.9,z+1.24],[x+.36,1.52,z+1.38],.035,P.iron,6);b.ell([x+.36,1.53,z+1.38],[.065,.065,.065],P.iron,6);
 b.part(new T.TorusGeometry(.11,.03,5,12),P.gold,[x,1.32,z+1.28]);
 b.rod([x-.4,1.0,z+1.1],[x-.4,1.9,z+1.1],.05,P.iron,7);b.ell([x-.4,1.94,z+1.1],[.09,.09,.09],P.darkStone,6);
 const tx=x+2.05,tz=z+.2;
 b.box([tx,.54,tz],[1.05,.32,1.55],P.wood);b.box([tx,.74,tz],[.95,.06,1.45],P.darkStone);
 for(const s of [-1,1]){b.rod([tx+s*.61,.42,tz-.4],[tx+s*.61,.42,tz+.4],.33,P.rubber,14);b.rod([tx+s*.28,.25,tz],[tx+s*.54,.43,tz],.07,P.iron,6)}
 b.rod([tx-1.2,.4,tz],[tx-.5,.55,tz],.05,P.iron,6);b.box([tx-1.2,.34,tz],[.6,.1,.38],P.steel);
 for(let i=0;i<3;i++){b.rod([tx+.35,.26,tz-.5+i*.5],[tx+.72,.14,tz-.5+i*.5],.05,P.steel,5);b.facet([[tx+.72,.14,tz-.5+i*.5],[tx+1.02,.08,tz-.62+i*.5],[tx+1.02,.08,tz-.38+i*.5]],P.steel)}
}));
 add("wind","barn",14,"137 · 风车谷仓：双坡檐沟、落水管、蓄水桶、过滤网与手压泵",((b,P)=>{
 for(const s of [-1,1]){
  const x=s*4.15;
  b.box([x,5.13,0],[.18,.16,5.5],P.iron);
  b.box([x+s*.08,5.2,0],[.05,.03,5.5],P.steel);
  for(const z of [-2.35,2.35])b.pipe([[x,5.1,z],[x+s*.14,4.95,z],[x+s*.18,4.2,z],[x+s*.18,.86,z+s*.08]],.075,P.steel,7,10);
  const bx=x+s*.2,bz=2.42;
  b.part(new T.CylinderGeometry(.36,.34,.82,14),P.darkWood,[bx,.43,bz+s*.08]);b.part(new T.CylinderGeometry(.38,.38,.06,16),P.iron,[bx,.82,bz+s*.08]);b.ell([bx,.84,bz+s*.08],[.34,.02,.34],P.water,10);
  b.rod([bx,.84,bz+s*.08],[bx,.16,bz+s*.08],.03,P.bronze,6);b.part(new T.TorusGeometry(.09,.025,5,12),P.bronze,[bx,.85,bz+s*.08],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.37,.03,5,18),P.straw,[bx,.33,bz+s*.08],[PI/2,0,0]);
  for(const y of [.18,.66])b.part(new T.TorusGeometry(.355,.035,5,16),P.steel,[bx,y,bz+s*.08],[PI/2,0,0]);
 }
 const px=-3.3,pz=2.95;
 b.rod([px,0,pz],[px,.42,pz],.09,P.iron,7);b.box([px,.5,pz],[.5,.16,.5],P.iron);
 b.rod([px,.58,pz],[px+.08,1.48,pz],.05,P.iron,7);b.rod([px+.08,1.48,pz],[px+.62,1.68,pz],.038,P.steel,6);b.rod([px+.62,1.68,pz],[px+.68,1.5,pz],.028,P.iron,5);
 b.box([px+.7,.12,pz+.2],[.5,.24,.38],P.darkWood);
}));
 add("wind","barn",14,"138 · 风车谷仓：风轮齿轮箱、传动轴、皮带轮、护栏、油壶与检修警示灯",((b,P)=>{
 const cx=5.55,cz=-1.2;
 b.box([cx,7.94,cz+.35],[.88,.58,.78],P.iron);b.box([cx,7.72,cz+.35],[1.0,.1,.9],P.darkStone);
 for(const dz of [-.1,.45]){b.rod([cx,.45,cz+dz],[cx,7.7,cz+dz],.05,P.steel,6);b.part(new T.TorusGeometry(.21,.05,5,16),P.bronze,[cx,7.98,cz+dz],[0,PI/2,0]);b.ell([cx,7.98,cz+dz],[.12,.12,.08],P.steel,7)}
 b.rod([cx,7.98,cz+.1],[cx,7.98,cz-.62],.07,P.steel,7);
 b.part(new T.TorusGeometry(.42,.055,5,22),P.rubber,[cx+.24,7.72,cz+.72],[0,PI/2,0]);b.part(new T.TorusGeometry(.42,.055,5,22),P.rubber,[cx+.24,7.36,cz+.72],[0,PI/2,0]);
 for(const dx of [-.43,.43])for(const dz of [-.1,.45]){b.rod([cx+dx,7.36,cz+dz],[cx+dx,7.62,cz+dz],.035,P.iron,5);b.rod([cx+dx,7.62,cz+dz],[cx+dx,7.62,cz+dz+.42],.035,P.steel,5)}
 for(const dx of [-.55,.55]){b.rod([cx+dx,7.64,cz+.7],[cx+dx,8.2,cz+.7],.03,P.iron,5);b.rod([cx+dx,8.2,cz+.7],[cx+dx,8.2,cz-.35],.03,P.steel,5)}
 b.rod([cx,8.2,cz+.7],[cx,8.2,cz-.35],.03,P.steel,5);
 b.rod([cx+.2,8.08,cz+.45],[cx+.2,8.35,cz+.45],.025,P.steel,5);b.ell([cx+.2,8.42,cz+.45],[.1,.1,.1],P.lampRed,7);
 b.part(new T.CylinderGeometry(.12,.14,.2,10),P.gold,[cx-.46,8.62,cz+.5]);b.rod([cx-.46,8.72,cz+.5],[cx-.4,8.56,cz+.5],.045,P.bronze,6);b.rod([cx-.4,8.56,cz+.5],[cx-.22,8.56,cz+.5],.018,P.steel,4);
 b.box([cx,8.02,cz+.9],[.72,.36,.05],P.silk);b.box([cx,8.05,cz+.93],[.2,.2,.02],P.red);b.box([cx,8.05,cz+.94],[.06,.15,.015],P.silk);b.box([cx,8.05,cz+.94],[.13,.055,.015],P.silk);
}));
 add("wind","barn",14,"139 · 风车谷仓：农场路牌、邮箱、路灯、牛奶桶、长凳与草帽挂架",((b,P)=>{
 const sx=-3.75,sz=3.55;
 b.rod([sx,0,sz],[sx,2.42,sz],.07,P.wood,7);b.box([sx,2.12,sz],[1.32,.72,.09],P.darkWood);
 b.box([sx,2.12,sz+.06],[1.18,.58,.035],P.silk);
 for(let i=0;i<3;i++)b.box([sx-.38+i*.38,2.28,sz+.09],[.24,.13,.025],P.deepRed);b.box([sx,2.02,sz+.09],[.95,.06,.025],P.deepRed);
 b.part(new T.ConeGeometry(.16,.25,10),P.silk,[sx,2.52,sz]);b.ell([sx,2.66,sz],[.08,.09,.08],P.gold,7);
 const mx=4.35,mz=2.38;
 b.rod([mx,0,mz],[mx,1.38,mz],.055,P.wood,6);b.box([mx,1.38,mz],[.33,.24,.55],P.red);
 b.facet([[mx-.2,1.5,mz-.25],[mx+.2,1.5,mz-.25],[mx+.2,1.72,mz-.25],[mx-.2,1.72,mz-.25]],P.red);
 b.rod([mx+.16,1.38,mz+.15],[mx+.34,1.5,mz+.15],.025,P.steel,5);b.box([mx+.34,1.56,mz+.15],[.05,.32,.16],P.red);b.box([mx+.37,1.68,mz+.15],[.025,.18,.1],P.silk);
 const lx=-4.1,lz=3.55;
 b.rod([lx,0,lz],[lx,2.95,lz],.06,P.iron,7);b.rod([lx,2.85,lz],[lx+.6,2.95,lz],.035,P.steel,6);b.box([lx+.6,2.88,lz],[.35,.18,.28],P.iron);b.ell([lx+.6,2.78,lz],[.12,.12,.12],P.lamp,8);
 b.box([lx+.6,3.08,lz],[.42,.06,.34],P.steel);b.rod([lx+.6,2.68,lz],[lx+.6,2.54,lz],.022,P.iron,5);
 for(const dx of [-.6,.6]){b.part(new T.CylinderGeometry(.16,.17,.62,12),P.steel,[sx+.4+dx,.31,sz-.6]);b.part(new T.TorusGeometry(.17,.025,5,12),P.iron,[sx+.4+dx,.6,sz-.6],[PI/2,0,0])}
 b.box([1.9,.62,-3.55],[1.55,.09,.4],P.paleWood);b.box([1.9,1.0,-3.72],[1.55,.42,.08],P.wood,[-.18,0,0]);
 for(const dx of [-.6,.6]){b.rod([1.9+dx,0,-3.65],[1.9+dx,.58,-3.65],.04,P.iron,5);b.rod([1.9+dx,0,-3.45],[1.9+dx,.58,-3.45],.04,P.iron,5)}
 const hx=-2.85,hz=2.62;
 b.rod([hx,0,hz],[hx,1.75,hz],.04,P.wood,6);b.box([hx,1.5,hz],[.85,.06,.06],P.darkWood);
 b.ell([hx,1.64,hz],[.28,.08,.27],P.straw,10);b.ell([hx,1.71,hz],[.14,.1,.14],P.paleWood,8);b.part(new T.TorusGeometry(.22,.025,5,14),P.red,[hx,1.59,hz],[PI/2,0,0]);
 b.box([hx+.48,1.1,hz],[.35,.42,.05],P.silk,[0,0,.1]);b.box([hx+.48,1.1,hz],[.08,.34,.06],P.gold);
}));
 add("wind","barn",14,"140 · 风车谷仓：蜂箱、果木、花带、悬挂蜂群、蜂蜜罐与苹果篮",((b,P)=>{
 const x=-2.6,z=4.25;
 for(const [dx,dz] of [[-1.1,.1],[-.55,.32],[0,.08],[.55,.3]]){
  b.box([x+dx,.4,z+dz],[.45,.46,.45],P.paleWood);b.box([x+dx,.65,z+dz],[.5,.07,.5],P.barnRed);b.box([x+dx,.25,z+dz],[.52,.08,.52],P.darkWood);
  b.box([x+dx,.12,z+dz],[.14,.24,.14],P.darkWood);b.box([x+dx,.54,z+dz+.24],[.23,.035,.03],P.black);
  b.rod([x+dx,.7,z+dz],[x+dx,.86,z+dz],.025,P.steel,5);b.ell([x+dx,.88,z+dz],[.06,.04,.06],P.gold,6);
  for(let i=0;i<3;i++)b.ell([x+dx+.18+Math.sin(i*2)*.09,.58+Math.cos(i*1.7)*.12,z+dz+.15+Math.cos(i*2.4)*.08],[.03,.025,.03],P.black,5);
 }
 const tx=x-1.65,tz=z+.25;
 b.pipe([[tx,0,tz],[tx+.05,.9,tz],[tx-.04,1.8,tz],[tx+.06,2.5,tz]],.14,P.darkWood,8,10);
 for(let i=0;i<5;i++){const a=i*TAU/5+.3;b.pipe([[tx+.06,2.18,tz],[tx+Math.cos(a)*.7,2.42,tz+Math.sin(a)*.55],[tx+Math.cos(a)*1.2,2.22,tz+Math.sin(a)*.85]],.055,P.darkWood,6,9)}
 for(const [dx,dy,dz,r] of [[0,.4,-1.6,1.05],[-.7,.25,-1.5,.78],[.7,.32,-1.5,.82],[-.2,.78,-1.25,.86],[.35,.7,-1.72,.72]]){
  b.ell([tx+dx,2.42+dy,tz+dz],[r,r*.72,r],P.green,11);b.ell([tx+dx-.2,2.6+dy,tz+dz+.2],[r*.7,r*.5,r*.68],P.leaf,9);
  for(let i=0;i<3;i++)b.ell([tx+dx+(i-1)*.35,2.28+dy+(i%2)*.18,tz+dz+.46],[.09,.09,.09],i%2?P.red:P.blossomLight,7);
 }
 for(const [dx,dz] of [[1.2,-.4],[1.38,.1],[1.05,.45]]){b.part(new T.TorusGeometry(.18,.05,5,14),P.steel,[x+dx,.92,z+dz],[0,0,0]);b.ell([x+dx,.92,z+dz],[.17,.25,.17],P.gold,9);b.box([x+dx,.68,z+dz],[.34,.07,.34],P.silk)}
 b.box([x+1.1,.18,z-.9],[.65,.28,.4],P.wood);
 for(let i=0;i<4;i++)b.ell([x+1.0+(i%2)*.2,.36,z-.95+(i%3)*.11],[.11,.11,.11],i%2?P.red:P.green,7);
 for(let i=0;i<17;i++){const a=i*2.1,r=.4+(i%4)*.4;b.ell([x+Math.cos(a)*r,.9+Math.sin(a*1.7)*.35,z+Math.sin(a)*r*.6],[.028,.028,.028],P.gold,4)}
}));
 add("cloud","radar",14,"141 · 云端雷达站：设备房空调外机、排风扇、冷媒管、排水槽与警示牌",((b,P)=>{
 for(const [x,y,z] of [[.67,.56,-1.68],[.67,1.12,-1.68]]){
  b.box([x,y,z],[.62,.52,.42],P.lightStone);b.box([x,y-.2,z],[.7,.1,.48],P.iron);
  b.part(new T.TorusGeometry(.18,.035,5,16),P.iron,[x,y+.04,z-.225]);
  for(let i=0;i<4;i++){const a=i*PI/2+.4;b.box([x+Math.cos(a)*.09,y+.04,z-.208],[.16,.05,.02],P.steel,[0,0,a])}
  b.rod([x-.18,y-.08,z-.24],[x+.18,y-.08,z-.24],.015,P.iron,4);
 }
 b.box([.67,.25,-1.68],[.68,.12,.48],P.darkStone);
 b.pipe([[.48,.8,-1.48],[.25,1.25,-1.22],[.05,1.5,-1.2],[-.4,1.55,-1.22]],.045,P.bronze,6,14);
 b.pipe([[.48,1.3,-1.48],[-.15,1.92,-1.25],[-.7,2.02,-1.22],[-1.2,1.98,-1.22]],.04,P.bronze,6,14);
 const fx=-1.25,fy=1.72,fz=-1.29;
 b.part(new T.TorusGeometry(.29,.045,5,20),P.iron,[fx,fy,fz],[0,0,0]);
 for(let i=0;i<3;i++){const a=i*TAU/3;b.box([fx+Math.cos(a)*.14,fy+Math.sin(a)*.14,fz-.01],[.22,.08,.025],P.steel,[0,0,a])}
 b.ell([fx,fy,fz-.03],[.07,.07,.045],P.gold,7);
 b.box([fx-.52,fy+.18,fz+.03],[.34,.24,.04],P.silk);b.facet([[fx-.69,fy+.06,fz+.06],[fx-.35,fy+.06,fz+.06],[fx-.52,fy-.09,fz+.06]],P.red);
 b.pipe([[fx+.55,2.42,-.6],[fx+.74,2.3,-.72],[fx+.74,1.45,-1.0],[fx+.6,.9,-1.2]],.05,P.steel,6,12);
 b.box([-.15,.79,-1.48],[.5,.2,.12],P.paleWood);b.box([-.15,.8,-1.55],[.12,.16,.025],P.gold);b.box([-.15,.8,-1.56],[.05,.1,.015],P.red);
}));
 add("cloud","radar",14,"142 · 云端雷达站：气象百叶箱、雨量筒、三杯风速计、温度计与观测围栏",((b,P)=>{
 const x=-2.55,z=2.72;
 b.box([x,.36,z],[.12,.72,.12],P.paleWood);b.box([x,1.0,z],[.68,.48,.48],P.silk);
 for(let i=0;i<6;i++)b.box([x,1.0,z-.25],[.6,.035,.03],P.darkWood,[0,0,0]);
 b.box([x,1.0,z+.255],[.62,.42,.025],P.glass);
 b.box([x,1.28,z],[.8,.08,.6],P.lightStone);b.box([x,1.4,z],[.86,.08,.66],P.steel);
 for(const dz of [-.19,.19])b.rod([x-.46,0,z+dz],[x-.46,1.3,z+dz],.04,P.wood,5);
 b.rod([x-.46,1.34,z-.19],[x+.46,1.34,z-.19],.04,P.wood,5);
 const rx=x+.72,rz=z+.12;
 b.rod([rx,0,rz],[rx,1.1,rz],.045,P.iron,6);b.part(new T.CylinderGeometry(.15,.12,.42,14),P.steel,[rx,1.3,rz]);b.part(new T.TorusGeometry(.16,.025,5,16),P.gold,[rx,1.52,rz],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.18,.14,.16,14),P.glass,[rx,1.11,rz]);b.box([rx,.34,rz+.1],[.12,.22,.03],P.silk);b.box([rx,.34,rz+.12],[.04,.1,.02],P.red);
 const ax=x+.72,az=z-.48;
 b.rod([ax,0,az],[ax,1.9,az],.035,P.steel,5);b.rod([ax-.36,1.86,az],[ax+.36,1.86,az],.025,P.steel,5);b.ell([ax,1.92,az],[.09,.09,.09],P.iron,7);
 for(let i=0;i<3;i++){const a=i*TAU/3;b.rod([ax,1.9,az],[ax+Math.cos(a)*.25,1.9,az+Math.sin(a)*.25],.018,P.steel,4);b.ell([ax+Math.cos(a)*.28,1.9,az+Math.sin(a)*.28],[.09,.06,.09],P.gold,7)}
 b.box([x-.62,.95,z],[.04,.75,.24],P.silk);b.box([x-.65,.95,z],[.02,.58,.13],P.steel);b.box([x-.665,.96,z],[.02,.36,.03],P.red);
 b.rod([x+.68,1.22,z+.25],[x+.82,1.38,z+.36],.03,P.steel,5);b.ell([x+.84,1.4,z+.38],[.08,.08,.08],P.lampCyan,7);
 for(let i=0;i<3;i++){b.rod([x-1.0+i*.85,0,z+.55],[x-1.0+i*.85,.42,z+.55],.035,P.wood,5);b.rod([x-1.0+i*.85,.34,z+.55],[x-.85+i*.85,.34,z+.55],.025,P.wood,4)}
}));
 add("cloud","radar",14,"143 · 云端雷达站：停机位引导线、编号牌、轮挡、地锚、反光道钉与减速带",((b,P)=>{
 for(let i=0;i<7;i++)b.box([0,.345,-2.62+i*.13],[3.9,.03,.1],i%2?P.silk:P.lamp);
 for(const sx of [-1,1]){b.box([sx*1.7,.34,-2.15],[.09,.03,1.15],P.lampCyan);b.box([sx*1.92,.34,-2.15],[.07,.03,1.15],P.lamp)}
 for(let i=0;i<5;i++)b.ell([-2.56+i*1.28,.38,2.42],[.055,.045,.095],P.gold,6);
 b.rod([2.45,.34,-2.45],[2.45,.95,-2.45],.035,P.steel,5);b.box([2.45,1.15,-2.45],[.78,.48,.07],P.iron);b.box([2.45,1.15,-2.5],[.68,.36,.025],P.silk);b.box([2.45,1.18,-2.52],[.32,.25,.015],P.black);
 for(const [x,z] of [[-1.05,-2.28],[.5,-2.28]]){b.box([x,.46,z],[.24,.18,.34],P.red);b.box([x,.46,z+.22],[.34,.18,.12],P.red);b.box([x,.48,z+.1],[.4,.12,.08],P.iron)}
 for(const [x,z] of [[-2.4,.1],[2.5,.05],[-2.2,-1.0],[2.2,-.85],[2.75,-1.7]]){b.box([x,.37,z],[.42,.11,.42],P.darkStone);b.part(new T.TorusGeometry(.13,.035,5,14),P.steel,[x,.5,z]);b.rod([x,.44,z],[x,.6,z],.035,P.iron,5)}
 b.box([0,.36,-2.38],[2.3,.06,.26],P.rubber);for(let i=0;i<6;i++)b.box([-.9+i*.36,.4,-2.38],[.18,.035,.2],P.gold);
 b.rod([2.0,.34,-2.7],[2.0,1.2,-2.7],.03,P.steel,5);b.box([2.0,1.26,-2.7],[.45,.28,.035],P.lampRed);b.box([2.0,1.26,-2.73],[.27,.18,.015],P.silk);
}));
 add("cloud","radar",14,"144 · 云端雷达站：太阳能板阵列、电池柜、逆变器、电缆桥架与防雷接地",((b,P)=>{
 const x=4.55,z=-2.65;
 for(const [dx,dz] of [[-.85,-.55],[.2,-.55],[-.85,.4],[.2,.4]]){
  for(const sx of [-1,1])b.rod([x+dx+sx*.5,0,z+dz-.2],[x+dx+sx*.5,.55,z+dz-.2],.035,P.steel,5);
  b.box([x+dx,.7,z+dz],[1.25,.09,.78],P.iron,[.42,0,0]);b.box([x+dx,.74,z+dz],[1.12,.045,.64],P.glass,[.42,0,0]);
  for(let i=-1;i<=1;i++)b.box([x+dx+i*.3,.78,z+dz],[.035,.03,.66],P.steel,[.42,0,0]);
  for(let i=-1;i<=1;i++)b.box([x+dx,.785,z+dz+i*.17],[1.14,.025,.025],P.gold,[.42,0,0]);
 }
 b.box([x+1.1,.66,z+.1],[.72,1.12,.92],P.silk);b.box([x+1.1,1.24,z+.1],[.78,.08,.98],P.iron);
 for(let i=0;i<3;i++)b.box([x+1.1,.35+i*.28,z+.58],[.5,.03,.03],P.darkWood);
 b.box([x+1.11,1.0,z+.59],[.22,.16,.03],P.lampCyan);b.box([x+1.11,1.0,z+.61],[.14,.05,.02],P.steel);
 b.pipe([[x+.4,.55,z+.1],[x+.62,.45,z+.15],[x+.82,.45,z+.2],[x+1.04,.55,z+.42]],.045,P.iron,6,10);
 b.box([x+.2,.12,z+.3],[2.7,.08,.22],P.steel);for(let i=0;i<5;i++)b.box([x-.9+i*.52,.2,z+.3],[.22,.05,.3],P.iron);
 b.rod([x+1.25,0,z-.5],[x+1.25,1.7,z-.5],.03,P.steel,5);b.rod([x+1.25,1.68,z-.8],[x+1.25,1.68,z-.2],.025,P.steel,5);
 for(let i=0;i<2;i++)b.rod([x+1.25,1.52-i*.25,z-.6+i*.2],[x+1.25,1.87,z-.65+i*.25],.035,P.gold,6);
}));
 add("cloud","radar",14,"145 · 云端雷达站：储罐围堰、泡沫炮、灭火器、消防沙箱与警示柱",((b,P)=>{
 for(const x of [-3.35,-.82]){b.box([x,.44,0],[.16,.28,4.25],P.concrete);b.box([x,.44,0],[.22,.05,4.25],P.gold)}
 for(const z of [-2.06,2.06]){b.box([-2.1,.44,z],[2.72,.28,.16],P.concrete);b.box([-2.1,.44,z],[2.72,.05,.22],P.gold)}
 b.box([-.82,.44,.5],[.18,.1,.48],P.iron);b.box([-.82,.44,1.0],[.18,.1,.5],P.steel);
 b.box([-2.1,.3,2.0],[1.9,.08,.2],P.darkStone);
 const fx=-.35,fz=2.72;
 b.rod([fx,0,fz],[fx,.45,fz],.09,P.red,7);b.box([fx,.52,fz],[.34,.2,.34],P.red);
 b.pipe([[fx,.65,fz],[fx-.18,.95,fz-.1],[fx-.25,1.26,fz-.32],[fx-.25,1.28,fz-.56]],.055,P.steel,7,10);
 b.rod([fx-.25,1.28,fz-.56],[fx-.25,1.18,fz-.72],.08,P.iron,7);b.part(new T.TorusGeometry(.11,.035,5,14),P.gold,[fx-.25,1.16,fz-.74],[0,0,0]);
 for(const [x,z] of [[-.15,2.5],[.3,2.5]]){
  const y=.22;b.part(new T.CylinderGeometry(.13,.13,.46,14),P.red,[x,.45,z]);b.part(new T.TorusGeometry(.145,.026,5,14),P.steel,[x,.46,z],[PI/2,0,0]);
  b.rod([x,.68,z],[x,.78,z],.04,P.darkWood,6);b.rod([x,.78,z],[x+.16,.82,z],.04,P.darkWood,5);b.box([x+.16,.79,z],[.26,.06,.1],P.darkWood);
 }
 b.box([1.2,.55,2.62],[.72,.42,.42],P.darkWood);b.box([1.2,.78,2.62],[.78,.06,.48],P.paleWood);b.box([1.2,.8,2.62],[.62,.04,.3],P.straw);
 for(const x of [-3.25,-.95]){b.rod([x,0,2.4],[x,.9,2.4],.055,P.iron,6);b.rod([x,0,2.4],[x,.9,2.4],.08,P.gold,6);b.ell([x,.94,2.4],[.1,.1,.1],P.lampRed,6);b.box([x,.35,2.4],[.26,.55,.26],P.gold)}
}));
 add("cloud","radar",14,"146 · 云端雷达站：高空气象气球、氦气瓶组、系留绞盘、充气管、回收网与探空仪",((b,P)=>{
 const x=-3.55,z=-3.1;
 b.box([x,.25,z],[1.6,.18,1.1],P.concrete);
 for(const [dx,dz] of [[-.62,-.3],[-.62,.3],[-.28,-.3],[-.28,.3]]){
  b.rod([x+dx,.18,z+dz],[x+dx,.18+.78,z+dz],.13,P.steel,10,.13);
  b.ell([x+dx,.98,z+dz],[.09,.1,.09],P.iron,7);b.part(new T.TorusGeometry(.14,.025,5,12),P.bronze,[x+dx,.86,z+dz],[PI/2,0,0]);
 }
 b.rod([x+.35,0,z],[x+.35,.45,z],.22,P.darkStone,10);b.rod([x+.35,.38,z],[x+.35,.78,z],.28,P.steel,12,.24);
 b.part(new T.TorusGeometry(.27,.04,5,18),P.iron,[x+.35,.72,z],[0,PI/2,0]);
 b.rod([x+.35,.72,z],[x+.82,.72,z],.035,P.steel,6);b.ell([x+.86,.72,z],[.11,.1,.09],P.wood,7);
 b.pipe([[x+.3,.5,z],[x+.6,.65,z+.15],[x+.8,.95,z+.25],[x+.9,1.7,z+.25]],.045,P.silk,6,10);
 const bx=x+.1,by=4.35,bz=z+.4;
 b.ell([bx,by,bz],[.72,.86,.72],P.silk,16);b.ell([bx-.18,by+.2,bz-.14],[.55,.62,.5],P.lightStone,14);
 for(const [dx,dz] of [[0,.66],[-.5,-.35],[.5,-.35]])b.facet([[bx+dx*.32,by-.76,bz+dz*.32],[bx+dx,by-1.28,bz+dz],[bx+dx*.45,by-.8,bz+dz*.45]],P.red);
 b.rod([bx,by-.86,bz],[bx,by-1.72,bz],.016,P.straw,5);b.box([bx,by-1.82,bz],[.17,.22,.17],P.gold);b.box([bx-.12,by-1.85,bz],[.04,.18,.04],P.orange);
 b.rod([bx+.05,by-1.68,bz],[bx+.36,by-2.12,bz+.3],.018,P.steel,4);
 for(const dx of [-.8,.8]){b.rod([x+dx,0,z+-.35],[x+dx,1.25,z+-.35],.045,P.wood,6);b.rod([x-.8,1.15,z-.35],[x+.8,1.15,z-.35],.035,P.wood,5)}
 b.rod([x-.8,1.15,z+.35],[x+.8,1.15,z+.35],.035,P.wood,5);
 b.box([x+.7,.53,z-.25],[.5,.36,.38],P.paleWood);b.box([x+.7,.54,z-.45],[.42,.22,.03],P.glass);
}));
 add("cloud","radar",14,"147 · 云端雷达站：无人机机库、停机坪、充电柜、备件架、巡检无人机与风向标",((b,P)=>{
 const x=4.5,z=3.15;
 b.box([x,.2,z],[2.5,.3,2.2],P.concrete);
 for(const dx of [-1.15,1.15])for(const dz of [-1.0,1.0]){b.rod([x+dx,0,z+dz],[x+dx,1.72,z+dz],.055,P.steel,6);b.box([x+dx,.14,z+dz],[.32,.25,.32],P.darkStone)}
 b.facet([[x-1.35,1.72,z-1.2],[x+1.35,1.72,z-1.2],[x+.9,2.28,z-.6],[x-.9,2.28,z-.6]],P.silk);
 b.facet([[x-1.35,1.72,z+1.2],[x+1.35,1.72,z+1.2],[x+.9,2.28,z+.6],[x-.9,2.28,z+.6]],P.iron);
 b.facet([[x-1.35,1.72,z-1.2],[x-1.35,1.72,z+1.2],[x-.9,2.28,z+.6],[x-.9,2.28,z-.6]],P.steel);
 b.facet([[x+1.35,1.72,z-1.2],[x+1.35,1.72,z+1.2],[x+.9,2.28,z+.6],[x+.9,2.28,z-.6]],P.darkStone);
 b.box([x-.2,.34,z],[1.2,.045,1.2],P.darkStone);b.part(new T.TorusGeometry(.52,.035,5,24),P.gold,[x-.2,.38,z],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.2,.025,5,16),P.lampCyan,[x-.2,.385,z],[PI/2,0,0]);
 b.box([x+1.0,.85,z-.45],[.4,1.05,.65],P.silk);b.box([x+1.0,1.4,z-.45],[.46,.08,.7],P.iron);
 b.box([x+1.0,1.1,z-.1],[.3,.24,.03],P.lampCyan);b.box([x+1.0,.55,z-.1],[.3,.03,.03],P.darkWood);
 b.box([x+.86,.76,z+.55],[.6,.06,.09],P.darkWood);for(let i=0;i<3;i++){b.box([x+.86,.88+i*.23,z+.55],[.54,.05,.09],P.wood);b.ell([x+.86,.93+i*.23,z+.55],[.22,.09,.07],P.iron,6)}
 b.pipe([[x+1.0,.35,z+.1],[x+.72,.48,z+.3],[x+.5,.42,z+.5],[x+.1,.36,z+.55]],.035,P.iron,6,10);
 const dx=x-.25,dz=z+.05,dy=.62;
 for(let i=0;i<4;i++){const a=i*PI/2+.4;b.rod([dx,dy,dz],[dx+Math.cos(a)*.55,dy,dz+Math.sin(a)*.55],.035,P.iron,5);b.part(new T.TorusGeometry(.24,.028,5,18),P.steel,[dx+Math.cos(a)*.55,dy+.05,dz+Math.sin(a)*.55],[PI/2,0,0]);b.ell([dx+Math.cos(a)*.55,dy+.05,dz+Math.sin(a)*.55],[.09,.06,.09],P.lampCyan,7)}
 b.ell([dx,dy,dz],[.21,.11,.28],P.darkStone,10);b.rod([dx-.28,dy,dz],[dx+.28,dy,dz],.04,P.steel,6);b.ell([dx+.03,dy-.12,dz+.08],[.08,.08,.08],P.gold,7);b.ell([dx+.02,dy-.18,dz+.12],[.055,.055,.055],P.black,6);
 const vx=x-.6,vz=z-1.25;
 b.rod([vx,0,vz],[vx,1.95,vz],.035,P.steel,5);b.rod([vx-.55,1.92,vz],[vx+.55,1.92,vz],.025,P.steel,5);
 b.facet([[vx-.5,1.9,vz],[vx-.12,1.9,vz],[vx-.5,1.68,vz]],P.orange);b.facet([[vx+.5,1.9,vz],[vx+.12,1.9,vz],[vx+.5,1.68,vz]],P.silk);
 b.rod([vx-.4,1.9,vz],[vx,1.94,vz],.018,P.steel,4);b.rod([vx+.4,1.9,vz],[vx,1.94,vz],.018,P.steel,4);b.ell([vx,1.96,vz],[.055,.055,.055],P.gold,6);
}));
 add("snow","chalet",14,"148 · 雪谷木屋：冰灯石径、迎宾雪牌、雪桩、红果花环与庭院灯",((b,P)=>{
 for(let i=0;i<8;i++)b.box([0,.09,3.65+i*.32],[1.55,.1,.28],i%2?P.lightStone:P.stone);
 for(const sx of [-1,1]){
  for(const z of [3.75,4.55,5.35]){
   b.rod([sx*1.2,0,z],[sx*1.2,.34,z],.12,P.snow,8,.1);b.rod([sx*1.2,.34,z],[sx*1.2,.68,z],.14,P.ice,8,.11);
   b.box([sx*1.2,.58,z],[.24,.2,.24],P.ice);b.ell([sx*1.2,.59,z],[.075,.11,.075],P.lamp,7);
   b.ell([sx*1.2,.74,z],[.17,.06,.17],P.snow,8);
   for(let i=0;i<4;i++)b.rod([sx*1.2,.36+i*.08,z],[sx*1.2,.36+i*.08,z-.26],.012,P.iron,4);
  }
  for(let i=0;i<4;i++)b.ell([sx*1.4,.07,3.8+i*.42],[.24,.08,.2],P.snow,7);
 }
 const px=2.05,pz=3.7;
 b.rod([px,0,pz],[px,1.35,pz],.065,P.darkWood,6);b.box([px,1.25,pz],[1.0,.55,.08],P.silk,[0,-.2,0]);b.box([px,1.25,pz-.045],[.92,.47,.045],P.wood,[0,-.2,0]);
 b.box([px-.24,1.32,pz-.08],[.16,.36,.03],P.red);b.box([px+.02,1.32,pz-.08],[.3,.1,.03],P.red);b.box([px+.02,1.32,pz-.08],[.1,.3,.03],P.red);
 b.part(new T.TorusGeometry(.28,.06,6,16),P.green,[px,1.42,pz-.1]);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.ell([px+Math.cos(a)*.27,1.42+Math.sin(a)*.27,pz-.12],[.055,.055,.04],i%2?P.red:P.gold,6)}
 b.box([px-.65,.12,pz+.3],[.42,.24,.38],P.darkWood);b.ell([px-.65,.32,pz+.3],[.22,.14,.22],P.snow,8);
 b.rod([2.1,0,4.65],[2.1,2.05,4.65],.045,P.iron,6);b.rod([2.1,1.95,4.65],[2.45,2.05,4.65],.035,P.iron,5);
 b.box([2.45,2.05,4.65],[.28,.2,.28],P.iron);b.ell([2.45,1.94,4.65],[.11,.11,.11],P.lamp,7);b.ell([2.45,2.19,4.65],[.2,.07,.2],P.snow,7);
}));
 add("snow","chalet",14,"149 · 雪谷木屋：工具棚、滑雪板架、雪鞋、登山包、冰镐、探杆与冰灯",((b,P)=>{
 const x=5.35,z=-2.75;
 b.box([x,.36,z],[1.75,.7,1.5],P.darkStone);b.box([x,.78,z],[1.62,.16,1.38],P.wood);
 for(const dx of [-.72,.72])for(const dz of [-.58,.58])b.rod([x+dx,.85,z+dz],[x+dx,2.05,z+dz],.075,P.darkWood,6);
 for(const s of [-1,1]){
  b.facet([[x-1.0,2.0,z+s*.85],[x+1.0,2.0,z+s*.85],[x+.3,2.61,z+s*.35],[x-.3,2.61,z+s*.35]],P.wood);
  b.facet([[x+s*.95,2.0,z-.8],[x+s*.95,2.0,z+.8],[x+s*.28,2.61,z+.4],[x+s*.28,2.61,z-.4]],P.darkWood);
 }
 b.box([x,2.63,z],[.75,.1,.75],P.snow);b.box([x,2.12,z+ .7],[1.44,.1,.12],P.paleWood);
 b.box([x-.3,1.24,z-.7],[.22,1.0,.75],P.darkWood,[0,.15,0]);b.rod([x-.02,1.24,z-.75],[x+.05,1.24,z-.75],.025,P.gold,5);
 b.box([x+.42,.98,z+.71],[.6,.35,.05],P.glass);
 for(const dx of [-.25,.28]){b.box([x+.8,.32,z+1.45+dx*.2],[.32,.12,1.7],P.deepRed,[.22,0,0]);b.box([x+.8,.8,z+1.6+dx*.2],[.04,.09,.05],P.steel,[.22,0,0])}
 for(const [dx,dz] of [[-1.15,.1],[-1.3,-.2]]){
  b.part(new T.TorusGeometry(.24,.055,5,16),P.wood,[x+dx,.78,z+dz],[.4,.3,0]);b.ell([x+dx,.78,z+dz],[.18,.18,.05],P.straw,8);
  b.part(new T.TorusGeometry(.11,.08,5,12),P.straw,[x+dx,.84,z+dz]);
  for(let i=0;i<7;i++){const a=i*TAU/7;b.rod([x+dx,.85,z+dz],[x+dx+Math.cos(a)*.26,.85,z+dz+Math.sin(a)*.2],.012,P.straw,4)}
 }
 b.ell([1.9,.4,-3.15],[.44,.55,.32],P.barnRed,12);b.box([1.9,.58,-3.45],[.58,.5,.16],P.wood,[.12,0,0]);b.box([1.9,.34,-3.15],[.6,.18,.5],P.darkStone);
 b.rod([1.9,.86,-3.15],[1.9,.95,-3.15],.07,P.straw,6);b.rod([1.9,1.1,-3.2],[1.9,1.62,-3.32],.018,P.steel,5);
 b.rod([1.9,1.61,-3.32],[1.78,1.5,-3.45],.028,P.steel,6);b.rod([1.9,1.61,-3.32],[2.02,1.52,-3.4],.028,P.steel,6);
 b.rod([2.15,0,-3.45],[2.15,1.25,-3.45],.022,P.steel,5);for(const y of [1.15,1.25])b.part(new T.TorusGeometry(.06,.02,5,10),P.gold,[2.15,y,-3.45],[PI/2,0,0]);
}));
 add("snow","chalet",14,"150 · 雪谷木屋：石围温泉池、热水蒸汽、木桶、木栈道、冰灯与木勺",((b,P)=>{
 const x=-4.2,z=3.85;
 for(let i=0;i<16;i++){
  const a=i*TAU/16,rx=1.45+Math.sin(i*2.1)*.12,rz=1.15+Math.cos(i*1.7)*.1;
  b.ell([x+Math.cos(a)*rx,.15,z+Math.sin(a)*rz],[.31,.24,.27],i%3?P.darkStone:P.stone,8);
  if(i%2===0)b.ell([x+Math.cos(a)*rx,.34,z+Math.sin(a)*rz],[.26,.09,.22],P.snow,7);
 }
 b.ell([x,.19,z],[1.34,.08,1.02],P.water,18);b.ell([x,.23,z],[1.22,.02,.92],P.deepIce,14);
 for(let i=0;i<5;i++)b.part(new T.TorusGeometry(.22+i*.1,.025,5,18),P.silk,[x+.25-i*.1,.25,z-.15+i*.06],[PI/2,0,0]);
 for(const [dx,dy,dz,r] of [[-.2,.75,.1,.28],[.25,1.1,.15,.34],[.7,1.48,.05,.42],[1.1,1.9,-.1,.5]]){b.ell([x+dx,.55+dy,z+dz],[r*.9,r,r*.8],P.silk,9);b.ell([x+dx-.1,.62+dy,z+dz],[r*.55,r*.7,r*.52],P.lightStone,8)}
 for(const [px,pz] of [[x+1.25,z+1.05],[x+1.65,z+1.25],[x+1.2,z+1.55]]){
  b.rod([px,.42,pz],[px-.25,.42,pz],.055,P.iron,6);b.part(new T.CylinderGeometry(.19,.16,.3,12),P.paleWood,[px-.47,.27,pz]);b.part(new T.TorusGeometry(.2,.025,5,14),P.iron,[px-.47,.36,pz],[PI/2,0,0]);
 }
 for(const dz of [-.45,0,.45])b.box([x+1.75,.18,z+dz],[1.2,.09,.36],P.wood);
 for(const [dx,dz] of [[-1.65,.2],[-1.35,1.1]]){
  b.rod([x+dx,.1,z+dz],[x+dx,.58,z+dz],.11,P.ice,8);b.box([x+dx,.56,z+dz],[.28,.3,.28],P.ice);b.ell([x+dx,.57,z+dz],[.085,.13,.085],P.lamp,7);b.ell([x+dx,.74,z+dz],[.2,.06,.2],P.snow,8);
 }
 b.rod([x+1.15,.48,z+1.7],[x+2.0,.7,z+1.85],.025,P.wood,6);b.ell([x+.98,.48,z+1.65],[.13,.08,.16],P.paleWood,7);
}));
 add("snow","chalet",14,"151 · 雪谷木屋：赤狐、雪兔、红松鼠、猫头鹰、鸟屋与雪地爪印",((b,P)=>{
 const fx=3.55,fz=4.15;
 b.ell([fx,.32,fz],[.32,.22,.5],P.orange,9);b.ell([fx,.48,fz+.22],[.21,.19,.22],P.orange,9);
 for(const s of [-1,1]){b.facet([[fx+s*.1,.6,fz+.2],[fx+s*.19,.78,fz+.24],[fx+s*.22,.6,fz+.28]],P.deepRed);b.rod([fx+s*.2,.26,fz-.2],[fx+s*.22,.08,fz-.42],.07,P.darkWood,5)}
 b.ell([fx,.47,fz-.48],[.16,.17,.28],P.orange,8);b.ell([fx,.48,fz-.68],[.13,.15,.13],P.silk,8);
 b.ell([fx,.53,fz+.4],[.12,.1,.14],P.silk,7);b.ell([fx-.08,.56,fz+.45],[.035,.035,.035],P.black,5);b.ell([fx+.04,.56,fz+.45],[.035,.035,.035],P.black,5);
 for(const s of [-1,1])for(const z of [-.26,.15])b.rod([fx+s*.2,.22,fz+z],[fx+s*.2,.06,fz+z+.04],.045,P.darkWood,5);
 for(const [rx,rz] of [[-2.6,4.55],[-1.9,4.85]]){
  b.ell([rx,.19,rz],[.19,.18,.27],P.lightStone,8);b.ell([rx,.34,rz+.15],[.16,.15,.17],P.silk,8);
  for(const s of [-1,1]){b.facet([[rx+s*.05,.42,rz+.14],[rx+s*.08,.66,rz+.1],[rx+s*.14,.44,rz+.2]],P.silk);b.ell([rx+s*.07,.38,rz+.27],[.03,.03,.03],P.black,5)}
  b.ell([rx,.26,rz-.25],[.09,.09,.09],P.silk,7);for(const s of [-1,1])b.rod([rx+s*.1,.1,rz-.18],[rx+s*.14,.3,rz-.3],.03,P.silk,5);
 }
 const tx=-4.65,tz=-1.65;
 b.ell([tx+.28,3.55,tz+.2],[.16,.21,.19],P.sandDark,8);b.ell([tx+.28,3.8,tz+.2],[.15,.16,.16],P.sandDark,8);
 for(const s of [-1,1]){b.ell([tx+.28+s*.1,3.97,tz+.2],[.055,.075,.055],P.sandDark,6);b.ell([tx+.28+s*.07,4.06,tz+.2],[.025,.025,.025],P.black,5)}
 b.ell([tx+.28,3.64,tz+.34],[.12,.13,.05],P.paleWood,7);b.pipe([[tx+.35,3.35,tz-.1],[tx+.55,3.1,tz-.04],[tx+.45,2.75,tz-.3],[tx+.25,2.65,tz-.18]],.085,P.darkWood,6,10);
 b.part(new T.ConeGeometry(.26,.3,8),P.darkWood,[tx+.25,3.2,tz+.38],[0,0,.15]);b.box([tx+.25,3.06,tz+.38],[.28,.06,.28],P.snow);
 const ox=-2.3,oy=6.52,oz=-1.85;
 b.ell([ox,oy,oz],[.2,.25,.19],P.sandDark,9);b.ell([ox,oy+.18,oz],[.18,.18,.18],P.sandDark,8);
 for(const s of [-1,1]){b.ell([ox+s*.07,oy+.25,oz+.13],[.045,.05,.03],P.lamp,6);b.facet([[ox+s*.12,oy+.14,oz+.1],[ox+s*.24,oy+.19,oz+.12],[ox+s*.13,oy+.21,oz+.18]],P.darkStone)}
 b.box([ox,oy-.03,oz+.16],[.08,.12,.05],P.gold);for(const s of [-1,1])b.ell([ox+s*.15,oy-.02,oz],[.15,.19,.14],P.wood,7);
 b.rod([ox+.2,.45,oz], [ox+.2,2.1,oz],.06,P.wood,6);b.box([ox+.2,2.55,oz],[.55,.46,.5],P.paleWood);b.box([ox+.2,2.72,oz],[.35,.18,.35],P.glass);
 b.facet([[ox-.18,2.82,oz-.38],[ox+.58,2.82,oz-.38],[ox+.2,3.2,oz-.5]],P.darkStone);b.facet([[ox-.18,2.82,oz+.38],[ox+.58,2.82,oz+.38],[ox+.2,3.2,oz+.5]],P.darkStone);
 b.facet([[ox-.18,2.82,oz-.38],[ox-.18,2.82,oz+.38],[ox+.2,3.2,oz+.5],[ox+.2,3.2,oz-.5]],P.barnRed);b.facet([[ox+.58,2.82,oz-.38],[ox+.58,2.82,oz+.38],[ox+.2,3.2,oz+.5],[ox+.2,3.2,oz-.5]],P.barnRed);
 b.rod([ox+.2,2.55,oz],[ox+.2,2.57,oz-.24],.03,P.wood,5);
 for(let i=0;i<4;i++)b.ell([fx-.8+i*.2,.06,fz-.1-i*.22],[.055,.022,.07],P.sandDark,5);
}));
 add("snow","chalet",14,"152 · 雪谷木屋：冰封溪流、雪岸、踏石、木拱桥、冰凌、芦苇与树挂",((b,P)=>{
 const z=-4.2;
 for(let i=0;i<11;i++)b.box([-2.8+i*.67,.035,z+Math.sin(i*1.3)*.22],[.55,.045,.85],P.ice);
 for(let i=0;i<7;i++)b.box([-2.6+i*.85,.04,z-.62],[.6,.045,.25],P.deepIce);
 for(const s of [-1,1])for(let i=0;i<12;i++){const x=-3.35+i*.6;b.ell([x,.09,z+s*.6],[.45,.18,.28],P.snow,8);if(i%2===0)b.ell([x+.18,.17,z+s*.75],[.3,.11,.2],P.silk,7)}
 for(const [dx,dz] of [[-1.8,.25],[-.55,-.2],[.55,.28],[1.8,-.1]]){b.ell([-2.0+dx,.11,z+dz],[.27,.16,.2],P.darkStone,8);b.ell([-2.0+dx,.24,z+dz],[.18,.06,.13],P.snow,7)}
 for(const x of [.2,.75,1.3])b.rod([x,.18,z-.7],[x,.46,z+.75],.035,P.darkWood,5);
 for(let i=0;i<5;i++)b.box([.75,.48+i*.07,z-.65+i*.31],[1.25,.07,.28],i%2?P.paleWood:P.wood);
 for(const s of [-1,1]){b.box([.75+s*.62,.85,z],[.06,.07,1.65],P.darkWood);for(const dz of [-.7,.7])b.rod([.75+s*.62,.1,z+dz],[.75+s*.62,.86,z+dz],.035,P.darkWood,5)}
 for(const [x,zz] of [[-2.7,z+.35],[-2.9,z-.25],[-2.18,z-.52],[-.8,z+.42]]){
  for(let i=0;i<4;i++){const a=i*1.5;b.rod([x,.04,zz],[x+Math.cos(a)*.08,.62+((i%2)*.24),zz+Math.sin(a)*.18],.012,P.straw,4);if(i%2===0)b.rod([x+Math.cos(a)*.08,.85,zz+Math.sin(a)*.18],[x+Math.cos(a)*.13,.98,zz+Math.sin(a)*.25],.045,P.wood,5)}
 }
 const tx=3.15,tz=-4.35;
 b.rod([tx,0,tz],[tx,2.25,tz],.075,P.darkWood,6);for(const [a,y] of [[.2,1.2],[2.0,1.45],[3.5,1.85]])b.rod([tx,y,tz],[tx+Math.cos(a)*.7,y+.15,tz+Math.sin(a)*.4],.045,P.darkWood,5);
 for(let i=0;i<7;i++){const a=i*2.2;b.rod([tx+Math.cos(a)*.45,1.62+((i%3)*.18),tz+Math.sin(a)*.25],[tx+Math.cos(a)*.45,1.25,tz+Math.sin(a)*.25],.028,P.ice,5,.004)}
 for(const s of [-1,1])b.ell([tx+s*.35,.08,tz+.4],[.18,.1,.15],P.snow,7);
}));
 add("snow","chalet",14,"153 · 雪谷木屋：雪乡栅栏、邮筒、路牌、暖光路灯、雪堆、车辙与木桶信箱",((b,P)=>{
 for(let i=0;i<9;i++){const x=2.75+i*.42;b.rod([x,0,4.45],[x,1.05,4.45],.07,P.wood,6,.06);b.ell([x,1.12,4.45],[.12,.08,.12],P.snow,6)}
 for(const y of [.35,.8])b.box([4.43,y,4.45],[3.65,.09,.11],P.paleWood);
 const mx=2.55,mz=3.65;
 b.rod([mx,0,mz],[mx,1.0,mz],.06,P.wood,6);b.box([mx,.88,mz],[.42,.26,.65],P.red);b.box([mx,.95,mz-.37],[.36,.18,.06],P.silk);b.rod([mx,.88,mz+.34],[mx,.88,mz+.55],.03,P.steel,5);
 b.box([mx+.02,1.02,mz+.26],[.3,.22,.04],P.gold);b.box([mx+.02,1.02,mz+.28],[.1,.15,.02],P.red);b.box([mx+.02,1.02,mz+.28],[.18,.07,.02],P.red);
 const sx=-2.65,sz=4.85;
 b.rod([sx,0,sz],[sx,2.1,sz],.06,P.wood,6);
 for(const [y,ww,mi] of [[1.94,1.15,P.paleWood],[1.6,.93,P.wood]]){b.box([sx,y,sz],[ww,.42,.065],mi,[0,.25,0]);b.box([sx,y,sz+.045],[ww*.82,.28,.035],P.silk,[0,.25,0]);
  for(let i=0;i<2;i++){b.box([sx-.16+i*.32,y,sz+.07],[.13,.16,.02],P.red,[0,.25,0]);b.rod([sx+i*.3,y,sz+.08],[sx+i*.3,y+.14,sz+.1],.025,P.darkWood,4);}
 }
 b.part(new T.ConeGeometry(.14,.3,10),P.snow,[sx,2.14,sz]);
 for(const [lx,lz,lh] of [[-1.5,5.25,2.7],[6.1,3.85,2.35]]){
  b.rod([lx,0,lz],[lx,lh,lz],.055,P.iron,6);b.rod([lx,lh-.12,lz],[lx+.4,lh,lz],.035,P.steel,5);b.box([lx+.4,lh-.2,lz],[.27,.23,.27],P.iron);b.ell([lx+.4,lh-.3,lz],[.11,.11,.11],P.lamp,7);b.ell([lx+.4,lh-.03,lz],[.19,.07,.19],P.snow,7);
 }
 for(let i=0;i<8;i++){const x=-1.3+i*.36;b.ell([x,.04,4.05+(i%2)*.28],[.18,.045,.42],P.deepIce,7);}
 for(const [x,z,r] of [[2.7,5.3,.42],[6.6,4.4,.36],[-2.7,3.8,.3]])b.ell([x,.16,z],[r,.24,r*.8],P.snow,8);
 b.part(new T.CylinderGeometry(.24,.21,.45,12),P.paleWood,[-2.4,.24,3.65]);b.part(new T.TorusGeometry(.25,.03,5,14),P.iron,[-2.4,.25,3.65],[PI/2,0,0]);
}));
 add("snow","chalet",14,"154 · 雪谷木屋：侧墙排烟管、防雪护罩、温度计、冰柱群与雪具挂架",((b,P)=>{
 const x=2.97,z=1.72;
 b.pipe([[x-.25,2.25,z], [x+.15,2.22,z],[x+.22,1.9,z],[x+.22,1.25,z],[x+.3,.82,z+.06]],.13,P.iron,9,12);
 for(const y of [1.35,1.85])b.part(new T.TorusGeometry(.14,.035,5,14),P.steel,[x+.22,y,z],[PI/2,0,0]);
 b.box([x+.3,.75,z+.06],[.42,.2,.36],P.steel);b.ell([x+.29,.4,z+.06],[.22,.16,.24],P.snow,8);
 b.part(new T.CylinderGeometry(.28,.22,.42,12),P.iron,[x+.22,1.02,z+.02]);b.part(new T.TorusGeometry(.29,.035,5,14),P.iron,[x+.22,1.22,z+.02],[PI/2,0,0]);
 for(let i=0;i<5;i++)b.rod([x+.22-.16+i*.08,1.65+(i%2)*.14,z],[x+.22-.16+i*.08,.86+(i%2)*.12,z],.025,P.bronze,5);
 b.box([x-.09,1.42,z],[.05,1.0,.28],P.silk);b.box([x-.12,1.42,z],[.03,.85,.14],P.steel);
 for(let i=0;i<5;i++)b.box([x-.14,1.01+i*.19,z],[.015,.02,.23],P.red);b.ell([x-.145,1.45,z],[.025,.06,.04],P.red,6);
 b.box([x-.2,2.14,z-.45],[.06,.1,.55],P.steel);
 for(let i=0;i<7;i++)b.box([x-.18,2.09,z-.68+i*.08],[.13,.045,.03],P.snow);
 for(let i=0;i<9;i++){const zz=-.75+i*.32;b.rod([x-.05,2.66,zz],[x-.05,2.66-.16-(i%3)*.08,zz],.035,P.ice,5,.005);b.ell([x-.05,2.68,zz],[.05,.04,.055],P.snow,6)}
 const gx=2.95,gz=-1.68;
 b.rod([gx,.86,gz],[gx,.86,gz+.95],.035,P.darkWood,5);
 for(const dz of [-.25,.05,.35]){b.rod([gx,.86,gz+dz],[gx,.25,gz+dz],.035,P.wood,6);b.ell([gx,.24,gz+dz],[.06,.1,.1],P.darkWood,6)}
 b.box([gx+.1,1.08,gz+.28],[.08,.07,.24],P.paleWood);b.box([gx+.13,1.12,gz+.28],[.025,.24,.15],P.steel);
}));
 add("snow","chalet",14,"155 · 雪谷木屋：探险装备、双板滑雪板、雪杖、雪鞋、顶包、冰镐与雪橇犬",((b,P)=>{
 const x=-4.1,z=-3.15;
 b.rod([x-.8,0,z],[x-.5,1.5,z+.05],.045,P.red,6);b.rod([x-.6,0,z+.18],[x-.3,1.52,z+.23],.045,P.lampCyan,6);
 for(const s of [0,.15]){b.box([x-.55+s,.92,z+.09],[.12,.06,.4],P.iron,[0,0,-.25]);b.part(new T.TorusGeometry(.11,.03,5,12),P.steel,[x-.68+s*.6,.28,z+.09],[0,PI/2,0])}
 for(const dz of [-.1,.08,0]){b.rod([x-.18,0,z+dz],[x+.38,1.55,z+.12+dz],.022,P.steel,5);b.part(new T.TorusGeometry(.08,.025,5,12),P.steel,[x+.42,1.49,z+.1+dz],[0,0,.2])}
 for(const [px,pz] of [[x+.34,z-.6],[x+.55,z-.55]]){b.part(new T.TorusGeometry(.23,.045,5,16),P.wood,[px,.78,pz],[.3,.4,0]);b.ell([px,.78,pz],[.18,.18,.05],P.straw,8);
  for(const s of [-1,1]){b.rod([px,.66,pz+s*.1],[px,.18,pz+s*.12],.02,P.straw,4)}
 }
 b.ell([x+.75,.52,z+.45],[.5,.58,.34],P.green,12);b.box([x+.75,.64,z+.72],[.46,.36,.16],P.darkWood);b.box([x+.75,.48,z+.4],[.56,.18,.4],P.iron);
 b.rod([x+.56,1.06,z+.42],[x+.56,1.4,z+.52],.03,P.straw,5);b.rod([x+.95,1.04,z+.42],[x+.95,1.34,z+.46],.03,P.straw,5);
 b.rod([x+.38,.32,z-.2],[x+.58,1.22,z-.28],.035,P.steel,6);b.rod([x+.58,1.22,z-.28],[x+.42,1.18,z-.45],.03,P.steel,5);b.rod([x+.58,1.22,z-.28],[x+.78,1.15,z-.4],.03,P.steel,5);
 for(let i=0;i<2;i++){b.rod([x+.68+i*.12,.1,z-.7],[x+.68+i*.12,1.85,z-.72-i*.05],.015,P.steel,4);b.rod([x+.68+i*.12,1.85,z-.72-i*.05],[x+.78+i*.12,1.92,z-.74-i*.05],.028,P.gold,5)}
 const hx=x+1.6,hz=z-.2;
 b.ell([hx,.35,hz],[.25,.28,.55],P.silk,10);b.ell([hx,.56,hz+.38],[.21,.22,.22],P.silk,9);
 b.facet([[hx-.13,.48,hz+.5],[hx+.13,.48,hz+.5],[hx+.02,.78,hz+.5]],P.silk);b.ell([hx+.02,.58,hz+.58],[.075,.07,.09],P.silk,7);b.ell([hx+.02,.61,hz+.66],[.045,.035,.025],P.black,6);
 for(const s of [-1,1]){b.ell([hx+s*.065,.69,hz+.56],[.04,.09,.04],P.silk,6);b.rod([hx+s*.15,.24,hz+.22],[hx+s*.18,.06,hz+.18],.045,P.silk,5);b.rod([hx+s*.15,.25,hz-.25],[hx+s*.18,.07,hz-.3],.045,P.silk,5)}
 b.pipe([[hx,.42,hz-.48],[hx+.18,.62,hz-.7],[hx+.1,.86,hz-.85]],.045,P.silk,6,9);
 b.rod([hx+.4,.25,hz+.15],[hx+.95,.22,hz+.12],.025,P.straw,5);b.box([hx+.95,.2,hz+.1],[.28,.32,.2],P.barnRed);b.rod([hx+.96,.36,hz+.1],[hx+.96,.55,hz+.1],.02,P.wood,4);
}));
 add("bamboo","bridge",14,"156 · 竹影荷塘：九曲木桥、石墩、水面、荷叶、荷花、锦鲤与涟漪",((b,P)=>{
 const z0=4.1;
 for(const [x,z,y] of [[-2.4,3.9,.18],[-1.7,4.6,.25],[-.8,4.35,.25],[.1,5.05,.25],[1.0,4.55,.25],[1.9,4.9,.25],[2.65,4.3,.2]]){
  b.ell([x,y*.05,z],[.28,.07,.22],P.darkStone,8);b.rod([x,0,z],[x,y,z],.11,P.darkWood,7);
 }
 const pts=[[-2.7,3.85],[-1.7,4.62],[-.8,4.35],[.1,5.05],[1.0,4.55],[1.9,4.9],[2.65,4.3]];
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i],c=pts[i+1],n=3;
  for(let k=0;k<n;k++){
   const u=(k+.5)/n,x=a[0]+(c[0]-a[0])*u,z=a[1]+(c[1]-a[1])*u,ang=Math.atan2(c[1]-a[1],c[0]-a[0]);
   b.box([x,.31,z],[.39,.085,.72],i%2?P.paleWood:P.wood,[0,-ang,0]);
  }
 }
 for(let i=0;i<pts.length;i++){
  const [x,z]=pts[i];if(i===0||i===pts.length-1)continue;
  for(const s of [-1,1]){
   const dx=Math.cos(i*2.3+s)*.34,dz=Math.sin(i*1.7+s)*.34;
   b.rod([x+dx,.28,z+dz],[x+dx,.85,z+dz],.035,P.darkWood,5);b.ell([x+dx,.9,z+dz],[.065,.06,.065],P.gold,6);
  }
 }
 for(const [dx,dz,ang] of [[-1.15,.3,.4],[.45,-.2,-.3],[.65,.55,.6]]){
  const x=.1+dx,z=4.3+dz;
  b.ell([x,.06,z],[.3,.035,.12],P.orange,8);b.facet([[x-.28,.07,z],[x-.45,.07,z-.14],[x-.45,.07,z+.14]],P.silk);
  b.facet([[x-.2,.065,z],[x-.35,.065,z-.1],[x-.35,.065,z+.1]],P.orange);
  b.ell([x+.14,.07,z],[.02,.035,.03],P.black,5);
 }
 for(const [x,z,r] of [[-1.5,4.95,.34],[-.5,3.85,.28],[1.35,5.2,.3],[2.25,4.55,.27],[.65,3.65,.24]]){
  b.ell([x,.06,z],[r,.03,r*.8],P.green,10);b.ell([x+.1,.075,z],[r*.45,.02,r*.35],P.moss,7);
  if(r>.28){b.ell([x-.08,.15,z],[.13,.17,.13],P.blossom,8);b.ell([x-.08,.28,z],[.07,.08,.07],P.blossomLight,7);for(let k=0;k<5;k++){const a=k*TAU/5;b.facet([[x-.08,.12,z],[x-.08+Math.cos(a)*.16,.12,z+Math.sin(a)*.16],[x-.08+Math.cos(a+.3)*.1,.2,z+Math.sin(a+.3)*.1]],P.blossomLight)}}
 }
 for(const [x,z,r] of [[-.2,4.55,.42],[1.15,4.05,.33],[-1.9,4.2,.3]])b.part(new T.TorusGeometry(r,.018,5,22),P.silk,[x,.055,z],[PI/2,0,0]);
 for(const [x,z,r] of [[-2.0,4.35,.28],[-.9,4.8,.24],[1.55,4.1,.26],[2.45,5.2,.22]]){b.ell([x,.055,z],[r,.025,r*.8],P.green,9);b.ell([x+.08,.07,z],[r*.4,.02,r*.3],P.moss,6)}
}));
 add("bamboo","bridge",14,"157 · 竹影茶亭：六角攒尖顶、竹柱、美人靠、茶桌、蒲团、茶具、灯笼与竹帘",((b,P)=>{
 const x=5.0,z=4.25;
 b.rod([x,.05,z],[x,.25,z],2.0,P.darkStone,8,1.9);
 b.rod([x,.25,z],[x,.36,z],1.85,P.paleWood,8,1.72);
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.2,px=x+Math.cos(a)*1.35,pz=z+Math.sin(a)*1.35;
  b.rod([px,.32,pz],[px,.32+2.15,pz],.085,P.bamboo,7,.075);
  b.part(new T.TorusGeometry(.09,.025,5,12),P.straw,[px,1.3,pz],[PI/2,0,0]);
  b.box([px,.95,pz],[.2,.38,.28],P.red,[0,-a,0]);
  b.rod([px,2.38,pz],[x+Math.cos(a)*.35,3.48,z+Math.sin(a)*.35],.045,P.darkWood,5);
 }
 for(const y of [1.55,2.35])b.part(new T.TorusGeometry(1.35,.045,5,28),P.bambooDark,[x,y,z],[PI/2,0,0]);
 b.part(new T.ConeGeometry(1.85,.95,6),P.darkStone,[x,3.25,z]);
 b.part(new T.TorusGeometry(1.0,.035,5,20),P.bambooDark,[x,3.02,z],[PI/2,0,0]);
 b.rod([x,3.7,z],[x,4.18,z],.07,P.gold,7);b.ell([x,4.24,z],[.15,.17,.15],P.gold,8);
 for(let i=0;i<6;i++){const a=i*TAU/6+.2,cx=x+Math.cos(a)*1.6,cz=z+Math.sin(a)*1.6;b.pipe([[cx,2.4,cz],[cx+Math.cos(a)*.25,2.55,cz+Math.sin(a)*.25],[cx+Math.cos(a)*.45,2.85,cz+Math.sin(a)*.45]],.04,P.darkWood,5,7);b.ell([cx+Math.cos(a)*.47,2.93,cz+Math.sin(a)*.47],[.07,.07,.07],P.gold,6)}
 b.box([x,.85,z],[.95,.12,.95],P.darkWood);b.part(new T.CylinderGeometry(.2,.27,.58,10),P.darkWood,[x,.46,z]);
 for(const [dx,dz] of [[-.42,.1],[.25,-.38],[-.02,.44],[.42,.26]]){
  b.part(new T.CylinderGeometry(.21,.25,.09,12),P.straw,[x+dx,.47,z+dz]);b.part(new T.TorusGeometry(.22,.035,5,16),P.red,[x+dx,.52,z+dz],[PI/2,0,0]);
 }
 b.ell([x,.98,z],[.15,.12,.15],P.bamboo,9);b.rod([x+.12,.98,z],[x+.26,1.04,z],.025,P.bamboo,5);b.ell([x+.28,1.05,z],[.045,.035,.035],P.gold,6);
 for(const [dx,dz] of [[-.22,.2],[.22,-.14],[-.28,-.18]]){b.part(new T.CylinderGeometry(.055,.045,.09,10),P.silk,[x+dx,1.0,z+dz]);b.part(new T.TorusGeometry(.06,.018,5,12),P.bamboo,[x+dx,1.02,z+dz],[PI/2,0,0])}
 for(const [lx,lz] of [[x-1.15,z+1.1],[x+1.1,z+1.15]]){b.rod([lx,2.38,lz],[lx,1.96,lz],.022,P.iron,5);b.ell([lx,1.8,lz],[.18,.25,.18],P.lamp,10);b.box([lx,2.02,lz],[.26,.07,.26],P.darkWood);b.rod([lx,1.54,lz],[lx,1.32,lz],.035,P.red,5)}
 for(let i=0;i<7;i++)b.box([x-1.0+i*.33,2.25,z-1.25],[.27,.38,.035],P.silk,[.12,0,0]);
 for(const [dx,dz] of [[.85,-.85],[1.2,.5]]){b.rod([x+dx,.36,z+dz],[x+dx,1.35,z+dz],.035,P.wood,5);b.part(new T.ConeGeometry(.53,.2,10),P.blossomLight,[x+dx,1.47,z+dz]);for(let k=0;k<8;k++)if(k%2===0)b.box([x+dx+Math.cos(k*PI/4)*.28,1.4,z+dz+Math.sin(k*PI/4)*.28],[.1,.03,.28],k%4?P.blossom:P.red,[0,-k*PI/4,0])}
}));
 add("bamboo","bridge",14,"158 · 竹影码头：木栈桥、缆桩、竹筏、竹篙、船灯、鱼篓、系船绳与跳板",((b,P)=>{
 const x=-5.8,z=4.25;
 for(let i=0;i<12;i++)b.box([x,.14,z-1.5+i*.26],[1.1,.08,.22],i%2?P.paleWood:P.wood);
 for(const dx of [-.48,.48]){
  b.rod([x+dx,.08,z-1.6],[x+dx,.52,z-1.6],.07,P.wood,6);
  b.rod([x+dx,.08,z+1.45],[x+dx,.52,z+1.45],.07,P.wood,6);
  b.rod([x+dx,-.2,z-1.4],[x+dx,.02,z+1.2],.14,P.darkWood,7,.12);
 }
 for(const s of [-1,1]){b.rod([x+s*.56,.74,z-1.5],[x+s*.56,.74,z+1.4],.026,P.straw,5);for(const dz of [-1.4,0,1.3])b.rod([x+s*.56,.74,z+dz],[x+s*.56,.12,z+dz],.025,P.wood,5)}
 b.box([x+.3,.08,3.05],[2.05,.14,1.65],P.bambooDark,[0,.2,0]);
 for(let i=0;i<6;i++)b.rod([x-.62+i*.35,.12,3.05],[x-.62+i*.35,.2,3.05],.1,P.bamboo,8);
 for(const dz of [-.5,.5])b.rod([x-.6,.15,3.05+dz],[x+1.1,.15,3.05+dz],.07,P.bambooDark,6);
 b.rod([x+.1,.16,3.25],[x+.7,1.85,3.32],.045,P.darkWood,7);
 b.box([x+.7,.16,2.7],[.42,.32,.52],P.darkWood);b.rod([x+.7,.36,2.7],[x+.7,.8,2.7],.025,P.wood,5);b.ell([x+.7,.86,2.7],[.11,.15,.11],P.lamp,7);
 b.rod([x+.7,.9,2.7],[x+.7,1.12,2.7],.02,P.straw,4);b.rod([x-.45,.58,z+1.42],[-.15,.2,3.0],.03,P.straw,5);
 b.box([-6.75,.25,3.6],[.38,.5,.48],P.wood);b.box([-6.75,.52,3.6],[.42,.06,.52],P.darkWood);
 for(let i=0;i<3;i++)b.ell([-6.75,.62+i*.08,3.6+(i%2)*.06],[.15,.1,.17],P.silk,7);
 b.part(new T.TorusGeometry(.22,.045,5,16),P.bamboo,[-5.2,.45,4.95],[0,.4,0]);b.rod([-5.2,.45,4.95],[-5.2,.45,5.3],.016,P.straw,4);
 b.box([x+.35,.35,z-.9],[.45,.4,.35],P.paleWood);b.rod([x+.35,.58,z-.9],[x+.35,.82,z-.9],.03,P.bambooDark,5);b.rod([x+.35,.82,z-.9],[x+.55,.82,z-.9],.025,P.wood,5);
 b.rod([x+.55,.82,z-.9],[x+.55,.34,z-.9],.02,P.straw,4);b.part(new T.TorusGeometry(.1,.022,5,12),P.straw,[x+.55,.32,z-.9]);
}));
 add("bamboo","bridge",14,"159 · 竹影竹林：毛竹林、竹节环、竹叶簇、竹笋、竹篱、石径、苔石与竹箨",((b,P)=>{
 const base=-3.35;
 for(const px of [-4.9,-5.8,-6.7,-4.2,-3.2,6.4,7.2]){
  const bx=px,by=.05,bz=base+Math.sin(px*1.7)*.42;
  b.rod([bx,0,bz],[bx+.12,4.5+(px%2)*.4,bz+.08],.075,P.bamboo,7,.045);
  for(let k=1;k<7;k++)b.rod([bx+.12*k/7,4.5*k/7,bz+.08*k/7],[bx+.12*k/7+.03,4.5*k/7,bz+.08*k/7+.02],.028,P.bambooDark,7);
  for(let k=0;k<4;k++){const h=2.7+k*.55,a=k*2.3+px;b.rod([bx+.08,h,bz+.05],[bx+.08+Math.cos(a)*.6,h+.15,bz+.05+Math.sin(a)*.6],.018,P.bambooDark,5);b.ell([bx+.08+Math.cos(a)*.55,h+.24,bz+.05+Math.sin(a)*.55],[.28,.035,.11],P.green,7);}
 }
 for(const [x,z,h] of [[-6.25,base+.25,1.05],[-5.35,base-.25,.86],[-4.55,base+.1,1.18],[6.1,base-.2,.92],[7.0,base+.3,1.14]]){
  b.part(new T.ConeGeometry(.14,h,8),P.bamboo,[x,h*.5,z]);b.part(new T.ConeGeometry(.1,h*.62,8),P.bambooDark,[x,h*.74,z]);
  for(let k=0;k<3;k++){const a=k*2.1;b.ell([x+Math.cos(a)*.2,h*.35,z+Math.sin(a)*.18],[.18,.02,.09],P.paleWood,[0,-a,0])}
 }
 for(let i=0;i<8;i++){const x=-3.85+i*.2;b.rod([x,0,base+.65],[x,1.0+(i%3)*.12,base+.65],.045,P.bamboo,5);b.rod([x,.33,base+.65],[x+.2,.33,base+.65],.025,P.bambooDark,4);if(i%2===0)b.rod([x,.72,base+.65],[x+.2,.72,base+.65],.025,P.bamboo,4)}
 for(let i=0;i<7;i++)b.ell([-3.5+i*.55,.075,base+1.05],[.3,.07,.22],P.lightStone,7);
 for(const [x,z,r] of [[-4.5,base-.65,.34],[-6.0,base+.7,.28],[7.15,base+.6,.31],[6.0,base-.7,.27]]){b.ell([x,.15,z],[r,.28,r*.8],P.darkStone,8);b.ell([x+.06,.34,z],[r*.55,.14,r*.48],P.moss,7)}
 for(const [x,z] of [[-3.1,base+.5],[6.8,base-.5]]){b.ell([x,.06,z],[.32,.03,.22],P.water,9);b.ell([x,.075,z],[.17,.02,.12],P.ice,7)}
}));
 add("bamboo","bridge",14,"160 · 竹影水车坊：立式竹水车、轮辐、水斗、引水槽、石磨、小瀑布、蓄水池与踏石",((b,P)=>{
 const x=-2.75,z=-3.8;
 b.rod([x,0,z],[x,.22,z],1.35,P.darkStone,9,1.25);
 b.rod([x,.22,z],[x,.38,z],1.1,P.wood,9,1.02);
 const wy=1.45,wz=z;
 b.part(new T.TorusGeometry(1.18,.09,6,24),P.bambooDark,[x,wy,wz],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.93,.065,5,22),P.bamboo,[x,wy,wz+.2],[0,PI/2,0]);
 b.rod([x-.28,wy,wz],[x+.36,wy,wz],.1,P.darkWood,8);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;b.rod([x,wy,wz],[x,wy+Math.sin(a)*1.15,wz+Math.cos(a)*1.15],.035,P.bamboo,5);
  b.box([x,wy+Math.sin(a)*1.15,wz+Math.cos(a)*1.15],[.5,.11,.34],P.paleWood,[a,0,0]);
 }
 for(const s of [-1,1])b.box([x+s*.36,.74,z],[.14,1.2,1.2],P.wood);
 b.rod([x,.3,z+1.1],[x,2.2,z+1.1],.07,P.wood,6);
 b.pipe([[x,2.18,z+1.1],[x,2.24,z+.55],[x,2.16,z+.15],[x,2.05,z-.42]],.09,P.bamboo,7,12);
 for(let i=0;i<5;i++)b.facet([[x-.07,2.05-i*.15,z-.42-i*.08],[x+.07,2.05-i*.15,z-.42-i*.08],[x+.07,1.2,z-.9-i*.08],[x-.07,1.2,z-.9-i*.08]],P.ice);
 b.ell([x,.28,z-.85],[.72,.12,.5],P.water,14);b.ell([x-.08,.33,z-.88],[.4,.03,.26],P.silk,10);
 const mx=x+1.3,mz=z-.6;
 b.part(new T.CylinderGeometry(.42,.48,.28,14),P.stone,[mx,.42,mz]);b.part(new T.CylinderGeometry(.38,.41,.12,14),P.lightStone,[mx,.56,mz]);
 b.rod([mx,.58,mz],[mx,1.1,mz],.06,P.wood,6);b.rod([mx-.7,1.02,mz],[mx+.7,1.02,mz],.05,P.wood,6);b.part(new T.TorusGeometry(.22,.04,5,16),P.bambooDark,[mx,1.1,mz],[PI/2,0,0]);
 for(const [dx,dz] of [[-.35,-.2],[.4,-.3],[.15,.35]])b.ell([mx+dx,.13,mz+dz],[.24,.09,.17],P.stone,7);
}));
 add("bamboo","bridge",14,"161 · 竹影长廊：五开间竹柱廊、瓦顶、美人靠、长凳、茶旗、风铃、纸伞与石板地",((b,P)=>{
 const x=3.85,z=-3.75;
 b.box([x,.14,z],[3.05,.22,2.15],P.darkStone);b.box([x,.28,z],[2.85,.1,1.95],P.lightStone);
 for(const dx of [-1.35,-.67,0,.67,1.35])for(const dz of [-.75,.75]){
  b.rod([x+dx,.32,z+dz],[x+dx,2.55,z+dz],.075,P.red,7,.065);
  b.part(new T.TorusGeometry(.08,.022,5,12),P.gold,[x+dx,2.3,z+dz],[PI/2,0,0]);
  b.ell([x+dx,2.62,z+dz],[.09,.1,.09],P.gold,7);
 }
 for(const dz of [-.8,.8])b.box([x,2.57,z+dz],[3.05,.18,.18],P.red);
 b.box([x,2.76,z],[3.2,.16,2.0],P.darkWood);
 for(const s of [-1,1]){b.facet([[x-1.55,2.82,z+s*1.0],[x+1.55,2.82,z+s*1.0],[x+.75,3.28,z+s*.42],[x-.75,3.28,z+s*.42]],P.darkStone);b.facet([[x+s*1.55,2.82,z-.88],[x+s*1.55,2.82,z+.88],[x+s*.75,3.28,z+.45],[x+s*.75,3.28,z-.45]],P.iron)}
 b.box([x,3.29,z],[1.5,.12,.85],P.darkWood);
 for(const dz of [-.35,0,.35])b.box([x,3.38+Math.abs(dz)*.12,z+dz],[1.55,.06,.07],P.iron);
 for(let i=-3;i<=3;i++)b.box([x+i*.42,3.15,z],[.055,.09,.84],P.gold);
 for(const dz of [-.8,.8]){
  b.box([x,1.22,z+dz],[2.65,.09,.34],P.paleWood);
  for(let i=-3;i<=3;i++)b.box([x+i*.4,1.48,z+dz],[.045,.52,.045],P.red);
  b.box([x,1.74,z+dz],[2.7,.07,.07],P.wood);
 }
 for(const dx of [-1.15,1.15]){b.box([x+dx,.62,z],[.34,.09,1.2],P.paleWood);b.rod([x+dx,0,z-.5],[x+dx,.58,z-.5],.045,P.darkWood,5);b.rod([x+dx,0,z+.5],[x+dx,.58,z+.5],.045,P.darkWood,5)}
 for(const dx of [-1.4,0,1.4]){
  b.rod([x+dx,2.45,z+.78],[x+dx,2.0,z+.78],.018,P.iron,5);b.ell([x+dx,1.72,z+.78],[.16,.25,.16],P.wood,9);
  for(let k=0;k<5;k++){const a=k*TAU/5;b.facet([[x+dx,2.0,z+.78],[x+dx+Math.cos(a)*.2,2.0,z+.78+Math.sin(a)*.2],[x+dx+Math.cos(a+.4)*.16,2.43,z+.78+Math.sin(a+.4)*.16]],k%2?P.bambooDark:P.wood)}
  b.rod([x+dx,1.97,z+.78],[x+dx,1.7,z+.78],.025,P.iron,5);b.part(new T.TorusGeometry(.08,.02,5,12),P.gold,[x+dx,1.68,z+.78]);b.ell([x+dx,1.57,z+.78],[.045,.07,.045],P.gold,6);
 }
 const fx=x-1.2,fz=z+1.0;
 b.rod([fx,.3,fz],[fx,2.35,fz],.05,P.wood,6);b.box([fx,2.1,fz],[.62,.85,.055],P.silk,[0,.15,0]);b.box([fx,2.1,fz+.04],[.45,.67,.025],P.red,[0,.15,0]);b.ell([fx,2.1,fz+.07],[.15,.15,.04],P.gold,8);
 for(const dx of [-.7,.7]){b.rod([x+dx,0,z+1.1],[x+dx,1.55,z+1.1],.03,P.wood,5);b.part(new T.ConeGeometry(.4,.17,8),P.blossomLight,[x+dx,1.63,z+1.1]);b.rod([x+dx,.95,z+1.1],[x+dx,1.55,z+1.1],.03,P.darkWood,5)}
 for(const [dx,dz] of [[-1.1,.55],[.95,.6]]){b.ell([x+dx,.3,z+dz],[.25,.2,.23],P.darkWood,8);b.part(new T.TorusGeometry(.26,.035,5,16),P.red,[x+dx,.31,z+dz],[PI/2,0,0])}
}));
 add("bamboo","bridge",14,"162 · 竹影石灯手水舍：石灯笼、蹲踞、竹添水、水瓢、竹滴水、石钵与苔石",((b,P)=>{
 const x=-7.0,z=2.85;
 for(const [dx,dz] of [[0,0],[1.45,.25]]){
  const px=x+dx,pz=z+dz;
  if(dz===0){
   b.rod([px,.06,pz],[px,.3,pz],.36,P.darkStone,8);
   b.rod([px,.3,pz],[px,1.07,pz],.16,P.stone,8,.13);
   b.box([px,.36,pz],[.58,.12,.58],P.lightStone);
   b.box([px,1.22,pz],[.42,.3,.42],P.glass);b.box([px,1.23,pz+.215],[.3,.2,.025],P.silk);
   b.part(new T.ConeGeometry(.56,.36,6),P.darkStone,[px,1.55,pz]);b.ell([px,1.76,pz],[.1,.11,.1],P.stone,7);
   for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.rod([px+sx*.19,.38,pz+sz*.19],[px+sx*.16,1.08,pz+sz*.16],.045,P.stone,5);
   b.ell([px,1.24,pz],[.1,.16,.1],P.lamp,8);
   for(const s of [-1,1])b.part(new T.TorusGeometry(.28,.035,5,16),P.moss,[px,.32+s*.04,pz+s*.2],[PI/2,0,0]);
  }else{
   b.rod([px,.04,pz],[px,.2,pz],.5,P.darkStone,10);
   b.box([px,.25,pz],[.85,.13,.78],P.lightStone);
   b.part(new T.TorusGeometry(.32,.1,6,18),P.darkStone,[px,.34,pz]);
   b.ell([px,.31,pz],[.29,.05,.29],P.water,10);b.ell([px,.36,pz],[.2,.015,.2],P.ice,8);
   b.rod([px-.55,.28,pz],[px-.55,1.25,pz],.055,P.bamboo,6);
   b.pipe([[px-.55,1.25,pz],[px-.35,1.42,pz+.06],[px-.1,1.22,pz+.1]],.045,P.bamboo,5,8);b.rod([px-.1,1.22,pz+.1],[px-.1,1.08,pz+.1],.02,P.ice,4);
   b.rod([px-.8,.3,pz],[px+.5,.35,pz+.3],.028,P.bambooDark,5);
   b.ell([px+.25,.46,pz+.3],[.11,.085,.14],P.paleWood,8);b.rod([px+.25,.46,pz+.3],[px+.45,.44,pz+.38],.018,P.paleWood,5);
   for(const [dx2,dz2] of [[.3,.48],[.5,.2]])b.ell([px+dx2,.14,pz+dz2],[.22,.12,.18],P.moss,7);
  }
 }
 for(let i=0;i<5;i++)b.ell([x-.55+i*.47,.055,z-.7],[.29,.045,.19],P.stone,7);
 for(const [dx,dz] of [[-0.1,-.95],[.75,-.7]]){b.ell([x+dx,.17,z+dz],[.28,.26,.22],P.darkStone,8);b.ell([x+dx+.04,.34,z+dz],[.18,.09,.14],P.moss,7)}
 b.part(new T.TorusGeometry(.26,.03,5,16),P.bambooDark,[x-.25,.32,z-.2],[PI/2,0,0]);b.rod([x-.25,.32,z-.2],[x-.25,.32,z-.7],.02,P.straw,4);
}));
 add("bamboo","bridge",14,"163 · 竹影碑亭古井：石龟驮碑、碑亭、石桌供品、香炉、古井、辘轳与竹桶",((b,P)=>{
 const x=7.0,z=-3.4;
 b.box([x,.14,z],[2.5,.24,2.0],P.lightStone);b.box([x,.3,z],[2.3,.1,1.8],P.paleWood);
 for(const sx of [-1,1])for(const sz of [-1,1]){b.rod([x+sx*1.0,.32,z+sz*.72],[x+sx*1.0,2.35,z+sz*.72],.08,P.red,7,.07);b.box([x+sx*1.0,2.48,z+sz*.72],[.25,.12,.25],P.gold)}
 b.box([x,2.42,z],[2.45,.18,.25],P.red);b.box([x,2.42,z-1.0],[2.3,.16,2.0],P.darkWood);
 b.facet([[x-1.3,2.55,z-1.1],[x+1.3,2.55,z-1.1],[x+.5,3.15,z-.35],[x-.5,3.15,z-.35]],P.darkStone);
 b.facet([[x-1.3,2.55,z+1.1],[x+1.3,2.55,z+1.1],[x+.5,3.15,z+.35],[x-.5,3.15,z+.35]],P.iron);
 b.facet([[x-1.3,2.55,z-1.1],[x-1.3,2.55,z+1.1],[x-.5,3.15,z+.35],[x-.5,3.15,z-.35]],P.darkStone);
 b.facet([[x+1.3,2.55,z-1.1],[x+1.3,2.55,z+1.1],[x+.5,3.15,z+.35],[x+.5,3.15,z-.35]],P.iron);
 b.box([x,3.16,z],[1.1,.12,.8],P.gold);b.ell([x,3.28,z],[.12,.12,.12],P.gold,8);
 const tx=x,tz=z-.1;
 b.box([tx-.55,.37,tz],[.6,.25,.95],P.darkStone);b.ell([tx-.55,.53,tz-.36],[.32,.22,.36],P.stone,9);b.ell([tx-.55,.55,tz+.35],[.34,.18,.3],P.stone,8);
 for(const dz of [-.28,.28])b.box([tx-.55,.32,tz+dz],[.3,.2,.16],P.lightStone);
 b.box([tx-.38,1.51,tz],[.16,2.36,.94],P.darkStone);b.box([tx-.29,1.51,tz],[.04,2.12,.72],P.lightStone);b.ell([tx-.39,2.72,tz],[.25,.19,.54],P.stone,10);
 for(let i=0;i<4;i++)b.box([tx-.265,1.15+i*.4,tz],[.025,.22,.6],i%2?P.gold:P.darkStone);
 for(let i=0;i<3;i++)b.box([tx-.25,1.55+i*.35,tz],[.02,.07,.45],P.gold);b.box([tx-.24,1.55,tz],[.02,.75,.08],P.gold);
 const wx=x+.85,wz=z-.28;
 b.box([wx,.22,wz],[.8,.25,.8],P.darkStone);b.box([wx,.62,wz],[.88,.55,.88],P.darkStone);
 for(const sx of [-1,1])for(const sz of [-1,1])b.box([wx+sx*.34,.72,wz+sz*.34],[.22,.68,.22],P.darkStone);
 b.box([wx,.85,wz],[.56,.2,.56],P.stone);b.box([wx,1.02,wz],[.61,.13,.61],P.wood);b.ell([wx,1.09,wz],[.09,.08,.09],P.darkWood,7);
 for(let i=0;i<7;i++){const a=i*TAU/7;b.ell([wx+Math.cos(a)*.34,1.42+((i%2)*.08),wz+Math.sin(a)*.28],[.11,.08,.1],P.green,6)}
 for(const dz of [-.36,.36])b.rod([wx+dz,.86,wz],[wx+dz,1.82,wz],.045,P.wood,6);
 b.rod([wx-.36,1.78,wz],[wx+.36,1.78,wz],.04,P.darkWood,6);b.part(new T.TorusGeometry(.13,.035,5,14),P.bambooDark,[wx,1.78,wz]);
 b.rod([wx,1.78,wz],[wx,1.3,wz],.02,P.straw,5);b.box([wx,1.22,wz],[.3,.24,.3],P.bamboo);b.part(new T.TorusGeometry(.15,.025,5,14),P.bambooDark,[wx,1.33,wz],[PI/2,0,0]);
 b.box([x-.2,.57,z+1.2],[1.1,.42,0.55],P.darkWood);b.box([x-.2,.81,z+1.2],[1.0,.06,.45],P.wood);
 for(const [dx,dz,r] of [[-.45,1.1,.18],[.15,1.35,.16],[-.1,1.4,.12]]){b.ell([x+dx,.99,z+dz],[r,.1,r*.8],P.gold,9);b.ell([x+dx,.9,z+dz],[r*.6,.04,r*.5],P.orange,7)}
 b.rod([x-.6,0,z+1.5],[x-.6,1.3,z+1.5],.035,P.wood,5);b.part(new T.TorusGeometry(.2,.045,5,16),P.darkWood,[x-.6,1.4,z+1.5],[PI/2,0,0]);b.ell([x-.6,1.4,z+1.5],[.08,.1,.08],P.lamp,7);
}));
 add("port","lighthouse",14,"164 · 霓虹货港灯桩：集装箱堆场、波纹侧板、角件、捆扎带、货盘、吊环与危险标",((b,P)=>{
 const x=3.72,z=-2.15;
 const box=(cx,cy,cz,w,h,d,m)=>{
  b.box([cx,cy,cz],[w,h,d],m);b.box([cx,cy+h*.5+.05,cz],[w+.08,.1,d+.08],P.iron);b.box([cx,cy-h*.5-.05,cz],[w+.06,.08,d+.06],P.iron);
  for(let i=0;i<7;i++)b.box([cx-w*.42+i*w*.14,cy,cz+d*.5+.03],[.07,h*.86,.035],P.iron);
  for(let i=0;i<7;i++)b.box([cx-w*.42+i*w*.14,cy,cz-d*.5-.03],[.07,h*.86,.035],P.iron);
  for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1])b.box([cx+sx*w*.45,cy+sy*h*.45,cz+sz*d*.45],[.13,.13,.13],P.steel);
  b.box([cx+w*.5+.03,cy,cz],[.045,h*.82,d*.82],P.darkStone);
  for(const dz of [-d*.27,d*.27])b.rod([cx+w*.53,cy-h*.4,cz+dz],[cx+w*.53,cy+h*.4,cz+dz],.028,P.steel,5);
  b.box([cx+w*.55,cy,cz],[.06,.09,d*.5],P.gold);
 };
 b.box([x,.09,z],[2.1,.18,1.35],P.wood);
 for(let i=0;i<5;i++)b.box([x-.8+i*.4,.19,z],[.3,.04,1.24],P.darkWood);
 box(x,.76,z,1.86,1.02,1.1,P.deepRed);
 box(x+.1,1.9,z+.02,1.7,.98,1.02,P.barnRed);
 box(x+.14,.74,z-1.02,1.5,.92,.9,P.darkStone);
 for(const dx of [-.58,.5])b.box([x+dx,1.46,z],[.085,2.34,1.24],P.straw);
 b.box([x,2.47,z+.02],[1.78,.06,1.1],P.iron);
 for(let i=0;i<4;i++)b.box([x-.66+i*.44,2.51,z+.02],[.3,.03,.96],P.steel);
 for(let i=0;i<3;i++){b.facet([[x+.32+i*.2,2.42,z+.56],[x+.46+i*.2,2.42,z+.56],[x+.42+i*.2,2.56,z+.56],[x+.28+i*.2,2.56,z+.56]],P.gold)}
 b.part(new T.TorusGeometry(.13,.035,5,14),P.steel,[x+.2,2.53,z+.02],[PI/2,0,0]);
 b.box([x+.2,.4,z-1.48],[.72,.5,.05],P.silk,[.08,0,0]);b.box([x+.2,.42,z-1.52],[.38,.24,.025],P.red,[.08,0,0]);
 for(let i=0;i<3;i++)b.box([x-.06+i*.14,.46,z-1.54],[.06,.1,.015],P.iron,[.08,0,.4]);
 b.box([x-1.14,.05,z+.2],[1.10,.09,.9],P.darkWood);
}));
 add("port","lighthouse",14,"165 · 霓虹货港灯桩：仓储货架、木箱、油桶、工具柜、叉车、货叉、警示灯与托盘",((b,P)=>{
 const x=-3.72,z=-1.75;
 for(const dx of [-.78,.78])for(const dz of [-.42,.42]){b.rod([x+dx,0,z+dz],[x+dx,2.62,z+dz],.055,P.steel,6);b.box([x+dx,.05,z+dz],[.3,.1,.28],P.iron)}
 for(const y of [.35,1.16,1.98,2.58]){b.box([x,y,z],[1.75,.09,.92],P.paleWood);for(const dx of [-.78,.78])b.rod([x+dx+.02,y-.06,z-.42],[x+dx+.02,y-.06,z+.42],.035,P.steel,5)}
 for(const [dx,y,w,h,d,m] of [[-.46,.75,.65,.62,.62,P.paleWood],[.4,.73,.58,.56,.68,P.wood],[-.4,1.56,.66,.7,.64,P.barnRed],[.42,1.58,.62,.74,.64,P.wood],[-.35,2.26,.58,.4,.6,P.darkWood]]){
  b.box([x+dx,y,z],[w,h,d],m);b.box([x+dx,y+h*.5+.02,z],[w+.05,.06,d+.05],P.wood);b.box([x+dx,y,z+d*.5+.02],[w*.8,.1,.025],P.straw);
 }
 for(const dx of [-1.16,1.08]){
  b.rod([x+dx,.42,z+.25],[x+dx,.42,z+.25],.25,P.darkStone,12);b.rod([x+dx,.42,z+.15],[x+dx,.42,z+.15],.27,P.wood,12);
  for(const y of [.28,.55])b.part(new T.TorusGeometry(.255,.03,5,16),P.iron,[x+dx,y,z+.25],[PI/2,0,0]);
  b.ell([x+dx,.68,z+.25],[.11,.07,.11],P.iron,8);
 }
 b.box([x+.5,1.3,z-.62],[.62,.52,.24],P.red);b.box([x+.5,1.3,z-.75],[.52,.4,.03],P.silk);b.rod([x+.52,1.36,z-.77],[x+.52,1.36,z-.79],.08,P.steel,8);
 b.box([x-.5,1.64,z-.68],[.05,.68,.3],P.iron);b.rod([x-.35,1.36,z-.72],[x-.35,1.65,z-.74],.025,P.steel,5);
 const fx=-3.45,fz=.52;
 b.box([fx,.42,fz],[.86,.4,1.05],P.orange);b.box([fx,.67,fz-.18],[.74,.16,.66],P.darkStone);
 for(const sx of [-1,1])for(const dz of [-.32,.32]){b.rod([fx+sx*.43,.28,fz+dz],[fx+sx*.58,.28,fz+dz],.25,P.rubber,12);b.rod([fx+sx*.57,.28,fz+dz],[fx+sx*.6,.28,fz+dz],.13,P.steel,9)}
 b.box([fx,.96,fz-.3],[.55,.12,.45],P.iron);b.box([fx,1.18,fz-.48],[.54,.38,.08],P.darkStone,[-.15,0,0]);
 for(const sx of [-1,1])b.rod([fx+sx*.3,.5,fz+.45],[fx+sx*.3,2.05,fz+.48],.045,P.iron,6);
 b.box([fx,1.7,fz+.5],[.76,.09,.08],P.steel);b.box([fx,1.25,fz+.5],[.7,.08,.07],P.iron);
 for(const sx of [-.24,.24]){b.box([fx+sx,2.0,fz+.5],[.08,.06,1.0],P.steel);b.box([fx+sx,1.96,fz+.98],[.08,.06,.1],P.steel,[-.2,0,0]);b.rod([fx+sx,1.87,fz+.51],[fx+sx,1.76,fz+.51],.028,P.steel,5)}
 b.box([fx,.88,fz+.35],[.58,.05,.1],P.darkWood);
 b.rod([fx-.35,1.0,fz+.3],[fx-.35,1.7,fz+.34],.022,P.steel,5);b.box([fx-.35,1.73,fz+.34],[.16,.14,.16],P.lampRed);
 b.rod([fx+.3,1.04,fz+.28],[fx+.3,1.52,fz+.34],.028,P.iron,5);b.part(new T.TorusGeometry(.15,.035,5,14),P.iron,[fx+.3,1.62,fz+.36],[0,0,.2]);
 b.box([fx-.3,.18,fz-.92],[1.1,.11,.8],P.paleWood);for(let i=0;i<5;i++)b.box([fx-.65+i*.18,.27,fz-.92],[.09,.04,.73],P.wood);
}));
 add("port","lighthouse",14,"166 · 霓虹货港灯桩：环形浮标、轮胎护舷、系泊缆绳、防撞桩、救生圈与水面航标灯",((b,P)=>{
 const pts=[];
 for(let i=0;i<9;i++){
  const a=i*TAU/9+.25,r=3.08,x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.ell([x,-.02,z],[.22,.18,.22],i%2?P.orange:P.silk,10);b.ell([x,.09,z],[.13,.08,.13],i%2?P.silk:P.orange,9);
  b.ell([x,.19,z],[.055,.08,.055],i%2?P.lamp:P.lampCyan,6);
  b.part(new T.TorusGeometry(.23,.035,5,14),P.darkStone,[x,-.02,z],[PI/2,0,0]);
  pts.push([x,.04,z]);
 }
 for(let i=0;i<pts.length;i++){
  const a=pts[i],c=pts[(i+1)%pts.length];const mx=(a[0]+c[0])*.5,mz=(a[2]+c[2])*.5;
  b.part(new T.TorusGeometry(.12,.025,5,10),P.straw,[a[0],.12,a[2]],[0,0,0]);
  b.pipe([[a[0],.04,a[2]],[mx,.02,mz],[c[0],.04,c[2]]],.018,P.straw,5,5);
 }
 for(const a of [.9,2.25,3.6,4.95]){
  const r=2.78,x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.part(new T.TorusGeometry(.23,.085,5,16),P.rubber,[x,.55,z],[0,PI/2-a,0]);
  b.part(new T.TorusGeometry(.23,.035,5,16),P.darkStone,[x,.55,z],[0,PI/2-a,0]);
  b.rod([x,.72,z],[x*1.06,1.36,z*1.06],.02,P.straw,5);
 }
 for(const a of [.3,1.8,3.35,4.7]){
  const r=3.42,x=Math.cos(a)*r,z=Math.sin(a)*r;
  b.rod([x,-.2,z],[x,.92,z],.22,P.iron,9,.19);b.rod([x,.86,z],[x,1.05,z],.27,P.steel,9,.25);b.ell([x,1.08,z],[.28,.08,.28],P.darkStone,8);
  for(let k=0;k<2;k++)b.part(new T.TorusGeometry(.36,.04,5,18),P.silk,[x,1.2+k*.5,z],[PI/2,0,0]);
  b.rod([x,1.3,z],[x+Math.cos(a)*.22,1.9,z+Math.sin(a)*.22],.03,P.steel,5);b.ell([x+Math.cos(a)*.24,1.93,z+Math.sin(a)*.24],[.09,.1,.09],P.lampCyan,7);
 }
 b.rod([2.55,-.1,1.5],[2.55,.35,1.5],.26,P.orange,12,.22);b.rod([2.55,.35,1.5],[2.55,.44,1.5],.28,P.silk,12,.25);
 b.part(new T.TorusGeometry(.3,.06,6,16),P.silk,[2.55,.52,1.5],[PI/2,0,0]);
 b.rod([2.55,.5,1.5],[2.55,1.0,1.5],.02,P.straw,5);
}));
 add("port","lighthouse",14,"167 · 霓虹货港灯桩：霓虹广告牌、箭头灯、电话亭、自动售货机、街灯与霓虹招牌",((b,P)=>{
 const bx=-1.72,bz=4.12;
 for(const dx of [-.82,.82]){b.rod([bx+dx,0,bz],[bx+dx,2.0,bz],.07,P.steel,6);b.box([bx+dx,.16,bz],[.4,.32,.4],P.darkStone)}
 b.box([bx,1.92,bz],[2.55,.22,.18],P.iron);b.rod([bx-1.25,2.2,bz],[bx+1.25,2.2,bz],.05,P.iron,6);
 b.box([bx,2.55,bz-.04],[2.35,1.15,.16],P.black);b.box([bx,2.55,bz-.13],[2.15,.93,.035],P.darkStone);
 b.box([bx,2.55,bz-.155],[2.05,.05,.02],P.lampPink);b.box([bx,2.14,bz-.155],[2.05,.05,.02],P.lampCyan);
 for(let i=0;i<3;i++){
  const gx=bx-.68+i*.68;
  b.box([gx-.14,2.55,bz-.18],[.12,.58,.045],P.lampCyan);b.box([gx+.06,2.55,bz-.18],[.12,.58,.045],P.lampCyan);b.box([gx-.04,2.55,bz-.18],[.24,.12,.055],P.lampCyan);
 }
 b.box([bx+1.0,3.05,bz-.06],[.42,.3,.1],P.black);b.facet([[bx+.78,3.05,bz-.14],[bx+.92,3.2,bz-.14],[bx+.92,2.94,bz-.14]],P.lampPink);b.facet([[bx+.92,3.2,bz-.14],[bx+1.14,3.05,bz-.14],[bx+.92,2.94,bz-.14]],P.lampCyan);
 for(const s of [-1,1])b.rod([bx+s*.84,1.3,bz-.04],[bx+s*.84,1.9,bz-.04],.03,P.steel,5);
 b.pipe([[bx-.7,1.94,bz+.08],[bx-.3,2.3,bz+.12],[bx+.3,2.3,bz+.12],[bx+.7,1.94,bz+.08]],.025,P.iron,5,12);
 for(let i=0;i<5;i++)b.ell([bx-.52+i*.26,2.24+((i%2)*.04),bz+.13],[.055,.08,.055],i%2?P.lampPink:P.lampCyan,6);
 const px=1.02,pz=3.82;
 b.box([px,.08,pz],[.92,.16,.92],P.darkStone);b.box([px,2.36,pz],[.98,.16,.98],P.iron);
 for(const dx of [-.4,.4])for(const dz of [-.4,.4])b.rod([px+dx,.16,pz+dz],[px+dx,2.3,pz+dz],.045,P.iron,5);
 for(const dz of [-.4,.4])b.box([px,1.24,pz+dz],[.76,1.74,.055],P.glass);
 b.box([px-.4,1.24,pz],[.055,1.74,.76],P.glass);b.box([px+.4,1.24,pz],[.055,1.74,.76],P.glass);
 b.box([px,1.47,pz-.42],[.54,.6,.03],P.darkStone);b.ell([px,1.5,pz-.44],[.13,.13,.04],P.gold,9);b.box([px,1.2,pz-.47],[.07,.15,.05],P.darkWood);
 b.box([px,2.2,pz],[.68,.22,.68],P.lamp);b.box([px,1.92,pz-.03],[.75,.25,.06],P.silk);b.box([px,1.92,pz-.07],[.26,.11,.02],P.red);
 for(const s of [-1,1])b.rod([px+s*.4,1.0,pz],[px+s*.4,1.2,pz],.018,P.gold,5);
 const vx=2.28,vz=3.78;
 b.box([vx,.96,vz],[.82,1.72,.68],P.red);b.box([vx,.08,vz],[.9,.16,.76],P.darkStone);b.box([vx,1.84,vz],[.88,.1,.74],P.iron);
 b.box([vx,1.23,vz-.35],[.66,.78,.035],P.glass);b.box([vx,1.23,vz-.375],[.55,.66,.015],P.silk);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){b.part(new T.CylinderGeometry(.045,.045,.13,8),P.gold,[vx-.17+j*.34,1.0+i*.27,vz-.4],[PI/2,0,0]);b.box([vx-.17+j*.34,1.02+i*.27,vz-.39],[.04,.04,.03],P.red)}
 b.box([vx+.28,1.42,vz-.37],[.08,.18,.03],P.darkStone);b.box([vx+.28,1.19,vz-.37],[.12,.035,.03],P.gold);b.box([vx,1.83,vz-.36],[.6,.1,.04],P.lampCyan);
 for(const [lx,lz,lh] of [[-3.15,3.55,3.55],[3.12,2.95,3.35]]){
  b.rod([lx,0,lz],[lx,lh,lz],.06,P.iron,6,.045);b.pipe([[lx,lh-.1,lz],[lx+.15,lh+.08,lz],[lx+.42,lh+.12,lz],[lx+.58,lh,lz]],.04,P.steel,6,7);
  b.box([lx+.58,lh-.1,lz],[.42,.16,.3],P.iron);b.box([lx+.58,lh-.21,lz],[.34,.05,.24],P.lampCyan);
  b.part(new T.TorusGeometry(.3,.035,5,18),P.lampPink,[lx,2.45,lz],[PI/2,0,0]);
 }
}));
 add("port","lighthouse",14,"168 · 霓虹货港灯桩：龙门吊、支腿、横梁、斜撑、小车驾驶室、钢缆、吊钩、警示灯与货箱",((b,P)=>{
 const x=0,z=-4.62;
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([x+sx*2.35,.18,z+sz*.5],[.72,.36,.72],P.concrete);
  b.box([x+sx*2.35,.84,z+sz*.5],[.34,1.0,.34],P.iron);b.rod([x+sx*2.35,.4,z+sz*.5],[x+sx*2.35,6.02,z+sz*.5],.13,P.steel,8);
  for(let k=0;k<4;k++)b.box([x+sx*2.35,1.2+k*.9,z+sz*.5],[.44,.1,.44],P.gold);
  b.rod([x+sx*2.35,1.2,z+sz*.5],[x+sx*2.35,4.4,z+sz*.5],.04,P.steel,5);
 }
 for(const sx of [-1,1]){
  b.box([x+sx*2.35,6.02,z],[.5,.34,1.55],P.steel);b.box([x+sx*2.35,.4,z],[.26,.3,1.1],P.iron);
  b.rod([x+sx*2.35,1.1,z-.5],[x+sx*2.35,4.8,z+.5],.045,P.iron,5);b.rod([x+sx*2.35,1.1,z+.5],[x+sx*2.35,4.8,z-.5],.045,P.iron,5);
  b.rod([x+sx*2.35,5.72,z-.5],[x+sx*2.35,5.72,z+.5],.03,P.steel,5);
 }
 for(const sz of [-1,1]){b.box([x,6.26,z+sz*.5],[5.55,.38,.34],P.iron);b.box([x,6.48,z+sz*.5],[5.8,.08,.2],P.steel)}
 for(let i=0;i<6;i++)b.box([x-2.3+i*.92,6.05,z],[.1,.22,1.35],P.steel);
 b.box([x,6.56,z-.5],[5.3,.08,.12],P.gold);b.box([x,6.56,z+.5],[5.3,.08,.12],P.gold);
 const cx=x+.78,cy=6.88,cz=z;
 b.box([cx,cy-.2,cz],[1.35,.34,1.05],P.steel);b.box([cx,cy+.18,cz],[1.05,.45,.78],P.barnRed);
 b.box([cx+.2,cy+.22,cz+.4],[.5,.22,.04],P.glass);b.rod([cx-.1,cy+.4,cz],[cx-.1,cy+.72,cz],.06,P.iron,6);b.ell([cx-.1,cy+.76,cz],[.1,.1,.1],P.lampRed,7);
 for(const s of [-1,1]){b.rod([cx+.35,cy-.35,cz+s*.34],[cx+.35,cy-.9,cz+s*.34],.045,P.steel,5);b.part(new T.TorusGeometry(.12,.03,5,12),P.iron,[cx+.35,cy-.94,cz+s*.34]);}
 b.ell([cx+.35,cy-1.04,cz],[.13,.11,.13],P.iron,8);b.rod([cx+.35,cy-1.08,cz],[cx+.35,cy-1.5,cz],.018,P.steel,5);
 b.rod([cx+.35,cy-1.48,cz],[cx+.35,cy-1.88,cz],.045,P.steel,6);b.pipe([[cx+.35,cy-1.86,cz],[cx+.2,cy-2.14,cz+.18],[cx+.35,cy-2.36,cz]],.035,P.iron,6,8);
 b.rod([cx+.35,cy-2.32,cz],[cx+.35,cy-2.55,cz],.07,P.gold,6);b.part(new T.TorusGeometry(.16,.045,5,14),P.gold,[cx+.35,cy-2.66,cz],[PI/2,0,0]);
 for(const [dx,dz] of [[-.7,.4],[-.2,-.3]])b.box([cx+dx,cy-2.9,cz+dz],[.42,.34,.36],P.darkWood);
 for(const sx of [-1,1])for(const sz of [-1,1])b.box([x+sx*2.35,6.02,z+sz*.5],[.2,.2,.2],P.lampCyan);
 b.box([x+.2,.7,z],[1.5,.85,1.15],P.barnRed);b.box([x+.2,.74,z+.6],[1.3,.58,.07],P.steel);b.box([x+.2,.74,z+.64],[.9,.2,.03],P.sand);
}));
 add("port","lighthouse",14,"169 · 霓虹货港灯桩：小拖船、船体护舷、驾驶室、烟囱、桅杆天线、探照灯、救生圈与缆绳",((b,P)=>{
 const x=4.75,z=1.1;
 b.ell([x,-.18,z],[.78,.42,1.65],P.black,12);b.ell([x,.02,z],[.72,.32,1.55],P.deepRed,12);
 b.ell([x,.16,z],[.55,.14,1.35],P.barnRed,12);b.box([x,.22,z],[1.05,.14,2.65],P.wood);
 for(let i=0;i<5;i++)b.box([x-.48+i*.24,.31,z],[.05,.05,2.48],P.paleWood);
 b.box([x,.64,z-.15],[.95,.68,1.05],P.silk);b.box([x,.66,z+.36],[.78,.5,.12],P.glass);b.box([x,.97,z-.15],[1.05,.1,1.15],P.red);
 for(const dx of [-.39,.39])b.box([x+dx,.7,z-.2],[.05,.42,.55],P.glass);
 b.box([x,.55,z+.62],[.72,.5,.5],P.paleWood);b.box([x,.82,z+.62],[.8,.08,.58],P.red);b.box([x,.62,z+.88],[.58,.26,.03],P.glass);
 b.rod([x,.93,z-.55],[x,1.75,z-.55],.11,P.steel,8,.085);b.box([x,1.78,z-.55],[.28,.22,.28],P.black);
 for(const y of [1.22,1.58])b.part(new T.TorusGeometry(.12,.03,5,12),P.gold,[x,y,z-.55],[PI/2,0,0]);
 b.rod([x,1.0,z-.22],[x,2.6,z-.18],.035,P.steel,6,.015);b.rod([x-.45,2.1,z-.18],[x+.45,2.1,z-.18],.025,P.steel,5);
 b.ell([x,2.62,z-.18],[.06,.06,.06],P.lampRed,6);b.part(new T.TorusGeometry(.17,.025,5,14),P.steel,[x,2.36,z-.18],[PI/2,0,0]);
 b.rod([x+.2,1.1,z+.1],[x+.56,1.38,z+.32],.035,P.steel,5);b.part(new T.CylinderGeometry(.15,.1,.24,12),P.iron,[x+.62,1.44,z+.36],[0,0,-.9]);b.ell([x+.71,1.4,z+.37],[.1,.06,.1],P.lamp,7);
 for(const dz of [-.7,.35,1.0]){const r=dz<.9?.73:.68;b.part(new T.TorusGeometry(.24,.07,5,16),P.rubber,[x+r,.35,z+dz],[0,PI/2,0]);b.part(new T.TorusGeometry(.24,.03,5,16),P.silk,[x+r,.35,z+dz],[0,PI/2,0]);}
 b.part(new T.TorusGeometry(.26,.085,6,16),P.orange,[x+.48,.85,z-.15],[0,PI/2,0]);
 b.rod([x+1.15,0,z-.2],[x+1.15,1.3,z-.2],.11,P.wood,7);b.rod([x+1.15,1.18,z-.2],[x+1.45,1.3,z-.2],.04,P.wood,5);
 b.part(new T.TorusGeometry(.17,.035,5,14),P.gold,[x-1.25,.32,z-.9],[0,.35,0]);
 b.pipe([[x+.78,.15,z+.85],[x+1.35,.08,z+1.4],[x+1.55,-.02,z+2.15]],.028,P.straw,5,9);
 b.box([x-1.02,.12,z+1.25],[.18,.2,.5],P.red);
}));
 add("port","lighthouse",14,"170 · 霓虹货港灯桩：双串码头灯、救生梯、消防栓、配电箱、潮汐尺、护舷立柱与缆桩",((b,P)=>{
 for(const [px,pz,ph] of [[-3.0,2.95,3.5],[3.0,2.95,3.5]]){
  b.rod([px,0,pz],[px,ph,pz],.06,P.iron,7);b.ell([px,ph+.05,pz],[.11,.12,.11],P.gold,7);
  b.box([px,.16,pz],[.36,.28,.36],P.darkWood);b.part(new T.TorusGeometry(.15,.035,5,14),P.lampCyan,[px,ph-.3,pz],[PI/2,0,0]);
 }
 b.pipe([[-3.0,3.35,2.95],[-1.55,3.18,2.98],[0,3.04,2.99],[1.55,3.18,2.98],[3.0,3.35,2.95]],.02,P.iron,5,24);
 for(let i=0;i<11;i++){const u=(i+1)/12,x=-3+6*u,y=3.35-1.08*u*(1-u);b.rod([x,y,2.99],[x,y-.17,2.99],.012,P.iron,4);b.ell([x,y-.25,2.99],[.085,.115,.085],i%3===0?P.lampPink:i%3===1?P.lampCyan:P.lamp,7)}
 b.pipe([[-3.0,2.78,2.95],[-1.3,2.42,2.99],[.5,2.25,3.0],[2.2,2.45,2.97],[3.0,2.78,2.95]],.022,P.iron,5,24);
 for(let i=0;i<10;i++){const u=(i+1)/11,x=-3+6*u,y=2.78-1.48*u*(1-u);b.ell([x,y-.15,2.99],[.075,.11,.075],i%2?P.lampCyan:P.lampPink,7)}
 for(const sx of [-1,1]){
  b.rod([sx*2.25,0,2.45],[sx*2.25,3.45,2.45],.045,P.steel,6);b.rod([sx*2.15,3.45,2.45],[sx*2.35,3.45,2.45],.045,P.steel,6);
  for(let i=0;i<9;i++)b.rod([sx*2.25-.22,3.45,2.45+i*.0+i*.14],[sx*2.25+.22,3.45,2.45+i*.14],.025,P.steel,5);
  for(let i=0;i<8;i++)b.rod([sx*2.25, .4+i*.38,2.45],[sx*2.25+.3,.4+i*.38,2.45],[].length? .02:.02,P.steel,4);
 }
 b.rod([2.72,0,-.95],[2.72,.22,-.95],.27,P.darkStone,10);b.rod([2.72,.2,-.95],[2.72,.66,-.95],.15,P.red,10,.13);
 b.ell([2.72,.7,-.95],[.18,.11,.18],P.red,9);b.part(new T.TorusGeometry(.2,.035,5,16),P.red,[2.72,.78,-.95],[PI/2,0,0]);
 for(const s of [-1,1]){b.part(new T.CylinderGeometry(.12,.13,.22,12),P.red,[2.72+s*.27,.35,-.95],[0,0,s*PI/2]);b.part(new T.TorusGeometry(.13,.025,5,12),P.gold,[2.72+s*.39,.35,-.95],[0,PI/2,0]);}
 b.box([2.72,.69,-.95],[.22,.06,.22],P.gold);
 const ex=-2.82,ez=1.25;
 b.box([ex,.85,ez],[.62,1.22,.42],P.gray||P.steel);b.box([ex,.85,ez+.22],[.5,.95,.035],P.darkStone);
 b.box([ex,.85,ez+.245],[.38,.6,.02],P.silk);for(let i=0;i<4;i++)b.box([ex-.18+i*.12,.65+i*.13,ez+.26],[.075,.13,.025],i%2?P.gold:P.red);
 b.rod([ex-.34,.9,ez+.24],[ex-.48,.9,ez+.24],.035,P.iron,6);b.rod([ex-.48,.9,ez+.24],[ex-.48,.5,ez+.24],.035,P.iron,6);
 b.pipe([[ex,.2,ez],[ex,.08,ez- .1],[ex+.35,.04,ez-.32],[ex+.75,.03,ez-.45]],.045,P.iron,6,9);
 b.box([ex,.2,ez],[.78,.22,.55],P.darkStone);
 const tx=-2.95,tz=-.15;
 b.box([tx,.08,tz],[.42,.16,.42],P.darkStone);b.rod([tx,.12,tz],[tx,2.35,tz],.07,P.paleWood,7);
 for(let i=0;i<9;i++)b.box([tx,2.2-i*.22,tz],[.32,.045,.035],i%2?P.deepRed:P.silk);b.box([tx,1.18,tz+.04],[.3,.3,.03],P.iron);
 b.rod([tx+.02,1.18,tz+.02],[tx+.08,1.18,tz+.02],.035,P.bronze,6);
 for(const [mx,mz] of [[3.2,1.9],[3.3,2.2]]){b.rod([mx,0,mz],[mx,.55,mz],.14,P.steel,9,.12);b.rod([mx,.48,mz],[mx,.72,mz],.21,P.iron,9,.2);b.ell([mx,.76,mz],[.23,.08,.23],P.gold,8);
  for(const s of [-1,1]){b.rod([mx+s*.24,1.6,mz],[mx+s*.24,2.3,mz],.025,P.steel,5);b.part(new T.TorusGeometry(.22,.035,5,16),P.orange,[mx+s*.24,1.92,mz],[0,PI/2,0]);b.rod([mx+s*.24,1.72,mz],[mx+s*.24,1.32,mz],.02,P.straw,4);b.ell([mx+s*.24,1.26,mz],[.13,.16,.13],P.silk,7)}
 }
}));
 add("lava","forge",14,"171 · 熔岩锻炉：矿车轨道、枕木、双轮铁车、矿石堆、绞盘、铁锹与警示灯",((b,P)=>{
 const x=3.15,z0=3.45;
 for(let i=0;i<11;i++){
  const z=z0+i*.19;b.box([x,.075,z],[1.0,.1,.11],i%2?P.darkWood:P.wood);
  for(const s of [-1,1])b.box([x+s*.34,.16,z],[.09,.075,.13],P.iron);
 }
 for(const s of [-1,1])b.box([x+s*.34,.105,z0-.1],[.075,.085,2.15],P.steel);
 const cz=z0+.75;
 b.box([x,.64,cz],[.86,.62,1.18],P.iron);b.box([x,.89,cz],[.72,.1,.98],P.black);
 for(const sx of [-1,1])for(const dz of [-.38,.38]){
  b.rod([x+sx*.47,.27,cz+dz],[x+sx*.54,.27,cz+dz],.22,P.steel,12);b.rod([x+sx*.47,.27,cz+dz],[x+sx*.48,.27,cz+dz],.12,P.black,10);
  b.part(new T.TorusGeometry(.2,.055,5,14),P.gold,[x+sx*.58,.27,cz+dz],[0,PI/2,0]);
 }
 for(const sx of [-1,1]){b.box([x+sx*.46,.87,cz],[.07,.08,1.2],P.gold);b.box([x+sx*.46,.63,cz],[.07,.08,1.0],P.steel)}
 b.rod([x-.34,.95,cz-.45],[x+.35,1.1,cz-.55],.025,P.steel,5);b.rod([x-.34,.95,cz+.45],[x+.35,1.1,cz+.5],.025,P.steel,5);
 b.box([x,.84,cz-.58],[.64,.15,.06],P.steel,[0,0,.2]);
 for(let i=0;i<4;i++)b.part(new T.DodecahedronGeometry(.13+(i%2)*.04,0),i%2?P.darkStone:P.iron,[x-.22+(i%2)*.4,.99,cz-.25+(i%3)*.2],[i*.4,i*.7,0]);
 for(const [dx,dz,h] of [[-.85,.45,.42],[-.6,.8,.28],[.78,-.35,.36]]){
  b.ell([x+dx,.1,cz+dz],[.26,.16,.24],P.darkStone,8);b.ell([x+dx+.05,.2,cz+dz],[.17,.1,.16],P.iron,7);
  if(h>.3){b.rod([x+dx,.1,cz+dz],[x+dx+.15,h+.1,cz+dz+.1],.03,P.lampLava,5,.085)}
 }
 const wx=x-.92,wz=cz-.72;
 b.rod([wx,0,wz],[wx,.7,wz],.24,P.wood,9,.2);b.rod([wx,.65,wz],[wx,.82,wz],.28,P.iron,10,.26);
 for(const y of [.42,.7])b.part(new T.TorusGeometry(.28,.035,5,16),P.steel,[wx,y,wz],[PI/2,0,0]);
 b.rod([wx-.09,.86,wz],[wx+.68,.86,wz],.04,P.iron,6);b.ell([wx+.7,.86,wz],[.14,.1,.14],P.steel,7);b.rod([wx+.7,.86,wz],[wx+.7,.86,wz-.25],.022,P.straw,5);
 b.rod([x-.68,0,z0+1.6],[x-.68,1.2,z0+1.6],.035,P.iron,5);b.box([x-.68,1.25,z0+1.6],[.2,.2,.2],P.iron);b.ell([x-.68,1.39,z0+1.6],[.09,.09,.09],P.lampRed,7);
 b.rod([x+.78,.15,cz+1.35],[x+.98,1.22,cz+1.65],.032,P.wood,5);b.box([x+1.0,1.28,cz+1.68],[.3,.36,.06],P.steel,[.3,0,.2]);
}));
 add("lava","forge",14,"172 · 熔岩锻炉：坩埚、三脚支架、钢水包、浇铸槽、吊链、火花与冷却水槽",((b,P)=>{
 const x=3.02,z=-1.55;
 for(let i=0;i<3;i++){const a=i*TAU/3+.4;b.box([x+Math.cos(a)*.6,.12,z+Math.sin(a)*.6],[.32,.24,.32],P.darkStone);b.rod([x+Math.cos(a)*.6,0,z+Math.sin(a)*.6],[x,1.92,z],.09,P.iron,7)}
 b.rod([x,1.05,z],[x,1.32,z],.58,P.black,9,.68);b.rod([x,1.3,z],[x,1.43,z],.69,P.iron,10,.66);
 b.ell([x,1.42,z],[.56,.055,.56],P.lampLava,14);b.ell([x,1.44,z],[.32,.03,.28],P.orange,10);
 for(let i=0;i<6;i++){const a=i*TAU/6;b.ell([x+Math.cos(a)*.3,1.49,z+Math.sin(a)*.3],[.1,.07,.1],P.lampLava,6)}
 b.rod([x,1.48,z],[x,1.74,z],.13,P.iron,8,.16);b.part(new T.TorusGeometry(.16,.035,5,14),P.steel,[x,1.76,z],[PI/2,0,0]);
 b.rod([x,1.74,z],[x,2.32,z+.42],.035,P.steel,6);b.rod([x,2.3,z+.42],[x,1.52,z+.82],.035,P.iron,6);
 for(const dz of [-.14,.14]){b.rod([x-.12,1.5,z+.82+dz],[x+.12,1.5,z+.82+dz],.025,P.steel,5);b.rod([x-.12,1.5,z+.82+dz],[x-.12,1.86,z+.82+dz],.025,P.steel,5)}
 b.ell([x,1.45,z+.82],[.17,.2,.16],P.iron,9);b.ell([x,1.27,z+.82],[.11,.02,.1],P.lampLava,8);
 for(let i=0;i<3;i++){const y=1.25-i*.25;b.rod([x,y,z+.82],[x,y-.1,z+1.0],.02,P.lampLava,4);b.ell([x+.05*i,y-.16,z+1.02+.14*i],[.035,.09,.035],P.orange,5)}
 for(const s of [-1,1]){const zz=z+.55+s*.34;b.box([x,.17,zz],[1.25,.22,.25],P.darkStone);b.box([x,.31,zz],[1.05,.09,.16],P.lampLava)}
 b.box([x-.52,.07,z+1.32],[.42,.12,.62],P.darkStone);b.box([x-.52,.14,z+1.32],[.34,.05,.52],P.water);b.box([x-.52,.18,z+1.32],[.26,.02,.44],P.ice);
 b.box([x-.2,.45,z+1.28],[.4,.4,.4],P.iron);for(const s of [-1,1])b.rod([x-.2+s*.2,0,z+1.28],[x-.2+s*.2,.28,z+1.28],.05,P.steel,5);
 for(const s of [-1,1])b.part(new T.TorusGeometry(.2,.04,5,16),P.steel,[x,1.86,z+s*.72],[0,0,0]);
}));
 add("lava","forge",14,"173 · 熔岩锻炉：武器架、战斧、长矛、重盾、带角头盔、护甲、链甲与火把",((b,P)=>{
 const x=3.48,z=-3.15;
 for(const sx of [-1,1]){b.rod([x+sx*.82,0,z],[x+sx*.82,1.75,z],.075,P.darkWood,7,.06);b.box([x+sx*.82,.12,z],[.32,.24,.36],P.darkStone);b.rod([x+sx*.82,1.62,z],[x+sx*.82,1.95,z],.11,P.darkWood,8,.08)}
 for(const y of [.48,1.18,1.64])b.box([x,y,z],[1.85,.1,.13],P.wood);
 for(let i=0;i<5;i++){
  const px=x-.66+i*.34;
  if(i%2===0){b.rod([px,.1,z+.18],[px,2.15,z+.18],.035,P.darkWood,6);b.box([px,2.2,z+.18],[.16,.42,.06],P.steel,[0,0,.2]);b.facet([[px,2.3,z+.18],[px+.24,2.45,z+.18],[px+.05,2.02,z+.18]],P.steel);b.facet([[px,2.3,z+.18],[px-.23,2.42,z+.18],[px-.05,2.02,z+.18]],P.steel)}
  else{b.rod([px,.1,z+.22],[px,1.92,z+.22],.035,P.darkWood,6);b.facet([[px,2.15,z+.22],[px-.15,1.7,z+.22],[px+.15,1.7,z+.22]],P.steel);b.rod([px,1.66,z+.22],[px,1.5,z+.22],.045,P.bronze,6)}
 }
 for(const [dx,y,r] of [[-.52,.88,.32],[.1,.9,.36],[.66,.95,.29]]){
  b.part(new T.TorusGeometry(r,.055,5,16),P.iron,[x+dx,y,z+.28],[0,0,0]);b.ell([x+dx,y,z+.32],[r*.56,r*.56,.09],P.darkStone,12);b.ell([x+dx,y,z+.37],[r*.23,r*.23,.04],P.gold,8);
  for(let k=0;k<4;k++)b.box([x+dx,y-r*.55+k*r*.36,z+.37],[r*1.04,.045,.035],k%2?P.gold:P.iron);
 }
 b.box([x-.35,1.47,z-.28],[.4,.32,.3],P.iron);b.ell([x-.35,1.64,z-.28],[.22,.23,.22],P.steel,10);
 for(const s of [-1,1]){b.rod([x-.35+s*.2,1.67,z-.28],[x-.35+s*.34,2.0,z-.28],.075,P.steel,7,.02);b.rod([x-.35+s*.13,1.72,z-.44],[x-.35+s*.3,1.92,z-.48],.04,P.darkStone,5)}
 b.box([x-.35,1.63,z-.45],[.3,.085,.05],P.black);b.box([x-.35,1.44,z-.45],[.16,.14,.05],P.gold);
 b.box([x+.4,1.25,z-.23],[.62,.68,.26],P.iron);b.ell([x+.4,1.28,z-.09],[.26,.32,.07],P.darkStone,10);
 for(let i=0;i<3;i++)b.box([x+.4,1.12+i*.2,z-.38],[.54,.055,.04],i%2?P.gold:P.steel);
 for(let i=0;i<6;i++){const a=i*TAU/6;b.part(new T.TorusGeometry(.12,.022,5,10),P.steel,[x+.4+Math.cos(a)*.15,1.02+Math.sin(a)*.25,z-.36],[0,0,.4])}
 b.rod([x-1.02,0,z-.3],[x-1.02,1.42,z-.3],.04,P.wood,6);b.box([x-1.02,1.46,z-.3],[.25,.14,.25],P.iron);b.ell([x-1.02,1.6,z-.3],[.13,.2,.13],P.lampLava,7);
 b.box([x+.98,.1,z+.1],[.42,.2,.6],P.darkWood);b.box([x+.98,.22,z+.1],[.2,.1,.42],P.iron);
}));
 add("lava","forge",14,"174 · 熔岩锻炉：黑曜守卫巨像、分节双腿、熔火胸甲、巨剑、符文盾、角盔与基座铭文",((b,P)=>{
 const x=-3.35,z=-3.0;
 b.rod([x,0,z],[x,.3,z],1.0,P.darkStone,8,.9);b.rod([x,.3,z],[x,.56,z],.82,P.black,8,.72);
 for(const s of [-1,1]){
  b.box([x+s*.24,1.02,z],[.36,.92,.46],P.iron);b.box([x+s*.25,.6,z],[.42,.22,.62],P.black);b.box([x+s*.25,.92,z+.22],[.3,.25,.12],P.darkStone);
  b.box([x+s*.24,1.73,z],[.45,.42,.44],P.darkStone);b.box([x+s*.24,2.15,z],[.5,.5,.48],P.iron);
  b.part(new T.TorusGeometry(.3,.06,5,16),P.gold,[x+s*.24,2.24,z],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.35,.13,6,14),P.iron,[x+s*.78,2.0,z-.1],[0,s*.4,0]);b.rod([x+s*.62,2.0,z-.14],[x+s*.98,1.8,z-.3],.18,P.darkStone,7,.04);
 }
 b.box([x,1.55,z],[.86,.56,.62],P.black);b.box([x,1.84,z],[1.12,.66,.72],P.darkStone);b.box([x,2.0,z-.37],[.8,.38,.08],P.iron);
 b.ell([x,1.98,z-.36],[.22,.24,.06],P.lampLava,10);b.box([x,2.14,z-.36],[.56,.07,.07],P.gold);
 for(const s of [-1,1]){b.box([x+s*.32,2.22,z],[.26,.12,.6],P.iron);b.box([x+s*.34,2.18,z+.08],[.2,.24,.32],P.black);b.rod([x+s*.34,2.05,z+.2],[x+s*.34,1.8,z+.3],.1,P.darkStone,6,.08)}
 b.rod([x,2.18,z],[x,2.45,z],.27,P.black,8,.22);b.ell([x,2.62,z],[.32,.36,.3],P.darkStone,10);b.box([x,2.62,z-.27],[.38,.16,.14],P.iron);
 for(const s of [-1,1]){b.rod([x+s*.19,2.78,z],[x+s*.38,3.27,z-.05],.11,P.darkStone,7,.03);b.rod([x+s*.19,2.73,z],[x+s*.36,3.22,z+.06],.065,P.lampLava,6,.015);b.ell([x+s*.08,2.66,z-.3],[.075,.045,.04],P.lampLava,7)}
 b.box([x,2.97,z+.02],[.52,.3,.38],P.iron);b.box([x,2.96,z+.22],[.34,.13,.08],P.black);
 const sx=x-.75,sz=z+.4;
 b.box([sx,.6,sz],[.12,.2,.32],P.iron);b.rod([sx,.66,sz],[sx+.22,3.25,sz+.55],.06,P.steel,7);b.box([sx+.24,3.3,sz+.58],[.1,.38,.27],P.steel,[0,0,.25]);
 b.facet([[sx+.24,3.48,sz+.58],[sx+.55,3.72,sz+.58],[sx+.36,3.26,sz+.58]],P.lampLava);b.facet([[sx+.24,3.48,sz+.58],[sx-.03,3.7,sz+.58],[sx+.16,3.26,sz+.58]],P.lampLava);
 b.rod([sx+.16,3.5,sz+.58],[sx+.2,3.86,sz+.58],.035,P.gold,5);
 const hx=x+.78,hz=z+.35;
 b.part(new T.TorusGeometry(.54,.09,6,18),P.iron,[hx,1.46,hz],[0,PI/2,0]);b.ell([hx,1.46,hz],[.49,.49,.08],P.darkStone,14);
 b.part(new T.TorusGeometry(.23,.055,5,16),P.gold,[hx,1.46,hz+.09],[0,PI/2,0]);b.rod([hx,1.46,hz+.08],[hx,1.46,hz+.13],.05,P.lampLava,6);
 for(let i=0;i<6;i++){const a=i*TAU/6;b.rod([hx,1.46,hz+.1],[hx,1.46+Math.sin(a)*.39,hz+.1+Math.cos(a)*.39],.025,P.gold,5)}
 b.box([x-.5,.36,z+.63],[.5,.1,.1],P.gold);b.box([x+.15,.36,z+.63],[1.4,.08,.06],P.lampLava);
 b.rod([x-1.1,0,z-.2],[x-1.1,1.5,z-.2],.05,P.iron,6);b.ell([x-1.1,1.58,z-.2],[.14,.17,.14],P.lampLava,7);
}));
 add("lava","forge",14,"175 · 熔岩锻炉：龙骨祭坛、龙头骨、脊椎、肋骨拱、锁链、火盆、符石与祭品台阶",((b,P)=>{
 const z=-4.25;
 b.box([0,.11,z],[3.2,.22,1.25],P.darkStone);b.box([0,.28,z],[2.9,.14,1.05],P.black);
 for(let i=0;i<4;i++)b.box([0,.13+i*.25,z+1.15-i*.08],[1.6-i*.16,.25,.36],i%2?P.black:P.darkStone);
 for(let i=0;i<9;i++){
  const x=-1.15+i*.28,y=.55+Math.sin(i*1.4)*.12;
  b.part(new T.OctahedronGeometry(.12,0),P.stone,[x,y,z],[i*.3,i*.7,0]);
 }
 for(let i=0;i<6;i++){
  const x=-.95+i*.36,y0=.62;
  b.pipe([[x,y0,z-.2],[x-.08,y0+.52,z-.42],[x+.03,y0+1.02,z-.28],[x+.1,y0+1.25,z+.02]],.06-.005*i,P.paleWood,6,10);
  b.pipe([[x+.2,y0,z+.2],[x+.28,y0+.48,z+.5],[x+.15,y0+.9,z+.42],[x+.06,y0+1.16,z+.12]],.055-i*.005,P.paleWood,6,9);
  b.ell([x-.09,y0+.55,z-.42],[.055,.075,.055],P.stone,6);
 }
 const hx=0,hy=1.78,hz=z+.05;
 b.ell([hx,hy,hz],[.3,.32,.52],P.paleWood,12);b.ell([hx,hy+.02,hz+.34],[.21,.2,.3],P.stone,10);
 for(const s of [-1,1]){b.pipe([[hx+s*.15,hy+.26,hz+.32],[hx+s*.28,hy+.4,hz+.2],[hx+s*.34,hy+.55,hz-.06]],.055,P.paleWood,6,6);
  b.ell([hx+s*.11,hy+.09,hz+.52],[.05,.04,.035],P.lampLava,6);b.rod([hx+s*.1,hy-.03,hz+.58],[hx+s*.08,hy-.1,hz+.66],.03,P.stone,5);}
 for(let i=0;i<5;i++)b.ell([hx-.16+(i%2)*.32,hy-.24-i*.025,hz+.58],[.04,.08,.035],P.stone,5);
 b.rod([hx,hy-.28,hz],[hx,hy-.55,hz-.12],.1,P.paleWood,7,.08);
 for(let i=0;i<5;i++){const y=hy+i*.17;b.part(new T.TorusGeometry(.23,.04,5,14),P.gold,[hx,y,hz-.42],[0,0,i%2?.2:0]);}
 for(const s of [-1,1]){
  b.rod([s*1.35,.28,z],[s*1.35,1.05,z],.07,P.wood,6);b.box([s*1.35,.18,z],[.4,.3,.4],P.iron);
  b.rod([s*1.35,1.0,z],[s*1.58,1.5,z+.15],.035,P.iron,5);b.rod([s*1.58,1.5,z+.15],[s*1.58,1.5,z+.15],.1,P.iron,6);
  b.part(new T.TorusGeometry(.16,.025,5,12),P.iron,[s*1.58,1.18,z+.15],[PI/2,0,0]);
  for(let i=0;i<5;i++)b.part(new T.TorusGeometry(.11,.022,5,10),P.iron,[s*1.58+Math.sin(i*1.4)*.04,1.1-i*.16,z+.15],[PI/2,0,i*.6]);
  b.rod([s*1.58,.34,z+.15],[s*1.58,.95,z+.15],.21,P.bronze,9,.26);b.ell([s*1.58,1.02,z+.15],[.24,.08,.24],P.lampLava,10);
  b.ell([s*.72,.45,z+.66],[.24,.12,.24],P.iron,8);b.ell([s*.7,.56,z+.66],[.12,.06,.12],P.lampLava,7);
 }
 b.box([0,.37,z+.68],[1.2,.1,.22],P.gold);b.box([0,.48,z+.68],[.34,.08,.18],P.darkStone);
}));
 add("lava","forge",14,"176 · 熔岩锻炉：黑岩熔岩瀑、山体折面、发光流纹、铁栅、跌落池、蒸汽与冷却石",((b,P)=>{
 const x=-3.75,z=.62;
 b.box([x,.55,z],[1.05,1.1,1.85],P.darkStone,[0,0,.14]);b.box([x+.15,1.25,z],[.9,1.2,1.55],P.black,[0,0,.1]);b.box([x+.25,2.05,z],[.68,1.25,1.25],P.iron,[0,0,.08]);
 for(let i=0;i<7;i++){b.facet([[x+.12,2.55-i*.28,z-.72+i*.1],[x+.52,2.55-i*.28,z-.55+i*.1],[x+.55,2.3-i*.28,z+.45-i*.12],[x+.18,2.3-i*.28,z+.58-i*.1]],i%2?P.lampLava:P.orange)}
 for(let i=0;i<5;i++)b.ell([x+.46,1.95-i*.35,z-.25-i*.08],[.27,.28,.32],P.lampLava,9);
 b.ell([x+.62,.08,z-.35],[1.05,.05,.78],P.lampLava,14);b.ell([x+.62,.13,z-.35],[.72,.025,.48],P.orange,12);
 for(let i=0;i<7;i++){const zz=z-1.0+i*.25;b.rod([x+.65,1.42,zz],[x+.65,2.0,zz],.025,P.iron,5);b.rod([x+.25,1.45,zz],[x+.65,1.4,zz],.025,P.iron,5);b.rod([x+.65,2.0,zz],[x+1.05,2.25,zz],.025,P.steel,5)}
 for(let i=0;i<5;i++){const zz=z-.9+i*.38;b.box([x+.65,1.9-i*.11,zz],[.08,.14,.18],P.steel,[0,0,.3])}
 for(const [dx,dy,dz,r] of [[.75,2.4,.3,.34],[.95,2.95,.15,.4],[.75,3.45,.1,.46],[.4,3.9,0,.36],[.15,4.25,-.15,.25]]){b.ell([x+dx,dy,z+dz],[r*.72,r,r*.62],P.silk,8);b.ell([x+dx-.05,dy+.1,z+dz],[r*.45,r*.6,r*.4],P.lightStone,7)}
 for(const [dx,dz,r] of [[.95,-.75,.32],[.15,-.45,.27],[1.05,-.1,.26]]){b.ell([x+dx,.13,z+dz],[r,.13,r*.8],P.black,8);b.ell([x+dx+.04,.21,z+dz],[r*.55,.07,r*.45],P.darkStone,7)}
 b.rod([x+.15,2.55,z+.55],[x+.15,3.6,z+.55],.09,P.iron,8);b.ell([x+.15,3.68,z+.55],[.23,.13,.23],P.iron,9);b.ell([x+.15,3.85,z+.55],[.18,.22,.2],P.silk,8);
}));
 add("lava","forge",14,"177 · 熔岩锻炉：塔侧排烟烟囱、钢箍、防雨帽、阀门、压力表、侧平台、护栏与检修梯",((b,P)=>{
 const x=2.45,z=1.12;
 for(const y of [1.05,2.2,3.55,4.88,6.05,7.15])b.part(new T.TorusGeometry(.19,.035,5,16),P.steel,[x,y,z],[PI/2,0,0]);
 b.rod([x,1.05,z],[x,7.35,z],.18,P.iron,10,.15);
 b.rod([x,7.25,z],[x,7.48,z],.22,P.bronze,10,.28);b.part(new T.ConeGeometry(.34,.3,12),P.darkStone,[x,7.62,z]);b.ell([x,7.82,z],[.1,.14,.1],P.steel,7);
 b.pipe([[x-.18,2.45,z],[x-.6,2.6,z+.15],[x-.92,2.82,z+.35],[x-1.05,3.0,z+.48]],.11,P.iron,8,10);b.box([x-1.06,3.02,z+.5],[.45,.55,.45],P.darkStone);
 b.rod([x-1.3,3.02,z+.5],[x-1.58,3.02,z+.5],.045,P.bronze,6);b.part(new T.TorusGeometry(.18,.045,5,16),P.bronze,[x-1.6,3.02,z+.5],[0,PI/2,0]);
 b.rod([x-1.6,3.02,z+.5],[x-1.6,3.18,z+.5],.025,P.bronze,5);b.box([x-1.6,3.22,z+.5],[.36,.07,.09],P.iron);b.ell([x-1.62,3.23,z+.5],[.12,.035,.12],P.gold,9);
 b.rod([x-.1,4.72,z+.1],[x-.55,4.86,z+.25],.04,P.bronze,6);b.part(new T.TorusGeometry(.17,.035,5,16),P.gold,[x-.58,4.88,z+.27],[0,PI/2,0]);b.ell([x-.58,4.88,z+.3],[.13,.13,.03],P.silk,9);
 for(let i=0;i<5;i++){b.rod([x-.72,4.4, z+1.05+i*.2],[x+.64,4.4,z+1.05+i*.2],.035,P.iron,5);b.rod([x-.72,4.4,z+1.05+i*.2],[x-.72,4.83,z+1.05+i*.2],.025,P.steel,4)}
 b.box([x,4.42,z+.85],[1.45,.08,1.12],P.iron);b.box([x,4.46,z+.85],[1.3,.04,.96],P.steel);
 for(const dz of [.34,.85,1.36])b.rod([x+.72,4.46,z+dz],[x+.72,5.0,z+dz],.025,P.steel,5);b.rod([x+.72,5.0,z+.34],[x+.72,5.0,z+1.36],.028,P.steel,5);
 for(let i=0;i<9;i++)b.rod([x+.38,1.05+i*.37,z-.15],[x+.38,1.05+i*.37,z+.12],.025,P.steel,5);
 for(const s of [-1,1]){b.rod([x+.38+s*.02,1.0,z-.17],[x+.38+s*.02,4.3,z-.17],.025,P.steel,6);b.rod([x+.38+s*.02,1.0,z+.14],[x+.38+s*.02,4.3,z+.14],.025,P.steel,6)}
 b.box([x+.38,4.4,z-.02],[.5,.08,.5],P.iron);b.part(new T.TorusGeometry(.22,.035,5,18),P.lampLava,[x+.38,4.28,z-.02],[PI/2,0,0]);
}));
 add("lava","forge",14,"178 · 熔岩锻炉：工匠摊、遮篷、招牌、工具桌、铁锤、矿石篮、护目镜、水桶与熔炉小灯",((b,P)=>{
 const x=-3.35,z=4.02;
 for(const sx of [-.82,.82])for(const sz of [-.62,.62]){b.rod([x+sx,0,z+sz],[x+sx,2.15,z+sz],.055,P.darkWood,6);b.box([x+sx,.1,z+sz],[.28,.2,.28],P.black)}
 for(const s of [-1,1]){b.facet([[x-1.05,2.05,z+s*.82],[x+1.05,2.05,z+s*.82],[x+.58,2.55,z+s*.3],[x-.58,2.55,z+s*.3]],s<0?P.barnRed:P.deepRed);
  b.facet([[x+s*.95,2.05,z-.7],[x+s*.95,2.05,z+.7],[x+s*.48,2.55,z+.38],[x+s*.48,2.55,z-.38]],P.black)}
 b.box([x,2.58,z],[.8,.12,.8],P.gold);b.rod([x,2.62,z],[x,2.86,z],.06,P.darkWood,6);
 b.box([x-.45,1.92,z+.78],[1.0,.42,.06],P.darkWood,[0,.1,0]);b.box([x-.45,1.92,z+.83],[.86,.3,.025],P.silk,[0,.1,0]);b.box([x-.45,1.92,z+.86],[.36,.08,.015],P.red,[0,.1,0]);
 b.box([x-.74,.72,z],[.65,.16,.8],P.darkWood,[0,0,0]);b.box([x-.74,.84,z],[.55,.05,.7],P.paleWood,[0,0,0]);
 for(const dx of [-.98,-.52])for(const dz of [-.27,.27])b.rod([x+dx,0,z+dz],[x+dx,.66,z+dz],.045,P.iron,5);
 b.box([x-.78,.92,z-.18],[.36,.22,.08],P.iron,[0,.2,0]);b.rod([x-.78,.95,z-.18],[x-.66,1.15,z-.18],.035,P.darkWood,6);
 b.box([x-.48,.92,z+.15],[.32,.14,.16],P.steel,[0,-.3,0]);b.rod([x-.48,.97,z+.15],[x-.33,1.16,z+.15],.032,P.darkWood,6);
 b.box([x-.73,.87,z+.38],[.36,.05,.12],P.steel);b.rod([x-.73,.88,z+.38],[x-.73,.88,z+.55],.03,P.iron,5);
 b.box([x-.72,.9,z+.38],[.28,.025,.2],P.steel);
 b.part(new T.TorusGeometry(.11,.03,5,14),P.leather||P.darkWood,[x-.92,.97,z-.02],[0,.4,0]);b.part(new T.TorusGeometry(.11,.03,5,14),P.leather||P.darkWood,[x-.92,.97,z-.02],[PI/2,.4,0]);
 b.part(new T.CylinderGeometry(.2,.16,.32,12),P.wood,[x-.25,.96,z-.25]);b.rod([x-.25,1.1,z-.25],[x-.16,1.3,z-.25],.03,P.wood,5);b.part(new T.TorusGeometry(.2,.03,5,16),P.iron,[x-.25,1.06,z-.25],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.2,.06,6,16),P.bronze,[x-.25,1.28,z-.25],[0,.3,0]);b.ell([x-.25,1.2,z-.25],[.16,.01,.16],P.water,9);
 for(const [dx,dz,r,c] of [[.3,-.38,.22,P.iron],[.58,.08,.2,P.lampLava],[.25,.42,.19,P.darkStone]]){
  b.part(new T.TorusGeometry(r,.05,5,16),P.straw,[x+dx,.18,z+dz],[0,0,0]);
  for(const [ox,oz] of [[-.08,0],[.06,.07],[0,-.1]])b.part(new T.DodecahedronGeometry(.085,0),c,[x+dx+ox,.2,z+dz+oz],[0,0,0]);
 }
 for(const [dx,dz] of [[.72,.52],[.78,-.45]]){b.rod([x+dx,.1,z+dz],[x+dx,.95,z+dz],.04,P.iron,6);b.box([x+dx,.99,z+dz],[.25,.15,.25],P.iron);b.ell([x+dx,1.1,z+dz],[.125,.18,.125],P.lampLava,8);b.rod([x+dx,.28,z+dz],[x+dx,.28,z+dz],.28,P.darkStone,8)}
}));
 add("aurora","icepalace",14,"179 · 极光冰宫：冰晶熊、冰狼、冰狐、冰枭、冰鹿、冰卵石与雪堆底座",((b,P)=>{
 const x=3.75,z=3.45,by=.06;
 const bear=b; // polar bear at x-0.5,z
 const bx=x-.55,bz=z;
 bear.ell([bx,.55,bz],[.38,.38,.66],P.ice,12);bear.ell([bx,.82,bz-.12],[.36,.38,.4],P.ice,11);bear.ell([bx,.96,bz+.32],[.25,.25,.25],P.ice,10);
 bear.ell([bx,.99,bz+.5],[.16,.14,.2],P.ice,9);bear.ell([bx,.86,bz+.58],[.13,.11,.14],P.deepIce,8);bear.ell([bx,.9,bz+.67],[.07,.06,.05],P.black,6);
 for(const s of [-1,1]){bear.ell([bx+s*.14,.86,bz+.47],[.07,.09,.07],P.ice,6);bear.rod([bx+s*.22,.34,bz+.4],[bx+s*.24,.07,bz+.42],.12,P.ice,7,.1);bear.rod([bx+s*.22,.34,bz-.38],[bx+s*.24,.07,bz-.42],.12,P.ice,7,.1);bear.rod([bx+s*.2,.45,bz+.2],[bx+s*.24,.2,bz+.25],.07,P.deepIce,6)}
 for(const s of [-1,1])bear.rod([bx+s*.24,.62,bz+.08],[bx+s*.56,.56,bz+.05],.12,P.ice,8,.02);
 bear.ell([bx,.11,bz],[.56,.08,.85],P.snow,12);
 const wx=bx-.85,wz=z+.1;
 bear.ell([wx,.34,wz],[.22,.23,.5],P.deepIce,10);bear.ell([wx,.5,wz+.3],[.2,.19,.2],P.ice,9);bear.ell([wx,.46,wz+.46],[.11,.09,.14],P.ice,8);
 for(const s of [-1,1]){bear.facet([[wx+s*.08,.59,wz+.28],[wx+s*.13,.75,wz+.3],[wx+s*.15,.58,wz+.36]],P.ice);bear.rod([wx+s*.14,.16,wz+.24],[wx+s*.16,.04,wz+.28],.055,P.deepIce,5);}
 bear.facet([[wx,.47,wz-.48],[wx+.16,.62,wz-.9],[wx-.1,.42,wz-.75]],P.deepIce);bear.facet([[wx,.47,wz-.48],[wx-.14,.65,wz-.86],[wx+.08,.42,wz-.72]],P.ice);
 const fx=x+.15,fz=z+.45;
 bear.ell([fx,.3,fz],[.2,.2,.32],P.ice,10);bear.ell([fx,.44,fz+.22],[.17,.17,.18],P.ice,9);bear.ell([fx,.41,fz+.36],[.09,.075,.11],P.snow,8);
 for(const s of [-1,1]){bear.facet([[fx+s*.07,.52,fz+.2],[fx+s*.1,.67,fz+.22],[fx+s*.12,.5,fz+.26]],P.deepIce);bear.rod([fx+s*.11,.13,fz+.17],[fx+s*.11,.03,fz+.22],.045,P.ice,5);}
 bear.pipe([[fx,.35,fz-.28],[fx+.12,.55,fz-.5],[fx+.05,.72,fz-.65]],.085,P.ice,6,9);bear.ell([fx+.05,.76,fz-.68],[.09,.1,.11],P.snow,7);
 const dx=x-.5,dz=z+1.0;
 bear.ell([dx,.55,dz],[.28,.27,.46],P.ice,10);bear.rod([dx,.7,dz-.28],[dx,1.1,dz-.42],.12,P.ice,7,.1);bear.ell([dx,1.18,dz-.46],[.16,.17,.2],P.ice,9);
 for(const s of [-1,1]){bear.rod([dx+s*.12,1.14,dz-.5],[dx+s*.25,1.48,dz-.5],.035,P.deepIce,6,.02);bear.rod([dx+s*.24,1.48,dz-.5],[dx+s*.38,1.72,dz-.48],.022,P.ice,5,.01);bear.rod([dx+s*.17,.2,dz+.3],[dx+s*.19,.03,dz+.34],.07,P.ice,6);}
 for(let i=0;i<4;i++)bear.part(new T.OctahedronGeometry(.085,0),i%2?P.lampCyan:P.lampIce,[dx-.15+(i%2)*.3,1.35+(i%3)*.11,dz-.5]);
 const ox=x+.65,oz=z+.82;
 bear.rod([ox-.1,0,oz],[ox,1.35,oz],.06,P.deepIce,6);bear.ell([ox,.73,oz],[.23,.3,.22],P.ice,10);bear.ell([ox,.95,oz-.02],[.19,.18,.18],P.snow,9);
 for(const s of [-1,1]){bear.ell([ox+s*.09,.98,oz-.14],[.055,.055,.025],P.lampCyan,6);bear.facet([[ox+s*.12,.92,oz-.12],[ox+s*.24,.89,oz-.14],[ox+s*.14,.8,oz-.1]],P.deepIce);bear.ell([ox+s*.15,1.2,oz],[.11,.18,.09],P.ice,7)}
 bear.facet([[ox,1.05,oz+.15],[ox+.1,1.14,oz+.25],[ox-.06,1.1,oz+.25]],P.gold);
 bear.ell([x+.1,.17,z+1.2],[.28,.12,.24],P.snow,8);bear.ell([x+.55,.12,z+.1],[.22,.1,.28],P.snow,8);
}));
 add("aurora","icepalace",14,"180 · 极光冰宫：冰封王座、冰狐、王冠、冰灯、宝石、阶梯、霜纹披风与后侧冰柱",((b,P)=>{
 const x=0,z=4.95;
 for(let i=0;i<4;i++)b.box([x,.1+i*.18,z+.82-i*.24],[1.85-i*.12,.18,.5],i%2?P.ice:P.deepIce);
 b.box([x,.75,z+.05],[1.25,.24,1.15],P.deepIce);b.box([x,.95,z],[1.25,1.25,.35],P.ice,[-.08,0,0]);
 b.box([x-.62,.9,z+.05],[.16,.8,.95],P.deepIce);b.box([x+.62,.9,z+.05],[.16,.8,.95],P.deepIce);
 for(const dx of [-.6,.6]){b.rod([x+dx,1.02,z+.45],[x+dx,2.05,z+.42],.15,P.ice,8,.1);b.part(new T.OctahedronGeometry(.19,0),P.lampCyan,[x+dx,2.16,z+.42]);b.ell([x+dx,1.06,z+.6],[.16,.22,.08],P.lampIce,7)}
 b.part(new T.ConeGeometry(.75,.9,5),P.deepIce,[x,1.85,z-.15]);
 for(let i=0;i<5;i++){const a=i*TAU/5;b.part(new T.OctahedronGeometry(.17,0),P.ice,[x+Math.cos(a)*.6,1.4+((i%2)*.2),z-.12+Math.sin(a)*.25]);b.ell([x+Math.cos(a)*.6,1.46,z-.08+Math.sin(a)*.25],[.06,.11,.06],P.lampCyan,6)}
 for(const s of [-1,1]){b.part(new T.TorusGeometry(.33,.045,5,20),P.gold,[x+s*.72,1.95,z+.42],[0,s*.3,0]);
  b.facet([[x+s*.6,2.22,z+.38],[x+s*.9,2.74,z+.42],[x+s*.7,2.45,z+.28]],P.ice);b.facet([[x+s*.6,2.22,z+.38],[x+s*.72,2.66,z+.52],[x+s*.9,2.74,z+.42]],P.lampIce);
  b.rod([x+s*.8,1.9,z+.46],[x+s*.98,2.42,z+.5],.04,P.gold,5);
 }
 for(let i=0;i<7;i++){const a=-.7+i*.23;b.facet([[x,2.0,z+.4],[x+Math.sin(a)*1.0,1.9-i*.1,z+.28+Math.cos(a)*.2],[x+Math.sin(a+.1)*.9,.45+i*.12,z+.35]],i%2?P.lampCyan:P.lampIce);}
 b.part(new T.TorusGeometry(.21,.05,5,16),P.gold,[x,2.39,z+.42]);b.part(new T.OctahedronGeometry(.11,0),P.lampCyan,[x,2.39,z+.42]);
 for(const [dx,dz] of [[-.93,.35],[.94,.35],[-.6,.9],[.62,.92]]){
  b.rod([x+dx,.1,z+dz],[x+dx,.48,z+dz],.1,P.ice,7);b.part(new T.OctahedronGeometry(.16,0),P.lampCyan,[x+dx,.58,z+dz]);b.ell([x+dx,.59,z+dz],[.06,.11,.06],P.lampIce,6);
 }
 const fx=x-1.02,fz=z+.82;
 b.ell([fx,.33,fz],[.18,.18,.38],P.ice,9);b.ell([fx,.45,fz+.25],[.16,.16,.17],P.ice,9);b.ell([fx,.52,fz+.36],[.1,.11,.1],P.snow,8);
 for(const s of [-1,1]){b.facet([[fx+s*.07,.52,fz+.17],[fx+s*.12,.78,fz+.17],[fx+s*.14,.53,fz+.24]],P.deepIce);b.facet([[fx+s*.06,.55,fz+.22],[fx+s*.09,.7,fz+.22],[fx+s*.11,.56,fz+.26]],P.lampCyan);b.rod([fx+s*.1,.14,fz+.15],[fx+s*.11,.03,fz+.2],.045,P.ice,5);}
 b.pipe([[fx-.1,.32,fz-.35],[fx-.3,.54,fz-.62],[fx-.18,.77,fz-.78],[fx-.36,.98,fz-.86]],.09,P.ice,7,10);b.ell([fx-.38,1.03,fz-.88],[.14,.17,.15],P.lampIce,8);
 for(let i=0;i<4;i++)b.part(new T.OctahedronGeometry(.06,0),P.lampCyan,[fx-.36+(i%2)*.1,1.3+i*.11,fz-.88]);
}));
 add("aurora","icepalace",14,"181 · 极光冰宫：冰钓营地、冰洞、钓竿、小帐篷、鱼篓、折叠凳、冰灯、雪橇与冰冻鱼",((b,P)=>{
 const x=-3.75,z=3.5;
 b.rod([x,.05,z],[x,.1,z],.62,P.ice,16,.58);b.ell([x,.08,z],[.28,.025,.28],P.water,12);b.ell([x,.095,z],[.22,.015,.22],P.deepIce,10);
 b.part(new T.TorusGeometry(.3,.045,5,18),P.snow,[x,.11,z],[PI/2,0,0]);
 b.rod([x,.08,z],[x,1.32,z+.3],.022,P.darkWood,5);b.rod([x,1.32,z+.3],[x+.22,1.39,z+.48],.02,P.straw,4);
 b.rod([x-.15,1.28,z+.26],[x+.18,1.28,z+.26],.025,P.steel,5);b.part(new T.TorusGeometry(.09,.025,5,12),P.gold,[x+.24,1.38,z+.52]);
 b.part(new T.TorusGeometry(.08,.02,5,10),P.steel,[x,1.22,z+.25]);b.ell([x,1.18,z+.24],[.055,.08,.055],P.red,6);
 b.part(new T.TorusGeometry(.2,.045,5,14),P.ice,[x+.5,1.0,z+.8],[PI/2,0,0]);
 b.ell([x+.5,1.02,z+.8],[.16,.16,.2],P.blue||P.deepIce,8);
 for(const s of [-1,1]){b.rod([x+.42+s*.12,0,z+.75],[x+.5+s*.1,1.0,z+.8],.025,P.deepIce,5);b.rod([x+.5+s*.1,1.0,z+.8],[x+.5+s*.16,1.18,z+.78],.022,P.ice,5)}
 b.part(new T.ConeGeometry(.52,.7,5),P.deepIce,[x+.55,1.7,z-.55],[0,0,0]);b.facet([[x+.55,2.08,z-.55],[x+1.12,1.36,z-.55],[x+.55,1.34,z-.55]],P.ice);
 b.facet([[x+.55,2.08,z-.55],[x+.55,1.34,z-.55],[x+.0,1.38,z-.55]],P.deepIce);b.facet([[x+.55,1.34,z-.55],[x+1.12,1.36,z-.55],[x+.7,1.1,z-.1]],P.ice);
 b.rod([x+.55,2.07,z-.55],[x+.55,2.38,z-.55],.04,P.gold,5);b.ell([x+.55,2.45,z-.55],[.1,.11,.1],P.lampCyan,7);
 b.box([x+.55,.12,z-.55],[1.0,.12,.9],P.snow);
 b.box([x-.28,.33,z+.7],[.35,.06,.35],P.darkWood);b.rod([x-.42,.1,z+.7],[x-.42,.3,z+.7],.03,P.iron,5);b.rod([x-.14,.1,z+.7],[x-.14,.3,z+.7],.03,P.iron,5);
 b.part(new T.CylinderGeometry(.16,.13,.32,10),P.wood,[x+.82,.24,z+.6]);b.rod([x+.82,.4,z+.6],[x+.82,.52,z+.6],.025,P.straw,5);b.part(new T.TorusGeometry(.16,.025,5,14),P.iron,[x+.82,.36,z+.6],[PI/2,0,0]);
 b.box([x-.72,.06,z-.35],[1.1,.07,.28],P.darkWood);for(const dx of [-.9,-.55])b.rod([x+dx,.07,z-.35],[x+dx,.13,z-.35],.07,P.darkWood,5);
 b.box([x-.74,.25,z-.35],[.75,.22,.35],P.straw);b.rod([x-.74,.2,z-.5],[x-.74,.35,z-.5],.04,P.wood,5);
 for(let i=0;i<3;i++)b.ell([x-.98+i*.24,.37,z-.35],[.08,.1,.12],P.steel,7);
 b.rod([x-.8,0,z-.9],[x-.8,.9,z-.9],.045,P.iron,5);b.box([x-.8,.94,z-.9],[.27,.08,.27],P.ice);b.ell([x-.8,1.04,z-.9],[.12,.17,.12],P.lampCyan,7);
 for(const [dx,dz] of [[-.3,-1.0],[.35,-.95],[.8,-1.2]])b.ell([x+dx,.08,z+dz],[.24,.07,.18],P.snow,7);
}));
 add("aurora","icepalace",14,"182 · 极光冰宫：冰堡箭塔、垛口、瞭望窗、冰梯、旗绳、信号灯、冰墙与雪堆",((b,P)=>{
 const x=4.45,z=-2.65;
 b.rod([x,0,z],[x,.22,z],.94,P.deepIce,10,.86);b.rod([x,.22,z],[x,3.75,z],.72,P.ice,10,.64);
 for(const y of [.42,1.3,2.2,3.05,3.72])b.part(new T.TorusGeometry(.74-(y*.06),.055,5,18),P.snow,[x,y,z],[PI/2,0,0]);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.box([x+Math.cos(a)*.62,4.0,z+Math.sin(a)*.62],[.34,.45,.34],i%2?P.ice:P.deepIce,[0,-a,0]);b.ell([x+Math.cos(a)*.62,4.26,z+Math.sin(a)*.62],[.19,.07,.19],P.snow,7)}
 b.rod([x,3.78,z],[x,4.95,z],.4,P.ice,8,.18);b.part(new T.ConeGeometry(.64,.85,8),P.deepIce,[x,5.22,z]);b.ell([x,5.66,z],[.12,.16,.12],P.lampCyan,7);
 for(const [y,a] of [[1.5,-.3],[2.45,.8],[3.2,-.2]]){const c=Math.cos(a),s2=Math.sin(a);b.box([x+c*.66,y,z+s2*.66],[.28,.42,.08],P.lampCyan,[0,-a,0]);b.box([x+c*.68,y,z+s2*.68],[.19,.31,.035],P.deepIce,[0,-a,0]);}
 b.box([x-.82,.48,z+.2],[.2,.9,.45],P.deepIce);b.box([x-.82,.94,z+.2],[.18,.1,.45],P.snow);
 for(let i=0;i<11;i++)b.rod([x-.64,.12+i*.33,z+.18],[x-.64,.12+i*.33,z+.52],.025,P.snow,5);
 b.rod([x+.48,4.4,z],[x+.48,6.35,z],.025,P.steel,5);b.facet([[x+.48,6.25,z],[x+.48,5.55,z],[x+1.06,5.75,z+.15],[x+.85,6.15,z+.09]],P.lampCyan);
 b.facet([[x+.48,5.9,z],[x+.48,5.55,z],[x+1.06,5.75,z+.15],[x+.8,5.95,z+.1]],P.lampIce);
 for(let i=0;i<3;i++){b.rod([x+.48,6.32-i*.28,z],[x+.82,6.25-i*.28,z],.018,P.steel,4);b.ell([x+.86,6.0-i*.28,z],[.08,.09,.08],i%2?P.lampPink:P.lampCyan,6)}
 b.box([x-.12,3.86,z+.88],[.28,.34,.25],P.iron);b.ell([x-.12,4.05,z+.88],[.11,.13,.11],P.lampRed,7);b.rod([x-.12,3.68,z+.88],[x-.12,3.36,z+.88],.03,P.steel,5);
 for(let i=0;i<4;i++)b.ell([x-.8, .1+i*.02,z- .9],[.42,.1,.34],P.snow,8);
 b.pipe([[x+.5,3.8,z-.5],[x+1.0,3.4,z-.8],[x+1.15,2.7,z-.9]],.045,P.ice,6,8);b.ell([x+1.16,2.64,z-.9],[.12,.16,.12],P.lampIce,7);
}));
 add("aurora","icepalace",14,"183 · 极光冰宫：冰晶森林、柱状晶簇、雪蘑菇、蓝冰灯、冰柱、发光孢子与冻苔",((b,P)=>{
 const x=-4.75,z=-2.4;
 for(let i=0;i<8;i++){
  const a=i*2.15,dx=Math.cos(a)*(.25+(i%3)*.22),dz=Math.sin(a)*(.25+(i%2)*.25),h=1.0+(i%3)*.48;
  b.rod([x+dx,.05,z+dz],[x+dx+.12,h,z+dz+.08],.16-(i%3)*.025,i%2?P.ice:P.deepIce,6,.035);
  b.rod([x+dx+.12,h,z+dz+.08],[x+dx+.18,h+.38,z+dz+.12],.075,P.ice,6,.005);
  b.part(new T.OctahedronGeometry(.14+(i%2)*.05,0),P.lampCyan,[x+dx+.16,h+.22,z+dz+.1]);
  for(let k=0;k<3;k++)b.rod([x+dx+.03*k,h*.55,z+dz+.02*k],[x+dx+.22+h*.12*Math.cos(k*2.1),h*.68,z+dz+.2*Math.sin(k*2.1)],.045,P.deepIce,5,.01);
  b.ell([x+dx,.08,z+dz],[.3,.09,.25],P.snow,8);
 }
 for(const [dx,dz] of [[.55,.5],[.75,-.2],[-.15,.8]]){
  b.rod([x+dx,.08,z+dz],[x+dx,.38,z+dz],.07,P.paleWood,6);b.part(new T.ConeGeometry(.38,.22,8),P.snow,[x+dx,.5,z+dz]);
  for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([x+dx+Math.cos(a)*.22,.44,z+dz+Math.sin(a)*.2],[.08,.04,.08],P.silk,6)}b.ell([x+dx,.48,z+dz],[.07,.05,.07],P.lampCyan,6);
 }
 for(let i=0;i<5;i++){const dx=-.5+(i%3)*.42,dz=-.45+(i%2)*.5;b.ell([x+dx,.1,z+dz],[.22,.09,.17],P.moss,7);b.ell([x+dx,.17,z+dz],[.12,.05,.09],P.snow,6)}
 for(const [dx,dz,h] of [[-.75,.15,.85],[.1,-.62,1.1],[.68,.65,.75]]){
  b.box([x+dx,.2,z+dz],[.22,.3,.22],P.deepIce);b.ell([x+dx,.39,z+dz],[.11,.17,.11],P.lampCyan,8);
  b.rod([x+dx-.08,.42,z+dz],[x+dx-.15,h,z+dz-.1],.04,P.ice,5,.005);b.rod([x+dx+.08,.42,z+dz],[x+dx+.13,h-.16,z+dz+.08],.04,P.ice,5,.005);
  b.ell([x+dx,.49,z+dz],[.22,.07,.2],P.snow,7);
 }
 for(let i=0;i<8;i++){const a=i*2.4,r=.45+(i%4)*.14;b.ell([x+Math.cos(a)*r,.75+((i%3)*.2),z+Math.sin(a)*r],[.035,.035,.035],i%2?P.lampIce:P.lampCyan,5)}
 b.part(new T.TorusGeometry(.35,.045,5,16),P.snow,[x+.4,.13,z+.5],[PI/2,0,0]);
}));
 add("aurora","icepalace",14,"184 · 极光冰宫：冰晶驯鹿雪橇、缰绳、铃铛、礼物盒、冰灯、车辕、鞍垫与雪堆",((b,P)=>{
 const x=3.55,z=4.95;
 for(const sx of [-1,1]){
  b.box([x+sx*.28,.24,z-.45],[.1,.09,1.25],P.wood);b.part(new T.TorusGeometry(.63,.06,5,22),P.steel,[x+sx*.28,.27,z-.35],[0,PI/2,0]);
  for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([x+sx*.28,.27,z-.35],[x+sx*.28,.27+Math.sin(a)*.6,z-.35+Math.cos(a)*.6],.025,P.gold,5)}
  b.box([x+sx*.28,.55,z+.1],[.12,.42,.12],P.ice);b.rod([x+sx*.28,.77,z+.1],[x+sx*.28,1.02,z+.1],.035,P.gold,5);
 }
 for(let i=0;i<4;i++)b.box([x,.6,z-.8+i*.35],[.7,.09,.3],P.barnRed);
 b.box([x,.8,z+.1],[.9,.65,.72],P.deepIce);b.box([x,.82,z+.1],[.78,.5,.6],P.lampCyan);b.box([x,1.08,z-.28],[.92,.1,.1],P.gold);
 b.ell([x+.26,.78,z-.12],[.18,.24,.18],P.ice,8);b.box([x-.3,.82,z+.28],[.26,.32,.22],P.silk);b.rod([x-.3,.98,z+.28],[x-.3,1.12,z+.28],.03,P.red,5);
 b.rod([x-.45,.83,z+.28],[x-.45,1.08,z+.28],.03,P.red,5);b.box([x+.45,.95,z+.3],[.35,.08,.4],P.darkWood);b.rod([x+.45,.95,z+.3],[x+.58,1.08,z+.3],.03,P.gold,5);
 const rx=x-1.55,rz=z+.25;
 b.ell([rx,1.0,rz],[.26,.29,.62],P.ice,11);b.rod([rx+.45,.98,rz+.42],[rx+.82,1.28,rz+.58],.11,P.ice,7,.085);
 b.ell([rx+.87,1.32,rz+.6],[.14,.15,.16],P.ice,9);b.ell([rx+.98,1.27,rz+.67],[.09,.075,.11],P.ice,8);
 for(const s of [-1,1])b.rod([rx+.83+s*.12,1.38,rz+.58],[rx+.98+s*.16,1.72,rz+.5],.03,P.deepIce,6,.01);
 for(let i=0;i<4;i++){const a=i*1.57+.3;b.rod([rx+Math.cos(a)*.25,1.66+((i%2)*.22),rz+.28+Math.sin(a)*.16],[rx+Math.cos(a+.4)*.35,1.86+((i%2)*.22),rz+.28+Math.sin(a+.4)*.16],.035,P.lampCyan,5,.01)}
 for(const s of [-1,1]){for(const dz of [-.38,.38]){b.rod([rx+s*.16,.85,rz+dz],[rx+s*.2,.05,rz+dz+.12],.055,P.deepIce,6);b.ell([rx+s*.2,.06,rz+dz+.12],[.1,.06,.13],P.snow,6)}b.rod([rx+s*.2,.72,rz-.02],[rx+s*.2,.09,rz-.02],.05,P.ice,6)}
 b.rod([rx+.5,.78,rz+.58],[rx+.5,.13,rz+.65],.05,P.ice,6);b.rod([rx+.5,.85,rz+.58],[rx+.5,1.2,rz+.7],.035,P.ice,6);
 b.rod([rx+.5,.85,rz+.58],[x-.42,.85,z+.28],.022,P.red,5);b.rod([rx+.5,1.18,rz+.68],[x-.42,1.02,z+.24],.022,P.red,5);
 b.part(new T.TorusGeometry(.11,.035,5,14),P.gold,[rx+.6,1.1,rz+.5],[0,0,.3]);b.ell([rx+.6,.98,rz+.5],[.065,.08,.065],P.gold,7);
 for(const [dx,dz,c] of [[-.6,.35,P.red],[-.6,.75,P.lampCyan],[.7,.85,P.gold]]){b.box([rx+dx,.16,rz+dz],[.34,.26,.34],c);b.box([rx+dx,.3,rz+dz],[.36,.06,.36],P.gold);b.box([rx+dx,.16,rz+dz],[.08,.26,.36],P.silk);b.box([rx+dx,.16,rz+dz],[.36,.26,.08],P.silk);b.ell([rx+dx,.34,rz+dz],[.07,.07,.07],P.gold,6)}
 b.rod([x+1.05,0,z+.45],[x+1.05,1.15,z+.45],.045,P.darkWood,6);b.part(new T.OctahedronGeometry(.14,0),P.lampCyan,[x+1.05,1.25,z+.45]);b.ell([x+1.05,1.26,z+.45],[.06,.1,.06],P.lampIce,6);
 b.ell([x,.06,z+.2],[.9,.08,.6],P.snow,10);
}));
 add("aurora","icepalace",14,"185 · 极光冰宫：冰屋、拱形入口、毛皮床、油灯、晾鱼架、雪橇、冰桌、兽皮地毯与烟囱",((b,P)=>{
 const x=-2.2,z=-3.55;
 const dome=[[0,.25,.1,.95],[0,.65,.08,.86],[0,1.0,.05,.72],[0,1.3,.02,.55],[0,1.5,0,.34]];
 for(const [dx,dy,dz,r] of dome){b.ell([x+dx,dy,z+dz],[r,r*.55,r],P.snow,14);b.ell([x+dx,dy-.08,z+dz+.02],[r*.96,r*.4,r*.96],P.ice,12)}
 for(let i=0;i<4;i++){b.box([x-.42+i*.25,.22,z+.84],[.22,.44,.25],i%2?P.ice:P.snow,[0,0,.12*(i-1.5)]);b.box([x-.42+i*.25,.44,z+ .86],[.2,.12,.3],P.snow)}
 for(let i=0;i<7;i++){const a=-.9+i*.3;b.box([x+Math.sin(a)*.9,.6-i*.055,z+Math.cos(a)*.88],[.22,.25,.12],i%2?P.ice:P.deepIce,[0,-a,0]);}
 b.box([x,.12,z+.1],[1.5,.16,1.1],P.darkWood);b.ell([x-.1,.3,z+.1],[.62,.12,.42],P.sandDark,12);
 for(let i=0;i<7;i++){b.ell([x-.55+i*.14,.29,z+.1+Math.sin(i*1.4)*.16],[.12,.06,.28],P.wood,7)}
 b.part(new T.TorusGeometry(.1,.04,5,12),P.iron,[x+.55,.4,z+.35],[PI/2,0,0]);b.ell([x+.55,.46,z+.35],[.085,.1,.085],P.lamp,8);b.box([x+.55,.39,z+.35],[.3,.06,.3],P.gold);
 b.box([x+.42,.34,z-.25],[.62,.08,.42],P.ice);for(const dx of [-.42,.42])for(const dz of [-.2,.2])b.rod([x+.65+dx*.5,0,z-.25+dz],[x+.65+dx*.5,.33,z-.25+dz],.055,P.ice,6);
 b.ell([x+.68,.41,z-.25],[.14,.06,.2],P.silk,9);b.ell([x+.68,.45,z-.25],[.16,.02,.22],P.gold,10);
 for(const dx of [-.82,.74]){b.rod([x+dx,0,z-.4],[x+dx,1.45,z-.4],.045,P.wood,6);b.rod([x- .95,1.35,z-.4],[x+.86,1.35,z-.4],.035,P.darkWood,5);b.ell([x+dx,1.48,z-.4],[.09,.07,.09],P.snow,6)}
 for(let i=0;i<4;i++){b.rod([x-.7+i*.4,1.35,z-.4],[x-.7+i*.4,1.06,z-.4],.022,P.straw,4);b.ell([x-.7+i*.4,1.0,z-.4],[.06,.13,.08],P.steel,7);b.facet([[x-.7+i*.4,.84,z-.42],[x-.7+i*.4,.85,z-.44],[x-.7+i*.4,.99,z-.36]],P.steel)}
 b.rod([x+.55,1.35,z+.35],[x+.55,1.78,z+.35],.09,P.iron,7);b.ell([x+.55,1.82,z+.35],[.23,.08,.23],P.iron,8);
 b.ell([x-.45,.12,z+.85],[.55,.08,.3],P.snow,9);
 for(let i=0;i<5;i++)b.ell([x-.4+i*.2,.56,z+.83],[.08,.02,.14],i%2?P.lampCyan:P.lampIce,6);
 b.box([x-.65,.16,z-.5],[.95,.07,.28],P.darkWood);for(const dx of [-.85,-.45])b.rod([x+dx,.16,z-.5],[x+dx,.22,z-.5],.07,P.darkWood,5);
}));
 add("orbit","stargate",14,"186 · 星环天城星门：左塔观景台、悬挑甲板、玻璃栏、旋转椅、望远镜、星图桌与检修梯",((b,P)=>{
 const x=-10.05,z=0;
 b.box([x,8.88,0],[3.15,.22,3.2],P.steel);b.box([x,9.0,0],[2.9,.06,2.95],P.darkStone);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*1.48,8.85,z+sz*1.5],[x+sx*1.48,9.86,z+sz*1.5],.045,P.gold,6);b.ell([x+sx*1.48,9.9,z+sz*1.5],[.09,.09,.09],P.lampCyan,7);
  b.box([x+sx*1.48,9.4,z+sz*.75],[.045,.72,1.32],P.iron);
 }
 for(const sz of [-1,1]){b.box([x,9.86,z+sz*1.5],[2.98,.07,.07],P.gold);b.box([x,9.42,z+sz*1.5],[2.84,.72,.045],P.glass);for(const dx of [-.72,0,.72])b.rod([x+dx,9.02,z+sz*1.5],[x+dx,9.84,z+sz*1.5],.018,P.steel,5)}
 for(const sx of [-1,1]){b.box([x+sx*1.48,9.86,z],[.07,.07,2.98],P.gold);b.box([x+sx*1.48,9.42,z],[.045,.72,2.84],P.glass);for(const dz of [-.7,0,.7])b.rod([x+sx*1.48,9.02,z+dz],[x+sx*1.48,9.84,z+dz],.018,P.steel,5)}
 for(const [dx,dz] of [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])b.rod([x+dx*.82,8.78,z+dz*.82],[x+dx,8.84,z+dz],.035,P.iron,5);
 const tx=x+.35,tz=z+.2;
 for(let i=0;i<3;i++){const a=i*TAU/3;b.rod([tx,9.02,tz],[tx+Math.cos(a)*.36,9.6,tz+Math.sin(a)*.36],.035,P.steel,5);b.rod([tx+Math.cos(a)*.36,9.6,tz+Math.sin(a)*.36],[tx+Math.cos(a)*.48,9.06,tz+Math.sin(a)*.48],.03,P.iron,5)}
 b.rod([tx,9.55,tz],[tx+.35,10.02,tz+.32],.11,P.bronze,10,.14);b.rod([tx+.35,10.02,tz+.32],[tx+.82,10.18,tz+.45],.075,P.bronze,9,.11);
 b.ell([tx+.86,10.19,tz+.46],[.09,.14,.14],P.lampCyan,8);b.part(new T.TorusGeometry(.12,.028,5,14),P.gold,[tx+.5,10.06,tz+.36],[0,.8,0]);
 const mx=x-.55,mz=z-.45;
 b.part(new T.CylinderGeometry(.05,.07,.66,10),P.iron,[mx,9.33,mz]);b.part(new T.CylinderGeometry(.45,.45,.07,14),P.glass,[mx,9.68,mz]);
 b.part(new T.TorusGeometry(.44,.035,5,20),P.gold,[mx,9.68,mz],[PI/2,0,0]);
 for(let i=0;i<10;i++){const a=i*TAU/10,r=.12+(i%4)*.08;b.ell([mx+Math.cos(a)*r,9.72,mz+Math.sin(a)*r],[.035,.02,.035],i%2?P.lampCyan:P.lampIce,5)}
 b.rod([mx,9.72,mz],[mx+.12,9.9,mz+.12],.018,P.lampCyan,4);b.box([mx,9.25,mz],[.74,.05,.58],P.darkStone);
 for(const [cx,cz] of [[x-.6,z+.7],[x+.75,z-.65]]){
  b.rod([cx,9.02,cz],[cx,9.25,cz],.05,P.steel,6);b.part(new T.CylinderGeometry(.22,.25,.12,12),P.darkStone,[cx,9.31,cz]);b.part(new T.TorusGeometry(.24,.04,5,16),P.steel,[cx,9.38,cz],[PI/2,0,0]);
  b.ell([cx,9.53,cz],[.13,.24,.13],P.iron,8);b.box([cx-.2,9.68,cz-.02],[.07,.42,.34],P.iron,[0,0,.1]);b.rod([cx-.28,9.55,cz-.15],[cx-.22,9.4,cz-.15],.035,P.steel,5);
 }
 for(let i=0;i<9;i++){b.rod([x+.78,5.4+i*.37,-1.1],[x+.78,5.4+i*.37,-.72],.025,P.steel,5);b.rod([x+.28,5.4+i*.37,-1.1],[x+.78,5.4+i*.37,-1.1],.025,P.steel,5)}
 for(const dz of [-1.1,-.72])b.rod([x+.28,5.2,dz],[x+.28,8.8,dz],.035,P.iron,5);
}));
 add("orbit","stargate",14,"187 · 星环天城星门：右塔指挥舱、环形玻璃、金色窗框、控制台、全息星盘、通讯天线与舱顶灯",((b,P)=>{
 const x=10.05,z=0;
 b.box([x,8.86,0],[3.15,.22,3.2],P.steel);b.box([x,9.0,0],[2.95,.06,2.95],P.darkStone);
 b.part(new T.CylinderGeometry(1.08,1.18,.14,16),P.iron,[x,9.07,0]);b.part(new T.CylinderGeometry(1.12,1.05,.82,16),P.glass,[x,9.55,0]);
 for(let i=0;i<10;i++){const a=i*TAU/10;b.rod([x+Math.cos(a)*1.08,9.14,Math.sin(a)*1.08],[x+Math.cos(a)*1.04,9.97,Math.sin(a)*1.04],.035,P.gold,5);b.box([x+Math.cos(a)*1.07,9.57,Math.sin(a)*1.07],[.08,.7,.06],P.gold,[0,-a,0])}
 b.part(new T.CylinderGeometry(1.22,1.16,.16,16),P.iron,[x,10.04,0]);b.part(new T.TorusGeometry(1.12,.055,5,24),P.lampCyan,[x,9.98,0],[PI/2,0,0]);
 b.part(new T.ConeGeometry(.72,.32,12),P.darkStone,[x,10.28,0]);b.ell([x,10.48,0],[.12,.14,.12],P.lampCyan,7);
 const cx=x-.15,cz=.35;
 b.box([cx,9.3,cz],[.95,.55,.38],P.iron,[.2,0,0]);b.box([cx,9.66,cz-.02],[.78,.05,.3],P.darkStone,[.2,0,0]);
 for(let i=0;i<5;i++)b.box([cx-.28+i*.14,9.69,cz-.05],[.07,.03,.18],i%2?P.lampCyan:P.lampIce,[.2,0,0]);
 b.rod([cx-.38,9.36,cz+.12],[cx-.52,9.57,cz+.22],.035,P.steel,5);b.ell([cx-.53,9.61,cz+.23],[.09,.07,.09],P.lampViolet,7);
 b.part(new T.TorusGeometry(.36,.035,5,22),P.gold,[cx,10.12,cz-.05],[PI/2+.2,0,0]);b.ell([cx,10.12,cz-.05],[.28,.015,.28],P.lampCyan,12);
 for(let i=0;i<5;i++){const a=i*1.2;b.ell([cx+Math.cos(a)*.17,10.24,cz+Math.sin(a)*.17],[.08,.1,.08],i%2?P.lampCyan:P.lampIce,6);b.rod([cx,10.12,cz-.05],[cx+Math.cos(a)*.17,10.24,cz+Math.sin(a)*.17],.012,P.lampCyan,4)}
 b.rod([x+.7,10.04,0],[x+.7,11.15,0],.045,P.steel,6,.025);
 b.part(new T.TorusGeometry(.22,.04,5,16),P.steel,[x+.7,11.03,0],[PI/2+.2,0,0]);b.part(new T.TorusGeometry(.16,.035,5,14),P.gold,[x+.7,11.23,0],[PI/2-.3,0,0]);
 b.rod([x+.7,11.15,0],[x+.7,11.62,0],.022,P.steel,5);b.ell([x+.7,11.66,0],[.065,.09,.065],P.lampViolet,6);
 for(const s of [-1,1]){b.rod([x+s*.93,9.0,0],[x+s*.93,8.62,0],.025,P.gold,5);b.ell([x+s*.93,8.6,0],[.07,.08,.07],P.lampCyan,6)}
 for(const [dx,dz] of [[-.75,.75],[.78,-.65]]){b.part(new T.TorusGeometry(.17,.035,5,14),P.iron,[x+dx,9.16,z+dz],[PI/2,0,0]);b.ell([x+dx,9.16,z+dz],[.12,.03,.12],P.lampCyan,8)}
}));
 add("orbit","stargate",14,"188 · 星环天城星门：双能量储罐、冷却塔、散热片、连通管、阀门、压力表、梯子与警示灯",((b,P)=>{
 const x=-6.9,z=4.35;
 b.box([x,.16,z],[3.05,.32,1.55],P.concrete);
 for(const [dx,c] of [[-.72,P.lampCyan],[.72,P.lampViolet]]){
  b.rod([x+dx,.3,z],[x+dx,2.38,z],.58,P.steel,14,.56);b.ell([x+dx,2.42,z],[.56,.16,.56],P.darkStone,12);
  for(const y of [.48,1.12,1.78,2.3])b.part(new T.TorusGeometry(.60,.04,5,20),P.gold,[x+dx,y,z],[PI/2,0,0]);
  b.ell([x+dx,1.58,z-.57],[.13,.13,.05],P.glass,9);b.ell([x+dx,1.58,z-.61],[.075,.075,.03],c,7);
  b.box([x+dx,1.22,z+.58],[.3,.5,.07],P.iron);b.rod([x+dx-.1,1.3,z+.62],[x+dx+.05,1.3,z+.62],.025,P.steel,5);
 }
 b.pipe([[x-.72,2.38,z],[x-.72,2.72,z],[x,2.86,z],[x+.72,2.72,z],[x+.72,2.38,z]],.085,P.iron,8,16);
 b.rod([x,2.86,z],[x,3.22,z],.09,P.steel,7);b.part(new T.TorusGeometry(.15,.04,5,14),P.lampCyan,[x,3.27,z],[PI/2,0,0]);
 b.pipe([[x-.72,.75,z],[x-1.15,.6,z],[x-1.55,.55,z],[x-1.8,.85,z]],.065,P.iron,7,10);
 b.part(new T.TorusGeometry(.13,.04,5,14),P.bronze,[x-1.19,.62,z],[0,0,0]);b.box([x-1.19,.62,z],[.42,.06,.06],P.gold,[0,0,.3]);
 const tx=x+1.32,tz=z-.1;
 b.box([tx,.58,tz],[.72,1.0,.82],P.darkStone);b.box([tx,1.08,tz],[.78,.12,.88],P.steel);
 b.part(new T.TorusGeometry(.27,.045,5,20),P.iron,[tx,1.18,tz],[0,0,0]);for(let i=0;i<4;i++){const a=i*PI/2;b.box([tx+Math.cos(a)*.12,1.18,tz+Math.sin(a)*.12],[.26,.06,.025],P.steel,[0,0,a])}
 b.ell([tx,1.18,tz],[.075,.075,.04],P.lampViolet,7);b.box([tx,1.42,tz],[.55,.06,.55],P.gold);
 for(let i=0;i<4;i++)b.box([tx-.32+i*.2,1.34,tz+.42],[.035,.48,.04],P.steel);
 b.box([tx,1.7,tz],[.78,.08,.2],P.iron);b.rod([tx,.1,tz-.5],[tx,.1,tz+.5],.04,P.straw,5);
 b.rod([x-.72,2.0,z-.62],[x-.72,2.8,z-.72],.03,P.iron,5);b.box([x-.72,2.82,z-.72],[.22,.22,.2],P.iron);b.ell([x-.72,2.96,z-.72],[.09,.09,.09],P.lampViolet,7);
 for(let i=0;i<7;i++)b.rod([x-.24,.36+i*.3,z-.74],[x-.24,.54+i*.3,z-.74],.022,P.steel,5);
 for(const dz of [-.82,-.66])b.rod([x-.24,.28,dz],[x-.24,2.35,dz],.025,P.steel,5);
 b.box([x,.35,z+1.16],[.78,.22,.06],P.silk);b.box([x,.38,z+1.2],[.22,.14,.02],P.lampViolet);b.box([x,.38,z+1.22],[.07,.11,.015],P.black);
}));
 add("orbit","stargate",14,"189 · 星环天城星门：全息广告牌、双立柱、星图投影、环轨、行星、数据条、全息底座与支撑斜杆",((b,P)=>{
 const x=6.7,z=4.25;
 b.box([x,.2,z],[2.95,.32,1.1],P.concrete);b.box([x,.38,z],[2.5,.08,.8],P.steel);
 for(const dx of [-.88,.88]){b.rod([x+dx,.36,z],[x+dx,1.95,z],.075,P.iron,7);b.box([x+dx,.45,z],[.38,.16,.38],P.gold);b.rod([x+dx,1.95,z],[x+dx*.82,2.25,z],.05,P.steel,6)}
 for(const dx of [-.52,.52])b.rod([x+dx,3.48,z],[x+dx*1.55,3.85,z],.03,P.steel,5);
 b.box([x,2.95,z],[2.68,1.62,.16],P.iron);b.box([x,2.95,z-.10],[2.45,1.42,.035],P.darkStone);
 b.part(new T.TorusGeometry(1.75,.055,5,30,PI),P.lampCyan,[x,3.1,z-.15],[0,0,PI+ .2]);b.part(new T.TorusGeometry(1.22,.045,5,26,PI),P.lampViolet,[x,3.02,z-.15],[0,0,PI-.25]);
 b.ell([x+.2,2.98,z-.15],[.42,.42,.015],P.lampCyan,16);b.part(new T.TorusGeometry(.58,.035,5,24),P.gold,[x+.2,2.98,z-.15],[.2,0,.4]);
 for(const [dx,dy,r,c] of [[-.8,3.39,.08,P.lampIce],[-.49,2.53,.055,P.lampCyan],[.66,3.56,.07,P.lampIce],[.9,2.56,.06,P.lampViolet],[.46,2.84,.05,P.lampCyan]]){
  b.ell([x+dx,dy,z-.17],[r,r,r],c,8);b.part(new T.TorusGeometry(r*1.6,.016,5,12),P.gold,[x+dx,dy,z-.17],[PI/2+.2,0,0]);
 }
 for(const [dx,dy,ww] of [[-.66,2.62,.46],[-.32,2.5,.28],[.15,3.44,.62],[.72,2.7,.32]])b.box([x+dx,dy,z-.175],[ww,.06,.02],P.lampCyan);
 for(let i=0;i<6;i++)b.box([x-.94+i*.08,3.32-i*.07,z-.16],[.045,.32,.025],i%2?P.lampViolet:P.lampCyan);
 for(let i=0;i<5;i++)b.box([x-.85+i*.38,2.28,z-.02],[.25,.05,.28],i%2?P.lampCyan:P.lampViolet);
 b.box([x,2.1,z+.02],[2.25,.13,.26],P.steel);b.rod([x-.8,2.1,z+.15],[x-.8,2.62,z+.15],.025,P.steel,5);b.rod([x+.8,2.1,z+.15],[x+.8,2.62,z+.15],.025,P.steel,5);
 b.pipe([[x-.5,.35,z],[x-.62,.2,z+.35],[x-.8,.08,z+.75]],.045,P.iron,6,9);b.pipe([[x+.5,.35,z],[x+.72,.2,z+.32],[x+.95,.08,z+.7]],.04,P.iron,6,9);
 b.rod([x+1.38,.1,z],[x+1.38,.82,z],.08,P.gold,6);b.ell([x+1.38,.88,z],[.13,.13,.13],P.lampViolet,7);
}));
 add("orbit","stargate",14,"190 · 星环天城星门：星港栈桥、支撑桩、系泊臂、货舱、燃料管、反重力垫、地灯、货箱与巡逻机",((b,P)=>{
 const x=-6.6,z=-4.25;
 b.box([x,.36,z],[3.7,.22,1.9],P.iron);b.box([x,.48,z],[3.5,.06,1.72],P.darkStone);
 for(const dx of [-1.5,0,1.5])for(const dz of [-.75,.75]){
  b.rod([x+dx,.12,z+dz],[x+dx,.35,z+dz],.1,P.steel,7);b.box([x+dx,.05,z+dz],[.42,.1,.42],P.concrete);
  b.box([x+dx,.53,z+dz],[.32,.05,.32],P.lampCyan);b.part(new T.TorusGeometry(.23,.035,5,16),P.steel,[x+dx,.56,z+dz],[PI/2,0,0]);
 }
 for(let i=0;i<7;i++){b.box([x-1.42+i*.46,.52,z+.78],[.06,.04,.5],P.lampCyan);b.box([x-1.42+i*.46,.52,z-.78],[.06,.04,.5],P.lampViolet)}
 const px=x+.9,pz=z-.2;
 b.box([px-.15,.88,pz],[.42,.72,.64],P.iron);b.rod([px-.15,.7,pz],[px-.15,2.65,pz],.09,P.steel,7,.07);
 b.rod([px-.15,2.42,pz],[px+.82,2.42,pz-.18],.075,P.iron,7);b.rod([px+.82,2.42,pz-.18],[px+1.05,2.18,pz-.28],.05,P.steel,6);
 b.part(new T.TorusGeometry(.22,.05,5,16),P.gold,[px+1.07,2.1,pz-.3],[0,.4,0]);b.pipe([[px+1.07,2.06,pz-.3],[px+1.02,1.82,pz-.35],[px+.86,1.62,pz-.38]],.035,P.steel,6,7);
 b.ell([px+.86,1.6,pz-.38],[.11,.11,.11],P.lampCyan,7);b.rod([px-.15,2.64,pz],[px-.15,2.92,pz],.025,P.steel,5);b.ell([px-.15,2.96,pz],[.07,.07,.07],P.lampViolet,6);
 const cx=x-1.05,cz=z-.35;
 for(const dx of [-.42,.42])for(const dz of [-.34,.34]){b.box([x+dx,.59,z+dz],[.08,1.15,.08],P.steel);b.box([x+dx,1.48,z+dz],[.35,.12,.35],P.iron)}
 b.box([cx,1.28,cz],[1.02,.62,.8],P.steel);b.box([cx,1.63,cz],[.92,.12,.7],P.barnRed);b.box([cx,1.3,cz+.41],[.6,.42,.06],P.iron);
 b.box([cx-.12,1.32,cz+.45],[.14,.3,.03],P.lampCyan);b.box([cx+.18,1.32,cz+.45],[.18,.2,.03],P.gold);
 for(const dx of [-.36,.36]){b.rod([x+dx-.04,.6,z-.68],[x+dx-.04,1.36,z-.6],.065,P.straw,6);b.part(new T.TorusGeometry(.09,.025,5,12),P.gold,[x+dx-.04,1.39,z-.6],[0,0,0])}
 const bx=x+1.15,bz=z+.45;
 b.pipe([[px-.15,.7,pz],[px-.38,1.05,pz-.3],[bx,.9,bz-.2],[bx+.1,.62,bz]],.045,P.bronze,6,12);
 b.ell([bx,.46,bz],[.42,.42,.42],P.orange,12);b.part(new T.TorusGeometry(.43,.05,6,20),P.steel,[bx,.46,bz],[PI/2,0,0]);
 b.box([bx,.46,bz+.42],[.22,.26,.05],P.sandDark);b.rod([bx,.46,bz+.45],[bx,.46,bz+.6],.045,P.gold,6);b.part(new T.TorusGeometry(.08,.022,5,12),P.iron,[bx,.46,bz+.62]);
 for(const [dx,dz] of [[.1,.72],[.44,.54],[.65,.2]]){b.box([x+dx,.72,z+dz],[.38,.22,.34],P.darkWood);b.box([x+dx,.84,z+dz],[.4,.06,.36],P.gold);b.box([x+dx,.72,z+dz],[.28,.14,.35],P.iron)}
 b.rod([x-1.35,.56,z+.62],[x-1.35,1.55,z+.62],.045,P.steel,5);b.box([x-1.35,1.62,z+.62],[.35,.26,.35],P.iron);b.ell([x-1.35,1.8,z+.62],[.1,.1,.1],P.lampCyan,7);
 b.pipe([[x-1.35,.6,z+.55],[x-1.55,.76,z+.25],[x-1.6,.62,z-.15]],.035,P.straw,5,8);
 b.ell([x+.2,.58,z],[.25,.07,.22],P.iron,8);b.ell([x+.2,.66,z],[.12,.04,.12],P.lampCyan,7);
}));
 add("orbit","stargate",14,"191 · 星环天城星门：检修龙门、机械臂、工具车、备件架、冷却罐、吊链、线缆盘与扫描灯",((b,P)=>{
 const x=7.65,z=-4.35;
 b.box([x,.22,z],[3.1,.35,1.85],P.darkStone);b.box([x,.42,z],[2.85,.07,1.62],P.iron);
 for(const sx of [-1,1]){
  b.box([x+sx*1.25,.62,z-.55],[.28,1.0,.28],P.steel);b.box([x+sx*1.25,1.24,z+.8],[.28,1.0,.28],P.steel);
  b.rod([x+sx*1.25,.7,z-.55],[x+sx*1.25,3.1,z-.55],.08,P.iron,7);b.rod([x+sx*1.25,.7,z+.8],[x+sx*1.25,3.1,z+.8],.08,P.iron,7);
  b.rod([x+sx*1.25,.95,z-.55],[x+sx*1.25,2.55,z+.8],.04,P.steel,6);b.rod([x+sx*1.25,.95,z+.8],[x+sx*1.25,2.55,z-.55],.04,P.steel,6);
  b.rod([x+sx*1.25,2.88,z-.55],[x+sx*1.25,2.88,z+.8],.04,P.steel,5);
 }
 for(const sz of [-.55,.8]){b.box([x,3.12,z+sz],[2.8,.25,.2],P.steel);b.box([x,3.28,z+sz],[2.95,.06,.1],P.gold)}
 for(let i=0;i<6;i++)b.box([x-.98+i*.39,3.0,z+.8],[.06,.14,.14],P.iron);
 const cx=x+.45,cz=z-.15;
 b.box([cx,2.92,cz],[1.15,.3,.92],P.iron);b.box([cx,3.16,cz],[.92,.2,.72],P.barnRed);b.box([cx,3.15,cz+.37],[.54,.15,.04],P.lampCyan);
 b.rod([cx-.2,2.75,cz],[cx-.2,2.25,cz+.12],.04,P.steel,6);b.part(new T.TorusGeometry(.12,.035,5,14),P.steel,[cx-.2,2.21,cz+.14],[0,0,0]);
 b.rod([cx-.2,2.16,cz+.15],[cx-.2,1.5,cz+.32],.02,P.straw,5);b.part(new T.TorusGeometry(.13,.045,5,14),P.gold,[cx-.2,1.44,cz+.35],[0,0,0]);
 b.box([cx-.2,1.31,cz+.4],[.34,.24,.22],P.darkWood);
 const ax=x-1.0,az=z-.35;
 b.rod([ax,.45,az],[ax,1.25,az],.18,P.steel,9,.15);b.rod([ax,1.22,az],[ax+.35,1.55,az+.15],.13,P.gold,8,.11);
 b.rod([ax+.35,1.5,az+.15],[ax+.6,1.25,az+.36],.1,P.steel,8,.095);b.rod([ax+.6,1.25,az+.36],[ax+.66,1.05,az+.46],.08,P.steel,7,.07);
 b.ell([ax+.67,1.02,az+.47],[.1,.12,.1],P.iron,8);for(const s of [-1,1])b.rod([ax+.68,1.0,az+.47],[ax+.68+s*.12,.84,az+.47],.025,P.steel,5);
 for(const y of [.8,1.05])b.part(new T.TorusGeometry(.15,.028,5,14),P.bronze,[ax,y,az],[PI/2,0,0]);
 b.box([x-.95,.64,z+.55],[1.05,.18,.7],P.lampCyan);for(const sx of [-1,1])for(const dz of [-.26,.26])b.rod([x-.95+sx*.42,.35,z+.55+dz],[x-.95+sx*.42,.6,z+.55+dz],.04,P.steel,5);
 b.box([x-.95,.84,z+.55],[.95,.13,.6],P.darkWood);b.box([x-.95,.92,z+.55],[.82,.04,.5],P.steel);
 for(const [dx,dy,c] of [[-.27,.98,P.gold],[0,1.02,P.silver||P.steel],[.25,.96,P.bronze]]){b.rod([x-.95+dx,.92,z+.55],[x-.95+dx,dy,z+.55],.035,P.steel,5);b.box([x-.95+dx,dy+.02,z+.55],[.16,.05,.1],c)}
 b.box([x+.95,.72,z+.55],[.68,.62,.4],P.steel);for(let i=0;i<5;i++)b.box([x+.72+i*.11,.77+i*.04,z+.56],[.035,.2,.22],i%2?P.gold:P.iron);
 b.rod([x-1.15,.35,z-.55],[x-1.15,1.35,z-.55],.26,P.steel,12,.25);b.rod([x-1.15,1.35,z-.55],[x-1.15,1.42,z-.55],.29,P.iron,12,.28);b.ell([x-1.15,1.45,z-.55],[.08,.08,.08],P.lampViolet,7);
 for(const y of [.56,1.02])b.part(new T.TorusGeometry(.265,.03,5,18),P.gold,[x-1.15,y,z-.55],[PI/2,0,0]);
 b.pipe([[x-1.15,.95,z-.55],[x-1.45,1.02,z-.82],[x-1.55,.88,z-1.2],[x-1.38,.45,z-1.24]],.045,P.bronze,7,12);
 for(let i=0;i<6;i++){const a=i*TAU/6;b.rod([x+1.12,2.2,z-.55],[x+1.35+Math.cos(a)*.2,1.55+Math.sin(a)*.2,z-.55],.02,P.steel,4)}
 b.box([x+1.28,1.45,z-.55],[.42,.38,.5],P.iron);b.ell([x+1.28,1.46,z-.82],[.13,.13,.05],P.lampCyan,8);
 b.rod([x-1.25,2.9,z-.75],[x+1.25,2.9,z-.75],.035,P.steel,5);for(let i=0;i<7;i++)b.ell([x-1.1+i*.36,2.78,z-.8],[.06,.07,.06],i%2?P.lampCyan:P.lampViolet,6);
}));
 add("orbit","stargate",14,"192 · 星环天城星门：四架巡逻无人机、旋翼环、传感眼、尾焰、镭射灯、充电臂、悬浮光轨与航标",((b,P)=>{
 const ds=[[-7.45,5.8,3.15,.85,1],[7.2,6.15,3.4,.76,-1],[-6.85,7.2,-3.35,.8,1],[6.35,4.95,-2.05,.7,-1]];
 for(const [x,y,z,s,dir] of ds){
  b.ell([x,y,z],[.28*s,.18*s,.42*s],P.darkStone,10);b.ell([x+.1*dir,y,z],[.18*s,.14*s,.22*s],P.steel,8);
  b.ell([x+.32*s*dir,y+.04,z+.24*s],[.09*s,.07*s,.07*s],P.lampCyan,7);
  for(let i=0;i<4;i++){
   const a=i*PI/2+.55,ax=Math.cos(a),az=Math.sin(a);const ex=x+ax*.58*s,ez=z+az*.58*s;
   b.rod([x,y,z],[ex,y+.03,ez],.035*s,P.iron,5);b.part(new T.TorusGeometry(.22*s,.035*s,5,16),P.gold,[ex,y+.06,ez],[PI/2,0,0]);
   for(let k=0;k<2;k++){const aa=k*PI/2+a;b.box([ex,y+.07,ez],[.42*s,.02*s,.055*s],P.steel,[0,-aa,0])}
   b.ell([ex,y+.075,ez],[.06*s,.045*s,.06*s],P.lampCyan,6);
  }
  b.pipe([[x,y-.12*s,z],[x,y-.38*s,z],[x,y-.62*s,z]],.055*s,P.steel,6,7);
  b.ell([x,y-.5*s,z],[.08*s,.16*s,.08*s],dir>0?P.lampCyan:P.lampViolet,7);b.ell([x,y-.6*s,z],[.035*s,.12*s,.035*s],P.lampIce,6);
  b.rod([x-.1*s,y+.14*s,z-.18*s],[x-.02*s,y+.38*s,z-.28*s],.015*s,P.steel,4);b.ell([x-.02*s,y+.4*s,z-.28*s],[.045*s,.045*s,.045*s],P.lampRed,6);
  b.box([x-.25*s,y-.05*s,z-.05*s],[.16*s,.15*s,.2*s],P.iron);b.box([x-.25*s,y-.05*s,z-.15*s],[.08*s,.07*s,.02*s],P.gold);
  b.part(new T.TorusGeometry(.7*s,.02*s,5,26),P.lampCyan,[x,y-.45*s,z],[PI/2+.15,0,0]);
  for(const sg of [-1,1]){
   b.rod([x+sg*.32*s,y-.08*s,z+.2*s],[x+sg*.42*s,y+.04*s,z+.3*s],.022*s,P.steel,4);b.ell([x+sg*.44*s,y+.05*s,z+.31*s],[.065*s,.025*s,.065*s],P.lampIce,6);
   b.box([x+sg*.36*s,y-.13*s,z-.25*s],[.12*s,.08*s,.2*s],P.gold,[0,0,sg*.2]);
  }
 }
 for(const [sx,z] of [[-1,1.75],[1,1.65],[-1,-1.55],[1,-1.85]]){
  const x=sx*8.35,y=6.62;
  b.box([sx*10.05,y-.2,z],[.5,.24,.5],P.darkStone);b.rod([sx*10.05,y-.1,z],[x,y+.15,z+.12],.09,P.steel,7);
  b.rod([x,y+.15,z+.12],[x-sx*.25,y+.35,z+.24],.055,P.steel,6);b.part(new T.TorusGeometry(.13,.04,5,14),P.gold,[x-sx*.27,y+.37,z+.25],[0,.4,0]);
  b.rod([x-sx*.27,y+.25,z+.25],[x-sx*.36,y-.15,z+.3],.022,P.straw,5);b.ell([x-sx*.37,y-.22,z+.3],[.11,.14,.11],P.lampCyan,7);
  b.rod([sx*10.05,y+.3,z],[sx*9.6,y+.3,z],.025,P.steel,5);b.ell([sx*9.58,y+.3,z],[.06,.06,.06],P.lampViolet,6);
 }
 b.part(new T.TorusGeometry(9.1,.045,5,44,PI),P.lampCyan,[0,.45,0],[0,0,PI*.55]);
 for(let i=0;i<7;i++){const a=.2+i*.39;b.ell([Math.cos(a)*9.1,.45+Math.sin(a)*9.1,1.5],[.08,.08,.08],i%2?P.lampCyan:P.lampViolet,6)}
 b.part(new T.TorusGeometry(8.8,.035,5,36,PI),P.lampViolet,[0,.45,0],[0,0,PI*.75]);
 for(const [x,y,z] of [[-8.6,6.1,2.2],[8.45,6.4,2.35],[-8.1,7.45,-2.35],[7.65,5.2,-1.15]]){b.ell([x,y,z],[.050,.050,.050],P.lampIce,5);b.rod([x,y-.12,z],[x,y-.68,z],.012,P.lampCyan,4)}
}));
 add("pyramid","gate",14,"193 · 黄沙神庙门：前庭石柱廊、莲纹柱头、横梁、浮雕额枋、石板地、石凳、火盆与铜灯",((b,P)=>{
 const x=11.6,z=4.35;
 b.box([x,.13,z],[5.7,.26,1.8],P.sandDark);b.box([x,.26,z],[5.35,.12,1.5],P.lightStone);
 for(let i=0;i<5;i++)b.box([x-2.1+i*1.05,.34,z],[.8,.06,.22],P.stone);
 for(const dx of [-2.1,-.72,.66,2.04]){
  const cx=x+dx;
  b.box([cx,.42,z],[.62,.28,.62],P.sandDark);b.rod([cx,.56,z],[cx,3.08,z],.245,P.sand,12,.21);
  for(const y of [1.15,2.55])b.part(new T.TorusGeometry(.25,.045,5,16),P.gold,[cx,y,z],[PI/2,0,0]);
  for(let k=0;k<8;k++){const a=k*TAU/8;b.rod([cx+Math.cos(a)*.2,1.0,z+Math.sin(a)*.2],[cx+Math.cos(a)*.18,2.82,z+Math.sin(a)*.18],.018,P.sandDark,4)}
  b.rod([cx,3.04,z],[cx,3.28,z],.28,P.sand,12,.42);b.box([cx,3.34,z],[.85,.13,.8],P.gold);
  for(let k=0;k<6;k++){const a=k*TAU/6;b.facet([[cx+Math.cos(a)*.34,3.27,z+Math.sin(a)*.34],[cx+Math.cos(a+.3)*.34,3.27,z+Math.sin(a+.3)*.34],[cx+Math.cos(a+.15)*.5,3.55,z+Math.sin(a+.15)*.5]],k%2?P.sand:P.gold)}
 }
 b.box([x,3.52,z],[5.4,.28,.56],P.sand);b.box([x,3.77,z],[5.8,.2,.8],P.sandDark);b.box([x,3.91,z],[6.05,.09,.95],P.gold);
 for(let i=0;i<9;i++)b.box([x-2.2+i*.55,3.55,z+.31],[.3,.18,.035],i%2?P.gold:P.sandDark);
 for(let i=0;i<6;i++)b.box([x-1.95+i*.78,3.79,z+.42],[.4,.12,.03],i%2?P.gold:P.sand);
 for(const dx of [-1.6,1.65]){b.box([x+dx,.6,z+.92],[1.55,.12,.38],P.lightStone);for(const d of [-.58,.58])b.box([x+dx+d,.43,z+.92],[.22,.3,.32],P.sandDark)}
 for(const dx of [-2.45,2.45]){b.rod([x+dx,.3,z-.65],[x+dx,1.1,z-.65],.06,P.iron,6);b.part(new T.TorusGeometry(.25,.05,5,16),P.bronze,[x+dx,1.15,z-.65],[PI/2,0,0]);b.ell([x+dx,1.18,z-.65],[.2,.09,.2],P.lampLava,8);b.part(new T.TorusGeometry(.3,.04,5,16),P.gold,[x+dx,1.16,z-.65],[PI/2,0,0])}
 for(let i=0;i<4;i++)b.part(new T.TorusGeometry(.2,.04,5,14),P.gold,[x-1.8+i*1.2,2.85,z+.05],[0,0,0]);
}));
 add("pyramid","gate",14,"194 · 黄沙神庙门：法老战车、双轮辐条、金饰车身、缰绳、双马、鞍具、羽冠、长矛与战旗",((b,P)=>{
 const x=10.75,z=-4.45;
 for(const sx of [-1,1]){
  b.part(new T.TorusGeometry(.72,.085,6,24),P.darkWood,[x+sx*.58,.8,z],[0,PI/2,0]);b.part(new T.TorusGeometry(.73,.035,5,24),P.gold,[x+sx*.64,.8,z],[0,PI/2,0]);
  for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([x+sx*.58,.8,z],[x+sx*.58,.8+Math.sin(a)*.68,z+Math.cos(a)*.68],.028,P.gold,5);b.ell([x+sx*.58,.8+Math.sin(a)*.6,z+Math.cos(a)*.6],[.055,.055,.055],P.gold,5)}
  b.rod([x-.62,.8,z],[x+.62,.8,z],.055,P.steel,7);
 }
 b.box([x,1.02,z],[.92,.2,1.0],P.gold);b.box([x,1.2,z-.15],[.78,.42,.6],P.deepRed);b.box([x,1.22,z+.35],[.82,.62,.1],P.gold);b.box([x,1.22,z+.41],[.62,.44,.045],P.darkWood);
 b.ell([x,1.32,z-.15],[.34,.13,.32],P.gold,10);b.part(new T.TorusGeometry(.24,.035,5,16),P.steel,[x,1.21,z-.15],[PI/2,0,0]);
 for(const s of [-1,1]){b.rod([x+s*.42,1.05,z+.2],[x+s*.55,1.95,z+.55],.035,P.gold,6);b.rod([x+s*.55,1.95,z+.55],[x+s*.66,2.22,z+.8],.035,P.gold,6);b.ell([x+s*.66,2.24,z+.82],[.065,.065,.065],P.gold,6)}
 b.rod([x,1.04,z-.4],[x,1.06,z-1.7],.065,P.darkWood,7);b.rod([x-.42,1.16,z-.15],[x-.6,1.05,z-1.6],.025,P.straw,5);b.rod([x+.42,1.16,z-.15],[x+.6,1.05,z-1.6],.025,P.straw,5);
 b.rod([x-.6,1.05,z-1.65],[x+.6,1.05,z-1.65],.05,P.gold,7);b.rod([x,1.06,z-1.68],[x,2.38,z-1.72],.035,P.gold,6);
 b.facet([[x,2.34,z-1.72],[x+.42,2.22,z-1.84],[x+.5,1.62,z-2.26],[x,1.2,z-2.35]],P.red);b.facet([[x,2.34,z-1.72],[x-.42,2.22,z-1.84],[x-.5,1.62,z-2.26],[x,1.2,z-2.35]],P.deepRed);
 b.facet([[x,2.28,z-1.74],[x+.2,2.18,z-1.82],[x+.26,1.7,z-2.18],[x,1.5,z-2.24]],P.gold);
 const hx=x,hy=1.34,hz=z-1.25;
 for(const s of [-1,1]){
  const hz2=z-1.2+s*.34;
  b.ell([hx,hy,hz2],[.25,.34,.64],P.paleWood,10);b.ell([hx,.94,hz2],[.2,.24,.44],P.wood,9);
  b.rod([hx,hy+.24,hz2-.32],[hx,hy+.75,hz2-.64],.16,P.paleWood,8,.11);b.ell([hx,hy+.87,hz2-.74],[.14,.15,.23],P.paleWood,9);
  b.ell([hx,hy+.82,hz2-.92],[.11,.09,.1],P.sandDark,7);for(const e of [-1,1]){b.facet([[hx+e*.05,hy+1.08,hz2-.72],[hx+e*.08,hy+1.42,hz2-.74],[hx+e*.12,hy+1.1,hz2-.64]],P.gold);b.ell([hx+e*.08,hy+.92,hz2-.86],[.022,.03,.02],P.black,5)}
  for(const [lx,lz] of [[-.16,-.3],[.16,-.3],[-.16,.33],[.16,.33]]){b.rod([hx+lx,hy-.18,hz2+lz],[hx+lx,hy-.82,hz2+lz],.055,P.paleWood,6,.035);b.box([hx+lx,hy-.88,hz2+lz],[.14,.16,.18],P.darkStone)}
  b.part(new T.TorusGeometry(.28,.045,5,16),P.red,[hx,hy+.1,hz2-.3],[PI/2,0,0]);b.box([hx,hy+.32,hz2+.05],[.5,.32,.35],P.deepRed);b.part(new T.TorusGeometry(.27,.035,5,18),P.gold,[hx,hy+.08,hz2+.1],[PI/2,0,0]);
  b.rod([hx,hy+.24,hz2-.22],[hx,hy+.5,hz2-.34],.022,P.straw,5);
 }
 b.box([x,1.75,z-1.85],[.98,.12,.25],P.gold);b.part(new T.TorusGeometry(.2,.04,5,16),P.gold,[x,1.75,z-1.9],[0,0,0]);
 b.rod([x+.7,0,z+.7],[x+.7,1.5,z+.7],.05,P.darkWood,6);b.facet([[x+.7,1.5,z+.7],[x+.7,1.0,z+.7],[x+1.25,1.22,z+.86],[x+1.34,1.44,z+.8]],P.gold);b.ell([x+.7,1.57,z+.7],[.1,.1,.1],P.gold,7);
}));
 add("pyramid","gate",14,"195 · 黄沙神庙门：小方尖碑林、收分碑身、金尖锥、铭文金带、石座、供品陶罐与铜盘",((b,P)=>{
 const x=-11.5,z=-4.4;
 b.box([x,.12,z],[3.45,.24,1.75],P.sandDark);b.box([x,.24,z],[3.2,.1,1.5],P.lightStone);
 for(const [dx,dz,h,w] of [[-1.15,-.1,2.15,.3],[-.25,.12,2.85,.36],[.65,-.14,2.5,.33],[1.35,.1,1.9,.28]]){
  const bx=x+dx,bz=z+dz;
  b.box([bx,.38,bz],[w*2.3,.3,w*2.3],P.sandDark);b.box([bx,.58,bz],[w*1.8,.12,w*1.8],P.gold);
  b.box([bx,.64+h*.5,bz],[w,h,w],P.sand);b.facet([[bx-w*.5,.64+h,bz-w*.5],[bx+w*.5,.64+h,bz-w*.5],[bx+w*.5,.64+h,bz+w*.5],[bx-w*.5,.64+h,bz+w*.5]],P.sandDark);
  b.facet([[bx-w*.5,.64+h,bz-w*.5],[bx+w*.5,.64+h,bz-w*.5],[bx,1.0+h,bz]],P.gold);b.facet([[bx+w*.5,.64+h,bz-w*.5],[bx+w*.5,.64+h,bz+w*.5],[bx,1.0+h,bz]],P.gold);
  b.facet([[bx+w*.5,.64+h,bz+w*.5],[bx-w*.5,.64+h,bz+w*.5],[bx,1.0+h,bz]],P.gold);b.facet([[bx-w*.5,.64+h,bz+w*.5],[bx-w*.5,.64+h,bz-w*.5],[bx,1.0+h,bz]],P.gold);
  b.rod([bx,1.0+h,bz],[bx,1.18+h,bz],.03,P.gold,5,.015);b.ell([bx,1.22+h,bz],[.07,.08,.07],P.lamp,7);
  for(let k=0;k<4;k++){const y=.95+k*.36;if(y<.64+h- .1){b.box([bx,y,bz+w*.5+.015],[w*.72,.08,.025],k%2?P.gold:P.sandDark);b.box([bx,y,bz-w*.5-.015],[w*.72,.08,.025],k%2?P.gold:P.sandDark);b.box([bx+w*.5+.015,y,bz],[.025,.08,w*.72],k%2?P.gold:P.sandDark)}}
 }
 for(const [dx,dz] of [[-.75,.56],[.05,.56],[.88,.52]]){
  b.ell([x+dx,.42,z+dz],[.15,.22,.15],P.orange,9);b.rod([x+dx,.6,z+dz],[x+dx,.72,z+dz],.1,P.orange,8,.14);b.ell([x+dx,.76,z+dz],[.12,.045,.12],P.sandDark,7);
  b.ell([x+dx,.36,z+dz],[.08,.02,.08],P.gold,6);
 }
 b.part(new T.CylinderGeometry(.5,.52,.07,14),P.bronze,[x-.35,.42,z-.55]);b.part(new T.TorusGeometry(.5,.035,5,22),P.gold,[x-.35,.46,z-.55],[PI/2,0,0]);
 for(const dx of [-.25,0,.2]){b.ell([x-.35+dx,.5,z-.55],[.11,.09,.11],dx===0?P.red:P.gold,8);b.ell([x-.35+dx,.43,z-.55+.25],[.08,.06,.08],P.green,6)}
 b.box([x+.85,.7,z-.55],[.6,.16,.45],P.darkWood);for(const dx of [-.2,.2])b.box([x+.85+dx,.6,z-.55],[.07,.18,.4],P.wood);
 b.box([x+1.15,.68,z-.5],[.2,.12,.32],P.gold,[0,.3,0]);b.rod([x+.85,0,z+.65],[x+.85,1.05,z+.65],.04,P.iron,5);b.ell([x+.85,1.1,z+.65],[.08,.12,.08],P.lamp,7);
}));
 add("pyramid","gate",14,"196 · 黄沙神庙门：圣甲虫祭台、展翅翼甲、荷鲁斯之眼、微型金字塔、铜供盘、香炉、太阳盘与火盆",((b,P)=>{
 const x=-11.25,z=4.25;
 b.box([x,.15,z],[3.0,.3,1.9],P.darkStone);b.box([x,.33,z],[2.7,.12,1.65],P.sandDark);b.box([x,.42,z],[2.3,.08,1.35],P.lightStone);
 b.rod([x,.45,z],[x,.88,z],.56,P.sandDark,10,.48);b.box([x,1.02,z],[1.1,.28,.9],P.gold);b.box([x,1.2,z],[.9,.12,.72],P.sand);
 b.ell([x,1.42,z],[.36,.3,.5],P.black,12);b.ell([x,1.48,z+.2],[.25,.22,.28],P.iron,10);b.ell([x,1.56,z+.42],[.22,.17,.18],P.black,10);
 for(const s of [-1,1]){
  b.facet([[x+s*.24,1.48,z],[x+s*1.05,1.76,z-.18],[x+s*.98,1.4,z-.34],[x+s*.28,1.36,z-.14]],P.gold);
  b.facet([[x+s*.24,1.48,z],[x+s*.9,1.42,z+.22],[x+s*.64,1.22,z+.34],[x+s*.22,1.34,z+.18]],P.bronze);
  for(let k=0;k<3;k++){const a=k*.55+.3;b.rod([x+s*.22,1.34,z+.1], [x+s*(.64+Math.cos(a)*.3),1.24-((k%2)*.2),z+.32+Math.sin(a)*.2],.038,P.black,6,.022)}
  for(let k=0;k<3;k++)b.rod([x+s*.2,1.4,z-.15],[x+s*(.6+k*.17),1.18,z-.34-k*.08],.035,P.black,5,.02);
  b.rod([x+s*.14,1.6,z+.5],[x+s*.38,1.95,z+.65],.025,P.black,5,.012);b.rod([x+s*.38,1.95,z+.65],[x+s*.52,2.08,z+.72],.018,P.black,5,.008);b.ell([x+s*.54,2.1,z+.73],[.055,.055,.04],P.gold,5);
  b.ell([x+s*.2,1.57,z+.56],[.05,.06,.035],P.lampLava,6);
 }
 b.part(new T.TorusGeometry(.29,.055,5,18),P.gold,[x,1.72,z+.02],[0,0,0]);b.ell([x,1.72,z+.02],[.21,.21,.08],P.lamp,9);
 b.box([x,1.1,z-.72],[1.2,.86,.12],P.darkStone,[-.12,0,0]);b.box([x,1.1,z-.79],[1.02,.68,.035],P.sand,[-.12,0,0]);
 const ey=.5,wx=.44,wy=.17;
 b.facet([[x-.38,1.34,z-.86],[x+.1,1.45,z-.86],[x+.1,1.22,z-.86],[x-.38,1.05,z-.86]],P.gold);
 b.facet([[x-.36,1.32,z-.85],[x+.28,1.34,z-.85],[x+.28,1.13,z-.85],[x-.36,1.05,z-.85]],P.gold);
 b.facet([[x-.2,1.22,z-.88],[x+.12,1.22,z-.88],[x+.12,1.1,z-.88],[x-.2,1.1,z-.88]],P.silk);b.ell([x-.04,1.16,z-.9],[.075,.075,.025],P.black,8);
 b.rod([x-.25,1.02,z-.87],[x-.15,.86,z-.87],.025,P.gold,5);b.rod([x+.05,1.0,z-.87],[x+.16,.86,z-.87],.025,P.gold,5);
 for(const [dx,h] of [[-.78,1.0],[.62,1.25],[-.2,.72]]){
  b.box([x+dx,.52,z+.68],[.62,.17,.62],P.sandDark);b.part(new T.ConeGeometry(.26,h,4),P.sand,[x+dx,.6+h*.5,z+.68],[0,PI/4,0]);
  b.part(new T.ConeGeometry(.1,h*.22,4),P.gold,[x+dx,.6+h*.94,z+.68],[0,PI/4,0]);b.box([x+dx,.51,z+.68],[.68,.06,.68],P.gold);
 }
 b.part(new T.CylinderGeometry(.42,.45,.07,16),P.bronze,[x+.1,.52,z-.2]);b.part(new T.TorusGeometry(.42,.035,5,20),P.gold,[x+.1,.56,z-.2],[PI/2,0,0]);
 for(const [dx,dz,r] of [[-.2,.12,.11],[.1,-.14,.09],[.26,.16,.1]]){b.ell([x+.1+dx,.61,z-.2+dz],[r,r*.8,r],P.orange,8);b.rod([x+.1+dx,.67,z-.2+dz],[x+.1+dx+.08,.86,z-.2+dz],.022,P.green,4);b.ell([x+.1+dx+.1,.88,z-.2+dz],[.07,.05,.07],P.gold,6)}
 for(const [dx,dz] of [[-1.25,.68],[1.25,.68]]){b.rod([x+dx,.1,z+dz],[x+dx,1.25,z+dz],.08,P.iron,7);b.ell([x+dx,1.32,z+dz],[.3,.09,.3],P.bronze,9);b.ell([x+dx,1.37,z+dz],[.2,.07,.2],P.lampLava,8);b.rod([x+dx,.75,z+dz],[x+dx,.95,z+dz],.05,P.gold,6)}
 b.part(new T.TorusGeometry(.55,.05,5,24),P.gold,[x,2.05,z-.2],[0,0,0]);b.ell([x,2.05,z-.2],[.42,.42,.04],P.sandDark,14);
}));
 add("pyramid","gate",14,"197 · 黄沙神庙门：绿洲水渠、棕榈树、椰枣、水槽、陶罐、骆驼、鞍袋、货包与芦苇",((b,P)=>{
 const x=-7.7,z=4.85;
 for(let i=0;i<8;i++)b.box([x-1.35+i*.38,.075,z- .9],[.36,.1,.72],i%2?P.lightStone:P.sandDark);
 b.box([x,.15,z-.9],[2.95,.1,.5],P.darkStone);b.box([x,.2,z-.9],[2.8,.04,.35],P.water);b.box([x,.225,z-.9],[2.55,.025,.24],P.ice);
 for(let i=0;i<7;i++){const dx=-1.2+i*.4;b.rod([x+dx,.1,z-1.2],[x+dx,.45+((i%2)*.15),z-1.34],.012,P.green,4);b.ell([x+dx+.04,.48+((i%2)*.15),z-1.34],[.04,.12,.04],P.straw,5)}
 const tx=x-.6,tz=z+.25;
 b.pipe([[tx,0,tz],[tx+.12,1.25,tz],[tx-.08,2.55,tz+.1],[tx+.08,3.5,tz]],.15,P.darkWood,8,12);
 for(let i=0;i<7;i++){const a=i*TAU/7+.2;b.facet([[tx+.08,3.42,tz],[tx+.08+Math.cos(a)*1.12,2.95,tz+Math.sin(a)*1.12],[tx+.08+Math.cos(a+.28)*1.4,2.52,tz+Math.sin(a+.28)*1.4]],i%2?P.green:P.moss)}
 for(let i=0;i<5;i++){const a=i*1.4;b.ell([tx+.08+Math.cos(a)*.28,3.18+((i%2)*.1),tz+Math.sin(a)*.28],[.13,.15,.13],P.orange,7);b.rod([tx+.08+Math.cos(a)*.28,3.06,tz+Math.sin(a)*.28],[tx+.08+Math.cos(a)*.28,3.32,tz+Math.sin(a)*.28],.018,P.gold,4)}
 b.rod([tx+.08,2.15,tz],[tx+.78,1.85,tz+.24],.08,P.darkWood,7);b.ell([tx+.9,1.82,tz+.28],[.34,.09,.22],P.green,8);b.ell([tx+.86,1.84,tz+.25],[.19,.025,.13],P.leaf,7);
 const cx=x+.95,cz=z+.45;
 b.ell([cx,.98,cz],[.36,.34,.68],P.sandDark,11);b.ell([cx,1.23,cz+.2],[.25,.27,.32],P.sand,10);
 b.rod([cx,1.08,cz+.47],[cx,.1,cz+.47],.075,P.sand,7);b.ell([cx,1.5,cz+.47],[.19,.22,.2],P.sand,9);b.rod([cx,1.45,cz+.6],[cx,1.42,cz+.78],.12,P.sand,8,.085);
 for(const s of [-1,1]){b.ell([cx+s*.07,1.67,cz+.45],[.055,.075,.055],P.sandDark,6);b.ell([cx+s*.095,1.53,cz+.65],[.035,.035,.025],P.black,5);b.rod([cx+s*.15,1.27,cz+.2],[cx+s*.34,1.13,cz+.28],.09,P.sand,6)}
 for(const [dx,dz] of [[-.22,-.42],[.22,-.42],[-.23,.24],[.23,.24]]){b.rod([cx+dx,1.0,cz+dz],[cx+dx,.08,cz+dz],.075,P.sand,6,.055);b.ell([cx+dx,.06,cz+dz],[.115,.055,.14],P.sandDark,7)}
 for(const [dx,dz] of [[-.22,-.25],[.22,-.25]]){b.ell([cx+dx,1.12,cz+dz],[.26,.3,.22],P.deepRed,8);b.rod([cx+dx,1.38,cz+dz],[cx+dx,1.48,cz+dz],.07,P.gold,5);b.box([cx+dx,1.15,cz+dz+.2],[.3,.36,.05],P.gold);b.box([cx+dx,1.2,cz+dz+.23],[.06,.28,.03],P.sandDark)}
 b.rod([cx-.3,1.26,cz+.28],[cx+.3,1.26,cz+.28],.055,P.deepRed,7);b.part(new T.TorusGeometry(.16,.035,5,14),P.gold,[cx,1.28,cz+.45],[PI/2,0,0]);
 b.ell([cx,1.4,cz+.65],[.06,.07,.05],P.sandDark,6);b.pipe([[cx,1.24,cz+.55],[cx+.18,1.3,cz+.7],[cx+.25,1.5,cz+.82]],.035,P.deepRed,5,8);
 const wx=x-.1,wz=z-.05;
 b.box([wx,.33,wz],[1.55,.48,.58],P.darkStone);b.box([wx,.59,wz],[1.35,.04,.4],P.water);
 for(const [dx,dz] of [[-1.15,.5],[.25,.65],[.75,-.25]]){b.ell([x+dx,.3,z+dz],[.2,.28,.2],P.orange,9);b.rod([x+dx,.52,z+dz],[x+dx,.62,z+dz],.12,P.orange,8,.16);b.ell([x+dx,.65,z+dz],[.14,.045,.14],P.sandDark,7)}
 b.ell([x+.65,.25,z+.7],[.4,.15,.32],P.deepRed,10);b.box([x+.65,.2,z+.72],[.55,.05,.38],P.gold);b.rod([x+.65,.33,z+.7],[x+.65,.5,z+.7],.04,P.gold,5);
}));
 add("pyramid","gate",14,"198 · 黄沙神庙门：阿努比斯守望双像、胡狼头、长耳、权杖、天平、金项圈、火盆与石座",((b,P)=>{
 const x=13.65,z=-3.35;
 b.box([x,.14,z],[3.0,.28,1.9],P.sandDark);b.box([x,.34,z],[2.7,.12,1.65],P.lightStone);
 for(const s of [-1,1]){
  const px=x+s*.92,pz=z;
  b.box([px,.58,pz],[.82,.38,.82],P.sandDark);b.box([px,.82,pz],[.68,.12,.68],P.gold);
  b.rod([px,.94,pz-.12],[px,1.95,pz-.12],.16,P.black,8,.14);b.rod([px,.94,pz+.12],[px,1.95,pz+.12],.16,P.black,8,.14);
  b.box([px,1.1,pz],[.5,.26,.5],P.gold);b.rod([px,1.3,pz],[px,2.0,pz],.3,P.sandDark,9,.35);
  b.box([px,1.94,pz],[.72,.4,.46],P.sand);b.box([px,1.82,pz],[.76,.12,.5],P.gold);b.box([px,2.22,pz],[.56,.14,.42],P.deepRed);
  b.rod([px,2.32,pz],[px,2.7,pz],.13,P.black,8,.11);b.ell([px,2.72,pz+.05],[.19,.18,.23],P.black,10);
  b.ell([px,2.66,pz+.32],[.12,.11,.2],P.black,9);b.ell([px,2.65,pz+.48],[.075,.07,.08],P.darkStone,7);
  for(const e of [-1,1]){b.rod([px+e*.1,2.8,pz-.05],[px+e*.14,3.35,pz-.1],.065,P.black,7,.018);b.rod([px+e*.14,3.35,pz-.1],[px+e*.16,3.46,pz-.08],.028,P.gold,5,.01);b.ell([px+e*.08,2.73,pz+.26],[.035,.04,.03],P.lamp,6)}
  for(const e of [-1,1]){
   b.rod([px+e*.34,1.97,pz],[px+e*.48,1.45,pz+.18],.085,P.sandDark,6);b.rod([px+e*.48,1.45,pz+.18],[px+e*.42,1.2,pz+.28],.075,P.sandDark,6);b.ell([px+e*.42,1.16,pz+.3],[.085,.08,.09],P.sand,7);
   for(let k=0;k<4;k++)b.part(new T.TorusGeometry(.11,.022,5,10),P.gold,[px+e*.44,2.13+k*.15,pz-.2+k*.02],[PI/2,0,0]);
  }
  for(let k=0;k<3;k++)b.part(new T.TorusGeometry(.29-k*.02,.035,5,16),P.gold,[px,2.03-k*.06,pz],[PI/2,0,0]);
  for(let k=0;k<4;k++)b.box([px,1.32+k*.14,pz+.3],[.36,.06,.035],k%2?P.gold:P.deepRed);
  const sx2=px+s*.38,sz2=pz+.2;
  b.rod([sx2,.1,sz2],[sx2,2.85,sz2],.045,P.darkWood,6);b.part(new T.TorusGeometry(.13,.035,5,14),P.gold,[sx2,2.88,sz2],[0,0,0]);b.facet([[sx2,2.87,sz2],[sx2+.17,2.72,sz2],[sx2+.08,2.18,sz2]],P.steel);b.facet([[sx2,2.87,sz2],[sx2-.17,2.72,sz2],[sx2-.08,2.18,sz2]],P.steel);
 }
 const bx=x,bz=z+.35;
 b.rod([bx,.4,bz],[bx,2.0,bz],.06,P.gold,7);b.rod([bx-.65,1.98,bz],[bx+.65,1.98,bz],.055,P.gold,7);b.ell([bx,2.08,bz],[.1,.1,.1],P.gold,7);
 for(const s of [-1,1]){b.rod([bx+s*.62,1.96,bz],[bx+s*.62,1.6,bz],.018,P.straw,4);b.part(new T.TorusGeometry(.22,.035,5,18),P.gold,[bx+s*.62,1.48,bz]);b.ell([bx+s*.62,1.48,bz],[.19,.03,.19],P.bronze,10);
  b.ell([bx+s*.62,1.7,bz],[.12,.08,.12],s<0?P.red:P.lampIce,8)}
 b.box([bx,.74,bz],[.5,.24,.4],P.sandDark);b.rod([bx,.86,bz],[bx,1.1,bz],.1,P.darkStone,7);
 b.rod([bx,0,bz-.85],[bx,.95,bz-.85],.065,P.iron,6);b.box([bx,.98,bz-.85],[.44,.3,.44],P.bronze);b.ell([bx,1.1,bz-.85],[.18,.09,.18],P.lampLava,8);
 b.part(new T.TorusGeometry(.26,.05,5,18),P.gold,[bx,1.0,bz-.85],[PI/2,0,0]);
 b.box([x-.6,.48,z-.7],[1.3,.08,.28],P.gold);for(const dx of [-.45,-.15,.15,.45]){b.ell([x+dx,.56,z-.7],[.09,.08,.09],dx<0?P.red:P.gold,7)}
}));
 add("pyramid","gate",14,"199 · 黄沙神庙门：敞开铜钉门扇、门框、铰链、金饰带、拉环、锁链、门闩、门槛与胜利柱",((b,P)=>{
 for(const s of [-1,1]){
  const hx=s*8.68,hz=.48,cz=1.38,cy=3.8;
  b.rod([hx,.08,hz],[hx,7.12,hz],.17,P.darkStone,9,.15);b.box([hx,.12,hz],[.56,.24,.56],P.sandDark);b.box([hx,7.18,hz],[.56,.22,.56],P.gold);
  b.box([hx-s*.13,cy,cz],[.16,5.55,1.62],P.darkWood);b.box([hx-s*.13,cy,cz],[.09,5.22,1.36],P.wood);
  for(const zz of [cz- .58,cz,cz+.58]){b.box([hx-s*.2,cy,zz],[.045,5.1,.11],P.gold);b.box([hx-s*.13,cy,zz],[.11,5.3,.06],P.bronze)}
  for(const yy of [1.55,2.92,4.28,5.64]){b.box([hx-s*.2,yy,cz],[.05,.1,1.48],P.gold);b.rod([hx-s*.24,yy,hz+.24],[hx-s*.24,yy,hz+1.12],.055,P.gold,6)}
  for(let j=0;j<3;j++)for(let k=0;k<4;k++){
   const yy=1.72+j*1.44,zz=cz-.45+k*.3;
   b.ell([hx-s*.235,yy,zz],[.065,.065,.065],P.gold,7);b.box([hx-s*.25,yy,zz],[.035,.16,.16],P.bronze);
  }
  b.part(new T.TorusGeometry(.19,.05,5,18),P.gold,[hx-s*.28,2.82,cz+.25],[0,PI/2,0]);b.ell([hx-s*.33,2.82,cz+.25],[.1,.1,.04],P.bronze,8);
  for(const yy of [1.25,6.4]){
   b.box([hx-s*.3,yy,cz],[.16,.3,.36],P.iron);b.rod([hx-s*.3,yy,hz+.18],[hx-s*.3,yy,cz-.1],.055,P.iron,6);b.rod([hx-s*.3,yy,cz],[hx-s*.3,yy,hz+.48],.075,P.gold,7);
  }
  b.pipe([[hx-s*.4,3.15,cz-.6],[hx-s*.53,2.55,cz-.45],[hx-s*.48,1.85,cz+.22],[hx-s*.34,1.5,cz+.35]],.04,P.iron,6,12);
  for(let k=0;k<5;k++)b.part(new T.TorusGeometry(.09,.024,5,10),P.iron,[hx-s*(.5-k*.02),2.95-k*.3,cz-.55+k*.2],[0,k%2?PI/2:0,.3]);
  b.box([hx-s*.12,6.95,cz],[.3,.22,2.1],P.darkStone);b.box([hx-s*.12,7.05,cz],[.35,.08,2.15],P.gold);
  for(let k=0;k<4;k++)b.box([hx-s*.26,6.95,cz-.72+k*.48],[.05,.16,.28],k%2?P.gold:P.sand);
  b.rod([hx-s*.36,5.45,cz+.68],[hx-s*.36,4.9,cz+.68],.04,P.gold,5);b.part(new T.TorusGeometry(.14,.035,5,14),P.gold,[hx-s*.36,4.86,cz+.68],[0,0,0]);
  b.box([hx-s*.21,3.2,cz+.82],[.04,.55,.05],P.iron);b.part(new T.TorusGeometry(.11,.035,5,14),P.iron,[hx-s*.21,3.0,cz+.82],[0,0,0]);
  b.box([hx-s*.13,.35,cz],[.34,.3,2.2],P.sandDark);b.box([hx-s*.13,.52,cz],[.38,.08,2.25],P.gold);
  b.rod([hx+s*.36,.1,cz+.84],[hx+s*.36,2.35,cz+.84],.055,P.iron,6);b.part(new T.TorusGeometry(.2,.045,5,16),P.gold,[hx+s*.36,2.35,cz+.84],[0,PI/2,0]);b.ell([hx+s*.42,2.35,cz+.84],[.1,.1,.1],P.lamp,7);
 }
 b.box([0,7.18,1.38],[12.6,.16,.48],P.sandDark,[0,0,0]);b.box([0,7.28,1.38],[12.1,.08,.34],P.gold);
 for(let i=0;i<11;i++)b.box([-5.5+i*1.1,7.18,1.38],[.12,.2,.48],i%2?P.gold:P.sand);
}));
 add("pyramid","gate",14,"200 · 黄沙神庙门：沙漠营地、双帐篷、地毯、矮桌、香炉、铜壶、乌德琴、战鼓、货包与营火",((b,P)=>{
 const x=-14.45,z=-3.8;
 b.box([x,.08,z],[3.4,.16,2.4],P.sandDark);
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.rod([x+sx*1.45,0,z+sz*1.0],[x+sx*1.45,1.45,z+sz*1.0],.055,P.wood,6,.04);
 b.facet([[x-1.5,1.42,z-1.05],[x+1.5,1.42,z-1.05],[x+.15,2.25,z-.1],[x-.15,2.25,z-.1]],P.sand);
 b.facet([[x-1.5,1.42,z+1.05],[x+1.5,1.42,z+1.05],[x+.15,2.25,z+.1],[x-.15,2.25,z+.1]],P.deepRed);
 b.facet([[x-1.5,1.42,z-1.05],[x-1.5,1.42,z+1.05],[x-.15,2.25,z+.1],[x-.15,2.25,z-.1]],P.sandDark);
 b.facet([[x+1.5,1.42,z-1.05],[x+1.5,1.42,z+1.05],[x+.15,2.25,z+.1],[x+.15,2.25,z-.1]],P.sand);
 for(let i=0;i<5;i++)b.facet([[x-1.35+i*.66,1.35,z+1.07],[x-.95+i*.66,1.35,z+1.07],[x-.88+i*.66,1.72,z+1.02],[x-1.28+i*.66,1.72,z+1.02]],i%2?P.gold:P.deepRed);
 b.rod([x,2.24,z],[x,2.62,z],.04,P.gold,6);b.facet([[x,2.6,z],[x,2.2,z],[x+.52,2.2,z],[x+.36,2.5,z]],P.gold);
 b.rod([x-.9,0,z+1.5],[x-.9,1.9,z+1.5],.05,P.darkWood,6);b.rod([x+.9,0,z+1.5],[x+.9,1.9,z+1.5],.05,P.darkWood,6);
 b.facet([[x-1.15,1.86,z+1.45],[x+1.15,1.86,z+1.45],[x+.65,2.45,z+1.95],[x-.65,2.45,z+1.95]],P.sandDark);
 b.facet([[x-1.15,1.86,z+1.55],[x+1.15,1.86,z+1.55],[x+.65,2.45,z+2.05],[x-.65,2.45,z+2.05]],P.deepRed);
 for(let i=0;i<4;i++)b.box([x-.84+i*.56,2.54,z+2.03],[.11,.04,1.45],P.wood);
 b.box([x,.27,z],[1.75,.12,1.35],P.deepRed);b.box([x,.35,z],[1.55,.025,1.15],P.gold);b.box([x,.37,z],[1.2,.02,.85],P.barnRed);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=(i+j)%2;b.box([x-.45+i*.45,.39,z-.35+j*.35],[.27,.015,.18],a?P.gold:P.sand)}
 b.box([x,.62,z+.1],[.8,.1,.5],P.darkWood);for(const dx of [-.32,.32])for(const dz of [-.18,.18])b.rod([x+dx,.39,z+.1+dz],[x+dx,.57,z+.1+dz],.035,P.wood,5);
 for(const [dx,dz] of [[-.62,.1],[.58,-.08],[0,-.45]]){b.ell([x+dx,.52,z+dz],[.24,.14,.24],P.sandDark,9);b.ell([x+dx,.64,z+dz],[.2,.12,.2],P.deepRed,8)}
 b.ell([x,.74,z+.05],[.15,.18,.15],P.bronze,10);b.rod([x+.14,.74,z+.05],[x+.34,.82,z+.05],.035,P.bronze,6);b.rod([x+.34,.82,z+.05],[x+.42,.78,z+.05],.025,P.bronze,5);
 for(const [dx,dz] of [[-.2,.18],[.16,.22],[-.05,-.1]]){b.part(new T.CylinderGeometry(.05,.035,.08,10),P.gold,[x+dx,.72,z+dz]);b.part(new T.TorusGeometry(.055,.016,5,12),P.gold,[x+dx,.75,z+dz],[PI/2,0,0])}
 for(const [dx,dz] of [[-.78,-.86],[.66,-.98],[.92,-.52]]){
  b.ell([x+dx,.3,z+dz],[.26,.22,.28],P.sandDark,9);b.rod([x+dx,.46,z+dz],[x+dx+.04,.58,z+dz],.1,P.sand,7,.07);
  b.box([x+dx,.2,z+dz],[.42,.06,.42],P.gold);b.part(new T.TorusGeometry(.14,.03,5,14),P.straw,[x+dx,.53,z+dz],[0,0,.3]);
 }
 const fx=x+.1,fz=z+.9;
 for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([fx+Math.cos(a)*.34,.12,fz+Math.sin(a)*.34],[.16,.11,.16],P.darkStone,7);b.ell([fx+Math.cos(a)*.27,.21,fz+Math.sin(a)*.27],[.16,.09,.13],P.wood,7)}
 for(let i=0;i<4;i++){const a=i*1.6;b.rod([fx,0,fz],[fx+Math.cos(a)*.12,.42+((i%2)*.15),fz+Math.sin(a)*.12],.018,P.darkWood,4);b.ell([fx+Math.cos(a)*.12,.46+((i%2)*.15),fz+Math.sin(a)*.12],[.08,.13,.08],P.lampLava,7)}
 b.rod([fx,0,fz],[fx,.24,fz],.17,P.iron,8);
 for(const [dx,dz,rot] of [[-1.1,1.0,.85],[1.05,1.0,.55]]){
  b.part(new T.TorusGeometry(.18,.05,5,16),P.wood,[x+dx,.36,z+dz],[0,0,rot]);b.ell([x+dx,.36,z+dz],[.17,.17,.09],P.sand,8);
  b.rod([x+dx,.54,z+dz],[x+dx+.42,.78,z+dz+.12],.045,P.wood,7,.035);b.ell([x+dx+.45,.8,z+dz+.12],[.12,.15,.09],P.wood,8);
  b.rod([x+dx,.25,z+dz],[x+dx+.4,.18,z+dz+.16],.025,P.gold,5);b.ell([x+dx+.42,.17,z+dz+.17],[.06,.05,.06],P.gold,6);
  for(let k=0;k<2;k++)b.rod([x+dx-.06+k*.12,.52,z+dz],[x+dx-.06+k*.12,1.0,z+dz],.012,P.straw,4);
 }
 const cx=x+1.05,cz=z+1.55;
 b.ell([cx,.52,cz],[.32,.36,.3],P.wood,10);b.ell([cx,.2,cz],[.3,.24,.3],P.deepRed,9);b.part(new T.TorusGeometry(.33,.035,5,18),P.gold,[cx,.52,cz],[PI/2,0,0]);
 b.rod([cx+.25,.2,cz],[cx+.55,.85,cz+.1],.04,P.darkWood,6);b.ell([cx+.57,.9,cz+.1],[.1,.1,.1],P.darkWood,7);b.rod([cx+.57,.9,cz+.1],[cx+.62,1.16,cz+.12],.025,P.sandDark,5);
 for(let i=0;i<3;i++)b.rod([cx-.3,.1,cz+.38+i*.12],[cx+.35,.1,cz+.38+i*.12],.025,P.gold,5);
 b.box([x-1.5,.2,z+1.3],[.42,.32,.36],P.barnRed);b.box([x+1.52,.22,z+1.25],[.36,.35,.32],P.darkWood);b.box([x-1.5,.37,z+1.3],[.45,.06,.4],P.gold);b.box([x+1.52,.4,z+1.25],[.4,.06,.36],P.sandDark);
 for(const [dx,dz] of [[-1.2,1.28],[1.35,1.28]]){b.part(new T.CylinderGeometry(.07,.09,.28,10),P.bronze,[x+dx,.55,z+dz]);b.part(new T.TorusGeometry(.095,.02,5,12),P.gold,[x+dx,.65,z+dz],[PI/2,0,0]);b.ell([x+dx,.7,z+dz],[.08,.025,.08],P.lamp,7)}
}));
 add("coast","lookout",14,"201 · 救生瞭望台：冲浪淋浴木棚、储水箱、花洒管路、毛巾与洗脚池",((b,P)=>{
 const x=6.0,z=.6;
 b.box([x,.08,z],[1.9,.16,1.8],P.paleWood);
 for(let i=0;i<6;i++)b.box([x-.75+i*.3,.17,z],[.028,.02,1.72],P.darkWood);
 for(const dx of [-.86,.86])for(const dz of [-.8,.8]){
  b.rod([x+dx,0,z+dz],[x+dx,2.16,z+dz],.075,P.wood,6);
  b.box([x+dx,.11,z+dz],[.22,.1,.22],P.stone);
 }
 b.box([x-.02,1.2,z-.82],[1.62,2.0,.06],P.wood);
 for(let i=0;i<5;i++)b.box([x-.02,.42+i*.36,z-.86],[1.62,.035,.03],P.paleWood);
 b.box([x+.86,1.35,z-.1],[.055,1.44,1.2],P.paleWood);
 for(let i=0;i<4;i++)b.box([x+.89,.7+i*.4,z-.1],[.02,.03,1.2],P.wood);
 b.box([x,2.2,z],[2.12,.1,2.0],P.darkWood,[.1,0,0]);
 b.box([x,2.13,z+.95],[2.12,.12,.09],P.wood);
 for(let i=0;i<5;i++)b.box([x-.8+i*.4,2.13,z+.98],[.05,.14,.05],P.paleWood);
 b.part(new T.CylinderGeometry(.27,.27,.8,12),P.steel,[x-.45,2.62,z-.4]);
 b.ell([x-.45,3.03,z-.4],[.27,.09,.27],P.steel,10);
 b.part(new T.TorusGeometry(.275,.025,5,14),P.iron,[x-.45,2.78,z-.4],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.275,.025,5,14),P.iron,[x-.45,2.5,z-.4],[PI/2,0,0]);
 b.box([x-.45,2.26,z-.4],[.72,.1,.24],P.darkWood);
 for(const dx of [-.24,.24])b.rod([x-.45+dx,2.16,z-.4],[x-.45+dx,2.2,z-.4],.035,P.iron,5);
 b.pipe([[x-.45,2.2,z-.64],[x-.45,2.18,z-.74],[x+.15,2.18,z-.74],[x+.15,1.98,z-.74]],.028,P.steel,10,5);
 b.rod([x+.15,1.98,z-.8],[x+.15,1.98,z-.34],.028,P.steel,8);
 b.part(new T.CylinderGeometry(.11,.15,.05,12),P.steel,[x+.15,1.93,z-.3],[.25,0,0]);
 b.ell([x+.15,1.91,z-.3],[.14,.025,.14],P.gold,10);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.red,[x+.15,1.62,z-.8]);
 b.box([x+.15,1.62,z-.8],[.2,.022,.02],P.red);b.box([x+.15,1.62,z-.8],[.022,.2,.02],P.red);
 b.rod([x-.62,1.72,z+.84],[x+.52,1.72,z+.84],.022,P.steel,6);
 b.box([x-.2,1.44,z+.86],[.42,.54,.035],P.blossomLight);
 b.box([x-.2,1.36,z+.885],[.42,.07,.02],P.lampCyan);
 b.box([x-.36,.47,z+.2],[.95,.07,.42],P.paleWood);
 for(const dx of [-.38,.38])for(const dz of [-.14,.14])b.rod([x+dx,0,z+.2+dz],[x+dx,.44,z+.2+dz],.035,P.darkWood,5);
 b.part(new T.CylinderGeometry(.14,.11,.26,10),P.silk,[x+.62,.3,z+.38]);
 b.part(new T.TorusGeometry(.13,.02,5,12),P.steel,[x+.62,.46,z+.38],[PI/2,0,0]);
 b.box([x-.18,1.74,z-.87],[.62,.42,.03],P.silk);
 b.box([x-.3,1.82,z-.885],[.15,.15,.015],P.water);
 b.box([x+.02,1.84,z-.885],[.32,.04,.012],P.darkWood);b.box([x+.04,1.73,z-.885],[.24,.03,.012],P.darkWood);
 b.rod([x-.62,2.1,z+.5],[x-.62,1.86,z+.5],.015,P.iron,4);
 b.ell([x-.62,1.77,z+.5],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.12,.1,8),P.deepRed,[x-.62,1.9,z+.5]);
 b.part(new T.CylinderGeometry(.24,.3,.14,12),P.stone,[x+.5,.24,z-.55]);
 b.ell([x+.5,.3,z-.55],[.24,.02,.24],P.water,10);
 b.rod([x+.85,0,z-.62],[x+.85,.62,z-.62],.035,P.steel,6);
 b.rod([x+.85,.6,z-.62],[x+.62,.52,z-.56],.028,P.steel,6);
 b.box([x+.52,.46,z-.5],[.18,.03,.2],P.stone);
}));
 add("coast","lookout",14,"202 · 救生瞭望台：茅草顶海滩小酒吧、吧台、酒瓶架、高脚凳与菜单牌",((b,P)=>{
 const x=5.8,z=-3.2;
 b.box([x,.08,z],[2.5,.16,1.9],P.paleWood);
 for(let i=0;i<7;i++)b.box([x-.9+i*.3,.17,z],[.03,.02,1.84],P.darkWood);
 for(const dx of [-1.05,1.05])for(const dz of [-.78,.78]){
  b.rod([x+dx,0,z+dz],[x+dx,2.05,z+dz],.07,P.wood,6);
  b.rod([x+dx,2.05,z+dz],[x+dx,2.4,z+dz],.05,P.bamboo,6);
  b.box([x+dx,.11,z+dz],[.22,.1,.22],P.stone);
 }
 b.box([x,1.12,z-.82],[2.0,1.5,.06],P.wood);
 for(let i=0;i<5;i++)b.box([x,1,.4+i*.28,z-.86],[2.0,.035,.03],P.paleWood);
 const bottles=[P.green,P.gold,P.orange,P.lampCyan,P.deepRed];
 for(let r=0;r<2;r++)for(let i=0;i<5;i++){
  const bx=x-.8+i*.4,by=r?1.78:1.44;
  b.rod([bx,by,z-.76],[bx,by+.16,z-.76],.036,bottles[(i+r)%5],6);
  b.ell([bx,by+.2,z-.76],[.038,.04,.038],bottles[(i+r)%5],6);
 }
 b.box([x,.92,z+.28],[2.3,.1,.55],P.paleWood);
 b.box([x,.5,z+.52],[2.3,.8,.06],P.wood);
 for(let i=0;i<6;i++)b.box([x-.95+i*.38,.5,z+.56],[.05,.74,.035],P.paleWood);
 b.box([x,2.32,z-.1],[2.95,.12,2.1],P.straw,[.14,0,0]);
 b.box([x,2.2,z+.02],[2.7,.1,1.95],P.straw,[.1,0,0]);
 b.box([x,2.08,z+.14],[2.45,.09,1.8],P.straw,[.08,0,0]);
 b.rod([x-1.2,2.52,z-.85],[x+1.2,2.52,z-.85],.055,P.bamboo,6);
 b.rod([x-1.2,2.52,z+.8],[x+1.2,2.52,z+.8],.045,P.darkWood,6);
 for(let i=0;i<8;i++){
  const fx=x-1.02+i*.29;
  b.facet([[fx-.1,2.06,z+.98],[fx+.1,2.06,z+.98],[fx,1.8,z+1.02]],i%2?P.straw:P.darkWood);
 }
 for(const sx of [-.68,0,.68]){
  b.part(new T.CylinderGeometry(.17,.17,.06,10),P.wood,[x+sx,.68,z+1.05]);
  b.rod([x+sx,.02,z+1.05],[x+sx,.65,z+1.05],.035,P.iron,6);
  b.part(new T.TorusGeometry(.12,.018,5,12),P.steel,[x+sx,.32,z+1.05],[PI/2,0,0]);
 }
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.035,.045,.2,8),P.lampCyan,[x-.55+i*.5,.61,z+.3]);
  b.ell([x-.85+i*.5,.85,z+.35],[.09,.05,.07],P.gold,7);
 }
 b.rod([x+.35,.3,z-.65],[x+.35,.95,z-.65],.05,P.steel,6);
 b.part(new T.TorusGeometry(.2,.04,5,14),P.straw,[x+.35,1.0,z-.65],[0,PI/2,0]);
 b.box([x+1.22,1.3,z+.05],[.06,.78,.58],P.darkWood);
 b.box([x+1.15,1.36,z+.05],[.035,.62,.48],P.silk);
 for(let i=0;i<3;i++)b.box([x+1.12,1.46-.14*i,z+.05],[.02,.03,.36],P.deepRed);
 for(const dz of [-.22,.22])b.rod([x+1.22,0,z+.05+dz],[x+1.22,.9,z+.05+dz],.035,P.wood,5);
 b.part(new T.CylinderGeometry(.25,.27,.62,12),P.wood,[x-1.3,.39,z+.55]);
 b.part(new T.TorusGeometry(.27,.025,5,14),P.iron,[x-1.3,.58,z+.55],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.26,.025,5,14),P.iron,[x-1.3,.24,z+.55],[PI/2,0,0]);
 for(let i=0;i<5;i++)b.ell([x-.9+i*.45,2.05-.07*Math.abs(2-i),z+1.0],[.05,.07,.05],P.lamp,6);
 b.rod([x-1.0,2.12,z+.99],[x+1.0,2.12,z+.99],.012,P.iron,4);
 b.box([x-.55,.99,z+.26],[.3,.08,.2],P.silk);b.box([x-.55,1.04,z+.26],[.22,.03,.14],P.blossomLight);
 b.part(new T.CylinderGeometry(.08,.1,.22,8),P.deepIce,[x+.85,.65,z+.3]);
 b.ell([x+.85,.78,z+.3],[.1,.03,.1],P.silk,7);
}));
 add("coast","lookout",14,"203 · 救生瞭望台：篝火营地、原木长凳、烤架、冷藏箱与漂流木堆",((b,P)=>{
 const x=5.0,z=5.6;
 b.ell([x,.04,z],[1.5,.07,1.5],P.sandDark,12);
 for(let i=0;i<10;i++){const a=i*TAU/10;b.ell([x+Math.cos(a)*.86,.12,z+Math.sin(a)*.86],[.2,.13,.16],i%2?P.stone:P.darkStone,7);}
 for(let i=0;i<4;i++){const a=i*PI/4+.3;b.rod([x-Math.cos(a)*.55,.22,z-Math.sin(a)*.55],[x+Math.cos(a)*.55,.46,z+Math.sin(a)*.55],.085,P.darkWood,7);}
 for(let i=0;i<7;i++){const a=i*TAU/7;b.ell([x+Math.cos(a)*.2,.32,z+Math.sin(a)*.2],[.07,.05,.07],P.lampLava,6);}
 b.part(new T.ConeGeometry(.22,.82,8),P.orange,[x,.64,z]);
 b.part(new T.ConeGeometry(.14,.62,7),P.lampLava,[x+.09,.55,z-.06]);
 b.part(new T.ConeGeometry(.09,.45,7),P.lamp,[x-.07,.5,z+.08]);
 b.rod([x-.95,.22,z+1.42],[x+.95,.22,z+1.42],.19,P.wood,8);
 b.ell([x-.97,.22,z+1.42],[.18,.19,.19],P.paleWood,8);b.ell([x+.97,.22,z+1.42],[.18,.19,.19],P.paleWood,8);
 b.rod([x-.5,.22,z-1.42],[x+.8,.22,z-1.42],.17,P.wood,8);
 b.ell([x-.52,.22,z-1.42],[.16,.17,.17],P.paleWood,8);b.ell([x+.82,.22,z-1.42],[.16,.17,.17],P.paleWood,8);
 b.rod([x-1.55,.2,z-.8],[x-1.55,.2,z+.5],.16,P.darkWood,8);
 b.box([x,.52,z-.35],[.86,.05,.5],P.iron);
 for(let i=0;i<6;i++)b.box([x-.36+i*.14,.56,z-.35],[.022,.022,.48],P.steel);
 for(const dx of [-.35,.35])for(const dz of [-.18,.18])b.rod([x+dx,.52,z-.35+dz],[x+dx,.04,z-.35+dz],.028,P.iron,5);
 b.rod([x-.4,.55,z-.55],[x-.6,.58,z-.62],.025,P.steel,5);
 b.rod([x-.36,.6,z-.4],[x+.34,.6,z-.3],.012,P.gold,4);
 b.ell([x-.12,.63,z-.38],[.1,.03,.045],P.deepRed,7);b.ell([x+.12,.63,z-.32],[.1,.035,.045],P.deepRed,7);
 b.rod([x+.78,.75,z-.7],[x+.95,.28,z-.7],.025,P.wood,5);
 b.box([x+1.12,.24,z-.78],[.66,.4,.42],P.silk);
 b.box([x+1.12,.46,z-.78],[.68,.07,.44],P.deepIce);
 b.box([x+1.12,.32,z-.78],[.69,.035,.445],P.lampCyan);
 for(const dx of [-.22,.22])b.rod([x+1.12+dx,.47,z-.78],[x+1.12+dx,.55,z-.78],.018,P.iron,5);
 b.part(new T.SphereGeometry(1,12,7),P.wood,[x+1.12,.42,z+1.35],[0,0,-.25],[.2,.27,.07]);
 b.rod([x+1.1,.64,z+1.35],[x+1.03,1.1,z+1.35],.03,P.darkWood,6);
 b.box([x+1.02,1.16,z+1.35],[.08,.16,.04],P.deepRed);
 b.part(new T.TorusGeometry(.06,.014,5,10),P.black,[x+1.13,.5,z+1.33]);
 for(let i=0;i<3;i++)b.rod([x-1.15+i*.18,.12,z+.4+i*.12],[x-.65+i*.15,.2,z+.9+i*.05],.05,P.paleWood,6);
 b.part(new T.CylinderGeometry(.09,.12,.3,10),P.wood,[x-.95,.16,z-.95]);
 for(let i=0;i<5;i++)b.rod([x-1.0+i*.05,.32,z-.96+(i-2)*.045],[x-1.16+i*.08,.72,z-.98+(i-2)*.09],.011,P.paleWood,4);
 b.ell([x+1.12,.63,z-.78],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x+1.12,.75,z-.78]);
 b.ell([x+.3,.03,z+1.0],[.7,.02,.42],P.blossomDeep,10);
 b.box([x-.3,.45,z-.1],[.55,.06,.28],P.paleWood);
}));
 add("coast","lookout",14,"204 · 救生瞭望台：双体皮划艇A字架、两支桨、救生衣、头盔与绑带",((b,P)=>{
 const x=-6.0,z=2.6;
 for(const dz of [-1.15,1.15]){
  b.rod([x-.72,0,z+dz],[x,1.44,z+dz],.055,P.darkWood,6);
  b.rod([x+.72,0,z+dz],[x,1.44,z+dz],.055,P.darkWood,6);
  b.rod([x-.4,.74,z+dz],[x+.4,.74,z+dz],.035,P.wood,5);
  b.ell([x,1.45,z+dz],[.075,.075,.075],P.gold,6);
  b.box([x-.68,.06,z+dz],[.24,.12,.28],P.stone);b.box([x+.68,.06,z+dz],[.24,.12,.28],P.stone);
 }
 b.rod([x,1.42,z-1.32],[x,1.42,z+1.32],.045,P.wood,6);
 b.rod([x-.55,.14,z-1.15],[x-.55,.14,z+1.15],.06,P.darkWood,6);
 b.rod([x+.55,.14,z-1.15],[x+.55,.14,z+1.15],.06,P.darkWood,6);
 for(const dz of [-1.2,-.1,1.0])b.box([x-.55,.19,z+dz],[.55,.06,.07],P.paleWood);
 b.ell([x-.08,1.62,z],[.34,.19,1.55],P.orange,14);
 b.ell([x-.08,1.76,z],[.27,.08,1.25],P.deepRed,12);
 b.ell([x-.08,1.8,z+.05],[.17,.03,.36],P.darkStone,10);
 b.part(new T.TorusGeometry(.23,.04,5,16),P.darkWood,[x-.08,1.8,z+.05],[PI/2,0,0],[1,1.7,1]);
 b.part(new T.SphereGeometry(1,14,8),P.lampCyan,[x+.28,2.0,z-.1],[0,.05,.06],[.32,.17,1.5]);
 b.ell([x+.29,2.09,z-.1],[.24,.07,1.2],P.steel,12);
 b.ell([x+.29,2.1,z-.12],[.16,.03,.34],P.darkStone,10);
 for(const s of [-1,1]){
  b.rod([x+s*.78,.04,z+.35],[x+s*.48,1.92,z-1.2],.022,P.steel,6);
  b.part(new T.SphereGeometry(1,10,5),P.gold,[x+s*.77,1.84,z-1.11],[0,0,-s*.08],[.09,.22,.03]);
  b.rod([x+s*.62,.55,z-1.2],[x+s*.62,1.44,z-1.2],.016,P.iron,4);
 }
 b.box([x-.6,.98,z+.95],[.22,.46,.14],P.orange);
 b.box([x-.6,1.03,z+.95],[.23,.05,.15],P.darkWood);b.box([x-.6,.9,z+.95],[.23,.05,.15],P.darkWood);
 for(const dz of [-.1,1.15]){
  b.ell([x+.55,.62,z+dz],[.16,.12,.18],P.deepIce,10);
  b.part(new T.TorusGeometry(.16,.025,5,14),P.steel,[x+.55,.54,z+dz],[PI/2,0,0]);
 }
 b.part(new T.TorusGeometry(.16,.045,5,14),P.straw,[x+.85,.05,z-1.45],[PI/2,0,0]);
 b.box([x-.1,.16,z+1.35],[.4,.3,.32],P.paleWood);
 b.rod([x+.15,0,z+1.32],[x+.15,1.35,z+1.32],.03,P.wood,5);
 b.box([x+.15,1.2,z+1.34],[.62,.36,.04],P.silk);
 b.ell([x+.18,1.21,z+1.37],[.2,.06,.02],P.orange,8);
 b.box([x+.38,1.08,z+1.36],[.18,.03,.02],P.darkWood);
 b.part(new T.CylinderGeometry(.12,.14,.24,10),P.steel,[x-1.05,.16,z-.6]);
 b.rod([x-1.05,.3,z-.6],[x-1.05,.45,z-.6],.02,P.gold,5);
}));
 add("coast","lookout",14,"205 · 救生瞭望台：木桩海鸥、空中鸥群、菱形风筝、风筝线与三角彩旗",((b,P)=>{
 const x=-6.0,z=-3.3;
 for(const [gx,gz,gy] of [[x-.45,z-.5,1.72],[x+.65,z+.45,1.78]]){
  b.rod([gx,0,gz],[gx,gy-.12,gz],.045,P.wood,6);
  b.ell([gx,gy,gz],[.15,.11,.25],P.silk,9);
  b.ell([gx+.06,gy+.1,gz+.19],[.078,.078,.085],P.silk,8);
  b.part(new T.ConeGeometry(.026,.11,6),P.gold,[gx+.06,gy+.09,gz+.29],[PI/2,0,0]);
  b.box([gx-.14,gy+.03,gz-.06],[.05,.13,.26],P.darkStone,[0,0,-.25]);
  b.box([gx+.14,gy+.03,gz-.06],[.05,.13,.26],P.darkStone,[0,0,.25]);
  b.facet([[gx-.07,gy-.02,gz-.22],[gx+.07,gy-.02,gz-.22],[gx,gy-.12,gz-.4]],P.paleWood);
  for(const s of [-1,1])b.rod([gx+s*.05,gy-.1,gz],[gx+s*.05,.06,gz],.018,P.orange,4);
  b.ell([gx,gy+.05,gz-.02],[.16,.11,.13],P.steel,8);
 }
 const fly=[[-1.4,7.5,1.2,1.0],[1.5,8.2,2.7,.85],[2.3,6.9,3.5,.7]];
 for(const [fx,fy,fz,s] of fly){
  b.ell([fx,fy,fz],[.09*s,.07*s,.2*s],P.silk,8);
  b.ell([fx,fy+.02,fz+.2*s],[.055*s,.055*s,.06*s],P.silk,7);
  b.facet([[fx,fy,fz+.1*s],[fx-.95*s,fy+.2*s,fz+.05*s],[fx-.12*s,fy-.02*s,fz-.1*s]],P.silk);
  b.facet([[fx,fy,fz+.1*s],[fx+.95*s,fy+.2*s,fz+.05*s],[fx+.12*s,fy-.02*s,fz-.1*s]],P.silk);
  b.facet([[fx-.95*s,fy+.2*s,fz+.05*s],[fx-.8*s,fy+.17*s,fz+.13*s],[fx-.76*s,fy+.14*s,fz+.02*s]],P.darkStone);
  b.facet([[fx+.95*s,fy+.2*s,fz+.05*s],[fx+.8*s,fy+.17*s,fz+.13*s],[fx+.76*s,fy+.14*s,fz+.02*s]],P.darkStone);
  b.facet([[fx-.1*s,fy+.02*s,fz-.16*s],[fx+.1*s,fy+.02*s,fz-.16*s],[fx,fy,fz-.32*s]],P.paleWood);
 }
 const kx=-.6,ky=9.2,kz=2.6;
 const A=[kx,ky+.52,kz],B=[kx+.42,ky+.06,kz+.12],C=[kx,ky-.52,kz],D=[kx-.42,ky+.06,kz-.12];
 b.facet([A,B,C],P.lampCyan);b.facet([A,C,D],P.silk);
 b.facet([[kx,ky+.3,kz+.04],[kx+.25,ky+.05,kz+.1],[kx,ky-.28,kz+.03]],P.orange);
 b.facet([[kx,ky+.3,kz+.04],[kx,ky-.28,kz+.03],[kx-.25,ky+.05,kz-.07]],P.deepIce);
 b.rod([kx-.42,ky+.06,kz-.12],[kx+.42,ky+.06,kz+.12],.014,P.darkWood,4);
 b.rod([kx,ky+.52,kz],[kx,ky-.52,kz],.014,P.darkWood,4);
 b.pipe([[kx,ky-.5,kz],[kx+.25,ky-1.0,kz+.35],[kx+.45,ky-1.45,kz+.75],[kx+.2,ky-1.75,kz+1.0]],.012,P.straw,5,5);
 for(let i=0;i<3;i++)b.facet([[kx+.2+i*.02,ky-.95-i*.25,kz+.3+i*.18],[kx+.38+i*.02,ky-1.0-i*.25,kz+.32+i*.18],[kx+.26+i*.02,ky-1.15-i*.25,kz+.36+i*.18]],i%2?P.lampPink:P.gold);
 b.rod([kx,ky-.2,kz],[x+.1,.3,z],.007,P.straw,4);
 b.part(new T.TorusGeometry(.14,.035,5,14),P.wood,[x+.1,.3,z]);
 b.rod([x+.1,.3,z],[x+.1,.55,z],.02,P.straw,5);
 b.box([x+.1,.57,z],[.52,.02,.04],P.darkWood);
 b.rod([x-.45,1.72,z-.5],[x+.65,1.78,z+.45],.012,P.straw,4);
 for(let i=0;i<4;i++){
  const t=(i+.7)/4.4,fx=x-.45+(1.1)*t,fy=1.72+.06*t,fz=z-.5+(.95)*t;
  b.facet([[fx,fy,fz],[fx+.16,fy+.02,fz+.08],[fx,fy-.22,fz+.04]],[P.lampCyan,P.lampPink,P.orange,P.silk][i]);
 }
 b.part(new T.CylinderGeometry(.17,.14,.26,10),P.straw,[x+.75,.15,z-1.05]);
 for(let i=0;i<4;i++)b.ell([x+.68+i*.06,.29,z-1.1+i*.04],[.04,.03,.05],i%2?P.silk:P.blossomLight,6);
 for(let i=0;i<3;i++)b.rod([x+.45+i*.1,.06,z-.7+i*.15],[x+.15+i*.12,.25,z-.9+i*.12],.04,P.paleWood,5);
}));
 add("coast","lookout",14,"206 · 救生瞭望台：沙雕城堡、护城河、吊桥、角塔、旗帜、水桶与沙铲",((b,P)=>{
 const x=.4,z=6.6;
 b.ell([x,.16,z],[1.55,.3,1.1],P.sand,14);
 b.part(new T.TorusGeometry(1,.1,6,24),P.water,[x,.08,z],[PI/2,0,0],[1.6,1.15,1]);
 b.box([x,.38,z-.62],[1.9,.5,.16],P.sand);b.box([x,.38,z+.62],[1.75,.46,.16],P.sand);
 b.box([x-.95,.38,z],[.16,.5,1.38],P.sand);b.box([x+.95,.38,z],[.16,.5,1.38],P.sand);
 for(let i=0;i<7;i++)b.box([x-.78+i*.26,.72,z-.62],[.14,.18,.17],P.sandDark);
 for(let i=0;i<6;i++)b.box([x-.64+i*.26,.7,z+.62],[.14,.16,.17],P.sandDark);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const tx=x+sx*.93,tz=z+sz*.6;
  b.part(new T.CylinderGeometry(.22,.28,.9,10),P.sand,[tx,.46,tz]);
  b.part(new T.ConeGeometry(.32,.34,12),P.sandDark,[tx,1.07,tz]);
  b.rod([tx,1.2,tz],[tx,1.62,tz],.015,P.wood,5);
  b.facet([[tx,1.62,tz],[tx+.28,1.52,tz+.03],[tx,1.4,tz]],sx>0?P.red:P.lampCyan);
  b.box([tx,.72,tz+.2],[.07,.2,.03],P.darkWood);
 }
 for(const sx of [-1,1]){
  b.part(new T.CylinderGeometry(.14,.17,.8,10),P.sand,[x+sx*.24,.52,z+.68]);
  b.ell([x+sx*.24,.94,z+.68],[.18,.1,.18],P.sandDark,10);
  b.box([x+sx*.24,.68,z+.84],[.06,.2,.03],P.darkWood);
 }
 b.box([x,.83,z+.68],[.66,.14,.2],P.sand);
 b.box([x,.4,z+.72],[.3,.46,.1],P.darkWood);
 b.box([x,.25,z+1.36],[.32,.05,.75],P.paleWood,[.22,0,0]);
 for(let i=0;i<4;i++)b.box([x-.12+i*.08,.25,z+1.4],[.075,.055,.7],P.paleWood,[.22,0,0]);
 for(const sx of [-1,1])b.rod([x+sx*.25,.42,z+.72],[x+sx*.17,.3,z+1.66],.012,P.straw,4);
 b.part(new T.CylinderGeometry(.34,.42,1.3,12),P.sand,[x,.82,z]);
 b.part(new T.TorusGeometry(.4,.045,5,16),P.sandDark,[x,1.38,z],[PI/2,0,0]);
 b.part(new T.ConeGeometry(.52,.5,14),P.sandDark,[x,1.74,z]);
 b.rod([x,1.98,z],[x,2.52,z],.018,P.wood,5);
 b.facet([[x,2.52,z],[x+.38,2.4,z+.04],[x,2.24,z]],P.red);
 b.ell([x,2.54,z],[.035,.04,.035],P.gold,6);
 for(const [wy,wz] of [[1.17,0],[1.05,-.05],[1.09,.06]]) b.box([x,wy,z+.34],[.07,.19,.035],P.darkWood);
 for(let i=0;i<4;i++)b.box([x-.42+i*.3,.22,z+1.5],[.2,.16,.14],P.sand);
 const bx=x+1.55,bz=z+.55;
 b.part(new T.CylinderGeometry(.14,.11,.24,10),P.lampCyan,[bx,.15,bz]);
 b.part(new T.TorusGeometry(.13,.022,5,12),P.steel,[bx,.27,bz],[PI/2,0,0]);
 b.rod([bx,.36,bz],[bx+.36,.42,bz+.18],.022,P.paleWood,5);
 b.facet([[bx+.36,.42,bz+.18],[bx+.48,.36,bz+.25],[bx+.36,.5,bz+.3]],P.gold);
 b.part(new T.CylinderGeometry(.10,.08,.2,9),P.orange,[bx-.45,.13,bz-.2]);
 for(const s of [-1,1])b.ell([bx-.45+s*.05,.27,bz-.2],[.04,.035,.035],P.lamp,6);
 for(let i=0;i<3;i++)b.ell([x+.95,.18+i*.04,z-1.0+i*.1],[.09,.05,.07],P.blossomLight,7);
 b.ell([x-1.25,.16,z-1.0],[.12,.12,.09],P.steel,8);
 b.ell([x-1.25,.22,z-1.0],[.08,.05,.06],P.gold,7);
}));
 add("coast","lookout",14,"207 · 救生瞭望台：海滩帆布遮阳棚、折叠椅、收音机、浴巾、冷藏箱与沙滩球",((b,P)=>{
 const x=-6.0,z=-.4;
 for(const dx of [-.98,.98])for(const dz of [-.82,.82]){
  b.rod([x+dx,0,z+dz],[x+dx,2.02,z+dz],.045,P.wood,6);
  b.rod([x+dx,2.0,z+dz],[x+dx*1.5,.05,z+dz*1.55],.012,P.straw,4);
  b.rod([x+dx*.86,.1,z+dz*1.1],[x+dx*1.4,.1,z+dz*1.5],.035,P.straw,5);
 }
 b.box([x,2.08,z],[2.28,.05,1.96],P.silk,[.06,0,.05]);
 for(const sx of [-.62,0,.62])b.box([x+sx,2.1,z],[.16,.055,1.9],P.blossomDeep,[.06,0,.05]);
 for(let i=0;i<6;i++)b.facet([[x-.95+i*.38,2.05,z+.99],[x-.6+i*.38,2.05,z+.99],[x-.78+i*.38,1.84,z+1.02]],i%2?P.silk:P.blossomLight);
 b.box([x-.45,.42,z+.35],[.5,.06,.46],P.wood);
 b.box([x-.45,.72,z+.12],[.5,.52,.06],P.wood,[.2,0,0]);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([x-.45+sx*.2,.04,z+.35+sz*.16],[x-.45+sx*.2,.4,z+.35+sz*.16],.025,P.darkWood,5);
 b.box([x-.45,.47,z+.35],[.44,.06,.4],P.lampCyan);
 for(const sx of [-1,1]){b.box([x-.45+sx*.26,.62,z+.35],[.04,.05,.44],P.wood);b.rod([x-.45+sx*.26,.4,z+.5],[x-.45+sx*.26,.62,z+.5],.02,P.darkWood,4);}
 b.box([x+.5,.42,z+.08],[.5,.06,.46],P.wood);
 b.box([x+.5,.72,z-.15],[.5,.52,.06],P.wood,[.2,0,0]);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([x+.5+sx*.2,.04,z+.08+sz*.16],[x+.5+sx*.2,.4,z+.08+sz*.16],.025,P.darkWood,5);
 b.box([x+.5,.47,z+.08],[.44,.06,.4],P.blossomDeep);
 for(const sx of [-1,1]){b.box([x+.5+sx*.26,.62,z+.08],[.04,.05,.44],P.wood);b.rod([x+.5+sx*.26,.4,z+.23],[x+.5+sx*.26,.62,z+.23],.02,P.darkWood,4);}
 b.box([x,.3,z-.95],[.5,.36,.42],P.paleWood);
 b.box([x-.08,.56,z-.95],[.28,.17,.1],P.red);
 b.ell([x-.08,.56,z-.885],[.07,.07,.02],P.black,8);b.ell([x+.04,.56,z-.885],[.035,.035,.015],P.silk,7);
 b.rod([x+.07,.64,z-.95],[x+.24,1.0,z-.95],.008,P.steel,4);
 b.part(new T.TorusGeometry(.035,.012,5,10),P.gold,[x+.07,.58,z-.89]);
 b.part(new T.CylinderGeometry(.045,.035,.09,8),P.silk,[x+.18,.52,z-.9]);
 b.part(new T.CylinderGeometry(.04,.032,.085,8),P.lampCyan,[x+.12,.51,z-1.02]);
 b.box([x-.2,.48,z-1.12],[.24,.035,.17],P.deepRed);
 b.box([x-.25,.03,z-1.3],[1.25,.025,.58],P.blossomLight);
 b.box([x-.25,.045,z-1.45],[1.25,.022,.1],P.lampCyan);
 b.box([x+.9,.23,z-.9],[.64,.4,.42],P.silk);
 b.box([x+.9,.45,z-.9],[.66,.07,.44],P.deepIce);
 b.box([x+.9,.31,z-.9],[.665,.03,.445],P.lampCyan);
 b.rod([x+.9,.48,z-.9],[x+.9,.62,z-.9],.025,P.steel,5);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.silk,[x+1.25,.24,z+.35],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.red,[x+1.25,.24,z+.35],[PI/2,.6,0]);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.lampCyan,[x+1.25,.24,z+.35],[PI/2,-.6,0]);
 b.ell([x+1.25,.24,z+.35],[.1,.1,.1],P.silk,10);
 b.box([x+.65,.2,z+1.2],[.42,.3,.3],P.bambooDark);
 b.rod([x+.65,.35,z+1.2],[x+.65,.55,z+1.2],.03,P.wood,5);
 b.ell([x+.65,.57,z+1.2],[.22,.05,.12],P.wood,9);
 b.rod([x-.62,2.05,z+.55],[x-.62,1.82,z+.55],.015,P.iron,4);
 b.ell([x-.62,1.74,z+.55],[.08,.11,.08],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.09,8),P.deepRed,[x-.62,1.85,z+.55]);
 for(const sx of [-1,1])b.box([x+sx*1.1,.2,z+1.32],[.2,.16,.1],P.darkWood);
 b.part(new T.CylinderGeometry(.05,.06,.22,8),P.gold,[x-.1,.17,z+1.25]);
}));
 add("coast","lookout",14,"208 · 救生瞭望台：海龟巢保护笼、孵化幼龟、卵、科普牌、浮标绳与回收桶",((b,P)=>{
 const x=3.4,z=6.2;
 b.ell([x,.06,z],[1.6,.08,1.2],P.sand,14);
 const nx=x-.25,nz=z-.15;
 for(const dx of [-.52,.52])for(const dz of [-.38,.38]){
  b.rod([nx+dx,.1,nz+dz],[nx+dx,.46,nz+dz],.045,P.wood,6);
  b.ell([nx+dx,.47,nz+dz],[.06,.05,.06],P.straw,6);
 }
 for(const dz of [-.38,.38]){b.box([nx,.5,nz+dz],[1.12,.04,.045],P.paleWood);b.box([nx,.3,nz+dz],[1.12,.035,.035],P.wood);}
 for(const dx of [-.52,.52]){b.box([nx+dx,.5,nz],[.045,.04,.82],P.paleWood);b.box([nx+dx,.3,nz],[.035,.035,.82],P.wood);}
 for(let i=0;i<5;i++)b.box([nx-.36+i*.18,.28,nz+.39],[.02,.42,.02],P.wood);
 for(let i=0;i<3;i++)b.box([nx,.515,nz-.24+i*.24],[1.0,.02,.025],P.straw);
 b.ell([nx,.115,nz],[.34,.09,.26],P.sandDark,10);
 for(let i=0;i<4;i++)b.ell([nx-.18+i*.12,.19,nz+(i%2?.08:-.06)],[.055,.07,.05],P.silk,8);
 const turtles=[[x+.12,z+.5],[x-1.02,z+.46],[x+.98,z+.86]];
 for(const [tx,tz] of turtles){
  b.ell([tx,.145,tz],[.13,.05,.1],P.green,9);
  b.ell([tx+.13,.15,tz+.02],[.055,.04,.06],P.bamboo,8);
  b.ell([tx+.18,.15,tz+.02],[.018,.018,.018],P.black,6);
  b.ell([tx-.02,.125,tz+.1],[.055,.02,.03],P.leaf,6);b.ell([tx-.02,.125,tz-.09],[.055,.02,.03],P.leaf,6);
  b.ell([tx+.07,.125,tz+.105],[.05,.02,.028],P.leaf,6);b.ell([tx+.07,.125,tz-.095],[.05,.02,.028],P.leaf,6);
  b.facet([[tx-.1,.14,tz],[tx-.2,.13,tz+.02],[tx-.22,.12,tz-.01]],P.leaf);
 }
 for(let i=0;i<3;i++)b.rod([nx-.15+i*.15,.23,nz+.1],[nx-.13+i*.15,.24,nz+.33],.008,P.straw,4);
 b.rod([x+1.08,0,z-.35],[x+1.08,1.7,z-.35],.045,P.wood,6);
 b.box([x+1.08,1.42,z-.35],[.68,.82,.05],P.silk);
 b.ell([x+1.02,1.5,z-.32],[.17,.12,.02],P.green,9);
 b.ell([x+1.14,1.115,z-.39],[.055,.035,.02],P.green,7);
 b.ell([x+1.08,1.6,z-.32],[.06,.05,.02],P.bamboo,7);
 for(let i=0;i<4;i++)b.box([x+1.08,1.34-i*.11,z-.32],[.38,.028,.015],P.darkWood);
 b.box([x+1.08,1.12,z-.32],[.46,.05,.015],P.deepIce);
 for(let i=0;i<4;i++){
  const pz=z-1.25+i*.8;
  b.rod([x+1.25,0,pz],[x+1.25,.72,pz],.04,P.wood,5);
  b.ell([x+1.25,.75,pz],[.055,.06,.055],P.gold,6);
  b.facet([[x+1.25,.74,pz],[x+1.45,.68,pz+.02],[x+1.25,.55,pz]],P.orange);
  if(i<3){
   b.rod([x+1.25,.69,pz],[x+1.25,.5,pz+.4],.018,P.straw,4);
   b.rod([x+1.25,.5,pz+.4],[x+1.25,.69,pz+.8],.018,P.straw,4);
   b.rod([x+1.25,.5,pz+.4],[x+1.25,.38,pz+.4],.012,P.straw,4);
   b.ell([x+1.25,.32,pz+.4],[.09,.11,.09],i%2?P.orange:P.lampCyan,8);
  }
 }
 b.part(new T.CylinderGeometry(.19,.21,.5,12),P.green,[x-1.4,.25,z+.9]);
 b.ell([x-1.4,.51,z+.9],[.22,.045,.22],P.darkStone,10);
 b.box([x-1.4,.38,z+1.12],[.22,.16,.02],P.silk);
 b.ell([x-1.4,.38,z+1.13],[.05,.05,.012],P.green,7);
 b.part(new T.TorusGeometry(.15,.035,5,14),P.straw,[x+.85,.04,z+1.1],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.14,.11,.24,10),P.lampCyan,[x+.52,.16,z+1.2]);
 b.rod([x+.52,.3,z+1.2],[x+.52,.5,z+1.25],.022,P.paleWood,5);
 b.facet([[x+.52,.5,z+1.25],[x+.66,.44,z+1.28],[x+.52,.38,z+1.3]],P.gold);
 const tx0=x-.98,tz0=z-.86;
 b.box([tx0,.52,tz0],[.62,.06,.46],P.paleWood);
 for(const dx of [-.25,.25])for(const dz of [-.16,.16])b.rod([tx0+dx,.02,tz0+dz],[tx0+dx,.49,tz0+dz],.025,P.darkWood,5);
 for(let i=0;i<3;i++)b.ell([tx0-.15+i*.14,.58,tz0+.04],[.075,.045,.06],i%2?P.blossomLight:P.silk,8);
 b.part(new T.TorusGeometry(.07,.018,5,12),P.gold,[tx0+.02,.72,tz0-.04],[.8,0,0]);
 b.rod([tx0+.02,.66,tz0-.08],[tx0+.14,.55,tz0-.2],.02,P.darkWood,5);
 b.box([tx0-.12,.55,tz0+.1],[.2,.02,.14],P.silk);
}));
 add("bay","beacon",14,"209 · 蓝湾灯塔：雾号空气压缩站、双储气罐、黄铜雾喇叭、管道与警示牌",((b,P)=>{
 const x=6,z=.6;
 b.box([x,.06,z],[2.4,.12,2.0],P.concrete);
 for(let i=0;i<4;i++)b.box([x-.9+i*.6,.125,z],[.03,.02,1.94],P.darkStone);
 for(const dz of [-.4,.15]){
  b.box([x-.65,.14,z+dz],[.56,.12,.34],P.darkStone);
  b.part(new T.CylinderGeometry(.27,.27,1.25,12),P.red,[x-.65,.78,z+dz]);
  b.ell([x-.65,1.41,z+dz],[.27,.1,.27],P.red,10);
  b.part(new T.TorusGeometry(.275,.025,5,14),P.iron,[x-.65,.48,z+dz],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.275,.025,5,14),P.iron,[x-.65,1.08,z+dz],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.085,.02,5,12),P.gold,[x-.37,1,z+dz],[0,PI/2,0]);
  b.box([x-.35,1,z+dz],[.015,.06,.025],P.black);
 }
 b.pipe([[x-.65,1.4,z-.4],[x-.65,1.62,z-.4],[x-.2,1.62,z-.15],[x+.2,1.62,z-.15],[x+.2,2.3,z-.15]],.05,P.iron,9,6);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.red,[x-.15,1.62,z+.02],[0,PI/2,0]);
 for(const sx of [-.25,.55]){
  b.rod([x+sx,0,z-.15],[x+.5,2.2,z-.15],.055,P.steel,6);
  b.box([x+sx,.07,z-.15],[.32,.14,.32],P.darkStone);
 }
 b.rod([x+.2,.7,z-.5],[x+.7,.7,z+.1],.035,P.steel,5);
 b.box([x+.55,2.2,z-.15],[.75,.09,.52],P.steel);
 b.box([x+.83,2.36,z-.15],[.13,.28,.4],P.iron);
 b.part(new T.ConeGeometry(.52,1.15,16,1,true),P.gold,[x+1.02,2.4,z-.15],[0,0,PI/2]);
 b.part(new T.TorusGeometry(.52,.045,5,18),P.gold,[x+1.58,2.4,z-.15],[0,PI/2,0]);
 b.ell([x+1.585,2.4,z-.15],[.03,.47,.47],P.darkStone,12);
 b.part(new T.CylinderGeometry(.17,.2,.42,12),P.steel,[x+.3,2.4,z-.15],[0,0,PI/2]);
 b.ell([x+.1,2.4,z-.15],[.08,.21,.21],P.iron,10);
 b.box([x+.72,2.79,z-.15],[.25,.05,.1],P.iron);
 b.rod([x+.72,2.8,z-.15],[x+.72,3.12,z-.15],.022,P.iron,5);
 b.ell([x+.72,3.16,z-.15],[.07,.09,.07],P.lampRed,8);
 b.box([x+.25,1.2,z+.55],[.32,.44,.24],P.steel);
 b.box([x+.25,1.32,z+.676],[.2,.12,.015],P.lampCyan);
 b.ell([x+.1,1.16,z+.68],[.035,.035,.02],P.red,7);b.ell([x+.38,1.16,z+.68],[.035,.035,.02],P.gold,7);
 b.pipe([[x+.25,1.44,z+.45],[x+.25,1.75,z+.45],[x+.25,1.75,z+.15]],.028,P.black,7,4);
 for(let i=0;i<4;i++){b.box([x+.15,1.3+i*.25,z+.46],[.2,.025,.06],P.darkWood);}
 b.rod([x+.75,1.3,z+.42],[x+.75,1.3,z+.25],.02,P.steel,5);b.rod([x+.75,1.3,z+.42],[x+.6,1.3,z+.42],.02,P.steel,5);
 for(const dz of [-.82,.82])for(const dx of [-.9,.9]){
  b.rod([x+dx,0,z+dz],[x+dx,.86,z+dz],.035,P.iron,6);
  b.ell([x+dx,.9,z+dz],[.06,.07,.06],P.gold,6);
 }
 b.rod([x-.9,.72,z-.82],[x-.2,.58,z-.82],.022,P.iron,5);
 b.rod([x-.2,.58,z-.82],[x+.9,.72,z-.82],.022,P.iron,5);
 b.rod([x+.9,0,z+.82],[x+.9,1.05,z+.82],.045,P.wood,6);
 b.box([x+.9,.98,z+.82],[.8,.52,.05],P.silk);
 b.part(new T.ConeGeometry(.17,.36,10),P.black,[x+.72,1.0,z+.855],[0,0,PI/2]);
 b.ell([x+1.02,1.0,z+.855],[.13,.13,.025],P.gold,10);
 b.facet([[x+1.08,.86,z+.855],[x+1.3,.86,z+.855],[x+1.08,1.14,z+.855]],P.deepRed);
 for(let i=0;i<2;i++)b.box([x+.82+i*.2,.52,z+.86],[.05,.09,.02],P.darkWood);
}));
 add("bay","beacon",14,"210 · 蓝湾灯塔：守塔人玻璃温室花房、格窗花架、盆栽、吊篮与洒水壶",((b,P)=>{
 const x=6.2,z=2.9;
 b.box([x,.1,z],[2.3,.2,1.9],P.stone);
 for(let i=0;i<4;i++){b.box([x, .2+i*.045,z-.94+i*.0],[2.24,.035,.03],P.stone);}
 for(const dx of [-1.0,0,1.0])for(const dz of [-.8,.8])b.rod([x+dx,.2,z+dz],[x+dx,1.92,z+dz],.05,P.paleWood,6);
 for(const dz of [-.8,.8])b.rod([x-.98,.2,z+dz],[x+.98,.2,z+dz],.06,P.darkWood,5);
 for(const dx of [-1,1]){
  b.box([x+dx,1.08,z],[.03,1.52,1.58],P.glass);
  for(const dz of [-.55,0,.55])b.rod([x+dx, .25,z+dz],[x+dx,1.86,z+dz],.028,P.paleWood,5);
  b.box([x+dx,1.15,z],[.035,.05,1.62],P.paleWood);
  b.box([x+dx,1.72,z],[.035,.04,1.62],P.paleWood);
 }
 b.box([x,1.08,z-.81],[2.0,1.52,.03],P.glass);
 for(const dx of [-.6,0,.6])b.rod([x+dx,.25,z-.82],[x+dx,1.86,z-.82],.028,P.paleWood,5);
 b.box([x,1.15,z-.81],[2.04,.05,.035],P.paleWood);b.box([x,1.72,z-.81],[2.04,.04,.035],P.paleWood);
 for(const dx of [-.62,.62])b.box([x+dx,1.08,z+.81],[.6,1.52,.03],P.glass);
 b.box([x,1.15,z+.81],[.06,.05,.035],P.paleWood);
 b.box([x,1.72,z+.81],[1.26,.04,.035],P.paleWood);
 b.rod([x-.28,.2,z+.84],[x-.28,1.86,z+.84],.04,P.paleWood,5);b.rod([x+.28,.2,z+.84],[x+.28,1.86,z+.84],.04,P.paleWood,5);
 b.box([x,1.86,z+.84],[.64,.05,.05],P.paleWood);
 b.box([x,1.18,z+.85],[.46,1.32,.025],P.glass);
 b.box([x+.16,1.05,z+.87],[.035,.16,.035],P.gold);b.rod([x+.16,1.02,z+.88],[x+.16,.9,z+.88],.018,P.gold,5);
 b.box([x,2.2,z-.49],[2.2,.04,1.14],P.glass,[.5,0,0]);
 b.box([x,2.2,z+.49],[2.2,.04,1.14],P.glass,[-.5,0,0]);
 for(const dz of [-.45,.45])for(const dx of [-.55,0,.55])b.box([x+dx,2.225,z+dz*1.08],[.035,.045,1.13],P.paleWood,[dz<0?.5:-.5,0,0]);
 b.box([x,2.44,z],[2.24,.07,.14],P.paleWood);
 b.facet([[x-1.0,1.92,z+.8],[x+1.0,1.92,z+.8],[x,2.43,z+.8]],P.glass);
 b.facet([[x-1.0,1.92,z-.8],[x+1.0,1.92,z-.8],[x,2.43,z-.8]],P.glass);
 b.rod([x-1.0,1.94,z-.1],[x-1.0,.3,z-.1],.03,P.gold,5);
 b.box([x-.45,.78,z-.48],[.8,.06,.38],P.paleWood);
 for(const dx of [-.32,.32])for(const dz of [-.12,.12])b.rod([x-.45+dx,.6,z-.48+dz],[x-.45+dx,.76,z-.48+dz],.025,P.darkWood,5);
 for(let i=0;i<4;i++){
  const px=x-.72+i*.18;
  b.part(new T.CylinderGeometry(.09,.075,.18,9),i%2?P.sandDark:P.orange,[px,.92,z-.48]);
  b.rod([px,.99,z-.48],[px+.02,.92+ .28,z-.48],.012,P.green,5);
  b.ell([px+.02,1.2,z-.48],[.1,.05,.08],i%2?P.green:P.moss,8);
  b.ell([px+.05,1.24,z-.46],[.035,.035,.035],i%2?P.lampPink:P.blossom,7);
 }
 b.box([x,.78,z+.3],[1.7,.06,.38],P.paleWood);
 for(const dx of [-.75,.75])b.rod([x+dx,.6,z+.3],[x+dx,.76,z+.3],.028,P.darkWood,5);
 for(let i=0;i<6;i++){
  const px=x-.7+i*.28;
  b.part(new T.CylinderGeometry(.08,.07,.15,9),P.orange,[px,.9,z+.3]);
  for(let j=0;j<3;j++){
   const a=j*TAU/3+i;
   b.rod([px,.95,z+.3],[px+Math.cos(a)*.1,1.16,z+.3+Math.sin(a)*.08],.008,P.green,4);
   b.ell([px+Math.cos(a)*.11,1.18,z+.3+Math.sin(a)*.09],[.045,.04,.045],j===0?P.silk:P.blossom,6);
  }
 }
 for(const dx of [-.5,.5]){
  b.rod([x+dx,2.42,z+.2],[x+dx,2.08,z+.2],.01,P.iron,4);
  b.part(new T.TorusGeometry(.1,.025,5,12),P.straw,[x+dx,2.05,z+.2],[PI/2,0,0]);
  b.ell([x+dx,2.1,z+.2],[.13,.07,.13],P.green,8);
  b.ell([x+dx+.06,2.14,z+.24],[.04,.04,.04],P.blossomLight,6);
 }
 b.rod([x+.05,2.44,z-.2],[x+.05,2.0,z-.2],.012,P.iron,4);
 b.part(new T.CylinderGeometry(.1,.13,.15,10),P.deepIce,[x+.05,1.92,z-.2]);
 b.part(new T.TorusGeometry(.11,.018,5,12),P.straw,[x+.05,1.99,z-.2],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.15,.18,.28,10),P.steel,[x-.85,.3,z+1.12]);
 b.rod([x-.85,.42,z+1.12],[x-.6,.5,z+1.28],.03,P.steel,5);
 b.part(new T.TorusGeometry(.14,.022,5,12),P.steel,[x-.85,.36,z+1.05],[0,PI/2,0]);
 b.part(new T.CylinderGeometry(.15,.12,.22,10),P.orange,[x+.65,.28,z+1.1]);
 b.ell([x+.65,.39,z+1.1],[.14,.035,.14],P.sandDark,9);
 b.rod([x+1.05,0,z+.98],[x+1.05,1.2,z+.98],.04,P.wood,5);
 b.box([x+1.05,1.06,z+1.0],[.66,.4,.045],P.silk);
 b.ell([x+1.02,1.06,z+1.03],[.14,.14,.02],P.green,8);b.ell([x+1.1,1.06,z+1.03],[.08,.14,.02],P.green,8);
 b.part(new T.TorusGeometry(.16,.025,5,12),P.straw,[x+1.1,.3,z+1.0],[PI/2,0,0]);
 b.ell([x-1.1,.26,z-.6],[.16,.22,.16],P.deepIce,10);b.ell([x-1.1,.24,z-.6],[.13,.16,.13],P.green,9);
}));
 add("bay","beacon",14,"211 · 蓝湾灯塔：海岸救援站、救援艇滑道、绞盘、救生圈、旗帜与探照灯",((b,P)=>{
 const x=-6.2,z=2.8;
 b.box([x,.06,z],[2.8,.12,2.4],P.concrete);
 for(const dx of [-1.25,1.25])for(const dz of [-1.0,1.0])b.rod([x+dx,0,z+dz],[x+dx,2.14,z+dz],.075,P.wood,6);
 b.box([x,2.25,z],[3.0,.1,2.7],P.red,[0,0,.045]);
 b.box([x,2.17,z],[3.0,.12,.09],P.silk,[0,0,.045]);
 for(let i=0;i<8;i++)b.box([x-1.3+i*.37,2.28-i*.05,z],[.34,.06,.12],P.red,[0,0,.045]);
 b.box([x,1.2,z-1.0],[2.5,1.9,.06],P.paleWood);
 for(let i=0;i<5;i++)b.box([x,.42+i*.36,z-1.04],[2.5,.035,.03],P.wood);
 b.box([x-1.24,1.2,z-.3],[.06,1.9,1.4],P.wood);
 b.part(new T.TorusGeometry(.26,.07,6,18),P.orange,[x+.52,1.42,z-.93]);
 b.part(new T.TorusGeometry(.26,.025,5,16),P.silk,[x+.52,1.42,z-.96]);
 b.box([x-.6,1.5,z-.94],[.85,.55,.04],P.silk);
 b.box([x-.6,1.62,z-.965],[.65,.08,.015],P.red);b.box([x-.6,1.44,z-.965],[.5,.05,.015],P.darkWood);
 for(const dx of [-.4,.4])b.box([x+dx,.18,z+.55],[.12,.08,2.5],P.paleWood);
 for(let i=0;i<8;i++)b.box([x,.22,z- .6+i*.32],[1.15,.05,.22],P.wood);
 b.ell([x,.58,z+.5],[.5,.3,1.15],P.orange,14);
 b.ell([x,.7,z+.5],[.36,.1,.9],P.silk,10);
 b.ell([x,.58,z+1.58],[.3,.25,.36],P.orange,10);
 for(const s of [-1,1]){
  b.pipe([[x+s*.44,.64,z-.5],[x+s*.52,.7,z+.4],[x+s*.36,.72,z+1.4],[x+s*.15,.6,z+1.82]],.075,P.orange,8,6);
  b.pipe([[x+s*.46,.56,z-.5],[x+s*.54,.62,z+.4],[x+s*.38,.64,z+1.4]],.035,P.silk,6,5);
 }
 b.box([x,.56,z-1.02],[.86,.4,.08],P.deepRed);
 for(let i=0;i<3;i++)b.box([x,.76,z-.45+i*.7],[.92,.07,.26],P.paleWood);
 b.box([x,.72,z-1.1],[.34,.34,.24],P.iron);
 b.rod([x,.72,z-1.22],[x,.3,z-1.42],.03,P.steel,6);
 b.box([x,.52,z-1.42],[.2,.12,.2],P.darkWood,[.4,0,0]);
 for(let i=0;i<2;i++){b.rod([x+.6+i*.08,.04,z-1.55+i*.05],[x-.2-i*.05,1.85,z-1.52+i*.05],.022,P.wood,5);b.part(new T.SphereGeometry(1,10,5),P.paleWood,[x-.23-i*.05,1.84,z-1.52+i*.05],[0,0,-.2],[.11,.2,.025]);}
 b.box([x-.92,.36,z-.35],[.3,.5,.22],P.steel);
 for(const dz of [-.27,.27])b.rod([x-.99,.03,z-.35+dz],[x-.99,.9,z-.35+dz],.035,P.steel,5);
 b.rod([x-.99,.86,z-.64],[x-.99,.86,z-.06],.055,P.iron,7);
 b.part(new T.CylinderGeometry(.14,.14,.6,12),P.steel,[x-.99,.78,z-.35],[PI/2,0,0]);
 b.rod([x-.99,.78,z-.06],[x-.84,.78,z+.1],.022,P.steel,5);
 b.rod([x-.84,.78,z+.1],[x-.84,.95,z+.16],.022,P.steel,5);
 b.rod([x-.84,.95,z+.16],[x-.92,.99,z+.24],.022,P.gold,5);
 b.pipe([[x-.99,1,z+.2],[x-.6,1.05,z+.8],[x-.1,.56,z+1.5]],.022,P.straw,6,5);
 b.part(new T.CylinderGeometry(.14,.17,.4,10),P.sandDark,[x+.91,.92,z-.35]);
 b.part(new T.CylinderGeometry(.14,.17,.4,10),P.sandDark,[x+.91,.53,z-.35]);
 b.part(new T.TorusGeometry(.17,.025,5,12),P.sandDark,[x+.91,.93,z-.35],[PI/2,0,0]);
 b.rod([x+1.25,0,z-1.0],[x+1.25,2.4,z-1.0],.04,P.steel,6);
 b.box([x+1.25,2.4,z-1.0],[.34,.2,.26],P.iron,[0,.4,.3]);
 b.ell([x+1.22,2.38,z-.84],[.09,.09,.05],P.lamp,9);
 b.rod([x-1.0,2.34,z-.6],[x-1.0,3.05,z-.6],.03,P.steel,5);
 b.rod([x-1.12,2.8,z-.6],[x-.88,2.8,z-.6],.02,P.steel,5);b.rod([x-1.08,2.95,z-.6],[x-.92,2.95,z-.6],.018,P.steel,5);
 b.box([x-1.0,3.07,z-.6],[.18,.26,.02],P.orange);
 b.box([x+.4,.35,z+1.02],[.7,.42,.42],P.orange);
 b.box([x+.4,.58,z+1.02],[.72,.08,.44],P.silk);
 b.ell([x-.3,.5,z+1.05],[.28,.06,.28],P.steel,10);
 b.ell([x-.3,.53,z+1.05],[.2,.035,.2],P.lampCyan,9);
 b.part(new T.CylinderGeometry(.14,.12,.26,10),P.wood,[x+.95,.26,z+1.0]);
 b.part(new T.TorusGeometry(.14,.02,5,12),P.iron,[x+.95,.32,z+1.0],[PI/2,0,0]);
 b.rod([x-.9,2.05,z+.3],[x-.9,1.82,z+.3],.015,P.iron,4);
 b.ell([x-.9,1.74,z+.3],[.08,.11,.08],P.lamp,8);
 b.box([x+.88,1.38,z-1.0],[.3,.3,.05],P.silk);
 b.box([x+.88,1.38,z-.965],[.08,.2,.02],P.red);b.box([x+.88,1.38,z-.96],[.2,.08,.02],P.red);
}));
 add("bay","beacon",14,"212 · 蓝湾灯塔：登山石阶、双层木扶手、观海平台、长椅、望远镜与花箱",((b,P)=>{
 const x=-6.2,z0=-4.3;
 for(let i=0;i<8;i++){
  const sy=.08+i*.12,sz=z0+i*.36;
  b.box([x,sy,sz],[1.4,.16,.4],P.lightStone);
  b.box([x-.73,sy+.03,sz],[.2,.24,.42],P.stone);
  b.box([x+.73,sy+.03,sz],[.2,.24,.42],P.stone);
  b.box([x,.16+i*.12,sz+.196],[1.4,.025,.035],P.darkStone);
  for(const s of [-1,1]){
   b.rod([x+s*.7,.08+i*.12,sz],[x+s*.7,.98+i*.12,sz],.035,P.darkWood,5);
   b.ell([x+s*.7,1.0+i*.12,sz],[.05,.05,.05],P.gold,6);
  }
 }
 for(const s of [-1,1]){
  b.rod([x+s*.7,.98,z0-.18],[x+s*.7,1.94,z0+2.34],.03,P.wood,5);
  b.rod([x+s*.7,.55,z0+.0],[x+s*.7,1.5,z0+2.5],.025,P.wood,5);
 }
 const lz=-1.0,ly=1.0;
 b.box([x,.93,lz],[1.9,.14,1.3],P.paleWood);
 for(let i=0;i<5;i++)b.box([x,.995,lz-.5+i*.25],[1.86,.02,.03],P.wood);
 for(const dx of [-.8,.8])for(const dz of [-.5,.5])b.rod([x+dx,0,lz+dz],[x+dx,.88,lz+dz],.05,P.darkWood,6);
 b.box([x,.85,lz-.62],[1.9,.18,.1],P.darkWood);
 for(const s of [-1,1]){
  for(const dz of [-.56,.56])b.rod([x+s*.9,ly,lz+dz],[x+s*.9,ly+.88,lz+dz],.04,P.darkWood,5);
  b.rod([x+s*.9,ly+.86,lz-.56],[x+s*.9,ly+.86,lz+.56],.035,P.wood,5);
  b.rod([x+s*.9,ly+.46,lz-.56],[x+s*.9,ly+.46,lz+.56],.028,P.wood,5);
 }
 b.rod([x-.9,ly+.86,lz-.56],[x-.9,2.32,lz-.56],.04,P.wood,5);
 b.rod([x+.9,ly+.86,lz-.56],[x+.9,2.32,lz-.56],.04,P.wood,5);
 b.box([x,1.48,lz-.3],[1.0,.07,.38],P.paleWood);
 b.box([x,1.86,lz-.56],[1.0,.46,.06],P.paleWood,[.14,0,0]);
 for(const dx of [-.4,.4])b.rod([x+dx,ly,lz-.22],[x+dx,1.45,lz-.22],.035,P.darkWood,5);
 b.box([x-.1,1.56,lz-.32],[.9,.06,.4],P.blossomLight);
 b.rod([x+.55,ly,lz-.3],[x+.55,ly+1.05,lz-.3],.035,P.steel,6);
 b.part(new T.CylinderGeometry(.06,.08,.55,10),P.gold,[x+.55,ly+1.14,lz-.15],[1.0,0,0]);
 b.part(new T.CylinderGeometry(.085,.085,.08,10),P.iron,[x+.55,ly+1.12,lz-.4],[1.0,0,0]);
 b.ell([x+.55,ly+1.14,lz+.14],[.075,.075,.025],P.deepIce,9);
 b.rod([x+.55,ly+1.05,lz-.3],[x+.55,ly+.02,lz-.3],.022,P.steel,5);
 for(const dx of [-.62,.62]){
  b.box([x+dx,ly+.2,lz+.58],[.6,.22,.22],P.wood);
  for(let i=0;i<4;i++)b.ell([x+dx-.21+i*.14,ly+.36,lz+.58],[.09,.08,.09],i%2?P.green:P.moss,7);
  for(let j=0;j<3;j++)b.ell([x+dx-.15+j*.15,ly+.45,lz+.62],[.045,.045,.045],j%2?P.blossom:P.lampPink,6);
 }
 b.rod([x+.65,0,z0-.42],[x+.65,1.7,z0-.42],.045,P.wood,6);
 b.box([x+.65,1.5,z0-.42],[.74,.48,.05],P.silk);
 b.ell([x+.65,1.56,z0-.39],[.18,.15,.02],P.red,9);b.box([x+.65,1.34,z0-.39],[.22,.14,.02],P.darkWood);
 for(const dx of [-.52,.52])b.box([x+dx,.14,z0-.3],[.16,.2,.16],P.stone);
 const lx=x+.98,lz2=-.3;
 b.rod([lx,0,lz2],[lx,1.7,lz2],.04,P.iron,6);
 b.box([lx,1.7,lz2],[.26,.1,.26],P.iron);
 b.ell([lx,1.82,lz2],[.1,.12,.1],P.lamp,8);
 b.part(new T.ConeGeometry(.14,.1,8),P.deepRed,[lx,1.92,lz2]);
 b.rod([lx-.75,0,z0-.3],[lx-.75,1.1,z0-.3],.035,P.iron,5);
 b.ell([lx-.75,1.17,z0-.3],[.07,.1,.07],P.lampRed,8);
 b.ell([x-1.12,.3,z0-.55],[.45,.32,.5],P.darkStone,9);
 b.ell([x+1.1,.24,z0+2.9],[.5,.25,.4],P.darkStone,9);
 b.ell([x-1.0,.2,z0+3.0],[.3,.18,.36],P.moss,8);
}));
 add("bay","beacon",14,"213 · 蓝湾灯塔：临海野餐草坪、木桌长凳、格纹桌布、遮阳伞、餐篮与躺椅",((b,P)=>{
 const x=-5.8,z=5.6;
 b.box([x,.04,z],[2.9,.06,2.3],P.green);
 for(const dz of [-1.12,1.12])b.box([x,.05,z+dz],[2.94,.1,.1],P.lightStone);
 for(const dx of [-1.42,1.42])b.box([x+dx,.05,z],[.1,.1,2.2],P.lightStone);
 for(const dx of [-.62,.62])for(const dz of [-.3,.3]){
  b.rod([x+dx,.7,z+dz*.8],[x+dx*1.1,.03,z+dz*1.5],.05,P.darkWood,6);
  b.rod([x+dx,.7,z-dz*.8],[x+dx*1.1,.03,z-dz*1.5],.05,P.darkWood,6);
 }
 b.box([x,.74,z],[1.5,.08,.76],P.paleWood);
 for(const dz of [-.6,.6]){
  b.box([x,.45,z+dz],[1.5,.06,.3],P.paleWood);
  for(const dx of [-.55,.55])for(const s of [-1,1])b.rod([x+dx,.03,z+dz+s*.08],[x+dx,.42,z+dz+s*.08],.03,P.darkWood,5);
 }
 b.box([x,.78,z],[.92,.016,.78],P.silk);
 for(const dx of [-.3,0,.3])b.box([x+dx,.789,z],[.09,.012,.78],P.red);
 for(const dx of [-1,1])b.box([x+dx*.3,.789,z],[.78,.012,.07],P.red);
 for(const dx of [-.34,.3]){
  b.part(new T.CylinderGeometry(.11,.09,.025,12),P.silk,[x+dx,.8,z-.12]);
  b.ell([x+dx,.81,z-.12],[.07,.012,.07],P.blossomLight,8);
 }
 b.part(new T.CylinderGeometry(.045,.038,.1,9),P.lampCyan,[x+.55,.84,z+.15]);
 b.part(new T.CylinderGeometry(.042,.036,.09,9),P.gold,[x+.55,.84,z-.17]);
 b.rod([x-.55,.8,z+.2],[x-.55,.96,z+.2],.035,P.green,6);b.part(new T.CylinderGeometry(.035,.035,.2,8),P.deepIce,[x-.55,1.04,z+.2]);
 b.part(new T.TorusGeometry(.08,.018,5,12),P.straw,[x-.5,.82,z-.15],[PI/2,0,0]);
 for(let i=0;i<3;i++)b.ell([x-.5+(i-1)*.09,.84,z-.15],[.08,.035,.05],P.gold,7);
 b.ell([x-.55,.86,z-.43],[.13,.055,.13],P.silk,9);b.ell([x-.55,.88,z-.43],[.1,.045,.1],P.orange,8);
 for(let i=0;i<3;i++)b.ell([x-.63+i*.08,.92,z-.43],[.04,.04,.04],i%2?P.orange:P.red,6);
 b.rod([x+.85,0,z-.85],[x+.85,2.5,z-.85],.045,P.wood,6);
 b.part(new T.ConeGeometry(1.02,.36,16),P.silk,[x+.85,2.5,z-.85]);
 b.part(new T.TorusGeometry(.62,.02,5,16),P.blossomDeep,[x+.85,2.44,z-.85],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.98,.022,5,18),P.gold,[x+.85,2.36,z-.85],[PI/2,0,0]);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([x+.85,2.45,z-.85],[x+.85+Math.cos(a)*.96,2.33,z-.85+Math.sin(a)*.96],.012,P.darkWood,4);}
 b.ell([x+.85,2.72,z-.85],[.05,.06,.05],P.gold,6);
 b.part(new T.CylinderGeometry(.18,.23,.12,12),P.stone,[x+.85,.07,z-.85]);
 b.box([x-1.05,.35,z+.72],[.62,.06,.52],P.wood);
 b.box([x-1.27,.62,z+.72],[.06,.52,.52],P.wood,[0,0,-.3]);
 b.box([x-1.05,.39,z+.72],[.54,.05,.44],P.blossomDeep);
 for(const sz of [-1,1])b.rod([x-1.05+sz*.25,.04,z+.92],[x-1.05+sz*.25,.34,z+.92],.025,P.darkWood,5);
 b.box([x+.85,.34,z+.82],[.62,.06,.52],P.wood);
 b.box([x+1.07,.61,z+.82],[.06,.52,.52],P.wood,[0,0,.3]);
 b.box([x+.85,.38,z+.82],[.54,.05,.44],P.lampCyan);
 for(const sz of [-1,1])b.rod([x+.85+sz*.25,.04,z+1.02],[x+.85+sz*.25,.33,z+1.02],.025,P.darkWood,5);
 b.box([x+.35,.25,z-1.0],[.66,.4,.42],P.silk);
 b.box([x+.35,.47,z-1.0],[.68,.07,.44],P.deepIce);
 for(let i=0;i<5;i++)b.ell([x-1.1+i*.14,.12,z-1.02-i%2*.1],[.06,.05,.05],i%2?P.silk:P.blossom,6);
 for(let i=0;i<4;i++){b.rod([x-1.15+i*.15,.06,z-1.25],[x-1.15+i*.15,.25,z-1.25],.012,P.green,4);b.ell([x-1.15+i*.15,.28,z-1.25],[.055,.05,.055],P.lampPink,6);}
 b.part(new T.CylinderGeometry(.14,.11,.22,10),P.straw,[x+.35,.16,z+1.0]);
 b.rod([x+.35,.28,z+1.0],[x+.58,.45,z+.95],.025,P.gold,5);
 b.ell([x-1.05,.2,z+.1],[.2,.13,.2],P.bambooDark,9);
}));
 add("bay","beacon",14,"214 · 蓝湾灯塔：龙虾笼渔具棚、叠放笼箱、浮球、修理台、绳盘、木桶与蛤蜊筐",((b,P)=>{
 const x=5.8,z=5.6;
 for(const dx of [-1.05,1.05])for(const dz of [-.8,.8])b.rod([x+dx,0,z+dz],[x+dx,1.98,z+dz],.06,P.wood,6);
 b.box([x,2.07,z],[2.5,.08,2.0],P.steel,[0,0,.06]);
 for(let i=0;i<5;i++)b.box([x-.9+i*.45,2.14,z],[.12,.04,1.96],P.iron,[0,0,.06]);
 b.box([x,1.05,z-.8],[2.1,1.3,.06],P.wood);
 for(let i=0;i<4;i++)b.box([x,.65+i*.34,z-.84],[2.1,.035,.03],P.paleWood);
 function trap(tx,ty,tz,col){
  b.box([tx,ty,tz],[.55,.42,.72],P.wood);
  b.box([tx,ty,tz-.37],[.44,.32,.03],P.darkStone);
  for(const s of [-1,1]){b.rod([tx+s*.28,ty-.21,tz-.33],[tx+s*.28,ty+.21,tz+.33],.02,P.straw,4);b.box([tx+s*.29,ty,tz],[.035,.05,.74],P.wood);}
  for(let i=0;i<3;i++)b.box([tx-.18+i*.18,ty+.22,tz],[.025,.025,.6],P.straw);
  b.ell([tx+.2,ty+.3,tz+.25],[.09,.11,.09],col,8);
  b.box([tx,ty+.22,tz-.28],[.48,.04,.06],P.paleWood);
 }
 trap(x-.62,.42,z-.32,P.orange);trap(x-.62,.84,z-.32,P.lampCyan);
 trap(x-.62,.42,z+.48,P.gold);trap(x-.62,.84,z+.48,P.orange);
 trap(x-.62,1.26,z+.08,P.lampRed);
 trap(x+.95,1.1,z-.34,P.lampCyan);
 b.box([x-.55,1.48,z-.72],[.62,.5,.08],P.paleWood,[.2,0,0]);
 trap(x+.55,.42,z+.72,P.gold);
 b.box([x+.55,.8,z+.13],[.95,.07,.62],P.paleWood);
 for(const dx of [-.38,.38])for(const dz of [-.22,.22])b.rod([x+.55+dx,.03,z+.13+dz],[x+.55+dx,.76,z+.13+dz],.03,P.darkWood,5);
 b.part(new T.TorusGeometry(.12,.035,5,12),P.straw,[x+.32,.86,z+.08],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.12,.035,5,12),P.straw,[x+.32,.9,z+.08],[PI/2,0,0]);
 b.pipe([[x+.4,.86,z+.04],[x+.75,.9,z-.15],[x+.94,.72,z-.32]],.018,P.straw,5,4);
 b.box([x+.72,.86,z+.2],[.24,.04,.035],P.steel);b.rod([x+.73,.86,z+.2],[x+.92,.86,z+.28],.018,P.deepRed,5);
 b.box([x+.73,.86,z+.38],[.24,.04,.035],P.steel);
 for(let i=0;i<3;i++)b.ell([x+.95+i*.02,.56+i*.02,z+.02+i*.1],[.08,.11,.08],[P.orange,P.lampCyan,P.gold][i],8);
 b.box([x+.55,1.38,z-.65],[.62,.36,.05],P.silk);
 for(let i=0;i<3;i++)b.box([x+.55,1.47-i*.11,z-.68],[.44,.035,.015],P.darkWood);
 for(const dz of [-.28,.28])b.rod([x+1.2,0,z-.3+dz],[x+1.2,1.5,z-.3+dz],.04,P.wood,5);
 b.part(new T.TorusGeometry(.22,.04,5,14),P.straw,[x+1.2,1.05,z-.55],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.18,.035,5,14),P.straw,[x+1.2,.72,z-.05],[0,PI/2,0]);
 b.part(new T.CylinderGeometry(.25,.28,.62,12),P.wood,[x-1.32,.33,z-.45]);
 b.part(new T.TorusGeometry(.27,.025,5,14),P.iron,[x-1.32,.53,z-.45],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.26,.025,5,14),P.iron,[x-1.32,.2,z-.45],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.2,.24,.5,12),P.wood,[x-1.35,.27,z+.35]);
 b.part(new T.TorusGeometry(.22,.022,5,14),P.iron,[x-1.35,.43,z+.35],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.24,.22,.2,10),P.straw,[x+.3,.13,z+1.05]);
 b.ell([x+.3,.24,z+1.05],[.22,.05,.22],P.darkStone,10);
 for(let i=0;i<5;i++)b.ell([x+.22+i*.04,.28,z+1.0+i%2*.08],[.05,.035,.035],P.silk,6);
 b.part(new T.TorusGeometry(.18,.025,5,14),P.straw,[x-1.0,.08,z+1.16],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.15,.025,5,14),P.straw,[x-1.0,.14,z+1.16],[PI/2,0,0]);
 b.rod([x-.95,0,z+1.15],[x-.95,1.6,z+1.15],.04,P.wood,5);
 b.box([x-.95,1.45,z+1.17],[.62,.42,.05],P.silk);
 b.ell([x-.95,1.45,z+1.2],[.2,.11,.02],P.red,9);
 b.ell([x-.95,.58,z-.92],[.09,.11,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.12,.08,8),P.deepRed,[x-.95,.7,z-.92]);
 b.part(new T.CylinderGeometry(.15,.12,.25,10),P.steel,[x+.85,.17,z+1.12]);
 b.rod([x+.85,.3,z+1.12],[x+.85,.62,z+1.12],.03,P.wood,5);
 b.ell([x+.85,.64,z+1.12],[.24,.04,.15],P.steel,9);
}));
 add("bay","beacon",14,"215 · 蓝湾灯塔：守塔人红色邮亭、信封招牌、邮筒、公告板、长椅、包裹箱与花箱",((b,P)=>{
 const x=-.8,z=6.8;
 b.box([x,.06,z],[2.2,.12,1.9],P.lightStone);
 b.box([x,1.1,z-.1],[1.5,1.9,1.3],P.red);
 for(const dx of [-.72,.72])b.box([x+dx,1.1,z+.53],[.1,1.9,.1],P.silk);
 b.box([x,2.08,z-.1],[1.72,.12,1.5],P.darkWood,[.05,0,0]);
 b.box([x,2.17,z-.15],[1.8,.08,1.6],P.red,[.05,0,0]);
 b.box([x,1.35,z+.56],[1.04,.7,.04],P.glass);
 for(const dx of [-.5,0,.5])b.box([x+dx,1.35,z+.59],[.05,.72,.05],P.silk);
 for(const dy of [-.33,0,.33])b.box([x,1.35+dy,z+.59],[1.08,.05,.05],P.silk);
 b.box([x,.95,z+.74],[1.28,.07,.32],P.silk);
 b.box([x-.5,1.42,z+.57],[.32,.5,.03],P.silk,[0,.15,0]);
 b.box([x-.38,1.58,z+.58],[.1,.1,.02],P.red);
 b.box([x+.76,1.1,z+.15],[.06,1.5,.55],P.paleWood);
 b.ell([x+.72,1.05,z+.15],[.035,.04,.035],P.gold,6);
 b.rod([x-.42,2.1,z-.48],[x-.42,2.55,z-.48],.06,P.iron,6);
 b.part(new T.CylinderGeometry(.11,.08,.16,10),P.iron,[x-.42,2.6,z-.48]);
 b.rod([x+.2,2.12,z-.48],[x+.2,2.45,z-.48],.03,P.wood,5);b.rod([x-.25,2.12,z-.48],[x-.25,2.45,z-.48],.03,P.wood,5);
 b.box([x-.02,2.66,z-.1],[.95,.44,.06],P.silk);
 b.box([x-.02,2.66,z-.065],[.34,.22,.02],P.lampCyan);
 b.facet([[x-.19,2.77,z-.055],[x+.15,2.77,z-.055],[x-.02,2.65,z-.055]],P.red);
 b.box([x+.65,1.9,z+.72],[.08,.3,.08],P.iron);
 b.ell([x+.65,1.78,z+.72],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.12,.09,8),P.deepRed,[x+.65,1.9,z+.72]);
 b.part(new T.CylinderGeometry(.22,.25,.1,12),P.stone,[x+1.12,.13,z+.35]);
 b.rod([x+1.12,.18,z+.35],[x+1.12,.46,z+.35],.09,P.red,8);
 b.part(new T.CylinderGeometry(.2,.2,.82,14),P.red,[x+1.12,.9,z+.35]);
 b.ell([x+1.12,1.33,z+.35],[.23,.12,.23],P.red,10);
 b.box([x+1.12,1.22,z+.56],[.26,.055,.04],P.black);
 b.box([x+1.12,1.04,z+.57],[.25,.16,.025],P.silk);
 b.ell([x+1.12,1.04,z+.59],[.05,.05,.02],P.gold,7);
 b.rod([x+1.3,.95,z+.35],[x+1.45,.95,z+.35],.015,P.steel,4);
 b.box([x+1.43,.95,z+.35],[.02,.22,.12],P.red);
 b.box([x+1.38,.4,z+.35],[.35,.28,.32],P.paleWood,[0,.3,0]);
 b.box([x-.3,.47,z+1.12],[.86,.06,.32],P.wood);
 b.box([x-.3,.73,z+.95],[.86,.4,.05],P.wood,[.15,0,0]);
 for(const dx of [-.36,.36])for(const dz of [-.12,.12])b.rod([x-.3+dx,.03,z+1.12+dz],[x-.3+dx,.44,z+1.12+dz],.03,P.darkWood,5);
 b.box([x-.3,.5,z+1.12],[.8,.05,.26],P.blossomLight);
 b.box([x-.98,.95,z+.62],[.05,1.9,.05],P.wood);
 b.rod([x-.98,0,z+.62],[x-.98,2.0,z+.62],.035,P.darkWood,5);
 b.box([x-.98,1.6,z+.62],[.66,.8,.05],P.paleWood,[0,.42,0]);
 b.box([x-.98- .12,1.6,z+.64],[.3,.22,.02],P.silk,[0,.42,0]);
 b.box([x-.98-.02,1.42,z+.62],[.26,.2,.02],P.blossomLight,[0,.42,0]);
 b.box([x-.98+.16,1.78,z+.61],[.26,.22,.02],P.silk,[0,.42,0]);
 for(const dx of [-.52,.52])b.box([x+dx,.16,z+.66],[.16,.2,.16],P.stone);
 for(let i=0;i<5;i++){b.rod([x-.45+i*.22,.96,z+.62],[x-.45+i*.22,1.02,z+.62],.012,P.green,4);b.ell([x-.45+i*.22,1.05,z+.63],[.07,.055,.07],i%2?P.blossom:P.blossomDeep,6);}
 b.part(new T.CylinderGeometry(.15,.18,.28,10),P.wood,[x+.95,.2,z-1.0]);
 b.box([x+.95,.44,z-1.0],[.36,.03,.36],P.wood);
 b.ell([x+.5,.25,z+1.2],[.2,.13,.13],P.bambooDark,9);
 b.rod([x+.5,.34,z+1.2],[x+.7,.5,z+1.16],.02,P.gold,5);
}));
 add("bay","beacon",14,"216 · 蓝湾灯塔：双夜航导光灯塔、反光板阵列、控制箱、警示牌、浮标链与礁石",((b,P)=>{
 const x=1.0,z=-4.8;
 for(const [tx,th] of [[x-1.0,3.1],[x+1.1,2.1]]){
  b.box([tx,.12,z],[.72,.24,.72],P.concrete);
  b.part(new T.CylinderGeometry(.16,.24,th,8),P.silk,[tx,.24+th/2,z]);
  b.part(new T.CylinderGeometry(.19,.2,.16,8),P.red,[tx,.24+th*.44,z]);
  b.part(new T.CylinderGeometry(.2,.21,.14,8),P.red,[tx,.24+th*.86,z]);
  const py=.24+th+.04;
  b.box([tx,py,z],[.62,.08,.62],P.darkWood);
  for(const dx of [-.16,.16])for(const dz of [-.16,.16])b.rod([tx+dx,py+.04,z+dz],[tx+dx,py+.44,z+dz],.022,P.gold,5);
  b.box([tx,py+.24,z],[.36,.38,.36],P.glass);
  b.box([tx,py+.24,z],[.34,.4,.1],P.lampCyan);
  b.box([tx,py+.24,z],[.1,.4,.34],P.lampCyan);
  b.part(new T.ConeGeometry(.34,.2,10),P.red,[tx,py+.53,z]);
  b.rod([tx,py+.6,z],[tx,py+.86,z],.022,P.iron,5);
  b.ell([tx,py+.88,z],[.06,.07,.06],P.lamp,7);
  b.rod([tx,py-.0,z+.23],[tx,py+.36,z+.23],.03,P.iron,5);
  for(let i=0;i<5;i++)b.box([tx, .4+i*(th/5.6),z+.22],[.26,.025,.05],P.steel);
  b.box([tx,.24,z],[.8,.08,.8],P.stone);
  b.ell([tx+.52,.16,z+.56],[.3,.2,.26],P.darkStone,9);
  b.ell([tx-.48,.13,z-.42],[.26,.17,.3],P.darkStone,9);
 }
 b.pipe([[x-1.0,1.58,z],[x-1.0,1.4,z-.32],[x+.1,1.4,z-.32],[x+1.1,1.48,z]],.03,P.iron,7,5);
 b.box([x+.1,.68,z+1.1],[.36,.44,.24],P.steel);
 b.box([x+.1,.8,z+1.225],[.24,.12,.015],P.lampCyan);
 b.ell([x-.04,.62,z+1.24],[.035,.035,.02],P.red,6);b.ell([x+.24,.62,z+1.24],[.035,.035,.02],P.gold,6);
 b.box([x+.1,.34,z+1.1],[.5,.12,.34],P.concrete);
 b.pipe([[x+.1,.9,z+1.0],[x+.1,1.15,z+.9],[x+1.0,1.15,z+.62]],.022,P.black,6,4);
 const rx=x+2.45;
 for(const dz of [-.5,.5])b.rod([rx,0,z+dz],[rx,1.9,z+dz],.045,P.steel,6);
 b.box([rx,1.45,z],[.08,1.5,1.0],P.glass);
 b.box([rx,2.23,z],[.14,.12,1.12],P.gold);
 b.box([rx,1.45,z],[.1,.1,1.04],P.gold);
 for(const dz of [-.25,.25])b.box([rx+.05,1.45,z+dz],[.04,1.4,.04],P.silk);
 for(const dz of [-.5,.5]){b.box([rx,.05,z+dz],[.42,.1,.3],P.stone);b.rod([rx,.05,z+dz],[rx+.4,.03,z+dz*.9],.03,P.steel,5);}
 b.box([rx,2.34,z],[.42,.26,.42],P.steel);
 b.part(new T.ConeGeometry(.3,.18,10),P.gold,[rx,2.57,z]);
 b.rod([rx,2.66,z],[rx,2.95,z],.022,P.iron,5);
 b.ell([rx,2.99,z],[.06,.08,.06],P.lampRed,8);
 b.box([x-2.3,1.12,z+.35],[.8,.5,.05],P.silk,[0,-.35,0]);
 for(const dx of [-.3,.3])b.rod([x-2.3+dx,0,z+.55],[x-2.3+dx,1.55,z+.55],.04,P.wood,5);
 b.part(new T.ConeGeometry(.2,.4,10),P.black,[x-2.32,1.12,z+.385],[0,0,PI/2]);
 b.ell([x-2.05,1.12,z+.385],[.15,.15,.02],P.gold,9);
 b.box([x-2.3,1.32,z+.385],[.5,.05,.02],P.deepRed);b.box([x-2.3,1.02,z+.385],[.36,.045,.02],P.deepRed);
 for(let i=0;i<4;i++){
  const px=x-2.4+i*1.7;
  b.rod([px,0,z+1.3],[px,.72,z+1.3],.035,P.wood,5);
  b.ell([px,.76,z+1.3],[.05,.06,.05],P.gold,6);
 }
 b.rod([x-2.4,.5,z+1.3],[x-1.6,.32,z+1.3],.02,P.iron,4);
 b.rod([x-1.6,.32,z+1.3],[x-.9,.34,z+1.3],.02,P.iron,4);
 b.rod([x-.9,.34,z+1.3],[x-.15,.5,z+1.3],.02,P.iron,4);
 b.rod([x-.15,.5,z+1.3],[x+.65,.34,z+1.3],.02,P.iron,4);
 b.rod([x+2.9,.02,z+1.25],[x+3.05,.3,z+1.25],.03,P.steel,5);
 b.ell([x+3.05,.36,z+1.25],[.14,.18,.14],P.orange,9);
 b.ell([x+3.05,.56,z+1.25],[.03,.06,.03],P.steel,6);
 b.box([x-1.9,1.42,z+1.1],[.72,.42,.04],P.silk,[.1,-.2,0]);
 b.ell([x-2.02,1.42,z+1.14],[.11,.11,.02],P.red,8);b.box([x-1.82,1.42,z+1.14],[.2,.07,.02],P.darkWood);
}));
 add("desert","arch",14,"217 · 赤焰石拱：骆驼驿站、双峰骆驼、鞍毯、遮阳棚、水槽与草料槽",((b,P)=>{
 const x=7.0,z=.8;
 for(const dx of [-1.15,1.15])for(const dz of [-1.05,1.05]){
  b.rod([x+dx,0,z+dz],[x+dx,2.55,z+dz],.075,P.wood,6);
  b.box([x+dx,.1,z+dz],[.26,.2,.26],P.stone);
  b.rod([x+dx,2.5,z+dz],[x+dx,2.05,z+dz*1.35],.03,P.darkWood,5);
 }
 b.box([x,2.68,z],[2.95,.12,2.55],P.straw,[0,0,.055]);
 b.box([x,2.86,z-.15],[2.5,.1,2.1],P.straw,[0,0,.055]);
 b.rod([x-1.4,2.82,z-1.05],[x+1.4,2.82,z-1.05],.055,P.bamboo,6);
 for(let i=0;i<8;i++)b.facet([[x-1.05+i*.3,2.6,z+1.2],[x-.78+i*.3,2.6,z+1.2],[x-.92+i*.3,2.34,z+1.24]],i%2?P.straw:P.darkWood);
 for(const sx of [-1,1])for(const dz of [-.55,.1,.7]){
  b.box([x+sx*1.15,1.62,z+dz],[.04,1.25,.46],P.silk);
  b.box([x+sx*1.15,1.1,z+dz],[.06,.16,.48],P.gold);
  b.box([x+sx*1.15,1.34,z+dz],[.05,.05,.48],P.deepRed);
 }
 const camel=(cx,cz,dir)=>{
  const X=v=>cx+v*dir;
  b.ell([cx,1.03,cz],[.86,.4,.42],P.sandDark,14);
  b.ell([X(-.3),1.4,cz],[.24,.2,.24],P.sandDark,10);
  b.ell([X(.25),1.4,cz],[.24,.2,.24],P.sandDark,10);
  b.pipe([[X(.55),1.15,cz],[X(.82),1.42,cz],[X(1.0),1.8,cz],[X(1.08),2.1,cz]],.13,P.sandDark,8,6);
  b.ell([X(1.2),2.16,cz],[.17,.14,.22],P.sandDark,10);
  b.ell([X(1.34),2.1,cz],[.1,.09,.12],P.darkWood,9);
  for(const s of [-1,1]){
   b.ell([X(1.27),2.22,cz+s*.085],[.02,.02,.02],P.black,6);
   b.part(new T.ConeGeometry(.05,.16,6),P.sandDark,[X(1.14),2.29,cz+s*.14],[s*.25,0,0]);
   b.rod([X(1.06),2.2,cz+s*.14],[X(.95),2.02,cz+s*.15],.018,P.gold,5);
  }
  for(const ex of [-.5,.45])for(const s of [-1,1]){
   b.rod([X(ex),.75,cz+s*.26],[X(ex+(ex>0?.15:-.1)),.25,cz+s*.34],.085,P.sandDark,7);
   b.ell([X(ex+.17),.21,cz+s*.33],[.1,.09,.1],P.sandDark,7);
   b.rod([X(ex+.15),.14,cz+s*.33],[X(ex+.38),.1,cz+s*.3],.06,P.darkWood,6);
  }
  b.pipe([[X(-.78),1.05,cz],[X(-.95),.85,cz],[X(-.98),.6,cz]],.035,P.darkWood,5,4);
  b.ell([X(-.98),.53,cz],[.06,.1,.06],P.darkWood,7);
  b.box([cx,1.36,cz],[.62,.05,.9],P.red);
  b.box([cx,1.4,cz],[.08,.05,.94],P.gold);
  for(const s of [-1,1])for(let i=0;i<3;i++)b.ell([cx+(i-1)*.18,1.3,cz+s*.47],[.04,.07,.03],P.gold,5);
  b.rod([X(.76),1.36,cz],[X(.94),1.28,cz],.026,P.wood,5);
  b.part(new T.TorusGeometry(.1,.025,5,12),P.straw,[X(.5),1.62,cz]);
 };
 camel(x-.55,z+.25,1);camel(x+.62,z-.55,-1);
 b.rod([x-1.2,0,z+1.35],[x-1.2,1.25,z+1.35],.055,P.wood,6);
 b.rod([x+1.2,0,z+1.35],[x+1.2,1.25,z+1.35],.055,P.wood,6);
 b.rod([x-1.2,1.14,z+1.35],[x+1.2,1.14,z+1.35],.04,P.darkWood,5);
 b.pipe([[x-1.35,1.08,z+1.32],[x-1.2,1.1,z+1.35],[x-1.02,1.35,z+1.46]],.016,P.straw,5,4);
 b.box([x,.36,z-1.35],[1.4,.34,.46],P.wood);
 b.box([x,.52,z-1.35],[1.28,.04,.36],P.water);
 b.part(new T.CylinderGeometry(.12,.15,.22,10),P.sandDark,[x-.55,.56,z-1.35]);
 b.part(new T.CylinderGeometry(.1,.13,.22,10),P.sandDark,[x+.5,.56,z-1.35]);
 b.box([x+.05,.26,z-1.42],[.72,.12,.32],P.straw);
 b.box([x+.05,.31,z-1.42],[.64,.05,.24],P.darkWood);
 b.box([x+.05,.36,z-1.42],[.6,.06,.22],P.straw);
 for(const sx of [-1,1])b.rod([x+sx*.66,.04,z-1.35],[x+sx*.66,.52,z-1.35],.035,P.darkWood,5);
 const rx=x+1.42,rz=z+.35;
 b.rod([rx-.4,0,rz-.4],[rx,1.3,rz],.045,P.wood,5);b.rod([rx+.4,0,rz-.4],[rx,1.3,rz],.045,P.wood,5);
 b.rod([rx-.4,0,rz+.4],[rx,1.3,rz],.045,P.wood,5);b.rod([rx+.4,0,rz+.4],[rx,1.3,rz],.045,P.wood,5);
 b.rod([rx,1.25,rz-.4],[rx,1.25,rz+.4],.04,P.darkWood,5);
 b.part(new T.SphereGeometry(1,12,7),P.wood,[rx,1.46,rz],[0,0,.1],[.3,.15,.26]);
 b.part(new T.SphereGeometry(1,12,7),P.red,[rx,1.5,rz],[0,0,-.08],[.28,.12,.24]);
 b.box([rx,1.28,rz],[.5,.05,.5],P.gold);
 for(const dz of [-.3,.3])b.rod([rx,1.22,rz+dz],[rx,1.05,rz+dz],.02,P.straw,4);
 b.box([x+1.5,.28,z-1.05],[.55,.42,.5],P.silk);
 b.box([x+1.5,.5,z-1.05],[.58,.07,.52],P.deepRed);
 b.box([x-1.4,.3,z+1.25],[.5,.45,.44],P.sandDark);
 b.rod([x-1.5,.5,z+1.25],[x-1.28,.7,z+1.2],.02,P.straw,5);
 b.rod([x,1.6,z-.2],[x,1.95,z-.2],.015,P.iron,4);
 b.ell([x,2.02,z-.2],[.12,.16,.12],P.gold,9);
 b.ell([x,1.83,z-.2],[.035,.05,.035],P.iron,6);
 b.part(new T.CylinderGeometry(.11,.09,.3,9),P.wood,[x-.7,.35,z+1.2]);
 b.part(new T.TorusGeometry(.11,.02,5,12),P.iron,[x-.7,.47,z+1.2],[PI/2,0,0]);
 b.rod([x+1.0,2.5,z+.5],[x+1.0,2.2,z+.5],.015,P.iron,4);
 b.ell([x+1.0,2.12,z+.5],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.12,.09,8),P.deepRed,[x+1.0,2.24,z+.5]);
 b.rod([x-.95,0,z+1.62],[x-.95,1.35,z+1.62],.045,P.wood,5);
 b.box([x-.95,1.22,z+1.65],[.72,.5,.05],P.silk);
 b.ell([x-.95,1.27,z+1.68],[.13,.13,.02],P.red,8);
 b.box([x-.95,1.1,z+1.68],[.3,.04,.02],P.darkWood);
}));
 add("desert","arch",14,"218 · 赤焰石拱：陶器工坊、泥砖棚、烤窑、陶轮、晾坯架、双耳陶罐与彩绘盘",((b,P)=>{
 const x=-6.8,z=.2;
 b.box([x,.04,z],[2.7,.08,2.2],P.sand);
 for(const dx of [-1.0,1.0])for(const dz of [-.8,.8])b.rod([x+dx,0,z+dz],[x+dx,2.0,z+dz],.06,P.wood,6);
 b.box([x,2.1,z],[2.7,.12,2.05],P.straw,[0,0,.07]);
 b.box([x,2.24,z],[2.35,.1,1.75],P.straw,[0,0,.07]);
 b.rod([x-1.2,2.25,z],[x+1.2,2.25,z],.05,P.bamboo,6);
 b.box([x,1.95,z-.8],[2.05,.12,.07],P.darkWood);
 b.box([x,.42,z-.79],[2.0,.7,.16],P.sandDark);
 for(let i=0;i<5;i++)b.box([x, .55+i*.12,z-.72],[1.9,.025,.06],P.sand);
 b.box([x,1.18,z-.74],[1.9,.045,.3],P.wood);
 b.box([x,1.58,z-.74],[1.9,.045,.3],P.wood);
 const pot=(px,py,pz,r,h,col)=>{
  b.part(new T.CylinderGeometry(r*.78,r,h,10),col,[px,py+h/2,pz]);
  b.part(new T.TorusGeometry(r*.78,.018,5,12),col,[px,py+h,pz],[PI/2,0,0]);
  b.ell([px,py+h+.02,pz],[r*.55,.03,r*.55],P.darkStone,7);
 };
 for(let i=0;i<5;i++){
  const px=x-.72+i*.36;
  pot(px,1.21,z-.74,.11,.2,[P.sandDark,P.orange,P.wood,P.sand,P.sandDark][i]);
  pot(px,1.61,z-.74,.1,.17,[P.orange,P.sand,P.sandDark,P.wood,P.sand][i]);
  pot(px,1.8,z-.74,.075,.12,i%2?P.sandDark:P.orange);
 }
 b.rod([x+.98,0,z-.45],[x+.98,.72,z-.45],.05,P.wood,5);
 b.part(new T.CylinderGeometry(.2,.24,.22,12),P.wood,[x+.98,.83,z-.45]);
 b.part(new T.CylinderGeometry(.32,.32,.06,16),P.stone,[x+.98,1.0,z-.45]);
 b.ell([x+.98,1.07,z-.45],[.15,.09,.15],P.sandDark,10);
 b.ell([x+.98,1.13,z-.45],[.12,.05,.12],P.orange,9);
 b.rod([x+.72,.95,z-.45],[x+.72,1.02,z-.45],.025,P.steel,5);
 b.part(new T.CylinderGeometry(.16,.14,.12,10),P.wood,[x+.55,.4,z-.2]);
 for(let i=0;i<3;i++)b.rod([x+.55+i*.05,.04,z-.2+.05],[x+.58+i*.05,.38,z-.2+.06],.025,P.darkWood,5);
 b.box([x+.2,.34,z+.3],[.56,.24,.38],P.darkWood);
 b.ell([x+.2,.44,z+.3],[.2,.09,.13],P.sandDark,10);
 b.ell([x+.12,.56,z+.4],[.17,.11,.16],P.sandDark,10);
 b.part(new T.CylinderGeometry(.12,.17,.26,10),P.sandDark,[x+.2,.36,z-.25]);
 b.part(new T.CylinderGeometry(.09,.14,.2,10),P.orange,[x+.45,.33,z-.25]);
 b.part(new T.TorusGeometry(.12,.025,5,14),P.sandDark,[x+.2,.5,z-.25],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.09,.022,5,12),P.orange,[x+.45,.44,z-.25],[PI/2,0,0]);
 for(const s of [-1,1])b.pipe([[x+.2+s*.15,.58,z-.25],[x+.2+s*.21,.52,z-.25],[x+.2+s*.15,.46,z-.25]],.022,P.sandDark,6,4);
 const kx=x-1.55,kz=z+.2;
 b.box([kx,.28,kz],[.92,.5,.92],P.sandDark);
 b.ell([kx,.76,kz],[.46,.42,.46],P.sandDark,14);
 b.box([kx+.4,.66,kz],[.08,.34,.36],P.black);
 b.ell([kx+.46,.62,kz],[.03,.14,.14],P.lampLava,9);
 for(let i=0;i<5;i++){const a=PI*(.15+i*.175);b.box([kx+.4,.62+Math.sin(a)*.2,kz+Math.cos(a)*.23],[.06,.07,.1],P.orange);}
 b.rod([kx-.12,.98,kz-.1],[kx-.12,1.7,kz-.1],.085,P.iron,7);
 b.ell([kx-.12,1.76,kz-.1],[.14,.06,.14],P.iron,8);
 for(let i=0;i<3;i++)b.ell([kx-.12,.85+i*.3,z-1.6],[.1,.13,.1],P.sandDark,7);
 for(let i=0;i<4;i++)b.rod([kx-.5+i*.1,.06,kz+.72],[kx-.35+i*.12,.32,kz+.72],.05,P.darkWood,6);
 b.rod([kx,-.0,z-1.1],[kx,1.35,z-1.1],.045,P.wood,5);
 b.box([kx,1.2,z-1.08],[.66,.42,.05],P.silk);
 b.ell([kx,1.24,z-1.05],[.14,.17,.02],P.orange,9);
 b.box([kx,1.05,z-1.05],[.28,.035,.02],P.darkWood);
 b.box([kx+.29,.55,kz-.02],[.06,.3,.05],P.steel);
 b.rod([kx+.29,.42,kz-.02],[kx+.38,.28,kz+.08],.025,P.wood,5);
 b.ell([kx+.86,.18,kz+.4],[.15,.13,.15],P.wood,8);
 b.ell([kx+.86,.31,kz+.4],[.12,.04,.12],P.water,8);
 for(const dz of [-.55,.55])b.part(new T.TorusGeometry(.2,.035,5,14),P.straw,[x+1.1,1.82,z+dz],[0,PI/2,0]);
}));
 add("desert","arch",14,"219 · 赤焰石拱：三棚香料集市、彩布顶篷、香料堆、天秤、铜壶、地毯与串灯",((b,P)=>{
 const x=.4,z=6.8;
 b.box([x,.025,z],[4.8,.05,2.0],P.straw);
 b.box([x,.06,z+.98],[4.8,.02,.06],P.darkWood);b.box([x,.06,z-.98],[4.8,.02,.06],P.darkWood);
 const cols=[P.red,P.gold,P.deepIce];
 for(let i=0;i<3;i++){
  const cx=x+(i-1)*1.55,cz=z;
  for(const dx of [-.65,.65])for(const dz of [-.58,.58]){
   b.rod([cx+dx,0,cz+dz],[cx+dx,2.0,cz+dz],.045,P.bamboo,6);
   b.box([cx+dx,.05,cz+dz],[.16,.08,.16],P.stone);
  }
  b.box([cx,.85,cz],[1.36,.08,1.12],P.wood);
  b.box([cx,.47,cz+.59],[1.3,.66,.04],cols[i]);
  for(let j=0;j<2;j++)b.box([cx,.3+j*.3,cz+.615],[1.3,.05,.02],P.gold);
  b.box([cx,2.06,cz],[1.62,.055,1.62],cols[i],[0,0,i%2?.1:-.1]);
  b.box([cx,2.12,cz],[1.5,.05,1.5],P.silk,[0,0,i%2?.1:-.1]);
  for(const dz of [-.58,.58])for(const dx of [-.65,.65]){
   b.rod([cx+dx,1.98,cz+dz],[cx+dx*1.3,1.42,cz+dz*1.32],.02,P.straw,4);
   b.ell([cx+dx*1.3,.06,cz+dz*1.32],[.04,.06,.04],P.gold,6);
  }
  const goods=[[P.gold,P.orange],[P.red,P.straw],[P.green,P.sand]];
  for(let j=0;j<3;j++){
   const px=cx-.42+j*.42,pz=cz+.05;
   b.part(new T.CylinderGeometry(.16,.19,.16,10),P.silk,[px,.97,pz]);
   b.ell([px,.97,pz],[.14,.03,.14],goods[i][0],8);
   b.part(new T.ConeGeometry(.14,.2,9),goods[i][j%2===0?0:1],[px,1.16,pz]);
   b.box([px,1.0,pz+.19],[.24,.14,.025],P.silk);
   b.box([px,1.02,pz+.205],[.18,.04,.01],P.darkWood);
  }
  b.box([cx,.86,cz-.34],[1.22,.06,.3],P.paleWood);
  for(let j=0;j<4;j++){
   b.part(new T.CylinderGeometry(.055,.07,.16,8),j%2?P.gold:P.deepIce,[cx-.45+j*.3,.97,cz-.34]);
   b.ell([cx-.45+j*.3,1.06,cz-.34],[.055,.02,.055],P.wood,7);
  }
  for(let j=0;j<2;j++){
   b.rod([cx-.58+j*.5,1.98,cz+.1],[cx-.58+j*.5,1.76,cz+.1],.012,P.iron,4);
   b.ell([cx-.58+j*.5,1.69,cz+.1],[.08,.11,.08],[P.lamp,P.lampPink][j],8);
   b.part(new T.ConeGeometry(.1,.07,8),P.deepRed,[cx-.58+j*.5,1.79,cz+.1]);
  }
  b.box([cx,.085,cz+.92],[1.3,.02,.46],P.red);
  b.box([cx,.095,cz+.92],[1.1,.018,.3],P.gold);
  b.ell([cx-.3,.15,cz+.9],[.16,.08,.16],P.silk,8);b.ell([cx+.32,.15,cz+.92],[.16,.08,.16],P.deepIce,8);
 }
 const mx=x,mz=z;
 b.rod([mx,0,mz-.85],[mx,1.42,mz-.85],.04,P.wood,5);
 b.box([mx,1.4,mz-.85],[.86,.42,.05],P.silk);
 b.box([mx,1.4,mz-.82],[.74,.32,.02],P.gold);
 b.ell([mx-.14,1.4,mz-.8],[.1,.14,.01],P.deepRed,8);
 for(let i=0;i<3;i++)b.box([mx+.14,1.47-i*.09,mz-.8],[.3,.025,.01],P.darkWood);
 b.rod([mx-.02,1.12,mz+.38],[mx-.02,1.4,mz+.38],.025,P.gold,5);
 b.rod([mx-.28,1.38,mz+.38],[mx+.24,1.38,mz+.38],.02,P.gold,5);
 for(const dx of [-.26,.22]){
  b.rod([mx+dx,1.36,mz+.38],[mx+dx,1.2,mz+.38],.008,P.gold,4);
  b.ell([mx+dx,1.17,mz+.38],[.11,.025,.11],P.gold,9);
  b.ell([mx+dx,1.19,mz+.38],[.085,.02,.085],P.deepIce,8);
 }
 b.part(new T.CylinderGeometry(.13,.16,.28,10),P.gold,[mx+.5,1.02,mz+.28]);
 b.rod([mx+.5,1.17,mz+.28],[mx+.5,1.3,mz+.28],.03,P.gold,6);
 b.part(new T.ConeGeometry(.1,.14,9),P.gold,[mx+.5,1.38,mz+.28]);
 b.pipe([[mx+.62,1.08,mz+.28],[mx+.75,1.12,mz+.28],[mx+.82,1.24,mz+.28]],.032,P.gold,6,4);
 b.part(new T.TorusGeometry(.09,.022,5,12),P.gold,[mx+.42,1.05,mz+.28],[0,PI/2,0]);
 for(const dx of [-1.5,-.5,.6,1.55]){
  b.rod([mx+dx,0,mz+1.12],[mx+dx,.9,mz+1.12],.035,P.wood,5);
  b.ell([mx+dx,.94,mz+1.12],[.05,.07,.05],P.gold,6);
 }
 b.rod([mx-1.5,.83,mz+1.12],[mx-.5,.75,mz+1.12],.012,P.iron,4);
 b.rod([mx-.5,.75,mz+1.12],[mx+.6,.77,mz+1.12],.012,P.iron,4);
 b.rod([mx+.6,.77,mz+1.12],[mx+1.55,.83,mz+1.12],.012,P.iron,4);
 for(let i=0;i<4;i++)b.ell([mx-1.1+i*.7,.71,mz+1.12],[.06,.09,.06],i%2?P.lamp:P.lampPink,7);
 b.box([x-2.15,.22,z-.75],[.44,.36,.44],P.wood);
 b.part(new T.CylinderGeometry(.2,.23,.46,12),P.sandDark,[x+2.12,.24,z+.6]);
 b.part(new T.CylinderGeometry(.12,.16,.34,10),P.orange,[x+2.12,.62,z+.6]);
 b.part(new T.TorusGeometry(.12,.025,5,12),P.orange,[x+2.12,.78,z+.6],[PI/2,0,0]);
 for(let i=0;i<3;i++)b.part(new T.TorusGeometry(.22-.03*i,.03,5,14),P.straw,[x-2.05,.1+i*.06,z+.8],[PI/2,0,0]);
 for(const dx of [-1.6,1.6]){b.box([x+dx,.085,z+1.3],[.3,.02,.24],P.deepRed);for(let j=0;j<5;j++)b.box([x+dx-.12+j*.06,.085,z+1.43],[.025,.015,.08],P.gold);}
}));
 add("desert","arch",14,"220 · 赤焰石拱：圆形观星石台、大型望远镜、星图桌、浑天仪、坐垫与星座碑",((b,P)=>{
 const x=-6.6,z=4.4;
 b.part(new T.CylinderGeometry(1.4,1.52,.25,18),P.stone,[x,.125,z]);
 b.part(new T.TorusGeometry(1.4,.055,5,22),P.lightStone,[x,.25,z],[PI/2,0,0]);
 for(const dx of [1.34,1.68]){
  b.box([x+dx,.12,z],[.42,.08,.9],P.lightStone);
 }
 for(const dz of [-.4,.4])b.box([x+1.58,.06,z+dz],[.46,.1,.08],P.darkStone);
 for(let i=0;i<8;i++){
  const a=i*TAU/8+.2,px=x+Math.cos(a)*1.25,pz=z+Math.sin(a)*1.25;
  b.rod([px,.25,pz],[px,.62,pz],.05,P.lightStone,6);
  b.ell([px,.66,pz],[.075,.065,.075],i%2?P.gold:P.lampCyan,7);
  b.part(new T.TorusGeometry(.06,.014,4,10),P.darkStone,[px,.58,pz],[PI/2,0,0]);
 }
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.5;
  b.rod([x+Math.cos(a)*.62,1.15,z+Math.sin(a)*.62],[x,1.38,z],.04,P.darkWood,6);
  b.ell([x+Math.cos(a)*.62,.27,z+Math.sin(a)*.62],[.09,.06,.09],P.iron,7);
 }
 b.rod([x,1.15,z],[x,1.6,z],.09,P.iron,8);
 b.ell([x,1.6,z],[.15,.12,.15],P.gold,10);
 b.part(new T.CylinderGeometry(.17,.12,1.55,14),P.gold,[x,1.88,z+.26],[.9,0,0]);
 b.part(new T.TorusGeometry(.17,.03,5,14),P.steel,[x,2.49,z+.89],[.9?-.67:0,0,0]);
 b.ell([x,2.49,z+.87],[.14,.14,.05],P.deepIce,10);
 b.part(new T.CylinderGeometry(.055,.05,.6,10),P.bronze,[x+.18,1.95,z+.28],[.9,0,0]);
 b.part(new T.CylinderGeometry(.06,.05,.3,10),P.darkWood,[x,1.39,z-.24],[.9,0,0]);
 b.rod([x-.16,1.72,z+.1],[x-.38,1.9,z+.35],.03,P.steel,5);
 b.ell([x-.4,1.92,z+.37],[.06,.06,.06],P.iron,7);
 const tx=x-.72,tz=z+.88;
 b.box([tx,.96,tz],[.82,.06,.56],P.paleWood);
 for(const dx of [-.34,.34])for(const dz of [-.2,.2])b.rod([tx+dx,.25,tz+dz],[tx+dx,.93,tz+dz],.03,P.darkWood,5);
 b.part(new T.BoxGeometry(.64,.025,.46),P.darkStone,[tx,1.06,tz],[.5,.32,0]);
 for(let i=0;i<8;i++){
  const px=tx-.24+((i*53)%64)/100,pz=tz-.16+((i*31)%32)/100;
  b.ell([px,1.056+ (pz-tz)*-.0, pz],[.018,.016,.018],P.gold,5);
 }
 b.part(new T.CylinderGeometry(.05,.06,.16,8),P.bronze,[tx+.3,1.18,tz-.15]);
 b.ell([tx+.3,1.27,tz-.15],[.07,.07,.07],P.lamp,8);
 b.rod([tx-.25,1.08,tz+.1],[tx-.05,1.2,tz+.2],.03,P.silk,5);
 b.part(new T.CylinderGeometry(.035,.035,.12,8),P.deepIce,[tx+.16,1.12,tz+.14]);
 const ax=x+.55,az=z-.62;
 b.part(new T.CylinderGeometry(.16,.22,.1,10),P.darkStone,[ax,.3,az]);
 b.rod([ax,.3,az],[ax,1.3,az],.045,P.gold,6);
 b.part(new T.TorusGeometry(.32,.028,5,18),P.gold,[ax,1.62,az],[0,0,0]);
 b.part(new T.TorusGeometry(.29,.025,5,18),P.gold,[ax,1.62,az],[PI/3,0,.6]);
 b.part(new T.TorusGeometry(.26,.022,5,18),P.gold,[ax,1.62,az],[1.1,.4,0]);
 b.ell([ax,1.62,az],[.075,.075,.075],P.lampCyan,9);
 for(const [cx,cz,cm] of [[x-.75,z+.15,P.red],[x-.85,z-.75,P.silk],[x-.3,z+1.05,P.deepIce]])b.ell([cx,.3,cz],[.28,.07,.28],cm,10);
 b.rod([x+1.95,0,z-.95],[x+1.95,1.65,z-.95],.045,P.darkStone,6);
 b.box([x+1.95,1.45,z-.95],[.7,.9,.06],P.darkStone);
 b.box([x+1.95,1.45,z-.91],[.62,.82,.02],P.glass);
 for(let i=0;i<5;i++)b.ell([x+1.95-.2+((i*37)%40)/100,1.15+((i*29)%60)/100,z-.9],[.03,.03,.012],P.gold,5);
 b.rod([x+1.95,1.75,z-.91],[x+2.2,1.5,z-.91],.012,P.gold,4);b.rod([x+1.95,1.75,z-.91],[x+1.7,1.6,z-.91],.012,P.gold,4);
 b.box([x+1.95,1.0,z-.94],[.42,.05,.04],P.gold);
 b.rod([x-1.95,0,z+.5],[x-1.95,1.3,z+.5],.04,P.wood,5);
 b.ell([x-1.95,1.37,z+.5],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.1,.08,8),P.deepRed,[x-1.95,1.48,z+.5]);
 for(let i=0;i<4;i++)b.ell([x-1.5+i*.3,.07,z-1.55],[.32,.06,.22],i%2?P.sandDark:P.sand,9);
 b.ell([x+1.6,.18,z+1.2],[.5,.24,.34],P.darkStone,10);
 for(let i=0;i<5;i++)b.rod([x+1.45+i*.07,.2,z+1.3],[x+1.4+i*.1,.62,z+1.38],.012,P.darkWood,4);
}));
 add("desert","arch",14,"221 · 赤焰石拱：岩壁木栈道、岩画板、支撑梁、扶手、石阶、吊灯与观景座椅",((b,P)=>{
 const x=7.0,z=-3.2;
 b.ell([x-.15,.9,z-.9],[1.0,.98,2.2],P.sandDark,14);
 b.ell([x-.35,1.75,z-1.5],[.82,.78,1.25],P.sandDark,12);
 b.ell([x-.6,2.5,z-2.25],[.56,.5,.7],P.stone,10);
 for(let i=0;i<9;i++){
  const pz=z+1.35-i*.33;
  b.box([x+.42,1.6,pz],[.86,.06,.29],i%2?P.paleWood:P.wood);
  if(i%2===0)for(const dx of [-.32,.32])b.rod([x+.42+dx,.03,pz],[x+.42+dx,1.56,pz],.045,P.darkWood,5);
 }
 b.rod([x+.04,1.52,z+1.35],[x+.04,1.52,z-1.25],.055,P.darkWood,6);
 for(let i=0;i<5;i++){
  const pz=z+1.3-i*.64;
  b.rod([x+.82,1.62,pz],[x+.82,2.56,pz],.038,P.darkWood,5);
  b.ell([x+.82,2.6,pz],[.055,.055,.055],P.gold,6);
 }
 b.rod([x+.82,2.5,z+1.3],[x+.82,2.5,z-1.26],.035,P.wood,5);
 b.rod([x+.82,2.06,z+1.3],[x+.82,2.06,z-1.26],.028,P.wood,5);
 b.pipe([[x+.82,2.32,z+1.3],[x+.82,2.26,z+.7],[x+.82,2.3,z+.1],[x+.82,2.32,z-.5],[x+.82,2.32,z-1.26]],.018,P.straw,5,6);
 for(let i=0;i<3;i++){
  const pz=z+1.0-i*.62;
  b.box([x+.42,1.25,pz],[.28,.06,.6],P.lightStone);
  b.holderUndefined=0;
 }
 for(const [pz,py] of [[z+.25,1.32],[z-1.35,0.72]]){
  b.box([x+.45,py,pz],[.6,.08,.4],P.lightStone);
 }
 b.box([x+.45,1.38,z+.2],[.65,.07,.42],P.paleWood);
 for(const dz of [-.2,.2])b.rod([x+.22,0,z+.2+dz],[x+.22,1.34,z+.2+dz],.032,P.darkWood,5);
 b.rod([x+.65,1.38,z+.05],[x+.65,1.72,z+.05],.03,P.wood,5);
 b.box([x+.65,1.74,z+.04],[.5,.05,.34],P.wood,[0,0,.1]);
 b.rod([x+.65,1.74,z+.17],[x+.65,1.52,z+.17],.03,P.wood,5);
 b.rod([x+.65,1.74,z-.1],[x+.65,1.52,z-.1],.03,P.wood,5);
 for(let i=0;i<3;i++){
  const pz=z+1.1-i*.55;
  b.rod([x+.82,2.04,pz],[x+.95,1.82,pz],.028,P.iron,5);
  b.ell([x+.99,1.74,pz],[.09,.12,.09],P.lamp,8);
  b.part(new T.ConeGeometry(.12,.09,8),P.deepRed,[x+.99,1.87,pz]);
 }
 b.box([x+.93,1.5,z+.15],[.04,.62,.86],P.sandDark,[0,0,-.06]);
 b.box([x+.955,1.52,z+.15],[.035,.52,.76],P.orange);
 b.ell([x+.98,1.67,z+.36],[.015,.11,.12],P.deepRed,7);
 b.box([x+.98,1.68,z+.05],[.015,.12,.22],P.deepRed);
 for(const dz of [-.12,.12])b.rod([x+.98,1.66,z+.05+dz],[x+.98,1.52,z-.06+dz],.014,P.deepRed,4);
 for(let i=0;i<4;i++)b.rod([x+.99,1.66,z-.03+i*.02],[x+.99,1.66,z+.11+i*.02],.012,P.deepRed,4);
 b.part(new T.TorusGeometry(.11,.022,5,14),P.gold,[x+.95,1.22,z-.35],[0,PI/2,0]);
 b.rod([x+.72,.06,z-1.9],[x+.72,1.5,z-1.9],.045,P.wood,5);
 b.box([x+.72,1.36,z-1.88],[.66,.44,.05],P.silk);
 for(let i=0;i<3;i++)b.box([x+.72,1.46-i*.11,z-1.85],[.44,.035,.015],P.darkWood);
 b.box([x+.36,.35,z+1.25],[.48,.38,.42],P.wood);
 b.ell([x+.36,.6,z+1.25],[.16,.09,.18],P.sandDark,9);
 b.part(new T.CylinderGeometry(.11,.09,.22,9),P.orange,[x+.5,.6,z+1.33]);
 b.part(new T.TorusGeometry(.15,.03,5,12),P.straw,[x+.55,.07,z-1.45],[PI/2,0,0]);
 b.ell([x+.8,.22,z-1.35],[.32,.2,.28],P.darkStone,9);
 for(let i=0;i<4;i++)b.rod([x-.9,.4+i*.45,z-3.0+i*.18],[x-1.15,.55+i*.4,z-3.2+i*.2],.04,P.stone,6);
}));
 add("desert","arch",14,"222 · 赤焰石拱：椰枣晾晒架、果盘、枣椰树、双轮板车、藤篮、木梯与陶水罐",((b,P)=>{
 const x=6.8,z=4.6;
 for(const rx of [x-.55,x+.55])for(const rz of [z-.72,z+.72]){
  b.rod([rx-.3,0,rz],[rx,1.95,rz],.045,P.darkWood,5);
  b.rod([rx+.3,0,rz],[rx,1.95,rz],.045,P.darkWood,5);
  b.rod([rx-.22,.75,rz],[rx+.22,.75,rz],.03,P.wood,5);
 }
 for(let i=0;i<4;i++)for(const rx of [x-.55,x+.55]){
  const ry=.6+i*.42;
  b.box([rx,ry,z],[.68,.045,1.5],P.paleWood);
  b.box([rx,ry+.035,z],[.58,.025,1.36],P.straw);
  for(let j=0;j<7;j++)b.ell([rx-.2+((j*37)%40)/100,ry+.065,z-.5+j*.16],[.04,.035,.055],j%3?P.darkWood:P.wood,6);
 }
 b.rod([x-.55,1.95,z-.72],[x-.55,1.95,z+.72],.035,P.wood,5);
 b.rod([x+.55,1.95,z-.72],[x+.55,1.95,z+.72],.035,P.wood,5);
 const palm=(px,pz,ph)=>{
  for(let i=0;i<6;i++)b.part(new T.CylinderGeometry(.125-i*.01,.16-i*.01,.6,8),P.wood,[px+.035*i,.3+i*.58,pz]);
  const cy=ph;
  for(let j=0;j<6;j++){
   const a=j*TAU/6+.3;
   b.pipe([[px+.2,cy,pz],[px+.2+Math.cos(a)*.5,cy+.55,pz+Math.sin(a)*.5],[px+.2+Math.cos(a)*1.15,cy+.35,pz+Math.sin(a)*1.15],[px+.2+Math.cos(a)*1.7,cy-.45,pz+Math.sin(a)*1.7]],.055,P.leaf,5,4);
   for(let k=0;k<2;k++){
    const t=.35+k*.3;
    b.ell([px+.2+Math.cos(a)*t*1.15,cy+.55-t*.5,pz+Math.sin(a)*t*1.15],[.26,.025,.09],k%2?P.green:P.leaf,6);
   }
  }
  for(let j=0;j<3;j++)b.ell([px+.2+ (j-1)*.14,cy-.12,pz+.08+(j-1)*.08],[.09,.14,.09],P.orange,8);
  for(let j=0;j<3;j++)b.rod([px+.2+(j-1)*.13,cy-.03,pz+.06+(j-1)*.07],[px+.2+(j-1)*.13,cy-.1,pz+.06+(j-1)*.07],.012,P.darkWood,4);
 };
 palm(x-1.5,z-.9,3.5);palm(x+1.4,z+.75,3.9);
 b.box([x-.05,.56,z-.1],[.9,.08,1.3],P.wood);
 b.box([x-.05,.85,z-.65],[.9,.34,.05],P.wood);b.box([x-.05,.85,z+.45],[.9,.34,.05],P.wood);
 for(const sx of [-1,1]){
  b.part(new T.TorusGeometry(.3,.05,6,16),P.darkWood,[x+sx*.6,.34,z-.15],[0,PI/2,0]);
  b.ell([x+sx*.6,.34,z-.15],[.06,.06,.06],P.gold,7);
  for(let j=0;j<4;j++){const a=j*PI/4;b.rod([x+sx*.6,.34,z-.15],[x+sx*.6,.34+Math.sin(a)*.28,z-.15+Math.cos(a)*.28],.016,P.wood,4);}
 }
 b.rod([x+.5,.58,z+.62],[x+1.15,.72,z+.9],.035,P.wood,5);
 b.rod([x+.5,.58,z-.62],[x+1.15,.72,z-.9],.035,P.wood,5);
 b.part(new T.CylinderGeometry(.2,.18,.2,10),P.straw,[x-.25,.98,z-.15]);
 b.ell([x-.25,1.09,z-.15],[.18,.04,.18],P.darkWood,9);
 b.part(new T.CylinderGeometry(.2,.18,.2,10),P.straw,[x+.2,.98,z+.35]);
 b.ell([x+.2,1.09,z+.35],[.18,.04,.18],P.orange,9);
 b.part(new T.CylinderGeometry(.14,.17,.3,10),P.sandDark,[x+1.75,.16,z-.15]);
 b.part(new T.CylinderGeometry(.1,.08,.12,9),P.orange,[x+1.75,.36,z-.15]);
 b.part(new T.TorusGeometry(.09,.02,5,12),P.darkWood,[x+1.75,.42,z-.15],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.18,.2,.14,12),P.straw,[x+1.7,.07,z-.75]);
 b.part(new T.TorusGeometry(.18,.02,5,14),P.straw,[x+1.7,.14,z-.75],[PI/2,0,0]);
 b.rod([x+1.82,0,z+.3],[x+1.68,1.35,z+.1],.03,P.wood,5);b.rod([x+1.62,0,z+.3],[x+1.55,1.35,z+.1],.03,P.wood,5);
 for(let i=0;i<5;i++)b.rod([x+1.84-i*.04,.28+i*.23,z+.3-i*.04],[x+1.64-i*.015,.28+i*.23,z+.3-i*.04],.022,P.paleWood,5);
 b.part(new T.CylinderGeometry(.18,.22,.32,12),P.wood,[x-1.25,.16,z+.8]);
 b.part(new T.TorusGeometry(.2,.022,5,14),P.iron,[x-1.25,.3,z+.8],[PI/2,0,0]);
 b.ell([x-1.25,.36,z+.8],[.22,.03,.22],P.water,10);
 b.rod([x-1.25,0,z+1.3],[x-1.25,1.35,z+1.3],.04,P.wood,5);
 b.box([x-1.25,1.2,z+1.32],[.64,.44,.05],P.silk);
 b.ell([x-1.25,1.23,z+1.35],[.16,.14,.02],P.orange,9);
 for(let i=0;i<3;i++)b.box([x-1.25,1.08-i*.08,z+1.35],[.42,.025,.012],P.darkWood);
 b.box([x-.4,.16,z+.9],[.9,.24,.5],P.straw);
 for(let i=0;i<8;i++)b.ell([x-.78+((i*29)%80)/100,.3,z+.75+((i*41)%40)/100],[.04,.035,.055],i%2?P.darkWood:P.orange,6);
}));
 add("desert","arch",14,"223 · 赤焰石拱：岩画保护棚、狩猎岩画、太阳纹、手印、围栏、铜钉导览牌与射灯",((b,P)=>{
 const x=-6.6,z=-3.2;
 b.ell([x-.35,1.2,z-.15],[.55,1.35,1.35],P.sandDark,12);
 b.box([x-.02,1.36,z-.05],[.32,2.35,2.5],P.sandDark,[0,0,.04]);
 for(let i=0;i<5;i++)b.box([x-.06, .48+i*.46,z-.8+i*.13],[.34,.03,.75],P.sand);
 const fx=x+.16;
 b.part(new T.TorusGeometry(.17,.028,5,14),P.deepRed,[fx,1.9,z+.55],[0,PI/2,0]);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.box([fx,1.9+Math.sin(a)*.27,z+.55+Math.cos(a)*.27],[.016,.028,.15],P.deepRed,[a,0,0]);}
 b.box([fx,1.55,z-.35],[.025,.15,.4],P.deepRed);
 b.box([fx,1.61,z-.11],[.025,.13,.16],P.deepRed);
 for(const dz of [-.5,-.2]){b.box([fx,1.39,z+dz],[.025,.34,.04],P.deepRed);}
 for(const dz of [-.48,-.24]){b.box([fx,1.25,z+dz-.13],[.025,.04,.16],P.deepRed);}
 b.pipe([[fx,1.63,z-.5],[fx,1.78,z-.47],[fx,1.86,z-.38],[fx,1.88,z-.23]],.02,P.deepRed,5,4);
 b.pipe([[fx,1.63,z-.2],[fx,1.78,z-.17],[fx,1.86,z-.28],[fx,1.88,z-.43]],.02,P.deepRed,5,4);
 b.ell([fx+.02,1.98,z-.35],[.03,.06,.08],P.deepRed,7);
 b.box([fx,1.18,z+.5],[.025,.28,.07],P.darkWood);b.box([fx,1.3,z+.5],[.025,.05,.26],P.darkWood);
 for(const dz of [.4,.6])b.box([fx,1.04,z+dz],[.025,.28,.045],P.darkWood);
 for(const dz of [.44,.56])b.box([fx,1.07,z+dz+.09],[.025,.04,.14],P.darkWood);
 for(let i=0;i<3;i++){
  b.ell([fx,1.5-i*.1,z+.05+(i-1)*.18],[.02,.07,.055],P.deepRed,6);
  for(let j=0;j<4;j++)b.box([fx,1.5-j*.045,z+.05+(i-1)*.18+((j-1.5)*.03)],[.025,.025,.075],P.deepRed,[0,(j-1.5)*.25,0]);
 }
 b.part(new T.TorusGeometry(.09,.02,5,14),P.deepRed,[fx,1.25,z+.45],[0,PI/2,0]);
 for(let i=0;i<7;i++)b.ell([fx,1.54,z+.04+i*.06],[.022,.04,.04],P.deepRed,6);
 for(const dx of [-.72,.72])for(const dz of [-1.3,1.3]){
  b.rod([x+dx,0,z+dz],[x+dx,2.55,z+dz],.06,P.wood,6);
  b.rod([x+dx,2.5,z+dz],[x+dx*.85,2.15,z+dz*.88],.03,P.darkWood,5);
 }
 b.box([x,2.62,z],[2.15,.1,2.95],P.wood,[0,0,.08]);
 b.box([x,2.71,z],[2.0,.05,2.85],P.steel,[0,0,.08]);
 for(let i=0;i<6;i++)b.box([x-.84+i*.34,2.75,z],[.11,.03,2.8],P.iron,[0,0,.08]);
 for(const dz of [-1.25,-.65,0,.65,1.25]){
  b.rod([x+1.12,0,z+dz],[x+1.12,.94,z+dz],.04,P.wood,5);
  b.ell([x+1.12,.98,z+dz],[.055,.06,.055],P.gold,6);
 }
 for(const [dz1,dz2] of [[-1.25,-.65],[-.65,0],[0,.65],[.65,1.25]]){
  b.pipe([[x+1.12,.85,z+dz1],[x+1.12,.74,z+(dz1+dz2)/2],[x+1.12,.85,z+dz2]],.016,P.straw,5,4);
  b.pipe([[x+1.12,.46,z+dz1],[x+1.12,.38,z+(dz1+dz2)/2],[x+1.12,.46,z+dz2]],.012,P.straw,5,4);
 }
 b.box([x+1.2,.2,z+.92],[.32,.08,2.6],P.lightStone);
 b.box([x+1.28,.1,z+.92],[.26,.06,2.4],P.darkStone);
 b.rod([x+1.5,0,z+.95],[x+1.5,1.55,z+.95],.04,P.wood,5);
 b.box([x+1.5,1.42,z+.95],[.72,.52,.05],P.silk,[0,-.6,0]);
 b.box([x+1.5,1.48,z+.95],[.62,.3,.02],P.darkStone,[0,-.6,0]);
 b.facet([[x+1.5,1.56,z+.93],[x+1.5,1.34,z+.93],[x+1.5+.12,1.34,z+.93]],P.deepRed);
 for(let i=0;i<3;i++)b.box([x+1.5,1.26-i*.07,z+.93],[.44,.025,.012],P.deepRed,[0,-.6,0]);
 for(const [dz,dy] of [[-.7,2.3],[.6,2.3]]){
  b.rod([x-.3,2.6,z+dz],[x-.3,dy,z+dz],.03,P.iron,5);
  b.part(new T.CylinderGeometry(.08,.11,.24,10),P.iron,[x-.3,dy-.08,z+dz],[.8,0,0]);
  b.ell([x-.12,dy-.16,z+dz],[.075,.075,.04],P.lamp,8);
 }
 b.box([x-1.2,.45,z+.8],[.43,.07,.4],P.paleWood);
 for(const dx of [-.16,.16])for(const dz of [-.14,.14])b.rod([x-1.2+dx,.02,z+.8+dz],[x-1.2+dx,.42,z+.8+dz],.028,P.darkWood,5);
 b.part(new T.CylinderGeometry(.13,.16,.3,10),P.sandDark,[x-1.1,.16,z-.9]);
 for(let i=0;i<4;i++)b.rod([x-1.5+i*.1,.05,z-1.6+i*.08],[x-1.42+i*.08,.45,z-1.62+i*.07],.02,P.darkWood,4);
 b.ell([x+1.8,.17,z-1.6],[.4,.24,.32],P.sandDark,10);
 b.ell([x-1.85,.14,z+1.55],[.36,.2,.3],P.stone,9);
}));
 add("desert","arch",14,"224 · 赤焰石拱：商队路标、叠石玛尼堆、铭文里程碑、多向木箭头、铜钟架、水囊架与火把",((b,P)=>{
 const x=-3.4,z=6.5;
 for(let i=0;i<5;i++)b.ell([x-.95,.1+.21*i,z+.15],[.34-.05*i,.12,.3-.04*i],i%2?P.stone:P.sandDark,8);
 b.box([x-.05,.1,z-.1],[.72,.2,.46],P.lightStone);
 b.box([x-.05,.82,z-.1],[.5,1.25,.24],P.lightStone);
 b.ell([x-.05,1.46,z-.1],[.26,.13,.13],P.lightStone,10);
 b.box([x-.05,.18,z+.15],[.62,.1,.12],P.darkStone);
 for(let i=0;i<5;i++)b.box([x-.05,1.28-i*.21,z+.035],[.3,.035,.015],P.gold);
 b.box([x-.05,1.32,z+.035],[.5,.03,.015],P.darkWood);
 b.part(new T.TorusGeometry(.09,.02,5,14),P.gold,[x-.05,1.24,z+.04]);
 b.box([x-.05,.56,z+.035],[.36,.05,.02],P.gold);
 b.rod([x+.62,0,z+.1],[x+.62,2.45,z+.1],.065,P.wood,6);
 b.ell([x+.62,2.5,z+.1],[.09,.09,.09],P.gold,8);
 for(const [by,dir,mat] of [[1.98,1,P.paleWood],[1.72,-1,P.wood],[2.15,1,P.straw]]){
  b.box([x+.62+dir*.46,by,z+.1],[.86,.19,.05],mat);
  b.facet([[x+.62+dir*.89,by,z+.1],[x+.62+dir*.74,by+.11,z+.1],[x+.62+dir*.74,by-.11,z+.1]],mat);
  b.box([x+.62+dir*.36,by,z+.13],[.3,.035,.015],P.darkWood);
  b.box([x+.62+dir*.42,by,z+.13],[.04,.09,.015],P.deepRed);
 }
 b.box([x+.62,1.86,z+.3],[.05,.17,.8],P.wood);
 b.facet([[x+.62,1.99,z+.68],[x+.62,1.86,z+.82],[x+.62,1.73,z+.68]],P.wood);
 b.box([x+.62,1.86,z+.48],[.03,.035,.26],P.darkWood);
 const bx=x+1.42,bz=z+.35;
 b.rod([bx,0,bz-.45],[bx,1.72,bz-.45],.055,P.wood,6);
 b.rod([bx,0,bz+.45],[bx,1.72,bz+.45],.055,P.wood,6);
 b.rod([bx,1.66,bz-.55],[bx,1.66,bz+.55],.05,P.darkWood,6);
 b.rod([bx,1.52,bz],[bx,1.26,bz],.015,P.straw,4);
 b.part(new T.CylinderGeometry(.1,.19,.28,12,1,true),P.gold,[bx,1.2,bz]);
 b.part(new T.TorusGeometry(.19,.022,5,14),P.gold,[bx,1.06,bz],[PI/2,0,0]);
 b.ell([bx,1.02,bz],[.055,.07,.055],P.iron,7);
 b.part(new T.TorusGeometry(.1,.018,5,12),P.straw,[bx,1.42,bz],[0,PI/2,0]);
 b.box([bx,1.72,bz],[.3,.08,.24],P.wood);
 b.rod([bx,1.42,bz],[bx+.3,1.2,bz+.08],.014,P.straw,4);
 const wx=x-.45,wz=z+1.12;
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.4;
  b.rod([wx+Math.cos(a)*.55,.02,wz+Math.sin(a)*.55],[wx,1.45,wz],.035,P.wood,5);
 }
 b.part(new T.TorusGeometry(.12,.022,5,12),P.iron,[wx,1.42,wz],[PI/2,0,0]);
 for(const dz of [-.14,.14]){
  b.rod([wx,1.38,wz+dz],[wx,1.13,wz+dz],.014,P.straw,4);
  b.ell([wx,1.05,wz+dz],[.16,.24,.11],P.sandDark,9);
  b.rod([wx,1.28,wz+dz],[wx+.1,1.38,wz+dz],.014,P.darkWood,4);
  b.part(new T.CylinderGeometry(.04,.035,.09,8),P.wood,[wx,1.36,wz+dz]);
 }
 b.rod([wx-.7,.03,wz-.3],[wx-.7,.5,wz-.3],.05,P.wood,5);
 b.ell([wx-.7,.55,wz-.3],[.16,.04,.16],P.straw,9);
 for(const [tx,tz] of [[x-1.55,z-.95],[x+1.45,z-.95]]){
  b.rod([tx,0,tz],[tx,1.58,tz],.055,P.wood,6);
  b.part(new T.CylinderGeometry(.16,.1,.18,10),P.iron,[tx,1.66,tz]);
  b.part(new T.ConeGeometry(.13,.36,7),P.lampLava,[tx,1.93,tz]);
  b.part(new T.ConeGeometry(.07,.24,7),P.orange,[tx+.03,1.88,tz]);
  b.part(new T.TorusGeometry(.15,.022,5,12),P.iron,[tx,1.58,tz],[PI/2,0,0]);
  b.rod([tx,1.2,tz],[tx+.22,1.4,tz],.025,P.darkWood,5);
 }
 b.box([x+1.93,.2,z-.75],[.55,.34,.4],P.wood);
 b.box([x+1.93,.39,z-.75],[.58,.06,.43],P.gold);
 for(const dz of [-.16,.16])b.rod([x+1.93,.2,z-.75+dz],[x+1.93,.46,z-.75+dz],.02,P.darkWood,4);
 b.part(new T.TorusGeometry(.14,.035,5,14),P.straw,[x+.2,.06,z+1.4],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.13,.11,.24,10),P.wood,[x+.55,.15,z+1.38]);
 b.ell([x+.55,.28,z+1.38],[.13,.025,.13],P.water,8);
 for(let i=0;i<3;i++)b.ell([x-1.55+i*.32,.06,z+1.35],[.22,.035,.1],P.sandDark,8);
}));
 add("sakura","pagoda",14,"225 · 樱堤五重塔：茶屋木屋台、布篷、暖帘、茶具、茶罐架、高脚凳、灯笼与竹扫帚",((b,P)=>{
 const x=7.6,z=1.0;
 b.box([x,.52,z],[1.15,.14,2.2],P.wood);
 for(const dz of [-1.02,1.02])b.box([x,.45,z+dz],[1.22,.6,.06],P.paleWood);
 for(const s of [-1,1]){
  b.box([x+s*.52,.86,z],[.06,.56,2.1],P.paleWood);
  for(let i=0;i<4;i++)b.box([x+s*.52,.68+i*.12,z-.82+i*.5],[.065,.045,.42],P.darkWood);
 }
 for(const sz of [-1,1])b.part(new T.TorusGeometry(.37,.06,6,18),P.darkWood,[x+sz*.68,.38,z],[0,PI/2,0]);
 for(const sz of [-1,1]){
  b.ell([x+sz*.68,.38,z],[.07,.07,.07],P.gold,8);
  for(let i=0;i<4;i++){const a=i*PI/4;b.rod([x+sz*.68,.38,z],[x+sz*.68,.66*Math.sin(a)+.38,z+.66*Math.cos(a)],.02,P.wood,5);}
 }
 b.rod([x-.68,.38,z],[x+.68,.38,z],.05,P.iron,7);
 for(const dx of [-.42,.42])b.rod([x+dx,.03,z-.96],[x+dx,.46,z-.96],.035,P.darkWood,5);
 for(const dz of [-.4,.9])b.rod([x+.45,.55,z+dz],[x+.45,.82,z+dz],.03,P.steel,5);
 for(const dx of [-.52,.52])for(const dz of [-.95,.95])b.rod([x+dx,0,z+dz],[x+dx,2.0,z+dz],.04,P.bamboo,6);
 b.box([x-.25,2.02,z],[.8,.055,2.1],P.blossomDeep,[0,0,.28]);
 b.box([x+.25,2.02,z],[.8,.055,2.1],P.silk,[0,0,-.28]);
 b.rod([x,2.16,z-1.12],[x,2.16,z+1.12],.045,P.bamboo,6);
 for(const dz of [-1.05,1.05])b.ell([x,2.16,z+dz],[.06,.06,.06],P.gold,7);
 for(let i=0;i<6;i++)b.facet([[x-.6+i*.24,2.0,z+1.03],[x-.42+i*.24,2.0,z+1.03],[x-.5+i*.24,1.82,z+.99]],i%2?P.silk:P.blossomDeep);
 b.box([x+.48,.82,z],[.23,.08,1.85],P.paleWood);
 b.box([x+.56,.9,z],[.06,.34,1.78],P.silk);
 for(let i=0;i<4;i++){
  b.box([x+.62,1.72-i*.02,z-.62+i*.4],[.035,.44,.44],P.bambooDark);
  b.box([x+.635,1.55,z-.62+i*.4],[.02,.05,.34],P.silk);
  b.ell([x+.63,1.72,z-.62+i*.4],[.03,.03,.12],P.silk,6);
 }
 for(let i=0;i<3;i++){
  const tz=z-.6+i*.55;
  b.part(new T.CylinderGeometry(.1,.075,.18,9),P.darkWood,[x+.32,.98,tz]);
  b.ell([x+.32,1.09,tz],[.12,.035,.12],P.wood,8);b.ell([x+.32,1.13,tz],[.05,.03,.05],P.gold,7);
  b.pipe([[x+.42,1.04,tz],[x+.52,1.1,tz-.05],[x+.55,1.22,tz]],.028,P.darkWood,6,4);
  b.part(new T.TorusGeometry(.06,.014,5,10),P.darkWood,[x+.32,1.05,tz-.11],[0,PI/2,0]);
 }
 for(let i=0;i<4;i++)b.part(new T.CylinderGeometry(.075,.065,.07,10),P.silk,[x+.36,.94,z-.85+i*.39]);
 for(let i=0;i<4;i++)b.part(new T.CylinderGeometry(.07,.062,.08,10),P.silk,[x+.36,1.0,z-.85+i*.39]);
 for(let i=0;i<3;i++)b.ell([x+.38,1.1+i*.06,z+.05+(i-1)*.07],[.04,.08,.04],P.silk,7);
 b.box([x-.36,1.02,z-.4],[.24,.55,.8],P.wood);
 for(let i=0;i<4;i++){
  b.part(new T.CylinderGeometry(.06,.065,.16,8),[P.gold,P.red,P.green,P.deepIce][i],[x-.44,1.02,z-.72+i*.21]);
  b.ell([x-.44,1.11,z-.72+i*.21],[.06,.02,.06],[P.gold,P.red,P.green,P.deepIce][i],7);
 }
 b.rod([x+.3,.98,z+.92],[x+.55,.98,z+1.05],.012,P.gold,4);b.ell([x+.56,.98,z+1.06],[.02,.02,.02],P.wood,5);
 for(let i=0;i<3;i++){
  const dz=[-.8,.15,.85][i];
  b.rod([x+.5,2.0,z+dz],[x+.5,1.82,z+dz],.013,P.iron,4);
  b.ell([x+.5,1.74,z+dz],[.085,.11,.085],i===1?P.lampPink:P.lamp,8);
  b.part(new T.ConeGeometry(.1,.075,8),P.deepRed,[x+.5,1.85,z+dz]);
 }
 b.rod([x+.52,2.1,z-.9],[x+.52,2.7,z-.9],.025,P.bamboo,5);
 b.box([x+.52,2.42,z-.9],[.045,.58,.7],P.red);
 b.box([x+.5,2.5,z-.9],[.02,.07,.42],P.gold);b.ell([x+.5,2.6,z-.78],[.045,.045,.015],P.gold,7);
 for(const dz of [-.42,.42]){
  b.part(new T.CylinderGeometry(.16,.16,.05,12),P.wood,[x+1.0,.4,z+dz]);
  b.rod([x+1.0,.02,z+dz],[x+1.0,.37,z+dz],.035,P.darkWood,5);
  b.part(new T.TorusGeometry(.11,.016,5,12),P.steel,[x+1.0,.2,z+dz],[PI/2,0,0]);
 }
 b.part(new T.CylinderGeometry(.14,.11,.26,10),P.wood,[x+1.0,.16,z+.55]);
 b.rod([x+1.0,.3,z+.55],[x+1.0,1.25,z+.55],.025,P.bamboo,5);
 for(let i=0;i<5;i++)b.facet([[x+1.0,.32,z+.55-i*.03],[x+1.14,.3,z+.55-i*.04],[x+1.0,.08,z+.55-i*.03]],P.straw);
 b.part(new T.TorusGeometry(.15,.025,5,14),P.straw,[x+.85,.07,z-1.2],[PI/2,0,0]);
 b.box([x+.45,.5,z+1.2],[.5,.3,.34],P.paleWood);
 b.ell([x+.45,.31,z+1.2],[.2,.12,.2],P.bambooDark,8);
}));
 add("sakura","pagoda",14,"226 · 樱堤五重塔：和服衣装馆、瓦顶木格门、暖帘、和服展示架、木屐、油纸伞与花盆",((b,P)=>{
 const x=-7.72,z=-2.0;
 b.box([x,.08,z],[1.5,.16,3.0],P.stone);
 for(const dz of [-1.3,0,1.3])b.box([x,.17,z+dz],[1.44,.06,.42],P.lightStone);
 for(const dz of [-1.3,0,1.3])for(const dx of [-.56,.56])b.rod([x+dx,.16,z+dz],[x+dx,2.2,z+dz],.055,P.darkWood,6);
 for(const dz of [-1.3,1.3])for(const dx of [-.56,.56])b.box([x+dx,.19,z+dz],[.2,.12,.2],P.stone);
 b.box([x-.52,1.2,z],[.08,2.02,2.66],P.silk);
 for(const dz of [-1.32,1.32])b.box([x-.05,1.2,z+dz],[.9,2.0,.07],P.silk);
 for(const dz of [-1.3,1.3]){
  b.box([x+.45,1.2,z+dz],[.06,2.0,.1],P.darkWood);
  b.box([x+.45,.3,z+dz],[.1,.22,1.1],P.darkWood);
 }
 b.box([x+.45,2.26,z],[.1,.12,2.72],P.darkWood);
 b.box([x+.45,1.35,z-.82],[.06,1.78,1.06],P.paleWood);
 for(let i=0;i<4;i++)b.box([x+.5, .62+i*.46,z-.82],[.025,.03,1.0],P.darkWood);
 for(let i=0;i<2;i++)b.rod([x+.5,.52,z-.55-i*.52],[x+.5,2.14,z-.55-i*.52],.025,P.darkWood,5);
 b.box([x+.45,1.52,z+.86],[.06,1.0,1.0],P.silk);
 for(let i=0;i<3;i++)b.box([x+.49,.6+i*.46,z+.86],[.025,.03,0.92],P.darkWood);
 for(const dz of [-.46,.0,.46])b.box([x+.5,1.12,z+.86+dz],[.025,1.0,.03],P.darkWood);
 b.box([x+.44,2.1,z+.86],[.07,.36,1.04],P.paleWood);
 for(let i=0;i<4;i++)b.box([x+.485,2.02+i*.06,z+.86],[.02,.02,.96],P.darkWood);
 b.box([x-.5,2.55,z],[1.22,.085,3.25],P.darkStone,[0,0,-.5]);
 b.box([x+.25,2.55,z],[1.22,.085,3.25],P.darkStone,[0,0,.5]);
 b.box([x-.12,3.08,z],[.17,.13,3.3],P.darkWood);
 for(const dz of [-1.6,1.6])b.ell([x-.12,3.1,z+dz],[.12,.15,.12],P.gold,8);
 for(const dz of [-1.45,1.45])b.rod([x-.45,2.9,z+dz],[x-.28,3.12,z+dz],.04,P.darkWood,5);
 for(const dz of [-1.55,-.5,.5,1.55])b.box([x+.45,3.0,z+dz],[.1,.09,.05],P.darkWood);
 b.box([x+.5,2.08,z],[.06,.42,.94],P.paleWood);
 b.part(new T.TorusGeometry(.15,.02,5,14),P.blossom,[x+.55,2.12,z],[0,PI/2,0]);
 for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([x+.57,2.12+Math.cos(a)*.1,z+Math.sin(a)*.1],[.045,.04,.04],P.blossom,7);}
 for(let i=0;i<4;i++)b.box([x+.55,2.32,z-.5+i*.33],[.025,.3,.34],P.gold);
 b.box([x-.1,2.3,z+.52],[.06,.62,.08],P.gold);
 for(let i=0;i<4;i++){
  b.box([x-.18,2.28,z-.42+i*.68],[.04,.5,.58],P.silk);
  b.box([x-.2,2.14,z-.42+i*.68],[.03,.1,.4],P.blossom);
  b.ell([x-.22,2.28,z-.42+i*.68],[.02,.08,.08],P.blossomDeep,7);
  b.facet([[x-.18,2.56,z-.7+i*.68],[x-.18,2.56,z-.14+i*.68],[x-.18,2.46,z-.42+i*.68]],P.blossomDeep);
 }
 const kx=-6.62;
 for(const dz of [-.65,.55])b.rod([kx,0,z+dz],[kx,1.88,z+dz],.045,P.bamboo,6);
 b.rod([kx,1.86,z-.85],[kx,1.86,z+.78],.04,P.bamboo,6);
 for(let i=0;i<2;i++){
  const kz=z-.42+i*.68;
  b.rod([kx,1.82,kz-.2],[kx,1.62,kz-.2],.012,P.straw,4);b.rod([kx,1.82,kz+.2],[kx,1.62,kz+.2],.012,P.straw,4);
  b.box([kx,1.34,kz],[.05,1.18,.5],i?P.deepIce:P.blossomDeep);
  for(const s of [-1,1])b.box([kx,1.56,kz+s*.36],[.05,.36,.3],i?P.deepIce:P.blossomDeep,[s*.25,0,0]);
  b.box([kx,1.12,kz],[.06,.16,.52],P.gold);
  for(let j=0;j<3;j++)b.box([kx+.035,1.14+j*.03,kz],[.02,.02,.5],P.silk);
  for(let j=0;j<3;j++)b.ell([kx+.04,1.5-j*.2,kz+(j%2?.14:-.12)],[.02,.055,.055],P.blossomLight,6);
  b.box([kx,1.84,kz],[.06,.05,.62],P.wood);
  b.rod([kx,1.87,kz-.31],[kx,1.65,kz],.012,P.bamboo,4);b.rod([kx,1.87,kz+.31],[kx,1.65,kz],.012,P.bamboo,4);
  b.rod([kx,1.72,kz],[kx,1.82,kz],.014,P.bamboo,4);
 }
 const ux=kx+.62,uz=z+.68;
 b.part(new T.CylinderGeometry(.13,.15,.3,10),P.wood,[ux,.16,uz]);
 b.rod([ux-.03,.25,uz],[ux-.15,1.15,uz-.05],.02,P.bamboo,5);
 b.part(new T.ConeGeometry(.5,.19,14),P.blossomDeep,[ux-.08,1.08,uz-.04],[0,0,.16]);
 b.part(new T.ConeGeometry(.47,.15,14),P.silk,[ux-.07,1.17,uz-.03],[0,0,.16]);
 b.rod([ux-.06,1.25,uz-.03],[ux+.02,1.38,uz-.02],.022,P.darkWood,5);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([ux-.07,1.18,uz-.03],[ux-.07+Math.cos(a)*.42,1.05+Math.sin(a)*.18,uz-.03+Math.sin(a)*.42],.01,P.darkWood,4);}
 b.box([kx-.15,.03,z+.95],[.55,.03,.24],P.lightStone);
 for(let i=0;i<2;i++){
  const gx=kx-.27+i*.22;
  b.box([gx,.10,z+.95],[.15,.07,.3],P.wood);
  for(const dz of [-.09,.09])b.box([gx,.04,z+.95+dz],[.15,.06,.05],P.darkWood);
  b.rod([gx,.13,z+.82],[gx,.2,z+.95],.014,P.deepRed,4);b.rod([gx,.2,z+.95],[gx,.13,z+1.08],.014,P.deepRed,4);
 }
 for(const dz of [-1.05,1.15])b.ell([kx-.25,.22,z+dz],[.18,.22,.18],P.sandDark,9);
 b.rod([kx-.25,.32,z-1.05],[kx-.18,.72,z-1.05],.015,P.green,5);
 b.ell([kx-.18,.76,z-1.05],[.11,.08,.11],P.blossomLight,8);
 b.ell([kx-.18,.88,z-1.05],[.08,.07,.08],P.blossom,7);
 for(let i=0;i<3;i++)b.ell([kx-.2+i*.07,.86,z-1.05+(i%2?.06:-.06)],[.055,.05,.055],P.blossomLight,6);
 b.part(new T.CylinderGeometry(.14,.17,.26,10),P.sandDark,[kx-.22,.15,z+1.15]);
 for(let i=0;i<3;i++)b.ell([kx-.22+(i-1)*.07,.32,z+1.15],[.06,.07,.06],P.blossom,7);
 for(let i=0;i<3;i++)b.part(new T.CylinderGeometry(.04,.036,.09,8),P.gold,[x+.1,2.0,z-1.1+i*.3]);
 b.rod([x+.1,1.9,z-1.1],[x+.1,1.72,z-1.1],.01,P.straw,4);
}));
 add("sakura","pagoda",14,"227 · 樱堤五重塔：能乐木舞台、四柱瓦顶、镜板松绘、幕布、太鼓、面具、观众凳与提灯",((b,P)=>{
 const x=-7.75,z=2.6;
 for(const dx of [-1.05,1.05])for(const dz of [-1.35,1.35]){
  b.box([x+dx,.2,z+dz],[.42,.4,.42],P.stone);
  b.rod([x+dx,.4,z+dz],[x+dx,.62,z+dz],.09,P.wood,7);
 }
 b.box([x,.62,z],[2.6,.18,3.2],P.wood);
 for(let i=0;i<4;i++)b.box([x,.72,z-.95+i*.64],[2.56,.04,.03],P.paleWood);
 b.box([x,.75,z+.94],[2.56,.04,.16],P.darkWood);
 for(let i=0;i<2;i++){
  b.box([x,.42,z+1.95+i*.3],[1.1,.13,.34],P.wood);
  b.box([x,.28,z+2.26+i*.3],[1.24,.1,.12],P.stone);
 }
 b.box([x-1.18,1.5,z],[.07,1.9,2.9],P.deepRed);
 for(let i=0;i<4;i++)b.box([x-1.14,1.05+i*.42,z],[.03,.035,2.7],P.gold);
 b.box([x-1.125,1.5,z],[.03,1.5,1.95],P.silk);
 for(let i=0;i<3;i++)b.box([x-1.1,1.06+i*.46,z],[.02,.09,.08],P.darkWood);
 b.pipe([[x-1.1,.86,z+.25],[x-1.1,1.45,z+.34],[x-1.1,1.95,z+.42],[x-1.1,2.2,z+.6]],.045,P.darkWood,7,5);
 for(const [dz,dy] of [[.18,1.25],[.42,1.55],[.64,1.85]]){
  for(let i=0;i<3;i++)b.ell([x-1.09,dy+i*.07,z+dz+(i-1)*.14],[.06,.05,.22],P.green,8);
 }
 for(const s of [-1,1]){
  b.box([x,1.55,z+s*1.24],[.9,1.8,.07],P.silk);
  for(let i=0;i<3;i++)b.box([x, .8+i*.56,z+s*1.26],[.8,.035,.025],P.darkWood);
 }
 for(const dx of [-.92,.92])for(const dz of [-1.4,1.4]){
  b.rod([x+dx,.72,z+dz],[x+dx,2.72,z+dz],.075,P.darkWood,7);
  b.box([x+dx,.76,z+dz],[.26,.12,.26],P.gold);
 }
 b.box([x-.5,2.95,z],[1.42,.085,3.24],P.darkStone,[0,0,-.57]);
 b.box([x+.5,2.95,z],[1.42,.085,3.24],P.darkStone,[0,0,.57]);
 b.box([x,3.4,z],[.18,.15,3.34],P.darkWood);
 for(const dz of [-1.67,1.67])b.ell([x,3.43,z+dz],[.15,.17,.15],P.gold,8);
 for(const dz of [-1.44,1.44]){
  b.rod([x-.92,3.2,z+dz],[x-1.12,3.42,z+dz],.045,P.darkWood,6);
  b.rod([x+.92,3.2,z+dz],[x+1.12,3.42,z+dz],.045,P.darkWood,6);
  b.ell([x-1.12,3.45,z+dz],[.06,.05,.06],P.gold,7);b.ell([x+1.12,3.45,z+dz],[.06,.05,.06],P.gold,7);
 }
 for(const dx of [-.62,0,.62])b.box([x+dx,2.82,z],[.055,.08,3.1],P.gold);
 for(let i=0;i<4;i++)b.box([x,2.98,z-1.2+i*.8],[1.9,.03,.2],P.darkWood);
 for(const dz of [-1.36,-.45,.45,1.36]){
  b.rod([x+.65,2.9,z+dz],[x+.65,2.6,z+dz],.012,P.iron,4);
  b.ell([x+.65,2.51,z+dz],[.1,.14,.1],dz===-.45?P.lampPink:P.lamp,9);
  b.part(new T.ConeGeometry(.13,.1,9),P.deepRed,[x+.65,2.65,z+dz]);
  b.ell([x+.65,2.35,z+dz],[.025,.05,.025],P.gold,6);
 }
 for(let i=0;i<5;i++){
  b.box([x+.55,2.55,z-.82+i*.41],[.03,.46,.38],P.blossomDeep);
  b.box([x+.565,2.44,z-.82+i*.41],[.02,.05,.3],P.silk);
 }
 const dx0=-7.72,dz0=z-.72;
 b.part(new T.CylinderGeometry(.2,.2,.42,14),P.wood,[dx0,1.1,dz0]);
 for(const s of [-1,1])b.part(new T.CylinderGeometry(.215,.215,.045,14),P.silk,[dx0+s*.213,1.1,dz0],[0,0,PI/2]);
 for(const s of [-1,1])for(let i=0;i<6;i++)b.ell([dx0+ (s*.235),1.1+Math.cos(i*TAU/6)*.15,dz0+Math.sin(i*TAU/6)*.15],[.015,.02,.02],P.gold,5);
 for(const s of [-1,1]){
  b.rod([dx0+s*.34,.06,dz0-.25],[dx0+s*.28,1.06,dz0],.04,P.darkWood,6);
  b.rod([dx0+s*.34,.06,dz0+.25],[dx0+s*.28,1.06,dz0],.04,P.darkWood,6);
 }
 b.rod([dx0,1.34,dz0],[dx0+.25,1.46,dz0+.12],.025,P.wood,5);b.ell([dx0+.27,1.48,dz0+.13],[.07,.07,.07],P.wood,8);
 b.box([x+.45,.83,z+.3],[.45,.05,.75],P.paleWood);
 for(const dz of [-.3,.3])for(const dx of [-.15,.15])b.rod([x+.45+dx,.73,z+.3+dz],[x+.45+dx,.82,z+.3+dz],.025,P.darkWood,5);
 for(let i=0;i<3;i++)b.ell([x+.45,.86,z+.05+i*.22],[.1,.025,.1],P.silk,8);
 b.part(new T.CylinderGeometry(.045,.04,.11,8),P.silk,[x+.32,.88,z+.2]);
 for(let i=0;i<2;i++){
  b.box([x-.7+i*.85,.05,z+2.62],[1.3,.07,.3],P.wood);
  for(const dx of [-.5,.5])for(const dz of [-.09,.09])b.rod([x-.7+i*.85+dx,.02,z+2.62+dz],[x-.7+i*.85+dx,.42,z+2.62+dz],.03,P.darkWood,5);
  b.rod([x-.7+i*.85,.2,z+2.62],[x-.7+i*.85,.5,z+2.62],.025,P.darkWood,5);
 }
 for(let i=0;i<3;i++){
  b.box([x-.7+i*.7,.48,z+2.55],[.55,.05,.46],P.blossomDeep);
  b.box([x-.7+i*.7,.51,z+2.42],[.52,.05,.24],P.silk);
 }
 b.box([x+1.62,1.2,z-.95],[.5,.55,.05],P.silk);
 for(let i=0;i<3;i++){
  b.ell([x+1.62,1.34-i*.16,z-.92],[.13,.17,.03],[P.silk,P.silk,P.blossomLight][i],9);
  b.box([x+1.62,1.37-i*.16,z-.9],[.05,.035,.02],P.darkWood);
  b.facet([[x+1.55,1.47-i*.16,z-.9],[x+1.69,1.47-i*.16,z-.9],[x+1.62,1.58-i*.16,z-.9]],P.gold);
 }
 b.rod([x+1.62,0,z-.95],[x+1.62,1.45,z-.95],.04,P.wood,5);
 b.box([x+1.62,.14,z-.95],[.7,.08,.4],P.stone);
}));
 add("sakura","pagoda",14,"228 · 樱堤五重塔：锦鲤投喂木台、池水涟漪、锦鲤群、鱼食柜、木勺、护栏、纸伞与石径",((b,P)=>{
 const x=7.6,z=4.6;
 b.box([x,.035,z],[2.5,.07,2.1],P.water);
 for(const dz of [-1.0,1.0])b.box([x,.09,z+dz],[2.56,.1,.18],P.lightStone);
 for(const dx of [-1.22,1.22])b.box([x+dx,.09,z],[.18,.1,2.06],P.lightStone);
 for(const dx of [-1.2,1.2])for(const dz of [-1.0,1.0])b.ell([x+dx,.16,z+dz],[.2,.13,.18],P.stone,8);
 for(const dx of [-.86,.86])for(const dz of [-.62,.62])b.rod([x+dx,0,z+dz],[x+dx,.36,z+dz],.055,P.darkWood,6);
 b.box([x,.36,z],[1.9,.1,1.44],P.paleWood);
 for(let i=0;i<9;i++)b.box([x-.86+i*.215,.42,z],[.2,.035,1.42],i%2?P.wood:P.paleWood);
 for(const dz of [-.62,.62]){
  for(const dx of [-.86,0,.86]){
   if(dz===-.62&&dx===0)continue;
   b.rod([x+dx,.44,z+dz],[x+dx,1.12,z+dz],.04,P.darkWood,5);
   b.ell([x+dx,1.15,z+dz],[.06,.055,.06],P.gold,6);
  }
  b.rod([x-.86,1.1,z+dz],[x+.86,1.1,z+dz],.035,P.wood,5);
  b.rod([x-.86,.76,z+dz],[x+.86,.76,z+dz],.026,P.wood,5);
 }
 for(const dx of [-.86,.86]){b.rod([x+dx,1.1,z-.62],[x+dx,1.1,z+.62],.035,P.wood,5);b.rod([x+dx,.76,z-.62],[x+dx,.76,z+.62],.026,P.wood,5);}
 const koi=[[x+1.58,z+.55,.5,P.orange],[x+1.72,z-.35,-.3,P.silk],[x-1.55,z+.5,.2,P.deepRed],[x-1.62,z-.45,-.7,P.gold],[x+1.62,z+.05,1.0,P.silk]];
 for(const [kx,kz,a,col] of koi){
  b.part(new T.SphereGeometry(1,10,6),col,[kx,.085,kz],[0,a,0],[.055,.03,.18]);
  b.ell([kx-.22*Math.sin(a),.085,kz-.22*Math.cos(a)],[.03,.03,.045],col,7);
  b.facet([[kx+.14*Math.sin(a),.085,kz+.14*Math.cos(a)],[kx+.3*Math.sin(a)-.08*Math.cos(a),.08,kz+.3*Math.cos(a)+.08*Math.sin(a)],[kx+.3*Math.sin(a)+.08*Math.cos(a),.08,kz+.3*Math.cos(a)-.08*Math.sin(a)]],P.silk);
  b.ell([kx+.04*Math.cos(a),.108,kz-.04*Math.sin(a)],[.025,.014,.045],P.deepRed,6);
 }
 for(const [rx,rz] of [[x+1.55,z+.6],[x-1.5,z-.4],[x+1.65,z-.3]])b.part(new T.TorusGeometry(.22,.018,4,16),P.silk,[rx,.078,rz],[PI/2,0,0]);
 for(const [lx,lz] of [[x+1.4,z+.85],[x+1.85,z-.65],[x-1.6,z+.1]]){
  b.part(new T.CylinderGeometry(.16,.12,.04,9),P.green,[lx,.085,lz]);
  b.ell([lx,.12,lz],[.09,.055,.09],P.blossomLight,8);
  b.ell([lx+.05,.14,lz+.03],[.05,.04,.05],P.blossom,7);
 }
 b.box([x+.62,.44,z-.5],[.32,.44,.26],P.wood);
 b.box([x+.62,.68,z-.5],[.36,.06,.3],P.darkWood);
 b.box([x+.62,.84,z-.5],[.3,.12,.22],P.steel);
 b.ell([x+.62,.92,z-.5],[.13,.04,.1],P.gold,8);
 b.rod([x+.46,.9,z-.5],[x+.36,1.2,z-.5],.018,P.wood,5);
 b.part(new T.CylinderGeometry(.06,.05,.12,8),P.steel,[x+.36,1.26,z-.5]);
 b.part(new T.CylinderGeometry(.11,.09,.2,9),P.wood,[x+.34,.52,z-.2]);
 b.rod([x+.34,.62,z-.2],[x+.34,.9,z-.2],.018,P.paleWood,5);
 b.part(new T.TorusGeometry(.08,.018,5,12),P.straw,[x+.34,.92,z-.2],[PI/2,0,0]);
 b.rod([x-.62,.44,z-.45],[x-.62,.92,z-.45],.035,P.steel,5);
 b.part(new T.CylinderGeometry(.055,.08,1.0,12),P.blossomDeep,[x-.62,1.48,z-.45],[0,0,-.1]);
 for(let i=0;i<8;i++){const a=i*TAU/8;b.rod([x-.67,1.3,z-.45],[x-.67+Math.cos(a)*.5,1.08,z-.45+Math.sin(a)*.5],.01,P.bamboo,4);}
 b.ell([x-.72,1.98,z-.45],[.035,.06,.035],P.gold,6);
 for(let i=0;i<5;i++)b.ell([x-.5+ (i-1)*.22,.08,z+1.35],[.32,.04,.2],P.lightStone,9);
 b.rod([x-.95,0,z+1.48],[x-.95,1.54,z+1.48],.04,P.bamboo,5);
 b.box([x-.95,1.38,z+1.5],[.64,.46,.05],P.silk);
 b.ell([x-1.04,1.36,z+1.53],[.15,.09,.02],P.orange,9);
 b.facet([[x-.91,1.36,z+1.53],[x-.78,1.44,z+1.53],[x-.78,1.28,z+1.53]],P.orange);
 b.box([x-.95,1.14,z+1.505],[.34,.035,.015],P.darkWood);
 b.part(new T.CylinderGeometry(.1,.085,.2,9),P.bambooDark,[x+.9,.53,z+.45]);
 for(let i=0;i<2;i++)b.rod([x+.86+i*.07,.6,z+.45],[x+.88+i*.07,1.35,z+.45+(i?.15:0)],.02,P.bamboo,5);
 for(let i=0;i<6;i++)b.ell([x+.9+(i%3-1)*.11,1.28+i*.08,z+.47+(i%2)*.06],[.1,.025,.05],P.green,6);
 b.part(new T.TorusGeometry(.15,.03,5,14),P.straw,[x+.5,.45,z+.5],[PI/2,0,0]);
 for(const dx of [-.9,.9])b.ell([x+dx,.47,z+.62],[.1,.12,.1],P.lampPink,8);
 b.box([x-.2,.44,z+.55],[.52,.05,.28],P.wood);
 b.ell([x-.2,.5,z+.55],[.18,.045,.12],P.blossomDeep,9);
}));
 add("sakura","pagoda",14,"229 · 樱堤五重塔：路口花店、条纹布篷、三层花架、花桶、花环拱、包装纸筒、花车与价牌",((b,P)=>{
 const x=-7.75,z=6.3;
 for(const dx of [-.62,.62])for(const dz of [-1.1,1.1]){
  b.rod([x+dx,0,z+dz],[x+dx,2.15,z+dz],.05,P.bamboo,6);
  b.box([x+dx,.06,z+dz],[.18,.1,.18],P.stone);
 }
 b.box([x,.84,z],[.78,.1,2.2],P.paleWood);
 b.box([x+.4,.52,z],[.06,.66,2.16],P.blossomDeep);
 for(let i=0;i<4;i++)b.box([x+.43,.34+i*.15,z],[.02,.035,2.14],P.silk);
 b.box([x+.12,2.24,z],[1.75,.06,2.6],P.silk,[0,0,.22]);
 for(const dz of [-.88,-.3,.3,.88])b.box([x+.12,2.245,z+dz],[1.7,.015,.22],P.blossomDeep,[0,0,.22]);
 for(let i=0;i<6;i++)b.facet([[x-.32+i*.19,2.09,z+1.28],[x-.15+i*.19,2.09,z+1.28],[x-.235+i*.19,1.9,z+1.33]],P.silk);
 for(const rz of [-.95,-.35,.25,.85]){
  b.box([x-.58,1.08,z+rz],[.35,.045,.56],P.wood);
  b.box([x-.58,1.54,z+rz],[.35,.045,.56],P.wood);
  b.box([x-.58,1.94,z+rz],[.35,.045,.56],P.wood);
 }
 for(let t=0;t<3;t++)for(let i=0;i<4;i++){
  const px=x-.58,ppy=[1.11,1.57,1.97][t],pz=z-.78+i*.38;
  b.part(new T.CylinderGeometry(.085,.065,.16,9),i%2?P.sandDark:P.orange,[px,ppy,pz]);
  b.rod([px,ppy+.06,pz],[px+.04,ppy+.28,pz+.02],.012,P.green,4);
  b.ell([px+.04,ppy+.3,pz+.02],[.09,.06,.09],P.green,7);
  for(let j=0;j<3;j++)b.ell([px+.06+(j-1)*.07,ppy+.36+(j%2)*.05,pz+.02+(j%2)*.07],[.05,.045,.05],[P.blossom,P.silk,P.blossomLight][(t+i+j)%3],6);
 }
 for(let i=0;i<5;i++){
  const bz=z-.85+i*.42;
  b.part(new T.CylinderGeometry(.15,.12,.36,10),i%2?P.steel:P.wood,[x+.72,.2,bz]);
  for(let j=0;j<4;j++){
   b.rod([x+.72+(j%2?.05:-.05),.34,bz+(j-2)*.04],[x+.72+(j-2)*.07,1.15+(j%2)*.12,bz+(j-1)*.07],.01,P.green,4);
   b.ell([x+.72+(j-2)*.07,1.2+(j%2)*.12,bz+(j-1)*.07],[.09,.08,.09],[P.blossom,P.silk,P.lampPink,P.blossomLight][j],7);
   b.ell([x+.72+(j-2)*.07+.04,1.16+(j%2)*.12,bz+(j-1)*.07+.04],[.045,.04,.045],P.blossomDeep,6);
  }
  b.part(new T.ConeGeometry(.19,.35,10,1,true),P.silk,[x+.72,.72,bz]);
  b.part(new T.TorusGeometry(.09,.014,4,12),P.gold,[x+.72,.9,bz],[PI/2,0,0]);
 }
 const ax=x-.15,az=z+1.3;
 b.rod([ax-.55,0,az],[ax-.55,1.3,az],.035,P.wood,5);b.rod([ax+.55,0,az],[ax+.55,1.3,az],.035,P.wood,5);
 b.part(new T.TorusGeometry(.72,.055,7,22,PI),P.moss,[ax,1.3,az],[0,0,0]);
 for(let i=0;i<7;i++){
  const a=PI*(.1+i*.13);
  b.ell([ax+Math.cos(a)*.72,1.3+Math.sin(a)*.72,az],[.085,.08,.08],i%3===0?P.lampPink:(i%2?P.blossom:P.silk),7);
 }
 for(let i=0;i<6;i++){
  const a=PI*(.12+i*.15);
  b.ell([ax+Math.cos(a)*.72,1.3+Math.sin(a)*.72,az+.05],[.04,.04,.04],P.blossomDeep,6);
 }
 b.box([x-.4,.98,z+1.4],[.7,.36,.05],P.silk);
 b.ell([x-.4,1.02,z+1.43],[.15,.15,.02],P.blossom,8);
 for(let i=0;i<5;i++)b.ell([x-.4+Math.cos(i*TAU/5)*.13,1.02+Math.sin(i*TAU/5)*.13,z+1.43],[.07,.07,.02],P.blossomLight,6);
 b.rod([x-.7,0,z+1.4],[x-.7,1.02,z+1.4],.03,P.wood,5);
 b.box([x-.6,.28,z+1.15],[.5,.32,.42],P.wood);
 for(const dx of [-.2,.2])b.part(new T.TorusGeometry(.13,.028,5,12),P.darkWood,[x-.6+dx,.17,z+1.15],[0,PI/2,0]);
 for(let i=0;i<4;i++)b.part(new T.CylinderGeometry(.075,.075,.45,8),P.silk,[x-.9+i*.19,.5,z+1.15],[0,0,.1]);
 for(let i=0;i<3;i++){
  b.part(new T.TorusGeometry(.11,.02,5,12),P.red,[x+.25,.9+i*.0,z-1.05+i*.22],[0,0,0]);
  b.part(new T.TorusGeometry(.09,.02,5,12),P.gold,[x+.25,.9,z-1.05+i*.22],[0,.4,0]);
 }
 b.part(new T.CylinderGeometry(.12,.15,.28,10),P.wood,[x+.25,.18,z+1.05]);
 b.rod([x+.25,.3,z+1.05],[x+.25,.65,z+1.05],.03,P.steel,5);
 b.part(new T.ConeGeometry(.13,.06,10),P.steel,[x+.25,.72,z+1.05],[0,0,.5]);
 b.rod([x-.95,0,z-.55],[x-.95,1.45,z-.55],.04,P.wood,5);
 b.ell([x-.95,1.52,z-.55],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.1,.08,8),P.deepRed,[x-.95,1.63,z-.55]);
 b.box([x+.68,.47,z+1.3],[.46,.08,.34],P.wood);
 for(const dz of [-.12,.12])b.rod([x+.5,.03,z+1.3+dz],[x+.5,.44,z+1.3+dz],.025,P.darkWood,5);b.rod([x+.86,.03,z+1.3+.12],[x+.86,.44,z+1.3+.12],.025,P.darkWood,5);
 b.ell([x+.68,.52,z+1.3],[.2,.06,.15],P.blossomLight,8);
}));
 add("sakura","pagoda",14,"230 · 樱堤五重塔：樱堤邮便所、红邮筒、邮务窗口、明信片板、邮票桌、邮差脚踏车与包裹箱",((b,P)=>{
 const x=2.6,z=7.8;
 b.box([x,.06,z],[2.5,.12,1.6],P.stone);
 for(const dx of [-.86,.86])for(const dz of [-.56,.56])b.rod([x+.15+dx,.1,z-.1+dz],[x+.15+dx,2.14,z-.1+dz],.05,P.wood,6);
 b.box([x+.15,1.15,z-.62],[1.72,1.86,.06],P.silk);
 for(const dx of [-.86,.86])b.box([x+.15+dx,1.15,z-.1],[.06,1.86,1.08],P.paleWood);
 b.box([x+.15,.72,z+.44],[1.72,.6,.06],P.red);
 for(let i=0;i<4;i++)b.box([x+.15-.64+i*.42,.72,z+.48],[.05,.5,.025],P.deepRed);
 b.box([x+.15,1.09,z+.55],[1.86,.08,.38],P.paleWood);
 for(const dx of [-.82,.82])b.box([x+.15+dx,1.72,z+.44],[.06,1.2,.06],P.darkWood);
 b.box([x+.15,2.02,z+.46],[1.72,.09,.1],P.darkWood);
 b.box([x-.3,2.42,z-.2],[1.0,.56,1.3],P.darkStone,[0,0,.42]);
 b.box([x+.6,2.42,z-.2],[1.0,.56,1.3],P.darkStone,[0,0,-.42]);
 b.box([x+.15,2.7,z-.2],[.15,.12,1.5],P.darkWood);
 for(const dz of [-.82,.42])b.ell([x+.15,2.72,z+dz],[.1,.1,.1],P.gold,7);
 b.facet([[x-.64,2.14,z+.56],[x+.94,2.14,z+.56],[x+.15,2.78,z+.56]],P.silk);
 b.box([x+.15,2.32,z+.6],[.94,.42,.05],P.silk);
 b.box([x+.15,2.32,z+.63],[.36,.24,.02],P.lampCyan);
 b.facet([[x-.03,2.44,z+.64],[x+.33,2.44,z+.64],[x+.15,2.32,z+.64]],P.deepRed);
 b.rod([x+.45,1.11,z+.5],[x+.45,2.1,z+.5],.035,P.iron,5);
 b.ell([x+.45,2.15,z+.5],[.085,.11,.085],P.lamp,8);
 b.part(new T.ConeGeometry(.1,.08,8),P.deepRed,[x+.45,2.27,z+.5]);
 for(let i=0;i<4;i++)b.box([x+.15-.5+i*.33,1.22,z+.64],[.26,.34,.03],i%2?P.blossomLight:P.silk);
 b.box([x+.15,1.33,z+.72],[.36,.06,.12],P.gold);
 b.box([x+.15,1.58,z+.69],[.3,.26,.05],P.wood);
 b.box([x+.15,1.58,z+.72],[.22,.18,.02],P.silk);
 b.ell([x+.15,1.59,z+.735],[.045,.035,.02],P.deepRed,7);
 b.part(new T.CylinderGeometry(.06,.06,.08,10),P.darkWood,[x+.44,1.16,z+.66]);
 b.rod([x+.44,1.2,z+.66],[x+.44,1.34,z+.66],.022,P.wood,5);
 b.box([x+.44,1.36,z+.66],[.12,.05,.1],P.wood);
 const px=x-1.25,pz=z+.2;
 b.part(new T.CylinderGeometry(.26,.3,.1,12),P.stone,[px,.12,pz]);
 b.rod([px,0,pz],[px,.3,pz],.12,P.red,10);
 b.part(new T.CylinderGeometry(.27,.27,.92,16),P.red,[px,.82,pz]);
 b.ell([px,1.3,pz],[.28,.14,.28],P.red,12);
 b.box([px,1.18,pz+.26],[.28,.055,.04],P.black);
 b.box([px,1.0,pz+.27],[.24,.15,.025],P.silk);
 b.ell([px,1.0,pz+.285],[.06,.055,.02],P.gold,7);
 b.box([px+.31,.74,pz],[.02,.26,.1],P.lampCyan);
 b.box([px,.55,pz+.26],[.3,.16,.03],P.deepRed);
 b.rod([px,1.4,pz],[px,1.66,pz],.02,P.iron,5);
 b.ell([px,1.7,pz],[.05,.06,.05],P.gold,7);
 b.box([x+.95,.55,z+1.12],[.85,.1,.3],P.wood);
 for(const dx of [-.33,.33])for(const dz of [-.1,.1])b.rod([x+.95+dx,.03,z+1.12+dz],[x+.95+dx,.5,z+1.12+dz],.035,P.darkWood,5);
 b.box([x+.95,.64,z+1.12],[.7,.05,.26],P.blossomLight);
 b.box([x+.8,.7,z+1.12],[.2,.09,.16],P.red);b.ell([x+.8,.76,z+1.12],[.07,.025,.06],P.gold,7);
 b.part(new T.CylinderGeometry(.08,.08,.1,10),P.darkWood,[x+1.05,.69,z+1.12]);
 b.rod([x+1.05,.74,z+1.12],[x+1.05,.92,z+1.12],.02,P.wood,5);
 b.box([x+1.05,.94,z+1.12],[.11,.05,.1],P.gold);
 b.box([x+.4,.42,z+1.15],[.4,.07,.26],P.wood);
 for(const dx of [-.14,.14])b.rod([x+.4+dx,.03,z+1.15],[x+.4+dx,.39,z+1.15],.025,P.darkWood,5);
 b.box([x+.4,.5,z+1.15],[.34,.12,.2],P.silk);
 b.box([x+.4,.56,z+1.15],[.1,.04,.14],P.deepRed);
 const bikeX=x+.2,bikeZ=z+1.02;
 for(const bx of [bikeX-.42,bikeX+.42])b.part(new T.TorusGeometry(.28,.032,5,18),P.darkWood,[bx,.31,bikeZ],[0,0,0]);
 for(const bx of [bikeX-.42,bikeX+.42])for(let i=0;i<4;i++){const a=i*PI/4;b.rod([bx,.31,bikeZ],[bx+Math.cos(a)*.26,.31+Math.sin(a)*.26,bikeZ],.012,P.steel,4);}
 b.rod([bikeX-.42,.31,bikeZ],[bikeX-.1,.78,bikeZ],.028,P.red,6);
 b.rod([bikeX-.1,.78,bikeZ],[bikeX+.3,.78,bikeZ],.028,P.red,6);
 b.rod([bikeX+.3,.78,bikeZ],[bikeX+.02,.3,bikeZ],.028,P.red,6);
 b.rod([bikeX+.02,.3,bikeZ],[bikeX-.42,.31,bikeZ],.026,P.red,6);
 b.rod([bikeX+.3,.78,bikeZ],[bikeX+.42,.31,bikeZ],.026,P.steel,6);
 b.rod([bikeX+.3,.78,bikeZ],[bikeX+.34,1.07,bikeZ],.028,P.steel,6);
 b.rod([bikeX+.12,1.08,bikeZ],[bikeX+.56,1.08,bikeZ],.026,P.steel,6);
 b.rod([bikeX+.34,1.07,bikeZ],[bikeX+.56,1.1,bikeZ],.024,P.wood,5);
 b.ell([bikeX+.56,1.1,bikeZ],[.06,.035,.035],P.darkWood,7);
 b.box([bikeX-.16,.88,bikeZ],[.24,.05,.14],P.darkWood);
 b.rod([bikeX-.16,.85,bikeZ],[bikeX-.12,.78,bikeZ],.022,P.steel,5);
 b.box([bikeX+.5,.72,bikeZ],[.26,.26,.22],P.paleWood);
 for(let i=0;i<2;i++)b.box([bikeX+.5,.64+i*.13,bikeZ+.115],[.22,.015,.015],P.wood);
 for(let i=0;i<3;i++)b.box([bikeX+.46+i*.04,.78+(i%2)*.04,bikeZ],[.2,.018,.14],i%2?P.silk:P.blossomLight);
 b.rod([bikeX+.04,.34,bikeZ],[bikeX+.04,.1,bikeZ],.02,P.steel,5);
 b.ell([bikeX-.45,.62,bikeZ+.24],[.06,.09,.05],P.blossom,7);b.rod([bikeX-.45,.7,bikeZ+.24],[bikeX-.35,.86,bikeZ+.24],.012,P.green,4);
 b.part(new T.CylinderGeometry(.15,.13,.2,10),P.wood,[x+.95,.14,z+.62]);
 b.box([x+.95,.1,z+.62],[.42,.2,.42],P.paleWood);
 b.box([x+.95,.26,z+.62],[.44,.04,.44],P.gold);
 for(const dz of [-.2,.2])b.rod([x+.75,0,z+.62+dz],[x+1.15,0,z+.62+dz],.02,P.darkWood,4);
 b.rod([x-.98,0,z-.85],[x-.98,1.35,z-.85],.04,P.wood,5);
 b.box([x-.98,1.2,z-.84],[.62,.44,.05],P.silk);
 b.box([x-.98,1.22,z-.8],[.28,.28,.03],P.blossomLight);
 b.ell([x-.98,1.24,z-.78],[.08,.07,.02],P.deepRed,7);
}));
 add("sakura","pagoda",14,"231 · 樱堤五重塔：紫藤风铃长廊、花穗藤架、玻璃铃、短册、长椅、坐垫与石径灯柱",((b,P)=>{
 const x=7.4,z=-3.4;
 for(const dx of [-.72,.72])for(const dz of [-1.65,-.55,.55,1.65]){
  b.rod([x+dx,0,z+dz],[x+dx,2.32,z+dz],.06,P.wood,6);
  b.box([x+dx,.07,z+dz],[.2,.12,.2],P.stone);
 }
 for(const dx of [-.72,.72])b.box([x+dx,2.32,z],[.1,.12,3.65],P.darkWood);
 for(const dz of [-1.65,-.55,.55,1.65]){
  b.box([x,2.42,z+dz],[1.95,.1,.12],P.wood);
  for(const s of [-1,1])b.rod([x+s*.74,2.22,z+dz],[x+s*.42,2.36,z+dz],.038,P.darkWood,5);
 }
 for(let i=0;i<5;i++)b.box([x,2.52,z-1.6+i*.8],[.06,.04,3.4],P.bamboo);
 for(let i=0;i<7;i++){
  const pz=z-1.55+i*.52;
  b.pipe([[x-.72,2.3,pz],[x-.35,2.56,pz+.08],[x+.1,2.6,pz-.04],[x+.72,2.34,pz+.06]],.035,P.bambooDark,6,5);
  for(let j=0;j<4;j++){
   const t=j/3;
   const vx=x-.72+1.44*t,vy=2.42+.15*Math.sin(t*PI);
   b.rod([vx,vy,pz],[vx+.06*(j%2?.05:-.05),vy-.6,pz+.05],.012,P.green,4);
   for(let k=0;k<2;k++)b.ell([vx+.02*k/2,vy-.28-k*.15,pz+.02],[.07,.08,.06],k%2?P.blossom:P.blossomDeep,7);
   b.ell([vx-.06,vy-.16,pz-.05],[.11,.08,.1],P.blossomLight,7);
  }
 }
 for(let i=0;i<7;i++){
  const cz=z-1.45+i*.46,cx=x+((i%3)-1)*.36;
  const sway=Math.sin(i*1.9)*.14;
  b.rod([cx,2.42,cz],[cx,2.1,cz],.007,P.iron,4);
  b.part(new T.CylinderGeometry(.065,.085,.16,10),P.ice,[cx,1.99,cz]);
  b.part(new T.TorusGeometry(.085,.018,5,12),P.gold,[cx,2.07,cz],[PI/2,0,0]);
  b.ell([cx,1.91,cz],[.02,.025,.02],P.gold,6);
  b.box([cx,1.72+sway*.06,cz],[.045,.34,.012],P.silk,[0,0,sway]);
  b.box([cx-.02,1.62+sway*.06,cz+.008],[.045,.05,.015],P.blossomDeep,[0,0,sway]);
  b.rod([cx,1.55+sway*.15,cz],[cx,1.44+sway*.3,cz],.004,P.straw,4);
 }
 b.box([x,1.98,z+.5],[.11,.08,2.6],P.wood,[0,0,0]);
 b.box([x,1.7,z+.5],[.11,.08,2.6],P.wood);
 for(const dz of [-.75,1.75]){
  b.rod([x,0,z+dz],[x,1.7,z+dz],.045,P.darkWood,5);
  b.box([x,.07,z+dz],[.36,.14,.36],P.stone);
 }
 b.rod([x,1.82,z-.78],[x,1.82,z+1.78],.036,P.wood,5);
 for(let i=0;i<7;i++)b.box([x,1.82,z-.7+i*.4],[.04,.42,.055],P.wood);
 for(const dz of [-.55,.55]){
  b.box([x,1.86,z+.5+dz],[.56,.05,1.02],P.wood);
  b.box([x,1.91,z+.5+dz],[.5,.06,.94],P.blossomDeep);
 }
 b.rod([x,1.5,z-.7],[x,1.5,z+1.7],.05,P.wood,6);
 for(const dz of [-.35,.35]){
  for(let i=0;i<4;i++)b.box([x-.55+i*.36,1.25,z+.5+dz],[.3,.025,.24],P.paleWood);
 }
 for(const [pz,py] of [[z-1.75,0.05],[z+2.25,0.05]]){
  b.rod([x-.25,0,pz],[x-.25,1.45,pz],.04,P.iron,5);
  b.box([x-.25,1.48,pz],[.3,.08,.3],P.iron);
  b.ell([x-.25,1.6,pz],[.12,.14,.12],P.lampPink,9);
  b.part(new T.ConeGeometry(.16,.11,8),P.deepRed,[x-.25,1.74,pz]);
 }
 for(let i=0;i<5;i++)b.ell([x-1.05+i*.15,.08,z-.9+i*.4],[.27,.04,.2],P.lightStone,9);
 for(const dz of [-1.0,.4])b.part(new T.CylinderGeometry(.18,.22,.26,10),P.wood,[x+.95,.14,z+dz]);
 for(const dz of [-1.0,.4]){
  b.rod([x+.95,.3,z+dz],[x+.95,.88,z+dz],.018,P.green,5);
  b.ell([x+.95,1.02,z+dz],[.11,.16,.11],P.blossom,8);
  b.ell([x+.92,.9,z+dz+.02],[.06,.1,.06],P.blossomLight,7);
 }
 b.box([x+.9,1.02,z+.5],[.46,.34,.05],P.silk,[0,-.35,0]);
 b.box([x+.9,1.02,z+.47],[.4,.1,.03],P.darkWood,[0,-.35,0]);
 b.ell([x+.9,1.06,z+.5],[.08,.06,.02],P.blossomDeep,8);
}));
 add("sakura","pagoda",14,"232 · 樱堤五重塔：纪念石碑亭、四角攒尖顶、朱红脊饰、铭文碑、供花台、石灯笼、绳索与长凳",((b,P)=>{
 const x=-2.8,z=7.8;
 for(const dx of [-1,1])for(const dz of [-.85,.85]){
  b.box([x+dx,.16,z+dz],[.4,.32,.4],P.stone);
  b.box([x+dx,.34,z+dz],[.3,.08,.3],P.lightStone);
  b.rod([x+dx,.36,z+dz],[x+dx,2.35,z+dz],.07,P.wood,6);
  b.box([x+dx,2.3,z+dz],[.24,.12,.24],P.gold);
 }
 b.box([x,2.4,z],[2.7,.1,2.36],P.darkWood);
 for(const dz of [-.82,.82])b.box([x,2.48,z+dz],[2.7,.08,.12],P.darkWood);
 b.facet([[x-1.35,2.46,z+.98],[x+1.35,2.46,z+.98],[x+.55,3.02,z],[x-.55,3.02,z]],P.darkStone);
 b.facet([[x+1.35,2.46,z-.98],[x-1.35,2.46,z-.98],[x-.55,3.02,z],[x+.55,3.02,z]],P.darkStone);
 b.facet([[x-1.35,2.46,z-.98],[x-1.35,2.46,z+.98],[x-.55,3.02,z]],P.darkStone);
 b.facet([[x+1.35,2.46,z+.98],[x+1.35,2.46,z-.98],[x+.55,3.02,z]],P.darkStone);
 b.box([x,3.04,z],[1.24,.1,.14],P.deepRed);
 for(const dx of [-.64,.64])b.ell([x+dx,3.06,z],[.09,.11,.09],P.gold,7);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*1.3,2.5,z+sz*.95],[x+sx*1.48,2.72,z+sz*1.1],.045,P.darkWood,5);
  b.ell([x+sx*1.5,2.75,z+sz*1.12],[.075,.065,.075],P.gold,7);
  b.rod([x+sx*.7,2.4,z+sz*.4],[x+sx*.7,2.9,z+sz*.2],.03,P.darkWood,5);
 }
 b.box([x,1.2,z-.05],[1.04,.1,.76],P.lightStone);
 b.box([x,1.28,z-.05],[.9,.08,.62],P.stone);
 b.box([x,1.3,z-.08],[.96,1.72,.24],P.lightStone);
 b.ell([x,2.16,z-.08],[.48,.14,.13],P.lightStone,10);
 b.box([x,2.14,z-.08],[.8,.07,.3],P.darkStone);
 b.box([x,1.62,z+.045],[.8,.09,.02],P.gold);
 for(let i=0;i<5;i++)b.box([x-.3+i*.15,1.7,z+.045],[.035,.78,.02],i===2?P.deepRed:P.darkWood);
 for(let i=0;i<3;i++)b.box([x+.12+i*.07,1.6+i*.14,z+.047],[.045,.075,.02],P.gold);
 b.part(new T.TorusGeometry(.15,.022,5,16),P.blossomDeep,[x,1.42,z+.05],[0,0,0]);
 for(let i=0;i<5;i++){const a=i*TAU/5+PI/2;b.ell([x+Math.cos(a)*.13,1.42+Math.sin(a)*.13,z+.06],[.075,.075,.02],P.blossom,7);}
 for(let i=0;i<5;i++)b.ell([x+.2+Math.cos(i*TAU/5)*.07,1.2+Math.sin(i*TAU/5)*.07,z+.05],[.03,.03,.02],P.gold,6);
 for(const dx of [-.85,.85]){
  const lx=x+dx,lz=z+1.02;
  b.box([lx,.1,lz],[.36,.2,.36],P.stone);
  b.rod([lx,.2,lz],[lx,.66,lz],.065,P.lightStone,6);
  b.box([lx,.84,lz],[.36,.3,.36],P.stone);
  for(const sx of [-1,1])for(const sz of [-1,1])b.box([lx+sx*.15,.86,lz+sz*.15],[.05,.26,.05],P.lightStone);
  b.ell([lx,.86,lz],[.12,.16,.12],P.lamp,8);
  b.part(new T.ConeGeometry(.32,.2,4),P.darkStone,[lx,1.1,lz],[0,PI/4,0]);
  b.ell([lx,1.23,lz],[.055,.07,.055],P.gold,6);
 }
 b.box([x,.56,z+1.0],[1.0,.07,.42],P.wood);
 b.box([x,.56,z+.66],[1.0,.07,.3],P.wood);
 for(const dx of [-.42,.42])for(const dz of [-.14,.14])b.rod([x+dx,.04,z+1.0+dz],[x+dx,.53,z+1.0+dz],.03,P.darkWood,5);
 b.part(new T.CylinderGeometry(.1,.08,.28,10),P.sandDark,[x-.25,.73,z+1.0]);
 b.rod([x-.25,.86,z+1.0],[x-.19,1.32,z+1.0],.012,P.green,4);
 b.ell([x-.19,1.38,z+1.0],[.09,.07,.09],P.blossomLight,7);
 b.ell([x-.23,1.27,z+1.03],[.06,.05,.06],P.blossom,6);
 b.part(new T.CylinderGeometry(.09,.075,.16,9),P.bronze,[x+.18,.68,z+1.0]);
 for(let i=0;i<3;i++)b.rod([x+.18+(i-1)*.025,.76,z+1.0],[x+.18+(i-1)*.035,.98,z+1.0],.008,P.wood,4);
 for(let i=0;i<3;i++)b.ell([x+.16+i*.03,.96+i*.08,z+1.0],[.028,.045,.028],P.silk,6);
 for(const dx of [-1.25,1.25]){
  b.rod([x+dx,0,z+1.28],[x+dx,.78,z+1.28],.04,P.wood,5);
  b.ell([x+dx,.82,z+1.28],[.055,.06,.055],P.gold,6);
 }
 b.pipe([[x-1.25,.72,z+1.28],[x-.65,.6,z+1.28],[x,.62,z+1.28],[x+.65,.6,z+1.28],[x+1.25,.72,z+1.28]],.018,P.straw,5,7);
 for(let i=0;i<3;i++)b.ell([x-1.55+i*.2,.13,z-.95+i*.08],[.28,.17,.24],P.moss,8);
 b.rod([x+1.7,0,z-.65],[x+1.7,1.5,z-.65],.04,P.wood,5);
 b.ell([x+1.7,1.57,z-.65],[.09,.12,.09],P.lampPink,8);
 b.part(new T.ConeGeometry(.1,.08,8),P.deepRed,[x+1.7,1.68,z-.65]);
}));
 add("wind","barn",14,"233 · 风车谷仓：农贸市场双摊棚、条纹布篷、蔬果箱、价牌、台秤、黑板单与串灯",((b,P)=>{
 const x=7.6,z=1.2;
 b.box([x,.025,z],[2.0,.05,3.9],P.paleWood);
 for(let i=0;i<9;i++)b.box([x,.055,z-1.8+i*.45],[1.86,.02,.03],P.wood);
 for(let i=0;i<2;i++){
  const cz=z-.95+i*1.9;
  for(const dx of [-.78,.78])for(const dz of [-.7,.7]){
   b.rod([x+dx,0,cz+dz],[x+dx,2.15,cz+dz],.05,P.wood,6);
   b.box([x+dx,.1,cz+dz],[.2,.14,.2],P.stone);
  }
  b.box([x,2.18,cz],[1.85,.055,1.66],i?P.red:P.gold,[0,0,.1]);
  for(let j=0;j<5;j++)b.box([x-.7+j*.35,2.19,cz],[.18,.06,1.62],j%2?P.silk:P.silk,[0,0,.1]);
  for(let j=0;j<5;j++)b.box([x-.7+j*.35,2.225,cz],[.1,.04,1.62],i&&j%2?P.silk:P.red,[0,0,.1]);
  b.box([x,.92,cz+.02],[1.5,.09,1.15],P.paleWood);
  b.box([x,.52,cz+.56],[1.5,.74,.05],P.paleWood);
  for(let j=0;j<5;j++)b.box([x-.6+j*.3,.52,cz+.6],[.04,.66,.03],P.wood);
  b.box([x,.86,cz],[1.42,.035,.22],P.red);b.box([x,.86,cz-.3],[1.42,.035,.22],P.red);
  for(let j=0;j<3;j++){
   const cx=x-.5+j*.5,cz2=cz+.1;
   b.box([cx,.9,cz2],[.4,.2,.56],P.wood);
   b.box([cx,.76,cz2],[.42,.04,.58],P.darkWood);
   b.rod([cx,.06,cz2],[cx,.9,cz2],.03,P.darkWood,5);
  }
  const fruits=[[P.green,P.orange,P.red],[P.gold,P.green,P.straw]];
  for(let j=0;j<3;j++)for(let k=0;k<6;k++){
   const cx=x-.5+j*.5+((k%3)-1)*.11,cz2=cz+.1+((k/3|0)-.5)*.5;
   b.ell([cx,1.03,cz2],[.075,.07,.075],fruits[i][j],7);
  }
  for(let j=0;j<2;j++){
   const bx=x-.55+j*1.05;
   b.box([bx,1.06,cz+.42],[.36,.36,.35],P.straw,[0,.2,0]);
   b.ell([bx,1.28,cz+.42],[.17,.06,.17],j?P.green:P.orange,8);
   if(!j)b.part(new T.TorusGeometry(.1,.02,5,12),P.red,[bx-.05,1.24,cz+.52],[0,.4,0]);
  }
  b.box([x+.5,.79,cz-.32],[.84,.16,.3],P.silk,[0,.15,0]);
  b.box([x+.48,.81,cz-.3],[.74,.02,.2],P.darkStone,[0,.15,0]);
  for(let j=0;j<3;j++)b.box([x+.3+j*.18,.82,cz-.3+j*.03],[.1,.025,.11],P.gold,[0,.15,0]);
  b.rod([x-.58,.98,cz-.38],[x-.58,1.36,cz-.38],.025,P.steel,5);
  b.rod([x-.72,1.34,cz-.38],[x-.44,1.34,cz-.38],.02,P.gold,5);
  for(const s of [-1,1]){
   b.rod([x-.58+s*.18,1.33,cz-.38],[x-.58+s*.18,1.17,cz-.38],.007,P.gold,4);
   b.ell([x-.58+s*.18,1.14,cz-.38],[.09,.03,.09],P.gold,8);
  }
  b.box([x-.62,.98,cz-.38],[.2,.17,.18],P.silk,[0,.2,0]);
  b.ell([x-.62,1.08,cz-.38],[.08,.05,.1],P.orange,7);
  for(let j=0;j<2;j++){
   b.rod([x-.55+j*.9,2.12,cz-.78],[x-.55+j*.9,1.9,cz-.78],.012,P.iron,4);
   b.ell([x-.55+j*.9,1.83,cz-.78],[.08,.11,.08],j?P.lamp:P.lampCyan,8);
   b.part(new T.ConeGeometry(.1,.07,8),P.darkStone,[x-.55+j*.9,1.93,cz-.78]);
  }
  for(let j=0;j<6;j++)b.ell([x-.72+j*.28,2.03,cz+.85],[.045,.06,.045],j%2?P.lamp:P.lampCyan,6);
  b.rod([x-.8,2.06,cz+.84],[x+.8,2.06,cz+.84],.01,P.iron,4);
  b.box([x-.68,.7,cz-.72],[.42,.24,.3],P.wood);
  b.ell([x-.68,.84,cz-.72],[.18,.07,.12],P.green,8);b.ell([x-.56,.86,cz-.72],[.08,.08,.08],P.red,6);
  b.box([x+.62,.26,cz-.77],[.5,.36,.32],P.paleWood);
  b.rod([x+.62,.06,cz-.77],[x+.62,.3,cz-.77],.03,P.darkWood,4);
  b.ell([x+.62,.49,cz-.77],[.12,.09,.07],P.green,7);
 }
 b.rod([x-.95,0,z+.0],[x-.95,2.55,z+.0],.045,P.wood,5);
 b.box([x-.95,2.48,z],[.72,.46,.05],P.darkStone);
 b.box([x-.95,2.5,z],[.62,.34,.03],P.black);
 for(let i=0;i<3;i++)b.box([x-.95,2.58-i*.11,z+.02],[.44,.03,.012],P.silk);
 b.ell([x-.95,2.18,z-.05],[.08,.12,.08],P.lamp,8);
 b.part(new T.CylinderGeometry(.15,.18,.34,10),P.wood,[x-.8,.22,z+1.86]);
 b.part(new T.TorusGeometry(.17,.025,5,12),P.iron,[x-.8,.32,z+1.86],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.17,.19,.36,10),P.wood,[x+.82,.22,z-1.85]);
 b.part(new T.TorusGeometry(.18,.025,5,12),P.iron,[x+.82,.32,z-1.85],[PI/2,0,0]);
 b.box([x+.45,.26,z+1.82],[.54,.38,.4],P.paleWood);
 b.rod([x+.45,.46,z+1.82],[x+.45,.7,z+1.82],.025,P.wood,5);
 b.ell([x+.45,.76,z+1.82],[.16,.07,.16],P.silk,9);
}));
 add("wind","barn",14,"234 · 风车谷仓：绵羊围栏、三只绵羊、羊羔、草料棚、干草捆、水槽、饲料槽与牧铃",((b,P)=>{
 const x=-7.2,z=1.0;
 b.box([x,.04,z],[3.6,.08,2.7],P.straw);
 for(const dx of [-1.7,1.7])for(const dz of [-1.25,-.4,.4,1.25]){
  b.rod([x+dx,0,z+dz],[x+dx,1.05,z+dz],.055,P.wood,6);
  b.ell([x+dx,1.1,z+dz],[.07,.06,.07],P.paleWood,6);
 }
 for(const dz of [-1.25,-.4,.4,1.25]){
  for(const s of [-1,1]){b.rod([x-1.7,.78,z+dz],[x+1.7,.78,z+dz],.035,P.wood,5);b.rod([x-1.7,.4,z+dz],[x+1.7,.4,z+dz],.028,P.wood,5);}
 }
 for(const dx of [-1.7,1.7])for(const dy of [.42,.78])b.rod([x+dx,dy,z-1.25],[x+dx,dy,z+1.25],.03,P.wood,5);
 for(const dz of [-.75,.75]){
  b.rod([x+.8,0,z+dz],[x+.8,1.45,z+dz],.045,P.wood,5);
  b.rod([x+.8,1.36,z+dz],[x+.8,.02,z+dz+.22],.035,P.wood,5);
 }
 b.rod([x+.8,1.38,z-.75],[x+.8,1.38,z+.75],.04,P.darkWood,5);
 b.rod([x+.8,.55,z-.75],[x+.8,.55,z+.75],.028,P.darkWood,5);
 for(let i=0;i<4;i++)b.rod([x+.8,1.25,z-.55+i*.34],[x+.8,.95,z-.55+i*.34],.02,P.wood,5);
 for(const dz of [-1.35,1.35]){
  b.rod([x+.15,0,z+dz],[x+.15,1.7,z+dz],.045,P.darkWood,5);
  b.rod([x+.15,1.65,z+dz],[x+.15,1.38,z+dz*.72],.028,P.darkWood,5);
 }
 b.box([x+.15,1.78,z+1.15],[.42,.1,1.3],P.steel,[0,0,.34]);
 for(let i=0;i<4;i++)b.box([x+.15,1.81,z+.55+i*.4],[.44,.03,.08],P.iron,[0,0,.34]);
 const sheep=(sx,sz,sc,dir)=>{
  b.ell([sx,.5*sc,sz],[.3*sc,.25*sc,.45*sc],P.silk,10);
  for(let i=0;i<3;i++)b.ell([sx+(i-1)*.16*sc,.62*sc,sz+(i%2-.5)*.2*sc],[.17*sc,.15*sc,.17*sc],P.silk,8);
  b.ell([sx+dir*.36*sc,.56*sc,sz],[.13*sc,.12*sc,.13*sc],P.darkWood,8);
  b.ell([sx+dir*.45*sc,.51*sc,sz],[.075*sc,.065*sc,.08*sc],P.darkWood,7);
  for(const dz of [-.1,.1]){
   b.ell([sx+dir*.32*sc,.65*sc,sz+dz],[.05*sc,.035*sc,.035*sc],P.darkWood,6);
   b.ell([sx+dir*.38*sc,.58*sc,sz+dz*.9],[.025*sc,.05*sc,.03*sc],P.darkWood,5);
  }
  for(const dx of [-.18,.18])for(const dz of [-.16,.16])b.rod([sx+dx*sc,.32*sc,sz+dz*sc],[sx+dx*sc,.04,sz+dz*sc],.035*sc,P.darkWood,5);
  b.ell([sx-dir*.42*sc,.52*sc,sz],[.06*sc,.06*sc,.06*sc],P.silk,6);
  b.rod([sx,.4*sc,sz],[sx,.33*sc,sz],.01,P.iron,4);
  b.ell([sx,.3*sc,sz-.19*sc],[.035*sc,.045*sc,.035*sc],P.gold,6);
 };
 sheep(x-.9,z+.55,1,1);sheep(x+.3,z-.5,1,-1);sheep(x+.85,z+.7,.62,1);
 b.box([x-.6,.3,z-.95],[1.1,.32,.4],P.wood);
 b.box([x-.6,.47,z-.95],[.98,.03,.28],P.water);
 b.box([x-.8,.34,z+.85],[.7,.1,.34],P.darkWood);
 b.box([x-.8,.42,z+.85],[.62,.07,.28],P.straw);
 b.box([x-.35,.58,z-1.0],[.5,.06,.45],P.straw);
 for(let i=0;i<2;i++)b.box([x-.35,.72+i*.18,z-1.0],[.48,.16,.42],P.straw);
 for(const dz of [-.15,.15])b.rod([x-.35,.55,z-1.0+dz],[x-.35,1.02,z-1.0+dz],.012,P.straw,4);
 b.part(new T.CylinderGeometry(.14,.12,.26,10),P.steel,[x+1.25,.16,z+.95]);
 b.part(new T.TorusGeometry(.13,.02,5,12),P.steel,[x+1.25,.28,z+.95],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.13,.02,5,12),P.steel,[x+1.25,.2,z+.95],[PI/2,0,0]);
 b.rod([x+1.25,.3,z+.95],[x+1.25,.62,z+.95],.02,P.wood,5);
 b.rod([x+1.25,.5,z+.95],[x+1.1,.59,z+.95],.015,P.steel,4);
 b.rod([x-1.45,0,z+1.5],[x-1.45,1.35,z+1.5],.04,P.wood,5);
 b.box([x-1.45,1.2,z+1.52],[.7,.46,.05],P.silk);
 b.ell([x-1.45,1.22,z+1.55],[.16,.13,.02],P.darkWood,9);
 b.box([x-1.45,1.05,z+1.55],[.34,.03,.012],P.wood);
 b.part(new T.TorusGeometry(.1,.025,5,12),P.gold,[x+.1,1.32,z-.75]);
 b.ell([x+.1,1.2,z-.75],[.055,.06,.055],P.iron,6);
 b.ell([x+.1,1.29,z-.75],[.025,.03,.025],P.gold,6);
 b.box([x-.45,.48,z+1.15],[.7,.05,.34],P.paleWood);
 for(const dx of [-.28,.28])for(const dz of [-.12,.12])b.rod([x-.45+dx,.02,z+1.15+dz],[x-.45+dx,.45,z+1.15+dz],.028,P.darkWood,5);
 b.part(new T.CylinderGeometry(.13,.15,.26,10),P.wood,[x+1.0,.2,z-.95]);
 b.rod([x+1.0,.32,z-.95],[x+1.0,.92,z-.95],.022,P.steel,5);
 b.part(new T.ConeGeometry(.13,.07,10),P.steel,[x+1.0,.97,z-.95],[0,0,.4]);
 for(let i=0;i<4;i++)b.ell([x-.2+i*.14,.07,z+1.28-i%2*.06],[.07,.06,.05],i%2?P.straw:P.paleWood,6);
 b.ell([x+1.3,.15,z-1.3],[.32,.18,.26],P.straw,9);
 b.ell([x-1.35,.12,z-.15],[.26,.14,.22],P.straw,9);
}));
 add("wind","barn",14,"235 · 风车谷仓：钢架水塔、铆接水箱、锥顶、爬梯、落水管、水槽、龙头、压力表与警示牌",((b,P)=>{
 const x=-7.0,z=-3.2;
 b.box([x,.07,z],[2.1,.14,2.1],P.concrete);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.78,.1,z+sz*.78],[x+sx*.52,4.0,z+sz*.52],.065,P.steel,7);
  b.box([x+sx*.78,.13,z+sz*.78],[.3,.16,.3],P.darkStone);
  b.ell([x+sx*.52,4.0,z+sz*.52],[.085,.085,.085],P.iron,7);
 }
 for(let i=0;i<3;i++){
  const y=.5+i*1.25,s=.78-(y/4)*.26;
  for(const sz of [-1,1])b.rod([x-s*.1-s*.0- s*0-s*0- (s-.02)*0+ (s)*-.76+s*.02,y,z+sz*s],[x+(s)*.76-s*.02,y,z+sz*s],.03,P.iron,5);
  for(const sx of [-1,1])b.rod([x+sx*s,y,z-.76+s*.02],[x+sx*s,y,z+.76-s*.02],.026,P.iron,5);
  if(i<2){
   for(const sz of [-1,1]){
    b.rod([x-.72+i*.07,y,z+sz*.74-i*.05],[x+.72-i*.07,y+1.2,z+sz*.74-i*.05],.022,P.iron,4);
    b.rod([x+.72-i*.07,y,z+sz*.74-i*.05],[x-.72+i*.07,y+1.2,z+sz*.74-i*.05],.022,P.iron,4);
   }
  }
 }
 b.box([x,4.05,z],[1.55,.1,1.55],P.paleWood);
 for(let i=0;i<5;i++)b.box([x,4.11,z-.6+i*.3],[1.5,.025,.03],P.wood);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([x+sx*.68,4.1,z+sz*.68],[x+sx*.68,4.95,z+sz*.68],.032,P.steel,5);
 for(const sx of [-1,1]){b.rod([x+sx*.68,4.9,z-.68],[x+sx*.68,4.9,z+.68],.03,P.steel,5);b.rod([x+sx*.68,4.52,z-.68],[x+sx*.68,4.52,z+.68],.022,P.steel,5);}
 for(const sz of [-1,1]){b.rod([x-.68,4.9,z+sz*.68],[x+.68,4.9,z+sz*.68],.03,P.steel,5);b.rod([x-.68,4.52,z+sz*.68],[x+.68,4.52,z+sz*.68],.022,P.steel,5);}
 b.part(new T.CylinderGeometry(.66,.66,1.35,18),P.steel,[x,4.95,z]);
 for(const y of [4.45,4.95,5.45])b.part(new T.TorusGeometry(.665,.03,5,20),P.iron,[x,y,z],[PI/2,0,0]);
 for(let i=0;i<12;i++){
  const a=i*TAU/12,px=x+Math.cos(a)*.667,pz=z+Math.sin(a)*.667;
  for(const y of [4.62,5.2])b.ell([px,y,pz],[.025,.03,.025],P.iron,5);
 }
 b.part(new T.ConeGeometry(.74,.36,18),P.barnRed,[x,5.8,z]);
 b.part(new T.TorusGeometry(.73,.025,5,20),P.iron,[x,5.63,z],[PI/2,0,0]);
 b.ell([x,6.02,z],[.07,.09,.07],P.gold,8);
 b.rod([x,6.1,z],[x,6.55,z],.022,P.steel,5);
 b.facet([[x,6.55,z],[x+.32,6.44,z+.03],[x,6.32,z]],P.red);
 b.rod([x+.66,0,z+.25],[x+.66,4.1,z+.25],.05,P.steel,6);
 for(let i=0;i<9;i++)b.box([x+.66,.3+i*.4,z+.25],[.36,.025,.05],P.steel);
 b.pipe([[x-.45,4.3,z+.45],[x-.95,4.28,z+.55],[x-1.05,3.8,z+.6],[x-1.05,.75,z+.7],[x-1.05,.5,z+.9]],.06,P.steel,9,7);
 b.part(new T.TorusGeometry(.11,.022,5,12),P.red,[x-1.05,.86,z+.66],[PI/2,0,0]);
 b.rod([x-1.05,.85,z+.66],[x-1.05,.85,z+.86],.022,P.gold,5);
 b.box([x-1.05,.26,z+1.18],[.8,.36,.5],P.wood);
 b.ell([x-1.05,.43,z+1.18],[.32,.035,.18],P.water,10);
 b.box([x-.9,1.3,z+.25],[.14,.46,.14],P.paleWood);
 b.part(new T.TorusGeometry(.095,.022,5,14),P.gold,[x-.9,1.56,z+.33]);
 b.box([x-.9,1.56,z+.34],[.014,.09,.02],P.deepRed);
 b.rod([x+.15,4.1,z],[x+.15,4.42,z],.03,P.steel,5);
 b.part(new T.TorusGeometry(.1,.022,5,14),P.silk,[x+.15,4.48,z]);
 b.rod([x+.15,4.48,z],[x+.25,4.48,z],.015,P.red,4);
 b.rod([x+.95,0,z-.6],[x+.95,1.45,z-.6],.04,P.wood,5);
 b.box([x+.95,1.28,z-.58],[.7,.46,.05],P.silk);
 b.box([x+.95,1.32,z-.55],[.2,.2,.03],P.straw,[0,0,PI/4]);
 b.ell([x+.95,1.32,z-.53],[.06,.06,.02],P.darkStone,7);
 for(let i=0;i<3;i++)b.box([x+.95,1.15-i*.075,z-.55],[.48,.028,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.15,.13,.28,10),P.wood,[x+1.15,.24,z+.9]);
 b.rod([x+1.15,.38,z+.9],[x+1.15,.62,z+.9],.02,P.steel,5);b.rod([x+1.15,.58,z+.9],[x+1.02,.62,z+.9],.018,P.steel,5);
 b.part(new T.TorusGeometry(.12,.025,5,12),P.straw,[x-.1,.05,z-1.3],[PI/2,0,0]);
}));
 add("wind","barn",14,"236 · 风车谷仓：农具棚、工具挂墙、独轮车、台钳工作台、种子箱、麻袋堆、胶管盘与油壶",((b,P)=>{
 const x=7.4,z=4.6;
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.85,0,z+sz*.7],[x+sx*.85,sz===-.7?2.25:1.95,z+sz*.7],.06,P.wood,6);
  b.box([x+sx*.85,.08,z+sz*.7],[.24,.16,.24],P.stone);
 }
 b.box([x,2.14,z],[2.05,.08,1.7],P.steel,[0,-.22,0]);
 for(let i=0;i<5;i++)b.box([x-.8+i*.4,2.18,z],[.1,.035,1.68],P.iron,[0,-.22,0]);
 b.box([x,2.02,z-.7],[1.8,.1,.06],P.darkWood);
 b.box([x,1.15,z-.7],[1.76,1.6,.06],P.paleWood);
 for(let i=0;i<4;i++)b.box([x, .5+i*.4,z-.74],[1.76,.03,.025],P.wood);
 for(let i=0;i<4;i++)b.box([x,1.8-i*.4,z-.67],[1.76,.025,.03],P.wood);
 b.box([x,.9,z-.8],[1.6,1.2,.05],P.wood,[0,0,0]);
 for(let i=0;i<3;i++)b.box([x-.55+i*.55,1.5,z-.68],[.035,.7,.05],P.paleWood);
 const tools=[[P.darkWood,P.steel],[P.wood,P.steel],[P.wood,P.iron],[P.wood,P.gold]];
 for(let i=0;i<4;i++){
  const tx=x-.62+i*.42;
  b.rod([tx,1.82,z-.6],[tx,1.2,z-.6],.026,tools[i][0],5);
  b.box([tx,1.1,z-.6],[.2,.26,.05],tools[i][1]);
  if(i===0){b.rod([tx-.08,1.18,z-.6],[tx-.08,1.0,z-.6],.024,P.darkWood,5);b.rod([tx+.08,1.18,z-.6],[tx+.08,1.0,z-.6],.024,P.darkWood,5);}
  if(i===1){for(const dx of [-.1,-.035,.035,.1])b.rod([tx+dx,1.0,z-.6],[tx+dx,.83,z-.6],.015,P.steel,4);}
  if(i===2){b.box([tx,1.16,z-.58],[.26,.05,.03],P.steel);b.box([tx-.06,1.05,z-.6],[.2,.06,.06],P.darkWood);}
  if(i===3){b.rod([tx-.1,1.1,z-.6],[tx+.1,1.0,z-.6],.02,P.iron,5);b.rod([tx+.1,1.1,z-.6],[tx-.1,1.0,z-.6],.02,P.iron,5);}
 }
 b.box([x-.45,.9,z+.25],[1.0,.07,.65],P.paleWood);
 for(const dx of [-.42,.42])for(const dz of [-.25,.25])b.rod([x-.45+dx,.02,z+.25+dz],[x-.45+dx,.86,z+.25+dz],.035,P.darkWood,5);
 b.box([x-.68,1.0,z+.25],[.24,.16,.2],P.steel);
 b.box([x-.68,1.08,z+.4],[.2,.04,.25],P.iron);
 b.rod([x-.66,1.08,z+.58],[x-.5,1.08,z+.64],.025,P.steel,5);
 b.box([x-.2,.99,z+.25],[.3,.05,.2],P.iron);
 b.rod([x-.2,.96,z+.25],[x-.45,.98,z+.25],.02,P.darkWood,5);
 b.part(new T.CylinderGeometry(.07,.08,.2,10),P.steel,[x+.3,1.03,z+.38]);
 b.pipe([[x+.3,1.12,z+.38],[x+.32,1.24,z+.42],[x+.48,1.26,z+.48]],.02,P.steel,6,4);
 b.rod([x+.3,1.18,z+.38],[x+.42,1.32,z+.38],.014,P.gold,4);
 b.box([x+.1,.99,z+.08],[.26,.14,.2],P.wood);
 for(let i=0;i<4;i++)b.rod([x+.02+i*.05,1.1,z+.06+(i%2)*.05],[x+.05+i*.05,1.22,z+.07+(i%2)*.05],.012,P.steel,4);
 const wx=x+.55,wz=z+.38;
 b.box([wx,.55,wz],[.66,.3,.44],P.wood);
 b.box([wx,.7,wz],[.66,.06,.44],P.steel);
 for(const s of [-1,1])b.box([wx,.61,wz+s*.22],[.66,.28,.035],P.paleWood,[0,0,s*.1]);
 b.part(new T.TorusGeometry(.22,.045,5,16),P.darkWood,[wx+.4,.26,wz],[0,PI/2,0]);
 for(let i=0;i<4;i++){const a=i*PI/4;b.rod([wx+.4,.26,wz],[wx+.4,.26+Math.sin(a)*.2,wz+Math.cos(a)*.2],.014,P.steel,4);}
 b.ell([wx+.4,.26,wz],[.06,.06,.06],P.gold,7);
 for(const s of [-1,1])b.rod([wx-.32,.58,wz+s*.16],[wx-.95,.9,wz+s*.16],.03,P.wood,5);
 b.rod([wx+.05,.3,wz-.16],[wx+.05,.02,wz-.3],.028,P.darkWood,5);
 b.rod([wx+.05,.3,wz+.16],[wx+.05,.02,wz+.3],.028,P.darkWood,5);
 b.box([wx+.04,.37,wz],[.6,.06,.06],P.darkWood);
 for(let i=0;i<3;i++)b.box([x+.35,.16+i*.14,z-.25+i*.16],[.52,.12,.38],P.sandDark,[0,.15,0]);
 b.rod([x+.35,.55,z+.07],[x+.35,.72,z+.07],.025,P.straw,5);
 b.box([x-.2,.25,z+.82],[.5,.38,.34],P.paleWood);
 b.box([x-.2,.45,z+.82],[.52,.04,.36],P.gold);
 for(let i=0;i<4;i++)b.box([x-.36+i*.1,.35,z+.99],[.06,.1,.02],i%2?P.green:P.deepRed);
 b.part(new T.TorusGeometry(.22,.045,5,16),P.rubber,[x+.8,.08,z+.82],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.2,.04,5,16),P.steel,[x+.8,.14,z+.82],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.22,.25,.55,12),P.wood,[x+1.0,.3,z-.5]);
 b.part(new T.TorusGeometry(.235,.025,5,14),P.iron,[x+1.0,.45,z-.5],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.09,.11,.24,10),P.deepRed,[x+.55,.36,z-.3]);
 b.part(new T.CylinderGeometry(.02,.02,.1,8),P.gold,[x+.55,.52,z-.3]);
 b.rod([x-.95,0,z+.5],[x-.95,1.4,z+.5],.035,P.wood,5);
 b.box([x-.95,1.26,z+.52],[.62,.34,.04],P.silk);
 b.box([x-.95,1.28,z+.55],[.2,.2,.02],P.iron,[0,0,PI/4]);
 b.rod([x-1.0,0,z-1.1],[x-1.0,1.5,z-1.1],.04,P.wood,5);
 b.ell([x-1.0,1.58,z-1.1],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.darkStone,[x-1.0,1.7,z-1.1]);
 for(let i=0;i<4;i++)b.ell([x+.5+i*.13,.05,z+1.1-i%2*.1],[.06,.04,.04],P.straw,6);
}));
 add("wind","barn",14,"237 · 风车谷仓：丰收拱门、稻草捆、玉米束、南瓜堆、苹果桌、苹果酒桶、木牌与灯串",((b,P)=>{
 const x=-.8,z=6.6;
 for(const s of [-1,1]){
  for(let i=0;i<3;i++)b.box([x+s*1.45,.22+i*.25,z],[.62,.22,.56],P.straw);
  for(const dz of [-.2,.2])b.rod([x+s*1.45,.76,z+dz],[x+s*1.45,2.72,z+dz],.07,P.wood,6);
  for(let i=0;i<2;i++){b.rod([x+s*1.45,.78+i*.72,z-.21],[x+s*1.45,.78+i*.72,z+.21],.022,P.darkWood,4);}
  b.rod([x+s*1.45,1.9,z],[x+s*1.45,2.3,z],.03,P.wood,5);
  b.ell([x+s*1.45,2.34,z],[.07,.07,.07],P.gold,7);
  for(let i=0;i<2;i++){
   b.rod([x+s*1.45+s*.18,2.2+i*.09,z],[x+s*1.45+s*.35,2.5+i*.11,z+.1],.01,P.green,4);
   b.ell([x+s*1.45+s*.34,2.55+i*.11,z+.1],[.08,.07,.08],P.leaf,7);
  }
 }
 b.pipe([[x-1.55,2.7,z],[x-.95,3.12,z],[x,3.56,z],[x+.95,3.12,z],[x+1.55,2.7,z]],.065,P.bamboo,8,7);
 b.pipe([[x-1.55,2.78,z+.09],[x-.95,3.2,z+.09],[x,3.64,z+.09],[x+.95,3.2,z+.09],[x+1.55,2.78,z+.09]],.05,P.bambooDark,7,7);
 for(let i=0;i<7;i++){
  const t=i/6,a=PI*t,vx=x-Math.cos(a)*1.4,vy=2.72+Math.sin(a)*.8;
  b.ell([vx,vy+.05,z+.03],[.22,.07,.12],i%2?P.leaf:P.green,7);
  b.ell([vx+.12,vy-.02,z+.08],[.11,.1,.1],i%3===0?P.blossom:P.gold,6);
 }
 b.rod([x-.62,3.42,z],[x-.5,3.08,z],.012,P.iron,4);b.rod([x+.62,3.42,z],[x+.5,3.08,z],.012,P.iron,4);
 b.box([x,3.02,z],[1.42,.52,.08],P.paleWood);
 b.box([x,3.02,z+.05],[1.3,.4,.02],P.darkWood);
 for(let i=0;i<6;i++)b.box([x-.52+i*.2,3.06,z+.065],[.11,.18,.02],P.gold);
 for(let i=0;i<4;i++)b.box([x-.45+i*.3,2.88,z+.065],[.12,.045,.02],P.silk);
 for(let i=0;i<4;i++){
  const px=x+1.0+ (i%2)*.3,pz=z+.45+(i/2|0)*.34;
  b.ell([px,.24,pz],[.24,.2,.26],i%2?P.orange:P.gold,11);
  b.rod([px+.02,.42,pz],[px+.08,.55,pz],.035,P.green,5);
  b.ell([px+.1,.56,pz+.03],[.05,.045,.05],P.green,6);
 }
 for(let i=0;i<3;i++){
  const a=i*2.0,pz=z-.25+Math.cos(a)*.42;
  b.ell([x+.75+Math.sin(a)*.34,.21+(i%2)*.07,pz],[.2,.17,.22],[P.orange,P.gold,P.deepRed][i],10);
  b.rod([x+.75+Math.sin(a)*.34,.36+(i%2)*.07,pz],[x+.77+Math.sin(a)*.34,.48+(i%2)*.07,pz],.03,P.green,5);
 }
 for(let i=0;i<3;i++)b.box([x-1.28,.22+i*.32,z-.4+i*.06],[.52,.4,.78],P.straw);
 for(let i=0;i<3;i++){
  b.rod([x-1.52,.22+i*.32,z-.78+i*.06],[x-1.52,.22+i*.32,z-.02+i*.06],.015,P.darkWood,4);
  b.rod([x-1.04,.22+i*.32,z-.78+i*.06],[x-1.04,.22+i*.32,z-.02+i*.06],.015,P.darkWood,4);
  b.box([x-1.28,.43+i*.32,z-.4+i*.06],[.54,.03,.8],P.gold);
 }
 b.box([x-.55,.68,z-.78],[1.4,.08,.55],P.paleWood);
 for(const dx of [-.55,.55])for(const dz of [-.2,.2])b.rod([x-.55+dx,.03,z-.78+dz],[x-.55+dx,.65,z-.78+dz],.035,P.darkWood,5);
 b.box([x-.85,.77,z-.78],[.36,.08,.4],P.wood);
 for(let i=0;i<5;i++)b.ell([x-.93+i*.04,.86,z-.84+i*.04],[.1,.1,.1],i%2?P.red:P.green,7);
 b.box([x-.25,.77,z-.86],[.46,.06,.3],P.blossomDeep);
 for(let i=0;i<4;i++)b.ell([x-.4+i*.1,.83,z-.86],[.09,.055,.09],i%2?P.red:P.orange,7);
 b.part(new T.CylinderGeometry(.28,.31,.62,14),P.wood,[x-.95,.32,z+.55]);
 for(const y of [.16,.5])b.part(new T.TorusGeometry(.3,.025,5,14),P.iron,[x-.95,y,z+.55],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.015,.015,.16,8),P.gold,[x-.69,.24,z+.55],[0,0,PI/2]);
 b.rod([x-.62,.24,z+.55],[x-.62,.32,z+.55],.025,P.gold,5);
 b.ell([x-.95,.66,z+.55],[.26,.05,.26],P.straw,9);
 for(let i=0;i<3;i++){
  const lx=x-.9+i*.65;
  b.rod([lx-.6,2.98,z-.02],[lx,2.84,z-.02],.01,P.straw,4);
  b.ell([lx,2.82,z-.02],[.08,.11,.08],i%2?P.lamp:P.lampCyan,8);
  b.part(new T.ConeGeometry(.1,.07,8),P.darkStone,[lx,2.93,z-.02]);
 }
 for(const s of [-1,1])for(let i=0;i<4;i++)b.rod([x+s*1.25+i%2*.04,.04,z+1.45-i%2*.04],[x+s*1.35-.08*i,.5,z+.8],.015,P.darkWood,4);
 for(let i=0;i<3;i++)b.ell([x-.3+i*.28,.04,z+1.12-i%2*.12],[.06,.045,.045],P.blossomLight,6);
 b.rod([x-.25,0,z+1.3],[x-.25,1.5,z+1.3],.035,P.wood,5);
 b.box([x-.25,1.38,z+1.32],[.62,.3,.045],P.silk);
 for(let i=0;i<3;i++)b.box([x-.25,1.44-i*.07,z+1.35],[.4,.025,.012],P.darkWood);
}));
 add("wind","barn",14,"238 · 风车谷仓：拖拉机维修站、工具车、举升架、轮胎堆、油桶、吊臂、空压机、工作灯与警示牌",((b,P)=>{
 const x=-7.2,z=4.6;
 b.box([x,.06,z],[2.5,.12,2.2],P.concrete);
 for(const dx of [-1.1,1.1])for(const dz of [-.85,-.15]){
  b.rod([x+dx,0,z+dz],[x+dx,2.3,z+dz],.055,P.steel,6);
  b.box([x+dx,.1,z+dz],[.26,.16,.26],P.darkStone);
 }
 b.box([x,2.34,z-.5],[2.5,.08,1.0],P.barnRed,[.16,0,0]);
 for(let i=0;i<5;i++)b.box([x-.9+i*.45,2.4,z-.5],[.1,.035,1.0],P.darkStone,[.16,0,0]);
 b.box([x,2.12,z-.96],[2.2,.16,.08],P.wood);
 for(const s of [-1,1])for(const t of [-1,1])b.rod([x+s*1.05,.1,z-.85+(t>0?.55:0)],[x+s*1.05,2.26,z-.85],.035,P.iron,5);
 b.box([x+.55,1.15,z+.2],[.95,.85,.5],P.red);
 for(let i=0;i<3;i++){b.box([x+.55, .84+i*.24,z+.46],[.86,.2,.04],P.paleWood);b.rod([x+.55,.84+i*.24,z+.49],[x+.55,.84+i*.24,z+.52],.02,P.steel,4);}
 for(const dx of [-.35,.35])b.part(new T.TorusGeometry(.11,.035,5,12),P.rubber,[x+.55+dx,.35,z+.3],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.12,.035,5,12),P.rubber,[x+.15,.3,z+.42],[0,PI/2,0]);
 b.rod([x+1.02,1.5,z+.2],[x+1.02,1.8,z+.2],.03,P.steel,5);
 b.box([x+1.02,1.84,z+.2],[.06,.07,.5],P.steel);
 b.box([x+.58,1.62,z+.2],[.3,.4,.05],P.silk);
 b.ell([x+.58,1.64,z+.24],[.1,.1,.02],P.steel,8);
 b.rod([x-.5,0,z+.1],[x-.5,2.35,z+.1],.045,P.steel,6);
 b.rod([x-.5,2.25,z+.1],[x+.3,2.5,z+.1],.04,P.steel,6);
 b.rod([x+.28,2.46,z+.1],[x+.28,2.0,z+.1],.014,P.iron,4);
 b.part(new T.TorusGeometry(.1,.027,5,12),P.steel,[x+.28,1.9,z+.1],[0,PI/2,0]);
 b.rod([x-.5,1.2,z+.1],[x-.36,1.46,z+.1],.028,P.steel,5);
 b.rod([x-.36,1.46,z+.1],[x-.36,1.52,z+.1],.03,P.red,5);
 for(let i=0;i<2;i++)
 b.rod([x-.5,.1,z+.1],[x-.1,.4,z+.5],.03,P.steel,5);
 for(let i=0;i<3;i++){
  b.part(new T.TorusGeometry(.4,.11,7,18),P.rubber,[x-1.05,.52+i*.19,z+.32],[0,PI/2,i*.7]);
  b.part(new T.TorusGeometry(.24,.07,5,16),P.steel,[x-1.05,.52+i*.19,z+.32],[0,PI/2,i*.7]);
 }
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.26,.26,.7,14),i%2?P.deepRed:P.gold,[x+.95,.42+i*.0,z-1.1+i*.02]);
  for(const y of [.22,.55])b.part(new T.TorusGeometry(.265,.025,5,14),P.iron,[x+.95,y+i*.0,z-1.1+i*.02],[PI/2,0,0]);
 }
 b.part(new T.CylinderGeometry(.26,.26,.7,14),P.deepRed,[x+.95,.42,z-.6]);
 for(const y of [.22,.55])b.part(new T.TorusGeometry(.265,.025,5,14),P.iron,[x+.95,y,z-.6],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.2,.21,.72,12),P.steel,[x-.95,.42,z-1.05],[0,0,PI/2]);
 for(const dx of [-.25,.25])b.part(new T.TorusGeometry(.14,.035,5,14),P.rubber,[x-.95+dx,.29,z-.95],[0,PI/2,0]);
 b.box([x-.95,.68,z-1.05],[.62,.1,.34],P.steel);
 b.part(new T.TorusGeometry(.08,.02,5,12),P.gold,[x-1.0,.5,z-.81]);
 b.pipe([[x-.95,.72,z-1.2],[x-1.25,.8,z-1.25],[x-1.35,.5,z-1.1],[x-1.2,.09,z-.9]],.028,P.rubber,7,5);
 b.box([x-1.45,.8,z+.25],[.34,.5,.28],P.steel);
 b.box([x-1.45,.9,z+.4],[.24,.16,.02],P.silk);
 b.part(new T.CylinderGeometry(.09,.07,.11,9),P.lamp,[x-1.45,.93,z+.56],[PI/2,0,0]);
 b.rod([x-1.45,.8,z+.25],[x-1.45,1.55,z+.25],.025,P.iron,5);
 b.part(new T.CylinderGeometry(.16,.2,.18,10),P.iron,[x-1.45,1.61,z+.25],[PI/2,0,0]);
 b.ell([x-1.45,1.61,z+.42],[.12,.12,.04],P.lamp,8);
 b.box([x+.45,1.62,z-.72],[1.2,.05,.34],P.paleWood);
 for(const dx of [-.5,.5])for(const dz of [-.1,.1])b.rod([x+.45+dx,.04,z-.72+dz],[x+.45+dx,1.6,z-.72+dz],.03,P.steel,5);
 for(let i=0;i<3;i++)b.box([x+.05+i*.32,1.72,z-.72],[.24,.16,.22],i%2?P.steel:P.gold);
 for(let i=0;i<3;i++)b.ell([x+.05+i*.32,1.83,z-.72],[.07,.04,.07],i%2?P.red:P.gold,7);
 b.box([x-1.45,1.28,z-.55],[.5,.3,.05],P.silk);
 b.box([x-1.45,1.28,z-.52],[.14,.22,.02],P.steel,[0,0,PI/4]);
 b.part(new T.TorusGeometry(.13,.025,5,12),P.steel,[x-1.45,1.28,z-.52],[0,0,PI/4]);
 for(let i=0;i<3;i++)b.part(new T.ConeGeometry(.14,.36,10),P.orange,[x+.55+i*.32,.18,z+.92]);
 for(let i=0;i<3;i++)b.box([x+.55+i*.32,.13,z+.92],[.34,.05,.34],P.darkStone);
 b.rod([x+.3,0,z+.9],[x+.3,.9,z+.9],.03,P.iron,5);
 b.box([x+.3,.88,z+.9],[.42,.5,.05],P.silk);
 b.box([x+.3,.9,z+.93],[.16,.18,.02],P.red);b.box([x+.3,.9,z+.94],[.36,.06,.02],P.red);
}));
 add("wind","barn",14,"239 · 风车谷仓：农场木制观景塔、四坡顶、梯子、栏杆、望远镜、长椅、旗杆、灯笼与方向牌",((b,P)=>{
 const x=7.4,z=-4.4;
 b.box([x,.1,z],[2.3,.2,2.3],P.concrete);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.95,.1,z+sz*.95],[x+sx*.62,3.9,z+sz*.62],.07,P.wood,6);
  b.box([x+sx*.95,.14,z+sz*.95],[.32,.18,.32],P.stone);
 }
 for(let i=0;i<3;i++){
  const y=.65+i*1.2,s=.95-(y/3.9)*.33;
  for(const sz of [-1,1]){
   b.rod([x-s*1.03+s*.06,y,z+sz*s],[x+s*1.03-s*.06,y+1.05,z+sz*s],.032,P.darkWood,5);
   b.rod([x+s*1.03-s*.06,y,z+sz*s],[x-s*1.03+s*.06,y+1.05,z+sz*s],.032,P.darkWood,5);
   b.rod([x-s,y,z+sz*s],[x+s,y,z+sz*s],.04,P.wood,5);
  }
  for(const sx of [-1,1])b.rod([x+sx*s,y,z-s],[x+sx*s,y,z+s],.026,P.darkWood,5);
 }
 b.box([x,3.98,z],[1.75,.12,1.75],P.paleWood);
 for(let i=0;i<5;i++)b.box([x,4.05,z-.65+i*.32],[1.7,.025,.03],P.wood);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.78,4.02,z+sz*.78],[x+sx*.78,4.96,z+sz*.78],.035,P.darkWood,5);
  b.ell([x+sx*.78,4.99,z+sz*.78],[.055,.055,.055],P.gold,6);
 }
 for(const sx of [-1,1]){b.rod([x+sx*.78,4.9,z-.78],[x+sx*.78,4.9,z+.78],.032,P.wood,5);b.rod([x+sx*.78,4.5,z-.78],[x+sx*.78,4.5,z+.78],.024,P.wood,5);}
 for(const sz of [-1,1]){b.rod([x-.78,4.9,z+sz*.78],[x+.78,4.9,z+sz*.78],.032,P.wood,5);b.rod([x-.78,4.5,z+sz*.78],[x+.78,4.5,z+sz*.78],.024,P.wood,5);}
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.72,4.06,z+sz*.72],[x+sx*.72,6.02,z+sz*.72],.05,P.wood,6);
  b.rod([x+sx*.72,5.7,z+sz*.72],[x+sx*.45,5.96,z+sz*.45],.03,P.darkWood,5);
 }
 b.facet([[x-1.05,6.04,z+.9],[x+1.05,6.04,z+.9],[x+.4,6.65,z],[x-.4,6.65,z]],P.barnRed);
 b.facet([[x+1.05,6.04,z-.9],[x-1.05,6.04,z-.9],[x-.4,6.65,z],[x+.4,6.65,z]],P.barnRed);
 b.facet([[x-1.05,6.04,z-.9],[x-1.05,6.04,z+.9],[x-.4,6.65,z]],P.barnRed);
 b.facet([[x+1.05,6.04,z+.9],[x+1.05,6.04,z-.9],[x+.4,6.65,z]],P.barnRed);
 b.box([x,6.67,z],[.84,.08,.12],P.darkWood);
 b.rod([x,6.7,z],[x,7.25,z],.025,P.iron,5);
 b.ell([x,7.28,z],[.06,.08,.06],P.gold,7);
 b.rod([x+.65,.14,z+.68],[x+.65,4.2,z+.68],.045,P.wood,5);
 for(let i=0;i<10;i++)b.box([x+.65,.3+i*.38,z+.68],[.36,.025,.05],P.paleWood);
 b.rod([x+.65,.14,z+.2],[x+.65,4.2,z+.2],.045,P.wood,5);
 b.box([x,4.3,z-.45],[1.1,.06,.36],P.paleWood);
 for(const dx of [-.45,.45])b.rod([x+dx,4.05,z-.45],[x+dx,4.27,z-.45],.03,P.darkWood,5);
 b.box([x,4.68,z-.51],[1.1,.42,.05],P.paleWood,[.12,0,0]);
 b.rod([x+.35,4.07,z-.1],[x+.35,5.05,z-.1],.035,P.steel,6);
 b.part(new T.CylinderGeometry(.045,.06,.62,10),P.gold,[x+.35,5.12,z+.16],[.95,0,0]);
 b.part(new T.CylinderGeometry(.07,.07,.06,10),P.iron,[x+.35,5.06,z-.08],[.95,0,0]);
 b.ell([x+.35,5.13,z+.42],[.06,.06,.025],P.deepIce,9);
 b.ell([x-.55,4.1,z+.55],[.18,.06,.18],P.stone,9);
 b.part(new T.CylinderGeometry(.05,.04,.11,8),P.lampCyan,[x-.55,4.17,z+.55]);
 b.rod([x+.15,6.45,z],[x+.15,7.55,z],.03,P.steel,5);
 b.facet([[x+.15,7.55,z],[x+.85,7.38,z+.03],[x+.15,7.18,z]],P.red);
 b.facet([[x+.15,7.55,z],[x+.85,7.38,z+.03],[x+.15,7.42,z]],P.silk);
 b.rod([x-.55,5.85,z+.72],[x-.55,5.58,z+.72],.015,P.iron,4);
 b.ell([x-.55,5.5,z+.72],[.09,.12,.09],P.lamp,8);
 b.rod([x+.3,0,z-.95],[x+.3,1.5,z-.95],.04,P.wood,5);
 b.box([x+.3,1.38,z-.92],[.78,.44,.05],P.silk);
 b.ell([x+.3,1.4,z-.89],[.15,.15,.02],P.deepRed,8);
 for(let i=0;i<3;i++)b.box([x+.3,1.25-i*.08,z-.89],[.5,.025,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.17,.2,.3,10),P.wood,[x-.5,.24,z+.82]);
 b.rod([x-.5,.38,z+.82],[x-.5,.65,z+.82],.02,P.gold,5);
 b.ell([x-.5,.68,z+.82],[.07,.09,.07],P.lamp,7);
}));
 add("wind","barn",14,"240 · 风车谷仓：农场晾晒场、双绳衣架、白布床单、木盆搓板、手压水泵、洗衣篮与花盆",((b,P)=>{
 const x=4.0,z=6.6;
 for(const dx of [-1.25,1.25]){
  b.box([x+dx,.1,z],[.3,.18,.3],P.concrete);
  b.rod([x+dx,.16,z],[x+dx,2.15,z],.055,P.wood,6);
  b.rod([x+dx,1.58,z],[x+dx,2.05,z+.62],.028,P.wood,5);
  b.rod([x+dx,1.58,z],[x+dx,2.05,z-.62],.028,P.wood,5);
  b.ell([x+dx,2.18,z],[.065,.065,.065],P.gold,7);
 }
 for(const dz of [-.5,.5]){
  const lineY=1.72;
  b.rod([x-1.25,lineY,z+dz*.7],[x+1.25,lineY,z+dz*.7],.012,P.straw,4);
  b.pipe([[x-1.25,lineY,z+dz*.7],[x-.5,lineY-.07,z+dz*.7],[x+.25,lineY-.05,z+dz*.7],[x+1.25,lineY,z+dz*.7]],.008,P.straw,4,5);
 }
 const cloth=[[x-.82,1.3,1.22,P.silk,.44],[x-.3,1.36,1.3,P.blossomLight,.42],[x+.28,1.3,1.22,P.blossomDeep,.46],[x+.82,1.4,1.32,P.lampCyan,.34]];
 for(const [cx,cy,ch,col,cw] of cloth){
  const cz=z+.35;
  b.box([cx,cy,cz],[cw,ch,.028],col);
  b.box([cx,cy+.16,cz+.02],[cw,.06,.012],P.blossomDeep);
  for(const s of [-1,1])b.box([cx+s*cw*.52,cy+.1,cz],[cw*.18,ch*.3,.03],col,[0,0,s*.22]);
  b.rod([cx-cw*.3,cy+ch/2+.04,cz],[cx-cw*.3,cy+ch/2-.04,cz],.01,P.wood,4);
  b.rod([cx+cw*.3,cy+ch/2+.04,cz],[cx+cw*.3,cy+ch/2-.04,cz],.01,P.wood,4);
 }
 b.box([x-.45,1.02,z-.35],[1.05,1.3,.028],P.silk);
 b.box([x-.45,1.0,z-.32],[1.05,.08,.03],P.lampCyan);
 for(const dx of [-.38,.38])b.box([x-.45+dx,1.66,z-.35],[.07,.05,.03],P.darkWood);
 for(const [dx,dz] of [[-.95,.35],[.05,.35],[.95,.35]]){
  b.box([x+dx,1.02,z+dz],[.26,.78,.025],P.blossomDeep);
  b.box([x+dx,1.28,z+dz+.02],[.24,.05,.015],P.silk);
 }
 b.part(new T.CylinderGeometry(.5,.44,.42,16),P.wood,[x-.55,.23,z-.35]);
 for(const y of [.1,.34])b.part(new T.TorusGeometry(.48,.028,5,18),P.iron,[x-.55,y,z-.35],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.44,.43,.02,16),P.water,[x-.55,.44,z-.35]);
 b.box([x-.55,.47,z-.35],[.44,.32,.035],P.paleWood,[0,0,.25]);
 for(let i=0;i<4;i++)b.box([x-.55,.36+i*.07,z-.31],[.4,.025,.02],P.wood,[0,0,.25]);
 b.box([x-.55,.62,z-.40],[.18,.08,.03],P.silk);
 b.part(new T.CylinderGeometry(.32,.36,.5,14),P.wood,[x+.85,.25,z-.4]);
 b.part(new T.TorusGeometry(.34,.025,5,14),P.iron,[x+.85,.4,z-.4],[PI/2,0,0]);
 b.ell([x+.85,.51,z-.4],[.32,.04,.32],P.silk,12);
 for(let i=0;i<3;i++)b.ell([x+.76+i*.09,.55,z-.4],[.13,.06,.18],P.silk,8);
 b.box([x+.85,.31,z-.4],[.3,.02,.22],P.lampCyan);
 const px=x+.55,pz=z+.55;
 b.box([px,.14,pz],[.6,.28,.5],P.stone);
 b.part(new T.CylinderGeometry(.09,.11,.92,10),P.iron,[px,.72,pz]);
 b.pipe([[px,.9,pz],[px,.98,pz+.34],[px,.82,pz+.58]],.045,P.iron,8,5);
 b.rod([px,.82,pz+.58],[px,.64,pz+.66],.04,P.gold,6);
 b.rod([px,.96,pz-.15],[px+.38,1.28,pz-.15],.025,P.iron,5);
 b.ell([px+.4,1.3,pz-.15],[.06,.06,.06],P.gold,7);
 b.rod([px+.12,.74,pz],[px+.22,.72,pz],.03,P.steel,5);
 for(let i=0;i<4;i++)b.ell([px-.2+i*.1,.06,pz-.45-i%2*.06],[.07,.05,.06],i%2?P.silk:P.blossomLight,6);
 b.rod([x-.9,0,z+1.25],[x-.9,1.5,z+1.25],.04,P.wood,5);
 b.box([x-.9,1.36,z+1.27],[.66,.36,.05],P.silk);
 b.box([x-.9,1.36,z+1.3],[.2,.2,.02],P.gold,[0,0,PI/4]);
 for(let i=0;i<3;i++)b.part(new T.CylinderGeometry(.1,.075,.18,9),[P.orange,P.sandDark,P.red][i],[x-1.0+i*.26,.09,z-1.25]);
 for(let i=0;i<3;i++){
  b.rod([x-1.0+i*.26,.18,z-1.25],[x-1.0+i*.26,.55,z-1.25],.014,P.green,4);
  b.ell([x-1.0+i*.26,.62,z-1.25],[.09,.07,.09],i%2?P.lampPink:P.blossom,7);
 }
 b.part(new T.TorusGeometry(.16,.03,5,14),P.straw,[x+1.05,.06,z+.85],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.13,.11,.22,9),P.lampCyan,[x+1.15,.15,z+1.1]);
 b.rod([x+1.15,.28,z+1.1],[x+1.15,.52,z+1.15],.02,P.paleWood,4);
}));
 add("cloud","radar",14,"241 · 云端雷达站：八角玻璃休息舱、钢框架、环形观景台、躺椅、遮阳伞、花箱与入口台阶",((b,P)=>{
 const x=7.6,z=-1.2;
 b.part(new T.CylinderGeometry(1.08,1.18,.22,8),P.concrete,[x,.11,z]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8+PI/8,px=x+Math.cos(a)*.78,pz=z+Math.sin(a)*.78;
  b.rod([px,.22,pz],[px,2.42,pz],.045,P.steel,6);
  b.box([x+Math.cos(a)*.76,1.34,z+Math.sin(a)*.76],[.68,1.75,.035],P.glass,[0,-a+PI/2,0]);
  b.box([x+Math.cos(a)*.76,2.22,z+Math.sin(a)*.76],[.7,.06,.045],P.gold,[0,-a+PI/2,0]);
  b.box([x+Math.cos(a)*.76,.44,z+Math.sin(a)*.76],[.7,.06,.045],P.gold,[0,-a+PI/2,0]);
 }
 for(let i=0;i<8;i++){const a=i*TAU/8+PI/8,bx=x+Math.cos(a)*.76,bz=z+Math.sin(a)*.76;b.rod([bx,.5,bz],[bx,2.16,bz],.025,P.gold,4,.022);}
 b.part(new T.CylinderGeometry(1.02,1.02,.16,8),P.steel,[x,2.5,z]);
 b.part(new T.TorusGeometry(1.0,.045,5,8),P.gold,[x,2.58,z],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.42,.04,5,16),P.glass,[x,2.6,z],[PI/2,0,0]);
 b.rod([x,.24,z],[x,2.96,z],.03,P.steel,5);
 b.ell([x,3.0,z],[.08,.09,.08],P.lampCyan,8);
 for(let i=0;i<3;i++){const a=i*TAU/3;b.rod([x,2.98,z],[x+Math.cos(a)*.36,3.12,z+Math.sin(a)*.36],.018,P.steel,4);b.ell([x+Math.cos(a)*.36,3.13,z+Math.sin(a)*.36],[.035,.035,.035],P.lamp,6);}
 b.rod([x+.78,.22,z],[x+.78,2.35,z],.04,P.steel,5);
 b.box([x+.78,1.82,z],[.7,.34,.05],P.gold);
 for(let i=0;i<4;i++)b.box([x+1.0+i*.0,1.22-i*.3,z+.77],[.22,.52,.2],P.steel);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.steel,[x+.78,1.84,z+.04],[0,0,0]);
 b.box([x+.78,1.22,z+.03],[.03,.2,.03],P.gold);
 for(let i=0;i<3;i++){b.box([x+.55+i*.14,.4+i*.14,z+1.12+i*.04],[.36,.12,.28],P.paleWood);}
 b.box([x,.1,z+.62],[.9,.12,1.3],P.paleWood);
 b.box([x,.05,z+1.05],[1.1,.08,.42],P.darkStone);
 for(let i=0;i<3;i++)b.box([x,.07+i*.12,z+.72+i*.17],[1.1,.12,.24],P.paleWood);
 b.box([x-.72,1.42,z],[1.04,.07,.52],P.wood);
 b.box([x-.72,1.98,z-.02],[1.04,.07,.5],P.wood,[.12,0,0]);
 b.box([x-.72,1.72,z-.1],[.96,.5,.06],P.paleWood,[.15,0,0]);
 for(const s of [-1,1])for(const dz of [-.18,.18])b.rod([x-.72+s*.42,.39,z+dz],[x-.72+s*.42,1.39,z+dz],.028,P.darkWood,5);
 for(const dx of [-.72,.72]){
  const cx=x+dx,cz=z+.24;
  b.box([cx,1.36,cz],[.6,.06,.5],P.wood);
  b.box([cx,1.86,cz-.22],[.6,.5,.06],P.wood,[.25,0,0]);
  for(const s of [-1,1])b.rod([cx+s*.24,.39,cz-.16],[cx+s*.24,1.3,cz-.16],.028,P.steel,5);
  b.box([cx,1.41,cz],[.54,.05,.44],P.lampCyan);
 }
 b.rod([x+.45,1.4,z-.1],[x+.45,1.94,z-.1],.03,P.steel,5);
 b.part(new T.ConeGeometry(.62,.24,12),P.silk,[x+.45,1.98,z-.1]);
 b.part(new T.TorusGeometry(.35,.02,5,14),P.lampCyan,[x+.45,1.9,z-.1],[PI/2,0,0]);
 b.rod([x-.85,.22,z-.8],[x-.85,.92,z-.8],.035,P.wood,5);
 b.box([x-.85,.85,z-.8],[.56,.26,.34],P.wood);
 for(let i=0;i<4;i++){
  b.rod([x-.96+i*.08,.95,z-.8],[x-.96+i*.08,1.35,z-.8],.012,P.green,4);
  b.ell([x-.96+i*.08,1.44,z-.8],[.09,.07,.09],i%2?P.blossom:P.lampPink,7);
 }
 b.part(new T.CylinderGeometry(.11,.13,.16,9),P.steel,[x+1.25,.33,z+.15]);
 b.rod([x+1.25,.43,z+.15],[x+1.2,.9,z+.15],.022,P.iron,4);
 b.rod([x+1.2,.88,z+.15],[x+1.2,.96,z+.15],.03,P.steel,4);
 b.box([x+1.2,.92,z+.15],[.32,.3,.1],P.glass);
 b.box([x+1.2,.92,z+.17],[.24,.22,.02],P.lampCyan);
 b.rod([x-.15,2.66,z-.65],[x-.15,2.98,z-.5],.022,P.steel,5);
 b.ell([x-.15,3.0,z-.48],[.06,.06,.06],P.lampPink,7);
 b.rod([x-.15,2.04,z+.98],[x-.15,2.02,z+.98],.02,P.gold,4);
 b.box([x-.15,2.0,z+1.04],[.46,.28,.04],P.silk);
 b.ell([x-.15,2.0,z+1.07],[.1,.1,.02],P.deepRed,8);
 b.box([x-.15,2.0,z+1.05],[.16,.16,.02],P.gold,[0,0,PI/4]);
}));
 add("cloud","radar",14,"242 · 云端雷达站：应急训练塔、三层平台、爬梯、救援假人、缓降器、医疗牌、器材箱与锥桶",((b,P)=>{
 const x=-6.6,z=-1.2;
 b.box([x,.07,z],[2.2,.14,2.2],P.concrete);
 for(const dx of [-.68,.68])for(const dz of [-.68,.68]){
  b.rod([x+dx,0,z+dz],[x+dx,4.3,z+dz],.055,P.steel,7);
  b.box([x+dx,.14,z+dz],[.24,.18,.24],P.darkStone);
  b.ell([x+dx,4.32,z+dz],[.07,.07,.07],P.gold,6);
 }
 for(let f=0;f<3;f++){
  const y=1.1+f*1.2;
  b.rod([x-.68,1.0+f*.09,z-.68],[x+.68,1.0+f*.09,z+.68],.02,P.iron,4);
  for(const sz of [-.68,.68]){
   b.box([x,y+.04,z+sz*.55],[1.5,.07,.72],P.paleWood);
   for(const s of [-1,1]){b.rod([x+s*.68,y+.07,z+sz*.55],[x+s*.68,y+.86,z+sz*.55],.035,P.steel,5);b.rod([x-.68+s*.68,y+.84,z+sz*.55],[x-.68+ (s>0?1.36:0),y+.84,z+sz*.55],.026,P.steel,5);}
  }
  for(const sx of [-.68,.68]){for(const dz of [-.55,0,.55])b.rod([x+sx*1.0,y+.07,z+dz],[x+sx*1.0,y+.86,z+dz],.03,P.steel,5);}
 }
 for(const sz of [-.5,.5])b.rod([x-.68,3.6,z+sz],[x+.68,3.6,z+sz],.03,P.steel,5);
 for(const y of [2.32,3.52])for(const s of [-1,1])b.rod([x+s*.98,y,z-.5],[x+s*.98,y,z+.5],.025,P.steel,5);
 b.rod([x-.68,.1,z-.6],[x+.6,1.7,z-.6],.032,P.steel,5);
 b.rod([x+.68,.1,z-.6],[x-.6,1.7,z-.6],.032,P.steel,5);
 b.rod([x-.68,.1,z+.6],[x+.6,3.0,z+.6],.032,P.steel,5);
 b.rod([x+.68,.1,z+.6],[x-.6,3.0,z+.6],.032,P.steel,5);
 b.rod([x+.95,0,z+.82],[x+.95,3.65,z+.12],.04,P.steel,6);
 b.rod([x+.98,0,z-.62],[x+.98,3.65,z-.12],.04,P.steel,6);
 for(let i=0;i<11;i++)b.box([x+ .96, .3+i*.31, z+.72-i*.052],[.24,.03,.68],P.steel);
 const dx=x-.2,dz=z+0;
 b.rod([dx- .2,1.18,dz-.15],[dx+.2,1.98,dz-.15],.09,P.red,7);
 b.ell([dx -.02,2.06,dz-.15],[.13,.14,.13],P.silk,9);
 b.rod([dx+.1,1.32,dz-.15],[dx+.45,1.7,dz+.08],.06,P.red,6);
 b.rod([dx-.12,1.32,dz-.15],[dx-.5,1.46,dz-.3],.055,P.red,6);
 b.rod([dx+.15,1.9,dz-.15],[dx+.28,2.24,dz+.15],.05,P.red,6);
 b.rod([dx-.1,1.9,dz-.15],[dx-.28,2.16,dz-.26],.05,P.red,6);
 b.box([dx-.08,1.44,dz-.14],[.13,.42,.05],P.lampCyan);b.box([dx+.02,1.44,dz-.14],[.13,.42,.05],P.lampCyan);
 b.part(new T.TorusGeometry(.16,.028,5,14),P.iron,[x+.3,3.32,z+.2],[0,0,0]);
 b.pipe([[x+.3,3.32,z+.2],[x+.55,2.8,z+.35],[x+.65,1.6,z+.48],[x+.55,.55,z+.5]],.02,P.straw,5,6);
 b.part(new T.TorusGeometry(.09,.022,5,12),P.gold,[x+.3,3.54,z+.2]);
 b.box([x-.05,3.58,z+.2],[.72,.05,.26],P.steel);
 b.box([x-.05,3.61,z+.2],[.62,.03,.2],P.darkStone);
 b.box([x-.62,1.68,z-.62],[.5,.36,.34],P.red);
 b.box([x-.62,1.68,z-.44],[.3,.1,.03],P.silk);
 for(const s of [-1,1])b.rod([x-.62+s*.14,1.86,z-.6],[x-.62+s*.14,1.98,z-.6],.022,P.gold,4);
 for(const dx of [-.2,.2])b.part(new T.TorusGeometry(.09,.025,5,12),P.steel,[x-.62+dx,1.47,z-.62]);
 for(let i=0;i<3;i++)b.part(new T.ConeGeometry(.18,.5,12),P.orange,[x+.5+i*.3,.24,z+1.0-i*.25]);
 for(let i=0;i<3;i++)b.box([x+.5+i*.3,.06,z+1.0-i*.25],[.42,.06,.42],P.darkStone);
 b.rod([x-.85,0,z+.9],[x-.85,2.1,z+.9],.045,P.steel,6);
 b.box([x-.85,2.15,z+.9],[1.0,.82,.08],P.darkStone);
 b.box([x-.85,2.15,z+.945],[.94,.76,.03],P.silk);
 b.box([x-.85,2.15,z+.965],[.22,.56,.02],P.red);b.box([x-.85,2.15,z+.97],[.7,.18,.02],P.red);
 b.rod([x+.92,0,z-1.0],[x+.92,2.7,z-1.0],.04,P.steel,6);
 b.box([x+.92,2.72,z-1.0],[.4,.14,.3],P.iron,[0,.3,.25]);
 b.ell([x+.88,2.7,z-.83],[.09,.07,.05],P.lamp,8);
 b.box([x-1.1,.36,z+.95],[.7,.4,.4],P.orange);
 b.box([x-1.1,.58,z+.95],[.74,.07,.44],P.silk);
 b.ell([x-1.1,.79,z+.95],[.2,.035,.14],P.steel,9);
}));
 add("cloud","radar",14,"243 · 云端雷达站：钢木观景平台、玻璃围栏、台阶、地图桌、望远镜、双灯柱、花箱与指路牌",((b,P)=>{
 const x=-6.6,z=3.6;
 for(const dx of [-.85,.85])for(const dz of [-.85,.85]){
  b.rod([x+dx,0,z+dz],[x+dx,1.45,z+dz],.06,P.steel,6);
  b.box([x+dx,.09,z+dz],[.34,.18,.34],P.concrete);
  b.rod([x+dx,.2,z+dz],[x+dx,1.3,z+dz+.4],.025,P.steel,5);
 }
 b.box([x,1.52,z],[2.2,.12,2.2],P.paleWood);
 for(let i=0;i<7;i++)b.box([x-.9+i*.3,1.6,z],[.025,.025,2.16],P.wood);
 for(let i=0;i<3;i++)b.box([x,1.6,z-.8+i*.8],[2.16,.02,.05],P.darkWood);
 for(const dz of [-1,1]){
  for(const dx of [-.95,-.32,.32,.95]){
   if(dz>0&&dx===-.32)continue;
   b.rod([x+dx,1.58,z+dz*.95],[x+dx,2.56,z+dz*.95],.032,P.steel,5);
   b.box([x+dx,2.54,z+dz*.95],[.09,.06,.09],P.gold);
  }
  b.rod([x-.95,2.5,z+dz*.95],[x+.95,2.5,z+dz*.95],.04,P.wood,5);
  b.box([x,2.1,z+dz*.95],[1.9,.9,.025],P.glass);
  b.box([x,1.68,z+dz*.95],[1.9,.07,.08],P.darkWood);
 }
 for(const dx of [-.95,.95]){
  for(const dz of [-.32,.32])b.rod([x+dx*1.0,1.58,z+dz],[x+dx*1.0,2.56,z+dz],.032,P.steel,5);
  b.rod([x+dx*1.0,2.5,z-.95],[x+dx*1.0,2.5,z+.95],.04,P.wood,5);
  b.box([x+dx,2.1,z],[.025,.9,1.9],P.glass);
  b.box([x+dx,1.68,z],[.08,.07,1.9],P.darkWood);
 }
 for(let i=0;i<4;i++){
  const sz=z+.9-i*.32;
  b.box([x+.95+i*.3,1.52-(i+1)*.18,sz],[.36,.1,1.2],P.paleWood);
  b.rod([x+.95+i*.3,0,sz+ .5],[x+.95+i*.3,1.42-(i+1)*.18,sz+.5],.03,P.steel,5);
  b.rod([x+1.24+i*.3,1.5-(i+1)*.18,sz],[x+1.24+i*.3,2.2-(i+1)*.2,sz],.03,P.steel,5);
  b.rod([x+.6+i*.3,1.72-(i+1)*.18,sz],[x+1.24+i*.3,1.72-(i+1)*.18,sz],.028,P.wood,5);
 }
 b.rod([x+.92,1.58,z+.7],[x+.92,2.28,z+.7],.03,P.steel,5);
 b.part(new T.CylinderGeometry(.06,.08,.42,10),P.gold,[x+.92,2.34,z+.7],[0,0,-.5]);
 b.part(new T.TorusGeometry(.09,.022,5,12),P.steel,[x+.78,2.46,z+.7],[0,PI/2,.5]);
 b.ell([x+.9,2.38,z+.72],[.08,.08,.02],P.deepIce,8);
 b.box([x-.5,1.9,z-.45],[.82,.06,.56],P.paleWood);
 b.box([x-.5,1.84,z-.45],[.2,.07,.2],P.darkWood);
 for(const dx of [-.22,.22])for(const dz of [-.18,.18])b.rod([x-.5+dx,1.56,z-.45+dz],[x-.5+dx,1.86,z-.45+dz],.025,P.darkWood,5);
 b.box([x-.5,1.95,z-.45],[.72,.022,.46],P.silk);
 for(let i=0;i<4;i++)b.box([x-.72+i*.15,1.967,z-.45+(i%2?.08:-.06)],[.05,.012,.14],i%2?P.lampCyan:P.green);
 b.ell([x-.5,1.99,z-.28],[.033,.02,.033],P.gold,6);
 b.ell([x-.35,1.99,z-.53],[.035,.02,.035],P.red,6);
 b.box([x-.55,1.98,z+.52],[.5,.05,.52],P.wood);
 for(const dx of [-.2,.2])for(const dz of [-.2,.2])b.rod([x-.55+dx,1.57,z+.52+dz],[x-.55+dx,1.96,z+.52+dz],.025,P.darkWood,5);
 b.box([x-.55,1.96,z+.52],[.46,.05,.46],P.lampCyan);
 b.part(new T.CylinderGeometry(.12,.14,.16,10),P.wood,[x-.55,2.06,z+.52]);
 b.rod([x-.55,2.14,z+.52],[x-.35,2.3,z+.58],.03,P.gold,5);
 b.part(new T.TorusGeometry(.12,.025,5,12),P.gold,[x-.3,2.34,z+.6],[0,.5,0]);
 for(const [lx,lz] of [[x+.82,z-.82],[x-.82,z+.82]]){
  b.rod([lx,1.58,lz],[lx,3.15,lz],.035,P.steel,6);
  b.box([lx,3.18,lz],[.26,.12,.26],P.iron);
  b.ell([lx,3.3,lz],[.13,.1,.13],P.lamp,9);
  b.ell([lx,3.42,lz],[.16,.03,.16],P.deepIce,8);
 }
 for(const fx of [-.8,.8]){
  b.box([x+fx,1.72,z+.72],[.62,.26,.24],P.wood);
  for(let i=0;i<3;i++)b.ell([x+fx-.18+i*.18,1.9,z+.72],[.1,.09,.1],i%2?P.green:P.moss,7);
  for(let i=0;i<3;i++)b.ell([x+fx-.15+i*.15,2.0,z+.75],[.05,.05,.05],i%2?P.blossom:P.lampPink,6);
 }
 b.rod([x-1.25,0,z+1.25],[x-1.25,1.55,z+1.25],.035,P.wood,5);
 b.box([x-1.25,1.44,z+1.27],[.62,.36,.045],P.silk);
 b.box([x-1.25,1.5,z+1.3],[.22,.22,.02],P.gold,[0,0,PI/4]);
 for(let i=0;i<3;i++)b.box([x-1.25,1.3-i*.08,z+1.3],[.42,.025,.012],P.darkWood);
 b.rod([x-1.4,0,z-.35],[x-1.4,1.7,z-.35],.04,P.steel,5);
 b.facet([[x-1.4,1.68,z-.35],[x-1.05,1.62,z-.2],[x-1.4,1.48,z-.35]],P.red);
 b.ell([x-1.42,.05,z-.35],[.5,.07,.6],P.stone,9);
}));
 add("cloud","radar",14,"244 · 云端雷达站：三机小型风力发电群、变桨叶片、逆变柜、地缆、拉索、警示牌与围栏",((b,P)=>{
 const x=7.8,z=3.6;
 const hs=[[z-1.35,3.0,.3],[z,4.1,1.05],[z+1.35,2.6,.65]];
 for(const [tz,h,ph] of hs){
  b.box([x,.1,tz],[.46,.2,.46],P.concrete);
  b.part(new T.CylinderGeometry(.055,.115,h,9),P.silk,[x,h/2+.2,tz]);
  b.part(new T.TorusGeometry(.118,.025,5,12),P.gold,[x,.5,tz],[PI/2,0,0]);
  b.box([x-.06,h+.25,tz],[.36,.16,.24],P.steel);
  b.part(new T.ConeGeometry(.11,.2,10),P.red,[x-.28,h+.25,tz],[0,0,PI/2]);
  b.ell([x+.18,h+.26,tz],[.075,.075,.075],P.gold,8);
  b.rod([x+.14,h+.26,tz],[x+.72,h+.26,tz],.01,P.steel,4);
  for(let i=0;i<3;i++){
   const a=ph+i*TAU/3;
   const cy=h+.26+Math.cos(a)*.45,cz=tz+Math.sin(a)*.45;
   b.box([x+.26,cy,cz],[.04,.82,.13],P.silk,[a,0,0]);
   b.ell([x+.26,h+.26+Math.cos(a)*.84,tz+Math.sin(a)*.84],[.045,.055,.07],P.red,7);
   b.ell([x+.285,cy+(i===1?.1:0),cz],[.025,.05,.03],P.gold,6);
  }
  for(const s of [-1,1]){
   b.rod([x,h*.62+.2,tz+s*.06],[x+s*1.05,0.04,tz+s*.8],.008,P.iron,4);
   b.rod([x+s*1.05,0,tz+s*.8],[x+s*1.16,0,tz+s*.88],.03,P.steel,5);
  }
  b.box([x+.28,.28,tz],[.32,.4,.26],P.steel);
  for(let i=0;i<3;i++)b.box([x+.445,.33+i*.09,tz],[.02,.045,.18],P.black);
  b.ell([x+.28,.5,tz],[.05,.05,.05],P.lampCyan,7);
 }
 b.pipe([[x+.28,.2,z-1.35],[x+.46,.12,z-.7],[x+.46,.12,z+.7],[x+.28,.2,z+1.35]],.045,P.iron,8,6);
 b.pipe([[x+.46,.12,z-.7],[x+.7,.05,z-1.8],[x+.9,.05,z-2.15]],.035,P.iron,7,5);
 b.box([x+1.02,.33,z-2.25],[.5,.5,.34],P.steel);
 b.box([x+1.02,.44,z-2.07],[.34,.16,.02],P.lampCyan);
 b.box([x+1.02,.24,z-2.07],[.3,.08,.02],P.deepRed);
 for(let i=0;i<3;i++)b.box([x+1.02,.28+i*.09,z-2.4],[.3,.03,.03],P.iron);
 b.rod([x+1.0,0,z+1.75],[x+1.0,1.35,z+1.75],.04,P.steel,5);
 b.box([x+1.0,1.25,z+1.77],[.66,.46,.05],P.silk);
 b.facet([[x+1.0,1.48,z+1.79],[x+1.0,1.3,z+1.79],[x+1.0,1.39,z+1.65]],P.red);
 for(let i=0;i<3;i++)b.box([x+1.0,1.12-i*.08,z+1.79],[.46,.025,.012],P.darkWood);
 for(const [px,pz] of [[x-.45,z-1.9],[x-.45,z+.05],[x-.45,z+1.9],[x+1.2,z+2.05],[x+1.3,z-1.4]]){
  b.rod([px,0,pz],[px,.82,pz],.032,P.steel,5);
  b.ell([px,.86,pz],[.045,.05,.045],P.gold,6);
 }
 b.pipe([[x-.45,.74,z-1.9],[x-.45,.66,z-1.2],[x-.45,.68,z-.4],[x-.45,.66,z+.5],[x-.45,.68,z+1.1],[x-.45,.74,z+1.9]],.012,P.iron,4,7);
 for(let i=0;i<3;i++)b.part(new T.ConeGeometry(.14,.36,10),P.orange,[x-.85,.17,z-1.15+i*.36]);
 b.part(new T.CylinderGeometry(.06,.05,.12,8),P.steel,[x+.55,1.2,z+.82]);
 b.box([x+1.3,.04,z+1.05],[.8,.05,.7],P.lampCyan);
 b.ell([x+1.3,.07,z+1.05],[.28,.05,.24],P.gold,9);
 for(let i=0;i<3;i++)b.box([x+1.28,.02,z+1.05-.18+i*.18],[.42,.02,.03],P.silk);
}));
 add("cloud","radar",14,"245 · 云端雷达站：光伏遮阳充电岛、三座充电桩、有线充电枪、电池柜、车位线、轮挡与指示灯柱",((b,P)=>{
 const x=2.8,z=6.2;
 b.box([x,.035,z],[3.7,.07,2.0],P.concrete);
 for(let i=0;i<3;i++)for(const s of [-1,1]){
  b.box([x-.95+i*1.05,.09,z+s*.78],[.13,.09,.17],P.iron);
  b.box([x-.5+i*1.05,.075,z+s*.45],[1.0,.03,.05],P.silk);
 }
 for(const s of [-1,1]){
  b.box([x+s*1.8,.08,z],[.08,.03,1.9],P.silk);
  b.box([x+s*1.8,.08,z],[.05,.03,1.9],P.gold);
 }
 for(const sx of [-1.35,1.35]){
  b.rod([x+sx,0,z-.55],[x+sx,2.5,z-.55],.055,P.steel,6);
  b.rod([x+sx,0,z+.55],[x+sx,2.1,z+.55],.055,P.steel,6);
  b.box([x+sx,0,z-.55],[.3,.1,.3],P.concrete);
 }
 b.box([x,2.42,z],[3.1,.07,1.5],P.glass,[0,0,.1]);
 b.box([x,2.47,z],[3.14,.06,.14],P.gold,[0,0,.1]);
 b.box([x,2.47,z-.66],[3.14,.06,.08],P.gold,[0,0,.1]);
 b.box([x,2.47,z+.66],[3.14,.06,.08],P.gold,[0,0,.1]);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)b.box([x-.95+i*1.05,2.48,z-.33+j*.66],[.04,.045,1.3],P.steel,[0,0,.1]);
 for(let i=0;i<3;i++){
  const px=x-.95+i*1.05;
  b.box([px,.77,z+.42],[.32,.96,.28],P.steel);
  b.box([px,.9,z+.15],[.32,.16,.34],P.iron);
  b.box([px,1.08,z+.28],[.23,.2,.03],P.darkStone,[-.25,0,0]);
  b.box([px,1.09,z+.29],[.19,.14,.015],P.lampCyan,[-.25,0,0]);
  b.box([px,.66,z+.57],[.25,.09,.02],P.gold);
  b.part(new T.TorusGeometry(.15,.03,5,14),P.rubber,[px,.68,z+.3],[0,PI/2,0]);
  b.pipe([[px+.05,.86,z+.3],[px+.24,.8,z+.5],[px+.1,.56,z+.62],[px-.15,.58,z+.66]],.028,P.rubber,7,5);
  b.box([px-.15,.56,z+.66],[.16,.13,.1],P.deepIce);
  b.rod([px-.19,.5,z+.58],[px-.26,.28,z+.48],.018,P.steel,4);
  b.box([px,.13,z+.35],[.76,.06,.16],P.steel);
  b.box([px,.48,z+.55],[.7,.09,.04],P.gold);
 }
 b.box([x+1.55,.55,z-.55],[.52,.85,.36],P.steel);
 b.box([x+1.55,.72,z-.36],[.36,.2,.02],P.lampCyan);
 for(let i=0;i<4;i++)b.box([x+1.55,.3+i*.13,z-.75],[.38,.04,.02],P.black);
 b.box([x+1.3,.05,z-.8],[.3,.04,.18],P.deepRed);
 b.box([x+1.3,.09,z-.8],[.18,.02,.08],P.silk);
 for(let i=0;i<3;i++){
  const bz=z-.55+i*.5;
  b.part(new T.CylinderGeometry(.09,.1,.66,10),P.steel,[x-1.78,.33,bz]);
  b.ell([x-1.78,.7,bz],[.1,.06,.1],P.lampCyan,8);
  b.part(new T.TorusGeometry(.08,.018,5,12),P.iron,[x-1.78,.52,bz],[PI/2,0,0]);
 }
 b.box([x+.15,.46,z-1.0],[1.5,.08,.36],P.paleWood);
 for(const s of [-.6,.6])b.rod([x+.15+s,.04,z-1.0],[x+.15+s,.43,z-1.0],.035,P.darkWood,5);
 b.box([x+.15,.54,z-1.0],[1.4,.05,.3],P.wood,[0,0,0]);b.box([x+.15,.64,z-1.0],[1.4,.04,.1],P.wood,[.4,0,0]);
 b.rod([x+1.6,0,z+.95],[x+1.6,1.55,z+.95],.035,P.steel,5);
 b.box([x+1.6,1.44,z+.97],[.7,.42,.045],P.silk);
 b.ell([x+1.5,1.45,z+1.0],[.12,.12,.02],P.lampCyan,8);
 b.box([x+1.62,1.3,z+1.0],[.4,.035,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.13,.1,.28,10),P.wood,[x+1.6,.15,z-1.15]);
 b.rod([x+1.6,.3,z-1.15],[x+1.6,.7,z-1.15],.015,P.green,4);
 b.ell([x+1.6,.74,z-1.15],[.1,.07,.1],P.green,7);
 for(let i=0;i<3;i++)b.ell([x+1.6+(i-1)*.06,.82,z-1.15],[.045,.045,.045],P.lampPink,6);
}));
 add("cloud","radar",14,"246 · 云端雷达站：天文观测穹顶、开合天窗、折射望远镜、控制台、爬梯、星图牌、观星椅与红灯",((b,P)=>{
 const x=-2.8,z=6.2;
 b.part(new T.CylinderGeometry(.95,.98,.85,18),P.concrete,[x,.425,z]);
 b.part(new T.TorusGeometry(.96,.045,5,20),P.steel,[x,.86,z],[PI/2,0,0]);
 b.part(new T.SphereGeometry(.94,18,9,0,TAU,0,PI/2),P.steel,[x,.86,z]);
 b.box([x+.0,1.63,z-.05],[.3,.06,.62],P.darkStone,[.45,0,0]);
 b.box([x,1.32,z-.85],[.3,.54,.06],P.darkStone,[-.25,0,0]);
 for(const s of [-1,1])b.box([x+s*.2,1.62,z-.4],[.06,.06,.8],P.steel,[.5,0,0]);
 b.rod([x+.02,1.5,z-.4],[x+.02,2.14,z-1.02],.1,P.gold,12);
 b.part(new T.CylinderGeometry(.1,.1,.2,12),P.darkStone,[x+.02,2.17,z-1.06],[.9,0,0]);
 b.rod([x+.02,2.12,z-.97],[x+.02,1.92,z-.72],.085,P.gold,10);
 b.part(new T.TorusGeometry(.12,.03,5,14),P.gold,[x+.02,2.13,z-1.0],[.55,0,0]);
 b.ell([x+.02,2.16,z-1.04],[.09,.06,.09],P.deepIce,9);
 b.rod([x+.22,1.75,z-.56],[x+.22,2.08,z-.9],.05,P.steel,8);
 b.box([x-.25,1.7,z-.5],[.16,.06,.18],P.darkWood);
 for(let i=0;i<3;i++)b.box([x-.55+i*.55,.08,z+.99],[.48,.08,.3],P.lightStone);
 b.box([x,.47,z+.98],[.6,.9,.08],P.steel);
 b.ell([x,.96,z+.98],[.32,.12,.1],P.steel,10);
 b.rod([x+.22,.68,z+1.03],[x+.22,.68,z+1.15],.03,P.gold,5);
 b.ell([x+.22,.68,z+1.17],[.04,.04,.035],P.gold,6);
 for(const [sx,sz] of [[-1,1],[1,1],[-1,-1],[1,-1]]){
  b.rod([x+sx*.78,0,z+sz*.78],[x+sx*.78,.86,z+sz*.78],.035,P.steel,5);
  b.ell([x+sx*.78,.92,z+sz*.78],[.055,.06,.055],P.lampRed,7);
 }
 for(let i=0;i<3;i++){
  b.rod([x+.55+i*.16,1.0,z+.35-i*.1],[x+.55+i*.16,1.4,z+.35-i*.1],.02,P.steel,4);
 }
 b.box([x+.78,1.05,z+.55],[.46,.32,.05],P.silk,[0,-.6,0]);
 for(let i=0;i<3;i++)b.ell([x+.78,1.18-i*.09,z+.55+(i-1)*.06],[.07,.07,.02],i%2?P.gold:P.lampCyan,7);
 b.rod([x+.78,0,z+.55],[x+.78,.95,z+.55],.04,P.wood,5);
 for(const [sx,sz] of [[-1.5,1.15],[1.2,1.45]]){
  b.box([x+sx,.45,z+sz],[.55,.06,.48],P.wood,[0,sx*.4,0]);
  b.box([x+sx,1.05,z+sz+.2],[.55,.62,.06],P.wood,[.28,sx*.4,0]);
  b.box([x+sx,1.05,z+sz+.24],[.48,.5,.05],P.blossomDeep,[.28,sx*.4,0]);
  for(const sx2 of [-.22,.22])for(const sz2 of [-.16,.16])b.rod([x+sx+sx2,0,z+sz+sz2],[x+sx+sx2,.43,z+sz+sz2],.025,P.darkWood,5);
 }
 b.rod([x-1.35,0,z+.95],[x-1.35,1.65,z+.95],.04,P.steel,5);
 b.box([x-1.35,1.5,z+.97],[.75,.5,.05],P.silk);
 for(let i=0;i<4;i++)b.ell([x-1.55+i*.14,1.58,z+1.0],[.045,.045,.02],i%2?P.gold:P.lampCyan,6);
 b.rod([x-1.55,1.44,z+1.0],[x-1.4,1.65,z+1.0],.01,P.gold,4);
 b.box([x-1.35,1.2,z+1.0],[.44,.04,.015],P.darkWood);
 b.part(new T.CylinderGeometry(.2,.23,.44,12),P.wood,[x+1.55,.22,z+.75]);
 for(let i=0;i<3;i++)b.ell([x+1.5+i*.06,.5,z+.75],[.12,.13,.1],P.green,7);
 b.rod([x+1.55,.58,z+.75],[x+1.55,1.0,z+.75],.02,P.green,4);
 b.ell([x+1.55,1.06,z+.75],[.14,.12,.14],P.lampCyan,8);
}));
 add("cloud","radar",14,"247 · 云端雷达站：登山口导览牌、路线图、指北针、急救箱、饮水台、分类垃圾桶、长椅与路灯",((b,P)=>{
 const x=6.4,z=1.2;
 for(const dx of [-.68,.68]){
  b.rod([x+dx,0,z-.3],[x+dx,2.25,z-.3],.06,P.wood,6);
  b.box([x+dx,.08,z-.3],[.26,.16,.26],P.concrete);
 }
 b.box([x,2.28,z-.3],[1.8,.1,.85],P.darkWood,[.16,0,0]);
 b.box([x,1.62,z-.28],[1.5,.98,.06],P.silk);
 b.box([x,1.62,z-.25],[1.38,.84,.025],P.paleWood);
 b.pipe([[x-.6,1.35,z-.22],[x-.35,1.78,z-.22],[x+.05,1.5,z-.22],[x+.3,1.95,z-.22],[x+.62,1.7,z-.22]],.035,P.red,6,6);
 b.pipe([[x-.6,1.55,z-.2],[x-.1,1.65,z-.2],[x+.2,1.42,z-.2],[x+.6,1.8,z-.2]],.028,P.green,6,5);
 for(const [px,py] of [[-.4,1.36],[-.1,1.6],[.3,1.95],[.58,1.7]]){
  b.ell([x+px,py,z-.18],[.055,.055,.025],P.lampCyan,7);
  b.part(new T.CylinderGeometry(.045,.05,.09,6),P.red,[x+px,py+.076,z-.18]);
 }
 b.box([x,1.62,z-.2],[.76,.26,.025],P.lampCyan,[0,0,0]);
 b.part(new T.TorusGeometry(.17,.025,5,14),P.gold,[x+.38,2.04,z-.2]);
 b.box([x+.38,2.04,z-.22],[.02,.18,.02],P.red,[0,0,.3]);
 b.box([x+.38,2.04,z-.22],[.02,.12,.02],P.darkWood,[0,0,-.9]);
 for(const dx of [-.38,.72])b.rod([x+dx,0,z-.3],[x+dx,1.58,z-.3],.035,P.wood,5);
 b.box([x+.17,1.72,z+.45],[1.1,.06,.3],P.paleWood,[.12,0,0]);
 for(const dx of [-.3,.3])for(const dz of [-.1,.1])b.rod([x+.17+dx,0,z+.45+dz],[x+.17+dx,1.68,z+.45+dz],.028,P.darkWood,5);
 for(let i=0;i<5;i++)b.box([x-.28+i*.22,1.66,z+.24-i*.025],[.16,.42,.035],P.iron,[.15,0,0]);
 for(let i=0;i<5;i++)b.box([x-.28+i*.22,1.66,z+.22-i*.025],[.12,.3,.02],P.silk,[.15,0,0]);
 b.box([x-.3,1.29,z+.84],[.62,.3,.3],P.orange);
 b.box([x-.3,1.29,z+1.0],[.34,.18,.03],P.silk);
 b.box([x-.3,1.3,z+1.02],[.06,.14,.015],P.red);b.box([x-.3,1.3,z+1.03],[.18,.05,.015],P.red);
 b.rod([x-.3,0,z+.85],[x-.3,1.14,z+.85],.035,P.steel,5);
 b.box([x+.15,1.38,z+1.02],[.42,.06,.3],P.steel);
 for(let i=0;i<3;i++)b.box([x+.0+i*.14,1.44,z+1.02],[.03,.05,.08],P.gold,[0,0,i===1?.3:0]);
 b.box([x+.15,.63,z+.92],[.52,.75,.36],P.steel);
 b.box([x+.15,.92,z+1.11],[.25,.24,.02],P.lampCyan);
 b.pipe([[x+.15,.72,z+1.11],[x+.1,.4,z+1.05],[x+.32,.35,z+1.08],[x+.15,.3,z+.92]],.025,P.steel,7,5);
 b.box([x+.15,.15,z+.92],[.6,.12,.44],P.darkStone);
 b.box([x-.85,.3,z+.92],[.48,.5,.42],P.green);
 b.ell([x-.85,.58,z+.92],[.24,.07,.2],P.darkStone,9);
 b.box([x-.85,.35,z+1.14],[.26,.2,.02],P.silk);
 b.box([x-.85,.35,z+1.16],[.1,.1,.012],P.green);
 b.box([x-.35,.28,z+.92],[.42,.46,.4],P.steel);
 b.ell([x-.35,.53,z+.92],[.21,.06,.18],P.darkStone,9);
 b.box([x-.35,.32,z+1.13],[.22,.18,.02],P.lampCyan);
 b.rod([x+1.25,0,z+1.1],[x+1.25,2.3,z+1.1],.045,P.steel,6);
 b.box([x+1.25,2.32,z+1.1],[.42,.1,.42],P.iron);
 b.ell([x+1.25,2.42,z+1.1],[.15,.06,.15],P.lamp,9);
 b.ell([x+1.25,2.54,z+1.1],[.09,.08,.09],P.lampCyan,8);
 for(let i=0;i<3;i++){
  b.rod([x-.95+i*.3,0,z-1.15],[x-.95+i*.3,.55,z-1.15],.04,P.wood,5);
  b.ell([x-.95+i*.3,.58,z-1.15],[.06,.06,.06],P.gold,6);
  b.box([x-.95+i*.3,.42,z-1.15],[.24,.38,.09],P.silk);
 }
 b.box([x+.55,.46,z+.3],[.86,.06,.3],P.paleWood);
 for(const dx of [-.33,.33])b.rod([x+.55+dx,0,z+.3],[x+.55+dx,.44,z+.3],.03,P.darkWood,5);
 b.box([x+.55,.47,z+.3],[.8,.05,.25],P.lampCyan);
 b.part(new T.CylinderGeometry(.1,.08,.24,9),P.wood,[x+.0,.22,z-1.05]);
 b.ell([x,.48,z-1.05],[.13,.13,.13],P.green,7);
}));
 add("cloud","radar",14,"248 · 云端雷达站：山地小缆车、上下站台、钢塔、滑轮组、双层钢索、吊厢、售票亭与警示灯",((b,P)=>{
 const sx=-8.6,sz=5.2,px=-12.6,pz=5.2;
 b.box([sx,.08,sz],[2.4,.16,2.0],P.concrete);
 for(const dx of [-.95,.95])for(const dz of [-.7,.7]){
  b.rod([sx+dx,.16,sz+dz],[sx+dx,3.0,sz+dz],.06,P.steel,6);
  b.box([sx+dx,.16,sz+dz],[.3,.14,.3],P.stone);
 }
 b.box([sx,3.06,sz],[2.3,.1,1.85],P.barnRed);
 b.box([sx,3.13,sz],[2.34,.04,.5],P.silk);
 for(let i=0;i<4;i++)b.box([sx-.9+i*.6,3.14,sz],[.16,.035,1.84],P.darkStone);
 for(const dz of [-.26,.26]){
  b.part(new T.TorusGeometry(.3,.07,6,18),P.darkWood,[sx-.55,2.78,sz+dz],[0,PI/2,0]);
  b.part(new T.TorusGeometry(.3,.07,6,18),P.darkWood,[sx-.85,2.78,sz+dz],[0,PI/2,0]);
  b.ell([sx-.7,2.78,sz+dz],[.07,.07,.07],P.gold,7);
 }
 b.rod([sx-.9,2.78,sz-.28],[sx-.9,2.78,sz+.28],.035,P.steel,5);
 b.rod([sx-1.0,2.83,sz],[sx-1.0,3.0,sz],.025,P.steel,5);
 b.box([sx,.55,sz],[2.05,.1,1.7],P.paleWood);
 for(const dz of [-.75,.75]){b.box([sx,.55,sz+dz],[2.05,.07,.05],P.darkWood);}
 for(const dx of [-1,1])b.box([sx+dx*1.0,.55,sz],[.05,.07,1.7],P.darkWood);
 for(const dx of [-.95,-.3,.3,.95])b.rod([sx+dx,.6,sz-.75],[sx+dx,1.12,sz-.75],.03,P.steel,5);
 for(const dx of [-.95,.95])for(const dz of [-.75,.75])b.rod([sx+dx,.6,sz+dz],[sx+dx,1.12,sz+dz],.03,P.steel,5);
 b.rod([sx-.95,1.1,sz-.75],[sx+.95,1.1,sz-.75],.03,P.wood,5);
 b.rod([sx+.3,1.1,sz-.75],[sx+.3,1.1,sz+.75],.025,P.wood,5);
 for(let i=0;i<3;i++)b.box([sx-.2,.17+i*.16,sz+.9],[1.15,.16,.3],P.lightStone);
 b.box([sx-.45,.25,sz+.18],[.55,.42,.42],P.steel);
 b.box([sx-.45,.36,sz+.4],[.4,.22,.03],P.lampCyan);
 b.box([sx-.45,.72,sz+.18],[.66,.07,.5],P.red);
 b.box([sx+.6,.3,sz+.15],[.42,.46,.36],P.wood);
 b.box([sx+.6,.54,sz+.15],[.44,.05,.38],P.gold);
 b.rod([sx+.6,0,sz+.15],[sx+.6,.3,sz+.15],.035,P.steel,5);
 b.rod([sx+.98,0,sz-.6],[sx+.98,1.7,sz-.6],.04,P.steel,5);
 b.box([sx+.98,1.62,sz-.58],[.72,.46,.05],P.silk);
 b.ell([sx+.98,1.62,sz-.55],[.15,.14,.02],P.barnRed,8);
 b.ell([sx+.98,1.16,sz-.58],[.085,.11,.085],P.lamp,8);
 b.rod([sx+.98,1.68,sz-.6],[sx+.98,2.0,sz-.6],.022,P.steel,5);b.ell([sx+.98,2.04,sz-.6],[.08,.08,.08],P.lampRed,8);
 for(let i=0;i<4;i++){
  b.box([sx+.45,.95,sz-.85+i*.22],[.36,.03,.03],P.steel);
  b.rod([sx+.63,.8,sz-.85+i*.22],[sx+.63,1.1,sz-.85+i*.22],.022,P.steel,5);
 }
 for(const dx of [-.6,.15,.9]){
  b.rod([sx+dx,0,sz-1.0],[sx+dx,.9,sz-1.0],.035,P.steel,5);
  b.ell([sx+dx,.93,sz-1.0],[.05,.05,.05],P.gold,6);
  b.rod([sx+dx,.84,sz-1.0],[sx+dx+.25,.74,sz-1.0],.018,P.wood,4);
 }
 b.pipe([[sx-.55,2.88,sz-.26],[sx-2.2,3.9,sz-.26],[px-.42,5.45,sz-.24]],.028,P.steel,7,7);
 b.pipe([[sx-.85,2.88,sz+.26],[sx-2.2,3.9,sz+.26],[px-.82,5.45,sz+.24]],.028,P.steel,7,7);
 b.pipe([[sx-.55,2.82,sz-.26],[sx-2.2,3.82,sz-.26],[px-.42,5.39,sz-.24]],.022,P.straw,6,7);
 b.pipe([[sx-.85,2.82,sz+.26],[sx-2.2,3.82,sz+.26],[px-.82,5.39,sz+.24]],.022,P.straw,6,7);
 for(const dx of [-.6,.6]){
  b.box([px+dx,.1,pz],[.5,.2,.62],P.concrete);
  b.rod([px+dx,0,pz-.5],[px+dx*.3,5.6,pz-.2],.075,P.steel,7);
  b.rod([px+dx,0,pz+.5],[px+dx*.3,5.6,pz+.2],.075,P.steel,7);
 }
 for(let i=0;i<4;i++){
  const y=.8+i*1.15,s=.62-(y/5.6)*.34;
  b.rod([px-s,y,pz-s*.33],[px+s,y+1.2,pz+s*.33],.03,P.iron,5);
  b.rod([px+s,y,pz-s*.33],[px-s,y+1.2,pz+s*.33],.03,P.iron,5);
  b.rod([px-s*.7,y,pz-.35],[px+s*.7,y,pz+.35],.025,P.iron,5);
 }
 b.box([px,5.68,pz],[1.25,.12,.56],P.steel);
 for(const dz of [-.24,.24]){
  b.part(new T.TorusGeometry(.3,.065,6,18),P.darkWood,[px-.35,5.5,pz+dz],[0,PI/2,0]);
  b.part(new T.TorusGeometry(.3,.065,6,18),P.darkWood,[px+.4,5.5,pz+dz],[0,PI/2,0]);
 }
 b.rod([px+.02,5.5,pz-.35],[px+.02,5.5,pz+.35],.04,P.steel,5);
 b.ell([px,5.86,pz],[.07,.1,.07],P.lampRed,8);
 b.rod([px-.25,0,pz+.25],[px-.25,5.0,pz+.25],.035,P.steel,5);
 for(let i=0;i<9;i++)b.box([px-.25,.5+i*.5,pz+.3],[.28,.025,.05],P.steel);
 b.rod([sx-1.1,0,sz-.7],[sx-1.1,1.6,sz-.7],.035,P.steel,5);
 b.box([sx-1.1,1.5,sz-.7],[.68,.42,.05],P.silk);
 b.box([sx-1.1,1.52,sz-.67],[.4,.26,.03],P.barnRed);
 const cx=-10.65,cz=sz,cy=4.32;
 b.box([cx,cy-.04,cz],[.42,.14,.26],P.steel);
 b.box([cx,cy-.04,cz],[.24,.2,.34],P.gold);
 for(const s of [-1,1]){
  b.rod([cx+s*.2,cy-.06,cz],[cx+s*.26,2.95,cz],.03,P.steel,6);
  b.rod([cx+s*.2,cy-.06,cz+.2],[cx+s*.26,2.95,cz+.2],.02,P.steel,5);
 }
 b.box([cx,2.42,cz],[.95,1.08,1.1],P.silk);
 b.box([cx,2.42,cz],[.99,.09,1.14],P.barnRed);
 b.box([cx,2.42,cz],[.99,.12,1.14],P.gold);
 for(const s of [-1,1])b.box([cx+s*.49,2.62,cz],[.03,.42,.76],P.glass);
 for(const s of [-1,1])b.box([cx,2.62,cz+s*.56],[.68,.42,.03],P.glass);
 b.box([cx,2.62,cz-.57],[.68,.06,.028],P.gold);
 b.box([cx,2.98,cz],[1.05,.1,1.2],P.darkStone);
 b.rod([cx,3.02,cz],[cx,3.18,cz],.02,P.steel,5);
 b.ell([cx,3.2,cz],[.07,.07,.07],P.lampCyan,8);
 b.box([cx,2.62,cz+.59],[.32,.72,.025],P.darkWood);
 b.box([cx-.06,2.7,cz+.605],[.06,.1,.02],P.gold);
 b.box([cx-.31,2.58,cz],[.03,.86,.03],P.darkStone);
 b.box([cx+.31,2.58,cz],[.03,.86,.03],P.darkStone);
 b.box([cx,2.1,cz],[.98,.1,1.12],P.steel);
 b.box([cx,3.22,cz],[.42,.08,.48],P.steel);
 b.ell([cx,3.3,cz],[.09,.06,.09],P.lamp,8);
 for(let i=0;i<2;i++)b.box([cx,.35+i*.28,sz+.45],[.46,.28,.3],P.paleWood);
 b.ell([cx,.68,sz+.45],[.16,.06,.16],P.straw,8);
}));
 add("snow","chalet",14,"249 · 雪谷木屋：砖石面包窑、圆顶炉膛、烟囱雪帽、烘焙面台、面包篮、木铲、柴堆与招牌",((b,P)=>{
 const x=7.4,z=.8;
 b.box([x,.3,z],[1.5,.6,1.25],P.sandDark);
 for(let i=0;i<3;i++)b.box([x,.14+i*.16,z+.63],[1.5,.025,.03],P.darkStone);
 for(let i=0;i<4;i++)b.box([x-.54+i*.36,.3,z-.64],[.03,.56,.04],P.stone);
 b.ell([x,.9,z],[.66,.52,.6],P.sandDark,14);
 b.box([x,.92,z+.55],[.36,.38,.1],P.black);
 b.ell([x,.88,z+.6],[.17,.13,.04],P.lampLava,9);
 b.ell([x,.86,z+.61],[.08,.07,.03],P.lamp,7);
 for(let i=0;i<5;i++)b.box([x-.22+i*.11,.94+Math.cos((i-2)*.5)*.22,z+.6],[.1,.1,.08],i%2?P.orange:P.sand);
 b.ell([x,.92,z-.62],[.5,.3,.28],P.sandDark,10);
 b.rod([x-.28,1.32,z-.15],[x-.28,1.95,z-.15],.09,P.iron,8);
 b.ell([x-.28,1.98,z-.15],[.14,.07,.14],P.iron,9);
 b.ell([x-.28,2.05,z-.15],[.15,.05,.15],P.snow,9);
 for(let i=0;i<2;i++)b.ell([x-.35,2.25+i*.28,z-.2],[.1,.13,.1],P.silk,8);
 b.box([x+.1,.76,z-1.12],[1.35,.07,.52],P.paleWood);
 for(const dx of [-.55,.55])for(const dz of [-.18,.18])b.rod([x+.1+dx,.03,z-1.12+dz],[x+.1+dx,.73,z-1.12+dz],.035,P.darkWood,5);
 for(let i=0;i<3;i++)b.ell([x-.25+i*.26,.85,z-1.12],[.115,.08,.115],P.silk,9);
 b.rod([x-.42,.88,z-1.16],[x+.32,.88,z-1.1],.028,P.darkWood,5);
 b.box([x+.42,.95,z-1.16],[.28,.3,.18],P.silk);
 b.ell([x+.42,1.13,z-1.16],[.15,.07,.11],P.gold,9);
 b.box([x+.08,.9,z-1.3],[.32,.14,.2],P.wood);
 for(let i=0;i<3;i++)b.ell([x+.0+i*.1,.98,z-1.3],[.075,.05,.075],P.gold,7);
 b.rod([x-.85,.82,z-1.05],[x-.7,1.72,z-.98],.026,P.wood,5);
 b.box([x-.69,1.76,z-.97],[.26,.34,.035],P.paleWood);
 b.rod([x-.85,.82,z-1.05],[x-.98,.55,z-.95],.018,P.gold,4);
 b.box([x-.6,.97,z-1.16],[.3,.36,.02],P.darkWood);
 for(let i=0;i<3;i++)b.box([x-.6,1.06-i*.08,z-1.13],[.22,.025,.012],P.silk);
 b.rod([x-.75,0,z-1.3],[x-.75,1.95,z-1.3],.045,P.wood,5);
 b.box([x-.75,1.82,z-1.3],[.7,.46,.05],P.silk);
 b.ell([x-.75,1.83,z-1.27],[.17,.14,.02],P.gold,9);
 b.box([x-.75,1.64,z-1.27],[.32,.03,.012],P.darkWood);
 for(let i=0;i<4;i++){
  b.rod([x+1.05+i*.05,.04,z-.7+i*.06],[x+.95+i*.03,.5,z-.55+i*.08],.055,P.darkWood,6);
  b.ell([x+1.05+i*.05,.07,z-.7+i*.06],[.07,.06,.07],P.snow,6);
 }
 b.ell([x+1.15,.06,z+.9],[.6,.09,.42],P.snow,10);
 b.ell([x-.75,.06,z+.9],[.5,.08,.35],P.snow,10);
 b.part(new T.CylinderGeometry(.14,.11,.26,10),P.steel,[x+1.15,.26,z+.35]);
 b.rod([x+1.15,.38,z+.35],[x+1.15,.65,z+.35],.02,P.steel,4);
 b.ell([x+1.15,.27,z+.35],[.14,.02,.14],P.water,8);
 b.rod([x-.82,0,z+.9],[x-.82,1.55,z+.9],.04,P.wood,5);
 b.ell([x-.82,1.63,z+.9],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x-.82,1.74,z+.9]);
 b.box([x+.15,.45,z+.92],[1.0,.06,.36],P.wood);
 for(const dx of [-.38,.38])for(const dz of [-.12,.12])b.rod([x+.15+dx,.02,z+.92+dz],[x+.15+dx,.42,z+.92+dz],.03,P.darkWood,5);
 for(let i=0;i<3;i++)b.ell([x+.15+(i-1)*.25,.5,z+.92],[.13,.05,.1],i%2?P.gold:P.sand,8);
 b.part(new T.CylinderGeometry(.16,.2,.32,10),P.wood,[x-.1,.18,z+.35]);
 b.ell([x-.1,.35,z+.35],[.16,.03,.16],P.snow,8);
}));
 add("snow","chalet",14,"250 · 雪谷木屋：雪顶木工坊、原木墙、锯木架、木料堆、工具墙、工作台、木屑、斧头、工具箱与雪堆",((b,P)=>{
 const x=-7.4,z=-3.0;
 for(const dx of [-1.05,1.05])for(const dz of [-.85,.85]){
  b.rod([x+dx,0,z+dz],[x+dx,2.05,z+dz],.085,P.wood,7);
  b.ell([x+dx,2.08,z+dz],[.1,.07,.1],P.snow,8);
 }
 for(let i=0;i<3;i++)b.rod([x-1.05,.45+i*.72,z-.85],[x+1.05,.45+i*.72,z-.85],.06,P.wood,6);
 b.box([x,1.95,z],[2.35,.08,2.0],P.darkWood,[0,0,.1]);
 b.box([x+.06,2.06,z],[2.4,.08,2.05],P.snow,[0,0,.1]);
 b.ell([x,2.13,z],[.55,.09,.4],P.snow,10);
 for(let i=0;i<4;i++)b.ell([x-.85+i*.55,2.16,z+.6],[.75,.08,.24],P.snow,9);
 for(const dx of [-.85,.85])b.rod([x+dx,1.98,z+.2],[x+dx,1.7,z+.5],.04,P.darkWood,5);
 b.box([x,1.16,z-.86],[1.86,1.35,.06],P.paleWood);
 for(let i=0;i<4;i++)b.box([x,.62+i*.34,z-.9],[1.86,.03,.03],P.wood);
 b.box([x,.96,z-.82],[1.6,.72,.04],P.paleWood);
 for(let i=0;i<3;i++)b.box([x-.5+i*.5,1.3,z-.76],[.04,.5,.06],P.darkWood);
 b.rod([x-.6,1.4,z-.75],[x-.6,.75,z-.75],.03,P.darkWood,5);
 b.box([x-.6,.68,z-.75],[.18,.24,.06],P.steel);
 b.rod([x-.6,1.38,z-.72],[x-.42,1.38,z-.72],.04,P.wood,5);b.rod([x-.42,1.38,z-.72],[x-.42,1.15,z-.72],.04,P.wood,5);
 for(let i=0;i<3;i++){
  const tx=x-.1+i*.3;
  b.rod([tx,1.45,z-.76],[tx,1.05,z-.76],.028,P.wood,5);
  b.box([tx,1.2,z-.74],[.2,.05,.03],P.steel);
  b.box([tx,1.02,z-.74],[.18,.22,.04],P.steel,[0,0,i%2?.2:-.15]);
 }
 b.box([x+.55,1.34,z-.74],[.26,.2,.05],P.straw);
 b.ell([x+.55,1.34,z-.7],[.09,.11,.03],P.darkWood,8);
 b.box([x+.1,.82,z+.1],[1.0,.08,.68],P.paleWood);
 for(const dx of [-.42,.42])for(const dz of [-.26,.26])b.rod([x+.1+dx,.02,z+.1+dz],[x+.1+dx,.78,z+.1+dz],.04,P.darkWood,5);
 b.box([x-.25,.9,z+.1],[.28,.14,.22],P.steel);
 b.box([x-.25,.98,z+.1],[.16,.05,.16],P.iron);
 b.rod([x-.25,.94,z+.3],[x-.25,.94,z+.48],.025,P.wood,5);
 b.rod([x+.25,.88,z+.1],[x+.55,.9,z+.22],.026,P.wood,5);
 b.box([x+.57,.92,z+.23],[.3,.11,.08],P.steel);
 for(let i=0;i<5;i++)b.ell([x-.05+i*.07,.87,z-.25+i%2*.1],[.045,.02,.045],P.paleWood,6);
 const sx=x+.75,sz=z+.45;
 b.rod([sx-.45,0,sz],[sx,1.05,sz],.055,P.wood,6);b.rod([sx+.45,0,sz],[sx,1.05,sz],.055,P.wood,6);
 b.rod([sx-.35,0,sz+.35],[sx,1.05,sz+.1],.05,P.wood,6);b.rod([sx+.35,0,sz+.35],[sx,1.05,sz+.1],.05,P.wood,6);
 b.rod([sx,1.03,sz-.3],[sx,1.03,sz+.35],.05,P.wood,6);
 b.rod([sx-.8,1.02,sz+.15],[sx+.8,1.02,sz+.15],.16,P.darkWood,9);
 b.ell([sx-.82,1.02,sz+.15],[.16,.17,.17],P.paleWood,9);
 b.ell([sx+.82,1.02,sz+.15],[.16,.17,.17],P.paleWood,9);
 b.ell([sx,1.18,sz+.15],[.45,.07,.18],P.snow,9);
 b.rod([sx+.9,.8,sz+.15],[sx+.9,1.02,sz+.15],.03,P.steel,5);
 b.box([sx+.92,1.04,sz+.15],[.24,.035,.16],P.steel);
 for(let i=0;i<4;i++){
  b.rod([x-1.25,.12+i*.16,z+.2],[x-.85,.12+i*.16,z+.95],.105,P.wood,8);
  b.ell([x-1.25,.12+i*.16,z+.2],[.105,.105,.105],P.paleWood,8);
  b.ell([x-.95,.27+i*.16,z+.68],[.35,.04,.18],P.snow,7);
 }
 const stx=x-1.15,stz=z+.35;
 b.part(new T.CylinderGeometry(.22,.27,.42,10),P.darkWood,[stx,.21,stz]);
 b.box([stx,1.42,stz],[.3,.1,.24],P.steel,[0,0,.2]);
 b.rod([stx,1.42,stz],[stx-.05,2.05,stz],.035,P.wood,5);
 b.box([stx-.08,2.07,stz],[.14,.36,.05],P.steel,[0,0,.2]);
 b.rod([stx,2.05,stz],[stx-.35,2.22,stz],.035,P.wood,5);
 b.ell([stx+.1,.45,stz+.1],[.28,.05,.24],P.snow,8);
 b.box([x+.05,.34,z+.78],[.7,.38,.36],P.red);
 b.box([x+.05,.56,z+.78],[.74,.06,.4],P.gold);
 b.rod([x+.05,.5,z+.78],[x+.05,.72,z+.78],.03,P.darkWood,5);
 b.rod([x+.05,.74,z+.78],[x+.24,.78,z+.78],.025,P.darkWood,5);
 for(let i=0;i<4;i++)b.ell([x-.2+i*.16,.1,z+1.18-i%2*.1],[.42,.1,.34],P.snow,9);
 b.rod([x-1.0,0,z-1.15],[x-1.0,1.45,z-1.15],.04,P.wood,5);
 b.ell([x-1.0,1.53,z-1.15],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x-1.0,1.64,z-1.15]);
 b.box([x-1.0,1.38,z-1.12],[.62,.4,.045],P.silk);
 b.rod([x-1.16,1.4,z-1.09],[x-.92,1.62,z-1.09],.025,P.steel,5);
 b.rod([x-.92,1.4,z-1.09],[x-1.16,1.62,z-1.09],.025,P.steel,5);
 b.rod([x-.8,1.4,z-1.09],[x-.66,1.62,z-1.09],.02,P.steel,5);
}));
 add("snow","chalet",14,"251 · 雪谷木屋：雪地木制瞭望塔、四坡雪顶、围栏、爬梯、探照灯、旗杆、望远镜、长椅与警示牌",((b,P)=>{
 const x=7.4,z=-3.6;
 b.box([x,.1,z],[2.0,.2,2.0],P.darkStone);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.box([x+sx*.82,.12,z+sz*.82],[.4,.18,.4],P.stone);
  b.rod([x+sx*.82,.2,z+sz*.82],[x+sx*.5,4.0,z+sz*.5],.075,P.wood,6);
 }
 for(let i=0;i<3;i++){
  const y=.7+i*1.15,s=.82-(y/4)*.32;
  for(const sz of [-1,1]){
   b.rod([x-s*.95,y,z+sz*s],[x+s*.95,y+1.05,z+sz*s],.035,P.darkWood,5);
   b.rod([x+s*.95,y,z+sz*s],[x-s*.95,y+1.05,z+sz*s],.035,P.darkWood,5);
   b.rod([x-s,y,z+sz*s],[x+s,y,z+sz*s],.045,P.wood,5);
  }
  for(const sx of [-1,1])b.rod([x+sx*s,y,z-s],[x+sx*s,y,z+s],.03,P.darkWood,5);
 }
 b.box([x,4.1,z],[1.75,.12,1.75],P.paleWood);
 for(let i=0;i<5;i++)b.box([x,4.17,z-.64+i*.32],[1.7,.025,.03],P.wood);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([x+sx*.78,4.14,z+sz*.78],[x+sx*.78,5.02,z+sz*.78],.035,P.darkWood,5);
 for(const sx of [-1,1]){b.rod([x+sx*.78,4.98,z-.78],[x+sx*.78,4.98,z+.78],.035,P.wood,5);b.rod([x+sx*.78,4.58,z-.78],[x+sx*.78,4.58,z+.78],.026,P.wood,5);}
 for(const sz of [-1,1]){b.rod([x-.78,4.98,z+sz*.78],[x+.78,4.98,z+sz*.78],.035,P.wood,5);b.rod([x-.78,4.58,z+sz*.78],[x+.78,4.58,z+sz*.78],.026,P.wood,5);}
 b.ell([x-.78,4.96,z+.78],[.3,.09,.3],P.snow,9);b.ell([x+.78,4.96,z+.78],[.3,.09,.3],P.snow,9);
 for(const sx of [-1,1])for(const sz of [-1,1])b.rod([x+sx*.72,4.12,z+sz*.72],[x+sx*.68,6.28,z+sz*.68],.055,P.wood,6);
 b.facet([[x-1.02,6.26,z+.92],[x+1.02,6.26,z+.92],[x+.36,6.82,z],[x-.36,6.82,z]],P.barnRed);
 b.facet([[x+1.02,6.26,z-.92],[x-1.02,6.26,z-.92],[x-.36,6.82,z],[x+.36,6.82,z]],P.barnRed);
 b.facet([[x-1.02,6.26,z-.92],[x-1.02,6.26,z+.92],[x-.36,6.82,z]],P.barnRed);
 b.facet([[x+1.02,6.26,z+.92],[x+1.02,6.26,z-.92],[x+.36,6.82,z]],P.barnRed);
 b.box([x,6.86,z],[.8,.08,.12],P.darkWood);
 b.ell([x-.45,6.88,z+.4],[.42,.12,.36],P.snow,9);
 b.ell([x+.3,6.95,z-.25],[.35,.1,.35],P.snow,9);
 b.box([x-.88,6.42,z],[.16,.05,1.7],P.snow,[0,0,.26]);
 b.rod([x-.72,4.14,z-.68],[x-.72,4.14+4.3,z-.68],.05,P.wood,5);
 for(let i=0;i<11;i++)b.box([x-.53,.45+i*.34,z-.6],[.38,.025,.05],P.paleWood);
 b.rod([x-.55,0,z-.58],[x-.72,4.1,z-.68],.035,P.wood,5);
 b.rod([x-.9,0,z-.58],[x-.72,4.1,z-.68],.035,P.wood,5);
 b.rod([x+.3,4.15,z-.3],[x+.3,4.85,z-.3],.04,P.steel,5);
 b.part(new T.CylinderGeometry(.12,.16,.26,10),P.steel,[x+.3,4.92,z-.3],[0,PI/2,0]);
 b.ell([x+.43,4.92,z-.3],[.03,.14,.14],P.lamp,9);
 b.rod([x+.3,4.86,z-.3],[x+.3,4.86,z+.0],.025,P.steel,5);
 b.rod([x+.38,4.15,z+.28],[x+.38,4.9,z+.28],.03,P.steel,5);
 b.part(new T.CylinderGeometry(.04,.055,.42,9),P.gold,[x+.38,4.98,z+.4],[.8,0,0]);
 b.ell([x+.38,5.05,z+.6],[.055,.055,.025],P.deepIce,8);
 b.box([x-.25,4.44,z+.4],[1.0,.07,.34],P.paleWood);
 for(const dx of [-.42,.42])for(const dz of [-.12,.12])b.rod([x-.25+dx,4.14,z+.4+dz],[x-.25+dx,4.42,z+.4+dz],.03,P.darkWood,5);
 b.box([x-.25,4.74,z+.2],[1.0,.42,.05],P.paleWood,[.14,0,0]);
 b.ell([x-.25,4.47,z+.4],[.4,.035,.12],P.blossomDeep,9);
 b.rod([x+.55,6.35,z-.2],[x+.55,7.55,z-.2],.035,P.steel,5);
 b.ell([x+.55,7.58,z-.2],[.065,.08,.065],P.gold,7);
 b.facet([[x+.55,7.5,z-.2],[x+1.15,7.35,z-.15],[x+.55,7.18,z-.2]],P.red);
 b.facet([[x+.55,7.5,z-.2],[x+.05,7.34,z-.24],[x+.55,7.2,z-.2]],P.silk);
 b.rod([x+.85,0,z+.95],[x+.85,1.55,z+.95],.04,P.wood,5);
 b.box([x+.85,1.42,z+.95],[.72,.46,.05],P.silk);
 b.box([x+.85,1.46,z+.92],[.2,.2,.025],P.red,[0,0,PI/4]);
 for(let i=0;i<3;i++)b.box([x+.85,1.28-i*.08,z+.925],[.5,.025,.012],P.darkWood);
 for(let i=0;i<3;i++)b.ell([x-.5+i*.3,.27,z+1.15-i%2*.1],[.14,.2,.14],P.snow,9);
 b.ell([x+1.05,.06,z-.95],[.5,.09,.4],P.snow,9);
 for(let i=0;i<3;i++){b.part(new T.CylinderGeometry(.14,.16,.4,10),P.red,[x+1.0+i*.28,.2,z-.98]);b.ell([x+1.0+i*.28,.42,z-.98],[.14,.04,.14],P.snow,8);}
}));
 add("snow","chalet",14,"252 · 雪谷木屋：雪地冬市集、三座木摊、彩布顶篷、雪灯、毛毯、姜饼、热饮桶、礼品树与串灯",((b,P)=>{
 const x=-6.8,z=4.6;
 b.box([x,.03,z],[2.4,.06,3.5],P.darkStone);
 for(let i=0;i<3;i++){
  const cz=z-1.1+i*1.1;
  for(const dx of [-.65,.65])for(const dz of [-.48,.48]){
   b.rod([x+dx,0,cz+dz],[x+dx,1.95,cz+dz],.05,P.wood,6);
   b.box([x+dx,.08,cz+dz],[.2,.1,.2],P.darkStone);
   b.ell([x+dx,1.98,cz+dz],[.07,.04,.07],P.snow,6);
  }
  b.box([x,1.96,cz],[1.56,.055,1.22],i%2?P.barnRed:P.deepIce,[0,0,i===1?0:.08]);
  b.box([x,2.03,cz],[1.42,.06,1.1],P.snow,[0,0,i===1?0:.08]);
  for(let j=0;j<4;j++)b.facet([[x-.62+j*.31,1.94,cz+.54],[x-.45+j*.31,1.94,cz+.54],[x-.54+j*.31,1.27,cz+.58]],j%2?P.silk:P.gold);
  b.box([x,.86,cz-.05],[1.3,.08,.76],P.paleWood);
  b.box([x,.44,cz+.32],[1.3,.72,.05],P.wood);
  for(let j=0;j<4;j++)b.box([x-.48+j*.32,.44,cz+.35],[.045,.62,.025],P.darkWood);
  if(i===0){
   for(let j=0;j<4;j++)b.box([x-.42+j*.27,.97,cz-.05],[.22,.16,.32],j%2?P.silk:P.blossomDeep);
   for(let j=0;j<3;j++)b.part(new T.CylinderGeometry(.075,.085,.17,9),P.gold,[x-.35+j*.32,.96,cz+.22]);
   b.ell([x-.36,1.05,cz+.22],[.065,.03,.065],P.straw,6);
  }else if(i===1){
   for(let j=0;j<5;j++){
    b.box([x-.4+j*.2,.94,cz-.02],[.13,.14,.2],j%2?P.gold:P.straw);
    b.ell([x-.4+j*.2,1.03,cz-.02],[.06,.025,.06],P.deepRed,6);
   }
   b.rod([x+.48,.95,cz-.12],[x+.48,.95,cz+.25],.018,P.straw,4);
   b.ell([x+.48,.95,cz+.27],[.08,.03,.16],P.straw,8);
  }else{
   for(let j=0;j<4;j++){
    b.ell([x-.42+j*.24,1.02,cz-.02],[.11,.13,.11],j%2?P.blossomDeep:P.red,8);
    b.ell([x-.42+j*.24,1.14,cz-.02],[.12,.025,.12],P.snow,8);
   }
   b.box([x+.35,.97,cz+.05],[.3,.2,.4],P.wood);
   b.ell([x+.35,1.11,cz+.05],[.15,.06,.2],P.gold,8);
  }
  for(let j=0;j<2;j++){
   b.rod([x-.5+j*.95,1.9,cz-.5],[x-.5+j*.95,1.7,cz-.5],.012,P.iron,4);
   b.ell([x-.5+j*.95,1.62,cz-.5],[.075,.1,.075],j?P.lamp:P.lampCyan,8);
   b.part(new T.ConeGeometry(.09,.07,8),P.darkWood,[x-.5+j*.95,1.71,cz-.5]);
  }
  b.box([x+.55,.22,cz+.55],[.46,.36,.38],P.paleWood);
  for(const dz of [-.11,.11])b.rod([x+.34,.06,cz+.55+dz],[x+.34,.52,cz+.55+dz],.03,P.darkWood,5);
  b.part(new T.TorusGeometry(.1,.02,5,12),P.blossomDeep,[x+.55,.42,cz+.55]);
 }
 const tx=x-1.02,tz=z+.15;
 b.part(new T.CylinderGeometry(.24,.27,.4,10),P.sandDark,[tx,.2,tz]);
 b.rod([tx,.4,tz],[tx,1.6,tz],.06,P.darkWood,6);
 for(let i=0;i<3;i++){
  b.part(new T.ConeGeometry(.68-i*.17,.62,10),P.leaf,[tx,1.5+i*.4,tz]);
  for(let j=0;j<6;j++){
   const a=j*TAU/6+i*.3,r=.56-i*.13;
   b.ell([tx+Math.cos(a)*r,1.24+i*.4,tz+Math.sin(a)*r],[.11,.06,.11],P.snow,7);
  }
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  b.ell([tx+Math.cos(a)*.42,1.25+((i*3)%4)*.28,tz+Math.sin(a)*.42],[.045,.06,.045],i%2?P.lamp:P.lampPink,6);
 }
 b.ell([tx,2.86,tz],[.07,.1,.07],P.gold,7);

 b.rod([tx,1.92,tz],[tx,2.42,tz],.02,P.gold,5);
 for(let i=0;i<4;i++){
  b.ell([tx+.48+i*.15,.93+i*.26,tz+.3],[.06,.08,.1],i%2?P.gold:P.red,7);
  b.rod([tx+.48+i*.15,1.0+i*.26,tz+.3],[tx+.58,.9+i*.26,tz+.34],.01,P.gold,4);
 }
 for(let i=0;i<3;i++)b.ell([x+.72,.05,z-1.4+i*.5],[.5,.09,.35],P.snow,9);
 b.part(new T.CylinderGeometry(.26,.29,.62,14),P.wood,[x+.7,.33,z+1.45]);
 for(const y of [.16,.5])b.part(new T.TorusGeometry(.28,.025,5,14),P.iron,[x+.7,y,z+1.45],[PI/2,0,0]);
 b.ell([x+.7,.65,z+1.45],[.24,.05,.24],P.straw,8);
 b.box([x+.7,.42,z+1.74],[.24,.34,.03],P.silk);
 b.ell([x+.7,.48,z+1.77],[.07,.07,.02],P.red,7);
 b.rod([x+.95,0,z+1.9],[x+.95,1.4,z+1.9],.04,P.steel,5);
 b.ell([x+.95,1.47,z+1.9],[.1,.12,.1],P.lamp,8);
 b.part(new T.ConeGeometry(.12,.09,8),P.darkWood,[x+.95,1.59,z+1.9]);
 for(let i=0;i<4;i++){
  const pz=z-1.5+i*.55;
  b.rod([x+.94,0,pz],[x+.94,1.2,pz],.035,P.wood,5);
  b.ell([x+.94,1.24,pz],[.055,.055,.055],P.gold,6);
  b.rod([x+.94,1.15,pz],[x+.94,.98,pz+.26],.012,P.iron,4);
 }
 b.pipe([[x-.9,1.9,z-1.55],[x-.5,2.2,z-.5],[x+.1,1.85,z+.3],[x+.7,2.15,z+1.2],[x+.95,1.85,z+1.9]],.01,P.iron,4,7);
 for(let i=0;i<5;i++)b.ell([x-.7+i*.37,2.28-i%2*.3,z-1.0+i*.6],[.05,.07,.05],i%2?P.lampPink:P.lamp,6);
}));
 add("snow","chalet",14,"253 · 雪谷木屋：越野滑雪起点旗门、横幅、计时牌、旗杆、滑雪板架、雪板、雪杖、长椅与雪道标",((b,P)=>{
 const x=3.2,z=6.9;
 for(const s of [-1,1]){
  b.rod([x+s*1.25,0,z],[x+s*1.25,2.45,z],.055,P.steel,6);
  b.part(new T.CylinderGeometry(.075,.075,.5,9),P.red,[x+s*1.25,.4,z]);
  b.part(new T.CylinderGeometry(.075,.075,.5,9),P.silk,[x+s*1.25,1.0,z]);
  b.part(new T.CylinderGeometry(.075,.075,.5,9),P.red,[x+s*1.25,1.6,z]);
  b.ell([x+s*1.25,2.5,z],[.09,.07,.09],P.snow,7);
  for(let i=0;i<3;i++){
   b.rod([x+s*1.25,1.2+i*.5,z],[x+s*1.9,1.05+i*.5,z+.2],.018,P.steel,4);
   b.box([x+s*1.55,1.18+i*.5,z+.1],[.5,.3,.025],i%2?P.red:P.gold);
   b.ell([x+s*1.55,1.18+i*.5,z+.12],[.08,.08,.02],P.silk,7);
  }
 }
 b.box([x,2.3,z],[2.15,.55,.07],P.silk);
 b.box([x,2.3,z+.04],[1.95,.4,.025],P.deepIce);
 for(let i=0;i<5;i++)b.box([x-.72+i*.36,2.3,z+.06],[.16,.22,.02],P.gold);
 for(let i=0;i<3;i++)b.ell([x-.5+i*.5,2.56,z],[.28,.05,.14],P.snow,8);
 for(let i=0;i<3;i++)b.facet([[x-.9+i*.9,2.06,z],[x-.45+i*.9,2.06,z],[x-.68+i*.9,1.78,z]],i%2?P.red:P.silk);
 for(let i=0;i<4;i++){
  b.rod([x+1.55+i*.12,0,z-1.45],[x+1.55+i*.12,1.55,z-1.45],.03,P.wood,5);
  b.ell([x+1.55+i*.12,1.6,z-1.45],[.055,.06,.055],P.lampCyan,7);
 }
 const tx=x+1.15,tz=z-1.6;
 b.rod([tx,0,tz],[tx,1.85,tz],.045,P.steel,6);
 b.box([tx,1.65,tz],[.75,.46,.12],P.darkStone);
 b.box([tx,1.67,tz+.07],[.66,.34,.03],P.lampCyan);
 b.box([tx,1.67,tz+.09],[.2,.25,.02],P.deepRed);
 for(let i=0;i<4;i++)b.box([tx-.2+i*.14,1.66,tz+.09],[.05,.14,.015],P.black);
 b.box([tx,1.38,tz],[.55,.1,.22],P.steel);
 b.rod([tx-.2,1.45,tz-.1],[tx+.2,1.65,tz+.2],.015,P.red,4);
 b.rod([tx-.2,1.45,tz+.1],[tx+.2,1.65,tz-.2],.015,P.red,4);
 b.part(new T.CylinderGeometry(.035,.045,.24,8),P.wood,[tx,1.88,tz]);
 b.rod([tx,1.98,tz],[tx,2.08,tz],.012,P.steel,4);
 for(const s of [-1,1])for(let i=0;i<2;i++){
  b.rod([x-.55+i*.05+i*.0+s*.05,.06,z+i*.12-1.25],[x-.55+s*.05+s*.1,1.95,z-1.4+i*.04],.022,P.lampCyan,5);
  b.rod([x+.55+s*.05+i*.05,.06,z+i*.12-1.25],[x+.55+s*.05+s*.1,1.95,z-1.4+i*.04],.03,P.red,5);
 }
 for(const s of [-1,1]){
  b.rod([x+s*.9,.05,z+.3],[x+s*.95,1.32,z+.3],.035,P.wood,5);
  b.rod([x+s*.98,.05,z+.52],[x+s*1.03,1.32,z+.52],.03,P.darkWood,5);
  b.rod([x+s*.9,1.02,z+.3],[x+s*.98,1.02,z+.52],.03,P.wood,5);
  b.rod([x+s*.95,.55,z+.3],[x+s*1.03,.55,z+.52],.03,P.wood,5);
 }
 for(let i=0;i<4;i++){
  b.box([x-1.55-i*.25,.08,z-.2+i*.32],[.08,.035,1.3],P.lampCyan,[0,0,-.04]);
  b.ell([x-1.55-i*.25,.09,z-.2+i*.32],[.055,.02,.62],P.deepIce,8);
 }
 for(let i=0;i<3;i++)b.ell([x-.9+i*.6,.07,z-1.6-i%2*.12],[.5,.09,.4],P.snow,9);
 for(let i=0;i<3;i++)b.ell([x+.6+i*.5,.06,z-2.05-i%2*.1],[.55,.08,.35],P.snow,9);
 b.rod([x-1.05,0,z+1.1],[x-1.05,1.55,z+1.1],.045,P.wood,5);
 b.box([x-1.05,1.42,z+1.12],[.72,.46,.05],P.silk);
 b.ell([x-1.05,1.42,z+1.15],[.16,.13,.02],P.red,9);
 b.facet([[x-1.05,1.18,z+1.15],[x-.9,1.42,z+1.15],[x-1.05,1.5,z+1.15]],P.darkWood);
 b.facet([[x-1.05,1.18,z+1.15],[x-1.2,1.42,z+1.15],[x-1.05,1.5,z+1.15]],P.darkWood);
 b.rod([x+.2,0,z+1.35],[x+.2,1.9,z+1.35],.04,P.wood,5);
 b.box([x+.2,1.75,z+1.37],[.62,.3,.05],P.darkWood);
 for(let i=0;i<3;i++)b.box([x+.2,1.82-i*.09,z+1.4],[.46,.04,.015],P.gold);
 for(let i=0;i<3;i++)b.ell([x+.2,1.98,z+1.36],[.15,.05,.12],P.snow,8);
}));
 add("snow","chalet",14,"254 · 雪谷木屋：热饮帐篷、条纹帆布、铜壶奶茶炉、杯架、保温瓶、木牌、长凳、串灯与蒸汽",((b,P)=>{
 const x=-7.4,z=.8;
 for(const dx of [-1.1,1.1])for(const dz of [-.9,.9]){
  b.rod([x+dx,0,z+dz],[x+dx,2.1,z+dz],.055,P.wood,6);
  b.box([x+dx,.08,z+dz],[.22,.14,.22],P.darkWood);
 }
 b.box([x,2.15,z],[2.7,.06,2.15],P.silk,[0,0,.06]);
 for(const dz of [-.75,-.25,.25,.75])b.box([x,2.16,z+dz],[2.7,.05,.2],P.blossomDeep,[0,0,.06]);
 b.ell([x-.35,2.25,z+.1],[.8,.08,.55],P.snow,10);
 for(const dx of [-1.1,1.1])for(const dz of [-.9,.9])b.ell([x+dx,2.2,z+dz],[.16,.07,.16],P.snow,7);
 for(const s of [-1,1]){
  b.box([x+s*1.08,1.15,z],[.05,1.8,1.5],P.silk,[0,0,0]);
  for(const dz of [-.5,0,.5])b.box([x+s*1.1,1.1,z+dz],[.03,.03,1.48],P.blossomDeep);
 }
 b.box([x-.3,.9,z+.86],[1.3,.08,.42],P.paleWood);
 b.box([x-.3,.55,z+.88],[1.3,.66,.05],P.wood);
 for(let i=0;i<5;i++)b.box([x-.75+i*.24,.55,z+.92],[.04,.6,.02],P.deepRed);
 b.box([x-.3,1.07,z+.86],[1.1,.04,.24],P.silk);
 b.part(new T.CylinderGeometry(.28,.32,.4,14),P.iron,[x-.55,.69,z+.4]);
 b.ell([x-.55,.9,z+.4],[.28,.04,.28],P.darkStone,10);
 b.ell([x-.55,.92,z+.4],[.19,.03,.19],P.lampLava,9);
 b.ell([x-.55,1.08,z+.4],[.25,.22,.25],P.gold,12);
 b.ell([x-.55,1.25,z+.4],[.12,.12,.12],P.gold,9);
 b.pipe([[x-.42,1.12,z+.4],[x-.18,1.17,z+.4],[x-.12,1.3,z+.4]],.045,P.gold,8,5);
 b.rod([x-.12,1.27,z+.4],[x-.02,1.33,z+.4],.035,P.darkWood,5);
 b.part(new T.TorusGeometry(.16,.03,5,14),P.darkWood,[x-.55,1.02,z+.4],[0,PI/2,0]);
 for(let i=0;i<3;i++)b.ell([x-.55,1.55+i*.26,z+.42],[.1,.13,.1],P.silk,8);
 b.rod([x-.72,1.15,z+.4],[x-.42,1.5,z+.4],.025,P.steel,5);
 for(let i=0;i<4;i++){
  b.part(new T.CylinderGeometry(.055,.06,.15,9),P.silk,[x-.1+i*.13,1.14,z+.75]);
  b.part(new T.CylinderGeometry(.06,.05,.14,9),i%2?P.lampCyan:P.gold,[x-.1+i*.13,1.32,z+.75]);
  b.rod([x-.1+i*.13,1.39,z+.75],[x-.12+i*.13,1.6,z+.75],.014,P.gold,4);
  b.ell([x-.12+i*.13,1.64,z+.75],[.04,.055,.04],i%2?P.lamp:P.lampPink,7);
 }
 for(let i=0;i<3;i++)b.part(new T.CylinderGeometry(.075,.085,.26,10),[P.gold,P.steel,P.deepRed][i],[x+.3+i*.18,.99,z+.22]);
 for(let i=0;i<3;i++)b.ell([x+.3+i*.18,1.13,z+.22],[.07,.03,.07],P.gold,7);
 b.box([x+.75,1.0,z+.85],[.3,.26,.3],P.wood);
 for(let i=0;i<3;i++)b.box([x+.66+i*.09,1.16,z+.85],[.07,.06,.24],P.silk);
 b.part(new T.CylinderGeometry(.16,.19,.22,10),P.wood,[x+.75,.28,z+.55]);
 b.ell([x+.75,.4,z+.55],[.15,.025,.15],P.snow,8);
 for(const [dz,dx] of [[-.82,-.8],[.82,.8],[.72,-.55]]){
  b.rod([x+dx,1.92,z+dz],[x+dx,1.7,z+dz],.012,P.iron,4);
  b.ell([x+dx,1.62,z+dz],[.09,.12,.09],P.lamp,8);
  b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x+dx,1.73,z+dz]);
  b.ell([x+dx,1.54,z+dz],[.02,.04,.02],P.gold,5);
 }
 for(let i=0;i<5;i++)b.ell([x-.85+i*.42,1.9-.08*Math.abs(2-i),z+.94],[.045,.06,.045],i%2?P.lampCyan:P.lamp,6);
 b.rod([x-1.05,1.98,z+.92],[x+1.05,1.98,z+.92],.01,P.iron,4);
 b.box([x+.35,.46,z-.95],[1.0,.06,.32],P.wood);
 for(const dx of [-.38,.38])for(const dz of [-.1,.1])b.rod([x+.35+dx,.02,z-.95+dz],[x+.35+dx,.43,z-.95+dz],.03,P.darkWood,5);
 b.box([x+.35,.47,z-.95],[.94,.05,.26],P.blossomDeep);
 for(let i=0;i<3;i++)b.ell([x-1.0+i*.3,.08,z-1.15-i%2*.1],[.52,.09,.36],P.snow,9);
 b.rod([x-.95,0,z-1.15],[x-.95,1.55,z-1.15],.04,P.wood,5);
 b.ell([x-.95,1.62,z-1.15],[.09,.12,.09],P.lamp,8);
 b.box([x-.95,1.44,z-1.13],[.62,.42,.045],P.silk);
 b.ell([x-.95,1.44,z-1.1],[.15,.13,.02],P.red,8);
 for(let i=0;i<3;i++)b.box([x-.95,1.3-i*.07,z-1.1],[.4,.025,.012],P.darkWood);
}));
 add("snow","chalet",14,"255 · 雪谷木屋：冰雕广场、冰天鹅喷泉、冰阶、冰晶柱、彩灯核、冰凳、铭牌、雪堆与冰灯柱",((b,P)=>{
 const x=-1.6,z=6.9;
 b.part(new T.CylinderGeometry(1.6,1.7,.16,18),P.stone,[x,.08,z]);
 b.part(new T.CylinderGeometry(1.3,1.36,.16,18),P.ice,[x,.24,z]);
 b.part(new T.CylinderGeometry(.95,1.1,.3,18),P.ice,[x,.47,z]);
 b.part(new T.TorusGeometry(.95,.06,5,22),P.deepIce,[x,.64,z],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.6,.05,5,20),P.ice,[x,.8,z],[PI/2,0,0]);
 b.ell([x,.84,z],[.42,.09,.42],P.water,12);
 b.ell([x,.86,z],[.3,.04,.3],P.deepIce,10);
 b.part(new T.CylinderGeometry(.09,.13,.6,10),P.ice,[x,.95,z]);
 for(let i=0;i<5;i++){
  const a=i*TAU/5+.4;
  b.pipe([[x,1.14,z],[x+Math.cos(a)*.3,1.22,z+Math.sin(a)*.3],[x+Math.cos(a)*.72,1.0,z+Math.sin(a)*.72],[x+Math.cos(a)*.82,.86,z+Math.sin(a)*.82]],.035,P.ice,6,5);
  b.ell([x+Math.cos(a)*.84,.84,z+Math.sin(a)*.84],[.09,.09,.06],P.ice,8);
 }
 const sx=x,sz=z,sy=1.32;
 b.ell([sx,sy,z+.18],[.38,.27,.62],P.ice,14);
 b.pipe([[sx+.3,sy+.12,.48],[sx+.32,sy+.62,.58],[sx+.18,sy+.95,.62],[sx-.05,sy+1.06,.6]],.085,P.ice,8,6);
 b.ell([sx-.12,sy+1.1,.59],[.12,.12,.18],P.ice,9);
 b.part(new T.ConeGeometry(.045,.18,8),P.gold,[sx-.26,sy+1.08,.6],[0,0,PI/2]);
 for(const s of [-1,1]){
  b.ell([sx+s*.18,sy+.22,.08],[.12,.06,.3],P.ice,8);
  b.facet([[sx+s*.1,sy+.08,.0],[sx+s*.4,sy+.1,-.1],[sx+s*.2,sy+.26,.0]],P.deepIce);
 }
 b.ell([sx,sy-.02,-.52],[.2,.13,.24],P.ice,8);
 for(let i=0;i<4;i++)b.ell([sx-.24+i*.16,sy+.36,.42+i%2*.1],[.11,.14,.09],P.lampCyan,8);
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.2,r=1.42;
  b.box([x+Math.cos(a)*r,.27,z+Math.sin(a)*r],[.22,.44,.22],P.ice,[0,a,0]);
  b.ell([x+Math.cos(a)*r,.52,z+Math.sin(a)*r],[.14,.08,.14],P.snow,8);
  b.ell([x+Math.cos(a)*r*1.05,.38,z+Math.sin(a)*r*1.05],[.07,.14,.07],i%2?P.lampPink:P.lampCyan,8);
 }
 for(const [dx,dz] of [[-1.15,.9],[1.15,.9],[-1.15,-.9],[1.15,-.9]]){
  b.part(new T.CylinderGeometry(.09,.13,1.6,14),P.ice,[x+dx,1.0,z+dz]);
  b.ell([x+dx,1.84,z+dz],[.13,.14,.13],P.lampCyan,9);
  b.ell([x+dx,1.26,z+dz],[.08,.2,.08],P.lampPink,8);
  b.ell([x+dx,2.0,z+dz],[.14,.06,.14],P.snow,8);
  b.part(new T.ConeGeometry(.19,.25,10),P.ice,[x+dx,2.14,z+dz]);
 }
 for(const s of [-1,1]){
  b.box([x+s*1.75,.45,z],[.4,.08,1.25],P.ice);
  b.box([x+s*1.75,.25,z-.35],[.14,.4,.28],P.ice);
  b.box([x+s*1.75,.25,z+.35],[.14,.4,.28],P.ice);
  b.ell([x+s*1.75,.5,z+.3],[.18,.04,.3],P.snow,8);
 }
 b.rod([x,0,z+1.9],[x,1.3,z+1.9],.09,P.ice,10);
 b.box([x,1.32,z+1.9],[.74,.42,.12],P.ice);
 b.box([x,1.34,z+1.95],[.64,.32,.03],P.deepIce);
 for(let i=0;i<3;i++)b.box([x,1.43-i*.09,z+1.97],[.44,.03,.015],P.gold);
 b.ell([x,1.6,z+1.9],[.4,.06,.18],P.snow,8);
 for(let i=0;i<4;i++)b.ell([x-.9+i*.55,.07,z+1.6-i%2*.1],[.5,.08,.35],P.snow,9);
 for(let i=0;i<3;i++)b.ell([x+.7+i*.4,.24,z-.75+i%2*.15],[.16,.2,.18],P.ice,9);
}));
 add("snow","chalet",14,"256 · 雪谷木屋：雪顶礼品店、花环木门、暖窗、格瓦招牌、橱窗玩具、雪橇礼盒、姜饼人、冰灯与雪人",((b,P)=>{
 const x=7.0,z=4.8;
 b.box([x,.1,z],[2.3,.2,2.0],P.darkStone);
 for(const dx of [-.95,.95])for(const dz of [-.8,.8])b.rod([x+dx,.18,z+dz],[x+dx,2.1,z+dz],.09,P.wood,7);
 b.box([x,1.15,z-.78],[1.95,1.92,.09],P.paleWood);
 for(let i=0;i<5;i++)b.box([x, .3+i*.38,z-.83],[1.95,.03,.03],P.wood);
 for(const dx of [-.99,.99])b.box([x+dx,1.15,z],[.09,1.92,1.6],P.wood);
 b.box([x,1.2,z+.8],[1.9,.95,.09],P.paleWood);
 for(let i=0;i<3;i++)b.box([x, .8+i*.38,z+.85],[1.9,.03,.03],P.wood);
 b.box([x,2.14,z],[2.55,.09,2.35],P.barnRed,[0,0,.36]);
 b.box([x-.65,2.14,z],[1.35,.09,2.35],P.barnRed,[0,0,-.36]);
 b.box([x,2.88,z],[.16,.1,2.4],P.darkWood);
 b.ell([x-.58,2.44,z],[.62,.1,.95],P.snow,[0,0,-.36]);
 b.ell([x+.6,2.44,z],[.62,.1,.95],P.snow,[0,0,.36]);
 b.box([x,2.92,z],[.36,.1,2.3],P.snow);
 for(const dz of [-1.18,1.18])b.ell([x,2.94,z+dz],[.14,.1,.14],P.gold,8);
 for(let i=0;i<5;i++)b.ell([x-.7+i*.35,2.42,z+.96],[.16,.035,.1],P.snow,7);
 b.box([x-.35,1.36,z+.56],[.72,1.16,.06],P.darkWood);
 b.box([x-.35,1.36,z+.6],[.58,1.02,.03],P.wood);
 for(let i=0;i<3;i++){b.box([x-.35,1.6-i*.3,z+.62],[.5,.025,.02],P.wood);}
 for(const dx of [-.12,.12])b.box([x-.35+dx,1.25,z+.63],[.035,.88,.025],P.wood);
 b.part(new T.TorusGeometry(.17,.045,6,16),P.green,[x-.35,1.66,z+.66]);
 for(let i=0;i<5;i++){const a=i*TAU/5;b.ell([x-.35+Math.cos(a)*.15,1.66+Math.sin(a)*.15,z+.68],[.045,.045,.03],P.red,6);}
 b.ell([x-.35,1.67,z+.7],[.04,.04,.025],P.silk,6);
 b.rod([x-.23,1.35,z+.66],[x-.23,1.35,z+.74],.02,P.gold,5);
 b.ell([x-.23,1.35,z+.75],[.035,.035,.03],P.gold,6);
 b.box([x-.95,1.26,z+.66],[.5,.62,.05],P.silk);
 b.box([x-.95,1.26,z+.7],[.42,.52,.03],P.glass);
 for(let i=0;i<3;i++)b.ell([x-1.08+i*.13,1.16,z+.73],[.07,.08,.02],i%2?P.gold:P.red,7);
 b.box([x-.95,1.6,z+.72],[.56,.06,.08],P.barnRed);
 for(let i=0;i<4;i++)b.box([x-1.18+i*.15,1.62,z+.72],[.07,.06,.1],P.silk);
 b.box([x+.58,1.26,z+.66],[.55,.62,.05],P.silk);
 b.box([x+.58,1.26,z+.7],[.47,.52,.03],P.lamp);
 for(let i=0;i<3;i++)b.box([x+.4+i*.14,1.1+i*.08,z+.73],[.16,.18,.02],i%2?P.gold:P.red);
 for(let i=0;i<3;i++)b.ell([x+.5+i*.1,1.38,z+.74],[.07,.085,.02],P.darkWood,7);
 b.box([x+.58,1.6,z+.72],[.6,.06,.08],P.gold);
 b.box([x,1.9,z+.86],[1.82,.36,.06],P.deepRed);
 for(let i=0;i<5;i++)b.box([x-.73+i*.36,1.9,z+.9],[.26,.22,.02],P.silk);
 b.box([x-.3,2.35,z+.92],[1.0,.36,.06],P.darkWood);
 for(let i=0;i<4;i++)b.ell([x-.55+i*.2,2.35,z+.96],[.08,.08,.02],i%2?P.gold:P.lampCyan,7);
 b.ell([x,2.35,z+.96],[.09,.09,.02],P.red,7);
 for(let i=0;i<2;i++)b.rod([x-.4+i*.8,2.16,z+.92],[x-.4+i*.8,2.4,z+.98],.025,P.gold,4);
 for(const dx of [-.78,.78]){
  b.rod([x+dx,0,z+1.2],[x+dx,1.86,z+1.2],.04,P.wood,5);
  b.ell([x+dx,1.93,z+1.2],[.09,.12,.09],P.lamp,8);
  b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x+dx,2.04,z+1.2]);
  b.box([x+dx,1.32,z+1.2],[.36,.6,.03],P.silk);
  b.box([x+dx,1.36,z+1.22],[.28,.36,.02],P.red);
 }
 const skx=x+.9,skz=z-1.05;
 b.rod([skx-.45,.12,skz],[skx+.5,.26,skz],.035,P.wood,5);
 b.rod([skx-.45,.12,skz+.42],[skx+.5,.26,skz+.42],.035,P.wood,5);
 for(let i=0;i<4;i++)b.rod([skx-.35+i*.2,.13,skz],[skx-.35+i*.2,.13,skz+.42],.025,P.wood,5);
 b.box([skx-.02,.36,skz+.21],[.62,.26,.44],P.red);
 b.box([skx-.02,.36,skz+.21],[.66,.07,.47],P.gold);
 b.ell([skx+.12,.52,skz+.21],[.16,.05,.14],P.silk,8);
 b.box([skx-.26,.35,skz+.21],[.3,.2,.34],P.deepIce);
 b.box([skx-.26,.35,skz+.21],[.32,.05,.36],P.silk);
 b.rod([skx-.27,.49,skz+.21],[skx+.2,.6,skz+.21],.045,P.gold,5);
 b.box([skx+.16,.74,skz+.22],[.28,.3,.26],P.silk);
 b.box([skx+.16,.92,skz+.22],[.3,.1,.28],P.red);
 b.ell([skx+.16,.96,skz+.22],[.16,.04,.14],P.silk,8);
 b.rod([skx+.16,.99,skz+.22],[skx+.24,1.07,skz+.22],.02,P.gold,4);
 const smx=x-1.2,smz=z+.75;
 b.ell([smx,.34,smz],[.32,.3,.3],P.snow,11);
 b.ell([smx,.74,smz],[.23,.22,.22],P.snow,10);
 b.ell([smx,.99,smz],[.16,.15,.16],P.snow,9);
 b.part(new T.ConeGeometry(.07,.22,7),P.orange,[smx,1.01,smz+.17],[0,0,PI/2]);
 for(const s of [-1,1])b.ell([smx+s*.06,.99,smz+.16],[.02,.02,.02],P.black,6);
 for(let i=0;i<3;i++)b.ell([smx, .7+i*.08- i*.0,smz+.22],[.02,.02,.02],P.black,5);
 b.part(new T.TorusGeometry(.2,.03,5,12),P.red,[smx,.66,smz],[PI/2,0,0]);
 b.rod([smx-.35,.8,smz],[smx+.35,.86,smz],.02,P.darkWood,5);
 for(const s of [-1,1])b.rod([smx+s*.3,.78,smz],[smx+s*.45,.98,smz],.018,P.darkWood,4);
 for(let i=0;i<4;i++)b.ell([x-.9+i*.6,.06,z-1.06-i%2*.1],[.52,.09,.35],P.snow,9);
}));
 add("bamboo","bridge",14,"257 · 竹影拱桥：竹编工坊、竹柱节点、簸箕顶棚、编织架、半成竹篮、竹篾堆、斗笠、竹筒架与招牌",((b,P)=>{
 const x=9.2,z=.2;
 for(const dx of [-1.15,1.15])for(const dz of [-.75,.75]){
  b.rod([x+dx,0,z+dz],[x+dx,2.0,z+dz],.06,P.bamboo,7);
  for(let i=0;i<3;i++)b.part(new T.TorusGeometry(.065,.015,4,10),P.bambooDark,[x+dx,.45+i*.6,z+dz],[PI/2,0,0]);
  b.box([x+dx,.06,z+dz],[.18,.1,.18],P.stone);
 }
 b.box([x,2.04,z],[2.7,.07,1.85],P.straw,[0,0,.08]);
 for(let i=0;i<4;i++)b.box([x,2.1,z-.6+i*.4],[2.6,.04,.31],P.bambooDark,[0,0,.08]);
 for(let i=0;i<5;i++)b.rod([x-1.2,2.13,z-.7+i*.35],[x-1.05,1.94,z-.7+i*.35],.018,P.bambooDark,4);
 for(const dz of [-.76,.76]){
  b.rod([x-1.15,1.85,z+dz],[x+1.15,1.85,z+dz],.04,P.bambooDark,6);
  b.rod([x-1.15,.9,z+dz],[x+1.15,.9,z+dz],.03,P.bambooDark,5);
 }
 for(let i=0;i<7;i++)b.box([x-1.0+i*.33,1.92,z-.72],[.026,.4,.026],P.bamboo);
 for(let i=0;i<5;i++){
  const dz=z-.6+i*.3;
  b.rod([x-.9,1.2,dz],[x+.5,1.2,dz],.008,P.gold,4);
  b.part(new T.TorusGeometry(.17,.035,5,14),P.straw,[x-.72,1.05,dz],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.15,.03,5,14),P.bambooDark,[x-.72,1.08,dz],[PI/2,0,0]);
  b.ell([x-.72,1.08,dz],[.12,.02,.12],P.straw,8);
  b.part(new T.TorusGeometry(.13,.03,5,14),P.straw,[x-.15,1.0,dz],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.1,.025,5,14),P.bambooDark,[x+.35,1.03,dz],[PI/2,0,0]);
 }
 b.box([x+.1,.78,z+.15],[1.55,.08,.62],P.paleWood);
 for(const dx of [-.62,.62])for(const dz of [-.2,.2])b.rod([x+.1+dx,0,z+.15+dz],[x+.1+dx,.74,z+.15+dz],.035,P.bambooDark,5);
 b.box([x-.3,.86,z+.1],[.55,.045,.5],P.straw);
 for(let j=0;j<3;j++){
  b.part(new T.TorusGeometry(.14,.022,5,14),P.bamboo,[x-.3,.9+j*.0,z+.1+j*.13],[PI/2,0,0]);
 }
 b.box([x-.3,.96,z+.1],[.44,.03,.42],P.bamboo);
 for(let i=0;i<5;i++)b.box([x-.42+i*.06,.98,z+.1],[.015,.015,.4],P.straw);
 b.rod([x+.2,.9,z+.15],[x+.48,.98,z+.22],.012,P.bambooDark,4);
 b.box([x+.5,.98,z+.24],[.18,.03,.06],P.steel);
 b.rod([x+.6,.98,z+.28],[x+.72,.78,z+.36],.035,P.wood,5);
 for(let i=0;i<5;i++){
  b.rod([x-1.0+i*.06,.06,z-.9],[x-1.15+i*.06,1.92,z-.82],.03,P.bamboo,5);
  b.part(new T.TorusGeometry(.034,.012,4,10),P.bambooDark,[x-1.07+i*.06,.72,z-.86],[PI/4,0,0]);
 }
 const wx=x+1.32,wz=z-.1;
 b.part(new T.CylinderGeometry(.37,.33,.16,14),P.straw,[wx,1.0,wz]);
 b.ell([wx,1.11,wz],[.36,.08,.36],P.bamboo,12);
 b.part(new T.TorusGeometry(.37,.035,5,16),P.bambooDark,[wx,.99,wz],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.34,.32,.15,14),P.straw,[wx,1.22,wz]);
 b.part(new T.TorusGeometry(.34,.035,5,16),P.bambooDark,[wx,1.21,wz],[PI/2,0,0]);
 for(let i=0;i<4;i++)b.part(new T.TorusGeometry(.2+i*.03,.02,5,14),P.straw,[wx,.86-i*.02,wz],[PI/2,0,0]);
 b.rod([wx,0,wz],[wx,.95,wz],.05,P.bambooDark,5);
 b.part(new T.ConeGeometry(.32,.2,14),P.straw,[x+.4,1.7,z-.45]);
 b.ell([x+.4,1.78,z-.45],[.07,.05,.07],P.bambooDark,7);
 b.part(new T.ConeGeometry(.28,.17,14),P.straw,[x+.55,1.4,z+.65]);
 b.ell([x+.55,1.48,z+.65],[.06,.04,.06],P.bambooDark,7);
 b.rod([x-.85,0,z-1.1],[x-.85,1.55,z-1.1],.04,P.bamboo,5);
 b.box([x-.85,1.42,z-1.08],[.66,.42,.045],P.silk);
 b.part(new T.TorusGeometry(.13,.025,5,14),P.bambooDark,[x-.85,1.43,z-1.05]);
 for(let i=0;i<3;i++)b.box([x-.85,1.32-i*.08,z-1.05],[.44,.025,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.12,.14,.24,10),P.wood,[x+.9,.15,z+.9]);
 b.ell([x+.9,.28,z+.9],[.12,.025,.12],P.water,8);
 b.box([x-.3,.78,z-.9],[.58,.38,.3],P.wood);
 for(let i=0;i<3;i++)b.ell([x-.45+i*.14,.96,z-.9],[.07,.04,.1],i%2?P.straw:P.bamboo,7);
}));
 add("bamboo","bridge",14,"258 · 竹影拱桥：竹影酒肆、酒坛、酒坛架、酒旗、竹桌竹凳、酒壶酒杯、菜单牌、灯笼与木桶",((b,P)=>{
 const x=9.2,z=3.6;
 b.box([x,.05,z],[2.7,.1,2.0],P.paleWood);
 for(let i=0;i<7;i++)b.box([x, .11,z-.8+i*.27],[2.62,.02,.025],P.wood);
 for(const dx of [-1.15,1.15])for(const dz of [-.8,.8]){
  b.rod([x+dx,.1,z+dz],[x+dx,2.0,z+dz],.055,P.bamboo,7);
  for(let j=0;j<3;j++)b.part(new T.TorusGeometry(.06,.014,4,10),P.bambooDark,[x+dx,.5+j*.6,z+dz],[PI/2,0,0]);
 }
 b.box([x-.55,2.06,z],[1.3,.07,1.7],P.darkWood,[0,0,-.3]);
 b.box([x+.55,2.06,z],[1.3,.07,1.7],P.darkWood,[0,0,.3]);
 b.box([x,2.27,z],[.16,.12,1.85],P.bambooDark);
 for(const dz of [-.86,.86])b.ell([x,2.29,z+dz],[.095,.09,.095],P.gold,7);
 for(let i=0;i<4;i++)b.box([x,2.1,z-.6+i*.4],[1.75,.025,.06],P.bambooDark);
 b.box([x-.9,1.48,z-.76],[.55,1.42,.07],P.paleWood);
 for(let i=0;i<4;i++)b.box([x-.9,.9+i*.4,z-.8],[.55,.035,.03],P.wood);
 for(let i=0;i<3;i++){
  const jx=x-.9,jz=z-.58+i*.36,jy=i===1?1.09:1.49;
  b.ell([jx,jy,jz],[.145,.2,.145],P.darkWood,10);
  b.ell([jx,jy+.2,jz],[.09,.035,.09],P.silk,8);
  b.box([jx,jy+.21,jz],[.2,.02,.2],P.red);
  b.rod([jx,jy+.22,jz],[jx,jy+.28,jz],.02,P.gold,5);
  b.box([jx,jy+.04,jz],[.19,.09,.02],P.silk);
  b.ell([jx,jy+.04,jz+.02],[.055,.055,.015],P.red,7);
 }
 b.box([x+.15,.92,z+.35],[1.25,.08,.55],P.wood);
 for(const dx of [-.5,.5])for(const dz of [-.18,.18])b.rod([x+.15+dx,.02,z+.35+dz],[x+.15+dx,.88,z+.35+dz],.035,P.bambooDark,5);
 for(const dx of [-.38,.38])b.box([x+.15+dx,.96,z+.35],[.06,.06,.47],P.bamboo);
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.065,.05,.12,9),P.silk,[x+.0+i*.16,.99,z+.25]);
  b.ell([x+.0+i*.16,1.06,z+.25],[.07,.02,.07],P.deepIce,7);
 }
 b.part(new T.CylinderGeometry(.11,.14,.22,10),P.darkWood,[x+.05,1.02,z+.5]);
 b.part(new T.TorusGeometry(.07,.02,5,12),P.darkWood,[x+.05,1.04,z+.43],[0,PI/2,0]);
 b.pipe([[x+.15,1.08,z+.5],[x+.28,1.12,z+.54],[x+.34,1.24,z+.55]],.032,P.darkWood,6,4);
 b.ell([x+.05,1.2,z+.5],[.065,.035,.065],P.red,8);
 for(let i=0;i<4;i++){
  const a=i*1.6+.4;
  b.part(new T.CylinderGeometry(.16,.17,.05,12),P.wood,[x+.3+Math.cos(a)*.75,.45,z+.35+Math.sin(a)*.68]);
  for(let j=0;j<3;j++){
   const aa=j*TAU/3;
   b.rod([x+.3+Math.cos(a)*.75+Math.cos(aa)*.12,.04,z+.35+Math.sin(a)*.68+Math.sin(aa)*.12],[x+.3+Math.cos(a)*.75+Math.cos(aa)*.06,.43,z+.35+Math.sin(a)*.68+Math.sin(aa)*.06],.03,P.bambooDark,5);
  }
 }
 for(const [bx,bz] of [[x-1.2,z+1.05],[x+.55,z-1.05]]){
  b.part(new T.CylinderGeometry(.26,.3,.65,14),P.wood,[bx,.32,bz]);
  for(const y of [.16,.5])b.part(new T.TorusGeometry(.28,.025,5,14),P.iron,[bx,y,bz],[PI/2,0,0]);
  b.ell([bx,.67,bz],[.25,.05,.25],P.straw,9);
  b.part(new T.CylinderGeometry(.13,.15,.3,10),P.darkWood,[bx,.24,bz+.42]);
 }
 b.rod([x+.85,0,z+1.05],[x+.85,2.7,z+1.05],.045,P.bamboo,6);
 b.rod([x+.85,2.65,z+1.05],[x+.85,2.65,z+1.75],.035,P.bambooDark,5);
 b.box([x+.85,2.24,z+1.45],[.04,1.0,.62],P.silk);
 b.box([x+.83,2.34,z+1.45],[.02,.28,.42],P.red);
 b.box([x+.83,2.24,z+1.45],[.02,.07,.36],P.gold);
 b.ell([x+.83,2.13,z+1.45],[.02,.1,.12],P.gold,7);
 b.rod([x-.95,0,z+1.1],[x-.95,1.5,z+1.1],.04,P.bamboo,5);
 b.box([x-.95,1.36,z+1.12],[.68,.44,.05],P.silk);
 for(let i=0;i<4;i++)b.box([x-.95,1.5-i*.1,z+1.15],[.5,.035,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.13,.15,.22,10),P.wood,[x+.9,.16,z+.2]);
 for(let i=0;i<3;i++)b.ell([x+.9+(i-1)*.06,.3,z+.2],[.05,.06,.05],i%2?P.gold:P.red,6);
 for(const dz of [-.6,.65]){
  b.rod([x-.55,1.95,z+dz],[x-.55,1.75,z+dz],.012,P.iron,4);
  b.ell([x-.55,1.66,z+dz],[.09,.12,.09],P.lampRed,8);
  b.part(new T.ConeGeometry(.11,.08,8),P.darkWood,[x-.55,1.77,z+dz]);
 }
 b.part(new T.CylinderGeometry(.2,.24,.35,12),P.sandDark,[x+.9,.55,z-1.1]);
 b.rod([x+.9,.72,z-1.1],[x+.9,.95,z-1.1],.04,P.silk,5);
 b.ell([x+.9,1.02,z-1.1],[.24,.08,.24],P.silk,10);
 b.rod([x+.9,1.1,z-1.1],[x+.9,1.16,z-1.1],.05,P.red,5);
}));
 add("bamboo","bridge",14,"259 · 竹影拱桥：蓝染坊、双绳晾布架、蓝白长布、染缸、搅拌木棒、布卷、木桶、石台、竹帘与招牌",((b,P)=>{
 const x=-9.2,z=1.6;
 for(const dx of [-1.1,1.1])for(const dz of [-.55,.55]){
  b.box([x+dx,.09,z+dz],[.26,.18,.26],P.stone);
  b.rod([x+dx,.16,z+dz],[x+dx,2.5,z+dz],.055,P.bamboo,7);
 }
 for(const dx of [-1.1,1.1])b.rod([x+dx,2.44,z-1.1],[x+dx,2.44,z+1.1],.045,P.bambooDark,6);
 for(let i=0;i<3;i++)b.rod([x-1.1,2.4,z-.8+i*.8],[x+1.1,2.4,z-.8+i*.8],.03,P.bamboo,5);
 const cols=[P.deepIce,P.water,P.steel,P.deepIce,P.lampCyan];
 for(let i=0;i<5;i++){
  const cx=x-.8+i*.4,ch=[1.42,1.7,1.2,1.55,1.3][i],cz=z+(i%2?.2:-.22);
  b.box([cx,2.4-ch/2,cz],[.34,ch,.025],cols[i]);
  b.box([cx,2.4-ch+.14,cz+.02],[.34,.14,.015],P.silk);
  for(let j=0;j<3;j++)b.box([cx-.1+j*.1,2.4-ch/2,cz+.025],[.022,ch*.84,.015],P.silk);
  b.box([cx-.24,2.33,cz],[.3,.07,.05],P.paleWood,[0,0,.14]);
  b.box([cx+.24,2.33,cz],[.3,.07,.05],P.paleWood,[0,0,-.14]);
  b.rod([cx-.12,2.38,cz],[cx-.12,2.3,cz],.014,P.wood,4);
  b.rod([cx+.12,2.38,cz],[cx+.12,2.3,cz],.014,P.wood,4);
 }
 b.part(new T.CylinderGeometry(.55,.5,.6,18),P.wood,[x-.55,.33,z-.15]);
 for(const y of [.14,.5])b.part(new T.TorusGeometry(.53,.035,5,18),P.iron,[x-.55,y,z-.15],[PI/2,0,0]);
 b.ell([x-.55,.64,z-.15],[.5,.02,.5],P.deepIce,14);
 b.ell([x-.55,.65,z-.15],[.42,.015,.42],P.water,12);
 b.rod([x-.92,.06,z-.42],[x-.42,1.5,z+.06],.05,P.bambooDark,6);
 b.part(new T.TorusGeometry(.34,.035,5,16),P.bambooDark,[x-.55,.7,z-.15],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.44,.42,.5,16),P.wood,[x+.45,.3,z-.15]);
 b.part(new T.TorusGeometry(.45,.03,5,16),P.iron,[x+.45,.45,z-.15],[PI/2,0,0]);
 b.ell([x+.45,.57,z-.15],[.41,.02,.41],P.deepIce,13);
 b.rod([x+.68,.58,z-.15],[x+.42,1.08,z+.02],.03,P.bambooDark,5);
 for(let i=0;i<3;i++)b.ell([x+.45+.1*Math.cos(i),.6,z-.15+.12*Math.sin(i)],[.22,.025,.12],P.water,9);
 b.box([x+.05,.75,z+.55],[1.5,.08,.58],P.paleWood);
 for(const dx of [-.62,.62])for(const dz of [-.2,.2])b.rod([x+.05+dx,.02,z+.55+dz],[x+.05+dx,.72,z+.55+dz],.035,P.bambooDark,5);
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.16,.16,.72,14),i%2?P.deepIce:P.water,[x-.38+i*.42,.48,z+.55]);
  b.ell([x-.38+i*.42,.48,z+.55],[.16,.72,.16],P.silk,12);
  for(let j=0;j<3;j++)b.part(new T.TorusGeometry(.165,.016,5,14),P.deepIce,[x-.38+i*.42,.2+j*.24,z+.55],[PI/2,0,0]);
 }
 b.part(new T.CylinderGeometry(.21,.24,.26,10),P.wood,[x+.7,.15,z+.75]);
 for(let i=0;i<3;i++)b.box([x+.7,.27+i*.01,z+.75],[.34,.03,.34],P.silk);
 for(let i=0;i<4;i++){
  b.rod([x-1.3+i*.22,0,z+1.05],[x-1.3+i*.22,1.12,z+1.05],.035,P.bamboo,5);
  b.ell([x-1.3+i*.22,1.15,z+1.05],[.06,.05,.06],P.gold,6);
 }
 b.box([x,1.0,z+1.07],[.9,.05,.44],P.paleWood);
 for(const dx of [-.4,.4])b.rod([x+dx,0,z+1.07],[x+dx,.97,z+1.07],.03,P.bamboo,5);
 for(let i=0;i<2;i++)b.box([x-.22+i*.44,.9,z+1.12],[.26,.6,.03],P.deepIce);
 b.rod([x-.65,0,z-1.05],[x-.65,1.5,z-1.05],.04,P.bamboo,5);
 b.box([x-.65,1.36,z-1.03],[.68,.42,.045],P.silk);
 for(let i=0;i<3;i++)b.box([x-.65,1.46-i*.1,z-1.0],[.5,.035,.012],P.deepIce);
 b.part(new T.TorusGeometry(.11,.02,5,12),P.water,[x-.65,1.36,z-1.0]);
 b.rod([x+.95,0,z-1.0],[x+.95,1.2,z-1.0],.035,P.bamboo,5);
 b.part(new T.ConeGeometry(.26,.16,12),P.straw,[x+.95,1.26,z-1.0]);
 b.ell([x+.95,1.35,z-1.0],[.05,.04,.05],P.bambooDark,6);
}));
 add("bamboo","bridge",14,"260 · 竹影拱桥：竹影书斋、瓦顶书屋、花格窗、书案、卷轴、毛笔、砚台、书架、立轴、竹帘、盆栽与石阶",((b,P)=>{
 const x=-9.2,z=-2.8;
 b.box([x,.06,z],[2.4,.12,2.1],P.stone);
 for(const dx of [-.95,.95])for(const dz of [-.8,.8])b.rod([x+dx,.12,z+dz],[x+dx,2.05,z+dz],.06,P.bamboo,7);
 b.box([x,1.08,z-.8],[1.9,1.86,.06],P.silk);
 for(const dx of [-.95,.95])b.box([x+dx,1.08,z],[.06,1.86,1.6],P.silk);
 for(const dx of [-.95,.95])for(const y of [.4,1.1,1.82])b.box([x+dx,y,z],[.07,.06,1.68],P.darkWood);
 for(let i=0;i<4;i++)b.box([x, .42+i*.44,z-.83],[1.9,.035,.03],P.darkWood);
 b.box([x+.95,1.25,z+.25],[.06,1.5,.95],P.wood);
 for(let i=0;i<3;i++)b.box([x+.99, .75+i*.46,z+.25],[.025,.03,.86],P.bambooDark);
 for(let i=0;i<2;i++)b.box([x+.99,1.25,z+.0+i*.46],[.025,.92,.03],P.bambooDark);
 b.box([x+.95,1.3,z-.5],[.06,1.5,.5],P.paleWood);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)b.box([x+.99, .86+i*.44,z-.62+j*.24],[.025,.03,.2],P.bambooDark);
 for(const dx of [-1.1,1.1])b.box([x+dx,.14,z+.3],[.4,.08,.9],P.lightStone);
 b.box([x,2.08,z-.4],[1.3,.075,1.75],P.darkStone,[0,0,.4]);
 b.box([x,2.08,z+.4],[1.3,.075,1.75],P.darkStone,[0,0,-.4]);
 b.box([x,2.4,z],[.16,.12,1.9],P.darkWood);
 for(const dz of [-.86,.86])b.ell([x,2.42,z+dz],[.09,.1,.09],P.gold,7);
 for(const dx of [-.95,.95])b.box([x+dx,2.06,z],[.09,.08,1.6],P.darkWood);
 for(const dz of [-.8,.8])b.facet([[x-.95,1.4,z+dz*.7],[x+.95,1.4,z+dz*.7],[x,2.22,z+dz*.7]],P.silk);
 b.box([x,1.32,z-.76],[1.3,.06,.46],P.paleWood);
 for(const dx of [-.5,.5])for(const dz of [-.16,.16])b.rod([x+dx,0,z-.76+dz],[x+dx,1.28,z-.76+dz],.035,P.darkWood,5);
 b.box([x-.2,1.38,z-.76],[.82,.03,.4],P.silk);
 b.box([x-.2,1.4,z-.76],[.5,.02,.32],P.straw);
 for(let i=0;i<3;i++)b.rod([x-.35+i*.15,1.42,z-.78+i*.04],[x-.35+i*.15,1.42,z-.66+i*.04],.03,P.silk,5);
 for(let i=0;i<3;i++)b.box([x-.34+i*.14,1.42,z-.72+i*.04],[.025,.015,.12],P.darkWood);
 b.box([x+.2,1.38,z-.66],[.36,.025,.26],P.silk);
 b.box([x+.2,1.395,z-.65],[.3,.02,.2],P.darkStone);
 b.rod([x+.35,1.4,z-.64],[x+.46,1.62,z-.6],.02,P.darkWood,5);
 b.ell([x+.47,1.65,z-.6],[.025,.07,.025],P.black,6);
 b.rod([x+.3,1.4,z-.76],[x+.42,1.67,z-.74],.018,P.bamboo,5);
 b.ell([x+.43,1.7,z-.74],[.025,.07,.025],P.black,6);
 b.box([x-.5,1.39,z-.75],[.13,.08,.1],P.darkStone);
 b.ell([x-.5,1.44,z-.75],[.05,.015,.05],P.black,7);
 b.box([x-.66,1.44,z-.74],[.15,.22,.13],P.darkWood);
 for(let i=0;i<3;i++)b.rod([x-.7+i*.045,1.5,z-.74],[x-.68+i*.045,1.78,z-.74],.012,P.bamboo,4);
 b.ell([x+.5,1.44,z-.8],[.06,.1,.06],P.ice,8);
 b.part(new T.CylinderGeometry(.05,.06,.18,9),P.silk,[x+.5,1.52,z-.8]);
 b.rod([x+.5,1.6,z-.8],[x+.64,1.86,z-.78],.016,P.darkWood,4);
 for(let i=0;i<3;i++)b.ell([x+.64+i*.03,1.88+i*.05,z-.78],[.045,.07,.03],P.blossomLight,6);
 b.box([x-.55,1.06,z+.45],[.45,.06,.4],P.wood);
 for(let i=0;i<3;i++)b.rod([x-.6,1.1,z+.48+i*.12],[x-.6,1.32+i*.04,z+.48+i*.12],.028,P.darkWood,5);
 b.box([x+.35,.46,z+.05],[.5,.06,.46],P.wood);
 b.box([x+.35,.78,z-.16],[.5,.5,.05],P.wood,[.14,0,0]);
 for(const dx of [-.19,.19])for(const dz of [-.15,.15])b.rod([x+.35+dx,.03,z+.05+dz],[x+.35+dx,.43,z+.05+dz],.028,P.darkWood,5);
 b.box([x-.72,1.36,z+.76],[.4,1.0,.045],P.silk,[0,.16,0]);
 b.box([x-.72,1.82,z+.72],[.44,.05,.05],P.darkWood,[0,.16,0]);
 b.ell([x-.72,1.5,z+.81],[.07,.1,.015],P.darkWood);
 for(let i=0;i<3;i++)b.ell([x-.72,1.68-i*.15,z+.8],[.06,.055,.015],P.darkStone);
 const bx=x-.35,bz=z+1.0;
 b.part(new T.CylinderGeometry(.16,.2,.3,10),P.sandDark,[bx,.2,bz]);
 for(let i=0;i<4;i++)b.rod([bx+(i%2)*.08-.04,.38+i*.16,bz],[bx+.06,.54+i*.16,bz+.04],.018,P.bamboo,4);
 for(let i=0;i<5;i++)b.ell([bx+.06+(i%2)*.08,.56+i*.18,bz+.04],[.12,.03,.045],P.bamboo,7);
 b.rod([x+1.05,0,z-.95],[x+1.05,1.55,z-.95],.04,P.bamboo,5);
 b.box([x+1.05,1.42,z-.93],[.64,.4,.045],P.silk);
 b.part(new T.TorusGeometry(.12,.02,5,12),P.darkWood,[x+1.05,1.42,z-.9]);
 for(let i=0;i<3;i++)b.box([x+1.05,1.3-i*.075,z-.9],[.44,.03,.012],P.darkWood);
}));
 add("bamboo","bridge",14,"261 · 竹影拱桥：竹影戏台、抬梁瓦顶、皮影屏、幕布、侧面彩旗、鼓架铜锣、演员面具、观众长凳与提灯",((b,P)=>{
 const x=-4.0,z=7.4;
 b.box([x,.14,z],[3.2,.28,1.7],P.stone);
 for(const dx of [-1.35,1.35])for(const dz of [-.6,.6]){
  b.box([x+dx,.34,z+dz],[.3,.18,.3],P.wood);
  b.rod([x+dx,.42,z+dz],[x+dx,1.05,z+dz],.06,P.bamboo,6);
 }
 b.box([x,.66,z],[2.85,.12,1.5],P.paleWood);
 for(let i=0;i<7;i++)b.box([x-.9+i*.3,.73,z],[.025,.025,1.46],P.wood);
 for(const dx of [-1.3,1.3])for(const dz of [-.55,.55]){
  b.rod([x+dx,.72,z+dz],[x+dx,2.62,z+dz],.06,P.darkWood,6);
  b.box([x+dx,.78,z+dz],[.23,.1,.23],P.gold);
 }
 b.box([x-.65,2.95,z],[1.46,.085,1.8],P.darkStone,[0,0,-.46]);
 b.box([x+.65,2.95,z],[1.46,.085,1.8],P.darkStone,[0,0,.46]);
 b.box([x,3.38,z],[.18,.14,1.86],P.darkWood);
 for(const dz of [-.9,.9])b.ell([x,3.4,z+dz],[.12,.12,.12],P.gold,8);
 for(const dx of [-1.3,1.3])for(const dz of [-.8,.8]){
  b.rod([x+dx*.96,2.75,z+dz*.85],[x+dx*1.16,3.03,z+dz*1.02],.045,P.darkWood,5);
  b.ell([x+dx*1.18,3.07,z+dz*1.04],[.07,.06,.07],P.gold,6);
 }
 b.rod([x-.95,2.36,z-.55],[x+.95,2.36,z-.55],.035,P.darkWood,5);
 b.rod([x-.95,2.36,z+.55],[x+.95,2.36,z+.55],.035,P.darkWood,5);
 b.box([x,1.62,z-.58],[2.4,1.8,.06],P.deepRed);
 for(let i=0;i<5;i++)b.box([x-.96+i*.48,1.62,z-.55],[.36,1.64,.02],P.red);
 b.box([x,1.66,z-.5],[1.7,1.2,.035],P.silk);
 b.box([x,1.66,z-.47],[1.6,1.1,.025],P.lamp);
 b.ell([x-.42,1.74,z-.43],[.19,.26,.02],P.black,9);
 b.ell([x+.42,1.58,z-.43],[.16,.22,.02],P.black,9);
 b.rod([x-.42,1.48,z-.42],[x-.42,1.98,z-.42],.015,P.darkWood,4);
 b.rod([x+.42,1.36,z-.42],[x+.42,1.8,z-.42],.015,P.darkWood,4);
 b.rod([x-.42,1.84,z-.41],[x-.12,1.72,z-.41],.012,P.darkWood,4);
 b.rod([x+.42,1.66,z-.41],[x+.72,1.78,z-.41],.012,P.darkWood,4);
 b.box([x-.42,1.74,z-.41],[.25,.28,.01],P.steel);
 b.box([x+.42,1.58,z-.41],[.2,.22,.01],P.deepIce);
 b.box([x,1.22,z-.54],[2.2,.14,.08],P.bambooDark);
 for(const dx of [-1.0,0,1.0]){
  b.rod([x+dx,2.4,z+.62],[x+dx,2.16,z+.62],.012,P.iron,4);
  b.ell([x+dx,2.08,z+.62],[.1,.14,.1],P.lampPink,9);
  b.part(new T.ConeGeometry(.12,.1,8),P.deepRed,[x+dx,2.23,z+.62]);
 }
 b.rod([x-1.38,0,z-.8],[x-1.38,2.8,z-.8],.04,P.bamboo,5);
 for(let i=0;i<3;i++)b.facet([[x-1.38,2.75,z-.8],[x-1.9,2.62,z-.72],[x-1.38,2.42,z-.8]],i%2?P.red:P.gold);
 b.rod([x+1.38,0,z+.8],[x+1.38,2.8,z+.8],.04,P.bamboo,5);
 for(let i=0;i<3;i++)b.facet([[x+1.38,2.75,z+.8],[x+1.9,2.62,z+.72],[x+1.38,2.42,z+.8]],i%2?P.silk:P.deepIce);
 b.box([x,2.44,z+.72],[1.2,.32,.05],P.darkWood);
 for(let i=0;i<4;i++)b.box([x-.42+i*.28,2.44,z+.75],[.14,.16,.02],P.gold);
 b.part(new T.CylinderGeometry(.28,.28,.4,14),P.wood,[x+.65,1.32,z+.2],[0,0,PI/2]);
 for(const s of [-1,1])b.part(new T.CylinderGeometry(.295,.295,.04,14),P.silk,[x+.65+s*.2,1.32,z+.2],[0,0,PI/2]);
 for(const s of [-1,1]){
  b.rod([x+.65+s*.34,0,z+.2],[x+.65+s*.34,.9,z+.2],.035,P.darkWood,5);
  b.rod([x+.65+s*.34,.9,z+.2],[x+.65+s*.1,1.3,z+.2],.035,P.darkWood,5);
 }
 b.rod([x+.65,1.32,z+.2],[x+.9,1.32,z+.4],.025,P.wood,5);b.ell([x+.92,1.32,z+.42],[.06,.06,.06],P.wood,7);
 b.rod([x-.95,1.13,z+.25],[x-.95,1.9,z+.25],.035,P.darkWood,5);
 b.rod([x-1.15,1.86,z+.25],[x-.75,1.86,z+.25],.03,P.darkWood,5);
 b.part(new T.CylinderGeometry(.25,.25,.045,18,1,false,0,TAU),P.gold,[x-.95,1.62,z+.27],[0,0,0]);
 b.ell([x-.95,1.62,z+.27],[.06,.06,.06],P.gold,7);
 b.rod([x-1.05,1.6,z+.25],[x-1.05,1.32,z+.25],.012,P.straw,4);
 b.rod([x-.95,1.38,z+.25],[x-.7,1.6,z+.25],.025,P.wood,5);
 for(let i=0;i<3;i++){
  b.ell([x-.85+i*.85,.98,z+.66],[.11,.13,.03],i%2?P.silk:P.gold,8);
  b.box([x-.85+i*.85,.98,z+.64],[.18,.2,.012],i%2?P.blossomDeep:P.red);
  b.ell([x-.85+i*.85,.98,z+.67],[.045,.035,.015],P.black,6);
 }
 for(let i=0;i<2;i++){
  b.box([x, .45,z+1.35+i*.4],[2.7,.07,.3],P.wood);
  for(const dx of [-1.0,1.0])for(const dz of [-.08,.08])b.rod([x+dx,.02,z+1.35+i*.4+dz],[x+dx,.4,z+1.35+i*.4+dz],.03,P.darkWood,5);
  b.rod([x,1.06,z+1.35+i*.4],[x,1.1,z+1.5+i*.4],.03,P.wood,4);
  for(const dx of [-.55,0,.55])b.box([x+dx,.51,z+1.35+i*.4],[.5,.05,.27],P.silk);
 }
 b.rod([x-1.45,0,z+1.05],[x-1.45,1.1,z+1.05],.04,P.wood,5);
 b.box([x-1.45,.98,z+1.07],[.62,.36,.045],P.silk);
 b.ell([x-1.45,1.0,z+1.1],[.15,.13,.02],P.red,9);
 b.box([x-1.45,.82,z+1.1],[.4,.03,.012],P.darkWood);
}));
 add("bamboo","bridge",14,"262 · 竹影拱桥：棋亭、四角翘檐瓦顶、石棋桌、棋盘、黑白棋子罐、石凳竹凳、茶具、竹帘、灯笼与苔石",((b,P)=>{
 const x=-9.4,z=5.0;
 b.part(new T.CylinderGeometry(1.5,1.58,.14,16),P.stone,[x,.07,z]);
 for(const dx of [-.95,.95])for(const dz of [-.95,.95]){
  b.box([x+dx,.18,z+dz],[.3,.14,.3],P.darkStone);
  b.rod([x+dx,.24,z+dz],[x+dx,2.42,z+dz],.06,P.bamboo,7);
  for(const y of [.72,1.4,1.95])b.part(new T.TorusGeometry(.065,.015,4,10),P.bambooDark,[x+dx,y,z+dz],[PI/2,0,0]);
 }
 for(const s of [-1,1]){
  b.rod([x+s*.95,2.38,z-.95],[x+s*.95,2.38,z+.95],.05,P.bambooDark,6);
  b.rod([x-.95,2.38,z+s*.95],[x+.95,2.38,z+s*.95],.05,P.bambooDark,6);
  for(const t of [-1,1]){
   b.rod([x+s*.95,1.95,z+t*.95],[x,2.38,z+t*.95],.035,P.bamboo,5);
   b.rod([x+s*.95,1.95,z+t*.95],[x+s*.95,2.38,z],.035,P.bamboo,5);
  }
 }
 b.box([x,2.42,z],[2.55,.07,1.5],P.darkStone,[.45,0,0]);
 b.box([x,2.42,z],[2.55,.07,1.5],P.darkStone,[-.45,0,0]);
 b.box([x,2.88,z],[.16,.13,2.1],P.bambooDark);
 for(const dz of [-1.02,1.02])b.ell([x,2.9,z+dz],[.09,.11,.09],P.gold,7);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.9,2.58,z+sz*.7],[x+sx*1.12,2.88,z+sz*.98],.045,P.bambooDark,5);
  b.ell([x+sx*1.14,2.92,z+sz*1.0],[.07,.055,.07],P.gold,6);
 }
 for(let i=0;i<4;i++)b.box([x-.72+i*.48,2.6,z],[.06,.06,1.5],P.bambooDark);
 for(const s of [-1,1])b.box([x+s*.92,1.6,z],[.05,1.35,.85],P.bambooDark);
 for(const dx of [-.8,-.2,.4,.8])b.box([x+dx,1.68,z+.45],[.025,.9,.025],P.bamboo);
 for(let i=0;i<5;i++)b.box([x-.75+i*.37,1.9,z+.45],[.37,.025,.02],P.bambooDark);
 b.part(new T.CylinderGeometry(.4,.46,.62,14),P.stone,[x,.48,z]);
 b.part(new T.CylinderGeometry(.76,.82,.14,16),P.lightStone,[x,.86,z]);
 b.box([x,.94,z],[.9,.04,.9],P.darkStone);
 for(let i=0;i<5;i++)b.box([x-.34+i*.17,.965,z],[.012,.012,.68],P.gold);
 for(let i=0;i<5;i++)b.box([x,.965,z-.34+i*.17],[.68,.012,.012],P.gold);
 for(let i=0;i<8;i++){
  const bxi=x-((i*3)%7)*.08-.12,bzi=z+((i*5)%7)*.08-.22;
  b.ell([bxi,.99,bzi],[.035,.025,.035],i%2?P.black:P.silk,6);
 }
 b.rod([x-.3,.97,z+.3],[x-.12,1.03,z+.26],.022,P.straw,4);
 for(const [dx,dz] of [[.34,.3],[-.34,-.28]]){
  b.part(new T.CylinderGeometry(.11,.12,.18,10),P.wood,[x+dx,.27,z+dz]);
  b.ell([x+dx,.37,z+dz],[.1,.04,.1],dx>0?P.black:P.silk,9);
  b.ell([x+dx,.4,z+dz],[.055,.025,.055],P.darkWood,7);
 }
 b.part(new T.CylinderGeometry(.09,.075,.14,9),P.silk,[x+.22,.99,z-.12]);
 b.part(new T.TorusGeometry(.06,.015,5,10),P.silk,[x+.32,.99,z-.12],[0,PI/2,0]);
 b.part(new T.CylinderGeometry(.06,.05,.1,9),P.gold,[x-.08,.98,z+.14]);
 for(let i=0;i<2;i++)b.ell([x-.08,1.03+i*.05,z+.14],[.04,.07,.04],P.silk,7);
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4;
  const sx2=x+Math.cos(a)*.92,sz2=z+Math.sin(a)*.92;
  b.part(new T.CylinderGeometry(.19,.22,.2,12),P.lightStone,[sx2,.2,sz2]);
  b.ell([sx2,.31,sz2],[.2,.06,.2],P.stone,10);
  b.ell([sx2,.36,sz2],[.16,.03,.16],P.red,9);
 }
 for(let i=0;i<2;i++){
  const bx=x-.05+i*.5,bz=z+.62;
  b.part(new T.CylinderGeometry(.16,.17,.06,10),P.wood,[bx,.46,bz]);
  b.rod([bx,.04,bz],[bx,.43,bz],.03,P.bambooDark,5);
  for(let j=0;j<3;j++){const a=j*TAU/3;b.rod([bx,.1,bz],[bx+Math.cos(a)*.13,.1,bz+Math.sin(a)*.13],.022,P.bambooDark,4);}
  b.part(new T.TorusGeometry(.11,.015,5,10),P.iron,[bx,.25,bz],[PI/2,0,0]);
 }
 for(const dz of [-.65,.65]){
  b.rod([x-.5,2.36,z+dz],[x-.5,2.08,z+dz],.012,P.iron,4);
  b.ell([x-.5,2.0,z+dz],[.09,.12,.09],P.lampPink,8);
  b.part(new T.ConeGeometry(.11,.08,8),P.darkWood,[x-.5,2.11,z+dz]);
 }
 b.ell([x+1.18,.15,z+.72],[.32,.18,.26],P.moss,9);
 b.ell([x-1.2,.13,z-.55],[.3,.16,.28],P.darkStone,9);
 b.ell([x+.3,.13,z-1.2],[.34,.16,.3],P.moss,9);
 for(let i=0;i<3;i++){
  b.box([x-1.45+i*.0,.06,z-1.45+i*.45],[1.0,.04,.34],P.lightStone);
 }
 b.rod([x+1.5,0,z-1.2],[x+1.5,1.55,z-1.2],.04,P.bamboo,5);
 b.box([x+1.5,1.42,z-1.18],[.64,.42,.045],P.silk);
 for(let i=0;i<4;i++)b.ell([x+1.5,1.36+i*.08,z-1.15],[.11,.04,.11],i%2?P.blossom:P.blossomLight,7);
}));
 add("bamboo","bridge",14,"263 · 竹影拱桥：梯田茶山、四层茶垄、茶丛、采茶竹篓、斗笠、晒茶竹席、茶棚、木牌、竹篱、水缸与提灯",((b,P)=>{
 const x=9.2,z=-3.2;
 for(let i=0;i<4;i++){
  const tx=x-1.05+i*.7;
  b.box([tx,.16+i*.18,z],[.62,.32+.36*i,3.3],P.green);
  b.box([tx-.32,.16+i*.18,z],[.06,.4+.36*i,3.34],P.moss);
  b.box([tx-.05,.33+i*.18,z],[.58,.05,3.36],P.green);
  for(let j=0;j<7;j++){
   const cz=z-1.45+j*.48;
   b.ell([tx+.06,.44+i*.18,cz],[.24,.16,.22],j%2?P.green:P.leaf,9);
   b.ell([tx+.14,.54+i*.18,cz+.08],[.12,.08,.12],P.bamboo,7);
  }
 }
 for(let i=0;i<4;i++)b.box([x-1.38,.2,z],[.08,.44,3.36],P.stone);
 for(let i=0;i<4;i++)b.box([x+1.35-i*.7,.2+i*.18,z],[.06,.14,3.34],P.darkWood);
 b.rod([x-1.45,0,z+1.62],[x-1.45,1.1,z+1.62],.04,P.bamboo,5);
 b.rod([x+1.38,0,z+1.62],[x+1.38,1.1,z+1.62],.04,P.bamboo,5);
 b.rod([x-1.45,.55,z+1.62],[x+1.38,.55,z+1.62],.022,P.wood,4);
 b.rod([x-1.45,.86,z+1.62],[x+1.38,.86,z+1.62],.022,P.wood,4);
 for(let i=0;i<8;i++)b.rod([x-1.35+i*.36,0,z+1.62],[x-1.35+i*.36,1.0,z+1.62],.02,P.bamboo,4);
 b.part(new T.CylinderGeometry(.24,.28,.62,14),P.wood,[x+1.0,.31,z+1.85]);
 b.ell([x+1.0,.63,z+1.85],[.24,.03,.24],P.water,10);
 b.part(new T.TorusGeometry(.26,.025,5,14),P.iron,[x+1.0,.49,z+1.85],[PI/2,0,0]);
 b.part(new T.ConeGeometry(.3,.16,14),P.straw,[x-.55,.42,z+1.9]);
 b.ell([x-.55,.48,z+1.9],[.06,.04,.06],P.bambooDark,6);
 const shx=x+.2,shz=z-1.85;
 for(const dx of [-.8,.8])for(const dz of [-.45,.45]){
  b.rod([shx+dx,0,shz+dz],[shx+dx,1.9,shz+dz],.045,P.bamboo,6);
 }
 b.box([shx,1.98,shz],[2.0,.07,1.15],P.straw,[0,0,.1]);
 b.box([shx,2.06,shz],[1.85,.05,1.05],P.bambooDark,[0,0,.1]);
 b.box([shx,1.0,shz],[1.7,.07,.7],P.paleWood);
 for(const dx of [-.65,.65])for(const dz of [-.2,.2])b.rod([shx+dx,0,shz+dz],[shx+dx,.96,shz+dz],.035,P.bambooDark,5);
 for(let i=0;i<2;i++){
  b.part(new T.CylinderGeometry(.34,.34,.045,16),P.straw,[shx-.35+i*.75,1.09+i*.04,shz]);
  b.part(new T.TorusGeometry(.34,.025,5,16),P.bambooDark,[shx-.35+i*.75,1.11+i*.04,shz],[PI/2,0,0]);
  for(let j=0;j<7;j++)b.ell([shx-.35+i*.75-.15+((j*3)%5)*.07,1.13+i*.04,shz-.15+((j*5)%5)*.06],[.06,.025,.06],P.leaf,6);
 }
 for(let i=0;i<3;i++){
  b.part(new T.ConeGeometry(.26,.16,14),P.wood,[shx-.7+i*.55,.92,shz+.55]);
  b.ell([shx-.7+i*.55,.98,shz+.55],[.05,.03,.05],P.bambooDark,6);
 }
 b.rod([shx+.95,0,shz+.3],[shx+.95,1.45,shz+.3],.04,P.bamboo,5);
 b.box([shx+.95,1.32,shz+.32],[.64,.4,.045],P.silk);
 for(let i=0;i<3;i++)b.box([shx+.95,1.42-i*.09,shz+.35],[.44,.03,.012],P.darkWood);
 b.ell([shx+.95,1.3,shz+.35],[.14,.12,.02],P.green,8);
 b.ell([shx+.95,.3,shz+.35],[.12,.06,.12],P.straw,7);
 b.rod([x-1.3,0,z+1.85],[x-1.3,1.5,z+1.85],.04,P.bamboo,5);
 b.ell([x-1.3,1.58,z+1.85],[.09,.12,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.bambooDark,[x-1.3,1.7,z+1.85]);
 for(let i=0;i<4;i++)b.part(new T.CylinderGeometry(.12,.1,.2,9),P.straw,[x-1.0+i*.35,.16+i*.02,z+1.95]);
 b.rod([x-1.0,.26,z+1.95],[x-1.0,.45,z+1.93],.022,P.bambooDark,4);
 b.rod([x-.65,.26,z+1.95],[x-.62,.46,z+1.93],.022,P.bambooDark,4);
 b.ell([x-.3,.38,z+1.95],[.18,.05,.18],P.leaf,8);
}));
 add("bamboo","bridge",14,"264 · 竹影拱桥：药铺、百子柜、药碾、铜秤、葫芦招牌、草帘、药罐、药包、坐凳、捣药臼与提灯",((b,P)=>{
 const x=4.2,z=7.4;
 b.box([x,.07,z],[2.6,.14,1.7],P.stone);
 for(const dx of [-1.0,1.0])for(const dz of [-.62,.62])b.rod([x+dx,.12,z+dz],[x+dx,2.08,z+dz],.06,P.wood,6);
 for(const dx of [-1.0,1.0])b.rod([x+dx,.12,z-.62],[x+dx,.12,z+.62],.055,P.darkWood,5);
 b.box([x,2.04,z],[2.45,.07,1.75],P.darkStone,[0,0,.34]);
 b.box([x,2.04,z],[2.45,.07,1.75],P.darkStone,[0,0,-.34]);
 b.box([x,2.56,z],[.16,.13,1.85],P.darkWood);
 for(const dz of [-.88,.88])b.ell([x,2.58,z+dz],[.09,.1,.09],P.gold,7);
 for(let i=0;i<4;i++)b.box([x-.8+i*.53,2.2,z],[.08,.08,1.72],P.bambooDark);
 b.box([x,1.1,z-.66],[1.95,1.8,.06],P.paleWood);
 b.box([x,1.12,z-.62],[1.8,1.55,.04],P.darkWood);
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  b.box([x-.7+i*.28,1.55-j*.27,z-.59],[.22,.21,.03],P.wood);
  b.box([x-.7+i*.28,1.55-j*.27,z-.56],[.13,.08,.015],P.silk);
  b.ell([x-.7+i*.28,1.49-j*.27,z-.56],[.025,.025,.015],P.gold,5);
 }
 for(let i=0;i<6;i++)b.box([x-.7+i*.28,1.1,z-.59],[.025,.035,.03],P.gold);
 b.box([x,1.04,z-.7],[2.05,.06,.1],P.wood);
 b.box([x,.95,z+.26],[1.96,.1,.72],P.paleWood);
 for(const dx of [-.8,.8])for(const dz of [-.2,.2])b.rod([x+dx,.02,z+.26+dz],[x+dx,.91,z+.26+dz],.035,P.darkWood,5);
 b.box([x,.95,z+.62],[1.9,.7,.06],P.deepRed);
 for(let i=0;i<4;i++)b.box([x-.7+i*.46,.95,z+.66],[.04,.62,.025],P.bambooDark);
 for(let i=0;i<5;i++){
  b.part(new T.CylinderGeometry(.1,.09,.24,9),P.sandDark,[x-.75+i*.28,1.13,z+.28]);
  b.ell([x-.75+i*.28,1.25,z+.28],[.07,.025,.07],P.silk,7);
  b.box([x-.75+i*.28,1.15,z+.42],[.17,.12,.025],P.silk);
  b.box([x-.75+i*.28,1.16,z+.44],[.1,.025,.012],P.red);
 }
 b.box([x+.5,1.05,z+.35],[.55,.05,.44],P.wood);
 b.part(new T.CylinderGeometry(.12,.14,.14,12),P.darkStone,[x+.42,1.15,z+.35]);
 b.part(new T.TorusGeometry(.13,.022,5,14),P.darkStone,[x+.42,1.21,z+.35],[PI/2,0,0]);
 b.rod([x+.42,1.2,z+.35],[x+.62,1.33,z+.4],.03,P.darkStone,5);
 b.rod([x+.42,1.14,z+.35],[x+.36,1.28,z+.35],.03,P.darkStone,5);
 b.rod([x+.62,1.33,z+.4],[x+.62,1.28,z+.4],.03,P.darkStone,5);
 b.part(new T.CylinderGeometry(.05,.06,.11,9),P.gold,[x+.68,1.1,z+.28]);
 b.rod([x+.68,1.17,z+.28],[x+.68,1.34,z+.28],.015,P.darkWood,4);
 b.rod([x+.54,1.32,z+.28],[x+.83,1.32,z+.28],.012,P.gold,4);
 for(const s of [-1,1]){
  b.rod([x+.68+s*.14,1.31,z+.28],[x+.68+s*.14,1.2,z+.28],.005,P.gold,4);
  b.ell([x+.68+s*.14,1.18,z+.28],[.07,.018,.07],P.gold,8);
 }
 b.rod([x-.92,0,z+1.15],[x-.92,1.6,z+1.15],.045,P.wood,5);
 b.box([x-.92,1.48,z+1.17],[.72,.42,.045],P.silk);
 b.part(new T.TorusGeometry(.1,.02,5,14),P.darkWood,[x-.92,1.49,z+1.2]);
 b.part(new T.TorusGeometry(.07,.018,5,12),P.darkWood,[x-.92,1.61,z+1.2]);
 b.box([x-.92,1.32,z+1.2],[.44,.03,.012],P.darkWood);
 b.ell([x-.92,1.72,z+1.15],[.07,.1,.07],P.gold,8);
 b.rod([x-.92,1.82,z+1.15],[x-.92,1.92,z+1.15],.018,P.red,4);
 for(let i=0;i<3;i++){
  b.ell([x+.75+i*.2,1.46,z+1.02-i*.1],[.065,.13,.065],i%2?P.gold:P.silk,8);
  b.rod([x+.75+i*.2,1.56,z+1.02-i*.1],[x+.75+i*.2,1.84,z+1.02-i*.1],.012,P.straw,4);
 }
 b.rod([x+.75,1.84,z+1.02],[x+1.15,1.84,z+.82],.022,P.wood,5);
 b.rod([x-.3,1.02,z-.5],[x-.3,1.86,z-.5],.03,P.darkWood,5);
 b.part(new T.CylinderGeometry(.15,.17,.28,10),P.wood,[x+.85,.24,z-1.05]);
 b.rod([x+.85,.38,z-1.05],[x+.85,.7,z-1.05],.02,P.wood,5);
 b.ell([x+.85,.74,z-1.05],[.08,.09,.08],P.lamp,8);
 b.part(new T.ConeGeometry(.1,.08,8),P.deepRed,[x+.85,.85,z-1.05]);
 for(let i=0;i<4;i++)b.box([x-.8+i*.42,.32,z+1.2],[.3,.5,.04],P.silk,[0,0,.1]);
 b.box([x,.12,z+1.26],[.9,.06,.28],P.paleWood);
 b.rod([x-.4,.04,z+1.26],[x-.4,.22,z+1.26],.03,P.bambooDark,5);b.rod([x+.4,.04,z+1.26],[x+.4,.22,z+1.26],.03,P.bambooDark,5);
 b.box([x+.02,.2,z+1.26],[.5,.05,.22],P.deepIce);
 b.ell([x-.25,.26,z+1.26],[.13,.07,.13],P.green,8);
}));
 add("port","lighthouse",14,"265 · 霓虹货港灯桩：双层集装箱办公室、波纹侧板、角件、暖窗、外挂钢梯、空调外机、屋顶栏杆与灯牌",((b,P)=>{
 const x=7.6,z=-2.0;
 b.box([x,.85,z],[2.7,1.66,1.46],P.red);
 b.box([x+.12,2.47,z+.22],[2.7,1.54,1.46],P.deepIce);
 b.box([x,.1,z],[2.9,.16,1.7],P.concrete);
 for(const [cy,cz,col] of [[.85,z,P.red],[2.47,z+.22,P.deepIce]]){
  for(const s of [-1,1])for(let i=0;i<11;i++){
   b.box([x-.9+i*.18+(cy>2? .12:0),cy,cz+s*.74],[.09,1.52,.045],cy>2?P.steel:P.barnRed);
  }
  for(const dx of [-1.35,1.35])for(const dz of [-.73,.73])for(const dy of [-.78,.78]){
   b.box([x+dx+(cy>2?.12:0),cy+dy,cz+dz],[.14,.16,.14],P.iron);
   b.ell([x+dx+(cy>2?.12:0),cy+dy,cz+dz+.08],[.035,.04,.02],P.gold,5);
  }
 }
 for(const dx of [-1.35,1.35])for(const dz of [-.73,.73])b.box([x+dx+(dz>.1?.12:0),2.47+(dz>.1?0:0),z+dz],[.12,.06,.12],P.iron);
 b.box([x+.62,2.42,z+.965],[.9,.66,.035],P.glass);
 b.box([x+.62,2.42,z+.985],[.98,.74,.03],P.gold);
 b.box([x+.62,2.42,z+.99],[.84,.6,.02],P.glass);
 b.box([x+.62,2.42,z+.97],[.035,.62,.03],P.gold);
 b.box([x+.02,2.46,z+.97],[.36,.24,.02],P.lampCyan);
 b.box([x-.42,2.42,z+.97],[.42,.56,.02],P.glass);
 b.box([x-.42,2.42,z+.98],[.48,.62,.04],P.silk);
 for(const dx of [-.55,.55]){
  b.box([x+dx,.9,z+.74],[.36,.62,.035],P.paleWood);
  b.box([x+dx,.9,z+.76],[.28,.5,.02],P.glass);
  b.box([x+dx,.9,z+.77],[.32,.56,.02],P.gold);
 }
 b.box([x-.5,1.3,z+.74],[.72,.58,.035],P.glass);
 b.box([x-.5,1.3,z+.755],[.62,.48,.02],P.glass);
 b.box([x-.5,1.3,z+.74],[.78,.64,.035],P.paleWood);
 b.box([x-.5,1.3,z+.76],[.7,.56,.02],P.glass);
 b.box([x-.5,1.3,z+.77],[.56,.42,.02],P.lamp);
 for(let i=0;i<3;i++)b.box([x-.68+i*.18,1.3,z+.785],[.03,.42,.02],P.paleWood);
 b.box([x-.98,1.56,z+.78],[.28,.26,.03],P.silk);
 b.ell([x-.98,1.58,z+.8],[.1,.1,.02],P.red,7);
 for(let i=0;i<7;i++)b.box([x+.62+i*.16,1.62,z+.78],[.14,.24,.03],P.silk);
 b.box([x+.98,1.45,z+.8],[.05,.9,.06],P.steel);
 for(const s of [-1,1]){
  b.rod([x+1.5+s*.32,.1,z+1.2],[x+1.4+s*.32,2.6,z+1.2],.045,P.steel,5);
 }
 b.rod([x+1.2,2.6,z+1.2],[x+1.82,2.6,z+1.2],.04,P.steel,5);
 for(let i=0;i<9;i++)b.box([x+1.5,.32+i*.27,z+1.2],[.86,.055,.32],P.steel);
 for(let i=0;i<5;i++){b.rod([x+1.9,.4+i*.52,z+.92],[x+1.9,1.0+i*.52,z+.92],.028,P.steel,5);b.rod([x+1.9,.4+i*.52,z+1.5],[x+1.9,1.0+i*.52,z+1.5],.028,P.steel,5);}
 b.rod([x+1.9,3.48,z+.92],[x+1.9,3.48,z+1.5],.03,P.steel,5);
 b.rod([x+1.9,2.92,z+.92],[x+1.9,2.92,z+1.5],.025,P.steel,5);
 b.rod([x+1.82,3.2,z+.92],[x+1.9,3.48,z+.92],.025,P.steel,4);
 b.rod([x+1.82,3.2,z+1.5],[x+1.9,3.48,z+1.5],.025,P.steel,4);
 for(const [dx,dz] of [[-.35,.4],[.35,.4],[-1.15,-.7],[1.15,-.7],[0,-.7]]){
  b.rod([x+dx+.12,3.24,z+.22+dz],[x+dx+.12,3.9,z+.22+dz],.028,P.steel,5);
 }
 b.rod([x-.95,3.88,z+.62],[x+1.3,3.88,z+.62],.028,P.steel,5);
 b.rod([x-.95,3.5,z+.62],[x+1.3,3.5,z+.62],.022,P.steel,5);
 b.rod([x-.95,3.88,z-.48],[x+1.3,3.88,z-.48],.028,P.steel,5);
 for(const s of [-1,1])b.rod([x-.95,3.88,z+(s>.5?.62:-.48)],[x+1.3,3.88,z+(s>.5?.62:-.48)],.03,P.steel,5);
 b.box([x+.7,2.1,z+1.02],[.6,.44,.22],P.steel);
 b.part(new T.TorusGeometry(.14,.025,5,14),P.iron,[x+.7,2.1,z+1.14]);
 b.box([x+.7,2.1,z+1.15],[.24,.035,.02],P.black);
 for(const dx of [-.28,.28])b.box([x+.7+dx,2.0,z+1.13],[.025,.34,.02],P.iron);
 b.rod([x+.4,1.78,z+1.04],[x+.4,2.02,z+1.04],.025,P.steel,5);
 b.box([x+.4,1.74,z+1.06],[.26,.45,.035],P.darkWood);
 b.ell([x+.4,1.86,z+1.08],[.08,.08,.02],P.lampCyan,7);
 for(let i=0;i<5;i++)b.box([x+.1+i*.13,1.86,z+1.09],[.08,.035,.02],P.silk);
 b.rod([x-.2,2.02,z+1.04],[x-.2,2.36,z+1.04],.025,P.steel,5);
 b.box([x-.2,2.4,z+1.08],[.9,.5,.06],P.silk);
 b.box([x-.2,2.4,z+1.12],[.6,.22,.025],P.deepIce);
 for(let i=0;i<4;i++)b.box([x-.5+i*.2,2.4,z+1.13],[.12,.14,.02],P.gold);
 b.rod([x-.2,2.68,z+1.02],[x-.2,2.9,z+1.02],.03,P.steel,5);
 b.ell([x-.2,2.94,z+1.02],[.07,.07,.07],P.lampRed,7);
 b.box([x-.62,3.3,z+.4],[.72,.62,.55],P.steel);
 for(const dx of [-.2,.2])for(const dz of [-.16,.16])b.rod([x-.62+dx,3.0,z+.4+dz],[x-.62+dx,3.64,z+.4+dz],.04,P.gold,5);
 for(let i=0;i<3;i++)b.box([x-.62,3.18+i*.1,z+.69],[.5,.045,.025],P.iron);
 b.part(new T.CylinderGeometry(.15,.12,.26,10),P.wood,[x+1.35,.23,z+1.55]);
 b.rod([x+1.35,.36,z+1.55],[x+1.35,.85,z+1.55],.018,P.green,4);
 for(let i=0;i<3;i++)b.ell([x+1.35+(i-1)*.08,.9+i*.06,z+1.55],[.09,.07,.09],P.green,7);
 b.part(new T.ConeGeometry(.18,.44,10),P.orange,[x+1.9,.3,z+1.85]);
 b.box([x+1.9,.07,z+1.85],[.42,.06,.42],P.darkStone);
 b.ell([x-1.1,.09,z+1.0],[.28,.08,.28],P.water,8);
 b.pipe([[x-.9,1.6,z+.78],[x-.6,1.4,z+.9],[x-.2,.3,z+1.05],[x+.4,.14,z+1.1]],.03,P.rubber,7,5);
}));
 add("port","lighthouse",14,"266 · 霓虹货港灯桩：港区道闸、红白栏杆、收费岗亭、信号灯、减速带、监控杆、警示牌与隔离栏",((b,P)=>{
 const x=-7.0,z=-1.8;
 b.box([x,.06,z],[3.2,.12,2.0],P.concrete);
 for(let i=0;i<12;i++)b.box([x-1.5+i*.27,.065,z+.98],[.14,.015,.1],P.gold);
 b.box([x+.42,.63,z-.42],[1.22,.98,.92],P.silk);
 for(let i=0;i<4;i++)b.box([x-.16+i*.29,.63,z+.06],[.25,.3,.03],P.red);
 b.box([x+.42,1.72,z-.42],[1.22,.62,.92],P.paleWood);
 for(const s of [-1,1]){
  b.box([x+.42,.9,z-.42+s*.465],[1.05,.52,.04],P.glass);
  b.box([x+.42,.9,z-.42+s*.48],[1.12,.58,.035],P.gold);
  b.box([x+.42,.9,z-.42+s*.49],[.96,.44,.02],P.glass);
 }
 b.box([x+.42,.9,z+.02],[.8,.52,.03],P.glass);
 b.box([x+.42,.9,z+.04],[.9,.6,.04],P.gold);
 b.box([x+.42,.9,z+.052],[.82,.54,.02],P.glass);
 for(let i=0;i<2;i++)b.box([x+.2+i*.46,1.08,z+.06],[.39,.31,.02],P.lampCyan);
 b.box([x+.42,1.56,z+.01],[.92,.1,.03],P.paleWood);
 b.box([x+.42,1.98,z-.42],[1.55,.1,1.25],P.barnRed,[0,0,.04]);
 b.box([x+.42,2.06,z-.42],[1.6,.06,1.3],P.silk,[0,0,.04]);
 b.box([x+.42,2.12,z-.6],[.5,.3,.4],P.steel);
 b.rod([x+.42,2.11,z-.8],[x+.42,2.52,z-.8],.03,P.steel,5);
 b.ell([x+.42,2.56,z-.8],[.07,.07,.07],P.lampRed,7);
 b.rod([x-.12,0,z+.42],[x-.12,.55,z+.42],.07,P.steel,6);
 b.box([x-.12,.09,z+.42],[.34,.18,.34],P.darkStone);
 b.box([x-.12,.86,z+.42],[.3,.3,.3],P.steel);
 for(const y of [.82,1.02]){
  b.rod([x-.12,y,z+.42],[x+1.55,y,z+.42],.045,P.steel,6);
  for(let i=0;i<6;i++)b.box([x+.1+i*.24,y,z+.42],[.2,.075,.075],P.silk);
  for(let i=0;i<5;i++)b.box([x+.22+i*.25,y,z+.42],[.1,.08,.085],P.red);
  b.rod([x+1.55,y-.2,z+.42],[x+1.55,y-.0,z+.42],.04,P.steel,5);
  b.ell([x+1.55,y-.24,z+.42],[.09,.11,.09],P.gold,7);
 }
 b.box([x-.32,2.42,z+.42],[.55,.32,.5],P.wood);
 b.rod([x+.52,0,z+.75],[x+.52,.95,z+.75],.05,P.steel,6);
 b.ell([x+.52,.97,z+.75],[.13,.06,.13],P.lamp,9);
 b.box([x+.52,1.95,z-.1],[.34,.2,.3],P.steel);
 b.rod([x+.52,1.2,z-.1],[x+.52,1.86,z-.1],.045,P.steel,5);
 b.part(new T.CylinderGeometry(.16,.13,.32,10),P.steel,[x+.52,2.28,z-.1]);
 b.rod([x+.52,2.1,z+.24],[x+.52,2.22,z+.24],.04,P.steel,5);
 b.box([x+.52,2.02,z-.42],[1.1,.08,.34],P.darkStone);
 b.box([x+.52,2.04,z-.06],[.36,.34,.06],P.lampCyan);
 b.box([x+.52,2.04,z-.1],[.44,.42,.04],P.steel);
 b.rod([x-.72,0,z+.9],[x-.72,2.0,z+.9],.055,P.steel,6);
 b.box([x-.72,1.95,z+.9],[.55,.5,.28],P.steel);
 for(let i=0;i<3;i++)b.ell([x-.72,2.14-i*.17,z+.74],[.065,.075,.03],[P.lampRed,P.lamp,P.lampCyan][i],7);
 b.box([x-.72,1.84,z+.92],[.72,.42,.08],P.silk);
 b.box([x-.72,1.84,z+.965],[.54,.26,.025],P.darkStone);
 b.box([x-.72,1.84,z+.98],[.34,.14,.015],P.gold,[0,0,PI/4]);
 b.box([x,.05,z+1.0],[3.0,.1,.3],P.gold);
 for(let i=0;i<8;i++)b.box([x-1.3+i*.38,.1,z+1.0],[.18,.02,.3],P.darkStone,[0,0,.35]);
 b.rod([x+.82,0,z-.55],[x+.82,1.9,z-.55],.04,P.steel,5);
 b.box([x+.82,1.85,z-.55],[.34,.2,.42],P.steel,[0,.5,.2]);
 b.ell([x+.82,1.88,z-.38],[.07,.07,.05],P.lampCyan,7);
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   b.rod([x+s*1.45,.08+i*.12,z-.85+i*.45],[x+s*1.45,.72+i*.08,z-.85+i*.45],.035,P.steel,5);
  }
  b.rod([x+s*1.45,.58,z-.95],[x+s*1.45,.58,z+.25],.03,P.steel,5);
  b.rod([x+s*1.45,.38,z-.95],[x+s*1.45,.38,z+.25],.022,P.steel,5);
 }
 b.rod([x-1.32,0,z-.7],[x-1.32,.92,z-.7],.035,P.steel,5);
 b.ell([x-1.32,.95,z-.7],[.055,.06,.055],P.lamp,7);
 b.part(new T.ConeGeometry(.09,.5,10),P.orange,[x+.95,.28,z+.92]);
 b.box([x+.95,.07,z+.92],[.38,.06,.38],P.darkStone);
 b.ell([x+.18,.1,z+1.1],[.32,.06,.18],P.water,8);
}));
 add("port","lighthouse",14,"267 · 霓虹货港灯桩：修船棚、船壳、龙骨、船墩、脚手架、卷扬吊链、油漆桶、滚筒、防尘布、工作灯与告示牌",((b,P)=>{
 const x=7.8,z=2.8;
 b.box([x,.06,z],[3.2,.12,3.2],P.concrete);
 for(const dx of [-1.25,1.25])for(const dz of [-1.3,1.3]){
  b.rod([x+dx,0,z+dz],[x+dx,2.65,z+dz],.075,P.steel,6);
  b.box([x+dx,.1,z+dz],[.34,.16,.34],P.darkStone);
 }
 for(const dz of [-1.3,1.3])b.rod([x-1.25,2.55,z+dz],[x+1.25,2.55,z+dz],.06,P.steel,6);
 for(const dx of [-1.25,1.25])b.rod([x+dx,2.55,z-1.3],[x+dx,2.55,z+1.3],.06,P.steel,6);
 for(const dx of [-1.08,1.08])b.box([x+dx,2.72,z],[.14,.09,3.05],P.steel,[0,0,0]);
 b.box([x,2.78,z],[2.6,.06,3.2],P.steel,[0,0,.04]);
 for(let i=0;i<8;i++)b.box([x-.95+i*.27,2.8,z],[.14,.03,3.14],P.iron,[0,0,.04]);
 b.ell([x,1.05,z+.05],[.62,.58,1.72],P.red,16);
 b.ell([x,.72,z-.0],[.45,.35,1.5],P.barnRed,12);
 b.box([x,.42,z],[.14,.28,3.3],P.darkWood);
 b.rod([x,0,z-1.64],[x,1.42,z-1.55],.07,P.darkWood,6);
 b.rod([x+.62,1.05,z+.05],[x+.58,1.05,z-1.3],.045,P.steel,6);
 b.rod([x-.62,1.05,z+.05],[x-.58,1.05,z-1.3],.045,P.steel,6);
 b.rod([x+.6,1.2,z+1.2],[x+.6,1.0,z-.9],.035,P.paleWood,6);
 b.rod([x-.6,1.2,z+1.2],[x-.6,1.0,z-.9],.035,P.paleWood,6);
 for(const [dx,dz] of [[-.45,-1.2],[.45,-1.2],[-.45,1.15],[.45,1.15]]){
  b.rod([x+dx,.03,z+dz],[x+dx,.62,z+dz],.075,P.wood,6);
  b.box([x+dx,.03,z+dz],[.42,.1,.42],P.darkWood,[.35,0,0]);
 }
 for(const s of [-1,1]){
  b.box([x+s*.63,1.58,z+.2],[.04,.62,.95],P.silk,[.1,0,0]);
  b.box([x+s*.64,1.66,z+.2],[.03,.08,.86],P.lampCyan);
 }
 for(const dx of [-1.12,1.12])for(const dz of [-1.0,1.0]){
  b.rod([x+dx,.1,z+dz],[x+dx,1.15,z+dz],.04,P.steel,5);
  b.rod([x+dx,.1,z+dz],[x+dx*.45,1.15,z+dz*.45],.03,P.steel,4);
 }
 for(const s of [-1,1]){
  b.box([x+s*.97,1.2,z-1.1],[.28,.06,1.8],P.paleWood);
  for(let i=0;i<6;i++)b.box([x+s*.97,1.25,z-1.9+i*.32],[.3,.025,.27],i%2?P.paleWood:P.wood);
  b.box([x+s*1.0,2.12,z-1.1],[.22,.06,1.8],P.paleWood);
  for(let i=0;i<5;i++)b.box([x+s*1.0,2.17,z-1.8+i*.35],[.24,.025,.3],P.paleWood);
  for(const dz of [-1.6,-.5,.5,1.4])b.rod([x+s*1.0,1.2,z+dz],[x+s*1.0,2.55,z+dz],.03,P.steel,5);
  b.rod([x+s*1.0,2.5,z-1.7],[x+s*1.0,2.5,z+1.5],.03,P.steel,5);
  b.rod([x+s*1.0,2.0,z-1.7],[x+s*1.0,2.0,z+1.5],.022,P.steel,5);
 }
 b.rod([x+1.34,.1,z-1.2],[x+.98,2.4,z-1.2],.04,P.steel,5);
 b.rod([x+1.34,.1,z-1.55],[x+.98,2.4,z-1.55],.04,P.steel,5);
 for(let i=0;i<8;i++)b.box([x+1.12+.02*i,.4+i*.25,z-1.38],[.42,.03,.3],P.steel);
 b.rod([x-.8,2.6,z-.2],[x-.8,1.9,z-.2],.014,P.iron,4);
 b.part(new T.TorusGeometry(.09,.022,5,12),P.steel,[x-.8,1.84,z-.2],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.09,.022,5,12),P.steel,[x-.8,1.84,z-.06],[0,PI/2,0]);
 b.pipe([[x-.8,1.82,z-.2],[x-.8,1.5,z-.1],[x-.55,1.32,z+.1]],.017,P.iron,5,4);
 b.part(new T.TorusGeometry(.1,.025,5,12),P.steel,[x-.5,1.3,z+.12],[0,PI/2,0]);
 b.box([x+.15,.55,z+1.65],[1.0,.08,.5],P.wood);
 for(const dx of [-.4,.4])for(const dz of [-.16,.16])b.rod([x+.15+dx,.02,z+1.65+dz],[x+.15+dx,.52,z+1.65+dz],.035,P.darkWood,5);
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.12,.12,.22,12),[P.red,P.steel,P.deepIce][i],[x-.2+i*.28,.69,z+1.65]);
  b.part(new T.TorusGeometry(.121,.018,5,12),P.iron,[x-.2+i*.28,.71,z+1.65],[PI/2,0,0]);
  b.ell([x-.2+i*.28,.8,z+1.65],[.1,.015,.1],[P.red,P.steel,P.deepIce][i],9);
 }
 b.rod([x+.8,.66,z+1.65],[x+.85,.82,z+1.65],.025,P.wood,5);
 b.ell([x+.86,.88,z+1.65],[.06,.14,.06],P.silk,8);
 b.part(new T.CylinderGeometry(.15,.17,.26,10),P.steel,[x+1.32,.2,z+1.7]);
 b.ell([x+1.32,.34,z+1.7],[.14,.02,.14],P.water,8);
 b.part(new T.TorusGeometry(.16,.03,5,12),P.rubber,[x+.7,.08,z+1.9],[PI/2,0,0]);
 b.rod([x-.2,2.7,z-.8],[x-.2,2.4,z-.8],.015,P.iron,4);
 b.box([x-.2,2.34,z-.8],[.34,.14,.22],P.steel);
 b.ell([x-.2,2.28,z-.72],[.13,.04,.1],P.lamp,8);
 b.rod([x+1.25,0,z+1.55],[x+1.25,1.45,z+1.55],.04,P.steel,5);
 b.box([x+1.25,1.33,z+1.57],[.72,.44,.045],P.silk);
 b.box([x+1.25,1.36,z+1.6],[.26,.22,.03],P.steel,[0,0,PI/4]);
 b.box([x+1.25,1.36,z+1.62],[.14,.12,.02],P.red,[0,0,PI/4]);
 for(let i=0;i<3;i++)b.box([x+1.25,1.2-i*.075,z+1.6],[.48,.025,.012],P.darkWood);
 b.rod([x-.9,0,z+1.85],[x-.9,1.55,z+1.85],.04,P.steel,5);
 b.box([x-.9,1.44,z+1.87],[.66,.42,.045],P.silk);
 b.box([x-.9,1.46,z+1.9],[.2,.2,.025],P.lampRed,[0,0,PI/4]);
 for(let i=0;i<3;i++)b.box([x-.9,1.32-i*.08,z+1.9],[.46,.025,.012],P.darkWood);
}));
 add("port","lighthouse",14,"268 · 霓虹货港灯桩：渔市双摊、条纹篷、碎冰鱼台、整鱼、蟹笼、蛤蜊筐、台秤、砍刀、鱼箱、价牌与灯串",((b,P)=>{
 const x=-7.2,z=1.4;
 b.box([x,.025,z],[2.7,.05,3.4],P.darkStone);
 for(let i=0;i<2;i++){
  const cz=z-.85+i*1.7;
  for(const dx of [-.9,.9])for(const dz of [-.62,.62]){
   b.rod([x+dx,0,cz+dz],[x+dx,2.0,cz+dz],.045,P.steel,6);
   b.box([x+dx,.07,cz+dz],[.2,.1,.2],P.darkStone);
  }
  b.box([x,2.06,cz],[2.1,.055,1.5],i?P.barnRed:P.deepIce,[0,0,.08]);
  for(let j=0;j<6;j++)b.box([x-.8+j*.32,2.09,cz],[.16,.055,1.46],j%2?P.silk:P.silk,[0,0,.08]);
  for(let j=0;j<5;j++)b.box([x-.8+j*.4,2.12,cz],[.09,.05,1.46],i?P.silk:P.gold,[0,0,.08]);
  for(let j=0;j<6;j++)b.facet([[x-.92+j*.31,2.03,cz+.66],[x-.76+j*.31,2.03,cz+.66],[x-.84+j*.31,1.82,cz+.68]],j%2?P.gold:P.deepIce);
  b.box([x,.82,cz],[1.72,.08,.94],P.steel);
  b.box([x,.4,cz+.42],[1.72,.72,.05],P.paleWood);
  for(let j=0;j<5;j++)b.box([x-.66+j*.33,.4,cz+.46],[.04,.64,.03],P.wood);
  b.box([x,.88,cz-.05],[1.58,.08,.72],P.lampIce);
  b.box([x,.88,cz-.05],[1.6,.05,.76],P.steel);
  for(let j=0;j<7;j++){
   const fx=x-.66+((j*37)%140)/100+.04,fz=cz-.35+((j*53)%60)/100;
   b.ell([fx,.99,fz],[.065,.055,.19],j%3===0?P.deepIce:j%3===1?P.steel:P.silk,8);
   b.facet([[fx,.99,fz+.15],[fx-.08,.99,fz+.27],[fx+.08,.99,fz+.27]],P.steel);
   b.ell([fx+.035,.99,fz+.09],[.012,.012,.012],P.black,5);
   if(j%2===0)b.ell([fx,.99,fz-.04],[.085,.06,.13],P.silk,8);
  }
  b.box([x+.66,.96,cz+.25],[.3,.09,.24],P.silk);
  b.ell([x+.66,1.04,cz+.25],[.14,.05,.1],P.gold,8);
  b.rod([x+.55,1.04,cz+.42],[x+.55,1.5,cz+.42],.035,P.steel,5);
  b.rod([x+.4,1.48,cz+.42],[x+.7,1.48,cz+.42],.03,P.gold,5);
  for(const s of [-1,1]){
   b.rod([x+.55+s*.15,1.46,cz+.42],[x+.55+s*.15,1.2,cz+.42],.007,P.gold,4);
   b.ell([x+.55+s*.15,1.17,cz+.42],[.11,.03,.11],P.gold,9);
  }
  b.box([x+.55,1.32,cz+.4],[.4,.36,.03],P.silk);
  b.ell([x+.55,1.32,cz+.43],[.14,.1,.02],P.deepIce,9);
  b.box([x+.2,.94,cz-.3],[.5,.05,.24],P.steel);
  b.rod([x+.02,.96,cz-.3],[x+.36,1.05,cz-.3],.06,P.darkWood,5);
  b.rod([x+.36,1.05,cz-.3],[x+.46,1.0,cz-.3],.04,P.steel,5);
  for(let j=0;j<2;j++){
   b.rod([x-.65+j*.9,1.96,cz-.62],[x-.65+j*.9,1.74,cz-.62],.012,P.iron,4);
   b.ell([x-.65+j*.9,1.66,cz-.62],[.08,.11,.08],j?P.lamp:P.lampCyan,8);
   b.part(new T.ConeGeometry(.1,.08,8),P.darkStone,[x-.65+j*.9,1.77,cz-.62]);
  }
  for(let j=0;j<5;j++)b.ell([x-.78+j*.34,2.0,cz+.82],[.04,.055,.04],j%2?P.lamp:P.lampCyan,6);
  b.rod([x-.9,2.03,cz+.82],[x+.9,2.03,cz+.82],.01,P.iron,4);
  if(i===0){
   for(let j=0;j<3;j++){
    b.box([x-.55+j*.3,.2+j*.22,cz-.75],[.52,.36,.62],P.steel);
    for(let k=0;k<4;k++)b.box([x-.55+j*.3,.21+j*.22,cz-.95+k*.13],[.5,.03,.02],P.iron);
    for(let k=0;k<3;k++)b.rod([x-.8+j*.3,.24+j*.22,cz-.98+k*.22],[x-.8+j*.3,.52+j*.22,cz-.98+k*.22],.018,P.steel,4);
    b.ell([x-.55+j*.3,.45+j*.22,cz-.75],[.16,.06,.2],P.orange,8);
   }
   b.rod([x+.5,0,cz-.95],[x+.5,1.45,cz-.95],.04,P.steel,5);
   b.box([x+.5,1.32,cz-.93],[.66,.42,.045],P.silk);
   b.ell([x+.5,1.34,cz-.9],[.16,.13,.02],P.deepIce,8);
   b.facet([[x+.36,1.34,cz-.9],[x+.5,1.48,cz-.9],[x+.64,1.34,cz-.9]],P.deepIce);
   b.box([x+.5,1.14,cz-.9],[.4,.03,.012],P.darkWood);
  }else{
   b.part(new T.CylinderGeometry(.3,.26,.2,12),P.wood,[x-.45,.24,cz-.6]);
   b.ell([x-.45,.34,cz-.6],[.29,.04,.29],P.steel,11);
   for(let j=0;j<6;j++)b.ell([x-.6+((j*29)%30)/100,.36,cz-.72+((j*47)%25)/100],[.08,.04,.055],j%2?P.sandDark:P.silk,7);
   b.part(new T.CylinderGeometry(.28,.25,.2,12),P.wood,[x+.35,.24,cz-.6]);
   b.ell([x+.35,.34,cz-.6],[.27,.04,.27],P.lampIce,11);
   for(let j=0;j<5;j++)b.ell([x+.2+((j*31)%30)/100,.38,cz-.72+((j*43)%22)/100],[.05,.035,.09],P.sandDark,6);
   b.box([x+.35,.52,cz-.6],[.5,.03,.4],P.steel);
   for(let j=0;j<4;j++)b.box([x+.35,.55,cz-.78+j*.12],[.52,.04,.03],P.iron);
  }
  b.box([x+.73,.25,cz+.9],[.46,.4,.42],P.deepIce);
  b.box([x+.73,.48,cz+.9],[.5,.05,.45],P.steel);
  b.rod([x+.73,.52,cz+.9],[x+.73,.72,cz+.9],.02,P.steel,4);b.rod([x+.73,.7,cz+.9],[x+.9,.74,cz+.9],.02,P.steel,4);
  b.rod([x-.2,2.0,cz-.78],[x-.2,1.7,cz-.78],.012,P.iron,4);
  b.ell([x-.2,1.62,cz-.78],[.08,.11,.08],P.lamp,8);
 }
 b.box([x-.75,.3,z+1.55],[.8,.48,.42],P.red);
 b.box([x-.75,.55,z+1.55],[.84,.06,.46],P.steel);
 b.box([x-.75,.42,z+1.55],[.3,.08,.02],P.silk);
 b.rod([x+.4,0,z+1.5],[x+.4,1.55,z+1.5],.04,P.steel,5);
 b.box([x+.4,1.42,z+1.52],[.7,.44,.045],P.silk);
 b.ell([x+.4,1.42,z+1.55],[.16,.13,.02],P.steel,9);
 b.facet([[x+.24,1.42,z+1.55],[x+.4,1.56,z+1.55],[x+.56,1.42,z+1.55]],P.silk);
 b.box([x+.4,1.22,z+1.55],[.44,.03,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.2,.22,.28,10),P.wood,[x+.9,.16,z-1.5]);
 for(let i=0;i<3;i++)b.ell([x+.9+(i-1)*.07,.31,z-1.5],[.1,.09,.1],P.steel,7);
 b.ell([x-1.0,.06,z+.2],[.5,.05,.35],P.water,8);
}));
 add("port","lighthouse",14,"269 · 霓虹货港灯桩：船用燃料站、顶棚、油泵、油枪软管、卧式油罐、阀门、灭火器、沙箱、防撞柱与价牌",((b,P)=>{
 const x=.6,z=6.0;
 b.box([x,.05,z],[3.0,.1,2.2],P.concrete);
 for(let i=0;i<3;i++)b.box([x-1.2+i*.9,.06,z],[.4,.02,.16],P.gold,[0,0,0]);
 for(const dx of [-.95,.95])for(const dz of [-.55,.55]){
  b.rod([x+dx,0,z+dz],[x+dx,2.52,z+dz],.055,P.steel,6);
  b.box([x+dx,.09,z+dz],[.28,.16,.28],P.darkStone);
 }
 b.box([x,2.58,z],[2.6,.1,1.5],P.red);
 b.box([x,2.67,z],[2.64,.05,1.54],P.silk);
 for(let i=0;i<4;i++)b.box([x-1.0+i*.65,2.66,z],[.16,.04,1.5],P.gold);
 b.box([x,2.47,z],[2.4,.05,.14],P.lamp);
 b.box([x-.6,2.4,z],[1.2,.06,.08],P.steel);
 b.box([x+.15,2.16,z+.7],[1.2,.4,.06],P.silk);
 b.box([x+.15,2.16,z+.74],[1.04,.28,.02],P.darkStone);
 for(let i=0;i<4;i++)b.box([x-.2+i*.24,2.16,z+.76],[.11,.13,.02],P.gold);
 b.part(new T.ConeGeometry(.13,.22,10),P.gold,[x-.52,2.16,z+.78],[0,0,PI/2]);
 b.box([x-.32,2.16,z+.78],[.24,.045,.02],P.deepIce);
 b.part(new T.CylinderGeometry(.2,.22,.08,12),P.steel,[x-.4,.3,z+.15]);
 b.box([x-.4,.32,z+.15],[.42,.9,.34],P.red);
 b.box([x-.4,1.15,z+.15],[.46,.1,.38],P.steel);
 b.box([x-.4,.86,z+.33],[.3,.24,.03],P.darkStone);
 b.box([x-.4,.87,z+.35],[.25,.18,.02],P.lampCyan);
 b.box([x-.4,.62,z+.34],[.25,.12,.02],P.silk);
 b.part(new T.TorusGeometry(.075,.018,5,12),P.gold,[x-.4,.35,z+.35]);
 b.pipe([[x-.25,.85,z+.3],[x-.05,.76,z+.45],[x+.1,.5,z+.5],[x+.02,.4,z+.42]],.03,P.rubber,8,5);
 b.box([x+.02,.38,z+.42],[.13,.18,.09],P.steel);
 b.rod([x-.02,.48,z+.4],[x+.07,.56,z+.38],.022,P.red,5);
 b.box([x+.02,.28,z+.42],[.2,.06,.16],P.darkStone);
 b.rod([x-.75,.06,z-.85],[x-.75,1.05,z-.85],.035,P.steel,5);
 b.box([x-.75,.92,z-.85],[.46,.18,.02],P.silk);
 for(let i=0;i<3;i++)b.box([x-.75,1.0-i*.06,z-.83],[.36,.035,.01],P.darkWood);
 for(const s of [-1,1])b.rod([x-.75+s*.2,.05,z-.85],[x-.75+s*.2,.93,z-.85],.035,P.steel,5);
 b.part(new T.CylinderGeometry(.4,.4,1.5,16),P.silk,[x+.65,.55,z-.55],[0,0,PI/2]);
 for(const dx of [-.5,.5]){
  b.box([x+.65+dx,.28,z-.55],[.16,.5,.86],P.steel);
  b.box([x+.65+dx,.03,z-.55],[.5,.1,.95],P.darkStone);
  b.part(new T.TorusGeometry(.405,.03,5,18),P.steel,[x+.65+dx,.55,z-.55],[0,PI/2,0]);
 }
 for(let i=0;i<4;i++)b.ell([x+.35+i*.2,.88,z-.55],[.09,.09,.075],P.steel,7);
 b.box([x+.16,.55,z-.16],[.02,.12,.24],P.steel);
 b.box([x+.16,.55,z+.02],[.2,.2,.02],P.gold,[0,0,PI/4]);
 b.box([x+.16,.55,z+.04],[.1,.1,.015],P.deepRed,[0,0,PI/4]);
 b.pipe([[x+.45,.5,z-.55],[x+.4,.88,z-.4],[x+.32,1.1,z+.1],[x-.2,1.0,z+.15]],.055,P.iron,8,5);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.red,[x+.1,1.02,z+.16],[PI/2,0,0]);
 b.rod([x+.1,1.02,z+.16],[x+.1,1.02,z+.3],.02,P.gold,4);
 b.rod([x+.65,.88,z-.55],[x+.65,1.22,z-.55],.035,P.steel,5);
 b.ell([x+.65,.9,z-.55],[.1,.04,.1],P.lampCyan,8);
 b.part(new T.TorusGeometry(.08,.02,5,12),P.steel,[x+.65,1.06,z-.46],[0,PI/2,0]);
 b.box([x-.95,.42,z-.7],[.4,.62,.24],P.red);
 b.box([x-.95,.7,z-.7],[.3,.15,.18],P.steel);
 b.pipe([[x-.95,.65,z-.6],[x-.9,.8,z-.45],[x-.78,.72,z-.35]],.025,P.black,6,4);
 b.rod([x-.6,.06,z-.8],[x-.6,.4,z-.8],.035,P.steel,5);
 b.box([x-.6,.36,z-.8],[.34,.32,.2],P.gold);
 for(let i=0;i<6;i++)b.ell([x-.65+i*.03,.53,z-.8],[.04,.03,.03],i%2?P.sandDark:P.straw,6);
 for(const dx of [-1.15,.15,-.95,.85,.98]){
  b.part(new T.CylinderGeometry(.07,.08,.55,10),P.gold,[x+dx,.3,z+1.0]);
  b.part(new T.CylinderGeometry(.085,.085,.09,10),P.silk,[x+dx,.31,z+1.0]);
  b.part(new T.CylinderGeometry(.085,.085,.09,10),P.darkStone,[x+dx,.5,z+1.0]);
  b.box([x+dx,.07,z+1.0],[.24,.06,.24],P.steel);
 }
 b.box([x,.15,z+.98],[1.4,.03,.18],P.steel);
 b.part(new T.TorusGeometry(.18,.04,5,14),P.orange,[x-.82,1.02,z+.58]);
 b.part(new T.TorusGeometry(.17,.02,5,14),P.silk,[x-.82,1.02,z+.56]);
 b.rod([x+.98,0,z+.78],[x+.98,1.5,z+.78],.04,P.steel,5);
 b.box([x+.98,1.36,z+.78],[.7,.44,.045],P.silk);
 b.ell([x+.98,1.38,z+.81],[.15,.14,.02],P.red,8);
 for(let i=0;i<3;i++)b.box([x+.98,1.24-i*.08,z+.81],[.46,.03,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.13,.15,.26,10),P.steel,[x+1.3,.26,z-.95]);
 b.rod([x+1.3,.38,z-.95],[x+1.3,.65,z-.95],.02,P.steel,4);
 b.ell([x+1.3,.27,z-.95],[.13,.02,.13],P.water,8);
 b.ell([x-.3,.08,z+.7],[.5,.06,.3],P.water,9);
 b.ell([x-1.2,.07,z+.55],[.3,.06,.2],P.water,8);
}));
 add("port","lighthouse",14,"270 · 霓虹货港灯桩：仓库装卸口、卷帘门、月台、防撞胶条、登车板、托盘货箱、手推叉车、警示条、门灯与编号牌",((b,P)=>{
 const x=-7.0,z=4.6;
 b.box([x,1.65,z-.7],[3.0,3.3,.18],P.concrete);
 for(let i=0;i<10;i++)b.box([x-1.35+i*.3,1.65,z-.59],[.05,3.2,.03],P.darkStone);
 b.box([x,2.9,z-.55],[3.2,.16,.3],P.steel);
 b.box([x,2.7,z-.55],[3.2,.08,.36],P.steel);
 b.box([x,.55,z+.12],[3.0,.9,1.1],P.concrete);
 for(let i=0;i<8;i++)b.box([x-1.3+i*.37,.58,z+.68],[.25,.05,.24],P.steel);
 b.box([x,1.02,z+.66],[3.0,.07,.1],P.gold);
 for(let i=0;i<10;i++)b.box([x-1.35+i*.3,1.02,z+.66],[.15,.075,.11],P.darkStone);
 b.box([x,1.65,z-.48],[1.62,2.1,.08],P.darkStone);
 for(let i=0;i<9;i++)b.box([x, .72+i*.23,z-.42],[1.62,.2,.05],P.steel);
 for(let i=0;i<6;i++)b.box([x-.68+i*.27,.74+i*.16,z-.39],[.025,.18,.035],P.iron);
 for(const dx of [-.86,.86]){
  b.box([x+dx,1.65,z-.44],[.16,2.2,.12],P.gold);
  b.ell([x+dx,1.65,z-.36],[.08,.11,.04],P.lampCyan,8);
 }
 b.box([x,2.82,z-.44],[1.85,.16,.14],P.gold);
 b.box([x-.72,2.82,z-.36],[.12,.08,.02],P.black);b.box([x+.72,2.82,z-.36],[.12,.08,.02],P.black);
 b.rod([x-.6,2.78,z-.4],[x-.6,1.95,z-.4],.04,P.steel,5);
 for(let i=0;i<3;i++)b.box([x-.6,2.3-i*.22,z-.37],[.24,.17,.03],i%2?P.steel:P.red);
 for(let i=0;i<4;i++)for(const s of [-1,1])b.rod([x+s*.42,.07,z+.3+i*.18],[x+s*.42,.95,z+.3+i*.18],.075,P.rubber,6);
 for(let i=0;i<3;i++)for(const s of [-1,1])b.ell([x+s*.42,.94-i*.24,z+.3+i*.18],[.085,.14,.085],P.rubber,7);
 for(const dx of [-1.65,1.65])for(const dz of [-.3,.5]){
  b.rod([x+dx,.07,z+dz],[x+dx,1.75,z+dz],.06,P.steel,6);
  b.box([x+dx,.09,z+dz],[.3,.16,.3],P.darkStone);
 }
 for(const dx of [-1.65,1.65])b.box([x+dx,1.72,z+.1],[.1,.1,1.2],P.steel);
 b.rod([x-1.65,1.5,z+.55],[x-1.65,.85,z+1.45],.04,P.steel,5);
 b.box([x-1.6,.7,z+1.42],[.5,.06,.24],P.steel,[0,0,-.5]);
 for(let i=0;i<3;i++)b.box([x-1.8+i*.02,.5+i*.2,z+1.2+i*.02],[.42,.058,.24],P.steel,[0,0,-.5]);
 b.box([x,1.55,z-.42],[2.74,.26,.1],P.gold,[0,0,0]);
 for(let i=0;i<10;i++)b.box([x-1.2+i*.27,1.55,z-.36],[.14,.22,.04],P.darkStone,[0,0,.4]);
 b.box([x-.85,1.86,z-.4],[.16,.08,.02],P.silk);
 b.rod([x-.3,0,z+.8],[x-.3,1.12,z+.8],.06,P.steel,6);
 for(const dx of [-.28,.28])b.rod([x-.3+dx,0,z+.68],[x-.3+dx,.42,z+.68],.045,P.steel,5);
 b.rod([x-.58,1.15,z+.8],[x-.02,1.15,z+.8],.045,P.steel,6);
 b.rod([x-.58,1.15,z+.8],[x-.58,.35,z+.8],.035,P.steel,5);
 b.rod([x-.02,1.15,z+.8],[x-.02,.35,z+.8],.035,P.steel,5);
 b.box([x-.3,.44,z+.8],[.6,.05,.3],P.paleWood);
 for(let i=0;i<3;i++)b.box([x-.72+.04,.52+i*.27,z+.7],[.24,.2,.5],P.deepIce);
 for(let i=0;i<3;i++)b.box([x-.72,.56+i*.27,z+.48],[.3,.1,.06],P.steel);
 b.part(new T.TorusGeometry(.1,.028,5,12),P.rubber,[x-.3,.12,z+1.12],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.1,.028,5,12),P.rubber,[x-.3,.12,z+1.3],[0,PI/2,0]);
 b.rod([x-.48,1.13,z+1.2],[x-.3,.72,z+1.2],.03,P.steel,5);
 b.box([x-.3,.32,z+1.2],[.6,.06,.4],P.paleWood);
 for(let i=0;i<3;i++)b.box([x-.5+i*.2,.13,z+1.2],[.14,.04,.3],P.paleWood);
 for(let i=0;i<4;i++){
  b.box([x-.7+i*.38,.19+i*.03,z+1.08],[.5,.33,.42],i%2?P.paleWood:P.sandDark,[0,.15,0]);
  b.box([x-.7+i*.38,.38+i*.03,z+1.08],[.46,.03,.38],P.silk,[0,.15,0]);
  b.ell([x-.7+i*.38,.42+i*.03,z+1.09],[.06,.03,.06],i%2?P.red:P.deepIce,6);
 }
 for(let i=0;i<3;i++){
  b.box([x+.55+i*.24,.22+i*.3,z+.95-i*.05],[.48,.3,.44],P.paleWood,[0,-.1,0]);
  b.box([x+.55+i*.24,.38+i*.3,z+.95-i*.05],[.5,.04,.46],P.silk,[0,-.1,0]);
  b.rod([x+.55+i*.24,.4+i*.3,z+.76-i*.05],[x+.55+i*.24,.4+i*.3,z+1.14-i*.05],.015,P.darkWood,4);
  b.rod([x+.55+i*.24,.2+i*.3,z+.86-i*.05],[x+.55+i*.24,.63+i*.3,z+.86-i*.05],.015,P.darkWood,4);
 }
 b.box([x-1.15,.58,z+.75],[.55,.36,.5],P.darkStone);
 b.box([x-1.15,.77,z+.75],[.5,.05,.45],P.steel);
 for(let i=0;i<3;i++)b.box([x-1.28+i*.14,.8,z+.75],[.1,.05,.3],P.silk);
 b.rod([x+.6,0,z+.95],[x+.6,1.55,z+.95],.04,P.steel,5);
 b.box([x+.6,1.42,z+.95],[.7,.44,.045],P.silk);
 b.ell([x+.6,1.44,z+.98],[.16,.12,.02],P.gold,9);
 for(let i=0;i<3;i++)b.box([x+.6,1.3-i*.08,z+.98],[.46,.03,.012],P.darkWood);
 b.part(new T.ConeGeometry(.16,.42,10),P.orange,[x-.95,.28,z+1.65]);
 b.box([x-.95,.07,z+1.65],[.38,.06,.38],P.darkStone);
 b.part(new T.CylinderGeometry(.14,.12,.3,10),P.red,[x-.4,.25,z+1.6]);
 b.rod([x-.4,.4,z+1.6],[x-.4,.6,z+1.6],.03,P.steel,5);
 b.ell([x-.4,.62,z+1.6],[.1,.06,.1],P.steel,8);
}));
 add("port","lighthouse",14,"271 · 霓虹货港灯桩：货柜天台泳池酒吧、叠柜、泳池、扶手梯、水纹、躺椅、遮阳伞、吧台、酒瓶、串灯与霓虹牌",((b,P)=>{
 const x=7.4,z=5.4;
 b.box([x,.68,z],[2.5,1.25,1.65],P.steel);
 for(const s of [-1,1])for(let i=0;i<9;i++)b.box([x-.95+i*.24,.68,z+s*.83],[.1,1.18,.04],P.gold);
 b.box([x,2.14,z],[2.56,1.65,1.72],P.deepIce);
 for(const s of [-1,1])for(let i=0;i<9;i++)b.box([x-.95+i*.24,2.14,z+s*.87],[.1,1.4,.04],P.steel);
 for(const dx of [-1.26,1.26])for(const dz of [-.84,.84])b.box([x+dx,2.14,z+dz],[.15,.15,.15],P.iron);
 for(const dx of [-1.26,1.26])for(const dz of [-.84,.84])b.box([x+dx,.68,z+dz],[.15,.15,.15],P.iron);
 b.box([x,2.98,z],[2.4,.1,1.56],P.paleWood);
 for(let i=0;i<7;i++)b.box([x,3.04,z-.65+i*.22],[2.36,.02,.025],P.wood);
 const px=x-.55,pz=z;
 b.box([px,2.76,pz-.62],[1.45,.75,.08],P.silk);
 b.box([px,2.76,pz+.62],[1.45,.75,.08],P.silk);
 b.box([px-.72,2.76,pz],[.08,.75,1.3],P.silk);
 b.box([px+.72,2.76,pz],[.08,.75,1.3],P.silk);
 b.box([px,2.42,pz],[1.5,.16,1.34],P.steel);
 b.box([px,3.11,pz],[1.32,.06,1.08],P.water);
 b.box([px,3.17,pz],[1.2,.025,.94],P.lampIce);
 b.part(new T.TorusGeometry(.34,.025,5,16),P.silk,[px,3.19,pz+.16],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.24,.022,5,14),P.steel,[px,3.2,pz-.22],[PI/2,0,0]);
 b.box([px-.74,2.88,pz],[.05,.62,.6],P.steel);
 for(const s of [-1,1])b.box([px-.78,2.94,pz+s*.26],[.05,.84,.05],P.gold);
 for(let i=0;i<4;i++)b.box([px-.78,2.64+i*.19,pz],[.05,.035,.46],P.steel);
 b.part(new T.TorusGeometry(.25,.04,5,16),P.orange,[px+.45,3.24,pz+.3],[PI/2,0,0]);
 b.ell([px+.42,3.2,pz+.3],[.2,.08,.16],P.silk,9);
 const bx=x+.62,bz=z;
 b.box([bx,3.3,bz+.45],[.72,.09,.46],P.paleWood);
 b.box([bx,3.65,bz+.62],[.72,.5,.05],P.darkWood);
 b.box([bx,3.66,bz+.65],[.6,.36,.02],P.glass);
 for(let i=0;i<4;i++)b.ell([bx-.22+i*.13,3.7,bz+.67],[.05,.09,.02],i%2?P.lampCyan:P.lampPink,7);
 for(const dx of [-.28,.28])b.rod([bx+dx,3.02,bz+.45],[bx+dx,3.26,bz+.45],.035,P.steel,5);
 for(let i=0;i<4;i++){
  b.part(new T.CylinderGeometry(.045,.055,.26,8),[P.gold,P.deepIce,P.red,P.silk][i],[bx-.24+i*.14,3.48,bz+.32]);
  b.ell([bx-.24+i*.14,3.62,bz+.32],[.035,.06,.035],[P.gold,P.deepIce,P.red,P.silk][i],6);
 }
 b.part(new T.CylinderGeometry(.1,.07,.18,9),P.gold,[bx+.28,3.42,bz+.3]);
 b.pipe([[bx+.2,3.45,bz+.3],[bx+.12,3.5,bz+.22],[bx+.12,3.58,bz+.12]],.026,P.gold,6,4);
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.07,.07,.2,9),P.wood,[bx-.18+i*.2,3.26,bz+.62]);
  b.rod([bx-.18+i*.2,3.25,bz+.62],[bx-.18+i*.2,2.42,bz+.62],.035,P.steel,5);
  b.ell([bx-.18+i*.2,2.4,bz+.62],[.14,.028,.14],P.blossomDeep,9);
 }
 b.part(new T.CylinderGeometry(.09,.1,.3,10),P.steel,[bx+.15,.28,z+1.0]);
 b.rod([bx+.15,.42,z+1.0],[bx+.15,.9,z+1.0],.03,P.steel,5);
 b.part(new T.ConeGeometry(.72,.25,14),P.silk,[bx+.1,2.15,z+.95]);
 b.part(new T.TorusGeometry(.42,.02,5,14),P.deepIce,[bx+.1,2.1,z+.95],[PI/2,0,0]);
 b.ell([bx+.1,2.3,z+.95],[.04,.05,.04],P.gold,6);
 for(const [lx,lz] of [[bx-.85,z+.8],[bx+.85,z+.55]]){
  b.box([lx,3.12,lz],[.55,.06,.9],P.wood,[0,.15*lx,0]);
  b.box([lx,3.42,lz-.36],[.55,.6,.06],P.paleWood,[.3,0,0]);
  b.box([lx,3.38,lz-.28],[.5,.5,.05],P.lampCyan,[.3,0,0]);
  for(const dx of [-.18,.18])for(const dz of [-.32,.32])b.rod([lx+dx,3.03,lz+dz],[lx+dx,3.1,lz+dz],.03,P.steel,5);
 }
 b.rod([x+.9,3.02,z-.65],[x+.9,4.05,z-.65],.035,P.steel,5);
 b.rod([x+.9,4.0,z-.65],[x+.9,4.0,z-1.25],.03,P.steel,5);
 b.box([x+.9,3.68,z-1.1],[.05,.6,.42],P.darkStone);
 for(let i=0;i<4;i++)b.ell([x+.9,3.88-i*.13,z-1.12],[.022,.05,.07],i%2?P.lampPink:P.lampCyan,6);
 for(const dz of [-.7,.6])b.rod([bx+ (dz<0?-.9:.9),3.05,z+dz],[bx+(dz<0?-.9:.9),3.72,z+dz],.03,P.steel,5);
 b.pipe([[x-.9,3.7,z-.78],[x-.4,3.8,z-.84],[x+.1,3.7,z-.84],[x+.9,3.76,z-.78],[x+.92,3.72,z+.7],[x+.2,3.64,z+.8],[x-.4,3.7,z+.8],[x-.9,3.72,z+.7]],.008,P.iron,4,8);
 for(let i=0;i<9;i++){
  const a=i*TAU/9,px2=x+Math.cos(a)*1.08,pz2=z+Math.sin(a)*.72;
  b.ell([px2,3.68+((i%2)?.07:-.03),pz2],[.045,.06,.045],i%2?P.lamp:P.lampPink,6);
 }
 b.ell([x-.4,3.31,z-.1],[.26,.08,.2],P.silk,9);
 b.rod([x-.4,3.35,z-.32],[x-.4,3.36,z-.1],.03,P.silk,4);
 b.box([x-.54,3.34,z+.12],[.18,.11,.03],P.darkWood);
 b.box([x+.1,3.35,z-.3],[.3,.05,.22],P.silk);
 for(let i=0;i<5;i++)b.part(new T.ConeGeometry(.14,.3,10),P.orange,[x-1.32+i*.26,.2,z+1.02]);
 b.box([x-1.3,.14,z+1.02],[1.4,.06,.28],P.darkStone);
 b.ell([x+1.32,.08,z+1.05],[.34,.08,.24],P.water,8);
}));
 add("port","lighthouse",14,"272 · 霓虹货港灯桩：港务自行车租赁点、四辆自行车、条纹遮阳篷、租车柜台、头盔架、打气筒、锁链、地图牌与灯箱",((b,P)=>{
 const x=3.8,z=6.2;
 b.box([x,.05,z],[3.3,.1,2.2],P.concrete);
 for(const dx of [-1.35,1.35])for(const dz of [-.75,.75]){
  b.rod([x+dx,0,z+dz],[x+dx,2.35,z+dz],.055,P.steel,6);
  b.box([x+dx,.1,z+dz],[.3,.16,.3],P.darkStone);
 }
 b.box([x,2.42,z],[3.2,.08,1.95],P.red,[0,0,.05]);
 for(let i=0;i<5;i++)b.box([x-.88+i*.44,2.45,z],[.22,.06,1.9],i%2?P.silk:P.silk,[0,0,.05]);
 for(const dx of [-1.35,1.35])for(const dz of [-.75,.75]){b.rod([x+dx,2.3,z+dz],[x+dx*1.15,1.3,z+dz*1.2],.02,P.straw,4);}
 b.box([x-.55,.42,z-.55],[1.15,.72,.48],P.paleWood);
 b.box([x-.55,.8,z-.55],[1.23,.08,.54],P.darkWood);
 b.box([x-.55,.64,z-.3],[.9,.34,.03],P.glass);
 b.box([x-.55,.64,z-.27],[.74,.22,.02],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x-.78+i*.22,.66,z-.25],[.12,.08,.015],P.gold);
 b.box([x-.55,.84,z-.74],[.8,.42,.05],P.silk);
 b.box([x-.55,.84,z-.71],[.52,.26,.025],P.deepIce);
 b.ell([x-.55,.84,z-.68],[.11,.11,.02],P.silk,8);
 for(const i of [1,2,3])b.ell([x-.55+(i-1)*.25,.98,z-.68],[.06,.06,.02],P.gold,6);
 b.rod([x+.05,0,z-.6],[x+.05,2.3,z-.6],.04,P.steel,5);
 b.box([x+.05,2.32,z-.6],[.75,.36,.1],P.darkStone);
 b.box([x+.05,2.34,z-.54],[.66,.27,.04],P.lampCyan);
 b.box([x+.05,2.34,z-.51],[.28,.19,.02],P.deepIce);
 for(let i=0;i<4;i++)b.box([x-.18+i*.15,2.34,z-.5],[.04,.1,.012],P.black);
 const cols=[P.red,P.deepIce,P.orange,P.steel];
 for(let i=0;i<4;i++){
  const bx=x+.42,bz=z-.98+i*.55,bc=cols[i];
  for(const wx of [bx-.44,bx+.44]){
   b.part(new T.TorusGeometry(.29,.035,5,18),P.darkWood,[wx,.33,bz]);
   b.ell([wx,.33,bz],[.055,.055,.055],P.gold,7);
   for(let j=0;j<6;j++){const a=j*PI/6;b.rod([wx,.33,bz],[wx+Math.cos(a)*.26,.33+Math.sin(a)*.26,bz],.01,P.steel,4);}
  }
  b.rod([bx-.44,.33,bz],[bx-.12,.82,bz],.03,bc,6);
  b.rod([bx-.12,.82,bz],[bx+.25,.82,bz],.03,bc,6);
  b.rod([bx+.25,.82,bz],[bx+.0,.33,bz],.028,bc,6);
  b.rod([bx+.0,.33,bz],[bx-.44,.33,bz],.026,bc,6);
  b.rod([bx+.25,.82,bz],[bx+.44,.33,bz],.026,P.steel,6);
  b.rod([bx+.25,.82,bz],[bx+.27,1.06,bz],.028,P.steel,6);
  b.rod([bx+.08,1.07,bz],[bx+.5,1.07,bz],.026,P.steel,6);
  b.rod([bx+.27,1.06,bz],[bx+.5,1.09,bz],.024,P.wood,5);
  b.ell([bx+.5,1.09,bz],[.055,.032,.032],P.darkWood,7);
  b.box([bx-.14,.86,bz],[.24,.05,.14],P.darkWood);
  b.rod([bx-.1,.84,bz],[bx-.06,.8,bz],.022,P.steel,5);
  b.ell([bx-.0,.33,bz],[.07,.07,.05],P.steel,8);
  b.rod([bx-.02,.33,bz],[bx-.2,.56,bz],.02,P.steel,5);b.rod([bx-.02,.33,bz],[bx+.2,.16,bz],.02,P.steel,5);
  b.part(new T.TorusGeometry(.21,.02,5,14),P.straw,[bx+.0,.33,bz],[0,PI/2,0]);
  b.box([bx+.44,.68,bz],[.26,.24,.3],P.paleWood);
  for(let j=0;j<2;j++)b.box([bx+.44,.6+j*.14,bz],[.22,.015,.28],P.steel);
  b.box([bx-.44,.7,bz],[.28,.04,.2],P.steel);
  b.ell([bx-.44,.78,bz],[.11,.12,.1],bc,8);
  b.ell([bx-.44,.85,bz+.04],[.06,.07,.06],P.silk,7);
  b.part(new T.TorusGeometry(.06,.015,5,12),P.steel,[bx+.2,1.01,bz],[0,PI/2,0]);
  b.part(new T.TorusGeometry(.06,.015,5,12),P.steel,[bx+.3,1.14,bz],[PI/2,0,0]);
 }
 b.rod([x-1.1,0,z+1.0],[x-1.1,1.42,z+1.0],.04,P.steel,5);
 b.box([x-1.1,1.3,z+1.0],[.72,.46,.045],P.silk);
 b.ell([x-1.1,1.32,z+1.03],[.16,.13,.02],P.deepIce,9);
 for(let i=0;i<4;i++)b.box([x-1.1,1.42-i*.08,z+1.03],[.46,.03,.012],P.darkWood);
 b.rod([x+1.15,0,z+1.0],[x+1.15,1.2,z+1.0],.035,P.steel,5);
 b.box([x+1.15,1.04,z+1.0],[.5,.8,.08],P.darkStone);
 for(let i=0;i<3;i++)b.box([x+1.15,.8+i*.22,z+1.05],[.4,.18,.025],P.steel);
 b.box([x+1.15,1.1,z+1.08],[.3,.16,.015],P.lampCyan);
 for(let i=0;i<2;i++){b.box([x+1.3+i*.13,.57,z+1.05],[.04,.04,.02],P.gold);b.box([x+1.3+i*.13,.57,z+1.07],[.025,.025,.01],P.black);}
 b.part(new T.CylinderGeometry(.06,.07,.66,10),P.steel,[x-.85,.35,z+1.14]);
 b.part(new T.TorusGeometry(.06,.016,5,12),P.gold,[x-.85,.7,z+1.14]);
 b.box([x-.85,.05,z+1.14],[.3,.06,.22],P.steel);
 b.pipe([[x-.85,.4,z+1.0],[x-.85,.3,z+.7],[x-.6,.26,z+.4]],.016,P.rubber,6,5);
 b.box([x-.23,.16,z+.85],[.42,.3,.34],P.steel);
 b.rod([x-.23,.32,z+.85],[x-.23,.5,z+.85],.022,P.steel,4);
 b.ell([x-.23,.53,z+.85],[.06,.09,.06],P.lampCyan,7);
 b.ell([x+.35,.52,z+1.0],[.11,.12,.1],P.silk,8);
 b.ell([x+.35,.46,z+1.0],[.1,.07,.12],P.lampCyan,8);
 b.part(new T.CylinderGeometry(.2,.23,.24,10),P.wood,[x+.15,.16,z+1.0]);
 for(let i=0;i<3;i++)b.ell([x+.15+(i-1)*.09,.31,z+1.0],[.09,.12,.08],P.silk,7);
 b.ell([x-1.1,.07,z+.15],[.5,.07,.36],P.water,9);
}));
 add("lava","forge",14,"273 · 熔岩锻炉：石砌锻铁炉、炉膛火光、烟罩烟囱、皮风箱、铁砧、淬火桶、工具架、矿煤堆、火星与告示牌",((b,P)=>{
 const x=6.0,z=.8;
 b.box([x,.32,z],[1.7,.64,1.35],P.darkStone);
 for(let i=0;i<4;i++)b.box([x,.12+i*.16,z+.69],[1.7,.025,.035],P.black);
 for(let i=0;i<4;i++)b.box([x-.6+i*.4,.32,z+.7],[.035,.62,.04],P.darkStone);
 b.box([x,.9,z],[1.45,.5,1.15],P.darkStone);
 b.ell([x,1.1,z],[.72,.3,.56],P.darkStone,12);
 b.box([x,1.03,z+.5],[.62,.42,.16],P.black);
 b.ell([x,.98,z+.57],[.25,.18,.03],P.lampLava,10);
 b.ell([x,.94,z+.59],[.12,.08,.02],P.lamp,8);
 for(let i=0;i<6;i++){
  const a=-.7+i*.28;
  b.box([x+Math.sin(a)*.36,1.31+Math.cos(a)*.1,z+.5],[.15,.12,.14],P.stone,[0,0,a]);
 }
 b.box([x,1.62,z-.1],[1.2,.26,1.0],P.iron);
 b.box([x,1.38,z-.1],[1.36,.14,1.12],P.steel);
 b.part(new T.CylinderGeometry(.16,.2,1.35,10),P.iron,[x-.35,2.3,z-.35]);
 b.ell([x-.35,2.99,z-.35],[.21,.08,.21],P.iron,9);
 b.ell([x-.35,3.08,z-.35],[.24,.06,.24],P.steel,9);
 for(let i=0;i<4;i++)b.ell([x-.35,3.3+i*.3,z-.4],[.12,.16,.12],P.darkStone,8);
 b.rod([x-.9,1.1,z+.1],[x-.9,1.85,z+.1],.045,P.wood,6);
 b.rod([x-.9,1.84,z+.1],[x-1.06,2.02,z+.1],.04,P.wood,5);
 b.box([x-.66,1.86,z+.1],[.9,.34,.5],P.darkWood,[0,0,-.25]);
 b.box([x-.66,1.76,z+.1],[.86,.05,.46],P.sandDark,[0,0,-.25]);
 for(let i=0;i<4;i++)b.box([x-.96+i*.2,1.82,z+.1],[.035,.3,.48],P.wood,[0,0,-.25]);
 b.rod([x-.24,1.86,z+.1],[x+.02,2.02,z+.1],.03,P.steel,5);
 b.ell([x+.04,2.04,z+.1],[.06,.04,.06],P.steel,7);
 b.pipe([[x-.42,1.38,z+.3],[x-.55,1.2,z+.42],[x-.72,1.15,z+.56]],.13,P.black,8,5);
 const ax=x+.95,az=z+.35;
 b.part(new T.CylinderGeometry(.23,.27,.42,10),P.darkWood,[ax,.21,az]);
 b.box([ax,1.46,az],[.72,.18,.3],P.steel);
 b.box([ax-.46,1.4,az],[.3,.14,.26],P.steel);
 b.box([ax+.46,1.4,az],[.2,.12,.26],P.steel);
 b.box([ax,.55,az],[.2,.5,.24],P.steel);
 b.ell([ax,.85,az],[.28,.1,.16],P.steel,9);
 b.box([ax,1.58,az],[.32,.1,.24],P.steel);
 b.box([ax+.06,.57,az],[.34,.08,.3],P.iron);
 b.rod([ax+.2,1.56,az],[ax+.46,1.4,az],.04,P.darkWood,6);
 for(let i=0;i<3;i++)b.ell([ax+.78,.05,z-.1+i*.16],[.18,.1,.16],P.black,8);
 b.part(new T.CylinderGeometry(.35,.4,.62,14),P.wood,[x-1.25,.35,z-.35]);
 for(const y of [.12,.55]){b.part(new T.TorusGeometry(.38,.035,5,16),P.iron,[x-1.25,y,z-.35],[PI/2,0,0]);}
 b.ell([x-1.25,.66,z-.35],[.32,.04,.32],P.water,12);
 b.rod([x-1.25,.66,z-.35],[x-1.1,1.05,z-.2],.035,P.darkWood,5);
 b.box([x-1.25,.67,z-.35],[.14,.02,.14],P.lampLava);
 b.box([x-.9,.12,z+.7],[1.2,.06,.44],P.black);
 for(let i=0;i<4;i++)b.ell([x-.75+i*.24,.17,z+.72],[.2,.1,.15],i%2?P.black:P.darkStone,8);
 b.rod([x-.6,0,z-.8],[x-.6,1.65,z-.8],.045,P.wood,5);
 b.box([x-.6,1.64,z-.8],[.9,.07,.08],P.wood);
 for(let i=0;i<4;i++){
  b.rod([x-.95+i*.22,1.6,z-.8],[x-.95+i*.22,1.12,z-.8],.025,i%2?P.darkWood:P.wood,5);
  b.box([x-.95+i*.22,1.06,z-.8],[.2,.16,.05],P.steel);
 }
 b.rod([x+.45,.05,z-.85],[x+.45,1.5,z-.85],.04,P.steel,5);
 b.box([x+.45,1.38,z-.83],[.7,.42,.05],P.silk);
 b.box([x+.45,1.42,z-.8],[.24,.24,.025],P.lampLava,[0,0,PI/4]);
 for(let i=0;i<3;i++)b.box([x+.45,1.26-i*.08,z-.8],[.44,.025,.012],P.darkWood);
 for(let i=0;i<10;i++){
  const a=i*.9;b.ell([x+Math.cos(a)*.55-.2,.86+((i*7)%10)*.09,z+.5+Math.sin(a)*.4],[.028,.028,.028],P.lampLava,5);
 }
 b.part(new T.CylinderGeometry(.17,.2,.32,10),P.wood,[x+1.2,.16,z-.75]);
 b.part(new T.TorusGeometry(.18,.025,5,12),P.iron,[x+1.2,.29,z-.75],[PI/2,0,0]);
 b.ell([x+1.2,.36,z-.75],[.13,.03,.13],P.water,8);
 b.rod([x+1.2,.32,z-.75],[x+1.15,.8,z-.75],.02,P.steel,4);
 b.ell([x+1.15,.83,z-.75],[.06,.09,.06],P.lampRed,7);
}));
 add("lava","forge",14,"274 · 熔岩锻炉：黑曜采石场、阶梯矿壁、晶面、发光矿脉、木制吊架、滑轮钢索、悬吊石料、石橇、十字镐与矿灯",((b,P)=>{
 const x=-6.2,z=.4;
 for(let i=0;i<3;i++){
  const bx=x-.65+i*.65,bh=1.5-i*.32;
  b.box([bx,.75,z-.55],[.68,bh,1.7],P.black);
  b.facet([[bx+.34,.1,z-.3],[bx+.34,1.3,z-.6],[bx+.34,.9,z+.5]],P.darkStone);
  for(let j=0;j<3;j++)b.box([bx-.22+j*.2,.5+j*.34,z-.55],[.03,.26,.03],P.lampViolet);
  for(let j=0;j<2;j++)b.box([bx+.08+j*.18,.7+j*.3,z+.28],[.15,.025,.025],P.lampLava);
  b.box([bx,bh-.06,z-.2],[.72,.1,.9],P.darkStone,[0,.15,0]);
 }
 for(let i=0;i<4;i++)b.box([x-.95+i*.5,.14,z+.25],[.5,.22,.6],P.darkStone,[0,i*.3,0]);
 b.ell([x+.35,.2,z+.5],[.4,.25,.32],P.black,9);
 b.ell([x-.4,.22,z+.6],[.35,.26,.3],P.darkStone,8);
 for(let i=0;i<3;i++)b.rod([x-.35+i*.25,.24,z+.5],[x-.42+i*.25,.78,z+.56],.019,P.lampViolet,4);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  b.rod([x+sx*.9,.04,z-.2+sz*.35],[x+sx*.35,2.35,z-.2],.055,P.wood,6);
 }
 b.rod([x-.95,.35,z-.2],[x+.9,2.24,z-.2],.032,P.darkWood,5);
 b.rod([x+.95,.35,z-.2],[x-.9,2.24,z-.2],.032,P.darkWood,5);
 b.rod([x-.55,2.3,z-.2],[x+.55,2.3,z-.2],.055,P.wood,6);
 b.part(new T.TorusGeometry(.2,.055,6,16),P.iron,[x+.45,2.1,z-.2],[0,PI/2,0]);
 b.rod([x+.45,2.08,z-.2],[x+.45,2.3,z-.2],.03,P.steel,5);
 b.pipe([[x+.45,1.95,z-.2],[x+.45,1.55,z-.25],[x+.46,1.25,z-.3]],.022,P.steel,5,5);
 b.part(new T.TorusGeometry(.095,.025,5,12),P.steel,[x+.46,1.18,z-.3],[0,PI/2,0]);
 b.box([x+.46,1.02,z-.3],[.56,.32,.7],P.black,[0,.1,.05]);
 b.box([x+.46,1.14,z-.3],[.5,.05,.64],P.darkStone,[0,.1,.05]);
 b.facet([[x+.68,.9,z-.52],[x+.72,1.2,z-.16],[x+.72,.78,z+.1]],P.stone);
 b.rod([x-.85,0,z+.6],[x+.85,0,z+.6],.065,P.darkWood,6);
 for(let i=0;i<5;i++)b.box([x-.7+i*.33,.08,z+.6],[.18,.08,.84],P.wood);
 b.box([x-.1,.3,z+.6],[.95,.4,.62],P.black);
 b.box([x-.1,.5,z+.6],[.86,.05,.55],P.darkStone);
 b.pipe([[x+.45,.94,z+.6],[x+.3,.75,z+.72],[x-.1,.45,z+.7]],.014,P.iron,5,4);
 b.ell([x-.1,.52,z+.6],[.24,.03,.2],P.lampViolet,8);
 b.box([x-.05,.12,z+.62],[1.4,.05,.1],P.darkWood);
 b.rod([x+1.05,.06,z+.2],[x+1.05,1.25,z+.2],.035,P.wood,5);
 b.box([x+1.05,1.1,z+.22],[.6,.7,.04],P.black);
 for(let i=0;i<4;i++)b.rod([x+.85+i*.12,1.3,z+.22],[x+.85+i*.12,.85,z+.22],.022,P.darkWood,4);
 b.box([x+.78,1.3,z+.22],[.24,.07,.08],P.steel);b.box([x+1.3,1.3,z+.22],[.24,.07,.08],P.steel);
 b.rod([x+1.05,.74,z+.24],[x+1.05,1.2,z+.24],.03,P.darkWood,5);
 b.box([x+1.05,1.26,z+.24],[.16,.32,.05],P.steel,[0,0,.1]);
 b.part(new T.CylinderGeometry(.13,.15,.22,10),P.steel,[x-1.2,.16,z+.95]);
 b.ell([x-1.2,.29,z+.95],[.12,.04,.12],P.lampLava,8);
 b.rod([x-1.2,.32,z+.95],[x-1.2,.75,z+.95],.022,P.steel,5);
 b.ell([x-1.2,.79,z+.95],[.1,.11,.1],P.lampViolet,8);
 b.part(new T.CylinderGeometry(.14,.17,.5,10),P.darkWood,[x-.6,.25,z+.98]);
 for(let i=0;i<3;i++)b.rod([x-.6+(i-1)*.11,.28,z+.98],[x-.6+(i-1)*.15,.68,z+.98],.015,P.steel,4);
 b.rod([x-.6,.7,z+.98],[x-.6,.9,z+.98],.026,P.wood,5);
 b.box([x-.75,.88,z+.98],[.3,.05,.08],P.steel);
 b.box([x+.1,.28,z+.95],[.5,.34,.3],P.wood,[0,.2,0]);
 for(let i=0;i<3;i++)b.ell([x+.1+(i-1)*.13,.48,z+.95],[.1,.06,.12],i%2?P.black:P.darkStone,7);
 b.part(new T.ConeGeometry(.16,.4,10),P.orange,[x+1.28,.26,z+.95]);
 b.box([x+1.28,.07,z+.95],[.36,.06,.36],P.darkStone);
 b.ell([x-.4,.07,z+1.15],[.45,.07,.3],P.water,8);
}));
 add("lava","forge",14,"275 · 熔岩锻炉：熔岩导流闸、玄武岩渠槽、闸门、升降螺杆、手轮、铁链、配重、检修桥、阀门、压力表与警示牌",((b,P)=>{
 const x=6.2,z=-3.2;
 for(const s of [-1,1]){
  b.box([x+s*.55,.35,z],[.28,.62,3.2],P.darkStone);
  for(let i=0;i<5;i++)b.box([x+s*.55,.66,z-1.35+i*.66],[.32,.06,.5],P.iron);
  for(let i=0;i<4;i++)b.box([x+s*.55,.2,z-1.3+i*.86],[.34,.12,.12],P.stone);
 }
 b.box([x,.12,z],[.9,.24,3.2],P.black);
 b.box([x,.21,z],[.76,.06,3.14],P.orange);
 b.box([x,.255,z],[.6,.02,3.0],P.lampLava);
 for(let i=0;i<6;i++)b.ell([x+.1*Math.sin(i*2),.27,z-1.3+i*.5],[.19,.035,.2],P.darkStone,8);
 b.ell([x-.12,.28,z+.35],[.14,.03,.22],P.lamp,8);
 for(const s of [-1,1]){
  b.box([x+s*.82,1.15,z-.75],[.36,2.3,.5],P.darkStone);
  b.box([x+s*.82,.28,z-.75],[.5,.5,.62],P.stone);
  b.box([x+s*.82,2.34,z-.75],[.44,.14,.58],P.iron);
  b.ell([x+s*.82,2.44,z-.75],[.18,.05,.22],P.gold,9);
 }
 b.box([x,2.36,z-.75],[1.9,.14,.42],P.steel);
 b.box([x,1.6,z-.75],[1.5,.56,.14],P.iron);
 b.box([x,1.6,z-.75],[1.5,.12,.18],P.steel);
 for(let i=0;i<4;i++)b.box([x-.5+i*.34,1.6,z-.67],[.05,.44,.04],P.steel);
 b.box([x,1.84,z-.75],[.6,.08,.3],P.gold);
 b.rod([x,1.8,z-.75],[x,2.92,z-.75],.055,P.steel,7);
 for(let i=0;i<5;i++)b.part(new T.TorusGeometry(.066,.018,4,10),P.iron,[x,2,.02+i*.0+i*.14,z-.75],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.3,.045,6,18),P.gold,[x,2.96,z-.75],[PI/2,0,0]);
 for(let i=0;i<4;i++){const a=i*PI/2;b.rod([x,2.96,z-.75],[x+Math.cos(a)*.28,2.96,z-.75+Math.sin(a)*.28],.028,P.gold,5);}
 b.ell([x,2.96,z-.75],[.09,.1,.09],P.red,8);
 b.pipe([[x-.38,1.82,z-.75],[x-.55,1.82,z-.55],[x-.68,1.45,z-.35]],.03,P.iron,6,4);
 b.pipe([[x+.38,1.82,z-.75],[x+.55,1.82,z-.55],[x+.68,1.45,z-.35]],.03,P.iron,6,4);
 for(const s of [-1,1]){
  b.rod([x+s*.74,0,z-.12],[x+s*.74,1.35,z-.12],.045,P.steel,6);
  b.rod([x+s*.74,1.3,z-.12],[x+s*.74,.72,z+.2],.03,P.steel,5);
  b.part(new T.TorusGeometry(.11,.028,5,12),P.red,[x+s*.74,1.36,z-.12],[PI/2,0,0]);
  b.rod([x+s*.74,1.38,z-.12],[x+s*.74,1.38,z+.04],.024,P.gold,5);
  b.rod([x+s*.74,.7,z+.22],[x+s*.74,.25,z+.25],.03,P.steel,5);
 }
 b.box([x+.5,.88,z+.25],[.42,.64,.24],P.darkStone);
 b.box([x+.5,.92,z+.38],[.3,.25,.03],P.silk);
 b.part(new T.TorusGeometry(.095,.022,5,14),P.gold,[x+.5,.98,z+.41]);
 b.box([x+.5,.98,z+.42],[.018,.08,.02],P.red);
 b.box([x+.5,.7,z+.42],[.32,.1,.02],P.steel);
 b.part(new T.ConeGeometry(.12,.2,10),P.lampLava,[x+.54,.56,z+.5]);
 b.box([x-.82,.23,z+1.25],[1.65,.07,.36],P.steel);
 for(let i=0;i<3;i++)b.box([x-.82,.23,z+1.25-i*.02],[1.65,.07,.36],P.darkStone);
 b.part(new T.TorusGeometry(.14,.035,5,14),P.straw,[x+.82,1.1,z+1.15],[0,PI/2,0]);
 b.pipe([[x+.82,1.0,z+1.15],[x+.82,.6,z+1.15],[x+.82,.35,z+1.4],[x+.82,.35,z+1.6]],.022,P.straw,6,4);
 b.box([x+.82,.34,z+1.6],[.3,.05,.3],P.steel,[0,.2,0]);
 b.rod([x-.9,0,z+1.42],[x-.9,1.45,z+1.42],.04,P.wood,5);
 b.box([x-.9,1.34,z+1.44],[.7,.42,.05],P.silk);
 b.ell([x-.9,1.36,z+1.47],[.15,.13,.02],P.red,8);
 for(let i=0;i<3;i++)b.box([x-.9,1.2-i*.075,z+1.47],[.44,.025,.012],P.darkWood);
 b.box([x,.12,z-1.7],[1.5,.16,.4],P.darkStone);
 for(let i=0;i<3;i++)b.ell([x-.5+i*.5,.38+i*.04,z-1.6],[.13,.15,.1],P.darkStone,8);
 for(let i=0;i<3;i++)b.ell([x-.5+i*.5,1.3+i*.15,z-1.5],[.15,.09,.15],P.silk,7);
}));
 add("lava","forge",14,"276 · 熔岩锻炉：黑曜三图腾柱、火眼、獠牙、羽冠、锁链、火把、骨堆、符文石座、铁栅与警示绳",((b,P)=>{
 const x=-6.0,z=-3.0;
 const poles=[[x-.85,z-.25,2.25],[x+.05,z+.2,2.85],[x+.82,z-.3,2.0]];
 for(const [px,pz,h] of poles){
  b.box([px,.15,pz],[.78,.3,.78],P.darkStone,[0,.15,0]);
  b.part(new T.CylinderGeometry(.3,.35,h,8),P.black,[px,.3+h/2,pz]);
  b.ell([px,.96,pz],[.34,.4,.34],P.darkStone,10);
  b.box([px,1.34,pz],[.64,.13,.66],P.darkStone);
  b.box([px,1.73,pz],[.52,.1,.55],P.iron);
  b.box([px,1.68,pz+.27],[.42,.46,.16],P.black);
  for(const s of [-1,1]){
   b.ell([px+s*.15,1.76,pz+.37],[.085,.06,.035],P.lampLava,8);
   b.ell([px+s*.15,1.76,pz+.4],[.035,.03,.02],P.lamp,6);
   b.box([px+s*.17,1.86,pz+.36],[.16,.035,.03],P.darkStone,[0,0,s*.24]);
  }
  b.box([px,1.52,pz+.36],[.28,.13,.04],P.black);
  for(let i=0;i<4;i++)b.box([px-.12+i*.08,1.53,pz+.39],[.04,.14,.025],P.silk);
  b.box([px-.03,1.39,pz+.38],[.1,.1,.05],P.deepRed);
  for(const s of [-1,1]){
   b.part(new T.ConeGeometry(.07,.34,7),P.darkStone,[px+s*.33,1.34,pz],[0,0,-s*.8]);
   b.ell([px+s*.4,1.52,pz],[.05,.08,.05],P.gold,6);
  }
  b.box([px,0.4+h*.9,pz],[.72,.16,.06],P.red);
  b.box([px,0.5+h*.9,pz],[.7,.03,.07],P.gold);
  for(let i=0;i<3;i++)b.ell([px-.18+i*.18,1.96,pz+.18],[.09,.16,.09],i%2?P.deepRed:P.gold,7);
  b.ell([px,2.3+h*.2,pz],[.14,.22,.14],P.lampLava,8);
 }
 b.part(new T.TorusGeometry(.14,.03,5,12),[P.steel][0],[x-.5,2.2,z+.05],[PI/4,0,.2]);
 b.rod([x-.8,2.2,z-.1],[x-.2,2.45,z+.12],.018,P.iron,4);
 b.rod([x-.25,2.5,z+.15],[x+.45,2.75,z-.12],.018,P.iron,4);
 for(let i=0;i<3;i++)b.part(new T.TorusGeometry(.06,.015,4,10),P.iron,[x-.5+i*.32,2.3+i*.1,z+i*.02],[0,0,i*.8]);
 for(const [tx,tz] of [[x-1.35,z+.55],[x+1.35,z+.55]]){
  b.rod([tx,0,tz],[tx,1.72,tz],.055,P.wood,6);
  b.part(new T.CylinderGeometry(.17,.11,.19,10),P.iron,[tx,1.8,tz]);
  b.part(new T.ConeGeometry(.14,.42,7),P.lampLava,[tx,2.1,tz]);
  b.part(new T.ConeGeometry(.07,.25,7),P.orange,[tx+.03,2.02,tz]);
  b.part(new T.TorusGeometry(.16,.025,5,12),P.iron,[tx,1.7,tz],[PI/2,0,0]);
 }
 for(let i=0;i<4;i++){
  b.rod([x-.9+i*.2,.08,z-1.0],[x-.7+i*.2,.42,z-.82-i%2*.1],.05,P.silk,6);
  b.ell([x-1.0+i*.2,.06,z-1.08],[.08,.07,.08],P.silk,6);
  b.ell([x-.68+i*.2,.44,z-.82-i%2*.1],[.08,.08,.08],P.silk,6);
 }
 b.ell([x+.45,.2,z+1.05],[.26,.2,.24],P.silk,9);
 b.part(new T.ConeGeometry(.07,.3,7),P.silk,[x+.3,.42,z+1.05],[0,0,.5]);b.part(new T.ConeGeometry(.07,.3,7),P.silk,[x+.6,.42,z+1.05],[0,0,-.5]);
 for(const s of [-1,1])b.ell([x+.45+s*.1,.3,z+1.2],[.035,.035,.03],P.black,6);
 for(let i=0;i<3;i++){
  b.box([x-1.1+i*.85,.5,z+1.25],[.55,.88,.22],P.darkStone,[0,.12*i,0]);
  b.box([x-1.1+i*.85,.55,z+1.38],[.12,.24,.02],P.lampViolet,[0,.12*i,0]);
  for(let j=0;j<3;j++)b.box([x-1.1+i*.85-.08+j*.08,.62,z+1.39],[.025,.2,.015],P.lampViolet,[0,.12*i,0]);
 }
 b.box([x,.3,z+1.6],[2.2,.06,.1],P.darkStone);
 for(let i=0;i<4;i++)b.rod([x-1.0+i*.65,0,z+1.6],[x-1.0+i*.65,1.15,z+1.6],.035,P.darkWood,5);
 b.pipe([[x-1.0,1.0,z+1.6],[x-.5,.85,z+1.6],[x,.88,z+1.6],[x+.5,.85,z+1.6],[x+1.0,1.0,z+1.6]],.015,P.straw,5,6);
 b.ell([x-.3,.5,z+.75],[.45,.07,.32],P.water,8);
 b.ell([x+.55,.05,z-1.3],[.42,.13,.3],P.darkStone,8);
}));
 add("lava","forge",14,"277 · 熔岩锻炉：玻璃吹制坊、熔炉、退火窑、吹管、工作台、钳具、模具、彩色玻璃器皿、水桶、木凳与招牌",((b,P)=>{
 const x=-6.2,z=4.4;
 b.box([x,.06,z],[2.6,.12,2.2],P.darkStone);
 for(const dx of [-.85,.85])for(const dz of [-.8,.8])b.rod([x+dx,0,z+dz],[x+dx,2.18,z+dz],.06,P.darkWood,6);
 b.box([x,2.28,z],[2.7,.09,2.05],P.steel,[0,0,.06]);
 for(let i=0;i<5;i++)b.box([x-.9+i*.45,2.33,z],[.1,.035,2.0],P.iron,[0,0,.06]);
 b.box([x-.65,.42,z-.55],[.95,.74,.9],P.darkStone);
 b.ell([x-.65,.98,z-.55],[.48,.38,.46],P.darkStone,12);
 b.box([x-.65,.95,z-.12],[.32,.32,.08],P.black);
 b.ell([x-.65,.91,z-.06],[.16,.14,.03],P.lampLava,9);
 b.ell([x-.65,.88,z-.04],[.08,.07,.02],P.lamp,7);
 b.rod([x-.9,1.15,z-.7],[x-.9,2.1,z-.7],.085,P.iron,8);
 b.ell([x-.9,2.14,z-.7],[.13,.07,.13],P.iron,8);
 for(let i=0;i<3;i++)b.ell([x-.9,2.35+i*.28,z-.76],[.1,.14,.1],P.darkStone,8);
 for(let i=0;i<3;i++)b.box([x-.85+i*.2,.87,z-.02],[.03,.2,.08],P.steel);
 b.box([x+.55,.42,z-.55],[.78,.72,.72],P.darkStone);
 b.box([x+.55,.84,z-.55],[.86,.08,.8],P.steel);
 b.box([x+.55,.65,z-.14],[.46,.46,.08],P.iron);
 b.box([x+.55,.65,z-.1],[.36,.36,.03],P.lampLava);
 b.box([x+.55,.65,z-.09],[.3,.05,.025],P.steel);
 b.rod([x+.7,.65,z-.06],[x+.85,.65,z-.06],.02,P.gold,5);
 for(let i=0;i<3;i++)b.rod([x+.32+i*.23,.3,z-.14],[x+.32+i*.23,.8,z-.14],.025,P.steel,5);
 b.box([x+.05,.9,z+.35],[1.35,.07,.62],P.paleWood);
 for(const dx of [-.58,.58])for(const dz of [-.24,.24])b.rod([x+.05+dx,.02,z+.35+dz],[x+.05+dx,.87,z+.35+dz],.035,P.steel,5);
 b.rod([x-.4,.98,z+.35],[x+.4,1.32,z+.35],.03,P.steel,6);
 b.part(new T.TorusGeometry(.055,.018,5,10),P.darkWood,[x-.42,.96,z+.35],[0,.4,0]);
 b.part(new T.SphereGeometry(1,10,6),P.lampIce,[x+.43,1.32,z+.35],[0,0,.2],[.1,.16,.09]);
 b.rod([x-.32,.93,z+.22],[x+.35,1.2,z+.42],.025,P.steel,6);
 b.part(new T.TorusGeometry(.05,.018,5,10),P.darkWood,[x-.34,.91,z+.21]);
 b.ell([x+.06,1.05,z+.52],[.12,.06,.06],P.lampPink,8);
 b.rod([x+.12,1.03,z+.5],[x+.28,.95,z+.45],.018,P.steel,5);
 b.box([x+.35,.52,z-1.05],[.8,.44,.4],P.darkWood);
 b.box([x+.35,.78,z-1.05],[.86,.08,.46],P.steel);
 for(let i=0;i<3;i++)b.ell([x+.12+i*.24,.9,z-1.05],[.11,.13,.09],i%2?P.darkStone:P.steel,8);
 b.part(new T.CylinderGeometry(.2,.22,.35,12),P.wood,[x-1.35,.24,z+.35]);
 for(const y of [.12,.34])b.part(new T.TorusGeometry(.215,.022,5,14),P.iron,[x-1.35,y,z+.35],[PI/2,0,0]);
 b.ell([x-1.35,.43,z+.35],[.2,.025,.2],P.water,9);
 b.rod([x-1.35,.43,z+.35],[x-1.18,.8,z+.45],.022,P.steel,5);
 for(let i=0;i<4;i++){
  b.ell([x+1.12,.87-i*.17,z+.68-i*.18],[.11,.14,.11],[P.gold,P.deepIce,P.lampCyan,P.lampPink][i],9);
  b.part(new T.CylinderGeometry(.045,.055,.16,8),[P.gold,P.deepIce,P.lampCyan,P.lampPink][i],[x+1.12,.98-i*.17,z+.68-i*.18]);
 }
 for(let i=0;i<3;i++){
  b.ell([x-1.0+i*.26,.85,z+.76],[.07,.11,.07],i%2?P.gold:P.lampIce,8);
  b.part(new T.CylinderGeometry(.035,.045,.12,8),P.steel,[x-1.0+i*.26,.95,z+.76]);
 }
 for(let i=0;i<3;i++){
  b.ell([x-.75+i*.32,1.1,z-1.02],[.07,.1,.07],[P.lampCyan,P.deepIce,P.steel][i],8);
  b.part(new T.TorusGeometry(.04,.012,5,10),P.gold,[x-.75+i*.32,1.21,z-1.02],[PI/2,0,0]);
 }
 b.part(new T.CylinderGeometry(.14,.17,.3,10),P.wood,[x+.85,.17,z+.95]);
 b.ell([x+.85,.33,z+.95],[.05,.1,.06],P.steel,7);
 b.rod([x+.85,.38,z+.95],[x+.85,.66,z+.95],.02,P.wood,4);
 b.rod([x+.35,0,z+1.1],[x+.35,1.55,z+1.1],.04,P.wood,5);
 b.box([x+.35,1.42,z+1.12],[.72,.44,.045],P.silk);
 for(let i=0;i<3;i++)b.ell([x+.35-.18+i*.18,1.43,z+1.15],[.08,.11,.02],i%2?P.lampCyan:P.lampPink,7);
 for(let i=0;i<3;i++)b.box([x+.35,1.27-i*.08,z+1.15],[.46,.03,.012],P.darkWood);
 for(let i=0;i<3;i++)b.part(new T.CylinderGeometry(.1,.13,.3,9),P.steel,[x-1.1+i*.3,.15,z-1.0]);
 for(let i=0;i<4;i++)b.ell([x-.35+i*.23,.1,z+1.22-i%2*.08],[.13,.05,.1],i%2?P.lampCyan:P.steel,7);
 b.rod([x+.8,0,z-.95],[x+.8,1.1,z-.95],.035,P.steel,5);
 b.ell([x+.8,1.17,z-.95],[.08,.11,.08],P.lamp,8);
 b.part(new T.ConeGeometry(.1,.38,10),P.orange,[x+.3,.28,z+1.38]);
 b.box([x+.3,.07,z+1.38],[.38,.06,.38],P.darkStone);
}));
 add("lava","forge",14,"278 · 熔岩锻炉：炼金台、蒸馏器、接收瓶、药锅、药剂瓶、书架、卷轴、研磨钵、烛台、吊灯、告示牌与药草束",((b,P)=>{
 const x=.2,z=6.8;
 b.box([x,.05,z],[2.6,.1,2.0],P.darkStone);
 for(const dx of [-1.1,1.1])for(const dz of [-.7,.7])b.rod([x+dx,0,z+dz],[x+dx,2.2,z+dz],.055,P.darkWood,6);
 b.box([x,2.28,z],[2.5,.09,1.8],P.darkStone,[0,0,.05]);
 b.box([x,2.2,z],[2.3,.07,1.6],P.wood,[0,0,.05]);
 b.box([x-.35,.84,z-.35],[1.5,.08,.76],P.darkStone);
 for(const dx of [-.65,.65])for(const dz of [-.28,.28])b.rod([x-.35+dx,0,z-.35+dz],[x-.35+dx,.8,z-.35+dz],.045,P.iron,5);
 const ax=x-.55,az=z-.35;
 b.part(new T.CylinderGeometry(.33,.29,.26,14),P.iron,[ax,1.02,az]);
 b.ell([ax,1.15,az],[.32,.04,.32],P.darkStone,12);
 b.pipe([[ax,1.16,az],[ax+.18,1.5,az+.08],[ax+.35,1.55,az-.05]],.04,P.gold,9,5);
 b.pipe([[ax+.35,1.55,az-.05],[ax+.58,1.44,az-.1],[ax+.72,1.16,az-.12]],.035,P.gold,9,5);
 b.ell([ax+.42,1.28,az+.02],[.2,.22,.2],P.deepIce,12);
 b.ell([ax+.42,1.28,az+.02],[.16,.18,.16],P.lampViolet,10);
 b.part(new T.CylinderGeometry(.11,.15,.14,12),P.steel,[ax,.84,az]);
 b.ell([ax,1.28,az],[.1,.12,.1],P.lampLava,9);
 b.rod([ax-.26,1.05,az],[ax-.55,1.3,az-.2],.03,P.steel,5);
 b.part(new T.TorusGeometry(.12,.02,5,12),P.gold,[ax-.58,1.33,az-.22],[0,PI/2,0]);
 b.ell([ax+.62,1.15,az-.1],[.1,.16,.1],P.lampCyan,9);
 b.part(new T.CylinderGeometry(.06,.075,.12,9),P.glass,[ax+.62,1.3,az-.1]);
 b.part(new T.CylinderGeometry(.07,.08,.1,9),P.steel,[ax+.62,.99,az-.1]);
 const cx=x-.15,cz=z+.55;
 for(let i=0;i<3;i++){const a=i*TAU/3+.4;b.rod([cx+Math.cos(a)*.3,.06,cz+Math.sin(a)*.3],[cx+Math.cos(a)*.18,.42,cz+Math.sin(a)*.18],.035,P.iron,5);}
 b.part(new T.CylinderGeometry(.28,.23,.3,14),P.iron,[cx,.55,cz]);
 b.ell([cx,.72,cz],[.26,.025,.26],P.lampLava,10);
 b.ell([cx,.75,cz+.1],[.07,.09,.07],P.lampViolet,8);b.ell([cx+.1,.8,cz-.03],[.05,.07,.05],P.lampCyan,7);
 b.rod([cx-.2,.7,cz],[cx+.25,1.1,cz-.05],.035,P.darkWood,6);
 b.ell([cx+.26,1.12,cz-.05],[.06,.06,.06],P.darkWood,7);
 b.part(new T.TorusGeometry(.2,.025,5,14),P.iron,[cx,.62,cz],[PI/2,0,0]);
 b.box([x+.72,.86,z-.2],[.66,.07,.6],P.wood);
 for(const dx of [-.26,.26])for(const dz of [-.22,.22])b.rod([x+.72+dx,0,z-.2+dz],[x+.72+dx,.83,z-.2+dz],.035,P.iron,5);
 for(let i=0;i<4;i++){
  const bx=x+.55+i*.12,bz=z-.2+(i%2)*.14;
  b.ell([bx,1.04,bz],[.06,.12,.06],[P.lampCyan,P.gold,P.lampPink,P.deepIce][i],9);
  b.part(new T.CylinderGeometry(.03,.04,.1,8),P.glass,[bx,1.17,bz]);
  b.ell([bx,1.23,bz],[.035,.025,.035],P.gold,6);
 }
 b.part(new T.CylinderGeometry(.12,.15,.16,12),P.darkStone,[x+.95,1.0,z+.35]);
 b.rod([x+.95,.98,z+.35],[x+.86,1.22,z+.33],.03,P.darkStone,5);
 b.ell([x+.98,1.09,z+.42],[.08,.05,.08],P.gold,7);
 b.box([x+1.1,.25,z+.45],[.35,.42,.4],P.wood);
 for(let i=0;i<3;i++)b.box([x+1.1,.38+i*.1,z+.45],[.36,.08,.03],P.darkStone);
 b.box([x+1.1,.44,z+.45],[.18,.04,.02],P.gold);
 b.box([x-.62,.8,z+.3],[.7,.08,.8],P.wood);
 b.box([x-.62,.92,z+.3],[.66,.04,.76],P.silk);
 for(let i=0;i<4;i++)b.box([x-.92+i*.18,.95,z+.3],[.02,.015,.68],P.darkWood);
 for(let i=0;i<5;i++)b.rod([x-.92+i*.15,.96,z+.05+i*.06],[x-.92+i*.15,.96,z+.85],.01,P.gold,4);
 b.box([x-.62,.45,z+.3],[.66,.65,.7],P.darkWood);
 for(let i=0;i<3;i++){
  b.box([x-.85+i*.22,.62,z+.34],[.18,.34,.6],P.black);
  b.box([x-.85+i*.22,.74,z+.34],[.12,.1,.66],P.silk);
 }
 b.rod([x+.05,.08,z-.8],[x+.05,1.75,z-.8],.045,P.darkWood,5);
 b.box([x+.05,1.66,z-.78],[.5,.5,.045],P.darkStone);
 b.box([x+.05,1.68,z-.75],[.38,.36,.03],P.silk);
 b.part(new T.TorusGeometry(.1,.02,5,12),P.gold,[x+.05,1.68,z-.72]);
 b.box([x+.05,1.68,z-.735],[.03,.16,.02],P.gold);
 b.box([x+.05,1.68,z-.735],[.12,.03,.02],P.gold);
 for(let i=0;i<3;i++)b.box([x+.05,1.52-i*.08,z-.735],[.36,.025,.012],P.darkWood);
 for(let i=0;i<3;i++){
  b.rod([x-.85+i*.35,2.17,z],[x-.85+i*.35,1.86,z],.01,P.straw,4);
  b.ell([x-.85+i*.35,1.75,z],[.09,.15,.09],[P.green,P.moss,P.leaf][i],7);
 }
 for(const [lx,lz] of [[x-.9,z+.75],[x+.85,z-.7],[x+.1,z+.85]]){
  b.rod([lx,2.18,lz],[lx,1.93,lz],.012,P.iron,4);
  b.ell([lx,1.84,lz],[.08,.11,.08],lz>z?P.lampViolet:P.lampLava,8);
  b.part(new T.ConeGeometry(.1,.08,8),P.darkStone,[lx,1.94,lz]);
 }
 b.box([x+.9,1.0,z+.72],[.5,.06,.5],P.steel);
 b.rod([x+.9,1.02,z+.72],[x+.9,1.75,z+.72],.03,P.steel,5);
 b.box([x+.9,1.76,z+.72],[.3,.04,.3],P.steel);
 for(let i=0;i<3;i++)b.box([x+.9,1.06+i*.2,z+.58],[.32,.03,.03],P.steel);
 b.box([x+.9,.86,z+.58],[.1,.04,.04],P.gold);
 b.part(new T.CylinderGeometry(.14,.17,.26,10),P.darkWood,[x-1.1,.16,z-.5]);
 for(let i=0;i<3;i++)b.ell([x-1.1+(i-1)*.08,1.2+i*.08,z-.5],[.09,.16,.09],P.green,7);
 b.rod([x-1.1,.3,z-.5],[x-1.1,1.15,z-.5],.02,P.straw,4);
 b.part(new T.CylinderGeometry(.12,.15,.3,10),P.darkStone,[x+.8,.16,z+1.0]);
 b.part(new T.CylinderGeometry(.13,.1,.15,9),P.darkStone,[x+.8,.36,z+1.0]);
 b.box([x-.2,.3,z+1.0],[.6,.4,.32],P.wood);
 for(let i=0;i<3;i++)b.ell([x-.38+i*.18,.53,z+1.0],[.1,.06,.1],i%2?P.gold:P.deepIce,7);
}));
 add("lava","forge",14,"279 · 熔岩锻炉：矿工冷却浴室、木棚、布帘、烟囱、大木浴桶、水汽、木梯、长凳、毛巾架、木桶、镜面、靴架与浴牌",((b,P)=>{
 const x=6.0,z=4.6;
 b.box([x,.06,z],[2.5,.12,2.2],P.darkStone);
 for(const dx of [-1.05,1.05])for(const dz of [-.75,.75]){
  b.rod([x+dx,0,z+dz],[x+dx,2.1,z+dz],.075,P.wood,6);
  b.box([x+dx,.08,z+dz],[.3,.14,.3],P.stone);
 }
 b.box([x-.05,1.2,z-.75],[1.9,1.8,.07],P.darkWood);
 for(let i=0;i<5;i++)b.box([x-.05,.38+i*.36,z-.79],[1.9,.035,.03],P.wood);
 b.box([x-1.05,1.15,z],[.07,1.75,1.5],P.darkWood);
 for(let i=0;i<4;i++)b.box([x-1.09,.68+i*.43,z],[.03,.035,1.5],P.wood);
 b.box([x,2.16,z],[2.55,.09,2.1],P.darkWood,[0,0,.07]);
 b.box([x,2.3,z],[2.42,.07,1.95],P.iron,[0,0,.07]);
 for(let i=0;i<5;i++)b.box([x-.9+i*.45,2.28,z],[.1,.04,1.98],P.steel,[0,0,.07]);
 b.part(new T.CylinderGeometry(.11,.13,.9,8),P.iron,[x-.62,2.55,z-.4]);
 b.ell([x-.62,3.03,z-.4],[.18,.07,.18],P.iron,9);
 for(let i=0;i<3;i++)b.ell([x-.7,3.3+i*.3,z-.5-i*.05],[.12,.15,.12],P.darkStone,8);
 for(let i=0;i<4;i++)b.box([x-.5+i*.28,2.06,z+.78],[.2,.62,.02],P.silk,[0,0,0]);
 for(let i=0;i<4;i++)b.box([x-.5+i*.28,1.94,z+.79],[.18,.08,.02],P.deepRed);
 b.box([x+.6,2.07,z+1.02],[.8,.06,.06],P.wood);
 const tx=x+.3,tz=z+.2;
 b.part(new T.CylinderGeometry(.68,.6,.8,18),P.wood,[tx,.48,tz]);
 for(const y of [.15,.5,.78])b.part(new T.TorusGeometry(.64,.03,5,20),P.iron,[tx,y,tz],[PI/2,0,0]);
 b.ell([tx,.84,tz],[.56,.03,.56],P.water,14);
 for(let i=0;i<4;i++)b.ell([tx-.18+i*.12,.88+i%2*.1,tz-.1+i%2*.2],[.13,.1,.13],P.silk,8);
 b.rod([tx-.65,.05,tz+.1],[tx-.45,1.05,tz+.1],.05,P.wood,6);b.rod([tx-.2,.05,tz+.2],[tx-.1,1.05,tz+.2],.045,P.wood,6);
 for(let i=0;i<4;i++)b.box([tx-.42,.3+i*.2,tz+.15],[.38,.035,.34],P.paleWood);
 for(let i=0;i<4;i++)b.ell([tx-.15+i*.08,1.3+i*.2,tz+.05],[.14,.12,.14],P.silk,8);
 b.part(new T.CylinderGeometry(.13,.15,.24,10),P.wood,[x-.65,.24,z+.58]);
 b.rod([x-.65,.36,z+.58],[x-.6,.92,z+.62],.018,P.steel,4);
 b.part(new T.CylinderGeometry(.11,.14,.16,10),P.steel,[x-.58,.94,z+.62],[.2,0,0]);
 b.part(new T.CylinderGeometry(.36,.4,.72,16),P.wood,[x-.55,.4,z-.3]);
 for(const y of [.15,.62])b.part(new T.TorusGeometry(.39,.03,5,16),P.iron,[x-.55,y,z-.3],[PI/2,0,0]);
 b.ell([x-.55,.77,z-.3],[.35,.03,.35],P.water,12);
 for(let i=0;i<3;i++)b.ell([x-.58+i*.06,1.1+i*.3,z-.3],[.17,.16,.17],P.silk,9);
 b.rod([x-.2,.05,z-.3],[x-.2,1.35,z-.3],.04,P.wood,5);
 b.rod([x-.2,1.3,z-.3],[x-.55,1.42,z-.3],.03,P.wood,5);
 b.ell([x-.58,1.44,z-.3],[.12,.15,.12],P.wood,8);
 b.box([x+.05,.55,z-1.12],[1.3,.06,.34],P.paleWood);
 for(const dx of [-.55,.55])for(const dz of [-.12,.12])b.rod([x+.05+dx,.02,z-1.12+dz],[x+.05+dx,.52,z-1.12+dz],.035,P.darkWood,5);
 b.box([x+.05,.59,z-1.12],[1.24,.05,.28],P.silk);
 for(let i=0;i<3;i++){b.rod([x-.5+i*.5,.56,z-1.2],[x-.5+i*.5,.56,z-1.04],.025,P.steel,5);b.ell([x-.5+i*.5,.56,z-1.02],[.05,.06,.05],P.gold,6);}
 b.rod([x-.95,0,z+.95],[x-.95,1.32,z+.95],.04,P.wood,5);
 b.box([x-.95,1.18,z+.97],[.66,.42,.045],P.silk);
 b.part(new T.TorusGeometry(.15,.035,5,14),P.silk,[x-.95,1.22,z+1.0]);
 b.rod([x-.8,1.42,z+1.0],[x-.8,1.05,z+1.0],.02,P.straw,4);
 b.part(new T.CylinderGeometry(.09,.08,.2,9),P.gold,[x-.8,.98,z+1.0]);
 for(let i=0;i<4;i++){
  b.part(new T.CylinderGeometry(.09,.085,.24,9),P.darkWood,[x+.8+i*.15,.16,z+.85]);
  b.part(new T.CylinderGeometry(.07,.08,.1,8),P.deepRed,[x+.8+i*.15,.31,z+.85]);
  b.rod([x+.8+i*.15,.35,z+.85],[x+.8+i*.15,.55,z+.85],.012,P.iron,4);
 }
 b.rod([x+1.15,0,z-1.05],[x+1.15,1.55,z-1.05],.04,P.steel,5);
 b.box([x+1.15,1.42,z-1.03],[.72,.44,.045],P.silk);
 b.ell([x+1.15,1.44,z-1.0],[.16,.14,.02],P.iron,9);
 b.box([x+1.15,1.24,z-1.0],[.46,.03,.012],P.darkWood);
 b.box([x-.75,1.62,z+.2],[.5,.64,.04],P.steel);
 b.box([x-.75,1.64,z+.23],[.4,.52,.02],P.ice);
 b.rod([x-.75,0,z+.2],[x-.75,1.28,z+.2],.035,P.steel,5);
 for(let i=0;i<3;i++)b.ell([x-.66+i*.1,2.5+i*.1,z-.7],[.13,.15,.13],P.silk,8);
 b.part(new T.CylinderGeometry(.15,.18,.28,10),P.wood,[x+.9,.16,z-.85]);
 b.ell([x+.9,.3,z-.85],[.09,.02,.09],P.water,8);
 b.rod([x+.9,.32,z-.85],[x+.9,.6,z-.85],.02,P.steel,5);
 b.rod([x+.9,.57,z-.85],[x+.78,.62,z-.85],.018,P.steel,4);
 b.part(new T.ConeGeometry(.16,.36,10),P.orange,[x+1.2,.24,z+.2]);
 b.box([x+1.2,.06,z+.2],[.36,.06,.36],P.darkStone);
 b.ell([x-.1,.07,z+1.05],[.5,.06,.32],P.water,9);
}));
 add("aurora","icepalace",14,"280 · 极光冰宫：冰晶天文台、冰砌圆鼓、半球穹顶、开合天窗、折射望远镜、观星台、星图架、冰凳、冰灯与刻纹铭牌",((b,P)=>{
 const x=-6.8,z=.6;
 b.part(new T.CylinderGeometry(1.15,1.25,.24,16),P.snow,[x,.12,z]);
 b.part(new T.CylinderGeometry(.9,.96,.86,16),P.ice,[x,.58,z]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8;
  b.box([x+Math.cos(a)*.9,.62,z+Math.sin(a)*.9],[.06,.64,.3],P.deepIce,[0,-a,0]);
 }
 b.part(new T.TorusGeometry(.92,.055,5,18),P.deepIce,[x,1.01,z],[PI/2,0,0]);
 b.part(new T.SphereGeometry(.9,18,9,0,TAU,0,PI/2),P.ice,[x,1.01,z]);
 b.part(new T.TorusGeometry(.9,.035,5,18),P.deepIce,[x,1.03,z],[PI/2,0,0]);
 b.box([x,1.72,z],[.34,.05,.78],P.darkStone,[.5,0,0]);
 b.box([x,1.38,z-.86],[.34,.62,.06],P.darkStone,[-.28,0,0]);
 b.box([x,1.64,z-.38],[.08,.08,.9],P.deepIce,[.5,0,0]);
 for(const s of [-1,1])b.box([x+s*.22,1.6,z-.36],[.07,.07,.9],P.deepIce,[.5,0,0]);
 b.rod([x+.02,1.56,z-.4],[x+.02,2.22,z-1.06],.095,P.gold,12);
 b.rod([x+.02,2.2,z-1.02],[x+.02,1.98,z-.74],.075,P.deepIce,10);
 b.part(new T.TorusGeometry(.12,.03,5,14),P.gold,[x+.02,2.2,z-1.06],[.9,0,0]);
 b.ell([x+.02,2.24,z-1.1],[.085,.085,.03],P.lampIce,9);
 b.part(new T.CylinderGeometry(.115,.13,.16,12),P.gold,[x+.02,2.22,z-1.09],[.9,0,0]);
 b.rod([x+.24,1.74,z-.5],[x+.24,2.05,z-.9],.045,P.steel,8);
 b.box([x+.02,1.32,z+.92],[.46,.6,.08],P.deepIce,[-.2,0,0]);
 b.box([x+.02,1.32,z+.97],[.38,.5,.03],P.ice,[-.2,0,0]);
 b.rod([x+.16,1.24,z+1.02],[x+.16,1.24,z+1.12],.02,P.gold,5);
 for(let i=0;i<3;i++)b.box([x-.5+i*.5,.05,z+1.28],[.44,.1,.34],P.snow);
 b.box([x-.6,.56,z+1.05],[1.5,.07,.48],P.ice);
 b.box([x-.6,.38,z+.9],[.06,.5,.06],P.ice);b.box([x-.6,.38,z+1.2],[.06,.5,.06],P.ice);
 b.box([x-.85,1.02,z+1.05],[.54,.05,.42],P.deepIce,[.35,0,0]);
 for(let i=0;i<3;i++)b.ell([x-.82+i*.16,1.03,z+1.04],[.03,.03,.015],P.gold,5);
 b.box([x-.6,1.16,z+.98],[.56,.04,.4],P.steel,[1.02,0,0]);
 b.rod([x-.84,1.06,z+1.02],[x-.84,1.25,z+1.02],.022,P.steel,5);
 b.rod([x-.84,1.25,z+1.02],[x-.7,1.34,z+.94],.018,P.steel,4);
 b.ell([x-.68,1.36,z+.93],[.07,.05,.07],P.lampIce,8);
 for(let i=0;i<3;i++){
  b.box([x+1.05,.26+i*.01,z-.55+i*.4],[.52,.34,.12],P.ice);
  b.ell([x+1.05,.45,z-.55+i*.4],[.26,.06,.3],P.snow,8);
 }
 b.rod([x+.9,0,z+1.45],[x+.9,1.6,z+1.45],.035,P.deepIce,6);
 b.box([x+.9,1.42,z+1.47],[.72,.44,.05],P.snow);
 b.box([x+.9,1.43,z+1.5],[.46,.26,.025],P.deepIce);
 for(let i=0;i<4;i++)b.ell([x+.75+i*.1,1.44,z+1.52],[.025,.025,.015],i%2?P.gold:P.lampIce,5);
 b.rod([x+.9,1.64,z+1.45],[x+.9,1.78,z+1.45],.02,P.gold,5);
 for(let i=0;i<4;i++){
  const a=i*TAU/4+PI/4;
  b.part(new T.CylinderGeometry(.1,.13,.42,8),P.ice,[x+Math.cos(a)*1.18,.21,z+Math.sin(a)*1.18]);
  b.ell([x+Math.cos(a)*1.18,.47,z+Math.sin(a)*1.18],[.13,.08,.13],P.lampIce,8);
 }
 b.ell([x-.6,.6,z-.68],[.09,.16,.09],P.lampCyan,8);
 b.rod([x-.6,0,z-.68],[x-.6,1.22,z-.68],.05,P.ice,6);
 b.part(new T.ConeGeometry(.13,.18,8),P.deepIce,[x-.6,1.3,z-.68]);
 for(let i=0;i<3;i++)b.ell([x-.3+i*.3,.07,z-1.4+i%2*.1],[.45,.08,.3],P.snow,9);
 b.ell([x,.08,z-.8],[.4,.1,.4],P.lampCyan,9);
 b.ell([x+.1,.13,z-.8],[.26,.08,.26],P.snow,8);
}));
 add("aurora","icepalace",14,"281 · 极光冰宫：冰琴音乐台、冰拱、冰管风琴、冰鼓、冰锣、冰凳、毛毯、发光音符、冰灯柱、雪阶与乐牌",((b,P)=>{
 const x=6.8,z=.6;
 b.box([x,.16,z],[2.9,.28,2.0],P.ice);
 b.box([x,.32,z],[2.6,.06,1.8],P.snow);
 for(const dx of [-1.3,1.3])for(const dz of [-.85,.85]){
  b.box([x+dx,.28,z+dz],[.26,.56,.26],P.deepIce);
  b.ell([x+dx,.6,z+dz],[.14,.07,.14],P.snow,7);
 }
 b.part(new T.TorusGeometry(1.3,.13,7,20,PI),P.ice,[x,.6,z-.55]);
 for(let i=0;i<3;i++){
  const a=PI*(.16+i*.34);
  b.part(new T.TorusGeometry(1.28,.04,5,16,PI/5),P.deepIce,[x,1.18+Math.sin(a)*1.26,z-.55],[0,a,0]);
  b.ell([x-Math.cos(a)*1.3,1.2+Math.sin(a)*1.26,z-.55],[.1,.1,.1],i%2?P.lampPink:P.lampCyan,8);
 }
 const ox=x-.55,oz=z-.42;
 b.box([ox,.95,oz],[1.35,.16,.5],P.deepIce);
 b.box([ox,1.05,oz],[1.28,.06,.42],P.ice);
 for(let i=0;i<8;i++){
  const px=ox-.56+i*.16,h=.5+[.55,.35,.8,.62,1.0,.72,.9,.45][i];
  b.part(new T.CylinderGeometry(.055,.07,h,9),P.ice,[px,1.08+h/2,oz]);
  b.part(new T.CylinderGeometry(.06,.06,.05,9),P.gold,[px,1.08+h,oz]);
  b.ell([px,1.08+h+.05,oz],[.04,.04,.04],P.lampIce,6);
 }
 for(const dx of [-.6,.6])for(const dz of [-.16,.16])b.rod([ox+dx,0,oz+dz],[ox+dx,.92,oz+dz],.05,P.deepIce,5);
 b.box([ox,1.34,oz+.11],[1.3,.04,.16],P.gold,[.2,0,0]);
 b.ell([ox+.25,1.18,oz+.05],[.14,.05,.1],P.snow,8);
 b.box([ox,1.4,oz-.02],[.5,.04,.3],P.silk);
 b.ell([ox+.15,1.46,oz-.02],[.12,.04,.1],P.lampCyan,8);
 const dx0=x+.55,dz0=z+.28;
 b.part(new T.CylinderGeometry(.42,.45,.34,16),P.deepIce,[dx0,.42,dz0]);
 b.ell([dx0,.6,dz0],[.43,.06,.43],P.ice,14);
 b.ell([dx0,.62,dz0],[.34,.02,.34],P.lampCyan,12);
 b.part(new T.TorusGeometry(.42,.05,5,16),P.gold,[dx0,.3,dz0],[PI/2,0,0]);
 for(const s of [-1,1]){
  b.rod([dx0+s*.4,0,dz0-.15],[dx0+s*.3,.3,dz0+.12],.035,P.deepIce,5);
  b.rod([dx0+s*.4,0,dz0+.15],[dx0+s*.3,.3,dz0-.12],.035,P.deepIce,5);
 }
 b.rod([dx0+.15,.56,dz0],[dx0+.5,1.05,dz0+.12],.03,P.ice,5);
 b.ell([dx0+.52,1.08,dz0+.13],[.07,.1,.07],P.lampCyan,8);
 const gx=x+.52,gz=z-.65;
 b.rod([gx-.5,0,gz],[gx-.5,1.55,gz],.055,P.deepIce,6);
 b.rod([gx+.5,0,gz],[gx+.5,1.55,gz],.055,P.deepIce,6);
 b.rod([gx-.6,1.58,gz],[gx+.6,1.58,gz],.05,P.deepIce,6);
 b.part(new T.CylinderGeometry(.36,.36,.045,18),P.gold,[gx,1.12,gz],[PI/2,0,0]);
 b.ell([gx,1.14,gz],[.35,.04,.35],P.gold,14);
 b.ell([gx,1.13,gz+.02],[.28,.07,.28],P.ice,12);
 b.rod([gx,1.35,gz],[gx,1.5,gz],.018,P.straw,4);
 b.rod([gx-.3,1.88,gz],[gx-.3,1.68,gz],.012,P.straw,4);
 b.rod([gx+.32,1.88,gz],[gx+.32,1.66,gz],.012,P.straw,4);
 b.ell([gx-.3,1.62,gz],[.07,.11,.07],P.lampPink,8);
 b.ell([gx+.32,1.6,gz],[.085,.12,.085],P.lampCyan,8);
 for(let i=0;i<2;i++){
  const bx=x-.38+i*.62,bz=z+.72;
  b.box([bx,.6,bz],[.62,.1,.32],P.ice);
  b.box([bx,.43,bz],[.1,.34,.26],P.deepIce);
  b.ell([bx,.67,bz],[.3,.05,.17],P.blossomDeep,8);
  for(const s of [-1,1])b.box([bx+s*.24,.68,bz],[.12,.06,.16],P.snow);
 }
 for(let i=0;i<3;i++){
  const px=x+.25+i*.3;
  b.rod([px,0,z+1.08],[px,1.5+i*.1,z+1.08],.045,P.deepIce,5);
  b.ell([px,1.55+i*.1,z+1.08],[.11,.13,.11],i%2?P.lampPink:P.lampCyan,9);
  b.box([px,1.2+i*.05,z+1.08],[.2,.18,.06],P.ice);
 }
 for(let i=0;i<4;i++){
  b.ell([x-.7+i*.35,2.0+((i*3)%4)*.22,z+.25-i*.08],[.07,.1,.06],i%2?P.lampCyan:P.lampPink,7);
  b.rod([x-.62+i*.35,2.0+((i*3)%4)*.22,z+.25-i*.08],[x-.7+i*.35,1.86+((i*3)%4)*.22,z+.25-i*.08],.012,P.gold,4);
 }
 for(let i=0;i<3;i++)b.ell([x-.3+i*.32,1.95+i*.26,z-.2],[.06,.035,.06],P.gold,6);
 b.box([x-.35,.8,z-1.0],[.9,.05,.45],P.ice,[.2,0,0]);
 for(let i=0;i<4;i++)b.ell([x-.68+i*.2,.76,z-1.0],[.025,.02,.11],P.gold,5);
 b.rod([x-.35,1.09,z-1.0],[x-.35,1.18,z-1.0],.02,P.gold,4);
 b.rod([x-.8,0,z+1.25],[x-.8,1.55,z+1.25],.04,P.deepIce,5);
 b.box([x-.8,1.42,z+1.27],[.7,.42,.045],P.snow);
 b.box([x-.8,1.43,z+1.3],[.44,.24,.025],P.deepIce);
 b.box([x-.8,1.43,z+1.31],[.3,.13,.015],P.gold);
 for(let i=0;i<4;i++)b.ell([x-.4+i*.25,.07,z-1.35+i%2*.1],[.42,.08,.3],P.snow,9);
}));
 add("aurora","icepalace",14,"282 · 极光冰宫：冰雕工坊、冰块垛、冰台、冰锯、冰凿、木槌、半成本冷冰天鹅、冰灯、吊链、木橇、雪堆、冰屑与刻刀牌",((b,P)=>{
 const x=-6.8,z=-2.8;
 b.box([x,.06,z],[2.6,.12,2.1],P.snow);
 for(const dx of [-1.0,1.0])for(const dz of [-.8,.8]){
  b.rod([x+dx,0,z+dz],[x+dx,2.0,z+dz],.06,P.deepIce,6);
  b.box([x+dx,.09,z+dz],[.28,.16,.28],P.ice);
 }
 b.box([x,2.06,z],[2.4,.08,1.9],P.ice,[0,0,.08]);
 for(let i=0;i<4;i++)b.box([x,2.14,z-.7+i*.45],[2.3,.05,.34],P.snow,[0,0,.08]);
 for(let i=0;i<4;i++)b.box([x,1.95,z-.8+i*.5],[2.2,.03,.3],P.deepIce,[0,0,.08]);
 for(const dx of [-.95,-.3,.3,.95])b.ell([x+dx,2.17,z+.72],[.25,.05,.15],P.snow,8);
 for(let i=0;i<4;i++)b.ell([x-.8+i*.5,2.14,z-1.0],[.25,.04,.1],P.ice,7);
 for(let i=0;i<3;i++)b.ell([x-.85+i*.08,1.85-i*.06,z+.7],[.05,.12,.05],P.lampIce,6);
 const sx=x+.7,sz=z-.55;
 b.box([sx,1.3,sz],[.75,.4,.75],P.ice);
 b.ell([sx,1.55,sz],[.32,.15,.3],P.ice,10);
 b.box([sx-.04,1.66,sz],[.5,.25,.46],P.ice);
 b.box([sx-.04,1.8,sz],[.55,.05,.5],P.snow);
 for(const s of [-1,1])b.box([sx+s*.28,1.7,sz],[.04,.3,.38],P.deepIce);
 b.ell([sx,1.93,sz],[.26,.1,.22],P.ice,10);
 b.box([sx,2.0,sz],[.34,.05,.34],P.snow);
 for(const s of [-1,1])b.ell([sx+s*.13,1.8,sz+.19],[.08,.06,.05],P.lampIce,7);
 for(let i=0;i<3;i++)b.ell([sx-.18+i*.18,2.08,sz],[.08,.11,.08],P.ice,7);
 b.rod([sx+.3,1.2,sz+.3],[sx+.55,2.1,sz+.42],.03,P.steel,5);
 b.box([sx+.57,2.16,sz+.43],[.25,.36,.035],P.steel,[0,0,-.25]);
 b.rod([sx+.45,1.05,sz+.34],[sx+.52,1.85,sz+.32],.018,P.steel,4);
 b.box([sx+.11,1.55,sz+.27],[.04,.26,.08],P.steel,[.4,0,0]);
 b.rod([sx-.05,1.42,sz+.36],[sx+.26,1.6,sz+.48],.045,P.wood,5);
 b.box([sx+.2,1.62,sz+.48],[.18,.12,.12],P.darkWood,[0,0,.2]);
 b.box([sx-.32,1.6,sz-.3],[.2,.22,.2],P.ice,[0,.4,.2]);
 for(let i=0;i<4;i++)b.ell([sx-.3+i*.16,.12,sz+.25+i%2*.12],[.13,.06,.08],P.ice,7);
 for(let i=0;i<3;i++)b.ell([sx-.3+i*.2,1.67,sz-.15],[.13,.13,.13],P.ice,8);
 for(let i=0;i<4;i++)b.ell([sx-.2+i*.15,1.72+(i%2)*.2,sz-.15],[.025,.09,.03],P.ice,5);
 for(let i=0;i<3;i++){
  b.ell([x-.15+i*.3,.12+i*.02,z-.85-i%2*.08],[.12,.06,.13],P.ice,7);
 }
 const bx=x-.62,bz=z+.15;
 b.box([bx,.42,bz],[1.25,.08,.72],P.wood);
 for(const s of [-1,1]){b.box([bx+s*.56,.29,bz],[.08,.44,.72],P.paleWood);}
 b.box([bx+.35,.52,bz-.05],[.62,.06,.44],P.paleWood);
 b.rod([bx+.05,.51,bz-.1],[bx+.05,.95,bz-.1],.06,P.ice,7);
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.07,.085,.26,9),P.ice,[bx-.3+i*.26,.88,bz+.26]);
  b.ell([bx-.3+i*.26,.76,bz+.26],[.085,.14,.085],P.lampIce,8);
 }
 b.box([bx+.12,.56,bz+.16],[.24,.05,.1],P.steel);
 b.rod([bx+.29,.62,bz+.2],[bx+.6,.92,bz+.24],.025,P.steel,5);
 b.box([bx+.62,.94,bz+.25],[.13,.05,.04],P.steel);
 b.rod([bx+.12,.62,bz+.2],[bx+.14,.9,bz+.22],.021,P.wood,5);
 b.box([bx+.14,.94,bz+.23],[.18,.09,.12],P.darkWood);
 for(let i=0;i<3;i++)b.ell([bx-.3+i*.3,.5,bz+.3],[.07,.04,.07],i%2?P.ice:P.snow,6);
 b.part(new T.CylinderGeometry(.17,.2,.28,10),P.wood,[x+.95,.16,z+.85]);
 b.ell([x+.95,.3,z+.85],[.16,.03,.16],P.snow,8);
 b.rod([x+.95,.32,z+.85],[x+.95,.6,z+.85],.02,P.steel,4);
 b.box([x-.92,.46,z+.8],[.6,.38,.34],P.wood);
 for(let i=0;i<3;i++)b.box([x-.92,.6+i*.01,z+.8],[.55,.03,.3],P.snow);
 for(let i=0;i<3;i++){
  b.ell([x-.4+i*.28,2.3+i*.42,z+.4],[.075,.09,.075],P.lampCyan,7);
  b.rod([x-.4+i*.28,2.02+i*.36,z+.4],[x-.4+i*.28,2.44+i*.42,z+.4],.008,P.straw,4);
 }
 b.ell([x-.55,.06,z-1.3],[.5,.08,.33],P.snow,9);
 b.ell([x+.6,.06,z+1.2],[.45,.08,.3],P.snow,9);
 b.rod([x+1.2,0,z+1.35],[x+1.2,1.5,z+1.35],.04,P.steel,5);
 b.box([x+1.2,1.38,z+1.37],[.7,.42,.045],P.snow);
 b.box([x+1.2,1.39,z+1.4],[.46,.26,.025],P.deepIce);
 for(let i=0;i<4;i++)b.ell([x+1.2-.16+i*.11,1.4,z+1.42],[.025,.08,.018],P.lampIce,5);
}));
 add("aurora","icepalace",14,"283 · 极光冰宫：冰上集市、三座冰摊、雪篷、冻鱼、毛皮、热饮桶、果酱罐、冰凳、吊灯、雪堆、冰雕招牌与串灯",((b,P)=>{
 const x=-2.8,z=7.0;
 b.box([x,.05,z],[2.5,.1,3.4],P.ice);
 for(let i=0;i<3;i++)for(const s of [-1,1])b.box([x+s*1.2,.1,z-.9+i*1.1],[.14,.14,.9],P.deepIce);
 for(let i=0;i<3;i++){
  const cz=z-1.0+i*1.0;
  for(const dx of [-.62,.62])for(const dz of [-.42,.42]){
   b.box([x+dx,.7,cz+dz],[.14,1.15,.14],P.ice);
   b.ell([x+dx,1.3,cz+dz],[.11,.06,.11],P.snow,7);
  }
  b.box([x,1.3,cz],[1.62,.07,1.0],i%2?P.silk:P.blossomDeep,[0,0,.06]);
  for(let j=0;j<4;j++)b.box([x-.6+j*.4,1.34,cz],[.18,.07,.96],j%2?P.snow:P.deepIce,[0,0,.06]);
  for(let j=0;j<5;j++)b.ell([x-.55+j*.27,1.38,cz+.18],[.15,.05,.13],P.snow,7);
  for(let j=0;j<4;j++)b.facet([[x-.72+j*.38,1.27,cz+.52],[x-.53+j*.38,1.27,cz+.52],[x-.63+j*.38,1.05,cz+.55]],j%2?P.ice:P.silk);
  b.box([x,.66,cz],[1.3,.08,.7],P.ice);
  b.box([x,.34,cz+.3],[1.3,.56,.06],P.deepIce);
  for(let j=0;j<4;j++)b.box([x-.5+j*.32,.34,cz+.34],[.04,.5,.03],P.silk);
  if(i===0){
   for(let j=0;j<6;j++){
    b.ell([x-.45+((j*33)%70)/100,.76,cz-.05+((j*41)%40)/100],[.08,.06,.2],j%2?P.steel:P.silk,8);
    b.facet([[x-.45+((j*33)%70)/100,.76,cz+.15+((j*41)%40)/100],[x-.55+((j*33)%70)/100,.76,cz+.26+((j*41)%40)/100],[x-.35+((j*33)%70)/100,.76,cz+.26+((j*41)%40)/100]],P.steel);
    b.ell([x-.41+((j*33)%70)/100,.77,cz-.0+((j*41)%40)/100],[.018,.02,.02],P.black,5);
   }
   b.box([x+.45,.78,cz-.04],[.3,.16,.4],P.ice);
   for(let j=0;j<4;j++)b.ell([x+.36+j*.05,.86,cz-.14+j*.08],[.06,.035,.08],P.steel,6);
  }else if(i===1){
   for(let j=0;j<3;j++){
    b.box([x-.42+j*.32,.78,cz],[.28,.12,.42],j===1?P.silk:P.blossomDeep);
    for(let k=0;k<3;k++)b.box([x-.52+j*.32+k*.07,.86,cz],[.025,.03,.4],j===1?P.blossomLight:P.snow);
    b.box([x-.42+j*.32,.9,cz+.12],[.08,.03,.05],P.gold);
   }
   b.part(new T.CylinderGeometry(.13,.1,.2,9),P.red,[x+.42,.78,cz]);
   for(let j=0;j<2;j++)b.ell([x+.42,.9+j*.1,cz],[.09,.08,.09],P.silk,7);
   b.rod([x+.42,.99,cz],[x+.42,1.14,cz],.025,P.silk,5);
  }else{
   for(let j=0;j<4;j++){
    b.part(new T.CylinderGeometry(.07,.075,.18,9),P.glass,[x-.4+j*.22,.84,cz]);
    b.ell([x-.4+j*.22,.94,cz],[.06,.025,.06],[P.lampPink,P.gold,P.red,P.deepIce][j],7);
    b.box([x-.4+j*.22,.96,cz],[.08,.025,.08],P.snow);
   }
   b.part(new T.CylinderGeometry(.17,.2,.4,12),P.wood,[x+.45,.84,cz]);
   for(const y of [.68,.99])b.part(new T.TorusGeometry(.19,.022,5,14),P.iron,[x+.45,y,cz],[PI/2,0,0]);
   b.ell([x+.45,1.08,cz],[.15,.04,.15],P.snow,8);
   b.part(new T.CylinderGeometry(.03,.03,.15,8),P.gold,[x+.63,.84,cz],[0,0,PI/2]);
   for(let j=0;j<3;j++)b.ell([x+.5+j*.03,1.25+j*.18,cz],[.09,.11,.09],P.silk,7);
  }
  for(let j=0;j<2;j++){
   b.rod([x-.55+j*.9,1.24,cz-.45],[x-.55+j*.9,1.08,cz-.45],.012,P.iron,4);
   b.ell([x-.55+j*.9,1.0,cz-.45],[.08,.11,.08],j?P.lampCyan:P.lampPink,8);
   b.part(new T.ConeGeometry(.1,.08,8),P.darkStone,[x-.55+j*.9,1.1,cz-.45]);
  }
  for(let j=0;j<5;j++)b.ell([x-.68+j*.34,1.25,cz+.52],[.04,.06,.04],j%2?P.lampCyan:P.lampPink,6);
  b.rod([x-.8,1.27,cz+.52],[x+.8,1.27,cz+.52],.01,P.iron,4);
  for(const s of [-1,1]){
   b.box([x+s*1.05,.11,cz-.35],[.4,.12,.4],P.ice);
   b.box([x+s*1.05,.32,cz-.35],[.4,.3,.4],P.ice);
   b.ell([x+s*1.05,.49,cz-.35],[.23,.04,.23],P.snow,7);
   b.ell([x+s*1.05,.3,cz+.4],[.11,.19,.11],P.lampCyan,7);
  }
 }
 const tx=x-.98,tz=z+1.55;
 b.rod([tx,0,tz],[tx,1.75,tz],.06,P.deepIce,7);
 b.box([tx,1.42,tz],[.72,.46,.06],P.snow);
 b.box([tx,1.43,tz+.04],[.5,.3,.03],P.deepIce);
 for(let i=0;i<5;i++){
  const a=i*TAU/5;
  b.ell([tx+Math.cos(a)*.12,1.5+Math.sin(a)*.12,tz+.08],[.045,.045,.02],P.lampPink,6);
 }
 b.ell([tx,1.44,tz+.09],[.05,.05,.02],P.gold,6);
 b.rod([tx,1.72,tz],[tx,2.05,tz],.025,P.gold,5);
 b.ell([tx,2.1,tz],[.07,.09,.07],P.lampCyan,7);
 b.rod([tx-.3,1.8,tz],[tx-.3,2.2,tz],.02,P.gold,4);
 b.rod([tx+.3,1.8,tz],[tx+.3,2.2,tz],.02,P.gold,4);
 b.rod([tx-.42,2.16,tz],[tx+.42,2.16,tz],.02,P.gold,4);
 b.ell([tx,.06,tz],[.5,.08,.35],P.snow,9);
 b.rod([x+1.05,0,z-1.55],[x+1.05,1.5,z-1.55],.04,P.deepIce,5);
 b.ell([x+1.05,1.58,z-1.55],[.09,.12,.09],P.lampPink,8);
 b.box([x+.98,.05,z-1.55],[.62,.08,.4],P.snow);
 b.box([x+.98,.02,z+1.6],[.65,.05,.4],P.ice);
 b.ell([x-.4,.06,z+1.65],[.5,.08,.35],P.snow,9);
 b.ell([x+.4,.06,z-1.65],[.45,.08,.32],P.snow,9);
}));
 add("aurora","icepalace",14,"284 · 极光冰宫：冰晶温室、冰框玻璃棚、花坛、发光植物、雪莲、藤蔓、冰喷壶、冰灯、雪盆、长凳、铭牌与冰凌",((b,P)=>{
 const x=6.8,z=-2.6;
 b.box([x,.12,z],[2.2,.24,1.7],P.ice);
 for(const dx of [-.9,0,.9])for(const dz of [-.7,.7])b.rod([x+dx,.24,z+dz],[x+dx,1.15,z+dz],.055,P.deepIce,6);
 for(const dz of [-.72,.72]){
  b.box([x,1.08,z+dz],[1.9,.92,.035],P.glass);
  for(const dx of [-.55,0,.55])b.rod([x+dx,.28,z+dz],[x+dx,1.62,z+dz],.035,P.deepIce,5);
  for(const y of [.8,1.36])b.box([x,y,z+dz],[1.94,.04,.04],P.ice);
 }
 for(const dx of [-.93,.93])b.box([x+dx,.85,z],[.035,1.22,1.46],P.glass);
 b.box([x,2.02,z-.35],[2.1,.045,1.02],P.glass,[.42,0,0]);
 b.box([x,2.02,z+.35],[2.1,.045,1.02],P.glass,[-.42,0,0]);
 for(const dz of [-.55,.55])b.box([x,2.1,z+dz*1.55],[2.12,.06,.06],P.deepIce,[dz>0?-.42:.42,0,0]);
 b.box([x,2.28,z],[2.16,.07,.12],P.deepIce);
 for(const dx of [-1.0,1.0]){b.facet([[x+dx,1.44,z-.7],[x+dx,1.44,z+.7],[x+dx,2.26,z]],P.glass);}
 for(let i=0;i<6;i++)b.ell([x-1.05,1.5+i*.14,z+.35],[.03,.07,.03],P.ice,6);
 for(let i=0;i<5;i++)b.ell([x+.15+i*.3,2.35,z],[.14,.035,.06],i%2?P.snow:P.ice,7);
 for(const dx of [-.75,.75])b.rod([x+dx,1.42,z+.72],[x+dx,1.42+.6,z+.72],.035,P.deepIce,5);
 b.box([x,1.42,z+.72],[1.8,.04,.055],P.deepIce);
 b.box([x+.1,1.18,z+.86],[.6,1.0,.04],P.silk);
 b.box([x-.65,1.18,z+.86],[.5,1.0,.04],P.silk);
 b.box([x-.65,1.68,z+.89],[.6,.06,.06],P.deepIce);
 b.box([x+.1,1.68,z+.89],[.72,.06,.06],P.deepIce);
 b.ell([x+.1,1.06,z+.9],[.3,.42,.03],P.lampCyan,12);
 b.ell([x-.65,1.06,z+.9],[.22,.38,.03],P.lampPink,10);
 b.box([x,.5,z-.35],[1.5,.12,.6],P.ice);
 for(let i=0;i<4;i++){
  const px=x-.6+i*.38;
  b.part(new T.CylinderGeometry(.16,.14,.18,10),P.ice,[px,.65,z-.35]);
  b.rod([px,.74,z-.35],[px+.03,1.15,z-.35],.022,P.green,5);
  b.ell([px+.03,1.24,z-.35],[.1,.07,.1],P.green,8);
  for(let j=0;j<3;j++){
   const a=j*TAU/3+i;
   b.ell([px+.03+Math.cos(a)*.09,1.32+((j%2)*.08),z-.35+Math.sin(a)*.07],[.08,.1,.08],[P.lampCyan,P.lampPink,P.lampIce][j],8);
   b.ell([px+.03+Math.cos(a)*.09,1.45+((j%2)*.08),z-.35+Math.sin(a)*.07],[.03,.04,.03],P.gold,6);
  }
 }
 for(let i=0;i<3;i++){
  const px=x+.25+i*.3;
  b.part(new T.CylinderGeometry(.14,.11,.2,9),P.ice,[px,.35,z+.3]);
  b.rod([px,.45,z+.3],[px-.04,.85,z+.3],.018,P.bamboo,5);
  b.ell([px-.02,.92,z+.3],[.1,.08,.1],P.green,8);
  b.ell([px-.02,1.03,z+.3],[.11,.05,.11],P.snow,8);
  b.ell([px+.02,1.1,z+.3],[.04,.04,.04],P.lampPink,6);
  for(let j=0;j<2;j++)b.ell([px-.08+j*.16,1.0,z+.38],[.025,.025,.015],P.lampCyan,5);
 }
 for(const dx of [-.65,.35]){
  b.rod([x+dx,1.55,z+.72],[x+dx,1.86,z+.72],.015,P.iron,4);
  b.ell([x+dx,1.76,z+.7],[.07,.09,.07],P.ice,7);
  b.ell([x+dx,1.6,z+.7],[.05,.04,.05],P.snow,6);
 }
 for(let i=0;i<4;i++)b.ell([x-.85+i*.55,1.52,z-.7],[.11,.025,.08],P.snow,7);
 b.rod([x-.95,0,z+1.15],[x-.95,1.3,z+1.15],.04,P.deepIce,5);
 b.box([x-.95,1.17,z+1.17],[.72,.44,.045],P.snow);
 b.box([x-.95,1.19,z+1.2],[.48,.26,.025],P.ice);
 for(let i=0;i<3;i++)b.ell([x-1.08+i*.14,1.2,z+1.22],[.04,.06,.015],P.lampCyan,6);
 b.rod([x-1.1,0,z+1.25],[x-1.1,1.3,z+1.25],.035,P.deepIce,5);
 b.box([x-1.1,1.16,z+1.27],[.66,.4,.045],P.snow);
 b.box([x-1.1,1.17,z+1.3],[.44,.24,.02],P.lampPink);
 for(let i=0;i<4;i++)b.ell([x-1.1,1.32-i*.05,z+1.32],[.13,.03,.035],P.deepIce,6);
 b.part(new T.CylinderGeometry(.16,.19,.26,10),P.ice,[x+1.22,.24,z+.9]);
 for(let i=0;i<3;i++)b.ell([x+1.22+(i-1)*.06,.4,z+.9],[.07,.09,.07],P.green,7);
 b.rod([x+1.22,.44,z+.9],[x+1.15,.85,z+.9],.025,P.green,5);
 b.ell([x+1.15,.9,z+.9],[.09,.07,.09],P.lampCyan,8);
 for(let i=0;i<4;i++)b.ell([x-.7+i*.35,.07,z+1.1-i%2*.08],[.45,.075,.33],P.snow,9);
 b.ell([x+.7,.06,z-1.05],[.42,.08,.31],P.snow,8);
 b.rod([x+.6,0,z+1.35],[x+.6,.75,z+1.35],.05,P.ice,5);
 b.box([x+.6,.8,z+1.35],[.8,.08,.4],P.ice);
 b.box([x+.35,.42,z+1.35],[.1,.72,.28],P.deepIce);b.box([x+.85,.42,z+1.35],[.1,.72,.28],P.deepIce);
 b.ell([x+.6,.89,z+1.35],[.34,.04,.18],P.snow,8);
}));
 add("aurora","icepalace",14,"285 · 极光冰宫：极光摄影营地、双三脚架相机、圆顶雪帐、睡袋卷、折叠椅、保温壶、杯具、星图牌、灯棒、旗绳与雪堆",((b,P)=>{
 const x=2.2,z=7.0;
 b.box([x,.05,z],[2.5,.1,2.2],P.snow);
 const cx=x-.55,cz=z-.35;
 b.box([cx,.65,cz],[.55,.9,.55],P.steel,[0,.3,0]);
 b.box([cx,.74,cz],[.42,.6,.45],P.darkStone,[0,.3,0]);
 b.rod([cx,.2,cz-.32],[cx,.85,cz-.08],.025,P.steel,5);
 b.ell([cx,.86,cz-.05],[.16,.1,.16],P.darkStone,9);
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.5;
  b.rod([cx+Math.cos(a)*.4,.04,cz+Math.sin(a)*.4],[cx,1.1,cz],.04,P.steel,5);
  b.ell([cx+Math.cos(a)*.4,.08,cz+Math.sin(a)*.4],[.1,.06,.1],P.ice,7);
 }
 b.rod([cx,.33,cz-.25],[cx+.15,.98,cz-.35],.03,P.steel,5);
 b.part(new T.CylinderGeometry(.12,.15,.26,12),P.gold,[cx+.52,.95,cz-.35],[1.2,0,.25]);
 b.ell([cx+.55,.96,cz-.2],[.13,.13,.04],P.deepIce,10);
 b.ell([cx+.58,.96,cz-.16],[.11,.11,.025],P.lampCyan,9);
 b.box([cx+.48,.82,cz-.34],[.1,.1,.08],P.red);
 b.ell([cx+.43,.72,cz-.38],[.03,.035,.03],P.lampRed,6);
 b.rod([cx+.05,1.02,cz-.05],[cx+.08,1.14,cz+.03],.022,P.steel,5);
 b.ell([cx+.08,1.17,cz+.03],[.055,.06,.07],P.steel,8);
 b.rod([cx-.2,1.07,cz+.14],[cx+.02,1.0,cz+.14],.016,P.steel,4);
 b.part(new T.CylinderGeometry(.05,.06,.18,9),P.darkStone,[cx+.03,.94,cz+.14],[0,0,PI/2]);
 b.box([cx-.42,.25,cz+.1],[.5,.3,.34],P.silk);
 b.rod([cx-.42,.4,cz+.1],[cx-.42,.72,cz+.1],.028,P.steel,5);
 b.part(new T.CylinderGeometry(.075,.065,.26,10),P.steel,[cx-.42,.88,cz+.1],[0,0,.35]);
 b.ell([cx-.44,1.03,cz+.1],[.085,.08,.085],P.darkStone,9);
 b.box([cx-.25,.32,cz+.3],[.32,.2,.22],P.darkWood);
 b.ell([cx-.25,.4,cz+.3],[.1,.06,.1],P.lampCyan,7);
 const tx=x+.75,tz=z-.5;
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.9;
  b.rod([tx+Math.cos(a)*.42,.04,tz+Math.sin(a)*.42],[tx,.93,tz],.035,P.deepIce,5);
 }
 b.box([tx,.98,tz],[.36,.2,.28],P.steel,[0,-.4,0]);
 b.box([tx,.98,tz],[.3,.14,.32],P.darkStone,[0,-.4,0]);
 b.part(new T.CylinderGeometry(.1,.12,.2,10),P.gold,[tx-.08,1.02,tz+.16],[PI/2,0,0]);
 b.ell([tx-.08,1.02,tz+.27],[.085,.085,.025],P.deepIce,9);
 b.part(new T.CylinderGeometry(.09,.11,.2,10),P.steel,[tx+.14,1.02,tz+.12],[PI/2,0,0]);
 b.ell([tx+.14,1.02,tz+.24],[.085,.085,.025],P.lampCyan,9);
 b.ell([tx,.98,tz-.26],[.04,.04,.04],P.lampRed,6);
 b.rod([tx,1.08,tz],[tx,1.28,tz],.012,P.steel,4);
 b.ell([tx,1.3,tz],[.035,.035,.035],P.lampRed,6);
 const dx0=x+.55,dz0=z+.55;
 b.ell([dx0,.05,dz0],[1.15,.06,.92],P.deepIce,14);
 b.ell([dx0,.44,dz0],[1.05,.5,.86],P.silk,14);
 b.ell([dx0,.5,dz0],[1.0,.45,.82],P.ice,14);
 for(let i=0;i<4;i++){
  const a=i*PI/2+.5;
  b.part(new T.TorusGeometry(.8,.035,5,14,PI/2),P.deepIce,[dx0,0,dz0],[0,a,0]);
 }
 b.box([dx0-.2,.36,dz0+.78],[.55,.65,.06],P.deepIce,[-.18,0,-.1]);
 b.ell([dx0-.2,.72,dz0+.68],[.3,.3,.15],P.silk,10);
 b.box([dx0-.2,.55,dz0+.72],[.28,.3,.08],P.silk,[-.18,0,-.1]);
 b.box([dx0-.2,.36,dz0+.78],[.24,.28,.025],P.deepIce,[-.18,0,-.1]);
 b.rod([dx0+.65,.05,dz0+.35],[dx0+.65,.85,dz0+.35],.03,P.steel,5);
 b.ell([dx0+.65,.9,dz0+.35],[.06,.08,.06],P.lampCyan,7);
 for(const s of [-1,1])b.ell([dx0+s*.5,.06,dz0-.25+s*.2],[.28,.05,.2],P.snow,7);
 for(let i=0;i<3;i++)b.ell([x-.75+i*.3,.06,z+1.1-i%2*.1],[.42,.07,.3],P.snow,8);
 const sx=x+.75,sz=z+.9;
 b.box([sx,.38,sz],[.62,.07,.56],P.wood,[0,.2,.0]);
 b.box([sx+.05,.5,sz+.1],[.6,.06,.54],P.silk,[0,.2,0]);
 b.box([sx+.05,.78,sz-.1],[.6,.48,.055],P.silk,[.25,.2,0]);
 for(const dx of [-.24,.24])for(const dz of [-.2,.2])b.rod([sx+dx,.03,sz+dz],[sx+dx,.35,sz+dz],.03,P.steel,5);
 b.part(new T.CylinderGeometry(.09,.08,.28,9),P.steel,[sx-.45,.2,sz-.25]);
 b.part(new T.CylinderGeometry(.05,.06,.13,8),P.gold,[sx-.45,.38,sz-.25]);
 b.part(new T.CylinderGeometry(.05,.045,.1,8),P.lampCyan,[sx-.28,.25,sz-.32]);
 b.part(new T.CylinderGeometry(.05,.045,.1,8),P.lampPink,[sx-.15,.25,sz-.3]);
 for(let i=0;i<3;i++)b.ell([sx+.3+i*.17,.22,sz-.05+i%2*.1],[.07,.08,.07],i%2?P.silk:P.gold,7);
 for(const s of [-1,1]){
  b.rod([x+s*1.2,0,z-1.3],[x+s*1.15,1.2,z-1.3],.035,P.deepIce,5);
 }
 b.rod([x-1.2,1.15,z-1.3],[x+1.15,1.15,z-1.3],.01,P.straw,4);
 for(let i=0;i<5;i++)b.facet([[x-1.05+i*.44,1.13,z-1.3],[x-.8+i*.44,1.13,z-1.3],[x-.92+i*.44,.95,z-1.28]],i%2?P.lampCyan:P.lampPink);
 for(let i=0;i<4;i++){
  b.rod([x-.95+i*.6,.06,z-1.45],[x-.95+i*.6,.38,z-1.45],.04,P.steel,5);
  b.ell([x-.95+i*.6,.44,z-1.45],[.06,.08,.06],i%2?P.lampRed:P.lampCyan,6);
 }
 for(let i=0;i<3;i++)b.ell([x-1.0+i*.22,.13,z+1.3-i%2*.1],[.12,.1,.09],i%2?P.silk:P.darkWood,7);
 b.box([x+1.15,.16,z+1.3],[.42,.28,.3],P.silk);
 b.box([x+1.15,.31,z+1.3],[.44,.05,.32],P.deepIce);
 b.rod([x+1.15,.34,z+1.3],[x+1.15,.52,z+1.3],.018,P.steel,4);
}));
 add("aurora","icepalace",14,"286 · 极光冰宫：冰制船坞、冰封帆船、桅杆卷帆、索具、冰码头、木雪橇、系缆桩、缆绳、冰灯、工具架、告示牌与雪堆",((b,P)=>{
 const x=6.8,z=4.6;
 b.box([x,.08,z],[2.6,.16,3.0],P.snow);
 const sx=x-.1,sz=z+.1;
 b.box([sx,.45,sz],[.56,.14,2.5],P.wood);
 for(const s of [-1,1])b.box([sx+s*.3,.43,sz],[.08,.12,2.4],P.darkWood);
 b.box([sx-.22,1.32,sz],[.05,.56,1.5],P.lampCyan);
 b.box([sx+.22,.32,sz],[.06,.1,1.5],P.steel);
 for(const s of [-1,1]){
  b.rod([sx+s*.28,1.6,sz],[sx+s*.4,.7,sz],0.045,P.steel,5);
  b.rod([sx+s*.5,.44,sz-1.0],[sx+s*.48,.5,sz+1.0],.045,P.wood,6);
 }
 b.ell([sx,.9,sz],[.42,.42,1.2],P.ice,14);
 b.ell([sx,.98,sz+.8],[.33,.32,.5],P.ice,12);
 b.part(new T.CylinderGeometry(.09,.12,1.4,10),P.deepIce,[sx,2.45,sz]);
 b.rod([sx,1.3,sz],[sx,3.2,sz],.06,P.deepIce,7);
 b.rod([sx-.95,1.2,sz+.1],[sx+.95,1.2,sz+.1],.035,P.darkWood,6);
 b.rod([sx-.95,1.25,sz+.1],[sx,2.5,sz],.015,P.straw,4);
 b.rod([sx+.95,1.25,sz+.1],[sx,2.5,sz],.015,P.straw,4);
 b.rod([sx,3.15,sz],[sx+.7,1.35,sz+.18],.014,P.straw,4);
 b.rod([sx,3.15,sz],[sx-.65,1.35,sz-.18],.014,P.straw,4);
 b.rod([sx,3.0,sz],[sx+.7,3.0,sz-1.3],.035,P.ice,5);
 b.rod([sx,3.0,sz],[sx+.7,3.0,sz-1.3],.04,P.deepIce,5);
 for(let i=0;i<5;i++){
  b.part(new T.CylinderGeometry(.105,.13,.3,8),P.ice,[sx-.05,2.55-i*.12,sz+.1+i*.06],[.1,0,0]);
  b.part(new T.TorusGeometry(.1,.022,5,12),P.straw,[sx-.05,2.55-i*.12,sz-.02+i*.06],[0,0,0]);
 }
 b.facet([[sx,3.18,sz],[sx+.38,3.04,sz+.05],[sx,2.88,sz]],P.lampCyan);
 b.facet([[sx,3.18,sz],[sx-.38,3.04,sz-.05],[sx,2.88,sz]],P.ice);
 for(const s of [-1,1]){
  b.rod([sx+s*.27,.55,sz-1.0],[sx+s*.27,.55,sz+1.35],.04,P.deepIce,6);
  b.box([sx+s*.27,.62,sz+.3],[.1,.08,.6],P.deepIce);
 }
 b.part(new T.CylinderGeometry(.1,.12,.12,10),P.steel,[sx+.5,.55,sz+.9]);
 for(let i=0;i<5;i++)b.part(new T.TorusGeometry(.11,.018,4,10),P.straw,[sx+.5,.66+i*.03,sz+.9],[PI/2,0,0]);
 b.box([sx+.5,.56,sz+.9],[.22,.04,.3],P.paleWood);
 b.ell([sx+.5,.7,sz+.9],[.14,.06,.2],P.ice,8);
 for(let i=0;i<3;i++){
  b.box([sx-.57,.1+i*.05,sz+.4-i*.16],[.38,.04,.27],P.wood);
  b.rod([sx-.57,.1+i*.05,sz+.53-i*.16],[sx-.57,.36+i*.05,sz+.53-i*.16],.025,P.steel,5);
 }
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.07,.085,.3,9),P.ice,[sx-.5,.18+i*.03,sz+1.15-i*.12]);
  b.ell([sx-.5,.34+i*.03,sz+1.15-i*.12],[.085,.1,.085],P.lampIce,8);
 }
 const py=x+.95,pz=z-.25;
 for(const s of [-1,1]){
  b.box([py+s*.65,.3,pz+s*.5],[.22,.5,.22],P.deepIce);
  b.ell([py+s*.65,.58,pz+s*.5],[.14,.07,.14],P.snow,7);
 }
 b.part(new T.TorusGeometry(.34,.06,6,16),P.wood,[py,.84,pz-.62],[0,PI/2,0]);
 b.part(new T.TorusGeometry(.3,.05,5,14),P.ice,[py,.84,pz+.52],[0,PI/2,0]);
 b.rod([py,.84,pz-.62+.3],[py,.84,pz+.52-.3],.04,P.wood,6);
 b.box([py,.66,pz],[.5,.08,.35],P.paleWood);
 b.rod([py,.7,pz],[py,.95,pz],.025,P.steel,5);
 b.rod([py,.93,pz],[py-.25,1.0,pz+.2],.02,P.ice,5);
 b.ell([py-.27,1.0,pz+.22],[.06,.06,.06],P.lampCyan,7);
 for(const s of [-1,1])b.rod([py+s*.32,.42,pz],[py+s*.36,.85,pz],.025,P.deepIce,5);
 b.rod([py-.32,.83,pz],[py+.32,.83,pz],.025,P.deepIce,5);
 b.box([py,.95,pz-.25],[.6,.35,.06],P.silk);
 b.rod([py-.2,.93,pz-.22],[py,.9,pz-.22],.02,P.steel,5);
 b.rod([x-1.2,0,z+.9],[x-1.2,1.65,z+.9],.045,P.deepIce,6);
 b.box([x-1.2,1.5,z+.92],[.72,.44,.045],P.snow);
 b.box([x-1.2,1.51,z+.95],[.46,.28,.025],P.deepIce);
 for(let i=0;i<4;i++)b.box([x-1.2-.17+i*.11,1.52,z+.97],[.025,.1,.02],P.lampIce);
 for(let i=0;i<3;i++)b.ell([x-.7+i*.4,.07,z-1.35+i%2*.1],[.48,.08,.34],P.snow,9);
 b.ell([x+.8,.06,z+1.2],[.4,.075,.3],P.snow,8);
 b.box([x+.3,.28,z+1.3],[.75,.42,.36],P.wood);
 b.box([x+.3,.5,z+1.3],[.8,.06,.4],P.ice);
 b.ell([x+.3,.53,z+1.3],[.35,.045,.16],P.snow,8);
 b.rod([x+.3,.32,z+1.5],[x+.3,.75,z+1.55],.025,P.steel,5);
 b.box([x+.3,.78,z+1.56],[.5,.05,.06],P.steel);
 b.box([x+.05,.68,z+1.56],[.08,.26,.05],P.steel);b.box([x+.55,.68,z+1.56],[.08,.26,.05],P.steel);
 b.rod([x+.3,.07,z+1.3],[x+.3,.3,z+1.3],.03,P.wood,5);
}));
 add("orbit","stargate",14,"287 · 星环天城星门：星际穿梭巴士站、玻璃顶棚、金色拱肋、线路全息屏、候车长椅、闸机、灯柱、花箱与行李箱",((b,P)=>{
 const x=4.8,z=8.4;
 b.box([x,.16,z],[3.2,.2,1.9],P.concrete);
 b.box([x,.27,z],[3.24,.04,1.94],P.darkStone);
 b.box([x,.295,z+.92],[3.1,.025,.09],P.gold);
 for(let i=0;i<8;i++)b.box([x-1.4+i*.4,.3,z+.92],[.16,.02,.06],P.lampCyan);
 for(const dx of [-1.3,1.3])for(const dz of [-.72,.72]){
  b.rod([x+dx,.28,z+dz],[x+dx,2.26,z+dz],.05,P.steel,6);
  b.box([x+dx,.3,z+dz],[.22,.06,.22],P.gold);
 }
 for(const dx of [-1.3,0,1.3]){
  b.pipe([[x+dx,.3,z-.82],[x+dx,2.05,z-.82],[x+dx,2.36,z-.52],[x+dx,2.46,z],[x+dx,2.36,z+.52],[x+dx,2.05,z+.82],[x+dx,.3,z+.82]],.035,P.steel,6,8);
 }
 b.box([x,2.42,z],[3.2,.05,1.86],P.glass);
 b.box([x,2.46,z- .0],[3.24,.035,.12],P.gold);
 for(const dz of [-.85,.85])b.box([x,2.46,z+dz],[3.24,.045,.08],P.gold);
 for(let i=0;i<3;i++)b.box([x-.95+i*.95,2.47,z],[.045,.045,1.8],P.gold);
 for(let i=0;i<3;i++){
  b.box([x-.95+i*.95,1.3,z-.78],[.86,1.7,.035],P.glass);
  b.box([x-.95+i*.95,2.12,z-.78],[.9,.06,.06],P.gold);
  b.box([x-.95+i*.95,.48,z-.78],[.9,.06,.06],P.gold);
 }
 b.box([x-.95,1.35,z-.78],[.58,.3,.03],P.lampCyan);
 b.box([x-.95,1.28,z-.76],[.62,.04,.02],P.deepIce);
 for(let i=0;i<4;i++)b.box([x-1.14+i*.11,1.36,z-.75],[.045,.12,.015],P.silk);
 for(let i=0;i<5;i++)b.box([x-.4+i*.2,1.52+i*.1,z+.2],[.06,.14,.5],P.lampCyan);
 b.box([x,1.6,z+.35],[.55,.06,1.4],P.steel);
 for(let i=0;i<4;i++)b.box([x-.3+i*.2,1.65,z+.35],[.17,.07,1.3],P.lampCyan);
 b.box([x-.2,1.47,z+.35],[1.5,.07,.46],P.steel);
 for(const dz of [-.16,.16])b.box([x-.2,1.55,z+.35+dz],[1.4,.06,.14],P.silk);
 for(const dx of [-.78,.38]){
  b.rod([x-.2+dx,.3,z+.35],[x-.2+dx,1.43,z+.35],.035,P.steel,5);
  b.box([x-.2+dx,.33,z+.35],[.26,.07,.5],P.gold);
 }
 b.box([x+.55,1.06,z+.05],[.34,.12,.52],P.darkStone);
 b.box([x+.55,1.13,z+.05],[.26,.02,.42],P.lampCyan);
 b.box([x+.55,.74,z+.05],[.3,1.0,.28],P.steel);
 b.ell([x+.55,.78,z+.05],[.17,.12,.14],P.gold,10);
 b.rod([x+.55,.7,z+.05],[x+.55,.3,z+.05],.08,P.steel,7);
 b.part(new T.TorusGeometry(.25,.02,5,16),P.lampCyan,[x+.55,1.86,z+.05],[PI/2,0,0]);
 b.rod([x+.55,1.31,z+.05],[x+.55,1.82,z+.05],.02,P.gold,5);
 b.box([x+.55,1.92,z+.05],[.7,.2,.05],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x+.34+i*.2,1.92,z+.08],[.13,.09,.015],P.darkStone);
 const bx=x-.2,bz=z+.62;
 for(const dx of [-.62,.62])for(const dz of [-.2,.2])b.rod([bx+dx,.3,bz+dz],[bx+dx,.7,bz+dz],.04,P.gold,5);
 b.box([bx,.72,bz],[1.5,.07,.5],P.steel);
 for(let i=0;i<3;i++)b.box([bx-.5+i*.5,.77,bz],[.44,.06,.46],P.silk);
 b.box([bx,1.0,bz-.22],[1.5,.5,.06],P.darkStone,[.15,0,0]);
 for(let i=0;i<3;i++)b.box([bx-.5+i*.5,1.02,bz-.22],[.44,.42,.05],P.lampCyan,[.15,0,0]);
 for(const s of [-1,1]){
  b.box([bx+s*.7,1.26,bz-.37],[.34,.22,.1],P.steel);
  b.box([bx+s*.7,1.27,bz-.31],[.24,.13,.03],P.darkStone);
  b.box([bx+s*.7,1.27,bz-.29],[.18,.08,.02],P.lampCyan);
 }
 for(const [lx,lz] of [[x-1.45,z+1.05],[x+1.45,z+1.05],[x-1.45,z-1.05],[x+1.45,z-1.05]]){
  b.part(new T.CylinderGeometry(.09,.11,.52,10),P.steel,[lx,.5,lz]);
  b.part(new T.CylinderGeometry(.1,.09,.06,10),P.lampCyan,[lx,.78,lz]);
  b.box([lx,.3,lz],[.26,.06,.26],P.gold);
 }
 for(const dx of [-1.1,1.1]){
  b.box([x+dx,.45,z-.98],[.5,.3,.24],P.darkStone);
  for(let i=0;i<3;i++){
   b.rod([x+dx-.13+i*.13,.58,z-.98],[x+dx-.13+i*.13,.95,z-.98],.018,P.green,4);
   b.ell([x+dx-.13+i*.13,1.0,z-.98],[.07,.07,.07],i%2?P.lampCyan:P.lampPink,6);
  }
 }
 b.rod([x+1.25,0,z+1.12],[x+1.25,1.7,z+1.12],.04,P.steel,5);
 b.box([x+1.25,1.62,z+1.12],[.72,.42,.06],P.darkStone);
 for(let i=0;i<3;i++)b.box([x+1.25,1.72-i*.12,z+1.15],[.5,.05,.02],P.lampCyan);
 b.box([x+1.25,1.66,z+1.16],[.2,.26,.02],P.gold);
 b.box([x-.85,.6,z+1.1],[.55,.55,.4],P.paleWood);
 b.box([x-.85,.9,z+1.1],[.58,.05,.43],P.gold);
 for(const s of [-1,1])b.rod([x-.85+s*.22,.62,z+1.3],[x-.85+s*.22,.88,z+1.3],.02,P.steel,4);
 b.box([x-.45,.45,z+1.1],[.36,.32,.34],P.paleWood);
 b.box([x-.45,.63,z+1.1],[.38,.04,.36],P.silk);
 b.box([x-.45,.52,z+1.28],[.2,.12,.02],P.lampCyan);
 b.rod([x+1.3,0,z-.95],[x+1.3,1.45,z-.95],.035,P.steel,5);
 b.box([x+1.3,1.35,z-.95],[.6,.4,.05],P.darkStone);
 b.box([x+1.3,1.37,z-.92],[.5,.28,.02],P.lampCyan);
 b.ell([x+1.3,1.36,z-.89],[.12,.12,.02],P.gold,8);
 b.part(new T.CylinderGeometry(.09,.11,.45,10),P.steel,[x-1.3,.42,z+1.05]);
 b.ell([x-1.3,.68,z+1.05],[.1,.07,.1],P.lampCyan,8);
 b.box([x-1.3,.02,z+1.05],[.34,.04,.34],P.gold);
 b.box([x+.3,.42,z-1.15],[.9,.26,.36],P.darkStone);
 b.box([x+.3,.58,z-1.15],[.94,.06,.4],P.lampCyan);
}));
 add("orbit","stargate",14,"288 · 星环天城星门：轨道电梯入口、八角玻璃大厅、双竖向导轨、升降舱、配重块、能量线圈、控制台与全息指示牌",((b,P)=>{
 const x=-16.0,z=.8;
 b.part(new T.CylinderGeometry(1.45,1.6,.5,8),P.concrete,[x,.25,z]);
 b.part(new T.TorusGeometry(1.45,.055,5,20),P.gold,[x,.52,z],[PI/2,0,0]);
 for(let i=0;i<8;i++){
  const a=i*TAU/8+PI/8,px=x+Math.cos(a)*1.05,pz=z+Math.sin(a)*1.05;
  b.rod([px,.5,pz],[px,2.66,pz],.045,P.gold,6);
  b.box([x+Math.cos(a)*1.02,1.57,z+Math.sin(a)*1.02],[.76,2.1,.035],P.glass,[0,-a+PI/2,0]);
  b.box([x+Math.cos(a)*1.02,.62,z+Math.sin(a)*1.02],[.8,.06,.05],P.gold,[0,-a+PI/2,0]);
  b.box([x+Math.cos(a)*1.02,2.5,z+Math.sin(a)*1.02],[.8,.06,.05],P.gold,[0,-a+PI/2,0]);
 }
 b.part(new T.CylinderGeometry(1.08,1.12,.16,8),P.steel,[x,2.76,z]);
 b.part(new T.TorusGeometry(1.08,.04,5,8),P.gold,[x,2.85,z],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.55,.7,.2,10),P.steel,[x,2.96,z]);
 b.ell([x,3.1,z],[.26,.14,.26],P.lampCyan,10);
 b.box([x+1.18,1.55,z],[.3,.62,.94],P.steel);
 b.rod([x+1.36,1.3,z],[x+1.36,1.9,z],.03,P.gold,5);
 b.box([x+1.24,1.58,z],[.04,1.1,.5],P.lampCyan);
 for(const s of [-1,1]){
  b.box([x+s*.3,6.1,z],[.18,8.2,.22],P.steel);
  b.box([x+s*.3,6.1,z+.13],[.05,8.1,.03],P.lampCyan);
  b.box([x+s*.3,6.1,z-.13],[.06,8.1,.03],P.gold);
 }
 for(let i=0;i<7;i++)b.box([x,1.6+i*1.3,z],[.82,.08,.2],P.gold);
 for(let i=0;i<3;i++){
  b.part(new T.TorusGeometry(.55,.045,5,18),P.steel,[x,1.4+i*.55,z],[PI/2,0,0]);
  b.part(new T.TorusGeometry(.57,.025,5,18),P.lampCyan,[x,1.42+i*.55,z],[PI/2,0,0]);
 }
 const cy=4.3;
 b.box([x,cy,z+.22],[1.0,1.2,.46],P.glass);
 b.box([x,cy,z+.22],[1.06,1.26,.12],P.steel);
 for(const s of [-1,1]){
  b.box([x+s*.53,cy,z+.22],[.05,1.2,.48],P.gold);
  b.box([x,cy+s*.63,z+.22],[1.1,.07,.52],P.steel);
  b.box([x,cy,z+.5+s*.2],[.2,.3,.02],P.gold);
 }
 b.box([x,cy+.2,z-.02],[.82,1.0,.06],P.darkStone);
 b.box([x,cy+.22,z+.03],[.66,.74,.03],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x-.2+i*.2,cy+.2,z+.06],[.1,.6,.02],P.deepIce);
 b.box([x,cy+.68,z+.22],[.66,.12,.34],P.gold);
 b.rod([x,cy+.72,z+.22],[x,cy+.98,z+.22],.035,P.steel,5);
 b.ell([x,cy+1.02,z+.22],[.1,.1,.1],P.lampCyan,8);
 b.box([x,cy-.66,z+.22],[.82,.1,.4],P.steel);
 b.box([x-.8,8.6,z],[.6,.9,.3],P.darkStone);
 b.box([x-.8,8.6,z+.17],[.48,.7,.03],P.gold);
 b.rod([x-.8,9.1,z],[x-.8,9.55,z],.03,P.steel,5);
 b.rod([x-.8,9.52,z],[x-.25,9.9,z],.02,P.iron,4);
 b.rod([x-.25,9.9,z],[x+.1,9.9,z],.02,P.iron,4);
 for(let i=0;i<4;i++)b.ell([x-.8,8.82+i*.18,z+.2],[.04,.05,.02],i%2?P.lampRed:P.lampCyan,5);
 b.box([x+.95,.85,z+1.0],[.42,.6,.36],P.darkStone);
 b.box([x+.95,1.02,z+1.2],[.3,.26,.03],P.lampCyan);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)b.box([x+.82+i*.13,.78-j*.14,z+1.2],[.09,.09,.03],i%2?P.gold:P.lampPink);
 b.rod([x+.95,0,z+1.0],[x+.95,.55,z+1.0],.05,P.steel,5);
 b.pipe([[x+.95,.9,z+.88],[x+.55,.75,z+.7],[x+.4,.5,z+.5],[x+.4,.3,z+.1]],.035,P.iron,8,5);
 for(const dx of [-1.4,1.4])for(const dz of [-1.4,1.4]){
  b.part(new T.CylinderGeometry(.085,.1,.4,9),P.steel,[x+dx,.72,z+dz]);
  b.ell([x+dx,.95,z+dz],[.09,.06,.09],P.lampCyan,7);
 }
 for(let i=0;i<3;i++)b.box([x-1.55+i*.45,.03,z+1.2],[.4,.06,.3],P.lightStone);
 b.box([x-1.6,.14,z+1.2],[.62,.08,.5],P.darkStone);
 b.rod([x-1.85,0,z+1.4],[x-1.85,1.9,z+1.4],.035,P.steel,5);
 b.box([x-1.85,1.78,z+1.4],[.68,.42,.05],P.darkStone);
 b.box([x-1.85,1.8,z+1.43],[.56,.3,.025],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x-1.85,1.9-i*.09,z+1.45],[.4,.03,.015],P.gold);
 b.part(new T.CylinderGeometry(.09,.11,.36,9),P.darkStone,[x+1.5,.68,z-1.1]);
 b.box([x+1.5,.9,z-1.1],[.14,.22,.36],P.lampPink);
 b.box([x+1.5,.02,z-1.1],[.3,.04,.3],P.gold);
 b.pipe([[x-1.0,.6,z-1.1],[x-.5,.35,z-1.3],[x+.2,.2,z-1.35],[x+.8,.2,z-1.35]],.03,P.iron,7,5);
}));
 add("orbit","stargate",14,"289 · 星环天城星门：外星生态穹顶、玻璃球罩、金色肋条、入口气闸、发光植物、蘑菇、花坛、灌溉罐、水池、控制台与标牌",((b,P)=>{
 const x=16.0,z=.8;
 b.part(new T.CylinderGeometry(1.3,1.4,.3,18),P.concrete,[x,.15,z]);
 b.part(new T.TorusGeometry(1.3,.06,5,20),P.gold,[x,.31,z],[PI/2,0,0]);
 b.part(new T.SphereGeometry(1.28,20,10,0,TAU,0,PI/2),P.glass,[x,.3,z]);
 for(const a of [0,PI/3,2*PI/3]){
  b.part(new T.TorusGeometry(1.285,.035,5,20,PI),P.gold,[x,.3,z],[0,a,0]);
 }
 b.part(new T.TorusGeometry(.62,.03,5,18),P.gold,[x,1.4,z],[PI/2,0,0]);
 b.ell([x,1.6,z],[.14,.16,.14],P.steel,9);
 b.rod([x,1.72,z],[x,2.02,z],.02,P.steel,5);
 b.ell([x,2.06,z],[.06,.08,.06],P.lampCyan,7);
 b.box([x-1.36,1.42,z],[.14,2.2,.86],P.steel);
 b.box([x-1.42,1.42,z],[.05,2.0,.7],P.lampCyan);
 b.box([x-1.44,1.0,z],[.03,1.1,.62],P.deepIce);
 b.box([x-1.45,1.44,z],[.03,.12,.62],P.gold);
 for(const dz of [-.42,.42])b.box([x-1.32,1.4,z+dz],[.2,2.18,.07],P.gold);
 for(let i=0;i<4;i++)b.box([x-1.16,.6+i*.38,z],[.34,.05,.8],P.lightStone);
 b.ell([x,.07,z],[1.2,.04,1.2],P.water,14);
 const plants=[[x-.35,z-.25,1.5],[x+.25,z+.3,1.9],[x+.45,z-.35,1.35],[x-.1,z+.45,1.6]];
 for(const [px,pz,h] of plants){
  b.pipe([[px,.32,pz],[px-.08,.32+h*.4,pz+.06],[px+.07,.32+h*.75,pz-.05],[px,.32+h,pz]],.055,P.steel,7,5);
  b.ell([px,.38,pz],[.2,.08,.2],P.green,9);
  for(let i=0;i<4;i++){
   const a=i*TAU/4+h,ry=.32+h*(.55+i*.12);
   b.pipe([[px,ry,pz],[px+Math.cos(a)*.22,ry+.06,pz+Math.sin(a)*.22],[px+Math.cos(a)*.36,ry-.08,pz+Math.sin(a)*.36]],.03,P.leaf,6,4);
   b.ell([px+Math.cos(a)*.38,ry-.1,pz+Math.sin(a)*.38],[.11,.06,.11],i%2?P.lampCyan:P.lampViolet,8);
  }
  b.ell([px,.32+h+.06,pz],[.13,.14,.13],P.lampPink,8);
 }
 for(let i=0;i<6;i++){
  const a=i*TAU/6+.3,r=.9;
  b.rod([x+Math.cos(a)*r,.32,z+Math.sin(a)*r],[x+Math.cos(a)*r,.64,z+Math.sin(a)*r],.035,P.silk,5);
  b.ell([x+Math.cos(a)*r,.7,z+Math.sin(a)*r],[.15,.07,.15],i%2?P.lampCyan:P.lampPink,8);
  b.ell([x+Math.cos(a)*r,.72,z+Math.sin(a)*r],[.08,.03,.08],P.ice,7);
 }
 for(let i=0;i<3;i++)b.ell([x-1.65,.45,z-.5+i*.5],[.2,.12,.2],P.steel,9);
 b.part(new T.CylinderGeometry(.3,.32,.7,14),P.steel,[x-1.7,.62,z-.65]);
 for(const y of [.35,.85])b.part(new T.TorusGeometry(.31,.025,5,14),P.gold,[x-1.7,y,z-.65],[PI/2,0,0]);
 b.ell([x-1.7,.98,z-.65],[.2,.04,.2],P.lightStone,9);
 b.pipe([[x-1.7,.98,z-.65],[x-1.7,1.15,z-.3],[x-1.45,1.1,z-.1],[x-1.3,1.9,z-.1]],.045,P.iron,8,5);
 b.part(new T.TorusGeometry(.1,.022,5,12),P.red,[x-1.3,2.0,z-.1],[0,PI/2,0]);
 b.box([x-1.85,.55,z+.45],[.3,.4,.4],P.darkStone);
 b.box([x-1.85,.66,z+.66],[.2,.14,.02],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x-1.94+i*.09,.45,z+.66],[.05,.04,.02],i%2?P.gold:P.lampPink);
 b.rod([x-1.85,0,z+.45],[x-1.85,.35,z+.45],.04,P.steel,5);
 for(let i=0;i<3;i++)b.ell([x-1.1,.52,z+.7+i*.2],[.2,.07,.16],P.darkStone,9);
 for(let i=0;i<3;i++){
  b.rod([x-1.1,.56,z+.7+i*.2],[x-1.0,.95,z+.7+i*.2],.02,P.green,4);
  b.ell([x-1.0,1.0,z+.7+i*.2],[.09,.06,.09],i%2?P.lampPink:P.lampViolet,7);
 }
 for(const dx of [-.85,.85]){
  b.rod([x+dx,0,z+1.55],[x+dx,1.3,z+1.55],.04,P.steel,5);
  b.ell([x+dx,1.36,z+1.55],[.07,.09,.07],P.lampCyan,7);
 }
 b.box([x-.65,.6,z+1.62],[.72,.05,.32],P.steel);
 for(const dx of [-.28,.28])b.rod([x-.65+dx,0,z+1.62],[x-.65+dx,.56,z+1.62],.03,P.steel,5);
 for(let i=0;i<3;i++)b.ell([x-.9+i*.24,.66,z+1.62],[.07,.04,.12],i%2?P.lampCyan:P.green,7);
 b.rod([x+.25,0,z+1.6],[x+.25,1.55,z+1.6],.035,P.steel,5);
 b.box([x+.25,1.42,z+1.62],[.62,.4,.045],P.darkStone);
 b.box([x+.25,1.44,z+1.65],[.5,.27,.02],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x+.25,1.52-i*.08,z+1.66],[.34,.03,.015],P.gold);
 for(let i=0;i<4;i++)b.part(new T.ConeGeometry(.1,.22,9),P.orange,[x+1.45,.14,z-1.0+i*.4]);
}));
 add("orbit","stargate",14,"290 · 星环天城星门：太空补给商店、玻璃门、橱窗货架、金色招牌、自动售货机、服务机器人、购物车、补给箱、花箱与灯带",((b,P)=>{
 const x=0,z=-8.2;
 b.box([x,.1,z],[3.0,.2,2.0],P.concrete);
 b.box([x,1.16,z-.05],[2.8,2.1,1.7],P.steel);
 for(let i=0;i<4;i++)b.box([x-.95+i*.63,1.16,z+.81],[.06,2.0,.05],P.gold);
 b.box([x,2.26,z-.05],[2.96,.12,1.86],P.darkStone);
 b.box([x,2.34,z-.05],[2.6,.06,1.6],P.steel);
 for(let i=0;i<3;i++)b.box([x-.8+i*.8,2.36,z-.05],[.1,.06,1.62],P.gold);
 b.box([x-.35,1.12,z+.82],[.95,1.66,.06],P.glass);
 b.box([x-.35,1.12,z+.86],[.12,1.66,.05],P.gold);
 b.box([x-.35,1.12,z+.88],[.035,.6,.02],P.lamp);
 b.rod([x-.35,.75,z+.94],[x-.35,.75,z+1.0],.02,P.gold,5);
 b.box([x+.52,1.25,z+.82],[1.05,1.1,.06],P.glass);
 b.box([x+.52,1.25,z+.86],[1.14,1.2,.045],P.gold);
 b.box([x+.52,1.25,z+.88],[.98,1.04,.03],P.glass);
 for(let i=0;i<2;i++)b.box([x+.52,1.52-i*.38,z+.91],[.94,.05,.03],P.darkStone);
 for(let i=0;i<3;i++)b.box([x+.2+i*.3,1.1,z+.92],[.22,.3,.03],P.lampCyan);
 for(let i=0;i<3;i++)b.ell([x+.2+i*.3,1.76,z+.92],[.1,.15,.03],i%2?P.gold:P.lampPink,7);
 b.box([x+.6,2.1,z+.95],[2.1,.34,.06],P.red,[0,0,.1]);
 b.box([x+.6,2.2,z+.97],[1.9,.12,.04],P.gold,[0,0,.1]);
 for(let i=0;i<5;i++)b.ell([x-.2+i*.38,2.05,z+1.0],[.05,.08,.05],i%2?P.lamp:P.lampCyan,6);
 b.box([x-.05,2.56,z+.55],[1.7,.42,.07],P.darkStone);
 b.box([x-.05,2.56,z+.6],[1.5,.26,.025],P.lampCyan);
 for(let i=0;i<5;i++)b.box([x-.6+i*.27,2.56,z+.62],[.13,.14,.02],P.deepIce);
 b.ell([x-.05,2.58,z+.64],[.07,.07,.02],P.gold,7);
 for(const s of [-1,1])b.rod([x-.05+s*.65,2.3,z+.55],[x-.05+s*.65,2.56,z+.55],.025,P.steel,5);
 b.box([x+.75,1.05,z+1.1],[.62,.86,.36],P.darkStone);
 b.box([x+.75,1.22,z+1.29],[.48,.32,.03],P.lampCyan);
 b.box([x+.75,.82,z+1.29],[.34,.2,.02],P.deepIce);
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)b.box([x+.62+i*.22,.76-j*.11,z+1.3],[.1,.06,.03],j===2?P.lampPink:P.gold);
 b.box([x+.75,.62,z+1.1],[.56,.14,.34],P.steel);
 b.rod([x+1.15,0,z+.9],[x+1.15,1.45,z+.9],.04,P.steel,5);
 b.box([x+1.15,1.32,z+.92],[.62,.4,.045],P.darkStone);
 b.box([x+1.15,1.34,z+.95],[.5,.27,.02],P.lampCyan);
 b.ell([x+1.15,1.34,z+.98],[.13,.13,.02],P.gold,8);
 const rx=x-1.05,rz=z+1.15;
 b.part(new T.CylinderGeometry(.2,.24,.46,14),P.silk,[rx,.56,rz]);
 b.part(new T.TorusGeometry(.22,.03,5,14),P.gold,[rx,.4,rz],[PI/2,0,0]);
 b.box([rx,.62,rz],[.24,.16,.2],P.steel);
 b.ell([rx,.82,rz],[.18,.16,.17],P.silk,11);
 b.box([rx,.83,rz+.165],[.22,.1,.03],P.darkStone);
 b.ell([rx-.06,.85,rz+.185],[.035,.035,.02],P.lampCyan,7);
 b.ell([rx+.06,.85,rz+.185],[.035,.035,.02],P.lampCyan,7);
 b.rod([rx,.7,rz],[rx,.55,rz],.035,P.steel,5);
 for(const s of [-1,1]){
  b.rod([rx+s*.22,.68,rz],[rx+s*.34,.55,rz+.08],.03,P.steel,5);
  b.part(new T.ConeGeometry(.05,.13,8),P.gold,[rx+s*.36,.52,rz+.09],[0,0,s*.7]);
  b.rod([rx+s*.16,.36,rz+.05],[rx+s*.16,.1,rz+.05],.03,P.steel,5);
  b.part(new T.TorusGeometry(.08,.03,5,12),P.rubber,[rx+s*.16,.08,rz+.05],[PI/2,0,0]);
 }
 b.rod([rx,1.02,rz],[rx,1.25,rz],.02,P.steel,5);
 b.ell([rx,1.3,rz],[.06,.06,.06],P.lampCyan,7);
 b.rod([rx-.1,.9,rz],[rx-.35,1.1,rz+.08],.022,P.steel,5);
 b.box([rx-.38,1.13,rz+.09],[.18,.16,.14],P.paleWood);
 b.pipe([[rx,.52,rz],[rx-.2,.35,rz+.1],[rx-.42,.1,rz+.2]],.018,P.rubber,6,4);
 const cx=x+.35,cz=z+1.55;
 b.box([cx,.34,cz],[.6,.3,.42],P.darkStone);
 b.box([cx,.5,cz],[.64,.06,.46],P.gold);
 for(const s of [-1,1])for(const dz of [-.16,.16])b.part(new T.TorusGeometry(.085,.028,5,12),P.rubber,[cx+s*.25,.1,cz+dz],[0,PI/2,0]);
 b.rod([cx-.32,.42,cz],[cx-.62,.85,cz+.05],.025,P.steel,5);
 b.rod([cx+.32,.42,cz],[cx+.62,.85,cz+.05],.025,P.steel,5);
 for(let i=0;i<3;i++){
  b.box([cx-.16+i*.16,.57+i*.02,cz],[.15,.2,.24],i%2?P.paleWood:P.silk,[0,0,0]);
  b.ell([cx-.16+i*.16,.7+i*.02,cz],[.05,.04,.05],i%2?P.gold:P.lampCyan,6);
 }
 b.box([x-.2,.45,z+1.3],[.44,.36,.36],P.steel);
 b.box([x-.2,.44,z+1.3],[.46,.05,.38],P.lampCyan);
 for(let i=0;i<3;i++)b.ell([x-.2+i*.14,.64,z+1.3],[.08,.08,.07],i%2?P.gold:P.lampCyan,7);
 for(const dx of [-1.25,1.25]){
  b.box([x+dx,.55,z+1.1],[.34,.36,.26],P.darkStone);
  for(let i=0;i<3;i++){
   b.rod([x+dx-.1+i*.1,.7,z+1.1],[x+dx-.1+i*.1,.98,z+1.1],.016,P.green,4);
   b.ell([x+dx-.1+i*.1,1.02,z+1.1],[.07,.06,.07],i%2?P.lampCyan:P.lampPink,6);
  }
 }
 for(let i=0;i<3;i++)b.box([x-1.3+i*.55,.04,z+1.45],[.5,.03,.08],P.lampCyan);
 b.rod([x-1.55,0,z+1.5],[x-1.55,1.64,z+1.5],.04,P.steel,5);
 b.box([x-1.55,1.52,z+1.52],[.66,.42,.045],P.darkStone);
 b.box([x-1.55,1.54,z+1.55],[.54,.3,.025],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x-1.55,1.62-i*.09,z+1.56],[.38,.03,.015],P.gold);
 b.part(new T.CylinderGeometry(.14,.16,.28,10),P.steel,[x+1.5,.24,z+1.2]);
 b.rod([x+1.5,.38,z+1.2],[x+1.5,.62,z+1.2],.04,P.green,5);
 b.ell([x+1.5,.7,z+1.2],[.12,.12,.12],P.lampPink,8);
}));
 add("orbit","stargate",14,"291 · 星环天城星门：维修机器人库、停机坪、双悬停无人机、龙门吊臂、工具柜、备件箱、电池架、吊链、锥桶、全息牌与灯带",((b,P)=>{
 const x=-16.0,z=-5.2;
 b.box([x,.1,z],[3.2,.2,2.2],P.steel);
 b.box([x,.2,z],[2.6,.04,1.7],P.darkStone);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++)b.box([x-1.1+i*.55,.225,z-.3+j*.55],[.34,.02,.09],P.lampCyan);
 const halo=(cx,cy,cz,sc)=>{
  b.ell([cx,cy,cz],[.32*sc,.2*sc,.38*sc],P.steel,12);
  b.ell([cx,cy+.02,cz+.22*sc],[.16*sc,.09*sc,.12*sc],P.darkStone,10);
  b.ell([cx,cy+.04,cz+.31*sc],[.055*sc,.04*sc,.025*sc],P.lampCyan,8);
  for(const s of [-1,1]){
   b.rod([cx+s*.27*sc,cy,cz-.15*sc],[cx+s*.43*sc,cy+.08*sc,cz-.28*sc],.035*sc,P.gold,5);
   b.rod([cx+s*.27*sc,cy,cz+.15*sc],[cx+s*.43*sc,cy+.08*sc,cz+.28*sc],.035*sc,P.gold,5);
   b.part(new T.TorusGeometry(.18*sc,.035*sc,5,14),P.steel,[cx+s*.46*sc,cy+.08*sc,cz-.3*sc],[PI/2,0,0]);
   b.part(new T.TorusGeometry(.18*sc,.035*sc,5,14),P.steel,[cx+s*.46*sc,cy+.08*sc,cz+.3*sc],[PI/2,0,0]);
   b.ell([cx+s*.46*sc,cy+.1*sc,cz-.3*sc],[.14*sc,.015*sc,.14*sc],P.glass,9);
   b.ell([cx+s*.46*sc,cy+.1*sc,cz+.3*sc],[.14*sc,.015*sc,.14*sc],P.glass,9);
   b.rod([cx+s*.21*sc,cy-.15*sc,cz+.15*sc],[cx+s*.3*sc,cy-.15*sc,cz+.35*sc],.03*sc,P.steel,5);
   b.ell([cx+s*.3*sc,cy-.22*sc,cz+.35*sc],[.05*sc,.08*sc,.05*sc],P.lampCyan,8);
  }
  b.rod([cx,cy+.18*sc,cz-.12*sc],[cx,cy+.4*sc,cz-.18*sc],.018*sc,P.steel,5);
  b.ell([cx,cy+.43*sc,cz-.19*sc],[.04*sc,.04*sc,.04*sc],P.lampPink,7);
  b.ell([cx+.1*sc,cy+.2*sc,cz-.05*sc],[.18*sc,.04*sc,.24*sc],P.gold,9);
  b.box([cx,cy-.22*sc,cz],[.46*sc,.12*sc,.56*sc],P.steel);
  b.rod([cx-.2*sc,cy-.2*sc,cz-.2*sc],[cx-.2*sc,cy-.36*sc,cz-.2*sc],.025*sc,P.steel,5);
  b.rod([cx+.2*sc,cy-.2*sc,cz-.2*sc],[cx+.2*sc,cy-.36*sc,cz-.2*sc],.025*sc,P.steel,5);
  b.rod([cx-.26*sc,cy-.36*sc,cz-.2*sc],[cx+.26*sc,cy-.36*sc,cz-.2*sc],.025*sc,P.steel,5);
 };
 halo(x-.45,.82,z+.15,1);halo(x+.35,2.05,z-.25,.9);
 b.rod([x+.35,2.05,z-.25],[x+.35,2.55,z-.25],.022,P.iron,4);
 b.ell([x+.35,2.6,z-.25],[.14,.06,.14],P.lampCyan,8);
 for(const sx of [-1.3,1.3])for(const sz of [-.8,.8]){
  b.rod([x+sx,0,z+sz],[x+sx,2.72,z+sz],.055,P.steel,6);
  b.box([x+sx,.25,z+sz],[.24,.08,.24],P.gold);
 }
 for(const sz of [-.8,.8])b.box([x,2.76,z+sz],[2.9,.1,.14],P.steel);
 for(const sx of [-1.3,1.3])b.box([x+sx,2.76,z],[.14,.1,1.74],P.steel);
 b.box([x,2.86,z],[.16,.12,1.84],P.gold,[0,.4,0]);
 b.rod([x+.3,2.8,z-.1],[x+.3,2.55,z-.1],.022,P.steel,5);
 b.part(new T.TorusGeometry(.1,.03,5,12),P.steel,[x+.3,2.45,z-.1],[0,PI/2,0]);
 b.rod([x+.3,2.46,z-.1],[x+.3,2.3,z-.1],.015,P.iron,4);
 b.rod([x+.3,2.3,z-.1],[x-.02,2.3,z+.18],.025,P.gold,5);
 b.rod([x-.02,2.3,z+.18],[x-.32,2.3,z+.42],.025,P.gold,5);
 for(const dz of [-.12,.12])b.rod([x-.3,2.3,z+.45+dz],[x-.32,2.0,z+.45+dz],.025,P.iron,4);
 b.box([x-.32,1.9,z+.45],[.52,.24,.46],P.paleWood);
 for(let i=0;i<3;i++)b.box([x-.32,1.9,z+.2+i*.25],[.5,.05,.04],P.gold);
 b.box([x-.55,.75,z-.45],[1.0,.9,.5],P.darkStone);
 for(let i=0;i<3;i++){
  b.box([x-.55,.55+i*.24,z-.18],[.76,.2,.035],P.paleWood);
  b.rod([x-.55,.55+i*.24,z-.15],[x-.55,.55+i*.24,z-.08],.025,P.steel,4);
 }
 b.box([x-.55,1.25,z-.45],[.9,.08,.4],P.steel);
 for(let i=0;i<3;i++)b.box([x-.8+i*.24,1.33,z-.45],[.16,.11,.24],i%2?P.gold:P.steel);
 for(let i=0;i<3;i++){
  b.box([x+.7,.35+i*.3,z+.85],[.6,.26,.4],P.paleWood,[0,i*.08,0]);
  b.box([x+.7,.35+i*.3,z+.85],[.62,.05,.43],P.gold,[0,i*.08,0]);
  b.box([x+.46,.37+i*.3,z+.85],[.14,.16,.02],P.steel,[0,i*.08,0]);
 }
 b.box([x+.55,.55,z-.88],[.86,.64,.4],P.steel);
 b.box([x+.55,.62,z-.66],[.7,.12,.02],P.lampCyan);
 for(let i=0;i<3;i++){
  b.box([x+.25+i*.3,.5,z-.66],[.22,.26,.02],P.darkStone);
  b.ell([x+.25+i*.3,.6,z-.64],[.04,.04,.02],P.lampRed,6);
 }
 b.pipe([[x+.55,.35,z-.85],[x+.6,.22,z-.6],[x+.35,.15,z-.4]],.03,P.rubber,7,5);
 b.pipe([[x+.82,.35,z-.85],[x+1.0,.22,z-.5],[x+1.2,.15,z-.35]],.03,P.rubber,7,5);
 b.rod([x+1.35,0,z-.45],[x+1.35,1.65,z-.45],.04,P.steel,5);
 b.box([x+1.35,1.54,z-.45],[.72,.44,.045],P.darkStone);
 b.box([x+1.35,1.56,z-.42],[.58,.3,.025],P.lampCyan);
 b.ell([x+1.35,1.56,z-.39],[.15,.15,.02],P.gold,9);
 for(let i=0;i<3;i++)b.part(new T.ConeGeometry(.14,.36,10),P.orange,[x+.55+i*.3,.2,z+1.15-i*.15]);
 for(let i=0;i<3;i++)b.box([x+.55+i*.3,.07,z+1.15-i*.15],[.34,.05,.34],P.gold);
 b.box([x+.1,.75,z+1.0],[.5,.3,.36],P.orange);
 b.box([x+.1,.92,z+1.0],[.54,.06,.4],P.silk);
 b.ell([x+.1,1.02,z+1.0],[.18,.06,.14],P.darkStone,9);
}));
 add("orbit","stargate",14,"292 · 星环天城星门：星际邮局、玻璃圆亭、信封招牌、包裹柜、自助终端、传送带、包裹、信使无人机、长椅、灯柱与全息牌",((b,P)=>{
 const x=16.0,z=-5.2;
 b.part(new T.CylinderGeometry(1.0,1.08,.24,16),P.concrete,[x,.12,z]);
 for(let i=0;i<6;i++){
  const a=i*TAU/6+PI/6,px=x+Math.cos(a)*.85,pz=z+Math.sin(a)*.85;
  b.rod([px,.24,pz],[px,2.08,pz],.045,P.gold,6);
  b.box([x+Math.cos(a)*.84,1.16,z+Math.sin(a)*.84],[.82,1.66,.035],P.glass,[0,-a+PI/2,0]);
 }
 b.part(new T.CylinderGeometry(.9,.98,.12,6),P.steel,[x,2.14,z]);
 b.part(new T.TorusGeometry(.92,.04,5,18),P.gold,[x,2.22,z],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.5,.62,.18,12),P.steel,[x,2.3,z]);
 b.ell([x,2.43,z],[.2,.12,.2],P.lampCyan,9);
 b.rod([x,2.5,z],[x,2.9,z],.02,P.gold,5);
 b.ell([x,2.94,z],[.06,.08,.06],P.lampPink,7);
 b.box([x,1.64,z+.92],[1.02,.64,.07],P.darkStone);
 b.box([x,1.64,z+.96],[.9,.52,.03],P.lampCyan);
 b.box([x,1.64,z+.98],[.42,.3,.02],P.darkStone);
 b.facet([[x-.2,1.78,z+.99],[x+.2,1.78,z+.99],[x,1.64,z+.99]],P.gold);
 b.rod([x-.28,1.64,z+.99],[x-.28,1.84,z+.99],.012,P.gold,4);b.rod([x+.28,1.64,z+.99],[x+.28,1.84,z+.99],.012,P.gold,4);
 b.rod([x,1.64,z+.99],[x,1.84,z+.99],.012,P.gold,4);
 b.box([x,1.0,z+.98],[.56,1.7,.08],P.steel);
 b.rod([x+.18,1.15,z+1.02],[x+.18,1.15,z+1.09],.02,P.gold,5);
 b.box([x,1.32,z+1.04],[.5,.9,.05],P.darkStone);
 b.box([x,1.4,z+1.07],[.4,.56,.025],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x,1.56-i*.15,z+1.09],[.26,.035,.015],P.gold);
 b.box([x-.95,.44,z+.9],[.72,.42,.42],P.steel);
 b.box([x-.95,.44,z+1.12],[.6,.3,.025],P.gold);
 for(let i=0;i<3;i++)b.box([x-.95,.22+i*.14,z+1.12],[.34,.05,.02],P.lampCyan);
 b.box([x-.95,.7,z+.9],[.76,.08,.46],P.lampCyan);
 b.rod([x-.95,.72,z+.9],[x-.72,1.1,z+.92],.025,P.steel,5);
 b.box([x-.72,1.15,z+.92],[.58,.36,.42],P.darkStone);
 b.box([x-.72,1.26,z+1.14],[.46,.2,.03],P.lampCyan);
 for(let i=0;i<3;i++)b.ell([x-.72,1.55-i*.09,z+1.16],[.04,.04,.02],i%2?P.gold:P.lampPink,5);
 const cx=x+.55,cz=z+.8;
 b.box([cx,.62,cz],[2.0,.12,.46],P.darkStone);
 for(let i=0;i<6;i++)b.part(new T.CylinderGeometry(.06,.06,.42,9),P.steel,[cx-.85+i*.34,.69,cz-.05],[PI/2,0,0]);
 for(let i=0;i<4;i++)b.box([cx-.7+i*.48,.73,cz],[.06,.05,.4],P.gold);
 for(let i=0;i<4;i++)b.box([cx-.82+i*.54,.78,cz],[.44,.06,.3],P.steel);
 for(let i=0;i<4;i++)b.part(new T.TorusGeometry(.08,.025,5,12),P.steel,[cx-.92+i*.58,.56,cz-.2],[0,PI/2,0]);
 b.box([cx-.55,.35,cz],[.36,.4,.32],P.steel);
 b.box([cx+.65,.35,cz],[.36,.4,.32],P.steel);
 for(let i=0;i<2;i++)for(const s of [-1,1])b.rod([cx+s*.82,.1,cz+s*.16],[cx+s*.95,.1,cz+s*.3],.035,P.gold,5);
 for(let i=0;i<3;i++){
  const px=cx-.7+i*.6;
  b.box([px,.93,cz],[.38,.28,.34],P.paleWood,[0,i%2?.12:-.1,0]);
  b.box([px,.93,cz],[.41,.05,.37],P.silk,[0,i%2?.12:-.1,0]);
  b.rod([px,.95,cz],[px,.95,cz+.2],.012,P.gold,4);
  b.box([px,.95,cz+.22],[.2,.14,.02],P.silk);
  b.ell([px,.95,cz+.24],[.04,.035,.012],P.gold,6);
 }
 const mx=x-.3,mz=z+.45;
 b.ell([mx,1.75,mz],[.24,.16,.28],P.steel,11);
 b.ell([mx,1.78,mz+.2],[.12,.07,.1],P.darkStone,9);
 b.ell([mx,1.8,mz+.3],[.04,.035,.02],P.lampCyan,7);
 for(const s of [-1,1]){
  b.rod([mx+s*.2,1.75,mz],[mx+s*.36,1.82,mz+s*.12],.03,P.gold,5);
  b.part(new T.TorusGeometry(.13,.03,5,14),P.steel,[mx+s*.38,1.85,mz+s*.14],[PI/2,0,0]);
 }
 b.rod([mx,1.92,mz],[mx,2.12,mz],.018,P.steel,4);
 b.ell([mx,2.16,mz],[.04,.04,.04],P.lampPink,6);
 b.box([mx-.26,1.58,mz-.08],[.34,.24,.28],P.paleWood);
 b.rod([mx-.3,1.16,mz-.04],[mx-.3,1.44,mz-.04],.012,P.iron,4);
 b.rod([mx+.3,1.16,mz-.04],[mx+.3,1.44,mz-.04],.012,P.iron,4);
 b.rod([mx,1.52,mz-.04],[mx,1.6,mz-.04],.025,P.steel,4);
 b.box([mx,.1,mz],[.46,.08,.44],P.gold);
 for(let i=0;i<3;i++)b.ell([mx,.08,mz],[.16,.03,.16],P.lampCyan,8);
 b.box([x+.3,.9,z-.82],[.66,.58,.36],P.paleWood);
 b.box([x+.3,.9,z-.6],[.7,.5,.03],P.gold);
 for(const s of [-1,1])b.box([x+.3+s*.18,.9,z-.6],[.05,.54,.03],P.steel);
 b.box([x+.3,1.22,z-.82],[.5,.08,.3],P.silk);
 b.box([x+.3,.07,z-.82],[.5,.04,.38],P.darkStone);
 for(let i=0;i<4;i++)b.part(new T.ConeGeometry(.1,.28,10),P.orange,[x+1.35,.14,z-.65+i*.3]);
 b.rod([x+1.3,0,z+1.25],[x+1.3,1.55,z+1.25],.04,P.steel,5);
 b.box([x+1.3,1.44,z+1.27],[.68,.42,.045],P.darkStone);
 b.box([x+1.3,1.46,z+1.3],[.54,.28,.025],P.lampCyan);
 for(let i=0;i<3;i++)b.box([x+1.3,1.54-i*.09,z+1.31],[.38,.03,.015],P.gold);
}));
 add("orbit","stargate",14,"293 · 星环天城星门：星港观景花园、环形花坛、全息大树、光叶、环轨、喷泉、长椅、金栏、花丘、灯柱与立环雕塑",((b,P)=>{
 const x=-4.8,z=8.4;
 b.part(new T.CylinderGeometry(1.45,1.55,.28,18),P.concrete,[x,.14,z]);
 b.part(new T.CylinderGeometry(1.34,1.38,.1,18),P.green,[x,.33,z]);
 b.part(new T.TorusGeometry(1.42,.06,5,22),P.gold,[x,.31,z],[PI/2,0,0]);
 b.pipe([[x,.38,z],[x+.08,1.0,z-.06],[x-.06,1.52,z+.06],[x,2.05,z]],.1,P.gold,9,6);
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.5;
  b.pipe([[x,1.45+i*.15,z],[x+Math.cos(a)*.35,1.72+i*.15,z+Math.sin(a)*.35],[x+Math.cos(a)*.7,1.9+i*.12,z+Math.sin(a)*.7]],.045,P.gold,7,5);
  for(let j=0;j<4;j++){
   const r=.35+j*.13;
   b.ell([x+Math.cos(a)*r,1.78+i*.15+Math.sin(j*1.6)*.08,z+Math.sin(a)*r],[.17,.1,.17],[P.lampCyan,P.lampPink,P.lampViolet,P.lampIce][j],9);
  }
 }
 for(let i=0;i<5;i++){
  const a=i*TAU/5+.2,r=.45+(i%2)*.15;
  b.ell([x+Math.cos(a)*r,2.32+((i*3)%4)*.11,z+Math.sin(a)*r],[.1,.08,.1],i%2?P.lampCyan:P.lampPink,8);
  b.part(new T.ConeGeometry(.05,.22,8),P.gold,[x+Math.cos(a)*r,2.22+((i*3)%4)*.11,z+Math.sin(a)*r],[0,0,PI]);
 }
 b.part(new T.TorusGeometry(.85,.04,5,22),P.gold,[x,2.24,z],[PI/2,.2,.15]);
 b.part(new T.TorusGeometry(.62,.025,5,20),P.lampCyan,[x,1.86,z],[PI/2,.5,0]);
 b.ell([x,2.86,z],[.12,.15,.12],P.lampPink,9);
 const fx=x,zf=z+.68;
 b.part(new T.TorusGeometry(.52,.08,6,20),P.concrete,[fx,.36,zf],[PI/2,0,0]);
 b.ell([fx,.37,zf],[.45,.03,.45],P.water,14);
 b.ell([fx,.39,zf],[.3,.025,.3],P.lampCyan,11);
 b.rod([fx,.38,zf],[fx,.82,zf],.035,P.steel,5);
 b.ell([fx,.86,zf],[.1,.12,.1],P.lampCyan,9);
 for(let i=0;i<4;i++){
  const a=i*PI/2+.5;
  b.pipe([[fx,.4,zf],[fx+Math.cos(a)*.2,.55,zf+Math.sin(a)*.2],[fx+Math.cos(a)*.36,.45,zf+Math.sin(a)*.36]],.02,P.water,6,4);
  b.ell([fx+Math.cos(a)*.36,.44,zf+Math.sin(a)*.36],[.04,.04,.04],P.lampIce,6);
 }
 for(let i=0;i<8;i++){
  const a=i*TAU/8+.4,r=1.15;
  b.ell([x+Math.cos(a)*r,.42,z+Math.sin(a)*r],[.12,.08,.12],i%3===0?P.lampPink:i%3===1?P.lampCyan:P.blossom,8);
  b.rod([x+Math.cos(a)*r,.36,z+Math.sin(a)*r],[x+Math.cos(a)*r,.58,z+Math.sin(a)*r],.012,P.green,4);
  b.ell([x+Math.cos(a)*r,.62,z+Math.sin(a)*r],[.03,.03,.03],i%2?P.gold:P.lampIce,5);
 }
 for(const [bx,bz,ry] of [[x-.95,z-.2,.5],[x+.95,z-.95,-.3]]){
  b.box([bx,.56,bz],[.9,.07,.4],P.steel,[0,ry,0]);
  b.box([bx,.61,bz],[.8,.06,.34],P.silk,[0,ry,0]);
  b.box([bx-Math.sin(ry)*.2,.86,bz-Math.cos(ry)*.2],[.9,.38,.06],P.steel,[.15,ry,0]);
  b.box([bx-Math.sin(ry)*.2,.87,bz-Math.cos(ry)*.2],[.8,.3,.05],P.lampCyan,[.15,ry,0]);
  for(const s of [-1,1]){
   const lx=bx+Math.cos(ry)*s*.36, lz=bz-Math.sin(ry)*s*.36;
   b.rod([lx,.3,lz],[lx,.54,lz],.035,P.gold,5);
   b.box([lx,.3,lz],[.18,.05,.4],P.gold,[0,ry,0]);
  }
 }
 for(const [lx,lz] of [[x-1.5,z+.5],[x+1.45,z+.25],[x-.9,z+1.2],[x+.7,z+1.15]]){
  b.part(new T.CylinderGeometry(.075,.095,.72,10),P.steel,[lx,.64,lz]);
  b.ell([lx,.98,lz],[.1,.07,.1],P.lampCyan,8);
  b.part(new T.TorusGeometry(.085,.018,5,12),P.gold,[lx,.88,lz],[PI/2,0,0]);
  b.box([lx,.29,lz],[.22,.05,.22],P.gold);
 }
 const sx=x+.1,sz=z-1.05;
 for(const s of [-1,1]){
  b.box([sx+s*.5,.28,sz],[.36,.5,.4],P.steel);
  b.ell([sx+s*.5,.55,sz],[.13,.06,.13],P.gold,7);
  b.rod([sx+s*.5,.3,sz],[sx+s*.5,1.15,sz],.028,P.gold,5);
 }
 b.part(new T.TorusGeometry(.5,.07,7,22),P.gold,[sx,1.62,sz]);
 b.part(new T.TorusGeometry(.47,.03,5,22),P.lampCyan,[sx,1.62,sz]);
 b.ell([sx,1.62,sz],[.16,.16,.16],P.lampPink,11);
 b.part(new T.TorusGeometry(.75,.025,5,20),P.lampPink,[sx,1.62,sz],[PI/3,0,.4]);
 for(let i=0;i<4;i++){
  const a=i*PI/2+.2;
  b.rod([sx,1.62,sz],[sx+Math.cos(a)*.46,1.62+Math.sin(a)*.46,sz],.01,P.gold,4);
 }
 b.box([sx,.56,sz],[.7,.42,.1],P.darkStone);
 for(let i=0;i<4;i++)b.box([sx-.25+i*.17,.58,sz+.06],[.1,.12,.02],P.lampCyan);
 b.box([sx,.14,sz],[.6,.06,.4],P.gold);
 for(const s of [-1,1]){
  b.rod([sx+s*.9,0,sz+.4],[sx+s*.9,1.2,sz+.4],.035,P.gold,5);
  b.rod([sx+s*.9,1.15,sz+.15],[sx+s*.9,1.15,sz+.65],.025,P.gold,4);
 }
 b.rod([sx+1.35,0,sz-.95],[sx+1.35,1.55,sz-.95],.04,P.steel,5);
 b.box([sx+1.35,1.44,sz-.94],[.7,.42,.045],P.darkStone);
 b.box([sx+1.35,1.46,sz-.91],[.56,.28,.025],P.lampCyan);
 for(let i=0;i<3;i++)b.box([sx+1.35,1.54-i*.09,sz-.9],[.4,.03,.015],P.gold);
 b.ell([sx-1.35,.08,sz-.6],[.44,.07,.3],P.lightStone,9);
 for(let i=0;i<5;i++)b.ell([fx-.35+i*.14,.12,zf-.62-i%2*.08],[.12,.05,.09],i%2?P.gold:P.lampCyan,6);
}));
 add("pyramid","gate",14,"294 · 黄沙神庙门：三棚香料集市、彩布顶篷、香料堆、布匹、椰枣、天秤、铜壶、地毯、陶罐、货箱、灯串与木牌",((b,P)=>{
 const x=-10.5,z=7.8;
 b.box([x,.025,z],[4.2,.05,2.1],P.sand);
 b.box([x,.06,z+.95],[4.2,.02,.08],P.darkWood);b.box([x,.06,z-.95],[4.2,.02,.08],P.darkWood);
 const cols=[P.red,P.gold,P.deepIce];
 for(let i=0;i<3;i++){
  const cx=x+(i-1)*1.35;
  for(const dx of [-.58,.58])for(const dz of [-.55,.55]){
   b.rod([cx+dx,0,z+dz],[cx+dx,1.95,z+dz],.042,P.wood,6);
   b.box([cx+dx,.05,z+dz],[.16,.1,.16],P.stone);
  }
  b.box([cx,.84,z],[1.26,.08,1.1],P.wood);
  b.box([cx,.46,z+.57],[1.22,.64,.04],cols[i]);
  for(let j=0;j<2;j++)b.box([cx,.3+j*.3,z+.595],[1.22,.045,.02],P.gold);
  b.box([cx,2.04,z],[1.56,.05,1.54],cols[i],[0,0,i%2?.1:-.1]);
  b.box([cx,2.1,z],[1.44,.05,1.42],P.silk,[0,0,i%2?.1:-.1]);
  for(let j=0;j<4;j++)b.box([cx-.46+j*.31,2.13,z],[.1,.055,1.42],cols[(i+j)%3],[0,0,i%2?.1:-.1]);
  for(const dz of [-.55,.55])for(const dx of [-.56,.56])b.rod([cx+dx,1.98,z+dz],[cx+dx*1.22,.06,z+dz*1.22],.016,P.straw,4);
  for(let j=0;j<3;j++){
   const px=cx-.4+j*.4;
   b.part(new T.CylinderGeometry(.14,.17,.16,10),P.silk,[px,.96,z+.08]);
   b.part(new T.ConeGeometry(.13,.2,9),j===1?P.orange:P.straw,[px,1.14,z+.08]);
   b.box([px,1.0,z+.26],[.22,.13,.025],P.silk);
   b.box([px,1.02,z+.275],[.16,.04,.012],P.darkWood);
  }
  b.box([cx,.86,z-.36],[1.1,.06,.26],P.paleWood);
  for(let j=0;j<4;j++){
   b.part(new T.CylinderGeometry(.055,.07,.16,8),[P.gold,P.deepIce,P.wood,P.sand][j],[cx-.4+j*.27,.98,z-.36]);
   b.ell([cx-.4+j*.27,1.07,z-.36],[.055,.02,.055],P.red,7);
  }
  for(let j=0;j<2;j++){
   b.rod([cx-.52+j*.95,1.95,z+.12],[cx-.52+j*.95,1.72,z+.12],.012,P.iron,4);
   b.ell([cx-.52+j*.95,1.64,z+.12],[.08,.11,.08],j?P.lamp:P.lampPink,8);
   b.part(new T.ConeGeometry(.1,.07,8),P.deepRed,[cx-.52+j*.95,1.75,z+.12]);
  }
  b.box([cx,.085,z+.9],[1.24,.02,.46],P.red);
  b.box([cx,.095,z+.9],[1.06,.018,.3],P.gold);
  b.ell([cx-.28,.15,z+.86],[.16,.08,.16],P.silk,8);
  b.ell([cx+.3,.15,z+.92],[.16,.08,.16],P.deepIce,8);
  b.box([cx,.5,z-.72],[.58,.44,.03],P.sandDark);
  b.box([cx,.52,z-.74],[.5,.34,.02],P.silk);
  for(let j=0;j<3;j++)b.box([cx,.62-j*.09,z-.76],[.36,.028,.012],P.darkWood);
  b.rod([cx,0,z-.7],[cx,.66,z-.7],.03,P.wood,5);
  if(i===1){
   b.rod([cx,0,z+.38],[cx,1.42,z+.38],.04,P.wood,5);
   b.rod([cx-.28,1.0,z+.38],[cx+.26,1.0,z+.38],.03,P.gold,5);
   for(const s of [-1,1]){
    b.rod([cx+s*.24-.02,1.36,z+.38],[cx+s*.24-.02,1.2,z+.38],.007,P.gold,4);
    b.ell([cx+s*.24-.02,1.17,z+.38],[.05,.02,.05],P.gold,8);
    b.rod([cx+s*.24-.02,1.14,z+.38],[cx+s*.24-.02,1.0,z+.38],.006,P.gold,4);
    b.ell([cx+s*.24-.02,.97,z+.38],[.11,.025,.11],P.gold,9);
   }
   b.part(new T.CylinderGeometry(.12,.15,.24,10),P.gold,[cx+.48,1.06,z+.28]);
   b.rod([cx+.48,1.18,z+.28],[cx+.48,1.3,z+.28],.028,P.gold,5);
   b.part(new T.ConeGeometry(.085,.14,9),P.gold,[cx+.48,1.38,z+.28]);
   b.pipe([[cx+.58,1.12,z+.28],[cx+.72,1.16,z+.28],[cx+.8,1.28,z+.28]],.028,P.gold,6,4);
   b.part(new T.TorusGeometry(.08,.022,5,12),P.gold,[cx+.4,1.07,z+.28],[0,PI/2,0]);
  }
 }
 for(const dx of [-1.9,1.9]){
  b.rod([x+dx,0,z+1.1],[x+dx,.9,z+1.1],.035,P.wood,5);
  b.ell([x+dx,.94,z+1.1],[.05,.07,.05],P.gold,6);
 }
 b.rod([x-1.9,.84,z+1.1],[x-.7,.76,z+1.1],.012,P.iron,4);
 b.rod([x-.7,.76,z+1.1],[x+.7,.78,z+1.1],.012,P.iron,4);
 b.rod([x+.7,.78,z+1.1],[x+1.9,.84,z+1.1],.012,P.iron,4);
 for(let i=0;i<5;i++)b.ell([x-1.5+i*.72,.72,z+1.1],[.06,.09,.06],i%2?P.lamp:P.lampPink,7);
 b.part(new T.CylinderGeometry(.2,.23,.46,12),P.sandDark,[x+1.95,.24,z-.55]);
 b.part(new T.CylinderGeometry(.14,.18,.34,10),P.orange,[x+1.95,.64,z-.55]);
 b.part(new T.TorusGeometry(.14,.025,5,12),P.orange,[x+1.95,.82,z-.55],[PI/2,0,0]);
 b.box([x-1.95,.2,z-.6],[.44,.36,.44],P.wood);
 b.box([x-1.95,.39,z-.6],[.46,.05,.46],P.gold);
 b.rod([x-1.95,0,z-.6],[x-1.95,.2,z-.6],.03,P.straw,4);
 for(let i=0;i<3;i++)b.ell([x-2.05+i*.07,.43,z-.6],[.04,.035,.04],i%2?P.green:P.gold,6);
 for(let i=0;i<3;i++)b.ell([x-.3+i*.3,.09,z+1.32-i%2*.08],[.07,.05,.05],i%2?P.silk:P.red,6);
 b.rod([x+.4,0,z-1.2],[x+.4,1.35,z-1.2],.04,P.wood,5);
 b.box([x+.4,1.2,z-1.2],[.7,.44,.045],P.silk);
 b.ell([x+.4,1.22,z-1.17],[.16,.13,.02],P.gold,9);
 for(let i=0;i<3;i++)b.box([x+.4,1.08-i*.08,z-1.17],[.46,.028,.012],P.darkWood);
 for(let i=0;i<3;i++)b.ell([x-.9+i*.4,.09,z-1.25-i%2*.1],[.5,.07,.32],P.sandDark,8);
}));
 add("pyramid","gate",14,"295 · 黄沙神庙门：泥砖烤饼坊、圆顶烤炉、炉口火光、烟囱、面团台、木铲、烤盘、面包筐、面粉袋、陶罐、布棚、木牌与长凳",((b,P)=>{
 const x=10.5,z=7.8;
 b.box([x,.04,z],[3.2,.08,2.2],P.sand);
 for(const dx of [-1.3,1.3])for(const dz of [-.75,.75])b.rod([x+dx,0,z+dz],[x+dx,2.05,z+dz],.055,P.wood,6);
 b.box([x-.45,2.08,z],[1.95,.07,1.75],P.silk,[0,0,.34]);
 for(let i=0;i<4;i++)b.box([x-.45,2.12,z-.6+i*.4],[1.9,.04,.24],P.red,[0,0,.34]);
 for(const dz of [-.8,.8])b.rod([x+1.3,2.0,z+dz],[x+1.0,1.45,z+dz],.02,P.straw,4);
 b.box([x-1.15,.3,z-.35],[1.0,.6,1.0],P.sandDark);
 b.ell([x-1.15,.8,z-.35],[.52,.42,.52],P.sandDark,14);
 b.box([x-1.15,.86,z+.12],[.4,.36,.1],P.black);
 b.ell([x-1.15,.82,z+.18],[.16,.12,.03],P.lampLava,9);
 for(let i=0;i<5;i++)b.box([x-1.15+.22*Math.sin(i-2)*.9,.98+Math.cos((i-2)*.45)*.16,z+.15],[.11,.1,.1],P.sand);
 b.rod([x-1.4,.95,z-.55],[x-1.4,1.95,z-.55],.085,P.iron,8);
 b.ell([x-1.4,2.0,z-.55],[.14,.06,.14],P.sandDark,9);
 for(let i=0;i<3;i++)b.ell([x-1.42,2.24+i*.3,z-.6],[.11,.14,.11],P.silk,8);
 b.box([x+.15,.76,z-.45],[1.25,.07,.56],P.paleWood);
 for(const dx of [-.5,.5])for(const dz of [-.2,.2])b.rod([x+.15+dx,0,z-.45+dz],[x+.15+dx,.73,z-.45+dz],.035,P.darkWood,5);
 for(let i=0;i<4;i++)b.ell([x+.15+((i*3)%4)*.2-.2,.85,z-.45+((i%2)*.24-.12)],[.1,.065,.1],P.silk,8);
 b.rod([x-.25,.86,z-.5],[x+.55,.86,z-.4],.028,P.darkWood,5);
 b.box([x+.55,.96,z-.45],[.26,.3,.18],P.silk);
 b.ell([x+.55,1.13,z-.45],[.14,.06,.11],P.gold,9);
 b.box([x-.1,.98,z-.62],[.36,.03,.2],P.gold);
 for(let i=0;i<3;i++)b.ell([x-.22+i*.12,1.0,z-.62],[.07,.03,.07],P.gold,7);
 b.rod([x+.72,.84,z-.7],[x+.95,1.9,z-.6],.028,P.wood,5);
 b.box([x+.95,1.98,z-.6],[.3,.4,.04],P.paleWood);
 b.rod([x+.72,.84,z-.7],[x+.58,.55,z-.62],.02,P.gold,4);
 b.box([x+.35,.12,z+.2],[1.45,.06,.86],P.darkStone);
 b.ell([x+.35,.17,z+.2],[.62,.05,.34],P.sandDark,12);
 for(let i=0;i<3;i++)b.ell([x-.15+i*.38,.28,z+.1+(i%2)*.15],[.17,.07,.17],P.gold,9);
 b.rod([x+.35,0,z+.92],[x+.35,1.55,z+.92],.04,P.wood,5);
 b.box([x+.35,1.42,z+.94],[.72,.44,.045],P.silk);
 b.ell([x+.35,1.44,z+.97],[.17,.13,.02],P.gold,9);
 for(let i=0;i<3;i++)b.box([x+.35,1.28-i*.08,z+.97],[.46,.03,.012],P.darkWood);
 for(let i=0;i<4;i++)b.box([x+.88+i*.12,.4+i*.17,z-.55],[.42,.32,.4],P.silk,[0,i%2?.1:-.08,0]);
 b.ell([x+1.22,.82,z-.55],[.15,.07,.12],P.silk,8);
 for(let i=0;i<3;i++)b.box([x+1.02+i*.09,.15+i*.01,z+.78],[.36,.3,.34],P.silk,[0,i%2?.12:-.1,0]);
 b.part(new T.CylinderGeometry(.13,.16,.28,10),P.wood,[x+1.3,.2,z+.2]);
 b.part(new T.CylinderGeometry(.09,.11,.24,9),P.sandDark,[x-.4,.15,z+.75]);
 b.part(new T.CylinderGeometry(.07,.09,.2,9),P.orange,[x-.62,.13,z+.75]);
 for(let i=0;i<3;i++)b.box([x-.72+i*.2,.49,z+.78],[.1,.05,.2],P.darkStone);
 for(let i=0;i<3;i++){
  b.box([x-.8+i*.06,.18+i*.02,z+.55],[.25,.3,.03],P.sand,[0,0,.2]);
  b.box([x-.8+i*.06,.27+i*.02,z+.55],[.25,.05,.04],P.straw,[0,0,.2]);
 }
 b.ell([x+1.25,.06,z+1.15],[.55,.08,.35],P.sandDark,9);
 b.rod([x-1.45,0,z+1.1],[x-1.45,1.65,z+1.1],.04,P.wood,5);
 b.ell([x-1.45,1.72,z+1.1],[.09,.12,.09],P.lamp,8);
 b.rod([x-.9,0,z+1.2],[x-.9,1.45,z+1.2],.035,P.wood,5);
 b.ell([x-.9,1.52,z+1.2],[.085,.11,.085],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x-1.45,1.84,z+1.1]);
 b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x-.9,1.63,z+1.2]);
 b.box([x+.35,.45,z+1.2],[1.1,.06,.34],P.paleWood);
 for(const dx of [-.45,.45])for(const dz of [-.1,.1])b.rod([x+.35+dx,0,z+1.2+dz],[x+.35+dx,.42,z+1.2+dz],.03,P.darkWood,5);
 b.box([x+.35,.49,z+1.2],[1.04,.04,.28],P.silk);
}));
 add("pyramid","gate",14,"296 · 黄沙神庙门：石匠工坊、毛石料、木橇滚杠、方尖碑坯、脚手架、梯子、锤凿铜锯、铅垂线、碎石堆、水罐、木牌与灯",((b,P)=>{
 const x=19.0,z=1.0;
 b.box([x,.04,z],[3.2,.08,2.0],P.sand);
 const bx=x-.3,bz=z-.15;
 b.box([bx,1.04,bz],[.82,1.76,.9],P.lightStone);
 b.box([bx,1.04,bz],[.9,1.86,.98],P.sandDark);
 b.box([bx,1.04,bz],[.8,1.76,.86],P.lightStone);
 b.box([bx,1.52,bz],[.9,.1,.98],P.gold);
 b.box([bx,1.58,bz],[.62,.1,.76],P.lightStone);
 b.box([bx,1.72,bz],[.4,.2,.6],P.sandDark);
 for(let i=0;i<3;i++)b.box([bx-.27+i*.27,.56,bz+.49],[.09,.9,.02],P.sandDark);
 b.box([bx,.1,bz],[.7,.12,3.2],P.wood);
 for(let i=0;i<5;i++)b.rod([bx-.36,.09,bz-1.5+i*.72],[bx+.36,.09,bz-1.5+i*.72],.095,P.darkWood,7);
 for(let i=0;i<3;i++)for(const s of [-1,1])b.box([bx+s*.45,.5+i*.2,bz-.4+i*.45],[.07,.07,.06],P.sandDark);
 b.rod([bx-.45,.14,bz-1.0],[bx-.45,1.55,bz-1.0],.045,P.wood,5);
 b.rod([bx+.45,.14,bz-1.0],[bx+.45,1.55,bz-1.0],.045,P.wood,5);
 b.rod([bx-.45,.8,bz-1.0],[bx+.45,1.55,bz-1.0],.03,P.wood,5);
 b.rod([bx+.45,.8,bz-1.0],[bx-.45,1.55,bz-1.0],.03,P.wood,5);
 b.rod([bx-.45,1.0,bz+.55],[bx-.45,1.0,bz-1.0],.04,P.wood,5);
 b.rod([bx+.45,1.0,bz+.55],[bx+.45,1.0,bz-1.0],.04,P.wood,5);
 for(let i=0;i<4;i++)b.box([bx-.5+i*.33,1.02,bz-.2],[.3,.05,.8],P.paleWood);
 b.rod([bx-.6,.08,bz+1.1],[bx-.6,2.15,bz-.4],.04,P.wood,5);
 b.rod([bx-.6,.08,bz+1.45],[bx-.6,2.15,bz-.05],.04,P.wood,5);
 for(let i=0;i<7;i++)b.rod([bx-.6,.35+i*.27,bz+1.0-i*.16],[bx-.6,.35+i*.27,bz+1.35-i*.16],.025,P.paleWood,5);
 b.box([bx+.63,.45,bz+.5],[.9,.06,.5],P.paleWood);
 for(const dx of [-.38,.38])for(const dz of [-.18,.18])b.rod([bx+.63+dx,.02,bz+.5+dz],[bx+.63+dx,.42,bz+.5+dz],.035,P.darkWood,5);
 for(let i=0;i<3;i++){
  b.rod([bx+.5+i*.13,.48,bz+.36],[bx+.52+i*.13,.86,bz+.3],.025,P.wood,5);
  b.box([bx+.5+i*.13,.9,bz+.3],[.16,.14,.08],P.sandDark);
  b.rod([bx+.5+i*.13,.48,bz+.6],[bx+.5+i*.13,.8,bz+.6],.016,P.steel,4);
 }
 b.box([bx+.64,1.0,bz+.2],[.6,.04,.26],P.gold);
 for(let i=0;i<4;i++)b.ell([bx+.42+i*.13,1.04,bz+.2],[.025,.05,.025],P.gold,5);
 b.rod([bx+.68,.48,bz+.26],[bx+.86,.92,bz+.16],.04,P.darkWood,5);
 b.box([bx+.88,.94,bz+.16],[.2,.04,.3],P.steel,[0,0,.4]);
 for(let i=0;i<3;i++)b.box([bx+.99-i*.04,.94-i*.02,bz+.16],[.04,.04,.28],P.steel);
 b.rod([bx+.92,.48,bz+.52],[bx+1.0,.86,bz+.52],.025,P.darkWood,5);
 b.box([bx+1.02,.88,bz+.52],[.03,.5,.05],P.steel,[0,0,.2]);
 b.box([bx+1.08,.6,bz+.52],[.05,.07,.1],P.darkWood);
 b.rod([bx-.02,2.1,bz-.1],[bx-.02,.48,bz+.35],.007,P.straw,4);
 b.ell([bx-.02,.45,bz+.36],[.04,.07,.04],P.steel,7);
 b.box([bx+.04,2.16,bz-.1],[.9,.06,.06],P.wood);
 for(let i=0;i<3;i++)b.box([bx-.4+i*.4,2.24,bz-.1],[.05,.1,.1],P.wood);
 for(let i=0;i<7;i++){
  const a=i*1.7,r=.3+(i%3)*.16;
  b.ell([x+1.15+Math.cos(a)*r,.16,z+.2+Math.sin(a)*r],[.19,.15,.16],i%2?P.sandDark:P.lightStone,7);
 }
 b.part(new T.CylinderGeometry(.17,.2,.32,10),P.sandDark,[x+1.25,.18,z+.75]);
 b.part(new T.CylinderGeometry(.12,.15,.26,10),P.orange,[x+1.5,.15,z+.72]);
 b.part(new T.TorusGeometry(.13,.025,5,12),P.orange,[x+1.5,.29,z+.72],[PI/2,0,0]);
 b.box([x+1.15,.35,z-.55],[.6,.3,.4],P.wood,[0,.2,0]);
 b.box([x+1.15,.56,z-.55],[.65,.05,.44],P.sandDark,[0,.2,0]);
 for(let i=0;i<3;i++)b.box([x+1.02+i*.13,.58,z-.55],[.1,.08,.34],P.gold,[0,.2,0]);
 b.rod([x+1.35,0,z+1.15],[x+1.35,1.45,z+1.15],.04,P.wood,5);
 b.box([x+1.35,1.32,z+1.17],[.7,.42,.045],P.silk);
 b.ell([x+1.35,1.34,z+1.2],[.16,.13,.02],P.sandDark,9);
 for(let i=0;i<3;i++)b.box([x+1.35,1.18-i*.08,z+1.2],[.46,.028,.012],P.darkWood);
 b.rod([x-.95,0,z-1.1],[x-.95,1.85,z-1.1],.045,P.wood,5);
 b.rod([x-.95,1.8,z-1.1],[x-.95,1.85,z-.95],.03,P.wood,5);
 b.ell([x-.95,1.74,z-1.05],[.09,.13,.09],P.lamp,8);
 b.part(new T.ConeGeometry(.11,.08,8),P.deepRed,[x-.95,1.9,z-1.05]);
 b.box([x-.3,.5,z-.82],[.44,.45,.3],P.wood);
 b.box([x-.3,.7,z-.82],[.46,.05,.32],P.gold);
 b.rod([x-.3,.58,z-.64],[x-.3,.58,z-.5],.03,P.steel,4);
}));
 add("pyramid","gate",14,"297 · 黄沙神庙门：尼罗河小码头、芦苇船、木桩栈桥、莎草船篷、方帆、船桨、货罐、渔网架、芦苇丛、石阶与木牌",((b,P)=>{
 const x=-19.2,z=1.2;
 b.box([x,.035,z],[3.4,.07,2.3],P.water);
 b.box([x,.045,z],[2.9,.03,1.8],P.deepIce);
 for(const dz of [-1.0,1.0])for(let i=0;i<6;i++)b.box([x-1.25+i*.5,.11,z+dz],[.44,.16,.18],P.sand,[0,i%2?.2:-.1,0]);
 for(const dx of [-1.45,1.45])for(let i=0;i<5;i++)b.box([x+dx,.11,z-1.0+i*.5],[.2,.18,.42],P.sand,[0,i%2?.15:-.15,0]);
 const py=x+.55,pz=z+.1;
 for(const dz of [-.5,.5])for(const dx of [-.55,.65])b.rod([x+dx,0,z+dz],[x+dx,.86,z+dz],.07,P.wood,6);
 for(const dz of [-.5,.5])b.box([x+.05,.9,z+dz],[1.45,.09,.14],P.darkWood);
 for(let i=0;i<5;i++)b.box([x+.05,.82,z-.45+i*.22],[1.4,.05,.18],P.paleWood);
 for(const dz of [-.5,.5])for(const dx of [-.5,.6])b.rod([x+dx,.92,z+dz],[x+dx,1.55,z+dz],.04,P.wood,5);
 for(const dz of [-.5,.5])b.rod([x-.5,1.5,z+dz],[x+.62,1.5,z+dz],.035,P.wood,5);
 b.box([x+.06,1.58,z],[1.4,.05,1.25],P.silk,[.1,0,.04]);
 for(let i=0;i<4;i++)b.box([x-.42+i*.29,1.6,z],[.18,.04,1.2],P.red,[.1,0,.04]);
 for(const [lx,lz] of [[x-.6,z+.6],[x+.7,z+.6],[x-.6,z-.6],[x+.7,z-.6]]){
  b.rod([lx,.04,lz],[lx,1.4,lz],.035,P.wood,5);
  b.ell([lx,1.44,lz],[.05,.06,.05],P.gold,6);
 }
 const hx=x-.95,hz=z+.15;
 b.pipe([[hx-.95,.22,hz],[hx-.6,.3,hz],[hx, .26,hz],[hx+.65,.3,hz],[hx+1.0,.24,hz]],.11,P.straw,8,7);
 for(const s of [-1,1])b.pipe([[hx-.9,.28,hz+s*.22],[hx-.5,.4,hz+s*.22],[hx,.34,hz+s*.22],[hx+.6,.4,hz+s*.22],[hx+.92,.3,hz+s*.22]],.075,P.straw,7,6);
 for(let i=0;i<4;i++)b.rod([hx-.6+i*.4,.28,hz-.3],[hx-.6+i*.4,.28,hz+.3],.04,P.wood,5);
 b.rod([hx-.62,.28,hz],[hx-.62,.52,hz],.03,P.wood,5);
 b.rod([hx+.62,.28,hz],[hx+.62,.52,hz],.03,P.wood,5);
 b.box([hx,.54,hz],[1.2,.05,.5],P.paleWood);
 b.rod([hx,.56,hz],[hx,2.05,hz],.055,P.wood,6);
 b.rod([hx,.58,hz],[hx-.85,2.42,hz],.03,P.straw,5);
 b.rod([hx,.58,hz],[hx+.85,2.42,hz],.03,P.straw,5);
 b.rod([hx,2.42,hz-.85],[hx,2.42,hz-.02],.035,P.straw,5);
 b.rod([hx,2.42,hz+.85],[hx,2.42,hz+.02],.035,P.straw,5);
 b.box([hx,1.68,hz],[.08,1.25,1.06],P.silk);
 b.box([hx,1.68,hz],[.1,.14,1.1],P.red);
 b.box([hx,2.32,hz],[.1,.14,1.1],P.gold);
 for(let i=0;i<3;i++)b.rod([hx,1.22+i*.38,hz],[hx,1.22+i*.38,hz+.55],.025,P.straw,4);
 for(const s of [-1,1]){
  b.rod([hx-.3,.62,hz+s*.4],[hx-.75,.32,hz+s*.62],.028,P.wood,5);
  b.box([hx-.78,.3,hz+s*.63],[.32,.04,.14],P.paleWood,[0,0,.3]);
  b.rod([hx+.55,.56,hz+s*.4],[hx+.95,.3,hz+s*.32],.035,P.darkWood,5);
  b.box([hx+.97,.28,hz+s*.32],[.16,.04,.4],P.paleWood,[0,0,-.4]);
 }
 for(let i=0;i<2;i++){
  b.part(new T.CylinderGeometry(.17,.2,.4,12),i?P.sandDark:P.wood,[hx-.3+i*.62,.78,hz+.02]);
  b.ell([hx-.3+i*.62,.99,hz+.02],[.17,.04,.17],P.straw,9);
  b.part(new T.CylinderGeometry(.1,.12,.26,9),P.orange,[hx-.3+i*.62,1.16,hz+.02]);
 }
 b.rod([x+1.1,.05,z+1.2],[x+1.1,1.9,z+1.2],.045,P.wood,5);
 b.rod([x-.3,.05,z+1.25],[x-.3,1.9,z+1.25],.04,P.wood,5);
 for(let i=0;i<4;i++)b.box([x+1.1,.5+i*.35,z+1.2],[.04,.04,.04],P.straw);
 for(let i=0;i<5;i++)b.rod([x-.25+i*.27,.1,z+1.22],[x-.25+i*.27,1.35,z+1.22],.02,P.straw,4);
 for(let i=0;i<4;i++)b.rod([x-.3+i*.33,.45,z+1.23],[x-.3+i*.33,.85,z+1.23],.018,P.straw,4);
 for(let i=0;i<4;i++)b.rod([x-.3+i*.33,1.05+i*.15,z+1.23],[x-.3+i*.33,1.25+i*.15,z+1.23],.018,P.straw,4);
 for(let i=0;i<5;i++)b.rod([x+.85+i*.1,0,z-1.05+i*.08],[x+.85+i*.08+((i%2)*.1),1.5+i*.1,z-1.05+i*.05],.022,i%2?P.green:P.bamboo,4);
 for(let i=0;i<4;i++)b.ell([x+.86+i*.1,1.56+i*.1,z-1.05+i*.05],[.06,.18,.06],i%2?P.darkWood:P.wood,6);
 for(let i=0;i<3;i++)b.ell([x+1.0+i*.22,.14,z+1.05],[.18,.1,.16],i%2?P.sandDark:P.stone,8);
 b.rod([x+1.5,0,z-1.15],[x+1.5,1.5,z-1.15],.04,P.wood,5);
 b.box([x+1.5,1.38,z-1.15],[.7,.42,.045],P.silk);
 b.ell([x+1.5,1.4,z-1.12],[.14,.13,.02],P.deepIce,9);
 b.facet([[x+1.37,1.36,z-1.12],[x+1.5,1.22,z-1.12],[x+1.63,1.36,z-1.12]],P.deepIce);
 b.facet([[x+1.37,1.56,z-1.12],[x+1.5,1.48,z-1.12],[x+1.63,1.56,z-1.12]],P.deepIce);
 for(let i=0;i<3;i++)b.box([x+1.5,1.2-i*.08,z-1.1],[.44,.03,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.14,.16,.26,10),P.wood,[x-.05,.2,z+1.55]);
 for(let i=0;i<3;i++)b.ell([x-.05+(i-1)*.06,.36,z+1.55],[.07,.08,.07],P.sandDark,7);
 b.rod([x-.05,.4,z+1.55],[x+.06,.7,z+1.55],.022,P.steel,4);
 b.ell([x+.06,.72,z+1.55],[.07,.07,.07],P.lamp,8);
}));
 add("pyramid","gate",14,"298 · 黄沙神庙门：猫神小屋、莲柱门廊、檐口金带、黑金猫像、青铜猫像、供桌、鱼与牛奶供品、香炉、花环、旗杆与灯",((b,P)=>{
 const x=-4.0,z=8.2;
 b.box([x,.12,z],[2.4,.24,1.7],P.sandDark);
 b.box([x,.26,z],[2.0,.1,1.35],P.lightStone);
 for(const dx of [-.7,.7]){
  b.box([x+dx,.44,z],[.42,.26,.42],P.sandDark);
  b.part(new T.CylinderGeometry(.19,.24,1.55,10),P.lightStone,[x+dx,1.34,z]);
  for(let i=0;i<3;i++)b.part(new T.TorusGeometry(.22,.025,5,12),P.sandDark,[x+dx,.8+i*.4,z],[PI/2,0,0]);
  b.part(new T.CylinderGeometry(.32,.2,.22,12),P.sandDark,[x+dx,2.17,z]);
  for(let i=0;i<6;i++){const a=i*TAU/6;b.ell([x+dx+Math.cos(a)*.24,2.27,z+Math.sin(a)*.24],[.1,.12,.09],P.lightStone,7);}
  b.box([x+dx,2.4,z],[.5,.14,.5],P.gold);
 }
 b.box([x,2.56,z],[2.15,.14,.95],P.sandDark);
 b.box([x,2.66,z],[2.3,.08,1.08],P.sandDark);
 b.box([x,2.76,z],[2.1,.12,1.0],P.lightStone);
 b.box([x,2.72,z+.56],[2.2,.08,.06],P.gold);
 b.box([x,2.83,z],[1.8,.06,.8],P.lightStone);
 for(let i=0;i<6;i++)b.box([x-.8+i*.32,2.87,z],[.12,.08,.12],P.sandDark);
 for(const s of [-1,1]){
  b.ell([x+s*1.12,2.86,z+.4],[.08,.07,.08],P.gold,6);
  b.rod([x+s*1.12,0,z+.4],[x+s*1.12,2.85,z+.4],.04,P.sandDark,5);
 }
 const cat=(cx,cz,col,collar,sc)=>{
  b.box([cx,.36,cz],[.78*sc,.24,.8*sc],P.sandDark);
  b.box([cx,.5,cz],[.66*sc,.08,.68*sc],P.gold);
  b.ell([cx,.88,cz],[.28*sc,.34,.32*sc],col,12);
  b.ell([cx,1.22,cz],[.22*sc,.33,.19*sc],col,11);
  b.ell([cx,1.6,cz+.03*sc],[.24*sc,.22,.22*sc],col,12);
  b.ell([cx+.16*sc,1.6,cz+.23*sc],[.11*sc,.08,.1*sc],col,9);
  for(const s of [-1,1]){
   b.part(new T.ConeGeometry(.09*sc,.2,7),col,[cx+s*.15*sc,1.8,cz+.02*sc],[0,0,-s*.25]);
   for(const dz of [-.05,.05])b.part(new T.ConeGeometry(.045*sc,.16,6),col,[cx+s*.15*sc,1.68,cz+dz*sc],[0,0,-s*.25]);
   b.ell([cx+s*.2*sc,1.18,cz+.03*sc],[.13*sc,.24,.14*sc],col,9);
   b.rod([cx+s*.2*sc,1.18,cz+.03*sc],[cx+s*.09*sc,1.6,cz+.13*sc],.055*sc,col,6);
   b.ell([cx+s*.09*sc,1.6,cz+.14*sc],[.07*sc,.07,.06*sc],col,7);
  }
  b.ell([cx+.06*sc,1.66,cz+.24*sc],[.035*sc,.03,.025*sc],P.lampCyan,6);
  b.ell([cx-.06*sc,1.66,cz+.24*sc],[.035*sc,.03,.025*sc],P.lampCyan,6);
  b.part(new T.TorusGeometry(.2*sc,.03,5,14),collar,[cx,1.45,cz]);
  b.ell([cx,1.38,cz+.2*sc],[.06,.08,.03],P.gold,7);
  b.part(new T.TorusGeometry(.07,.025,5,12),P.gold,[cx,1.28,cz+.2*sc],[0,.4,0]);
  for(const s of [-1,1])b.ell([cx+s*.14*sc,.63,cz+s*.24*sc],[.08*sc,.09,.14*sc],col,9);
  b.pipe([[cx-.15*sc,.6,cz-.26*sc],[cx-.34*sc,.55,cz-.15*sc],[cx-.36*sc,.72,cz+.02*sc],[cx-.14*sc,.88,cz+.16*sc]],.05*sc,col,6,5);
  b.ell([cx-.12*sc,.9,cz+.18*sc],[.08*sc,.08,.08*sc],col,8);
 };
 cat(x-.45,z,P.black,P.gold,1);cat(x+.45,z-.05,P.bronze,P.gold,.92);
 const tx=x,tz=z+.82;
 b.box([tx,.55,tz],[1.5,.08,.42],P.wood);
 b.box([tx,.48,tz-.18],[1.4,.06,.12],P.gold);
 for(const dx of [-.6,.6])for(const dz of [-.14,.14])b.rod([tx+dx,.03,tz+dz],[tx+dx,.52,tz+dz],.035,P.sandDark,5);
 for(let i=0;i<3;i++){
  b.part(new T.CylinderGeometry(.1,.075,.09,10),P.lightStone,[tx-.5+i*.5,.64,tz]);
  if(i===0){b.ell([tx-.5,.7,tz],[.13,.05,.08],P.silk,8);b.facet([[tx-.5,.7,tz+.1],[tx-.65,.7,tz+.2],[tx-.35,.7,tz+.2]],P.steel);}
  else if(i===1){b.ell([tx,.68,tz],[.13,.055,.09],P.steel,8);b.facet([[tx,.68,tz+.1],[tx-.15,.68,tz+.2],[tx+.15,.68,tz+.2]],P.steel);}
  else{b.part(new T.CylinderGeometry(.06,.08,.14,9),P.sandDark,[tx+.5,.74,tz]);b.ell([tx+.5,.82,tz],[.055,.03,.055],P.silk,8);}
 }
 b.part(new T.CylinderGeometry(.14,.16,.2,12),P.bronze,[tx+.15,.68,tz-.0]);
 for(let i=0;i<3;i++)b.rod([tx+.07+i*.08,.78,tz],[tx+.07+i*.08,.98,tz],.01,P.wood,4);
 for(let i=0;i<3;i++)b.ell([tx+.05+i*.09,1.1+i*.1,tz+.02],[.04,.08,.04],P.silk,7);
 for(let i=0;i<3;i++){
  const a=i*TAU/3+.4;
  b.part(new T.TorusGeometry(.22,.035,5,14),P.blossom,[tx+Math.cos(a)*.1,.7+Math.sin(a)*.08,tz+Math.sin(a)*.12],[PI/2,0,a]);
 }
 for(const dx of [-.95,.95]){
  b.rod([x+dx,0,z+1.1],[x+dx,1.9,z+1.1],.045,P.wood,5);
  b.box([x+dx,1.78,z+1.12],[.58,.9,.045],P.silk);
  b.box([x+dx,1.82,z+1.15],[.42,.24,.02],P.red);
  b.ell([x+dx,1.82,z+1.17],[.09,.09,.02],P.gold,8);
  for(let i=0;i<3;i++)b.box([x+dx,1.52-i*.14,z+1.15],[.4,.05,.015],P.gold);
  b.ell([x+dx,1.94,z+1.1],[.055,.07,.055],P.gold,6);
 }
 for(const dx of [-.8,.8]){
  b.part(new T.CylinderGeometry(.12,.15,.28,10),P.stone,[x+dx,.42,z-1.0]);
  b.part(new T.CylinderGeometry(.09,.1,.2,10),P.lamp,[x+dx,.66,z-1.0]);
  b.ell([x+dx,.66,z-1.0],[.1,.16,.1],P.lamp,9);
  b.part(new T.ConeGeometry(.13,.24,8),P.deepRed,[x+dx,.86,z-1.0]);
  b.rod([x+dx,.22,z-1.0],[x+dx,.55,z-1.0],.025,P.gold,5);
 }
 b.ell([x-.65,.05,z+1.25],[.07,.04,.05],P.blossom,6);b.ell([x+.55,.05,z+1.2],[.06,.04,.05],P.blossomLight,6);
}));
 add("pyramid","gate",14,"299 · 黄沙神庙门：天文祭司圆台、星图石案、墨克特测星杆、铅垂线、日晷、浑天环、双观测柱、祭司坐像、经卷、坐垫与星碑",((b,P)=>{
 const x=4.0,z=8.2;
 b.part(new T.CylinderGeometry(1.35,1.45,.22,18),P.sandDark,[x,.11,z]);
 b.part(new T.TorusGeometry(1.36,.05,5,22),P.lightStone,[x,.23,z],[PI/2,0,0]);
 for(const dx of [1.25,1.55])b.box([x+dx,.12,z],[.4,.08,.9],P.lightStone);
 for(const dx of [-1.3,1.3])for(const dz of [-.75,.75])b.box([x+dx,.04,z+dz],[.28,.08,.3],P.sandDark);
 const ax=x-.15,az=z-.15;
 b.box([ax,.64,az],[1.25,.1,.62],P.lightStone);
 b.box([ax,.72,az],[1.1,.05,.5],P.darkStone);
 for(const dx of [-.5,.5])for(const dz of [-.22,.22])b.rod([ax+dx,0,az+dz],[ax+dx,.6,az+dz],.045,P.sandDark,5);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)b.ell([ax-.4+i*.2,.76,az-.15+j*.15],[.028,.02,.028],(i+j)%3===0?P.lampCyan:P.gold,5);
 b.rod([ax-.5,.74,az-.02],[ax+.5,.74,az+.18],.012,P.gold,4);
 b.rod([ax+.42,.74,az-.24],[ax-.35,.8,az+.1],.01,P.gold,4);
 b.box([ax+.32,.8,az+.1],[.2,.1,.16],P.wood);
 b.rod([ax+.3,.78,az+.1],[ax+.48,.95,az+.22],.022,P.wood,5);
 b.part(new T.CylinderGeometry(.03,.045,.08,8),P.gold,[ax+.48,.95,az+.22]);
 b.ell([ax+.49,1.0,az+.23],[.042,.03,.042],P.lampCyan,6);
 b.box([ax-.3,.8,az+.1],[.26,.05,.16],P.silk);
 b.rod([ax-.28,.82,az+.1],[ax-.08,.9,az+.12],.01,P.straw,4);
 b.ell([ax-.08,.82,az+.12],[.035,.05,.035],P.steel,6);
 b.rod([ax-.48,.78,az-.08],[ax-.58,1.3,az-.2],.022,P.wood,5);
 b.rod([ax-.58,1.26,az-.2],[ax-.28,1.26,az-.2],.018,P.wood,5);
 b.pipe([[ax-.64,1.24,az-.21],[ax-.62,.9,az-.18],[ax-.58,.8,az-.16]],.006,P.straw,4,4);
 b.part(new T.CylinderGeometry(.022,.035,.08,8),P.steel,[ax-.58,.76,az-.16]);
 const sx=x+.55,sz=z+.25;
 b.rod([sx,0,sz],[sx,1.15,sz],.05,P.sandDark,6);
 b.part(new T.TorusGeometry(.12,.025,5,12),P.gold,[sx,.1,sz],[PI/2,0,0]);
 b.part(new T.TorusGeometry(.28,.028,5,18),P.gold,[sx,1.5,sz],[PI/4,0,.3]);
 b.part(new T.TorusGeometry(.25,.024,5,18),P.gold,[sx,1.5,sz],[1.1,.3,0]);
 b.part(new T.TorusGeometry(.22,.022,5,18),P.gold,[sx,1.5,sz],[0,0,PI/2]);
 b.ell([sx,1.5,sz],[.06,.06,.06],P.lampCyan,8);
 b.box([sx,1.2,sz],[.5,.05,.3],P.gold);
 const dx0=x+.75,dz0=z-.65;
 b.part(new T.CylinderGeometry(.34,.38,.26,14),P.lightStone,[dx0,.13,dz0]);
 b.part(new T.CylinderGeometry(.3,.3,.05,14),P.sandDark,[dx0,.3,dz0]);
 b.part(new T.TorusGeometry(.3,.025,5,16),P.gold,[dx0,.31,dz0],[PI/2,0,0]);
 b.rod([dx0,.32,dz0],[dx0-.03,.62,dz0+.03],.02,P.steel,5);
 b.facet([[dx0+.1,.33,dz0],[dx0+.2,.4,dz0+.06],[dx0+.1,.33,dz0+.38]],P.darkStone);
 b.rod([dx0-.22,.33,dz0-.22],[dx0+.22,.33,dz0+.22],.012,P.gold,4);b.rod([dx0+.22,.33,dz0-.22],[dx0-.22,.33,dz0+.22],.012,P.gold,4);
 b.ell([dx0,.34,dz0],[.05,.015,.05],P.gold,6);
 for(const [px,pz,h] of [[x-.9,z+.9,2.2],[x+.15,z+.9,2.6]]){
  b.rod([px,0,pz],[px,h,pz],.055,P.wood,6);
  b.box([px,h-.1,pz],[.9,.06,.08],P.wood);
  b.ell([px,h-.05,pz],[.06,.07,.06],P.gold,6);
  b.pipe([[px-.35,h-.12,pz],[px-.35,h-.25,pz],[px-.35,h-.38,pz]],.008,P.straw,4,3);
  b.ell([px-.35,h-.42,pz],[.03,.04,.03],P.steel,5);
  b.rod([px+.35,h-.12,pz],[px+.35,h-.05,pz+.05],.012,P.straw,4);
 }
 const px=x-.35,pz=z+.72;
 b.part(new T.CylinderGeometry(.24,.32,.56,12),P.silk,[px,.46,pz]);
 b.box([px,.46,pz+.18],[.42,.08,.12],P.silk);
 b.ell([px,1.0,pz],[.16,.19,.16],P.sandDark,11);
 b.box([px,1.06,pz-.03],[.34,.3,.36],P.black);
 b.ell([px,1.02,pz-.05],[.24,.2,.24],P.black,11);
 b.ell([px,1.04,pz+.19],[.085,.07,.09],P.sandDark,8);
 for(const s of [-1,1]){
  b.ell([px+s*.07,.88,pz+.04],[.02,.02,.02],P.black,5);
  b.rod([px+s*.28,.98,pz+.08],[px+s*.15,1.02,pz+.2],.04,P.sandDark,5);
  b.ell([px+s*.14,1.02,pz+.21],[.05,.04,.05],P.sandDark,7);
 }
 b.rod([px-.25,.9,pz],[px+.22,.72,pz+.25],.025,P.silk,5);
 b.box([px+.16,.68,pz+.24],[.2,.08,.12],P.paleWood);
 for(const [cx,cz] of [[x-.75,z-.45],[x+.1,z-.85]])b.ell([cx,.28,cz],[.3,.075,.28],P.red,10);
 b.box([x-.9,.4,z-.75],[.24,.4,.3],P.darkWood,[0,.2,0]);
 b.ell([x-.9,.4,z-.75],[.11,.09,.1],P.silk,8);
 for(const dz of [-.4,.4]){
  b.rod([x-1.15,0,z+dz],[x-1.15,1.25,z+dz],.04,P.wood,5);
  b.box([x-1.15,1.14,z+dz],[.5,.36,.045],P.silk);
  b.ell([x-1.15,1.16,z+dz+.03],[.1,.09,.02],P.gold,7);
 }
 b.rod([x+1.7,0,z+.3],[x+1.7,1.55,z+.3],.045,P.wood,5);
 b.box([x+1.7,1.42,z+.3],[.66,.44,.045],P.silk);
 for(let i=0;i<3;i++)b.ell([x+1.7,1.5-i*.08,z+.33],[.07,.05,.02],i%2?P.gold:P.lampCyan,6);
 b.part(new T.CylinderGeometry(.13,.16,.28,10),P.sandDark,[x+1.35,.2,z-1.05]);
 b.ell([x+1.35,.34,z-1.05],[.13,.03,.13],P.water,8);
 b.rod([x+1.35,.36,z-1.05],[x+1.35,.66,z-1.05],.02,P.wood,4);
 b.part(new T.CylinderGeometry(.14,.17,.3,10),P.lamp,[x-1.45,.3,z+.95]);
 b.part(new T.ConeGeometry(.14,.2,9),P.deepRed,[x-1.45,.58,z+.95]);
 b.rod([x-1.45,.08,z+.95],[x-1.45,.86,z+.95],.04,P.wood,5);
 b.ell([x-1.45,.9,z+.95],[.07,.09,.07],P.lamp,8);
}));
 add("pyramid","gate",14,"300 · 黄沙神庙门：绿洲花园、石缘水池、睡莲、芦苇、拱藤架、双棕榈、花坛、小喷泉、长凳、灯柱、石径、陶罐与木牌",((b,P)=>{
 const x=0,z=-8.8;
 b.ell([x,.035,z],[2.4,.05,1.5],P.sand);
 for(let i=0;i<14;i++){
  const a=i*TAU/14,px=x+Math.cos(a)*1.9,pz=z+Math.sin(a)*1.2;
  b.ell([px,.11,pz],[.24,.13,.19],i%2?P.stone:P.sandDark,7);
 }
 b.ell([x,.08,z],[1.72,.035,1.05],P.water,16);
 b.ell([x,.1,z],[1.4,.02,.82],P.deepIce,14);
 for(let i=0;i<5;i++){
  const a=i*1.3,r=.45+(i%3)*.35;
  b.part(new T.CylinderGeometry(.2,.18,.035,12),P.green,[x+Math.cos(a)*r,.115,z+Math.sin(a)*r*.62]);
  b.ell([x+Math.cos(a)*r+.04,.16,z+Math.sin(a)*r*.62+.02],[.1,.09,.1],i%2?P.blossomLight:P.blossom,8);
  b.ell([x+Math.cos(a)*r+.06,.2,z+Math.sin(a)*r*.62],[.02,.04,.02],P.gold,5);
 }
 for(let i=0;i<4;i++)b.part(new T.TorusGeometry(.3+i*.12,.015,4,16),P.silk,[x-.4+i*.2,.12,z+.3-i*.12],[PI/2,0,0]);
 for(let i=0;i<6;i++){
  const px=x-1.6+i*.2,pz=z-.8+(i%3)*.12;
  b.rod([px,0,pz],[px+(i-2)*.06,1.1+(i%2)*.3,pz+.1],.022,P.green,4);
  b.ell([px+(i-2)*.06,1.18+(i%2)*.3,pz+.1],[.055,.17,.055],i%2?P.darkWood:P.green,6);
 }
 for(let i=0;i<5;i++){
  const px=x+1.5+i*.05,pz=z-.6+i*.14;
  b.rod([px,0,pz],[px+.1,1.25+(i%3)*.2,pz],.02,P.green,4);
  b.ell([px+.1,1.35+(i%3)*.2,pz],[.06,.18,.06],P.darkWood,6);
 }
 const ax=x-.2,az=z+1.35;
 b.rod([ax-1.05,0,az],[ax-1.05,1.9,az],.045,P.wood,6);
 b.rod([ax+1.05,0,az],[ax+1.05,1.9,az],.045,P.wood,6);
 b.pipe([[ax-1.05,.2,az],[ax-1.05,1.55,az],[ax-.85,2.2,az],[ax,2.75,az],[ax+.85,2.2,az],[ax+1.05,1.55,az],[ax+1.05,.2,az]],.045,P.wood,7,8);
 for(let i=0;i<9;i++){
  const t=i/8,a=PI*t;
  const vx=ax-Math.cos(a)*1.02,vy=1.75+Math.sin(a)*.95;
  b.ell([vx,vy+ .04,az],[.12,.07,.12],i%2?P.leaf:P.green,7);
  b.ell([vx+.08,vy-.08,az+.06],[.07,.07,.07],i%2?P.blossom:P.lampPink,6);
  b.ell([vx-.1,vy-.15,az-.05],[.06,.06,.06],P.blossomLight,6);
 }
 for(const px of [ax-1.05,ax+1.05]){
  b.part(new T.CylinderGeometry(.17,.2,.3,10),P.wood,[px,.15,az]);
  b.rod([px,.3,az],[px,.85,az],.02,P.green,4);
  for(let i=0;i<3;i++)b.ell([px+(i-1)*.07,.8+i*.14,az],[.08,.1,.08],i%2?P.leaf:P.blossom,7);
  b.ell([px,.35,az+.2],[.1,.12,.1],P.lamp,8);
 }
 const palm=(px,pz,ph,dir)=>{
  for(let i=0;i<6;i++)b.part(new T.CylinderGeometry(.12-i*.01,.155-i*.01,.6,8),P.wood,[px+dir*.03*i,.3+i*.58,pz+dir*.015*i]);
  for(let j=0;j<6;j++){
   const a=j*TAU/6+.4;
   b.pipe([[px+dir*.15,ph,pz],[px+dir*.15+Math.cos(a)*.45,ph+.42,pz+Math.sin(a)*.45],[px+dir*.15+Math.cos(a)*1.05,ph+.22,pz+Math.sin(a)*1.05],[px+dir*.15+Math.cos(a)*1.5,ph-.35,pz+Math.sin(a)*1.5]],.05,P.leaf,5,4);
   for(const t of [.4,.75])b.ell([px+dir*.15+Math.cos(a)*t*1.4,ph+.42-t*.5,pz+Math.sin(a)*t*1.4],[.22,.025,.08],t<.5?P.green:P.leaf,6);
  }
  for(let j=0;j<3;j++)b.ell([px+dir*.15+(j-1)*.12,ph-.08,pz+.08+(j-1)*.05],[.09,.13,.09],P.orange,8);
  for(let j=0;j<2;j++)b.ell([px+dir*.15+(j-.5)*.22,ph+.06,pz-.18],[.055,.13,.055],P.darkWood,6);
 };
 palm(x-2.0,z-.15,3.4,1);palm(x+2.05,z+.1,3.7,-1);
 for(let i=0;i<9;i++){
  const a=i*TAU/9,r=2.0;
  b.ell([x+Math.cos(a)*r,.1,z+Math.sin(a)*r*.55],[.14,.07,.14],i%3===0?P.lampPink:i%2?P.blossom:P.blossomLight,7);
  b.rod([x+Math.cos(a)*r,.06,z+Math.sin(a)*r*.55],[x+Math.cos(a)*r-.05,.35,z+Math.sin(a)*r*.55],.012,P.green,4);
  b.ell([x+Math.cos(a)*r-.05,.38,z+Math.sin(a)*r*.55],[.07,.05,.07],P.green,6);
 }
 const fx=x+.25,fz=z+.4;
 b.part(new T.CylinderGeometry(.32,.36,.16,14),P.lightStone,[fx,.18,fz]);
 b.part(new T.CylinderGeometry(.17,.22,.36,12),P.lightStone,[fx,.42,fz]);
 b.part(new T.CylinderGeometry(.27,.3,.08,14),P.lightStone,[fx,.62,fz]);
 b.part(new T.TorusGeometry(.28,.025,5,16),P.gold,[fx,.66,fz],[PI/2,0,0]);
 b.ell([fx,.65,fz],[.23,.02,.23],P.water,10);
 b.rod([fx,.66,fz],[fx,1.04,fz],.03,P.steel,5);
 b.ell([fx,1.07,fz],[.045,.055,.045],P.lampCyan,6);
 for(let i=0;i<4;i++){
  const a=i*PI/2+.4;
  b.pipe([[fx,.67,fz],[fx+Math.cos(a)*.1,.82,fz+Math.sin(a)*.1],[fx+Math.cos(a)*.2,.7,fz+Math.sin(a)*.2]],.018,P.water,5,4);
 }
 b.part(new T.CylinderGeometry(.11,.14,.28,10),P.wood,[fx-.15,.68,fz]);
 for(let i=0;i<3;i++)b.ell([fx-.15+(i-1)*.055,.8,z+.4],[.06,.09,.06],P.blossom,7);
 for(const [bx,bz,ry] of [[x-1.7,z+1.0,.4],[x+1.65,z+1.05,-.3]]){
  b.box([bx,.52,bz],[1.0,.07,.4],P.wood,[0,ry,0]);
  b.box([bx,.58,bz],[.9,.06,.34],P.silk,[0,ry,0]);
  b.box([bx-Math.sin(ry)*.19,.84,bz-Math.cos(ry)*.19],[1.0,.4,.06],P.wood,[.15,ry,0]);
  for(const s of [-1,1]){
   const lx=bx+Math.cos(ry)*s*.4,lz=bz-Math.sin(ry)*s*.4;
   b.rod([lx,.03,lz],[lx,.48,lz],.04,P.darkWood,5);
   b.rod([lx,.5,lz],[lx-Math.sin(ry)*.15,.78,lz-Math.cos(ry)*.15],.03,P.darkWood,5);
  }
 }
 for(const [lx,lz] of [[x-1.3,z+1.45],[x+1.3,z+1.45]]){
  b.part(new T.CylinderGeometry(.09,.11,.35,9),P.stone,[lx,.18,lz]);
  b.rod([lx,.3,lz],[lx,1.35,lz],.04,P.wood,5);
  b.part(new T.TorusGeometry(.1,.02,5,12),P.gold,[lx,1.32,lz],[PI/2,0,0]);
  b.ell([lx,1.44,lz],[.11,.13,.11],P.lamp,9);
  b.part(new T.ConeGeometry(.15,.12,8),P.deepRed,[lx,1.58,lz]);
 }
 for(let i=0;i<6;i++)b.ell([x-1.2+i*.45,.06,z+1.72-i%2*.12],[.32,.05,.22],P.lightStone,9);
 b.rod([x-2.3,0,z+1.6],[x-2.3,1.55,z+1.6],.04,P.wood,5);
 b.box([x-2.3,1.42,z+1.62],[.7,.42,.045],P.silk);
 b.ell([x-2.3,1.44,z+1.65],[.15,.13,.02],P.green,9);
 b.ell([x-2.21,1.44,z+1.66],[.07,.13,.02],P.leaf,7);b.ell([x-2.39,1.44,z+1.66],[.07,.13,.02],P.leaf,7);
 for(let i=0;i<3;i++)b.box([x-2.3,1.28-i*.08,z+1.65],[.44,.03,.012],P.darkWood);
 b.part(new T.CylinderGeometry(.2,.23,.4,12),P.sandDark,[x+1.9,.21,z-1.0]);
 b.part(new T.CylinderGeometry(.12,.16,.28,10),P.orange,[x+1.9,.54,z-1.0]);
 b.part(new T.TorusGeometry(.13,.025,5,14),P.orange,[x+1.9,.68,z-1.0],[PI/2,0,0]);
 b.part(new T.CylinderGeometry(.15,.18,.34,10),P.wood,[x-1.9,.18,z-.8]);
 b.ell([x-1.9,.36,z-.8],[.14,.02,.14],P.water,8);
 for(let i=0;i<4;i++)b.ell([x+1.5+i*.1,.24,z+.7+i%2*.1],[.12,.16,.12],i%2?P.stone:P.sandDark,8);
 b.box([x+.7,.08,z+1.25],[1.5,.04,.26],P.wood,[0,0,.1]);
 b.box([x+.7,.63,z+1.25],[.5,.05,.26],P.silk,[0,0,.1]);
 for(const dx of [-.15,.15])b.rod([x+.7+dx,.04,z+1.25],[x+.7+dx,.6,z+1.25],.025,P.wood,5);
 b.ell([x+1.0,.08,z+1.1],[.4,.05,.05],P.straw,8);
}));
 const names=['coast','bay','desert','sakura','wind','cloud','snow','bamboo','port','lava','aurora','orbit','pyramid'];
 const built=new Set();
 // Build one course kit on first use. All 13 merged sets together cost about
 // two seconds of cold geometry work; startup pays only for the shown course.
 function ensure(theme){
  if(built.has(theme))return fixtures[theme];
  const k=kits.get(theme);if(!k)return null;
  const b=sculptBody();
  for(const part of k.parts)part.build(b,P);
  const place=batch(b.finish(),paint,k.max);
  fixtures[theme]=place;batches.push(place);built.add(theme);
  return place;
 }
 function update(pos,at,orient,time,quality='balanced'){
  const theme=route.theme,dense=quality!=='fast';
  if(!fixtures[theme])ensure(theme);
  const row=(s,step,offset,draw,end=255,start=-32)=>{
   for(let j=Math.floor((pos-start-offset)/step);j*step+offset-pos<end;j++){
    if(!dense&&(j&1))continue;
    if(quality==='balanced'&&j%6===5)continue;
    const u=j*step+offset-pos;if(u<start)continue;
    draw(u,j,.5+.5*Math.sin(j*23.715+s*1.6+route.seed),s);
   }
  };
  const faceRoad=s=>s>0?PI:0;
  if(theme==='coast'){
   row(-1,112,64,(u,j,k)=>{
    const v=u+4*k,sc=.92+.22*k;
    fixtures.coast(at(v)-16.4-1.2*k,-.25,-v,orient(v)+.12*(k-.5),sc,sc,sc);
   });
  }else if(theme==='bay'){
   row(1,122,78,(u,j,k)=>{
    const v=u+4*k,sc=.92+.22*k;
    fixtures.bay(at(v)+23.5+1.5*k,-.24+.04*Math.sin(time*1.1+j),-v,orient(v)+.1*(k-.5),sc,sc,sc,0,.035*Math.sin(time*.9+j));
   });
  }else if(theme==='desert'){
   row(1,116,56,(u,j,k)=>{
    const v=u+4*k,sc=.9+.2*k;
    fixtures.desert(at(v)+19.6+1.6*k,.119,-v,orient(v)+PI+.12*(k-.5),sc,sc,sc);
   });
  }else if(theme==='sakura'){
   for(const s of [-1,1])row(s,150,s<0?52:112,(u,j,k)=>{
    const v=u+4*k,sc=.84+.18*k;
    // the right bank is the sakura river: seat its riverside pagodas on the waterline
    fixtures.sakura(at(v)+s*(20.4+1.4*k+s*1.1),s>0?-.23:.119,-v,orient(v)+faceRoad(s)-s*.08*(k-.5),sc,sc,sc);
   });
  }else if(theme==='wind'){
   for(const s of [-1,1])row(s,132,s<0?45:96,(u,j,k)=>{
    const v=u+4*k,sc=.9+.18*k;
    fixtures.wind(at(v)+s*(31+2*k),.119,-v,orient(v)+faceRoad(s)+.08*(k-.5),sc,sc,sc);
   });
  }else if(theme==='cloud'){
   row(-1,138,68,(u,j,k)=>{
    const v=u+4*k,sc=.96+.2*k;
    fixtures.cloud(at(v)-31-2*k,.119,-v,orient(v)+.06*(k-.5),sc,sc,sc);
   });
  }else if(theme==='snow'){
   for(const s of [-1,1])row(s,148,s<0?63:118,(u,j,k)=>{
    const v=u+4*k,sc=.9+.18*k;
    fixtures.snow(at(v)+s*(29.5+2.5*k),.119,-v,orient(v)+faceRoad(s)+.06*(k-.5),sc,sc,sc);
   });
  }else if(theme==='bamboo'){
   row(-1,122,48,(u,j,k)=>{
    const v=u+4*k,sc=.92+.16*k;
    fixtures.bamboo(at(v)-21.0-1.2*k,-.23+.025*Math.sin(time*.9+j),-v,orient(v)+.05*(k-.5),sc,sc,sc);
   });
  }else if(theme==='port'){
   row(1,142,76,(u,j,k)=>{
    const v=u+4*k,sc=.94+.2*k;
    fixtures.port(at(v)+24+2*k,-.23+.04*Math.sin(time*1.2+j),-v,orient(v)+.06*(k-.5),sc,sc,sc,0,.025*Math.sin(time*.8+j));
   });
  }else if(theme==='lava'){
   for(const s of [-1,1])row(s,134,s<0?44:100,(u,j,k)=>{
    const v=u+4*k,sc=.9+.2*k;
    fixtures.lava(at(v)+s*(30+2.5*k),.119,-v,orient(v)+faceRoad(s)+.2*(k-.5),sc,sc,sc);
   });
  }else if(theme==='aurora'){
   for(const s of [-1,1])row(s,142,s<0?54:110,(u,j,k)=>{
    const v=u+4*k,sc=.9+.2*k;
    fixtures.aurora(at(v)+s*(30+2.5*k),.119,-v,orient(v)+faceRoad(s)+.16*(k-.5),sc,sc,sc);
   });
  }else if(theme==='orbit'){
   row(0,128,42,(u,j,k)=>{
    const v=u+3*k,sc=.94+.1*k;
    // The seven-part orbital district is built around local x=0; anchor it
    // outside the right city frontage so no shop, bus bay or hub lands in a lane.
    fixtures.orbit(at(v)+34,.119,-v,orient(v),sc,sc,sc);
   });
  }else if(theme==='pyramid'){
   row(0,146,64,(u,j,k)=>{
    const v=u+3*k;if(route.pyramids?.some(e=>pos+v>e.start-8&&pos+v<e.launch+132))return;
    const sc=.93+.12*k;
    // Keep the temple, oasis and bazaar compound on the right desert strip,
    // beyond the regular colonnade rows at x ~ 12..18; land it at ground level.
    fixtures.pyramid(at(v)+41,.119,-v,orient(v),sc,sc,sc);
   },240);
  }
 }
 return {themes:names,fixtures,batches,update,ensure,built,kits:[...kits.values()]};
}
