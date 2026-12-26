/* GPL-3.0-or-later. Public release intentionally contains no soundtrack. */
;(function(window){
 'use strict';
 if(window.RushMusic)return;
 let state='home',volume=0,enabled=false;
 const tracks=Object.freeze([]);
 function syncUI(){try{window.RushPlaylist?.refresh()}catch{}}
 function setState(next){state=String(next||'');syncUI();return state}
 function pause(){return true}
 function play(){return Promise.resolve(false)}
 function unlock(){return Promise.resolve(false)}
 function setEnabled(){enabled=false;syncUI();return false}
 function setVolume(){volume=0;syncUI();return volume}
 function driveMix(){return 0}
 function select(){return false}
 function openOnline(){return false}
 function onlineUrl(){return ''}
 window.RushMusic=Object.freeze({unlock,play,pause,setState,setEnabled,setVolume,driveMix,select,openOnline,onlineUrl,
  get tracks(){return tracks},get selected(){return -1},get enabled(){return enabled},get volume(){return volume},
  get playing(){return false},get state(){return state},get error(){return ''},get currentTitle(){return '未包含背景音乐'},sourceFor(){return ''}});
})(window);
