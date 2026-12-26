// 7.5.0 roadside micro-architecture. One lazy, theme-specific merged mesh and
// one instanced draw per course; the caller's shared batch() owns reset/upload.
function createRoadsideRealism(scene,U,batch){
 const material=shade(shellV,shellF,{...U,lacquer:unif(V(1,1,1)),braking:unif(0)});
 const palette={
  seawall:surface(0x827f79,.08),cap:surface(0xb4aa96,.12),iron:surface(0x343b46,.28),rust:surface(0x80503a,.15),
  dock:surface(0x6e5540,.09),wood:surface(0x9b7651,.12),rope:surface(0x342b25,.08),
  sandstone:surface(0xb77c45,.08,11),sandLight:surface(0xd5a568,.1,11),sandDark:surface(0x76513b,.08,11),
  stone:surface(0x747a7b,.1),petal:surface(0xf09baa,.05),petalLight:surface(0xffc1c3,.05),leaf:surface(0x52764c,.04),
  concrete:surface(0x898b8d,.08),grass:surface(0x57794a,.04),grassLight:surface(0x9aa65a,.04),
  asphalt:surface(0x34383d,.12),paint:surface(0xe5e0d1,.1),safety:surface(0xffb540,.16),rubber:surface(0x20252a,.07),
  snow:surface(0xdce9ed,.08),pine:surface(0x23483e,.05),pineLight:surface(0x477363,.06),bark:surface(0x59483b,.06),
  bamboo:surface(0x7f9a59,.1),bambooDark:surface(0x435b3d,.08),riverStone:surface(0x666d6a,.09),
  steel:surface(0xa5adb6,.42),steelDark:surface(0x343c45,.32),paintRed:surface(0xc94d38,.16),lamp:surface(0xffc966,.12,6),
  basalt:surface(0x211e25,.05),basaltLight:surface(0x51454a,.07),lava:surface(0xff6b28,.05,6),
  ice:surface(0x84c5d4,.28),iceLight:surface(0xc2e8eb,.16),iceDeep:surface(0x3b7587,.2),
  future:surface(0x45475b,.35),futureLight:surface(0x858aa0,.4),cyan:surface(0x55d8e4,.2,6),
  pyramid:surface(0xb17b4c,.1,11),pyramidLight:surface(0xd5a36b,.08,11),pyramidShade:surface(0x79563e,.08,11)
 };
 const names=['coast','bay','desert','sakura','wind','cloud','snow','bamboo','port','lava','aurora','orbit','pyramid'];
 // Each entry is deliberately tuned separately: spacing, phase, side, setback,
 // footprint scale, max live instances, and a distinct local asset silhouette.
 const specs={
  coast:{step:58,phase:18,side:1,lateral:10.8,scale:.94,max:9,build:coastAsset},
  bay:{step:64,phase:29,side:-1,lateral:10.9,scale:.92,max:9,build:bayAsset},
  desert:{step:52,phase:21,side:0,lateral:11.0,scale:.96,max:10,build:desertAsset},
  sakura:{step:59,phase:27,side:-1,lateral:10.8,scale:.9,max:9,build:sakuraAsset},
  wind:{step:67,phase:16,side:0,lateral:11.2,scale:.96,max:9,build:windAsset},
  cloud:{step:72,phase:24,side:0,lateral:10.7,scale:.94,max:8,build:airportAsset},
  snow:{step:58,phase:20,side:0,lateral:11.0,scale:.94,max:9,build:snowAsset},
  bamboo:{step:62,phase:26,side:1,lateral:10.9,scale:.9,max:9,build:bambooAsset},
  port:{step:68,phase:34,side:-1,lateral:11.0,scale:.94,max:8,build:portAsset},
  lava:{step:54,phase:15,side:0,lateral:11.1,scale:.92,max:10,build:lavaAsset},
  aurora:{step:60,phase:32,side:0,lateral:11.0,scale:.92,max:9,build:auroraAsset},
  orbit:{step:74,phase:25,side:1,lateral:11.5,scale:.9,max:8,build:orbitAsset},
  pyramid:{step:61,phase:22,side:0,lateral:11.4,scale:.9,max:8,build:pyramidAsset}
 };
 const batches=[],kits=Object.create(null);
 function lowBody(){
  const b=new Bodywork();
  // Keep the silhouettes readable at speed without letting microfacets dominate.
  b.ell=(p,d,m,n=9)=>b.part(new T.SphereGeometry(1,Math.max(6,Math.min(11,n)),5),m,p,[0,0,0],d);
  b.rod=(a,z,r,m,n=7,r2=r)=>{
   const A=V(...a),B=V(...z),d=B.clone().sub(A);
   const g=new T.CylinderGeometry(r2,r,d.length(),Math.max(5,Math.min(n,8)),1);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));
   b.part(g,m,A.clone().add(B).multiplyScalar(.5));
  };
  b.cone=(p,r,h,m,n=7)=>b.part(new T.ConeGeometry(r,h,n,1),m,p);
  b.torus=(p,r,t,m,n=16)=>b.part(new T.TorusGeometry(r,t,5,n),m,p,[Math.PI/2,0,0]);
  return b;
 }
 function block(b,p,size,m,rot=[0,0,0]){b.box(p,size,m,rot)}
 function coastAsset(){
  const b=lowBody(),P=palette;
  // Interlocked sea-wall stones, coping, iron mooring rings and paired bollards.
  for(let z of [-.92,0,.92])block(b,[.04,.27,z],[1.36,.54,.88],(z===0?P.cap:P.seawall),[0,.025*(z===0?1:-1),0]);
  block(b,[.04,.59,0],[1.52,.16,2.92],P.cap);
  for(let z of [-.83,.83]){
   b.rod([.42,.67,z],[.42,1.15,z],.12,P.iron,8,.09);
   b.torus([.42,1.16,z],.14,.036,P.rust,12);
   block(b,[.42,.72,z],[.33,.1,.34],P.iron);
  }
  for(let z of [-.52,.52])block(b,[-.62,.14,z],[.12,.06,.44],P.sandDark);
  return b.finish();
 }
 function bayAsset(){
  const b=lowBody(),P=palette;
  // Short timber pier end: layered deck planks, stone footing, piles and cleats.
  block(b,[0,.16,0],[1.7,.28,2.45],P.riverStone);
  block(b,[0,.36,0],[1.62,.14,2.34],P.dock);
  for(let z of [-.92,-.3,.32,.94])block(b,[0,.445,z],[1.59,.035,.055],P.wood);
  for(let x of [-.61,.61])for(let z of [-.88,.88]){
   b.rod([x,.02,z],[x,.84,z],.105,P.wood,7,.085);
   block(b,[x,.82,z],[.3,.12,.28],P.cap);
  }
  for(let z of [-.56,.56]){
   b.rod([-.48,.52,z],[.48,.52,z],.045,P.iron,6);
   b.rod([-.48,.52,z],[-.48,.71,z],.045,P.iron,6);
   b.rod([.48,.52,z],[.48,.71,z],.045,P.iron,6);
  }
  return b.finish();
 }
 function desertAsset(){
  const b=lowBody(),P=palette;
  // Broken sedimentary ledges, visibly stratified faces and loose scree.
  block(b,[-.13,.18,0],[1.5,.28,2.2],P.sandDark,[.02,0,-.04]);
  b.facet([[-.88,.28,-.84],[.6,.28,-.92],[.82,.85,-.48],[-.34,.94,-.42]],P.sandstone);
  b.facet([[-.34,.94,-.42],[.82,.85,-.48],[.72,.7,.55],[-.36,.74,.46]],P.sandLight);
  b.facet([[-.9,.28,-.82],[-.34,.94,-.42],[-.36,.74,.46],[-.74,.5,.91]],P.pyramidShade);
  b.facet([[-.74,.5,.91],[-.36,.74,.46],[.72,.7,.55],[.61,.34,1.02]],P.sandstone);
  for(const [x,y,z,s] of [[.88,.15,.74,.23],[-.92,.13,.5,.19],[.91,.17,-.78,.22],[-.68,.14,-.98,.17]])
   b.ell([x,y,z],[s,.12,s*1.2],P.sandLight,7);
  return b.finish();
 }
 function sakuraAsset(){
  const b=lowBody(),P=palette;
  // Curved water curb, pebble apron and a low fallen-petal cluster.
  for(let i=0;i<5;i++){
   const a=-.65+i*.325;
   b.box([Math.sin(a)*.86,.18,Math.cos(a)*.64],[.42,.34,.55],i%2?P.cap:P.riverStone,[0,a,0]);
  }
  b.box([0,.08,0],[1.84,.12,1.55],P.stone);
  for(const [x,z,r] of [[-.42,-.28,.14],[.15,-.42,.16],[.48,.12,.13],[-.18,.4,.15],[.58,.53,.11]]){
   b.part(new T.SphereGeometry(1,7,4),P.petal,[x,.17,z],[.08,x*.5,z*.15],[r,.035,r*1.35]);
   b.part(new T.SphereGeometry(1,7,4),P.petalLight,[x+.06,.19,z-.03],[0,-x*.4,0],[r*.63,.028,r*.78]);
  }
  b.rod([-.55,.17,.12],[-.78,.36,.42],.035,P.leaf,5,.018);
  b.rod([.53,.17,-.18],[.8,.31,-.45],.032,P.leaf,5,.016);
  return b.finish();
 }
 function windAsset(){
  const b=lowBody(),P=palette;
  // Flared turbine footing with radial anchor bolts and wind-combed pasture tufts.
  b.part(new T.CylinderGeometry(.91,.98,.32,9),P.concrete,[0,.17,0]);
  b.part(new T.CylinderGeometry(.48,.66,.24,9),P.cap,[0,.43,0]);
  b.part(new T.CylinderGeometry(.28,.34,.42,8),P.steelDark,[0,.75,0]);
  b.torus([0,.87,0],.27,.045,P.steel,12);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,x=Math.cos(a),z=Math.sin(a);
   b.rod([x*.68,.32,z*.68],[x*.88,.31,z*.88],.045,P.steel,5);
   b.ell([x*.74,.36,z*.74],[.07,.055,.07],P.iron,6);
   if(i%2===0)b.rod([x*.98,.02,z*.98],[x*1.1,.48,z*1.08],.024,i%4?P.grass:P.grassLight,5,.006);
  }
  return b.finish();
 }
 function airportAsset(){
  const b=lowBody(),P=palette;
  // Taxiway joint slab with a compact tug, low cab, rubber tyres and warning stripe.
  block(b,[0,.045,0],[1.9,.09,2.7],P.asphalt);
  for(let x of [-.84,.84]){
   block(b,[x,.099,0],[.035,.018,2.56],P.paint);
   for(let z of [-.84,0,.84])block(b,[x*.72,.105,z],[.12,.022,.07],P.safety,[0,.24,0]);
  }
  block(b,[0,.19,.18],[.88,.16,1.42],P.safety);
  block(b,[0,.36,-.24],[.71,.34,.65],P.steelDark);
  block(b,[0,.52,-.3],[.65,.08,.56],P.steel);
  block(b,[0,.56,-.27],[.42,.19,.025],P.futureLight);
  for(let x of [-.48,.48])for(let z of [-.56,.66])b.ell([x,.16,z],[.13,.16,.13],P.rubber,7);
  block(b,[0,.24,.97],[.58,.08,.2],P.safety);
  b.rod([-.3,.29,1.04],[.3,.29,1.04],.025,P.iron,5);
  return b.finish();
 }
 function snowAsset(){
  const b=lowBody(),P=palette;
  // Two stepped conifers with snow-lipped branches and a wind-carved drift.
  b.ell([0,.24,.1],[1.26,.23,1.18],P.snow,8);
  for(const [x,z,h,r] of [[-.49,-.24,2.55,.73],[.55,.42,1.92,.58]]){
   b.rod([x,.1,z],[x,h*.57,z],.09,P.bark,6,.06);
   for(const [cy,rr,hh] of [[h*.35,r,h*.47],[h*.58,r*.77,h*.4],[h*.78,r*.53,h*.34]]){
    b.cone([x,cy,z],rr,hh,P.pine,7);
    b.cone([x,cy+hh*.19,z],rr*.84,hh*.69,P.pineLight,7);
    b.cone([x,cy+hh*.32,z],rr*.69,hh*.48,P.snow,7);
   }
  }
  b.ell([.7,.22,-.64],[.38,.25,.46],P.iceLight,7);
  return b.finish();
 }
 function bambooAsset(){
  const b=lowBody(),P=palette;
  // Stone drainage channel and a short two-rail bamboo fence with visible nodes.
  block(b,[0,.13,0],[1.92,.26,2.55],P.riverStone);
  block(b,[0,.27,0],[1.55,.1,2.36],P.stone);
  block(b,[0,.32,0],[.92,.045,1.84],P.iceDeep);
  for(let z of [-1.02,-.36,.3,.96]){
   b.rod([.69,.35,z],[.69,1.34,z],.075,P.bambooDark,7,.066);
   for(let y of [.52,.79,1.08])b.rod([.69,.36,z-.08],[.69,.36,z+.08],.084,P.bamboo,7,.076);
  }
  for(let y of [.73,1.18]){
   b.rod([.69,y,-1.06],[.69,y,1.06],.073,P.bamboo,7,.066);
   for(let z of [-.73,0,.73])block(b,[.69,y,z],[.12,.09,.12],P.bambooDark);
  }
  b.box([-.57,.22,0],[.14,.13,2.25],P.cap);
  return b.finish();
 }
 function portAsset(){
  const b=lowBody(),P=palette;
  // Compact dockside mooring winch: plated plinth, drum, A-frame and handwheel.
  block(b,[0,.14,0],[1.85,.28,2.18],P.steelDark);
  block(b,[0,.31,0],[1.62,.09,1.98],P.steel);
  for(let x of [-.57,.57]){
   b.rod([x,.35,-.42],[x*.7,1.35,-.42],.085,P.steelDark,7,.065);
   b.rod([x,.35,.54],[x*.7,1.35,.54],.085,P.steelDark,7,.065);
  }
  b.rod([-.48,1.27,-.42],[.48,1.27,-.42],.12,P.steel,8);
  b.part(new T.CylinderGeometry(.34,.34,.72,10),P.rust,[0,.79,.05],[0,0,Math.PI/2]);
  for(let x of [-.34,.34])b.torus([x,.79,.05],.35,.045,P.steelDark,14);
  b.rod([-.58,.81,.05],[.58,.81,.05],.07,P.steel,7);
  b.rod([.58,.81,.05],[.8,.81,.05],.035,P.safety,6);
  b.ell([.8,.81,.05],[.13,.13,.13],P.paintRed,7);
  for(let z of [-.76,.76])block(b,[0,.22,z],[1.7,.1,.12],P.paintRed);
  return b.finish();
 }
 function lavaAsset(){
  const b=lowBody(),P=palette;
  // Fractured basalt columns around a narrow incandescent ground seam.
  block(b,[0,.07,0],[1.9,.14,2.68],P.basalt);
  block(b,[0,.151,0],[.12,.024,2.46],P.lava);
  for(let z of [-.93,-.42,.32,.91])block(b,[0,.17,z],[.09,.018,.19],P.lava,[0,.12,0]);
  for(const [x,z,h,r] of [[-.68,-.78,.84,.43],[.65,-.8,1.13,.39],[-.69,.04,1.17,.4],[.69,.12,.78,.38],[-.62,.85,.73,.35],[.62,.86,1.04,.34]]){
   b.part(new T.CylinderGeometry(r*.94,r,h,6,1),P.basalt,[x,.18+h/2,z],[0,.09*(x<0?-1:1),.03]);
   b.facet([[x-r*.6,.2,z-r*.4],[x+r*.7,.2,z-r*.35],[x+r*.2,h+.17,z+r*.12]],P.basaltLight);
  }
  return b.finish();
 }
 function auroraAsset(){
  const b=lowBody(),P=palette;
  // Wind-packed snow shelves split by branching blue ice cracks and sharp shards.
  b.ell([0,.22,0],[1.13,.2,1.45],P.snow,8);
  b.ell([-.52,.31,-.3],[.53,.26,.7],P.iceLight,7);
  b.ell([.48,.30,.42],[.54,.24,.72],P.ice,7);
  for(const [x,z,h,a] of [[-.66,-.62,.92,-.2],[.57,-.55,1.18,.17],[-.55,.61,.75,.25],[.65,.72,.88,-.14]])
   b.cone([x,.18+h*.43,z],.32,h,P.iceDeep,6);
  b.box([0,.235,-.98],[.075,.028,.79],P.cyan,[0,-.19,0]);
  b.box([-.12,.244,-.45],[.055,.025,.75],P.iceDeep,[0,.45,0]);
  b.box([.1,.245,.12],[.055,.025,.83],P.cyan,[0,-.58,0]);
  b.box([.05,.235,.76],[.06,.024,.49],P.iceDeep,[0,.27,0]);
  return b.finish();
 }
 function orbitAsset(){
  const b=lowBody(),P=palette;
  // Angled future-city foundation plate, ribbed structural frame and inset light.
  block(b,[0,.14,0],[2.18,.28,2.72],P.future);
  block(b,[0,.3,0],[1.94,.08,2.5],P.futureLight);
  block(b,[0,.355,0],[1.58,.04,2.22],P.future);
  for(let z of [-.91,.91]){
   b.rod([-.84,.36,z],[0,1.22,z*.72],.075,P.steel,7,.06);
   b.rod([.84,.36,z],[0,1.22,z*.72],.075,P.steel,7,.06);
   b.rod([0,1.22,z*.72],[0,.39,z],.052,P.cyan,6,.035);
  }
  for(let x of [-.65,0,.65])block(b,[x,.39,0],[.055,.04,1.86],x===0?P.cyan:P.steelDark,[0,.1*x,0]);
  block(b,[0,.44,0],[.36,.08,1.3],P.futureLight,[0,.12,0]);
  b.ell([0,.57,-.65],[.14,.12,.14],P.cyan,7);
  b.ell([0,.57,.65],[.14,.12,.14],P.cyan,7);
  return b.finish();
 }
 function pyramidAsset(){
  const b=lowBody(),P=palette;
  // Weathered limestone marker: offset blocks, chipped obelisk and wind-cut grooves.
  block(b,[0,.16,0],[1.9,.32,2.52],P.pyramidShade,[0,.025,0]);
  block(b,[-.12,.35,-.08],[1.48,.16,2.06],P.pyramidLight,[0,-.035,0]);
  b.facet([[-.57,.43,-.48],[.4,.43,-.52],[.32,1.68,-.4],[-.33,1.92,-.36]],P.pyramid);
  b.facet([[.4,.43,-.52],[.64,.55,.46],[.49,1.49,.35],[.32,1.68,-.4]],P.pyramidShade);
  b.facet([[.64,.55,.46],[-.38,.48,.52],[-.28,1.25,.42],[.49,1.49,.35]],P.pyramidLight);
  b.facet([[-.38,.48,.52],[-.57,.43,-.48],[-.33,1.92,-.36],[-.28,1.25,.42]],P.pyramid);
  b.box([-.02,1.91,-.38],[.73,.1,.19],P.pyramidLight,[0,-.1,-.04]);
  for(const [x,z] of [[-.74,-.81],[.75,-.75],[-.7,.8],[.76,.78]])
   b.ell([x,.24,z],[.22,.17,.28],P.pyramid,7);
  for(let z of [-.79,.02,.79])b.box([.74,.19,z],[.09,.08,.46],P.pyramidShade,[0,.1,0]);
  return b.finish();
 }
 function ensure(theme){
  if(kits[theme])return kits[theme];
  const spec=specs[theme];if(!spec)return null;
  const geo=spec.build(),place=batch(geo,material,spec.max);
  const kit={theme,geo,place,max:spec.max,spec,triangles:geo.index?geo.index.count/3:0};
  kits[theme]=kit;batches.push(place);return kit;
 }
 function update(route,pos,at,orient,quality='balanced'){
  const theme=route&&route.theme,spec=specs[theme];if(!spec)return;
  const kit=ensure(theme),place=kit.place;
  const q=quality==='fast'?0:(quality==='balanced'?1:2);
  const behind=18,ahead=246;
  const first=Math.floor((pos-behind-spec.phase)/spec.step),last=Math.floor((pos+ahead-spec.phase)/spec.step);
  for(let j=first;j<=last;j++){
   // Retain the same anchor points while cutting instance count at lower tiers.
   if(q===0&&((j%2)+2)%2!==0)continue;
   if(q===1&&((j%3)+3)%3===2)continue;
   const world=j*spec.step+spec.phase,u=world-pos;
   if(u< -behind||u>ahead)continue;
   if(theme==='pyramid'&&route.pyramids&&route.pyramids.some(e=>{
    const landing=e.land===undefined?e.launch+300:e.land;
    // The structure/ramp extends far beyond the road edge: keep all low props
    // out of its near face, top deck and glide landing apron on both banks.
    return world>=e.start-8&&world<=landing+18;
   }))continue;
   const sides=spec.side?[spec.side]:[-1,1],slot=((j%2)+2)%2;
   const side=spec.side||sides[slot];
   const wobble=.5+.5*Math.sin((j+1)*1.713+route.seed*.071);
   const lateral=spec.lateral+(wobble-.5)*.42;
   const size=spec.scale+(wobble-.5)*.07;
   // Exact same placement signature as stage.batch(): local Y-up, YXZ Euler.
   place(at(u)+side*lateral,.119,-u,orient(u)+side*.018,size,size,size);
  }
 }
 return {themes:names,fixtures:kits,batches,update,ensure};
}
