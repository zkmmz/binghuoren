// Shared victory cinematic. Runs only once per completed run; it never changes gameplay.
(() => {
 const panel=document.getElementById('victoryPanel'),screen=document.getElementById('victoryCanvas'),c=screen.getContext('2d'),skip=document.getElementById('victorySkip');
 let active=false,info=null,time=0,last=0,frame=0,returnFocus=null;
 const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 function stop(focus=false){active=false;cancelAnimationFrame(frame);panel.classList.add('hidden');document.getElementById('win').inert=false;if(focus)(info?.preview?returnFocus:document.getElementById('nextBtn'))?.focus?.();}
 function draw(t){
  const scale=Math.min(window.devicePixelRatio||1,2);if(screen.width!==960*scale){screen.width=960*scale;screen.height=640*scale;}c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,960,640);
  c.fillStyle='#102f32';c.fillRect(0,0,960,640);if(sharedBackdrop?.complete&&sharedBackdrop.naturalWidth)c.drawImage(sharedBackdrop,0,0,960,640);c.fillStyle='#071e28b8';c.fillRect(0,0,960,640);
  const arrive=ease(t/1.3),energy=ease((t-1)/1.1),reveal=ease((t-2.1)/.8);
  // Central shrine opens into a small shared sanctuary.
  c.save();c.globalAlpha=.3+energy*.5;const halo=c.createRadialGradient(480,320,8,480,320,210);halo.addColorStop(0,info.final?'#f8e1a7':'#b7e8d5');halo.addColorStop(1,'#12312b00');c.fillStyle=halo;c.fillRect(250,100,460,440);c.restore();
  propStone(c,{x:160,y:520,w:640,h:20},'#d9d1a6');for(const [i,x] of [340,620].entries()){detailFrame(c,x-24,510,48,10);propGem(c,x,505,i?'#ffba78':'#a5e6ef',9);}
  c.save();c.translate(480,360);c.strokeStyle='#a99766';c.lineWidth=6;c.beginPath();c.arc(0,0,94,0,Math.PI*2);c.stroke();for(let j=0;j<8;j++){const a=j*Math.PI/4;propBolt(c,Math.cos(a)*94,Math.sin(a)*94,3);}c.restore();
  for(const [i,x] of [340,620].entries()){c.save();c.globalAlpha=energy;c.shadowColor=i?'#ffbd76':'#a2ecf3';c.shadowBlur=18;c.strokeStyle=c.shadowColor;c.lineWidth=3;c.beginPath();c.moveTo(x,509);c.lineTo(x,470);c.quadraticCurveTo(x,370,480,360);c.stroke();c.restore();}
  propGem(c,480,360,info.final?'#ffe6a5':'#b4f2db',18+energy*17);
  if(info.final){c.save();c.globalAlpha=energy*.7;c.strokeStyle='#dbdfb1';c.lineWidth=4;for(let j=0;j<7;j++){c.beginPath();c.moveTo(480,430);c.quadraticCurveTo(480+(j-3)*22,320,480+(j-3)*43,250-Math.abs(j-3)*12);c.stroke();}c.restore();}
  // Draw sprites at a larger cinematic scale, using the same run/idle animation atlas.
  const oldElapsed=elapsed;elapsed=t;
  for(const [i,target] of [340,620].entries()){const x=i?800+(target-800)*arrive:160+(target-160)*arrive;c.save();c.translate(x,520);c.scale(1.8,1.8);artSpirit(c,{x:0,y:-16,name:i?'FIRE':'ICE',ground:true,animation:{state:t<1.3?'running':'idle',phase:t*1.5%1,facing:i?-1:1,landing:0}},i===0);c.restore();}elapsed=oldElapsed;
  if(!reduced())for(let j=0;j<42;j++){const a=j*2.4+t*.25,r=25+((j*17+t*35)%170);c.globalAlpha=energy*(1-r/210)*.65;c.fillStyle=j%2?'#ffc38a':'#bcf2e6';c.beginPath();c.arc(480+Math.cos(a)*r,350+Math.sin(a)*r*.7,1+j%3,0,7);c.fill();}c.globalAlpha=1;
  c.save();c.globalAlpha=reveal;c.textAlign='center';c.fillStyle='#e9d8a6';c.font='13px sans-serif';c.fillText(info.final?'THE WORLD TREE AWAKENS':'TOGETHER, WE OPEN THE WAY',480,106);c.font='bold 42px KaiTi,serif';c.fillText(info.final?'世界树心已苏醒':info.name+' · 共鸣达成',480,164);
  for(let j=0;j<3;j++){c.fillStyle=j<info.stars?'#f5d58d':'#648077';c.shadowColor='#e1c37c';c.shadowBlur=j<info.stars?12:0;c.font='40px serif';c.fillText(j<info.stars?'★':'☆',424+j*56,228);}c.shadowBlur=0;c.font='14px sans-serif';c.fillStyle='#d4e1ca';c.fillText('用时 '+Math.floor(info.time)+' 秒 · 复位 '+info.deaths+' 次 · 晶石 '+info.gems+'/'+info.total,480,580);c.restore();
 }
 function tick(now){if(!active)return;if(!last)last=now;if(!document.hidden)time+=Math.min((now-last)/1000,.05);last=now;draw(reduced()?3:time);if(time>=(reduced()?1:info.final?6:4.2))stop(true);else frame=requestAnimationFrame(tick);}
 function play(data){stop();info=data;time=0;last=0;active=true;returnFocus=document.activeElement;document.getElementById('win').inert=true;panel.classList.remove('hidden');document.getElementById('victoryLabel').textContent=data.final?'双灵共鸣 · 世界树苏醒':'双灵共鸣 · 关卡完成';draw(reduced()?3:0);skip.focus?.();frame=requestAnimationFrame(tick);}
 skip.addEventListener('click',()=>stop(true));panel.addEventListener('keydown',e=>{if(e.code==='Escape'||e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();stop(true);}else if(e.code==='Tab'){e.preventDefault();skip.focus();}});window.addEventListener('pagehide',()=>stop());
 window.VictoryScene={play,stop,get active(){return active;}};
 document.getElementById('previewVictory').addEventListener('click',()=>play({preview:true,final:false,name:'双庭石门',stars:3,time:86,deaths:0,gems:2,total:2}));
})();
