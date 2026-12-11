const $=id=>document.getElementById(id);
const video=$("camera"),intro=$("intro"),game=$("game"),cameraBox=$("cameraBox"),handOverlay=$("handOverlay"),handCtx=handOverlay.getContext('2d'),handDebug=$("handDebug"),trackingStatus=$("trackingStatus");
const canvas=$("sharedCanvas"),context=canvas.getContext('2d');
const W=960,H=640,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let handModel=null,detections=[],running=false,cameraOn=false,showCam=false,lastTime=0,detectionFrames=0,modelReady=false,lastDetectAt=0;
let keyboard=false,keys={},starting=false,trackingMessage='',trackingStartedAt=0,cameraSession=0;
const poseFilters=[new PoseStabilizer(),new PoseStabilizer()];
let smoothHands=[null,null],lastSeen=[0,0],levelIndex=0,elapsed=0;
let session=new SharedGame(LEVELS);
let tutorial=null;
let storage;try{storage=window.localStorage;}catch{}
const journey=new GameStore(storage,LEVELS.length);levelIndex=journey.data.current;
let frameId=0,paused=false,booting=true,resultRecorded=false,saveClock=0;
const snapshotFields=['time','deaths','players','nodes','lifts','crates','keys','gems','mirrors','rotorSelection','rotorMode','syncProgress','message'];
function saveJourney(){if(booting||tutorial)return;journey.data.current=levelIndex;if(!session.complete){const state={};for(const key of snapshotFields)state[key]=session[key];state.flags=[...session.flags];journey.data.run=JSON.parse(JSON.stringify({index:levelIndex,state}));}journey.save();}
function restoreJourney(run){
 try{if(!run||run.index!==levelIndex)return false;const d=run.state;
 const finite=v=>typeof v==='number'?Number.isFinite(v)&&Math.abs(v)<1e8:typeof v==='string'?v.length<1000:Array.isArray(v)?v.length<1000&&v.every(finite):v&&typeof v==='object'?Object.values(v).every(finite):v===null||typeof v==='boolean';
 if(!d||!finite(d)||!Array.isArray(d.flags)||!d.flags.every(f=>typeof f==='string'))return false;
 for(const key of ['players','nodes','lifts','crates','keys','gems'])if(!Array.isArray(d[key])||d[key].length!==session[key].length)return false;
 if(!Number.isFinite(d.time)||d.time<0||!Number.isInteger(d.deaths)||d.deaths<0)return false;
 if(d.players.some((p,i)=>p.actor!==i||!Number.isFinite(p.x)||!Number.isFinite(p.y)||!Array.isArray(p.inventory)))return false;
 for(const key of ['nodes','crates','keys'])if(d[key].some((item,i)=>item.id!==session[key][i].id))return false;
 if(!d.mirrors||!['one','two'].every(k=>Number.isInteger(d.mirrors[k])&&d.mirrors[k]>=0&&d.mirrors[k]<3))return false;
 const matches=(value,base)=>base===undefined?true:base===null?value===null||value===0||value===1||typeof value==='object':Array.isArray(base)?Array.isArray(value)&&(base.length===0||value.length===base.length&&value.every((v,i)=>matches(v,base[i]))):typeof base==='object'?value!==null&&typeof value==='object'&&Object.keys(base).every(k=>matches(value[k],base[k])):typeof value===typeof base;
 for(const key of snapshotFields)if(!(key in d)||!matches(d[key],session[key]))return false;
 for(const key of snapshotFields)session[key]=d[key];session.flags=new Set(d.flags);
 session.players.forEach(p=>{p.vx=0;p.prevJump=false;p.lastPose='none';p.consumed=false;p.checkpoint=session.level.checkpoints.find(cp=>cp.x===p.checkpoint?.x&&cp.y===p.checkpoint?.y)||null;});return true;
 }catch{return false;}
}
function renderJourney(){
 $('tutorialCamera').textContent=journey.data.tutorialComplete?'重练手势教学 ↗':'手势新手教学 ↗';
 const host=$('recordList');host.replaceChildren?.();const points=[[50,85],[24,65],[29,30.8333],[54,17.5],[79,40.8333],[73,72.5]];
 LEVELS.forEach((l,i)=>{const b=document.createElement('button'),r=journey.data.records[i];b.className='chapterNode'+(i===0?' originNode':'')+(i===5?' finalNode':'')+(r?' clearedNode':'')+(i===levelIndex?' selectedNode':'');b.style ||= {};b.style.left=points[i][0]+'%';b.style.top=points[i][1]+'%';b.setAttribute?.('aria-label','第 '+(i+1)+' 关 '+l.name+'，'+(r?r.stars+' 星':'未通关'));b.setAttribute?.('aria-pressed',String(i===levelIndex));
 for(const [cls,text] of [['nodeCrystal',String(i+1)],['nodeLabel',l.name],['nodeStars',r?'★'.repeat(r.stars)+'☆'.repeat(3-r.stars):'☆☆☆']]){const label=document.createElement('span');label.className=cls;label.textContent=text;b.appendChild?.(label);}
 b.addEventListener?.('click',()=>{levelIndex=i;journey.data.current=i;if(journey.data.run?.index!==i)journey.data.run=null;journey.save();renderJourney();$('recordList').querySelector?.('.selectedNode')?.focus();});host.appendChild(b);});
 const record=journey.data.records[levelIndex];$('mapChapterTitle').textContent=String(levelIndex+1).padStart(2,'0')+' / '+LEVELS[levelIndex].name;$('mapChapterDescription').textContent=LEVELS[levelIndex].shape;$('mapChapterRecord').textContent=record?'最快 '+record.time.toFixed(1)+' 秒 · 最少复位 '+record.deaths+' 次 · 晶石 '+record.gems+'/'+LEVELS[levelIndex].gems.length:'尚未通关 · 通关、全晶石、零复位各获一星';$('mapProgress').textContent=Object.keys(journey.data.records).length+' / '+LEVELS.length+' 已通关 · '+Object.values(journey.data.records).reduce((n,r)=>n+r.stars,0)+' / '+(LEVELS.length*3)+' 星';
 $('saveStatus').textContent=(journey.available?'进度保存在本机浏览器。':'浏览器存储不可用，本次仍可游玩。')+' 当前：第 '+(levelIndex+1)+' 关'+(journey.data.run?.index===levelIndex?' · 可恢复关内进度':' · 从关卡起点开始');
}
function setPaused(value){if(!running||session.complete&&!tutorial)return;paused=value;keys={};lastTime=0;smoothHands=[null,null];lastSeen=[0,0];$('pausePanel').classList.toggle('hidden',!value);window.GameAudio?.setPaused(value);if(value){saveJourney();$('resumeBtn').focus?.();}else canvas.focus?.();}
function returnToMenu(){window.VictoryScene?.stop();saveJourney();if(tutorial){tutorial=null;session=new SharedGame(LEVELS,levelIndex);$('tutorialPanel').classList.add('hidden');$('levelSelect').disabled=false;}running=false;window.cancelAnimationFrame?.(frameId);paused=false;keys={};++cameraSession;starting=false;stopCamera();cameraBox.style.display='none';$('retryCamera').disabled=false;game.classList.add('hidden');intro.classList.remove('hidden');$('pausePanel').classList.add('hidden');$('win').classList.add('hidden');window.GameAudio?.setPaused(true);renderJourney();if(typeof showFront==='function')showFront('home');else $('keyboardBtn').focus?.();}
function setStatus(i,t){$(i===0?'iceState':'fireState').textContent=t;}
function reportTracking(message){trackingMessage=message;trackingStatus.textContent=message;}
function withTimeout(promise,ms,message){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms);})]).finally(()=>clearTimeout(timer));}
async function loadHandLibrary(){
 if(window.ml5?.handPose)return;
 for(const url of ["https://cdn.jsdelivr.net/npm/ml5@1.3.1/dist/ml5.min.js","https://unpkg.com/ml5@1.3.1/dist/ml5.min.js"]){
  const script=document.createElement("script");script.src=url;
  try{await withTimeout(new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(new Error("识别库下载失败"));document.head.appendChild(script);}),20000,"识别库下载超时");if(window.ml5?.handPose)return;}catch(error){script.remove();}
 }
 throw new Error("手部识别库加载失败，请检查网络后重试");
}
function stopCamera(){
 poseFilters.forEach(f=>f.reset());handModel?.detectStop?.();video.srcObject?.getTracks().forEach(track=>track.stop());video.srcObject=null;cameraOn=false;modelReady=false;detections=[];smoothHands=[null,null];
}

