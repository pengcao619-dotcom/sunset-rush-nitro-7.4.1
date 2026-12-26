// Shared input for touch, mouse, keyboard, and the Android WebView bridge.
const nativeShell=location.protocol==='file:'&&location.pathname==='/android_asset/index.html'&&new URLSearchParams(location.hash.slice(1)).get('app')==='1';
// Every pedal is live the instant it goes down and stops the moment it
// releases. Nitro drives while held, drift slides while held: nothing latches.
const pedals=[...document.querySelectorAll('[data-action]')],nitroPedal=document.querySelector('[data-action=nitro]');
const pauseButton=$('pause'),stickPad=$('stickPad'),stick=$('joystick'),knob=$('stickKnob');
const pointers=new Map(),held=new Set();
const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'forward',KeyW:'forward',ArrowDown:'reverse',KeyS:'reverse',Space:'nitro',ShiftLeft:'drift',ShiftRight:'drift',KeyX:'drift',KeyB:'brake'};
let stickTouch=null;
function driving(){return state==='ready'||state==='run'}
function syncNative(){if(nativeShell)window.RushInput?.setDriving?.(driving())}
function beginStick(id,x,y){
 if(stickTouch)return;
 const box=stick.getBoundingClientRect(),radius=box.width*.5;
 const cx=box.left+radius,cy=box.top+radius;
 const fixed=Math.hypot(x-cx,y-cy)<=radius*1.12;
 // A drag outside the visible stick can also steer on its side of the screen.
 const ox=fixed?cx:x,oy=fixed?cy:y;
 if(!fixed){
  const onRight=stickPad.classList.contains('rightHand');
  const left=clamp(x,onRight?W*.5+radius*.4:radius+6,onRight?W-radius-6:W*.5-radius*.4),top=clamp(y,radius+6,H-radius-6);
  stick.style.transform=`translate(-50%,-50%) translate3d(${left-cx}px,${top-cy}px,0)`;
 }
 stickTouch={id,ox,oy,travel:radius*.67,x:0,y:0};
 pointers.set(id,{stick:true});stick.classList.add('engaged');moveStick(x,y);
}
function moveStick(x,y){
 const p=stickTouch;
 const dx=(x-p.ox)/p.travel,dy=(p.oy-y)/p.travel,scale=Math.max(1,Math.hypot(dx,dy));
 const nx=dx/scale,ny=dy/scale;
 // Independent dead zones: slight hand tremor won't steer or select reverse.
 const axis=(v,dead,full)=>Math.sign(v)*clamp((Math.abs(v)-dead)/(full-dead),0,1);
 // Full diagonal travel can reach both axes. Ease-in keeps small corrections gentle.
 if(drivePrefs.stick==='classic'){
  p.x=axis(nx,.14,.96);p.y=axis(ny,.16,.82);
 }else{
  const steer=axis(nx,.14,.87-.17*clamp((ny-.28)/.4,0,1));
  p.x=steer*(.54+.46*Math.abs(steer));
  p.y=axis(ny,.16,ny>0?.82-.19*clamp((Math.abs(nx)-.18)/.48,0,1):.82);
 }
 knob.style.transform=`translate3d(${nx*p.travel*.9}px,${-ny*p.travel*.9}px,0)`;
 stick.dataset.gear=p.y>0?'D':p.y<0?'R':p.x?'S':'N';refreshKeys();
}
function releaseStick(){
 stickTouch=null;stick.classList.remove('engaged');stick.style.transform='';knob.style.transform='';stick.dataset.gear='N';
}
function refreshKeys(){
 for(const k in keys)keys[k]=false;
 for(const k of held)keys[bindings[k]]=true;
 if(stickTouch){
  const {x,y}=stickTouch;
  if(x&&!keys.left&&!keys.right)keys[x<0?'left':'right']=Math.abs(x);
  if(y&&!keys.forward&&!keys.reverse)keys[y<0?'reverse':'forward']=Math.abs(y);
 }
 let gasDown=false;
 for(const pointer of pointers.values()){
  const a=pointer.action;
  if(a==='forward')gasDown=true;
  else if(a)keys[a]=true;
 }
 // When the gas pedal is held, the stick only controls steering.
 if(gasDown){keys.forward=true;keys.reverse=false}
 for(const p of pedals)p.classList.toggle('pressed',p.dataset.action==='forward'?gasDown:!!keys[p.dataset.action]);
}
function clearKeys(){
 if(race?.drifting)finishDrift(race,false);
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
 // The guard only governs sliding (movePress): a second finger may share a
 // cluster, which is how nitro and drift are held together.
 pointers.set(id,{btn,action,cluster});refreshKeys();
}
function movePress(id,x,y){
 const p=pointers.get(id);if(!p)return;
 if(p.stick){if(stickTouch?.id===id)moveStick(x,y);return}
 if(p.pause){if(!inside(x,y,pauseButton,6))pointers.delete(id);return}
 if(protectedTouch){
  if(!inside(x,y,p.btn,12))finishPress(id,x,y,true);
  return;
 }
 const other=document.elementFromPoint(x,y)?.closest('[data-action]');
 const next=other?.parentNode===p.cluster?other.dataset.action:null;
 if(next===p.action)return;
 p.action=next;refreshKeys();
}
function finishPress(id,x,y,cancelled=false){
 const p=pointers.get(id);if(!p)return;
 pointers.delete(id);
 if(p.stick&&stickTouch?.id===id)releaseStick();
 if(p.pause){if(!cancelled&&driving()&&inside(x,y,pauseButton,5))pauseRace();return}
 if(cancelled&&p.action==='drift'&&race?.drifting)finishDrift(race,false);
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
 else if(state==='maps')closeMaps();else if(state==='driver')closeDriverProfile();else if(state==='finish')home();else return false;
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
 window.addEventListener('blur',clearKeys);
 window.addEventListener('pagehide',leaveGame);
 if(nativeShell){
  window.SunsetDrive=Object.freeze({touch:nativeTouch,cancel:clearKeys,pause:leaveGame,back:androidBack});syncNative();
 }else{
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveGame()});
  document.addEventListener('freeze',leaveGame);
 }
}
