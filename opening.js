// Eight-second opening preview, rendered with existing local art; no camera access.
const W=960,H=640;
let elapsed=0;
const canvas=document.getElementById('openingCanvas'),ctx=canvas.getContext('2d');
const backdrop=new Image();backdrop.src='assets/backgrounds/shared-temple.png';
function roundedRect(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();}
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
let begun=0,frame=0,finished=false,offset=0,hiddenAt=0,sound=false,audio=null,played=new Set();
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function note(frequency){if(!sound||!audio)return;const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;osc.type='sine';osc.frequency.value=frequency;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.05,t+.04);gain.gain.exponentialRampToValueAtTime(.001,t+.8);osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+.9);}
function cue(id,at,f){if(elapsed>=at&&!played.has(id)){played.add(id);note(f);}}
function beam(points,color,amount){if(amount<=0)return;ctx.save();ctx.globalAlpha=amount;ctx.shadowColor=color;ctx.shadowBlur=15;ctx.strokeStyle=color;ctx.lineWidth=4;ctx.lineJoin='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();}
function paint(){
 const c=ctx,scale=Math.min(window.devicePixelRatio||1,2);if(canvas.width!==W*scale){canvas.width=W*scale;canvas.height=H*scale;}c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,W,H);
 const awake=ease(elapsed/2),arrive=ease((elapsed-1.8)/2.4),charge=ease((elapsed-4.2)/1.1),open=ease((elapsed-5.3)/1.8);
 c.fillStyle='#123c40';c.fillRect(0,0,W,H);if(backdrop.complete&&backdrop.naturalWidth)c.drawImage(backdrop,0,0,W,H);
 c.fillStyle='rgba(5,23,28,'+(.76-awake*.32)+')';c.fillRect(0,0,W,H);
 // Lit interior is behind both moving door leaves.
 const light=c.createLinearGradient(0,180,0,535);light.addColorStop(0,'#a9d3c333');light.addColorStop(1,'#f4d58c88');c.fillStyle=light;c.fillRect(350,215,260,313);
 c.save();c.beginPath();c.rect(350,215,260,313);c.clip();
 for(const side of [-1,1]){const x=side<0?350-open*125:480+open*125;detailFrame(c,x,215,130,313);for(let j=0;j<5;j++)artLine(c,x+10,245+j*53,x+120,245+j*53,'#e2c89744',1);propGem(c,x+65,350,side<0?'#9de6f1':'#ffc17b',24);c.strokeStyle=side<0?'#a0edff':'#ffc17b';c.globalAlpha=awake;c.lineWidth=3;c.beginPath();c.arc(x+65,350,40,0,Math.PI*2);c.stroke();c.globalAlpha=1;}c.restore();
 for(const x of [322,610]){detailFrame(c,x,224,28,308);detailFrame(c,x-8,500,44,29);}
 c.strokeStyle='#52556a';c.lineWidth=32;c.beginPath();c.arc(480,224,144,Math.PI,Math.PI*2);c.stroke();c.strokeStyle='#bca26a';c.lineWidth=7;c.stroke();for(let i=0;i<11;i++){const a=Math.PI+i*Math.PI/10;propBolt(c,480+144*Math.cos(a),224+144*Math.sin(a),4);}
 detailCrown(c,480,89,'#c4eedb');for(const x of [326,634])propGear(c,x,218,24,open*2,true);
 // Ground is a continuous real-looking terrace, without a new gameplay obstacle.
 propStone(c,{x:65,y:529,w:830,h:24},'#e2d5a7');
 for(const [i,x] of [302,658].entries()){detailFrame(c,x-31,518,62,12);propGem(c,x,517,i?'#ffbb78':'#96e6ef',10);}
 beam([[302,520],[365,520],[365,459],[480,459],[480,345]],'#9ceaff',charge);
 beam([[658,520],[595,520],[595,459],[480,459],[480,345]],'#ffba71',charge);
 if(charge>0){c.save();c.globalAlpha=charge*(1-open*.6);c.shadowColor='#ffdf9d';c.shadowBlur=40;propGem(c,480,345,'#fff1bb',12+charge*8);c.restore();}
 for(let i=0;i<30;i++){const x=(i*137.8+Math.sin(elapsed*.4+i)*18)%W,y=(i*71.1-elapsed*(4+i%5)+H*10)%H;c.globalAlpha=(.2+.18*Math.sin(elapsed+i))*awake;c.fillStyle=i%2?'#ffcf8f':'#b3eee0';c.beginPath();c.arc(x,y,1+i%2,0,7);c.fill();}c.globalAlpha=1;
 for(const [i,target] of [302,658].entries()){const x=i?920+(target-920)*arrive:40+(target-40)*arrive;const moving=elapsed>1.8&&elapsed<4.2;c.save();c.translate(x,528);c.scale(1.9,1.9);artSpirit(c,{x:0,y:-16,name:i?'FIRE':'ICE',ground:true,animation:{state:moving?'running':'idle',phase:elapsed*1.8%1,facing:i?-1:1,landing:0}},i===0);c.restore();if(charge>0&&elapsed<6.5){c.save();c.globalAlpha=charge;propGem(c,x+(i?-15:15),465,i?'#ffc179':'#a8edff',7);c.restore();}}
 const vignette=c.createRadialGradient(480,340,150,480,340,560);vignette.addColorStop(0,'#071c2400');vignette.addColorStop(1,'#061c24cc');c.fillStyle=vignette;c.fillRect(0,0,W,H);
 document.getElementById('openingProgress').style.width=Math.min(elapsed/8*100,100)+'%';
}
function finish(){finished=true;elapsed=8;paint();document.getElementById('openingMenu').hidden=false;document.getElementById('chapter').style.opacity=0;document.getElementById('skipBtn').hidden=true;document.getElementById('caption').textContent='让两种力量，开启同一段旅程。';}
function tick(now){if(!begun)begun=now;elapsed=Math.min(8,offset+(now-begun)/1000);paint();cue('ice',.8,660);cue('fire',1.4,440);cue('lock',4.5,528);cue('gate',5.7,792);const phase=elapsed<2?0:elapsed<4.2?1:2;document.getElementById('chapter').textContent=['01 / 遗迹苏醒','02 / 双灵登场','03 / 合作开门'][phase];document.getElementById('caption').textContent=['沉睡的遗迹，等待两束光。','冰与火，在此相遇。','只有合作，才能唤醒前路。'][phase];if(elapsed>=8)finish();else frame=requestAnimationFrame(tick);}
function replay(){cancelAnimationFrame(frame);begun=0;offset=0;elapsed=0;played.clear();hiddenAt=0;finished=false;document.getElementById('openingMenu').hidden=true;document.getElementById('chapter').style.opacity=1;document.getElementById('skipBtn').hidden=false;if(reduced)finish();else frame=requestAnimationFrame(tick);}
document.getElementById('skipBtn').addEventListener('click',()=>{cancelAnimationFrame(frame);finish();document.querySelector('.primary').focus();});document.getElementById('replayBtn').addEventListener('click',replay);
document.getElementById('soundBtn').addEventListener('click',async()=>{const button=document.getElementById('soundBtn'),Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){button.textContent='当前浏览器不支持声音';button.disabled=true;return;}try{if(!audio)audio=new Audio();await audio.resume();sound=!sound;button.textContent='声音：'+(sound?'开':'关');button.setAttribute('aria-pressed',String(sound));if(sound)note(528);}catch{button.textContent='声音暂不可用';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);hiddenAt=performance.now();}else if(hiddenAt&&!finished){offset=elapsed;begun=0;hiddenAt=0;frame=requestAnimationFrame(tick);}});window.addEventListener('pagehide',()=>{cancelAnimationFrame(frame);audio?.close();});
Promise.all([backdrop,spiritRunAtlas,spiritIdleAtlas].map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve())).then(replay);
