// Texture payloads ship in inert HTML blocks instead of the JS bundle. Each
// map is read from its block on first use, so startup never parses the whole
// embedded atlas and only decodes the maps the active course needs.
const atlas=new Proxy({},{
 get(cache,key){
  if(typeof key!=='string')return undefined;
  if(Object.prototype.hasOwnProperty.call(cache,key))return cache[key];
  const node=typeof document!=='undefined'&&document.getElementById?document.getElementById('tex-'+key):null;
  if(!node)return undefined;
  const value=node.textContent;
  cache[key]=value;
  return value;
 }
});
const skyCode=`
uniform sampler2D sunset,cloudMap;
uniform float night, sand, scroll, heading, fine, fast, worldTime;
uniform vec3 sunbeam, mist, amber;
uniform sampler2D fronts;
uniform float extent;
uniform sampler2D shadowMap;
uniform mat4 shadowMatrix;
uniform vec2 shadowTexel;
uniform float shadowStrength;
uniform float shadowQuality;
uniform float cloudCover,rain,storm,fog,wetness,sunPower,lightning,skyNight,fogDensity;
vec4 frontage(float z,float side){return texture2D(fronts,vec2((z+260.)/extent,.5+.25*side));}
// Ray/lot approximation for passing facades in clearcoat and wet asphalt.
vec3 streetMirror(vec3 env,vec3 p,vec3 R){
 float side=R.x<0.?-1.:1.;
 float hit=max(0.,(12.65-p.x*side)/max(.04,abs(R.x)));
 float y=p.y+hit*R.y,z=p.z-hit*R.z;
 vec4 block=frontage(z,side);
 float cover=block.a*(1.-smoothstep(block.r*63.75-1.,block.r*63.75+1.,y))*(1.-smoothstep(52.,135.,hit))*smoothstep(.04,.28,abs(R.x));
 float window=step(.34,fract(y*.3125))*step(.16,fract(z*.36));
 vec3 facade=mix(vec3(.17,.155,.19),vec3(.052,.066,.13),night)+env*.16;
 facade+=window*mix(.05,.24,night)*mix(amber,vec3(.39,.73,.99),block.b)*(.38+.48*block.b);
 return mix(env,facade,cover*.88);
}
float hash12(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash12(i),hash12(i+vec2(1.,0.)),f.x),mix(hash12(i+vec2(0.,1.)),hash12(i+vec2(1.,1.)),f.x),f.y);}
float cloudNoise(vec2 p){return vnoise(p)*.66+vnoise(p*2.03+7.1)*.34;}
vec2 cloudCoords(vec3 d){
 float u=fract(atan(d.x,-d.z)/6.28318+.5+heading);
 float v=clamp(.233333+asin(clamp(d.y,-1.,1.))*.95493,0.,1.);
 return vec2(u*8.5+worldTime*.0035,v*12.5+worldTime*.0012);
}
float cloudDensity(vec2 q){
 float u=fract(q.x/8.5),v=clamp(q.y/12.5,0.,.999);
 float baked=texture2D(cloudMap,vec2(u,v)).r;
 float procedural=cloudNoise(q)+.18*vnoise(q*2.17+3.7);
 return mix(procedural,baked,.66);
}
vec3 atmoHaze(){
 // One shared aerial-perspective colour for the panorama, sky dome and every
 // 3D material. It mixes the warm local mist toward cool air scatter, then
 // falls to blue-grey city glow at night so far objects and sky always meet
 // in the same haze.
 vec3 day=mix(mist,vec3(.46,.50,.57),.58);
 return mix(day,vec3(.040,.050,.080),clamp(night,0.,1.)*.90);
}
float cloudMask(vec3 d){
 float n=cloudDensity(cloudCoords(d));
 float lo=mix(.79,.30,clamp(cloudCover,0.,1.));
 return smoothstep(lo,lo+.24,n)*smoothstep(.0,.075,d.y)*(1.-smoothstep(.62,.93,d.y));
}
// lite=0 keeps the full procedural cloud deck for the sky dome and water
// mirror; lite=1 drops the rim/cirrus passes for secondary reflections (road,
// paint, glass, alloy, facades) where the extra noise is invisible but costs
// nine noise octaves on every fragment.
vec3 panoramaEx(vec3 d,float lite){
 float u=fract(atan(d.x,-d.z)/6.28318+.5+heading);
 float v=.233333+asin(clamp(d.y,-1.,1.))*.95493;
 vec3 c=texture2D(sunset,vec2(u,clamp(v,.002,.999))).rgb;
 // The skyline painted into the panorama is a kilometre-scale backdrop, not
 // a crisp foreground object. A mip-blurred copy removes its pixel-hard
 // silhouettes and window dots in the horizon band while leaving the upper
 // cloud detail intact; real cities at that distance resolve as a soft haze.
 float skyBand=smoothstep(.01,.055,d.y)*(1.-smoothstep(.145,.30,d.y));
 float lowBand=1.-smoothstep(.018,.135,d.y);
 // Two depth planes: tower bodies stay readable at the middle mip while the
 // bases dissolve into a far haze layer, breaking the single cut-out edge.
 if(skyBand>.002){
  vec3 midSky=textureLod(sunset,vec2(u,clamp(v,.002,.999)),1.35).rgb;
  c=mix(c,midSky,skyBand*.40);
  if(lite<.5)c=mix(c,textureLod(sunset,vec2(u,clamp(v,.002,.999)),2.35).rgb,skyBand*lowBand*.48);
 }
 // Painted clouds in the panorama keep their colour, but a mild mip blend in
 // the upper sky softens their hard painted edges so the procedural cloud
 // deck below reads as the same atmosphere instead of a cut-out layer.
 float softSky=smoothstep(.09,.32,d.y)*(1.-smoothstep(.72,.95,d.y));
 if(lite<.5&&softSky>.002)c=mix(c,textureLod(sunset,vec2(u,clamp(v,.002,.999)),1.15).rgb,softSky*.32);
 c*=mix(1.,.30,clamp(skyNight,0.,1.));
 // Night city: paint tiny lit windows onto the silhouette of the baked
 // skyline. The tower mask compares the raw tower body with a very blurred
 // copy, so the lights stay inside towers instead of outlining their edges.
 if(night>.02&&skyBand>.002){
  vec3 raw=texture2D(sunset,vec2(u,clamp(v,.002,.999))).rgb;
  vec3 wide=textureLod(sunset,vec2(u,clamp(v,.002,.999)),4.5).rgb;
  float rawL=dot(raw,vec3(.3333)),wideL=dot(wide,vec3(.3333));
  float tower=smoothstep(.010,.065,wideL-rawL);
  // Panoramas that already paint lit windows at night (bay, port) have high
  // local contrast; leave those untouched and only dress the flat silhouettes.
  float flatMask=1.-smoothstep(.035,.12,abs(rawL-wideL));
  float dark=smoothstep(.34,.14,rawL);
  vec2 wg=vec2(u*880.,v*142.);
  vec2 wc=floor(wg),wf=fract(wg)-.5;
  float wh=hash12(wc+vec2(3.1,8.7));
  float lit=step(.60,wh);
  vec2 wo=(vec2(hash12(wc+1.7),hash12(wc+5.9))-.5)*.34;
  float dotw=smoothstep(.30,.08,length(wf-wo));
  float warm=step(.42,hash12(wc+11.3));
  vec3 wcol=mix(vec3(.55,.78,1.),vec3(1.,.80,.46),warm);
  float fade=(1.-smoothstep(.10,.16,d.y))*(1.-smoothstep(.40,.62,rain))*(1.-smoothstep(.35,.7,fog));
  c+=wcol*lit*dotw*tower*flatMask*dark*skyBand*fade*night*(.66+.66*hash12(wc+2.2));
  float cityGlow=exp(-max(0.,d.y)*8.5)*(1.-smoothstep(.17,.32,d.y));
  c+=mix(amber,vec3(.95,.58,.36),.45)*cityGlow*night*.022*(1.-rain*.35);
 }
 vec3 dir=normalize(d),sunDir=normalize(sunbeam);
 float sd=max(0.,dot(dir,sunDir));
 float cover=clamp(cloudCover,0.,1.);
 // Overcast and rain should read as a continuous cloud deck rather than the
 // baked sunset sky showing through gaps; flatten the painted panorama before
 // adding procedural layers, then let the deck colour follow night/cover.
 float overcast=smoothstep(.55,.96,cover);
 vec3 deck=mix(mix(vec3(.48,.50,.54),vec3(.30,.30,.34),overcast*.55),vec3(.085,.10,.145),clamp(night,0.,1.)*.85);
 c=mix(c,deck,overcast*.46);
 if(d.y>0.){
  vec2 q=cloudCoords(dir);
  float n=cloudDensity(q);
  vec3 cloudChannels=texture2D(cloudMap,vec2(fract(q.x/8.5),clamp(q.y/12.5,0.,.999))).rgb;
  float lo=mix(.79,.30,cover);
  float dens=smoothstep(lo,lo+.24,n)*smoothstep(0.,.075,dir.y)*(1.-smoothstep(.62,.93,dir.y));
  // Sample density a little toward the sun: the side of a cloud facing the sun
  // gets a warm silver lining while the far side falls into cool shadow.
  float rim;
  if(lite>.5)rim=clamp(n*.85-.22+max(0.,cloudChannels.g-.5)*.34,0.,1.);
  else{
   float ns=cloudNoise(cloudCoords(normalize(dir+sunDir*.085)));
   rim=clamp((ns-n)*3.6+max(0.,cloudChannels.g-.5)*.26,0.,1.);
  }
  float high=smoothstep(.04,.50,dir.y);
  vec3 litCol=mix(vec3(.90,.60,.42),vec3(.50,.58,.78),clamp(night,0.,1.)*.78);
  litCol=mix(litCol,vec3(.74,.77,.82),cover*.70);
  vec3 shadeCol=mix(vec3(.30,.26,.36),vec3(.13,.16,.25),clamp(night,0.,1.)*.82);
  shadeCol=mix(shadeCol,vec3(.29,.32,.37),cover*.68);
  vec3 cloudCol=mix(shadeCol,litCol,clamp(.16+.72*rim+.38*high*(.35+.65*sunPower),0.,1.));
  cloudCol+=amber*pow(sd,4.)*.26*(1.-night*.55)*sunPower;
  cloudCol=mix(cloudCol,mix(mist,amber,.24),.42*exp(-dir.y*5.5));
  // Thin high-altitude cirrus streaks drifting above the cumulus deck.
  float cirrus=0.;
  if(lite<.5){
   float ci=mix(vnoise(vec2(u*6.5+worldTime*.0016,v*34.+worldTime*.0008)),cloudChannels.b,.56);
   cirrus=smoothstep(.53,.82,ci)*smoothstep(.10,.38,dir.y)*(1.-smoothstep(.72,.98,dir.y));
  }
  float alpha=clamp(dens*(.34+.36*cover)*(1.-night*.22)+cover*.40+cirrus*.24*(.35+.65*cover),0.,.92);
  c=mix(c,cloudCol,alpha);
  c=mix(c,mix(vec3(.78,.80,.84),vec3(.42,.46,.55),clamp(night,0.,1.)),cirrus*.18*(1.-overcast*.5)*(.35+.65*sunPower));
 }
 float sunSide=pow(max(0.,dot(normalize(vec2(dir.x,dir.z)+1e-4),normalize(sunDir.xz+1e-4)))*.5+.5,4.);
 c+=amber*(pow(sd,18.)*.045+pow(sd,110.)*.08)*(1.-night*.5)*sunPower;
 c+=amber*sunSide*exp(-max(0.,dir.y)*7.)*.06*(1.-night*.7)*sunPower*(.35+.65*(1.-cover*.7));
 c*=mix(1.,.80,clamp(rain,0.,1.));
 // The painted far skyline starts right at the horizon. A distance haze that
 // grows toward v=0 lowers its contrast like a real city seen through several
 // kilometres of air, instead of leaving crisp cut-out towers on the skyline.
 float horizonHaze=exp(-max(0.,dir.y)*6.5);
 float dayGlow=.55+.45*clamp(sunPower,0.,1.);
 vec3 hazeTint=mix(mix(mist,amber,.28),vec3(.10,.13,.22),clamp(night,0.,1.)*.85);
 hazeTint=mix(hazeTint,amber,.22*sunSide*clamp(sunPower,0.,1.)*(1.-clamp(night,0.,1.)));
 c=mix(c,hazeTint,skyBand*lowBand*.14*(.55+.45*clamp(sunPower,0.,1.))*(1.-clamp(night,0.,1.)*.55));
 c=mix(c,hazeTint,clamp((.08+.34*clamp(fog,0.,1.))*horizonHaze*dayGlow,0.,.64));
 vec3 fogCol=atmoHaze();
 c=mix(c,fogCol,clamp(fog*.72,0.,.94)*(.28+.72*exp(-abs(d.y)*2.1)));
 c+=vec3(.55,.67,.95)*lightning*.22*(.4+.6*clamp(cloudCover,0.,1.));
 return c;
}
vec3 panorama(vec3 d){return panoramaEx(d,0.);}
vec3 panoramaLite(vec3 d){return panoramaEx(d,1.);}
float shadowTap(vec2 uv,float z){return step(z,texture2D(shadowMap,uv).x);}
float shadowFactor(vec3 p){
 if(shadowStrength<=.001)return 1.;
 vec4 sp=shadowMatrix*vec4(p,1.);
 vec3 s=sp.xyz/sp.w;
 if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z<.002||s.z>.998)return 1.;
 float z=s.z-.0012;
 float sum=shadowTap(s.xy,z)*2.;
 sum+=shadowTap(s.xy+vec2(shadowTexel.x,0.),z);
 sum+=shadowTap(s.xy-vec2(shadowTexel.x,0.),z);
 sum+=shadowTap(s.xy+vec2(0.,shadowTexel.y),z);
 sum+=shadowTap(s.xy-vec2(0.,shadowTexel.y),z);
 if(shadowQuality>.5){
  vec2 dg=shadowTexel*.7071;
  sum+=shadowTap(s.xy+dg,z)+shadowTap(s.xy-dg,z)+shadowTap(s.xy+vec2(dg.x,-dg.y),z)+shadowTap(s.xy+vec2(-dg.x,dg.y),z);
  return mix(1.,sum/10.,shadowStrength);
 }
 return mix(1.,sum/6.,shadowStrength);
}
float pow5(float x){float a=x*x;return a*a*x;}
float hash21(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 aerial(vec3 c,float depth){
 return mix(c,atmoHaze(),1.-exp(-max(0.,depth-16.)*fogDensity));
}
`;
const shellV=`attribute vec3 tint;attribute vec2 coat;
varying vec3 w,n,x,albedo,objectPos,objectN;varying vec2 props;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vec3 o=position;
 #ifdef USE_INSTANCING
 mat3 im=mat3(instanceMatrix);
 vec3 imScale=vec3(length(im[0]),length(im[1]),length(im[2]));
 p=modelMatrix*instanceMatrix*vec4(position,1.);
 // Scaled model axes without the instance rotation or translation. Pattern
 // coordinates built from these stay fixed to the mesh while it scrolls,
 // turns or scales, and local normals select the same axis on every face.
 o=position*imScale;
 objectN=normal;
 n=mat3(modelMatrix)*(im*(normal/(imScale*imScale)));
 #else
 objectN=normal;
 n=mat3(modelMatrix)*normal;
 #endif
 x=position;w=p.xyz;objectPos=o;albedo=tint;props=coat;gl_Position=projectionMatrix*viewMatrix*p;
}`;
const roadsideCode=`
uniform float biome;
bool hasLampPosts(){return biome==0.||biome==1.||biome==5.||biome==8.||biome==11.;}
`;
const shellF=skyCode+roadsideCode+`
uniform vec3 lacquer;uniform sampler2D plate;uniform float braking,glassPass,headlights;
uniform sampler2D carPaint,tireTex,detail;
uniform samplerCube envCube;uniform float envMix;
varying vec3 w,n,x,albedo,objectPos,objectN;varying vec2 props;
void main(){
 vec3 N=normalize(n),V=normalize(cameraPosition-w);if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 float kind=floor(props.y+.5),shine=props.x;
 vec3 pigment=kind==1.?lacquer:albedo;
 if(kind==10.){
  vec3 base=max(pigment,vec3(0.));
  float warm=clamp((base.r-base.b)*2.2,0.,1.);
  vec3 lit=mix(base,mix(base,vec3(1.,.60,.26),.62),warm);
  lit*=mix(.95,1.50,night)*(1.-fog*.15)*(1.-rain*.08);
  float lam=.74+.26*max(0.,dot(normalize(N),normalize(vec3(.25,.78,.57))));
  gl_FragColor=vec4(aerial(lit*lam,-w.z),1.);
  return;
 }
 float sh=1.;
 if(kind!=6.&&kind!=7.&&kind!=8.&&kind!=9.)sh=shadowFactor(w+vec3(0.,.04,0.));
 float light=max(0.,dot(N,sunbeam))*mix(1.,sh,.86)*sunPower;
 float NoV=max(0.,dot(N,V));
 float fres=pow5(1.-NoV);
 // Per-material response. The old shader used one broad "shine" term for
 // concrete, paint, glass and alloy, which made every surface read as wet
 // plastic. metalness drives F0; roughness drives the specular lobe and how
 // much of the environment is picked up.
 float metal=0.,rough=1.;
 if(kind==1.){metal=.55;rough=.24;}
 else if(kind==2.){metal=0.;rough=.07;}
 else if(kind==3.){metal=0.;rough=.88;}
 else if(kind==4.){metal=.25;rough=.56;}
 else if(kind==5.){metal=0.;rough=.92;}
 else if(kind==11.){metal=0.;rough=.90;}
 else if(kind==12.){metal=1.;rough=clamp(.40-.22*shine,.16,.55);}
 else if(kind==13.){metal=.32;rough=clamp(.58-.16*shine,.32,.72);}
 else {metal=shine>.38?.65:0.;rough=clamp(1.-shine*.72,.32,1.);}
 float smoothness=1.-rough;
 float envAmount=.25+.55*smoothness;
 float specPower=mix(14.,360.,pow(smoothness,1.6));
 vec3 F0=mix(vec3(.04),pigment,metal);
 vec3 F=F0+(1.-F0)*fres;
 vec3 env=panoramaLite(normalize(vec3(R.x,max(.0,R.y),-abs(R.z)-.0001)));
 if(envMix>.01&&shine>.16){
  vec3 cd=normalize(vec3(R.x,max(R.y,-.36),R.z));
  vec3 ce=textureLod(envCube,cd,1.55).rgb;
  env=mix(env,mix(ce*.90,env,smoothstep(0.,.46,R.y)),envMix*.72);
 }
 float above=smoothstep(-.035,.035,R.y),edge=smoothstep(-.09,.001,R.y)*(1.-smoothstep(.01,.12,R.y));
 vec3 pavement=vec3(.105,.108,.13)+vec3(.041,.034,.022)*abs(R.y);
 vec3 room=mix(pavement,streetMirror(env,vec3(w.xy,scroll-w.z),R),above);
 // Intersect reflection rays with the roadside, using the same 32 m
 // spacing and 14 m offset as the lamp instances in the driving scene.
 float side=R.x<0.?-1.:1.;
 float ray=max(0.,(7.99-side*w.x)/max(.035,abs(R.x)));
 float rayY=w.y+R.y*ray;
 float fade=(1.-smoothstep(18.,57.,ray))*smoothstep(.0,.25,abs(R.x));
 if(hasLampPosts()){
 float post=abs(mod(scroll-w.z-ray*R.z-14.+16.,32.)-16.);
 float bars=(1.-smoothstep(.025,.09+.022*ray,post))*fade*smoothstep(.0,.18,rayY)*(1.-smoothstep(6.76,7.33,rayY));
 room=mix(room,vec3(.094,.096,.118),bars*.64);
 }
 room+=edge*amber*.10;
 float streak=1.-smoothstep(.03,.11+.012*ray,abs(rayY-((biome==11.||((biome==1.||biome==8.)&&side<0.))?.86:.58)));
 room+=amber*(.15+.16*night)*streak*fade;
 room*=.84;
 float flash=pow(max(0.,dot(R,sunbeam)),97.)*mix(1.,sh,.72);
 float strip=pow(max(0.,dot(R,normalize(vec3(-.65,.66,.24)))),25.);
 vec3 white=vec3(.93,.948,1.);
 float ao=.50+.50*smoothstep(.07,.83,w.y);
 vec3 hemi=mix(vec3(.48,.51,.58),vec3(.21,.27,.40),night)+vec3(.12,.10,.08)*N.y;
 vec3 C=pigment*(1.-metal)*(hemi+.48*light*amber+.06*max(N.x,0.));
 float rim=pow(1.-NoV,3.);
 float sunSpec=pow(max(0.,dot(R,sunbeam)),specPower)*mix(1.,sh,.82)*sunPower;
 if(kind==1.){
 vec3 flakeTex=texture2D(carPaint,vec2(x.x*.83+x.z*.17,x.y*.91+x.z*.23)).rgb;
  vec2 flakeN=flakeTex.rg-.5;
  vec3 Rf=normalize(R+vec3(flakeN.x,flakeN.y,0.)*.058);
  float flake=(flakeTex.r-.5)*.030*fine*(1.-smoothstep(2.,16.,-w.z));
  // Basecoat + metallic layer + clearcoat. F0 stays low at normal incidence
  // and rises toward grazing angles, so the car no longer glows red/white.
  // Real automotive paint is never a pure saturated hue: pull the pigment
  // slightly toward its luminance so the red reads as deep lacquer rather
  // than neon under a clear midday sky.
  vec3 paintBase=mix(pigment,vec3(dot(pigment,vec3(.299,.587,.114))),.10);
  C=paintBase*(hemi*.92+.48*light*amber+.05*max(0.,N.x)+flake)*mix(vec3(1.,.966,.95),vec3(.78,.78,1.05),night);
  C+=F*room*envAmount*.92;
 C+=paintBase*room*metal*(.08+.06*smoothness);
 C+=vec3(.045,.050,.060)*strip;
 C+=vec3(.055,.058,.066)*(1.-smoothstep(0.,.026,abs(R.y-.51)));
  // A real automotive finish is a pigmented metallic basecoat under a
  // neutral, dielectric clearcoat. The basecoat term above is tinted by the
  // pigment; this second lobe reflects the sky, skyline and street with a
  // colourless Fresnel (F0 ~= 0.04), so at grazing angles the roof and deck
  // pick up crisp horizon highlights instead of only a red sheen. The tiny
  // flake-normal offset keeps the reflection from looking mirror-perfect.
  vec3 Rc=normalize(R+vec3(flakeN.x,flakeN.y,0.)*.022);
  float ccFres=.04+.96*fres;
  vec3 ccEnv=panoramaLite(normalize(vec3(Rc.x,max(0.,Rc.y),-abs(Rc.z)-.0001)));
  if(envMix>.01){
   vec3 ce=textureLod(envCube,normalize(vec3(Rc.x,max(Rc.y,-.12),Rc.z)),1.15).rgb;
   ccEnv=mix(ccEnv,ce,envMix*.62);
  }
  ccEnv=mix(room,ccEnv,smoothstep(-.015,.05,Rc.y));
  C+=ccEnv*ccFres*(.36+.30*envMix+.10*envMix*wetness);
  // Rain: a thin water film deepens the basecoat and lifts the clearcoat
  // reflection; model-space beads and vertical run-off trickles stay fixed
  // to the panel while the car moves, catching sky and low-sun glints.
  float wetCar=clamp(wetness+rain*.5,0.,1.);
  if(wetCar>.01){
   float upFace=smoothstep(.30,.72,N.y);
   vec2 panel=vec2(abs(objectN.z)>abs(objectN.x)?x.x:x.z,x.y);
   vec2 grid=mix(panel*vec2(61.,27.),vec2(x.x,x.z)*58.,upFace);
   vec2 bcell=floor(grid),bq=fract(grid)-.5;
   float bh=hash21(bcell+vec2(3.7,9.1));
   vec2 bo=(vec2(hash21(bcell+vec2(1.3,4.9)),hash21(bcell+vec2(6.1,2.3)))-.5)*.48;
   float brad=.18+.14*hash21(bcell+vec2(8.2,5.6));
   float bdist=length(bq-bo);
   float bead=smoothstep(brad,brad-.06,bdist)*step(.70,bh);
   float bcore=smoothstep(brad*.72,brad*.15,bdist)*step(.70,bh);
   float bfade=1.-smoothstep(14.,36.,-w.z);
   float film=texture2D(detail,vec2(panel.x*2.9+panel.y*.06,panel.y*.22)).r;
   float run=smoothstep(.56,.76,film)*(1.-upFace*.85);
   C*=mix(1.,.76,wetCar);
   C+=ccEnv*ccFres*wetCar*(.46+.24*run);
   C+=ccEnv*run*wetCar*bfade*.20;
   C*=1.-bead*wetCar*.36;
   C+=ccEnv*bcore*wetCar*bfade*(.50+.34*ccFres);
   C+=amber*bcore*wetCar*bfade*pow(max(0.,dot(R,sunbeam)),96.)*1.25*sunPower;
   C+=amber*run*wetCar*.06*sunPower;
  }
  float coat=pow(max(0.,dot(Rf,sunbeam)),520.);
  float sparkle=pow(max(0.,dot(Rf,sunbeam)),1050.);
  C+=amber*(flash*.34*sunPower+.24*edge*fres+coat*.36*(.35+.65*fres)+sparkle*flakeTex.r*.30*sunPower+rim*.03*max(0.,dot(N,sunbeam))*sunPower);
  C+=vec3(.018,.022,.030)*(1.-sh)*.32;
 }else if(kind==2.){
  // Laminated glass: dark cabin tint plus a crisp dielectric reflection that
  // samples the dynamic city cube, so panes pick up sky, skyline and street
  // instead of a flat blue sheen. A tiny ripple keeps it from mirror-perfect.
  vec3 Rg=normalize(R+vec3(.012*sin(x.y*23.),.010*sin(x.x*29.),0.));
  vec3 gEnv=panoramaLite(normalize(vec3(Rg.x,max(0.,Rg.y),-abs(Rg.z)-.0001)));
  if(envMix>.01){
   vec3 ce=textureLod(envCube,normalize(vec3(Rg.x,max(Rg.y,-.06),Rg.z)),.65).rgb;
   gEnv=mix(gEnv,ce,envMix*.72);
  }
  gEnv=mix(room,gEnv,smoothstep(-.02,.045,Rg.y));
  float gF=.04+.96*fres;
  C=vec3(.008,.014,.024)*(1.-.45*fres)+gEnv*gF*(1.10+.55*envMix);
  C+=amber*pow(max(0.,dot(Rg,sunbeam)),160.)*.55*sunPower;
  C+=white*.036*(1.-smoothstep(0.,.04,abs(R.y-.32)));
  C+=vec3(.018,.024,.034)*(1.-sh)*.30;
  if(glassPass>.5){gl_FragColor=vec4(aerial(C,-w.z),clamp(.18+fres*.50+shine*.10,.15,.86));return;}
 }else if(kind==11.){
  // Sun-baked sandstone for the pyramid. The low sun sits ahead of the
  // course, so the approach face is a deep ochre silhouette against the
  // sunset while the top deck and far face catch warm gold. A soft camera-side
  // fill keeps the shadow face readable. Big 9 m x 4.5 m masonry blocks,
  // wind bands and a base shadow keep the surface volumetric at a distance;
  // a light haze replaces the heavy aerial fog so the stone still reads as
  // geometry when the pyramid first appears on the horizon.
  vec3 L=normalize(vec3(-.42,.52,-.74)),fillL=normalize(vec3(.55,.25,.8));
  float key=max(0.,dot(N,L)),fill=max(0.,dot(N,fillL));
  // Masonry coordinates come from the scaled model space, not world space:
  // the pyramid, obelisks and ruins scroll toward the camera, so a world-space
  // pattern would crawl across their faces as they move.
  float py=objectPos.y*.22,sy=abs(fract(py)-.5);
  float seamY=smoothstep(.405,.495,sy)*clamp(1.-fwidth(py)*5.,0.,1.);
  // Use the model normal, not the world normal: a square pyramid face sits at
  // 45 degrees, so a world-axis test can flip between its x and z coordinates
  // as the instance yaws along the track and make the blocks jump.
  vec3 oN=normalize(objectN);
  float along=abs(oN.x)>abs(oN.z)?objectPos.z:objectPos.x;
  float pa=along*.11+floor(py)*.5,sa=abs(fract(pa)-.5);
  float seamV=smoothstep(.43,.495,sa)*clamp(1.-fwidth(pa)*5.,0.,1.);
  float block=hash21(floor(vec2(along*.11,py)));
  float band=hash21(vec2(floor(objectPos.y*.105),7.3));
  // Fade per-block tint before individual bricks shrink below a pixel;
  // otherwise distant faces sparkle while the pyramid scrolls past.
  float blockFade=clamp(1.15-max(fwidth(py),fwidth(along*.11))*1.6,0.,1.);
  float joint=(1.-.48*seamY)*(1.-.24*seamV)*(.84+(.18*block+.06*band)*blockFade);
  vec3 sandstone=(albedo*(.44+.58*key+.10*fill)+vec3(.09,.045,.015)*key)*joint;
  float dist=max(0.,-w.z);
  sandstone*=mix(.72,1.,smoothstep(0.,15.,w.y));
  gl_FragColor=vec4(mix(sandstone,mist,1.-exp(-max(0.,dist-90.)*.0009)),1.);return;
 }else if(kind==12.){
  vec3 envA=panoramaLite(normalize(vec3(R.x,max(.02,R.y),-abs(R.z))));
  if(envMix>.01){
   vec3 ca=textureLod(envCube,normalize(vec3(R.x,max(R.y,-.22),R.z)),.55).rgb;
   envA=mix(envA,ca,envMix*.56);
  }
  float lip=pow(max(0.,dot(R,normalize(vec3(-.55,.62,.30)))),46.);
  C=albedo*(.08+.20*max(0.,N.y)+.26*light)+envA*F*(.30+.42*fres)+amber*flash*.30*sunPower;
  C+=amber*(sunSpec*.55+lip*.16)*sunPower;
  C*=mix(1.,.76,1.-sh);
 }else{
  C+=F*room*envAmount;
  C+=pigment*room*metal*(.05+.05*smoothness);
  C+=amber*sunSpec*(.08+.55*metal+.16*shine);
  C+=amber*strip*.10*shine;
  if(kind==3.){
   float ang=atan(x.z,x.y);
   float f3=clamp(1.8-fwidth(ang*112.+sign(x.x)*abs(x.x)*37.),0.,1.);
   C*=.84+.17*cos(ang*112.+sign(x.x)*abs(x.x)*37.)*f3;
   vec3 rub=texture2D(tireTex,vec2(ang/6.28318+.5,x.x*.91)).rgb;
   C*=mix(.66,1.,rub.r);C+=vec3(.030,.027,.024)*smoothstep(.55,.94,rub.g)*f3;
   float sidewall=1.-smoothstep(.025,.075,abs(abs(x.x)-.335));
   C=mix(C,vec3(.046,.043,.040),sidewall*.32*(.5+.5*rub.b));
   C+=vec3(.040,.042,.046)*pow(1.-NoV,4.)*sidewall*(.35+.65*shine);
   C+=vec3(.046)*pow(max(N.y,0.),5.);
  }
  if(kind==4.){float f4=clamp(1.8-max(fwidth((x.z+x.y)*327.),fwidth(x.x*360.)),0.,1.);C*=.89+.11*sin((x.z+x.y)*327.)*cos(x.x*360.)*f4;}
  if(kind==5.){float f5=clamp(1.8-max(fwidth(x.x*80.),fwidth(x.y*83.)),0.,1.);C=vec3(.03,.032,.041)+vec3(.041)*smoothstep(.22,.48,length(fract(vec2(x.x*80.+floor(x.y*83.)*.5,x.y*83.))-.5))*f5;}
  if(kind==6.)C=vec3(1.10,.028+.22*braking,.006+.10*braking)+vec3(.30,.050,.026)*fres*(.35+.65*envAmount);
  if(kind==7.)C=vec3(1.32,.54+.28*braking,.30+.26*braking)+vec3(.34,.15,.08)*fres;
  if(kind==8.)C=vec3(.56+.58*headlights,.64+.58*headlights,.72+.56*headlights)+vec3(.10,.11,.13)*fres;
  if(kind==9.)C=texture2D(plate,vec2(x.x/.44+.5,(x.y-.409)/.119+.5)).rgb*.92;
  if(kind==13.){
   // Roadside painted steel: chipped paint, rust bleeding through the chips,
   // grime collected at the foot of posts and a wet film after rain. The
   // pattern lives in model space so it stays fixed to each rail segment.
   float wearN=texture2D(detail,vec2(x.z*.37+x.y*.19,x.y*.47+x.z*.11)).g;
   float streak=texture2D(detail,vec2(x.z*1.35+x.x*.5,x.y*.09)).r;
   float chip=smoothstep(.70,.86,wearN)*smoothstep(.34,.72,streak);
   float grime=smoothstep(.36,.03,x.y)*(.45+.55*streak);
   C=mix(C,C*.46+vec3(.115,.078,.052),chip*.58);
   C=mix(C,vec3(.105,.092,.078),grime*.36);
   C*=mix(.88,1.07,smoothstep(.2,.9,streak));
   float wet=clamp(wetness+rain*.55,0.,1.);
   C*=mix(1.,.78,wet);
   C+=vec3(.44,.49,.56)*pow(max(0.,dot(N,normalize(sunbeam))),22.)*wet*.30*sunPower;
  }
  C+=amber*rim*.045*max(0.,dot(N,sunbeam))*sh*(1.-shine*.5)*sunPower;
 }
 if(kind<6.)C*=ao;
 C+=vec3(.32,.030,.010)*(.34+braking*.8)*exp(-13.*abs(x.y-.66))*smoothstep(2.,2.2,x.z)*smoothstep(.02,.43,abs(x.x));
 gl_FragColor=vec4(aerial(C,-w.z),1.);
}`;
const screenV=`varying vec2 screenUV;void main(){screenUV=uv;gl_Position=vec4(position.xy,.99999,1.);}`;
const screenF=skyCode+`
varying vec2 screenUV;uniform vec2 pivot;uniform vec2 lens;
void main(){
 vec2 st=(screenUV-pivot)*lens;vec3 d=normalize(vec3(st,-1.));vec3 C=panorama(d);
 vec3 celestial=normalize(sunbeam);float angle=acos(clamp(dot(normalize(d),celestial),-1.,1.));
 float cover=cloudMask(celestial);
 float sunMask=(1.-cover*.72)*mix(.06,1.,smoothstep(0.,.55,sunPower));
 float disc=1.-smoothstep(.022,.026,angle),limb=sqrt(max(0.,1.-pow(angle/.026,2.)));
 vec3 orb=mix(vec3(.95,.72,.44),vec3(.72,.84,1.),night)*(.66+.18*limb);
 float halo=exp(-angle*13.);
 float mie=pow(max(0.,dot(d,celestial)),22.);
 // HDR sun/moon disc: the post pipeline's bloom threshold is ~0.9, so the
 // previous 0.84 peak never produced a highlight halo. Pushing only the disc
 // and its tight corona into HDR gives a photographic sun with warm bloom
 // while ACES rolls the centre off to white.
 C+=mix(amber,vec3(.48,.71,1.),night)*(.12*halo+.09*mie)*sunMask*sunPower;
 C+=orb*disc*(2.55-.50*night)*sunMask*sunPower;
 C+=mix(amber,vec3(.5,.7,1.),night)*pow(max(0.,dot(d,celestial)),4.)*.045*(1.-night*.5)*sunPower;
 C+=mix(amber,vec3(.16,.24,.36),night)*.045*exp(-abs(d.y)*11.)*(1.-smoothstep(-.1,.02,d.y))*mix(.5,1.,sunPower);
 // The water already draws a moon reflection path toward sunbeam, but the sky
 // disc is scaled by sunPower, which falls to .05 at night and leaves the path
 // without a visible source. Draw a cool HDR moon at the same azimuth as that
 // path, lifted above the sunset slot so it clears the skyline, with its own
 // weather gate: clear nights show the disc and corona while rain, storm, and
 // dense fog dissolve it into the cloud deck.
 float moonAz=atan(celestial.x,-celestial.z),moonEl=.165;
 vec3 moonDir=vec3(sin(moonAz)*cos(moonEl),sin(moonEl),-cos(moonAz)*cos(moonEl));
 float moonAng=acos(clamp(dot(d,moonDir),-1.,1.));
 float moonDisc=1.-smoothstep(.022,.026,moonAng),moonLimb=sqrt(max(0.,1.-pow(moonAng/.026,2.)));
 float moonHalo=exp(-moonAng*13.);
 float moonMie=pow(max(0.,dot(d,moonDir)),22.);
 float moon=night*smoothstep(.35,.9,night)*(1.-cover*.88)*(1.-clamp(rain*.9+storm*.7,0.,1.))*(1.-fog*.55);
 vec3 moonCol=mix(vec3(.72,.80,.97),vec3(.90,.94,1.),.45);
 C+=moonCol*(moonDisc*(1.30+.35*moonLimb)+moonHalo*.075+moonMie*.040)*moon;
 if(night>.1&&d.y>.02){
  vec2 sp=vec2(atan(d.x,-d.z)*57.,d.y*87.);
  vec2 cell=floor(sp),f=fract(sp);
  vec2 offset=vec2(hash21(cell+7.3),hash21(cell+19.7));
  float star=smoothstep(.18,.03,length(f-offset));
  float st=step(.994,hash21(cell))*star*smoothstep(.02,.2,d.y);
  st*=1.-moon*(1.-smoothstep(.03,.075,moonAng));
  C+=vec3(.8,.88,1.)*st*night*(.55+.45*hash21(cell+3.1));
 }
 if(d.y<-.08){C=mix(C,atmoHaze()*.55,1.-smoothstep(-.225,-.08,d.y));}
 C=mix(C,atmoHaze(),clamp(fog*.9,0.,.94)*(.25+.75*exp(-abs(d.y)*3.4)));
 C+=vec3(.55,.67,.95)*lightning*.35;
 C*=1.-.13*smoothstep(.25,.72,length(screenUV-.5));
 gl_FragColor=vec4(C,1.);
}`;
const stripV=`attribute vec2 roadCoord;varying vec3 w;varying vec2 street;
void main(){w=position;street=roadCoord;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const stripF=skyCode+roadsideCode+`
varying vec3 w;varying vec2 street;
uniform sampler2D aggregate,detail,roadNormal,roadRough,roadMask,mirrorMap;uniform mat4 mirrorMatrix;uniform float mirrorWeight,homeView,braking,booster,headlights;
uniform vec2 seat;uniform vec3 rear;
uniform samplerCube envCube;uniform float envMix;
// Distance-filtered roughness doubles as band-limited noise for waves and grass.
float bankNoise(vec2 v,float lod){
 return clamp(.5+3.8*(.481-textureLod(detail,v,lod).b),0.,1.);
}
float softLine(float d,float span,float aa){
 float width=max(.002,aa*.5);
 return (1.-smoothstep(span-width,span+width,abs(d)))*min(1.,span/width);
}
float repeatDist(float t,float pitch){return abs(mod(t+.5*pitch,pitch)-.5*pitch);}
float blossomsOn(vec2 p,float px,float amount){
 vec2 cell=p*2.15;
 float h=hash21(floor(cell));
 vec2 q=fract(cell)-.5-.53*(fract(h*vec2(7.43,29.31))-.5);
 q.y+=q.x*(h-.5);q.x*=1.45;
 return smoothstep(1.-amount,1.13-amount,h)*softLine(length(q),.158,px*2.15)*(1.-smoothstep(.11,.47,px));
}
vec3 tide(vec2 p,vec3 eye,float shore,float px){
 bool river=biome==3.||biome==7.;
 float t=worldTime*(river?.48:1.);
 float nearRipples=1.-smoothstep(.14,1.5,px);
 float a=bankNoise(p*vec2(.012,.042)+vec2(.003,-.017)*t,3.3);
 float b=bankNoise(vec2(.038*p.x+.009*p.y,.137*p.y-.021*p.x)+vec2(-.01,.031)*t,3.1);
 float swell=sin(.97*p.y+.49*p.x+3.8*a-t*1.23);
 float swell2=sin(.73*p.y-.62*p.x+2.7*b+t*.83);
 float crest=sin(5.4*p.y-.71*p.x+4.*a+2.*b+1.68*t)*nearRipples;
 float chop=sin(11.3*p.x+3.1*p.y+5.*a-2.2*t)*nearRipples;
 // Two-dimensional wave slope: each wave train keeps its own direction so the
 // reflected sky ripples vertically as well as sliding sideways.
 float slopeX=(a-.5)*.16+.045*swell*.49-.026*swell2*.62+nearRipples*(b-.5)*.12+.032*crest*.93+.020*chop;
 float slopeZ=(a-.5)*.10+.045*swell*.97+.026*swell2*.73+nearRipples*(b-.5)*.08-.032*crest*.71+.012*chop;
 vec3 r=normalize(vec3(-eye.x+slopeX*.33,max(.012,eye.y+slopeX*.12+slopeZ*.42),-abs(eye.z)-.001+slopeZ*.20));
 // Reflect the processed sky, not the raw panorama. The old water path sampled
 // the daylight texture directly, so a rainy overcast sea stayed sunset-pink
 // and a midnight sea kept glowing like noon.
 vec3 mirror=panorama(normalize(vec3(r.x,max(.015,r.y),-abs(r.z)-.001)));
 vec3 deep=vec3(.14,.27,.44),light=vec3(1.,.56,.38);
 if(biome==1.){deep=vec3(.025,.096,.267);light=vec3(.24,.62,1.);}
 if(biome==3.){deep=vec3(.12,.39,.48);light=vec3(1.,.67,.75);}
 if(biome==7.){deep=vec3(.035,.29,.30);light=vec3(.42,.92,.73);}
 if(biome==8.){deep=vec3(.026,.088,.21);light=vec3(.06,.72,.87);}
 // Overcast and rain pull the sea palette toward neutral grey-blue so the
 // diffuse water matches the graded sky instead of staying sunset-warm.
 float overcast=smoothstep(.55,.96,clamp(cloudCover,0.,1.));
 float wetSky=clamp(overcast*.65+rain*.45+storm*.25,0.,1.);
 deep=mix(deep,mix(vec3(.055,.085,.115),vec3(.012,.018,.032),clamp(night,0.,1.)),wetSky*.55);
 light=mix(light,mix(vec3(.32,.37,.44),vec3(.10,.13,.18),clamp(night,0.,1.)),wetSky*.62);
 float broken=clamp(.50+.28*swell+.10*swell2+nearRipples*(b-.5)+.18*crest,0.,1.);
 // Diffuse sky light scales with the weather's sun/moon power. At night the
 // water base drops to a dark navy while the reflected moon path and neon
 // streaks keep their contrast.
 float dayLight=mix(.5,1.,clamp(sunPower,0.,1.))*mix(1.,.43,clamp(night,0.,1.));
 vec3 c=mix(deep,light,(river?.33:.23)*broken)*dayLight;
 c=mix(c,mirror,.17+.22*pow5(1.-eye.y));
 // Shallow-water scattering lifts the shelf near the bank before the foam line.
 c=mix(c,mix(deep,light,.55)*dayLight*1.08,clamp(.30*exp(-max(shore,0.)*1.25),0.,.42));
 vec3 sunDir=normalize(sunbeam);
 float sunPath=exp(-abs(r.x-sunbeam.x)*7.8)*smoothstep(0.,.35,-sunbeam.z);
 float pathPower=max(sunPower,night*.55)*(1.-clamp(rain,0.,1.)*.55)*(1.-clamp(overcast,0.,1.)*.35);
 vec3 pathCol=mix(mix(light,amber,.44),vec3(.62,.74,1.),night*.85);
 float glint=pow(max(0.,dot(r,sunDir)),64.)*smoothstep(.42,.88,broken);
 c+=pathCol*(.050+.52*sunPath)*smoothstep(.45,.97,broken)*pathPower;
 c+=pathCol*glint*.42*pathPower;
 c+=mix(light,vec3(1.),.58)*smoothstep(.78,.99,broken)*(.10+.20*nearRipples)*dayLight;
 if(night>.5){
  float column=r.x*18.+slopeX*1.8;
  float streak=1.-smoothstep(.018,.21,abs(fract(column)-.5));
  vec3 neon=mix(light,biome==8.?vec3(1.,.24,.7):vec3(.75,.57,1.),step(.5,fract(column*.5)));
  c+=neon*streak*(.04+.34*broken*broken);
 }
 // Wind whitecaps grow with rain/storm; two staggered swash lines break the
 // single hard foam edge at the shore.
 float windFoam=.25+.75*clamp(rain+storm*.6+fog*.3,0.,1.);
 float cap=smoothstep(.74,.97,crest*.5+.5+(b-.5)*.55)*smoothstep(.25,.8,swell*.5+.5);
 float foamN=smoothstep(.64,.88,.55*a+.45*b+.16*swell);
 c+=mix(light,vec3(1.),.72)*((cap*.16+foamN*.055)*windFoam*(.35+.65*smoothstep(.15,1.2,shore)))*dayLight;
 float washA=shore-.33-.23*swell-.30*a;
 float washB=shore-.15-.17*swell2-.22*b;
 float lineA=softLine(washA,river?.065:.14,px)*(.12+.26*b);
 float lineB=softLine(washB,river?.045:.085,px)*(.08+.16*a);
 c+=mix(light,vec3(1.),.66)*(lineA+lineB)*(.62+.38*windFoam)*dayLight;
 if(biome==3.)c=mix(c,vec3(1.,.81,.84),blossomsOn(p-vec2(0.,t*.54),px,.17+.40*a)*(1.-smoothstep(1.,9.,shore)));
 return c;
}
vec3 banks(vec2 p,vec3 eye,vec2 fw,float grit,vec3 code){
 float x=abs(p.x),z=p.y,px=max(fw.x,fw.y);
 float shore=-100.;
 if(biome==0.)shore=-p.x-10.;
 if(biome==1.)shore=p.x-10.;
 if(biome==3.)shore=p.x-11.6;
 if(biome==7.)shore=-p.x-11.6;
 if(biome==8.)shore=p.x-12.;
 if(shore>0.)return tide(p,eye,shore,px);
 float a=bankNoise(vec2(.013*p.x+.008*z,.014*z-.006*p.x),4.2);
 float b=bankNoise(vec2(.071*p.x-.021*z,.082*z+.018*p.x),3.2);
 float fleck=clamp(.5+3.*(grit-.5)+1.25*(.48-code.b),0.,1.);
 float detailFade=1.-smoothstep(.35,2.8,px);
 float m=.62*a+.38*mix(.5,b,detailFade);
 vec3 c;
 if(biome==0.){
  c=mix(vec3(.58,.36,.26),vec3(.88,.72,.50),m);
  c*=.75+.25*smoothstep(.0,.85,-shore);
  float tuft=smoothstep(.53,.79,m+.17*fleck)*(1.-smoothstep(.46,1.36,abs(x-9.17)));
  c=mix(c,vec3(.28,.42,.24),tuft*.73);
  if(p.x>0.)c=mix(c,vec3(.55,.356,.30)*(.69+.46*b),smoothstep(10.,12.3,x));
 }else if(biome==2.){
  float bed=.119*p.x+.038*z+.48*a+.14*b;
  float strata=abs(fract(bed)-.5);
  c=mix(vec3(.45,.21,.15),vec3(.88,.56,.29),.65*m+.35*smoothstep(.04,.31,strata));
  c+=vec3(.17,.119,.063)*softLine(strata-.21,.039,.09*px)*detailFade;
  c*=.89+.11*sin(32.*bed+2.*fleck)*detailFade;
 }else if(biome==3.){
  c=mix(vec3(.135,.314,.223),vec3(.689,.769,.382),m);
  float drift=smoothstep(.42,.87,.55*b+.45*fleck+.19*a);
  c=mix(c,vec3(.96,.529,.618),drift*(.15+.51*(1.-smoothstep(1.,4.,abs(x-10.)))));
  c=mix(c,vec3(1.,.849,.878),blossomsOn(p,px,.38+.54*a));
 }else if(biome==4.){
  float field=smoothstep(.29,.49,.55+.27*sin(.079*z+.17*p.x)+.35*(a-.5)+.23*(b-.5));
  float row=repeatDist(x+.11*z+.36*a,3.32);
  field*=smoothstep(9.,13.,x)*(.56+.44*smoothstep(.1,.38,row));
  c=mix(vec3(.104,.372,.162),vec3(.625,.802,.256),m);
  c=mix(c,mix(vec3(.77,.622,.072),vec3(1.,.939,.36),fleck),field*(.68+.31*b));
 }else if(biome==5.){
  c=mix(vec3(.245,.286,.36),vec3(.446,.495,.56),m);
  float dash=softLine(x-16.,.23,fw.x)*softLine(repeatDist(z,21.),5.8,fw.y);
  float bars=softLine(abs(x-16.)-3.2,.72,fw.x)*softLine(repeatDist(z,58.),2.8,fw.y);
  float border=softLine(abs(x-16.)-6.55,.12,fw.x);
  c=mix(c,vec3(.82,.86,.86),max(max(dash,bars),border)*.84);
  c+=vec3(.92,.54,.1)*softLine(x-8.81,.089,fw.x);
  vec3 cloud=mix(vec3(.50,.62,.82),vec3(.86,.90,.90),smoothstep(.14,.79,m));
  c=mix(c,cloud,smoothstep(23.,27.,x+1.6*a));
 }else if(biome==6.){
  float wind=sin(.63*p.x+.26*z+5.7*a+1.13*b);
  c=mix(vec3(.42,.60,.80),vec3(.88,.93,.96),smoothstep(.08,.88,m+.16*wind));
  c+=vec3(.113)*smoothstep(.75,.97,fleck)*detailFade;
 }else if(biome==9.||biome==10.){
  vec2 rock=vec2(.112*p.x+.057*z,.14*z-.073*p.x)+vec2(.52*a+.12*b,.34*b-.29*a);
  vec2 cracks=abs(fract(rock)-.5);
  float d=min(min(cracks.x,cracks.y),abs(fract(rock.x+.71*rock.y)-.5)*1.62);
  float rim=1.-smoothstep(.0,.128,d);
  float core=softLine(d,.025,.116*px);
  if(biome==9.){
   float heat=.62+.29*a+.09*sin(.74*worldTime+6.*b);
   c=mix(vec3(.105,.056,.112),vec3(.324,.126,.133),m);
   c+=(vec3(.79,.125,.018)*rim+vec3(.614,.504,.073)*core)*heat;
  }else{
   c=mix(vec3(.079,.194,.395),vec3(.238,.699,.806),m);
   c+=vec3(.188,.332,.306)*rim+vec3(.41,.404,.385)*core;
   c+=vec3(.064,.23,.159)*smoothstep(.18,.98,sin(.214*p.x+.092*z+.19*worldTime+3.*a));
  }
 }else if(biome==12.){
  // Open desert around the pyramid: long wind-blown dunes, a warm crest and
  // fine ripples for altitude. Keep it much larger in scale than the road-side
  // kerbs so the high glide path reads as a desert, not a floating city tile.
  float dune=sin(.021*p.x+.017*z+.85*sin(.038*z+.7*a)+.6*b);
  float crest=smoothstep(-.2,.78,dune);
  float ripple=sin(.46*p.x+.71*z+1.9*a+.8*b);
  c=mix(vec3(.40,.22,.14),vec3(.86,.59,.30),.42*m+.37*crest+.21*smoothstep(.2,.8,b));
  c+=vec3(.136,.075,.032)*detailFade*softLine(fract(.165*p.x+.118*z+.42*a)-.5,.06,.12*px);
  c*=.94+.08*ripple*detailFade;
 }else{
  vec2 size=biome==7.?vec2(.585,1.22):vec2(2.51,4.82);
  vec2 tile=vec2(x,z)/size;
  tile.y+=.5*mod(floor(tile.x),2.);
  vec2 seam=abs(fract(tile)-.5)*size;
  float joint=max(softLine(seam.x,.024,fw.x),softLine(seam.y,.026,fw.y));
  float slab=hash21(floor(tile+.5));
  c=mix(vec3(.083,.115,.203),vec3(.253,.332,.467),m);
  if(biome==7.){
   c=mix(vec3(.237,.336,.306),vec3(.638,.652,.527),m);
   c=mix(c,vec3(.148,.363,.168),smoothstep(.49,.85,b*.54+a*.37+.34*joint));
  }else if(biome==8.){
   float stripeZone=1.-smoothstep(.38,.43,abs(x-(p.x>0.?11.14:9.34)));
   float caution=softLine(repeatDist(z+.87*x,1.62),.371,px);
   c=mix(c,mix(vec3(.031,.056,.10),vec3(.86,.52,.10),caution),stripeZone*.89);
   c+=mix(vec3(.025,.26,.34),vec3(.36,.029,.29),a)*b;
  }else if(biome==11.){
   c*=vec3(.95,.52,1.03);
   c+=mix(vec3(.24,.825,.974),vec3(.97,.178,.745),step(0.,p.x))*(softLine(repeatDist(x-9.,4.8),.071,fw.x)+.19*joint);
  }else c+=vec3(.039,.29,.498)*softLine(x-9.54,.067,fw.x);
  c*=.935+.13*slab-.29*joint;
 }
 // Sand, grass and rock share the sky's diffuse daylight. Without this the
 // roadside stayed sun-bright under rain and at midnight while the sky itself
 // was overcast or dark.
 c*=mix(.5,1.,clamp(sunPower,0.,1.))*mix(1.,.43,clamp(night,0.,1.));
 c=mix(c,c*vec3(.74,.80,.90),clamp(rain*.55+storm*.25,0.,.55));
 c*=.68+.32*smoothstep(7.66,8.76,x);
 c*=1.+(fleck-.5)*(biome==6.?.10:.246)*detailFade;
 c*=.65+.35*smoothstep(0.,.26,-shore);
 if(hasLampPosts()){
  float dz=repeatDist(z-14.,32.);
  c+=amber*(.07+.18*night)*max(0.,1.-abs(x-8.1)*.24)*max(0.,1.-dz*.19);
 }
 return c;
}
float stripe(float a,float span){float width=max(.001,fwidth(a));return 1.-smoothstep(span-width*.5,span+width*.5,abs(a));}
void main(){
 vec2 local=vec2(street.x,street.y+scroll);vec2 uv=vec2(local.x/14.+.5,local.y/14.);
 float farZ=max(0.,street.y);float lateral=abs(street.x);
 vec3 view=normalize(cameraPosition-w);
 float grit=texture2D(aggregate,uv).r;
 // A second aggregate lookup at a rotated, incommensurate scale breaks the
 // 14 m tiling that showed up as repeated diagonal streaks down the lanes.
 float grit2=texture2D(aggregate,mat2(.83,-.56,.56,.83)*(local/vec2(19.,23.))+vec2(.31,.63)).r;
 vec3 code=texture2D(detail,uv).rgb;
 vec2 footprintXZ=fwidth(local);
 if(lateral>7.66){
  vec3 terrain=banks(local,view,footprintXZ,grit,code);
  // Concrete kerb cap between the asphalt and the pavement. The shoulder used
  // to keep the biome's sand/grass colour right up to the road edge, so the
  // 8 cm kerb read as a painted stripe. Give it weathered concrete, expansion
  // joints, chipped corners, grime at the foot and a wet darkening in rain.
  float kerbK=1.-smoothstep(7.70,7.86,lateral);
  if(kerbK>.001){
   float seam=softLine(repeatDist(local.y,2.4),.018,footprintXZ.y);
   float chip=smoothstep(.62,.82,texture2D(detail,vec2(local.x*.9,local.y*.47)).r);
   float stain=smoothstep(.42,.78,texture2D(detail,vec2(local.x*.31+.2,local.y*.19)).g);
   vec3 kerb=mix(vec3(.30,.295,.285),vec3(.44,.43,.41),stain);
   kerb*=mix(.76,1.,smoothstep(.0,.09,w.y));
   kerb=mix(kerb,vec3(.115,.105,.09),chip*.55);
   kerb*=1.-.42*seam;
   kerb*=mix(1.,.66,clamp(wetness+rain*.4,0.,1.));
   kerb*=mix(.5,1.,clamp(sunPower,0.,1.))*mix(1.,.36,clamp(night,0.,1.));
   kerb=mix(kerb,kerb*vec3(.74,.80,.90),clamp(rain*.55+storm*.25,0.,.55));
   terrain=mix(terrain,kerb,kerbK*.92);
  }
  gl_FragColor=vec4(aerial(terrain,farZ),1.);return;
 }
 vec2 nuv=uv*vec2(2.7,2.7);
 vec3 rn=texture2D(roadNormal,nuv).rgb;
 float rgh=texture2D(roadRough,nuv).g;
 float rmask=texture2D(roadMask,nuv).r;
 float rainWet=clamp(wetness,0.,1.);
 float wetBase=(1.-code.b)*(1.-sand*.78);
 float wet=max(wetBase*.55,rainWet*(.68+.32*rain));
 float puddle=clamp(smoothstep(.45-.16*rainWet,.76-.14*rainWet,wet)*(.55+.35*rmask)*(.12+.88*rainWet),0.,1.);
 // Standing water collects in the low parts of the road rather than forming
 // an even glossy coat across every lane. Use the large puddle channel of the
 // generated mask for the mirror patches; the rest stays damp and rough.
 float small=texture2D(aggregate,uv*vec2(2.87,2.93)).x;
 // Break the mirror puddles with the rough aggregate channel so their rims
 // are ragged and slightly mottled instead of smooth painted blobs.
 float standing=smoothstep(.48,.70,rmask*.74+rgh*.16+small*.10)*smoothstep(.30,.64,rainWet);
 // Slow, non-repeating macro field (rotated) drives resurfaced patches, oil
 // stains and kerb dust so the long carriageway never repeats one tile.
 float macro=texture2D(roadMask,mat2(.87,-.49,.49,.87)*uv*vec2(.13,.17)+vec2(.41,.23)).g;
 float grains=clamp((.60*grit+.16*grit2+.24*small)*.78+rgh*.22,0.,1.);
 vec2 bump=(code.rg-.502)*.34+(rn.rg-.5)*.46*(.55+.45*rgh);
 if(puddle>.01){
  float rip=sin(local.y*3.3+worldTime*3.1+local.x*1.7)*sin(local.x*4.9-worldTime*2.6);
  bump+=vec2(rip,rip*.72)*.026*puddle*(1.+rain*.55);
 }
 // Raindrop rings in standing water and puddles. Each cell owns one drop
 // with its own phase, centre and expanding ring; the perturbation moves the
 // mirror reflection instead of painting bright rings on the surface.
 float ripple=0.,rippleMask=0.;
 if(rainWet>.04){
  float ringMask=smoothstep(.02,.20,max(puddle,standing*.85))*smoothstep(.05,.5,rainWet);
  if(ringMask>.002){
   rippleMask=ringMask;
   vec2 rp=local*vec2(1.75,1.9);
   for(int k=0;k<2;k++){
    float kk=k==0?0.:1.;
    vec2 q=rp+vec2(kk*13.7,kk*7.9);
    vec2 cell=floor(q),f=fract(q)-.5;
    float h=hash21(cell+vec2(2.3,7.1)+kk);
    vec2 ctr=(vec2(hash21(cell+4.1+kk),hash21(cell+9.3+kk))-.5)*.46;
    vec2 dv=f-ctr;float rad=length(dv);
    float ph=fract(worldTime*(.85+.55*h)+h*5.3);
    float rw=ph*.40;
    float ring=sin((rad-rw)*46.)*exp(-abs(rad-rw)*17.)*smoothstep(0.,.09,rw)*(1.-ph)*(1.-ph);
    bump+=dv/max(.001,rad)*ring*.13*ringMask;
    ripple+=ring;
   }
  }
 }
 vec3 N=normalize(vec3(bump.x,1.,bump.y));
 vec3 R=reflect(-view,N);
 float incidence=1.-max(0.,dot(view,N));
 float wheel=abs(mod(local.x+2.195,4.39)-2.195);
 float lanes=1.-.184*(1.-smoothstep(.14,.61,abs(wheel-.91)));
 float track=1.-smoothstep(.14,.58,abs(wheel-.91));
 vec3 mineral=mix(vec3(.178,.176,.188),vec3(.130,.145,.18),night);
 mineral*=mix(.62,1.,clamp(sunPower,0.,1.));
 vec3 C=mineral*max(.08,1.+(grains-.51)*3.3)*lanes;
 C*=.9+.12*min(1.,lateral/5.);
 float wear=texture2D(aggregate,mat2(.78,-.63,.63,.78)*uv*vec2(.31,.27)+vec2(.17,.31)).g;
 C*=mix(.80,1.18,wear);
 // Large-scale tonal patches reuse the already-fetched detail and macro
 // channels instead of a third detail lookup on every road fragment.
 float patchy=mix(code.r,macro,.55);
 C*=mix(.88,1.12,patchy);
 // Freshly resurfaced panels read darker and smoother than old sun-bleached
 // asphalt; the rotated macro field keeps the edges organic.
 float resurface=smoothstep(.60,.80,macro);
 C=mix(C,C*.83+vec3(.007,.008,.010),resurface*.55);
 float crack=smoothstep(.9,.985,texture2D(detail,uv*vec2(1.15,.19)+vec2(.4,.2)).g)*smoothstep(.35,.7,grains);
 C*=1.-crack*.32;
 // Longitudinal paving seams and an occasional darker resurfaced strip are
 // the large-scale structure a real road has between its aggregate grains.
 float seamZ=repeatDist(local.y-7.+.035*(grit-.5),12.);
 float tarSeam=softLine(seamZ,.022,footprintXZ.y)*(.45+.55*smoothstep(.30,.70,grit));
 C*=1.-tarSeam*.34;
 vec2 panel=local/vec2(5.6,9.3);
 float panelH=hash21(floor(panel)+vec2(3.1,7.7));
 vec2 panelQ=abs(fract(panel)-.5);
 float panelMask=step(.86,panelH)*(1.-smoothstep(.475,.5,max(panelQ.x,panelQ.y)));
 C*=1.-panelMask*.12;
 // Rubber laid down by racing tyres and a scuffed, dirty shoulder.
 float rubberBand=exp(-abs(abs(wheel-.91)-.15)*19.)*smoothstep(.38,.72,wear);
 C*=1.-rubberBand*.15*(1.-wet*.35);
 float shoulder=1.-smoothstep(6.25,7.58,lateral);
 C*=mix(.83,1.,shoulder);C+=vec3(.055,.047,.038)*smoothstep(6.35,7.5,lateral)*(.35+grains*.5);
 // Wind-blown grit and brake dust gather along the kerb and thin out into the
 // lane, with the macro field deciding where the deposit is heaviest.
 float edgeDust=smoothstep(5.05,7.42,lateral)*(.30+.70*macro)*(1.-.55*wet);
 C=mix(C,mix(vec3(.31,.28,.24),vec3(.075,.082,.10),night)*(.58+.42*grains),edgeDust*.19);
 // Sparse oil / coolant stains: darker and a little glossier than worn asphalt.
 float oil=smoothstep(.64,.82,macro)*smoothstep(.30,.62,small)*(1.-.5*wet)*smoothstep(1.,3.,lateral)*(1.-smoothstep(6.2,7.3,lateral));
 C*=1.-oil*.30;
 C*=mix(1.,.68,rainWet*.78);
 vec3 refl=panoramaLite(normalize(vec3(R.x,R.y*.87,-abs(R.z))));
 refl=streetMirror(refl,vec3(local.x,0.,local.y),R);
 // Reflected road-plane pixel -> live mirrored-scene capture. Fade with optical
 // distance and let local water roughness govern how much detail survives.
 vec4 mirrorClip=mirrorMatrix*vec4(w.x,-w.y,w.z,1.);
 vec2 mirrorUV=mirrorClip.xy/max(.0001,mirrorClip.w)*.5+.5;
 float mirrorInside=step(.0001,mirrorClip.w)*step(.002,mirrorUV.x)*step(mirrorUV.x,.998)*step(.002,mirrorUV.y)*step(mirrorUV.y,.998);
 vec4 live=texture2D(mirrorMap,clamp(mirrorUV,vec2(.002),vec2(.998)));
 float liveAmount=mirrorWeight*wet*mirrorInside*live.a*(1.-smoothstep(95.,245.,farZ))*(.52+.48*puddle);
 refl=mix(refl,live.rgb,clamp(liveAmount,0.,.82));
 if(envMix>.01){
  vec3 cr=textureLod(envCube,normalize(vec3(R.x,max(R.y,-.22),R.z)),2.3).rgb;
  float nearFade=1.-smoothstep(18.,72.,farZ);
  refl=mix(refl,cr,envMix*.56*nearFade*(.30+.70*wet));
 }
 // Overcast rain reflects a broad grey sky, not the saturated sunset dome.
 float reflLuma=dot(refl,vec3(.2126,.7152,.0722));
 refl=mix(refl,reflLuma*vec3(.84,.89,.98),clamp(rain,0.,1.)*.64);
 // Intersect the sun ray with the building row. Feather the edge of the
 // shadow, suppress sun glints there and leave skylight in the shadows.
 float raySide=sunbeam.x<0.?-1.:1.;
 float reach=(12.6-raySide*local.x)/max(.035,abs(sunbeam.x));
 float sunZ=local.y-sunbeam.z*reach;
 vec4 blocker=frontage(sunZ,raySide);
 float occluded=blocker.a*smoothstep(-1.8,2.,blocker.r*63.75-sunbeam.y*reach)*smoothstep(.035,.085,abs(sunbeam.x))*(1.-night);
 float sh=shadowFactor(vec3(w.x,.025,w.z));
 float sunVis=mix(1.,sh,.88);
 float spec=pow(max(0.,dot(R,sunbeam)),mix(24.,72.,wet)+10.*track*(1.-wet))*(1.-occluded*.96)*sunVis;
 float halo=pow(max(0.,dot(R,sunbeam)),14.);
 float fx=(.26+.74*wet)*(1.-.61*sand);
 C+=refl*(.045+.20*pow5(incidence)+.48*puddle)*(.30+fx)*(1.+.40*rainWet);
 C+=refl*standing*(.06+.18*pow5(incidence))*(.35+fx)*(1.+.40*rainWet);
 // Ring crests catch the overcast sky and lamp light directly so the drops
 // still read on dark asphalt where the mirror reflection is faint.
 C+=vec3(.52,.64,.80)*ripple*rippleMask*(.095+.28*night)*(.32+.68*puddle)*(1.-.30*fog);
 // Tyres polish two bands per lane: slightly glossier, with a longer sun lobe.
 C+=refl*track*(.014+.055*pow5(incidence))*(1.-.55*wet)*(.40+.60*grains)*(.55+.45*wear);
 C+=amber*(.045*halo+spec*(.20+wet*.32))*(.25+grains)*(.78+.22*lanes)*sunPower;
 // Tiny aggregate facets glint in low sun; fade them out before they alias.
 float glint=pow(max(0.,dot(R,sunbeam)),180.)*smoothstep(.70,.92,small)*sunVis*(1.-smoothstep(16.,60.,farZ));
 C+=amber*glint*.16*(1.-wet*.6)*(.5+.5*grit2)*sunPower;
 float streak=exp(-abs((R.x-sunbeam.x)*6.4))*(1.-smoothstep(.18,.64,R.y));
 C+=amber*streak*max(0.,(.17+wet*.11)*(1.23-grains))*mix(1.,sh,.85)*sunPower;
 if(hasLampPosts()){
 float lampLane=exp(-1.28*abs(lateral-5.68+bump.x*3.));
 C+=mix(vec3(1.,.52,.15),vec3(.14,.7,1.),night)*lampLane*wet*.21*(.2+.8*smoothstep(-.35,.7,sin(.195*local.y+street.x*.144)));
  // Analytical mirror reflections of the actual lamp row. The reflection
  // point of a 6.5 m lamp sits near the eye; wet asphalt stretches it into a
  // vertical streak toward the viewer. Pick the nearest real lamp (32 m row)
  // in mirrored space so the glint tracks the visible light source.
  float eyeZ=scroll+cameraPosition.z;
  float tLamp=clamp(cameraPosition.y/(cameraPosition.y+6.5),.04,.55);
  float rawLampZ=eyeZ+(local.y-eyeZ)/tLamp;
  float zLamp=14.+floor((rawLampZ-14.)/32.+.5)*32.;
  float zRefl=eyeZ+tLamp*(zLamp-eyeZ);
  float lampGlow=0.;
  for(int k=0;k<2;k++){
   float sx=k==0?-1.:1.;
   float xRefl=mix(cameraPosition.x,sx*8.1,tLamp);
   float dx=local.x-xRefl;
   lampGlow+=exp(-dx*dx*1.45)*exp(-abs(local.y-zRefl)*.42);
  }
  C+=amber*lampGlow*(.03+.17*wet)*(.25+.75*night)*(.55+.45*standing);
  // A real lamp also spills a soft pool of light onto the carriageway between
  // posts. It is what makes a night road readable without flattening all of
  // the asphalt to one grey level.
  float lampZ=repeatDist(local.y-14.,32.);
  float lampPool=exp(-lampZ*lampZ*.026)*exp(-pow(lateral-6.05,2.)*.052);
  C+=amber*lampPool*(.020+.115*night)*(.45+.55*grains)*(1.-.22*wet);
 }
 float edge=max(stripe(lateral-6.26,.085),stripe(lateral-6.504,.027));
 float dash=stripe(lateral-2.19,.081)*stripe(mod(local.y,8.)-3.,1.82);
 float finishMark=step(abs(local.y-seat.y),.8)*step(lateral,6.45);
 float black=mod(floor(local.x*2.)+floor((local.y-seat.y)*2.),2.);
 // Lane paint erodes unevenly: worn patches and chipped edges expose asphalt
 // instead of a clean, freshly stencilled stripe.
 float paintWear=clamp(.58+.42*smoothstep(.26,.62,wear)-.42*smoothstep(.52,.82,grit2)+.22*(small-.5)-.16*macro,0.,1.);
 float paint=max(edge,dash)*smoothstep(.09,.33,grit)*paintWear;
 C=mix(C,mix(vec3(.86,.838,.77),vec3(.48,.54,.63),night)*(.45+.67*grains)+amber*spec*.12,paint*.91);
 C=mix(C,mix(vec3(.050),vec3(.82),black)*(1.-.42*night),finishMark);
 if(lateral>6.68){
  float band=step(.5,fract((local.y+.35)*.183));
  vec3 strip=mix(mix(vec3(.72,.115,.066),vec3(.04,.36,.50),night),vec3(.78,.78,.77),band)*(1.-.35*night);
  C=mix(C,strip*(.57+grains*.58),.84*step(lateral,7.12));
  C*=.72+.28*(1.-smoothstep(6.8,7.39,lateral));
  if(lateral>7.15)C=vec3(.21,.209,.207)*(.57+grains*.69);
 }
 // Soft contact shadow under the guardrail beam and dirt packed against the
 // kerb foot: the rail sits on the asphalt instead of floating above it.
 float railFoot=exp(-pow((lateral-7.46)*9.5,2.));
 C*=1.-.30*railFoot*(.55+.45*(1.-night));
 C=mix(C,vec3(.115,.10,.085),smoothstep(7.42,7.66,lateral)*.26*(.4+.6*grit));
 C*=mix(vec3(1.),vec3(.59,.653,.75),occluded);
 C*=mix(vec3(1.),vec3(.72,.77,.88),(1.-sh)*.85);
 // Directional shadows from the lamp standards and canopy bases.
 if(hasLampPosts()){
 float sgn=sign(local.x);
 float shadowZ=mod(local.y-14.+16.,32.)-16.;
 float lampFoot=abs(lateral-7.99+sgn*sunbeam.x*max(0.,-shadowZ));
 C*=1.-.32*(1.-night)*(1.-smoothstep(.04,.18,lampFoot))*(1.-smoothstep(-.35,.25,shadowZ));
 }
 // Contact occlusion and red reflections from the two rear lamps.
 vec2 rel=w.xz-rear.xz;
 vec2 axis=vec2(cos(rear.y),-sin(rear.y));
 vec2 q=vec2(dot(rel,axis),dot(rel,vec2(-axis.y,axis.x)));
 // Sharper tyre contact patches and a softer, directional shadow at sunset.
 // Low-beam pools from the hero's two projector lamps. The shader receives
 // the car in road space, so beams follow curves and wetness without a Three
 // SpotLight pass and cost only a few ALU instructions per road pixel.
 if(headlights>.001&&q.y<-.5){
  float ahead=max(0.,-q.y-.5);
  float beamX=abs(abs(q.x)-(.64+ahead*.13));
  float pool=exp(-beamX*beamX*2.4)*exp(-ahead*.072)*smoothstep(0.,1.1,ahead)*(1.-smoothstep(24.,40.,ahead));
  float hot=exp(-beamX*beamX*17.)*exp(-ahead*.105)*smoothstep(0.,.55,ahead)*(1.-smoothstep(9.,19.,ahead));
  C+=vec3(1.,.88,.68)*headlights*(pool*.48+hot*.34)*(.38+.62*wet)*(.72+grains*.48);
 }
 float contact=1.-smoothstep(.03,.68,length(max(abs(q)-vec2(.91,2.04),vec2(0.))));
 if(abs(q.x)<4. && abs(q.y)<6.){
  vec2 localSun=vec2(dot(sunbeam.xz,axis),dot(sunbeam.xz,vec2(-axis.y,axis.x)));
  vec2 offset=-localSun*clamp(.31/max(sunbeam.y,.07),.35,2.6);
  float along=clamp(dot(q,offset)/max(.01,dot(offset,offset)),0.,1.);
  vec2 under=max(abs(q-offset*along)-vec2(.86,1.97),vec2(0.));
  float shadeCast=1.-smoothstep(.01,.24+along*.64,length(under));
  vec2 footprint=abs(abs(q)-vec2(mix(.838,.892,step(0.,q.y)),1.37));
  float tyre=1.-smoothstep(.01,.17,length(max(footprint-vec2(.166,.142),vec2(0.))));
  C*=1.-max((.32-.25*night)*shadeCast,max(.68*contact,.86*tyre));
 }
 float ghost=exp(-max(0.,q.y-2.35)*.96)*smoothstep(1.98,2.4,q.y);
 float lens=exp(-abs(abs(q.x+bump.x*.67)-.673)*6.7)*ghost;
 C+=vec3(1.,.035,.011)*(.96-grains*.57)*lens*(.52+.80*braking)*(.67+wet);
 C+=vec3(.0,.50,.97)*booster*lens*.86;
 if(fast>.005&&q.y>1.86&&q.y<6.5){
  float d=q.y-2.17;
  float streakX=abs(abs(q.x+.10*bump.x)-(.67+.038*d));
  float spill=exp(-streakX*max(2.,5.-d))*smoothstep(-.31,.26,d)*(1.-smoothstep(.55,3.55,d));
  C+=vec3(.018,.48,1.)*spill*fast*(.75+wet*.34+code.g*.22);
 }
 gl_FragColor=vec4(aerial(C,farZ),1.);
}`;
