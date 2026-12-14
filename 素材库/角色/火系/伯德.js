'use strict';
window.BIRD = (() => {
const element = 'fire';
const forms = [
  { ...window.NEO.forms[0], name:'绯羽 · 小黄鸡', hint:'J 啄击 · U 火扇 · I 火场' },
  { ...window.NEO.forms[1], name:'绯羽 · 火地行者', size:1.37, hint:'K → J 炙热火场 · L → J 回身点火' },
  { ...window.NEO.forms[2], name:'绯羽 · 火凤凰', size:1.51, hint:'U 斜十字火弹 · I 纵向火墙 · L → J 火焰旋风' },
  { ...window.NEO.forms[3], name:'绯羽 · 火凤精灵', size:1.72, hint:'J 挥扇 · U 斜十字火弹 · I 天降陨火' }
];
const ultimate = { ...window.NEO.ultimate, name:'绯羽 · 炽焰天使', hint:'I 炽焰陨星' };

const width = 128, height = 112, foot = 110;
const directory = document.currentScript.src;
function loadSprite(file, muzzle, fan = null) {
  const image = new Image();
  image.src = new URL(file, directory).href;
  return { image, muzzle, fan };
}

const chick = { muzzle:[80,94] };
const walker = loadSprite('walker.png',[95,63]);
const phoenix = loadSprite('phoenix.png',[81,55]);
const fae = loadSprite('fae.png',[98,44], {
  pivot:[82,50],
  edge:[[76,48],[76,43],[79,39],[82,37],[89,36],[94,38],[98,42],[100,47],[97,51],[85,53],[82,51]]
});
const fanStrike = loadSprite('fae-strike.png',null);
const seraph = loadSprite('seraph.png',[106,40], {
  pivot:[89,49],
  edge:[[82,47],[82,43],[84,37],[88,33],[94,31],[101,31],[106,34],[109,39],[110,45],[107,49],[97,52],[90,50]]
});

function spriteFor(p) {
  return p.ultimate > 0 ? seraph : [chick,walker,phoenix,fae][p.level];
}

function shotOrigin(p) {
  const [x,y] = spriteFor(p).muzzle;
  const scale = forms[p.level].size;
  return {
    x:Math.round(p.x)+(x-width/2)*p.face*scale,
    z:p.y-Math.round(p.y-p.z)+(foot-y)*scale
  };
}

function trace(c, points) {
  c.moveTo(...points[0]);
  for (const [x,y] of points.slice(1)) c.lineTo(x,y);
  c.closePath();
}

function flameTrail(c, x, y, progress, broad) {
  const extent = Math.round((broad?31:21)*progress);
  c.fillStyle = '#d84a29';
  c.beginPath();
  trace(c,[[x-4,y+8],[x+extent*.62,y-9],[x+extent,y-5],[x+extent*.69,y-3],[x+extent*.87,y+1],[x+4,y+10]]);
  c.fill();
  c.fillStyle = '#ff9638';
  c.beginPath();
  trace(c,[[x,y+7],[x+extent*.66,y-6],[x+extent*.85,y-5],[x+extent*.58,y-1],[x+extent*.66,y+1],[x+5,y+8]]);
  c.fill();
  c.fillStyle = '#fff1a3';
  c.fillRect(Math.round(x+extent*.63),y-5,3,2);
  c.fillRect(Math.round(x+extent),y-8,2,2);
}

function paintWalker(c, sprite, step) {
  c.drawImage(sprite.image,0,0,width,87,0,-Math.abs(step),width,87);
  for (const [left,right,direction] of [[0,68,1],[68,width,-1]]) {
    for (let y=87;y<height;y+=2) {
      const stepBlend = Math.min(1,(y-85)/19);
      const shift = Math.round(step*direction*stepBlend*2);
      const lift = Math.round(Math.max(0,step*direction)*stepBlend*2);
      c.drawImage(sprite.image,left,y,right-left,Math.min(2,height-y),
        left+shift,y-Math.abs(step)-lift,right-left,Math.min(2,height-y));
    }
  }
}

function paintPhoenix(c, sprite, beat) {
  // Wing tips travel farther than the shoulders, keeping the head and torso stable.
  for (let x=0;x<width;x+=2) {
    const shoulder = x<63?63:82;
    const spread = Math.abs(x-shoulder);
    const wingLift = Math.round(Math.max(0,spread-8)/3*beat);
    c.drawImage(sprite.image,x,0,2,78,x,wingLift,2,78-wingLift);
    c.drawImage(sprite.image,x,78,2,height-78,x,78,2,height-78);
  }
}

function paintFan(c, sprite, opening, angle) {
  const { pivot, edge } = sprite.fan;
  c.save();
  c.beginPath();
  c.rect(0,0,width,height);
  trace(c,edge);
  c.clip('evenodd');
  c.drawImage(sprite.image,0,0);
  c.restore();

  c.save();
  c.translate(...pivot);
  c.rotate(angle);
  c.scale(opening,.68+opening*.32);
  c.translate(-pivot[0],-pivot[1]);
  c.beginPath();
  trace(c,edge);
  c.clip();
  c.drawImage(sprite.image,0,0);
  c.restore();
}

function draw(c, p, clock) {
  if (p.level===0) {
    window.NEO.draw(c,{...p,element},clock);
    return;
  }

  const sprite = spriteFor(p);
  if (!sprite.image.complete || sprite.image.naturalWidth!==width || sprite.image.naturalHeight!==height) return;
  const active = p.anim>0;
  const shot = active && p.pose==='u';
  const strike = active && (p.pose==='j' || p.pose==='punch' || p.pose==='air' || p.pose==='thrust');
  const strikeTime = p.pose==='punch'?.28:p.pose==='thrust'?.29:p.pose==='air'?.27:.20;
  const phase = active ? Math.max(0,1-p.anim/(shot?.25:strikeTime)) : 1;
  const impact = strike ? Math.sin(Math.PI*phase) : 0;
  const walking = p.moving && !p.flying && p.z<10;
  const step = walking ? Math.round(Math.sin(clock*19)*2) : 0;
  const hover = p.flying ? Math.round(Math.sin(clock*10)*2) : 0;
  const scale = forms[p.level].size;

  c.save();
  c.imageSmoothingEnabled = false;
  c.translate(Math.round(p.x),Math.round(p.y-p.z));
  c.scale(scale*p.face,scale);
  if (p.blink>0 && Math.floor(clock*25)%2===0) c.globalAlpha*=.62;
  c.translate(-width/2,-foot+(shot?0:hover));

  if(sprite===fae&&active&&p.pose==='punch'&&fanStrike.image.naturalWidth===width*2&&fanStrike.image.naturalHeight===height){
    const frame=phase<.28?0:1;
    if(phase<.82)c.drawImage(fanStrike.image,frame*width,0,width,height,0,0,width,height);
    else c.drawImage(sprite.image,0,0);
    c.restore();
    return;
  }
  if (strike) c.translate(Math.round(impact*8),Math.round(impact*2));
  if (sprite.fan && strike) {
    const folded = .82*Math.sin(Math.PI*Math.min(phase*1.35,1));
    paintFan(c,sprite,1-folded,-.92*impact);
    if (phase>.26 && phase<.67) {
      const [x,y] = sprite.fan.pivot;
      flameTrail(c,x+2,y+6,impact,false);
    }
  } else if (sprite.fan && shot) {
    const followThrough = Math.sin(Math.PI*phase);
    paintFan(c,sprite,1-.46*followThrough,-.34*followThrough);
    if (phase<.45) flameTrail(c,...sprite.muzzle,1-phase,true);
  } else if (sprite===phoenix) {
    paintPhoenix(c,sprite,Math.sin(clock*(strike?22:12)));
  } else if (sprite===walker && walking) {
    paintWalker(c,sprite,step);
  } else {
    c.translate(0,-Math.abs(step));
    c.drawImage(sprite.image,0,0);
  }
  c.restore();
}

return { forms, ultimate, draw, shotOrigin };
})();
