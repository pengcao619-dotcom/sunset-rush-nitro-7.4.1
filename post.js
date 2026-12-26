// HDR post pipeline. Fast renders straight to the canvas; balanced, ultra and
// cinematic render into a half-float scene target, add depth-based ambient
// occlusion, quarter-resolution bloom, screen-space sun shafts, restrained
// filmic grading and FXAA. Gameplay keeps motion blur, DOF and chromatic
// aberration at zero; the shader paths remain for optional photo modes.
function postSamplesFor(base,adaptive){
 return base&&adaptive>=.75?base:0;
}
function createPost(renderer){
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const scene=new T.Scene(),plane=new T.PlaneGeometry(2,2);
 const quad=new T.Mesh(plane,null);quad.frustumCulled=false;scene.add(quad);
 const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const material=(fragmentShader,uniforms)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader,uniforms,depthTest:false,depthWrite:false});
 const gl=renderer.getContext?.();
 const isWebGL2=renderer.capabilities?.isWebGL2??!!(typeof WebGL2RenderingContext!=='undefined'&&gl&&gl instanceof WebGL2RenderingContext);
 const hdr=!!(isWebGL2&&renderer.extensions?.has&&(renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float')));
 const hasDepth=!!T.DepthTexture;
 const pre=material(`
uniform sampler2D tScene;uniform vec2 texel;uniform float threshold,knee;
varying vec2 vUv;
vec3 bright(vec2 uv){
 vec3 c=texture2D(tScene,uv).rgb;
 float l=max(c.r,max(c.g,c.b));
 float k=clamp((l-threshold+knee)/(2.*max(.001,knee)),0.,1.);
 return c*(k*k*max(0.,l-threshold)/max(l,.0001));
}
void main(){
 vec2 o=texel;
 // Quarter-resolution bloom target covers 4x4 full-res pixels; sample at
 // +/-1 full-res texel so each bilinear tap averages a 2x2 block and the four
 // taps cover the whole footprint instead of only its centre four texels.
 vec3 c=bright(vUv+vec2(-1.,-1.)*o)+bright(vUv+vec2(1.,-1.)*o)+bright(vUv+vec2(-1.,1.)*o)+bright(vUv+vec2(1.,1.)*o);
 gl_FragColor=vec4(c*.25,1.);
}`,{tScene:{value:null},texel:{value:new T.Vector2()},threshold:{value:.86},knee:{value:.28}});
 const blur=material(`
uniform sampler2D tInput;uniform vec2 step;
varying vec2 vUv;
void main(){
 vec3 c=texture2D(tInput,vUv).rgb*.227027;
 c+=(texture2D(tInput,vUv+step*1.3846).rgb+texture2D(tInput,vUv-step*1.3846).rgb)*.316216;
 c+=(texture2D(tInput,vUv+step*3.2308).rgb+texture2D(tInput,vUv-step*3.2308).rgb)*.070270;
 gl_FragColor=vec4(c,1.);
}`,{tInput:{value:null},step:{value:new T.Vector2()}});
 const ssao=material(`
uniform sampler2D tDepth;uniform vec2 texel;uniform float cameraNear,cameraFar,radius,bias,strength;
varying vec2 vUv;
float lin(float d){float z=d*2.-1.;return (2.*cameraNear*cameraFar)/(cameraFar+cameraNear-z*(cameraFar-cameraNear));}
float aoTap(vec2 off,float z){
 float nz=lin(texture2D(tDepth,vUv+off).x);
 float diff=z-nz;
 return smoothstep(bias,radius,diff)*(1.-smoothstep(radius*2.,radius*8.,abs(diff)));
}
void main(){
 float d=texture2D(tDepth,vUv).x;
 float z=lin(d);
 if(z>cameraFar*.9){gl_FragColor=vec4(1.);return;}
 float px=clamp(radius*26./max(z,1.),1.,7.5);
 vec2 s=texel*px;
 float o=0.;
 o+=aoTap(vec2(s.x,0.),z);o+=aoTap(vec2(-s.x,0.),z);
 o+=aoTap(vec2(0.,s.y),z);o+=aoTap(vec2(0.,-s.y),z);
 vec2 dg=s*.7071;
 o+=aoTap(dg,z);o+=aoTap(-dg,z);o+=aoTap(vec2(dg.x,-dg.y),z);o+=aoTap(vec2(-dg.x,dg.y),z);
 float ao=1.-clamp(o*.125*strength,0.,.92);
 gl_FragColor=vec4(vec3(ao),1.);
}`,{tDepth:{value:null},texel:{value:new T.Vector2()},cameraNear:{value:.1},cameraFar:{value:1600},radius:{value:1.35},bias:{value:.045},strength:{value:1}});
 const comp=material(`
uniform sampler2D tScene,tBloom,tAO,tDepth;
uniform vec2 texel,sunUV;
uniform float strength,saturation,contrast,vignette,exposure,aoStrength,sharpness,god,sunVisible,motion,chroma,night,time,cameraNear,cameraFar,dof,flash,rainLens,temp,weatherSat,bloomScale,haze,golden,cinema;
varying vec2 vUv;
float hash21(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float lin(float d){float z=d*2.-1.;return (2.*cameraNear*cameraFar)/(cameraFar+cameraNear-z*(cameraFar-cameraNear));}
vec3 grade(vec3 c){
 // ACES-style filmic response in a linear-light intermediate. The old
 // display-space shoulder kept mid-tones flat and let saturated paint,
 // taillights and shop signs clip to primary colours. A real film curve
 // compresses highlights toward white, deepens shadows and desaturates only
 // the brightest colours, which is what makes sunlit paint read as a material
 // instead of an emissive patch. The 0.94 bias keeps middle grey close to the
 // previous calibrated exposure after the sRGB decode/encode pair.
 c=max(c,0.)*exposure*.94;
 c=pow(c,vec3(2.2));
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,0.,1.),vec3(1./2.2));
 // Gentle highlight rolloff: the brightest saturated pixels drift toward
 // white like film, so taillights and signs keep detail instead of clipping
 // to a flat neon patch.
 float peak=max(c.r,max(c.g,c.b));
 float hlLum=dot(c,vec3(.2126,.7152,.0722));
 c=mix(c,vec3(hlLum),smoothstep(.82,1.05,peak)*.15);
 float hazeK=clamp(haze,0.,1.);
 // Rain and fog flatten contrast slightly before grading, keeping the
 // foreground in the same air as the hazed distance.
 c=(c-.46)*contrast*(1.-hazeK*.10)+.46;
 float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,saturation*weatherSat);
 c*=vec3(1.+temp*.34+golden*.040,1.+temp*.03+golden*.006,1.-temp*.34-golden*.036);
 c=(c-.5)*(1.+cinema*.022)+.5;
 // Keep only a trace of the teal-shadow / warm-highlight split; stronger
 // values read as a game colour filter rather than natural light.
 vec3 shadowTint=mix(vec3(-.004,.001,.006),vec3(-.001,.004,.009),night);
 vec3 highTint=mix(vec3(.007,.004,-.002),vec3(.004,.006,.010),night);
 c+=mix(shadowTint,highTint,smoothstep(.08,.86,l))*mix(1.,1.38,cinema);
 // Atmospheric veil lifts only the shadows toward the sky's haze colour, so
 // clear evenings keep their blacks while rain/fog gain real depth.
 float lum=dot(c,vec3(.299,.587,.114));
 vec3 airCol=mix(vec3(.78,.81,.86),vec3(.30,.36,.48),clamp(night,0.,1.));
 c=mix(c,airCol,hazeK*.16*(1.-smoothstep(.10,.78,lum)));
 // Night shadow lift: phone OLED panels crush near-black shadows, so a pure
 // film curve turns the night road into a flat black sheet. A gentle gamma
 // lift (exponent <1) opens shadows and mid-tones while leaving highlights
 // untouched; it fades in with the night factor so dusk keeps its contrast,
 // and thins out in haze so foggy nights do not turn milky grey.
 float nightK=clamp(night,0.,1.)*(1.-hazeK*.30);
 c=pow(clamp(c,0.,1.),vec3(mix(1.,.86,nightK)));
 return c;
}
void main(){
 vec2 uv=vUv;
 float lensDrop=0.;
 if(rainLens>.001){
  vec2 lp=uv*vec2(17.,9.5);vec2 lc=floor(lp),lf=fract(lp)-.5;
  vec2 centre=vec2(hash21(lc+3.1),hash21(lc+7.7))-.5;
  float d=length(lf-centre);
  lensDrop=(1.-smoothstep(.06,.36,d))*step(.55,hash21(lc));
  uv+=(lf-centre)*lensDrop*.005*rainLens;
 }
 float z=lin(texture2D(tDepth,uv).x);
 vec2 center=vec2(.5,.47);
 float edge=smoothstep(.06,.62,length((uv-.5)*vec2(1.,.86)));
 float nearMask=1.-smoothstep(2.2,7.0,z);
 // Keep the central road corridor sharp at every speed; only the peripheral
 // scenery receives speed blur so lane paint and surface grain stay readable.
 float corridor=(1.-smoothstep(.08,.34,abs(uv.x-.5)))*(1.-smoothstep(.58,.98,uv.y));
 float mb=motion*edge*(1.-nearMask*.9)*(1.-corridor*.88);
 // Share the centre tap with scene-only sharpening (gameplay motion is zero).
 vec3 sceneBase=texture2D(tScene,uv).rgb;
 vec3 c;
 if(mb>.001){
  vec3 sum=vec3(0.);float wsum=0.;
  for(int i=0;i<6;i++){
   float t=float(i)/5.;
   vec2 o=(center-uv)*mb*.034*t;
   float w=1.-t*.55;
   sum+=texture2D(tScene,uv+o).rgb*w;wsum+=w;
  }
  c=sum/wsum;
 }else c=sceneBase;
 if(chroma>.0001){
  vec2 dir=(uv-.5)*chroma*edge;
  c.r=mix(c.r,texture2D(tScene,uv+dir).r,.7);
  c.b=mix(c.b,texture2D(tScene,uv-dir).b,.7);
 }
 // Deep-focus driving view: keep the far-field depth-of-field path available
 // for photo modes, but gameplay presets set dof to zero so distant road,
 // buildings and trees stay legible.
 if(dof>.001){
  float far=smoothstep(110.,260.,z);
  float r=dof*far;
  vec2 o=texel*4.2*r;
  vec3 soft=(texture2D(tScene,uv+vec2(o.x,o.y)).rgb+texture2D(tScene,uv+vec2(-o.x,o.y)).rgb+texture2D(tScene,uv+vec2(o.x,-o.y)).rgb+texture2D(tScene,uv+vec2(-o.x,-o.y)).rgb)*.25;
  c=mix(c,soft,far*.6);
 }
 if(aoStrength>.001){
  vec2 a=texel*1.6;
  float ao=texture2D(tAO,uv).x*.4;
  ao+=texture2D(tAO,uv+vec2(a.x,0.)).x*.15;
  ao+=texture2D(tAO,uv-vec2(a.x,0.)).x*.15;
  ao+=texture2D(tAO,uv+vec2(0.,a.y)).x*.15;
  ao+=texture2D(tAO,uv-vec2(0.,a.y)).x*.15;
  c*=mix(1.,clamp(ao,0.,1.),aoStrength);
 }
 // 5-tap tent at quarter-res keeps the upsampled glow smooth and round
 // instead of showing blocky bloom cells on thin highlights.
 vec2 bt=texel*4.;
 vec3 bloom=texture2D(tBloom,uv).rgb*.44;
 bloom+=(texture2D(tBloom,uv+vec2(bt.x,0.)).rgb+texture2D(tBloom,uv-vec2(bt.x,0.)).rgb+texture2D(tBloom,uv+vec2(0.,bt.y)).rgb+texture2D(tBloom,uv-vec2(0.,bt.y)).rgb)*.14;
 bloom*=mix(vec3(1.03,1.0,.94),vec3(.90,.96,1.08),clamp(night,0.,1.));
 c+=bloom*strength*bloomScale;
 if(sunVisible>.01&&god>.001){
  vec2 sd=sunUV-uv;
  float dist=length(sd);
  vec2 stp=sd*.085;
  vec3 rays=vec3(0.);
  for(int i=1;i<=7;i++){
   float t=float(i)/7.;
   vec3 b=texture2D(tBloom,uv+stp*t).rgb;
   rays+=b*(1.-t*.72);
  }
  rays/=4.2;
  float mask=exp(-dist*1.45)*smoothstep(0.,.055,dist);
  c+=rays*mix(vec3(1.,.72,.42),vec3(.62,.78,1.),night)*god*mask*sunVisible;
 }
 // Photographic lens glare: a wide lens pointed near the sun adds a soft
 // veiling glow, a faint horizontal streak and defocused aperture ghosts
 // along the sun-to-centre axis. All terms ride sunVisible and the same god
 // scalar that already degrades on balanced/adaptive tiles, and fade out once
 // the sky turns to night so they never double the moon's halo.
 if(sunVisible>.01){
  float flare=clamp(god/.18,0.,1.25)*(1.-smoothstep(.15,.55,night));
  float asp=clamp(texel.y/texel.x,.6,2.4);
  vec2 sd=uv-sunUV,sa=vec2(sd.x*asp,sd.y);
  float veil=exp(-length(sa)*5.0);
  c+=mix(mix(vec3(1.,.80,.56),vec3(1.,.66,.38),golden),vec3(.55,.70,1.),night)*veil*.018*sunVisible*flare;
  float streak=exp(-abs(sa.y)*150.)*exp(-abs(sa.x)*2.6);
  c+=mix(vec3(1.,.84,.64),vec3(1.,.66,.37),golden)*streak*.052*sunVisible*flare;
  vec2 away=vec2(.5)-sunUV;
  vec2 g1=vec2(.5)+away*1.35,g2=vec2(.5)+away*1.85,g3=vec2(.5)+away*2.35;
  float r1=1.-smoothstep(.028,.048,length((uv-g1)*vec2(asp,1.)));
  float r2=1.-smoothstep(.050,.090,length((uv-g2)*vec2(asp,1.)));
  float r3=1.-smoothstep(.016,.030,length((uv-g3)*vec2(asp,1.)));
  c+=(vec3(1.,.72,.46)*r1*.075+vec3(.56,.74,1.)*r2*.048+vec3(.86,.95,.72)*r3*.060)*sunVisible*flare;
 }
 if(sharpness>.001){
  // Detail must come from the scene, not the bloom/AO/flare composite.
  // Otherwise smooth glare was sharpened into a bright outline at silhouettes.
  vec3 base=sceneBase;
  vec3 n=texture2D(tScene,uv+vec2(0.,texel.y)).rgb;
  vec3 s=texture2D(tScene,uv-vec2(0.,texel.y)).rgb;
  vec3 e=texture2D(tScene,uv+vec2(texel.x,0.)).rgb;
  vec3 w=texture2D(tScene,uv-vec2(texel.x,0.)).rgb;
  vec3 lo=min(base,min(min(n,s),min(e,w)));
  vec3 hi=max(base,max(max(n,s),max(e,w)));
  vec3 detail=base-(n+s+e+w)*.25;
  // Bound the scene-only unsharp mask to the local range: no new white/black
  // extrema at rooflines, lane paint or the sun. Keep all existing light intact.
  vec3 sharpened=clamp(base+detail*sharpness,lo,hi);
  c+=sharpened-base;
 }
 c=grade(c);
 c+=vec3(.72,.82,1.)*flash*.22;
 c+=vec3(.55,.68,.9)*lensDrop*rainLens*.032;
 // Night keeps a weaker vignette so the frame edges still carry road, lamps
 // and scenery instead of crushing to black around a small lit centre.
 c*=1.-vignette*mix(1.,.55,clamp(night,0.,1.))*smoothstep(.36,.92,length((uv-.5)*vec2(1.,.92)));
 float n=fract(sin(dot(gl_FragCoord.xy+time*37.,vec2(12.9898,78.233)))*43758.5453);
 c+=(n-.5)*mix(.006,.010,cinema);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`,{tScene:{value:null},tBloom:{value:null},tAO:{value:null},tDepth:{value:null},texel:{value:new T.Vector2()},sunUV:{value:new T.Vector2(.5,.5)},strength:{value:.26},saturation:{value:1.025},contrast:{value:1.025},vignette:{value:.08},exposure:{value:.95},aoStrength:{value:.6},sharpness:{value:.14},god:{value:.18},sunVisible:{value:0},motion:{value:0},chroma:{value:0},night:{value:0},time:{value:0},cameraNear:{value:.1},cameraFar:{value:1600},dof:{value:0},flash:{value:0},rainLens:{value:0},temp:{value:0},weatherSat:{value:1},bloomScale:{value:1},haze:{value:0},golden:{value:0},cinema:{value:0}});
 const fxaa=material(`
uniform sampler2D tInput;uniform vec2 texel;
varying vec2 vUv;
void main(){
 vec3 nw=texture2D(tInput,vUv+vec2(-1.,-1.)*texel).rgb;
 vec3 ne=texture2D(tInput,vUv+vec2(1.,-1.)*texel).rgb;
 vec3 sw=texture2D(tInput,vUv+vec2(-1.,1.)*texel).rgb;
 vec3 se=texture2D(tInput,vUv+vec2(1.,1.)*texel).rgb;
 vec3 m=texture2D(tInput,vUv).rgb;
 float lNW=dot(nw,vec3(.299,.587,.114)),lNE=dot(ne,vec3(.299,.587,.114));
 float lSW=dot(sw,vec3(.299,.587,.114)),lSE=dot(se,vec3(.299,.587,.114));
 float lM=dot(m,vec3(.299,.587,.114));
 float lMin=min(lM,min(min(lNW,lNE),min(lSW,lSE))),lMax=max(lM,max(max(lNW,lNE),max(lSW,lSE)));
 if(lMax-lMin<.055){gl_FragColor=vec4(m,1.);return;}
 vec2 dir=vec2(-((lNW+lNE)-(lSW+lSE)),((lNW+lSW)-(lNE+lSE)));
 float reduce=max((lNW+lNE+lSW+lSE)*.03125,.0078125);
 float rcp=1./(min(abs(dir.x),abs(dir.y))+reduce);
 dir=clamp(dir*rcp,vec2(-8.),vec2(8.))*texel;
 vec3 a=.5*(texture2D(tInput,vUv+dir*(1./3.-.5)).rgb+texture2D(tInput,vUv+dir*(2./3.-.5)).rgb);
 vec3 b=a*.5+.25*(texture2D(tInput,vUv+dir*-.5).rgb+texture2D(tInput,vUv+dir*.5).rgb);
 float lB=dot(b,vec3(.299,.587,.114));
 // Blend only part of the way back to the edge estimate: smooth stair-steps
 // without erasing fine road grain and distant facade detail.
 gl_FragColor=vec4(mix(m,(lB<lMin||lB>lMax)?a:b,.48),1.);
}`,{tInput:{value:null},texel:{value:new T.Vector2()}});
 const presets={
  fast:{enabled:false,strength:0,threshold:.94,knee:.22,saturation:1,contrast:1,vignette:0,exposure:1,ao:0,sharpness:0,god:0,motion:0,chroma:0,dof:0},
  balanced:{enabled:true,strength:.18,threshold:.94,knee:.22,saturation:1.00,contrast:1.012,vignette:.04,exposure:1.06,ao:.48,sharpness:.09,god:.12,motion:0,chroma:0,dof:0},
  ultra:{enabled:true,strength:.26,threshold:.92,knee:.24,saturation:1.025,contrast:1.018,vignette:.05,exposure:1.08,ao:.60,sharpness:.13,god:.18,motion:0,chroma:0,dof:0},
  cinematic:{enabled:true,strength:.29,threshold:.93,knee:.22,saturation:1.015,contrast:1.035,vignette:.075,exposure:1.085,ao:.68,sharpness:.17,god:.25,motion:0,chroma:0,dof:0}
 };
 let quality='',active=presets.balanced,sceneRT=null,aoRT=null,aRT=null,bRT=null,ldrRT=null,width=0,height=0,samples=-1,desiredSamples=0;
 const bufferSize=new T.Vector2();
 function configure(next,adaptive=1){
  const changed=next!==quality;
  quality=next;active=presets[next]||presets.balanced;
  const ad=Number.isFinite(adaptive)?adaptive:1;
  if(changed){
   pre.uniforms.threshold.value=active.threshold;pre.uniforms.knee.value=active.knee;
   comp.uniforms.strength.value=active.strength;comp.uniforms.saturation.value=active.saturation;
   comp.uniforms.contrast.value=active.contrast;comp.uniforms.vignette.value=active.vignette;
   comp.uniforms.exposure.value=active.exposure;comp.uniforms.sharpness.value=active.sharpness;comp.uniforms.dof.value=active.dof;
  }
  comp.uniforms.aoStrength.value=hasDepth?active.ao*(ad<=.62?.55:ad<.75?.8:1):0;
  comp.uniforms.god.value=active.god*(ad<.75?.55:1);
  desiredSamples=postSamplesFor(0,ad);
 }
 function disposeTargets(){
  for(const t of [sceneRT,aoRT,aRT,bRT,ldrRT])if(t){t.depthTexture?.dispose?.();t.dispose()}
  sceneRT=aoRT=aRT=bRT=ldrRT=null;width=height=0;samples=-1;
 }
 function ensure(w,h){
  if(sceneRT&&width===w&&height===h&&samples===desiredSamples)return;
  disposeTargets();
  width=w;height=h;samples=desiredSamples;
  sceneRT=new T.WebGLRenderTarget(w,h,{depthBuffer:true,stencilBuffer:false,samples:0,type:hdr?T.HalfFloatType:T.UnsignedByteType,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  if(hasDepth){
   const dt=new T.DepthTexture(w,h);
   dt.type=T.UnsignedIntType;dt.format=T.DepthFormat;dt.minFilter=dt.magFilter=T.NearestFilter;
   sceneRT.depthTexture=dt;
  }
  const aw=Math.max(1,Math.floor(w/2)),ah=Math.max(1,Math.floor(h/2));
  const bw=Math.max(1,Math.floor(w/4)),bh=Math.max(1,Math.floor(h/4));
  const opts={depthBuffer:false,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
  aoRT=new T.WebGLRenderTarget(aw,ah,{...opts,type:T.UnsignedByteType});
  const bloomType=hdr?T.HalfFloatType:T.UnsignedByteType;
  aRT=new T.WebGLRenderTarget(bw,bh,{...opts,type:bloomType});bRT=new T.WebGLRenderTarget(bw,bh,{...opts,type:bloomType});
  ldrRT=new T.WebGLRenderTarget(w,h,{...opts,type:T.UnsignedByteType});
 }
 function pass(mat,target){
  quad.material=mat;
  renderer.setRenderTarget(target||null);
  renderer.render(scene,camera);
 }
 function render(scene3d,camera3d,opts={}){
  if(!active.enabled){
   renderer.setRenderTarget(null);renderer.render(scene3d,camera3d);return;
  }
  renderer.getDrawingBufferSize(bufferSize);
  const w=Math.max(1,Math.floor(bufferSize.x)),h=Math.max(1,Math.floor(bufferSize.y));
  ensure(w,h);
  renderer.setRenderTarget(sceneRT);renderer.render(scene3d,camera3d);
  const near=camera3d.near??.1,far=camera3d.far??1600;
  const useAO=active.ao>0&&hasDepth;
  if(useAO){
   ssao.uniforms.tDepth.value=sceneRT.depthTexture;ssao.uniforms.texel.value.set(1/width,1/height);
   ssao.uniforms.cameraNear.value=near;ssao.uniforms.cameraFar.value=far;
   ssao.uniforms.strength.value=1;
   pass(ssao,aoRT);
  }
  pre.uniforms.tScene.value=sceneRT.texture;pre.uniforms.texel.value.set(1/width,1/height);
  pass(pre,aRT);
  // Two separable blur rounds widen the glow without a full-resolution pass.
  for(let round=0;round<2;round++){
   const spread=round===0?1:2.15;
   blur.uniforms.tInput.value=aRT.texture;blur.uniforms.step.value.set(spread/aRT.width,0);
   pass(blur,bRT);
   blur.uniforms.tInput.value=bRT.texture;blur.uniforms.step.value.set(0,spread/aRT.height);
   pass(blur,aRT);
  }
  comp.uniforms.tScene.value=sceneRT.texture;comp.uniforms.tBloom.value=aRT.texture;
  comp.uniforms.tAO.value=useAO?aoRT.texture:null;comp.uniforms.tDepth.value=hasDepth?sceneRT.depthTexture:null;
  comp.uniforms.texel.value.set(1/width,1/height);
  comp.uniforms.cameraNear.value=near;comp.uniforms.cameraFar.value=far;
  const sun=opts.sunUV;
  if(sun)comp.uniforms.sunUV.value.set(sun.x??sun[0]??.5,sun.y??sun[1]??.5);
  comp.uniforms.sunVisible.value=opts.sunVisible||0;
  comp.uniforms.motion.value=active.motion*(opts.motion||0);
  comp.uniforms.chroma.value=active.chroma*(opts.motion||0);
  comp.uniforms.night.value=opts.night||0;
  comp.uniforms.time.value=opts.time||0;
  comp.uniforms.flash.value=opts.flash||0;
  comp.uniforms.rainLens.value=opts.rain||0;
  comp.uniforms.temp.value=opts.temp||0;
  comp.uniforms.weatherSat.value=opts.saturation??1;
  comp.uniforms.bloomScale.value=opts.bloom??1;
  comp.uniforms.haze.value=Math.max(0,Math.min(1,opts.haze||0));
  comp.uniforms.golden.value=Math.max(0,Math.min(1,opts.golden||0));
  comp.uniforms.cinema.value=quality==='cinematic'?1:0;
  comp.uniforms.exposure.value=active.exposure*(Number.isFinite(opts.exposure)?opts.exposure:1);
  pass(comp,ldrRT);
  fxaa.uniforms.tInput.value=ldrRT.texture;fxaa.uniforms.texel.value.set(1/width,1/height);
  pass(fxaa,null);
 }
 return {configure,render,get quality(){return quality},get samples(){return desiredSamples},get enabled(){return active.enabled},get hdr(){return hdr},get depth(){return hasDepth},dispose:disposeTargets};
}