function configureCanvas(){const scale=Math.min(3,Math.max(1,(canvas.clientWidth||W)/W*(window.devicePixelRatio||1)));const w=Math.round(W*scale),h=Math.round(H*scale);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}canvas.renderScale=canvas.width/W;}
function resetGame(){window.VictoryScene?.stop();if(tutorial){tutorial.reset();session=tutorial.game;paused=false;keys={};lastTime=0;$('pausePanel').classList.add('hidden');$('win').classList.add('hidden');drawAll();updateHUD();return;}poseFilters.forEach(f=>f.reset());paused=false;resultRecorded=false;$('pausePanel').classList.add('hidden');window.GameAudio?.setPaused(false);session.reset(levelIndex);elapsed=0;lastTime=0;$("win").classList.add('hidden');$("levelTitle").textContent='CHAPTER 0'+(levelIndex+1)+' / '+LEVELS[levelIndex].name;$("levelSelect").value=String(levelIndex);$("puzzleHelp").textContent=LEVELS[levelIndex].hint;configureCanvas();drawAll();updateHUD();saveJourney();}
function drawAll(){elapsed=session.time;const scale=canvas.renderScale||1;context.setTransform(scale,0,0,scale,0,0);context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';paintSharedWorld(context,session);if(tutorial)drawTutorialTargets();}
function roundedRect(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();}
function nextAction(i){const p=session.players[i];return session.nodes.filter(n=>!session.nodeDone(n)&&session.has(n.requires)&&(n.actor==null||n.actor===i)).sort((a,b)=>Math.hypot(p.x-session.nodePosition(a).x,p.y-session.nodePosition(a).y)-Math.hypot(p.x-session.nodePosition(b).x,p.y-session.nodePosition(b).y))[0];}
function actorObjective(i,next){
 const p=session.players[i];
 if(p.goal)return '已到出口';
 if(session.crates.some(b=>b.held===i))return '携带物体 · 捏合放下';
 if(session.has(session.level.goals[i].requires))return '通路已解锁 · 前往出口';
 if(session.level.optics&&next?.mirror){const id=next.mirror,hit=session.opticalPath()[id==='one'?1:2]?.hit;return (id==='one'?'①镜':'②镜')+' '+session.level.optics.angles[id][session.mirrors[id]]+'° → '+(id==='one'?'135° 向左':'45° 向上')+' · '+(hit?'松手后张掌锁定':'比 V 调角');}
 if(next?.kind==='password')return '火人密码 '+(next.index+1)+'/3：'+POSE_LABELS[next.sequence[next.index]]+' · 靠近密码台保持手势';
 if(next){const n=session.nodePosition(next);return (NODE_TITLES[next.kind]||'操作')+' · '+(n.y<p.y-70?'上层':n.y>p.y+70?'下层':'同层')+(n.x>p.x+60?'右侧':n.x<p.x-60?'左侧':'附近');}
 if(p.inventory.length)return '已取钥印 · 前往插槽或出口';
 const crate=session.level.crates[0];
 if(crate&&!session.flags.has(crate.type==='light'?'source':'weight')&&!session.flags.has('warehouse-key'))return '捏合搬箱 · 放到定位槽／压板';
 const plate=session.level.plates.find(t=>!t.crateOnly&&!session.flags.has(t.id)&&(t.actor==null||t.actor===i));
 if(plate)return session.has(plate.requires)?'踩下地板开关 · 展开队友楼梯':'等待队友开路，再踩地板开关';
 return '等待队友打开通路';
}
function updateHUD(){
 if(tutorial){updateTutorial();return;}
 const secs=Math.floor(session.time);
 $("runStats").textContent=String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0')+' · 复位 '+session.deaths+' 次';
 $("levelObjective").textContent=LEVELS[levelIndex].shape+' · 奖励晶石 '+session.gems.filter(g=>g.collected).length+'/'+session.gems.length;
 for(let i=0;i<2;i++){const next=nextAction(i);$(i===0?'iceTask':'fireTask').textContent=actorObjective(i,next);$(i===0?'iceMeter':'fireMeter').style.width=(next?next.progress[i]/next.hold*100:session.has(session.level.goals[i].requires)?100:0)+'%';}
 $("tip").textContent=session.message||LEVELS[levelIndex].hint;
 if(session.complete){if(!resultRecorded){const stars=journey.record(levelIndex,session.time,session.deaths,session.gems.filter(g=>g.collected).length,session.gems.length);resultRecorded=true;journey.data.current=levelIndex;journey.save();window.VictoryScene?.play({name:LEVELS[levelIndex].name,final:levelIndex===LEVELS.length-1,stars,time:session.time,deaths:session.deaths,gems:session.gems.filter(g=>g.collected).length,total:session.gems.length});}$("win").classList.remove('hidden');$("winTitle").textContent=levelIndex===5?'世界树心已苏醒':LEVELS[levelIndex].name+' · 完成';$("winSummary").textContent='本次 '+('★'.repeat(1+(session.gems.every(g=>g.collected)?1:0)+(session.deaths===0?1:0)))+' · 用时 '+secs+' 秒 · 复位 '+session.deaths+' 次 · 奖励晶石 '+session.gems.filter(g=>g.collected).length+'/'+session.gems.length;$("nextBtn").textContent=levelIndex===5?'从第一关再挑战 ↗':'下一关 ↗';}
}
async function start(useKeyboard=false){
 if(starting&&!useKeyboard)return;
 const cameraRequest=++cameraSession;
 const savedRun=journey.data.run;const alreadyPlaying=running;keyboard=useKeyboard;intro.classList.add("hidden");game.classList.remove("hidden");if(!alreadyPlaying){resetGame();if(!tutorial)restoreJourney(savedRun);saveJourney();drawAll();updateHUD();}setPaused(false);window.GameAudio?.setPaused(false);
 if(!running){running=true;lastTime=0;frameId=requestAnimationFrame(loop);}
 if(keyboard){canvas.focus?.();starting=false;$("retryCamera").disabled=false;stopCamera();reportTracking("键盘：冰 A/D 移动 W 跳跃，S握拳 E张掌 Q捏合 R比V；火 ←/→移动 ↑跳跃，↓握拳 J张掌 K捏合 L比V。");setStatus(0,"键盘控制");setStatus(1,"键盘控制");return;}
 starting=true;$("retryCamera").disabled=true;
 try{
  stopCamera();lastDetectAt=0;detectionFrames=0;
  showCam=true;cameraBox.style.display="block";$("camToggle").textContent="隐藏摄像头";
  if(!navigator.mediaDevices?.getUserMedia)throw new Error("浏览器无法访问摄像头，请通过 localhost 或 HTTPS 打开游戏");
  reportTracking("正在请求摄像头权限，请在浏览器中点击允许…");
  const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:"user"},audio:false});
  if(cameraRequest!==cameraSession){stream.getTracks().forEach(track=>track.stop());return;}
  video.srcObject=stream;await withTimeout(video.play(),15000,"摄像头画面未就绪，请关闭占用摄像头的软件后重试");if(cameraRequest!==cameraSession)return;cameraOn=true;
  handOverlay.width=video.videoWidth||W;handOverlay.height=video.videoHeight||H;
  reportTracking("摄像头已连接，正在下载手部识别模型，首次加载可能需要一些时间…");
  await loadHandLibrary();if(cameraRequest!==cameraSession)return;
  if(!handModel){const loaded=await withTimeout(ml5.handPose({maxHands:2,flipped:false}),60000,"模型加载超时，请检查网络后重试");if(cameraRequest!==cameraSession)return;handModel=loaded;}
  modelReady=true;trackingStartedAt=performance.now();
  handModel.detectStart(video,res=>{
   if(keyboard||!cameraOn)return;
   detections=Array.isArray(res)?res:[];detectionFrames++;lastDetectAt=performance.now();
   assignHands(detections);drawHandDebug();
  });
  reportTracking("模型已启动：请将完整手掌放入画面，距离摄像头约 40–80 厘米。");
 }catch(e){
  if(cameraRequest!==cameraSession)return;
  console.error("Camera/HandPose init failed:",e);stopCamera();handModel=null;
  const messages={NotAllowedError:"摄像头权限被拒绝，请在地址栏的网站权限中允许摄像头后重试",NotFoundError:"未找到摄像头，请连接摄像头后重试",NotReadableError:"摄像头被占用，请关闭其他视频软件后重试"};
  reportTracking("启动失败："+(messages[e.name]||e.message||e));handDebug.textContent=trackingMessage;
 }finally{if(cameraRequest===cameraSession){starting=false;$("retryCamera").disabled=false;}}
}
function getPoints(hand){
 // ml5 HandPose 通常返回 keypoints 数组；这里兼容具名关键点输出。
 if(Array.isArray(hand?.keypoints)) return hand.keypoints.map(p=>Array.isArray(p)?{x:p[0],y:p[1]}:p);
 if(Array.isArray(hand?.landmarks)) return hand.landmarks.map(p=>Array.isArray(p)?{x:p[0],y:p[1]}:p);
 const names=["wrist","thumb_cmc","thumb_mcp","thumb_ip","thumb_tip","index_finger_mcp","index_finger_pip","index_finger_dip","index_finger_tip","middle_finger_mcp","middle_finger_pip","middle_finger_dip","middle_finger_tip","ring_finger_mcp","ring_finger_pip","ring_finger_dip","ring_finger_tip","pinky_finger_mcp","pinky_finger_pip","pinky_finger_dip","pinky_finger_tip"];
 if(hand){const arr=names.map(n=>hand[n]);if(arr.every(Boolean))return arr;}
 return [];
}
function pointAt(hand,idx){const pts=getPoints(hand);return pts[idx]||null;}
function handCenter(h){const p=getPoints(h),arr=[p[0],p[5],p[9],p[13],p[17]].filter(k=>k&&Number.isFinite(k.x)&&Number.isFinite(k.y));if(!arr.length)return {x:W/2,y:H/2};return {x:arr.reduce((s,k)=>s+k.x,0)/arr.length,y:arr.reduce((s,k)=>s+k.y,0)/arr.length};}
function assignHands(res){
 const previous=smoothHands;smoothHands=[null,null];
 const valid=(Array.isArray(res)?res:[]).filter(h=>getPoints(h).length===21&&getPoints(h).every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)))
  .map(hand=>{const c=handCenter(hand);return {hand,x:clamp(c.x/(video.videoWidth||W),0,1),y:clamp(c.y/(video.videoHeight||H),0,1)};})
  .sort((a,b)=>b.x-a.x).slice(0,2);
 // Preview is mirrored: a larger source x appears on the left of the camera preview.
 // Two hands follow visual order; a single hand controls the side where it appears.
 if(valid.length===2){smoothHands[0]=valid[0];smoothHands[1]=valid[1];}
 else if(valid.length===1){smoothHands[valid[0].x>=.5?0:1]=valid[0];}
 for(let i=0;i<2;i++){
  const current=smoothHands[i],old=previous[i];
  if(current){if(old&&Math.abs(old.x-current.x)<.25){current.x=old.x*.35+current.x*.65;current.y=old.y*.35+current.y*.65;}lastSeen[i]=performance.now();setStatus(i,"已识别");}
  else setStatus(i,i===0?"等待画面左侧的手":"等待画面右侧的手");
 }
}
function drawHandDebug(){
 const c=handCtx,w=handOverlay.width,h=handOverlay.height;c.clearRect(0,0,w,h);
 const colors=["#77e8ff","#ffab68"];let n=0;
 for(const hand of detections){const pts=getPoints(hand);if(pts.length<9)continue;const slot=smoothHands.findIndex(item=>item?.hand===hand);const col=colors[slot>=0?slot:n%2];n++;
  // skeleton edges for wrist and finger chains
  const edges=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  c.strokeStyle=col;c.lineWidth=3;c.beginPath();for(const [a,b] of edges){const p=pts[a],q=pts[b];if(p&&q&&Number.isFinite(p.x)&&Number.isFinite(q.x)){c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);}}c.stroke();
  pts.forEach((p,j)=>{if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return;c.beginPath();c.arc(p.x,p.y,j===0?5:3,0,Math.PI*2);c.fillStyle=j===8?"#fff" :col;c.fill();});
 }
 const age=lastDetectAt?((performance.now()-lastDetectAt)/1000).toFixed(1)+"s":"—";
 handDebug.textContent=`HANDPOSE ${modelReady?"READY":"LOADING"}  |  检测到：${detections.length} 只手\n有效关键点：${n}  |  回调：${detectionFrames}  |  最近更新：${age}`;
}
function getGestures(i){
 if(keyboard){const bindings=i===0?{fist:'KeyS',palm:'KeyE',pinch:'KeyQ',peace:'KeyR'}:{fist:'ArrowDown',palm:'KeyJ',pinch:'KeyK',peace:'KeyL'};const pose=Object.keys(bindings).find(k=>keys[bindings[k]])||'none';return {x:i===0?(keys.KeyD?1:0)-(keys.KeyA?1:0):(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),jump:i===0?!!keys.KeyW:!!keys.ArrowUp,skill:pose==='fist',pose};}
 const sh=smoothHands[i];if(!sh||performance.now()-lastSeen[i]>220){poseFilters[i].reset();return {x:0,jump:false,skill:false,pose:'none'};}
 const gesture=poseFilters[i].update(classifyHand(getPoints(sh.hand)),performance.now()),previewX=1-sh.x;
 setStatus(i,gesture.jump?'食指向上 · 跳跃':POSE_LABELS[gesture.pose]);
 return {x:clamp(i===0?previewX*2:(previewX-.5)*2,0,1),...gesture,skill:gesture.pose==='fist'};
}

