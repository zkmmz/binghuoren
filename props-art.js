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
