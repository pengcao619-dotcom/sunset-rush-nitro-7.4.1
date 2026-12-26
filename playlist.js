/* GPL-3.0-or-later. Explain soundtrack omission without loading external media. */
;(function(window){
 'use strict';
 let installed=false;
 function refresh(){
  if(!installed)return;
  const $=id=>document.getElementById(id);
  const title=$('currentSong');if(title)title.textContent='未包含背景音乐';
  const songTitle=$('songTitle');if(songTitle)songTitle.textContent='音乐素材未打包';
  const artist=$('songArtist');if(artist)artist.textContent='赛车音效仍可使用';
  const caption=$('songCaption');if(caption)caption.textContent='开放发布版';
  const hint=$('musicHint');if(hint)hint.textContent='因未能确认第三方歌曲的公开再分发授权，本版本不含背景音乐。';
  const count=$('songCount');if(count)count.textContent='0 首内置';
  const paneHint=$('songPaneHint');if(paneHint)paneHint.textContent='项目未附带第三方音乐文件或在线音乐链接。';
  for(const id of ['songPlay','songPrev','songNext','localSongsTab','recommendSongsTab']){const el=$(id);if(el){el.disabled=true;el.hidden=true}}
  const list=$('songList');if(list)list.replaceChildren();
  const toggle=$('musicToggle');if(toggle){toggle.disabled=true;toggle.setAttribute('aria-pressed','false')}
  const status=$('musicStatus');if(status)status.textContent='未包含';
  const slider=$('musicVolume');if(slider){slider.disabled=true;slider.value='0'}
  const output=$('musicVolumeValue');if(output)output.textContent='—';
 }
 function install(){if(installed)return;installed=true;refresh()}
 window.RushPlaylist=Object.freeze({install,refresh,layout:refresh});
})(window);