function loop(now){
 if(!running)return;const dt=Math.min((now-(lastTime||now))/1000,.035);lastTime=now;
 if(!paused&&!tutorial?.complete&&(keyboard||modelReady)){const inputs=session.players.map((p,i)=>{const g=getGestures(i);let move=keyboard?g.x:clamp((g.x*W-p.x)*5/210,-1,1);if(!keyboard&&(!smoothHands[i]||performance.now()-lastSeen[i]>220))move=0;
 if(!keyboard&&p.ground&&session.nodes.some(n=>!session.nodeDone(n)&&session.has(n.requires)&&(n.actor==null||n.actor===i)&&session.near(p,session.nodePosition(n),n.kind==='password'?45:28)&&(g.pose===n.kind||n.kind==='password'&&g.pose!=='none')))move=0;
 if(!keyboard&&p.ground&&g.pose==='pinch'&&session.crates.some(b=>b.held===i||b.held===null&&Math.hypot(b.x-p.x,b.y-p.y)<58))move=0;
 if(!keyboard&&p.ground&&session.level.sync&&g.pose==='palm'&&session.near(p,session.level.sync.positions[i],26))move=0;
 if(tutorial&&!keyboard&&tutorial.step===7)move=0;return {move,jump:g.jump,pose:g.pose};});const collectedBefore=session.gems.filter(g=>g.collected).length+session.keys.filter(k=>k.collected).length;session.tick(dt,inputs);if(tutorial)tutorial.advance(inputs);const collectedNow=session.gems.filter(g=>g.collected).length+session.keys.filter(k=>k.collected).length;if(collectedNow>collectedBefore)window.GameAudio?.pickup(collectedNow-collectedBefore);}
 if(!paused&&tutorial?.readyToAdvance(dt))continueTutorial();
 if(!paused){saveClock+=dt;if(saveClock>=2){saveClock=0;saveJourney();}}drawAll();updateHUD();if(cameraOn&&modelReady&&!keyboard){if(now-(lastDetectAt||trackingStartedAt)>8000)reportTracking('识别暂停，请重试手势或切换键盘');drawHandDebug();}frameId=requestAnimationFrame(loop);
}
$("startBtn").addEventListener('click',()=>start(false));$("keyboardBtn").addEventListener('click',()=>start(true));$("switchKeyboard").addEventListener('click',()=>start(true));$("retryCamera").addEventListener('click',()=>start(false));
$("restartBtn").addEventListener('click',resetGame);$("againBtn").addEventListener('click',resetGame);$("resetObjects").addEventListener('click',()=>session.resetObjects());
$("nextBtn").addEventListener('click',()=>{levelIndex=(levelIndex+1)%LEVELS.length;resetGame();});
$("camToggle").addEventListener('click',()=>{showCam=!showCam;cameraBox.style.display=showCam?'block':'none';$("camToggle").textContent=showCam?'隐藏摄像头':'显示摄像头';});
window.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();setPaused(!paused);return;}if(paused){if(e.code==='Tab'){e.preventDefault();const a=$('resumeBtn'),b=$('pauseMenuBtn');(document.activeElement===a?b:a).focus?.();}return;}if(e.target?.tagName==='SELECT'||e.target?.tagName==='INPUT')return;keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});window.addEventListener('keyup',e=>keys[e.code]=false);window.addEventListener('blur',()=>{keys={};setPaused(true);});window.addEventListener('pagehide',()=>{saveJourney();stopCamera();});window.addEventListener('resize',()=>{configureCanvas();drawAll();});
for(let i=0;i<LEVELS.length;i++){const option=document.createElement('option');option.value=String(i);option.textContent=(i+1)+'. '+LEVELS[i].name;$("levelSelect").appendChild(option);}$("levelSelect").addEventListener('change',e=>{levelIndex=Number(e.target.value);resetGame();canvas.focus?.();});resetGame();booting=false;renderJourney();
$('pauseBtn').addEventListener('click',()=>setPaused(true));$('resumeBtn').addEventListener('click',()=>setPaused(false));for(const id of ['menuBtn','pauseMenuBtn'])$(id).addEventListener('click',returnToMenu);document.addEventListener?.('visibilitychange',()=>{if(document.hidden)setPaused(true);});
$('musicVolume').value=String(Math.round(journey.data.settings.volume*100));$('volumeValue').textContent=$('musicVolume').value+'%';$('musicVolume').addEventListener('input',e=>{journey.data.settings.volume=Number(e.target.value)/100;$('volumeValue').textContent=e.target.value+'%';window.GameAudio?.setVolume(journey.data.settings.volume);journey.save();});
window.GameAudio?.configure(journey.data.settings,(settings)=>{Object.assign(journey.data.settings,settings);journey.save();});

