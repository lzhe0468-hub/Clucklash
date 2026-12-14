'use strict';
(() => {
  const profiles={
    pitchfork:{label:'草叉投手',hp:43,xp:[1,2],speed:53,delay:1.02,power:13,range:270,velocity:390,arc:34,color:'#fbd184',cloth:'#71644b',dark:'#403b39',hat:'#b78848'},
    signal:{label:'路障巡警',hp:55,xp:[2,3],speed:60,delay:.91,power:15,range:300,velocity:450,arc:0,color:'#ff795c',cloth:'#889d46',dark:'#303944',hat:'#a9bfd1'},
    produce:{label:'菜摊掷桶尸',hp:63,xp:[3,4],speed:51,delay:1.06,power:18,range:282,velocity:265,arc:70,color:'#ffab67',cloth:'#a44448',dark:'#542b40',hat:'#d38d78'},
    rivet:{label:'铆钉装卸工',hp:72,xp:[3,4],speed:59,delay:.87,power:20,range:320,velocity:490,arc:0,color:'#ffbf6d',cloth:'#b46d39',dark:'#492f43',hat:'#eeb645'},
    brine:{label:'喷潮水溺尸',hp:82,xp:[3,6],speed:64,delay:.97,power:22,range:288,velocity:330,arc:0,color:'#80f2d0',cloth:'#39786f',dark:'#263d53',hat:'#609c88'},
    coil:{label:'电弧维修尸',hp:92,xp:[3,6],speed:61,delay:.85,power:24,range:334,velocity:420,arc:0,color:'#b7a0ff',cloth:'#554ca1',dark:'#302a53',hat:'#92c4e9'}
  };
  const ink='#17172b', skin='#9eac82', shade='#576d65';
  const frames=new Map();
  function box(ctx,x,y,w,h,color){
    ctx.fillStyle=color;ctx.fillRect(x,y,w,h);
  }
  function polygon(ctx,points,color){
    ctx.fillStyle=color;ctx.beginPath();
    points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fill();
  }
  function weapon(ctx,key){
    const r=(x,y,w,h,c)=>box(ctx,x,y,w,h,c);
    switch(key){
      case 'pitchfork':
        r(-13,-1,19,3,'#92684d');r(-11,-1,12,1,'#e4ad69');
        r(3,-5,3,11,'#596a7b');for(const y of [-5,-1,3])r(5,y,8,2,'#c8d9dc');
        break;
      case 'signal':
        r(-11,-3,7,6,'#465666');r(-5,-4,16,8,'#bc403f');
        r(-3,-2,14,4,'#ff744d');r(4,-2,6,1,'#ffe3ad');break;
      case 'produce':
        polygon(ctx,[[-8,-8],[6,-8],[9,-5],[9,6],[6,9],[-7,9],[-10,5],[-10,-5]],'#702d36');
        r(-8,-5,15,10,'#b25f3b');r(-7,-4,15,2,'#eeb468');r(-9,3,17,2,'#c7a58a');
        r(-9,-6,18,2,'#e69d5a');break;
      case 'rivet':
        r(-11,-2,19,5,'#6a7681');r(-9,-2,17,1,'#d9e7eb');r(5,-4,7,9,'#82959c');
        r(9,-3,3,4,'#f7ce8d');break;
      case 'brine':
        polygon(ctx,[[-13,2],[-8,-3],[-3,-2],[1,-7],[8,-5],[12,0],[7,5],[-2,5],[-6,3]],'#387d8b');
        r(-4,-2,13,4,'#64d9be');r(3,-4,6,2,'#c3ffe6');r(-14,3,5,2,'#59a3af');break;
      case 'coil':
        polygon(ctx,[[-13,-2],[-4,-2],[-7,-7],[1,-6],[10,-2],[12,2],[3,4],[5,7],[-4,5]],'#7965db');
        polygon(ctx,[[-8,0],[-1,-1],[-3,-5],[8,0],[2,2],[3,5]],'#f1e8ff');break;
    }
  }
  function sprite(key,pose){
    const id=key+pose;
    if(frames.has(id))return frames.get(id);
    const tile=document.createElement('canvas');
    tile.width=68;tile.height=62;
    const ctx=tile.getContext('2d'), style=profiles[key];
    ctx.translate(32,60);
    const r=(x,y,w,h,c)=>box(ctx,x,y,w,h,c);
    const shape=(points,c)=>polygon(ctx,points,c);
    const shift=[0,-2,-3,3,2,0,-1][pose];
    const stride=pose===5?3:pose===6?-3:0;
    for(const [x,step] of [[-9,-stride],[3,stride]]){
      shape([[x,-21],[x+8,-20],[x+8+step,-8],[x+10+step,0],[x+step-2,0],[x+step-2,-5]],ink);
      r(x+step,-12,5,8,style.dark);r(x+step,-2,10,2,'#4c4c59');
    }
    ctx.translate(shift,0);
    shape([[-9,-38],[7,-39],[11,-33],[10,-21],[6,-16],[-8,-18],[-12,-24]],ink);
    shape([[-8,-36],[6,-37],[9,-31],[7,-21],[4,-18],[-8,-20],[-10,-26]],style.cloth);
    r(-8,-21,14,3,style.dark);r(-5,-34,2,13,style.dark);
    r(2,-30,4,3,style.hat);r(-9,-32,2,7,style.hat);
    r(-8,-38,14,3,shade);
    shape([[-8,-49],[4,-50],[9,-46],[9,-42],[12,-42],[11,-37],[5,-35],[-5,-37],[-8,-41]],ink);
    r(-6,-47,13,8,skin);r(-5,-43,4,6,shade);r(4,-42,6,4,skin);
    r(5,-45,3,2,'#fff190');r(9,-40,2,2,'#563c4c');
    if(key==='pitchfork'){r(-11,-50,23,4,style.hat);r(-6,-53,12,4,'#d5a164');r(-9,-47,14,1,'#725242');}
    if(key==='signal'){r(-8,-52,15,5,style.hat);r(1,-47,10,2,'#52516f');r(-7,-29,15,2,'#e4ef9d');}
    if(key==='produce'){
      r(-7,-50,15,4,style.hat);r(6,-48,7,2,'#86394d');
      shape([[-4,-32],[7,-31],[7,-18],[1,-12],[-7,-17]],style.dark);
      shape([[-3,-31],[5,-30],[6,-19],[0,-14],[-5,-18]],'#b9544a');r(-1,-24,5,2,'#e0856d');
    }
    if(key==='rivet'){r(-8,-51,15,5,style.hat);r(2,-47,10,2,'#d58949');r(-8,-29,17,2,'#f6c982');}
    if(key==='brine'){
      shape([[-11,-49],[-6,-53],[-1,-50],[6,-53],[9,-48],[-7,-45],[-8,-35],[-13,-29]],style.hat);
      r(-10,-46,3,12,'#507769');r(-4,-35,6,9,'#75a88e');
      r(8,-40,6,4,'#426b65');r(9,-39,5,1,'#8af2c7');
    }
    if(key==='coil'){r(-9,-37,5,15,'#29244e');r(-9,-33,3,8,'#9b7ffd');r(-8,-46,18,3,style.hat);r(3,-46,5,1,'#edf4ff');}
    const arms=[[5,-29,13,-25],[2,-36,-8,-36],[-2,-39,-13,-44],[12,-35,22,-36],[11,-26,17,-21],[4,-29,11,-25],[5,-28,13,-23]];
    const [ex,ey,hx,hy]=arms[pose];
    ctx.lineCap='square';ctx.lineJoin='bevel';
    for(const [width,color] of [[8,ink],[5,style.cloth]]){
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(3,-33);ctx.lineTo(ex,ey);ctx.lineTo(hx,hy);ctx.stroke();
    }
    r(hx-2,hy-2,5,5,skin);r(hx,hy-2,3,1,'#c0c096');
    if(pose<3||pose>4){
      ctx.save();ctx.translate(hx+3,hy-2);ctx.rotate(pose===2?-.53:pose===1?.23:-.12);weapon(ctx,key);ctx.restore();
    }else if(pose===3){
      r(hx+3,hy-3,6,2,style.color);r(hx+7,hy+2,4,1,'#fff2cf');
    }
    frames.set(id,tile);return tile;
  }
  const atlasBase=new URL('素材库/敌人/',document.currentScript.src);
  const atlases=Object.fromEntries(Object.keys(profiles).map(key=>{
    const sheet=new Image();
    sheet.src=new URL(key+'.png',atlasBase).href;
    return [key,sheet];
  }));
  function draw(ctx,key,pose){
    const sheet=atlases[key];
    if(sheet.complete&&sheet.naturalWidth===640){
      const frame=[0,1,1,2,3,0,0][pose]??0;
      ctx.save();
      if(pose===1)ctx.transform(1,0,.035,.97,1,0);
      if(pose===5||pose===6)ctx.transform(1,0,pose===5?.024:-.024,1,0,pose===5?-1:0);
      ctx.drawImage(sheet,frame*160,0,160,108,-48,-63,96,64.8);
      ctx.restore();return;
    }
    const tile=sprite(key,pose);
    ctx.drawImage(tile,-38.4,-72,81.6,74.4);
  }
  window.RANGED_ZOMBIES={profiles,draw,weapon};
})();
