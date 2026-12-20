// Проверки отдела кадров. Они запускаются один раз между отделами.
// При смерти сбрасывается только текущее испытание.
window.auditTitles=['Автосохранение','Проверка на робота','Десерт от шефа','Отмена правок','Лифт на крышу'];
window.makeAudit=function(n,m,trap,layout,next,errors,passed){
  'use strict';
  const sound=window.sfx.play;
  const q={n,t:0,done:0,successDuration:.64,errors:errors||0,chosen:0,slot:-1,step:0,lift:0,mode:'idle'};
  // После разгона в течение t секунд скорость равномерно падает до нуля.
  const brakeTime=.45;
  const liftAt=(t,brake=0)=>.4*t*(1+t)+(.4+.8*t)*brake*(1-brake/(2*brakeTime));
  let cupComment=q.errors,successVoice;
  // После побега пончика шеф ещё дважды меняет стаканы местами.
  // И рисунок, и ответ зависят от одной и той же перестановки.
  function shuffle(){
    const endings=[[[0,2],[0,1]],[[1,2],[0,1]],[[0,2],[0,2]]];
    q.moves=[[0,1],[0,2],[0,1],[0,2],...endings[q.errors%endings.length]];
    q.cups=[0,1,2];q.slot=-1;q.mode='shuffle';
    q.t=q.swap=q.walk=0;
  }
  if(n===1){q.alertAt=1;q.limit=3;}
  if(n===2){
    q.limit=1.6;
    if(auditMouseCards&&!auditMouseCards.src)auditMouseCards.src='captcha.webp';
  }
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
    sound('success');
    // Быстрый ответ не должен ждать предыдущей реплики в очереди.
    successVoice=sound('reaction','audit-win-'+n);
    layout();
  };
  function fail(title,reason,kind,sfx,art){
    q.errors++;
    trap(title,reason,kind,sfx,true,art);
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
        if(id==='save')fail('СОХРАНЁН!', 'Тебя сохранили в архиве сотрудников.', 'paper','paper','archive');
        else fail('ПРОПУСК!', 'За пропуск смены полагается выговор.', 'clock','alert','reprimand');
        q.t=0;
        break;
      case 2:
        if(id==='tile1')fail('СЪЕДЕН!', 'Проверка закончилась обедом шефа.', 'boss','slam','cheese');
        else if(id==='check'){
          if((q.chosen&9)!==9)fail('НЕ ТОТ КЛИК', 'Отдел кадров признал тебя роботом.', 'shock','zap','robot');
          else if(!(q.chosen&4))fail('НЕ ДОЕЛ!', 'Шеф остался недоволен результатами проверки.', 'boss','alert','leftover');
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
        if(q.cups[q.slot]===1)fail('ОБЕД ШЕФА', 'Ты нашёл начальника. Он нашёл обед.', 'boss','alert','lunch');
        else fail('МУКА!', 'Десерт списан в счёт премии.', 'coffee','spring','flour');
        break;
      case 4:{
        const v=Number(id.slice(-1)),last=q.edits[q.edits.length-1-q.step];
        if(v===3-last){
          if(!q.step)q.t=0;
          q.step++;sound('press');m.hit=null;
          if(q.step===q.edits.length)ok();
        }else{
          if(v===last)fail('ДУБЛЬ!', 'Шеф вписал тебе ещё одну правку.', 'paper','paper','duplicate');
          else fail('КОНФЛИКТ!', 'Сломал сборку перед самым релизом.', 'blade','slam','conflict');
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
      const speech=successVoice?.progress?.(dt);
      q.successProgress=Math.min(q.done/q.successDuration,speech==null?1:.25+.75*speech);
      if(q.done>q.successDuration&&speech==null)next();
      return;
    }
    switch(n){
      case 1:
        if(prev<q.alertAt&&q.t>=q.alertAt)sound('alert');
        if(q.t>=q.limit)ok();
        break;
      case 2:
        if(q.mode==='pick'&&q.t>=q.limit)
          fail('ВРЕМЯ ВЫШЛО!', 'Мыши разбежались. Остался сверхурочно.', 'clock','alert','mice');
        break;
      case 3:{
        if(q.mode==='miss'){
          if(q.t>=.36)shuffle();
          break;
        }
        if(q.mode==='ready'){
          if(q.t>=q.limit)fail('ОПОЗДАЛ!', 'Шеф доел пончик за тебя.', 'boss','alert','donut');
          break;
        }
        const phase=(start,duration)=>Math.min(1,Math.max(0,(q.t-start)/duration));
        const swap=4*phase(q.coveredAt,1.2)+2*phase(2.5,.6);
        const walk=phase(1.94,.5);
        // До выбора стакана помещается одна реплика. После комнаты 18 шеф
        // может ещё говорить, тогда первую шутку оставляем на повтор.
        if(prev<.2&&q.t>=.2&&cupComment<2&&!window.sfx.speaking){
          sound('voice',cupComment===0?'cat-327':'cat-328');
          cupComment++;
        }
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
          m.focus='cup0';layout();sound('flip');
        }
        break;
      }
      case 4:
        if(q.step && q.t>=q.limit){
          q.step=0;
          fail('ДЕДЛАЙН!', 'Шеф успел залить правки в пятницу вечером.', 'clock','alert','deadline');
        }
        break;
      case 5:
        if(q.mode==='idle')return;
        if(q.mode==='go')q.lift=liftAt(q.t);
        else q.lift=liftAt(q.accelTime,Math.min(brakeTime,q.t));
        if(q.lift>q.high||q.mode==='brake'&&q.t>=brakeTime){
          if(q.lift>q.high)fail('К ВЫШЕСТОЯЩИМ','Пробил крышу. Шеф выставил счёт.', 'shock','slam','overshoot');
          else if(q.lift<q.low)fail('РАНОВАТО!', 'Попал в бухгалтерию. Здесь тоже сверхурочные.', 'paper','paper','payroll');
          else {ok();return;}
          q.mode='idle';q.lift=0;q.t=0;m.focus='lift';layout();
        }
    }
  };
  return q;
};

