// Audio is generated on the device after the first gesture.
let muted=getStore('muted','0')==='1',audio=null,mixBus,driveAudio,output,tyres=null;
const storedSfx=Number(getStore('sfxVolume','.88'));
let sfxVolume=Number.isFinite(storedSfx)?clamp(storedSfx,0,1):.88;
// A single reusable filtered noise loop. No samples or per-frame audio nodes.
function createTyreSound(ctx,bus){
 try{
  const rate=22050,buffer=ctx.createBuffer(1,rate*2,rate),pcm=buffer.getChannelData(0),noise=rand(7735);
  for(let i=0;i<pcm.length;i++)pcm[i]=2*noise()-1;
  const source=ctx.createBufferSource(),rub=ctx.createBiquadFilter(),low=ctx.createBiquadFilter(),volume=ctx.createGain();
  source.buffer=buffer;source.loop=true;
  rub.type='bandpass';rub.frequency.value=700;rub.Q.value=1.4;
  low.type='lowpass';low.frequency.value=1850;low.Q.value=.55;
  volume.gain.value=0;source.connect(rub);rub.connect(low);low.connect(volume);volume.connect(bus);source.start();
  return {rub,volume,level:0};
 }catch{return null}
}
function tyreSound(now,run){
 if(!tyres)return;
 const speed=run?clamp((race.speed-28)/175,0,1):0;
 const slide=run?clamp((Math.abs(race.slip)-.055)/.52,0,1):0;
 const level=slide*Math.sqrt(speed);
 if(level===0&&tyres.level===0)return;
 const gain=tyres.volume.gain;
 gain.setTargetAtTime(level*(race.drifting?.42:.31),now,!run?.014:level>tyres.level?.036:.065);
 if(level)tyres.rub.frequency.setTargetAtTime(480+speed*365+slide*530,now,.06);
 tyres.level=level;
}
function audioStart(){
 window.RushMusic?.unlock();window.RushMusic?.setState(audioMusicState(state));
 if(muted)return;
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   audio=new AC({latencyHint:'interactive'});
   output=effectsOutput(audio,sfxVolume);mixBus=output.cues;
   driveAudio=createPowertrain(audio,output.mix);
   tyres=createTyreSound(audio,output.mix);
  }
  if(audio.state==='suspended'){
   driveAudio.silence(audio.currentTime,true);
   if(tyres){
    const gain=tyres.volume.gain;gain.cancelScheduledValues(audio.currentTime);
    gain.setValueAtTime(0,audio.currentTime);tyres.level=0;
   }
   audio.resume().catch(()=>{});
  }
  output.master.gain.setTargetAtTime(sfxVolume,audio.currentTime,.014);
 }catch(err){audio?.close?.().catch(()=>{});audio=null;console.warn('音效未能启动',err)}
}
function engineUpdate(){
 window.RushMusic?.setState(audioMusicState(state));
 if(!audio)return;
 const now=audio.currentTime,run=state==='run'&&!muted&&sfxVolume>0;
 // The grid is part of the drive: let the throttle rev the engine during the
 // countdown so the perfect-launch window can be heard as well as seen.
 const rev=(state==='run'||state==='ready')&&!muted&&sfxVolume>0;
 tyreSound(now,run);
 const level=driveAudio.update(rev?race:null,keys,now);
 window.RushMusic?.driveMix?.(1-(1-level)*Math.min(1,sfxVolume/.75),now);
}
function tone(from,to,len,gain,type='sine',delay=0){
 const t=audio.currentTime+delay,osc=audio.createOscillator(),env=audio.createGain();osc.type=type;
 osc.frequency.setValueAtTime(from,t);osc.frequency.exponentialRampToValueAtTime(to,t+len);
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+.009);env.gain.exponentialRampToValueAtTime(.0001,t+len);
 osc.connect(env);env.connect(mixBus);osc.start(t);osc.stop(t+len+.015)
}
function sfx(type){
 if(muted||!audio||sfxVolume===0)return;
 switch(type){
  case 'hit':tone(170,31,.3,.39,'sawtooth');tone(83,32,.19,.65,'triangle');break;
  case 'beep':tone(540,540,.22,.39,'triangle');break;
  case 'go':tone(1040,1040,.5,.45,'triangle');break;
  case 'pass':tone(450,790,.17,.21);break;
  case 'near':tone(720,1060,.14,.22,'triangle');tone(1080,1380,.2,.16,'sine',.055);break;
  case 'ring':tone(880,1046,.13,.24,'sine');tone(1174,1568,.2,.2,'sine',.06);break;
  case 'glide':tone(260,880,.55,.24,'sine');tone(140,520,.7,.18,'triangle',.06);break;
  case 'power':tone(659,780,.17,.36);tone(988,1200,.3,.34,'sine',.07);break;
  case 'nitro':driveAudio.ignite();break;
  case 'finish':(race.place===1?[523,659,784,1047,1568]:[440,554,659,880]).forEach((n,i)=>tone(n,n,.48,.34,'triangle',i*.105));break;
  default:tone(610,800,.1,.19,'sine')
 }
}
function soundUI(){
 document.body.classList.toggle('muted',muted);
 $('effectsToggle').setAttribute('aria-pressed',String(!muted));
 $('effectsStatus').textContent=muted?'已关闭':'已开启';
 const percent=Math.round(sfxVolume*100);
 $('sfxVolume').value=String(percent);
 $('sfxVolumeValue').textContent=percent+'%';
}
function setSfxVolume(level){
 if(!Number.isFinite(level))return;
 sfxVolume=clamp(level,0,1);putStore('sfxVolume',sfxVolume);
 if(audio)output.master.gain.setTargetAtTime(muted?0:sfxVolume,audio.currentTime,.012);
 soundUI();
}
function toggleSound(){
 muted=!muted;putStore('muted',muted?1:0);
 if(muted){
  if(audio)output.master.gain.setTargetAtTime(0,audio.currentTime,.008);
 }else{audioStart();sfx('tap')}
 engineUpdate();soundUI();
}
const panelNames=['guide','paused','results','catalog','confirmExit','settings','audioSettings','driveSettings','driverProfile'];
function panel(name){
 $('overlay').hidden=!name;
 for(let id of panelNames)$(id).hidden=id!==name;
 $('home').inert=!!name;$('hud').inert=!!name
}
function setState(s){
 state=s;playfield.dataset.state=s;
  if(s!=='run')$('fps').hidden=true;
 window.RushMusic?.setState(audioMusicState(s));
 $('home').hidden=!menu||s==='layout';$('hud').hidden=s!=='layout'&&(menu||s==='finish');
 window.RushMinimap?.update(race,{state:s,menu,force:true});
 syncNative();
}
let pendingAction=null,confirmAt=0;
function askExit(restart){
 if(state!=='pause')return;
 pendingAction=restart?startRace:home;
 $('askTitle').textContent=restart?'重新开始本局？':'退出本局比赛？';
 $('goExit').textContent=restart?'确认重开':'退出比赛';
 confirmAt=performance.now();panel('confirmExit');
}
function cancelExit(){pendingAction=null;panel('paused')}
function doExit(){
 // A double tap on the previous sheet must never accept this dialog.
 if(state!=='pause'||!pendingAction||performance.now()-confirmAt<280)return;
 const action=pendingAction;pendingAction=null;action();
}
let beforePause='run',raf=0,previous=0,rest=0,sectorRun=null,lastPaint=0,fpsStart=0,fpsMarks=0;
// 'fps' values: screen (uncapped), sixty (60 fps), saving (30 fps). Physics keeps
// its 90 Hz fixed step; only painting, HUD and audio mixing are throttled.
function paintInterval(){
 const mode=typeof drivePrefs==='undefined'?'screen':drivePrefs.fps;
 return mode==='saving'?1000/30:mode==='sixty'?1000/60:0;
}
function startRace(){
 if(playfield.hidden||$('start').disabled||gpuFailed)return;
 if(state==='home'&&(navigator.maxTouchPoints||matchMedia('(pointer: coarse)').matches))enterWide();
 audioStart();resetAdaptiveRenderScale();stopLoop();clearKeys();menu=false;race=newRace();
 const mode=timeTrial?'trial':'race',key=splitTimingKey(mode,track);
 sectorRun=splitTimingEnabled(mode,race.timeTrial)?splitTimingStart(END(),key?getStore(key,''):null):null;
 setState('ready');panel(null);render();showHUD();syncSectorChallenge();if(driving()){sfx('beep');startLoop()}
}
function pauseRace(reason=''){
 if(!driving())return;
 const external=typeof reason==='string'&&reason.length>0;
 beforePause=state;setState('pause');stopLoop();clearKeys();engineUpdate();
 $('pauseReason').textContent=external?reason:'PIT STOP';
 $('pauseTitle').textContent=external?'已自动暂停':'比赛暂停';
 $('resumeLabel').textContent=route.name+'  ·  '+(timeTrial?'单人计时':'第 '+race.place+' 名')+'  ·  '+timeText(race.time);panel('paused')
}
function resumeRace(){
 if(playfield.hidden||gpuFailed||state!=='pause'||pendingAction||document.hidden)return;
 audioStart();panel(null);setState(beforePause);clearKeys();startLoop();
}
function home(){
 stopLoop();clearKeys();menu=true;setState('home');panel(null);engineUpdate();race=null;sectorRun=null;$('splitLive').hidden=true;labels();render();syncCareer()
}
function finishRace(){
 if(splitTimingEnabled(timeTrial?'trial':'race',race?.timeTrial))syncSectorChallenge();
 setState('finish');clearKeys();engineUpdate();let r=race, pb=!best[track]||r.time<best[track];
 if(pb){best[track]=r.time;putStore((timeTrial?'trial':'time')+track,r.time)}
 $('raceName').textContent=route.name+' · '+route.km.toFixed(1)+' KM';$('finalPlace').textContent=timeTrial?'计时':r.place;
 $('resultTitle').textContent=timeTrial?(pb?'刷新纪录！':'挑战完成'):r.place===1?'冠军！':r.place<4?'登上领奖台！':'完成比赛';
 $('sprayTotal').textContent=r.sprints+' 次';
 $('nearMissTotal').textContent=(r.nearMiss||0)+' 次';
 $('driftTimeTotal').textContent=(r.driftTime||0).toFixed(1)+' 秒'+(r.bestLink>1?' · 连漂 ×'+r.bestLink:'');
 const ringRow=$('ringRow'),ringCount=r.rings.reduce((n,ring)=>n+(ring.taken?1:0),0);
 if(ringRow){
  ringRow.hidden=!r.rings.length;
  if(r.rings.length){
   const full=ringCount===r.rings.length,total=$('ringTotal');
   total.textContent=ringCount+' / '+r.rings.length+(full?' · 全收集':'');
   total.style.color=full?'#ffe37a':'';
  }
 }
 $('finalTime').textContent=timeText(r.time);$('record').textContent=timeText(best[track]);$('maxSpeed').textContent=Math.round(r.peak)+' KM/H';$('pb').hidden=!pb;renderSectorSummary();
 const careerResult=recordCareerFinish({track,km:route.km,mode:r.timeTrial?'trial':'race',place:r.place,sprints:r.sprints,rings:ringCount,perfect:r.perfect,peak:r.peak,boostSeconds:r.boostTime||0,pb,nearMisses:r.nearMiss||0,driftSeconds:r.driftTime||0,bestLink:r.bestLink||0});
 showCareerResult(careerResult);
 panel('results');sfx('finish')
}
function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;rest=0}
function startLoop(){stopLoop();previous=performance.now();lastPaint=-1e9;fpsStart=0;fpsMarks=0;raf=requestAnimationFrame(frame)}
function syncSectorChallenge(){
 const badge=$('splitLive'),mode=timeTrial?'trial':'race';
 if(!badge)return;
 if(!splitTimingEnabled(mode,race?.timeTrial)||!sectorRun||state!=='run'){badge.hidden=true;return}
 const events=splitTimingAdvance(sectorRun,race.z,race.time);
 if(events.length){
  const key=splitTimingKey(mode,track);
  if(key&&events.some(split=>split.isRecord))putStore(key,JSON.stringify(sectorRun.best));
  sectorRun.flash=events[events.length-1];sectorRun.flashUntil=race.time+1.35
 }
 const current=splitTimingCurrent(sectorRun,race.time),flash=sectorRun.flash&&race.time<sectorRun.flashUntil?sectorRun.flash:null;
 if(flash){
  const result=flash.previousBest<=0?'首纪录':flash.isRecord?'PB '+splitTimingSigned(flash.delta):splitTimingSigned(flash.delta);
  badge.textContent='S'+(flash.index+1)+' '+result;
  badge.dataset.state=flash.isRecord?'ahead':flash.delta>.005?'behind':'even';
  badge.title=flash.previousBest<=0?'建立赛段纪录':'本段 '+timeText(flash.duration)+'，较纪录 '+splitTimingSigned(flash.delta)+' 秒';
 }else{
  const live=current.delta===null?'首跑':current.delta<-.005?'余 '+Math.max(0,current.target-current.elapsed).toFixed(2):current.delta>.005?splitTimingSigned(current.delta):'目标';
  badge.textContent='S'+(current.index+1)+' '+live;
  badge.dataset.state=current.delta===null?'fresh':current.delta<-.005?'ahead':current.delta>.005?'behind':'even';
  badge.title=current.delta===null?'正在建立首条赛段纪录':current.delta<-.005?'本段目标 '+timeText(current.target)+'，还剩 '+(current.target-current.elapsed).toFixed(2)+' 秒':current.delta>.005?'本段已超过最佳 '+splitTimingSigned(current.delta)+' 秒':'已到达赛段目标'
 }
 badge.hidden=false
}
function renderSectorSummary(){
 const root=$('sectorSummary'),mode=timeTrial?'trial':'race';
 root.replaceChildren();
 const complete=sectorRun&&Array.from({length:sectorRun.count},(_,i)=>sectorRun.splits[i]).every(Boolean);
 if(!splitTimingEnabled(mode,race?.timeTrial)||!complete){root.hidden=true;return}
 for(const split of sectorRun.splits){
  const cell=document.createElement('div');cell.className='sectorCell';cell.dataset.record=split.isRecord?'true':'false';
  const label=document.createElement('span');label.textContent='S'+(split.index+1);
  const time=document.createElement('b');time.textContent=timeText(split.duration);
  const comparison=document.createElement('small');
  comparison.textContent=split.previousBest<=0?'首纪录':(split.isRecord?'PB ':'')+splitTimingSigned(split.delta);
  cell.append(label,time,comparison);root.append(cell)
 }
 root.hidden=false
}
function frame(now){
 raf=0;if(!driving())return;
 const delta=(now-previous)/1000;previous=now;
 if(delta>1.35){clearKeys();rest=0;raf=requestAnimationFrame(frame);return}
 const step=1/90;rest+=clamp(delta,0,.18);
 while(rest>=step&&driving()){tick(step);rest-=step}
 const interval=paintInterval();
 if(!interval||now-lastPaint>=interval-2){
  const paintGap=lastPaint>0?now-lastPaint:0;
  lastPaint=now;
  adaptiveRenderSample(now,paintGap,interval||16.7);
  if(state==='run'&&typeof drivePrefs!=='undefined'&&drivePrefs.fpsShow==='on'){
   if(!fpsStart){fpsStart=now;fpsMarks=0}
   fpsMarks++;
   if(now-fpsStart>=450){$('fps').textContent=Math.max(1,Math.round(fpsMarks*1000/(now-fpsStart)))+' FPS';fpsStart=now;fpsMarks=0}
  }else{fpsStart=0;fpsMarks=0}
  syncSectorChallenge();render();showHUD();engineUpdate();
 }
 if(driving())raf=requestAnimationFrame(frame)
}
function bind(id,fn){$(id).addEventListener('click',()=>{audioStart();fn()})}
bind('start',startRace);bind('prev',()=>pickTrack(-1));bind('next',()=>pickTrack(1));bind('resume',resumeRace);bind('retry',()=>askExit(true));bind('again',startRace);
bind('nextRace',()=>{selectCourse(nextIndex(1));startRace()});
bind('cancelExit',cancelExit);bind('goExit',doExit);
for(let btn of document.querySelectorAll('.back'))btn.addEventListener('click',()=>state==='pause'?askExit(false):home());
window.addEventListener('keydown',e=>{
 if(gpuFailed||playfield.hidden)return;
 const k=e.code;if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(driving()&&bindings[k]){e.preventDefault();held.add(k);refreshKeys();return}
 if(e.repeat)return;
 if(k==='Escape'||k==='KeyP'){
  e.preventDefault();
  if(settingsBack())return;
  if(driving())pauseRace();else if(pendingAction)cancelExit();else if(state==='pause')resumeRace();else if(state==='maps')closeMaps();else if(state==='driver')closeDriverProfile();else if(state==='finish')home();return;
 }
 if(state==='layout')return;
 if(k==='KeyM'){toggleSound();return}
 if(state==='settings'||state==='audioSettings'||state==='driveSettings'||state==='help'||state==='driver')return;
 if(state==='home'&&(k==='ArrowRight'||k==='ArrowLeft')){e.preventDefault();pickTrack(k==='ArrowRight'?1:-1);return}
 if(k==='Enter'||k==='Space'){
  if(document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return;
  e.preventDefault();if(state==='home'||state==='finish')startRace();else if(state==='pause')resumeRace();
 }
});
window.addEventListener('keyup',e=>{if(held.delete(e.code))refreshKeys()});
installMenus();installGraphics();installInput();installLayout();
window.RushMinimap?.init({parent:$('hud'),game:playfield});window.RushMinimap?.setTrack(route,{index:track,turnScale});
installDisplay();installSettings();installCareer();
