// Секреты наблюдают за движением, ничего не добавляя в список столкновений.
window.officeEggs=[
  {id:'popcorn',room:1,title:'Киносеанс',hint:'Шефу интересно, долго ли ты простоишь на старте.',description:'Стой у старта 12 секунд без движения.'},
  {id:'encore',room:3,title:'На бис!',hint:'Поклонись трижды перед ковром.',description:'Трижды присядь на полу слева у ковра.'},
  {id:'airmail',room:7,title:'Авиапочта',hint:'Попробуй дважды подпрыгнуть на принтере.',description:'Дважды прыгни с тумбы прямо у принтера.'},
  {id:'payday',room:9,title:'Денежное дерево',hint:'С лейкой заберись повыше и присядь.',description:'Присядь с лейкой на самой верхней полке.'},
  {id:'rocket',room:13,title:'Кофе с собой',hint:'Прокрадись под стаканом туда и обратно.',description:'Проползи под кофе вправо и вернись ползком.'},
  {id:'saucer',room:16,title:'Летающая тарелка',hint:'Под печкой покрутись, как обед на тарелке.',description:'Четыре раза смени направление под микроволновкой.'},
  {id:'award',room:19,title:'Факт года',hint:'Задержись на «Факте», отвернувшись от «Плана».',description:'Стой 2 секунды на «Факте» лицом вправо.'},
  {id:'hold',room:22,title:'Оставайтесь на линии',hint:'Дважды подойди к телефону и передумай.',description:'Дважды подойди слева и отступи под «Сброс».'},
  {id:'missing',room:25,title:'Ошибка 404',hint:'Спрячься в зеркале и сосчитай до трёх.',description:'Посиди на корточках в зеркале 3 секунды.'},
  {id:'dream',room:28,title:'Сон пылесоса',hint:'Прыгни через соню в обе стороны.',description:'Перепрыгни спящий пылесос и прыгни обратно.'},
  {id:'flight',room:31,title:'Бизнес-класс',hint:'Попробуй убежать в левую стену. Не сдавайся!',description:'Продолжай бежать в левую стену 2 секунды.'},
  {id:'fireworks',room:36,title:'Кошачий салют',hint:'Попробуй приземлиться на мирного шефа.',description:'До подписи прыгни прямо на кота.'}
];

