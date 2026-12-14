'use strict';
(() => {
  const names=['霜纹小鸡','冰霜行者','冰焰鹰','冰灵'];
  const forms=window.NEO.forms.map((form,i)=>({...form,name:'库拉 · '+names[i],
    hint:['冰晶与双侧冰冻','冰刺和冰冻范围扩大','冰墙可挡弹，腾空释放吐息','冰轮回旋，召唤滚动冰球'][i]}));
  const images=Array.from({length:12},(_,i)=>{
    const img=new Image();img.src=new URL('库拉'+i+'.png',document.currentScript.src).href;return img;
  });
  function sprite(ctx,index,x,y,height,face=1){
    const img=images[index];if(!img.naturalWidth)return;
    const width=height*img.naturalWidth/img.naturalHeight;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(face,1);
    ctx.drawImage(img,-width/2,-height,width,height);ctx.restore();
  }
  function draw(ctx,p,time){
    if(p.level===0&&!p.ultimate)return window.NEO.draw(ctx,{...p,element:"ice"},time);
    const frame=p.ultimate>0?5:p.level===3?4:p.level===2&&p.jump>0?3:p.level;
    const height=[39,66,87,105,108,124][frame];
    const bob=p.moving?Math.abs(Math.sin(time*11))*3:0;
    const lean=p.anim>0&&['j','punch','air','u','thrust'].includes(p.pose)?4:0;
    sprite(ctx,frame,p.x+lean*p.face,p.y-p.z-bob,height,p.face);
  }
  window.KULA={forms,ultimate:{name:'库拉 · 镜冰双子',duration:8,power:2.48},draw,sprite};
})();
