// Все координаты интерфейса заданы на том же холсте, что и игра.
window.makeMenuArt=function(c,g,ui,h) {
  'use strict';
  const m=ui.menu;
  const {local,box,oval,line,shape,txt,shine,light,gradient,sheen,cat,skull,ink,gold,white,coral,mint,keycap:controlKey}=h;
  const {max,min,sin,cos,PI}=Math;
  const cream='#fff4d9',orange='#ff952c',shadow='#090922',slate='#414269',lav='#bdbfee';
  const cover=document.getElementById('cover');
  const places=new Image();
  const coffeeBreak=new Image();
  places.decoding=coffeeBreak.decoding='async';
  const sky='#72dbff';
  let t=0, lastFocus='', focusAt=0;
  const switches=new Map();
  const two=n=>String(n).padStart(2,'0');
  const clockLabel=()=>two(Math.floor(g.total/60))+':'+two(Math.floor(g.total)%60);
  const drawStory=window.makeStoryArt(c,g,ui,h,{clockLabel,alarm,halftone,pic});
  const clamp=x=>max(0,min(1,x));
  // Полутоновая печать в заголовках и на кнопках. Одна форма на все экраны.
  const dots=new Path2D();
  for(let j=0;j<7;j++)for(let i=0;i<13;i++){
    const x=i*14+j%2*7,y=j*14;
    dots.moveTo(x+4-i*.3,y);
    dots.arc(x,y,4-i*.3,0,2*PI);
  }
  function halftone(x,y,side,color,z=1){
    local(x,y,0,()=>{
      c.scale(side,1);
      c.fillStyle=color;c.fill(dots);
    },z);
  }
  const comics=window.makeComics(c,ui,h,halftone);
  function sparkle(x,y,z){
    if(z<.02)return;
    local(x,y,.23+.68*z,()=>{
      light(0,0,37,37,'#ffde71',.78);
      shine(0,0,34,white);
      local(0,0,.785,()=>shine(0,0,15,cream));
    },z);
  }
  function streaks(x,y,k,color){
    if(k<=0||k>=1)return;
    local(x,y,0,()=>{
      c.globalAlpha*=sin(k*PI);
      for(let i=0;i<13;i++)local(0,0,i*2*PI/13,()=>{
        local(67+k*178,0,0,()=>shape('M0 0L42 -5L92 0L42 5Z',color,2),1+i%3*.38);
      });
    });
  }
  function pic(x,y,f,pose={}){
    local(x,y,0,()=>window.drawHero(c,{time:t,run:0,vy:0,dead:0,...pose}),f);
  }
  function alarm(x,y,z,fast=false){
    const ring=!fast&&ui.shake?max(0,1-(t+.8)%4.6*2.7):0;
    local(x,y,-.19+.04*sin(t*4)+ring*.12*sin(t*67),()=>{
      line(ink,10,-16,18,-22,27);line(ink,10,16,18,22,27);
      line(white,5,-16,18,-22,27);line(white,5,16,18,22,27);
      shape('M-34 -15Q-28 -44 -7 -28Z M34 -15Q28 -44 7 -28Z',coral,3.8);
      shape('M-30 -24L-26 -28M13 -29L19 -30',null,2.4,'#ffafa2');
      oval(0,0,26,26,white,7);oval(0,0,24,24,white,4,coral);
      shape('M-21 -5Q0 -29 21 -5Q11 -34 -13 -18Z','#e7e5fd');
      for(let j=0;j<12;j++)local(0,0,j*PI/6,()=>line(ink,2,0,-18,0,-16));
      local(0,0,fast?21*t:0,()=>line(ink,3.6,0,-15,0,0,0,10));
      local(0,0,(fast?t*33:Math.floor(t)*PI/30),()=>line(coral,1.5,0,-16,0,4));
      oval(0,0,3.5,3.5,coral,1);
      if(!fast){
        local(0,0,0,()=>shape('M24 -34L31 -45M35 -27L46 -33M38 -18L50 -17',null,3,gold),1+.12*ring);
      }
    },z);
  }
  function icon(id,x,y,clr,f=1){
    local(x,y,0,()=>{
      switch(id){
        case 'credits':
          box(-21,-14,42,32,5,white,3.8,clr);
          box(-7,-20,14,9,3,gold,3,ink);
          oval(-9,-2,5,5,ink);
          shape('M-17 11Q-16 3 -9 3Q-2 3 -1 11Z',ink);
          for(const y of [-2,6])line(ink,3,4,y,14,y);
          break;
        case 'story':
          shape('M0 -12Q-10 -19 -20 -15V12Q-9 10 0 16Q9 10 20 12V-15Q10 -19 0 -12Z',white,3.8,clr);
          line(clr,3,0,-12,0,14);
          for(const d of [-1,1])for(const y of [-7,1])line(clr,2,d*6,y,d*14,y-2);
          break;
        case 'title':
          window.drawBadge(c,h,'home',0,0,54);break;
        case 'exit':
          box(-21,-22,35,45,4,'#598fdb',7,white);
          box(-21,-22,35,45,4,'#6795e0',3);
          box(-17,-18,27,40,2,'#26284c',3);
          shape('M-16 -17L1 -12V19L-16 23Z',gradient(-17,41,'#ffd663','#f7782e'),3);
          oval(-4,5,2.1,2.1,ink);
          shape('M5 -4H14V-12L29 1L14 14V6H5Z',mint,6,white);
          shape('M5 -4H14V-12L29 1L14 14V6H5Z',mint,3);break;
        case 'help':
          local(0,0,-.17,()=>{
            const book='M-14 -22H14Q18 -22 18 -18V21H-14Q-21 21 -21 14V-15Q-21 -22 -14 -22Z';
            shape(book,ink,8,white);
            shape(book,gradient(-22,43,'#ffb35a','#e63758',coral),3);
            line('#ffcd8b',3,-15,-17,-15,9);
            box(-18,10,37,11,5,cream,3);
            line('#9a7498',2,-10,15,12,15);
            txt('?',1,-4,30,white,23,'center',3,ink);
          });break;
        case 'settings':
          local(0,0,-.19,()=>{
            const gear='M-6 -24H6L7 -18L12 -16L18 -19L24 -10L19 -5V4L24 9L18 18L11 15L6 18L5 24H-6L-7 18L-12 15L-18 18L-24 9L-19 4V-5L-24 -10L-18 -19L-12 -16L-7 -18Z';
            shape(gear,ink,8,white);
            shape(gear,gradient(-25,49,'#c7ffff','#3682e1',sky),3);
            oval(0,0,12,12,'#396fb4',2.4);
            oval(0,0,8,8,slate,3,white);
            shape('M-15 -6Q-11 -15 -3 -15',null,3,white);
          });break;
        case 'awards':case 'boss':case 'egg':
          window.drawBadge(c,h,id==='awards'?'trophy':id,0,0,57);break;
        case 'levels':
          shape('M-24 -14L-9 -21L7 -14L23 -21V14L7 21L-9 14L-24 21Z',cream,8,white);
          shape('M-24 -14L-9 -21L7 -14L23 -21V14L7 21L-9 14L-24 21Z','#8df4bf',3);
          shape('M-9 -19L7 -13V19L-9 13Z','#49b1c8');
          shape('M-19 10L-10 -2L-3 7L11 -5',null,3);
          oval(-18,9,4,4,gold,2);
          shape('M10 5C2 -3 -2 -8 0 -16C4 -29 25 -24 21 -10Q18 -1 10 5Z',coral,3);
          oval(10,-12,4,4,white,1.8);
          break;
        case 'lock':
          shape('M-10 -2V-9A10 10 0 0 1 10 -9V-2',null,5,clr);
          box(-16,-5,32,24,5,clr);
          oval(0,5,3.8,3.8,white);
          line(white,4,0,6,0,12);
          break;
        case 'records':
          shape('M-23 -19H-7L0 -13H20V-7H26L21 18H-23Z',gold,8,white);
          shape('M-23 -19H-7L0 -13H20V17H-23Z',orange,3);
          local(-2,0,-.14,()=>{
            box(-14,-16,32,28,2,white,2.8);
            line('#8389bf',2,-8,-10,12,-10);
          });
          shape('M-22 18L-17 -5H26L21 18Z',gradient(-5,25,'#fff59c','#ff9623',gold),3);
          box(-9,2,22,8,2,white,2);break;
        case 'shake':
          box(-19,-14,38,27,4,'#8bdffa',3);
          line(ink,3,-10,20,10,20);line(ink,4,0,14,0,20);
          shape('M-23 -12L-29 -6L-24 0L-29 6L-23 11M23 -12L29 -6L24 0L29 6L23 11',null,3,orange);
          shine(7,-4,9);break;
        case 'music':
          shape('M-11 13V-14L17 -21V8H12V-9L-6 -4V13Z',sky,3);
          oval(-13,13,9,7,'#a894ff',3);oval(10,9,9,7,'#a894ff',3);break;
        case 'volume':
          shape('M-24 -8H-16L-3 -18V18L-16 8H-24Z',gold,3);
          shape('M4 -7Q13 0 4 7 M10 -14Q25 0 10 14 M17 -20Q38 0 17 20',null,4,ink);break;
        case 'timer':alarm(-2,2,.63);break;
        case 'immortal':skull(0,0,coral);break;
        case 'coffee':
          shape('M11 -12Q28 -16 25 -3Q23 6 13 5',null,8,ink);
          shape('M11 -12Q28 -16 25 -3Q23 6 13 5',null,3,white);
          shape('M-21 -13H16Q15 12 3 14H-9Q-19 12 -21 -13Z',white,3);
          oval(-2,-13,19,6,'#7d433c',3);
          line(ink,4,-21,18,17,18);break;
        case 'reset':case 'fresh':
          oval(0,0,23,23,orange,7,white);oval(0,0,23,23,orange,3);
          shape('M13 1A13 13 0 1 1 8 -11L11 -7 M11 -15V-7H3',null,5,ink);break;
        case 'pause':
          box(-13,-16,10,32,2,ink);box(3,-16,10,32,2,ink);break;
        case 'play':case 'resume':case 'escape':
          shape('M-12 -20L19 0L-12 20Z',clr,5,clr); break;
        case 'back':case 'backForm':case 'prev':
          shape('M16 0H-15L-2 -13 M-15 0L-2 13',null,5,clr);break;
        case 'next':
          shape('M-16 0H15L2 -13 M15 0L2 13',null,5,clr);break;
        case 'check':case 'sign':case 'press':
          shape('M-15 1L-5 12L17 -12',null,7,clr);break;
      }
    },f);
  }
  function counter(){
    const kick=m.hit&&m.hit.age<.43?sin(PI*m.hit.age/.43):0;
    h.deathCounter(1444,50,kick);
  }
  function logo(){
    local(313,m.page==='intro'?274:198,-.074,()=>{
      c.transform(1,0,-.08,1,0,0);
      const word=(s,x,y,size,fill,w,bottom)=>{
        txt(s,x+1,y+13,size,shadow,w,'center',20,shadow);
        txt(s,x,y+7,size,bottom,w,'center',16,shadow);
        txt(s,x,y+8,size,bottom,w);
        txt(s,x,y,size,fill,w,'center',5,shadow);
      };
      word('УЙТИ В',-53,-76,99,gradient(-117,73,'#ffffff','#dbddff',white),385,'#908bdb');
      word('18:00',-3,55,164,gradient(-5,114,'#fff78a','#ffad25','#ffe32e'),520,'#ea521e');
      alarm(202,-82,1.56);
      sparkle(-246,8,.55+.25*sin(t*3));
      sparkle(250,109,.42+.25*cos(t*3));
    });
  }
  // Неподвижная часть обложки кэшируется, чтобы не строить растр точек каждый кадр.
  const backdrop=document.createElement('canvas');
  const artArea=new Path2D('M707 0L669 141L702 111L623 356L666 324L583 586L618 559L525 900H1600V0Z');
  const lenses=new Path2D('M898 443Q967 410 982 420Q993 429 1001 474Q941 489 932 495Q907 493 898 443Z M1050 408Q1086 391 1145 389L1155 452L1075 463Q1057 445 1050 408Z');
  let ready=false;
  function buildBackdrop(){
    backdrop.width=c.canvas.width;backdrop.height=c.canvas.height;
    const b=backdrop.getContext('2d');
    b.scale(backdrop.width/1600,backdrop.width/1600);
    b.fillStyle='#242348';b.fillRect(0,0,1600,900);
    // После ошибки тоже кэшируем фон, чтобы не строить растр каждый кадр.
    ready=cover.complete;
    if(ready&&cover.naturalWidth)b.drawImage(cover,520,0,1080,900);
    const edge=new Path2D('M0 0H694L649 174L682 145L599 387L644 356L561 615L596 591L511 900H0Z');
    b.lineJoin='miter';b.miterLimit=4;b.strokeStyle=shadow;b.lineWidth=28;b.stroke(edge);
    const bolt=b.createLinearGradient(0,0,0,900);
    bolt.addColorStop(0,'#ff922e');bolt.addColorStop(.44,'#ffeb5d');bolt.addColorStop(1,'#ff9027');
    b.strokeStyle=bolt;b.lineWidth=19;b.stroke(edge);
    b.strokeStyle='#fff9b4';b.lineWidth=7;b.stroke(edge);
    const gr=b.createRadialGradient(283,208,40,283,208,674);
    gr.addColorStop(0,'#5c56b7');gr.addColorStop(.55,'#312c62');gr.addColorStop(1,'#141333');
    b.fillStyle=gr;b.fill(edge);
    b.clip(edge);
    for(let i=-1;i<20;i++){
      const a=i*.34;
      b.beginPath();b.moveTo(283,208);
      b.lineTo(283+1150*cos(a),208+1150*sin(a));
      b.lineTo(283+1150*cos(a+.12),208+1150*sin(a+.12));
      b.fillStyle='#a7a5ff1a';b.fill();
    }
    b.fillStyle='#9695ec26';
    for(let j=0;j<61;j++){
      for(let i=0;i<48;i++){
        const x=i*15+(j%2)*7.5,y=j*15;
        const size=max(0,(Math.abs(x-300)+Math.abs(y-366)*.21-175)/47);
        if(size<.3) continue;
        b.beginPath();b.arc(x,y,size,0,2*PI);b.fill();
      }
    }
  }
  function backdropArt(){
    if(!ready||backdrop.width!==c.canvas.width)buildBackdrop();
    c.drawImage(backdrop,0,0,1600,900);
  }
  // Веки на обложке наклонены в разные стороны. Узкие зрачки кота
  // скользят вдоль нижней границы, не заходя на чёрный контур.
  const eyes=new Path2D('M876 88Q900 94 969 124Q965 131 949 132Q925 134 898 130Q878 113 876 88Z M1047 109Q1088 66 1113 50Q1123 75 1112 93C1074 111 1060 117 1047 109Z');
  const boss={x:0,y:1}, runner={x:0,y:-1};
  let lastLook=0, nose=false, winkAt=-1;
  function glance(){
    const target=ui.titleAim||m.buttons.find(b=>b.id===m.focus);
    const idle=t-(ui.titleAim?.at??focusAt);
    const watching=target&&(idle<2.8||idle%6.4<1.3);
    const ease=1-Math.exp(-19*(t-lastLook));
    lastLook=t;
    function track(look,x,y,restY){
      const dx=watching?target.x-x:0, dy=watching?target.y-y:0;
      const d=Math.hypot(dx,dy,110);
      look.x+=(dx/d-look.x)*ease;
      look.y+=((watching?dy/d:restY)-look.y)*ease;
    }
    track(boss,1005,102,1);
    track(runner,1034,439,-1);
    const tickle=ui.titleAim&&idle<1&&Math.hypot(target.x-1012,(target.y-124)*1.5)<25;
    if(tickle&&!nose&&t-winkAt>.6)winkAt=t;
    nose=tickle;
    const wink=clamp((t-winkAt)/.46);
    function pupil(x,y,catEye){
      local(x,y,-.19,()=>{
        oval(0,0,5.7,catEye?11:7,'#090815',1.25,'#ffffffaa');
        oval(-1.5,catEye?-4:-2.6,1.35,1.55,white);
      });
    }
    c.save();
    c.fillStyle=gradient(57,75,'#ffde76','#ffeb94','#ffe785');
    c.fill(eyes);c.clip(eyes);
    c.strokeStyle='#fff9b8';c.lineWidth=1.8;c.stroke(eyes);
    shape('M875 97Q904 95 969 126V80H875Z M1046 113Q1091 69 1116 56V46H1046Z','#fbaa6b');
    const inward=15*(1-Math.abs(boss.x));
    const left=930+23*boss.x+inward, right=1085+21*boss.x-inward;
    pupil(left,119+7*boss.y,true);
    pupil(right,91+7*boss.y-.4*(right-1085),true);
    if(wink<1)local(0,-54*(1-min(1,5*wink,3*(1-wink))),0,()=>{
      shape('M863 69H976V129Q930 147 863 123Z',gradient(90,45,'#ff7605','#f15b04'),3,ink);
      shape('M888 116Q907 104 949 125Q909 113 888 121Z','#371025');
    });
    c.restore();
    if(wink<1)sparkle(875,92,.94*sin(wink*PI));
    oval(999.5,447.4,8.5,9.5,'#fce5dc');
    oval(1069,431,8.5,9.5,'#fce4da');
    const shift=9*(1-Math.abs(runner.x));
    pupil(975+22*runner.x+shift,447+16*runner.y,false);
    pupil(1092+22*runner.x-shift,430+16*runner.y,false);
  }
  function title(){
    backdropArt();
    if(!cover.naturalWidth){logo();return;}
    c.save();c.clip(artArea);
    if(ready)glance();
    // Акценты лежат на рисунке обложки — когти, оправа очков и мониторы.
    const beat=t%5;
    if(beat>2.42&&beat<3.36){
      c.save();c.clip(lenses);
      local(1255-(beat-2.42)*510,442,0,()=>{
        shape('M-28 68L38 -68H78L12 68Z M28 68L94 -68H107L41 68Z','#ffffff9a');
      });
      c.restore();
    }
    for(const [i,[x,y]] of [[1195,251],[1310,215],[1409,298],[1457,385],[1154,381],[890,437]].entries()){
      const start=i<4?i*.18:2.6+(i-4)*.23;
      sparkle(x,y,sin(PI*clamp((beat-start)/.47)));
    }
    c.save();c.globalCompositeOperation='screen';
    for(const [x,y] of [[1350,382],[1574,421],[1370,618]])
      light(x,y,97,97,'#55fcff',.23+.16*sin(t*2+x));
    c.restore();
    // Обрезки бумаги подхвачены воздушным потоком у краёв кадра.
    for(let i=0;i<8;i++){
      const n=(t*.37+i*.387)%1, side=i%2?-1:1;
      const x=1040+side*(308+271*n),y=460+(i%4-1.6)*119+n*(i<4?343:-376);
      local(x,y,i*2+t*1.7,()=>{
        c.globalAlpha=sin(n*PI)*.82;
        c.scale(1,.69+.38*cos(t*5+i));
        shape('M-19 -9Q-4 -1 18 -13L13 5Q-4 17 -17 9Z',i%3?white:gold,2.2);
        shape('M-16 7L-10 -4L-3 -4L-8 9Z','#796da34d');
      },.45+n*.82);
    }
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const k=(i*.355+t*.97)%1;
      const a=side*(.58+i*.12), d=328+220*k;
      local(1054-sin(a)*d,472+cos(a)*d,a,()=>{
        c.globalAlpha=.66*sin(k*PI);
        c.scale(i%2?.54:1,.54+i*.18);
        shape('M0 0L2 75Q0 104 -2 75Z',white);
      });
    }
    c.restore();
    logo();
  }
  // Все кнопки при нажатии опускаются до жёсткой тени. Активная область остаётся на месте.
  function keycap(w,h,style,focus,down){
    const x=-w/2,y=-h/2;
    const dark=style==='secondary'||style==='record',primary=style==='primary';
    const hot=primary||focus&&!dark;
    const onDark=m.page==='title'||m.page==='replay'||style==='pause';
    const depth=down?2:primary?9:6,r=min(15,h*.2);
    const side=hot?'#de6a25':dark?'#30245e':'#8884af';
    const fill=hot?gradient(y,h,focus?'#fff69c':'#fff082','#ffac21',gold):dark?
      (focus?gradient(y,h,'#8070ce','#433776','#5e52a4'):gradient(y,h,'#5b548d','#2b294d','#41396d')):
      gradient(y,h,'#ffffff','#d5d3f0','#f5f4ff');
    if(focus||onDark&&primary){
      box(x-5,y-5,w+10,h+10+depth,r+4,ink,5,onDark&&!dark?white:focus&&dark?gold:orange);
    }
    box(x+1,y+depth+3,w,h,r,shadow,5,shadow);
    box(x,y+depth,w,h,r,side,5);
    box(x,y,w,h,r,fill,5);
    c.save();c.clip();
    const tint=dark?'#aaa8ff2b':hot?'#ed692d43':'#8780b42a';
    if(w>150)halftone(w/2-9,y+10,-1,tint,(h-18)/84);
    if(dark||primary){
      shape('M-16 -60H10L-46 60H-72Z M23 -60H34L-22 60H-33Z',dark?'#dfdbff0c':'#fffff224');
      line(dark?'#211a473b':'#d56d2333',6,x+6,-y-5,-x-6,-y-5);
    }
    line(hot?'#fffbd1':dark?'#b8b8ff8a':'#ffffff',primary?5:3,x+12,y+7,-x-12,y+7);
    c.restore();
    if(primary&&focus&&ui.shake)sheen(x+4,y+4,w-8,h-8,r-3,(t-focusAt)*.31);
  }
  function breakCard(b,focus){
    const w=b.w,h=b.h,x=-w/2,y=-h/2;
    box(x+3,y+8,w,h,16,shadow,5);
    box(x,y,w,h,16,white,5,focus?orange:ink);
    box(x+8,y+8,w-16,h-16,9,cream,4);
    c.save();c.clip();
    if(coffeeBreak.naturalWidth){
      c.drawImage(coffeeBreak,x+8,y+7,w-16,w-16);
      if(ui.shake){
        sparkle(-36,13,.64*max(0,sin(t*2.7)));
        sparkle(114,-132,.41*max(0,sin(t*2.7+2)));
        sparkle(29,55,.31*max(0,cos(t*3)));
      }
    }else{
      halftone(-200,-186,1,'#ed974c65',1.8);
      local(69,-91,.1,()=>cat(true),1.6);
      pic(-68,142,2);
      local(76,144,0,()=>window.drawProp(c,'mug',t,false),2);
    }
    c.restore();
    box(x+8,y+8,w-16,h-16,9,null,4);
    local(0,h/2-24,-.035,()=>{
      const ribbon='M-214 -32H219L208 1L220 32H-218L-205 -1Z';
      local(2,6,0,()=>shape(ribbon,ink,5));
      shape(ribbon,gradient(-32,64,'#fffaae','#ffac1f',gold),5);
      icon('coffee',-165,0,ink,.88);
      txt(b.label,25,0,28,ink,307);
      if(focus)shine(190,-27,20);
    });
  }
  function button(b){
    const {w,h,id,label,look}=b;
    if(look==='tab'){
      const {x,y,number:i}=b,active=m.tab===i,over=m.focus===id,pressed=m.pressed===id;
      const tint=[gold,'#ff987e',mint][i],n=g.awards.total(i);
      local(x,y+(pressed?3:over?-3:0),0,()=>{
        const tab='M-219 29L-209 -17Q-206 -30 -191 -30H191Q206 -30 209 -17L219 29Z';
        if(over)shape(tab,white,11,orange);
        local(2,pressed?2:6,0,()=>shape(tab,ink,4));
        shape(tab,active?tint:over?'#fff5b4':gradient(-30,60,white,'#dddff1'),4.5);
        line('#ffffffbb',4,-190,-24,190,-24);
        halftone(-200,-16,1,'#3517372b',.45);
        if(active)line('#8c224e38',7,-211,23,211,23);
        oval(-177,2,27,27,white,2.5);
        icon(['awards','boss','egg'][i],-177,0,ink,.94);
        txt(label,-24,1,29,ink,w-196);
        box(105,-19,94,40,9,active?ink:slate);
        txt(n+' / '+g.awards.groups[i].length,152,1,23,active?tint:white,84);
      });
      return;
    }
    if(look==='film'||look==='tile')return;
    const focus=m.focus===id&&!b.locked;
    if(m.page==='levels'&&m.folder!==null&&(look==='room'||look==='exam')){
      const {x,y,number,locked}=b,exam=look==='exam';
      const done=g.awards.completed(number,exam);
      const tint=focus?gold:locked?'#d9d4e5':done?mint:exam?sky:white;
      controlKey(x,y,w,h,tint,m.pressed===id,()=>{
        const col=locked?'#68647c':ink;
        box(-w/2+12,-26,89,52,10,col);
        txt(two(number)+(exam?'+':''),-w/2+56,1,32,white,72);
        txt(label,-w/2+124,1,36,col,w-235,'left');
        if(done){
          oval(w/2-79,0,20,20,mint,3);
          icon('check',w/2-79,0,ink,.74);
        }
        icon(locked?'lock':'play',w/2-36,0,col,locked?.93:.69);
      });
      return;
    }
    if(m.page==='levels'&&m.folder===null&&look!=='book'){
      const {x,y,number,locked}=b,exam=look==='exam',back=look==='return',muted='#64617a';
      const current=!locked&&m.started&&!g.won&&id===(m.audit?'exam'+g.index:'room'+(g.index+1));
      const complete=!back&&g.awards.completed(number,exam);
      const marked=focus||current,pressed=m.pressed===id;
      local(x,y+(pressed?1:0),0,()=>{
        if(exam||back){
          box(-w/2,-19,w,37,[0,0,10,10],back?'#99dbff':locked?'#d6d5e5':ink,3);
          for(let j=0;j<3;j++)line(back?'#66b4eb':'#ffffff21',5,144+j*12,12,156+j*12,-12);
        }else if(complete)box(-w/2+5,-17,w-10,34,4,'#56e7ae42');
        if(marked){
          const half=w/2-(pressed?5:0);
          if(focus&&!pressed)box(-half+1,-16,half*2,36,9,ink);
          box(-half,-18,half*2,35,8,focus?gold:'#a9f6fc',3.5);
          line('#ffffff99',3,-half+12,-13,half-12,-13);
        }
        if(back){
          icon('back',-66,0,ink,.74);
          txt(label,13,0,24,ink);
          return;
        }
        const ticket=marked||exam;
        if(ticket)box(-w/2+6,-14,54,28,5,current?'#056660':focus?ink:locked?'#77758d':'#9bdfff');
        txt(two(number)+(exam?'+':''),-w/2+33,0,22,ticket?(marked||locked?white:ink):complete?'#056660':muted,50);
        const extra=complete&&(marked||locked);
        txt(label,-w/2+73,0,24,locked?muted:exam&&!marked?white:ink,w-(extra?149:117),'left');
        if(complete){
          const px=w/2-(extra?53:21);
          oval(px,0,12,12,mint,2.7,ink);
          icon('check',px,0,ink,.45);
        }
        if(locked)icon('lock',w/2-21,0,muted,.57);
        else if(marked)icon('play',w/2-21+(focus&&ui.shake?2*sin(7*t):0),0,ink,.51);
      });
      return;
    }
    const down=m.pressed===id;
    const pulse=focus&&ui.shake?sin(PI*clamp((t-focusAt)/.19)):0;
    const rise=down?-5:focus?2+3*pulse:0;
    local(b.x,b.y-rise,0,()=>{
      if(look==='book'){
        controlKey(0,0,w,h,focus?mint:white,down,()=>{
          icon(id,-78,0,ink,.81);
          txt(label,23,0,28,ink,w-68);
        });
        return;
      }
      if(look==='coffee'){
        breakCard(b,focus);
        return;
      }
      if(look==='link'){
        const title=m.page==='title',x=-w/2;
        if(!title||focus){
          box(x,-19,w,40,9,focus?gold:'#e9e1d5',focus?3:2,focus?ink:'#cabca4');
        }
        if(title){
          if(id==='story'||id==='credits')icon(id,x+23,0,focus?ink:gold,.77);
          txt(label,0,0,25,focus?ink:lav,w-15);
          if(!focus)line(lav,2,-50,18,50,18);
        }else{
          icon(id,x+23,0,ink,.61);
          txt(label,18,0,23,ink,w-47);
        }
        return;
      }
      if(look==='switch'||look==='checkbox'){
        const check=look==='checkbox';
        const on=check?m.checked:ui[id]||id==='immortal'&&m.hit?.kind==='shock'&&m.hit.age<.5;
        box(-w/2,4-h/2,w,h,13,'#9891b6',3);
        box(-w/2,-h/2,w,h,13,focus?'#ffeb99':gradient(-h/2,h,'#ffffff','#e6e5fa'),focus?5:3,ink);
        line('#ffffffcc',3,-w/2+15,-h/2+6,w/2-15,-h/2+6);
        if(check){
          box(-w/2+21,-23,46,46,7,on?coral:white,4);
          if(on)icon('check',-w/2+44,0,white,.82);
          txt(label,-w/2+94,0,33,ink,w-121,'left');
        }else{
          icon(id,-w/2+47,0,ink,.94);
          txt(label,-w/2+92,0,31,ink,w-255,'left');
          const value=Number(!!on), old=switches.get(id);
          if(!old||old.value!==value)switches.set(id,{from:old?.value??value,value,start:t});
          const sw=switches.get(id);
          const amount=value+(sw.from-value)*(1-clamp((t-sw.start)/.14))**3;
          const knob=w/2-102+52*amount;
          box(w/2-127,-23,102,46,24,on?mint:'#abaaca',4);
          line('#ffffff77',4,w/2-107,-15,w/2-45,-15);
          if(on)icon('check',w/2-101,0,ink,.52);
          else line(ink,4,w/2-62,0,w/2-47,0);
          oval(knob,2,17,17,'#8987ae',4);
          oval(knob,-2,17,17,white,3);
        }
        return;
      }
      const main=look==='primary', small=look==='small', second=look==='secondary', record=look==='record';
      const x=-w/2,y=-h/2;
      keycap(w,h,id==='pause'?'pause':look,focus,down);
      if(look==='player'){
        if(id==='trackPlay')icon(m.musicPlaying?'pause':'play',0,0,ink,.93);
        else local(0,0,0,()=>{
          if(id==='trackPrev')c.scale(-1,1);
          shape('M-16 -15L7 0L-16 15Z',ink,4);
          line(ink,7,14,-16,14,16);
        });
      }else if(small){
        if(id==='prev'||id==='next')icon(id,0,0,ink);
        else if(m.movie){
          const a=m.movie;
          const s=id==='speed'?(a.slow?'× 0,5':'× 1'):id==='toggle'?(a.done?'Ещё раз':a.paused?'Смотреть':'Пауза'):label;
          if(id==='files')icon('records',x+41,0,ink,.84);
          txt(s,id==='files'?19:0,0,28,ink,w-(id==='files'?78:24));
        }else txt(label,0,-1,37);
      }else if(second){
        line('#aaa9f04d',2,x+88,y+14,x+88,-y-14);
        local(x+46,0,.1*pulse,()=>icon(id,0,0,white,1+.12*pulse));
        txt(label,x+107,0,33,white,w-155,'left',3,ink);
        shapeChevron(w/2-29,focus);
      }else if(id==='levels'||id==='awards'||id==='records'){
        const shortcut=!ui.touch&&id!=='records';
        icon(id,x+41,0,record?gold:ink,.95+.12*pulse);
        txt(label,shortcut?6:28,0,record?29:27,record?white:ink,w-(shortcut?139:90),'center',record?3:0);
        if(shortcut){
          box(w/2-55,-16,38,38,7,ink,2);
          box(w/2-55,-20,38,38,7,record?'#c2bbf5':slate,3);
          txt(id==='levels'?'L':'B',w/2-36,0,24,record?ink:white);
        }
      }else if(id==='listen'){
        const playing=window.sfx.speaking;
        if(playing)box(x+28,-11,22,22,3,ink);
        else icon('play',x+39,0,ink,.62);
        txt(m.previewMuted?'Включить и слушать':playing?'Остановить кота':label,19,0,30,ink,w-82);
      }else if(look==='back'){
        const arrow=id==='back'&&m.page!=='story'||id==='backForm'||id==='title';
        if(arrow||id==='pause')icon(arrow?'back':id,max(-94,x+31),0,ink,.77);
        const offset=arrow||id==='pause'?19:0;
        txt(label,offset,0,28,ink,offset?w-62:w-29);
      }else if(main){
        const big=m.page==='title',play=big||id==='resume';
        if(play){
          local(x+55,0,.11*pulse,()=>{
            shape('M-16 -23L22 0L-16 23Z',white,6);
            shape('M-9 -11L8 0L-9 11Z',orange);
          },big?1:.84);
        }
        if(big&&id==='resume'){
          const stage=m.audit?two(g.index)+'+ · '+window.auditTitles[m.audit.n-1]:two(g.index+1)+' · '+g.title;
          txt(label.toUpperCase(),27,-15,38,ink,w-119);
          txt(stage,27,22,23,'#633510',w-118);
        }else{
          local(play?25:0,0,0,()=>{
            c.transform(1,0,-.055,1,0,0);
            const text=label.toUpperCase(),limit=w-(play?120:41),n=big?47:33;
            txt(text,0,3,n,'#fffaaf',limit);
            txt(text,0,0,n,ink,limit);
          });
        }
        if(focus){
          if(big)local(x-26+3*sin(t*7),0,0,()=>shape('M-23 -17L0 0L-23 17Z',gold,3));
          shine(w/2-14,y+10,14+4*sin(t*4));
        }
      }
    });
  }
  function shapeChevron(x,focus){
    local(x+(focus?2*sin(t*6):0),0,0,()=>shape('M-8 -11L4 0L-8 11',null,5,focus?gold:'#bcb4e4'));
  }
  function frame(title,color=gold,w=1020,top=111,bottom=809,subtitle=''){
    const x=800-w/2,height=bottom-top;
    // Бумажная папка. При раскрытии двигаются только фон и декоративная лента.
    const u=ui.shake?clamp(m.since/.24):1;
    const lift=(1-u)**2*cos(u*PI*2);
    box(x+9,top+22,w,height-4,25,'#09051ca8');
    box(x+5,top+12,w,height,24,'#71689e',6);
    box(x+2,top+7,w,height,24,'#e0ddf8',5);
    box(x,top,w,height,24,gradient(top,height,'#fff0c4','#fff0d4','#fffdf1'),7);
    box(x+7,top+8,w-14,height-16,16,null,4,'#fffef7');
    for(const side of [-1,1]){
      const edge=800+side*(w/2-23);
      halftone(edge,bottom-82,-side,'#ad5d281a',.72);
      line('#c7784547',2,edge,top+95,edge,bottom-23);
    }
    box(x+4,top+83,w-8,25,0,'#52225029');
    local(800,top-12*lift,0,()=>{
      for(const side of [-1,1])local(side*w/2,24,0,()=>{
        c.scale(side,1);
        shape('M-28 1L49 4L29 42L51 84L-15 80Z',color,6);
        shape('M-28 1L49 4L29 42L51 84L-15 80Z','#69164054');
        shape('M-16 80L14 65L-16 50Z',ink,4);
      });
      const left=-w/2-15,width=w+30;
      box(left,5,width,96,16,ink,7);
      box(left,-5,width,98,15,color,7);
      box(left+4,-1,width-8,90,11,gradient(0,90,'#ffffff54','#b72b442e','#ffffff00'));
      line('#fffdddcb',5,left+15,6,-left-15,6);
      line('#61143532',5,left+13,84,-left-13,84);
      for(const side of [-1,1]){
        halftone(side*(w/2+1),14,-side,'#62205137',.78);
        local(side*(w/2-41),top<45?42:32,0,()=>{
          // Загнутые стальные скобы и типографские блики.
          oval(3,10,19,16,'#4119375c');
          oval(0,4,16,14,ink);
          const clip='M-10 -38V-45Q-10 -57 0 -57Q10 -57 10 -45V-10Q10 1 4 1';
          shape(clip,null,17,ink);shape(clip,null,10,'#8b8bba');
          shape('M-10 -39V-46Q-10 -56 -1 -56 M8 -46V-21',null,4,white);
          c.scale(-side,1);
          shape('M26 -9L115 9L35 2Z M29 27L92 17L36 36Z','#fffcebb0');
        });
      }
      const y=subtitle?31:46, size=subtitle?43:53, limit=w-290;
      local(0,y,-.008,()=>{
        c.transform(1,0,-.076,1,0,0);
        txt(title,2,4,size,ink,limit,'center',7,ink);
        txt(title,0,0,size,white,limit,'center',6,ink);
      });
      if(subtitle)txt(subtitle,0,71,24,ink,w-250);
    });
  }
  function divider(y,len=815){
    c.save();c.setLineDash([12,10]);
    line('#c4bfd4',3,800-len/2,y,800+len/2,y);
    c.restore();
  }
  function settings(){
    frame('НАСТРОЙКИ',sky,1050);
    box(342,231,916,176,19,ink,4);
    box(342,225,916,175,19,gradient(225,175,'#494372','#2f2c51'),5);
    box(350,233,900,159,12,null,2,'#7873a0');
    halftone(361,245,1,'#daebff1a',1.45);
    line('#77749e',2,449,312,819,312);
    function level(id,label,y,value){
      icon(id,392,y,ink,1.08);
      txt(label,435,y,31,white,404,'left',3);
      box(959,y-29,179,61,10,shadow,2,'#8482aa');
      const tint=id==='music'?sky:mint;
      for(let i=0;i<5;i++){
        const n=18+i*6,top=y+22-n;
        box(973+32*i,top,23,n,4,i<value?tint:'#45415e');
        line(i<value?white:'#767395',2.4,978+32*i,top+4,991+32*i,top+4);
      }
    }
    level('volume','Общая громкость',272,ui.muted?0:ui.volume);
    level('music','Музыка',351,ui.music);
  }
  // Короткое немое обучение. В демонстрации нет второй игровой симуляции.
  function demo(move,u){
    const tint=[sky,'#ffb067',mint,'#baa4fe'][move];
    box(-151,-223,302,252,16,ink,4);
    box(-152,-230,302,252,16,gradient(-214,241,tint,'#fff1c8'),5);
    c.save();c.clip();
    halftone(-145,-194,1,'#4e70bb29');
    shape('M-144 8L-11 -219H55L-78 8Z M-55 8L78 -219H96L-37 8Z','#ffffff59');
    for(let i=0;i<7;i++){
      const x=-150+i*48,y=-30-12*((i*5+move*2)%6);
      box(x,y,46,99,1,'#4d426924');
      for(let j=0;j<3;j++)box(x+8+j*11,y+9,6,10,1,'#fffef185');
    }
    box(-154,0,312,28,2,slate,4);
    line(tint,6,-154,6,154,6);
    const pose={};
    let x=0,y=0,face=1;
    if(move===0){
      x=-69*sin(2*PI*u);
      face=cos(2*PI*u)>0?-1:1;
      pose.run=1;
    }else if(move===1){
      const jump=clamp((u-.1)/.61);
      y=-222*jump*(1-jump);
      pose.air=y<0;
      pose.vy=1450*(jump-.5);
      pose.land=sin(PI*clamp((u-.71)/.14));
    }else if(move===2){
      pose.crouch=u>.13&&u<.82;
    }else{
      const lift=clamp((u-.03)/.27),drop=clamp((u-.52)/.22);
      y=-58*(1-(1-lift)**2-drop**2);
      pose.crouch=u>.33&&u<.52;
      pose.air=lift>0&&lift<1||drop>0&&drop<1;
      pose.vy=(lift-1+drop)*710;
      pose.land=sin(PI*clamp((u-.74)/.14));
      local(0,-58,0,()=>{
        c.globalAlpha=clamp(min(u,1-u)*7);
        box(-79,7,158,73,4,'#bc7f60',4);
        for(const x of [-36,36]){
          box(x-32,19,64,53,4,'#ffc079',3);
          box(x-13,30,26,8,4,cream,3);
        }
        box(-88,0,176,16,5,orange,4);
        line('#fff0ad',4,-80,5,80,5);
      });
    }
    oval(x,-2,49+y*.2,7,'#32345b46');
    local(x,y,0,()=>{
      c.scale(face,1);
      if(move===0)for(let i=0;i<3;i++){
        const k=(i*.39+t*1.65)%1;
        line('#909acb',4,-42-k*19,-18-i*18,-29-k*15,-18-i*18);
      }
      pic(0,0,1.05,pose);
    });
    c.restore();
    box(-152,-230,302,49,[14,14,0,0],ink);
    oval(-124,-205,18,18,tint);
    txt(move+1,-124,-204,24,ink);
    txt(['Бежать','Прыгнуть','Присесть','Спрыгнуть с тумбы'][move],17,-205,26,white,232);
  }
  function help(){
    frame('КАК ИГРАТЬ',sky,1360,100,811);
    const moves=ui.touch?['←     →','↑','↓','↓  +  ↑']:['←     →','Пробел  /  ↑','↓','↓  +  пробел'];
    for(let i=0;i<4;i++){
      const x=800+(i-1.5)*322;
      const u=ui.shake?(m.since/1.9+i*.12)%1:[.45,.4,.46,.51][i];
      local(x,449,0,()=>demo(i,u));
      const lit=i===0||u>.12&&u<(i===1?.71:i===2?.82:.61);
      controlKey(x,511,247,51,lit?gold:cream,lit,()=>{
        txt(moves[i],0,0,ui.touch||i%2===0?37:26,ink,218);
      });
    }
    local(260,608,-.08,()=>cat(true),.95);
    box(348,561,1045,94,16,white,4);
    shape('M351 594L322 615L351 623',white,4);
    txt('К предметам подходи на том же ярусе.',869,592,29,ink,992);
    txt('После 20 смертей в одной комнате я сам подскажу.',869,627,26,slate,995);
  }
  function form(){
    frame('ЗАЯВЛЕНИЕ НА УХОД',gold);
    for(let i=0;i<5;i++)line('#888eca40',2,563,266+i*56,1232,266+i*56);
    line('#ee5e6966',3,564,230,564,465);
    local(454,356,-.087+.03*sin(t*2),()=>{
      box(-74,-93,164,202,15,'#34296830');
      box(-82,-101,164,202,15,gradient(-98,200,'#77c3e9','#d0f9f4'),5);
      shape('M-74 7L-29 -52H27L-74 80Z M68 -52H74V-27L-17 92H-44Z','#ffffff59');
      box(-76,-95,152,42,[10,10,0,0],slate);
      for(let i=0;i<5;i++)line(lav,2+i%3,-53+7*i,-80,-53+7*i,-64);
      line(mint,6,36,-71,62,-71);
      box(-21,-121,42,45,9,'#a8a2cd',5);
      line(white,6,-9,-107,9,-107);
      pic(0,91,1.11);
    });
    txt('Прошу отпустить меня',590,298,37,ink,658,'left');
    shape('M586 338L951 329L944 368L583 374Z','#ffde587d');
    txt('домой в 18:00.',590,349,38,ink,636,'left');
    local(1151,310,.13,()=>{
      oval(0,0,55,55,null,5,'#ce3d536e');
      oval(0,0,42,42,null,3,'#ce3d536e');
      oval(0,8,21,15,'#ce3d537a');
      for(const x of [-23,-8,8,23])oval(x,-18+Math.abs(x)*.34,6,9,'#ce3d537a');
    });
    txt('Подпись сотрудника',590,425,25,slate,323,'left');
    shape('M951 449Q1020 412 1035 426Q1044 451 1022 443Q981 427 1023 410Q1101 395 1068 444Q1037 471 1058 439Q1082 446 1106 419Q1090 458 1127 429Q1109 458 1153 420Q1072 449 1128 446L1184 438',null,4,slate);
    if(m.calls>=4)txt('Странно. Ты ещё не подписал, а уже согласился.',800,601,25,slate,879);
  }
  function rubberStamp(x,y,angle=0,z=1){
    local(x,y,angle,()=>{
      shape('M-16 -23V-53C-16 -71 -47 -68 -39 -92Q-33 -111 0 -111Q33 -111 39 -92C47 -68 16 -71 16 -53V-23Z',gradient(-111,76,'#ff8065','#c92d54',coral),6);
      shape('M-31 -88Q-28 -99 -9 -101',null,6,'#ffa497');
      box(-66,-36,132,34,8,'#8282b1',6);
      box(-60,-29,120,8,2,'#d4d7f0');
      box(-60,-8,120,11,4,shadow,3);
      shape('M-13 12H13L0 28Z',gold,4);
    },z);
  }
  function stamp(){
    frame('СРОЧНАЯ ЗАДАЧА',coral);
    local(413,295,-.06+.04*sin(3*t),()=>h.bossFace('grin',.45,0,window.sfx.mouth),.68);
    box(524,235,719,116,17,white,4);
    shape('M527 271L501 293L527 302',white,4);
    txt('ШЕФ   •   17:59',553,266,23,'#8e2945',309,'left');
    txt(m.stamps>=4?'Зелёный свет тебе или новой задаче?':'Выбери, куда поставить печать.',552,311,32,ink,664,'left');
    const y=515,edge=m.seal?m.seal.edge:m.stampEdge();
    box(374,y+8,852,108,15,ink,6);
    box(374,y,edge-374,108,[15,0,0,15],gradient(y,108,'#65ffc4','#0fc293',mint),6);
    box(edge,y,1226-edge,108,[0,15,15,0],gradient(y,108,'#ff876d','#ee3152',coral),6);
    halftone(390,y+16,1,'#0e698941',.94);
    halftone(edge-14,y+16,-1,'#0e698941',.94);
    line('#fff9dc96',4,392,y+10,edge-10,y+10);
    line('#fff9dc96',4,edge+10,y+10,1208,y+10);
    txt('ПРИНЯТЬ',(374+edge)/2,y+55,37);
    txt('ОТКАЗАТЬ',(edge+1226)/2,y+54,29,ink,1208-edge);
    const x=m.seal?m.seal.x:m.stampX(),fall=m.seal?sin(min(1,m.seal.age*4)*PI)*58:0;
    if(!m.seal)for(let i=0;i<4;i++){
      const dx=23+i*15,dir=m.stampPhase()>1?1:-1;
      line('#8685ae85',4,x+dir*dx,406+i*14,x+dir*(dx+33),406+i*14);
    }
    oval(x,505,55+fall/5,6,'#2720433d');
    rubberStamp(x,477+fall,0,.92);
    if(m.seal&&m.seal.age>.065) {
      const k=clamp((m.seal.age-.065)/.415);
      streaks(x,547,k,gold);
      local(1093,573,-.15,()=>{
        box(-150,-47,300,94,12,ink,6);
        box(-143,-40,286,80,7,null,3,gold);
        txt('ДОМОЙ!',0,0,48,gold);
      },1+.15*sin(clamp(k*2)*PI));
    }
  }
  function records(){
    frame('ДОСЬЕ СОТРУДНИКА',gold,1230,111,836);
    const title=g.deaths<1?'Живой':g.deaths<5?'Стажёр':g.deaths<12?'На испытательном сроке':
      g.deaths<24?'Младший покойник':g.deaths<50?'Ведущий покойник':g.deaths<100?'Посмертно повышен':'Легенда отдела кадров';
    box(232,233,1136,70,12,gradient(233,70,slate,ink),4);
    icon('records',276,268,white,1.04);
    txt(title,320,269,29,white,409,'left');
    line('#777098',2,755,244,755,291);
    skull(796,269,coral);
    txt('Причин гибели  '+g.history.length,952,269,25,white,243);
    line('#777098',2,1103,244,1103,291);
    alarm(1146,269,.6);
    txt(clockLabel(),1263,269,32,gold,146);
    divider(312,1112);
    const rows=g.history.slice(5*m.pageNo,5*m.pageNo+5);
    if(!rows.length){
      local(800,435,.04*sin(t*3),()=>{
        shape('M-144 -55H-47L-27 -34H140V80H-144Z',orange,5);
        local(-3,-34,-.03,()=>h.bossFace('grin',.38,0,0),.8);
        shape('M-129 87L-151 -11H153L129 87Z',gradient(-11,98,'#ffed97',orange,gold),5);
        halftone(-130,0,1,'#aa412633',.73);
        box(-69,14,138,46,5,white,3);
        txt('ДЕЛО № 0',0,38,23,slate,124);
      });
      txt('Личное дело пока пусто.',800,555,39);
      txt('Первую запись можно получить даже в меню.',800,609,30,slate,1030);
    }
    for(let i=0;i<rows.length;i++){
      const r=rows[i],y=361+i*65;
      const selected=r.clip&&m.focus==='film'+i;
      box(228,y-28,1144,56,11,selected?gold:r.clip?'#e1f4ff':white,selected?4:2,selected?ink:'#a99eaf');
      box(235,y-22,109,44,8,r.room>0?lav:r.room<0?sky:gold,2.4);
      txt(r.room>0?two(r.room):r.room<0?two(-r.room)+'+':'МЕНЮ',289,y,24,ink,94);
      if(r.clip){
        oval(378,y,19,19,ink);
        icon('play',379,y,selected?gold:white,.46);
      }
      txt(r.caption,r.clip?412:365,y,27,ink,r.clip?842:889,'left');
      txt('×'+r.hits,1356,y,27,'#952343',89,'right');
    }
    if(rows.length){
      divider(670,1112);
      if(g.history.length>5){
        box(449,706,149,50,10,ink);
        txt((m.pageNo+1)+' / '+Math.ceil(g.history.length/5),524,731,26,white,130);
      }
      if(rows.some(r=>r.clip))txt('Выбери строку с треугольником, чтобы увидеть повтор.',800,805,23,slate,1065);
    }
  }
  function studio(){
    const talking=window.sfx.speaking,voice=window.sfx.mouth;
    const time=ui.shake?t:0,blink=max(0,1-Math.abs(time%3.8-3.6)*11);
    box(3,6,510,329,19,ink,5);
    box(0,0,510,329,19,gradient(0,270,'#282551','#9054bd','#513a92'),5);
    c.save();c.clip();
    // Акустические панели за стеклом студии.
    for(let i=0;i<8;i++)for(let j=0;j<4;j++)local(33+i*66,29+j*66,(i+j)%2*PI/2,()=>{
      box(-32,-32,64,64,4,'#19182c50');
      for(let k=-24;k<32;k+=16){
        line('#120e363d',9,k,-27,k,27);
        line('#b89aff33',4,k+4,-27,k+4,26);
      }
    });
    light(180,149,280,229,'#ff836d',.82);
    light(429,202,169,170,'#4abaff',.74);
    // Рот и шкала реагируют на громкость одного и того же слога.
    box(296,16,198,49,10,ink,3,'#aca6ea');
    const led=talking?coral:mint;
    light(319,40,29,29,led,talking?.6+.4*voice:.28);
    oval(319,40,8,8,led,2);
    txt(talking?'В ЭФИРЕ':'361 ЗАПИСЬ',408,41,23,talking?'#ff8b82':white,146);
    const level=Math.round(voice*10);
    for(let i=0;i<10;i++)box(17,199-i*12,29,8,2,i<level?(i>7?coral:i>5?gold:mint):'#181334a6');
    // Кот в наушниках сидит за пультом.
    local(189,261,0,()=>h.bossBody(-94),1.16);
    local(189,147+sin(3*time)*2+voice*4,.033*sin(time*2)-.026,()=>{
      const band='M-95 -24C-93 -124 88 -124 95 -24';
      shape(band,null,24,ink);
      shape(band,null,15,slate);
      shape('M-65 -75Q-11 -114 50 -84',null,4,lav);
      h.bossFace('grin',.46+.33*sin(time*2),blink,voice,1,time,.4);
      for(const d of [-1,1])local(d*96,-18,d*-.18,()=>{
        c.scale(d,1);
        box(-14,-29,26,58,12,'#514580',4);
        box(-5,-25,23,50,12,gradient(-25,50,'#c7caff','#483677','#7776d6'),4);
        line(white,3,2,-16,2,-7);
        line(mint,3,8,-9,8,8);
      });
    },1.16);
    box(-6,236,522,53,4,gradient(236,44,'#ffd873','#bd4a2d','#fa8b38'),5);
    line(cream,3,0,242,510,242);
    for(const d of [-1,1]){
      oval(189+78*d,254,39,9,'#55205188');
      local(189+78*d,241,d*.08,()=>h.paw(false,voice),1.15);
    }
    // Стойка и металлическая решётка микрофона.
    local(410,168,0,()=>{
      shape('M27 89Q93 78 128 100',null,6);
      oval(0,90,54,10,'#19132672');
      box(-9,33,18,55,6,lav,5);
      box(-44,77,88,18,9,slate,5);
      line(lav,4,-35,82,28,82);
      const stand='M-42 -8V16Q-42 51 0 51Q42 51 42 16V-8';
      shape(stand,null,15);
      shape(stand,null,7,lav);
      local(0,-14,-.27,()=>{
        box(-33,-56,66,106,28,gradient(-56,108,white,'#7879bd',sky),5);
        box(-25,-47,50,75,22,ink);
        for(let i=-35;i<=15;i+=10){
          const a=i===-35||i===15?14:20;
          line(i<0?white:'#b5bef5',4,-a,i,a,i);
        }
        line(sky,5,-4,-48,-4,25);
        oval(0,39,5,5,led,2);
      });
      for(const d of [-1,1])oval(d*42,-5,9,9,gold,4);
      shine(-28,-58,11+voice*7);
    });
    box(-3,270,516,63,0,ink);
    const comic=window.sfx.comicVoice;
    txt(comic?'Комиксы меню':'Голос кота',23,299,25,sky,comic?225:167,'left');
    txt('ElevenLabs',488,299,29,white,286,'right');
    c.restore();
  }
  function musicPlayer(){
    const {soundtrack,musicProgress}=window.sfx;
    const track=soundtrack[m.track],active=m.musicPlaying;
    box(150,640,985,164,18,ink,5);
    box(150,634,985,164,18,gradient(634,164,'#444078','#29264c'),5);
    line('#928bd0',3,166,643,1117,643);
    halftone(164,653,1,'#15103156',1.45);
    // Вращение пластинки и положение на дорожке следуют за записью.
    local(241,716,0,()=>{
      oval(1,5,65,65,shadow,4);
      oval(0,0,65,65,ink,4,lav);
      for(let j=35;j<63;j+=6)oval(0,0,j,j,null,2,slate);
      local(0,0,ui.shake?musicProgress*PI*48:0,()=>{
        shape('M-28 -53Q-14 -60 3 -60L-1 -33L-14 -30Z M28 53Q14 60 -3 60L1 33L14 30Z','#dbdeff56');
        shape('M-38 -46L-33 -50L-16 -28L-20 -26Z M38 46L33 50L16 28L20 26Z',lav);
        oval(0,0,28,28,active?gold:lav,4);
        oval(0,0,8,8,cream,4);
      });
      icon('music',46,42,ink,.96);
    });
    txt('Музыка · Suno',330,673,24,mint,215,'left');
    txt(two(m.track+1)+' / '+two(soundtrack.length),757,673,24,lav,117,'right');
    txt(track.title,330,712,31,white,430,'left');
    txt(track.scene,330,751,25,gold,245,'left');
    if(!active)txt(m.previewMuted?'Без звука':'Пауза',757,751,23,lav,154,'right');
    box(330,773,427,6,3,'#151331');
    box(330,773,427*musicProgress,6,3,mint);
    oval(330+427*musicProgress,776,5,5,white);
  }
  function credits(){
    frame('АВТОРЫ',mint,1400,48,843);
    local(150,179,0,studio);
    // Герой благодарит игрока прямо со страницы титров.
    local(705,188,-.015,()=>{
      const note='M16 0H503Q519 0 519 16V51L553 79L519 75V97Q519 113 503 113H16Q0 113 0 97V16Q0 0 16 0Z';
      local(3,6,0,()=>shape(note,ink,4));
      shape(note,gradient(0,110,'#fff78a','#ffbb32',gold),5);
      halftone(15,13,1,'#b5522829',1);
      line(white,4,14,9,500,9);
      txt('УЙТИ В 18:00',258,33,23,'#743411',430);
      txt('Спасибо, что играешь!',258,75,38,ink,470);
    });
    oval(1341,305,72,10,'#70335d27');
    local(1341,0,0,()=>{c.scale(-1,1);pic(0,303,1.07,{win:true,time:ui.shake?t*.56:0});});
    sparkle(1254,205,.59+(ui.shake?.16*sin(4*t):0));
    sparkle(1420,256,.52);
    const roles=[
      ['Помощь с кодом','OpenAI Codex'],
      ['Графика и анимация','Canvas 2D'],
      ['Иллюстрации','OpenAI ImageGen'],
      ['Синтез эффектов','Web Audio'],
      ['Фоновые звуки','Seed Audio 1.5 · SYNTX.AI']
    ];
    roles.forEach(([role,tool],i)=>{
      const y=350+i*59;
      if(i)line('#dbced0',2,704,y-30,1446,y-30);
      txt(role,704,y,28,slate,316,'left');
      txt(tool,1446,y,31,ink,i===4?455:400,'right');
    });
    musicPlayer();
  }
  function levels(){
    const album=g.awards,locked=m.buttons.some(b=>b.locked);
    const departments=['Холл','Рабочие места','Кухня','Переговорная','Серверная','Крыша'];
    const colors=['#ffcb41','#80d7ff','#ff997e','#c5b0ff','#6be5c8','#ffac59'];
    if(m.folder!==null){
      const i=m.folder;
      frame(departments[i].toUpperCase(),colors[i],1420,44,853,'Пройдено комнат   '+album.cleared(i)+' / 6');
      local(403,388,-.023,()=>{
        box(-213,-208,442,440,13,ink);
        box(-220,-220,441,440,13,white,5);
        if(places.naturalWidth){
          const s=places.naturalWidth/3;
          c.drawImage(places,i%3*s+6,Math.floor(i/3)*s+6,s-12,s-12,-208,-208,416,416);
        }else window.drawBadge(c,h,['lobby','desks','kitchen','boardroom','servers','roof'][i],0,0,243);
        box(-208,-208,416,416,2,null,4);
        local(-161,-193,.21,()=>{
          const clip='M-11 20V-23A12 12 0 0 1 13 -23V31A8 8 0 0 1 -3 31V-13';
          shape(clip,null,10,ink);shape(clip,null,5,'#c7cdf5');
        });
      });
      txt((i+1)+' / 6',403,780,36,ink);
      return;
    }
    const rooms=m.buttons.filter(b=>b.look==='room'&&album.completed(b.number)).length;
    const checks=m.buttons.filter(b=>b.look==='exam'&&album.completed(b.number,true)).length;
    const hint=locked?'Проходи комнаты и проверки по порядку, чтобы открыть следующие.':
      'Комнаты   '+rooms+' / '+g.count+'     •     Проверки   '+checks+' / '+window.auditTitles.length;
    frame('ПЛАН ПОБЕГА',gold,1472,30,875,m.persistent===false||!album.persistent
      ?'Браузер не сохраняет прогресс. Не закрывай вкладку до конца смены.':hint);
    // У каждой папки свой фигурный корешок, фото и лист маршрута.
    const folder='M-230 -84Q-230 -98 -215 -98H135Q143 -98 149 -92L160 -82H215Q230 -82 230 -67V239Q230 252 217 252H-217Q-230 252 -230 239Z';
    for(let i=0;i<departments.length;i++){
      const first=m.buttons[i*7];
      local(first.x,first.y,0,()=>{
        const count=album.cleared(i),color=colors[i];
        local(3,4,0,()=>shape(folder,ink,3));
        shape(folder,color,4);
        line('#ffffff99',4,-214,-92,136,-92,156,-76,214,-76);
        halftone(218,-70,-1,'#53224830',.47);
        box(-228,-32,456,24,0,'#74244126');
        box(-225,-22,450,243,[10,10,0,0],white,3);
        for(let j=0;j<6;j++)line('#cdcad9',1.8,-220,19+j*39,220,19+j*39);
        line('#ef9b98',2,-165,-19,-165,213);
        local(-163,-61,i%2?.037:-.035,()=>{
          box(-53,-33,110,71,7,'#28133972');
          box(-55,-36,110,71,7,white,3);
          if(places.naturalWidth){
            const size=places.naturalWidth/3;
            c.drawImage(places,i%3*size+4,Math.floor(i/3)*size+size*.19,size-8,size*.62,-50,-31,100,61);
          }else window.drawBadge(c,h,['lobby','desks','kitchen','boardroom','servers','roof'][i],0,0,54);
          local(-42,-31,.23,()=>{
            const clip='M-6 7V0A6 6 0 0 1 6 0V16A4 4 0 0 1 -2 16V4';
            shape(clip,null,5,ink);shape(clip,null,2.4,'#e1eaff');
          });
        });
        const over=m.focus===m.folders[i].id;
        txt(departments[i].toUpperCase(),-96,-66,26,ink,194,'left');
        // Заполняем позиции пройденных комнат, включая несмежные в свободном выборе.
        box(-96,-45,192,13,6,ink);
        for(let j=0;j<6;j++)
          box(-93+31*j,-42,28,7,2,album.completed(first.number+j)?mint:'#fffeef');
        local(142,-53,-.045,()=>{
          box(-34,-18,68,41,9,ink);
          box(-34,-21,68,41,9,count===6?mint:cream,3.5);
          txt(count+'/6',0,-1,24,ink,60);
          if(count===6)shine(30,-16,13);
        });
        local(201,-53,0,()=>{
          line(ink,7,5,5,13,14);
          oval(-4,-4,13,13,over?gold:white,3.5);
          line(ink,3.2,-4,-10,-4,2);line(ink,3.2,-10,-4,2,-4);
        },over?1.22:1);
        if(over)box(-228,-97,456,75,10,null,5,ink);
      });
    }
  }
  function awards(){
    const album=g.awards,group=album.groups[m.tab],start=6*m.sheet;
    const secrets=album.groups[0].filter(item=>item.secret);
    const total=album.groups.reduce((sum,items)=>sum+items.length,0);
    const earned=album.groups.reduce((sum,items,i)=>sum+album.total(i),0);
    frame('АЛЬБОМ НАГРАД',gold,1440,43,853,'Собрано   '+earned+' из '+total);
    // Два листа на кольцах. Между карточками оставлен корешок.
    box(108,243,1393,504,19,ink);
    box(104,238,1392,504,19,[gold,'#ff987e',mint][m.tab],5);
    for(const x of [112,803]){
      box(x,251,685,486,12,'#ba975f',2);
      box(x,247,685,486,12,'#ffdf95',2);
      box(x,244,685,486,12,cream,2);
    }
    line('#66436055',5,791,251,791,724);
    line('#66436055',5,809,251,809,724);
    for(let i=0;i<6;i++)local(800,285+i*81,0,()=>{
      for(const x of [-18,18]){
        oval(x,1,10,10,ink,2,'#aa804c');
        oval(x,2,7,6,'#090922');
      }
      box(-22,-3,44,15,7,'#84552c77');
      box(-22,-7,44,14,7,gradient(-7,14,'#e3f2ff','#8686b1'),3);
      line(white,3,-15,-3,5,-3);
      line(white,3,11,-3,14,-3);
    });
    group.slice(start,start+6).forEach((item,i)=>{
      const got=album.has(item.id),hidden=item.secret&&!got;
      const x=122+(i%2)*711,y=254+Math.floor(i/2)*160;
      const edge=got?'#105349':hidden?'#5d448c':'#585775';
      local(x,y,0,()=>{
        box(2,4,645,145,13,got?ink:'#82728a88');
        box(0,0,645,145,13,got?'#e7fff0':hidden?'#f4edff':'#fcfbff',3.5,edge);
        // Бумажный кармашек со скошенным краем и наклейка поверх него.
        const patch='M13 2H136L114 143H13Q2 143 2 132V13Q2 2 13 2Z';
        shape(patch,got?mint:hidden?'#d8c6ff':'#d7d9ed');
        halftone(12,13,1,'#371d661f',.59);
        halftone(104,89,-1,'#371d661f',.52);
        line(edge,2,136,2,114,143);
        line('#ffffff99',3,13,7,127,7);
        oval(65,75,56,56,'#33285955');
        oval(63,71,56,56,white);
        window.drawBadge(c,h,hidden?'secret':item.icon,63,71,108,got);
        if(got){
          const blink=ui.shake?sin(PI*clamp((t%3-i*.32)/.62)):0;
          shine(100,33,10+blink*15);
          oval(102,110,18,18,mint,3);
          icon('check',102,110,ink,.65);
        }
        const title=hidden?'Секрет № '+two(secrets.indexOf(item)+1):
          item.room&&!got?'Комната '+two(item.room):item.title;
        const progress=item.progress?.();
        const status=item.room?(got?'№ '+two(item.room):'ПОДСКАЗКА'):hidden?'ПОДСКАЗКА':
          progress?progress.join(' / '):item.secret?'СЕКРЕТ':'';
        const width=status==='ПОДСКАЗКА'?143:112;
        txt(title,150,36,30,hidden?edge:ink,479-(status?width+10:0),'left');
        if(status){
          box(629-width,17,width,37,8,got?'#115c48':hidden?'#67459e':slate);
          txt(status,629-width/2,36,20,white,width-12);
        }
        const desc=!got&&item.hint?item.hint:item.description;
        c.font='700 25px "Segoe UI",Arial,sans-serif';
        c.textBaseline='middle';c.textAlign='left';c.fillStyle=slate;
        let row='',last='';
        for(const word of desc.split(' ')){
          if(c.measureText(row+' '+word).width>480&&!last){last=row;row='';}
          row+=(row?' ':'')+word;
        }
        const base=progress?87:96;
        if(last)c.fillText(last,145,base-15,484);
        c.fillText(row,145,last?base+15:base,484);
        if(progress){
          box(144,121,483,12,6,'#d7d8ed',2.4,edge);
          if(progress[0])box(146,123,479*clamp(progress[0]/progress[1]),8,4,got?mint:'#3e92ee');
        }
      });
    });
    const note=m.tab===0?'Секретные достижения   '+secrets.filter(a=>album.has(a.id)).length+' / '+secrets.length:
      m.tab===1?'Отдел кадров доволен.':'По две в каждом отделе';
    txt(note,127,778,25,ink,459,'left');
    const saved=album.persistent&&m.persistent!==false;
    txt(saved?'Сохранено в этом браузере':'Не удалось сохранить весь прогресс',127,813,22,
      saved?'#276954':'#ae3342',464,'left');
    const pages=Math.ceil(group.length/6);
    if(pages>1){
      box(735,765,130,51,13,ink);
      txt((m.sheet+1)+' / '+pages,800,790,29,white,112);
    }else{
      const count=album.total(1);
      const boasts=['Ну ошибись. Ну разочек.','Первую повешу над миской.','У меня уже пара. А у тебя?',
        'Полплана есть. Продолжай!','Дай лапу. И ещё две медали.','Ещё одну, и отпущу. Честно.','Все шесть! Увольняю себя.'];
      local(617,792,ui.shake ? .055*sin(t*3) : 0,()=>cat(count>0),.88);
      box(686,763,463,64,16,ink);
      box(682,758,463,64,16,white,4);
      shape('M685 775L661 790L685 804',white,4);
      box(682,776,9,27,0,white);
      txt(boasts[count],914,791,24,ink,429);
    }
  }
  function panel(){
    if(m.page==='title'){title();return;}
    if(m.page==='replay'){
      const a=m.movie;
      box(0,780,1600,12,1,slate);
      box(0,780,1600*a.progress,12,1,gold);
      oval(10+1580*a.progress,786,9,9,white,4,ink);
      txt('КЛАВИШИ',132,849,25,sky,151);
      for(const [x,caption,lit,w] of [[256,'←',a.mask&1,62],[329,'→',a.mask&2,62],[402,'↓',a.mask&4,62],[534,'ПРЫЖОК',a.jump,172]]){
        controlKey(x,849,w,56,lit?gold:lav,lit,()=>txt(caption,0,0,w>90?25:38,ink,w-12));
      }
      return;
    }
    if(m.page==='won'||m.page==='story'){drawStory();return;}
    const paused=m.page==='pause';
    if(!paused)backdropArt();
    box(0,paused?96:0,1600,paused?804:900,0,paused?'#100d28bb':'#100d28d9');
    if(!paused){
      for(const side of [-1,1])local(800+side*800,0,0,()=>{
        c.scale(-side,1);
        for(let j=0;j<7;j++)halftone(0,135*j,1,'#9b93ff21',1.48);
        shape('M0 113L317 316L0 155Z M0 190L126 278L0 206Z M0 369L383 410L0 408Z M0 643L231 551L0 670Z M0 758L346 559L0 801Z','#cbc9ff1a');
      });
    }
    switch(m.page){
      case 'audit':window.drawAudit(c,m,h,frame,pic,halftone);break;
      case 'form':form();break;
      case 'stamp':stamp();break;
      case 'help':help();break;
      case 'settings':settings();break;
      case 'credits':credits();break;
      case 'records':records();break;
      case 'awards':awards();break;
      case 'levels':levels();break;
      case 'pause':{
        frame('ПЕРЕРЫВ',gold,1160,139,845,ui.timer?'':'Время смены   '+clockLabel());
        divider(710,1044);
        break;
      }
      case 'reset':
        frame('НОВАЯ СМЕНА?',coral,994,223,702);
        window.drawBadge(c,h,'alarm',433,445,139);
        txt('Начать всё сначала?',875,390,41,ink,696);
        txt('Текущая комната, смерти и досье сбросятся.',875,452,30,slate,701);
        txt('Открытые уровни и награды останутся.',875,498,27,'#0e6456',711);
        divider(542,866);
        break;
    }
  }
  function impact(k,kind){
    const cold=kind==='shock', glow=cold?'#66ebff':gold;
    const z=.64+.36*clamp(7*k)+.1*sin(k*PI);
    local(0,-52,.09*k,()=>{
      const burst='M-256 16L-433 -104L-241 -88L-308 -251L-115 -160L-91 -302L-4 -189L135 -281L114 -148L381 -238L250 -72L444 -38L258 43L359 173L158 135L174 254L24 148L-138 251L-146 127L-399 177Z';
      shape(burst,glow,10,shadow);
      local(0,0,0,()=>shape(burst,cold?'#c3ffff':'#fff4a8'),.84);
      halftone(-241,-32,1,'#36283520',1.48);
      halftone(193,-120,-1,'#36283520',1.31);
      for(let i=0;i<20;i++)local(0,0,i*PI/10+.22,()=>{
        local(285+(i%3)*49+102*k,0,0,()=>{
          shape('M0 0L175 -6L409 0L175 6Z',i%3?'#fffbd76e':glow);
        });
      });
    },z);
    for(let i=0;i<12;i++){
      const angle=i*2.4,r=185+k*(262+(i%3)*144);
      local(r*cos(angle),-70+r*.56*sin(angle)+130*k*k,angle+k*5,()=>{
        if(kind==='coffee')oval(0,0,10,20,'#b15622',4);
        else shape('M-16 -18L-12 8L10 17L15 -13Z',i%2?white:glow,3);
      });
    }
  }
  function vectorCard(a,k){
    box(-15,-15,1630,930,0,'#180d2dad');
    local(800,432,(1-k)*-.1,()=>{
      const dy=107*sin(PI*k);
      const bob=sin(min(1,k*1.95)*PI);
      const kind=a.kind;
      impact(k,kind);
      oval(0,114,148-dy*.48,18,'#15132644');
      const side=kind==='shock'?0:kind==='boss'||kind==='stamp'||kind==='clock'?-1:1;
      const toss=kind==='shock'&&ui.shake?.15*sin(k*41):(k-.13)*1.8*side;
      if(kind==='shock')for(let i=0;i<6;i++)local(0,-58,i*PI/3+k,()=>shape('M77 0L163 -54L136 -2L253 -28L120 37L125 2Z',gold,4));
      local(side*101,-dy,toss,()=>pic(0,118,2.24,{dead:max(.01,k)}));
      if(kind==='blade'){
        const x=-620+1210*k;
        for(let i=0;i<4;i++)line(white,6-i,x-310+i*38,-61+i*26,x-49,-61+i*26);
        local(x,-20,k*7,()=>{
          shape('M-72 -93L90 0L-72 93Z',gold,9);
          shape('M-59 -72L66 0H44L-59 -52Z',white);
          shape('M-60 71L68 0L-13 30Z',orange);
        });
      } else if(kind==='stamp'){
        streaks(55,-57,clamp((k-.15)*2),coral);
        rubberStamp(80,-295+bob*342,-.21,2.35);
      } else if(kind==='clock'){
        alarm(109,-75,4,true);
      } else if(kind==='boss'){
        local(296-224*bob,-57,.18,()=>cat(true),3.7+.3*bob);
      } else if(kind==='coffee'){
        local(-223+bob*108,36-dy,k*PI,()=>window.drawProp(c,'mug',t,true),2);
      } else if(kind==='paper'){
        for(let i=0;i<8;i++)local(i*127-448,k*(520+i*8)+121*sin(i*3.7)-305,i*.9+k*6,()=>{
          box(-30,-45,60,90,4,white,4);
          line(slate,4,-18,-29,18,-29);
          line(lav,4,-18,-19,10,-19);
          oval(8,19,12,12,null,5,coral);
        });
      }
      local(0,170,-.06,()=>{
        shape('M-291 -28L-371 -30L-346 5L-377 54L-283 54Z M291 -28L371 -30L346 5L377 54L283 54Z','#bc1a40',8);
        box(-303,-40,606,95,11,ink,9);
        box(-303,-48,606,91,11,gradient(-48,91,'#ff8368','#e62949',coral),9);
        halftone(-284,-29,1,'#8e173654',.65);
        halftone(284,-29,-1,'#8e173654',.65);
        txt(a.headline,0,-1,50,white,552,'center',7);
      },1+.15*sin(PI*clamp(3*k)));
    });
  }
  function pageContent(){
    panel();
    for(const b of m.buttons)button(b);
  }
  function event(){
    const a=m.hit;
    if(a){
      const start=clamp(a.age/.24),end=clamp((a.age-a.duration+.24)/.24);
      // Под непрозрачным комиксом меню не видно. Возвращаем его при
      // затухании кадра или если картинка не загрузилась.
      if(end>0)pageContent();
      c.save();
      c.globalAlpha=1-end**2;
      const illustrated=a.art&&comics.draw(a,start,end);
      if(!illustrated){
        if(!end)pageContent();
        vectorCard(a,.44*(1-(1-start)**2)+.12*a.age/a.duration+.44*end**2);
      }
      local(800,(illustrated?753:730)+26*(1-start),0,()=>{
        c.globalAlpha*=start;
        const w=min(1420,max(710,a.reason.length*(illustrated?22:20)+156));
        box(-w/2,-45,w,90,17,shadow,5);
        box(-w/2,-49,w,86,17,cream,6,ink);
        local(-w/2+57,-6,-.08,()=>h.bossFace('grin',.5,0,window.sfx.mouth),.39);
        txt(a.reason,43,-6,illustrated?36:33,ink,w-140);
        box(-262,55,524,6,3,'#151326b0');
        box(-262,55,524*(1-a.age/a.duration),6,3,gold);
        if(a.age>=.4)txt(ui.touch?'Коснись, чтобы продолжить':'Дальше  ·  Пробел или щелчок',0,94,illustrated?26:23,white,658,'center',7,ink);
      });
      c.restore();
      return;
    }
    pageContent();
    if(m.page!=='title'||m.clock>=m.exitHintUntil)return;
    const y=853+89*clamp(1-(m.exitHintUntil-m.clock)/.26);
    local(822,y,0,()=>{
      box(-521,-33,1042,70,17,shadow,5);
      box(-521,-37,1042,68,17,'#ffe9d3',5);
      skull(-477,-2,coral);
      txt('Как игра называется? Вот с этого и начнём.',24,-2,30,'#99193d',916);
    });
  }
  return function(){
    t=m.clock;
    if(m.page==='levels'&&!places.src)places.src='dept.webp';
    if(m.page==='pause'&&!coffeeBreak.src)coffeeBreak.src='break.webp';
    comics.prepareMenu(m);
    if(m.page==='audit')comics.prepare(m.audit.n);
    else if(m.page==='levels'&&m.focus.startsWith('exam'))comics.prepare(Number(m.focus.slice(4))/6);
    if(m.page==='intro'){title();return;}
    const current=m.page+'/'+m.focus;
    if(current!==lastFocus){
      lastFocus=current; focusAt=t;
      if(m.page!=='settings')switches.clear();
    }
    c.save();
    if(ui.shake&&m.hit&&m.hit.age<.25){
      const shake=(1-m.hit.age*4)*9;
      c.translate(sin(125*t)*shake,cos(119*t)*shake);
    }
    event();
    c.restore();
    if(!m.hit?.art&&!['won','story','pause','replay','levels','awards','credits'].includes(m.page))counter();
  };
};
