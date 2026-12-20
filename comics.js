// Панорамные кадры ловушек меню и проверок. Координаты внутри иллюстрации — 1200 × 600.
window.makeComics=function(c,ui,h,halftone){
  'use strict';
  const {local,box,oval,line,shape,txt,light,shine,gradient,white,gold,coral,mint}=h;
  const {sin,cos,PI,max,min}=Math;
  const night='#100d26',ice='#6ff7ff';
  const colors={
    fired:gold, tie:'#ff9075', trophy:gold, exit:mint, meeting:'#aeaaff',
    stamp:'#ff8065', shock:ice, shredder:'#77f4dd', coffee:'#ffbc4c'
  };
  // Грузим только картинки текущей проверки. В одной проверке их от двух до четырёх.
  const exams=[
    {archive:mint,reprimand:'#ff636d'},
    {cheese:gold,robot:ice,leftover:'#ff94ac',mice:'#989aff'},
    {lunch:gold,flour:'#ffd0ff',donut:'#ff96be'},
    {duplicate:ice,conflict:'#ef70ff',deadline:'#ff9673'},
    {overshoot:'#99c8ff',payroll:mint}
  ];
  const panels={};
  function load(id){
    if(panels[id])return;
    const img=panels[id]=new Image();
    img.decoding='async';
    img.fetchPriority=id==='fired'?'auto':'low';
    img.src='comics/'+id+'.webp';
  }
  // На старте не конкурируем с обложкой и первой репликой за всю полосу.
  const jokes=['fired','tie','trophy','exit'];
  const byPage={help:'shredder',settings:'shock',pause:'coffee',form:'meeting',stamp:'stamp'};
  const later=[...jokes.slice(1),'meeting','stamp','shock','shredder','coffee'];
  let background;
  function prepareMenu(m){
    if(m.hit?.art&&!panels[m.hit.art])load(m.hit.art);
    if(m.page==='intro'||m.page==='title'){
      if(!m.started&&m.pranks<jokes.length)load(jokes[m.pranks]);
      else if(!m.started)load('meeting');
      // Во время комикса m.since стоит. Загрузка следующих картинок
      // должна продолжаться, даже если игрок нажал «Играть» сразу.
      if(m.page==='title'&&(m.hit||m.since>.75)&&later.length&&(!background||background.complete)){
        const id=later.shift();
        load(id);
        background=panels[id];
      }
    }else if(byPage[m.page])load(byPage[m.page]);
  }
  prepareMenu(ui.menu);
  let active=0;
  function prepare(n){
    if(n===active)return;
    if(active)for(const id of Object.keys(exams[active-1]))delete panels[id];
    active=n;
    Object.keys(exams[n-1]).forEach(load);
  }
  const border=new Path2D('M0 55L47 3L1159 0L1200 42L1192 561L1153 600L41 597L5 557Z');
  const unit=n=>max(0,min(1,n));
  let last,illustration;

  function backdrop(accent,t){
    box(-18,-18,1636,936,0,gradient(0,900,'#201535',night,'#1e1937'));
    light(800,345,1130,690,accent,.37);
    for(const dir of [-1,1])local(800,325,0,()=>{
      c.scale(dir,1);
      halftone(820,-334,-1,accent+'42',2.4);
      halftone(820,229,-1,accent+'35',2.4);
      for(let i=0;i<27;i++){
        const dy=44*i-421, length=170+108*cos(42*i)+27*sin(6*t+i);
        const w=i%4?5:21;
        const color=i%4?white+'51':accent;
        local(851,dy,Math.atan2(dy,851),()=>{
          c.scale(length,w);
          shape('M0 -1L0 1L-1 0Z',color);
        });
      }
    });
  }
  function glint(x,y,r,beat,color=gold){
    if(beat<=0)return;
    light(x,y,2*r,2*r,color,beat*.68);
    local(x,y,.18+beat*.4,()=>{
      shine(0,0,r,white);
      local(0,0,PI/4,()=>shine(0,0,r*.56,color));
    },beat);
  }
  function paper(calendar){
    shape('M-25 -26Q-1 -18 21 -37L29 19Q7 38 -21 29Z',white,3);
    shape('M-21 29Q6 21 14 14L29 19Q5 39 -21 29Z','#bcbddd');
    if(calendar)shape('M-25 -26Q-1 -18 21 -37L23 -25Q-1 -8 -24 -15Z',coral);
    for(let i=0;i<3;i++)line('#aca3bf',2,-13,10*i-6,13,10*i-12);
  }
  // Полёт начинается у предмета и продолжается за краем рамки.
  function debris(id,t){
    if(id==='trophy'){
      for(let i=0;i<34;i++){
        const x=(i%2?1150:110)+102*sin(i*8)+42*sin(4*t+i);
        const y=(i*127+t*(220+i%5*61))%785-95;
        local(x,y,i+t*4,()=>{
          c.scale(.18+.82*Math.abs(cos(t*7+i)),1);
          shape('M-7 -15L8 -10L6 15L-7 11Z',[gold,coral,white][i%3],1.6);
        });
      }
    }else if(id==='coffee'||id==='tie'){
      const coffee=id==='coffee';
      for(let i=0;i<13;i++){
        const s=t-.047*i;
        if(s<0)continue;
        // Верхние брызги летят обратно к стакану. Вправо капли стекают с подбородка.
        const right=coffee&&i%3===1;
        const x=right?705:coffee?587:167, y=right?421:coffee?315:223;
        const vx=(right?1:-1)*(472+52*(i%4)),vy=right?-114:-238-116*(i%6);
        local(x+vx*s,y+vy*s+509*s*s,Math.atan2(vy+1018*s,vx)-PI/2,()=>{
          shape('M0 -24C-3 -16 -22 13 -2 17C17 20 9 2 0 -24Z',coffee?'#873411':'#77e4ff',3);
          oval(-3,6,2.6,6,'#fffae1');
        },(.58+i%3*.27)*unit(2.4-s));
      }
    }else if(id==='shredder'){
      for(let i=0;i<14;i++){
        const s=(t+i*.13)%1.7;
        const x=955+(i%2?169:-219)*s;
        const y=471-(122+29*(i%5))*s+200*s*s;
        local(x,y,s*2+i,()=>{
          shape('M-9 -44C49 -27 -50 12 4 43L20 40C-27 4 65 -26 6 -46Z',i%3?white:coral,2);
        },unit(s*5));
      }
    }else if(['meeting','fired','stamp','archive','duplicate','deadline'].includes(id)){
      for(let i=0;i<10;i++){
        const dir=i%2?1:-1;
        const s=t-i*.073;
        if(s<=0)continue;
        const calendar=id==='meeting',side=calendar||id==='duplicate'||id==='deadline';
        const x=600+dir*(side?611+69*sin(i+s*4):217+s*(284+i%3*125));
        // Под лапой кота бумаги летят низко, из-под печати вылетают вверх.
        const y=side?(s*332+i*157)%830-130:id==='fired'?
          444-s*(198+i%4*32)+210*s*s:409-s*(413+i%4*148)+421*s*s;
        local(x,y,i+dir*3*s,()=>paper(calendar),(.6+.2*(i%4))*unit(s*8));
      }
    }
  }
  // Блики привязаны к предметам внутри конкретного кадра.
  const highlights={
    archive:[759,227],reprimand:[653,66],cheese:[238,113],robot:[694,27],
    leftover:[424,127],mice:[81,376],lunch:[122,105],flour:[102,148],
    donut:[200,440],duplicate:[1051,337],conflict:[601,132],deadline:[774,50],
    overshoot:[592,58],payroll:[194,338]
  };
  function examEffect(id,t){
    const [x,y]=highlights[id];
    glint(x,y,42,max(0,sin(6*t))**2);
    if(id==='robot'||id==='duplicate'){
      const scan=(t*.82)%1;
      const y=70+scan*450;
      local(id==='robot'?600:838,y,0,()=>{
        c.globalAlpha*=.45*sin(PI*scan);
        light(0,0,330,32,ice);
        line(ice,4,-234,0,234,0);
      });
    }else if(id==='mice'||id==='deadline'){
      const late=id==='deadline',cx=late?794:121,cy=late?166:495;
      local(cx,cy,9*t,()=>line('#e64242',5,0,11,0,late?-85:-61));
      oval(cx,cy,5,5,coral,2);
    }else if(id==='overshoot'||id==='conflict'||id==='flour'){
      for(let i=0;i<30;i++){
        const s=(t*.87+i*.316)%1,dir=i%2?1:-1;
        const x=600+dir*(431+349*s+30*sin(i));
        const y= (i*117+734*s)%725-85;
        local(x,y,i+5*t,()=>{
          c.globalAlpha*=sin(s*PI);
          if(id==='flour')oval(0,0,8,7,white);
          else if(id==='conflict')box(-11,-11,22,22,2,[ice,gold,coral][i%3],2);
          else shape('M-16 -9L10 -15L18 6L-7 14Z','#948190',3);
        });
      }
    }else if(id==='lunch'||id==='donut'||id==='cheese'){
      for(let i=0;i<6;i++)glint(40+i*220,56+57*cos(i*2),28,sin(6*t+i*3));
    }else if(id==='payroll'){
      for(let i=0;i<9;i++){
        const s=(t+i*.38)%1;
        local(65+28*sin(i*7)+33*s*s,650-633*s,4*s,()=>{
          oval(0,0,18,18,gold,3);
          oval(0,0,12,12,null,3,'#e59825');
          shine(-10,-10,5);
        },sin(PI*s));
      }
    }
  }
  function accents(id,t){
    const beat=sin(PI*t);
    if(highlights[id]){
      examEffect(id,t);
    }else if(id==='trophy'){
      glint(682,50,59,sin(t*8));
      glint(463,170,34,-cos(t*6));
    }else if(id==='shock'){
      for(const dir of [-1,1])local(dir>0?1090:136,303,0,()=>{
        c.scale(dir,1);
        for(const v of [-1,1]){
          const j=21*sin(26*t+v*dir);
          const points=[0,0,57,v*(82+j),86,v*47,148,v*151,187+j,v*121,294,v*234];
          line('#2764dc',16,...points);
          line(ice,9,...points);
          line(white,4,...points);
          glint(148,v*151,34,.6+.4*sin(11*t+dir),ice);
        }
      });
    }else if(id==='exit'){
      light(1038,90,158,92,mint,.32+beat*.27);
      for(let i=0;i<3;i++)local(1155+i*58,443,0,()=>{
        c.globalAlpha*=.25+.75*unit(sin(9*t-i));
        shape('M-31 -46H1L35 0L1 46H-31L1 0Z',mint,6);
        line(white,4,-21,-41,-2,-41,27,0);
      });
    }else if(id==='meeting'){
      // Часы на стене. Стрелка отсчитывает часы за доли секунды.
      local(847,78,13*t,()=>line('#e54245',3,0,8,0,-55));
      oval(847,78,5,5,coral,2);
    }else if(id==='shredder'){
      for(let i=0;i<3;i++)light(990+32*i,237-8*i,43,43,[mint,gold,coral][i],unit(sin(t*13-i*2)));
    }else if(id==='tie'){
      glint(663,453,41,sin(t*5));
      glint(398,206,31,-beat,ice);
    }else if(id==='coffee'){
      glint(338,212,37,sin(t*6));
      glint(873,369,27,-sin(t*6),ice);
    }else{
      glint(id==='fired'?502:905,id==='fired'?257:236,56,cos(t*6));
    }
    debris(id,t);
  }
  function banner(text,t,accent){
    const w=max(245,72+text.length*20);
    const u=unit((t-.05)/.21);
    local(800,633+63*(1-u)**2,-.034,()=>{
      c.globalAlpha*=u;
      for(const dir of [-1,1])local(dir*w,0,0,()=>{
        c.scale(dir,1);
        shape('M-22 -33L87 -26L60 13L88 47L-25 42Z','#ac193e',7);
        shape('M0 -24L38 8L1 39Z','#740f38');
      });
      box(-w,-37,w*2,95,10,night,8,night);
      box(-w,-48,2*w,94,10,gradient(-48,94,'#ff864e','#cb153c','#ff3548'),7,night);
      line('#ffcd8b',3,10-w,-41,w-10,-41);
      halftone(10-w,-31,1,'#7509346b',.72);
      halftone(w-10,-31,-1,'#7509346b',.72);
      txt(text,2,4,58,night,2*w-82,'center',11,night);
      txt(text,0,-3,58,white,2*w-82,'center',8,night);
      for(const dir of [-1,1])local(dir*(w-27),-3,.12*dir,()=>shine(0,0,16,accent));
    },.84+.16*u+.09*sin(PI*u));
  }
  function draw(a,enter,leave){
    // При недоступной картинке оставляем векторный кадр до конца этой сцены.
    if(last!==a||(!illustration&&a.age<.24)){
      last=a;
      const img=panels[a.art];
      illustration=img?.complete&&img.naturalWidth?img:null;
    }
    if(!illustration)return false;
    const id=a.art,accent=colors[id]||exams[active-1][id],motion=ui.shake!==false;
    const t=motion?a.age:.84;
    const jump=motion?(1-enter)**3:0;
    backdrop(accent,t);
    local(800,326-(id==='stamp'?104:44)*jump,0,()=>{
      c.translate(-600,-300);
      c.fillStyle=night;
      c.lineJoin='round';
      local(5,13,0,()=>{c.fill(border);c.lineWidth=28;c.strokeStyle=night;c.stroke(border);});
      for(const [color,width] of [[night,32],[white,18],[night,7]]){
        c.lineWidth=width;c.strokeStyle=color;c.stroke(border);
      }
      c.save();c.clip(border);
      c.drawImage(illustration,0,0,1200,600);
      c.restore();
      accents(id,t);
    },1-.31*jump+(motion?.027*sin(PI*enter)-.045*leave*leave:0));
    banner(a.headline,t,accent);
    return true;
  }
  return {draw,prepare,prepareMenu};
};
