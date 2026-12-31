// node balls.mjs   drops the game pieces into the hopper and saves every position to balls.json
// Robot units (about 4 inches), so gravity is the real thing. The render script draws each ball where it comes to rest.
import fs from 'node:fs';
const N=+(process.argv[3]||19),R=.75,G=96.5,HZ=60,SUB=40,dt=1/HZ/SUB,BOUNCE=.42,FLOOR=2.06;
const BOX={x:[-3.03,3.03],z:[-3.27,1.47]}; // inside of the clear panels, and the back of the shooter
let seed=+(process.argv[2]||7);const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const balls=Array.from({length:N},(_,i)=>({t:i*.062+rnd()*.03,p:[(rnd()-.5)*3.6,14.5+rnd()*1.5,-.9+(rnd()-.5)*2.2],v:[(rnd()-.5)*5,-6,(rnd()-.5)*4]}));
const frames=[];let still=0,time=0;
while(frames.length<HZ*6&&still<20){
 frames.push(balls.map(b=>b.p.map(v=>Math.round(v*100))));
 for(let s=0;s<SUB;s++){time+=dt;const on=balls.filter(b=>time>b.t);
  for(const b of on){b.v[1]-=G*dt;for(let k=0;k<3;k++)b.p[k]+=b.v[k]*dt}
  for(let it=0;it<4;it++){
   for(const b of on){
    if(b.p[1]<FLOOR+R){b.p[1]=FLOOR+R;if(b.v[1]<0)b.v[1]=b.v[1]<-3?-b.v[1]*BOUNCE:0;b.v[0]*=.997;b.v[2]*=.997}
    // the shooter leans over the back of the hopper: a flat panel with a roller above it
    if(b.p[1]>3.2&&b.p[1]<4.6&&b.p[2]>1.26-R){b.p[2]=1.26-R;if(b.v[2]>0)b.v[2]*=-BOUNCE}
    {const y=b.p[1]-4.52,z=b.p[2]-1.12,l=Math.hypot(y,z);if(l<R+.22){const f=(R+.22)/l,vn=(b.v[1]*y+b.v[2]*z)/l;b.p[1]=4.52+y*f;b.p[2]=1.12+z*f;if(vn<0){b.v[1]-=1.3*vn*y/l;b.v[2]-=1.3*vn*z/l}}}
    if(b.p[1]<5.6)for(const[k,[lo,hi]]of[[0,BOX.x],[2,BOX.z]]){if(b.p[k]<lo+R){b.p[k]=lo+R;if(b.v[k]<0)b.v[k]*=-BOUNCE}if(b.p[k]>hi-R){b.p[k]=hi-R;if(b.v[k]>0)b.v[k]*=-BOUNCE}}}
   for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const a=on[i],b=on[j],d=[0,1,2].map(k=>b.p[k]-a.p[k]),l=Math.hypot(...d);if(l>=2*R||l===0)continue;
    const n=d.map(v=>v/l),push=(2*R-l)/2,rel=n.reduce((s,v,k)=>s+v*(b.v[k]-a.v[k]),0);for(let k=0;k<3;k++){a.p[k]-=n[k]*push;b.p[k]+=n[k]*push}
    if(rel<0){const e=rel<-3?BOUNCE:0,imp=-(1+e)*rel/2;for(let k=0;k<3;k++){a.v[k]-=n[k]*imp;b.v[k]+=n[k]*imp}}}}
  for(const b of on)for(let k=0;k<3;k++)b.v[k]*=1-.9*dt}
 if(time>balls[N-1].t+.8){const m=Math.max(...balls.map(b=>Math.hypot(...b.v)));still=m<.9?still+1:0}}
// ease the last tremble out, so every ball ends exactly where it is drawn
const end=frames.at(-1),k=14;for(let i=1;i<=k;i++){const f=frames[frames.length-1-k+i];if(f)f.forEach((p,b)=>p.forEach((v,a)=>{p[a]=Math.round(v+(end[b][a]-v)*(i/k))}))}
const top=Math.max(...end.map(p=>p[1]))/100;console.log(frames.length,'frames',(frames.length/HZ).toFixed(2)+'s','highest ball centre',top,'layers',end.map(p=>(p[1]/100).toFixed(1)).sort().join(' '));
fs.writeFileSync(new URL('./balls.json',import.meta.url),JSON.stringify({hz:HZ,r:R,frames}));
