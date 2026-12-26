// WebGL renderer. All assets come from the embedded archive and never use a network connection.
let stage=null,gpuFailed=false,showroomAngle=-.55;
const unif=value=>({value}),shade=(vertexShader,fragmentShader,uniforms,opts={})=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide,...opts});
// Pick a conservative default tier from the real GPU string. Software GL in
// desktop QA is left on the normal default so captures stay reproducible.
function detectGpu(gl){
 let name='';
 try{const e=gl.getExtension('WEBGL_debug_renderer_info');if(e)name=String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)||'')}catch{}
 if(!name){try{name=String(gl.getParameter(gl.RENDERER)||'')}catch{}}
 let tier='mid';
 if(/SwiftShader|llvmpipe|SoftPipe|Software|Basic Render/i.test(name))tier='software';
 else if(/Adreno[^0-9]*(6[5-9]\d|7\d\d|8\d\d|9\d\d)|Apple|Mali-G(7|8)\d\d|Immortalis|Xclipse/i.test(name))tier='high';
 else if(/Mali-(4|T)|Adreno[^0-9]*(6[0-4]\d|[2-5]\d\d)|PowerVR|Tegra/i.test(name))tier='low';
 else if(typeof navigator!=='undefined'&&(navigator.hardwareConcurrency||8)<=4)tier='low';
 return {tier,name};
}
function labelCanvas(w,h,draw){const img=offscreen(w,h);draw(img.getContext('2d'),w,h);return new T.CanvasTexture(img)}
// Runtime-generated tiling detail maps. They are deliberately procedural: no
// extra download, no huge base64 payload, and every phone gets the same PBR
// micro-structure at a resolution matched to its quality tier.
function periodicNoise(x,y,period,seed){
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const h=(a,b)=>{let n=(Math.imul(a+seed*101,374761393)+Math.imul(b+seed*197,668265263))>>>0;n=Math.imul(n^(n>>>13),1274126177)>>>0;return ((n^(n>>>16))>>>0)/4294967296};
 const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
 const wrap=v=>((v%period)+period)%period;
 const a=h(wrap(ix),wrap(iy)),b=h(wrap(ix+1),wrap(iy)),c=h(wrap(ix),wrap(iy+1)),d=h(wrap(ix+1),wrap(iy+1));
 return mix(mix(a,b,sx),mix(c,d,sx),sy);
}
function pbrTexture(img,aniso=4){
 const t=new T.CanvasTexture(img);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.NoColorSpace;
 t.anisotropy=Math.min(aniso,16);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
function makeRoadMaps(size,aniso){
 const H=new Float32Array((size+1)*(size+1));
 for(let y=0;y<=size;y++)for(let x=0;x<=size;x++){
  const u=x/size,v=y/size;
  H[y*(size+1)+x]=.48*periodicNoise(u*4,v*4,4,1)+.27*periodicNoise(u*9,v*9,9,2)+.15*periodicNoise(u*23,v*23,23,3)+.07*periodicNoise(u*53,v*53,53,4)+.03*periodicNoise(u*127,v*127,127,5);
 }
 const nrm=offscreen(size,size),nctx=nrm.getContext('2d'),nimg=nctx.createImageData(size,size);
 const rgh=offscreen(size,size),rctx=rgh.getContext('2d'),rimg=rctx.createImageData(size,size);
 const msk=offscreen(size,size),mctx=msk.getContext('2d'),mimg=mctx.createImageData(size,size);
 const at=(x,y)=>H[((y+size)%size)*(size+1)+((x+size)%size)];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,h=at(x,y),dx=(at(x+1,y)-at(x-1,y))*5.2,dy=(at(x,y+1)-at(x,y-1))*5.2;
  const inv=1/Math.sqrt(dx*dx+dy*dy+1),nx=-dx*inv*.5+.5,ny=-dy*inv*.5+.5;
  nimg.data[i]=nx*255;nimg.data[i+1]=ny*255;nimg.data[i+2]=(h*255);nimg.data[i+3]=255;
  const rough=clamp(.28+.46*periodicNoise(x/size*11,y/size*11,11,7)+.20*periodicNoise(x/size*31,y/size*31,31,8)+.10*h,.12,.94);
  rimg.data[i]=rimg.data[i+1]=rimg.data[i+2]=rough*255;rimg.data[i+3]=255;
  const puddle=clamp(periodicNoise(x/size*5,y/size*5,5,13)*.7+periodicNoise(x/size*13,y/size*13,13,14)*.3,0,1);
  const cq=clamp((Math.abs(periodicNoise(x/size*17,y/size*17,17,21)-.5)-.43)/.04,0,1);const crack=1.-cq*cq*(3-2*cq);
  const wear=clamp(periodicNoise(x/size*7,y/size*7,7,23)*.75+.25*periodicNoise(x/size*19,y/size*19,19,24),0,1);
  mimg.data[i]=puddle*255;mimg.data[i+1]=wear*255;mimg.data[i+2]=crack*255;mimg.data[i+3]=255;
 }
 nctx.putImageData(nimg,0,0);rctx.putImageData(rimg,0,0);mctx.putImageData(mimg,0,0);
 return {normal:pbrTexture(nrm,aniso),rough:pbrTexture(rgh,aniso),mask:pbrTexture(msk,aniso)};
}
function makeCarMaps(aniso){
 const size=256,flake=offscreen(size,size),fc=flake.getContext('2d'),fimg=fc.createImageData(size,size);
 const tire=offscreen(size,size),tc=tire.getContext('2d'),timg=tc.createImageData(size,size);
 const R=rand(9187);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;
  const a=R(),b=R(),c=R();
  fimg.data[i]=a*255;fimg.data[i+1]=b*255;fimg.data[i+2]=c*255;fimg.data[i+3]=255;
  const ang=y/size*TAU,rad=x/size;
  const groove=.5+.5*Math.cos(rad*58.+ang*3.2),grain=R();
  timg.data[i]=clamp(.30+.46*grain+.24*groove,0,1)*255;
  timg.data[i+1]=clamp(.28+.50*grain+.22*Math.cos(rad*26.+ang*2.),0,1)*255;
  timg.data[i+2]=clamp(.25+.55*grain,0,1)*255;timg.data[i+3]=255;
 }
 fc.putImageData(fimg,0,0);tc.putImageData(timg,0,0);
 return {paint:pbrTexture(flake,aniso),tire:pbrTexture(tire,aniso)};
}
// Thresholds use projected vehicle width (CSS pixels). Retain the previous
// level within a small band so close drafting never flickers between meshes.
function nearTraffic(previous,px){
  // Projected vehicle width shrinks with distance, so a LOWER threshold keeps
  // the detailed coupe visible farther down the road. 32 px only covered ~30 m;
  // 20 px extends full detail to roughly 55 m for clearer mid-distance traffic.
  const threshold=20;
  return px>=threshold+(previous===undefined?0:previous?-3:3)
}
function createStage(){
 const screen=$('world'),gl=screen.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 if(!gl)throw Error('WebGL 2 unavailable');
 const renderer=new T.WebGLRenderer({canvas:screen,context:gl,antialias:true,alpha:false});
 const post=createPost(renderer);
 const gpu=detectGpu(gl);
 if(typeof playfield!=='undefined'&&playfield){
  playfield.dataset.deviceTier=gpu.tier;
  if(gpu.name)playfield.dataset.gpu=gpu.name.slice(0,72);
 }
 if(typeof drivePrefs!=='undefined'&&gpu.tier!=='software'){
  if(typeof getStore==='function'&&!getStore('drive.quality',''))drivePrefs.quality=gpu.tier==='high'?'ultra':gpu.tier==='mid'?'balanced':'fast';
  if(typeof getStore==='function'&&!getStore('drive.fps',''))drivePrefs.fps=gpu.tier==='low'?'saving':'sixty';
 }
 renderer.debug.onShaderError=(gl,p,v,f)=>{throw Error(gl.getProgramInfoLog(p)+' '+gl.getShaderInfoLog(v)+' '+gl.getShaderInfoLog(f))};
 // The 3D desert and pyramids stay visible out to the far ridge, so the camera
 // needs room for the approach and the glide. The road strip below is extended
 // to match; nothing pyramid-shaped is painted into the sky.
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.12,1600),tm=new T.TextureLoader(),loads=[];
 // City maps are always needed. Each panoramic sky is decoded only when its
 // own coast/bay/desert track is shown, avoiding 5632px uploads on city tracks.
 const still=()=>{if(stage&&!gpuFailed&&complete())render()};
 function asset(id,wrap=false){
  const tex=tm.load(atlas[id],()=>still(),undefined,()=>graphicsIssue('场景素材未能解码，请重新打开游戏。'));
  if(wrap){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());wrapped.push(tex)}
  loads.push(tex);return tex
 }
 const wrapped=[];
 const skies=[null,null,null],palms=[asset('palm0'),asset('palm1')];
 function ensureSky(i){
  if(i<0||i>2)return null;
  if(!skies[i]){
   const tex=tm.load(atlas['sky'+i],()=>still(),undefined,()=>graphicsIssue('场景素材未能解码，请重新打开游戏。'));
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
   wrapped.push(tex);skies[i]=tex;
  }
  return skies[i];
 }
 function complete(){
  if(!loads.every(x=>x.image&&x.image.width))return false;
  if(track>2)return true;
  const sky=ensureSky(track);return !!(sky&&sky.image&&sky.image.width);
 }
 const plate=labelCanvas(256,72,(c,w,h)=>{rect(c,0,0,w,h,'#eadbb2');rect(c,2,2,w-4,10,'#c0893b');c.fillStyle='#15191f';c.font='italic 900 56px Arial, sans-serif';c.textAlign='center';c.fillText('RUSH',128,60);for(let x of [11,245])ellipse(c,x,37,3,3,'#333')});
  const mapRes=drivePrefs.quality==='fast'?256:drivePrefs.quality==='balanced'?512:1024;
 const roadMaps=makeRoadMaps(mapRes,renderer.capabilities.getMaxAnisotropy());
 const carMaps=makeCarMaps(renderer.capabilities.getMaxAnisotropy());
 const clouds=asset('clouds',true);clouds.wrapT=T.ClampToEdgeWrapping;
 const U={cloudMap:unif(clouds),mirrorMap:unif(null),mirrorWeight:unif(0),mirrorMatrix:unif(new T.Matrix4()),biome:unif(0),worldTime:unif(0),fronts:unif(null),extent:unif(1),sunset:unif(null),night:unif(0),sand:unif(0),scroll:unif(0),heading:unif(0),fine:unif(1),fast:unif(0),sunbeam:unif(V(0,.11,-1)),mist:unif(V()),amber:unif(V()),plate:unif(plate),braking:unif(0),booster:unif(0),pivot:unif(new T.Vector2()),lens:unif(new T.Vector2()),seat:unif(new T.Vector2()),homeView:unif(1),rear:unif(V()),aggregate:unif(asset('asphalt',true)),detail:unif(asset('detail',true)),shadowMap:unif(null),shadowMatrix:unif(new T.Matrix4()),shadowTexel:unif(new T.Vector2(1/1024,1/1024)),shadowStrength:unif(0),shadowQuality:unif(1),envCube:unif(null),envMix:unif(0),glassPass:unif(0),headlights:unif(0),cloudCover:unif(.1),rain:unif(0),storm:unif(0),fog:unif(0),wetness:unif(0),sunPower:unif(1),lightning:unif(0),skyNight:unif(0),fogDensity:unif(.0045),carPaint:unif(carMaps.paint),tireTex:unif(carMaps.tire),roadNormal:unif(roadMaps.normal),roadRough:unif(roadMaps.rough),roadMask:unif(roadMaps.mask)};
 // Dynamic environment cube (car paint, glass and near wet asphalt). It is
 // refreshed from the car's eye point every few frames, never every frame.
 const cubeHdr=!!(renderer.extensions?.has&&(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')));
 const cubeRT=new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,type:cubeHdr?T.HalfFloatType:T.UnsignedByteType});
 const cubeCam=new T.CubeCamera(.12,520,cubeRT);
 // One low-resolution planar capture only in wet cinematic driving. Mirroring
 // the scene root reflects cars and buildings across the flat road; projecting
 // the mirrored position into the exact chase-camera matrix gives true moving
 // puddle reflections instead of a static painted streak. Capture every other
 // rendered frame (30 captures/s at 60 fps), not a fixed-time 30 Hz clock.
 const mirrorY=new T.Matrix4().makeScale(1,-1,1),mirrorVP=new T.Matrix4();
 const mirrorHidden=[],mirrorClear=new T.Color();let mirrorRT=null,mirrorTick=0,mirrorOn=false;
 function hideForMirror(o){
  if(!o.visible)return;
  const m=o.material;
  if(o===sky||o===asphalt||o.isPoints||o.isLine||o.isSprite||
      (m&&(m.transparent||m.depthWrite===false||m.isMeshBasicMaterial))){
   mirrorHidden.push(o);o.visible=false;return;
  }
  for(let i=0;i<o.children.length;i++)hideForMirror(o.children[i]);
 }
 function reflectWet(weight){
  if(!mirrorRT){U.mirrorWeight.value=0;U.mirrorMap.value=null;}
  if(weight<.002){
   if(mirrorRT){mirrorRT.dispose();mirrorRT=null}
   U.mirrorWeight.value=0;U.mirrorMap.value=null;
   mirrorOn=false;mirrorTick=0;
   if(playfield.dataset.wetMirror!=='off')playfield.dataset.wetMirror='off';
   return;
  }
  mirrorOn=true;
  const mw=Math.min(480,Math.max(240,Math.ceil(screen.width*.30)));
  const mh=Math.max(96,Math.round(mw*screen.height/screen.width));
  const mirrorResized=!!mirrorRT&&(mirrorRT.width!==mw||mirrorRT.height!==mh);
  // Advance continuously: resetting after a capture kept this counter at 1
  // forever and accidentally rendered a second full scene on EVERY wet frame.
  if(++mirrorTick%2===0&&mirrorRT&&!mirrorResized){U.mirrorMap.value=mirrorRT.texture;U.mirrorWeight.value=weight;return}
  if(!mirrorRT){
   mirrorRT=new T.WebGLRenderTarget(mw,mh,{depthBuffer:true,stencilBuffer:false,type:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   mirrorRT.texture.generateMipmaps=false;
  }else if(mirrorRT.width!==mw||mirrorRT.height!==mh)mirrorRT.setSize(mw,mh);
  camera.updateMatrixWorld(true);
  mirrorVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  U.mirrorMatrix.value.copy(mirrorVP);
  const oldScaleY=scene.scale.y;
  const oldTarget=renderer.getRenderTarget(),oldAlpha=renderer.getClearAlpha();
  const oldColor=renderer.getClearColor(mirrorClear);
  const oldShadow=U.shadowStrength.value,oldEnv=U.envMix.value,oldMirror=U.mirrorWeight.value,oldMap=U.mirrorMap.value;
  try{
   U.shadowStrength.value=0;U.envMix.value=0;U.mirrorWeight.value=0;U.mirrorMap.value=null;
   hideForMirror(scene);
   scene.scale.y=-1;scene.updateMatrixWorld(true);
   renderer.setClearColor(0x000000,0);renderer.setRenderTarget(mirrorRT);renderer.clear(true,true,true);
   renderer.render(scene,camera);
  }finally{
   scene.scale.y=oldScaleY;scene.updateMatrixWorld(true);
   renderer.setRenderTarget(oldTarget);renderer.setClearColor(oldColor,oldAlpha);
   for(const o of mirrorHidden)o.visible=true;mirrorHidden.length=0;
   U.shadowStrength.value=oldShadow;U.envMix.value=oldEnv;U.mirrorWeight.value=oldMirror;U.mirrorMap.value=oldMap;
  }
  U.mirrorMap.value=mirrorRT.texture;U.mirrorWeight.value=weight;
  if(playfield.dataset.wetMirror!=='on')playfield.dataset.wetMirror='on';
 }
 U.envCube.value=cubeRT.texture;
 const envBg=new T.Color();
 const depthMat=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 let shadowRT=null,shadowW=0,shadowLastStamp=-Infinity,shadowLastTrack=-1,shadowLastQuality='',shadowLastSize=0,shadowLastSunPower=-1,shadowDirty=true;
 const shadowLastSun=new T.Vector3();
 const shadowCam=new T.OrthographicCamera(-88,88,128,-44,1,430);
 const shadowBias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 const shadowMatrix=new T.Matrix4();
 const sunWorld=new T.Vector3(),sunNDC=new T.Vector3();
 // Reused scratch lists for the per-frame shadow-caster and cube-reflection
 // passes. Both walks touch the whole scene graph, so fresh arrays and
 // [object, material] tuples every frame only added GC pauses on phones.
 const casterList=[],hideList=[],restoreObj=[],restoreMat=[];
 function collectShadow(o){
  if(!o.visible)return;
  if(o===hero||o===sky||o===asphalt){hideList.push(o);o.visible=false;return;}
  if(o.isMesh){
   const m=o.material;
   if(!m||Array.isArray(m)||m.transparent||m.depthWrite===false||m.isMeshBasicMaterial){hideList.push(o);o.visible=false;return;}
   casterList.push(o);return;
  }
  if(o.isPoints||o.isLine){hideList.push(o);o.visible=false;return;}
  for(let i=0;i<o.children.length;i++)collectShadow(o.children[i]);
 }
 function collectEnvHide(o){
  if(!o.visible)return;
  if(o===hero||o===sky){hideList.push(o);o.visible=false;return;}
  if(o.isMesh){
   const m=o.material;
   if(!m||Array.isArray(m)||m.transparent||m.depthWrite===false||m.isMeshBasicMaterial||(m.alphaTest>0&&treeMats.indexOf(m)<0)){hideList.push(o);o.visible=false;return;}
  }
  if(o.isPoints||o.isLine){hideList.push(o);o.visible=false;return;}
  for(let i=0;i<o.children.length;i++)collectEnvHide(o.children[i]);
 }
 const add=(g,m,parent=scene)=>{const ob=new T.Mesh(g,m);parent.add(ob);return ob};
 const sky=add(new T.PlaneGeometry(2,2),shade(screenV,screenF,U,{depthWrite:false,depthTest:false}));sky.frustumCulled=false;sky.renderOrder=-99;
 const paint=(color,own=false)=>shade(shellV,shellF,{...U,lacquer:unif(V(...rgb(color))),braking:own?U.braking:unif(0)});
 const carPalette=[0xf40c19,0xffaa00,0x3e7fef,0xf6f2ec,0x05c9b8,0xaa2df9,0x69788d];
 const paints=carPalette.map((v,i)=>paint(v,!i));
 // The hero body, wheels and calipers share this lacquer material. Rivals keep
 // their own palette; only paints[0] follows the garage selection.
 const playerPaint=paints[0];let paintKey='';
 const detailed=coupe(),simple=coupe(true),rim=wheelGeo(),caliper=caliperGeo(),hero=new T.Group();scene.add(hero);
 const splitHero=splitGlass(detailed);
 const player=add(splitHero.body,paints[0],hero),wheels=[];
 // The glasshouse is its own transparent draw: the world and the road show
 // through the panes while the same env cube and Fresnel still reflect on them.
 const glassMat=shade(shellV,shellF,{...U,lacquer:unif(V(...rgb(0xf40c19))),braking:U.braking,glassPass:unif(1)},{transparent:true,depthWrite:false,side:T.DoubleSide});
 const heroGlass=splitHero.glass?add(splitHero.glass,glassMat,player):null;
 if(heroGlass){heroGlass.renderOrder=1;heroGlass.frustumCulled=false}
 // One common steering pivot per corner. Keep tyre contact patches on the
 // ground while the sprung body moves under braking and lateral load.
 for(const s of [-1,1])for(const z of [-1.379,1.36]){
  const hub=new T.Group();hero.add(hub);hub.position.set(s*(z>0?.892:.838),.358,z);
  const wheel=add(rim,paints[0],hub),bracket=add(caliper,paints[0],hub);
  if(s<0)bracket.rotation.x=PI;
  wheels.push({hub,wheel,bracket,side:s,front:z<0});
 }
 const plane=new T.PlaneGeometry(1,1);
 const quad=(texture,width,height,parent=scene,options={})=>{
  const m=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:false,...options});const p=add(plane,m,parent);p.scale.set(width,height,1);return p
 };
 function radial(r,g,b,center=.96){return labelCanvas(128,128,c=>{let g1=c.createRadialGradient(64,64,0,64,64,64);for(let f of [0,.1,.26,.6,1])g1.addColorStop(f,`rgba(${r},${g},${b},${center*(1-f)**3})`);rect(c,0,0,128,128,g1)})}
  const redHalo=radial(255,30,6,.74),aquaHalo=radial(16,142,255,.78),shadows=labelCanvas(128,256,c=>{for(let j=0;j<16;j++){c.fillStyle='#04041032';c.beginPath();c.roundRect(j*1.48,j*1.8,128-j*2.96,256-j*3.6,[27]);c.fill()}});
 const halo=[],jets=[],nitroFX=createNitroFX(scene,player);
 // Soft contact shadow under the hero car: an elliptical AO blob that grounds
 // the tyres on the asphalt, follows the chassis yaw and fades with altitude
 // during the pyramid glide. Rivals keep their own baked blob.
 const heroShadowTex=labelCanvas(128,256,c=>{
  c.save();c.translate(64,128);c.scale(1,2);
  const g=c.createRadialGradient(0,0,6,0,0,60);
  g.addColorStop(0,'rgba(2,3,8,.72)');g.addColorStop(.42,'rgba(2,3,8,.62)');g.addColorStop(.68,'rgba(2,3,8,.30)');g.addColorStop(.86,'rgba(2,3,8,.10)');g.addColorStop(1,'rgba(2,3,8,0)');
  c.fillStyle=g;c.beginPath();c.arc(0,0,60,0,TAU);c.fill();c.restore();
 });
 const heroShadow=quad(heroShadowTex,3.55,6.35,scene,{color:0x000000,opacity:.86,forceSinglePass:true});
 heroShadow.rotation.x=-PI/2;
 for(const s of [-1,1]){
  const glow=quad(redHalo,1.45,.54,hero,{blending:T.AdditiveBlending});glow.position.set(s*.658,.658,2.265);halo.push(glow);
  const plume=quad(aquaHalo,1.1,.88,player,{blending:T.AdditiveBlending,forceSinglePass:true});
  plume.position.set(s*.67,.318,2.375);jets.push(plume);
 }
 // Real low-beam presentation: two projector glows plus soft light pools laid
 // on the road ahead. The road shader also receives headlights, so wet asphalt
 // and lane paint are genuinely lit instead of merely painted brighter.
 const beamTex=labelCanvas(128,256,c=>{
  const g=c.createLinearGradient(0,256,0,0);g.addColorStop(0,'rgba(255,242,210,.54)');g.addColorStop(.38,'rgba(255,233,184,.25)');g.addColorStop(1,'rgba(255,220,160,0)');rect(c,0,0,128,256,g);
  c.globalCompositeOperation='destination-in';const h=c.createLinearGradient(0,0,128,0);h.addColorStop(0,'rgba(0,0,0,0)');h.addColorStop(.24,'rgba(0,0,0,.86)');h.addColorStop(.5,'rgba(0,0,0,1)');h.addColorStop(.76,'rgba(0,0,0,.86)');h.addColorStop(1,'rgba(0,0,0,0)');rect(c,0,0,128,256,h);
 });
  const headGlowTex=radial(250,240,214,.68),headBeams=[],headGlows=[];
 for(const s of [-1,1]){
  const glow=quad(headGlowTex,.72,.4,hero,{blending:T.AdditiveBlending});glow.position.set(s*.655,.555,-2.215);headGlows.push(glow);
  const pool=quad(beamTex,3.4,11.2,hero,{blending:T.AdditiveBlending,forceSinglePass:true});pool.rotation.x=-PI/2;pool.position.set(s*.64,.035,-6.2);headBeams.push(pool);
 }
 // R23: headlamp scatter in damp air. Each lamp owns a cheap open frustum
 // aligned with its low beam; the fragment shader integrates a soft warm cone
 // along the view ray instead of drawing a textured cone silhouette. The mesh
 // only provides the pixels and their depth. Clear daylight leaves it off.
 const beamGeo=(()=>{
  const L=24,r0=.09,r1=1.4,rad=20,seg=10,pos=[];
  for(let i=0;i<seg;i++){
   const s0=L*i/seg,s1=L*(i+1)/seg,ra=r0+(r1-r0)*i/seg,rb=r0+(r1-r0)*(i+1)/seg;
   for(let j=0;j<rad;j++){
    const a0=TAU*j/rad,a1=TAU*(j+1)/rad;
    pos.push(ra*Math.cos(a0),ra*Math.sin(a0),-s0, rb*Math.cos(a0),rb*Math.sin(a0),-s1, ra*Math.cos(a1),ra*Math.sin(a1),-s0);
    pos.push(ra*Math.cos(a1),ra*Math.sin(a1),-s0, rb*Math.cos(a0),rb*Math.sin(a0),-s1, rb*Math.cos(a1),rb*Math.sin(a1),-s1);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));return g;
 })();
 const beamV=`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const beamF=`uniform vec3 camL;uniform float density;uniform vec3 col;varying vec3 vP;