function launchTutorial(useKeyboard){if(running)return;tutorial=new Tutorial();session=tutorial.game;$('tutorialPanel').classList.remove('hidden');$('levelSelect').disabled=true;start(useKeyboard);canvas.focus?.();}
function updateTutorial(){
 const [title,help,task,bindings]=tutorial.describe();$('tutorialCount').textContent='安全教学 · '+(tutorial.step+1)+'/9';$('tutorialTitle').textContent=title;$('tutorialHelp').textContent=help+(keyboard?' 按键：'+bindings:'');$('levelTitle').textContent='新手教学 · 练习庭院';$('runStats').textContent='安全练习 · 不计成绩';$('levelObjective').textContent='可以随时重练或返回菜单，正式存档保持不变';$('puzzleHelp').textContent=help;$('tip').textContent=tutorial.complete?'双方完成！即将自动进入下一步。':help;
 const messages=session.players.map((p,i)=>{const detected=keyboard||smoothHands[i]&&performance.now()-lastSeen[i]<=220;const input=getGestures(i);const n=session.nodes.find(n=>n.actor===i);const progress=tutorial.done[i]?100:n?n.progress[i]/n.hold*100:0;$(i?'fireMeter':'iceMeter').style.width=progress+'%';$(i?'fireTask':'iceTask').textContent=(i?'火':'冰')+'：'+(tutorial.done[i]?'✓ 已完成':task);return (i?'火':'冰')+'：'+(tutorial.done[i]?'已完成':!detected?'未检测到手，请让完整手掌进入对应半边画面':input.jump?'已识别：食指跳跃':'已识别：'+POSE_LABELS[input.pose]);});
 $('tutorialFeedback').textContent=messages.join(' ｜ ');$('tutorialNext').textContent=tutorial.complete?(tutorial.step===8?'教学完成，即将自动打开关卡地图…':'操作成功，即将自动进入下一步…'):'完成双方操作后将自动继续';
}
function drawTutorialTargets(){const c=context;c.save();for(const [i,x] of (tutorial.step===1?[400,560]:[5,8].includes(tutorial.step)?[420,540]:[300,660]).entries()){c.strokeStyle=i?'#ffbd77':'#a0eff6';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.ellipse(x,594,28,8,0,0,Math.PI*2);c.stroke();c.setLineDash([]);c.fillStyle=c.strokeStyle;c.font='13px sans-serif';c.textAlign='center';c.fillText(tutorial.done[i]?'✓ 完成':i?'火的目标':'冰的目标',x,466);}c.restore();}
$('tutorialCamera').addEventListener('click',()=>launchTutorial(false));$('tutorialKeyboard').addEventListener('click',()=>launchTutorial(true));$('tutorialAgain').addEventListener('click',()=>resetGame());function continueTutorial(){
 if(!tutorial?.complete)return;
 keys={};poseFilters.forEach(f=>f.reset());smoothHands=[null,null];lastSeen=[0,0];lastTime=0;
 if(tutorial.step===8){
  journey.data.tutorialComplete=true;journey.save();returnToMenu();if(typeof showFront==='function')showFront('lobby');return;
 }else{tutorial.next();session=tutorial.game;}
 drawAll();updateHUD();canvas.focus?.();
}
