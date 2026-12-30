const gold={stage:'gold',seed:7,eye:.9,pitch:.1,fov:.68,focus:1.75,lens:.0085,near:.8,lod0:3.4,lod1:12,far:75,density:[230,230,130],farScale:1.4,height:.8,vary:.11,scale:1.12,nod:[.25,1.5],wind:.25,spread:1.5,
 sun:[-.5,.13,-1],sunCol:'#ffcf8c',sunPow:2.3,skyTop:'#c3d6e2',skyLow:'#f7e6cb',glow:'#ffcb82',glowPow:.8,sunSize:1.6,hazeCol:'#ead7b9',haze:.013,stem:'#b98a3c',grain:'#c48a30',awn:'#dcae5e',leaf:'#a67c3c',amb:'#bccbd8',ambPow:.62,canopy:.84,k:6,soil:'#4a3820',farCol:'#c08c3c',farY:.74,hill:'#4f5e62',exp:1};
const front={...gold,cut:1,near:.42,maxd:.8,lod0:.8,lod1:.9,far:1,density:[95,0,0],seed:33,height:.72};
const frost={...gold,stage:'frost',eye:.62,pitch:-.1,focus:1.6,lens:.007,near:.35,lod0:4,lod1:14,far:60,density:[210,210,130],farScale:1.5,rows:.19,height:.15,vary:.3,scale:1.15,nod:[.1,.5],wind:0,spread:6.28,frost:1,
 sun:[.42,.12,-1],sunCol:'#ffd6b8',sunPow:1.7,skyTop:'#a9c1d8',skyLow:'#efe0d8',glow:'#ffd3b4',glowPow:.55,sunSize:1.2,hazeCol:'#dfdde2',haze:.03,leaf:'#5f7d3a',amb:'#a9bfdc',ambPow:.85,canopy:.12,k:7,soil:'#6a543f',farCol:'#a9b0b4',farY:.08,hill:'#4d5f74',groundLight:[.95,.86,.82],exp:1.05};
const green={...gold,stage:'green',eye:.8,pitch:.02,height:.66,seed:11,nod:[.05,.5],vary:.09,scale:.95,density:[260,260,170],
 sun:[-.7,.42,-1],sunCol:'#fff0cf',sunPow:2,skyTop:'#9cc3e0',skyLow:'#e9f0ee',glow:'#fff0cf',glowPow:.4,sunSize:.5,hazeCol:'#dbe7e2',haze:.013,stem:'#7f9c3e',grain:'#93ad48',awn:'#b4c468',leaf:'#5d8a34',amb:'#b7cfe0',ambPow:.75,canopy:.7,k:6,soil:'#32401f',farCol:'#83a043',farY:.62,hill:'#48645c'};
const dusk={...gold,seed:15,eye:.82,pitch:.13,focus:1.6,sun:[.35,.045,-1],sunCol:'#ffb184',sunPow:.95,skyTop:'#2f3d58',skyLow:'#cf9f86',glow:'#ff9d62',glowPow:.55,sunSize:1.2,hazeCol:'#b98a78',haze:.014,amb:'#6d7ba0',ambPow:.42,hill:'#2c3347',farCol:'#8a5f38',exp:.95};
const base={yaw:36,elev:27,target:[0,4.1,0],dist:60,clay:'#d9dad6',gold:'#eeb11c',bump:'#4a3018',num:'#f4f1e8',floor:'#d6d8d5',sun:[-.62,.72,.42],sunCol:'#fff1dc',sunPow:3.5,sky:'#e6ebf0',skyPow:.9,exp:.93};
const layer={...base,ortho:7.4,gap:.7};
const hero={...base,yaw:33,elev:23,fov:25,dist:46,target:[-5.4,3.9,0],balls:1,props:1,win:1,lens:.16,focus:43};
const tall={...hero,yaw:33,elev:31,fov:41,dist:47,target:[.2,9.4,0]};
export default{tall,gold,front,frost,green,dusk,layer,hero};
