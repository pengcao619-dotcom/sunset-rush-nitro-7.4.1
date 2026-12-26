// Elements with a fixed id are created once by the shell. Cache successful
// lookups so the per-frame HUD code does not walk the DOM sixty times a second.
const domCache=Object.create(null);
const $=id=>{
 const hit=domCache[id];
 if(hit!==undefined)return hit;
 const el=document.getElementById(id);
 if(el)domCache[id]=el;
 return el;
};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t, PI=Math.PI, TAU=2*PI;
function rand(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
const tracks=[
 {name:'落日海岸',km:2.4,grade:'入门',seed:151,sky:['#201957','#6c3aa1','#d55e9a','#ff795f','#ffd383'],sun:['#fffac0','#ffdb40','#ff7852'],mount:['#db638b','#98447e','#492f67'],water:['#e56784','#673c85','#152250'],lamp:'#ffb54a',bends:[[250,505,.85],[610,870,-.78],[990,1290,.89],[1360,1590,-.76],[1700,1890,-.7],[1990,2250,.75]]},
 {name:'蓝湾夜航',km:3.2,grade:'进阶',seed:503,sky:['#080f35','#242268','#3c47a1','#777de1','#e593e9'],sun:['#ffffff','#c3fcff','#7fceff'],mount:['#686cc9','#464492','#222557'],water:['#8468ec','#3f51a4','#091840'],lamp:'#58faff',bends:[[180,475,-1],[545,790,1],[830,1010,-.96],[1090,1390,.84],[1510,1730,1.07],[1800,2100,-1.1],[2200,2450,-.8],[2500,2740,1],[2790,3050,-1]]},
 {name:'赤焰山脊',km:4.0,grade:'挑战',seed:952,sky:['#281848','#853456','#dc443e','#fb8f37','#ffdc84'],sun:['#ffffe0','#fff4a3','#ffa229'],mount:['#e86b4d','#a1414e','#512237'],water:['#bb4a37','#612440','#24132b'],lamp:'#ffc952',bends:[[200,410,1],[450,720,-1.1],[745,950,1.18],[1000,1270,1.03],[1310,1580,-1.18],[1680,1890,1.06],[1910,2130,-1.22],[2170,2340,.86],[2420,2670,-1.1],[2710,2930,1.16],[3000,3270,-1.1],[3300,3480,.95],[3510,3860,1.23]]}
];
// Keep the three legacy record IDs stable. Each bend is [entry m, exit m, signed curvature].
for(const [i,r] of tracks.entries())Object.assign(r,{tier:i,theme:['coast','bay','desert'][i],night:i===1,tag:['舒缓长弯','连续 S 弯','急弯穿山'][i]});
function addCircuit(name,theme,tier,km,tag,seed,sky,mount,water,lamp,bends,night=false){
 const colours=s=>s.split(' ').map(hex=>'#'+hex);
 const skySet=colours(sky);
 tracks.push({name,theme,tier,km,tag,seed,grade:['入门','进阶','挑战'][tier],sky:skySet,mount:colours(mount),water:colours(water),lamp:'#'+lamp,bends,night,sun:night?['#ffffff','#dbffff','#89eaff']:['#ffffea','#fff4bc',skySet[4]]});
}
addCircuit('樱花川堤','sakura',0,1.8,'漂移练习',316,'713f91 cb72a3 ffa4ad ffccc3 ffeac6','eb90a5 b76a95 643d72','fca2b2 93537e 38224c','ffc894',[[170,430,-.71],[560,860,.74],[945,1170,-.8],[1300,1580,.72]]);
addCircuit('风车牧场','wind',0,2.1,'高速直道',426,'1264af 228acb 4dbfe8 9de1ec fff6bf','85bbab 468e81 206065','cbdf71 699b48 1e5141','fddb6b',[[300,555,.69],[675,905,.73],[1240,1500,-.79],[1570,1790,.8]]);
addCircuit('云端空港','cloud',0,2.6,'双连弯',581,'313eaa 457be6 66b6ff b8dcff ffe3b6','9fb4ec 788acc 5860a4','fefbe9 aebde9 5b5ba8','5effee',[[190,455,.81],[515,745,-.77],[947,1220,-.8],[1310,1545,.87],[1800,2050,.78],[2120,2390,-.84]]);
addCircuit('雪松山谷','snow',1,2.8,'雪岭回旋',645,'245988 438cc5 7dbbe8 bedaf8 ffe6d5','95bbdc 638cbb 345880','fefeff abcce9 456294','81fbff',[[190,450,-.99],[515,755,-.87],[840,1080,1.02],[1140,1470,-1],[1620,1850,.89],[1930,2140,-.98],[2240,2590,1.07]]);
addCircuit('竹影水镇','bamboo',1,3.1,'左右折返',763,'12495b 217c89 66b3b1 b6daba fcf1bd','71a8a0 427b76 1d5055','a9e4cf 43887e 113844','ffae50',[[205,396,.87],[460,640,-.97],[765,1070,1.03],[1150,1380,-.93],[1440,1660,1.1],[1740,2010,-1],[2100,2320,-.99],[2450,2670,1],[2760,2950,-.86]]);
addCircuit('霓虹货港','port',1,3.5,'港口连弯',816,'060d2c 151653 443590 135a96 25c2bd','6456a6 323472 131737','139fba 19387a 08142b','ed68ff',[[215,535,1.02],[630,847,-.98],[980,1180,.91],[1230,1450,-.95],[1540,1810,1.12],[1990,2220,-.98],[2320,2600,-1.08],[2670,2870,.93],[2950,3140,-.96],[3180,3390,1.01]],true);
addCircuit('熔岩裂谷','lava',2,3.4,'短距急弯',945,'180f31 3e1939 97283e f75422 ffad44','bf3c27 762433 33132c','ff9029 f83e13 400d23','ff7624',[[174,381,-1.2],[416,630,1.24],[671,876,-1.22],[937,1120,1.16],[1190,1385,1.04],[1460,1680,-1.25],[1710,1940,1.18],[2060,2240,-1.14],[2280,2465,1.25],[2520,2740,-1.23],[2800,3040,-1.18],[3065,3280,1.16]],true);
addCircuit('极光冰原','aurora',2,4.2,'长弯接短弯',1013,'050828 101852 143773 087d86 6bf8ce','388796 1b567e 152755','66e9eb 2c7eb7 101e51','2cffe7',[[205,592,-1.13],[650,815,1.09],[843,1032,-1.17],[1090,1425,1.15],[1480,1690,1.21],[1785,2010,-1.19],[2060,2275,.98],[2320,2685,-1.17],[2770,2970,1.23],[3020,3250,-1.16],[3330,3670,1.16],[3720,3870,-1.2],[3900,4090,1.26]],true);
addCircuit('星环天城','orbit',2,4.8,'耐力挑战',1201,'090624 261341 56247e 9539a6 ec809f','af429a 5f347c 281a56','df60ad 4e256c 151344','a986ff',[[180,465,1.2],[502,675,-1.24],[740,930,1.17],[1015,1290,1.27],[1330,1530,-1.17],[1570,1760,1.29],[1815,2100,-1.21],[2180,2400,-1.14],[2450,2740,1.08],[2790,3000,-1.24],[3060,3250,1.2],[3310,3510,-1.16],[3560,3860,1.26],[3910,4160,-1.22],[4240,4430,1.16],[4460,4660,-1.22]],true);
// The pyramid course keeps a long straight in every lap. The skyway ramp climbs
// the outer face of a 140 m pyramid, crosses the top deck and glides back down.
addCircuit('金字塔','pyramid',2,2.8,'冲顶滑翔',1407,'2b1a4d 7a3f66 d97952 ffb35c ffe6a8','e0a05a b06b4a 6b3b3c','d8a45e 9b6a45 4a2b31','ffc45c',[[140,430,.92],[480,760,-.96],[810,1080,1.02],[1130,1390,-.9],[1880,2120,.94],[2170,2400,-.98],[2450,2660,.9]]);
// Keep the legacy route themes, then tile each distinct source layout into a
// 14.5 km marathon. Mirroring alternate sections keeps the skyline varied while
// preserving heading changes, quarter turns and the finish straight.
const turnScale=.00362,MARATHON_METRES=14500;
for(const t of tracks){
 const n=t.bends.length,pairs=t.km>=4?3:2,chosen=new Set();
 for(let i=0;i<pairs;i++){
  const lo=Math.floor(n*i/pairs),hi=Math.floor(n*(i+1)/pairs);
  const span=t.bends.slice(lo,hi).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];
  chosen.add(span);
 }
 const sourceBends=t.bends.flatMap(b=>{
  if(!chosen.has(b))return [b];
  const [a,z,v]=b,gap=Math.max(36,Math.min(54,(z-a)*.17)),length=(z-a-gap)/2,ramp=length*.18;
  const peak=Math.sign(v)*PI/(2*turnScale*(length-ramp));
  return [[a,a+length,peak,ramp],[z-length,z,-peak,ramp]];
 });
 const sourceLength=t.km*1000,laps=Math.max(1,Math.round(MARATHON_METRES/sourceLength));
 const lapLength=MARATHON_METRES/laps,stretch=lapLength/sourceLength;
 // Fit each repeated section within 16% of its original scale; no empty extension.
 if(stretch<.88||stretch>1.16)throw new RangeError(`${t.name}: marathon scale ${stretch} is too large`);
 t.sourceKm=t.km;t.laps=laps;t.km=MARATHON_METRES/1000;t.bends=[];
 for(let lap=0;lap<laps;lap++){
  const offset=lap*lapLength,mirror=lap%2?-1:1;
  for(const b of sourceBends){
   const [a,z,v,ramp]=b,start=offset+a*stretch,end=offset+z*stretch,width=z-a;
   if(Number.isFinite(ramp)){
    t.bends.push([start,end,mirror*v/stretch,ramp*stretch]);
   }else{
    // Legacy curves use a fixed 63 m ramp in curve(); retain that same ramp
    // and adjust signed curvature so their integrated turn angle is unchanged.
    const oldRamp=63,newWidth=width*stretch;
    if(newWidth<=2*oldRamp)throw new RangeError(`${t.name}: bend too short after fitting`);
    t.bends.push([start,end,mirror*v*(width-oldRamp)/(newWidth-oldRamp)]);
   }
  }
 }
}
// Five skyways across the 14.5 km pyramid course. Each event starts on the
// straight after source 1390 m. The road climbs the near face of a truncated
// pyramid (base half 144 m, top half 14 m, height 140 m) from start to rampEnd,
// runs flat across the 28 m top deck to launch, then glides 300 m back to the
// road before the next corner. The margins are 8.7 m and 40.7 m at launch 1551 m.
// Three energy rings wait along each glide: right, left, then the centre line,
// so the player can steer through them in the air for an extra nitrogen reward.
const PYRAMID_BASE=144,PYRAMID_TOP=14,PYRAMID_HEIGHT=140,PYRAMID_FLIGHT=300,PYRAMID_ROAD_HALF=10;
const PYRAMID_RINGS=[[.28,3.4],[.52,-3.4],[.76,0]];
const pyramidCourse=tracks.find(t=>t.name==='金字塔');
if(pyramidCourse){
 const lap=pyramidCourse.km*1000/pyramidCourse.laps,stretch=lap/(pyramidCourse.sourceKm*1000);
 pyramidCourse.pyramids=Array.from({length:pyramidCourse.laps},(_,k)=>{
  const launch=k*lap+1551*stretch,rampEnd=launch-PYRAMID_TOP*2,start=rampEnd-(PYRAMID_BASE-PYRAMID_TOP);
  const rings=PYRAMID_RINGS.map(([f,x])=>({z:launch+PYRAMID_FLIGHT*f,x}));
  return {start,rampEnd,launch,land:launch+PYRAMID_FLIGHT,height:PYRAMID_HEIGHT,base:PYRAMID_BASE,top:PYRAMID_TOP,rings};
 });
}
let track=0, route=tracks[0], state='home', race=null, W=1,H=1, menu=true;
const END=()=>route.km*1000;
// Bends are sorted and never overlap. Search by exit, including on reverse.
function bendIndex(z,bends=route.bends){
 let lo=0,hi=bends.length;
 while(lo<hi){const mid=(lo+hi)>>>1;if(bends[mid][1]<=z)lo=mid+1;else hi=mid}
 return lo;
}
function curve(s){
 const b=route.bends[bendIndex(s)];
 if(!b||s<b[0])return 0;
 const ramp=b[3]||63;
 return b[2]*Math.min(1,(s-b[0])/ramp,(b[1]-s)/ramp);
}
// Pyramid skyway: a ramp up the near outer face, a level top deck, then a
// ballistic glide arc. The pyramid itself is centered under the top deck.
function pyramidSpot(z){
 const list=route?.pyramids;if(!list)return null;
 for(let i=0;i<list.length;i++){const e=list[i];if(z<e.start)break;if(z<e.land)return e}
 return null;
}
function skyLift(z){
 const e=pyramidSpot(z);
 if(!e||z>=e.launch)return 0;
 if(z>=e.rampEnd)return e.height;
 return e.height*clamp((z-e.start)/(e.rampEnd-e.start),0,1);
}
function skyFlight(z,e=pyramidSpot(z)){
 if(!e||z<e.launch||z>=e.land)return 0;
 const t=clamp((z-e.launch)/(e.land-e.launch),0,1);
 return e.height*(1-t)*(1+.25*Math.sin(PI*t));
}
function skyHeight(z){
 const e=pyramidSpot(z);
 if(!e)return 0;
 return z<e.launch?skyLift(z):skyFlight(z,e);
}
function skySlope(z){
 const e=pyramidSpot(z);if(!e)return 0;
 if(z<e.rampEnd)return e.height/(e.rampEnd-e.start);
 if(z<e.launch)return 0;
 const t=clamp((z-e.launch)/(e.land-e.launch),0,1),d=e.height/(e.land-e.launch);
 return -d*((1+.25*Math.sin(PI*t))-(1-t)*.25*PI*Math.cos(PI*t));
}
function courseKey(k){return /^(time|trial|split)/.test(k)?'marathon262.'+k:k}
function getStore(k,fallback){try{return localStorage.getItem('rush.'+courseKey(k))??fallback}catch{return fallback}}
function putStore(k,v){try{localStorage.setItem('rush.'+courseKey(k),String(v))}catch{}}
let best=tracks.map((_,i)=>Number(getStore('time'+i,0))||0);
function timeText(s){let t=Math.floor(s*100+.00001),pad=n=>('0'+n).slice(-2);return pad(Math.floor(t/6000))+':'+pad(Math.floor(t/100)%60)+'.'+pad(t%100)}
function offscreen(w,h){const el=document.createElement('canvas');el.width=Math.ceil(w);el.height=Math.ceil(h);return el}
function grad(c,y1,y2,colors){const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function path(c,p,fill,stroke,width=1){const shape=new Path2D(p);if(fill){c.fillStyle=fill;c.fill(shape)}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(shape)}}
function poly(c,color,...points){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=color;c.fill()}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(c,x1,y1,x2,y2,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function ellipse(c,x,y,w,h,fill){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=fill;c.fill()}
function glow(c,x,y,w,h,color){c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(c,-1,-1,2,2,g);c.restore()}
