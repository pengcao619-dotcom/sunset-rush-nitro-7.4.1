// Geometry in metres. One interleaved material description per vertex keeps the car in one draw.
const V=(...coords)=>new T.Vector3(...coords),vec=a=>a.isVector3?a:V(...a);
const rgb=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];
function surface(col,shine=.15,style=0){return [...rgb(col),shine,style]}
class Bodywork{
 constructor(){this.p=[];this.data=[];this.index=[];this.tex=[]}
 part(g,m,position=[0,0,0],euler=[0,0,0],scale=[1,1,1]){
  const q=new T.Quaternion().setFromEuler(new T.Euler(...euler));
  const mx=new T.Matrix4().compose(vec(position),q,vec(scale));
  g.applyMatrix4(mx);let n=this.p.length/3,a=g.attributes.position.array;
  for(let j=0;j<a.length;j+=3){this.p.push(a[j],a[j+1],a[j+2]);this.data.push(...m);this.tex.push(g.attributes.uv?.getX(j/3)||0,g.attributes.uv?.getY(j/3)||0)}
  if(g.index)for(let i of g.index.array)this.index.push(n+i);else for(let i=0;i<a.length/3;i++)this.index.push(n+i);
  g.dispose()
 }
 grid(rows,m){
  const n=this.p.length/3,w=rows[0].length;
  for(let i=0;i<rows.length;i++)for(let j=0;j<w;j++){
   const p=rows[i][j];this.p.push(...p);this.data.push(...m);this.tex.push(j/(w-1),i/(rows.length-1));
   if(i&&j){const v=n+i*w+j;this.index.push(v-w-1,v-w,v,v-w-1,v,v-1)}
  }
 }
 skin(curves,m,steps=28){
  let rows=curves.map(points=>new T.CatmullRomCurve3(points.map(vec),false,'catmullrom',.42).getPoints(steps).map(v=>v.toArray()));this.grid(rows,m)
 }
 facet(pts,m){
  const n=this.p.length/3;for(let p of pts){this.p.push(...p);this.data.push(...m);this.tex.push(p[0],p[1])}
  for(let i=2;i<pts.length;i++)this.index.push(n,n+i-1,n+i)
 }
 box(p,d,m,r=[0,0,0]){this.part(new T.BoxGeometry(...d),m,p,r)}
 ell(p,d,m,n=18){this.part(new T.SphereGeometry(1,n,Math.max(5,n/2|0)),m,p,[0,0,0],d)}
 rod(a,b,rad,m,n=8,rad2=rad){
  const A=vec(a),B=vec(b),d=B.clone().sub(A);const g=new T.CylinderGeometry(rad2,rad,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));this.part(g,m,A.lerp(B,.5));
 }
 pipe(points,r,m,n=16,sections=6){this.part(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec),false,'catmullrom',.35),n,r,sections,false),m)}
 finish(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.tex,2));let a=new T.InterleavedBuffer(new Float32Array(this.data),5);g.setAttribute('tint',new T.InterleavedBufferAttribute(a,3,0));g.setAttribute('coat',new T.InterleavedBufferAttribute(a,2,3));g.setIndex(this.index);g.computeVertexNormals();g.computeBoundingSphere();return g}
}
const enamel=surface(0xffffff,.57,1), glass3=surface(0x0c1721,.56,2),obsidian=surface(0x0b0d13,.34),tire=surface(0x18191c,.035,3),alloy=surface(0xb6b7bb,.78,12),darksteel=surface(0x3c3c45,.49),satin=surface(0x17191d,.23),carbon=surface(0x16181b,.25,4),meshBlack=surface(0x0d1014,.025,5),shadow3=surface(0x040509,.008),redLed=surface(0xff0b08,.17,6),ledcore=surface(0xffb18a,.19,7),iceLed=surface(0xedfaff,.16,8),redglass=surface(0x720004,.35),golden=surface(0xfba025,.39),rubber=surface(0x13141a,.07),turnAmber=surface(0x996727,.22,15);
// Fixed to the upright, inside the spinning rim. Local +X points outboard.
function caliperGeo(){
 const b=new Bodywork();
 b.box([.124,.004,-.170],[.044,.18,.062],darksteel);
 b.box([.138,.012,-.167],[.033,.177,.058],golden,[-.05,0,0]);
 for(const y of [-.066,.078]){
  b.rod([.118,y,-.163],[.154,y,-.163],.031,golden,10);
  b.rod([.154,y,-.163],[.157,y,-.163],.013,satin,8);
 }
 b.box([.155,.006,-.168],[.003,.078,.009],obsidian);
 for(const y of [-.058,.058])for(const z of [-.187,-.149])b.rod([.156,y,z],[.163,y,z],.0075,alloy,8);
 return b.finish()
}
function wheelGeo(){
 const b=new Bodywork();
 function revolve(profile,m,n=56){b.grid(profile.map(([x,r])=>Array.from({length:n+1},(_,j)=>[x,Math.cos(j*TAU/n)*r,Math.sin(j*TAU/n)*r])),m)}
 revolve([[-.16,.19],[-.163,.29],[-.157,.332],[-.143,.35],[-.112,.358],[.112,.358],[.142,.35],[.158,.33],[.167,.288],[.157,.26],[.15,.235]],tire);
 for(let x of [-.085,-.027,.027,.085])revolve([[x-.006,.359],[x+.006,.359]],shadow3);
 revolve([[.152,.25],[.17,.262],[.174,.268],[.17,.274],[.16,.279],[.155,.283]],darksteel);
 revolve([[.17,.268],[.175,.265],[.175,.262]],alloy);revolve([[.162,.274],[.168,.281],[.166,.288]],rubber);
 revolve([[-.138,.255],[.163,.256]],shadow3);revolve([[.166,.317],[.165,.321]],satin);
 // Vented, cross-drilled brake rotor visible between the spokes. The gold
 // caliper sits over the outer edge, so the wheel reads as a real assembly.
 b.rod([.116,0,0],[.124,0,0],.198,darksteel,48);
 b.rod([.124,0,0],[.128,0,0],.207,alloy,48);
 for(let i=0;i<12;i++){
  const a=TAU*i/12;
  for(const r of [.145,.175]){
   const y=Math.cos(a)*r,z=Math.sin(a)*r;
   b.rod([.128,y,z],[.131,y,z],.009,shadow3,6);
  }
  b.rod([.128,Math.cos(a+.18)*.205,Math.sin(a+.18)*.205],[.131,Math.cos(a+.18)*.205,Math.sin(a+.18)*.205],.006,alloy,5);
 }
 b.rod([.095,0,0],[.104,0,0],.226,darksteel,44);revolve([[.106,.135],[.106,.216]],surface(0x747174,.27));
 for(let i=0;i<10;i++){
  const angle=TAU*i/10;
  function point(x,r,o){return [x,Math.cos(angle+o)*r,Math.sin(angle+o)*r]}
  for(let j=0;j<4;j++)b.rod(point(.107,.199,j*.157),point(.11,.199,j*.157),.006,shadow3,5);
  for(let k of [-1,1]){
   let a=point(.157,.045,0),p=point(.168,.154,.055),q=point(.174,.258,.041+k*.14);
   b.rod(a,p,.017,satin,5,.013);b.rod(p,q,.013,satin,5,.011);
   b.rod(point(.172,.137,.05),point(.185,.254,.04+k*.14),.0035,alloy,4)
  }
  if(i%2===0)b.rod(point(.165,.041,0),point(.18,.041,0),.008,alloy,6)
 }
 b.rod([.107,0,0],[.17,0,0],.061,satin,24);b.rod([.17,0,0],[.179,0,0],.032,darksteel,24);b.rod([.179,0,0],[.182,0,0],.019,golden,16);
 return b.finish()
}
// Split the hero's glass triangles into their own transparent mesh. The body
// keeps one merged draw; the glass pass adds only a second draw and lets the
// world show through the panes while retaining the same PBR reflections.
function splitGlass(geo){
 const coat=geo.attributes.coat,pos=geo.attributes.position,uv=geo.attributes.uv,tint=geo.attributes.tint,idx=geo.index,normals=geo.attributes.normal;
 const out={body:{p:[],u:[],t:[],c:[],n:[],i:[]},glass:{p:[],u:[],t:[],c:[],n:[],i:[]}};
 function add(dst,vi){
  const n=dst.p.length/3;
  dst.p.push(pos.getX(vi),pos.getY(vi),pos.getZ(vi));
  dst.u.push(uv.getX(vi),uv.getY(vi));
  dst.t.push(tint.getX(vi),tint.getY(vi),tint.getZ(vi));
  dst.c.push(coat.getX(vi),coat.getY(vi));
  if(normals)dst.n.push(normals.getX(vi),normals.getY(vi),normals.getZ(vi));
  return n;
 }
 for(let i=0;i<idx.count;i+=3){
  const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2);
  const dst=Math.abs(coat.getY(a)-2)<.25?out.glass:out.body;
  const n=dst.p.length/3;add(dst,a);add(dst,b);add(dst,c);dst.i.push(n,n+1,n+2);
 }
 function build(d){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(d.u,2));
  g.setAttribute('tint',new T.Float32BufferAttribute(d.t,3));
  g.setAttribute('coat',new T.Float32BufferAttribute(d.c,2));
  if(d.n.length)g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));
  g.setIndex(d.i);if(!d.n.length)g.computeVertexNormals();g.computeBoundingSphere();return g;
 }
 return {body:out.body.i.length?build(out.body):geo,glass:out.glass.i.length?build(out.glass):null};
}
// Traffic wheels keep the tyre and shoulder in the body mesh. Only the
// visible outboard faces close to the camera need spinning geometry.
function trafficTyre(b,side,z,outer,far=false){
 const n=far?8:16;
 const ring=(x,r)=>Array.from({length:n+1},(_,i)=>[side*x,.358+r*Math.cos(i*TAU/n),z+r*Math.sin(i*TAU/n)]);
 b.grid([ring(.719,.358),ring(outer-.035,.358),ring(outer,.319)],tire);
 b.grid([ring(outer,.319),ring(outer,.233)],rubber);
 b.facet(ring(outer-.002,.242).slice(0,-1),shadow3);
}
function trafficRimGeo(){
 const b=new Bodywork(),n=16;
 const ring=(x,r)=>Array.from({length:n+1},(_,i)=>[x,r*Math.cos(i*TAU/n),r*Math.sin(i*TAU/n)]);
 b.grid([ring(.002,.275),ring(.01,.258),ring(.008,.239)],alloy);
 b.facet(ring(.004,.218).slice(0,-1),darksteel);
 for(let i=0;i<7;i++){
  const at=(r,a)=>[.013,r*Math.cos(i*TAU/7+a),r*Math.sin(i*TAU/7+a)];
  b.facet([at(.04,-.34),at(.25,.06),at(.25,.2),at(.04,.34)],alloy);
 }
 b.facet(ring(.017,.058).slice(0,-1),satin);
 b.facet(ring(.019,.027).slice(0,-1),golden);
 return b.finish()
}
const trafficAxles=[[-1.379,.985],[1.36,1.043]];
// Preserve the important silhouettes (wing, lamps, arches and window) when
// the whole car fits in a few dozen pixels. No pipes or individual fasteners.
function distantCoupe(){
 const b=new Bodywork();
 // [z, half width, deck height, shoulder height, sill height]
 const sections=[[-2.24,.78,.44,.39,.14],[-1.81,.98,.62,.68,.15],[-1.65,.98,.65,.78,.64],[-1.38,.99,.68,.81,.75],[-1.11,.97,.72,.79,.64],[-.97,.96,.74,.77,.15],[.68,.99,.75,.82,.15],[.95,1.02,.77,.87,.15],[1.1,1.03,.78,.88,.65],[1.36,1.05,.79,.89,.75],[1.63,1.04,.80,.88,.64],[1.78,1.03,.8,.86,.15],[2.2,.94,.76,.7,.14]];
 const roof=[[-1.04,.81,.79],[-.22,.63,1.21],[.15,.64,1.258],[.54,.62,1.22],[1.62,.53,.85]];
 for(const s of [-1,1]){
  const face=(pts,m)=>b.facet(pts.map(([x,y,z])=>[x*s,y,z]),m);
  b.grid(sections.map(([z,w,h,f,low])=>[[0,h,z],[s*w*.84,f,z],[s*w,f-.09,z],[s*(w-.018),low,z]]),enamel);
  face([[.81,.75,-1.04],[.63,1.15,-.22],[.62,1.16,.54],[.81,.83,1.03]],glass3);
  face([[.62,1.16,.54],[.81,.83,1.03],[.83,.85,1.71],[.53,.85,1.62]],enamel);
  face([[.02,.7,2.212],[.93,.71,2.21],[.92,.27,2.21],[.01,.27,2.22]],obsidian);
  face([[.16,.685,2.24],[.93,.72,2.22],[.92,.65,2.22],[.16,.62,2.24]],redLed);
  face([[.55,.6,2.24],[.92,.65,2.22],[.86,.56,2.22],[.58,.555,2.24]],redLed);
  face([[.51,.79,1.81],[.56,.79,1.82],[.56,1.044,2.03],[.51,1.044,2.03]],carbon);
  b.box([s*1.045,.918,-.706],[.25,.09,.126],enamel);
  for(const [z,outer] of trafficAxles)trafficTyre(b,s,z,outer,true);
 }
 const canopy=roof.map(([z,w,h])=>[[-w,h-.06,z],[0,h,z],[w,h-.06,z]]);
 b.grid(canopy.slice(0,2),glass3);b.grid(canopy.slice(1,4),enamel);b.grid(canopy.slice(3),glass3);
 b.box([0,.36,0],[1.62,.45,4.26],rubber);
 b.box([0,.2,2.15],[1.83,.17,.22],carbon);
 b.box([0,.41,2.237],[.44,.12,.012],surface(0xdecfae,.07));
 b.box([0,1.045,2.036],[1.95,.054,.256],carbon);
 b.box([0,.31,-2.206],[1.55,.32,.088],enamel);
 return b.finish()
}
function coupe(lite=false){
 const b=new Bodywork(),sides=[-1,1],samples=lite?17:64;
 // Longitudinal sections: length, half beam, fender peak, belt, hood/deck crown.
 let stations=[[-2.24,.715,.49,.405,.44],[-2.16,.874,.547,.455,.498],[-1.93,.956,.672,.525,.584],[-1.66,.982,.781,.618,.647],[-1.385,.99,.813,.686,.682],[-1.1,.973,.79,.699,.716],[-.76,.945,.772,.688,.755],[-.25,.927,.754,.671,.735],[.27,.944,.762,.651,.73],[.68,.992,.821,.678,.751],[1.02,1.027,.876,.72,.768],[1.39,1.048,.89,.761,.789],[1.73,1.035,.871,.765,.803],[1.999,1.006,.819,.742,.814],[2.136,.97,.788,.718,.792],[2.19,.9,.769,.699,.756]];
 function at(z,k){let j=1;while(j<stations.length-1&&stations[j][0]<z)j++;let a=stations[j-1],d=stations[j];return mix(a[k],d[k],clamp((z-a[0])/(d[0]-a[0]),0,1))}
 const axleZ=trafficAxles.map(([z])=>z);
 b.box([0,.235,0],[1.61,.24,4.06],shadow3);b.box([0,.43,.03],[1.59,.39,3.97],rubber);
 // A roll exposes the floor to the chase camera. Recess the guard plates
 // between the axles and carry each taillight colour along its side rail.
 if(!lite){
  b.box([0,.104,.04],[1.28,.036,3.83],carbon);
  b.box([0,.077,.02],[.32,.025,3.28],satin);
  for(const s of sides){
   const strip=surface(s>0?0x28daff:0xff2262,1,10);
   b.box([s*.58,.072,.03],[.074,.04,3.65],alloy);
   b.box([s*.58,.049,.03],[.046,.012,3.36],strip);
   b.box([s*.766,.1,0],[.21,.042,1.89],satin);
   for(let i=0;i<3;i++){
    const z=i*.41-.45;
    b.facet([[0,.058,z-.24],[s*.44,.058,z],[s*.44,.058,z+.093],[0,.058,z-.128]],i===1?iceLed:strip);
    b.box([s*(.17+i*.135),.066,1.43],[.033,.047,.83],alloy);
   }
   for(const z of axleZ)b.rod([s*.47,.118,z],[s*.79,.346,z],.052,satin,6);
  }
 }
 for(const s of sides){
  const S=pts=>pts.map(([x,y,z])=>[s*x,y,z]);
  const tube=(pts,r,m,n=15)=>b.pipe(S(pts),r,m,lite?5:n,lite?4:7);
  const face=(pts,m)=>b.facet(S(pts),m),shell=(rows,m,n=samples)=>b.skin(rows.map(S),m,n);
  // The shoulder rolls over the wheel arches, then falls into a concave waist.
  let top=[[],[],[],[],[],[],[],[]];
  for(let [z,w,f,y,h] of stations){
   let row=[[0,h,z],[w*.51,h-.017,z],[w*.645,mix(h,f,.31)-.022,z],[w*.797,f-.015,z],[w*.874,f,z],[w*.946,f-.026,z],[w*.989,mix(f,y,.52),z],[w,y,z]];row.forEach((p,i)=>top[i].push(p))
  }
  shell(top,enamel);
  let flank=[[],[],[],[],[],[]];
  let n=lite?52:172;
  for(let i=0;i<=n;i++){
   let z=mix(-2.24,2.19,i/n),w=at(z,1),y=at(z,3),d=Math.min(...axleZ.map(a=>Math.abs(z-a))),h=.145;
   if(d<.401)h=.352+Math.sqrt(.401**2-d*d);
   let arch=clamp(1-(d-.395)*15,0,1);y=Math.max(y,h+.007);
   let delta=Math.max(0,y-h);
   const col=[[w,y,z],[w-.002,y-delta*.09,z],[w-.009,y-delta*.24,z],[w-.036+.03*arch,y-delta*.62,z],[w-.05+.056*arch,h+delta*.06,z],[w-.042+.048*arch,h,z]];
   col.forEach((p,j)=>flank[j].push([s*p[0],p[1],p[2]]))
  }
  b.grid(flank,enamel);
  for(const [a,outer] of trafficAxles){
   const ring=(r,inset)=>Array.from({length:lite?14:42},(_,j)=>{let t=PI*j/(lite?13:41),z=a+r*Math.cos(t);return [s*(at(z,1)+inset),.35+r*Math.sin(t),z]});
   b.grid([ring(.393,-.19),ring(.392,.004),ring(.404,.005)],rubber);b.grid([ring(.404,.006),ring(.418,.003),ring(.433,-.003)],enamel);
   if(lite)trafficTyre(b,s,a,outer);
  }
  b.box([s*.91,.137,-.02],[.141,.062,1.98],carbon);tube([[.987,.139,-.95],[.991,.136,-.28],[1.012,.163,.72],[1.026,.202,.912]],.014,enamel);
  face([[.951,.624,.79],[.962,.566,.63],[.966,.396,.53],[.957,.215,.45],[.986,.235,.884],[.995,.56,.913]],shadow3);
  face([[.971,.523,.57],[.991,.614,.734],[1.013,.702,.966],[.988,.629,.935],[.976,.453,.639]],carbon);
  tube([[.956,.212,.445],[.968,.373,.523],[.96,.565,.624],[.978,.63,.75]],.011,enamel);
  // Glasshouse with a curved side window and swept pillars.
  shell([[[.813,.758,-.989],[.819,.771,-.389],[.82,.777,.038],[.821,.788,.595],[.828,.819,.988]],[[.786,.82,-.879],[.765,.933,-.355],[.763,.936,.025],[.771,.918,.57],[.806,.856,.94]],[[.786,.822,-.874],[.671,1.11,-.267],[.639,1.159,.118],[.65,1.118,.544],[.782,.903,.884]]],glass3,lite?9:36);
  let header=[[.807,.76,-1.036],[.76,.869,-.788],[.67,1.095,-.282],[.621,1.191,.093],[.645,1.151,.55],[.724,1.006,.863],[.837,.839,1.17]];
  tube(header,.039,enamel,30);tube([[.817,.76,-1],[.826,.765,-.45],[.829,.772,.2],[.836,.789,.71],[.849,.832,1.154]],.018,satin,22);
  tube([[.828,.791,.519],[.752,.947,.488],[.653,1.131,.451]],.022,obsidian);
  shell([[[.635,1.154,.511],[.678,1.062,.78],[.777,.93,1.102],[.822,.867,1.409],[.826,.863,1.65]],[[.599,1.194,.5],[.553,1.072,.859],[.566,.934,1.237],[.628,.877,1.545],[.753,.861,1.703]],[[.558,1.181,.522],[.489,1.039,.85],[.482,.89,1.309],[.457,.829,1.61],[.515,.796,1.818]]],enamel,18);
  // Mirror assembly and rear wing stays
  b.rod([s*.815,.808,-.715],[s*1.035,.912,-.706],.022,carbon,7,.017);b.ell([s*1.066,.929,-.707],[.128,.051,.084],enamel,lite?6:16);b.ell([s*1.066,.929,-.664],[.118,.044,.048],satin,10);
  b.rod([s*.545,.798,1.78],[s*.541,1.02,2.02],.028,carbon,6);b.rod([s*.545,.791,2.056],[s*.545,1.02,2.015],.019,carbon,5);
  face([[.973,.984,1.886],[.976,1.061,1.883],[.974,1.08,2.176],[.978,.989,2.184]],carbon);
  tube([[.976,1.046,1.896],[.979,1.07,2.061],[.977,1.072,2.18]],.007,enamel);
  // Layered LED tail lamps in a deep, sweeping rear cove.
  face([[0,.692,2.209],[.42,.708,2.212],[.856,.73,2.202],[.964,.719,2.137],[.958,.56,2.143],[.84,.524,2.194],[.475,.518,2.21],[0,.548,2.217]],obsidian);
  face([[0,.516,2.213],[.61,.507,2.21],[.729,.46,2.213],[.953,.547,2.155],[.93,.31,2.178],[.776,.287,2.199],[.413,.321,2.225],[0,.284,2.219]],meshBlack);
  const lamp=[[.161,.65,2.226],[.424,.663,2.23],[.68,.681,2.223],[.876,.692,2.214],[.948,.677,2.18],[.972,.664,2.093]];
  tube(lamp,.035,redglass,24);tube(lamp.map(([x,y,z])=>[x,y+.003,z+.021]),.018,redLed,26);tube(lamp.map(([x,y,z])=>[x,y+.007,z+.036]),.0058,ledcore,26);
  tube([[.945,.67,2.2],[.915,.624,2.217],[.829,.592,2.229],[.668,.572,2.231],[.572,.576,2.229]],.0127,redLed,16);
  if(!lite)b.facet([[s*.706,.578,2.224],[s*.902,.585,2.222],[s*.948,.610,2.213],[s*.914,.631,2.222],[s*.723,.625,2.224]],turnAmber);
  if(!lite)for(let i=0;i<13;i++){let x=.468+i*.031;b.rod([s*x,.615+i*.001,2.228],[s*(x+.018),.64+i*.002,2.228],.0046,redLed,5)}
  tube([[0,.721,2.205],[.524,.729,2.208],[.81,.744,2.199],[.94,.741,2.166],[.974,.714,2.125]],.021,enamel,23);
  tube([[0,.505,2.228],[.483,.499,2.228],[.606,.497,2.228],[.856,.493,2.195],[.963,.546,2.152],[.969,.591,2.083]],.022,enamel,23);
  face([[.888,.527,2.19],[.976,.588,2.12],[.985,.417,2.105],[.968,.261,2.116],[.893,.188,2.197],[.842,.229,2.229],[.881,.319,2.208]],enamel);
  face([[0,.306,2.22],[.907,.28,2.203],[.98,.203,2.16],[.899,.126,2.246],[.357,.087,2.259],[0,.126,2.229]],carbon);
  for(let j=0;j<4;j++){let x=[.157,.342,.505,.856][j];b.box([s*x,.17,2.154],[.025,.134,.341],satin,[-.172,0,0])}
  tube([[0,.115,2.265],[.384,.103,2.273],[.876,.144,2.272],[.985,.208,2.179],[1.006,.233,1.927]],.02,carbon);
  tube([[.533,.122,2.276],[.891,.16,2.269],[.981,.218,2.192]],.009,enamel);
  for(let j of [0,1]){let x=s*(.594+.152*j);b.rod([x,.318,2.112],[x,.318,2.257],.084,shadow3,lite?8:16,.078);b.rod([x,.318,2.24],[x,.318,2.268],.074,alloy,lite?8:18);b.rod([x,.318,2.268],[x,.318,2.27],.062,shadow3,lite?8:18)}
  if(!lite){
   b.facet([[s*.585,.475,-2.247],[s*.742,.484,-2.237],[s*.828,.468,-2.203],[s*.790,.451,-2.217],[s*.611,.455,-2.248]],turnAmber);
   tube([[.952,.687,-.839],[.943,.644,-.853],[.92,.47,-.785],[.896,.198,-.653],[.917,.184,.113],[.944,.222,.36],[.963,.56,.57],[.962,.677,.49]],.0042,rubber,38);
   tube([[.955,.682,.232],[.957,.686,.381]],.014,obsidian);
   tube([[.641,.55,-2.131],[.755,.578,-2.145],[.838,.588,-2.074],[.93,.646,-1.867]],.018,iceLed);
   tube([[.619,.543,-2.137],[.724,.551,-2.157],[.83,.562,-2.104]],.012,iceLed);
   tube([[.554,.53,-2.126],[.553,.619,-1.811],[.544,.668,-1.32],[.542,.73,-.79]],.004,satin,22);
   face([[.256,.414,-2.25],[.63,.431,-2.268],[.836,.443,-2.173],[.891,.211,-2.136],[.69,.148,-2.2],[.428,.139,-2.259]],meshBlack)
  }
 }
 // Laminated windscreen, canopy, engine cover and movable-looking splitter.
 function canopy(rings,m){b.skin(rings.map(([z,w,h,drop])=>[[-w,h-drop,z],[-w*.77,h-drop*.34,z-.014],[0,h,z-.022],[w*.77,h-drop*.34,z-.014],[w,h-drop,z]]),m,lite?9:26)}
 canopy([[-1.074,.816,.792,.029],[-.81,.758,.926,.047],[-.549,.718,1.05,.078],[-.268,.635,1.187,.065],[-.197,.616,1.21,.056]],glass3);
 canopy([[-.244,.639,1.205,.066],[-.145,.646,1.235,.07],[.124,.642,1.258,.056],[.363,.631,1.247,.053],[.544,.617,1.216,.071]],enamel);
 canopy([[.519,.587,1.211,.057],[.666,.556,1.155,.069],[.992,.536,1.028,.065],[1.344,.53,.917,.052],[1.62,.528,.851,.033]],glass3);
 for(let j=0;j<6;j++){let z=1.19+j*.121,y=.988-(z-1.19)*.264;b.box([0,y,z],[.998,.017,.071],carbon,[.19,0,0])}
 b.box([0,.351,2.177],[1.826,.38,.055],rubber);
 b.box([0,.411,2.234],[.474,.141,.013],satin);b.box([0,.409,2.244],[.44,.119,.012],surface(0xe3d9b5,.095,9));
 b.box([0,.629,2.235],[.11,.047,.017],alloy,[0,0,-.165]);b.box([0,.188,2.26],[.189,.035,.03],redLed);
 b.skin([[[ - .977,1.042,1.898],[-.591,1.014,1.922],[0,1.011,1.922],[.591,1.014,1.922],[.977,1.042,1.898]],[[-.977,1.062,2.054],[-.603,1.037,2.029],[0,1.029,2.044],[.603,1.037,2.029],[.977,1.062,2.054]],[[-.977,1.072,2.156],[-.606,1.058,2.139],[0,1.049,2.127],[.606,1.058,2.139],[.977,1.072,2.156]]],carbon,23);
 b.pipe([[-.972,1.069,2.154],[-.61,1.051,2.139],[0,1.049,2.127],[.61,1.051,2.139],[.972,1.069,2.154]],.014,satin,22);
 b.box([0,1.049,2.145],[.411,.012,.009],redLed);b.box([0,.262,-2.207],[1.555,.333,.077],enamel);b.box([0,.25,-2.257],[.83,.206,.025],meshBlack);b.box([0,.119,-2.136],[1.81,.044,.275],carbon);
 if(!lite){
  // Small production-car details that catch light in the showroom: wipers,
  // door pulls, roof aerial, front canards and a deeper rear diffuser.
  for(const s of sides){
   b.rod([s*.16,.826,-.865],[s*.55,.91,-.46],.0075,satin,6);
   b.rod([s*.44,.885,-.54],[s*.62,.935,-.45],.006,satin,5);
   b.box([s*.982,.704,.14],[.018,.024,.17],satin,[0,0,0]);
   b.box([s*.982,.704,.63],[.018,.024,.17],satin,[0,0,0]);
   b.box([s*.905,.44,-2.20],[.26,.026,.16],carbon,[.08,0,s*.10]);
   b.rod([s*.79,.31,-2.24],[s*.72,.18,-2.26],.007,carbon,5);
  }
  b.rod([0,1.265,-.33],[0,1.43,-.53],.0075,carbon,6);
  b.box([0,1.252,-.32],[.045,.018,.06],satin);
  b.box([0,.53,-2.235],[.44,.085,.022],meshBlack);
  for(let j=0;j<7;j++)b.box([(j-3)*.115,.19,-2.255],[.017,.105,.17],carbon,[-.1,0,0]);
 }
 return b.finish()
}
