// Editor and race share the same DOM and landscape coordinate system. Only
// normalized preferences are saved; safe insets and collisions are device local.
const layoutNames={stick:'转向区域',forward:'加速 / 喷气',brake:'刹车 / 漂移',cut:'闪避',jump:'跃车 / 翻滚'};
const layoutControls={stick,...Object.fromEntries(pedals.map(el=>[el.dataset.action,el]))};
const layoutIds=Object.keys(layoutNames);
const layoutMinSize=.5,layoutMaxSize=2;
function defaultLayout(){
 return {version:1,items:{
  stick:{x:15,y:79,size:1},forward:{x:89,y:76,size:1.30},brake:{x:76,y:81,size:1.08},
  cut:{x:68,y:65,size:.86},jump:{x:78,y:55,size:.89}
 }};
}
function readControlLayout(){
 const prefs=defaultLayout();
 try{
  const saved=JSON.parse(getStore('controlLayout','null'));
  if(saved?.version!==1||!saved.items)return prefs;
  for(const id of layoutIds){
   const src=saved.items[id],dest=prefs.items[id];
   if(!src)continue;
   for(const axis of ['x','y'])if(Number.isFinite(src[axis]))dest[axis]=clamp(src[axis],0,100);
   if(Number.isFinite(src.size))dest.size=clamp(Math.round(src.size*100)/100,layoutMinSize,layoutMaxSize);
  }
 }catch{} // Invalid or unavailable storage must not prevent a race.
 return prefs;
}
let controlLayout=readControlLayout(),layoutDraft=null,layoutOrigin='',layoutSelected='forward';
let layoutBounds,layoutDragging=null,layoutBoxes={},layoutToastTimer;
function fitControlLayout(){
 layoutDragging=null;
 const area=$('layoutArea');
 layoutBounds={left:area.offsetLeft,top:area.offsetTop,right:area.offsetLeft+area.offsetWidth,bottom:area.offsetTop+area.offsetHeight};
 applyControlLayout();
 window.RushMinimap?.resize();window.RushMinimap?.draw(performance.now(),true);
}
function layoutDiameter(id,scale){
 const base=id==='stick'?Math.min(W*.245,clamp(H*.425,112,204)):clamp(Math.min(W*.104,H*.185),48,102);
 return Math.min(Math.max(28,Math.round(base*scale)),layoutBounds.right-layoutBounds.left,layoutBounds.bottom-layoutBounds.top);
}
// The nearest valid centre is either the requested point or on a boundary
// of an occupied hit box. Test those edges rather than snapping to a grid.
function freeControlPoint(x,y,r,others){
 const b=layoutBounds,x0=b.left+r,x1=b.right-r,y0=b.top+r,y1=b.bottom-r;
 x=clamp(x,x0,x1);y=clamp(y,y0,y1);
 const xs=[x],ys=[y];
 for(const o of others){
  const gap=o.r+r+6;
  xs.push(o.x-gap,o.x+gap);ys.push(o.y-gap,o.y+gap);
 }
 let closest=Infinity,best={x,y,r};
 for(const cx of xs)for(const cy of ys){
  if(cx<x0||cx>x1||cy<y0||cy>y1)continue;
  const d=(cx-x)**2+(cy-y)**2;
  if(d>=closest||others.some(o=>Math.max(Math.abs(o.x-cx),Math.abs(o.y-cy))<r+o.r+5.99))continue;
  best={x:cx,y:cy,r};closest=d;
  if(d===0)return best;
 }
 return best;
}
function paintControl(id,box){
 layoutBoxes[id]=box;
 const el=layoutControls[id];
 el.style.left=box.x+'px';el.style.top=box.y+'px';
 el.style.width=el.style.height=box.r*2+'px';
 el.style.setProperty('--key-label',clamp(box.r*.312,9,19)+'px');
 if(id==='stick'){
  stickPad.classList.toggle('rightHand',box.x>W/2);
 }
}
function applyControlLayout(){
 const prefs=layoutDraft||controlLayout;
 layoutBoxes={};
 for(const id of layoutIds){
  const item=prefs.items[id],r=layoutDiameter(id,item.size)/2;
  paintControl(id,freeControlPoint(item.x*W/100,item.y*H/100,r,Object.values(layoutBoxes)));
 }
}
function moveLayoutItem(id,x,y){
 const item=layoutDraft.items[id],r=layoutDiameter(id,item.size)/2;
 const others=layoutIds.filter(k=>k!==id).map(k=>layoutBoxes[k]);
 const box=freeControlPoint(x,y,r,others);
 item.x=box.x/W*100;item.y=box.y/H*100;
 paintControl(id,box);
}
function selectLayoutItem(id){
 if(!layoutDraft||!layoutControls[id])return;
 layoutSelected=id;
 for(const key of layoutIds)layoutControls[key].classList.toggle('layout-selected',key===id);
 $('layoutSelection').textContent=layoutNames[id];$('layoutPick').value=id;
 const value=Math.round(layoutDraft.items[id].size*100);
 $('layoutSize').value=value;$('layoutSizeValue').textContent=value+'%';
 $('layoutSize').setAttribute('aria-label',layoutNames[id]+'大小');
 $('layoutSize').setAttribute('aria-valuetext',value+'%，实际直径 '+Math.round(layoutBoxes[id].r*2)+' 像素');
 $('layoutSmaller').disabled=value<=layoutMinSize*100;
 $('layoutLarger').disabled=value>=layoutMaxSize*100;
}
function resizeLayoutItem(value){
 if(!layoutDraft||!Number.isFinite(value))return;
 const box=layoutBoxes[layoutSelected];
 layoutDraft.items[layoutSelected].size=clamp(Math.round(value)/100,layoutMinSize,layoutMaxSize);
 moveLayoutItem(layoutSelected,box.x,box.y);selectLayoutItem(layoutSelected);
}
function layoutMessage(text){
 const el=$('layoutToast');clearTimeout(layoutToastTimer);
 el.textContent=text;el.hidden=false;layoutToastTimer=setTimeout(()=>{el.hidden=true},1800);
}
function openLayoutEditor(){
 if(playfield.hidden||state!=='settings'||pendingAction||gpuFailed)return;
 clearKeys();layoutOrigin=settingsOrigin;layoutDraft=JSON.parse(JSON.stringify(controlLayout));
 // The preview is a frozen starting grid, or the actual paused race.
 if(layoutOrigin==='home'){menu=false;race=newRace()}
 panel(null);setState('layout');$('layoutEditor').hidden=false;$('layoutToast').hidden=true;
 fitControlLayout();selectLayoutItem('forward');
 if(layoutOrigin==='home'){showHUD();render()}
}
function closeLayoutEditor(save){
 if(state!=='layout')return;
 if(save){
  controlLayout=layoutDraft;
  const encoded=JSON.stringify(controlLayout);
  putStore('controlLayout',encoded);
  layoutMessage(getStore('controlLayout','')===encoded?'按键大小和位置已保存':'布局已应用，当前环境无法长期保存');
 }
 layoutDraft=null;layoutDragging=null;$('layoutEditor').hidden=true;
 for(const el of Object.values(layoutControls))el.classList.remove('layout-selected');
 applyControlLayout();clearKeys();
 if(layoutOrigin==='home')home();
 showSettings('layoutOpen');
}
function layoutPointerDown(e){
 if(state!=='layout'||e.button!==0)return;
 const el=e.target.closest('[data-layout-item]');
 if(!el)return;
 e.preventDefault();e.stopPropagation();
 if(layoutDragging)return;
 const id=el.dataset.layoutItem,box=layoutBoxes[id];
 const {clientX:x,clientY:y}=e;
 selectLayoutItem(id);
 layoutDragging={pointer:e.pointerId,id,dx:x-box.x,dy:y-box.y,
  resize:!!e.target.closest('.layoutResize'),x:box.x,y:box.y,
  distance:Math.max(12,Math.hypot(x-box.x,y-box.y)),size:layoutDraft.items[id].size};
 try{el.setPointerCapture(e.pointerId)}catch{}
}
function layoutPointerMove(e){
 const drag=layoutDragging;if(!drag||e.pointerId!==drag.pointer)return;
 e.preventDefault();e.stopPropagation();
 const {clientX:x,clientY:y}=e;
 if(drag.resize)resizeLayoutItem(drag.size*100*Math.hypot(x-drag.x,y-drag.y)/drag.distance);
 else moveLayoutItem(drag.id,x-drag.dx,y-drag.dy);
}
function layoutPointerUp(e){
 if(layoutDragging?.pointer!==e.pointerId)return;
 if(e.type==='pointerup')layoutPointerMove(e);
 layoutDragging=null;
}
function installLayout(){
 for(const key of ['cut','jump'])$('layoutPick').add(new Option(layoutNames[key],key));
 for(const id of layoutIds){
  const el=layoutControls[id];el.dataset.layoutItem=id;
  const handle=document.createElement('span');handle.className='layoutResize';
  handle.textContent='↘';handle.setAttribute('aria-hidden','true');el.append(handle);
 }
 playfield.addEventListener('pointerdown',layoutPointerDown,true);
 playfield.addEventListener('pointermove',layoutPointerMove,true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])playfield.addEventListener(type,layoutPointerUp,true);
 window.addEventListener('blur',()=>{layoutDragging=null});
 // After a quick drag, WebView may deliver touchend without its compatibility
 // click. Activate on release inside the original button, once per touch.
 function finishLayoutTap(e){
  const button=e.target.closest('button');
  if(!button||button.disabled||!e.cancelable)return;
  e.preventDefault();
  const t=e.changedTouches[0];
  if(!layoutDragging&&e.touches.length===0&&button.contains(document.elementFromPoint(t.clientX,t.clientY)))button.click();
 }
 $('layoutBar').addEventListener('touchend',finishLayoutTap,{passive:false});
 $('layoutSave').addEventListener('click',()=>closeLayoutEditor(true));
 $('layoutCancel').addEventListener('click',()=>closeLayoutEditor(false));
 $('layoutReset').addEventListener('click',()=>{
  layoutDragging=null;layoutDraft=defaultLayout();applyControlLayout();selectLayoutItem('forward');
 });
 $('layoutMirror').addEventListener('click',()=>{
  layoutDragging=null;
  for(const item of Object.values(layoutDraft.items))item.x=100-item.x;
  applyControlLayout();selectLayoutItem(layoutSelected);
 });
 $('layoutPick').addEventListener('change',e=>selectLayoutItem(e.target.value));
 $('layoutSize').addEventListener('input',e=>resizeLayoutItem(Number(e.target.value)));
 $('layoutSmaller').addEventListener('click',()=>resizeLayoutItem(Math.round(layoutDraft.items[layoutSelected].size*100)-5));
 $('layoutLarger').addEventListener('click',()=>resizeLayoutItem(Math.round(layoutDraft.items[layoutSelected].size*100)+5));
}
