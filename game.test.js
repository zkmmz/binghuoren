const fs=require('node:fs');
const assert=require('node:assert/strict');
const {LEVELS}=require('./levels.js');const {SharedGame}=require('./shared-engine.js');
let g;
const frame=(inputs=[{},{}])=>g.tick(1/120,inputs);
const idle=n=>{for(let k=0;k<n;k++)frame();};
function go(i,x,y,jump=false){
 const p=g.players[i];idle(4);let jumped=false;
 for(let n=0;n<700;n++){
  const input={move:Math.abs(p.x-x)>2?Math.sign(x-p.x):0};
  if(jump&&!jumped&&p.ground){input.jump=true;jumped=true;}
  const inputs=[{},{}];inputs[i]=input;frame(inputs);
  if(p.goal)return;
  if(n>5&&Math.abs(p.x-x)<=2&&Math.abs(p.y-y)<3&&p.ground)return;
 }
 throw Error('route '+g.index+' actor '+i+' target '+x+','+y+' actual '+p.x.toFixed(1)+','+p.y.toFixed(1)+' deaths '+g.deaths);
}
function pose(i,kind,n=90){idle(5);for(let k=0;k<n;k++){const a=[{},{}];a[i]={pose:kind};frame(a);}idle(3);}
function stairs(i,points){for(const [x,y,jump=true] of points)go(i,x,y,jump);}
// 1: each side opens the other side, then deploys an actual new stair.
g=new SharedGame(LEVELS,0);pose(1,'palm');assert(!g.flags.has('statue'));
go(0,130,584);pose(0,'fist');assert(g.gateOpen(g.level.gates[0]));
go(0,220,529,true);go(1,360,584);pose(1,'palm');assert(g.flags.has('statue'));
stairs(0,[[335,474],[405,419],[450,364]]);assert(g.flags.has('stairs'));
go(1,780,584);stairs(1,[[780,529],[690,474],[605,419],[530,364]]);assert(g.complete);assert.equal(g.deaths,0);console.log('PASS chapter 1 shared rooms and partner gates');
// 2: branch gates, elemental role restrictions, physical keys and sockets.
g=new SharedGame(LEVELS,1);go(0,310,584);stairs(0,[[255,519],[150,454],[90,389]]);pose(0,'palm');
go(1,650,584);stairs(1,[[700,519],[800,454],[870,389]]);pose(1,'pinch');
stairs(0,[[150,324],[285,259],[400,194]]);go(0,430,194);pose(0,'pinch');
stairs(1,[[800,324],[675,259],[560,194]]);go(1,530,194);pose(1,'pinch');assert(g.complete);assert.equal(g.deaths,0);console.log('PASS chapter 2 Y branches, safe elements, key insertion');
// 3: an elevator carries its passenger; deployed stairs let the second player join.
g=new SharedGame(LEVELS,2);go(1,200,584);pose(1,'palm');idle(430);assert.equal(g.lifts[0].y,420);assert(Math.abs(g.players[0].y-404)<2);
go(0,600,404,true);go(0,650,404);pose(0,'fist');assert(g.flags.has('mid-lock'));
stairs(1,[[290,519],[370,464],[320,404],[480,404]]);go(0,480,404,true);pose(0,'peace');idle(430);assert.equal(g.lifts[0].y,240);
go(0,620,224,true);go(0,820,224);go(1,620,224,true);go(1,880,224);assert(g.complete);assert.equal(g.deaths,0);console.log('PASS chapter 3 passenger lift and return stairs');
// 4: move a real lamp crate, then physically traverse the S corridor and solve mirrors.
g=new SharedGame(LEVELS,3);go(0,210,584);pose(0,'pinch');assert.equal(g.crates[0].held,0);go(0,744,584);pose(0,'pinch');idle(20);assert(g.flags.has('source'));
function climbCorridor(i){go(i,850,584);stairs(i,[[850,519],[765,454],[730,389]]);}
climbCorridor(1);go(1,650,389);pose(1,'palm');assert(!g.flags.has('mirror-one'),'wrong angle cannot unlock');pose(1,'peace');pose(1,'palm');assert(g.flags.has('mirror-one'));
go(1,350,389);pose(1,'peace');pose(1,'peace');pose(1,'palm');assert(g.flags.has('mirror-two'));
function upperCorridor(i,target){go(i,155,389);stairs(i,[[140,324],[220,259],[330,194]]);go(i,target,194);}
upperCorridor(1,860);climbCorridor(0);upperCorridor(0,800);assert(g.complete);assert.equal(g.deaths,0);console.log('PASS chapter 4 lamp transport, mirror angles and S traversal');
// 5: a crate supplies persistent weight, a password deploys the cross-room bridge.
g=new SharedGame(LEVELS,4);go(0,210,584);pose(0,'pinch');go(0,634,584);pose(0,'pinch');idle(25);assert(g.flags.has('weight'));
function climbStore(i){go(i,850,584);stairs(i,[[850,529],[745,474],[650,419],[620,364]]);}
climbStore(1);go(1,780,364);pose(1,'peace');assert.equal(g.nodes[0].index,0);pose(1,'fist');pose(1,'palm');pose(1,'peace');assert(g.flags.has('password'));
go(1,180,364);assert(g.flags.has('warehouse-key'));g.resetObjects();assert(!g.flags.has('weight'));assert(g.gateOpen(g.level.gates[0]),'key keeps return gate open after box recovery');
climbStore(0);go(1,640,364);function roof(i,target){stairs(i,[[640,299],[730,234],[820,179],[850,144]]);go(i,target,144);}
roof(0,420);roof(1,480);assert(g.complete);assert.equal(g.deaths,0);console.log('PASS chapter 5 warehouse loop, crate recovery and roof exit');
// 6: opposite starts, opposite-role gates and a safe, two-sided rotor bridge.
g=new SharedGame(LEVELS,5);stairs(0,[[155,529],[245,474],[145,419],[100,364]]);assert(g.flags.has('ring-ice'));
go(1,650,144);go(1,600,209);go(1,680,274);go(1,790,329);go(1,875,364);assert(g.flags.has('ring-fire'));
go(0,250,364);pose(0,'peace');pose(0,'peace');pose(0,'palm');assert.equal(g.rotorMode,2);
go(0,440,364);pose(0,'pinch');go(1,520,364);pose(1,'pinch');assert(g.has(['heart-ice','heart-fire']));pose(0,'palm',160);assert(!g.flags.has('heart-open'));
idle(5);for(let n=0;n<160;n++)frame([{pose:'palm'},{pose:'palm'}]);assert(g.complete);assert.equal(g.deaths,0);console.log('PASS chapter 6 shared hub, real rotor decks and dual-player seal');

