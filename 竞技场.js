'use strict';
(()=>{
  const canvas=document.getElementById('field'),c=canvas.getContext('2d');
  const bg=new Image();bg.src='素材库/场景/雨林神庙暮庭.png';
  const rock=window.YANHENG;
  const roster=[['尼奥',window.NEO,'#8ce8ff'],['绯羽',window.BIRD,'#ff985e'],['库拉',window.KULA,'#cefaff'],['阳明',window.YANGMING,'#ede3bd'],['万迪',window.WANDI,'#82dda5'],['岩恒',rock,'#ffc25a'],['灭建国',MIGHT,'#cf86ff']];
  const id=name=>document.getElementById(name);
  const battleMusic=id('battle-bgm');
  battleMusic.volume=0.35;
  const panels=[...document.querySelectorAll('.player')],choices=[null,null];
  let side=0;
  function refresh(){
    panels.forEach((panel,i)=>{
      panel.classList.toggle('active',side===i);
      panel.querySelector('button').setAttribute('aria-pressed',String(side===i));
      panel.querySelector('strong').textContent=roster[choices[i]]?.[0]||'待选择';
    });
    id('turn').textContent='为玩家'+(side?'二':'一')+'选择角色';
    id('start').disabled=choices.includes(null);
    for(const tile of id('tiles').children){
      tile.setAttribute('aria-pressed',String(Number(tile.dataset.role)===choices[side]));
    }
  }
  ['尼奥','绯羽','库拉','万迪','岩恒','阳明','灭建国'].forEach((name,index)=>{
    const btn=document.createElement('button'),icon=document.createElement('i');
    icon.style.setProperty('--offset',(-39*index)+'px');btn.append(icon,name);
    const role=roster.findIndex(r=>r[0]===name);btn.disabled=role<0;
    btn.dataset.role=role;
    btn.onclick=()=>{choices[side]=role;if(choices[1-side]===null)side=1-side;refresh();};
    id('tiles').append(btn);
  });
  panels.forEach((panel,i)=>panel.querySelector('button').onclick=()=>{side=i;refresh();});
  function portraits(){
    panels.forEach((panel,i)=>{
      const ctx=panel.querySelector('canvas').getContext('2d'),role=roster[choices[i]];
      ctx.clearRect(0,0,250,225);if(!role)return;
      ctx.save();
      ctx.translate(125,112);
      ctx.scale(2.4,2.4);
      role[1].draw(ctx,{x:0,y:30,z:0,level:0,face:i?-1:1,ultimate:0,anim:0,jump:0},time);
      ctx.restore();
    });
  }
  id('back').onclick=()=>{
    playing=false;
    battleMusic.pause();
    id('battle').hidden=true;id('lobby').hidden=false;held.clear();pressed.clear();refresh();
  };
  refresh();
  const streetBG=new Image();
  streetBG.src='素材库/场景/霓虹街区.png';
  const farmBG=new Image();
  farmBG.src='素材库/场景/麦穗农场.png';
  const maxHealth=p=>p.element===5?180:120;
  function farmBackdrop(){
    const offset=Math.round(camera*340/(world-960));
    rect(-6,-6,972,532,'#40263c');
    if(farmBG.naturalWidth)c.drawImage(farmBG,-offset,0,1300,520);
    rect(0,0,960,520,'#28193830');
    for(let j=0;j<23;j++){
      const x=(time*27+j*137)%1020-30,y=280+j*53%154+Math.sin(time*2+j)*9;
      rect(x,y,4,2,'#ffdf8aab');
    }
  }
  function drawBarrel(b){
    c.save();c.translate(Math.round(b.x),Math.round(b.y-20));
    if(b.ground)ring(0,20,23,4,'#35182885',true);
    if(b.flash)c.filter='brightness(1.65)';
    for(const [r,col] of [[22,'#231725'],[20,'#849290'],[18,'#394052'],[16,'#f6b659'],[14,'#73351d']])ring(0,0,r,r,col,true);
    c.rotate(b.angle);
    for(let j=-2;j<=2;j++){
      const h=[8,12,13,12,8][j+2];
      rect(j*5-2,-h,4,h*2,j%2?'#c56b30':'#e4923c');
      rect(j*5-2,-h,1,h*2,'#ffc266');
    }
    for(let i=0;i<8;i++){rect(-1,-20,3,2,'#f5e2b8');c.rotate(Math.PI/4);}
    rect(-4,-4,8,8,'#633524');rect(-2,-2,4,4,'#ffcc74');
    if(b.hp<12)path([[-12,-10],[-2,-3],[-7,3],[5,7],[9,14]],'#351b24',3);
    c.restore();
  }
  function drawMed(o){
    const x=o.x,y=o.y-10+Math.sin(time*5)*2;
    rect(x-7,y-13,14,6,'#33182b');rect(x-4,y-11,8,4,'#ffb788');
    rect(x-13,y-9,26,20,'#37182a');rect(x-11,y-7,22,16,'#bd263c');rect(x-11,y-7,22,3,'#ff8069');
    rect(x-6,y-1,12,4,'#fff7d3');rect(x-2,y-5,4,12,'#fff7d3');
  }
  const bayBG=new Image(),hulls=new Image();
  bayBG.src='素材库/场景/月潮海湾.png';
  hulls.src='素材库/场景/月潮船板.png';
  function bayBackdrop(){
    rect(-8,-8,976,536,'#091836');
    if(bayBG.naturalWidth)c.drawImage(bayBG,-Math.round(camera*340/(world-960)),0,1300,590);
  }
  function streetBackdrop(){
    const offset=Math.round(camera*340/(world-960));
    rect(-6,-6,972,532,'#11172d');
    if(streetBG.naturalWidth)c.drawImage(streetBG,-offset,0,1300,520);
    rect(0,0,960,520,'#080c2342');
    // 雨后积水反光仅出现在街面上，和远景以同样速度移动。
    for(let i=0;i<88;i++){
      const x=(i*157)%1300-offset,y=388+(i*37)%132;
      const pulse=(1+Math.sin(time*3+i*17))*.11;
      c.globalAlpha=pulse;
      rect(x,y,4+(i*13)%26,2,x+offset<280?'#ff64ad':x+offset>900?'#ffc663':'#70caff');
    }
    c.globalAlpha=1;
  }
  function chooseMap(name){
    const key=name==='bay'?'bay':name==='farm'?'farm':name==='street'?'street':'temple';
    map=key;
    id('lobby').dataset.map=key;
    document.title=(key==='bay'?'月潮海湾':key==='farm'?'麦穗农场':key==='street'?'霓虹街区':'雨林神庙')+' · 双人竞技场';
    for(const btn of document.querySelectorAll('.venue button'))btn.setAttribute('aria-pressed',String(btn.dataset.map===key));
  }
  for(const btn of document.querySelectorAll('.venue button'))btn.onclick=()=>chooseMap(btn.dataset.map);

  const held=new Set(),pressed=new Set();

// 冒险的绘制函数，隔离其关卡状态与伤害规则。
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
function poly(points,fill){
  ctx.fillStyle=fill;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();
}
function path(points,color,width=2){
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.stroke();
}
function ring(x,y,rx,ry,color,fill=false,width=2){
  ctx.beginPath();ctx.ellipse(x,y,Math.max(rx,0),Math.max(ry,0),0,0,Math.PI*2);
  if(fill){ctx.fillStyle=color;ctx.fill();}
  else {ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
}
function iceCrystal(x,y,w,h){
  poly([[x,y-h],[x+w,y],[x,y+h*.38],[x-w,y]],'#448abac9');
  poly([[x,y-h],[x+w,y],[x,y+h*.38]],'#b5f0fff0');
  path([[x-w,y],[x,y-h],[x+w,y]],'#eeffff',2);
}
function drawIceBolt(b){
  const t=1-b.life/b.total,x=b.x,y=b.y;
  if(b.kind==='wheel'){
    ctx.save();ctx.translate(x,y-36);ctx.rotate(t*18*b.dir);
    window.KULA.sprite(ctx,7,0,23,46);ctx.restore();return;
  }
  if(t<0)return;
  if(b.kind==='spike'){
    const rise=Math.min(1,t*5,(1-t)*6);
    window.KULA.sprite(ctx,11,x,y,Math.max(1,(32+b.level*16)*rise),b.dir);return;
  }
  if(b.kind==='globe'){
    ctx.save();ctx.translate(x,y-39);ctx.rotate(t*13*b.dir);
    window.KULA.sprite(ctx,10,0,40,80);ctx.restore();return;
  }
  if(b.kind==='barrier'){
    for(let i=-3;i<=3;i++)iceCrystal(x+Math.sin(i)*7,y+i*23-10,14,39+7*Math.cos(i));return;
  }
  if(b.kind==='frost'){
    ring(x,y,b.rx,b.ry,'#97e5ff99',false,3);
    for(let i=0;i<8;i++)iceCrystal(x+b.rx*.8*Math.cos(i*Math.PI/4),y+b.ry*.8*Math.sin(i*Math.PI/4),5,20);return;
  }
  if(b.kind==='breath'){
    ctx.save();ctx.translate(x,y-12-b.z*.45);ctx.scale(b.dir,1);ctx.rotate(.34);
    const height=(76+b.level*5)*Math.min(1,.6+t*4);
    window.KULA.sprite(ctx,b.level===2?8:9,0,height*.48,height);
    for(let i=0;i<9;i++){
      const phase=(t*2+i/9)%1;
      const side=i%2===0?1:-1;
      const size=Math.sin(Math.PI*phase);
      ctx.save();
      ctx.translate(Math.round((phase-.5)*height*1.45),Math.round(side*phase*height*.24));
      ctx.rotate(1.57+side*(.12+.32*phase));
      iceCrystal(0,0,3+size*6,6+size*height*.38);
      ctx.restore();
    }
    ctx.restore();return;
  }
  const height=b.kind==='spike'?4:b.kind==='shardDive'?b.z*(1-t):32;
  ctx.save();ctx.translate(x,y-height);ctx.rotate(b.kind==='spike'?.5*b.dir:b.kind==='shardDive'?2.1*b.dir:1.56*b.dir);
  iceCrystal(0,0,b.rx*.56,b.rx*1.7);ctx.restore();
}
function electricStroke(points,width,color){
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function drawThunderPillar(x,y,age,seed){
  if(age<0||age>=1)return;
  ctx.save();ctx.translate(x,y);
  const reach=Math.min(1,age/.16),height=y+32;
  const flare=Math.max(0,1-Math.abs(age-.23)*3);
  const fade=Math.min(1,(1-age)*2);
  ctx.globalAlpha*=fade;
  const path=[];
  for(let i=0;i<=12;i++){
    const u=Math.min(i/12,reach);
    const jitter=Math.sin(i*2.4+seed)*13+Math.cos(i*1.6+seed)*8;
    path.push([jitter*Math.sin(Math.PI*u)+14*(1-u),-height*(1-u)]);
    if(u===reach)break;
  }
  ctx.lineJoin='bevel';
  for(const [w,c] of [[48,'#7469ff33'],[32,'#526cf0'],[23,'#55bfff'],[15,'#cbffff'],[8,'#ffffff']])
    electricStroke(path,w*(.68+.48*flare),c);
  for(let i=3;i<path.length-1;i+=3){
    const [bx,by]=path[i],side=i%2?1:-1;
    const fork=[[bx,by],[bx+side*25,by-13],[bx+side*21,by-25],[bx+side*46,by-53]];
    electricStroke(fork,5,'#608ef0');electricStroke(fork,2,'#d9ffff');
  }
  if(reach===1){
    ring(0,0,18+age*34,5+age*10,'#9befff',false,3);
    for(let i=0;i<7;i++){
      const angle=Math.PI*(i+.6)/8,dx=Math.cos(angle),dy=-Math.sin(angle);
      const length=(20+22*Math.abs(Math.sin(i*8+seed)))*flare;
      poly([[dx*5-4,2],[dx*length,dy*length],[dx*5+4,2]],i%2?'#fff4ae':'#edffff');
    }
  }
  ctx.restore();
}
function drawCableSweep(f,t){
  ctx.save();ctx.translate(f.x,f.y-22);ctx.scale(f.face,1);
  ctx.lineJoin='round';ctx.lineCap='round';
  const point=(u,lag=0)=>{
    const a=(1.14*(1-(1-t)**2)+.49*u-lag)*Math.PI*2;
    const r=.09+.91*u;
    return [Math.cos(a)*f.rx*r,Math.sin(a)*f.ry*r-8*Math.sin(Math.PI*u)];
  };
  const cable=Array.from({length:39},(_,i)=>point(i/38));
  for(const lag of [.14,.075]){
    const trail=Array.from({length:24},(_,i)=>point(.30+i*.7/23,lag));
    electricStroke(trail,lag>.1?7:11,'#64afff55');
  }
  for(const [w,c] of [[22,'#618ffc55'],[17,'#172745'],[13,'#475778'],[8,'#2575a6'],[4,'#98f4ff']])
    electricStroke(cable,w,c);
  for(let i=2;i<37;i+=3){
    const [x,y]=cable[i],[nx,ny]=cable[i+1],angle=Math.atan2(ny-y,nx-x);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.fillStyle='#22314f';ctx.fillRect(-3,-8,7,16);
    ctx.fillStyle='#a1bed0';ctx.fillRect(-2,-7,3,13);
    ctx.fillStyle='#edffff';ctx.fillRect(-2,-7,4,3);ctx.restore();
  }
  for(let i=4;i<32;i+=8){
    const [x,y]=cable[i],[ex,ey]=cable[i+6],flicker=Math.sin(30*t+i)*8;
    electricStroke([[x,y],[(x+ex)/2+5,(y+ey)/2-11-flicker],[(x+ex)/2-3,(y+ey)/2-7],[ex,ey]],2,'#e7ffff');
  }
  const [x,y]=cable[38];
  ctx.translate(x,y);ctx.rotate(Math.atan2(y-cable[37][1],x-cable[37][0]));
  poly([[-11,-8],[5,-10],[21,0],[5,10],[-11,8]],'#244168');
  poly([[-8,-5],[5,-7],[18,0],[3,5],[-6,4]],'#affaff');
  poly([[5,-3],[29,0],[5,3]],'#ffffff');
  ctx.restore();
}
function drawTrigram(x,y,index){
  for(let i=0;i<3;i++){
    rect(x-6,y+i*3-4,12,2,'#ede1bf');
    if(index&(1<<i))rect(x-1,y+i*3-4,3,2,'#303240');
  }
}
const fireAtlas=new Image();
fireAtlas.src='素材库/角色/火系/凤焰特效.png';
function fireSprite(frame,x,y,w,h,mirror=false){
  if(fireAtlas.naturalWidth!==384)return false;
  ctx.save();
  ctx.translate(Math.round(x),Math.round(y));ctx.scale(mirror?-1:1,1);
  ctx.drawImage(fireAtlas,frame%3*128,Math.floor(frame/3)*128,128,128,-w/2,-h,w,h);
  ctx.restore();
  return true;
}
function boltArt(b){
  if(b.wind){
    if(b.delay>0)return;
    const wall=b.kind==='gust';
    window.WANDI.art(ctx,wall?{...b,height:bottom-top+52}:b,b.x,wall?bottom:b.y-(b.air?b.z*b.life/b.total:b.kind==='cyclone'?0:b.z),clock);
    return;
  }
  const face=Math.sign(b.vx);
  if(b.kind==='ward'){
    ctx.save();ctx.translate(b.owner.x,b.owner.y-b.owner.z);ring(0,0,75,40,'#f6eac9',false,2);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;drawTrigram(Math.cos(a)*63,Math.sin(a)*32,i);}
    ctx.fillStyle='#ebddb519';ctx.strokeStyle='#fff4ce99';ctx.beginPath();
    ctx.ellipse(0,0,75,87,0,Math.PI,2*Math.PI);ctx.fill();ctx.stroke();ctx.restore();return;
  }
  if(b.kind==='qi'||b.kind==='jade'){
    ctx.save();ctx.translate(b.x,b.y-b.z*(b.kind==='jade'?Math.min(1,b.life*3):1));ctx.scale(face||1,1);
    const r=13+b.rank*4;
    if(b.kind==='qi'){
      for(const [off,col] of [[-5,'#f6edda'],[0,'#252838'],[4,'#fffbea']]){
        ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(off-r*.6,-r);ctx.quadraticCurveTo(off+r*1.6,0,off-r*.6,r);ctx.quadraticCurveTo(off+r*.6,0,off-r*.6,-r);ctx.fill();
      }
    }else{ring(0,0,r*.46,r*.46,'#fff4d9',true);ring(1,0,r*.36,r*.36,'#252735',true);}
    ctx.restore();return;
  }
  if(b.kind==='pillar'){
    const age=(b.age)/.58;
    if(age>=0){
      const ex=b.x+b.dx*b.rx*b.end,ey=b.y+b.dy*b.ry*b.end;
      electricStroke([[b.x+b.dx*b.rx*b.start,b.y+b.dy*b.ry*b.start],[ex,ey]],3,'#8be9ff');
      drawThunderPillar(ex,ey,age,b.seed);
    }
    return;
  }
  if(b.kind==='thunderWave'){
    const img=window.NEO.waveSprite.image,w=42+b.rank*15,h=w*34/52;
    ctx.save();ctx.translate(b.x,b.y-b.z);ctx.scale(face,1);ctx.rotate(Math.atan2(b.vy,Math.abs(b.vx)));
    if(img.naturalWidth)ctx.drawImage(img,-w/2,-h/2,w,h);
    ctx.restore();return;
  }
  if(b.ice){drawIceBolt(b);return;}
  if(b.rx){
    const {x,y,rx,ry}=b;
    const progress=1-b.life/b.total;
    if(b.kind==='meteor'){
      ring(x,y,rx,ry,'#ed6c30',false,3);
      ring(x,y,rx*progress,ry*progress,'#ffe399',false,2);
      const height=(1-progress**1.7)*370;
      const headX=x-height*.30, headY=y-height;
      if(fireSprite(5,headX-rx*.35,headY+rx*.2,rx*1.42,rx*1.65))return;
      path([[headX-34,headY-102],[headX-24,headY-61],[headX,headY]],'#c54125',rx*.34);
      path([[headX-25,headY-72],[headX,headY]],'#ffc154',rx*.17);
      ring(headX,headY,rx*.26,rx*.22,'#f07c34',true);
      ring(headX+4,headY+3,rx*.16,rx*.13,'#ffe6a1',true);
      return;
    }
    const flicker=reduce?1:1+.06*Math.sin(clock*16+x);
    if(b.kind==='heat'&&fireSprite(3,x,y+ry,rx*2.12,ry*2.25*flicker))return;
    if(b.kind==='trail'&&fireSprite(4,x,y+5,35,33*flicker))return;
    if(b.kind==='wall'&&fireAtlas.naturalWidth===384){
      for(let i=0;i<=6;i++){
        fireSprite(4,x+Math.sin(i*2)*4,y-ry+i*ry/3+8,rx*2.2,(54+i%3*9)*flicker,i%2===1);
      }
      return;
    }
    if(b.kind==='heat')ring(x,y,rx,ry,'#f38b46',false,3);
    const count=b.kind==='trail'?1:b.kind==='wall'?9:7;
    for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2;
      const px=b.kind==='heat'?x+Math.cos(a)*rx*.88:x;
      const py=b.kind==='wall'?y-ry+2*ry*i/(count-1):b.kind==='heat'?y+Math.sin(a)*ry*.87:y;
      const tall=b.kind==='wall'?49:23;
      const t=tall*(.84+.16*Math.sin((reduce?0:clock*15)+i*3+x));
      poly([[px-12,py],[px-9,py-t*.54],[px-4,py-t*.31],[px+3,py-t],[px+7,py-t*.44],[px+13,py-4],[px+6,py+3]],'#df502a');
      poly([[px-6,py],[px-2,py-t*.46],[px+4,py-t*.67],[px+7,py],[px+1,py+2]],'#ffbd57');
    }
    return;
  }
  if(b.kind==='fire'||b.kind==='air'&&b.source===cast.bird){
    const {x}=b, fan=b.kind==='fire', streak=fan?24:39;
    const lift=fan?Math.max(0,1-(b.total-b.life)/.20):1;
    const height=fan?39+(b.z-39)*lift**2:b.z;
    const y=b.y-height;
    const tilt=b.kind==='air'?b.startZ/(Math.abs(b.vx)*b.total):b.vy/Math.abs(b.vx);
    const rear=y-streak*tilt;
    if(fan){
      const radius=b.radius;
      if(fireAtlas.naturalWidth===384){
        ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(b.vy,b.vx));
        fireSprite(2,-radius*1.75,radius*1.13,radius*5.5,radius*2.26);
        ctx.restore();return;
      }
      path([[x-face*radius*2.4,y-radius*tilt*2.4],[x,y]],'#d84626',radius*.92);
      ring(x,y,radius,radius*.68,'#ff8739',true);
      ring(x+face*radius*.23,y-1,radius*.56,radius*.43,cast.bird.light,true);
      return;
    }
    poly([[x-face*streak,rear-6],[x-face*13,y-7],[x-face*4,y-10],[x+face*13,y-3],[x+face*9,y+7],[x-face*6,y+8],[x-face*34,rear+8],[x-face*15,y+2]],'#d84626');
    poly([[x-face*streak*.76,rear+1],[x-face*9,y-4],[x+face*7,y-7],[x+face*12,y-1],[x+face*5,y+5],[x-face*10,y+4]],cast.bird.color);
    path([[x-face*9,y+2],[x+face*1,y-3],[x+face*10,y-1]],cast.bird.light,3);
    return;
  }
  if(b.kind==='air'){
    const y=b.y-b.z, slope=b.startZ/(Math.abs(b.vx)*b.total);
    ring(b.x,b.y,12,5,'#53bdd8',false,2);
    const trail=[[b.x-face*42,y-42*slope],[b.x-face*28,y-32*slope-5],[b.x-face*20,y-18*slope+4],[b.x,y],[b.x+face*10,y+9*slope]];
    path(trail,'#54d7ff',8);
    path(trail,'#ebffff',3);
    return;
  }
  if(b.kind==='thrust'){
    const {x,y}=b;
    ring(x,y,24,12,'#75dcff',false,4);
    path([[x-face*38,y+6],[x-face*21,y-7],[x-face*11,y+4],[x+face*25,y-3]],'#59dfff',6);
    path([[x-face*32,y+5],[x-face*20,y-7],[x-face*11,y+4],[x+face*24,y-3]],'#eeffff',2);
    return;
  }

}

// 地面坐标只用于走位和排序。跳跃独立计算，不把飞行待机当作无敌。
const world=2400,top=331,bottom=471,mid=401,ctx=c,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const cast={bird:{color:'#fe7331',light:'#ffeb8b'}};
let camera=720,time=0,clock=0,playing=false,map,fighters=[],shots=[],loot=[],boxes=[],hits=[],sparks=[],timer=0,message='';
chooseMap(new URLSearchParams(location.search).get('map'));
const clip=(v,a,b)=>Math.max(a,Math.min(b,v)),abs=Math.abs,rank=p=>p.ultimate?4:p.level;
const opp=p=>fighters[1-p.id],inside=(p,x,y,w,h)=>((p.x-x)/w)**2+((p.y-y)/h)**2<=1;
const keys=[['KeyA','KeyD','KeyW','KeyS','KeyJ','KeyK','KeyL','KeyU','KeyI','KeyO'],
['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Digit1','Digit2','Digit3','Digit4','Digit5','Digit6']];
function input(e,down){
 const k=e.code.replace(/^Numpad([1-6])$/,'Digit$1');
 if(!playing||!keys.some(row=>row.includes(k)))return;
 e.preventDefault();
 if(!down){held.delete(k);return}
 if(!held.has(k)&&!e.repeat){
  pressed.add(k);
  for(const p of fighters){
   const index=keys[p.id].indexOf(k);
   if(index===0||index===1){
    const d=index?1:-1;
    if(p.direction!==d)p.combo=0;
    if(p.tap===d&&clock-p.tapTime<.29){p.combo=.38;p.direction=d;p.tap=0}
    else{p.tap=d;p.tapTime=clock}
   }
  }
 }
 held.add(k);
}
window.addEventListener('keydown',e=>input(e,true));
window.addEventListener('keyup',e=>input(e,false));
window.addEventListener('blur',()=>{held.clear();pressed.clear();for(const p of fighters)p.tap=p.combo=p.link=0});
function reset(){
 if(choices.includes(null))return;
 id('battle').hidden=false;id('lobby').hidden=true;
 fighters=choices.map((element,id)=>({element,id,role:roster[element],face:id?-1:1,x:id?1410:990,y:mid,z:0,ground:true,
 hp:maxHealth({element}),xp:0,level:0,ultimate:0,anim:0,pose:'',moving:false,jump:0,root:0,immune:0,ward:0,
 dash:0,evade:0,spin:0,hurt:0,lock:0,link:0,combo:0,chain:0,chainTime:0,push:0,cloneCd:0,
 cd:{j:0,k:0,l:0,u:0,i:0,combo:0},total:{}}));
 camera=720;clock=0;timer=2;shots=[];boxes=[];loot=[];sparks=[];message='';pressed.clear();held.clear();playing=true;
 battleMusic.currentTime=0;battleMusic.play().catch(()=>{});
}
id('start').onclick=reset;
function energy(p,n){
 p.xp=Math.min(120,p.xp+n);
 p.level=Math.max(p.level,p.xp>=60?3:p.xp>=32?2:p.xp>=12?1:0);
}
function cool(p,key,t){p.total[key]=p.cd[key]=t}
function drop(x,y,n,med=false){
 for(let i=0;i<n;i++){
  const a=2*Math.PI*(i/n+clock*.71),d=28+Math.random()*51;
  loot.push({x,y,vx:Math.cos(a)*d,vy:Math.sin(a)*d*.6,age:0,z:12,med});
 }
}
function supplies(dt){
 timer-=dt;
 if(timer<=0){
  timer=5.8;
  const barrel=map==='farm',x=clip((fighters[0].x+fighters[1].x)/2+(Math.random()-.5)*390,camera+60,camera+900);
  boxes.push({x,y:top+15+Math.random()*110,z:320,hp:16,barrel,angle:0,age:0,v:barrel?(Math.random()<.5?-45:45):0});
 }
 boxes=boxes.filter(b=>{
  b.age+=dt;b.z=Math.max(0,320-490*b.age*b.age);
  if(!b.z){b.x+=b.v*dt;b.angle+=b.v*dt/21;if(b.x<30||b.x>world-30)b.v*=-1}
  if(b.hp<=0){if(b.barrel&&Math.random()<.45)drop(b.x,b.y,1,true);else drop(b.x,b.y,4);return false}
  return b.age<18;
 });
 loot=loot.filter(o=>{
  o.age+=dt;
  const f=Math.max(0,1-o.age/.48);
  o.x=clip(o.x+o.vx*f*dt*4,24,world-24);o.y=clip(o.y+o.vy*f*dt*4,top,bottom);
  o.z=4*f*(1-f)*55+12*f;
  if(f)return true;
  const distance=p=>p.jump||!p.hp||(o.med?p.hp>=maxHealth(p):p.xp>=120)?Infinity:((p.x-o.x)/31)**2+((p.y-o.y)/23)**2;
  const [a,b]=fighters.map(distance);
  if(Math.min(a,b)>1||Math.abs(a-b)<1e-6)return o.age<13;
  const p=fighters[a<b?0:1];
  if(o.med)p.hp=Math.min(maxHealth(p),p.hp+22);else energy(p,2);
  return false;
 });
}
function spark(x,y,color,r=24){sparks.push({x,y,color,r,age:0})}
function strike(p,x,y,w,h,dmg,push=70,root=0,seen=null,height=58,origin=p.x,low=-100,drain=false){
 const q=opp(p);
 for(const b of boxes)if(!b.z&&!seen?.has(b)&&inside(b,x,y,w+14,h+8)){b.hp-=dmg;seen?.add(b)}
 if(seen?.has(q)||q.z>height||q.z+55<low||!inside(q,x,y,w+10,h+6))return false;
 seen?.add(q);
 hits.push({p,q,drain,dmg,push,root,origin,dir:Math.sign(q.x-origin)||p.face});
 return true;
}
// 在产生完两边所有命中后才统一扣血、击退和判胜。
function settle(){
 const change=[0,0],caps=[0,0];
 for(const {p,q,drain,dmg,push,root,origin,dir} of hits){
  if(q.evade||q.ward||q.ultimate)continue;
  const n=Math.min(30-caps[q.id],q.element===5?rock.defend(q,dmg,origin,dmg>=15):dmg);
  if(n<=0)continue;
  if(drain)energy(p,Math.min(6,n));
  change[q.id]-=n;caps[q.id]+=n;
  if(p.element===3&&(p.ward||p.ultimate))change[p.id]+=n*.35;
  q.push=dir*Math.max(abs(q.push),push*2.3);q.hurt=.14;
  if(root&&!q.immune){q.root=root;q.immune=root+1.2;q.dash=q.spin=q.evade=0}
  spark(q.x,q.y-q.z-30,p.role[2]);
  drop(q.x,q.y,Math.ceil(n/3));
 }
 fighters.forEach(p=>p.hp=clip(p.hp+change[p.id],0,maxHealth(p)));
 if(fighters.some(p=>!p.hp)){
  playing=false;message=fighters.every(p=>!p.hp)?'平局':fighters[0].hp?'玩家一胜利':'玩家二胜利';
 }
}
function prepare(p,dt){
 const k=keys[p.id],down=i=>held.has(k[i]),tap=i=>pressed.has(k[i]);
 for(const name of ['jump','ultimate','anim','immune','root','ward','dash','evade','spin','hurt','lock','link','combo','chainTime','cloneCd'])p[name]=Math.max(0,p[name]-dt);
 for(const key in p.cd)p.cd[key]=Math.max(0,p.cd[key]-dt);
 if(!p.anim)p.pose='';
 const e=p.element,r=rank(p);
 const dx=+down(1)-down(0),dy=+down(3)-down(2),len=Math.hypot(dx,dy)||1;
 const ready=!p.root&&!p.lock&&!p.spin&&!p.rock?.dive&&!p.might?.diving&&!(p.rock?.rush>0);
 if(ready&&tap(9)&&p.level===3&&!p.ultimate&&p.xp>=60){
  p.ultimate=5;p.xp-=60;if(e===6)MIGHT.state(p).charge=3;p.cloneCd=.25;p.pose='o';p.anim=.5;p.lock=.24;spark(p.x,p.y-30,p.role[2],110);
 }
 if(dx&&!p.root&&!p.lock&&!p.dash&&!p.rock?.blocking)p.face=dx;
 if(ready&&!p.lock&&tap(5)&&!p.jump&&!p.cd.k){
  p.jump=.72;p.airUsed=false;cool(p,'k',.81);
 }
 if(ready&&!p.lock&&tap(6)&&!p.cd.l){
  if(e===5){rock.guard(p);if(p.rock.blocking)p.link=.48}
  else{
   p.dash=.16;p.evade=.13;p.link=.48;cool(p,'l',.64);
   p.ax=dx||dy?dx/len:p.face;p.ay=dy/len;p.startX=p.x;p.startY=p.y;p.endX=clip(p.x+102*p.ax,28,world-28);p.endY=clip(p.y+74*p.ay,top,bottom);p.graze=new Set();
  }
 }
 if(p.rock?.dive||p.might?.diving){p.jump=Math.max(0,p.jump-dt*3);if(p.rock?.dive&&r===2)p.x+=p.face*285*dt}
 p.ground=!p.jump;p.flying=r===2&&e!==6;
 p.z=p.jump?Math.sin(p.jump*Math.PI/.72)*92:p.flying?32+4*Math.sin(clock*5):0;
 const speed=(e===5?135+15*r:212+r*7)*(p.root||p.spin||p.rock?.rush>0?0:p.rock?.blocking?.32:1);
 p.moving=!!(p.dash||speed&&(dx||dy));
 p.x+=dt*(p.push+(p.dash?p.ax*640:speed*dx/len));p.push*=Math.exp(-8*dt);
 p.y=clip(p.y+dt*.73*(p.dash?p.ay*640:speed*dy/len),top,bottom);
 p.action=null;
 if(!ready||p.lock)return;
 const combo=p.combo&&[0,3,5,6].includes(e),link=(e===5?p.rock?.blocking:p.link)&&([1,4,5].includes(e)&&r||e===2);
 if(tap(4))p.action=p.jump?'air':link?'link':combo?'combo':'j';
 else if(tap(8))p.action='i';
 else if(tap(7))p.action='u';
}

function emit(p,kind,life,w,h,dmg,extra={}){
 const b={owner:p,kind,x:p.x,y:p.y,z:32,dir:p.face,face:p.face,rank:rank(p),level:rank(p),vx:0,vy:0,
  life,total:life,w,h,dmg,age:0,delay:0,seen:new Set(),...extra};
 if(b.ice)Object.assign(b,{rx:w,ry:h});
 shots.push(b);return b;
}
function iceCast(p,k,r){
 const d=p.face,ice=true;
 p.pose=k==='link'?'thrust':k==='air'?'air':'u';
 if(k==='u'){
  emit(p,r>=3?'wheel':'shard',r>=3?1.38:.81,15+r*4,18+r*3,7+r,{ice,vx:d*530});
 }else if(k==='link'){
  for(let n=0;n<4+r;n++)emit(p,'spike',.51,23,23,10+r,{ice,x:p.x+d*(26+n*39),delay:n*.061,root:.18});
 }else if(k==='air'){
  if(r<2)emit(p,'shardDive',.36,20+r*6,24,10+r,{ice,vx:d*397,z:p.z+30});
  else emit(p,'breath',.58,83,35,13+r,{ice,x:p.x+d*28,vx:d*205,z:p.z,root:.24});
 }else if(r<=1)emit(p,'frost',.53,78+r*38,42+17*r,9,{ice,root:.52+r*.2});
 else if(r===2)emit(p,'barrier',2.1,23,80,13,{ice,x:p.x+d*66,push:240});
 else emit(p,'globe',1.9,42,38,18+r,{ice,vx:d*342,push:185});
}
function attack(p){
 const k=p.action,e=p.element,d=p.face,r=rank(p);
 if(!k||k==='i'&&!r&&[3,4,5].includes(e))return;
 const slot=k==='link'?'combo':k==='air'?'j':k;
 if(p.cd[slot]||k==='air'&&p.airUsed||slot==='combo'&&p.cd.j)return;
 if(k==='combo')p.face=p.direction;
 if(e===5&&!rock.act(p,k==='link'?'counter':k,true))return;
 if(e===6&&!MIGHT.cast(p,k))return;
 cool(p,slot,({j:.29,k:.8,combo:1.28,u:[.74,.69,.73,.44,.82,.86,.81][e],i:[3,3.3,3.7,5.1,3.4,4.4,4.1][e]})[slot]);
 if(e===6&&k==='i'&&r===4)cool(p,'i',5.2);
 p.lock=k==='i'?.34:k==='j'?.16:.21;
 if(slot==='combo'){p.combo=p.link=0;cool(p,'j',.38)}
 if(k==='air')p.airUsed=true;
 if(e===5)return;
 if(e===6){
  if(k==='combo'){p.ax=p.face;p.ay=0;p.dash=.18;p.graze=null}
  if(k==='i'&&r>=3){p.might.wave.age=-.32;p.lock=.65;p.anim=.82}
  return;
 }
 p.pose=k==='air'?(e===4?'j':'air'):k;p.anim=.32;
 if(k==='j'){
  p.chain=p.chainTime?p.chain%3+1:1;p.chainTime=.78;
  p.pose=r===2&&!e?'claw':r>=3?(e===4?'kick':'punch'):'j';
  p.anim=p.pose==='claw'?.20:p.pose==='punch'?(e===0?NEO.punchDuration:.28):p.pose==='kick'?.32:.20;
  const reach=[48,70,86,97,107][r];
  emit(p,'slash',.18,reach*.55,27+3*r,6+r+(p.chain===3?4:0),{follow:true,offsetX:d*reach*.5,delay:p.pose==='kick'?.14:r>=3?.1:.055,push:p.chain===3?155:56});
  return;
 }
 if(k==='combo'){
  const face=p.face;
  p.pose=e===0&&r?'whip':'thrust';p.anim=.39;p.dash=e===0&&r?0:.19;p.ax=face;p.ay=0;p.graze=null;
  if(e===3){
   const seen=new Set();
   for(let i=0;i<6;i++)emit(p,'rune',.8,31,27,8,{x:p.x+face*i*26,delay:i*.036,seen,root:.46+.11*r});
  }else if(r)emit(p,'cable',.52,84+22*r,42+11*r,12+2*r,{follow:true,rx:84+22*r,ry:42+11*r,push:204});
  else emit(p,'thrust',.42,30,26,10,{vx:face*590});
  return;
 }
 if(e===2)return iceCast(p,k,r);
 if(k==='link'){
  if(e===4){
   emit(p,'absorb',.36,92,45,Math.min(10,Math.ceil(opp(p).hp*.1)),{follow:true,wind:true,size:38,z:0,push:25});
  }else if(r===1){
   const seen=new Set();
   for(let i=0;i<=6;i++)emit(p,'trail',1.45,23,18,11,{x:p.startX+(p.endX-p.startX)*i/6,y:p.startY+(p.endY-p.startY)*i/6,rx:20,ry:18,seen});
   p.face=Math.sign(p.startX-p.endX)||d;
  }else{
   p.dash=p.spin=.39;p.ax=d;p.ay=0;p.graze=null;
   emit(p,'spin',.39,53,37,14+r,{follow:true,push:175});
  }
  return;
 }
 if(e===4){
  if(k==='i'&&r>=3){p.pose='i';p.lock=p.anim=.54}
  for(const b of WANDI.bolts(k,r,d)){
   const wall=b.kind==='gust',cyclone=b.kind==='cyclone';
   emit(p,b.kind,b.life,b.size+6,wall?105:cyclone?34:19,wall?6:6+r,{...b,archer:p,wind:true,air:k==='air',z:k==='air'?p.z+22:24,
    y:wall?mid:p.y+(b.offset||0)+(cyclone?Math.sign(b.vy)*12:0),push:wall?310:78});
  }
  return;
 }
 if(e===3){
  if(k==='i'){p.jump=.72;p.ground=false;p.airUsed=false;p.ward=1+r*.24;emit(p,'ward',p.ward,75,40,4,{follow:true,pulse:.55})}
  else{
   const jade=k==='air',n=jade?8:3,base=jade?0:(Math.random()-.5)*.14;
   for(let i=0;i<n;i++){
    const a=jade?i*Math.PI/4:base+(i-1)*.33;
    emit(p,jade?'jade':'qi',jade?.68:.41+r*.042,17+r*3,19,jade?6:4+r,{vx:d*Math.cos(a)*425,vy:Math.sin(a)*340,z:jade?p.z+20:30});
   }
  }
  return;
 }
 if(k==='air'){
  if(e===1&&r===1)emit(p,'heat',.76,98,56,6,{rx:98,ry:56,pulse:.29});
  else emit(p,'air',.38,32,24,10+r,{vx:d*434,z:p.z+37,startZ:p.z+37,source:e?cast.bird:null});
 }else if(!e){
  if(k==='u'){
   const {x,z}=NEO.shotOrigin(p),speed=470+r*34;
   for(const a of [-.30,0,.30])emit(p,'thunderWave',.93,18+r*4,17+r*3,5+r,{x,z,vx:d*speed*Math.cos(a),vy:speed*Math.sin(a),root:.16});
  }
  else{
   const seen=new Set();
   for(let i=0;i<4+2*r;i++){
    const a=i%4*Math.PI/2,n=1+Math.floor(i/4);
    const x=p.x+Math.cos(a)*n*72*d,y=clip(p.y+Math.sin(a)*n*36,top,bottom);
    emit(p,'pillar',.58,54,32,14+2*r,{x,y,delay:.27+i*.028,seen,seed:i*7,dx:0,dy:0,rx:0,ry:0,start:0,end:1,root:.35,height:180});
   }
  }
 }else if(k==='u'){
  const seen=new Set(),{x,z}=BIRD.shotOrigin(p);
  for(const [vx,vy] of r>=2?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,0],[1,1],[1,-1]])
   emit(p,'fire',.78,16+r*4,21+r*3,6+r,{x,z,seen,vx:d*vx*(397+r*31),vy:vy*(r>=2?153:74),radius:12+r*4});
 }else if(r<2)emit(p,'heat',1,91+r*16,58,6,{rx:91+r*16,ry:58,pulse:.32});
 else if(r===2)emit(p,'wall',1.65,30,98,7,{x:p.x+d*108,y:mid,rx:30,ry:86,pulse:.44});
 else emit(p,'meteor',.58,r===4?146:110,69,19+r,{x:p.x+d*142,rx:r===4?146:110,ry:69,height:180,push:192});
}
function blocked(p,x,y){
 const q=opp(p);
 return rock.blocks(q,(cx,cy,w,h)=>inside({x,y},cx,cy,w,h))||shots.some(b=>b.owner===q&&b.delay<=0&&b.life>0&&['barrier','cable','thrust'].includes(b.kind)&&inside({x,y},b.x,b.y,b.w,b.h));
}
function projectile(b,dt){
 const {owner:p,kind:k}=b;
 if(b.delay>0){if(b.wind)WANDI.waitingToFire(b,dt,false);else b.delay-=dt;return true}
 b.age+=dt;b.life=Math.max(0,b.total-b.age);
 if(b.follow){b.x=p.x+(b.offsetX||0);b.y=p.y}
 if(k==='wheel'&&b.age>.64){
  if(!b.back){b.back=true;b.seen.clear()}
  const dx=p.x-b.x,dy=p.y-b.y,l=Math.hypot(dx,dy);
  if(l<12)return false;
  b.vx=dx/l*630;b.vy=dy/l*630;
 }
 b.x+=dt*b.vx;b.y+=dt*b.vy;
 if(k==='arrow')b.z+=(36-b.z)*dt*13;
 if(k==='thunderWave')b.z+=(32-b.z)*dt*12;
 if(k==='air')b.z=b.startZ*b.life/b.total;
 if(b.pulse&&b.age>=(b.next??0)){b.seen.clear();b.next=b.age+b.pulse}
 if(k==='cable'&&b.age<.08||k==='pillar'&&b.age<.095||k==='meteor'&&b.life>0||k==='spike'&&b.age<.07)return true;
 if((b.vx||b.vy)&&k!=='gust'&&blocked(p,b.x,b.y)){spark(b.x,b.y-22,'#bdfaff');return false}
 const z=k==='fire'?39+(b.z-39)*Math.max(0,1-b.age/.20)**2:k==='air'||k==='arrow'||k==='thunderWave'?b.z:k==='shardDive'||b.air?b.z*b.life/b.total:k==='jade'?b.z*Math.min(1,b.life*3):32;
 const splash=k==='thunderWave'?14:0;
 const hit=strike(p,b.x,b.y,b.w+splash,b.h+splash,b.dmg,b.push,b.root,b.seen,b.height??(k==='gust'||k==='cyclone'?87:z+19),p.x,z-21,k==='absorb');
 if(hit&&splash)spark(b.x,b.y-23,'#bcffff',b.w+22);
 if(k==='meteor'&&!b.life)spark(b.x,b.y,'#ff9931',b.w);
 if(k==='air'&&!b.life)spark(b.x,b.y,p.role[2],41);
 return b.life>0&&!(hit&&(b.vx||b.vy)&&!['wheel','globe','cyclone','gust'].includes(k));
}