// Лист 2×2 подгружаем до проверки. Если картинок нет, остаются векторные карточки.
const auditMouseCards=window.Image?new window.Image():null;
if(auditMouseCards){
  auditMouseCards.decoding='async';
  auditMouseCards.fetchPriority='low';
}
window.drawAudit=function(c,m,h,frame,pic,halftone){
  'use strict';
  halftone??=()=>{};
  const {local,box,oval,line,shape,txt,shine,cat,skull,ink,gold,white,coral,mint,dark,
    gradient=(y,height,top)=>top,light=()=>{},sheen=()=>{}}=h;
  const q=m.audit,{n,t,done}=q,guide=!done&&q.errors>=20;
  const {sin,cos,PI,max,min}=Math;
  const clamp=v=>min(1,max(0,v));
  const slate='#414269',lav='#bdbfee',ruby='#bd1a3e',orange='#ff952c';
  const cream='#fff4d9',sky='#78dcff',shadow='#090922';
  const title=window.auditTitles[n-1].toUpperCase();
  frame(title,done?mint:n%2?gold:sky,1150,110,790);
  const label=(s,y,size,col,w=1035)=>txt(s,800,y,size,col,w,'center',col===white?5:0,ink);
  const focused=id=>!done&&!m.hit&&m.focus===id;
  const pressed=id=>m.pressed===id;
  function glint(x,y,r){
    local(x,y,.21,()=>{
      shine(0,0,r,ink);
      shine(0,0,r*.73,white);
      local(0,0,.785,()=>shine(0,0,r*.38,white));
    });
  }
  // Короткий совет под игровой областью. Значок остаётся различим на светлом и тёмном фоне.
  function hint(text,y,width,size=28,x=800){
    local(x,y,0,()=>{
      const left=-width/2;
      box(left+3,-16,width,41,11,shadow,3);
      box(left,-21,width,41,11,cream,4);
      halftone(-left-10,-13,-1,'#a6491d24',.30);
      oval(left+20,0,19,19,gold,4);
      txt('?',left+20,1,29,ink,18);
      txt(text,18,1,size,ink,width-69);
    });
  }
  function crop(x,y,w,height,r,paint){
    if(!c.clip)return paint();
    c.save();c.beginPath();c.roundRect(x,y,w,height,r);c.clip();paint();c.restore();
  }
  function screw(x,y){
    oval(x,y+2,7,7,'#594359',2);oval(x,y,6,6,'#eae5d6',2);
    line(slate,2,x-3,y+3,x+3,y-3);
  }
  function boss(mood,look){
    if(h.bossFace)h.bossFace(mood,look,t%2.6<.11?1:0,window.sfx?.mouth||0);
    else local(0,0,0,()=>cat(mood!=='watch'),2);
  }
  const duration=()=>String(q.limit).replace('.',',')+' с';
  function countdown(y){
    const left=clamp(1-t/q.limit),w=706*left;
    box(443,y+3,716,23,10,shadow,3);
    box(442,y,716,23,10,ink,3,cream);
    box(447,y+4,w,15,6,left<.3?coral:gold);
    for(let i=12;i<w-9;i+=26)line('#691d3833',6,447+i,y+16,454+i,y+7);
    if(w>16)line('#ffffefb0',3,452,y+7,442+w,y+7);
  }
  function autoSave(){
    const failed=t>=q.alertAt&&!done;
    const v=done?100:min(99,Math.floor(100*t/q.alertAt)),led=failed?'#ff785f':mint;
    const plastic=gradient(250,335,'#fff2c2','#b69080','#e5d5b9');
    // Старое рабочее место. ЭЛТ-монитор, системный блок, куча бумаг.
    box(225,215,1150,574,0,gradient(216,369,'#5d6b9a','#f7a16b','#eda38e'));
    for(let i=0;i<10;i++){
      const y=218+25*i;
      box(224,y,1152,16,0,'#ffd3ab80');
      line('#553b6355',4,225,y+17,1374,y+17);
    }
    for(const x of [261,1339])line('#494362',7,x,216,x,535);
    box(224,531,1152,260,0,gradient(535,254,'#ffb476','#ac4d41','#eb8759'),6);
    for(const s of [-1,1])halftone(800+561*s,699,-s,'#500a383d',1.03);
    for(let i=0;i<18;i++){
      const x=220+(379*i)%1100,y=553+(67*i)%220;
      line('#7d35422b',4,x,y,x+87+25*sin(i),y);
    }
    oval(786,587,493,38,'#5529466d');
    for(let i=0;i<5;i++)local(365+10*sin(3*i),552-33*i,.04*sin(i),()=>{
      box(-110,-27,220,36,6,i%2?lav:'#ffe3ae',4);
      box(-101,-24,196,22,1,white,3);
      line('#c4b8cc',2,-88,-17,73,-17);line('#d4c6cf',2,-61,-11,94,-11);
    });
    local(350,351+3*sin(6*t),-.14,()=>boss(failed?'grin':'watch',.75),.89);
    box(1127,292,203,298,17,plastic,6);
    box(1133,308,182,117,6,'#87737c',4);
    for(let i=0;i<2;i++){
      const y=312+56*i;
      box(1137,y,173,51,5,plastic,3);
      box(1155,y+12,135,13,3,ink);
      oval(1189,y+34,6,4,i?gold:led,2);
      box(1268,y+28,28,11,2,white,2);
    }
    for(let j=0;j<7;j++)line('#72596a',5,1180,457+13*j,1242,457+13*j);
    oval(1281,479,21,21,white,4);oval(1281,479,13,13,led,3);
    light(1281,480,53,53,led,.4+.4*sin(15*t));
    box(560,543,480,62,11,'#aa8b7c',6);box(535,574,530,38,10,plastic,5);
    box(438,247,724,336,37,'#876779',6);
    box(431,235,724,336,37,plastic,7);
    line('#fffde4',6,460,245,1126,245);
    box(460,259,665,274,33,'#8e7788',5);
    box(469,268,647,257,26,gradient(268,257,failed?'#450d32':'#102744',failed?'#711d38':'#145967',ink),6);
    for(let i=0;i<40;i++)line('#ffffff0e',2,490,281+6*i,1091,281+6*i);
    shape('M488 331V301Q488 281 513 281H723L647 299H521Z','#d4feff36');
    for(let i=0;i<10;i++)line('#78616a',4,486+12*i,545,480+12*i,556);
    line('#fff2c4',4,637,548,868,548);
    oval(1089,550,9,7,failed||sin(t*16)>0?led:dark,3);
    box(998,541,58,18,4,white,3);
    if(failed){
      local(588,314,-.057,()=>{
        box(-72,-23,146,56,11,shadow,4);
        box(-75,-28,146,54,10,coral,5,white);
        txt('Сбой!',-2,0,36,white,121,'center',5);
      });
      txt('До удаления прогресса…',882,317,33,white,409,'center',5);
    }else label(done?'Прогресс сохранён!':'Сохраняем твой прогресс…',316,36,done?mint:white,580);
    local(572,397,-.12+.05*sin(6*t),()=>{
      box(-65,-64,130,128,11,'#7673c4',6);
      line('#b3c2ff',5,-57,-54,-57,-4);
      box(-42,-64,84,48,[0,0,6,6],lav,4);
      shape('M-39 -61H-1L-30 -19H-39Z M-18 -19L8 -59V-43L-7 -19Z','#f4f4ff99');
      box(14,-60,18,33,1,ink);
      box(-49,1,98,63,[7,7,0,0],white,5);
      line(coral,10,-33,17,33,17);
      line(ink,4,-33,34,32,34);line(ink,4,-33,47,14,47);
      if(failed)for(let i=0;i<3;i++)shine(66+sin(5*i)*22,-48+18*i,14*sin(4*t+i)+16,gold);
    },.62);
    if(failed){
      for(const s of [-1,1])for(let i=0;i<4;i++){
        const x=800+s*(63+i*28);
        line(i%2?ruby:coral,8,x-7,407,x+7,382);
      }
      label(String(max(0,Math.ceil(q.limit-t))),394,64+8*(1-t%1)**3,white);
    }else{
      for(let i=0;i<7;i++){
        const x=653+353*((i/7+t*.7)%1);
        line(mint,6,x-5,382,x+5,393,x-5,404);
      }
    }
    if(failed)local(1019,393,.03*sin(31*t),()=>{
      const sign='M-43 29L-5 -43Q0 -49 5 -43L43 29Q46 36 36 36H-36Q-46 36 -43 29Z';
      shape(sign,null,12,white);shape(sign,gold,5);
      line(ink,9,0,-15,0,6);oval(0,22,5,5,ink);
    });
    box(507,452,571,49,9,ink,3,'#c7dfed');
    const fill=560*v/100;
    box(512,457,fill,39,5,failed?gold:mint);
    for(let i=12+t*54%32;i<fill-19;i+=32)line('#18385342',13,512+i,489,524+i,463);
    txt(v+'%',795,478,34,white,202,'center',7,ink);
    local(340,690,-.12,()=>window.drawProp(c,'mug',t),1.46);
    shape('M1188 591Q1351 585 1264 668',null,7);
    oval(1251,698,55,14,'#6139486d');
    local(1252,667,.26,()=>{
      box(-38,-51,76,103,34,plastic,5);line(ink,4,-34,-10,34,-10);line(ink,4,0,-48,0,-10);
      box(-4,-39,8,17,3,slate);
    });
    if(guide)local(800,755,0,()=>hint('Моя любимая часть слова «автосохранение» — «авто».',0,978,31,0),.82);
  }
  function captcha(){
    box(225,215,1150,574,0,gradient(216,569,'#e9fbff','#87c9e8','#c0f1f8'));
    for(let i=0;i<32;i++)line('#22778720',2,245+i*36,220,245+i*36,790);
    for(let i=0;i<16;i++)line('#22778720',2,227,234+i*36,1374,234+i*36);
    for(const s of [-1,1])local(800,0,0,()=>{
      c.scale(s,1);
      halftone(555,674,-1,'#28487131',1.25);
      shape('M471 310H520V360M470 717H521V666',null,7,'#26768b');
      for(let j=0;j<7;j++)line('#317b8e',4,514,412+j*20,j%3?527:538,412+j*20);
    });
    label(done?'Все мыши найдены!':'Выбери все картинки, на которых есть мышь.',guide?254:280,38,ink,945);
    if(guide)hint('Есть мышь без лап. А есть хвост почти без мыши.',302,825,27);
    if(!done){
      if(q.mode==='pick')countdown(606);
      else label('От первой галочки до подтверждения — '+duration(),617,28,ink);
    }
    for(let i=0;i<4;i++){
      const id='tile'+i,active=focused(id),down=pressed(id);
      const y=down?474:active?463:468;
      local(452+i*232,y,active&&!down?-.017:0,()=>card(i,active,down));
    }
    function card(i,active,down){
      const sel=q.chosen&(1<<i);
      const depth=down?3:active?13:8;
      box(-100,-115+depth,207,228,18,shadow,5);
      if(active)box(-105,-120,210,231+depth,20,null,12,white);
      box(-104,-119+depth,208,228,18,sel?'#13936e':active?orange:'#8294c0',5);
      box(-104,-119,208,228,18,sel?mint:active?gold:cream,5);
      line('#ffffffbc',4,-80,-112,82,-112);
      if(auditMouseCards?.complete&&auditMouseCards.naturalWidth){
        const w=auditMouseCards.naturalWidth/2,h=auditMouseCards.naturalHeight/2;
        const pad=4;
        crop(-96,-101,192,192,12,()=>{
          c.drawImage(auditMouseCards,i%2*w+pad,Math.floor(i/2)*h+pad,w-pad*2,h-pad*2,-96,-101,192,192);
        });
        box(-96,-101,192,192,12,null,3,ink);
        if(active)sheen(-96,-101,192,192,12,t*.35);
      }else if(i===0)local(0,27,.23+.03*sin(t*3),()=>{
        shape('M0 -47C-22 -131 69 -57 39 -145',null,7);
        box(-48,-65,96,132,46,white,6);
        shape('M35 -41Q40 35 1 43L-26 53Q24 82 44 31Q50 -17 35 -41Z','#c7c7ea');
        line(ink,4,0,-65,0,-14);line(ink,4,-46,-14,46,-14);
        box(-9,-54,18,34,8,coral,4);
        line(white,3,-3,-47,-3,-38);
        shape('M-34 23Q-32 48 -13 50',null,7,lav);
      });
      else if(i===1)local(0,16+3*sin(t*3),-.15,()=>{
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
      else if(i===2)local(5,9,.04*sin(t*3),()=>{
        cat();
        const tail='M0 0 Q12 1 15 12Q17 33 29 23 Q43 13 33 6';
        local(6,17,.15*sin(t*9),()=>{
          shape(tail,null,8);shape(tail,null,4,'#ff89ad');
        },.96+.04*sin(2*t));
      },1.57);
      else if(i===3)local(0,23,.06*sin(4*t),()=>{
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
      box(-98,-110,46,46,10,ink,4);
      box(-99,-114,46,46,10,sel?mint:white,5);
      if(sel)line(ink,8,-90,-91,-80,-80,-61,-104);
      if(active&&!down)glint(91,-106,20+3*sin(5*t));
    }
  }
  function dessert(){
    const {swap,walk,cups,moves}=q;
    const ready=q.mode==='ready',miss=q.mode==='miss';
    box(225,215,1150,574,0,gradient(221,525,'#201241','#b44689','#55327b'));
    for(let j=0;j<21;j++){
      const x=313+937*((j*.618)%1),y=282+284*((j*.298)%1);
      shine(x,y,5+4*sin(4*t+j),j%3?'#ffc8b6':gold);
    }
    for(const s of [-1,1])local(800,0,0,()=>{
      c.scale(s,1);
      local(403,218,.08*sin(2*t),()=>shape('M-44 0H44L46 399H-483Z','#fffdb51d'));
      shape('M292 214Q326 354 526 419Q434 499 439 619H596V214Z',gradient(215,370,'#ff374f','#6c103d','#aa1648'),6);
      shape('M348 215Q369 333 520 405Q384 318 379 211M442 213Q445 337 542 390Q464 299 491 213M466 591Q460 526 521 458Q476 532 495 603Z','#550f3f');
      shape('M295 216Q331 356 524 417M439 614Q438 506 517 438',null,7,gold);
      box(492,406,93,33,12,gold,5);
      oval(501,424,17,17,orange,3);line(gold,6,498,435,477,476);
      shape('M477 462L451 496L486 508Z',gold,4);
    });
    label(done?'Пончик твой!':ready?'Выбери стакан с пончиком.':walk>0?'Следи за пончиком.':'Запомни стакан с пончиком.',258,37,white,590);
    // Шеф следит за фокусом. Лапы двигаются в такт перестановкам.
    const reveal=q.mode==='shuffle'?clamp((t-.46)*4):1;
    const lean=q.slot===1?145*clamp((done||t)*7):0;
    if(reveal)local(800+lean,380+6*sin(3*t),.06*sin(5*t)-lean*.001,()=>{
      boss(ready?'grin':'watch',walk>0&&walk<1?walk*2-1:sin(swap*PI));
    },.81*reveal);
    for(const s of [-1,1])local(800,0,0,()=>{
      c.scale(s,1);
      const u=sin(swap*PI),x=440-62*u*u,y=420+45*s*u;
      local(x,y,-.23+.14*u,()=>{
        shape('M-9 12Q22 -68 318 -24L334 86Q123 4 39 44Z',gradient(-48,86,'#fff484','#f97c19',orange),6);
        shape('M70 -34L96 -3L100 -37 M116 -38L146 -1L144 -38 M169 -37L194 -4L196 -36','#cb511d');
        shape('M-49 14C-54 -27 -35 -42 -5 -40Q52 -48 60 -8L62 28Q58 47 27 48Q3 64 -19 48Q-49 50 -49 14Z',gradient(-43,85,gold,orange),6);
        shape('M-45 21Q-5 -3 58 16Q62 47 26 44Q3 60 -18 44Q-43 48 -45 21Z','#fff8d3');
        shape('M-19 48Q-26 37 -23 27M27 48Q32 37 28 27',null,4);
      });
    });
    box(223,606,1155,188,12,gradient(611,183,'#ac2357','#2d174d','#531551'));
    for(const s of [-1,1])halftone(800+561*s,682,-s,'#ffb58725',1.2);
    box(242,555,1116,112,38,'#9b4a2d',6);
    box(246,551,1108,106,38,gradient(551,102,'#f9b234','#ff913b',gold),5);
    box(257,546,1086,92,34,gradient(548,95,'#1b635c','#088676','#28b78e'),5);
    line('#92ffe1',4,295,555,1305,555);
    for(let i=0;i<16;i++)oval(313+65*i,654,6,6,(i+Math.floor(t*4))%3?white:orange,2);
    const pastry=(x,z)=>local(x,594+z,0,()=>window.drawProp(c,'donut',t,false),1.42);
    if(q.mode==='shuffle'&&t<q.coveredAt){
      oval(800,609,62,7,'#62345733');
      pastry(800,13);
    }
    function runningDonut(){
      light(0,541,109,91,gold,.82);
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
    }
    // При обмене крайних стаканов разводим все три силуэта по высоте.
    // Порядок и длительность каждой перестановки задаёт сама проверка.
    const [a,b]=moves[Math.floor(swap)]||[-1,-1],d=swap%1;
    const crossing=b-a===2?sin(d*PI):0;
    for(let i=0;i<3;i++){
      let f=i,arc=0;
      if(i===a||i===b){
        f=i+((i===a?b:a)-i)*(.5-.5*cos(PI*d));
        arc=(i===a?-1:.32)*sin(d*PI);
      }
      const dy=105*arc+(i===0?-68:i===1?-57:5)*crossing;
      const lift=q.slot===i,id='cup'+i;
      const focus=ready&&focused(id),down=pressed(id);
      if(lift){
        if(i===q.prize)pastry(491+309*i,13);
        else local(491+309*i,551,0,()=>cups[i]===1?cat(true):skull(0,0,coral),cups[i]===1?1.29:2.2);
      }
      const up=lift?135:miss||ready?0:144*(1-clamp((t-.43)/.21))+(walk>0&&walk<1&&i!==1?18*sin(walk*PI):0);
      const gap=max(0,up-dy);
      oval(491+309*f,616,102-gap*.28,11-gap*.035,'#5d38544a');
      if(Math.abs(arc)>.07){
        const dir=i===a?-1:1;
        for(let j=0;j<3;j++){
          const x=491+309*f+dir*(93+j*6), y=510+dy+j*27;
          line('#a994ba96',5,x,y,x+dir*(58-j*13),y);
        }
      }
      local(491+309*f,610+dy-up+(down?5:focus?-5:0),arc*(.31-.17*crossing),()=>{
        const cup='M-90 -11L-69 -136Q-68 -147 -55 -147H55Q68 -147 69 -136L90 -11Z';
        if(focus||down){
          oval(0,10,108,17,gold,5);
          shape(cup,null,17,white);
          box(-98,-19,196,22,9,white,17,white);
        }
        shape(cup,
          gradient(-147,149,focus?'#fff590':'#ff967c',focus?orange:ruby,focus?gold:coral),6);
        shape('M-66 -130Q-64 -145 -51 -143H40L-64 -105Z','#ffffd75b');
        shape('M29 -143Q55 -143 63 -137L84 -14H-82L-78 -29H48Z',focus?'#ec8a21':'#bf2649');
        shape('M-84 -37Q0 -29 84 -37L81 -49Q0 -42 -81 -49Z M-68 -131Q0 -125 68 -131L67 -140Q0 -134 -67 -140Z',gold,3);
        if(cups[i]===1||ready){
          oval(0,-86,38,38,gold,5);oval(0,-86,30,30,white,3);
          if(ready){
            txt(i+1,0,-85,41,ink,55);
            if(cups[i]===1)local(0,-38,.12,()=>shape('M0 -23L6 -7L23 -7L9 4L15 21L0 11L-15 21L-9 4L-23 -7L-6 -7Z',gold,4),.84);
          }
          else local(0,-87,.18,()=>shape('M0 -23L6 -7L23 -7L9 4L15 21L0 11L-15 21L-9 4L-23 -7L-6 -7Z',gold,4));
        }
        line(white,6,-46,-126,-50,-101);
        line('#fff3bc',5,-60,-42,-62,-34);
        box(-98,-19,196,22,9,white,6);
        line('#c1bde7',5,-90,-4,90,-4);
        line(white,3,-82,-12,28,-12);
        if(focus&&!down)glint(62,-141,23+3*sin(5*t));
      },1-crossing*(i===0?.19:i===1?.15:.07));
    }
    if(walk>0&&walk<1)local(491+618*walk,0,0,runningDonut);
    if(ready&&!done)countdown(674);
    if(guide)hint('Стаканы замерли. А кто это топает?',735,640);
    else if(!done&&!miss)label(ready?'Выбери стакан!':'После появления цифр на ответ — '+duration(),732,30,white);
  }
  function undo(){
    const arrow=(x,y,i,col)=>local(x,y,[PI,-PI/2,PI/2,0][i],()=>{
      shape('M-31 -11H-3V-29L34 0L-3 29V11H-31Z',col,5);
    });
    // Монитор и периферия с подсветкой клавиш. Набор кода идёт лишь по краям.
    box(225,215,1150,574,0,gradient(216,480,'#1c193d','#734198','#423974'));
    for(let i=0;i<6;i++)line('#9981cc52',5,226,228+i*50,1373,228+i*50);
    light(800,371,730,299,'#52d3ff',.53);
    box(225,559,1150,234,1,gradient(558,230,'#58477f','#271934'),6);
    for(let i=0;i<9;i++)line('#8e699862',3,234,570+i*20,1370,570+i*20);
    box(297,233,1006,345,24,gradient(242,344,'#666292','#181a32',dark),6);
    box(319,251,962,301,13,gradient(244,283,'#1c213b','#1b1732','#242846'),6);
    line(lav,4,319,242,1279,242);
    for(let i=0;i<3;i++)oval(342+i*22,271,6,6,[coral,gold,mint][i]);
    line('#575271',3,325,305,1273,305);
    for(const side of [0,1]){
      for(let j=0;j<12;j++){
        const x=339+side*863,y=323+j*18;
        const typing=Math.floor(t*4+side*7)%12===j;
        const col=typing?mint:[lav,'#00cbdb','#ff8186',gold][(j+side)%4];
        line('#545370',4,x,y,x+7,y);
        line(col,4,x+14,y,x+27+(typing?28*((t*4)%1):j*7%30),y);
        if(j%4===0)line('#968dba',4,x+46,y,x+55,y);
      }
    }
    if(t%1<.6)box(366,532,10,12,1,mint);
    for(let i=0;i<3;i++)oval(1213+i*21,565,4,4,i===2?mint:slate);
    label(done?'Правки шефа отменены!':'Шеф правил код. Верни всё, как было!',280,34,white,796);
    line('#786cdf',12,484,391,1116,391);
    line(lav,4,484,389,1116,389);
    for(let i=0;i<q.edits.length;i++){
      const x=500+i*150,j=q.edits.length-1-i;
      const used=j<q.step;
      box(x-61,347,122,105,19,used?'#149e8a':'#4373a4',5);
      box(x-61,340,122,105,19,gradient(341,105,used?'#98ffd0':'#d7f8ff',used?mint:sky),5);
      line('#ffffffad',5,x-44,348,x+44,348);
      line('#32246c26',6,x-45,435,x+45,435);
      if(used)line(ink,9,x-26,393,x-7,410,x+27,374);
      else if(guide||!q.step)arrow(x,392,q.edits[i],ink);
      else txt('?',x,393,56,ink);
    }
    // Клавиатура ровно под областями нажатия. По краям оставляем место мыши и чашке.
    shape('M805 580Q838 616 900 593Q929 580 962 596 M1098 570Q1291 553 1256 636',null,7);
    box(411,595,774,130,19,ink,6);
    box(411,575,774,134,19,gradient(575,134,'#857bbc','#544779'),6);
    box(420,583,756,119,15,dark,3);
    for(const x of [454,1146])for(let i=0;i<3;i++){
      const y=594+i*35;
      box(x-20,y,40,30,7,'#63598e',3);line(i===q.step%3?mint:lav,4,x-9,y+13,x+9,y+13);
    }
    line('#60e5ff',4,454,716,1146,716);
    oval(331,701,56,13,'#1f18336b');
    local(332,692,-.12,()=>window.drawProp(c,'mug',t),1.54);
    oval(1265,702,59,12,'#20162689');
    local(1262,644,.23,()=>{
      box(-41,-58,82,120,36,ink,5);
      box(-41,-62,82,118,36,gradient(-62,115,'#928dd0','#2f2456'),5);
      line(ink,4,-35,-16,35,-16);line(ink,4,0,-56,0,-18);
      box(-7,-47,14,26,6,mint,4);
      line('#91f4ff',4,-23,18,0,34,23,18);
    });
    if(done)return;
    if(q.step)countdown(guide?474:490);
    if(guide)hint('Домой иду по своим следам. Куда теперь смотрят лапы?',525,898,27);
    else if(!q.step)label('После первого хода ряд исчезнет. Останется '+duration(),504,28,white,782);
    for(let i=0;i<4;i++){
      const id='arrow'+i,x=554+i*164,hot=focused(id),down=pressed(id);
      const y=down?596:hot?580:586;
      box(x-62,600,130,103,16,shadow,5);
      if(hot)box(x-66,y,132,702-y,18,null,12,white);
      box(x-65,597,130,103,16,hot?orange:'#827ea9',5);
      box(x-65,y,130,103,16,gradient(y,105,hot?'#fff595':white,hot?'#ffa72f':'#bebbea',hot?gold:cream),5);
      halftone(x+54,y+57,-1,hot?'#c954193e':'#2622531f',.42);
      line(white,5,x-49,y+9,x+49,y+9);
      arrow(x,y+53,i,white);
      if(hot&&!down)glint(x+54,y+9,17+3*sin(t*4));
    }
    label('Жми стрелки на клавиатуре или на экране',754,29,white);
  }
  function lift(){
    const y=700-q.lift*337, high=700-q.high*337, low=700-q.low*337;
    const brake=q.mode==='brake';
    // В закатном небе за пультом загораются окна соседних офисов.
    box(225,215,1150,574,0,gradient(219,508,'#6268cf','#ffc285','#e78095'));
    oval(1196,358,101,101,'#fff6b8');
    light(1196,358,270,264,'#ffec9a',.67);
    for(let i=0;i<10;i++){
      const x=719+(i*311+t*6)%684;
      box(x,244+i*17,122,6,3,'#ffedcd72');
    }
    for(let i=0;i<12;i++){
      const x=637+i*63,y=371+(i*113)%219;
      box(x,y,98,460,1,i%2?'#593f6d':'#78537c',3,'#4b426b');
      box(x+23,y-13,30,13,1,'#563c65');
      line('#473868',4,x+32,y-34,x+32,y);
      if(i%4===0)oval(x+32,y-34,4,4,sin(t*4)>0?coral:gold);
      for(let j=0;j<7;j++)for(let k=0;k<2;k++){
        box(x+k*24+11,y+j*28+14,16,11,1,(i+2*j+k)%4?'#362a52':gold);
      }
    }
    box(225,546,1150,250,0,gradient(546,240,'#393256','#181831'),6);
    line(lav,7,231,558,1369,558);
    for(let i=0;i<12;i++)line('#675882',4,640+67*i,560,574+84*i,790);
    const steel=gradient(230,540,'#fff1c1','#6b729b','#b0c2e0');
    box(291,238,431,538,25,shadow,6);
    box(281,231,438,536,24,steel,6);
    box(308,251,385,490,11,'#23243d',5);
    for(const x of [295,705])for(const by of [249,491,746])screw(x,by);
    // Кабина движется по неподвижной шкале. Перекрытия проходят за ней.
    crop(310,253,380,486,9,()=>{
      for(let floor=0;floor<=10;floor++){
        const by=668-102*floor+q.lift*805;
        if(by<196||by>835)continue;
        box(327,by-72,346,75,0,gradient(by-77,74,'#242543','#48537d'));
        line('#645d92',12,377,by-75,637,by,365,by);
        line('#645d92',12,635,by-75,371,by);
        line(ink,18,310,by,690,by);line('#777fab',6,310,by-6,690,by-6);
        box(321,by-59,59,39,7,'#191826',3,lav);
        txt(floor+1,350,by-37,25,white,47);
        for(const x of [649,666])box(x,by-64,11,31,3,floor%3?lav:gold);
      }
    });
    for(const x of [393,627]){
      line(ink,15,x,260,x,736);
      line('#928fbc',6,x,260,x,736);
      line('#fff0ce',2,x-3,260,x-3,736);
    }
    light(503,(high+low)/2,258,54,'#0dffa9',.64);
    box(305,high,394,low-high,4,'#00b674',3);
    for(let x=312;x<678;x+=28)line('#57ffac',11,x,low-7,x+19,high+7);
    line('#bdffe1',4,307,high+2,697,high+2);
    line('#bdffe1',4,307,low-2,697,low-2);
    if(q.mode==='go')for(let i=0;i<6;i++){
      const x=i%2?642:375,dy=(q.lift*903+i*69)%423;
      line(lav,4,x,272+dy,x,272+dy+10+q.t*9);
    }
    for(const x of [448,572]){
      line(ink,11,x,261,x,y);
      line('#9297ca',3,x-1,262,x-1,y);
      local(x,263,q.lift*17,()=>{
        oval(0,0,20,20,'#858cc4',5);oval(0,0,13,13,ink);
        for(let i=0;i<3;i++)local(0,0,i*PI/3,()=>line(gold,5,-12,0,12,0));
        oval(0,0,5,5,white,2);
      });
    }
    local(510,y,0,()=>{
      if(brake&&!done)for(const side of [-1,1])for(let i=0;i<6;i++){
        const k=(i*.34+t*3)%1;
        const x=side*(91+37*k+sin(i)*10), by=-30+94*k-17*i;
        line(i%2?gold:white,4,x,by,x+side*7,by+15);
      }
      box(-102,-132,204,134,12,gradient(-128,131,'#ffefa8','#e07335',gold),6);
      box(-80,-118,160,103,6,gradient(-119,104,'#629bd9','#cefaff'),5);
      shape('M-75 -75L-34 -115H15L-75 -28Z M-52 -19L39 -115H58L-28 -19Z','#ecffff8f');
      line(white,4,-86,-125,86,-125);
      for(const x of [-91,91]){
        line('#b46231',6,x,-100,x,-29);
        oval(x,-107,5,5,brake?coral:white,2);
      }
      oval(0,-18,44,6,'#4436694f');
      pic(0,-15,.83,{crouch:brake&&!done,win:!!done});
      box(-104,-15,208,16,4,ink,4);
      for(let i=-89;i<85;i+=22)line(gold,7,i,-3,i+9,-12);
      line(done?mint:brake?coral:white,4,-93,0,93,0);
    });
    if(guide){
      const marker=700-q.marker*337;
      for(const x of [381,638])local(x,marker,0,()=>{
        if(x>500)c.scale(-1,1);
        const pointer='M-41 -16H-8V-30L27 0L-8 30V16H-41Z';
        shape(pointer,null,12,white);shape(pointer,gold,5);
      });
    }
    box(735,279,497,459,24,shadow,6);
    box(730,268,495,458,22,steel,6);
    for(const x of [747,1207])for(const by of [285,708])screw(x,by);
    box(758,291,436,78,13,ink,5);
    halftone(1183,303,-1,'#82c4ff38',.63);
    txt('КРЫША',799,334,47,gold,300,'left');
    for(let i=0;i<3;i++){
      const lit=done||i===Math.floor(t*4)%3;
      local(1135,348-i*20,0,()=>shape('M-22 6L0 -7L22 6',null,8,lit?mint:'#585275'));
    }
    local(976,442,-.025,()=>{
      box(-216,-46,438,106,15,shadow,6);
      box(-219,-53,438,106,15,cream,14,white);
      box(-219,-53,438,106,15,gradient(-53,106,'#a1ffcb','#11d89e',mint),5);
      halftone(209,-38,-1,'#17556031',.88);
      line('#ceffe9',5,-202,-43,200,-43);
      txt(done?'Кабина точно':'Останови кабину',0,-20,33,ink,392);
      txt('в зелёной зоне',0,20,34,ink,392);
    });
    if(guide)hint('У тормоза длинный хвост.',549,455,27,976);
    else txt('Экспресс без остановок',976,546,29,ink,452);
    for(let i=0;i<17;i++)line(slate,4,849+16*i,580,843+16*i,594);
    if(brake&&!done){
      box(787,621,380,80,15,ink,4);
      box(793,626,368,68,11,gradient(626,68,ruby,'#781434'));
      txt('ТОРМОЗИМ…',977,661,36,white,338);
    }
  }
  // Все пять иллюстраций вписаны в одну рамку под шапкой дела.
  crop(237,219,1126,561,[5,5,15,15],[autoSave,captcha,dessert,undo,lift][n-1]);
  box(237,219,1126,561,[5,5,15,15],null,4,ink);
  if(done){
    const k=q.successProgress||0, x=n===5?977:800, y=n===3?688:n===4?640:664;
    for(let i=0;i<24;i++){
      const dx=(i%2?1:-1)*(131+7*(i%11)+(95+i*15)*k);
      const dy=13+560*k*k-(347+59*(i%8))*k;
      local(x+dx,y+dy,i*2.7+6*k,()=>{
        if(i%5)box(-6,-12,12,24,2,[coral,mint,gold,white,lav][i%5],2);
        else shine(0,0,18,gold);
      },.6+sin(k*PI)*.5);
    }
    local(x,y,-.057,()=>{
      const band='M-275 -54H291L268 54H-293Z';
      local(5,9,0,()=>shape(band,shadow,9));
      shape(band,null,17,white);
      shape(band,gradient(-54,108,'#92ffcf','#18cf94',mint),7);
      halftone(260,-39,-1,'#0e633136',.92);
      line('#ceffe8',5,-260,-43,273,-43);
      oval(-220,3,42,42,ink,4,white);
      line(mint,12,-241,4,-226,19,-198,-12);
      const message=['СОХРАНЕНО','ТЫ ЧЕЛОВЕК!','ДОГНАЛ!','ОТКАТИЛИ','ПРИЕХАЛИ'][n-1];
      txt(message,36,6,47,'#097365',414);
      txt(message,34,2,47,ink,414,'center',5,cream);
      glint(271,-49,23+7*sin(k*PI));
    },(n===5?.8:1)*(1+.12*sin(clamp(k*2)*PI)));
  }
};