// Browser adapter and renderer smoke test across all chapters and graph states.
const vm=require('node:vm');const els=new Map();
const ctx=new Proxy({}, {get:(o,k)=>k in o?o[k]:k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});
function el(id){if(!els.has(id))els.set(id,{style:{},classList:{add(){},remove(){},toggle(){}},appendChild(){},getContext:()=>ctx,addEventListener(){},clientWidth:960,width:960,height:640,textContent:''});return els.get(id);}
const scope={document:{getElementById:el,createElement:()=>({})},window:{addEventListener(){},devicePixelRatio:2},performance:{now:()=>0},Image:class{constructor(){this.complete=true;this.naturalWidth=1536;this.naturalHeight=1024;}},console,setTimeout,clearTimeout,requestAnimationFrame(){}};
vm.createContext(scope);
for(const file of ['gesture-puzzles.js','levels.js','shared-engine.js','props-art.js','temple-art.js','shared-art.js','progress.js','tutorial.js','script.js'])vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,file),'utf8'),scope);
vm.runInContext(`
 for(levelIndex=0;levelIndex<6;levelIndex++){
  resetGame();const before=JSON.stringify(session.players);drawAll();if(before!==JSON.stringify(session.players))throw Error('Renderer mutated gameplay');
  for(const n of session.nodes)session.flags.add(n.id);for(const k of session.keys)session.flags.add(k.id);for(const p of session.level.plates)session.flags.add(p.id);session.rotorMode=2;session.flags.add('heart-open');drawAll();updateHUD();
 }
`,scope);
console.log('PASS browser adapter and high-DPI rendering for all 6 maps, locked/unlocked states');

