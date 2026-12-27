// Menu state, locally stored bests and course selector. No loading or network round trips.
let timeTrial=getStore('event','race')==='trial', protectedTouch=getStore('guard','1')!=='0';

// Keep pre-bridge best times intact. The redesigned route has its own clock.
const loopMode=true,courseList=()=>loopTracks;
const courseClock='.starport4500.bridge';
const eventKey=(i,solo=timeTrial)=>(solo?'trial':'time')+courseClock;
const medalKey=(solo=timeTrial)=>'award.'+(solo?'trial':'time')+'.starport4500';
const raceRecords=[Number(getStore(eventKey(0,false),0))||0];
const trialRecords=[Number(getStore(eventKey(0,true),0))||0];
track=0;route=loopTracks[0];
function earnedMedal(i,solo=timeTrial,loop=loopMode){
 const raw=Number(getStore(medalKey(solo),0));
 return Number.isInteger(raw)&&raw>=0&&raw<=3?raw:0;
}
function eventBrief(){
 const target=eventTarget(route,timeTrial),medal=earnedMedal(track);
 $('medalBest').textContent=medal?'已获'+medalNames[medal]:'尚未获奖';
 $('medalBest').dataset.medal=medal;
 $('goalGold').textContent=goalText(target,timeTrial);
 $('goalSilver').textContent=timeTrial?timeText(target[1]).slice(0,5):'前 3 名';
 $('goalBronze').textContent=timeTrial?timeText(target[2]).slice(0,5):'前 5 名';
 $('goalCollection').textContent='每圈 '+route.bends.length/route.rounds+' 弯  ·  2 条断桥近道';
 const preview=$('goalPreview');
 if(preview.dataset.route!==eventKey(track,false)){
  preview.dataset.route=eventKey(track,false);
  preview.innerHTML=loopOutline(route);
 }
}
function labels(){
 best=timeTrial?trialRecords:raceRecords;
 playfield.classList.toggle('solo',timeTrial);
 playfield.classList.toggle('loop',loopMode);
 playfield.classList.toggle('starport',route.theme==='starport');
 $('versus').setAttribute('aria-pressed',String(!timeTrial));$('trial').setAttribute('aria-pressed',String(timeTrial));
 $('routeName').textContent=route.name;$('length').textContent=route.km.toFixed(1)+' KM';
 $('roadType').textContent=loopMode?(route.lapLength/1000).toFixed(2)+' km × 3 圈':route.tag;
 $('difficulty').textContent='夜赛';
 $('bestTime').textContent=best[track]?timeText(best[track]):'暂无纪录';
 refreshDriveHint();
 eventBrief();
}
function selectMode(solo){
 if(state!=='home'||solo===timeTrial)return;
 timeTrial=solo;putStore('event',solo?'trial':'race');labels();sfx('tap');
}
function installMenus(){
 bind('trial',()=>selectMode(true));bind('versus',()=>selectMode(false));labels();
}
