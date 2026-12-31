// node render.mjs scene[,scene] [size 0-1] [quality of sampling 0-1] [output folder]
// See README.md. Run one of these at a time: each picture uses the whole graphics chip.
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';import{createRequire}from'node:module';import{scenes}from'./scenes.mjs';import sim from'./balls.json' with{type:'json'};
const{chromium}=createRequire(import.meta.url)('playwright-core');
const launch=()=>chromium.launch({headless:true,channel:'chromium',args:[...(process.platform==='darwin'?['--use-angle=metal']:[]),'--ignore-gpu-blocklist','--enable-gpu']});

const here=path.dirname(fileURLToPath(import.meta.url)),[names,k='1',sq='.6',outDir='out']=process.argv.slice(2);
if(!names||names.split(',').some(n=>!scenes[n])){console.log('Choose from:',Object.keys(scenes).join(', '));process.exit(1)}
fs.mkdirSync(path.join(here,outDir),{recursive:true});
const b=await launch();const pg=async f=>{const p=await b.newPage();p.on('console',m=>console.log(m.text()));p.setDefaultTimeout(0);await p.goto('file://'+path.join(here,f));return p};
const mixP=await b.newPage();await mixP.setContent('<canvas></canvas>');
const run=async(P,w,h,n,full)=>{const p=await pg('robot.html');await p.waitForFunction(()=>window.render);await p.evaluate(a=>window.render(...a),[P,w,h,n]);const u=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));
 // a lost graphics chip gives an empty picture without an error: a place must be solid in the corners, a robot must have something in it
 const okay=await p.evaluate(async([u,full])=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=64;c.height=40;const g=c.getContext('2d');g.drawImage(i,0,0,64,40);const d=g.getImageData(0,0,64,40).data;let n=0;for(let k=3;k<d.length;k+=4)n+=d[k]>250;return full?n===2560:d.some((v,k)=>k%4===3&&v>0)},[u,full]);if(!okay)throw Error('EMPTY picture');await p.close();return u};
const cam=c=>{const y=c.yaw*Math.PI/180,X=[Math.cos(y),0,-Math.sin(y)],Z=[Math.sin(y),0,Math.cos(y)],t=v=>[0,1,2].map(i=>v[0]*X[i]+(i===1?v[1]:0)+v[2]*Z[i]),S=Math.sin(c.pitch),C=Math.cos(c.pitch);
 return{eye:t([-c.x,c.h,c.d]),F:t([0,S,-C]),R:X,U:t([0,C,S]),R0:X,sun:t(c.sun),at:t,tan:Math.tan(c.fov/2),lens:c.lens,focus:c.focus||c.d-3.5}};
