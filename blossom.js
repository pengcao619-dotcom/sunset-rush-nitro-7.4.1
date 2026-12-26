// Sakura riverbank. Coordinates are metres, +Z toward the camera, time in seconds.
// All geometry (including the shadow receivers) belongs to stage's resettable batches.
function createBlossoms(scene,U,batch){
 const wind=unif(0);
 let trees,shadePatch,flurry,rows;

 // Seven different sprays, each only the size of a twig, plus cherry bark. Paint
 // the five notched petals once as a path. The cutouts never turn to face the eye.
 function nursery(){
  const R=rand(64371),flower=new Path2D();
  for(let j=0;j<5;j++){
   const a=j*TAU/5,cs=Math.cos(a),sn=Math.sin(a);
   const p=(x,y)=>[x*cs-y*sn,y*cs+x*sn];
   flower.moveTo(0,0);
   flower.bezierCurveTo(...p(.18,-.19),...p(.76,-.82),...p(.31,-1));
   flower.quadraticCurveTo(...p(.13,-1.096),...p(.012,-.884));
   flower.quadraticCurveTo(...p(-.13,-1.075),...p(-.34,-.96));
   flower.bezierCurveTo(...p(-.62,-.72),...p(-.32,-.23),0,0);
   flower.closePath();
  }
  const map=labelCanvas(1024,512,c=>{
   const shades=['#ab496b','#cc6785','#ea8faa','#fba9b6','#ffbfca','#ffced0','#ffdcda','#ffeae0','#fff4df'];
   const colors=shades.map((s,i)=>{
    const g=c.createRadialGradient(0,0,0,-.12,-.15,1);
    g.addColorStop(0,'#bd3f60');g.addColorStop(.42,shades[Math.max(0,i-2)]);g.addColorStop(1,s);return g;
   });
   function bloom(x,y,r,light){
    c.save();c.translate(x,y);c.rotate(TAU*R());c.scale(r,r*(.49+.57*R()));
    c.fillStyle=colors[light];c.fill(flower);
    ellipse(c,0,0,.29,.27,'#b93854');
    if(r>8){
     for(let j=0;j<5;j++){
      c.rotate(1.257);line(c,0,0,.06,-.43,.054,'#ffe4bc');
      ellipse(c,.06,-.43,.075,.071,'#ffd588');
     }
    }
    c.restore();
   }
   // The knots of each flowering spray follow an asymmetric branching fan.
   const fans=[
    [[45,152],[92,179],[149,175],[207,145],[177,93],[74,94],[117,112],[126,59]],
    [[56,177],[97,147],[49,106],[145,170],[190,132],[107,76],[168,58],[209,91]],
    [[68,125],[43,173],[96,77],[140,123],[171,76],[204,128],[193,171],[155,203]],
    [[42,115],[74,167],[118,121],[89,64],[138,68],[197,86],[209,156],[143,157]],
    [[50,141],[93,117],[80,79],[125,155],[187,177],[166,111],[201,84],[141,53]],
    [[62,86],[47,130],[106,99],[168,74],[193,113],[118,157],[167,176],[145,213]],
    [[63,160],[98,125],[98,77],[139,118],[176,99],[204,58]]
   ];
   for(let t=0;t<7;t++){
    c.save();c.translate((t%4)*256,(t>>2)*256);
    c.beginPath();c.rect(5,5,246,246);c.clip();
    const fan=fans[t],sparse=t===6;
    for(const [x,y] of fan){
     const k=112+R()*27,z=117+R()*29;
     line(c,128,134,k,z,3.1,'#66394a');line(c,k,z,x,y,2.1,'#884252');
     for(let j=0;j<6;j++){
      const a=TAU*R(),dx=Math.cos(a),dy=Math.sin(a),u=x+dx*19,v=y+dy*19;
      line(c,x,y,u,v,1.7,'#a35653');
      if(j%3){
       const l=9+R()*10;
       poly(c,R()<.6?'#8c4c4b':'#bd7850',u,v,u+dx*6+dy*4,v+dy*6-dx*4,u+dx*l,v+dy*l,u+dx*8-dy*2,v+dy*8+dx*2);
      }else ellipse(c,u,v,4,6,'#d85072');
     }
    }
    for(const [x,y] of fan){
     // Background florets, then the sharply lit faces and a few loose buds.
     for(let k=0;k<(sparse?6:16);k++){
      const a=TAU*R(),d=R()*34;
      c.save();c.translate(x+d*Math.cos(a),y+d*Math.sin(a));
      c.rotate(a);c.scale(7+R()*9,7+R()*7);c.fillStyle=shades[1+Math.floor(R()*4)];c.fill(flower);c.restore();
     }
     for(let k=0;k<(sparse?8:16);k++){
      const a=k*2.4+R()*.55,d=(sparse?27:35)*Math.sqrt(R());
      const u=x+d*Math.cos(a),v=y+.84*d*Math.sin(a);
      const light=clamp(Math.floor(3+(y-v)*.083+R()*5.3),2,8);
      bloom(u,v,6+R()*7.5,light);
     }
    }
    c.restore();
   }
   c.save();c.translate(768,256);rect(c,0,0,256,256,'#654353');
   for(let i=0;i<360;i++){
    let x=256*R(),y=298*R()-43;
    line(c,x,y,x+R()*6-3,y+12+75*R(),.7+5*R(),i%3?'#321d352f':'#da886636');
   }
   for(let i=0;i<340;i++){
    const x=R()*256-7,y=R()*256,d=2+R()*14;
    line(c,x,y,x+d,y-.6,1.6,'#291a326e');line(c,x+2,y+1,x+.82*d,y+.8,.7,'#ffba8865');
   }
   c.restore();
  });
  // Filter associated colors into the mip chain to avoid black petal fringes.
  map.premultiplyAlpha=true;return map;
 }

 const treeV=`
 attribute vec4 dye;
 uniform vec3 sunbeam;
 uniform float breeze,night,rain,storm,sunPower;
 varying vec4 wash;
 varying vec2 st,cell;
 varying float veil;
 void main(){
  vec3 root=instanceMatrix[3].xyz;
  vec4 p=instanceMatrix*vec4(position,1.);
  vec3 N=normalize(mat3(instanceMatrix)*normal);
  float exposure=max(0.,dot(N,sunbeam));
  float hue=fract(instanceMatrix[1].y*17.51);
  float range=-root.z;
  vec3 color=dye.rgb;
  if(dye.a>.5){
   float gust=sin(1.54*breeze+13.1*hue+position.x*.8+position.z*.46);
   p.x+=gust*.033;
   p.y+=.018*gust+.014*sin(breeze*2.36+position.z*2.+position.y);
   float edge=max(0.,N.y)*.085+exposure*.071;
   color*=vec3(.97,.913+.094*hue,.956+.051*hue)+edge;
  }else{
   float light=max(0.,dot(N,vec3(-.49,.74,-.43)));
   color*=vec3(.68,.67,.79)+light*vec3(.55,.47,.36)+exposure*vec3(.44,.32,.2);
  }
  // Weather and night grading: blossom canopies are lit by the sky, so at
  // night they fall to a cool moonlit silhouette and in rain they lose
  // saturation instead of glowing like a daytime poster.
  float lightK=mix(1.,.34,night)*mix(.55,1.,clamp(sunPower,0.,1.))*(1.-rain*.22-storm*.18);
  color*=lightK*mix(vec3(1.),vec3(.42,.48,.64),night*.85);
  color=mix(color,vec3(dot(color,vec3(.30,.59,.11)))*vec3(.82,.88,.94),clamp(rain*.32+storm*.26,0.,.48));
  float fade=1.-smoothstep(172.,224.,range);
  if(dye.a>1.5) fade*=1.-smoothstep(25.,46.,range);
  wash=vec4(color,fade);
  veil=1.-exp(-max(0.,-p.z-13.)*.0056);
  st=uv;
  cell=dye.a>.5?fract(uv*vec2(4.,2.))-.5:vec2(0.);
  gl_Position=projectionMatrix*viewMatrix*p;
 }`;
 const treeF=`
 uniform sampler2D petals;
 uniform vec3 mist;
 varying vec4 wash;
 varying vec2 st,cell;
 varying float veil;
 void main(){
  vec4 f=texture2D(petals,st);
  // MSAA may shade outside a skinny triangle. Reject samples whose filter
  // straddles a tile edge, especially at glancing angles and coarse mips.
  vec2 footprint=fwidth(cell);
  float border=max(abs(cell.x),abs(cell.y))+.34*max(footprint.x,footprint.y);
  float coverage=wash.a*smoothstep(.16,.73,f.a)*(1.-smoothstep(.416,.49,border));
  if(coverage<.12)discard;
  vec3 c=min(vec3(1.),f.rgb*(wash.rgb/max(.125,f.a)));
  gl_FragColor=vec4(mix(c,mist,veil),coverage);
 }`;

 // Both levels are grown from the very same nodes. Distant boughs omit small
 // bends and the inner folds of the sprays, retaining their silhouettes.
 function sapling(seed,form,material){
  const R=rand(seed),jitter=n=>n*(2*R()-1);
  const mesh=()=>({p:[],n:[],uv:[],dye:[],index:[]}),near=mesh(),far=mesh();
  function point(g,p,n,u,v,t,r,gain,b,kind){
   g.p.push(p.x,p.y,p.z);g.n.push(n.x,n.y,n.z);
   if(kind){u=.004+.992*u;v=.004+.992*v}
   g.uv.push(((t%4)+u)*.25,1.-((t>>2)+v)*.5);g.dye.push(r,gain,b,kind);
  }
  function finish(g,max){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2));
   geo.setAttribute('dye',new T.Float32BufferAttribute(g.dye,4));
   geo.setIndex(g.index);return batch(geo,material,max);
  }
  // Transport the cross section along the changing tangent. Irregular rings
  // flare at the root and forks rather than leaving caps between cylinders.
  function wood(g,nodes,radii,sides,keep){
   let axis=V(0,0,1);
   for(let j=0;j<keep.length;j++){
    const k=keep[j],o=nodes[k],i=g.p.length/3;
    const dir=nodes[Math.min(k+1,nodes.length-1)].clone().sub(nodes[Math.max(0,k-1)]).normalize();
    if(Math.abs(axis.dot(dir))>.99)axis=V(1,0,0);
    const x=V().crossVectors(dir,axis).normalize();axis=V().crossVectors(x,dir).normalize();
    for(let f=0;f<=sides;f++){
     const a=f*TAU/sides,dr=1+.083*Math.sin(3*a+.61*k)+.054*Math.cos(5*a-.4*k);
     const normal=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(axis,Math.sin(a));
     const p=o.clone().addScaledVector(normal,radii[k]*dr);
     const light=.78+.22*clamp(o.y*1.8,0,1)+.068*Math.sin(4*a+.73*k);
     point(g,p,normal,.04+.92*f/sides,.96-.92*k/(nodes.length-1),7,light,light,light,0);
     if(f&&j){const v=i+f;g.index.push(v-sides-2,v-1,v,v-sides-2,v,v-sides-1)}
    }
   }
  }
  function branch(nodes,radii,sides,low,keep){
   wood(near,nodes,radii,sides,nodes.map((_,i)=>i));
   if(low)wood(far,nodes,radii,low,keep);
  }
  function offset(o,a,length,rise,cross=0){
   return V(o.x+length*Math.cos(a)-cross*Math.sin(a),o.y+rise,o.z+length*Math.sin(a)+cross*Math.cos(a));
  }
  // A bowed patch is attached to a real tip. Adjacent patches are staggered in
  // depth, with light coming through the underside and dark recesses at forks.
  function spray(o,a,w,h,tip,slope,level,detail=false){
   const t=detail?6:Math.floor(R()*6),flip=R()<.5;
   const along=V(Math.cos(a),slope,Math.sin(a)).normalize();
   const z=V(-Math.sin(a),0,Math.cos(a));
   const up=V().crossVectors(z,along).multiplyScalar(Math.cos(tip)).addScaledVector(z,Math.sin(tip));
   const n=V().crossVectors(along,up),bend=.088*w+jitter(.055);
   const brightness=level+jitter(.055),scale=clamp((o.y-3.1)*.30,0,1);
   const corner=(g,u,v)=>{
    const dx=u-.5,dy=.5-v;
    const p=o.clone().addScaledVector(along,dx*w).addScaledVector(up,dy*h);
    if(dx||dy)p.addScaledVector(n,-bend);
    const normal=V(dx*along.x+dy*up.x,.47+dy,.42*dx*along.z+dy*up.z).normalize();
    const shade=brightness+.17*dy;
    point(g,p,normal,flip?1-u:u,v,t,shade*(.94+.135*scale),shade*(.73+.34*scale),shade*(.87+.182*scale),detail?2:1);
   };
   const add=g=>{
    const i=g.p.length/3;
    corner(g,0,0);corner(g,1,0);corner(g,1,1);corner(g,0,1);
    if(g===far)g.index.push(i,i+1,i+2,i,i+2,i+3);
    else{
     corner(g,.5,.5);
     for(let k=0;k<4;k++)g.index.push(i+k,i+((k+1)%4),i+4);
    }
   };
   add(near);if(!detail)add(far);
  }
  function truss(o,a,size,lit){
   const w=size*(1.78+jitter(.22)),slope=jitter(.42);
   spray(o,a,w,size*(1.26+jitter(.13)),jitter(.79),slope,lit);
   const other=offset(o,a,.15+jitter(.16),jitter(.23),jitter(.24));
   spray(other,a+1.48+jitter(.45),w*.87,size*1.19,jitter(.93),jitter(.53),lit-.044);
   const fringe=offset(o,a,w*.31,-.21+jitter(.22),jitter(.3));
   spray(fringe,a+jitter(.84),size*.99,size*.76,jitter(.68),-.42+jitter(.48),lit+.083,true);
  }
  const bow=[-.31,.27,-.16][form],lean=[.47,-.32,.26][form];
  const spine=[V(0,-.087,0),V(.016,.16,.026),V(bow*.32,.54,.099),V(bow,1.12,.13),
   V(bow*1.06,1.62,.09),V(bow*.54,2.04,-.06),V(lean*.3,2.49,-.19),V(lean,2.93,-.17),
   V(lean*1.31,3.66,.06),V(lean*1.27,4.16,.31),V(.35*lean,4.88,.33),
   V(-.29*lean,5.51,.64),V(.18*lean,5.89,.75),V(.56*lean,6.49,.54)];
  branch(spine,[.55,.421,.343,.325,.31,.32,.26,.215,.184,.14,.115,.088,.043,.012],9,5,[0,3,5,7,9,11,13]);
  for(let i=0;i<6;i++){
   const a=TAU*i/6+jitter(.28);
   branch([spine[2],offset(spine[0],a,.43,.196),offset(spine[0],a,.76+R()*.34,.052,jitter(.17))],[.151,.123,.036],4);
  }
  // Broad low limbs reach both down the bank and toward the passing camera.
  // Successive leaders split higher and off-axis, leaving windows in the crown.
  const arms=[[4,.19,3.55,3.92],[5,2.89,3.51,4.24],[6,1.42,3.42,4.09],
   [6,-1.57,3.47,4.44],[7,-.58,3.1,5.15],[8,-2.52,2.92,5.35],
   [8,2.15,2.76,5.26],[9,.64,2.25,5.96],[10,-1.23,2.12,6.14],[10,2.91,1.98,6.17]];
  for(let i=0;i<arms.length;i++){
   const [k,angle,span,height]=arms[i],base=spine[k],a=angle+jitter(.23);
   const d=span*(1+jitter(.11)),h=height-base.y+jitter(.29);
   const bend=jitter(.49),s=R()<.5?-1:1,r=i<3?.188:i<7?.126:.086;
   const limb=[base,offset(base,a,.16*d,h*.28,bend*.65),offset(base,a,.32*d,h*.57,bend),
    offset(base,a,.58*d,h*.62,bend*.7+jitter(.16)),offset(base,a,.74*d,h*.86,jitter(.21)),
    offset(base,a,.92*d,h*.91,jitter(.16)),offset(base,a,d,h,bend*-.66)];
   branch(limb,[r,r*.87,r*.72,r*.52,r*.37,r*.21,.012],i<4?6:4,3,[0,2,4,6]);
   truss(limb[6],a,1.05+jitter(.13),1.01);
   for(let f=0;f<3;f++){
    const fork=limb[2+f],turn=a+s*(f===1?-1:1)*(.86+jitter(.37));
    const reach=(.98+.62*R())*(1-.08*f),up=f===0?1.1+jitter(.31):.53+jitter(.51);
    const elbow=offset(fork,turn,reach*.55,up*.34,jitter(.17));
    const top=offset(fork,turn,reach,up,jitter(.15));
    branch([fork,elbow,top],[r*(.44-.084*f),.035-.005*f,.009],3);
    // The distant taper is thin enough to be subpixel from the roadside.
    const end=offset(elbow,turn+s*1.38,.48+jitter(.19),.44+jitter(.29));
    branch([elbow,end],[.024,.006],3);
    const w=(f===1?.94:1.05)+jitter(.15);
    truss(top,turn,w,.96+jitter(.065));
    spray(end,turn-.34,w*1.13,w*.81,jitter(.91),jitter(.54),.92,true);
   }
   if(i<7){
    const twig=offset(limb[4],a-.89*s,.93,-.34+jitter(.18));
    branch([limb[4],offset(limb[4],a-.7*s,.49,-.03),twig],[.045,.021,.008],3);
    spray(twig,a-.9*s,1.42,1.04,jitter(.52),-.47,.89);
   }
  }
  truss(spine[13],.28,1.1,1.03);
  truss(spine[11],-1.14,1.14,.947);
  return {near:finish(near,12),far:finish(far,56)};
 }

 // A perforated canopy shadow, slanting toward the viewer. Clip the receiver
 // itself in road coordinates so a shadow can never float out over the river.
 function sunlight(){
  const R=rand(10813);
  const map=labelCanvas(256,256,c=>{
   c.lineCap='round';
   glow(c,128,164,123,94,'#190928b8');
   line(c,128,128,123,155,13,'#1506217f');
   line(c,123,155,130,175,10,'#19092866');
   for(let i=0;i<17;i++){
    const a=TAU*i/17,s=.36+R()*.56,x=125+92*Math.cos(a)*s,y=162+62*Math.sin(a)*s;
    line(c,126,158,x,y,1.6+R()*3,'#19092059');
    glow(c,x,y,38,33,'#20122c97');
    for(let j=0;j<31;j++){
     const u=x+R()*46-23,v=y+R()*30-15;
     ellipse(c,u,v,2+R()*8,1+R()*4,'#1d122b41');
    }
   }
   c.globalCompositeOperation='destination-out';
   for(let i=0;i<260;i++){
    const u=22+R()*215,v=77+R()*159;
    ellipse(c,u,v,1+R()*4,1+R()*3,'#0007');
   }
   c.globalCompositeOperation='source-over';
   glow(c,128,128,33,19,'#160721ef');glow(c,128,128,20,12,'#13061cf5');
  });
  const v=`varying vec2 st;varying float opacity;
   void main(){
    vec3 root=instanceMatrix[3].xyz;
    vec3 axis=instanceMatrix[0].xyz;
    float side=length(axis)-40.;
    float scale=instanceMatrix[1].y;
    float w=4.9*scale;
    float left=max(-w,(side<0.?-39.9:8.42)-side);
    float right=min(w,(side<0.?-9.31:11.48)-side);
    float dx=mix(left,right,uv.x),du=(uv.y-.5)*12.*scale;
    st=vec2(.5+.5*dx/w,uv.y);
    opacity=1.-smoothstep(46.,89.,-root.z);
    vec3 p=root+vec3(dx+du*axis.z/axis.x,0.,-du);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`;
  const f=`uniform sampler2D shadowMapFleck;uniform float night,rain;varying vec2 st;varying float opacity;
   void main(){
    vec2 edge=smoothstep(vec2(.0),vec2(.09),min(st,1.-st));
    float a=texture2D(shadowMapFleck,st).a*opacity*edge.x*edge.y;
    gl_FragColor=vec4(.104,.054,.145,a*.79*(1.-night*.58)*(1.-rain*.25));
   }`;
  const mat=shade(v,f,{shadowMapFleck:unif(map),night:U.night,rain:U.rain},{transparent:true,depthWrite:false,side:T.FrontSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  return batch(new T.PlaneGeometry(1,1),mat,32);
 }

 // A cupped, split-tip petal. Instances tumble on all three axes, including
 // the ones drifting across the verge. No screen-space particle layer.
 function fallen(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([
   0,-.53,0, -.28,-.21,.018, -.36,.16,-.035, -.23,.43,-.078,
   -.11,.48,-.10, .014,.33,-.04, .178,.495,-.09, .32,.358,-.056,
   .358,.109,-.023, .25,-.19,.026, .03,-.064,.136
  ],3));
  const index=[];
  for(let i=0;i<10;i++)index.push(i,(i+1)%10,10);
  g.setIndex(index);
  const v=`varying vec3 pigment;
   void main(){
    vec4 p=instanceMatrix*vec4(position,1.);
    float shine=abs(normalize(instanceMatrix[2].xyz).z);
    pigment=mix(vec3(.91,.34,.54),vec3(1.,.88,.84),smoothstep(-.52,.36,position.y));
    pigment+=position.z*.62+shine*.063;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`;
  const f=`uniform float night,rain,storm,sunPower;varying vec3 pigment;
   void main(){
    float lightK=mix(1.,.34,night)*mix(.55,1.,clamp(sunPower,0.,1.))*(1.-rain*.22-storm*.18);
    vec3 c=pigment*lightK*mix(vec3(1.),vec3(.42,.48,.64),night*.85);
    c=mix(c,vec3(dot(c,vec3(.30,.59,.11)))*vec3(.82,.88,.94),clamp(rain*.32+storm*.26,0.,.48));
    gl_FragColor=vec4(c,1.);
   }`;
  return batch(g,shade(v,f,{night:U.night,rain:U.rain,storm:U.storm,sunPower:U.sunPower}),288);
 }
 const pollen=[];
 function plant(){
  const mat=shade(treeV,treeF,{sunbeam:U.sunbeam,mist:U.mist,breeze:wind,night:U.night,rain:U.rain,storm:U.storm,sunPower:U.sunPower,petals:unif(nursery())},{alphaToCoverage:true});
  trees=[sapling(1824,0,mat),sapling(7352,1,mat),sapling(2316,2,mat)];
  shadePatch=sunlight();flurry=fallen();
  const R=rand(31607);
  for(let i=0;i<128;i++)pollen.push({
   x:R()*3.25-.04,z:R()*6.76-3.38,y:3.56+R()*2.05,
   phase:R(),rate:.094+R()*.064,angle:TAU*R(),spin:1.2+R()*2.8,
   gust:1.35+R()*7.8,fall:R()*2.71,size:.055+.081*R()
  });
  // The indexed lots extend in both directions. The repeat lies beyond the
  // full course, and the outer rows have different strides and elevations.
  function row(step,offset,spread,x1,x2,h1,h2){
   const slots=[];
   let type=0;
   for(let j=0;j<173;j++){
    type=(type+1+Math.floor(2*R()))%3;
    const h=mix(h1,h2,R()),radius=h*(.938+.18*R());
    slots.push({tree:trees[type],x:mix(x1,x2,R()),z:offset+spread*(R()*2-1),
     h,radius,yaw:TAU*R(),phase:R(),first:Math.floor(R()*128)});
   }
   return {step,slots};
  }
  rows=[row(12.5,6.6,1.55,-10.08,-11.17,.89,1.062),
   row(16,10.7,1.8,9.49,10.33,.895,1.045),
   row(17.4,12.7,3.51,-16.8,-21.4,.79,1.28),
   row(22.6,4.2,3.33,-25.6,-34.3,.86,1.34)];
 }

 // Closed-form motion in track space. A reversing car passes the same flurry
 // again without reversing gravity or having to keep a particle history.
 function drift(lot,u,at,time){
  const left=lot.x<0;
  for(let j=0;j<24;j++){
   const p=pollen[(lot.first+j)&127];
   const cycle=p.phase+lot.phase+time*p.rate,t=cycle-Math.floor(cycle);
   const a=time*p.spin+p.angle+lot.phase*TAU,flutter=Math.sin(a);
   const z=u+p.z-t*p.fall+.4*Math.cos(a*.71);
   if(z< -4.8||z>58)continue;
   const bend=.43*flutter+.59*Math.sin(a*.459);
   const side=lot.x+(left?p.x:-p.x)+bend+t*(left?p.gust:1.32-p.gust*.55);
   const y=.15+(1-t)*(p.y*lot.h+.147*flutter+.08*Math.cos(a*1.74));
   const margin=Math.abs(side-U.seat.value.x);
   let scale=p.size*clamp(Math.min(t*10,(1-t)*12,(z+4.8)*.32,(58-z)*.077),0,1);
   if(z<3.4)scale*=clamp(Math.max(margin-1.17,z-2.4,y-1.59),0,1);
   if(scale<.004)continue;
   flurry(at(z)+side,y,-z,a*.68,scale,scale,scale,flutter*1.47,a*1.11+.37*Math.cos(a*.71));
  }
 }
 return function(pos,at,orient,time){
  if(!trees)plant();
  wind.value=time;
  const lens=U.lens.value.x,pivot=U.pivot.value.x;
  const eye=U.seat.value.x*.76;
  for(let r=0;r<rows.length;r++){
   const row=rows[r],step=row.step,n=row.slots.length;
   for(let j=Math.floor((pos-12)/step)-1;j*step-pos<224;j++){
    // Two windows in every seven riverbank lots are kept open to the water.
    if(r===1){const k=((j%7)+7)%7;if(k===2||k===6)continue}
    const lot=row.slots[((j%n)+n)%n],u=j*step-pos+lot.z;
    if(u< -12||u>=224)continue;
    if(r<2&&u<65)drift(lot,u,at,time);
    const x=at(u)+lot.x,radius=lot.radius,turn=orient(u);
    // The pivot is off-centre in the showroom. A conservative envelope also
    // covers vertical screens, the boost pullback and the nearest limbs.
    const reach=6.1*radius+1,view=Math.max(0,u+10+reach)*lens+6.2;
    if(x+reach<eye-pivot*view||x-reach>eye+(1-pivot)*view)continue;
    const put=r<2&&u<46?lot.tree.near:lot.tree.far;
    put(x,.119,-u,turn+lot.yaw,radius,lot.h,radius);
    // Pack lateral distance in the length of the projected local X axis.
    if(u<89)shadePatch(x,.125,-u,turn,40+lot.x,radius,1);
   }
  }
 };
}
