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
const tracks=[];
const turnScale=.00362;
function addCircuit(name,theme,tier,km,tag,seed,sky,mount,water,lamp,bends,night=false){
 const colours=s=>s.split(' ').map(hex=>'#'+hex);
 const skySet=colours(sky);
 tracks.push({name,theme,tier,km,tag,seed,grade:['入门','进阶','挑战'][tier],sky:skySet,mount:colours(mount),water:colours(water),lamp:'#'+lamp,bends,night,sun:night?['#ffffff','#dbffff','#89eaff']:['#ffffea','#fff4bc',skySet[4]]});
}
// The scenery script uses the original survey stations. Physics, gates
// and the navigation system all use race metres.
const PORT_SCALE=1.25,PORT_LENGTH=3600*PORT_SCALE;
const station=x=>x*PORT_SCALE;
const portCorners=[
 [385,562,90,38],
 [612,700,-44,20],[716,892,88,32],[908,996,-44,20],
 [1024,1092,26,17],[1100,1168,-26,17],
 [1208,1428,148,48],[1472,1628,-64.751350765,32],
 [1656,1724,24,16],[1736,1860,-48,24],[1872,1940,24,16],
 [1964,2056,48,20],[2068,2244,-96,34],[2256,2348,48,20],
 [2396,2584,104.858663302,36],
 [2846,2974,56,28],[2986,3080,-39,20],[3094,3218,53,23],
 [3230,3322,-32,19],[3334,3454,43.892687463,24]
];
addCircuit('星港不夜城','starport',1,PORT_LENGTH/1000,'城市夜赛',2941,
 '11144d 283286 3471be 986fb9 ff9c87','484e96 233966 19123a','1574bb 153588 090e3c','6efaff',
 portCorners.map(([a,b,deg,ramp])=>[station(a),station(b),deg*PI/(180*turnScale*station(b-a-ramp)),station(ramp)]),true);
