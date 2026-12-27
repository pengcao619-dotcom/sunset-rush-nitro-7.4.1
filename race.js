// All distances in metres, speed in km/h. Physics runs at a fixed step.
const lanes=[-4.18,0,4.18],TOP=214,BOOST=292,SPRINT=252;
const keys={forward:0,reverse:0,left:0,right:0,brake:false};
const DRIFT_READY=.46,DRIFT_PLUS=.9,DRIFT_ENTRY=.26,TRAIL_STEPS=48;
const NITRO_COST=25,NITRO_DURATION=1.35,NITRO_OPEN=.26,NITRO_CLOSE=.66,NITRO_EXTEND=.66,NITRO_TOP=312;
const PRECISION_OPEN=.42,PRECISION_CLOSE=.54,PRECISION_BONUS=.30;
// Half-extents include the mirrors, splitter and rear diffuser in gt.js.
// The rail centre is at 7.46 m. Allow for its foot, roll and road curvature.
const CAR_W=1.21,CAR_L=2.36,RAIL_EDGE=7.29,CHAIN_WINDOW=6;
// Timing window for a perfect launch and the maximum draft help at full lock.
const PERFECT_START=.30,PERFECT_HOLD=.24,DRAFT_TOP=15,AIR_BONUS=12;
const routeTier=()=>Number.isFinite(Number(route?.tier))?clamp(Number(route.tier),0,2):({入门:0,进阶:1,挑战:2}[route?.grade]??1);
const singlePlayer=()=>typeof timeTrial!=='undefined'&&timeTrial===true;
const tyreGrip=wet=>1-.155*wet;
const brakeGrip=wet=>1-.19*wet;
function newRace(solo=singlePlayer()){
 const R=rand(route.seed),cars=[],pads=[],tier=routeTier();
 // Snapshot the grid at launch. Changing the preference while paused only
 // affects the next race, and never adds cars to a time trial.
 const expert=!solo&&typeof drivePrefs!=='undefined'&&drivePrefs.opponents==='expert';
 if(!solo){
  // Grid position is independent of pace. A quick car in the midfield
  // has to find a way past the pack before it can fight for the lead.
  const startLanes=[0,2,1,0,2,1,0],baseTop=[166,174,181,187,193,199,206];
  const grid=[[1,0,3,5,2,6,4],[2,0,4,6,1,5,3],[2,0,5,3,6,1,4]][route.seed%3];
  for(let i=0;i<7;i++){
   const lane=startLanes[i],x=lanes[lane],driver=grid[i];
   const skill=expert?.76+driver*.04:(driver+3)/9;
   const top=expert?210+2*driver:baseTop[driver]+4;
   cars.push({rival:true,driver,aggressive:driver===2||driver===5||expert&&driver>=3,z:13+i*12,speed:0,accel:31+skill*15,top,x,lane,padIndex:0,
    color:[1,4,2,5,3,4,1][i],skill,lateral:0,planIn:i*.018+R()*.016,pace:0,line:0,
    jetLeft:0,jetReserve:2,jetCooldown:0,driveJet:0,sliding:0,slideCharge:0,slingshot:0,
    attack:0,attackWait:3+i*.33,...bridgeState(),jumpAge:0,jumpHeight:0,shortcutsTaken:[],savedMetres:0,shortcut:null,
    boosts:0,attacks:0,exits:0,refill:0,braking:false});
  }
  let lastLane=0;
  for(let z=171;z<(route.rounds?route.lapLength-125:END()*.69);){
   let lane=(lastLane+1+Math.floor(R()*2))%3;lastLane=lane;
   const top=94+R()*32;
   cars.push({rival:false,z,speed:top,top,accel:10,lane,x:lanes[lane],color:R()>.55?6:3});
   z+=132+R()*72+tier*12;
  }
 }
 for(let i=0,z=122;!route.pickups&&z<END()-95;i++){
  const bend=curve(z+24),lane=clamp(Math.round(1+bend*.62)+(i%3===0?Math.floor(R()*3)-1:0),0,2);
  pads.push({z,x:lanes[lane],taken:false});z+=195+R()*48+tier*8;
 }
 if(route.pickups)for(const [z,lane] of route.pickups)pads.push({z,x:lanes[lane],taken:false});
 for(const v of cars)Object.assign(v,{cool:0,kick:0,touchUntil:0,done:false,passedLap:-1,passing:false,dirty:false});
  return {x:0,z:0,time:0,ambience:0,departed:false,speed:0,peak:0,boostTime:0,cars,pads,frontTravel:0,rearTravel:0,steer:0,brake:false,charge:50,boost:false,sprint:false,sprintTime:0,fx:0,lock:0,recovery:0,impact:0,kick:0,safe:0,wall:0,place:solo?1:8,note:'',noteTime:0,noteColor:'#fff',countdown:2.4,showGo:0,timeTrial:solo,landAt:null,landX:0,landZ:0,
  expert,roadWet:roadMoisture(0,route),scrub:0,traffic:cars.slice(),contact:null,scrape:0,scrapeZ:0,bumped:false,chain:0,bestChain:0,chainLeft:0,
  ...newMoves(),target:eventTarget(route,solo),lapStart:0,lapTimes:[],paceZ:0,paceIndex:0,
  shortcut:null,shortcutsTaken:[],savedMetres:0,forkAt:0,forkYaw:0,
  throttle:0,cruise:false,brakeAmount:0,boostLeft:0,nitroHigh:false,nitroRequest:false,
  precisionJet:false,secondJets:0,perfectJets:0,
  draft:0,draftIn:false,launchAt:null,launchHeld:false,perfect:false,goAt:null,air:0,airHeight:0,
  jet:0,ignitedAt:-1,jetDistance:0,blast:0,nearMiss:0,nearFlash:0,
  serviceBrake:false,drifting:false,driftCharge:0,sprints:0,strongSprints:0,driftRunout:0,
  driftElapsed:0,driftTime:0,bestDrift:0,bestLink:0,
  driftSide:0,links:0,linkDistance:0,exitCharge:0,
  slip:0,slipRate:0,rearLoad:0,rearSteer:0,axleOffset:0,axleSpeed:0,turnHold:0,turnSign:0,lateral:0,heading:0,loose:0,follow:0,sideLoad:0,longLoad:0,
  trail:Array.from({length:TRAIL_STEPS},()=>({})),trailHead:0,trailCount:0};
}
function msg(s,color='#fff',d=.84){race.note=s;race.noteColor=color;race.noteTime=d}
// Ranking is in lap metres. Contacts, slipstream and radar use physical
// distances even for cars a lap apart on the same branch.
function splitRoad(v){
 const b=v.shortcut;
 return b&&v.z>b.start+MOUTH&&v.z<b.end-MOUTH?b.side:0;
}
function separated(a,b){
 if(a.bridge||b.bridge)return true;
 const l=splitRoad(a),r=splitRoad(b);
 return (l||r)&&a.shortcut?.side!==b.shortcut?.side;
}
function carGap(a,b){
 if(a.shortcut&&b.shortcut&&a.shortcut.side===b.shortcut.side)
  return deckDistance(b.shortcut,b.z)-deckDistance(a.shortcut,a.z);
 return roadGap(b.z-a.z);
}
function carAcross(a,b){
 return a.shortcut?.side===b.shortcut?.side?b.x-a.x:
  b.x-a.x+mouthOffset(b)-mouthOffset(a);
}
function advanceStarport(r,metres,dt=0){
 const from=r.z;
 if(!r.shortcut&&metres>0){
  const b=route.shortcuts.find(b=>from+metres>=b.start&&from<=b.start+(r.rival?0:FORK_GRACE));
  if(b&&gateChoice(b,r,from-b.start)){
   r.shortcut=b;
   if(!r.rival)r.forkYaw=0;
   // Preserve world position on a late choice. The split is still open.
   if(from>b.start){
    r.x-=mouthOffset(r);
    // Account for the diverging tangents as the late entrant changes
    // reference frames. Let the chase lens rotate over the next 25 m.
    const i=Math.floor(from-b.start),offsets=b.offsets[0];
    const yaw=Math.atan(offsets[i+1]-offsets[i]);
    r.heading-=yaw;
    r.forkYaw=yaw;r.forkAt=from;
   }
   if(r.rival){r.lane=b.side+1;r.planIn=0;r.attack=0}
   else{r.trailCount=0;msg(b.name+' · 近道','#61ffcf',1.1);sfx('pass')}
  }
 }
 const b=r.shortcut;
 if(!b){r.z+=metres;return}
 const old=deckDistance(b,from),g=b.gap;
 let next=old+metres;
 if(!r.bridge&&old>=g.far&&next<g.far){next=g.far;r.speed=Math.max(0,r.speed)}
 r.z=deckProgress(b,next);
 if(r.bridge){
  r.bridge.age+=dt;updateBridge(r,dt);return;
 }
 if(old<g.lip&&next>=g.lip){
  launchBridge(r,next-g.lip);updateBridge(r,0);return;
 }
 if(r.z<b.start||r.z>=b.end){
  r.shortcut=null;
  if(r.rival)r.planIn=0;else r.trailCount=0;
  if(r.z>=b.end&&!r.shortcutsTaken.includes(b)){
   const saved=b.end-b.start-b.length;
   r.shortcutsTaken.push(b);r.savedMetres+=saved;
   if(!r.rival)msg('近道汇入 · 少跑 '+Math.round(saved)+' m','#61ffcf',1.25);
  }
 }
}
// The choice, the run-up and the actual landing use the same panel.
// First show how to get in. Save the landing marker for the launch strip.
function showForkGuide(r,gate){
 const panel=$('forkGuide'),gauge=$('landingGauge');
 const b=gate?.b,inside=r.shortcut;
 const d=inside?deckDistance(inside,r.z):0;
 const show=!!(b&&guidanceOn()&&r.departed&&r.speed>0&&
  (gate.approach||inside&&(d<b.gap.lip||r.bridge&&!r.bridge.fall)));
 panel.hidden=!show;
 if(!show)return false;
 const g=b.gap,right=b.side>0,short=r.speed<g.min;
 const left=g.lip-d,aim=inside&&left<BOOST_STRIP,air=!!r.bridge;
 panel.dataset.side=right?'right':'left';
 panel.dataset.engaged=gate.aligned?'yes':'no';
 panel.dataset.phase=air?'air':inside?'deck':'fork';
 gauge.hidden=!aim;
 let headline=b.name+' · 省 '+forkSavings(b)+' m';
 let advice=gate.aligned?'已对准 · 松方向给油':right?'右近道 ↗　左主路':'↖ 左近道　右主路';
 let metres=Math.ceil((b.start-r.z)/5)*5+' m';
 let subline='距入口',risk=false;
 if(inside){
  headline=b.name+' · '+g.span+' m';
  metres=Math.max(1,Math.ceil(left))+' m';
  advice='松方向 · 保持油门';
  subline='距起跳';
  if(aim){
   const delta=landingAim(r,b,d);
   const predictedYaw=air?r.heading*Math.exp(-6*Math.max(0,r.bridge.duration-r.bridge.age)):0;
   const limit=landingRoom(b,g.far,predictedYaw);
   const off=Math.abs(delta)>limit;
   risk=short||off;
   const centre=Math.abs(delta)<PERFECT_LANDING;
   const span=deckHalf(b,g.far)*2;
   writeStyle($('landingNeedle'),'left',cssNumber(100*clamp(.5+delta/span,.01,.99),1)+'%');
   writeStyle($('landingSafe'),'width',cssNumber(200*Math.max(0,limit)/span,1)+'%');
   writeStyle($('landingCentre'),'width',cssNumber(200*PERFECT_LANDING/span,1)+'%');
   if(!short)advice=off?(delta>0?'← 向左修正':'向右修正 →'):centre?(keys.brake?'落点居中':'居中 · 落地加速'):'落点安全';
   else advice='保持油门 · 助推中';
   if(air){
    headline=short?'飞距不足':r.rollStart?'翻滚中':canRoll(r)?(typeof isPhoneMode==='function'&&isPhoneMode()?'点跃车翻滚':'按 F 翻滚'):'准备落地';
    metres=Math.max(0,r.bridge.duration-r.bridge.age).toFixed(1)+' s';
    subline='距落地';
    if(short)advice='起跳需 '+g.min+' km/h';
   }else{
    headline=short?'加速至 '+g.min+' km/h':left<28?'自动起跳':'断桥 '+g.span+' m';
    if(short&&(r.brake||!r.cruise&&!keys.forward))advice='保持油门通过助推带';
    risk=off||short&&left<25;
    if(short&&left<25&&r.charge>=NITRO_COST&&!r.boost&&!r.brake)advice='现在喷气';
   }
  }
 }
 panel.dataset.risk=risk?'yes':'no';
 writeHUD($('forkRoute'),headline);writeHUD($('forkLead'),metres);
 writeHUD($('forkLine'),advice);writeHUD($('forkSave'),subline);
 return true;
}
// Surface a conflicting arrival before the car becomes visible on the
// same strip. The two roads have different distances to the merge.
function mergeAlert(r,gate){
 if(!gate||r.timeTrial||r.speed<50||!guidanceOn())return '';
 const b=gate.b,left=r.shortcut?b.length-deckDistance(b,r.z):b.end-r.z;
 if(left<4||left>90)return '';
 const eta=left*3.6/r.speed;
 for(const v of r.cars){
  if(v.done||!!v.shortcut===!!r.shortcut||v.speed<25)continue;
  if(v.shortcut&&v.shortcut.side!==b.side)continue;
  const distance=v.shortcut?v.shortcut.length-deckDistance(v.shortcut,v.z):roadGap(b.end-v.z);
  if(distance<0||Math.abs(distance-v.speed*eta/3.6)>13)continue;
  const side=r.shortcut?-b.side:b.side;
  return (side>0?'右侧来车':'左侧来车')+' · '+Math.ceil(left/5)*5+' m 汇入';
 }
 return '';
}
function chargeN(amount){race.charge=Math.min(100,race.charge+amount)}
// Touch latches the gas on the first press, freeing that thumb for nitro.
// A press is consumed exactly once, even between two simulation ticks.
function touchAccelerate(){
 const r=race;
 if(keys.brake||r.speed<0)return;
 if(!r.cruise||!r.departed||r.speed<.5){
  r.cruise=true;
  if(state==='ready'){r.launchAt=r.countdown;r.launchHeld=true}
 }else r.nitroRequest=true;
}
function nitroWindow(r){
 const elapsed=NITRO_DURATION-r.boostLeft;
 return r.boostLeft>0&&!r.nitroHigh&&elapsed>=NITRO_OPEN&&elapsed<=NITRO_CLOSE;
}
function precisionWindow(elapsed){
 return elapsed>=PRECISION_OPEN&&elapsed<=PRECISION_CLOSE;
}
function updateNitro(r,dt){
 const requested=r.nitroRequest&&!r.bridge;
 // Judge the same instant that was displayed before this input tick.
 const elapsed=NITRO_DURATION-r.boostLeft,canShift=nitroWindow(r);
 r.nitroRequest=false;
 r.boostLeft=Math.max(0,r.boostLeft-dt);
 if(r.brake||r.drifting||r.lock||r.impact||r.scrape||r.speed<0){
  r.boostLeft=0;
 }else if(requested&&canShift&&r.charge>=NITRO_COST){
  r.charge-=NITRO_COST;r.boostLeft+=NITRO_EXTEND;r.nitroHigh=true;r.ignitedAt=r.ambience;
  r.secondJets++;r.precisionJet=precisionWindow(elapsed);
  if(r.precisionJet){
   r.perfectJets++;r.boostLeft+=PRECISION_BONUS;
   msg('完美二段  +0.30 秒','#ffccff',.95);
  }else msg('二段喷射！','#ffafef',.8);
  sfx('nitro');
 }else if(requested&&!r.boostLeft&&!r.boost){
  if(r.charge>=NITRO_COST){
   r.charge-=NITRO_COST;
   r.boostLeft=NITRO_DURATION;r.ignitedAt=r.ambience;
   r.sprintTime=0;sfx('nitro');
  }else msg('氮气不足一格','#b2e5ff',.68);
 }
 r.boost=r.boostLeft>0;
 if(r.boost)r.boostTime+=dt;
 else r.nitroHigh=r.precisionJet=false;
}
// Sparks are banked. Once earned, the tier is independent of steering,
// the instantaneous yaw angle and any correction made before release.
function slideTier(r){
 return !r.drifting?0:r.driftCharge>=DRIFT_PLUS?2:r.driftCharge>=DRIFT_READY?1:0;
}
function finishBrakeSlide(r){
 const tier=slideTier(r),links=r.links,held=r.driftCharge;
 r.drifting=false;
 r.turnHold=r.rearLoad=r.driftCharge=r.driftElapsed=r.driftRunout=r.links=r.linkDistance=0;
 // A short slide still recovers a proportional amount of nitro.
 const fuel=tier===2?25:8*Math.min(1,held/DRIFT_READY);
 const gain=Math.min(100-r.charge,fuel);
 chargeN(gain);
 if(!tier||r.speed<=0)return;
 r.exitCharge=tier;
 r.sprintTime=(tier===2?1.62:.84)+Math.min(links,2)*.14;
 r.sprint=true;r.sprints++;if(tier===2)r.strongSprints++;
 const label=(links?'连漂':'')+(tier===2?'强喷':'小喷');
 msg(label+(gain>=25?' · 氮气 +1 格':gain>=1?' · 氮气 +'+Math.floor(gain):'！'),tier===2?'#ffafe5':'#aaffff',.9);
 sfx('power');
}
function rivalGaps(r,v,lane){
 const x=lanes[lane],margin=2.72;
 let front=null,gap=Infinity,blocked=false;
 const check=u=>{
  if(u===v||u.done||u.air||Math.abs((u.jumpHeight||0)-v.jumpHeight)>1.6||separated(v,u))return;
  const d=carGap(v,u);
  if(d< -64||d>120)return;
  const crossing=u.rival&&u.lane===lane&&Math.abs(u.x-x)<4.4;
  // Reserve the player's projected path as well as their current lane.
  const across=u===r?r.lateral*.52+r.kick*.12:0;
  const otherX=v.x+carAcross(v,u);
  if(Math.abs(otherX-x)>=margin&&!crossing&&Math.abs(otherX+across-x)>=margin)return;
  if(d>0&&d<gap){front=u;gap=d}
  // Reserve room for a complete lane change, including a fast car coming from behind.
  const future=d+(u.speed-v.speed)/3.6*1.1;
  if(Math.min(d,future)<13&&Math.max(d,future)>-12)blocked=true;
 };
 check(r);
 for(const u of r.cars)check(u);
 return {front,gap,blocked};
}
function followingPace(info,v,brake){
 if(!info.front)return Infinity;
 const space=info.gap-(8+Math.max(0,v.speed)/3.6*.24);
 return space>=0?Math.sqrt(Math.max(0,info.front.speed)**2+7.2*brake*space):
  Math.max(0,info.front.speed+space*4);
}
// Drivers rotate strategies by corner and lap. A chosen route still
// requires a clear lane and physical alignment at the entrance.
function rivalLine(r,v){
 if(v.shortcut)return 1+v.shortcut.side;
 const fork=route.shortcuts.find(b=>b.start>v.z&&b.start-v.z<205);
 if(fork){
  const index=route.shortcuts.indexOf(fork);
  const wants=(v.driver*3+index*2)%7<(r.expert?6:4);
  return wants&&v.top+6>=fork.gap.min?1+fork.side:1;
 }
 const pad=r.pads[v.padIndex];
 if(pad&&pad.z>v.z&&pad.z-v.z<112&&v.jetReserve<2&&(r.expert||v.skill>.44))return 1+Math.round(pad.x/4.18);
 return null;
}
function planAttack(r,v){
 if(!v.aggressive||v.attackWait>0||v.shortcut||r.shortcut||v.jumpAge||r.jumping||v.speed<110||
    r.speed<88||r.impact||r.safe||Math.abs(driverCurve(v))>1.2||Math.abs(v.z-r.z)>12)return;
 const gap=carGap(v,r),side=Math.sign(r.x-v.x);
 // Squeeze a rival beside the door or take the inside line immediately
 // ahead. Every move is bounded by tyre grip and collision separation.
 if(gap< -7||gap>3.8||Math.abs(v.x-r.x)>5.8||Math.abs(v.x-r.x)<2.45||Math.abs(v.speed-r.speed)>38)return;
 if(r.cars.some(u=>u!==v&&u.attack>0))return;
 v.attack=gap< -3?.84:.68;
 v.attackX=clamp(r.x-side*(gap< -3?.8:1.58),-5.5,5.5);
 v.attackWait=r.expert?4.8:7.2;v.attacks++;
}
function planRival(r,v,tier){
 const brake=(66+v.skill*14+(r.expert?3:0))*brakeGrip(r.roadWet);
 const look=clamp(v.speed/3.6*(3.3+.65*r.roadWet),145,295),z=v.z;
 let ceiling=Infinity,aim=0,straight=Infinity;
 const goal=rivalLine(r,v);
 const first=bendIndex(v.shortcut?.end??z);
 if(v.shortcut){
  const turn=driverCurve(v,z+18);
  const left=v.shortcut.gap.lip-deckDistance(v.shortcut,z);
  aim=left<50&&left>0?-v.shortcut.side*.36:clamp(turn,-.68,.68);
  ceiling=clamp(289-35*Math.abs(turn),214,289);
 }
 for(let i=first;i<route.bends.length;i++){
  const section=route.bends[i],[start,end,bend,ramp=63]=section;
  if(start>z+look)break;
  if(route.shortcuts.some(b=>b.start===start&&z<start&&goal===b.side+1&&v.lane===goal))continue;
  const toApex=Math.max(0,start+ramp*.37-z);
  // The fastest drivers use most of the steering reserve at the apex.
  const corner=cornerSpeed(section,tier,r.roadWet)*mix(.84,r.expert?1.115:1.01,v.skill);
  // A short bend exit opens the throttle progressively before the straight.
  const exit=clamp(1-(end-z)/Math.min(ramp,48),0,1);
  if(end-z>12){
   ceiling=Math.min(ceiling,Math.sqrt(mix(corner,Math.max(corner,v.top),exit*exit)**2+7.2*brake*toApex));
   if(corner<v.top+14&&(!r.expert||end-z>27))straight=Math.min(straight,start-z);
  }
  if(i===first&&start-z<72){
   const entry=clamp((z-start)/Math.min(50,ramp),0,1);
   aim=Math.sign(bend)*mix(-.72,.85,entry)*(1-exit*.82);
  }
 }
 v.line=aim;
 let pace=Math.min(v.top,ceiling);
 let info=rivalGaps(r,v,v.lane),follow=followingPace(info,v,brake);
 // Look for an opening while there is still time to complete the move.
 // If both sides are occupied, use the actual braking envelope to follow.
 const opportunity=slot=>{
  if(!slot.front)return pace;
  const closing=Math.max(0,Math.min(pace,v.speed+15)-slot.front.speed)/3.6;
  const room=slot.gap-closing*(1.05+.44*v.skill);
  return Math.min(pace,followingPace(slot,v,brake),slot.front.speed+Math.max(0,room-12)*3);
 };
 const current=opportunity(info);
 const pad=r.pads[v.padIndex];
 const chase=pad&&v.jetReserve<2&&pad.z-z>v.speed/3.6*.85&&pad.z-z<115;
 if(goal!==null){
  if(!v.shortcut&&goal!==v.lane&&v.cool<=0){
   const lane=v.lane+Math.sign(goal-v.lane),slot=rivalGaps(r,v,lane);
   if(!slot.blocked&&opportunity(slot)>current-36){
    v.lane=lane;v.cool=.53;info=slot;follow=followingPace(slot,v,brake);
   }
  }
 }else if(v.cool<=0&&Math.abs(v.x-lanes[v.lane])<1.25&&(current<pace-5||chase)&&(v.speed>55||r.time>2)){
  let chosen=v.lane,best=current;
  for(let lane=Math.max(0,v.lane-1);lane<=Math.min(2,v.lane+1);lane++){
   if(lane===v.lane)continue;
   const option=rivalGaps(r,v,lane);
   const bonus=chase&&lanes[lane]===pad.x?12:0;
   const value=opportunity(option)+(lane-v.lane)*aim*3+bonus;
   if(!option.blocked&&value>best+7){chosen=lane;info=option;best=value}
  }
  if(chosen!==v.lane){
   v.lane=chosen;v.cool=1.15-.30*v.skill;follow=followingPace(info,v,brake);
  }
 }
 if(goal===null||goal===v.lane&&!v.shortcut)planAttack(r,v);
 if(info.front&&info.gap>6&&info.gap<36&&v.speed>105){
  pace+=Math.min(15,(36-info.gap)*.8);
  v.slingshot=Math.min(1,v.slingshot+.12);
 }else if(v.slingshot>.46&&info.gap>36&&straight>50){
  v.driveJet=Math.max(v.driveJet,.64);v.slingshot=0;
 }else v.slingshot*=.88;
 if(v.jetLeft&&(ceiling<v.speed+3||follow<v.speed-6))v.jetLeft=0;
 // Save the final charge for the run out of the last bend. A jet must
 // have room for both the acceleration and the next braking zone.
 const lastBend=route.bends[route.bends.length-1];
 const finishRun=!lastBend||z>lastBend[1]-12;
 const saveForFinish=!finishRun&&v.jetReserve===1&&END()-z<650;
 const runway=v.speed/3.6*(1.35+.42*v.skill)+Math.max(0,((v.speed+28)**2-175**2)/(7.2*brake));
 const clearToBoost=straight>runway*(r.expert?.76:1)&&ceiling>v.speed+9&&follow>v.speed+9;
 if(v.jetCooldown<=0&&v.jetReserve&&!saveForFinish&&v.speed>130&&v.speed>v.top-(r.expert?65:27)&&clearToBoost&&info.gap>(r.expert?45:58)&&z<END()-45){
  const double=v.jetReserve===2&&straight>220&&v.skill>.64;
  v.jetReserve-=double?2:1;v.boosts++;v.jetLeft=double?2.01:1.02+v.skill*.48;v.jetCooldown=(r.expert?3.6:4.2)-v.skill;
 }
 if(v.jetLeft)pace+=v.jetLeft>1.5?78:42+v.skill*21;
 if(v.driveJet>0)pace=Math.max(pace,v.driveJet>1?285:254);
 if(v.attack&&v.speed>r.speed&&carGap(v,r)<0)pace+=6;
 v.pace=Math.min(pace,follow,ceiling);
}
function moveOthers(r,dt){
 const tier=routeTier(),edge=RAIL_EDGE-CAR_W;
 for(const v of r.cars){
  v.prevGap=v.z-r.z;v.cool-=dt;
  if(v.done&&route.rounds)continue;
  if(v.bridge){
   v.jetLeft=Math.max(0,v.jetLeft-dt);v.driveJet=Math.max(0,v.driveJet-dt);
   v.lateral*=Math.exp(-AIR_DRAG*dt);v.x+=v.lateral*dt;
   advanceStarport(v,v.speed*dt/3.6,dt);continue;
  }
  v.x+=v.kick*dt;v.kick*=Math.exp(-4.8*dt);
  let target=v.top;
  if(v.rival){
   if(!v.done){
    v.attack=Math.max(0,v.attack-dt);v.attackWait-=dt;
    v.driveJet=Math.max(0,v.driveJet-dt);
    const turn=driverCurve(v);
    const slide=Math.abs(turn)>1.55&&v.speed>118&&!v.shortcut&&!v.jumpAge&&v.touchUntil<=r.time;
    v.sliding=mix(v.sliding,slide?Math.sign(turn)*.18:0,1-Math.exp(-dt*7));
    if(slide)v.slideCharge+=dt;
    else if(v.slideCharge){
     if(v.slideCharge>.72&&v.speed>94){
      v.driveJet=Math.max(v.driveJet,.78);v.exits++;v.planIn=0;
      v.refill+=Math.min(.72,v.slideCharge*.26);
     }
     v.slideCharge=0;
    }
    // Nitro comes from the line they drove. A long tow and clean exits
    // refill the same two-cell tank as pads, with no distance handouts.
    if(v.slingshot>.3)v.refill+=dt*.19;
    if(v.refill>=1){v.jetReserve=Math.min(2,v.jetReserve+1);v.refill--}
    v.jetLeft=Math.max(0,v.jetLeft-dt);v.jetCooldown-=dt;v.planIn-=dt;
    if(v.planIn<=0){planRival(r,v,tier);v.planIn=(r.expert?.09:.13)+.04*(1-v.skill)}
    target=slide?Math.min(v.pace,v.top*(r.expert?.98:.94)):v.pace;
    const aim=v.attack?v.attackX:lanes[v.lane]+v.line;
    const lateral=clamp((aim-v.x)*3.7,-5.1-v.skill,5.1+v.skill);
    const change=14*tyreGrip(r.roadWet)*dt;
    v.lateral+=clamp(lateral-v.lateral,-change,change);v.x+=v.lateral*dt;
   }else target=v.speed;
  }else if(!v.done)v.x+=clamp((lanes[v.lane]-v.x)*1.6,-1.6,1.6)*dt;
  v.braking=target<v.speed-6;
  v.speed+=clamp(target-v.speed,-(v.rival?83:65)*brakeGrip(r.roadWet)*dt,(v.accel+(v.jetLeft>0||v.driveJet>0?62:0))*dt);
  const metres=v.speed*dt/3.6;
  if(v.rival)advanceStarport(v,metres,dt);else v.z+=metres;
  if(!v.shortcut)v.x=clamp(v.x,-edge,edge);
  else if(!v.bridge){
   const extra=deckExtra(v.shortcut,deckDistance(v.shortcut,v.z));
   v.x=v.shortcut.side*clamp(v.x*v.shortcut.side,1.56-extra,edge+extra);
  }
  if(v.rival){
   // Pickups belong to each driver. Claiming one never removes the player's pad.
   const pad=r.pads[v.padIndex];
   if(pad&&v.z>=pad.z){
    if(!v.shortcut&&!v.jumpAge&&Math.abs(pad.x-v.x)<1.48)v.jetReserve=Math.min(2,v.jetReserve+1);
    v.padIndex++;
   }
  }
 }
}
// Timers gate audio and recoil only. Separation runs on every 90 Hz step,
// including slow traffic, a stopped player and the frames after a collision.
function hit(side,isWall,force=.85,end=0,x=side*CAR_W,z=end*CAR_L){
 const r=race,kind=isWall?'rail':end>0?'front':end<0?'rear':'side';
 r.cutSide=0;
 if(r.jumpAge)r.badLanding=true;
 r.chain=r.chainLeft=0;r.draft=0;r.draftIn=false;
 r.boost=r.nitroHigh=r.precisionJet=r.nitroRequest=r.sprint=false;r.boostLeft=r.sprintTime=r.rollJet=0;
 // Body contact changes the line. A held slide and the sparks already
 // earned survive it, including a glancing touch on an inside barrier.
 r.lock=Math.max(r.lock,.06+.27*force);
 r.steer*=1-.68*force;r.lateral*=.28;r.slipRate*=.32;
 r.kick=clamp(r.kick*.24-side*(end?2.4:7.8)*force,-8,8);
 if(r.safe>0&&r.impact>force)return;
 r.contact={kind,side,end,x:r.x+x,z:r.z+z,y:driverHeight(r)+.54,speed:r.speed,force,at:r.ambience};
 r.impact=force;r.safe=.52;
 const label=isWall?(force>.6?'撞上护栏':'擦过护栏'):end>0?'追尾':end<0?'后方撞击':force>.56?'侧面撞击':'车身剐蹭';
 msg(label,force>.6?'#ffad82':'#ffe299',.65);sfx('hit');
}
function sideLimit(v,side,reach){
 const b=v.shortcut;
 if(!b)return RAIL_EDGE-reach;
 const d=deckDistance(b,v.z);
 if(side===b.side)return RAIL_EDGE-reach+deckExtra(b,d);
 // The median is open at both junctions. Its end cannot catch a late
 // entrant while the two paths still share the same asphalt.
 const junction=d<b.length*.5?easeFork((d-24)/24):easeFork((b.length-d-16)/32);
 return mix(3.8,-.35-reach,junction)+deckExtra(b,d);
}
function containPlayer(r,reach,dt){
 const lo=-sideLimit(r,-1,reach),hi=sideLimit(r,1,reach);
 if(r.x>=lo&&r.x<=hi)return;
 const side=r.x<lo?-1:1;
 r.x=side<0?lo:hi;
 if(r.air)return;
 const speed=Math.abs(r.speed),into=Math.max(0,(r.lateral+r.axleSpeed+r.kick)*side);
 const offset=clamp(r.heading*side*12,-1.94,1.94);
 if(!r.wall&&speed>9){
  const force=clamp(.09+into*.081+speed*.00085,.14,1);
  // Grazing the paint is recoverable. Using the barrier to turn at speed
  // dissipates energy twice: impact, then a short loss of drive at the tyres.
  const severity=force*clamp((speed-65)/130,0,1);
  const loss=.08*force+.18*force*force+.60*severity*severity;
  r.speed*=1-Math.min(.59,loss);
  r.recovery=Math.max(r.recovery,1.68*severity);
  hit(side,true,force,0,side*reach,offset);
 }
 if(speed>9){
  r.wall=.55;r.scrape=side;r.scrapeZ=r.z+offset;
  r.rollJet=0;if(r.jumping)r.badLanding=true;
  r.chain=r.chainLeft=0;
  r.speed-=Math.sign(r.speed)*Math.min(speed,dt*(16+speed*.32+into*4.2));
 }
}
// Traffic follows the road axes. For the player's rotated rectangle test
// both road axes AND both car axes, including the tail on the outside of a drift.
// Return the smallest displacement along the road or across it.
function overlap(dx,dz,c,s,pad){
 const w=CAR_W*(1+c)+CAR_L*Math.abs(s)+pad;
 const l=CAR_L*(1+c)+CAR_W*Math.abs(s)+pad;
 let across=w-Math.abs(dx),along=l-Math.abs(dz);
 if(across<=0||along<=0)return null;
 if(s){
  const side=dx*c-dz*s,nose=dx*s+dz*c;
  const a=w-Math.abs(side),b=l-Math.abs(nose);
  if(a<=0||b<=0)return null;
  if(side*dx>0)across=Math.min(across,a/c);
  if(nose*dz>0)along=Math.min(along,b/c);
  if(nose*s*dx>0)across=Math.min(across,b/Math.abs(s));
  if(-side*s*dz>0)along=Math.min(along,a/Math.abs(s));
 }
 return across<along?{side:true,depth:across+.001}:{side:false,depth:along+.001};
}
function separateCars(a,b,contact,player,reach){
 const dx=carAcross(a,b),dz=carGap(a,b),side=Math.sign(dx)||1;
 const first=player&&b.touchUntil<=a.time;
 if(player){
  b.touchUntil=a.time+.38;b.dirty=true;
  a.bumped=true;
  a.chain=a.chainLeft=0;
 }
 for(const v of [a,b])if(v.rival){
  v.jetLeft=v.driveJet=v.attack=v.slideCharge=0;v.jetCooldown=Math.max(v.jetCooldown,1.05);v.planIn=0;
 }
 if(contact.side){
  // A car against a wall cannot absorb any more displacement on that side.
  const roomA=sideLimit(a,-side,reach)+side*a.x,roomB=sideLimit(b,side,CAR_W)-side*b.x;
  const push=clamp(contact.depth*.5,contact.depth-roomB,roomA);
  a.x-=side*push;b.x+=side*(contact.depth-push);
  if(first){
   const closing=Math.max(0,side*(a.lateral+a.kick-b.kick-(b.lateral||0)));
   const force=clamp(.14+.054*closing+Math.abs(a.speed-b.speed)*.003,.16,.92);
   b.kick=side*force*6.8;a.speed*=1-.15*force;b.speed*=1-.06*force;
   hit(side,false,force,0,side*(reach+CAR_W)*.5,clamp(dz*.5,-1.97,1.97));
  }
 }else{
  const sign=Math.sign(dz)||1;
  const front=sign>0?b:a,back=sign>0?a:b;
  const push=Math.min(back.z,contact.depth*.6);
  // Contact can move a racer across an entrance or exit. Use the same
  // distance conversion as a driven step, including the last metre.
  if(back.shortcut)advanceStarport(back,-push);else back.z-=push;
  if(route.shortcuts&&(front===race||front.rival))advanceStarport(front,contact.depth-push);
  else front.z+=contact.depth-push;
  const closing=Math.max(0,back.speed-front.speed);
  // A little restitution opens a gap on impact. Persistent contact only
  // cancels closing velocity, so holding the gas cannot cause repeated hits.
  const transfer=front===a?.34:.43;
  front.speed+=closing*transfer;
  back.speed=Math.max(0,back.speed-closing*(1-transfer+(first?.13:0)));
  if(first){
   const force=clamp(.14+closing/125,.16,1);
   const offset=clamp(dx*.5,-1,1);
   b.kick+=offset*force*3.4;
   hit(offset,false,force,sign,offset,roadGap(b.z-a.z)*.5);
  }
 }
}
function resolveContacts(r,dt){
 const c=Math.cos(r.heading),s=Math.sin(r.heading);
 const reach=CAR_W*c+CAR_L*Math.abs(s);
 r.scrape=0;r.bumped=false;if(!r.bridge)containPlayer(r,reach,dt);
 if(!r.cars.length)return;
 // Sweep in race order, preserving contacts across the start/finish seam.
 if(r.traffic.length!==r.cars.length)r.traffic=r.cars.slice();
 const cars=r.traffic;
 const flightHeight=r.jumpHeight;
 const pad=.035+Math.abs(driverCurve(r))*turnScale*6;
 for(let pass=0;pass<8;pass++){
  cars.sort((a,b)=>a.z-b.z);
  let touched=false;
  for(let i=0;i<cars.length;i++){
   const v=cars[i];
   if(route.rounds&&v.done)continue;
   for(let j=i+1;j<cars.length;j++){
    const u=cars[j],gap=carGap(v,u);
    if(!route.rounds&&gap>5.1)break;
    if(Math.abs(gap)>5.1||u.done||separated(v,u)||Math.abs((v.jumpHeight||0)-(u.jumpHeight||0))>1.6)continue;
    const o=overlap(carAcross(v,u),gap,1,0,.075);
    if(o){separateCars(v,u,o,false,CAR_W);touched=true}
   }
   if(separated(r,v))continue;
   const dz=carGap(r,v);
   if(Math.abs(dz)>5.4)continue;
   const dx=carAcross(r,v);
   if(Math.abs(dx)>4.1)continue;
   if(Math.abs(flightHeight-(v.jumpHeight||0))>1.6){
    if(r.jumpHeight&&Math.abs(dx)<2.25&&roadGap(v.prevGap)>0&&dz<=0&&v.vaultedOn!==r.jumps){
     v.vaultedOn=r.jumps;r.overCars++;
    }
    continue;
   }
   const o=overlap(dx,dz,c,s,pad);
   if(o){separateCars(r,v,o,true,reach);touched=true}
  }
  if(!touched)break;
 }
}
function awardPass(r,v,lap){
 v.passedLap=lap;v.passing=false;
 if(!v.rival){r.nearMiss++;r.nearFlash=.38}
 r.chain++;r.chainLeft=CHAIN_WINDOW;r.bestChain=Math.max(r.bestChain,r.chain);
 const bonus=r.chain%3===0?NITRO_COST:0,gain=(v.rival?11:6)+bonus;
 chargeN(gain);
 const label=bonus?'连超奖励 +1 格':(v.rival?'超越对手':'贴身超车')+'  氮气 +'+gain;
 msg(label,bonus?'#ffde75':'#9ff2ff',.94);sfx(bonus?'power':v.rival?'pass':'near');
}
function scoreTraffic(r,dt,prevZ,playerFinish){
 let place=1;
 for(const v of r.cars){
  if(!v.done&&v.z>=END()){
   v.done=true;
   v.finishedAt=lineTime(r.time,dt,prevZ+v.prevGap,v.z,END());
  }
  const gap=v.z-r.z,dx=Math.abs(carAcross(r,v));
  if(v.rival&&(v.done?v.finishedAt<=playerFinish:gap>0))place++;
  // Ranking uses total distance. Each full lap gained on the same car
  // allows one more clean pass, even when the two cars straddle the line.
  const lap=route.rounds?Math.round(-gap/route.lapLength):0;
  if(v.done||lap<=v.passedLap)continue;
  const dz=roadGap(gap);
  if(dz>6){v.passing=v.dirty=false;continue}
  if(r.air||r.jumpAge||r.bumped||r.scrape||separated(r,v)||v.jumpHeight>1.6)v.dirty=true;
  if(roadGap(v.prevGap)>0&&dz<=0)v.passing=!v.dirty&&r.speed>78&&(v.rival||dx<3.65);
  if(dz>0||v.dirty)v.passing=false;
  if(v.passing&&dz< -5.1)awardPass(r,v,lap);
 }
 r.place=r.timeTrial?1:place;
}
// Look ahead by about a third of a second. This allows a brake press just
// before turn-in without creating drift charge on the approach straight.
function brakeCorner(r,bend){
 if(Math.abs(bend)>=DRIFT_ENTRY)return bend;
 const ahead=driverCurve(r,r.z+Math.min(28,r.speed/3.6*.38));
 return Math.abs(ahead)>.045&&Math.abs(ahead)>Math.abs(bend)?ahead:0;
}
function brakeSlideWindow(r,bend){
 // Count the approach speed before the initial squeeze sheds a few km/h.
 const eligible=r.speed>=105||r.turnHold>0&&r.speed>92;
 return Math.abs(bend)>=DRIFT_ENTRY&&eligible&&!r.shortcut&&!r.air&&!r.jumping&&!r.cutSide&&
  !r.impact&&!r.lock&&!r.scrape;
}
// A digital key controls the same continuous steering rack as the thumb pad.
// Relaxing the wheel opens the arc. No steering input is needed to hold it.
function updateBrakeSlide(r,dt,bend,turn){
 const entry=brakeCorner(r,bend),side=Math.sign(entry);
 if(!keys.brake){
  r.turnHold=0;
  if(r.drifting)finishBrakeSlide(r);
 }else if(!r.drifting){
  if(r.turnSign!==side)r.turnHold=0;
  r.turnSign=side;
  r.turnHold=brakeSlideWindow(r,entry)&&turn*side>.20?r.turnHold+dt:0;
  if(r.turnHold>=.075&&r.steer*side>.18){
   r.driftSide=side;r.drifting=true;
   r.turnHold=r.driftRunout=r.driftElapsed=r.linkDistance=0;
   r.rearLoad=.14;
  }
 }
 let target=0,weight=0,rearAim=0;
 const speed=clamp((r.speed-60)/160,0,1),curvature=clamp(Math.abs(bend)/3.15,0,1);
 const corner=Math.abs(bend)>=DRIFT_ENTRY&&!r.shortcut;
 if(r.drifting){
  const travel=Math.max(0,r.speed)*dt/3.6;
  // A gentle unwind over the short gap in an S bend. Through a longer
  // straight the pedal progressively becomes a brake again. Hold the
  // accumulated charge until the actual release, even under braking.
  const turning=!r.shortcut&&r.speed>25&&Math.abs(entry)>=DRIFT_ENTRY;
  r.driftRunout=turning?0:r.driftRunout+travel;
  const runway=1-easeFork((r.driftRunout-8)/42);
  weight=r.shortcut||r.air?0:runway*easeFork((r.speed-22)/54);
  if(turning&&side!==r.driftSide&&turn*side>.18){
   // Rotate through zero with the existing angular velocity. The next
   // turn can be taken early or late without a timed steering sequence.
   if(r.linkDistance>=16){r.links++;r.bestLink=Math.max(r.bestLink,r.links+1)}
   r.driftSide=side;r.linkDistance=0;
  }
  const inward=clamp(r.steer*r.driftSide,-1,1);
  const gas=clamp((r.throttle-.12)/.67,0,1);
  const load=clamp(.23+.55*inward+.09*speed+.07*curvature+.055*gas+.08*r.roadWet,0,1);
  const response=load>r.rearLoad?8.8:7.2;
  r.rearLoad=mix(r.rearLoad,load,1-Math.exp(-dt*response));
  // A rear brake squeeze initially unloads the rear axle. Opposite-phase
  // rear steer gives a positive yaw impulse, then settles to a smaller
  // angle for sustained slides. Letting go of steer unwinds it gently.
  const kick=1-easeFork((r.driftElapsed-.055)/.245);
  const aligned=side===r.driftSide;
  const active=weight*(turning&&aligned?1:.42);
  rearAim=-r.driftSide*active*(.025+.034*r.rearLoad+.096*inward+.082*kick);
  target=r.driftSide*active*(.071+.29*r.rearLoad+.038*inward+.034*gas);
 }
 const rackRate=!r.drifting?13:rearAim*r.rearSteer<0?19:Math.abs(rearAim)>Math.abs(r.rearSteer)?21:10;
 r.rearSteer=mix(r.rearSteer,rearAim,1-Math.exp(-dt*rackRate));
 if(!rearAim&&Math.abs(r.rearSteer)<.0001)r.rearSteer=0;
 // Rear steer is relative to the chassis, independent of the front rack.
 // The finite yaw cap is a stable arc, never a spin or a loss of charge.
 target=clamp(target-1.84*Math.tan(r.rearSteer)*(.78+.22*speed)*(r.drifting?1:r.loose),-.755,.755);
 // Spring-damped yaw retains momentum through a direction change and
 // gently straightens the chassis as the driver lets the brake go.
 const omega=r.drifting?18.5:15;
 const damping=r.drifting?.85:1;
 r.slipRate=clamp(r.slipRate+dt*(omega*omega*(target-r.slip)-2*damping*omega*r.slipRate),-3.2,3.2);
 r.slip+=r.slipRate*dt;
 if(!r.drifting&&Math.abs(r.slip)<.001&&Math.abs(r.slipRate)<.015)r.slip=r.slipRate=0;
 r.loose=mix(r.loose,weight,1-Math.exp(-dt*(weight>r.loose?17:9.5)));
 if(r.loose<.001)r.loose=0;
 if(!r.drifting||!corner||r.scrape||r.impact||bend*r.driftSide<=0)return;
 const angle=clamp((r.slip*r.driftSide-.06)/.48,0,1);
 const distance=r.speed*dt/3.6;
 r.linkDistance+=distance*weight;
 // Only sliding distance around a real corner builds charge. Taking a
 // tighter arc charges faster, but also costs speed and inside clearance.
 const previous=r.driftCharge;
 const rate=(.0033+.0082*angle)*(.73+.27*curvature);
 r.driftCharge=clamp(previous+distance*rate*weight,0,1);
 if(previous<DRIFT_READY&&r.driftCharge>=DRIFT_READY)sfx('charged');
 if(previous<DRIFT_PLUS&&r.driftCharge>=DRIFT_PLUS)sfx('chargedPlus');
}
const STEER_BASE=6.65,STEER_SPEED=.32;
const cornerForce=tier=>3.14+tier*.27;
const steeringRate=speed=>12-4.7*clamp((Math.abs(speed)-90)/135,0,1);
function steeringGrip(r,ratio,wet){
 const grip=tyreGrip(wet)*(1-.15*r.brakeAmount-(r.nitroHigh?.15:r.boost?.07:0)
  -.17*clamp((ratio-.80)/.6,0,1));
 return (STEER_BASE+STEER_SPEED*ratio)*grip;
}
const lateralResponse=(r,ratio,wet)=>.052+(.218+.086*wet)*ratio-.045*r.loose+(r.nitroHigh?.064:r.boost?.026:0);
function movePlayer(r,dt,bend,speedBefore){
 const speed=Math.abs(r.speed),ratio=speed/TOP;
 const gripSpeed=clamp(ratio,0,1.5);
 const load=r.air?0:cornerForce(routeTier())*bend*ratio*ratio;
 const wet=r.air?0:r.roadWet;
 const steerRate=clamp(speed*.11,0,1)*steeringGrip(r,gripSpeed,wet);
 // Once cornering demand exceeds available grip, slipping tyres scrub speed.
 // Full throttle cannot hold the same pace through a wet hairpin as on a straight.
 r.scrub=r.drifting||r.air||r.jumpAge||speed<40?0:clamp((Math.abs(load)-steerRate)/10,0,1);
 if(r.scrub&&r.speed>0)r.speed-=dt*r.scrub*(48+16*wet);
 let roadSpeed=r.steer*steerRate-load;
 // Soften the outside edge of the highlighted entry lane. A held key
 // should get the driver onto the branch without an immediate rail strike.
 if(!r.shortcut&&!r.drifting&&r.speed>25&&route.shortcuts){
  const gate=route.shortcuts.find(b=>r.z>=b.start-112&&r.z<b.start);
  if(gate&&r.x*gate.side>FORK_LANE&&r.lateral*gate.side>0){
   const fade=easeFork((r.z-gate.start+112)/25);
   const near=r.x*gate.side+.32*r.lateral*gate.side;
   const edge=easeFork((near-3.45)/1.68)*fade;
   if(roadSpeed*gate.side>0)roadSpeed*=1-edge;
  }
 }
 if(!r.speed){
  r.axleSpeed=r.axleOffset=r.rearSteer=r.lateral=r.loose=r.slip=r.slipRate=r.follow=r.heading=r.sideLoad=r.longLoad=0;r.trailCount=0;
 }else{
  // Front-track speed and rear steering set the radius. The rear can
  // rotate around the planted front tyres before the whole car moves in.
  // As a shallow bend unwinds, reduce the inward component of the front
  // tyres before the rear crosses over into the next bend.
  const arcGrip=.68+.32*clamp(Math.abs(bend)/2.68,0,1);
  const bite=(3.13+.65*gripSpeed)*r.steer*tyreGrip(wet)*arcGrip;
  const travelGrip=.48+.52*clamp(gripSpeed,0,1);
  const slideSpeed=(bite+Math.sin(r.slip)*3.92-2.8*Math.tan(r.rearSteer))*travelGrip-load*.585;
  const wanted=mix(roadSpeed,slideSpeed,r.loose);
  // Steering changes the target velocity. The car keeps moving across the
  // road during the initial part of a lift or a reversal of steering lock.
  const before=r.lateral;
  const response=lateralResponse(r,gripSpeed,wet);
  if(r.shortcut&&!r.bridge&&!r.jumpAge){
   const b=r.shortcut,d=deckDistance(b,r.z);
   r.lateral=deckVelocity(b,d,r.x,before,r.steer,r.speed,wet,dt);
  }else r.lateral=maneuverSpeed(r,dt,load)??mix(before,wanted,1-Math.exp(-dt/response));
  const pathAngle=Math.atan2(r.lateral,Math.max(25,speed/3.6));
  const nose=r.slip+mix(r.steer*.12+pathAngle*.38,pathAngle,r.loose);
  r.heading=mix(r.heading,nose,1-Math.exp(-dt/(.052+.068*gripSpeed-.055*r.loose)));
  // Integrate the front axle path, then resolve the body centre from the
  // rotated wheelbase. The rear contact patches sweep nearly twice as far
  // as the body centre. The same centre feeds collision and tyre trails.
  const lever=1.379*mix(.92,.72,gripSpeed/1.5);
  const pivot=lever*r.loose*Math.sin(r.heading-pathAngle);
  r.axleSpeed=(r.axleOffset-pivot)/dt;
  r.x+=dt*(r.lateral+r.axleSpeed+r.kick);
  r.axleOffset=pivot;
  r.follow=mix(r.follow,r.slip,1-Math.exp(-dt*6.5));
  const sideLoad=clamp(((r.lateral-before)/dt+load*.95)/26,-1,1);
  const longLoad=clamp((r.speed-speedBefore)/(dt*112),-1,1);
  const settle=1-Math.exp(-dt*7);
  r.sideLoad=mix(r.sideLoad,sideLoad,settle);
  r.longLoad=mix(r.longLoad,longLoad,settle);
 }
 r.kick*=Math.exp(-6.5*dt);
}
// Record contact patches at physics frequency, including between slow frames.
function recordTyres(r){
 if(r.speed<30||r.impact>0){r.trailCount=0;return}
 if(!r.trailCount&&Math.abs(r.slip)<.075)return;
 const p=r.trail[r.trailHead];
 p.x=r.x;p.z=r.z;p.cos=Math.cos(r.heading);p.sin=Math.sin(r.heading);p.time=r.ambience;
 p.wear=clamp((Math.abs(r.slip)-.075)*2.35,0,1)*clamp(r.speed/110,0,1);
 r.trailHead=(r.trailHead+1)%TRAIL_STEPS;r.trailCount=Math.min(TRAIL_STEPS,r.trailCount+1);
 if(p.wear)r.lastRubber=p.time;
 else if(p.time-r.lastRubber>.5)r.trailCount=0;
}
function tick(dt){
 const r=race;
 if(state==='ready'||state==='run'){
  r.ambience+=dt;
  // Build up water and dry out progressively, even on a low frame-rate device.
  const target=roadMoisture(r.ambience,route);
  r.roadWet=mix(r.roadWet,target,1-Math.exp(-dt*(target>r.roadWet?1.08:.32)));
 }
 if(state==='ready'){
  // Record the last throttle press so lifting and re-pressing can still be
  // rewarded. Holding the throttle from the first count lets the bonus go.
  const launch=(keys.forward||r.cruise)&&!keys.brake;
  if(launch&&!r.launchHeld)r.launchAt=r.countdown;
  r.launchHeld=launch;
  let n=Math.ceil(r.countdown/.8);r.countdown=Math.max(0,r.countdown-dt);
  if(r.countdown<1e-6){state='run';$('game').dataset.state=state;globalThis.RushMusic?.setState(state);r.countdown=0;r.goAt=r.ambience}
  else if(Math.ceil(r.countdown/.8)<n)sfx('beep');return
 }
 if(state!=='run')return;
 const prevZ=r.z,speedBefore=r.speed;
 if(keys.brake&&!r.speed&&!r.air)r.cruise=false;
 let drive=(r.cruise?1:Number(keys.forward))-Number(keys.reverse);
 if(r.air)drive=1;
 const forward=drive>0;
 const direction=Number(keys.right)-Number(keys.left),bend=driverCurve(r);
 if(!r.departed){
  // The grid and the timing clock wait for an intentional launch together.
  if(!forward||keys.brake){r.launchHeld=false;r.steer+=(direction-r.steer)*Math.min(1,dt*14);return}
  if(!r.launchHeld){r.launchHeld=true;r.launchAt='go'}
  r.departed=true;r.showGo=.62;
  const perfect=r.launchAt==='go'?r.goAt!==null&&r.ambience-r.goAt<=PERFECT_HOLD:r.launchAt!==null&&r.launchAt<=PERFECT_START;
  if(perfect){
   r.perfect=true;r.sprintTime=Math.max(r.sprintTime,1.05);chargeN(8);
   msg('完美起步！  小喷 + 氮气 +8','#ffe37a',1.05);sfx('power');
  }else sfx('go');
 }
 r.time+=dt;r.noteTime-=dt;r.showGo-=dt;r.wall=Math.max(0,r.wall-dt);r.safe=Math.max(0,r.safe-dt);
 r.nearFlash=Math.max(0,r.nearFlash-dt);
 r.chainLeft=Math.max(0,r.chainLeft-dt);
 if(!r.chainLeft)r.chain=0;
 r.impact=Math.max(0,r.impact-2.15*dt);r.lock=Math.max(0,r.lock-dt);
 r.recovery=Math.max(0,r.recovery-dt);
 // Short taps and braking on a straight retain normal service braking.
 r.sprintTime=Math.max(0,r.sprintTime-dt);
 stepMoves(r,dt,direction);
 updateBrakeSlide(r,dt,bend,direction);
 if(r.drifting&&r.loose>.05&&r.speed>22){
  r.driftElapsed+=dt;r.driftTime+=dt;r.bestDrift=Math.max(r.bestDrift,r.driftElapsed);
 }
 // The brake pedal is the only slide input. A cornering slide is a
 // consequence of braking while steering into a bend, so the pedal stays
 // active throughout the slide.
 r.brake=!r.air&&!r.jumpAge&&(!!keys.brake||drive*r.speed<0);
 r.serviceBrake=r.brake&&!r.drifting;
 if(r.brake||r.drifting||(!forward&&!r.exitCharge))r.sprintTime=0;
 updateNitro(r,dt);
 if(r.brake||r.drifting||r.impact||r.scrape||r.lock)r.rollJet=0;
 if(r.rollJet>0){
  r.rollJetTime+=Math.min(dt,r.rollJet);
  r.rollJet=Math.max(0,r.rollJet-dt);
 }
 r.sprint=r.sprintTime>0;
 // Nitro and the drift exit boost can still propel a coasting car.
 if(r.boost||r.rollJet||(r.sprint&&r.exitCharge))drive=1;
 const throttleTarget=r.drifting?.12+.67*Math.max(0,drive):r.brake?0:Math.abs(drive);
 r.throttle=mix(r.throttle,throttleTarget,1-Math.exp(-dt*(throttleTarget>r.throttle?5.4:8)));
 r.brakeAmount=mix(r.brakeAmount,+r.brake,1-Math.exp(-dt*(r.brake?7:12)));
 // Keep the steering response independent of throttle.
 r.steer=mix(r.steer,direction,1-Math.exp(-dt*(steeringRate(r.speed)+r.loose*4)));
 if(!direction&&Math.abs(r.steer)<.001)r.steer=0;
 // Follow a car ahead in the same lane to earn up to 15 km/h of top speed.
 // Traffic counts too; time trial has no cars at all, so it stays a pure lap.
 const drafting=forward&&!r.brake&&drive>.9&&r.speed>80&&!r.air&&!r.jumpAge&&!r.safe;
 let wind=0;
 if(drafting)for(const v of r.cars){
  if(v.done||separated(r,v)||v.jumpHeight>1.6)continue;
  const gap=carGap(r,v);
  if(gap<2.8||gap>26)continue;
  const dx=Math.abs(carAcross(r,v));
  if(dx>2.05)continue;
  wind=Math.max(wind,(1-clamp((gap-6)/20,0,1))*(1-.5*clamp(dx/2.05,0,1)));
 }
 r.draft=mix(r.draft,wind,1-Math.exp(-dt*(wind>r.draft?3.6:3.2)));
 if(r.draft<.002)r.draft=0;
 const windGain=clamp((r.draft-.28)/.72,0,1),slipstream=DRAFT_TOP*windGain;
 if(!r.boost&&!r.drifting)chargeN(5.5*windGain*dt);
 if(r.draft>.36&&!r.draftIn){r.draftIn=true;msg('尾流加速！','#8fe9ff',.9)}
 else if(r.draft<.16)r.draftIn=false;
 const motor=r.boost?(r.nitroHigh?NITRO_TOP:BOOST):r.sprint?(r.exitCharge===2?282:SPRINT):TOP*Math.sqrt(Math.max(0,drive));
 const grade=route.theme==='starport'&&!r.jumping?driverSlope(r):0;
 const downhill=drive>0&&!r.sprint&&!r.boost&&!r.rollJet?Math.max(0,-grade)*78*drive:0;
 const limit=Math.max(motor+downhill,r.rollJet?rollLimit(r):0)+slipstream+(r.air?AIR_BONUS:0);
 // Speeds are signed km/h. Clamp resistance at rest so it can never select reverse.
 const reduce=rate=>r.speed+clamp(-r.speed,-rate*dt,rate*dt);
 // Rolling resistance plus air drag in km/h per second, independent of steering.
 const drag=5+.0003*r.speed*r.speed;
 const brakeRate=(62+Math.min(58,Math.abs(r.speed)*.30))*r.brakeAmount*brakeGrip(r.roadWet);
 if(r.bridge)r.speed=r.bridge.fall?0:r.bridge.speed;
 else if(r.brake&&!r.drifting){
  r.speed=reduce(Math.max(drag,brakeRate));
  if(Math.abs(r.speed)<.5){r.speed=0;r.cruise=false}
 }else if(r.drifting){
  // Once the rear tyres are loaded into the slide, release part of the
  // braking demand. This keeps the entry bite while preserving momentum
  // through the arc and makes the brake pedal easier to modulate.
  const slidePressure=r.brakeAmount*(1-.38*r.loose);
  const brakeScrub=r.brake?8.5*slidePressure:0;
  const scrub=3.2+Math.abs(r.slip)*10.5+Math.max(0,r.speed-TOP)*.24+brakeScrub;
  const lift=clamp((.79-r.throttle)/.67,0,1);
  r.speed=reduce(scrub+16*lift+(1-r.loose)*6);
 }else if(!drive)r.speed=reduce(Math.max(drag,brakeRate));
 else if(drive<0){
  const reverse=-44*Math.sqrt(-drive);
  r.speed+=clamp(reverse-r.speed,-54*dt,drag*dt);
 }else if(r.speed>limit){
  // Passing through partial throttle on the way to neutral should not brake.
  const rate=drive<1?drag:r.speed>TOP?46:97;
  r.speed=Math.max(limit,reduce(rate));
 }else{
  const power=(50-.104*r.speed-32*grade)*(.18+.82*r.throttle)+26*windGain;
  const normal=power*(1-.89*clamp(r.recovery*1.35,0,1));
  const acceleration=r.boost||r.sprint?mix(normal,r.boost?(r.nitroHigh?147:108):r.exitCharge===2?121:83,r.fx):normal;
  r.speed=Math.min(limit,r.speed+dt*(r.rollJet?Math.max(acceleration,112):acceleration));
 }
 // The amber strip helps a driver who holds the accelerator recover
 // approach speed. No instant jump in velocity or free boost at the lip.
 if(r.shortcut&&!r.bridge&&forward&&!r.brake&&!r.drifting&&r.speed>0){
  const g=r.shortcut.gap,left=g.lip-deckDistance(r.shortcut,r.z);
  if(left>0&&left<BOOST_STRIP&&r.speed<g.min+10){
   const push=52*easeFork((BOOST_STRIP-left)/10)*easeFork(left/8);
   r.speed=Math.min(g.min+10,r.speed+push*dt);
  }
 }
 r.peak=Math.max(r.speed,r.peak);
 movePlayer(r,dt,bend,speedBefore);
 moveOthers(r,dt);
 const metres=r.speed*dt/3.6;
 // Integrate actual tyre travel: rear braking slows wheel spin during a slide.
 r.frontTravel+=metres;
 const rearBrake=r.loose*(.19+.34*r.rearLoad+.27*clamp(Math.abs(r.rearSteer)/.2,0,1));
 r.rearTravel+=metres*(1-rearBrake);
 if(route.shortcuts)advanceStarport(r,metres,dt);
 else r.z+=metres;
 if(r.z<=0&&r.speed<0){r.z=0;r.speed=0}
 resolveContacts(r,dt);
 const playerFinish=r.z>=END()?lineTime(r.time,dt,prevZ,r.z,END()):Infinity;
 scoreTraffic(r,dt,prevZ,playerFinish);
 landJump(r);
 recordLap(r,prevZ,dt);
 if(r.timeTrial&&!r.practice)r.paceZ=paceDistance(r);
 // Integrate the visual response at the physics rate.
 const cut=r.brake||r.drifting||r.impact>0;
 const firing=r.boost||r.rollJet>0;
 r.jet+=(+firing-r.jet)*(1-Math.exp(-dt*(firing?15:cut?18:11)));
 if(r.jet<.001)r.jet=0;
 const age=r.ambience-r.ignitedAt;
 r.blast=age<.48?r.jet*(1-age/.48)**2*1.45:0;
 if(r.jet)r.jetDistance+=dt*(.84+Math.max(0,r.speed)*.0054+.92*r.blast);
 const fxTarget=firing?1:r.sprint?(r.exitCharge===2?1:.8):0;
 r.fx=mix(r.fx,fxTarget,1-Math.exp(-dt*(cut?17:r.sprint?16:10)));
 if(!r.air&&!r.jumpAge)recordTyres(r);
 if(!r.shortcut)for(const p of r.pads){
  if(!r.air&&!r.jumpAge&&r.z>prevZ&&!p.taken&&r.z>p.z-1.85&&prevZ<p.z+2.45&&Math.abs(r.x-p.x)<1.48){
   p.taken=true;chargeN(NITRO_COST);msg('氮气补给 +25','#85fcff');sfx('power')
  }
 }
 if(r.z>=END()){
  r.time=playerFinish;r.z=END();finishRace()
 }
}
// Estimate bend speed with a small reserve for line corrections.
// The remaining travel lets the driver correct their line. No input is injected.
// Brake input should shed speed over a readable distance. A separate corner
// drift mode keeps the same pedal useful without turning the car into a stop.
const BRAKE_RATE=86;
function cornerSpeed(section,tier=routeTier(),wet=0){
 const force=cornerForce(tier)*Math.abs(section[2]);
 const available=.83*tyreGrip(wet);
 const linear=STEER_SPEED*available,constant=STEER_BASE*available;
 const ratio=(linear+Math.sqrt(linear*linear+4*force*constant))/(2*force);
 return clamp(Math.floor(TOP*ratio/5)*5,90,215);
}
function guidanceOn(){return typeof drivePrefs==='undefined'||drivePrefs.notes==='guide'}
function brakeLead(r,target){
 const brakeMetres=Math.max(0,(r.speed*r.speed-target*target)/(7.2*BRAKE_RATE*brakeGrip(r.roadWet)));
 return brakeMetres+r.speed/3.6*.64+4;
}
function cornerAdvisory(r,turn){
 if(!turn||Math.abs(turn[2])<1.1||!guidanceOn())return null;
 const target=cornerSpeed(turn,routeTier(),r.roadWet),toTurn=turn[0]-r.z;
 const excess=r.speed-target;
 const warning=excess<=3?'safe':toTurn<=brakeLead(r,target)?'brake':'lift';
 return {target,warning};
}
// Announce the next corner earlier at high speed. On S bends, ignore the one we are leaving.
function upcomingTurn(r){
 if(r.countdown>0||r.showGo>0||r.speed<15)return null;
 for(let i=bendIndex(r.shortcut?.end??r.z);i<route.bends.length;i++){
  const section=route.bends[i],[start,end,strength]=section;
  const remaining=start-r.z;
  // The straight entrance and the first main-line corner share a gate.
  // Don't tell a driver already lined up for the deck to turn away from it.
  if(remaining>0&&route.shortcuts?.some(b=>b.start===start&&linedUp(b,r.x)))return null;
  const guide=Math.abs(strength)>=1.1&&guidanceOn();
  let lead=clamp(r.speed/3.6*(guide?2.4:Math.abs(strength)>=1.1?1.95:1.6),36,guide?190:155);
  if(guide)lead=Math.max(lead,brakeLead(r,cornerSpeed(section,routeTier(),r.roadWet))+r.speed/3.6*.32);
  if(remaining>lead)return null;
  if(remaining>=-22)return section;
  if(end-r.z>(guide?Math.max(40,r.speed/3.6*.88):40))return null;
 }
 return null;
}
function writeHUD(el,value){
 const text=String(value);
 if(el.textContent!==text)el.textContent=text;
}
function writeStyle(el,property,value){
 if(el.style[property]!==value)el.style[property]=value;
}
function cssNumber(value,digits=3){
 const scale=10**digits;return String(Math.round(value*scale)/scale);
}
let radarContext;
function showTrafficHUD(r){
 const radar=$('trafficRadar'),canvas=$('radarPlot'),chain=$('trafficChain');
 if(!radar||!canvas||!chain)return;
 const near=v=>!v.done&&!separated(r,v)&&carGap(r,v)>=-20&&carGap(r,v)<=40;
 const hasTraffic=!r.air&&!r.timeTrial&&r.cars.some(near);
 radar.hidden=!!r.air||!hasTraffic&&!r.chain;
 if(radar.hidden)return;
 canvas.hidden=!hasTraffic;
 chain.hidden=!r.chain;
 if(r.chain){
  writeHUD($('chainCount'),'×'+r.chain);
  writeStyle($('chainTime'),'transform',`scaleX(${cssNumber(r.chainLeft/CHAIN_WINDOW,2)})`);
 }
 if(!hasTraffic)return;
 radarContext??=canvas.getContext?.('2d');
 const g=radarContext;
 if(!g)return;
 const w=80,h=76,mid=49,x=v=>w*.5+v*4.1;
 g.setTransform(2,0,0,2,0,0);
 g.clearRect(0,0,w,h);
 g.fillStyle='#ccdeff13';g.fillRect(x(-RAIL_EDGE),2,RAIL_EDGE*8.2,h-4);
 g.fillStyle='#cbe4ff47';
 for(const edge of [-RAIL_EDGE,RAIL_EDGE])g.fillRect(x(edge),2,1,h-4);
 for(let y=4;y<h-4;y+=8)for(const lane of [-2.09,2.09])g.fillRect(x(lane),y,1,4);
 for(const v of r.cars){
  if(!near(v))continue;
  const gap=carGap(r,v),offset=carAcross(r,v),dx=Math.abs(offset);
  const closing=(r.speed-v.speed)*Math.sign(gap)/3.6;
  const danger=dx<2.7&&(Math.abs(gap)<6||closing>0&&Math.abs(gap)-4.72<closing*.66);
  const close=Math.abs(gap)<10&&dx<4.4;
  g.fillStyle=danger||v.attack?'#ff7b68':close?'#ffd578':v.rival?'#e3efff':'#9cabc3';
  g.fillRect(x(clamp(r.x+offset,-8.5,8.5))-3,mid-gap*1.1-3.5,6,7);
 }
 const player=x(r.x);
 g.fillStyle='#6af2ff';g.beginPath();
 g.moveTo(player,mid-6);g.lineTo(player+4,mid+4);g.lineTo(player-4,mid+4);g.fill();
}
// The timing band briefly occupies the tank gauge. The zones and the
// moving white marker use the simulation clock, including on pause/resume.
const timingPosition=seconds=>cssNumber(seconds/NITRO_CLOSE*100,2)+'%';
const timingGradient='linear-gradient(90deg,#163351 0 '+timingPosition(NITRO_OPEN)+
 ',#ffcd50 0 '+timingPosition(PRECISION_OPEN)+',#cf56ff 0 '+timingPosition(PRECISION_CLOSE)+',#ffcd50 0)';
