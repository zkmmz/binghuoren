const POSE_LABELS={fist:'握拳',palm:'张掌',pinch:'拇指食指捏合',peace:'V 手势',none:'放松'};
const STATION_LABELS={spawn:'起点密码台',altar:'中央祭坛',checkpoint:'右侧检查台',upper:'高台晶座'};
function classifyHand(points){
 if(points.length!==21||points.some(p=>!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)))return {pose:'none',jump:false};
 const dist=(a,b)=>Math.hypot(points[a].x-points[b].x,points[a].y-points[b].y);
 const width=Math.max(1,dist(5,17));
 const extended=[8,12,16,20].map((tip,k)=>dist(tip,0)>dist(6+k*4,0)*1.15&&dist(tip,5+k*4)>width*.55);
 const [index,middle,ring,pinky]=extended;
 // Requiring other fingers to be extended distinguishes an OK/pinch from a fist.
 const pinch=dist(4,8)<width*.32&&extended.slice(1).filter(Boolean).length>=2;
 const pose=pinch?'pinch':index&&middle&&!ring&&!pinky?'peace':extended.every(Boolean)?'palm':extended.every(v=>!v)?'fist':'none';
 const jump=pose==='none'&&index&&!middle&&!ring&&!pinky&&points[8].y<points[6].y-width*.25;
 return {pose,jump};
}