const starport=tracks[tracks.length-1];
Object.assign(starport,{
 biome:14,weather:['night'],
 districts:[[0,'星港大道'],[358,'摩天轮湾'],[675,'云顶高架'],[1017,'星海隧道'],
  [1320,'滨海回旋'],[1620,'凌波大桥'],[1950,'流光广场'],[2310,'云端匝道'],
  [2580,'极光之门'],[2870,'灯市长街'],[3427,'终点看台']],
 pickups:[[103,1],[713,0],[877,2],[1035,1],[1470,0],[1914,2],[2070,2],[2235,0],[2830,1],[3225,0],[3500,2]],
 shortcuts:[
  createFork(612,996,1,334.5596,'云顶天桥',28,148,136,
    {lip:166,span:68,min:180,drop:4,flare:1.8,base:60},[[50,138,46,60],[290,359,59,46]]),
  createFork(1964,2348,-1,326.9785,'水岸栈道',26,154,133,
    {lip:178,span:48,min:155,drop:.8,flare:1.8,base:0},[[48,132,9,0],[132,278,0,0],[278,415,2,9]])
 ]
});
for(const list of [starport.pickups,starport.districts])for(const row of list)row[0]=station(row[0]);
// Curved approaches meet straight, parallel lips. Distance is measured on
// the deck, so launch speed and flight range use the same metre scale.
function createFork(a,b,side,span,name,width,entry,exit,gap,grades){
 const chord=station(span),n=Math.ceil(chord),path=[],ds=chord/n;
 let length=0;
 for(let i=0;i<=n;i++){
  const u=i*ds,back=u>chord-exit,run=back?exit:entry;
  const l=back?chord-u:u,t=Math.min(l/run,1)*PI;
  const delta=side*width*.5;
  const x=delta*(1-Math.cos(t));
  const slope=delta*PI/run*Math.sin(t)*(back?-1:1);
  const accel=delta*(PI/run)**2*Math.cos(t)*clamp(Math.min(l,run-l)/12,0,1);
  if(i)length+=Math.hypot(ds,x-path[i-1].x);
  path.push({x,u,h:Math.atan(slope),d:length,turn:accel/(1+slope*slope)**1.5/turnScale});
 }
 gap.far=gap.lip+gap.span;
 gap.duration=gap.span*3.6/gap.min;
 gap.gravity=20;
 gap.up=.5*gap.gravity*gap.duration-gap.drop/gap.duration;
 gap.rise=gap.up*3.6/gap.min*14;
 gap.landing=gap.base+gap.rise-gap.drop;
 // Keep the receiver at the airborne landing height until the surveyed
 // profile starts again. Without this bridge, the deck fell back to the
 // zero-height fallback between the far lip and the next grade row.
 const nextGrade=grades.find(row=>row[0]>=gap.far);
 gap.receiverEnd=nextGrade?.[0]??gap.far;
 if(nextGrade)nextGrade[2]=gap.landing;
 return {start:station(a),end:station(b),side,name,path,length,grades,gap};
}
function forkPose(b,d,out={}){
 const pts=b.path;
 let i=0,j=pts.length-1;
 while(j-i>1){const mid=(i+j)>>1;if(pts[mid].d<=d)i=mid;else j=mid}
 const a=pts[i],c=pts[j],f=clamp((d-a.d)/(c.d-a.d),0,1);
 out.x=mix(a.x,c.x,f);out.u=mix(a.u,c.u,f);out.h=mix(a.h,c.h,f);out.turn=mix(a.turn,c.turn,f);
 return out;
}
const forkSavings=b=>Math.round(b.end-b.start-b.length);
const portLap=z=>Math.floor(z/PORT_LENGTH);
const FORK_LEAD=185,FORK_LANE=1.35,FORK_GRACE=18;
// A driver can still choose the green lane while the roads share pavement.
// Keep the main route as the default if the wheel stays centred.
function gateChoice(b,r,d){
 if(d<=0&&linedUp(b,r.x))return true;
 if(r.rival||d>FORK_GRACE||r.drifting||r.brake||r.jumping)return false;
 const toward=(Number(keys.right)-Number(keys.left))*b.side;
 return toward>.22&&r.steer*b.side>.18&&r.x*b.side>-.32;
}
function easeFork(t){
 t=clamp(t,0,1);
 return t*t*(3-2*t);
}
// Keep the lens moving continuously across both exits, including the
// main road. Open it a little again as the two streams meet.
function forkView(r){
 if(!r)return null;
 const b=r.shortcut||route.shortcuts?.find(b=>r.z>=b.start-FORK_LEAD&&r.z<b.end+65);
 if(!b)return null;
 const d=r.z-b.start,remaining=b.end-r.z;
 const entry=easeFork(d<0?(FORK_LEAD+d)/130:1-d/130);
 const merge=.46*easeFork(remaining>0?1-remaining/95:1+remaining/65);
 // Light up only on the green lane or once committed. Steering intent
 // alone can disappear before crossing the gate when the driver lets go.
 return {b,strength:entry+merge,approach:d<0,aligned:!!r.shortcut||linedUp(b,r.x)};
}
const portMetres=z=>((z%PORT_LENGTH)+PORT_LENGTH)%PORT_LENGTH;
// Keep race progress in main-line metres, even on the shorter deck. The
// mouths retain a 1:1 scale so merging and reversing don't jump the car.
function scaleFork(d,from,to){
 const mouth=40;
 if(d<=mouth)return d;
 if(d>=from-mouth)return to-(from-d);
 return mouth+(d-mouth)*(to-2*mouth)/(from-2*mouth);
}
const deckDistance=(b,z)=>scaleFork(z-b.start,b.end-b.start,b.length);
const deckProgress=(b,d)=>b.start+scaleFork(d,b.length,b.end-b.start);
// At either mouth the two ribbons initially share asphalt. Tabulate their
// lateral separation at 1 m intervals using each path's tangent. The table
// is shared by all three laps and by physics, radar and AI.
const MOUTH=40;
for(const b of starport.shortcuts){
 b.offsets=[1,-1].map(sign=>{
  const offsets=[0],start=sign>0?b.start:b.end;
  let heading=0,mainX=0;
  for(let d=1;d<=MOUTH;d++){
   const step=sign*turnScale*curve(start+sign*(d-.5),starport.bends);
   mainX+=sign*Math.sin(heading+step*.5);heading+=step;
   offsets.push(forkPose(b,sign>0?d:b.length-d).x-mainX);
  }
  return offsets;
 });
}
function mouthOffset(v){
 const b=v.shortcut;
 if(!b)return 0;
 const ahead=v.z-b.start,behind=b.end-v.z;
 const d=clamp(Math.min(ahead,behind),0,MOUTH);
 const values=b.offsets[+(behind<ahead)],i=Math.min(MOUTH-1,Math.floor(d));
 return mix(values[i],values[i+1],d-i);
}
const linedUp=(b,x)=>b.side*x>=FORK_LANE;
function driverCurve(r,z=r.z){
 if(r.shortcut&&z<r.shortcut.end)return forkPose(r.shortcut,deckDistance(r.shortcut,z)).turn;
 // Do not arm an early main-road drift while lined up with a bypass.
 if(z>r.z&&route.shortcuts?.some(b=>r.z<b.start&&z>=b.start&&linedUp(b,r.x)))return 0;
 return curve(z);
}
// The reference plane between the two cut faces is used only to measure
// vehicle height. There is no mesh or tyre contact in this interval.
function deckElevation(b,d,slope=false){
 const g=b.gap;
 if(d<g.lip-28)return gradeAt(b.grades,d,slope)+(slope?0:.055);
 if(d<g.lip){
  const t=(d-g.lip+28)/28;
  return slope?g.rise*t/14:g.base+g.rise*t*t+.055;
 }
 if(d>=g.far){
  if(d<g.receiverEnd)return slope?0:g.landing+.055;
  return gradeAt(b.grades,d,slope)+(slope?0:.055);
 }
 return slope?-g.drop/g.span:g.base+g.rise-g.drop*(d-g.lip)/g.span+.055;
}
// One width profile drives the visible deck, physical rails and landing test.
// A little shoulder on the approach, then a broad receiver that tapers only
// after even a double-boosted car has landed.
const BRIDGE_CENTRE=3.82,BOOST_STRIP=72;
function deckExtra(b,d){
 const g=b.gap;
 if(d<g.far){
  // Open a short bell mouth to clear the end of the divider as a late
  // entrant changes lanes at nitro speed, then blend into the run-up.
  const mouth=1.22*easeFork((d-16)/26)*(1-easeFork((d-45)/37));
  return mouth+.68*easeFork((d-36)/42);
 }
 return g.flare*(1-easeFork((d-g.far-52)/66));
}
function deckHalf(b,d){return BRIDGE_CENTRE+deckExtra(b,d)}
const driverHeight=r=>r.shortcut?deckElevation(r.shortcut,deckDistance(r.shortcut,r.z)):skyHeight(r.z);
const driverSlope=r=>r.shortcut?deckElevation(r.shortcut,deckDistance(r.shortcut,r.z),true):skySlope(r.z);
function portLookAhead(r,metres){
 const b=r.shortcut;
 if(!b)return portElevation(r.z+metres)-portElevation(r.z);
 const d=deckDistance(b,r.z),next=d+metres;
 const height=next<b.length?deckElevation(b,next):portElevation(b.end+next-b.length);
 return height-deckElevation(b,d);
}
// Height and grade in the same coordinates as the road. Flat intervals
// include the grid and the two junctions at each end of the shortcuts.
const portGrades=[
 [336,596,0,46],[668,804,46,25],[804,940,25,46],
 [1008,1316,46,2],[1464,1632,2,9],
 [1640,1732,9,23],[1748,1852,23,6],[1868,1944,6,9],
 [2020,2156,9,30],[2156,2292,30,9],
 [2356,2580,9,52],[2616,2760,52,20],[2760,2860,20,41],
 [2860,3114,41,1],[3120,3256,1,16],[3264,3432,16,0]
];
function portElevation(distance,slope=false){
 return gradeAt(portGrades,portMetres(distance)/PORT_SCALE,slope)/(slope?PORT_SCALE:1);
}
function gradeAt(grades,z,slope){
 for(const [a,b,low,high] of grades){
  if(z<a)return slope?0:low;
  if(z<b){
   const t=(z-a)/(b-a);
   return slope?(high-low)*6*t*(1-t)/(b-a):mix(low,high,t*t*(3-2*t));
  }
 }
 return slope?0:grades[grades.length-1][3];
}
let track=0, route=tracks[0], state='home', race=null, W=1,H=1, menu=true;
const END=()=>route.km*1000;
// Bends are sorted and never overlap. Search by exit, including on reverse.
function bendIndex(z,bends=route.bends){
 let lo=0,hi=bends.length;
 while(lo<hi){const mid=(lo+hi)>>>1;if(bends[mid][1]<=z)lo=mid+1;else hi=mid}
 return lo;
}
function curve(s,bends=route.bends){
 const b=bends[bendIndex(s,bends)];
 if(!b||s<b[0])return 0;
 const ramp=b[3]||63;
 return b[2]*Math.min(1,(s-b[0])/ramp,(b[1]-s)/ramp);
}
function skyLift(z){return portElevation(z)}
function skyHeight(z){return portElevation(z)}
function skySlope(z){return portElevation(z,true)}
function courseKey(k){return /^(time|trial|split)/.test(k)?'marathon262.'+k:k}
function getStore(k,fallback){try{return localStorage.getItem('rush.'+courseKey(k))??fallback}catch{return fallback}}
function putStore(k,v){try{localStorage.setItem('rush.'+courseKey(k),String(v))}catch{}}
let best=[];
function timeText(s){let t=Math.floor(s*100+.00001),pad=n=>('0'+n).slice(-2);return pad(Math.floor(t/6000))+':'+pad(Math.floor(t/100)%60)+'.'+pad(t%100)}
function offscreen(w,h){const el=document.createElement('canvas');el.width=Math.ceil(w);el.height=Math.ceil(h);return el}
function grad(c,y1,y2,colors){const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function path(c,p,fill,stroke,width=1){const shape=new Path2D(p);if(fill){c.fillStyle=fill;c.fill(shape)}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(shape)}}
function poly(c,color,...points){c.beginPath();c.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.closePath();c.fillStyle=color;c.fill()}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function line(c,x1,y1,x2,y2,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function ellipse(c,x,y,w,h,fill){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=fill;c.fill()}
function glow(c,x,y,w,h,color){c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'transparent');rect(c,-1,-1,2,2,g);c.restore()}
