// Deterministic shared-space physics and mechanism graph; no browser dependencies.
class SharedGame {
 constructor(levels,index=0){this.levels=levels;this.reset(index);}
 reset(index=this.index){
  this.index=index;this.level=this.levels[index];this.time=0;this.deaths=0;this.complete=false;
  this.flags=new Set();this.mirrors={one:0,two:0};this.rotorSelection=0;this.rotorMode=-1;this.syncProgress=0;this.message='';
  this.players=this.level.spawns.map((s,i)=>({...s,vx:0,vy:0,ground:true,prevJump:false,coyote:.12,jumpBuffer:0,facing:1,actor:i,name:i?'FIRE':'ICE',respawn:{...s},checkpoint:null,inventory:[],goal:false,skill:0,invincible:0,consumed:false,lastPose:'none',pinchHold:0,animation:{phase:0,facing:1,state:'idle',landing:0}}));
  this.nodes=this.level.nodes.map(n=>({...n,progress:[0,0],index:0}));
  this.lifts=(this.level.lifts||[]).map(l=>({...l,target:0}));
  this.crates=this.level.crates.map(b=>({...b,origin:{x:b.x,y:b.y},held:null,vy:0,w:30,h:28}));
  this.keys=this.level.keys.map(k=>({...k,collected:false}));this.gems=this.level.gems.map(g=>({...g,collected:false}));
 }
 has(required){return !required||required.every(f=>this.flags.has(f));}
 gateOpen(g){return this.has(g.requires)&&(!g.any||g.any.some(f=>this.flags.has(f)));}
 platforms(){
  const p=this.level.platforms.filter(v=>this.has(v.requires));
  if(this.level.rotor){if(this.rotorMode===0||this.rotorMode===2)p.push(this.level.rotor.left);if(this.rotorMode===1||this.rotorMode===2)p.push(this.level.rotor.right);}
  return [...p,...this.lifts];
 }
 solids(){return [...this.level.walls,...this.level.gates.filter(g=>!this.gateOpen(g))];}
 nodePosition(n){const l=n.attached&&this.lifts.find(l=>l.id===n.attached);return l?{x:l.x+l.w/2,y:l.y-16}:n;}
 near(p,t,r=35){return Math.abs(p.x-t.x)<r&&Math.abs(p.y-t.y)<27;}
 opticalPath(){
  if(!this.level.optics||!this.flags.has('source'))return [];
  const o=this.level.optics,points=[o.source,...['one','two'].map(id=>{const n=this.nodes.find(n=>n.mirror===id);return {x:n.x,y:n.y-10};}),o.receiver];
  const rays=[{from:points[0],to:points[1],hit:true}];let dx=0,dy=1;
  for(let i=1;i<=2;i++){
   const id=i===1?'one':'two',a=o.angles[id][this.mirrors[id]]*Math.PI/180,tx=Math.cos(a),ty=Math.sin(a),dot=dx*tx+dy*ty;
   dx=2*dot*tx-dx;dy=2*dot*ty-dy;
   const from=points[i],target=points[i+1],distance=Math.hypot(target.x-from.x,target.y-from.y),hit=(dx*(target.x-from.x)+dy*(target.y-from.y))/distance>.9999;
   rays.push({from,to:hit?target:{x:from.x+dx*140,y:from.y+dy*140},hit});if(!hit)break;
  }return rays;
 }
 nodeDone(n){return n.action==='mirror'&&this.flags.has('mirror-'+n.mirror)||!n.repeat&&this.flags.has(n.id);}
 dropOrPick(p){
  const held=this.crates.find(b=>b.held===p.actor);
  if(held){held.held=null;held.x=p.x+p.facing*26;held.y=p.y-1;held.vy=0;this.message='物体已放下';return true;}
  const b=this.crates.filter(b=>b.held===null&&Math.hypot(b.x-p.x,b.y-p.y)<58).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  if(b){b.held=p.actor;this.message=b.type==='light'?'抓住光源箱，再捏合放下':'抓住配重箱，再捏合放下';return true;}return false;
 }
 act(n,p){
  if(n.action==='socket'){
   if(!p.inventory.includes(n.item)){this.message='先取得对应钥印';return false;}
   p.inventory=p.inventory.filter(k=>k!==n.item);
  }else if(n.action==='lift'){
   const l=this.lifts.find(l=>l.id===n.lift);l.target=n.stop;
  }else if(n.action==='mirror'){
   this.mirrors[n.mirror]=(this.mirrors[n.mirror]+1)%3;this.message=(n.mirror==='one'?'①':'②')+'镜 '+this.level.optics.angles[n.mirror][this.mirrors[n.mirror]]+'° · '+(this.opticalPath()[n.mirror==='one'?1:2]?.hit?'已对准，松手后张掌锁定':'未对准，用 V 继续转镜');return true;
  }else if(n.action==='confirm'){
   if(!this.opticalPath()[n.mirror==='one'?1:2]?.hit){this.message='光束未对准：①镜需 135° 向左，②镜需 45° 向上；用 V 调角';return false;}
  }else if(n.action==='rotor'){
   this.rotorSelection=(this.rotorSelection+1)%3;this.message=['选中左接桥','选中右接桥','选中双向桥'][this.rotorSelection]+'，张掌确认';return true;
  }else if(n.action==='rotor-confirm'){
   if(this.rotorSelection===2&&!this.has(['ring-ice','ring-fire'])){this.message='双向桥需要先取得两枚钥印';return false;}
   const r=this.level.rotor,removing=[];
   if((this.rotorMode===0||this.rotorMode===2)&&this.rotorSelection===1)removing.push(r.left);
   if((this.rotorMode===1||this.rotorMode===2)&&this.rotorSelection===0)removing.push(r.right);
   if(this.players.some(q=>removing.some(b=>q.x+12>b.x&&q.x-12<b.x+b.w&&(q.ground&&Math.abs(q.y+16-b.y)<2||!q.ground&&q.y+16>=b.y-110&&q.y-32<=b.y+20)))){this.message='队友正在过桥，先让队友回到站台';return false;}
   this.rotorMode=this.rotorSelection;return true;
  }
  this.flags.add(n.id);this.message=n.action==='socket'?'钥印已嵌入，回路已点亮':n.action==='lift'?'升降指令已发出':n.action==='confirm'?'镜面已锁定，光路已接通':'机关已锁定，队友的通路已打开';return true;
 }
 interact(p,input,dt){
  const pose=input.pose||'none';
  const poseChanged=p.lastPose!==pose;
  if(poseChanged){p.consumed=false;p.lastPose=pose;}
  p.pinchHold=pose==='pinch'&&!p.consumed?p.pinchHold+dt:0;
  const choices=this.nodes.filter(n=>!this.nodeDone(n)&&this.has(n.requires)&&(n.actor==null||n.actor===p.actor)&&p.ground&&this.near(p,this.nodePosition(n),n.kind==='password'?45:35)&&(n.kind===pose||n.kind==='password'&&pose!=='none'));
  const n=choices.sort((a,b)=>Math.abs(p.x-this.nodePosition(a).x)-Math.abs(p.x-this.nodePosition(b).x))[0];
  for(const item of this.nodes)if(item!==n)item.progress[p.actor]=Math.max(0,item.progress[p.actor]-dt*2);
  if(p.consumed)return;
  if(!n){if(pose==='pinch'&&p.pinchHold>=.22&&this.dropOrPick(p)){p.consumed=true;p.pinchHold=0;}return;}
  if(n.kind==='password'){
   if(poseChanged)n.progress[p.actor]=0;
   if(n.index>0&&pose===n.sequence[n.index-1]){n.progress[p.actor]=0;return;}
  }
  n.progress[p.actor]+=dt;
  if(n.progress[p.actor]+1e-8<n.hold)return;
  n.progress[p.actor]=0;p.consumed=true;
  if(n.action==='password'){
   if(pose===n.sequence[n.index]){n.index++;this.message=n.index===n.sequence.length?'密码完成，跨房桥已展开':'第 '+n.index+' 步成功；接下来'+({fist:'握拳',palm:'张掌',peace:'比 V'})[n.sequence[n.index]];}else{n.index=pose===n.sequence[0]?1:0;this.message='顺序不符，密码已回到第一步';}
   if(n.index===n.sequence.length)this.flags.add(n.id);
  }else this.act(n,p);
 }
 moveLift(dt){
  for(const l of this.lifts){const old=l.y,target=l.stops[l.target];l.y+=Math.max(-l.speed*dt,Math.min(l.speed*dt,target-l.y));
   const dy=l.y-old;
   for(const p of this.players)if(p.ground&&p.x+12>l.x&&p.x-12<l.x+l.w&&Math.abs(p.y+16-old)<2)p.y+=dy;
   for(const b of this.crates)if(b.held===null&&b.x+15>l.x&&b.x-15<l.x+l.w&&Math.abs(b.y+14-old)<2)b.y+=dy;
   if(l.y===l.stops[l.stops.length-1])this.flags.add('lift-top');
  }
 }
 land(body,oldY,half,dt){
  let top=Infinity;
  for(const b of this.platforms())if(body.vy>=0&&body.x+half>b.x&&body.x-half<b.x+b.w&&oldY+half<=b.y+1&&body.y+half>=b.y)top=Math.min(top,b.y);
  if(top<Infinity){body.y=top-half;body.vy=0;return true;}return false;
 }
 respawn(p){
  for(const b of this.crates)if(b.held===p.actor)Object.assign(b,b.origin,{held:null,vy:0});
  Object.assign(p,p.respawn,{vx:0,vy:0,ground:false,coyote:0,jumpBuffer:0,invincible:.8,consumed:true});this.deaths++;
 }
 updatePlates(){
  for(const plate of this.level.plates){
   if(!this.has(plate.requires))continue;
   const weight=this.crates.some(b=>b.held===null&&Math.abs(b.x-plate.x)<plate.w/2+10&&Math.abs(b.y+14-plate.y)<3);
   const person=!plate.crateOnly&&this.players.some(p=>(plate.actor==null||p.actor===plate.actor)&&p.ground&&Math.abs(p.x-plate.x)<plate.w/2&&Math.abs(p.y+16-plate.y)<3);
   if(weight||person)this.flags.add(plate.id);else if(!plate.latch)this.flags.delete(plate.id);
  }
 }
 tick(dt,inputs=[{},{}]){
  if(this.complete)return;dt=Math.min(dt,.035);this.time+=dt;this.moveLift(dt);
  for(const p of this.players){
   if(p.goal)continue;const input=inputs[p.actor]||{},wasGround=p.ground,oldX=p.x;
   p.invincible=Math.max(0,p.invincible-dt);p.vx=Math.max(-1,Math.min(1,input.move||0))*210;
   p.coyote=p.ground?.12:Math.max(0,p.coyote-dt);p.jumpBuffer=input.jump&&!p.prevJump?.16:Math.max(0,p.jumpBuffer-dt);p.prevJump=!!input.jump;
   if(p.jumpBuffer>0&&p.coyote>0){p.vy=-430;p.jumpBuffer=0;p.coyote=0;p.ground=false;}
   p.x=Math.max(14,Math.min(946,p.x+p.vx*dt));
   for(const b of this.solids())if(p.y+16>b.y+.1&&p.y-32<b.y+b.h&&p.x+12>b.x&&p.x-12<b.x+b.w){p.x=oldX+12<=b.x+1?b.x-12:b.x+b.w+12;p.vx=0;}
   const oldY=p.y;p.vy+=1050*dt;p.y+=p.vy*dt;p.ground=this.land(p,oldY,16,dt);
   // Wall and gate ceilings/floors are solid too, unlike one-way ledges.
   for(const b of this.solids())if(p.x+12>b.x&&p.x-12<b.x+b.w&&p.y+16>b.y&&p.y-32<b.y+b.h){
    if(oldY+16<=b.y+1&&p.vy>=0){p.y=b.y-16;p.vy=0;p.ground=true;}
    else if(oldY-32>=b.y+b.h-1&&p.vy<0){p.y=b.y+b.h+32;p.vy=0;}
   }
   const dx=p.x-oldX;if(Math.abs(dx)>.02)p.facing=Math.sign(dx);
   const a=p.animation;a.facing=p.facing;if(p.ground)a.phase=(a.phase+Math.abs(dx)/64)%1;
   a.landing=!wasGround&&p.ground?.12:Math.max(0,a.landing-dt);p.skill=input.pose==='fist'?.22:0;
   a.state=!p.ground?(p.vy<0?'rising':'falling'):Math.abs(dx)>.02?'running':p.skill?'charging':'idle';
   const hazard=this.level.hazards.some(h=>p.x+10>h.x&&p.x-10<h.x+h.w&&p.y+16>=h.y-2&&p.y-10<h.y+12&&(h.type==='poison'||h.type==='lava'&&p.actor===0||h.type==='water'&&p.actor===1));
   if(p.y>700||hazard&&p.invincible===0){this.respawn(p);continue;}
   for(const cp of this.level.checkpoints)if(this.has(cp.requires)&&(cp.actor==null||cp.actor===p.actor)&&p.ground&&this.near(p,cp,25)&&p.checkpoint!==cp){p.checkpoint=cp;p.respawn={x:cp.x,y:cp.y};}
   for(const k of this.keys)if(!k.collected&&this.has(k.requires)&&(k.actor==null||k.actor===p.actor)&&Math.hypot(p.x-k.x,p.y-12-k.y)<32){k.collected=true;p.inventory.push(k.id);this.flags.add(k.id);}
   for(const g of this.gems)if(!g.collected&&Math.hypot(p.x-g.x,p.y-12-g.y)<27)g.collected=true;
   this.interact(p,input,dt);
  }
  for(const b of this.crates){
   if(b.held!==null){const p=this.players[b.held];b.x=p.x;b.y=p.y-44;b.vy=0;continue;}
   const old=b.y;b.vy+=1050*dt;b.y+=b.vy*dt;this.land(b,old,14,dt);
   if(b.y>700)Object.assign(b,b.origin,{vy:0});
  }
  this.updatePlates();
  const sync=this.level.sync;
  if(sync&&this.has(sync.requires)&&!this.flags.has('heart-open')){
   const ready=this.players.every((p,i)=>p.ground&&this.near(p,sync.positions[i],26)&&inputs[i]?.pose==='palm');
   this.syncProgress=ready?Math.min(sync.hold,this.syncProgress+dt):Math.max(0,this.syncProgress-dt*2);
   if(this.syncProgress>=sync.hold-1e-8)this.flags.add('heart-open');
  }
  for(const p of this.players){const g=this.level.goals[p.actor];if(this.has(g.requires)&&Math.hypot(p.x-g.x,p.y-g.y)<27){p.goal=true;p.vx=0;p.animation.state='safe';}}
  if(this.players.every(p=>p.goal))this.complete=true;
 }
 resetObjects(){for(const b of this.crates)Object.assign(b,b.origin,{held:null,vy:0});this.message='物体已回到仓库；钥印和永久机关进度保留';this.updatePlates();}
}
if(typeof module!=='undefined')module.exports={SharedGame};
