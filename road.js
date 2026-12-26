// Fixed braking references, in metres, on the outside of each turn.
const approachSigns=new Map();
function approaches(r){
 if(approachSigns.has(r))return approachSigns.get(r);
 const markers=[];let previous=-1;
 for(const [start,end,direction] of r.bends){
  for(const metres of [100,50]){
   const z=start-metres;
   if(z>=12&&z>previous+5)markers.push({z,side:-Math.sign(direction),metres});
  }
  previous=end;
 }
 approachSigns.set(r,markers);return markers;
}
const markerArt=new Map();
function markerFace(metres){
 if(markerArt.has(metres))return markerArt.get(metres);
 const img=offscreen(256,154),c=img.getContext('2d');
 rect(c,0,0,256,154,'#151a24');rect(c,6,6,244,142,'#f6f4e6');
 rect(c,6,6,244,15,metres===100?'#1b7dcd':'#ff641e');
 c.font='900 112px Arial, sans-serif';c.fillStyle='#0e1721';c.textAlign='center';
 c.fillText(String(metres),128,123,220);
 markerArt.set(metres,img);return img;
}
function resize(){
 W=Math.max(1,$('game').clientWidth);H=Math.max(1,$('game').clientHeight);
 render();
}
