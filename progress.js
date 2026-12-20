// Смена хранится отдельно от постоянной коллекции наград и открытых уровней.
window.makeProgress=function(g,m,ui,prepareAudit){
  'use strict';
  const key=g.awards.openLevels?'uyti-v-1800.shift.test.v1':'uyti-v-1800.shift.v1';
  let storage,raw,state;
  try{
    raw=window.localStorage.getItem(key);
    storage=window.localStorage;
  }catch{/* При запрете чтения оставляем прежнее сохранение нетронутым. */}
  try{state=JSON.parse(raw);}catch{/* Повреждённую запись заменит следующая смена. */}
  const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const text=s=>typeof s==='string'?s:'';
  if(state?.settings){
    for(const name of ['muted','shake','timer']){
      if(typeof state.settings[name]==='boolean')ui[name]=state.settings[name];
    }
    for(const name of ['volume','music']){
      const value=state.settings[name];
      if(Number.isInteger(value)&&value>=(name==='music'?0:1)&&value<=5)ui[name]=value;
    }
  }
  // В версии 1.0 сохранялись только награды. При переносе продолжаем
  // с первой незавершённой задачи, без зачёта старых комнат за одну смену.
  const next=g.awards.firstUnfinished();
  if(!state||!g.awards.isOpen(state.index,state.exam===true)){
    state=next?.index?{...next,started:true}:null;
  }
  if(state){
    m.pranks=count(state.pranks);
    m.calls=count(state.calls);
    m.stamps=count(state.stamps);
    g.total=Number.isFinite(state.total)&&state.total>0?state.total:0;
    g.deaths=count(state.deaths);
    g.best=Math.min(count(state.best),g.count);
    g.streak=Math.min(count(state.streak),g.best);
    if(Array.isArray(state.history)){
      for(const row of state.history){
        if(!row||!Number.isInteger(row.room)||row.room>g.count||row.room< -30||
           !text(row.reason)||!text(row.caption)||!count(row.hits))continue;
        const {room,reason,caption,hits}=row;
        g.history.push({room,reason,caption,hits});
      }
    }
    if(state.started===true){
      m.started=true;
      const index=state.index,exam=state.exam===true;
      const won=state.won===true&&index===g.count-1&&
        (!next||g.awards.openLevels&&g.awards.completed(g.count));
      if(won&&(['home','solo'].includes(state.ending)||state.ending==='cinema'&&g.awards.has('basket')))
        m.ending=state.ending;
      const tries=exam?0:count(state.tries);
      // В старом reasonHint хранились готовые решения. До новой ошибки
      // в такой смене кот покажет общую загадку комнаты.
      g.resumeShift({index,exam,won,tries,continuous:state.continuous===true,
        reason:text(state.reason),reasonHint:text(state.clue)});
      if(exam)prepareAudit(count(state.errors));
    }
  }
  return function save(){
    if(!storage){m.persistent=false;return;}
    // Успех засчитывается до конца анимации. При закрытии вкладки в этот
    // момент продолжать надо уже со следующей комнаты или проверки.
    const won=g.won||!!g.pass&&g.index===g.count-1;
    const index=g.pass&&!won?g.index+1:g.index;
    const exam=g.pass?!won&&index%6===0:!!m.audit&&!m.audit.done;
    const retry=!exam&&!g.pass&&g.tries>0;
    const {volume,music,muted,shake,timer}=ui;
    const {started,pranks,calls,stamps}=m;
    const {total,deaths,best,streak}=g;
    // Повторы содержат команды на каждом шаге физики. В досье на диске
    // оставляем только причины и счётчики, чтобы не заполнить хранилище.
    const history=g.history.map(({room,reason,caption,hits})=>({room,reason,caption,hits}));
    try{
      // Закрытие старой вкладки не должно перезаписать более свежую смену.
      if(storage.getItem(key)!==raw){m.persistent=false;return;}
      const value=JSON.stringify({settings:{volume,music,muted,shake,timer},
        started,pranks,calls,stamps,index,exam,won,ending:won?m.ending:'',continuous:g.awards.onRoute(),
        total,deaths,best,streak,history,errors:exam?m.audit?.errors||0:0,
        tries:retry?g.tries:0,
        reason:retry?g.reason:'',clue:retry?g.reasonHint:''});
      if(value!==raw)storage.setItem(key,value);
      raw=value;
      m.persistent=true;
    }catch{m.persistent=false;}
  };
};
