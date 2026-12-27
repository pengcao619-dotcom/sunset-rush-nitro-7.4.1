// Continuous voices are allocated once, at unlock. All envelopes use audio time.
// Ship no extra sound files. A shared seeded air source feeds independent filters.
function createPowertrain(ctx,destination){
 const gain=(level,out)=>{const n=ctx.createGain();n.gain.value=level;n.connect(out);return n};
 const bus=gain(0,destination);
 const noise=ctx.createBuffer(1,66150,22050),samples=noise.getChannelData(0),random=rand(12038);
 for(let i=0;i<samples.length;i++)samples[i]=random()*2-1;
 const wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true;wind.start();
 function filter(type,hz,q,out){
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;f.connect(out);return f;
 }
 function band(hz,q){
  const amp=gain(0,bus),b=filter('bandpass',hz,q,amp);
  wind.connect(b);return {freq:b.frequency,level:amp.gain};
 }
 function voice(hz,partials,output){
  const level=gain(0,output),osc=ctx.createOscillator();osc.frequency.value=hz;
  const real=new Float32Array(partials.length+1),imag=new Float32Array(partials.length+1);
  for(let i=1;i<imag.length;i++){
   const phase=.22*i*i+.7*Math.sin(1.2*i);
   real[i]=partials[i-1]*Math.cos(phase);imag[i]=partials[i-1]*Math.sin(phase);
  }
  osc.setPeriodicWave(ctx.createPeriodicWave(real,imag));osc.connect(level);osc.start();
  return {freq:osc.frequency,level:level.gain};
 }
 // The half-order rumble and the higher combustion orders share the same crank
 // speed. The upper harmonics carry the throttle response on small speakers.
 const exhaust=filter('lowpass',1020,.36,bus);
 const motor=voice(48,[.96,.81,.43,.58,.34,.26,.12,.26,.14,.09,.06,.10,.05,.04,.02,.025],exhaust);
 const body=voice(24,[.8,.15,.81,.24,.44,.19,.22,.08,.16],exhaust);
 // A quarter-speed cam pulse breaks up the steady induction noise. It follows
 // the crank through shifts and has no amplitude when the driver lifts off.
 const induction=band(640,1.38),air=band(910,.72),brake=band(960,.95),rub=band(1530,5.8);
 const pulses=voice(12,[.53,.36,.18,1,.16,.06,.05,.46],induction.level);
 const turbine=voice(440,[1,.13,.06],bus);
 // The tyre's resonant tone is unstable under load. Modulate in audio time,
 // independent of refresh rate, so it stays smooth even on a slow device.
 const squeal=voice(870,[1,.23,.08,.04],bus);
 const flutter=filter('lowpass',24,.46,gain(960,squeal.freq));wind.connect(flutter);
  // A drift gets its own rubber howl and filtered road scrub. Keep them
  // separate from brake squeal to distinguish a controlled slide from braking.
  const driftScrub=band(1680,1.12);
  const driftVoice=voice(620,[.92,.46,.22,.11,.045],bus);
  const shiftSpeeds=[60,102,147,193,238,305];
 let lastTime=-10,gear=0,shiftAt=-10,throttleAt=-10,brakeAt=-10,wasBraking=false,wasDrifting=false,loaded=false,boosting=false,active=false,igniteAt=-10;
 const set=(param,value,now,tau=.035)=>param.setTargetAtTime(value,now,tau);
 const speedBand=(v,a,b)=>clamp((v-a)/(b-a),0,1);
 // Short attack and sweep voices have explicit stop times and are only created
 // on input edges. The common gate also silences their tails on pause.
 function sweep(now,start,end,level,seconds,type='triangle',out=bus){
  const osc=ctx.createOscillator(),amp=gain(0,out);osc.type=type;
  osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+seconds);
  amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(level,now+.007);
  amp.gain.exponentialRampToValueAtTime(.0001,now+seconds);
  osc.connect(amp);osc.start(now);osc.stop(now+seconds+.005);
 }
 function rush(now,start,end,level,seconds,q=.7,out=bus){
  const burst=ctx.createBufferSource(),amp=gain(0,out),b=filter('bandpass',start,q,amp);
  burst.buffer=noise;burst.connect(b);
  b.frequency.setValueAtTime(start,now);b.frequency.exponentialRampToValueAtTime(end,now+seconds);
  amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(level,now+.014);
  amp.gain.exponentialRampToValueAtTime(level*.32,now+seconds*.38);
  amp.gain.exponentialRampToValueAtTime(.0001,now+seconds);
  burst.start(now,random()*1.8);burst.stop(now+seconds+.01);
 }
 // A dry panel crack followed by chassis resonance and a short loose-metal
 // rattle. Sliding on the barrier uses a continuous noise envelope.
 const metal=ctx.createStereoPanner?.()||bus;
 if(metal!==bus)metal.connect(bus);
 const scrape=gain(0,metal),steel=filter('bandpass',1900,1.9,scrape);
 wind.connect(steel);
 function crash(contact){
  if(!contact)return;
  const {side,kind,force}=contact,rail=kind==='rail',now=ctx.currentTime;
  metal.pan?.setTargetAtTime(side*.76,now,.004);
  const power=.18+.82*force;
  rush(now,rail?3800:2550,550,.97*power,.115,1.1,metal);
  sweep(now,148+force*65,38,.68*power,.21+.18*force,'triangle',metal);
  rush(now+.012,rail?1180:480,128,1.37*power,.26+.15*force,.68,metal);
  for(let i=0;i<(force>.6?4:2);i++){
   const t=now+.038+i*.047+random()*.021;
   rush(t,800+random()*2500,rail?1260:520,.43*power/(1+i*.55),.088,2.5,metal);
  }
 }
 function ignite(now=ctx.currentTime){
  if(now-igniteAt<.24)return;
  igniteAt=now;
  sweep(now,192,51,.47,.38);sweep(now+.007,360,94,.26,.24);
  rush(now,365,1880,.98,.50,.72);rush(now+.043,2580,520,.42,.50,1.3);
 }
 function silence(now,instant=false){
  if(instant){bus.gain.cancelScheduledValues(now);bus.gain.setValueAtTime(0,now)}
  else if(active)set(bus.gain,0,now,.009);
  active=wasBraking=wasDrifting=loaded=boosting=false;
  lastTime=shiftAt=brakeAt=throttleAt=igniteAt=-10;gear=0;
 }
 function update(r,k,now=ctx.currentTime){
  if(!r){silence(now);return 1}
  const speed=Math.abs(r.speed),braking=r.brake&&speed>3;
  const load=braking?0:clamp(Number.isFinite(r.throttle)?r.throttle:Math.abs(Number(k.forward)-Number(k.reverse)),0,1);
  const boost=!!r.boost&&!braking,gas=load>.06;
  const fast=speedBand(speed,0,260),roll=speedBand(speed,1,26);
  set(scrape.gain,r.scrape?(.18+.58*fast)*roll:0,now,r.scrape?.018:.058);
  if(r.scrape){
   set(steel.frequency,1310+fast*1510+Math.sin(now*75)*360,now,.012);
   if(metal.pan)set(metal.pan,r.scrape*.74,now,.015);
  }
  const fresh=!active;
  if(fresh){set(bus.gain,1,now,.013);active=true}
  if(speed<2||r.speed<0)gear=0;
  const before=gear;
  while(gear<5&&speed>shiftSpeeds[gear])gear++;
  while(gear>0&&speed<shiftSpeeds[gear-1]-.14*shiftSpeeds[gear-1])gear--;
  if(!fresh&&gear>before&&gas&&now-shiftAt>.19){
   shiftAt=now;sweep(now,141,69,.14,.132);rush(now,760,315,.24,.12);
  }
  if(gas&&!loaded&&now-throttleAt>.19){
   throttleAt=now;
   if(!boost){sweep(now,91+fast*54,166+fast*75,.19*load,.26);rush(now,300,960,.40*load,.22)}
  }
  if(braking&&!wasBraking&&now-brakeAt>.16){
   brakeAt=now;sweep(now,181,70,.13*roll,.152);rush(now,2150,690,(.14+.30*fast)*roll,.23);
  }
  const drifting=!!r.drifting&&!r.impact;
  if(drifting&&!wasDrifting){
   sweep(now,212,104,.21,.18,'sawtooth');rush(now,1450,2450,.52,.20,1.05);
  }else if(!drifting&&wasDrifting&&!braking&&!r.impact){
   if(r.sprint){sweep(now,560,120,.17,.19);rush(now,1850,510,.30,.22,1.6)}
   else rush(now,1300,360,.18,.18,1.6);
  }
  if(boosting&&!boost&&!braking&&!r.impact&&now-igniteAt>.10)rush(now,1670,460,.36,.32,1.8);
  loaded=gas;wasBraking=braking;wasDrifting=drifting;boosting=boost;
  const dt=now-lastTime;
  const duck=boost?.59:drifting?.64:braking?.71:gas?1-.18*load:1;
  if(!fresh&&dt>=0&&dt<.012)return duck;
  lastTime=now;
  const shift=clamp(1-(now-shiftAt)/.108,0,1);
  const attack=clamp(1-(now-throttleAt)/.32,0,1);
  const rpm=clamp(speed/shiftSpeeds[gear],0,1);
  const rev=(37+rpm*166+load*(19+attack*13)+14*Number(boost)+7*Number(!!r.sprint))*(1+.004*Math.sin(43*now)+.002*Math.sin(65*now));
  const amount=(.022+.075*roll+.288*load+.092*attack*load+.072*Number(boost))*(1-.62*shift);
  const smooth=shift>.4?.018:.043;
  set(motor.freq,rev,now,smooth);set(body.freq,rev*.5016,now,smooth);
  set(exhaust.frequency,435+rpm*590+load*(1110+530*attack)+Number(boost)*530,now);
  set(motor.level,amount,now,braking?.026:gas?.022:.068);set(body.level,amount*.67,now);
  const intake=load*(.13+.16*rpm+.14*attack)*(1-.72*shift);
  set(pulses.freq,rev*.25,now,smooth);set(pulses.level,intake*.85,now);
  set(induction.freq,245+rev*3.6,now);set(induction.level,intake,now);
  // Scrub builds early. The pitched layer only bites above parking speeds,
  // then settles into the duller rolling sound as the wheels slow down.
  const friction=roll*(.50+.50*Math.sqrt(fast))*r.brakeAmount;
  const bite=clamp(1-(now-brakeAt)/.2,0,1);
  const whine=friction*speedBand(speed,24,94);
  set(brake.freq,340+fast*800,now,.023);set(brake.level,friction*.50,now,.022);
  set(rub.freq,700+fast*994+140*bite,now,.036);set(rub.level,friction*(.38+fast*.30),now,.027);
  set(squeal.freq,580+fast*620+160*bite,now,.023);
  set(squeal.level,whine*(.080+.083*bite),now,braking?.014:.024);
  const slide=.68*speedBand(Math.abs(r.slip),.035,.69)+.32*speedBand(Math.abs(r.rearSteer),.015,.18);
   const driftLoad=drifting?speedBand(speed,32,77)*(.72+.28*slide):0;
   set(driftScrub.freq,1040+fast*440+slide*1250,now,.038);
   set(driftScrub.level,driftLoad*(.37+.10*slide)+.21*r.scrub,now,drifting?.025:.075);
   set(driftVoice.freq,510+fast*350+slide*630+Math.sin(now*31+slide*8)*14,now,.028);
   set(driftVoice.level,driftLoad*(.13+.11*slide),now,drifting?.022:.06);
   set(air.freq,410+fast*670+(boost?490:0),now);
  set(air.level,fast*.042+(boost?.335:r.sprint?.135:0),now,boost?.025:.068);
  set(turbine.freq,340+fast*520+(boost?215:0),now,.094);
  set(turbine.level,boost?.051:load*fast*.017,now,.068);
  return duck;
 }
 return {update,ignite,crash,silence};
}
// A single soft peak ceiling keeps layered impulses out of digital clipping.
function effectsOutput(ctx,volume){
 const master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination);
 const mix=ctx.createGain(),limit=ctx.createWaveShaper(),curve=new Float32Array(2049);
 for(let i=0;i<curve.length;i++)curve[i]=.64*Math.tanh((i/1024-1)/.64);
 limit.curve=curve;mix.connect(limit);limit.connect(master);
 const cues=ctx.createGain();cues.gain.value=.335;cues.connect(mix);
 return {master,mix,cues};
}
