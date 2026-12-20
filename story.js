// Тот же рассказ читается по одной строке в игре и целиком в комиксе.
window.shiftStory=(()=>{
  const chapters=[
    {index:0,name:'ХОЛЛ',title:'Пять минут',line:'В 17:59 шеф запер все 36 дверей.',
      text:['В 17:59 я отнёс шефу заявление.','— Мне бы сегодня уйти в шесть.','— Тут дел на пять минут!','Он щёлкнул замком. Потом ещё 35 раз.']},
    {index:6,name:'РАБОЧИЕ МЕСТА',title:'Второй экземпляр',line:'Принтер выдал два заявления. Я подал одно.',
      text:['На первом листе стояла моя подпись.','Я потянулся за вторым.','Рыжая лапа выхватила его у меня','из-под носа.']},
    {index:12,name:'КУХНЯ',title:'Ужин на двоих',line:'Шеф упаковал два ужина. Зачем ему мой?',
      text:['В один пакет он положил тунца.','В другой — мой любимый бутерброд.','— Это на ночную смену?','Кот поспешно спрятал оба пакета.']},
    {index:18,name:'ПЕРЕГОВОРНАЯ',title:'Микрофон включён',line:'«А меня кто отпустит?» Шеф забыл про микрофон.',
      text:['Совещание закончилось. В динамике','кто-то тихонько вздохнул.','— А меня кто-нибудь отпустит домой?','Я узнал голос шефа.']},
    {index:24,name:'СЕРВЕРНАЯ',title:'Вечная смена',line:'Система отклоняла все заявления шефа.',
      text:['Я нашёл в системе его заявление.','Внизу мигала причина отказа.','«Сотрудник не может подписать','собственное заявление».']},
    {index:30,name:'КРЫША',title:'Подпись',line:'Ветер принёс тот самый второй лист.',
      text:['На листе был отпечаток рыжей лапы.','Под ним — пустая строка.','«Подпись второго сотрудника».','Я оглянулся. Мы остались вдвоём.']},
    {index:35,name:'ВЫХОД',line:'Шефу нужна была моя подпись.'}
  ];
  const endings={
    solo:{id:'solo',title:'ВНЕ СЕТИ',page:2,caption:['Я выключил телефон. А наутро узнал,','что шеф созвал совещание с собой.']},
    home:{id:'home',title:'СВОБОДА!',page:'home',caption:['Я зачеркнул «меня» и написал «нас».','В шесть мы оба были дома.']},
    perfect:{id:'perfect',title:'БЕЗ ПОТЕРЬ!',page:9,caption:['За всю смену ни одной смерти.','Шеф дал мне кубок и сам понёс его домой.']},
    cinema:{id:'cinema',title:'КИНОСЕАНС',page:3,caption:['Я нашёл все 12 секретов. Шеф нашёл пульт.','Впервые на паузу встала работа.']}
  };
  return {
    pages:chapters.filter(c=>c.text),
    chapter:index=>chapters.find(c=>c.index===index),
    ending(g,choice){
      if(choice==='cinema'&&g.awards.has('basket'))return endings.cinema;
      if(choice==='solo')return endings.solo;
      if(g.won&&g.awards.onRoute()&&!g.deaths)return endings.perfect;
      return endings.home;
    }
  };
})();

