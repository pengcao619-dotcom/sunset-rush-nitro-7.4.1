// All distances in metres, speed in km/h. Physics runs at a fixed step.
const lanes=[-4.18,0,4.18],TOP=214,BOOST=292,SPRINT=252;
const keys={forward:0,reverse:0,left:0,right:0,brake:false,nitro:false,drift:false};
const DRIFT_READY=.34,DRIFT_PLUS=.76,DRIFT_ENTRY=.20,TRAIL_STEPS=48;
// Timing window for a perfect launch and the maximum draft help at full lock.
const PERFECT_START=.30,PERFECT_HOLD=.24,DRAFT_TOP=15,AIR_BONUS=12;
const routeTier=()=>Number.isFinite(Number(route?.tier))?clamp(Number(route.tier),0,2):({入门:0,进阶:1,挑战:2}[route?.grade]??1);
const singlePlayer=()=>typeof timeTrial!=='undefined'&&timeTrial===true;
function newRace(){
 const R=rand(route.seed),cars=[],pads=[],tier=routeTier(),solo=singlePlayer();
 if(!solo){
  const startLanes=[0,2,1,0,2,1,0],baseTop=[151,161,171,178,185,191,197];
  for(let i=0;i<7;i++){
   const lane=startLanes[i],x=lanes[lane];
   cars.push({rival:true,z:13+i*12,speed:0,accel:30+i*1.1,top:baseTop[i]+tier*9,x,lane,seed:R()*6.28,color:[1,4,2,5,3,4,1][i],cool:0,ghost:0,done:false,passed:false});
  }
  let lastLane=0;
  for(let z=171;z<END()*.69;){
   let lane=(lastLane+1+Math.floor(R()*2))%3;lastLane=lane;
   const top=94+R()*32;
   cars.push({rival:false,z,speed:top,top,accel:10,lane,x:lanes[lane],color:R()>.55?6:3,ghost:0,cool:0,done:false});
   z+=132+R()*72+tier*12;
  }
 }
 for(let i=0,z=122;z<END()-95;i++){
  const bend=curve(z+24),lane=clamp(Math.round(1+bend*.62)+(i%3===0?Math.floor(R()*3)-1:0),0,2);
  pads.push({z,x:lanes[lane],taken:false});z+=195+R()*48+tier*8;
 }
 const rings=route?.pyramids?route.pyramids.flatMap(e=>e.rings.map(r=>({z:r.z,x:r.x,taken:false}))):[];
  return {x:0,z:0,time:0,ambience:0,departed:false,speed:0,peak:0,boostTime:0,cars,pads,rings,steer:0,brake:false,charge:78,boost:false,sprint:false,sprintTime:0,fx:0,lock:0,impact:0,hitSide:1,kick:0,safe:0,wall:0,place:solo?1:8,note:'',noteTime:0,noteColor:'#fff',countdown:2.4,showGo:0,timeTrial:solo,ringFlash:0,landAt:null,landX:0,landZ:0,
  draft:0,draftIn:false,launchAt:null,launchHeld:false,perfect:false,goAt:null,air:0,airHeight:0,
  jet:0,ignitedAt:-1,jetDistance:0,blast:0,nearMiss:0,nearFlash:0,
  drifting:false,driftCharge:0,sprints:0,driftArmed:true,driftCooldown:0,driftSteerGrace:0,
  driftElapsed:0,driftTime:0,bestDrift:0,bestLink:0,
  driftSide:0,counterTime:0,linkStart:0,linkEnd:0,links:0,exitCharge:0,
  slip:0,slipRate:0,lateral:0,heading:0,loose:0,follow:0,
  trail:Array.from({length:TRAIL_STEPS},()=>({})),trailHead:0,trailCount:0};
}
function msg(s,color='#fff',d=.84){race.note=s;race.noteColor=color;race.noteTime=d}
function chargeN(amount){race.charge=Math.min(100,race.charge+amount);if(race.charge>12)race.lock=0}
function finishDrift(r,clean){
 if(!r.drifting)return;
 const charge=r.driftCharge,links=r.links;
 r.drifting=false;r.driftCharge=0;r.driftElapsed=0;r.counterTime=r.driftSteerGrace=r.linkStart=r.linkEnd=r.links=0;
 if(!clean){r.driftCooldown=Math.max(r.driftCooldown,.32);return}
 if(charge>=DRIFT_READY&&!r.boost&&!keys.nitro&&!r.brake&&!r.lock&&!r.sprintTime){
  r.exitCharge=charge>=DRIFT_PLUS||links>0?2:1;
  r.sprintTime=(r.exitCharge===2?1.08:.78)+Math.min(links,2)*.09;
  r.sprint=true;r.sprints++;r.driftCooldown=r.sprintTime+.13;
  msg(links?'连漂加速！':r.exitCharge===2?'强力小喷！':'出弯小喷！','#aaffff',.78);sfx('power')
 }else r.driftCooldown=Math.max(r.driftCooldown,.23)
}
function hit(side,isWall){
 const r=race;
 r.impact=1;r.hitSide=side;r.safe=isWall?.48:.67;r.kick=-side*(isWall?6.1:5.4);r.steer*=.25;
 r.speed*=isWall?.7:.65;r.boost=false;r.sprint=false;r.sprintTime=0;r.lock=.38;
 r.draft=0;r.draftIn=false;
 finishDrift(r,false);r.lateral*=.15;r.slipRate=0;r.loose=0;r.driftArmed=!keys.drift;r.driftCooldown=Math.max(r.driftCooldown,.75);
 if(isWall)r.wall=.79;
 msg(isWall?'擦到护栏':'碰撞减速','#ffb99b',.64);sfx('hit');
}
function moveOthers(r,dt){
 const tier=routeTier();
 for(const v of r.cars){
  v.ghost=Math.max(0,v.ghost-dt);v.cool-=dt;
  if(v.done){v.z+=v.speed/3.6*dt;continue}
  let bend=curve(v.z+12),target=v.top;
  if(v.rival){
   target+=Math.sin(v.seed+r.time*.8)*2.4-Math.abs(bend)*(7-tier*1.8);
   // Plan a clear lane before overtaking, otherwise follow the slower car.
   let nearest=40,lead=null;
   for(const u of r.cars){
    if(u===v||u.done||u.z<=v.z||u.z-v.z>=nearest)continue;
    if(Math.abs(u.x-lanes[v.lane])<2.1){lead=u;nearest=u.z-v.z}
   }
   if(lead&&lead.speed<v.speed+3){
    let chosen=-1;
    if(v.cool<0&&Math.abs(lanes[v.lane]-v.x)<.9){
     for(let j of [v.lane+1,v.lane-1]){
      if(j<0||j>2)continue;
      let can=true;
      if(Math.abs(r.x-lanes[j])<2.1&&r.z-v.z>-14&&r.z-v.z<12)can=false;
      for(const u of r.cars)if(u!==v&&u.z-v.z>-14&&u.z-v.z<33&&Math.abs(u.x-lanes[j])<2.35){can=false;break}
      if(can){chosen=j;break}
     }
    }
    if(chosen!==-1){v.lane=chosen;v.cool=1.75}
    else if(nearest<19)target=Math.min(target,Math.max(55,lead.speed+(nearest-11)*3))
   }
   let aim=lanes[v.lane]+clamp(bend*.45+Math.sin(v.seed+r.time*1.7)*.24,-.64,.64);
   v.x+=clamp((aim-v.x)*4.1,-4.85,4.85)*dt;
  }
  v.speed+=clamp(target-v.speed,-65*dt,v.accel*dt);v.z+=v.speed*dt/3.6;
  if(v.z>=END())v.done=true
 }
}
function driftWindow(r,corner){
 return corner&&r.speed>=62&&!r.brake&&!r.lock&&r.driftCooldown<=0&&r.driftArmed;
}
// Only bridge a short, opposite bend while the player is actively holding drift.
// Keep the earned charge across the straight but award nothing on it.
function linkBend(r){
 if(r.driftCharge<DRIFT_READY)return false;
 for(const [start,,strength,ramp=63] of route.bends){
  if(start<=r.z)continue;
  const entry=start+ramp*DRIFT_ENTRY/Math.abs(strength);
  if(strength*r.driftSide>=0||entry-r.z>Math.min(84,r.speed/3.6*1.35))return false;
  r.linkStart=entry;r.linkEnd=entry+r.speed/3.6*.26;
  return true;
 }
 return false;
}
function updateSlide(r,dt,bend,turn,gas){
 const corner=Math.abs(bend)>=DRIFT_ENTRY;
 if(!keys.drift)r.driftArmed=true;
 if(!r.drifting&&keys.drift&&driftWindow(r,corner)&&gas>0&&
     turn*Math.sign(bend)>.06){
  r.driftSide=Math.sign(bend);r.drifting=true;r.driftArmed=false;r.driftSteerGrace=.48;r.driftElapsed=0;
 }
 if(r.drifting){
  // Boosting and drifting share the corner: only braking, stalling or
  // lifting the throttle breaks the slide.
  if(r.brake||r.speed<52||gas<=0)finishDrift(r,false);
  else if(!keys.drift)finishDrift(r,true);
  else if(!r.linkStart&&!corner&&!linkBend(r))finishDrift(r,true);
 }
 if(r.linkStart){
  if(corner&&bend*r.driftSide<0&&turn*r.driftSide<-.06){
   r.driftSide*=-1;r.linkStart=r.linkEnd=r.counterTime=0;r.links++;r.bestLink=Math.max(r.bestLink,r.links+1);r.driftSteerGrace=.48;
  }else if(r.z>r.linkEnd)finishDrift(r,true);
 }
 const side=r.driftSide,inward=turn*side,speed=clamp((r.speed-52)/155,0,1);
 const curvature=clamp(Math.abs(bend)/1.15,0,1);
 let target=0;
 if(r.drifting&&r.linkStart){
  // Transfer weight through centre. A change of lock can preload the next turn.
  const until=(r.linkStart-r.z)*3.6/Math.max(1,r.speed);
  target=side*(.13*clamp(until*2,0,1)-.19*clamp(1-until/.38,0,1)*Math.max(0,-inward));
 }else if(r.drifting){
  if(inward>.06||inward<-.06)r.driftSteerGrace=.48;
  r.counterTime=inward<-.63?r.counterTime+dt:Math.max(0,r.counterTime-dt*3);
  if(r.counterTime>.42)finishDrift(r,false);
  else if(r.driftSteerGrace<=0)finishDrift(r,true);
  else{


   const input=inward;
   const angle=.14+.13*speed+.12*curvature+.10*gas+.17*input;
   const trim=inward<-.06?clamp(.55+inward*.54,.06,.53):clamp(r.driftSteerGrace/.48,.2,1);
   target=side*clamp(angle*trim,.016,.64);
  }
 }
 // Damped yaw response, in radians. Front turn-in leads the rear breakaway.
 // Limit angular velocity when the driver snaps from lock to lock.
 const omega=r.drifting?(inward<-.06?19:16):15;
 const damping=r.drifting&&inward>=0&&!r.linkStart?.82:1;
 r.slipRate=clamp(r.slipRate+dt*(omega*omega*(target-r.slip)-2*damping*omega*r.slipRate),-3.05,3.05);
 r.slip+=r.slipRate*dt;
 if(!r.drifting&&Math.abs(r.slip)<.001&&Math.abs(r.slipRate)<.015)r.slip=r.slipRate=0;
 r.loose=mix(r.loose,+r.drifting,1-Math.exp(-dt*(r.drifting?26:8)));
 if(r.loose<.001)r.loose=0;
 if(!r.drifting||r.linkStart||!corner)return;
 const grip=clamp((side*r.slip-.07)/.25,0,1);
 const effort=clamp(.66+inward*.68,0,1);
 const quality=grip*effort*(.74+.26*gas);
 r.driftCharge=clamp(r.driftCharge+dt*(.41+.22*speed)*(.66+.34*curvature)*quality,0,1);
 chargeN(dt*8.6*quality);
}
function movePlayer(r,dt,bend){
 const force=(2.13+routeTier()*.255)*bend*(r.speed/TOP)**2;
 const steerRate=clamp(Math.abs(r.speed)*.11,0,1)*(6.6+2.42*r.speed/TOP);




  const roadSpeed=r.steer*steerRate-force;
 if(!r.speed){
  r.lateral=r.loose=r.slip=r.slipRate=r.follow=r.heading=0;r.trailCount=0;
 }else{
  // Preserve normal grip steering. During a slide, steering and the rotating
  // rear axle change lateral velocity before they change the racing line.
  let slideSpeed=r.steer*2.65+r.slip*.95-r.slipRate*.3-force*.48;




  const wanted=mix(roadSpeed,slideSpeed,r.loose);
  r.lateral=mix(r.lateral,wanted,1-r.loose*Math.exp(-dt*8));
  r.x+=dt*(r.lateral+r.kick);
  const pathAngle=Math.atan2(r.lateral,Math.max(25,r.speed/3.6));
  const nose=r.slip+mix(r.steer*.142,pathAngle,r.loose);
  r.heading+=clamp(nose-r.heading,-dt*3.2,dt*3.2);
  r.follow=mix(r.follow,r.slip,1-Math.exp(-dt*6.5));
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
 if(state==='ready'||state==='run')r.ambience+=dt;
 if(state==='ready'){
  // Record the last throttle press so lifting and re-pressing can still be
  // rewarded. Holding the throttle from the first count lets the bonus go.
  const launch=Number(keys.forward)>0&&!keys.brake;
  if(launch&&!r.launchHeld)r.launchAt=r.countdown;
  r.launchHeld=launch;
  let n=Math.ceil(r.countdown/.8);r.countdown=Math.max(0,r.countdown-dt);
  if(r.countdown<1e-6){state='run';$('game').dataset.state=state;globalThis.RushMusic?.setState(state);r.countdown=0;r.goAt=r.ambience}
  else if(Math.ceil(r.countdown/.8)<n)sfx('beep');return
 }
 if(state!=='run')return;
 const prevZ=r.z;
 // The pyramid glide is self-propelled: ignore the brake/reverse request and
 // keep steering and nitro available while airborne.
 let drive=Number(keys.forward)-Number(keys.reverse);
 if(r.air)drive=1;
 const forward=drive>0;
 const direction=Number(keys.right)-Number(keys.left),bend=curve(r.z);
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
 r.time+=dt;r.noteTime-=dt;r.showGo-=dt;r.ringFlash=Math.max(0,r.ringFlash-dt);r.wall=Math.max(0,r.wall-dt);r.safe=Math.max(0,r.safe-dt);
 r.nearFlash=Math.max(0,r.nearFlash-dt);
 r.impact=Math.max(0,r.impact-2.4*dt);r.lock=Math.max(0,r.lock-dt);r.driftCooldown=Math.max(0,r.driftCooldown-dt);r.driftSteerGrace=Math.max(0,r.driftSteerGrace-dt);
 let oldBoost=r.boost;r.brake=!r.air&&(!!keys.brake||drive*r.speed<0);r.sprintTime=forward?Math.max(0,r.sprintTime-dt):0;
 r.boost=forward&&!r.lock&&keys.nitro&&r.charge>.01&&!r.brake;
 if(r.boost)r.boostTime+=dt;
 if(r.boost){
  if(!oldBoost&&r.ambience-r.ignitedAt>.36){r.ignitedAt=r.ambience;sfx('nitro')}
  r.charge=Math.max(0,r.charge-21.5*dt);r.sprintTime=0;
  if(!r.charge)r.lock=1.1
 }else if(!r.lock&&!keys.nitro){chargeN(1.5*dt)}
 r.sprint=!r.boost&&r.sprintTime>0&&!r.brake;
 // Keep the steering response independent of throttle. After release the wheels
 // unwind over about a quarter second without snapping the car to lane centre.
 r.steer=direction?mix(r.steer,direction,Math.min(1,dt*12)):r.steer*Math.exp(-12*dt);
 if(!direction&&Math.abs(r.steer)<.001)r.steer=0;
 updateSlide(r,dt,bend,direction,drive);
 if(r.drifting){r.driftElapsed+=dt;r.driftTime+=dt;r.bestDrift=Math.max(r.bestDrift,r.driftElapsed)}
 r.sprint=!r.boost&&r.sprintTime>0&&!r.brake;
 if(r.brake){r.sprintTime=0;r.sprint=false}
 // Follow a car ahead in the same lane to earn up to 15 km/h of top speed.
 // Traffic counts too; time trial has no cars at all, so it stays a pure lap.
 const drafting=forward&&!r.brake&&drive>.9&&r.speed>80&&!r.air;
 let wind=0;
 if(drafting)for(const v of r.cars){
  if(v.done)continue;
  const gap=v.z-r.z;
  if(gap<2.8||gap>26)continue;
  const dx=Math.abs(v.x-r.x);
  if(dx>2.05)continue;
  wind=Math.max(wind,(1-clamp((gap-6)/20,0,1))*(1-.5*clamp(dx/2.05,0,1)));
 }
 r.draft=mix(r.draft,wind,1-Math.exp(-dt*(wind>r.draft?3.6:3.2)));
 if(r.draft<.002)r.draft=0;
 const windGain=clamp((r.draft-.28)/.72,0,1),slipstream=DRAFT_TOP*windGain;
 if(r.draft>.36&&!r.draftIn){r.draftIn=true;msg('尾流加速！','#8fe9ff',.9)}
 else if(r.draft<.16)r.draftIn=false;
 const scrub=r.drifting?Math.max(0,Math.abs(r.slip)-.25)*24:0;
 const limit=(r.boost?BOOST:r.sprint?SPRINT:(TOP-scrub)*Math.sqrt(Math.max(0,drive)))+slipstream+(r.air?AIR_BONUS:0);
 // Speeds are signed km/h. Clamp resistance at rest so it can never select reverse.
 const reduce=rate=>r.speed+clamp(-r.speed,-rate*dt,rate*dt);
 // Rolling resistance plus air drag in km/h per second, independent of steering.
 const drag=5+.0003*r.speed*r.speed;
 if(!r.air&&keys.brake)r.speed=reduce(BRAKE_RATE);
 else if(drive*r.speed<0)r.speed=reduce(320);
 else if(!drive)r.speed=reduce(drag);
 else if(drive<0){
  const reverse=-44*Math.sqrt(-drive);
  r.speed+=clamp(reverse-r.speed,-54*dt,drag*dt);
 }else if(r.speed>limit){
  // Passing through partial throttle on the way to neutral should not brake.
  const rate=drive<1?drag:r.speed>TOP?46:97;
  r.speed=Math.max(limit,reduce(rate));
 }else r.speed=Math.min(limit,r.speed+dt*(r.boost?96:r.sprint?76:(50-.104*r.speed)*(.53+.47*drive)+26*windGain));
 r.peak=Math.max(r.speed,r.peak);
 movePlayer(r,dt,bend);
 if(Math.abs(r.x)>5.42){
  let side=Math.sign(r.x);r.x=side*5.42;
  if(r.air){/* no guardrail to clip in the air */}
  else if(r.wall<=0&&r.speed>36)hit(side,true);
  else r.speed=reduce(66)
 }
 // Integrate the visual response at the physics rate.
 const cut=r.brake||r.impact>0;
 r.jet+=(+r.boost-r.jet)*(1-Math.exp(-dt*(r.boost?38:cut?31:13)));
 if(r.jet<.001)r.jet=0;
 const age=r.ambience-r.ignitedAt;
 r.blast=age<.48?r.jet*(1-age/.48)**2*1.45:0;
 if(r.jet)r.jetDistance+=dt*(.84+Math.max(0,r.speed)*.0054+.92*r.blast);
 r.fx+=(((r.boost||r.sprint)?1:0)-r.fx)*Math.min(1,dt*(cut?24:10));
 for(const v of r.cars)v.prevGap=v.z-r.z;
 r.z+=r.speed*dt/3.6;
 if(r.z<=0&&r.speed<0){r.z=0;r.speed=0}
 moveOthers(r,dt);
 let place=1;
 for(const v of r.cars){
  let dz=v.z-r.z,dx=v.x-r.x;
  if(v.rival&&(dz>0||v.done))place++;
  if(dz>3.62||v.done)continue;
  if(!r.air&&dz> -1.5&&Math.abs(dx)<1.82&&r.safe<=0&&v.ghost<=0&&Math.abs(r.speed)>12){
   if(r.speed<0||r.speed>v.speed-5||Math.abs(r.steer)>.32){
    hit(Math.abs(dx)<.05?(r.x>0?1:-1):Math.sign(dx),false);v.ghost=1.2;
   }
  }
  if(v.rival&&!v.passed&&dz<=0){
   v.passed=true;chargeN(11);
   if(r.safe<=0){msg('超越！  氮气 +11','#ffec91');sfx('pass')}
  }else if(!v.rival&&v.prevGap>0&&dz<=0&&!r.air&&r.speed>78&&r.safe<=0&&v.ghost<=0&&Math.abs(dx)>=1.82&&Math.abs(dx)<3.4){
   r.nearMiss++;r.nearFlash=.38;chargeN(6);
   msg('贴身超车！  氮气 +6','#9ff2ff',.86);sfx('near');
  }
 }
 if(!r.air)recordTyres(r);
 r.place=r.timeTrial?1:place;
 for(const p of r.pads){
  if(!r.air&&r.z>prevZ&&!p.taken&&r.z>p.z-1.85&&prevZ<p.z+2.45&&Math.abs(r.x-p.x)<1.48){
   p.taken=true;chargeN(32);msg('氮气补给 +32','#85fcff');sfx('power')
  }
 }
 // Track the skyway state after this tick's movement. Crossing launch starts
 // the glide; reaching the landing zone gives a small safe-landing reward.
 const skyNow=pyramidSpot(r.z),wasAir=!!r.air;
 const flying=!!skyNow&&r.z>=skyNow.launch;
 r.air=flying?1:0;
 r.airHeight=flying?skyFlight(r.z,skyNow):0;
 // Energy rings float inside the glide, centred on the flight arc. Only an
 // airborne car can thread one; the generous 2.15 m lane window still keeps
 // straight-line flying and the left/right rings visually distinct.
 if(flying)for(const ring of r.rings){
  if(ring.taken||r.z<=ring.z-2.4||prevZ>=ring.z+2.4||Math.abs(r.x-ring.x)>=2.15)continue;
  ring.taken=true;ring.at=r.ambience;r.ringFlash=.4;chargeN(8);msg('穿过能量环！  氮气 +8','#9ef7ff',.95);sfx('ring');
  if(r.rings.length&&r.rings.every(other=>other.taken)){
   r.ringFlash=.8;chargeN(20);msg('能量环全收集！  氮气 +20','#ffe37a',1.35);sfx('power');
  }
 }
 if(flying&&!wasAir){msg('腾空滑翔！','#ffeaa0',1.05);sfx('glide')}
 else if(!flying&&wasAir){r.landAt=r.ambience;r.landX=r.x;r.landZ=r.z;chargeN(5);msg('平稳落地！  氮气 +5','#b9ffdc',1.0);sfx('pass')}
 if(r.z>=END()){
  r.time-=(r.z-END())*3.6/Math.max(1,r.speed);r.z=END();finishRace()
 }
}
// Solve for the speed at which 75% of steering travel balances the bend.
// The remaining travel lets the driver correct their line. No input is injected.
const BRAKE_RATE=195;
function cornerSpeed(section,tier=routeTier()){
 const force=(2.13+.255*tier)*Math.abs(section[2]);
 const linear=2.42*.75,constant=6.6*.75;
 const ratio=(linear+Math.sqrt(linear*linear+4*force*constant))/(2*force);
 return clamp(Math.floor(TOP*ratio/5)*5,125,215);
}
function guidanceOn(){return typeof drivePrefs==='undefined'||drivePrefs.notes==='guide'}
function cornerAdvisory(r,turn){
 if(!turn?.[3]||!guidanceOn())return null;
 const target=cornerSpeed(turn),toTurn=turn[0]-r.z;
 const brakeMetres=Math.max(0,(r.speed*r.speed-target*target)/(7.2*BRAKE_RATE));
 const excess=r.speed-target;
 const warning=excess<=3?'safe':toTurn<=brakeMetres+r.speed/3.6*.64+4?'brake':'lift';
 return {target,warning};
}
// Announce the next corner earlier at high speed. On S bends, ignore the one we are leaving.
function upcomingTurn(r){
 if(r.countdown>0||r.showGo>0||r.speed<15)return null;
 for(let i=bendIndex(r.z);i<route.bends.length;i++){
  const section=route.bends[i],[start,end,strength]=section;
  const remaining=start-r.z;
  const guide=section[3]&&guidanceOn();
  const lead=clamp(r.speed/3.6*(guide?2.4:Math.abs(strength)>=1.1?1.95:1.6),36,guide?190:155);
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
let bendSvg=null;
function showHUD(){
 const r=race,progress=r.z/END(),count=r.countdown;
 $('moveHint').hidden=r.departed;
 $('hud').classList.toggle('reverse',r.speed<0);
 writeHUD($('speed'),Math.round(Math.abs(r.speed)));writeHUD($('place'),r.place);writeHUD($('clock'),timeText(r.time));
 const remain=Math.max(0,END()-r.z);writeHUD($('distance'),remain<1000?Math.ceil(remain)+' M':(remain/1000).toFixed(2)+' KM');
 writeStyle($('charge'),'transform',`scaleX(${cssNumber(r.charge/100,3)})`);writeStyle($('fill'),'transform',`scaleX(${cssNumber(progress,4)})`);writeStyle($('pin'),'left',cssNumber(progress*100,2)+'%');
 const hud=$('hud');hud.classList.toggle('turbo',r.boost||r.sprint);hud.classList.toggle('drifting',r.drifting);nitroPedal.classList.toggle('empty',r.charge<=.01);
 const fpsEl=$('fps');
 if(fpsEl){const fpsOn=state==='run'&&typeof drivePrefs!=='undefined'&&drivePrefs.fpsShow==='on';if(fpsEl.hidden===fpsOn)fpsEl.hidden=!fpsOn}
 const lit=!r.drifting&&driftWindow(r,Math.abs(curve(r.z))>=DRIFT_ENTRY);
 const ready=r.driftCharge>=DRIFT_READY,plus=r.driftCharge>=DRIFT_PLUS||r.links>0;
 hud.classList.toggle('canDrift',lit);hud.classList.toggle('charged',r.drifting&&ready);
 hud.classList.toggle('deepSlide',r.drifting&&plus);
 writeStyle($('driftFill'),'transform',`scaleX(${cssNumber(clamp(r.driftCharge/DRIFT_READY,0,1),3)})`);
 writeStyle($('driftExtra'),'transform',`scaleX(${cssNumber(plus?1:clamp((r.driftCharge-DRIFT_READY)/(DRIFT_PLUS-DRIFT_READY),0,1),3)})`);
 const release='松开';
 const label=r.linkStart?(r.driftSide<0?'向右接漂':'向左接漂'):plus?release+'强喷':ready?release+'小喷':r.links?'连漂 ×'+(r.links+1):'漂移集气';
 writeHUD($('driftAngle'),r.drifting?Math.round(Math.abs(r.slip)*180/PI)+'°':'');
 writeHUD($('driftLabel'),r.drifting?label:'');
 writeHUD($('sprints'),r.sprints);
 const nearStat=$('nearStat');
 if(nearStat){
  const showNear=(r.nearMiss||0)>0;
  if(nearStat.hidden!==!showNear)nearStat.hidden=!showNear;
  if(showNear)writeHUD($('nearMisses'),r.nearMiss);
 }
 const draftStat=$('draftStat');
 if(draftStat){
  const showDraft=r.draft>.3&&r.departed&&!r.air;
  if(draftStat.hidden!==!showDraft)draftStat.hidden=!showDraft;
  if(showDraft)writeHUD($('draftGain'),'+'+Math.round(DRAFT_TOP*clamp((r.draft-.28)/.72,0,1)));
 }
 const glideStat=$('glideStat');
 if(glideStat){
  const showGlide=!!r.air;
  if(glideStat.hidden!==!showGlide)glideStat.hidden=!showGlide;
  if(showGlide){
   writeHUD($('glideAlt'),Math.max(0,Math.round(r.airHeight||0)));
   const spot=pyramidSpot(r.z);
   writeHUD($('glideLand'),spot?Math.max(0,Math.ceil(spot.land-r.z)):0);
  }
 }
 const ringStat=$('ringStat');
 if(ringStat){
  const showRings=r.rings.length>0;
  if(ringStat.hidden!==!showRings)ringStat.hidden=!showRings;
  if(showRings){
   let taken=0;for(const ring of r.rings)if(ring.taken)taken++;
   writeHUD($('ringGain'),taken);writeHUD($('ringMax'),'/ '+r.rings.length);
   // The pickup count gives a quick pop so the ring cue also lands on HUD.
   writeStyle($('ringGain'),'transform',`scale(${cssNumber(1+.32*Math.min(1,(r.ringFlash||0)/.4),2)})`);
   // While gliding, name the next hoop's lane and distance. The rings sit
   // below the flight path, so this keeps the next steering target readable
   // even when the speedometer or dashboard crops its lower arc.
   const ringNext=$('ringNext');
   if(ringNext){
    const spot=r.air?pyramidSpot(r.z):null;
    const hintOn=typeof drivePrefs==='undefined'||drivePrefs.ringHint!=='off';
    const next=spot&&hintOn?r.rings.find(ring=>!ring.taken&&ring.z>r.z-2.4&&ring.z<spot.land):null;
    if(ringNext.hidden!==!next)ringNext.hidden=!next;
    if(next){
     writeHUD($('ringNextLane'),next.x>1.5?'右':next.x<-1.5?'左':'中');
     writeHUD($('ringNextDist'),Math.max(0,Math.ceil(next.z-r.z)));
    }
   }
  }
 }
 const prompt=$('prompt');writeHUD(prompt,count>0?Math.ceil(count/.8):r.showGo>0?'GO!':'');
 const launchNow=state==='ready'?count>0&&count<=PERFECT_START:(state==='run'&&!r.departed&&r.goAt!==null&&r.ambience-r.goAt<=PERFECT_HOLD);
 if(prompt.classList)prompt.classList.toggle('launchNow',launchNow);
 if(prompt.textContent){const t=count>0?(count/.8)%1||1:r.showGo/.72;writeStyle(prompt,'transform',`translate(-50%,-50%) scale(${cssNumber(.9+.26*t*t*t,2)})`);writeStyle(prompt,'opacity',cssNumber(clamp(t*4,0,1),2))}
 const notice=$('notice');writeHUD(notice,r.noteTime>0?r.note:'');writeStyle(notice,'color',r.noteColor);writeStyle(notice,'opacity',cssNumber(clamp(r.noteTime*4,0,1),2));
 const turn=upcomingTurn(r),bend=$('bend'),pace=$('pace');
 const advice=cornerAdvisory(r,turn);
 if(bend.hidden!==!turn)bend.hidden=!turn;
 if(pace.hidden!==!advice)pace.hidden=!advice;
 if(advice){
  const {warning,target}=advice;
  if(pace.dataset.level!==warning)pace.dataset.level=warning;
  writeHUD($('paceTip'),warning==='safe'?'建议':warning==='brake'?'刹至':'收油');
  writeHUD($('paceSpeed'),target);
 }
 if(turn){
  const [start,,strength]=turn,sharp=Math.abs(strength)>=1.1,distance=start-r.z;
  const icon=turn[3]?'#quarter':'#go',use=$('bendIcon');
  if(use.getAttribute?.('href')!==icon)use.setAttribute?.('href',icon);
  writeHUD($('bendName'),(strength>0?'右':'左')+(turn[3]?'直角弯':sharp?'急弯':'弯'));
  writeHUD($('bendDist'),distance>5?Math.ceil(distance/5)*5+' m':'入弯');
  if(!bendSvg)bendSvg=bend.querySelector('svg');
  if(bendSvg)writeStyle(bendSvg,'transform','scaleX('+Math.sign(strength)+')');
  bend.classList.toggle('sharp',sharp);
 }
 globalThis.RushMinimap?.update(r,{state,menu});
}
