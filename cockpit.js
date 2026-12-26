// Physically modeled, camera-relative GT cockpit. Coordinates are metres; the
// windshield slopes from y=.79,z=-1.074 to y=1.21,z=-.197.
const cockpitEye=[-.38,1.07,.07];
function createCockpit(player,U){
 const T3=T,root=new T3.Group();root.name='GT-3D-cockpit';player.add(root);
 const wipers=new T3.Group();wipers.name='GT-working-wipers';player.add(wipers);
 const mat=(color,rough=.7,metal=0,emissive=0)=>new T3.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:emissive?1.45:0,side:T3.DoubleSide});
 const dash=mat(0x202630,.49),vinyl=mat(0x11151a,.83),carbon=mat(0x12171c,.38,.22),leather=mat(0x1a2027,.67),red=mat(0xaa1420,.49),seam=mat(0xe32d36,.7),rubber=mat(0x12151a,.77),metal=mat(0x949da7,.31,.78),alloy=mat(0xc1c8ce,.24,.82),glass=mat(0x182a35,.27,.64),screen=mat(0x07131a,.3,.18),screenGlow=mat(0x25ccef,.36,.18,0x21c8ed),amber=mat(0xe3a336,.3,.15,0x82500b),cool=mat(0x83e8ff,.25,.12,0x248ca8),white=mat(0xf2f2e9,.38,.08),buttonOff=mat(0x303841,.45,.25),lampOff=mat(0x332419,.42,.16);
 const mats=[dash,vinyl,carbon,leather,red,seam,rubber,metal,alloy,glass,screen,screenGlow,amber,cool,white,buttonOff,lampOff];
 const geo=new T3.BufferGeometry(),pos=[],ix=[];
 function tri(a,b,c){const n=pos.length/3;pos.push(...a,...b,...c);ix.push(n,n+1,n+2)}
 function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
 function meshPositions(arr,m,flat=true){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(arr,3));if(flat)g.computeVertexNormals();else g.setIndex(ix.splice(0));g.computeBoundingSphere();const o=new T3.Mesh(g,m);root.add(o);return o}
 function box(p,d,m,r=[0,0,0]){const o=new T3.Mesh(new T3.BoxGeometry(...d),m);o.position.set(...p);o.rotation.set(...r);root.add(o);return o}
 function ell(p,d,m,seg=18){const o=new T3.Mesh(new T3.SphereGeometry(1,seg,Math.max(7,seg>>1)),m);o.position.set(...p);o.scale.set(...d);root.add(o);return o}
 function rod(a,b,r,m,n=10,r2=r){const A=new T3.Vector3(...a),B=new T3.Vector3(...b),d=B.clone().sub(A),g=new T3.CylinderGeometry(r2,r,d.length(),n,1);g.applyQuaternion(new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),d.normalize()));const o=new T3.Mesh(g,m);o.position.copy(A.add(B).multiplyScalar(.5));root.add(o);return o}
 function tubePath(points,r,m,segments=12,sides=6,closed=false,parent=root){const g=new T3.TubeGeometry(new T3.CatmullRomCurve3(points.map(p=>new T3.Vector3(...p)),closed,'centripetal'),segments,r,sides,closed),o=new T3.Mesh(g,m);parent.add(o);return o}
 function patch(rows,m){for(let i=1;i<rows.length;i++)for(let j=1;j<rows[i].length;j++)quad(rows[i-1][j-1],rows[i-1][j],rows[i][j],rows[i][j-1]);const start=ix.length;const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.setIndex(ix);g.clearGroups();g.addGroup(start,ix.length-start,0);g.computeVertexNormals();g.computeBoundingSphere();ix.length=0;pos.length=0;const o=new T3.Mesh(g,m);root.add(o);return o}
 // Slightly recessed floor, transmission tunnel, formed footwells and inner sills.
 box([0,.216,.04],[1.55,.075,3.76],vinyl);box([0,.272,.245],[.23,.18,1.47],dash,[.18,0,0]);box([-.805,.317,.055],[.065,.16,2.27],carbon);box([.805,.317,.055],[.065,.16,2.27],carbon);
 for(const x of [-.48,.48])box([x,.248,-.54],[.43,.024,.68],rubber,[0,0,x<0?-.10:.10]);
 box([0,.716,.954],[1.33,.087,.14],carbon);box([0,.755,1.003],[1.23,.027,.025],seam);
 // Two anatomically segmented bucket seats; thin piping and center inserts are geometry.
 function seat(x){const s=x<0?-1:1;
  box([x,.361,.708],[.443,.147,.474],leather,[.14,0,s*.09]);box([x,.418,.703],[.355,.025,.317],red,[.14,0,s*.09]);
  // Individually formed thighs, supportive bolsters and shoulder/head cradle.
  for(const side of [-1,1]){
   const q=x+side*.205;
   ell([q,.386,.705],[.061,.093,.245],red,14);rod([q,.437,.83],[q+side*.004,.52,.765],.006,seam,7,.004);
   ell([q,.552,.394],[.059,.174,.109],red,14);ell([q,.638,.365],[.067,.095,.101],red,14);
   ell([x+side*.113,.638,.368],[.011,.057,.076],seam,10);
  }
  const back=box([x,.601,.463],[.346,.382,.164],leather,[.17,0,s*.035]);
  box([x,.614,.369],[.240,.265,.012],red,[.17,0,0]);
  box([x,.741,.368],[.239,.111,.043],red,[.17,0,0]);
  for(let row=0;row<3;row++)box([x,.536+row*.073,.355],[.192,.005,.009],seam,[.17,0,0]);
  // Two real harness shoulder straps, threaded through the headrest openings.
  for(const side of [-1,1]){
   const bx=x+side*.083;
   const a=[bx,.796,.315],b=[bx+side*.025,.57,.31],c=[x+side*.105,.432,.39];
   rod(a,b,.021,rubber,8,.018);rod(b,c,.019,rubber,8,.015);
   rod([bx,.792,.294],[bx,.783,.292],.023,alloy,8);box([x+side*.076,.471,.343],[.047,.050,.022],metal,[.1,side*-.12,side*.16]);
   box([x+side*.076,.472,.327],[.024,.027,.008],rubber,[.1,side*-.12,side*.16]);
  }
  rod([x-.18,.243,.839],[x-.15,.369,.69],.018,metal);rod([x+.18,.243,.839],[x+.15,.369,.69],.018,metal);
 }
 seat(-.38);seat(.38);
 // Sculpted matching door cards: arm rest, seam, grab handles and release pulls.
 for(const s of [-1,1]){
  box([s*.769,.484,.045],[.105,.405,1.75],leather,[0,0,s*-.045]);
  box([s*.707,.508,.045],[.026,.105,.96],dash,[0,0,s*-.045]);
  rod([s*.704,.572,-.414],[s*.696,.558,.264],.007,seam,18,.005);
  rod([s*.689,.526,.323],[s*.628,.568,.305],.023,metal,12,.015);
  box([s*.697,.622,-.529],[.034,.078,.125],carbon,[0,0,s*.3]);
  box([s*.676,.622,-.529],[.014,.018,.072],alloy,[0,0,s*.3]);
  for(let j=0;j<4;j++)box([s*.696,.426,-.306+j*.041],[.018,.009,.022],metal,[0,0,s*.3]);
  box([s*.707,.761,-.666],[.026,.018,.207],rubber,[0,0,s*-.045]);
  for(let j=0;j<3;j++)box([s*.693,.763,-.746+j*.067],[.009,.008,.022],metal,[0,0,s*-.045]);
 }
 // Low, double-curved dashboard cowl leaves the windscreen horizon open.
 patch([
  [[-.935,.802,-.858],[-.65,.821,-.875],[-.35,.841,-.878],[0,.842,-.88],[.35,.841,-.878],[.65,.821,-.875],[.935,.802,-.858]],
  [[-.954,.728,-.58],[-.65,.741,-.583],[-.36,.754,-.585],[0,.758,-.588],[.36,.754,-.585],[.65,.741,-.583],[.954,.728,-.58]],
  [[-.956,.72,-.235],[-.65,.734,-.242],[-.36,.746,-.251],[0,.75,-.254],[.36,.746,-.251],[.65,.734,-.242],[.956,.72,-.235]],
  [[-.934,.735,-.145],[-.64,.75,-.16],[-.34,.767,-.177],[0,.772,-.18],[.34,.767,-.177],[.64,.75,-.16],[.934,.735,-.145]]
 ],dash);
 box([0,.735,-.16],[1.57,.037,.076],carbon,[.2,0,0]);
 for(const s of [-1,1]){box([s*.89,.698,-.153],[.042,.086,.30],vinyl,[.10,0,s*-.14]);}
 // Recessed cluster hood; actual circular instrument faces and luminous moving needles.
 box([-.391,.774,-.467],[.52,.105,.245],carbon,[.19,0,-.09]);
 function dial(x,y,z,r,label){const face=ell([x,y,z],[r,r,.014],screen,32),ring=ell([x,y,z-.012],[r+.014,r+.014,.012],metal,32);face.rotation.y=ring.rotation.y=-.10;
  for(let i=0;i<=12;i++){const a=Math.PI*(.15+i/12*.70),rr=r*.78;box([x+Math.cos(a)*rr,y+Math.sin(a)*rr,z-.024],[.008,.008,.006],i%3?cool:white,[0,0,-a]);}
  const needle=rod([x,y,z-.034],[x+r*.51,y,z-.034],.004,white,6,.003);needle.rotation.z=.70;return needle;
 }
 const speedNeedle=dial(-.439,.778,-.606,.084,'speed'),rpmNeedle=dial(-.295,.778,-.606,.069,'rpm');
 box([-.375,.733,-.612],[.261,.013,.012],rubber);
 // Small independent physical status displays, no fixed baked imagery or maps.
 const disp=box([-.38,.815,-.606],[.101,.044,.012],screen,[.12,0,0]);
 const glyphMats=Array.from({length:7},(_,i)=>mat(i===1?0x58ffba:i===2?0xff6f62:0x9eeaff,.35,.12,i===1?0x168854:0x114050));
 function glyphRect(x,y,z,w,h,m){return box([x,y,z],[w,h,.004],m)}
 // Charge bar uses five real emissive segments; the update only changes visibility.
 const charge=[];for(let i=0;i<5;i++)charge.push(glyphRect(-.443+i*.032,.814,-.63,.023,.010,glyphMats[5]));
 const gearP=new T.Group();root.add(gearP);const gearStrips=[];for(let i=0;i<7;i++)gearStrips.push(glyphRect(-.35+(i%3)*.011,.817-Math.floor(i/3)*.009,-.632,.006,.006,glyphMats[1]));
 // Stitch-free sun visors: slim padded, hinged down just below the roof.
 for(const s of [-1,1]){
  rod([s*.09,.987,-.995],[s*.547,.949,-.899],.011,metal,9,.009);
  box([s*.323,.955,-.948],[.433,.038,.135],leather,[.045,s*-.018,s*-.055]);
  box([s*.323,.934,-.945],[.333,.005,.008],seam,[.045,s*-.018,s*-.055]);
 }
 // Central entertainment/navigation stack and tactile climate controls.
 box([-.002,.659,-.438],[.352,.193,.128],carbon,[.22,0,0]);box([-.002,.691,-.511],[.273,.093,.012],screen,[.22,0,0]);
 box([-.103,.701,-.520],[.089,.011,.004],cool);box([-.103,.678,-.520],[.061,.006,.004],cool);
 for(let i=0;i<6;i++)box([-.207+i*.041,.620,-.496],[.019,.009,.008],i===2?amber:metal);
 for(const x of [-.124,0,.124]){ell([x,.606,-.509],[.036,.036,.016],carbon);ell([x,.606,-.523],[.024,.024,.010],iNoop());}
 function iNoop(){return metal}
 // Three independently modeled spherical directional vents with machined vanes.
 for(const x of [-.174,0,.174]){
  ell([x,.763,-.523],[.062,.037,.014],metal,20);ell([x,.763,-.537],[.052,.027,.009],rubber,20);
  for(let j=-1;j<=1;j++)box([x,.763+j*.011,-.546],[.075,.0035,.004],alloy);
 }
 box([-.06,.493,-.226],[.294,.063,.312],dash,[.37,0,0]);
 const shift=new T.Group();shift.position.set(-.064,.515,-.336);shift.rotation.set(.37,0,-.055);root.add(shift);
 const shaft=new T.Mesh(new T.CylinderGeometry(.013,.021,.119,12),metal);shaft.position.set(0,.061,0);shift.add(shaft);
 ell([0,.126,0],[.037,.026,.035],leather,14);
 // Live gear glyph, seven-segment strokes are attached to the transmission knob.
 const gearLive=[];for(let i=0;i<7;i++){const o=new T.Mesh(new T.BoxGeometry(.008,.017,.003),glyphMats[i===5?1:0]);o.position.set(-.016+(i%3)*.015,.126+Math.floor(i/3)*.002,.030);shift.add(o);gearLive.push(o)}
 // Three drilled alloy pedals with raised, anti-slip rubber ribs.
 for(const [x,z,tilt] of [[-.215,-1.037,-.14],[-.015,-1.092,.045],[.183,-1.035,.14]]){
  rod([x,.226,z+.05],[x,.297,z-.043],.009,metal,8,.007);
  const foot=new T3.Group();foot.position.set(x,.299,z-.044);foot.rotation.z=tilt;root.add(foot);
  const plate=new T3.Mesh(new T3.BoxGeometry(.095,.139,.018),alloy);plate.rotation.x=-.14;foot.add(plate);
  const grip=box([0,0,.012],[.082,.121,.008],rubber);foot.add(grip);
  for(let j=0;j<4;j++){const rib=new T3.Mesh(new T3.BoxGeometry(.074,.006,.005),metal);rib.position.set(0,-.044+j*.028,.019);foot.add(rib)}
 }
 // Overhead mirror with shell, gasket, glass face, ball pivot and twin stalks.
 rod([-.38,1.007,-1.028],[-.36,1.035,-1.049],.007,metal,8,.006);
 box([-.379,1.027,-1.053],[.233,.045,.032],vinyl,[.02,-.05,0]);box([-.379,1.027,-1.073],[.194,.027,.008],glass,[.02,-.05,0]);
 rod([-.449,1.007,-.963],[-.469,1.02,-.999],.007,metal,8,.005);
 // Three functional physical switch caps: separated in clear space, non-occluding.
 const actions=['lamps','wipers','hazards'],buttons=[],buttonMats=actions.map(()=>buttonOff),buttonIll=actions.map(()=>amber),buttonCovers=[];
 const bX=[-.100,-.018,.064];
 for(let i=0;i<actions.length;i++){
  const x=bX[i],shell=box([x,.776,-.714],[.063,.029,.039],carbon,[.18,0,0]);
  const cap=box([x,.778,-.737],[.048,.012,.012],buttonMats[i],[.18,0,0]);cap.userData.cockpitAction=actions[i];cap.name='cockpit-switch-'+actions[i];
  ell([x,.787,-.739],[.009,.0035,.004],buttonIll[i],10);buttons.push(cap);
 }
 // Genuine pivoting, padded mirror housings are visually separate from the glass.
 function makeWiper(side){const start=side<0?new T3.Vector3(-.665,.847,-1.035):new T3.Vector3(.045,.850,-1.052);
  const pivot=new T3.Group();pivot.position.copy(start);pivot.userData.pivotLocal=start.toArray();wipers.add(pivot);
  const sign=side<0?-1:1;
  const lengths=side<0?[.20,.255,.335,.425,.535,.65]:[.18,.235,.31,.395,.50,.615];
  function bladePoint(r,lift=0){return new T3.Vector3(sign*r,lift,-.009)}
  const pts=[bladePoint(0,.004),bladePoint(lengths[0],.014),bladePoint(lengths[1],.020),bladePoint(lengths[2],.024),bladePoint(lengths[3],.025),bladePoint(lengths[4],.019),bladePoint(lengths[5],.005)];
  const arm=new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3([new T3.Vector3(0,0,0),pts[1].clone().multiplyScalar(.53).add(new T3.Vector3(0,.009,0)),pts[3].clone().multiplyScalar(.79).add(new T3.Vector3(0,.008,0)),pts[6]],false,'centripetal'),.009,12,5,false),metal);pivot.add(arm);
  const blade=new T3.Group();pivot.add(blade);const bg=new T3.BufferGeometry(),bp=[],bi=[];
  const rails=[.185,.29,.41,.53,lengths[5]],half=.006;
  for(let i=0;i<rails.length;i++){
   const p=pts[Math.min(i+1,pts.length-1)];const v=bladePoint(rails[i],p.y+.002);
   bp.push(v.x-half,v.y,v.z,v.x+half,v.y,v.z);
   if(i){const k=2*i;bi.push(k-2,k-1,k,k-1,k+1,k)}
  }
  bg.setAttribute('position',new T3.Float32BufferAttribute(bp,3));bg.setIndex(bi);bg.computeVertexNormals();const bm=new T3.Mesh(bg,rubber);blade.add(bm);
  const cap=new T3.Mesh(new T3.SphereGeometry(.019,10,7),carbon);cap.position.set(0,0,.002);pivot.add(cap);
  pivot.userData.blade=blade;pivot.userData.side=side;return pivot;
 }
 const leftWiper=makeWiper(-1),rightWiper=makeWiper(1);
 // The displayed pivot list and swept envelopes are in the same car-local frame
 // as the windshield; stage/glass rain decals can project directly onto these.
 wipers.userData.sweep={axes:[
  {pivot:[-.665,.847,-1.035],park:.045,sweep:1.52,radius:[.205,.690],uv:[-.665,-1.035]},
  {pivot:[.045,.850,-1.052],park:.075,sweep:1.58,radius:[.185,.620],uv:[.045,-1.052]}
 ],period:1.55,phase:0,progress:0,rain:0};
 const phaseControls={lamps:false,wipers:false,hazards:false};let lastGear='N',accum=0;
 function update(r,weather,controls,inside){
  const c=controls||phaseControls;for(const k of ['lamps','wipers','hazards'])phaseControls[k]=!!c[k];
  const speed=r?Number(r.speed)||0:0,abs=Math.abs(speed),charge=r&&Number.isFinite(r.charge)?Math.max(0,Math.min(100,r.charge)):78;
  const reverse=speed<-.65,gear=reverse?'R':abs<1.25?'N':'D';
  const rain=weather?Math.max(0,Math.min(1,(weather.rain||0)*.72+(weather.storm||0)*.28)):0;
  const storm=weather?Math.max(0,Math.min(1,weather.storm||0)):0,seconds=r?(Number.isFinite(r.ambience)?r.ambience:Number(r.time)||0):0;
  const period=1.55-.38*rain-.35*storm;
  let phase=(seconds/period)%1;if(phase<0)phase+=1;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const ease=smooth(Math.min(1,Math.abs(r&&r.steer||0)*1.15));
  const steering=Number(r&&r.steer)||0;
  const gearValue=gear==='R'?-.68:gear==='N'?-.08:.94;
  speedNeedle.rotation.z=-.96+Math.min(1,abs/245)*1.90;
  rpmNeedle.rotation.z=-.96+Math.min(1,abs/260)*1.87;
  gearLive.forEach((o,i)=>o.material=glyphMats[gear==='N'?3:gear==='R'?2:1]);
  gearP.rotation.z=steering*.045;
  const glyphPattern=gear==='R'?[0,2,3,5]:gear==='N'?[0,1,2,4,5,6]:[0,1,2,3,5,6];
  gearStrips.forEach((o,i)=>o.material=glyphMats[glyphPattern.includes(i)?(gear==='D'?1:gear==='R'?2:0):4]);
  for(let i=0;i<charge.length;i++)charge[i].visible=i<Math.ceil(charge/20);
  disp.rotation.z=steering*.018;
  // Swept arc is narrowly windscreen-bound. The rest period parks under the sill,
  // and smooth starts/ends prevent overshooting the A pillars or intruding into view.
  let stroke=0;
  if(c.wipers){if(phase<.39)stroke=smooth(phase/.39);else if(phase<.80)stroke=1-smooth((phase-.39)/.41);}
  const rainAngle=stroke;wipers.userData.sweep.phase=phase;wipers.userData.sweep.progress=rainAngle;wipers.userData.sweep.period=period;wipers.userData.sweep.rain=rain;
  const sweepOn=c.wipers;
  for(const p of [leftWiper,rightWiper]){
   const data=wipers.userData.sweep.axes[p.userData.side<0?0:1];
   const target=sweepOn?data.park+(data.sweep-data.park)*stroke:data.park;
   p.rotation.y=target; p.visible=!!inside;
  }
  // Lighting only for the real physical instrument/dash emitters, never new passes.
  for(let i=0;i<buttons.length;i++){
   const on=actions[i]==='lamps'?phaseControls.lamps:actions[i]==='wipers'?phaseControls.wipers:phaseControls.hazards;
   const m=buttonMats[i],cc=buttonIll[i];m.color.setHex(on?0x9a641f:0x303841);m.emissive.setHex(on?0x59330a:0x000000);m.emissiveIntensity=on?1.8:0;
   cc.emissive.setHex(on?0xff9c38:0x000000);cc.emissiveIntensity=on?1.8:0;cc.color.setHex(on?0xffd28a:0x332419);
  }
  const green=gear==='D'?glyphMats[1]:gear==='R'?glyphMats[2]:glyphMats[0];
  gearLive.forEach(o=>o.material=green);
  // A seated operator view retains dashboard, visor and mirror as real geometry;
  // outside the cockpit the blade pivots do not clutter the chase/showroom camera.
 }
 const usage={drawCalls:0,meshes:0,geometries:new Set(),instances:0,perMaterial:{}};
 root.traverse(o=>{if(!o.isMesh)return;usage.meshes++;usage.geometries.add(o.geometry);const name=o.material?.uuid||'unknown';usage.perMaterial[name]=(usage.perMaterial[name]||0)+1;});
 wipers.traverse(o=>{if(o.isMesh){usage.meshes++;usage.geometries.add(o.geometry)}});
 usage.drawCalls=usage.meshes;usage.geometries=usage.geometries.size;usage.instances=0;
 root.userData.cockpitStats=usage;wipers.userData.cockpitStats={drawCalls:usage.meshes-root.children.length,meshes:wipers.children.length};
 update(null,null,phaseControls,false);
 return {root,wipers,update,buttons};
}
