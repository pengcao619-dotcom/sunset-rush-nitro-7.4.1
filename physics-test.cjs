const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const base = __dirname;
const nodes = new Map();
function node(id) {
  if (!nodes.has(id)) {
    const classes = new Set();
    nodes.set(id, {
      textContent: '', hidden: false, style: {}, dataset: {},
      classList: {
        toggle(name, force) {
          if (force === undefined ? !classes.has(name) : force) classes.add(name);
          else classes.delete(name);
        },
        contains(name) { return classes.has(name); }
      },
      querySelector() { return node(id + ':child'); }
    });
  }
  return nodes.get(id);
}
const document = {
  getElementById(id) {
    return id === 'art' ? { getContext: () => ({}) } : node(id);
  }
};
const sounds = [];
const context = vm.createContext({
  document,
  console,
  drivePrefs:{weather:'auto',notes:'guide',opponents:'course'},
  sfx: type => sounds.push(type),
  localStorage: { getItem: () => null, setItem: () => {} }
});
const sceneSource = fs.readFileSync(path.join(base, 'scene.js'), 'utf8');
const raceSource = fs.readFileSync(path.join(base, 'race.js'), 'utf8');
vm.runInContext(sceneSource, context, { filename: 'scene.js' });
for(const file of ['events.js','maneuvers.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),context,{filename:file});
vm.runInContext(fs.readFileSync(path.join(base,'weather.js'),'utf8'),context,{filename:'weather.js'});
vm.runInContext(`
  let timeTrial=false,finishCount=0;
  function finishRace(){finishCount++;state='finish'}
`, context);
vm.runInContext(raceSource + `
  this.__raceTest={
    get routes(){return tracks},get loops(){return loopTracks},
    requestMove,medalFor,forkView,forkPose,deckProgress,deckDistance,carAcross,driverCurve,driverHeight,driverSlope,portLookAhead,portElevation,deckElevation,
    setTrack(i,solo){track=i;route=tracks[i];timeTrial=solo;state='run';race=newRace();return race},
    setCustomRoute(r,solo){route=r;timeTrial=solo;state='run';race=newRace();return race},
    get race(){return race}, get end(){return END()}, get state(){return state},
    get finishCount(){return finishCount}, get keys(){return keys},
    touchAccelerate, createWeather, tick(dt){tick(dt)}, hit(side){hit(side,false)}, showHUD(){showHUD()},
    bend(z){return curve(z)}, moveOthers(dt){moveOthers(race,dt)}
  };
`, context, { filename: 'race.js' });
const game = context.__raceTest;
const step = 1 / 90;
const press = values => Object.assign(game.keys, { forward: 1, reverse: 0, left: false, right: false, brake: false }, values);
const holdCentered = () => { game.race.x = 0; game.race.steer = 0; game.race.kick = 0; };
const runSteps = count => {
  for (let i = 0; i < count; i++) {
    game.tick(step);
    holdCentered();
  }
};

const routes = Array.from(game.routes);
assert.equal(routes.length,1);
assert.equal(routes[0].name,'星港不夜城');
assert.equal(routes[0].km,4.5);
const weather=game.createWeather();
for(const [pref,name] of [['auto','night'],['clear','clear'],['storm','storm']]){
 weather.setPreference(pref);weather.snap(0,routes[0]);
 assert.equal(weather.update(0,routes[0]).name,name);
}
for (const [index, route] of routes.entries()) {
  assert.ok([0, 1, 2].includes(route.tier), `${route.name}: tier must be 0, 1, or 2`);
  assert.ok(Array.isArray(route.bends), `${route.name}: bends must retain their array format`);
  assert.ok(Number.isFinite(route.seed), `${route.name}: seed must be numeric`);
  assert.ok(Number.isFinite(route.km) && route.km > 0, `${route.name}: km must be positive`);

  const r = game.setTrack(index, true);
  assert.equal(r.timeTrial, true, `${route.name}: time trial mode flag`);
  assert.equal(r.cars.length, 0, `${route.name}: time trial must have no rivals or traffic`);
  assert.equal(r.place, 1, `${route.name}: time trial position`);
  for (const field of ['drifting', 'driftCharge', 'sprints', 'sprint', 'sprintTime', 'rearLoad', 'slip', 'driftRunout', 'fx']) {
    assert.ok(Object.hasOwn(r, field), `${route.name}: ${field} must be initialized`);
  }

  r.pads = [];
  press({});
  const start = game.finishCount;
  let ticks = 0;
  while (game.state === 'run' && ticks < 30000) {
    game.tick(step);
    holdCentered();
    ticks++;
  }
  assert.equal(game.state, 'finish', `${route.name}: did not finish after ${ticks} fixed steps`);
  assert.equal(game.finishCount, start + 1, `${route.name}: finish callback should fire once`);
  assert.equal(r.z, route.km * 1000, `${route.name}: finish position must equal END()`);
  assert.ok(Number.isFinite(r.time) && r.time > 0, `${route.name}: finish time must be finite`);
}

let r = game.setTrack(0, false);
assert.equal(r.cars.filter(car => car.rival).length, 7, '8-car mode must start seven rivals');
assert.ok(r.cars.some(car => !car.rival), '8-car mode must include traffic');
assert.equal(r.timeTrial, false);

// Both modes use the same accelerator and brake. Neither steering nor
// pressing the brake starts the timer, and a held brake never selects reverse.
for (const solo of [true,false]) {
 const run=game.setTrack(0,solo);press({forward:0,brake:true});runSteps(90);
 assert.deepEqual([run.time,run.z,run.speed,run.charge],[0,0,0,50]);
 press({forward:0,left:true});runSteps(45);assert.equal(run.z,0);
 press({});runSteps(9);const first=run.speed;
 runSteps(9);assert(first>0&&run.speed>2*first&&!run.boost&&run.fx===0);
 runSteps(180);assert(run.speed>75&&run.speed<118&&!run.boost);
 runSteps(100);assert(!run.boost&&run.speed>118&&run.charge===50);
 const release=run.z,v=run.speed;
 press({forward:0});runSteps(90);
 assert(run.z>release+30&&run.speed>v*.85&&run.speed<v&&!run.boost&&!run.brake);
 press({forward:0,brake:true});runSteps(10);assert(run.brake&&run.speed>0);
 runSteps(300);assert.equal(run.speed,0);const stopped=run.z;
 runSteps(45);assert.equal(run.z,stopped);
}
// Releasing a perfect start still coasts. Only a charged drift can propel
// the car across a pedal change.
const launch=game.setTrack(0,true);
launch.goAt=0;press({});runSteps(12);assert(launch.perfect&&launch.sprint);
const launchSpeed=launch.speed;press({forward:0});runSteps(3);
assert(!launch.sprint&&launch.speed<launchSpeed);
// Touch starts cruise once. Only another tap spends one cell.
const mobile=straight(0);
mobile.departed=false;
game.touchAccelerate();runSteps(300);game.showHUD();
assert(mobile.cruise&&mobile.speed>118&&!mobile.boost);
assert.equal(node('forwardLabel').textContent,'喷气');
const reserve=mobile.charge;
game.touchAccelerate();runSteps(1);game.showHUD();
assert(mobile.boost&&mobile.charge===reserve-25);
assert.equal(node('forwardLabel').textContent,'喷射中');
game.touchAccelerate();runSteps(30);game.showHUD();
assert(mobile.boost&&mobile.charge===reserve-25&&!mobile.nitroHigh);
assert.equal(node('forwardLabel').textContent,'再按二段');
game.touchAccelerate();runSteps(1);game.showHUD();
assert(mobile.nitroHigh&&mobile.charge===reserve-50&&mobile.boostLeft>1.6);
assert.equal(mobile.secondJets,1);assert.equal(mobile.perfectJets,0);
assert.equal(node('forwardLabel').textContent,'二段');
runSteps(110);assert(mobile.nitroHigh&&mobile.speed>292);
press({forward:0,brake:true});runSteps(1);assert(!mobile.boost&&mobile.brake);
for(let n=0;n<320&&Math.round(mobile.speed)>0;n++)game.tick(step);
game.showHUD();
assert.equal(mobile.speed,0);assert(!mobile.cruise);
assert.equal(node('forwardLabel').textContent,'加速');
press({forward:0});runSteps(30);assert.equal(mobile.speed,0);
game.touchAccelerate();runSteps(5);assert(mobile.speed>0&&!mobile.boost);
const lowReserve=straight(150);lowReserve.charge=24;
lowReserve.nitroRequest=true;press({});runSteps(120);
assert(!lowReserve.boost&&lowReserve.charge===24,'driving alone does not refill nitro');
lowReserve.charge=25;runSteps(1);
assert(!lowReserve.boost,'refuelling must not trigger a stale press');
lowReserve.nitroRequest=true;runSteps(2);assert(lowReserve.boost);
game.hit(1);runSteps(55);assert(!lowReserve.boost&&lowReserve.boostLeft===0);
const perfectJet=straight(185);
perfectJet.nitroRequest=true;runSteps(44);game.showHUD();
assert(!node('nitroTiming').hidden&&node('hud').classList.contains('precision'));
const beforeShift=perfectJet.boostLeft;
perfectJet.nitroRequest=true;runSteps(1);game.showHUD();
assert.equal(perfectJet.charge,0);assert.equal(perfectJet.perfectJets,1);
assert(Math.abs(perfectJet.boostLeft-beforeShift+step-.96)<1e-6);
assert(node('nitroTiming').hidden&&perfectJet.precisionJet);
game.hit(1);assert(!perfectJet.boost&&!perfectJet.precisionJet);
const lateJet=straight(185);
lateJet.nitroRequest=true;runSteps(64);lateJet.nitroRequest=true;runSteps(1);
assert(lateJet.charge===25&&!lateJet.nitroHigh&&lateJet.secondJets===0);
// Isolate resistance from collisions and corners. No steering overrides.
function straight(speed){
 const car=game.setCustomRoute({km:4,tier:0,seed:3,bends:[]},true);
 Object.assign(car,{departed:true,z:200,speed,countdown:0,pads:[]});press({forward:0});return car;
}
for(const speed of [-44,-.02,.02,20,100,214,292]){
 const car=straight(speed);let ticks=0;
 while(car.speed&&ticks<3600){
  const {speed:v,z}=car;game.tick(step);ticks++;
  assert(!car.brake&&Math.abs(car.speed)<Math.abs(v)&&car.speed*v>=0);
  assert((car.z-z)*v>=0&&Math.abs(car.speed-v)<.36);
  if(speed===100&&ticks===90){assert(car.speed>91&&car.speed<94);assert(car.z>226&&car.z<228)}
 }
 assert.equal(car.speed,0);const atRest=car.z;game.tick(step);assert.equal(car.z,atRest);
 console.log(`Coast ${speed} km/h: ${(ticks*step).toFixed(2)} s, ${(atRest-200).toFixed(2)} m`);
}
const turn=straight(100);press({forward:0,right:true});for(let i=0;i<18;i++)game.tick(step);
assert(turn.x>.30&&turn.x<.41&&turn.speed>97&&!turn.brake,'speed-dependent turn-in builds progressively');const x=turn.x,steer=turn.steer;
press({forward:0});game.tick(step);assert(turn.steer>0&&turn.steer<steer&&turn.x>x);
for(let i=0;i<65;i++)game.tick(step);assert(turn.steer===0&&turn.x>x+.7&&turn.x<x+1.4&&turn.speed>90);
press({forward:0,brake:true});game.tick(step);assert(turn.brake&&turn.speed>0);
runSteps(60);assert(turn.speed>30&&turn.speed<65);runSteps(90);assert.equal(turn.speed,0);
press({});game.tick(step);assert(turn.speed>0&&!turn.brake);
// Use tyre travel and steering throughout the brake-induced slide. Never centre the test car.
function advance(n){for(let i=0;i<n;i++)game.tick(step)}
function entry(speed=185){
 const car=game.setTrack(0,true);
 Object.assign(car,{z:532,speed,departed:true,countdown:0,throttle:1});
 press({brake:true,right:true});return car;
}
for(const block of [{speed:95},{impact:.8}]){
 const car=Object.assign(entry(),block),start=car.speed;
 advance(20);assert(car.brake&&car.speed<start);
}
r=entry();advance(9);assert(r.brake);press({});advance(3);assert(!r.sprints);
r=entry();press({brake:true});advance(30);assert(!r.drifting&&!r.driftCharge);
r=entry();press({brake:true,left:true});advance(20);assert(r.brake);
r=entry();r.z=150;advance(22);assert(!r.drifting&&!r.driftCharge);
// A very short slide contributes some nitro, with no sudden speed cut.
r=entry();advance(40);press({});advance(2);
assert(!r.drifting&&!r.sprints&&r.charge>50&&r.charge<58&&r.speed>165);
r=entry(105);advance(12);assert(r.drifting,'qualify at the displayed entry speed');
// Brake steering rotates the car around the front contact patches.
for(const side of [1,-1]){
 r=entry();if(side<0)r.z=1390;
 press({brake:true,right:side>0,left:side<0});advance(40);
 const front=r.x+1.379*Math.sin(r.heading),rear=r.x-1.36*Math.sin(r.heading);
 assert(r.rearSteer*side<-.11&&r.heading*side>.5);
 assert(Math.abs(front)<.45&&rear*side< -1.1,'tail swings while the nose holds its line');
 press({});advance(45);assert(Math.abs(r.rearSteer)<.002&&Math.abs(r.axleOffset)<.01);
}
// Same corner, same entry. Less lock should give a wider line rather
// than ending the slide. Lifting the throttle shortens the slide.
function steerThrough(turn,gas=1){
 const car=entry();advance(45);press({brake:true,right:turn,forward:gas});advance(95);
 assert(car.drifting&&!car.contact&&!car.lock&&!car.sprints&&car.charge===50);
 return car;
}
const tight=steerThrough(1),partial=steerThrough(.55),wide=steerThrough(0),lifted=steerThrough(1,0);
assert(tight.x>partial.x+1&&partial.x>wide.x+1);
assert(tight.slip>partial.slip&&partial.slip>wide.slip&&wide.slip>.15);
assert(tight.speed>lifted.speed+12&&tight.z>lifted.z+1.5);
assert(tight.driftCharge>wide.driftCharge&&tight.rearTravel<tight.frontTravel);
r=steerThrough(0);game.showHUD();
assert.equal(node('driftLabel').textContent,'松刹小喷');
const exitSpeed=r.speed;
press({forward:0});advance(18);
assert(r.sprint&&r.sprints===1&&r.speed>exitSpeed&&r.exitCharge===1&&r.charge===58);
advance(90);assert(!r.sprint&&r.sprints===1);
// The pink tier survives full lock, an extended neutral arc and a scrape.
for(const exit of ['lock','neutral','contact']){
 r=entry(214);r.z=1568;advance(158);game.showHUD();
 assert.equal(node('driftLabel').textContent,'松刹强喷');
 assert(r.drifting&&r.brake&&r.slip>.59&&!r.lock&&!r.contact&&r.speed>160);
 const stored=r.driftCharge;
 if(exit==='neutral'){press({brake:true});advance(65)}
 if(exit==='contact'){game.hit(1);assert(r.drifting&&r.driftCharge===stored&&!r.sprint)}
 assert(r.driftCharge>=stored);
 press({});advance(1);
 assert(r.sprint&&r.exitCharge===2&&r.strongSprints===1&&r.sprintTime>=1.62&&r.charge===75);
 assert(r.slip>0,'yaw settles progressively on exit');
 advance(40);assert(Math.abs(r.slip)<.025&&r.sprints===1);
}
// Link both directions of the tunnel chicane with the brake still held.
r=entry(195);r.z=1281;
for(let j=0;j<287;j++){
 press({brake:true,right:r.z<1355,left:r.z>=1369});
 const last=r.slip,stored=r.driftCharge;
 advance(1);assert(Math.abs(last-r.slip)<.037&&r.driftCharge>=stored);
}
assert(r.bestLink===2&&r.slip<-.4&&!r.contact);
press({});advance(1);assert(r.strongSprints===1&&r.sprintTime>1.7);
// Ordinary grip still cannot hold a flat-out line through the hairpin.
r=entry(214);r.z=1510;press({right:true});advance(230);
assert(r.contact?.kind==='rail'&&r.speed<200);

// The early warning on the first right angle must agree with the map.
r=game.setTrack(0,true);
Object.assign(r,{countdown:0,speed:185,departed:true,z:460});game.showHUD();
assert.equal(node('bendName').textContent,'右直角弯');
assert.equal(node('bendDist').textContent,'25 m');
r.z=532;game.showHUD();assert(node('hud').classList.contains('canDrift'));
r.speed=100;game.showHUD();assert(!node('hud').classList.contains('canDrift'));

function trafficScenario(speed,cars){
 const race=game.setCustomRoute({km:4,tier:0,seed:3,bends:[]},false);
 Object.assign(race,{departed:true,z:200,speed,countdown:0,pads:[]});
 const traffic=race.cars.filter(car=>!car.rival);
 race.cars=cars.map((car,i)=>Object.assign(traffic[i],{top:car.speed,accel:0,lane:1},car));
 press({forward:0});
 return race;
}
const front=trafficScenario(277,[{z:206,x:0,speed:28}]);
front.boostLeft=1;
for(let i=0;i<5;i++)game.tick(step);
assert.equal(front.contact?.kind,'front');
assert(front.speed<277&&!front.boost&&front.cars[0].speed>28);
assert(front.cars[0].z-front.z>4.72,'the bump must separate both cars');
const contact=front.contact,carAhead=front.cars[0];
Object.assign(carAhead,{z:front.z+4.4,speed:20});
game.tick(step);
assert(front.safe>0&&front.contact===contact&&carAhead.z-front.z>4.72,'contact cooldown must still separate cars');

const rear=trafficScenario(0,[{z:195,x:0,speed:170}]);
game.tick(step);
assert.equal(rear.contact?.kind,'rear');
assert(rear.speed>0&&rear.z-rear.cars[0].z>4.72,'a stopped player must still receive rear impacts');

const slide=trafficScenario(140,[{z:200,x:2.85,speed:132,lane:2}]);
slide.heading=.53;
game.tick(step);
assert.equal(slide.contact?.kind,'side','a rotated tail must make contact beyond the straight body width');
assert(slide.kick<0&&slide.cars[0].kick>0);

const passing=trafficScenario(210,[202,218,234].map(z=>({z,x:4.18,speed:100,lane:2})));
passing.x=1;passing.charge=0;
for(let i=0;i<140;i++)game.tick(step);
assert(passing.chain===3&&passing.bestChain===3&&passing.nearMiss===3&&passing.charge>=43);
passing.x=6.4;game.tick(step);
assert(passing.scrape===1&&passing.contact?.kind==='rail'&&passing.x<=6.08);
assert(passing.chain===0&&passing.bestChain===3,'rail contact must end the current chain');

const change=straight(201);press({right:true});
for(let i=0;i<22;i++)game.tick(step);
press({left:true});for(let i=0;i<8;i++)game.tick(step);
assert(change.steer<0&&change.lateral>0,'reversal retains the original lateral momentum');
for(let i=0;i<25;i++)game.tick(step);
assert(change.lateral<0,'countersteering eventually reverses lateral velocity');

// Compare braking and steering at the same starting speed and weather.
function surfaceCheck(weather){
 context.drivePrefs.weather=weather;
 const car=game.setTrack(0,true);
 Object.assign(car,{z:1420,speed:210,countdown:0,departed:true});
 game.showHUD();
 const recommended=Number(node('paceSpeed').textContent),tip=node('paceTip').textContent;
 press({brake:true,forward:0});runSteps(45);
 const afterBrake=car.speed;
 const coast=straight(210);coast.lateral=5;
 for(let i=0;i<27;i++)game.tick(step);
 const hairpin=game.setTrack(0,true);
 Object.assign(hairpin,{z:1620,speed:235,countdown:0,departed:true});
 press({right:true});game.tick(step);
 return {afterBrake,recommended,tip,coast:coast.x,scrub:hairpin.scrub};
}
const dry=surfaceCheck('clear'),wet=surfaceCheck('storm');
assert(wet.afterBrake>dry.afterBrake+5&&wet.coast>dry.coast&&wet.scrub>dry.scrub);
assert(wet.tip.includes('湿地')&&wet.recommended<dry.recommended);
context.drivePrefs.weather='auto';
const grid=game.setTrack(0,false),rival=grid.cars.findLast(car=>car.rival);
assert(grid.roadWet===0&&!grid.expert);
const laneTraffic=grid.cars.filter(car=>!car.rival);
const slow=Object.assign(laneTraffic[0],{z:364,x:0,lane:1,speed:100,top:100});
const fast=Object.assign(laneTraffic[1],{z:320,x:-4.18,lane:0,speed:214,top:214});
grid.cars=[rival,slow,fast];
Object.assign(rival,{z:340,x:0,lane:1,speed:182,planIn:0});
game.moveOthers(step);
assert.equal(rival.lane,2,'overtake only through the lane clear of faster rear traffic');
grid.cars=[rival];
Object.assign(rival,{z:1497,speed:222,jetLeft:1,planIn:0});
game.moveOthers(step);
assert(rival.braking&&rival.pace<222&&rival.jetLeft===0,'brake before the hairpin and cancel boost');
Object.assign(rival,{z:30,speed:222,jetCooldown:0,planIn:0});
game.moveOthers(step);
assert(rival.jetLeft>0&&rival.pace>rival.top,'boost on the clear long straight');
context.drivePrefs.opponents='expert';
assert(!grid.expert,'opponent changes apply only to the next race');
const pro=game.setTrack(0,false);
assert(pro.expert&&pro.cars.filter(c=>c.rival).every(c=>c.top>=210));
const seeker=pro.cars[0],pad=pro.pads[0];
pro.cars=[seeker];
Object.assign(seeker,{z:pad.z-86,speed:195,planIn:0,jetReserve:0,jetCooldown:5});
game.moveOthers(step);
assert.equal(seeker.lane,1,'expert chooses the lane of a reachable pad');
for(let i=0;i<175;i++)game.moveOthers(step);
assert.equal(seeker.padIndex,1);assert.equal(seeker.jetReserve,1);
assert(!pad.taken,'a rival cannot spend the player pickup');
// Exercise the actual race planner on both decks, including landings.
const pack=game.setCustomRoute(game.loops[0],false);
const packRivals=pack.cars.filter(v=>v.rival);
for(let i=0;i<90*61;i++){pack.time+=step;game.moveOthers(step)}
for(const b of game.loops[0].shortcuts.slice(0,2)){
 const users=packRivals.filter(v=>v.shortcutsTaken.includes(b));
 assert(users.length>0&&users.length<7,'the field splits at '+b.name);
}
for(const field of ['boosts','landings','exits'])assert(packRivals.some(v=>v[field]>0),field);
const duel=game.setTrack(0,false),attacker=duel.cars.find(v=>v.aggressive);
Object.assign(duel,{x:0,z:345,speed:188,departed:true,cars:[attacker],throttle:1});
Object.assign(attacker,{lane:2,x:4.18,z:345,speed:188,attackWait:0,jetCooldown:5,planIn:0});
press({});advance(1);
assert.equal(attacker.attacks,1);
assert(attacker.attack>0&&attacker.attackX<2);
advance(62);assert.equal(duel.contact?.kind,'side');
const solo=game.setTrack(0,true);
assert(!solo.expert&&!solo.cars.length);
console.log('Passed wet grip, weather switching, precision nitro and expert pickup checks.');
console.log('Passed drift radius, lift, full lock, stored boosts, linked turns, contact and rival checks.');

// Exercise real boundary crossings without driving all circuits in real time.
const maps=vm.runInNewContext(fs.readFileSync(path.join(base,'minimap.js'),'utf8')+'\nRushMinimap');
assert.equal(game.loops.length,routes.length);
for(const loop of game.loops){
 const trial=game.setCustomRoute(loop,true),plan=maps.buildTrack(loop),end=game.end;
 const start=game.finishCount;
 press({});
 const [gold,silver,bronze]=trial.target;
 assert.deepEqual([gold,silver,bronze,bronze+.01].map(t=>game.medalFor(trial.target,t)),[3,2,1,0]);
 for(let i=1;i<=3;i++){
  const z=i===3?end:i*loop.lapLength,p=maps.locate(plan,z);
  assert(Math.hypot(p.x,p.y)<.01&&Math.abs(Math.abs(p.heading)-2*Math.PI*i)<1e-6,loop.name);
  Object.assign(trial,{z:z-.1,time:i*gold/3,speed:180,departed:true});
  game.tick(step);
  assert.equal(trial.lapTimes.length,i);
  assert.equal(game.finishCount,start+(i===3?1:0));
  assert(trial.paceZ>0&&trial.paceZ<=end);
  if(i===1){
   trial.z=z-.1;game.tick(step);
   assert.equal(trial.lapTimes.length,1,'re-crossing the same line must not add a lap');
  }
 }
 assert.equal(trial.paceZ,end);
 assert(Math.abs(trial.time-trial.lapTimes.reduce((a,b)=>a+b,0))<1e-7);
}
const loop=game.loops[0],L=loop.lapLength;
const field=game.setCustomRoute(loop,false),other=field.cars[0];
field.cars=[other];
Object.assign(field,{z:L+40,speed:205,departed:true,time:50});
Object.assign(other,{z:44.8,x:0,speed:120,planIn:3,pace:120});
game.tick(step);
assert.equal(field.contact?.kind,'front','a backmarker can still block the next lap');
assert.equal(field.place,1,'a backmarker is not leading the race');
assert.deepEqual([1,2,3,4,5,6].map(n=>game.medalFor(field.target,n)),[3,2,2,1,1,0]);
Object.assign(other,{z:100,x:-4.18,lane:0,speed:120,passedLap:0});
Object.assign(field,{z:L+92,x:0,speed:210,charge:0,chain:0});
runSteps(60);
assert.equal(field.chain,1,'a full lap gained permits one more clean pass');
field.z=other.z+L-3;runSteps(45);
assert.equal(field.chain,1,'no repeated reward on the same lap');

const cut=straight(142);
game.requestMove('cut',-1);
for(let i=0;i<45;i++)game.tick(step);
assert(Math.abs(cut.x+4.18)<.02&&cut.cuts===1);
game.requestMove('cut',1);game.tick(step);assert.equal(cut.cuts,1);
const vault=trafficScenario(210,[{z:220,x:0,speed:100}]);
vault.charge=0;game.showHUD();
assert.equal(node('jumpLabel').textContent,'现在跃车');
game.requestMove('jump');runSteps(15);
game.requestMove('jump');runSteps(44);
assert(vault.jumpHeight>2.5&&Math.abs(vault.rollAngle)>1);
runSteps(75);
assert.deepEqual([vault.vaults,vault.rolls,vault.charge,vault.jumpHeight],[1,1,22,0]);
assert(Math.abs(vault.rollJet+vault.rollJetTime-.95)<1e-6);
assert(vault.speed>210,'the landing jet recovers speed even while coasting');
game.requestMove('jump');game.tick(step);assert.equal(vault.jumps,1);
const late=trafficScenario(210,[{z:205,x:0,speed:100}]);
game.requestMove('jump');runSteps(135);
assert(late.badLanding&&late.contact&&late.vaults===0);
console.log('Passed circuit closure, lap splits, awards, lapped traffic, dodge and vault checks.');

// Follow each shortcut and check its centreline, elevation and physical length.
const port=routes.findIndex(route=>route.theme==='starport');
const course=routes[port],gp=game.loops[port];
assert(!('ramps' in gp));
assert.equal(gp.lapLength,4500);assert.equal(gp.km,13.5);
assert.equal(course.bends.length,20);
assert.equal(gp.shortcuts.length,6);
{
const line=maps.buildTrack(gp);
const runner=game.setCustomRoute(gp,true);
press({});
for(const [i,b] of gp.shortcuts.entries()){
 const a=maps.locate(line,b.start),e=maps.locate(line,b.end);
 assert(Math.abs(a.heading-e.heading)<1e-6);
 const tip=game.forkPose(b,b.length);
 assert(Math.hypot(e.x-a.x-tip.u*Math.sin(a.heading),e.y-a.y+tip.u*Math.cos(a.heading))<.01);
 assert(Math.abs(tip.h)<1e-6&&Math.abs(tip.x)<.01);
 assert(b.length>tip.u+5&&b.length<b.end-b.start-50);
 assert(Math.abs(game.deckElevation(b,0)-game.portElevation(b.start))<.06);
 assert(Math.abs(game.deckElevation(b,b.length)-game.portElevation(b.end))<.06);
 // The far lip must hand off to the receiver without a hidden drop or
 // protruding ramp between the gap and the next surveyed grade row.
 const far=b.gap.far,landing=game.deckElevation(b,far);
 assert(Math.abs(game.deckElevation(b,far-.01)-landing)<.02,`${b.name}: far lip continuity`);
 assert(Math.abs(game.deckElevation(b,far+.01)-landing)<.02,`${b.name}: receiver continuity`);
 for(let d=far+.1;d<Math.min(b.length,far+40);d+=2)
  assert(Math.abs(game.deckElevation(b,d)-landing)<.08,`${b.name}: landing platform`);
  if(b.name==='水岸栈道'){
   let previous=landing;
   for(let d=far+52;d<b.length;d+=2){
    const y=game.deckElevation(b,d);
    assert(y+1e-5>=previous,`${b.name}: receiver rises without a dip`);
    previous=y;
   }
  }
 Object.assign(runner,{z:b.start-.1,x:b.side*4.18,speed:208,departed:true,steer:0,lateral:0,heading:0});
 const atGate=runner.frontTravel;
 let low=Infinity,high=-Infinity,steer=0;
 press({});game.tick(step);

 assert.equal(runner.shortcut,b);
 for(let k=0;k<820&&runner.shortcut;k++){
  const y=game.driverHeight(runner)+runner.jumpHeight;
  low=Math.min(low,y);high=Math.max(high,y);
  const maxGrade=b.side>0?.283:.246;
  assert(Math.abs(game.driverSlope(runner))<maxGrade&&Math.abs(game.portLookAhead(runner,28))<28*maxGrade);
  // Discrete left / neutral / right choices at ~7 Hz. Let inertia and
  // speed carry the car all the way from the fork to the merge.
  if(k%13===0){
   const d=game.deckDistance(b,runner.z);
   const demand=game.forkPose(b,d+19).turn*3.41*(runner.speed/214)**2;
   steer=Math.round(Math.min(1,Math.max(-1,(demand+2.35*(b.side*3.82-runner.x)-.51*runner.lateral)/6.65)));
  }
  press({right:steer>0,left:steer<0});
  if(runner.bridge&&runner.jumpAge>.2&&!runner.rollStart)game.requestMove('jump');
  game.tick(step);
 }
 assert.equal(runner.shortcutsTaken.length,i+1);
 assert.equal(runner.landings,i+1);assert.equal(runner.bridgeRolls,i+1);
 assert.equal(runner.falls,0);
 assert(Math.abs(runner.frontTravel-atGate-(b.length+.1+runner.z-b.end))<.001);
 assert(high-low>(b.side>0?18:8),'each deck has a separate vertical profile');
 assert(!runner.contact&&runner.z>=b.end&&runner.z<b.end+1);
}
assert.equal(Math.round(runner.savedMetres),362);
assert(!runner.pads.some(p=>p.taken));
const shared=game.setCustomRoute(gp,false),branch=gp.shortcuts[0],other=shared.cars[0];
Object.assign(shared,{z:branch.start-.1,x:4.18,speed:206,departed:true,cars:[]});
press({});game.tick(step);
Object.assign(shared,{z:branch.start+150});
Object.assign(other,{z:shared.z+1,x:4.18,speed:160});
shared.cars=[other];game.tick(step);
assert(!shared.contact&&!shared.draft,'separate decks do not interact');
shared.z=branch.end-75;other.z=branch.end-76;other.speed=shared.speed;shared.noteTime=0;
game.showHUD();assert.match(node('notice').textContent,/左侧来车/);
shared.z=other.z=branch.end-34;
assert(Math.abs(game.carAcross(shared,other))>4);
other.shortcut=branch;assert(Math.abs(game.carAcross(shared,other))<.1);
const mainLine=game.setCustomRoute(gp,true);
Object.assign(mainLine,{z:branch.start-20,x:0,speed:214,departed:true,countdown:0});
game.showHUD();
assert(!node('forkGuide').hidden&&node('bend').hidden);
assert.match(node('forkLine').textContent,/右近道/);
Object.assign(mainLine,{z:branch.start-7,x:0,steer:.5});
press({right:true});game.showHUD();
assert(!node('forkLine').textContent.includes('已对准'),'do not promise entry before reaching the lane');
press({});mainLine.steer=0;
mainLine.x=4.18;game.showHUD();
assert(!node('hud').classList.contains('canDrift'));
assert.match(node('forkLine').textContent,/已对准/);
Object.assign(mainLine,{z:branch.start-.1,x:0});
game.tick(step);game.showHUD();
assert(!mainLine.shortcut&&node('forkGuide').hidden&&game.forkView(mainLine).strength>.99);
}

// Preserve the jump challenge for an actual miss, while both shoulders
// accept an ordinary off-centre approach. Test real inputs through the fork.
for(const b of gp.shortcuts.slice(0,2)){
 for(const [x,delay,hold] of [[1.45,0,0],[5.65,0,24],[0,16,47]]){
  const car=game.setCustomRoute(gp,true);
  Object.assign(car,{z:b.start-.2,x:b.side*x,speed:199,departed:true,countdown:0,throttle:1});
  for(let j=0;j<850&&car.z<b.end;j++){
   const turn=j>=delay&&j<delay+hold;
   press({right:turn&&b.side>0,left:turn&&b.side<0});game.tick(step);
  }
  assert(car.landings===1&&!car.falls&&!car.contact&&car.z>=b.end,'late or off-line entry reaches merge');
 }
 const late=game.setCustomRoute(gp,true);
 Object.assign(late,{z:b.start+15,speed:312,departed:true,countdown:0,
  throttle:1,boost:true,nitroHigh:true,boostLeft:1.5});
 press({right:b.side>0,left:b.side<0});advance(25);press({});advance(75);
 assert(late.shortcut===b&&!late.contact,'the divider clears a late turn with nitro');
 const slow=game.setCustomRoute(gp,true);
 Object.assign(slow,{shortcut:b,z:game.deckProgress(b,b.gap.lip-72),x:3*b.side,speed:108,departed:true,countdown:0,throttle:1});
 press({});advance(345);assert(slow.landings===1&&!slow.falls,'drive through the amber launch strip');
}
function fly(b,speed,x,roll=false,sway=0){
 const car=game.setCustomRoute(gp,true),g=b.gap;
 Object.assign(car,{shortcut:b,z:game.deckProgress(b,g.lip-.1),x:b.side*x,
    speed,lateral:b.side*sway,departed:true,countdown:0,jumpWait:4,charge:0,throttle:1});
 press({});game.showHUD();assert(!node('landingGauge').hidden);
 game.tick(step);assert(car.bridge&&car.jumping);
 if(roll)game.requestMove('jump');
 for(let i=0;i<185&&car.bridge;i++)game.tick(step);
 assert(!car.bridge&&!car.jumping);
 return car;
}
for(const b of gp.shortcuts.slice(0,2)){
 const success=fly(b,b.gap.min,3.82);
 assert(success.landings===1&&success.charge===8&&success.rollJet===.72);
 const roll=fly(b,214,3.82,true);
 assert(roll.landings===1&&roll.bridgeRolls===1&&roll.charge===20&&roll.rollJet===1.35);
 press({brake:true});advance(1);assert.equal(roll.rollJet,0);
 const fail=fly(b,b.gap.min-1,3.82,true);
 assert(fail.falls===1&&!fail.landings&&!fail.bridgeRolls&&!fail.rollJet&&!fail.charge);
 assert(!fail.shortcut&&!fail.savedMetres&&fail.z<=b.start+76&&fail.speed===92);
}
for(const b of gp.shortcuts.slice(0,2)){
 const nearEdge=fly(b,204,5.6);
 assert(nearEdge.landings&&!nearEdge.rollJet&&!nearEdge.charge,'safe shoulder without centre bonus');
 assert.equal(fly(b,201,6,false,1.9).landings,1);
 assert.equal(fly(b,201,1.8,false,-1.5).landings,1);
 assert.equal(fly(b,201,6,false,5).falls,1,'missing the whole deck still triggers rescue');
}
const main=game.setTrack(port,true);
Object.assign(main,{z:225,speed:214,charge:100,departed:true});
press({});advance(398);
assert(main.z>450&&!main.jumps&&!main.rollJet&&!main.boost);
console.log('Passed all 6 bridge shortcuts, 362 m saved, landing, failure and merge checks.');
