// Эффекты читают время сцены. При паузе и повторе кадр восстанавливается
// без таймеров, накопления частиц и независимого генератора случайных чисел.
window.makeSceneFX=function(c,h,ui){
  'use strict';
  const {local,shape,line,box,oval,light,gradient,shine,txt,ink,white,gold,mint,coral}=h;
  const {PI,sin,cos,min,max,abs}=Math;
  const unit=n=>max(0,min(1,n));
  const sky='#74dfff',shadow='#100e29';

  function sheet(i,phase){
    const bend=4*sin(phase);
    c.scale(.56+.44*abs(cos(phase)),.78+.22*sin(phase));
    shape('M-16 -20H5L15 -10V21H-16Z',i%3?white:'#fff2b0',2.4);
    shape('M5 -20V-10H15Z','#aebfe4',1.8);
    for(let n=0;n<3;n++)line('#736e99',1.9,-11,n*5-5,9-n*3,n*5-5+bend);
    if(i%2)oval(6,12,5,4,null,2.1,coral);
    else line('#4a8fba',2.6,-10,14,0,12,8,15);
  }
  function fragment(type,i,rotation){
    if(type==='paper'){sheet(i,rotation);return;}
    c.scale(.42+.58*abs(cos(rotation)),1);
    if(type==='metal'&&i%3===0){
      shape('M-9 -5L0 -11L9 -5V5L0 11L-9 5Z','#b6bdd7',2.5);
      oval(0,0,4,4,ink);line(white,2,-6,-5,0,-8,5,-5);
    }else if(type==='glass'){
      shape('M-11 -8L10 -19L6 2L-3 15Z','#85efffcd',2,'#326899');
      shape('M-8 -7L8 -16L-4 7Z',white);
      if(i%3===0)shine(7,-13,10);
    }else{
      shape('M-13 9L-8 -7L3 -13L12 -2L5 10Z',type==='chips'?'#f39c41':'#8c8ab3',2.8);
      shape('M-11 7L-7 -6L3 -11L8 -6L-2 -2Z',type==='chips'?'#ffeb90':'#dceaff');
      line('#543747',2,-3,8,1,1,9,-2);
    }
  }
  function collision(event,clock){
    const {x,y,material:type}=event;
    const time=clock-event.t;
    if(time<0||time>.78)return;
    const electric=type==='electric',papers=type==='paper';
    const power=ui.shake?1:.54;
    local(x,y,0,()=>{
      const fade=unit(4*(.78-time)),scale=unit(time*17);
      if(!papers&&y>738){
        // Трещины расходятся по полу от точки приземления, без новых препятствий.
        local(0,-2,0,()=>{
          c.globalAlpha*=fade*.85;
          const crack='M-125 -3L-55 -13L-33 -6L0 0L45 -14L79 -9L115 -18M-55 -13L-78 -29L-112 -34M45 -14L56 -32L78 -40';
          shape(crack,null,6,'#ffecbe');
          shape(crack,null,3.8,ink);
        },scale*power);
      }
      if(!papers&&time<.37){
        const k=time/.37;
        const tint=electric?sky:gold;
        light(0,-22,175,132,tint,.6*(1-k));
        for(let i=0;i<10;i++){
          const angle=-(i+.55)*PI/10;
          const span=power*(62+((i*73)%132));
          const px=cos(angle)*span,py=sin(angle)*span;
          const f=1-(1-k)**2;
          local(px*f,py*f+97*k*k,angle,()=>{
            c.globalAlpha*=1-k*k;
            const len=8+34*(1-k);
            line(electric?'#2acaf3':'#ff7935',6,-len,0,0,0);
            line(white,2.5,-len,0,0,0);
            shine(0,0,8+5*sin(26*k+i),white);
          });
        }
      }
      if(electric)return;
      const count=ui.shake?(papers?8:11):4;
      for(let i=0;i<count;i++){
        const a=i*2.39996+.2,spin=sin(a)*14+4;
        const vx=(i%2?1:-1)*(110+abs(cos(a))*335)*power;
        const v=power*(245+sin(a)*142+100);
        const gravity=papers?1050:1590;
        const height=max(0,756-y);
        const land=(v+Math.sqrt(v*v+2*gravity*height))/gravity;
        let px=vx*time,py=time*(gravity*time*.5-v);
        if(papers){
          px=vx*time/(1+time*1.35)+13*sin(15*time+a)*time;
          py+=16*sin(13*time+a)*time;
        }else if(time>land){
          const u=time-land;
          px=vx*(land+u*.44);
          py=height+min(0,u*(gravity*u*.5-(gravity*land-v)*.34));
        }
        local(px,py,a+spin*time,()=>{
          c.globalAlpha*=fade;
          fragment(type,i,spin*time+a);
        },power*(.61+.28*abs(cos(a))));
      }
    });
  }

  function nearMiss(g){
    const e=g.nearMiss;
    if(!e||g.dead||g.pass||g.won)return;
    const k=unit((g.clock-e.t)/.84);
    if(k<=0||k>=1)return;
    const pop=sin(PI*unit(k*4));
    const fade=unit(k*12)*unit((1-k)*5);
    if(ui.shake&&k<.42)local(e.x,e.y-61,0,()=>{
      c.scale(e.side,1);
      c.globalAlpha=fade*(1-k/.42);
      for(let j=0;j<3;j++)local(50+k*52,32*j-36,(j-1)*.38,()=>{
        shape('M-13 -2L34 -7L13 4Z',white,2.2,ink);
      });
    });
    // Плашка у верхней кромки, в стороне от героя и маршрута прыжка.
    // Учитываем состояние на момент спасения, чтобы билет не перескочил
    // через экран, даже если за эти 0,84 с закончилась реплика.
    const beside=!!chapter(g,g.time-(g.clock-e.t));
    const x=beside?1426:max(g.streak?478:194,min(1406,e.x+e.side*106));
    local(x,g.advice?265:158,-.058,()=>{
      c.globalAlpha*=fade;
      const ticket='M-159 -30H151L136 3L155 33H-153L-134 0Z';
      local(3,6,0,()=>shape(ticket,shadow,5));
      shape(ticket,mint,10,white);shape(ticket,null,5);
      shape('M-126 -24H140L135 -16H-113Z','#c5ffe8');
      txt('ЕЛЕ УСПЕЛ!',0,2,34,ink,244);
      shine(130,-24,14+9*pop);
    },(beside?.87:1)*(ui.shake?.94+.14*pop:1));
  }

  const departments=[
    ['lobby','ХОЛЛ',gold],['desks','РАБОЧИЕ МЕСТА','#87dfff'],['kitchen','КУХНЯ','#ffa779'],
    ['boardroom','ПЕРЕГОВОРНАЯ','#d0baff'],['servers','СЕРВЕРНАЯ','#62efda'],
    ['roof','КРЫША','#ffbd5b']
  ];
  function motif(n,t,color){
    for(let i=0;i<5;i++){
      const k=(i*.2+t*.63)%1;
      const x=246+520*k,y=sin(i*11+t*5)*24;
      if(n===1){
        local(x,y,.76*sin(i+t*7),()=>sheet(i,i+t*6),.9);
      }else if(n===2){
        local(x,y,i+t*3,()=>{
          oval(0,0,18,11,'#aa542e',3,'#ffdea2');
          shape('M-16 0C-4 -14 5 11 16 -1',null,3,ink);
        });
        local(x+44,44-k*50,0,()=>shape('M0 0C32 -33 -30 -35 -3 -59',null,5,'#fff5cf9c'));
      }else if(n===3){
        local(x,y,i%2?.1:-.1,()=>{
          shape('M-30 -18H30V16H-6L-19 27V16H-30Z',i%2?color:white,4);
          for(let j=-1;j<2;j++)oval(j*13,0,4,4+2*sin(12*t-j),ink);
        });
      }else if(n===4){
        const row=(i-2)*19;
        const bend=384+abs(i-2)*49;
        line('#359a9c',4,221,row*.64,bend,row*.64,bend+23,row,720,row);
        oval(720,row,6,6,ink,3,color);
        const py=row*(.64+.36*unit((x-bend)/23));
        if(x<713){light(x,py,51,29,color,.8);oval(x,py,6,6,white);}
      }else{
        local(x,y,-.28,()=>{
          line(color,3,-98,3,-46,3);
          shape('M-38 -19L40 0L-25 23L-18 4Z',white,3);
          shape('M-18 4L40 0L-9 10L-12 21Z','#84bcff',2.4);
        },.62+.19*(i%3));
      }
    }
  }
  const chapterEnd=4;
  function chapter(g,age){
    if(ui.page!=='game'||age>=chapterEnd||g.tries!==0||g.advice||g.dead||g.pass||g.won)return;
    // «Заново» не добавляет попытку. Сравнение с моментом входа в комнату
    // действует и после того, как погаснет сама клавиша перезапуска.
    if(ui.retryUntil&&ui.retryUntil>g.clock-g.time)return;
    return window.shiftStory?.chapter(g.index);
  }
  function caption(story,badge,color,age,still,relay){
    const enter=unit(relay?1+age/.32:.15+age/.24),leave=unit((age-chapterEnd+.27)/.27);
    const k=still?1:1-(1-enter)**3;
    local(800,157,0,()=>{
      c.globalAlpha*=unit(3*enter)*(1-leave*leave);
      // Тот же рисунок отдела открывает главу и отмечает её в личном деле.
      const card='M-422 -27H440Q455 -27 452 -13L441 31Q439 42 426 42H-422Z';
      local(3,8,0,()=>shape(card,shadow,5));
      shape(card,gradient(-27,69,white,'#ffecb6','#fff5dc'),11,white);
      shape(card,null,5);
      shape('M-392 32H431L427 38H-392Z','#e7ba6c5e');
      shape('M359 -24H377L367 -12H349Z M383 -24H392L382 -12H373Z',color);
      for(let i=0;i<4;i++)for(let j=0;j<4-i;j++)
        oval(439-10*j-2*i,-17+10*i,3-i*.55,3-i*.55,'#ac593a48');
      const width=max(137,story.name.length*18+46);
      local(-348,-29,0,()=>{
        c.transform(1,0,-.17,1,0,0);
        box(2,-14,width,36,6,shadow,3);
        box(0,-18,width,36,6,color,9,white);
        box(0,-18,width,36,6,null,4);
        line('#ffffff95',3,6,-13,width-6,-13);
        txt(story.name,width/2,1,25,ink,width-23);
      });
      txt(story.line,37,12,ui.touch?35:33,ink,763);
      local(-414,1,-.12*(1-k),()=>{
        oval(2,5,47,47,ink);
        oval(0,0,47,47,white);
        window.drawBadge(c,h,badge,0,0,93);
        shine(29,-30,still?12:11+6*max(0,sin(age*4))**4,white);
      });
    },still?1:.86+.14*k-.06*leave**2);
  }
  // Эстафета от успешной проверки к первым шагам в комнате.
  // Оба таймера останавливаются на паузе. Управление доступно сразу.
  function transition(g){
    const q=ui.menu?.audit;
    if(q?!q.done:g.dead||g.pass||g.won||g.advice)return;
    const age=q?q.done-q.successDuration:g.time;
    if(age<-.32||age>=chapterEnd)return;
    const story=q?window.shiftStory?.chapter(g.index):chapter(g,age);
    const relay=q||g.arrivalAt!=null;
    if(!story&&(!relay||age>=1.15||g.nearMiss))return;
    const n=q?q.n:g.theme;
    const [badge,name,color]=departments[n];
    const enter=unit(1+age/.32),leave=unit((age-.91)/.24);
    const still=ui.shake===false;
    const t=age+.32;
    if(relay&&age<1.15)local(800,157,0,()=>{
      c.globalAlpha*=unit(3*enter)*(1-leave*leave);
      if(!still){
        const w=800*(1-(1-enter)**3)*(1-leave**2);
        c.save();c.beginPath();c.rect(-w,-56,2*w,113);c.clip();
        box(-800,-57,1600,114,0,'#1c1738ef',5,ink);
        for(const s of [-1,1]){
          c.save();c.scale(s,1);
          line(color,4,0,-53,786,-53);line(color,4,0,53,786,53);
          motif(n,t,color);
          c.restore();
        }
        c.restore();
      }
      if(story)return;
      const width=name.length>8?282:220;
      local(still?0:leave**3*530-(1-enter)**3*510,0,-.013,()=>{
        box(-width+6,-35,width*2,84,17,shadow,5);
        box(-width,-43,width*2,84,17,gradient(-43,84,white,color,color),11,white);
        box(-width,-43,width*2,84,17,null,5);
        window.drawBadge(c,h,badge,-width+40,-2,103);
        txt(name,39,1,44,ink,width*2-125);
        shine(width-5,-31,still?15:19+6*sin(14*t),white);
      });
    });
    if(story)caption(story,g.index===35?'home':badge,g.index===35?mint:color,age,still,relay);
  }

  return {collision,nearMiss,transition};
};