window.makeEggHunt=function(g,found){
  'use strict';
  const {abs,sin,cos,min,max,PI}=Math;
  const p=g.p, floor=g.height(0);
  let egg,at,held,count,stage,crouch,face;
  function reset(){
    egg=window.officeEggs.find(o=>o.room===g.index+1);
    at=null;
    held=count=stage=0;
    crouch=p.crouch;
    face=p.face;
  }
  function wait(condition,seconds){
    held=condition?held+1:0;
    return held>=Math.round(seconds/g.dt);
  }
  function trigger(){
    const x=p.x, onFloor=p.ground&&p.y===floor;
    switch(egg.id){
      case 'popcorn':
        return wait(onFloor&&x<220&&!p.dir&&!p.crouch,12);
      case 'encore':
        if(!onFloor||x<490||x>706)count=0;
        else if(p.crouch&&!crouch)count++;
        return count===3;
      case 'airmail':
        if(p.jumped&&p.takeoff.y===g.height(1)&&abs(p.takeoff.x-323)<95)count++;
        return count===2;
      case 'payday':
        return p.carry&&p.crouch&&p.y===g.height(2);
      case 'rocket':
        if(!onFloor||!p.crouch)stage=0;
        else if(!stage&&x<387)stage=1;
        else if(stage===1&&x>515)stage=2;
        return stage===2&&x<387;
      case 'saucer':
        if(!onFloor||abs(x-850)>166)count=0;
        else if(face!==p.face)count++;
        return count===4;
      case 'award':
        return wait(p.ground&&p.y===g.height(1)&&abs(x-1244)<68&&!p.dir&&p.face===1,2);
      case 'hold':
        if(!onFloor||x>=700)count=stage=0;
        else if(!stage&&x>565)stage=1;
        else if(stage&&x<460){count++;stage=0;}
        return count===2;
      case 'missing':
        return wait(p.crouch&&abs(x-790)<78,3);
      case 'dream':
        if(!p.landed||!p.takeoff||g.items.some(o=>o.type==='bot'&&o.active))return false;
        if(p.takeoff.x<432&&x>568)stage=1;
        return stage===1&&p.takeoff.x>568&&x<432;
      case 'flight':
        return wait(onFloor&&x===36&&p.dir<0&&!p.crouch&&!g.wind,2);
      case 'fireworks':
        return onFloor&&p.landed&&abs(x-315)<63&&g.items.some(o=>o.type==='cat'&&!o.active&&!o.hidden);
    }
  }
  function step(){
    if(!egg||at!==null)return;
    if(trigger()){
      at=g.time;
      found(egg.id);
    }
    crouch=p.crouch;
    face=p.face;
  }
  function sceneTime(){
    return at!==null&&!g.dead&&!g.pass&&g.time-at<5?g.time-at:null;
  }
  function draw(c,h){
    const t=sceneTime();
    if(t===null||egg.id==='popcorn')return;
    c.save();
    c.globalAlpha*=min(1,t*8,(5-t)*3);
    c.beginPath();c.rect(0,96,1600,660);c.clip();
    scenes[egg.id](c,h,t);
    c.restore();
  }
  // Время сцены идёт с тактами комнаты, в том числе в замедленном повторе.
  const clamp=k=>max(0,min(1,k));
  const pop=t=>1-(1-clamp(t*3))**3+.1*sin(PI*clamp(t*3));
  function glitter(h,x,y,w,r,t){
    for(let i=0;i<8;i++){
      const a=i*PI/4+t*.65;
      h.shine(x+w*cos(a),y+r*sin(a),3+11*max(0,sin(7*t+2*i)),i%2?h.white:h.gold);
    }
  }
  function heart(h,x,y,size){
    h.local(x,y,0,()=>{
      h.shape('M0 16C-38 -8 -9 -25 0 -12C9 -25 38 -8 0 16Z',h.coral,3);
      h.oval(-10,-8,3,2,h.white);
    },size);
  }
  // Координаты спинки дивана. Сцена заменяет обычную позу шефа, поэтому
  // голова, ведро и обе лапы уходят вместе при приближении игрока.
  function drawPopcorn(c,h,seat){
    const t=sceneTime();
    if(t===null||egg.id!=='popcorn'||seat.hide>=.82)return false;
    const {local,shape,oval,line,gradient,white,gold,coral,ink,paw}=h;
    const mix=(a,b,k)=>a+(b-a)*k;
    const ease=k=>{const f=clamp(k);return f*f*(3-2*f);};
    const show=ease(t/.34)*ease((5-t)/.36)*ease(1-seat.hide/.82);
    if(!show)return false;
    // Два укуса. Время в секундах от начала текущего движения лапы.
    const second=t>=2.5;
    const u=max(0,t-(second?2.5:.25));
    const phase=(start,end)=>ease((u-start)/(end-start));
    const reach=phase(0,.44),lift=phase(.55,1.1),back=phase(1.26,1.76);
    const open=phase(.65,1.03)*(1-phase(1.15,1.32));
    const bite=phase(1.12,1.31);
    const chewTime=max(0,u-1.21);
    const chewing=phase(1.21,1.34)*(1-phase(1.93,2.13));
    const jaw=sin(chewTime*PI*7);
    const chew=chewing*(.69+.31*jaw);
    const swallow=sin(PI*phase(1.98,2.23));
    const blink=max(seat.blink*(1-show),phase(1.13,1.28)*(1-phase(second?1.77:1.55,1.91)),swallow);
    const watch=reach*(1-phase(.65,1.09));
    const look=mix(seat.look,-watch,show*(1-back));
    const headX=mix(seat.look*12,-8-9*watch+3*chewing*jaw,show);
    const headY=mix(seat.headY,-117+9*watch-8*open+6*chew-6*swallow+2*sin(5*t),show);
    const tilt=mix(seat.angle,-.09*watch+.085*open+.07*chewing*jaw,show);
    const bucketX=mix(-64,-136,show);
    const bucketY=mix(4,-22+3*sin(t*4)+5*reach*(1-lift),show);
    const dipX=bucketX+38*show,dipY=bucketY-49*show;
    const mouthX=headX-30*sin(tilt),mouthY=headY+30*cos(tilt);
    // Зерно сначала лежит на краю ведра, затем движется вместе с пальцами.
    // Контакт рассчитывается от челюсти, в том числе при наклоне головы.
    const foodX=mix(dipX,mouthX,lift);
    const foodY=mix(dipY,mouthY,lift)-sin(PI*lift)*(second?26:19);
    const handX=mix(63,mix(55,foodX+18,reach*(1-back)),show);
    const handY=mix(3,mix(-13,foodY+21,reach*(1-back))+7*sin(PI*back),show);
    function kernel(x,y,a,s=1){
      local(x,y,a,()=>{
        shape('M-7 5Q-16 -4 -6 -6Q-3 -17 5 -9Q15 -10 10 1Q11 10 2 7Q-5 12 -7 5Z',
          gradient(-11,20,white,'#ffb934'),2.5);
        shape('M-8 -3Q-6 -6 -4 -4Q-4 -9 2 -9',null,2.1,white);
        line('#dc8123',2,-3,3,0,0,3,2);
      },s);
    }
    // Туловище и хвост остаются за диваном.
    c.save();c.beginPath();c.rect(-230,-264,440,264);c.clip();
    local(51,-19,-.2,()=>h.bossTail(g.clock*4),.62);
    shape('M-71 6Q-87 -56 -28 -85H22Q80 -72 67 6Z',gradient(-77,80,'#ffb426','#c53908'),5);
    shape('M-46 -51L-28 -29L-22 -40L-6 -8L5 -25L22 -8L45 -57Z',white,2.5);
    local(headX,headY,tilt,()=>h.bossFace('watch',look,blink,0,1,g.clock,
      1-.2*open,show>.12?{open,chew,side:jaw}:null));
    c.restore();
    const gripX=bucketX+36*show,gripY=bucketY+15*show;
    line(ink,34*show,-46,-22,gripX,gripY);
    line('#ee6b08',26*show,-46,-22,gripX,gripY);
    local(bucketX,bucketY,-.055,()=>{
      shape('M-56 -33H56L42 46Q0 54 -42 46Z',gradient(-28,72,'#fffdeb','#f9b979'),4.5);
      shape('M-52 -27H-34L-28 44H-40Z M-22 -27H-7L-5 47H-16Z M7 -27H22L16 47H5Z M34 -27H52L40 44H28Z',coral);
      oval(0,7,23,21,gold,3);
      for(const [x,y] of [[-10,3],[0,-3],[10,3]])oval(x,y,4,4.7,ink);
      oval(0,12,9,7,ink);
      oval(0,-34,56,11,'#cc5f1d',4);
      for(let i=0;i<12;i++){
        if(i!==5)kernel(-43+17*(i%6),-35-(i<6?13:0)-8*sin(i*.67),i,1.04);
      }
      h.box(-58,-36,116,12,6,white,3.5);
      line('#e49345',2,-52,-28,49,-28);
    },show);
    local(gripX,gripY,-.1+.62*show,()=>paw(false,.4));
    // Вторая лапа тянется поперёк груди, сгибаясь в локте.
    const elbowX=mix(57,16,reach*(1-back)),elbowY=-7-12*lift*(1-back);
    const span=Math.hypot(handX-elbowX,handY-elbowY);
    for(const [col,w] of [[ink,36],['#e35308',28],['#ff9b0a',21]]){
      c.beginPath();c.moveTo(46,-28);
      c.quadraticCurveTo(elbowX+6,elbowY+4,elbowX,elbowY);
      c.quadraticCurveTo((elbowX+handX)/2,(elbowY+handY)/2+7,handX,handY);
      c.strokeStyle=col;c.lineWidth=w*show;c.stroke();
    }
    if(span>32)local(handX,handY,Math.atan2(elbowY-handY,elbowX-handX),()=>{
      shape('M20 -11L31 -9L27 6Z M34 -10L42 -8L38 2Z','#a9310c');
      line('#ffe246',2,27,6,36,7);
    },show*ease((span-32)/18));
    local(handX,handY,mix(.1,2.48,reach*(1-back)),()=>paw(false,sin(PI*lift)));
    if(bite<1)kernel(foodX,foodY,-.3-.9*lift,1.35*show*(1-bite)*(second?phase(0,.27):1));
    if(u>1.22&&u<1.68){
      const k=(u-1.22)/.46;
      for(let i=0;i<5;i++){
        const x=mouthX+(i%2?1:-1)*(8+(47+i*9)*k);
        const y=mouthY+98*k*k-(i+2)*10*k;
        oval(x,y,(6-i%2)*show*(1-k),5*show*(1-k),i%2?white:gold,1.8*(1-k));
      }
    }
    return true;
  }
  const scenes={
    encore(c,h,t){
      const {local,shape,box,gradient,gold,white,coral}=h;
      local(790,370,-.035,()=>{
        for(let i=-1;i<=1;i++){
          const bow=max(0,sin(t*5-i*.36))**2;
          local(i*111,-65+36*bow,(-i*.1+.28*bow),()=>h.cat(false),1.2);
        }
        box(-185,-10,370,53,12,gradient(-10,54,coral,'#a31745'),5);
        box(-192,-20,384,16,6,gold,4);
        for(let i=-2;i<=2;i++)local(i*72,3,0,()=>{
          shape('M-36 0Q0 57 36 0Z','#ec365a',3);
          h.oval(0,12,6,6,gold,2);
        });
        for(let i=-1;i<=1;i++){
          const k=(t*.8+i*.27+1)%1;
          heart(h,i*119+8*sin(k*6),-128-92*k,1.12*sin(PI*k));
        }
        h.shine(-179,-12,16,white);
      },pop(t));
    },
    airmail(c,h,t){
      const {local,shape,line,white,blue,coral,gold,gradient}=h;
      for(let i=0;i<4;i++){
        const u=(t-i*.44)/3.48;
        if(u<0||u>1)continue;
        const y=484-202*clamp(u*4)+48*sin(9*u+i);
        local(320+1460*u,y,-.55*(1-clamp(u*4))+.21*cos(9*u+i),()=>{
          for(let j=-1;j<=1;j++)line(white,3,-85,8*j,-120-15*cos(t*18+j),8*j);
          shape('M-65 -36L79 0L-61 24L-38 -5Z',gradient(-35,58,white,'#bad0ff'),4);
          shape('M-38 -5L-21 34L-13 9L79 0Z',[coral,blue,gold,h.mint][i],3);
          shape('M-13 9L-21 34L19 6Z',white,3);
          line(blue,3,-45,-25,-14,-17);
          h.oval(2,-8,3.5,4,h.ink);
          h.shine(71,-3,11+3*sin(7*t));
        },pop(t-i*.44));
      }
    },
    payday(c,h,t){
      const {local,shape,line,oval,txt,gradient,gold,mint,white}=h;
      local(590,416,0,()=>{
        const k=pop(t);
        line(h.ink,13,0,0,0,-133*k);line(mint,6,0,0,0,-133*k);
        for(const s of [-1,1])local(0,-25,s*.07*sin(t*5),()=>{
          c.scale(s,1);
          shape('M0 -1Q2 -72 85 -57Q56 7 0 -1Z',gradient(-58,61,'#abff72','#2bb477'),4);
          line('#158b78',4,0,-1,37,-33);
        },k);
        shape('M-40 -15H40L31 35H-31Z',gradient(-14,50,'#ffb242',h.coral),4);
        h.box(-47,-22,94,15,5,gold,4);
        local(0,-133*k,0,()=>{
          for(let i=0;i<8;i++)local(0,0,i*PI/4+t*.46,()=>{
            h.box(-21,-83,42,58,5,mint,4);
            h.box(-15,-76,30,46,3,null,2,'#218a70');
            oval(0,-61,9,10,'#218a70');
            txt('₽',0,-61,14,white);
          });
          oval(0,0,48,48,gradient(-46,90,'#fff477','#ff9821',gold),5);
          oval(0,0,38,38,null,3,'#e99818');
          txt('₽',0,1,55);
          h.shine(-33,-33,17);
        },pop(t-.16));
      },pop(t));
    },
    rocket(c,h,t){
      const {local,shape,oval,gradient,white,gold,coral}=h;
      const k=clamp(t/4.2);
      local(451+800*k,402-154*sin(k*PI)-468*k**6,.85+.3*sin(t*3),()=>{
        for(let i=0;i<7;i++){
          const a=(t*1.6+i/7)%1;
          oval(13*sin(18*a),30+128*a,20*a,16*a,'#fffdf3b8');
        }
        shape('M-39 17L-34 -40L-5 -14L32 -40L40 17L0 0Z',coral,4);
        local(0,0,0,()=>{
          c.scale(1,.85+.18*sin(38*t));
          shape('M-22 0Q-26 24 0 83Q28 21 22 0Z',gradient(1,80,gold,coral),4);
          shape('M-12 0Q-14 17 0 43Q14 17 12 0Z',white);
        });
        window.drawProp(c,'mug',t);
      },1.3*pop(t));
    },
    saucer(c,h,t){
      const {local,shape,oval,gradient,white,gold,mint,blue}=h;
      const x=848+213*sin(t*2),y=289+40*cos(t*4.2);
      local(x,y,.13*cos(t*3),()=>{
        shape('M-31 16L-113 134H113L31 16Z',gradient(12,120,'#82fffda8','#23eee400'));
        oval(0,1,69,32,blue,5);
        oval(0,-20,64,59,gradient(-75,91,'#adffff','#3879c3'),5);
        local(-10,-25,.23*sin(t*5),()=>{
          h.line(h.ink,14,18,0,37,-21);
          h.line(white,8,18,0,37,-21);
          shape('M30 -22Q24 -35 36 -35Q42 -45 49 -37Q59 -31 48 -23L40 -17Z',white,3);
          oval(0,0,34,21,gradient(-21,42,gold,'#ca4d0d'),4);
          oval(-9,-7,11,5,'#fff093');
          oval(12,-5,4,5,h.ink);
        });
        shape('M-51 -45Q-37 -76 -4 -70L-16 -61Q-32 -58 -45 -37Z',white);
        oval(0,6,111,25,gradient(-18,50,white,'#6368ce'),5);
        for(let i=-2;i<=2;i++)oval(39*i,8-2*i*i,9,7,sin(t*14+i*2)>0?mint:gold,3);
        h.shine(90,-8,15);
      },pop(t));
    },
    award(c,h,t){
      const {local,box,shape,oval,line,gradient,white,gold,ink}=h;
      local(1088,288+6*cos(4*t),.06*sin(t*4),()=>{
        h.light(0,0,216,180,gold,.75);
        glitter(h,0,0,137,110,t);
        const metal=gradient(-79,120,'#fff598','#ed7e13',gold);
        for(const s of [-1,1])local(0,0,0,()=>{
          c.scale(s,1);
          const handle='M61 -58H93Q98 2 44 7';
          shape(handle,null,20,ink);shape(handle,null,11,gold);
        });
        shape('M-16 20H16V55L50 71H-50L-16 55Z',metal,5);
        shape('M-70 -73H70Q66 27 0 33Q-68 24 -70 -73Z',metal,5);
        box(-79,-80,158,17,7,gold,4);
        line(white,5,-56,-49,-53,-31,-45,-16);
        oval(0,-23,34,34,'#ffb835',3,'#d06615');
        // Лапа вместо победной звезды.
        oval(0,-14,15,12,ink);
        for(let i=-1;i<=1;i++)oval(16*i,-36+5*i*i,5.5,7,ink);
        box(-64,67,128,40,7,ink);
        box(-56,72,112,29,4,gold);
        h.txt('ФАКТ!',0,88,23);
        h.shine(-69,-77,14+9*sin(t*8));
      },pop(t));
    },
    hold(c,h,t){
      const {local,box,oval,line,shape,gradient,blue,ink,gold,mint,coral,white}=h;
      local(704,275,0,()=>{
        const pulse=sin(11*t);
        for(const s of [-1,1]){
          for(let i=0;i<2;i++){
            const k=(t*.63+i*.5+(s+1)*.14)%1;
            local(s*(138+56*k),16-141*k,.18*s*cos(t*5+i),()=>{
              shape('M0 0V-44L30 -52V-9M0 -34L30 -42',null,10,ink);
              shape('M0 0V-44L30 -52V-9M0 -34L30 -42',null,5,i?mint:gold);
              for(let j=0;j<=1;j++)oval(j*30-9,-j*9,13,9,i?mint:gold,4);
            },sin(PI*k));
          }
        }
        local(0,-38+7*pulse,.15*sin(t*5.5),()=>{
          h.cat();
          shape('M-46 0C-53 -76 53 -76 46 0',null,10,ink);
          shape('M-46 0C-53 -76 53 -76 46 0',null,4,blue);
          for(const s of [-1,1])box(s*45-9,-19,18,39,7,coral,4);
        },1.42);
        box(-134,12,268,74,14,gradient(12,74,'#938ccd','#43436e'),5);
        for(const s of [-1,1])local(s*78,47,0,()=>{
          c.scale(1,.61);
          oval(0,0,47,47,ink,3);
          oval(0,0,36,36,null,2,'#696388');
          oval(0,0,19,19,s===1?coral:mint);
          local(0,0,t*6*s,()=>line(white,4,23,0,39,0));
          oval(0,0,5,5,white);
        });
        for(let i=-1;i<=1;i++)box(13*i-4,56-13*sin(11*t+i),8,22+13*sin(11*t+i),3,i?mint:gold,2);
      },pop(t));
    },
    missing(c,h,t){
      const {local,box,oval,line,shape,txt,light,ink,mint,white}=h;
      const glitch=(t%1.54)<.11;
      local(790+(glitch?sin(t*178)*9:0),299+4*sin(4*t),0,()=>{
        light(0,0,328,183,mint,.44);
        box(-242,-100,484,200,17,'#16244ef5',5,ink);
        box(-236,-94,472,188,12,null,3,mint);
        for(let y=-85;y<=84;y+=9)line('#51ffff13',3,-230,y,230,y);
        local(-146,-20,.1*sin(t*5),()=>{
          box(-49,-54,98,124,10,null,5,white);
          line(white,8,-13,-42,13,-42);
          oval(0,-6,20,20,mint);
          shape('M-34 47Q-34 18 0 18Q34 18 34 47Z',mint);
          line(ink,18,-54,67,54,-58);
          line(h.coral,11,-54,67,54,-58);
        },.86);
        txt('404',57,0,119,glitch?h.coral:'#28779b',248);
        txt('404',glitch?69:62,-5,119,white,248);
        txt('СОТРУДНИК НЕ НАЙДЕН',0,69,25,mint,407);
        const y=-86+174*((t*.64)%1);
        line('#6cfff880',4,-231,y,231,y);
      },pop(t));
    },
    dream(c,h,t){
      const {local,oval,shape,white}=h;
      for(let i=0;i<3;i++){
        const r=(11+6*i)*pop(t-.08*i);
        oval(500+7*cos(i+4*t),580-55*i,r,r,white,3);
      }
      local(514,326+8*sin(t*3),0,()=>{
        shape('M-124 78C-205 64 -184 -31 -122 -37C-140 -113 -36 -135 4 -104C51 -146 137 -109 125 -43C211 -33 184 97 108 84Q48 118 -16 92Q-88 118 -124 78Z',
          h.gradient(-110,205,white,'#c7e9ff',white),5);
        local(41*sin(4*t),56+6*cos(t*8),.07*sin(8*t),()=>{
          window.drawProp(c,'bot',t);
          local(0,-76,.18*sin(8*t),()=>h.cat(false));
        },.98);
        heart(h,99,-53,1.14+.23*sin(9*t));
        h.shine(-109,19,14+5*sin(7*t),h.gold);
      },pop(t-.11));
    },
    flight(c,h,t){
      const {local,shape,line,oval,gradient,white,gold,coral,mint}=h;
      const u=t/5;
      local(1760-1920*u,334+23*sin(t*3),.15*cos(t*3),()=>{
        for(let i=0;i<4;i++){
          const x=75+40*((4*t+i*.25)%1);
          line(white,4,x,32*i-58,x+62,32*i-58);
        }
        for(let i=-1;i<=1;i++){
          const x=61*i+8*sin(t*5+i), y=-123+i*i*22;
          line(h.ink,3,13,6,x,y+34);
          local(x,y,.26*i,()=>{
            shape('M0 40C-57 12 -46 -45 0 -45C46 -45 57 12 0 40L6 49H-6Z',
              gradient(-43,86,white,[mint,coral,gold][i+1]),4);
            oval(-18,-20,7,10,white);
          });
        }
        local(0,88,0,()=>window.drawProp(c,'chair',t));
        local(-17,-9,.08*cos(4*t),()=>h.cat(),.91);
        shape('M11 21Q59 7 110 22L89 28L109 45Q79 36 11 34Z',coral,4);
        line(white,3,46,22,78,23);
      },1.15);
    },
    fireworks(c,h,t){
      const {local,oval,light,line,shine}=h;
      for(let i=0;i<6;i++){
        const a=t-i*.55;
        if(a<=0||a>=1.8)continue;
        const x=[355,1070,708,1300,469,870][i], y=263+i%3*61;
        const col=[h.gold,h.mint,'#ff99dd'][i%3];
        if(a<.37){
          const z=626+(y-626)*a/.37;
          line(col,4,x,z,x,z+47);shine(x,z,16);continue;
        }
        const k=(a-.37)/1.43;
        local(x,y+72*k*k,-.23+.46*(i%2),()=>{
          c.globalAlpha*=1-k*k;
          light(0,0,236,202,col,.76);
          for(let j=0;j<20;j++)local(0,0,j*PI/10,()=>{
            const r=(142+84*(j%2))*(1-(1-k)**4);
            line(col,4,r*(.58+.42*k),0,r,0);
            shine(r,0,10,h.white);
          });
          local(0,0,0,()=>{
            oval(0,19,46,33,col,4,h.white);
            for(let j=0;j<4;j++)oval(j*38-57,(j===1||j===2)?-48:-22,13,19,col,4,h.white);
          },pop(k*1.6));
        });
      }
    }
  };
  reset();
  return {reset,step,draw,drawPopcorn};
};
