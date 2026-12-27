// 3.4.0 driver career: persistent stats, rank progress, a daily challenge and
// achievements. Everything stays local; settings reset never touches it.
const CAREER_VERSION=2;
const careerRanks=[
 {xp:0,title:'新秀车手'},
 {xp:200,title:'街头新星'},
 {xp:500,title:'弯道学徒'},
 {xp:900,title:'漂移好手'},
 {xp:1400,title:'氮气先锋'},
 {xp:2000,title:'极速精英'},
 {xp:2700,title:'赛道悍将'},
 {xp:3500,title:'风之猎手'},
 {xp:4400,title:'落日车神'},
 {xp:5500,title:'氮气传奇'}
];
const careerAchievementDefs=[
 {id:'first_finish',name:'初出茅庐',description:'完成 1 场比赛',icon:'flag',target:1,unit:'场',value:c=>c.races},
 {id:'podium',name:'登上领奖台',description:'8 车竞速进入前 3 名',icon:'trophy',target:1,unit:'次',value:c=>c.podiums},
 {id:'champion',name:'冠军车手',description:'赢得 1 场 8 车竞速',icon:'trophy',target:1,unit:'次',value:c=>c.wins},
 {id:'perfect3',name:'完美起步',description:'累计触发 3 次完美起步',icon:'go',target:3,unit:'次',value:c=>c.perfects},
 {id:'drift20',name:'弯道艺术家',description:'累计触发 20 次漂移小喷',icon:'slide',target:20,unit:'次',value:c=>c.sprints},
 {id:'fork12',name:'捷径达人',description:'累计完成 12 次近道穿越',icon:'mapIcon',target:12,unit:'次',value:c=>c.shortcuts},
 {id:'speed300',name:'极速传说',description:'最高时速达到 300 KM/H',icon:'bolt',target:300,unit:'KM/H',value:c=>c.topSpeed},
 {id:'distance50',name:'长途车手',description:'累计行驶 50 公里',icon:'mapIcon',target:50,unit:'KM',value:c=>Math.floor(c.distance/1000)},
 {id:'stunts9',name:'凌空翻转',description:'累计触发 9 次断桥翻滚强喷',icon:'go',target:9,unit:'次',value:c=>c.rolls},
 {id:'fork6',name:'星港领航员',description:'一场比赛走完 6 条近道',icon:'flag',target:6,unit:'次',value:c=>c.forkBest},
 {id:'records5',name:'纪录粉碎机',description:'累计创造或刷新 5 次个人纪录',icon:'watch',target:5,unit:'次',value:c=>c.records},
 {id:'boost120',name:'氮气狂魔',description:'累计喷射氮气 120 秒',icon:'bolt',target:120,unit:'秒',value:c=>c.boostSeconds},
 {id:'near20',name:'贴身飞行',description:'累计完成 20 次贴身超车',icon:'bolt',target:20,unit:'次',value:c=>c.nearMisses},
 {id:'drift60',name:'漂移达人',description:'累计漂移 60 秒',icon:'slide',target:60,unit:'秒',value:c=>c.driftSeconds},
 {id:'link3',name:'连漂高手',description:'单次漂移连续换向 3 次',icon:'go',target:3,unit:'连',value:c=>c.bestLink},
 {id:'races10',name:'落日常客',description:'累计完成 10 场比赛',icon:'watch',target:10,unit:'场',value:c=>c.races},
 {id:'level5',name:'明星车手',description:'车手等级达到 Lv.5',icon:'shield',target:5,unit:'级',value:c=>careerLevel(c.xp).level}
];
let careerData=null;

