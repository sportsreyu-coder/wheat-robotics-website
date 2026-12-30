import P from './presets.mjs';
// ---- light and crop for each part of the year. The camera is the same height all year. ----
const cam={eye:.98,pitch:0,fov:.56,lens:.011,focus:4.8,near:.75,lod0:6.2,lod1:16,far:75};
export const gold={...P.gold,...cam,density:[150,190,130],scale:1.42,spread:1.7,vary:.13,height:.76,canopy:.8,sun:[-1,.5,-.34],sunCol:'#ffd296',sunPow:2.5,sunSize:.6,glowPow:.75,path:[.94,.98,5.9],straw:[340,1500],litter:'#c79c56',farY:.72};
export const goldLook={clay:'#dcddd9',gold:'#f0b41c',bump:'#4a3018',num:'#f4f1e8',floor:'#8a6a3a',sunCol:'#ffd9a4',sunPow:6.4,sky:'#cfdbe6',skyPow:1.1,env:'#d0a050',envPow:.5,exp:1};
export const frost={...P.frost,...cam,lod0:5,lod1:14,far:60,sun:[-1,.4,-.5],sunSize:.5,sunPow:1.75,path:[.94,.98,75],canopy:.12};
export const frostLook={...goldLook,floor:'#7d746c',sunCol:'#ffe3d0',sunPow:4.6,sky:'#bccde4',skyPow:1.25,env:'#c3c6cf',envPow:.72};
export const sprout={...frost,frost:0,seed:19,scale:2.3,vary:.35,density:[170,170,110],sunCol:'#fff0d8',sunPow:2.1,skyTop:'#a4c2dc',skyLow:'#e6e8e6',glow:'#ffeccb',glowPow:.45,hazeCol:'#d6dcda',haze:.018,leaf:'#6f9a3e',amb:'#b4c9dc',ambPow:.8,soil:'#5b4430',farCol:'#8fa564',hill:'#4c6068',groundLight:[1.05,1,.94],canopy:.16};
export const sproutLook={...goldLook,floor:'#6b523a',sunCol:'#fff0dc',sunPow:5.6,sky:'#c6d7e6',skyPow:1.15,env:'#a3ad78',envPow:.5};
export const green={...P.green,...cam,lens:.011,density:[170,210,150],scale:1.25,height:.62,canopy:.66,sun:[-1,.62,-.3],farY:.58,path:[.94,.98,5.9],straw:[0,60],litter:'#7a6440',soil:'#4a3a24'};
export const greenLook={...goldLook,floor:'#5f4f30',sunCol:'#fff2da',sunPow:6.2,sky:'#c2d8ea',skyPow:1.15,env:'#86a04a',envPow:.5};
export const dusk={...P.dusk,...cam,density:[150,190,130],scale:1.42,spread:1.7,height:.76,canopy:.8,sun:[.42,.1,-1],path:[0,.95,10],straw:[340,1300],litter:'#a5783f',farY:.72,ambPow:.5};
export const duskLook={...goldLook,floor:'#5b4028',sunCol:'#ffa877',sunPow:7,sky:'#a89ab4',skyPow:.95,env:'#a8683e',envPow:.5};
export const bot={scale:.155,x:.94,z:-5,yaw:42};
export const loose=[[-1.12,.5],[.94,.5],[.3,1.3]];
const FRONT=d=>({wheat:{cut:1,maxd:d,near:.75},n:72});
export const whole=(size,wheat,robot,file,q=.86,front)=>({size,wheat,robot,layers:{back:{wheat:{},n:96},shadow:{robot:{mode:1},n:64},bot:{robot:{},n:128},...(front?{front:FRONT(front)}:{})},out:[[file,['back',['shadow',.9],'bot',...(front?['front']:[])],q]]});
// Robot parts are added up: 1 bumpers, 2 drive base and bellypan, 4 electronics, 8 intake and hopper,
// 16 shooter and net, 32 balls in the hopper, 64 loose balls. month(file, field, light, all parts, parts so far, new parts)
// The crops match .month .part and .month .part.wide in css/styles.css.
const CROP=[.49,.36,.42,.58];
const month=(f,wheat,look,has,old,fresh,balls,crop=CROP)=>({size:[2200,1375],wheat,robot:{...bot,look,has,loose:balls||[]},
 layers:{back:{wheat:{},n:96},shadow:{robot:{mode:1},n:64},...(old?{old:{robot:{prim:old,show:old},n:128}}:{}),fresh:{robot:{show:fresh},n:128}},
 out:[[f,['back',['shadow',.9]],.84],...(old?[[f+'-old',['old'],.86,CROP]]:[]),[f+'-new',['fresh'],.86,crop]]});
export const H={...gold,fov:.6126,pitch:.035};
export const scenes={
 hero:whole([2560,1760],{...H,path:[.86,1.16,5.9]},{...bot,look:goldLook,has:127,loose},'hero',.8,3.3),
 near:{size:[1120,770],wheat:{...H,cut:1,near:.5,maxd:1.5,lod0:1.5,lod1:1.6,lens:.017,density:[30,0,0],seed:21,height:.78},robot:bot,layers:{n:{wheat:{},n:200}},out:[['hero-near',['n'],.55]]},
 tall:whole([1000,1900],{...gold,fov:.70,pitch:.075,path:[0,.98,5.9]},{...bot,x:0,z:-5.2,scale:.137,yaw:38,look:goldLook,has:127,loose:[[-.72,.62],[.42,1.1]]},'hero-tall',.86,4.1),
 january:month('january',frost,frostLook,2,0,2),
 february:month('february',sprout,sproutLook,14,2,12),
 march:month('march',green,greenLook,31,14,17),
 harvest:month('harvest',gold,goldLook,127,31,96,loose,[.4,.36,.6,.64]), // wider, so the loose balls fit
 dusk:whole([2560,1900],{...dusk,fov:.7,pitch:.03,focus:8.2},{...bot,x:0,z:-8.2,scale:.17,look:duskLook,has:63},'dusk',.86,7.2),
 about:whole([2200,1240],{...green,fov:.5,pitch:.0,focus:6.6,height:.46,canopy:.5,path:[1.45,.98,30],seed:4},{...bot,x:1.45,z:-6.6,scale:.17,yaw:-44,look:greenLook,has:31},'head-about',.84,5.6),
 programs:whole([2200,1240],{...sprout,fov:.48,pitch:-.035,path:[.98,.98,75],seed:8,focus:5.3},{...bot,x:.98,z:-5.3,yaw:219,look:sproutLook,has:14},'head-programs',.84),
 involved:whole([2200,1240],{...gold,fov:.46,pitch:-.01,path:[.95,1.12,5.8],seed:12,focus:4.4},{...bot,x:.95,z:-4.7,yaw:219,look:goldLook,has:127,loose:[[-.95,.62],[.28,1.22]]},'head-get-involved',.84,3.4),
 contact:whole([2200,1240],{...frost,fov:.48,pitch:-.035,path:[.98,.98,75],seed:3,focus:5.3},{...bot,x:.98,z:-5.3,yaw:-40,look:frostLook,has:2},'head-contact',.84)};
