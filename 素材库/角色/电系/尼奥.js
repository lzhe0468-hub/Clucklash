'use strict';
window.NEO = (() => {
const forms = [
  { name:'尼奥 · 电纹小鸡', stage:'初始', xp:0, hp:110, speed:166, power:1, size:1.65, flight:false, hint:'贴身连击，后撤时用雷波' },
  { name:'尼奥 · 地行雷鸟', stage:'初进化', xp:24, hp:140, speed:183, power:1.28, size:1.88, flight:false, hint:'J 啄击 · K 跳跃 · 空中 J 斜雷波' },
  { name:'尼奥 · 蓝羽霸王鹰', stage:'进阶进化', xp:60, hp:166, speed:205, power:1.52, size:1.85, flight:true, hint:'J 爪击，K 拔高后按 J 斜向放电' },
  { name:'尼奥 · 雷震子', stage:'超进化', xp:150, hp:195, speed:218, power:1.87, size:1.95, flight:true, hint:'O 解除封印，进入限时究极进化' }
];
const ultimate = { name:'尼奥 · 雷裁天使', stage:'究极进化', duration:8, cooldown:15, power:2.64 };
const spriteDirectory = document.currentScript.src;
function loadSprite(sprite) {
  const image = new Image();
  image.src = new URL(sprite.file,spriteDirectory).href;
  return { ...sprite, image, footPadding:2 };
}
const sprites = [
  loadSprite({ file:'chick.png', width:48, height:48, action:'j' }),
  loadSprite({ file:'runner.png', width:88, height:64, action:'j' }),
  loadSprite({ file:'eagle.png', width:108, height:80, action:'flap' }),
  loadSprite({ file:'angel.png', width:128, height:104, action:'u', orb:[100,31] })
];
const clawSprite=loadSprite({file:'eagle-claw.png',width:108,height:80});
const waveSprite=loadSprite({file:'thunder-wave.png',width:52,height:34});
const ultimateSprite=loadSprite({ file:'seraph.png', width:128, height:104, action:'u', orb:[105,31] });
const spriteFor=p=>p.ultimate>0?ultimateSprite:sprites[p.level];
const punchDuration=.28;
const punchSprites={
  angel:loadSprite({file:'angel-punch.png',width:128,height:104}),
  seraph:loadSprite({file:'seraph-punch.png',width:128,height:104})
};
const runSprite=loadSprite({file:'angel-run.png',width:128,height:104});
const runCycle=.24;
const spriteReady=(sprite,frames)=>sprite.image.naturalWidth===sprite.width*frames&&sprite.image.naturalHeight===sprite.height;
function paintSprite(c,sprite,frame=0){
  c.drawImage(sprite.image,frame*sprite.width,0,sprite.width,sprite.height,
    -sprite.width/2,sprite.footPadding-sprite.height,sprite.width,sprite.height);
}
function paintPunch(c,sprite,p,phase){
  const punch=punchSprites[p.ultimate>0?'seraph':'angel'];
  const impact=phase>=.24&&phase<.74;
  const lunge=phase<.24?-4:impact?Math.round(5+6*Math.sin(Math.PI*(phase-.24)/.5)):3;
  c.translate(lunge,0);
  if(!impact||!spriteReady(punch,1)){
    paintSprite(c,sprite);
    return;
  }
  if(phase>=.31&&phase<.62){
    c.save();
    c.globalAlpha*=.25;
    c.translate(-7,2);
    paintSprite(c,punch);
    c.restore();
  }
  paintSprite(c,punch);
}
function shotOrigin(p) {
  const sprite=spriteFor(p);
  if(!sprite?.orb)return { x:p.x+p.face*19, z:p.z+19 };
  const [orbX,orbY]=sprite.orb, scale=forms[p.level].size;
  const screenY=Math.round(p.y-p.z)+(orbY+sprite.footPadding-sprite.height)*scale;
  return {
    x:Math.round(p.x)+(orbX-sprite.width/2)*p.face*scale,
    z:p.y-screenY
  };
}
const ink='#22243c';
function poly(c, points, color) {
  c.fillStyle=color;
  c.beginPath();
  for (let i=0;i<points.length;i++) {
    const [x,y]=points[i];
    if(i) c.lineTo(x,y);
    else c.moveTo(x,y);
  }
  c.closePath();
  c.fill();
}
function block(c,x,y,w,h,color) {
  c.fillStyle=color;
  c.fillRect(x,y,w,h);
}
function bolt(c,x,y,k,color) {
  c.save();c.translate(x,y);c.scale(k,k);
  poly(c,[[1,-7],[6,-7],[3,-1],[7,-1],[-2,9],[0,2],[-4,2]],color);
  c.restore();
}
// Wing patches follow the feather edge of the idle and peck frames in chick.png.
const chickWingPatches=[
  {top:25, rows:[[19,24],[18,25],[17,26],[17,26],[16,24],[15,26],[15,26],[15,25],[15,25],[14,24],[13,22],[13,21],[13,18]],
    flame:[20,31]},
  {top:27, rows:[[16,22],[14,23],[13,23],[13,23],[13,23],[13,22],[12,22],[11,21],[10,19],[10,16]],
    flame:[17,32]}
];
function windMark(c,x,y){
  c.fillStyle="#226d59";c.fillRect(x-3,y-1,5,2);c.fillRect(x,y-3,3,2);c.fillRect(x-2,y+2,4,1);
  c.fillStyle="#b4ffbe";c.fillRect(x-2,y-1,3,1);
}
function flameMark(c,x,y){
  c.save();
  c.translate(x,y);
  poly(c,[[0,-6],[2,-4],[3,-1],[4,-3],[5,0],[5,2],[3,5],[-2,5],[-4,3],[-4,0],[-2,-3],[-2,0],[0,-2]],'#942c2c');
  poly(c,[[1,-4],[2,-1],[2,1],[4,0],[4,2],[2,4],[-1,4],[-3,2],[-2,0],[-1,1],[1,-1]],'#ff7135');
  poly(c,[[1,0],[2,2],[1,4],[-1,3],[-1,2]],'#fff1a5');
  c.restore();
}
function frostMark(c,x,y){
  const rows=["1001001","0101010","0011100","1111111","0011100","0101010","1001001"];
  rows.forEach((row,dy)=>{
    for(let dx=0;dx<row.length;dx++)if(row[dx]==="1")block(c,x+dx-3,y+dy-3,1,1,dy===3?"#e8ffff":"#338ac1");
  });
}
function yinMark(c,x,y){
  const rows=["0011100","0110010","1110011","1111001","1001101","0101110","0011100"];
  rows.forEach((row,i)=>[...row].forEach((v,j)=>{if(Math.hypot(i-3,j-3)<3.7)block(c,x+j-3,y+i-3,1,1,v==='1'?'#252839':'#fff3d5');}));
}
function forceMark(c,x,y){
 c.save();c.translate(x,y);
 ['0101010','1111111','1111111','0111101','0111110','0011100','0011100'].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1'){c.fillStyle=j===1?'#b553ed':'#5c148f';c.fillRect(i-3,j-3,1,1);}}));
 c.restore();
}
function earthMark(c,x,y){
  c.save();c.translate(x,y);c.fillStyle='#743b22';
  ['0001000','0011100','0110110','1100011','1111111','0101010','0111110'].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')c.fillRect(i-3,j-3,1,1);}));
  c.restore();
}
function paintChickWing(c,sprite,frame,element){
  if(element!=='force'&&element!=='earth'&&element!=='wind'&&element!=='fire'&&element!=='ice'&&element!=='yin')return;
  const wing=chickWingPatches[frame];
  const top=sprite.footPadding-sprite.height;
  const left=-sprite.width/2;
  wing.rows.forEach(([start,end],row)=>{
    const feather=row<3?'#ffe278':row<7?'#ffd359':'#f5b33e';
    block(c,left+start,top+wing.top+row,end-start+1,1,feather);
  });
  (element==="force"?forceMark:element==="earth"?earthMark:element==="wind"?windMark:element==="yin"?yinMark:element==="ice"?frostMark:flameMark)(c,left+wing.flame[0],top+wing.flame[1]);
}
function head(c,x,y,skin,light,eye,crest=true) {
  c.save();c.translate(x,y);
  poly(c,[[-11,-7],[-8,-11],[3,-11],[8,-8],[11,-3],[11,5],[7,9],[-6,9],[-11,4]],ink);
  poly(c,[[-9,-6],[-6,-9],[3,-9],[7,-6],[9,-2],[9,5],[5,7],[-6,7],[-9,3]],skin);
  poly(c,[[-8,-6],[-5,-9],[3,-9],[5,-7],[4,-4],[-3,-5],[-5,-1],[-9,-1]],light);
  poly(c,[[8,0],[14,2],[16,4],[13,6],[8,6],[6,4]],ink);
  poly(c,[[9,1],[15,4],[12,5],[8,4]],'#eb884d');
  block(c,4,-4,3,4,eye);
  block(c,5,-4,1,1,'#fff8d4');
  poly(c,[[-6,0],[-2,-1],[-3,2],[1,1],[-5,6],[-4,3],[-7,3]],'#227bb6');
  if(crest)poly(c,[[-8,-8],[-10,-13],[-9,-16],[-5,-13],[-5,-17],[-2,-16],[1,-10]],'#f5b840');
  c.restore();
}
function chick(c,w,strike,element) {
  block(c,-8+Math.round(w),-4,4,4,'#973e3a');
  block(c,2-Math.round(w),-4,5,4,'#cc6640');
  const x=strike?2:0;
  poly(c,[[-15,-15],[-17,-21],[-12,-19],[-7,-22],[6,-22],[12,-15],[12,-8],[8,-4],[-6,-4],[-12,-8]],ink);
  poly(c,[[-13,-15],[-10,-18],[5,-20],[10,-15],[10,-9],[7,-6],[-7,-6],[-11,-9]],'#dea247');
  poly(c,[[-10,-16],[-4,-21],[6,-20],[8,-17],[4,-12],[-2,-10],[-8,-11]],'#ffe47b');
  if(element==='force')forceMark(c,-2,-14);else if(element==='earth')earthMark(c,-2,-14);
  else if(element==='wind')windMark(c,-2,-14);
  else if(element==='fire')flameMark(c,-2,-14);
  else if(element==='yin')yinMark(c,-2,-14);
  else if(element==='ice')frostMark(c,-2,-14);
  else bolt(c,-2,-14,.54,'#267cda');
  head(c,4+x,-23,'#ffce56','#ffec90','#302c4a');
}
function runnerBird(c,w,strike) {
  poly(c,[[-14,-20],[-25,-31],[-29,-30],[-24,-19],[-16,-13]],ink);
  poly(c,[[-16,-19],[-25,-28],[-22,-20],[-15,-15]],'#41a7d9');
  poly(c,[[-15,-10],[-17,-5],[-22+w,-2],[-20+w,0],[-11+w,0],[-8,-3],[-7,-11]],ink);
  poly(c,[[3,-10],[6,-4],[1-w,-2],[3-w,0],[13-w,0],[15-w,-2],[12,-5],[12,-12]],ink);
  block(c,-20+w,-2,9,2,'#f79950');block(c,3-w,-2,10,2,'#f7ba69');
  poly(c,[[-20,-27],[-12,-34],[4,-35],[13,-31],[18,-20],[10,-10],[-3,-8],[-15,-12]],ink);
  poly(c,[[-18,-25],[-11,-31],[5,-32],[11,-27],[14,-20],[8,-12],[-4,-10],[-14,-13]],'#dfaa43');
  poly(c,[[-16,-25],[-5,-31],[8,-30],[13,-25],[9,-21],[3,-19],[-3,-16],[-11,-16]],'#ffe375');
  poly(c,[[-17,-24],[-9,-25],[2,-21],[-6,-15],[-16,-15],[-20,-17]],'#db773d');
  bolt(c,-5,-21,.78,'#2e9fea');
  poly(c,[[7,-26],[8,-39],[16,-41],[21,-35],[18,-24]],'#e6ab49');
  head(c,15+(strike?2:0),-38,'#f8c353','#fff0a8','#2b3b5d');
}
function phoenix(c,beat,face,strike,flying) {
  const swing=flying?Math.round(beat*9):5;
  const wingsLeft=[[-5,-24],[-20,-42-swing],[-38,-54-swing],[-44,-55-swing],[-41,-43-swing],[-44,-39-swing],[-35,-28],[-29,-27],[-30,-20],[-17,-13]];
  const wingsRight=[[5,-23],[16,-38-swing],[30,-49-swing],[39,-50-swing],[35,-39-swing],[39,-35-swing],[30,-27], [25,-27],[24,-21],[16,-15]];
  poly(c,wingsRight,ink);poly(c,[[10,-23],[27,-44-swing],[35,-46-swing],[29,-32-swing],[29,-27],[20,-23],[16,-16]],'#8d583d');
  poly(c,[[-12,-24],[-32,-15],[-32,-8],[-25,-10],[-39,-3],[-34,0],[-13,-7],[-5,-15]],'#2b5481');
  poly(c,[[-11,-24],[-25,-15],[-27,-9],[-12,-13],[-7,-15]],'#87d3ee');
  poly(c,wingsLeft,ink);
  poly(c,[[-8,-25],[-20,-40-swing],[-38,-52-swing],[-41,-52-swing],[-38,-43-swing],[-42,-39-swing],[-33,-30],[-26,-28],[-28,-21],[-17,-16]],'#d88947');
  poly(c,[[-38,-50-swing],[-34,-42-swing],[-24,-38-swing],[-14,-25],[-28,-33],[-35,-35],[-32,-37]],'#ffd778');
  poly(c,[[-40,-48-swing],[-33,-38-swing],[-34,-36-swing],[-40,-41-swing]],'#83e7fa');
  poly(c,[[-21,-27],[-8,-34],[10,-35],[17,-29],[19,-19],[8,-10],[-5,-9],[-13,-15]],ink);
  poly(c,[[-19,-25],[-7,-32],[9,-33],[15,-28],[17,-20],[10,-14],[1,-11],[-7,-12],[-10,-19]],'#f8c15b');
  bolt(c,0,-21,.94,'#297bcc');
  block(c,-2,-8,6,3,'#ca7740');block(c,9,-9,7,3,'#e9904a');
  head(c,14+(strike?3:0),-34,'#fcdc73','#fff1ba','#2d4364');
  poly(c,[[6,-42],[3,-49],[-6,-57],[-2,-58],[10,-50],[13,-45]],'#64cbea');
}
function humanoid(c,w,strike,uv,clock) {
  const power=uv?'#b5f7ff':'#51b8e7';
  const pale=uv?'#fff5cb':'#ffdf78';
  const lift=uv?3:0;
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    poly(c,[[9,-35],[17,-49],[31,-59-lift],[38,-58-lift],[34,-44],[42,-48-lift],[39,-35],[46,-38],[40,-23],[32,-19],[28,-12],[20,-15],[12,-24]],ink);
    poly(c,[[13,-34],[19,-47],[32,-56-lift],[35,-55-lift],[28,-42],[37,-46-lift],[34,-34],[42,-37],[37,-26],[29,-21],[26,-16],[18,-20]],'#2d4d78');
    poly(c,[[20,-42],[30,-53-lift],[32,-55-lift],[28,-44],[24,-39],[35,-43-lift],[29,-32],[22,-31],[16,-25]],power);
    poly(c,[[25,-29],[36,-33],[32,-26],[22,-20],[19,-24]],'#9cb8c6');
    c.restore();
  }
  poly(c,[[-13,-25],[-7,-13],[-8,-7],[-11+w,-4],[-14+w,-4],[-15+w,0],[-4+w,0],[0,-6],[5,-15],[7,-8],[8-w,-4],[4-w,-2],[4-w,0],[18-w,0],[18-w,-4],[14,-9],[14,-23]],ink);
  poly(c,[[-9,-23],[-7,-14],[-3,-11],[-8+w,-5],[-4+w,-4],[2,-15],[5,-21],[8,-13],[8-w,-5],[12-w,-3],[15-w,-4],[12,-13],[12,-22]],'#597295');
  block(c,-12+w,-3,10,2,'#eeb354');block(c,5-w,-3,10,2,'#eeb354');
  poly(c,[[-19,-42],[-12,-46],[9,-47],[18,-42],[17,-34],[12,-29],[14,-19],[6,-15],[-6,-16],[-14,-21],[-12,-31],[-19,-34]],ink);
  poly(c,[[-15,-40],[-10,-44],[9,-44],[15,-40],[12,-34],[9,-28],[11,-23],[5,-19],[-5,-20],[-11,-25],[-9,-31]],'#4b6191');
  poly(c,[[-11,-42],[-4,-43],[2,-39],[5,-43],[11,-43],[13,-38],[6,-31],[-4,-30],[-11,-35]],'#eeb358');
  poly(c,[[-9,-41],[-4,-42],[2,-37],[6,-42],[9,-41],[8,-36],[2,-33],[-5,-35]],pale);
  bolt(c,1,-35,.72,power);
  poly(c,[[-15,-36],[-18,-32],[-19,-24],[-15,-21],[-11,-25],[-11,-33]],'#72b0d4');
  const ex=strike?15:0;
  poly(c,[[13,-36],[18,-35],[23+ex,-32],[25+ex,-25],[20+ex,-22],[16+ex,-27],[12,-29]],ink);
  poly(c,[[14,-34],[18,-34],[21+ex,-31],[22+ex,-26],[19+ex,-25],[16+ex,-29],[14,-30]],power);
  head(c,3,-49,'#e6b25e',pale,'#224968',false);
  poly(c,[[-6,-56],[-10,-63],[-8,-65],[-3,-61],[-3,-67],[1,-67],[5,-61],[8,-59],[6,-55]],power);
  if(uv) {
    for(let i=0;i<6;i++){
      const k=clock*8+i*1.047;
      bolt(c,Math.round(Math.sin(k)*48),Math.round(Math.cos(k)*22)-30,.63,i%2?'#fce5a1':'#a5f9ff');
    }
  }
}
function mantle(c,level,attack) {
  // Three coverts overlap like roof tiles. The leading pinion unfolds on impact.
  c.save();
  if(level===0){
    c.translate(-3,-15);
    c.scale(.58,.58);
  }else if(level===1){
    c.translate(-6,-23);
    c.scale(1.1,1);
  }else if(level===2){
    c.translate(-4,-24);
  }else{
    c.translate(11,-39);
    c.scale(.82,.82);
  }
  const extension=Math.round(attack*26);
  const lift=Math.round(attack*9);
  const wing=(points,color)=>poly(c,points,color);
  wing([[-11,1],[-9,-5],[-3,-8],[5,-7],[9+extension,-4-lift],[14+extension,-6-lift],[11+extension,0-lift],[6+extension,3-lift],[8+extension,4-lift],[1,8],[-4,7],[-3,9],[-12,7]],ink);
  wing([[-9,1],[-7,-4],[-2,-6],[4,-5],[8+extension,-2-lift],[11+extension,-4-lift],[7+extension,0-lift],[1,4],[-5,6],[-10,5]],'#805547');
  wing([[-9,-1],[-5,-5],[2,-5],[7+extension,-2-lift],[3+extension,0-lift],[-3,0],[-6,3],[-10,3]],'#f2b844');
  wing([[-6,-3],[-2,-5],[2,-4],[4,-3],[-2,-2],[-4,0],[-8,0]],'#fff1a3');
  wing([[-8,4],[-2,1],[1,1],[4+extension,0-lift],[0,4],[-5,5],[-7,7],[-10,6]],'#63ddec');
  if(attack>.36){
    block(c,14+extension,-5-lift,3,1,'#e6fffc');
    block(c,17+extension,-7-lift,2,1,'#7eecff');
  }
  c.restore();
}
function groundPlumes(c,step) {
  // A horizontal rudder and thick, weight-bearing thighs define the runner.
  for(const [x,y,tip] of [[-10,-22,-42],[-10,-19,-35]]){
    poly(c,[[x,y],[tip+8,y-10],[tip,y-12],[tip+3,y-5],[tip+13,y+1],[x,y+6]],ink);
    poly(c,[[x-1,y+1],[tip+6,y-8],[tip+3,y-9],[tip+7,y-4],[tip+15,y],[x-2,y+4]],'#418bb2');
    block(c,tip+5,y-8,5,2,'#85e4e9');
  }
  for(const [hip,shift] of [[-9,step],[8,-step]]){
    poly(c,[[hip-6,-15],[hip+6,-15],[hip+5,-7],[hip+shift,-4],[hip+shift-5,-5],[hip-7,-9]],ink);
    poly(c,[[hip-4,-14],[hip+4,-14],[hip+3,-8],[hip+shift-2,-6],[hip-5,-10]],'#bc7740');
  }
}
let pixels;
function draw(c,p,clock) {
  const f=forms[p.level];
  const z=p.z||0;
  const running=p.moving && z<12;
  const step=running?Math.round(Math.sin(clock*19)*(p.level===0?2:4)):0;
  const bob=running?-Math.round(Math.abs(Math.sin(clock*19))*2):Math.round(Math.sin(clock*4)*.65);
  const duration=p.pose==='punch'?punchDuration:p.pose==='j'?.16:.30;
  const phase=Math.max(0,Math.min(1,1-p.anim/duration));
  const attack=p.anim>0 && (p.pose==='wing'||p.pose==='j')?Math.sin(Math.PI*(.12+.83*phase)):0;
  const strike=p.anim>0 && p.pose!=='fly';
  const beat=Math.sin(clock*(p.flying?12:5));
  c.save();
  c.translate(Math.round(p.x),Math.round(p.y-z));
  c.scale(f.size*(p.face||1),f.size);
  c.imageSmoothingEnabled=false;
  if(p.blink>0&&Math.floor(clock*25)%2===0)c.globalAlpha*=.62;

  const sprite=spriteFor(p);
  if(p.level===forms.length-1&&p.ultimate<=0&&running&&!p.flying&&p.jump===0&&p.anim<=0&&p.runTime!==null&&spriteReady(runSprite,2)){
    const stride=(p.runTime??clock)%runCycle;
    const gathered=stride>=runCycle*.55;
    c.transform(1,0,-.04,1,gathered?1:0,gathered?-2:0);
    paintSprite(c,runSprite,Number(gathered));
    c.restore();
    return;
  }
  if(sprite && spriteReady(sprite,2)){
    if(p.anim>0&&p.pose==='punch'&&sprite.orb){
      paintPunch(c,sprite,p,phase);
      c.restore();
      return;
    }
    if(sprite.action==='flap'){
      if(p.pose==='claw'&&p.anim>0&&spriteReady(clawSprite,1)){
        const swing=1-p.anim/.20;
        c.translate(Math.round(9*Math.sin(Math.PI*swing)),Math.round(4*Math.sin(Math.PI*swing)));
        c.rotate((swing-.45)*.36);
        paintSprite(c,clawSprite);
        c.restore();return;
      }
      const flapping=p.flying||z>4;
      const attacking=p.anim>0&&(p.pose==='wing'||p.pose==='air'||p.pose==='thrust');
      const frame=flapping||attacking?Math.floor(clock*(attacking?15:8))%2:1;
      c.translate(0,flapping?Math.round(Math.sin(clock*8)*2):bob);
      paintSprite(c,sprite,frame);
      c.restore();
      return;
    }
    const action=p.anim>0 && p.pose===sprite.action;
    c.translate(Math.round(attack*3),action&&sprite.action==='u'?0:bob);
    const frame=Number(action);
    paintSprite(c,sprite,frame);
    if(sprite===sprites[0])paintChickWing(c,sprite,frame,p.element);
    if(attack>0 && p.pose==='wing')mantle(c,p.level,attack);
    c.restore();
    return;
  }

  if(!pixels){
    pixels=document.createElement('canvas');
    pixels.width=144;
    pixels.height=104;
  }
  const g=pixels.getContext('2d');
  g.clearRect(0,0,pixels.width,pixels.height);
  g.save();
  g.translate(69,88+bob);
  if(attack)g.translate(Math.round(attack*3),0);
  if(p.level===0){
    chick(g,step,strike,p.element);
  }else if(p.level===1){
    groundPlumes(g,step);
    runnerBird(g,step,strike);
    for(const [foot,shift] of [[-12,step],[9,-step]]){
      poly(g,[[foot-3,-7],[foot+2,-7],[foot+shift+2,0],[foot+shift+7,1],[foot+shift+8,3],[foot+shift-4,3],[foot+shift-4,0]],ink);
      block(g,foot+shift-2,-2,3,4,'#d98d46');
      block(g,foot+shift+1,1,5,1,'#ffda84');
    }
    poly(g,[[7,-46],[1,-49],[-7,-53],[-2,-53],[-4,-57],[5,-54],[14,-46]],ink);
    poly(g,[[7,-47],[1,-50],[-3,-52],[2,-51],[0,-54],[6,-52],[12,-47]],'#6cdbe9');
  }else if(p.level===2){
    phoenix(g,beat,p.face,strike,p.flying||attack>.2);
  }else{
    humanoid(g,step,strike,p.ultimate>0,clock);
  }
  if(p.level===1 || attack>0 || p.level===0)mantle(g,p.level,attack);
  g.restore();
  c.drawImage(pixels,-69,-88);
  c.restore();
}
return { forms, ultimate, draw, bolt, waveSprite, sprites, ultimateSprite, punchSprites, punchDuration, runSprite, runCycle, shotOrigin };
})();
