// Состояние экранов общее для клавиатуры, мыши и касаний.
window.makeMenu=function(g,ui,clear){
  'use strict';
  const audio=window.sfx;
  const m={page:'title',clock:0,since:0,focus:'',buttons:[],returnTo:'title',
    started:false,pranks:0,calls:0,stamps:0,checked:true,pageNo:0,tab:0,sheet:0,hit:null,seal:null};
  const sheets=()=>Math.ceil(g.awards.groups[m.tab].length/6);
  const trap=(headline,reason,kind,sound='stamp')=>{
    if(m.hit && m.hit.age<.5)return;
    g.record(reason,m.page==='audit'?-g.index:0,kind);
    audio.play(sound);
    m.hit={headline,reason,kind,age:0};
  };
  function soundToggle(){
    ui.muted=!ui.muted;
    audio.mute(ui.muted);
    g.saveProgress?.();
    audio.play('click');
    layout();
  }
  function changeVol(dir,music){
    if(music){
      ui.music=Math.max(0,Math.min(5,ui.music+dir));
      audio.setMusicVolume(ui.music/5);
    }else{
      const value=Math.max(0,Math.min(5,(ui.muted?0:ui.volume)+dir));
      if(value>0)ui.volume=value;
      ui.muted=!value;
      audio.setVolume(ui.volume/5,ui.muted);
    }
    audio.play('press');
    g.saveProgress?.();
  }
  function layout(){
    const a=m.buttons=[];
    const b=(id,label,x,y,w,h,look='flat',number)=>{
      const locked=look==='room'?!g.awards.isOpen(number-1):look==='exam'?!g.awards.isOpen(number,true):false;
      a.push({id,label,x,y,w,h,look,number,locked});
    };
    const back=()=>b('back','Назад',800,733,335,73,'back');
    switch(m.page){
      case 'audit':
        m.audit.buttons(b);
        b('pause','Пауза',1204,49,164,58,'back');
        break;
      case 'title': {
        const playing=m.started&&!g.won;
        const text=playing?'Продолжить':m.pranks>=4?'Сбежать':'Играть';
        b(playing?'resume':m.pranks>=4?'escape':'play',text,307,433,467,98,'primary');
        b('help','Как играть',307,552,451,77,'secondary');
        b('settings','Настройки',307,652,451,77,'secondary');
        b(playing?'reset':'exit',playing?'Новая смена':'Выход',307,752,451,77,'secondary');
        b('awards','Награды',898,828,273,74,'record');
        b('levels','Уровни',1192,828,273,74,'record');
        b('records','Досье',1465,828,211,74,'record');
        b('credits','Авторы',175,851,196,48,'link');
        break;
      }
      case 'pause':
        b('resume','Продолжить',659,340,500,78,'primary');
        b('settings','Настройки',659,442,491,75,'secondary');
        b('help','Как играть',659,540,491,75,'secondary');
        b('title','Главное меню',659,638,491,75,'secondary');
        b('coffee','Кофе за счёт фирмы',1068,561,257,242,'coffee');
        b('levels','Уровни',489,746,235,67,'back');
        b('awards','Награды',748,746,239,67,'back');
        b('records','Досье и повторы',1062,746,342,67,'back');
        break;
      case 'awards':
        ['Сотрудник','Награды кота','Пасхалки'].forEach((label,i)=>
          b('tab'+i,label,800+(i-1)*458,204,440,64,'tab',i));
        if(sheets()>1){
          b('prev','←',660,789,90,64,'small');
          b('next','→',940,789,90,64,'small');
        }
        b('back','Назад',1345,789,260,64,'back');
        break;
      case 'levels':
        for(let group=0;group<6;group++){
          const x=800+(group%3-1)*465, y=266+Math.floor(group/3)*325;
          for(let row=0;row<6;row++){
            const number=group*6+row+1;
            b('room'+number,g.roomTitles[number-1],x,y+row*39,433,38,'room',number);
          }
          const after=(group+1)*6;
          if(after<g.count)b('exam'+after,window.auditTitles[group],x,y+234,433,38,'exam',after);
          else b('back','Назад',x,y+234,433,38,'return');
        }
        break;
      case 'settings':
        b('minus','−',917,265,68,62,'small');
        b('plus','+',1172,265,68,62,'small');
        b('musicMinus','−',917,346,68,62,'small');
        b('musicPlus','+',1172,346,68,62,'small');
        b('shake','Тряска экрана и крупные планы',800,430,844,68,'switch');
        b('timer','Секундомер',800,512,844,68,'switch');
        b('immortal','Бессмертие',800,594,844,68,'switch');
        back(); break;
      case 'help':
        b('back','Понятно',1029,722,318,80,'primary');
        b('skip','Пропустить обучение',574,722,476,76,'back');
        break;
      case 'records':
        g.history.slice(5*m.pageNo,5*m.pageNo+5).forEach((entry,i)=>{
          if(entry.clip)b('film'+i,entry.caption,800,361+i*65,1142,57,'film');
        });
        if(m.pageNo>0)b('prev','←',387,729,94,67,'small');
        if((m.pageNo+1)*5<g.history.length)b('next','→',1213,729,94,67,'small');
        back(); break;
      case 'replay':
        b('toggle','Пауза',786,849,244,64,'small');
        b('speed','Скорость',1020,849,173,64,'small');
        b('files','В досье',1362,849,290,64,'small');
        break;
      case 'credits':
        b('listen','Послушать кота',596,733,394,73,'back');
        b('back','Назад',1034,733,335,73,'back');
        break;
      case 'reset':
        b('title','Оставить как есть',574,609,405,78,'primary');
        b('fresh','Начать заново',1028,609,395,76,'secondary');
        break;
      case 'form':
        b('sign','Подписать',1025,676,398,85,'primary');
        b('check','Согласен на ещё один созвон',793,523,855,86,'checkbox');
        b('title','Назад',561,676,372,82,'back');
        break;
      case 'stamp':
        b('press','Поставить печать',800,707,560,80,'primary');
        b('backForm','Назад',404,711,168,61,'back');
        break;
      case 'won':
        b('fresh','Ещё одну смену',1111,702,419,73,'primary');
        b('levels','Уровни',933,777,160,47,'link');
        b('awards','Награды',1111,777,176,47,'link');
        b('records','Досье',1289,777,160,47,'link');
        break;
    }
    if(!a.some(v=>v.id===m.focus&&!v.locked))m.focus=a.find(v=>!v.locked)?.id||'';
  }
  function show(page,focus=''){
    clear();
    const previous=m.page;
    if(previous==='credits' && page!=='credits' || previous==='stamp' && page==='form' ||
       previous==='won' && page!=='won')audio.play('voice');
    m.page=page;
    if(page==='title'||page==='won')audio.setTheme?.('menu');
    if(page==='game'||page==='audit')audio.setTheme?.('game');
    if(page==='pause'||(['levels','awards'].includes(page)&&['game','audit'].includes(previous)))audio.setTheme?.(null);
    if(page==='stamp' && previous!=='stamp')audio.play('voice',m.stamps>=4?'cat-310':'cat-309');
    if(page==='won' && previous==='game')audio.play('voice','cat-333');
    m.since=0; m.focus=page==='awards'?'tab'+m.tab:focus; m.hit=null; m.seal=null;
    ui.hover=-1;ui.pause=page==='pause';ui.page=page;
    if(page==='records'&&!focus)m.pageNo=0;
    if(page!=='replay')m.movie=null;
    layout();
    if(['game','audit','pause','won','title'].includes(page))g.saveProgress?.();
  }
  function sub(page){
    m.returnTo=m.page;
    m.previousFocus=m.focus;
    show(page,page==='levels'?(m.audit?'exam'+g.index:'room'+(g.index+1)):'');
  }
  function back(){
    if(m.page==='title'||m.page==='won')return;
    if(m.page==='replay')show('records',m.row);
    else if(m.page==='pause')resume();
    else if(m.page==='stamp')show('form');
    else if(m.page==='form'||m.page==='reset')show('title',m.page==='reset'?'reset':'exit');
    else if(m.page==='game'||m.page==='audit')show('pause');
    else show(m.returnTo,m.previousFocus);
  }
  function select(step,axis){
    let buttons=m.buttons.filter(b=>!b.locked);
    if(m.page==='levels'&&axis){
      const current=buttons.find(b=>b.id===m.focus);
      const aligned=buttons.filter(b=>b[axis]===current[axis]);
      if(aligned.length>1)buttons=aligned;
    }
    const idx=buttons.findIndex(v=>v.id===m.focus);
    const n=buttons.length;
    if(n){m.focus=buttons[(idx+step+n)%n].id; audio.play('select');}
  }
  function follow(x,y){
    return m.buttons.find(v=>!v.locked && Math.abs(x-v.x)<=v.w/2 && Math.abs(y-v.y)<=v.h/2)?.id||'';
  }
  const stampPhase=()=>m.since/.68%2;
  function stampX(){
    const u=stampPhase();
    return 434+732*(u>1?2-u:u);
  }
  // Граница на бланке и проверка попадания движутся синхронно.
  function stampEdge(){return 1095+32*Math.sin(m.since*8.5);}
  function busy(){return m.seal || (m.hit&&m.hit.age<.53);}
  function resume(){show(m.audit?'audit':'game');}
  function prepareAudit(errors=0){
    m.audit=window.makeAudit(g.index/6,m,trap,layout,()=>{
      m.audit=null;
      show('game');
      audio.play('open');
    },errors,()=>{
      g.awards?.audit(g.index/6);
      g.saveProgress?.();
    });
  }
  function checkpoint(){
    prepareAudit();
    audio.play('flip');show('audit');
  }
  function activate(id){
    if(!id||busy())return;
    if(m.page==='levels'&&!m.buttons.some(b=>b.id===id&&!b.locked))return;
    m.focus=id;
    audio.play('click');
    if(m.page==='awards'){
      if(id==='back'){back();return;}
      if(id.startsWith('tab')){
        m.tab=Number(id.slice(3));m.sheet=0;
        layout();
      }else if(id==='prev'||id==='next'){
        m.sheet=(m.sheet+(id==='next'?1:-1)+sheets())%sheets();
      }
      audio.play('paper');
      return;
    }
    if(m.page==='levels'){
      if(id==='back'){back();return;}
      const entry=m.buttons.find(b=>b.id===id);
      if(!entry)return;
      const exam=entry.look==='exam';
      m.started=true; m.audit=null;
      ui.jumpUntil=ui.retryUntil=0;
      g.selectRoom(exam?entry.number:entry.number-1);
      if(exam)checkpoint();
      else {show('game');audio.play('open');}
      return;
    }
    if(m.page==='audit'){
      if(id==='pause')show('pause');
      else m.audit.act(id);
      return;
    }
    if(id.startsWith('film')){
      const entry=g.history[m.pageNo*5+Number(id.slice(4))];
      m.movie=window.makeReplay(entry.clip);
      m.row=id;show('replay');return;
    }
    switch(id){
      case 'listen':
        if(ui.muted)soundToggle();
        audio.play('voice',audio.speaking?null:'preview');
        return;
      case 'toggle':m.movie.toggle();return;
      case 'speed':m.movie.slow=!m.movie.slow;return;
      case 'files':back();return;
      case 'play':
        m.pranks++;
        if(m.pranks===1)trap('УВОЛЕН!', 'Играл в рабочее время. Минус одна жизнь.', 'blade','slam');
        else if(m.pranks===2)trap('ЕЩЁ РАЗ?!','Два нарушения. Уже можно заводить папку.', 'boss','alert');
        else if(m.pranks===3)trap('ХЕТ-ТРИК!', 'Лучший игрок месяца. Посмертно.', 'paper','paper');
        else trap('ПЕРЕИГРАЛ!', 'Тебе же нужен выход! Ладно, держи вторую кнопку.', 'boss','alert');
        layout();
        return;
      case 'exit': case 'escape':
        m.checked=true; audio.play('flip');show('form');return;
      case 'check': m.checked=!m.checked; audio.play('press'); return;
      case 'sign':
        if(m.checked){
          m.calls++;
          trap('ПЯТЬ МИНУТОК','Созвон длился до пенсии.', 'clock','alert');
          if(m.calls>=4)m.focus='check';
        } else {show('stamp');audio.play('flip');}
        return;
      case 'press':{
        const x=stampX();
        audio.play('stamp');
        if(x<stampEdge()){
          m.stamps++;
          trap('НОВАЯ ЗАДАЧА','Принял задачу в 17:59. Срок был вчера.', 'stamp');
          if(m.stamps===4)audio.play('voice','cat-310');
          m.since=0;
        }else { m.seal={x,edge:stampEdge(),age:0}; audio.play('take'); }
        return;
      }
      case 'backForm':show('form');return;
      case 'resume':resume();return;
      case 'title':show('title');return;
      case 'reset':show('reset');return;
      case 'fresh':
        m.started=false; m.pranks=m.calls=m.stamps=0; m.audit=null;
        g.reset(); show('title');return;
      case 'help': case 'settings': case 'records': case 'credits': case 'levels': case 'awards':
        audio.play('flip');sub(id);return;
      case 'prev':case 'next':
        m.pageNo+=id==='prev'?-1:1;
        audio.play('paper');m.focus='';layout();return;
      case 'back':back();return;
      case 'minus':case 'plus':changeVol(id==='plus'?1:-1);return;
      case 'musicMinus':case 'musicPlus':changeVol(id==='musicPlus'?1:-1,true);return;
      case 'shake':case 'timer':ui[id]=!ui[id];g.saveProgress?.();audio.play('press');return;
      case 'immortal':trap('БЕССМЕРТИЕ','Функция доступна только начальству.', 'shock','zap');return;
      case 'skip':trap('ПРОПУСТИЛИ!','Через шредер. Сотрудник усвоил материал.', 'paper','paper');return;
      case 'coffee':trap('КОРПОРАТИВНЫЙ','Это был тонер. Принтер остался без обеда.', 'coffee','spring');return;
    }
  }
  function key(code){
    if(busy())return;
    if(code==='KeyL'||code==='KeyB'){
      const page=code==='KeyL'?'levels':'awards';
      if(m.page===page)back();
      else if(['title','pause','won','game','audit'].includes(m.page)){audio.play('flip');sub(page);}
      return;
    }
    if(m.page==='audit' && m.audit.key(code))return;
    if(m.page==='replay'&&code==='Space'){m.movie.toggle();return;}
    switch(code){
      case 'Escape':case 'KeyP':back();break;
      case 'ArrowUp':case 'KeyW':select(-1,'x');break;
      case 'ArrowDown':case 'KeyS':select(1,'x');break;
      case 'Tab':select(1);break;
      case 'ArrowLeft':case 'KeyA':case 'ArrowRight':case 'KeyD':{
        const delta=code==='ArrowLeft'||code==='KeyA'?-1:1;
        if(m.page==='settings'&&['minus','plus'].includes(m.focus))changeVol(delta);
        else if(m.page==='settings'&&['musicMinus','musicPlus'].includes(m.focus))changeVol(delta,true);
        else if(m.page==='records'||m.page==='awards'){
          const id=delta===1?'next':'prev';
          if(m.buttons.some(v=>v.id===id))activate(id);
          else if(m.page==='awards')select(delta);
        } else select(delta,'y');
        break;
      }
      case 'Enter':case 'Space':activate(m.focus);break;
    }
  }
  function update(dt){
    m.clock+=dt;
    m.since+=dt;
    if(m.movie&&!m.movie.done){
      m.movie.update(dt);
      if(m.movie.done)g.awards?.unlock('replay');
    }
    if(m.page==='audit'){
      g.total+=dt;
      if(!busy())m.audit.update(dt);
    }
    if(m.hit){
      m.hit.age+=dt;
      if(m.hit.age>4.5)m.hit=null;
    }
    if(m.seal){
      m.seal.age+=dt;
      if(m.seal.age>.48){
        m.started=true;
        show('game');
        audio.play('open');
      }
    }
  }
  Object.assign(m,{activate,key,follow,update,show,back,busy,soundToggle,stampPhase,stampX,stampEdge,checkpoint});
  g.saveProgress=window.makeProgress?.(g,m,ui,prepareAudit);
  show(g.won?'won':'title');
  return m;
};
