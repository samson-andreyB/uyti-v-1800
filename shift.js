// Координата яруса отсчитывается от пола. Физика работает с шагом 1/120 с.
window.createShift = function (playSound, clip) {
  'use strict';
  // В повторе оставляем эффекты, но не запускаем и не прерываем голос.
  const sound=clip ? (name,...args)=>{if(name!=='voice')playSound(name,...args);} : playSound;
  const dt = 1 / 120, floor = 756, height = h => floor - h * 134;
  const deathTime=.46, passTime=.48, extraTicks=Math.round(1.05/dt);
  let heldTicks=0;
  const g = {dt, height, deaths:0, total:0, clock:0, playing:false, tries:0, streak:0, best:0, particles:[]};
  const p = g.p = {};
  let script, exit, jumpBuffer, grace, lastStep, previousOpen;
  let reasonVoice, hintVoice;
  // Записываем только игровые команды текущей попытки. В досье остаётся
  // по одному последнему примеру на каждую причину гибели.
  let actions, origin;
  function add(type,x,h=0,label='',extra={}) {
    const obj = {type,x,y:height(h),label,...extra};
    g.items.push(obj);
    return obj;
  }
  function shelf(a,b,h) {
    const o = {a,b,y:height(h),h};
    g.platforms.push(o);
    return o;
  }
  function door(x=1470,h=0) {
    exit=add('door',x,h,'ВЫХОД');
    g.exit=exit;
    return exit;
  }
  const near = (o,r=52) => Math.abs(p.x-o.x)<r;
  const on = (o,r) => !o.hidden && p.ground && Math.abs(p.y-o.y)<2 && near(o,r);
  const zone = (a,b) => p.x>=a && p.x<=b;
  // Первая фраза остаётся в досье. В совет выводим только подсказку.
  const caption = reason => reason.match(/^.*?[.!?]+(?=\s|$)/u)?.[0] || reason;
  function showHint(line,duration,afterDeath=false) {
    g.message=g.advice && line ? line : '';
    g.messageTime=g.message ? duration : 0;
    g.roast=afterDeath;
  }
  function say(line, duration=2.8, voice) {
    if(g.dead) return;
    if(voice) sound('voice',voice);
    showHint(line,duration);
  }
  function burst(x,y,n=12,color='gold') {
    // Узор зависит от места и момента события, в повторе он тот же.
    for(let i=0;i<n;i++) {
      const t=g.clock*9+i*2.39996, speed=225+155*Math.sin(i*37+x);
      const dust=color==='dust', life=(dust?.31:.55)+.15*Math.sin(i*23+y);
      g.particles.push({x,y,vx:Math.cos(t)*speed,vy:dust?-90-Math.abs(Math.sin(t))*155:Math.sin(t)*speed-185,
        life,duration:life,size:9+4*Math.cos(i*53),color,i});
    }
  }
  function record(reason,room=0,kind) {
    g.deaths++;
    g.streak=0;
    g.awards?.death(room,kind);
    const old=g.history.find(e=>e.room===room && e.reason===reason);
    if(old) {
      old.hits++;
      g.history.splice(g.history.indexOf(old),1);
    }
    const entry=old||{room,reason,caption:room>0?caption(reason):reason,hits:1};
    if(room>0 && !clip) {
      entry.clip={...origin,index:room-1,number:g.deaths,keys:Uint8Array.from(actions)};
    }
    g.history.unshift(entry);
    sound('death',g.deaths);
    g.saveProgress?.();
  }
  function kill(reason, culprit, effect='slam', voice, hint) {
    if(g.dead || g.pass) return;
    if(culprit) culprit.active=true;
    sound(effect);
    g.dead=dt; g.reason=reason;
    g.reasonHint=hint ?? reason.slice(caption(reason).length).trim();
    reasonVoice=voice;
    g.tries++; record(reason,g.index+1);
    if(voice) sound('voice',voice);
    showHint(g.reasonHint,4,true);
    g.effect=effect;
    burst(p.x,p.y-60,26,'red');
  }
  function use(o,r) {
    if(o.active || !on(o,r) || g.dead) return false;
    o.active=true;
    o.activatedAt=g.clock;
    if(o.type==='card') { o.hidden=true; p.carry=true; sound('take'); }
    else sound('press');
    burst(o.x,o.y-40);
    return true;
  }
  function unlock() {
    if(g.dead) return;
    exit.active=true;
  }
  function start(x,h=0,face=1) {
    Object.assign(p,{x,y:height(h),face});
  }
  const rooms = window.makeRooms({g,p,dt,add,shelf,door,start,zone,on,near,use,unlock,kill,say,burst,sound,height});
  g.count=rooms.length;
  g.roomTitles=rooms.map(([title])=>title);
  if(!clip)g.awards=window.makeAwards?.(g);
  g.hunt=window.makeEggHunt?.(g,id=>g.awards?.found(id));
  function load(index,again=false,restore=false,silent=false) {
    actions=[];
    heldTicks=0;
    const [title,line,setup,hint]=rooms[index];
    hintVoice=hint;
    if(!again){g.tries=0;g.advice=false;reasonVoice=g.reasonHint=undefined;}
    g.canAsk=g.tries>=4;
    origin={clock:g.clock,restore,reason:again?g.reason:'',reasonHint:g.reasonHint,again,tries:g.tries,advice:g.advice};
    Object.assign(g,{index,title,line,theme:Math.floor(index/6),items:[],platforms:[],
      dead:0,pass:0,time:0,particles:[],message:'',messageTime:0,roast:false,won:false,
      reverse:false,wind:0,dim:false,flash:0,backup:false,restore});
    Object.assign(p,{x:115,y:floor,vy:0,face:1,ground:true,crouch:false,run:0,carry:false,
      landed:false,jumped:false,drop:false,dir:0,takeoff:null,touchdown:null,footstep:null});
    jumpBuffer=0; grace=.1; lastStep=-1;
    script=setup();
    g.awards?.newAttempt();
    g.hunt?.reset();
    previousOpen=exit.active;
    if(again) {
      if(!silent)sound('respawn');
      if(g.reason && !restore) showHint(g.reasonHint,4.2,true);
    } else g.reason='';
  }
  function motion(input) {
    p.landed=p.jumped=p.drop=false;
    const dir=(Number(!!input.right)-Number(!!input.left))*(g.reverse?-1:1);
    p.dir=dir;
    p.crouch=!!input.down && p.ground;
    p.run=Math.abs(dir)*(p.crouch?.55:1);
    if(dir) p.face=dir;
    if(input.jump) jumpBuffer=.12;
    if(p.ground) grace=.105;
    if(jumpBuffer>0 && grace>0) {
      if(p.crouch && p.y<floor-1) {
        p.y+=4; p.vy=160; p.drop=true;
      } else {
        p.vy=-810; p.jumped=true; sound('jump');
        p.takeoff={t:g.clock,x:p.x,y:p.y};
      }
      p.crouch=p.ground=false; grace=jumpBuffer=0;
    }
    grace-=dt; jumpBuffer-=dt;
    p.x=Math.max(36,Math.min(1564,p.x+dt*(dir*(p.crouch?170:310)+g.wind)));
    const from=p.y;
    p.vy+=1900*dt;
    let to=p.y+p.vy*dt;
    let base=floor;
    for(const s of g.platforms) {
      if(!s.hidden && p.x>=s.a-13 && p.x<=s.b+13 && s.y>=from-.1) base=Math.min(base,s.y);
    }
    if(to>=base && p.vy>=0) {
      if(!p.ground) {
        p.landed=true; sound('land'); lastStep=g.clock;
        p.touchdown={t:g.clock,x:p.x,y:base,force:Math.min(1,p.vy/780)};
        burst(p.x,base,4,'dust');
      }
      to=base; p.vy=0; p.ground=true; p.crouch=!!input.down;
      if(dir && g.clock-lastStep>(p.crouch?.31:.18)) {
        sound('step'); lastStep=g.clock;
        if(!p.crouch) p.footstep={t:g.clock,x:p.x,y:base,dir};
      }
    } else p.ground=false;
    p.y=to;
  }
  // Короткие реакции из уже записанных реплик для кадров без своей фразы.
  const caught=['cat-318','cat-162','cat-280','cat-161'];
  const escaped=['cat-321','cat-125','cat-239','cat-185'];
  function reactionProgress(){
    if(g.won||(!g.dead&&!g.pass))return 0;
    // Шеф злорадствует при первой и каждой четвёртой гибели в комнате.
    if(g.dead&&g.tries!==1&&g.tries%4!==0)return 0;
    return ((g.dead||g.pass)+heldTicks*dt)/((g.dead?deathTime:passTime)+extraTicks*dt);
  }
  function step(input,closeUps=true) {
    // На пике действия движется только кот. В досье уже есть стоп-кадр.
    if(closeUps&&!clip&&(g.dead||g.pass)>=.21&&heldTicks<extraTicks&&reactionProgress()){
      if(!heldTicks && (g.pass || !reasonVoice)){
        const lines=g.pass?escaped:caught;
        sound('reaction',lines[(g.index+Math.floor(g.tries/4))%lines.length]);
      }
      heldTicks++;
      return;
    }
    g.clock+=dt;
    if(g.won) return;
    if(input.left||input.right||input.jump||input.down) g.playing=true;
    if(g.playing) g.total+=dt;
    g.flash=Math.max(0,g.flash-dt);
    for(const q of g.particles) {
      q.life-=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.vy+=790*dt;
    }
    g.particles=g.particles.filter(q=>q.life>0);
    if(g.dead) {
      g.dead+=dt;
      if(g.dead>=deathTime) load(g.index,true);
      return;
    }
    if(g.pass) {
      g.pass+=dt;
      if(g.pass>=passTime) {
        if(g.index===g.count-1) {g.won=true; sound('win');}
        else load(g.index+1);
      }
      return;
    }
    g.time+=dt;
    if(!clip)actions.push((input.left?1:0)|(input.right?2:0)|(input.down?4:0)|(input.jump?8:0)|(input.ask?16:0));
    if(input.ask && g.canAsk){
      g.advice=!g.advice;
      if(g.advice)g.awards?.unlock('chat');
      sound('click');
      showHint(g.reason && g.reasonHint,4.2,true);
      if(!g.advice) sound('voice');
      else if(g.reason && reasonVoice) sound('voice',reasonVoice);
      g.saveProgress?.();
    }
    if(g.messageTime>0 && (g.messageTime<3.6 || p.dir || input.down || input.jump || !g.roast))
      g.messageTime-=dt;
    motion(input);
    g.awards?.step();
    script();
    if(g.dead) return;
    g.hunt?.step();
    // Базовая подсказка видна только после исчезновения комментария.
    if(g.advice && hintVoice && g.messageTime<=0){
      sound('voice',hintVoice);
      hintVoice=null;
    }
    if(exit.active && !previousOpen) {
      exit.openedAt=g.clock;
      sound('open'); burst(exit.x,exit.y-130);
    }
    previousOpen=exit.active;
    if(exit.active && on(exit,43)) {
      if(!g.tries){
        g.streak++;
        g.best=Math.max(g.best,g.streak);
      }
      g.pass=dt; sound('pass'); burst(p.x,p.y-100,30);
      g.awards?.pass();
      g.saveProgress?.();
    }
  }
  function retry() {
    if(g.pass || g.won) return;
    // При быстром возрождении и восстановлении копии даём коту договорить.
    const restore=g.backup && !g.dead;
    if(!restore && !g.dead) sound('voice');
    if(!g.dead) g.reason='';
    load(g.index,true,restore);
  }
  // Переход через меню прерывает серию, но сохраняет досье и статистику смены.
  function selectRoom(index) {
    sound('voice');
    g.streak=0; g.playing=false;
    g.awards?.begin(index);
    load(index);
  }
  function reset() {
    g.total=g.deaths=g.streak=g.best=0; g.playing=false;
    g.history=[];
    g.awards?.begin(0);
    load(0);
  }
  function resumeShift(state){
    const {index,exam,continuous,won,tries,advice,reason,reasonHint}=state;
    g.awards.begin(index,continuous,exam);
    Object.assign(g,{tries,advice,reason,reasonHint});
    load(index,tries>0,false,true);
    g.won=won;
  }
  Object.assign(g,{step,retry,reset,record,selectRoom,resumeShift,reactionProgress});
  if(clip){
    g.history=[];g.deaths=clip.number-1;g.clock=clip.clock;g.reason=clip.reason;
    g.tries=clip.tries||0;g.advice=!!clip.advice;g.reasonHint=clip.reasonHint;
    load(clip.index,clip.again,clip.restore);
    g.playing=true;
  }else reset();
  return g;
};

