// Состояние экранов общее для клавиатуры, мыши и касаний.
window.makeMenu=function(g,ui,clear){
  'use strict';
  const audio=window.sfx;
  const m={page:'title',clock:0,since:0,focus:'',pressed:'',pressUntil:0,buttons:[],returnTo:'title',
    started:false,pranks:0,calls:0,stamps:0,checked:true,pageNo:0,tab:0,sheet:0,hit:null,seal:null,
    folder:null,folders:[],chapter:0,ending:'',call:null,
    track:0,trackPaused:false,previewSound:false,
    get previewMuted(){return ui.muted&&!this.previewSound;},
    get musicPlaying(){return !this.trackPaused&&!this.previewMuted;}};
  const canRead=i=>i>=0&&i<window.shiftStory?.pages.length&&g.awards.isOpen(window.shiftStory.pages[i].index);
  const secondBubble=1.82,replyTime=2.4;
  function advanceCall(age){
    // Время второй реплики совпадает с появлением облачка шефа в story.js.
    if(m.call.age<secondBubble&&age>=secondBubble)audio.play('voice','call-reply');
    m.call.age=age;
  }
  function ring(){
    m.call={age:0,mark:0};
    audio.play('voice','cat-333');
    if(ui.shake===false)advanceCall(replyTime);
  }
  function readChapter(i){
    if(!canRead(i))return;
    m.chapter=i;m.since=0;
    audio.play('paper');layout();
  }
  const sheets=()=>Math.ceil(g.awards.groups[m.tab].length/6);
  const trap=(headline,reason,kind,sound='stamp',voiced,art)=>{
    if(m.hit)return;
    g.record(reason,m.page==='audit'?-g.index:0,kind);
    audio.play(sound);
    if(voiced)audio.play('aside',(m.page==='audit'?'audit-':'menu-')+art);
    // При выключенном звуке и быстром повторе оставляем только время на чтение.
    const readTime=Math.min(2.65,Math.max(1.9,.85+reason.length*.036));
    const duration=Math.max(readTime,(audio.asideRemaining||0)+.25);
    m.hit={headline,reason,kind,art,age:0,duration,readTime,limit:duration+2};
  };
  function dismissHit(){
    if(!m.hit)return false;
    if(m.hit.age>=.4){
      if(m.hit.art==='exit')m.exitHintUntil=Math.max(m.exitHintUntil,m.clock+2);
      m.hit=null;
      audio.play('aside');
    }
    return true;
  }
  function soundToggle(){
    if(m.previewSound)m.previewSound=false;
    else ui.muted=!ui.muted;
    audio.mute(ui.muted);
    g.saveProgress?.();
    audio.play('click');
    layout();
  }
  function enablePreview(){
    // Явное прослушивание не меняет сохранённую настройку «Без звука».
    if(m.previewMuted){
      m.previewSound=true;
      audio.mute(false);
    }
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
    m.folders=[];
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
        b('story','История',402,851,205,48,'link');
        break;
      }
      case 'pause':
        b('resume','Продолжить',530,331,483,81,'primary');
        b('settings','Настройки',530,432,479,75,'secondary');
        b('help','Как играть',530,530,479,75,'secondary');
        b('title','Главное меню',530,628,479,75,'secondary');
        b('coffee','Кофе за счёт фирмы',1081,471,443,434,'coffee');
        b('levels','Уровни',429,767,298,70,'back');
        b('awards','Награды',752,767,298,70,'back');
        b('records','Досье и повторы',1122,767,390,70,'back');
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
        if(m.folder!==null){
          const first=m.folder*6,after=first+6;
          for(let row=0;row<6;row++){
            const number=first+row+1;
            b('room'+number,g.roomTitles[number-1],1064,(after<g.count?210:249)+row*96,764,76,'room',number);
          }
          if(after<g.count)b('exam'+after,window.auditTitles[m.folder],1064,786,764,76,'exam',after);
          b('back','Весь план',403,678,451,74,'back');
          b('prev','←',233,779,111,72,'small');
          b('next','→',573,779,111,72,'small');
          if(canRead(m.folder))b('story','История отдела',403,559,360,61,'back');
          break;
        }
        for(let group=0;group<6;group++){
          const x=800+(group%3-1)*478, y=250+Math.floor(group/3)*362;
          m.folders.push({id:'folder'+group,x,y:y-62,w:458,h:76,number:group});
          for(let row=0;row<6;row++){
            const number=group*6+row+1;
            b('room'+number,g.roomTitles[number-1],x,y+row*39,454,38,'room',number);
          }
          const after=(group+1)*6;
          if(after<g.count)b('exam'+after,window.auditTitles[group],x,y+234,454,38,'exam',after);
          else b('back','Назад',x,y+234,454,38,'return');
        }
        b('story','История',1268,58,224,53,'book');
        break;
      case 'settings':
        b('minus','−',902,272,68,58,'small');
        b('plus','+',1195,272,68,58,'small');
        b('musicMinus','−',902,351,68,58,'small');
        b('musicPlus','+',1195,351,68,58,'small');
        b('shake','Тряска экрана и крупные планы',800,460,916,68,'switch');
        b('timer','Секундомер',800,544,916,68,'switch');
        b('immortal','Бессмертие',800,628,916,68,'switch');
        back(); break;
      case 'help':
        b('back','Понятно',1065,722,420,80,'primary');
        b('skip','Пропустить обучение',571,722,474,76,'back');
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
        b('listen','Послушать кота',405,565,478,73,'back');
        b('trackPrev','Предыдущая тема',833,717,88,84,'player');
        b('trackPlay','Музыка',949,717,100,88,'player');
        b('trackNext','Следующая тема',1065,717,88,84,'player');
        b('back','Назад',1304,717,284,82,'back');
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
      case 'story': {
        const more=canRead(m.chapter+1);
        if(more)b('next','Дальше',1301,729,329,76,'primary');
        b('back','Закрыть',more?1024:1301,729,more?180:329,73,more?'back':'primary');
        if(canRead(m.chapter-1))b('prev','←',863,729,98,73,'small');
        break;
      }
      case 'won':
        if(m.call){
          if(m.call.mark)break;
          if(m.call.age<replyTime){
            b('read','К ответам',1140,623,397,76,'primary');
          }else{
            b('home','Подписать за шефа',1140,608,586,76,'primary');
            b('solo','Уйти одному',1140,701,580,68,'back');
            if(g.awards.has('basket'))b('cinema','Устроить киновечер',1140,780,580,62,'back');
          }
          break;
        }
        b('again','Другой выбор',963,672,328,73,'primary');
        b('fresh','Новая смена',1302,672,302,73,'back');
        ['levels','awards','records','story'].forEach((id,i)=>
          b(id,['Уровни','Награды','Досье','История'][i],874+i*172,766,166,52,'link'));
        break;
    }
    if(!a.some(v=>v.id===m.focus&&!v.locked)&&!m.folders.some(v=>v.id===m.focus))
      m.focus=a.find(v=>!v.locked)?.id||'';
  }
  function show(page,focus=''){
    clear();
    const previous=m.page;
    if(m.hit||previous==='awards'&&m.tab===1)audio.play('aside');
    if(previous==='credits'&&page!=='credits'){
      if(m.previewSound)audio.mute(ui.muted);
      m.previewSound=false;
      audio.play('voice');
      audio.previewTrack?.(null);
    }
    if(page==='credits'&&previous!=='credits'){
      m.track=0;
      m.trackPaused=ui.music===0;
    }
    if(previous==='stamp' && page==='form' ||
       previous==='won' && page!=='won')audio.play('voice');
    m.page=page;
    if(page==='title'||page==='won')audio.setTheme?.('menu');
    if(page==='game'||page==='audit')audio.setTheme?.(page,g.theme);
    if(page==='pause'||(['levels','awards'].includes(page)&&['game','audit'].includes(previous)))audio.setTheme?.(null);
    if(page==='awards'&&m.tab===1)audio.play('aside','boast-'+g.awards.total(1));
    if(page==='stamp' && previous!=='stamp' && m.stamps<4)audio.play('voice','cat-309');
    if(page==='game'||page==='audit'){m.call=null;m.ending='';}
    if(page==='won'&&!m.ending){
      if(g.won&&(!m.call||previous==='intro'))ring();
      else if(previous==='game')audio.play('voice','cat-333');
    }
    m.since=0; m.focus=page==='awards'?'tab'+m.tab:focus; m.hit=null; m.seal=null;m.exitHintUntil=0;
    m.pressed='';m.folder=null;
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
    if(m.page==='story'){
      const {page,folder}=m.bookmark;
      show(page,'story');
      if(folder!==null){m.folder=folder;m.focus='story';layout();}
      return;
    }
    if(m.page==='title'||m.page==='won')return;
    if(m.page==='levels'&&m.folder!==null)openFolder(null);
    else if(m.page==='replay')show('records',m.row);
    else if(m.page==='pause')resume();
    else if(m.page==='stamp')show('form');
    else if(m.page==='form'||m.page==='reset')show('title',m.page==='reset'?'reset':'exit');
    else if(m.page==='game'||m.page==='audit')show('pause');
    else show(m.returnTo,m.previousFocus);
  }
  function select(step,axis){
    let buttons=m.buttons.filter(b=>!b.locked);
    if(m.focus.startsWith('folder'))buttons.push(...m.folders);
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
    const contains=v=>!v.locked && Math.abs(x-v.x)<=v.w/2 && Math.abs(y-v.y)<=v.h/2;
    return m.buttons.find(contains)?.id||m.folders.find(contains)?.id||'';
  }
  function openFolder(group){
    const entry=m.buttons.find(v=>v.id===m.focus&&v.number);
    const keep=entry&&(group===null||Math.floor((entry.number-1)/6)===group);
    if(!keep)m.focus=group===null?'folder'+m.folder:'';
    m.folder=group;
    m.since=0;
    layout();
    audio.play('paper');
  }
  const stampPhase=()=>m.since/.68%2;
  function stampX(){
    const u=stampPhase();
    return 434+732*(u>1?2-u:u);
  }
  // Граница на бланке и проверка попадания движутся синхронно.
  function stampEdge(){return 1095+32*Math.sin(m.since*8.5);}
  function busy(){return m.seal || m.hit;}
  function resume(){show(m.audit?'audit':'game');}
  function prepareAudit(errors=0){
    audio.rewindAudit?.();
    m.audit=window.makeAudit(g.index/6,m,trap,layout,()=>{
      m.audit=null;
      g.arrivalAt=g.clock;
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
  function depress(id){
    m.pressed=id;
    m.pressUntil=m.clock+.14;
  }
  function activate(id){
    if(dismissHit()||!id||m.seal)return;
    if(m.page==='won'&&!m.buttons.some(b=>b.id===id))return;
    if(id==='story'){
      if(!m.buttons.some(b=>b.id==='story'&&!b.locked))return;
      m.bookmark={page:m.page,folder:m.folder};
      m.chapter=m.folder??0;
      audio.play('flip');show('story');return;
    }
    if(m.page==='story'){
      if(id==='back')back();
      else readChapter(m.chapter+(id==='prev'?-1:1));
      return;
    }
    if(m.page==='levels'){
      const folder=m.folders.find(v=>v.id===id);
      if(folder){openFolder(folder.number);return;}
      if(!m.buttons.some(b=>b.id===id&&!b.locked))return;
    }
    m.focus=id;
    depress(id);
    audio.play('click');
    if(m.page==='awards'){
      if(id==='back'){back();return;}
      if(id.startsWith('tab')){
        const previous=m.tab;
        m.tab=Number(id.slice(3));m.sheet=0;
        if(m.tab!==previous){
          if(m.tab===1)audio.play('aside','boast-'+g.awards.total(1));
          else if(previous===1)audio.play('aside');
        }
        layout();
      }else if(id==='prev'||id==='next'){
        m.sheet=(m.sheet+(id==='next'?1:-1)+sheets())%sheets();
      }
      audio.play('paper');
      return;
    }
    if(m.page==='levels'){
      if(id==='back'){back();return;}
      if(id==='prev'||id==='next'){
        openFolder((m.folder+(id==='prev'?5:1))%6);
        return;
      }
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
        if(m.previewMuted){
          m.trackPaused=true;
          audio.previewTrack(m.track,false);
        }
        enablePreview();
        audio.play('voice',audio.speaking?null:'preview');
        return;
      case 'trackPrev':case 'trackNext':case 'trackPlay':{
        const n=audio.soundtrack.length;
        if(id==='trackPlay'){
          m.trackPaused=m.musicPlaying;
          enablePreview();
        }else{
          m.track=(m.track+(id==='trackPrev'?-1:1)+n)%n;
        }
        audio.previewTrack(m.track,!m.trackPaused);
        return;
      }
      case 'toggle':m.movie.toggle();return;
      case 'speed':m.movie.slow=!m.movie.slow;return;
      case 'files':back();return;
      case 'play':
        m.pranks++;
        if(m.pranks===1)trap('УВОЛЕН!', 'Играл в рабочее время. Минус одна жизнь.', 'blade','slam',true,'fired');
        else if(m.pranks===2)trap('ЕЩЁ РАЗ?!','Два нарушения. Уже можно заводить папку.', 'boss','alert',true,'tie');
        else if(m.pranks===3)trap('ХЕТ-ТРИК!', 'Лучший игрок месяца. Посмертно.', 'paper','paper',true,'trophy');
        else {
          trap('ПЕРЕИГРАЛ!', 'Я тут одно слово на кнопке поменял. Заметил?', 'boss','alert',true,'exit');
          m.exitHintUntil=m.clock+4.5;
        }
        layout();
        return;
      case 'exit': case 'escape':
        m.checked=true; audio.play('flip');show('form');return;
      case 'check': m.checked=!m.checked; audio.play('press'); return;
      case 'sign':
        if(m.checked){
          m.calls++;
          trap('ПЯТЬ МИНУТОК','Созвон длился до пенсии.', 'clock','alert',m.calls<4,'meeting');
          if(m.calls>=4)m.focus='check';
        } else {show('stamp');audio.play('flip');}
        return;
      case 'press':{
        const x=stampX();
        audio.play('stamp');
        if(x<stampEdge()){
          m.stamps++;
          trap('НОВАЯ ЗАДАЧА','Принял задачу в 17:59. Срок был вчера.', 'stamp','stamp',m.stamps<4,'stamp');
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
        m.call=null;m.ending='';
        g.reset(); show('title');return;
      case 'read':
        advanceCall(replyTime);layout();return;
      case 'again':
        audio.play('voice');ring();layout();return;
      case 'home':case 'solo':case 'cinema':
        m.ending=id;
        m.call.mark=.001;
        audio.play('voice');
        audio.play(id==='solo'?'flip':'stamp');
        layout();g.saveProgress?.();return;
      case 'help': case 'settings': case 'records': case 'credits': case 'levels': case 'awards':
        audio.play('flip');sub(id);return;
      case 'prev':case 'next':
        m.pageNo+=id==='prev'?-1:1;
        audio.play('paper');m.focus='';layout();return;
      case 'back':back();return;
      case 'minus':case 'plus':changeVol(id==='plus'?1:-1);return;
      case 'musicMinus':case 'musicPlus':changeVol(id==='musicPlus'?1:-1,true);return;
      case 'shake':case 'timer':ui[id]=!ui[id];g.saveProgress?.();audio.play('press');return;
      case 'immortal':trap('БЕССМЕРТИЕ','Функция доступна только начальству.', 'shock','zap',true,'shock');return;
      case 'skip':trap('ПРОПУСТИЛИ!','Через шредер. Сотрудник усвоил материал.', 'paper','paper',true,'shredder');return;
      case 'coffee':trap('КОРПОРАТИВНЫЙ','Это был тонер. Принтер остался без обеда.', 'coffee','spring',true,'coffee');return;
    }
  }
  function key(code){
    if(dismissHit()||m.seal)return;
    if(m.page==='won'&&m.call){
      if(m.call.mark)return;
      if(code==='Escape'||code==='KeyP'){
        if(m.ending){m.call=null;audio.play('voice');layout();}
        else if(m.call.age<replyTime)activate('read');
        return;
      }
    }
    if(m.page==='story'&&['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(code)){
      readChapter(m.chapter+(['ArrowLeft','KeyA'].includes(code)?-1:1));return;
    }
    if(m.page==='levels'){
      if((code==='Minus'||code==='NumpadSubtract')&&m.folder!==null){openFolder(null);return;}
      if((code==='Equal'||code==='NumpadAdd')&&m.folder===null){
        const entry=m.buttons.find(v=>v.id===m.focus);
        const folder=m.folders.find(v=>v.id===m.focus);
        if(entry?.number)openFolder(Math.floor((entry.number-1)/6));
        else if(folder)openFolder(folder.number);
        return;
      }
    }
    if(code==='KeyL'||code==='KeyB'){
      const page=code==='KeyL'?'levels':'awards';
      if(m.page===page)back();
      else if(['title','pause','won','game','audit'].includes(m.page)){audio.play('flip');sub(page);}
      return;
    }
    if(m.page==='audit' && m.audit.key(code)){depress(m.focus);return;}
    if(m.page==='replay'&&code==='Space'){m.movie.toggle();return;}
    switch(code){
      case 'Escape':case 'KeyP':back();break;
      case 'ArrowUp':case 'KeyW':select(-1,'x');break;
      case 'ArrowDown':case 'KeyS':select(1,'x');break;
      case 'Tab':select(1);break;
      case 'ArrowLeft':case 'KeyA':case 'ArrowRight':case 'KeyD':{
        const delta=code==='ArrowLeft'||code==='KeyA'?-1:1;
        if(m.page==='credits'){
          activate(delta>0?'trackNext':'trackPrev');
          m.focus='trackPlay';
        }else if(m.page==='settings'&&['minus','plus'].includes(m.focus)){
          depress(delta>0?'plus':'minus');changeVol(delta);
        }else if(m.page==='settings'&&['musicMinus','musicPlus'].includes(m.focus)){
          depress(delta>0?'musicPlus':'musicMinus');changeVol(delta,true);
        }
        else if(m.page==='records'||m.page==='awards'||m.page==='levels'&&m.folder!==null){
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
    if(m.clock>=m.pressUntil)m.pressed='';
    // Не тратим время проверки и не двигаем печать за непрозрачным кадром.
    if(m.hit){
      const hit=m.hit;
      hit.age+=dt;
      // MP3 может стартовать позже картинки. Даём ему до двух секунд на загрузку.
      const remaining=audio.asideRemaining;
      if(remaining>0)hit.duration=Math.min(hit.limit,Math.max(hit.duration,hit.age+remaining+.25));
      else if(hit.age<hit.duration-.25)hit.duration=Math.max(hit.readTime,hit.age+.25);
      if(hit.age<hit.duration)return;
      dt=hit.age-hit.duration;
      dismissHit();
    }
    m.since+=dt;
    if(m.page==='won'&&m.call){
      const call=m.call;
      if(call.mark){
        call.mark+=dt;
        if(call.mark>=(ui.shake===false ? .16 : .68)){
          m.call=null;m.since=0;
          audio.play('success');layout();
        }
      }else{
        const waiting=call.age<replyTime;
        advanceCall(call.age+dt);
        if(waiting&&call.age>=replyTime)layout();
      }
    }
    if(m.movie&&!m.movie.done){
      m.movie.update(dt);
      if(m.movie.done)g.awards?.unlock('replay');
    }
    if(m.page==='audit'){
      // Дополнительное время на победную реплику не попадает в зачёт.
      if(m.audit.done<=m.audit.successDuration)g.total+=dt;
      if(!busy())m.audit.update(dt);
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
  Object.assign(m,{activate,key,follow,update,show,back,busy,dismissHit,soundToggle,stampPhase,stampX,stampEdge,checkpoint});
  g.saveProgress=window.makeProgress?.(g,m,ui,prepareAudit);
  show(g.won?'won':'title');
  return m;
};