// Local invariants in addition to the six no-teleport walkthroughs.
assert.equal(new Set(LEVELS.map(l=>JSON.stringify(l.platforms))).size,6,'all maps must have distinct geometry');
g=new SharedGame(LEVELS,0);g.players[1].x=130;pose(1,'fist');assert(!g.flags.has('ice-lock'),'wrong actor cannot trigger elemental lock');
g.players[0].x=130;pose(0,'fist',30);assert(!g.flags.has('ice-lock'),'short transient is not enough');pose(0,'fist');assert(g.flags.has('ice-lock'));
g=new SharedGame(LEVELS,1);Object.assign(g.players[1],{x:90,y:389,ground:true});frame();assert.equal(g.deaths,1,'fire is hurt by water');Object.assign(g.players[0],{x:90,y:389,ground:true});frame();assert.equal(g.deaths,1,'ice is safe in water');
g=new SharedGame(LEVELS,3);g.flags.add('source');Object.assign(g.crates[0],{x:770,y:586});Object.assign(g.players[0],{x:650,y:389,ground:true});pose(0,'peace',240);assert.equal(g.mirrors.one,1,'held V must turn only once');pose(0,'palm');assert(g.flags.has('mirror-one'));pose(0,'peace');assert.equal(g.mirrors.one,1,'locked mirror must not rotate again');
g=new SharedGame(LEVELS,5);g.flags.add('ring-ice');g.flags.add('ring-fire');g.rotorMode=2;g.rotorSelection=1;Object.assign(g.players[0],{x:330,y:364,ground:true});assert.equal(g.act(g.nodes.find(n=>n.action==='rotor-confirm'),g.players[1]),false);assert.equal(g.rotorMode,2,'never retract bridge under passenger');
console.log('PASS role restrictions, hold debounce, elemental hazards, mirror latch and rotor passenger protection');

vm.runInContext(`
 function testHand(fingers,pinch=false){const p=Array.from({length:21},()=>({x:0,y:70}));p[0]={x:0,y:100};[5,9,13,17].forEach((m,k)=>{const x=-30+k*20;p[m]={x,y:40};p[m+1]={x,y:0};p[m+2]={x,y:20};p[m+3]={x,y:fingers[k]?-50:65};});p[4]=pinch?{x:p[8].x+1,y:p[8].y+1}:{x:-90,y:60};return p;}
 const cases=[[[false,false,false,false],false,'fist'],[[true,true,true,true],false,'palm'],[[true,true,false,false],false,'peace'],[[false,true,true,true],true,'pinch']];
 for(const [f,p,pose] of cases)if(classifyHand(testHand(f,p)).pose!==pose)throw Error('Classifier '+pose);
 if(classifyHand(testHand([true,true,true,true])).jump)throw Error('Palm must not jump');
 if(!classifyHand(testHand([true,false,false,false])).jump)throw Error('Index should jump');
 keyboard=false;modelReady=true;lastSeen=[0,0];smoothHands=[{x:.75,hand:{keypoints:testHand([true,true,true,true])}},{x:.25,hand:{keypoints:testHand([true,true,true,true])}}];
 if(getGestures(0).x!==.5||getGestures(1).x!==.5)throw Error('Both hands must be able to reach the shared center');
`,scope);
console.log('PASS hand gesture classes, jump separation and shared-center hand mapping');

// Optical direction must agree with the rendered mirror surface, not an unlock flag.
g=new SharedGame(LEVELS,3);assert.equal(g.opticalPath().length,0);g.flags.add('source');
for(let one=0;one<3;one++)for(let two=0;two<3;two++){g.mirrors={one,two};const rays=g.opticalPath();assert.equal(!!rays[1]?.hit,one===1);assert.equal(!!rays[2]?.hit,one===1&&two===2);}
g.mirrors={one:0,two:2};assert.equal(g.act(g.nodes.find(n=>n.id==='mirror-one'),g.players[0]),false);
g.mirrors={one:1,two:2};assert(g.act(g.nodes.find(n=>n.id==='mirror-one'),g.players[0]));assert(g.act(g.nodes.find(n=>n.id==='mirror-two'),g.players[0]));
console.log('PASS all 9 mirror configurations and source-to-receiver reflection geometry');

vm.runInContext(`facilityArt.ready=true;facilityArt.cells=Array.from({length:20},(_,i)=>({x:i%5*100,y:Math.floor(i/5)*100,w:90,h:90}));for(levelIndex=0;levelIndex<6;levelIndex++){resetGame();drawAll();for(const n of session.nodes)session.flags.add(n.id);for(const p of session.level.plates)session.flags.add(p.id);session.rotorMode=2;drawAll();}facilityArt.ready=false;`,scope);
console.log('PASS painted facility rendering across all 6 maps and unlock states');

