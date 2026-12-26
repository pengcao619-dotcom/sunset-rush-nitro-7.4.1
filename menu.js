// Menu state, locally stored bests and course selector. No loading or network round trips.
let timeTrial=getStore('event','race')==='trial', protectedTouch=getStore('guard','1')!=='0';

const raceRecords=best,trialRecords=tracks.map((_,i)=>Number(getStore('trial'+i,0))||0);
const trackOrder=tracks.map((r,i)=>i).sort((i,j)=>tracks[i].tier-tracks[j].tier);
const initialMap=Number(getStore('course','0'));
if(Number.isInteger(initialMap)&&tracks[initialMap]){track=initialMap;route=tracks[track]}
function labels(){
 best=timeTrial?trialRecords:raceRecords;
 playfield.classList.toggle('solo',timeTrial);
 $('versus').setAttribute('aria-pressed',String(!timeTrial));$('trial').setAttribute('aria-pressed',String(timeTrial));
 $('routeName').textContent=route.name;$('length').textContent=route.km.toFixed(1)+' KM';
 $('roadType').textContent=route.tag;$('difficulty').textContent=route.grade;
 $('bestTime').textContent=best[track]?timeText(best[track]):'暂无纪录';
 $('mapCount').textContent=tracks.length;
 $('hint').textContent=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0? '按住加速或上推摇杆 · 松手滑行':'↑ 前进 · 松开滑行 · ↓ 倒车  ·  B 刹车';
}
function selectMode(solo){
 if(state!=='home'||solo===timeTrial)return;
 timeTrial=solo;putStore('event',solo?'trial':'race');labels();sfx('tap');
}
function nextIndex(delta){return trackOrder[(trackOrder.indexOf(track)+delta+tracks.length)%tracks.length]}
function selectCourse(i){
 if(!tracks[i])return;
 track=i;route=tracks[track];putStore('course',track);labels();
 window.RushMinimap?.setTrack(route,{index:track,turnScale});
}
function pickTrack(delta){if(state!=='home')return;selectCourse(nextIndex(delta));render();sfx('tap')}
// The release embeds captures of the actual start grid. The gradient is visible
// during decoding or during the initial build used to capture the twelve cards.
function courseArt(i){
 const im=document.createElement('img');im.alt='';im.draggable=false;
 const url=typeof atlas!=='undefined'&&atlas['grid'+i];
 if(url)im.src=url;
 return im;
}
function routeLine(r){
 const d=r.km*1000;let path='M3,12';
 for(const [a,b,v] of r.bends){
  const x=3+104*a/d,last=3+104*b/d,mid=(x+last)/2,dy=12-clamp(v,-1.45,1.45)*7.4;
  path+=` L${x.toFixed(1)},12 Q${mid.toFixed(1)},${(dy*2-12).toFixed(1)} ${last.toFixed(1)},12`;
 }
 return `<svg class="routeLine" viewBox="0 0 110 24" aria-hidden="true"><path d="${path} L107,12" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="3" cy="12" r="2.4" fill="#fff"/><circle cx="107" cy="12" r="2.4" fill="#fff"/></svg>`;
}
let catalogTier=0;
function updateMapMore(){
 const grid=$('mapGrid'),more=$('mapMore');
 if(!grid||!more)return;
 const room=grid.scrollHeight-grid.clientHeight;
 more.hidden=room<=4||grid.scrollTop>=room-4;
}
function mapPage(tier){
 catalogTier=tier;
 for(const b of document.querySelectorAll('[data-tier]'))b.setAttribute('aria-pressed',String(+b.dataset.tier===tier));
 const parent=$('mapGrid');parent.replaceChildren();
 for(const i of trackOrder.filter(i=>tracks[i].tier===tier)){
  const r=tracks[i],card=document.createElement('button');card.className='postcard';card.dataset.track=i;
  card.setAttribute('aria-pressed',String(i===track));card.style.setProperty('--accent',r.lamp);
  card.innerHTML=`<span class="stamp">${r.tag}</span><strong>${r.name}</strong><span class="where">${r.km.toFixed(1)} KM  ·  ${r.bends.length} 弯</span><span class="cardPB">${best[i]?'最佳 '+timeText(best[i]):'暂无纪录'}</span>${routeLine(r)}`;
  card.prepend(courseArt(i));card.addEventListener('click',()=>closeMaps(i));parent.append(card);
 }
 $('mapProgress').textContent=(timeTrial?'单人计时':'8 车竞速')+'  ·  已完赛 '+best.filter(Boolean).length+' / '+tracks.length;
 parent.scrollTop=0;updateMapMore();
}
function showMaps(){if(state!=='home')return;setState('maps');panel('catalog');mapPage(route.tier);sfx('tap')}
function closeMaps(chosen){
 if(state!=='maps')return;
 setState('home');panel(null);
 if(Number.isInteger(chosen)&&chosen!==track){selectCourse(chosen);render()}
 sfx('tap');
}
function installMenus(){
 bind('openMaps',showMaps);bind('mapBook',showMaps);bind('closeMaps',()=>closeMaps());
 bind('trial',()=>selectMode(true));bind('versus',()=>selectMode(false));
 bind('surprise',()=>closeMaps((track+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length));
 for(const b of document.querySelectorAll('[data-tier]'))b.addEventListener('click',()=>{mapPage(+b.dataset.tier);sfx('tap')});
 $('mapGrid')?.addEventListener('scroll',updateMapMore,{passive:true});
 window.addEventListener('resize',()=>{if(state==='maps')updateMapMore()},{passive:true});
 labels();
}
