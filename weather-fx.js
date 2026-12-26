// Rain, road spray, dry dust, exhaust vapour and impact sparks. All pools are
// fixed-size and preallocated; weather never allocates per frame. Rain lines
// and particles live in the same car-relative frame as the chase camera, so
// restarting, reversing or pausing cannot leave a trail behind.
function createWeatherFX(scene,U){
 const cloudTex=labelCanvas(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,'rgba(255,255,255,.92)');g.addColorStop(.42,'rgba(255,255,255,.44)');g.addColorStop(1,'rgba(255,255,255,0)');rect(c,0,0,64,64,g)});
 const ringTex=labelCanvas(48,48,c=>{c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.arc(24,24,14,0,TAU);c.stroke();const g=c.createRadialGradient(24,24,8,24,24,22);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');rect(c,0,0,48,48,g)});
 const streakTex=labelCanvas(32,32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,250,228,1)');g.addColorStop(.35,'rgba(255,177,80,.8)');g.addColorStop(1,'rgba(255,90,18,0)');rect(c,0,0,32,32,g)});
 const pointV=`attribute float aSize,aAlpha;attribute vec3 aColor;uniform float uScale;varying vec3 vColor;varying float vAlpha;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*uScale/max(.65,-mv.z),1.,72.);vColor=aColor;vAlpha=aAlpha;}`;
 const pointF=`uniform sampler2D map;varying vec3 vColor;varying float vAlpha;
void main(){vec4 t=texture2D(map,gl_PointCoord);float a=t.a*vAlpha;if(a<.008)discard;gl_FragColor=vec4(vColor*t.rgb,a);}`;
 function pool(max,map,blending,order){
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage);
  const col=new T.BufferAttribute(new Float32Array(max*3),3).setUsage(T.DynamicDrawUsage);
  const size=new T.BufferAttribute(new Float32Array(max),1).setUsage(T.DynamicDrawUsage);
  const alpha=new T.BufferAttribute(new Float32Array(max),1).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('aColor',col);geo.setAttribute('aSize',size);geo.setAttribute('aAlpha',alpha);
  const mat=new T.ShaderMaterial({vertexShader:pointV,fragmentShader:pointF,uniforms:{map:unif(map),uScale:unif(500)},transparent:true,depthWrite:false,depthTest:true,blending,toneMapped:false});
  const pts=new T.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=order;pts.visible=false;scene.add(pts);
  const data=Array.from({length:max},()=>({life:0,max:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,size:1,r:1,g:1,b:1,grav:0,drag:0}));
  return {geo,pos,col,size,alpha,mat,pts,data,max,head:0,alive:0,dirty:false};
 }
 function emit(p,x,y,z,vx,vy,vz,life,size,r,g,b,grav=0,drag=0){
  const d=p.data[p.head];p.head=(p.head+1)%p.max;
  d.life=d.max=life;d.x=x;d.y=y;d.z=z;d.vx=vx;d.vy=vy;d.vz=vz;d.size=size;d.r=r;d.g=g;d.b=b;d.grav=grav;d.drag=drag;
  p.dirty=true;
 }
 function step(p,dt){
  // Empty pools are common on clear roads and while the car is paused. Once a
  // previous step proved that every slot is dead, avoid scanning the full pool
  // until emit() marks it dirty again. Active-particle behaviour is unchanged.
  if(!p.dirty&&p.alive===0){p.pts.visible=false;return}
  let alive=0;
  for(let i=0;i<p.max;i++){
   const d=p.data[i];
   if(d.life<=0){p.alpha.setX(i,0);continue}
   d.life-=dt;
   if(d.life<=0){p.alpha.setX(i,0);continue}
   d.vy-=d.grav*dt;if(d.drag)d.vx*=Math.max(0,1-d.drag*dt),d.vz*=Math.max(0,1-d.drag*dt);
   d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;
   const k=Math.max(0,d.life/d.max),fade=k<.35?k/.35:1;
   p.pos.setXYZ(i,d.x,d.y,d.z);p.col.setXYZ(i,d.r,d.g,d.b);p.size.setX(i,d.size*(.55+.45*(1-k)));p.alpha.setX(i,fade*fade*.82);alive++;
  }
  p.alive=alive;p.dirty=alive>0;p.pts.visible=alive>0;
  if(alive){p.pos.needsUpdate=true;p.col.needsUpdate=true;p.size.needsUpdate=true;p.alpha.needsUpdate=true}
 }
 const spray=pool(128,cloudTex,T.NormalBlending,5),dust=pool(112,cloudTex,T.NormalBlending,5),exhaust=pool(72,cloudTex,T.NormalBlending,5),sparks=pool(48,streakTex,T.AdditiveBlending,6),splash=pool(96,ringTex,T.AdditiveBlending,5);
 // Rain as world-space line segments. Each pair shares a seed; the vertex
 // shader wraps it around the car and slants it along the storm wind.
 const rainMax=1400,seedArr=new Float32Array(rainMax*2*3),endArr=new Float32Array(rainMax*2);
 const R=rand(77123);
 for(let i=0;i<rainMax;i++){
  const x=R(),y=R(),z=R();
  for(let j=0;j<2;j++){const o=(i*2+j);seedArr[o*3]=x;seedArr[o*3+1]=y;seedArr[o*3+2]=z;endArr[o]=j}
 }
 const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(seedArr,3));rainGeo.setAttribute('aEnd',new T.BufferAttribute(endArr,1));
 const rainMat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.NormalBlending,toneMapped:false,uniforms:{uTime:unif(0),uPos:unif(0),uCarX:unif(0),uRain:unif(0),uWind:unif(1),uNight:unif(0)},vertexShader:`
attribute float aEnd;uniform float uTime,uPos,uCarX,uRain,uWind,uNight;varying float vA;
void main(){
 vec3 s=position;
 float sx=42.,sy=19.,sz=54.;
 float x=mod(s.x*sx+uTime*(1.8+uWind*3.2),sx)-sx*.5;
 float y=mod(s.y*sy-uTime*(13.5+uRain*8.),sy)+.15;
 float z=mod(s.z*sz+uTime*(1.2+uWind*1.8),sz)-sz*.66;
 vec3 base=vec3(uCarX+x,y,z);
 vec3 vel=vec3(-uWind*2.6,-1.1,1.35);
 vec3 p=base+vel*aEnd*(.42+.42*uRain);
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 vA=(.16+.52*uRain)*(1.-uNight*.25);}`,fragmentShader:`precision highp float;varying float vA;void main(){gl_FragColor=vec4(.58,.72,.92,vA);}`});
 const rain=new T.LineSegments(rainGeo,rainMat);rain.frustumCulled=false;rain.renderOrder=7;rain.visible=false;scene.add(rain);
 let lastTime=null,lastImpact=0,sprayAcc=0,dustAcc=0,exhaustAcc=0,splashAcc=0,rainCount=1000;
 const qCount={fast:480,balanced:800,ultra:1120,cinematic:1400};
 function update(w,race,menu,carX,time,quality,f,ratio){
  const dt=lastTime==null?0:Math.max(0,Math.min(.06,time-lastTime));
  lastTime=time;
  const speed=menu?0:Math.abs(race?.speed||0), wet=clamp(w.wet||0,0,1), rainAmt=clamp(w.rain||0,0,1);
  const scale=f*ratio;
  for(const p of [spray,dust,exhaust,sparks,splash])p.mat.uniforms.uScale.value=scale;
  rainCount=qCount[quality]||1000;
  rain.visible=rainAmt>.02;
  if(rain.visible){
   rain.geometry.setDrawRange(0,rainCount*2);
   const u=rainMat.uniforms;u.uTime.value=time;u.uPos.value=menu?0:race.z;u.uCarX.value=carX;u.uRain.value=rainAmt;u.uWind.value=w.wind||.5;u.uNight.value=U.night.value||0;
  }
  // Rain splash rings: cheap, short-lived, mostly on the road ahead of the car.
  if(!menu&&rainAmt>.12&&speed>8){
   splashAcc+=dt*(12+rainAmt*48)*(.5+speed/110);
   while(splashAcc>=1){splashAcc-=1;const sx=carX+(Math.random()-.5)*11,sz=-Math.random()*34+2;
    emit(splash,sx,.028,sz,0,.05,0,.22+Math.random()*.16,.26+Math.random()*.12,.58,.7,.92);}
  }else splashAcc=0;
  // Wet road spray from the rear tyres.
  if(!menu&&wet>.12&&speed>10){
   sprayAcc+=dt*(speed*.09+wet*16);
   while(sprayAcc>=1){sprayAcc-=1;const s=Math.random()<.5?-1:1;
    emit(spray,carX+s*.9+(Math.random()-.5)*.16,.11+Math.random()*.08,1.32+Math.random()*.2,s*(.5+Math.random()*1.2),.5+Math.random()*1.2,2.4+Math.random()*2.2+speed*.012,.32+Math.random()*.28,.36+Math.random()*.24,.72,.78,.86,1.1,.8);}
  }else sprayAcc=0;
  // Dry dust: lighter on asphalt, heavier over the sand tracks.
  const dusty=(U.sand.value||0)>.4?.9:.32;
  if(!menu&&wet<.24&&speed>18){
   dustAcc+=dt*(speed*.035+1)*dusty;
   while(dustAcc>=1){dustAcc-=1;const s=Math.random()<.5?-1:1;
    emit(dust,carX+s*.9+(Math.random()-.5)*.2,.12+Math.random()*.1,1.3+Math.random()*.3,s*(.2+Math.random()*.7),.22+Math.random()*.55,1.4+Math.random()*1.6+speed*.008,.55+Math.random()*.65,.42+Math.random()*.26,.62+Math.random()*.2,.52+Math.random()*.16,.12+Math.random()*.06,.6);}
  }else dustAcc=0;
  // Exhaust vapour: thin at idle, denser under load; four real pipe positions.
  if(!menu){
   exhaustAcc+=dt*(4+Math.abs(race?.fx||0)*9+(race?.jet||0)*13);
   while(exhaustAcc>=1){exhaustAcc-=1;const s=Math.random()<.5?-1:1,o=Math.random()<.5?0:1;
    emit(exhaust,carX+s*(.594+.152*o)+(Math.random()-.5)*.05,.3+Math.random()*.04,2.28+Math.random()*.12,s*.1,.12+Math.random()*.22,1.1+Math.random()*1.4+(race?.speed||0)*.006,.3+Math.random()*.35,.42+Math.random()*.18,.45+Math.random()*.18,.5+Math.random()*.18,.14,.1);}
  }else exhaustAcc=0;
  // Collision sparks: one burst per impact edge, not a continuous stream.
  const impact=race?.impact||0;
  if(!menu&&impact>.55&&lastImpact<=.55){
   const side=race.hitSide||1;
   for(let i=0;i<20;i++)emit(sparks,carX+side*(.75+Math.random()*.45),.25+Math.random()*.6,-.5+Math.random()*2.6,side*(1.4+Math.random()*4.4),1.2+Math.random()*3.6,.8+Math.random()*3.6,.24+Math.random()*.38,.12+Math.random()*.14,1.6,.75,.22,5.5,1.2);
  }
  lastImpact=impact;
  step(spray,dt);step(dust,dt);step(exhaust,dt);step(sparks,dt);step(splash,dt);
 }
 return {update,rain,counts:qCount};
}
