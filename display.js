// Render at the viewport size. Only touch devices need the rotation prompt.
const playfield=$('game'), fullButton=$('fullscreen');
let viewportKey='', fullscreenBusy=false, lockRequested=false;
function handheldDevice(){
 const coarse=matchMedia('(pointer: coarse)').matches;
 const fine=matchMedia('(any-pointer: fine)').matches;
 const phoneUA=/Android|iPhone|iPod|Mobile/i.test(navigator.userAgent);
 const iPadOS=navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 return phoneUA||iPadOS||(coarse&&!fine);
}
function isPhoneMode(){
 return drivePrefs.controls==='auto'?handheldDevice():drivePrefs.controls==='mobile';
}
function refreshDriveHint(){
 const mobile=isPhoneMode();
 $('hint').textContent=route.theme==='starport'?
  (mobile?'点加速起步 · 入弯按刹车 · 松刹喷射':'W 起步 · 入弯按刹车 · 松开喷射'):
  (mobile?'点加速起步 · 转向配合闪避 · 连点跃车翻滚':'WASD 驾驶 · Q / E 闪避 · 连按 F 翻滚');
}
function refreshLaunchHint(){
 const mobile=isPhoneMode(),p=race?.practice;
 let text=mobile?'点加速起步，之后自动给油':'按住 W 或 ↑ 起步';
 if(p?.bridge){
  const right=p.bridge.side>0;
  text=mobile?'点加速，向'+(right?'右':'左')+'靠 · 进桥松方向':
   'W + '+(right?'D':'A')+' 进桥 · 对准后只按 W';
 }else if(p)text=mobile?'点加速起步 · 右转时按住刹车':'W 起步 · 入弯按住 D + 刹车';
 $('moveHint').textContent=text;
}
function syncControlMode(){
 const mobile=isPhoneMode();
 playfield.classList.toggle('mobile',mobile);
 playfield.classList.toggle('desktop',!mobile);
 if(!mobile&&race)race.cruise=false;
 refreshDriveHint();
 refreshLaunchHint();
 $('controlsInfo').textContent=mobile?'点加速起步，再点喷气。入弯按刹车，松方向放宽弧线，松刹喷射。转向时点闪避可指定方向。':'方向键或 WASD 驾驶，Shift 喷气，入弯按刹车滑移，松方向放宽弧线，松刹喷射，Q / E 闪避，F 跃车，再按翻滚，Esc 暂停。';
}
// Adaptive 3D resolution: keep physics and HUD native. Only sustained low
// cadence may trim the WebGL framebuffer, and never below 90% (80% for fast):
// the previous 0.62 floor was visibly soft across the whole forward view.
let adaptiveRenderScale=1,adaptivePaintLast=0,adaptiveSampleMs=0,adaptiveSamples=0,adaptiveFast=0,adaptiveSlow=0;
// Scene detail follows the same emergency floor as the framebuffer: only the
// bottom of the adaptive range (0.62) thins props and landmarks to fast density.
function detailLodFor(quality,adaptive){
 return quality==='fast'||(typeof adaptive==='number'&&adaptive<=.62)?'fast':quality;
}
function setAdaptiveRenderScale(value){
 const floor=typeof drivePrefs!=='undefined'&&drivePrefs.quality==='fast'?.80:.90;
 const next=clamp(Math.round(value*100)/100,floor,1);
 if(next===adaptiveRenderScale)return;
 adaptiveRenderScale=next;
 if(typeof playfield!=='undefined'&&playfield)playfield.dataset.renderDensity=next.toFixed(2);
}
function resetAdaptiveRenderScale(){
 adaptivePaintLast=0;adaptiveSampleMs=0;adaptiveSamples=0;adaptiveFast=0;adaptiveSlow=0;
 adaptiveRenderScale=1;
 if(typeof playfield!=='undefined'&&playfield)playfield.dataset.renderDensity='1.00';
}
function adaptiveRenderSample(now,gapMs,budgetMs){
 if(typeof state==='undefined'||state!=='run'||!Number.isFinite(gapMs)||gapMs<=0||gapMs>600){adaptivePaintLast=now;adaptiveSlow=0;return}
 if(adaptivePaintLast&&now-adaptivePaintLast>2500){adaptiveSampleMs=0;adaptiveSamples=0;adaptiveFast=0;adaptiveSlow=0}
 adaptivePaintLast=now;
 adaptiveSampleMs+=gapMs;adaptiveSamples++;
 if(adaptiveSampleMs<1000||adaptiveSamples<5)return;
 const average=adaptiveSampleMs/adaptiveSamples,target=Math.max(8.3,Number(budgetMs)||16.7);
 adaptiveSampleMs=0;adaptiveSamples=0;
 const floor=typeof drivePrefs!=='undefined'&&drivePrefs.quality==='fast'?.80:.90;
 if(average>target*1.45&&adaptiveRenderScale>floor){
  adaptiveSlow++;adaptiveFast=0;
  if(adaptiveSlow>=2){
   setAdaptiveRenderScale(Math.max(floor,adaptiveRenderScale-.06));adaptiveSlow=0;
  }
 }else if(average<target*1.16&&adaptiveRenderScale<1){
  adaptiveFast++;
  adaptiveSlow=0;
  if(adaptiveFast>=2){setAdaptiveRenderScale(Math.min(1,adaptiveRenderScale+.04));adaptiveFast=0}
 }else{adaptiveFast=0;adaptiveSlow=Math.max(0,adaptiveSlow-1)}
}
function fitScreen(){
 const viewport=window.visualViewport;
 const w=Math.max(1,Math.round(viewport?.width||window.innerWidth));
 const h=Math.max(1,Math.round(viewport?.height||window.innerHeight));
 const nextKey=[w,h,window.devicePixelRatio].join('/');
 if(nextKey===viewportKey)return;
 viewportKey=nextKey;
 const portrait=w<=h,rotate=portrait&&(nativeShell||handheldDevice());
 if(driving()&&rotate)pauseRace('已离开横屏');else clearKeys();
 layoutDragging=null;
 playfield.hidden=rotate;
 playfield.classList.toggle('tall',portrait&&!rotate);
 $('wideOnly').hidden=!playfield.hidden;
 if(playfield.hidden)return;
 syncControlMode();
 playfield.classList.toggle('compact',h<=520);
 playfield.classList.toggle('short',h<345);
 playfield.classList.toggle('narrow',w<570);
 playfield.classList.toggle('square',w/h<1.28);
 playfield.style.width=w+'px';playfield.style.height=h+'px';
 playfield.style.setProperty('--u',h/100+'px');
 playfield.style.setProperty('--v',w/100+'px');
 resize();
 fitControlLayout();
}
function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function updateFullButton(){
 const full=isFull();
 fullButton.setAttribute('aria-label',full?'退出全屏':'全屏横玩');
 fullButton.title=fullButton.getAttribute('aria-label');
 fullButton.setAttribute('aria-pressed',String(full));
 if(!full && lockRequested){
  lockRequested=false;
  try{screen.orientation?.unlock?.()}catch{}
 }
 fitScreen();
}
async function enterWide(){
 if(fullscreenBusy||fullButton.hidden||isFull())return;
 fullscreenBusy=true;
 try{
  // Fullscreen the whole page so the landscape prompt stays accessible.
  const root=document.documentElement;
  if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});
  else await root.webkitRequestFullscreen();
  if(isFull()&&screen.orientation?.lock){
   lockRequested=true;
   await screen.orientation.lock('landscape');
  }
 }catch{
  // Some Android viewers forbid one or both APIs. fitScreen still gives full-width play.
 }finally{fullscreenBusy=false;updateFullButton()}
}
function installDisplay(){
 const root=document.documentElement;
 let previouslyFull=isFull();
 fullButton.hidden=nativeShell||!(root.requestFullscreen&&document.fullscreenEnabled!==false||root.webkitRequestFullscreen&&document.webkitFullscreenEnabled!==false);
 $('wideStart').hidden=fullButton.hidden||typeof screen.orientation?.lock!=='function';
 $('wideStart').addEventListener('click',enterWide);
 fullButton.addEventListener('click',async()=>{
  if(!isFull()){enterWide();return}
  try{await (document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}
 });
 for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
  const full=isFull();
  if(previouslyFull&&!full)clearKeys();
  previouslyFull=full;updateFullButton();
 });
 window.addEventListener('resize',fitScreen);
 window.visualViewport?.addEventListener('resize',fitScreen);
 window.addEventListener('pageshow',fitScreen);
 updateFullButton();
}

