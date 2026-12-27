// Only home and a frozen race can open the settings tree. Nested screens
// never resume a race and inherit the same music policy as their caller.
let settingsOrigin='home',radioFromHome=false;
let settingsNoteTimer=0,resetArmTimer=0,resetArmedUntil=0;
// One source of truth for the hero lacquer (stage.js reads css) and the swatches.
const paintSwatches={
 red:{name:'烈焰红',css:'#c81b20'},
 amber:{name:'琥珀橙',css:'#de8a1c'},
 blue:{name:'电光蓝',css:'#2f63c2'},
 white:{name:'珍珠白',css:'#ebe6de'},
 teal:{name:'极光青',css:'#0fa598'},
 violet:{name:'星幕紫',css:'#7d3fc2'},
 slate:{name:'枪岩灰',css:'#69788d'}
};
const quickPresets={
 eco:{label:'省电',quality:'fast',fps:'saving',camera:'standard'},
 balanced:{label:'均衡',quality:'balanced',fps:'screen',camera:'standard'},
 race:{label:'竞速',quality:'ultra',fps:'screen',camera:'far'}
};
const defaultDrivePrefs={controls:'auto',opponents:'course',stick:'smooth',map:'ring',notes:'guide',quality:'balanced',camera:'standard',fps:'screen',fpsShow:'off',paint:'red',weather:'auto'};
const prefOptions={
 controls:{auto:'自动',desktop:'电脑',mobile:'手机'},
 opponents:{course:'标准',expert:'高手'},
 stick:{smooth:'细腻',classic:'经典'},
 map:{ring:'环形',follow:'跟随',whole:'全程',off:'关闭'},
 notes:{guide:'领航',basic:'基础'},
 quality:{fast:'流畅',balanced:'均衡',ultra:'超清',cinematic:'电影'},
 weather:{auto:'自动',clear:'晴天',cloudy:'多云',overcast:'阴天',rain:'雨天',storm:'暴雨',fog:'雾天',sunset:'日落',night:'夜晚'},
 camera:{close:'贴近',standard:'标准',far:'远景',chase:'低机位'},
 fps:{screen:'高帧',sixty:'60 帧',saving:'省电'},
 fpsShow:{on:'显示',off:'隐藏'},
 paint:Object.fromEntries(Object.entries(paintSwatches).map(([key,swatch])=>[key,swatch.name]))
};
const drivePrefs={...defaultDrivePrefs};
for(const key in drivePrefs){
 const saved=getStore('drive.'+key,'');
 if(Object.prototype.hasOwnProperty.call(prefOptions[key],saved))drivePrefs[key]=saved;
}
// Only the 3D framebuffer scales. Keep the HUD, route and hit tests at native CSS size.
// The target is deliberately explicit: a 1080p-class phone defaults to DPR 2 for
// the forward view, while the cinematic tier earns DPR 3 only on a large high-end
// panel. This prevents a high devicePixelRatio from silently making every post
// pass and shadow map pay for a 3x framebuffer.
function targetRenderDpr(quality,tier,panelShortPx){
 if(quality==='fast'||tier==='low'||tier==='software')return 1.5;
 if(quality==='cinematic'&&tier==='high'&&panelShortPx>=1440)return 3;
 return 2;
}
function renderScale(w,h,dpr,home,quality){
 const tier=(typeof playfield!=='undefined'&&playfield&&playfield.dataset.deviceTier)||'mid';
 const deviceDpr=Math.max(.5,Number(dpr)||1);
 const panelShortPx=(typeof screen!=='undefined'&&screen)
  ?Math.min(Number(screen.width)||w,Number(screen.height)||h)*deviceDpr
  :Math.min(w,h)*deviceDpr;
 const target=targetRenderDpr(quality,tier,panelShortPx);
 const maxPixels=quality==='fast'?1200000:quality==='balanced'?2000000:quality==='cinematic'?3600000:2800000;
 const homeBoost=home&&quality!=='fast'?1.04:1;
 const density=Math.min(deviceDpr,target)*homeBoost;
 return clamp(Math.min(density,Math.sqrt(maxPixels/(w*h))),.5,Math.min(3,target*homeBoost));
}
function syncDrivePrefs(){
 syncControlMode();
 const expert=drivePrefs.opponents==='expert';
 $('opponentsInfo').textContent=(expert?'对手更积极抢近道，晚刹压线，争夺并线位置。':'对手会走近道、借尾流、抢补给和飞越断桥。')+'下一场 8 车竞速生效。';
 $('versusLabel').textContent=expert?'高手竞速':'8 车竞速';
 for(const b of $('driveSettings').querySelectorAll('[data-pref]')){
  b.setAttribute('aria-pressed',String(drivePrefs[b.dataset.pref]===b.dataset.value));
 }
 $('qName').textContent=prefOptions.quality[drivePrefs.quality];
 $('qName').parentElement.setAttribute('aria-label',$('qName').textContent+'三维画质');
 $('stickInfo').textContent=drivePrefs.stick==='smooth'?'小幅拖动更柔和，适合手机转向。':'保留线性转向，适合快速修正路线。';
 $('mapInfo').textContent=drivePrefs.map==='ring'?'绿线标近道，橙三角标断桥。金色为最快对手或计时目标。':drivePrefs.map==='follow'?'车头朝前。金色标出急弯，菱形代表对手。':drivePrefs.map==='whole'?'查看整条路线、终点和对手的位置。':'隐藏小地图，保留顶部进度条。';
 $('notesInfo').textContent=drivePrefs.notes==='guide'?'急弯前显示建议时速，湿地提前提醒刹车。提示近道入口、断桥最低时速和落点。':'显示弯向和距离，隐藏建议时速、跃车时机和断桥近道指引。';
 const tier=typeof playfield!=='undefined'&&playfield?playfield.dataset.deviceTier:'';
 const tierHint=tier==='high'?' 已识别高性能 GPU，建议超清 60 帧。':tier==='mid'?' 已识别中端 GPU，建议均衡 60 帧。':tier==='low'?' 已识别轻量 GPU，建议流畅 30 帧。':'';
  $('qualityInfo').textContent=(drivePrefs.quality==='cinematic'?'电影画质：胶片色调、逆光散射、车漆反光和雨天路面实时倒影；按设备自动控制渲染分辨率，推荐搭配低机位与日落。':drivePrefs.quality==='ultra'?'高画质：开启 HDR 泛光、动态阴影、环境反射、SSAO、体积光与电影调色；渲染分辨率按设备自动控制。':drivePrefs.quality==='balanced'?'中画质：开启 HDR 泛光、动态阴影、环境反射与电影调色；1080p 设备目标渲染 DPR 2。':'低画质：关闭后期、阴影与反射，目标渲染 DPR 1.5，优先保持流畅。')+tierHint;
 $('weatherInfo').textContent=drivePrefs.weather==='auto'?'天气跟随赛道变化。下雨后抓地力逐渐下降，雨停后逐渐恢复。':drivePrefs.weather==='clear'?'锁定晴天：高日照、低云量，适合观察车漆与环境反射。':drivePrefs.weather==='cloudy'?'锁定多云：云层增厚，直射光柔和，阴影边缘更软。':drivePrefs.weather==='overcast'?'锁定阴天：天空被云层覆盖，太阳光减弱，画面偏冷。':drivePrefs.weather==='rain'?'雨天路面湿滑，制动距离变长，入弯前请提早减速。':drivePrefs.weather==='storm'?'暴雨中视野受限，轮胎抓地力更低，请给刹车和换向留足距离。':drivePrefs.weather==='fog'?'锁定雾天：浓雾压低远景对比，车灯自动增强。':drivePrefs.weather==='sunset'?'锁定日落：低角度暖光与更长阴影，适合摄影画面。':'锁定夜晚：启用星空、车灯照明与夜景反射。';
 $('cameraInfo').textContent=drivePrefs.camera==='chase'?'低机位跟拍：压低视点、收窄视角，弯道和坡道自动抬高，保留前方视野。':drivePrefs.camera==='close'?'镜头贴近车尾，车身更大，方便观察漂移姿态。':drivePrefs.camera==='far'?'镜头拉远，能提前看到更多前方路况。':'标准追尾镜头，兼顾车身与路况。';
 $('fpsInfo').textContent=drivePrefs.fps==='saving'?'三维画面最多 30 帧，省电降温，物理仍按 90 Hz 计算；搭配超清画质即 30 帧高画质模式。':drivePrefs.fps==='sixty'?'三维画面最多 60 帧，减少发热与耗电。':'跟随屏幕刷新率，画面尽量流畅。';
 $('fpsShowInfo').textContent=drivePrefs.fpsShow==='on'?'比赛中在屏幕右上角显示实时帧率。':'隐藏实时帧率。';
 $('paintInfo').textContent='展示车和比赛中的爱车同步换色，选中立即生效。';
 if($('sumQuality')){
  $('sumQuality').textContent=prefOptions.quality[drivePrefs.quality];
  $('sumQualityHint').textContent=drivePrefs.quality==='fast'?'轻量渲染':drivePrefs.quality==='balanced'?'柔光均衡':drivePrefs.quality==='cinematic'?'旗舰电影':'电影光影';
  $('sumCamera').textContent=prefOptions.camera[drivePrefs.camera];
  $('sumCameraHint').textContent=drivePrefs.camera==='close'?'近看车身':drivePrefs.camera==='far'?'视野更宽':'标准追尾';
  $('sumFps').textContent=prefOptions.fps[drivePrefs.fps];
  $('sumFpsHint').textContent=drivePrefs.fps==='saving'?'最多 30 帧':drivePrefs.fps==='sixty'?'锁定 60':'跟随屏幕';
  $('sumFpsShow').textContent=prefOptions.fpsShow[drivePrefs.fpsShow];
  $('sumFpsShowHint').textContent=drivePrefs.fpsShow==='on'?'实时帧率':'不显示';
  $('driveSummary').textContent=(expert?'高手 · ':'')+prefOptions.notes[drivePrefs.notes]+' · '+prefOptions.map[drivePrefs.map];
 }
 let matched=null;
 for(const b of document.querySelectorAll('#settings [data-preset]')){
  const preset=quickPresets[b.dataset.preset];
  const on=!!preset&&preset.quality===drivePrefs.quality&&preset.fps===drivePrefs.fps&&preset.camera===drivePrefs.camera;
  if(preset)b.setAttribute('aria-pressed',String(on));
  if(on)matched=preset;
 }
 if($('tuneMatch')){
  $('tuneMatch').textContent=matched?matched.label:'自定义';
  $('tuneMatch').classList.toggle('custom',!matched);
  $('tuneMatch').setAttribute('aria-label',matched?'当前匹配'+matched.label+'方案':'当前为自定义组合');
 }
 playfield.dataset.navigation=drivePrefs.map;
}
function installDrivePrefs(){
 for(const [key,options] of Object.entries(prefOptions)){
  const root=$('pref-'+key);
  for(const [value,label] of Object.entries(options)){
   const b=document.createElement('button');b.dataset.pref=key;b.dataset.value=value;b.textContent=label;
   if(key==='paint'&&paintSwatches[value])b.style.setProperty('--swatch',paintSwatches[value].css);
   b.addEventListener('click',()=>{
    if(state!=='driveSettings'||drivePrefs[key]===value)return;
    drivePrefs[key]=value;putStore('drive.'+key,value);syncDrivePrefs();sfx('tap');
    if(key==='quality')resetAdaptiveRenderScale();
    if(key==='quality'||key==='paint'||key==='camera'||key==='weather')render();
   });root.appendChild(b);
  }
 }
 syncDrivePrefs();
}
function audioMusicState(next=state){
 switch(next){
  case 'settings':case 'driveSettings':case 'help':case 'layout':return settingsOrigin;
  default:return next;
 }
}
function syncDriveSettings(){
 playfield.classList.toggle('protected',protectedTouch);
 $('guardToggle').setAttribute('aria-pressed',String(protectedTouch));
 $('guardStatus').textContent=protectedTouch?'已开启':'已关闭';
 $('guardHint').textContent=protectedTouch?'滑出按键时不触发相邻按键':'允许滑动切换相邻按键';
}
function settingsNote(text){
 const el=$('settingsToast');if(!el)return;
 el.textContent=text;el.hidden=false;
 clearTimeout(settingsNoteTimer);
 settingsNoteTimer=setTimeout(()=>{el.hidden=true},1900);
}
function disarmReset(){
 clearTimeout(resetArmTimer);resetArmTimer=0;resetArmedUntil=0;
 const row=$('resetSettings');
 if(row)row.classList.remove('armed');
 if($('resetSettingsAction'))$('resetSettingsAction').textContent='重置';
 if($('resetSettingsHint'))$('resetSettingsHint').textContent='恢复画质、操控与音频默认值，纪录与档案保留';
}
function resetAllSettings(){
 disarmReset();
 for(const key in defaultDrivePrefs){drivePrefs[key]=defaultDrivePrefs[key];putStore('drive.'+key,defaultDrivePrefs[key])}
 protectedTouch=true;putStore('guard',1);
 if(muted)toggleSound();
 setSfxVolume(.88);
 const music=window.RushMusic;
 if(music){music.setEnabled(true);music.setVolume(.48)}
 syncDrivePrefs();syncDriveSettings();syncSettings();engineUpdate();resetAdaptiveRenderScale();render();
 settingsNote('已恢复默认设置，赛道纪录与车手档案保留');
}
function toggleResetSettings(){
 if(state!=='settings')return;
 if(resetArmedUntil&&performance.now()<=resetArmedUntil){resetAllSettings();return}
 resetArmedUntil=performance.now()+3200;
 clearTimeout(resetArmTimer);resetArmTimer=setTimeout(disarmReset,3200);
 $('resetSettings').classList.add('armed');
 $('resetSettingsAction').textContent='再点确认';
 $('resetSettingsHint').textContent='再点一次确认重置，纪录与车手档案保留';
 sfx('tap');
}
function applyPreset(name){
 const preset=quickPresets[name];if(!preset)return;
 for(const key of ['quality','fps','camera']){
  if(drivePrefs[key]!==preset[key]){drivePrefs[key]=preset[key];putStore('drive.'+key,preset[key])}
 }
 syncDrivePrefs();resetAdaptiveRenderScale();render();sfx('tap');settingsNote(preset.label+'方案已启用');
}
function setActiveNav(id){
 for(const b of document.querySelectorAll('#settingsNav [data-jump]')){
  const on=b.dataset.jump===id;
  b.classList.toggle('active',on);
  if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
 }
}
let navLock='',navLockTimer=0;
function syncSettingNav(){
 const sc=$('settingsScroll');if(!sc||state!=='settings')return;
 if(navLock){setActiveNav(navLock);return}
 const top=sc.getBoundingClientRect().top;let active='set-tune';
 for(const id of ['set-drive','set-visual','set-sound','set-more']){
  const el=$(id);if(el&&el.getBoundingClientRect().top-top<=34)active=id;
 }
 if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-2)active='set-more';
 setActiveNav(active);
}
function syncSettingsFade(){
 const sc=$('settingsScroll');if(!sc)return;
 const can=sc.scrollHeight>sc.clientHeight+2;
 sc.classList.toggle('scrollable',can);
 sc.classList.toggle('atEnd',!can||sc.scrollTop+sc.clientHeight>=sc.scrollHeight-2);
}
function jumpToSetting(id){
 const sc=$('settingsScroll'),target=$(id);if(!sc||!target)return;
 sc.scrollTop=Math.max(0,target.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop-3);
 setActiveNav(id);sfx('tap');
 navLock=id;clearTimeout(navLockTimer);navLockTimer=setTimeout(()=>{navLock=''},450);
}
function syncSettings(){
 syncDriveSettings();soundUI();
 const percent=Math.round(window.RushMusic.volume*100);
 $('musicVolume').value=String(percent);$('musicVolumeValue').textContent=percent+'%';
 window.RushPlaylist.refresh();
}
function showSettings(){
 setState('settings');panel('settings');syncSettings();syncSettingsFade();
 $('settingsTitle').focus({preventScroll:true});
}
function openSettings(){
 if((state!=='home'&&state!=='pause')||pendingAction||gpuFailed||playfield.hidden)return;
 settingsOrigin=state;clearKeys();audioStart();showSettings();
 const sc=$('settingsScroll');if(sc)sc.scrollTop=0;
 navLock='';clearTimeout(navLockTimer);setActiveNav('set-tune');disarmReset();syncSettingsFade();
}
function closeSettings(){
 if(state!=='settings')return;
 const paused=settingsOrigin==='pause';
 $('layoutToast').hidden=true;$('settingsToast').hidden=true;disarmReset();
 clearKeys();setState(settingsOrigin);panel(paused?'paused':null);
 $(paused?'settingsOpenPause':'settingsOpen').focus({preventScroll:true});
}
function settingsBack(){
 switch(state){
  case 'practice':closePractice();break;
  case 'layout':closeLayoutEditor(false);break;
  case 'help':showSettings('help');break;
  case 'driveSettings':showSettings();break;
  case 'audioSettings':
   if(radioFromHome){
    radioFromHome=false;setState('home');panel(null);$('radioOpen').focus({preventScroll:true});
   }else showSettings();
   break;
  case 'settings':closeSettings();break;
  default:return false;
 }
 return true;
}
let prefFocusTimer=0;
function openDriveSettings(focus){
 if(state!=='settings')return;
 disarmReset();$('layoutToast').hidden=true;
 setState('driveSettings');panel('driveSettings');
 const box=$('driveSettings');box.scrollTop=0;
 for(const s of box.querySelectorAll('.focusPulse'))s.classList.remove('focusPulse');
 const section=focus&&$('pref-'+focus)?$('pref-'+focus).closest('section'):null;
 if(section){
  box.scrollTop=Math.max(0,section.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-8);
  void section.offsetWidth;section.classList.add('focusPulse');
  clearTimeout(prefFocusTimer);prefFocusTimer=setTimeout(()=>section.classList.remove('focusPulse'),1800);
 }
 $('driveSettingsTitle').focus({preventScroll:true});
}
// Keep the WebView fallback for taps without a compatibility click. A swipe
// in a scrollable list must never play a song or change a preference.
function enableSettingTaps(surface){
 let down=null;
 surface.addEventListener('touchstart',e=>{
  const t=e.touches[0],button=e.target.closest('button');
  down=button&&e.touches.length===1?{button,id:t.identifier,x:t.clientX,y:t.clientY}:null;
 },{passive:true});
 const moved=t=>!t||t.identifier!==down.id||Math.hypot(t.clientX-down.x,t.clientY-down.y)>8;
 surface.addEventListener('touchmove',e=>{if(down&&(e.touches.length!==1||moved(e.touches[0])))down=null},{passive:true});
 surface.addEventListener('touchcancel',()=>{down=null},{passive:true});
 surface.addEventListener('touchend',e=>{
  const t=e.changedTouches[0],button=down?.button;
  const tap=button&&!e.touches.length&&!moved(t)&&button.contains(document.elementFromPoint(t.clientX,t.clientY));
  down=null;
  if(!e.cancelable||!e.target.closest('button'))return;
  e.preventDefault();if(tap)button.click();
 },{passive:false});
}
function installSettings(){
 const music=window.RushMusic;
 const unlock=()=>{if(!document.hidden)void music.unlock()};
 for(const event of ['pointerdown','pointerup','keydown','click'])document.addEventListener(event,unlock,{passive:true,capture:true});
 for(const id of ['settingsOpen','settingsOpenPause'])$(id).addEventListener('click',openSettings);
 installDrivePrefs();
 for(const id of ['settingsOpen','settingsOpenPause','settings','audioSettings','driveSettings','guide'])enableSettingTaps($(id));
 for(const b of document.querySelectorAll('#settings [data-preset]'))b.addEventListener('click',()=>{if(state==='settings')applyPreset(b.dataset.preset)});
 for(const b of document.querySelectorAll('#settings .summaryTile'))b.addEventListener('click',()=>openDriveSettings(b.dataset.focus));
 for(const b of document.querySelectorAll('#settingsNav [data-jump]'))b.addEventListener('click',()=>{if(state==='settings')jumpToSetting(b.dataset.jump)});
 $('resetSettings').addEventListener('click',toggleResetSettings);
 const settingsScroll=$('settingsScroll');
 if(settingsScroll)settingsScroll.addEventListener('scroll',()=>{if(state==='settings'){syncSettingNav();syncSettingsFade()}},{passive:true});
 addEventListener('resize',syncSettingsFade);
 $('settingsDone').addEventListener('click',closeSettings);
 $('guardToggle').addEventListener('click',()=>{
  if(state!=='settings')return;
  clearKeys();protectedTouch=!protectedTouch;putStore('guard',protectedTouch?1:0);syncDriveSettings();sfx('tap');
 });
 $('effectsToggle').addEventListener('click',toggleSound);
 $('sfxVolume').addEventListener('input',e=>setSfxVolume(Number(e.target.value)/100));
 $('musicToggle').addEventListener('click',()=>music.setEnabled(!music.enabled));
 $('musicVolume').addEventListener('input',e=>{
  music.setVolume(Number(e.target.value)/100);$('musicVolumeValue').textContent=e.target.value+'%';unlock();
 });
 $('layoutOpen').addEventListener('click',openLayoutEditor);
 $('driveSettingsOpen').addEventListener('click',()=>openDriveSettings(''));
 $('driveSettingsDone').addEventListener('click',()=>{if(state==='driveSettings')settingsBack()});
 $('radioOpen').addEventListener('click',()=>{
  if(state!=='home'||gpuFailed||playfield.hidden)return;
  audioStart();settingsOrigin='home';radioFromHome=true;
  $('songBack').textContent='返回主页';
  setState('audioSettings');panel('audioSettings');
  window.RushPlaylist.layout();$('audioSettingsTitle').focus({preventScroll:true});
 });
 for(const [button,next,sheet,back] of [['audioSettingsOpen','audioSettings','audioSettings','audioSettingsDone'],['help','help','guide','ok']]){
  $(button).addEventListener('click',()=>{
   if(state!=='settings')return;
   disarmReset();
   $('layoutToast').hidden=true;setState(next);panel(sheet);$(sheet).scrollTop=0;
   if(sheet==='audioSettings'){
    radioFromHome=false;$('songBack').textContent='返回设置';window.RushPlaylist.layout();
   }
   $(sheet+'Title').focus({preventScroll:true});
  });
  $(back).addEventListener('click',()=>{if(state===next)settingsBack()});
 }
 $('layoutOpen').addEventListener('click',disarmReset);
 window.RushPlaylist.install();syncSettings();music.setState(audioMusicState());
}