// В каждой сцене иллюстрация и наборный текст независимы. Границы кадров
// с небольшим запасом исключают цветные швы от соседнего рисунка в атласе.
window.makeStoryArt=function(c,g,ui,h,menuArt){
  'use strict';
  const {clockLabel,alarm,halftone,pic}=menuArt;
  const {local,box,oval,line,shape,txt,light,shine,gradient,cat,skull,bolt,stopwatch,ink,white,gold,mint,coral}=h;
  const {min,max,sin,cos,PI}=Math;
  const m=ui.menu,story=window.shiftStory;
  const unit=x=>max(0,min(1,x));
  const sky='#83dfff',paper='#fff4d9',night='#100c29';
  const atlas=(src,fallback)=>{
    const img=new Image();
    img.decoding='async';img.fetchPriority='low';
    if(fallback)img.onerror=()=>{img.onerror=null;img.src=fallback;};
    img.src=src;return img;
  };
  let events,chapters,home;
  let t,age;
  function spread(page,tint,final){
    box(0,0,1600,900,0,gradient(0,900,'#452980',night,'#6c4ac0'));
    light(437,336,961,826,tint,.31);
    for(let i=0;i<34;i++)local(531,473,i*PI/17,()=>shape('M174 0L1347 -52V46Z','#f4e3ff12'));
    for(let s of [-1,1])for(let i=0;i<5;i++)halftone(s===1?0:1600,i*188,s,'#0e00334f',1.45);
    if(final)for(let i=0;i<54;i++){
      const f=(i*.382+t*(.13+i%4*.025))%1;
      const x=(i*453)%1600+40*sin(4*t+i),y=-9+923*f;
      if(x>65&&x<1520&&y>65&&y<835)continue;
      local(x,y,t*4+i,()=>{
        c.scale(.66+.35*sin(i+6*t),1);
        box(-6,-11,12,22,2,[coral,gold,white,sky,mint][i%5],2);
      });
    }
    box(685,93,853,756,34,night,7);
    box(678,77,853,756,34,paper,14,white);
    box(678,77,853,756,34,null,7);
    halftone(1506,102,-1,'#e5854438',1.35);
    halftone(754,690,1,'#e5854438',1.25);
    const slide=ui.shake?(1-unit(age/.25))**3:0;
    local(406-85*slide,453,-.037-.06*slide,()=>{
      const img=page==='home'?(home??=atlas('goinghome.webp','home.png')):
        page<4?(events??=atlas('story.webp')):(chapters??=atlas('chapters.webp'));
      const cols=img===home?1:img===events?2:3;
      const cell=img===home?0:img===events?page:page-4;
      const size=img.naturalWidth/cols;
      box(-332,-331,692,692,17,night,8);
      box(-346,-346,692,692,17,white,7);
      c.save();
      box(-332,-332,664,664,8,gradient(-332,664,'#eca06e','#422261'));
      c.clip();
      if(size){
        c.drawImage(img,cell%cols*size+4,Math.floor(cell/cols)*size+4,size-8,size-8,-332,-332,664,664);
        if(ui.shake){
          const lights=page==='home'?[[221,-84],[-194,-248]]:page===1?[[194,-115],[292,-175]]:page===9?[[214,-246],[-236,-211]]:[];
          lights.forEach(([x,y],i)=>{
            const blink=max(0,cos(t*3+i*1.6))**6;
            if(blink>0){light(x,y,56,56,gold,.4*blink);shine(x,y,20*blink,white);}
          });
        }
      }else if(page===1)local(0,-6,0,()=>cat(),4);
      else{
        pic(-67,221,3.8,{win:final});
        if(page!==2)local(157,40,.12,()=>cat(),2.4);
      }
      c.restore();
      box(-332,-332,664,664,8,null,6);
      local(-205,-319,-.035,()=>{
        box(-111,-29,231,71,12,night);
        box(-114,-36,231,71,12,final?mint:gold,5);
        alarm(-77,-1,.86);
        txt(final?'18:00':'17:59',29,0,41,ink,143);
      });
      if(final){
        const label=page===9?'ИДЕАЛЬНАЯ СМЕНА':page===3?'ВСЕ 12 СЕКРЕТОВ':g.awards.onRoute()?'СМЕНА ЗАКРЫТА':'ВЫХОД НАЙДЕН';
        local(71,307,-.032,()=>{
          const band='M-224 -34H228L207 0L225 37H-230L-210 -1Z';
          local(3,8,0,()=>shape(band,night,6));
          shape(band,tint,11,white);shape(band,null,5);
          txt(label,0,1,32,ink,387);
        });
      }
    });
  }
  function heading(title,color,size){
    const pop=ui.shake?sin(PI*unit(age/.39)):0;
    local(1135,m.call?177:199,-.043,()=>{
      for(const sign of [-1,1])local(0,0,0,()=>{
        c.scale(sign,1);
        shape('M212 -14L270 -83L270 -50L328 -74L294 -8L337 62L270 38L264 81L211 42Z',mint,6);
      });
      const ribbon='M-296 -53L299 -52L282 58L-305 54Z';
      local(3,10,0,()=>shape(ribbon,night,6));
      shape(ribbon,gradient(-53,112,'#fff797','#ff982c',color),12,white);
      shape(ribbon,null,6);
      shape('M-263 -46H-189L-254 46H-284Z M191 -45H248L180 45H122Z','#fff8cf50');
      line(white,4,-285,-45,285,-44);
      c.transform(1,0,-.088,1,0,0);
      txt(title,2,6,size,'#db6d2e',546);
      txt(title,0,1,size,ink,546);
      shine(267,-48,19+7*sin(5*t),white);shine(-281,39,14,white);
    },1+.043*pop);
  }
  function book(){
    const i=m.chapter,chapter=story.pages[i];
    const color=[gold,sky,'#ffb579','#c3aeff',mint,gold][i];
    spread(i?i+3:0,color,false);
    local(1135,165,0,()=>{
      box(-302,-32,604,64,12,ink);
      txt('ГЛАВА '+(i+1)+' / 6',-281,1,28,color,191,'left');
      line('#837baa',3,-63,-17,-63,17);
      txt(chapter.name,108,0,30,white,330);
    });
    txt(chapter.title.toUpperCase(),1135,283,50,ink,647);
    line(ink,4,836,338,1435,338);
    line(color,8,840,348,977,348);
    chapter.text.forEach((s,j)=>txt(s,835,409+j*52+(j>1?21:0),33,ink,607,'left'));
    for(let j=0;j<6;j++)box(842+j*99,658,87,9,4,j===i?ink:'#d9c8b3');
  }
  function dialogue(){
    const call=m.call;
    spread(1,sky,false);
    heading('ЗВОНОК ШЕФА',gold,54);
    const bubble=(start,y,fromBoss,words)=>{
      if(call.age<start)return;
      const k=ui.shake?unit((call.age-start)/.24):1;
      const dir=fromBoss?1:-1,fill=fromBoss?white:sky;
      const w=words.length>1?480:fromBoss?242:415,hh=words.length>1?96:68;
      local(1135-dir*(258-w/2),y,0,()=>{
        const side=-dir*w/2;
        box(-w/2,-hh/2+5,w,hh,15,ink);
        box(-w/2,-hh/2,w,hh,15,fill,4.5);
        local(side,0,0,()=>{
          c.scale(dir,1);
          shape('M5 -12L-17 4L5 12',fill);
          line(ink,4.5,0,-10,-17,4,0,11);
        });
        const x=side-dir*50;
        oval(x,0,36,36,fromBoss?gold:mint,4);
        if(fromBoss)local(x,1,0,()=>cat(),.65);
        else{
          c.save();c.clip();pic(x,53,.81);c.restore();
        }
        words.forEach((s,j)=>txt(s,0,(j-(words.length-1)/2)*38,33,ink,w-35));
      },.92+.08*k+.05*sin(PI*k));
    };
    bubble(0,308,true,['Ты где?']);
    bubble(.88,397,false,['У выхода. Ты идёшь?']);
    bubble(1.82,496,true,['Без твоей подписи я тут','до утра. Отпустишь?']);
    if(!call.mark){
      if(call.age<1.82){
        const x=call.age<.88?1322:932,y=call.age<.88?397:496;
        for(let i=0;i<3;i++)oval(x+i*21,y-5*sin(t*9-i),6,6,'#675684');
      }else if(!g.awards.has('basket')&&m.buttons.some(b=>b.id==='home')){
        txt('Пасхалки для секретной сцены    '+g.awards.total(2)+' / 12',1139,784,23,'#684d51',568);
      }
      return;
    }
    const k=ui.shake?unit(call.mark/.19):1,solo=m.ending==='solo';
    local(1139,681,-.09,()=>{
      const color=solo?'#35437b':'#bd2446';
      box(-257,-61,514,122,16,null,9,color);
      box(-244,-48,488,96,10,null,3,color);
      txt(solo?'ВНЕ СЕТИ':'ОДОБРЕНО',0,1,62,color,442);
    },1+.24*(1-k)**2);
  }
  function outcome(){
    const end=story.ending(g,m.ending),tint=end.id==='solo'?sky:end.id==='cinema'?mint:gold;
    spread(end.page,tint,true);
    heading(end.title,tint,end.id==='home'?76:64);
    end.caption.forEach((s,i)=>txt(s,1135,338+47*i,32,ink,646));
    const stats=[
      ['ВРЕМЯ',clockLabel(),sky,stopwatch],
      ['СМЕРТИ',g.deaths,coral,()=>skull(0,0,white)],
      ['ЛУЧШАЯ СЕРИЯ',g.best+' / '+g.count,mint,bolt]
    ];
    stats.forEach(([label,value,color,icon],i)=>local(1132+(i-1)*222,520,0,()=>{
      box(-97,-55,202,137,16,ink,4);
      box(-101,-61,202,136,15,white,5);
      box(-98,-58,196,54,[12,12,0,0],color);
      line(ink,4,-98,-5,98,-5);
      local(-72,-32,-.1,icon,.82);
      const words=label.split(' ');
      words.forEach((word,j)=>txt(word,18,-32+(j-(words.length-1)/2)*22,words.length>1?21:23,ink,135));
      txt(value,0,36,43,ink,180);
    }));
  }
  return ()=>{
    t=ui.shake?m.clock:0;age=m.since;
    if(m.page==='story')book();
    else if(m.call)dialogue();
    else outcome();
  };
};
