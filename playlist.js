// The playlist and sound preferences share the same player.
;(function(window){
 const m=window.RushMusic,rows=[];
 function progress(){
  const t=Math.floor(m.elapsed);
  $('songAt').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  $('songProgress').value=m.elapsed;
 }
 function refresh(){
  progress();
  const current=m.tracks[m.selected];
  $('currentSong').textContent=current.title;
  $('radioName').textContent=!m.enabled?'已关闭':m.error&&!m.playing?'点按播放':current.title;
  $('radioOpen').dataset.playing=m.playing?'yes':'no';
  $('songTitle').textContent=current.title;
  $('songArtist').textContent=current.genre;
  $('songCaption').textContent=m.playing?'正在播放':'已暂停';
  $('songCount').textContent=m.tracks.length+' 首原创';
  $('songPlay').textContent=m.playing?'暂停':'播放';
  $('musicHint').textContent=m.error||(isPhoneMode()?'暂停比赛时音乐同步暂停，可在这里试听。':'比赛中按 N 切歌。暂停比赛时音乐同步暂停。');
  $('musicToggle').setAttribute('aria-pressed',String(m.enabled));
  $('musicStatus').textContent=m.enabled?'已开启':'已关闭';
  $('musicVolume').value=Math.round(m.volume*100);
  $('musicVolumeValue').textContent=$('musicVolume').value+'%';
  $('localSongsTab').setAttribute('aria-pressed',String(!m.looping));
  $('recommendSongsTab').setAttribute('aria-pressed',String(m.looping));
  rows.forEach((row,i)=>{
   row.setAttribute('aria-pressed',String(i===m.selected));
   row.lastElementChild.textContent=i===m.selected&&m.playing?'播放中':'01:20';
  });
 }
 function install(){
  for(const [i,s] of m.tracks.entries()){
   const row=document.createElement('button');row.className='songRow';
   row.innerHTML='<span class="songNumber">0'+(i+1)+'</span><span class="songLabels"><strong></strong><small></small></span><span class="songBadge"></span>';
   row.querySelector('strong').textContent=s.title;row.querySelector('small').textContent=s.genre;
   row.addEventListener('click',()=>m.select(i));$('songList').appendChild(row);rows.push(row);
  }
  $('songPrev').onclick=()=>m.select(m.selected-1);$('songNext').onclick=()=>m.select(m.selected+1);
  $('songPlay').onclick=()=>m.setEnabled(!m.playing);
  $('localSongsTab').onclick=()=>m.repeat(false);$('recommendSongsTab').onclick=()=>m.repeat(true);
  refresh();
 }
 window.RushPlaylist={install,refresh,progress,layout:refresh};
})(window);
