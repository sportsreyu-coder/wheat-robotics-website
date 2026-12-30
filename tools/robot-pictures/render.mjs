// node render.mjs scene[,scene] [size 0-1] [quality of sampling 0-1] [output folder]
// See README.md. Run one of these at a time: each picture uses the whole graphics chip.
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';import{createRequire}from'node:module';import{scenes}from'./scenes.mjs';
const{chromium}=createRequire(import.meta.url)('playwright-core');
const launch=()=>chromium.launch({headless:true,channel:'chromium',args:[...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist','--enable-gpu']});

const here=path.dirname(fileURLToPath(import.meta.url)),[names,k='1',sq='.6',outDir='out']=process.argv.slice(2);
if(!names||names.split(',').some(n=>!scenes[n])){console.log('Choose from:',Object.keys(scenes).join(', '));process.exit(1)}
fs.mkdirSync(path.join(here,outDir),{recursive:true});
const b=await launch();const pg=async f=>{const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.setDefaultTimeout(0);await p.goto('file://'+path.join(here,f));return p};
const mixP=await b.newPage();await mixP.setContent('<canvas></canvas>');
const run=async(f,P,w,h,n)=>{const p=await pg(f);await p.waitForFunction(()=>window.render);await p.evaluate(a=>window.render(...a),[P,w,h,n]);const u=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));
 // a lost graphics chip gives an empty picture without an error: a field must be solid in the corners, a robot must have something in it
 const full=f==='wheat.html'&&!P.cut;const okay=await p.evaluate(async([u,full])=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=64;c.height=40;const g=c.getContext('2d');g.drawImage(i,0,0,64,40);const d=g.getImageData(0,0,64,40).data;let n=0;for(let k=3;k<d.length;k+=4)n+=d[k]>250;return full?n===2560:d.some((v,k)=>k%4===3&&v>0)},[u,full]);if(!okay)throw Error('EMPTY picture from '+f);await p.close();return u};
const cam=(W,r)=>{const u=1/r.scale,y=r.yaw*Math.PI/180,X=[Math.cos(y),0,-Math.sin(y)],Z=[Math.sin(y),0,Math.cos(y)],c=v=>[0,1,2].map(i=>v[0]*X[i]+v[1]*(i===1?1:0)+v[2]*Z[i]),F=[0,Math.sin(W.pitch),-Math.cos(W.pitch)],U=[0,Math.cos(W.pitch),Math.sin(W.pitch)];
 return{eye:c([-r.x*u,W.eye*u,-r.z*u]),F:c(F),R:X,U:c(U),R0:X,sun:c(r.sun||W.sun),tan:Math.tan(W.fov/2),lens:W.lens*u,focus:W.focus*u}};
// the part of the frame the robot (or its shadow) can reach, so the rest is skipped
const box=(c,asp,L,shadow)=>{const g=shadow?13:4.7,pts=[];for(const x of[-g,g])for(const z of[-g,g])for(const y of shadow?[0]:[0,5.8])pts.push([x,y,z]);for(const[x,y,z]of L)for(const d of[-1.4,1.4])pts.push([x+d,y+d,z],[x+d,y-d,z]);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],q=pts.map(p=>{const v=p.map((n,i)=>n-c.eye[i]),d=Math.max(dot(v,c.F),1);return[.5+dot(v,c.R)/d/c.tan/asp/2,.5+dot(v,c.U)/d/c.tan/2]});return[Math.min(...q.map(a=>a[0]))-.02,Math.min(...q.map(a=>a[1]))-.02,Math.max(...q.map(a=>a[0]))+.02,Math.max(...q.map(a=>a[1]))+.02]};
try{for(const nm of names.split(',')){const s=scenes[nm],t0=Date.now(),w=Math.round(s.size[0]*k),h=Math.round(s.size[1]*k),n=q=>Math.max(4,Math.round(q*sq)),W=s.wheat,got={};
 for(const[key,L]of Object.entries(s.layers)){const t=Date.now();
  if(L.wheat)got[key]=await run('wheat.html',{...W,...L.wheat},w,h,n(L.n||48));
  else{const r=s.robot,u=1/r.scale,p=W.path;const c=cam(W,r),balls=(r.loose||[]).map(([x,z])=>{const y=r.yaw*Math.PI/180;return[(x*Math.cos(y)+z*Math.sin(y))*u,.75,(-x*Math.sin(y)+z*Math.cos(y))*u]});got[key]=await run('robot.html',{...r.look,has:r.has,...L.robot,cam:c,box:box(c,w/h,balls,L.robot.mode===1),wall:p?[(p[0]-p[1]-r.x)*u,(p[0]+p[1]-r.x)*u,W.canopy*u*.95,r.leak??.12]:null,loose:balls},w,h,n(L.n||64))}
  console.log(nm,key,((Date.now()-t)/1000).toFixed(1)+'s')}
 for(const[file,list,q=.84,crop]of s.out){const d=await mixP.evaluate(async([urls,w,h,q,crop])=>{const c=document.querySelector('canvas');const[x0,y0,cw,ch]=(crop||[0,0,1,1]).map((v,i)=>Math.round(v*(i%2?h:w)));c.width=cw;c.height=ch;const g=c.getContext('2d');g.clearRect(0,0,cw,ch);for(const[u,o]of urls){const i=new Image();i.src=u;await i.decode();g.globalAlpha=o;g.drawImage(i,-x0,-y0)}return c.toDataURL('image/webp',q)},[list.map(x=>Array.isArray(x)?[got[x[0]],x[1]]:[got[x],1]),w,h,q,crop]);
  const f=path.join(here,outDir,file+'.webp');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(' ->',file,Math.round(fs.statSync(f).size/1024)+'KB')}
 console.log(nm,'total',((Date.now()-t0)/1000).toFixed(1)+'s')}}finally{await b.close()}