function showNitroTiming(r,hud){
 const elapsed=NITRO_DURATION-r.boostLeft;
 const active=r.boost&&!r.bridge&&!r.nitroHigh&&elapsed<=NITRO_CLOSE&&r.charge>=NITRO_COST;
 const band=$('nitroTiming');
 band.hidden=!active;
 hud.classList.toggle('precision',r.precisionJet||active&&precisionWindow(elapsed));
 if(!active)return;
 if(!band.style.background)band.style.background=timingGradient;
 writeStyle($('timingNeedle'),'left',timingPosition(elapsed));
}
let bendSvg=null;
function showHUD(){
 const r=race,p=r.practice,count=r.countdown;
 const progress=p?clamp((r.z-p.from)/(p.end-p.from),0,1):r.z/END();
 $('moveHint').hidden=!!r.speed||r.jumping||count>0||!!keys.brake||r.cruise;
 $('hud').classList.toggle('reverse',r.speed<0);
 // Don't round a speed just below the takeoff threshold up to a safe reading.
 const gap=r.shortcut?.gap;
 const speed=gap&&r.speed>0&&r.speed<gap.min?Math.floor(r.speed):Math.round(Math.abs(r.speed));
 writeHUD($('speed'),speed);writeHUD($('place'),r.place);writeHUD($('clock'),timeText(r.time));
 const remain=Math.max(0,END()-r.z);
 writeHUD($('distance'),p?'练习':route.rounds?'LAP '+lapNumber(route,r.z)+' / '+route.rounds:remain<1000?Math.ceil(remain)+' M':(remain/1000).toFixed(2)+' KM');
 showGoal(r);showMoves(r);
 writeStyle($('charge'),'transform',`scaleX(${cssNumber(r.charge/100,3)})`);writeStyle($('fill'),'transform',`scaleX(${cssNumber(progress,4)})`);writeStyle($('pin'),'left',cssNumber(progress*100,2)+'%');
 const hud=$('hud'),sliding=r.drifting&&r.speed>0;
 hud.classList.toggle('turbo',r.boost||r.sprint||r.rollJet>0);
 hud.classList.toggle('drifting',sliding);
 hud.classList.toggle('braking',r.brake);
 hud.classList.toggle('nitro',r.boost);
 const boostReady=!r.bridge&&nitroWindow(r)&&r.charge>=NITRO_COST;
 hud.classList.toggle('nitroWindow',boostReady);
 hud.classList.toggle('nitroHigh',r.nitroHigh);
 showNitroTiming(r,hud);
 const jetButton=r.cruise&&r.departed&&r.speed>=.5;
 const entry=brakeCorner(r,driverCurve(r));
 const lit=!r.drifting&&!r.brake&&brakeSlideWindow(r,entry);
 const tier=slideTier(r),ready=tier>0,plus=tier===2;
 hud.classList.toggle('jetButton',jetButton);
 hud.classList.toggle('lowCharge',r.charge<NITRO_COST);
 hud.classList.toggle('sprinting',r.sprint);
 hud.classList.toggle('strongSprint',r.sprint&&r.exitCharge===2);
 hud.classList.toggle('canDrift',lit);
 hud.classList.toggle('charged',sliding&&ready);
 hud.classList.toggle('deepSlide',sliding&&plus);
 writeHUD($('forwardLabel'),jetButton?(boostReady?'再按二段':r.boost?(r.nitroHigh?'二段':'喷射中'):'喷气'):'加速');
 writeHUD($('brakeLabel'),sliding?'刹车滑移':r.turnHold?'刹车入弯':lit?'刹车入弯':'刹车');
 const status=r.bridge?.fall?'坠落':sliding?'刹车滑移':r.brake?'制动':boostReady?'再按二段':r.rollStart?'翻滚':r.jumping?'腾空':r.cutSide?'闪避':r.precisionJet?'完美二段':r.boost?(r.nitroHigh?'二段喷射':'喷气'):r.sprint?(r.exitCharge===2?'强喷':'小喷'):r.air?'滑翔':!r.speed?'就绪':r.throttle>.1?'加速':'滑行';

 const jetDuration=NITRO_DURATION+(r.nitroHigh?NITRO_EXTEND:0)+(r.precisionJet?PRECISION_BONUS:0);
 writeStyle($('nitroArc'),'strokeDashoffset',cssNumber(100-(r.boost?clamp(r.boostLeft/jetDuration,0,1)*100:r.charge),1));
 writeStyle($('slideArc'),'strokeDashoffset',cssNumber(100*(1-clamp(r.driftCharge/DRIFT_PLUS,0,1)),1));
 const sprintStat=$('sprintStat'),statsVisible=!!(r.sprints||r.nearMiss);
 if(sprintStat.hidden===statsVisible)sprintStat.hidden=!statsVisible;
 const fpsEl=$('fps');
 if(fpsEl){const fpsOn=state==='run'&&typeof drivePrefs!=='undefined'&&drivePrefs.fpsShow==='on';if(fpsEl.hidden===fpsOn)fpsEl.hidden=!fpsOn}
 writeStyle($('driftFill'),'transform',`scaleX(${cssNumber(clamp(r.driftCharge/DRIFT_READY,0,1),3)})`);
 writeStyle($('driftExtra'),'transform',`scaleX(${cssNumber(plus?1:clamp((r.driftCharge-DRIFT_READY)/(DRIFT_PLUS-DRIFT_READY),0,1),3)})`);
 const label=plus?'松刹强喷':ready?'松刹小喷':r.brake?'刹车滑移':r.links?'连续刹滑':'按刹车集气';
 writeHUD($('driftAngle'),r.drifting?Math.round(Math.abs(r.slip)*180/PI)+'°':'');
 writeHUD($('driftLabel'),sliding?label:'');
 writeHUD($('driveStatus'),r.rollJet&&!boostReady?'落地喷':sliding&&$('game').classList.contains('mobile')?label:status);
 writeHUD($('sprints'),r.sprints);
 const nearStat=$('nearStat');
 if(nearStat){
  const showNear=(r.nearMiss||0)>0;
  if(nearStat.hidden!==!showNear)nearStat.hidden=!showNear;
  if(showNear)writeHUD($('nearMisses'),r.nearMiss);
 }
 showTrafficHUD(r);
 const draftStat=$('draftStat');
 if(draftStat){
  const showDraft=r.draft>.3&&r.departed&&!r.air;
  if(draftStat.hidden!==!showDraft)draftStat.hidden=!showDraft;
  if(showDraft)writeHUD($('draftGain'),'+'+Math.round(DRAFT_TOP*clamp((r.draft-.28)/.72,0,1)));
 }
 const prompt=$('prompt');writeHUD(prompt,count>0?Math.ceil(count/.8):r.showGo>0?'GO!':'');
 const launchNow=state==='ready'?count>0&&count<=PERFECT_START:(state==='run'&&!r.departed&&r.goAt!==null&&r.ambience-r.goAt<=PERFECT_HOLD);
 if(prompt.classList)prompt.classList.toggle('launchNow',launchNow);
 if(prompt.textContent){const t=count>0?(count/.8)%1||1:r.showGo/.72;writeStyle(prompt,'transform',`translate(-50%,-50%) scale(${cssNumber(.9+.26*t*t*t,2)})`);writeStyle(prompt,'opacity',cssNumber(clamp(t*4,0,1),2))}
 const gate=p&&!p.bridge?null:forkView(r),guiding=showForkGuide(r,gate);
 const hazard=mergeAlert(r,gate);
 const remaining=r.shortcut?r.shortcut.length-deckDistance(r.shortcut,r.z):Infinity;
 const merge=guidanceOn()&&remaining<85&&r.noteTime<=0?'准备汇入 · '+Math.ceil(remaining/5)*5+' m':'';
 const tip=hazard||merge,notice=$('notice');
 notice.hidden=guiding&&(r.noteTime<=0||r.jumping||r.note.includes(' · 近道'));
 writeHUD(notice,tip||(r.noteTime>0?r.note:''));
 writeStyle(notice,'color',hazard?'#ffac74':merge?'#61ffcf':r.noteColor);
 writeStyle(notice,'opacity',cssNumber(tip?1:clamp(r.noteTime*4,0,1),2));
 const next=guiding||r.shortcut&&remaining>46?null:upcomingTurn(r);
 const turn=next&&p&&next[0]>=p.end?null:next,bend=$('bend'),pace=$('pace');
 const advice=cornerAdvisory(r,turn);
 if(bend.hidden!==!turn)bend.hidden=!turn;
 if(pace.hidden!==!advice)pace.hidden=!advice;
 if(advice){
  const {warning,target}=advice;
  if(pace.dataset.level!==warning)pace.dataset.level=warning;
  writeHUD($('paceTip'),(r.roadWet>.35?'湿地 · ':'')+(warning==='safe'?'建议':warning==='brake'?'刹至':'收油'));
  writeHUD($('paceSpeed'),target);
 }
 if(turn){
  const [start,,strength]=turn,sharp=Math.abs(strength)>=1.1,distance=start-r.z;
  const angle=Math.abs(strength)*(turn[1]-start-(turn[3]||63))*turnScale;
  const name=angle>2.15?'发卡弯':Math.abs(angle-PI/2)<.07?'直角弯':sharp?'急弯':'弯';
  const icon=Math.abs(angle-PI/2)<.07?'#quarter':'#go',use=$('bendIcon');
  if(use.getAttribute?.('href')!==icon)use.setAttribute?.('href',icon);
  const mainFork=route.shortcuts?.some(b=>b.start===start)&&distance>0;
  writeHUD($('bendName'),(mainFork?'主路 · ':'')+(strength>0?'右':'左')+name);
  writeHUD($('bendDist'),distance>5?Math.ceil(distance/5)*5+' m':'入弯');
  if(!bendSvg)bendSvg=bend.querySelector('svg');
  if(bendSvg)writeStyle(bendSvg,'transform','scaleX('+Math.sign(strength)+')');
  bend.classList.toggle('sharp',sharp);
 }
 globalThis.RushMinimap?.update(r,{state,menu});
}
