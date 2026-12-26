// Panorama and horizon art. All close-range features are stage meshes.
// Keep the original sunset and cloud colours above the shoreline. Replace
// the skyline only on the seaward side with haze and two chains of islands.
// Make a 360-degree panorama tile horizontally. Overlap the last 1/12 turn
// with the first 1/12, then roll so the horizon glow stays at u=.52 where the
// shader renders the sun/moon. The seam sits behind the starting view.
function seamlessCanvas(source){
 const W=source.width,H=source.height,B=Math.round(W/12),Wp=W-B;
 const out=offscreen(Wp,H),c=out.getContext('2d');
 c.drawImage(source,B,0,Wp,H,0,0,Wp,H);
 const patch=offscreen(B,H),p=patch.getContext('2d');
 p.drawImage(source,0,0,B,H,0,0,B,H);
 p.globalCompositeOperation='destination-in';
 const mask=p.createLinearGradient(0,0,B,0);
 mask.addColorStop(0,'rgba(0,0,0,0)');mask.addColorStop(1,'rgba(0,0,0,1)');
 p.fillStyle=mask;p.fillRect(0,0,B,H);
 c.drawImage(patch,Wp-B,0);
 const roll=Math.round(.48*B);
 const rolled=offscreen(Wp,H),r=rolled.getContext('2d');
 r.drawImage(out,roll,0);r.drawImage(out,roll-Wp,0);
 return rolled;
}
function coastalSky(image){
 const w=image.width,h=image.height,y=h*.76667;
 const plate=offscreen(w,h);let c=plate.getContext('2d');
  c.drawImage(image,0,0);
  const patch=offscreen(w*.51,h),g=patch.getContext('2d');
  const base=c;c=g;
  // Keep the painted panorama's own sunset and dark skyline. The previous
  // opaque dusk/sun washes were painted over the skyline band and turned
  // distant towers into flat peach cut-outs; weather grading now happens in
  // the shader where it applies consistently to every track.
  for(let j=0;j<2;j++){
   c.beginPath();c.moveTo(0,y);
   for(let x=0;x<=w*.5;x+=3){
    const t=clamp((w*.47-x)*.006,0,1),v=x*.014+j*1.5;
    const a=.25+.48*Math.sin(v)+.11*Math.cos(v*3.1)+.032*Math.cos(v*9.4)+.019*Math.sin(v*18.58);
    c.lineTo(x,y-Math.max(0,a)*(j?48:70)*t);
   }
   c.lineTo(w*.5,y+1);c.closePath();c.fillStyle=j?'#996179':'#c77c79';c.fill();
  }
  rect(c,0,y,w,h-y,grad(c,y,h,['#f1b184','#aa6578','#704360']));
  const R=rand(747);
  for(let i=0;i<1400;i++){const d=R()**2*220;rect(c,R()*w*.51,y+d,5+R()*37,1+R(),i%3?'#ffd19b60':'#e99b9666')}
  // Feather both boundaries of the matte before compositing the island chain.
  c.globalCompositeOperation='destination-in';
  const edge=c.createLinearGradient(w*.433,0,w*.509,0);edge.addColorStop(0,'white');edge.addColorStop(1,'transparent');
  rect(c,0,0,w,h,edge);
  const horizon=c.createLinearGradient(0,h*.53,0,h*.586);horizon.addColorStop(0,'transparent');horizon.addColorStop(1,'white');
  rect(c,0,0,w,h,horizon);
  base.drawImage(patch,0,0);
  // A thin warm atmospheric veil across the horizon softens the baked tower
  // bases and the waterline seam so the skyline fades into air, not a cut edge.
  const air=grad(c,y-h*.055,y+h*.012,['#ffd9a800','#ffd9a836','#ffd9a814']);
  rect(c,0,y-h*.055,w,h*.067,air);
 const tex=new T.CanvasTexture(seamlessCanvas(plate));
 tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping;
 return tex;
}
// Paint in horizon units, centred on the sun. The WebGL camera sees only a
// crop of the panorama, so all the important silhouettes start near the pass.
function realmMountains(c,r,w,y,sx,unit){
 const t=r.theme,wind=t==='wind',snow=t==='snow',ice=snow||t==='aurora';
 const [far,mid,near]=r.mount,air=r.sky[4],L=-sx/unit,B=(w-sx)/unit;
 const span=Math.min(1,.48+w/unit*.55),relief=Math.min(1,y/(unit*.33));
 const ridgeHeight=snow?.286:wind?.154:t==='cloud'?.164:ice?.228:.20;
 const pass=x=>{const q=clamp((Math.abs(x)-.038)/(.31*span),0,1);return q*q*(3-2*q)};
 c.save();c.translate(sx,y);c.scale(unit,unit*relief);
 // Each distance band has its own stream. Adding details in the foreground
 // won't move a summit or change the shape of a cloud on a wider canvas.
 const stream=n=>rand(r.seed*137+n*113);
 function ridge(height,top,bottom,step=.009){
  c.beginPath();c.moveTo(L,.002);
  for(let i=Math.floor(L/step);i<=Math.ceil(B/step);i++)c.lineTo(i*step,-height(i*step));
  c.lineTo(B,.002);c.closePath();c.fillStyle=grad(c,-top,0,bottom);c.fill();
 }
 const phase=stream(1)()*TAU;
 const distant=x=>.028+(.14+.86*pass(x))*ridgeHeight*(.69+.11*Math.sin(15*x+phase)+.09*Math.cos(28*x)+.068*Math.sin(59*x+phase)+.033*Math.cos(127*x)+.016*Math.sin(280*x));
 ridge(distant,ridgeHeight,[far,far,air],.0045);
 rect(c,L,-ridgeHeight*1.18,B-L,ridgeHeight*1.18,grad(c,-ridgeHeight,0,[air+'28',air+'96']));
 // Broken shoulders, lit spurs and the blue face on the side away from the sun.
 // Snow tongues follow the same crest vertices as the rock underneath them.
 for(const side of [-1,1]){
  const R=stream(5+side),peaks=[];
  for(let d=(.158+.048*R())*span;d<(side<0?-L:B)+.38;){
   const a=(.145+.124*R())*span*(wind?1.29:1),h=ridgeHeight*(.66+.36*R())*(.28+.72*pass(d));
   peaks.push([d,Math.min(a,d*.82),a,h]);d+=a*(.65+.46*R());
  }
  c.save();c.scale(side,1);
  for(let i=peaks.length-1;i>=0;i--){
   const [d,a,b,h]=peaks[i],S=stream(120+side*50+i),k=S()*.16;
   const crest=[-1,0,-.82,.28,-.64,.4+k,-.53,.61,-.39,.64+k,-.30,.81,-.16,.86-k*.35,-.07,.96,0,1,.14,.82+k*.5,.21,.84,.32,.69-k*.45,.46,.62,.57,.39+k,.74,.34,1,0];
   for(let j=3;j<crest.length-2;j+=2)if(j!==17)crest[j]+=(S()-.5)*.075;
   const face=(color,...pts)=>{for(let n=0;n<pts.length;n+=2){pts[n]=d+pts[n]*(pts[n]<0?a:b);pts[n+1]=-pts[n+1]*h}poly(c,color,...pts)};
   face(grad(c,-h,0,[wind?'#66aaad':far,mid]),...crest);
   const seam=[-.062,.79,.02,.69,-.13,.51,-.095,.43,-.48,.1,-.52,0];
   face(t==='lava'?'#ff863973':wind?'#b6e1c451':'#ffefd24d',...crest.slice(0,18),...seam);
   face(near+'47',...crest.slice(20,26),.68,.09,.24,.44,.30,.42);
   face(near+'32',-.06,.79,.02,.69,.19,.34,.024,.48,-.095,.43,-.13,.51,.02,.69);
   if(ice){
    face(snow?'#c1def7':'#78d8ec',...crest.slice(6,26),.28,.70,.35,.52,.15,.68,.12,.56,.012,.71,-.16,.52,-.13,.66,-.41,.47,-.32,.67);
    face(snow?'#fffcef':'#daffff',...crest.slice(6,18),-.062,.79,.02,.69,-.21,.48,-.13,.66,-.41,.47,-.32,.67);
    face('#eefaffad',...crest.slice(20,22),.13,.70,.04,.61,.13,.77);
   }
  }
  c.restore();
 }
 // Mist lies between silhouettes, leaving the ridgelines crisp.
 const veil=(height,color)=>rect(c,L,-height,B-L,height,grad(c,-height,0,[color+'00',color+'62',color+'dd']));
 veil(ridgeHeight*.86,wind?'#f6f3c7':snow?'#ffece1':air);
 glow(c,0,-.053,.39,.088,air+'ae');
 const shoulder=x=>.009+(.15+.85*pass(x))*ridgeHeight*(.39+.11*Math.sin(x*14+phase)+.057*Math.sin(31*x)+.019*Math.cos(70*x));
 ridge(shoulder,ridgeHeight*.59,[mid,far]);
 if(snow)realmCedars(c,L,B,shoulder,stream(10),.019,'#4e79a2');
 veil(ridgeHeight*.45,snow?'#e0f5ff':air);
 const foot=x=>.004+(.12+.88*pass(x))*ridgeHeight*(.225+.086*Math.cos(13*x-1)+.036*Math.sin(x*21+phase));
 if(wind)realmPasture(c,L,B,foot,stream(12));
 else{
  ridge(foot,ridgeHeight*.34,[near,snow?'#567da3':mid]);
  if(snow){
   realmCedars(c,L,B,foot,stream(11),.042,'#2b5176');
   veil(.031,'#cde8fa');
   ridge(x=>.002+foot(x)*(.23+.13*Math.sin(x*24)),.022,['#e5f7ff','#ffffff']);
  }
 }
 c.restore();
}
// Clustered treeline. A single filled path per slope keeps the canopy cheap.
function realmCedars(c,L,B,ground,R,size,color){
 c.beginPath();
 for(let x=L;x<B+size;x+=size*(.092+R()*.2)){
  const h=size*(.25+.77*R())*(.75+.23*Math.sin(55*x)+.14*Math.sin(127*x))*clamp(Math.abs(x)*5,.1,1);
  const b=-ground(x)+.08*h,a=h*.215;
  c.moveTo(x-a,b);c.lineTo(x-.43*a,b-.38*h);c.lineTo(x-.77*a,b-.32*h);c.lineTo(x,b-h);
  c.lineTo(x+.76*a,b-.34*h);c.lineTo(x+.45*a,b-.39*h);c.lineTo(x+a,b);c.closePath();
 }
 c.fillStyle=color;c.fill();
}
// Broad bands of rapeseed and meadow wrap around the rolling foothills.
function realmPasture(c,L,B,ground,R){
 const high=x=>ground(x)*1.44+.005*Math.sin(18*x),low=x=>ground(x)*.58;
 function field(profile,bottom,fill){
  c.beginPath();c.moveTo(L,bottom);
  for(let x=L;x<B+.006;x+=.006)c.lineTo(x,-profile(x));
  c.lineTo(B+.006,bottom);c.closePath();c.fillStyle=fill;c.fill();
 }
 field(high,.002,grad(c,-.079,0,['#c5dc69','#81b45e','#43875e']));
 c.save();c.clip();
 for(let x=L-.2;x<B+.21;){
  const a=.043+R()*.117,tilt=.08*Math.sin(x*8);
  poly(c,R()>.62?'#ffe56a9a':'#30694452',x,-.12,x+a,-.12,x+a*1.32+tilt,0,x+tilt,0);
  x+=a+.024+R()*.046;
 }
 c.restore();
 // Tiny turbine groups echo the roadside landmarks, always clear of the pass.
 for(const side of [-1,1])for(let d=.218;d<(side<0?-L:B)+.045;d+=.49+R()*.17){
  for(let j=0;j<3;j++){
   const x=side*(d+j*.078),h=(.048+R()*.042)*(1-j*.14),base=-high(x),angle=R()*TAU;
   if(x<L-.05||x>B+.05)continue;
   const tint='#fffeec';
   poly(c,tint,x-h*.034,base,x,base-h,x+h*.04,base);
   line(c,x+h*.029,base,x,base-h,.0015,'#598592');
   c.save();c.translate(x,base-h);c.rotate(angle);
   for(let n=0;n<3;n++){c.rotate(TAU/3);poly(c,tint,-.001,0,-.003,-.17*h,0,-.49*h,.0015,0)}
   ellipse(c,0,0,.0028,.0028,'#f0874b');c.restore();
  }
 }
 field(low,.002,grad(c,-.031,0,['#589750','#356e4d']));
 for(let x=L;x<B;x+=.008+R()*.03){
  const h=.003+R()*.01;
  ellipse(c,x,-low(x),h*.62,h,'#356f57');
 }
 // Converging crop rows and an irregular sunlit strip at the foot of the hill.
 field(x=>low(x)*.29-.003,.34,grad(c,0,.34,['#d4e77c','#8bbb4e','#1e5141']));
 c.save();c.clip();
 const rows=grad(c,0,.29,['#ffe76f70','#eeca465e','#eeca4600']),shadow=grad(c,0,.29,['#286f4039','#23583c42','#23583c00']);
 for(let x=L-.25;x<B+.25;x+=.037){
  const spread=x*1.82;
  poly(c,R()>.65?rows:shadow,x,0,x+.012,0,spread+.047,.29,spread,.29);
 }
 c.restore();
}
// Horizon in logical coordinates. Works for a phone, panoramic texture and tiny map cards.
function drawRealm(c,r,w,h,y,sx,unit){
 const R=rand(r.seed),t=r.theme;
 rect(c,0,0,w,y+1,grad(c,0,y,r.sky));rect(c,0,y,w,h-y+1,grad(c,y,y+unit*.34,r.water));
 if(r.night)for(let i=0;i<300;i++){const x=R()*w,yy=R()*y;ellipse(c,x,yy,.45+R(),.7,'#ffffefac')}
 if(t==='aurora'){
  c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<2;j++)for(let x=0;x<w;x+=2){
   const a=x/unit,yy=y-unit*(.25+.052*Math.sin(a*6+j)+.044*Math.cos(a*11+j)+.08*j),top=yy-unit*(.16+.07*R());
   rect(c,x,top,2.2,yy-top,grad(c,top,yy,['#479aff00',j?'#9852fc33':'#36ffbf58','#56efef06']));
  }c.restore();
 }
 const radius=unit*(t==='orbit'?.128:t==='lava'?.038:.085),sunY=y-unit*(t==='orbit'?.20:.13);
  // The sun/moon is a shader-rendered directional object, not a baked disc.
 if(t==='orbit'){
  c.save();c.translate(sx,sunY);c.rotate(-.31);c.beginPath();c.ellipse(0,0,radius*1.69,radius*.27,0,-.75,PI+.7);c.strokeStyle='#ffc7f1';c.lineWidth=radius*.12;c.stroke();c.restore();
 }
 if(!r.night||t==='lava')for(let i=0;i<41;i++){
  const x=w*R(),yy=y*(.12+.76*R()),a=unit*(.035+.13*R());
  poly(c,t==='lava'?'#41152c73':'#fffaf25c',x-a,yy,x-.16*a,yy-.08*a,x+.32*a,yy-.03*a,x+a,yy,x,yy+.024*a);
 }
 if(t==='cloud'||t==='wind'){
  for(let i=0;i<5;i++){
   const x=R()*w,yy=y-unit*(.13+.22*R()),k=unit*(.014+R()*.024);
   if(Math.abs(sx-x)<radius*1.5)continue;
   if(t==='wind'){
    ellipse(c,x,yy,k,k*1.18,i%2?'#f87f41':'#d13847');ellipse(c,x,yy,k*.39,k*1.18,'#ffdf90');rect(c,x-k*.2,yy+1.26*k,.42*k,k*.4,'#612f36');
   }else{
    poly(c,'#fffdec',x-2*k,yy,x-.6*k,yy-.16*k,x-k,yy-1.4*k,x-.5*k,yy-1.4*k,x+.32*k,yy-.18*k,x+1.86*k,yy,x+.49*k,yy+.27*k,x-.53*k,yy+1.3*k,x-k,yy+1.3*k,x-.6*k,yy+.22*k);
    line(c,x-1.8*k,yy,x-unit*.27,yy+unit*.025,.8,'#ffffff9c');
   }
  }
 }
 // The pyramid theme deliberately paints no monuments on the sky dome: every
 // pyramid on that course is 3D stage geometry, so none of them can read as a
 // backdrop sticker that turns with the road. The calm sky/dunes behind the
 // 3D desert come from the terrain shader itself.
 if(['port','orbit','bay','coast'].includes(t)){
  // Three depth layers separated by haze veils. Far towers lose contrast and
  // windows, near towers keep parapet highlights and antennae; the bases melt
  // into a warm horizon band instead of ending on one hard line.
  const hazeCol=r.sky[3]||r.mount[0];
  for(let j=0;j<3;j++){
   const far=j===0,near=j===2;
   const winCol=t==='bay'||t==='orbit'?'#bfeaff':'#fff0b2';
   const winA=far?.20:near?.58:.38;
   const winHex=Math.round(winA*255).toString(16).padStart(2,'0');
   let x=-unit*.05;
   while(x<w){
    const a=unit*(.15+.27*R()),mid=x+a*.43,dist=clamp(Math.abs(mid-sx)/unit*4,.13,1),h0=unit*(.034+R()*(.17-.032*j))*dist;
    const bw=a*(.15+.10*R()),top=y-h0;
    rect(c,x,top,bw,h0+1,r.mount[j]);
    if(R()>.52){const sw=bw*(.42+.26*R()),sh=h0*(.12+.20*R());rect(c,x+bw*(.08+.22*R()),top-sh,sw,sh+1,r.mount[j]);}
    if(near&&R()>.60){const ax=x+bw*(.25+.5*R());rect(c,ax,top-unit*(.02+.032*R()),Math.max(1,bw*.055),unit*(.032+.042*R()),r.mount[j]);}
    rect(c,x,top,bw,1.2,r.lamp);
    if(!far||R()>.35){
     const cols=Math.min(9,Math.max(1,Math.floor(bw/4.2))),rows=Math.min(14,Math.max(2,Math.floor(h0/5.2)));
     for(let ix=0;ix<cols;ix++)for(let iy=0;iy<rows;iy++){
      if(R()>(far?.14:near?.26:.20))continue;
      rect(c,x+bw*(ix+.35)/cols,y-h0*(iy+.45)/rows,Math.max(1.2,bw/cols*.22),Math.max(1.4,h0/rows*.22),winCol+winHex);
     }
    }
    x+=bw*(.78+R()*.34);
   }
   const veilH=unit*(.13-.03*j);
   rect(c,0,y-veilH,w,veilH+1,grad(c,y-veilH,y,[hazeCol+'00',hazeCol+(far?'52':j===1?'36':'22')]));
   rect(c,0,y-1,w,unit*.035+1,grad(c,y-1,y+unit*.035,[hazeCol+'00',hazeCol+(far?'44':'2c')]));
  }
 }else if(t!=='pyramid') realmMountains(c,r,w,y,sx,unit);
 if(t==='lava'){
  const x=sx-unit*.455,a=unit*.26,top=y-unit*.198;
  poly(c,'#391329',x-a,y,x-a*.19,top,x+a*.19,top,x+a,y);
  for(let j=-2;j<=2;j++)line(c,x+j*a*.07,top,x+j*a*.32,y,2.5,'#ff611d');
  glow(c,x,top,a*.63,a*.38,'#ff8f33df');for(let j=0;j<60;j++)ellipse(c,x+(R()-.5)*unit*.18,top-unit*R()*.14,1,1.8,'#ffad35');
 }
 if(t==='wind')return;
 if(t==='cloud')for(let i=0;i<80;i++){let a=R()*.096*unit;ellipse(c,w*R(),y+R()*unit*.12,a,a*.44,'#eefaff86')}
 for(let i=0;i<340;i++)rect(c,R()*w,y+R()**2*unit*.29,unit*(R()*.11+.005),1,i%3?'#ffffff36':'#0b133115');
}
