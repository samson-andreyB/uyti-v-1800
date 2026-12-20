window.part1=function({g,p,dt,add,shelf,door,start,zone,on,near,use,unlock,kill,say,burst,sound,height,card,pad,mat,flag,beam,floor,grounded,hide,reveal,low,gateHit,skim,moving}) {
  const {sin,cos,abs,min,max,PI}=Math;
  const prop=(x,h,draw,label='',front=false)=>add('prop',x,h,label,{draw,front});
  const hit=(o,w,h)=>{
    skim(o,w,o.y-h,o.y);
    return near(o,w) && p.y>o.y-h && p.y-(p.crouch?59:107)<o.y;
  };
  function thud(o){
    g.flash=.14; sound('slam'); burst(o.x,o.y,22,'dust');
    if(o.type==='window'||o.type==='lift')o.brokenAt=g.clock;
    g.debris(o.x,o.y,o.type==='window'?'glass':o.type==='card'?'paper':'metal');
  }
  // След остаётся за движущимся предметом. Фаза зависит от игровых часов, в том числе в повторе.
  function trail(line,t,x,y,side,color,spacing=14){
    for(let i=-1;i<=1;i++){
      const start=x+side*(12+10*sin(29*t+i)), py=y+i*spacing;
      const end=start+side*(47+15*cos(t*22+i*3));
      line(color,6,start,py,end,py);
      line('#fffdd7',2.6,start,py,start*.3+end*.7,py);
    }
  }
  // Дежурный турникет. Сперва стопор дрожит, затем стойка срывается с места.
  function rollingGate(x,end){
    const dir=Math.sign(end-x);
    const warning=.12;
    const turn=add('gate',x);
    moving('wheels',turn);
    const wheels=prop(x,0,(c,o,t,{local,oval,line,light,ink,white,coral,gold})=>{
      for(const dx of [28,69])local(dx,-8,(o.x-x)/10,()=>{
        oval(0,0,12,12,ink);oval(0,0,8,8,'#67658c');
        line(white,3,-6,0,6,0);oval(0,0,3,3,ink);
      });
      if(o.moving){
        trail(line,t,45-dir*49,-32,-dir,gold);
        light(45-dir*48,-6,70,21,gold,.54);
      }else if(o.ready){
        light(48,-138,94,83,coral,.7);
        for(const i of [-1,0,1]){
          const end=-171-5*sin(34*t);
          line(ink,12,48+i*17,-148,48+i*28,end);
          line(coral,7,48+i*17,-148,48+i*28,end);
        }
      }
    });
    let time=0;
    turn.roll=()=>{
      if(!time)sound('alert');
      time+=dt;
      wheels.ready=time<warning;
      const travelled=min(Math.abs(end-x),max(0,time-warning)*860);
      turn.x=wheels.x=x+(wheels.ready?sin(54*time)*4:dir*travelled);
      if(wheels.moving && turn.x===end)thud(turn);
      wheels.moving=travelled>0 && turn.x!==end;
    };
    return turn;
  }

  // У премии крылья. У налога зубы.
  function bonus(x,h,label){
    const coin=prop(x,h,(c,o,t,{local,oval,shape,shine,txt,tag,line,contact,light,gradient,sheen,ink,gold,white,coral,skull})=>{
      const bob=sin(t*4), y=-71+5*bob, color=o.active?coral:gold;
      contact(0,-4,36+3*bob,7);
      light(0,-8,72,17,color,.3);
      light(0,y,117,105,color,.67+.16*bob);
      for(const side of [-1,1])local(side*28,y,.37*side*sin(t*12),()=>{
        c.scale(side,1);
        shape('M-3 -8Q19 -12 34 -27Q38 -8 25 -4Q31 5 17 7Q18 15 0 15Z',gradient(-24,40,white,'#b1ceff',white),4);
        shape('M8 -2Q21 -3 25 -5 M8 5L17 6',null,2.4,'#69609b');
      });
      local(0,y,-.09+.055*sin(t*3),()=>{
        oval(0,5,36,36,'#ce5825',5);
        oval(0,0,36,36,gradient(-36,72,'#fff6a2','#f79827',gold),4);
        for(let i=0;i<16;i++)local(0,0,i*PI/8,()=>line('#cd692c',2,-1,-31,-1,-33));
        oval(0,0,27,27,o.active?coral:gradient(-27,54,'#ec7926','#fff283','#ffb92c'),3,'#c85b25');
        shape('M-20 15Q-27 -6 -10 -21L-1 -24Q-18 -9 -20 15Z','#fff69988');
        if(!o.active)sheen(-26,-26,52,52,26,t*.46);
        if(o.active)skull(0,1,white);
        else{
          txt('₽',1,2,41,'#ffffb3');
          txt('₽',1,-1,41,ink);
        }
        shine(-26,-23,14+5*sin(7*t));shine(25,21,8);
      });
      for(let j=0;j<3;j++){
        const k=(t*.56+j*.33)%1;
        shine((j%2?1:-1)*(35+17*sin(k*PI)),y+52-97*k,9*sin(k*PI),j%2?color:white);
      }
      tag(o.label,0,-144,color);
    },label);
    coin.reaction='bonus';
    return coin;
  }
  function camera(x,h){
    const cam=prop(x,h,(c,o,t,{box,oval,line,shape,local,tag,shine,light,gradient,contact,ink,gold,coral,white,mint,dark})=>{
      const fill=o.ok?mint:o.active?coral:gold;
      const pulse=.5+.5*sin(t*(o.active?11:3));
      if(g.index===5){
        // Во время досмотра камера висит над ковриком.
        line('#393850bf',7,0,-534,0,-93);
        line('#bac3e7',2,-1,-525,-1,-94);
        box(-17,-516,34,16,5,dark,3);
        box(-11,-232,22,25,5,gradient(-232,25,'#b1bcdb','#686994'),3);
        if(o.active&&!o.ok){
          shape('M-28 -49L-115 127H115L28 -49Z',gradient(-49,176,'#ff496160','#ffcc7c19'));
          for(const d of [-1,1])local(0,0,0,()=>{
            c.scale(d,1);
            line(white,4,75,14,103,14,103,40);
            line(white,4,75,104,103,104,103,78);
          });
        }
      }else contact(0,-3,44,7);
      if(o.beam){
        light(-79,-76,126,133,coral,.43);
        shape('M-28 -78L-144 -207V39L-28 -53Z',gradient(-207,246,'#ff345258','#ff584c40','#ff0e5e9e'),3,coral);
        const y=-84+103*sin(t*6);
        line(coral,9,-143,y,-26,-68);
        line(white,4,-143,y,-26,-68);
        line('#ffdf9c',3,-142,-203,-142,-168);
        line('#ffdf9c',3,-142,36,-142,5);
        shine(-143,y,12);
      }
      if(g.index!==5)for(const d of [-1,1]){
        line(ink,9,0,-36,25*d,-3);
        line('#c4c6de',3,2*d,-32,23*d,-6);
        line(ink,6,21*d,-3,30*d,-3);
      }
      local(0,-69,o.active&&!o.ok?.04*sin(20*t):0,()=>{
        light(-7,1,110,93,fill,.28+.16*pulse);
        box(-27,-44,53,24,5,dark,5);
        box(-19,-40,36,10,2,o.flash?white:'#adc3e7');
        box(-50,-32,100,66,8,gradient(-30,56,'#9b99df','#484876'),5);
        box(-48,-26,96,23,3,gradient(-26,23,white,'#adc7e6'),3);
        for(let j=0;j<3;j++)line(ink,3,25,6+j*7,40,6+j*7);
        box(23,-20,17,12,2,fill,3);
        line(white,2,27,-16,34,-16);
        oval(-9,0,28,28,gradient(-25,50,'#bebce0',dark),4);
        oval(-9,0,22,22,ink,2); oval(-9,0,18,18,fill);
        oval(-9,0,10+3*pulse,10+3*pulse,ink);
        oval(-9,0,6,6,'#534f8b');oval(-17,-9,5,5,white);
        oval(-6,7,2,2,white);
        if(o.flash){
          light(-9,0,205,182,'#fff9b8',.97);
          local(-9,0,.7+.13*sin(t*9),()=>shine(0,0,117,white));
          shine(-9,0,98,white);
          oval(-9,0,72,72,null,3,'#ffffecb5');
        }
      });
      tag(o.label,0,-149,fill,178);
      if(o.timer>0 && !o.ok){
        box(-77,-197,154,15,7,ink);
        box(-72,-193,144*o.timer,7,4,coral);
      }
    },'ФОТО');
    cam.reaction='photo';
    return cam;
  }
  function pig(c,o,t,{line,oval,local,shape,box,tag,contact,gradient,light,white,coral,ink,gold}){
    const rush=o.x>913&&!o.stopped;
    contact(0,-4,o.stopped?94:71);
    local(0,o.stopped?-79:-104+12*sin(4*t),o.stopped?0:.05*cos(t*3),()=>{
      if(rush)trail(line,t,-105,-26,-1,coral,19);
      light(0,0,168,152,coral,.49);
      local(-82,29,sin(11*t)*.2,()=>{
        const curl='M0 0Q-63 -7 -42 -30Q-20 -41 -27 -22Q-42 -12 -54 -36';
        shape(curl,null,11,ink);shape(curl,null,4,'#ff81ad');
      });
      oval(0,0,100,75,gradient(-75,150,'#ffc1b6','#c43766','#fc7ba7'),6);
      shape('M-91 -4Q-89 49 -46 55Q-69 45 -78 -10Z','#ffada7');
      box(-38,-68,76,10,5,ink);
      line('#ffe5bd',4,-34,-54,34,-54);
      for(const k of [-1,1])local(0,0,0,()=>{
        c.scale(k,1);
        local(59,-55,.13*sin(9*t+k),()=>{
          shape('M-22 -3L19 -33Q30 -39 27 -23L16 11',coral,5);
          shape('M-5 -3L19 -23L12 1Z','#bb3163');
        });
        local(45,68,rush?.34*k*sin(t*23):0,()=>{
          box(-20,-10,40,20,6,coral,4);
          line(ink,3,1,3,0,9);
          line('#ffc5a4',3,-13,-5,9,-5);
        });
        oval(47,-18,16,19,white,4); oval(44,-16,7,9,ink);
        oval(46,-20,2,2,white);
        line(ink,7,69,-49,32,-30);
        oval(69,12,14,8,'#f4517b');
        line('#ffb8a8',3,63,12,67,9);
      });
      const bite=sin(21*t);
      local(0,33+3*bite,0,()=>{
        c.scale(1,1+.22*bite);
        oval(0,0,43,21,ink);
        oval(0,10,18,6,'#e64762');
        shape('M-32 -13L-23 4L-15 -15L-7 1L0 -16L7 1L16 -15L24 4L32 -13Z',white,2);
        shape('M-30 12L-21 1L-14 17Z M30 12L21 1L14 17Z',white,2);
      });
      local(0,-9+2*bite,0,()=>{
        oval(0,0,32,20,gradient(-20,40,'#ffb4a1',coral),4);
        oval(-10,1,5,8,ink);oval(10,1,5,8,ink);
        line('#ffe4bb',3,-11,-13,7,-13);
      });
      tag('НАЛОГ',0,-117,gold);
    });
  }

  return [
    // Холл
    ['Проходная','С каких пор у нас премию выдают раньше пропуска?',()=>{
      const coin=bonus(318,0,'ПРЕМИЯ'), a=card(594,1,'ПРОПУСК'), cam=camera(858,1);
      const turn=rollingGate(1180,807), d=door();
      moving('motor',cam);
      shelf(363,922,1);
      const focus=.1;
      let t=0,rolling=false,warned=false;
      return ()=>{
        if(on(coin,61)) return kill('Премия за выслугу лет. Крылья у монеты, а лететь тебе. Странно, да?',coin,'zap','cat-291');
        // Пока герой летит к тумбе, у кота есть время договорить до вспышки.
        if(!g.advice&&!warned&&!a.active&&!p.ground&&p.dir>0&&zone(208,365)){
          sound('voice','cat-003');warned=true;
        }
        if(use(a)){
          unlock(); cam.active=cam.beam=true; cam.label='УЛЫБКУ!'; sound('alert');
          say('У камеры слепое пятно. Там я сплю после обеда.',2.8,warned?null:'cat-003');
        }
        if(a.active){
          t+=dt;
          cam.timer=max(0,1-t/focus);
          cam.x=max(532,858-680*max(0,t-focus));
          if(!rolling)g.graze(cam,max(cam.x-143-p.x,p.x-cam.x-47,p.y-floor+92));
          if(zone(cam.x-143,cam.x+47) && p.y<floor-92){
            cam.flash=true;
            return kill('Вспышка огненная! А кто сказал, что с полки прыгают только вверх?',cam,'zap','cat-004');
          }
          if(p.x>841)rolling=true;
          if(rolling)turn.roll();
        }
        if(gateHit(turn)) return kill('Турникет пошёл на повышение. Котята тут проходят в полный рост. А ты?',turn,'slam','cat-005');
        if(on(d) && !a.active) say('У двери память на лица. Особенно на пластиковые.');
      };
    }],
    ['Близнецы','У нас два пропуска. Аванс почему-то только один.',()=>{
      const d=door(125), guest=card(521,1,'ГОСТЬ'), coin=bonus(901,1,'АВАНС');
      const staff=card(1321,2,'ШТАТ'), tax=prop(904,1,pig);
      moving('wheels',tax);
      moving('paper',guest);
      hide(tax); start(272);
      shelf(367,667,1); shelf(774,1055,1); shelf(1080,1486,2);
      let t=0;
      return ()=>{
        if(on(guest,61)){
          if(staff.active) return kill('На выходе ты опять гость. Кто это слез с тумбы и путается под ногами?',guest,'zap','death-02-01');
          return kill('Гостевой пропуск на выход в окно. Ты сюда чай пить пришёл или за авансом?',guest,'paper','death-02-02');
        }
        if(use(coin,68)){hide(coin);sound('take');sound('voice','cat-010');}
        if(use(staff)){
          if(!coin.active) return kill('Без аванса в штат? Аванс потому так и зовут, что платят его…',staff,'alert','cat-011');
          unlock(); reveal(tax); sound('alert');
          say('Налоговая уже здесь. Пока обнюхивает верхние полки.',2.8,'cat-012');
        }
        if(staff.active){
          t+=dt;
          guest.y=min(floor,height(1)+1450*t*t);
          if(guest.y===floor && !guest.dropped){guest.dropped=true;thud(guest);}
          tax.x=904+(t<.16?6*sin(55*t):min(441,(t-.16)*800));
          tax.y=min(floor,height(1)+2900*max(0,t-.77)**2);
          if(tax.y===floor && !tax.stopped){tax.stopped=true;thud(tax);}
          if(near(tax,109) && p.y<tax.y+28)
            return kill('Налоговая сожрала верхнюю часть зарплаты. Под полкой ещё есть лазейка. Пока свинья наверху.',tax,'slam','death-02-03');
        }
        if(on(d) && !staff.active) say('Гостям у нас рады. Вот и не отпускают.');
      };
    }],
    ['Добро пожаловать','Три встречи с ковром. На второй он будет сыт.',()=>{
      const a=pad(1250,1,'ПУСК'), b=pad(327,1,'ЗАМОК'), trap=mat(795,145,'ПРИВЕТ');
      moving('paper',trap);
      shelf(173,475,1); shelf(1111,1383,1);
      const sensor=beam(795,297); sensor.y-=69; hide(sensor);
      const sign=prop(795,2,(c,o,t,{box,oval,line,local,shape,tag,light,gradient,ink,white,gold,coral,dark})=>{
        shape('M-137 35H137L151 161H-151Z',gradient(35,128,'#ffb4388c','#ff493511'));
        box(-148,-49,296,87,16,gradient(-49,87,'#d7e8ff','#6c7095'),6);
        line(white,4,-128,-43,128,-43);
        for(const x of [-135,135])for(let i=0;i<4;i++)line(ink,3,x-4,-23+11*i,x+4,-23+11*i);
        for(const x of [-91,0,91])local(x,-6,0,()=>{
          oval(0,0,34,34,dark,4);
          oval(0,0,29,29,null,2,'#7779a7');
          for(let i=0;i<4;i++)local(0,0,i*PI/2+12*t,()=>{
            shape('M0 0 Q7 -37 21 -20 Q25 -6 0 0Z',white,2);
            shape('M6 -5Q15 -13 20 -19Q21 -9 6 -5Z','#93bbe9');
          });
          oval(0,0,8,8,gold,3);
          light(0,45,74,63,coral,.63);
          line(ink,9,-31,39,31,39);
          line('#fff196',4,-30,39,30,39);
        });
        tag('СУШИЛКА',0,-81,gold);
        for(let i=0;i<13;i++){
          const x=i*22-132, y=46+(t*156+i*34)%84;
          local(x,y,0,()=>shape('M0 0C11 9 -10 15 0 29',null,4,i%2?white:coral));
        }
      });hide(sign);
      const lock=prop(327,1,(c,o,t,{local,box,oval,line,shape,light,gradient,ink,white,coral})=>{
        local(0,-91+min(1,g.dead*7)*27,.08*sin(t*49),()=>{
          light(0,-23,151,134,coral,.6);
          box(-34,-89,68,95,34,null,25,ink);
          box(-34,-89,68,95,34,null,14,gradient(-89,67,white,'#8e9aca'));
          box(-69,-42,138,99,14,gradient(-42,99,'#ff8971','#ac1344',coral),6);
          line('#ffd8b5',4,-53,-34,51,-34);
          oval(0,-9,16,16,ink);shape('M-7 -4L-15 33H15L7 -4Z',ink);
          for(let k of [-1,1]){
            oval(42*k,8,9,11,white,3);
            line(ink,7,28*k,5,53*k,-13);
            oval(50*k,38,4,4,ink);
          }
        });
      },'',true);hide(lock);
      door(1490);
      const warning=.26;
      let dash=0;
      return ()=>{
        if(!a.active && on(b)){hide(b);reveal(lock);return kill('Заперся изнутри. Запереть успеешь. А что тут ещё не запущено?',b,'alert','death-03-01');}
        if(!a.active && on(trap,81))
          return kill('Ковёр-самоед. Кеды он ест. А вот их тенью давится.',trap,'paper','cat-017');
        if(use(a)){
          trap.safe=true; trap.w=303; trap.label='НОГИ ВЫТИРАТЬ';
          reveal(sensor); reveal(sign); sound('zap'); say('Теперь ковёр сыт. А сушилка охотится за ушами.');
        }
        if(a.active && !b.active && near(trap,154) && !p.crouch)
          return kill('Сушилка для ног. Я там прохожу, только усы по ворсу шуршат.',sensor,'zap','death-03-02');
        if(a.active && use(b)){
          unlock();hide(sensor);hide(sign);
          trap.w=145;trap.label='БЕЗОПАСНО';
          sound('voice','carpet');
        }
        if(b.active){
          if(!dash && p.x>=520){dash=dt;sound('alert');}
          if(dash){
            dash+=dt;
            trap.x=795+(dash<warning?6*sin(60*dash):-min(265,(dash-warning)*680));
            if(dash>=warning && !trap.live){
              trap.live=true;trap.safe=false;trap.label='ОБЕД'; sound('spring');
            }
          }
          skim(trap,81,floor-39);
          if(near(trap,81) && p.y>floor-39)
            return kill('У ковра второй обед. Сперва дрожит. Потом сам лезет под ноги.',trap,'paper','cat-020');
        }
      };
    }],
    ['Запасной выход','Как зовут выход, если смотреть с другой стороны?',()=>{
      const d=door(107), f=add('door',755,0,'ВЫХОД',{active:true});
      start(277); d.label='ВХОД';
      const a=pad(1353,2,'ЗАПАС'), b=pad(682,0,'НА СЕБЯ');hide(b);
      shelf(956,1131,1); shelf(1150,1510,2);
      const feet=prop(755,0,(c,o,t,{local,line,shape,box,contact,ink,white,coral,gold})=>{
        contact(0,-5,93);
        if(o.x>755)trail(line,t,-84,-87,-1,gold,28);
        for(const k of [-1,1]){
          const x=k*(41+36*sin(t*22)), y=-13-20*max(0,k*cos(t*22));
          line(ink,14,40*k,-45,x,y);
          local(x,y,-.24*k*sin(22*t),()=>{
            shape('M-20 1V-11Q-19 -19 -9 -16L3 -14L13 -10Q35 -9 35 1Z',coral,4);
            line(white,3,-8,-11,-10,-6);line(white,3,-1,-10,-3,-5);
            box(-20,1,56,9,4,white,4);
          });
        }
      });hide(feet);
      // Зубастая створка возвращается сложенной, на уровне ног.
      const bite=prop(1560,0,(c,o,t,{box,local,line,shape,light,gradient,ink,white,coral,gold})=>{
        light(0,-30,137,79,coral,.62);
        if(!o.waiting)trail(line,t,64,-32,1,gold);
        box(-69,-63,138,63,9,gradient(-63,63,'#c7cce3','#67638e'),5);
        box(-61,-55,122,47,5,ink);
        box(-55,-49,110,35,3,'#9b183d');
        for(let i=0;i<5;i++)local(-60+i*24,-54,0,()=>{
          const snap=sin(21*t);
          for(let s of [-1,1])local(0,s===1?0:46,0,()=>{
            c.scale(1,s*(.88+.2*snap));
            shape('M0 0L12 21L24 0Z',white,3);
            shape('M5 2L12 16L11 2Z','#bdc8ed');
          });
        });
        if(o.waiting)local(-99+6*sin(18*t),-33,0,()=>{
          light(0,0,66,54,coral,.7);
          shape('M12 -26L-13 0L12 26',null,14,ink);
          shape('M12 -26L-13 0L12 26',null,7,coral);
        });
      });hide(bite);
      moving('paws',f);
      moving('wheels',bite,d);
      const warning=.13, arrival=1.05;
      let sprint=0, slide=0;
      return ()=>{
        if(!a.active && on(f,62)) {f.bite=true;return kill('Дверь сыта. А в воздухе зелёная дверь добычу не чует.',f,'slam','cat-022');}
        if(use(a)){
          f.bite=true; f.label='ДОГОНЮ'; reveal(feet); d.label='ЗАПАС';
          sound('alert'); say('У двери выросли ноги. Хорошо, что не крылья.',2.8,'cat-023');
        }
        if(!a.active)return;
        if(!f.hidden){
          sprint+=dt;
          f.x=feet.x=755+max(0,sprint-.66)*1050;
          f.y=floor-28-11*abs(cos(22*sprint));
          if(hit(f,105,193))return kill('Выход тоже хочет уйти. С галёрки такие забеги смотреть безопаснее.',f,'slam','cat-024');
          if(f.x>1710){hide(f);hide(feet);reveal(b); sound('success');}
        }
        if(use(b,68)){
          d.label='ТЯНУТЬ'; reveal(bite);sound('alert');say('Доставка до двери? Нет, доставка двери до тебя.');
        }
        if(!b.active)return;
        slide+=dt;
        bite.waiting=slide<warning;
        bite.x=bite.waiting?1510+sin(slide*50)*7:1510-(slide-warning)*1240;
        if(hit(bite,80,62))return kill('На выходе прищемило пятки. Одной двери нужен ты. Другой хватит и пяток.',bite,'slam','death-04-01');
        if(bite.x<-125)hide(bite);
        if(d.active)return;
        d.x=107+575*min(1,(slide/arrival)**2);
        if(hit(d,86,203) && p.x<601)
          return kill('Тянул дверь на себя. «На себя» — это кто к кому в гости идёт?',d,'slam','death-04-02');
        if(slide>=arrival){d.label='ВЫХОД';unlock();}
      };
    }],
    ['Вызов лифта','Лифт у нас ходит только вниз. А что ходит вверх?',()=>{
      const a=pad(1295,0,'ВЫЗОВ'), d=door(260,2);
      shelf(78,567,2);
      const lift=add('lift',1295,0,'ЛИФТ',{hidden:true});
      const spring=prop(716,0,(c,o,t,{local,tag,line,box,shape,skull,light,gradient,contact,ink,coral,white,gold,mint})=>{
        const color=o.ready?mint:o.active?coral:gold;
        contact(0,-3,102);
        light(0,-16,132,48,color,.54+.15*sin(t*9));
        box(-87,-18,174,18,6,gradient(-18,18,'#bebce0','#55517d'),5);
        if(o.launched){
          light(0,-62,114,144,mint,.7);
          for(const d of [-1,1])for(let j=0;j<3;j++){
            const x=d*(49+19*j),y=-23-(t*450+19*j)%68;
            line(white,4,x,y,x,y-28);
          }
          line(ink,17,-32,-14,32,-30,-32,-47,32,-65,-32,-84,32,-101);
          line('#97a6db',9,-32,-14,32,-30,-32,-47,32,-65,-32,-84,32,-101);
          for(let j=0;j<3;j++)line(white,5,-27,-14-j*35,26,-29-j*35);
        }
        local(0,o.launched?-92:0,0,()=>{
          box(-74,-28,148,19,4,gradient(-28,19,white,color,color),4);
          for(let x=-62;x<64;x+=27)line(ink,8,x,-23,x+8,-14);
        });
        tag(o.label,0,-84-(o.launched?92:0),color);
        if(o.active){
          box(-69,-33,138,31,9,ink);
          local(0,-21,-.19*sin(t*22),()=>skull(0,0,coral),1.25);
        }
        if(o.ready && !o.launched)local(0,-160+6*sin(6*t),0,()=>shape('M-18 17H18V-8H36L0 -47L-36 -8H-18Z',mint,4));
      },'ЭТАЖ 0');
      prop(1000,0,(c,o,t,{box,tag,ink,gold})=>{
        box(-64,-14,128,14,4,gold,3);tag('ЭТАЖ 1',0,-45,gold);
      });
      const wave=prop(1200,0,(c,o,t,{local,shape,line,shine,light,gradient,coral,white,gold})=>{
        // Высота молний повторяет опасную зону каждого разряда.
        c.scale(o.back ? -1 : 1, o.back ? .9 : .69);
        light(65,-37,158,92,coral,.8);
        light(58,-5,125,24,gold,.75);
        for(let j=0;j<4;j++){
          const k=(t*4+.27*j)%1;
          local(93+k*84,-12-j*15,0,()=>{
            c.globalAlpha=1-k;
            shape('M-12 0L3 -6L1 -1L31 -5L-2 6L1 0Z',j%2?white:gold,1.5);
          });
        }
        for(let i=2;i>=0;i--)local(i*22,-4,0,()=>{
          c.scale(1,1-i*.1+.05*sin(25*t+i));
          shape('M0 0L37 -41L19 -41L61 -90L55 -53L80 -53L48 0Z',
            gradient(-87,84,i?white:gold,i?'#ff8c17':'#d91c53',i?gold:coral),4);
          shape('M13 -7L48 -48H33L53 -70L48 -48H62L20 -7Z',white);
          if(!i)shine(24,-20,12+5*sin(t*24),white);
        });
        line(white,4,8,-4,98,-4);
      });hide(wave);
      moving('heavy',lift);
      moving('electric',wave);
      let t=0,rebound=0;
      return ()=>{
        if(!spring.ready && on(spring,76)){
          spring.label='ЭТАЖ −1';
          return kill('Нулевой этаж оказался уровнем твоего допуска. Пружина спит. От грохота лифта обычно просыпается.',spring,'zap','death-05-01');
        }
        if(use(a)){reveal(lift);sound('alert');say('Лифт всегда приходит точно на кнопку. Всей кабиной.',2.8,'cat-030');}
        if(!a.active)return;
        t+=dt;
        if(!lift.active){
          // Разворот на краю кнопки. Прыжок на бегу, как только вышел из-под кабины.
          lift.y=min(floor,128+1680*t*t);
          if(hit(lift,139,356))return kill('Лифт доставил тебя на этаж ниже. Я зову лифт кончиком хвоста. И тот еле успеваю убрать.',lift,'slam','death-05-02');
          if(lift.y===floor){thud(lift);lift.active=true;reveal(wave);}
        }
        if(lift.active && !spring.ready){
          if(!rebound){
            wave.x-=dt*840;
            skim(wave,65,floor-61,Infinity,wave.x+55);
            if(abs(p.x-wave.x-55)<65 && p.y>floor-61)
              return kill('Ударная волна. Как лифт грохнет, пол так и кусает за пятки.',wave,'zap','death-05-03');
            if(wave.x<=699){
              rebound=dt;hide(wave);spring.active=true;sound('alert');
            }
          }else{
            rebound+=dt;
            if(rebound<.08)return;
            if(!wave.back){
              wave.back=true;wave.y=floor-76;wave.x=780;
              reveal(wave);sound('zap');
            }
            wave.x+=dt*920;
            skim(wave,65,floor-160,wave.y,wave.x-55);
            if(abs(p.x-wave.x+55)<65 && p.y>floor-160 && p.y-(p.crouch?59:107)<wave.y)
              return kill('Обратный разряд! Туда за пятками, обратно за ушами.',wave,'zap','cat-033');
            if(wave.x>1500){
              hide(wave);spring.active=false;spring.ready=true;spring.label='ПОДЪЁМ';sound('success');
            }
          }
        }
        if(spring.ready && on(spring,65)){
          spring.launched=true; sound('spring'); unlock();
          p.ground=false;p.vy=-1150;burst(spring.x,floor-50,16);
          say('Вот и мой этаж. Узнаёшь дверь?',2.8,'cat-034');
        }
        if(p.y<floor-150)spring.launched=false;
      };
    }],
    ['Досмотр','По пути туда считают уши. На обратном пути — лапы.',()=>{
      const a=card(1336,1), turn=rollingGate(718,1192); door(130);
      start(274); shelf(1166,1510,1);
      const cam=camera(992,1), matPhoto=mat(992,238,'ФОТОЗОНА');
      const scan=beam(718,159);hide(scan); hide(a);
      const photoStart=915, exposure=.54;
      let t=0,rolling=false;
      return ()=>{
        if(!a.active && near(turn,77) && !p.crouch)
          return kill('На досмотре заметили лишнюю голову. Мышь прошла без досмотра. Её за планкой не видно.',turn,'slam','cat-036');
        if(p.x>photoStart && !cam.ok){
          if(t===0){sound('alert');cam.active=true;cam.label='СНИМАЮ';}
          t+=dt;
          cam.timer=min(1,t/exposure);
          if(t>=exposure){
            cam.flash=true;
            if(!on(matPhoto,122)||p.crouch||p.dir)
              return kill('Фото смазано. Лучше всех вышел торшер. Стоит как вкопанный.',cam,'zap','cat-037');
            burst(cam.x,cam.y-65);sound('success');cam.label='ГОТОВО';cam.ok=true;
            reveal(a);matPhoto.safe=true;say('На снимке уши есть. Теперь им подавай отпечатки лап.',2.8,'cat-215');
          }
        }
        if(t && !cam.ok && p.x<=photoStart) return kill('Сбежал со съёмки. И кого я теперь до вспышки уговариваю улыбаться?',cam,'alert','death-06-01');
        if(cam.ok && (t+=dt)>exposure+.28)cam.flash=false;
        if(use(a)){unlock();reveal(scan);sound('zap');}
        if(a.active){
          if(p.x<1130)rolling=true;
          if(rolling)turn.roll();
          scan.x=turn.x;
          if(near(turn,78) && p.y>floor-94)
            return kill('Отпечатки пяток сняты вместе с пятками. Досмотр с пристрастием. Даже пол теперь сканируют.',turn,'zap','death-06-02');
        }
      };
    }],
    // Рабочие места
    ['Очередь печати','Листов два. А свист бумаги я слышал трижды.',()=>{
      const a=pad(1260,0,'ПЕЧАТЬ'), printer=add('printer',323,1), d=door(1483);
      shelf(162,738,1);
      const real=card(527,1,'ОРИГИНАЛ'), copy=card(651,0,'ЛИСТ');
      const release=[0,.65,1.66], reverseDelay=.12, pageSpeed=1260;
      const pages=release.map((_,i)=>prop(396,0,(c,o,t,{local,box,line,shape,txt,light,gradient,ink,white,coral,blue})=>{
        const color=i===1?coral:blue;
        if(i===2)c.scale(-1,1);
        light(-20,-20,127,58,color,.61);
        trail(line,t,-55,-20,-1,color,12);
        local(0,-20,.08*sin(41*t),()=>{
          box(-55,-15,96,39,3,'#939ace',3);
          box(-49,-21,99,42,3,gradient(-21,42,white,'#cbdfff',white),4);
          line(color,4,-42,-14,43,-14);
          shape('M-49 5L-34 21H-49Z',color,2);
          shape('M49 -18L75 0L49 18Z',color,3);
          line(white,2,54,-10,64,-3);
          if(i===2)c.scale(-1,1);
          txt(['1 / 2','2 / 2','ОБОРОТ'][i],0,3,i===2?18:24,ink,86);
        });
      }));
      for(const o of [real,copy,...pages])hide(o);
      moving('paper',...pages);
      let t=0;
      return ()=>{
        if(real.active){
          if(on(a,63))kill('Повторная печать. Кнопка «Ещё?» принимает заказы даже от ботинок.',a,'paper','death-07-01');
          return;
        }
        if(use(a)){
          printer.active=true; printer.label='ЛИСТ 1'; sound('paper');reveal(pages[0]);
          say('Первый лист — портрет. Второй — следы лап.',2.8,'cat-043');
        }
        if(!a.active)return;
        if(!printer.ready){
          t+=dt;
          for(let i=0;i<pages.length;i++){
            const o=pages[i], life=t-release[i];
            if(life<0 || o.spent)continue;
            if(o.hidden){
              reveal(o);sound(i===2?'alert':'paper');
              printer.label=i===2?'ОБОРОТ':'ЛИСТ 2';
            }
            if(i===2){
              o.x=1544-max(0,life-reverseDelay)*pageSpeed;
              o.y=floor-76;
              if(life<reverseDelay)continue;
            }else{
              o.x=396+life*pageSpeed;
              o.y=floor-(i?7:75)-max(0,1-life*3)*(i?168:98);
            }
            if(hit(o,68,39)){
              const reason=['Уши попали в лоток ручной подачи. Будь я на ус повыше, и мне бы уши подровняло.',
                'Подшили ботинки ко второму экземпляру. Второй лист стелется ковриком. Коврики помнишь?',
                'Получил с обратной стороны. На обороте опять портрет. Уши в кадр не влезли.'][i];
              return kill(reason,o,'paper',['death-07-02','death-07-03','death-07-04'][i]);
            }
            if(o.x>1680 || o.x<-100){hide(o);o.spent=true;}
          }
          if(pages[2].spent){
            printer.active=false; printer.ready=true;printer.label='ГОТОВО';
            reveal(real);reveal(copy);sound('success');say('Оригинал далеко от принтера не уходит.',2.8,'cat-047');
          }
        }
        if(on(copy,60)){
          copy.label='КОПИЯ';burst(copy.x,copy.y-60,18,'red');
          return kill('На полу копия. Настоящие документы я с пола не подбираю.',copy,'paper','death-07-05');
        }
        if(use(real)){
          unlock();a.active=false;a.red=true;a.label='ЕЩЁ?';hide(copy);
          say('Когда принтер просит добавки, он имеет в виду тебя.',2.8,'cat-049');
        }
      };
    }],
    ['Зона тишины','На мягких лапах я и мимо спящего шефа пройду.',()=>{
      const a=card(1320,1,'ДЕЛО'), d=door(106);
      start(257); shelf(1124,1503,1);
      const rug=mat(720,460,'ТИШИНА'), mute=pad(1320,0,'ОТБОЙ');
      hide(mute);
      const boss=prop(720,1,(c,o,t,{local,oval,box,line,tag,shape,cat,light,contact,white,ink,coral,mint,gold})=>{
        const color=o.loud?mint:o.active?coral:gold;
        contact(0,-5,83);
        if(o.active)light(0,-59,146,132,color,.4+.23*(o.meter||0));
        local(-45,-8,.15*sin(t*4),()=>{
          const tail='M0 0Q-48 5 -51 -22Q-53 -49 -66 -37';
          shape(tail,null,21,ink);shape(tail,null,13,'#ff912a');
          line('#b1401a',5,-38,-2,-33,-12);line('#b1401a',5,-55,-22,-46,-26);
        });
        local(0,-69+(o.loud?6*sin(34*t):4*sin(t*4)),o.loud?-.21:.06,()=>{
          cat(o.active);
          if(!o.active){
            for(let k of [-1,1]){
              oval(k*16,-1,12,10,'#ffb93d');
              line(ink,3,k*10,-1,k*16,2,k*22,-1);
            }
            for(let i=0;i<2;i++){
              const k=(t*.53+i*.5)%1;
              local(46+24*k,-6-48*k,.13*sin(t*4+i),()=>{
                c.globalAlpha=sin(PI*k);
                shape('M-7 -7H7L-7 7H7',null,7,ink);
                shape('M-7 -7H7L-7 7H7',null,3,white);
              },.45+.6*k);
            }
          }
          if(o.loud){
            oval(0,21,12,10,ink);
            oval(0,25,7,3,coral);
          }
        },1.5);
        for(const x of [-47,47]){
          oval(x,-10,19,11,'#ffb13c',4);
          line(ink,2,x-4,-9,x-5,-2);line(ink,2,x+4,-9,x+5,-2);
        }
        if(o.loud){
          for(let i=0;i<6;i++)local(12,-36,-.47+i*.18,()=>{
            const k=(t*2.9+i*.27)%1;
            local(33+148*k,0,0,()=>{
              c.globalAlpha=1-k*k;
              shape('M-24 0Q7 -18 9 0Q7 17 -24 0Z','#72dffe',3);
              line(white,2,-7,-3,1,-4);
            },.6+.5*k);
          });
          for(const d of [-1,1])local(0,-79,0,()=>{
            c.scale(d,1);
            shape('M74 -13L100 -34M76 4L111 1',null,7,white);
          });
        }
        tag(o.label,0,-175,color);
        if(mute.active && o.meter>0){
          box(-96,-224,192,15,7,ink);
          box(-92,-221,184*o.meter,9,4,o.loud?mint:coral);
        }
      },'ХР-Р-Р');
      shelf(617,823,1);
      const inhale=1.16, sneeze=.86, pause=.34;
      const quiet=inhale+sneeze, second=quiet+pause, end=second+sneeze;
      let t=0;
      return ()=>{
        if(!a.active && zone(490,950) && (p.jumped || p.landed || p.dir && p.ground && !p.crouch))
          return kill('По тихому ковру пробежал маленький слон. Когда крадусь, животом почти касаюсь ворса.',boss,'alert','death-08-01');
        if(use(a)){
          reveal(mute);mute.red=true;sound('alert');boss.label='М-М?';
          say('Будильник живёт в папке. Выключатель у соседей снизу.',2.8,g.alternate('cat-052','cat-311'));
        }
        if(!a.active)return;
        t+=dt;
        if(!mute.active){
          if(t>.5)return kill('Зазвонила папка! Отбой прямо под носом. Только полка между вами.',mute,'alert','death-08-02');
          if(use(mute,71)){
            unlock(); t=0; boss.active=true; say('Шеф слышит каждый шаг. Кроме тех, что… апчхи!',2.8,'cat-054');
          }
          return;
        }
        // Два коротких чиха. Между ними приходится замереть на ковре.
        const loud=t>=inhale && (t<quiet || t>=second && t<end);
        if(loud!==!!boss.loud){
          if(loud)burst(boss.x,boss.y-42,14,'dust');
          sound(loud?'sneeze':'alert');
        }
        boss.loud=rug.safe=loud;
        boss.meter=t<inhale?t/inhale:t<quiet?(quiet-t)/sneeze:
          t<second?(t-quiet)/pause:max(0,(end-t)/sneeze);
        boss.label=t>=end?'ВИЖУ!':loud?'АПЧХИ!!!':'А-А-А…';rug.label=loud?'НЕ СЛЫШНО':'ТИШИНА';
        if(t>=end&&t-dt<end&&p.x<490)sound('voice','cat-313');
        if(t>=end && p.x>=490)return kill('Шеф проснулся. Третьего «апчхи» я от него ещё ни разу не слышал.',boss,'alert','death-08-03');
        if(zone(490,950)){
          if(p.crouch) return kill('Прижал папку к коленям. Во весь рост ты тише. Папка хоть не мнётся.',boss,'paper','death-08-04');
          if(!loud && (p.dir || !p.ground || p.landed))
            return kill('На вдохе шеф слышит всё. Между двумя чихами я даже хвостом не шевелю.',boss,'alert','death-08-05');
        }
      };
    }],
    ['Озеленение','У лейки нос длинный. У фикуса зубы длиннее.',()=>{
      const plant=add('plant',845), water=pad(1362,0,'ПОЛИТЬ'); door(118);
      start(270);shelf(399,692,1);const top=shelf(729,968,2);shelf(1004,1226,1);
      const shelfLife=.36;
      const crack=prop(848,2,(c,o,t,{box,line,light,ink,coral,gold})=>{
        const k=max(0,1-o.age/shelfLife);
        light(0,7,168,60,coral,.7-.45*k);
        box(-114,3,229,14,4,ink);
        box(-111,6,223*k,8,3,coral);
        for(const x of [-84,-25,54,92]){
          line(ink,8,x,-3,x+9,13,x,18,x+7,27);
          line(gold,4,x,-3,x+9,13,x,18,x+7,27);
          const dy=(t*147+x+98)%54;
          box(x,28+dy,6,6,1,gold,2);
        }
      });hide(crack);
      const can=prop(543,1,(c,o,t,{local,line,box,oval,tag,shape,light,gradient,contact,shine,white,blue,gold})=>{
        contact(0,-6,57);
        local(0,-69+4*sin(4*t),-.08+.09*sin(t*2),()=>{
          light(0,-3,120,112,'#74f6ff',.51);
          const k=(t*.84)%1;
          local(78+19*k,-25+76*k*k,.1,()=>{
            shape('M0 -10Q-13 6 0 7Q13 6 0 -10Z','#5fe2ff',2.4);
            oval(-2,1,1.8,2,white);
          },sin(PI*k));
          oval(-25,0,34,26,null,10); oval(-25,0,34,26,null,4,'#82c4ff');
          shape('M13 1L58 -31L69 -26L30 26Z',blue,4);
          line('#80eaff',4,31,-5,55,-23);
          shape('M54 -32L55 -48L81 -31L68 -24Z',gold,4);
          box(-34,-26,69,62,11,gradient(-22,57,'#66cfff','#3937ba',blue),4);
          box(-39,-30,79,12,4,'#8beeff',4);
          line('#c4faff',3,-25,-7,-25,20);
          shape('M0 -12Q-22 12 0 24Q22 12 0 -12Z',white,3);
          shine(-29,-25,10+6*cos(5*t));
          shine(64,-38,8+4*sin(5*t));
        });
        tag('ЛЕЙКА',0,-169,gold);
      });
      const bee=prop(839,0,(c,o,t,{local,oval,shape,line,light,gradient,ink,white,coral,gold})=>{
        local(0,-45+7*sin(19*t),.1*sin(17*t),()=>{
          light(0,-25,111,113,gold,.46);
          if(o.x<839)trail(line,t,79,0,1,gold,18);
          local(17,-29,.42+.45*sin(45*t),()=>{
            oval(10,-23,18,37,'#defaff',4);
            oval(-18,-28,20,37,'#c7efff',4);
            line(white,5,-28,-48,-30,-30);
            line('#7bc1db',3,-17,-10,-20,-39,-11,-53);
            line(white,4,17,-49,19,-28);
          });
          for(const x of [-41,-11]){
            const d=sin(t*16+x)*5;
            line(ink,4,x,-27,x-4+d,-45,x-13+d,-52);
            oval(x-13+d,-52,5,5,ink);
          }
          shape('M43 -13L87 -6L40 10Z',white,4);
          oval(0,0,61,44,gradient(-43,86,'#fff797','#fa8129',gold),5);
          shape('M12 -43Q-1 0 12 43L25 40Q10 0 25 -40Z M39 -34Q32 0 39 34Q56 25 61 0Q55 -22 39 -34',ink);
          line('#ffe69f',4,8,-35,26,-32,41,-24);
          oval(-42,-6,16,19,white,4);oval(-11,-5,16,19,white,4);
          oval(-46,-5,6,9,ink);oval(-16,-4,6,9,ink);
          oval(-48,-9,2,2,white);oval(-18,-8,2,2,white);
          line(ink,7,-57,-35,-27,-21,0,-37);
          oval(-28,22,15,9,ink);oval(-29,24,10,5,coral);
        });
      });hide(bee);bee.y=floor-78;
      moving('buzz',bee);
      const feed=pad(552,1,'УДОБРИТЬ');hide(feed);
      const offspring=prop(552,1,(c,o,t,{local})=>{
        local(0,0,.1*sin(24*t),()=>window.drawProp(c,'plant',t,true),.35+min(g.dead*5,1.14));
      },'',true);hide(offspring);
      let t=0;
      return ()=>{
        if(use(can,66)){
          hide(can); sound('alert');reveal(bee); p.carry=true;
          say('Пчела на запах воды летит. Прямо к лейке.');
        }
        if(can.active && !bee.hidden){
          t+=dt;bee.x=839-max(0,t-.16)*890;
          if(hit(bee,75,124))return kill('Тебя опылили. Под тумбой ни цветочка. Чего там делать пчеле?',bee,'alert','cat-060');
          if(bee.x<-97)hide(bee);
        }
        if(use(water)){
          if(!can.active)return kill('Полив без лейки. Кто тут с ручкой, с носом и с водой внутри?',plant,'slam','death-09-01');
          unlock();plant.active=true;reveal(feed);sound('spring');p.carry=false;
          say('После полива даже верхняя полка размокла.',2.8,'cat-062');
        }
        if(water.active){
          if(top.hidden){
            crack.age+=dt;
            if(crack.age>2.7){reveal(top);sound('success');burst(crack.x,crack.y,8);}
          }else if(crack.hidden && on(crack,132)){
            reveal(crack);crack.age=0;sound('alert');
          }
          if(!crack.hidden){
            crack.age+=dt;
            if(crack.age>=shelfLife){
              hide(crack);hide(top);thud(crack);
            }
          }
          if(near(plant,122) && p.y>floor-222)
            return kill('Плотоядный фикус. Над кроной есть мостик. Правда, на один скрип.',plant,'slam','death-09-02');
        }
        if(on(feed,61)){hide(feed);reveal(offspring);return kill('Удобрение принято. В списке удобрений я видел твою фамилию.',feed,'paper','cat-064');}
      };
    }],
    ['Горячее кресло','Кресло служебное. Даже у меня на него права есть.',()=>{
      start(268);door(153,1);shelf(42,390,1);
      const key=card(1083,0,'ПРАВА');
      const fence=prop(889,0,(c,o,t,{box,line,oval,tag,gradient,light,ink,gold,white,coral})=>{
        for(let x of [-75,75]){
          line(ink,9,x,-291,x,-161);line(white,3,x,-291,x,-161);
          box(x-9,-281,18,26,4,'#8988ab',4);
        }
        box(-95,-301,190,20,6,gradient(-301,20,'#d7e4ff','#7979a7'),5);
        for(let x of [-75,75]){
          const lit=x*sin(t*8)>0;
          if(lit)light(x,-290,54,46,coral,.7);
          oval(x,-291,7,7,lit?coral:ink,3);
          oval(x-2,-294,2,2,white);
        }
        light(0,-153,144,63,o.active?coral:gold,.34);
        box(-103,-178,206,45,9,gradient(-178,45,'#fffa8a','#f79723',o.active?coral:gold),5);
        for(let x=-93;x<82;x+=30)line(ink,13,x,-144,x+13,-167);
        line('#fffddba8',4,-93,-171,93,-171);
        tag('ГАБАРИТ',0,-225,white);
      });
      const chair=prop(1390,0,(c,o,t,{local,line,tag,shape,contact,light,gold,white})=>{
        contact(0,-4,68);
        if(o.active && !o.crash){
          trail(line,t,61,-77,1,gold,19);
          light(64,-34,94,58,gold,.61);
          local(36,-44,0,()=>{
            c.scale(.81+.15*sin(t*35),1);
            shape('M0 -9Q20 -18 66 -19L47 -8L97 0L45 8L61 13Q26 18 0 11Z','#ff8235',3);
            shape('M0 -8L44 -11L31 -4L74 0L12 8L0 6Z',gold);
            line(white,5,1,1,40,1);
          });
        }else if(!o.active){
          light(0,-62,109,117,gold,.3+.11*sin(t*4));
        }
        local(0,0,o.crash?-.57:0,()=>window.drawProp(c,'chair',t));
        if(!o.active)tag('ТАКСИ',0,-166,gold);
      });
      const wires=prop(388,0,(c,o,t,{box,line,shape,local,light,gradient,ink,coral,white,gold})=>{
        box(0,-19,1220,20,4,gradient(-19,20,'#ff8065','#b62960'),4);
        for(let i=0;i<21;i++)local(i*59,-9,-.08*sin(t*27+i),()=>{
          line(ink,6,0,-4,12,2,23,-4,34,2,46,-4);
          const k=(t*2+i*.25)%1;
          if(k<.48){
            light(23,-14,81,69,coral,.75*sin(k*PI/.48));
            c.scale(1,.25+.75*sin(k*PI/.48));
            shape('M0 -5L22 -37L7 -31L36 -60L23 -43L35 -46L10 -5Z',gold,3);
            line(white,3,21,-24,34,-35,31,-23,48,-31,58,-16);
          }
        });
      });hide(wires);
      const stop=mat(548,156,'СТОП');stop.safe=true;
      moving('wheels',chair);
      moving('fly',fence);
      let ride=0, t=0;
      return ()=>{
        if(use(key))say('У кресла нет дверей. Как я в него попадаю?',2.8,'cat-012');
        if(!ride){
          if(!near(chair,74))return;
          if(p.y>floor-61 && p.y<floor-22 && p.vy>0 && key.active){
            ride=1;chair.active=true;reveal(wires);sound('spring');
            burst(chair.x,chair.y-65,16);say('Под той балкой я однажды оставил оба уха.',2.8,'cat-067');
          }else if(p.y>floor-31)
            return kill(key.active?'Подвезли лицом по полу. Удобнее всего приземляться на мягкое.':'Вождение без прав. У этой мебели есть колёса. И своя автошкола.',chair,'slam',key.active?'death-10-01':'cat-069');
          else return;
        }
        t+=dt;
        const rideTime=max(0,t-.09);
        chair.x=max(400,1390-rideTime*(490+98*rideTime));
        fence.x=889+91*sin(rideTime*3.4);
        if(ride===1){
          if(p.jumped||p.drop)ride=2;
          else Object.assign(p,{x:chair.x-7,y:floor-61,vy:0,face:-1,run:0,ground:true});
        }
        if(near(fence,109) && !p.crouch && p.y<floor-30)
          return kill('Кресло вписалось в габарит. Я для таких поездок сворачиваюсь клубком.',fence,'slam','death-10-02');
        if(grounded())return kill('На полу 220 вольт и ни одной остановки. От «Стопа» до полки — один кошачий прыжок.',wires,'zap','death-10-03');
        if(chair.x<=400 && !chair.crash){
          chair.crash=true;thud(chair);
          if(ride===1)return kill('Автопилот паркуется до характерного хруста. «Стоп» — моя остановка. Кресло едет дальше.',chair,'slam','death-10-04');
          unlock();
        }
      };
    }],
    ['Свернуть всё','Мышь тут охотится на меня. И всегда бьёт дважды.',()=>{
      const a=pad(1350,2,'СВЕРНУТЬ');door(143,1);
      start(340);shelf(37,262,1);shelf(805,1046,1);shelf(1085,1510,2);
      const popup=add('window',651,0,'НЕ ОТВЕЧАЕТ',{hidden:true});
      moving('heavy',popup);
      const cross=pad(965,1,'×');cross.red=true;hide(cross);
      const cursor=prop(1350,2,(c,o,t,{local,line,shape,oval,light,gradient,ink,blue,white,coral})=>{
        const y=-73, r=o.lock?70:82+5*sin(t*21), color=o.lock?coral:blue;
        if(o.lock)light(0,y,117,117,coral,.38+.1*cos(t*13));
        oval(0,y,r,r,color+'22',9,ink);
        oval(0,y,r,r,null,5,color);
        for(let j=0;j<4;j++)local(0,y,j*PI/2+(o.lock?0:t*1.6),()=>{
          line(ink,10,r-10,0,r+11,0);
          line(color,5,r-10,0,r+11,0);
          line(white,2,r-9,-10,r-10,-13);
        });
        if(o.lock){
          for(let py=96;py<o.raise;py+=14)line(coral,4,0,y-py,0,y-py-5);
          oval(0,y,6,6,coral,3,white);
        }
        local(0,y-o.raise,-.18,()=>{
          const path='M0 0L2 89L23 71L41 108L64 98L45 60L77 59Z';
          local(7,8,0,()=>shape(path,'#19182c7a'));
          shape(path,white,6);
          shape('M7 17L9 70L24 58L43 99L55 95L35 53L59 53Z',
            gradient(17,82,o.lock?'#ff8e72':'#86f9ff',o.lock?'#bd1b58':'#512ebf',color));
          line(white,3,13,31,14,54);
        });
      },'',true);hide(cursor);
      const firstClick=.78, secondClick=.6, closeAt=firstClick+secondClick, slide=.22;
      let t=0;
      return ()=>{
        if(use(a)){
          reveal(popup);sound('alert');reveal(cursor);
          say('Пока круг синий, он ходит за мной как хвост.',2.8,'cat-074');
        }
        if(!a.active)return;
        t+=dt;
        if(!popup.hidden){
          popup.y=min(floor,271+t*t*1140)+324*max(0,(t-closeAt+slide)/slide)**2;
          if(hit(popup,277,294))return kill('Убит тяжёлым приложением. Окно само свернётся. Ему бы пару щелчков.',popup,'slam','death-11-01');
          if(!popup.active && popup.y===floor){thud(popup);popup.active=true;}
          if(t>=closeAt){
            hide(popup);reveal(cross); sound('paper');unlock();
            say('Всё уже закрыто. Кого ещё можно закрыть крестиком?',2.8,'cat-076');
          }
        }
        if(!cursor.hidden){
          const age=cursor.second?t-firstClick:t, lock=cursor.second?.26:.36, click=cursor.second?secondClick:firstClick;
          if(age<lock){cursor.x=p.x;cursor.y=p.y;}
          else if(!cursor.lock){cursor.lock=true;sound('alert');}
          cursor.raise=max(0,157*(1-(age/click)**4));
          if(age>=click){
            sound('click');burst(cursor.x,cursor.y-73);
            if(near(cursor,78) && abs(p.y-cursor.y)<104)
              return kill('Курсор выбрал сотрудника. Красный круг уже помнит, где ты был. А где ты будешь?',cursor,'zap','death-11-02');
            if(cursor.second)hide(cursor);
            else {
              cursor.second=true;cursor.lock=false;cursor.raise=157;
              cursor.x=p.x;cursor.y=p.y;
            }
          }
        }
        if(on(cross,70))return kill('Крестик закрыл тебя. С пола до крестика даже лапой не дотянуться.',cross,'paper','cat-078');
      };
    }],
    ['Дублёр','На двоих один оклад. Кто кого теперь уволит?',()=>{
      start(273);door(125);
      shelf(350,625,1);shelf(670,930,2);shelf(975,1250,1);
      const a=pad(1340,0,'КОПИЯ'), left=pad(498,1,'УДАЛИТЬ'), right=pad(1102,1,'УДАЛИТЬ');
      const merge=pad(800,2,'СЛИТЬ');
      left.red=right.red=true;
      const clone=prop(275,0,(c,o,t,{local,line,tag,light,contact,ink,coral,white})=>{
        const charging=o.phase>0;
        const air=o.phase===3&&o.y<floor;
        const face=charging?(o.phase===2?-1:1):-p.face;
        if(!air&&(charging||p.ground))contact(0,-4,55);
        light(0,-55,107,117,charging?coral:'#69fbff',.64);
        local(0,0,0,()=>{
          c.scale(face,1);
          if(charging){
            trail(line,t,-42,-58,-1,coral,28);
            for(let i=0;i<3;i++){
              const k=(i*.39+t*4)%1,x=-51-k*73,y=-14-i*33;
              line('#f8246385',7,x,y,x-13,y);
            }
          }
          c.globalAlpha=charging?1:.77+.09*cos(t*9);
          window.drawHero(c,charging?{time:t,run:1,air,theme:g.theme}:{...p,time:t,theme:g.theme,air:!p.ground});
          c.globalAlpha=1;
          if(charging){
            light(21,-70,67,16,coral,.83);
            line(ink,9,-1,-71,40,-65);
            line(coral,5,-2,-71,41,-65);
            line(white,2,11,-69,25,-67);
          }else{
            const y=-(t*88)%(p.crouch?57:112);
            line('#a0fffbcc',3,-43,y,40,y);
            line('#54d1ef77',2,-31,y+4,51,y+4);
          }
        });
        tag(o.label,0,charging?-157:p.crouch?-111:-153,coral);
      },'КОПИЯ');
      const versus=prop(800,3,(c,o,t,{local,box,txt,line,sheen,gradient,light,shine,ink,coral,gold,white,mint})=>{
        // На третьем заходе дублёр пролетает через центр табло.
        const side=clone.phase===3&&!o.done;
        local(side?540:0,side?-78:-34,-.03,()=>{
          const fill=o.done?mint:coral;
          light(0,0,292,71,fill,.42);
          for(const d of [-1,1])for(let i=0;i<3;i++){
            const x=d*(219+14*i);
            line(ink,9,x-4,10,x+4,-10);
            line(i===Math.floor(t*6)%3?white:fill,5,x-4,10,x+4,-10);
          }
          box(-208,-29,416,58,8,ink,5);
          box(-201,-23,402,46,5,gradient(-23,46,o.done?'#b1ffdd':'#ffae79',o.done?'#06b89b':'#c31f51',fill));
          sheen(-201,-23,402,46,5,t*.54);
          txt(o.label,0,0,27,white,381,'center',4,ink);
          if(o.done)for(const k of [-1,1]){
            shine(146*k,0,17+sin(7*t)*5,gold);
            shine(174*k,-5,9+cos(7*t)*4,white);
          }
        },side?.84:1);
      });
      const mark=prop(800,0,(c,o,t,{oval,line,local,light,ink,gold,coral,white})=>{
        const col=o.lock?coral:gold;
        const clear=abs(p.x-o.x)>66||abs(p.y-o.y)>123;
        light(0,-5,127,33,col,clear?.65:.41);
        oval(0,-5,87,14,col+(clear?'66':'28'),4,col);
        local(0,-65,t*4,()=>{
          oval(0,0,66,66,null,8,ink);
          oval(0,0,66,66,null,5,col);
          for(let i=0;i<4;i++)local(0,0,i*PI/2,()=>{
            line(ink,10,56,0,81,0);
            line(col,6,56,0,81,0);
          });
          if(clear)oval(0,0,7,7,col,3,white);
        });
      },'',true);
      for(const o of [clone,left,right,merge,versus,mark])hide(o);
      moving('paws',clone);
      const aim=.24;
      let t=0;
      return ()=>{
        if(use(a)){
          for(const o of [clone,left,right,merge,versus])reveal(o);
          versus.label='2 СОТРУДНИКА  •  1 ОКЛАД';
          say('Две красные кнопки. Интересно, кто нажмёт вторую?');
          sound('spring');
        }
        if(!a.active)return;
        if(!right.active){
          clone.x=1600-p.x;clone.y=p.y;
          if(on(merge,63))return kill('До слияния надо удалить лишнего сотрудника. Для двоих и кнопки парные. А эта одна.',merge,'zap','death-12-01');
          if(near(clone,56))return kill('Встречный дубль! Даже издалека он отвечает поклоном на поклон.',clone,'paper','death-12-02');
          if(on(right,73)){
            if(!p.crouch){say('Отдел сокращений интересуется, кто из вас ниже.');return;}
            use(right,73);hide(left);hide(right);clone.phase=1;clone.front=true;clone.label='Я ОРИГИНАЛ!';
            clone.y=height(1); versus.label='ДУБЛЬ 1  •  СОКРАЩЕНИЕ';sound('alert');
            say('Сейчас он сметёт всё с полки. Под ней я бы поспал.',2.8,'cat-084');
          }
          return;
        }
        if(!clone.hidden){
          t+=dt;
          if(clone.phase===1){
            clone.x=498+max(0,t-.1)*1270;
            if(hit(clone,66,103))return kill('Копия вынесла оригинал. Если бы полка стала крышей, кто бы уцелел?',clone,'paper','cat-085');
            if(clone.x>1619){
              clone.phase=2;clone.y=floor;clone.x=1635;clone.label='СДАЧА!';
              versus.label='ДУБЛЬ 2  •  ПЕРЕРАБОТКА';sound('alert');
            }
          }else if(clone.phase===2){
            clone.x-=dt*1200;
            if(hit(clone,68,93))return kill('Вернулся за премией. Обратно он бежит по полу. А полка освободилась.',clone,'slam','death-12-03');
            if(clone.x<235){
              t=0;clone.phase=3;clone.label='АВРАЛ!';
              versus.label='ДУБЛЬ 3  •  УВОЛЬНЕНИЕ';
              mark.x=p.x;mark.y=p.y;reveal(mark);sound('alert');
            }
          }else{
            if(t<aim){mark.x=p.x;mark.y=p.y;}
            else if(!mark.lock){mark.lock=true;sound('spring');}
            const u=min(1,max(0,(t-aim)/.4));
            clone.x=235+(mark.x-235)*u;
            clone.y=floor+(mark.y-floor)*u-363*4*u*(1-u);
            if(hit(clone,73,102))return kill('Дублёр занял твоё место. Куда он сядет, когда метка перестанет за тобой бегать?',clone,'slam','death-12-04');
            if(u===1){
              thud(clone);burst(clone.x,clone.y-70,36,'red');hide(clone);hide(mark);
              versus.done=true;versus.label='ОКЛАД ТВОЙ';sound('success');say('Один сотрудник, один оклад. Сколько кнопок осталось?');
            }
          }
        }
        if(on(merge,63)){
          if(!clone.hidden)return kill('Нельзя сливать изменения во время драки! Оклад достанется тому, кто переживёт все три дубля.',merge,'zap','death-12-05');
          if(use(merge,63)){unlock(); hide(versus);sound('voice','cat-090');}
        }
      };
    }],
  ];
};
