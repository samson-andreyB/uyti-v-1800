window.makePainter=function(canvas,game,ui) {
  'use strict';
  const c=canvas.getContext('2d',{alpha:false});
  let g=game,p=g.p;
  const bg=document.createElement('canvas'), bc=bg.getContext('2d');
  const end=new Image(); end.src='home.png';
  const ink='#19182c', white='#fffdf3', gold='#ffda44', coral='#ff4e59', blue='#4670ff',
    mint='#39edac', dark='#2a2941', cream='#fff1c8';
  const {sin,cos,PI,abs,max,min}=Math;
  const clamp=(n,lo,hi)=>max(lo,min(hi,n));
  const two=n=>String(n).padStart(2,'0');
  let last=-1, t, paintOffice;
  function local(x,y,angle,fn,scale=1) {
    c.save(); c.translate(x,y); if(angle)c.rotate(angle);
    if(scale!==1)c.scale(scale,scale);
    fn(); c.restore();
  }
  function finish(fill,w,s) {
    if(fill){c.fillStyle=fill;c.fill();}
    if(w){c.lineWidth=w;c.strokeStyle=s||ink;c.stroke();}
  }
  function box(x,y,w,h,r,col,b=0,s) {
    c.beginPath(); c.roundRect(x,y,w,h,r); finish(col,b,s);
  }
  function oval(x,y,a,b,color,w=0,s) {
    c.beginPath(); c.ellipse(x,y,a,b,0,0,PI*2); finish(color,w,s);
  }
  function line(color,w,...a) {
    c.strokeStyle=color; c.lineWidth=w;
    c.beginPath(); c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.stroke();
  }
  const paths=new Map();
  function shape(d,color,w=0,s=ink){
    let a=paths.get(d);
    if(!a){a=new Path2D(d);if(paths.size<1200)paths.set(d,a);}
    if(color){c.fillStyle=color;c.fill(a);}
    if(w){c.lineWidth=w;c.strokeStyle=s;c.stroke(a);}
  }
  function font(n){c.font='900 '+n+'px "Arial Black","Segoe UI",Arial,sans-serif';}
  function txt(str,x,y,n,color=ink,width=1500,align='center',border=0,edge=ink) {
    font(n); c.textBaseline='middle'; c.textAlign=align;
    if(border){c.strokeStyle=edge;c.lineWidth=border;c.strokeText(str,x,y,width);}
    c.fillStyle=color; c.fillText(str,x,y,width);
  }
  function tag(s,x,y,col=white,limit=238,size=24){
    font(size); const w=min(c.measureText(s).width+31,limit);
    box(x-w/2+2,y-18,w,42,10,'#191231bb');
    box(x-w/2,y-23,w,42,10,col,4);
    box(x-w/2+3,y+10,w-6,7,[0,0,6,6],'#762a521f');
    line('#fffefa86',2.6,x-w/2+9,y-18,x+w/2-9,y-18);
    txt(s,x,y-1,size,ink,w-16);
  }
  function shine(x,y,r,col=white) {
    local(x,y,0,()=>shape('M0 -1Q.08 -.08 .8 0 Q.08 .08 0 1 Q-.08 .08 -.8 0 Q-.08 -.08 0 -1',col),r);
  }
  function gradient(y,h,top,bottom,middle){
    const fill=c.createLinearGradient(0,y,0,y+h);
    fill.addColorStop(0,top);
    if(middle)fill.addColorStop(.48,middle);
    fill.addColorStop(1,bottom);
    return fill;
  }
  // Одно мягкое пятно на цвет. Переносим и растягиваем без фильтра blur.
  const lamps=new Map();
  function light(x,y,w,h,color,alpha=1) {
    let sprite=lamps.get(color);
    if(!sprite){
      sprite=document.createElement('canvas');
      sprite.width=sprite.height=160;
      const b=sprite.getContext('2d'),g=b.createRadialGradient(80,80,0,80,80,80);
      g.addColorStop(0,color);
      g.addColorStop(.28,color+'aa');
      g.addColorStop(.62,color+'37');
      g.addColorStop(1,color+'00');
      b.fillStyle=g;b.fillRect(0,0,160,160);
      lamps.set(color,sprite);
    }
    const a=c.globalAlpha;
    c.globalAlpha=a*clamp(alpha,0,1);
    c.drawImage(sprite,x-w,y-h,w*2,h*2);
    c.globalAlpha=a;
  }
  function contact(x,y,w,h=10){
    light(x,y,w*1.38,h*1.8,'#180f39',.52);
    oval(x,y,w*.78,h*.67,'#170e333d');
  }
  // Координаты передаются в локальной системе персонажа.
  function characterShadow(actor,width){
    let surface=756;
    for(const s of g.platforms){
      if(s.hidden||s.invisible||s.y<actor.y-.2||actor.x<s.a-13||actor.x>s.b+13)continue;
      surface=min(surface,s.y);
    }
    const height=clamp((surface-actor.y)/220,0,1);
    c.save();
    c.globalAlpha=1-.61*height;
    contact(0,surface-actor.y-1,width*(1-.39*height),10-height*4);
    c.restore();
  }
  function sheen(x,y,w,h,r,phase){
    const k=phase%1;
    if(k>.21)return;
    c.save();
    c.beginPath();c.roundRect(x,y,w,h,r);c.clip();
    c.translate(x+(w+h+53)*k/.21-30,y);
    c.transform(1,0,-.8,1,0,0);
    c.fillStyle='#fffcde8c';c.fillRect(0,0,16,h);
    c.fillRect(23,0,5,h);
    c.restore();
  }
  function skull(x,y,color) {
    local(x,y,0,()=>{
      shape('M-13 9 Q-24 7 -22 -5 Q-20 -22 0 -22 Q20 -22 22 -5 Q24 7 13 9 L11 18 H-11 Z',color,3);
      oval(-9,-3,6,6.6,ink); oval(9,-3,6,6.6,ink);
      shape('M-3 8L0 3L3 8Z',ink);
      line(ink,3,-4,15,-4,19);line(ink,3,4,15,4,19);
    });
  }
  function cat(angry=false) {
    // Кот, руководитель отдела кадров.
    const time=ui.menu&&!ui.menu.movie&&ui.page!=='game'&&ui.page!=='pause'?ui.menu.clock:t;
    shape('M-35 -7L-36 -39Q-36 -44 -30 -42L-12 -30Q0 -34 13 -30L31 -42Q37 -44 36 -37L34 -7L41 -10L38 2L44 5L39 10Q39 25 22 31Q0 38 -24 30Q-38 24 -39 10L-44 5L-38 2L-41 -10Z',gradient(-41,72,'#ffe071','#f56b28','#ffad25'),4.5);
    shape('M-31 -34L-18 -26L-30 -18Z M30 -34L18 -26L30 -18Z','#ff6170',1.8,'#9b3930');
    shape('M-12 -28L-7 -15L-3 -30M2 -30L7 -16L11 -28M-39 5L-33 10L-25 5M39 5L33 10L25 5','#ad4528');
    shape('M-32 -36L-16 -27M16 -27L32 -36M-4 -28L2 -28',null,2.1,'#fffba5');
    oval(0,17,28,14,cream);
    for(const dir of [-1,1]) {
      local(0,0,0,()=>{
        c.scale(dir,1);
        oval(16,-1,12,11,angry?'#fff5b8':white,3);
        oval(13,-1,angry?3.1:4.7,7,ink);
        oval(12,-4,1.3,1.7,white);
        if(angry)shape('M3 -6L31 -19Q26 -7 5 -3Z',ink,2);
        else line(ink,4,6,-10,26,-13+1.6*sin(time*4));
        line(ink,3,29,10,44,7);line(ink,3,30,15,44,18);
        oval(19,14,1.1,1.1,'#ae5726');oval(24,16,1,1,'#ae5726');
      });
    }
    shape('M-5 8Q0 5 5 8L0 13Z',ink,2);
    if(angry){
      shape('M-17 16Q0 24 19 13Q14 28 1 27Q-11 27 -17 16Z',white,2.5);
      line(ink,1.5,-8,19,-6,25,0,20,5,26,8,19);
    }else shape('M-11 15Q-7 22 0 14Q9 22 16 11',null,3);
    local(0,36,.069*sin(time*6),()=>{
      shape('M-17 -7L0 -1L17 -7L16 8L0 2L-16 8Z',coral,3);
      oval(0,0,5,5,'#ff9348',2.6);
      line('#ffac88',2,-13,-3,-9,-2);
    });
  }
  // Крупный план шефа. Тот же рисунок выглядывает из-за мебели и попадает
  // в панель комикса. Игровые коты с подписью и коллизиями рисуются отдельно.
  function bossFace(mood,look,blink=0) {
    const grin=mood==='grin', shock=mood==='shock', watching=mood==='watch';
    const fur=gradient(-87,158,'#ffe159','#ee5419','#ffa41a');
    const stripe='#bd431d', biscuit='#fff2ca';
    const head='M-81 -14Q-86 -48 -85 -89Q-84 -95 -78 -92Q-48 -81 -30 -63Q-8 -69 12 -65L5 -76Q21 -74 31 -62Q51 -80 80 -92Q86 -95 85 -87Q86 -47 81 -14L95 -22L89 -3L104 -1L91 12L99 19L84 22Q78 48 52 59L59 65L33 66Q0 77 -33 66L-59 65L-52 59Q-78 48 -84 22L-99 19L-91 12L-104 -1L-89 -3L-95 -22Z';
    shape(head,fur,6);
    shape('M-80 -78L-75 -87Q-51 -76 -32 -58Q-2 -67 19 -59L15 -70L30 -58Q55 -78 79 -87L81 -76L76 -79L28 -49Q0 -61 -33 -50L-75 -80Z','#fff6a1');
    shape('M-21 -61L-12 -37L-9 -63M-5 -64L0 -29L6 -64M11 -61L16 -42L22 -59',stripe);
    shape('M-75 26Q-37 -2 0 7Q37 -2 75 26L64 25L72 33Q59 66 0 68Q-59 66 -72 33L-64 25Z',
      gradient(6,61,'#fffbe8','#ffca87',biscuit));
    for(const dir of [-1,1])local(0,0,0,()=>{
      c.scale(dir,1);
      shape('M76 -77L40 -54Q60 -49 73 -29Z','#ff7669',3,stripe);
      shape('M72 -71L46 -55L57 -52Z','#e73749');
      shape('M79 -21L67 -8L82 -12L77 0L60 6L84 9L75 18L85 15L86 11L96 3L83 2L89 -13L78 -8Z',stripe);
      shape('M62 -48L72 -39L71 -57L65 -49Z',biscuit);
      if(shock){
        oval(35,-14,31,29,white,5);
        oval(31+dir*look*8,-11,5,8,ink);
        shape('M16 -45Q35 -62 60 -49',null,5);
        line('#f46043',3,45,17,50,10,55,14,60,8);
      }else if(blink>.85){
        shape('M10 -4Q36 9 61 -12',null,6);
      }else{
        local(35,-12,-.13,()=>{
          c.scale(1,1-blink*.85);
          const pupil=dir*look*10-2;
          oval(0,-2,28,21,gradient(-22,38,'#ffec70','#fffce5'),5);
          oval(pupil,5,watching?6:4,13,ink);
          oval(pupil+2,3,2,2.7,white);
        });
        shape('M2 -12L7 -32L44 -41L74 -32Q54 -21 7 -7Z','#ffac19');
        shape('M4 -10Q39 -23 74 -36Q58 -22 13 -7L4 -4Z',ink,3);
        shape('M17 -21L47 -35',null,3,'#ffda57');
      }
      for(const [x,y] of [[56,21],[63,25],[62,17]])oval(x,y,1.9,1.9,'#b15132');
      shape('M65 15L112 4L73 19Z M70 24L116 30L66 28Z',ink,1.6);
      if(!watching){
        shape('M64 -14Q72 -22 76 -19L69 -15L86 -18L74 -11L80 -11L63 1L69 -8L61 -2Z','#ffe586');
        shape('M72 26Q71 46 36 58L43 52L24 59L31 50L59 32L56 40Z','#ffb76a');
        shape('M53 15Q77 4 106 9Q85 8 53 15Z M61 20Q95 19 120 33Q91 22 61 20Z',white);
      }
    });
    if(grin){
      shape('M-52 15Q0 42 52 15Q32 61 0 60Q-33 61 -52 15Z',
        gradient(18,39,'#ebabbf',white,'#ffe7df'),4);
      shape('M-42 21L-22 48L-18 28L-4 58L5 29L15 56L24 27L30 46L42 22',null,2.5);
      shape('M-42 22Q0 41 42 22Q16 41 -36 32Z','#8a78c444');
    }else if(shock){
      shape('M-28 55Q-29 22 0 20Q29 22 28 55Q0 66 -28 55Z','#621433',5);
      shape('M-23 53Q-9 33 0 46Q13 35 23 53Q0 61 -23 53Z','#ff6477');
      shape('M-18 29L-13 39L-9 25M9 25L13 39L18 29',white);
    }
    shape('M-30 13Q-18 25 0 11Q18 25 30 13',null,watching?6:3.4);
    shape('M-11 5Q-11 -1 0 -1Q11 -1 11 5L0 13Z','#ff5262',3.5);
    oval(-3,3,3,1.5,white);
    local(0,71,.06*sin(t*7),()=>{
      shape('M-36 -14L0 -4L36 -14L34 16L0 5L-34 16Z',gradient(-12,25,'#ff6246','#b40934'),5);
      shape('M-24 -3L-8 1L-23 5M24 -3L8 1L23 5',null,3,'#970d3c');
      shape('M-32 -9L-16 -5M30 -9L17 -5',null,2,'#ffb166');
      box(-9,-8,18,18,5,coral,3);
      line('#ffaf85',2,-5,-4,1,-4);
    });
  }
  function paw(claws=false) {
    shape('M-26 4Q-24 -21 0 -21Q24 -21 26 4Q26 18 10 16Q0 21 -10 16Q-26 18 -26 4Z',
      gradient(-22,35,'#ffd44e','#ff8329'),5);
    shape('M-20 1Q0 -6 20 1Q27 14 9 14Q0 18 -9 14Q-27 14 -20 1',cream);
    shape('M-9 15Q-12 9 -10 5M9 15Q12 9 10 5',null,3);
    if(claws){
      shape('M-21 -6Q-10 -25 6 -17Q-5 -17 -10 -10L-12 -14Z','#fff2a1');
      for(const i of [-1,0,1])local(i*15,10-abs(i)*2,i*.17,()=>{
        shape('M-6 2C-6 -5 5 -5 6 1Q7 9 -2 18Q-1 9 -6 2Z',white,2.4);
        shape('M3 0Q7 3 0 13Q3 6 -1 1Z','#f1b999');
      });
    }
  }
  function costume(){
    if(g.theme===2)local(2,-61,-.14,()=>{
      shape('M-34 0L-39 -25C-74 -34 -53 -73 -27 -59C-15 -93 20 -85 26 -60C57 -75 75 -32 38 -25L34 0Z',
        gradient(-67,70,white,'#babaec',white),5);
      shape('M-14 -36L-10 -14M11 -37L10 -14M-32 -9H32',null,4,'#9594bd');
    });
    if(g.theme===3){
      const band='M-88 -12Q-86 -79 0 -79Q86 -79 88 -12';
      shape(band,null,15);shape(band,null,7,'#8081bc');
      for(const s of [-1,1]){
        box(86*s-13,-34,26,52,10,gradient(-34,52,'#8087b5',dark),5);
        line(mint,5,88*s,-23,88*s,4);
      }
      shape('M91 7Q94 39 36 32',null,7);
      box(14,22,32,17,8,dark,5);oval(23,28,3,3,coral);
    }
    if(g.theme===5)local(0,-50,.08,()=>{
      line(ink,15,-75,-2,75,-2);
      for(const s of [-1,1])local(33*s,0,0,()=>{
        oval(0,0,27,22,'#ac6571',5);
        oval(0,-1,21,17,gradient(-18,26,'#2d468a','#77edff'),4);
        shape('M-17 1L0 -16H9L-13 9Z M-6 10L10 -6L13 -3L-2 12Z',white);
      });
    });
  }
  // Номер комнаты → центр спинки, стойки или монитора на дальнем плане.
  const hideouts={
    1:[444,539,.59], 3:[884,535,.46], 4:[515,538,.62], 6:[1406,418,.53,'screen'],
    7:[1080,374,.65], 10:[1203,374,.68], 12:[370,442,.58,'screen'],
    13:[1090,510,.7], 14:[796,510,.57], 15:[546,510,.63],
    19:[762,478,.57], 21:[762,478,.57], 22:[762,478,.56],
    25:[1482,360,.59,'screen'], 28:[119,360,.59,'screen'], 30:[1483,355,.55,'screen'],
    31:[575,554,.72], 32:[1002,554,.66], 34:[990,554,.71]
  };
  function supervisor(closeUp){
    const seat=hideouts[g.index+1];
    if(!seat)return;
    const [x,y,z,kind]=seat,dx=p.x-x,look=clamp(dx/290,-1,1);
    const blink=clamp(1-abs((t+g.index)%3.73-2.65)*10,0,1);
    const screen=kind==='screen';
    const mood=g.dead?'grin':g.pass?'shock':'watch';
    // При приближении героя шеф прячется. Нет собственного таймера или
    // случайных чисел — на паузе и при перемотке взгляд остаётся тем же.
    const near=clamp((217-abs(dx))/135,0,1);
    const hide=max(near*near*(3-2*near),closeUp?min(1,(g.dead||g.pass)*10):0);
    local(x,y,0,()=>{
      if(screen){
        box(-166,-87,332,174,10,gradient(-87,174,'#283665','#3083a1'),6,'#4e547e');
        light(0,0,223,150,'#81ffff',.39);
      }else oval(0,5,95,11,'#3f265432');
      c.save();
      c.beginPath();c.rect(-164,screen?-84:-244,328,screen?168:244);c.clip();
      const bob=sin(3.2*t+x)*4;
      const top=screen?9:-48+(g.theme===2?167:126)*hide;
      local(look*9,top+bob,look*.085+.027*sin(t*2),()=>{
        bossFace(mood,look,blink);
        costume();
      });
      c.restore();
      if(screen){
        box(-163,-84,326,168,7,'#39dfff34');
        for(let i=-77;i<84;i+=10)line('#14265442',3,-162,i,162,i);
        local(0,((t*.53)%1)*154-77,0,()=>box(-161,0,322,6,0,'#cfffff52'));
        oval(-141,-63,8,8,cos(5*t)>0?'#ff8b89':'#993e64');
        shape('M25 -84H98L-8 84H-81Z M112 -84H134L28 84H6Z','#ffffff21');
      }else{
        for(const s of [-1,1])local(63*s,3+s*2*sin(4*t),.1*s,paw);
        const night=g.index===3||g.index===21||g.index===33;
        light(0,-47,229,191,night?'#675f9c':'#ffdfaa',(night?.64:.29)*(1-hide));
      }
    },z);
  }
  function bubble(x,y,lineText,angry=false,limit=1218) {
    font(32);
    const w=clamp(c.measureText(lineText).width+74,464,limit);
    local(x-w/2+57,y,0,()=>{
      box(2,-40,w,88,22,ink);
      box(0,-46,w,88,22,angry?'#fff3da':white,5);
      shape('M3 -12L-17 1L3 14',angry?'#fff3da':white);
      line(ink,5,-1,-12,-17,1,-1,14);
      txt(lineText,w/2,-1,32,angry?'#ae213c':ink,w-42);
      local(-76,-3,sin(t*2)*.045,()=>{
        oval(0,4,55,55,ink);
        oval(0,0,54,54,angry?coral:gold,5);
        cat(angry);
      });
    });
  }
  // Декор меняется с отделом, у всех опор остаётся общая светлая кромка.
  const surfaces=[
    ['#ffd07a','#dd6a41','#7e393d','#fda85b'],
    ['#93e7ec','#4e86bd','#364671','#89cef5'],
    ['#fff0cc','#d6896e','#9b4b55','#ff8d63'],
    ['#c97a55','#773f4b','#4a3044','#dd9252'],
    ['#606cb1','#303761','#1f213f','#45ebff'],
    ['#8c8eb5','#4e4b7c','#302d57','#ffad35']
  ];
  function platform(o) {
    const w=o.b-o.a,theme=g.theme;
    const [top,bottom,shade,trim]=surfaces[theme];
    const tech=theme>=4;
    local(o.a,o.y,0,()=>{
      if(o.h===1) {
        contact(w/2,125,w*.62,17);
        box(14,15,w-16,116,7,'#19132c7d');
        box(10,17,w-20,110,8,gradient(25,90,bottom,shade),5);
        for(const x of [24,w-36])box(x,123,14,9,2,shade,4);
        const cols=w<222?1:w>474?3:2;
        const span=(w-50)/cols;
        for(let i=0;i<cols;i++){
          const a=22+i*span,len=span-4;
          const center=a+len/2;
          box(a,31,len,85,6,gradient(30,88,top,bottom),3.7);
          box(a+3,35,len-6,9,3,'#fff6b456');
          line('#fff0cb57',2.4,a+6,108,a+6,45,a+len-8,45);
          box(a+4,104,len-8,8,2,'#24163635');
          if(theme===4){
            box(a+10,47,len-20,55,7,'#222843',3);
            for(let u=a+17;u<a+len-58;u+=10)box(u,55,5,39,2,'#5864a0');
            for(let j=0;j<3;j++){
              const on=sin(t*5+j*8+i*12+o.a)>-.25;
              const y=59+j*14,clr=j===0?gold:mint;
              if(on)light(a+len-30,y,26,19,clr,.42);
              box(a+len-39,y-3,18,6,3,on?clr:'#4f5276');
            }
          }else if(theme===5){
            for(const dir of [-1,1])local(center,74,0,()=>{
              c.scale(dir*(len-20)/138,1);
              shape('M-65 -24L-35 0L-65 24H-46L-19 0L-46 -24Z',shade,2);
              line('#b1b8d7',2,-63,-24,-46,-24,-19,0);
            });
            box(center-14,50,28,47,5,shade,3);
            box(center-8,55,16,24,3,trim,2);
            oval(center,89,3,3,trim);
          }else{
            if(theme===0||theme===3){
              for(let j=0;j<3;j++){
                const y=78+j*9;
                line('#55213b32',2,a+10,y,a+len*(.3+.14*j),y-1);
                line('#ffeb9138',2,a+len*.65,y+3,a+len-11,y+2);
              }
            }
            if(theme===1){
              box(center-30,50,60,25,4,white,3);
              line('#676683',3,center-19,61,center+17,61);
              line('#676683',2,center-19,67,center+5,67);
            }else if(theme===2){
              for(let j=-1;j<=1;j++)line('#b66262',3.3,center+22*j-6,93,center+22*j+6,93);
            }
            const y=theme===1?82:54;
            box(center-22,y+5,46,12,5,'#35204485');
            box(center-23,y,46,12,5,gradient(y,12,white,theme===3?'#d97d3c':'#c28b77','#ffdb87'),3);
            oval(a+len-14,94,4,4,shade);
          }
        }
        box(12,26,w-24,15,2,gradient(26,15,'#2b153884','#25183400'));
      } else {
        for(const x of [16,w-16])local(x,22,0,()=>{
          if(x>20)c.scale(-1,1);
          shape('M0 0H50L10 37H0Z',bottom,4);
          shape('M8 8H31L8 27Z',shade);
          oval(6,29,2.4,2.4,white);
        });
      }
      box(0,0,w,29,7,shade,5);
      box(0,0,w,21,6,gradient(0,20,'#fff3b1',trim,trim),5);
      line(theme===4?white:'#fff1aa',4,7,5,w-7,5);
      for(const x of [11,w-11])oval(x,13,2.8,2.8,ink);
      if(tech){
        if(theme===4)light(w/2,4,w*.56,19,trim,.4);
        else for(const right of [false,true])local(right?w-18:18,4,0,()=>{
          if(right)c.scale(-1,1);
          for(let j=0;j<3;j++)local(j*16,0,0,()=>shape('M0 14L7 0H15L8 14Z',ink));
        });
      }
    });
  }

  function drawDoor(o) {
    const lit=o.active,col=lit?mint:coral;
    const progress=lit?clamp((t-(o.openedAt??-1))/.29,0,1):0;
    const k=1-(1-progress)**3;
    const pulse=.5+.5*sin(t*(lit?5:3.1));
    contact(0,-4,115,13);
    light(0,-122,159,209,col,lit?.4:.19);
    if(lit){
      light(0,-54,183,120,mint,.39+.21*pulse);
      light(0,-6,182,32,mint,.74);
    }
    box(-86,-204,178,204,13,'#24213b');
    box(-86,-210,172,209,11,gradient(-210,210,'#99a0da','#514c79','#655e90'),6);
    box(-75,-202,150,197,6,gradient(-202,196,'#e1e9fa','#777ba4'),4);
    box(-66,-191,132,190,4,lit?'#0c484d':'#3e3a58',5);
    for(const dir of [-1,1])local(0,0,0,()=>{
      c.scale(dir,1);
      box(71,-164,13,105,6,ink,2);
      light(78,-110,27,84,col,.49);
      box(75,-159,6,94,3,col);
      line(white,1.8,76,-153,76,-133);
      for(let i=0;i<3;i++)line(ink,3.8,74,-42+i*9,82,-46+i*9);
      oval(78,-181,3,3,ink);
    });
    if(lit){
      box(-59,-184,118,180,4,gradient(-182,177,'#0e8d9f','#edffe0','#28edb3'));
      for(let j=0;j<6;j++){
        const f=(t*.45+j*.19)%1;
        const x=-53+(j*41)%98;
        box(x,-7-f*168,3+j%3,14+j%4*6,2,'#fbfff48c');
        shine(x,-10-f*151,5+4*sin(PI*f),white);
      }
    }
    if(!lit||k<1){
      c.save();
      c.beginPath();c.rect(-61,-185,122,183);c.clip();
      for(const dir of [-1,1])local(0,0,0,()=>{
        c.scale(dir,1);c.translate(61*k,0);
        box(0,-184,59,180,3,gradient(-184,180,'#9b95c1','#494465','#64608b'),3);
        box(10,-167,38,57,6,gradient(-167,57,'#38769a','#a7edeb'),4);
        shape('M13 -150L45 -163V-146L13 -133Z M13 -128L45 -141V-137L13 -124Z','#c7fcff');
        shape('M4 -44L54 -64V-44L4 -24Z M4 -20L54 -40V-35L4 -15Z','#c2d6f62e');
        line('#aaa8dd',2,4,-177,4,-8);
      });
      c.restore();
    }
    if(lit){
      local(0,-91+4*sin(5*t),o.x<500?PI:0,()=>{
        light(0,0,84,86,'#fffaca',.38);
        shape('M-34 -12H0V-33L36 0L0 33V12H-34Z',white,5);
      },.72+.28*k);
      if(progress<1){
        c.save();c.globalAlpha=1-progress;
        oval(0,-93,86+progress*85,101+progress*87,null,6,mint);
        c.restore();
      }
    }else{
      box(-31,-97,62,56,11,ink,3);
      light(0,-65,56,49,coral,.25+.33*pulse);
      box(-12,-88,24,32,12,null,6,col);
      box(-20,-76,40,27,5,col);oval(0,-65,5,5,ink);
      line('#ffb38d',3,-15,-72,-7,-72);
      line(ink,4,0,-65,0,-59);
    }
    for(let i=0;i<3;i++)line(ink,2,-49,-8+i*3,49,-8+i*3);
    light(0,-225,122,73,col,.46+.22*pulse);
    box(-71,-245,142,52,10,ink,5);
    box(-65,-240,130,41,7,gradient(-240,41,lit?'#bcffe5':'#ff9675',col,col));
    sheen(-65,-240,130,41,7,t*.32);
    txt(o.label,0,-218,26,ink,119);
    if(o.bite){
      for(const x of [-59,-30,0,30])local(x,-179,0,()=>shape('M0 0L16 49L30 0Z M0 179L16 130L30 179Z',white,4));
    }
  }

  // На платформе и в руках один и тот же предмет. В маленькой версии
  // сохраняем силуэт, убираем мелкий текст, усиливаем внешний контур.
  function pickup(label,small=false){
    const edge=small?8:4.5;
    if(label==='РЫБА'){
      const water=gradient(-29,60,'#a8feff','#238cdb','#4fe6f5');
      local(-30,0,.24*sin(t*9),()=>{
        shape('M6 0Q-10 -25 -30 -24L-24 0L-30 24Q-12 24 6 0Z',water,edge);
        line(blue,3,-23,-10,-14,-5);line(blue,3,-23,10,-14,5);
      });
      shape('M-16 -23L-19 -37Q5 -40 20 -22Z',blue,edge);
      shape('M-33 0Q-6 -45 39 -19Q49 -12 54 0Q17 52 -33 0Z',water,edge);
      shape('M-19 10Q18 20 48 -3Q23 37 -19 10Z','#e7fff8');
      shape('M10 -20Q-2 0 11 19',null,4,'#2064b7');
      shape('M-3 -2L-15 0Q-10 14 0 8Z',blue,3);
      oval(31,-4,9,10,white,3);oval(34,-4,5,6,ink);oval(35,-7,2,2,white);
      if(!small)line(white,3,-16,-11,-4,-17,9,-20);
    }else if(label==='КЛЮЧ'){
      local(0,0,.52,()=>{
        const brass=gradient(-30,62,'#fffaae','#fa8b16',gold);
        shape('M-15 -11H49L58 -2V21H44V11H34V25H19V11H-15Z',brass,edge);
        line('#fffbc1',5,-13,-5,45,-5);
        oval(-28,0,29,30,brass,edge);
        oval(-29,0,11,11,'#aa5417',edge*.78);
        oval(-31,1,7,7,ink);
        shape('M-50 -4Q-48 -20 -31 -22',null,5,white);
        if(!small)shine(-45,-21,9+6*cos(6*t));
      });
    }else if(label==='ВИЛКА'){
      local(0,0,.84,()=>{
        const steel=gradient(-51,101,white,'#8e9ddd','#c3eeff');
        shape('M-22 -49Q-16 -55 -13 -50L-12 -25H-5V-50Q0 -55 5 -50V-25H12L13 -50Q18 -55 22 -49L23 -22Q24 -7 7 -4L10 43Q10 56 0 56Q-10 56 -10 43L-7 -4Q-23 -7 -23 -22Z',steel,edge);
        line(white,4,-3,1,-4,43);
        shape('M-17 -17Q0 -6 17 -17',null,3,'#627fc4');
        if(!small)shine(18,-49,10+6*cos(4*t));
      });
    }else if(label==='ПРОБКА'){
      local(0,0,.38,()=>{
        shape('M-30 -24H30L22 29Q0 45 -22 29Z',gradient(-20,53,'#bf5b29','#ef943e','#ffca7e'),edge);
        line('#995026',5,-17,4,-9,4);line('#995026',4,7,19,15,19);
        box(-42,-32,84,29,8,gradient(-32,29,'#ffb380','#c42254',coral),edge);
        for(let x=-32;x<40;x+=13)line('#ffbb8b',4,x,-24,x,-11);
        oval(0,-29,41,12,'#ff837a',edge*.84);oval(-6,-30,20,5,'#ffde94');
      });
    }else if(label==='КОНВЕРТ'){
      box(-54,-34,108,72,8,gradient(-34,72,white,'#9baff7'),edge);
      shape('M-50 34L0 -6L50 34Z',white,3);
      shape('M-52 -30L-11 5Q0 14 11 5L52 -30Z',white,edge*.8);
      for(let x=-42;x<=42;x+=14)line(x%28?blue:coral,5,x,-25,x+4,-30);
      oval(0,6,13,13,coral,3);oval(0,6,6,6,gold);
    }else if(label==='ДЕЛО'){
      shape('M-53 34V-34Q-53 -40 -46 -40H-9L5 -29H44Q50 -29 50 -20V34Z','#df7929',edge);
      box(-42,-21,84,51,4,white,4);
      shape('M-53 33L-48 -11Q-48 -16 -42 -16H54L48 33Q48 39 42 39H-48Q-54 39 -53 33Z',gradient(-13,50,'#fff6a2','#f79820',gold),edge);
      box(-35,-5,41,20,3,white,3);line(ink,3,-28,4,-2,4);
    }else if(label==='ОТПУСК'||label==='ОФФЕР'||label==='ОРИГИНАЛ'||label==='ЛИСТ'){
      const color=label==='ОФФЕР'?blue:label==='ОРИГИНАЛ'?mint:coral;
      shape('M-39 -46H16L38 -25V47H-39Z',gradient(-46,93,white,'#d7e6ff'),edge);
      shape('M16 -46V-25H38Z','#92bbfe',3);
      line(blue,6,-27,-29,2,-29);
      for(let j=0;j<3;j++)line(ink,4,-27,-12+j*12,24-13*(j===2),-12+j*12);
      if(label!=='ЛИСТ'){
        shape('M11 25L6 49L20 43L32 51L34 23Z',color,3);
        oval(23,19,17,17,color,4);oval(23,19,10,10,gold,2);
        line(ink,3,17,18,22,23,29,15);
      }
      if(!small)shape('M-30 33Q-12 10 -16 29Q-18 40 -9 28L-5 34L0 30',null,3.5,blue);
    }else if(label==='ЧАЕВЫЕ'||label==='+100%'){
      box(-53,-33,106,68,6,gradient(-33,68,'#b3ffb2','#1fb587'),edge);
      box(-45,-25,90,52,5,null,3,'#077d79');
      for(const x of [-35,35])oval(x,0,4,4,ink);
      oval(0,0,23,23,gold,4);txt('₽',0,1,31,ink);
    }else if(label==='КОД'){
      box(-50,-37,100,74,9,ink,edge);
      box(-43,-30,86,60,6,'#23345c',3,mint);
      for(const x of [-25,-8,9,26])oval(x,0,5,5,mint);
      if(!small)line(white,4,-32,15,-32+64*(.5+.5*sin(5*t)),15);
    }else{
      const stripe=label==='ГОСТЬ'?'#ad57d8':label==='ШТАТ'?'#1899ab':label==='ПРАВА'?'#de5c37':blue;
      box(-54,-35,108,76,11,'#e39727',edge);
      box(-54,-38,108,74,11,gradient(-38,74,white,'#c7e1ff',white),edge);
      box(-51,-35,102,17,[7,7,0,0],stripe);
      if(!small&&label!=='ПРАВА'){
        box(-13,-49,26,23,5,'#acb8e3',4);
        line(ink,4,-6,-40,6,-40);
      }
      box(-43,-9,36,36,5,gold,2.5);
      oval(-25,3,7,7,ink);
      shape('M-37 23Q-26 0 -13 23Z',ink);
      line(stripe,6,4,-3,39,-3);
      line(ink,4,4,8,32,8);
      if(!small){
        for(let i=4;i<44;i+=5)line(ink,i%3+1,i,18,i,25);
        sheen(-51,-34,102,68,8,t*.43+.03);
      }
    }
  }
  function drawCard(o) {
    const dy=sin(4*t+o.x)*6-77;
    contact(0,-6,46+dy*.1);
    light(0,-7,87,19,gold,.32);
    local(0,dy,-.13+.05*sin(3*t),()=>{
      light(0,0,151,126,gold,.82+.16*sin(5*t));
      for(let j=0;j<7;j++)local(0,0,j*.897+t*.41,()=>{
        shape('M-4 36L-12 94L10 81L3 36Z','#fff2ab85');
      });
      pickup(o.label);
      shine(-66,-37,14+4*sin(t*6),white);shine(60,30,18+5*cos(t*5),white);
      shine(68,-19,10,gold);
    });
    if(o.label) tag(o.label,0,-158,gold);
    else local(0,-169+6*sin(5*t),0,()=>shape('M-23 -7H-10V-22H10V-7H23L0 14Z',gold,4));
  }
  function drawPad(o) {
    const down=o.active||o.lit;
    const age=t-(o.activatedAt??-1),k=clamp(age/.14,0,1);
    const dy=o.active?17*(1-(1-k)**3)+3*sin(k*PI):0;
    const shade=o.active?mint:o.red?coral:blue;
    contact(0,-3,75);
    light(0,-29,113,62,shade,.48+.16*sin(t*4+o.x));
    box(-67,-19,134,19,6,gradient(-19,19,'#c1c7e7','#53527c'),5);
    box(-53,-43+dy,106,32-dy,7,gradient(-43+dy,34-dy,o.active?'#afffe6':o.red?'#ff9379':'#8de7ff',o.active?'#16aaa1':o.red?'#c22857':'#4630bc',shade),5);
    for(let i of [-60,60])oval(i,-10,2.7,2.7,ink);
    line(o.red?'#ffded3':'#d7faff',3.3,-44,-36+dy,44,-36+dy);
    if(!o.active)sheen(-50,-40,100,26,6,t*.31+o.x*.003);
    if(o.active){
      local(0,-85-17*sin(k*PI),.15*sin(k*PI),()=>{
        light(0,0,66,61,mint,.39);
        box(-24,-18,48,42,10,ink);
        box(-24,-22,48,42,10,mint,4);
        line(ink,5,-11,0,-3,8,11,-9);
      },.72+.28*k+.27*sin(k*PI));
    }else tag(o.label,0,-84,o.red?'#ff8b89':down?gold:white,192);
  }
  const art={local,box,oval,line,shape,txt,tag,shine,light,contact,sheen,gradient,skull,cat,ink,gold,white,coral,blue,mint,dark};
  function obj(o) {
    if(o.hidden)return;
    const {type:k,label:s,active:a,w}=o;
    local(o.x,o.y,0,()=>{
      if(o.draw) { o.draw(c,o,t,art); return; }
      switch(k){
        case 'door': drawDoor(o);break;
        case 'card': drawCard(o);break;
        case 'pad': drawPad(o);break;
        case 'mat':
          light(0,-8,w*.86,42,o.safe?mint:coral,.49);
          box(-w/2,-19,w,20,4,o.safe?mint:a?coral:'#9c3d56',4);
          box(-w/2+5,-14,w-10,7,2,o.safe?'#b4ffd5':'#ee7560');
          for(let x=-w/2+12;x<w/2-9;x+=18)line('#34183680',4,x,-5,x+6,-13);
          tag(s,0,-46,o.safe?mint:gold,w+19,22);
          if(o.live||a)for(let i=-w/2+4;i<w/2-9;i+=19)
            local(i,-15,0,()=>shape('M0 0L10 -31L20 0Z',white,3));
          break;
        case 'sign': tag(s,0,-65,gold,362,31);break;
        case 'beam':
          if(o.vertical) {
            light(0,-60,69,115,coral,.83);
            box(-19,-121,38,119,12,'#ff3069b3');
            line(white,8,0,-111,0,-2);
          } else {
            light(0,-16,w*.91,77,'#ff205f',.82);
            box(-w/2,-29,w,26,7,'#ff3069c9');
            line(white,6,-w/2,-16,w/2,-16);
            for(let j=0;j<4;j++)shine(-w/2+w*((t*.7+j/4)%1),-16,9+6*cos(t*9+j));
            for(const x of [-w/2,w/2]){
              light(x,-16,48,42,coral,.6);
              oval(x,-16,6,9,white);
            }
          }
          break;
        case 'lift':
          if(!o.active)for(let i=-2;i<=2;i++)line('#ffffdbb5',6,i*57,-331,i*57,-397-30*cos(t*28+i));
          light(0,-38,224,98,coral,.52);
          box(-124,-351,248,350,9,gradient(-350,350,'#8894b8','#44396c'),6);
          box(-104,-292,208,271,4,gradient(-293,272,'#dad8e3','#746d91','#adaacc'),5);
          for(let d of [-1,1])local(0,0,0,()=>{
            c.scale(d,1);
            shape('M5 -126L99 -246V-193L5 -73Z M5 -60L99 -180V-161L5 -41Z','#fffdf251');
            box(22,-262,62,69,8,'#493756',4);
            shape('M23 -251L81 -220Q28 -195 23 -251Z',coral,3);
            line(white,4,32,-240,42,-234);
            line(ink,7,17,-276,86,-234);
            box(111,-274,6,231,3,'#b8c5ef');
          });
          for(let x=-116;x<105;x+=21)line(gold,8,x,-16,x+9,-6);
          line(ink,5,0,-292,0,-22);
          tag(s,0,-320,coral);break;
        case 'paper':
          local(0,-98,.13*sin(t*27),()=>{box(-41,-22,82,44,2,white,4);
            for(let i=-1;i<=1;i++)line(ink,3,-32,i*10,20,i*10);});
          break;
        case 'window':
          light(0,-153,435,270,blue,.59);
          box(-255,-295,526,302,18,'#211634af');
          box(-263,-304,526,302,18,gradient(-293,296,white,'#c1d9ff',white),6);
          box(-263,-304,526,59,[18,18,0,0],gradient(-304,59,'#85ceff','#5751d7',blue),6);
          line('#ffffff8c',5,-246,-297,246,-297);
          sheen(-259,-300,518,48,12,t*.64);
          txt(s,0,-196,36,ink,493);
          if(!o.contract){
            light(0,-93,118,92,coral,.42);
            txt('×',0,-93,110,coral);
          }
          [coral,gold,mint].forEach((col,i)=>oval(-231+i*26,-274,8,8,col,2));
          break;
        case 'stamp':
          box(-207,-235,414,234,32,'#ec3d4d',8);
          box(-190,-201,380,159,12,'#fff9db',6);
          txt(s,0,-118,47,ink,360);
          line(ink,6,-180,-16,180,-16);
          break;
        case 'clone':
          c.scale(-p.face,1);c.globalAlpha=.78;
          window.drawHero(c,{...p,time:t,air:!p.ground});break;
        case 'ghost':
          light(0,-67,85,113,'#43fdff',.65);
          c.globalAlpha=.57+.085*sin(t*4);
          window.drawHero(c,{time:t,run:0,theme:g.theme,vy:0,crouch:false});
          line('#afffff',3,-38,-(t*51)%116,38,-(t*51)%116);break;
        case 'cat':
          characterShadow(o,69);
          if(a)light(0,-59,116,124,coral,.53);
          local(0,-66+sin(5*t)*3,a?.08*sin(t*23):0,()=>cat(a),1.43);
          tag(s,0,-173,a?coral:gold);break;
        case 'flag':
          line(ink,10,-16,-175,-16,-3);
          oval(-16,-177,10,10,gold,4);
          shape('M-15 -164Q14 -180 75 -160V-98Q35 -114 -15 -102Z',mint,4);
          line(ink,6,8,-138,19,-125,45,-150);
          tag(s,0,-221,white);break;
        case 'ribbon':
          line(ink,7,-95,-145,-95,-1);
          line(ink,7,95,-145,95,-1);
          for(const d of [-1,1])local(95*d,-145,0,()=>{
            c.scale(d,1);oval(0,0,9,9,gold,3);
            shape('M9 29L62 22L49 45L61 63L9 68Z','#b73056',4);
          });
          box(-111,-126,222,48,4,gradient(-126,48,'#ff917d','#d22349',coral),5);
          for(let i=0;i<4;i++)for(const d of [-1,1])box(d*91-9+9*(i%2),-122+i*10,10,10,0,white);
          txt(s,0,-101,28,white,140,'center',4);
          break;
        case 'bar':
          box(-300,-99,600,92,17,white,6);
          box(-282,-82,564*o.value,58,8,coral);
          txt('ЗАГРУЗКА  '+Math.floor(o.value*100)+'%',0,-50,33);break;
        case 'hint':bubble(0,-60,s,true); break;
        default:
          contact(0,-4,63);
          if(a)light(0,-56,99,107,coral,.32+.1*sin(t*12));
          local(0,0,0,()=>{
            if(k==='printer')c.scale(-1,1);
            if(k==='plant'&&a)c.scale(1.63,1.63);
            window.drawProp(c,k,t,a,o.x);
          });
          if(s) tag(s,0,-154,a?gold:white,338);
      }
    });
  }

  const accents=['#ffbe66','#67d9ff','#ffa067','#ffc463','#5cefea','#c499ff'];
  function hud(){
    const accent=accents[g.theme];
    const enter=clamp(g.time/.42,0,1);
    const pass=clamp(g.pass/.48,0,1);
    const ready=ui.page==='replay'||!ui.menu||ui.page==='game';
    const progress=g.won?1:(g.index+pass)/g.count;
    box(-10,-10,1620,106,0,gradient(0,94,'#2d2b53','#14132a'));
    shape('M0 0H476L452 88H0Z','#10112f91');
    shape('M0 0H128L92 88H0Z M385 0H461L427 88H349Z','#979bff0b');
    box(0,88,1600,8,0,'#383760');
    if(progress>0){
      box(0,88,1600*progress,8,0,gradient(88,8,'#fff5b1','#ff912e',gold));
      light(progress*1600,89,37,17,gold,.5);
    }
    for(let i=1;i<g.count;i++){
      const x=i*1600/g.count;
      if(i%6===0){
        line(ink,7,x-3,94,x+3,84);
        line('#8986b0',3,x-3,94,x+3,84);
      }else line('#21203d',2,x,89,x,95);
    }
    local(62,45,-.21+.12*sin(t*34)*sin(PI*pass),()=>{
      line(coral,7,-17,20,-21,28); line(coral,7,17,20,21,28);
      shape('M-34 -15Q-28 -44 -7 -28Z M34 -15Q28 -44 7 -28Z',coral,3,coral);
      oval(0,0,28,28,gradient(-24,50,white,'#ffecaf'),5,coral);
      for(let i=0;i<4;i++)local(0,0,i*PI/2,()=>line('#e79160',2.4,0,-22,0,-19));
      line(ink,4,0,-17,0,0,12,8);
      local(0,0,(Math.floor(t)+8)*PI/30,()=>line(coral,2,0,4,0,-19));
      oval(0,0,3.8,3.8,ink);
    });
    local(109,46,0,()=>{
      c.transform(1,0,-.105,1,0,0);
      txt('УЙТИ В',0,3,37,'#82759f',167,'left');
      txt('УЙТИ В',0,0,37,white,167,'left');
      txt('18:00',175,3,43,'#c66433',159,'left');
      txt('18:00',175,0,43,gold,159,'left');
    });
    line('#57577c',3,478,19,465,69);
    box(510,23,120,51,13,'#14112d');
    box(510,18,120,51,13,gradient(18,51,'#fff6b8','#ffab36',gold));
    if(ready)sheen(510,18,120,51,13,enter*.22);
    txt(two(g.index+1)+' / '+g.count,570,45,25,ink,102);
    txt(g.title,655+14*(1-enter)**3,46,34,white,ui.timer?344:469,'left');
    if(ui.timer){
      const seconds=Math.floor(game.total);
      txt(two(Math.floor(seconds/60))+':'+two(seconds%60),1078,46,29,accent,116);
    }
    line('#57577c',3,1151,22,1151,66);
    const pulse=g.dead?sin(min(1,g.dead/.38)*PI):0;
    light(1198,43,59,46,coral,.17+.51*pulse);
    local(1198,46,-.2*pulse,()=>skull(0,0,coral),1+.4*pulse);
    txt('СМЕРТИ',1237,46,23,'#ffd3ce',108,'left');
    txt(game.deaths,1386,46,39+11*pulse,pulse?gold:white,74);
    if(ui.page==='replay'){
      box(1445,20,133,50,12,coral);
      txt('ПОВТОР',1512,46,22,ink,117);
      return;
    }
    for(let i=0;i<2;i++)local(1470+i*81,43,0,()=>{
      const hover=ui.hover===i;
      box(-30,-24,60,58,14,'#0e0e21',3);
      box(-30,-29,60,58,14,gradient(-29,58,hover?'#7969b0':'#585789',hover?'#544883':'#323154'),2,hover?gold:'#747199');
      if(!i) {
        shape('M-19 -5H-11L-2 -15V15L-11 5H-19Z',white,2,white);
        if(ui.muted){line(coral,4,6,-6,17,6);line(coral,4,6,6,17,-6);}
        else shape('M5 -8Q14 0 5 8M12 -14Q27 0 12 14',null,4,white);
      } else if(ui.pause) shape('M-9 -14L13 0L-9 14Z',gold);
      else for(let j of [-7,7])box(j-4,-13,8,26,2,white);
    });
  }

  function controls(){
    // Передняя грань пола под ногами героя. Цвет подсветки зависит от отдела.
    const accent=accents[g.theme];
    box(-5,756,1610,160,1,ink,5);
    box(-5,759,1610,24,1,gradient(759,24,'#8587ac','#474465'));
    box(-5,759,1610,6,0,gradient(759,6,'#fff6d8',accent));
    for(let i=0;i<1600;i+=160){
      line(ink,4,i,758,i,782);
      for(let j=0;j<3;j++)line('#292339',3,i+15+j*8,777,i+19+j*8,770);
      oval(i+147,774,3.2,3.2,ink);
      oval(i+146,773,1.3,1.3,'#bab9e2');
      if(g.theme===4||g.theme===5)box(i+50,770,67,6,3,accent);
    }
    if(!g.exit.hidden&&g.exit.y===756)light(g.exit.x,762,139,14,g.exit.active?mint:coral,.7);
    box(0,791,1600,109,0,gradient(791,110,'#37385d','#19182e'));
    line('#535174',2,0,793,1600,793);
    if(ui.page==='replay')return;
    const keys=ui.keys||{};
    const lit=k=>keys[({'←':'left','→':'right','↓':'down','↑':'jump','ПРОБЕЛ':'jump','↻':'retry'})[k]];
    function key(x,text,w=56,touch=false){
      const pressed=lit(text);
      const h=touch?76:52,r=touch?16:10;
      const base=touch?805:816,y=base+(pressed?7:0);
      if(pressed)light(x+w/2,844,w*.97+24,57,gold,.36);
      box(x,base+9,w,h+1,r,pressed?'#b95d32':'#8682aa',4);
      box(x,y,w,h,r,gradient(y,h,pressed?'#fff5b0':'#ffffff',pressed?'#ffbf2c':'#d9dbf3',pressed?gold:white),4);
      line('#ffffffae',3,x+11,y+6,x+w-11,y+6);
      if(text==='↻')local(x+28,y+h/2,pressed?-.35:0,()=>{
        shape('M12 2 A12 12 0 1 1 6 -10 L11 -5M11 -14V-5H2',null,4);
      });
      else if(text.length===1)
        local(x+w/2,y+h/2,text==='←'?PI:text==='↓'?PI/2:text==='↑'?-PI/2:0,
          ()=>line(ink,5,-12,0,12,0,3,-10,12,0,3,10),touch?1.55:1);
      else txt(text,x+w/2,y+h/2+1,touch?30:22,ink,w-12);
    }
    if(ui.touch){
      for(const [x,k] of [[109,'←'],[280,'→'],[1300,'↓'],[1480,'↑']])key(x-74,k,148,true);
      box(633,814,334,70,12,ink);
      box(633,keys.retry?813:808,334,70,12,keys.retry?gold:'#51517b',3,keys.retry?ink:'#827fa8');
      txt('Заново',800,keys.retry?849:844,30,keys.retry?ink:white);
      return;
    }
    for(const x of [459,840,1158])line('#8181bb5c',2,x,827,x,868);
    key(164,'←');key(225,'→');txt('Бежать',297,844,27,keys.left||keys.right?gold:white,144,'left');
    key(488,'ПРОБЕЛ',147);txt('Прыгать',651,844,27,keys.jump?gold:white,155,'left');
    key(875,'↓');txt('Присесть',947,844,27,keys.down?gold:white,175,'left');
    key(1199,'↻');txt('Заново',1271,844,27,keys.retry?gold:white,150,'left');
  }
  // Кадр комикса въезжает с противоположной герою стороны.
  const panelEdge=new Path2D('M-80 -178L563 -128L475 -48L528 -60L415 46L468 39L365 137L-80 202Z');
  const printDots=new Path2D();
  for(let row=0;row<25;row++)for(let col=0;col<37;col++){
    const x=col*15+row%2*7.5,y=row*15-173,r=1.6+abs(row-12)*.29;
    printDots.moveTo(x+r,y);printDots.arc(x,y,r,0,2*PI);
  }
  function reaction(k){
    const escaped=!!g.pass;
    const enter=clamp(k/.11,0,1), leave=clamp((k-.88)/.12,0,1);
    if(!enter||leave===1)return;
    const side=p.x>800?1:-1, punch=sin(enter*PI),beat=sin(k*PI);
    const accent=escaped?'#72ffec':gold;
    local(side===1?0:1600,463,0,()=>{
      c.scale(side,1);
      c.translate(-622*((1-enter)**3+leave**2)+19*punch,0);
      c.save();
      c.lineJoin='miter';c.miterLimit=4;
      for(const [color,w] of [[ink,30],[white,16],[ink,8]]){
        c.strokeStyle=color;c.lineWidth=w;c.stroke(panelEdge);
      }
      c.clip(panelEdge);
      c.fillStyle=escaped?gradient(-157,320,'#4c43b5','#3078d8','#13e9cf'):
        gradient(-157,320,'#b21453','#ee3644','#ffa92d');
      c.fillRect(-80,-182,664,390);
      c.fillStyle='#280d532f';c.fill(printDots);
      for(let j=0;j<21;j++)local(162,0,j*.3,()=>{
        shape('M20 0L502 -19L568 8Z',j%3?'#fffbd747':accent);
        c.translate(149+(k*240+j*41)%179,13);
        shape('M0 0L217 -3L69 4Z',white);
      });
      c.restore();
      local(164+18*beat,7-13*beat,(escaped?-.13:.12)+.07*punch,()=>{
        bossFace(escaped?'shock':'grin',1);
        if(escaped)local(-66,-36-32*beat,-.48,()=>{
          shape('M0 -24Q-23 11 0 12Q23 11 0 -24Z','#56eaff',3);
          oval(-4,2,2,4,white);
        });
      },1.65+.13*beat+.16*punch);
      for(const s of [-1,1])local(179+s*130,150-s*19+5*sin(k*9),-.11+s*.17,()=>paw(!escaped),2.1);
      local(400,-50-13*beat,-.2,()=>{
        c.scale(side,1);
        const label=escaped?'?!':'ХА!';
        txt(label,1,7,84,ink,154,'center',16);
        txt(label,0,0,84,gradient(-37,66,white,accent,accent),154,'center',10);
      },.92+.19*punch+.09*beat);
      shine(342,56,11+10*beat,white);
      shine(379,35,5+7*beat,accent);
    });
  }
  function boom(x,y) {
    const k=clamp(g.dead/.45,0,1);
    const high=y<574;
    const offset=high?(x>800?-194:194):0;
    const silhouette='M-118 -18L-73 -30L-90 -64L-40 -41L-30 -79L4 -48L52 -76L54 -35L108 -58L88 -14L127 0L89 24L105 61L44 43L20 76L-14 48L-55 70L-56 34L-113 51L-88 12Z';
    const word=({paper:'ХРУСЬ!',alert:'ОЙ!',zap:'БЗЗЗ!'})[g.effect]||['БАМ!','ШМЯК!','ОПА!'][g.deaths%3];
    local(clamp(x+offset,150,1450),max(y-(high?126:276),344),-.13-.13*(1-k)**4,()=>{
      local(3,8,0,()=>shape(silhouette,ink,8));
      shape(silhouette,gradient(-74,148,'#fff784','#ff952b',gold),6);
      local(0,0,0,()=>shape(silhouette,'#fff3a7'),.72);
      for(const s of [-1,1])local(0,0,0,()=>{
        c.scale(s,1);
        shape('M113 -33L148 -54L136 -34Z M104 35L141 38L148 51Z',coral,3);
      });
      txt(word,0,5,46,ink,177,'center',7);
      txt(word,0,1,46,coral,177,'center',6);
    },.87+.28*sin(PI*Math.sqrt(k))-.41*(1-k)**9);
  }
  function xray(k) {
    // У разряда остаются очки, галстук и то, что под рубашкой.
    const pink='#ff516b', ice='#83f8ff';
    for(let i=0;i<6;i++)local(0,-63,i*PI/3+.18*sin(27*k+i),()=>{
      shape('M32 0L83 -22L77 -6L116 -19L57 13L62 -3Z',i%2?gold:ice,3);
    },.86+.25*sin(k*PI));
    local(0,-61,.09*sin(k*34),()=>{
      oval(0,0,49,71,ink,4,ice);
      skull(0,-28,white);
      for(const f of [-1,1])local(0,0,0,()=>{
        c.scale(f,1);
        box(2,-40,21,17,5,null,3,ink);
        line(ice,2,12,-38,7,-31);
        line(white,6,6,6,26,19,39,2);
        oval(40,1,6,6,white);
        line(white,7,5,30,18,44,28,57);
        box(24,52,16,10,5,white,3);
        for(let i=0;i<3;i++)line(white,4,0,7+i*7,12,5+i*7);
        line(white,5,0,28,10,27);
      });
      line(ink,4,-4,-34,4,-34);
      line(white,6,0,-10,0,29);
      shape('M-8 -8H8L4 0L12 21L6 29L0 22L-2 0Z',pink,2);
    });
  }
  function notices(k) {
    for(let i=0;i<8;i++){
      const a=i*PI/4+1.1*k,r=49+104*k;
      local(r*cos(a),-70+r*sin(a)-sin(PI*k)*61,a+4*k,()=>{
        box(-15,-21,30,43,1,white,3);
        line(ink,2,-9,-11,8,-11);line(ink,2,-9,-6,5,-6);
        oval(3,8,7,7,null,3,coral);
      });
    }
  }
  function elapsed(event,duration){
    return event?clamp((t-event.t)/duration,0,1):1;
  }
  function movement(){
    local(p.x,p.y,0,()=>characterShadow(p,46));
    if(g.dead||g.pass)return;
    const foot=p.footstep,step=elapsed(foot,.19);
    if(step<1&&p.ground&&!p.crouch){
      local(foot.x,foot.y,0,()=>{
        c.scale(foot.dir,1);c.globalAlpha=.77*(1-step);
        oval(-15-15*step,-5-9*step,6+6*step,5+5*step,'#fff5cd');
        oval(-33-23*step,-7-12*step,5,4,white);
        line('#ffdc78',3,-11,-3,-30,-3);
      });
    }
    for(const event of [p.takeoff,p.touchdown]){
      const k=elapsed(event,.29);
      if(k===1)continue;
      const land=event===p.touchdown;
      const power=land ? .6+.4*event.force : 1;
      local(event.x,event.y,0,()=>{
        c.globalAlpha=(1-k)**1.4;
        const r=(31+69*k)*power;
        oval(0,-3,r,5+8*k,null,4.2,white);
        for(const dir of [-1,1])local(0,0,0,()=>{
          c.scale(dir,1);
          const x=r-3;
          line(land?gold:white,4,x*.55,-5,x+18,-8-19*k);
          local(x+6,-8-11*k,0,()=>shape('M-16 6Q-15 -4 -6 -3Q0 -17 9 -5Q21 -9 20 4Z','#fff2c9',1.8,'#b5765b'),.7+k*.69);
          oval(x+24,-18-11*k,4,4,white);
        });
      });
    }
    if(!p.crouch&&(p.run||g.wind||!p.ground)){
      const dx=p.dir*310+g.wind,dy=p.vy;
      const speed=Math.hypot(dx,dy);
      if(speed>215)local(p.x,p.y-52,Math.atan2(dy,dx),()=>{
        for(let i=0;i<3;i++){
          const k=(t*4.75+i*.35)%1;
          const x=-29-k*(23+speed*.04),y=(i-1)*21+3*sin(t*24+i);
          c.globalAlpha=sin(k*PI)*.87;
          line(i===1?'#ffe989':white,i===1?4.6:3,x,y,x-13-speed*.04,y);
        }
      });
    }
  }

  function impact(k){
    const zap=g.effect==='zap',col=zap?'#62f9ff':g.effect==='paper'?white:coral;
    const fade=(1-k)**2;
    local(p.x,p.y-62,0,()=>{
      light(0,0,402,355,col,fade*.9);
      light(0,0,211,211,white,fade);
      c.globalAlpha=fade;
      const r=51+226*(1-fade);
      oval(0,0,r,r*.79,null,10,white);
      for(let i=0;i<16;i++)local(0,0,i*PI/8+.17,()=>{
        c.translate(r*(i%2?.54:.77),0);
        shape('M-26 0L42 -8L30 -1L112 -4L46 6Z',i%3?gold:col,2.4);
      },1-k*.42);
    });
  }

  function confetti() {
    for(const q of g.particles){
      const f=1-q.life/q.duration;
      const color=q.i%3===0?(q.color==='red'?coral:mint):q.i%3===1?gold:white;
      c.globalAlpha=min(1,q.life*5);
      if(q.color==='dust'){
        const s=q.size*(.6+f);
        oval(q.x,q.y,s,s*.66,'#fff6cfba');
      }else if(q.i%5===0){
        light(q.x,q.y,36,36,color,.65);
        shine(q.x,q.y,q.size*(1.9-f),white);
      }else{
        local(q.x,q.y,f*5+q.i,()=>{
          const s=q.size*(1-.35*f);
          c.scale(.33+.67*abs(cos(f*8+q.i)),1);
          box(-s/2,-s*.79,s,s*1.58,1.3,color,1.7);
          line('#fffefa7d',1.5,-s*.21,-s*.44,s*.19,-s*.44);
        });
      }
    }
    c.globalAlpha=1;
  }

  function breeze(){
    const dir=Math.sign(g.wind);
    local(800,0,0,()=>{
      c.scale(dir,1);
      for(let i=0;i<18;i++){
        const f=(t*(.55+(i%3)*.07)+i*.3819)%1;
        const x=-1140+2080*f,y=233+i*29;
        const len=97+(i%4)*36;
        c.globalAlpha=.81*sin(PI*f);
        line('#fffdda',3.3,x,y,x+len,y+2*sin(7*t+i));
        if(i%3===0)line(white,2.1,x+41,y+7,x+len*.85,y+7);
        if(i%4===0)local(x+len+18,y,sin(11*t+i)*.28,()=>{
          shape('M-12 -7L9 -13L16 5L-9 10Z',i%8?'#ffd880':white,1.6,'#886fa1');
          line('#7f6a90',1.6,-6,-3,6,-6);
        });
      }
    });
  }

  function hero() {
    const k=min(1,g.dead/.46);
    movement();
    if(k)impact(k);
    const out=clamp((g.pass-.17)/.31,0,1)**2;
    if(g.pass){
      const progress=min(1,g.pass/.48);
      light(p.x,p.y-65,230+283*out,252+140*out,mint,sin(PI*progress)*.8+.4*out);
      for(let i=0;i<8;i++){
        const a=i*PI/4+progress;
        const r=61+72*progress;
        shine(p.x+r*cos(a),p.y-84+r*sin(a),15*sin(PI*progress),i%2?white:gold);
      }
    }else if(g.time<.32&&g.tries&&!k){
      const f=g.time/.32;
      local(p.x,p.y-3,0,()=>{
        c.globalAlpha=1-f;
        light(0,-50,136,157,accents[g.theme],.65);
        oval(0,-114*f,48+11*f,8,null,4,white);
        for(let i=0;i<6;i++)shine(i*20-50,-f*(79+26*sin(i*3.5)),9,white);
      });
    }
    const zap=g.effect==='zap', paper=g.effect==='paper', alert=g.effect==='alert';
    if(k&&paper)local(p.x,p.y,0,()=>notices(k));
    const lift=zap?45:paper?115:alert?69:90;
    const spin=paper?5.4:alert?.4:zap?.26:1.75;
    const flight=zap||paper||alert?k:max(0,(k-.22)/.78);
    local(p.x+(zap?sin(85*t)*k*15:0),p.y-lift*sin(flight*PI),-flight*spin*p.face,()=>{
      if(out>0){
        c.translate((g.exit.x-p.x)*out,-82*out);
        c.scale(1-.8*out,1-.8*out);
        c.globalAlpha=1-out;
      }
      c.scale(p.face,1);
      if(zap&&k>.12&&k<.83){xray(k);return;}
      if(alert&&k)for(const side of [-1,1])local(0,-84,side*(.8+k),()=>{
        shape('M0 -46Q-22 -83 0 -86Q22 -83 0 -46Z','#4cbaff',4);
        oval(-3,-74,3,6,white);
      });
      if(k&&!alert&&!paper&&!zap){
        const squash=sin(min(1,k/.27)*PI);
        c.scale(1+.73*squash,1-.67*squash);
      }
      const land=elapsed(p.touchdown,.175),launch=elapsed(p.takeoff,.16);
      const card=p.carry&&g.items.find(o=>o.type==='card'&&o.active&&o.hidden);
      const item=card?card.label||'ПРОПУСК':g.index===8?'ЛЕЙКА':'';
      window.drawHero(c,{...p,item,pickup,dead:k,win:!!g.pass,air:!p.ground,time:t,theme:g.theme,wind:g.wind,
        land:land<1?sin(PI*Math.sqrt(land))*p.touchdown.force:0,
        launch:launch<1?sin(PI*Math.sqrt(launch)):0});
    });
    if(!g.playing && g.index===0) {
      local(p.x,p.y-189+5*sin(t*4),-.07,()=>{
        shape('M-48 -25H48V19H11L-1 35L-11 19H-48Z',gold,4);
        txt('ТЫ',0,-2,26);
      });
    }
  }
  function victory(){
    const age=ui.menu?.since??t;
    box(-4,96,1610,812,0,'#151326cb');
    light(781,430,1050,658,gold,.46);
    box(120,165,1378,670,34,ink,7);
    box(110,150,1378,670,34,gradient(150,670,'#fff2c6','#ffe9b0',white),7);
    if(end.naturalWidth){
      c.save();c.beginPath();c.roundRect(142,181,606,606,22);c.clip();
      c.drawImage(end,142,181,606,606);c.restore();
      box(142,181,606,606,22,null,6);
    }
    local(1112,309,-.055,()=>{
      box(-277,-58,562,136,18,ink,7);
      box(-281,-68,562,136,18,gradient(-68,136,'#fff786','#ff9e1d',gold),7);
      sheen(-277,-64,554,128,15,age*.26);
      txt('СВОБОДА!',0,3,78,ink,522);
      for(const dir of [-1,1]){
        light(dir*262,-53,73,71,'#fffacd',.88);
        shine(dir*262,-53,16+6*sin(5*age+dir),white);
      }
    },1+.10*sin(PI*clamp(age/.41,0,1)));
    txt('Ты уже дома.',1112,486,44,ink,622);
    const n=Math.floor(g.total);
    txt('Время  '+two(Math.floor(n/60))+':'+two(n%60)+'     Смертей  '+g.deaths,1112,581,30,'#615577',630);
    txt('Лучшая серия без смертей   '+g.best+' / '+g.count,1112,626,28,ink,610);
    for(let i=0;i<57;i++){
      const f=(i*.382+age*(.13+i%4*.025))%1;
      const x=(i*453)%1600+40*sin(4*age+i);
      const y=109+819*f;
      if(x>151&&x<1452&&y>191)continue;
      local(x,y,age*4+i,()=>{
        c.scale(.66+.35*sin(i+6*age),1);
        box(-5,-10,10,20,2,[coral,gold,white,blue,mint][i%5],2);
      });
    }
  }
  const drawMenu=ui.menu&&window.makeMenuArt(c,g,ui,art);
  function notice(){
    const album=game.awards;
    if(!album?.visible||!album.toast||ui.page==='awards')return;
    const {item,tab,age}=album.toast;
    const tint=[gold,'#ff977f',mint][tab];
    const heading=tab===2?'ПАСХАЛКА · КОМНАТА '+two(item.room):tab===1?'НАГРАДА КОТА':
      item.secret?'СЕКРЕТНОЕ ДОСТИЖЕНИЕ':'ДОСТИЖЕНИЕ';
    const fade=clamp(min(age/.17,(2.5-age)/.23),0,1);
    const pop=ui.shake?sin(PI*clamp(age/.36,0,1)):0;
    const title=ui.page==='title';
    const rise=ui.shake?100*(1-fade)**3:0;
    local(title?289:9,title?845+rise:44-rise,0,()=>{
      c.globalAlpha=fade;
      box(0,-38,449,77,16,ink,5);
      box(0,-38,449,77,16,gradient(-37,76,'#3e3966',ink),3,tint);
      window.drawBadge(c,art,item.icon,45,0,69+12*pop);
      txt(heading,94,-15,19,tint,337,'left');
      txt(item.title,94,13,27,white,337,'left');
      if(pop>0)shine(74,-22,pop*16);
    });
  }
  return function render(){
    g=ui.menu?.movie?.state||game;p=g.p;
    t=g.clock;
    c.setTransform(1.2,0,0,1.2,0,0);
    c.lineJoin=c.lineCap='round';
    if(ui.menu&&!ui.menu.movie&&ui.page!=='game'&&ui.page!=='won'&&ui.page!=='pause'){
      drawMenu();
      notice();
      return;
    }
    if(last!==g.index) {
      last=g.index; bg.width=1920; bg.height=1080;
      bc.setTransform(1.2,0,0,1.2,0,0); paintOffice=window.drawOffice(bc,g.theme,g.index);
    }
    c.save();
    if(ui.shake!==false && (g.dead || g.flash)) {
      const m=g.dead?max(0,1-g.dead*4)*10:g.flash*40;
      // Дополнительный вылет по краям не даёт при тряске остаться полоскам прошлого кадра.
      c.translate((sin(125*t)-1)*m,(cos(119*t)-1)*m);
      c.scale(1+m/800,1+m/390);
    }
    const closeUp=ui.shake===false?0:g.reactionProgress();
    paintOffice(c,t,p.x);
    supervisor(closeUp);
    g.hunt?.draw(c,art);
    if(closeUp){
      c.globalAlpha=.4*sin(PI*closeUp);
      box(0,96,1600,668,0,g.pass?'#091658':'#361047');
      c.globalAlpha=1;
    }
    if(g.wind)breeze();
    if(g.dim)box(0,96,1600,670,0,'#0b0925ac');
    for(const o of g.platforms)if(!o.hidden&&!o.invisible)platform(o);
    for(const o of g.items)if(!o.front && !o.bright && o.type!=='pad' && o.type!=='card')obj(o);
    for(const o of g.items)if(!o.front && !o.bright && (o.type==='pad'||o.type==='card'))obj(o);
    if(g.dim && g.index===26){
      box(0,96,1600,669,0,'#0f0b2aa6');
      light(p.x,p.y-61,180,176,'#7ebeff',.28);
    }
    for(const o of g.items)if(o.bright&&!o.front)obj(o);
    hero();
    for(const o of g.items)if(o.front)obj(o);
    confetti();
    c.restore();
    if(closeUp)reaction(closeUp);
    controls();
    const ask=g.canAsk && !g.dead && !g.pass && !g.won && ui.page==='game';
    if(g.advice && (!g.items.some(o=>o.type==='hint'&&!o.hidden) || g.dead))
      bubble(ask?645:800,189,g.messageTime>0?g.message:g.line,g.messageTime>0&&g.roast,ask?1100:1218);
    if(ask){
      const active=g.advice;
      box(1297,119,284,64,16,ink);
      box(1297,113,284,64,16,ui.hover===2?white:active?mint:gold,5);
      local(1336,145,.08*sin(t*4),()=>cat(active),.62);
      txt(active?'Без советов':'Совет кота',ui.touch?1468:1447,146,24,ink,ui.touch?187:155);
      if(!ui.touch){
        box(1539,127,33,36,7,ink);
        txt('H',1555,146,23,white);
      }
    }
    if(g.streak && !g.won && ui.page==='game'){
      const pulse=g.pass?sin(PI*g.pass/.48):0;
      local(152,150,-.04,()=>{
        box(-125,-29,250,62,15,ink);
        box(-125,-34,250,62,15,g.streak>=3?gold:mint,5);
        shape('M-100 -22H-76L-89 -7H-73L-104 18L-95 0H-111Z',ink);
        txt('СЕРИЯ',-16,-2,25,ink,102);
        box(47,-24,67,42,10,ink);
        txt('×'+g.streak,80,-3,26,white,60);
      },1+.10*pulse);
    }
    if(g.dead)boom(p.x,p.y);
    hud();
    if(g.won)victory();
    if(ui.menu&&ui.page!=='game')drawMenu();
    notice();
  };
};
