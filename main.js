(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), sfx=window.sfx;
  const g=window.createShift(sfx.play);
  const ui={pause:false,muted:false,touch:matchMedia('(pointer:coarse)').matches,
    hover:-1,volume:4,music:3,shake:true,timer:false,keys:{}};
  const held=new Map();
  const keys={
    ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',
    ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyR:'retry',KeyH:'ask',Escape:'pause',KeyP:'pause',KeyM:'sound',KeyL:'levels',KeyB:'awards'
  };
  let queued=false, ask=false;
  function clear(){
    held.clear(); queued=ask=false; ui.keys={};
    ui.titleAim=null;
    canvas.style.cursor='default';
  }
  const menu=ui.menu=window.makeMenu(g,ui,clear);
  const paint=window.makePainter(canvas,g,ui);
  sfx.setVolume(ui.volume/5,ui.muted);
  sfx.setMusicVolume(ui.music/5);
  function press(id,action) {
    if(action==='sound'){menu.soundToggle();return;}
    if(menu.page!=='game')return;
    if(action==='pause'){menu.show('pause');sfx.play('click');return;}
    if(action==='retry'){clear();g.retry();ui.retryUntil=g.clock+.19;return;}
    if(action==='ask'){ask=g.canAsk&&!g.dead&&!g.pass;return;}
    if(action==='jump')queued=true;
    held.set(id,action);
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    const action=e.code==='Enter'?'pause':keys[e.code];
    if(!action && !(e.code==='Tab'&&menu.page!=='game'))return;
    e.preventDefault();
    if(e.repeat)return;
    sfx.unlock();
    ui.titleAim=null;
    if(action==='levels'||action==='awards'||(menu.page!=='game'&&action!=='sound'))menu.key(e.code);
    else press(e.code,action);
  });
  window.addEventListener('keyup',e=>held.delete(e.code));
  function loseFocus(){
    sfx.setForeground(false);
    clear();
    if(menu.page==='game'||menu.page==='audit')menu.show('pause');
    else g.saveProgress();
  }
  window.addEventListener('pagehide',g.saveProgress);
  window.addEventListener('blur',loseFocus);
  window.addEventListener('focus',()=>sfx.setForeground(!document.hidden));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)loseFocus();
    else sfx.setForeground(document.hasFocus());
  });
  function area(e){
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*1600/r.width,y=(e.clientY-r.top)*900/r.height;
    if(menu.page==='title')ui.titleAim={x,y,at:menu.clock};
    if(menu.page==='pause'&&y<90&&x>1435)return x<1511?'sound':'resume';
    if(menu.page!=='game')return menu.follow(x,y);
    if(y<90 && x>1435)return x<1511?'sound':'pause';
    if(g.canAsk && !g.dead && !g.pass && x>=1294 && x<=1585 && y>=112 && y<=183)return 'ask';
    if(y<792)return '';
    if(ui.touch)return x<195?'left':x<375?'right':x>1390?'jump':x>1210?'down':x>633&&x<967?'retry':'';
    if(x>=155 && x<450)return x<224?'left':'right';
    if(x>=475 && x<830)return 'jump';
    if(x>=855 && x<1150)return 'down';
    return x>=1180&&x<1455?'retry':'';
  }
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ui.titleAim=null;});
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    const act=area(e);
    canvas.style.cursor=act?'pointer':'default';
    if(menu.page!=='game'&&act&&act!=='sound'&&menu.focus!==act){
      menu.focus=act; sfx.play('select');
    }
    ui.hover=act==='sound'?0:act==='pause'?1:act==='ask'?2:-1;
  });
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    if(e.pointerType==='touch')ui.touch=true;
    sfx.unlock();
    const act=area(e);
    if(!act)return;
    if(act==='sound')menu.soundToggle();
    else if(menu.page!=='game')menu.activate(act);
    else {
      canvas.setPointerCapture(e.pointerId);
      press(e.pointerId,act);
    }
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(name,e=>held.delete(e.pointerId));
  // При касании разрешение на звук может появиться только после отпускания.
  canvas.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')sfx.unlock();});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  let prev=0, lag=0;
  function frame(now){
    const delta=Math.min(.1,(now-prev)/1000);
    prev=now;
    if(menu.page==='game'){
      lag+=delta;
      const input={jump:queued,ask};
      for(const act of held.values())if(act!=='jump')input[act]=true;
      if(queued)ui.jumpUntil=g.clock+.17;
      ui.keys={...input,jump:g.clock<ui.jumpUntil,retry:g.clock<ui.retryUntil};
      const currentRoom=g.index;
      while(lag+1e-9>=g.dt) {
        g.step(input,ui.shake); lag=Math.max(0,lag-g.dt);
        input.jump=queued=input.ask=ask=false;
        if(g.index!==currentRoom&&g.index%6===0){
          lag=0;
          menu.checkpoint();
          break;
        }
      }
      if(g.won)menu.show('won');
    }else menu.update(delta);
    g.awards.update(delta,menu);
    paint();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
