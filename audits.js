// Проверки отдела кадров. Они запускаются один раз между отделами.
// При смерти сбрасывается только текущее испытание.
window.auditTitles=['Автосохранение','Проверка на робота','Десерт от шефа','Отмена правок','Лифт на крышу'];
window.makeAudit=function(n,m,trap,layout,next,errors,passed){
  'use strict';
  const sound=window.sfx.play;
  const q={n,t:0,done:0,errors:errors||0,chosen:0,slot:-1,step:0,lift:0,mode:'idle'};
  // После разгона в течение t секунд скорость равномерно падает до нуля.
  const brakeTime=.45;
  const liftAt=(t,brake=0)=>.4*t*(1+t)+(.4+.8*t)*brake*(1-brake/(2*brakeTime));
  // После побега пончика шеф ещё дважды меняет стаканы местами.
  // И рисунок, и ответ зависят от одной и той же перестановки.
  function shuffle(){
    const endings=[[[0,2],[0,1]],[[1,2],[0,1]],[[0,2],[0,2]]];
    q.moves=[[0,1],[0,2],[0,1],[0,2],...endings[q.errors%endings.length]];
    q.cups=[0,1,2];q.slot=-1;q.mode='shuffle';
    q.t=q.swap=q.walk=0;
  }
  if(n===1){q.alertAt=1;q.limit=3;}
  if(n===2)q.limit=1.6;
  if(n===3){q.coveredAt=.7;q.limit=.9;shuffle();}
  if(n===4){
    q.edits=[3,2,0,1,0];q.limit=1.4;
  }
  if(n===5){
    const ideal=.8,target=liftAt(ideal,brakeTime);
    q.low=target-.05;q.high=target+.05;
    q.marker=liftAt(ideal);
  }
  const ok=()=>{
    q.done=.001; m.hit=null;
    passed?.();
    sound('take'); layout();
  };
  function fail(title,reason,kind,sfx){
    q.errors++;
    trap(title,reason,kind,sfx);
    if(q.errors===4){
      const hint=['cat-324','cat-325',null,'cat-331','cat-332'][n-1];
      if(hint)sound('voice',hint);
    }
    if(n===2){q.chosen=0;q.mode='idle';m.focus='tile0';}
    if(n===3){q.mode='miss';q.t=0;layout();}
  }
  q.buttons=b=>{
    if(q.done)return;
    const tile=(id,x,y,w,h)=>b(id,'',x,y,w,h,'tile');
    switch(n){
      case 1:
        b('save','Сохранить',605,680,345,83,'primary');
        b('skip','Пропустить',1000,680,345,80,'back');
        break;
      case 2:
        for(let i=0;i<4;i++)tile('tile'+i,452+232*i,468,210,229);
        b('check','Подтвердить',800,688,421,79,'primary');
        break;
      case 3:
        if(q.mode==='ready')for(let i=0;i<3;i++)tile('cup'+i,491+309*i,539,253,230);
        break;
      case 4:
        for(let i=0;i<4;i++)tile('arrow'+i,554+164*i,643,131,105);
        break;
      case 5:
        if(q.mode!=='brake')b('lift',q.mode==='idle'?'Поехали!':'Тормоз!',981,661,382,80,'primary');
        break;
    }
  };
  q.act=id=>{
    if(q.done)return;
    switch(n){
      case 1:
        if(id==='save')fail('СОХРАНЁН!', 'Тебя сохранили в архиве сотрудников.', 'paper','paper');
        else fail('ПРОПУСК!', 'За пропуск смены полагается выговор.', 'clock','alert');
        q.t=0;
        break;
      case 2:
        if(id==='tile1')fail('СЪЕДЕН!', 'Проверка закончилась обедом шефа.', 'boss','slam');
        else if(id==='check'){
          if((q.chosen&9)!==9)fail('НЕ ТОТ КЛИК', 'Отдел кадров признал тебя роботом.', 'shock','zap');
          else if(!(q.chosen&4))fail('НЕ ДОЕЛ!', 'Шеф остался недоволен результатами проверки.', 'boss','alert');
          else ok();
        }else {
          if(q.mode==='idle'){q.mode='pick';q.t=0;m.hit=null;}
          q.chosen^=1<<Number(id.slice(-1));sound('press');
        }
        break;
      case 3:
        if(q.mode!=='ready')return;
        q.slot=Number(id.slice(-1));
        if(q.slot===q.prize){ok();return;}
        if(q.cups[q.slot]===1)fail('ОБЕД ШЕФА', 'Ты нашёл начальника. Он нашёл обед.', 'boss','alert');
        else fail('МУКА!', 'Десерт списан в счёт премии.', 'coffee','spring');
        break;
      case 4:{
        const v=Number(id.slice(-1)),last=q.edits[q.edits.length-1-q.step];
        if(v===3-last){
          if(!q.step)q.t=0;
          q.step++;sound('press');m.hit=null;
          if(q.step===q.edits.length)ok();
        }else{
          if(v===last)fail('ДУБЛЬ!', 'Шеф вписал тебе ещё одну правку.', 'paper','paper');
          else fail('КОНФЛИКТ!', 'Сломал сборку перед самым релизом.', 'blade','slam');
          q.step=0;
        }
        break;
      }
      case 5:
        if(q.mode==='idle'){q.mode='go';q.lift=0;q.t=0;m.hit=null;sound('spring');}
        else if(q.mode==='go'){
          q.accelTime=q.t;
          q.mode='brake';q.t=0;sound('stamp');
        }
        layout();
        break;
    }
  };
  q.key=code=>{
    const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyA','KeyW','KeyS','KeyD'].indexOf(code);
    if(n===4 && i>=0){
      const id='arrow'+(i%4);
      m.focus=id;q.act(id);return true;
    }
    return false;
  };
  q.update=dt=>{
    const prev=q.t;
    q.t+=dt;
    if(q.done){
      q.done+=dt;
      if(q.done>.64)next();
      return;
    }
    switch(n){
      case 1:
        if(prev<q.alertAt&&q.t>=q.alertAt)sound('alert');
        if(q.t>=q.limit)ok();
        break;
      case 2:
        if(q.mode==='pick'&&q.t>=q.limit)
          fail('ВРЕМЯ ВЫШЛО!', 'Мыши разбежались. Остался сверхурочно.', 'clock','alert');
        break;
      case 3:{
        if(q.mode==='miss'){
          if(q.t>=.36)shuffle();
          break;
        }
        if(q.mode==='ready'){
          if(q.t>=q.limit)fail('ОПОЗДАЛ!', 'Шеф доел пончик за тебя.', 'boss','alert');
          break;
        }
        const phase=(start,duration)=>Math.min(1,Math.max(0,(q.t-start)/duration));
        const swap=4*phase(q.coveredAt,1.2)+2*phase(2.5,.6);
        const walk=phase(1.94,.5);
        if(!q.errors && !q.walk && walk>0)sound('voice','cat-327');
        q.walk=walk;
        for(let i=Math.floor(q.swap);i<Math.floor(swap);i++){
          const [a,b]=q.moves[i];
          [q.cups[a],q.cups[b]]=[q.cups[b],q.cups[a]];
          if(i===3)q.pastryCup=q.cups[2];
          sound('flip');
        }
        q.swap=swap;
        if(swap===q.moves.length){
          q.prize=q.cups.indexOf(q.pastryCup);q.mode='ready';q.t=0;
          m.focus='cup0';layout();sound('open');
          if(!q.errors)sound('voice','cat-328');
        }
        break;
      }
      case 4:
        if(q.step && q.t>=q.limit){
          q.step=0;
          fail('ДЕДЛАЙН!', 'Шеф успел залить правки в пятницу вечером.', 'clock','alert');
        }
        break;
      case 5:
        if(q.mode==='idle')return;
        if(q.mode==='go')q.lift=liftAt(q.t);
        else q.lift=liftAt(q.accelTime,Math.min(brakeTime,q.t));
        if(q.lift>q.high||q.mode==='brake'&&q.t>=brakeTime){
          if(q.lift>q.high)fail('К ВЫШЕСТОЯЩИМ','Пробил крышу. Шеф выставил счёт.', 'shock','slam');
          else if(q.lift<q.low)fail('РАНОВАТО!', 'Попал в бухгалтерию. Здесь тоже сверхурочные.', 'paper','paper');
          else {ok();return;}
          q.mode='idle';q.lift=0;q.t=0;m.focus='lift';layout();
        }
    }
  };
  return q;
};

