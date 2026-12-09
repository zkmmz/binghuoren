// Each chapter owns its complete collision geometry. Coordinates are shared 960×640.
const platform=(x,y,w,requires)=>({x,y,w,h:14,requires});
const wall=(x,y,w,h)=>({x,y,w,h});
const sealGate=(id,x,y,h,requires,any)=>({id,x,y,w:20,h,requires,any});
const shrine=(id,x,y,kind,actor,requires=[],extra={})=>({id,x,y,kind,actor,requires,hold:.65,...extra});
const goalPair=(x,y,requires)=>[{x,y,actor:0,requires},{x:x+60,y,actor:1,requires}];
const LEVELS=[
 {name:'双庭石门',shape:'双房间 · 互相开门',hint:'冰在左庭握拳开火侧门；火进入中央下室张掌；冰登台踩开关，放下火侧楼梯。',
  spawns:[{x:100,y:584},{x:850,y:584}],
  platforms:[platform(20,600,920),platform(160,545,110),platform(280,490,110),platform(350,435,120),platform(400,380,230),platform(730,545,100),platform(640,490,105),platform(560,435,100,['stairs'])],
  walls:[wall(470,180,20,330)],gates:[sealGate('low',470,510,90,['ice-lock']),sealGate('hall',275,380,220,['statue'])],
  nodes:[shrine('ice-lock',130,584,'fist',0),shrine('statue',360,584,'palm',1,['ice-lock'])],
  plates:[{id:'stairs',x:405,y:435,w:46,latch:true,requires:['statue'],actor:0}],goals:goalPair(450,364,['stairs']),checkpoints:[{x:405,y:419,requires:['statue']}],keys:[],hazards:[],crates:[],orbs:[],gems:[{x:220,y:515},{x:780,y:515}]},
 {name:'双岔水道',shape:'Y 形分岔 · 元素专属通道',hint:'冰走左水道，火走右火道；两侧机关解除对方的支路门，拿钥印后到上层捏合插锁。',
  spawns:[{x:430,y:584},{x:530,y:584}],
  platforms:[platform(300,600,360),platform(190,535,130),platform(80,470,140),platform(20,405,170),platform(100,340,140),platform(220,275,140),platform(340,210,280),platform(640,535,130),platform(740,470,140),platform(770,405,170),platform(720,340,140),platform(600,275,140)],
  walls:[],gates:[sealGate('water-branch',200,270,135,['fire-pin']),sealGate('fire-branch',740,270,135,['ice-light'])],
  nodes:[shrine('ice-light',90,389,'palm',0),shrine('fire-pin',870,389,'pinch',1),shrine('socket-ice',430,194,'pinch',0,[],{action:'socket',item:'ice-key'}),shrine('socket-fire',530,194,'pinch',1,[],{action:'socket',item:'fire-key'})],
  plates:[],goals:goalPair(450,194,['socket-ice','socket-fire']),checkpoints:[{x:140,y:324,actor:0},{x:820,y:324,actor:1}],
  keys:[{id:'ice-key',x:285,y:250,actor:0},{id:'fire-key',x:675,y:250,actor:1}],hazards:[{x:40,y:405,w:95,type:'water'},{x:810,y:405,w:95,type:'lava'}],crates:[],orbs:[],gems:[{x:135,y:440},{x:825,y:440}]},
 {name:'根井升降',shape:'中央竖井 · 电梯与折叠梯',hint:'火张掌把冰送到中层；冰握拳放下返程梯。两人会合后，在电梯上比 V 前往上层。各层有召回面板。',
  spawns:[{x:475,y:584},{x:180,y:584}],
  platforms:[platform(20,600,920),platform(40,420,300),platform(560,420,370),platform(560,240,370),platform(240,535,100,['mid-lock']),platform(320,480,100,['mid-lock'])],
  walls:[],gates:[],
  lifts:[{id:'root-lift',x:420,y:600,w:120,h:14,stops:[600,420,240],speed:55}],
  nodes:[shrine('call-mid',200,584,'palm',1,[],{action:'lift',lift:'root-lift',stop:1,repeat:true}),shrine('mid-lock',650,404,'fist',0),shrine('ride-top',0,0,'peace',null,['mid-lock'],{action:'lift',lift:'root-lift',stop:2,repeat:true,attached:'root-lift'}),shrine('recall-bottom',300,584,'fist',null,['mid-lock'],{action:'lift',lift:'root-lift',stop:0,repeat:true}),shrine('recall-mid',600,404,'palm',null,['mid-lock'],{action:'lift',lift:'root-lift',stop:1,repeat:true}),shrine('recall-top',600,224,'palm',null,['mid-lock'],{action:'lift',lift:'root-lift',stop:2,repeat:true})],
  plates:[],goals:goalPair(820,224,['mid-lock','lift-top']),checkpoints:[{x:650,y:404},{x:720,y:224}],keys:[],hazards:[],crates:[],orbs:[],gems:[{x:300,y:390},{x:850,y:210}]},
 {name:'折光回廊',shape:'三层 S 形 · 推光源与转镜',hint:'捏合将能源箱放入底层金色槽，点亮上方光源。沿右端登上中层：①镜调至 135°，将向下的光反射向左；②镜调至 45°，将光反射向上方接收器。比 V 切换角度，松手后张掌锁定；两镜锁定后登顶。',optics:{source:{x:650,y:250},receiver:{x:350,y:255},angles:{one:[0,135,90],two:[0,90,45]}},
  spawns:[{x:80,y:584},{x:140,y:584}],
  platforms:[platform(20,600,920),platform(800,535,120),platform(710,470,110),platform(140,405,670),platform(85,340,110),platform(170,275,120),platform(280,210,640)],
  walls:[],gates:[sealGate('mirror-door',490,300,105,['mirror-one']),sealGate('upper-door',215,200,205,['mirror-two'])],
  nodes:[shrine('mirror-one-turn',650,389,'peace',null,['source'],{action:'mirror',mirror:'one',repeat:true}),shrine('mirror-one',650,389,'palm',null,['source'],{action:'confirm',mirror:'one',correct:1}),shrine('mirror-two-turn',350,389,'peace',null,['mirror-one'],{action:'mirror',mirror:'two',repeat:true}),shrine('mirror-two',350,389,'palm',null,['mirror-one'],{action:'confirm',mirror:'two',correct:2})],
  plates:[{id:'source',x:770,y:600,w:60,crateOnly:true}],crates:[{id:'lamp-box',x:210,y:576,type:'light'}],
  goals:goalPair(800,194,['mirror-one','mirror-two']),checkpoints:[{x:700,y:389},{x:350,y:389,requires:['mirror-one']}],keys:[],hazards:[],orbs:[],gems:[{x:390,y:375},{x:830,y:180}]},
 {name:'配重仓库',shape:'四室回环 · 搬箱与永久捷径',hint:'冰把配重箱放上底层压板，火登楼输入握拳→张掌→V 密码。火经横廊取钥，开启永久返程通道，双方登上屋顶。',
  spawns:[{x:150,y:584},{x:850,y:584}],
  platforms:[platform(20,600,920),platform(40,380,360),platform(560,380,370),platform(40,160,890),platform(790,545,110),platform(690,490,110),platform(600,435,110),platform(400,380,160,['password']),platform(330,435,100,['warehouse-key']),platform(240,490,110,['warehouse-key']),platform(150,545,110,['warehouse-key']),platform(590,315,100),platform(680,250,100),platform(770,195,100)],
  walls:[],gates:[sealGate('weight-door',720,400,200,null,['weight','warehouse-key'])],
  nodes:[shrine('password',780,364,'password',1,[],{action:'password',sequence:['fist','palm','peace'],hold:.4})],plates:[{id:'weight',x:660,y:600,w:70,crateOnly:true}],
  crates:[{id:'weight-box',x:210,y:576,type:'weight'}],keys:[{id:'warehouse-key',x:180,y:350,actor:1,requires:['password']}],
  goals:goalPair(420,144,['warehouse-key']),checkpoints:[{x:780,y:364},{x:180,y:364,requires:['warehouse-key']}],hazards:[],orbs:[],gems:[{x:90,y:350},{x:850,y:130}]},
 {name:'世界树心',shape:'外环与中央枢纽 · 旋转通路',hint:'从相反角落取钥，钥印打开对方的外环门。V 选桥向、张掌确认；两钥齐后可双向接桥，中央捏合插印，双掌共鸣。',
  spawns:[{x:100,y:584},{x:850,y:144}],
  platforms:[platform(20,600,920),platform(30,380,270),platform(660,380,270),platform(30,160,310),platform(620,160,310),platform(380,380,200),platform(100,545,110),platform(190,490,110),platform(90,435,110),platform(540,225,120),platform(620,290,120),platform(740,345,110)],
  walls:[],gates:[sealGate('left-ring',285,260,120,['ring-fire']),sealGate('right-ring',650,260,120,['ring-ice'])],
  rotor:{x:480,y:380,left:platform(300,380,80),right:platform(580,380,80)},
  nodes:[...[[250,364],[710,364],[480,364]].flatMap(([x,y],k)=>[shrine('rotor-turn-'+k,x,y,'peace',null,[],{action:'rotor',repeat:true}),shrine('rotor-set-'+k,x,y,'palm',null,[],{action:'rotor-confirm',repeat:true})]),shrine('heart-ice',440,364,'pinch',0,[],{action:'socket',item:'ring-ice'}),shrine('heart-fire',520,364,'pinch',1,[],{action:'socket',item:'ring-fire'})],
  keys:[{id:'ring-ice',x:100,y:350,actor:0},{id:'ring-fire',x:880,y:350,actor:1}],
  sync:{positions:[{x:440,y:364},{x:520,y:364}],requires:['heart-ice','heart-fire'],hold:1.2},
  goals:goalPair(440,364,['heart-open']),checkpoints:[{x:100,y:364},{x:880,y:364},{x:480,y:364,requires:['heart-ice','heart-fire']}],plates:[],crates:[],hazards:[],orbs:[],gems:[{x:200,y:130},{x:870,y:570}]}
];
if(typeof module!=='undefined')module.exports={LEVELS};
