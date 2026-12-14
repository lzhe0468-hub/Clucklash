'use strict';
window.WANDI=(()=>{
  const names=['风纹小鸡','翠翼蝶','枫翎灵蝶','蝴蝶仙子'];
  const hints=['落叶斜射，风梭直贯长街。','同路连发两枚叶梭，双向风墙推开尸群。','枫翎舒展，持续飞行。空中三枚叶刃扫过身下，两侧风墙推开尸群。','近身斜十字叶刃，引弓搭三箭，向前散射穿云箭。可开启华风使者形态。'];
  const forms=window.NEO.forms.map((f,i)=>({...f,name:'万迪 · '+names[i],hint:hints[i]}));
  const sheets=['翠翼蝶侧飞','枫翎灵蝶侧飞','仙子弓术','华风使者','风卷','风梭与穿云箭','穿林叶与枫刃','提膝踢击'].map(name=>{
    const image=new Image();
    image.src=new URL(name+'.png',document.currentScript.src).href;
    return image;
  });
  const kickContact=.18;
  function draw(c,p,t){
    if(!p.level)return window.NEO.draw(c,{...p,element:'wind'},t);
    const rank=p.ultimate>0?4:p.level;
    if(rank>=3&&p.pose==='kick'&&p.anim>0&&sheets[7].naturalWidth){
      const frame=p.anim>kickContact?0:p.anim>.075?1:2;
      c.save();c.imageSmoothingEnabled=false;
      c.translate(Math.round(p.x),Math.round(p.y-p.z));c.scale(p.face,1);
      c.drawImage(sheets[7],frame*200,(rank-3)*160,200,160,-92,-157,200,160);
      c.restore();return;
    }
    const aiming=rank>=3&&p.pose==='i'&&p.anim>0;
    const image=sheets[aiming?2:rank-1];
    if(!image.naturalWidth)return;
    const butterfly=rank<=2;
    const frames=butterfly?2:rank===3||aiming?4:1,w=image.naturalWidth/frames,h=image.naturalHeight;
    const attack=p.anim>0;
    const frame=butterfly?Math.floor(t*(attack?12:8))%2:aiming?(p.anim>.4?1:p.anim>.18?2:3):0;
    const airborne=rank<=2||p.flying||p.jump>0;
    const bob=airborne?Math.sin(t*6)*2:p.moving?-Math.abs(Math.sin(t*9))*3:0;
    const reach=attack&&!aiming?Math.sin(Math.PI*Math.min(1,p.anim/.32))*6:0;
    c.save();
    c.imageSmoothingEnabled=false;
    c.translate(Math.round(p.x),Math.round(p.y-p.z+bob));
    c.scale(p.face,1);
    c.translate(Math.round(reach),butterfly?-6:0);
    if(!butterfly)c.rotate(attack?.055:p.moving?.026:Math.sin(t*3)*.012);
    c.drawImage(image,frame*w,0,w,h,-Math.round(w/2),-h,w,h);
    c.restore();
  }
  function bolts(skill,rank,face){
    const result=[];
    function add(kind,dx,dy,speed,life,size){result.push({kind,vx:dx*speed,vy:dy*speed,life,total:life,size,rank});}
    if(skill==='air'){
      const dirs=rank>=3?[[1,1],[-1,1],[1,-1],[-1,-1]]:rank===2?[[1,1],[0,1.65],[-1,1]]:rank===1?[[1,1],[-1,1]]:[[face,1]];
      for(const [x,y] of dirs)add('leaf',x,y*.62,285,rank>=3?.34:.59,9+rank);
    }else if(skill==='u'){
      if(rank<=1){
        for(const delay of [0,.115]){
          add('dart',face,0,680+rank*45,1.38,17+rank*3);
          result[result.length-1].delay=delay;
        }
      }
      else for(const dy of [-1,1])add('cyclone',face,dy*.056,520+rank*45,1.55+rank*.09,13+rank*4);
    }else if(skill==='i'&&rank){
      if(rank>=3){
        for(const lane of [-1,0,1]){
          add('arrow',face,lane*.12,940,1.15,20+rank);
          Object.assign(result[result.length-1],{delay:.36,offset:lane*4});
        }
      }else for(const sign of [-1,1])add('gust',sign,0,410+rank*25,rank<=2?.48+rank*.1:1,16+rank*4);
    }
    return result;
  }
  function art(c,b,x,y,t){
    c.save();c.translate(x,y);const s=b.size,dir=Math.sign(b.vx)||1;c.scale(dir,1);
    if(b.kind==='leaf'||b.kind==='dart'){
      const blade=b.kind==='leaf',image=sheets[6],width=blade?32+b.rank*4:s*4;
      c.rotate(Math.atan2(b.vy,Math.abs(b.vx))+.08*Math.sin(t*14));
      if(image.naturalWidth)c.drawImage(image,blade?64:0,0,64,36,-width/2,-width*.28,width,width*.56);
    }else if(b.kind==='cyclone'||b.kind==='arrow'){
      if(b.kind==='arrow')c.rotate(Math.atan2(b.vy,Math.abs(b.vx)));
      const tornado=b.kind==='cyclone', image=sheets[tornado?4:5];
      const idx=tornado?Math.floor(t*12)%3:b.kind==='arrow'?2:Math.floor(t*12)%2;
      const width=tornado?s*3.3:b.kind==='arrow'?108:s*3.9;
      const height=width*(image.naturalHeight/(image.naturalWidth/3));
      if(image.naturalWidth)c.drawImage(image,idx*image.naturalWidth/3,0,image.naturalWidth/3,image.naturalHeight,-width/2,tornado?-height:-height/2,width,height);
    }else if(b.kind==='gust'){
      const h=b.height||s*3;
      for(let band=0;band<4;band++){
        c.strokeStyle=['#528c8680','#78bda5ad','#a9e7b7','#e0ffdc'][band];
        c.lineWidth=band===3?2:3;
        c.beginPath();
        for(let j=0;j<=22;j++){
          const f=j/22;
          const edge=Math.sin(f*Math.PI)*s*.8+Math.sin(t*9+f*11)*3-band*6;
          if(j)c.lineTo(edge,-h*f);else c.moveTo(edge,0);
        }
        c.stroke();
      }
      c.fillStyle='#c8f6c6';
      for(let i=0;i<8;i++){
        const sweep=(t*2+i*.37)%1;
        c.fillRect(-s*(1-sweep)*1.8,-h*(i+.5)/8,5+10*sweep,2);
      }
    }else if(b.kind==='absorb'){
      const height=b.height||s*3, rings=7;
      for(let i=0;i<rings;i++){
        const f=i/(rings-1),w=s*(.25+.85*f);
        for(let j=0;j<12;j++){
          const a=t*12+i*.68+j*.22;
          c.fillStyle=j<4?'#31967d':j<9?'#84e8ac':'#e3ffcf';
          c.fillRect(Math.round(Math.cos(a)*w),Math.round(-height*f+Math.sin(a)*w*.25),Math.max(2,w*.22),2+f*2);
        }
      }
    }
    c.restore();
  }
  function waitingToFire(b,dt,arena){
    if(!(b.delay>0))return false;
    b.delay-=dt;
    if(b.kind!=='arrow')return b.delay>0;
    const p=b.archer;
    b.vx=Math.abs(b.vx)*p.face;
    b.x=p.x+p.face*38;
    b.y=(arena?p.y-26:p.y)+b.offset;
    b.z=(p.z||0)+98;
    if(arena)b.v=b.vx;
    return b.delay>0;
  }
  return {forms,kickContact,draw,art,bolts,waitingToFire,ultimate:{name:'万迪 · 华风使者',duration:8,power:2.48}};
})();