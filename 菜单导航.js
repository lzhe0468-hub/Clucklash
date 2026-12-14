'use strict';
// Directional navigation follows the visible layout, including the staggered character grid.
document.addEventListener('keydown',event=>{
  const vectors={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const axis=vectors[event.key];
  if(!axis||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.target.closest?.('select,input,textarea'))return;
  const menu=['#home-archive','#character-select','#main-menu','#lobby']
    .map(selector=>document.querySelector(selector)).find(el=>el&&!el.hidden&&!el.inert&&el.getClientRects().length);
  if(!menu)return;
  const items=[...menu.querySelectorAll('button:enabled,a[href],select:enabled')].filter(el=>el.getClientRects().length);
  if(!items.length)return;
  const current=document.activeElement;
  if(!items.includes(current)){
    if(current!==document.body)return;
    event.preventDefault();items[0].focus();return;
  }
  const center=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];};
  const [x,y]=center(current);
  let best=null,score=Infinity;
  for(const el of items){
    const [cx,cy]=center(el),dx=cx-x,dy=cy-y;
    const along=dx*axis[0]+dy*axis[1],across=Math.abs(dx*axis[1]-dy*axis[0]);
    if(along<2)continue;
    const distance=along+across*2;
    if(distance<score){best=el;score=distance;}
  }
  if(best){event.preventDefault();best.focus();}
});
