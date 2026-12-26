// Source-level CPU benchmark and GPU-submission budget checks; NOT device FPS.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const {performance}=require('node:perf_hooks');
const T=require('./node_modules/three/build/three.cjs');
function fixture(source){
 const prefs={quality:'balanced'},media={matches:false};let writes=0;
 const scene=new T.Scene(),body=new T.Group();scene.add(body);
 const uniforms=[];
 const make=new Function('T','unif','shade','rand','$','clamp','matchMedia','drivePrefs','W','H',source+'\nreturn createNitroFX;');
 const create=make(T,value=>({value}),(v,f,u,o)=>{uniforms.push(u);return new T.ShaderMaterial({vertexShader:v,fragmentShader:f,uniforms:u,...o})},seed=>()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296},()=>({style:{setProperty(){writes++}}}),(x,a,b)=>Math.max(a,Math.min(b,x)),()=>media,prefs,844,390);
 const update=create(scene,body),meshes=[...body.children,scene.children[1]];
 const r={jet:1,blast:.8,speed:292,ambience:10,ignitedAt:9.9,fx:1,jetDistance:4,z:100};
 return {update,meshes,r,prefs,media,get writes(){return writes},U:uniforms[0]};
}
const base=fs.readFileSync(__dirname+'/backups/nitro-performance-baseline/nitro-fx.js','utf8');
const next=fs.readFileSync(__dirname+'/nitro-fx.js','utf8');
const out={kind:'Node source CPU + real Three geometry submission counts; no GPU or device FPS',tiers:{},cpu:{}};
for(const quality of ['fast','balanced','ultra','cinematic']){
 const a=fixture(base),b=fixture(next);a.prefs.quality=b.prefs.quality=quality;a.update(a.r);b.update(b.r);
 const count=x=>x.meshes.map(m=>Math.min(m.geometry.index.count,m.geometry.drawRange.count)/3);
 const before=count(a),after=count(b);
 assert.deepEqual(after,quality==='fast'?[8,48,2,48]:quality==='balanced'?[8,80,2,64]:before);
 out.tiers[quality]={ignitionTrianglesBefore:before.reduce((s,n)=>s+n,0),ignitionTrianglesAfter:after.reduce((s,n)=>s+n,0),steadyTrianglesBefore:before[0]+before[3],steadyTrianglesAfter:after[0]+after[3]};
 assert.equal(b.U.streakLanes.value,quality==='fast'?12:quality==='balanced'?16:24);
 const identities=b.meshes.map(m=>[m.geometry,m.material,m.geometry.attributes.position,m.geometry.index]);
 b.r.ambience=11;b.update(b.r);assert.equal(b.meshes[1].visible,false);assert.equal(b.meshes[2].visible,false);
 assert.equal(b.meshes[0].visible,true);assert.equal(b.meshes[3].visible,true);
 for(let i=0;i<10000;i++)b.update(b.r);
 for(let i=0;i<4;i++)assert.deepEqual([b.meshes[i].geometry,b.meshes[i].material,b.meshes[i].geometry.attributes.position,b.meshes[i].geometry.index],identities[i]);
 assert.equal(b.writes,1,'stable boost must not repaint pressure CSS each frame');
 b.media.matches=true;assert.equal(b.update(b.r),true);assert.equal(b.meshes[3].visible,false);assert.equal(b.meshes[1].visible,false);
 b.update(null);assert.ok(b.meshes.every(m=>!m.visible));
 b.media.matches=false;b.prefs.quality='ultra';b.update(b.r);assert.equal(b.meshes[1].geometry.drawRange.count,384,'tier can restore full range');
}
function measure(source){const x=fixture(source);x.update(x.r);for(let i=0;i<30000;i++)x.update(x.r);const samples=[];for(let k=0;k<9;k++){let t=performance.now();for(let i=0;i<100000;i++){x.r.ambience=10+i/60;x.update(x.r)}samples.push(performance.now()-t)}samples.sort((a,b)=>a-b);return {updatesPerSample:100000,medianMs:samples[4],minMs:samples[0],maxMs:samples[8]}}
out.cpu.before=measure(base);out.cpu.after=measure(next);
// Preserve all physics and input semantics byte-for-byte.
for(const name of ['race','display'])assert.equal(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),fs.readFileSync(__dirname+'/backups/nitro-performance-baseline/'+name+'.js','utf8'));
const post=fs.readFileSync(__dirname+'/post.js','utf8');assert.match(post,/vec3 sceneBase=texture2D\(tScene,uv\).rgb/);assert.match(post,/vec3 base=sceneBase/);assert.doesNotMatch(post,/for\(const spread of \[1,2.15\]\)/);
out.post={sceneSamplesWithZeroMotionAndSharpenBefore:6,sceneSamplesWithZeroMotionAndSharpenAfter:5,explicitBlurArrayAllocationsPerFrameBefore:1,explicitBlurArrayAllocationsPerFrameAfter:0,note:'Source-level texture fetch count; GPU compilers may already common-subexpression-eliminate the old centre fetch.'};
fs.writeFileSync(__dirname+'/nitro-performance-results.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));console.log('PASS nitro quality budgets, full-detail restoration, reduced motion, zero replacement geometry/materials, stable CSS, unchanged race/display');
