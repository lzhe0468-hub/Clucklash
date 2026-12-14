'use strict';
(() => {
const might=window.MIGHT,strong=()=>character===might;
const rock=window.YANHENG,earth=()=>character===rock,touchGuard=new Set();
const cast={
  force:{model:might,name:'灭建国',element:'力',shot:'拳压炮',air:'坠星肘',field:'震界崩拳',thrust:'破阵拳',ultimate:'星铠战皇',color:'#c277ff',light:'#ffe3ff',description:'近身积攒拳劲，超进化用现实宝石横扫全场。究极后按 I 发动响指湮灭。'},
  earth:{model:rock,name:'岩恒',element:'土',shot:'飞岩',air:'坠石',field:'岩脊',thrust:'岩突',ultimate:'太古岩皇',color:'#efac54',light:'#fff2b1',description:'重甲近战。按住 L 格挡正面伤害，命中前 0.22 秒格挡积攒岩印。三印强化 I，进化后格挡接 J 反震。'},
  wind:{model:window.WANDI,name:'万迪',element:'风',shot:'双发风梭',air:'落叶刃',field:'风墙',thrust:'汲风',ultimate:'华风使者',color:'#79dfab',light:'#dcffd1',description:'借风穿林的蝶翼仙子。远处用旋风压阵，近处闪步汲取敌人的生命化为进化能量。'},
  yin:{model:window.YANGMING,name:'阳明',element:'阴阳',shot:'弧形气功波',field:'阴阳阵',air:'八方散玉',thrust:'八卦符文',ultimate:'天道仙师',color:'#cdc1a1',light:'#fff8e4',
    description:'灵鹤踏阵护身，八卦封住尸群。化为天道仙师后，以悬空黑洞汲取生命。'},
  ice:{model:window.KULA,name:'库拉',element:'冰',shot:'冰晶',field:'冰冻',air:'空中冰晶',thrust:'冰霜突刺',ultimate:'镜冰双子',color:'#9cdfff',light:'#f0ffff',
    description:'库拉（Kula）用冰晶和冰刺近身作战。进化为冰焰鹰后，冰墙能挡住飞来的投掷物。'},
  neo:{model:window.NEO,name:'尼奥',element:'雷',shot:'雷波',field:'十字天雷',air:'斜雷波',thrust:'雷突刺',ultimate:'雷霆降临',color:'#8df4ff',light:'#e9faff',
    description:'带电纹小鸡尼奥从养鸡场出发，追查尸潮的源头，进化成雷震子。'},
  bird:{model:window.BIRD,name:'绯羽',element:'火',shot:'火扇',field:'火场',air:'俯冲火波',thrust:'烈焰突刺',ultimate:'烈焰降临',color:'#ff813a',light:'#fff0ab',
    description:'带绯羽从养鸡场出发。闪步后接 J，火地行者会回身点火，火凤凰则化作旋风冲过尸群。'}
};
let selected='neo', hero=cast.neo, character=hero.model, finalLevel=character.forms.length-1;
const windy=()=>selected==='wind';
const yin=()=>selected==='yin';
const icy=()=>selected==='ice';
const fiery=()=>selected==='bird';
const canvas=document.querySelector('canvas');
let ctx=canvas.getContext('2d');
const ids=['hud','form','hp','xp','progress','wave','boss','boss-name','boss-hp','layer','state','eyebrow','description','play','restart','notice','audio','pause','character-select','select-return','stage','main-menu','solo','menu-return','controls',
  'duo','endless','endless-duo','partner-health','partner-form','partner-hp','partner-xp','partner-progress','selection-card','selection-portrait','selection-name','selection-play'];
const ui=Object.fromEntries(ids.map(id=>[id,document.getElementById(id)]));
const buttons=[...document.querySelectorAll('[data-action]')];
const characterButtons=[...document.querySelectorAll('[data-character]')];
const W=960, H=520, top=325, bottom=476, edge=34, tick=1/120;
const boltLife=.76, jumpDuration=.72, doubleTapWindow=.28, thrustWindow=.38;
const lanternFlash={first:3.8,interval:6.4,warning:1.12,lock:.95,rx:155,ry:50,color:'#e8bf95'};
canvas.width=W/2; canvas.height=H/2;
const moveKeys={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
const actionKeys={KeyJ:'j',KeyK:'k',KeyL:'l',KeyU:'u',KeyI:'i',KeyO:'o',Space:'fly'};
const ranged=window.RANGED_ZOMBIES;
const kinds={
  walker:{hp:37,xp:[1,2],speed:60,size:1.38,delay:.77,power:10},
  racer:{hp:34,xp:[2,3],speed:100,size:1.27,delay:.48,power:11},
  guard:{hp:76,xp:[3,4],speed:51,size:1.65,delay:1,power:15},
  drowned:{hp:88,xp:[3,6],speed:83,size:1.51,delay:.65,power:19},
  farmer:{hp:138,xp:[10,11],speed:45,size:2.0,delay:1,power:15,name:'农夫僵尸'},
  officer:{hp:185,xp:[13,15],speed:68,size:2.15,delay:.8,power:18,name:'交警僵尸'},
  cart:{hp:235,xp:[16,18],speed:62,size:2.35,delay:.9,power:21,name:'推车僵尸'},
  kraken:{hp:410,xp:[22,28],speed:50,size:2.65,delay:1,power:28,name:'八爪海怪'},
  jaw:{hp:300,xp:[20,23],speed:54,size:2.85,delay:1.06,power:25,name:'铁颚僵尸'},
  lantern:{hp:545,xp:[30,38],speed:44,size:3.1,delay:1.03,power:32,name:'巨型灯塔母体'}
};
for(const [key,profile] of Object.entries(ranged.profiles)){
  kinds[key]={...profile,size:1.43,ranged:true};
}
const waves=[
  {name:'鸡圈农场',health:0,
   story:'鸡舍顶上炸开一道白光。小鸡们的翅膀第一次亮起雷纹与火纹。围栏外响起了抓挠声……沿农场小道突围！',
   segments:[
    {name:'鸡舍外道',enemies:['walker', 'walker']},
    {name:'围网转角',enemies:['walker', 'walker', 'walker']},
    {name:'饲料仓',enemies:['walker', 'pitchfork']},
    {name:'集蛋棚',enemies:['walker', 'pitchfork', 'racer']},
    {name:'农场大门',enemies:['farmer', 'walker']}
   ]},
  {name:'城市道路',health:29,
   story:'追查街上的尸潮，运货车留下通往菜场的线索。',
   segments:[
    {name:'街口',enemies:['walker', 'racer']},
    {name:'公交站',enemies:['racer', 'walker', 'signal']},
    {name:'人行天桥',enemies:['guard', 'walker']},
    {name:'警戒线',enemies:['guard', 'racer', 'signal']},
    {name:'交警岗亭',enemies:['officer', 'racer']}
   ]},
  {name:'超市菜场',health:35,
   story:'菜场的货单指向码头，推车僵尸堵住了出口。',
   segments:[
    {name:'卸货口',enemies:['walker', 'guard']},
    {name:'蔬果摊',enemies:['racer', 'racer', 'guard']},
    {name:'雨棚街',enemies:['walker', 'produce', 'guard']},
    {name:'冷库外巷',enemies:['guard', 'racer', 'produce', 'racer']},
    {name:'市场出口',enemies:['cart', 'walker']}
   ]},
  {name:'货运码头',health:42,
   story:'货单记着最后一批解药的去向：孤岛灯塔。夺回码头的渡船，出海寻找解药源。',
   segments:[
    {name:'货运围栏',enemies:['guard', 'walker', 'racer']},
    {name:'堆箱场',enemies:['racer', 'rivet', 'racer']},
    {name:'龙门吊',enemies:['guard', 'guard', 'walker']},
    {name:'装卸区',enemies:['racer', 'guard', 'rivet', 'racer']},
    {name:'登船口',enemies:['jaw', 'racer']}
   ]},
  {name:'风浪海战',health:49,
   story:'水溺尸爬上渡船，守住甲板，驶向孤岛。',
   segments:[
    {name:'船尾',enemies:['drowned', 'drowned']},
    {name:'后甲板',enemies:['drowned', 'brine', 'drowned']},
    {name:'货舱外',enemies:['drowned', 'drowned', 'racer']},
    {name:'船舷',enemies:['drowned', 'brine', 'drowned', 'drowned']},
    {name:'船首',enemies:['kraken', 'drowned']}
   ]},
  {name:'孤岛电厂灯塔',health:58,
   story:'巨型灯塔母体从电厂向外扩散感染，打倒它并重启电厂。',
   segments:[
    {name:'外墙',enemies:['coil', 'guard', 'drowned']},
    {name:'输电廊',enemies:['guard', 'drowned', 'guard']},
    {name:'锅炉房',enemies:['guard', 'racer', 'guard', 'drowned']},
    {name:'变电站',enemies:['racer', 'guard', 'coil', 'guard']},
    {name:'灯塔基座',enemies:['lantern', 'guard', 'drowned']}
   ]}
];
const segmentsPerChapter=5, spacing=635, firstFight=810, gateOffset=190;
const encounter=()=>waves[stage].segments[segment];
const expandedRosters=new Map();
for(const {segments} of waves){
  for(const segmentData of segments){
    const grunts=segmentData.enemies.filter(key=>!kinds[key].name);
    const bosses=segmentData.enemies.filter(key=>kinds[key].name);
    const expand=count=>Array.from({length:count},()=>grunts).flat().concat(bosses);
    expandedRosters.set(segmentData,[expand(3),expand(9)]);
  }
}
const roster=()=>expandedRosters.get(encounter())[partner?1:0];
const roadEnd=firstFight+(waves.length*segmentsPerChapter-1)*spacing+gateOffset;
const fightX=()=>firstFight+(stage*segmentsPerChapter+segment)*spacing;
const gateX=()=>fightX()+gateOffset;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const primaryKeys=new Set(), secondaryKeys=new Set(), pads=new Map(), touchAttack=new Set();
let keyboard=primaryKeys;
const secondaryBindings={
  ArrowUp:'KeyW',ArrowLeft:'KeyA',ArrowDown:'KeyS',ArrowRight:'KeyD',
  Digit1:'KeyJ',Digit2:'KeyK',Digit3:'KeyL',Digit4:'KeyU',Digit5:'KeyI',Digit6:'KeyO',Digit0:'Space',
  Numpad1:'KeyJ',Numpad2:'KeyK',Numpad3:'KeyL',Numpad4:'KeyU',Numpad5:'KeyI',Numpad6:'KeyO',Numpad0:'Space'
};
const secondaryAttackKeys=new Set();
const rangedSpeed=2;
const enemyAttackScale=2;
let coop=false, endless=false, endlessRound=1, partner=null, partnerKey='bird';
const players=()=>partner?[p,partner]:[p];
function withPartner(action){
  if(!partner)return;
  const primary=[p,selected,hero,character,finalLevel,keyboard,lastDirection,lastTap,thrustDirection,thrustUntil];
  p=partner;
  selected=partnerKey;hero=cast[selected];character=hero.model;finalLevel=character.forms.length-1;
  keyboard=secondaryKeys;
  [lastDirection,lastTap,thrustDirection,thrustUntil]=partner.taps;
  try{action();}
  finally{
    partner.taps=[lastDirection,lastTap,thrustDirection,thrustUntil];
    [p,selected,hero,character,finalLevel,keyboard,lastDirection,lastTap,thrustDirection,thrustUntil]=primary;
  }
}
function nearestPlayer(x,y){
  return partner&&Math.hypot(partner.x-x,(partner.y-y)*1.4)<Math.hypot(p.x-x,(p.y-y)*1.4)?partner:p;
}
let lastDirection=0, lastTap=-Infinity, thrustDirection=0, thrustUntil=-Infinity;
let mode='title', p, mobs=[], coins=[], projectiles=[], enemyShots=[], effects=[], specks=[], stage=0, segment=0, spawnIndex=0, spawnIn=0, nextWave=-1;
let clock=0, clockUI=0, elapsed=0, last=0, lag=0, kills=0, transformCount=0, hudKey='', shake=0, flash=0, noticeEnd=0;
const medicalRestore=50;
const ultimateEnergyCost=60;
let supplyCrates=[];
let camera=0, route='travel', hitstop=0;
let audio, muted=true;
const musicVolume=0.35, chapterFadeSeconds=1.2;
const homeMusic=document.getElementById('home-bgm');
homeMusic.volume=musicVolume;
let chapterMusic=null;
const fadingChapterTracks=new Set();
function syncMusic(){
  if(mode==='title'&&!muted){
    homeMusic.play().catch(()=>{});
  }else{
    homeMusic.pause();
  }

  const leavingAdventure=mode==='title'||mode==='select'||mode==='dead';
  if(muted||leavingAdventure){
    for(const track of fadingChapterTracks)track.pause();
    fadingChapterTracks.clear();
  }
  if(muted||mode!=='run'){
    chapterMusic?.pause();
    if(leavingAdventure)chapterMusic=null;
    return;
  }
  if(route==='clear'&&segment===segmentsPerChapter-1)return;
  if(!chapterMusic){
    chapterMusic=new Audio('音乐/第'+(stage+1)+'章主题.m4a');
    chapterMusic.loop=true;
    chapterMusic.volume=0;
  }
  chapterMusic.play().catch(()=>{});
}
function fadeOutChapterMusic(){
  if(!chapterMusic)return;
  fadingChapterTracks.add(chapterMusic);
  chapterMusic=null;
}
function updateChapterMusic(dt){
  const step=musicVolume*dt/chapterFadeSeconds;
  if(chapterMusic&&!chapterMusic.paused){
    chapterMusic.volume=Math.min(musicVolume,chapterMusic.volume+step);
  }
  for(const track of fadingChapterTracks){
    track.volume=Math.max(0,track.volume-step);
    if(track.volume===0){
      track.pause();
      fadingChapterTracks.delete(track);
    }
  }
}
const buildPlayer=()=>({x:258,y:414,z:0,jump:0,airUsed:false,thrust:0,thrustFace:1,face:1,level:0,xp:0,hp:character.forms[0].hp,flying:false,blink:0,ultSafe:0,ultimate:0,flashLock:0,cd:Object.fromEntries(['j','k','u','i'].map(k=>[k,0])),moving:false,anim:0,pose:'',dash:0,shoot:0,combo:0,comboLeft:0,dx:1,dy:0,dashHit:new Set()});
const config=()=>character.forms[p.level];
const power=()=>p.ultimate>0?character.ultimate.power:config().power;
const active=()=>mode==='run';
const controlsLocked=()=>p.flashLock>0;
const dashComboReady=()=>!(windy()&&p.windDrainUntil>clock)&&(icy()||(fiery()||windy())&&p.level>=1)&&clock<(p.fireDash?.until??0);
function announce(text,seconds=2.5){
  ui.notice.textContent=text;ui.notice.hidden=false;noticeEnd=clockUI+seconds;
}
function beep(hz, end, duration=.17, volume=.045, shape='triangle'){
  if(!audio||muted||audio.state!=='running')return;
  const when=audio.currentTime, osc=audio.createOscillator(), gain=audio.createGain();
  osc.type=shape; osc.frequency.setValueAtTime(hz,when); osc.frequency.exponentialRampToValueAtTime(end,when+duration);
  gain.gain.setValueAtTime(.0001,when); gain.gain.linearRampToValueAtTime(volume,when+.018); gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
  osc.connect(gain).connect(audio.destination);osc.start(when);osc.stop(when+duration+.015);
}
function unlock(){
  if(muted)return;
  try {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    audio??=new Audio();
    audio.resume().catch(()=>{});
  }catch{}
}
function clearInput(){
  touchGuard.clear();for(const actor of players())if(actor?.rock)actor.rock.blocking=false;
  primaryKeys.clear();secondaryKeys.clear();secondaryAttackKeys.clear();pads.clear();touchAttack.clear();
  if(partner){partner.fireDash=null;partner.taps=[0,-Infinity,0,-Infinity];}
  if(p)p.fireDash=null;
  lastDirection=thrustDirection=0;
  lastTap=thrustUntil=-Infinity;
}
function tapDirection(direction){
  const face=direction==='left'?-1:direction==='right'?1:0;
  if(!face)return;
  if(p.thrust<=0)p.face=face;
  if(fiery()||icy()||windy())return;
  if(lastDirection===face&&clock-lastTap<=doubleTapWindow){
    thrustDirection=face;thrustUntil=clock+thrustWindow;
    lastDirection=0;lastTap=-Infinity;
    return;
  }
  if(thrustDirection!==face)thrustUntil=-Infinity;
  lastDirection=face;lastTap=clock;
}
const seaPlatforms=window.CHAPTER_MAPS.seaPlatforms(firstFight+4*segmentsPerChapter*spacing,spacing,gateOffset);
const seaDeckBounds=()=>seaPlatforms[Math.min(segment,seaPlatforms.length-1)];
const onSeaPlatform=(x,y)=>seaPlatforms.some(deck=>x>=deck.x1&&x<=deck.x2&&y>=deck.y1&&y<=deck.y2);
const picker=ui['character-select'],duetCards=[...picker.querySelectorAll('.duet-card')];
const turnLabel=document.getElementById('duet-turn'),pickTitle=picker.querySelector('h2');
const duetNames={force:'Mie Jianguo',neo:'Neo',bird:'Feiyu',ice:'Kula',wind:'Wandi',earth:'Yanhen',yin:'Yangming'};
const shadowScale={force:.84,neo:.89,bird:1,ice:1.38,wind:1.05,earth:.92,yin:1.04};
let seats=['neo','bird'],seat=0;
duetCards.forEach((card,i)=>{
  card.innerHTML='<canvas width="240" height="202" aria-hidden="true"></canvas><strong></strong><span lang="en"></span>';
  card.onclick=()=>{seat=i;renderSeats();};
});
function renderSeats(){
  duetCards.forEach((card,i)=>{
    const key=seats[i],choice=cast[key];
    card.style.setProperty('--tint',choice.color);
    card.setAttribute('aria-pressed',String(seat===i));
    card.querySelector('strong').textContent=choice.name;
    card.querySelector('[lang=en]').textContent=duetNames[key];
    card.setAttribute('aria-label','玩家'+(i?'二':'一')+'，'+choice.name+'，点击换角');
  });
  for(const tile of characterButtons){
    const key=tile.dataset.character,owner=seats.indexOf(key);
    tile.disabled=!cast[key];
    tile.setAttribute('aria-pressed',String(owner===seat));
    if(owner<0)delete tile.dataset.owner;else tile.dataset.owner='P'+(owner+1);
    tile.title=cast[key]?(owner>=0&&owner!==seat?'交换双方角色':cast[key].name):'待开放';
  }
  turnLabel.textContent='为玩家'+(seat?'二':'一')+'选择角色';
  turnLabel.style.setProperty('--side',seat?'#ffb56e':'#81e7ff');
  const confirm=ui['selection-play'];
  confirm.dataset.characterKey=seats[0];confirm.disabled=false;
  confirm.textContent=endless?'挑战无尽':'一起出战';
}
function drawSeats(){
  duetCards.forEach((card,i)=>{
    const c=card.querySelector('canvas').getContext('2d'),choice=cast[seats[i]];
    const face=i?-1:1,scale=shadowScale[seats[i]];
    c.clearRect(0,0,240,202);c.save();c.imageSmoothingEnabled=false;
    c.translate(120-face*13,184);c.scale(scale,scale);
    choice.model.draw(c,{x:0,y:0,z:0,level:3,ultimate:1,face,anim:0,jump:0,silhouette:true},0);
    c.restore();
    c.save();c.globalCompositeOperation='source-in';c.fillStyle='#080e1bf2';c.fillRect(0,0,240,202);c.restore();
    c.save();c.translate(120+face*24,196);c.scale(1.68,1.68);
    choice.model.draw(c,{x:0,y:0,z:0,level:0,ultimate:0,anim:0,face,jump:0},reduce?0:clockUI);
    c.restore();
  });
}
function previewCharacter(button){
  const key=button.dataset.character,choice=cast[key];
  if(coop){
    if(!choice)return;
    if(seats[1-seat]===key)seats.reverse();
    else seats[seat]=key;
    if(seat===0)seat=1;
    renderSeats();return;
  }
  for(const tile of characterButtons)tile.setAttribute('aria-pressed',String(tile===button));
  ui['selection-card'].style.setProperty('--accent',button.style.getPropertyValue('--accent'));
  ui['selection-name'].textContent=choice?.name??button.dataset.element+'属性';
  ui['selection-portrait'].hidden=!choice;
  if(choice)drawSelectionChick(choice);
  const confirm=ui['selection-play'];
  confirm.dataset.characterKey=key;confirm.disabled=!choice;
  confirm.textContent=choice?'以'+choice.name+'出战':'尚未开放';
}
function openSelection(){
  setMode('select');
  const title=coop?(endless?'无尽双人':'双人冒险'):'选择出战角色';
  picker.setAttribute('aria-label',title);pickTitle.textContent=title;
  picker.classList.toggle('duet',coop);
  for(const card of duetCards)card.hidden=!coop;
  ui['selection-card'].hidden=coop;turnLabel.hidden=!coop;
  const center=picker.querySelector('.honeycomb').parentElement;
  (coop?center:ui['selection-card']).append(ui['selection-play']);
  const tile=characterButtons.find(button=>button.dataset.character===selected);
  if(coop){
    seat=0;seats=[selected,selected===partnerKey?(selected==='neo'?'bird':'neo'):partnerKey];
    renderSeats();
  }else{
    for(const item of characterButtons){item.disabled=false;delete item.dataset.owner;item.removeAttribute('title');}
    previewCharacter(tile);
  }
  tile.focus({preventScroll:true});
}
function setMode(next){
  mode=next;
  syncMusic();
  const front=next==='title'||next==='select';
  ui.stage.dataset.mode=next;
  ui['main-menu'].hidden=next!=='title';
  ui['character-select'].hidden=next!=='select';
  ui.controls.hidden=front;
  ui.controls.querySelector('.legend').hidden=strong();
  ui.controls.querySelector('#might-help').hidden=!strong();
  ui.hud.hidden=front;
  ui.hud.dataset.coop=String(!front&&Boolean(partner));
  ui['partner-health'].hidden=front||!partner;
  ui.layer.hidden=front||next==='run';
  ui.pause.disabled=next!=='run'&&next!=='pause';
  ui.pause.textContent=next==='pause'?'继续':'暂停';
  ui.restart.hidden=next!=='pause';
  ui['select-return'].hidden=front||next==='run';
  ui.notice.hidden=true;
  if(front||next==='run')return;
  if(next==='chapter'){
    ui.eyebrow.textContent=endless?'无尽 · 第 '+endlessRound+' 轮 · 第 '+(stage+1)+' 章':stage===0?'第一章 · 序幕':'冒险 · 第 '+(stage+1)+' 章';
    ui.state.textContent=waves[stage].name;
    const chapterStory=endless&&endlessRound>1&&stage===0?'新一轮尸潮袭来。保留当前形态、生命和能量继续守卫农场。':waves[stage].story;
    ui.description.textContent=chapterStory+(stage===4?' 浮桥有三处断口。沿相邻桥段重叠的走位带，用 K 跳过去，玩家 2 用 2。落水即败。':'');
    ui.play.textContent=stage===0?'从农场出发':'进入本章';
    ui.play.focus({preventScroll:true});
    return;
  }
  const info=next==='pause'?
    ['战斗暂停','街区暂停','准备好后继续。','继续战斗']:
    next==='won'?
    ['尸潮平息',hero.name+'点亮了灯塔','母体倒下后，孤岛电厂恢复供电，灯塔把解药散入海雾，病毒终于被清除。用时 '+Math.ceil(elapsed)+' 秒，击退 '+kills+' 只敌人，发动 '+transformCount+' 次究极进化。','再打一局']:
    endless?[coop?'无尽双人结束':'无尽模式结束',coop?(players().some(player=>player.drowned)?'有队员落水':'有队员倒下'):hero.name+(p.drowned?'落入了海中':'倒下了'),'到达第 '+endlessRound+' 轮 · '+waves[stage].name+' · 第 '+(segment+1)+' 段 · 击退 '+kills+' 只敌人。','再挑战一次']:
    ['战斗结束',partner?'双人冒险结束':hero.name+(p.drowned?'落入了海中':'倒下了'),'到达第 '+(stage+1)+' / '+waves.length+' 区 · 收集 '+p.xp+' 点进化能量。'+(players().some(player=>player.drowned)?'留意甲板黄线，沿长边闪步更安全。':'用 L 闪避红色预警，再回身反击。'),'重新挑战'];
  [ui.eyebrow.textContent,ui.state.textContent,ui.description.textContent,ui.play.textContent]=info;
  ui.play.focus({preventScroll:true});
}
function start(){
  unlock();clearInput();
  chapterMusic?.pause();
  chapterMusic=null;
  supplyCrates=[];endlessRound=1;
  p=buildPlayer(); mobs=[];coins=[];projectiles=[];enemyShots=[];effects=[];specks=[];
  partner=null;
  if(coop){
    partnerKey=seats[1];
    partner={taps:[0,-Infinity,0,-Infinity]};
    const taps=partner.taps;
    withPartner(()=>Object.assign(partner,buildPlayer(),{x:220,y:448,taps}));
  }
  stage=segment=spawnIndex=kills=transformCount=elapsed=shake=flash=camera=hitstop=0;
  route='travel';
  spawnIn=0;nextWave=-1;hudKey='';
  setMode('chapter');
  hud();
}
function togglePause(){
  if(active()){clearInput();setMode('pause');}
  else if(mode==='pause'){unlock();setMode('run');}
}
function play(){if(mode==='chapter'){setMode('run');announce(stage===4?'海战 · 当心甲板边缘':'向右前进 →',2);}else if(mode==='pause')togglePause();else if(mode!=='run')start();}
function span(key,text){text=gameLocale.t(text);if(ui[key].textContent!==text)ui[key].textContent=text;}
function playerStatus(player,model,prefix,label,ultimateKey){
  const current=model.forms[player.level], next=model.forms[player.level+1];
  span(prefix+'form',label+(player.ultimate>0?model.ultimate.name+' · '+Math.ceil(player.ultimate)+' 秒':current.name+' · '+current.stage));
  span(prefix+'progress',next?'生命 '+Math.ceil(player.hp)+' / '+current.hp+'　能量 '+player.xp+' / '+next.xp:'生命 '+Math.ceil(player.hp)+' / '+current.hp+'　能量 '+player.xp+' / '+ultimateEnergyCost+'　'+(player.ultimate>0?'究极进化中':player.xp>=ultimateEnergyCost?ultimateKey+' 究极就绪':'能量不足'));
  const meter=ui[prefix+'hp'].parentElement;
  let badge=meter.parentElement.querySelector('.rock-status');
  if(model===rock){
    if(!badge){badge=document.createElement('div');badge.className='rock-status';meter.after(badge);}
    const txt=gameLocale.t(rock.status(player));
    if(badge.textContent!==txt)badge.textContent=txt;
  }else badge?.remove();
  ui[prefix+'hp'].style.transform='scaleX('+clamp(player.hp/current.hp,0,1)+')';
  const xp=next?(player.xp-current.xp)/(next.xp-current.xp):player.xp/ultimateEnergyCost;
  ui[prefix+'xp'].style.transform='scaleX('+clamp(xp,0,1)+')';
}
function hud(){
  playerStatus(p,character,'',partner?'P1 · ':'','O');
  if(partner)playerStatus(partner,cast[partnerKey].model,'partner-','P2 · ','6');
  const boss=mobs.find(m=>m.kind.name);
  const cooldown=Object.values(p.cd).map(value=>Math.ceil(value));
  const key=[p.hp,p.xp,p.level,endlessRound,stage,segment,route,p.rock?.blocking,p.rock?.broken>0,boss?.hp,boss?.attack?.kind,boss?.attack?.name,boss?.controlled,Math.ceil((boss?.recovery||0)*10),controlsLocked(),p.flying,p.jump>0,p.airUsed,dashComboReady(),thrustDirection&&clock<thrustUntil,Math.ceil(p.ultimate),...cooldown].join('/');
  if(key===hudKey)return;
  hudKey=key;
  span('wave',(endless?'无尽 '+endlessRound+' 轮 · ':'')+(stage+1)+' / '+waves.length+' · '+waves[stage].name+' · 第 '+(segment+1)+'/5 段　'+(route==='fight'?'交战中':'向右前进 →'));
  const jLabel=p.jump>0?(fiery()&&p.level===1?'炙热火场':icy()&&p.level>=2?'冰霜吐息':windy()&&p.level>=2?(p.level===2?'三向枫刃':'斜十字叶刃'):hero.air):
    dashComboReady()?(windy()?'汲风':icy()?'冰霜突刺':p.level===1?'回身点火':'火焰旋风'):
    thrustDirection&&clock<thrustUntil?(hero===cast.neo&&p.level>0?'雷鞭':hero.thrust):p.level===0?'连击':p.level===finalLevel?(windy()?'提膝踢击':fiery()&&p.ultimate<=0?'挥扇击':'拳击'):hero===cast.neo&&p.level===2?'爪击':'啄击';
  const kLabel='跳跃';
  const ultimateLabel=fiery()?character.ultimate.name.split(' · ')[1]:'究极';
  const shotLabel=strong()&&p.level>=3?'空间宝石':windy()?(p.level>=2?'双旋风':'双发风梭'):icy()&&p.level===3?'回旋冰轮':fiery()&&p.level>=2?'斜十字火弹':hero.shot;
  const fieldLabel=strong()&&p.level>=3?(p.ultimate>0?'响指湮灭':'现实宝石'):windy()&&p.level===2?'双向枫墙':windy()&&p.level>=3?'穿云三箭':icy()?['冰冻','霜域','冰墙','滚动冰球'][p.level]:fiery()&&p.level>=2?(p.level===2?'火墙':p.ultimate>0?'炽焰陨星':'天降陨火'):hero.field;
  for(const [action,label] of [['j',jLabel],['k',kLabel],['u',shotLabel],['i',fieldLabel],['o',ultimateLabel],['fly',strong()?'未解锁':p.level===2?'持续飞行':'起降']]){
    const button=buttons.find(entry=>entry.dataset.action===action);
    const slot=action==='j'?(p.jump?'air':p.rock?.blocking&&p.level?'counter':clock<thrustUntil?'combo':'j'):action==='u'?'shot':action==='i'?'field':action;
    button.lastChild.nodeValue=strong()&&action==='j'?(slot==='j'?might.moves.j[p.ultimate?4:p.level]:might.moves[slot]):earth()&&rock.moves[slot]?rock.moves[slot][p.ultimate>0?4:p.level]||'未解锁':label;
  }
  ui.boss.hidden=!boss;
  if(boss){
    const status=controlsLocked()?' · 闪光锁定':boss.attack?.kind==='flash'?' · 离开闪光范围':
      boss.attack?.kind==='signature'?' · '+boss.attack.name:'';
    const state=boss.controlled?' · 受控':boss.recovery>0?' · 免控 '+(Math.ceil(boss.recovery*10)/10).toFixed(1)+'s':'';
    span('boss-name',boss.kind.name+status+state);
    ui['boss-hp'].style.transform='scaleX('+clamp(boss.hp/boss.maxHp,0,1)+')';
  }
  for(const button of buttons){
    const action=button.dataset.action;
    const locked=action==='l'&&p.rock?.broken>0||action==='i'&&(yin()||windy()||earth())&&p.level===0||action==='o'&&p.level<finalLevel || action==='fly'&&(p.level!==finalLevel||earth()||strong());
    const jReady=action==='j'&&(p.jump>0&&!p.airUsed||p.jump===0&&(dashComboReady()||clock<thrustUntil));
    const busy=action==='k'&&p.jump>0||action==='j'&&p.jump>0&&p.airUsed||!jReady&&p.cd[action]>0;
    button.dataset.busy=String(controlsLocked()||locked||busy||action==='o'&&(p.ultimate>0||p.xp<ultimateEnergyCost));
    button.setAttribute('aria-label',action==='o'?'O '+character.ultimate.name+(locked?'，超进化后解锁':'，消耗 '+ultimateEnergyCost+' 点能量'):button.textContent.trim());
  }
}
function input(){
  const held=new Set([...keyboard].map(key=>moveKeys[key]));
  if(keyboard===primaryKeys)for(const direction of pads.values())held.add(direction);
  const x=Number(held.has('right'))-Number(held.has('left'));
  const y=Number(held.has('down'))-Number(held.has('up'));
  const magnitude=Math.hypot(x,y)||1;
  return {x:x/magnitude,y:y/magnitude};
}
function electricSparks(x,y,count,speed){
  if(reduce)return;
  for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI,v=speed*(.35+Math.random()*.65),life=.18+Math.random()*.27;
    specks.push({x,y,vx:Math.cos(angle)*v,vy:-Math.sin(angle)*v,life,total:life,
      color:['#ffffff','#9cefff','#ffde79'][i%3],size:i%4===0?4:2});
  }
}
function particles(x,y,color,n=10,spread=135){
  if(reduce)return;
  for(let i=0;i<n;i++){
    const a=Math.random()*Math.PI*2,v=spread*(.32+Math.random()*.68),life=.23+Math.random()*.29;
    specks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,total:life,color,size:Math.random()<.35?4:2});
  }
}
function effect(kind,x,y,rx,ry,life,color,face=1){
  effects.push({kind,x,y,rx,ry,life,total:life,color,face,seed:Math.random()*300});
}
function exp(value){
  p.xp+=value;
  while(character.forms[p.level+1]&&p.xp>=character.forms[p.level+1].xp){
    const before=config();
    p.level++;
    const f=config();
    p.hp=Math.min(f.hp,p.hp+f.hp-before.hp+35);
    p.flying=p.level===2&&!strong();
    if(p.level===finalLevel){
      p.jump=0;p.z=0;p.airUsed=false;
    }
    announce(f.stage+' · '+f.name.split(' · ')[1]+'　'+f.hint,3.7);
    effect('ring',p.x,p.y,130,55,1,'#fff1a0');
    particles(p.x,p.y-29,hero.light,40,225);
    flash=.36;shake=.20;p.ultSafe=Math.max(p.ultSafe,.5);
    beep(250,850,.35,.065);beep(540,1280,.5,.035,'sine');
  }
}
function drop(m){
  const [min,max]=m.kind.xp;
  const xp=min+Math.floor(Math.random()*(max-min+1));
  coins.push({x:m.x,y:m.y,deck:stage===4?seaDeckBounds():null,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*42,xp});
}
const playerDamageScale=.5;
function hit(m,amount,x,force=35,kind='',source=hero,sourceFace=p.face,empowered=p.ultimate>0){
  if(m.hp<=0)return;
  m.hp=Math.max(0,m.hp-Math.round(amount*playerDamageScale));
  m.blink=.15;m.stun=m.kind.name ? .12 : .26;
  if(!m.kind.name&&(force>=90||m.kind.ranged)&&m.attack){m.attack=null;m.wait=.34/enemyAttackScale;}
  const away=Math.sign(m.x-x)||sourceFace;
  m.knock=away*force*(m.kind.name ? .25 : 1);
  if(kind){
    const heavy=force>=110, y=m.y-(m.kind.name?72:44);
    hitstop=Math.max(hitstop,reduce?0:heavy?.075:.043);
    shake=Math.max(shake,heavy?.29:.17);
    effect('impact',m.x,y,heavy?43:26,heavy?29:16,heavy?.22:.15,source===cast.bird?source.color:heavy?'#ffd093':'#c7f3ff',away);
    particles(m.x,y,source===cast.bird?source.light:heavy?'#ffcb83':'#e3f9ff',heavy?17:9,heavy?290:200);
    beep(heavy?115:175,heavy?44:74,heavy?.16:.085,heavy?.077:.046,'triangle');
  }
  particles(m.x,m.y-(m.kind.name?48:23),empowered?source.light:source.color,6,120);
  if(m.hp===0){
    kills++;drop(m);
    effect('ring',m.x,m.y,m.kind.name?114:44,m.kind.name?39:19,.29,'#e79783');
  }
}
function area(x,y,rx,ry,damage,force,bolt){
  let count=0;
  for(const m of mobs){
    if(m.hp<=0)continue;
    const half=m.kind.name?32:10;
    if(((m.x-x)/(rx+half))**2+((m.y-y)/(ry+9))**2>1)continue;
    hit(m,damage,x,force,'',bolt?.source,bolt?.sourceFace,bolt?.empowered);count++;
  }
  if(count)beep(160,96,.11,.027,'square');
}
function front(range,depth,damage,force,kind){
  let count=0;
  for(const m of mobs){
    if(m.hp<=0)continue;
    const dx=(m.x-p.x)*p.face;
    const margin=m.kind.name?28:11;
    if(dx<-(margin+10)||dx>range+margin||Math.abs(m.y-p.y)>depth)continue;
    hit(m,damage,p.x,force,kind);count++;
  }
  if(count)beep(185,102,.1,.03,'square');
}

