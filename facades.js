// Per-instance dimensions keep windows, masonry joints and interior lighting at world scale.
const cityV=`
attribute vec3 tint;attribute vec2 coat;
uniform float scroll;
varying vec3 wp,normalW,building,shadeTint;
varying vec2 params,st;
varying float address;
varying vec3 face;
void main(){
 mat3 m=mat3(instanceMatrix);
 vec3 scale=vec3(length(m[0]),length(m[1]),length(m[2]));
 normalW=normalize(m*(normal/(scale*scale)));
 wp=(instanceMatrix*vec4(position,1.)).xyz;
 building=position*vec3(scale.x,scale.y>3.?scale.y:1.,scale.z);
  face=normal;
 address=floor((scroll-instanceMatrix[3].z)*.25+.5);
 shadeTint=tint;params=coat;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const cityF=skyCode+`
uniform vec3 stone,glaze,chalk,slate,neon;
uniform sampler2D shopLetters,aggregate;
uniform samplerCube envCube;uniform float envMix;
uniform float snowCap;
varying vec3 wp,normalW,building,shadeTint;
varying vec2 params,st;
varying float address;
varying vec3 face;
float edgeAA(float v,float x,float aa){return smoothstep(x-aa,x+aa,v);}
void main(){
 vec3 N=normalize(normalW),V=normalize(cameraPosition-wp);
 if(dot(N,V)<0.)N=-N;
 float id=floor(params.y+.5),sw=params.x;
 vec3 material=sw<.5?stone:sw<1.5?glaze:sw<2.5?chalk:sw<3.5?slate:neon;
 float depth=-wp.z;
 vec2 f=vec2(abs(face.x)>.68?building.z:building.x,building.y);
 float direct=max(0.,dot(N,normalize(vec3(sunbeam.x+.36,.45,-.82))));
 float sh=shadowFactor(wp+vec3(0.,.08,0.));
 float side=abs(N.x);
 float exposure=.34+.20*side+.13*N.y+.10*max(0.,N.x);
 vec3 ambient=mix(vec3(.40,.47,.60)*mix(.55,1.,clamp(sunPower,0.,1.)),vec3(.17,.23,.41),night);
 ambient=mix(ambient,ambient*vec3(.80,.87,.98),clamp(rain*.6+storm*.25,0.,.7));
 vec3 lighting=ambient*exposure+.62*direct*amber*(1.-night)*mix(1.,sh,.86)*sunPower+vec3(.028,.016,.009)*(1.-night);
 lighting+=vec3(.032,.026,.036)*(1.-sh)*(1.-night);
 float grainTex=texture2D(aggregate,f*.18).r;
 // Vertically stretched noise for run-off streaks down concrete and window sills.
 float streak=texture2D(aggregate,vec2(f.x*.41,f.y*.030)+vec2(.23,.11)).g;
 float grain=.91+grainTex*.18;
 // Masonry is rough and dielectric; curtain-wall glass is smooth and slightly
 // metallic; enamel signage keeps a small metal component.
 float matRough=id==8.?.12:(id==1.||id==2.||id==3.?.18:.82);
 float matMetal=id>=10.?.35:0.;
 float matFres=pow5(1.-max(0.,dot(N,V)));
 float ao=.56+.44*smoothstep(.15,3.7,wp.y);
 vec3 C=material*shadeTint*lighting*grain;
 C*=mix(vec3(1.),vec3(.82,.85,.94),(1.-sh)*(1.-night)*.7);
 if(id==0.&&abs(N.y)<.7){
  // Cast concrete and stone: formwork panel joints, large mottling, and rain
  // run-off streaks that darken toward the pavement. Fade the joints out once
  // they approach a pixel so distant walls stay clean instead of shimmering.
  vec2 jf=vec2(f.x/2.62,f.y/3.18);
  vec2 jed=min(fract(jf),1.-fract(jf));
  float jaa=clamp(fwidth(jf.x)+fwidth(jf.y),.001,.10);
  float jfade=1.-smoothstep(.10,.42,max(fwidth(jf.x),fwidth(jf.y)));
  float joint=max(1.-smoothstep(.006,.018+jaa,jed.x),1.-smoothstep(.006,.018+jaa,jed.y))*jfade;
  C*=1.-joint*.22;
  C*=mix(.87,1.09,grainTex);
  float run=smoothstep(.42,.78,streak);
  C*=mix(1.,.80+.12*streak,run*.75);
  float base=1.-smoothstep(.08,1.55,wp.y);
  C*=1.-base*(.15+.20*run);
 }
 float rim=pow(1.-max(0.,dot(N,V)),3.);
 C+=amber*rim*.030*max(0.,dot(N,sunbeam))*sh*(1.-night)*sunPower;
 C+=amber*matFres*.020*(1.-matRough)*(.4+.6*matMetal)*sunPower;
 if(id==1.||id==2.||id==3.){
  // Each cell is a separate room with a metal reveal, a recessed pane,
  // a parallax-shifted back wall, curtains, and a lit or unlit interior.
  bool hotel=id==2.,shop=id==3.;
  float floorH=shop?3.7:3.18;
  vec2 m=vec2(f.x/(shop?2.62:hotel?3.35:1.68),(f.y-(shop?.18:4.))/floorH);
  vec2 cell=floor(m),q=fract(m),aa=clamp(.67*fwidth(m),vec2(.001),vec2(.24));
  float r=hash21(cell+vec2(address*17.,4.7));
  vec2 border=min(q,1.-q);
  vec2 reveal=hotel?vec2(.124,.138):shop?vec2(.018,.078):vec2(.024,.083);
  float pane=edgeAA(border.x,reveal.x,aa.x)*edgeAA(border.y,reveal.y,aa.y);
  float frame=edgeAA(border.x,reveal.x-.019,aa.x)*edgeAA(border.y,reveal.y-.013,aa.y);
  float mullion=1.-edgeAA(abs(q.x-.5),.008,aa.x);
  float ledge=1.-edgeAA(abs(q.y-.76),.009,aa.y);
  float vin=clamp(dot(V,N),.02,1.);
  vec3 R=reflect(-V,N);
  vec3 sky=panoramaLite(normalize(vec3(R.x,.115+R.y*.6,-abs(R.z)-.001)));
  // Curtain-wall panes are mirrors first and tinted glass second. Mix the
  // dynamic city probe in at a grainy reflection mip so neighbouring towers
  // and the road are visible in the facade instead of a constant horizon band.
  if(envMix>.01){
   vec3 cityRef=textureLod(envCube,normalize(R),2.2).rgb;
   sky=mix(sky,cityRef,envMix*.52);
  }
  float fres=pow5(1.-vin);
  vec2 inside=q+vec2(side>.5?V.z:V.x,V.y)*(.14/max(.38,vin));
  float interior=step(.05,inside.x)*step(inside.x,.95)*step(.09,inside.y)*step(inside.y,.94);
  float curtain=step(inside.x,.28*r+.04)+step(1.-.24*r,inside.x);
  float blinds=step(.48+.5*r,q.y)*(1.-smoothstep(.07,.14,aa.y))*(.72+.21*cos(q.y*110.));
  float lit=step(shop?.26:.79-.26*night,r);
  float transom=1.-smoothstep(.02,.075+aa.y,abs(inside.y-.77));
  // Every room gets its own lamp temperature and brightness: tungsten, warm
  // white or cool LED, with a faint ceiling hotspot and a TV flicker in a few
  // rooms so the facade reads as lived-in instead of one flat yellow grid.
  float roomSeed=hash21(cell+vec2(address*5.3,9.1));
  float roomI=.58+.72*roomSeed;
  vec3 rooms=mix(vec3(1.,.58,.26),vec3(1.,.80,.58),smoothstep(.30,.62,roomSeed));
  rooms=mix(rooms,vec3(.58,.78,1.),smoothstep(.78,.96,roomSeed));
  float ceil=smoothstep(.70,.95,inside.y);
  float tvFlicker=.55+.45*sin(worldTime*6.7+roomSeed*53.);
  float tv=step(.91,roomSeed)*step(.3,night)*tvFlicker;
  vec3 windowColor=mix(slate*.28,glaze*.44,.33+.45*q.y)*(.60+.20*r);
  windowColor*=mix(1.,.5,night);
  windowColor+=sky*(.24+.46*fres+.05*r)+vec3(.024,.032,.046)*curtain;
  windowColor+=lit*rooms*roomI*(shop?.38:.27)*(.41+.88*night)*(.4+interior*.59+transom*.73+ceil*.28)*(1.-curtain*.39);
  windowColor+=tv*vec3(.20,.36,.64)*(lit*(.28+.30*interior)+(1.-lit)*(.42+.36*interior))*(1.-curtain*.5);
  windowColor=mix(windowColor,windowColor*.71+chalk*vec3(.098,.079,.067),blinds*.76);
  if(shop){
   // Different depths for the stock on display, the rear shelving and the glass.
   // Smooth the fine elements away with distance instead of flickering past them.
   vec2 ray=vec2(abs(face.x)>.68?V.z:V.x,V.y)/max(.24,vin);
   vec2 room=q-ray*vec2(.26,.19);
   vec2 rack=fract(room*vec2(4.,4.));
   float goods=hash21(floor(room*vec2(4.,4.))+cell*11.+address);
   float stock=(1.-edgeAA(abs(rack.x-.5),.29,aa.x*2.))*(1.-edgeAA(rack.y,.21+.63*goods,aa.y*2.));
   float shelf=(1.-edgeAA(abs(rack.y-.045),.053,aa.y*2.));
   float close=1.-smoothstep(.02,.102,aa.x);
   float hanging=1.-smoothstep(.015,.036+aa.y,abs(room.y-.662));
   float spot=1.-smoothstep(.024,.092+aa.x,length(vec2(fract(room.x+.17)-.5,(room.y-.668)*1.5)));
   vec3 detail=mix(vec3(.40,.25,.16),vec3(.122,.205,.223),goods)*(.44+.76*lit);
   vec3 display=mix(detail,vec3(.04,.052,.06),.64*stock+.34*shelf);
   display+=rooms*(.52*spot+.16*hanging);
   float wall=smoothstep(.17,.24,room.y)*(1.-smoothstep(.6,.67,room.y));
   windowColor=mix(windowColor,display,close*(.56*wall+.23));
   windowColor+=rooms*(spot+.48*hanging)*(.34+.58*night)*close;
   windowColor+=vec3(.08,.10,.12)*sky*pow5(1.-vin);
  }
  windowColor*=1.-max(mullion,ledge)*.58;
  vec3 sill=mix(C,slate*lighting*.57,frame);
  sill*=.69+.31*smoothstep(.02,.16,1.-q.y);
  if(!hotel)sill=mix(sill,slate*lighting,.43);
  // Grime collects on the sill and runs down the spandrel below each window.
  sill*=mix(1.,.80+.14*streak,smoothstep(.35,.75,streak)*.8);
  sill*=.88+.12*smoothstep(.02,.22,q.y);
  C=mix(sill,windowColor,pane);
  if(abs(N.y)>.7)C=slate*lighting;
  if(shop)C*=.66+.4*smoothstep(.0,.54,1.-q.y);
 }else if(id==4.){
  C=material*mix(.82,1.18,night);ao=1.;
 }else if(id==5.){
  float seam=fract(building.z*1.31+.14);
  float stripe=edgeAA(seam,.5,clamp(fwidth(seam)*.5,.001,.23));
  vec3 fabric=mix(vec3(.68,.118,.071),vec3(.84,.74,.58),stripe);
  C=fabric*(.55*lighting+.28)*(.93+.09*grainTex);
 }else if(id==6.){
  float rib=sin(f.x*29.4);
  C*=1.+.22*rib*(1.-smoothstep(.032,.14,fwidth(f.x)));
  C*=.74+.26*smoothstep(.0,.21,fract(f.y/3.15));
 }else if(id==7.){
  C=mix(C,vec3(.82,.84,.90)*lighting,snowCap)*(.91+.09*sin(27.*building.z));
 }else if(id==8.){
  vec3 R=reflect(-V,N);
  float clear=.16+.22*pow5(1.-max(.0,dot(N,V)));
  C=mix(slate*.28,glaze*.34,.54)+clear*panoramaLite(normalize(vec3(R.x,.062+abs(R.y)*.71,-abs(R.z)-.01)));
  C*=.78+.16*smoothstep(.0,.9,fract((f.y-4.15)/3.18));
 }else if(id==9.){
  C*=.75+.18*grainTex+.09*sin(f.y*82.+2.24*sin(f.x*.98));
 }else if(id>=10.){
  float tile=id-10.;
  float district=floor(address*.37+tile*1.17);
  tile+=12.*step(.54,fract(district*.371));
  vec2 a=vec2(mod(tile,2.),11.-floor(tile/2.));
  float ink=texture2D(shopLetters,(clamp(st,.006,.994)+a)/vec2(2.,12.)).r;
  float finish=mod(tile,5.);
  vec3 enamel=finish<.5?vec3(.025,.21,.20):finish<1.5?vec3(.08,.11,.17):finish<2.5?vec3(.52,.115,.053):finish<3.5?vec3(.18,.11,.10):vec3(.061,.114,.29);
  vec3 lettering=finish<.5?vec3(.66,1.,.92):finish<1.5?vec3(1.,.81,.46):vec3(1.,.97,.86);
  float fringe=1.-smoothstep(.012,.035,min(st.y,1.-st.y));
  float panel=smoothstep(.0,.28,st.y)*(1.-smoothstep(.72,1.,st.y));
  // Backlit enamel panel plus slightly HDR lettering at night so the sign
  // keeps crisp glyphs and only picks up a soft bloom halo.
  C=mix(enamel*(.50+.26*st.y)+enamel*.16*panel*night,lettering*(.98+.30*night)+lettering*.10*smoothstep(.55,.95,st.y)*night,ink);
  C+=lettering*fringe*.25;ao=1.;
 }
 C*=ao;
 // Amber and cyan light leaking from recessed shop fronts onto concrete.
 C+=mix(amber,neon,.31)*night*.14*exp(-abs(wp.y-3.46)*1.52);
 // Distant facades still obey aerial perspective, but the old fixed 68% mist
 // mix turned clear-air blocks 200 m away into flat pastel cut-outs. Keep the
 // haze proportional to the same density that drives the rest of the scene.
 float farHaze=smoothstep(120.,460.,depth)*clamp(.10+fog*.32+rain*.06,0.,.42);
 C=mix(C,mix(mist,vec3(.07,.09,.16),night),farHaze);
 gl_FragColor=vec4(aerial(C,depth),1.);
}`;