// Exercise real atlas construction as well as the ready/fallback render branches.
vm.runInContext(`facilityArt.ready=false;facilityArt.cells=[];const atlasTestContext=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(1000*800*4).fill(255)})},{get:(o,k)=>k in o?o[k]:k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}});document.createElement=()=>({getContext:()=>atlasTestContext});prepareFacilityArt();if(!facilityArt.ready||facilityArt.cells.length!==20)throw Error('Incomplete facility atlas');for(const cell of facilityArt.cells)if(cell.w<=0||cell.h<=0)throw Error('Empty facility cell');`,scope);
console.log('PASS construction of 20 code-native facility atlas cells');

vm.runInContext(`
 for(levelIndex=0;levelIndex<6;levelIndex++){
  resetGame();session.time=17.5;session.deaths=2;session.players[0].x+=7;session.flags.add('test-flag');session.nodes[0].progress[0]=.3;session.mirrors.one=1;if(session.crates.length)session.crates[0].held=0;
  saveJourney();const saved=JSON.parse(JSON.stringify(journey.data.run));const x=session.players[0].x;resetGame();if(!restoreJourney(saved)||session.time!==17.5||session.players[0].x!==x||!session.flags.has('test-flag')||session.nodes[0].progress[0]!==.3)throw Error('Snapshot restore '+levelIndex);
 }
 levelIndex=0;resetGame();running=true;keyboard=true;setPaused(true);const pausedTime=session.time;loop(1000);if(session.time!==pausedTime)throw Error('Pause advanced timer');setPaused(false);loop(1016);loop(1032);if(session.time<=pausedTime)throw Error('Resume failed');
 saveJourney();const invalid=JSON.parse(JSON.stringify(journey.data.run));invalid.state.players[0].x=null;resetGame();if(restoreJourney(invalid))throw Error('Corrupt snapshot accepted');
 returnToMenu();if(running||cameraOn||starting)throw Error('Menu did not stop session');
 resetGame();session.complete=true;session.time=12;session.gems.forEach(g=>g.collected=true);updateHUD();const first=JSON.stringify(journey.data.records[0]);session.time=90;updateHUD();if(JSON.stringify(journey.data.records[0])!==first)throw Error('Completion recorded multiple times');
`,scope);
console.log('PASS six-map save restoration, pause/resume timing, menu cleanup and one-time completion records');

vm.runInContext(`let pickupSounds=0;window.GameAudio={setPaused(){},pickup(n){pickupSounds+=n;}};levelIndex=0;resetGame();running=true;keyboard=true;keys={};const crystal=session.gems[0];session.players[0].x=crystal.x;session.players[0].y=crystal.y+12;loop(2000);loop(2016);if(pickupSounds!==1)throw Error('Pickup sound must occur exactly once per collected crystal');const savedPickup=JSON.parse(JSON.stringify(journey.data.run));saveJourney();const restoredPickup=JSON.parse(JSON.stringify(journey.data.run));resetGame();restoreJourney(restoredPickup);loop(2032);if(pickupSounds!==1)throw Error('Restoring collected crystal must not replay sound');`,scope);
console.log('PASS one pickup sound per crystal and no sound on restored collections');

vm.runInContext(`
 const noisyFist=testHand([false,false,false,false]);noisyFist[16].y=-30;if(classifyHand(noisyFist).pose!=='fist')throw Error('One noisy non-pointing finger should tolerate a fist');
 const filter=new PoseStabilizer();filter.update({pose:'fist',jump:false},0);if(filter.update({pose:'fist',jump:false},100).pose!=='fist')throw Error('Stable fist not accepted');
 if(filter.update({pose:'none',jump:false},160).pose!=='fist')throw Error('Brief fist jitter not bridged');if(filter.update({pose:'none',jump:false},230).pose!=='none')throw Error('Unknown pose stuck as fist');
 filter.update({pose:'fist',jump:false},300);filter.update({pose:'fist',jump:false},400);if(!filter.update({pose:'none',jump:true},420).jump)throw Error('Jump swallowed by fist filter');filter.reset();if(filter.pose!=='none')throw Error('Stale hand not reset');
`,scope);
console.log('PASS noisy fist tolerance, temporal jitter filter, release timeout and jump separation');
g=new SharedGame(LEVELS,4);Object.assign(g.players[1],{x:780,y:364,ground:true});pose(1,'fist');const password=g.nodes.find(n=>n.id==='password');assert.equal(password.index,1);pose(1,'fist');assert.equal(password.index,1,'repeating previous password step must not reset or advance');pose(1,'palm',24);pose(1,'peace',24);assert.equal(password.index,1,'different partial poses cannot combine their hold time');pose(1,'palm');assert.equal(password.index,2);pose(1,'palm');assert.equal(password.index,2);pose(1,'peace');assert(g.flags.has('password'));
console.log('PASS fifth chapter password debounce, per-pose hold and repeated-step tolerance');

