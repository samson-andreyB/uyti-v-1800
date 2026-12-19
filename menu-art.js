// Все координаты интерфейса заданы на том же холсте, что и игра.
window.makeMenuArt=function(c,g,ui,h) {
  'use strict';
  const m=ui.menu;
  const {local,box,oval,line,shape,txt,shine,light,gradient,sheen,cat,skull,ink,gold,white,coral,mint}=h;
  const {max,min,sin,cos,PI}=Math;
  const cream='#fff4d9',orange='#ff952c',shadow='#090922',slate='#414269',lav='#bdbfee';
  const cover=new Image();
  cover.src='cover.png';
  let t=0, lastFocus='', focusAt=0;
  const switches=new Map();
  const two=n=>String(n).padStart(2,'0');
  const clockLabel=()=>two(Math.floor(g.total/60))+':'+two(Math.floor(g.total)%60);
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
        case 'exit':case 'title':
          shape('M2 -17H-17V17H2 M-6 0H19 M9 -10L19 0L9 10',null,4.5,clr);break;
        case 'help':
          oval(0,0,18,18,null,4.5,clr);
          shape('M-6 -6Q-5 -12 2 -10C10 -9 8 -2 2 0L0 3',null,4.5,clr);
          oval(0,10,2.4,2.4,clr);break;
        case 'settings':
          for(let i=0;i<3;i++){
            const y=-13+i*13;
            line(clr,4,-18,y,18,y);oval(i===1?-8:7,y,5.6,5.6,clr,2,ink);
          }
          break;
        case 'awards':case 'boss':case 'egg':
          window.drawBadge(c,h,id==='awards'?'trophy':id,0,0,57);break;
        case 'levels':
          for(const dx of [-17,3])for(const dy of [-17,3])
            box(dx,dy,14,14,3,dx===3&&dy===3?mint:clr);
          break;
        case 'lock':
          shape('M-10 -2V-9A10 10 0 0 1 10 -9V-2',null,5,clr);
          box(-16,-5,32,24,5,clr);
          oval(0,5,3.8,3.8,white);
          line(white,4,0,6,0,12);
          break;
        case 'records':
          shape('M-19 -15H-5L0 -10H18V13H-19Z',gold,3.4,ink);
          box(-12,-7,26,15,2,white,2.8);
          shape('M-18 15L-15 -3H22L18 15Z',orange,3.4,ink);break;
        case 'reset':case 'fresh':
          shape('M16 0A16 16 0 1 1 7 -14L13 -10 M13 -19V-10H4',null,5,clr);break;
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
    local(1444,56,0,()=>{
      const kick=m.hit&&m.hit.age<.43?sin(PI*m.hit.age/.43):0;
      box(-127,-31,254,64,16,shadow,3,shadow);
      box(-127,-34,254,64,16,gradient(-34,64,'#3b3561',ink),3,kick?coral:lav);
      box(53,-24,64,45,11,shadow);
      local(-93,0,-.24*kick,()=>skull(0,0,coral),1+kick*.22);
      txt('СМЕРТИ',-3,0,25,white,111);
      txt(g.deaths,85,-1,33+kick*7,gold,53);
    });
  }
  function logo(){
    local(313,198,-.074,()=>{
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
    backdrop.width=1920;backdrop.height=1080;
    const b=backdrop.getContext('2d');
    b.scale(1.2,1.2);
    b.fillStyle='#242348';b.fillRect(0,0,1600,900);
    // Размер PNG известен ещё во время загрузки. Кэшируем только целую обложку.
    ready=cover.complete && cover.naturalWidth>0;
    if(ready)b.drawImage(cover,520,0,1080,900);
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
    if(!ready)buildBackdrop();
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
  function button(b){
    const {w,h,id,label,look}=b;
    if(look==='tab'){
      const {x,y,number:i}=b,active=m.tab===i,over=m.focus===id;
      const tint=[gold,'#ff987e',mint][i],n=g.awards.total(i);
      local(x,y,0,()=>{
        if(over)box(-w/2-5,-h/2-5,w+10,h+10,19,null,4,orange);
        box(-w/2,4-h/2,w,h,15,ink);
        box(-w/2,-h/2,w,h,15,active?ink:over?'#fff5b4':'#e5e6f4',3);
        icon(['awards','boss','egg'][i],35-w/2,0,ink,.86);
        txt(label,-26,0,28,active?white:ink,w-189);
        box(w/2-107,-20,92,40,11,active?tint:slate);
        txt(n+' / '+g.awards.groups[i].length,w/2-61,0,23,active?ink:white,81);
      });
      return;
    }
    if(look==='film'||look==='tile')return;
    const focus=m.focus===id&&!b.locked;
    if(m.page==='levels'){
      const {x,y,number,locked}=b, exam=look==='exam',muted='#706e83';
      const current=!locked&&m.started&&!g.won&&id===(m.audit?'exam'+g.index:'room'+(g.index+1));
      local(x,y,0,()=>{
        if(focus||exam||id==='back'||current)
          box(-w/2,-18,w,36,9,focus?gold:current?'#b8f8de':exam?'#e4e6fa':'#d9d9e8',focus?3:0);
        if(id==='back'){
          icon('back',-66,0,ink,.68);
          txt(label,13,0,23,ink);
          return;
        }
        box(-w/2+6,-14,57,28,6,exam?(locked?muted:'#575198'):focus?ink:'#ebe8e3');
        txt(two(number)+(exam?'+':''),-w/2+35,0,21,exam||focus?white:locked?muted:slate,50);
        txt(label,-w/2+76,0,23,locked?muted:exam&&!focus?slate:ink,w-114,'left');
        if(locked)icon('lock',w/2-21,0,muted,.57);
        else if(focus)icon('play',w/2-21+2*sin(7*t),0,ink,.49);
        else if(current)oval(w/2-21,0,7,7,'#108565');
      });
      return;
    }
    const fg=focus?gold:white;
    const age=t-focusAt;
    const pulse=focus?sin(PI*clamp(age/.19)):0;
    const rise=focus?2+1.25*cos(t*6)+2*pulse:0;
    const sel=(x,y)=>local(x,y,0,()=>shape('M-11 -13L5 0L-11 13',null,5,fg));
    local(b.x,b.y-rise,0,()=>{
      if(look==='coffee'){
        box(-w/2,-h/2+6,w,h,18,'#ca8255',4);
        box(-w/2,-h/2,w,h,18,gradient(-h/2,h,'#fff5ce','#ffdc80'),4);
        halftone(-112,-98,1,'#ed974c65',.82);
        oval(0,31,59,9,'#692c5733');
        local(0,29-2*sin(t*3),sin(t*4)*.06,()=>window.drawProp(c,'mug',t,false),1.53);
        sparkle(75,-40,.5*max(0,sin(t*3)));
        txt('Кофе за счёт',0,65,23,ink,219);
        txt('фирмы',0,94,23,ink,219);
        if(focus)box(-w/2-3,-h/2-3,w+6,h+6,21,null,5,orange);
        return;
      }
      if(look==='link'){
        const col=m.page==='title'?lav:slate;
        txt(label,0,0,26,focus?(m.page==='title'?gold:ink):col,w);
        if(focus)line(m.page==='title'?gold:ink,3,-50,20,50,20);
        return;
      }
      if(look==='switch'||look==='checkbox'){
        const on=look==='checkbox'?m.checked:ui[id]||id==='immortal'&&m.hit?.kind==='shock'&&m.hit.age<.5;
        box(-w/2,-h/2,w,h,15,focus?'#ffe9a1':gradient(-h/2,h,'#f5f4ff','#e1e3f6'),focus?4:2,focus?ink:'#cbc9e5');
        line('#ffffff99',3,-w/2+19,-h/2+6,w/2-19,-h/2+6);
        if(look==='checkbox'){
          box(-w/2+21,-23,46,46,7,on?coral:white,4);
          if(on)icon('check',-w/2+44,0,white,.82);
          txt(label,-w/2+94,0,33,ink,w-121,'left');
        }else{
          txt(label,-w/2+28,0,31,ink,w-251,'left');
          const value=Number(!!on), old=switches.get(id);
          if(!old||old.value!==value)switches.set(id,{from:old?.value??value,value,start:t});
          const sw=switches.get(id);
          const amount=value+(sw.from-value)*(1-clamp((t-sw.start)/.14))**3;
          const knob=w/2-107+52*amount;
          box(w/2-132,-23,102,46,24,on?mint:'#a6a7c7',4);
          line('#ffffff77',4,w/2-109,-15,w/2-55,-15);
          oval(knob,2,17,17,'#8987ae',4);
          oval(knob,-2,17,17,white,3);
          if(id==='immortal')skull(w/2-187,0,coral);
        }
        return;
      }
      const main=look==='primary', small=look==='small', second=look==='secondary', record=look==='record';
      const edge=focus&&second?gold:ink;
      const glyph=second||record?white:ink;
      const side=main?'#e77d23':second?'#19192e':record?ink:'#9894bc';
      const y=-h/2,x=-w/2;
      const col=main||small&&focus?gradient(y,h,'#ffed7e','#ffbc26',gold):
        second?focus?gradient(y,h,'#64599b','#494277'):gradient(y,h,'#46436d','#302f51'):
        record?gradient(y,h,'#353456',ink):focus?gradient(y,h,'#fff8dd','#ffe796'):gradient(y,h,'#f7f6ff','#d7d9f3');
      if(focus && !second && !small)box(x-5,y-5,w+10,h+17,21,null,5,m.page==='title'||record?white:orange);
      if(focus && record)box(x-6,y-6,w+12,h+18,21,null,5,gold);
      box(x,y+9,w,h,17,shadow,6,shadow);
      box(x,y+5,w,h,16,side,5,shadow);
      box(x,y,w,h,16,col,5,edge);
      line(main?'#fffbd1':second||record?'#a2a3e45c':'#ffffffae',main?5:3,x+15,y+8,w/2-15,y+8);
      if(main){
        halftone(w/2-14,y+16,-1,'#eb702c3a',(h-32)/84);
        if(focus)sheen(x+4,y+4,w-8,h-8,13,age*.25);
      }
      if(small){
        if(id==='prev'||id==='next')icon(id,0,0,ink);
        else if(m.movie){
          const a=m.movie;
          const s=id==='speed'?(a.slow?'× 0,5':'× 1'):id==='toggle'?(a.done?'Ещё раз':a.paused?'Смотреть':'Пауза'):label;
          txt(s,0,0,28,ink,w-24);
        }
        else txt(label,0,-1,37);
      }else if(second){
        line('#aaa9f03e',2,x+87,y+15,x+87,-y-15);
        icon(id,x+46,1,focus?gold:lav,.92+.1*pulse);
        txt(label,x+99,0,31,glyph,w-162,'left');
        if(focus)sel(w/2-33,0);
      }else if(id==='levels'||id==='awards'){
        icon(id,-w/2+(record?38:33),0,record?gold:ink,record?.85:.75);
        txt(label,ui.touch?24:0,0,record?28:25,glyph,w-(ui.touch?85:132));
        if(!ui.touch){
          box(w/2-54,-18,36,36,7,record?slate:ink);
          txt(id==='levels'?'L':'B',w/2-36,0,24,white);
        }
      }else if(record){
        icon(id,-63,0,gold);txt(label,29,0,27,white,w-87);
      }else if(id==='listen'){
        const playing=window.sfx.speaking;
        if(playing)box(x+28,-11,22,22,3,ink);
        else icon('play',x+39,0,ink,.62);
        txt(ui.muted?'Включить и слушать':playing?'Остановить':label,19,0,28,ink,w-82);
      }else if(look==='back'){
        const arrow=id==='back'||id==='backForm';
        if(arrow)icon('back',max(-94,x+31),0,ink,.74);
        txt(label,arrow?19:0,0,28,glyph,arrow?w-62:w-29);
      }else if(m.page==='title'){
        icon(id,x+56,1,ink,1.05+.14*pulse);
        if(id==='resume'){
          const stage=m.audit?two(g.index)+'+ · '+window.auditTitles[m.audit.n-1]:two(g.index+1)+' · '+g.title;
          txt(label.toUpperCase(),22,-14,38,ink,w-128);
          txt(stage,22,22,23,'#633510',w-128);
        }else txt(label.toUpperCase(),22,1,44,ink,w-128);
        if(focus){
          local(x-24+3*sin(t*7),0,0,()=>shape('M-23 -17L0 0L-23 17Z',gold,3));
          shine(w/2-13,y+9,13+4*sin(t*4));
        }
      }else txt(label,0,1,32,ink,w-32);
    });
  }
  function frame(title,color=gold,w=1020,top=111,bottom=809,subtitle=''){
    const x=800-w/2,height=bottom-top;
    // У стопки бланков двигаются только нижние листы. Координаты кнопок неизменны.
    const depth=1-(1-clamp(m.since/.21))**3;
    box(x+11,top+19,w,height,29,shadow,6);
    box(x+7*depth,top+12*depth,w,height,29,'#9696bb',5);
    box(x+4*depth,top+7*depth,w,height,29,'#e1dff0',5);
    box(x,top,w,height,29,gradient(top,height,'#fffae8','#fff5dc','#fffff8'),7);
    box(x+4,top+102,w-8,13,0,'#61468223');
    box(x,top,w,105,[27,27,0,0],color,6);
    box(x+4,top+4,w-8,98,[23,23,0,0],gradient(top,105,'#ffffff68','#9e294924','#ffffff00'));
    line('#fffde196',5,x+29,top+10,x+w-29,top+10);
    for(const a of [-1,1]){
      const px=800+a*(w/2-45);
      halftone(px+a*27,top+19,-a,'#35295124',.86);
      local(px,top+44,0,()=>{
        oval(0,5,16,14,'#4528545c');
        oval(0,0,15,14,ink);
        line(ink,21,0,-52,0,-2);
        line('#8986b0',13,0,-52,0,-2);
        line('#faf8ff',6,-2,-52,-2,-19);
        line('#cbcde4',5,-2,-12,-2,-7);
      });
    }
    const titleY=top+(subtitle?38:54);
    txt(title,800,titleY+3,48,'#fff8cd90',w-170);
    txt(title,800,titleY,48,ink,w-170);
    if(subtitle)txt(subtitle,800,top+80,25,ink,w-220);
  }
  function divider(y,len=815){
    c.save();c.setLineDash([12,10]);
    line('#c4bfd4',3,800-len/2,y,800+len/2,y);
    c.restore();
  }
  function settings(){
    frame('НАСТРОЙКИ');
    function level(label,y,value){
      txt(label,410,y,31,ink,440,'left');
      for(let i=0;i<5;i++){
        const n=19+i*6, top=y+23-n;
        box(966+32*i,top,23,n,5,i<value?gradient(top,n,'#7effd3','#16dc99'):'#e2def3',3);
        line(white,2,972+32*i,top+5,982+32*i,top+5);
      }
    }
    level('Общая громкость',265,ui.muted?0:ui.volume);
    level('Музыка',346,ui.music);
    divider(657);
  }
  // Короткое немое обучение. В демонстрации нет второй игровой симуляции.
  function demo(move,u){
    box(-119,-251,238,281,22,gradient(-250,280,'#b7dff5','#fff2c2'),3,'#858cc3');
    halftone(-104,-232,1,'#4e70bb33');
    box(-104,0,208,15,6,slate,3);
    line(lav,4,-94,4,94,4);
    const pose={};
    let x=0,y=0,face=1;
    if(move===0){
      x=-46*sin(2*PI*u);
      face=cos(2*PI*u)>0?-1:1;
      pose.run=1;
    }else if(move===1){
      const jump=clamp((u-.1)/.61);
      y=-328*jump*(1-jump);
      pose.air=y<0;
      pose.vy=1450*(jump-.5);
      pose.land=sin(PI*clamp((u-.71)/.14));
    }else if(move===2){
      pose.crouch=u>.13&&u<.82;
    }else{
      const lift=clamp((u-.03)/.27),drop=clamp((u-.52)/.22);
      y=-82*(1-(1-lift)**2-drop**2);
      pose.crouch=u>.33&&u<.52;
      pose.air=lift>0&&lift<1||drop>0&&drop<1;
      pose.vy=(lift-1+drop)*710;
      pose.land=sin(PI*clamp((u-.74)/.14));
      local(0,-82,0,()=>{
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
      pic(0,0,1.26,pose);
    });
  }
  function help(){
    frame('КАК ИГРАТЬ',mint,1110);
    const moves=[['←   →','Бежать'],['Пробел  /  ↑','Прыгнуть'],['↓','Присесть'],['↓  +  пробел','Спрыгнуть с тумбы']];
    const phase=m.since/1.76%4,move=Math.floor(phase);
    for(let i=0;i<4;i++){
      const y=275+74*i,lit=move===i;
      box(323,y-24,291,56,10,lit?orange:'#b4b1d3',3);
      box(323,y-(lit?25:28),291,54,10,lit?gold:gradient(y-28,54,'#ffffff','#e1e2fa'),3);
      txt(moves[i][0],469,y,i%2?25:38,ink,257);
      txt(moves[i][1],654,y,29,ink,386,'left');
    }
    local(1169,496,0,()=>demo(move,phase%1));
    divider(547,949);
    txt('Встань рядом с предметом на том же ярусе.',800,593,30,ink,998);
    txt('После четырёх смертей в комнате нажми H для подробного совета.',800,636,28,slate,998);
  }
  function form(){
    frame('ЗАЯВЛЕНИЕ НА УХОД',gold);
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
    txt('домой в 18:00.',590,349,38,ink,636,'left');
    line('#c4bfd4',2,590,399,1193,399);
    txt('Подпись сотрудника',590,439,25,slate,323,'left');
    shape('M951 449Q1020 412 1035 426Q1044 451 1022 443Q981 427 1023 410Q1101 395 1068 444Q1037 471 1058 439Q1082 446 1106 419Q1090 458 1127 429Q1109 458 1153 420Q1072 449 1128 446L1184 438',null,4,slate);
    if(m.calls>=4)txt('Проверь галочку перед подписью.',800,601,25,slate,879);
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
    local(411,305,-.06+.05*sin(3*t),()=>{
      oval(0,0,58,58,'#ebdfce',3);
      oval(0,-3,58,58,gold,3);
      cat();
    },1.14);
    txt(m.stamps>=4?'Поставь печать в красном поле.':'Выбери, куда поставить печать.',517,280,35,ink,718,'left');
    txt('Шеф, 17:59',519,332,27,slate,580,'left');
    const y=515,edge=m.seal?m.seal.edge:m.stampEdge();
    box(374,y+8,852,108,15,ink,6);
    box(374,y,edge-374,108,[15,0,0,15],gradient(y,108,'#65ffc4','#0fc293',mint),6);
    box(edge,y,1226-edge,108,[0,15,15,0],gradient(y,108,'#ff876d','#ee3152',coral),6);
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
    txt(title,247,271,31,ink,513,'left');
    txt('Причин гибели  '+g.history.length,880,271,27,slate,342);
    txt('Время  '+clockLabel(),1199,271,27,slate,246);
    divider(312,1112);
    const rows=g.history.slice(5*m.pageNo,5*m.pageNo+5);
    if(!rows.length){
      local(800,425,.08*sin(t*3),()=>{
        oval(0,0,58,58,gold,3);
        cat();
      },1.6);
      txt('Личное дело пока пусто.',800,555,39);
      txt('Первую запись можно получить даже в меню.',800,609,30,slate,1030);
    }
    for(let i=0;i<rows.length;i++){
      const r=rows[i],y=361+i*65;
      if(i%2)box(225,y-30,1152,60,11,'#7671bd11');
      if(r.clip){
        const selected=m.focus==='film'+i;
        if(selected)box(225,y-30,1152,60,11,'#ffecab',3,orange);
        icon('play',376,y,selected?ink:slate,.53);
      }
      box(236,y-27,111,53,11,r.room>0?lav:gold);
      txt(r.room>0?two(r.room):r.room<0?two(-r.room)+'+':'МЕНЮ',291,y,24,ink,98);
      txt(r.caption,r.clip?404:370,y,27,ink,r.clip?831:865,'left');
      txt('×'+r.hits,1356,y,27,'#952343',90,'right');
    }
    if(rows.length){
      divider(670,1112);
      txt((m.pageNo+1)+' / '+Math.ceil(g.history.length/5),524,730,26,slate,130);
      if(rows.some(r=>r.clip))txt('Выбери строку с треугольником, чтобы увидеть повтор.',800,805,23,slate,1065);
    }
  }
  function credits(){
    frame('АВТОРЫ',mint);
    local(473,470,0,()=>{
      oval(0,-10,106,106,'#bfede2');
      sparkle(-72,-97,.6+.25*sin(2*t));
      sparkle(80,-45,.45+.25*cos(3*t));
      oval(0,100,92,16,'#1b223b26');
      pic(0,90,1.7,{win:true});
    });
    const data=['Разработка','OpenAI Codex','Офис, герой и анимация','Оригинальная графика на холсте','Иллюстрации','Генерация изображений OpenAI','Звуковые эффекты','Программный синтез в браузере','Музыка','17:59 — Just One More Task · Suno','Голос кота','Denis · ElevenLabs'];
    for(let i=0;i<data.length;i++){
      txt(data[i],603,250+Math.floor(i/2)*69+(i%2)*32,i%2?30:24,i%2?ink:'#675a98',634,'left');
    }
    divider(664);
  }
  function levels(){
    const hint=m.buttons.some(b=>b.locked)?'Проходи комнаты и проверки по порядку, чтобы открыть следующие.':'';
    frame('ВЫБОР УРОВНЯ',gold,1426,77,860,m.persistent===false||!g.awards.persistent
      ?'Браузер не сохраняет прогресс. Не закрывай вкладку до конца смены.':hint);
    const departments=['Холл','Рабочие места','Кухня','Переговорная','Серверная','Крыша'];
    const colors=['#ffc354','#80c8ff','#ff997e','#b9acff','#78e4c1','#ffbc75'];
    for(let i=0;i<departments.length;i++){
      const first=m.buttons[i*7];
      local(first.x,first.y-46,0,()=>{
        box(-216,-20,432,40,9,ink);
        box(-208,-12,8,24,3,colors[i]);
        txt(departments[i].toUpperCase(),-187,1,24,white,334,'left');
        for(let j=0;j<3;j++)line(colors[i],4,160+j*14,9,170+j*14,-9);
      });
    }
  }
  function awards(){
    frame('ЛИЧНОЕ ДЕЛО СОТРУДНИКА',gold,1440,43,853);
    const album=g.awards,group=album.groups[m.tab],start=6*m.sheet;
    const secrets=album.groups[0].filter(item=>item.secret);
    group.slice(start,start+6).forEach((item,i)=>{
      const got=album.has(item.id),hidden=item.secret&&!got;
      const x=122+(i%2)*687,y=256+Math.floor(i/2)*164;
      const edge=got?'#21876c':hidden?'#8474bd':'#a2a3b8';
      local(x,y,0,()=>{
        box(0,5,669,148,19,'#372e5921');
        box(0,0,669,148,19,got?'#dbffec':hidden?'#f0eaff':'#f6f6fb',3,edge);
        box(2,2,122,144,[16,0,0,16],got?'#aaf4d6':hidden?'#dfd4ff':'#e6e7f2');
        line(edge,2,124,3,124,145);
        window.drawBadge(c,h,hidden?'secret':item.icon,62,74,96,got);
        if(got){
          const blink=ui.shake?sin(PI*clamp((t%3-i*.32)/.62)):0;
          if(blink>0)shine(90,40,21*blink);
          oval(99,109,18,18,mint,3);
          icon('check',99,109,ink,.65);
        }
        const title=hidden?'Секрет № '+two(secrets.indexOf(item)+1):
          item.room&&!got?'Комната '+two(item.room):item.title;
        const progress=item.progress?.();
        const status=item.room?(got?'№ '+two(item.room):'ПОДСКАЗКА'):
          progress?progress.join(' / '):item.secret?'СЕКРЕТ':'';
        const width=status==='ПОДСКАЗКА'?140:109;
        txt(title,145,38,30,hidden?'#5c408d':ink,504-(status?width+9:0),'left');
        if(status){
          box(650-width,18,width,37,10,got?'#15634c':item.secret?'#6752a2':slate);
          txt(status,650-width/2,37,20,white,width-12);
        }
        const desc=!got&&item.hint?item.hint:item.description;
        c.font='700 24px "Segoe UI",Arial,sans-serif';
        c.textBaseline='middle';c.textAlign='left';c.fillStyle=slate;
        let row='',last='';
        for(const word of desc.split(' ')){
          if(c.measureText(row+' '+word).width>502&&!last){last=row;row='';}
          row+=(row?' ':'')+word;
        }
        if(last)c.fillText(last,145,84,504);
        c.fillText(row,145,last?114:97,504);
      });
    });
    const note=m.tab===0?'Секретные достижения   '+secrets.filter(a=>album.has(a.id)).length+' / '+secrets.length:
      m.tab===1?'Отдел кадров доволен.':'По две в каждом отделе';
    txt(note,127,774,25,ink,459,'left');
    const saved=album.persistent&&m.persistent!==false;
    txt(saved?'Сохранено в этом браузере':'Не удалось сохранить весь прогресс',127,809,22,
      saved?'#276954':'#ae3342',464,'left');
    const pages=Math.ceil(group.length/6);
    if(pages>1)txt((m.sheet+1)+' / '+pages,800,789,30,ink,122);
    else{
      const count=album.total(1);
      const boasts=['Ну ошибись. Ну разочек.','Первую повешу над миской.','У меня уже пара. А у тебя?',
        'Полплана есть. Продолжай!','Дай лапу. И ещё две медали.','Ещё одну, и отпущу. Честно.','Все шесть! Увольняю себя.'];
      local(617,792,ui.shake ? .055*sin(t*3) : 0,()=>cat(count>0),.88);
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
      box(0,780,1600*a.progress,12,1,coral);
      oval(1600*a.progress,786,9,9,white,4,coral);
      txt('КЛАВИШИ',139,852,25,lav,162);
      for(const [x,caption,lit,w] of [[256,'←',a.mask&1,62],[329,'→',a.mask&2,62],[402,'↓',a.mask&4,62],[534,'ПРЫЖОК',a.jump,172]]){
        box(x-w/2,821,w,58,8,lit?gold:slate,3,lit?white:ink);
        txt(caption,x,850,w>90?25:38,lit?ink:white,w-12);
      }
      return;
    }
    if(m.page==='won')return;
    if(m.page!=='pause')backdropArt();
    box(0,m.page==='pause'?96:0,1600,900,0,'#100d28c7');
    switch(m.page){
      case 'audit':window.drawAudit(c,m,h,frame,pic);break;
      case 'form':form();break;
      case 'stamp':stamp();break;
      case 'help':help();break;
      case 'settings':settings();break;
      case 'credits':credits();break;
      case 'records':records();break;
      case 'awards':awards();break;
      case 'levels':levels();break;
      case 'pause':
        frame('ПЕРЕКУР',gold,946,146,823);
        txt(m.audit?two(g.index)+' +':two(g.index+1)+' / '+g.count,1069,337,36,ink);
        txt(clockLabel(),1069,388,32,slate);
        break;
      case 'reset':
        frame('НОВАЯ СМЕНА?',coral,994,223,702);
        txt('Начать всё сначала?',800,402,41,ink,826);
        txt('Текущая комната, смерти и досье сбросятся.',800,477,30,slate,877);
        txt('Открытые уровни и награды останутся.',800,522,27,slate,877);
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
  function event(){
    const a=m.hit;if(!a)return;
    const k=min(1,a.age/.59);
    if(k<1){
      c.save();
      c.globalAlpha=clamp((1-k)*8);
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
      c.restore();
    }
    if(m.page!=='title'||m.pranks<4)return;
    const y=853+89*((1-clamp(a.age/.15))**2+max(0,(a.age-4.24)/.26));
    local(822,y,0,()=>{
      box(-521,-33,1042,70,17,shadow,5);
      box(-521,-37,1042,68,17,'#ffe9d3',5);
      skull(-477,-2,coral);
      txt('Для начала смены нажми «Выход» или «Сбежать».',24,-2,30,'#99193d',916);
    });
  }
  return function(){
    t=m.clock;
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
    panel();
    for(const b of m.buttons)button(b);
    event();
    c.restore();
    if(!['won','pause','replay','levels','awards'].includes(m.page))counter();
  };
};