// Просмотр не вызывает step у настоящей игры. Переигрываем шаги той же
// физики в отдельном экземпляре, сохраняя скорость и момент нажатия.
window.makeReplay=function(clip){
  const {keys}=clip;
  const begin=Math.max(0,keys.length-360), end=keys.length+24;
  let tick=0, lag=0, live=false;
  const reel={slow:true,paused:false,done:false,progress:0,mask:0};
  function advance(){
    const mask=keys[tick++]||0;
    reel.mask=mask;
    reel.state.step({left:mask&1,right:mask&2,down:mask&4,jump:mask&8,ask:mask&16});
    if(mask&8)reel.jumpUntil=tick+24;
  }
  function rewind(){
    tick=lag=0; live=false;
    reel.done=reel.paused=false;
    reel.jumpUntil=reel.progress=0;
    reel.state=window.createShift((...args)=>{if(live)window.sfx.play(...args);},clip);
    while(tick<begin)advance();
    live=true;
  }
  reel.update=function(delta){
    if(reel.paused||reel.done)return;
    lag+=delta*(reel.slow?.5:1);
    while(lag>=reel.state.dt && tick<end){
      advance(); lag-=reel.state.dt;
    }
    reel.progress=(tick-begin)/(end-begin);
    reel.jump=tick<reel.jumpUntil;
    reel.done=tick===end;
  };
  reel.toggle=function(){
    if(reel.done)rewind();
    else reel.paused=!reel.paused;
  };
  rewind();
  return reel;
};