void main(){
 vec3 ro=camL,rd=normalize(vP-camL);float L=24.,r0=.09,r1=1.4;
 float z0=(-L-ro.z)/rd.z,z1=(0.-ro.z)/rd.z;float ta=max(0.,min(z0,z1)),tb=min(80.,max(z0,z1));
 if(tb<=ta)discard;
 float acc=0.,dt=(tb-ta)/22.,m=(r1-r0)/L;
 for(int i=0;i<22;i++){
  float t=ta+(float(i)+.5)*dt;vec3 p=ro+rd*t;float s=-p.z;float rad=r0+m*s;float rr=length(p.xy);
  float edge=smoothstep(rad,rad*.30,rr);
  float along=smoothstep(0.,.04,s/L)*pow(clamp(1.-s/L,0.,1.),1.15);
  acc+=edge*along*dt;
 }
 float a=1.-exp(-acc*density);
 if(a<.002)discard;
 gl_FragColor=vec4(col,a);
}`;
 const beamCam=new T.Vector3(),headVeils=[];
 for(const s of [-1,1]){
  const mat=shade(beamV,beamF,{camL:unif(new T.Vector3()),density:unif(0),col:unif(new T.Vector3(1,.84,.60))},{transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending});
  const veil=add(beamGeo,mat,hero);veil.position.set(s*.64,.59,-2.26);veil.rotation.set(-.024,-s*.055,0,'YXZ');veil.frustumCulled=false;veil.visible=false;veil.renderOrder=2;headVeils.push({veil,mat});
 }

 // R22: low mist banks drifting over the road in fog, storm and heavy rain.
 // Each bank is one camera-facing soft sheet planted in the scrolling road
 // frame, so it approaches and passes the car instead of sliding with it.
 // Clear, sunset and night keep the gate at zero and pay nothing.
 const mistTex=labelCanvas(128,64,c=>{
  for(const [cx,cy,r,a] of [[40,36,34,.62],[74,30,40,.48],[100,38,28,.36]]){
   const g=c.createRadialGradient(cx,cy,0,cx,cy,r);
   g.addColorStop(0,'rgba(255,255,255,'+a+')');g.addColorStop(.55,'rgba(255,255,255,'+(a*.45)+')');g.addColorStop(1,'rgba(255,255,255,0)');
   c.fillStyle=g;c.fillRect(0,0,128,64);
  }
  c.globalCompositeOperation='destination-in';
  const h=c.createLinearGradient(0,0,128,0);h.addColorStop(0,'rgba(0,0,0,0)');h.addColorStop(.2,'rgba(0,0,0,.92)');h.addColorStop(.8,'rgba(0,0,0,.92)');h.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=h;c.fillRect(0,0,128,64);
  const v=c.createLinearGradient(0,0,0,64);v.addColorStop(0,'rgba(0,0,0,.12)');v.addColorStop(.36,'rgba(0,0,0,1)');v.addColorStop(.72,'rgba(0,0,0,.72)');v.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=v;c.fillRect(0,0,128,64);
 });
 const mistCount=18,mistRange=190,mistRng=rand(2264),mistSheets=[];
 for(let i=0;i<mistCount;i++){
  const mat=new T.MeshBasicMaterial({map:mistTex,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0});
  const mesh=new T.Mesh(plane,mat);mesh.frustumCulled=false;mesh.renderOrder=2;mesh.visible=false;scene.add(mesh);
  const sheet={mesh,mat,base:((i+.15+.7*mistRng())/mistCount)*mistRange,lateral:(mistRng()<.5?-1:1)*(2.5+mistRng()*13),y:.55+mistRng()*2.1,w:15+mistRng()*13,h:3.4+mistRng()*3.2,a:.55+.45*mistRng(),bob:mistRng()*TAU};
  mesh.scale.set(sheet.w,sheet.h,1);mistSheets.push(sheet);
 }
 const mistTint=new T.Color(),mistCool=new T.Color(.72,.77,.84);
 function roadMistAmount(w){return clamp((w.fog-.17)*1.35+w.rain*.06+w.storm*.24,0,1)}
 function updateRoadMist(w,carX,pos,time,quality,night,menuMode){
  const gate=roadMistAmount(w);
  if(gate<=.001){for(const s of mistSheets)if(s.mesh.visible)s.mesh.visible=false;return}
  const count=quality==='fast'?9:quality==='balanced'?14:mistCount;
  const strength=gate*(menuMode?.45:1)*(quality==='fast'?.8:quality==='balanced'?.92:1);
  mistTint.setRGB(U.mist.value.x,U.mist.value.y,U.mist.value.z).lerp(mistCool,clamp(w.fog+w.storm*.4,0,1)*.75).multiplyScalar(.5+.5*(1-night));
  for(let i=0;i<mistCount;i++){
   const s=mistSheets[i];
   if(i>=count){s.mesh.visible=false;continue}
   let u=(s.base-pos)%mistRange;if(u<0)u+=mistRange;
   if(u<6||u>mistRange-4){s.mesh.visible=false;continue}
   const near=clamp((u-6)/16,0,1),far=1-clamp((u-(mistRange-46))/42,0,1);
   const a=strength*s.a*near*near*(3-2*near)*far;
   if(a<.004){s.mesh.visible=false;continue}
   const x=carX+at(u)+s.lateral+Math.sin(time*.23+s.bob)*.5;
   const y=s.y+Math.sin(time*.31+s.bob*1.7)*.28;
   s.mesh.visible=true;
   s.mesh.position.set(x,y,-u);
   s.mesh.rotation.y=Math.atan2(camera.position.x-x,camera.position.z+u);
   s.mat.color.copy(mistTint);
   s.mat.opacity=a*2.2;
  }
 }
 // Two swept energy wings deploy only in the pyramid glide. They are
 // additive sprites on the chassis so the whole car still reads as one unit.
 const wingTexture=labelCanvas(256,128,c=>{
  const warm=c.createLinearGradient(256,64,8,64);
  warm.addColorStop(0,'rgba(255,238,170,.98)');warm.addColorStop(.22,'rgba(255,190,86,.9)');warm.addColorStop(.6,'rgba(255,108,39,.62)');warm.addColorStop(1,'rgba(74,241,255,0)');
  const cool=c.createLinearGradient(256,64,8,64);
  cool.addColorStop(0,'rgba(196,252,255,.95)');cool.addColorStop(.32,'rgba(86,234,255,.75)');cool.addColorStop(1,'rgba(31,117,255,0)');
  c.fillStyle=warm;
  c.beginPath();c.moveTo(252,64);c.bezierCurveTo(208,16,98,-2,14,8);c.bezierCurveTo(86,42,140,57,160,62);c.bezierCurveTo(196,66,228,68,252,70);c.closePath();c.fill();
  c.beginPath();c.moveTo(252,68);c.bezierCurveTo(210,94,116,130,34,122);c.bezierCurveTo(100,102,144,88,168,78);c.bezierCurveTo(200,74,232,72,252,74);c.closePath();c.fill();
  c.strokeStyle=cool;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(244,66);c.bezierCurveTo(176,42,88,22,26,14);c.stroke();
  c.strokeStyle='rgba(255,248,212,.95)';c.lineWidth=2.2;c.beginPath();c.moveTo(240,66);c.bezierCurveTo(170,54,92,40,38,26);c.stroke();
  c.strokeStyle='rgba(134,250,255,.8)';c.lineWidth=2;c.beginPath();c.moveTo(242,72);c.bezierCurveTo(174,94,102,108,46,114);c.stroke();
 });
 const wingW=3.25,wingH=1.0,wings=[];
 for(const side of [-1,1]){
  const mesh=quad(wingTexture,wingW,wingH,hero,{blending:T.AdditiveBlending,forceSinglePass:true});
  mesh.position.set(side*1.58,.92,1.08);mesh.rotation.set(-.08,-side*.4,side*.24);
  mesh.material.opacity=0;mesh.visible=false;
  wings.push({mesh,side});
 }
 const diamond=labelCanvas(128,128,c=>{poly(c,'#091223da',64,2,127,64,64,127,2,64);poly(c,'#ffc32b',64,11,116,64,64,117,12,64);poly(c,'#fff0ad',64,11,116,64,12,64);poly(c,'#33141a',64,37,91,64,64,91,37,64)});diamond.colorSpace=T.SRGBColorSpace;
 const distant=distantCoupe(),nearby=new WeakMap();
 const opponents=Array.from({length:14},()=>{
  let root=new T.Group();scene.add(root);let body=add(simple,paints[1],root),tag=quad(diamond,.342,.342,root);tag.position.set(0,1.635,0);
  let shadow=quad(shadows,3.11,5.92,root);shadow.rotation.x=-PI/2;shadow.position.y=.016;
  const tail=quad(redHalo,1.8,.334,root,{blending:T.AdditiveBlending});tail.position.set(0,.638,2.296);tail.material.opacity=.30;
  // Flat sprites have no second surface to blend through.
  for(const sprite of [tag,shadow,tail])sprite.material.forceSinglePass=true;
  return {body,tag,root,shadow,tail}
 });
 // The shoulder, kerb and pavement form one continuous cross section.
 // Extend the terrain past the back row so side streets never open onto sky.
 // 650 two-metre spans carry the terrain 1.3 km ahead, far enough that every
 // event pyramid and its neighbours stand on actual ground well before the
 // culling distance. This is only ~10k vertices; the road shader is the cost.
 const spans=650,profile=[[-92,.119],[-12,.119],[-11.6,.119],[-10,.119],[-9.65,.119],[-7.74,.119],[-7.68,.101],[-7.66,0],[7.66,0],[7.68,.101],[7.74,.119],[9.65,.119],[10,.119],[11.6,.119],[12,.119],[92,.119]],stride=profile.length;
 const roadGeo=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array((spans+1)*stride*3),3).setUsage(T.DynamicDrawUsage),A=new T.BufferAttribute(new Float32Array((spans+1)*stride*2),2),idx=[];
 for(let j=0;j<=spans;j++)for(let k=0;k<stride;k++){
  let a=j*stride+k;
  A.setXY(a,profile[k][0],j*2-12);
  if(j&&k)idx.push(a-stride-1,a-stride,a-1,a-1,a-stride,a);
 }
 roadGeo.setAttribute('position',P);roadGeo.setAttribute('roadCoord',A);roadGeo.setIndex(idx);const asphalt=add(roadGeo,shade(stripV,stripF,U));asphalt.frustumCulled=false;asphalt.renderOrder=-1;
 const parts=[],dummy=new T.Object3D();
 function batch(g,m,max){
  const inst=new T.InstancedMesh(g,m,max);inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.frustumCulled=false;inst.count=0;scene.add(inst);parts.push(inst);
  const place=(x,y,z,turn=0,sx=1,sy=1,sz=1,rx=0,rz=0)=>{if(inst.count>=max)return;dummy.position.set(x,y,z);dummy.rotation.set(rx,turn,rz,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();inst.setMatrixAt(inst.count++,dummy.matrix)};
  place.inst=inst;return place
 }
 function glowBatch(g,m,max){
  const inst=new T.InstancedMesh(g,m,max);inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.frustumCulled=false;inst.count=0;inst.renderOrder=3;scene.add(inst);parts.push(inst);
  const tint=new T.Color();
  return (x,y,z,turn=0,sx=1,sy=1,rx=0,rz=0,fade=1)=>{
   if(inst.count>=max)return;
   const i=inst.count++;dummy.position.set(x,y,z);dummy.rotation.set(rx,turn,rz,'YXZ');dummy.scale.set(sx,sy,1);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
   inst.setColorAt(i,tint.setScalar(fade));inst.instanceColor.needsUpdate=true;
  }
 }
 const district=createCity(scene,U,batch),landmarks=streetModels(batch,paints[6]),details=createDetails(scene,U,batch),sculpt=createSculpt(scene,U,batch);
 // One faceted truncated pyramid, instanced for the pyramid skyways. The unit
 // mesh has a base half-size and height of 1 m, with a small flat top so the
 // road can finish its climb on a deck. The sandstone shader (kind 11) keeps
 // the sunlit face legible against the low sunset.
 const sandPyramid=new Bodywork(),sandSide=surface(0xcf9347,.11,11),sandTop=surface(0xf0c060,.08,11),sandGild=surface(0xffd27a,.25,11);
 const pyq=PYRAMID_TOP/PYRAMID_BASE,pyRoad=PYRAMID_ROAD_HALF/PYRAMID_BASE;
 // Leave the skyway corridor open through the near face and top deck. The
 // road lies exactly on the pyramid plane while climbing, so an intact face
 // z-fought through the asphalt at grazing angles and made the road look
 // sand-textured. The two sandstone strips flank the road without touching it.
 sandPyramid.facet([[-1,0,1],[-pyRoad,0,1],[-pyRoad,1,pyq],[-pyq,1,pyq]],sandSide);
 sandPyramid.facet([[pyRoad,0,1],[1,0,1],[pyq,1,pyq],[pyRoad,1,pyq]],sandSide);
 sandPyramid.facet([[1,0,1],[1,0,-1],[pyq,1,-pyq],[pyq,1,pyq]],sandSide);
 sandPyramid.facet([[1,0,-1],[-1,0,-1],[-pyq,1,-pyq],[pyq,1,-pyq]],sandSide);
 sandPyramid.facet([[-1,0,-1],[-1,0,1],[-pyq,1,pyq],[-pyq,1,-pyq]],sandSide);
 sandPyramid.facet([[-pyq,1,pyq],[-pyRoad,1,pyq],[-pyRoad,1,-pyq],[-pyq,1,-pyq]],sandTop);
 sandPyramid.facet([[pyRoad,1,pyq],[pyq,1,pyq],[pyq,1,-pyq],[pyRoad,1,-pyq]],sandTop);
 // Gilded corner ridges and a rim around the top deck give the silhouette a
 // clear, recognisable pyramid outline even against the bright sand haze.
 for(const sx of [-1,1])for(const sz of [-1,1])sandPyramid.rod([sx,0,sz],[sx*pyq,1,sz*pyq],.016,sandGild,6);
 // Only the side rims run the length of the deck; a cross rim at the launch
 // edge would sit right across the road and block the jump.
 for(const s of [-1,1])sandPyramid.rod([s*pyq,1,-pyq],[s*pyq,1,pyq],.014,sandGild,6);
 const pyramid=batch(sandPyramid.finish(),shade(shellV,shellF,{...U,lacquer:unif(V(1,1,1)),braking:unif(0)}),40);
 // Flanking and distant pyramids come to a point, capped with a gilded
 // pyramidion. Only the stunt pyramid keeps a flat top for its launch deck.
 const sandPeak=new Bodywork(),capHalf=.045,capY=.975;
 sandPeak.facet([[-1,0,1],[1,0,1],[0,1,0]],sandSide);
 sandPeak.facet([[1,0,1],[1,0,-1],[0,1,0]],sandSide);
 sandPeak.facet([[1,0,-1],[-1,0,-1],[0,1,0]],sandSide);
 sandPeak.facet([[-1,0,-1],[-1,0,1],[0,1,0]],sandSide);
 sandPeak.facet([[-capHalf,capY,capHalf],[capHalf,capY,capHalf],[0,1.035,0]],sandGild);
 sandPeak.facet([[capHalf,capY,capHalf],[capHalf,capY,-capHalf],[0,1.035,0]],sandGild);
 sandPeak.facet([[capHalf,capY,-capHalf],[-capHalf,capY,-capHalf],[0,1.035,0]],sandGild);
 sandPeak.facet([[-capHalf,capY,-capHalf],[-capHalf,capY,capHalf],[0,1.035,0]],sandGild);
 for(const sx of [-1,1])for(const sz of [-1,1])sandPeak.rod([sx,0,sz],[sx*capHalf,capY,sz*capHalf],.012,sandGild,6);
 const peak=batch(sandPeak.finish(),shade(shellV,shellF,{...U,lacquer:unif(V(1,1,1)),braking:unif(0)}),48);
 // A slender gilded obelisk frames the foot of the ramp and the launch deck.
 const obBody=new Bodywork(),obStone=surface(0xd49a4c,.11,11),obGold=surface(0xffd47a,.25,11);
 obBody.box([0,.48,0],[2.25,.96,2.25],obStone);
 obBody.box([0,1.03,0],[1.55,.14,1.55],obGold);
 obBody.facet([[-.66,1.1,.66],[.66,1.1,.66],[.31,8.05,.31],[-.31,8.05,.31]],obStone);
 obBody.facet([[.66,1.1,.66],[.66,1.1,-.66],[.31,8.05,-.31],[.31,8.05,.31]],obStone);
 obBody.facet([[.66,1.1,-.66],[-.66,1.1,-.66],[-.31,8.05,-.31],[.31,8.05,-.31]],obStone);
 obBody.facet([[-.66,1.1,-.66],[-.66,1.1,.66],[-.31,8.05,.31],[-.31,8.05,-.31]],obStone);
 obBody.box([0,8.14,0],[.76,.18,.76],obGold);
 obBody.facet([[-.36,8.23,.36],[.36,8.23,.36],[0,9.05,0]],obGold);
 obBody.facet([[.36,8.23,.36],[.36,8.23,-.36],[0,9.05,0]],obGold);
 obBody.facet([[.36,8.23,-.36],[-.36,8.23,-.36],[0,9.05,0]],obGold);
 obBody.facet([[-.36,8.23,-.36],[-.36,8.23,.36],[0,9.05,0]],obGold);
 const obelisk=batch(obBody.finish(),shade(shellV,shellF,{...U,lacquer:unif(V(1,1,1)),braking:unif(0)}),24);
 let orchard;
 // A single optional draw for all visible outer rims. Skip the occluded side.
 const trafficRim=batch(trafficRimGeo(),paints[6],opponents.length*2);
 // Batched guardrails and columns.
 const roadSteel=surface(0x3c3c45,.49,13),roadGrey=surface(0x939195,.146,13),roadPost=surface(0x838594,.345,13),roadLow=surface(0x8b8587,.08,13),roadBeam=surface(0x515663,.34,13);
 const bs=new Bodywork();
 bs.box([0,.16,0],[.236,.34,2.03],roadGrey);bs.box([0,.34,0],[.215,.036,2.04],satin);
 for(let h of [.482,.688]){bs.box([0,h,0],[.095,.16,2.04],roadPost);bs.box([0,h+.049,0],[.117,.046,2.039],alloy)}
 bs.box([0,.821,0],[.176,.095,2.037],satin);bs.box([0,.86,0],[.185,.023,2.035],alloy);
 const rail=batch(bs.finish(),paints[6],350);
 const lowRail=new Bodywork();
 lowRail.box([0,.13,0],[.22,.26,2.04],roadLow);
 lowRail.box([0,.53,0],[.12,.087,2.04],roadBeam);
 lowRail.box([0,.58,0],[.14,.027,2.04],alloy);
 const airyRail=batch(lowRail.finish(),paints[6],350);
 const support=new Bodywork();support.box([0,.48,0],[.175,.764,.142],roadSteel);support.box([0,.882,0],[.168,.173,.105],rubber);support.box([0,.884,.057],[.138,.095,.022],surface(0xff8317,.28,8));
 const strut=batch(support.finish(),paints[6],160);
 const lamp=new Bodywork();lamp.rod([0,.1,0],[0,6.95,0],.105,roadSteel,8,.057);lamp.rod([0,6.94,0],[-.25,7.29,0],.068,roadSteel,6);lamp.rod([-.25,7.29,0],[-1.746,7.61,0],.052,roadSteel,6);lamp.box([-2.01,7.608,0],[.86,.116,.281],obsidian);lamp.box([-2.02,7.538,0],[.72,.029,.251],iceLed);lamp.rod([0,.086,0],[0,.813,0],.168,satin,7,.126);
 const lampInst=batch(lamp.finish(),paints[6],30);
 const haloTex=radial(255,195,126,.87);
 const planeMat=(tex,alpha=false,opt={})=>new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:alpha?.27:0,transparent:!alpha,depthWrite:alpha,...opt});
 const lampMat=planeMat(haloTex,false,{blending:T.AdditiveBlending});const lampGlow=batch(plane,lampMat,30);
 // Downward light cone under each lamp: a soft additive beam that only
 // becomes visible in damp or dark air (fog, rain, night), approximating the
 // volumetric glow real street lights cast through haze without a light pass.
 const coneTex=labelCanvas(128,256,c=>{
  const id=c.createImageData(128,256);
  for(let y=0;y<256;y++)for(let x=0;x<128;x++){
   const v=y/255,half=3+v*58,dx=Math.abs(x-63.5)/half;
   const fall=1-clamp((dx-.42)/.58,0,1);
   const fade=1-clamp((v-.82)/.18,0,1);
   const a=Math.pow(fall,1.5)*Math.pow(1-v,1.25)*Math.min(1,v*14)*fade*.82;
   const i=(y*128+x)*4;id.data[i]=255;id.data[i+1]=255;id.data[i+2]=255;id.data[i+3]=Math.round(a*255);
  }
  c.putImageData(id,0,0);
 });
 const lampConeMat=planeMat(coneTex,false,{blending:T.AdditiveBlending});
 const lampCone=batch(plane,lampConeMat,30);
 // Palms keep their alpha-tested billboards but gain sunset backlighting,
 // leaf translucency, wet sheen, per-tree colour variation, wind flutter and
 // dynamic shadow reception.
 const foliageV=`uniform float worldTime;varying vec2 vUv;varying vec3 vW;varying vec3 vN;varying float vSeed;
