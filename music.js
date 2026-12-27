// Original offline soundtrack. Try playback on entry and retry on interaction if autoplay is blocked.
;(function(window){
 const tracks=['合成器电音','液态鼓打贝斯','电子摇滚'].map((genre,i)=>({
  genre,title:$('song-'+i).dataset.title,id:'song-'+i
 }));
 const player=new Audio();
 player.preload='auto';
 let song=clamp(Math.floor(Number(getStore('radio.song',0))||0),0,tracks.length-1);
 let enabled=getStore('radio.on','1')==='1',volume=clamp(Number(getStore('radio.level','.48'))||0,0,1);
 let mode='home',requested=false,error='',loaded=-1,duck=1,serial=0;
 player.loop=getStore('radio.repeat','0')==='1';
 const sync=()=>window.RushPlaylist?.refresh();
 function mixMusic(){
  const level=mode==='run'?1:mode==='ready'?.7:mode==='audioSettings'?1:.62;
  player.volume=clamp(volume*level*duck,0,1);
 }
 function attemptPlay(){
  if(!enabled||document.hidden||mode==='pause')return;
  const n=++serial;requested=true;
  let p;
  try{p=player.play()}catch(e){p=Promise.reject(e)}
  Promise.resolve(p).then(()=>{if(n===serial){requested=false;error='';sync()}})
   .catch(e=>{if(n!==serial)return;requested=false;error=e.name==='NotAllowedError'?'轻触或按键开启音乐':'音乐暂时无法播放';sync()});
 }
 function reconcile(){
  if(!enabled||document.hidden||mode==='pause'){
   serial++;requested=false;player.pause();sync();return;
  }
  if(loaded!==song){
   loaded=song;error='';requested=false;
   player.pause();player.removeAttribute('src');player.load();
   player.src=$(tracks[song].id).textContent.trim();
   player.load();
  }
  mixMusic();
  if(!player.paused||requested)return;
   attemptPlay();
 }
 function unlock(){
  if(!enabled||document.hidden||mode==='pause')return;
  // Retry from the user gesture even if the initial autoplay attempt is
  // still pending in the browser. This is the reliable path for local data URLs.
  if(player.paused||requested){requested=false;serial++;attemptPlay()}
 }
 function select(i){
  song=(i+tracks.length)%tracks.length;putStore('radio.song',song);setEnabled(true);
 }
 function setEnabled(on){
  enabled=!!on;error='';putStore('radio.on',+enabled);reconcile();sync();
 }
 function setVolume(v){volume=clamp(v,0,1);putStore('radio.level',volume);mixMusic();sync()}
 function setState(next){if(mode!==next){mode=next;reconcile()}}
 function repeat(on){player.loop=on;putStore('radio.repeat',+on);sync()}
 function driveMix(value){const next=clamp(value,.62,1);if(Math.abs(next-duck)>.005){duck=next;mixMusic()}}
 player.addEventListener('ended',()=>{if(enabled&&!player.loop)select(song+1)});
 player.addEventListener('timeupdate',()=>{if(mode==='audioSettings')window.RushPlaylist?.progress()});
 for(const ev of ['playing','pause','error','canplay'])player.addEventListener(ev,sync);
 player.addEventListener('error',()=>{error='音乐文件加载失败';sync()});
 document.addEventListener('visibilitychange',reconcile);
 window.RushMusic={tracks,unlock,select,repeat,setState,setVolume,setEnabled,driveMix,
  get elapsed(){return player.currentTime},get selected(){return song},get volume(){return volume},get enabled(){return enabled},
  get playing(){return !player.paused},get looping(){return player.loop},get error(){return error}};
 reconcile();
})(window);
