'use strict';
window.MIGHT=(()=>{
const names=['力纹小鸡','紫拳斗鸡','重甲巨猿','星渊巨灵','星铠战皇'];
const moves={j:['冲拳','直拳','裂空拳','晶甲重拳','帝王拳'],air:'坠星肘',combo:'破阵拳',shot:'拳压炮',field:'震界崩拳'};
const forms=NEO.forms.map((f,i)=>({...f,name:'灭建国 · '+names[i],flight:false,hp:Math.round(f.hp*1.23),speed:[171,188,208,220][i],
 hint:['近身命中积攒拳劲，三格强化崩拳。','破阵拳穿过尸群，每次命中积攒一格。','跳起接重肘，落地震退两侧敌人。','空间宝石连射陨石，现实宝石横扫全场。'][i]}));
const ultimate={name:'灭建国 · 星铠战皇',duration:8,power:2.7};
const rank=p=>p.ultimate>0?4:p.level;
const sheet=new Image();sheet.src='素材库/角色/力系/灭建国.png';
const bounds=[
 [[141,8,208,194],[637,9,229,188],[1165,10,270,191]],
 [[4,29,352,317],[383,56,393,289],[780,74,469,269]],
];
const armor=new Image();armor.src='素材库/角色/力系/星铠.png';
const height=[40,66,93,133,156],cache=new Map();
function sprite(r,k){
 const id=r*3+k;
 if(!cache.has(id)){
   const [x,y,w,h]=bounds[r-1][k],pic=document.createElement('canvas');
   pic.height=Math.round(height[r]*.8);pic.width=Math.round(pic.height*w/h);
   const g=pic.getContext('2d');
   g.drawImage(r===1?sheet:armor,x,y,w,h,0,0,pic.width,pic.height);
   cache.set(id,pic);
 }
 return cache.get(id);
}
const state=p=>p.might??={charge:0,fx:[],lock:0};
function cast(p,kind){
 const m=state(p),r=rank(p);
 if(m.lock>0||m.diving)return false;
 const full=kind==='i'&&(m.charge===3||r===4);
 if(kind==='i')m.charge=0;
 m.lock=kind==='j'?.19:kind==='i'?.42:.29;
 p.anim=m.lock+.09;m.poseDuration=p.anim;p.pose=kind==='combo'?'thrust':'punch';
 if(kind==='i'&&r>=3){
   m.wave={age:0,life:.84,face:p.face,full,snap:r===4};
   return true;
 }
 if(kind==='air'){p.airUsed=true;m.diving=true;return true;}
 const volley=kind==='u'&&r>=3;
 const count=volley?(r===4?5:3):full?3:1;
 if(volley)m.fx.push({kind:'gate',x:p.x-p.face*82,y:p.y,face:p.face,age:0,life:.4+count*.115});
 for(let n=0;n<count;n++){
   const radius={j:39+r*7,u:19+r*5,i:(full?151:107)+r*22,combo:52+r*7}[kind];
   const life={j:.21,u:.53+r*.055,i:.48,combo:.28}[kind];
   if(volley){
     m.fx.push({kind,r,face:p.face,x:p.x-p.face*82,y:p.y,radius:r===4?27:22,age:-.14-n*.115,life:.94,full,n,seen:new Set()});
     continue;
   }
   m.fx.push({kind,r,face:p.face,x:p.x+(kind==='u'?p.face*height[r]*.45:0),y:p.y,radius,age:-.05-n*.16,life,full,n,seen:new Set()});
 }
 return true;
}
function tick(p,dt,contact){
 const m=state(p),r=rank(p);
 if(m.wave&&(m.wave.age+=dt)>=m.wave.life)m.wave=null;
 m.lock=Math.max(0,m.lock-dt);
 if(m.diving&&!p.jump){
   m.diving=false;p.anim=.22;
   m.fx.push({kind:'air',x:p.x,y:p.y,radius:86+r*18,r,face:p.face,age:0,life:.39,seen:new Set()});
 }
 m.fx=m.fx.filter(a=>{
   a.age+=dt;if(a.age<0)return true;
   if(a.age>=a.life)return false;
   const k=a.kind,t=a.age/a.life;
   if(k==='gate')return true;
   if(k==='u')a.x+=a.face*(a.r>=3?670:560)*dt;
   if(k==='j'||k==='combo'){
     a.x=p.x+a.face*a.radius*.85;a.y=p.y;
   }
   const radial=k==='i'||k==='air';
   a.size=a.radius*(radial?Math.min(1,.18+t*3):1);
   const dmg={j:21,u:a.r>=3?10:17,combo:27,air:32,i:a.r>=3?(a.n?21:49):(a.n?19:43)}[k];
   if((!radial||t<.34)&&contact(a,dmg,a.n?100:radial?185:k==='j'?50:112)&&!a.gained&&k!=='i'&&k!=='u'){
     a.gained=true;m.charge=Math.min(3,m.charge+1);
   }
   return true;
 });
}
// Native cell coordinates in the two-row atlas. Anchors follow the pelvis.
const atlas=new Image();
atlas.src='素材库/角色/力系/巨灵战皇.png';
const poses=[
  [[43,26,335,444,216],[444,42,415,408,665],[877,65,615,403,1158]],
  [[41,509,348,483,218],[441,530,419,440,665],[873,557,618,435,1155]]
];
// Hand-mounted stones follow the moving wrist. Coordinates are in atlas pixels.
const sockets=[
  [[67,253,83,241,103,233],[503,170,520,169,540,173],[1396,144,1427,138,1450,131]],
  [[68,777,88,768,109,758,62,753,80,744,102,733],
   [490,684,508,685,529,685,497,667,536,668,515,665],
   [1402,652,1427,651,1426,674,1417,624,1448,632,1429,635]]
];
function jewels(g,row,col){
 const coords=sockets[row][col];
 const palette=['#178fff','#1de389','#bd51ff','#ff3746','#ff8b0d','#ffed31'];
 function facet(x,y,r,color){
   g.beginPath();g.moveTo(x-r,y);g.lineTo(x-r*.6,y-r*.85);g.lineTo(x+r*.5,y-r);
   g.lineTo(x+r,y);g.lineTo(x+r*.6,y+r*.8);g.lineTo(x-r*.4,y+r);g.closePath();
   g.fillStyle=color;g.fill();
 }
 if(!row&&col===2){
   facet(1428,158,10,'#6c361b');facet(1428,158,7,'#b77d37');
   facet(1425,119,7,'#b97a30');
 }
 for(let i=0;i<coords.length;i+=2){
   const x=coords[i],y=coords[i+1],r=i===10?10:8;
   facet(x,y,r+2,'#462039');facet(x,y,r,palette[i/2]);
   g.fillStyle='#ffffff';g.fillRect(x-3,y-4,4,4);
 }
}
function titan(row,col){
 const key='atlas'+row+col;
 if(!cache.has(key)){
   const [x,y,w,h]=poses[row][col],pic=document.createElement('canvas');
   const scale=height[row+3]/poses[row][0][3];
   pic.width=Math.round(w*scale);pic.height=Math.round(h*scale);
   const g=pic.getContext('2d');
   g.imageSmoothingQuality='high';
   g.scale(pic.width/w,pic.height/h);g.translate(-x,-y);
   g.drawImage(atlas,x,y,w,h,x,y,w,h);
   jewels(g,row,col);
   cache.set(key,pic);
 }
 return cache.get(key);
}
// Open the gauntlet at the cuff for a distinct thumb / middle-finger snap.
function snapHand(g,age){
 const release=Math.min(1,Math.max(0,(age-.09)/.075));
 const base='#341d28',gold='#c17c32',shine='#ffe391';
 function stroke(points,width,color){
   g.lineJoin='round';g.lineCap='round';g.beginPath();
   for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
   g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 function finger(points,w){
   stroke(points,w+3,base);stroke(points,w,gold);
   g.save();g.translate(-1,-2);stroke(points,w*.34,shine);g.restore();
   for(let i=2;i<points.length-2;i+=2){
     g.fillStyle='#754122';g.fillRect(points[i]-2,points[i+1],5,1.5);
   }
 }
 function stone(x,y,color,r=2){
   g.fillStyle=base;g.beginPath();g.arc(x,y,r+1.4,0,7);g.fill();
   g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,7);g.fill();
   g.fillStyle='#fff';g.fillRect(x-1,y-1,1.4,1.4);
 }
 finger([1,0,9,-7,11,-16,10,-24],6);
 finger([8,-5,15,-17,22,-25,30,-27],5);
 finger([11,-2,21,-10+release*10,26,-17+release*21,19,-20+release*27],6);
 finger([11,2,21,3,23,10,18,13],5);
 finger([8,6,15,10,16,15,11,16],4);
 finger([-1,1,6,-2,12,1],15);
 finger([2,4,9,-4,13,-13,18-release*5,-20-release*5],6);
 stone(15,-16,'#1fa6ff');stone(20,-9+release*10,'#ff3741');
 stone(20,4,'#ad50ff');stone(14,11,'#ff8724');stone(10,-8,'#32ed73');
 stone(5,1,'#ffe725',3);
 if(age>.09&&age<.4&&!calm){
   const f=(age-.09)/.31;
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-f;
   for(let i=0;i<14;i++){
     const a=i*2.4,d=8+40*f*(1+i%3*.35);
     stroke([18+Math.cos(a)*d*.36,-22+Math.sin(a)*d*.36,18+Math.cos(a)*d,-22+Math.sin(a)*d],i%2?2:3,i%2?'#ff512d':'#ffcf53');
   }
   g.restore();
 }
}
function drawTitan(c,p,time,r){
 const m=p.might,row=r-3;
 const striking=p.anim>0&&['punch','thrust'].includes(p.pose);
 const phase=time*1.66*Math.PI*2;
 const stride=!!(p.jump||p.moving);
 const col=striking?2:stride?1:0;
 const pic=titan(row,col),[x,y,w,h,hip]=poses[row][col];
 const anchor=Math.round((hip-x)*pic.width/w);
 const life=m?.poseDuration||.28;
 const progress=striking?Math.max(0,1-p.anim/life):0;
 const lunge=striking?Math.round(9*Math.sin(Math.min(1,progress*3)*Math.PI/2)*(1-progress)):0;
 if(col===0&&!p.silhouette){
   const breath=Math.round(1.35*Math.sin(time*3.6));
   const waist=Math.round(pic.height*.48);
   c.drawImage(pic,0,waist,pic.width,pic.height-waist,-anchor,waist-pic.height,pic.width,pic.height-waist);
   c.drawImage(pic,0,0,pic.width,waist,-anchor,-pic.height+breath,pic.width,waist-breath);
 }else if(col===1&&!p.jump){
   runTitan(c,row,phase);
 }else{
   if(row&&col===2&&m?.wave?.snap&&m.wave.age<.51){
     const cuff=Math.round((1377-x)*pic.width/w);
     c.save();c.translate(-anchor+lunge,-pic.height);
     c.drawImage(pic,0,0,cuff,pic.height,0,0,cuff,pic.height);
     c.translate(cuff-1,Math.round((660-y)*pic.height/h));snapHand(c,m.wave.age);c.restore();
   }else c.drawImage(pic,-anchor+lunge,-pic.height);
 }
}
// Two alternating contacts. The support foot travels backwards at walking
// speed. Solve the knee between hip and ankle before drawing the joint plates.
function runTitan(c,row,phase){
 const count=24,frame=Math.floor(phase*count/(Math.PI*2))%count;
 const key='walk'+row+':'+frame;
 if(!cache.has(key)){
   const out=document.createElement('canvas');out.width=212;out.height=182;
   const g=out.getContext('2d'),scale=height[3+row]/poses[row][0][3],dy=row?512:0;
   g.imageSmoothingQuality='high';
   g.translate(106,180);g.scale(scale,scale);
   function piece(points){
     g.save();g.beginPath();
     for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
     g.closePath();g.clip();
     g.drawImage(atlas,0,dy,1536,512,0,0,1536,512);g.restore();
   }
   const cycle=frame/count;
   const hipY=-213+12*Math.cos(4*Math.PI*cycle),hipX=-13;
   function leg(near){
     const t=(cycle+(near?0:.5))%1;
     const swing=Math.max(0,(t-.5)*2);
     const x=t<.5?91-364*t:-91*Math.cos(Math.PI*swing);
     const y=-29-72*Math.sin(Math.PI*swing);
     const hx=hipX+(near?-9:9),hy=hipY;
     const dx=x-hx,dyFoot=y-hy,len=Math.hypot(dx,dyFoot);
     const bend=Math.sqrt(Math.max(0,116**2-len**2/4));
     const kx=hx+dx/2+dyFoot*bend/len,ky=hy+dyFoot/2-dx*bend/len;
     g.save();if(!near)g.filter='brightness(.66)';
     // Upper leg in the lunging frame, aligned to the moving femur.
     g.save();g.translate(hx,hy);
     g.rotate(Math.atan2(ky-hy,kx-hx)-.27);
     g.scale(Math.hypot(kx-hx,ky-hy)/119,1);
     g.translate(-1176,-(row?275:277));
     piece([1140,267,1200,242,1328,252,1329,314,1301,342,1245,335,1146,320]);
     g.restore();
     // A single knee cap and greave turn around the knee. The boot stays
     // horizontal in stance, then rolls off the toe for the passing pose.
     const knee=row?360:351,ankle=row?447:438;
     g.save();g.translate(kx,ky);g.rotate(-Math.atan2(x-kx,y-ky));
     g.scale(1,Math.hypot(x-kx,y-ky)/(ankle-knee));g.translate(-287,-knee);
     piece([235,knee-28,342,knee-32,322,ankle,251,ankle,243,knee+18]);
     g.restore();
     g.save();g.translate(x,y);g.rotate(.74*Math.sin(Math.PI*swing)*(1-swing));
     g.translate(-288,-ankle);
     piece([243,ankle-24,320,ankle-24,391,ankle+5,391,ankle+30,248,ankle+30]);
     g.restore();g.restore();
   }
   leg(false);leg(true);
   g.save();g.translate(hipX,hipY);g.translate(-665,-(row?233:226));
   const drive=Math.cos(cycle*Math.PI*2);
   // Keep the belt, trailing fabric and upper body in one continuous piece.
   const body=[459,0,864,0,866,242,789,239,776,208,744,238,698,229,
     664,233,636,266,594,293,577,279,448,277,460,238,587,215,609,181,603,140,572,147,534,89];
   piece(body);
   g.save();g.translate(569,118);g.rotate(-.54*drive);g.translate(-569,-118);
   piece([472,231,471,115,553,71,593,95,583,147,569,238]);
   jewels(g,row,1);g.restore();
   g.restore();cache.set(key,out);
 }
 c.drawImage(cache.get(key),-106,-180);
}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function aura(c,t,front){
 c.save();
 if(!front){
   const halo=c.createRadialGradient(0,-78,20,0,-78,114);
   halo.addColorStop(0,'#ffe69466');halo.addColorStop(.47,'#d874ff55');halo.addColorStop(1,'#630fff00');
   c.fillStyle=halo;c.fillRect(-115,-194,230,230);
   c.lineWidth=2;
   for(let n=0;n<3;n++){
     c.strokeStyle=['#ffdf8bcc','#bd85ff99','#fff0bf77'][n];
     c.beginPath();c.ellipse(0,-2,64+n*6,13+n*3,0,0,Math.PI*2);c.stroke();
   }
 }
 for(let i=0;i<42;i++){
   const phase=(i*.618+t*(.29+.07*(i%4)))%1,angle=i*2.4+t*1.65;
   const depth=Math.sin(angle);
   if((depth>0)!==front)continue;
   const x=Math.round(Math.cos(angle)*(57+14*Math.sin(i+t*2)));
   const y=Math.round(-phase*181+depth*12);
   c.globalAlpha=Math.sin(phase*Math.PI)*(front?.78:1);
   c.fillStyle=i%3?'#ffd476':'#de8eff';c.fillRect(x-1,y,3,4+i%7);
   c.fillStyle='#fffbe3';c.fillRect(x,y,2,3);
   if(i%5===0){c.fillRect(x-3,y+1,8,1);c.fillRect(x,y-3,1,8);}
 }
 c.restore();
}
// Draw in viewport coordinates, including on the scaled codex canvas.
function reality(c,p){
 const wave=p.might?.wave;if(!wave)return;
 const t=wave.age/wave.life,w=c.canvas.width,h=c.canvas.height;
 c.save();c.resetTransform();
 const opacity=Math.min(1,(1-t)*3);
 if(wave.face<0){c.translate(w,0);c.scale(-1,1);}
 c.globalAlpha=opacity*(calm?.10:.22);c.fillStyle='#a40028';c.fillRect(0,0,w,h);
 const head=(t*1.65-.16)*w;
 if(!calm){
   c.globalAlpha=opacity;
   const glow=c.createLinearGradient(head-w*.55,0,head+w*.15,0);
   for(const [at,color] of [[0,'#57031d00'],[.44,'#f3003633'],[.72,'#ff113992'],[.78,'#ff9c8299'],[1,'#fc004400']])glow.addColorStop(at,color);
   c.fillStyle=glow;c.fillRect(0,0,w,h);
   c.globalCompositeOperation='lighter';
   const edge=y=>head+w*(.065*Math.sin(y/h*Math.PI)+.016*Math.sin(y*.048+t*17)+.009*Math.sin(y*.12-t*28));
   for(let j=0;j<5;j++){
     c.beginPath();
     for(let y=0;y<h+6;y+=5){
       const x=edge(y)-j*w*.043+w*.022*Math.sin(y*.036+j*3+t*25);
       c.lineTo(Math.round(x),y);
     }
     c.strokeStyle=j?'#e2031466':'#db0819';c.lineWidth=j?3:14;c.stroke();
     c.strokeStyle=j?'#ff544766':'#ffcf91';c.lineWidth=j?1:4;c.stroke();
   }
   for(let i=0;i<148;i++){
     const y=Math.floor(((i*.618+t*.08)%1)*h),f=(i*.347+2*t)%1;
     const x=Math.round(edge(y)-f*w*.56);
     c.globalAlpha=opacity*(1-f);c.fillStyle=i%4?'#ff3344':'#ffe4bb';
     c.fillRect(x,y,3+i%7,3);c.fillRect(x-(i%17)*3,y+1,(i%17)*3,1);
   }
 }
 c.restore();
}
function draw(c,p,time){
 const r=rank(p),m=p.might,h=height[r],beat=time*15;
 if(m)for(const a of m.fx)if(a.kind==='gate')portal(c,a);
 c.save();c.imageSmoothingEnabled=false;
 c.translate(Math.round(p.x),Math.round(p.y-(p.z||0)));c.scale(p.face,1);
 if(r===4&&!p.silhouette)aura(c,calm?0:time,false);
 if(r>=3&&atlas.naturalWidth){
   drawTitan(c,p,time,r);
 }else if(r>=3||!r||!(r===1?sheet:armor).naturalWidth)NEO.draw(c,{...p,x:0,y:0,z:0,level:0,ultimate:0,face:1,element:'force'},time);
 else{
   const attack=p.anim>0&&['thrust','punch'].includes(p.pose);
   const k=attack?2:p.jump||p.moving&&Math.cos(beat)>-.15?1:0;
   const pic=sprite(r,k),w=Math.round(h*pic.width/pic.height);
   const lift=p.moving?Math.abs(Math.sin(beat))*5:Math.sin(time*4)*1.4+1.4;
   const x=Math.round(-w*(attack?.39:.5)),y=-h-Math.round(lift);
   if(!p.silhouette&&p.pose==='thrust'&&attack){
     c.save();c.globalAlpha=.24;c.filter='brightness(2)';c.drawImage(pic,x-10,y,w,h);c.restore();
   }
   c.drawImage(pic,x,y,w,h);
 }
 if(r===4&&!p.silhouette)aura(c,calm?0:time,true);
 if(m&&!p.silhouette&&r!==4){
   for(let i=0;i<3;i++){
     c.save();c.translate((i-1)*12,-h-11);c.rotate(Math.PI/4);
     c.fillStyle='#241437';c.fillRect(-5,-5,10,10);
     c.fillStyle=r===4?'#ffe780':i<m.charge?'#df82ff':'#644e7b';c.fillRect(-3,-3,6,6);
     if(i<m.charge||r===4){c.fillStyle='#fff';c.fillRect(-3,-3,3,3);}c.restore();
   }
 }
 c.restore();
 if(m)for(const a of m.fx)if(a.age>=0&&a.kind!=='gate')paint(c,a);
}
function crystal(c,x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 const rows=['...444...','..45554..','.4533324.','453222234','432111124','321121123','.3211123.','..32223..','...333...'];
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v!=='.'){c.fillStyle=['','#501285','#9227db','#e05aff','#ffaeff','#fffaff'][v];c.fillRect(i-4,j-4,1.05,1.05);}
 }));c.restore();
}
function portal(c,a){
 const t=a.age/a.life,s=Math.min(1,t*6,(1-t)*5);
 c.save();c.translate(a.x,a.y-81);c.scale(a.face*s,s);
 c.fillStyle='#050728';c.beginPath();c.ellipse(0,0,26,65,0,0,Math.PI*2);c.fill();
 for(let k=0;k<5;k++){
   c.fillStyle=['#243da1','#276bfd','#42ceff','#edffff','#438cf7'][k];
   for(let n=0;n<90;n++){
     const v=n*.07+t*4,scale=1+.04*Math.sin(v*7+t*18);
     c.fillRect(Math.round(Math.cos(v)*(20+k*3)*scale)-2,Math.round(Math.sin(v)*(52+k*6)*scale)-3,4,7);
   }
 }
 for(let i=0;i<24;i++){
   const v=i*2.4+t*7,d=(t*2+i*.137)%1;
   c.fillStyle=i%3?'#57dcff':'white';c.fillRect(Math.round(Math.cos(v)*d*23),Math.round(Math.sin(v)*d*58),3,3);
 }
 c.restore();
}
function meteor(c,a){
 const t=a.age/a.life;
 c.save();c.translate(a.x,a.y-48-(36+(a.n%3-1)*28)*Math.max(0,1-t*3));
 c.scale(a.face*(a.r===4?1.23:1),a.r===4?1.23:1);
 c.globalAlpha=Math.min(1,t*18,(1-t)*6);
 for(let i=-4;i<=4;i++){
   c.fillStyle=Math.abs(i)>2?'#3253e9':'#44dfff';
   const d=Math.round(74-i*i*3+10*Math.sin(i+t*51));c.fillRect(-d,i*3,d,4);
   c.fillStyle='#e7ffff';c.fillRect(-d*.56,i*2,d*.56,3);
 }
 c.rotate(t*9);
 const rows=['...11111...','..1223331..','.124443321.','11453343211','12333224231','13224333541','12432443341','11344322331','.112233321.','..1112211..','....111....'];
 rows.forEach((row,j)=>[...row].forEach((v,i)=>{
   if(v!=='.'){c.fillStyle=['','#99faff','#312548','#675586','#ff8136','#fff6b8'][v];c.fillRect((i-5)*3,(j-5)*3,3.2,3.2);}
 }));c.restore();
}
function shotOffset(a){
 if(a.kind==='u')return 0;
 // Keep the inner rim outside the extended knuckles.
 return Math.max(0,height[a.r]*(a.r>=3?.86:.78)-a.radius*(a.r>=3?.38:.85));
}
function paint(c,a){
 if(a.kind==='u'&&a.r>=3){meteor(c,a);return;}
 const t=a.age/a.life,radial=a.kind==='i'||a.kind==='air',s=a.size;
 c.save();c.translate(Math.round(a.x),Math.round(a.y));c.scale(a.face,1);
 c.globalAlpha=Math.min(1,(1-t)*2);
 const edge=a.full||a.r===4?'#ffcb55':'#cf70ff';
 function ring(rx,ry,color,width){
   c.beginPath();for(let n=0;n<=24;n++){const v=n*Math.PI/12;c.lineTo(Math.round(rx*Math.cos(v)),Math.round(ry*Math.sin(v)));}
   c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 if(radial){

   ring(s,s*.44,'#5218a4',12);ring(s,s*.44,edge,6);ring(s*.92,s*.4,'#fff6ff',3);
   for(let i=0;i<24;i++){
     const v=i*2.4,x=Math.round(s*Math.cos(v)),y=Math.round(.44*s*Math.sin(v)),h=(14+i%6*9)*Math.sin(t*Math.PI);
     c.fillStyle='#7c29d2';c.fillRect(x-5,y-h,9,h);c.fillStyle=edge;c.fillRect(x-3,y-h,6,h*.66);
     c.fillStyle='#fff3ff';c.fillRect(x-2,y-h*1.5,4,6);
   }
 }else{
   c.translate(shotOffset(a),-height[a.r]*(a.r>=3?.70:.55));
   const shot=a.kind==='u';
   for(let n=0;n<9;n++){
     const y=(n-4)*s*.14,len=s*(shot?1.65:a.r>=3?.29:.55)*(1+.52*Math.sin(n*7+t*8));
     c.fillStyle=n%2?'#a544f9':'#e8a4ff';c.fillRect(-len,y,len,3);
   }
   ring(s*.52,s*.62,edge,4);ring(s*.45,s*.56,'#fffaff',2);
   if(shot&&sheet.naturalWidth){
     c.drawImage(sheet,1428,784,64,72,-s*.73,-s*.83,s*1.46,s*1.66);
   }else if(shot){
     c.scale(s/10,s/10);
     ['0011111100','0112233210','0122333211','1122222211','1221111111','1221333321','1221222221','0122111110','0011222100','0001111000'].forEach((row,y)=>[...row].forEach((v,x)=>{
       if(v!=='0'){c.fillStyle=['','#48117d','#c163ff','#fff6ff'][v];c.fillRect((x-5)*1.5,(y-5)*1.5,1.6,1.6);}
     }));
   }
 }
 c.restore();
}
return {forms,ultimate,moves,cast,tick,draw,state,reality};
})();