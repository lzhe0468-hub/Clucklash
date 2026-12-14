'use strict';
window.BossMoves=(()=>{
  // Each row in a boss sheet is one move: anticipation, release, recovery.
  const book={
    farmer:[['回旋镰','远程 · 镰刀沿直线飞出并折返','sickle','#eac57a'],['枯田生刺','地脉 · 三簇荆棘依次破土','roots','#abc574']],
    officer:[['封路信号','远程 · 三枚警灯弹呈扇形分开','signal','#ff846d'],['红灯禁行','法术 · 两条警戒带封锁纵深','crossing','#ffca68']],
    cart:[['失控货车','冲锋 · 推车沿标记车道碾过','cart','#efb26d'],['罐头倾销','抛投 · 三罐货物依次落地','cans','#e58a69']],
    jaw:[['绞盘飞钩','远程 · 命中后沿锁链拉近','hook','#adcfe2'],['断桩震地','震地 · 冲击沿码头逐段扩散','quake','#ffab70']],
    kraken:[['深水墨弹','远程 · 墨囊抛向锁定的落点','ink','#b990df'],['甲板伏腕','伏击 · 三根触腕分时拍击','arms','#64ded1']],
    lantern:[['棱镜扫射','光束 · 光带横穿战场','beam','#ffe495'],['孤岛落雷','全域锁定 · 雷击依次落在已标记的位置','storm','#95cafa']]
  };
  const sheets={};
  for(const key of Object.keys(book)){
    const image=new Image();image.src='素材库/首领/'+key+'-actions.png';sheets[key]=image;
  }
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  function cast(m,index,target,bounds,party){
    const [name,,type,color]=book[m.key][index];
    const {left,right,top,bottom}=bounds, face=Math.sign(target.x-m.x)||m.face;
    const zones=[];
    const ground=(x,y,rx,ry,at=0,shape='oval')=>zones.push({x:clamp(x,left,right),y:clamp(y,top,bottom),rx,ry,at,shape});
    const tx=target.x,ty=target.y;
    switch(type){
      case 'sickle':case 'hook':ground(tx,ty,22,17);break;
      case 'signal':for(const offset of [-42,0,42])ground(tx+face*120,ty+offset,16,12);break;
      case 'cart':ground(tx+face*96,m.y,46,24);break;
      case 'roots':for(let i=-1;i<=1;i++)ground(tx+i*80,ty+i*15,39,24,(i+1)*.16);break;
      case 'crossing':for(const offset of [-47,47])ground(tx+offset,(top+bottom)/2,24,(bottom-top)/2+4,0,'rect');break;
      case 'cans':for(let i=0;i<3;i++)ground(tx+(i-1)*65,ty+(i%2?20:-14),34,22,i*.22);break;
      case 'quake':for(let i=1;i<=4;i++)ground(m.x+face*i*55,m.y,44,34,i*.11);break;
      case 'ink':ground(tx,ty,63,34);break;
      case 'arms':for(let i=0;i<3;i++)ground(tx+(i-1)*77,ty+(i===1?-19:14),35,24,i*.20);break;
      case 'beam':ground((left+right)/2,ty,(right-left)/2,15,0,'rect');break;
      case 'storm':
        party.forEach(actor=>ground(actor.x,actor.y,43,25));
        for(let i=1;i<5;i++)ground(left+(right-left)*i/5,top+(bottom-top)*((i*3)%5+.5)/5,39,24,i*.10);
        break;
    }
    const moving=['sickle','hook','cart','signal'].includes(type);
    const windup=type==='storm'?1.18:type==='beam'?.98:.78;
    const travel=moving?(type==='sickle'?1.05:.72):.36;
    const total=windup+travel+Math.max(...zones.map(z=>z.at))+.32;
    return {kind:'signature',index,name,type,color,zones,moving,windup,travel,total,life:total,face,
      fromX:m.x,fromY:m.y,hit:new Set()};
  }
  function position(a,z,t){
    let f=clamp(t/a.travel,0,1);
    if(a.type==='sickle')f=1-Math.abs(2*f-1);
    return {x:a.fromX+(z.x-a.fromX)*f,y:a.fromY+(z.y-a.fromY)*f};
  }
  function update(m,a,dt,party,hurt){
    a.life-=dt;
    const t=a.total-a.life-a.windup;
    if(t<0)return;
    if(a.type==='cart'&&t<=a.travel)m.x=position(a,a.zones[0],t).x;
    for(const z of a.zones){
      const age=t-z.at;
      if(age<0||age>(a.moving?a.travel:.26))continue;
      const point=a.moving?position(a,z,age):z;
      for(const actor of party){
        if(a.hit.has(actor))continue;
        const dx=Math.abs(actor.x-point.x)/z.rx,dy=Math.abs(actor.y-point.y)/z.ry;
        if(z.shape==='rect'?dx>1||dy>1:dx*dx+dy*dy>1)continue;
        if(a.type==='cart'&&actor.jump>0&&actor.z>32)continue;
        a.hit.add(actor);
        const hp=actor.hp;hurt(Math.round(m.attackPower*(a.type==='storm'?1.15:1)),actor,m.x,true);
        if(a.type==='hook'&&actor.hp<hp)actor.x+=(m.x-actor.x)*.28;
      }
    }
  }
  function groundArt(c,a){
    const t=a.total-a.life-a.windup;
    c.save();c.lineWidth=2;
    for(const z of a.zones){
      const age=t-z.at;
      if(age>(a.moving?a.travel:.30))continue;
      const q=a.moving&&age>=0?position(a,z,age):z;
      c.fillStyle=a.color+(age<0?'28':'70');c.strokeStyle=a.color;c.beginPath();
      if(z.shape==='rect')c.rect(q.x-z.rx,q.y-z.ry,z.rx*2,z.ry*2);
      else c.ellipse(q.x,q.y,z.rx,z.ry,0,0,Math.PI*2);
      c.fill();c.stroke();
      if(a.moving&&age<0){
        c.setLineDash([7,7]);c.beginPath();c.moveTo(a.fromX,a.fromY);c.lineTo(z.x,z.y);c.stroke();c.setLineDash([]);
      }
      if(age>=0){
        c.save();c.translate(q.x,q.y);c.strokeStyle='#fff2c6';c.lineWidth=3;c.beginPath();
        switch(a.type){
          case 'storm':c.moveTo(12,-150);c.lineTo(-8,-73);c.lineTo(9,-77);c.lineTo(0,0);break;
          case 'arms':c.lineWidth=11;c.moveTo(0,0);c.quadraticCurveTo(-39,-65,12,-49);break;
          case 'roots':case 'quake':for(const x of [-18,0,18]){c.moveTo(x-7,0);c.lineTo(x+2,-28-Math.sin(age*12)*12);c.lineTo(x+7,0);}break;
          case 'hook':c.moveTo(a.fromX-q.x,a.fromY-q.y-28);c.lineTo(0,-24);c.arc(2,-24,9,0,Math.PI);break;
          case 'sickle':c.translate(0,-25);c.rotate(age*17);c.arc(0,0,19,.15,4.1);break;
          case 'beam':case 'crossing':c.moveTo(-z.rx,0);c.lineTo(z.rx,0);c.moveTo(0,-z.ry);c.lineTo(0,z.ry);break;
          case 'signal':c.arc(0,-16,9,0,7);break;
          default:c.ellipse(0,-5,z.rx*.72,z.ry*.65,0,0,7);
        }
        c.stroke();c.restore();
      }else if(a.type==='ink'||a.type==='cans'){
        const f=clamp((age+a.windup)/a.windup,0,1);
        const x=a.fromX+(z.x-a.fromX)*f,y=a.fromY+(z.y-a.fromY)*f-100*Math.sin(f*Math.PI)-14;
        c.fillStyle=a.color;c.fillRect(x-7,y-7,14,14);
      }
    }
    c.restore();
  }
  function sprite(c,m,row,frame,height){
    const image=sheets[m.key];
    if(!image?.naturalWidth)return false;
    const size=128;
    c.drawImage(image,frame*size,row*size,size,size,-height/2,-height,height,height);return true;
  }
  return {book,cast,update,groundArt,sprite};
})();
