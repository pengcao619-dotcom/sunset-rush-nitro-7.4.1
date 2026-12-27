// Metres, local -X faces the street. The origin is the shop threshold.
// One instanced draw per architectural type, irrespective of road length.
const STREET_STEP=26, STREET_END=316;
const precincts={
 starport:[[3,4,5],0x3c3a77,0x324882,0xb8ccee,0x1d2055,0xff3679,1.6],
 coast:   [[0,1,2,3,0,5,1,2],0xeab188,0x83b6be,0xede3d5,0x396477,0xff9b4c,1],
 bay:     [[3,4,5,0,1,4,2,5],0x9b96b5,0x6395af,0xd9dae6,0x365199,0xff825f,1.35],
 desert:  [[6,2,0,6,2,8,6],0xbd6844,0xda995f,0xe9b88c,0x974735,0xffae53,.79],
 sakura:  [[7,0,2,7,1,7],0xb57875,0xe0a8a0,0xf7e4cd,0x66444a,0xe04951,.85],
 wind:    [[8,9,0,8,2,9],0xaa5239,0xcbc8a5,0xf9e8c7,0x477561,0xed633a,.8],
 cloud:   [[3,1,10,5,10,2],0xb3bdc8,0x8bc4cf,0xf0f2f3,0x334968,0xfa692d,1.05],
 snow:    [[9,8,0,9,8,1],0x8c6347,0x9e9e98,0xecf3ff,0x4e6278,0xe54836,.91],
 bamboo:  [[7,8,7,2,7,9],0xbb9674,0x668b86,0xeae1ca,0x224c49,0xd84524,.84],
 port:    [[10,4,11,3,10,11,5],0xd45946,0x488bb2,0xbaced4,0x304776,0xf5609b,1.08],
 lava:    [[11,6,10,2,11,6],0xb05339,0x895751,0xd4b19d,0x692e32,0xff6633,.95],
 aurora:  [[9,3,8,10,9,4],0x7298ac,0x398caa,0xe0eff8,0x336aa1,0x24edd2,.96],
 orbit:   [[4,5,3,1,4,11,5],0x8d94ab,0x8569a4,0xede0f8,0x514f95,0xfa6db4,1.48],
 pyramid: [[6,2,0,6,2,8,6],0xd9a15a,0xc78b4c,0xf3d39a,0x7c4a36,0xffb54c,.86]
};
// [width, depth, floors above retail, sign, wall material, exterior finish]
const cityPlans=[
 [18,11,3,0,2,0], [16,15,6,1,1,1], [21,12,2,2,2,2], [19,12,4,3,1,1],
 [15,15,10,4,1,1], [20,16,7,5,1,0], [17,11,2,6,2,0], [15,12,2,7,2,2],
 [18,11,1,8,2,0], [14,13,2,9,2,0], [21,14,2,10,1,2], [18,13,3,11,6,1]
];
const signs=['MARINA','HOTEL','CAFÉ  28','STUDIO','AERO','LUMEN','MOTEL','KAZE','MARKET','LODGE','TERMINAL','DOCK  9',
 '海 岸 公 馆','金 湾 酒 店','暮 光 咖 啡','ATELIER','GALERIE','VISTA','西 岸 旅 店','风 铃 茶 屋','山 野 食 堂','松 林 客 栈','SKYPORT','仓 库 9'];
