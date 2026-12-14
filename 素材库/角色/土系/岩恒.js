'use strict';
window.YANHENG=(()=>{
const base=window.NEO;
const names=['岩纹小鸡','岩甲兽','镇岳翼虎','撼地暴君','太古岩皇'];
const hints=['正面按住 L 格挡，命中前 0.22 秒格挡可积攒岩印。','格挡接 J 强力盾震。I 升起岩柱挡弹，同时恢复 35 点岩铠。','I 从脚下引爆地震波，三印追加余震。','I 陨星雨覆盖全场，落点附近追加伤害。三印召来更多陨星。'];
const forms=base.forms.map((f,i)=>({...f,name:'岩恒 · '+names[i],hint:hints[i],hp:Math.round(f.hp*(i?1.62:1.5)),speed:[130,160,178,219][i],flight:i===2}));
const ultimate={name:'岩恒 · 太古岩皇',duration:8,power:2.64};
const moves={
 j:['岩啄','碎岩爪','裂山虎爪','暴君撕咬','开山重拳'],
 air:['坠石','岩落重击','猛虎坠岳','陨岳坠击','神拳撼地'],
 l:['岩盾','岩甲防御','岩翼壁垒','不动如山','金刚护体'],
 counter:['','盾震','岩羽反击','暴君反震','岩神反震'],
 shot:['飞岩','双岩晶弹','穿岩之牙','地脉龙息','岩皇贯流'],
 field:['','岩脊','虎啸震地','陨星雨','天星陨落'],
 combo:['岩突','蛮岩冲撞','虎啸山崩','大地践踏','碎岳冲锋']
};
const rank=p=>p.ultimate>0?4:p.level;
function state(p){
 return p.rock??={armor:100,marks:0,broken:0,lock:0,perfect:0,blocking:false,chain:0,rest:0,fx:[],beat:0};
}
function guard(p){
 const s=state(p);
 if(s.armor<=0||s.blocking||s.lock>0||s.broken>0||s.dive||s.rush>0)return;
 s.blocking=true;s.perfect=.22;s.lock=.36;s.rest=0;
}
function add(p,type,x,y,life,props={}){
 const a={type,x,y,age:0,life,r:rank(p),dir:p.face,...props};
 state(p).fx.push(a);return a;
}
function defend(p,damage,origin,heavy=false){
 const s=state(p);
 if(!s.blocking||(origin-p.x)*p.face<0||p.root>0||p.flashLock>0)return Math.max(1,Math.round(damage*(p.level ? .77 : .85)));
 if(s.perfect>0){
   s.perfect=0;s.armor=Math.min(100,s.armor+24);s.marks=Math.min(3,s.marks+1);
   add(p,'perfect',p.x,p.y,.46,{radius:112});
   return 0;
 }
 s.armor=Math.max(0,s.armor-Math.max(13,damage*(p.level ? .72 : .95)));
 if(!s.armor){s.broken=1.2;s.blocking=false;add(p,'break',p.x,p.y,.44,{radius:60});}
 return heavy||!s.armor?Math.max(1,Math.round(damage*.16)):0;
}
function act(p,key,duel=false){
 const s=state(p),r=rank(p),d=p.face,x=p.x,y=p.y;
 if(s.dive||s.rush>0||key==='i'&&!r||key==='counter'&&(!r||!s.blocking))return false;
 s.blocking=false;s.perfect=0;
 p.pose=key;p.anim=.4;
 if(key==='j'){
   s.chain=s.rest>0?s.chain%3+1:1;s.rest=.82;
   add(p,'slash',x,y,.32,{chain:s.chain});
 }else if(key==='counter'){
   s.lock=.48;
   if(r===2)for(let i=-2;i<=2;i++)add(p,'feather',x,y,.55,{v:i*85,speed:490});
   else add(p,'spike',x+(r===1?32*d:0),y,.55,{radius:r===1?108:135});
 }else if(key==='combo'){
   s.rush=.21+r*.044;s.dir=d;s.step=0;s.victims=new Set();p.anim=s.rush;
 }else if(key==='air'){
   s.dive=true;p.airUsed=true;
   if(duel){p.vy=720;if(r===2)p.recoil=d*360;}
 }else if(key==='u'){
   const n=[1,2,3,1,1][r];
   for(let i=0;i<n;i++)add(p,r>=3?'breath':'stone',x+d*24,y,.79,{v:(i-(n-1)/2)*88,speed:480,seen:new Set()});
 }else if(key==='i'){
   const full=r===4||s.marks===3;
   if(full)s.marks=0;
   if(r===1){
     s.armor=Math.min(100,s.armor+35);
     s.fx=s.fx.filter(a=>a.type!=='pillar');
     add(p,'pillar',x+d*70,y,4,{full});
   }else if(r===2){
     add(p,'quake',x,y,1.08,{radius:165+(full?35:0),full,duel,seen:new Set(),echo:new Set()});
   }else if(r===3){
     add(p,'rain',x,y,1.85,{full,seen:new Set()});
   }else add(p,'meteor',x+d*148,y,1.68,{radius:166,full});
 }else return false;
 return true;
}
function tick(p,dt,held,env){
 const s=state(p),r=rank(p),duel=!!env.duel;
 for(const k of ['lock','broken','perfect','rest','beat'])s[k]=Math.max(0,s[k]-dt);
 if(!held||p.flashLock>0||p.root>0)s.blocking=false;
 if(!s.blocking&&!s.broken)s.armor=Math.min(100,s.armor+32*dt);
 if(s.rush>0){
   p.face=s.dir;
   p.x+=s.dir*390*Math.min(dt,s.rush);s.rush-=dt;s.step-=dt;
   env.hit(p.x,p.y,44,34,26+r*4,176,s.victims);
   if(s.step<=0){s.step=.075;add(p,r>=2?'ridge':'dust',p.x,p.y,.4,{radius:32});}
 }
 if(s.dive){
   if(!duel){p.jump=Math.max(0,p.jump-dt*3);if(r===2)p.x+=dt*p.face*285;}
   if(duel?p.ground:!p.jump){
     s.dive=false;p.z=0;p.anim=.23;
     add(p,'slam',p.x,p.y,.53,{radius:62+r*24});
     if(r===2)for(const dir of [-1,1])add(p,'fault',p.x,p.y,.5,{dir,speed:340,seen:new Set()});
   }
 }
 if(r===4){
   if(!s.beat){
     s.beat=1;add(p,'domain',p.x,p.y,.66,{radius:165});
     const t=env.target(p);
     if(t)for(let i=0;i<6;i++){
       const a=i*Math.PI/3;
       add(p,'orb',p.x+74*Math.cos(a),p.y-56+21*Math.sin(a),.5,{tx:t.x,ty:t.y,delay:i*.04});
     }
   }
   if(p.moving&&!s.foot){add(p,'ridge',p.x,p.y,.42,{radius:40});s.foot=.26;}
   s.foot=Math.max(0,(s.foot||0)-dt);
 }
 const active=s.fx;s.fx=[];
 const remaining=active.filter(a=>{
   a.age+=dt;
   const {dir:d,age:t,type:k,r:l}=a;
   const pulse=(delay,interval=Infinity)=>{
     if(t<(a.next??delay))return false;
     a.next=t+interval;return true;
   };
   const blast=(power,force=80,stone=0)=>{
     env.hit(a.x,a.y,a.radius,a.radius*.58,power,force,null,stone);
     if(force>=150)env.impact(a);
   };
   if(k==='slash'&&pulse(.13)){
     a.x=p.x;a.y=p.y;
     const sweep=l===3&&a.chain===3;
     env.hit(p.x+(sweep?0:d*[24,36,51,65,62][l]),p.y,sweep?113:[28,42,55,67,62][l],34+l*4,(a.chain===3?22:15)*(l===1?1.58:1.35),a.chain===3?158:72);
   }
   if(k==='perfect'&&pulse(0))blast(9,185);
   if(k==='spike'&&pulse(.09))blast(l===1?37:28,192);
   if(k==='slam'&&pulse(0))blast(28+4*l,177);
   if(k==='ridge'&&pulse(.09))blast(9);
   if(k==='domain'&&pulse(0))blast(15);
   if(a.speed&&k!=='breath'){
     a.x+=a.speed*d*dt;a.y+=(a.v||0)*dt;
     const hit=env.hit(a.x,a.y,k==='fault'?30:22,22,k==='feather'?11:18,60,a.seen);
     if(hit&&(l===0||k==='feather'))return false;
   }
   if(k==='breath'){
     a.dir=p.face;a.x=p.x;a.y=p.y;
     a.reach=244*Math.min(1,t/.12);
     if(pulse(.12,.17)){
       const end=(l===3?112:98)+a.reach;
       env.hit(p.x+(end+26)*.5*p.face,p.y,(end-26)*.5,34,10,47);
     }
   }
   if(k==='rain'){
     // 分区随机，保证左右都有落点。整场冲击一次，重叠陨石只追加一次伤害。
     if(!a.drops){
       const {left,width,ground}=env.zone, count=a.full?12:8;
       a.drops=Array.from({length:count},(_,i)=>{
         const x=left+width*(i+.15+Math.random()*.7)/count;
         return {x,y:ground(x),delay:((i*5)%count)*.82/count,size:54+Math.random()*31};
       });
     }
     if(pulse(.52)){
       env.globalHit(a.full?39:30);
       env.impact(a);
     }
     for(const b of a.drops){
       if(!b.landed&&t>=b.delay+.52){
         b.landed=true;
         env.hit(b.x,b.y,b.size,duel?48:b.size*.58,a.full?25:19,120,a.seen,0,true);
       }
     }
   }
   if(k==='pillar'&&pulse(.16,.92)){
     env.hit(a.x,a.y,a.full?95:73,a.full?58:44,a.full?20:14,54);
   }
   if(k==='quake'&&t>=.16){
     if(!a.impacted){a.impacted=true;env.impact(a);}
     const wave=(start,seen,dmg,push)=>{
       const radius=a.radius*Math.min(1,(t-start)/.38);
       if(t>=start&&t<start+.43)env.hit(a.x,a.y,radius,duel?46:radius*.56,dmg,push,seen,0,true);
     };
     wave(.16,a.seen,(l===2?36:43)+(a.full?9:0),178);
     if(a.full)wave(.58,a.echo,21,90);
   }
   if(k==='meteor'&&pulse(.78)){
     blast(61,196,1.35);
     if(a.full)for(let i=0;i<6;i++){
       const angle=i*Math.PI/3;
       add(p,'fragment',a.x+(duel?(i-2.5)*46:Math.cos(angle)*111),a.y+(duel?0:Math.sin(angle)*65),.74,{radius:45});
     }
   }
   if(k==='fragment'&&pulse(.36))blast(16);
   if(k==='orb'){
     const f=Math.max(0,(t-a.delay)/.28);
     a.ox??=a.x;a.oy??=a.y;
     a.x=a.ox+(a.tx-a.ox)*f;a.y=a.oy+(a.ty-a.oy)*f;
     if(f>=1){env.hit(a.tx,a.ty,28,22,5,20);return false;}
   }
   return t<a.life;
 });
 s.fx=remaining.concat(s.fx);
}

const ink='#241928',black='#382635',shade='#623639',rust='#a9562d',ochre='#db8432',gold='#ffc454',sun='#fff4af',bone='#ffe6a4';
function poly(c,color,...pts){
 c.fillStyle=color;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill();
}
function box(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
function gem(c,x,y,w,h,lit=false){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(w/10,h/14);
 poly(c,ink,0,-14,6,-8,5,-2,0,2,-6,-2,-6,-8);
 poly(c,lit?sun:gold,0,-13,5,-8,1,-5,-5,-8);
 poly(c,lit?gold:rust,-5,-8,1,-5,0,0,-5,-3);
 poly(c,lit?ochre:shade,5,-8,4,-3,0,0,1,-5);
 poly(c,sun,0,-13,1,-10,-4,-8);c.restore();
}
// 图集每行三种姿态。各帧单独标注脚底基准和身体重心，避免按等分裁切串帧。
// [左, 上, 右, 下, 重心X, 脚底Y, 世界宽度]
const atlas=new Image();
atlas.src=new URL('岩恒动作.png',document.currentScript.src).href;
const relics=new Image(),tiles=[];
relics.onload=()=>{
 // 缓存常用尺寸，碎石飞溅时不重复缩放整张大图。
 for(const [x,y,w,h,size] of [[70,49,493,490,200],[770,10,350,569,178],[148,629,333,618,128],[715,697,481,510,54]]){
   const tile=document.createElement('canvas');tile.width=Math.round(size*w/h);tile.height=size;
   const ctx=tile.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(relics,x,y,w,h,0,0,tile.width,size);tiles.push(tile);
 }
};
relics.src=new URL('岩恒法器.png',document.currentScript.src).href;
function relic(c,index,x,y,w,h){
 if(!tiles[index]){gem(c,x,y+h/2,w,h,true);return;}
 c.save();c.imageSmoothingEnabled=true;
 c.drawImage(tiles[index],x-w/2,y-h/2,w,h);c.restore();
}
const jet=new Image();
jet.src=new URL('地脉龙息.png',document.currentScript.src).href;
const frames=[
 [[33,12,375,249,207,247,103],[425,24,814,237,620,228,127],[840,42,1248,247,1030,244,134]],
 [[8,269,399,562,214,557,169],[409,249,818,553,620,546,176],[824,301,1253,562,1014,554,185]],
 [[1,562,401,833,220,830,227],[404,569,822,832,630,823,238],[823,570,1254,835,1040,831,248]],
 [[18,834,332,1248,211,1235,150],[396,844,770,1238,618,1220,175],[817,858,1254,1235,1030,1221,210]]
];
// 先缩成低分辨率帧，再以最近邻方式显示，保留原图与足底锚点。
const pixelFrames=new Map();
function pixelFrame(image,key,x,y,w,h,width){
 if(!pixelFrames.has(key)){
   const tile=document.createElement('canvas');
   tile.width=Math.round(width/2.55);tile.height=Math.round(tile.width*h/w);
   const brush=tile.getContext('2d');brush.imageSmoothingQuality='high';
   brush.drawImage(image,x,y,w,h,0,0,tile.width,tile.height);
   pixelFrames.set(key,tile);
 }
 return pixelFrames.get(key);
}
function portrait(c,p,t,r,s){
 if(!atlas.naturalWidth){base.draw(c,{...p,level:0,ultimate:0,x:0,y:0,z:0,face:1,element:'earth'},t);return;}
 const leap=p.jump>0||s.dive,hit=p.anim>0&&!leap&&p.pose!=='o';
 const stride=Math.floor(t*(r===3?6:8))%4;
 const flying=r===2&&p.flying;
 let frame=0,lift=0;
 if(!s.blocking){
   if(s.fx.some(a=>a.type==='breath')||s.dive||s.rush>0||hit&&p.anim<.36&&p.anim>.06)frame=2;
   else if(leap)frame=1;
   else if(p.moving||flying){
     frame=(flying?[0,1,0,2]:[0,1,0,1])[stride];
     lift=flying?Math.round(3*Math.sin(t*6)):frame===1?3:0;
   }
 }
 const [x,y,x2,y2,cx,foot,width]=frames[r-1][frame];
 const scale=width/(x2-x);
 c.save();c.imageSmoothingEnabled=false;
 const thrust=frame===2&&!flying?(r===4?9:5):0;
 const tile=pixelFrame(atlas,r*3+frame,x,y,x2-x,y2-y,width);
 c.drawImage(tile,Math.round((x-cx)*scale)+thrust,Math.round((y-foot)*scale)-lift,width,Math.round((y2-y)*scale));
 c.restore();
}
function draw(c,p,t){
 const r=rank(p),s=state(p);
 c.save();c.translate(Math.round(p.x),Math.round(p.y-(p.z||0)));c.scale(p.face,1);
 if(r===4&&!p.silhouette){
   c.save();c.translate(-3,-133);c.rotate(t*.47);
   for(let i=0;i<12;i++){c.rotate(Math.PI/6);box(c,-10,-46,20,2,gold);gem(c,0,-41,7,10,true);}
   c.restore();
   for(let i=0;i<6;i++){const a=t*2+i*Math.PI/3;gem(c,74*Math.cos(a),-56+21*Math.sin(a),12,20,true);}
 }
 if(!r)base.draw(c,{...p,x:0,y:0,z:0,face:1,element:'earth'},t);
 else portrait(c,p,t,r,s);
 if(s.blocking){
   c.translate([24,49,75,103,63][r],-[22,36,53,73,84][r]);
   const h=[23,36,53,73,84][r];
   if(s.perfect){c.shadowColor=sun;c.shadowBlur=9;}
   relic(c,1,0,0,h*.84,h*2);
   for(let i=0;i<3;i++)if(s.armor<75-25*i)poly(c,ink,-10,-14+12*i,4,-7+12*i,-8,-9+12*i);
 }
 c.restore();
}

function art(c,p,t){
 const s=state(p);
 const ring=(x,y,w,h,color,width=2)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
 };
 if(p.ultimate>0){
   ring(p.x,p.y,165,91,gold);ring(p.x,p.y,155,84,rust);
   for(let i=0;i<12;i++){const a=t+i*Math.PI/6;gem(c,p.x+160*Math.cos(a),p.y+87*Math.sin(a),8,9,true);}
 }
 for(const a of s.fx){
   c.save();c.translate(Math.round(a.x),Math.round(a.y));c.scale(a.dir,1);
   const k=a.type,f=a.age/a.life,r=a.radius||55;
   c.globalAlpha=Math.min(1,(1-f)*5);
   if(k==='slash'){
     c.translate([0,13,25,33,22][a.r],-[25,36,54,85,98][a.r]);
     const sweep=a.r===3&&a.chain===3;
     for(let i=-1;i<=1;i++){
       c.beginPath();c.ellipse(sweep?0:12,4*i,sweep?97:32+a.r*17,sweep?17:26,.15,-1.4+f*2, -1.4+f*2+Math.sin(f*3.14)*(sweep?5:1.6));
       c.strokeStyle=i?ochre:sun;c.lineWidth=i?2:4;c.stroke();
     }
   }else if(k==='quake'){
     const h=a.duel ? .17 : .56;
     const ripple=(start,alpha)=>{
       const u=(a.age-start)/.48;
       if(u<0||u>=1)return;
       c.save();c.globalAlpha=alpha*Math.min(1,4*(1-u));
       const spread=r*Math.min(1,u*1.26);
       for(let j=0;j<22;j++){
         const angle=j*2.4,dx=Math.cos(angle),dy=Math.sin(angle)*h;
         const x=spread*dx,y=spread*dy;
         c.beginPath();c.moveTo(0,0);c.lineTo(x*.42+dy*8,y*.4-dx*6);
         c.lineTo(x*.62-dy*8,y*.69+dx*7);c.lineTo(x,y);
         c.strokeStyle=ink;c.lineWidth=5;c.stroke();c.strokeStyle=ochre;c.lineWidth=2;c.stroke();
         relic(c,3,x,y-6,10+j%5,Math.max(1,Math.sin(u*Math.PI)*(12+j%4*6)));
       }
       ring(0,0,spread,spread*h,gold,5);ring(0,0,spread*.94,spread*.94*h,sun);
       c.restore();
     };
     if(a.age<.16)ring(0,0,46,46*h,sun,4);
     ripple(.16,1);if(a.full||a.r===3)ripple(.58,.85);
   }else if(k==='pillar'){
     const h=Math.min(1,f*26,(1-f)*6)*(a.full?113:89);
     ring(0,0,42,14,gold);

     if(a.full){c.shadowColor=gold;c.shadowBlur=8;}
     relic(c,2,0,-h*.58,51,h*1.16);
   }else if(k==='breath'){
     if(jet.naturalWidth&&a.reach){
       const index=Math.floor(a.age*16)%4,sy=[7,317,622,931][index];
       const tile=pixelFrame(jet,'jet'+index,28,sy,1215,303,310);
       c.imageSmoothingEnabled=false;
       c.translate(a.r===3?112:98,-(a.r===3?108:116)-(p.z||0));
       c.rotate(.24);
       c.drawImage(tile,-5,-42,a.reach*1.04,66);
       for(let j=0;j<16;j++){
         const u=(a.age*2.8+j*.618)%1;
         box(c,u*a.reach,Math.sin(j*11+u*3)*u*36-8,3+j%4,2+j%3,j%2?gold:sun);
       }
     }
   }else if(k==='rain'){
     // 落点固定在世界坐标上，角色转身或镜头移动均不影响弹道。
     c.scale(a.dir,1);c.translate(-a.x,-a.y);
     for(const b of a.drops){
       const age=a.age-b.delay;
       if(age<0||age>1.02)continue;
       const u=age/.52,h=b.size;
       c.save();c.translate(b.x,b.y);
       if(u<1){
         ring(0,0,h,h*.48,ochre,2);ring(0,0,h*(1-u),h*.48*(1-u),sun);
         const height=(1-u*u)*430;
         c.translate(height*.23,-height-h*.36);
         for(let j=0;j<17;j++){
           const v=(j*.618+age*2)%1;
           box(c,Math.sin(j*17)*h*.34+v*28,-v*110,4,4+j%8,j%3?ochre:sun);
         }
         c.rotate(3*u);relic(c,0,0,0,h,h);
       }else{
         const v=(age-.52)*2;
         c.globalAlpha=1-v;
         ring(0,0,h*Math.sqrt(v),h*.48*Math.sqrt(v),gold,5);
         for(let j=0;j<14;j++){
           const angle=j*2.4;
           relic(c,3,h*v*Math.cos(angle),h*v*Math.sin(angle)*.48-(30+j%6*13)*4*v*(1-v),7+j%8,10+j%7);
         }
       }
       c.restore();
     }
   }else if(['stone','fault','orb','feather'].includes(k)){
     c.translate(0,k==='fault'?0:k==='orb'?0:-29);
     if(k!=='fault'){box(c,-36,-3,34,6,ochre);box(c,-27,-1,28,2,sun);c.rotate(k==='stone'&&!a.r?t*10:Math.PI/2);}
     if(k==='stone')relic(c,3,0,0,20+a.r*4,20+a.r*4);
     else gem(c,0,k==='fault'?0:8,k==='orb'?10:17,k==='fault'?37:19+a.r*3,k!=='stone');
   }else{
     const fall=k==='meteor'?.78:k==='fragment'?.36:0;
     if(fall&&a.age<fall){
       const u=a.age/fall;
       ring(0,0,r,r*.55,gold);ring(0,0,r*(1-u),r*.55*(1-u),sun);
       for(let j=0;j<8;j++){const v=j*Math.PI/4+t;gem(c,Math.cos(v)*r,Math.sin(v)*r*.55,9,11,true);}
       c.translate(0,-240*(1-u*u)-r*.41);
       if(k==='meteor'){
         const heat=c.createRadialGradient(0,-44,36,0,-44,118);
         heat.addColorStop(0,'#ffeb9dda');heat.addColorStop(.57,'#fa731f85');heat.addColorStop(1,'#f7551300');
         c.fillStyle=heat;c.fillRect(-119,-164,238,238);
         for(let j=0;j<68;j++){
           const v=(u*1.8+j*.618)%1,x=Math.sin(j*47)*(68+v*29);
           const y=-44-v*(80+j%7*14);
           c.globalAlpha=(1-v)*.95;
           box(c,x,y,2+j%5,4+j%13,j%3?gold:sun);
           if(j%6===0)relic(c,3,x,y,8,12);
         }
         c.globalAlpha=1;
         c.rotate(u*1.85);relic(c,0,0,0,184,184);
       }else{c.rotate(u*3);relic(c,3,0,0,42,43);}
     }else{
       const u=(a.age-fall)/(a.life-fall);
       if(k==='meteor'){
         if(u<.22){c.save();c.globalAlpha=1-u/.22;ring(0,0,r*.67,r*.33,sun,36);c.restore();}
         for(let i=0;i<52;i++){
           const angle=i*2.4,rad=(78+(i*61)%157)*u,peak=42+(i*37)%135;
           const x=Math.cos(angle)*rad,y=Math.sin(angle)*rad*.46-4*peak*u*(1-u);
           c.save();c.translate(x,y);c.rotate(angle+u*(i%2?8:-6));
           if(i%3)relic(c,3,0,0,8+i%18,9+i%20);
           else box(c,-2,-2,4,8,sun);
           c.restore();
         }
       }
       ring(0,0,r*Math.sqrt(u),r*.5*Math.sqrt(u),gold,4);
       ring(0,0,r*u,r*.5*u,sun);
       for(let i=0;i<14;i++){
         const v=i*2.4,x=r*Math.cos(v),y=r*.46*Math.sin(v);
         if(k==='ridge'||k==='spike'||fall||k==='slam')gem(c,x*.8,y*.8,14,Math.max(1,(26+i%3*12)*Math.sin(u*Math.PI)),i%3===0);
         box(c,x*u,y*u-(20+i%4*9)*4*u*(1-u),3+i%4,4,i%2?gold:ochre);
       }
     }
   }
   c.restore();
 }
}
function status(p){
 const s=state(p);
 return '◆'.repeat(s.marks)+'◇'.repeat(3-s.marks)+(s.broken?' 破防 '+s.broken.toFixed(1)+'s':' 岩铠 '+Math.ceil(s.armor)+'%');
}
const blocks=(p,check)=>p.rock?.fx.some(a=>a.type==='pillar'&&a.age>.1&&check(a.x,a.y,19,31));
return {forms,ultimate,moves,draw,art,state,guard,defend,act,tick,status,blocks};
})();