function specials(p,dt){
 const q=opp(p);
 if(p.dash&&p.graze)strike(p,p.x,p.y,27,19,3,40,0,p.graze);
 if(p.element===5){
  rock.tick(p,dt,held.has(keys[p.id][6]),{
   duel:true,zone:{left:camera,width:960,ground:()=>top+Math.random()*(bottom-top)},
   globalHit(){},impact(){},target:()=>abs(q.x-p.x)<380?q:null,
   hit(x,y,w,h,n,push,seen,stone){
    if(w===22&&blocked(p,x,y))return true;
    return strike(p,x,y,w,h,Math.max(1,Math.round(n*.38)),push,stone?.46:0,seen,w===22?48:62);
   }
  });
 }else if(p.element===6){
  MIGHT.tick(p,dt,(a,n,force)=>{
   if(a.kind==='u'&&blocked(p,a.x,a.y)){a.life=0;return false}
   if(a.kind==='j'&&a.age<.042)return false;
   const contact=strike(p,a.x,a.y,a.size,a.size*.62,Math.round(n*.42),force,0,a.seen);
   return contact&&!q.ultimate&&!q.ward&&!q.evade&&!q.rock?.blocking;
  });
  const wave=p.might.wave;
  if(wave&&!wave.spent){
   const front=(wave.age/wave.life*1.65-.16)*960;
   const target=wave.face>0?q.x-camera:camera+960-q.x;
   if(front>=target){
    wave.spent=true;
    strike(p,q.x,q.y,1,1,wave.snap?26:wave.full?20:16,175,0,null,200,q.x-wave.face*960);
   }
  }
 }else if(p.element===2&&p.ultimate){
  p.twin??={x:p.x-42*p.face,y:p.y,step:0};
  const t=p.twin;t.face=Math.sign(q.x-t.x)||1;
  t.x=clip(t.x+clip(q.x-t.face*93-t.x,-160*dt,160*dt),camera+25,camera+935);
  t.y+=clip(q.y-t.y,-84*dt,84*dt);
  if(!p.cloneCd){
   p.cloneCd=1.04;
   const first=shots.length;
   iceCast({...p,x:t.x,y:t.y,face:t.face,z:35},['u','link','air','i'][t.step++%4],4);
   for(const b of shots.slice(first)){b.owner=p;b.dmg=4;b.root=0;b.push=30}
  }
 }else if(p.element===3&&p.ultimate&&!p.cloneCd){
  p.cloneCd=.65;strike(p,p.x,p.y,108,61,5,0);
 }else p.twin=null;
}
function constrain(){
 const [a,b]=fighters;
 for(const p of fighters)p.x=clip(p.x,28,world-28);
 const extra=Math.max(0,abs(a.x-b.x)-820)*Math.sign(a.x-b.x)*.5;
 a.x-=extra;b.x+=extra;
 camera=clip((a.x+b.x)/2-480,0,world-960);
}
function update(dt){
 clock+=dt;hits=[];
 sparks=sparks.filter(s=>(s.age+=dt)<.32);
 for(const p of fighters)prepare(p,dt);
 constrain();
 for(const p of fighters)attack(p);
 // 岩突位移在接触检测前完成，避免按玩家编号先后取坐标。
 for(const p of fighters)if(p.rock?.rush>0)p.x+=p.rock.dir*390*Math.min(dt,p.rock.rush);
 constrain();
 for(const p of fighters){
  if(p.rock?.rush>0)p.x-=p.rock.dir*390*Math.min(dt,p.rock.rush);
  specials(p,dt);
 }
 shots=shots.filter(b=>projectile(b,dt));
 settle();supplies(dt);pressed.clear();
}