function shopAtlas(){
 const tex=labelCanvas(1024,1536,(c,w,h)=>{
  rect(c,0,0,w,h,'#000');c.textAlign='center';c.textBaseline='middle';
  for(let i=0;i<signs.length;i++){
   const x=256+512*(i%2),y=64+128*(i>>1);
   c.font=(i%3===0?'italic 800 74px Georgia,serif':'bold 71px Arial,sans-serif');
   c.fillStyle='#fff';c.fillText(signs[i],x,y+1,437);
   if(i%3===1)for(let side of [-1,1])rect(c,x+side*211-6,y-6,12,12,'#e8e8e8');
   else if(i%3===2)rect(c,x-207,y+42,414,2,'#bdbdbd');
  }
 });tex.anisotropy=16;return tex;
}
function buildingGeo(id){
 const [w,d,levels,brand,wall,tint]=cityPlans[id];
 const h=4+levels*3.18,half=w*.5,b=new Bodywork();
 // A channel per local construction material, colourised per course in the shader.
 const paint=(kind=0,swatch=2,light=1)=>[light,light,light,swatch,kind];
 const concrete=paint(),metal=paint(0,3),shadow=paint(0,3,.43),trim=paint(0,tint),
       pane=paint(wall,tint),gold=paint(4,4),ivory=paint(4,2),wood=paint(9,0),base=paint(0,3,.68);
 const box=(x,y,z,dx,dy,dz,m)=>b.box([x,y,z],[dx,dy,dz],m);
 const prism=(x0,x1,y0,y1,z0,z1,m)=>box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,m);
 // Plinth, recessed lobby, stone piers and projecting entrance canopy.
 box(d*.5,.21,0,d+.78,.42,w+.46,base);
 box(d*.5+.32,2,0,d-.64,3.55,w-.26,paint(id===11?6:3,1));
 const bays=Math.round(w/4);
 for(let j=0;j<=bays;j++){
  const z=(j/bays-.5)*(w-.34);
  box(.22,2.05,z,.96,3.88,.42,id===7||id===9?wood:trim);
  box(.19,.49,z,1.02,.28,.52,concrete);
  if(j&&j!==bays)box(.62,1.7,z-(w-.34)/bays*.5,.12,2.95,.09,metal);
 }
 for(let s of [-1,1])for(let x=3.9;x<d;x+=4)box(x,1.96,s*(half-.19),.38,3.81,.51,trim);
 box(d*.5,3.93,0,d+.65,.35,w+.52,concrete);
 box(-.41,3.51,0,2.58,.27,w-.18,metal);
 box(-1.695,3.6,0,.09,.3,w-.2,trim);
 box(-1.71,3.47,0,.08,.071,w-.18,ivory);
  // Deep glazed door, separate pull bars and two steps leading up from the pavement.
 const entrance=(bays%2?0:-.5)*(w-.34)/bays;
 box(-.44,.123,entrance,1.96,.23,3.62,base);
 box(-.16,.315,entrance,1.62,.21,3.38,concrete);
 box(.43,1.78,entrance,.27,2.76,2.62,shadow);
 for(let s of [-1,1]){
  const z=entrance+s*.604;
  box(.258,1.76,z,.098,2.57,1.16,paint(3,1));
  box(.117,1.59,entrance+.145*s,.13,.71,.067,ivory);
  box(.295,1.81,entrance+1.31*s,.33,2.79,.067,trim);
 }
 // Downlights and a sloping fabric canopy over the café.
 for(let j=0;j<bays;j++)box(-.93,3.363,((j+.5)/bays-.5)*(w-.34),.18,.063,.31,ivory);
 if([2,6,7,8,9].includes(id)){
  const awning=id===9?wood:paint(5,0);
  b.box([-.99,3.248,-1.65],[2.37,.087,w-4.72],awning,[0,0,.235]);
  box(-2.138,2.884,-1.65,.095,.24,w-4.72,awning);
  for(let s of [-1,1])b.rod([.05,2.16,-1.65+s*(half-2.55)],[-2.12,2.99,-1.65+s*(half-2.55)],.035,metal,5);
 }
 const signZ=half-3.67;
 box(-1.67,3.72,signZ,.38,1.15,5.9,shadow);
 // Independent faces have correctly oriented lettering on both sides of the road.
 function lettering(cx,cy,cz,ux,uz,halfHeight){
  const n=b.p.length/3;for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   b.p.push(cx+(2*u-1)*ux,cy+(2*v-1)*halfHeight,cz+(2*u-1)*uz);
   b.data.push(...paint(10+brand,4));b.tex.push(u,v);
  }b.index.push(n,n+1,n+2,n,n+2,n+3);
 }
 lettering(-1.873,3.73,signZ,0,2.76,.52);
 for(let s of [-1,1]){
  box(3.53,3.08,s*(half+.13),6.4,1.33,.28,base);
  lettering(3.53,3.09,s*(half+.282),s*3.12,0,.617);
  box(3.53,2.41,s*(half+.17),6.47,.063,.34,gold);
 }
 // The upper floors, very different in section even in silhouette.
 const lower=id===5||id===4?3:id===1?2:levels;
 const split=4+lower*3.18;
 prism(0,d,4,split,-half,half,pane);
 if(lower<levels){
  const step=id===5?2.14:1.06;
  prism(step,d-.3,split,h,-half+1.29,half-1.29,paint(1,1));
  box(d*.5,split,0,d+.96,.41,w+.7,concrete);
  for(let s of [-1,1]){
   box(step+.18,(h+split)*.5,s*(half-1.37),.9,h-split,.71,concrete);
   box(step-.285,(h+split)*.5,s*(half-1.37),.057,h-split,.103,gold);
  }
  box(d*.52,h,0,d-step+.64,.48,w-1.75,metal);
  box(d*.52,h+.28,0,d-step+.66,.11,w-1.72,ivory);
 }else box(d*.5,h,0,d+.91,.46,w+.91,id===6?trim:concrete);
 if([0,2,5,6,8,9].includes(id)){
  // Walk-out balconies have actual projecting floors, parapets, posts and rails.
  for(let j=0;j<lower;j++){
   const y=4.15+3.18*j,span=w-(id===6?4.9:1.5);
   box(-.63,y,0,1.64,.21,span,concrete);
   box(-1.42,y+.52,0,.11,.87,span,paint(8,3));
   box(-1.45,y+.989,0,.117,.075,span+.04,metal);
   for(let k=-2;k<=2;k++)box(-1.44,y+.51,k*span*.247,.08,.96,.08,metal);
   for(let s of [-1,1])box(-.69,y+.56,s*(span*.5-.06),1.53,.99,.14,trim);
  }
  if(id===0||id===2)for(let s of [-1,1])box(-.21,(h+4)*.5,s*(half-.285),1.02,h-4,.58,concrete);
 }else if(id===7){
  for(let j=0;j<=levels;j++)box(d*.5,4+j*3.18,0,d+2.4,.27,w+1.2,wood);
  for(let i=-3;i<=3;i++)box(-.23,(h+4)*.5,i*(w-.45)/6,.56,h-4,.26,wood);
 }else if(id===3||id===10){
  for(let i=0;i<=7;i++)box(-.27,(h+4)*.5,(i/7-.5)*(w-.37),.78,h-3.94,.22,concrete);
  if(id===10)for(let j=0;j<3;j++)box(2.7+j*5.17,h+.62,0,3.99,1.12,w+.46,metal);
 }else if(id===11){
  for(let i=-2;i<=2;i++)box(-.19,(h+4)*.5,i*(w-.5)/4,.6,h-4,.46,metal);
  for(let j=0;j<=levels;j++)box(-.28,4+3.18*j,0,.51,.16,w,gold);
 }
 if([7,8,9].includes(id)){
  // Gables and an overhanging pitched roof with thickness, ridge and chimney.
  const rise=id===7?1.87:3.56,top=h+rise;
  for(let s of [-1,1]){
   const z=s*half;
   b.facet([[0,h,z],[d,h,z],[d/2,top,z]],trim);
   const len=Math.hypot(d*.5+1.03,rise),angle=-s*Math.atan2(rise,d*.5+1.03);
   b.box([d*.5+s*(d*.25+.515),h+rise*.5,0],[len,.32,w+1.47],paint(7,3),[0,0,angle]);
  }
  box(d*.5,top+.1,0,.5,.32,w+1.6,metal);
  box(d*.76,top-.38,-half*.58,.73,2.35,.87,wood);
 }else{
  // Staggered roof plant and elevator core create a second and third skyline.
  box(d*.57,h+.91,-w*.12,d*.46,1.8,w*.43,base);
  box(d*.57,h+1.85,-w*.12,d*.47,.125,w*.46,concrete);
  box(d*.23,h+.62,w*.22,2.32,1.26,2.18,paint(6,3));
  if(id===4||id===5){box(d*.5,h+3.27,0,.21,6.14,.21,metal);box(d*.5,h+6.4,0,.27,.3,.27,gold)}
 }
 if([0,1,3,4,6,11].includes(id)){
  // Double-sided blade sign, projecting perpendicular to the frontage.
  const z=-half+1.38;
  box(-1.19,6.84,z,2.42,3.85,.36,shadow);
  for(let s of [-1,1]){
   box(-1.26,6.85,z+s*.19,1.99,3.53,.05,gold);
   box(-1.26,6.85,z+s*.227,1.8,3.29,.04,metal);
   for(let j=-1;j<=1;j++)b.box([-1.29,6.8+j*.72,z+s*.26],[1.05,.27,.07],ivory,[0,0,-.32*s]);
  }
 }
 const g=b.finish();g.name='frontage-'+id;return g;
}
// One shared mask drives both the instanced buildings and their reflections.
// Right/left are relative to the driver; sparse districts open up between bends.
function builtLot(theme,side,j){
 const cell=(j%16+16)%16;
 switch(theme){
  case 'coast':return side===1&&[1,2,5,9,10,11].includes(cell);
  case 'bay':return side===-1&&![3,7,8,12].includes(cell);
  case 'bamboo':return side===1&&[0,1,4,5,6,10,13,14].includes(cell);
  case 'port':return side===-1&&[0,1,4,6,9,10,14].includes(cell);
  case 'orbit':{
   if(side>0){
    // Orbit's seven-part fixtures form a ~40 m district anchored 34 m off the
    // centreline every 128 m. Clear the right-hand city lots there so the hub
    // never intersects a shopfront or skyline tower.
    const z=j*STREET_STEP+14.6,hub=Math.round((z-43.5)/128)*128+43.5;
    if(Math.abs(z-hub)<32)return false;
   }
   return ![4,5,10,14].includes((cell+(side>0?3:0))%16);
  }
  case 'cloud':{
   if(side>=0)return false;
   // The cloud sculpt district sits on the left bank every 138 m. Keep the
   // left-hand city lots clear of that cluster instead of letting a tower
   // grow through its glass cabin or service tower.
   const z=j*STREET_STEP+8.4,hub=Math.round((z-70)/138)*138+70;
   if(Math.abs(z-hub)<28)return false;
   return [3,4,11].includes(cell);
  }
  default:return false;
 }
}
function lotPlan(r,side,j){
 const [types,,,,,,scale]=precincts[r.theme],R=rand((r.seed*193+Math.imul(j+14,3525319)+side*8561)>>>0);
 const block=(Math.floor(j/6)%4+4)%4;
 const id=({cloud:10,port:11,bamboo:7})[r.theme]??types[((j+(side===1?2:0)+block*3+Math.floor(R()*2))%types.length+types.length)%types.length];
 const [w,d,floors]=cityPlans[id],rural=['snow','wind','bamboo','sakura','desert'].includes(r.theme);
 const gap=rural?3.6:1.18;
 const x=11.65+gap*R()+(j%5===3?2:0),z=j*STREET_STEP+(side===1?14.6:8.4)+(R()-.5)*2.18;
 const sx=.89+.18*R(),sy=scale*(.9+.19*R()),sz=.9+.09*R();
 return {id,side,j,x,z,w:w*sz,d:d*sx,h:(4+floors*3.18)*sy,sx,sy,sz};
}
// A one-dimensional height field for each street side. Shading and reflections
// trace the same lot footprints as the meshes; no offscreen scene render needed.
function streetPlan(r){
 const extent=r.km*1000+800,n=4096,data=new Uint8Array(n*2*4),lots=[[],[]];
 for(let side of [-1,1]){
  const row=(side+1)/2;
  for(let j=-10;j*STREET_STEP<r.km*1000+490;j++){
   if(!builtLot(r.theme,side,j))continue;
   const lot=lotPlan(r,side,j);lots[row].push(lot);
   for(let i=Math.ceil((lot.z-lot.w*.5+260)*n/extent);i<(lot.z+lot.w*.5+260)*n/extent;i++){
    if(i<0||i>=n)continue;
    const k=(row*n+i)*4;data[k]=Math.min(255,Math.round(lot.h*4));data[k+1]=Math.round(lot.x*10);
    data[k+2]=25+((lot.id*113+j*41)&191);data[k+3]=255;
   }
  }
 }
 return {lots,data,extent,n};
}
function createCity(scene,U,batch){
 const label=shopAtlas(),unit=unif(V()),palette=[unit,...Array.from({length:4},()=>unif(V()))];
 const mat=shade(cityV,cityF,{...U,shopLetters:unif(label),stone:unit,glaze:palette[1],chalk:palette[2],slate:palette[3],neon:palette[4],snowCap:unif(0)});
 const rows=cityPlans.map((_,i)=>batch(buildingGeo(i),mat,36));
 const skyline=new Bodywork();
 skyline.box([0,.5,0],[1,1,1],[.84,.88,.92,1,1]);
 skyline.box([0,1.04,0],[.65,.1,.73],[.8,.8,.8,3,0]);
 skyline.box([0,1,0],[1.01,.009,1.01],[1,1,1,2,4]);
 const towers=batch(skyline.finish(),mat,26);
 let plan;
 function load(r){
  plan=streetPlan(r);
  const theme=precincts[r.theme];palette.forEach((u,i)=>u.value.set(...rgb(theme[1+i])));
  mat.uniforms.snowCap.value=+['snow','aurora'].includes(r.theme);
  U.fronts.value?.dispose();
  const tex=new T.DataTexture(plan.data,plan.n,2,T.RGBAFormat);
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;U.fronts.value=tex;U.extent.value=plan.extent;
 }
 function move(pos,at,orient){
  const tall=route.theme==='bay'||route.theme==='orbit';
  for(const row of plan.lots){
   let lo=0,hi=row.length;
   while(lo<hi){const m=(lo+hi)>>1;if(row[m].z<pos-27)lo=m+1;else hi=m}
   for(let i=lo;i<row.length;i++){
    const b=row[i],s=b.side,u=b.z-pos;if(u>STREET_END)break;if(u< -27)continue;
    const a=orient(u);
    rows[b.id](at(u)+s*b.x,.118,-u,a+(s<0?PI:0),b.sx,b.sy,b.sz);
    if(tall&&(b.j+(s>0?1:0))%2===0){
     const t=(b.id*11+Math.abs(b.j)*23+route.seed)%17;
     towers(at(u)+s*(42+1.4*t),0,-u+7,a,12+t*.7,24+t*2.7,16+t*.42);
    }
   }
  }
 }
 return {load,move};
}
