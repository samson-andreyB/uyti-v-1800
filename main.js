(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), sfx=window.sfx;
  const g=window.createShift(sfx.play);
  const ui={pause:false,muted:false,touch:matchMedia('(pointer:coarse)').matches,
    hover:-1,volume:4,music:3,shake:true,timer:false,keys:{}};
  const held=new Map();
  const keys={
    ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowDown:'down',KeyS:'down',
    ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyR:'retry',Escape:'pause',KeyP:'pause',KeyM:'sound',KeyL:'levels',KeyB:'awards'
  };
  let queued=false;
  function clear(){
    held.clear(); queued=false; ui.keys={};
    ui.titleAim=null;
    canvas.style.cursor='default';
  }
  const menu=ui.menu=window.makeMenu(g,ui,clear);
  const paint=window.makePainter(canvas,g,ui);
  sfx.setVolume(ui.volume/5,ui.muted);
  sfx.setMusicVolume(ui.music/5);
  const firstPage=menu.page;
  const intro=document.getElementById('intro'), entry=document.getElementById('entry');
  const proceed=entry.querySelector('button'), sound=entry.querySelector('input');
  menu.show('intro');
  if(!ui.muted)sfx.prepareContext();
  let preparedPage,preparedRoom;
  function prepareVoices(){
    if(ui.muted){preparedPage=null;return;}
    if(preparedPage===menu.page&&preparedRoom===g.items)return;
    preparedPage=menu.page;
    preparedRoom=g.items;
    sfx.prepareVoices?.(g,menu);
  }
  prepareVoices();
  sound.checked=!ui.muted;
  sound.addEventListener('change',()=>menu.soundToggle());
  if(!ui.muted&&ui.music)sfx.preloadMenu();
  // Запускаем звук прямо в обработчике клика, в том числе после отпускания пальца.
  proceed.addEventListener('click',e=>{
    if(e.pointerType==='touch')ui.touch=true;
    sfx.unlock();
    sfx.play('click');
    menu.show(firstPage);
    if(g.awards.openLevels)menu.key('KeyL');
    intro.remove();
    canvas.inert=false;
  });
  function press(id,action) {
    if(action==='sound'){menu.soundToggle();return;}
    if(menu.page!=='game')return;
    if(action==='pause'){menu.show('pause');sfx.play('click');return;}
    if(action==='retry'){clear();g.retry();ui.retryUntil=g.clock+.19;return;}
    if(action==='jump')queued=true;
    held.set(id,action);
  }
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(menu.page==='intro'){
      if(entry.hidden || e.code==='Space'&&e.target===sound)return;
      if(e.code==='Enter'||e.code==='Space'||e.code==='KeyM'){
        e.preventDefault();
        if(!e.repeat)(e.code==='KeyM'?sound:proceed).click();
      }
      return;
    }
    const action=e.code==='Enter'?'pause':keys[e.code];
    const zoom=menu.page==='levels'&&['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(e.code);
    if(!action && !zoom && !(e.code==='Tab'&&menu.page!=='game'))return;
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
    if(menu.hit)return 'dismiss';
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*1600/r.width,y=(e.clientY-r.top)*900/r.height;
    if(menu.page==='title')ui.titleAim={x,y,at:menu.clock};
    if(menu.page==='pause'&&y<90&&x>1435)return x<1511?'sound':'resume';
    if(menu.page!=='game')return menu.follow(x,y);
    if(y<90 && x>1435)return x<1511?'sound':'pause';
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
    if(!menu.hit&&menu.page!=='game'&&act&&act!=='sound'&&menu.focus!==act){
      menu.focus=act; sfx.play('select');
    }
    ui.hover=act==='sound'?0:act==='pause'?1:-1;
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
      const input={jump:queued};
      for(const act of held.values())if(act!=='jump')input[act]=true;
      if(queued)ui.jumpUntil=g.clock+.17;
      ui.keys={...input,jump:g.clock<ui.jumpUntil,retry:g.clock<ui.retryUntil};
      const currentRoom=g.index;
      while(lag+1e-9>=g.dt) {
        g.step(input,ui.shake); lag=Math.max(0,lag-g.dt);
        input.jump=queued=false;
        if(g.index!==currentRoom&&g.index%6===0){
          lag=0;
          menu.checkpoint();
          break;
        }
      }
      if(g.won)menu.show('won');
      else if(menu.page==='game')sfx.updateScene(g);
    }else if(!(menu.hit||menu.page==='won'&&menu.call)||document.hasFocus()){
      // Когда голос приостановлен из-за потери фокуса, комикс тоже ждёт.
      menu.update(delta);
    }
    prepareVoices();
    sfx.balanceVoice();
    g.awards.update(delta,menu);
    paint();
    requestAnimationFrame(frame);
  }
  // При ошибке загрузки обложки меню всё равно доступно. Готовности MP3 не ждём.
  document.getElementById('cover').decode().catch(()=>{}).then(()=>{
    requestAnimationFrame(frame);
    intro.querySelector('[role=status]').remove();
    entry.hidden=false;
  });
})();
