window.part2=function({g,p,dt,add,shelf,door,start,zone,low,on,near,use,unlock,kill,say,burst,sound,height,card,pad,mat,floor,hide,reveal,skim,moving}){
  const {min,max,sin,cos,PI}=Math;
  const clamp=x=>max(0,min(x,1));
  const art=(x,h,draw,front=false)=>add('art',x,h,'',{draw,front});
  const impact=(x,y,n=18)=>{g.flash=.12; burst(x,y,n);g.debris(x,y,g.theme===3?'paper':'chips'); sound('slam');};
  function bar(h,x,y,w,k,col,caption){
    h.light(x,y,w*.74,61,col,.42);
    h.box(x-w/2,y-15,w,40,9,h.ink);
    h.box(x-w/2,y-20,w,40,9,h.white,4);
    if(k>0) h.box(x-w/2+4,y-15,(w-8)*clamp(k),30,6,h.gradient(y-15,30,'#fffae77f',col,col));
    h.txt(caption,x,y,23,h.ink,w-16);
  }
  // След остаётся позади объекта и не меняет видимую кромку опасности.
  function trail(h,t,x,y,direction,spread,color){
    for(let i=0;i<5;i++){
      const k=(t*3.4+i*.39)%1, a=x-direction*(33*k+7*i);
      const b=y+(i-2)*spread;
      h.line(i%2?h.white:color,2+3*sin(k*PI),a,b,a-direction*(11+37*sin(k*PI)),b);
    }
  }
  return [
    ['Четыре эспрессо','У меня этот кофе однажды сбежал. Аж до парковки.',()=>{
      start(262);
      door(112);
      const cup=add('mug',451,1,'БЕЗ КОФЕИНА'), pump=pad(870,0,'ТОРМОЗ');
      const wall=mat(1353,158,'ПАРКОВКА');
      shelf(293,653,1);
      const gate=add('gate',1497,0);
      let pressure=0;
      const gauge=art(1040,2.52,(c,o,t,h)=>{
        const {box,ink,white,gold,coral,mint}=h;
        const pulse=sin(PI*((t*2)%1))**8;
        h.light(0,-46,262,118,pressure>.55?coral:mint,.26+pressure*.4);
        box(-158,-95,316,99,19,ink,4);
        box(-157,-98,314,96,18,h.gradient(-98,94,'#41486c',ink),4);
        box(-142,-83,285,47,8,'#12122c',3);
        for(let i=0;i<13;i++){
          const x=-137+i*21, lit=i<4+pressure*9;
          const col=i>8?coral:i>6?gold:mint;
          box(x,-78,18,37,4,lit?col:'#3a3b5a');
          if(lit){
            box(x+3,-75,12,6,2,'#fffada8c');
            h.light(x+9,-58,21,34,col,.51);
          }
        }
        h.local(-113,-20,0,()=>{
          h.shape('M0 10L-12 -2C-20 -13 -3 -20 0 -11C5 -20 20 -13 12 -2Z',coral,2.5);
          h.line(white,2,-15,-2,-6,-2,-3,-9,1,1,5,-4,15,-4);
        },.86+.25*pulse);
        h.txt('ПУЛЬС  '+Math.round(120+pressure*180),8,-20,24,pressure>.65?'#ffa794':white);
      });
      hide(gauge);
      return ()=>{
        if(use(cup)){
          g.wind=550; sound('spring'); reveal(gauge);
          say('Сам бежит! Интересно, зачем «Тормозу» пружина?',2.8,'cat-092');
        }
        if(!cup.active)return;
        if(!wall.safe){
          pressure=clamp(pressure+dt*(p.dir>0?4:-1));
          if(pressure>=1)return kill('Пульс 300. Кто ж на кофе ещё и газует?',cup,'zap','death-13-01');
          if(on(pump,54)){
            pump.label='ГАЗ'; pump.red=true; pump.y-=110;
            return kill('Тормоз оказался катапультой. А в полёте ты до «Тормоза» пятками достаёшь?',pump,'paper','death-13-02');
          }
          if(on(wall,wall.w/2)&&p.dir<0){
            wall.safe=true; g.wind=0; hide(gauge); sound('success');
            pump.label='СДАЧА'; pump.red=true; cup.label='ДВОЙНОЙ?';
            say('А бывший «Тормоз» теперь за кассира.',2.8,'cat-095');
          }
          if(p.x>1432) return kill('Впечатался в стену. Я на парковке всегда даю задний ход. А ты?',gate,'slam','death-13-03');
        } else if(!pump.active && use(pump)){
          unlock();
        } else if(on(cup,56))kill('Восьмой эспрессо. Под стол мне ещё ни разу не приносили добавку.',cup,'zap','cat-098');
      };
    }],

    ['Всё включено','Нас за столом двое. А кто заказал третий пончик?',()=>{
      start(254);
      const ds=[add('donut',463),add('donut',784,1),add('donut',1104)];
      shelf(640,917,1); shelf(1250,1540,1);
      door(108);
      const bill=pad(1402,1,'СЧЁТ');
      let n=0, chase=0, bounce=0;
      const rebound=.14;
      const jaws=art(0,0,(c,o,t,h)=>{
        const {local,oval,shape,white,ink,tag,line}=h;
        const labelX=max(116,min(o.x,1484))-o.x;
        h.contact(0,-3,102,13);
        h.light(0,bounce?-32:-80,163,bounce?57:153,h.coral,.56);
        if(bounce){
          tag('ВОЗВРАТ!',labelX,-90,h.coral);
          if(bounce>rebound)trail(h,t,83,-27,-1,8,h.gold);
          c.scale(1,.32);
        }else{
          // У кассы поднимаем реплику выше дуги прыжка.
          const lift=clamp((o.x-865)/280);
          tag('Я ЗА СЧЁТ!',labelX,-387-87*lift*lift*(3-2*lift),h.coral);
          trail(h,t,-79,-75,1,23,h.gold);
        }
        local(0,-88+4*sin(19*t),t*(bounce?-8:4),()=>local(0,38,0,()=>window.drawProp(c,'donut',t,false,o.flavor)),2.32);
        // Пончик вырастает и сам ищет, кого съесть.
        local(0,-90,0,()=>{
          for(const k of [-1,1]){
            oval(k*26,-29,19,22,white,4);
            oval(k*26+(bounce?-6:6),-27,8,11,ink);
            oval(k*26+(bounce?-3:9),-31,3,3,white);
            line(ink,8,k*9,-43,k*43,-57);
          }
          const rise=sin(t*14)*7;
          oval(0,15,51,25+rise,ink);
          oval(4,28+rise,23,7,h.coral);
          local(0,-rise,0,()=>shape('M-42 2L-32 19L-22 2L-11 19L0 2L11 19L22 2L33 19L42 2Z',white,2));
        });
      });
      jaws.bright=true; // Пончик катится перед тумбой и кнопкой на ней.
      hide(jaws);
      moving('wheels',jaws);
      return ()=>{
        if(!bill.active){
          for(const a of ds) if(use(a,45)){
            n++;
            if(n===3)return kill('Доел последний. У нас за обед платит тот пончик, что уцелел.',a,'paper','cat-100');
            hide(a); sound('take'); say(n===1?'Это за тебя. А за меня?':'Слышишь? У последнего живот урчит.');
          }
          if(use(bill,62)){
            if(n<2)return kill('Не добрал калорий. В чеке порция на каждого. Я тоже считаюсь!',bill,'paper','death-14-01');
            const meal=ds.find(x=>!x.active); hide(meal);
            jaws.x=meal.x; jaws.flavor=meal.x; reveal(jaws); sound('alert');
            say('Эти чаевые сами катятся к кассе. И щёлкают зубами.',2.8,'cat-104');
          }
        }
        if(bounce&&!jaws.hidden){
          // От стены пончик возвращается блином. Верх тумб теперь безопасен.
          bounce+=dt;
          if(bounce>rebound)jaws.x-=dt*830;
          skim(jaws,87,floor-53);
          if(near(jaws,87)&&p.y>floor-53)return kill('Возврат по чеку. От стены вернулся блин. До верха тумбы не достаёт.',jaws,'slam','death-14-02');
          if(jaws.x< -100){hide(jaws); unlock(); sound('paper');}
        }else if(!jaws.hidden){
          chase+=dt;
          jaws.x+=min(1,chase*4.5)*530*dt;
          skim(jaws,84,floor-167);
          if(near(jaws,84)&&p.y>floor-167)
            return kill(p.y===height(1)?'Пончик достал и до кассы. Хорошее место для взлёта ты выбрал. А сам взлёт?':'Закуска съела тебя. С пола этот пончик выглядит куда выше, чем с тумбы.',jaws,'slam',p.y===height(1)?'death-14-03':'death-14-04');
          if(jaws.x>=1500){bounce=dt; impact(1540,floor-45); sound('spring');}
        }
      };
    }],

    ['Красный кран','Кто перепутал наклейки на кранах? А что сразу я?',()=>{
      start(277); door(111,1);
      const cooler=add('cooler',822,0), red=pad(356,1,'КИПЯТОК'), blue=pad(1302,1,'ХОЛОД');
      red.red=true;
      shelf(16,445,1); shelf(1214,1555,1);
      const tap=card(1388,2,'ПРОБКА');
      const top=shelf(1235,1535,2);
      hide(top); hide(tap);
      let fill=0, motion=0, ride=0;
      const shock=.34;
      const water=art(0,0,(c,o,t,h)=>{
        const {box,oval,line,shape,local,white,ink}=h;
        box(0,0,1600,130,0,h.gradient(0,93,'#5ff1ffcb','#3535c8d8','#148de4c8'));
        for(let x=0;x<=1600;x+=60){
          const y=4*sin(x*.02+t*4);
          oval(x,y+7,34,13,'#43b9ff');
          line('#cef7ff',5,x-19,y-2,x,y-5,x+15,y-4);
          line('#ddfcff93',3,x+4,28+y,x+26,26+y);
          const f=(t*.69+x*.0137)%1;
          oval(x+14+sin(t*3+x)*8,92-f*83,2+3*f,2+3*f,'#d4ffff5c',2,'#d6fbffbd');
          if(x%180===0)h.shine(x+3,y,6+3*sin(t*4+x),white);
        }
        h.light(832,0,113,78,'#b4ffff',.46+.15*sin(t*10));
        local(833,17,sin(t*4)*.1,()=>{
          shape('M-16 -23V-53H16V-23Q17 -4 0 0Q-16 -4 -16 -23Z',white,4);
          line(ink,5,-7,-54,-7,-64);line(ink,5,7,-54,7,-64);
          line(ink,6,0,-1,0,20,45,33);
          shape('M5 -49L-8 -33L1 -33L-4 -21L11 -38H2Z','#ffc820',2);
          h.shine(-7,-66,6+4*sin(t*10));
        });
      });
      // Утка двигается вместе с настоящей односторонней платформой.
      const raft=shelf(490,718,1); raft.hidden=true; raft.invisible=true;
      const duck=art(604,1,(c,o,t,h)=>{
        const {box,oval,line,txt,white,gold,ink}=h;
        const surface=water.y-o.y;
        if(surface<95)oval(0,surface+10,151,17,'#17428857');
        oval(0,44,114,49,h.gradient(-3,96,'#fff485','#f39022',gold),5);
        box(-112,-1,224,29,13,'#ffe381',4);
        line('#fffbc9',5,-95,6,95,6);
        h.local(0,0,0,()=>{
          c.scale(motion||1,1);
          h.local(-3,46,.08*sin(t*5),()=>{
            oval(0,0,57,23,h.gradient(-23,46,'#ffcb41','#f77922'),4);
            oval(-18,-9,23,6,'#ffec93');
            line('#d36a1e',3,-46,4,-33,8,-19,8);
          });
          h.local(95,-8+2*sin(t*4),.065*sin(t*6),()=>{
            oval(0,0,40,40,h.gradient(-40,80,'#fff58f','#f59024',gold),5);
            oval(29,12,29,11,'#ff8441',4);
            line('#ffd18c',3,20,7,37,7);
            oval(9,-9,9,10,ink);
            oval(12,-13,3,3,white);
            oval(-12,8,9,6,'#ff9866');
            h.shape('M-31 -8Q-28 -27 -8 -31',null,5,'#fffcc9');
          });
          if(motion)for(let i=0;i<6;i++){
            const f=(ride*2.7+i*.17)%1, s=6*(1-f);
            oval(-86-70*f,surface+8-42*sin(f*PI),s,s*1.25,white);
          }
        });
        if(surface<92){
          c.save();
          c.beginPath();c.ellipse(0,44,114,49,0,0,2*PI);c.clip();
          box(-115,surface,230,55,0,h.gradient(surface,45,'#62d8ff54','#1f73dbba'));
          c.restore();
          oval(0,surface+4,118,7,null,3,'#ecffffbf');
        }
        // Шашечки и название на борту остаются видны под ногами пассажира.
        box(-94,1,160,26,6,gold,3);
        for(const x of [-89,45])for(let i=0;i<4;i++)
          box(x+i%2*8,6+Math.floor(i/2)*8,8,8,0,(i===1||i===2)?white:ink);
        txt('ТАКСИ',-14,14,20,ink,106);
      });
      const fault=art(0,1,(c,o,t,h)=>{
        const {box,line,shape,local,gold,coral,white}=h;
        c.scale(motion,1);
        const live=ride>=shock;
        // Контакты стоят на кромке сиденья, за пассажиром и над вывеской.
        box(-25,-21,138,18,5,live?coral:gold,4);
        for(let x=-15;x<103;x+=20)line(h.ink,5,x,-8,x+8,-16);
        if(live){
          h.light(44,-52,122,130,coral,.7);
          box(-25,-108,138,87,5,'#ff315353',3,coral);
          for(let x=-2;x<100;x+=46){
            const bolt=[x,-107,x-15*sin(50*t+x),-72,x+11,-50,x-10,-21];
            line(coral,14,...bolt);line(white,6,...bolt);
            h.shine(x,-107,10+6*cos(t*25+x));
          }
        }else{
          line(h.ink,11,-21,-31,109,-31);
          line(coral,6,-21,-31,-21+130*ride/shock,-31);
          h.light(44,-77,70,69,gold,.57);
          local(44,-77,.15*sin(t*26),()=>
            shape('M-3 -33L-27 4H-5L-9 30L23 -11H4L13 -33Z',gold,5));
        }
      });
      hide(fault);
      moving('electric',fault);
      hide(water); hide(duck);
      function board(x){duck.x=x; raft.a=x-114; raft.b=x+114;}
      return ()=>{
        if(on(blue,62))return kill(red.active?'Горячий кран всё ещё горячий. Пробки, знаешь ли, всплывают. Даже над кипятком.':'Синий — кипяток. А у второго крана я вчера усы отморозил.',cooler,'zap',red.active?'death-15-01':'death-15-02');
        if(use(red)){
          sound('spring'); hide(cooler);
          reveal(duck); reveal(raft); reveal(water); reveal(tap); reveal(top);
          blue.label='ПОДОГРЕВ';
          say('Пока пассажир стоит, такси тоже стоит.',2.8,'cat-111');
        }
        if(!red.active || g.exit.active)return;
        fill=min(1,fill+dt*2.85);
        water.y=floor-86*fill;
        if(p.y>water.y+8)return kill('Кулер дал ток. У меня лапы сухие. Я ехал на том, кто крякает.',water,'zap','death-15-03');
        if(!motion&&on(duck,125)&&p.crouch&&
          (!tap.active&&duck.x===604 || tap.active&&duck.x===1058)) {
          motion=tap.active?-1:1; ride=0; reveal(fault);
          sound('alert'); say('В этом такси самые дорогие места у хвоста.',2.8,'cat-113');
        }
        if(motion){
          if(!p.crouch || !on(duck,130))return kill('Слетел с рейса. Билетов на стоячие места утка не продаёт.',duck,'paper','death-15-04');
          const x=max(604,min(1058,duck.x+motion*dt*505));
          p.x+=x-duck.x; board(x);
          fault.x=x; ride+=dt;
          if(ride>=shock&&ride-dt<shock)sound('zap');
          if(ride>=shock&&(p.x-x)*motion> -25)
            return kill('Такси с искрой. У клюва щекотно. А с другого конца хоть спи.',fault,'zap','death-15-05');
          if(x===604||x===1058){motion=0; hide(fault); sound('success'); burst(x,floor-80);}
        }
        if(use(tap)){say('Пробке пора домой. Куда теперь повернётся утка?',2.8,'cat-116');}
        if(tap.active && on(red,57)){
          hide(water); hide(duck); hide(raft); p.carry=false; unlock();
        }
      };
    }],

    ['Микроволновка','У гриля есть холодное местечко. Жаль, оно бегает.',()=>{
      const power=pad(1290,0,'РАЗОГРЕВ'), fork=card(262,1,'ВИЛКА'), rack=pad(497,0,'МОЙКА');
      start(1080); door(1471); shelf(125,398,1); hide(fork); hide(rack);
      const radius=68, vent=98, spark=.47, discharge=1.12;
      let sec=0, hot=false, dir=-1;
      // Холодное окно движется со скоростью бега, под грилем — со скоростью приседа.
      const lane=art(power.x,0,(c,o,t,h)=>{
        const {box,line,local,light,ink,gold,mint,white,coral}=h;
        const color=hot?mint:gold;
        for(const s of [-1,1])local(s*radius,0,0,()=>{
          c.scale(s,1);
          box(0,-274,1600,274,0,h.gradient(-274,274,'#ff401200','#ff330a70'));
          box(0,-15,1600,15,0,coral,3);
          for(let x=14;x<1600;x+=36)line(ink,6,x,-12,x+11,-3);
          light(0,-122,40,208,color,.58);
          for(let y=-260;y<-16;y+=27)line(color,6,0,y,0,y+15);
        });
        box(-radius,-15,radius*2,15,0,color,3);
        local(0,-407,0,()=>{
          c.scale(dir,1);
          for(const x of [-35,0,35]){
            line(ink,17,x-8,-14,x+7,0,x-8,14);
            line(x===35*(Math.floor(t*9)%3-1)?white:color,9,x-8,-14,x+7,0,x-8,14);
          }
        });
      });
      const oven=art(850,1,(c,o,t,h)=>{
        const {box,oval,tag,line,local,white,ink,coral,gold,mint}=h;
        box(-139,-9,278,23,6,ink);
        for(let x=-90;x<=90;x+=18)box(x-5,-3,10,11,3,hot?coral:'#686c96');
        if(hot){
          const end=floor-o.y-70;
          box(-vent,14,vent*2,end-14,0,h.gradient(14,end-14,'#ff5112ac','#ffd05262'));
          for(let x=-84;x<=84;x+=24){
            const f=(t*4+x/89+1)%1;
            line(white,5,x,16,x+6*sin(14*t+x),33,x-4*sin(16*t+x),end-7*f);
          }
          line(coral,5,-vent,end,vent,end);
        }
        if(hot)h.light(-18,-92,298,243,'#ff6626',.81+.14*sin(t*16));
        local(0,0,hot?.046*sin(t*53):0,()=>{
          box(-124,-159,248,152,16,'#7870a3',6);
          box(-124,-159,239,142,14,h.gradient(-159,142,white,'#9b9bc2','#e1e9fa'),5);
          h.shape('M-120 -63L-116 -36Q-116 -21 -99 -21L95 -23L111 -36V-63L99 -30H-102Z','#8080ab');
          for(let x=-97;x<21;x+=10)box(x,-32,7,5,2,ink);
          for(let y=-122;y<-30;y+=12)line(ink,2.1,117,y,120,y-3);
          line(ink,2.6,43,-145,43,-25);
          line(white,4,-109,-152,101,-152);
          for(const x of [-93,91])box(x-10,-9,20,7,2,ink);
          box(-107,-142,144,104,11,hot?h.gradient(-141,105,'#ae3020','#ffbd43','#ff752c'):h.gradient(-141,104,'#333763',ink),5);
          if(hot)h.light(-36,-85,111,85,'#ffe355',.8);
          h.shape('M-102 -55L-87 -67H13L24 -55L18 -45H-93Z','#2e114575');
          oval(-39,-56,58,8,hot?'#ffcd71':'#6e75a2',2);
          oval(-39,-56,47,5,hot?'#ff9040':ink);
          for(let i=0;i<5;i++)line(hot?'#ffdc97':'#61618b',2.2,-90+i*17,-131,-82+i*17,-131);
          line(ink,10,26,-129,26,-51);
          line(white,5,26,-125,26,-58);
          const flip=cos(sec*11)*33;
          local(-36,-68,0,()=>{
            local(flip/2,-9,.04*sin(t*9),()=>{
              // Подрумяненная ножка с косточкой вращается с тарелкой.
              local(10,-6,-.49,()=>{
                h.shape('M0 -3H16C19 -14 30 -9 25 -2C34 3 28 11 17 4H0Z','#ffe4b2',2.6);
                line(white,2,15,-1,22,-4);
              });
              h.shape('M-28 1Q-28 -18 -9 -18Q8 -18 15 -10Q23 -2 9 6Q-25 16 -28 1Z',
                h.gradient(-18,27,'#ffd651','#a22c15','#ff6f1c'),3.5);
              h.shape('M-23 -7Q-16 -19 -4 -15L-12 -12L-9 -10Z','#fff2ab');
              h.shape('M-15 -4L-11 0 M-5 -9L0 -4 M3 -10L7 -7',null,2.6,'#a63614');
            });
            h.shape('M-54 -6H48L33 8H-41Z',h.gradient(-6,14,white,'#88b6d7'),3);
            line(white,2.4,-39,-2,31,-2);
            if(hot)for(let i=0;i<3;i++){
              const f=(t*1.95+i/3)%1;
              local((i-1)*15+sin(t*12+i)*3,-25-31*f,0,()=>{
                c.globalAlpha=sin(f*PI);
                h.shape('M0 0Q-5 -4 0 -7Q5 -10 0 -14',null,3,white);
              });
            }
          });
          for(let y=-124;y<-50;y+=8)for(let x=-96;x<17;x+=8)oval(x,y,1.12,1.12,'#150c2c50');
          h.shape('M-100 -81L-51 -138H-22L-99 -49Z M-89 -42L-9 -138H5L-74 -42Z','#e7f8ff30');
          box(49,-143,55,35,5,ink);
          line('#7779a6',2,55,-139,94,-139);
          const lights=hot?1+Math.floor(t*11)%5:0;
          for(let i=0;i<5;i++)box(55+i*10,-103,6,3,1,i<lights?coral:'#535575');
          h.light(76,-124,43,29,hot?coral:mint,.27);
          h.txt(hot?'0:01':'0:00',76,-124,18,hot?'#ff8b76':mint,46);
          for(const y of [-83,-47]){
            oval(74,y+2,15,14,'#55537c',2);
            oval(74,y,13,13,h.gradient(y-13,26,hot?'#ff8b67':'#ffed76',hot?'#c70535':'#fe8c0c'),3.2);
            local(74,y,(hot?2.45:.5)+(y===-83?.62:0),()=>line(ink,3.8,0,-10,0,-3));
            line(white,2.6,66,y-4,69,y-7);
            for(let j=0;j<4;j++)line(ink,2,93,y-8+j*5,97,y-8+j*5);
          }
          if(hot)local(0,0,0,()=>{
            for(let k=0;k<3;k++){
              const f=(t*2.35+k/3)%1;
              c.globalAlpha=1-f;
              oval(-4,-85,128+91*f,84+79*f,null,6-3*f,gold);
            }
          });
          if(power.active)tag(o.label,0,-213,hot?coral:mint,315,27);
        });
      });
      const plate=art(0,0,(c,o,t,h)=>{
        const {local,light,oval,line,shape,white,gold,ink,coral}=h;
        light(0,-31,127,82,coral,.85);
        trail(h,t,dir*44,-29,dir,6,gold);
        local(0,-35,o.x/35,()=>{
          oval(0,0,36,36,white,5);oval(0,0,28,28,coral,3);
          oval(0,0,19,19,gold,3);line(ink,4,-18,-2,-7,7,5,-5,19,5);
          shape('M-28 -8Q-21 -31 5 -29L6 -23Q-17 -24 -22 -7Z',white);
        });
      },true);
      hide(lane); hide(plate);
      moving('fly',plate);
      art(fork.x,1,(c,o,t,h)=>{
        if(!fork.active||rack.active)return;
        const {line,light,coral,gold,white}=h;
        bar(h,0,-204,286,1-sec/discharge,coral,'ДО ЗАМЫКАНИЯ');
        light(0,-13,204,82,coral,.6);
        line(gold,8,-137,-7,-137+273*clamp(sec/spark),-7);
        if(sec>=spark)for(let i=-135;i<=115;i+=25){
          const y=-32-24*sin(t*47+i);
          line(coral,12,i,-7,i+16,y,i+25,-7);
          line(white,5,i,-7,i+16,y,i+25,-7);
        }
      },true);
      function heat(button,direction){
        sec=0; dir=direction; lane.x=button.x; reveal(lane);
        oven.label=dir<0?'РАЗОГРЕВ':'ГОТОВО';
        sound('type');
      }
      function serve(x){
        plate.x=x; reveal(plate); sound('spring');
      }
      return ()=>{
        if(use(power)){
          heat(power,-1); reveal(fork); say('А у зелёной полоски даже сыр не плавится.');
        }
        if(!power.active)return;
        sec+=dt;
        if(fork.active&&!rack.active){
          if(sec>=spark&&sec-dt<spark){sound('zap');burst(fork.x,fork.y,16);g.debris(fork.x,fork.y,'electric');}
          if(sec>=spark&&p.y<floor-36)
            return kill('Вилка под напряжением. Полка уже искрит, а до пола искры не долетают.',oven,'zap','death-16-01');
          if(sec>=discharge)
            return kill('Короткое замыкание! Вилку бы отмыть. До чего ж низкая у нас мойка!',oven,'zap','death-16-02');
          if(p.crouch&&use(rack,65)){
            p.carry=false; heat(rack,1); unlock(); sound('voice','cat-125');
          }
          return;
        }
        if(sec<(dir<0?.24:.16))return;
        if(!hot){
          hot=true; oven.label=dir<0?'ГРИЛЬ':'ПОВТОРНЫЙ НАГРЕВ'; sound('alert');
          if(dir<0)serve(oven.x+vent);
        }
        const from=lane.x;
        lane.x+=dir*dt*(Math.abs(lane.x-oven.x)<vent+22?170:300);
        if(from<oven.x&&lane.x>=oven.x)serve(1638);
        if(!near(lane,radius))
          return kill('Сам стал обедом. С двух сторон жарит. А между полосками сквозняк.',oven,'zap','death-16-03');
        if(near(oven,vent)&&!p.crouch)
          return kill('На пару вкуснее! Я там даже усы к полу прижимаю.',oven,'alert','death-16-04');
        if(!plate.hidden){
          plate.x-=dir*dt*640;
          skim(plate,59,floor-70);
          if(near(plate,59)&&p.y>floor-70)
            return kill('Летающая тарелка. Тарелка-то высоты боится. Едва выше тапок летит.',plate,'slam','death-16-05');
          if(plate.x>1680||plate.x< -80)hide(plate);
        }
        if(use(fork)){
          sec=0; hot=false; hide(lane); reveal(rack); oven.label='ГОТОВО';
          say('Кто у нас моет вилки? У меня лапки!',2.8,'cat-124');
        }
      };
    }],

    ['Доставка','Я однажды видел летающий суп. С потолка слизывал.',()=>{
      start(242); door(111);
      const tray=add('box',1348,2,'СУП'), counter=pad(370,0,'ОБЕД');
      shelf(842,1172,1); shelf(1076,1521,2);
      const rug=mat(682,176,'СУХО');
      const soup=art(0,0,(c,o,t,h)=>{
        const {box,oval,line,local,shape,white,gold,coral,mint}=h;
        const tilt=sin(t*12)*.045*p.run;
        if(g.dead){
          const k=clamp(g.dead/.45);
          for(let i=0;i<7;i++){
            const y=117*k*k-(103+i*8)*sin(PI*k);
            oval((i-3)*(12+36*k),y-44,5,9,i%2?gold:'#fc712a',2);
          }
        }
        const dtLand=p.touchdown&&!p.crouch?clamp((t-p.touchdown.t)/.175):1;
        const settle=dtLand===1?0:17*sin(PI*Math.sqrt(dtLand))*p.touchdown.force;
        local(5*p.face*p.run,-28+settle,g.dead?g.dead*5:tilt,()=>{
          h.light(0,-16,82,58,'#ffa744',.47);
          shape('M-51 -7H51Q41 29 18 29H-18Q-41 29 -51 -7Z',h.gradient(-7,36,white,'#a5a4ce'),5);
          shape('M-44 1H44L38 11H-38Z',coral);
          line('#fff0cb',3,-33,12,-26,20);
          oval(0,-7,51,13,gold,4);
          local(0,-8,-tilt*1.45,()=>{
            oval(0,0,43,9,'#fe8c33');
            for(const [x,y,col] of [[-21,-4,mint],[19,-5,mint],[6,-4,white]])
              box(x+3*sin(t*7+x),y,10,6,2,col);
            oval(-32,-2,5,2,'#ffef9a');
          });
          line(h.ink,9,23,-7,39,-40);
          line(white,4,23,-7,39,-40);
          for(let i=0;i<3;i++){
            const f=(i/3+t*1.37)%1;
            c.globalAlpha=sin(f*PI);
            oval(i*14-20+3*sin(t*8+i),-17-f*33,6,11,white);
          }
        });
      },true);
      hide(soup);
      const tip=card(235,0,'ЧАЕВЫЕ'); hide(tip);
      let high=0;
      const delivery=3.55;
      art(counter.x,2,(c,o,t,h)=>{
        if(!tray.active||counter.active)return;
        const left=1-(g.clock-tray.activatedAt)/delivery;
        bar(h,0,-76,270,left,left<.3?h.coral:h.gold,'СУП ОСТЫВАЕТ');
      });
      return ()=>{
        if(!tray.active){
          if(on(rug,83)){
            rug.label='ЛИПУЧКА';
            return kill('Ковёр прилип к ботинкам. А тень твоя пролетела над ковром и не приклеилась.',rug,'paper','death-17-01');
          }
          if(use(tray)){
            hide(tray); reveal(soup); p.carry=true; sound('take');
            rug.label='МАСЛО'; high=p.y;
            sound('voice','cat-129');
          }
        }
        if(tray.active&&!counter.active){
          soup.x=p.x; soup.y=p.y-(p.crouch?64:118);
          if(p.jumped)return kill('Залил супом потолок. Мне казалось, с полки и так всё отлично падает.',soup,'paper','death-17-02');
          if(p.ground){
            if(p.y-high>155)return kill('Суп прыгнул на два этажа. А я для кого там ступеньку оставил?',soup,'slam','cat-131');
            high=p.y;
          }
          if(on(rug,95)&&!p.crouch)return kill('Скользко! У меня по маслу лучше всего скользит пузо.',rug,'slam','death-17-03');
          if(g.clock-tray.activatedAt>=delivery)
            return kill('Обед остыл. Ты на сухом полу тоже ползёшь? А я тут голодаю!',soup,'paper','cat-133');
          if(use(counter,67)){
            hide(soup); p.carry=false; unlock(); reveal(tip);
            say('Чаевые? Не помню, чтобы я их кому-то давал.');
          }
        }
        if(on(tip,42))return kill('Чаевые вычли из зарплаты. Ты же сам за вычет каблуком расписался.',tip,'paper','death-17-04');
      };
    }],

    ['Котлетный отдел','Белый кончик хвоста у меня вместо дверного звонка.',()=>{
      start(234); door(111);
      const boss=add('cat',755,0,'ШЕФ'), fish=card(1394,1,'РЫБА'), dish=pad(1009,0,'МИСКА');
      shelf(1260,1531,1);
      let tuckedAt;
      boss.draw=(c,o,t,h)=>{
        const {line,oval,tag,shape,local,gradient,contact,ink,white,gold,coral}=h;
        const tuck=tuckedAt===undefined?0:clamp((g.time-tuckedAt)/.22);
        const lift=floor-o.y, wag=sin(t*5), bob=sin(4*t);
        const cream='#fff3d4', stripe='#b94420';
        const fur=gradient(-88,89,'#ffde65','#eb5723','#ff9e1d');
        contact(-9,lift-3,85-lift*.14,9);
        if(tuck<1)contact(-156,-4,102*(1-tuck),7);
        // Хвост растёт за дальней лапой. После прыжка герой видит, как кот его подбирает.
        local(-45,-28,.036*wag+tuck*(1.02+.1*wag),()=>{
          c.scale(1-.55*tuck,1-.16*tuck);
          const plume='M14 -9C-24 13 -46 -54 -106 -33Q-120 -30 -134 -27L-126 -35Q-156 -31 -167 -48C-183 -76 -211 -60 -207 -36Q-204 -14 -183 -3L-193 -3Q-171 18 -133 16L-141 21Q-104 23 -78 13C-42 6 -29 38 14 15Z';
          shape(plume,gradient(-57,81,'#ffe479','#e45b24','#ffae24'),6);
          shape('M-186 -9Q-160 10 -122 4Q-95 -3 -72 0Q-114 19 -156 12Q-171 10 -186 -9Z','#ff8420');
          shape('M-110 -29Q-100 -15 -105 -2Q-88 -12 -90 -34Q-99 -34 -110 -29M-67 -29Q-62 -15 -72 -6Q-54 -7 -50 -20Z M-145 -27Q-147 -13 -135 -3Q-133 -17 -126 -25Z',stripe);
          shape('M-204 -37C-207 -57 -185 -70 -170 -46Q-163 -35 -150 -32L-167 -26L-156 -17L-177 -18L-169 -4Q-202 -12 -204 -37Z',gradient(-61,56,white,'#ffdda0'));
          shape('M-196 -35Q-197 -50 -185 -51 M-90 -28Q-79 -28 -71 -24',null,5,'#fff6b8');
        });
        if(o.active)h.light(0,-77,137,147,coral,.47);
        local(0,0,0,()=>{
          c.scale(1,1+.025*bob);
          shape('M-69 -8Q-84 -32 -56 -57L-32 -88H34Q60 -49 48 -22Q36 1 -21 -2Z',fur,5);
          oval(3,-39,31,34,cream);
          shape('M-58 -47L-36 -39L-64 -34M-68 -28L-43 -21L-68 -18',stripe);
          for(const dir of [-1,1])local(dir*26,-12+dir*min(8,lift*.08),dir*.08,()=>{
            oval(0,-13,15,21,fur,4);
            oval(0,0,20,11,cream,4);
            for(const x of [-5,5])line('#cd8a61',2.4,x,4,x,8);
          });
        });
        local(0,-112+3*bob,o.active?.055*sin(23*t):.04*wag,()=>h.cat(o.active),1.37);
        tag(o.label,0,-203,o.active?coral:gold);
      };
      dish.draw=(c,o,t,h)=>{
        const {box,oval,line,local,shape,gradient,ink,mint,white,coral}=h;
        h.contact(0,-3,79,8);
        const color=o.active?mint:coral;
        shape('M-56 -41H56L70 -10Q72 -2 62 -2H-62Q-72 -2 -70 -10Z',gradient(-41,40,color,o.active?'#15897e':'#c32346'),5);
        oval(0,-40,57,12,white,5);
        oval(0,-39,48,7,o.active?'#fc9e27':'#482b56',2);
        if(o.active)local(0,-47,0,()=>{
          shape('M-35 -1Q-19 -25 12 -5L33 -15V7L13 1Q-12 11 -35 -1Z',mint,4);
          oval(-20,-5,3,3,ink);
        });
        box(-69,-10,138,9,4,color,4);
        oval(0,-18,8,5,white);
        for(const x of [-9,0,9])oval(x,x?-24:-26,3,3,white);
        line(white,3,-54,-20,-50,-28);
        if(!o.active)h.tag(o.label,0,-88,white);
      };
      const bone=art(760,0,(c,o,t,h)=>{
        const {oval,line,shape,local,white,ink}=h;
        trail(h,t,-68,-108,1,9,h.gold);
        h.light(0,-107,116,43,h.gold,.45);
        local(0,-108,.06*sin(t*24),()=>{
          line(ink,14,-63,0,47,0);
          line(white,7,-63,0,47,0);
          for(let x=-13;x<=28;x+=19){
            line(ink,8,x+8,-18,x,0,x+8,18);line(white,4,x+8,-18,x,0,x+8,18);
          }
          shape('M-56 -19L-29 -17L-24 0L-29 17L-56 19L-70 0Z M42 0L70 -19V19Z',h.gradient(-19,38,white,'#b1cef3'),4);
          oval(-48,-4,5,5,ink);
          h.shine(64,-15,10+4*cos(t*17));
        });
      },true);
      hide(bone);
      moving('fly',bone,dish);
      moving('paws',boss);
      let hunger=0, fed=0, leap=0, takeoff=0, mealVoice;
      const flight=.43;
      const mark=art(0,0,(c,o,t,h)=>{
        const {oval,line,coral,gold}=h;
        const f=clamp(leap/flight);
        h.light(0,-24,157,49+24*f,coral,.84);
        h.box(-83,-81,166,76,3,h.gradient(-81,76,'#ff424600','#ff203792'));
        oval(0,-8,83,15,'#ff31536e',4,coral);
        oval(0,-8,43+14*sin(t*13),8,null,3,h.white);
        const r=84+72*(1-f);
        for(const k of [-1,1]){
          line(h.ink,12,k*r,-64,k*(r-18),-47,k*r,-30);
          line(gold,7,k*r,-64,k*(r-18),-47,k*r,-30);
        }
      });
      hide(mark);
      return ()=>{
        if(tuckedAt===undefined){
          if(low(504,689))return kill('Хвост не коврик. Пусть уж на хвост мне падает только твоя тень.',boss,'slam','cat-137');
          if(p.x>732){tuckedAt=g.time; boss.label='ГОЛОДЕН'; sound('spring');sound('reaction','cat-314',true);}
        }
        if(use(fish)){
          boss.label='МОЁ!'; sound('voice','cat-315'); boss.active=true; say('Миска сама подставится. Рыба у нас летучая?');
        }
        if(fish.active&&!dish.active){
          hunger+=dt;
          dish.x=1009-99*sin(hunger*3.87);
          if(hunger>1.13)boss.x+=525*dt;
          if(near(boss,84))return kill('Слишком медленная рыба пошла. Свежая рыба с края прилавка сама в миску летит.',boss,'slam','death-18-01');
          if(on(dish,68)){
            if(!p.landed)return kill('Пнул миску сбоку. Я заказывал летучую рыбу. А эта пешком пришла.',dish,'slam','death-18-02');
            use(dish,68); p.carry=false; boss.label='АПЧХИ…'; boss.active=false;
            mealVoice=g.alternate('cat-312','cat-316');
            if(mealVoice==='cat-312')sound('reaction',mealVoice,true);
            say('Апчхи… У нас тут косточка на высоте твоего носа.');
          }
        }
        if(dish.active && !g.exit.active){
          fed+=dt;
          if(fed>=.21 && bone.hidden && !leap){
            reveal(bone); bone.x=boss.x; boss.label='ТЬФУ!'; sound('spring'); burst(boss.x,floor-95);
            if(mealVoice==='cat-316')sound('reaction',mealVoice,true);
          }
          if(!bone.hidden){
            bone.x+=dt*910;
            if(!p.crouch)skim(bone,91,floor-113);
            if(near(bone,91) && p.y>floor-113&&!p.crouch)
              return kill('Кость вышла на уровне глаз. Котята ещё ни разу не пострадали. Везёт мелким.',bone,'paper','death-18-03');
            if(bone.x>1662)hide(bone);
          }
          // Цель появляется, когда уже можно встать — дальность броска меняется с местом кормления.
          if(leap || (fed>=.57&&bone.x>p.x+91)){
            if(!leap){
              takeoff=boss.x; mark.x=p.x; reveal(mark);
              boss.label='ДЕСЕРТ!'; sound('voice','cat-317'); boss.active=true; sound('alert');
            }
            leap+=dt;
            const u=clamp(leap/flight);
            boss.x=takeoff+(mark.x-takeoff)*u;
            boss.y=floor-235*sin(u*PI);
            if(leap>=flight&&leap-dt<flight)impact(mark.x,floor);
            if(leap>=flight)skim(mark,83,floor-110);
            if(leap>=flight&&near(mark,83)&&p.y>floor-110)
              return kill('Попал под раздачу. Целюсь в твою тень. В полёте уже не передумаю.',boss,'slam','death-18-04');
            if(leap>flight+.21){hide(mark); unlock(); boss.active=false; boss.label='МУР'; sound('voice','cat-318');}
          }
        }
      };
    }],

    ['Встреча стоя','У меня все планы сбываются. Пишу задним числом.',()=>{
      const chair=add('chair',789,0,'САДИСЬ'), plan=pad(328,1,'ПЛАН'), fact=pad(1244,1,'ФАКТ');
      door(1471);
      shelf(156,478,1); shelf(1078,1381,1);
      let talking=0, applause=0, beat=0, gap=0, high=false;
      // Три хлопка с разным замахом. Рисунок и столкновение используют один зазор.
      const beats=[.42,1.08,1.74], swing=.35;
      const speech=art(790,2,(c,o,t,h)=>{
        bar(h,0,-94,378,talking,h.mint,'ДОКЛАД   '+Math.floor(100*talking)+'%');
        if(talking===1)h.tag('АПЛОДИСМЕНТЫ!',0,-32,h.gold,411,30);
      });
      hide(speech);
      const palms=art(790,0,(c,o,t,h)=>{
        const {box,oval,line,local,shape,white,ink,blue,gold}=h;
        const y=high?-135:-52, delta=applause-beats[beat];
        if(delta>=0&&delta<.22){
          const f=delta/.22;
          h.light(0,y,188,144,gold,1-f);
          for(let i=high?5:0;i<10;i++)local(0,y,PI*i/5,()=>{
            c.globalAlpha=1-f;
            c.translate(55+75*f,0);
            shape('M0 0L45 -14L27 0L71 -2L43 8Z',gold,3);
          });
        }
        // Обе руки нацелены в центр сцены.
        for(const k of [-1,1])local(0,0,0,()=>{
          c.scale(k,1);
          h.contact(gap+138,-5,172,13);
          local(gap,y,0,()=>{
            if(delta>-swing&&delta<0)trail(h,t,283,0,-1,13,blue);
            box(121,-38,169,72,16,h.gradient(-38,72,'#6cabff','#39269b',blue),6);
            for(let i=0;i<4;i++)line('#a1bffa5c',2,152,-28+i*16,282,-28+i*16);
            line('#bde7ff',4,157,-31,267,-31);
            shape('M140 -30L211 -21L140 -16Z M140 24L192 5L140 12Z','#28186877');
            box(80,-45,60,90,10,h.gradient(-45,90,white,'#8c98d5',white),5);
            oval(117,19,8,8,gold,4);
            h.shine(119,16,5);
            shape('M92 -29L75 -57Q56 -74 40 -64L21 -49Q8 -40 17 -31Q23 -23 36 -29L55 -42H19Q1 -42 1 -31V24Q1 40 20 40H62Q86 40 92 27Z',h.gradient(-64,105,'#ffdea6','#f88b5d','#ffbf83'),5);
            shape('M80 -34Q64 -8 83 21L92 21V-29Z','#d464458f');
            for(const dy of [-20,1,21])line('#b86b5e',4,4,dy,44,dy);
            line('#fff0cb',5,9,-31,31,-31);
            line('#ffe5a0',4,42,-55,55,-61);
          });
        });
      },true);
      hide(palms);
      // Обе ладони нарисованы одним объектом, но сходятся с двух сторон.
      for(const side of [-1,1])moving('fly',{
        get x(){return palms.x+side*gap;}, y:floor,
        get hidden(){return palms.hidden||applause>=beats[beat];}
      });
      return ()=>{
        if(g.exit.active)return;
        if(use(plan)){
          if(!fact.active)return kill('План провалился. Легко предсказывать то, что уже случилось.',plan,'paper','death-19-01');
          chair.label='ДОКЛАД'; sound('success'); say('Кресло для докладчика. А сидеть в нём буду я.');
        }
        if(use(fact)){sound('success');say('Вот теперь я с прогнозом точно не промахнусь!');}
        if(on(chair,78)&&p.crouch){
          chair.y-=132;
          return kill('Присел на встрече стоя. Заседание у нас завтра. А как встреча зовётся?',chair,'paper','death-19-02');
        }
        if(talking<1){
          if(talking>0 && (p.dir||!on(chair,78)))return kill('Не бегай от вопросов посреди доклада! За бегущей строкой я ещё слежу. За докладчиком — нет.',chair,'slam','death-19-03');
          if(plan.active&&on(chair,78)&&!p.dir){
            if(!talking){sound('type'); reveal(speech);}
            talking=min(1,talking+dt/.65);
            if(talking===1){
              gap=438; hide(chair); reveal(palms); sound('alert'); say('Три хлопка. Средний у меня с особым размахом.',2.8,'cat-151');
            }
          }
        } else {
          applause+=dt;
          const delta=applause-beats[beat];
          gap=438*clamp(delta<0?-delta/swing:(delta-.1)/.16)**1.5;
          if(delta>=0&&delta-dt<0)impact(790,floor-(high?135:52));
          const offset=Math.abs(p.x-palms.x)-gap;
          if(!high)g.graze(palms,max(-18-offset,offset-287,floor-108-p.y));
          if(offset> -18&&offset<287&&(high?!p.crouch:p.y>floor-108))
            return kill(high?'Звон в ушах. Второй хлопок тише, если в этот миг кланяться.':'Захлопали насмерть. У хорошего докладчика от оваций ноги отрываются от пола.',palms,'slam',high?'death-19-04':'cat-153');
          if(delta>.26){
            beat++; high=beat===1;
            if(beat===beats.length){hide(palms); hide(speech); unlock();}
            else sound('alert');
          }
        }
      };
    }],

    ['Согласие','Из середины зала «да» и «нет» выглядят иначе.',()=>{
      const a=pad(492,1,'ДА'), b=pad(1108,1,'НЕТ'), d=door(1470);
      shelf(336,658,1); shelf(942,1264,1);
      let changed=false, step=0;
      const accept=1.47;
      const survey=art(800,2,(c,o,t,h)=>{
        const {box,txt,line,local,white,ink,gold,mint,blue,coral}=h;
        const done=step===2;
        h.light(0,-95,501,204,done?mint:blue,.45);
        box(-363,-169,735,157,18,ink);
        box(-369,-175,735,157,18,h.gradient(-175,157,white,'#d7e8ff',white),5);
        box(-369,-175,735,49,[18,18,0,0],h.gradient(-175,49,done?'#adffe4':'#81caff',done?'#23ae90':'#5633c7',done?mint:blue),5);
        line('#ffffff70',3,-350,-168,346,-168);
        h.sheen(-361,-170,717,39,9,t*.46);
        txt(done?'ОТКАЗ ПРИНЯТ':'АНКЕТА   '+(step+1)+' / 2',0,-149,26,done?ink:white);
        for(let i=0;i<3;i++)h.oval(-336+i*28,-149,8,8,[coral,gold,mint][i],3);
        if(!done){
          txt(step?'ТОЧНО НЕ ОСТАНЕШЬСЯ?':'ОСТАНЕШЬСЯ НА НОЧЬ?',0,-72,40,ink,657);
        } else {
          txt('ЖЕЛАЮ ОСТАТЬСЯ НА НОЧЬ',0,-72,36,ink,665);
          line(ink,5,0,-18,0,12);
          local(0,53,o.active?0:.05*sin(t*6),()=>{
            h.light(0,0,110,92,o.active?white:mint,.47);
            box(-40,-39,80,78,13,o.active?white:h.gradient(-39,78,'#bdfccd','#22c6a9',mint),6);
            if(!o.active)line(ink,10,-23,-1,-5,18,23,-19);
          });
          if(o.active)line(coral,8,-263,-71,263,-71);
          else bar(h,0,-213,370,1-(g.clock-b.activatedAt)/accept,coral,'АВТОПОДПИСЬ');
        }
      });
      const duplicate=add('door',1470,0,'ВЫХОД',{active:true,hidden:true});
      return ()=>{
        if(step===0){
          if(!changed&&p.x>748){
            changed=true; a.label='НЕТ'; b.label='ДА'; sound('click'); g.flash=.13;
            sound('voice','cat-155');
          }
          if(on(changed?b:a,59))
            return kill(changed?'На правой уже «да». Пока ты шёл, ответы поменялись стульями.':'Это было «да». Ты даже до середины не дошёл, а уже согласен!',changed?b:a,'paper',changed?'death-20-01':'death-20-02');
          if(changed&&use(a,59)){
            step=1; sound('success'); say('Я всего-то добавил к вопросу две буквы. «Не».');
          }
        }else if(step===1){
          if(a.active&&!on(a,69))a.active=false;
          if(!a.active&&on(a,59))return kill('«Нет» на «точно не останешься?» — остаёшься! Два отрицания у меня сходят за согласие.',a,'paper','death-20-03');
          if(use(b,59)){
            step=2; hide(a); hide(b); hide(d); reveal(duplicate); sound('open','decoy');
            say('Странно. Вроде ты отказался, а галочка стоит.',3.5,'exit');
          }
        } else if(!survey.active){
          if(g.clock-b.activatedAt>=accept)
            return kill('Автоподпись сработала. Пока бегут секунды, галочка еле держится.',duplicate,'paper','death-20-04');
          if(near(survey,65)&&p.y<floor-105){
            survey.active=true; impact(800,542);
            hide(duplicate); reveal(d); unlock();
            sound('voice','lawyers');
          }
          if(on(duplicate,60)){
            duplicate.label='НА НОЧЬ';
            return kill('Принял галочку по умолчанию. Чует моя макушка, эту галочку легко сбить.',duplicate,'paper','cat-161');
          }
        }
      };
    }],

    ['Отрицательный рост','Чем ниже старт, тем красивее отчёт о росте.',()=>{
      const down=pad(752,1,'−5'), zero=pad(1211,2,'0'), up=pad(324,2,'+5');
      shelf(148,477,2); shelf(534,984,1); shelf(1022,1551,2);
      door(1444,2);
      let stage=0, wave=0, price=39;
      const surge=.52;
      const graph=art(0,0,(c,o,t,h)=>{
        const {box,tag,line,local,shape,ink,coral,gold,mint,white}=h;
        const col=stage>=3?mint:coral;
        for(let x=282;x<=1300;x+=110)line('#57457245',2,x,-80,x,-423);
        for(let y=-380;y<-75;y+=50)line('#57457245',2,282,y,1272,y);
        const points=[281,-280,379,-299,456,-224,551,-249,686,-88,755,-69];
        if(stage>=2)points.push(938,-177,974,-157,1206,-270);
        if(stage){
          line(ink,15,...points);
          line(col,8,...points);
          for(let j=2;j<points.length;j+=2){
            const x=points[j], y=points[j+1];
            h.light(x,y,36,32,col,.49);
            h.oval(x,y,6,6,col,3);
          }
          if(stage<3)tag(stage===1?'УБЫТОК':'БЕЗУБЫТОЧНОСТЬ',878,-399,gold,304);
        }
        if(stage===2){
          // Полоса курса перекрывает путь по средней тумбе.
          local(829,-93,0,()=>{
            h.light(0,-91,199,179,coral,.5);
            box(-108,-192,216,198,13,'#ff315363',4,coral);
            for(let i=0;i<6;i++){
              const y=-(t*125+i*30)%180;
              line(coral,10,-97,y,97,y);
              line(white,3,-97,y,97,y);
              h.shine(81*sin(t*5+i),y,7);
            }
            tag('ПОТОЛОК ЦЕН',0,-232,coral);
          });
        }
        if(stage===3){
          if(wave<surge){
            line(gold,5,532,-175,985,-175);
            line(coral,5,532,-175,532+453*wave/surge,-175);
            h.shine(532+453*wave/surge,-175,11);
          }
          box(0,-price,1600,price,0,h.gradient(-price,price,'#ff8159f0','#c30f51cc','#ed2f4ce1'),4);
          box(0,-price-32,1600,33,0,h.gradient(-price-32,33,'#ff2a5100','#ff3659ad'));
          line('#fff59f',4,0,3-price,1600,3-price);
          for(let x=-58;x<1658;x+=58)local(x+58*(t%1),18-price,0,()=>
            shape('M-28 9L0 -16L28 9H8L0 0L-8 9Z',white));
          tag('ИНФЛЯЦИЯ',911,-42-price,coral);
        }
      });
      const bonus=card(1211,2,'+100%'); hide(bonus);
      return ()=>{
        if(use(down)){
          stage=1; sound('success'); say('Мне бы для начала хоть своё вернуть…',2.8,'cat-162');
        }
        if(use(zero)){
          if(!down.active)return kill('Банкротство. Как ты покрыл убытки, если их ещё не было?',zero,'zap','cat-164');
          stage=2; sound('alert');
          say('Рослый ты у нас. Тебе и потолок цен низковат.');
        }
        if(stage===2&&zone(721,937)&&p.y>=floor-287&&(p.y<floor-15||!p.crouch))
          return kill('Пробил потолок цен. Там у самого пола мышь проскочила. Я видел!',graph,'zap','death-21-01');
        if(use(up)){
          if(!zero.active)return kill('Плюс из воздуха. Между долгами и прибылью у нас дырка от бублика.',up,'paper','death-21-02');
          hide(zero); reveal(bonus); stage=3; unlock(); sound('alert');
          say('С верхней полки отлично видно, как отступают цены.');
        }
        if(stage===3){
          wave+=dt;
          if(wave>=2.2){wave-=2.2; sound('alert');}
          price=39+136*clamp(min((wave-surge)/.2,(1.62-wave)/.21));
          if(p.y>floor-price+8)return kill('Инфляция съела зарплату. Цены то накроют тумбу, то отпустят. Как прилив.',graph,'zap','death-21-03');
          if(on(bonus,47))return kill('Доходность сто процентов. Такие проценты я беру только с тебя.',bonus,'paper','death-21-04');
        }
      };
    }],

    ['Созвон','От таких звонков я до потолка подскакиваю.',()=>{
      start(265); const d=door(111);
      const phone=add('phone',779,0,'ВХОДЯЩИЙ'), code=card(1340,2,'КОД'), clear=pad(408,1,'СБРОС');
      phone.active=true; shelf(275,544,1); shelf(972,1487,2);
      let launch=0, stars=5, poll=0;
      const score=art(790,2,(c,o,t,h)=>{
        const {box,oval,line,local,shape,txt,white,ink,blue,gold}=h;
        h.light(0,-81,442,205,blue,.56);
        box(-308,-182,616,200,25,ink,5);
        box(-308,-192,616,204,25,h.gradient(-192,204,white,'#cad7ff',white),5);
        txt('ОЦЕНИТЕ КАЧЕСТВО СВЯЗИ',0,-157,30,ink,575);
        const star='M0 -43L13 -15L43 -13L20 8L27 36L0 22L-27 36L-20 8L-43 -13L-13 -15Z';
        for(let i=0;i<5;i++){
          local((i-2)*100,-87+3*sin(t*5+i),.04*sin(8*t+i),()=>{
            if(i<stars)h.light(0,0,72,69,gold,.49);
            shape(star,i<stars?h.gradient(-36,70,'#fff5b4','#fc942b',gold):'#b7b4cb',5);
            if(i<stars){
              shape('M0 -35L3 -6L-30 -9L-8 -13Z','#fff8b6');
              h.shine(-9,-7,11+5*sin(t*5+i),white);
            }
          });
        }
        txt('←   ОЦЕНКА   →               ОТПРАВИТЬ   ↓',0,-17,24,ink,522);
        line(ink,14,-372,211,137,211);
        line('#adabdc',4,-372,211,137,211);
        for(let i=0;i<5;i++){
          const x=-372+i*127, selected=5-i===stars;
          if(selected)h.light(x,211,60,61,gold,.9);
          oval(x,211,22,22,selected?gold:white,4);
          txt(String(5-i),x,212,26,ink);
        }
      });
      hide(score);
      const camera=art(774,2,(c,o,t,h)=>{
        const {box,oval,line,local,shape,tag,ink,white,coral,gold}=h;
        local(0,-151,0,()=>{
          if(launch>.20){
            const scan=140+sin(t*12)*34;
            shape('M-47 20H47L116 203H-116Z',h.gradient(20,183,'#ff816ba9','#ff265449'),4,coral);
            h.light(0,scan,144,52,coral,.68);
            line(coral,8,-88,scan,88,scan);
            line(white,3,-87,scan,87,scan);
          }
          box(-56,-36,112,69,15,h.gradient(-36,69,'#dceaff','#524491','#9285bd'),5);
          h.sheen(-53,-33,106,64,13,t*.72);
          oval(0,0,28,28,ink);
          oval(0,0,19,19,h.gradient(-19,38,'#96fcff','#294bc6'),4,white);
          oval(0,0,10,10,ink);
          oval(7,-7,7,7,white);
          const rec=t*3%1>.5;
          if(rec)h.light(40,-21,23,24,coral,.87);
          oval(40,-21,6,6,rec?coral:ink);
          tag('КАМЕРА',0,72,gold);
        });
      });
      camera.reaction='photo'; hide(camera);
      return ()=>{
        if(use(clear)){
          if(!code.active)return kill('Сбросил шефа до звонка. У меня даже на отбой пароль стоит.',clear,'slam','death-22-01');
          phone.active=false; hide(phone); reveal(score); d.label='ОТЗЫВ'; p.carry=false; sound('success');
          say('Обожаю пятёрки. Таким клиентам я перезваниваю!');
        }
        if(!score.hidden){
          poll+=dt;
          const before=stars;
          stars=5-Math.round(4*clamp((p.x-418)/508));
          if(before!==stars)sound('click');
          if(p.x<193)return kill('Забыл отзыв. У нас оценку скрепляют низким поклоном.',score,'alert','death-22-02');
          if(p.crouch&&poll>.08){
            if(stars>1)return kill('Назначен ещё один созвон. В этом офисе одна звезда. И та с усами.',score,'alert','cat-175');
            burst(790,411,32); hide(score); d.label='ВЫХОД'; unlock();
            sound('voice','cat-176');
          }
        }
        if(on(phone,78)&&phone.active){
          if(code.active)return kill('Второй созвон подряд! С верхней полки ты мог долететь и без пересадки.',phone,'alert','death-22-03');
          if(!p.landed)return kill('Поднял трубку и лёг сам. На этот звонок отвечают с размаху. Обеими пятками.',phone,'alert','death-22-04');
          sound('spring'); p.vy=-1220; p.ground=false; burst(phone.x,phone.y-60);
          phone.label='В ЭФИРЕ'; reveal(camera); launch=.01;
          say('Кто не успел вылететь из кадра, тот в эфире!',2.8,'cat-179');
        }
        if(launch){
          launch+=dt;
          if(launch>.40&&near(camera,107)&&p.y<floor-236){
            return kill('Камера поймала в пижаме. Мой объектив дальше трубки почти ничего не видит.',camera,'paper','death-22-05');
          }
          if(p.ground){launch=0; hide(camera);}
        }
        if(use(code)){
          phone.label='ПОВТОРНЫЙ'; say('Код от отбоя у тебя. А я уже перезваниваю.');
        }
      };
    }],

    ['Сонный надзор','На табло я могу и приврать. А вот глаза меня выдают.',()=>{
      start(262); door(111);
      const badge=card(1350,1,'ПРОПУСК');
      shelf(1178,1510,1); shelf(649,941,2);
      let watch=0, open=false, phase=0;
      const awake=.85, sleep=1.98;
      const toy=art(599,0,(c,o,t,h)=>{
        const {oval,line,shape,local,white,ink,gold}=h;
        h.contact(0,-4,57);
        local(0,-26,sin(t*4)*.06,()=>{
          line(ink,7,31,9,65,11,77,-3,94,-4+6*sin(6*t));
          shape('M-51 8Q-21 -23 10 -23Q44 -22 44 14Q20 24 -41 18Z',h.gradient(-23,42,'#ede3ff','#9380d0'),5);
          oval(-48,9,7,7,'#ff7789',3);
          oval(-8,-18,15,15,'#cbbae8',4); oval(-8,-18,9,9,'#ff7789');
          oval(-24,0,4,5,ink);
          oval(-25,-2,1.3,1.3,white);
          line(white,3,11,-16,20,-14);
        });
        h.tag(badge.active?'НЕ ПИЩУ':'ТИХО!',0,-112,gold);
      });
      const boss=art(796,2,(c,o,t,h)=>{
        const {local,shape,line,tag,oval,box,gold,mint,white,coral}=h;
        const y=-77+4*sin(5*t);
        h.contact(4,-4,112);
        if(!g.exit.active&&badge.active){
          const col=phase>.91?gold:open?coral:mint;
          shape('M-42 -68L-427 268H788L66 -68Z',open?'#ff3e524a':'#64ffb941',3,col);
          bar(h,0,-184,334,1-phase,col,open?'МОЖНО БЕЖАТЬ':'ЗАМРИ!');
          box(-427,249,1214,20,5,col,4);
          line('#fffbea9c',3,-420,254,777,254);
        } else if(!open)tag('ХР-Р-Р…',0,-181,gold);
        if(!open)for(let i=0;i<3;i++){
          const f=(t*.55+i/3)%1;
          local(-84-f*81,y-10-f*53,.22*sin(t*4+i),()=>{
            c.globalAlpha=sin(f*PI);
            h.txt('Z',0,0,20+15*f,white,56,'center',5);
          });
        }
        const lift=open?clamp(phase*4):1-clamp(phase*8);
        h.bossBody(y,badge.active?lift:+open,true);
        local(0,y,0,()=>{
          h.cat(open);
          if(!open)for(const k of [-1,1]){
            oval(k*16,-1,12,11,'#ffae43');
            shape(k===1?'M7 -1Q13 7 24 -1':'M-7 -1Q-13 7 -24 -1',null,4);
          }
        },1.48);
        if(open)for(const k of [-1,1]){
          const x=k*25, tx=p.x-o.x, ty=p.y-o.y-(p.crouch?33:81);
          line('#ed1c506b',10,x,y,tx,ty);
          line(coral,5,x,y,tx,ty);
          line('#fff2d6',2,x,y,tx,ty);
          h.light(x,y,64,54,coral,.7);
          h.shine(x,y,15+4*sin(t*16),white);
        }
      });
      return ()=>{
        if(g.exit.active)return;
        if(!badge.active){
          if(on(toy,61)){
            open=true; boss.y=floor; boss.x=toy.x;
            return kill('Наступил на пищалку. Мышь смелая. Когда я над ней пролетаю, даже не пискнет.',toy,'alert','death-23-01');
          }
          if(use(badge))say('Глаза-то я закрою. А уши куда девать?');
        }
        if(badge.active){
          watch+=dt;
          const part=watch%(awake+sleep);
          const state=part<awake;
          if(state!==open){sound(state?'alert':'success'); open=state;}
          phase=open?part/awake:(part-awake)/sleep;
          if(p.x<367){
            open=false; unlock(); sound('voice','cat-185');
          } else if(watch>.12){
            if(p.jumped||p.drop)return kill('Глаза закрыл, уши остались. Шаги я просплю. Грохот при посадке — вряд ли.',boss,'alert','cat-186');
            if(open&&(p.dir||!p.ground))return kill('На табло «беги», а кот смотрит в упор! Сквозь закрытые веки я ещё никого не поймал.',boss,'zap','death-23-02');
            if(on(toy,65)&&!p.crouch)return kill('Мышь проснулась! Вот почему я к мышам крадусь брюхом по полу.',toy,'alert','death-23-03');
          }
        }
      };
    }],

    ['Кадровый ад','А на чём ты собрался ставить подпись?',()=>{
      start(259);
      const d=door(115), request=card(1429,0,'ОТПУСК');
      const veto=pad(1084,1,'ОТМЕНА'), final=pad(468,1,'ПОДПИСЬ');
      const left=shelf(304,645,1), right=shelf(930,1224,1);
      const decoy=add('door',115,0,'ВЫХОД',{active:true,hidden:true});
      // Сначала шеф бьёт по заявлению. Вторая печать оставляет просвет под столом.
      // После рассылки шеф метит в игрока, затем бьёт сразу двумя печатями.
      let stage=0, time=0, first=false;
      const lock=.3, slam=.6;
      const boss=art(803,2,(c,o,t,h)=>{
        const {box,oval,line,shape,local,white,ink,gold,coral}=h;
        const fallen=stage===7;
        // Если герой уже в дверях, сценарий остановлен, но кот ещё летит.
        const flight=fallen?time+g.pass:0;
        const y=-113+sin(t*3)*5;
        // При ударе печати подставку заменяет дверь. Кот и корона летят отдельно.
        if(!fallen)local(0,80,0,()=>{
          h.contact(0,0,132,9);
          c.scale(1,1.25);
          box(-94,-72,188,68,10,h.gradient(-72,68,'#421735','#a13948'),5);
          box(-85,-58,170,44,6,'#65203d',3,gold);
          box(-101,-12,202,13,5,h.gradient(-12,13,'#fff291','#d56a16',gold),4);
          for(const d of [-1,1]){
            line(gold,3,d*34,-35,d*65,-35);
            oval(d*12,-42,4,5,gold);
            oval(d*4,-47,3,5,gold);
          }
          shape('M-11 -28Q-11 -33 -4 -38Q0 -42 4 -38Q12 -33 11 -28Q10 -23 0 -26Q-11 -23 -11 -28Z',gold);
          shape('M-93 -85Q-113 -85 -108 -68Q-105 -57 -74 -59H74Q106 -57 108 -71Q110 -86 94 -85Q0 -80 -93 -85Z',h.gradient(-85,26,'#ff7781','#99113d',coral),5);
          shape('M-105 -72Q-9 -68 104 -72',null,3,gold);
          h.contact(0,-81,91,9);
        });
        c.translate(0,-20);
        if(fallen&&g.pass)c.translate(288*g.pass,-610*g.pass);
        if(!fallen)h.light(0,-102,178,174,stage?coral:gold,.34+.14*sin(t*5));
        local(0,y,flight*11,()=>{
          local(0,-y,0,()=>h.bossBody(y,stage>0,false,flight));
          c.scale(1.5,1.5);
          h.cat(stage>0);
          local(0,-114*flight,fallen?-flight*5:.037*sin(t*4),()=>{
            shape('M-34 -40L-41 -63L-17 -49L0 -66L18 -49L40 -63L33 -40Z',h.gradient(-66,26,'#fff7b2','#ed8b2f',gold),4);
            line('#fff4ab',2,-31,-44,31,-44);
            for(const x of [-39,0,39])oval(x,x?-63:-66,3,3,gold,2);
            shape('M0 -59L7 -52L0 -44L-7 -52Z',coral,2);
            h.shine(1,-55,4+2*sin(t*7));
          });
        });
        if(!fallen){
          box(-96,-278,192,40,12,h.gradient(-278,40,'#514269',ink),4);
          const damage=stage>=5?2:stage>=3?1:0;
          for(let i=0;i<3;i++)local(-57+i*57,-257,0,()=>{
            const full=i>=damage;
            if(full)h.light(0,0,43,33,coral,.44);
            shape('M0 12L-14 -1C-23 -14 -6 -20 0 -12C6 -20 23 -14 14 -1Z',
              full?h.gradient(-17,29,'#ff967a','#cd173d',coral):'#514c65',3,white);
            if(full)line(white,2,-11,-7,-8,-10);
            else line(ink,2,-1,-11,3,-4,-1,0,2,7);
          });
        }
      });
      const fence=art(803,0,(c,o,t,h)=>{
        const {box,line,tag,coral,white}=h;
        h.light(0,-135,138,232,coral,.44+.1*sin(t*9));
        box(-47,-277,94,277,11,'#ff315577',4,coral);
        for(let i=0;i<4;i++){
          const x=-35+i*24+sin(t*22+i)*4;
          line(coral,18,x,-277,x,0); line(white,5,x,-277,x,0);
          h.shine(x,-270*((t*.99+i*.36)%1),8+3*sin(t*18+i),white);
        }
        h.light(0,-3,129,20,coral,.77);
        tag('ОТКАЗ',0,-169,coral);
      });
      hide(fence);
      function press(x,w,text){
        const o=art(x,0,(c,o,t,h)=>{
          const {box,line,oval,txt,ink,white,gold,coral}=h;
          const half=w/2;
          const bottom=o===seal?height(1):floor;
          const gap=bottom-o.y;
          const falling=o.y>273&&gap>0;
          // У рабочей кромки печати тень становится короче при сближении.
          if(gap>=0){
            h.light(0,gap-4,half*1.35,27,coral,clamp(1-gap/252)*.79);
            if(falling)for(const side of [-1,1]){
              for(let i=0;i<3;i++){
                const x=side*(half+10+i*13), y=-93-i*36;
                line(i%2?gold:white,4,x,y,x,y-54-21*sin(t*21+i));
              }
            }
          }
          box(-30,-676,60,512,12,'#666794',5);
          box(-23,-671,32,477,4,'#adb5e4');
          line(white,5,-18,-663,-18,-217);
          for(let i=0;i<6;i++)box(-34,-288-i*66,68,16,5,'#605985',4);
          box(-91,-257,182,84,28,ink,5);
          box(-80,-248,160,63,18,h.gradient(-245,58,'#b5b4db','#58517a'),4);
          box(-70,-239,140,31,10,'#332748',4);
          for(let i=-2;i<=2;i++)line(gold,10,i*25-6,-215,i*25+5,-232);
          h.light(0,-113,half*1.5,174,coral,.47);
          box(-half,-192,w,186,29,h.gradient(-192,186,'#ff9663','#991540',coral),7);
          line('#ffefac',4,-half+29,-183,half-29,-183);
          box(-half+12,-153,w-24,111,12,h.gradient(-153,111,'#fff5b9','#ffc78d',white),6);
          box(-half+21,-143,w-42,91,7,null,3,'#c14945');
          box(-half+13,-25,w-26,19,4,ink);
          line('#7d5c7e',4,-half+23,-18,half-23,-18);
          txt(text,0,-94,44,ink,w-56);
          for(let i=-1;i<=1;i++){
            const bright=falling||i===Math.floor((t*4)%3)-1;
            if(bright)h.light(i*27,-171,24,18,gold,.82);
            oval(i*27,-171,6,6,bright?'#fff5ab':'#b7423a',2);
          }
          if(gap===0&&g.flash>0){
            const f=clamp(g.flash/.12);
            for(const side of [-1,1])h.local(side*half,-7,0,()=>{
              c.scale(side,1);
              c.globalAlpha=f;
              h.shape('M-16 0L17 -58L17 -22L67 -37L52 -16L89 -5L46 0Z',gold,4);
            },1.5-f*.59);
          }
        },true);
        hide(o); return o;
      }
      const chop=press(1450,274,'ОТПУСК'), seal=press(1084,410,'ОТМЕНЕНО');
      const aim=press(0,224,'СРОЧНО');
      const target=art(0,0,(c,o,t,h)=>{
        const {box,line,coral,gold}=h;
        const col=time<lock?gold:coral;
        h.light(0,-18,185,76,col,.57);
        box(-112,-407,224,403,4,time<lock?'#ffda4433':'#ff315547');
        const scan=-8-392*((time*1.73)%1);
        line(col,4,-111,scan,111,scan);
        for(const k of [-1,1]){
          line(col,7,112*k,-404,112*k,-5,65*k,-5);
          const dy=-92+6*sin(t*12);
          line(col,6,110*k,dy-15,84*k,dy,110*k,dy+15);
        }
      });
      hide(target);
      const copy=press(125,277,'КОПИЯ'), giant=press(490,475,'ЗАДНИМ ЧИСЛОМ');
      // Бумажные резолюции на разной высоте.
      const sheet=art(827,0,(c,o,t,h)=>{
        const {line,shape,local,white,gold,coral}=h;
        local(0,0,.03*sin(31*t),()=>{
          c.scale(o.high?-1:1,1);
          h.light(0,0,146,55,o.high?coral:gold,.5);
          shape('M-87 -26L89 -5L-81 29L-52 2Z',h.gradient(-26,55,white,'#c7e3ff'),5);
          shape('M-81 29L-52 2L83 -4L-44 15L-42 29Z','#96bafa',4);
          line(coral,5,-58,-17,-46,-6,-18,-8);
          h.shine(77,-5,10+4*sin(t*15));
          trail(h,t,-76,0,1,10,o.high?coral:gold);
        });
      },true);
      hide(sheet);
      moving('paper',sheet);
      moving('heavy',chop,seal,aim,copy,giant);
      function next(n){stage=n;time=0;}
      function descend(o,y,k){
        reveal(o);o.y=273+(y-273)*clamp(k)**3;
      }
      return ()=>{
        time+=dt;
        if(stage===0){
          if(on(final)||on(veto))return kill('Подпись на пустом бланке. Отпуск на словах к делу не подошьёшь.',boss,'paper','cat-190');
          if(use(request)){
            next(1); request.when=g.time; g.dim=true; reveal(fence); sound('alert');
            say('Штамп уже летит. Кто бы отменил отпуск?');
          }
          return;
        }
        if(!fence.hidden&&near(fence,64))return kill('Кадры не пропускают! Даже отказ у нас можно отменить.',fence,'zap','death-24-01');
        if(!first){
          // Первую печать нельзя остановить, даже если успеть нажать кнопку.
          descend(chop,floor,(g.time-request.when-.06)/.4);
          if(chop.y>=floor){
            first=true; impact(chop.x,floor);
          }
        }
        if(!chop.hidden&&chop.y>=p.y-95&&p.x>1306)
          return kill('Отпуск впечатан в пол. Штамп помнит, где лежал бланк. А где ты — нет.',chop,'slam','death-24-02');
        if(stage===1){
          if(use(veto,68)){
            next(2); sound('alert'); say('Стол крепкий. Кому он сейчас служит крышей?');
          }
        }else if(stage===2){
          descend(seal,height(1),(time-.1)/.42);
          skim(seal,213,-Infinity,seal.y,seal.x,103);
          if(near(seal,213)&&p.y-103<seal.y)return kill('Печать на столе. Я от неё прячусь там, где ты стучишь коленями.',seal,'slam','death-24-03');
          if(seal.y===height(1)){
            impact(seal.x,seal.y,30); next(3); hide(chop); p.carry=false;
            say('Первое письмо я адресовал твоим пяткам.',2.8,'cat-196');
          }
        }else if(stage===3){
          if(time>.14&&!seal.hidden){
            hide(seal); hide(right); hide(veto); reveal(sheet);
            sheet.y=floor-33; sheet.x=785; sound('paper');
          }
          if(!sheet.hidden){
            if(!sheet.high){
              sheet.x=785+max(0,time-.44)*800;
              skim(sheet,64,floor-49);
              if(near(sheet,64)&&p.y>floor-49)return kill('У первой рассылки низкий приоритет. Пятки опять на месте. Расписались в получении!',sheet,'paper','death-24-04');
              if(sheet.x>1690){
                sheet.high=true; sheet.y=floor-101; sheet.x=1505;
                sound('alert'); say('А вот и ответ. Аккурат на уровне усов.',2.8,'cat-198');
              }
            }else{
              sheet.x=1505-max(0,time-1.73)*940;
              if(near(sheet,90)&&p.y>floor-123&&!p.crouch)
                return kill('Вторая рассылка пришла прямо в лоб! Низкий поклон отправителю был бы кстати.',sheet,'paper','death-24-05');
              if(sheet.x<752){
                hide(sheet); next(4); target.x=p.x; reveal(target); sound('alert');
              }
            }
          }
        }else if(stage===4){
          if(time<lock)target.x=p.x;
          else if(time-dt<lock)sound('stamp');
          aim.x=target.x;
          descend(aim,floor,(time-lock)/slam);
          skim(aim,125,-Infinity,aim.y,aim.x,104);
          if(near(aim,125)&&aim.y>p.y-104)
            return kill('Личная печать. Жёлтая рамка ходит за тобой. У красной лап нет.',aim,'slam','death-24-06');
          if(time>=lock+slam&&time-dt<lock+slam)impact(aim.x,floor);
          if(time>=lock+slam+.14){
            hide(aim); hide(target); hide(fence);
            next(5); sound('success');
            say('Остался один росчерк. А печатей у меня ещё пара.');
          }
        }else if(stage===5){
          if(use(final,66)){
            sound('open','decoy'); next(6); hide(d); reveal(decoy);
            say('Мой трон ровно посередине. Думаешь, случайно?');
          }
        }else if(stage===6){
          descend(giant,floor,(time-.5)/.68);
          descend(copy,floor,(time-.12)/.6);
          if(p.x<256 && (copy.y>p.y-107||on(decoy,69)))
            return kill('У двери ждал второй экземпляр. И стол, и дверь под печатью. А трон чистенький.',copy,'slam','death-24-07');
          if(p.x<737&&p.x>=256 && giant.y>p.y-104)
            return kill('На этот раз пробило стол насквозь. А вот под моим креслом ни единой кляксы.',giant,'slam','death-24-08');
          if(giant.y===floor){
            next(7); impact(490,floor,32); hide(left); hide(final); hide(decoy);
            d.x=803; reveal(d); unlock(); g.dim=false;
            sound('voice','cat-205');
          }
        }else if(stage===7){
          boss.y-=dt*610; boss.x+=dt*288;
          if(time>.6)hide(boss);
        }
      };
    }]
  ];
};
