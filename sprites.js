// A hand-drawn GT viewed from a low chase camera. Each paint job is cached once.
const finishes=[
 ['#ffdac0','#ff4945','#ec143b','#ac062a','#550b26'],['#fff7b8','#ffcb23','#ff931d','#d55116','#7b2928'],['#edfbff','#a0dcff','#4373f1','#282994','#192053'],['#fcfffb','#e1e6fb','#a2aacf','#706e99','#38354c'],['#b5fff3','#25eec7','#04aaad','#076372','#05384f'],['#fff4ff','#f78bef','#a739dd','#62279e','#361656'],['#ddddec','#706c92','#393554','#29243e','#19162c']
];
function paintCar(colors,id){
 const scale=id===0?2:1, img=offscreen(444*scale,217*scale), c=img.getContext('2d');c.scale(scale,scale);c.translate(222,3);c.lineJoin='round';
 const [light,hi,base,shadow,deep]=colors,black='#0b0b1c',rim='#5f5678',isGT=id<5;
 function both(draw){draw();c.save();c.scale(-1,1);draw();c.restore()}
 both(()=>{
  path(c,'M-189 129Q-194 167-189 202Q-182 211-135 207L-133 151Z',black,'#090713',4);
  line(c,-185,157,-185,197,2,'#38334a');line(c,-142,163,-142,206,2,'#373146');
  path(c,'M-139 67L-165 61L-170 57L-196 56Q-205 59-200 71L-180 74L-161 70L-151 80Z',black,'#160e20',2);
  path(c,'M-200 65L-198 59L-174 60L-170 64Z',hi);line(c,-196,59,-175,59,1.5,light)
 });
 const roof=grad(c,0,90,[light,hi,base,deep]);
 path(c,'M-160 83L-117 21Q-109 8-88 6Q0-3 88 6Q109 8 117 21L160 83Z',roof,'#270e2a',3);
 path(c,'M-145 72L-109 22Q-104 15-87 13Q0 5 87 13Q104 15 109 22L145 72Z',grad(c,10,73,['#191832','#513559','#16172f','#101129']),'#400f2b',3);
 path(c,'M-123 60L-106 23Q-103 17-84 16Q0 10 84 16L99 19L-36 32Z',grad(c,10,60,['#fd9373a0','#7f679e04']));
 path(c,'M39 25L106 20L130 62L102 42Z','#faa88534');
 for(let k=0;k<4;k++){let y=31+k*9;line(c,-105-k*4,y,105+k*4,y,1.3,'#ffffff23')}
 both(()=>{path(c,'M-155 78L-120 27Q-113 14-100 11L-136 76Z',hi);path(c,'M-144 68L-117 26L-115 36L-132 70Z',light);path(c,'M-131 67L-110 29L-103 43L-114 68Z',black)});
 path(c,'M-191 98L-177 77L-141 62L141 62L177 77L191 98L194 129L184 157L180 182L148 195L0 191L-148 195L-180 182L-184 157L-194 129Z',grad(c,64,194,[light,hi,base,base,shadow,deep]),'#240d25',3);
 both(()=>{
  path(c,'M-190 101L-176 78L-142 62L-101 62L-123 90Z',grad(c,58,101,[light,hi,base]));
  path(c,'M-192 106L-164 94L-143 80L-171 81L-144 68L-90 61L-50 90L-169 112Z',hi);
  path(c,'M-176 85L-166 78L-147 72L-138 74L-150 87L-174 95Z',light);
  path(c,'M-182 145L-174 138L-109 151L-70 179L-145 188L-184 174Z',shadow);
  path(c,'M-186 149L-166 152L-140 169L-180 165Z',hi);
  path(c,'M-193 116L-183 120L-184 139L-191 135Z',light)
 });
 path(c,'M-107 62H107L131 83H-131Z',grad(c,60,81,[deep,shadow,hi]));
 for(let i=0;i<3;i++){let y=65+i*5;poly(c,black,-90-i*5,y,90+i*5,y,94+i*5,y+3,-94-i*5,y+3)}
 if(isGT){
  both(()=>{path(c,'M-109 57L-85 56L-78 86L-94 90Z',black);path(c,'M-107 59L-100 60L-91 81L-95 85Z',rim)});
  path(c,'M-169 45L-142 46L-70 49L70 49L142 46L169 45L166 57L35 62H-35L-166 57Z',grad(c,45,62,['#11122b','#392344','#090817']),'#0e0b1f',2);
  path(c,'M-166 48L0 53L166 48L163 51L0 56L-163 51Z',id===0?'#ff5645':hi);
  both(()=>{path(c,'M-173 40L-159 40L-156 65L-169 64Z',black);line(c,-172,41,-160,41,2,hi)})
 }
 path(c,'M-186 97L-152 87L-91 89L-49 95H49L91 89L152 87L186 97L180 118L136 135L68 137L51 128H-51L-68 137L-136 135L-180 118Z',grad(c,88,139,['#30182a','#100a1c','#251024']),deep,3);
 path(c,'M-175 91L-145 82L-42 88L0 90L42 88L145 82L175 91L121 87L41 98H-41L-121 87Z',base);
 line(c,-48,101,48,101,2,shadow);path(c,'M-43 107H43L36 116H-36Z','#2a1629');
 both(()=>{
  let shape=id%2===0?'M-176 99L-142 95L-57 104L-72 124L-131 126L-171 115Z':'M-175 98L-132 94L-60 104L-89 124L-165 116Z';
  path(c,shape,'#ae0024','#ed082b',4);
  path(c,id%2===0?'M-172 101L-139 98L-65 106L-75 119L-133 121L-169 113Z':'M-168 102L-133 98L-69 106L-91 119L-162 112Z','#ff564c');
  path(c,'M-164 104L-143 102L-80 108L-85 114L-149 110Z','#ffecbd');
  if(id%2===0){path(c,'M-117 98L-109 98L-118 127L-128 128Z','#46081f');path(c,'M-94 101L-86 101L-98 127L-105 127Z','#46081f')}
  glow(c,-122,111,90,32,'#ff3a245c');
  path(c,'M-187 133L-127 139L-68 145L-88 151L-173 143Z',hi);
  path(c,'M-158 139L-99 145L-108 147L-141 144Z',light)
 });
 // Triangular crest and an inset registration plate.
 path(c,'M-15 109L0 113L15 109L0 124Z',light);path(c,'M-7 111L0 107L7 111L0 117Z',hi);
 path(c,'M-76 134L-59 131H59L76 134L60 169H-60Z',deep);path(c,'M-55 137H55L47 162H-47Z',black);
 rect(c,-39,140,78,21,id===0?'#ffdfa0':'#eae1de');c.fillStyle='#1b1533';c.textAlign='center';c.font='italic 900 17px Arial, sans-serif';c.fillText(id===0?'RUSH':('GT-0'+id),0,157);
 path(c,'M-185 164L-149 166L-108 155L-61 164H61L108 155L149 166L185 164L181 186L154 197L70 196L39 201H-39L-70 196L-154 197L-181 186Z',grad(c,154,199,['#32233e',black,'#16142a','#080818']),'#080819',2);
 both(()=>{
  path(c,'M-185 161L-145 162L-106 155L-96 163L-154 171L-184 168Z',black);line(c,-176,164,-144,165,3,'#ff4441');
  path(c,'M-100 169L-66 173L-50 188L-88 188Z',rim);path(c,'M-179 180L-147 189L-77 189L-58 195L-157 195L-182 184Z',base);line(c,-170,191,-110,192,1.5,hi);
  path(c,'M-137 171L-102 167L-90 183L-126 188L-144 182Z','#080919','#605066',2);
  for(let x of [-127,-105]){ellipse(c,x,178,11,9,'#c59688');ellipse(c,x,179,9,8,black);ellipse(c,x,180,6,5,deep)}
  for(let i=0;i<3;i++){let x=14+i*19;poly(c,'#30243b',-x,174,-x+3,174,-x+1,199,-x-6,201)}
 });
 line(c,-55,171,55,171,2,'#52445d');rect(c,-15,185,30,4,'#fa233e');
 return img
}
// Paint the lower flank once per colour. The roof and pillar projection
// depends on the viewing angle and is drawn with the rear sprite instead.
const passingPanels=new Map();
let passingRim=null;
function paintPanel(id){
 const img=offscreen(448,138),c=img.getContext('2d');
 const [light,hi,base,shadow,deep]=finishes[id];
 // Coordinates run from the rear bumper to the front. Axles at 86 and 360 cm.
 c.lineJoin='round';
 path(c,'M3 60L49 49L97 44L319 49L378 59L428 76L444 94L446 122L409 124Q406 57 359 57Q311 57 312 123L132 123Q134 55 86 55Q39 55 39 127L5 122Z',grad(c,35,123,[light,hi,base,hi,shadow,deep]),'#150e23',3);
 path(c,'M2 61L53 45Q100 37 135 55L304 52Q394 54 432 84Q373 38 303 62L138 66Q88 39 27 63Z',hi);
 path(c,'M14 56L86 44L138 57L109 54L74 48Z',light);
 path(c,'M122 67L319 61L298 73L142 81Z',light+'9c');
 path(c,'M128 69L206 78L290 77L150 108Z',deep);
 path(c,'M126 64L195 78L140 93Z','#100e1d');
 path(c,'M156 110L290 78L310 80L296 96Z',hi);
 path(c,'M133 116L309 102L313 128L129 131Z',grad(c,107,131,[shadow,deep,'#0d0d20']));
 path(c,'M135 119L307 111L302 116L149 124Z',base);
 path(c,'M416 82L439 86L445 96L425 91Z','#f3fcff');
 path(c,'M411 104L445 99L447 124L410 126Z','#151323');
 path(c,'M4 65L39 58L52 60L33 73L8 78Z','#d7162d');
 line(c,3,68,40,61,3,'#ffac6d');
 path(c,'M192 56L201 112L295 106L296 64',null,deep+'c0',1.8);
 line(c,204,66,223,65,3,'#2a1628');
 path(c,'M270 48L279 37L309 39L318 47L302 54L281 52L278 57Z','#161729');
 path(c,'M282 40L307 40L312 44L278 44Z',hi);
 if(id<5)path(c,'M2 41L3 26L28 26L37 30L17 35L16 54L8 55Z','#17142a');
 for(const x of [86,360]){
  c.beginPath();c.arc(x,98,43,PI,TAU);c.strokeStyle=deep;c.lineWidth=5;c.stroke();
  c.beginPath();c.arc(x,98,46,PI*1.12,PI*1.83);c.strokeStyle=light;c.lineWidth=2.7;c.stroke();
 }
 passingPanels.set(id,img);return img
}
function paintPassingRim(){
 const img=offscreen(96,96),c=img.getContext('2d');c.translate(48,48);
 ellipse(c,0,0,46,46,'#080915');ellipse(c,0,0,37,37,'#6d7488');
 ellipse(c,0,0,34,34,'#171728');ellipse(c,0,0,25,25,'#373747');
 for(let i=0;i<7;i++){
  c.rotate(TAU/7);poly(c,'#abafbc',-5,6,-1,36,4,36,3,8);line(c,1,12,11,33,2.2,'#e9e6e5');
 }
 ellipse(c,0,0,9,9,'#141623');ellipse(c,0,0,5,5,'#f1b057');
 return passingRim=img
}
// A single current panorama and two shared palms. Cache misses keep the
// procedural backdrop visible while the embedded images decode.
const classicPhotos=new Map();
let repaintTimer=0;
function classicPicture(key){
 let photo=classicPhotos.get(key);
 if(!photo){
  if(key.startsWith('sky'))for(const k of classicPhotos.keys())if(k.startsWith('sky'))classicPhotos.delete(k);
  photo=new Image();classicPhotos.set(key,photo);
  photo.onload=()=>{
   if(classicPhotos.get(key)!==photo||quality&&!failed3d)return;
   if(!repaintTimer)repaintTimer=setTimeout(()=>{
    repaintTimer=0;if(quality&&!failed3d||!view)return;
    classicSkyKey='';classicCourse=-1;getAssets();render();
   },0);
  };
  photo.src=atlas[key];
 }
 return photo.complete&&photo.naturalWidth?photo:null;
}
function paintTree(side){
 if(track>=3)return landmark(route,side);
 if(track<2){
  const palm=classicPicture(side===1?'palm1':'palm0');
  if(palm){
   const img=offscreen(350,560),c=img.getContext('2d');c.drawImage(palm,0,0,350,560);
   c.globalCompositeOperation='source-atop';rect(c,0,0,350,560,track===1?'#121938bd':'#481f325e');
   return img
  }
 }
 const img=offscreen(422,595),c=img.getContext('2d'),r=rand(974+side);c.translate(211,590);c.scale(side,1);
 const shade=track===2?'#241225':'#100e2b',tone=track===1?'#242056':'#351738';
 if(track===2){
  c.lineCap='round';line(c,0,0,-6,-382,31,shade);line(c,-6,-150,-81,-185,24,shade);line(c,-81,-185,-81,-286,24,shade);line(c,-5,-227,50,-251,27,shade);line(c,50,-251,50,-321,27,shade);line(c,-10,-4,-14,-372,5,tone);
  for(let i=0;i<8;i++){let y=-r()*313;line(c,4,y,20,y-15,4,shade)}return img
 }
 path(c,'M-29 2Q-4-227-62-425L-48-427Q13-241 15 3Z',shade);path(c,'M7 0Q9-209-50-409Q10-235 15 0Z','#973963');
 for(let i=0;i<22;i++){const t=i/22,dx=-5-48*t*t;poly(c,tone,dx-13+t*6,-i*19,dx+9-t*4,-i*19+2,dx-12+t*5,-i*19-4)}
 c.translate(-55,-419);
 for(let i=0;i<12;i++){
  c.save();let flip=i%2===0?1:-1;c.scale(flip,1);c.rotate(-1.34+Math.floor(i/2)*.465+(r()-.5)*.24);
  let len=flip===1?119+r()*115:106+r()*61, rise=r()*36+14;
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.57,-rise*1.95,len,rise*.87);c.quadraticCurveTo(len*.59,-rise,len*.13,8);c.fillStyle=shade;c.fill();
  for(let j=1;j<=22;j++){
   let t=j/23,x=len*t,y=-rise*3.78*t*(1-t)+rise*.87*t*t,s=Math.sin(t*PI),a=x+(23+r()*18)*s;
   poly(c,shade,x,y+1,x+len/18,y-1,a,y+(10+r()*41)*s,x+10,y+14*s,x+2,y+13*s)
  }c.restore()
 }
 return img
}
// Do not rasterize a second set of trees, cars and sky while WebGL is active.
let classicCourse=-1,classicSkyKey='';
function getAssets(){
 if(quality&&!failed3d)return;
 if(!carSprites)carSprites=finishes.map(paintCar);
 if(!trees||classicCourse!==track){trees=[paintTree(-1),paintTree(1)];classicCourse=track}
 const key=[W,H,DPR,track,menu].join('/');
 if(!backdrop||key!==classicSkyKey){paintSky();classicSkyKey=key}
}
