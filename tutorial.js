// A separate safe training arena using the same physics and mechanisms as the game.
class Tutorial {
 constructor(){this.transitionElapsed=0;this.step=0;this.done=[false,false];this.air=[false,false];this.carried=[false,false];this.game=new SharedGame([this.level()]);}
 level(){const s=this.step,positions=[300,660];return {name:'练习庭院',shape:'安全教学 · 无陷阱',hint:'',spawns:positions.map(x=>({x:s===1?(x===300?220:740):x,y:584})),platforms:[{x:20,y:600,w:920,h:14},...(s===6?[{x:420,y:510,w:120,h:14,requires:['learn-0','learn-1']}]:[])],walls:[],gates:s===2?[{x:470,y:470,w:20,h:130,requires:['learn-0','learn-1']}]:[],nodes:[0,1].filter(()=>[0,2,3,6].includes(s)).map(i=>({id:'learn-'+i,x:positions[i],y:584,actor:i,kind:s===2?'fist':s===6?'peace':'palm',requires:[],hold:.6})),plates:s===5?[{id:'box-0',x:420,y:600,w:72,crateOnly:true},{id:'box-1',x:540,y:600,w:72,crateOnly:true}]:[],crates:[4,5].includes(s)?positions.map((x,i)=>({id:'box-'+i,x,y:586,type:'weight'})):[],keys:[],gems:[],hazards:[],checkpoints:[],goals:positions.map((x,i)=>({x:s===8?(i?540:420):(i?660:300),y:584,actor:i,requires:s===8?[]:['tutorial-exit']}))};}
 reset(){this.transitionElapsed=0;this.done=[false,false];this.air=[false,false];this.carried=[false,false];this.game.levels=[this.level()];this.game.reset(0);}
 readyToAdvance(dt){if(!this.complete){this.transitionElapsed=0;return false;}this.transitionElapsed+=Math.max(0,Math.min(dt,.035));return this.transitionElapsed>=1;}
 get complete(){return this.done.every(Boolean);}
 advance(inputs){const g=this.game;for(let i=0;i<2;i++){const p=g.players[i];if([0,2,3,6].includes(this.step))this.done[i]=g.flags.has('learn-'+i);else if(this.step===1)this.done[i]||=p.ground&&Math.abs(p.x-(i?560:400))<27;else if(this.step===2)this.done[i]=g.flags.has('learn-'+i);else if(this.step===4){if(g.crates.some(b=>b.held===i))this.done[i]=true;}else if(this.step===5){if(g.crates.some(b=>b.held===i))this.carried[i]=true;this.done[i]=this.carried[i]&&g.flags.has('box-'+i)&&g.crates.every(b=>b.held!==i);}else if(this.step===7){if(p.y<545)this.air[i]=true;this.done[i]=this.air[i]&&p.ground;}else if(this.step===8)this.done[i]=p.goal;}

 }
 next(){if(!this.complete||this.step>=8)return false;this.step++;this.reset();return true;}
 describe(){return [
 ['认识两位伙伴','两人分别在各自机关前张掌，保持到进度条填满。画面左侧手控制冰，右侧手控制火。','张掌','E / J'],
 ['移动到光圈','将双手在各自半边画面内左右移动，让冰到左侧光圈、火到右侧光圈。','走到光圈','A D / ← →'],
 ['握拳打开石门','收拢四指握拳，保持约 0.6 秒。两人完成后，中央石门打开。','握拳','S / ↓'],
 ['张掌唤醒机关','伸开四指，手掌朝向摄像头，保持到机关亮起。','张掌','E / J'],
 ['捏合抓起箱子','靠近自己的箱子，拇指和食指捏合，其余手指伸展。抓住后松开捏合，准备下一次操作。','捏合抓取','Q / K'],
 ['搬箱并放上压板','重新抓起箱子，冰搬到左压板、火搬到右压板；松手后再次捏合放下。箱子落稳才算完成。','搬箱、捏合放下','A D + Q / ← → + K'],
 ['比 V 展开桥面','伸出食指和中指，收拢无名指与小指。两人各保持一次 V，观察中间桥面展开。','V 手势','R / L'],
 ['食指向上跳跃','只伸出食指并向上，其余三指收拢。实际跳起并落回地面才算完成。','跳起并落地','W / ↑'],
 ['合作抵达出口','最后一起走到庭院中央的冰、火出口，完成后前往关卡地图，选择你们的旅程。','到达出口','A D / ← →']
 ][this.step];}
}