function careerZero(){
 return {version:CAREER_VERSION,xp:0,races:0,wins:0,podiums:0,distance:0,sprints:0,shortcuts:0,rolls:0,forkBest:0,rings:0,perfects:0,boostSeconds:0,topSpeed:0,records:0,nearMisses:0,driftSeconds:0,bestLink:0,tracks:{},dailyDate:'',dailyDone:false};
}
function careerCount(value){
 const n=Number(value);
 return Number.isFinite(n)&&n>0?Math.floor(n):0;
}
function careerNormalize(raw){
 const c=careerZero();
 if(raw&&typeof raw==='object'){
  for(const key of ['xp','races','wins','podiums','distance','sprints','shortcuts','rolls','forkBest','rings','perfects','boostSeconds','topSpeed','records','nearMisses','bestLink']){
   const n=Number(raw[key]);
   if(Number.isFinite(n)&&n>=0)c[key]=Math.floor(n);
  }
  const driftSeconds=Number(raw.driftSeconds);
  if(Number.isFinite(driftSeconds)&&driftSeconds>=0)c.driftSeconds=Math.round(driftSeconds*10)/10;
  if(raw.tracks&&typeof raw.tracks==='object'){
   for(const [key,value] of Object.entries(raw.tracks)){
    const index=Number(key);
    if(value&&Number.isInteger(index)&&index>=0&&index<15)c.tracks[index]=true;
   }
  }
  c.dailyDate=typeof raw.dailyDate==='string'?raw.dailyDate:'';
  c.dailyDone=!!raw.dailyDone;
  c.version=CAREER_VERSION;
 }
 return c;
}
// Existing best times prove which tracks were already completed. Give them a
// modest starting profile so upgrading players do not appear to be rookies.
function careerMigrate(){
 const c=careerZero();
 for(let i=0;i<tracks.length;i++){
  let any=false;
  if(Number(raceRecords[i])>0){c.records++;any=true}
  if(Number(trialRecords[i])>0){c.records++;any=true}
  if(any){c.races++;c.tracks[i]=true}
 }
 c.xp=c.races*60+c.records*10;
 return c;
}
function careerRead(){
 const raw=getStore('career','');
 if(raw){
  try{
   const parsed=JSON.parse(raw);
   if(parsed&&typeof parsed==='object')return careerNormalize(parsed);
  }catch{}
 }
 const c=careerMigrate();
 putStore('career',JSON.stringify(c));
 return c;
}
function careerSave(){putStore('career',JSON.stringify(careerData))}
function careerLevel(xp){
 const value=Math.max(0,Number(xp)||0);
 let index=0;
 while(index+1<careerRanks.length&&value>=careerRanks[index+1].xp)index++;
 const current=careerRanks[index],next=careerRanks[index+1]||null;
 return {
  level:index+1,title:current.title,xp:value,base:current.xp,next:next?next.xp:null,
  progress:next?Math.max(0,Math.min(1,(value-current.xp)/(next.xp-current.xp))):1,
  toNext:next?Math.max(0,next.xp-value):0
 };
}
function careerAchievements(career=careerData){
 return careerAchievementDefs.map(def=>{
  const raw=Number(def.value(career));
  const value=Math.max(0,Math.floor(Number.isFinite(raw)?raw:0));
  return {id:def.id,name:def.name,description:def.description,icon:def.icon,target:def.target,unit:def.unit,value,unlocked:value>=def.target,percent:Math.min(1,value/def.target)};
 });
}
function careerDateKey(date){
 const d=date instanceof Date?date:new Date();
 return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function careerHash(text){
 let hash=2166136261;
 for(let i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619)}
 return hash>>>0;
}
function dailyChallenge(date){
 const d=date instanceof Date&&!Number.isNaN(date.getTime())?date:new Date();
 const key=careerDateKey(d),seed=careerHash('sunset-rush|'+key),index=seed%tracks.length;
 const trial=((seed>>>9)%4)===0;
 const trackInfo=tracks[index];
 return {
  key,track:index,name:trackInfo.name,km:courseList()[index].km,
  mode:trial?'trial':'race',
  objective:trial?'完成 1 次单人计时':'8 车竞速进入前 3 名',
  reward:60
 };
}
function careerDailyDone(info=dailyChallenge()){
 return !!(careerData&&careerData.dailyDate===info.key&&careerData.dailyDone);
}
function recordCareerFinish(result,date){
 if(!careerData)careerData=careerRead();
 const resultData=result||{};
 const already=careerAchievements(careerData).filter(a=>a.unlocked).map(a=>a.id);
 const previousLevel=careerLevel(careerData.xp).level;
 const trackIndex=Number(resultData.track);
 const mode=resultData.mode==='trial'?'trial':'race';
 const place=Math.max(1,Math.min(8,Math.round(Number(resultData.place)||8)));
 const km=Math.max(0,Number(resultData.km)||0);
 const sprints=careerCount(resultData.sprints),rings=careerCount(resultData.rings);
 const perfect=!!resultData.perfect,pb=!!resultData.pb;
 const peak=Math.floor(Math.max(0,Number(resultData.topSpeed??resultData.peak)||0));
 const boostSeconds=Math.max(0,Number(resultData.boostSeconds)||0);
 const nearMisses=careerCount(resultData.nearMisses??resultData.nearMiss);
 const driftSeconds=Math.max(0,Number(resultData.driftSeconds??resultData.driftTime)||0);
 const bestLink=careerCount(resultData.bestLink);
 let gained=25+Math.round(km*5);
 gained+=Math.max(0,Math.min(60,Number(resultData.medalBonus)||0));
 if(mode==='race')gained+=place===1?40:place<=3?20:place<=6?8:0;
 if(pb)gained+=25;
 gained+=Math.min(30,sprints)*3+Math.min(30,rings);
 if(perfect)gained+=12;
 gained+=Math.min(15,nearMisses)+Math.min(15,Math.floor(driftSeconds/2));
 const daily=dailyChallenge(date),matchesDaily=trackIndex===daily.track&&mode===daily.mode,metDaily=daily.mode==='trial'||place<=3;
 let dailyBonus=0;
 if(matchesDaily&&metDaily&&!careerDailyDone(daily)){
  dailyBonus=daily.reward;careerData.dailyDate=daily.key;careerData.dailyDone=true;
 }
 careerData.xp+=gained+dailyBonus;
 careerData.races++;
 if(mode==='race'){if(place===1)careerData.wins++;if(place<=3)careerData.podiums++}
 careerData.distance+=Math.round(km*1000);
 careerData.sprints+=sprints;
 careerData.rings+=rings;
 careerData.shortcuts+=careerCount(resultData.shortcuts);careerData.rolls+=careerCount(resultData.rolls);
 careerData.forkBest=Math.max(careerData.forkBest,careerCount(resultData.shortcuts));
 if(perfect)careerData.perfects++;
 careerData.boostSeconds+=boostSeconds;
 careerData.topSpeed=Math.max(careerData.topSpeed,peak);
 careerData.nearMisses+=nearMisses;
 careerData.driftSeconds=Math.round((careerData.driftSeconds+driftSeconds)*10)/10;
 careerData.bestLink=Math.max(careerData.bestLink,bestLink);
 if(pb)careerData.records++;
 if(Number.isInteger(trackIndex)&&tracks[trackIndex])careerData.tracks[trackIndex]=true;
 careerData.version=CAREER_VERSION;
 careerSave();
 const level=careerLevel(careerData.xp);
 const unlocked=careerAchievements(careerData).filter(a=>a.unlocked&&!already.includes(a.id));
 syncCareer();
 return {gained,dailyBonus,total:gained+dailyBonus,xp:careerData.xp,level,leveledUp:level.level>previousLevel,unlocked,daily};
}
function careerSetText(id,text){const el=$(id);if(el)el.textContent=text}
function syncCareer(){
 if(!careerData)careerData=careerRead();
 const level=careerLevel(careerData.xp),states=careerAchievements(careerData),unlocked=states.filter(state=>state.unlocked).length;
 const daily=dailyChallenge(),done=careerDailyDone(daily);
 careerSetText('driverLevelBadge','Lv.'+level.level);
 careerSetText('driverHeaderLevel','Lv.'+level.level);
 careerSetText('driverLevel',String(level.level));
 careerSetText('driverRankTitle',level.title);
 careerSetText('xpNumber',String(Math.floor(careerData.xp)));
 careerSetText('xpTarget',level.next===null?'MAX':String(level.next));
 careerSetText('xpToGo',level.next===null?'· 已达最高等级':'· 还差 '+(level.next-Math.floor(careerData.xp))+' XP');
 const fill=$('xpFill');if(fill)fill.style.width=(level.progress*100).toFixed(1)+'%';
 const ring=$('driverLevelRing');if(ring)ring.style.setProperty('--p',(level.progress*100).toFixed(1)+'%');
 careerSetText('achCount',String(unlocked));
 careerSetText('achTotal',String(states.length));
 careerSetText('achProgress',unlocked+' / '+states.length);
 careerSetText('statRaces',String(careerData.races));
 careerSetText('statWins',String(careerData.wins));
 careerSetText('statPodiums',String(careerData.podiums));
 careerSetText('statDistance',(Math.floor(careerData.distance/100)/10).toFixed(careerData.distance<100000?1:0)+' KM');
 careerSetText('statSprints',String(careerData.sprints));
 careerSetText('statRings',String(careerData.shortcuts));
 careerSetText('statPerfects',String(careerData.perfects));
 careerSetText('statTopSpeed',Math.floor(careerData.topSpeed)+' KM/H');
 careerSetText('statBoost',Math.floor(careerData.boostSeconds)+' 秒');
 careerSetText('statRecords',String(careerData.records));
 careerSetText('statNearMisses',String(careerData.nearMisses));
 careerSetText('statDriftTime',careerData.driftSeconds.toFixed(careerData.driftSeconds<100?1:0)+' 秒');
 careerSetText('dailyTrack',daily.name);
 careerSetText('dailyObjective',daily.objective);
 careerSetText('dailyMeta',(daily.mode==='trial'?'单人计时':'8 车竞速')+' · '+daily.km.toFixed(1)+' KM');
 careerSetText('dailyReward','+'+daily.reward+' XP');
 careerSetText('dailyState',done?'今日已完成':'开始挑战');
 const dailyButton=$('dailyStart');if(dailyButton)dailyButton.disabled=done;
 const grid=$('achGrid');
 if(grid){
  const cards=states.map(state=>{
   const card=document.createElement('div');card.className='achCard'+(state.unlocked?' acquired':'');card.dataset.achievement=state.id;
   card.setAttribute('aria-label',state.name+'：'+state.description+'，'+(state.unlocked?'已达成':'进度 '+Math.min(state.value,state.target)+' / '+state.target+' '+state.unit));
   const icon=document.createElement('span');icon.className='achIcon';icon.innerHTML='<svg class="icon"><use href="#'+state.icon+'"></use></svg>';
   const info=document.createElement('span');info.className='achInfo';
   const name=document.createElement('strong');name.textContent=state.name;
   const description=document.createElement('small');description.textContent=state.description;
   const progress=document.createElement('span');progress.className='achProgress';
   const bar=document.createElement('span');bar.className='achBar';
   const barFill=document.createElement('i');barFill.style.width=(state.percent*100).toFixed(1)+'%';bar.append(barFill);
   const label=document.createElement('em');label.textContent=state.unlocked?'已达成':Math.min(state.value,state.target)+' / '+state.target+' '+state.unit;
   progress.append(bar,label);info.append(name,description,progress);card.append(icon,info);
   return card;
  });
  grid.replaceChildren(...cards);
 }
}
function showCareerResult(result){
 const row=$('xpRow');
 if(!row)return;
 row.hidden=!result;
 if(!result)return;
 careerSetText('xpGain','+'+result.total+' XP');
 const bonus=$('dailyBonusTag');
 if(bonus){bonus.hidden=!result.dailyBonus;if(result.dailyBonus)bonus.textContent='今日挑战 +'+result.dailyBonus}
 const level=$('levelGain');
 if(level){level.hidden=!result.leveledUp;if(result.leveledUp)level.textContent='升级 Lv.'+result.level.level+' · '+result.level.title}
 const unlock=$('unlockGain');
 if(unlock){
  unlock.hidden=!result.unlocked.length;
  if(result.unlocked.length)unlock.textContent='新成就：'+result.unlocked.map(item=>item.name).join('、');
 }
}
function openDriverProfile(){
 if(state!=='home'||pendingAction)return;
 clearKeys();setState('driver');panel('driverProfile');syncCareer();
 const scroll=$('driverScroll');if(scroll)scroll.scrollTop=0;
 $('driverTitle').focus({preventScroll:true});sfx('tap');
}
function closeDriverProfile(){
 if(state!=='driver')return;
 setState('home');panel(null);syncCareer();
 const button=$('driverBook');if(button)button.focus({preventScroll:true});
 sfx('tap');
}
function startDailyChallenge(){
 if(state!=='driver')return;
 const daily=dailyChallenge();
 if(careerDailyDone(daily))return;
 const solo=daily.mode==='trial';
 closeDriverProfile();
 if(timeTrial!==solo)selectMode(solo);

 labels();render();startRace();
}
function installCareer(){
 careerData=careerRead();
 bind('driverBook',openDriverProfile);bind('driverDone',closeDriverProfile);bind('dailyStart',startDailyChallenge);
 syncCareer();
 window.RushCareer=Object.freeze({
  open:openDriverProfile,close:closeDriverProfile,sync:syncCareer,recordFinish:recordCareerFinish,
  dailyInfo:date=>dailyChallenge(date),achievements:()=>careerAchievements(careerData),level:()=>careerLevel(careerData.xp)
 });
}
