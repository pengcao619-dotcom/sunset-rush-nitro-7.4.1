// Per-map atmosphere. Each course owns one or two point layers (soft weather
// plus optional additive glints) simulated in track space around the camera.
// Particles wrap seamlessly, so reversing or restarting never leaves a trail.
function createAmbient(scene){
 const hex=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
 const cl=(v,a,b)=>Math.min(b,Math.max(a,v));
 const mx=(a,b,t)=>a+(b-a)*t;
 const P=(n,spec)=>Object.assign({n,shape:0,follow:.3,flow:0,x:[-18,18],y:[.3,9],u:[-8,68],size:[.05,.12],alpha:[.45,.85],colors:['#ffffff'],vy:[0,0],vx:[0,0],sway:[0,0],rate:[.6,1.8],spin:[0,0],twinkle:[0,0],angle:null},spec);
 const profiles={
  coast:{
   glow:[
    P(26,{y:[.5,6],size:[.035,.09],alpha:[.4,.8],colors:['#ffe3a8','#ffd08a','#ffbf70'],follow:.16,vx:[.2,.9],vy:[-.08,.14],sway:[.3,.8],twinkle:[1.5,4]}),
    P(8,{y:[.8,4.5],size:[.03,.06],alpha:[.32,.62],colors:['#fff6d8'],shape:3,follow:.1,vx:[-.3,.3],twinkle:[2,5]})
   ],
   normal:[
    P(12,{x:[-24,-11],y:[.15,2.2],size:[.9,1.9],alpha:[.12,.24],colors:['#fff1d6','#ffd9b0'],shape:1,angle:PI/2,follow:.42,vx:[-1.8,-.6],vy:[-.15,.1],sway:[.2,.5]})
   ]
  },
  bay:{
   glow:[
    P(26,{y:[.5,7.5],size:[.045,.1],alpha:[.55,.95],colors:['#b7fbff','#8fd6ff','#ffe9a8','#ffffff'],follow:.12,vx:[-.4,.5],vy:[-.1,.2],sway:[.6,1.4],twinkle:[2,5]}),
    P(8,{y:[.8,5],size:[.035,.07],alpha:[.35,.65],colors:['#dff9ff'],shape:3,follow:.08,vx:[.1,.4],twinkle:[2,4]})
   ],
   normal:[
    P(12,{y:[.4,3.2],size:[1.4,3.2],alpha:[.03,.065],colors:['#9fb4ff','#c3d0ff'],follow:.1,vx:[.15,.55],sway:[.1,.3],rate:[.2,.5]})
   ]
  },
  desert:{
   normal:[
    P(34,{y:[.15,5.5],size:[.55,1.35],alpha:[.18,.36],colors:['#ffe0a0','#ffd08a','#fff0c8'],shape:1,angle:PI/2,follow:.55,vx:[-7,-2.6],vy:[-.2,.2],sway:[.3,.8]}),
    P(14,{y:[.2,4],size:[.07,.13],alpha:[.5,.8],colors:['#ffd9a0','#ffe8c0'],shape:2,follow:.35,vx:[-2,-.5],vy:[-.25,-.05],sway:[.4,.9],spin:[1,3]})
   ],
   glow:[
    P(10,{y:[.6,7],size:[.035,.075],alpha:[.35,.7],colors:['#ffe2a8','#ffc470'],follow:.12,vx:[-.5,.4],vy:[-.1,.15],twinkle:[2,5]})
   ]
  },
  sakura:{
   normal:[
    P(28,{y:[.4,8],size:[.11,.22],alpha:[.7,.95],colors:['#ffc2d2','#ff9fbe','#ffe3ea','#ffb0c6'],shape:2,follow:.34,vx:[-1.4,-.2],vy:[-.7,-.25],sway:[.8,2.2],spin:[1.2,3.2]}),
    P(6,{y:[.2,1.4],size:[.08,.15],alpha:[.45,.7],colors:['#ffd6df'],shape:2,follow:.2,vx:[-.8,.2],vy:[-.1,.05],sway:[.6,1.4],spin:[.8,2]})
   ],
   glow:[
    P(10,{y:[.8,7],size:[.035,.07],alpha:[.35,.65],colors:['#fff0c8','#ffd9a8'],follow:.1,vx:[-.4,.4],vy:[-.1,.15],twinkle:[1.5,4]})
   ]
  },
  wind:{
   normal:[
    P(34,{y:[.4,8.5],size:[.09,.2],alpha:[.65,.95],colors:['#fff7cf','#e8f5b8','#d9f0a0','#ffffff'],shape:2,follow:.3,vx:[2.4,6.5],vy:[-.35,.4],sway:[.8,2],spin:[1,2.8]}),
    P(12,{y:[.3,4],size:[.6,1.5],alpha:[.1,.2],colors:['#f6f3c7','#e6f5c0'],shape:1,angle:PI/2,follow:.5,vx:[4,9],vy:[-.1,.1],sway:[.2,.5]})
   ],
   glow:[
    P(10,{y:[.8,7.5],size:[.035,.075],alpha:[.35,.68],colors:['#fff8d8','#ffe9a0'],follow:.12,vx:[.4,1.2],vy:[-.1,.2],twinkle:[2,5]})
   ]
  },
  cloud:{
   normal:[
    P(14,{y:[1,12],size:[1.6,3.8],alpha:[.035,.075],colors:['#ffffff','#eaf6ff','#fff4e0'],follow:.07,vx:[.2,.8],sway:[.1,.35],rate:[.2,.5]}),
    P(8,{y:[.4,5],size:[.8,1.8],alpha:[.05,.11],colors:['#ffffff','#f0f8ff'],follow:.16,vx:[.5,1.4],sway:[.2,.5]})
   ],
   glow:[
    P(20,{y:[.8,9],size:[.035,.08],alpha:[.4,.75],colors:['#ffffff','#dff4ff','#ffe8b8'],follow:.1,vx:[-.5,.6],vy:[-.1,.15],twinkle:[2,4.5]})
   ]
  },
  snow:{
   normal:[
    P(140,{y:[.2,12],size:[.07,.2],alpha:[.8,1],colors:['#ffffff','#eef8ff','#dcefff'],follow:.5,vx:[-.6,.9],vy:[-1.9,-.85],sway:[.8,1.9],spin:[.5,1.5]}),
    P(8,{y:[3,12],size:[1.6,3.2],alpha:[.03,.06],colors:['#ffffff','#e0f3ff'],follow:.12,vx:[.3,.9],sway:[.2,.5]})
   ],
   glow:[
    P(10,{y:[.6,9],size:[.035,.07],alpha:[.35,.65],colors:['#eaffff','#bfe8ff'],follow:.1,vx:[-.3,.4],twinkle:[2,5]})
   ]
  },
  bamboo:{
   normal:[
    P(28,{y:[.3,9],size:[.11,.23],alpha:[.65,.95],colors:['#6fae57','#4f8c49','#8cc46a','#a5d47a'],shape:2,follow:.3,vx:[-.9,.9],vy:[-.95,-.42],sway:[1,2.5],spin:[1,2.6]}),
    P(6,{y:[.4,5],size:[1.2,2.8],alpha:[.03,.06],colors:['#c8f0d8','#a9e4cf'],follow:.1,vx:[.2,.6],sway:[.1,.3]})
   ],
   glow:[
    P(14,{y:[.5,4.5],size:[.045,.085],alpha:[.5,.95],colors:['#d8ff8a','#ffe38a','#b7ffb0'],follow:.12,vx:[-.5,.5],vy:[-.15,.2],sway:[.6,1.5],twinkle:[1.5,4]}),
    P(4,{y:[.8,4],size:[.035,.065],alpha:[.35,.65],colors:['#f0ffb8'],shape:3,follow:.08,twinkle:[2,5]})
   ]
  },
  port:{
   normal:[
    P(110,{y:[.3,13],size:[1.2,2.2],alpha:[.2,.4],colors:['#bfe4ff','#9bc7f2','#d9f1ff'],shape:1,angle:.18,follow:.95,vx:[-1.4,-.4],vy:[-21,-14],sway:[0,.2]}),
    P(6,{y:[.3,4],size:[1.4,3.2],alpha:[.03,.06],colors:['#7fa8d8','#b28cff'],follow:.1,vx:[.2,.6],sway:[.1,.3]})
   ],
   glow:[
    P(12,{y:[.5,6.5],size:[.04,.09],alpha:[.45,.85],colors:['#ff8ae0','#6ff0ff','#ffd27a','#ffffff'],follow:.12,vx:[-.4,.5],vy:[-.2,.2],twinkle:[2,5]})
   ]
  },
  lava:{
   glow:[
    P(40,{y:[.2,10],size:[.045,.14],alpha:[.65,1],colors:['#ffb04a','#ff6a2a','#ffd27a','#ff8a3a'],follow:.22,vx:[-.5,1],vy:[.6,2.2],sway:[.4,1.2],twinkle:[2,6]}),
    P(8,{y:[.5,6],size:[.03,.06],alpha:[.35,.65],colors:['#ffd9a0'],shape:3,follow:.1,vy:[.2,.6],twinkle:[2,5]})
   ],
   normal:[
    P(14,{y:[.3,10],size:[.06,.12],alpha:[.6,.9],colors:['#3a2b33','#5c4a4a','#2a2026'],shape:2,follow:.35,vx:[-.3,.6],vy:[-1.1,-.5],sway:[.5,1.4],spin:[.6,1.8]}),
    P(4,{y:[.3,5],size:[1.4,2.8],alpha:[.04,.075],colors:['#ff6a2a','#ff9a4a'],follow:.08,vx:[.2,.5],vy:[.1,.3],sway:[.1,.3]})
   ]
  },
  aurora:{
   normal:[
    P(70,{y:[.3,12],size:[.045,.13],alpha:[.7,1],colors:['#d9ffff','#9ff5ff','#ffffff','#c9b8ff'],follow:.4,vx:[-.4,.6],vy:[-1.05,-.4],sway:[.6,1.5],spin:[.5,1.6],twinkle:[1.5,4]}),
    P(8,{y:[.5,6],size:[1.6,3.4],alpha:[.03,.06],colors:['#5fffd0','#7fb4ff'],follow:.08,vx:[-.3,.3],sway:[.1,.3]})
   ],
   glow:[
    P(14,{y:[.4,8],size:[.04,.085],alpha:[.5,.9],colors:['#7dffd8','#7fb4ff','#c9a8ff','#ffffff'],follow:.12,vx:[-.4,.4],vy:[.35,1.1],sway:[.4,1],twinkle:[2,5]})
   ]
  },
  orbit:{
   glow:[
    P(40,{y:[.5,12],size:[.055,.15],alpha:[.6,1],colors:['#ff9be8','#b891ff','#8fe8ff','#ffe6a8','#ffffff'],shape:3,follow:.08,vx:[-.45,.45],vy:[-.15,.25],sway:[.4,1.1],twinkle:[1.5,4]}),
    P(12,{y:[.5,8],size:[.035,.08],alpha:[.4,.8],colors:['#ff9be8','#8fe8ff'],follow:.1,vx:[-.3,.3],vy:[-.1,.2],twinkle:[2,5]})
   ],
   normal:[
    P(6,{y:[2,9],size:[1.4,3],alpha:[.02,.045],colors:['#9d6ad8','#d98ae0','#6fa8ff'],follow:.08,vx:[-.4,.4],sway:[.1,.3]})
   ]
  },
  pyramid:{
   normal:[
    P(34,{y:[.15,6],size:[.55,1.3],alpha:[.16,.32],colors:['#ffe2b8','#ffd48a','#fff0c8'],shape:1,angle:PI/2,follow:.52,vx:[-5.5,-2],vy:[-.15,.2],sway:[.3,.7]}),
    P(6,{y:[.3,5],size:[1.4,3.2],alpha:[.025,.05],colors:['#ffe0a8','#ffcf8a'],follow:.08,vx:[-.6,.2],sway:[.1,.3]})
   ],
   glow:[
    P(12,{y:[.6,8],size:[.035,.08],alpha:[.4,.8],colors:['#ffe2a8','#ffc470','#fff0c8'],follow:.12,vx:[-.5,.4],vy:[-.1,.15],twinkle:[2,5]}),
    P(4,{y:[1,7],size:[.035,.07],alpha:[.35,.65],colors:['#fff6d8'],shape:3,follow:.08,twinkle:[2,5]})
   ]
  }
 };
 const vertex=`
attribute vec3 aColor;attribute float aSize,aAlpha,aShape,aAngle,aSpin,aTwinkle,aPhase;
uniform float uScale,uTime,uMaxSize,uDim;varying vec3 vColor;varying float vAlpha,vShape,vAngle;
void main(){
 vec4 mv=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*mv;
 float dist=max(.7,-mv.z);
 gl_PointSize=clamp(aSize*uScale/dist,1.,uMaxSize);
 float tw=aTwinkle>.001?.62+.38*sin(uTime*aTwinkle+aPhase*6.283):1.;
 vColor=aColor;vAlpha=aAlpha*tw*smoothstep(.5,2.4,-mv.z)*(1.-smoothstep(56.,72.,-mv.z))*uDim;
 vShape=aShape;vAngle=aAngle+uTime*aSpin;
}`;
 const fragment=`
precision highp float;varying vec3 vColor;varying float vAlpha,vShape,vAngle;
void main(){
 vec2 p=gl_PointCoord-.5;float a=0.;
 if(vShape<.5){
  float g=1.-smoothstep(.0,.5,length(p));
  a=g*g;
 }else if(vShape<1.5){
  float c=cos(vAngle),s=sin(vAngle);vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);
  a=(1.-smoothstep(.045,.095,abs(q.x)))*(1.-smoothstep(.25,.5,abs(q.y)));
 }else if(vShape<2.5){
  float c=cos(vAngle),s=sin(vAngle);vec2 q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);
  a=1.-smoothstep(.78,1.,length(q/vec2(.44,.19)));
 }else{
  float r=length(p);
  float cross=max((1.-smoothstep(0.,.075,abs(p.x)))*(1.-smoothstep(.08,.5,abs(p.y))),(1.-smoothstep(0.,.075,abs(p.y)))*(1.-smoothstep(.08,.5,abs(p.x))));
  a=max(cross,(1.-smoothstep(0.,.34,r))*.5);
 }
 if(a<.012)discard;
 gl_FragColor=vec4(vColor,vAlpha*a);
}`;
 const CAP=280;
 const makeLayer=blending=>{
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(CAP*3),3).setUsage(T.DynamicDrawUsage);
  const color=new T.BufferAttribute(new Float32Array(CAP*3),3);
  const size=new T.BufferAttribute(new Float32Array(CAP),1),alpha=new T.BufferAttribute(new Float32Array(CAP),1),
   shape=new T.BufferAttribute(new Float32Array(CAP),1),angle=new T.BufferAttribute(new Float32Array(CAP),1),
   spin=new T.BufferAttribute(new Float32Array(CAP),1),twinkle=new T.BufferAttribute(new Float32Array(CAP),1),
   phase=new T.BufferAttribute(new Float32Array(CAP),1);
  geo.setAttribute('position',pos);geo.setAttribute('aColor',color);geo.setAttribute('aSize',size);
  geo.setAttribute('aAlpha',alpha);geo.setAttribute('aShape',shape);geo.setAttribute('aAngle',angle);
  geo.setAttribute('aSpin',spin);geo.setAttribute('aTwinkle',twinkle);geo.setAttribute('aPhase',phase);
  geo.setDrawRange(0,0);
  const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,depthTest:true,toneMapped:false,blending,uniforms:{uScale:{value:400},uTime:{value:0},uMaxSize:{value:blending===T.AdditiveBlending?18:64},uDim:{value:1}}});
  const points=new T.Points(geo,mat);points.frustumCulled=false;points.renderOrder=2;points.visible=false;scene.add(points);
  return {geo,mat,pos,color,size,alpha,shape,angle,spin,twinkle,phase,points,parts:[]};
 };
 const layers={normal:makeLayer(T.NormalBlending),glow:makeLayer(T.AdditiveBlending)};
 let lastKey='',themeSeed=1,lastTime=null,randState=1;
 const R=()=>{randState=(Math.imul(1664525,randState)+1013904223)>>>0;return randState/4294967296};
 const span=(a,b)=>a+(b-a)*R();
 const pick=arr=>arr[Math.floor(R()*arr.length)];
 function build(theme,seed,quality){
  const prof=profiles[theme]||profiles.coast;
  const factor=quality==='fast'?.55:quality==='balanced'?.8:1;
  randState=(seed*7919+theme.length*104729)>>>0||1;
  themeSeed=seed;
  for(const key of ['normal','glow']){
   const layer=layers[key],specs=prof[key]||[],parts=[];let n=0;
   for(const spec of specs){
    const count=Math.max(1,Math.round(spec.n*factor));
    for(let j=0;j<count&&n<CAP;j++,n++){
     const col=hex(pick(spec.colors));
     const p={
      x:span(spec.x[0],spec.x[1]),y:span(spec.y[0],spec.y[1]),u:span(spec.u[0],spec.u[1]),
      size:span(spec.size[0],spec.size[1]),alpha:span(spec.alpha[0],spec.alpha[1]),
      shape:spec.shape,angle:spec.angle==null?R()*TAU:spec.angle+(R()-.5)*.35,
      spin:span(spec.spin[0],spec.spin[1]),twinkle:span(spec.twinkle[0],spec.twinkle[1]),
      phase:R(),vy:span(spec.vy[0],spec.vy[1]),vx:span(spec.vx[0],spec.vx[1]),
      sway:span(spec.sway[0],spec.sway[1]),rate:span(spec.rate[0],spec.rate[1]),
      follow:spec.follow,flow:spec.flow,minY:spec.y[0],maxY:spec.y[1],
      r:col[0],g:col[1],b:col[2]
     };
     parts.push(p);
     layer.color.setXYZ(n,col[0],col[1],col[2]);
     const soft=key==='glow'?1.7:spec.shape===2?.55:spec.shape===3?1.4:2.6;
     layer.size.setX(n,p.size*soft);layer.alpha.setX(n,p.alpha*(key==='glow'?.52:.72));layer.shape.setX(n,p.shape);
     layer.angle.setX(n,p.angle);layer.spin.setX(n,p.spin);layer.twinkle.setX(n,p.twinkle);layer.phase.setX(n,p.phase);
    }
   }
   layer.parts=parts;layer.geo.setDrawRange(0,parts.length);
   layer.pos.needsUpdate=true;layer.color.needsUpdate=true;layer.size.needsUpdate=true;
   layer.alpha.needsUpdate=true;layer.shape.needsUpdate=true;layer.angle.needsUpdate=true;
   layer.spin.needsUpdate=true;layer.twinkle.needsUpdate=true;layer.phase.needsUpdate=true;
   layer.points.visible=parts.length>0;
  }
 }
 function update(opts){
  const {race,pos,at,time,f,ratio,quality,theme,seed,menu}=opts;
  const stateKey=theme+'/'+quality;
  if(stateKey!==lastKey){lastKey=stateKey;build(theme,seed,quality);lastTime=null}
  const show=!menu&&!!race&&theme!=='starport';
  for(const name of ['normal','glow'])layers[name].points.visible=show&&layers[name].parts.length>0;
  if(!show)return;
  let dt=lastTime==null?0:time-lastTime;
  if(dt<0)dt=0;dt=Math.min(dt,.05);lastTime=time;
  const speed=Math.max(0,race.speed||0);
  const scale=f*ratio;
  const night=cl(opts.night||0,0,1),rainAmt=cl(opts.rain||0,0,1),stormAmt=cl(opts.storm||0,0,1),fogAmt=cl(opts.fog||0,0,1),sun=cl(opts.sunPower==null?1:opts.sunPower,0,1);
  layers.normal.mat.uniforms.uDim.value=cl((.55+.45*sun)*(1.-rainAmt*.25-stormAmt*.20)*mx(1.,.32,night),.10,1);
  layers.glow.mat.uniforms.uDim.value=cl((1.-rainAmt*.60-stormAmt*.65-fogAmt*.30)*mx(1.,.72,night),.08,1);
  for(const name of ['normal','glow']){
   const layer=layers[name];
   if(!layer.points.visible)continue;
   layer.mat.uniforms.uScale.value=scale;layer.mat.uniforms.uTime.value=time;
   const arr=layer.pos.array,parts=layer.parts;
   for(let i=0;i<parts.length;i++){
    const p=parts[i];
    p.u-=(speed*p.follow+p.flow)*dt;
    if(p.u< -10)p.u+=80;else if(p.u>72)p.u-=80;
    p.x+=(p.vx+p.sway*Math.sin(time*p.rate+p.phase))*dt;
    if(p.x< -30)p.x+=60;else if(p.x>30)p.x-=60;
    p.y+=p.vy*dt;
    if(p.y<p.minY)p.y=p.maxY;else if(p.y>p.maxY)p.y=p.minY;
    const j=i*3;
    arr[j]=at(p.u)+p.x;arr[j+1]=p.y;arr[j+2]=-p.u;
   }
   layer.pos.needsUpdate=true;
  }
 }
 return {update,layers,profiles};
}
