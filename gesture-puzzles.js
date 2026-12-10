const POSE_LABELS={fist:'握拳',palm:'张掌',pinch:'拇指食指捏合',peace:'V 手势',none:'放松'};
const STATION_LABELS={spawn:'起点密码台',altar:'中央祭坛',checkpoint:'右侧检查台',upper:'高台晶座'};
function classifyHand(points){
 if(points.length!==21||points.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return {pose:'none',jump:false};
 const dist=(a,b)=>Math.hypot(points[a].x-points[b].x,points[a].y-points[b].y);
 const width=Math.max(1,dist(5,17));
 const extended=[8,12,16,20].map((tip,k)=>dist(tip,0)>dist(6+k*4,0)*1.15&&dist(tip,5+k*4)>width*.55);
 const curled=[8,12,16,20].map((tip,k)=>{
  const mcp=5+k*4,pip=mcp+1,a={x:points[mcp].x-points[pip].x,y:points[mcp].y-points[pip].y},b={x:points[tip].x-points[pip].x,y:points[tip].y-points[pip].y};
  const length=Math.hypot(a.x,a.y)*Math.hypot(b.x,b.y),cos=length>1e-6?(a.x*b.x+a.y*b.y)/length:-1;
  return dist(tip,0)<dist(pip,0)*.98||cos>-.70&&dist(tip,mcp)<width*1.1;
 });
 const [index,middle,ring,pinky]=extended;
 // Requiring other fingers to be extended distinguishes an OK/pinch from a fist.
 const pinch=dist(4,8)<width*.32&&extended.slice(1).filter(Boolean).length>=2;
 const fist=extended.every(v=>!v)||curled.filter(Boolean).length>=3&&!(index&&!curled[0]);
 const pose=pinch?'pinch':index&&middle&&!ring&&!pinky?'peace':extended.every(Boolean)?'palm':fist?'fist':'none';
 const jump=pose==='none'&&index&&!middle&&!ring&&!pinky&&points[8].y<points[6].y-width*.25;
 return {pose,jump};
}

// Time-based hysteresis: a brief missing pose may bridge a fist, never a missing hand.
class PoseStabilizer{
 constructor(){this.reset();}
 reset(){this.pose='none';this.candidate='none';this.since=0;this.lastCertain=0;}
 update(raw,now){
  if(raw.jump){this.reset();return raw;}
  if(raw.pose===this.pose){if(raw.pose!=='none')this.lastCertain=now;this.candidate=raw.pose;this.since=now;return {...raw,pose:this.pose};}
  if(raw.pose==='none'&&this.pose==='fist'&&now-this.lastCertain<=120)return {...raw,pose:'fist'};
  if(raw.pose!==this.candidate){this.candidate=raw.pose;this.since=now;}
  if(raw.pose==='none'||now-this.since>=90){this.pose=raw.pose;if(raw.pose!=='none')this.lastCertain=now;}
  return {...raw,pose:this.pose};
 }
}
