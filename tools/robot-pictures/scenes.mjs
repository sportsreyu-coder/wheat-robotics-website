// Every picture on the site. Distances are in robot units (about 4 inches). The robot stands at 0,0.
// Robot parts are added up: 1 bumpers, 2 drive base and bellypan, 4 electronics, 8 intake and hopper,
// 16 shooter and net, 32 balls in the hopper, 64 loose balls.
const base={clay:'#dcddd9',gold:'#f3bd16',bump:'#9e1b1a',num:'#f7f5ef',floor:'#6f6e72',env:'#cfc6b6',envPow:.55,sky:'#e6e9ec',skyPow:1.05,sunCol:'#ffe6c2',sunPow:5.6,soft:.09,exp:1};
export const field={...base,room:2,roomYaw:-9,wallCol:'#ebe8e0',seat:'#e0d3b4',seat2:'#ddd4c4',band:'#cfc3af',spot:[24,.62]};
export const shop={...base,room:1,roomYaw:-6,floor:'#85878b',wallCol:'#d9d6cd',seat2:'#a9845a',spot:[20,.6]};
export const night={...field,sunCol:'#ffd9a6',sunPow:10,sky:'#7d7488',skyPow:.16,env:'#4a3020',envPow:.14,wallCol:'#4a3526',seat:'#7a5a2c',seat2:'#5a4430',band:'#2e2018',soft:.12,spot:[13,.04]};
// camera: h height, d distance, yaw around the robot, x how far right the robot sits, pitch, fov
const cam=(o)=>({h:7.6,d:26,yaw:42,x:2.7,pitch:-.095,fov:.5,lens:.07,sun:[-1,.95,.5],...o});
const PLACE={room:1,lens:.5,n:120,scale:.6,bounces:2};
// the place is drawn at a smaller size with a wide-open lens so it goes soft, the robot with a sharp one
const whole=(size,look,c,has,file,loose=[],q=.84)=>({size,look,cam:cam(c),has,loose,layers:{back:PLACE,bot:{show:has,n:128}},out:[[file,['back','bot'],q]]});
// One month of the season. Every month shares this camera, so new parts can drop onto the robot.
// has: all parts, old: parts from the months before, fresh: parts added now. CROP matches .month .part in css/styles.css.
const CROP=[.38,.3,.6,.66];
const month=(file,look,has,old,fresh,loose=[])=>({size:[2200,1375],look,cam:cam({x:4.1,d:27.5,pitch:-.115}),has,loose,
 layers:{back:PLACE,...(old?{old:{prim:old,show:old}}:{}),fresh:{show:fresh}},
 out:[[file,['back'],.84],...(old?[[file+'-old',['old'],.86,CROP]]:[]),[file+'-new',['fresh'],.86,CROP]]});
// Match day: the hopper is empty until the balls land in it. The front layer is laid over them, so they end up behind the shooter.
const fall=m=>({...m,balls:true,layers:{back:m.layers.back,old:m.layers.old,front:{prim:31,show:31,front:1}},out:[m.out[0],m.out[1],['match-front',['front'],.86,CROP]]});
const head=(id,look,yaw,has,loose,more)=>whole([2200,1240],look,{yaw,x:4.7,d:23.6,pitch:-.16,...more},has,'head-'+id,loose);
export const scenes={
 hero:whole([2560,1760],field,{d:27,x:3.2,pitch:-.108},127,'hero',[[-7.6,2.2],[6.6,5.2]]),
 near:{size:[1400,962],look:field,cam:cam({focus:22,d:27,x:3.2,pitch:-.108}),has:64,loose:[[-6.25,17,4.25]],layers:{ball:{show:64,lens:.42,wide:1,n:200}},out:[['hero-near',['ball'],.8]]},
 tall:whole([1000,1900],field,{x:0,fov:1,pitch:.094},127,'hero-tall',[[-5.6,6.2],[6.6,4.4]]),
 january:month('january',shop,2,0,2),
 february:month('february',shop,14,2,12),
 march:month('march',shop,31,14,17),
 match:fall(month('match',field,63,31,32)), // the balls fall in: see balls.mjs
 night:whole([2560,1900],night,{x:0,d:35,pitch:-.1},127,'night',[[-8,2.6],[7.6,4]]),
 about:head('about',field,-44,127,[[-7,4.5],[5.5,6]]),
 programs:head('programs',shop,219,14,[],{d:19.5,x:3.9,pitch:-.2}),
 involved:head('get-involved',field,216,127,[[-6.6,5.2],[1.8,8.4]]),
 contact:head('contact',shop,16,63),
};
