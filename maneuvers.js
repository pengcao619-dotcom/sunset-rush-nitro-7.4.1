// Discrete commands share the fixed-step clock with collisions and nitro.
const CUT_TIME=.49,CUT_RECHARGE=2.4,JUMP_TIME=1.42,JUMP_RECHARGE=7.5;
const ROLL_WINDOW=.56,ROLL_END=JUMP_TIME-.12;
const PERFECT_LANDING=1.05;
const AIR_DRAG=1.18;
// Dampen only outward input near a shoulder. Steering back in remains
// fully available. Prediction and the real flight use this same response.
function airSteering(steer,offset,roll){
 const edge=steer*offset>0?easeFork((Math.abs(offset)-1.85)/1.55):0;
 return steer*(1-.92*edge)*(roll?1.25:3.35);
}
// Follow the bend with the road, leaving the driver in charge of the line.
// Ease away from a projected edge, never snap the body to a waypoint.
// After touchdown the extra shoulder progressively feeds into the merge.
function deckVelocity(b,d,x,vel,steer,speed,wet,dt){
 const g=b.gap,offset=x-b.side*BRIDGE_CENTRE;
 const ratio=clamp(speed/TOP,0,1.4),grip=tyreGrip(wet);
 const motion=clamp(speed/32,0,1);
 const lineUp=easeFork((d-g.lip+86)/61)*(1-easeFork((d-g.far-15)/60));
 const mouth=easeFork((52-d)/28);
 const release=easeFork((d-b.length+45)/45);
 const curveLoad=forkPose(b,d).turn*cornerForce(routeTier())*ratio*ratio;
 const input=steer*(4.65-1.38*lineUp)*grip;
 const ahead=offset+vel*.23;
 const room=deckHalf(b,d)-1.78;
 const out=easeFork((Math.abs(ahead)-room*.52)/(room*.45));
 const steerIn=input*(input*ahead>0?1-out:1);
 const shoulder=-Math.sign(ahead)*Math.max(0,Math.abs(ahead)-.85);
 const correction=shoulder*(.76+1.55*mouth+.6*lineUp+1.8*out);
 // A late, boosted entry has less time on the shared pavement.
 const opening=mouth*clamp((ratio-.94)*3,0,1)*Math.max(0,-offset*b.side-1.75);
 const guided=steerIn-curveLoad*(.17-.14*lineUp)+correction+b.side*opening*1.25;
 const target=mix(guided,steer*6.6*grip-curveLoad,release)*motion;
 const tau=.115+.045*ratio+.035*wet-.034*mouth;
 return mix(vel,target,1-Math.exp(-dt/tau));
}
const rollLimit=r=>r.bridgeJet?292:270;
const rollEnd=r=>r.bridge?r.bridge.duration-.08:ROLL_END;
const rollWindow=r=>Math.min(ROLL_WINDOW,rollEnd(r)-.44);
function bridgeState(){
 return {bridge:null,bridgeJet:false,bridgeRolls:0,landings:0,falls:0};
}
function newMoves(){
 return {cutRequest:0,cutSide:0,cutAge:0,cutDistance:0,cutWait:0,cuts:0,
  jumpRequest:false,jumping:false,jumpAge:0,jumpHeight:0,jumpWait:0,jumps:0,rollStart:0,
  rollSide:0,rollAngle:0,rolls:0,overCars:0,vaults:0,badLanding:false,
  rollJet:0,rollJetTime:0,...bridgeState()};
}
function requestMove(action,side=0){
 if(state!=='run'||!race?.departed)return;
 if(action==='cut')race.cutRequest=side||Math.sign(keys.right-keys.left)||2;
 if(action==='jump')race.jumpRequest=true;
}
function cutChoice(r,side){
 const lane=clamp(Math.round(r.x/4.18)+1,0,2)+side;
 if(lane<0||lane>2)return null;
 const target=lanes[lane];
 let clearance=65;
 for(const v of r.cars){
  if(v.done||separated(r,v)||Math.abs(r.x+carAcross(r,v)-target)>2.8)continue;
  const gap=roadGap(v.z-r.z),closing=(r.speed-v.speed)/3.6;
  const soon=gap-closing*CUT_TIME;
  clearance=Math.min(clearance,gap*soon<=0?0:Math.min(Math.abs(gap),Math.abs(soon)));
 }
 return {side,clearance,distance:target-r.x};
}
function startCut(r,side){
 if(r.shortcut){msg('近道内保持车道','#61ffcf',.65);return}
 const auto=side===2;
 const options=(auto?[-1,1]:[side]).map(s=>cutChoice(r,s)).filter(Boolean)
  .sort((a,b)=>b.clearance-a.clearance);
 const move=options[0];
 if(!move||auto&&move.clearance<6){
  msg(move?'两侧有车':'已在外侧车道','#ffe9a4',.65);return;
 }
 r.cutAge=0;r.cutWait=CUT_RECHARGE;r.cutDistance=move.distance;
 r.cutSide=move.side;r.cuts++;
 sfx('cut');msg(move.side<0?'向左闪避':'向右闪避','#77fff3',.5);
}
function startJump(r){
 if(r.shortcut){msg('断桥边缘自动起跳','#ffe493');return}
 r.jumping=true;r.jumpAge=0;r.jumpWait=JUMP_RECHARGE;r.jumps++;r.badLanding=false;
 r.rollStart=r.rollAngle=r.overCars=0;r.trailCount=0;
 sfx('jump');msg('腾空 · '+(typeof isPhoneMode==='function'&&isPhoneMode()?'点跃车':'按 F')+' 翻滚','#ffed87',.65);
}
// The lip sets the vertical impulse. Below the design speed less energy
// reaches the suspension. Above it the extra speed increases horizontal range.
function launchBridge(v,overshoot){
 const g=v.shortcut.gap,speed=Math.max(.01,v.speed);
 const up=g.up*Math.min(1,speed/g.min);
 const duration=(up+Math.sqrt(up*up+2*g.gravity*g.drop))/g.gravity;
 v.bridge={speed,up,duration,fall:0,age:overshoot*3.6/speed};
 v.jumping=true;v.jumpHeight=0;v.badLanding=false;
 if(!v.rival){
  if(v.practice)v.takeoffSpeed=Math.floor(speed);
  v.jumps++;v.rollStart=v.rollAngle=v.overCars=v.trailCount=0;
  v.cutSide=0;v.rollJet=v.noteTime=0;sfx('jump');
 }else v.attack=v.sliding=0;
}
function recoverBridge(v){
 // Rejoin behind the takeoff on the main road, away from passing cars.
 // This loses real race distance and cannot count towards a shortcut.
 const b=v.shortcut,others=race.cars;
 let z=b.start+76,lane=1;
 outer:for(let setback=0;setback<=50;setback+=10){
  for(const i of [1,1-b.side,1+b.side]){
   const clear=u=>u===v||u.done||splitRoad(u)||Math.abs(u.x-lanes[i])>3||Math.abs(roadGap(u.z-(z-setback)))>9;
   if(clear(race)&&others.every(clear)){z-=setback;lane=i;break outer}
  }
 }
 v.falls++;v.shortcut=v.bridge=null;v.jumping=false;
 v.jumpAge=v.jumpHeight=v.lateral=v.kick=0;v.x=lanes[lane];v.z=z;v.speed=92;
 if(v.rival){
  v.jetLeft=v.driveJet=v.planIn=0;v.lane=lane;
  v.padIndex=0;while(race.pads[v.padIndex]?.z<z)v.padIndex++;
 }else{
  v.rollAngle=v.rollStart=v.scrape=v.wall=v.steer=v.heading=v.slip=v.slipRate=v.follow=0;
  v.rearSteer=v.axleOffset=v.axleSpeed=0;
  v.sprint=v.boost=v.nitroHigh=v.precisionJet=false;v.rollJet=v.sprintTime=v.boostLeft=0;
  v.draft=v.chain=v.chainLeft=v.trailCount=0;v.landAt=null;
  v.safe=.45;v.impact=v.lock=v.recovery=0;v.nitroRequest=v.jumpRequest=false;
  msg('救援回主路 · 近道失效','#ffb475',1.5);
 }
}
// Available half-width for the centre of a rotated car, allowing for the rail.
function landingRoom(b,d,heading=0){
 return deckHalf(b,d)-.35-CAR_W*Math.cos(heading)-CAR_L*Math.abs(Math.sin(heading));
}
// Estimate where the car will touch down if the driver releases steering.
// Look through the last few metres of curve, then integrate the airborne
// lateral damping and remaining steering lock. No steering is applied here.
function landingAim(r,b,d){
 const g=b.gap,f=r.bridge,speed=Math.max(1,r.speed);
 let x=r.x,vel=r.lateral,steer=r.steer,kick=r.kick;
 const rate=steeringRate(speed);
 if(!f){
  const dt=Math.min(2,Math.max(0,g.lip-d)*3.6/speed)/18;
  for(let i=0;i<18;i++){
   steer*=Math.exp(-dt*rate);
   vel=deckVelocity(b,d+speed/3.6*dt*i,x,vel,steer,speed,r.roadWet,dt);
   x+=(vel+kick)*dt;kick*=Math.exp(-6.5*dt);
  }
 }
 const t=Math.max(0,(f?.duration??g.duration)-(f?.age??0));
 const coast=(1-Math.exp(-AIR_DRAG*t))/AIR_DRAG;
 const impulse=airSteering(steer,x-b.side*BRIDGE_CENTRE,r.rollStart);
 const residual=impulse*(coast-(1-Math.exp(-rate*t))/rate)/(rate-AIR_DRAG);
 return x+vel*coast+residual+kick*(1-Math.exp(-6.5*t))/6.5-b.side*BRIDGE_CENTRE;
}
function updateBridge(v,dt){
 const f=v.bridge,b=v.shortcut,g=b.gap;
 if(f.fall){
  f.fall+=dt;v.jumpHeight-=dt*(5+22*f.fall);
  if(f.fall>=.52)recoverBridge(v);
  return;
 }
 const t=f.age,d=deckDistance(b,v.z);
 v.jumpAge=Math.max(.0001,t);
 const altitude=g.base+g.rise+.055+f.up*t-.5*g.gravity*t*t;
 v.jumpHeight=altitude-deckElevation(b,d);
 if(!v.rival&&v.rollStart)updateRoll(v);
 // Evaluate the descending crossing analytically. A short flight must not
 // succeed just because a tick straddled the vertical face of the far deck.
 if(t+1e-8<f.duration)return;
 const range=f.speed*f.duration/3.6;
 const offset=Math.abs(v.x-b.side*BRIDGE_CENTRE);
 const short=range+1e-6<g.span;
 if(short||offset>landingRoom(b,g.lip+range,v.rival?0:v.heading)){
  f.fall=.001;v.badLanding=true;v.speed=0;
  // A failed landing drops just in front of the cut face.
  if(short){
   v.z=deckProgress(b,Math.min(d,g.far-3));
   v.jumpHeight=altitude-driverHeight(v);
  }
  if(!v.rival){
   v.rollStart=v.rollAngle=0;v.boostLeft=v.sprintTime=v.rollJet=0;
   msg(short?'速度不足 · 未飞过缺口':'落点偏离 · 掉出桥面','#ff8864',1);sfx('hit');
  }
  return;
 }
 v.bridge=null;v.landings++;v.jumping=false;v.jumpAge=v.jumpHeight=0;
 if(v.rival){v.driveJet=1.12;v.planIn=0;return}
 // Tyres absorb outward motion on touchdown. Preserve the chosen line
 // and let the shoulder taper without a second collision on the next tick.
 if((v.x-b.side*BRIDGE_CENTRE)*v.lateral>0)v.lateral*=1-.78*easeFork((offset-1.65)/1.72);
 const rolled=!!v.rollStart,centre=offset<PERFECT_LANDING;
 if(v.practice)v.centreLanding=centre&&!keys.brake;
 v.landAt=v.ambience;v.landX=v.x;v.landZ=v.z;v.rollStart=v.rollAngle=0;
 v.rolls+=+rolled;
 if(!keys.brake&&(rolled||centre)){
  v.bridgeJet=true;v.bridgeRolls+=+rolled;
  v.rollJet=rolled?1.35:.72;
  v.speed=Math.max(v.speed,Math.min(rollLimit(v),v.speed+(rolled?32:16)));
  v.peak=Math.max(v.peak,v.speed);v.ignitedAt=v.ambience;
  chargeN((rolled?12:0)+(centre?8:0));sfx('nitro');
  msg((rolled?'断桥翻滚':'精准落地')+' · 喷射 '+v.rollJet.toFixed(2)+' s','#ffdb8c',1);
 }else{msg('跨过断桥','#81ffce',.8);sfx('pass')}
}
const canRoll=r=>r.jumping&&!r.bridge?.fall&&r.jumpAge<=rollWindow(r)&&!r.rollStart&&!r.badLanding;
function updateRoll(r){
 const f=clamp((r.jumpAge-r.rollStart)/(rollEnd(r)-r.rollStart),0,1);
 r.rollAngle=-r.rollSide*TAU*f*f*(3-2*f);
}
function stepMoves(r,dt,direction){
 const jump=r.jumpRequest,side=r.cutRequest;
 r.jumpRequest=false;r.cutRequest=0;
 r.cutWait=Math.max(0,r.cutWait-dt);r.jumpWait=Math.max(0,r.jumpWait-dt);
 if(jump&&canRoll(r)){
  r.rollStart=Math.max(dt,r.jumpAge);r.rollSide=Math.sign(direction)||Math.sign(-r.x)||1;
  sfx('cut');msg('空中翻滚','#ffd07d',.65);
 }else if((jump||side)&&!r.jumping&&!r.cutSide&&!r.air&&!r.lock&&!r.impact&&!r.drifting&&!keys.brake){
  const wait=jump?r.jumpWait:r.cutWait,need=jump?100:65;
  if(r.speed<need)msg((jump?'跃车':'闪避')+' 需要 '+need+' km/h','#ffe1a3',.75);
  else if(!wait){
   if(jump)startJump(r);
   else startCut(r,side);
  }
 }
 if(r.cutSide&&keys.brake)r.cutSide=0;
 if(r.jumping&&!r.bridge){
  r.jumpAge=Math.min(JUMP_TIME,r.jumpAge+dt);
  const t=r.jumpAge/JUMP_TIME;
  // Ballistic arc. At 2.65 m there is clearance over a road car,
  // but the takeoff and landing phases still test normal body contact.
  r.jumpHeight=10.6*t*(1-t);
  if(r.rollStart)updateRoll(r);
 }
}
function landJump(r){
 if(r.bridge||r.jumpAge<JUMP_TIME)return;
 r.landAt=r.ambience;r.landX=r.x;r.landZ=r.z;
 const rolled=!!r.rollStart;
 r.jumping=false;r.jumpAge=r.jumpHeight=r.rollStart=r.rollAngle=0;
 if(r.badLanding)return;
 r.rolls+=+rolled;r.vaults+=r.overCars;
 const reward=(rolled?12:0)+Math.min(20,r.overCars*10);
 // This jet has its own clock so it cannot consume or reset a paid
 // nitro stage. Its acceleration is useful even with a full tank.
 if(rolled&&!keys.brake&&!r.scrape){
  r.bridgeJet=false;r.rollJet=.95;
  r.speed=Math.max(r.speed,Math.min(rollLimit(r),r.speed+20));
  r.peak=Math.max(r.peak,r.speed);r.ignitedAt=r.ambience;
  sfx('nitro');
 }
 if(reward){
  const gain=Math.min(reward,100-r.charge);
  chargeN(reward);
  const title=r.rollJet?'落地喷射'+' '+r.rollJet.toFixed(2)+'s':rolled?'翻滚落地':'飞越 '+r.overCars+' 辆';
  msg(title+(gain>=.5?' · 氮气 +'+Math.round(gain):' · 氮气已满'),'#ffda83',1.15);
 }else msg('平稳落地','#87eedc',.6);
 sfx(rolled?'chargedPlus':'pass');
}
function maneuverSpeed(r,dt,load){
 if(r.bridge){
  if(r.bridge.fall)return 0;
  const offset=r.x-r.shortcut.side*BRIDGE_CENTRE;
  return r.lateral+dt*(airSteering(r.steer,offset,r.rollStart)-r.lateral*AIR_DRAG);
 }
 if(r.jumpAge)return r.lateral+dt*(r.steer*(r.rollStart?1.4:4.2)-load*.44-r.lateral*1.35);
 if(!r.cutSide)return null;
 // Integrating a smoothstep moves by one lane on a straight. Each step
 // still goes through the contact solver. A rail or a car cancels the cut.
 const smooth=t=>t*t*(3-2*t),a=r.cutAge/CUT_TIME;
 r.cutAge=Math.min(CUT_TIME,r.cutAge+dt);
 const b=r.cutAge/CUT_TIME;
 const velocity=(smooth(b)-smooth(a))*r.cutDistance/dt-load*.28;
 if(b>=1)r.cutSide=0;
 return velocity;
}
// The front bumper must reach the next car after lift-off and the tail
// must clear it before descent. This cue assumes the current closing speed.
function vaultWindow(r){

 let gap=Infinity,closing=0;
 for(const car of r.cars){
  if(car.done||separated(r,car)||car.jumpHeight>1.6||Math.abs(carAcross(r,car))>2.3)continue;
  const dz=carGap(r,car);
  if(dz<0||dz>=gap)continue;
  gap=dz;closing=(r.speed-car.speed)/3.6;
 }
 return closing>0&&gap>2*CAR_L+.30*closing&&gap<1.10*closing-2*CAR_L;
}
function showMoves(r){
 const windowOpen=canRoll(r);
 function action(id,wait,recharge,label,ready,active){
  const button=$(id+'Button'),key=$(id+'Key');
  const text=active||!wait?label:(Math.ceil(wait*10)/10).toFixed(1)+'s';
  writeHUD($(id+'Label'),text);
  writeHUD($(id+'KeyText'),text===label?label:label+' '+text);
  const state=active?'active':wait?'cool':ready?'ready':'idle';
  if(button.dataset.phase!==state)button.dataset.phase=key.dataset.phase=state;
  const elapsed=id==='jump'&&windowOpen?r.jumpAge/rollWindow(r):active?0:wait/recharge;
  writeStyle($(id+'Arc'),'strokeDashoffset',cssNumber(elapsed*100,1));
 }
 const clear=!r.drifting&&!r.air&&!r.jumping&&!r.cutSide&&!r.impact&&!r.lock&&!r.brake;
 const jumpReady=clear&&r.speed>=100&&!r.shortcut;
 const now=jumpReady&&!r.jumpWait&&guidanceOn()&&vaultWindow(r);
 action('cut',r.cutWait,CUT_RECHARGE,r.shortcut?'近道':'闪避',clear&&!r.shortcut&&r.speed>=65,!!r.cutSide);
 action('jump',r.shortcut?0:r.jumpWait,JUMP_RECHARGE,windowOpen?(r.bridge?'按下翻滚':'再按翻滚'):r.rollStart?'翻滚中':r.bridge?.fall?'坠落':r.jumping?'腾空':r.shortcut?'近道':now?'现在跃车':'跃车',
  jumpReady,r.jumping);
 $('hud').classList.toggle('vaultWindow',!!now||windowOpen);
 $('rollClock').hidden=!windowOpen;
 if(windowOpen)writeStyle($('rollClock'),'transform','scaleX('+cssNumber(1-r.jumpAge/rollWindow(r))+')');
}