// the part of the frame the robot (or its shadow) can reach, so the rest is skipped
const box=(c,asp,L)=>{const g=4.7,pts=[];for(const x of[-g,g])for(const z of[-g,g])for(const y of[0,5.8])pts.push([x,y,z]);for(const[x,y,z]of L)for(const d of[-1.4,1.4])pts.push([x+d,y+d,z],[x+d,y-d,z]);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],q=pts.map(p=>{const v=p.map((n,i)=>n-c.eye[i]),d=Math.max(dot(v,c.F),1);return[.5+dot(v,c.R)/d/c.tan/asp/2,.5+dot(v,c.U)/d/c.tan/2]});return[Math.min(...q.map(a=>a[0]))-.02,Math.min(...q.map(a=>a[1]))-.02,Math.max(...q.map(a=>a[0]))+.02,Math.max(...q.map(a=>a[1]))+.02]};
// where a ball shows up in the picture: centre and radius, as shares of the width and height
const see=(c,asp,p)=>{const v=p.map((n,i)=>n-c.eye[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],d=dot(v,c.F);return{x:.5+dot(v,c.R)/d/c.tan/asp/2,y:.5+dot(v,c.U)/d/c.tan/2,r:sim.r/Math.sqrt(d*d-sim.r**2)/c.tan/2,d}};
const ballBox=(c,asp,p)=>{const q=see(c,asp,p),m=q.r*1.25;return[q.x-m/asp,q.y-m,q.x+m/asp,q.y+m]};
// The falling balls: one sheet with every ball lit as it lies in the hopper, plus one ball in the open air, and the path of each.
const CELL=176;
const ballSheet=async(s,c,w,h,n)=>{const asp=w/h,rest=sim.frames.at(-1).map(p=>p.map(v=>v/100)),{at,...cm}=c,pics=[];
 for(let i=0;i<=rest.length;i++){const air=i===rest.length,p=air?[0,7.5,-.6]:rest[i];pics.push([await run({...s.look,balls:air?[...rest.slice(0,-1),p]:rest,only:air?rest.length-1:i,has:air?0:s.has,prim:2048,show:32,cam:cm,box:ballBox(c,asp,p),loose:[]},w,h,n(128),false),see(c,asp,p)])}
 const cols=7,rows=Math.ceil(pics.length/cols),d=await mixP.evaluate(async([pics,w,h,C,cols,rows])=>{const c=document.querySelector('canvas');c.width=C*cols;c.height=C*rows;const g=c.getContext('2d');g.imageSmoothingQuality='high';for(const[k,[u,q]]of pics.entries()){const i=new Image();i.src=u;await i.decode();const R=q.r*h*1.12;g.drawImage(i,q.x*w-R,(1-q.y)*h-R,2*R,2*R,k%cols*C,Math.floor(k/cols)*C,C,C)}return c.toDataURL('image/webp',.86)},[pics,w,h,CELL,cols,rows]);
 fs.writeFileSync(path.join(here,outDir,'match-balls.webp'),Buffer.from(d.split(',')[1],'base64'));
 // paths as shares of the picture, times 5000: x, y of the centre and the radius (both by width), and how near it is
 const track=sim.frames.map(f=>f.flatMap(p=>{const q=see(c,asp,p.map(v=>v/100));return[Math.round(q.x*5000),Math.round((1-q.y)/asp*5000),Math.round(q.r/asp*5000),Math.round(q.d*50)]}));
 fs.writeFileSync(path.join(here,outDir,'match-balls.json'),JSON.stringify({hz:sim.hz,balls:rest.length,cols,cell:CELL,pad:1.12,track}));console.log(' -> match-balls')};
try{for(const nm of names.split(',')){const s=scenes[nm],t0=Date.now(),w=Math.round(s.size[0]*k),h=Math.round(s.size[1]*k),n=q=>Math.max(4,Math.round(q*sq)),got={},c=cam(s.cam),balls=(s.loose||[]).map(([x,z,y=.75])=>c.at([x,y,z]));
 // room: draw the place too, with the robot's shadow in it. Without it only the listed robot parts are drawn, on a clear background.
 for(const[key,L]of Object.entries(s.layers)){const t=Date.now(),{at,...cm}=c,show=L.show||0;cm.lens=L.lens??c.lens;
  const z=L.scale||1;got[key]=await run({...s.look,...(s.balls?{balls:sim.frames.at(-1).map(p=>p.map(v=>v/100))}:{}),front:L.front,only:L.only,bounces:L.bounces,has:s.has,prim:L.room?show|1792:L.only!=null?2048:L.prim??s.has,show:show|(L.room?896:0),cam:cm,box:L.room||L.wide?null:L.only!=null?ballBox(c,w/h,L.at):box(c,w/h,balls),loose:balls},Math.round(w*z),Math.round(h*z),n(L.n||128),!!L.room);
  console.log(nm,key,((Date.now()-t)/1000).toFixed(1)+'s')}
 if(s.balls)await ballSheet(s,c,w,h,n);
 for(const[file,list,q=.84,crop]of s.out){const d=await mixP.evaluate(async([urls,w,h,q,crop])=>{const c=document.querySelector('canvas');const[x0,y0,cw,ch]=(crop||[0,0,1,1]).map((v,i)=>Math.round(v*(i%2?h:w)));c.width=cw;c.height=ch;const g=c.getContext('2d');g.clearRect(0,0,cw,ch);for(const[u,o]of urls){const i=new Image();i.src=u;await i.decode();g.globalAlpha=o;g.imageSmoothingQuality='high';g.drawImage(i,-x0,-y0,w,h)}return c.toDataURL('image/webp',q)},[list.map(x=>Array.isArray(x)?[got[x[0]],x[1]]:[got[x],1]),w,h,q,crop]);
  const f=path.join(here,outDir,file+'.webp');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log(' ->',file,Math.round(fs.statSync(f).size/1024)+'KB')}
 console.log(nm,'total',((Date.now()-t0)/1000).toFixed(1)+'s')}}finally{await b.close()}
