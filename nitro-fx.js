// Four exhaust ports on the sprung body. The gas ribbons and speed trails each
// use one preallocated mesh. All animation advances on the race clock.
function createNitroFX(scene,body,boostTint=unif(new T.Vector3(.025,.64,1))){
 const motion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
 const U={boostTint,jet:unif(0),punch:unif(0),pulse:unif(0),stream:unif(0),aspect:unif(1),power:unif(0),burst:unif(0),age:unif(1),speed:unif(0),streakLanes:unif(24)};
 const options={transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true};
 function strips(parent,count,vert,frag,order,depthTest=true){
  const uv=[],params=[],indices=[],noise=rand(22180);
  for(let i=0;i<count;i++){
   const n=i*4,seed=noise(),phase=noise(),width=noise();
   uv.push(-1,0,1,0,-1,1,1,1);
   for(let j=0;j<4;j++)params.push(i,seed,phase,width);
   indices.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*12),3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('dataFx',new T.Float32BufferAttribute(params,4));geo.setIndex(indices);
  const m=new T.Mesh(geo,shade(vert,frag,U,{...options,depthTest}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=order;parent.add(m);return m;
 }
 const flames=strips(body,4,`
  attribute vec4 dataFx;
  uniform float jet,punch,power,pulse;
  varying vec2 v;varying float seed;
  void main(){
   float side=sign(dataFx.x-1.5),outer=mod(dataFx.x,2.);
   float t=uv.y;
   seed=dataFx.y*21.;v=uv;
   float wave=sin(48.*pulse+seed)*.047+sin(71.*pulse+seed*3.)*.035;
   float reach=(.24+1.12*power+.99*jet+.64*punch)*(1.+wave+.065*outer);
   float x=side*(.594+.152*outer+t*(.025+.11*outer)*jet);
   vec3 pos=vec3(x+uv.x*(.156+t*(.10+.18*jet)),.318+.024*t,2.273+t*reach);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`, `
  varying vec2 v;varying float seed;
  uniform float pulse,jet,punch,power;
  uniform vec3 boostTint;
  void main(){
   float s=v.y,p=seed+pulse*38.;
   float bend=(.085*sin(17.*s-p)+.042*sin(33.*s-p*1.63))*s;
   float width=.38+.25*smoothstep(0.,.14,s)-s*.50;
   float x=abs(v.x+bend)/width;
   float plume=1.-smoothstep(.12,1.47,x);
   float core=1.-smoothstep(.04,.72,x);
   float sparkle=.86+.14*cos(34.*s-p);
   float discs=.70+.30*cos(27.*s+seed*.13+sin(p)*.45);
   float hot=core*(1.-smoothstep(.12,.80,s))*discs;
   vec3 tip=mix(boostTint*vec3(1.,.52,.82),vec3(.27,.10,1.),jet);
   vec3 color=mix(boostTint,tip,smoothstep(.27,.91,s));
   color=color*plume*sparkle+vec3(1.,1.,.94)*hot*1.4+boostTint*.61*exp(-1.7*x);
   gl_FragColor=vec4(color,(.62*power+.48*jet+.42*punch)*(1.-smoothstep(.44,1.,s)));
  }`,4);
 // Project each spark from an exhaust port before adding its pixel width.
 const sparks=strips(body,64,`
  attribute vec4 dataFx;
  uniform float age,aspect,burst;
  varying vec2 v;varying float light,hue;
  void main(){
   float side=mod(dataFx.x,2.)*2.-1.;
   float outer=mod(floor(dataFx.x*.5),2.);
   float time=clamp((age-.16*dataFx.z)*(1.1+.61*dataFx.w),0.,1.);
   float span=(.028+.084*dataFx.w)*smoothstep(0.,.15,time);
   float t=max(0.,time-span*(1.-uv.y));
   vec3 origin=vec3(side*(.594+.152*outer),.318,2.273);
   vec3 velocity=vec3(side*(.17+2.13*dataFx.y*dataFx.y),.03+1.45*dataFx.z,1.87+2.2*dataFx.w);
   vec3 pos=origin+velocity*t-vec3(0.,1.28*t*t,0.);
   vec4 head=projectionMatrix*modelViewMatrix*vec4(pos,1.);
   vec4 tail=projectionMatrix*modelViewMatrix*vec4(pos-.045*(velocity-vec3(0.,2.56*t,0.)),1.);
   vec2 dir=(head.xy*tail.w-tail.xy*head.w)*vec2(aspect,1.);
   vec2 axis=vec2(-dir.y,dir.x)/max(.0001,length(dir));
   float width=(.003+.005*dataFx.z)*(.35+.65*uv.y);
   head.xy+=axis*vec2(1./aspect,1.)*width*uv.x*head.w;
   gl_Position=head;v=uv;hue=dataFx.y;
   light=burst*smoothstep(.0,.09,time)*(1.-smoothstep(.49,.95,time))*(.78+.64*dataFx.w);
  }`, `
  varying vec2 v;varying float light,hue;
  void main(){
   float fade=1.-smoothstep(.07,1.,abs(v.x));
   vec3 color=mix(vec3(.22,.41,1.),vec3(.17,1.,1.),hue)+vec3(.78,.57,.44)*v.y;
   gl_FragColor=vec4(color,light*fade*v.y*(1.-smoothstep(.86,1.,v.y)));
  }`,5);
 // Sweep both rear lamp corners through their previous roll angles. The
 // camera only sees the first few metres of wake. Reconstruct those points
 // in chassis space so a skipped frame never leaves a straight chord.
 U.roll=unif(new T.Vector4());
 const ribbons=strips(body,48,`
  attribute vec4 dataFx;
  uniform vec4 roll;
  varying vec2 v;varying float side;
  void main(){
   side=mod(dataFx.x,2.)*2.-1.;
   float t=(floor(dataFx.x*.5)+uv.y)/24.;
   float past=max(0.,roll.x-t*min(roll.x,.38));
   float angle=-roll.z*6.2831853*smoothstep(0.,roll.y,past)-roll.w;
   vec2 radial=side*vec2(cos(angle),sin(angle));
   vec2 normal=vec2(-radial.y,radial.x);
   vec2 p=radial*(.89+.27*t)+normal*uv.x*(.24+.21*t);
   p.y+=.61;
   v=vec2(uv.x,t);
   float lengthZ=3.62*min(1.,roll.x/.31);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,2.09+lengthZ*t,1.);
  }`,`
  uniform vec4 roll;
  varying vec2 v;varying float side;
  void main(){
   float edge=abs(v.x);
   float core=1.-smoothstep(.025,.24,edge);
   float halo=1.-smoothstep(.11,1.,edge);
   float rim=1.-smoothstep(.01,.09,abs(edge-.64));
   vec3 hue=side>0.?vec3(.05,.83,1.2):vec3(1.23,.18,.54);
   vec3 light=hue*(.61*halo+.42*rim)+vec3(.86,.9,1.)*core;
   float fade=smoothstep(0.,.09,roll.x)*(1.-smoothstep(roll.y-.08,roll.y+.12,roll.x));
   gl_FragColor=vec4(light,fade*(1.-smoothstep(.16,1.,v.y)));
  }`,6);
 // Fade the upper arc so the approaching road stays clear.
 const shockwave=strips(body,1,`
   uniform float age,aspect;
   varying vec2 v;
   void main(){
    vec4 origin=projectionMatrix*modelViewMatrix*vec4(0.,.318,2.28,1.);
    v=vec2(uv.x,uv.y*2.-1.)*(.57+age*1.84);
    gl_Position=vec4(origin.xy/origin.w+v*vec2(1./aspect,.62),.98,1.);
   }`, `
   varying vec2 v;
   uniform float burst,age;
   uniform vec3 boostTint;
   void main(){
    float radius=.24+age*1.84;
    float d=length(v),edge=abs(d-radius);
    float ring=1.-smoothstep(.002,.018+age*.039,edge);
    float echo=1.-smoothstep(.0,.024,abs(d-radius*.77));
    float halo=1.-smoothstep(.0,.15,edge);
    float weight=(1.-smoothstep(.0,.40,v.y))*smoothstep(.055,.32,abs(v.x)-v.y*.46);
    vec3 color=boostTint*halo*.48+mix(boostTint,vec3(1.),.5)*ring*.90+boostTint*echo*.42;
    gl_FragColor=vec4(color,weight*burst*burst);
   }`,29,false);
 // Keep streaks outside the racing line and beneath the HUD.
 const streaks=strips(scene,48,`
  attribute vec4 dataFx;
  uniform float stream,jet,punch,aspect,speed,power,streakLanes;
  varying vec2 v;varying float alpha,hue;
  void main(){
   float side=mod(dataFx.x,2.)*2.-1.;
   float n=floor(dataFx.x*.5);
   float lane=(n+dataFx.y)/streakLanes;
   float edge=lane*2.9-1.8;
   vec2 ray=vec2(side,edge);
   float time=fract(dataFx.z+stream*(.75+dataFx.y*.65));
   float head=.43+time*time*.98;
   float len=(.11+.28*dataFx.w+.31*punch)*time;
   float d=max(.40,head-len*(1.-uv.y));
   vec2 lineNormal=normalize(vec2(-edge,side*aspect));
   float width=(.0018+.005*dataFx.w*dataFx.w)*(.4+time)*(.62+.64*uv.y)*(1.+.42*punch);
   vec2 p=vec2(0.,.30)+ray*d+lineNormal*vec2(1./aspect,1.)*uv.x*width;
   alpha=(jet*.72+punch*.95+power*.30)*smoothstep(.09,.50,time)*(1.-smoothstep(.86,1.,time))*(.37+.63*dataFx.w);
   hue=dataFx.y;v=uv;gl_Position=vec4(p,0.,1.);
  }`, `
  varying vec2 v;varying float alpha,hue;
  uniform vec3 boostTint;
  void main(){
   float x=abs(v.x);
   float taper=smoothstep(.0,.69,v.y)*(1.-smoothstep(.78,1.,v.y));
   vec3 color=mix(boostTint*.72,boostTint+vec3(.32),hue);
   color+=vec3(.77,.64,.55)*(1.-smoothstep(.0,.37,x));
   gl_FragColor=vec4(color,alpha*taper*(1.-smoothstep(.15,1.,x)));
  }`,30,false);
 // Change only index draw ranges: all buffers/materials remain preallocated.
 // Balanced/fast trim peripheral work; ultra/cinematic retain the full design.
 const veil=$('veil');let lastGlow=-1,lastQuality='';
 return function update(r){
  const jet=r?r.jet:0,punch=r?r.blast:0,low=!!motion?.matches;
  const quality=typeof drivePrefs!=='undefined'?drivePrefs.quality:'balanced';
  if(quality!==lastQuality){
   const full=quality==='ultra'||quality==='cinematic',fast=quality==='fast';
   sparks.geometry.setDrawRange(0,(full?64:fast?24:40)*6);
   const lines=full?48:fast?24:32;
   streaks.geometry.setDrawRange(0,lines*6);U.streakLanes.value=lines*.5;
   lastQuality=quality;
  }
   const speed=r?clamp((Math.abs(r.speed)-62)/92,0,1):0;
   const ignitionAge=r?Math.max(0,r.ambience-r.ignitedAt):.48;
  const burst=!low&&ignitionAge<.48?(1-ignitionAge/.48)*Math.min(1,jet*2.1):0;
  const fxPower=r?r.fx:0;
  U.burst.value=burst;U.age.value=clamp(ignitionAge/.48,0,1);
  shockwave.visible=burst>.08;
  ribbons.visible=!!r?.rollStart&&!r.badLanding&&!low;
  if(ribbons.visible)U.roll.value.set(r.jumpAge-r.rollStart,rollEnd(r)-r.rollStart,r.rollSide,r.rollAngle);
  sparks.visible=burst>.08;
  U.power.value=fxPower;U.jet.value=jet;U.punch.value=low?0:punch;U.speed.value=speed;
  flames.visible=fxPower>.015||jet>.015;
  streaks.visible=!low&&speed>.04&&fxPower>.05&&(jet>.012||punch>.012||fxPower>.10);
  if(flames.visible||streaks.visible||shockwave.visible){
   U.aspect.value=W/H;U.pulse.value=low?0:r.ambience;U.stream.value=r.jetDistance+r.z*.006;
  }
  const glow=Math.round(clamp((low?.34:.71)*jet+(low?0:.35)*punch,0,1)*50);
  if(glow!==lastGlow){veil.style.setProperty('--pressure',String(glow/50));lastGlow=glow}
  return low;
 };
}
