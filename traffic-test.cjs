// Matching road, skyline, signage, reflections and all themed meshes.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const T=require('./node_modules/three/build/three.cjs');
const source=['scene','race','gt','city','landmarks'].map(k=>fs.readFileSync(path.join(__dirname,k+'.js'),'utf8')).join('\n');
const info=vm.runInNewContext(`${source}
 const meshes=[];
 const populate=streetModels((g,m,max)=>{
  const group={g,max,calls:[]};meshes.push(group);
  return (...args)=>group.calls.push(args);
 },null);
 ({tracks,meshes,streetPlan,buildingGeo,near:coupe(true),far:distantCoupe(),
  frame(i,z){track=i;route=tracks[i];for(const m of meshes)m.calls=[];populate(z,d=>Math.sin(d*.03),u=>.04,33.6);return meshes.filter(m=>m.calls.length)}})`,{T});
function checkMesh(g){
 const n=g.attributes.position.count;assert(n>0);
 for(const a of Object.values(g.attributes)){assert.equal(a.count,n);assert(a.array.every(Number.isFinite))}
 assert(g.index.array.every(v=>v<n));assert(Number.isFinite(g.boundingSphere.radius));
}
for(const m of info.meshes)checkMesh(m.g);for(let i=0;i<12;i++)checkMesh(info.buildingGeo(i));
for(const g of [info.near,info.far]){checkMesh(g);g.computeBoundingBox();assert(Math.abs(g.boundingBox.min.y)<.0001)}
assert(info.far.index.count*10<info.near.index.count);
const sides=[[0,1],[1,0],[0,0],[0,0],[0,0],[1,0],[0,0],[0,1],[1,0],[0,0],[0,0],[1,1],[0,0],[1,0]];
for(const [i,r] of info.tracks.entries()){
 if(r.theme==='starport')continue; // Dedicated 3D street mesh in starport.js.
 const {lots,data,n}=info.streetPlan(r);assert.equal(n,4096);
 for(const [k,row] of lots.entries()){
  assert.equal(!!row.length,!!sides[i][k],r.name+' building side');
  assert.equal(data.subarray(k*n*4,(k+1)*n*4).some(x=>x!==0),!!sides[i][k],r.name+' reflections');
  for(let j=1;j<row.length;j++)assert(row[j].z>row[j-1].z);
 }
 const seen=new Set();
 for(let z=0;z<=r.km*1000;z+=17.43){
  for(const m of info.frame(i,z)){
   assert(m.calls.length<=m.max,m.g.name+' overflow '+m.calls.length+' > '+m.max);
   for(const args of m.calls)assert(args.every(Number.isFinite));
   seen.add(m.g.name);
  }
 }
 console.log('PASS',r.name,lots.map(a=>a.length).join('/'),[...seen].join(' '));
}