vm.runInContext(`levelIndex=0;resetGame();running=false;saveJourney();const savedBeforeTutorial=JSON.stringify(journey.data.run);launchTutorial(true);if(!tutorial||session!==tutorial.game)throw Error('Tutorial not active');saveJourney();if(JSON.stringify(journey.data.run)!==savedBeforeTutorial)throw Error('Tutorial overwrote formal save');updateHUD();drawAll();setPaused(true);if(!paused)throw Error('Tutorial cannot pause');setPaused(false);returnToMenu();if(tutorial||running||JSON.stringify(journey.data.run)!==savedBeforeTutorial)throw Error('Tutorial exit damaged formal progress');`,scope);
console.log('PASS tutorial adapter, pause and formal save isolation');

vm.runInContext(`
 returnToMenu();levelIndex=0;resetGame();session.time=37.4;saveJourney();const formalBeforeAuto=JSON.stringify(journey.data.run);launchTutorial(true);
 keys={KeyE:true,KeyJ:true};let autoNow=3000;for(let i=0;i<120;i++){autoNow+=16;loop(autoNow);}if(!tutorial||tutorial.step!==1)throw Error('Completed first step did not advance automatically');if(Object.keys(keys).length)throw Error('Held keys carried into next stage');
 tutorial.done=[true,true];setPaused(true);for(let i=0;i<100;i++){autoNow+=16;loop(autoNow);}if(tutorial.step!==1||tutorial.transitionElapsed!==0)throw Error('Paused transition advanced');setPaused(false);
 for(let i=0;i<25;i++){autoNow+=16;loop(autoNow);}if(tutorial.step!==1)throw Error('Success feedback skipped');resetGame();if(tutorial.transitionElapsed!==0||tutorial.complete)throw Error('Retry did not cancel transition');
 tutorial.done=[true,true];returnToMenu();for(let i=0;i<100;i++){autoNow+=16;loop(autoNow);}if(tutorial||running||JSON.stringify(journey.data.run)!==formalBeforeAuto)throw Error('Exit left pending transition or damaged save');
 launchTutorial(true);tutorial.step=8;resetGame();session.players[0].x=420;session.players[1].x=540;
 for(let i=0;i<100;i++){autoNow+=16;loop(autoNow);}if(tutorial||running||!journey.data.tutorialComplete)throw Error('Final tutorial step did not return to chapter selection');if(journey.data.run.state.time!==37.4)throw Error('Formal save lost when opening chapter map');returnToMenu();
`,scope);
console.log('PASS automatic tutorial progression, success delay, pause/retry/exit cancellation and automatic formal save restore');

ctx.createRadialGradient=()=>({addColorStop(){}});scope.cancelAnimationFrame=()=>{};scope.requestAnimationFrame=fn=>{scope.victoryFrame=fn;return 1;};vm.runInContext(fs.readFileSync(__dirname+'/victory.js','utf8'),scope);
vm.runInContext(`let cinematicPlays=0;const originalVictoryPlay=window.VictoryScene.play;window.VictoryScene.play=(data)=>{cinematicPlays++;originalVictoryPlay(data);};levelIndex=0;resetGame();session.complete=true;session.time=80;updateHUD();updateHUD();if(cinematicPlays!==1||!window.VictoryScene.active)throw Error('Victory must start once');resetGame();if(window.VictoryScene.active)throw Error('Reset did not cancel victory');window.VictoryScene.play({preview:true,final:true,name:'世界树心',stars:3,time:80,deaths:0,gems:2,total:2});if(!window.VictoryScene.active)throw Error('Final preview failed');`,scope);
for(let t=1;t<8000&&scope.window.VictoryScene.active;t+=50)scope.victoryFrame(t);assert.equal(scope.window.VictoryScene.active,false,'Cinematic must finish and return control');
console.log('PASS one-time victory trigger, reset cancellation, final rendering and automatic completion');