window.drawAudit=function(c,m,h,frame,pic){
  'use strict';
  const {local,box,oval,line,shape,txt,shine,cat,skull,ink,gold,white,coral,mint,dark}=h;
  const q=m.audit,{n,t,done}=q,guide=q.errors>=4;
  const {sin,cos,PI,max,min}=Math;
  const clamp=v=>min(1,max(0,v));
  const slate='#46456b',lav='#bdbbea',lilac='#eeecfb',ruby='#bd1a3e',orange='#fa9138';
  const title=window.auditTitles[n-1].toUpperCase();
  frame(title,done?mint:[gold,mint,coral,gold,lav][n-1],1150,110,790);
  const label=(s,y=284,size=35,col=ink,w=1035)=>txt(s,800,y,size,col,w);
  const focused=id=>m.focus===id;
  const duration=()=>String(q.limit).replace('.',',')+' с';
  function countdown(y){
    const left=clamp(1-t/q.limit);
    box(442,y,716,23,9,ink);
    box(447,y+5,706*left,13,6,left<.3?coral:gold);
    if(left>.02)line(white,3,452,y+8,442+706*left,y+8);
  }
  function autoSave(){
    const failed=t>=q.alertAt&&!done;
    const v=done?100:min(99,Math.floor(100*t/q.alertAt));
    for(const x of [404,1192]){
      oval(x,363,100,100,'#302b5218');
      oval(x,357,99,99,failed?'#ffddd9':'#e2e4fa',3,failed?'#e98a85':lav);
      oval(x,357,88,88,failed?'#ffc9a9':'#cae4f6');
    }
    local(404,361,.07*sin(3*t),()=>cat(failed),1.85);
    label(failed?'Сбой! До удаления прогресса…':'Сохраняем твой прогресс…',345,35,failed?ruby:ink,534);
    if(failed){
      for(const s of [-1,1])for(let i=0;i<5;i++){
        const x=800+s*(63+i*35);
        line(i%2?ruby:coral,7,x-5,416,x+5,398);
      }
      label(String(Math.ceil(q.limit-t)),410,53+7*(1-t%1)**3,ruby);
    }else{
      line(lav,6,586,409,1014,409);
      for(let i=0;i<5;i++){
        const x=588+420*((i*.2+t*.63)%1);
        line('#584eae',6,x-5,400,x+4,409,x-5,418);
      }
    }
    if(guide&&!done)label('Дай автоматике три секунды.',602,26,slate);
    local(1192,360,.11*sin(6*t),()=>{
      box(-65,-64,130,128,11,'#7673c4',6);
      line('#b3c2ff',5,-57,-54,-57,-4);
      line('#4a428a',7,57,-48,57,51);
      box(-42,-64,84,48,[0,0,6,6],lav,4);
      shape('M-39 -61H-1L-30 -19H-39Z M-18 -19L8 -59V-43L-7 -19Z','#f4f4ff99');
      box(14,-60,18,33,1,ink);
      box(-49,1,98,63,[7,7,0,0],white,5);
      line(coral,10,-33,17,33,17);
      line(ink,4,-33,34,32,34);line(ink,4,-33,47,14,47);
      oval(49,-8,6,6,failed?coral:sin(10*t)>0?mint:ink,2);
      if(failed)for(let i=0;i<3;i++)shine(66+sin(5*i)*22,-48+18*i,14*sin(4*t+i)+16,gold);
    });
    const fill=max(1,892*v/100);
    box(345,493,910,81,18,slate);
    box(345,487,910,81,18,ink);
    box(354,496,fill,63,10,failed?gold:mint);
    for(let i=16+t*61%44;i<fill-31;i+=44)
      line(failed?'#cf472248':'#14848144',17,354+i,548,372+i,507);
    if(fill>30)line('#ffffdf85',6,366,505,342+fill,505);
    txt(v+'%',800,529,40,white,212,'center',7,ink);
  }
  function captcha(){
    label('Выбери все картинки, на которых есть мышь.',guide?265:284);
    if(guide)label('Считается даже хвост. И провод тоже.',313,26,slate);
    if(!done){
      if(q.mode==='pick')countdown(606);
      else label('От первой галочки до подтверждения — '+duration(),616,25,slate);
    }
    for(let i=0;i<4;i++)local(452+i*232,468,0,()=>{
      const sel=q.chosen&(1<<i);
      box(-104,-111,208,230,21,ink);
      box(-104,-117,208,228,21,sel?'#c2ffdd':lilac,5);
      shape('M-97 -13L-20 -109H45L-97 69Z M-91 85L63 -109H82L-82 96Z','#ffffff70');
      line(white,5,-86,-108,82,-108);
      oval(2,81,73,11,'#433a6b27');
      if(focused('tile'+i))box(-110,-123,220,246,25,null,5,orange);
      if(i===0)local(0,27,.23+.03*sin(t*3),()=>{
        shape('M0 -47C-22 -131 69 -57 39 -145',null,7);
        box(-48,-65,96,132,46,white,6);
        shape('M35 -41Q40 35 1 43L-26 53Q24 82 44 31Q50 -17 35 -41Z','#c7c7ea');
        line(ink,4,0,-65,0,-14);line(ink,4,-46,-14,46,-14);
        box(-9,-54,18,34,8,coral,4);
        line(white,3,-3,-47,-3,-38);
        shape('M-34 23Q-32 48 -13 50',null,7,lav);
      });
      if(i===1)local(0,16+3*sin(t*3),-.15,()=>{
        shape('M-77 -12L34 -69Q71 -58 77 -17L76 46L-77 49Z','#ffb237',5);
        shape('M-73 37L74 32V43L-74 46Z','#f28b29');
        shape('M-77 -12L34 -69Q71 -58 77 -17Z',gold,5);
        line('#fff590',5,-44,-21,34,-61);
        for(const [x,y,r] of [[-44,19,10],[14,12,16],[42,34,9],[26,-37,9]]){
          oval(x,y+3,r,r,'#ffec90');
          oval(x,y,r,r,'#ce6822');
          oval(x+1,y+2,r-2,r-2,'#ee8531');
        }
      });
      if(i===2)local(5,9,.04*sin(t*3),()=>{
        cat();
        const tail='M0 0 Q12 1 15 12Q17 33 29 23 Q43 13 33 6';
        local(6,17,.15*sin(t*9),()=>{
          shape(tail,null,8);shape(tail,null,4,'#ff89ad');
        },guide?1:clamp(.65+.85*sin(2*t)));
      },1.57);
      if(i===3)local(0,23,.06*sin(4*t),()=>{
        shape('M42 36Q101 29 65 -9Q48 -36 84 -34',null,12);
        shape('M42 36Q101 29 65 -9Q48 -36 84 -34',null,6,'#ff8baf');
        oval(1,16,57,38,'#8587ac',5);
        shape('M2 -17Q21 -26 46 2L22 -6Q9 -10 2 4Z','#c9c8ef');
        oval(-48,-27,22,25,'#fe94b7',5);
        shape('M-82 21L-56 -10Q-27 -41 -4 -10L6 24Q-24 56 -80 35Z',lav,5);
        oval(-8,-27,25,25,lav,5);oval(-8,-27,15,15,'#fe94b7');
        const blink=t%3.1<.12;
        oval(-48,6,7,blink?2:8,ink);
        if(!blink)oval(-46,4,2,2,white);
        oval(-80,25,10,9,ink);
        oval(-82,22,3,2,white);
        line(ink,2,-58,30,-84,38);line(ink,2,-54,34,-70,48);
        for(const x of [-36,26])oval(x,53,14,7,'#ff9bba',4);
      });
      box(-89,-103,44,44,9,sel?mint:white,4);
      if(sel)line(ink,6,-79,-81,-69,-71,-55,-93);
    });
  }
  function dessert(){
    const {swap,walk,cups,moves}=q;
    const ready=q.mode==='ready',miss=q.mode==='miss';
    label(ready?'Выбери стакан с пончиком.':walk>0?'Следи за пончиком.':'Запомни стакан с пончиком.',273);
    box(345,638,914,40,12,'#6a4b7033');
    box(347,630,906,39,12,'#dc985f',5);
    line('#ae613e',6,355,651,1246,651);
    for(let i=0;i<6;i++)line('#b7764f',4,410+155*i,658,454+155*i,658);
    box(321,614,958,31,9,'#ffca88',5);
    line('#fff0aa',6,335,622,1265,622);
    for(const x of [342,1258]){
      oval(x,630,8,8,lav,3);
      line(slate,3,x-3,633,x+3,627);
    }
    const pastry=(x,z)=>local(x,594+z,0,()=>window.drawProp(c,'donut',t,false),1.42);
    if(q.mode==='shuffle'&&t<q.coveredAt){
      oval(800,609,62,7,'#62345733');
      pastry(800,13);
    }
    if(walk>0 && walk<1)local(491+618*walk,0,0,()=>{
      oval(0,611,47,5,'#4e31572e');
      for(let i=0;i<3;i++){
        const x=-68-(i*17+t*192)%48;
        line('#be7281',4,x-26,526+i*19,x,526+i*19);
      }
      for(const s of [-1,1]){
        const x=s*19+15*s*sin(35*t), y=607-max(0,s*cos(t*35))*19;
        line(ink,6,s*18,566,x,y);box(x-7,y-10,27,15,6,coral,4);
      }
      pastry(0,-11-6*sin(39*t));
    });
    for(let i=0;i<3;i++){
      const [a,b]=moves[Math.floor(swap)]||[-1,-1];
      let f=i, arc=0;
      if(i===a||i===b){
        const d=swap%1;
        f=i+((i===a?b:a)-i)*(.5-.5*cos(PI*d));
        arc=(i===a?-1:.32)*sin(d*PI);
      }
      const lift=q.slot===i;
      if(lift){
        if(i===q.prize)pastry(491+309*i,13);
        else local(491+309*i,551,0,()=>cups[i]===1?cat(true):skull(0,0,coral),cups[i]===1?1.29:2.2);
      }
      const up=lift?135:miss||ready?0:144*(1-clamp((t-.43)/.21))+(walk>0&&walk<1&&i!==1?18*sin(walk*PI):0);
      const gap=max(0,up-105*arc);
      oval(491+309*f,616,102-gap*.28,11-gap*.035,'#5d38544a');
      if(Math.abs(arc)>.07){
        const dir=i===a?-1:1;
        for(let j=0;j<3;j++){
          const x=491+309*f+dir*(93+j*6), y=510+105*arc+j*27;
          line('#a994ba96',5,x,y,x+dir*(58-j*13),y);
        }
      }
      local(491+309*f,610+105*arc-up,arc*.32,()=>{
        const focus=ready&&focused('cup'+i);
        if(focus)oval(0,2,110,19,gold,4,orange);
        shape('M-90 -11L-69 -136Q-68 -147 -55 -147H55Q68 -147 69 -136L90 -11Z',focus?gold:coral,6);
        shape('M-66 -130Q-64 -145 -51 -143H40L-64 -105Z','#ffffd75b');
        shape('M29 -143Q55 -143 63 -137L84 -14H-82L-78 -29H48Z',focus?'#ec8a21':'#bf2649');
        shape('M-64 -54H64L60 -81H-60Z',white,4);
        shape('M37 -79H58L61 -56H42Z','#e7d8df');
        if(cups[i]===1)local(0,-114,.18,()=>shape('M0 -23L6 -7L23 -7L9 4L15 21L0 11L-15 21L-9 4L-23 -7L-6 -7Z',white,4));
        line(white,6,-46,-126,-50,-101);
        line('#fff3bc',5,-60,-42,-62,-34);
        box(-98,-19,196,22,9,white,6);
        line('#c1bde7',5,-90,-4,90,-4);
        line(white,3,-82,-12,28,-12);
        if(ready)txt(i+1,0,-67,25);
      });
    }
    if(ready&&!done)countdown(666);
    if(guide&&!done)label('Пончик меняет укрытие. Следи за ним до конца!',718,29,slate);
    else if(!done&&!miss)label(ready?'Выбери стакан!':'После появления цифр на ответ — '+duration(),718,29,slate);
  }
  function undo(){
    const arrow=(x,y,i,col)=>local(x,y,[PI,-PI/2,PI/2,0][i],()=>{
      shape('M-32 -12H-1V-30L36 0L-1 30V12H-32Z',col,5);
    });
    label('Шеф правил код. Верни всё, как было!',277);
    line(slate,12,484,390,1116,390);
    line(lav,4,484,388,1116,388);
    for(let i=0;i<q.edits.length;i++){
      const x=500+i*150,j=q.edits.length-1-i;
      const used=j<q.step, hot=guide&&j===q.step;
      box(x-61,347,122,105,19,used?'#149e8a':slate,5);
      box(x-61,340,122,105,19,used?mint:hot?gold:lilac,5);
      line('#ffffffad',5,x-44,348,x+44,348);
      line('#32246c26',6,x-45,435,x+45,435);
      if(used)line(ink,9,x-26,393,x-7,410,x+27,374);
      else if(guide||!q.step)arrow(x,392,q.edits[i],white);
      else txt('?',x,393,56,slate);
      if(hot)local(x,461,0,()=>shape('M-12 0h24l-12 15Z',coral,3));
    }
    local(347,398,-.09+.04*sin(t*4),()=>cat(true),1.5);
    oval(1253,445,55,7,'#43395f33');
    local(1253,390,0,()=>pic(0,54,1.1,{run:.7,win:!!done}));
    if(done)return;
    if(q.step)countdown(489);
    if(guide)label('Справа налево. Жми противоположную стрелку.',547,27,slate);
    else if(!q.step)label('После первого хода ряд исчезнет. На остальные ходы — '+duration(),522,27,slate);
    for(let i=0;i<4;i++){
      const x=554+i*164,hot=focused('arrow'+i);
      box(x-65,599,130,106,17,ink,4);
      const y=hot?593:586;
      box(x-65,y+7,130,106,17,hot?orange:'#8687c7',5);
      box(x-65,y,130,106,17,hot?gold:lav,5);
      line(hot?'#fff5b0':'#edebff',5,x-49,y+9,x+49,y+9);
      arrow(x,y+53,i,white);
    }
    label('Жми стрелки на клавиатуре или на экране',748,24,slate);
  }
  function lift(){
    const y=700-q.lift*337, high=700-q.high*337, low=700-q.low*337;
    const brake=q.mode==='brake';
    box(350,264,318,487,24,ink,6);
    box(350,255,318,487,24,'#4c4e7a',6);
    box(398,259,224,479,4,'#32315b');
    for(let i=0;i<5;i++){
      const by=267+i*94;
      line('#43456e',12,407,by,608,by+79);
      line(ink,10,398,by,622,by);
      line(slate,4,398,by-1,622,by-1);
    }
    for(const x of [393,627]){
      line(ink,15,x,260,x,736);
      line('#928fbc',6,x,260,x,736);
    }
    for(let i=0;i<11;i++){
      const by=294+i*41;
      for(const x of [371,647]){
        line(ink,9,x-7,by,x+7,by);
        line(Math.abs(y-by)<30?gold:lav,5,x-7,by,x+7,by);
      }
    }
    box(354,high,310,low-high,0,'#1bc592');
    for(let x=360;x<640;x+=28)line('#43dba7',11,x,low-7,x+19,high+7);
    line('#87ffde',4,357,high+2,661,high+2);
    line('#87ffde',4,357,low-2,661,low-2);
    if(q.mode==='go')for(let i=0;i<6;i++){
      const x=i%2?642:375,dy=(t*320+i*69)%423;
      line(lav,4,x,272+dy,x,272+dy+10+q.t*9);
    }
    for(const x of [448,572]){
      line(ink,11,x,261,x,y);
      line('#9297ca',3,x-1,262,x-1,y);
    }
    local(510,y,0,()=>{
      if(brake&&!done)for(const side of [-1,1])for(let i=0;i<6;i++){
        const k=(i*.34+t*3)%1;
        const x=side*(91+37*k+sin(i)*10), by=-30+94*k-17*i;
        line(i%2?gold:white,4,x,by,x+side*7,by+15);
      }
      box(-97,-124,194,135,12,lav,6);
      box(-81,-110,162,100,6,'#a4d5ef',5);
      shape('M-76 -65L-34 -107H15L-76 -18Z M-52 -14L37 -107H58L-28 -14Z','#ecffff8f');
      line(white,4,-86,-116,86,-116);
      for(const x of [-89,89])line('#655b92',5,x,-98,x,-23);
      oval(0,-12,44,5,'#4436694f');
      pic(0,-9,.86,{crouch:brake,win:!!done});
      line(ink,5,-94,0,94,0);
      line(done?white:brake?coral:gold,5,-87,1,87,1);
    });
    if(guide){
      const marker=700-q.marker*337;
      for(const x of [381,638])local(x,marker,0,()=>{
        if(x>500)c.scale(-1,1);
        shape('M-41 -16H-8V-30L27 0L-8 30V16H-41Z',gold,5);
      });
    }
    txt('КРЫША',745,312,51,ink,452,'left');
    for(let i=0;i<3;i++){
      const lit=done||i===Math.floor(t*4)%3;
      local(1135,342-i*26,0,()=>shape('M-25 7L0 -10L25 7',null,9,lit?'#04b790':lav));
    }
    box(743,380,440,107,16,ink,5);
    box(743,372,440,107,16,mint,5);
    line('#adffde',5,760,381,1166,381);
    txt('Останови кабину',962,403,30,ink,406);
    txt('в зелёной зоне',962,445,32,ink,406);
    txt(guide?'Дно на стрелках? Жми тормоз!':'Экспресс без остановок',964,547,27,slate,484);
    if(brake&&!done)txt('ТОРМОЗИМ…',973,660,37,ruby,425);
  }
  [autoSave,captcha,dessert,undo,lift][n-1]();
  if(done){
    const k=clamp(done/.64), x=n===5?960:800, y=n===3?689:n===4?618:664;
    for(let i=0;i<24;i++){
      const dx=(i%2?1:-1)*(131+7*(i%11)+(95+i*15)*k);
      const dy=13+560*k*k-(347+59*(i%8))*k;
      local(x+dx,y+dy,i*2.7+6*k,()=>{
        if(i%5)box(-6,-12,12,24,2,[coral,mint,gold,white,lav][i%5],2);
        else shine(0,0,18,gold);
      },.6+sin(k*PI)*.5);
    }
    local(x,y,-.07,()=>{
      box(-280,-51,560,118,16,slate,6);
      box(-280,-59,560,118,16,ink,7);
      box(-269,-48,538,96,10,mint,4,white);
      line('#a0ffd1',5,-254,-38,254,-38);
      txt(['СОХРАНЕНО','ТЫ ЧЕЛОВЕК!','ДОГНАЛ!','ОТКАТИЛИ','ПРИЕХАЛИ'][n-1],0,1,46,ink,493);
    },(n===5?.82:1)*(1+.15*sin(clamp(k*2)*PI)));
  }
};
