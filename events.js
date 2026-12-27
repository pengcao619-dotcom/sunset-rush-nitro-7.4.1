// Only the 4.5 km Starport Grand Prix is selectable.
function makeLoop(source){
  const repeat=items=>[0,1,2].flatMap(lap=>items.map(([s,...rest])=>[s+lap*PORT_LENGTH,...rest]));
  const bends=[0,1,2].flatMap(lap=>source.bends.map(([a,b,v,ramp])=>
   [a+lap*PORT_LENGTH,b+lap*PORT_LENGTH,v,ramp]));
  return {...source,km:PORT_LENGTH*3/1000,rounds:3,laps:3,lapLength:PORT_LENGTH,
   bends,pickups:repeat(source.pickups),
   shortcuts:[0,1,2].flatMap(i=>source.shortcuts.map(b=>({...b,
    start:b.start+i*PORT_LENGTH,end:b.end+i*PORT_LENGTH})))};
 }
const loopTracks=tracks.map(makeLoop);
const lapNumber=(course,z)=>course.rounds?clamp(Math.floor(z/course.lapLength)+1,1,course.rounds):1;
// Race positions use absolute distance. Traffic, camera and collisions use
// the shortest signed distance around the circuit, including backmarkers.
function roadGap(d){
 const lap=route.lapLength;
 return lap?d-Math.round(d/lap)*lap:d;
}
// A contact can push a car across the line. Interpolate the actual step
// displacement so lap splits, finish times and photo finishes agree.
function lineTime(time,dt,from,to,line){
 const fraction=to>from?clamp((line-from)/(to-from),0,1):1;
 return time-dt*(1-fraction);
}
function recordLap(r,from,dt){
 if(!route.rounds)return;
 const next=r.lapTimes.length+1;
 const line=next===route.rounds?END():next*route.lapLength;
 if(from>=line||r.z<line||next>route.rounds)return;
 const at=lineTime(r.time,dt,from,r.z,line);
 const split=at-r.lapStart;
 r.lapTimes.push(split);r.lapStart=at;
 if(r.lapTimes.length<route.rounds){
  const final=r.lapTimes.length===route.rounds-1;
  msg((final?'最后一圈':'第 '+(r.lapTimes.length+1)+' 圈')+'  ·  上圈 '+timeText(split),'#ffea86',1.75);
  sfx('chargedPlus');
 }
}

