function artPath(c,points,fill,stroke){c.beginPath();points.forEach(([x,y],n)=>n?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke();}}
function artLine(c,x,y,a,b,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
function artGem(c,x,y,color,size=8){artPath(c,[[x,y-size],[x+size*.65,y],[x,y+size],[x-size*.65,y]],color,'#f5ebd0');artLine(c,x,y-size,x,y+size,'#ffffff88');}
const spiritRunAtlas = typeof Image==='undefined'?null:new Image();
if(spiritRunAtlas){spiritRunAtlas.src='assets/characters/elemental-run.webp';}
const spiritIdleAtlas = typeof Image==='undefined'?null:new Image();
if(spiritIdleAtlas){spiritIdleAtlas.src='assets/characters/elemental-idle.webp';}
function spiritPose(p,time){
 const a=p.animation||{phase:0,facing:1,landing:0,state:'idle'};
 const moving=a.state==='running',air=a.state==='rising'||a.state==='falling';
 const idle=!moving&&!air;
 // Linger on open-eye frames. The closed-eye frame is only a short blink.
 const sequence=[0,0,0,0,1,1,2,3,3,4,4,5,5,0,0,0,0,0,0,0];
 const offset=p.name==='FIRE'?1.1:0;
 return {a,moving,air,idle,frame:idle?sequence[Math.floor((time+offset)*6)%sequence.length]:moving?Math.floor(a.phase*8)%8:a.state==='rising'?3:7};
}
function updateSpiritMotion(p,dt,distance,wasGround){
 const a=p.animation||(p.animation={phase:0,facing:1,landing:0,state:'idle'});
 if(Math.abs(distance)>.02){a.facing=Math.sign(distance);if(p.ground)a.phase=(a.phase+Math.abs(distance)/64)%1;}
 if(!wasGround&&p.ground)a.landing=.12;else a.landing=Math.max(0,a.landing-dt);
 a.state=p.goal?'safe':!p.ground?(p.vy<0?'rising':'falling'):p.skill>0?'charging':Math.abs(distance)>.02?'running':'idle';
}
function artSpirit(c,p,ice){
 if(!spiritRunAtlas?.complete||!spiritRunAtlas.naturalWidth){artSpiritFallback(c,p,ice);return;}
 const {a,moving,air,idle,frame}=spiritPose(p,elapsed);
 const useIdle=idle&&spiritIdleAtlas?.complete&&spiritIdleAtlas.naturalWidth>0;
 const atlas=useIdle?spiritIdleAtlas:spiritRunAtlas;
 const columns=useIdle?6:8;
 const cellW=atlas.naturalWidth/columns,cellH=atlas.naturalHeight/2;
 const selectedFrame=idle&&!useIdle?1:frame;
 const bob=moving?Math.cos(a.phase*Math.PI*4)*1.2:0;
 const squash=a.landing>0?1-a.landing:1;
 c.save();c.translate(p.x,p.y+16);
 if(p.invincible>0)c.globalAlpha=.45+.3*Math.sin(elapsed*30);
 // Shadow is separate from the atlas, so the planted foot reads against scenery.
 if(p.ground){c.fillStyle='#071c2055';c.beginPath();c.ellipse(0,1,12,3,0,0,7);c.fill();}
 c.scale(a.facing,1);c.translate(0,bob);c.scale(1+(1-squash)*.35,squash);
 if(air)c.rotate(a.state==='rising'?-.07:.05);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.shadowColor='#081820';c.shadowBlur=2;
 const spriteHeight=72,spriteWidth=spriteHeight*cellW/cellH;
 c.drawImage(atlas,selectedFrame*cellW,ice?0:cellH,cellW,cellH,-spriteWidth*(useIdle?.60:.55),-spriteHeight*(useIdle?.965:.94),spriteWidth,spriteHeight);
 c.restore();
}
function artSpiritFallback(c,p,ice){
 c.save();c.translate(p.x,p.y);if(p.invincible>0)c.globalAlpha=.45+.3*Math.sin(elapsed*30);
 const accent=ice?'#a3eaff':'#ffba66',dark=ice?'#234c67':'#883f30',hair=ice?'#e2f9ff':'#ff973d';
 const stride=p.ground?Math.sin(elapsed*13)*Math.min(1,Math.abs(p.vx)/150):.5;
 // Cape, boots, tunic and a waving scarf retain a compact readable silhouette.
 artPath(c,[[-8,-20],[-17,-3+stride*2],[2,-8],[11,-3],[8,-22]],dark,'#122b34');
 for(const side of [-1,1]){c.fillStyle=dark;c.fillRect(side*5-3,1+side*stride*2,6,10);c.fillStyle=accent;c.fillRect(side*5-4,9+side*stride*2,9,5);}
 artPath(c,[[-8,-15],[8,-15],[10,3],[0,-1],[-10,3]],ice?'#87c5db':'#df8951',dark);
 c.fillStyle='#f4d6ad';c.beginPath();c.ellipse(0,-23,11,12,0,0,7);c.fill();
 artPath(c,[[-10,-27],[-17,-29],[-11,-21]],'#efcfa6');artPath(c,[[10,-27],[17,-29],[11,-21]],'#efcfa6');
 if(ice){artPath(c,[[-12,-23],[-11,-34],[-16,-38],[-5,-35],[-4,-44],[3,-36],[10,-43],[11,-32],[15,-27],[5,-31],[1,-24],[-3,-31]],hair,'#5496bb');artGem(c,0,-37,'#72d8ee',5);}
 else{artPath(c,[[-12,-24],[-14,-33],[-6,-32],[-8,-43],[0,-37],[4,-46],[9,-34],[14,-35],[12,-24],[5,-29],[0,-26],[-4,-31]],hair,'#c4572f');artPath(c,[[-4,-34],[1,-40],[4,-34]],'#ffdc79');}
 c.fillStyle='#263a42';c.beginPath();c.ellipse(-4,-22,1.8,2.6,0,0,7);c.ellipse(5,-22,1.8,2.6,0,0,7);c.fill();
 artLine(c,0,-17,3,-17,'#ae715a');c.fillStyle=dark;c.fillRect(-9,-14,18,5);
 artPath(c,[[6,-14],[18,-12],[23,-16],[17,-6],[5,-10]],ice?'#70bddb':'#e6643f');artGem(c,-1,-10,accent,3);
 c.restore();
}
