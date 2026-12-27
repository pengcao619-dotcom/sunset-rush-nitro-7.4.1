// 7.0.0 dynamic weather model. Eight authored states blend on the race clock;
// the auto sequence walks through them per biome, while the settings screen
// can lock one state for a particular look. Everything here is numeric so the
// renderer can drive sky, road, lights, post and particles from one source.
const WEATHER_MODES={
 clear:{cloud:.10,rain:0,storm:0,fog:.04,night:0,sun:1,wet:0,exposure:.97,sat:.992,temp:.009,wind:.30},
 cloudy:{cloud:.56,rain:0,storm:0,fog:.13,night:0,sun:.72,wet:.05,exposure:.95,sat:.975,temp:.003,wind:.55},
 overcast:{cloud:.92,rain:0,storm:0,fog:.24,night:0,sun:.30,wet:.12,exposure:.89,sat:.92,temp:-.009,wind:.72},
 rain:{cloud:.94,rain:.68,storm:0,fog:.42,night:.04,sun:.18,wet:.86,exposure:.85,sat:.925,temp:-.018,wind:1.05},
 storm:{cloud:1,rain:1,storm:1,fog:.58,night:.16,sun:.07,wet:1,exposure:.79,sat:.87,temp:-.026,wind:1.65},
 fog:{cloud:.58,rain:0,storm:0,fog:.96,night:.06,sun:.34,wet:.22,exposure:.91,sat:.84,temp:.003,wind:.16},
 sunset:{cloud:.28,rain:0,storm:0,fog:.16,night:0,sun:.90,wet:.04,exposure:.98,sat:1.028,temp:.036,wind:.34},
 night:{cloud:.12,rain:0,storm:0,fog:.12,night:1,sun:.05,wet:.08,exposure:1.00,sat:.95,temp:-.028,wind:.24}
};
const WEATHER_LABELS={auto:'自动',clear:'晴天',cloudy:'多云',overcast:'阴天',rain:'雨天',storm:'暴雨',fog:'雾天',sunset:'日落',night:'夜晚'};
const WEATHER_SEQUENCES={
 coast:['clear','sunset','cloudy','rain','clear','fog','storm','sunset'],
 bay:['night','cloudy','rain','storm','night','fog','night'],
 desert:['sunset','clear','cloudy','fog','sunset'],
 sakura:['cloudy','clear','rain','clear','fog','sunset'],
 wind:['clear','cloudy','rain','clear','fog','sunset'],
 cloud:['cloudy','overcast','rain','fog','clear','sunset'],
 snow:['overcast','fog','cloudy','clear','overcast'],
 bamboo:['clear','cloudy','rain','fog','sunset'],
 port:['night','rain','storm','cloudy','night','fog'],
 lava:['sunset','clear','cloudy','fog','night'],
 aurora:['night','overcast','fog','night','clear'],
 orbit:['night','cloudy','rain','storm','night','fog'],
 pyramid:['sunset','clear','cloudy','fog','sunset']
};
// The renderer and the fixed-step driving model must agree on the same
// weather slot, including courses with their own sequence such as the fjord.
function weatherAt(time,course,pref='auto'){
 if(pref!=='auto'&&WEATHER_MODES[pref])return pref;
 const seq=course?.weather||WEATHER_SEQUENCES[course?.theme]||WEATHER_SEQUENCES.coast;
 return seq[Math.floor(Math.max(0,time)/58)%seq.length];
}
function roadMoisture(time,course){
 const mode=weatherAt(time,course,typeof drivePrefs==='undefined'?'auto':drivePrefs.weather);
 // Fog and overcast skies add sheen but no standing water.
 return Math.max(0,(WEATHER_MODES[mode].wet-.22)/.78);
}
function createWeather(){
 let pref='auto',current=null,lastTime=null,lightning=0,nextBolt=0,lastTarget='',lastRoute;
 const fields=['cloud','rain','storm','fog','night','sun','wet','exposure','sat','temp','wind'];
 function setPreference(next){
  if(next===pref)return;
  pref=next;
  if(pref!=='auto'&&!WEATHER_MODES[pref])pref='auto';
 }
 function update(time,route,menu=false){
  const baseNight=route?.night?1:0;
  const targetName=weatherAt(time,route,pref);
  const target=WEATHER_MODES[targetName]||WEATHER_MODES.clear;
  if(!current){
   current={};for(const k of fields)current[k]=target[k];
   current.night=Math.max(baseNight,target.night);
  }
  const dt=lastTime==null?0:Math.max(0,Math.min(.1,time-lastTime));
  const reset=time<lastTime-0.001||route!==lastRoute;
  if(reset){
   for(const k of fields)current[k]=target[k];
   current.night=Math.max(baseNight,target.night);
   lightning=0;nextBolt=time+5+Math.random()*4;lastTarget=targetName;
  }else if(targetName!==lastTarget){
   lastTarget=targetName;
  }else{
   const rate=menu?4.2:1.08;
   const k=1-Math.exp(-dt*rate);
   for(const key of fields)current[key]+=(target[key]-current[key])*k;
  }
  lastTime=time;lastRoute=route;
  // Lightning belongs to the storm cell only. It decays fast and is exposed as
  // a separate flash value so post and sky can use it without changing exposure.
  if(current.storm>.55&&time>nextBolt){
   lightning=1;nextBolt=time+3.8+Math.random()*7.5;
  }
  lightning*=Math.exp(-dt*8.5);
  if(lightning<.002)lightning=0;
  const weatherNight=current.night;
  const out={name:targetName,label:WEATHER_LABELS[targetName]||targetName,lightning};
  for(const k of fields)out[k]=current[k];
  out.weatherNight=weatherNight;
  out.night=Math.max(baseNight,weatherNight);
  out.skyNight=Math.max(0,weatherNight-baseNight);
  return out;
 }
 function snap(time,route){
  const baseNight=route?.night?1:0;
  const targetName=weatherAt(time,route,pref);
  const target=WEATHER_MODES[targetName]||WEATHER_MODES.clear;
  current={};for(const k of fields)current[k]=target[k];current.night=Math.max(baseNight,target.night);
  lastTime=time;lastTarget=targetName;lastRoute=route;lightning=0;nextBolt=time+9;
 }
 return {setPreference,update,snap,get preference(){return pref},get mode(){return pref}};
}