// Use the same corner allowances for the finish target and its moving
// marker. A dry/wet preference change must not change a saved event.
const pacePlans=new WeakMap(),launchAllowance=3.1;
function pacePlan(course){
 if(pacePlans.has(course))return pacePlans.get(course);
 const base=3.6/[184,196,207][course.tier??1],points=[{z:0,t:0}];
 let extra=0;
 for(const [a,b,bend] of course.bends){
  const cap=cornerSpeed([a,b,bend],course.tier??1,course.weather?.[0]==='rain'?.82:0);
  const cost=Math.max(0,3.6/(cap*1.13)-3.6/214)*(b-a)*.86;
  if(!cost)continue;
  if(a>points[points.length-1].z)points.push({z:a,t:base*a+extra});
  extra+=cost;points.push({z:b,t:base*b+extra});
 }
 const length=course.km*1000,duration=base*length+extra;
 if(length>points[points.length-1].z)points.push({z:length,t:duration});
 const plan={points,duration};
 pacePlans.set(course,plan);return plan;
}
function eventTarget(course,solo){
 if(!solo)return [1,3,5];
 const seconds=launchAllowance+pacePlan(course).duration;
 return [1,1.1,1.23].map(f=>Math.ceil(seconds*f));
}
const medalNames=['未获奖','铜牌','银牌','金牌'];
function medalFor(target,value){
 return value<=target[0]?3:value<=target[1]?2:value<=target[2]?1:0;
}
function goalText(target,solo){
 return solo?timeText(target[0]).slice(0,5)+' 内完赛':'第 1 名冲线';
}
function showGoal(r){
 const status=$('goalStatus');
 let label,winning=false;
 if(r.practice){label=r.practice.name;winning=true}
 else if(r.timeTrial){
  const delta=r.z-r.paceZ;
  winning=delta>=0&&r.time<=r.target[0];
  const mark=r.target.findIndex(t=>r.time<=t);
  if(mark<0)label='奖牌超时';
  else if(!r.departed||r.time<2)label='金牌 '+timeText(r.target[0]).slice(0,5);
  else if(mark>0)label=(mark===1?'银牌':'铜牌')+'余 '+Math.ceil(r.target[mark]-r.time)+'s';
  else label='金牌 '+(delta>=0?'快':'慢')+Math.round(Math.abs(delta))+' m';
 }else{
  let leader=-Infinity,finished=0;
  for(const v of r.cars)if(v.rival){
   leader=Math.max(leader,v.z);
   if(v.done)finished++;
  }
  winning=r.place===1;
  if(!r.departed||leader===-Infinity)label='目标 第 1 名';
  else if(finished){
   label=finished<3?'银牌 · 前 3 名':finished<5?'铜牌 · 前 5 名':'奖牌已决出';
   winning=r.place<=(finished<3?3:5);
  }else label=(winning?'领先 ':'距首位 ')+Math.round(Math.abs(r.z-leader))+' m';
 }
 writeHUD(status,label);
 const goal=$('goalLive'),key=winning?'ahead':'behind';
 if(goal.dataset.pace!==key)goal.dataset.pace=key;
}
function paceDistance(r){
 const {points,duration}=pacePlan(route),gold=r.target[0];
 if(r.time>=gold)return END();
 const a=Math.min(launchAllowance,gold/2);
 const elapsed=r.time<2*a?r.time*r.time/(4*a):r.time-a;
 const t=duration*elapsed/(gold-a);
 let i=r.paceIndex;
 while(i<points.length-2&&t>=points[i+1].t)i++;
 r.paceIndex=i;
 const start=points[i],end=points[i+1];
 return mix(start.z,end.z,(t-start.t)/(end.t-start.t));
}
const loopOutlines=new WeakMap();
function loopOutline(course){
 if(loopOutlines.has(course))return loopOutlines.get(course);
 const lap=course.lapLength||course.km*1000;
 const plan=RushMinimap.buildTrack({km:lap/1000,bends:course.bends.slice(0,course.bends.length/(course.rounds||1))});
 const b=plan.bounds,scale=Math.min(98/(b.maxX-b.minX),72/(b.maxY-b.minY));
 const project=i=>[(55+(plan.x[i]-(b.maxX+b.minX)/2)*scale).toFixed(1),(42+(plan.y[i]-(b.maxY+b.minY)/2)*scale).toFixed(1)];
 let d='M'+project(0);
 for(let i=7;i<plan.s.length;i+=7)d+='L'+project(i);
 const [x,y]=project(0);
 let links='',gaps='';
 for(const fork of course.shortcuts){
  if(fork.start>=lap)break;
  const start=RushMinimap.locate(plan,fork.start);
  const mid=forkPose(fork,fork.gap.lip+fork.gap.span/2);
  const px=start.x+mid.x*Math.cos(start.heading)+mid.u*Math.sin(start.heading);
  const py=start.y+mid.x*Math.sin(start.heading)-mid.u*Math.cos(start.heading);
  const gx=(55+(px-(b.maxX+b.minX)/2)*scale).toFixed(1),gy=(42+(py-(b.maxY+b.minY)/2)*scale).toFixed(1);
  gaps+='<path transform="translate('+gx+' '+gy+')" d="M0 -4.6L4 3H-4Z" fill="#ff9049" stroke="#161933" stroke-width="1.4"/>';
  for(let j=0;j<=28;j++){
   const t=forkPose(fork,j*fork.length/28);
   const x=start.x+t.x*Math.cos(start.heading)+t.u*Math.sin(start.heading);
   const y=start.y+t.x*Math.sin(start.heading)-t.u*Math.cos(start.heading);
   links+=(j?'L':'M')+(55+(x-(b.maxX+b.minX)/2)*scale).toFixed(1)+','+(42+(y-(b.maxY+b.minY)/2)*scale).toFixed(1);
  }
 }
 const bypass=links?'<path d="'+links+'" fill="none" stroke="#5dffc2" stroke-width="2.1"/>':'';
 const svg='<svg class="routeLine loopLine" viewBox="0 0 110 84" aria-hidden="true"><path d="'+d+'Z" fill="none" stroke="#07142e" stroke-width="7"/><path d="'+d+'Z" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linejoin="round"/>'+bypass+gaps+'<circle cx="'+x+'" cy="'+y+'" r="4" fill="#ffcf52" stroke="#141929" stroke-width="2"/></svg>';
 loopOutlines.set(course,svg);return svg;
}