void main(){
 vUv=uv;
#ifdef USE_INSTANCING
 vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
 vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
#else
 vec4 wp=modelMatrix*vec4(position,1.);
 vN=normalize(mat3(modelMatrix)*normal);
#endif
 float seed=fract(sin(dot(wp.xz,vec2(12.9898,78.233)))*43758.5453);
 vSeed=seed;
 float sway=sin(worldTime*1.9+wp.x*.31+wp.z*.23+seed*6.28)*.035*uv.y*uv.y;
 float flutter=sin(worldTime*5.3+wp.x*1.7+wp.z*1.13+uv.x*12.56)*.014*uv.y*uv.y;
 wp.x+=sway+flutter;wp.z+=(sway+flutter)*.35;
 vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;
}`;
 const foliageF=skyCode+`
uniform sampler2D map;uniform vec3 tint;
varying vec2 vUv;varying vec3 vW;varying vec3 vN;varying float vSeed;
void main(){
 vec4 tex=texture2D(map,vUv);
 if(tex.a<.27)discard;
 vec3 albedo=tex.rgb*tint;
 // Leaf pixels are greener than the brown trunk; translucency and wet gloss
 // apply only to foliage so the trunk stays matte wood.
 float leaf=smoothstep(-.03,.10,tex.g-tex.r*.86);
 albedo*=mix(vec3(1.),mix(vec3(.86,.96,.82),vec3(1.10,1.02,.84),vSeed),leaf);
 vec3 N=normalize(vN),L=normalize(sunbeam);
 float back=max(0.,dot(-N,L)),front=max(0.,dot(N,L));
 // A 5-tap shadow lookup is enough for frond translucency and avoids the
 // full 10-tap PCF cost on every leaf pixel.
 float sh=1.;
 if(shadowStrength>.001){
  vec4 sp=shadowMatrix*vec4(vW+vec3(0.,.1,0.),1.);
  vec3 s=sp.xyz/sp.w;
  if(s.x>.002&&s.x<.998&&s.y>.002&&s.y<.998&&s.z>.002&&s.z<.998){
   float z=s.z-.0012;
   float sum=shadowTap(s.xy,z)*2.;
   sum+=shadowTap(s.xy+vec2(shadowTexel.x,0.),z);
   sum+=shadowTap(s.xy-vec2(shadowTexel.x,0.),z);
   sum+=shadowTap(s.xy+vec2(0.,shadowTexel.y),z);
   sum+=shadowTap(s.xy-vec2(0.,shadowTexel.y),z);
   sh=mix(1.,sum/6.,shadowStrength);
  }
 }
 float cloudDim=1.-clamp(cloudCover,0.,1.)*.55;
 vec3 amb=mix(vec3(.42,.44,.40),vec3(.16,.22,.36),night);
 vec3 C=albedo*(amb+amber*(front*.16+back*.24)*mix(1.,sh,.75)*vUv.y*sunPower);
 // Sunlight transmitted through the fronds: a warm yellow-green glow on the
 // side facing the sun, strongest at low sun and in clear air.
 vec3 trans=albedo*vec3(1.35,1.22,.72)+vec3(.045,.070,.012);
 float transAmt=back*back*(.10+.12*vUv.y)*mix(1.,sh,.55)*sunPower*cloudDim*(1.-night*.72);
 C+=trans*transAmt*leaf*1.20;
 C+=amber*back*.09*vUv.y*(1.-night*.5)*sunPower*leaf;
 // Wet leaves darken and pick up a cool sky sheen; rain also strips the warm
 // rim so the fronds sit in the same grey air as the rest of the scene.
 float wet=clamp(wetness+rain*.55+storm*.35,0.,1.);
 C*=mix(1.,.76,wet*leaf);
 vec3 sheen=mix(vec3(.52,.57,.64),vec3(.30,.36,.48),night);
 C+=sheen*pow(max(0.,dot(N,L)),10.)*wet*.28*(.4+.6*leaf);
 C=mix(C,vec3(dot(C,vec3(.30,.59,.11)))*vec3(.82,.88,.86),clamp(rain*.30+storm*.25,0.,.42)*leaf);
 C*=mix(.78,1.,vUv.y);
 C=aerial(C,-vW.z);
 gl_FragColor=vec4(C,1.);
}`;
 const foliageMat=tex=>shade(foliageV,foliageF,{...U,map:unif(tex),tint:unif(new T.Color(1,1,1))},{alphaTest:.27,alphaToCoverage:true,transparent:false,depthWrite:true});
 const treeMats=palms.map(foliageMat);const palm=treeMats.map(m=>batch(plane,m,38));
 const treeDepth=palms.map(tex=>new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.27}));
 // Soft contact shadow at each palm base; keeps trunks seated on the pavement.
 const palmShadowTex=labelCanvas(128,128,c=>{const g=c.createRadialGradient(64,64,5,64,64,62);g.addColorStop(0,'rgba(0,0,0,.60)');g.addColorStop(.52,'rgba(0,0,0,.30)');g.addColorStop(1,'rgba(0,0,0,0)');rect(c,0,0,128,128,g)});
 const palmShadowMat=new T.MeshBasicMaterial({map:palmShadowTex,transparent:true,depthWrite:false,opacity:.66,forceSinglePass:true});
 const palmShadow=batch(plane,palmShadowMat,84);
 const rockBody=new Bodywork(),rockrand=rand(113);
 for(let j=0;j<9;j++){
  let h=.51+rockrand()*2.29;rockBody.part(new T.DodecahedronGeometry(.9,0),surface([0x985038,0xae6750,0x955839,0x70342a][j%4],.04),[rockrand()*2-.7,h*.2,rockrand()*3-1.5],[.11,rockrand()*PI,.057],[1+rockrand()*.6,h,.72+rockrand()])
 }
 const rock=batch(rockBody.finish(),paints[6],42);
 // Roadside boards (chevrons and distance markers) used to be unlit basic
 // sprites. They now receive sky fill and sun, weather desaturation, wet
 // sheen, chipped paint, road grime and aerial haze while keeping the bright
 // retroreflective face that makes them readable at speed and at night.
 const signV=`varying vec2 vUv;varying vec3 vW;varying vec3 vN;varying float vSeed;
