window.makePainter=function(canvas,game,ui) {
  'use strict';
  const c=canvas.getContext('2d',{alpha:false});
  // Координаты игры и кнопок остаются 1600 × 900. Размер буфера выбираем
  // по физической ширине на экране, с запасом до ближайшей ступени.
  let viewWidth=canvas.clientWidth;
  new ResizeObserver(([entry])=>{viewWidth=entry.contentRect.width;}).observe(canvas);
  let g=game,p=g.p;
  const bg=document.createElement('canvas'), bc=bg.getContext('2d');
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
    shape('M-31 -34L-18 -26L-30 -18Z M30 -34L18 -26L30 -18Z',gradient(-36,17,'#c12835','#ff9895'),1.8,'#9b3930');
    shape('M-14 -28L-7 -17L-8 -30M-4 -29L0 -12L4 -30M8 -30L7 -17L14 -28M-39 5L-33 10L-25 5M39 5L33 10L25 5','#ad4528');
    shape('M-32 -36L-16 -27M16 -27L32 -36M-4 -28L2 -28',null,2.1,'#fffba5');
    oval(0,17,30,15,gradient(0,31,white,'#ffcb8c',cream));
    for(const dir of [-1,1]) {
      local(0,0,0,()=>{
        c.scale(dir,1);
        shape('M28 -9L38 -13L35 -7L43 -9L36 -2L45 -1L35 2Z','#ff9b0c',1.5);
        shape('M25 10L38 4L34 11L40 11L28 21Z',cream);
        shape('M19 -27L30 -27L29 -21L26 -24L25 -21Z','#ffdfaf');
        oval(16,-1,12,11,angry?'#fff5b8':white,3);
        oval(13,-1,angry?3.1:4.7,7,ink);
        oval(12,-4,1.3,1.7,white);
        if(angry)shape('M3 -6L31 -19Q26 -7 5 -3Z',ink,2);
        else line(ink,4,6,-10,26,-13+1.6*sin(time*4));
        local(29,10,.08*sin(time*6+dir),()=>{
          shape('M-1 0Q15 -7 21 -3L1 2Z M1 5Q17 5 19 10L0 7Z',white,1.3);
        });
        oval(19,14,1.1,1.1,'#ae5726');oval(24,16,1,1,'#ae5726');
      });
    }
    shape('M-5 8Q0 5 5 8L0 13Z','#ff5873',2);
    if(angry){
      shape('M-17 16Q0 24 19 13Q14 28 1 27Q-11 27 -17 16Z',white,2.5);
      line(ink,1.5,-8,19,-6,25,0,20,5,26,8,19);
    }else shape('M-11 15Q-7 22 0 14Q9 22 16 11',null,3);
    local(0,36,.069*sin(time*6),()=>{
      shape('M-17 -7L0 -1L17 -7L16 8L0 2L-16 8Z',gradient(-7,15,'#fe4a29','#c60012'),3);
      oval(0,0,5,5,'#ff9348',2.6);
      line('#ffac88',2,-13,-3,-9,-2);
    });
  }
  // Лапы стоят на нулевой отметке, а плечи следуют за головой.
  function bossBody(y,alert=0,low=false,flight=0) {
    const swish=3*t+alert*.82*sin(5*t), jump=clamp(flight*8,0,1);
    const stripe='#b94420', fur=gradient(-78,78,'#ffde65','#eb5723','#ff9e1d');
    const mitt=gradient(-24,22,white,'#ffbd77','#fff2c6');
    local(low?54:42,-18,low?.13-.22*alert:-.09-.25*jump,()=>{
      c.scale(.81,low?.53+.26*alert:.79);
      bossTail(swish);
    });
    local(0,0,0,()=>{
      c.scale(low?1.27:1,-y/110);
      shape('M-29 -88Q-51 -72 -53 -43Q-72 -12 -42 -5Q-4 3 39 -5Q67 -10 54 -39Q51 -74 29 -88Z',fur,5);
      shape('M-14 -64Q-35 -49 -26 -30L-30 -32Q-25 -9 0 -7Q24 -7 30 -32L26 -30Q35 -49 14 -64Z',cream);
      for(const side of [-1,1])local(0,0,0,()=>{
        c.scale(side,1);
        shape('M44 -54Q67 -54 65 -24Q64 -3 39 -5L33 -24Z',fur,4);
        shape('M40 -61L48 -66L51 -55M61 -40L44 -36L63 -31M63 -24L46 -25L60 -17',stripe);
        shape('M48 -49Q54 -48 57 -44',null,3,'#fff288');
      });
    });
    for(const side of [-1,1])local(0,0,0,()=>{
      c.scale(side,1);
      const shoulder=low?42:25,reach=jump*(.62+sin(t*19+side)*.42);
      local(shoulder,low?-32:-49,-.13-.84*reach,()=>{
        c.scale(1,low?.64:1);
        shape('M-11 0Q-16 20 -13 40H14Q18 22 13 -1',fur,4);
        shape('M14 9L-3 15L14 17M14 22L2 25L14 27',stripe);
      });
      local(shoulder+4+28*reach,-12-17*reach,.035*side-.4*reach,()=>{
        shape('M-20 1Q-19 -13 -3 -12Q5 -16 12 -10Q23 -8 19 6Q16 12 7 10Q0 14 -7 10Q-21 13 -20 1Z',mitt,4);
        shape('M-7 9Q-9 4 -6 1M7 9Q10 4 7 1',null,2.4,'#a85b32');
        shape('M-14 -3Q-11 -7 -8 -7',null,2.8,white);
      });
    });
  }
  // Крупный план шефа. Тот же рисунок выглядывает из-за мебели и попадает
  // в панель комикса. Игровые коты с подписью и коллизиями рисуются отдельно.
  // В крупном плане время идёт даже во время остановки игрового мира.
  function bossFace(mood,look,blink=0,voice=0,side=1,time=ui.menu&&ui.page!=='game'&&!ui.menu.movie?ui.menu.clock:t,lookY=0,snack=null) {
    const panic=mood==='panic',angry=mood==='rage',glee=mood==='glee';
    const shock=mood==='shock'||mood==='zap'||panic, fury=mood==='alert'||mood==='gate'||angry;
    const laugh=mood==='slam'||glee, watch=mood==='watch', photo=mood==='photo';
    const flap=sin(8*time), talk=clamp(voice,0,1);
    const biscuit='#ffefc2', stripe='#a32b11', edge='#1a1025', rim='#ffed61';
    // Уши поворачиваются у основания независимо от наклона головы.
    for(const dir of [-1,1])local(54*dir,-44,0,()=>{
      c.scale(dir,1);
      const twitch=max(0,sin(time*4.8+dir*.6))**9;
      c.rotate((angry?.51:panic?.32:fury?.26:shock?-.16:0)+twitch*.18+.055*flap*dir);
      shape('M-34 -11Q-17 -36 32 -54Q35 -14 22 21Z',gradient(-52,62,'#ffb32a','#df3a05','#ff740a'),4.6,edge);
      shape('M-21 -12Q-9 -30 24 -44Q24 -21 16 6Z',gradient(-44,45,'#a32328','#ff9381','#ef4949'),2.3,'#9b2518');
      shape('M-16 -23Q3 -41 30 -51L9 -38L16 -40Z M30 -48Q33 -24 24 -10Z',rim);
      shape('M1 -4Q14 -21 21 -19L14 -13L22 -14L10 -9L19 -10L13 3Z',biscuit);
    });
    const head='M-81 -13Q-73 -57 -23 -67L-33 -75Q-16 -76 -4 -69Q9 -79 24 -76L15 -68Q70 -62 81 -13L93 -27L91 -7L105 -9L96 4L109 12L96 15L99 24L86 21Q84 39 61 54L68 55Q49 69 28 68Q0 77 -28 68Q-49 69 -68 55L-61 54Q-84 39 -86 21L-99 24L-96 15L-109 12L-96 4L-105 -9L-91 -7L-93 -27Z';
    shape(head,gradient(-74,146,'#ffb000','#c32b09','#ff6d03'),5.1,edge);
    shape('M-74 -22Q-46 -70 0 -62Q51 -68 74 -19Q60 25 0 23Q-50 24 -74 -22Z',gradient(-60,84,'#ff7100','#ffbe35','#ff9010'));
    shape('M-29 -65Q-21 -64 -10 -37L-14 -58L-17 -68Z M-8 -68Q0 -53 0 -31Q7 -53 8 -68Z M15 -67L10 -39Q19 -58 30 -65Z',gradient(-66,35,'#70200e',stripe));
    shape('M-67 -38Q-55 -57 -18 -66L-26 -73L-10 -69L-14 -65Q-41 -61 -67 -38Z M-2 -67Q7 -75 20 -75L10 -66Q45 -62 60 -49Q21 -69 -2 -67Z',rim);
    // Скулы постепенно переходят в белую манишку с рваными краями.
    shape('M-89 16Q-72 -12 -37 -4Q-7 -26 0 -13Q8 -26 37 -4Q72 -12 89 16L74 10L88 26L74 20L78 33Q66 53 34 61L42 65Q9 71 0 69Q-9 71 -42 65L-34 61Q-66 53 -78 33L-74 20L-88 26L-74 10Z',gradient(-6,73,'#fffdf3','#ffbd7e',biscuit));
    for(const dir of [-1,1])local(0,0,0,()=>{
      c.scale(dir,1);
      shape('M60 -33Q71 -27 76 -14L65 -17L75 -9L88 -14L81 -4L99 -6L86 1L96 5L79 4L65 -2L72 -4Z M91 8L103 12L90 13L96 20L85 18Z',stripe);
      shape('M62 -10L78 -18L73 -10L86 -13L79 -6L91 -5L81 -3L88 3L69 -5Z M88 -13L92 -21L90 -9Z',rim);
      shape('M70 6Q78 5 88 17L76 13L82 22L66 14Z M75 26Q71 46 37 58L47 50L26 58L47 42L44 50Z M78 30L86 23L93 24L85 27L78 38Z','#ff9c43');
      shape('M32 9Q52 -12 74 5L66 4L73 11Q54 1 32 9Z','#fffdf7');
      // Монеты, подмигивание и очки — разные реакции на конкретные ловушки.
      if(snack){
        const puff=snack.chew*(1+dir*snack.side*.3);
        local(36,-18,0,()=>{
          c.scale(1,1-.93*blink);
          const eye='M-26 5Q-19 -25 28 -19Q25 16 -14 14Q-23 13 -26 5Z';
          shape(eye,gradient(-22,38,'#ffb320','#fff5a8',white),4,edge);
          const px=-4+dir*look*11,py=-4+lookY*5;
          oval(px,py,7,10,edge);
          oval(px-2,py-4,2.4,2.8,white);
          shape('M10 -15L22 -16L18 -10Z',white);
        });
        if(blink>.5)shape('M9 -15Q33 -31 64 -17Q42 -35 20 -26Z',edge,3.8,edge);
        local(0,-6*snack.open+4*puff,0,()=>{
          shape('M7 -31Q27 -53 62 -43Q27 -43 7 -31Z',edge,3,edge);
          shape('M18 -45Q39 -56 57 -48',null,2.6,rim);
        });
        if(puff>0)local(52+8*puff,27-5*puff,-.16,()=>{
          c.scale(1+.27*puff,1+.36*puff);
          oval(0,0,26,20,gradient(-15,36,white,'#ffcf92'));
          shape('M16 -14Q39 7 11 19',null,2.5,'#c46727');
          oval(4,-4,12,5,'#ff9983');
        });
      }else if(mood==='bonus'){
        local(35,-16,0,()=>{
          c.scale(dir*side,1);
          oval(0,2,28,27,'#c24e0a',4);
          oval(0,0,28,26,gradient(-26,52,'#fff387','#fa9619',gold),4);
          oval(0,0,21,20,null,2.4,'#c65e10');
          txt('₽',1,2,32,ink);
          shine(18,-17,9+4*sin(14*time+dir));
        });
      }else if((photo&&dir===1) || (laugh&&blink>.72)||glee){
        shape('M9 -7Q34 -36 63 -7L44 -15Q24 -18 9 -7Z',edge,3.8,edge);
        shape('M41 -17L61 -23M19 -4Q32 0 55 -6',null,2.4,'#ad3217');
        if(glee)local(59+13*blink,-5+10*flap,.6,()=>{
          shape('M0 -9Q15 9 0 11Q-12 9 0 -9Z','#5ee9ff',2.4,edge);
          oval(-2,3,2,3,white);
        });
      }else if(shock || mood==='alert'||angry){
        local(35,-17,0,()=>{
          c.scale(1,1-.6*blink);
          oval(0,0,30,27,gradient(-26,49,white,'#ffdb93'),4.4,edge);
          const pupil=dir*look*10-3+(panic?sin(24*time)*3:0);
          if(mood==='zap')shape('M-3 -18L9 -18L1 -3H9L-8 17L-3 3H-10Z',gold,2.7,edge);
          else {
            oval(pupil,4+lookY*7,panic?3.5:shock?4:6,shock?6:11,edge);
            oval(pupil+1,1+lookY*7,1.8,2,white);
          }
          shape('M-23 -7Q-18 -21 1 -21',null,4,white);
        });
        local(0,3*sin(13*time+dir),0,()=>shape(angry?'M2 -9L64 -42L59 -31L74 -37Q53 -15 4 -4Z':
          panic?'M2 -58Q18 -44 59 -44Q23 -51 2 -58Z':fury?'M3 -22L59 -44Q12 -41 3 -22Z':'M10 -44Q30 -62 54 -46Q30 -56 10 -44Z',edge,3.1,edge));
      }else{
        const shut=watch?blink:blink*.9;
        // Жёлтая радужка, узкий зрачок и острый внешний угол, как на обложке.
        local(35,-7,0,()=>{
          c.scale(1,1-shut*.92);
          shape('M-30 6Q-8 -17 32 -29Q24 12 -30 6Z',gradient(-23,33,'#ffa324','#fffcd7','#ffe581'),3.7,edge);
          const px=clamp(-8+dir*look*9,-16,4);
          oval(px,1+2.7*lookY,watch?4.7:3.3,watch?6.6:5.7,edge);
          oval(px+1,-2+2.7*lookY,1.3,1.7,white);
          shape('M8 -17L24 -24L14 -11L17 -18Z',white);
        });
        local(4,-2,-.12*shut+(fury?.07:0)+.045*sin(10*time+dir),()=>{
          shape('M-3 -5Q-4 1 2 -1Q27 -30 64 -33L71 -37Q35 -38 3 -7L1 -13Z',edge,2,edge);
          shape('M4 -16Q17 -33 42 -37L30 -32L44 -33Q24 -30 4 -16Z','#d5480d');
          shape('M20 -23Q40 -40 60 -38L42 -34L47 -35Z',rim);
        });
      }
      if(fury&&dir===1)local(59,-40,.18*flap,()=>{
        shape('M-8 -5Q-2 -4 -3 -12M3 -10Q0 -3 8 -3M7 3Q1 2 3 9M-4 8Q-3 2 -9 1',null,3.3,'#b4002f');
      });
      for(const [x,y] of [[56,16],[63,22],[64,14]])oval(x,y,1.6,1.45,'#b15132');
      local(55,14,.054*sin(8*time+dir)+.06*talk-(snack?.chew||0)*.24,()=>{
        shape('M1 -4Q28 -22 76 -18Q36 -18 1 -4Z M8 3Q38 -5 72 8Q36 -1 8 3Z M6 8Q32 10 51 24Q35 12 6 8Z',white,.8,'#fff5cd');
        shape('M1 -3Q32 -17 63 -18Q31 -18 1 -3Z M13 5Q43 -1 70 9Q38 1 13 5Z','#96100f9e');
      });
    });
    if(mood==='paper'){
      local(0,1+2*flap,-.04,()=>{
        line(edge,5,-75,-17,75,-17);
        for(const s of [-1,1]){
          box(34*s-26,-22,52,30,8,'#72deffa1',4);
          line(white,5,34*s-11,1,34*s+2,-15);
          line(white,2,34*s-4,2,34*s+9,-14);
        }
      });
    }
    const open=shock||mood==='alert'||(laugh&&blink>.23)||talk>.05;
    if(snack){
      // При укусе нижняя челюсть опускается. После хруста еда переходит
      // с одной щеки на другую, а нос и верхняя губа остаются на месте.
      if(snack.open>.03)local(0,14,0,()=>{
        c.scale(.72+.28*snack.open,snack.open);
        shape('M-34 -2Q-8 -8 0 0Q15 -7 33 -2C31 54 -30 54 -34 -2Z',gradient(1,41,'#25132b','#991439'),4.6,edge);
        shape('M-20 25Q-14 16 -2 23Q12 16 21 25Q5 44 -15 31Z','#ff7685');
        shape('M-30 0L-23 15L-15 1M14 1L22 15L30 0',white,2,edge);
      });
      else local(snack.side*snack.chew*6,20+6*snack.chew,0,()=>{
        shape('M-10 1Q0 6 10 1',null,3.5,edge);
      });
    }else if(panic||angry){
      // Зубы стучат от волнения. Челюсть по-прежнему открывается на слогах.
      local(0,32+(panic?2*sin(29*time):0),angry?-.04:0,()=>{
        c.scale(angry?1:.82,.91+.19*talk);
        const jaws='M-50 13Q-47 -20 -10 -12Q-3 -8 6 -12Q46 -20 50 13Q42 22 17 17Q0 13 -20 19Q-51 26 -50 13Z';
        shape(jaws,'#531631',4,edge);
        c.save();c.clip(paths.get(jaws)||new Path2D(jaws));
        box(-50,-18,100,21-8*talk,2,white);
        box(-50,4+9*talk,100,21,2,'#ffecdb');
        for(let i=-2;i<=2;i++)line('#773253',1.8,i*17,-14,i*16,3-8*talk);
        for(let i=-2;i<2;i++)line('#773253',1.8,i*17+8,4+9*talk,i*18+8,22);
        c.restore();
        shape(jaws,null,4,edge);
      });
    }else if(mood==='shock'){
      local(0,38,-.045*flap,()=>{
        c.scale(1,1+.17*talk);
        oval(0,0,24,20,'#431029',4,edge);
        shape('M-17 10Q-6 -1 0 7Q6 -1 17 10Q1 24 -17 10Z','#ff5864');
        shape('M-17 -10L-12 0L-8 -15M8 -15L12 0L17 -10',white);
      });
    }else if(open){
      const size=shock?.77:(laugh?.63+.3*blink:fury?.8:.2);
      local(0,18,0,()=>{
        c.scale(shock?.71:1,clamp(size+talk*((shock||laugh)?.29:.84),.32,1.09));
        shape('M-45 -8 Q0 6 45 -8 Q37 42 0 42 Q-37 42 -45 -8Z',gradient(-2,42,'#240f24','#9a1542'),4,edge);
        shape('M-27 28Q-11 13 0 23Q12 13 27 28Q0 51 -27 28Z','#ff6178');
        shape('M-20 27Q-7 19 1 25Q-9 22 -20 27Z','#ffa5a1');
        shape('M-39 -4L-30 16L-22 -1L-14 8L-8 0L0 8L8 0L14 8L22 -1L30 16L39 -4Q0 4 -39 -4Z',white,1.7,edge);
      });
    }else if(!watch){
      shape('M-55 6Q0 32 55 6Q35 56 0 58Q-35 56 -55 6Z',gradient(9,43,'#e68895',white,'#fff1f4'),4.3,edge);
      shape('M-49 10L-42 27L-34 15L-28 43L-19 18L-12 53L-2 20L6 55L16 18L24 45L33 15L38 32L49 10',null,1.9,edge);
      shape('M-51 9Q0 34 50 9Q20 36 -39 21Z','#9a3a6d55');
    }
    if(snack)local(0,9,0,()=>{
      c.scale(1-.27*snack.open,1+snack.chew*.55);
      shape('M-39 1Q-20 17 0 0Q18 17 39 1',null,4,edge);
    });
    else shape('M-54 6Q-22 18 -15 15Q-7 15 0 9Q8 15 14 15Q25 20 54 6',null,watch?4:3.5,edge);
    shape('M-12 1Q-9 -5 0 -5Q9 -5 12 1Q11 4 0 10Q-11 4 -12 1Z',gradient(-4,14,'#ff9b8c','#db2352'),2.8,edge);
    oval(-3,-1,3,1.4,white);
    local(0,73,.055*flap,()=>{
      shape('M-35 -13Q-28 -18 0 -5Q28 -18 35 -13L36 14Q23 19 0 6Q-23 19 -36 14Z',gradient(-13,26,'#ff6043','#b0001e','#fa0714'),4.2,edge);
      shape('M-28 -7L-7 0L-24 6L-19 1Z M28 -7L7 0L24 6L19 1Z','#8a081d');
      shape('M-33 -9L-18 -8M31 -9L18 -8',null,2,'#ffb86d');
      box(-9,-9,18,19,4,gradient(-9,18,'#ff6a50','#d90014'),3);
      line('#ffbe96',2,-5,-5,2,-5);
    });
  }
  function paw(claws=false,flex=0) {
    shape('M-26 4Q-31 -16 -12 -22L-16 -26Q4 -25 9 -19L12 -24Q27 -20 28 4Q26 18 10 16Q0 21 -10 16Q-26 18 -26 4Z',
      gradient(-22,38,'#ffb718','#c43106','#ff7a03'),4.2);
    shape('M-21 -13Q-12 -22 4 -18L-6 -15L-5 -18Z M9 -14L12 -20L20 -13L15 -14Z','#ffe970');
    for(const i of [-1,1,0])local(i*16,abs(i)*-3+flex*2,i*.19,()=>{
      shape('M-10 4Q-8 -9 3 -9Q12 -8 10 8Q9 18 0 18Q-12 17 -10 4Z',
        gradient(-9,29,'#ffb52e','#b32907','#ff7c00'),1.8,'#651510');
      shape('M-8 3Q-6 -9 4 -7L8 -3Q-3 -8 -8 3Z','#ffe564');
      shape('M-9 10Q-2 18 9 10Q2 21 -6 15Z','#a0240d');
      if(claws)local(0,12,0,()=>{
        c.scale(1,1+.12*flex);
        shape('M-7 1C-7 -6 6 -6 7 1Q8 12 -5 23Q-2 10 -7 1Z',gradient(-3,24,white,'#ffcf90'),2.1);
        shape('M-6 1Q2 -6 4 2Q5 10 -3 19Q3 6 -6 1Z','#d89078');
        shape('M4 0Q9 5 -3 18Q3 8 4 0Z',white);
      });
    });
  }
  function bossTail(phase){
    // У основания хвост движется медленнее кончика.
    const rim='#ffed61';
    local(0,0,.1*sin(phase),()=>{
      const curve='M0 0C11 -26 81 15 79 -58Q81 -81 55 -87Q45 -92 39 -71';
      shape(curve,null,37,ink);
      shape(curve,null,29,gradient(-88,87,'#ffb001','#b12b0a','#ff6605'));
      shape('M20 -23Q32 -8 19 6L34 -24Z M51 -29Q57 -16 67 -13L64 -37Z M67 -44Q79 -36 93 -41L94 -57Z M82 -83Q70 -84 61 -70L66 -95Z','#8d260f');
      shape('M4 -16Q17 -22 38 -21M81 -80Q70 -96 54 -96',null,4,rim);
      local(48,-79,.29*sin(phase-1.6),()=>{
        shape('M2 -21Q-17 -19 -23 2L-30 0Q-28 25 -17 29L-19 20Q-11 24 -4 23Q-10 15 -2 5L-6 7Q-5 -2 9 -3',gradient(-12,39,'#ffbe3a','#fff7cc'),3.6);
        shape('M-25 7Q-22 -13 1 -18L-12 -11L-8 -10Z',rim);
      });
    });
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
    31:[520,554,.72,'rail'], 32:[518,554,.66,'rail'], 34:[990,554,.71,'rail']
  };
  function bossSweat(k){
    local(-72-20*sin(PI*k),-54+96*k*k,-.3,()=>{
      shape('M0 -19Q-20 7 -6 13Q14 20 12 3Z','#46dafb',3);
      oval(-4,3,2.4,4.2,white);
    },sin(PI*k)**.5);
  }
  function bossSteam(k){
    for(const dir of [-1,1])local(0,0,0,()=>{
      c.scale(dir,1);
      const up=(k+(dir===1?.4:0))%1;
      c.globalAlpha*=sin(up*PI);
      local(73+up*30,-34-up*37,up*.75,()=>{
        shape('M0 22Q-27 4 -5 -8Q-15 -28 6 -29Q15 -46 32 -30Q50 -16 29 1Q29 15 13 10Z',white,3);
        line('#f48d4e',3,4,0,13,-8,8,-14);
      },.64+up*.48);
    });
  }
  // Кот стоит на карнизе за оградой. Низ живота и задние лапы
  // опираются на одну линию парапета при любом масштабе персонажа.
  function roofBody(height,hide,look,tension){
    const lean=8*look,beat=sin(3.2*t);
    local(0,height,0,()=>{
      c.scale(1,height/85);
      c.translate(0,hide*182);
      local(g.index===30?-42:42,-23,.1*beat,()=>{
        if(g.index===30)c.scale(-1,1);
        bossTail((4+9*tension)*t);
      },.86);
      const fur=gradient(-94,95,'#f25c0b','#bc3608','#ff9c15');
      local(lean,-85,0,()=>{
        c.scale(1+.013*beat,1-.023*beat);
        shape('M-54 15Q-56 -27 -22 -35H22Q58 -27 54 16L64 47Q67 77 22 78H-23Q-65 77 -65 48Z',fur,5);
        shape('M-38 7Q0 -20 38 7L32 20Q55 38 33 60Q0 80 -33 60Q-54 39 -33 21Z',
          gradient(7,61,'#ffe9b3','#ffc078',white),2.6,'#b63c0b');
        shape('M-33 24L-16 31L-20 27L-1 35L16 25L15 31L35 25L25 40L16 37L1 46L-20 37L-17 42Z','#fff2c9');
        for(const d of [-1,1])local(0,0,0,()=>{
          c.scale(d,1);
          shape('M58 31L41 40L60 42Z M60 47L45 51L61 56Z','#9f2d10');
          shape('M47 36Q68 8 73 43Q78 69 57 77L38 71Q37 53 47 36Z',fur,4);
          shape('M62 36L49 45L70 43Z M70 49L52 55L69 56Z','#af3214');
          shape('M29 16Q34 -14 58 -12Q80 -9 73 15L65 32L49 28L46 17Z',fur,4);
        });
      });
      for(const d of [-1,1])local(d*47+lean,-14,.08*d,()=>paw(false,0),.78);
    });
  }
  function supervisor(closeUp){
    const seat=hideouts[g.index+1];
    if(!seat)return;
    const [x,y,z,kind]=seat,dx=p.x-x,look=clamp(dx/290,-1,1);
    const blink=clamp(1-abs((t+g.index)%3.73-2.65)*10,0,1);
    const screen=kind==='screen',rail=kind==='rail';
    const tension=clamp(.45*g.index/35+.18*g.streak,0,1);
    const flinch=g.nearMiss&&t-g.nearMiss.t<.57;
    const furious=g.streak>=3||g.theme===5&&g.streak>=1;
    const mood=g.dead?(g.repeat?'glee':g.reaction):g.pass?'shock':
      flinch?'panic':furious?'rage':g.streak>=2?'panic':'watch';
    // При приближении героя шеф прячется. Нет собственного таймера или
    // случайных чисел — на паузе и при перемотке взгляд остаётся тем же.
    const near=clamp((217-abs(dx))/135,0,1);
    const hide=max(near*near*(3-2*near),closeUp?min(1,(g.dead||g.pass)*10):0);
    local(x,y,0,()=>{
      if(screen){
        box(-166,-87,332,174,10,gradient(-87,174,'#283665','#3083a1'),6,'#4e547e');
        light(0,0,223,150,'#81ffff',.39);
      }else if(!rail)oval(0,5,95,11,'#3f265432');
      const bob=sin(3.2*t+x)*4+(ui.shake?tension*3*sin(24*t):0);
      const top=screen?9:rail?-68+292*hide:-48+(g.theme===2?204:158)*hide;
      const dy=clamp((p.y-76-y-top*z)/216,-1,1);
      const headY=top+bob+dy*5,angle=look*(.085+.065*dy)+.027*sin(t*2);
      // В киносеансе обе лапы и морда принадлежат тому же коту на диване.
      if(g.index===0&&g.hunt?.drawPopcorn(c,art,{look,blink,headY,angle,hide}))return;
      c.save();
      const ledge=(615-y)/z;
      c.beginPath();c.rect(-164,screen?-84:-244,328,screen?168:244+(rail?ledge:0));c.clip();
      if(rail)roofBody(ledge,hide,look,tension);
      local(look*12,headY,angle,()=>{
        if(!screen&&!rail)local(57,42,-.19,()=>bossTail((4+9*tension)*t),.59);
        bossFace(mood,look,blink,ui.page==='game'&&!closeUp?window.sfx.mouth:0,1,t,dy);
        costume();
        if(mood==='rage')bossSteam((t*1.25)%1);
        else if(mood==='panic'||g.theme>=4&&mood==='watch')bossSweat(t%1);
      });
      c.restore();
      if(rail)return;
      if(screen){
        box(-163,-84,326,168,7,'#39dfff34');
        for(let i=-77;i<84;i+=10)line('#14265442',3,-162,i,162,i);
        local(0,((t*.53)%1)*154-77,0,()=>box(-161,0,322,6,0,'#cfffff52'));
        oval(-141,-63,8,8,cos(5*t)>0?'#ff8b89':'#993e64');
        shape('M25 -84H98L-8 84H-81Z M112 -84H134L28 84H6Z','#ffffff21');
      }else{
        // Отпускает край по очереди, прежде чем целиком скрыться за ним.
        for(const s of [-1,1]){
          const grip=clamp((.69+s*.055-hide)/.32,0,1);
          if(grip)local(63*s,3+s*(2+6*tension)*sin((4+8*tension)*t)-7*(1-grip),.1*s,()=>paw(furious,sin(17*t)),grip);
        }
        const night=g.index===3||g.index===21||g.index===33;
        light(0,-47,229,191,night?'#675f9c':'#ffdfaa',(night?.64:.29)*(1-hide));
      }
    },z);
    // Только передние лапы охватывают верхнюю перекладину с ближней стороны.
    if(rail&&hide<.52)return ()=>local(x,y,0,()=>{
      const grip=1-clamp((hide-.24)/.28,0,1);
      for(const s of [-1,1]){
        const px=s*59+8*look;
        oval(px,12,29*grip,6*grip,'#2d173e69');
        local(px,4+2*sin(6*t+s)-14*(1-grip),s*.1,()=>paw(furious,sin(17*t+s)),grip);
      }
    },z);
  }
  function bubble(x,y,lineText,angry=false,limit=1218) {
    const size=ui.touch?34:31;
    font(size);
    let width=c.measureText(lineText).width;
    const lines=[lineText];
    // У длинной загадки оставляем вторую фразу целиком, если она помещается.
    if(width>limit-35){
      const middle=lineText.length/2;
      let pos=-1,best=Infinity;
      for(let i=1;i<lineText.length;i++){
        if(lineText[i]!==' ')continue;
        const score=abs(middle-i)-(/[.!?…]/.test(lineText[i-1])?middle*.4:0);
        if(score<best){best=score;pos=i;}
      }
      if(pos>0){
        lines.splice(0,1,lineText.slice(0,pos),lineText.slice(pos+1));
        width=max(c.measureText(lines[0]).width,c.measureText(lines[1]).width);
      }
    }
    const w=clamp(width+67,418,limit), h=lines.length===2?size*2+32:74;
    const tint=angry?coral:ice;
    local(x-w/2+55,y,0,()=>{
      box(5,-h/2+7,w,h,17,shadow,4);
      box(0,-h/2,w,h,17,white,9,white);
      box(0,-h/2,w,h,17,angry?paper:white,4.7);
      box(17,-h/2+7,w-34,4,2,tint);
      shape('M4 -16L-20 1L4 13',angry?paper:white);
      line(ink,4.7,0,-15,-20,1,0,13);
      lines.forEach((s,i)=>txt(s,w/2,3+(i-(lines.length-1)/2)*(size+2),size,ink,w-35));
      local(-71,-2,.045*sin(t*2),()=>{
        oval(3,5,50,50,shadow,4);
        oval(0,0,51,51,tint,7,white);
        oval(0,0,50,50,null,4);
        local(0,0,0,()=>cat(angry),.9);
        local(37,34,.16,()=>{
          oval(0,2,19,19,ink,7,white);
          oval(0,0,19,19,gold,4);
          txt('?',0,1,29,ink);
        });
      });
    });
  }
  // Верхняя грань опоры всегда на высоте столкновения. Цвет кромки и
  // материалы повторяются на выходе из отдела.
  const surfaces=[
    ['#93eff3','#358ab1','#353860','#ffb54a'],
    ['#89defb','#3975be','#293b73','#70d6ff'],
    ['#fff0cc','#ed9476','#8d3750','#ff7454'],
    ['#c86c48','#772b38','#431e37','#f4ac52'],
    ['#748cbc','#424777','#252142','#43e7ff'],
    ['#9699c8','#5a598e','#302d57','#ffad35']
  ];

  function lobbyRail(w){
    const glass=gradient(36,82,'#318aaecd','#73cde8bc','#b8effbcf');
    const count=Math.ceil(w/218), span=(w-44)/count;
    box(16,26,w-32,101,6,glass,4);
    for(let i=0;i<count;i++){
      local(22+span*i,29,0,()=>{
        c.scale(span/140,1);
        shape('M57 0H90L20 85H-1V70Z M102 0H114L44 85H32Z','#edffff7f');
        shape('M0 73H140V84H0Z','#19619a6b');
      });
    }
    for(let i=0;i<=count;i++)local(22+span*i,0,0,()=>{
      box(-10,26,20,99,5,gradient(30,93,'#fbd260','#943e36','#ffad49'),4);
      line('#ffed9a',3,-4,40,-4,112);
      box(-15,115,30,14,4,'#e9873c',4);
      const dir=i===count?-1:1;
      c.scale(dir,1);
      const arm=span*(i>=count-1?.41:.66);
      line(ink,14,0,68,arm,68);
      line('#e1f4ff',8,0,68,arm,68);
      line('#85a8bf',3,4,70,arm-3,70);
      oval(0,68,14,14,'#496085',4);
      oval(0,68,6,6,'#ffe797');
    });
  }

  function officeDesk(w,top,bottom,shade){
    const pedestal=clamp(w*.4,77,132);
    box(19,31,w-39,39,5,gradient(30,42,shade,bottom),4);
    line('#87d4e4',3,31,60,w-36,60);
    local(32,58,0,()=> {
      const gap=w-pedestal-46;
      c.scale(gap/145,1);
      shape('M0 0C11 63 91 55 95 5Q126 46 145 22',null,4,shade);
    });
    box(15,26,26,100,6,gradient(31,91,top,bottom),5);
    line('#adebff',5,23,37,23,115);
    box(8,117,43,13,4,shade,4);
    const x=w-pedestal-10;
    box(x,22,pedestal,107,7,shade,4);
    for(const y of [31,76]){
      box(x+5,y,pedestal-10,42,5,gradient(y,39,top,bottom),3);
      line('#c4f6fd',3,x+11,y+5,w-21,y+5);
      box(x+pedestal/2-20,y+13,40,13,4,white,3);
      line('#39609e',3,x+pedestal/2-10,y+19,x+pedestal/2+10,y+19);
    }
  }

  function kitchenUnit(w,top,bottom,shade){
    box(19,23,w-38,107,6,shade,4);
    const span=(w-28)*.5;
    for(let i=0;i<2;i++)local(14+i*span,0,0,()=>{
      box(0,26,span,94,6,gradient(25,96,top,bottom),4);
      box(11,39,span-22,69,4,'#e380615c',3,'#ac5054');
      box(14,44,span-28,62,3,gradient(44,63,'#ffeac4','#ffcb92'));
      const x=i?25:span-25;
      oval(x,75,8,8,'#b75d58',3);
      oval(x-2,72,5,5,'#fff0aa');
    });
    // Полотенце на рейлинге.
    local(17+span*.43,55,0,()=>{
      box(-34,-6,68,12,5,'#779ca9',3);
      box(-25,-8,50,59,5,gradient(-8,59,'#8ef2e1','#378b9c'),3);
      for(const x of [-14,3,15])line('#2a647d80',3,x,3,x,45);
      for(const y of [32,40])line('#fff1cc',4,-22,y,22,y);
      line(white,3,-18,-4,18,-4);
    });
  }

  function executiveCabinet(w,top,bottom,shade){
    box(12,21,w-24,100,4,shade,5);
    for(const x of [22,w-40])box(x,110,18,20,4,'#e8a350',4);
    const span=(w-56)/2;
    for(const x of [28,28+span])local(x,0,0,()=>{
      box(0,32,span,75,4,gradient(32,77,top,bottom),4);
      box(9,42,span-18,54,4,'#742637',3,'#ec9958');
      box(15,49,span-30,39,4,gradient(49,39,'#9b3641','#562136'));
      const cx=span/2;
      for(let j=0;j<3;j++)line('#f59a573d',2,19,55+j*6,cx-17,58+j*6);
      oval(cx,72,13,13,null,9,ink);
      oval(cx,72,13,13,null,5,'#faba50');
      oval(cx,58,8,8,'#ffe59c',3);
      line('#fff0ad',3,cx-12,70,cx-10,66);
    });
    for(const x of [16,w-28]){
      box(x,27,12,87,3,'#d58a48',3);
      line('#ffdb80',3,x+4,33,x+4,108);
    }
    box(8,108,w-16,13,4,'#914138',4);
    line('#ffc05a',3,13,111,w-13,111);
  }

  function serverRack(w,offset){
    box(12,20,w-24,109,8,gradient(24,105,'#748bbc','#373659'),5);
    box(27,30,w-54,89,6,'#18192e',4);
    for(const x of [19,w-19]){
      for(const y of [43,105])oval(x,y,3,3,'#a1c9ef',2);
      box(x-3,54,6,40,2,'#44dcfd',2);
    }
    for(let i=0;i<3;i++)local(34,35+i*28,0,()=>{
      const span=w-68;
      box(0,0,span,24,4,gradient(0,24,'#54689d','#323661'),2);
      box(9,5,span-75,14,3,'#1a203a');
      for(let x=14;x<span-71;x+=12)box(x,7,5,10,1,'#515a89');
      for(let j=0;j<3;j++){
        const active=sin(t*5+j*8+i*12+offset)>-.3;
        const x=span-16-j*17, col=j===0?gold:j===1?mint:'#81faff';
        if(active)light(x,12,23,16,col,.39);
        box(x-5,8,11,8,3,active?col:'#2a254a',2);
      }
    });
  }

  function roofVent(w,top,bottom,shade){
    box(12,22,w-24,107,7,gradient(25,105,top,bottom),5);
    const count=w>300?2:1, span=(w-34)/count;
    for(let i=0;i<count;i++)local(17+i*span,0,0,()=>{
      const len=span-95;
      if(len>22){
        box(91,42,len,66,5,shade,3);
        for(let j=0;j<5;j++){
          box(95,46+j*12,len-8,6,2,'#757499');
          line('#bdc6e8',2,97,46+j*12,85+len,46+j*12);
        }
      }
      local(len>22?44:span*.5,74,0,()=>{
        oval(0,0,40,40,shade,4);
        oval(0,0,35,35,null,2,'#b6c1ec');
        local(0,0,t*(i?-.84:.91),()=>{
          for(let j=0;j<5;j++)local(0,0,j*PI*.4,()=>{
            shape('M-3 -7Q-15 -28 4 -31Q19 -29 14 -21L5 -6Z','#939ac7',2);
            shape('M-5 -23Q3 -34 13 -24Q5 -28 -5 -23Z','#dadbf7');
          });
        });
        oval(0,0,23,23,null,2,'#252141ac');
        oval(0,0,9,9,'#ffb347',3);
        oval(-2,-2,3,3,'#ffeb99');
      });
    });
    for(const x of [23,w-23])oval(x,117,3,3,'#9ca8d1',2);
  }

  function platform(o) {
    const w=o.b-o.a,theme=g.theme;
    const [top,bottom,shade,trim]=surfaces[theme];
    local(o.a,o.y,0,()=>{
      if(o.h===1) {
        contact(w/2,125,w*.62,17);
        if(theme===0)lobbyRail(w);
        else if(theme===1)officeDesk(w,top,bottom,shade);
        else if(theme===2)kitchenUnit(w,top,bottom,shade);
        else if(theme===3)executiveCabinet(w,top,bottom,shade);
        else if(theme===4)serverRack(w,o.a);
        else roofVent(w,top,bottom,shade);
        box(12,27,w-24,13,2,gradient(27,13,'#2b153884','#25183400'));
      } else {
        for(const x of [16,w-16])local(x,22,0,()=>{
          if(x>20)c.scale(-1,1);
          shape('M0 0H50L10 37H0Z',bottom,4);
          shape('M8 8H31L8 27Z',shade);
          oval(6,29,2.4,2.4,white);
          if(theme===3)shape('M5 38V6H46Q10 10 5 38Z','#f4ac52',2);
        });
      }
      box(0,0,w,29,7,shade,5);
      box(0,0,w,21,6,gradient(0,20,'#fff3b1',trim,trim),5);
      line(theme===4?white:'#fff1aa',4,7,5,w-7,5);
      for(const x of [11,w-11])oval(x,13,2.8,2.8,ink);
      if(theme===5)for(const right of [false,true])local(right?w-18:18,4,0,()=>{
        if(right)c.scale(-1,1);
        for(let j=0;j<3;j++)local(j*16,0,0,()=>shape('M0 14L7 0H15L8 14Z',ink));
      });
      else if(theme===4)light(w/2,4,w*.56,19,trim,.4);
      else if(theme===3)line('#8a483b',4,25,15,w-25,15);
      else if(theme===2)for(let x=25;x<w-24;x+=25)box(x,10,12,6,1,'#ffe9a8');
      else if(theme===0)line('#f07835',3,18,17,w-18,17);
    });
  }

  function doorFrame(theme,col,lit){
    const [top,bottom,shade,trim]=surfaces[theme];
    const radius=theme===2?24:theme===3?4:12;
    const frame=theme===0?gradient(-207,207,'#ffec93','#914239','#ffab48'):
      gradient(-203,203,top,shade,bottom);
    box(-83,-205,174,205,radius,'#231636');
    box(-86,-210,172,209,radius,frame,6);
    box(-69,-195,138,193,6,lit?'#0c484d':'#3e3a58',5);
    for(const dir of [-1,1])local(0,0,0,()=>{
      c.scale(dir,1);
      if(theme===0){
        shape('M67 -199H85V-172L67 -157Z','#ffe6a0',3);
        box(66,-54,23,49,6,'#ed984a',4);
        line('#ffeea5',4,72,-46,72,-16);
        box(63,-18,28,16,4,'#e1a15e',4);
      }else if(theme===1){
        box(68,-177,20,20,4,'#546299',3);
        for(const y of [-173,-167])line('#c3f4ff',3,72,y,83,y);
        box(68,-42,20,37,4,'#5879ae',3);
        box(71,-35,14,9,2,white);
      }else if(theme===2){
        line('#fff0cb',6,76,-183,76,-51);
        line('#c35957',3,76,-42,76,-24);
        box(64,-17,22,14,5,shade,3);
      }else if(theme===3){
        box(65,-207,25,48,3,'#b35935',4);
        box(62,-182,29,17,3,gradient(-182,18,'#ffefa9','#b46436'),3);
        box(65,-54,24,49,3,'#9b4435',4);
        for(const y of [-58,-18])box(62,y,29,13,3,trim,3);
      }else{
        for(const y of [-184,-36])local(0,y,0,()=>{
          shape('M64 -14H78L89 -5V14H64Z',top,4);
          oval(76,0,4,4,shade,2);
        });
      }
      box(70,-156,15,99,6,ink,2);
      light(78,-110,27,84,col,.49);
      box(73,-151,9,89,4,col);
      line(white,2,76,-145,76,-119);
      if(theme>=4)for(let y=-126;y<-75;y+=22)line(ink,3,72,y,82,y-3);
    });
  }

  function doorPanel(theme){
    if(theme===0){
      // Стеклянные створки проходной с латунными ограничителями.
      box(0,-184,61,181,4,gradient(-184,180,'#226798','#498cc2','#82ebff'),3);
      box(6,-179,48,162,3,null,3,'#defcff');
      shape('M7 -133L54 -167V-145L7 -111Z M7 -104L54 -138V-131L7 -97Z M7 -37L54 -72V-60L7 -24Z','#efffffa8');
      box(40,-107,21,79,6,gradient(-115,83,'#ffdd83','#bc6539'),4);
      box(0,-91,53,13,4,'#fff0bc',3);
      oval(49,-84,10,10,'#456387',3);
      oval(49,-84,4,4,'#ffcd61');
    }else if(theme===1){
      // Матовое стекло, жалюзи и записка на двери кабинета.
      box(-61,-184,122,181,5,gradient(-184,182,'#4ba7d3','#3464aa'),4);
      box(-49,-172,98,68,6,gradient(-172,68,'#80e3fa','#d8faef'),4);
      for(let j=0;j<4;j++)box(-46,-167+10*j,92,6,1,'#5589ae');
      shape('M-42 -107L-8 -169H16L-18 -107ZM-9 -107L24 -169H33L-1 -107Z','#fbfff66e');
      local(-24,-125,.14,()=>{
        box(-15,-17,32,35,2,'#ffdd70',2.5);
        line('#bb7050',3,-8,-6,9,-6);
        line('#bb7050',3,-8,2,4,2);
        shape('M15 5V17H4Z',white);
      });
      box(-49,-33,98,20,4,'#34578d',3);
      line('#adc6cf',3,-41,-26,41,-26);
      oval(46,-82,9,9,'#94cff3',3);
      box(34,-86,17,7,3,white,2);
    }else if(theme===2){
      // Двухкамерный холодильник с магнитом и хромированными ручками.
      for(const [y,h] of [[-185,65],[-117,114]]){
        box(-61,y,122,h,10,gradient(y,h,white,'#8dc6c7','#dbf8ed'),4);
        line(white,4,-47,y+7,39,y+7);
        box(-54,y+12,14,h===65?39:64,7,gradient(y,h,'#ffeeae','#458b9d'),3);
        line(white,3,-49,y+17,-49,y+34);
      }
      local(10,-151,.15,()=>{
        for(let i=0;i<6;i++)local(0,0,i*PI/3,()=>{
          shape('M0 0V-21M-6 -15L0 -10L6 -15',null,4,'#328ac4');
        });
      });
      local(41,-96,-.24,()=>{
        box(-15,-14,31,37,2,'#ffbb6c',2);
        oval(0,-11,6,6,'#cf4667',2);
        line('#af5b53',3,-8,3,8,3);
        line('#af5b53',3,-8,11,4,11);
      });
      for(let y=-28;y<-12;y+=7)line('#55809a',4,-40,y,40,y);
    }else if(theme===3){
      // Тяжёлые резные створки с латунными кольцами.
      box(0,-184,61,180,2,gradient(-184,180,'#b45130','#6b2335','#863836'),4);
      box(7,-178,47,165,3,null,3,'#f3a354');
      box(13,-171,35,73,3,'#54253a',3);
      shape('M30 -162L46 -135L30 -108L14 -135Z','#944534',3,'#ffca65');
      oval(30,-131,10,10,null,8,ink);
      oval(30,-131,10,10,null,4,'#f19d45');
      oval(30,-142,6,6,'#ffeb8f',2);
      box(13,-88,35,67,3,'#5d2435',3);
      line('#ad5944',3,20,-28,43,-28,43,-77);
    }else if(theme===4){
      // Бронированный шлюз с утопленными направляющими.
      box(0,-184,61,180,3,'#393c63',4);
      shape('M4 -183H59V-127L36 -105H12L4 -114Z',gradient(-180,77,'#91a7d6','#545783'),4);
      shape('M4 -12V-53L34 -72L59 -52V-5H11Z',gradient(-71,60,'#778cb0','#53568a'),4);
      shape('M38 -177L15 -151V-127H29L50 -151V-177Z','#171837',3);
      shape('M45 -170L23 -145V-135L45 -158Z','#75efff');
      box(41,-92,19,25,4,'#7c90bf',4);
      for(let i=0;i<3;i++)line('#25223e',4,17,-23-i*7,42,-23-i*7);
    }else{
      // Аварийный выход с круглым окном и штангой «антипаника».
      box(-61,-184,122,181,5,gradient(-184,180,'#ff8148','#a02940','#ee5432'),3);
      oval(0,-141,36,36,'#a5acc8',4);
      oval(0,-141,27,27,gradient(-166,49,'#22315b','#60c8ea'),4);
      shape('M-23 -143L-4 -164L14 -160L-20 -125Z M-11 -119L20 -154L23 -148L-6 -118Z','#c1eff6');
      for(const a of [-31,31])oval(a,-141,2,2,ink);
      box(-55,-81,110,23,5,'#272440',4);
      box(-51,-77,102,12,4,'#fff1c1',2);
      box(-56,-31,112,21,2,'#ffc347',3);
      for(let x=-51;x<42;x+=19)local(x,-28,0,()=>shape('M0 15L8 0H18L10 15Z',ink));
    }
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
    doorFrame(g.theme,col,lit);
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
      if(g.theme===0||g.theme===3||g.theme===4){
        for(const dir of [-1,1])local(0,0,0,()=>{
          c.scale(dir,1);c.translate(63*k,0);
          doorPanel(g.theme);
        });
      }else{
        c.translate(-125*k,0);
        doorPanel(g.theme);
      }
      c.restore();
    }
    if(lit){
      local(0,-91+4*sin(5*t),o.x<500?PI:0,()=>{
        light(0,0,84,86,'#fffaca',.38);
        shape('M-34 -12H0V-33L36 0L0 33V12H-34Z',gradient(-25,50,white,'#8dcdf2',white),5);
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
      box(-20,-76,40,27,5,gradient(-76,27,'#ff9b74','#e32251',col),2,ink);
      oval(0,-65,5,5,ink);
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
      for(const x of [-59,-30,0,30])local(x,-179,0,()=>{
        shape('M0 0L16 49L30 0Z M0 179L16 130L30 179Z',white,4);
        shape('M5 3L15 38L11 8L24 3Z M6 176L15 142L11 171L24 176Z','#a8beec');
      });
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
    if(o.active&&o.inlineCheck){
      // Под низким потолком подтверждение остаётся на самой кнопке.
      box(-17,-34+dy*.57,34,23,6,ink);
      line(mint,4,-9,-24+dy*.57,-2,-18+dy*.57,9,-29+dy*.57);
    }else if(o.active){
      local(0,-85-17*sin(k*PI),.15*sin(k*PI),()=>{
        light(0,0,66,61,mint,.39);
        box(-24,-18,48,42,10,ink);
        box(-24,-22,48,42,10,mint,4);
        line(ink,5,-11,0,-3,8,11,-9);
      },.72+.28*k+.27*sin(k*PI));
    }else tag(o.label,0,-84,o.red?'#ff8b89':white,192);
  }
  const art={local,box,oval,line,shape,txt,tag,shine,light,contact,sheen,gradient,skull,cat,bossBody,bossFace,bossTail,paw,keycap,deathCounter,stopwatch,bolt,ink,gold,white,coral,blue,mint,dark};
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
          if(s)tag(s,0,-46,o.safe?mint:gold,w+19,22);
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
          if(o.brokenAt!=null){
            // Дверцы смялись в месте удара, свет остался в щели.
            const u=clamp((t-o.brokenAt)*15,0,1);
            local(0,-24,0,()=>{
              shape('M-51 -6L-14 -28L-19 -48L0 -81L9 -46L42 -59L16 -29L58 -3Z','#665b83');
              shape('M0 -81L-5 -43L21 -37L4 -17L29 0H-16L1 -29L-19 -38Z',ink);
              line(gold,3,1,-57,-5,-41,11,-35,-5,-14,0,-4);
              line('#e1eaff',4,17,-29,36,-55,74,-62);
            },u);
          }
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
          if(o.brokenAt!=null)local(205,-56,0,()=>{
            const cracks='M52 39L20 21L0 0L-40 12L-54 4L-106 18M-40 12L-63 49M0 0L-22 -35L-16 -46L-40 -95M-22 -35L-56 -42L-80 -63M0 0L24 -42L49 -66M0 0L6 46M-9 -15L12 -21L17 18L-21 7Z';
            shape(cracks,null,6,white);shape(cracks,null,2.7,'#43508a');
          },clamp((t-o.brokenAt)*17,0,1));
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
        case 'cat': {
          const y=-107+sin(5*t)*3;
          // Когда кресло проваливается, шеф перепрыгивает на соседнюю полку.
          const lostSeat=g.dead&&g.platforms.some(f=>f.hidden&&f.a<o.x&&o.x<f.b&&f.y===o.y);
          const perch=lostSeat&&g.platforms.find(f=>!f.hidden&&f.a>o.x&&f.y>o.y);
          const k=perch?min(1,g.dead/.41):0;
          if(perch){
            const dx=((perch.a+perch.b)/2-o.x)*k,dy=(perch.y-o.y)*k*k-142*k*(1-k);
            c.translate(dx,dy);
            characterShadow({x:o.x+dx,y:o.y+dy},86);
          }else characterShadow(o,86);
          if(a)light(0,-79,125,144,coral,.53);
          bossBody(y,a,false,.5*k*(1-k));
          local(0,y,a?.08*sin(t*23):.034*sin(3*t),()=>cat(a),1.43);
          tag(s,0,-209,a?coral:gold);break;
        }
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
  const paper='#fff4d9', ice='#7ce3ff', shadow='#0f0d26';
  // Растр затухает к центру панели. Оба края используют одну геометрию.
  const panelDots=new Path2D();
  for(let i=0;i<17;i++)for(let j=0;j<7;j++){
    const x=i*12+(j%2)*6,y=j*12,r=3.3-.18*i;
    panelDots.moveTo(x+r,y);
    panelDots.arc(x,y,r,0,2*PI);
  }
  function dots(x,y,dir=1,color='#9287ed2a'){
    local(x,y,0,()=>{
      c.scale(dir,1);
      c.fillStyle=color;
      c.fill(panelDots);
    });
  }
  function stopwatch(){
    box(-6,-24,12,8,2,white,3);
    line(ink,7,10,-10,15,-16);
    oval(0,1,17,17,white,3.8);
    shape('M0 1V-12Q14 -11 13 1Z',ice);
    line(ink,3.8,0,-9,0,1,7,4);
    oval(0,1,2.4,2.4,ink);
  }
  function bolt(){
    shape('M-3 -21H14L3 -5H15L-11 21L-5 4H-16Z',gold,3.6);
    shape('M-2 -18H8L-11 1Z',white);
  }
  function restart(){
    shape('M11 -9A15 15 0 1 0 14 6',null,5.6);
    shape('M15 -18L14 -4L0 -4Z',ink,2.4);
  }
  // Типографика и ширина нажатой клавиши сохраняются. Смещается только верхняя грань.
  function keycap(x,y,w,h,tint,pressed,draw){
    const r=clamp(h*.22,10,16);
    const base=tint===gold?'#e98b27':tint===ice?'#4c91c5':tint===mint?'#139f86':'#9a96bb';
    local(x,y,0,()=>{
      box(-w/2+3,-h/2+7,w,h,r,shadow,6,shadow);
      box(-w/2,-h/2+3,w,h,r,base,3.5);
      c.translate(0,pressed?2:-4);
      box(-w/2,-h/2,w,h,r,gradient(-h/2,h,white,tint,tint),3.7);
      box(-w/2+3,-h/2+3,w-6,h-6,r-3,null,1.9,'#ffffffcd');
      line('#ffffffd9',2.4,-w/2+r,-h/2+5,w/2-r,-h/2+5);
      draw();
    });
  }
  function deathCounter(x,y,pulse=0){
    local(x,y,0,()=>{
      shape('M-118 -29H126L112 30H-132Z',shadow,3,shadow);
      shape('M-120 -31H124L110 26H-134Z',gradient(-31,57,'#ff8490',coral),3.6,white);
      shape('M47 -28H120L107 23H34Z',ink);
      local(-96,-1,-.22*pulse,()=>skull(0,0,white),.82+.13*pulse);
      txt('СМЕРТИ',-17,-1,22,ink,100);
      txt(game.deaths,77,-1,33+4*pulse,pulse?gold:white,57);
    });
  }
  function hud(){
    const enter=clamp(g.time/.42,0,1), pass=escapeProgress();
    const progress=g.won?1:(g.index+pass)/g.count;
    const pulse=g.dead?sin(min(1,g.dead/.38)*PI):0;
    box(-2,-2,1604,98,0,gradient(0,89,'#292744',ink));
    shape('M0 0H474L433 85H0Z',shadow);
    shape('M0 0H117L72 85H0Z',gradient(0,85,gold,'#ff912a'));
    dots(470,6,-1,'#b3a5ff23');
    dots(1130,5,-1,'#b3a5ff15');
    shape('M462 0H470L430 85H422Z M477 0H481L441 85H437Z','#827abd');
    // Каждое деление соответствует комнате, широкие разделители отделяют проверки.
    box(0,85,1600,11,0,shadow);
    for(let i=0;i<g.count;i++){
      const x=i*1600/g.count,w=1600/g.count-(i%6===5?7:2);
      box(x,87,w,7,1,i===g.index?gold:'#544f72');
      if(i<progress*g.count)box(x,87,w*min(1,progress*g.count-i),7,1,mint);
    }
    // Голос продолжается в шапке после возврата управления.
    if(ui.page==='game'&&window.sfx.speaking&&!g.reactionProgress()){
      local(56,44,-.08,()=>bossFace('grin',.4,0,window.sfx.mouth),.39);
    }else local(53,43,-.21+.12*sin(t*34)*sin(PI*pass),()=>{
      line(ink,7,-17,20,-21,28); line(ink,7,17,20,21,28);
      shape('M-34 -15Q-28 -44 -7 -28Z M34 -15Q28 -44 7 -28Z',coral,3.5);
      shape('M-28 -25L-22 -29M14 -29L19 -29',null,2.2,white);
      oval(0,0,29,29,coral,4.2);
      oval(0,0,24,24,gradient(-22,46,white,paper),2.6);
      for(let i=0;i<12;i++)local(0,0,i*PI/6,()=>line('#9c6654',i%3?1.8:3,0,-20,0,-18));
      line(ink,4,0,-15,0,0,11,7);
      local(0,0,(Math.floor(t)+8)*PI/30,()=>line(coral,2,0,4,0,-19));
      oval(0,0,3.8,3.8,ink);
    });
    local(112,44,-.025,()=>{
      c.transform(1,0,-.116,1,0,0);
      txt('УЙТИ В',0,4,35,'#746a99',152,'left',5,shadow);
      txt('УЙТИ В',0,0,35,white,152,'left');
      txt('18:00',158,4,43,'#c95623',142,'left',5,shadow);
      txt('18:00',158,0,43,gold,142,'left');
    });
    const audit=ui.pause&&ui.menu?.audit;
    local(555,43,-.038,()=>{
      c.transform(1,0,-.12,1,0,0);
      box(-66,-20,137,55,9,shadow,3,shadow);
      box(-68,-27,137,55,9,ice,4,white);
      shape('M-40 25L-15 -25H6L-19 25Z M-12 25L13 -25H21L-4 25Z','#ffffff41');
      if(ui.page==='game')sheen(-68,-27,137,55,9,enter*.22);
      txt(audit?two(g.index)+'+':two(g.index+1),-35,1,34,ink,54);
      txt('/ '+g.count,28,2,24,ink,63);
    });
    txt(audit?window.auditTitles[audit.n-1]:g.title,649+13*(1-enter)**3,44,34,white,ui.timer?334:482,'left',4,shadow);
    if(ui.timer){
      const seconds=Math.floor(game.total);
      local(1013,44,0,stopwatch,.88);
      txt(two(Math.floor(seconds/60))+':'+two(seconds%60),1089,44,29,ice,102);
    }
    deathCounter(1286,44,pulse);
    if(ui.page==='replay'||g.won){
      box(1439,16,146,56,11,g.won?mint:ice,3,white);
      if(g.won)line(ink,5,1450,45,1458,53,1470,35);
      else shape('M1451 35L1465 44L1451 53Z',ink,2);
      txt(g.won?'ФИНАЛ':'ПОВТОР',1525,44,22,ink,100);
      return;
    }
    for(let i=0;i<2;i++){
      const tint=ui.hover===i?gold:i?(ui.pause?mint:ice):paper;
      keycap(1473+i*78,43,60,55,tint,false,()=>{
        if(!i){
          shape('M-18 -6H-11L-3 -14V14L-11 6H-18Z',ink,2);
          if(ui.muted){line('#c30d39',4.6,5,-6,16,6);line('#c30d39',4.6,5,6,16,-6);}
          else shape('M4 -7Q13 0 4 7M10 -13Q26 0 10 13',null,4);
        }else if(ui.pause)shape('M-9 -14L13 0L-9 14Z',ink,2);
        else for(const j of [-7,7])box(j-4,-13,8,26,2,ink);
      });
    }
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
    box(0,791,1600,109,0,gradient(791,110,'#302d53',ink));
    line('#57527a',2,0,793,1600,793);
    for(const dir of [-1,1]){
      const x=dir>0?0:1600;
      dots(x,810,dir);
      if(!ui.touch&&ui.page!=='replay')local(x,794,0,()=>{
        c.scale(dir,1);
        shape('M0 0H82L27 107H0Z','#101029');
        shape('M86 0H99L44 107H31Z M106 0H112L57 107H51Z',accent);
      });
    }
    if(ui.page==='replay'||ui.page==='pause'||g.won)return;
    const keys=ui.keys||{};
    function key(x,act,w,tint=paper){
      const on=!!keys[act];
      const touch=ui.touch;
      if(on)light(x,845,w*.85+38,64,gold,.52);
      keycap(x,845,w,touch?75:57,on?gold:tint,on,()=>{
        if(act==='retry'){
          local(touch?-104:0,0,on?-.6:0,restart,touch?1.13:.88);
          if(touch)txt('ЗАНОВО',26,2,31,ink,190);
        }else if(act==='jump'&&!touch){
          txt('ПРОБЕЛ',0,1,25,ink,132);
        }else{
          const angle=act==='left'?PI:act==='down'?PI/2:act==='jump'?-PI/2:0;
          local(0,0,angle,()=>{
            shape('M-16 -5H1V-14L17 0L1 14V5H-16Z',ink,2.4);
            if(touch&&act==='jump')line(ink,3.8,-22,-9,-22,9);
          },touch?(act==='jump'?1.3:1.48):.94);
        }
      });
    }
    if(ui.touch){
      key(104,'left',157);key(284,'right',157);
      key(800,'retry',313,ice);
      key(1300,'down',155);key(1489,'jump',174,gold);
      return;
    }
    for(const x of [454,842,1158])line('#807aa0a8',3,x+8,817,x-8,878);
    key(191,'left',56);key(259,'right',56);
    key(555,'jump',151,gold);key(903,'down',62);key(1229,'retry',62,ice);
    const drop=keys.down&&p.ground&&p.y<g.height(0)-1;
    for(const [x,text,w,on] of [[304,'Бежать',130,keys.left||keys.right],[651,drop?'Спрыгнуть':'Прыгать',165,keys.jump],
      [956,'Присесть',178,keys.down],[1281,'Заново',142,keys.retry]]){
      txt(text,x,848,30,on?gold:white,w,'left',4,shadow);
    }
  }
  // Кадр комикса въезжает с противоположной герою стороны.
  const panelEdge=new Path2D('M-80 -178L563 -128L475 -48L528 -60L415 46L468 39L365 137L-80 202Z');
  const printDots=new Path2D();
  for(let row=0;row<25;row++)for(let col=0;col<37;col++){
    const x=col*15+row%2*7.5,y=row*15-173,r=1.6+abs(row-12)*.29;
    printDots.moveTo(x+r,y);printDots.arc(x,y,r,0,2*PI);
  }
  // Реквизит остаётся в кадре кота, по другую сторону от самой ловушки.
  function reactionProp(kind,k,beat){
    if(kind==='photo')local(309,90-40*beat,-.14,()=>{
      box(-53,-52,65,29,6,'#a8b8ec',5);
      box(-76,-35,148,88,14,gradient(-35,88,'#7883bd','#302848'),6);
      box(-57,-46,48,13,3,white);
      oval(5,9,38,38,ink,4,white);
      oval(5,9,28,28,gradient(-19,56,'#5eeaff','#392caa'),4);
      oval(5,9,15,15,ink);
      oval(-6,0,7,7,white);
      const snap=max(0,1-abs(k-.43)*8);
      if(snap){light(5,9,167,160,white,snap);shine(5,9,88*snap);}
    });
    if(kind==='paper')local(318,86-23*beat,.22-.17*beat,()=>{
      box(-55,-65,110,134,5,white,6);
      for(let j=0;j<4;j++)line('#787fa4',5,-38,-43+14*j,32-j*5,-43+14*j);
      const stamp=clamp((k-.15)*7,0,1);
      if(stamp)local(0,23,-.5,()=>{
        oval(0,0,33,33,null,6,coral);skull(0,0,coral);
      },stamp+.38*sin(PI*stamp));
    });
    if(kind==='gate')local(195,147-9*beat,-.39+.29*beat,()=>{
      box(-164,-17,328,34,11,white,6);
      for(let x=-144;x<139;x+=48)local(x,0,0,()=>shape('M-16 14L0 -14H22L5 14Z',coral));
    });
    if(kind==='zap')for(const s of [-1,1])local(182+s*156,15+25*sin(23*k+s),s*.21,()=>{
      c.scale(s,1);
      shape('M-3 -84L61 -90L19 -27L57 -30L-25 64L-1 0L-32 1Z',gold,6);
      line(white,5,12,-71,32,-73,0,-28);
    },.68+.21*sin(29*k+s));
    if(kind==='alert')local(299,62,.13*sin(k*15),()=>{
      shape('M-42 -19L47 -56L47 55L-42 19Z',gradient(-46,90,white,'#ffb4a1'),6);
      oval(48,0,21,56,coral,6);oval(50,0,12,39,'#9b2743');
      box(-68,-24,42,49,10,coral,6);
      for(let j=-1;j<=1;j++)line(gold,8,86,j*24,119+9*sin(31*k),j*39);
    });
    if(kind==='bonus')for(let j=0;j<3;j++)local(59+129*j,151-61*beat+12*sin(16*k+j),-.23+j*.35,()=>{
      c.scale(.34+.66*abs(cos(9*k+j)),1);
      oval(0,0,27,31,gold,5);oval(0,0,19,23,'#f19525',3,'#b53820');
      shine(9,-14,14);
    });
  }
  const reactions={
    photo:['СНЯТО!','#7ff6ff','#433aba'],bonus:['МОЁ!','#ffe461','#ae3a25'],
    paper:['В АРХИВ!','#fff5b0','#743fbd'],alert:['АТУ!','#ffde56','#b31049'],
    gate:['СТОП!','#fffaaf','#b91f48'],zap:['ИСКРА!','#6bfaff','#322999'],
    slam:['ХА!','#ffda44','#b21453'],escape:['?!','#72ffec','#4c43b5'],
    panic:['КАК?!','#84ecff','#433aba'],rage:['ГР-Р!','#ffda44','#b21453'],
    glee:['ХА-ХА!','#ffef80','#ac1c55']
  };
  function reaction(k){
    const escaped=!!g.pass;
    const rage=escaped&&(g.streak>=3||g.index>=30&&g.streak>0);
    const kind=escaped?(rage?'rage':!g.tries?'panic':'escape'):g.repeat?'glee':g.reaction;
    const laughing=kind==='slam'||kind==='glee';
    const enter=clamp(k/.11,0,1), leave=clamp((k-.88)/.12,0,1);
    if(!enter||leave===1)return;
    const side=p.x>800?1:-1, punch=sin(enter*PI),beat=sin(k*PI);
    const [label,accent,base]=reactions[kind]||reactions.slam;
    local(side===1?0:1600,463,0,()=>{
      c.scale(side,1);
      c.translate(-622*((1-enter)**3+leave**2)+19*punch,0);
      c.save();
      c.lineJoin='miter';c.miterLimit=4;
      for(const [color,w] of [[ink,30],[white,16],[ink,8]]){
        c.strokeStyle=color;c.lineWidth=w;c.stroke(panelEdge);
      }
      c.clip(panelEdge);
      c.fillStyle=escaped&&!rage||kind==='photo'||kind==='zap'?gradient(-157,320,base,'#3078d8','#13e9cf'):
        gradient(-157,320,base,'#ee3644','#ffa92d');
      c.fillRect(-80,-182,664,390);
      c.fillStyle='#280d532f';c.fill(printDots);
      for(let j=0;j<21;j++)local(162,0,j*.3,()=>{
        shape('M20 0L502 -19L568 8Z',j%3?'#fffbd747':accent);
        c.translate(149+(k*240+j*41)%179,13);
        shape('M0 0L217 -3L69 4Z',white);
      });
      c.restore();
      const shake=rage?8*beat*sin(60*k):kind==='zap'?6*sin(55*k):0;
      const laugh=laughing?abs(sin(k*PI*(g.repeat?5:3)))*beat:0;
      local(256,147,.18,()=>bossTail(k*(rage?25:9)),1.64);
      local(164+18*beat+shake,7-13*beat-(g.repeat?36:19)*laugh,(escaped||kind==='paper'?-.13:.12)+.07*punch-.16*laugh,()=>{
        bossFace(kind==='escape'?'shock':kind,1,laugh,ui.page==='game'?window.sfx.mouth:0,side,k*.94);
        if(rage)bossSteam(k*2);
        else if(kind==='panic'){
          bossSweat(k);
          local(0,0,0,()=>{c.scale(-1,1);bossSweat((k+.32)%1);});
        }else if(escaped)local(-66,-36-32*beat,-.48,()=>{
          shape('M0 -24Q-23 11 0 12Q23 11 0 -24Z','#56eaff',3);
          oval(-4,2,2,4,white);
        });
      },1.65+.13*beat+.16*punch);
      reactionProp(g.repeat?g.reaction:kind,k,beat);
      const clap=106*laugh;
      for(const s of [-1,1])local(179+s*(130-clap),150-s*19+5*sin(k*9)-clap*.63-(rage?45*abs(sin(12*k)):0),-.11+s*(.17-clap*.013),
        ()=>paw(rage||!escaped&&!laughing,sin(13*k+s)),2.1);
      if(g.repeat&&clap>82)shine(174,77,clap-68,gold);
      local(410,-50-13*beat,-.2,()=>{
        c.scale(side,1);
        const size=label.length>4?48:label.length>3?63:84;
        txt(label,1,7,size,ink,171,'center',15);
        txt(label,0,0,size,gradient(-37,66,white,accent,accent),171,'center',8);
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

  // Направление взгляда задаётся в координатах лица. После разминовения с
  // ловушкой герой ещё немного смотрит ей вслед, даже если успел развернуться.
  function heroGlance(missAge) {
    if(missAge<.38)return g.nearMiss.side*p.face*clamp((.38-missAge)/.19,0,1);
    let glance=0;
    for(const o of g.items){
      if(o.hidden)continue;
      if(o.beam&&p.y>o.y+92)continue;
      if(o.type!=='gate'&&o.type!=='beam'&&o.type!=='lift'&&!o.beam&&
        !(o.active&&(o.type==='bot'||o.type==='cat')))continue;
      const dx=o.x-p.x;
      const weight=clamp((320-abs(dx))/149,0,1)*clamp((180-abs(o.y-p.y))/90,0,1);
      if(weight>abs(glance))glance=weight*Math.sign(dx)*p.face;
    }
    return glance;
  }
  // Прикладываем карту только к своему устройству. Движущийся турникет
  // проезжает мимо руки, поэтому ведём кисть за лампой на стойке.
  function heroBadge(card,item) {
    if(!['ПРОПУСК','ШТАТ','КОД','ПРАВА','КЛЮЧ'].includes(item))return;
    const badge={age:t-card.activatedAt,reach:0,tap:0};
    function target(x,y){
      const dx=(x-p.x)*p.face,dy=y-p.y;
      const reach=clamp(min((235-dx)/126,(dx+60)/93,(102-abs(dy+42))/61),0,1);
      if(reach<=badge.reach)return;
      badge.reach=reach;
      badge.x=clamp(dx-17,43,51);
      badge.y=clamp(dy,p.crouch?-43:-67,-22);
      badge.tap=clamp(1-abs(dx-66)/47,0,1)*reach;
    }
    if(g.exit.active&&!g.exit.hidden&&item!=='КОД'&&item!=='КЛЮЧ'){
      const x=g.exit.x+(g.exit.x<800?64:-64),y=g.exit.y-53;
      target(x,y);
      local(x,y,0,()=>{
        box(-13,-19,26,38,5,ink,2,white);
        line(mint,3,-7,-12,7,-12);
        shape('M-6 2Q-4 4 -6 6M-2 -2Q3 4 -2 10M3 -5Q11 4 3 13',null,2.4,white);
      });
    }
    for(const o of g.items){
      if(o.hidden)continue;
      if(item==='ПРОПУСК'&&o.type==='gate')target(o.x+43,o.y-(p.ground?45:114));
      if(item==='КОД'&&o.type==='pad'&&o.label==='СБРОС')target(o.x,o.y-35);
      if(item==='ПРАВА'&&o.type==='prop'&&!o.active&&o.x>card.x)target(o.x,o.y-90);
    }
    return badge;
  }
  function hero() {
    const k=min(1,g.dead/.46);
    const special=k&&(g.deaths===10||g.deaths===50||g.deaths===100)?g.deaths:0;
    const beat=special?(g.reactionProgress()||k):k;
    movement();
    if(k)impact(k);
    const progress=escapeProgress();
    const out=clamp((progress-.77)/.23,0,1)**2;
    if(g.pass){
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
    const lift=special?22:zap?45:paper?115:alert?69:90;
    const spin=special?0:paper?5.4:alert?.4:zap?.26:1.75;
    const flight=special?beat:zap||paper||alert?k:max(0,(k-.22)/.78);
    const live=!k&&!g.pass;
    const card=p.carry&&g.items.find(o=>o.type==='card'&&o.active&&o.hidden);
    const item=card?card.label||'ПРОПУСК':g.index===8?'ЛЕЙКА':'';
    const plane=item==='КОНВЕРТ'&&live&&!!g.wind;
    const badge=card&&heroBadge(card,item);
    const missAge=live&&g.nearMiss?t-g.nearMiss.t:Infinity;
    local(p.x+(zap&&!special?sin(85*t)*k*15:0),p.y-lift*sin(flight*PI),-flight*spin*p.face,()=>{
      if(out>0){
        c.translate((g.exit.x-p.x)*out,-82*out);
        c.scale(1-.8*out,1-.8*out);
        c.globalAlpha=1-out;
      }
      if(g.pass){
        const zoom=1+.38*sin(PI*progress);
        c.scale(zoom,zoom);
      }
      const face=special===50?(p.x<800?1:-1):plane?Math.sign(g.wind):p.face;
      c.scale(face,1);
      if(special){
        const zoom=1+.16*sin(PI*beat);
        c.scale(zoom,zoom);
      }else if(zap&&k>.12&&k<.83){xray(k);return;}
      if(!special&&alert&&k)for(const side of [-1,1])local(0,-84,side*(.8+k),()=>{
        shape('M0 -46Q-22 -83 0 -86Q22 -83 0 -46Z','#4cbaff',4);
        oval(-3,-74,3,6,white);
      });
      if(k&&!special&&!alert&&!paper&&!zap){
        const squash=sin(min(1,k/.27)*PI);
        c.scale(1+.73*squash,1-.67*squash);
      }
      window.drawHero(c,{...p,face,item,pickup,dead:beat,special,win:!!g.pass,air:!p.ground,time:t,theme:g.theme,wind:g.wind,
        carry:item==='КОНВЕРТ'?plane:p.carry,drawHeld:plane?()=>card.drawHeld(c,art):null,
        badge:live&&badge,missAge,glance:live?heroGlance(missAge):0,
        celebration:g.index%4,progress});
    });
    if(!g.playing && g.index===0 && !g.pass && !g.dead) {
      local(p.x,p.y-189+5*sin(t*4),-.07,()=>{
        shape('M-48 -25H48V19H11L-1 35L-11 19H-48Z',gold,4);
        txt('ТЫ',0,-2,26);
      });
    }
  }
  function escapeProgress(){
    return g.pass?(g.reactionProgress()||min(1,g.pass/.48)):0;
  }

  const sceneFX=window.makeSceneFX(c,art,ui);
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
    local(title?291:5,title?846+rise:43-rise,0,()=>{
      c.globalAlpha=fade;
      const sticker='M11 -38H448L430 37H10Z';
      shape(sticker,ink,6,white);
      shape(sticker,null,3,tint);
      shape('M290 -37H446L430 35H245Z','#ffffff10');
      shape('M14 -37H91L70 36H11Z',tint);
      window.drawBadge(c,art,item.icon,45,0,69+12*pop);
      txt(heading,94,-15,19,tint,327,'left');
      txt(item.title,94,13,27,white,324,'left');
      if(pop>0)shine(74,-22,pop*16);
    });
  }
  return function render(){
    g=ui.menu?.movie?.state||game;p=g.p;
    t=g.clock;
    const pixels=Math.round(viewWidth*window.devicePixelRatio);
    const width=pixels<=1280?1280:pixels<=1600?1600:1920;
    if(canvas.width!==width){
      canvas.width=width;
      canvas.height=width*9/16;
    }
    const scale=width/1600;
    c.setTransform(scale,0,0,scale,0,0);
    c.lineJoin=c.lineCap='round';
    if(ui.menu&&!ui.menu.movie&&ui.page!=='game'&&ui.page!=='pause'){
      drawMenu();
      if(ui.page==='audit')sceneFX.transition(g);
      notice();
      return;
    }
    if(last!==g.index||bg.width!==width) {
      last=g.index; bg.width=width; bg.height=canvas.height;
      bc.setTransform(scale,0,0,scale,0,0); paintOffice=window.drawOffice(bc,g.theme,g.index);
    }
    c.save();
    if(ui.shake!==false && (g.dead || g.flash)) {
      const m=g.dead?max(0,1-g.dead*4)*10:g.flash*40;
      // Дополнительный вылет по краям не даёт при тряске остаться полоскам прошлого кадра.
      c.translate((sin(125*t)-1)*m,(cos(119*t)-1)*m);
      c.scale(1+m/800,1+m/390);
    }
    const closeUp=ui.shake===false?0:g.reactionProgress();
    if(g.theme===5){
      let grip;
      paintOffice(c,t,p.x,()=>{grip=supervisor(closeUp);});
      grip?.();
    }else{
      paintOffice(c,t,p.x);
      supervisor(closeUp);
    }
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
    if(g.pass||g.dead)confetti();
    for(const event of g.debrisEvents)sceneFX.collision(event,t);
    hero();
    for(const o of g.items)if(o.front)obj(o);
    if(!g.pass&&!g.dead)confetti();
    c.restore();
    if(closeUp)reaction(closeUp);
    controls();
    if(ui.page==='game')sceneFX.transition(g);
    const streak=g.streak&&!g.won&&ui.page==='game';
    if(g.advice&&(ui.page==='game'||ui.page==='replay')&&(!g.items.some(o=>o.type==='hint'&&!o.hidden)||g.dead)){
      const left=streak?295:32,right=1568;
      bubble((left+right)/2,168,g.messageTime>0?g.message:g.line,g.messageTime>0&&g.roast,min(1218,right-left-134));
    }
    if(streak){
      const pulse=g.pass?sin(PI*escapeProgress()):0;
      local(144,148,-.045,()=>{
        shape('M-110 -22H123L107 35H-125Z',shadow,5);
        shape('M-114 -29H119L103 27H-129Z',g.streak>=3?gold:mint,9,white);
        shape('M-114 -29H119L103 27H-129Z',null,4);
        local(-92,-1,.12,bolt);
        txt('СЕРИЯ',-19,0,25,ink,96);
        box(39,-21,60,40,9,ink);
        txt('×'+g.streak,69,-1,25,white,53);
      },1+.07*pulse);
    }
    if(g.dead)boom(p.x,p.y);
    if(ui.page==='game'||ui.page==='replay')sceneFX.nearMiss(g);
    hud();
    if(ui.menu&&ui.page!=='game')drawMenu();
    notice();
  };
};