// Split timing core: kept DOM-free so its race math can be tested on its own.
function splitTimingEnabled(mode,raceIsSolo){return mode==='trial'&&raceIsSolo===true}
function splitTimingKey(mode,trackIndex){return mode==='trial'&&Number.isInteger(trackIndex)&&trackIndex>=0?'trialSector'+trackIndex:null}
function splitTimingRead(raw,count=3){
 let data=raw;
 if(typeof data==='string'){
  try{data=JSON.parse(data)}catch{return Array(Math.max(1,Math.floor(Number(count)||3))).fill(0)}
 }
 if(data&&typeof data==='object'&&!Array.isArray(data))data=data.sectors;
 const size=Math.max(1,Math.floor(Number(count)||3));
 return Array.from({length:size},(_,i)=>{const value=Number(data?.[i]);return Number.isFinite(value)&&value>0?value:0})
}
function splitTimingStart(length,record,count=3){
 const distance=Number(length),size=Math.max(1,Math.floor(Number(count)||3));
 return {length:Number.isFinite(distance)&&distance>0?distance:1,count:size,best:splitTimingRead(record,size),next:0,sectorStart:0,lastZ:0,lastTime:0,splits:[]}
}
function splitTimingAdvance(run,z,time){
 if(!run||!Number.isFinite(z)||!Number.isFinite(time))return [];
 const currentZ=Math.max(0,Math.min(run.length,z)),currentTime=Math.max(run.lastTime,time);
 const distance=currentZ-run.lastZ,elapsed=currentTime-run.lastTime,events=[];
 while(run.next<run.count){
  const boundary=run.length*(run.next+1)/run.count;
  if(currentZ+1e-7<boundary)break;
  const ratio=distance>0?Math.max(0,Math.min(1,(boundary-run.lastZ)/distance)):1;
  const atTime=run.lastTime+elapsed*ratio,duration=Math.max(0,atTime-run.sectorStart);
  const index=run.next,previousBest=run.best[index]||0,delta=previousBest?duration-previousBest:null;
  const isRecord=!previousBest||duration<previousBest,best=isRecord?duration:previousBest;
  const split={index,atTime,duration,previousBest,delta,isRecord,best};
  run.best[index]=best;run.splits[index]=split;run.next++;run.sectorStart=atTime;events.push(split)
 }
 run.lastZ=currentZ;run.lastTime=currentTime;
 return events
}
function splitTimingCurrent(run,time){
 if(!run)return null;
 const index=Math.min(run.next,run.count-1),target=run.best[index]||0;
 const elapsed=Math.max(0,(Number.isFinite(time)?time:run.lastTime)-run.sectorStart);
 return {index,elapsed,target,delta:target?elapsed-target:null}
}
function splitTimingSigned(seconds){
 const value=Number(seconds)||0;
 return (value<0?'−':value>0?'+':'±')+Math.abs(value).toFixed(2)
}
// SPLIT_TIMING_CORE_END