void main(){
 vUv=uv;
#ifdef USE_INSTANCING
 vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);
 vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
 vSeed=fract(sin(dot(wp.xz,vec2(12.9898,78.233)))*43758.5453);
#else
 vec4 wp=modelMatrix*vec4(position,1.);
 vN=normalize(mat3(modelMatrix)*normal);
 vSeed=0.;
#endif
 vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;
}`;
 const signF=skyCode+`
uniform sampler2D map;uniform float headlights;
varying vec2 vUv;varying vec3 vW;varying vec3 vN;varying float vSeed;
void main(){
 vec4 tex=texture2D(map,vUv);
 if(tex.a<.27)discard;
 vec3 albedo=tex.rgb;
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
 if(dot(N,V)<0.)N=-N;
 float sh=shadowFactor(vW+vec3(0.,.06,0.));
 // Grime rises from the bottom edge, rain streaks run down the face and a
 // few chipped flecks expose the dark backing board; edges scuff first.
 float grime=smoothstep(.55,0.,vUv.y)*(.35+.65*vnoise(vec2(vW.x*1.3+vSeed*7.,vW.y*2.1)));
 float streak=vnoise(vec2(vUv.x*9.+vSeed*13.,vUv.y*1.6))*smoothstep(.25,.95,vUv.y);
 float chip=smoothstep(.80,.92,vnoise(vec2(vW.x*7.3+vSeed*5.,vW.y*6.1)))*smoothstep(.35,.9,vUv.y);
 float edge=smoothstep(.045,.0,vUv.x)+smoothstep(.955,1.,vUv.x)+smoothstep(.07,0.,vUv.y)+smoothstep(.93,1.,vUv.y);
 albedo=mix(albedo,albedo*vec3(.55,.50,.42),grime*.55);
 albedo=mix(albedo,albedo*vec3(.72,.70,.66),streak*.35);
 albedo=mix(albedo,vec3(.055,.052,.05),chip*.62);
 albedo=mix(albedo,albedo*.66,clamp(edge,0.,1.)*.55);
 float wet=clamp(wetness+rain*.55+storm*.3,0.,1.);
 float sun=max(0.,dot(N,sunbeam))*mix(1.,sh,.8)*sunPower;
 vec3 fill=mix(vec3(.92,.95,1.),vec3(.62,.72,.92),night);
 // Retroreflective sheeting keeps the sign readable at night; daylight and
 // sun add on top, and wet film adds a cool grazing sheen.
 float lum=mix(.80,.78,night)+.22*sun+night*headlights*.16;
 vec3 C=albedo*fill*lum;
 C+=albedo*amber*sun*.18;
 C*=mix(1.,.82,wet);
 float fres=pow(1.-max(0.,dot(N,V)),3.);
 C+=mix(vec3(.46,.50,.58),amber*.5,.35)*fres*(.10+.35*wet)*(.35+.65*sunPower);
 C=mix(C,C*vec3(.74,.80,.90),clamp(rain*.40+storm*.28,0.,.48));
 C=aerial(C,-vW.z);
 gl_FragColor=vec4(C,1.);
}`;
 const signMat=map=>shade(signV,signF,{...U,map:unif(map)},{alphaTest:.27,transparent:false,depthWrite:true});
 const arrowMap=labelCanvas(256,156,c=>{rect(c,0,0,256,156,'#f1be48');rect(c,4,4,248,148,'#141719');for(let x of [26,125])poly(c,'#ffcf31',x,18,x+41,18,x+95,78,x+41,138,x,138,x+54,78)});arrowMap.colorSpace=T.SRGBColorSpace;
 const arrow=batch(plane,signMat(arrowMap),66);
 const markers={};
 for(const d of [50,100]){
  const map=new T.CanvasTexture(markerFace(d));map.colorSpace=T.SRGBColorSpace;
  markers[d]=batch(plane,signMat(map),6);
 }
 const stickBody=new Bodywork();stickBody.box([0,0,0],[.084,1.62,.084],surface(0x383a40,.2,13));
 const stick=batch(stickBody.finish(),paints[6],78);
 // Boost pads are the only pickups laid flat on the racing surface. Their
 // original cyan plate was lost against bright asphalt at speed, so the plate
 // now carries solid white chevrons and each live pad gets a soft ground halo
 // plus a tall holographic gate. The gate is readable well before the pad.
 const boostMap=labelCanvas(256,512,c=>{
  const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#082f58');g.addColorStop(.5,'#0a8fd8');g.addColorStop(1,'#082f58');rect(c,0,0,256,512,g);
  c.shadowColor='#69f7ff';c.shadowBlur=20;c.strokeStyle='#e8ffff';c.lineWidth=14;c.strokeRect(10,10,236,492);
  for(let j=0;j<3;j++){const y=j*160+26;c.shadowBlur=0;poly(c,'#04253f',20,y+88,128,y,236,y+88,236,y+146,128,y+58,20,y+146);poly(c,'#f4ffff',28,y+88,128,y+8,228,y+88,228,y+130,128,y+50,28,y+130);}
 });
 boostMap.colorSpace=T.SRGBColorSpace;
 const pad=batch(plane,planeMat(boostMap,false,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false}),5);
 const boostHalo=labelCanvas(128,128,c=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(225,255,255,.95)');g.addColorStop(.34,'rgba(54,220,255,.48)');g.addColorStop(1,'rgba(0,90,210,0)');rect(c,0,0,128,128,g)});
 const boostSign=labelCanvas(512,256,c=>{c.shadowColor='#42eaff';c.shadowBlur=24;rect(c,34,18,444,12,'#bdf9ff');rect(c,34,226,444,12,'#bdf9ff');for(let j=0;j<3;j++){const x=76+j*130;poly(c,'#041d32',x,42,x+62,128,x,214,x+46,214,x+108,128,x+46,42);poly(c,'#f2ffff',x+12,42,x+74,128,x+12,214,x+58,214,x+120,128,x+58,42);}});
 const boostGlowMat=new T.MeshBasicMaterial({map:boostHalo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide,opacity:.72});
 const boostSignMat=new T.MeshBasicMaterial({map:boostSign,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,side:T.DoubleSide,opacity:.95});
 const padGlow=batch(plane,boostGlowMat,5),boostGate=batch(plane,boostSignMat,5),boostBeam=batch(plane,boostGlowMat,10);
 pad.inst.renderOrder=2;padGlow.inst.renderOrder=2;boostGate.inst.renderOrder=3;boostBeam.inst.renderOrder=3;
 const finishMap=labelCanvas(1024,128,c=>{rect(c,0,0,1024,128,'#10131e');rect(c,0,0,1024,5,'#efbb30');rect(c,0,123,1024,5,'#efbb30');for(let i=0;i<8;i++)for(let j=0;j<4;j++)for(let s of [0,1])rect(c,i*29+9+s*777,j*29+6,29,29,(i+j)%2?'#eee':'#18202d');c.font='italic 1000 108px Arial, sans-serif';c.textAlign='center';c.fillStyle='#ffdb46';c.fillText('FINISH',512,103)});
 finishMap.colorSpace=T.SRGBColorSpace;
 const finishBoard=batch(plane,planeMat(finishMap,true),1);
 const finishPole=batch(new T.BoxGeometry(.28,7,.3),new T.MeshBasicMaterial({color:0x242330}),2);
 // Glowing energy hoops along each skyway glide. The outer ring is gold and
 // the inner ring cool cyan, with an additive halo that stays visible while
 // the car is still climbing the pyramid face.
 // Keep the hoops out of distance fog: they are steering targets, so they must
 // stay saturated and readable from the full 300 m glide, even over bright sand.
 const ringGold=batch(new T.TorusGeometry(3.2,.15,8,40),new T.MeshBasicMaterial({color:0xffd257,fog:false}),24);
 const ringAqua=batch(new T.TorusGeometry(2.88,.06,6,36),new T.MeshBasicMaterial({color:0x8ff8ff,fog:false}),24);
 const ringHaloMap=labelCanvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,36,64,64,64);
  g.addColorStop(0,'rgba(120,246,255,0)');g.addColorStop(.62,'rgba(120,246,255,.12)');
  g.addColorStop(.78,'rgba(255,216,120,.62)');g.addColorStop(1,'rgba(255,170,54,0)');
  rect(c,0,0,128,128,g);
 });
 const ringHalo=batch(plane,new T.MeshBasicMaterial({map:ringHaloMap,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}),24);
 // A collected hoop bursts into a short-lived additive flare. Instance colour
 // carries the fade so the flare can shrink away without a per-ring material.
 const ringBurstMap=labelCanvas(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,62);
  g.addColorStop(0,'rgba(255,255,255,.78)');g.addColorStop(.16,'rgba(255,246,202,.5)');g.addColorStop(.38,'rgba(142,250,255,.24)');g.addColorStop(.68,'rgba(70,222,255,.06)');g.addColorStop(1,'rgba(70,222,255,0)');
  rect(c,0,0,128,128,g);
  c.strokeStyle='rgba(255,255,255,.56)';c.lineWidth=2;c.beginPath();c.arc(64,64,41,0,TAU);c.stroke();
  c.strokeStyle='rgba(134,250,255,.38)';c.lineWidth=1.6;
  for(let i=0;i<8;i++){const a=i*TAU/8;c.beginPath();c.moveTo(64+Math.cos(a)*45,64+Math.sin(a)*45);c.lineTo(64+Math.cos(a)*59,64+Math.sin(a)*59);c.stroke()}
 });
 const ringBurst=glowBatch(plane,new T.MeshBasicMaterial({map:ringBurstMap,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}),12);
 const tyreFX=createTyreFX(scene,U);
 const ambient=createAmbient(scene),weather=createWeather(),weatherFX=createWeatherFX(scene,U);
 const baseMist=new T.Vector3(.5,.4,.4),baseAmber=new T.Vector3(1,.7,.4),fogTint=new T.Vector3(.46,.50,.57);
  const center=new Float32Array(651);let lastSize='',lastTrack=-1,lastSkyQuality='',customSky=null,skyHeading=null,skyTilt=0,lastSkyTime=0,wingOpen=0,lastWingTime=0,envFrame=0,envTrack=-1,envQuality='';
 // The camera follows the road tangent, so its world heading is the integral
 // of curvature (one unit here = one full 360-degree turn of sky rotation).
 function buildHeading(){
  const n=Math.ceil(END()/2)+2,table=new Float32Array(n);let h=0;
  for(let i=1;i<n;i++){h+=curve(Math.min((i-.5)*2,END()))*turnScale*2/TAU;table[i]=h}
  skyHeading=table;
 }
 function headingAt(z){
  if(!skyHeading)return 0;
  const t=clamp(z/2,0,skyHeading.length-1),i=Math.floor(t),j=Math.min(i+1,skyHeading.length-1);
  return mix(skyHeading[i],skyHeading[j],t-i);
 }
function changeScenery(){
  lastTrack=track;lastSkyQuality=drivePrefs.quality;shadowDirty=true;buildHeading();district.load(route);sculpt.ensure(route.theme);U.biome.value=track;
  if(customSky){customSky.dispose();customSky=null}
  if(track===0)customSky=coastalSky(skies[0].image);
  const skyWidth=drivePrefs.quality==='fast'?1024:drivePrefs.quality==='balanced'?1536:2048;
   if(track>=3){
    const w=skyWidth*2,h=skyWidth*3/8,plate=offscreen(w,h);
    drawRealm(plate.getContext('2d'),route,w,h,h*.76667,w*.52,h*.81);
    customSky=new T.CanvasTexture(seamlessCanvas(plate));
    customSky.wrapS=T.RepeatWrapping;customSky.wrapT=T.ClampToEdgeWrapping;
    customSky.minFilter=T.LinearMipmapLinearFilter;customSky.magFilter=T.LinearFilter;
    customSky.anisotropy=drivePrefs.quality==='fast'?2:drivePrefs.quality==='balanced'?8:Math.min(16,renderer.capabilities.getMaxAnisotropy());
   }
  // Water is a lower strip on the open side. A short sloped edge joins
  // the full length of the bank, including the curving sections.
  const shore={coast:-10,bay:10,sakura:11.6,bamboo:-11.6,port:12}[route.theme];
  // The pyramid track opens onto a desert rather than a city block. Carry the
  // terrain far enough sideways that the 140 m glide still sees sand below.
  const far=route.theme==='pyramid'?640:92;
  for(const s of [-1,1]){
   const wet=shore*s>0,edge=wet?Math.abs(shore):12;
   for(const [i,d] of [far,edge+.12,edge-.22,edge-1,8.2].entries()){
    const k=s<0?i:stride-1-i;profile[k]=[s*d,wet&&i<2?-.23:.119];
    for(let j=0;j<=spans;j++)A.setX(j*stride+k,s*d);
   }
  }
  A.needsUpdate=true;
  U.sunset.value=customSky||(track>=0&&track<=2?ensureSky(track):null);U.night.value=+route.night;U.sand.value=+(track===2||route.theme==='lava'||route.theme==='pyramid');
  const color=s=>parseInt(s.slice(1),16);
  U.mist.value.set(...rgb(track<3?[0xf3ad8a,0x61619a,0xed9c69][track]:color(route.mount[0])));
  U.amber.value.set(...rgb(track<3?[0xffba71,0x86beff,0xffb86a][track]:color(route.lamp)));
  baseMist.copy(U.mist.value);baseAmber.copy(U.amber.value);
  treeMats.forEach((m,i)=>{m.uniforms.map.value=palms[i];palms[i].colorSpace=T.NoColorSpace;m.uniforms.tint.value.setHex(track===1?0x858aca:route.theme==='pyramid'?0xffe1b8:0xffedda)});
  lampMat.color.setHex(color(route.lamp));lampConeMat.color.setHex(color(route.lamp));
 }
 function at(u){let t=clamp(u*.5,0,center.length-2.01),i=Math.floor(t);return mix(center[i],center[i+1],t-i)}
 const orient=u=>-Math.atan((at(u+1)-at(u-1))*.5);
 function update(){
  if(!complete()){
   screen.dataset.ready='loading';playfield.dataset.graphics='loading';
   $('start').disabled=true;return;
  }
  if(paintKey!==drivePrefs.paint){
   const swatch=paintSwatches[drivePrefs.paint]||paintSwatches.red,hex=parseInt(swatch.css.slice(1),16);
   paintKey=drivePrefs.paint;
   playerPaint.uniforms.lacquer.value.set((hex>>16&255)/255,(hex>>8&255)/255,(hex&255)/255);
  }
  const quality=drivePrefs.quality;
  const adaptive=typeof adaptiveRenderScale==='number'?adaptiveRenderScale:1;
  const key=[W,H,window.devicePixelRatio,menu,quality,adaptive.toFixed(2)].join('/');
  if(key!==lastSize){
   lastSize=key;
   const ratio=Math.max(.35,renderScale(W,H,window.devicePixelRatio,menu,quality)*adaptive);
   renderer.setSize(Math.floor(W*ratio),Math.floor(H*ratio),false);
  }
  if(lastTrack!==track||(track>=3&&lastSkyQuality!==quality))changeScenery();
  const fine=quality==='fast'?.6:quality==='balanced'?.85:1;
  if(U.fine.value!==fine){U.fine.value=fine;const aniso=quality==='fast'?2:quality==='balanced'?8:Math.min(16,renderer.capabilities.getMaxAnisotropy());for(const tex of wrapped)tex.anisotropy=aniso}
  if(customSky){const skyAniso=quality==='fast'?2:quality==='balanced'?8:Math.min(16,renderer.capabilities.getMaxAnisotropy());if(customSky.anisotropy!==skyAniso)customSky.anisotropy=skyAniso}
  post.configure(quality,adaptive);
  if(playfield.dataset.postSamples!==String(post.samples))playfield.dataset.postSamples=String(post.samples);
  // Weather runs on the race clock so pause/restart and replay stay in sync.
  // Manual selections lock the state; automatic mode walks a biome sequence.
  const wTime=menu?0:race.ambience;
  const weatherPref=drivePrefs.weather||'auto';
  if(weatherPref!==weather.preference){
   weather.setPreference(weatherPref);weather.snap(wTime,route);
   envFrame=0; // settings preview has a stopped clock; refresh the cube now
  }
  const w=weather.update(wTime,route,menu);
  U.cloudCover.value=w.cloud;U.rain.value=w.rain;U.storm.value=w.storm;U.fog.value=w.fog;U.wetness.value=w.wet;
  U.sunPower.value=w.sun;U.lightning.value=w.lightning;U.skyNight.value=w.skyNight;U.night.value=w.night;
   // Clear air should stay clear: the old base density plus the 0.04 clear fog
   // still left ~43% mist at 400 m, washing out mid-distance buildings.
   U.fogDensity.value=.00076+w.fog*.006+w.rain*.0012+w.storm*.0016;
   const golden=clamp((w.temp-.010)/.026,0,1)*(1-w.night);
   const overcast=clamp((w.cloud-.36)*1.6,0,1);
  U.shadowQuality.value=(quality==='ultra'||quality==='cinematic')?1:0;
  U.mist.value.copy(baseMist);if(w.fog>.01)U.mist.value.lerp(fogTint,clamp(w.fog*.32,0,.38));
  // Lamp halos bloom wider in wet or foggy air; in clear daylight they stay
  // a faint glow around the fixture instead of a permanent bright orb.
  lampMat.opacity=clamp(.42+.58*w.night+.16*w.fog+.10*w.rain,0,1);
  lampConeMat.opacity=clamp(.015+.14*w.night+.34*w.fog+.16*w.rain+.10*w.storm,0,.62)*(menu?.55:1);
  if(w.rain>.01)U.mist.value.multiplyScalar(1.-.16*w.rain);
  U.amber.value.copy(baseAmber);
  U.amber.value.y=mix(U.amber.value.y,.88,.48*overcast);
  U.amber.value.z=mix(U.amber.value.z,1,.68*overcast);
  U.mist.value.lerp(fogTint,.42*overcast);
  // Cool skylight when the warm key is hidden, even on sunset-authored maps.
  U.amber.value.y=mix(U.amber.value.y,.88,.56*overcast);
  U.amber.value.z=mix(U.amber.value.z,1,.80*overcast);
  U.mist.value.lerp(fogTint,.58*overcast);
  const headOn=clamp(w.night*.95+w.rain*.55+w.fog*.72+w.storm*.25,0,1);
  U.headlights.value=menu?headOn*.45:headOn;
  let pos=menu?0:race.z,dx=menu?0:race.x,fx=menu?0:race.fx,stress=menu?0:race.impact;
  const elev=menu?0:skyHeight(race.z);
  const reduced=nitroFX(menu?null:race),jet=menu?0:race.jet,punch=menu||reduced?0:race.blast;
  const surge=reduced?0:jet;
  if(menu){skyTilt=0;lastSkyTime=race?.ambience||0}
  else{
   const skyNow=race.ambience;
   if(skyNow<lastSkyTime)skyTilt=0;
   const skyDt=clamp(skyNow-lastSkyTime,0,.08);lastSkyTime=skyNow;
   skyTilt+=(Math.atan(skySlope(race.z))-skyTilt)*(1-Math.exp(-skyDt*9));
  }
  if(menu){wingOpen=0;lastWingTime=race?.ambience||0}
  else{
   const wingNow=race.ambience;
   if(wingNow<lastWingTime)wingOpen=0;
   const wingDt=clamp(wingNow-lastWingTime,0,.08);lastWingTime=wingNow;
   wingOpen+=((race.air?1:0)-wingOpen)*(1-Math.exp(-wingDt*8));
  }
  const pivot=menu?.723:.5;
  // Looking up a 47-degree pyramid face needs the camera to tilt with the
  // climb. The horizon is a lens shift in this renderer, so move it down with
  // the chassis pitch; normal roads keep the familiar 0.35 framing.
  // The glide descends steeply; let the horizon rise (the view look down a
  // little with the flight slope) so the next rings and the landing zone stay
  // above the dashboard instead of disappearing behind it.
  // Low chase is a longer lens with a lower optical centre. Ease out on
  // climbs, when looking into bends and when sliding, not by moving the HUD.
  const lowCam=!menu&&drivePrefs.camera==='chase'?1-clamp(Math.abs(skyTilt)*2.8+Math.abs(race.follow)*.52+Math.abs(race.slip)*.25,0,1):0;
  const hor=menu?.49:clamp(.35+.061*lowCam+Math.max(0,skyTilt)*.9+Math.min(0,skyTilt)*.2,.22,1.12);
  const slip=menu?0:race.slip,follow=menu?0:race.follow;
  const yaw=menu?showroomAngle:-race.heading;
  let f,zCam,yCam,xCam,carX;
  if(menu){
   const width=Math.min(W*.429,H*1.026);
   zCam=9.25;f=width*2.14;const low=H*.807;
   yCam=(low-hor*H)*(zCam-2.012)/f;
   xCam=0;carX= -.348*Math.sin(yaw*2);
  }else{
   const sweep=Math.abs(follow);
   // A single lens kick followed by suspension rebound. Keep the vanishing
   // point steady, even if the boost starts mid-corner.
   const widen=(reduced?.025:.068)*fx+.066*surge+.115*punch;
   const rebound=punch*Math.sin((race.ambience-race.ignitedAt)*32);
   const cameraScale=drivePrefs.camera==='close'?1.13:drivePrefs.camera==='far'?.87:1;
   f=(.998+.18*lowCam)*H*(1-widen-sweep*.073);const targetWidth=Math.min(W*.337,H*.391)*cameraScale*(1+.068*lowCam);
   zCam=2.04+2.065*f/targetWidth+fx*(reduced?.18:.42)+surge*.34+punch*.79+sweep*1.05;
   yCam=(.745-hor-.026*lowCam-.016*sweep-.019*surge-.026*punch-.009*rebound)*H*(zCam-1.92)/f;
   xCam=dx*.76+race.steer*.12+follow*.52;carX=dx;
   if(stress>0){xCam+=stress*.045*Math.sin(pos*4);yCam+=stress*.04*Math.sin(pos*2.44)}
  }
  camera.position.set(xCam,yCam+elev,zCam);camera.aspect=W/H;camera.fov=Math.atan(.5*H/f)*360/PI;camera.updateProjectionMatrix();
  camera.projectionMatrix.elements[8]=1-2*pivot;camera.projectionMatrix.elements[9]=hor*2-1;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  U.pivot.value.set(pivot,1-hor);U.lens.value.set(W/f,H/f);U.scroll.value=pos;U.fast.value=jet+.48*punch;
   U.heading.value=menu?0:headingAt(pos);
   // The sun/moon is a world-fixed direction. Turning with the road sweeps it
   // across the sky (and even behind the car) instead of pinning it ahead.
   const sunAz=(.02-U.heading.value)*TAU,sunEl=Math.atan(mix(.163-.068*golden,.168,w.night));
   U.sunbeam.value.set(Math.sin(sunAz)*Math.cos(sunEl),Math.sin(sunEl),-Math.cos(sunAz)*Math.cos(sunEl));
  U.braking.value=menu?0:+race.brake;U.booster.value=fx;U.homeView.value=+menu;U.seat.value.set(dx,END());U.rear.value.set(carX,yaw,0);
   // The whole chassis pitches with the pyramid face so the wheels stay on the
   // stone ramp; the body keeps only its suspension dive/squat on top of that.
   // In the air the path drops steeply, but the car holds a shallow glide
   // attitude instead of turning its whole underbody to the chase camera.
   const chassisTilt=Math.max(skyTilt,-.22);
   hero.position.set(carX,elev,0);hero.rotation.set(chassisTilt,yaw,0,'YXZ');
   const airH=menu?0:(race.airHeight||0);
   const groundY=(!menu&&airH>.01)?.018:elev+.018;
   heroShadow.position.set(carX,Math.abs(carX)>7.55?Math.max(groundY,.135):groundY,0);
   heroShadow.rotation.set(-PI/2,yaw,0,'YXZ');
   heroShadow.material.opacity=clamp(.86-airH*.006,.16,.86);
   const shadowGrow=1+Math.min(.55,airH*.0045);
   heroShadow.scale.set(3.55*shadowGrow,6.35*shadowGrow,1);
   for(const w of wings){
    const show=wingOpen>.015;w.mesh.visible=show;
    if(show){
     const k=.4+.6*wingOpen;
     w.mesh.scale.set(-w.side*wingW*k,wingH*k,1);
     w.mesh.material.opacity=wingOpen*.92;
    }
   }
   const lift=menu?0:Math.min(1,Math.abs(race.speed)/85),turn=menu?0:race.steer;
   const roll=lift*(turn*.018+follow*.039);
   const pitch=menu?0:lift*(race.brake?-.017:.008*fx);
   player.rotation.set(pitch,0,roll,'ZXY');
   player.position.y=menu?0:lift*(.002*Math.sin(pos*.97)+.0014*Math.sin(pos*3.13));

   for(const {hub,wheel,bracket,side,front} of wheels){

    const steer=front?clamp(slip*.83-turn*.142,-.49,.49)*(1+side*turn*.05):0;
    hub.rotation.y=(side<0?PI:0)+steer;
    wheel.rotation.x=-side*pos/.358;
   }
  for(let h of halo)h.material.opacity=U.braking.value?.82:menu?.62:.50;
  for(const glow of headGlows){glow.visible=headOn>.02;if(glow.visible)glow.material.opacity=.08+.42*headOn}
  for(const pool of headBeams){pool.visible=headOn>.02;if(pool.visible)pool.material.opacity=.18*headOn}
  // R23: only air with enough scatter gets the visible beams; the gate is
  // exactly zero for clear and sunset, so their frames stay unchanged.
  const veilGate=headOn<=.22?0:clamp((headOn-.22)/.33,0,1);
  const veilAir=clamp(.25+w.fog*.5+w.rain*.45+w.storm*.35,0,1);
  for(const b of headVeils){
   const on=veilGate>0;b.veil.visible=on;
   if(!on)continue;
   b.veil.worldToLocal(beamCam.copy(camera.position));
   b.mat.uniforms.camL.value.copy(beamCam);
   b.mat.uniforms.density.value=veilGate*(veilAir*.12+w.night*.05)*(menu?.55:1);
  }
  for(const j of jets){
   j.visible=fx>.02||jet>.02;
   if(j.visible){
    j.material.opacity=.42*fx+.46*jet+.24*punch;
    j.scale.set(.82+.72*jet+punch,.65+.41*jet+.42*punch,1);
   }
  }
  // Road, traffic, pads and scenery use the same projected centerline.
  let slope=0;center[0]=0;
  for(let j=1;j<center.length;j++){const turn=menu?0:curve(pos+j*2-1)*turnScale;center[j]=center[j-1]+2*slope+turn;slope+=turn*2}
  for(let j=0;j<=spans;j++){
   const u=j*2-12,x=at(u),lift=skyLift(pos+u);
   for(let k=0;k<stride;k++){
    const px=profile[k][0];
    // The pyramid face fills the space beside the ramp, so lift only the
    // asphalt and shoulders. The outer terrain stays at ground level; a wide
    // sand apron would bury the pyramid and turn the climb into a hill.
    P.setXYZ(j*stride+k,x+px,profile[k][1]+(lift&&Math.abs(px)<=PYRAMID_ROAD_HALF?lift:0),-u);
   }
  }
  P.needsUpdate=true;
  for(let inst of parts)inst.count=0;
  const time=menu?0:race.ambience;U.worldTime.value=time;
  if(route.theme==='pyramid'){
   if(route.pyramids)for(const e of route.pyramids){
    // Centre the truncated pyramid under the top deck: its far top edge sits
    // at e.launch, the deck runs from e.rampEnd to e.launch and the road climbs
    // the near face. Cull by the centre, drawing it early enough to loom over
    // the horizon during the approach.
    // From 1 km out the pyramid grows from the horizon as real geometry;
    // everything drawn here is still inside the 1.3 km terrain strip.
    const cu=e.launch-e.top-pos;if(cu>1000||cu< -190)continue;
    const cx=at(cu);
    // The stunt pyramid is a rigid 288 m structure on a curving road. Turn it
    // with the road at its own depth so the ramp, near face and deck stay one
    // model as the player approaches through a bend, instead of the pyramid
    // staying screen-aligned while the terrain sweeps around it.
    const pyaw=orient(cu),pycos=Math.max(.5,Math.cos(pyaw));
    // The road is built in camera-depth slices, so a long rigid object lying
    // across a turned section must also stretch along its own depth axis to
    // stay glued to the ramp. At the straight event pycos is 1 and the
    // pyramid is its normal 288 m self; through the approach bend this keeps
    // the base edge, ramp, deck and launch edge in one plane with the road.
    pyramid(cx,0,-cu,pyaw,e.base,e.height,e.base/pycos);
    // A pair of monumental neighbours turns the event into an actual pyramid
    // complex rather than a single ramp sticking out of the sand. Their
    // pointed, gilded tops frame the flat launch deck of the stunt pyramid.
    const uA=cu-26,uB=cu+30;
    peak(at(uA)+e.base+108,.05,-uA,orient(uA),90,86,90);
    peak(at(uB)-e.base-94,.05,-uB,orient(uB),76,70,76);
    // Gilded obelisks at the foot of the ramp and either side of the launch
    // deck; their human scale makes the 140 m pyramid feel monumental.
    const bu=e.start-pos-2;
    if(bu>-40&&bu<520){const bx=at(bu),by=orient(bu);for(const s of [-1,1])obelisk(bx+s*13.4,0,-bu,by)}
    const ou=e.launch-pos-3;
    if(ou>-50&&ou<520){const ox=at(ou),oy=orient(ou);for(const s of [-1,1])obelisk(ox+s*12.1,e.height-.06,-ou,oy,.8,.8,.8)}
    // Aerial energy rings stay anchored to the glide arc until collected.
    // A collected ring leaves a brief expanding flare at the car's position.
    if(!menu&&race?.rings)for(const ring of race.rings){
     const u=ring.z-pos;if(u< -8||u>355)continue;
     const rx=at(u)+ring.x,ry=skyHeight(ring.z)+.95,ryaw=orient(u);
     if(ring.taken){
      if(ring.at!==undefined){
       const age=race.ambience-ring.at;
       if(age>=0&&age<.42){const k=age/.42,size=1.7+k*7;ringBurst(rx,ry,-u,ryaw,size,size,0,0,.9*(1-k)*(1-k))}
      }
      continue;
     }
     ringHalo(rx,ry,-u,ryaw,8.8,8.8,1);
     ringGold(rx,ry,-u,ryaw);
     ringAqua(rx,ry,-u,ryaw);
    }
   }
   for(let j=Math.floor((pos-200)/430);j*430<pos+760;j++){
    const z=j*430+150+((j*53)%80),u=z-pos;
    if(u>760||u< -160)continue;
    if(route.pyramids?.some(e=>Math.abs(z-(e.launch-e.top))<330))continue;
    const side=j%2?1:-1,b=48+((j*17)%26);
    peak(at(u)+side*(b+70+((j*11)%26)),.04,-u,orient(u),b,b*(.88+((j*7)%5)*.05),b);
   }
   landmarks(pos,at,orient,time);
  }else{
   district.move(pos,at,orient);landmarks(pos,at,orient,time);
   if(route.theme==='sakura'){
    if(!orchard)orchard=createBlossoms(scene,U,batch);
    orchard(pos,at,orient,time);
   }
  }
  {
   // At the floor of adaptive resolution, cut landmark and prop instances in
   // half as a last-resort guard. Ultra keeps its full set until that floor;
   // balanced regains full density with the next resolution step up.
   const quality=detailLodFor(drivePrefs.quality,adaptive);
   details.update(pos,at,orient,time,quality);
   sculpt.update(pos,at,orient,time,quality);
   if(playfield.dataset.detailLod!==quality)playfield.dataset.detailLod=quality;
  }
  const stop=285,lamps=[0,1,5,8,11].includes(track);
  for(let s of [-1,1]){
   const open=track!==12&&track!==11&&(track!==8||s>0)&&(track!==1||s>0);
   for(let j=Math.floor((pos-10)*.5);j*2-pos<stop;j++){
    let u=j*2-pos,a=at(u),delta=at(u+2)-a;
    const railY=skyLift(pos+u+1),railPitch=Math.atan(skySlope(pos+u+1));
    (open?airyRail:rail)(a+delta*.5+s*7.46,railY,-u-1,-Math.atan(delta*.5),1,1,Math.sqrt(1+delta*delta*.25),railPitch);
    if(j%3===0)strut(a+s*7.46,skyLift(pos+u),-u,orient(u),1,open?.77:1,1)
   }
   if(track<3){
    const step=track===2?18:track===1&&s>0?54:26,shift=s>0?16:5;
    for(let j=Math.floor((pos-20)/step);j*step-pos<stop;j++){
     let u=j*step+shift+1.8*Math.sin(j*3.73+s)-pos;if(u< -8)continue;
     let x=at(u)+s*(9.12+.21*Math.cos(j*51.4)),h=9.42+1.59*Math.sin(j*44.5+s*17);
     if(track<2){palm[Math.abs((j+(s+1)/2)%2)](x,h*.5-.08,-u,0,h*.625,h,1);palmShadow(x,.132,-u,0,h*.20,h*.30,1,-PI/2)}
     else rock(x+s*2.4,-.14,-u,j*.538,.85,.7+.37*Math.sin(j*7.23),1.1);
    }
   }
   if(route.theme==='pyramid')for(let j=Math.floor((pos-20)/43);j*43-pos<stop;j++){
    const u=j*43+11-pos;if(u< -8)continue;
    // Palms keep clear of the pyramid footprint, so only the open desert
    // stretches before the ramp and after the landing zone grow oases.
    const z=pos+u;
    if(route.pyramids?.some(e=>z>e.start-6&&z<e.launch+134))continue;
    const k=.5+.5*Math.sin(j*9.37+s*2.6),h=5.1+2.7*k,x=at(u)+s*(10.6+5.2*k);
    palm[Math.abs((j+(s+1)/2)%2)](x,h*.5-.08,-u,0,h*.625,h,1);
    palmShadow(x,.132,-u,0,h*.18,h*.26,1,-PI/2);
   }
   if(lamps)for(let j=Math.floor((pos-24)/32);j*32-pos<stop;j++){
    const u=j*32+14-pos;if(u< -7)continue;
    const x=at(u)+s*7.989;
    lampInst(x,0,-u,s===1?0:PI);lampGlow(x-2.01*s,7.48,-u+.18,0,2.26,1.88);lampCone(x-2.01*s,3.78,-u+.03,0,5.2,7.3)
   }
   if(!menu)for(let j=Math.floor(pos/14);j*14-pos<stop;j++){
    let u=j*14-pos;if(curve(j*14+9)*s>-.2)continue;let x=at(u)+s*7.797;
    stick(x,.84,-u,0);arrow(x,1.774,-u+.068,-s*.26,-s*1.66,1.02)
   }
  }
  let active=0;
  if(!menu){
   for(const m of approaches(route)){
    const u=m.z-pos;if(u>stop)break;if(u< -7)continue;
    const x=at(u)+m.side*7.78,y=skyLift(pos+u);
    stick(x,.84+y,-u,0);markers[m.metres](x,1.94+y,-u+.08,-m.side*.11,1.7,1.02);
   }
   for(let v of race.cars){
    const u=v.z-pos;if(u< -4.51||u>stop||active>=opponents.length)continue;
    const a=opponents[active++],x=at(u)+v.x,turn=orient(u),depth=zCam+u;
    const roadY=skyLift(v.z);
    a.root.visible=true;a.root.position.set(x,roadY,-u);
    a.root.rotation.set(roadY?Math.atan(skySlope(v.z)):0,turn,0,'YXZ');
    const px=2.1*f/depth,near=nearTraffic(nearby.get(v),px);
    nearby.set(v,near);
    a.body.material=paints[v.color];a.body.geometry=near?simple:distant;
    a.tag.visible=!!v.rival&&u<99;a.tag.scale.setScalar(clamp(.32+.009*u,.26,.974));a.tag.position.y=1.61+Math.max(0,u*.007);
    if(near&&px>44&&roadY<.01){
     const cos=Math.cos(turn),sin=Math.sin(turn),eye=(xCam-x)*cos-depth*sin;
     const side=Math.sign(eye);
     if(Math.abs(eye)>1.06){
      for(const [z,outer] of trafficAxles){
       trafficRim(x+side*outer*cos+z*sin,.358+roadY,-u-side*outer*sin+z*cos,turn+(side<0?PI:0),1,1,1,-side*v.z/.358);
      }
     }
    }
    a.tail.visible=u<43;a.shadow.visible=u<92;
   }
   // Touchdown kicks up a short horizontal ring of light under the wheels,
   // anchored at the landing point so it falls behind as the car accelerates.
   if(race.landAt!=null){
    const age=race.ambience-race.landAt;
    if(age>=0&&age<.7){
     const u=race.landZ-pos;
     if(u>-30&&u<90){
      // Two short waves: an inner ring under the wheels and a wider one that
      // follows a beat later, so touchdown reads even on the bright sand road.
      for(const [delay,dur,start,grow,strength] of [[0,.55,3.4,10,1],[.09,.45,2.4,7,.75]]){
       const a=age-delay;if(a<0||a>=dur)continue;
       const k=a/dur,size=start+k*grow;
       ringBurst(at(u)+race.landX,skyLift(race.landZ)+.06,-u,orient(u),size,size,-PI/2,0,.95*strength*(1-k)*(1-k));
      }
     }
    }
   }
   const boostPulse=.5+.5*Math.sin(time*6.4);
   boostSignMat.opacity=.78+.22*boostPulse;boostGlowMat.opacity=.58+.24*boostPulse;
   for(let p of race.pads){let u=p.z-pos;if(p.taken||u< -4||u>190)continue;const px=p.x+at(u),py=skyLift(p.z),turn=orient(u);
    pad(px,py+.023,-u,turn,2.77,5.6,1,-PI*.5);
    padGlow(px,py+.031,-u,turn,4.5,7.7,1,-PI*.5);
    boostGate(px,py+3.12+.10*Math.sin(time*5.2+u*.07),-u,turn,2.95,1.48);
    for(const s of [-1,1])boostBeam(px+s*1.55,py+1.55,-u,turn,.8,3.15);
   }
   const end=END()-pos;if(end<stop){const x=at(end);finishBoard(x,6.18,-end,0,14.6,1.83);for(let s of [-1,1])finishPole(x+7.12*s,3.5,-end,0)}
  }
  for(;active<opponents.length;active++)opponents[active].root.visible=false;
  for(let instance of parts){
    instance.visible=instance.count!==0;
    if(instance.count){
     instance.instanceMatrix.addUpdateRange(0,instance.count*16);
     instance.instanceMatrix.needsUpdate=true;
    }
   }
  tyreFX(menu?null:race);
  ambient.update({race,menu,pos,at,time,f,ratio:screen.height/H,quality:drivePrefs.quality,theme:route.theme,seed:route.seed,night:U.night.value,rain:U.rain.value,storm:U.storm.value,fog:U.fog.value,sunPower:U.sunPower.value});
  // Real sun shadows: one orthographic depth pass aligned to the sun. Opaque
  // casters swap to depth materials; palms use an alpha-tested depth material
  // so their leaf cut-outs cast leaf-shaped shadows instead of full quads.
  const qNow=drivePrefs.quality;
  const hiQ=qNow==='ultra'||qNow==='cinematic';
  const shadowSize=hiQ?(adaptive<.72?1024:2048):qNow==='balanced'?(adaptive<.7?768:1024):0;
  const shadowNow=typeof performance!=='undefined'&&typeof performance.now==='function'?performance.now():shadowLastStamp+33.34;
  const shadowCadence=adaptive<.72?50:33.34;
  const sunDelta=Math.abs(shadowLastSun.x-U.sunbeam.value.x)+Math.abs(shadowLastSun.y-U.sunbeam.value.y)+Math.abs(shadowLastSun.z-U.sunbeam.value.z);
  if(shadowLastTrack!==track||shadowLastQuality!==qNow||shadowLastSize!==shadowSize||sunDelta>.018||Math.abs(shadowLastSunPower-w.sun)>.035)shadowDirty=true;
  if(shadowSize>0){
   if(!shadowRT||shadowW!==shadowSize){
    if(shadowRT){shadowRT.depthTexture?.dispose?.();shadowRT.dispose()}
    shadowRT=new T.WebGLRenderTarget(shadowSize,shadowSize,{depthBuffer:true,stencilBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
    const dt=new T.DepthTexture(shadowSize,shadowSize);dt.type=T.UnsignedIntType;dt.format=T.DepthFormat;dt.minFilter=dt.magFilter=T.NearestFilter;
    shadowRT.depthTexture=dt;shadowW=shadowSize;shadowDirty=true;
   }
   U.shadowMap.value=shadowRT.depthTexture;
   U.shadowTexel.value.set(1/shadowSize,1/shadowSize);
   U.shadowStrength.value=(hiQ?.92:.80)*(.26+.74*w.sun);
   if(shadowDirty||shadowNow-shadowLastStamp>=shadowCadence){
    shadowCam.position.set(carX,elev+1.0,0).addScaledVector(U.sunbeam.value,190);
    shadowCam.up.set(0,1,0);shadowCam.lookAt(carX,elev+1.0,0);shadowCam.updateMatrixWorld(true);
    shadowMatrix.multiplyMatrices(shadowCam.projectionMatrix,shadowCam.matrixWorldInverse);
    shadowMatrix.premultiply(shadowBias);
    U.shadowMatrix.value.copy(shadowMatrix);
    casterList.length=0;hideList.length=0;restoreObj.length=0;restoreMat.length=0;
    collectShadow(scene);
    for(const o of casterList){
     const ti=treeMats.indexOf(o.material);
     restoreObj.push(o);restoreMat.push(o.material);o.material=ti>=0?treeDepth[ti]:depthMat;
    }
    renderer.setRenderTarget(shadowRT);
    renderer.render(scene,shadowCam);
    for(let i=0;i<restoreObj.length;i++)restoreObj[i].material=restoreMat[i];
    for(const o of hideList)o.visible=true;
    restoreObj.length=0;restoreMat.length=0;casterList.length=0;hideList.length=0;
    renderer.setRenderTarget(null);
    shadowLastStamp=shadowNow;shadowLastTrack=track;shadowLastQuality=qNow;shadowLastSize=shadowSize;shadowLastSun.copy(U.sunbeam.value);shadowLastSunPower=w.sun;shadowDirty=false;
   }
  }else{
   U.shadowStrength.value=0;U.shadowMap.value=null;shadowDirty=true;
  }
  // Dynamic cube reflection from the car's eye point. Hide the hero, sky,
  // particles and additive sprites so only the world is reflected.
  const envOn=qNow!=='fast'&&adaptive>=.66;
  const envEvery=(hiQ?4:8)*(adaptive<.9?2:1);
  if(envOn&&(envFrame%envEvery===0||envTrack!==track||envQuality!==qNow)){
   envFrame=0;envTrack=track;envQuality=qNow;
   hideList.length=0;
   collectEnvHide(scene);
   envBg.setRGB(U.mist.value.x,U.mist.value.y,U.mist.value.z);scene.background=envBg;
   // Break the sampler feedback loop: the scene must not sample the cube
   // target that is currently being rendered into.
   U.envCube.value=null;U.envMix.value=0;
   cubeCam.position.set(carX,elev+1.05,0);
   cubeCam.update(renderer,scene);
   U.envCube.value=cubeRT.texture;
   scene.background=null;
   for(const o of hideList)o.visible=true;
   hideList.length=0;
   renderer.setRenderTarget(null);
  }
  envFrame++;
  U.envMix.value=!envOn?0:qNow==='cinematic'?.79:hiQ?.66:.42;
  reflectWet(qNow==='cinematic'&&adaptive>.90&&!route.pyramids?clamp((w.wet-.35)*1.94,0,1):0);
  // Project the sun for screen-space shafts and derive a restrained speed blur.
  camera.updateMatrixWorld();
  sunWorld.copy(camera.position).addScaledVector(U.sunbeam.value,1000);
  sunNDC.copy(sunWorld).project(camera);
  const sunUV={x:sunNDC.x*.5+.5,y:sunNDC.y*.5+.5};
  // Cloud cover and rain occlude the sun disc, so shafts fade under overcast
  // instead of shining through a solid cloud deck.
  const sunVisible=(sunNDC.z>-1&&sunNDC.z<1&&Math.abs(sunNDC.x)<1.12&&Math.abs(sunNDC.y)<1.12)?(1-clamp((w.cloud-.32)/.63,0,1))*(1-clamp(w.rain*.6+w.storm*.4,0,.75))*(1-w.night):0;
  // 7.0.2: gameplay keeps zero speed blur. The corridor guard stays in the
  // shader for optional photo modes, but normal driving never softens the road.
  const motion=0;
  // Weather particles use the same car-relative frame and final camera values.
  updateRoadMist(w,carX,pos,time,quality,U.night.value,menu);
  weatherFX.update(w,menu?null:race,menu,carX,time,quality,f,screen.height/H);
  post.render(scene,camera,{motion,sunUV,sunVisible,exposure:clamp(w.exposure,.82,1.0),night:U.night.value,time,saturation:w.sat,temp:w.temp,flash:w.lightning,rain:clamp(w.rain*(.84+w.wet*.16),0,1),golden,haze:clamp(w.fog+w.rain*.22+w.storm*.18,0,1),bloom:(.80+.06*clamp(w.sun,0,1)+.10*clamp(w.night,0,1))*(1-clamp(w.fog*.25+w.rain*.08,0,.24))});
  if(gl.isContextLost?.())return;
  if(screen.dataset.look!==quality)playfield.dataset.look=quality;
  if(screen.dataset.ready!=='yes'){
   screen.dataset.ready='yes';playfield.dataset.graphics='ready';$('start').disabled=false;
  }
 }
 return {update,renderer}
}
// WebGL2 is the sole renderer. Losing its context freezes the race clock and
// releases all held controls. On restoration Three reuploads the same scene.
function graphicsIssue(message,err){
 if(err)console.warn(err);
 if(driving())pauseRace('图形中断');
 clearKeys();gpuFailed=true;
 playfield.dataset.graphics='lost';$('world').dataset.ready='no';
 $('gpuMessage').textContent=message;$('gpuAlert').hidden=false;
 $('start').disabled=true;
}
function render(){
 if(playfield.hidden||gpuFailed)return;
 try{if(!stage)stage=createStage();stage.update()}
 catch(err){graphicsIssue('本版需要 WebGL 2。请更新系统 WebView 或用支持硬件加速的浏览器打开。',err)}
}
function installGraphics(){
 const world=$('world');
 world.addEventListener('webglcontextlost',e=>{
  e.preventDefault();graphicsIssue('图形连接中断，正在尝试恢复。重新加载会结束当前比赛。');
 });
 world.addEventListener('webglcontextrestored',()=>{
  // Three's own event handler reinitializes WebGL state synchronously.
  setTimeout(()=>{gpuFailed=false;$('gpuAlert').hidden=true;resize()},0);
 });
 $('retryGL').addEventListener('click',()=>location.reload());
 let heldSpin=null;
 $('world').addEventListener('pointerdown',e=>{if(!menu||state!=='home')return;heldSpin={id:e.pointerId,x:e.clientX,angle:showroomAngle};$('world').setPointerCapture(e.pointerId)});
 $('world').addEventListener('pointermove',e=>{if(!heldSpin||heldSpin.id!==e.pointerId||playfield.hidden||!menu)return;showroomAngle=clamp(heldSpin.angle+(e.clientX-heldSpin.x)/W*3.64,-1.48,1.48);render()});
 $('world').addEventListener('lostpointercapture',()=>{heldSpin=null});
}
