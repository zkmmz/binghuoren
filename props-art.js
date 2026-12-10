// Materials for interactive foreground props. Geometry comes from game physics.
function propGradient(c,x,y,w,h,colors){const g=c.createLinearGradient(x,y,x+w,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;}
function propBolt(c,x,y,r=2){c.fillStyle='#302c28';c.beginPath();c.arc(x,y,r+1,0,7);c.fill();c.fillStyle='#e1c18a';c.beginPath();c.arc(x-.4,y-.5,r,0,7);c.fill();artLine(c,x-1,y,x+1,y,'#766245');}
function propGem(c,x,y,color,size=8){
 c.save();c.translate(x,y);c.shadowColor=color;c.shadowBlur=size*.65;
 artPath(c,[[0,-size],[size*.7,-size*.2],[size*.5,size*.55],[0,size],[-size*.5,size*.55],[-size*.7,-size*.2]],color,'#202d3b');c.shadowBlur=0;
 artPath(c,[[0,-size],[size*.7,-size*.2],[0,-size*.22]],'#ffffffb0');
 artPath(c,[[0,-size],[-size*.7,-size*.2],[0,-size*.22]],'#c9f5ff99');
 artPath(c,[[0,-size*.22],[size*.7,-size*.2],[0,size]],'#16335377');
 artPath(c,[[0,-size*.22],[-size*.7,-size*.2],[0,size]],'#ffffff44');
 artLine(c,0,-size,0,size,'#efffff66');artLine(c,-size*.45,-size*.25,-size*.18,-size*.63,'#fff5da',1.3);c.restore();
}
function propGear(c,x,y,r,angle,active){
 c.save();c.translate(x,y);c.rotate(angle);
 for(let j=0;j<12;j++){c.rotate(Math.PI/6);roundedRect(c,-r*.13,-r-3,r*.26,7,1,active?'#b9985c':'#5b625b');}
 c.fillStyle=propGradient(c,-r,-r,r*2,r*2,active?['#f1d492','#b38b46','#61502f']:['#8a9385','#555e53','#313c34']);c.beginPath();c.arc(0,0,r,0,7);c.fill();
 c.strokeStyle='#352f23';c.lineWidth=2;c.stroke();c.strokeStyle='#f6dfa177';c.lineWidth=1;c.beginPath();c.arc(-.5,-.5,r-3,0,7);c.stroke();
 for(let j=0;j<5;j++){c.save();c.rotate(j*Math.PI*2/5);artPath(c,[[3,-4],[r-5,-4],[r-6,3],[3,3]],'#242d2b');c.restore();}
 c.fillStyle='#b5a073';c.beginPath();c.arc(0,0,Math.max(2,r*.23),0,7);c.fill();propBolt(c,0,0,Math.max(1,r*.1));c.restore();
}
function propStone(c,p,accent){
 c.save();const depth=Math.min(26,p.h);
 c.fillStyle='#101d1eaa';c.fillRect(p.x+2,p.y+4,p.w,depth+2);
 c.fillStyle=propGradient(c,p.x,p.y,0,depth,['#aaa38e','#787b70','#424d49']);c.fillRect(p.x,p.y,p.w,depth);
 for(let x=p.x;x<p.x+p.w;x+=30){artLine(c,x,p.y+4,x,p.y+depth,'#37423e',1);artLine(c,x+1,p.y+5,x+1,p.y+depth-1,'#d2c4a133');}
 artPath(c,[[p.x,p.y],[p.x+p.w,p.y],[p.x+p.w-3,p.y+4],[p.x+3,p.y+4]],'#dad0af');
 artLine(c,p.x,p.y,p.x+p.w,p.y,accent,1.6);
 for(let x=p.x+12;x<p.x+p.w-10;x+=53){artLine(c,x,p.y+8,x+4,p.y+10,'#3d4840');artLine(c,x+4,p.y+10,x+3,p.y+14,'#3d4840');}
 if(p.h>26){c.fillStyle=propGradient(c,p.x,p.y+26,0,p.h-26,['#566154','#283b34']);c.fillRect(p.x,p.y+26,p.w,p.h-26);for(let x=p.x+18;x<p.x+p.w;x+=44)artLine(c,x,p.y+28,x,p.y+p.h,'#26372f');}
 else if(p.w>40){artPath(c,[[p.x+8,p.y+depth],[p.x+23,p.y+depth],[p.x+11,p.y+depth+10]],'#4a554b');artPath(c,[[p.x+p.w-23,p.y+depth],[p.x+p.w-8,p.y+depth],[p.x+p.w-11,p.y+depth+10]],'#4a554b');}
 for(let x=p.x+6;x<p.x+p.w-8;x+=43){artPath(c,[[x,p.y+4],[x+15,p.y+4],[x+12,p.y+7],[x+7,p.y+6],[x+4,p.y+12]],'#697b4e');}
 c.restore();
}
function propChain(c,x,top,bottom){for(let y=top;y<bottom;y+=9){c.strokeStyle='#342b20';c.lineWidth=4;c.beginPath();c.ellipse(x,y+4,2.3,4,0,0,7);c.stroke();c.strokeStyle='#d0b478';c.lineWidth=1.5;c.stroke();}}
function propGate(c,r,open,accent){
 c.save();const metal=propGradient(c,r.x,r.y,r.w,0,['#4c3927','#efd494','#9b733e','#4a3828']);
 // Structural rails stay outside the collision footprint; bars match it exactly.
 roundedRect(c,r.x-5,r.y-6,r.w+10,9,2,metal);
 for(const x of [r.x-2,r.x+r.w+2]){artLine(c,x,r.y,x,r.y+r.h,'#1b2a29',4);artLine(c,x,r.y,x,r.y+r.h,'#9a8c6533',1);}
 propGear(c,r.x+r.w/2,r.y-17,12,open?elapsed*.25:0,true);
 for(const x of [r.x-3,r.x+r.w+3])propChain(c,x,r.y-5,open?r.y+18:r.y+r.h);
 if(!open){
  for(let x=r.x+2;x<r.x+r.w-1;x+=6){c.fillStyle=metal;c.fillRect(x,r.y,3,r.h-5);artPath(c,[[x-1,r.y+r.h-8],[x+4,r.y+r.h-8],[x+1.5,r.y+r.h]],'#d8b876','#5c462e');}
  for(let y=r.y+24;y<r.y+r.h-10;y+=46){c.fillStyle='#8e6c3f';c.fillRect(r.x,y,r.w,4);artLine(c,r.x,y,r.x+r.w,y,'#e0c58e');propBolt(c,r.x+r.w/2,y+2,1.4);}
 }else{roundedRect(c,r.x,r.y,r.w,12,1,metal);artLine(c,r.x+2,r.y+9,r.x+r.w-2,r.y+9,accent,2);}
 c.restore();
}
function propConduit(c,sw,b,accent,charge){
 c.save();c.beginPath();c.moveTo(sw.x,sw.y+22);c.lineTo(sw.x,b.y+44);c.lineTo(b.x+b.w/2,b.y+44);
 c.lineJoin='round';c.strokeStyle='#172522';c.lineWidth=8;c.stroke();c.strokeStyle='#a68e5b';c.lineWidth=5;c.stroke();c.strokeStyle='#314342';c.lineWidth=3;c.stroke();
 if(charge>0){c.globalAlpha=.3+.7*charge;c.strokeStyle=accent;c.lineWidth=2;c.shadowBlur=4;c.shadowColor=accent;c.stroke();}
 c.restore();propBolt(c,sw.x,b.y+44,2);
}
function propAltar(c,sw,accent,charge,pressed,ice){
 c.save();const baseY=sw.y+18,offset=pressed?2:0;
 c.fillStyle='#10252199';c.beginPath();c.ellipse(sw.x,baseY+3,25,6,0,0,7);c.fill();
 roundedRect(c,sw.x-24,baseY-4,48,8,3,propGradient(c,sw.x,baseY-4,0,8,['#c5b996','#4f5b4c']));
 roundedRect(c,sw.x-20,baseY-7+offset,40,5,2,propGradient(c,sw.x,baseY-7,0,6,['#f3d79a','#97723e']));
 artLine(c,sw.x-14,baseY-5+offset,sw.x+14,baseY-5+offset,pressed?accent:'#716f56',2);
 for(const side of [-1,1]){artPath(c,[[sw.x+side*5,sw.y+8],[sw.x+side*18,sw.y+2],[sw.x+side*16,sw.y-10],[sw.x+side*10,sw.y+2]],'#c3a568','#413d2c');}
 propGem(c,sw.x,sw.y-3,ice?'#8ddfff':'#ffb052',14);
 c.strokeStyle='#293b39';c.lineWidth=4;c.beginPath();c.arc(sw.x,sw.y-3,20,0,7);c.stroke();
 c.strokeStyle=accent;c.lineWidth=2;c.beginPath();c.arc(sw.x,sw.y-3,20,-Math.PI/2,-Math.PI/2+Math.PI*2*charge);c.stroke();
 for(let j=0;j<8;j++){const a=j*Math.PI/4;propBolt(c,sw.x+Math.cos(a)*23,sw.y-3+Math.sin(a)*23,1);}
 if(charge>=1){c.fillStyle=accent;for(let j=0;j<3;j++){const t=(elapsed*.3+j/3)%1;c.globalAlpha=(1-t)*.65;c.fillRect(sw.x+Math.sin(j*4)*10,sw.y-20-t*15,1.5,2);}}
 c.restore();
}
function propCheckpoint(c,cp,active,accent){
 c.save();roundedRect(c,cp.x-13,cp.y+9,26,7,2,'#92937c');
 artPath(c,[[cp.x-9,cp.y+9],[cp.x-9,cp.y-15],[cp.x,cp.y-26],[cp.x+9,cp.y-15],[cp.x+9,cp.y+9]],propGradient(c,cp.x-9,cp.y-24,18,30,['#c9c3a5','#596a60']),'#293e38');
 propGem(c,cp.x,cp.y-10,active?accent:'#64766b',10);artLine(c,cp.x-4,cp.y+3,cp.x+4,cp.y+3,active?accent:'#46564d',2);c.restore();
}
function propPool(c,pool){
 c.save();const hot=pool.type==='lava',y=pool.y;
 roundedRect(c,pool.x-4,y-4,pool.w+8,17,3,propGradient(c,pool.x,y-4,0,17,['#b1a88a','#414f46']));
 c.fillStyle='#182e30';c.fillRect(pool.x,y-3,pool.w,10);
 c.fillStyle=propGradient(c,pool.x,y-3,0,9,hot?['#ffe09a','#f19b40','#a93b29']:['#c0f4fa','#4aa6c3','#24516b']);c.fillRect(pool.x,y-3,pool.w,8);
 c.beginPath();for(let x=0;x<=pool.w;x+=2){const yy=y-2+Math.sin(elapsed*2+x*.3)*.7;x?c.lineTo(pool.x+x,yy):c.moveTo(pool.x+x,yy);}c.strokeStyle=hot?'#ffe9aa':'#d8fcff';c.lineWidth=1;c.stroke();
 for(const x of [pool.x-2,pool.x+pool.w+2])propBolt(c,x,y+6,1.5);c.restore();
}
function propOrb(c,o){c.save();c.translate(o.x,o.y);c.rotate(elapsed*.8);for(let j=0;j<4;j++){c.rotate(Math.PI/2);artPath(c,[[-3,-o.r*.5],[0,-o.r-3],[4,-o.r*.5]],'#a99aba','#40354b');}c.strokeStyle='#dabdff';c.lineWidth=1.5;c.beginPath();c.arc(0,0,o.r*.8,0,7);c.stroke();propGem(c,0,0,'#d896ff',o.r*.7);c.restore();}
function propPortal(c,goal,open,accent,timed){
 c.save();const x=goal.x,y=goal.y;
 c.fillStyle='#172a28';c.beginPath();c.ellipse(x,y-6,23,32,0,0,7);c.fill();
 c.strokeStyle=propGradient(c,x-25,y-38,50,60,['#e4c790','#8d774b','#d9bd84']);c.lineWidth=6;c.stroke();
 c.strokeStyle='#f7dda866';c.lineWidth=1;c.stroke();
 if(open){c.save();c.beginPath();c.ellipse(x,y-6,18,27,0,0,7);c.clip();c.fillStyle=accent+'33';c.fill();for(let k=0;k<5;k++){const t=(elapsed*.25+k/5)%1;artLine(c,x-13,y+20-t*52,x+13,y+20-t*52,accent+'77',1);}c.restore();}
 for(const side of [-1,1]){roundedRect(c,x+side*23-3,y-10,6,37,1,'#8e927a');propBolt(c,x+side*23,y-7,1.5);}
 roundedRect(c,x-27,y+24,54,5,1,'#bcb28e');propGem(c,x,y-41,open?accent:'#758177',7);
 if(timed){c.strokeStyle='#c5aa72';c.lineWidth=3;c.beginPath();c.arc(x,y-41,12,-Math.PI/2,-Math.PI/2+(elapsed%6)/6*Math.PI*2);c.stroke();}
 c.fillStyle=open?'#fff2cf':'#b4bea9';c.textAlign='center';c.font='9px monospace';c.fillText(open?'OPEN':'LOCKED',x,y);c.restore();
}
// Second-pass foreground materials, based on design/props-v2. No collision changes.
function detailFrame(c,x,y,w,h){
 roundedRect(c,x+2,y+3,w,h,3,'#101a24aa');roundedRect(c,x,y,w,h,3,propGradient(c,x,y,w,h,['#d4c8b5','#8f8999','#55566e']));
 artLine(c,x+3,y+2,x+w-3,y+2,'#fff0c9',1.4);artLine(c,x+w-2,y+4,x+w-2,y+h-2,'#3a3d51',2);
 for(let k=0;k<w;k+=13){const yy=y+8+(k%3)*3;artLine(c,x+k+2,yy,x+Math.min(w-2,k+8),yy+2,'#45465b77',.7);}
 for(const dx of [2,w-7])for(const dy of [2,h-7]){roundedRect(c,x+dx,y+dy,5,5,1,propGradient(c,x,y,0,h,['#ffe1a0','#aa783d']));propBolt(c,x+dx+2.5,y+dy+2.5,.8);}
}
function detailCrown(c,x,y,color){
 for(const side of [-1,1])artPath(c,[[x,y],[x+side*17,y-6],[x+side*21,y-18],[x+side*9,y-11]],propGradient(c,x,y-18,0,18,['#ffe6ae','#9e6a32']),'#514533');
 propGem(c,x,y-9,color,7);
}
function detailHand(c,x,y,pose,color){
 c.save();c.translate(x,y);c.strokeStyle='#423729';c.lineWidth=1.2;
 roundedRect(c,-5,-1,10,10,2,color);
 const heights=pose==='fist'?[4,5,5,4]:pose==='peace'?[10,12,3,3]:[9,12,11,8];
 heights.forEach((h,k)=>{roundedRect(c,-6+k*3,-h,2.7,h+3,1,color);artLine(c,-5+k*3,-h,-5+k*3,-h+3,'#fff0c4',.7);});
 artLine(c,-6,3,-10,-2,color,3);artLine(c,-4,7,4,7,'#775633',1);c.restore();
}
const materialStone=propStone;
propStone=function(c,p,accent){materialStone(c,p,accent);c.save();
 const h=Math.min(p.h,26);for(let x=p.x+5;x<p.x+p.w-5;x+=26){artLine(c,x,p.y+5,x+15,p.y+5,'#f7dfb455',.8);artLine(c,x+4,p.y+13,x+18,p.y+14,'#35364e55',.8);}
 if(p.requires||p.id){for(const x of [p.x+5,p.x+p.w-10]){roundedRect(c,x,p.y+1,5,h-2,1,propGradient(c,x,p.y,0,h,['#f8daa0','#987039','#5f492c']));propBolt(c,x+2.5,p.y+7,1);}}
 c.restore();};
const materialGate=propGate;
propGate=function(c,r,open,accent){c.save();for(const x of [r.x-10,r.x+r.w+5])detailFrame(c,x,r.y-5,5,r.h+8);materialGate(c,r,open,accent);detailCrown(c,r.x+r.w/2,r.y-22,open?accent:'#b5cfce');c.restore();};
const materialPortal=propPortal;
propPortal=function(c,g,open,accent,timed){materialPortal(c,g,open,accent,timed);c.save();const x=g.x,y=g.y;
 for(const side of [-1,1]){detailFrame(c,x+side*25-4,y-20,8,45);artLine(c,x+side*26,y-26,x+side*13,y-39,'#d6b678',3);}
 detailCrown(c,x,y-39,accent);c.restore();};
function detailNode(c,n,g,p,done,accent){
 c.save();const x=p.x,y=p.y,glow=done?accent:'#93b5ba';
 if(n.mirror){
  detailFrame(c,x-23,y+7,46,9);artLine(c,x-24,y+7,x-24,y-25,'#cba364',4);artLine(c,x+24,y+7,x+24,y-25,'#cba364',4);
  c.strokeStyle='#c5a065';c.lineWidth=3;c.beginPath();c.arc(x,y-10,27,0,Math.PI);c.stroke();
  for(let a=0;a<=Math.PI;a+=Math.PI/8)artLine(c,x+Math.cos(a)*24,y-10+Math.sin(a)*24,x+Math.cos(a)*28,y-10+Math.sin(a)*28,'#f5deb1',1);
  c.save();c.translate(x,y-10);c.rotate(g.level.optics.angles[n.mirror][g.mirrors[n.mirror]]*Math.PI/180);detailFrame(c,-23,-5,46,10);artLine(c,-19,-3,19,-3,'#e1faff',2);artLine(c,-14,-2,0,2,'#97d2ed',1);c.restore();for(const side of [-1,1])propBolt(c,x+side*24,y-10,2);
 }else if(n.action==='password'){
  detailFrame(c,x-31,y-31,62,40);detailCrown(c,x,y-30,glow);
  ['fist','palm','peace'].forEach((pose,k)=>{const xx=x-20+k*20;roundedRect(c,xx-8,y-24,16,23,2,'#564b43');detailHand(c,xx,y-10,pose,k<n.index?'#ffe1a2':'#bfb69e');propGem(c,xx,y+4,k<n.index?'#ffdc7f':'#596469',2.5);});
 }else if(n.action==='socket'){
  detailFrame(c,x-18,y-28,36,40);detailCrown(c,x,y-27,accent);c.fillStyle='#26313b';c.beginPath();c.arc(x,y-8,10,0,7);c.fill();if(done)propGem(c,x,y-8,accent,9);else{c.strokeStyle='#c5ad7c';c.lineWidth=2;c.stroke();}
 }else if(n.kind==='palm'){
  detailFrame(c,x-20,y+5,40,10);artPath(c,[[x-18,y+5],[x-15,y-20],[x-9,y-32],[x,y-36],[x+9,y-32],[x+15,y-20],[x+18,y+5]],propGradient(c,x-18,y-36,36,40,['#dad0bf','#9b94a0','#5b6074']),'#3c3b4f');
  artPath(c,[[x-9,y-19],[x-18,y-27],[x-8,y-24]],'#b6acb3');artPath(c,[[x+9,y-19],[x+18,y-27],[x+8,y-24]],'#b6acb3');
  artLine(c,x-6,y-18,x-2,y-18,done?accent:'#444652',2);artLine(c,x+2,y-18,x+6,y-18,done?accent:'#444652',2);artLine(c,x,y-16,x-1,y-10,'#656577',1);detailHand(c,x-12,y+1,'palm',done?'#ffe5a7':'#bdb7af');detailCrown(c,x,y-31,glow);
 }else if(n.action==='rotor'||n.action==='rotor-confirm'){
  detailFrame(c,x-20,y-27,40,43);propGear(c,x,y-9,14,g.rotorSelection*Math.PI/3,true);c.fillStyle='#ffe1a0';c.font='12px sans-serif';c.textAlign='center';c.fillText(['←','→','↔'][g.rotorSelection],x,y+12);
 }else{
  detailFrame(c,x-19,y-31,38,44);propGear(c,x,y-10,15,done?.5:0,true);detailHand(c,x,y-9,'fist',done?accent:'#e0c496');detailCrown(c,x,y-31,glow);
 }
 c.restore();
}
const detailCheckpoint=propCheckpoint;
propCheckpoint=function(c,cp,active,accent){detailCheckpoint(c,cp,active,accent);c.save();detailFrame(c,cp.x-17,cp.y+8,34,10);detailCrown(c,cp.x,cp.y-17,active?'#b8f1a2':'#96a89d');if(active){c.strokeStyle='#c2f3a477';c.lineWidth=1;c.beginPath();c.ellipse(cp.x,cp.y-12,18,5,elapsed*.4,0,Math.PI*2);c.stroke();}c.restore();};
const detailPool=propPool;
propPool=function(c,pool){detailPool(c,pool);c.save();for(const x of [pool.x-4,pool.x+pool.w-3])detailFrame(c,x,pool.y-6,7,20);c.beginPath();for(let x=4;x<pool.w-8;x+=18){const y=pool.y+2+Math.sin(elapsed*1.5+x)*1.3;c.moveTo(pool.x+x,y);c.lineTo(pool.x+x+8,y-1);c.lineTo(pool.x+x+13,y+2);}c.strokeStyle=pool.type==='lava'?'#fff1a8':'#dcfaff';c.lineWidth=.8;c.stroke();c.restore();};
// Code-native facility atlas; generated once, keeps game code JS/HTML/CSS only.
const facilityArt={image:null,cells:[],ready:false};
function prepareFacilityArt(){
 if(facilityArt.ready)return;
 const canvas=document.createElement('canvas');if(!canvas.getContext)return;canvas.width=1000;canvas.height=800;
 const c=canvas.getContext('2d');if(!c.getImageData)return;
 const stone=()=>propGradient(c,-25,-45,50,60,['#e1d5c1','#a39aab','#5a5b71']);
 function arch(fire,closed){
  for(const side of [-1,1]){detailFrame(c,side*23-5,-30,10,49);detailFrame(c,side*25-7,12,14,8);}
  c.strokeStyle='#55546b';c.lineWidth=12;c.beginPath();c.arc(0,-28,23,Math.PI,Math.PI*2);c.stroke();c.strokeStyle='#cab489';c.lineWidth=3;c.stroke();
  for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;propBolt(c,Math.cos(a)*23,-28+Math.sin(a)*23,1.6);}
  detailCrown(c,0,-49,fire?'#ffb66d':'#8ee4fa');detailFrame(c,-30,17,60,8);
  if(closed){for(let x=-16;x<=16;x+=8){artLine(c,x,-33,x,17,'#d7b77d',3);artPath(c,[[x-3,13],[x+3,13],[x,19]],'#d7b77d');}artLine(c,-19,-4,19,-4,'#aa8248',3);}
 }
 for(let i=0;i<20;i++){
  c.save();c.translate(i%5*200+100,Math.floor(i/5)*200+137);c.scale(2,2);
  if(i===0||i===3||i===4){
   detailFrame(c,-39,0,78,15);for(let x=-32;x<36;x+=16)artLine(c,x,2,x,13,'#555569',1);
   if(i===0){c.strokeStyle='#7c778d';c.lineWidth=7;c.beginPath();c.moveTo(-32,26);c.lineTo(-32,18);c.bezierCurveTo(-32,1,32,1,32,18);c.lineTo(32,26);c.stroke();artLine(c,-38,1,38,1,'#f5e4b8',2);}
   if(i===3){for(const x of [-32,32])propGear(c,x,7,7,0,true);}
   if(i===4){for(const x of [-30,-10,10,30]){artLine(c,x,-18,x,0,'#b18f59',2);propBolt(c,x,-18,1.5);}artLine(c,-37,-20,37,-20,'#eccb85',3);}
  }else if(i===1||i===2||i===17||i===18)arch(i===18,i===1);
  else if(i===5||i===6||i===7||i===10||i===15||i===19){
   const n={kind:i===6?'palm':'fist',action:i===7?'password':i===15?'socket':i===19?'rotor':'',mirror:i===10?'one':null,index:0};
   detailNode(c,n,{level:{optics:{angles:{one:[0]}}},mirrors:{one:0},rotorSelection:0},{x:0,y:0},false,'#a4e4f2');
   if(i===6){c.strokeStyle='#8b8398';c.lineWidth=5;for(const side of [-1,1]){c.beginPath();c.moveTo(side*7,-28);c.bezierCurveTo(side*23,-30,side*11,-2,side*20,3);c.stroke();}}
  }else if(i===8||i===9){detailFrame(c,-17,-23,34,35);roundedRect(c,-7,-29,14,5,2,'#b38b53');if(i===8)propGem(c,0,-6,'#a0e5ff',12);else{propGear(c,0,-5,11,0,true);roundedRect(c,-5,-8,10,9,1,'#e4c887');} }
  else if(i===11){detailFrame(c,-33,-3,66,7);artLine(c,-29,-2,29,-2,'#d7f7ff',2);artLine(c,-19,-1,3,2,'#91bbd9',1);}
  else if(i===12){artLine(c,22,12,22,-30,'#bc965a',6);artLine(c,22,-30,0,-30,'#e3c18a',6);propGear(c,20,-27,5,0,true);artPath(c,[[-8,-29],[8,-29],[17,-12],[-17,-12]],propGradient(c,-17,-29,34,17,['#f6dba1','#9b6e35']),'#5a452b');artLine(c,-17,-12,17,-12,'#fff0b4',2);propGem(c,0,-10,'#b3ecff',7);detailFrame(c,15,10,18,7);}
  else if(i===13){detailFrame(c,-22,7,44,11);for(const side of [-1,1])detailFrame(c,side*19-3,-25,6,32);propGem(c,0,-18,'#a6e7ff',17);detailCrown(c,0,4,'#e8bf70');}
  else if(i===14){detailFrame(c,-36,0,72,12);roundedRect(c,-29,-3,58,7,2,'#d4b37a');roundedRect(c,-24,-2,48,4,1,'#7c8490');for(const x of [-31,31])propBolt(c,x,5,1.5);}
  else if(i===16){detailFrame(c,-17,-9,34,25);detailFrame(c,-23,13,46,8);propGem(c,0,-23,'#b7e5a3',18);detailCrown(c,0,-2,'#9ad997');}
  c.restore();
 }
 facilityArt.image=canvas;
 const data=c.getImageData(0,0,1000,800).data;
 for(let i=0;i<20;i++){const left=i%5*200,top=Math.floor(i/5)*200;let x0=left+200,y0=top+200,x1=left,y1=top;for(let y=top;y<top+200;y++)for(let x=left;x<left+200;x++)if(data[(y*1000+x)*4+3]>32){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}facilityArt.cells.push({x:x0,y:y0,w:x1-x0+1,h:y1-y0+1});}
 facilityArt.ready=true;
}
function facilitySprite(c,id,x,y,w,h){if(!facilityArt.ready)return false;const a=facilityArt.cells[id];c.drawImage(facilityArt.image,a.x,a.y,a.w,a.h,x,y,w,h);return true;}
const paintedStone=propStone;
propStone=function(c,p,accent){if(!facilityArt.ready||p.h>30){paintedStone(c,p,accent);return;}const count=Math.max(1,Math.ceil(p.w/95)),width=p.w/count;for(let i=0;i<count;i++)facilitySprite(c,p.id?3:0,p.x+i*width,p.y,width+0.4,Math.min(44,width*.55));};
const paintedGate=propGate;
propGate=function(c,r,open,accent){if(!facilitySprite(c,open?2:1,r.x-19,r.y-20,r.w+38,r.h+24))paintedGate(c,r,open,accent);};
const paintedExit=propPortal;
propPortal=function(c,goal,open,accent,timed){if(!facilityArt.ready){paintedExit(c,goal,open,accent,timed);return;}facilitySprite(c,goal.actor===0?17:18,goal.x-31,goal.y-48,62,76);if(open){c.save();c.globalAlpha=.35+.12*Math.sin(elapsed*3);c.fillStyle=accent;c.beginPath();c.ellipse(goal.x,goal.y-7,16,25,0,0,Math.PI*2);c.fill();c.restore();}else{artLine(c,goal.x-14,goal.y-26,goal.x+14,goal.y+12,accent,2);artLine(c,goal.x+14,goal.y-26,goal.x-14,goal.y+12,accent,2);}};
const paintedCheckpoint=propCheckpoint;
propCheckpoint=function(c,cp,active,accent){if(!facilityArt.ready){paintedCheckpoint(c,cp,active,accent);return;}c.save();c.globalAlpha=active?1:.65;facilitySprite(c,16,cp.x-19,cp.y-33,38,49);c.restore();};
