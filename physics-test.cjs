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
  sfx: type => sounds.push(type),
  localStorage: { getItem: () => null, setItem: () => {} }
});
const sceneSource = fs.readFileSync(path.join(base, 'scene.js'), 'utf8');
const raceSource = fs.readFileSync(path.join(base, 'race.js'), 'utf8');
vm.runInContext(sceneSource, context, { filename: 'scene.js' });
vm.runInContext(`
  const nitroPedal=$('nitroPedal');
  let timeTrial=false,finishCount=0;
  function finishRace(){finishCount++;state='finish'}
`, context);
vm.runInContext(raceSource + `
  this.__raceTest={
    get routes(){return tracks},
    setTrack(i,solo){track=i;route=tracks[i];timeTrial=solo;state='run';race=newRace();return race},
    setCustomRoute(r,solo){route=r;timeTrial=solo;state='run';race=newRace();return race},
    get race(){return race}, get end(){return END()}, get state(){return state},
    get finishCount(){return finishCount}, get keys(){return keys},
    tick(dt){tick(dt)}, hit(side){hit(side,false)}, showHUD(){showHUD()},
    bend(z){return curve(z)}
  };
`, context, { filename: 'race.js' });
const game = context.__raceTest;
const step = 1 / 90;
const press = values => Object.assign(game.keys, { forward: 1, reverse: 0, left: false, right: false, brake: false, nitro: false, drift: false }, values);
const holdCentered = () => { game.race.x = 0; game.race.steer = 0; game.race.kick = 0; };
const runSteps = count => {
  for (let i = 0; i < count; i++) {
    game.tick(step);
    holdCentered();
  }
};

