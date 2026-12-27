// Starport is a world-space circuit. The road, buildings, viaducts and cars
// all use the same arc length parametrisation as the navigation panel.
// Only the root moves when the driver turns. All static meshes are built once.
const portVertex=`
attribute vec3 tint;
attribute vec2 coat;
varying vec3 base,normalW,world,local;
varying vec2 st,style;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  normalW=normalize(mat3(modelMatrix)*normal);
  base=tint;style=coat;world=p.xyz;local=position;st=uv;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const portFragment=`
uniform sampler2D graphics,sunset;
uniform float worldTime,fogDensity,heading,rain,fog,lightning;
varying vec3 base,normalW,world,local;
varying vec2 st,style;
float random2(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
 q+=dot(q,q.yzx+19.19);
 return fract((q.x+q.y)*q.z);
}
float bar(float x,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(x));}
void main(){
 vec3 view=cameraPosition-world;
 float d=length(view);
 vec3 eye=view/max(.01,d);
 vec3 n=normalize(normalW);
 float side=.47+.16*dot(n,vec3(-.48,.73,.48))+.14*n.y;
 float horizon=clamp(.42+local.y/125.,.2,1.);
 float k=style.y;
 vec3 c=base*(side+.16*horizon)+vec3(.028,.027,.078);
 if(k>.5&&k<1.5){
   c=base*style.x;
 }else if(k>1.5&&k<2.5){
   // Rectangular windows follow metres on each facade, including the
   // chamfered faces of the glass towers. Mip out fine mullions at speed.
   vec2 grid=st/vec2(2.1,3.13);
   vec2 id=floor(grid),f=abs(fract(grid)-.5);
   vec2 filterW=clamp(fwidth(grid)*.55,.01,.48);
   vec2 aperture=1.-smoothstep(vec2(.436,.326)-filterW,vec2(.436,.326)+filterW,f);
   float seed=style.x;
   float windowId=random2(id+seed*63.);
   float floorId=random2(vec2(id.y,seed));
   float office=random2(floor(grid/vec2(3.,1.))+seed*37.);
   float on=step(.64,office*.68+windowId*.32+.19*(floorId-.5));
   vec3 pane=mix(vec3(.037,.048,.132),base*(.64+side*.8),horizon);
   pane+=vec3(.09,.04,.16)*pow(fract(grid.x*.043+seed),3.);
   vec3 light=mix(vec3(.24,.76,1.12),vec3(1.18,.67,.28),step(.63,floorId));
   c=mix(pane*.61,pane+light*on*(.39+.6*windowId),aperture.x*aperture.y);
   c+=base*bar(f.y-.43,.02,filterW.y)*.62;
   c*=.68+.38*smoothstep(.2,11.,local.y);
 }else if(k>2.5&&k<3.5){
   vec2 uv=clamp(st,vec2(.003,.013),vec2(.997,.987));
   uv=(uv+vec2(mod(style.x,2.),10.-floor(style.x/2.)))/vec2(2.,11.);
   c=texture2D(graphics,uv).rgb*1.21;
   c+=c*.14*pow(.5+.5*sin(st.x*5.-worldTime*2.),6.);
 }else if(k>3.5&&k<4.5){
   // The low water plane extends under the bridge and across the harbour.
   vec2 p=local.xz;
   float chop=random2(floor(p*vec2(1.5,3.)))+sin(p.x*.9+worldTime*1.3+p.y*1.6);
   float u=fract(atan(-eye.x,eye.z)/6.283185+.5+heading+.0018*chop);
   float v=.23+.67*abs(eye.y)+.014*chop;
   vec3 city=texture2D(sunset,vec2(u,min(.85,v))).rgb;
   c=vec3(.021,.055,.156)+city*vec3(.46,.52,.68);
   float streak=pow(max(.0,sin(p.x*.101+sin(p.y*.041))*.5+.5),13.);
   c+=mix(vec3(.1,.62,.92),vec3(1.,.22,.48),step(.5,fract(p.x*.012)))*streak*max(0.,chop)*.48;
 }else if(k>4.5&&k<5.5){
   vec2 f=abs(fract(st/vec2(4.,3.))-.5);
   c=base*(.55+.52*(1.-f.y));
   c+=vec3(.04,.28,.58)*pow(f.y*2.,8.)*.44;
   c*=1.-.33*step(.485,max(f.x,f.y));
 }else if(k>5.5&&k<6.5){
   c=base*(.88+.14*sin(worldTime+local.y*.24))*(.6+.46*abs(dot(n,eye)));
 }else if(k>6.5&&k<7.5){
   vec2 a=st*vec2(2.,1.6),cell=floor(a);
   float id=random2(cell),team=random2(cell+5.);
   vec2 uv=fract(a)-.5;
   float head=1.-smoothstep(.10,.25,length((uv-vec2(0.,.18))*vec2(.8,1.)));
   float shirt=(1.-smoothstep(.28,.48,abs(uv.x)))*(1.-smoothstep(-.02,.18,uv.y));
   c=mix(vec3(.08,.10,.24),vec3(.95,.27,.43),team);
   c=mix(c,vec3(.06,.8,1.),step(.67,id));
   c*=.26+shirt*.71;
   c+=vec3(.96,.64,.54)*head*.8;
   c+=vec3(1.2,.93,.8)*step(.93,id)*smoothstep(.77,1.,sin(worldTime*3.+team*20.));
 }else if(k>8.5){
   // A deck is one continuous surface with an illuminated glass spine.
   float across=abs(st.x-3.82),metres=st.y;
   float aa=clamp(fwidth(metres)*.53,.012,.35);
   float crossbar=bar(mod(metres+.5,5.)-.5,.044,aa);
   float edge=bar(across-3.25,.067,.028);
   float grid=bar(mod(across+.75,1.5)-.75,.024,.021);
   float arrow=mod(metres+across*.69,13.);
   float mark=(1.-smoothstep(.57-aa,.57+aa,abs(arrow-6.)))*(1.-smoothstep(2.,2.15,across));
   float flash=.6+.4*cos(metres*.19-worldTime*4.);
   c=vec3(.035,.09,.136)+base*(.08+.12*flash+.11*grid+.11*crossbar);
   c+=base*(.88*edge+.13*exp(-abs(across-3.25)*1.9)+mark*(.44+.5*flash));
   c+=vec3(.07,.14,.19)*pow(1.-abs(dot(eye,n)),4.);
 }else if(k>7.5){
   c=base*(.68+.7*pow(.5+.5*cos(style.x-worldTime*3.),2.));
 }
 float haze=1.-exp(-max(0.,d-16.)*(fogDensity+.0009));
 vec3 air=mix(vec3(.175,.218,.46),vec3(.37,.37,.49),fog);
 c=mix(c,air,min(.95,haze));
 gl_FragColor=vec4(c+lightning*.22,1.);
}`;

// One atlas for original sponsor art, road signs and animated LED panels.
function portSigns(){
 const tex=labelCanvas(1536,2112,(c,w,h)=>{
  const signs=[
   ['星 港 不 夜 城','STARPORT   /   NIGHT GRAND PRIX','#152072','#cf1671'],
   ['STARPORT','NIGHT  GP    •    01','#11143f','#0079ad'],
   ['断 桥','MIND  THE  GAP','#931534','#ea6926'],
   ['星 海 隧 道','STARLIGHT   TUNNEL','#291280','#036899'],
   ['凌 波 大 桥','CROSS  THE  BAY','#113951','#005d91'],
   ['NOVA','RACING  DIVISION','#510f49','#f12e58'],
   ['AERO  77','MAGLEV  EXPRESS','#1a1c49','#046aa1'],
   ['流 光 广 场','PRISM   SQUARE','#521246','#bc1691'],
   ['<<<','','#260c28','#781c39'],['>>>','','#260c28','#781c39'],
   ['星 夜 堂','MIDNIGHT   DINER','#7c1328','#e04921'],
   ['湾 岸 上 行','SKYLINE   DRIVE','#131b60','#36259b'],
   ['PRISM','LIVE  IN  STARPORT','#201252','#9138d1'],
   ['海 風','OCEAN  BREEZE','#102956','#076598'],
   ['极 光 之 门','AURORA   GATE','#111451','#6137b6'],
   ['FINISH','STARPORT    /    GP','#181234','#722984'],
   ['↗  云 顶 天 桥','飞跃 68 m   /   靠右驶入','#093143','#02a482'],
   ['↖  水 岸 栈 道','飞跃 48 m   /   靠左驶入','#093143','#02a482'],
   ['↖  主  路','NITRO    /    × 2','#141652','#3052b5'],
   ['主  路  ↗','NITRO    /    × 2','#141652','#3052b5'],
   ...starport.shortcuts.map(({gap:g})=>['助 推 带','保持油门   /   '+g.min+'  KM/H','#421734','#e54824'])
  ];
  for(const [i,[name,small,lo,hi]] of signs.entries()){
   c.save();c.translate((i%2)*768,(i>>1)*192);
   c.beginPath();c.rect(0,0,768,192);c.clip();
   const g=c.createLinearGradient(32,0,735,192);g.addColorStop(0,lo);g.addColorStop(.68,hi);g.addColorStop(1,lo);
   rect(c,0,0,768,192,g);
   if(i===8||i===9){
    if(i===8){c.translate(768,0);c.scale(-1,1)}
    for(let x=-60;x<780;x+=154){
     c.shadowColor='#ff6244';c.shadowBlur=24;
     poly(c,'#ffeb67',x,8,x+68,8,x+142,96,x+68,184,x,184,x+72,96);
    }
   }else{
    for(let j=-120;j<920;j+=57)poly(c,'#a6dfff12',j,0,j+15,0,j-105,192,j-120,192);
    for(const s of [-1,1]){
     c.save();c.translate(384,96);c.scale(s,1);
     for(let a=0;a<3;a++){
      const x=254+a*38;
      poly(c,a===0?'#fff':a===1?'#76f7ff':'#ffdf60',x,-48,x+20,-48,x+54,0,x+20,48,x,48,x+34,0);
     }
     c.restore();
    }
    c.textAlign='center';c.fillStyle=i===2?'#ffe377':'#ffffff';
    c.font='italic 900 102px "Segoe UI", "Microsoft YaHei", sans-serif';
    c.shadowColor=hi;c.shadowBlur=9;c.fillText(name,382,116,486);
    c.font='bold 29px Arial';c.fillStyle='#bbfffb';c.fillText(small,384,162,510);
   }
   rect(c,0,3,768,5,'#ffffffb0');rect(c,0,184,768,4,'#ffc361');
   c.restore();
  }
 });
 tex.anisotropy=4;return tex;
}

// The projection over the bay is a single mesh. Tail, flukes and light
// filaments share the same travelling wave, including at their joins.
function createSkyWhale(clock){
 const shape=new Bodywork(),skin=surface(0x237eff),fin=surface(0x693cff,.1,1);
 const glow=surface(0x69ffff,1,2),gold=surface(0xffdf82,1,2),ink=surface(0x14164a,1,2);
 const contour=[[-22,.9,.44,1.1],[-20,.55,1.04,1.33],[-16,.02,1.63,1.47],
  [-11,0,2.57,2.18],[-6,.22,3.72,3.58],[0,.41,4.92,4.65],[6,.4,5.36,5.2],
  [11,.35,4.94,5.12],[16,.32,4.12,4.46],[19,.4,3.04,3.37],[21,.65,1.51,2.11],
  [21.8,.81,.13,.22],[21.84,.81,0,0]];
 shape.grid(contour.map(([x,y,h,w])=>Array.from({length:33},(_,j)=>{
  const a=j*TAU/32;
  return [x,y+h*Math.cos(a),w*Math.sin(a)];
 })),skin);
 shape.skin([[[-12,2,0],[-10,3,0],[-10,5.76,0]],
             [[-5,3,.2],[-7,4.7,.15],[-10,5.76,0]]],fin,9);
 for(const side of [-1,1]){
  // The paired flukes twist in opposite directions. The pectorals slope
  // towards the driver to keep their silhouette clear from road level.
  const wing=(a,b,c)=>{
   const profile=pts=>pts.map(([x,y,z])=>[x,y,z*side]);
   shape.skin([profile(a),profile(b),profile(c)],fin,14);
   shape.pipe(profile(a),.13,glow,15,4);
  };
  const bank=side*4.1;
  wing([[-18,.6,.2],[-21,1.4+bank*.55,6.2],[-27,1.6+bank,11]],
       [[-21,.55,0],[-23,1.5+bank*.6,6],[-27,1.6+bank,11]],
       [[-22.8,.75,0],[-25,.9+bank*.55,5],[-27,1.6+bank,11]]);
  wing([[8,-1,4.3],[4,-4.9,8],[-5,-7.1,10.7]],
       [[5,-1,4.58],[1,-4.7,8.35],[-5,-7.1,10.7]],
       [[2,-1,4.4],[-1,-4,7],[-5,-7.1,10.7]]);
  shape.ell([13.2,.17,4.89*side],[.83,.68,.22],ink,14);
  shape.ell([13.3,.18,5.07*side],[.45,.42,.11],gold,12);
  shape.pipe([[14.2,-.74,4.69*side],[17.7,-.22,3.94*side],
              [20.47,.21,2.72*side],[21.79,.67,.06*side]],.093,glow,15,5);
  for(let j=0;j<3;j++)shape.pipe([[-20,.64,side],[-28,j*1.7-1,side*(3+j)],
   [-37,j*2.7-2,side*(6+j)],[-45,j*3.2-4,side*(10+j)]],.078,j===2?gold:glow,22,4);
 }
 const mat=shade(`
  attribute vec2 coat;attribute vec3 tint;uniform float clock;
  varying vec3 p,n,eye,hue;varying float kind;
  void main(){
   p=position;kind=coat.y;hue=tint;
   float tail=1.-smoothstep(-28.,6.,p.x);
   float wave=clock*1.84+p.x*.137;
   vec3 q=p;
   q.y+=tail*4.25*sin(wave)+smoothstep(5.,11.,abs(p.z))*.95*sin(wave+.4);
   q.z+=tail*1.5*cos(wave*.58);
   vec4 v=modelViewMatrix*vec4(q,1.);
   n=normalMatrix*normal;eye=-v.xyz;
   gl_Position=projectionMatrix*v;
  }`,`
  uniform float clock;varying vec3 p,n,eye,hue;varying float kind;
  void main(){
   if(kind>1.5){gl_FragColor=vec4(hue*1.8,1.);return;}
   float rim=pow(1.-abs(dot(normalize(eye),normalize(n))),2.);
   float belly=1.-smoothstep(-1.45,-.42,p.y+.55*sin(p.x*.25));
   float stripes=.5+.5*cos(5.2*(p.y-.008*p.x*p.x)+.4*p.z);
   vec3 back=mix(vec3(.18,.035,.72),vec3(.04,.65,1.),.5+.5*cos(p.x*.19+p.y*.42-clock*.68));
   vec3 c=mix(back,vec3(.27,.84,1.)+stripes*vec3(.45,.17,.13),belly);
   if(kind>.5)c=mix(hue,vec3(.06,.92,1.),.5+.5*sin(p.z*.42));
   vec2 g=(p.xy+p.z*.12)*1.18,cell=floor(g);
   float seed=fract(sin(dot(cell,vec2(4.51,67.134)))*5421.31);
   float stars=step(.66,seed)*(1.-smoothstep(.04,.23,length(fract(g)-.5)));
   float crest=pow(.5+.5*cos(.46*p.x+clock*2.8),12.);
   c+=vec3(.95,.78,.55)*stars*(.8+.5*sin(clock*2.+seed*55.));
   c+=vec3(.4,.82,1.)*(rim+.26*crest);
   gl_FragColor=vec4(c,1.);
  }`,{clock});
 return new T.Mesh(shape.finish(),mat);
}

function createStarport(scene,U){
 const root=new T.Group();scene.add(root);
 const material=shade(portVertex,portFragment,{...U,graphics:unif(portSigns())});
 const plan=RushMinimap.buildTrack(starport,{turnScale,sampleStep:1});
 const loop=Array.from({length:PORT_LENGTH+1},(_,i)=>{
  const p=RushMinimap.locate(plan,i);
  return {x:p.x,z:p.y,h:p.heading,y:portElevation(i)};
 });
 const origin={},temp={};
 function pose(s,out={}){
  const t=portMetres(s),i=Math.floor(t),a=loop[i],b=loop[i+1],f=t-i;
  out.x=mix(a.x,b.x,f);out.z=mix(a.z,b.z,f);out.y=mix(a.y,b.y,f);
  out.h=mix(a.h,b.h,f);out.c=Math.cos(out.h);out.s=Math.sin(out.h);
  return out;
 }
 // Project world coordinates on to the chassis tangent and right normal.
 // Positive u points ahead. Positive x points across to the right lane.
 function branchFrame(b,z,out){
  pose(b.start,out);
  const d=deckDistance(b,z),t=forkPose(b,d);
  out.x+=out.c*t.x+out.s*t.u;out.z+=out.s*t.x-out.c*t.u;
  out.h+=t.h;out.c=Math.cos(out.h);out.s=Math.sin(out.h);
  out.y=deckElevation(b,d);out.yaw=t.h;
  return out;
 }
 function project(u,x=0,out={},vehicle=null){
  const p=vehicle?.shortcut?branchFrame(vehicle.shortcut,vehicle.z,temp):pose(origin.pos+u,temp);
  const dx=p.x-origin.x+x*p.c,dz=p.z-origin.z+x*p.s;
  out.x=dx*origin.c+dz*origin.s;out.z=dz*origin.c-dx*origin.s;
  out.y=p.y;out.turn=origin.h-p.h;
  return out;
 }
 function frame(s,shortcut){
  origin.pos=s;origin.yaw=0;
  if(shortcut)branchFrame(shortcut,s,origin);else pose(s,origin);
  root.rotation.y=origin.h;
  root.position.set(-origin.x*origin.c-origin.z*origin.s,0,origin.x*origin.s-origin.z*origin.c);
 }
 const blocks=Array.from({length:30},()=>new Bodywork());
 const mesh=(b,parent=root)=>{
  const m=new T.Mesh(b.finish(),material);parent.add(m);return m;
 };
 const dark=surface(0x171836),steel=surface(0x404f83),stone=surface(0x7687b3),
       pearl=surface(0xcedeec),violet=surface(0x623999),coal=surface(0x141b35);
 const lamp=(col,power=1.3)=>surface(col,power,1);
 const aqua=lamp(0x29eaff),rose=lamp(0xff246e),cream=lamp(0xffb94e),white=lamp(0xafffff,1.48),
       ice=lamp(0x3279ff),purple=lamp(0xae4cff),ruby=lamp(0xff413b);
 let body,base;
 function at(s){
  body=blocks[Math.floor(portMetres(station(s))/150)];base=pose(station(s));
 }
 function point(x,y,z=0){
  return [base.x+x*base.c-z*base.s,base.y+y,base.z+x*base.s+z*base.c];
 }
 function edge(s,x,y){
  const p=pose(station(s),temp);return [p.x+p.c*x,p.y+y,p.z+p.s*x];
 }
 // Faces use metric UVs for panel seams, windows and spectator seats.
 function quad(a,b,c,d,m,w=1,h=1,v=0){
  const n=body.p.length/3;
  body.p.push(...a,...b,...c,...d);body.tex.push(0,v,w,v,w,v+h,0,v+h);
  body.data.push(...m,...m,...m,...m);body.index.push(n,n+1,n+2,n,n+2,n+3);
 }
 function box(x,y,z,w,h,d,m,angle=0){
  const p=point(x,y,z),co=Math.cos(base.h-angle),si=Math.sin(base.h-angle);
  const corners=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([sx,sz])=>
    [p[0]+(sx*w*co-sz*d*si)/2,p[1]-h*.5,p[2]+(sx*w*si+sz*d*co)/2]);
  const top=corners.map(([x,y,z])=>[x,y+h,z]);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(corners[i],corners[j],top[j],top[i],m,i%2?d:w,h)}
  quad(...top,m);quad(...corners,m);
 }
 function beam(a,b,r,m,n=5){body.rod(point(...a),point(...b),r,m,n)}
 function sign(id,x,y,z,w,h,yaw=0){
  const dx=Math.cos(yaw)*w/2,dz=-Math.sin(yaw)*w/2;
  quad(point(x-dx,y-h/2,z-dz),point(x+dx,y-h/2,z+dz),
    point(x+dx,y+h/2,z+dz),point(x-dx,y+h/2,z-dz),surface(0xffffff,id,3));
 }
 function ribbon(a,b,x0,y0,x1,y1,m){
  quad(edge(a,x0,y0),edge(b,x0,y0),edge(b,x1,y1),edge(a,x1,y1),m,b-a,Math.hypot(x1-x0,y1-y0));
 }
 const tunnel=z=>z>=1020&&z<1320;
 const bay=z=>z>=1630&&z<1950;
 const city=z=>z<360||z>2880||z>=1950&&z<2310||z>=1330&&z<1480;
 const forkAt=(s,side,margin=0)=>starport.shortcuts.find(b=>
  b.side===side&&s>=b.start/PORT_SCALE-margin&&s<=b.end/PORT_SCALE+margin);
 const openMouth=(s,side)=>{
  const b=forkAt(s,side);
  return b&&Math.min(s-b.start/PORT_SCALE,b.end/PORT_SCALE-s)<40;
 };
 // The viaduct has a visible underside, piers and two thin light rails.
 for(let s=0;s<PORT_LENGTH/PORT_SCALE;s+=4){
  at(s);const end=s+4;
  const accent=tunnel(s)?(s%48<24?aqua:purple):bay(s)?cream:s>2580&&s<2850?purple:ice;
  ribbon(s,end,-8.3,-1.24,8.3,-1.24,dark);
  if(s%40===0&&!city(s)&&!tunnel(s)){
   box(0,-base.y*.5-2.9,0,4.6,base.y+4,3.4,stone);
   box(0,-1.6,0,15,1.8,3.6,steel);
  }
  for(const side of [-1,1]){
   const strip=(x,y,X,Y,m)=>ribbon(s,end,x*side,y,X*side,Y,m);
   if(openMouth(s+2,side))continue;
   strip(8.3,-1.24,8.3,-.12,steel);strip(8.3,-.12,7.34,.05,coal);
   strip(7.32,0,7.51,.52,steel);strip(7.51,.52,7.51,.82,coal);
   strip(7.51,.82,7.51,.96,s%12===0?white:accent);
   strip(7.51,.96,7.86,.96,stone);
   strip(7.51,.1,7.52,.19,side>0?rose:aqua);
   if(s%12===0)box(side*7.64,.65,0,.4,1.33,.28,dark);
   if(tunnel(s)){
    const wall=surface(0x16245b,0,5);
    strip(8.35,-.12,8.35,5.4,wall);strip(8.35,5.4,5.4,8.8,wall);
    strip(5.4,8.8,0,8.8,wall);strip(8.31,1.66,8.31,1.92,accent);
    strip(8.31,1.34,8.31,1.42,white);strip(3.2,8.78,3.38,8.78,aqua);
    if(s%12===0){
     beam([side*8.08,.3],[side*8.08,5.42],.12,accent);
     beam([side*8.08,5.36],[side*5.35,8.51],.18,accent);
     beam([side*5.4,8.51],[0,8.51],.14,accent);
    }
    if(s%36===0)sign(s%72?1:6,side*8.19,3.66,0,8.4,1.94,-side*PI/2);
   }else if(city(s)&&!forkAt(s,side)){
    strip(7.85,-.18,32,-.18,surface(0x46548a,0,5));
    strip(8.65,-.16,8.91,-.16,side>0?rose:ice);
   }
   if(!tunnel(s)&&s%32===0){
    const a=8.08*side;
    beam([a,-.1],[a,6.04],.094,steel);
    beam([a,5.98],[5.87*side,7.48],.116,pearl);
    beam([5.85*side,7.48],[4.56*side,7.48],.094,white);
    beam([a+.11,2.65],[a+.11,5.32],.053,accent);
   }
  }
 }
 // Crowns, terraces and glazed office floors are built in real metres.
 const random=rand(991204);
 function tower(side,dist,width,depth,height,seed,foot,shop=false){
  const x=dist*side,lit=[aqua,rose,cream,purple,ice][seed%5];
  const glass=surface([0x2b559c,0x304077,0x4c4485,0x19517b,0x52416c][seed%5],random(),2);
  const start=shop?8.4:foot,cap=height*(seed%3===0?.70:.92);
  box(x,(cap+start)/2,0,width,cap-start,depth,glass);
  box(x,cap,0,width+.26,.5,depth+.26,steel);
  box(x,cap+.42,0,width+.18,.26,depth+.18,lit);
  box(x,(height+cap)/2,0,width*.81,height-cap,depth*.8,glass);
  box(x,height,0,width*.86,.68,depth*.83,lit);
  box(x,height+.77,0,width*.6,1.06,depth*.6,coal);
  if(seed%4===0){
   box(x,height+4,0,.3,8,.3,pearl);box(x,height+8,0,.45,.76,.45,ruby);
  }
  const front=x-width*.5*side;
  for(const k of [-1,1]){
   box(front-side*.13,(start+cap)*.5,k*(depth*.5-.41),.31,cap-start,.48,steel);
   box(front-side*.34,(start+cap)*.5,k*(depth*.5-.41),.105,cap-start,.175,lit);
  }
  if(!shop)return;
  box(x,3.4,0,width,10,depth,coal);
  box(x,8.36,0,width+.42,.61,depth+.38,pearl);
  box(front-side*.12,2.1,0,.25,4,depth-.46,glass);
  box(front-side*.6,4.16,0,2.4,.52,depth+.3,steel);
  box(front-side*1.85,4.1,0,.14,.14,depth,lit);
  for(let j=-depth*.5+.2;j<=depth*.5;j+=4)box(front-side*.22,2.1,j,.62,4.2,.42,pearl);
  const advert=[1,5,10,6,7,12,13][seed%7];
  sign(advert,front-side*.075,6.4,0,depth-.4,3.4,-side*PI/2);
  // A projecting blade, seen head-on from the racing line.
  box(front-side*1.33,8.06,depth*.36,3.6,5.2,.46,steel);
  for(let j=0;j<3;j++)sign((advert+j)%2?5:6,front-side*1.33,6.51+j*1.52,depth*.36+.25,3.5,1.4);
  if(seed%3){
   const yaw=-side*.43;
   box(x,16.7,depth*.5+1,width*.96,9.4,.7,dark,yaw);
   sign(advert,x-.25*side,16.7,depth*.5+1.51,width*.91,8.95,yaw);
  }
 }
 for(let side of [-1,1]){
  for(let i=0;i<120;i++){
   const s=i*30+(side===1?17:3);
   if(forkAt(s,side,32))continue;
   if(tunnel(s)||bay(s)||(s<145&&side<0)||s>3440)continue;
   if((s>395&&s<800&&side<0)||(s>2460&&s<2900&&side<0))continue;
   if(city(s)&&i%6!==4){
    at(s);tower(side,22+random()*4,17,23,22+random()*47,i+(side+1)*4,-3,true);
   }else if(i%3!==0&&s<2850){
    at(s);tower(side,32+random()*22,21,20,9+random()*42,i+5,-base.y-5);
   }
  }
  for(let i=0;i<56;i++){
   const s=i*64+24;
   if(forkAt(s,side,160))continue;
   if(bay(s)||side<0&&s>=320&&s<900||s>=2550&&s<2880&&side<0)continue;
   at(s);tower(side,87+random()*54,22+random()*21,24+random()*24,32+random()*112,2*i+3,-base.y-9);
  }
 }

 // Angled grandstands wrap the grid. The track-side video boards sit above
 // the barriers so the centre remains open for the pack and jump prompts.
 for(let side of [-1,1])for(let i=-5;i<6;i++){
  if(i>0&&side>0)continue;
  at(24*i+7);
  const x=side*9;
  quad(point(x,.2,-11.96),point(x,.2,11.96),point(side*22,9.46,11.96),point(side*22,9.46,-11.96),surface(0x224477,1,7),24,15);
  box(side*16,11.45,0,15.5,.56,24,steel);
  box(side*8.27,11.46,0,.16,.38,24,side>0?rose:aqua);
  box(side*21,5.5,11.74,.64,12,.65,pearl);
  beam([side*21,8.55,11.74],[side*9,11.4,11.74],.21,steel);
  sign(1,side*8.47,1.74,0,23.7,1.44,-side*PI/2);
  for(let j=0;j<6;j++)box(side*10,11.03,-10+j*4,2.6,.12,1.25,white);
 }
 // The illuminated double arch is the recurring Starport race emblem.
 function gate(s,id,col,size=1){
  at(s);
  for(const side of [-1,1]){
   const posts=[[8.58,0],[10.5,6.6],[8.14,11.58],[4.8,13.48],[0,14.3]];
   for(let i=1;i<posts.length;i++){
    const [a,y]=posts[i-1],[b,z]=posts[i];
    const v=[a*side*size,y*size,0],w=[b*side*size,z*size,0];
    beam(v,w,.57,pearl,7);
    beam([v[0],v[1],.54],[w[0],w[1],.54],.19,col,6);
    beam([v[0]*1.06,v[1]*1.06,-1.9],[w[0]*1.06,w[1]*1.06,-1.9],.27,col);
    beam(v,[w[0]*1.06,w[1]*1.06,-1.9],.115,steel);
   }
   box(side*8.3,3.56,0,.69,7.2,1.1,dark);
   box(side*8.3,3.56,.59,.26,6.8,.16,col);
   beam([side*8.2,6.4],[side*6.8,8.78],.35,pearl);
  }
  box(0,9.7,0,17.9,3.56,1.28,dark);
  sign(id,0,9.7,.66,17.52,3.16);
  box(0,7.88,0,17.4,.13,1.44,col);
  for(let i=-7;i<8;i++)box(i*.95,7.59,0,.53,.25,.55,white);
 }
 gate(68,0,aqua);gate(333,11,rose);gate(1016,3,aqua);gate(1618,4,cream);
 gate(2156,7,rose);gate(2584,14,purple);gate(3428,1,aqua);
 // Left and right chevrons use their actual bend direction. A low outer
 // ribbon of LED arrows stays visible after the first warning has passed.
 for(const [entry,exit,k] of starport.bends){
  const a=entry/PORT_SCALE,b=exit/PORT_SCALE;
  const side=-Math.sign(k),id=k>0?9:8;
  for(let z=a-19;z<b-13;z+=12){
   // A corner board at the fork would point across the green lane.
   if(openMouth(z,side)||starport.shortcuts.some(b=>b.side===side&&
      station(z)<b.start&&b.start-station(z)<40))continue;
   at(z);const angle=-side*1.03;
   box(side*8.55,2.14,0,4.8,1.84,.35,dark,angle);
   sign(id,side*8.36,2.14,.13,4.55,1.66,angle);
   box(side*8.2,1,0,.18,1.95,.18,stone);
  }
 }
 // Each bypass bends out from the main road and rejoins on matching
 // mouths. The rail on the inside starts only after the roads diverge.
 for(const b of starport.shortcuts){
  const {side,length,gap:g}=b,x=side*BRIDGE_CENTRE,start=b.start/PORT_SCALE,end=b.end/PORT_SCALE;
  const mint=lamp(0x29ffba,1.29);
  for(const lead of [101,40,0]){
   at(start-lead);
   const post=side*8.24;
   beam([post,0],[post,7.63],.21,steel);
   beam([post,7.45],[side*.35,7.45],.16,mint);
   box(x,6.53,0,6.96,1.85,.4,dark);
   sign(side>0?16:17,x,6.53,.23,6.8,1.72);
   if(lead===0){
    // A single gantry spans the actual decision line. Both signs remain
    // above the camera even when it rises for the fork.
    beam([-post,0],[-post,7.63],.21,steel);
    beam([-post,7.45],[side*.35,7.45],.16,ice);
    box(-x,6.53,0,6.96,1.85,.4,dark);
    sign(side>0?18:19,-x,6.53,.23,6.8,1.72);
    for(const k of [-1,1]){
     const lamp=k===side?mint:ice;
     box(7.97*k,2.45,.29,.17,4.85,.17,lamp);
     box(3.82*k,5.54,.18,6.92,.12,.32,lamp);
    }
   }
  }
  for(let s=start-92;s<start;s+=4){
   at(s);
   for(const a of [FORK_LANE,6.08])ribbon(s,s+4,(a-.075)*side,.034,(a+.075)*side,.034,mint);
   if((start-s)%12===0){
    const mid=x;
    const pulse=surface(0x43ffcb,(s-start)*.13,8);
    for(const k of [-1,1]){
     const outside=mid+k*1.78;
     for(const offset of [0,1.67]){
      const t=s+offset;
      quad(edge(t+3,mid,.04),edge(t+1.25,outside,.04),edge(t+.45,outside,.04),edge(t+2.2,mid,.04),pulse);
     }
    }
   }
  }
  at(start);
  // Keep this single mesh in view even at the far merge.
  body=blocks[Math.floor((start+end)/240)];
  const deck=surface(side>0?0x26ffca:0x44fbee,1,9);
  // Extrude the glass, fascia and light strips along the same heights
  // as the tyres. Continuous longitudinal UVs keep the arrows moving
  // through the crests, with no seam at the ends of the 2 m panels.
  const rimPoint=(d,x,h)=>{
   const t=forkPose(b,d);
   return point(t.x+x*Math.cos(t.h),deckElevation(b,d)-base.y+h,-t.u+x*Math.sin(t.h));
  };
  // Cut the deck, underside, rails and supports at the exact physics lips.
  // Shared metre widths keep the shoulder paint, rail and landing test aligned.
  const amber=lamp(0xff8429,1.45),takeoff=surface(0xff9837,1,9);
  const touchdown=surface(0x34ffa9,1,9),stripe=lamp(0x9fffe5,1.18);
  for(let d=0;d<length;d+=2){
   if(d>=g.lip&&d<g.far)continue;
   const e=Math.min(d+2,length);
   // Expand the outer shoulder only. The bright central strip is the
   // actual bonus width, independent of how wide the deck gets.
   const atRim=(u,a,h)=>{
    const offset=a-x;
    const expand=clamp((Math.abs(offset)-2.15)/(BRIDGE_CENTRE-2.43),0,1);
    return rimPoint(u,a+Math.sign(offset)*expand*deckExtra(b,u),h);
   };
   const band=(a,h,c,k,m)=>quad(atRim(d,a,h),atRim(d,c,k),atRim(e,c,k),atRim(e,a,h),
     m,Math.hypot(c-a,k-h),e-d,d);
   const launch=d>=g.lip-BOOST_STRIP&&d<g.lip,receive=d>=g.far&&d<g.far+52;
   band(0,0,2*x,0,launch?takeoff:receive?touchdown:deck);
   band(0,-1.29,2*x,-1.29,dark);
   for(const outer of [true,false]){
    const rim=outer?2*x:0,inset=outer?-side:side;
    band(rim,-1.29,rim,0,steel);
    if(!outer&&(d<48||length-e<48))continue;
    const inner=rim+.28*inset,trim=launch?(d%6?amber:white):receive?stripe:mint;
    band(inner,0,inner,.22,steel);band(inner,.22,inner,.31,ice);
    band(inner,.31,inner,.72,steel);band(inner,.72,inner,.93,trim);
    band(inner,.93,rim,.93,d%8?trim:white);band(rim,.93,rim,0,steel);
    if(receive){
     band(x+inset*PERFECT_LANDING,.035,x+inset*(PERFECT_LANDING+.14),.035,d%8?stripe:mint);
     if((d-g.far)%10<4){
      // Brackets point into the bonus lane without marking the rest unsafe.
      const a=x+inset*1.38,c=x+inset*3;
      quad(atRim(d,a,.04),atRim(e-.42,c,.04),atRim(e,c,.04),atRim(d+.42,a,.04),stripe);
     }
    }
    if(launch){
     const distance=g.lip-d;
     band(rim+inset*.54,.03,rim+inset*.72,.03,distance%8<4?white:amber);
     if(distance%8===0||distance===2){
      for(const gap of [0,.72]){
       const end=e-gap,a=x+inset*.08,c=x+inset*2.44;
       quad(atRim(end-.34,a,.04),atRim(end-1.38,c,.04),atRim(end-1.04,c,.04),atRim(end,a,.04),distance<=18?white:amber);
      }
     }
    }
   }
  }
  for(const d of [g.lip,g.far]){
   const landing=d===g.far,half=deckHalf(b,d),edgeLight=landing?mint:amber;
   base=branchFrame(b,deckProgress(b,d),{});
   box(x,-.75,0,2*half,1.43,.26,dark);
   box(x,-.15,0,2*half,.3,.29,edgeLight);
   box(x,-1.34,0,2*half,.13,.29,ice);
   for(let j=-4;j<4;j++){
    const p=x+(j+.2)*half/4;
    beam([p,-1.19,.16],[p+.48,-.35,.16],.118,j%2?steel:edgeLight);
   }
   // Damaged stringers, illuminated edge caps and paired landing beacons.
   for(const k of [-1,1]){
    const rim=x+k*half;
    beam([rim,-.55,0],[rim,-2.86,landing?2.88:-2.1],.25,steel);
    beam([rim,-.16,0],[rim,-.68,landing?1.24:-1.52],.067,edgeLight);
    box(rim,.81,0,.31,1.71,.45,steel);
    for(let j=0;j<3;j++)box(rim,.4+j*.56,.24,.35,.23,.07,landing?mint:ruby);
    body.ell(point(rim,1.83),[.26,.23,.26],white,6);
    if(landing){
     const lateral=rim+k*.74;
     beam([lateral,-2.2],[lateral,5.9],.24,steel);
     beam([lateral,.1,.24],[lateral,5.9,.24],.13,mint);
     for(let j=0;j<3;j++){
      const h=2.43+1.25*j;
      for(const dir of [-1,1])beam([lateral+k*.92,h+.55*dir,.3],[lateral+.13*k,h,.3],.14,white);
     }
    }
   }
  }
  base=branchFrame(b,deckProgress(b,g.lip-BOOST_STRIP),{});
  for(const k of [-1,1])beam([x+4.78*k,.13],[x+4.78*k,7.6],.18,steel);
  box(x,6.54,0,9.73,2.22,.38,dark);
  sign(side>0?20:21,x,6.54,.22,9.33,2.05);
  const n=Math.floor((length-108)/18);
  for(let i=0;i<=n;i++){
   const d=54+i*(length-108)/n,z=0;
   if(d>g.lip-5&&d<g.far+6)continue;
   base=branchFrame(b,deckProgress(b,d),{});
   if(!i||i===n){
    // A lit nose marks the end of shared pavement. Place the whole
    // marker outside the drivable lane, including its feet.
    box(-side*(.55+deckExtra(b,d)),1.28,0,1.04,2.56,.94,dark);
    for(let level=0;level<4;level++){
     const y=.38+level*.54;
     beam([-side*(.92+deckExtra(b,d)),y-.14,.5],[-side*(.18+deckExtra(b,d)),y+.14,.5],.115,level%2?cream:mint);
    }
    body.ell(point(-side*(.55+deckExtra(b,d)),2.7,0),[.22,.18,.22],cream,6);
   }
   if(i===0||i===n||i===1){
    // Three luminous portal ribs, open through the centre of the lane.
    const baseW=deckHalf(b,d)+.14;
    for(const k of [-1,1]){
     beam([x+baseW*k,.14],[x+(baseW+.6)*k,4.97],.28,steel);
     beam([x+baseW*k,.14,.28],[x+(baseW+.6)*k,4.97,.28],.14,mint);
     beam([x+(baseW+.6)*k,4.97],[x+2.66*k,7.48],.26,white);
     beam([x+2.66*k,7.48],[x,7.48],.26,mint);
    }
   }
   if(i%3===0){
    box(x,-base.y*.5-3,z,2.18,base.y+3.5,2.4,stone);
    box(x,-1.29,z,2*deckHalf(b,d)+.21,.76,1.76,pearl);
   }
   for(const k of [-1,1]){
    const foot=x+(deckHalf(b,d)-.05)*k;
    if(side>0){
     if(d>g.lip-42&&d<=g.far+52){
      beam([foot,.6,z],[foot,2.8,z],.115,d<g.lip?amber:mint);
      continue;
     }
     beam([foot,.6,z],[foot,4.42,z],.105,mint);
     beam([foot,4.42,z],[x+2.5*k,6.54,z],.12,white);
     beam([x+2.5*k,6.54,z],[x,7.44,z],.14,i%2?mint:ice);
    }else{
     // Keep the bay open above the sunken lane. Outward fins double
     // as illuminated mooring posts rising out of the water.
     const buoy=x+k*(6.8+1.1*Math.cos(i*.83));
     beam([foot,.55,z],[buoy,2.18,z],.14,ice);
     beam([buoy,-base.y-4.4,z],[buoy,2.82,z],.23,steel);
     beam([buoy,2.15,z],[buoy,3.26,z],.26,i%3?mint:cream);
     body.ell(point(buoy,3.46,z),[.3,.3,.3],white,6);
    }
   }
  }
 }
 // Twin split pylons. Cables fan out from a harp above each edge.
 for(const s of [1740,1860]){
  at(s);
  for(const side of [-1,1]){
   beam([9.8*side,-base.y-4,0],[9.8*side,24,0],1.09,pearl,8);
   beam([9.8*side,24,0],[3.86*side,44,0],1.04,pearl,8);
   beam([9.1*side,0,1],[9.1*side,24,1],.224,aqua);
   beam([9.1*side,24,1],[3.21*side,44,1],.23,white);
   beam([3.86*side,44,0],[2.1*side,50,0],.52,cream);
   beam([9.8*side,22,0],[0,27,0],.72,stone);
   for(const dir of [-1,1])for(let j=1;j<=9;j++){
    const top=22+j*2.34,dy=(top-24)*.295;
    body.rod(point((9.8-dy)*side,top,0),edge(s+dir*j*6.4/PORT_SCALE,side*8.7,.18),.087,j%3?cream:white,5);
   }
  }
 }
 const whaleClock=unif(0),whale=createSkyWhale(whaleClock);
 at(1814);
 const projection=new T.Group();
 projection.position.set(...point(0,18.7));
 projection.rotation.y=-base.h+.12;
 projection.add(whale);root.add(projection);
 // Concentric open hoops along the final descent. Alternating lit segments ripple
 // down the straight without flashing the centre of the driving surface.
 for(let i=0;i<=18;i++){
  at(2610+i*12);
  for(let j=0;j<12;j++){
   const r=10.25+i%3*.32,angle=t=>[(r*Math.cos(t*PI/12)),.19+r*Math.sin(t*PI/12),0];
   beam(angle(j),angle(j+1),.21,surface([0x974bff,0x21b9ff,0xff328d][Math.floor(j/4)],i*.61+j*.12,8));
  }
 }
 // Red lanterns on the lower shopping street and a second layer of
 // pedestrian walkways above the last linked turns.
 for(let i=0;i<10;i++){
  at(2922+i*32);
  for(const side of [-1,1])box(side*8.64,4.58,0,.23,9.16,.23,coal);
  beam([-8.64,9,0],[0,7.51,0],.054,steel);
  beam([8.64,9,0],[0,7.51,0],.054,steel);
  for(let j=-4;j<=4;j++){
   const h=7+Math.abs(j)*.321;
   body.ell(point(j*1.78,h,0),[.31,.48,.31],j%3?ruby:cream,7);
   box(j*1.78,h-.54,0,.105,.24,.13,cream);
  }
 }
 for(const s of [224,804,2112,2196,3282]){
  at(s);
  box(0,13.4,0,46,3.8,4.4,surface(0x368dc4,.75,2));
  for(const h of [11.35,15.45])box(0,h,0,47,.32,5,steel);
  box(0,11.32,2.58,46,.22,.14,rose);
  for(let i=-6;i<=6;i++)box(i*3,13.42,2.3,.14,4.02,.27,stone);
  sign(s===3282?1:6,0,13.4,2.56,12.65,3.47);
 }
 const staticMeshes=blocks.map(b=>mesh(b));
 // A moving observation wheel over the inlet, with independently level cabins.
 const hub=new T.Group();root.add(hub);
 at(554);hub.position.set(...point(-67,34,0));hub.rotation.y=-base.h+.44;
 const rotor=new T.Group();hub.add(rotor);
 const wheel=new Bodywork(),supports=new Bodywork();
 for(const x of [-23,23]){
  supports.rod([x,-63,0],[0,0,0],1.4,pearl,8);
  supports.rod([x,-63,1.28],[0,0,1.28],.27,rose);
 }
 mesh(supports,hub);
 const polar=(a,r,z=0)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 for(let i=0;i<40;i++){
  const a=i*TAU/40,b=(i+1)*TAU/40;
  for(const r of [30,33,36])wheel.rod(polar(a,r),polar(b,r),r===33?.58:.26,r===33?pearl:r===36?rose:aqua,5);
  wheel.rod(polar(a,30),polar(b,36),.19,cream,5);
  wheel.rod(polar(a,2),polar(a,30),.092,i%2?aqua:rose,5);
  wheel.ell(polar(a,36),[.62,.62,.62],white,7);
 }
 wheel.ell([0,0,0],[4.3,4.3,2.4],cream,14);
 mesh(wheel,rotor);
 const cabin=new Bodywork();
 cabin.box([0,-1.38,0],[3.78,2.49,2.35],steel);
 cabin.box([0,-1.25,0],[3.87,1.48,2.5],lamp(0xff7593));
 cabin.box([0,-2.62,0],[3.62,.29,2.2],white);
 const cabins=[],cabGeo=cabin.finish();
 for(let i=0;i<20;i++){
  const m=new T.Mesh(cabGeo,material);m.position.set(...polar(i*TAU/20,36));rotor.add(m);cabins.push(m);
 }
 // Elevated express crosses above the starting avenue, running at a
 // constant speed on its own clock. Carriages are repeated geometry.
 const transit=[];
 for(const s of [126,2390]){
  at(s);
  const line=new T.Group();root.add(line);line.position.set(...point(0,11.7));
  line.rotation.y=-base.h+(s===126?.18:-.19);
  const girder=new Bodywork();
  girder.box([0,-.7,0],[201,1.35,5.6],steel);
  girder.box([0,-.44,2.85],[201,.19,.2],aqua);
  for(let x=-90;x<=90;x+=18)if(x)girder.box([x,-22,0],[2.5,43,2.7],stone);
  mesh(girder,line);
  const cars=new T.Group();line.add(cars);
  const train=new Bodywork();
  train.box([0,1.72,0],[15.6,3.34,3.12],pearl);
  train.box([0,1.99,0],[15.75,1.82,3.19],coal);
  for(let i=-3;i<=3;i++)train.box([i*2.04,1.99,0],[1.69,1.27,3.23],lamp(0xffc575,1.13));
  train.box([0,.95,0],[15.61,.34,3.27],rose);
  train.box([0,.32,0],[15.5,.15,3.26],ice);
  const geo=train.finish();
  for(let i=-2;i<=2;i++){const car=new T.Mesh(geo,material);car.position.x=i*16;cars.add(car)}
  transit.push({s,cars});
 }
 // A continuous reflecting bay catches city lights in the gaps between
 // decks. All shore geometry sits above this plane.
 body=new Bodywork();quad([-1120,-4,1190],[1850,-4,1190],[1850,-4,-1380],[-1120,-4,-1380],surface(0x152249,0,4));
 mesh(body);
 function update(pos,time,quality,reduced,shortcut){
  frame(pos,shortcut);
  const z=portMetres(pos)/PORT_SCALE,fast=quality==='fast';
  for(let i=0;i<staticMeshes.length;i++){
   const gap=(i*120+60-z+5400)%3600-1800;
   staticMeshes[i].visible=gap> -270&&gap<(fast?510:700);
  }
  hub.visible=z<780;
  projection.visible=z>1360&&z<1860;
  if(projection.visible){
   const t=whaleClock.value=reduced?0:time;
   whale.position.set(4+16*Math.sin(t*.28),1.48*Math.sin(t*1.14),3*Math.cos(t*.41));
   whale.rotation.z=.071*Math.cos(t*1.14);
  }
  rotor.rotation.z=time*.092;
  for(const cabin of cabins)cabin.rotation.z=-rotor.rotation.z;
  for(const {s,cars} of transit)cars.position.x=((time*21.4+(s===126?84:62))%288)-144;
 }
 return {root,update,project,branchYaw:()=>origin.yaw};
}
