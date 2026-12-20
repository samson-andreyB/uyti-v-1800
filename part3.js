window.part3=function({g,p,dt,add,shelf,door,start,zone,on,near,use,unlock,kill,say,burst,sound,height,card,pad,mat,floor,grounded,hide,reveal,skim,moving}) {
  const {sin,cos,min,max,PI}=Math;
  const art=(x,h,draw,front=false)=>add('prop',x,h,'',{draw,front});
  const all=(fn,...items)=>items.forEach(fn);
  const flash=(x,y,n=18)=>{g.flash=.095;burst(x,y,n);};
  const sparkle=(x,y)=>{sound('zap');flash(x,y);g.debris(x,y,'electric');};
  const seconds=t=>max(0,t).toFixed(1).replace('.',',');
  // При ошибке оставляем надпись на кнопке, чтобы было видно, что сработало.
  function wrongButton(o,reason,effect='zap',voice){
    o.active=false; o.red=true;
    kill(reason,null,effect,voice);
  }
  function cursor(c,o,t,{shape,line,local,light,gradient,ink,gold,white,coral}) {
    const color=o.active?coral:'#82edff';
    light(30,40,130,131,color,.48+.12*sin(7*t));
    local(0,0,o.active?-.2:.05*sin(t*9),()=>{
      const arrow='M0 0 L23 87 L40 68 L65 101 L86 85 L60 55 L86 42Z';
      local(5,6,0,()=>shape(arrow,'#1110339c',6,'#1110339c'));
      shape(arrow,gradient(0,96,white,o.active?coral:'#92bbfb',o.active?'#ff8b89':white),6);
      shape('M8 11L24 72L35 59Z','#514fa139');
      line(color,3,7,12,24,76,39,62);
      if(!o.active){
        const k=(t*1.35)%1;
        c.globalAlpha=1-k;
        for(let i=0;i<3;i++)local(0,0,-.7+i*.84,()=>{
          line(ink,8,0,-13-k*15,0,-32-k*18);
          line('#89faff',4,0,-13-k*15,0,-32-k*18);
        });
      }
      if(o.active)line(gold,8,-17,20,-42,34,-34,6,-65,-6,-25,-14,-32,-43,-4,-23,14,-53);
    });
  }
  const greenStart=.7, greenEnd=.9;
  function timer(c,o,t,{box,txt,line,local,gradient,light,contact,sheen,ink,mint,coral,white,gold}) {
    const n=o.value;
    const col=n<greenStart?gold:n<greenEnd?mint:coral;
    if(o.y===floor)contact(0,-2,283,15);
    light(-269+538*n,-41,122,103,col,.36+.17*sin(8*t));
    box(-282,-82,564,82,16,gradient(-82,82,white,'#8e92c7'),6);
    box(-269,-69,538,56,8,ink);
    for(let i=-248;i<262;i+=27)line('#393854',4,i,-62,i,-20);
    if(n>0)local(0,0,0,()=>{
      const w=538*n;
      box(-269,-69,w,56,8,gradient(-69,56,white,col,col));
      c.clip();
      const offset=(t*46)%38;
      for(let x=-296+offset;x<w-269;x+=38)line('#55133530',14,x,-6,x+35,-75);
      line(white,4,-266+w-5,-65,-266+w-5,-16);
      sheen(-269,-69,w,56,8,t*.54);
    });
    for(const f of [greenStart,greenEnd])box(-271+538*f,-75,6,68,1,white,2);
    txt(o.label+'  '+Math.floor(100*n)+'%',-69,-39,32,white,333,'center',7);
  }

  // Общая волна изгибает ткань, полоски и подрубку. На древке амплитуда равна нулю.
  function fabric(ctx,length,amplitude,phase,droop,base,tip){
    const middle=f=>f*(droop+amplitude*sin(phase-6*f))+amplitude*.38*sin(PI*f)*cos(phase);
    const y=(f,edge)=>middle(f)+edge*(base+(tip-base)*f);
    function band(from,to,upper,lower,fill,outline){
      const count=Math.ceil((to-from)*16);
      ctx.beginPath();
      for(let i=0;i<=count;i++){
        const f=from+(to-from)*i/count;
        ctx.lineTo(length*f,y(f,upper));
      }
      for(let i=count;i>=0;i--){
        const f=from+(to-from)*i/count;
        ctx.lineTo(length*f,y(f,lower));
      }
      ctx.closePath();
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(outline){ctx.lineWidth=4.5;ctx.strokeStyle=outline;ctx.stroke();}
    }
    return {middle,band};
  }
  return [
    // Серверная
    ['Зеркальный сервер','Странное стекло. Ему то уши мешают, то ушей не видно.',()=>{
      const a=pad(1250,1,'ЗЕРКАЛО'), b=card(303,1,'КЛЮЧ'), d=door(1480);
      shelf(1080,1390,1); shelf(166,487,1); hide(b);
      const glass=art(790,0,(c,o,t,{box,line,local,shine,shape,light,sheen,gradient,contact,ink,mint,white,coral,tag})=>{
        const col=o.active&&!a.active?coral:a.active?mint:'#40dfff';
        contact(0,-2,108,14);
        light(0,-106,202,223,col,.51+.08*sin(4*t));
        box(-93,-214,186,212,26,gradient(-214,212,'#d7e9fc','#474977','#716ac2'),6);
        box(-82,-202,164,188,18,gradient(-202,188,a.active?'#565dee':'#3977c9',a.active?'#c3d4ff':'#a7ffff'),5);
        shape('M-79 -149L-27 -199H17L-79 -107Z M-79 -95L28 -199H42L-79 -80Z','#ffffff6e');
        local(0,0,0,()=>{
          c.beginPath();c.roundRect(-79,-199,158,182,15);c.clip();
          const x=max(-37,min(37,(o.x-p.x)*.18));
          // Отражение следует за героем и остаётся внутри рамки.
          light(x,-38,55,14,col,.86);
          local(x,-38+max(-23,(p.y-floor)*.18),0,()=>{
            c.scale(-p.face,1);c.globalAlpha=.77;
            window.drawHero(c,{...p,time:t,air:!p.ground,theme:g.theme});
          });
          for(let y=-201+((t*18)%7);y<-16;y+=7)box(-80,y,160,1.3,0,'#1af0ff47');
          sheen(-79,-199,158,182,15,t*.31);
        });
        for(const s of [-1,1])local(0,0,0,()=>{
          c.scale(s,1);
          line(white,3,57,-192,72,-192,72,-176);
          line(white,3,57,-25,72,-25,72,-41);
          box(79,-116,18,40,5,ink);
          box(84,-109,8,26,3,col);
          for(let i=0;i<3;i++)box(84,-160+i*11,5,6,2,sin(t*6+i)>0?col:ink);
        });
        tag(a.active?'ОТРАЖЕНИЕ':'Улыбнись!',0,-246,a.active?mint:white);
        light(0,-96,133,38,col,.84);
        line(a.active?mint:'#4c4beb',8,-91,-96,91,-96);
        line(white,2.4,-91,-96,91,-96);
        shine(79*sin(t*4),-96,10,white);
        if(o.active)shine(49,-179,14+5*sin(t*7));
      });
      function shards(c,o,t,{shape,line,local,shine,light,gradient,contact,white,coral}){
        contact(0,-2,54);
        light(0,-10,86,52,'#45dfff',.74);
        if(o.v)for(let i=0;i<3;i++){
          const x=-Math.sign(o.v)*(48+16*sin(24*t+i));
          line(white,3,x,-24+9*i,x-Math.sign(o.v)*(36-7*i),-24+9*i);
        }
        for(let i=-1;i<=1;i++)local(i*32,-4,sin(i*12)*.26,()=>{
          shape('M-16 0L-10 -25L3 -12L16 -37L16 0Z',gradient(-36,35,white,'#5171f1','#60faff'),4);
          shape('M-11 -7L-10 -20L-5 -14Z M4 -10L13 -28L12 -14Z',white);
          shine(12,-34,6+3*sin(t*8+i));
        });
        line(coral,5,-43,-5,43,-5);
      }
      const left=art(740,0,shards), right=art(840,0,shards);
      all(hide,left,right);
      moving('fly',left,right);
      return ()=>{
        if(near(glass,86)&&!b.active){
          if(!a.active&&!p.crouch) return kill('Зеркало распознало лицо. Мои уши ниже синей черты. А твои?',glass,'zap','death-25-01');
          if(a.active&&(!grounded()||p.crouch)) return kill('Копия ростом не вышла. Зелёное стекло меряет от пяток до кончиков ушей.',glass,'zap','death-25-02');
        }
        if(use(a)) {
          g.reverse=true; reveal(b); glass.active=true; sparkle(790,630);
          say('Я ему правой лапой машу, а он мне левой.',2.8,'cat-294');
        }
        if(g.reverse&&p.x>1430){d.bite=true;return kill('Врезался в выход. А стрелки твои с какой стороны стекла?',d,'slam','death-25-03');}
        if(use(b)){
          g.reverse=false; unlock(); sparkle(790,673);hide(glass);
          g.debris(790,607,'glass');
          all(reveal,left,right);left.v=-315;right.v=286;
          say('Лапы снова на своих местах. Под лапами стекло.',2.8,'cat-211');
        }
        if(b.active){
          left.x=max(625,left.x+left.v*dt);
          if(left.x===625)left.v=0;
          right.x+=right.v*dt;
          if(right.x>=1130){right.v=-394; sound('spring');burst(right.x,floor-12);}
          if(right.v<0&&right.x<=730){right.x=730;right.v=0;}
          skim(left,56,floor-38);skim(right,56,floor-38);
          if((near(left,56)||near(right,56))&&p.y>floor-38)
            kill('Семь лет неудач. Ближний осколок улёгся. Дальний ещё вернётся.',null,'paper','cat-212');
        }
      };
    }],
    ['Резервная копия','Как бы остаться на работе и начать смену сначала?',()=>{
      const a=pad(405,1,'КОПИЯ'), b=pad(1205,2,'КОПИЯ'), d=door(1480);
      shelf(244,564,1); shelf(656,986,1); shelf(1050,1370,2);
      const box=add('box',820,1,'АРХИВ');
      const scanTime=1.27;
      let scanning=0;
      const backupLeft=()=>.68-(g.clock-a.activatedAt);
      art(a.x,1,(c,o,t,{tag,coral})=>{
        if(g.backup)tag('КОПИЯ '+seconds(backupLeft()),0,-155,coral);
      },true);
      const scanner=art(820,1,(c,o,t,{box,oval,line,light,shine,coral,ink,white,gold})=>{
        const emitter=67*sin(t*4);
        const y=-94+sin(t*12)*6;
        c.beginPath();c.moveTo(emitter,-146);
        c.lineTo(-96,y);c.lineTo(96,y);c.fillStyle='#ff255535';c.fill();
        line('#ff878d96',2,-96,y,emitter,-146,96,y);
        box(-95,-157,190,17,5,ink,3);
        box(-88,-150,176*max(0,1-scanning/scanTime),5,2,gold);
        box(emitter-14,-154,28,12,4,coral,3);
        light(emitter,-146,45,33,coral,.7);
        oval(emitter,-146,6,3,white);
        light(0,y,142,40,coral,.68);
        box(-98,y-12,196,24,10,'#ff49765e');
        line(coral,7,-98,y,98,y);line(white,2,-98,y,98,y);
        shine(85*sin(t*4),y,11);
        for(const x of [-96,96])oval(x,y,7,7,coral,3);
        box(-85,30,170,102,4,'#291e48cc',4);
        light(0,80,163,99,coral,.45);
        for(let i=0;i<5;i++){
          const x=-62+i*31;
          box(x,44,12,72,5,coral);
          line(white,3,x+6,47,x+6,113);
          oval(x+6,48+64*((t*1.1+i*.21)%1),5,6,white);
        }
      },true);
      hide(scanner);
      if(g.restore) {
        a.active=true; add('ghost',405,1,'',{front:true});
        box.label=''; reveal(scanner);
        say('За тебя уже работают. В щель над коробкой пролезешь?');
      }
      return ()=>{
        if(use(a)) {
          g.backup=true; sound('success'); say('Снимок доживёт до следующей попытки?',20,'cat-215');
        }
        if(!g.restore){
          if(g.backup&&(backupLeft()<=0||!near(a,73)))
            return kill('Копия просрочена. Я начинаю жизнь заново, пока ещё тикает первая.',a,'paper','death-26-01');
          if(use(b))return wrongButton(b,'Одна кнопка на двоих? А кто у тебя дежурит на первой?','paper','death-26-02');
        }else{
          if(on(a,61))return kill('Двум копиям тесно. Твоё место занято. Вакансия этажом выше.',a,'zap','death-26-03');
          if(near(box,96)&&!b.active){
            if(p.y>height(1)+6)return kill('Архив сжал тебя до нуля байт. Я на крышке этой коробки сплю. Там тепло.',scanner,'zap','cat-219');
            if(!p.crouch)return kill('Лазер срезал всё лишнее выше пояса. Под лучом как раз щель в одного кота.',scanner,'zap','death-26-04');
            if(!scanning)sound('alert');
            scanning+=dt;
            if(scanning>=scanTime)return kill('Архив запечатан. Жёлтая полоска тает. На сон времени нет.',scanner,'zap','death-26-05');
          }
          if(use(b)) {hide(scanner); unlock(); sound('voice','salary');}
        }
      };
    }],
    ['Режим экономии','В темноте я найду свою миску. А ты — «Сеть»?',()=>{
      const a=pad(1260,1,'СВЕТ'), b=pad(280,1,'СЕТЬ'), d=door(1480);
      shelf(1145,1370,1); shelf(130,438,1);
      const fake=pad(486,0,'СЕТЬ'); hide(fake); fake.front=true;
      const cable=art(850,0,(c,o,t,{local,shape,line,light,contact,shine,ink,coral,gold,white,oval,tag})=>{
        const live=a.active;
        const col=b.active?coral:live?'#6cffff':gold;
        const path='M-104 -7C-75 -6 -73 -33 -52 -20S-13 -2 0 -21S33 -53 41 -24S72 -9 93 -26';
        contact(-4,-2,119,10);
        light(0,-17,152,55,col,live?.56:.25);
        shape(path,null,17);
        shape(path,null,9,col);
        local(0,-2,0,()=>{
          c.setLineDash([14,26]);c.lineDashOffset=-t*(live?82:23);
          shape(path,null,2.4,white);
        });
        local(-94,-17,b.active?sin(t*18)*.32:0,()=>{
          line(ink,7,-30,-7,0,-7);line(ink,7,-30,6,0,6);
          for(const y of [-7,6])line(white,2,-29,y,-15,y);
          shape('M-13 -14H3L22 0L3 14H-13Z',col,4);
          line(ink,3,-4,-7,-4,7);
        });
        oval(94,-27,8,7,ink);
        line(col,4,94,-27,101,-30,104,-38);
        if(!live)tag('КАБЕЛЬ',0,-78,white);
        else if(!b.active){
          const points=[-102,-77,-80,-91,-51,-79+sin(t*37)*8,-23,-79,19,-102,50,-96+cos(t*27)*8,73,-80,98,-104];
          light(0,-101,196,91,col,.42);
          line('#4ebef9',11,...points);
          line(white,4,...points);
          for(let i=0;i<3;i++)local(-74+i*76,-112+sin(11*t+i)*7,0,()=>{
            light(0,0,59,68,gold,.46+.18*sin(12*t+i));
            shape('M-9 -32H15L2 -7H19L-12 40L-5 8H-18Z',gold,4);
            line(white,3,-6,-27,-12,1,1,1);
            shine(12,-29,7+3*sin(16*t+i));
          });
        }else{
          local(-89,-35+.8*sin(t*10),.12*sin(t*14),()=>{
            oval(0,0,26,17,ink,4);
            for(const x of [-11,11])line(gold,5,x*1.6,-7,x*.38,0);
          });
          for(let i=0;i<4;i++)local(33+i*25,-48+sin(t*13+i)*13,0,()=>shape('M0 0L24 0 M2 6H14',null,4,white));
        }
      });
      // Прицел фиксирует позицию один раз. После разряда кабелю нужна передышка.
      const charge=.35;
      const arc=art(0,0,(c,o,t,{local,line,shape,oval,light,shine,gradient,gold,white,coral,ink})=>{
        const hot=o.active;
        const col=hot?'#54fbff':coral;
        light(0,-7,122,57,col,.85);
        oval(0,-7,63,9,hot?white:coral,3);
        oval(0,-7,45,5,ink);
        oval(0,-7,28,3,col);
        line(ink,15,0,-445,0,-399);
        line(gold,6,0,-445,0,-399);
        local(0,-382,.13*sin(t*21),()=>{
          shape('M-28 -21H28V8L16 21H-16L-28 8Z',gradient(-21,42,white,hot?col:'#ed712f',hot?col:gold),4);
          line(ink,5,-23,-9,23,-9);
          line(white,3,-20,-16,-7,-16);
          for(const x of [-10,10]){
            line(ink,8,x,21,x,37);
            line(white,2,x,24,x,34);
          }
          light(0,7,47,38,col,.59);
          oval(0,4,7,7,col,3);
        });
        if(!hot){
          const w=60*max(0,1-o.age/charge);
          light(0,-174,47,238,col,.37+.2*sin(t*18));
          for(let y=-338+(t*193)%39;y<-42;y+=39)line(coral,5,0,y,0,y+18);
          for(const s of [-1,1]){
            line(ink,10,s*(w+9),-45,s*w,-45,s*w,-21,s*(w+9),-21);
            line(gold,5,s*(w+9),-45,s*w,-45,s*w,-21,s*(w+9),-21);
          }
        }else{
          light(0,-171,127,269,col,.86);
          for(const side of [-1,1]){
            const points=[side*10,-345];
            for(let i=1;i<9;i++){
              const x=side*(27+21*sin(i*2.7+t*36+side*i*.51));
              const y=-345+i*38;
              points.push(x,y);
              if(i===3||i===6){
                line(col,4,x,y,x+side*16,y+11,x+side*9,y+19,x+side*23,y+36);
                shine(x,y,13);
              }
            }
            points.push(0,-6);
            line('#495cff',20,...points);
            line(col,13,...points);line(white,5,...points);
          }
          shine(0,-16,48+9*sin(31*t));
          shine(0,-339,27);
        }
      },true);
      hide(arc);
      moving('electric',cable);
      let shocks=0, next=0;
      return ()=>{
        if(use(a)){
          g.dim=true; b.hidden=true; cable.bright=true; reveal(fake);
          sound('zap');say('Хм. При свете второй «Сети» тут не было.',2.8,'cat-223');
        }
        if(g.dim){
          if(near(cable,103)&&!p.crouch)return kill('Разряд ловит макушку. Молния высоко. Я только уши прижал.',cable,'zap','death-27-01');
          if(on(fake,70))return wrongButton(fake,'Кнопка ударила током. Что-то я при свете на полу кнопок не видел.','zap','death-27-02');
          if(near(b,65)&&p.ground&&p.y===height(1)){
            reveal(b); use(b,65); hide(fake); g.dim=false; cable.bright=false;
            unlock(); say('Ух ты. Шнурок сам за ногами охотится!'); sparkle(b.x,b.y);
          }
        }
        if(b.active){
          cable.x-=dt*264;
          skim(cable,92,floor-46);
          if(near(cable,92)&&p.y>floor-46)return kill('Провод сам побежал тебе навстречу. Шнурок-то кусачий. Хорошо, хоть по полу стелется.',cable,'zap','death-27-03');
          if(cable.x< -140)hide(cable);
          if(shocks<6&&g.time>=next){
            shocks++;next=g.time+.59;
            arc.x=p.x; arc.age=0; arc.active=false;
            reveal(arc);sound('alert');
          }
          if(!arc.hidden){
            arc.age+=dt;
            if(arc.age>=charge&&!arc.active){
              arc.active=true; sound('zap');burst(arc.x,floor-8,12);
            }
            if(arc.age>charge+.19)hide(arc);
            else if(arc.active&&near(arc,63))
              return kill('Прямое подключение к сети! Красная метка помнит, где ты был. Молния — тоже.',arc,'zap','cat-228');
          }
        }
      };
    }],
    ['Очистка диска','Кто научил пылесос прыгать? Я на тебя смотрю.',()=>{
      const a=pad(1290,0,'ЧИСТКА'), d=door(116);
      const bot=add('bot',500,0,'СПЛЮ');
      start(250); const desk=shelf(635,966,1);
      const filter=pad(850,1,'ФИЛЬТР'), clamp=pad(635,0,'ЗАЖИМ');
      filter.inlineCheck=clamp.inlineCheck=true;
      all(hide,filter,clamp);
      const filterTime=1.36, turn=1505, pressAt=clamp.x+76, turboAt=222, boost=.32, eject=.22;
      let t=0, phase='copy';
      // Пыль вылетает из робота навстречу бегущему к двери герою.
      const dust=art(855,0,(c,o,time,{line,oval,box,light,local,ink,white,gold,coral})=>{
        light(0,0,145,109,coral,.7);
        for(let i=0;i<8;i++){
          const x=65+((i*39+time*440)%123), y=11*i-38;
          line(i%2?white:gold,4,x,y,x+29,y);
        }
        local(0,0,-time*9,()=>{
          for(let i=0;i<8;i++)local(0,0,i*PI/4,()=>{
            oval(0,-39,26,21,i%2?'#949ac4':'#c6c5e1',4);
            line(white,3,-7,-53,4,-54,11,-50);
          });
          oval(0,0,42,42,'#767da6');
          box(-42,-33,41,33,3,white,4);
          for(let y=-25;y<-6;y+=8)line(ink,3,-36,y,-8,y);
          box(11,-7,26,40,3,gold,4);
        });
        oval(0,0,24,24,ink);
        for(const k of [-1,1])line(coral,6,12*k,-12,-12*k,12);
      },true);
      dust.y=floor-130; hide(dust);
      moving('motor',bot);
      moving('paper',dust);
      art(0,0,(c,o,time,{line,oval,box,light,local,white,gold,coral,ink,mint})=>{
        if(!a.active)return;
        const back=phase==='back';
        if(phase==='copy'||back){
          const target=filter.active?clamp:filter;
          // До нажатия надо успеть на кнопку, после — удержать её до разворота.
          let left=1;
          if(!filter.active)left=1-t/filterTime;
          else if(clamp.active)left=(bot.x-turboAt)/(pressAt-turboAt);
          else if(back)left=(bot.x-pressAt)/(turn-pressAt);
          const color=clamp.active?mint:left<.35?coral:gold;
          local(target.x,target.y-o.y-(target===clamp?219:168),0,()=>{
            box(-76,-19,152,19,6,ink);
            box(-71,-14,142*max(0,min(1,left)),9,4,color);
            const y=15+5*sin(time*19);
            line(ink,14,-17,y,0,y+14,17,y);
            line(color,7,-17,y,0,y+14,17,y);
          });
        }
        if(phase==='turbo'&&t<boost){
          for(let i=0;i<3;i++){
            const x=bot.x+78+i*35;
            if(t*3>i*boost)light(x+13,-33,45,57,coral,.7);
            box(x,-54,27,42,6,t*3>i*boost?coral:white,4);
            line('#ffffff99',3,x+6,-48,x+20,-48);
          }
          for(let x=390;x<1600;x+=71)line(coral,5,x,-20,x+29,-20);
        }
        // Шлейф находится в координатах пылесоса, в том числе под потолком.
        local(bot.x,bot.y-o.y,back?PI:0,()=>{
          if(phase==='chase')c.scale(-1,1);
          light(0,-20,96,59,coral,.43);
          for(let i=0;i<8;i++){
            const f=(time*2.7+.17*i)%1;
            const x=-54-f*93, y=-10-(i*19)%37;
            c.globalAlpha=sin(f*PI);
            if(i%2)oval(x,y,3,3,gold,2);
            else line(white,3,x,y,x-(phase==='turbo'?44:18),y);
          }
        });
      });
      return ()=>{
        if(use(a)){
          bot.active=true; bot.label='ЗЕРКАЛЮ'; reveal(filter); sound('alert');
          say('А вот на «Фильтре» я сижу как король.',2.8,'cat-230');
        }
        if(!a.active)skim(bot,68,floor-44);
        if(!a.active&&near(bot,68)&&p.y>floor-44)return kill('Разбудил пылесос ногой. Пока спит, на тень от ботинок не реагирует.',bot,'slam','cat-231');
        if(!bot.active)return;
        t+=dt;
        if(phase==='copy'){
          if(!filter.active&&t>=filterTime)
            return wrongButton(filter,'Фильтр забит! Полоска над фильтром тает с первого рыка мотора.','zap','death-28-01');
          if(use(filter)){reveal(clamp);sound('success');}
          bot.x=500+max(0,t-1.015)*1050;
          if(p.jumped){bot.jump=g.time; sound('spring');}
          if(bot.jump)bot.y=floor-max(0,188-1180*(g.time-bot.jump-.4)**2);
          skim(bot,78,bot.y-52,bot.y,bot.x,104);
          if(near(bot,78)&&p.y>bot.y-52&&p.y-104<bot.y)
            return kill('Пылесос копирует прыжки. Когда он подъедет, я уже буду на тумбе.',bot,'slam','death-28-02');
          if(bot.x>=turn){
            phase='back';t=0;bot.y=height(1)-15;
            bot.draw=(c,o,t,{local,tag,coral})=>{
              local(0,0,PI,()=>window.drawProp(c,'bot',t,true),1.25);
              tag('И ПОТОЛОК!',-38,-124,coral,208);
            };
            sound('alert'); say('Потолок тоже пылесосит. Где там мой зажим?',2.8,'cat-233');
          }
        }else if(phase==='back'){
          bot.x-=dt*1080;
          if(bot.x<=pressAt){
            if(!on(clamp,52)||!p.crouch)
              return wrongButton(clamp,'Зажим сорвало! Зажим держится на честном слове. И на моём пузе.','zap','death-28-03');
            if(use(clamp))sound('success');
          }
          if(near(bot,76)&&p.y>bot.y-8&&!p.crouch)
            return kill('Второй проход — на уровне лица. Под тумбой у меня теперь самое чистое убежище.',bot,'slam','death-28-04');
          if(bot.x<=turboAt){
            phase='turbo';t=0;bot.draw=null;bot.label='ТУРБО';
            all(hide,desk,filter,clamp);burst(800,desk.y,22);sound('alert');
          }
        }else if(phase==='turbo'){
          bot.y=min(floor,height(1)-15+t*t*2220);
          if(t>boost){
            if(t-dt<=boost)sound('spring');
            bot.x+=dt*(510+1370*(t-boost));
          }
          skim(bot,78,bot.y-52,bot.y,bot.x,104);
          if(near(bot,78)&&p.y>bot.y-52&&p.y-104<bot.y)
            return kill('Глубокая очистка. В режиме «Турбо» он от пола не отрывается.',bot,'slam','death-28-05');
          if(bot.x>=900){
            phase='chase'; t=0; bot.label='ВЫДУВ!';
            reveal(dust);burst(dust.x,dust.y,17,'dust');sound('paper');
          }
        }else{
          if(!dust.hidden){
            dust.x-=dt*900;
            if(near(dust,76)&&!p.crouch)
              return kill('Проглотил всю пыль. Пыль летит в нос. У самого пола воздух чище.',dust,'paper','death-28-06');
            if(!d.active&&dust.x<=d.x)unlock();
            if(dust.x< -100)hide(dust);
          }
          if(t>eject){
            if(t-dt<=eject){bot.label='ДОГОНЮ';sound('alert');}
            bot.x-=dt*605;
            skim(bot,78,floor-52);
            if(near(bot,78)&&p.y>floor-52)
              return kill('Затянуло в мешок. Пыль мимо, а ты всё крадёшься. Слышишь мотор?',bot,'slam','death-28-07');
            if(bot.x<=d.x+78)return kill('Выход тоже пропылесосили. Кто первым за пылью — того и дверь.',bot,'slam','death-28-08');
          }
        }
      };
    }],
    ['Двухфакторная защита','С чего это все стрелки под цифрами пятятся?',()=>{
      const buttons=[pad(366,0,'1'),pad(812,1,'2'),pad(1240,0,'3')];
      const d=door(1470); shelf(636,988,1);
      // Каждая цифра выдаёт одноразовый код на следующий переход.
      const limits=[0,1.72,3.5,1.95,2.2], verifyTime=.92;
      let n=0, hold=0, verification=0, deadline=0;
      const check=pad(812,0,'НЕ РОБОТ'); hide(check);
      let swapTime=-1;
      const halfWidth=46, clearance=73, hurdle=94;
      function scanner(c,o,t,{box,line,oval,light,local,gradient,ink,white,coral,gold}){
        const top=o.high?-350:-hurdle, bottom=o.high?-clearance:0;
        const x=halfWidth;
        light(0,(top+bottom)/2,118,bottom-top,coral,.5);
        box(-x,top,x*2,bottom-top,8,gradient(top,bottom-top,'#ff3159ab','#f01945a3','#fe963052'),3,coral);
        for(let i=0;i<5;i++){
          const f=(t*2+i/5)%1, y=top+7+(bottom-top-14)*(o.high?f:1-f);
          line('#fff0cb99',3,-x+3,y,x-3,y);
        }
        for(const y of [top,bottom]){
          box(-x-6,y-8,2*x+12,16,6,ink,3);
          line(coral,7,-x,y,x,y);line(white,3,-x,y,x,y);
          for(const s of [-1,1])oval(x*s,y,5,5,gold);
        }
        local(0,o.high?bottom-38:-hurdle-36+5*sin(t*13),o.high?PI:0,()=>{
          line(ink,15,-18,7,0,-12,18,7);line(white,8,-18,7,0,-12,18,7);
        });
      }
      const left=art(517,0,scanner), right=art(1104,0,scanner);
      const gates=[left,right];
      all(hide,...gates);
      function nextLeg(){
        const leg=check.active?4:n;
        deadline=g.time+limits[leg];
        left.hidden=leg!==2&&leg!==3; left.high=leg===3;
        right.hidden=leg===3; right.high=leg===2;
        sound('success');
      }
      art(812,2,(c,o,t,{box,txt,tag,line,oval,light,sheen,gradient,white,ink,mint,gold,coral})=>{
        light(0,-59,267,122,mint,.32);
        box(-174,-111,348,104,16,gradient(-111,104,'#b5dfed','#515688'),5);
        box(-166,-103,332,88,10,ink,3);
        if(deadline){
          const remaining=max(0,deadline-g.time), col=remaining<.6?coral:gold;
          box(-161,-174,322,62,11,ink,3);
          txt((check.active?'ДОСТУП ':'КОД ')+seconds(remaining)+' С',0,-148,26,col);
          box(-151,-128,302*remaining/limits[check.active?4:n],8,4,col);
        }
        if(n<3){
          for(let i=0;i<3;i++){
            const x=87-i*87;
            box(x-41,-99,82,80,7,i<n?'#145856':'#2e3453');
            txt('312'[2-i],x,-73,43,i<n?mint:white);
            if(i<n){
              light(x,-36,48,36,mint,.47);
              line(mint,6,x-12,-36,x-4,-28,x+12,-44);
            }else{
              const dx=x-3*sin(t*5-i);
              line(mint,4,dx+13,-36,dx-12,-36,dx-3,-45,dx-12,-36,dx-3,-27);
            }
          }
          for(const x of [-146,146])for(let i=0;i<3;i++)oval(x,-80+i*20,4,4,i<n?mint:'#66688b');
          if(swapTime>=0){
            const f=(g.time-swapTime)/.35;
            if(f<=1){
              const arc=sin(PI*f);
              tag('1',-446+f*874,146-90*arc,gold);
              tag('3',428-f*874,146+68*arc,gold);
            }
          }
        }else{
          const label=verification?'ПРОВЕРКА '+seconds(verifyTime-verification):'ПРОВЕРКА';
          txt(check.red?'РОБОТ!':check.active?'ЧЕЛОВЕК':label,0,-72,35,check.red?coral:check.active?mint:gold);
          box(-141,-44,282,19,7,white);
          box(-141,-44,282*min(1,hold/.6),19,7,gradient(-44,19,'#9bffe9','#1bd391'));
          sheen(-141,-44,282,19,7,t*.59);
        }
      });
      return ()=>{
        if(deadline&&g.time>=deadline)
          return kill(check.active?'Доступ истёк. Пропуск на пару секунд. Далеко до двери?':'Код сгорел. С каждой цифрой часы заводятся заново.',null,'alert',check.active?'death-29-01':'death-29-02');
        for(const o of buttons)if(use(o)){
          if(o.label!=='213'[n]){
            return wrongButton(o,n?'Не та цифра. Я моргнул, и крайние цифры уже на чужих местах.':'Доступ запрещён. У какой цифры начинается след из стрелок?','zap',n?'death-29-03':'death-29-04');
          }
          n++;nextLeg();
          if(n===1){
            swapTime=g.time;buttons[0].label='3'; buttons[2].label='1';flash(812,540);
            say('Только я запомнил цифры, а они уже в чехарду играют!',2.8,'cat-239');
          }else if(n===2)say('Как быстро у решётки меняется рост…');
          else{
            reveal(check); say('Робот бы так и бегал. А у тебя лапы не устали?');
          }
        }
        for(const gate of gates){
          if(gate.hidden||!near(gate,halfWidth))continue;
          if(gate.high&&!p.crouch)
            return kill('Сканер считал уши. Мышь бы в эту щель и с ушами пролезла.',gate,'zap','death-29-05');
          if(!gate.high&&p.y>floor-hurdle)
            return kill('Оцифровали подошвы. А над решёткой хоть хвостом маши. Не заметит.',gate,'zap','death-29-06');
        }
        if(n===3&&!check.active){
          if(on(check)){
            deadline=0;
            verification+=dt;
            if(verification>verifyTime||(hold&&(!p.crouch||p.dir)))
              return wrongButton(check,'Проверка сорвана. Я бы свернулся клубком до конца полоски.','alert','death-29-07');
            if(p.crouch&&!p.dir)hold+=dt;
            if(hold>=.6){use(check);unlock();nextLeg();sound('voice','cat-243');}
          }else if(verification||p.x>887){
            return wrongButton(check,'Робот! Только человек первым делом ищет, где присесть.','alert','cat-244');
          }
        }
      };
    }],
    ['Перезагрузка','Даже у сбоев есть расписание. Видишь две засечки?',()=>{
      const a=pad(1270,1,'ПИТАНИЕ'), d=door(120);
      start(262); shelf(1095,1444,1);
      const b=pad(436,1,'СБОЙ'); shelf(308,592,1);
      const bar=art(803,2,timer);bar.value=0;bar.label='ЗАГРУЗКА';
      const mouse=art(808,0,cursor,true); hide(mouse);
      moving('electric',bar);
      moving('heavy',mouse);
      const duration=4.05, drop=.21, launch=.4, speed=1450, click=.43;
      const desk=height(1);
      let t=0, strike=0;
      const liveFloor=art(0,0,(c,o,t,{box,line,light,ink,white,gold,coral})=>{
        box(0,-18,1600,20,3,ink);
        line(coral,10,0,-9,1600,-9);
        for(let i=0;i<20;i++){
          const x=i*80, k=.5+.5*sin(t*25+i*7);
          light(x+40,-14,73,54,coral,.25+.5*k);
          line(white,3,x,-9,x+27,-18-17*k,x+39,-14,x+55,-39-9*k,x+80,-9);
          line(gold,5,x+54,-27,x+64,-45,x+60,-45,x+65,-53);
        }
      });
      hide(liveFloor);
      // Красная мишень включается одновременно с отключением пола.
      art(b.x,1,(c,o,t,{box,line,light,ink,coral,mint,white})=>{
        if(!strike||g.exit.active)return;
        const w=148*(1-min(1,strike/click));
        light(0,-81,214,129,coral,.65);
        box(-142,-126,284,126,9,'#ff315939',4,coral);
        for(const x of [-w,w])line(white,4,x,-126,x,0);
        for(const x of [-84,0,84]){
          const y=49+9*sin(31*t);
          line(ink,16,x-17,y,x,y+19,x+17,y);
          line(mint,9,x-17,y,x,y+19,x+17,y);
        }
      },true);
      return ()=>{
        if(use(a)){
          reveal(mouse);sound('type');
          say('Впервые вижу мышку, под которой кот поместится.',2.8,'cat-246');
        }
        if(!a.active)return;
        t+=dt;
        if(!b.active){
          bar.value=min(1,t/duration);
          mouse.y=floor-180+sin(g.time*9)*7;
          if(zone(759,911)&&!p.crouch)return kill('Курсор закрыл сотрудника. У пола стрелка меня даже за ухо не задела.',mouse,'zap','death-30-01');
          const green=bar.value>=greenStart&&bar.value<greenEnd;
          if(t>=duration*greenStart&&t-dt<duration*greenStart){sound('success');say('О, мой любимый цвет. Жаль, ненадолго.');}
          if(bar.value===1)return kill('Успешно установлена ночная смена. Я-то надеялся на маленький «Сбой» до конца загрузки.',bar,'zap','death-30-02');
          if(on(b,62)){
            if(!green)return wrongButton(b,'Сбой не по графику. В какой цвет красится шкала между засечками?','zap','death-30-03');
            use(b,62);hide(mouse);reveal(liveFloor);bar.bright=true;
            t=0;bar.label='← ОТКАТ';sound('spring');say('Шкала падает! А пол так и искрит.',2.8,'cat-251');
          }
          return;
        }
        // Первый проход на уровне ног, второй — в обратную сторону на уровне головы.
        if(!bar.back){
          bar.value=max(0,bar.value-dt*.78);
          bar.y=height(2)+(desk-height(2))*min(1,t/drop)**2;
          if(t>=drop&&t-dt<drop){sound('slam');flash(537,desk);g.debris(537,desk,'metal');}
          bar.x=803-speed*max(0,t-launch);
          if(bar.x< -302){
            bar.back=true;bar.label='ПОВТОР →';bar.y=desk-73;
            sound('alert');
          }
        }else if(!bar.hidden){
          bar.x+=speed*dt;
          bar.value=min(1,bar.value+dt*1.35);
          if(bar.x>1902)hide(bar);
        }
        if(g.exit.active)return;
        skim(bar,302,bar.y-84,bar.y);
        if(near(bar,302)&&p.y>bar.y-84&&p.y-(p.crouch?59:107)<bar.y)
          return kill(bar.back?'Повтор прилетел в лоб. Обратно шкала летит на высоте моих ушей.':'Откат снёс с тумбы. Когда шкала стукнет по тумбе, лапы сами подлетят.',bar,'slam',bar.back?'death-30-04':'death-30-05');
        if(bar.back&&bar.x>798&&!strike){
          hide(liveFloor);reveal(mouse);mouse.x=b.x;mouse.active=true;
          sound('success');
        }
        if(!liveFloor.hidden&&p.y>floor-52)
          return kill('Пол под напряжением. Пока пол искрит, зелёных стрелок не видать.',liveFloor,'zap','death-30-06');
        if(mouse.hidden)return;
        strike+=dt;
        mouse.y=desk-108-328*max(0,1-(strike/click)**3);
        if(strike>=click){
          flash(b.x,desk-46);sound('click');
          if(p.y<desk+107)return kill('Кликнули по тебе. Как стрелки зажглись, я сквозь землю провалился.',mouse,'zap','death-30-07');
          hide(mouse);unlock();sound('voice','cat-253');
        }
      };
    }],

    // Крыша
    ['Попутный ветер','Ты когда-нибудь видел конверт с рулём?',()=>{
      const a=card(1310,1,'КОНВЕРТ'), d=door(1490);
      shelf(1170,1390,1);
      const b=pad(262,0,'ПОЧТА');
      const pole=art(801,0,(c,o,t,{box,line,local,tag,oval,light,gradient,contact,ink,gold,white,coral,mint})=>{
        const back=b.active;
        const y=!a.active?-237:back?-39:-101;
        contact(0,-2,52);
        line(ink,13,0,-280,0,-7);line(white,5,-2,-273,-2,-8);
        for(let i=0;i<5;i++)line('#7778a8',4,-2,-38-52*i,2,-40-52*i);
        light(0,-282,43,47,gold,.52+.2*sin(t*4));
        oval(0,-282,12,12,gradient(-294,24,'#fff797','#e47a27'),4);
        oval(-3,-286,3,3,white);
        box(-39,-17,78,15,4,gradient(-17,15,'#d7e2ff','#7478a6'),4);
        for(const x of [-29,29])oval(x,-9,3,3,ink);
        local(0,y,.022*sin(8*t),()=>{
          if(!back)c.scale(-1,1);
          const flying=a.active;
          const {band,middle}=fabric(c,130,flying?7:4,t*(flying?12:3.2),flying?0:39,27,12);
          if(flying)light(62,0,141,60,coral,.49);
          band(0,1,-1,1,white);
          for(let i=0;i<3;i++)band(i*.36,i*.36+.184,-1,1,coral);
          band(0,1,.28,1,'#59459c54');
          band(0,1,-.82,-.6,'#fff9c1a8');
          band(0,1,-1,1,null,ink);
          oval(130,middle(1),4,12,'#71335d',3);
          oval(0,0,10,27,'#c7cdef',4);
          oval(1,0,5,21,ink);
          if(flying)for(let i=0;i<3;i++){
            const f=(t*2.7+i/3)%1;
            const x=140+42*f,y=middle(1)+(i-1)*11;
            line(white,3,x,y,x+14,y+3*sin(i+t*13));
          }
        });
        tag(!a.active?'ШТИЛЬ':back?'ВЕТЕР →':'← ВЕТЕР',0,-326,back?mint:gold);
      });
      // След остаётся за спиной. Самолётик поворачивается вокруг складки
      // в ладони героя, вместе с руками при прыжке и приземлении.
      const letter=art(0,0,(c,o,t,{line,white,gold})=>{
        if(g.dead)return;
        if(!b.active)c.scale(-1,1);
        const y=(p.crouch?-22:-51)+3*sin(11*t);
        line(white,2.5,-39,y,-71-8*sin(t*19),y+1);
        line(gold,2,-33,y+10,-55+6*sin(t*16),y+10);
      });
      a.drawHeld=(c,{shape,light,gradient,white,blue,gold})=>{
        c.scale(-.76,.76);
        c.translate(18,-13);
        light(-53,-1,77,47,gold,.36);
        shape('M-107 -10L-28 -32L-16 20L-45 5L-55 17L-64 1Z',gradient(-32,50,white,'#c6c6fb'),4);
        shape('M-55 16L-64 1L-28 -31L-45 5Z',blue,3);
        shape('M-99 -9L-35 -27L-65 -3Z',white);
        shape('M-85 -12L-70 -15L-58 -9L-68 -5Z',gold);
      };
      const express=art(1515,0,(c,o,t,{shape,line,local,light,shine,gradient,white,gold,coral})=>{
        local(0,-104+4*sin(15*t),.05*cos(t*17),()=>{
          light(-16,0,122,69,coral,.7);
          shape('M-65 0L54 -23L35 2L58 23Z',gradient(-19,31,white,'#eaeaff'),5);
          shape('M-65 0L23 -5L58 23L11 7L-6 28L-9 10Z',gradient(-4,30,coral,'#982748'),4);
          shape('M-47 0L13 4L-6 21L-9 10Z','#9a224c');
          line(gold,4,5,0,21,1,28,8);
          for(let i=0;i<2;i++)line(coral,3,21+10*i,-13-2*i,14+10*i,-8-2*i);
          shine(-61,0,11+3*sin(t*11));
          if(o.wait>0){
            for(let i=0;i<5;i++){
              const x=-86-i*59;
              line(coral,5,x,0,x-31,0);
              if(i===Math.floor((t*12)%5))line(white,3,x,0,x-31,0);
            }
          }else{
            for(let i=-1;i<=1;i++)line(white,4,65,13*i,129-21*i*i+sin(i+29*t)*15,13*i);
          }
        });
      });
      all(hide,letter,express);
      moving('paper',express);
      let t=0;
      return ()=>{
        if(use(a)){
          reveal(letter); sound('paper'); g.wind=-440;
          say('Почтальон сегодня ветер. Ты у нас письмо.',2.8,'cat-255');
        }
        if(!express.hidden){
          express.wait-=dt;
          if(express.wait<=0){
            if(express.wait+dt>0)sound('paper');
            express.x-=dt*700;
            if(near(express,74)&&p.y>floor-126&&!p.crouch)
              return kill('Срочная доставка в лоб! Встречный рейс летит на высоте твоего носа.',express,'paper','cat-256');
            if(express.x< -135)hide(express);
          }
        }
        if(letter.hidden)return;
        t+=dt;
        letter.x=p.x; letter.y=p.y;
        if(!p.dir)p.face=Math.sign(g.wind);
        if(!b.active){
          if(t>.23&&(p.dir||p.jumped)){
            burst(p.x,p.y-57,26);return kill('Порвал конверт о руль. За рулём уже ветер. Зачем ему второй пилот?',letter,'paper','death-31-01');
          }
          if(zone(695,824)&&!p.crouch)return kill('Флюгер сбил парик. В щель под полосками пролезет сложенное письмо.',pole,'slam','death-31-02');
          if(on(b,72)&&p.crouch)return wrongButton(b,'Конверт помят. На почте любят, когда у письма расправлены плечи.','paper','death-31-03');
          if(use(b,72)){
            g.wind=455; sound('success'); flash(801,655);
            say('А теперь полосатый хвост метёт саму крышу.',2.8,'cat-260');
          }
        }else{
          if(p.dir)return kill('Порвал конверт о руль. За рулём уже ветер. Зачем ему второй пилот?',letter,'paper','death-31-01');
          if(zone(790,888)&&p.y>floor-49)return kill('Сменился ветер. У флюгера теперь одна добыча — твои пятки.',pole,'slam','death-31-04');
          if(p.x>=620&&express.hidden){
            reveal(express);express.wait=.45;sound('alert');
          }
          if(p.x>1320){g.wind=0;hide(letter);unlock();sound('paper');}
        }
      };
    }],
    ['Право на отдых','У флажка колёсики и отличная память.',()=>{
      const d=door(1478), b=card(1265,1,'ОТПУСК'), c=pad(285,1,'ОТГУЛ');
      shelf(1124,1368,1); shelf(119,463,1);
      let phase=0;
      const flag=art(795,0,(ctx,o,t,{line,oval,shape,tag,local,box,contact,gradient,light,mint,coral,gold,white,ink})=>{
        const angry=phase===2;
        const col=angry?coral:mint;
        if(phase!==3)contact(0,floor-o.y-2,57);
        local(0,0,phase===3?-PI/2:0,()=>{
          line(ink,10,-16,-175,-16,-9);
          line(white,3,-17,-175,-17,-9);
          oval(-16,-177,10,10,gold,4);oval(-19,-179,3,3,white);
          local(-16,-133,0,()=>{
            light(39,0,96,81,col,.58);
            const {middle,band}=fabric(ctx,92,angry?9:7,t*(phase?10:5),0,31,31);
            band(0,1,-1,1,gradient(-32,67,angry?'#ff8b67':'#92ffe0',angry?'#cd2041':'#00b297',col));
            band(0,1,-.85,-.68,'#fffbd692');
            band(0,1,.65,1,'#27184832');
            band(0,1,-1,1,null,ink);
            local(45,middle(.5),(middle(.78)-middle(.22))/51,()=>{
              if(angry){
                line(ink,7,-15,-12,15,12);line(ink,7,15,-12,-15,12);
              }else line(ink,7,-18,-2,-6,11,18,-14);
            });
          });
          if(angry)local(0,0,.043*sin(t*17),()=>{
            shape('M-13 -103L-37 -78L-63 -104L-89 -78L-113 -104L-92 -125L-67 -101L-36 -130Z',gradient(-118,46,'#ffb88c',coral),4);
            line(white,3,-102,-103,-92,-113,-77,-98);
          });
          box(-49,-21,92,12,5,gradient(-21,12,'#ede6ff','#666595'),4);
          box(-24,-34,16,15,4,col,3);
          for(const x of [-35,24]){
            oval(x,-9,8,7,white,4);
            local(x,-9,o.x/9,()=>line(ink,2,-4,0,5,0));
          }
        });
        if(phase===3){
          light(-142,-20,125,94,coral,.43);
          for(let i=0;i<4;i++){
            const x=22+45*((t*7+.25*i)%1);
            line(white,4,x,i*18-55,x+48,i*18-55);
          }
        }
        if(phase!==3)tag(angry?'ПОМНЮ ПРЫЖОК':phase?'Я ТУТ!':'ОТДЫХ',0,-221,angry?coral:white);
      });
      moving('paper',flag);
      return ()=>{
        if(!phase&&p.x>602){
          phase=1;sound('spring');say('Вот и флажок в отпуск покатил. Далеко ли?');
        }
        if(phase===1){
          flag.x=min(982,flag.x+dt*885);
          skim(flag,87,floor-36);
          if(near(flag,87)&&p.y>floor-36)return kill('Чекпоинт на колёсах. Я примеряюсь к прыжку, пока флажок ищет парковку.',flag,'slam','death-32-01');
        }
        if(use(b)){
          phase=2;flag.x=826;
          sound('alert');say('Твой любимый трюк флажок уже выучил.');
        }
        if(phase===2){
          flag.y=floor-min(177,(floor-p.y)*.86);
          if(near(flag,107)&&!p.crouch)return kill('Флаг запомнил прыжок. За тобой в небо он может. А по-пластунски?',flag,'slam','death-32-02');
          if(use(c)){
            phase=3;flag.x=985;flag.y=floor-186;
            say('Доставка отгула прямо на стол!',2.8,'cat-267');sound('alert');
          }
        }
        if(phase===3){
          flag.x-=dt*1400;
          if(zone(flag.x-178,flag.x+39)&&p.y<floor-71&&p.y>floor-255)
            return kill('Прилетел отгул. Курьер на тумбу заглянул. А под неё поленился.',flag,'paper','cat-268');
          if(flag.x< -80){
            phase=4;hide(flag);unlock();say('Флажок укатил. А что там щёлкнуло в замке?',2.8,'cat-269');
          }
        }
      };
    }],
    ['Собеседование','Как со мной согласиться, не сказав ни слова?',()=>{
      const boss=add('cat',805,2,'ШЕФ'), a=card(1347,2,'ОФФЕР'), d=door(118);
      start(263); shelf(374,631,1);
      const s=shelf(688,946,2);
      shelf(1040,1192,1); shelf(1225,1510,2);
      const rug=mat(804,186,'ДАТЧИК');
      const yes=pad(1044,0,'ДА'),no=pad(552,0,'НЕТ');
      all(hide,yes,no);
      let bows=0, headDown=false, listening=0;
      const panel=art(805,2,(c,o,t,{oval,box,light,gradient,mint,ink,coral,white,line,txt})=>{
        const col=bows===2?mint:coral;
        light(0,83,151,72,col,.29);
        box(-110,53,220,63,12,gradient(53,63,'#eceaf7','#8889b7'),5);
        box(-103,60,206,49,7,ink);
        // На время ответа волна уступает место таймеру над головой героя.
        if(listening&&bows<2){
          const left=max(0,.8-listening);
          txt(seconds(Math.ceil(left*10)/10)+' с',0,84,29,left<=.3?coral:white,94);
        }else for(let i=-5;i<=5;i++){
          const h=bows===2?5:6+Math.abs(sin(t*11+i*1.1))*22;
          line(col,4,i*9,85-h/2,i*9,85+h/2);
        }
        for(let i=0;i<2;i++){
          const x=-76+i*152;
          if(i<bows)light(x,85,43,41,mint,.7);
          oval(x,85,18,18,i<bows?mint:'#3e456e',2.5,i<bows?mint:'#8b8fc1');
          if(i<bows)line(ink,4,x-9,85,x-2,91,x+10,79);
          else line(white,3,x-5,85,x+5,85);
        }
      });
      hide(panel);
      return ()=>{
        if(on(boss,84)){
          hide(s); boss.label='СЛИШКОМ ВЫСОКО'; flash(800,500);
          return kill('Занял кресло шефа без стажа. Карьеру у нас начинают с самых низов.',boss,'slam',g.alternate('death-33-01','cat-319'));
        }
        if(use(a)){
          all(reveal,yes,no,panel);
          boss.active=true;boss.label='Я ХОРОШИЙ ШЕФ?'; sound('voice','cat-320');rug.label='МИКРОФОН';
          say('Сколько лампочек, столько раз я жду согласия.',24);
        }
        if(on(yes,63))return wrongButton(yes,'«Да» вслух? Мне бы то же самое, только жестом.','alert','death-33-02');
        if(on(no,63))return wrongButton(no,'«Нет» честно, но вакансия уже закрыта. А я-то думал, мы у микрофона обо всём договорились.','alert','death-33-03');
        if(a.active&&!d.active){
          if(on(rug,94)){
            if(!listening)sound('type');
            listening+=dt;
            if(listening>.8)return kill('Затянул с ответом. Головой отвечать быстрее. Я ещё и переспрошу!',boss,'alert','death-33-04');
            rug.label='';
            if(p.crouch&&!headDown){
              headDown=true; bows++; sound('press'); burst(panel.x+(bows===1?-76:76),panel.y+85,8);
              boss.label=bows===1?'А ТОЧНО?':'ПРИНЯТ!'; sound('voice',bows===1?'cat-321':'cat-322');
              if(bows===2){
                unlock();boss.active=false;rug.safe=true;
                say('Одно «Нет» — и я порву договор.');sound('success');
              }
            }
          }else if(listening||p.x<678) return kill('Пропустил собеседование. У микрофона я и без звука вижу, кто согласен.',boss,'alert','death-33-05');
          if(!p.crouch)headDown=false;
        }
      };
    }],
    ['Последнее слово','Я держу слово. Интересно, а оно тебя удержит?',()=>{
      const a=pad(1332,1,'СПОРИТЬ'), d=door(171,2);
      start(270); shelf(1172,1500,1);shelf(48,405,2);
      const word=shelf(471,1148,1);hide(word);
      const hint=add('hint',787,0,'Я ВСЁ СКАЗАЛ!',{hidden:true,voice:'cat-279'});
      hint.draw=(c,o,t,{box,local,cat,txt,shape,line,contact,gradient,ink,white,gold,coral})=>{
        if(o.y<floor){
          contact(0,floor-o.y,344,18);
          for(let i=0;i<9;i++){
            const x=-271+i*73;
            line(white,4,x,-144,x,-184-31*sin(t*22+i));
          }
        }
        box(-313,-127,671,125,26,ink);
        box(-316,-134,677,124,26,gradient(-134,124,white,'#ffdea6',white),6);
        local(-250,-70,.1*sin(t*9),()=>{
          shape('M-51 -6L-56 -33L-35 -31L-11 -55L4 -39L42 -51L38 -19L58 -3L37 10L47 42L18 37L-14 54L-26 35L-51 45L-43 15L-57 9Z',gold,3);
          cat(true);
        });
        for(let i=-1;i<=1;i++)line(coral,6,304,-72+14*i,331,-72+28*i);
        txt(o.label,46,-71,51,ink,461);
        shape('M230 -14L260 30L268 -14','#ffdea6',5);
      };
      const extra=add('hint',1333,1,'А НЕТ.',{hidden:true,voice:'cat-280'});
      extra.draw=(c,o,t,{box,line,light,txt,gradient,white,coral})=>{
        light(0,-31,236,133,coral,.52);
        if(o.y<height(1))for(let i=-2;i<=2;i++)line(white,5,i*53,-127,i*53,-163+17*sin(t*24+i));
        box(-160,-116,320,115,22,gradient(-116,115,white,'#ffe0bd',white),6);
        line('#f8aa68',4,-113,-17,113,-17);
        txt(o.label,0,-58,49,coral,275);
      };
      const dot=art(741,1,(c,o,t,{box,txt,light,gradient,coral,ink,white,oval})=>{
        light(0,-96,171,47,coral,.59);
        box(-124,-169,248,81,18,gradient(-169,81,'#474578',ink),5);
        txt('ТОЧКА',-13,-126,43,white,184);
        const y=o.active?-34:-114;
        light(90,y,40,40,coral,.64+.24*sin(t*9));
        oval(90,y,11,11,coral);
        oval(87,y-3,3,3,white);
        box(-116,-97,232,7,3,coral);
      });
      hide(dot);
      // Три точки падают следом за спорщиком. Тень показывает место удара.
      const ellipsis=[1010,884,758].map(x=>{
        const point=art(x,1,(c,o,t,{line,oval,light,shine,gradient,coral,white,ink})=>{
          const r=35*min(1,(o.y-246)/330);
          light(0,word.y-o.y-5,88,25,coral,.72);
          oval(0,word.y-o.y-5,16+r,7,'#ed355bb5',3);
          if(!o.active){
            light(0,-82,51,103,coral,.79);
            for(let i=-1;i<=1;i++){
              const x=i*20,y=-107+(i===0?-14:0)+10*sin(t*30+i);
              line(ink,7,x,-79,x,y);
              line(white,3,x,-79,x,y);
            }
          }
          oval(0,-35,35,35,gradient(-69,68,'#ffbd91','#a81046',coral),5);
          oval(-13,-49,8,7,white);
          shine(-15,-53,7+4*sin(8*t+x));
        });
        hide(point);return point;
      });
      moving('heavy',hint,extra,...ellipsis);
      let t=0, chase=0;
      return ()=>{
        if(use(a)) {
          reveal(hint);sound('alert');sound('voice',hint.voice);
        }
        if(hint.hidden)return;
        t+=dt;
        hint.y=min(floor,229+2100*t*t);
        if(!word.hidden&&near(hint,314)&&p.y>height(1)+8)
          return kill('Спорить снизу бесполезно. Я на своём слове даже вздремнуть могу.',hint,'slam','death-34-01');
        if(word.hidden){
          if(near(hint,319)&&p.y-104<hint.y&&p.y>hint.y-134)
            return kill('Совет оказался весомым. Сначала мои слова должны улечься.',hint,'slam','death-34-02');
          if(hint.y>=floor){
            reveal(word);reveal(dot);sound('slam');flash(800,736);
          }
        }
        if(t>=.7){
          const landed=!extra.hidden&&extra.y===height(1);
          if(extra.hidden){reveal(extra);sound('voice',extra.voice);}
          extra.y=min(height(1),215+(t-.7)**2*1340);
          if(near(extra,174)&&p.y-103<extra.y&&p.y>extra.y-120)
            return kill('У шефа нашлось ещё одно слово. Первое уже лежит. Второе метит на твоё место.',extra,'slam','death-34-03');
          if(extra.y>height(1)-126)hide(a);
          if(!landed&&extra.y===height(1)){sound('slam');flash(extra.x,extra.y);}
        }
        if(!dot.hidden&&near(dot,135)){
          if(!p.crouch)return kill('Головой в точку. Под строкой места как раз на одного кота.',dot,'slam','cat-285');
        }
        if(!dot.hidden&&p.x<=1010&&!chase){chase=t;sound('alert');}
        if(chase)for(let i=0;i<ellipsis.length;i++){
          const point=ellipsis[i], age=t-chase-i*.65;
          if(age<0)break;
          reveal(point);point.y=min(word.y,315+1530*age*age);
          if(!point.active&&point.y===word.y){
            point.active=true;burst(point.x,word.y,8,'red');sound('slam');
          }
          if(near(point,50)&&p.y-(p.crouch?61:104)<point.y&&p.y>point.y-70)
            return kill('Попал под многоточие. Одна пауза в споре — и точки тебя догонят.',point,'slam','death-34-04');
        }
        if(p.x<573&&!d.active)unlock();
      };
    }],
    ['Финишная прямая','Странный светофор. На обоих огнях одно слово.',()=>{
      const ribbon=add('ribbon',780,0,'ФИНИШ'), d=door(1470);
      const a=pad(1270,1,'СТАРТ'), b=pad(255,1,'СТОП');
      shelf(1130,1360,1); shelf(100,417,1);
      const red=.78, green=1.34, finish=green+3.46;
      let t=0, photo=0, snapped=null, taken=0;
      const clock=art(780,2,(c,o,t,{box,txt,light,gradient,oval,line,ink,mint,gold,coral,white})=>{
        const col=o.go?mint:o.bad?coral:gold;
        const bright=o.go||o.bad;
        const band=bright?.81+.11*sin(12*t):.39;
        light(0,-38,262,156,col,band);
        box(-169,-83,346,104,16,'#2516367e');
        box(-173,-92,346,104,16,ink,4);
        box(-162,-81,324,82,12,gradient(-81,82,o.go?'#bbffee':o.bad?'#ffa77c':'#fff79a',o.go?'#26d798':o.bad?'#ff3e59':'#ffb32a',col),4);
        line('#fffde982',3,-149,-75,149,-75);
        for(const dir of [-1,1]){
          box(dir*181-17,-79,34,81,8,ink,3);
          for(let i=0;i<3;i++){
            const x=181*dir,y=-63+i*24;
            const lit=bright || (Math.floor(t*4)+i)%3===0;
            oval(x,y,9,9,lit?col:'#4c4a71',2.4);
            if(lit){
              light(x,y,25,25,col,.68);
              oval(x-2,y-3,3,2,white);
            }
          }
        }
        txt(o.label,0,-37,46,ink,298);
      });
      clock.label='ЗАБЕГ';
      const camera=art(1145,0,(c,o,t,{line,box,oval,shine,light,gradient,sheen,contact,white,blue,ink,coral,mint})=>{
        contact(0,-2,56);
        line(ink,10,-40,-3,0,-134,40,-3);
        line('#bcc5e6',3,-40,-6,0,-134,40,-6);
        box(-33,-170,66,34,8,gradient(-170,34,'#babeda','#716897'),4);
        box(-22,-164,44,13,4,white,3);
        box(-61,-146,122,82,12,gradient(-146,82,'#807fac','#313054'),5);
        box(-54,-137,108,16,6,'#a4a4b9');
        oval(-10,-102,34,34,gradient(-136,68,'#eee4fd','#535289'),5);
        oval(-10,-102,28,28,gradient(-130,54,'#5eeaff','#241352',blue),4);
        oval(-10,-102,15,15,ink,2.4);
        oval(-19,-111,7,7,white);
        oval(-8,-105,3,3,'#9bfeff');
        sheen(-36,-128,52,52,26,t*.47);
        const led=o.active?mint:coral;
        box(31,-132,18,14,4,led,4);
        light(40,-125,33,30,led,.64+.16*sin(t*16));
        if(photo>0&&photo<.25){
          const power=1-photo/.25;
          light(-10,-102,120,105,white,.84*power);
          shine(-10,-102,16+82*power);
        }
        if(taken){
          const k=max(0,1-(g.time-taken+g.dead)/.32);
          if(k){
            light(0,-158,222,204,white,k);
            shine(0,-158,132*k);
          }
        }
      });
      camera.reaction='photo'; hide(camera);
      // Снимок на память, даже когда фотография оказалась последней.
      art(1118,2.25,(c,o,t,{local,box,txt,skull,light,gradient,sheen,mint,ink,white,blue,coral})=>{
        if(!taken)return;
        const f=min(1,(g.time-taken+g.dead)*4);
        local(0,74-84*f-18*sin(f*PI),-.12+.11*sin(PI*f),()=>{
          light(0,-28,155,168,snapped?mint:coral,.7);
          box(-74,-111,164,197,8,'#15133780');
          box(-82,-119,164,197,8,white,5);
          box(-69,-103,138,128,5,gradient(-103,128,snapped?blue:'#85306a',snapped?mint:coral),4);
          if(snapped){
            local(0,snapped.crouch?-7:17,0,()=>{
              c.scale(snapped.face,1);
              window.drawHero(c,snapped);
            },.89);
          }else local(0,-39,0,()=>skull(0,0,white),2);
          sheen(-68,-101,136,124,5,.24*(g.time-taken));
          txt(snapped?'ГОДЕН':'ЗАСВЕТ',0,50,27,ink,137);
        },.86+.14*f);
      });
      return ()=>{
        if(!a.active&&near(ribbon,96)&&!p.crouch){
          ribbon.y=p.y;return kill('Лента тянется за прыгуном. За мышкой у самого пола она бы и не дёрнулась.',ribbon,'slam','death-35-01');
        }
        if(use(a)){
          ribbon.active=true; say('Два «Марша» на один забег. Который по счёту врёт?');
          sound('type');
        }
        if(!a.active)return;
        if(!b.active){
          const prev=t; t+=dt;
          clock.bad=t>=red&&t<green;
          clock.go=t>=green;
          clock.label=t<.39?'НА СТАРТ':t<red?'ВНИМАНИЕ':t<green+.39?'МАРШ!':seconds(finish-t)+' С';
          if(prev<red&&clock.bad)sound('alert');
          if(prev<green&&clock.go){sound('success');say('Победителя узнаю по обрывкам ленты на груди.',2.8,'cat-290');}
          if(!clock.go&&(!near(a,76)||p.jumped||p.drop||(clock.bad&&p.dir<0)))
            return kill('Фальстарт! Ты и дорогу на красный «Марш!» переходишь?',clock,'alert','cat-291');
          if(t>finish)return kill('Забег окончен. На «Стоп» времени в обрез. Даже хвостом не вильнуть.',clock,'alert','death-35-02');
          if(clock.go&&!ribbon.hidden&&near(ribbon,88)){
            if(!grounded()||p.crouch)return kill('Финиш не засчитан. У чемпиона грудь колесом, а лапы на дорожке.',ribbon,'slam','death-35-03');
            hide(ribbon);sound('paper');flash(780,664,26);g.debris(780,664,'paper');
          }
          if(ribbon.hidden&&use(b)){
            g.graze(clock,(finish-t)*310);
            reveal(camera);clock.go=false;clock.label='ФОТО';sound('success');
            say('Я на фото всегда хвостом к камере. Красивый он.',12,'cat-294');
          }
        }else if(!snapped){
          if(!photo&&p.x>548){photo=.42;sound('alert');}
          if(photo>0){
            photo-=dt;clock.bad=true;
            clock.label=photo>.16?'СНИМОК '+seconds(photo):'СЫР!';
            if(photo<=0){
              taken=g.time;flash(1145,635,35);sound('click');
              if(p.face===1)return kill('Вспышка прямо в глаза! Я бы перед вспышкой оглянулся. Так, из любопытства.',camera,'zap','death-35-04');
              // Запоминаем позу при вспышке, даже если следующий кадр покажет уже разворот.
              snapped={...p,time:g.clock,air:!p.ground,theme:g.theme,
                missAge:g.nearMiss?g.clock-g.nearMiss.t:Infinity};
              camera.active=true;clock.go=true;clock.label='КРАСАВЕЦ';unlock();
            }
          }
        }
      };
    }],
    ['Свобода','Каким знаком ты бы сократил свой рабочий день?',()=>{
      const a=pad(1260,1,'ПОДПИСЬ'), d=door(1494);
      const contract=add('window',810,0,'ОСТАТЬСЯ ДО УТРА?',{hidden:true,contract:true});
      const yes=pad(684,0,'ДА'), ok=pad(954,0,'КОНЕЧНО');
      const cross=pad(1100,2,'×'); cross.red=true;
      const minus=pad(650,2,'−');
      const upper=shelf(570,1148,2), side=shelf(1165,1390,1);
      const cat=add('cat',315,0,'ШЕФ');
      cat.draw=(c,o,t,{local,shape,line,oval,light,contact,tag,cat,coral,gold,ink,white})=>{
        const run=o.active, stride=run?sin(15*t):0;
        contact(0,-4,69);
        if(run){
          light(0,-59,116,124,coral,.53);
          for(let i=0;i<3;i++){
            const x=-63-14*sin(t*24+i),y=-16-i*18;
            line(i===1?gold:white,3,x,y,x-13-i*4,y);
          }
        }
        // Лапы поджимаются по очереди, хвост запаздывает на полшага.
        local(-28,-20,.14*cos(4*t)+.06*stride,()=>{
          const tail='M0 0C-35 5 -34 -13 -27 -22Q-19 -31 -31 -35';
          shape(tail,null,21,ink);
          shape(tail,null,13,'#ff912a');
          shape('M-29 -14L-22 -13 M-26 -24L-21 -23 M-22 -1L-19 -7',null,4,'#ba4628');
          oval(-31,-35,6,6,'#ffe9b6');
        });
        for(const s of [-1,1]){
          const x=s*24+stride*11*s,y=-10-11*max(0,s*stride);
          line(ink,23,17*s,-30,x,y);
          line('#ff9631',15,17*s,-30,x,y);
          oval(x,y,15,9,'#ffcc6d',4);
          line('#b86030',2,x-4,y,x-4,y+4);
          line('#b86030',2,x+3,y,x+3,y+4);
        }
        const bob=run?-5*Math.abs(stride):sin(5*t)*2;
        local(0,-70+bob,.079*stride,()=>cat(run),1.43);
        tag(o.label,0,-173,run?coral:gold);
      };
      const last=card(144,1,'КЛЮЧ'), top=shelf(58,382,1);
      const prize=pad(424,0,'ПРИЗ'), retry=pad(856,0,'ЕЩЁ РАЗ');
      const fake=add('door',1494,0,'ВЫХОД',{active:true});
      const alarmStart=1.18, doorStart=.31;
      let chase=0;
      const alarm=art(179,0,(c,o,t,{line,oval,shape,local,light,gradient,contact,gold,coral,white,ink})=>{
        const ringing=chase<alarmStart;
        contact(0,-2,49);
        light(0,-50,116,112,ringing?gold:coral,.7+.13*sin(t*13));
        if(ringing){
          for(let i=0;i<3;i++)local(79+39*i,-42,0,()=>{
            if(i*alarmStart<chase*3)light(0,0,43,43,gold,.75);
            line(ink,12,-7,-12,7,0,-7,12);
            line(i*alarmStart<chase*3?gold:white,6,-7,-12,7,0,-7,12);
          });
        }else for(let i=-1;i<=1;i++)line(i?white:gold,5,-58,-47+15*i,-119+i*i*19+15*sin(23*t+i),-47+15*i);
        local(0,-46+4*sin(19*t),ringing?.16*sin(47*t):(o.x-179)/42,()=>{
          shape('M-42 -18Q-41 -59 -11 -37Z M42 -18Q41 -59 11 -37Z',gold,5);
          for(const s of [-1,1])local(0,0,0,()=>{
            c.scale(s,1);
            line(white,3,28,-39,33,-36);
            if(ringing){
              const distance=5*sin(37*t);
              line(gold,5,44,-49,55+distance,-64);
              line(white,4,50,-37,64+distance,-41);
            }
          });
          oval(0,0,39,39,gradient(-37,74,'#ffb85a','#ba1951',coral),5);
          oval(0,0,30,30,gradient(-30,60,'#ffdd9e',white),4);
          for(let i=0;i<12;i++)local(0,0,i*PI/6,()=>line(ink,2.4,0,-25,0,-22));
          line(ink,6,0,-21,0,0,-13,11);
          local(0,0,t*12,()=>line(coral,3,0,-23,0,6));
          oval(0,0,5,5,ink);
        });
      });
      const modal=art(652,0,(c,o,t,{box,txt,local,cat,shine,shape,line,light,gradient,sheen,ink,white,gold,mint,coral})=>{
        for(let i=0;i<54;i++){
          const x=(i*947)%1061-485, y=(127*i+137*t)%459-487;
          local(x+sin(i+5*t)*13,y,t*6+i,()=>{
            c.scale(.33+.67*Math.abs(sin(i+8*t)),1);
            box(-3,-8,7,16,2,[coral,gold,mint,white][i%4],1.5);
          });
        }
        light(0,-202,559,336,gold,.52);
        box(-348,-393,696,388,28,ink,6);
        box(-355,-401,696,388,28,gradient(-401,388,'#ffedb9','#ffe0b0',white),7);
        box(-341,-388,668,361,18,null,3,'#ec9046');
        local(-237,-299,.11*sin(t*7),()=>{
          shape('M-43 -17L-51 -41L-17 -36L-4 -52L16 -38L49 -45L43 -16L57 0L42 11L43 33L16 32L-5 46L-20 30L-52 36L-42 9L-53 0Z',gold,2.6);
          cat(false);
        },1.64);
        local(48,-309,-.052,()=>{
          box(-208,-50,476,114,15,ink,5);
          box(-210,-57,476,114,15,gradient(-57,114,'#fff180','#ff9e22',gold),6);
          line(white,4,-192,-48,246,-48);
          sheen(-207,-54,470,108,14,t*.4);
          txt('ПОБЕДА!',28,0,73,ink,439);
        });
        txt('Ты выиграл ещё одну смену!',5,-202,36,ink,601);
        for(let i=0;i<4;i++)shine(-291+i*181,-370+12*sin(i*10+t*3),14+4*sin(t*7+i),i%2?mint:coral);
      });
      all(hide,yes,ok,cross,minus,upper,last,top,modal,prize,retry,fake,alarm);
      moving('paws',cat);
      moving('wheels',fake);
      moving('bell',alarm);
      let swapped=false;
      return ()=>{
        if(use(a)){
          all(reveal,yes,ok,cross,upper,contract);sound('alert');
          say('Два согласия внизу. Куда же я дел отказ?');
        }
        if(on(yes)||on(ok))return kill('Соглашение подписано! У этого окна чудесный карниз. Я по нему гулял.',contract,'paper','death-36-01');
        if(!cross.hidden&&!swapped&&p.x<1160){
          swapped=true; cross.label='+'; reveal(minus);flash(1100,436);
          sound('click');say('Крестик повернулся. Началась арифметика.');
        }
        if(on(cross,49))return wrongButton(cross,'Плюс одна смена. Ты же вроде собирался вычесть пару часов?','paper','death-36-02');
        if(use(minus)){
          all(hide,yes,ok,cross,minus,contract,a,cat,side);
          all(reveal,last,top,prize,retry,modal);
          sound('success');flash(722,386,39);
          say('Приз блестит. А чем ты дверь откроешь?',10,g.alternate('cat-301','fake-win'));
        }
        if(on(prize,76)||on(retry,76))
          return kill('Твой приз — ещё одна смена. Самое ценное я оставил на краю тумбы.',modal,'paper','death-36-03');
        if(use(last)){
          all(hide,upper,prize,retry,modal,side);
          reveal(cat);cat.active=true;cat.label='СТОЯТЬ!'; sound('voice','cat-323');
          d.active=true;
          sound('alert');say('Усы торчат из-за тумбы? Тебе показалось.');
        }
        if(cat.active&&!cat.hidden){
          cat.x+=dt*143;
          if(fake.hidden)cat.x=min(694,cat.x);
          skim(cat,66,floor-78);
          if(near(cat,66)&&p.y>floor-78)
            return kill(fake.hidden?'Шеф схватил за галстук. Выше края тумбы мои когти не достают.':'Повторное собеседование. Думал, я пропущу тебя и на обратном пути?',cat,'slam',fake.hidden?'death-36-04':'death-36-05');
          if(fake.hidden&&p.x>928){
            hide(top);all(reveal,fake,alarm);d.x=129;
            flash(1494,596);flash(127,596);sound('spring');
            fake.label='ВЫХОТ';say('А «выход» у нас на какую букву кончается?');
          }
        }
        if(!fake.hidden){
          chase+=dt;
          if(chase<doorStart)fake.x=1494+7*sin(chase*53);
          else{
            if(!fake.bite){fake.bite=true;sound('alert');}
            fake.x=1494-520*(chase-doorStart);
            if(!cat.hidden&&fake.x<cat.x+66){
              hide(cat);burst(cat.x,floor-71,21,'red');sound('slam');
            }
          }
          if(near(fake,77))return kill('«Выхот» съел тебя. У второй двери с диктантом получше.',fake,'slam','death-36-06');
          if(chase>=alarmStart){
            if(chase-dt<alarmStart)sound('alert');
            alarm.x+=dt*530;
          }
          skim(alarm,54,floor-85);
          if(near(alarm,54)&&p.y>floor-85)
            return kill('Опоздал домой. Меня перелетел, а будильник чем хуже?',alarm,'alert','cat-308');
        }
      };
    }]
  ];
};
