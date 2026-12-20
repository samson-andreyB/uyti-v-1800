// В коллекцию попадают только факты о пройденных комнатах и наградах.
// Текущая попытка, маршрут смены и повторы живут отдельно от неё.
window.makeAwards=function(g){
  'use strict';
  // В тестовой сборке свободный выбор не засчитывает прохождение.
  const openLevels=window.document?.documentElement?.hasAttribute('data-open-levels')===true;
  const key=openLevels?'uyti-v-1800.awards.test.v1':'uyti-v-1800.awards.v1';
  let saved={},storage,raw;
  try{
    raw=window.localStorage.getItem(key);
    storage=window.localStorage;
  }catch{/* Если чтение запрещено, не перезаписываем прежние награды. */}
  try{saved=JSON.parse(raw)||{};}catch{/* Повреждённая запись. */}
  const count=(n,max)=>Number.isInteger(n)&&n>=0?Math.min(n,max):0;
  const list=a=>Array.isArray(a)?a:[];
  const numbers=(a,max)=>new Set(list(a).filter(n=>Number.isInteger(n)&&n>0&&n<=max));
  const rooms=numbers(saved.rooms,36),checks=numbers(saved.checks,5),caught=numbers(saved.caught,6);
  let deaths=count(saved.deaths,100),jumps=count(saved.jumps,100),menus=count(saved.menus,3),best=count(saved.best,5);
  const card=(icon,title,description,progress)=>({id:icon,icon,title,description,progress});
  const secret=(icon,title,description,hint)=>({...card(icon,title,description),secret:true,hint});
  const departments=[
    ['lobby','Испытательный срок'],['desks','Вышел из офиса'],['kitchen','Обед по расписанию'],
    ['boardroom','Вопросов больше нет'],['servers','Доступ разрешён'],['roof','Выше только небо']
  ];
  const cleared=i=>[...rooms].filter(n=>Math.floor((n-1)/6)===i).length;
  const player=[
    card('door','Первый шаг','Выйди из любой комнаты.'),
    card('search','Частный сыщик','Найди первую пасхалку.'),
    card('jump','Карьерный рост','Прыгни 100 раз.',()=>[jumps,100]),
    card('bolt','Профсоюз','Пройди пять комнат подряд без смертей.',()=>[best,5]),
    card('skull','Любимчик начальства','Погибни 100 раз.',()=>[deaths,100]),
    card('stamp','Всё согласовано','Пройди все пять проверок между отделами.',()=>[checks.size,5]),
    ...departments.map(([icon,title],i)=>card(icon,title,
      'Пройди все комнаты с '+(6*i+1)+' по '+(6*i+6)+'.',()=>[cleared(i),6])),
    card('basket','Охотник за секретами','Найди все 12 пасхалок.',()=>[total(2),eggs.length]),
    card('home','Знаю все выходы','Пройди все 36 комнат в любом порядке.',()=>[rooms.size,36]),
    card('trophy','Смена закрыта','Пройди все комнаты и проверки за одну смену по порядку.'),
    card('crown','Незаменимый','Собери остальные 23 достижения сотрудника.',()=>[total(0)-Number(has('crown')),23]),
    secret('gamepad','Уволен до трудоустройства','Погибни в меню.','Рабочий день ещё даже не начался…'),
    secret('duck','Человек-амфибия','Проведи 30 секунд подряд на корточках.','Чем ниже сидишь, тем дольше работаешь.'),
    secret('infinity','Бессмертный','Включи бессмертие в настройках.','Загляни в привилегии начальства.'),
    secret('cup','Кофе за счёт фирмы','Выпей кофе на паузе.','Даже на перекуре есть подвох.'),
    secret('replay','Работа над ошибками','Досмотри повтор своей гибели до конца.','У каждой ошибки есть последний кадр.'),
    secret('chat','Верю на слово','Получи первую подсказку кота в комнате.','После 20 смертей в одной комнате кот пишет записку.'),
    secret('alarm','Уже бегу!','Пройди любую комнату быстрее шести секунд.','Один выход. Шесть секунд.'),
    secret('shield','По трудовому кодексу','Пройди всю смену по порядку без смертей.','Все 36 комнат и ни одной записи в досье.')
  ];
  const cat=[
    card('boss','Попался!','Поймать сотрудника в любой комнате.'),
    card('paw','Дрессировка','Поймать его четыре раза в одной комнате за один визит.'),
    card('fish','На крючке','Подловить сотрудника на проверке между отделами.'),
    card('yarn','Клубок бюрократии','Трижды уволить сотрудника в меню.',()=>[menus,3]),
    card('claws','Когти в деле','Записать в досье 25 смертей за все смены.',()=>[Math.min(25,deaths),25]),
    card('king','Хозяин здания','Поймать сотрудника в комнатах каждого отдела.',()=>[caught.size,6])
  ];
  const eggs=window.officeEggs.map(egg=>({...egg,id:'egg:'+egg.id,icon:'egg'}));
  const groups=[player,cat,eggs],byId=new Map();
  groups.forEach((group,tab)=>group.forEach(item=>byId.set(item.id,{item,tab})));
  const earned=new Set(list(saved.earned).filter(id=>byId.has(id)));
  const has=id=>earned.has(id);
  const total=tab=>groups[tab].filter(item=>has(item.id)).length;
  const pending=[];
  let crouchTicks,route,audits;
  const album={groups,has,total,unlock,begin,newAttempt,step,death,pass,audit,found,update,toast:null,
    openLevels,firstUnfinished,isOpen,cleared,onRoute:()=>route>=0,
    completed:(number,exam=false)=>exam?checks.has(number/6):rooms.has(number)};
  function save(){
    if(!storage){album.persistent=false;return;}
    try{
      // Другая вкладка могла успеть открыть новые уровни и награды.
      if(storage.getItem(key)!==raw){album.persistent=false;return;}
      const value=JSON.stringify({earned:[...earned],rooms:[...rooms],checks:[...checks],
        caught:[...caught],jumps,deaths,menus,best});
      if(value!==raw)storage.setItem(key,value);
      raw=value;
      album.persistent=true;
    }catch{album.persistent=false;}
  }
  function award(id){
    if(has(id))return;
    earned.add(id);
    pending.push(byId.get(id));
    if(id!=='crown'&&total(0)===23)award('crown');
  }
  function unlock(id){
    if(!byId.has(id)||has(id))return;
    award(id);
    save();
  }
  function found(id){
    if(!byId.has('egg:'+id)||has('egg:'+id))return;
    award('egg:'+id);
    award('search');
    if(total(2)===eggs.length)award('basket');
    save();
  }
  // В старых версиях можно было пройти произвольную комнату. Учитываем
  // только непрерывную цепочку, не стирая отдельные победы из коллекции.
  function firstUnfinished(){
    for(let n=1;n<=g.count;n++){
      if(!rooms.has(n))return {index:n-1,exam:false};
      if(n<g.count && n%6===0 && !checks.has(n/6))return {index:n,exam:true};
    }
    return null;
  }
  function isOpen(index,exam=false){
    if(!Number.isInteger(index)||index<0||index>=g.count)return false;
    if(exam&&(!index||index%6))return false;
    if(openLevels)return true;
    const next=firstUnfinished();
    return !next||index<next.index||index===next.index&&(exam||!next.exam);
  }
  function begin(index,continuous=index===0,exam=false){
    route=continuous?index:-1;
    audits=continuous?Math.floor(index/6)-Number(exam):0;
  }
  function newAttempt(){
    crouchTicks=0;
    if(g.advice)unlock('chat');
  }
  function step(){
    if(g.p.jumped&&jumps<100){
      if(++jumps===100)award('jump');
      save();
    }
    if(!g.p.crouch||!g.p.ground)crouchTicks=0;
    else if(++crouchTicks===Math.round(30/g.dt))unlock('duck');
  }
  function death(room,kind){
    deaths=Math.min(100,deaths+1);
    if(room>0){
      caught.add(Math.ceil(room/6));
      award('boss');
      if(g.tries>=4)award('paw');
      if(caught.size===6)award('king');
    }else if(room<0)award('fish');
    else{
      menus=Math.min(3,menus+1);
      award('gamepad');
      if(menus===3)award('yarn');
      if(kind==='shock')award('infinity');
      if(kind==='coffee')award('cup');
    }
    if(deaths>=25)award('claws');
    if(deaths===100)award('skull');
    save();
  }
  function audit(number){
    checks.add(number);
    if(checks.size===5)award('stamp');
    if(route===number*6&&number===audits+1)audits++;
    save();
  }
  function pass(){
    rooms.add(g.index+1);
    best=Math.max(best,Math.min(5,g.streak));
    award('door');
    if(cleared(g.theme)===6)award(departments[g.theme][0]);
    if(rooms.size===36)award('home');
    if(best===5)award('bolt');
    if(g.time<6-1e-8)award('alarm');
    // Выбор уровня начинает новый маршрут. Повтор попытки его не прерывает.
    route=route===g.index&&audits===g.theme?route+1:-1;
    if(route===36){
      award('trophy');
      if(!g.deaths)award('shield');
    }
    save();
  }
  function update(dt,menu){
    // Звон награды не должен совпасть с гибелью или перекрыть портрет говорящего кота.
    album.visible=!['levels','awards','replay','story','credits'].includes(menu.page)&&!menu.hit&&
      !(menu.page==='won'&&menu.call)&&
      !(menu.page==='game'&&(g.dead||g.pass||window.sfx?.speaking));
    if(!album.visible)return;
    if(album.toast&&(album.toast.age+=dt)>=2.5)album.toast=null;
    if(!album.toast&&pending.length){
      album.toast={...pending.shift(),age:0};
      window.sfx?.play('badge');
    }
  }
  save();
  return album;
};