function groundArt(){
 if(map==='street')streetBackdrop();
 else if(map==='farm')farmBackdrop();
 else if(map==='bay'){
  bayBackdrop();
  if(hulls.naturalWidth)for(let i=0;i<5;i++)c.drawImage(hulls,0,i%2?590:204,1254,257,i*466-camera*.61,258+Math.sin(i+clock)*3,453,93);
 }else if(bg.naturalWidth)c.drawImage(bg,-camera*.36,0,1480,520);
 const [base,shade,rim,glint]={
  temple:['#374848','#152d36','#a49768','#739182'],
  farm:['#815037','#462938','#e89852','#ce8249'],
  street:['#28304c','#161c35','#61acdc','#5278ac'],
  bay:['#563e42','#271f35','#e2a864','#ab7460']
 }[map];
 c.save();c.translate(-Math.round(camera),0);
 rect(0,310,world,210,shade);rect(0,311,world,3,rim);
 const timber=map==='bay',soil=map==='farm',road=map==='street';
 for(let j=0,y=316;y<521;j++){
  const h=timber?16+j:30+4*j,w=timber?164:92+j*12;
  for(let x=-(j%2)*w/2;x<world;x+=w){
   rect(x,y,w-(soil||road?0:2),h-(road?0:2),base);
   if(!soil&&!road)rect(x+2,y,w-6,2,glint+'99');
   for(let n=0;n<9;n++){
    const a=(Math.sin(x*4+n*76+j)*.5+.5);
    rect(x+Math.floor(a*(w-29)),y+3+(n*13+j)% (h-6),soil?5:8+n*2,2,(n%2?glint:shade)+'66');
   }
   if(timber)for(const dx of [4,w-9])rect(x+dx,y+6,3,3,'#211c2b');
   if(!timber&&!road&&!soil&&j===2){ring(x+w/2,y+18,21,9,rim+'66');drawTrigram(x+w/2,y+18,j)}
  }
  y+=h;
 }
 if(road){
  for(const y of [324,480])rect(0,y,world,3,'#d5bc84');
  for(let i=0;i<world;i+=99)rect(i,401,54,4,'#c5dafa75');
  for(let i=0;i<210;i++)rect(i*193%world,331+i*23%152,6+i%27,2,i%2?'#e8529e45':'#5bc7ff55');
 }else if(timber||soil){
  for(let x=0;x<=world;x+=154){
   rect(x,274,13,44,shade);rect(x+2,276,9,39,base);rect(x,274,13,4,rim);
   if(timber)path([[x+6,287],[x+52,299],[x+83,301],[x+118,297],[x+160,287]],rim,3);
   else for(const y of [284,302]){rect(x,y,154,7,shade);rect(x,y,154,3,rim)}
  }
 }
 const gradient=c.createLinearGradient(0,313,0,520);
 gradient.addColorStop(0,'#08092355');gradient.addColorStop(.48,'#06091a08');gradient.addColorStop(1,'#03072088');
 c.fillStyle=gradient;c.fillRect(0,313,world,207);
 c.restore();
}
function label(str,x,y,color,size=13,align='center'){
 c.textAlign=align;c.font='bold '+size+'px "Microsoft YaHei", sans-serif';c.lineWidth=3;c.strokeStyle='#11182b';
 c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y);
}
const accents=['#76edff','#ffbf77'];
function actor(p){
 const color=accents[p.id];
 ring(p.x,p.y,29,8,'#090e2290',true);ring(p.x,p.y,27,7,color,false,2);
 c.save();
 if(p.evade)c.globalAlpha=.55;
 if(p.hurt)c.filter='brightness(1.9)';
 if(p.ultimate)ring(p.x,p.y,37,11,'#ffeb99',false,2);
 if(p.spin)fireSprite(Math.floor(clock*18)%2,p.x,p.y+6,108,134,p.face<0);
 else p.role[1].draw(c,p,clock);
 c.restore();
 if(p.element===5)rock.art(c,p,clock);
 if(p.root)ring(p.x,p.y-11,25,15,'#c0f1ff',false,3);
 label('P'+(1+p.id),p.x,p.y+19,color,12);
}
function object(o){
 const {x,y,z}=o;
 ring(x,y,14,5,'#070b2280',true);
 if(o.hp!=null){
  if(o.barrel)drawBarrel({...o,y:y-z,ground:!z});
  else{
   rect(x-20,y-z-35,40,35,'#101329');rect(x-17,y-z-32,34,29,'#297c91');rect(x-16,y-z-31,32,5,'#b2fff8');
   rect(x-17,y-z-19,34,4,'#132742');label('+',x,y-z-8,'#fff49d',22);
   rect(x-16,y-z+2,32*o.hp/16,2,'#ffeea2');
  }
 }else if(o.med)drawMed({...o,y:y-z});
 else{
  const v=y-z-10+2*Math.cos(clock*6+x);
  poly([[x,v-10],[x+7,v],[x,v+9],[x-7,v]],'#387ac4');
  poly([[x,v-8],[x+5,v],[x,v+6],[x-5,v]],'#89ffeb');rect(x-2,v-4,3,5,'white');
 }
}
function drawShot(b){
 const {x,y,kind:k}=b;
 if(b.delay>0){
  if(k==='pillar')ring(x,y,b.w,b.h,'#9eeaff',false,2);
  return;
 }
 if(k==='slash'){
  c.beginPath();c.ellipse(x,y-b.owner.z-24,b.w,25,b.dir*.4,b.dir>0?-1.4:1.7,b.dir>0?1.4:4.6);c.strokeStyle=b.owner.role[2];c.lineWidth=4;c.stroke();
 }else if(k==='cable')drawCableSweep(b,b.age/b.total);
 else if(k==='rune'){ring(x,y,22,12,'#19192e',true);ring(x,y,21,11,'#f6deab');drawTrigram(x,y,Math.floor(x/26)%8)}
 else if(k!=='spin')boltArt(b);
}
function draw(){
 c.imageSmoothingEnabled=false;groundArt();
 c.save();c.translate(-Math.round(camera),0);
 const layers=[];
 for(const p of fighters){
  layers.push([p.y,()=>actor(p)]);
  if(p.twin){const t=p.twin;layers.push([t.y,()=>KULA.sprite(c,6,t.x,t.y,87,t.face)])}
 }
 for(const o of [...boxes,...loot])layers.push([o.y,()=>object(o)]);
 for(const b of shots)layers.push([b.y,()=>drawShot(b)]);
 for(const [,paint] of layers.sort((a,b)=>a[0]-b[0])){c.save();paint();c.restore()}
 for(const s of sparks){
  const f=s.age/.32;c.globalAlpha=1-f;
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6;
   rect(s.x+Math.cos(a)*s.r*f,s.y+Math.sin(a)*s.r*f,5,4,i%2?s.color:'#fff');
  }
  c.globalAlpha=1;
 }
 c.restore();
 for(const p of fighters)if(p.might?.wave){
  const wave=p.might.wave;
  if(wave.age>=0)MIGHT.reality(c,p);
  else label(wave.face>0?'▶ ▶ ▶':'◀ ◀ ◀',wave.face>0?80:880,233,'#ff6165',30);
 }
 for(const p of fighters){
  const i=p.id,x=i?582:18,color=accents[i],hp=Math.ceil(p.hp);
  const outer=x+(i?348:12),inner=x+(i?12:348);
  const align=i?'right':'left',opposite=i?'left':'right';
  rect(x,12,360,99,'#0b1026e8');
  label('P'+(i+1)+'  '+gameLocale.t(p.role[0])+'   Lv.'+(rank(p)+1),outer,32,color,15,align);
  // 每条下方单独标注，能量条半格为一次究极的消耗。
  for(const [name,value,limit,y,h,tint,bg] of [
   ['生命',hp,maxHealth(p),39,11,color,'#482938'],
   ['能量',p.xp,120,76,7,'#ffe486','#393346']
  ]){
   const width=Math.round(336*clip(value/limit,0,1));
   rect(x+12,y,336,h,bg);
   rect(i?outer-width:outer,y,width,h,tint);
   label(gameLocale.t(name)+'  '+value+' / '+limit,outer,y+h+17,tint,15,align);
  }
  rect(x+179,75,2,9,'#fffbe4');
  if(p.level===3&&!p.ultimate&&p.xp>=60)label(gameLocale.t('究极就绪'),inner,100,'#ffe486',13,opposite);
  const status=p.ultimate||p.ward||p.root;
  if(status)label((p.ultimate?'★ ':p.ward?'◇ ':'❄ ')+status.toFixed(1),inner,32,'#fff1ad',13,opposite);
 }
 if(message){rect(0,201,960,83,'#090e23cf');label(gameLocale.t(message),480,255,'#ffe79e',34)}
}
  const hudSlots=[0,1].map(i=>{
    const bar=document.createElement('section');bar.className='duel-bar';
    const title=document.createElement('strong'),combo=document.createElement('small'),keys=document.createElement('div');
    title.textContent=i?'玩家二':'玩家一';combo.className='combo-tip';keys.className='duel-keys';
    bar.append(title,combo,keys);id('duel-bars').append(bar);
    const slots=(i?['1','2→1','3','4','5','6']:['J','K→J','L','U','I','O']).map(key=>{
      const cell=document.createElement('span'),cap=document.createElement('b'),name=document.createElement('span'),status=document.createElement('small'),meter=document.createElement('i');
      cell.className='duel-key';cap.textContent=key;cell.append(cap,name,status,meter);keys.append(cell);
      return {name,status,meter};
    });
    return {combo,slots};
  });
  function updateBars(){
    fighters.forEach((p,i)=>{
      const {combo,slots}=hudSlots[i],r=p.element,lv=p.level;
      const tap=r===0||r===3,comboName=tap?(r===3?'八卦符文':lv?'雷鞭':'雷突刺'):r===4?'汲风':r===2?'冰牙':lv===1?'回身点火':'火旋风';
      combo.textContent=gameLocale.t((r===1||r===4)&&!lv?'初进化解锁闪步连招':(tap?(i?'←← / →→ 接 1':'AA / DD 接 J'):(i?'3 接 1':'L 接 J'))+' · '+comboName);
      const names=[r===4&&lv===3?'提膝踢击':r===0&&lv===2?'爪击':'近攻',['斜雷波','空中火弹',lv>=2?'冰息':'冰晶','八方散玉',lv>=3?'斜十字叶刃':lv===2?'三向枫刃':'落叶刃'][r],'闪步',['雷波','火弹',lv>=3?'冰轮':'冰晶','气功波',lv>=2?'双旋风':'双发风梭'][r],['天雷','火场','冰冻','阴阳阵',lv>=3?'穿云三箭':lv===2?'双向枫墙':'风墙'][r],'究极'];
      if(r===5){
        combo.textContent=gameLocale.t((i?'←← / →→ 接 1':'AA / DD 接 J')+' · '+rock.moves.combo[p.ultimate?4:lv]+(lv?'   '+(i?'3 接 1':'L 接 J')+' · '+rock.moves.counter[p.ultimate?4:lv]:''));
        ['j','air','l','shot','field'].forEach((key,n)=>names[n]=rock.moves[key][p.ultimate?4:lv]||'岩脊');
      }
      if(r===6){
        combo.textContent=gameLocale.t((i?'←← / →→ 接 1':'AA / DD 接 J')+' · 破阵拳');
        names[0]=MIGHT.moves.j[p.ultimate?4:lv];names[1]=MIGHT.moves.air;
        names[3]=lv>=3?'空间宝石':MIGHT.moves.shot;names[4]=lv>=3?(p.ultimate?'响指湮灭':'现实宝石'):MIGHT.moves.field;
      }
      if(r===1){names[4]=lv>=3?'天降陨火':lv===2?'火墙':'火场';if(lv===1)names[1]='火场'}
      if(r===2&&lv>=2)names[4]=lv===2?'冰墙':'冰球';
      if(p.cd.combo)combo.textContent+='  '+p.cd.combo.toFixed(1)+'s';
      const order=['j','j','l','u','i'];
      const waits=order.map(key=>p.cd[key]),totals=order.map(key=>p.total[key]);
      waits[1]=Math.max(waits[1],p.jump?(p.airUsed?p.jump:0):p.cd.k);
      slots.forEach(({name,status,meter},k)=>{
        const wait=Math.max(0,waits[k]);let fraction=1-wait/(totals[k]||1);
        let label=wait?wait.toFixed(1)+'s':'就绪';
        if(r===5&&k===2){const s=rock.state(p);fraction=s.armor/100;label=s.broken?'破防':Math.ceil(s.armor)+'%';}
        if(k===4&&(r===4||r===3||r===5)&&!lv){fraction=0;label='未解锁';}
        if(k===5){fraction=lv<3?0:Math.min(1,p.xp/60);label=p.ultimate>0?p.ultimate.toFixed(1)+'s':lv<3?'未解锁':fraction<1?p.xp+'/60':'就绪';if(p.ultimate>0)fraction=p.ultimate/5;}
        const move=gameLocale.t(names[k]),state=gameLocale.t(label);
        if(name.textContent!==move)name.textContent=move;
        if(status.textContent!==state)status.textContent=state;
        meter.style.transform='scaleX('+clip(fraction,0,1).toFixed(2)+')';
      });
    });
  }

if(document.documentElement.lang==='en'){
 document.querySelector('.bay-hint').textContent='Continuous deck · Change lanes to dodge';
 document.querySelector('.center p small').innerHTML='P1　A/D horizontal · W/S depth · K jump<br>J/U attack · L dash · I skill · O ultimate<br>P2　←/→ horizontal · ↑/↓ depth · 2 jump<br>1/4 attack · 3 dash · 5 skill · 6 ultimate<br>Double-tap left/right + attack with Neo, Yangming, Yanheng or Mie Jianguo<br>Yanheng holds L / 3 to guard and counters after evolving<br>Kula, evolved Feiyu and Wandi can attack after a dash';
}
let debt=0;
let last=0;function frame(now){
 const dt=Math.min(.06,(now-last)/1000);last=now;time+=dt;
 if(id('battle').hidden)portraits();
 else{
  debt+=dt;
  while(debt>=1/120){if(playing)update(1/120);debt-=1/120}
  draw();updateBars();
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
