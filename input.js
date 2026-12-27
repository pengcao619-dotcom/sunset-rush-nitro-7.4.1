// Shared input for touch, mouse, keyboard, and the Android WebView bridge.
const nativeShell=location.protocol==='file:'&&location.pathname==='/android_asset/index.html'&&new URLSearchParams(location.hash.slice(1)).get('app')==='1';
// The right thumb starts auto throttle, then taps for discrete boosts.
const pedals=[...document.querySelectorAll('#controls [data-action]')];
const pauseButton=$('pause'),stickPad=$('stickPad'),stick=$('joystick'),knob=$('stickKnob');
const pointers=new Map(),held=new Set();
const bindings={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'forward',ArrowDown:'brake',
 KeyA:'left',KeyD:'right',KeyW:'forward',KeyS:'brake',Space:'brake'};
let stickTouch=null;
function driving(){return state==='ready'||state==='run'}
function syncNative(){if(nativeShell)window.RushInput?.setDriving?.(driving())}
function beginStick(id,x,y){
 if(stickTouch)return;
 const box=stick.getBoundingClientRect(),radius=box.width*.5;
 const cx=box.left+radius,cy=box.top+radius;
 const fixed=Math.abs(x-cx)<=radius*1.12&&Math.abs(y-cy)<=radius*.66;
 // A drag outside the visible stick can also steer on its side of the screen.
 const ox=fixed?cx:x;
 if(!fixed){
  const onRight=stickPad.classList.contains('rightHand');
  const left=clamp(x,onRight?W*.5+radius*.4:radius+6,onRight?W-radius-6:W*.5-radius*.4),top=clamp(y,radius+6,H-radius-6);
  stick.style.transform=`translate(-50%,-50%) translate3d(${left-cx}px,${top-cy}px,0)`;
 }
 stickTouch={id,ox,travel:radius*.69,x:0};
 pointers.set(id,{stick:true});stick.classList.add('engaged');moveStick(x);
}
function moveStick(x){
 const p=stickTouch,nx=clamp((x-p.ox)/p.travel,-1,1);
 const smooth=drivePrefs.stick==='smooth';
 const steer=Math.sign(nx)*clamp((Math.abs(nx)-.14)/(smooth?.73:.82),0,1);
 p.x=smooth?steer*(.54+.46*Math.abs(steer)):steer;
 knob.style.transform=`translate3d(${nx*p.travel*.91}px,0,0)`;
 stick.dataset.turn=p.x<0?'left':p.x>0?'right':'';
 refreshKeys();
}
function releaseStick(){
 stickTouch=null;stick.dataset.turn='';stick.classList.remove('engaged');stick.style.transform='';knob.style.transform='';
}
function refreshKeys(){
 for(const k in keys)keys[k]=false;
 for(const k of held)keys[bindings[k]]=true;
 const x=stickTouch?.x;
 if(x&&!keys.left&&!keys.right)keys[x<0?'left':'right']=Math.abs(x);
 let pressingGas=false,cut=false,jump=false;
 for(const {action} of pointers.values()){
  if(action==='forward')pressingGas=true;
  if(action==='brake')keys.brake=true;
  if(action==='cut')cut=true;
  if(action==='jump')jump=true;
 }
 const pressed={forward:pressingGas||!!keys.forward,brake:!!keys.brake,cut,jump};
 for(const p of pedals)p.classList.toggle('pressed',pressed[p.dataset.action]);
}
function clearKeys(){
 // Release held controls on focus changes. A paused drift keeps its sparks
 // and resolves on the next physics tick after input resumes.
 if(race){
  race.nitroRequest=false;
  race.jumpRequest=false;race.cutRequest=0;
  if(!race.departed&&state!=='ready')race.cruise=false;
 }
 pointers.clear();held.clear();releaseStick();
 refreshKeys();
}
function inside(x,y,btn,margin=0){
 const r=btn.getBoundingClientRect();
 return x>=r.left-margin&&x<=r.right+margin&&y>=r.top-margin&&y<=r.bottom+margin;
}
function startPress(id,btn,x,y){
 if(!driving()||!btn||pointers.has(id))return;
 if(btn===pauseButton){pointers.set(id,{pause:true});return}
 if(btn===stickPad){beginStick(id,x,y);return}
 const cluster=btn.parentNode,action=btn.dataset.action;
 if(!action)return;
 pointers.set(id,{btn,action,cluster});refreshKeys();
 if(action==='forward')touchAccelerate();
 else if(action==='jump'||action==='cut')requestMove(action);
}
function movePress(id,x,y){
 const p=pointers.get(id);if(!p)return;
 if(p.stick){if(stickTouch?.id===id)moveStick(x);return}
 if(p.pause){if(!inside(x,y,pauseButton,6))pointers.delete(id);return}
 if(protectedTouch){
  if(!inside(x,y,p.btn,12))finishPress(id,x,y,true);
  return;
 }
 const other=document.elementFromPoint(x,y)?.closest('[data-action]');
 const next=other?.parentNode===p.cluster?other.dataset.action:null;
 if(next===p.action)return;
 p.action=next;refreshKeys();
 // A swipe between pedals can restart the gas but never spend a boost.
 if(next==='forward'&&!race.cruise)touchAccelerate();
}
function finishPress(id,x,y,cancelled=false){
 const p=pointers.get(id);if(!p)return;
 pointers.delete(id);
 if(p.stick&&stickTouch?.id===id)releaseStick();
 if(p.pause){if(!cancelled&&driving()&&inside(x,y,pauseButton,5))pauseRace();return}
 refreshKeys();
}
function nativeTouch(kind,id,x,y){
 if(!driving())return;
 if(kind==='cancel'){clearKeys();return}
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const px=x*window.innerWidth,py=y*window.innerHeight,token='app:'+id;
 if(kind==='down')startPress(token,document.elementFromPoint(px,py)?.closest('#pause,#stickPad,[data-action]'),px,py);
 else if(kind==='move')movePress(token,px,py);
 else if(kind==='up')finishPress(token,px,py);
}
function leaveGame(){
 if(driving())pauseRace('已切到后台');else clearKeys();
 if(audio&&audio.state==='running')audio.suspend().catch(()=>{});
}
function androidBack(){
 if(settingsBack())return true;
 if(driving())pauseRace();else if(pendingAction)cancelExit();else if(state==='pause')askExit(false);
 else if(state==='driver')closeDriverProfile();else if(state==='finish')home();else return false;
 return true;
}
function installInput(){
 for(const btn of [...pedals,pauseButton,stickPad]){
  btn.addEventListener('pointerdown',e=>{
   if(!driving()||e.button!==0)return;
   e.preventDefault();btn.setPointerCapture(e.pointerId);startPress(e.pointerId,btn,e.clientX,e.clientY);
  });
  btn.addEventListener('pointermove',e=>movePress(e.pointerId,e.clientX,e.clientY));
  for(const t of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(t,e=>finishPress(e.pointerId,e.clientX,e.clientY,t!=='pointerup'));
  btn.addEventListener('click',e=>{
   if(!driving()||e.detail!==0||btn!==pauseButton)return;
   pauseRace();
  });
 }
 const cancel=e=>{if(e.cancelable)e.preventDefault()};
 for(const name of ['contextmenu','selectstart','dragstart','copy','cut','gesturestart','gesturechange','gestureend'])document.addEventListener(name,cancel,{capture:true,passive:false});
 document.addEventListener('selectionchange',()=>{const s=window.getSelection();if(s&&!s.isCollapsed&&playfield.contains(s.anchorNode))s.removeAllRanges()});
 for(const t of ['touchstart','touchmove'])playfield.addEventListener(t,e=>{if(driving()||e.target===$('world'))cancel(e)},{capture:true,passive:false});
 window.addEventListener('blur',()=>{
  if(driving()&&race.cruise&&!fullscreenBusy)pauseRace('已切到后台');
  else clearKeys();
 });
 window.addEventListener('pagehide',leaveGame);
 if(nativeShell){
  window.SunsetDrive=Object.freeze({touch:nativeTouch,cancel:clearKeys,pause:leaveGame,back:androidBack});syncNative();
 }else{
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveGame()});
  document.addEventListener('freeze',leaveGame);
 }
}