function airShock(){
  p.airUsed=true;
  p.anim=.27;p.pose='air';p.cd.j=.25;
  if(fiery()&&p.level===1){
    fireZone('heat',p.x,p.y,101,53,1.30,8*power());
    effect('ring',p.x,p.y,101,53,.36,hero.color);
    return;
  }
  const z=Math.max(p.z,12)+22;
  launchBolt({kind:'air',x:p.x+p.face*15,y:p.y,vx:p.face*(360+p.level*20),vy:0,z,startZ:z,life:.28,total:.28,damage:26*power()});
  beep(455,133,.25,.05);
}
function yinDrain(blackHole){
  const rx=blackHole?145:75,ry=blackHole?72:40;
  const full=p.hp>=config().hp;
  let drained=0;
  for(const m of mobs){
    if(m.hp<=0||((m.x-p.x)/rx)**2+((m.y-p.y)/ry)**2>1)continue;
    const before=m.hp;hit(m,(blackHole?10:6)*power(),p.x,0);
    drained+=before-m.hp;
    effect('siphon',m.x,m.y-28,p.x-m.x,p.y-p.z-(blackHole?150:40)-(m.y-28),.36,hero.light);
  }
  if(blackHole&&full){
    const amount=(p.drainCredit||0)+drained*.5;
    p.xp+=Math.floor(amount);p.drainCredit=amount%1;
  }else if(!full){
    const amount=(p.healCredit||0)+drained*(blackHole?1:.5);
    p.hp=Math.min(config().hp,p.hp+Math.floor(amount));p.healCredit=p.hp===config().hp?0:amount%1;
  }
}
function yinRank(){return p.ultimate>0?4:p.level;}
function yinShot(radial){
  const rank=yinRank(),count=radial?8:3;
  p.pose=radial?'air':'u';p.anim=.27;p.cd[radial?'j':'u']=radial?.28:.37;
  for(let i=0;i<count;i++){
    const a=radial?Math.PI*2*i/count:(i-1)*.43+(Math.random()-.5)*.24,speed=radial?270:340;
    launchBolt({kind:radial?'jade':'qi',x:p.x+p.face*(radial?0:14),y:p.y,z:p.z+24,
      vx:Math.cos(a)*speed*p.face,vy:Math.sin(a)*speed*.65,life:.43+rank*.035,rank,
      radius:11+rank*3,damage:(radial?17:24)*power()});
  }
  beep(230,490,.13);
}
function thunderWhip(face){
  const rank=p.ultimate>0?4:p.level;
  const rx=84+rank*22,ry=42+rank*11;
  p.face=face;p.anim=.32;p.pose='whip';p.cd.j=.39;
  for(const m of mobs){
    if(m.hp<=0||((m.x-p.x)/(rx+(m.kind.name?32:10)))**2+((m.y-p.y)/(ry+9))**2>1)continue;
    hit(m,(25+rank*5)*power(),p.x,220,'whip');
  }
  effect('whip',p.x,p.y,rx,ry,.42,'#f4ffff',face);
  beep(310,840,.16);
}
// 普通怪保留完整控制。首领脱控后留出一次反击窗口。
function controlMob(m,status,seconds){
  if(m.kind.name){
    if(m.recovery>0||m.controlled)return;
    seconds=Math.min(seconds,.7);
  }
  m[status]=Math.max(m[status]||0,seconds);
  m.controlled=true;
  m.attack=null;m.flashTarget=null;m.walking=false;
}
function paralyze(m,seconds){
  controlMob(m,'paralyzed',seconds);
}
function thunderCross(){
  const rank=p.ultimate>0?4:p.level;
  const rx=143+rank*23,ry=80+rank*12,width=17+rank*2;
  const count=4+2*rank,hits=new Set();
  const directions=[[0,-1],[0,1],[-1,0],[1,0]];
  for(let i=0;i<count;i++){
    const arm=i%4,[dx,dy]=directions[arm];
    const steps=1+Math.floor((count-1-arm)/4);
    const end=(1+Math.floor(i/4))/steps,start=end-1/steps;
    launchBolt({kind:'pillar',x:p.x,y:p.y,vx:0,vy:0,dx,dy,rx,ry,width,start,end,
      delay:i*.028,age:0,life:.68+i*.028,damage:35*power(),hits,seed:i*7});
  }
  beep(600,95,.23);
}
function thrust(face){
  p.face=face;p.thrustFace=face;p.thrust=.16;
  p.anim=.29;p.pose='thrust';p.cd.j=.39;
  launchBolt({kind:'thrust',x:p.x+face*22,y:p.y,vx:face*(490+p.level*23),vy:0,z:0,life:.36,damage:28*power(),hits:new Set()});
  effect('ring',p.x,p.y,37,15,.21,hero.color);
  beep(245,650,.2,.055);
}
function fireZone(kind,x,y,rx,ry,life,damage,velocity=0){
  launchBolt({kind,x,y,rx,ry,vx:velocity,vy:0,life,total:life,damage,pulse:0});
}
function iceSkill(kind,caster=p){
  const level=caster.level,face=caster.face;
  const spec={
    shard:[405,8+level*4,16,15+level*3,.83],shardDive:[345,12+level*5,20,18+level*4,.50],
    breath:[205,42+level*5,29,17+level*3,.66],spike:[350,14+level*10,15+level*4,12+level*7,.48],
    frost:[0,57+level*33,30+level*13,14,.36],barrier:[0,21,81,28,2.1],
    wheel:[395,24,23,21,1.28],globe:[230,40,38,39,2.2],mirror:[430,11,18,12,.88]
  }[kind];
  const [speed,rx,ry,base,life]=spec;
  const x=caster.x+(kind==='barrier'?77:kind==='frost'?0:18)*face;
  caster.anim=.3;caster.pose=kind==='spike'?'thrust':caster.jump?'air':'u';
  if(['shard','wheel'].includes(kind))caster.cd.u=.88;
  else if(['frost','barrier','globe'].includes(kind))caster.cd.i=3.8;
  else caster.cd.j=.25;
  beep(640,310,.17,.04);
  const hits=new Map();
  const count=kind==='spike'?4+level:1;
  for(let i=0;i<count;i++){
    const delay=i*.053;
    launchBolt({ice:true,kind,x:x+i*(19+level*3)*face,y:caster.y,
      vx:kind==='spike'?0:speed*face,vy:0,rx:kind==='spike'?12+level*3:rx,ry,z:caster.z+33,
      total:life,life:life+delay,delay,level,damage:base*power(),hits,owner:caster,dir:face});
  }
}
function updateIceBolt(b,dt){
  b.life-=dt;
  if(b.life>b.total)return;
  if(b.kind==='wheel'&&b.life<b.total*.5){
    const dx=b.owner.x-b.x,dy=b.owner.y-b.y,len=Math.hypot(dx,dy)||1;
    b.vx=dx/len*485;b.vy=dy/len*485;
    if(len<15){b.life=0;return;}
  }
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  for(const m of mobs){
    if(m.hp<=0||Math.abs(b.x-m.x)>b.rx+12||Math.abs(b.y-m.y)>b.ry|| (b.hits.get(m)??-1)>elapsed)continue;
    b.hits.set(m,elapsed+({breath:.23,barrier:.55,wheel:.48}[b.kind]??10));
    hit(m,b.damage,b.x-b.dir,b.kind==='barrier'?265:58,'bolt',b.source,b.dir,b.empowered);
    if(b.kind==='frost'){controlMob(m,'frozen',m.kind.name ? .52 : 1.45);}
    if(['shard','shardDive','mirror'].includes(b.kind)){b.life=0;break;}
  }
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
function fireDashCombo(){
  const {x,y,endX,endY}=p.fireDash;
  p.fireDash=null;
  p.pose='thrust';p.anim=.29;p.cd.j=.39;
  if(p.level===1){
    if(endX!==x)p.face=Math.sign(x-endX);
    const count=Math.max(1,Math.ceil(Math.hypot(endX-x,endY-y)/17));
    for(let i=0;i<=count;i++){
      const t=i/count;
      fireZone('trail',x+(endX-x)*t,y+(endY-y)*t,18,15,1.2,7*power());
    }
  }else{
    const face=endX===x?p.face:Math.sign(endX-x);
    p.face=face;
    p.spin={remaining:.39,hits:new Map(),face};
    p.dash=p.spin.remaining;
    p.pose='spin';p.anim=p.dash;
  }
  beep(245,650,.2,.055);
}

function windAttack(skill){
  const rank=p.ultimate>0?4:p.level;
  if(skill==='i'&&!rank){announce('翠翼蝶解锁风墙',1);return;}
  p.pose=skill==='air'?'j':skill;p.anim=.32;
  if(skill==='absorb'){
    p.fireDash=null;
    if((p.windDrainUntil??0)>clock)return;
    p.windDrainUntil=clock+1.5;
    let energy=0;
    for(const m of mobs){
      if(m.hp<=0||Math.abs(m.x-p.x)>92||Math.abs(m.y-p.y)>45)continue;
      const before=m.hp;
      hit(m,Math.ceil(before*.2)/playerDamageScale,p.x,25,'bolt');
      energy+=before-m.hp;
    }
    if(energy)exp(energy);
    effect('ring',p.x,p.y,92,45,.48,hero.color);
    return;
  }
  if(skill==='i'&&rank>=3)p.anim=.54;
  if(skill==='air')p.airUsed=true;
  else p.cd[skill]=skill==='i'?3.8:.85;
  for(const b of window.WANDI.bolts(skill,rank,p.face)){
    const wall=b.kind==='gust',z=skill==='air'?Math.max(28,p.z+20):24;
    launchBolt({...b,archer:b.kind==='arrow'?p:null,wind:true,x:p.x,y:wall?(top+bottom)/2:p.y+(b.offset||0)+(b.kind==='cyclone'?Math.sign(b.vy)*12:0),
      z,air:skill==='air',hits:new Set(),damage:(b.kind==='arrow'?19:wall?8:20)*power()});
  }
}

function rockTick(dt,preview=false){
  rock.tick(p,dt,preview||keyboard.has('KeyL')||keyboard===primaryKeys&&touchGuard.size,{
    zone:preview?{left:30,width:620,ground:()=>340+Math.random()*75}:
      {left:camera,width:W,ground:()=>top+Math.random()*(bottom-top)},
    globalHit(strength){
      for(const m of mobs)if(m.hp>0)hit(m,strength*power(),p.x,72);
    },
    target:actor=>mobs.filter(m=>m.hp>0&&Math.hypot(m.x-actor.x,m.y-actor.y)<270)
      .sort((a,b)=>Math.abs(a.x-actor.x)-Math.abs(b.x-actor.x))[0],
    hit(x,y,rx,ry,strength,force,seen,stone,ellipse){
      let contact=false;
      for(const m of mobs){
        if(m.hp<=0||seen?.has(m)||Math.abs(m.x-x)>rx+9||Math.abs(m.y-y)>ry)continue;
        if(ellipse&&((m.x-x)/(rx+1))**2+((m.y-y)/(ry+1))**2>1)continue;
        seen?.add(m);contact=true;
        hit(m,strength*power(),x,force,force>=150?'heavy':'');
        if(stone&&!m.kind.name)controlMob(m,'stone',stone);
      }
      return contact;
    },
    impact(a){
      const big=a.type==='meteor';
      particles(a.x,a.y,'#ffbd5b',big?60:22,big?375:212);
      shake=Math.max(shake,big?.46:.26);hitstop=Math.max(hitstop,big?.095:.055);beep(145,39,big?.48:.26,.075,'triangle');
    }
  });
}
function useRock(key,pressed){
  const s=rock.state(p);
  if(key==='l'){rock.guard(p);return;}
  if(key==='j'&&p.jump){
    if(pressed&&!p.airUsed)rock.act(p,'air');
    return;
  }
  if(key==='j'&&s.blocking&&!pressed)return;
  if(p.cd[key]>0)return;
  if(key==='i'&&!p.level){announce('岩甲兽解锁岩脊',1);return;}
  let move=key;
  if(key==='j'&&s.blocking&&p.level)move='counter';
  else if(key==='j'&&pressed&&clock<thrustUntil){move='combo';p.face=thrustDirection;}
  if(!rock.act(p,move))return;
  thrustUntil=-Infinity;
  p.cd[key]=key==='i'?4.4:key==='u'?(p.level===3?1.2:.78):move==='j'?[.24,.31,.31,.36][p.level]:.56;
  beep(key==='i'?98:180,64,.14,.04,'triangle');
}
function scatterAsh(){
  const pool=mobs.filter(m=>m.hp>0&&!m.kind.name);
  const count=Math.floor(pool.length/2);
  for(let n=0;n<count;n++){
    const idx=Math.floor(Math.random()*pool.length);
    const m=pool[idx];
    pool[idx]=pool[pool.length-1];pool.pop();
    m.hp=0;kills++;drop(m);
    if(reduce)continue;
    const h=64*m.kind.size;
    effects.push({kind:'ash',x:m.x,y:m.y,life:.68,total:.68,actor:{...m,maxHp:0,blink:0,walking:false,attack:null},h});
    for(let i=0;i<46;i++){
      const v=Math.random(),life=.68+Math.random()*.55;
      specks.push({x:m.x+(Math.random()-.5)*(v>.7?26:39),y:m.y-h*v,
        vx:15+Math.random()*79,vy:-70-Math.random()*110,size:2+Math.floor(Math.random()*4),
        color:['#302836','#55495e','#aaa1b3','#dad1cc','#ae6afa'][i%5],life,total:life});
    }
  }
  mobs=mobs.filter(m=>m.hp>0);
}
function useMight(key,pressed){
 const airborne=key==='j'&&p.jump>0;
 if(airborne&&(!pressed||p.airUsed))return;
 const rush=key==='j'&&!airborne&&pressed&&clock<thrustUntil;
 const kind=airborne?'air':rush?'combo':key;
 if(!airborne&&p.cd[key]>0)return;
 if(rush)p.face=thrustDirection;
 if(!might.cast(p,kind))return;
 if(kind==='i'&&p.level>=3){
   const wave=p.might.wave;
   if(wave.snap)scatterAsh();
   for(const enemy of mobs){
     if(enemy.hp<=0)continue;
     if(wave.snap&&!enemy.kind.name)continue;
     const amount=wave.snap?Math.ceil(enemy.hp/2)/playerDamageScale:(wave.full?55:34)*power();
     hit(enemy,amount,p.x,90);
     particles(enemy.x,enemy.y-34,'#ff244f',7,124);
   }
   shake=Math.max(shake,wave.snap?.24:.13);
   beep(wave.snap?1450:620,96,.12,.045,'triangle');
 }
 if(rush){thrustUntil=-Infinity;p.thrustFace=p.face;p.thrust=.27;p.dash=0;}
 if(airborne)p.jump=Math.min(p.jump,jumpDuration*.44);
 p.cd[key]={j:.29,combo:.59,air:.32,u:p.level>=3?1.06:.62,i:3.4}[kind];
 beep(key==='i'?150:240,55,.16,.04);
}
function mightTick(dt){
 might.tick(p,dt,(a,damage,knock)=>{
   let count=0;
   const radial=a.kind==='i'||a.kind==='air';
   for(const target of mobs){
     if(target.hp<=0||a.seen.has(target))continue;
     const dx=(target.x-a.x)/(a.size+14),dy=(target.y-a.y)/(radial?a.size*.44+10:32+a.r*3);
     if(dx*dx+dy*dy>1)continue;
     a.seen.add(target);
     hit(target,damage*power(),radial?a.x:target.x-a.face,knock,'might');
     count++;
   }
   if(count)particles(a.x,a.y-24,hero.color,9,125);
   return count;
 });
}
function use(key,pressed=true){
  if(!active()||controlsLocked()||p.spin||(windy()&&p.pose==='i'&&p.level>=3&&p.anim>0))return;
  if(strong()&&['j','u','i'].includes(key)){useMight(key,pressed);return;}
  if(strong()&&key==='fly')return;
  if(earth()){
    if(['j','l','u','i'].includes(key)){useRock(key,pressed);return;}
    if(key==='k'||key==='o')rock.state(p).blocking=false;
  }
  if(key==='fly'){
    if(p.level===2){announce('当前形态持续飞行，按 K 拔高。',1.3);return;}
    if(!config().flight){announce('进阶进化后持续飞行，超进化后可自由起降。',1.3);return;}
    if(p.jump>0)return;
    p.flying=!p.flying;beep(p.flying?310:510,p.flying?630:220,.19,.031);
    return;
  }
  const jumping=p.jump>0;
  if(key==='j'&&pressed&&!jumping&&dashComboReady()){
    if(windy()){windAttack('absorb');}else if(icy()){p.fireDash=null;iceSkill('spike');}else fireDashCombo();
    return;
  }
  if(key==='j'&&jumping){
    if(pressed&&!p.airUsed){if(windy())windAttack('air');else if(yin()){p.airUsed=true;yinShot(true);}else if(icy()){p.airUsed=true;iceSkill(p.level>=2?'breath':'shardDive');}else airShock();}
    return;
  }
  if(key==='j'&&pressed&&!fiery()&&clock<thrustUntil){
    thrustUntil=-Infinity;
    if(yin()){
      p.face=p.thrustFace=thrustDirection;p.thrust=.32;p.dash=0;p.anim=.32;p.pose='thrust';p.cd.j=.45;
      p.runeRush={hits:new Set(),next:p.x};
      effect('trigram',p.x,p.y,17,8,1.1+yinRank()*.45,hero.light,p.face);
    }else if(p.level===0)thrust(thrustDirection);else thunderWhip(thrustDirection);
    return;
  }
  if(p.cd[key]>0)return;
  if(windy()&&(key==='u'||key==='i')){windAttack(key);return;}
  if(yin()&&key==='u'){yinShot(false);return;}
  if(yin()&&key==='i'){
    if(!p.level){announce('灵鹤形态解锁阴阳阵',1);return;}
    p.jump=jumpDuration;p.airUsed=false;p.pose='i';p.anim=.38;p.cd.i=6;
    const duration=2.4+yinRank()*.8;
    launchBolt({kind:'ward',owner:p,x:p.x,y:p.y,vx:0,vy:0,life:duration,total:duration});
    return;
  }
  if(icy()&&(key==='u'||key==='i')){
    const skill=key==='u'?(p.level===3?'wheel':'shard'):['frost','frost','barrier','globe'][p.level];
    iceSkill(skill);return;
  }
  if(key==='o'){
    if(p.level<finalLevel){announce('完成超进化后，才能按 O 究极进化。',1.6);return;}
    if(p.ultimate>0)return;
    if(p.xp<ultimateEnergyCost){
      announce('究极进化需要 '+ultimateEnergyCost+' 点能量 · 当前 '+p.xp,1.6);
      return;
    }
    p.xp-=ultimateEnergyCost;
    p.ultimate=character.ultimate.duration;
    p.ultSafe=1;
    p.anim=.56;p.pose='o';transformCount++;
    announce('究极进化 · '+hero.ultimate+'！',2.2);
    flash=.58;shake=.39;
    effect('ring',p.x,p.y,345,133,.82,hero.light);
    if(strong()){p.cd.i=0;might.state(p).charge=3;}
    else if(earth()){const s=rock.state(p);s.beat=0;s.rush=0;s.dive=false;p.cd.i=0;}
    else for(const offset of [-142,-70,0,70,142])effect(windy()?'ring':icy()?'iceBurst':fiery()?'flame':'lightning',p.x+offset,p.y,22,120,.58,fiery()?hero.color:'#d6fbff');
    if(!strong())area(p.x,p.y,280,118,106,130);
    particles(p.x,p.y-43,hero.color,57,355);
    beep(160,960,.49,.06);beep(410,1510,.55,.042,'sine');
    return;
  }
  p.pose=key;
  const strength=power(), size=p.level;
  if(key==='j'){
    if(size>0&&size<finalLevel){
      p.anim=.20;p.cd.j=.25;
      if(hero===cast.neo&&size===2)p.pose='claw';
      const reach=64+size*9;
      front(reach,30+size*4,18*strength,86,p.pose==='claw'?'claw':'peck');
      effect(p.pose==='claw'?'talons':'slash',p.x+p.face*reach*.47,p.y-p.z-35,reach*.64,13,.15,'#fff2ab',p.face);
      return;
    }
    p.combo=p.comboLeft>0?(p.combo%3)+1:1;
    const finisher=p.combo===3;
    const punch=size===finalLevel;
    p.comboLeft=.62;p.anim=punch?.28:.16;p.cd.j=punch?.29:.19;
    p.pose=punch?'punch':'j';
    const reach=43+size*11;
    if(windy()&&punch){
      p.pose='kick';
      p.meleeStrike={pose:'kick',contact:window.WANDI.kickContact,damage:(finisher?21:15)*strength,force:finisher?116:64,reach};
      return;
    }
    if(fiery()&&punch&&p.ultimate<=0){
      p.meleeStrike={pose:'punch',contact:.20,damage:(finisher?23:17)*strength,force:finisher?116:74,reach};
      return;
    }
    front(reach,27+size*3,(finisher?21:punch?15:12)*strength,finisher?116:64,'melee');
    if(fiery()||!punch||finisher)effect('slash',p.x+p.face*(reach*.42),p.y-p.z-24-size*7,reach*.72,finisher?26:16,.17,fiery()?hero.color:finisher?'#fff0a0':'#81d6ef',p.face);
  }else if(key==='k'){
    if(jumping)return;
    p.jump=jumpDuration;p.airUsed=false;
    p.anim=.20;p.cd.k=.29;
    particles(p.x,p.y,'#a4d8e5',8,95);
    beep(190,389,.14,.035);
  }else if(key==='l'){
    const aim=input();
    p.dx=aim.x||aim.y?aim.x:p.face;
    p.dy=aim.y;
    p.dash=.20;p.thrust=0;p.ultSafe=Math.max(p.ultSafe,.25);p.anim=.20;
    if(icy()||(fiery()||windy())&&p.level>=1){
      p.fireDash={x:p.x,y:p.y,endX:clamp(p.x+p.dx*554*.20,edge,route==='fight'?gateX():roadEnd),
        endY:clamp(p.y+p.dy*385*.20,top,bottom),until:clock+.48};
    }
    p.dashHit.clear();
    effect('slash',p.x,p.y-p.z-28,54,20,.24,'#b8edff',p.face);
    beep(410,132,.22);
  }else if(key==='u'){
    p.anim=.25;p.cd.u=.94;
    const {x,z}=character.shotOrigin(p);
    if(fiery()){
      const directions=p.level>=2
        ? [[1,-1],[1,1],[-1,-1],[-1,1]]
        : [[1,-1],[1,0],[1,1]];
      const hits=new Set();
      const life=.64;
      for(const [dx,dy] of directions){
        launchBolt({kind:'fire',x,y:p.y,vx:p.face*dx*(397+size*31),vy:dy*(size>=2?153:74),z,
          life,total:life,radius:size>=3?18:10,damage:(size>=2?25:23)*strength,hits});
      }
      effect('slash',x+p.face*12,p.y-z,27,21,.23,hero.color,p.face);
    }else{
      const rank=p.ultimate>0?4:size;
      const speed=430+rank*34;
      for(const angle of [-.30,0,.30])launchBolt({kind:'thunderWave',x,y:p.y,vx:p.face*speed*Math.cos(angle),vy:speed*Math.sin(angle),z,
        rank,radius:15+rank*5,life:boltLife,damage:(24+rank*4)*strength});
      effect('ring',x,p.y-z,22,16,.18,'#a3f6ff');
    }
    beep(316,750,.18);
  }else if(key==='i'){
    p.anim=.42;p.cd.i=4.1;
    if(fiery()&&size>=2){
      const end=route==='fight'?gateX():roadEnd;
      const x=clamp(p.x+p.face*(size===2?108:142),edge,end);
      if(size===2){
        fireZone('wall',x,(top+bottom)/2,27,(bottom-top)/2,1.68,9*strength);
      }else{
        const large=p.ultimate>0;
        fireZone('meteor',x,p.y,large?165:107,large?79:49,.52,(large?62:47)*strength);
      }
      beep(270,880,.34);
      return;
    }
    if(hero===cast.neo){thunderCross();return;}
    const rx=107+size*19, ry=49+size*13;
    area(p.x,p.y,rx,ry,35*strength,91);
    effect('ring',p.x,p.y,rx,ry,.63,fiery()?hero.color:'#72e3ff');
    for(const offset of [-.55,0,.55])effect(fiery()?'flame':'lightning',p.x+rx*offset,p.y,15,70,.42,fiery()?hero.color:'#d5f6ff');
    shake=.19;beep(270,880,.34);
  }
}
function enemyStats(kind,chapter,duo=false,round=0){
  const threat=chapter/(waves.length-1);
  const bossHealth=kind.name?(duo?2.7:1.8):1;
  const hp=Math.round(kind.hp*(.88+threat*.22)*bossHealth*(1+round*.14));
  const attackPower=Math.round(Math.round(kind.power*(.8+threat*.37))*enemyAttackScale*(1+round*.08));
  return {hp,attackPower,threat};
}
function enemy(key,index){
  const kind=kinds[key], right=key==='jaw'||key==='lantern'||(index+stage)%3!==1;
  let x=fightX()+(right?164+(index%3)*26:-205-(index%3)*29);
  let y=top+24+(index*37+stage*17)%(bottom-top-39);
  if(stage===4){
    const {x1,x2,y1,y2}=seaDeckBounds();
    x=clamp(x,x1+24,x2-24);
    y=clamp(y,y1+12,y2-12);
  }
  if(kind.ranged)x=Math.min(x,gateX()-18);
  const {hp,attackPower,threat}=enemyStats(kind,stage,partner,endless?endlessRound-1:0);
  const speed=kind.speed*(.86+threat*.28);
  const tempo=(1.14-threat*.29)/enemyAttackScale;
  return {key,kind,hp,maxHp:hp,speed,attackPower,tempo,x,y,face:right?-1:1,blink:0,stun:0,knock:0,wait:(.88+(index%3)*.14)/enemyAttackScale,attack:null,walking:false,phase:0,flashIn:lanternFlash.first/enemyAttackScale};
}
function updateIceMercenary(dt){
  const unit=p.mercenary??={mercenary:true,x:p.x-p.face*38,y:p.y,z:0,level:3,face:p.face,
    cd:{j:0,u:0,i:0},wait:.15,turn:0,anim:0,jump:0};
  const target=mobs.filter(m=>m.hp>0).reduce((best,m)=>!best||
    Math.hypot(m.x-unit.x,m.y-unit.y)<Math.hypot(best.x-unit.x,best.y-unit.y)?m:best,null);
  for(const key in unit.cd)unit.cd[key]=Math.max(0,unit.cd[key]-dt);
  const dx=(target?.x??p.x)-unit.x,dy=(target?.y??p.y)-unit.y;
  unit.face=Math.sign(dx)||unit.face;
  unit.y+=clamp(dy,-155*dt,155*dt);
  if(Math.abs(dx)>42)unit.x+=Math.sign(dx)*Math.min(Math.abs(dx)-42,235*dt);
  unit.jump=Math.max(0,unit.jump-dt);unit.z=48*Math.sin(Math.PI*unit.jump/.48);
  unit.anim=Math.max(0,unit.anim-dt);unit.wait-=dt;
  if(!target||unit.wait>0||Math.abs(dy)>32||Math.abs(dx)>320)return;
  const kind=['wheel','spike','breath','globe','melee'][unit.turn%5];
  if(kind==='melee'){
    if(Math.abs(dx)>68)return;
    hit(target,15*power(),unit.x,68,'melee');unit.anim=.24;
    effect('slash',unit.x+unit.face*25,unit.y-42,32,16,.18,hero.light,unit.face);
  }else{
    if(kind==='globe'&&unit.cd.i>0)return;
    if(kind==='breath'){unit.jump=.48;unit.z=32;}
    iceSkill(kind,unit);
  }
  unit.turn++;unit.wait=.58;
}
function updatePlayer(dt){
  for(const key in p.cd)p.cd[key]=Math.max(0,p.cd[key]-dt);
  p.blink=Math.max(0,p.blink-dt);p.ultSafe=Math.max(0,p.ultSafe-dt);
  if(icy()&&p.ultimate>0)updateIceMercenary(dt);
  else p.mercenary=null;
  if(p.ultimate>0){
    p.ultimate=Math.max(0,p.ultimate-dt);
    if(p.ultimate===0)announce('究极进化结束 · 回到超进化形态',1.8);
  }
  p.anim=Math.max(0,p.anim-dt);p.comboLeft=Math.max(0,p.comboLeft-dt);
  if(p.meleeStrike&&(p.pose!==p.meleeStrike.pose||controlsLocked()))p.meleeStrike=null;
  if(p.meleeStrike&&p.anim<=p.meleeStrike.contact){
    const {reach,damage,force}=p.meleeStrike;
    p.meleeStrike=null;
    front(reach,36,damage,force,'melee');
    effect('slash',p.x+p.face*reach*.65,p.y-p.z-67,47,22,.18,hero.color,p.face);
  }
  if(controlsLocked()){
    p.flashLock=Math.max(0,p.flashLock-dt);
    return;
  }
  if(strong())mightTick(dt);
  if(earth())rockTick(dt);
  const aim=input();
  if(aim.x&&!p.rock?.blocking&&!(p.rock?.rush>0)&&p.thrust<=0&&!(p.anim>0&&p.pose==='thrust'))p.face=Math.sign(aim.x);
  p.moving=Boolean(aim.x||aim.y||p.dash>0||p.thrust>0);
  const previousX=p.x, previousY=p.y;
  const speed=config().speed*(p.rock?.blocking ? .28 : p.rock?.rush>0 ? 0 : 1)*(p.flying?1.16:1)*(p.ultimate>0?1.20:1);
  if(p.dash>0){
    p.dash=Math.max(0,p.dash-dt);
    p.x+=p.dx*(p.spin?462:554)*dt;p.y+=p.dy*385*dt;
    if(!p.spin)for(const m of mobs){
      if(m.hp>0&&!p.dashHit.has(m)&&Math.abs(m.x-p.x)<45&&Math.abs(m.y-p.y)<33){
        p.dashHit.add(m);hit(m,21*power(),p.x,87,'dash');
      }
    }
  }else if(p.thrust>0){
    p.thrust=Math.max(0,p.thrust-dt);
    p.x+=p.thrustFace*440*dt;
  }else{
    p.x+=aim.x*speed*dt;p.y+=aim.y*speed*.72*dt;
  }
  p.x=clamp(p.x,edge,route==='fight'?gateX():roadEnd);
  p.y=clamp(p.y,top,bottom);
  if(p.runeRush){
    const rush=p.runeRush;
    if(Math.abs(p.x-rush.next)>=20){
      effect('trigram',p.x,p.y,17,8,1.1+yinRank()*.45,hero.light,p.face);rush.next=p.x;
    }
    for(const m of mobs){
      if(m.hp<=0||rush.hits.has(m)||Math.abs(m.x-p.x)>31||Math.abs(m.y-p.y)>24)continue;
      rush.hits.add(m);hit(m,14*power(),p.x,0);controlMob(m,'bound',1+yinRank()*.55);
    }
    if(p.thrust<=0)p.runeRush=null;
  }
  if(yin()){
    const ward=projectiles.find(b=>b.kind==='ward'&&b.owner===p&&b.life>0);
    if(ward){
      ward.pulse=(ward.pulse||0)-dt;
      if(ward.pulse<=0){ward.pulse=.55;yinDrain(false);}
    }
    if(p.ultimate>0){
      p.drain=(p.drain||0)-dt;
      if(p.drain<=0){p.drain=.55;yinDrain(true);}
    }
  }
  if(p.spin){
    p.face=p.spin.face;
    for(const m of mobs){
      const side=m.kind.name?17:6;
      if(m.hp<=0||((m.x-p.x)/(53+side))**2+((m.y-p.y)/(32+side))**2>1)continue;
      if((p.spin.hits.get(m)??-1)>elapsed)continue;
      p.spin.hits.set(m,elapsed+.17);
      hit(m,13*power(),p.x,54);
      effect('flame',m.x,m.y-17,10,32,.2,hero.color);
    }
    p.spin.remaining=p.dash;
    if(p.dash<=0)p.spin=null;
  }
  const running=p.level===finalLevel&&p.ultimate<=0&&!p.flying&&p.jump===0&&p.z<12&&p.anim<=0&&
    (p.x!==previousX||p.y!==previousY);
  p.runTime=running?(p.runTime??0)+dt:null;

  const hover=p.flying?(p.level===2?38:31):0;
  if(p.jump>0){
    p.jump=Math.max(0,p.jump-dt*(p.might?.diving?2:1));
    p.z=hover+(earth()?83:92)*Math.sin(Math.PI*p.jump/jumpDuration);
    if(p.jump===0&&!p.flying)effect('ring',p.x,p.y,23,7,.15,'#a4d8e5');
  }else{
    p.z+=(hover-p.z)*Math.min(1,dt*10);
    if(p.cd.j<=0&&(keyboard.has('KeyJ')||keyboard===primaryKeys&&touchAttack.size))use('j',false);
  }
}
function damage(amount,target=p,origin=target.x,heavy=false){
  if(target!==p){withPartner(()=>damage(amount,p,origin,heavy));return;}
  if(projectiles.some(b=>b.kind==='ward'&&b.life>0&&((p.x-b.owner.x)/75)**2+((p.y-b.owner.y)/40)**2<=1))return;
  if(p.hp<=0||p.ultimate>0||p.blink>0||p.ultSafe>0&&!controlsLocked())return;
  if(earth()){
    const perfect=p.rock?.perfect>0;
    amount=rock.defend(p,amount,origin,heavy);
    if(!amount){
      p.blink=perfect?.25:.18;
      hitstop=perfect?.075:.025;beep(320,perfect?930:165,.15);
      return;
    }
  }
  p.hp=Math.max(0,p.hp-amount);
  p.blink=.82;shake=.19;
  particles(p.x,p.y-p.z-24,'#fd927d',16,155);
  beep(156,73,.21,.06);
}
function telegraph(m){
  const name=m.key;
  const target=nearestPlayer(m.x,m.y);
  const facing=Math.sign(target.x-m.x)||m.face;
  m.face=facing;
  if(window.BossMoves.book[name]){
    const move=m.moveIndex??0;
    m.moveIndex=(move+1)%3;m.chaseTime=0;
    if(move<2){
      const deck=stage===4?seaDeckBounds():null;
      const bounds={left:Math.max(edge,deck?.x1??camera),right:Math.min(gateX(),deck?.x2??camera+W),top:deck?.y1??top,bottom:deck?.y2??bottom};
      m.attack=window.BossMoves.cast(m,move,target,bounds,players());
      announce(m.kind.name+' · '+m.attack.name,m.attack.windup);
      return;
    }
  }
  if(m.kind.ranged){
    const windup=m.kind.delay*m.tempo/rangedSpeed;
    const targetX=target.x, targetY=m.y;
    const hover=target.flying?(target.level===2?38:31):0;
    m.attack={kind:'ranged',life:windup,total:windup,x:targetX,y:targetY,face:facing,hover};
    return;
  }
  if(name==='kraken'||name==='farmer'){
    const sea=name==='kraken';
    m.attack={kind:'slam',life:sea?.94:.88,total:1,x:m.x+facing*(sea?48:27),y:m.y,rx:sea?97:60,ry:sea?48:35,face:facing};
  }else if(name==='officer'){
    m.attack={kind:'pulse',life:.72,total:.72,x:m.x+facing*62,y:m.y,rx:71,ry:19,face:facing};
  }else if(name==='jaw'||name==='cart'){
    m.attack={kind:'charge',life:.78,total:.78,x:m.x+facing*133,y:m.y,rx:143,ry:29,face:facing};
  }else if(name==='lantern'){
    const lane=m.phase++%2;
    m.attack=lane===0?{kind:'slam',life:.92,total:.92,x:target.x,y:target.y,rx:100,ry:54,face:facing}:
      {kind:'pulse',life:.89,total:.89,x:m.x,y:target.y,rx:435,ry:31,face:facing};
  }else if(name==='drowned'){
    m.attack={kind:'bite',life:m.kind.delay,total:m.kind.delay,x:m.x+facing*34,y:m.y,rx:45,ry:28,face:facing};
  }else{
    m.attack={kind:'bite',life:m.kind.delay,total:m.kind.delay,x:m.x+facing*(name==='guard'?37:23),y:m.y,rx:name==='guard'?47:36,ry:name==='guard'?29:22,face:facing};
  }
  m.attack.life*=m.tempo;
  m.attack.total=m.attack.life;
}
function enemyImpact(m,a){
  if(a.kind==='ranged'){
    const profile=m.kind, x=m.x+a.face*24;
    const distance=Math.max(34,(a.x-x)*a.face);
    const velocity=profile.velocity*rangedSpeed*enemyAttackScale;
    const travel=profile.arc?distance/velocity:profile.range*1.42/velocity;
    enemyShots.push({key:m.key,x,y:a.y,targetX:x+a.face*distance,face:a.face,
      life:0,travel,profile,velocity,hover:a.hover,power:m.attackPower});
    m.releasedAt=elapsed;
    beep(m.key==='coil'?530:280,145,.13,.025);
    return;
  }
  if(m.kind.name){m.lastBaseKind=a.kind;startBossStrike(m);}
  resolveEnemyHit(m,a);
  withPartner(()=>resolveEnemyHit(m,a));
  if(a.kind==='flash')return;
  const sound=m.kind.name;
  if(a.kind==='charge')m.x=clamp(m.x+a.face*180,edge,gateX());
  effect('ring',a.x,a.y,a.rx,a.ry,.36,m.key==='drowned'?'#7ee6d9':sound?'#f2a38a':'#e88977');
  if(sound){shake=.26;beep(105,48,.32,.063,'sawtooth');}
}
function resolveEnemyHit(m,a){
  const rect=a.kind==='charge'||a.kind==='pulse';
  const xx=Math.abs(p.x-a.x)/a.rx, yy=Math.abs(p.y-a.y)/a.ry;
  const hitThis=rect?xx<1&&yy<1:xx**2+yy**2<1;
  if(a.kind==='flash'){
    if(keyboard===primaryKeys)effect('ring',a.x,a.y,a.rx,a.ry,.31,lanternFlash.color);
    if(hitThis){
      keyboard.clear();
      if(keyboard===primaryKeys){pads.clear();touchAttack.clear();}
      else secondaryAttackKeys.clear();
      p.fireDash=null;
      lastDirection=thrustDirection=0;
      lastTap=thrustUntil=-Infinity;
      if(p.rock){p.rock.blocking=false;p.rock.rush=0;p.rock.dive=false;}
      p.flashLock=lanternFlash.lock;
      m.flashTarget={x:p.x,y:p.y};
      if(p.might){p.might.fx=[];p.might.wave=null;p.might.diving=false;p.might.lock=0;}
      p.dash=p.thrust=p.anim=p.combo=p.comboLeft=0;
      p.spin=null;
      p.moving=false;
      announce('闪光锁定 · 暂时无法行动',lanternFlash.lock);
      beep(298,160,.25,.035,'sine');
    }
    return;
  }
  const dodgeHeight=p.z-(p.flying&&p.level===2?38:0);
  const escapes=!controlsLocked()&&dodgeHeight>23&&(a.kind==='charge'||a.kind==='bite'&&m.key!=='guard');
  if(hitThis&&!escapes)damage(m.attackPower,p,m.x,!!m.kind.name);

}
function updateEnemies(dt){
  const deck=stage===4?seaDeckBounds():null;
  const minX=deck?deck.x1+10:edge,maxX=deck?Math.min(deck.x2-10,gateX()):gateX();
  const minY=deck?deck.y1+7:top,maxY=deck?deck.y2-7:bottom;
  for(const m of mobs){
    if(m.hp<=0)continue;
    if(m.recovery>0)m.recovery-=dt;
    if(m.controlled){
      m.paralyzed=Math.max(0,(m.paralyzed||0)-dt);
      m.bound=Math.max(0,(m.bound||0)-dt);
      m.stone=Math.max(0,(m.stone||0)-dt);
      m.frozen=Math.max(0,(m.frozen||0)-dt);
      if(m.paralyzed||m.bound||m.frozen||m.stone)continue;
      m.controlled=false;
      if(m.kind.name)m.recovery=1.6+.4*stage/(waves.length-1);
    }
    m.blink=Math.max(0,m.blink-dt);m.stun=Math.max(0,m.stun-dt);
    m.wait=Math.max(0,m.wait-dt);m.walking=false;
    if(m.key==='lantern')m.flashIn=Math.max(0,m.flashIn-dt);
    if(m.knock){m.x=clamp(m.x+m.knock*dt,minX,maxX);m.knock*=Math.max(0,1-9*dt);}
    if(m.attack){
      if(m.attack.kind==='signature'){
        window.BossMoves.update(m,m.attack,dt,players(),damage);
        if(m.attack.life<=0){m.attack=null;m.wait=1.23*m.tempo;}
        continue;
      }
      m.attack.life-=dt;
      if(m.attack.life<=0){enemyImpact(m,m.attack);m.attack=null;m.wait=(m.kind.ranged?1.65/rangedSpeed:m.kind.name?1.23:.69)*m.tempo;}
      continue;
    }
    if(m.flashTarget&&elapsed-m.strikeStart>=.22/enemyAttackScale){
      const {x,y}=m.flashTarget;
      m.flashTarget=null;
      m.attack={kind:'slam',life:.48/enemyAttackScale,total:.48/enemyAttackScale,x,y,rx:73,ry:36,face:m.face};
      continue;
    }
    if(m.key==='lantern'&&m.flashIn===0){
      const {warning,interval,rx,ry}=lanternFlash;
      m.attack={kind:'flash',life:warning/enemyAttackScale,total:warning/enemyAttackScale,x:nearestPlayer(m.x,m.y).x,y:nearestPlayer(m.x,m.y).y,rx,ry};
      m.flashIn=interval/enemyAttackScale;
      announce('灯塔母体蓄积闪光 · 离开橙色范围',warning/enemyAttackScale);
      beep(220,340,.42,.03,'sine');
      continue;
    }
    if(m.stun>0&&!(m.recovery>0))continue;
    const target=nearestPlayer(m.x,m.y);
    const dx=target.x-m.x,dy=target.y-m.y,distance=Math.hypot(dx,dy*1.4);
    const slowed=!m.kind.name&&players().some(actor=>actor.rock&&actor.ultimate>0&&((m.x-actor.x)/165)**2+((m.y-actor.y)/91)**2<1);
    if(m.kind.ranged){
      if(elapsed-(m.releasedAt??-Infinity)<.34/(rangedSpeed*enemyAttackScale))continue;
      if(Math.abs(dx)<m.kind.range&&Math.abs(dy)<15){
        if(m.wait===0)telegraph(m);
      }else{
        const travelX=Math.abs(dx)>m.kind.range*.87?Math.sign(dx):0;
        const travelY=Math.abs(dy)>=12?Math.sign(dy):0;
        m.face=Math.sign(dx)||m.face;
        m.walking=true;
        m.x=clamp(m.x+travelX*m.speed*dt*(slowed?.65:1),minX,maxX);
        m.y=clamp(m.y+travelY*m.speed*.77*dt*(slowed?.65:1),minY,maxY);
      }
      continue;
    }
    const ready=m.key==='lantern'?285:m.key==='jaw'||m.key==='cart'?183:m.key==='kraken'?116:m.key==='officer'?106:m.key==='guard'?62:m.key==='drowned'?65:49;
    if(m.moveIndex===2&&m.wait===0){
      m.chaseTime=(m.chaseTime||0)+dt;
      if(m.chaseTime>=2.4-.15*stage)m.moveIndex=0;
    }
    const canCast=window.BossMoves.book[m.key]&&(m.moveIndex??0)<2&&Math.abs(dx)<W*.85;
    if(canCast||distance<ready&&Math.abs(dy)<(m.key==='lantern'?95:34)){
      if(m.wait===0)telegraph(m);
      continue;
    }
    const norm=Math.max(1,Math.hypot(dx,dy*1.35))/(slowed?.65:1);
    m.face=Math.sign(dx)||m.face;m.walking=true;
    m.x=clamp(m.x+dx/norm*m.speed*dt,minX,maxX);
    m.y=clamp(m.y+dy/norm*m.speed*.82*dt,minY,maxY);
  }
  mobs=mobs.filter(m=>m.hp>0);
}
function launchBolt(bolt){
  projectiles.push({...bolt,source:hero,sourceFace:p.face,empowered:p.ultimate>0});
}
function updateProjectiles(dt){
  for(const bolt of projectiles){
    const source=bolt.source??hero;
    if(bolt.wind&&bolt.delay>0&&window.WANDI.waitingToFire(bolt,dt,false))continue;
    if(bolt.ice){updateIceBolt(bolt,dt);continue;}
    bolt.life-=dt;
    bolt.x+=bolt.vx*dt;bolt.y+=bolt.vy*dt;
    if(bolt.wind){
      const wall=bolt.kind==='gust',dir=Math.sign(bolt.vx);
      for(const m of mobs){
        if(m.hp<=0||bolt.hits.has(m)||Math.abs(m.x-bolt.x)>bolt.size+12||(!wall&&Math.abs(m.y-bolt.y)>bolt.size+14))continue;
        bolt.hits.add(m);hit(m,bolt.damage,m.x-dir,wall?990:65,'bolt',source,dir,bolt.empowered);
      }
      continue;
    }
    if(bolt.kind==='ward'){bolt.x=bolt.owner.x;bolt.y=bolt.owner.y;continue;}
    if(bolt.kind==='pillar'){
      bolt.age+=dt;
      if(!bolt.landed&&bolt.age>=bolt.delay+.09){
        bolt.landed=true;
        const {dx,dy,rx,ry,width,start,end}=bolt;
        const px=bolt.x+dx*rx*end,py=bolt.y+dy*ry*end;
        electricSparks(px,py,18,190);
        for(const m of mobs){
          const along=dx?(m.x-bolt.x)*dx/rx:(m.y-bolt.y)*dy/ry;
          const across=dx?m.y-bolt.y:m.x-bolt.x;
          if(m.hp<=0||bolt.hits.has(m)||along<start||along>end||Math.abs(across)>width)continue;
          bolt.hits.add(m);hit(m,bolt.damage,bolt.x,70,'bolt',source,bolt.sourceFace,bolt.empowered);paralyze(m,1);
        }
      }
      continue;
    }
    if(bolt.kind==='meteor'){
      if(bolt.life<=0){
        area(bolt.x,bolt.y,bolt.rx,bolt.ry,bolt.damage,145,bolt);
        effect('ring',bolt.x,bolt.y,bolt.rx,bolt.ry,.46,source.light);
        for(const offset of [-.7,-.36,0,.36,.7])
          effect('flame',bolt.x+offset*bolt.rx,bolt.y,bolt.rx*.17,bolt.rx*.66,.54,source.color);
        particles(bolt.x,bolt.y,source.light,32,bolt.rx*2.4);
        shake=Math.max(shake,.31);
      }
      continue;
    }
    if(bolt.rx){
      bolt.pulse-=dt;
      if(bolt.life>0&&bolt.pulse<=0){
        bolt.pulse+=.28;
        for(const m of mobs){
          if(m.hp<=0||Math.abs(m.x-bolt.x)>bolt.rx||Math.abs(m.y-bolt.y)>bolt.ry)continue;
          if(bolt.kind!=='wall'&&((m.x-bolt.x)/bolt.rx)**2+((m.y-bolt.y)/bolt.ry)**2>1)continue;
          if(bolt.kind==='trail'&&clock<(m.trailHeatUntil??0))continue;
          if(bolt.kind==='trail')m.trailHeatUntil=clock+.25;
          hit(m,bolt.damage,bolt.x,0,'',source,bolt.sourceFace,bolt.empowered);
        }
      }
      continue;
    }
    if(bolt.kind==='air'){
      bolt.z=bolt.startZ*Math.max(0,bolt.life/bolt.total);
      if(bolt.life<=0||bolt.x<=edge||bolt.x>=roadEnd){
        bolt.x=clamp(bolt.x,edge,roadEnd);
        area(bolt.x,bolt.y,55,30,bolt.damage,122,bolt);
        effect('ring',bolt.x,bolt.y,55,30,.34,source.color);
        if(source===cast.bird)effect('flame',bolt.x,bolt.y,13,38,.31,source.color);
        particles(bolt.x,bolt.y,source===cast.bird?source.light:'#c9fbff',20,180);
        bolt.life=0;
      }
      continue;
    }
    if(bolt.life<=0)continue;
    if(bolt.kind==='thrust'){
      for(const m of mobs){
        if(m.hp<=0||bolt.hits.has(m)||Math.abs(m.x-bolt.x)>(m.kind.name?40:27)||Math.abs(m.y-bolt.y)>(m.kind.name?42:30))continue;
        bolt.hits.add(m);
        hit(m,bolt.damage,bolt.x-Math.sign(bolt.vx),132,'thrust',source,bolt.sourceFace,bolt.empowered);
      }
      continue;
    }
    for(const m of mobs){
      const extra=Math.max(0,(bolt.radius??10)-10);
      if(m.hp<=0||bolt.hits?.has(m)||Math.abs(m.x-bolt.x)>(m.kind.name?32:15)+extra||Math.abs(m.y-bolt.y)>(m.kind.name?30:17)+extra)continue;
      if(bolt.kind==='thunderWave'){
        const rx=63+bolt.rank*12,ry=37+bolt.rank*7;
        for(const nearby of mobs){
          if(nearby.hp<=0||((nearby.x-m.x)/rx)**2+((nearby.y-m.y)/ry)**2>1)continue;
          hit(nearby,bolt.damage,m.x,40,'bolt',source,bolt.sourceFace,bolt.empowered);
          paralyze(nearby,2);
        }
        effect('ring',m.x,m.y,rx,ry,.34,'#ebffff');
        bolt.life=0;break;
      }
      hit(m,bolt.damage,bolt.x-Math.sign(bolt.vx),51,'bolt',source,bolt.sourceFace,bolt.empowered);
      bolt.hits?.add(m);
      if(bolt.kind==='fire')effect('flame',m.x,m.y-20,10,30,.23,source.color);
      bolt.life=0;
      break;
    }
  }
  projectiles=projectiles.filter(b=>b.life>0&&b.x>=0&&b.x<=roadEnd+35&&b.y>=top-25&&b.y<=bottom+22);
}
function updateCoins(dt){
  coins=coins.filter(coin=>{
    const {deck}=coin;
    coin.x=clamp(coin.x+coin.vx*dt,deck?deck.x1+4:edge,deck?deck.x2-4:roadEnd);
    coin.y=clamp(coin.y+coin.vy*dt,deck?deck.y1+4:top,deck?deck.y2-4:bottom);
    coin.vx*=1-5*dt;coin.vy*=1-5*dt;
    const collector=nearestPlayer(coin.x,coin.y);
    if(Math.hypot(collector.x-coin.x,(collector.y-coin.y)*1.4)>16)return true;
    if(collector===p)exp(coin.xp);else withPartner(()=>exp(coin.xp));
    beep(640,1000,.12,.035,'sine');
    return false;
  });
}
function collectSupplies(){
  supplyCrates=supplyCrates.filter(crate=>{
    let recipient=null, nearest=31;
    for(const player of players()){
      const model=player===p?character:cast[partnerKey].model;
      const maxHp=model.forms[player.level].hp;
      if(player.hp<=0||player.hp>=maxHp||player.jump>0)continue;
      const distance=Math.hypot(player.x-crate.x,(player.y-crate.y)*1.4);
      if(distance>=nearest)continue;
      recipient={player,maxHp};
      nearest=distance;
    }
    if(!recipient)return true;
    const {player,maxHp}=recipient;
    const restored=Math.min(medicalRestore,maxHp-player.hp);
    player.hp+=restored;
    effect('ring',crate.x,crate.y,32,16,.4,'#84dec2');
    particles(crate.x,crate.y-14,'#beffe1',12,95);
    const name=player===p?hero.name:cast[partnerKey].name;
    announce(name+' · 生命 +'+Math.round(restored),1.4);
    beep(450,810,.22,.035);
    return false;
  });
}
function updateWave(dt){
  const wave=waves[stage];
  if(route==='travel'){
    if(Math.max(p.x,partner?.x??p.x)<fightX()-115)return;
    route='fight';spawnIn=.22;
    if(stage===2||stage===waves.length-1){
      supplyCrates.push({
        x:Math.round(fightX()-54+Math.random()*(gateOffset+18)),
        y:Math.round(top+22+Math.random()*(bottom-top-44))
      });
    }
    const restore=()=>{p.hp=Math.min(config().hp,p.hp+(segment===0?wave.health:0));};
    restore();withPartner(restore);
    announce(encounter().name+' · '+(segment===4?'首领战':'击退拦路尸群'),1.8);
    return;
  }
  if(route==='clear'){
    if(Math.max(p.x,partner?.x??p.x)<gateX()+55)return;
    spawnIndex=0;nextWave=-1;route='travel';
    if(segment<segmentsPerChapter-1){segment++;return;}
    segment=0;stage++;coins=[];supplyCrates=[];
    clearInput();
    for(const player of players()){
      player.dash=player.thrust=0;player.spin=null;
      if(stage===4){
        const d=seaDeckBounds();
        player.y=(d.y1+d.y2)/2;player.x=clamp(player.x,d.x1+30,d.x2-30);
      }
    }
    setMode('chapter');
    return;
  }
  const enemies=roster();
  if(spawnIndex<enemies.length){
    const next=kinds[enemies[spawnIndex]];
    if(mobs.length>=(partner?12:6)||next.name&&mobs.length)return;
    spawnIn-=dt;
    if(spawnIn<=0){
      const m=enemy(enemies[spawnIndex],spawnIndex);
      mobs.push(m);spawnIndex++;spawnIn=spawnIndex===enemies.length?0:(partner?.31:.44)-stage*.018;
      if(m.kind.name)announce(m.kind.name+'进入街区 · 躲开红色预警再反打',2.8);
      else if(m.kind.ranged)announce(m.kind.label+' · 离开预警区域',1.6);
    }
    return;
  }
  if(mobs.length)return;
  if(nextWave<0){nextWave=.43;return;}
  nextWave-=dt;
  if(nextWave>0)return;
  if(segment===segmentsPerChapter-1)fadeOutChapterMusic();
  if(stage===waves.length-1&&segment===segmentsPerChapter-1){
    clearInput();
    if(!endless){setMode('won');return;}
    endlessRound++;
    stage=segment=spawnIndex=spawnIn=camera=hitstop=0;
    nextWave=-1;route='travel';
    for(const actor of players())if(actor.rock)actor.rock.fx=[];
    coins=[];supplyCrates=[];projectiles=[];enemyShots=[];effects=[];specks=[];
    for(const [index,player] of players().entries()){
      Object.assign(player,{x:258-index*38,y:414+index*34,face:1,dash:0,thrust:0,spin:null,
        jump:0,z:0,flashLock:0,moving:false,anim:0,meleeStrike:null,combo:0,comboLeft:0});
    }
    setMode('chapter');
    return;
  }
  enemyShots=[];
  route='clear';
  announce(stage===4&&segment<3?'前路已打开 · 沿重叠走位带跳过断桥':'前路已打开 · 继续向右 →',2.4);
}
function rangedShotPosition(shot,time){
  const ratio=clamp(time/shot.travel,0,1);
  const x=shot.profile.arc?shot.x+(shot.targetX-shot.x)*ratio:shot.x+shot.face*shot.velocity*time;
  const height=shot.profile.arc?(1-ratio)*39+ratio*(shot.hover?shot.hover+22:0)+4*shot.profile.arc*ratio*(1-ratio):24+shot.hover;
  return {x,height};
}
function shotFootprint(key,impact){
  return {
    x:impact&&key==='produce'?96:34,
    y:impact&&key==='produce'?50:key==='brine'?24:16
  };
}
function updateEnemyShots(dt){
  enemyShots=enemyShots.filter(shot=>{
    const previous=rangedShotPosition(shot,shot.life);
    shot.life=Math.min(shot.travel,shot.life+dt);
    const {x,height}=rangedShotPosition(shot,shot.life);
    const blocks=(cx,cy,rx,ry)=>{
      const nearest=clamp(cx,Math.min(previous.x,x),Math.max(previous.x,x));
      return ((nearest-cx)/rx)**2+((shot.y-cy)/ry)**2<=1;
    };
    if(players().some(actor=>rock.blocks(actor,blocks))){
      particles(x,shot.y-height,'#ffc361',10,110);return false;
    }
    if(effects.some(f=>f.kind==='whip'&&f.life>0&&blocks(f.x,f.y,f.rx,f.ry))||
       projectiles.some(b=>b.kind==='thrust'&&b.life>0&&blocks(b.x,b.y,30,26))){
      electricSparks(x,shot.y-height,12,160);return false;
    }
    if(projectiles.some(b=>b.kind==='barrier'&&Math.min(previous.x,x)<=b.x+b.rx&&Math.max(previous.x,x)>=b.x-b.rx&&Math.abs(shot.y-b.y)<=b.ry)){
      particles(x,shot.y-height,'#c4f3ff',8,80);return false;
    }
    const impact=shot.life>=shot.travel;
    const radius=shotFootprint(shot.key,impact);
    let direct=false;
    for(const player of players()){
      const lowSplash=impact&&shot.key==='produce'&&!shot.hover&&player.z<20;
      const correctHeight=lowSplash||height>=player.z-4&&height<=player.z+52;
      const hit=Math.abs(player.x-x)<radius.x&&Math.abs(player.y-shot.y)<radius.y&&correctHeight;
      if(hit)damage(shot.power,player,shot.x);
      direct||=hit;
    }
    if(impact)effect('ring',x,shot.y-height,radius.x,radius.y,.27,shot.profile.color);
    return !impact&&!direct&&x>0&&x<roadEnd+120;
  });
}
function drawEnemyShot(shot){
  const {x,height}=rangedShotPosition(shot,shot.life);
  const {height:before}=rangedShotPosition(shot,Math.max(0,shot.life-.02));
  const tilt=shot.key==='produce'?shot.life*13:Math.atan2(before-height,shot.velocity*.02);
  if(shot.profile.arc)ring(x,shot.y,13,4,'#17162388',true);
  ctx.save();ctx.translate(Math.round(x),Math.round(shot.y-height));ctx.scale(shot.face,1);ctx.rotate(tilt);
  ranged.weapon(ctx,shot.key);ctx.restore();
}
function update(dt){
  elapsed+=dt;
  if(hitstop>0){hitstop=Math.max(0,hitstop-dt);return;}
  updatePlayer(dt);
  withPartner(()=>updatePlayer(dt));
  if(partner){
    p.x=Math.min(p.x,partner.x+420);
    partner.x=Math.min(partner.x,p.x+420);
  }
  const center=partner?(p.x+partner.x)*.5:p.x;
  const cameraTarget=clamp(center-W*.42,0,(route==='fight'?gateX():roadEnd)+194-W);
  camera+=(cameraTarget-camera)*Math.min(1,dt*10);
  if(stage===4){
    for(const player of players()){
      if(player.ultimate<=0&&player.jump<=0&&!onSeaPlatform(player.x,player.y)){
        player.hp=0;player.drowned=true;
      }
    }
  }
  updateProjectiles(dt);
  updateEnemyShots(dt);
  updateEnemies(dt);
  updateCoins(dt);
  collectSupplies();
  if(players().some(player=>player.hp<=0)){clearInput();hud();setMode('dead');return;}
  updateWave(dt);
  hud();
}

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
function roadArt(){
  if(stage===4){
    for(const [index,deck] of seaPlatforms.entries()){
      if(deck.x2<camera||deck.x1>camera+W)continue;
      window.CHAPTER_MAPS.deck(ctx,deck,camera);
      const next=seaPlatforms[index+1];
      if(!next)continue;
      const lane=(Math.max(deck.y1,next.y1)+Math.min(deck.y2,next.y2))/2;
      for(const x of [deck.x2-25,next.x1+11]){
        path([[x,lane-11],[x+9,lane],[x,lane+11]],'#ffe09a',3);
      }
    }
  }
  if(route==='fight'){
    const x=gateX()+12;
    ctx.save();
    ctx.globalAlpha=.64+.11*Math.sin(clock*7);
    path([[x,top-25],[x,bottom+15]],'#ff906a',4);
    for(let y=top-12;y<bottom+12;y+=18)path([[x-9,y-4],[x+9,y+4]],'#ffc17e',3);
    ctx.restore();
  }else if(mode==='run'){
    const x=Math.min(camera+W-78,p.x+320);
    ctx.save();ctx.globalAlpha=.65+Math.sin(clock*6)*.19;
    for(const offset of [-15,13])path([[x+offset-12,bottom-27],[x+offset,bottom-16],[x+offset-12,bottom-5]],'#ffdf88',4);
    ctx.restore();
  }
}
function threat(m){
  const a=m.attack;
  if(!a)return;
  if(a.kind==='signature'){window.BossMoves.groundArt(ctx,a);return;}
  if(a.kind==='ranged'){
    const progress=1-a.life/a.total;
    const arc=m.kind.arc;
    const x=m.x+a.face*24;
    const end=arc?x+a.face*Math.max(34,(a.x-x)*a.face):x+a.face*m.kind.range*1.42;
    const impact=shotFootprint(m.key,true);
    if(arc){
      const height=a.hover?a.hover+22:0;
      ring(end,a.y-height,impact.x,impact.y,'#ec8569',false,2);
    }else{
      const y=a.y-24-a.hover;
      rect(Math.min(x,end),y-impact.y,Math.abs(end-x),impact.y*2,'#ee8f7433');
      path([[x,y],[x+(end-x)*progress,y]],'#ffb175',3);
      ring(end,y,impact.x,impact.y,'#ec8569',false,2);
    }
    return;
  }
  const strength=1-a.life/a.total;
  if(a.kind==='flash'){
    const color=lanternFlash.color;
    ctx.save();
    ctx.globalAlpha=.18+strength*.14;
    ring(a.x,a.y,a.rx,a.ry,color,true);
    ctx.globalAlpha=1;
    ring(a.x,a.y,a.rx,a.ry,color,false,3);
    rect(a.x-34,a.y-5,68,10,'#251d2d');
    rect(a.x-31,a.y-2,62*strength,4,color);
    ctx.restore();
    return;
  }
  const color=strength>.71?'#ff9a69':'#fb7c73';
  const isLine=a.kind==='charge'||a.kind==='pulse';
  ctx.save();
  ctx.globalAlpha=.15+strength*.35;
  if(isLine)rect(a.x-a.rx,a.y-a.ry,a.rx*2,a.ry*2,color);
  else ring(a.x,a.y,a.rx,a.ry,color,true);
  ctx.globalAlpha=.76;
  if(isLine){
    path([[a.x-a.rx,a.y-a.ry],[a.x+a.rx,a.y-a.ry],[a.x+a.rx,a.y+a.ry],[a.x-a.rx,a.y+a.ry],[a.x-a.rx,a.y-a.ry]],color,2);
    if(a.kind==='charge')for(let x=a.x-a.rx+19;x<a.x+a.rx-8;x+=31){
      path([[x-a.face*7,a.y-9],[x+a.face*4,a.y],[x-a.face*7,a.y+9]],color,2);
    }
  }else ring(a.x,a.y,a.rx,a.ry,color,false,2);
  ctx.restore();
}
const zombieSheet=new Image();
zombieSheet.src='素材库/敌人/zombie.png';
const bossStrikeSheet=new Image();
bossStrikeSheet.src='素材库/敌人/boss-strikes.png';
const zombieFrames={walker:0,racer:1,guard:2,drowned:1,jaw:3,lantern:4};
const bossImages=Object.fromEntries(['farmer','officer','cart','jaw','kraken','lantern'].map((key,i)=>{
  const img=new Image();img.src='素材库/首领/首领'+(i+1)+'.png';return [key,img];
}));
function startBossStrike(m){
  m.strikeStart=elapsed;
  m.strikeFace=m.face;
}
function poseBoss(m,strikeAge){
  const jaw=m.key==='jaw';
  if(m.attack){
    const windup=clamp(1-m.attack.life/m.attack.total,0,1);
    const load=windup*(2-windup);
    ctx.transform(1,0,(jaw?.17:-.06)*load,1-(jaw?.13:.06)*load,0,0);
  }else if(strikeAge<.2){
    const extension=1-Math.min(strikeAge*5,1);
    ctx.transform(1,0,-.10*extension,1,Math.round((jaw?9:3)*extension),0);
  }else if(strikeAge<.46){
    const recovery=(1+Math.cos(Math.PI*(strikeAge-.2)/.26))*.5;
    ctx.transform(1,0,.09*recovery,1-.07*recovery,-Math.round(4*recovery),0);
  }
}
function paintZombie(m,boss,fast,bossStrike){
  const frame=zombieFrames[m.key], width=80, height=96;
  const stride=m.walking&&!reduce?Math.sin(clock*(fast?21:12)+m.x*.02):0;
  const phase=m.attack&&!boss?1-m.attack.life/m.attack.total:0;
  const recoil=Math.sin(Math.PI*Math.min(phase/.7,1));
  const lunge=Math.max(0,(phase-.7)/.3);
  const bodyScale=boss?.83:.66;
  ctx.save();
  // The atlas faces left, while positive local x follows the attack direction.
  ctx.transform(-1,0,.12*recoil-.23*lunge,1,Math.round(lunge*8),-Math.round(Math.abs(stride)*2));
  if(m.key==='drowned')ctx.filter=m.blink>0?'hue-rotate(105deg) brightness(1.35)':'hue-rotate(105deg) saturate(1.35)';
  else if(m.blink>0)ctx.filter='brightness(1.35)';
  const image=bossStrike?bossStrikeSheet:zombieSheet;
  const sourceX=bossStrike?(m.key==='jaw'?0:width):frame%3*width;
  const sourceY=bossStrike?0:Math.floor(frame/3)*height;
  ctx.drawImage(image,sourceX,sourceY,width,height,
    -width*bodyScale/2,-94*bodyScale,width*bodyScale,height*bodyScale);
  ctx.restore();
}
function drawMob(m){
  const boss=Boolean(m.kind.name), guard=m.key==='guard', fast=m.key==='racer';
  const hasSprite=zombieSheet.naturalWidth===240&&zombieSheet.naturalHeight===192;
  const strikeAge=elapsed-(m.strikeStart??-Infinity);
  const bossStrike=boss&&strikeAge<.2&&bossStrikeSheet.naturalWidth===160&&bossStrikeSheet.naturalHeight===96;
  const face=boss&&strikeAge<.46?m.strikeFace:m.face;
  ring(m.x,m.y+3,boss?46:25,boss?13:8,'#090f204f',true);
  if(m.key==='drowned'){
    const spread=reduce?0:(clock*27+m.x*.13)%12;
    ring(m.x,m.y+2,19+spread,5+spread*.34,'#70ded38a',false,2);
  }
  ctx.save();
  ctx.translate(Math.round(m.x),Math.round(m.y));ctx.scale(m.kind.size*face,m.kind.size);
  if(m.blink>0&&Math.floor(clock*26)%2===0)ctx.globalAlpha=.68;
  if(boss)poseBoss(m,strikeAge);
  if(m.kind.ranged){
    const sinceRelease=(elapsed-(m.releasedAt??-Infinity))*enemyAttackScale;
    const pose=m.attack?(m.attack.life>m.attack.total*.48?1:2):
      sinceRelease<.14?3:sinceRelease<.34?4:m.walking?5+Math.floor(clock*7)%2:0;
    ranged.draw(ctx,m.key,pose);
  }else if(boss&&bossImages[m.key]?.naturalWidth){
    const sprite=bossImages[m.key],h=m.key==='lantern'?79:m.key==='kraken'?54:62,w=h*sprite.naturalWidth/sprite.naturalHeight;
    const step=m.walking&&!reduce?Math.sin(clock*8+m.x*.02):0;
    ctx.scale(-1,1);
    const active=m.attack,signature=active?.kind==='signature';
    const kind=active?.kind??m.lastBaseKind;
    const row=signature?active.index:m.key==='lantern'&&kind==='slam'?3:m.key==='lantern'&&kind==='pulse'?4:2;
    const age=signature?active.total-active.life:0;
    const frame=signature?(age<active.windup?0:active.life>.32?1:2):active?0:strikeAge<.18?1:2;
    if(!(active||strikeAge<.45)||!window.BossMoves.sprite(ctx,m,row,frame,h*1.12)){
      ctx.drawImage(sprite,-w/2,-h-Math.abs(step)*1.4,w,h);
    }
  }else if(hasSprite&&m.key in zombieFrames||bossStrike)paintZombie(m,boss,fast,bossStrike);
  else paintFallbackZombie(m,boss,guard,fast);
  ctx.restore();
  if(!boss && m.hp<m.maxHp){
    const barY=m.y-(hasSprite?Math.ceil(m.kind.size*63)+7:78);
    rect(m.x-15,barY,30,4,'#1a1725ab');
    rect(m.x-15,barY,30*m.hp/m.maxHp,3,'#fa9b79');
  }
}
function paintFallbackZombie(m,boss,guard,fast){
  const w=m.walking?Math.round(Math.sin(clock*(fast?21:12)+m.x*.02)*3):0, attack=m.attack!==null;
  const armor=m.blink>0?'#ddd9cd':boss?'#745768':guard?'#525a79':fast?'#526c61':'#576369';
  const edge='#222237',skin=m.blink>0?'#fff1c9':boss?'#a5ab91':'#9aa78f';
  poly([[-10,-20],[-14+w,-6],[-18+w,-3],[-18+w,0],[-7+w,0],[-4,-6],[-2,-13],[2,-14],[3,-7],[-1-w,-3],[0-w,0],[11-w,0],[13-w,-4],[13,-21]],edge);
  poly([[-8,-18],[-11+w,-6],[-7+w,-6],[-3,-15],[4,-16],[5,-8],[9-w,-4],[11-w,-5],[10,-20]],'#3d435e');
  blockFoot(w);
  const width=boss?21:guard?15:fast?9:12, shoulder=boss?-45:-34, chest=boss?-41:-30;
  poly([[-width,shoulder],[-9,shoulder-5],[11,shoulder-5],[width,shoulder],[width-4,-21],[8,-16],[-11,-17],[-width+3,-23]],edge);
  poly([[-width+3,chest-4],[-6,shoulder-3],[10,shoulder-3],[width-3,chest-4],[width-6,-23],[7,-19],[-8,-20],[-width+6,-24]],armor);
  poly([[-8,shoulder-2],[-3,shoulder+7],[-5,-23],[-11,-22],[-10,-32]],boss?'#ad766b':'#707989');
  if(guard||boss){
    rect(-width,shoulder+1,width+4,4,'#ac7477');
    rect(-width+2,shoulder+1,3,3,'#e2b792');
  }
  const hand=width+(attack?17:8), hy=chest+(attack?5:17);
  poly([[width-8,shoulder],[width+1,shoulder+4],[hand+2,hy],[hand,hy+6],[hand-7,hy+6],[width-8,chest+3]],edge);
  poly([[width-6,shoulder+2],[width,shoulder+6],[hand,hy+1],[hand-2,hy+4],[hand-6,hy+3],[width-6,chest+2]],skin);
  const headY=shoulder-(boss?9:8);
  ctx.save();ctx.translate(5,headY);
  poly([[-12,-8],[-8,-13],[8,-13],[13,-9],[15,3],[12,8],[-5,9],[-10,5]],edge);
  poly([[-10,-7],[-6,-11],[7,-11],[11,-8],[13,3],[10,7],[-5,7],[-8,3]],skin);
  poly([[-10,-7],[-7,-13],[5,-14],[9,-10],[5,-8],[-3,-6],[-7,-1]],boss?'#79546c':fast?'#536d6a':'#5c6476');
  rect(6,-4,6,3,boss?'#ffa375':'#eacb79');rect(8,-4,2,2,'#ffefac');
  rect(4,4,9,3,'#4d3b52');
  if(m.key==='jaw'){rect(1,6,15,3,'#ab9ba3');rect(7,4,3,3,'#e2d0bf');}
  if(m.key==='lantern'){
    poly([[-16,-9],[-16,-15],[-6,-24],[4,-25],[11,-21],[15,-14],[13,-9]],'#82576e');
    rect(-4,-20,11,8,'#ffb880');rect(-1,-19,5,4,'#ffe9a4');
    path([[-7,-23],[1,-27],[10,-22]],'#bb7d84',2);
  }
  ctx.restore();
  function blockFoot(step){
    rect(-17+step,-3,10,2,'#697284');rect(-1-step,-3,11,2,'#758295');
  }
}
// Draw successive layers along one path so the core and casing stay registered.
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
function effectArt(f){
  const t=1-f.life/f.total, o=Math.max(0,f.life/f.total);
  ctx.globalAlpha=o;
  const {x,y,rx,ry,color}=f;
  if(f.kind==='ash'){
    ctx.save();
    ctx.beginPath();ctx.rect(x-60,y-f.h*(1-t),120,f.h*(1-t)+3);ctx.clip();
    ctx.filter='grayscale(1) brightness(.62)';
    drawMob(f.actor);
    ctx.restore();
  }else if(f.kind==='trigram'){
    ring(x,y,rx,ry,'#343442',true);ring(x,y,rx,ry,color,false,1);drawTrigram(x,y,Math.floor(f.seed)%8);
  }else if(f.kind==='siphon'){
    const a=t*t;ring(x+rx*a,y+ry*a-14*Math.sin(Math.PI*t),4,3,'#fff2ca',true);
  }else if(f.kind==='talons'){
    ctx.save();ctx.translate(x,y);ctx.scale(f.face,1);
    for(let i=0;i<3;i++){
      const dx=i*8-11,dy=i*4-5;
      ctx.save();ctx.translate(dx+t*11,dy);
      poly([[20,-23],[15,-10],[0,7],[-27,18],[-9,4],[8,-9]],'#5088ba');
      poly([[20,-23],[12,-8],[-3,6],[-24,16],[-6,3]],'#fff2bc');
      ctx.restore();
    }
    ctx.restore();
  }else if(f.kind==='whip'){
    drawCableSweep(f,t);
  }else if(f.kind==='iceBurst'){iceCrystal(x,y,rx*(1-t*.4),ry*(1-t*.5));}else if(f.kind==='ring'){
    ring(x,y,rx*(.44+t*.56),ry*(.44+t*.56),color,false,t<.3?4:2);
    if(t<.45)ring(x,y,rx*(.30+t),ry*(.30+t),fiery()&&color===hero.color?hero.light:'#e7faff',false,1.8);
  }else if(f.kind==='flame'&&fireSprite(4,x,y+3,rx*2.35,ry*(.60+.48*Math.sin(t*Math.PI)),Math.round(f.seed)%2===1)){
    // The common effect opacity fades the plume after impact.
  }else if(f.kind==='flame'){
    const width=rx*(.6+t*.9), height=ry*(.55+Math.sin(t*Math.PI*.8)*.85);
    const bend=Math.sin(f.seed)*width;
    poly([[x-width,y-3],[x-width*.9,y-height*.48],[x-width*.35,y-height*.35],[x+bend,y-height],[x+width*.43,y-height*.43],[x+width*.87,y-height*.56],[x+width,y-6],[x+width*.35,y+2]],color);
    poly([[x-width*.53,y-3],[x-width*.38,y-height*.33],[x+bend*.42,y-height*.62],[x+width*.25,y-height*.30],[x+width*.56,y-5],[x+width*.14,y]],hero.light);
  }else if(f.kind==='lightning'){
    const offset=Math.round(f.seed);
    const points=[[x-19,y-285],[x+18+offset%23,y-218],[x-13,y-137],[x+20-offset%16,y-76],[x,y]];
    path(points,color,t<.35?9:4);
    path(points,'#ffffff',2);
    path([[x+4,y-101],[x-13,y-65],[x-49,y-30]],color,3);
    path([[x,y-18],[x+31,y-25],[x+44,y-16]],color,2);
  }else if(f.kind==='impact'){
    const spread=.6+t*.75, direction=f.face;
    ring(x,y,rx*.95*spread,ry*.8*spread,color,false,2);
    for(let i=-2;i<=2;i++){
      const endX=x+direction*(rx+(2-Math.abs(i))*8)*spread,yOffset=i*ry*.38;
      path([[x+direction*9,y+yOffset*.35],[endX,y+yOffset*spread]],color,i===0?5:2);
    }
    if(t<.5)poly([[x-rx*.31,y],[x,y-ry*.62],[x+rx*.34,y],[x,y+ry*.55]],'#fff7d7');
  }else{
    ctx.beginPath();
    ctx.ellipse(x,y,rx*(.80+t*.4),ry,f.face*.27,f.face===1?-1.07:1.97,f.face===1?1.08:4.16);
    ctx.lineWidth=t<.4?5:3;ctx.strokeStyle=color;ctx.stroke();
  }
  ctx.globalAlpha=1;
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
    const age=(b.age-b.delay)/.58;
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
  if(b.crystal){
    const chestHeight=39, lift=Math.max(0,1-(boltLife-b.life)/.20);
    const y=b.y-chestHeight-(b.z-chestHeight)*lift**2;
    const ultimate=b.crystal==='seraph';
    const edge=ultimate?'#b6a2ff':'#38b3f2';
    const light=ultimate?'#fff3b7':'#a7f5ff';
    const drift=reduce?0:Math.round(Math.sin(b.life*34)*4);
    path([[b.x-face*35,y+drift],[b.x-face*26,y-5],[b.x-face*19,y+3],[b.x-face*11,y]],edge,3);
    path([[b.x-face*25,y-6],[b.x-face*19,y-9],[b.x-face*12,y-4]],light,2);
    ctx.save();
    ctx.translate(Math.round(b.x),Math.round(y));
    poly([[-7,-11],[6,-11],[12,-5],[12,6],[6,12],[-6,12],[-12,6],[-12,-5]],'#263e68');
    poly([[-6,-9],[6,-9],[10,-4],[10,5],[5,10],[-5,10],[-10,5],[-10,-4]],edge);
    poly([[-6,-9],[5,-9],[7,-4],[2,0],[-6,-2],[-10,-4]],light);
    poly([[-5,0],[2,2],[8,-2],[8,4],[4,8],[-4,8]],ultimate?'#878ef3':'#278dd4');
    b.source.model.bolt(ctx,0,-1,.85,'#f7ffff');
    ctx.restore();
    return;
  }
  const y=b.y-b.z;
  path([[b.x-face*24,y+4],[b.x-face*9,y-5],[b.x,y],[b.x+face*8,y-4]],'#65d8ff',5);
  path([[b.x-face*13,y+4],[b.x-face*6,y-3],[b.x+face*10,y]],'#ecfbff',2);
}
function drawPlayer(){
  if(p.spin){
    const phase=1-p.spin.remaining/.39;
    const pulse=Math.sin(Math.PI*phase);
    const frame=reduce?0:Math.floor(phase*7)%2;
    ring(p.x,p.y,50+pulse*4,24,'#fe882a60',true);
    if(!fireSprite(frame,p.x,p.y+6,103+pulse*10,124+pulse*17,p.face<0))
      for(let i=0;i<6;i++)ring(p.x,p.y-i*17,15+i*6,7+i,hero.color,false,5);
    return;
  }
  ring(p.x,p.y+2,24+p.level*7,8+p.level*1.3,p.flying?'#10162657':'#0b10238a',true);
  if(controlsLocked())ring(p.x,p.y+2,30+p.level*7,12+p.level*1.3,lanternFlash.color,false,3);
  if(earth())rock.art(ctx,p,clock);
  if(p.ultimate>0&&!earth()&&!strong()){
    ctx.save();
    ring(p.x,p.y,82+Math.sin(clock*12)*5,28,fiery()?hero.color:'#54bffb',false,3);
    ring(p.x,p.y,64,23,fiery()?hero.light:'#c6f8ff',false,1);
    for(let i=0;i<5;i++){
      const k=clock*(reduce?0:8)+i*1.257;
      const x=p.x+Math.sin(k)*82,y=p.y-26+Math.cos(k)*24-p.z;
      if(fiery()){
        poly([[x-8,y+6],[x-6,y-4],[x+1,y],[x+4,y-16],[x+10,y-3],[x+7,y+6]],i%2?hero.light:hero.color);
      }else path([[x-12,y+17],[x+2,y+4],[x-3,y],[x+13,y-19]],i%2?'#fff0b2':'#8deeff',3);
    }
    ctx.restore();
  }
  character.draw(ctx,p,reduce?0:clock);
}
function drawSupplyCrate(crate){
  const x=Math.round(crate.x), y=Math.round(crate.y);
  ring(x,y+3,27,8,'#09101fa8',true);
  poly([[x-23,y-24],[x-16,y-32],[x+19,y-32],[x+25,y-25],[x+25,y-7],
    [x+20,y-2],[x-22,y-2],[x-26,y-7],[x-26,y-20]],'#151c28');
  poly([[x-24,y-22],[x-16,y-30],[x+18,y-30],[x+23,y-23],[x-19,y-23]],'#796250');
  rect(x-23,y-21,46,16,'#4d4445');
  rect(x-21,y-19,42,3,'#967354');
  rect(x-21,y-9,42,2,'#282b37');
  rect(x-18,y-26,4,22,'#77838a');
  rect(x+15,y-29,5,25,'#67767b');
  rect(x-17,y-25,2,6,'#bed0c8');
  rect(x+16,y-28,2,6,'#a3bac0');
  rect(x-9,y-24,19,16,'#1c383a');
  rect(x-8,y-23,17,14,'#315858');
  rect(x-2,y-22,5,12,'#c8f0d4');
  rect(x-6,y-18,13,4,'#c8f0d4');
  rect(x+21,y-17,2,3,'#f5ca82');
}
function draw(){
  ctx.setTransform(.5,0,0,.5,0,0);ctx.imageSmoothingEnabled=false;
  const menuScene=mode==='title'||mode==='select';
  window.CHAPTER_MAPS.draw(ctx,menuScene?5:stage,menuScene?0:camera,W,H,clock,!reduce);
  if(menuScene)return;
  ctx.save();
  if(shake>0&&!reduce)ctx.translate(Math.round(Math.sin(clock*116)*shake*35),Math.round(Math.cos(clock*82)*shake*23));
  ctx.translate(-Math.round(camera),0);
  roadArt();
  for(const m of mobs)threat(m);
  for(const c of coins){
    const y=c.y-9-Math.sin(clock*8+c.x*.038)*4;
    ring(c.x,c.y,9,3,'#161a2d88',true);
    poly([[c.x,y-8],[c.x+6,y],[c.x,y+6],[c.x-6,y]],'#ffcc65');
    poly([[c.x,y-7],[c.x+2,y-1],[c.x,y+6],[c.x-2,y-1]],'#fff2bd');
  }
  for(const actor of [...mobs,...players(),...players().filter(player=>player.ultimate>0&&player.mercenary).map(player=>player.mercenary),...supplyCrates].sort((a,b)=>a.y-b.y)){
    if(actor===p)drawPlayer();
    else if(actor===partner)withPartner(drawPlayer);
    else if(actor.mercenary===true)window.KULA.sprite(ctx,6,actor.x+(actor.anim>0?3:0)*actor.face,actor.y-actor.z,87,actor.face);
    else if(actor.kind){
      if(actor.stone>0){ctx.save();ctx.filter='grayscale(1) sepia(.7)';}
      drawMob(actor);
      if(actor.stone>0)ctx.restore();
      if(actor.paralyzed>0){
        const x=Math.round(actor.x),y=Math.round(actor.y-actor.kind.size*62);
        for(const side of [-1,1]){
          const dx=x+side*15,dy=y+(reduce?0:Math.round(3*Math.sin(clock*16+side)));
          rect(dx,dy,4,5,'#86eaff');rect(dx-3,dy+5,7,3,'#fffbc2');rect(dx-3,dy+8,3,4,'#86eaff');
        }
      }
      if(actor.bound>0)drawTrigram(actor.x,actor.y-35,5);
      if(actor.frozen>0)iceCrystal(actor.x,actor.y-22,25,39);
    }
    else drawSupplyCrate(actor);
  }
  for(const b of projectiles)boltArt(b);
  for(const shot of enemyShots)drawEnemyShot(shot);
  for(const f of effects)effectArt(f);
  drawSpecks();
  for(const player of players())if(player.might?.wave)might.reality(ctx,player);
  ctx.restore();
  if(flash>0&&!reduce){
    ctx.globalAlpha=flash*.39;rect(0,0,W,H,fiery()?hero.light:'#b3edff');ctx.globalAlpha=1;
  }
}
function drawSpecks(){
  for(const s of specks){
    ctx.globalAlpha=clamp(s.life/s.total,0,1);
    rect(Math.round(s.x),Math.round(s.y),s.size,s.size,s.color);
  }
  ctx.globalAlpha=1;
}
function decay(dt){
  flash=Math.max(0,flash-dt);shake=Math.max(0,shake-dt);
  decayArt(dt);
}
function decayArt(dt){
  effects=effects.filter(effect=>effect.life>0);
  for(const effect of effects){
    effect.life-=dt;
    if(effect.kind!=='whip'||effect.life<=0)continue;
    const t=1-effect.life/effect.total;
    if(Math.floor(t*15)===(effect.sparkFrame??-1))continue;
    effect.sparkFrame=Math.floor(t*15);
    const a=(1.14*(1-(1-t)**2)+.49)*Math.PI*2;
    electricSparks(effect.x+effect.face*Math.cos(a)*effect.rx,effect.y-22+Math.sin(a)*effect.ry,5,125);
  }
  specks=specks.filter(s=>s.life>0);
  for(const s of specks){s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=185*dt;}
}
function drawSelectionChick(choice){
  const portrait=ui['selection-portrait'];
  const brush=portrait.getContext('2d');
  brush.clearRect(0,0,96,96);
  brush.imageSmoothingEnabled=false;
  const accent=choice.color;
  const bar=(x,y,w,h,color)=>{brush.fillStyle=color;brush.fillRect(x,y,w,h)};
  for(const [y,width,color] of [[79,86,'#060c18'],[76,86,'#415675'],[74,80,'#1b293f'],[72,72,accent],[73,64,'#324760']]){
    bar(48-width/2,y,width,5,color);
  }
  bar(20,75,56,4,'#182940');
  bar(29,74,38,3,'#0a1424');
  for(const x of [9,14,79,84])bar(x,78,3,2,accent);
  bar(39,80,18,1,accent);
  choice.model.draw(brush,{x:48,y:75,z:0,level:0,ultimate:0,anim:0,face:-1,jump:0},clockUI);
}
function frame(now){
  if(mode==='select'&&coop)drawSeats();
  else if(mode==='select'&&!ui['selection-portrait'].hidden){
    drawSelectionChick(cast[ui['selection-play'].dataset.characterKey]);
  }
  const dt=last?clamp((now-last)/1000,0,.07):0;last=now;
  updateChapterMusic(dt);
  if(mode!=='pause'){clock+=dt;clockUI+=dt;decay(dt);}
  if(active()){
    lag+=dt;
    while(lag>=tick&&active()){update(tick);lag-=tick;}
  }else lag=0;
  if(!ui.notice.hidden&&clockUI>=noticeEnd)ui.notice.hidden=true;
  draw();requestAnimationFrame(frame);
}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const secondCode=partner&&secondaryBindings[e.code];
  const code=secondCode||e.code;
  const move=moveKeys[code],action=actionKeys[code],toggle=e.code==='Escape'||e.code==='KeyP';
  if(mode==='title'||mode==='select'){
    if(mode==='select'&&e.code==='Escape'){
      e.preventDefault();returnToMenu();
    }
    return;
  }
  if(!move&&!action&&!toggle)return;
  if(e.code==='Space'&&!active()&&e.target instanceof HTMLButtonElement)return;
  e.preventDefault();
  if(e.repeat)return;
  if(toggle){togglePause();return;}
  if(!active()){
    if(e.code==='Space')play();
    return;
  }
  const handle=()=>{
    if(controlsLocked())return;
    if(move){keyboard.add(code);tapDirection(move);}
    if(action==='l'&&earth())keyboard.add(code);
    if(action==='j'){
      keyboard.add(code);
      if(secondCode)secondaryAttackKeys.add(e.code);
    }
    if(action)use(action);
  };
  if(secondCode)withPartner(handle);else handle();
});
window.addEventListener('keyup',e=>{
  primaryKeys.delete(e.code);
  const released=secondaryBindings[e.code];
  secondaryAttackKeys.delete(e.code);
  if(released!=='KeyJ'||secondaryAttackKeys.size===0)secondaryKeys.delete(released);
});
window.addEventListener('blur',()=>{if(active())togglePause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())togglePause();});
for(const button of [...buttons,...document.querySelectorAll('[data-move]')]){
  button.addEventListener('pointerdown',e=>{
    if(!active()||controlsLocked()||e.button!==0)return;
    e.preventDefault();
    const {action,move}=button.dataset;
    if(move||action==='j'||action==='l'){
      button.setPointerCapture(e.pointerId);
      if(move){
        pads.set(e.pointerId,move);
        tapDirection(move);
      }else if(action==='l')touchGuard.add(e.pointerId);else touchAttack.add(e.pointerId);
    }
    if(action)use(action);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    button.addEventListener(type,e=>{pads.delete(e.pointerId);touchGuard.delete(e.pointerId);touchAttack.delete(e.pointerId);});
  }
  button.addEventListener('click',e=>{if(e.detail===0&&button.dataset.action)use(button.dataset.action);});
}
ui.play.addEventListener('click',play);
ui.restart.addEventListener('click',start);
ui.pause.addEventListener('click',togglePause);
function returnToMenu(){
  clearInput();
  setMode('title');
  ui.solo.focus({preventScroll:true});
}
ui.solo.addEventListener('click',()=>{coop=false;endless=false;partner=null;openSelection();});
ui.duo.addEventListener('click',()=>{coop=true;endless=false;partner=null;openSelection();});
ui.endless.addEventListener('click',()=>{coop=false;endless=true;partner=null;openSelection();});
ui['endless-duo'].addEventListener('click',()=>{coop=true;endless=true;partner=null;openSelection();});
ui['menu-return'].addEventListener('click',returnToMenu);
for(const button of characterButtons){
  button.addEventListener('click',()=>{if(mode==='select')previewCharacter(button);});
}
ui['selection-play'].addEventListener('click',()=>{
  const key=ui['selection-play'].dataset.characterKey;
  const choice=cast[key];
  if(mode!=='select'||!choice?.model)return;
  selected=key;
  hero=choice;
  character=hero.model;
  finalLevel=character.forms.length-1;
  start();
});
ui['select-return'].addEventListener('click',()=>{
  if(mode==='run'||mode==='title'||mode==='select')return;
  clearInput();
  camera=0;
  openSelection();
});
ui.audio.addEventListener('click',()=>{
  muted=!muted;span('audio',muted?'声音关':'声音开');ui.audio.setAttribute('aria-pressed',String(!muted));unlock();
  syncMusic();
});
const archive=document.getElementById('home-archive');
if(archive){
  const get=id=>document.getElementById('archive-'+id);
  const preview=get('preview'),previewContext=preview.getContext('2d');
  const elements=get('elements'),stages=get('stages'),skills=get('skills'),enemySelect=get('enemy');
  const phaseNames=['初始','初进化','进阶进化','超进化','究极进化'];
  const normalNames={walker:'普通僵尸',racer:'疾跑僵尸',guard:'重装僵尸',drowned:'水溺尸'};
  const skillRows={
    force:{...might.moves,air:[might.moves.air],combo:[might.moves.combo],shot:[...Array(3).fill(might.moves.shot),'空间宝石'],field:[...Array(3).fill(might.moves.field),'现实宝石','响指湮灭']},
    earth:rock.moves,
    wind:{air:['落叶斜射','双向落叶刃','三向枫刃','近身斜十字叶刃'],shot:['双发穿林风梭','双发穿林风梭','双旋风','大型双旋风'],field:['','双向风墙','双向枫墙','穿云三箭'],combo:['','汲风 · 敌方当前生命的 20% 转为能量']},
    neo:{
      air:['俯冲雷波'],shot:['雪白雷波 · 三向散射，命中麻痹'],field:['十字天雷 · 4 道','十字天雷 · 6 道','十字天雷 · 8 道','十字天雷 · 10 道','十字天雷 · 12 道'],
      combo:['电磁突刺','重型雷鞭 · 击退并拦截投掷物']
    },
    bird:{
      air:['俯冲火波','火焰能量场','俯冲火波'],shot:['扇形火弹','扇形火弹','斜十字火弹','大型斜十字火弹'],
      field:['近身火场','近身火场','纵深火墙','天降陨火','炽焰陨星'],combo:['回身点火','火焰旋风']
    },
    ice:{
      air:['斜射冰晶','大型斜射冰晶','冰霜吐息'],shot:['冰晶','大型冰晶','大型冰晶','回旋冰轮'],
      field:['小范围冰冻','扩大冰冻','冰墙 · 击退并拦截投掷物','滚动冰球'],combo:['冰牙突刺']
    },
    yin:{
      air:['八方散玉'],shot:['三向弧形气功波'],field:['','跟身阴阳阵 · 3.2 秒','跟身阴阳阵 · 4.0 秒','跟身阴阳阵 · 4.8 秒','跟身阴阳阵 · 5.6 秒'],
      combo:['八卦符文 · 沿路定身']
    }
  };
  let view='maps',category='chick',role='neo',phase=0,trigger='',demo=null,previousTime=0,opener;
  const value=(list,index)=>list[Math.min(index,list.length-1)];
  const enemyName=(key,kind)=>kind.label||kind.name||normalNames[key]||key;
  function button(parent,label,handler,pressed){
    const item=document.createElement('button');
    item.type='button';item.textContent=label;
    if(pressed!==undefined)item.setAttribute('aria-pressed',String(pressed));
    item.addEventListener('click',handler);parent.append(item);return item;
  }
  previewContext.imageSmoothingEnabled=false;
  // 选卡仅更新资料与链接，进入选角始终由独立链接触发。
  const arenas=[['temple','雨林神庙','雨林神庙暮庭'],['street','霓虹街区'],['farm','麦穗农场'],['bay','月潮海湾']];
  for(const panel of get('maps').querySelectorAll('[data-atlas]')){
    const chapters=panel.dataset.atlas==='chapters';
    const entries=chapters?waves.map((wave,i)=>({
      name:wave.name,src:CHAPTER_MAPS.maps[i].src,
      boss:kinds[wave.segments.at(-1).enemies.find(key=>kinds[key].name)].name,
      url:'素材库/场景/六章地图设定.html?chapter='+(i+1)
    })):arenas.map(([key,name,scene])=>({name,src:'素材库/场景/'+(scene||name)+'.png',url:'竞技场.html?map='+key}));
    const tiles=panel.querySelector('.atlas-tiles'),link=panel.querySelector('a');
    function select(index){
      const entry=entries[index];
      for(const [i,tile] of [...tiles.children].entries())tile.setAttribute('aria-pressed',String(i===index));
      panel.querySelector('strong').textContent=entry.name;
      if(chapters)panel.querySelector('small').textContent='首领 · '+entry.boss;
      link.href=gameLocale.link(entry.url);
    }
    entries.forEach(({name,src},i)=>{
      const tile=button(tiles,name,()=>select(i),false);
      const image=new Image();image.alt='';image.src=src;image.loading='lazy';
      const number=document.createElement('b');
      number.setAttribute('aria-hidden','true');number.textContent=String(i+1).padStart(2,'0');
      const label=document.createElement('span');label.append(tile.firstChild);
      tile.append(image,number,label);
    });
    select(0);
  }
  for(const tile of characterButtons){
    const key=tile.dataset.character;
    const item=button(elements,tile.dataset.element,()=>{role=key;phase=0;refresh();},false);
    item.dataset.archiveRole=key;
    item.style.setProperty('--index',tile.style.getPropertyValue('--index'));
    const symbol=document.createElement('span');symbol.className='element-symbol';symbol.setAttribute('aria-hidden','true');item.prepend(symbol);
    item.title=cast[key]?.name||'待开放';
    item.disabled=!cast[key];
    if(cast[key])item.lastChild.textContent=cast[key].name;
  }
  for(const [key,kind] of Object.entries(kinds)){
    const option=document.createElement('option');option.value=key;option.textContent=enemyName(key,kind);enemySelect.append(option);
  }
  enemySelect.addEventListener('change',refresh);
  let looping=!reduce;
  const replay=get('replay'),loop=get('loop'),progress=get('meter');
  loop.setAttribute('aria-pressed',String(looping));
  loop.onclick=()=>{looping=!looping;loop.setAttribute('aria-pressed',String(looping));if(looping)demo=null;};
  replay.onclick=()=>{demo=null;};
  function play(key){
    trigger=key;demo=null;
    for(const item of skills.children){
      const on=item.dataset.move===key;
      item.setAttribute('aria-pressed',String(on));
      if(on)get('playing').textContent=item.dataset.name;
    }
  }
  function move(key,label,name){
    const item=button(skills,'',()=>play(key),false);
    item.dataset.move=key;item.dataset.name=name.split(' · ')[0];
    if(category==='monster'){
      const cap=document.createElement('kbd');cap.textContent=label;
      item.append(cap,document.createTextNode(name));
      return;
    }
    const keys=document.createElement('span');
    keys.className='key-sequence';
    keys.setAttribute('aria-hidden','true');
    for(const token of label.replaceAll(' ','')){
      const separator=token==='→'||token==='/';
      const part=document.createElement(separator?'span':'kbd');
      part.textContent=token;
      keys.append(part);
    }
    const caption=document.createElement('span');
    caption.className='key-caption';
    caption.textContent=item.dataset.name;
    item.classList.toggle('double-tap',label.includes('/'));
    item.setAttribute('aria-label',label+' · '+name);
    if(name!==item.dataset.name)item.title=name;
    item.append(keys,caption);
  }
  function refresh(){
    const previous=trigger;trigger='';demo=null;
    archive.dataset.theme=view==='maps'?'maps':category;
    get('title').textContent=view==='maps'?'地图':'图鉴';
    get('maps').hidden=view!=='maps';get('catalog').hidden=view!=='catalog';
    get('chick').setAttribute('aria-pressed',String(category==='chick'));
    get('monster').setAttribute('aria-pressed',String(category==='monster'));
    elements.hidden=category!=='chick';enemySelect.hidden=category!=='monster';
    get('description').hidden=category!=='monster';
    skills.closest('.move-panel').scrollTop=0;
    stages.replaceChildren();skills.replaceChildren();get('details').replaceChildren();
    function detail(text){
      const line=document.createElement('li');line.textContent=text;get('details').append(line);
    }
    archive.style.setProperty('--accent',category==='monster'?'#ffb893':cast[role]?.color||'#ffe197');
    if(category==='monster'){
      const key=enemySelect.value,kind=kinds[key];
      get('entry').textContent=enemyName(key,kind);
      get('description').textContent=kind.ranged?'远程投掷型':kind.name?'章节首领':'近战僵尸';
      const chapters=waves.filter(wave=>wave.segments.some(segment=>segment.enemies.includes(key))).map(wave=>wave.name);
      detail('出没地图 · '+chapters.join('、'));
      const stats=chapters.map(name=>enemyStats(kind,waves.findIndex(w=>w.name===name)));
      const range=field=>[...new Set([stats[0][field],stats.at(-1)[field]])].join('–');
      detail('单人生命 '+range('hp')+' · 基础攻击 '+range('attackPower'));
      if(kind.name)detail('受控最多 0.7 秒，恢复后短暂免控。');
      move('enemy','01',kind.ranged?'蓄力投掷':'基本攻击');
      window.BossMoves.book[key]?.forEach(([name,hint],i)=>move('boss'+i,'0'+(i+2),name+' · '+hint));
      for(const dir of [-1,1])button(stages,dir<0?'上一只':'下一只',()=>{
        enemySelect.selectedIndex=(enemySelect.selectedIndex+dir+enemySelect.length)%enemySelect.length;
        refresh();stages.children[dir<0?0:1].focus();
      });
      play(skills.querySelector('[data-move="'+previous+'"]')?previous:'enemy');
      return;
    }
    for(const tile of elements.children)tile.setAttribute('aria-pressed',String(tile.dataset.archiveRole===role));
    const choice=cast[role];
    if(!choice){get('entry').textContent='待开放角色';get('description').textContent='该元素的小鸡资料尚未开放。';return;}
    const form=phase===4?choice.model.ultimate:choice.model.forms[phase], rows=skillRows[role];
    get('entry').textContent=form.name;
    get('description').textContent='';
    phaseNames.forEach((name,index)=>button(stages,name,()=>{
      phase=index;refresh();stages.children[index].focus();
    },phase===index));
    const basic=role==='earth'||role==='force'?value(rows.j,phase):phase===0?'近身连击':phase>=3?(role==='wind'?'提膝踢击':role==='bird'&&phase===3?'挥扇近攻':'拳击连击'):role==='neo'&&phase===2?'鹰爪抓击':'近身啄击';
    const combo=role==='neo'?value(rows.combo,phase===0?0:1):role==='bird'?(phase?value(rows.combo,phase-1):''):value(rows.combo,phase);
    const moves=[['j','J',basic],['k','K','跳跃'],['air','K → J',value(rows.air,phase)],['l','L',role==='earth'?value(rows.l,phase):'闪步'],
      ['u','U',value(rows.shot,phase)],['i','I',value(rows.field,phase)],
      ['combo',role==='wind'||role==='ice'||role==='bird'?'L → J':'AA / DD → J',combo]];
    if(role==='earth'&&phase)moves.push(['counter','L → J',value(rows.counter,phase)]);
    if(phase===3)moves.push(['o','O','究极进化 · '+ultimateEnergyCost+' 能量']);
    for(const [key,label,name] of moves){
      if(!name)continue;
      move(key,label,name);
    }
    play(moves.some(([k,,name])=>k===previous&&name)?previous:'j');
  }
  function open(which,event){
    view=which;opener=event.currentTarget;refresh();archive.hidden=false;archive.scrollTop=0;
    ui['main-menu'].inert=true;ui.stage.dataset.archive='open';get('back').focus();
  }
  function close(){
    archive.hidden=true;demo=null;ui['main-menu'].inert=false;delete ui.stage.dataset.archive;opener?.focus();
  }
  document.getElementById('open-maps').addEventListener('click',e=>open('maps',e));
  document.getElementById('open-catalog').addEventListener('click',e=>open('catalog',e));
  get('back').addEventListener('click',close);
  get('chick').addEventListener('click',()=>{category='chick';refresh();});
  get('monster').addEventListener('click',()=>{category='monster';refresh();});
  document.addEventListener('keydown',e=>{if(!archive.hidden&&e.key==='Escape'){e.preventDefault();close();}});

  function archiveFrame(now){
    const dt=Math.min(.04,(now-previousTime)/1000);previousTime=now;
    if(!archive.hidden&&view==='catalog'){
      const period=trigger.startsWith('boss')?(demo?.cast?.total??2.3)+.5:trigger==='i'&&role==='yin'?2.8+phase*.8:role==='earth'&&trigger==='i'&&phase===1?4.2:role==='earth'&&trigger==='i'&&phase===3?2.25:trigger==='o'?2.4:1.65;
      if(demo&&demo.age>=period&&looping)demo=null;
      progress.style.transform='scaleX('+Math.min(1,(demo?.age||0)/period)+')';
      previewContext.clearRect(0,0,540,238);
      previewContext.fillStyle='#233141';
      previewContext.fillRect(0,181,540,57);
      previewContext.fillStyle='#526174';
      previewContext.fillRect(0,181,540,2);
      for(let row=0;row<3;row++){
        const y=184+row*19;
        previewContext.fillStyle='#162331';previewContext.fillRect(0,y,540,1);
        for(let x=(row%2)*36;x<540;x+=72){
          previewContext.fillRect(x,y,1,19);
          previewContext.fillStyle='#405166';previewContext.fillRect(x+3,y+3,2,2);
          previewContext.fillStyle='#162331';
        }
      }
      const saved={camera,ctx,p,selected,hero,character,finalLevel,mode,mobs,projectiles,effects,specks,flash,shake,hitstop,transformCount,muted,thrustUntil,thrustDirection,noticeEnd,
        notice:ui.notice.textContent,noticeHidden:ui.notice.hidden};
      camera=0;ctx=previewContext;
      try{
        if(category==='monster'){
          const key=enemySelect.value;
          if(!demo)demo={age:0};
          demo.age+=dt;
          let attack=trigger==='enemy'&&demo.age<.6?{life:.6-demo.age,total:.6}:null;
          if(trigger.startsWith('boss')){
            const cast=demo.cast??=window.BossMoves.cast({key,x:270,y:182,face:-1},Number(trigger.slice(4)),{x:120,y:176},{left:40,right:490,top:100,bottom:206},[{x:120,y:176}]);
            cast.life=cast.total-demo.age;
            if(cast.life>0){attack=cast;window.BossMoves.groundArt(ctx,cast);}
          }
          const profile=kinds[key],flight=demo.age-.6;
          if(profile.ranged&&trigger==='enemy'&&flight>=0&&flight<.7){
            drawEnemyShot({key,profile,life:flight,travel:.7,velocity:280/.7,hover:0,face:-1,x:360,targetX:80,y:182});
          }
          drawMob({key,kind:profile,x:profile.ranged?384:270,y:182,face:-1,walking:false,attack,
            releasedAt:trigger==='enemy'&&demo.age>=.6?elapsed-demo.age+.6:undefined,
            strikeStart:trigger==='enemy'&&demo.age>=.6?elapsed-demo.age+.6:undefined,strikeFace:-1});
        }else if(cast[role]){
          selected=role;hero=cast[role];character=hero.model;finalLevel=character.forms.length-1;
          mode='run';muted=true;mobs=[];specks=[];
          if(!demo){
            p=buildPlayer();
            p.level=Math.min(phase,finalLevel);p.ultimate=phase===4?8:0;
            p.x=earth()&&phase===4&&trigger==='i'?207:['o','air','i'].includes(trigger)||earth()&&trigger==='counter'?340:175;p.y=373;p.xp=ultimateEnergyCost;
            p.flying=p.level===2&&!strong();p.z=p.flying?31:0;
            projectiles=[];effects=[];
            if(trigger==='counter'){use('l');use('j');}
            else if(trigger==='air'){use('k');p.z+=45;if(!earth())use('j');}
            else if(trigger==='combo'){
              if(windy()||icy()||fiery()){use('l');use('j');}
              else{thrustDirection=1;thrustUntil=clock+.38;use('j');}
            }else if(trigger){
              if(trigger==='o')p.ultimate=0;
              use(trigger);
            }
            demo={actor:p,projectiles,effects,specks,age:0};
          }
          p=demo.actor;projectiles=demo.projectiles;effects=demo.effects;specks=demo.specks;
          demo.age+=dt;
          if(strong())mightTick(dt);
          if(earth()){
            if(trigger==='air'&&demo.age>.23&&!p.airUsed)use('j');
            rockTick(dt,true);
          }
          if(p.jump>0){
            p.jump=Math.max(0,p.jump-dt*(p.might?.diving?2:1));
            p.z=(p.flying?31:0)+65*Math.sin(Math.PI*p.jump/jumpDuration);
          }
          if(p.dash>0){p.x+=440*dt;p.dash=Math.max(0,p.dash-dt);if(p.spin)p.spin.remaining=p.dash;}
          else p.spin=null;
          if(p.thrust>0){
            p.x+=440*dt;p.thrust=Math.max(0,p.thrust-dt);
            if(p.runeRush&&p.x-p.runeRush.next>=20){
              effect('trigram',p.x,p.y,17,8,1.1+yinRank()*.45,hero.light,p.face);
              p.runeRush.next=p.x;
            }
          }
          p.anim=Math.max(0,p.anim-dt);
          if(p.meleeStrike&&p.anim<=p.meleeStrike.contact){
            effect('slash',p.x+40,p.y-p.z-67,47,22,.18,hero.color,1);p.meleeStrike=null;
          }
          updateProjectiles(dt);
          decayArt(dt);
          demo.projectiles=projectiles;demo.effects=effects;demo.specks=specks;
          ctx.save();ctx.translate(0,182);ctx.scale(.79,.79);ctx.translate(0,-373);
          try{
            drawPlayer();
            if(icy()&&p.ultimate>0)window.KULA.sprite(ctx,6,p.x-72,p.y,87,1);
            for(const b of projectiles)boltArt(b);
            for(const fx of effects)effectArt(fx);
            drawSpecks();
            if(strong())might.reality(ctx,p);
          }finally{ctx.restore();}
        }
      }finally{
        ({camera,ctx,p,selected,hero,character,finalLevel,mode,mobs,projectiles,effects,specks,flash,shake,hitstop,transformCount,muted,thrustUntil,thrustDirection,noticeEnd}=saved);
        if(ui.notice.textContent!==saved.notice)ui.notice.textContent=saved.notice;
        ui.notice.hidden=saved.noticeHidden;
      }
    }
    requestAnimationFrame(archiveFrame);
  }
  requestAnimationFrame(archiveFrame);
}
p=buildPlayer();setMode('title');requestAnimationFrame(frame);
})();
