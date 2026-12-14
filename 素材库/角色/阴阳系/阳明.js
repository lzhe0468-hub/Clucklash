'use strict';
window.YANGMING=(()=>{
  const names=['太极小鸡','灵鹤','升鹤','阴阳师'];
  const forms=window.NEO.forms.map((f,i)=>({...f,name:'阳明 · '+names[i],hint:['弧形气功波 · 八方散玉','踏阵护身 · 灵鹤行步','凌空展翅 · 八卦定身','悬玉环身 · 开启天道'][i]}));
  const paper='#f4ecd7',shade='#abb6bd',ink='#222737',gold='#c89b57',red='#a54142';
  const frames=new Map();
  function frame(level,step,strike){
    const key=[level,step,strike].join('/');
    if(frames.has(key))return frames.get(key);
    const img=document.createElement('canvas');img.width=96;img.height=96;
    const c=img.getContext('2d');c.translate(45,90);
    function shape(color,pts){
      c.fillStyle=color;c.strokeStyle=ink;c.lineWidth=1.5;c.beginPath();
      pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.stroke();
    }
    const foot=[-7,-3,5,9,7,3,-5,-9][step],beat=[0,4,8,5,0,-4,-8,-5][step];
    if(level<=2){
      const flying=level===2,head=strike?7:0;
      for(const sign of [-1,1]){
        const dx=foot*sign,lift=flying?8:Math.max(0,sign*beat);
        shape(gold,[[sign*4,-21],[dx*.5,-13],[dx+sign*4,-2-lift],[dx+sign*4+6,-1-lift],[dx+sign*4-1,-1-lift],[dx*.5-2,-12]]);
      }
      shape(paper,[[-24,-26],[-15,-34],[0,-35],[10,-31],[12,-45],[17+head,-52],[26+head,-52],[29+head,-48],[20+head,-46],[17,-38],[17,-27],[8,-19],[-5,-18]]);
      shape(gold,[[26+head,-50],[40+head,-48],[27+head,-46]]);
      c.fillStyle=red;c.fillRect(18+head,-54,7,3);c.fillStyle=ink;c.fillRect(24+head,-50,2,2);
      const rise=flying?23+beat:0,tail=flying?-39:-25;
      shape(flying?shade:paper,[[7,-31],[-4,-36],[-14,-35-rise],[tail,-36-rise],[-28,-27],[-32,-22],[-15,-24],[-19,-20],[-4,-22]]);
      for(let i=0;i<3;i++)shape(i===1?gold:ink,[[-9+i*5,-31], [tail+i*5,-34-rise+i*2],[-16+i*5,-26]]);
      if(flying)shape(red,[[17,-52],[5,-63-beat/2],[13,-53],[2,-55],[15,-48]]);
    }else{
      const divine=level===4,coat=divine?'#ffedbd':paper;
      for(const sign of [-1,1])shape(ink,[[sign*7,-24],[sign*8+sign*foot*.4,-2],[sign*9+sign*foot*.4+5,-1],[sign*3,-1],[sign*2,-24]]);
      shape(ink,[[-8,-60],[5,-60],[11,-42],[19,-9],[5,-13],[-6,-8],[-18,-11],[-10,-40]]);
      shape(coat,[[-9,-59],[4,-58],[0,-37],[12,-11],[1,-15],[-5,-12],[-10,-33]]);
      shape(shade,[[-7,-58],[-15,-53],[-24,-32],[-13,-28],[-4,-45]]);
      shape(coat,[[5,-58],[13,-53],[strike?33:23,strike?-51:-38],[strike?32:17,strike?-42:-29],[4,-43]]);
      shape(gold,[[-10,-39],[6,-40],[7,-36],[-10,-34]]);
      shape('#dcb799',[[-6,-72],[5,-73],[9,-65],[5,-58],[-2,-58],[-7,-65]]);
      shape(ink,[[-9,-62],[-9,-74],[-4,-79],[-6,-84],[1,-87],[5,-81],[3,-77],[9,-73],[7,-68],[1,-71],[-4,-68],[-6,-53]]);
      c.fillStyle=gold;c.fillRect(-8,-80,16,2);c.fillStyle=ink;c.fillRect(4,-67,3,1);
      if(divine)for(const sign of [-1,1])shape(gold,[[sign*8,-57],[sign*24,-65-beat/2],[sign*17,-50],[sign*9,-45]]);
    }
    frames.set(key,img);return img;
  }
  function orb(c,x,y,r){
    c.fillStyle='#ede5c8';c.beginPath();c.arc(x,y,r+1,0,7);c.fill();
    c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.fillStyle='#8996a2';c.fillRect(x-r*.5,y-r*.55,2,2);
  }
  const atlas=new Image();
  atlas.src=new URL('三相.png',document.currentScript.src).href;
  const motionSheets=['升鹤振翅.png','阴阳师行步.png'].map(name=>{const image=new Image();image.src=new URL(name,document.currentScript.src).href;return image;});
  const regions=[[18,77,642,598],[713,176,609,535],[1391,10,752,701]];
  function orbit(c,t,front,divine){
    const count=divine?9:7;
    for(let i=0;i<count;i++){
      const a=t*(divine?1.65:.85)+i*2*Math.PI/count,depth=Math.sin(a);
      if((depth>=0)!==front)continue;
      const x=Math.cos(a)*(divine?59:42),y=-63+depth*(divine?29:17)-x*.22;
      orb(c,Math.round(x),Math.round(y),Math.round((divine?5:3)+depth));
    }
  }
  function craneAura(c,t){
    c.save();c.strokeStyle='#e6d69e99';c.lineWidth=1.5;
    for(let i=0;i<3;i++){
      const a=t*.9+i*2.09;c.beginPath();c.ellipse(0,-36,51,14,-.22,a,a+1.25);c.stroke();
      const x=Math.cos(a)*46,y=-39+Math.sin(a)*16-x*.2;
      c.fillStyle=paper;c.fillRect(x-3,y,7,1);c.fillRect(x,y-3,1,7);
    }
    c.restore();
  }
  function draw(c,p,t){
    if(!p.level)return window.NEO.draw(c,{...p,element:'yin'},t);
    const lv=p.ultimate>0?4:p.level,step=p.moving||lv===2||lv===4?Math.floor(t*10)%8:0;
    const scale=[0,1.18,1.54,1.23,1.46][lv];c.save();c.translate(p.x,p.y-p.z);c.scale(p.face,1);
    if(lv>=3&&!p.silhouette)orbit(c,t,false,lv===4);
    if(lv===2)craneAura(c,t);
    c.imageSmoothingEnabled=false;
    if(lv>=2&&atlas.naturalWidth){
      const [sx,sy,sw,sh]=regions[lv-2],height=[92,113,137][lv-2],width=Math.round(height*sw/sh);
      const beat=Math.sin(t*(lv===2?5:10));
      const attack=p.anim>0&&['j','punch'].includes(p.pose);
      c.save();c.translate(attack?5:0,lv===2?Math.round(beat*3):p.moving?-Math.round(Math.abs(beat)*3):0);
      c.rotate(attack?.07:p.moving?beat*.025:0);
      const motion=lv===2||lv===3&&p.moving?motionSheets[lv-2]:null;
      if(motion?.naturalWidth){
        c.drawImage(motion,step*144,0,144,144,-width*.6,-height*1.1,width*1.2,height*1.2);
      }else
      c.drawImage(atlas,sx,sy,sw,sh,-Math.round(width/2),-height,width,height);
      c.restore();
    }else c.drawImage(frame(lv,step,p.anim>0&&['j','punch'].includes(p.pose)),-45*scale,-90*scale,96*scale,96*scale);
    if(lv>=3&&!p.silhouette)orbit(c,t,true,lv===4);
    if(lv===4){c.translate(0,-150);c.rotate(-.18);for(let i=0;i<3;i++){c.strokeStyle=[gold,shade,paper][i];c.lineWidth=2;c.beginPath();c.ellipse(0,0,27+i*5,10+i*3,t*.2+i*.28,0,7);c.stroke();}orb(c,0,0,18);}
    c.restore();
  }
  return {forms,draw,ultimate:{name:'阳明 · 天道仙师',duration:8,power:2.48}};
})();
