// Short, road-relative spark trails in one draw call. Reuse the pool on restart.
function createImpactFX(scene){
 const capacity=72,particles=Array.from({length:capacity},()=>({life:0}));
 const position=new T.BufferAttribute(new Float32Array(capacity*6),3).setUsage(T.DynamicDrawUsage);
 const color=new T.BufferAttribute(new Float32Array(capacity*6),3).setUsage(T.DynamicDrawUsage);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',position);geo.setAttribute('color',color);
 const material=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
 const sparks=new T.LineSegments(geo,material);
 sparks.frustumCulled=false;sparks.visible=false;sparks.renderOrder=5;scene.add(sparks);
 const random=rand(4287);
 let head=0,lastRace=null,lastContact=null,lastTime=0,stream=0;

 function emit(x,y,z,side,end,speed,power){
  const p=particles[head++%capacity],spread=2+power*4.5;
  p.life=p.total=.16+random()*(.14+power*.24);
  p.x=x+(random()-.5)*.24;p.y=y+random()*.13;p.z=z+(random()-.5)*.30;
  p.vx=(random()-.5)*spread*2-side*(.6+random()*3);
  p.vy=.7+random()*(1.9+power*4);
  p.vz=speed/3.6*(.52+.35*random())+end*random()*4+(random()-.5)*spread;
 }

 return (r,at,reduced)=>{
  if(r!==lastRace){
   for(const p of particles)p.life=0;
   head=stream=0;lastContact=null;lastTime=r?.ambience||0;lastRace=r;
  }
  if(!r){sparks.visible=false;return}
  const dt=clamp(r.ambience-lastTime,0,.06);
  lastTime=r.ambience;
  for(const p of particles){
   if(p.life<=0)continue;
   p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=14*dt;
   const ground=(r.shortcut?driverHeight(r):skyLift(p.z))+.025;
   if(p.y<ground){p.y=ground;p.vy=Math.abs(p.vy)*.26;p.vx*=.72;p.vz*=.72}
  }
  const contact=r.contact;
  if(contact&&contact!==lastContact){
   lastContact=contact;
   if(r.ambience-contact.at<.16){
    const {x,y,z,side,end,speed,force}=contact;
    const count=Math.ceil((10+30*force)*(reduced?.4:1));
    for(let i=0;i<count;i++)emit(x,y,z,side,end,speed,force);
   }
  }
  if(r.scrape){
   stream+=dt*(reduced?22:72)*clamp(Math.abs(r.speed)/85,.22,1.4);
   const z=r.scrapeZ,y=(r.shortcut?driverHeight(r):skyLift(z))+.48;
   const edge=r.shortcut&&r.scrape!==r.shortcut.side?0:r.scrape*RAIL_EDGE;
   while(stream>=1){emit(edge,y,z,r.scrape,0,r.speed,.41);stream--}
  }else stream=0;

  let count=0;
  for(const p of particles){
   if(p.life<=0)continue;
   const u=p.z-r.z,trail=.020+.018*p.life/p.total;
   const x=p.x+at(u),bright=p.life/p.total*(reduced?.65:1);
   position.setXYZ(count,x,p.y,-u);
   position.setXYZ(count+1,x-p.vx*trail,p.y-p.vy*trail,-u+p.vz*trail);
   color.setXYZ(count,1.58*bright,1.04*bright,.37*bright);
   color.setXYZ(count+1,.62*bright,.15*bright,.025*bright);
   count+=2;
  }
  sparks.visible=count>0;
  if(count){geo.setDrawRange(0,count);position.needsUpdate=true;color.needsUpdate=true}
 };
}
