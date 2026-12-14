'use strict';
(() => {
const base=new URL('.',document.currentScript.src);
const maps=['夜雨1','夜雨2','夜雨3','夜雨4','夜雨5','夜雨工业街'].map(name=>{
  const image=new Image();image.src=new URL('素材库/场景/'+name+'.png',base).href;return image;
});
function draw(ctx,stage,camera,W,H,clock,motion=true){
  const scene=maps[stage];
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  function path(points,color,width){
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    ctx.moveTo(...points[0]);ctx.lineTo(...points[1]);ctx.stroke();
  }
  if(scene.complete&&scene.naturalWidth){
    const scale=Math.max(W/scene.naturalWidth,H/scene.naturalHeight);
    const w=scene.naturalWidth*scale,h=scene.naturalHeight*scale;
    const offset=camera*.61;
    const first=Math.floor(offset/w);
    for(let i=first;i*w-offset<W;i++){
      ctx.save();ctx.translate(Math.round(i*w-offset),0);
      if(i%2){ctx.translate(w,0);ctx.scale(-1,1);}
      ctx.drawImage(scene,0,(H-h)/2,w+.5,h);ctx.restore();
    }
  }else{
    rect(0,0,W,H,'#26283f');
    const first=Math.floor(camera*.61/97);
    for(let i=first;i<first+12;i++)rect(i*97-camera*.61,83+i%4*24,86,232,'#151d31');
    rect(0,311,W,H-311,'#30384b');
  }
  const tint='#123b5228';
  rect(0,0,W,H,tint);
  const g=ctx.createLinearGradient(0,H-125,0,H);
  g.addColorStop(0,'#10142200');g.addColorStop(1,'#101422ab');
  rect(0,H-125,W,125,g);
  if(motion)for(let i=0;i<43;i++){
    const y=(i*73+clock*114)%H;
    const x=((i*67-clock*40)%W+W)%W;
    path([[x,y],[x-3,y+8+i%4]],i%5===0?'#d3eaff52':'#9cd9ff26',2);
  }
}
function deck(ctx,bounds,camera){
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const {x1,x2,y1,y2}=bounds;
  const first=x1+Math.max(0,Math.floor((camera-x1)/64))*64;
  rect(x1,y1,x2-x1,y2-y1+13,'#172033');
  for(let x=first;x<Math.min(x2,camera+960);x+=64){
    const w=Math.min(64,x2-x),index=Math.round((x-x1)/64);
    ctx.save();ctx.beginPath();ctx.rect(x,y1,w,y2-y1+14);ctx.clip();
    for(let row=0;row<6;row++){
      const y=y1+row*17,shift=(row%2)*32;
      rect(x,y,64,16,['#494956','#414653','#504951'][(row+index%3)%3]);
      rect(x+shift,y,2,16,'#2c3241');
      rect(x+shift+2,y+1,1,14,'#62616a');
      for(let n=0;n<3;n++){
        const gx=x+(index*17+row*13+n*21)%58;
        rect(gx,y+4+n*4,4+(index+row+n)%10,1,'#77727b66');
      }
      rect(x+shift+5,y+3,2,2,'#aca598');rect(x+shift+5,y+5,2,1,'#272d3b');
    }
    rect(x,y1,64,3,'#f1bb69');rect(x,y2-4,64,4,'#e1ad65');
    for(let k=0;k<64;k+=16)rect(x+k,y2-4,7,4,'#594331');
    rect(x,y2+4,64,3,'#433a49');rect(x+9,y2+9,5,2,'#7f6662');
    if(index%3===0){rect(x+12,y2+1,32,9,'#222735');rect(x+16,y2+2,24,2,'#656471');}
    ctx.restore();
  }
  rect(x1,y1,3,y2-y1,'#ffcd70');rect(x2-3,y1,3,y2-y1,'#ffcd70');
}
function seaPlatforms(start,spacing,gateOffset){
  const lanes=[[349,448],[373,472],[329,428],[358,457]];
  const gapCenters=[0,1,2].map(i=>start+i*spacing+gateOffset+143);
  const halfGap=31;
  return lanes.map(([y1,y2],i)=>({
    x1:i===0?start-535:gapCenters[i-1]+halfGap,
    x2:i===3?start+4*spacing+gateOffset+125:gapCenters[i]-halfGap,y1,y2
  }));
}
window.CHAPTER_MAPS={draw,deck,maps,seaPlatforms};
})();
