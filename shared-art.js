const sharedBackdrop=typeof Image==='undefined'?null:new Image();
if(sharedBackdrop)sharedBackdrop.src='assets/backgrounds/shared-temple.webp';
const NODE_TITLES={fist:'握拳',palm:'张掌',pinch:'捏合',peace:'V 转向',password:'拳 → 掌 → V'};
function sharedBackground(c,g){
 c.fillStyle='#203b3f';c.fillRect(0,0,960,640);
 if(sharedBackdrop?.complete&&sharedBackdrop.naturalWidth)c.drawImage(sharedBackdrop,0,0,960,640);
 else{for(let x=40;x<960;x+=180){c.strokeStyle='#78988a25';c.lineWidth=18;c.beginPath();c.moveTo(x,620);c.lineTo(x,210);c.bezierCurveTo(x,120,x+110,120,x+110,210);c.lineTo(x+110,620);c.stroke();}}
 const shade=c.createLinearGradient(0,0,0,640);shade.addColorStop(0,'#0c242333');shade.addColorStop(1,'#102b32bb');c.fillStyle=shade;c.fillRect(0,0,960,640);
 c.fillStyle='#ebe4bb';c.font='12px sans-serif';c.textAlign='center';c.fillText(g.level.shape,480,28);
}
function sharedNode(c,n,g){
 const p=g.nodePosition(n),done=g.nodeDone(n),accent=n.actor===1?'#f2b775':n.actor===0?'#a3e7f4':'#e8cf88';
 c.save();
 if(n.action==='mirror'||n.action==='confirm'){
  propGear(c,p.x,p.y+3,18,0,true);c.save();c.translate(p.x,p.y-10);c.rotate(g.level.optics.angles[n.mirror][g.mirrors[n.mirror]]*Math.PI/180);roundedRect(c,-21,-4,42,8,2,'#ba9963');artLine(c,-18,-2,18,-2,'#dafaff',3);c.restore();
 }else if(n.action==='rotor'||n.action==='rotor-confirm'){
  roundedRect(c,p.x-15,p.y-23,30,39,3,'#596b59');propGear(c,p.x,p.y-6,13,g.rotorSelection*Math.PI/3,true);
 }else{
  // Stone bodies, brass housings and distinct interaction silhouettes.
  roundedRect(c,p.x-21,p.y+8,42,8,2,propGradient(c,p.x,p.y+8,0,8,['#c6ba95','#59634e']));
  if(n.action==='password'){
   roundedRect(c,p.x-29,p.y-23,58,30,3,'#716d50');
   for(let k=0;k<3;k++){roundedRect(c,p.x-24+k*17,p.y-18,14,18,2,k<n.index?'#e1cc8c':'#344a3d');propGem(c,p.x-17+k*17,p.y-9,k<n.index?'#fae8a1':'#839c87',4);}
  }else if(n.action==='socket'){
   artPath(c,[[p.x-13,p.y+8],[p.x-13,p.y-21],[p.x,p.y-31],[p.x+13,p.y-21],[p.x+13,p.y+8]],propGradient(c,p.x-13,p.y-30,26,38,['#c5c0a1','#567265']),'#1d3531');
   c.fillStyle='#172f32';c.beginPath();c.arc(p.x,p.y-10,9,0,7);c.fill();if(done)propGem(c,p.x,p.y-10,accent,9);else{c.strokeStyle=accent;c.lineWidth=1;c.stroke();}
  }else if(n.kind==='palm'){
   roundedRect(c,p.x-14,p.y-27,28,34,5,propGradient(c,p.x-14,p.y-27,28,34,['#b5b99c','#55776a']));
   artPath(c,[[p.x-17,p.y-23],[p.x,p.y-39],[p.x+17,p.y-23]],'#bca46c','#3b4636');
   artLine(c,p.x-9,p.y-14,p.x-3,p.y-14,done?accent:'#394c45',2);artLine(c,p.x+3,p.y-14,p.x+9,p.y-14,done?accent:'#394c45',2);propGem(c,p.x,p.y-3,done?accent:'#8c9e85',4);
  }else{
   roundedRect(c,p.x-14,p.y-27,28,35,3,propGradient(c,p.x-14,p.y-27,28,35,['#b4a981','#5d6e55']));
   propGear(c,p.x,p.y-10,12,done?.8:0,true);roundedRect(c,p.x-5,p.y-16,10,12,2,done?accent:'#3a5148');
   for(const side of [-1,1]){propBolt(c,p.x+side*10,p.y-23,1.5);propBolt(c,p.x+side*10,p.y+4,1.5);}
  }
 }
 detailNode(c,n,g,p,done,accent);
 const labelY=(n.action==='rotor'||n.action==='rotor-confirm')&&p.x===480?p.y-96:p.y-65;
 c.fillStyle='#102721e6';c.fillRect(p.x-42,labelY,84,20);c.textAlign='center';c.fillStyle=done?'#c7e9a4':accent;c.font='12px sans-serif';
 c.fillText(done?'已锁定':n.action==='password'?NODE_TITLES.password:NODE_TITLES[n.kind],p.x,labelY+14);
 if(n.action==='password'){c.fillStyle='#fff4cf';c.fillText(n.index+'/3',p.x,p.y-30);}
 c.restore();
}
function sharedCrate(c,b){
 c.save();c.translate(b.x,b.y);const light=b.type==='light';
 artPath(c,[[-16,-13],[10,-13],[16,-8],[16,14],[-16,14]],propGradient(c,-16,-13,30,27,light?['#ad9e74','#675e45']:['#979c88','#4b6052']),'#152b27');
 artPath(c,[[10,-13],[16,-8],[16,14],[10,10]],'#394c40');
 for(const x of [-12,8]){c.fillStyle='#b89b63';c.fillRect(x,-12,3,25);propBolt(c,x+1.5,-8,1);propBolt(c,x+1.5,9,1);}
 detailFrame(c,-16,-13,32,27);roundedRect(c,-6,-18,12,5,2,'#b9945b');
 if(light){for(const x of [-11,9])artLine(c,x,-9,x,9,'#8acee8',1);propGem(c,0,0,'#a5e9ff',10);}else{propGear(c,-2,0,8,0,true);c.fillStyle='#f1d898';c.font='8px monospace';c.textAlign='center';c.fillText('重',-2,3);}
 c.restore();
}
function paintSharedWorld(c,g){
 prepareFacilityArt();c.save();c.clearRect(0,0,960,640);sharedBackground(c,g);
 // Inactive fold-out stairs are hinted with hinges, never painted as solid ground.
 for(const p of g.level.platforms)if(!g.has(p.requires)){c.setLineDash([4,6]);artLine(c,p.x,p.y,p.x+p.w,p.y,'#cfbb7c44',1);c.setLineDash([]);propBolt(c,p.x,p.y,2);}
 for(const l of g.lifts){
  artLine(c,l.x-7,110,l.x-7,600,'#94a69455',2);artLine(c,l.x+l.w+7,110,l.x+l.w+7,600,'#94a69455',2);
  propChain(c,l.x+8,115,l.y);propChain(c,l.x+l.w-8,115,l.y);propGear(c,l.x+l.w/2,106,24,g.time*.2,true);
  c.fillStyle='#dcd3ad';c.font='11px sans-serif';c.textAlign='left';c.fillText('升降梯 · 三停靠点',l.x-10,72);
 }
 for(const w of g.level.walls)propStone(c,w,'#b4baa0');
 for(const p of g.platforms()){
  if(p.w>170&&p.y<570){
   // Subdued architectural ribs below the true walking edge, not false ledges.
   c.save();c.globalAlpha=.33;c.strokeStyle='#b3b69a';c.lineWidth=7;
   for(let x=p.x+12;x<p.x+p.w-45;x+=115){const right=Math.min(x+96,p.x+p.w-10);c.beginPath();c.moveTo(x,p.y+83);c.lineTo(x,p.y+36);c.bezierCurveTo(x,p.y+8,right,p.y+8,right,p.y+36);c.lineTo(right,p.y+83);c.stroke();}
   c.restore();
  }
  if(g.lifts.includes(p)&&facilityArt.ready)facilitySprite(c,4,p.x,p.y-14,p.w,42);else propStone(c,p,'#e1d6a4');
 }
 for(const gate of g.level.gates)propGate(c,gate,g.gateOpen(gate),'#cce5ae');
 for(const h of g.level.hazards){propPool(c,{...h});c.font='11px sans-serif';c.fillStyle=h.type==='water'?'#c1f1fb':'#ffd0a0';c.textAlign='center';c.fillText(h.type==='water'?'水道 · 冰可通行':'火道 · 火可通行',h.x+h.w/2,h.y+30);}
 for(const plate of g.level.plates){
  const on=g.flags.has(plate.id);if(facilityArt.ready){facilitySprite(c,14,plate.x-plate.w/2,plate.y-7+(on?2:0),plate.w,17);c.fillStyle='#efe1bf';c.textAlign='center';c.font='11px sans-serif';c.fillText(plate.crateOnly?'能源／配重定位槽':'压力板',plate.x,plate.y+25);continue;}detailFrame(c,plate.x-plate.w/2-3,plate.y-3,plate.w+6,10);for(const side of [-1,1])propBolt(c,plate.x+side*(plate.w/2-4),plate.y+1,1.5);roundedRect(c,plate.x-plate.w/2,plate.y-3,plate.w,8,2,'#514f38');roundedRect(c,plate.x-plate.w/2+3,plate.y-5+(on?3:0),plate.w-6,4,1,on?'#bfdbaa':'#c8ad70');
  c.fillStyle='#eee0b1';c.font='11px sans-serif';c.textAlign='center';c.fillText(plate.crateOnly?'放置箱子':plate.latch?'踩下锁定':'压力板',plate.x,plate.y+25);
 }
 if(g.level.optics){
  const o=g.level.optics,on=g.flags.has('source'),rays=g.opticalPath(),lit=rays.length===3&&rays[2].hit;
  c.save();c.textAlign='center';c.font='12px sans-serif';
  c.setLineDash([3,5]);artLine(c,770,578,870,578,'#a5966666',2);artLine(c,870,578,870,250,'#a5966666',2);artLine(c,870,250,650,250,'#a5966666',2);c.setLineDash([]);
  if(!facilitySprite(c,12,628,220,44,42)){roundedRect(c,628,228,44,35,5,'#6d6349');propGem(c,650,250,on?'#fff1a6':'#797b65',8);}
  c.fillStyle='#fff0b8';c.fillText(on?'光源 · 向下发射':'光源 · 等待底层能源箱',650,216);
  if(!facilitySprite(c,13,326,234,48,46)){roundedRect(c,328,238,44,30,5,'#6d6349');}propGem(c,350,255,lit?'#fff5ae':'#687d78',6);c.fillStyle='#fff0b8';c.fillText('接收器 · ②镜向上反射至此',350,229);
  c.setLineDash([5,7]);artLine(c,650,267,650,379,'#e7dfad55',1);artLine(c,650,379,350,379,'#e7dfad55',1);artLine(c,350,379,350,270,'#e7dfad55',1);c.setLineDash([]);
  c.fillStyle='#ead9a5';c.fillText('光源 ↓ ①镜 ← ②镜 ↑ 接收器',480,76);c.font='11px sans-serif';c.fillText('水平为 0°，顺时针；虚线为目标光路，金色实线为实际光束',480,94);
  for(const ray of rays){c.shadowColor='#ffda75';c.shadowBlur=9;artLine(c,ray.from.x,ray.from.y,ray.to.x,ray.to.y,ray.hit?'#ffeaa0':'#ffba73',4);artLine(c,ray.from.x,ray.from.y,ray.to.x,ray.to.y,'#fffce4',1);const x=(ray.from.x+ray.to.x)/2,y=(ray.from.y+ray.to.y)/2,a=Math.atan2(ray.to.y-ray.from.y,ray.to.x-ray.from.x);for(const side of [-1,1])artLine(c,x,y,x-10*Math.cos(a+side*.5),y-10*Math.sin(a+side*.5),'#fff3c1',2);}
  c.restore();
 }
 if(g.level.rotor){const r=g.level.rotor;if(!facilitySprite(c,19,r.x-34,r.y+2,68,62))propGear(c,r.x,r.y+34,27,g.time*.15,true);c.fillStyle='#e4d1a2';c.font='12px sans-serif';c.textAlign='center';c.fillText('桥向：'+['左接','右接','双向'][g.rotorSelection]+' · 张掌确认',480,460);}
 for(const cp of g.level.checkpoints)if(g.has(cp.requires))propCheckpoint(c,cp,g.players.some(p=>p.checkpoint===cp),'#c8e7ae');
 for(const key of g.keys)if(!key.collected&&g.has(key.requires)){
  const col=key.actor===0?'#a4e8f4':'#ffbf79';propGem(c,key.x,key.y+Math.sin(g.time*2)*2,col,12);c.strokeStyle='#c6ab76';c.lineWidth=3;c.beginPath();c.arc(key.x,key.y+16,5,0,7);c.stroke();artLine(c,key.x,key.y+21,key.x,key.y+27,'#c6ab76',3);
 }
 for(const gem of g.gems)if(!gem.collected)propGem(c,gem.x,gem.y+Math.sin(g.time*2)*2,'#d7f4e5',6);
 // Nodes sharing one pedestal use one prop, with the next actionable label.
 const groups=new Map();for(const n of g.nodes){const p=g.nodePosition(n),id=p.x+','+p.y;const list=groups.get(id)||[];list.push(n);groups.set(id,list);}
 for(const list of groups.values()){
  const visible=list.filter(n=>g.has(n.requires)||g.level.optics&&n.mirror);if(!visible.length)continue;
  const n=visible.find(n=>!g.nodeDone(n)&&n.action!=='confirm'&&n.action!=='rotor-confirm')||visible[0];sharedNode(c,n,g);
  if(visible.some(n=>n.action==='confirm')){c.fillStyle='#edf4d4';c.font='10px sans-serif';c.textAlign='center';const p=g.nodePosition(n);c.fillText((n.mirror==='one'?'①':'②')+' 当前 '+g.level.optics.angles[n.mirror][g.mirrors[n.mirror]]+'° / 目标 '+(n.mirror==='one'?135:45)+'°',p.x,p.y+32);c.fillText('V 转镜 · 松手后张掌锁定',p.x,p.y+46);}
 }
 if(g.level.sync){const sync=g.level.sync;for(const p of sync.positions){if(facilityArt.ready)facilitySprite(c,14,p.x-22,p.y+6,44,15);roundedRect(c,p.x-20,p.y+12,40,4,1,'#d7c381');c.fillStyle='#c9efa6';c.fillRect(p.x-20,p.y+12,40*g.syncProgress/sync.hold,3);}c.fillStyle='#eedeb7';c.font='11px sans-serif';c.textAlign='center';c.fillText('插入双印后，两人站在左右符文板上同时张掌',480,330);}
 for(const goal of g.level.goals)propPortal(c,{...goal,y:goal.y+2},g.has(goal.requires),goal.actor===0?'#9bdff1':'#f5b271',false);
 for(const b of g.crates)sharedCrate(c,b);
 for(const p of g.players){artSpirit(c,p,p.actor===0);c.fillStyle=p.actor===0?'#b2edf6':'#ffd39e';c.font='11px sans-serif';c.textAlign='center';c.fillText(p.actor===0?'冰':'火',p.x,p.y-60);}
 c.restore();
}
const geometricNode=sharedNode;
sharedNode=function(c,n,g){if(!facilityArt.ready){geometricNode(c,n,g);return;}const p=g.nodePosition(n),done=g.nodeDone(n);c.save();
 let id=n.mirror?10:n.action==='password'?7:n.action==='socket'?15:n.action==='rotor'||n.action==='rotor-confirm'?19:n.kind==='palm'?6:5;
 const w=n.action==='password'?68:n.mirror?60:52,h=n.mirror?55:n.action==='password'?46:58;
 facilitySprite(c,id,p.x-w/2,p.y+16-h,w,h);
 if(n.mirror){c.save();c.translate(p.x,p.y-10);c.rotate(g.level.optics.angles[n.mirror][g.mirrors[n.mirror]]*Math.PI/180);facilitySprite(c,11,-24,-4,48,8);c.restore();}
 if(done){propGem(c,p.x,p.y-12,n.actor===1?'#ffbf7c':'#b4edeb',4);}if(n.action==='password'){for(let i=0;i<3;i++)propGem(c,p.x-19+i*19,p.y+7,i<n.index?'#ffe29d':'#596977',2.5);}
 c.fillStyle='#132b29ee';c.fillRect(p.x-43,p.y-68,86,18);c.textAlign='center';c.font='11px sans-serif';c.fillStyle=done?'#d7efaf':'#fff0cc';c.fillText(done?'已锁定':n.kind==='password'?'火 '+(n.index+1)+'/3 '+POSE_LABELS[n.sequence[n.index]]:NODE_TITLES[n.kind]||'操作机关',p.x,p.y-55);c.restore();};
const geometricCrate=sharedCrate;
sharedCrate=function(c,b){if(!facilitySprite(c,b.type==='light'?8:9,b.x-17,b.y-17,34,31))geometricCrate(c,b);};
