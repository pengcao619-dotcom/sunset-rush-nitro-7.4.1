// Rear axle trails share a fixed-size contact history. Two draws during a slide,
// none on a clean straight. Geometry is reused across restarts and resizes.
function createTyreFX(scene,U){
 const cloud=labelCanvas(128,128,c=>{
  const R=rand(8331);
  for(let i=0;i<32;i++){
   const phase=TAU*R(),d=i?R()*35:0,x=64+Math.sin(phase)*d,y=64+Math.cos(phase)*d;
   const g=c.createRadialGradient(x,y,0,x,y,i?12+R()*17:60);
   g.addColorStop(0,i?'rgba(255,255,255,.31)':'rgba(255,255,255,.88)');
   g.addColorStop(.55,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');
   rect(c,0,0,128,128,g);
  }
 });
 const vert=`attribute float density; varying vec2 t; varying float fade;
 void main(){ t=uv; fade=density; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
 const rubber=`varying vec2 t; varying float fade;
 void main(){float edge=1.-smoothstep(.32,.5,abs(t.x-.5));
  float ribs=.84+.16*cos(t.x*29.);
  gl_FragColor=vec4(.037,.03,.051,edge*fade*ribs);}`;
 const vapour=`uniform sampler2D wisps;uniform float night;uniform vec3 amber;
 varying vec2 t; varying float fade;
 void main(){ float a=texture2D(wisps,t).a;
  vec3 warm=mix(vec3(.78,.79,.84),vec3(1.06,.86,.69),.55);
  vec3 cool=mix(vec3(.62,.7,.9),vec3(.27,.33,.48),night);
  gl_FragColor=vec4(mix(cool,warm,1.-night*.85)*(.86+.18*amber.g),a*fade); }`;
 function makeStrip(fragment,uniforms,order){
  const geo=new T.BufferGeometry(),n=TRAIL_STEPS*8;
  const pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  const power=new T.BufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(n*2),2),index=[];
  for(let i=0;i<n;i+=4){
   uv.setXY(i,0,0);uv.setXY(i+1,1,0);uv.setXY(i+2,0,1);uv.setXY(i+3,1,1);
   index.push(i,i+1,i+2,i+1,i+3,i+2);
  }
  geo.setAttribute('position',pos);geo.setAttribute('uv',uv);geo.setAttribute('density',power);geo.setIndex(index);
  const mat=shade(vert,fragment,uniforms,{transparent:true,depthWrite:false,forceSinglePass:true});
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);
  return {pos,power,draw(count){
   mesh.visible=count>0;
   if(count){geo.setDrawRange(0,count*1.5);pos.needsUpdate=true;power.needsUpdate=true}
  }};
 }
 const tracks=makeStrip(rubber,{},-2),smoke=makeStrip(vapour,{wisps:unif(cloud),night:U.night,amber:U.amber},2);
 // Small additive orange-white sparks kicked off the rear tyres during hard
 // drifts. Fixed 64-particle pool: no allocation per frame.
 const sparkTex=labelCanvas(32,32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,244,206,1)');g.addColorStop(.35,'rgba(255,174,74,.85)');g.addColorStop(1,'rgba(255,96,16,0)');rect(c,0,0,32,32,g)});
 const sparkN=64,sparkPos=new Float32Array(sparkN*3),sparkCol=new Float32Array(sparkN*3),sparkLife=new Float32Array(sparkN),sparkVel=new Float32Array(sparkN*3);
 const sparkGeo=new T.BufferGeometry();sparkGeo.setAttribute('position',new T.BufferAttribute(sparkPos,3).setUsage(T.DynamicDrawUsage));sparkGeo.setAttribute('color',new T.BufferAttribute(sparkCol,3).setUsage(T.DynamicDrawUsage));
 const sparkMat=new T.PointsMaterial({size:.135,map:sparkTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,sizeAttenuation:true});
 const sparks=new T.Points(sparkGeo,sparkMat);sparks.frustumCulled=false;sparks.visible=false;sparks.renderOrder=4;scene.add(sparks);
 let sparkHead=0,lastAmb=0,sparkAcc=0;
 const rubberEdge=(i,x,z,wear)=>{
  tracks.pos.setXYZ(i,x-.125,.014,z);tracks.pos.setXYZ(i+1,x+.125,.014,z);
  tracks.power.setX(i,wear*.73);tracks.power.setX(i+1,wear*.73);
 };
 return r=>{
  let m=0,s=0;
  const dt=r&&lastAmb?clamp(r.ambience-lastAmb,0,.05):.016;
  if(r){if(r.ambience<lastAmb)for(let i=0;i<sparkN;i++)sparkLife[i]=0;lastAmb=r.ambience}
  else{lastAmb=0;for(let i=0;i<sparkN;i++)sparkLife[i]=0}
  let alive=0;
  for(let i=0;i<sparkN;i++){
   if(sparkLife[i]<=0)continue;
   sparkLife[i]-=dt;
   if(sparkLife[i]<=0){sparkCol[i*3]=sparkCol[i*3+1]=sparkCol[i*3+2]=0;continue}
   sparkVel[i*3+1]-=9.2*dt;
   sparkPos[i*3]+=sparkVel[i*3]*dt;sparkPos[i*3+1]+=sparkVel[i*3+1]*dt;sparkPos[i*3+2]+=sparkVel[i*3+2]*dt;
   if(sparkPos[i*3+1]<.015){sparkPos[i*3+1]=.015;sparkVel[i*3+1]*=-.34;sparkVel[i*3]*=.7;sparkVel[i*3+2]*=.7}
   const k=clamp(sparkLife[i]/.42,0,1);
   sparkCol[i*3]=1.35*k;sparkCol[i*3+1]=(.66+.3*k)*k;sparkCol[i*3+2]=.22*k;alive++;
  }
  if(r&&r.trailCount){
   const newest=r.trail[(r.trailHead+TRAIL_STEPS-1)%TRAIL_STEPS];
   const hard=(newest?.wear||0)>.5&&Math.abs(r.speed||0)>38&&!r.air;
   sparkAcc+=hard?dt*72:0;
   while(sparkAcc>=1){
    sparkAcc-=1;
    const side=sparkAcc%2<1?-1:1;
    const x=newest.x+.892*side*newest.cos-1.36*newest.sin;
    const z=1.36*newest.cos+.892*side*newest.sin+.12;
    const i=sparkHead++%sparkN;
    sparkLife[i]=.26+Math.random()*.34;
    sparkPos[i*3]=x+(Math.random()-.5)*.12;sparkPos[i*3+1]=.05+Math.random()*.06;sparkPos[i*3+2]=z+(Math.random()-.5)*.15;
    sparkVel[i*3]=(Math.random()-.5)*2.6+side*.35;sparkVel[i*3+1]=1.2+Math.random()*2.8;sparkVel[i*3+2]=1.8+Math.random()*4.6;
    alive++;
   }
  }else sparkAcc=0;
  sparks.visible=alive>0;
  if(alive){sparkGeo.attributes.position.needsUpdate=true;sparkGeo.attributes.color.needsUpdate=true}
  if(r&&r.trailCount){
   // Local +Z points toward the chase camera, and the two rear hubs are at
   // (±.892, .358, 1.36) in the same coordinate frame as the body mesh.
   for(let side=-1;side<=1;side+=2){
    let lastX,lastZ,lastWear;
    for(let j=0;j<r.trailCount;j++){
     const p=r.trail[(r.trailHead+TRAIL_STEPS-1-j)%TRAIL_STEPS],travel=r.z-p.z;
     const age=r.ambience-p.time;
     if(age>.46||travel>24)break;
     const x=p.x+.892*side*p.cos-1.36*p.sin,axle=1.36*p.cos+.892*side*p.sin;
     const z=axle+travel;
     if(j&&z<6&&(p.wear||lastWear)){
      rubberEdge(m,lastX,lastZ,lastWear);rubberEdge(m+2,x,z,p.wear);m+=4;
     }
     lastX=x;lastZ=z;lastWear=p.wear;
     if(!p.wear)continue;
     // Part of the smoke is carried along in the wake, then peels away.
     const f=age/.46,back=axle+.15+travel*(.13+.30*f);
     if(back>5.95)continue;
     const phase=p.time*38+side*4.4;
     const cx=x+side*(.06+f*.76)+(.05+f*.18)*Math.sin(phase)-p.sin*f*.73;
     const cy=.115+f*.99+.09*Math.cos(phase*.76),size=.4+f*1.8;
     const alpha=(1-f)*(1-f)*p.wear*(.155+.042*Math.sin(phase*1.7))*(1-clamp((back-4.1)/1.85,0,1));
     const a=size*Math.cos(phase*.29),b=size*Math.sin(phase*.29);
     const put=(i,u,v)=>{
      smoke.pos.setXYZ(i,cx+u*a-v*b,cy+(u*b+v*a)*.74,back);
      smoke.power.setX(i,alpha);
     };
     put(s,-1,-1);put(s+1,1,-1);put(s+2,-1,1);put(s+3,1,1);s+=4;
    }
   }
  }
  tracks.draw(m);smoke.draw(s);
 };
}