const routes = Array.from(game.routes);
assert.equal(routes.length, 13, `Expected 13 scene routes, found ${routes.length}`);
for (const [index, route] of routes.entries()) {
  assert.ok([0, 1, 2].includes(route.tier), `${route.name}: tier must be 0, 1, or 2`);
  assert.ok(Array.isArray(route.bends), `${route.name}: bends must retain their array format`);
  assert.ok(Number.isFinite(route.seed), `${route.name}: seed must be numeric`);
  assert.ok(Number.isFinite(route.km) && route.km > 0, `${route.name}: km must be positive`);

  const r = game.setTrack(index, true);
  assert.equal(r.timeTrial, true, `${route.name}: time trial mode flag`);
  assert.equal(r.cars.length, 0, `${route.name}: time trial must have no rivals or traffic`);
  assert.equal(r.place, 1, `${route.name}: time trial position`);
  for (const field of ['drifting', 'driftCharge', 'sprints', 'sprint', 'sprintTime', 'driftArmed', 'driftCooldown', 'driftSteerGrace', 'fx']) {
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

// The grid stays parked. Releasing the throttle cuts nitro without braking.
for (const solo of [true,false]) {
 const run=game.setTrack(3,solo);press({forward:0,nitro:true});runSteps(900);
 assert.deepEqual([run.time,run.z,run.speed,run.charge],[0,0,0,78]);
 press({forward:0,left:true});runSteps(45);assert.equal(run.z,0);
 press({forward:.28});runSteps(480);assert(run.speed>85&&run.speed<120);
 press({nitro:true});runSteps(100);assert(run.boost);const release=run.z,v=run.speed;
 press({forward:0,nitro:true});runSteps(90);
 assert(run.z>release+30&&run.speed>v*.85&&run.speed<v&&!run.boost&&!run.brake);
 press({forward:0,reverse:1});runSteps(10);assert(run.brake&&run.speed>0);
 runSteps(102);assert(run.speed<0&&!run.brake);
 const back=run.z;press({forward:0});runSteps(45);assert(run.z<back&&run.speed<0&&!run.brake);
 press({forward:0,reverse:1});runSteps(2100);assert.equal(run.speed,0);assert.equal(run.z,0);
}
// Releasing nitro while throttle remains down must remove boost torque at once.
const boostRelease=game.setCustomRoute({km:4,tier:0,seed:3,bends:[]},true);
Object.assign(boostRelease,{departed:true,z:200,speed:260,charge:100,countdown:0,pads:[]});
press({forward:1,nitro:true});game.tick(step);assert(boostRelease.boost);
const speedAtCut=boostRelease.speed;
press({forward:1,nitro:false});game.tick(step);
assert(!boostRelease.boost&&boostRelease.speed<speedAtCut,'nitro must stop accelerating on release');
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
assert(turn.x>.8&&turn.speed>97&&!turn.brake);const x=turn.x,steer=turn.steer;
press({forward:0});game.tick(step);assert(turn.steer>0&&turn.steer<steer&&turn.x>x);
for(let i=0;i<65;i++)game.tick(step);assert(turn.steer===0&&turn.x>x&&turn.x<x+.7&&turn.speed>90);
press({forward:0,brake:true});game.tick(step);assert(turn.brake&&turn.speed>0);
for(let i=0;i<60;i++)game.tick(step);assert.equal(turn.speed,0);
press({});game.tick(step);assert(turn.speed>0&&!turn.brake);
// A held drift on an actual corner builds charge; releasing it fires one sprint.
r = game.setTrack(0, true);
r.cars = []; r.pads = []; r.z = routes[0].bends[0][0] + 100; r.speed = 100;
press({ right: true, drift: true });
runSteps(90);
assert.equal(r.drifting, true, 'drift should engage while steering into a corner');
assert.ok(r.driftCharge >= .34, `corner drift should charge enough to sprint, got ${r.driftCharge}`);
assert.ok(r.charge > 78 + 7.5, `effective drifting should recharge nitro, got ${r.charge}`);
press({ right: true });
game.tick(step);
assert.equal(r.drifting, false, 'releasing drift should end the slide');
assert.equal(r.sprints, 1, 'a charged drift release should count one sprint');
assert.equal(r.sprint, true, 'drift release should start the automatic mini-boost');
assert.ok(r.fx > 0, 'fx should include the mini-boost');
assert.ok(sounds.includes('power'), 'mini-boost should use the existing power sound');

// A brief steering release is tolerated before the drift button is released.
r = game.setTrack(0, true);
r.cars = []; r.pads = []; r.z = routes[0].bends[0][0] + 100; r.speed = 100;
press({ right: true, drift: true });
runSteps(90);
press({ drift: true });
game.tick(step); holdCentered();
assert.equal(r.drifting, true, 'a short steering release should stay inside the grace window');
assert.ok(r.driftSteerGrace > 0, 'steering grace timer should be active');
press({});
game.tick(step);
assert.equal(r.sprints, 1, 'releasing drift within the steering grace should fire the mini-boost');

// Manual nitro takes priority at drift exit and never overlaps the mini-boost.
r = game.setTrack(0, true);
r.cars = []; r.pads = []; r.z = routes[0].bends[0][0] + 100; r.speed = 100; r.charge = 80;
press({ right: true, drift: true });
runSteps(90);
press({ right: true, nitro: true });
game.tick(step);
assert.equal(r.boost, true, 'held nitro should activate normally');
assert.equal(r.drifting, false, 'pressing nitro should cancel the active drift');
assert.equal(r.driftCharge, 0, 'nitro should discard the interrupted drift charge');
assert.equal(r.sprints, 0, 'nitro must suppress a simultaneous drift sprint');
assert.equal(r.sprint, false, 'normal nitro and mini-boost must not overlap');

// A straight cannot be farmed by holding drift, and a steering mistake cancels charge.
r = game.setCustomRoute({ name: 'Straight', km: 1, tier: 0, grade: '入门', seed: 9001, bends: [] }, true);
r.cars = []; r.pads = []; r.speed = 110;
press({ right: true, drift: true });
runSteps(120);
assert.equal(r.drifting, false, 'drift must not engage on a straight');
assert.equal(r.driftCharge, 0, 'holding drift on a straight must not build charge');
assert.equal(r.sprints, 0, 'holding drift on a straight must not generate sprints');

r = game.setTrack(0, true);
r.cars = []; r.pads = []; r.z = routes[0].bends[0][0] + 100; r.speed = 100;
press({ right: true, drift: true });
runSteps(20);
assert.equal(r.drifting, true, 'correct steering should start a drift');
press({ left: true, drift: true });
const beforeCounter=r.driftCharge;
runSteps(15);
assert.equal(r.drifting,true,'a brief countersteer must not break a slide');
assert.ok(r.driftCharge>=beforeCounter,'brief countersteer must keep charge');
runSteps(26);
assert.equal(r.drifting, false, 'sustained full opposite lock should break a drift');
assert.equal(r.driftCharge, 0, 'a steering mistake should discard stored drift charge');
assert.equal(r.sprints, 0, 'a steering mistake must not trigger a sprint');

// A collision clears a drift, and holding the button cannot restart it until release.
r = game.setTrack(0, true);
r.drifting = true; r.driftCharge = .8; r.driftArmed = false;
press({ right: true, drift: true });
game.hit(1);
assert.equal(r.drifting, false, 'collision should cancel an active drift');
assert.equal(r.driftCharge, 0, 'collision should clear drift charge');
runSteps(120);
assert.equal(r.drifting, false, 'holding through a collision must not restart drift');
assert.equal(r.sprints, 0, 'collision must not award a mini-boost');

// HUD contract: preserve existing elements and update only the new optional IDs.
r = game.setTrack(0, true);
r.drifting = true; r.driftCharge = .34; r.sprints = 3;
game.showHUD();
assert.equal(node('hud').classList.contains('drifting'), true);
assert.equal(node('driftFill').style.transform, 'scaleX(1)');
assert.equal(node('driftLabel').textContent, '松开小喷');
assert.equal(node('sprints').textContent, '3');
r.drifting = false;
game.showHUD();
assert.equal(node('hud').classList.contains('drifting'), false);
assert.equal(node('driftLabel').textContent, '');

// Check guidance against real course geometry after sections are mirrored and scaled.
press({});
r=game.setTrack(9,true);r.countdown=0;r.speed=100;
const first=routes[9].bends[0],[firstStart,firstEnd,firstStrength]=first;
const approach=(section,speed)=>Math.min(155,Math.max(36,speed/3.6*(Math.abs(section[2])>=1.1?1.95:1.6)));
r.z=firstStart-approach(first,r.speed)-8;game.showHUD();assert.equal(node('bend').hidden,true,'no warning beyond speed-adjusted lead distance');
r.speed=286;const firstLead=approach(first,r.speed);r.z=firstStart-firstLead+10;game.showHUD();
assert.equal(node('bend').hidden,false,'warn for first scaled corner within lead distance');
const turnName=strength=>(strength>0?'右':'左')+(Math.abs(strength)>=1.1?'急弯':'弯');
assert.equal(node('bendName').textContent,turnName(firstStrength));
assert.equal(node('bendDist').textContent,Math.ceil((firstStart-r.z)/5)*5+' m');
r.z=firstStart-6;game.showHUD();assert.equal(node('bendDist').textContent,'10 m');
r.z=firstStart-5;game.showHUD();assert.equal(node('bendDist').textContent,'入弯');
r.z=firstStart+35;game.showHUD();assert.equal(node('bend').hidden,true,'clear the entry label while still inside the first corner');
const second=routes[9].bends.find((bend,i)=>i>0&&Math.sign(bend[2])!==Math.sign(firstStrength));
assert(second,'long route retains an opposing transition');
const secondLead=approach(second,286);r.z=Math.max(firstEnd-35,second[0]-secondLead+10);r.speed=286;game.showHUD();
assert.equal(node('bend').hidden,false,'show the next opposing bend within 40m of the previous exit');
assert.equal(node('bendName').textContent,turnName(second[2]));
const driftBend=firstStart+80;r.z=driftBend;r.speed=100;r.driftCooldown=0;r.boost=false;game.showHUD();assert(node('hud').classList.contains('canDrift'));
r.driftCooldown=.2;game.showHUD();assert(!node('hud').classList.contains('canDrift'));
r.driftCooldown=0;r.boost=true;game.showHUD();assert(node('hud').classList.contains('canDrift'),'nitro boost must not block drift entry');
r.boost=false;r.brake=true;game.showHUD();assert(!node('hud').classList.contains('canDrift'),'braking must still block drift entry');r.brake=false;
r.z=routes[9].km*1000-1;game.showHUD();assert(node('bend').hidden,'no remaining turn warning on the long-course finish straight');
console.log(`Passed turn guidance, drift, boost, mode, HUD, and ${routes.length} route-finish checks.`);
