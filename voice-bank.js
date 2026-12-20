// Короткие реплики на сайте. Для запуска с диска в sound.js остаётся обычный Audio.
window.makeVoiceBank=function(file){
  'use strict';
  if(!/^https?:$/.test(location.protocol)||!window.fetch||!window.AudioContext)return;

  // В каждой комнате сначала готовим реакции на ловушки и комментарии.
  // Победы и записи death-NN-* находим в общем списке по номеру комнаты.
  const rooms=[
    '291 003 004 005','010 011 012','017 carpet 020','022 023 024','030 033 034','036 037 215',
    '043 047 049','052 054 313 311','060 062 064','012 067 069','074 076 078','084 085 090',
    '092 095 098','100 104','111 113 116','124 125','129 131 133','137 314 315 317 318 312 316',
    '151 153','155 exit print lawyers 161','162 164','175 176 179','185 186','190 196 198 205',
    '211 212 294','215 219 salary','223 228','230 231 233','239 243 244','246 251 253',
    '255 256 260','267 268 269','320 321 322 319','279 280 285','290 291 294','301 323 308 fake-win 333 call-reply'
  ].map((text,index)=>{
    const number=String(index+1).padStart(2,'0');
    const ids=text.split(' ').map(id=>/^\d+$/.test(id)?'cat-'+id:id);
    const deaths=window.voiceLines.ids.filter(id=>id.startsWith('death-'+number+'-'));
    return [...deaths.slice(0,2),...ids,...deaths.slice(2),'win-'+number];
  });
  const audits=['archive reprimand','cheese robot leftover mice','lunch flour donut',
    'duplicate conflict deadline','overshoot payroll'].map((text,index)=>[
    ...(index===2?['cat-327','cat-328']:[]),...text.split(' ').map(id=>'audit-'+id),'audit-win-'+(index+1)
  ]);
  const jokes=['menu-fired','menu-tie','menu-trophy','menu-exit'];
  function upcoming(g,m){
    const room=rooms[g.index],next=rooms[g.index+1]||[];
    switch(m.page){
      case 'intro':case 'title':
        if(g.won)return ['cat-333','call-reply'];
        if(m.started)return m.audit?[...audits[m.audit.n-1],...room]:room;
        return [...jokes.slice(m.pranks),'menu-meeting','cat-309','menu-stamp','menu-shock','menu-shredder',...room];
      case 'settings':return ['menu-shock'];
      case 'help':return ['menu-shredder'];
      case 'pause':return ['menu-coffee'];
      case 'awards':return ['boast-'+g.awards.total(1)];
      case 'credits':return jokes;
      case 'form':case 'stamp':return ['menu-meeting','cat-309','menu-stamp',...room];
      case 'audit':return [...audits[m.audit.n-1],...room];
      case 'game':{
        const checkpoint=(g.index+1)%6===0&&audits[g.theme];
        return [...room,...g.upcomingReactions(),...(checkpoint||next),'menu-coffee'];
      }
      default:return [];
    }
  }

  // До первого жеста можно получить байты. Декодер использует тот же
  // AudioContext, который игра разблокирует нажатием «Продолжить».
  let context,connect;
  const ready=new Promise(resolve=>{connect=resolve;});
  const cache=new Map();
  let queue=[],loading=0;
  async function load(id,priority){
    for(let attempt=0;;attempt++){
      const controller=new AbortController();
      const timer=setTimeout(()=>controller.abort(),3500);
      try{
        const response=await fetch(file(id),{signal:controller.signal,priority});
        if(!response.ok)throw new Error('HTTP '+response.status);
        const bytes=await response.arrayBuffer();
        clearTimeout(timer);
        const ctx=await ready;
        return await ctx.decodeAudioData(bytes);
      }catch(error){
        // Таймаут сети должен снять приглушение и пропустить запись в очереди.
        // AbortError зарезервирован для штатной остановки HTMLAudio на паузе.
        if(controller.signal.aborted)throw new Error('Таймаут загрузки '+id);
        if(attempt)throw error;
      }finally{clearTimeout(timer);}
    }
  }
  function get(id,priority){
    let task=cache.get(id);
    if(task)cache.delete(id);
    else{
      task=load(id,priority);
      task.catch(()=>{if(cache.get(id)===task)cache.delete(id);});
    }
    cache.set(id,task);
    // В памяти остаются только ближайшие записи, даже при просмотре всех 361.
    if(cache.size>32)cache.delete(cache.keys().next().value);
    return task;
  }
  function pump(){
    while(loading<2&&queue.length){
      const id=queue.shift();
      if(cache.has(id))continue;
      loading++;
      const done=()=>{loading--;pump();};
      get(id,'auto').then(done,done);
    }
  }
  function prepare(ids){
    queue=[];
    for(const id of new Set(ids)){
      if(cache.has(id))get(id,'low');
      else queue.push(id);
    }
    pump();
  }
  // Каждый запуск имеет свой источник. Отмена или пауза во время запроса
  // не даёт старой реплике внезапно зазвучать на новом экране.
  function clip(id){
    let source,gain,offset=0,start=0,generation=0,volume=1;
    return {
      paused:true,onplaying:null,
      get currentTime(){return offset+(source?context.currentTime-start:0);},
      get volume(){return volume;},
      set volume(value){
        volume=value;
        if(gain)gain.gain.setTargetAtTime(value,context.currentTime,.01);
      },
      async play(){
        const ticket=++generation;
        this.paused=false;
        let buffer;
        try{buffer=await get(id,'high');}
        catch(error){if(ticket===generation)throw error;return;}
        if(ticket!==generation)return;
        source=context.createBufferSource();
        gain=context.createGain();
        source.buffer=buffer;
        this.duration=buffer.duration;
        gain.gain.value=volume;
        source.connect(gain);
        gain.connect(context.destination);
        source.onended=()=>{if(ticket===generation)this.onended?.();};
        start=context.currentTime;
        source.start(0,offset);
        this.onplaying?.();
      },
      pause(){
        generation++;
        this.paused=true;
        if(!source)return;
        offset=Math.min(this.currentTime,this.duration);
        source.onended=null;
        source.stop();
        source.disconnect();
        gain.disconnect();
        source=gain=null;
      }
    };
  }
  return {
    connect(ctx){context=ctx;connect(ctx);},
    prepare(g,m){prepare(upcoming(g,m));},
    cancelQueue(){queue=[];},
    preview(ids){prepare(ids.slice(0,2));},
    clip:id=>context?clip(id):new Audio(file(id))
  };
};
