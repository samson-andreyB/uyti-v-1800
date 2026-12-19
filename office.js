// Декорации рисуются один раз при входе. У дальнего плана свой холст,
// чтобы город за окнами чуть смещался при движении героя.
window.drawOffice = function drawOffice(c, theme, index = 0) {
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.rect(0, 0, 1600, 756);
  c.clip();
  let seed = 5387 + index * 2027;
  const rand = n => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296) * n;
  const ink = '#608894';
  const milk = '#fff7da';
  const dusk = theme === 5;
  const variant = index % 6;
  const moving = [];
  let panorama;

  function shade(a, b, y, h, x = 0, w = 0) {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function glow(x, y, size, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + '00');
    r(x - size, y - size, size * 2, size * 2, g);
  }
  function paint(p, fill, line, width = 3) {
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
  }
  function r(x, y, w, h, fill, radius, line, width) {
    if (!radius && !line) {
      c.fillStyle = fill;
      c.fillRect(x, y, w, h);
      return;
    }
    const p = new Path2D();
    p.roundRect(x, y, w, h, radius || 0);
    paint(p, fill, line, width);
  }
  function oval(x, y, a, b, fill, line, width) {
    const p = new Path2D();
    p.ellipse(x, y, a, b, 0, 0, 2 * Math.PI);
    paint(p, fill, line, width);
  }
  function path(d, fill, line, width) { paint(new Path2D(d), fill, line, width); }
  function stroke(d, line, width) { path(d, null, line, width); }
  function at(x, y, fn, sx = 1, sy = sx, rotation = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.scale(sx, sy);
    fn();
    c.restore();
  }

  // Цвет неба, полоса облаков, засветка у горизонта, дальние и ближние дома.
  const day = ['#3683c0','#83d5ed','#ffdf9a','#db9297','#817fa6','#5b7094'];
  const sunset = ['#5956aa','#f0778e','#ffca78','#c66682','#704e89','#484475'];
  const rain = ['#333d7f','#658ec7','#f9b9ba','#837ab4','#474a86','#393466'];
  const night = ['#171c55','#604ca8','#f890ab','#8c598e','#433475','#322d63'];
  const skies = [
    day, ['#7363aa','#f4989b','#ffe096','#ce8090','#947bae','#62618f'],
    ['#208daa','#8dd9d7','#ffe8a6','#9db8c1','#6f98ab','#55718a'], rain, sunset,
    ['#4563a2','#79bada','#ffd19e','#c7869d','#857aa7','#58628b'],
    ['#434997','#b684ce','#ffa577','#b56891','#7e5689','#4f477d'], sunset, day,
    ['#ab628f','#fb9485','#ffdf8a','#d7757b','#8e637f','#705880'], rain, night,
    day, day, rain, day, day, day, sunset, day, sunset, night, night, sunset
  ];
  const roofSkies = [sunset, ['#296bb0','#72bdd9','#ffd994','#c48097','#636993','#44497b'],
    ['#7756b2','#e362a1','#ffbc75','#bb6192','#644c91','#414078'], rain,
    ['#2f2774','#af56a5','#ff936c','#9e4884','#504285','#392a6a'], night];
  const [zenith, mid, haze, far, near, side] = dusk ? roofSkies[variant] : skies[index] || day;
  const rainy = zenith === rain[0];
  const moon = zenith === night[0];
  const sunX = dusk ? [563,1040,480,1180,940,832][variant] :
    [493,815,1132,820,783,765,816,932,1112,674,757,798][index] || 798;
  const sunY = moon ? 264 : dusk ? [364,334,376,379,424,265][variant] : 345 + (index % 3) * 21;
  const lights = [];
  const balloons=dusk&&variant===1;
  const balloon=balloons&&new Path2D('M-8 22C-55 -31 -7 -53 17 -38Q49 -20 9 22Z');
  const stripe=balloons&&new Path2D('M-3 20Q-21 -31 0 -42Q23 -30 4 20Z');

  function building(x, y, w, front) {
    const shadow = front ? side : far;
    const face = front ? near : far;
    const panel = Math.round(w * .23);
    const left = x < sunX;
    const main = left ? x : x + panel;
    const edge = left ? x + w - panel : x;
    r(x, y, w, 756-y, face);
    r(edge, y, panel, 756-y, shadow);
    r(edge, y, panel, 640-y, left ? '#282c6336' : '#653c6533');
    r(x, y, w, 3, haze);
    r(left ? x+w-3 : x, y, 3, 622-y, haze+'ad');
    const roof = rand(1);
    if (roof < .66) {
      r(x + w * .17, y - 16, w * .49, 16, face);
      r(x + w * .52, y - 16, w * .14, 16, shadow);
      r(x + w * .2, y - 18, w * .47, 3, haze+'b0');
      if (roof < .29) {
        const a = x + w * .43;
        r(a - 1.5, y - 52, 3, 36, shadow);
        r(a - 10, y - 42, 20, 2, shadow);
        if(front)lights.push([a,y-52]);
      }
    } else if (roof > .82 && front) {
      at(x+w*.6, y, () => {
        stroke('M-16 0L-10 -25L15 0M-16 0L10 -25L16 0', shadow, 3);
        path('M-17 -17V-44L0 -53L17 -44V-17Z', shadow);
        path('M-16 -44H-4V-17H-16Z', face);
        stroke('M-17 -44L0 -53L17 -44', haze+'b5', 2);
      });
    }
    const step = front ? 18 : 13;
    const band = rand(1) < .38;
    for (let b=y+12; b<635; b+=step) {
      if (band) {
        r(main+3,b,w-panel-6,step*.45,rand(1)>.64 ? '#ffe4a6ad' : '#f1bbcf61');
        r(edge+2,b,panel-4,step*.45,'#32245847');
      } else {
        for(let a=main+6; a<main+w-panel-10; a+=step*.82){
          const n=rand(1);
          if(n>.38)r(a,b,step*.42,step*.53,n>.7?'#fff3afbd':'#ffc4c362');
        }
      }
    }
    if(front && rand(1)>.53) {
      at(main,y,()=>path('M0 5H64L0 90Z M0 110L67 14V31L0 126Z','#fff7cc23'));
    }
  }

  function landmark(x,y,kind) {
    at(x,y,()=>{
      if(kind===0) {
        path('M-65 360V198H-39V144H-20V113H-10L0 8L10 113H20V144H39V198H65V360Z',far);
        path('M-65 360V198H-39V144H-20V113H-10L0 8V360Z',haze+'5a');
        for(let x=-30;x<=30;x+=11)r(x,157,5,168,'#fff5cb88');
        lights.push([x,y+8]);
      }else if(kind===1){
        // Колесо обозрения за набережной.
        for(let i=0;i<16;i++)at(0,112,()=>{
          stroke('M0 0V-101',far,2.4);
          oval(0,-104,6,6,far);
          oval(0,-106,4,3,'#fff3b7');
        },1,1,i*Math.PI/8);
        oval(0,112,101,101,null,far,5);
        oval(0,112,95,95,null,haze,2);
        stroke('M-44 285L0 112L44 285',far,8);
        oval(0,112,14,14,haze,far,5);
      }else{
        path('M-54 302L-34 160H-14V102H-6L0 0L6 102H14V160H34L54 302Z',far);
        for(let i=0;i<4;i++)r(-42-i*4,120+i*11,84+i*8,6,far,3);
        r(-50,140,100,4,haze);
        for(let i=0;i<4;i++)r(-23,171+i*21,46,5,haze+'99');
        lights.push([x,y]);
      }
    });
  }

  function skyline() {
    const sky=shade(zenith,haze,87,382);
    sky.addColorStop(.57,mid);
    r(0,0,1600,756,sky);
    if(dusk||moon)for(let i=0;i<109;i++){
      const x=rand(1600),y=100+rand(220);
      oval(x,y,.6+rand(1.3),1.2,'#fffed990');
      if(i%13===0)lights.push([x,y]);
    }
    const sunColor=moon?'#b8e4ff':'#fff496';
    glow(sunX,sunY,moon?272:492,sunColor+(rainy?'40':moon?'73':'ea'));
    if(!rainy) {
      const radius=moon?55:dusk?104:84;
      for(let j=2;j>0;j--)oval(sunX,sunY,radius+14*j,radius+14*j,sunColor+'2a');
      oval(sunX,sunY,radius,radius,shade('#ffffed',moon?'#c3eeff':'#fff7ad',sunY-radius,2*radius));
      if(moon){
        for(const [x,y,a] of [[-25,24,10],[-36,7,5],[19,-27,8],[30,-15,4],[25,28,5]])
          oval(sunX+x,sunY+y,a,a,'#aebbe649');
      }else{
        for(let i=0;i<13;i++)at(sunX,sunY,()=>{
          path('M-3 -94L-73 -610H21L3 -94Z','#fff8c422');
        },1,1,i*.475);
      }
    }
    // Кучевые облака с подсветкой со стороны солнца.
    for(let i=0;i<8;i++){
      const x=i*238 - 195 + rand(90);
      let y=228+rand(137)+(i%2)*68;
      const s=.45+rand(.77);
      if(x<sunX+75 && x+300*s>sunX-75 && Math.abs(y-sunY)<105)y=sunY+92;
      at(x,y,()=>{
        const cloud='M-42 0Q-25 -10 8 -11Q18 -27 43 -22Q56 -52 100 -39C119 -99 211 -84 213 -34Q251 -42 265 -19Q290 -20 308 -10L373 0Z';
        path(cloud,moon||rainy?'#ffd4c685':'#fffbdddc');
        at(-4,7,()=>path(cloud,shade(moon||rainy?side+'a1':haze+'63',mid+'91',-65,65)));
        stroke('M-62 7H101M-12 15H69M180 -23H329M254 -32H385M213 11H305','#fffbe089',3);
      },s,s*(rainy?.6:1));
    }
    r(0,453,1600,248,haze);
    for(let x=0;x<1600;x+=36){
      const y=355+rand(96);
      r(x,y,40,470-y,far+'54');
      r(x+6,y-8,20,8,far+'54');
    }
    for(let i=0;i<2;i++){
      if(i) {
        const lx=sunX<720?1110:446;
        landmark(lx, dusk?211:246,variant%3);
        if(index===1||index===11)landmark(1600-lx,246,variant%3);
        r(0,339,1600,321,shade(haze+'00',haze+'c7',333,265));
      }
      for(let x=-25;x<1600;){
        const w=Math.floor((i?81:44)+rand(65));
        const y=Math.floor((i?481:419)+rand(103)-(dusk?61:0));
        building(x,y,w,i);
        x+=w+rand(14);
      }
    }
    r(0,421,1600,250,shade(haze+'00',dusk?side+'91':haze+'a5',421,223));
    if(!moon&&!rainy)glow(sunX,sunY+24,390,'#ffb75998');
    if(theme<2||dusk){
      panorama=document.createElement('canvas');
      panorama.width=c.canvas.width;
      panorama.height=Math.ceil(c.canvas.height*756/900);
      panorama.getContext('2d').drawImage(c.canvas,0,0);
      c.clearRect(0,0,1600,756);
    }
  }

  // Движение за стеклом. Для повторов используем только время симуляции.
  function outside(ctx,t) {
    for(let i=0;i<lights.length;i++){
      const [x,y]=lights[i];
      const a=.5+.5*Math.sin(2.6*t+i*49);
      ctx.fillStyle=moon||y<190?'#fffcee':'#ffe596';
      ctx.globalAlpha=.19+.78*a;
      ctx.fillRect(x-2,y-2,4,4);
      ctx.fillRect(x-6*a,y-.7,12*a,1.4);
      ctx.fillRect(x-.7,y-6*a,1.4,12*a);
    }
    ctx.globalAlpha=1;
    if(balloons){
      for(let j=0;j<2;j++){
        const x=898+j*395+49*Math.sin(.22*t+j*5);
        const y=271-j*15+16*Math.sin(.6*t+j);
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(.064*Math.cos(.74*t+j));
        if(j)ctx.scale(.65,.65);
        ctx.fillStyle='#774877';ctx.fillRect(-6,30,12,8);
        ctx.beginPath();
        ctx.moveTo(-5,31);ctx.lineTo(-8,18);ctx.lineTo(8,18);ctx.lineTo(5,31);
        ctx.lineWidth=1.5;ctx.strokeStyle='#774877';ctx.stroke();
        ctx.fillStyle=j?'#4188ac':'#df666d';ctx.fill(balloon);
        ctx.fillStyle='#ffeaca';
        ctx.fill(stripe);
        ctx.fillStyle='#bc6346';ctx.fillRect(-8,19,17,4);
        ctx.restore();
      }
    }
    if(rainy){
      ctx.beginPath();
      for(let i=0;i<128;i++){
        const s=(t*(.82+(i%5)*.09)+i*.371)%1;
        const x=(i*313.17+300)%1850-208*s;
        const y=22+s*626;
        ctx.moveTo(x,y);ctx.lineTo(x-7,y+20);
      }
      ctx.strokeStyle='#e2f7ff6b';ctx.lineWidth=1.9;ctx.stroke();
    }else if(moon||variant===4){
      const k=(t*.044+.52)%1;
      const x=k*1950-120,y=295-k*146;
      ctx.beginPath();ctx.moveTo(x-128,y+10);ctx.lineTo(x,y);
      ctx.strokeStyle='#fff4c463';ctx.lineWidth=2;ctx.stroke();
      ctx.fillStyle=milk;ctx.fillRect(x-4,y-2,8,4);
    }else{
      ctx.strokeStyle=side+'bf';ctx.lineWidth=2.8;
      ctx.beginPath();
      for(let i=0;i<6;i++){
        const x=(t*37+index*112+644)%1970-i*32;
        const y=269+Math.sin(t*1.1+i)*7+(i%2?i*14:-i*8);
        const flap=7*Math.sin(t*6+i*1.54);
        ctx.moveTo(x-12,y+flap);ctx.quadraticCurveTo(x-4,y-5,x,y+4);
        ctx.quadraticCurveTo(x+4,y-5,x+12,y+flap);
      }
      ctx.stroke();
    }
  }

  function windows() {
    skyline();
    for (const x of [115, 923, 1550]) {
      at(x, 0, () => {
        path('M30 142H152L-114 645H-236Z M175 142H203L-63 645H-91Z M229 142H245L-21 645H-37Z', '#fffef83c');
        path('M385 142H512L246 645H119Z M524 142H546L280 645H258Z', '#ffffff28');
      });
    }
    r(0, 579, 1600, 60, '#93d3dc40');
    const trim=theme<2?'#456689':ink;
    const frames=theme===0&&[1,2,4].includes(variant)?[0,433,1167,1600]:[0,324,639,961,1276,1600];
    for (const x of frames) {
      r(x-17,137,34,519,shade('#6188a1','#384976',147,502),2,trim);
      r(x-11,138,20,513,shade('#b5cfd7','#73a3b8',162,480));
      r(x+(x<sunX?8:-11),140,4,504,'#fff1c6');
      r(x+17,143,6,510,'#39356640');
      r(x-12,166,24,107,shade('#35336f91','#572f6600',166,107));
      for(const y of [187,609])oval(x-2,y,3,3,trim);
    }
    r(0, 78, 1600, 93, '#a8d5d5', 0, ink);
    r(0, 156, 1600, 7, '#def3e9');
    r(0, 173, 1600, 15, '#588b9c3d');
    r(0, 635, 1600, 60, '#96bfc6', 0, ink);
    r(0, 629, 1600, 18, '#d7e8dd', 0, ink);
    r(0, 631, 1600, 5, '#fff4cb');
    r(0, 648, 1600, 10, '#7aa4b6');
    r(0, 677, 1600, 12, ink);
    for (const x of [0, 1505]) {
      r(x, 65, 95, 626, '#9ccacf', 0, ink);
      r(x + 4, 74, 72, 612, '#c2e5dd');
      r(x + 64, 74, 12, 612, '#e1efe1');
      r(x, 143, 94, 21, '#608b9a55');
      r(x, 656, 95, 30, '#6994a6');
    }
    if(theme>1)return;
    // Потолок с панелями и отражающей кромкой.
    r(0,94,1600,66,shade('#344271','#7186ae',94,70));
    for(let i=-1;i<13;i++){
      const x=141*i;
      stroke('M'+x+' 95L'+(x*.79+168)+' 159','#27355f7a',4);
    }
    r(0,146,1600,22,'#42547a');
    r(0,151,1600,6,'#a7c7d7');
    r(0,168,1600,45,shade('#49305d60','#4a376600',168,45));
    for (const x of [0,1505]){
      r(x,94,95,597,shade('#56668e','#81a5b2',125,530),1,'#515473');
      r(x+6,117,73,520,'#add5d0',3);
      r(x+18,121,6,512,'#e1f1d8',2);
      r(x+73,130,6,501,'#ffe7b0',2);
      r(x-3,105,101,80,'#688fa3',6,'#475678');
      r(x-3,165,101,8,'#b3d5d9');
      for(let j=0;j<5;j++)r(x+18,119+j*8,57,4,'#486083',2);
      for(let j=0;j<3;j++)r(x-3,590+j*10,103,7,'#6a8da4');
      r(x,188,95,120,shade('#46517d99','#35518e00',188,118));
    }
    for(let i=0;i<4;i++){
      const x=242+i*372;
      oval(x,121,32,8,'#3a4462');
      oval(x,124,26,6,milk);
      glow(x,124,58,'#ffec9380');
    }
  }

  function floor(light = '#bed6d1', shadow = '#90b7c8') {
    r(0, 688, 1600, 68, shade(shadow, light, 688, 31));
    for (let x = -100; x < 1800; x += 250) {
      stroke('M' + x + ' 688L' + (x * 1.4 - 320) + ' 757', '#546a852f', 3);
    }
    r(0, 725, 1600, 2, '#536d8038');
    r(0, 727, 1600, 2, '#fffad440');
    if (theme === 0 || theme === 1) {
      for (const x of [121, 447, 766, 1085, 1404]) {
        at(x, 688, () => path('M0 0H229L104 68H-125Z', '#fff4be83'));
      }
      r(0,688,1600,68,shade('#3b407096','#655c860a',688,49));
      r(0,737,1600,19,shade('#2b346000','#28245562',737,19));
    }
  }

  function plant(x, y, s) {
    at(x, y, () => {
      oval(0, -4, 85, 10, '#51799145');
      for (const [dx, dy, rot, size] of [[-24,-170,-0.98,0.93],[7,-180,-0.33,1.3],[15,-143,0.86,1.24],[3,-189,0.4,1],[-28,-126,-1.34,1],[9,-118,1.24,0.92],[-13,-113,-0.48,1]]) {
        stroke('M0 -76Q' + dx + ' -90 ' + dx + ' ' + dy, '#558786', 5);
        at(dx, dy, () => {
          path('M0 0C-51 -21 -16 -93 5 -96Q37 -75 29 -41L19 -38L28 -33Q23 -5 0 0Z',shade('#5eb782','#24677d',-91,91),'#3a7776');
          path('M0 -3Q9 -48 5 -93C-6 -89 -15 -73 -20 -56L-10 -52L-24 -47Q-31 -21 0 -3Z',shade('#cee57f','#3db6a0',-98,90));
          stroke('M0 0Q7 -42 5 -76M3 -22L-14 -36M5 -32L17 -43M5 -51L-10 -65','#417d7779',2);
          stroke('M-16 -63Q-8 -86 4 -93','#fff6afac',3);
        }, size, size, rot);
      }
      path('M-57 -96H57L42 -11Q41 0 30 0H-30Q-41 0 -42 -11Z', '#afcfd4', ink);
      path('M-53 -88H19L15 -19Q13 -11 1 -11H-39Z', '#f3e7d2');
      r(-61, -106, 122, 23, '#f3e7d2', 6, ink);
      r(-54, -102, 65, 6, milk, 3);
      path('M-54 -81H53L51 -70H-52Z', '#668ba256');
      stroke('M-47 -61L48 -61M-41 -27H42','#d09775',4);
      path('M-45 -54H44L41 -34H-42Z','#5999aa');
      stroke('M-32 -44L-24 -36L-16 -45L-8 -36L0 -44L8 -36L16 -45L24 -36L32 -44','#ffe7a9',3);
    }, s);
  }

  function pendant(x, y, s = 1) {
    at(x, y, () => {
      stroke('M0 0V-330', ink, 5);
      path('M-62 1L-200 500H200L62 1Z', shade('#ffe896ae', '#fff7cb00', 0, 500));
      r(-14, -52, 28, 16, '#6d5775', 4);
      oval(0, 0, 23, 18, '#fff6be', ink);
      path('M-61 0Q-50 -43 0 -43Q50 -43 61 0Z', shade('#887293','#473857',-43,40),'#4a4563');
      path('M-50 -6Q-37 -40 2 -39Q19 -38 24 -6Z',shade('#ffd07b','#d66c4e',-40,33));
      stroke('M-35 -20Q-27 -30 -15 -31','#ffeca2',4);
      r(-67, -6, 134, 11, '#ffa952', 5, '#7c5363');
      r(-62,0,124,6,'#fffcd6',3);
      glow(0,7,122,'#ffda658c');
      oval(0,7,21,10,milk);
    }, s);
    pulseLight(x,y+7*s,109*s,88*s,'#fff29197',1.64);
    pulseLight(x,y+74*s,86*s,199*s,'#ffd56d4f',1.64);
  }

  function sofa(x, y) {
    at(x, y, () => {
      const line = '#a27373';
      oval(253, -4, 298, 13, '#5d749449');
      for (const leg of [30, 462]) r(leg, -44, 22, 43, '#a87e72', 4, '#916e69');
      r(20, -171, 476, 138, '#c37d66', 31, line);
      for (const side of [32, 259]) {
        r(side, -171, 224, 124, '#ec9e6d', 25, line);
        r(side + 3, -168, 218, 91, '#ffbf78', 23);
        r(side + 14, -165, 186, 6, '#ffdb91', 4);
        for (const u of [67, 151]) {
          oval(side + u, -122, 8, 8, '#d48d65');
          oval(side + u, -124, 6, 6, '#ed9b69', line, 2);
        }
        r(side, -86, 224, 46, '#e6906d', 13, line);
        r(side + 3, -84, 218, 24, '#ffbb73', 11);
        r(side + 8, -82, 205, 5, '#ffdb93', 4);
      }
      r(4, -52, 502, 29, '#d8816a', 13, line);
      at(112, -116, () => {
        r(-45, -35, 90, 70, '#68b9b9', 11, ink);
        path('M-38 -19L-16 5L4 -17L24 5L41 -14', null, '#b7e5d6', 8);
      }, 1, 1, -0.22);
      for (const arm of [-13, 455]) {
        r(arm, -114, 68, 91, '#e99069', 18, line);
        r(arm + 2, -112, 63, 53, '#ffbb74', 16);
        r(arm + 11, -109, 43, 6, '#ffde95', 3);
      }
    });
  }

  function cup(x, y) {
    at(x, y, () => {
      oval(15, -16, 11, 10, null, ink, 5);
      r(-16, -32, 32, 32, '#fbefd9', 5, ink);
      r(-7, -22, 14, 10, '#f4a875', 5);
    });
  }
  function laptop(x, y) {
    at(x, y, () => {
      path('M-54 -8L-70 -82H60L75 -8Z', '#91b5c5', ink);
      path('M-62 -76H-7L-42 -16H-49Z', '#b8d7d9');
      oval(2, -48, 12, 12, '#def2e9');
      r(-56, -10, 178, 10, '#edf0dc', 5, ink);
    });
  }

  function crest(x,y,s) {
    at(x,y,()=>{
      oval(0,0,66,66,'#454468','#b77862',5);
      oval(0,0,60,60,null,'#ffcf77',4);
      path('M-42 -34L-18 -24Q0 -30 18 -24L42 -34L38 4Q36 28 0 34Q-36 28 -38 4Z',shade('#ffe299','#e89363',-34,64));
      path('M-30 -9L-6 -4Q-22 8 -30 -9M30 -9L6 -4Q22 8 30 -9M-6 7H6L0 13Z','#64506e');
      stroke('M-14 16Q-8 22 0 13Q8 22 14 16M-36 9L-48 6M-36 13L-48 17M36 9L48 6M36 13L48 17','#64506e',3);
    },s);
  }

  function lobbyClock(x,y,s,hour=6) {
    at(x,y,()=>{
      oval(4,8,74,74,'#30295566');
      oval(0,0,74,74,shade('#ffe598','#ce7361',-76,144),'#524e72',5);
      oval(0,0,62,62,shade('#ebc399','#fff8c8',-61,112),'#6b5262',4);
      for(let j=0;j<12;j++)at(0,0,()=>r(-2,-55,4,j%3?7:13,'#665169',2),1,1,j*Math.PI/6);
      stroke('M0 -43V0','#564364',6);
      at(0,0,()=>stroke('M0 0V-29','#564364',8),1,1,hour*Math.PI/6);
      oval(0,0,8,8,'#805771');
      path('M-46 -34Q-27 -62 12 -58L-57 15Q-61 -14 -46 -34Z','#ffffff59');
    },s);
    moving.push((ctx,t)=>{
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate((Math.floor(t)+8)*Math.PI/30);
      ctx.fillStyle='#be5e66';
      ctx.fillRect(-1.6,-53*s,3.2,68*s);
      ctx.restore();
    });
  }

  function pennants(y,count) {
    const pos=x=>y+87*Math.sin(x/1600*Math.PI);
    const flag=new Path2D('M-24 0H24L0 48Z');
    const fold=new Path2D('M-13 9H13L0 32Z');
    for(let i=0;i<count;i++){
      const x=(i+.5)*1600/count;
      const col=['#f59470','#ffd472','#66c8b7','#df7b8a'][i%4];
      const base=pos(x),angle=.17*Math.cos(x/1600*Math.PI);
      if(!dusk){
        at(x,base,()=>{
          paint(flag,col,'#715677',2);
          paint(fold,'#fff1bb85');
        },1,1,angle);
      }else{
        moving.push((ctx,t)=>{
          ctx.save();ctx.translate(x,base);ctx.rotate(angle);
          const wind=Math.sin(t*4.2-i*.57);
          ctx.transform(1,0,.2*wind+.14,.9+.1*wind,0,0);
          ctx.fillStyle=col;ctx.fill(flag);ctx.strokeStyle='#715677';ctx.lineWidth=2;ctx.stroke(flag);
          ctx.fillStyle='#fff1bb85';ctx.fill(fold);
          ctx.restore();
        });
      }
    }
    stroke('M0 '+y+'Q800 '+(y+174)+' 1600 '+y,'#675376',5);
  }

  function hangingGarden(x,y,s) {
    at(x,y,()=>{
      stroke('M-50 0L0 -179L50 0M0 -179V-376','#795877',4);
      path('M-56 -10H56Q48 55 0 55Q-48 55 -56 -10Z','#ca725f','#885668');
      path('M-52 -4H29Q20 59 -17 49Q-47 41 -52 -4Z','#ffb56a');
      r(-59,-12,118,16,'#ffe091',6,'#99635c');
      for(let i=-1;i<=1;i++){
        const length=3+Math.floor(rand(4));
        for(let j=0;j<length;j++){
          at(i*(53+4*Math.sin(j))+8*Math.sin(i+j),-22+j*20,()=>{
            path('M0 0Q-25 -14 -25 3Q-27 21 3 28Q31 4 21 -3Q15 -11 0 0Z',j%2?'#64b38a':'#83c677','#447879',2);
            stroke('M0 0L3 19','#d3e683',2.5);
          },1-j*.07,1-j*.07,.3*Math.sin(j+i*2));
        }
      }
      for(let i=-3;i<=3;i++)at(i*14,-18,()=>{
        path('M0 0Q-25 -24 0 -62Q24 -35 0 0Z',i%2?'#448f84':'#94ca71','#447879',2);
        stroke('M0 -3V-41','#e6e89190',3);
      },1,1,i*.45);
    },s);
  }

  function cafeTable(x) {
    at(x,713,()=>{
      oval(0,-2,166,10,'#54779b42');
      path('M-118 0L-84 -91H-63L-98 0Z M118 0L84 -91H63L98 0Z','#c79f81','#896e69');
      r(-162,-97,324,20,'#ffd5ab',7,'#987872');
      r(-158,-94,316,6,milk,3);
      laptop(-34,-97);
      cup(108,-97);
      r(-156,-77,312,6,'#613a675c');
    });
    steam(x+108,580);
  }

  function woodPanel(x,w) {
    r(x,95,w,594,shade('#694566','#bb755c',100,545),1,'#563953',6);
    for(let a=x+8;a<x+w-9;a+=29){
      r(a,97,5,590,'#49295350');
      r(a+5,97,4,590,'#ffde9840');
    }
    for(const a of [x+9,x+w-15])r(a,98,6,585,'#ffda82');
    for(const b of [155,656])r(x,b,w,8,'#efb16e');
  }
  function reception(x) {
    at(x,702,()=>{
      oval(0,0,334,14,'#41336359');
      r(-286,-149,572,148,shade('#47869a','#32526f',-130,128),16,'#483b5d',4);
      for(let a=-260;a<=260;a+=20)r(a,-145,6,131,'#34466a77',3);
      for(const b of [-128,-25])r(-285,b,570,6,'#e0ad74');
      crest(0,-77,.85);
      r(-306,-167,612,28,shade('#ffedb9','#d47951',-167,28),7,'#704f62',4);
      r(-301,-163,602,7,milk,4);
      at(-132,-166,()=>display(0,0,true),.77);
      cup(0,-167);
      for(let i=0;i<4;i++){
        r(127+12*(i%2),-182-i*15,96,15,i%2?'#b7666c':'#55939d',3,'#5c526e',2);
        r(132+12*(i%2),-178-i*15,84,7,milk,1);
      }
    });
    steam(x,502);
  }

  function glowWindows(){
    if(!rainy && !moon){
      const x=sunX;
      at(x,154,()=>{
        const beam=shade('#fffaad6b','#ffdd9321',0,602);
        path('M-105 0H104L-298 602H-580Z M137 0H182L-186 602H-251Z M194 0H204L-154 602H-169Z',beam);
        path('M353 0H598L231 602H-41Z M666 0H714L349 602H311Z','#fff8bc22');
      });
      glow(x,sunY,264,'#fff5b847');
      pulseLight(x,sunY,285,240,'#fff6b04c',1.21);
      const sunbeam=new Path2D('M-64 0H59L-283 589H-510Z M85 0H101L-220 589H-245Z');
      moving.push((ctx,t)=>{
        ctx.save();
        ctx.translate(x+27*Math.sin(.42*t),170);
        ctx.globalAlpha=.079+.034*Math.cos(.79*t);
        ctx.fillStyle='#fff2ae';ctx.fill(sunbeam);
        ctx.restore();
      });
    }else{
      r(0,96,1600,660,shade('#1c205740','#2c215699',100,656));
      for(const x of [198,1373])glow(x,267,254,'#ffd66c57');
      glow(sunX,434,472,'#94d4ff58');
    }
    for (const x of [0,1600])r(x?1280:0,96,320,660,shade('#22215d38','#23418100',0,0,x,x?-320:320));
    r(0,534,1600,222,shade('#40375e00','#3a2f5b52',534,222));
  }

  function lobby() {
    windows();
    floor();
    switch(variant){
      case 0:
        sofa(365,710);
        cafeTable(1096);
        plant(166,710,1.08); plant(1372,719,.96); plant(1458,726,.61);
        pendant(227,258); pendant(1363,284); pendant(1252,221,.67);
        // Латунный профиль и подвесные часы в главном холле.
        for(const x of [639,961])r(x-7,150,14,435,'#ffcc7b72');
        r(796,105,8,108,'#685472');
        lobbyClock(800,211,.88);
        break;
      case 1:
        for(const x of [252,1348]) {
          woodPanel(x-133,266);
          lobbyClock(x,294,1.23);
          plant(x,704,1.02);
        }
        sofa(548,706);
        for(const x of [519,1081])pendant(x,238,.84);
        break;
      case 2:
        for(const x of [0,325,1275,1600])plant(x,705,1.43);
        reception(804);
        pennants(140,21);
        hangingGarden(193,293,1.08); hangingGarden(1404,293,1.08);
        for (const x of [493,1107])pendant(x,241,.82);
        break;
      case 3:
        blinds(94,169,228,18);blinds(1280,169,228,18);
        for(const x of [473,1128]) {
          at(x,0,()=>{
            r(-60,139,120,286,'#2d4d7b',6,'#404668',4);
            path('M-60 401H60V463L0 432L-60 463Z','#2d4d7b');
            stroke('M-54 164V451L0 425L54 451V164','#ffcb79',4);
            crest(0,300,.68);
          });
        }
        sofa(213,709);cafeTable(1090);
        plant(1393,724,1.23);
        for(const x of [205,1395])pendant(x,265);
        break;
      case 4:
        woodPanel(0,508);woodPanel(1092,508);
        for(const x of [267,1334]) {
          r(x-172,191,344,505,'#593e5f',9,'#e1a571',5);
          r(x-154,233,308,451,shade('#a5a2af','#555374',230,447),5,'#4a4064',6);
          for(let a=-1;a<=1;a+=2){
            at(x,233,()=>{
              path('M6 17H142V430H6Z',shade('#d3b792','#a86567',11,430),'#8f6060');
              path('M6 190L142 44V145L6 291Z M6 319L142 173V197L6 343Z','#fff4ba5e');
              stroke('M20 420V32H128V420','#8a545d',4);
            },a,1);
          }
          r(x-40,198,80,23,'#2e2c57',6);
          for(let i=0;i<5;i++)oval(x-26+i*13,209,4,4,i===2?'#ffee97':'#8c6c7a');
          glow(x,204,62,'#ffc4665c');
        }
        plant(551,721,.91);plant(1049,721,.91);
        pendant(800,266,1.43);
        break;
      case 5:
        woodPanel(1030,570);
        reception(1205);
        for(let i=0;i<4;i++){
          at(1178+i%2*228,292+Math.floor(i/2)*126,()=>{
            r(-110,-63,220,125,'#454468',8,'#7d7388');
            r(-100,-53,200,104,shade('#347891','#66b0bb',-52,103),4);
            if(i%3===0)crest(0,0,.61);
            else for(let j=0;j<8;j++)r(-83,-40+j*10,rand(96)+43,5,j%2?'#78e0d1':'#adddd4',2);
            for(let j=0;j<12;j++)r(-100,-49+j*8,200,2,'#273e6a30');
            oval(90,56,3,3,'#a4ffd7');
          });
        }
        glow(1304,337,333,'#4bfdff4d');
        plant(172,709,1.15); plant(911,708,.89);
        lamp(334,212); lamp(1268,175);
        break;
    }
    glowWindows();
  }

  function lamp(x, y) {
    at(x, y, () => {
      stroke('M-120 0V-200M120 0V-200', ink, 4);
      r(-158, -20, 316, 29, '#5e7499', 7, '#434c73');
      r(-151,-18,302,5,'#adc7da',2);
      r(-152, -9, 304, 15, '#fffaba', 5);
      path('M-148 6H148L267 314H-267Z', shade('#fffada79', '#fffada00', 6, 308));
      glow(0,5,157,'#fff19342');
    });
    pulseLight(x,y+7,213,58,'#fffbc77e',1.6);
  }
  function blinds(x, y, w, n) {
    r(x, y, w, n * 16, '#6d969d66');
    for (let i = 0; i < n; i++) {
      r(x, y + i * 16, w, 11, '#deebdc', 4);
      r(x, y + i * 16 + 9, w, 4, '#93bdbe', 2);
    }
    for (const a of [x + 38, x + w - 38]) r(a, y, 4, n * 16, '#567c8c42');
    r(x + w - 32, y, 3, n * 16 + 81, '#739d9e');
    r(x + w - 35, y + n * 16 + 69, 9, 18, ink, 4);
  }
  function swivel(x, y, color, s = 1) {
    at(x, y, () => {
      oval(0, -4, 101, 9, '#446b944a');
      stroke('M0 -96V-30M-70 -17L0 -31L70 -17M0 -29V-13', ink, 14);
      for (const w of [-70, 0, 70]) oval(w, -10, 10, 10, '#7b9ba8', ink);
      r(-83, -113, 166, 27, color, 12, ink);
      stroke('M-54 -104H-88V-155H-71M54 -104H88V-155H71', ink, 10);
      r(-77, -233, 154, 119, color, 31, ink);
      r(-75, -231, 150, 88, '#fffae02e', 29);
      r(-67, -222, 130, 103, null, 24, '#567a922f');
      r(-45, -191, 89, 15, '#5e8093', 7);
      r(-15, -186, 30, 94, '#88a7b6', 8, ink);
      r(-9, -179, 6, 69, '#b2c7cb', 3);
    }, s);
  }
  function display(x, y, back) {
    at(x, y, () => {
      r(-21, -56, 42, 52, '#a2b9c9', 4, ink);
      r(-58, -9, 116, 10, '#c5d5d4', 4, ink);
      r(-117, -183, 234, 143, '#819bad', 13, ink);
      if (back) {
        r(-103, -170, 206, 117, '#99b1c3', 9);
        for (let i = 0; i < 13; i++) r(-52 + i * 8, -161, 4, 12, ink);
        r(-27, -110, 54, 89, '#b0c5d1', 7, ink);
      } else {
        r(-107, -173, 214, 116, '#667e99', 6);
        for (let i = 0; i < 9; i++) {
          r(-97 + (i % 4) * 11, -162 + i * 11, 40 + rand(82), 5, ['#8ad6cb', '#c4d1ec', '#f7d494'][i % 3], 2);
        }
        path('M30 -171H96L23 -59H-43Z M103 -165V-123L61 -59H34Z', '#fff8e21c');
        r(89, -51, 15, 5, '#a1efc9', 2);
        r(69, -79, 45, 37, '#ffda85', 2);
      }
    });
  }
  function cabinet(x,w) {
    // Картотека с папками, разделителями и табличками на корешках.
    const cols=['#eb977b','#dfba83','#75a9af','#828fc5','#a27589'];
    r(x,153,w,545,'#73536c',9,'#51465d',4);
    for(let i=0;i<5;i++){
      const y=243+i*104;
      r(x+10,y-80,w-20,84,shade('#453a5f','#87627a',y-80,80));
      for(let j=x+18;j<x+w-37;j+=26){
        const hue=cols[Math.floor(rand(5))], h=48+rand(27);
        r(j,y-h,24,h,hue,3,'#574961',2);
        r(j+3,y-h+5,18,14,'#efe3c4',2);
        r(j+6,y-h+10,11,3,'#a59493');
        oval(j+12,y-11,4,4,'#674863');
        r(j+2,y-h+2,3,h-4,'#fff8cd47');
      }
      r(x+6,y,w-12,13,'#c18669',4,'#654664');
      r(x+9,y+1,w-18,3,'#f3c585');
    }
    r(x-5,145,w+10,22,'#ba826d',4,'#663f56');
    r(x-1,151,w+2,4,'#f4cb90');
    r(x,162,w,531,shade('#532f6a1a','#312c5a6e',165,520));
  }

  function pinboard(x) {
    at(x,313,()=>{
      r(-320,-126,640,252,'#a76859',9,'#655276',4);
      r(-305,-111,610,222,'#d79865',4,'#f4ca89',6);
      for(let i=0;i<8;i++){
        const color=[milk,'#ffb987','#83cecb','#fed379'][i%4];
        at(-220+(i%4)*144,-90+(i>>2)*93,()=>{
          r(-54,5,111,85,'#75445c46',3);
          r(-55,0,110,85,color,2);
          for(let j=0;j<4;j++)r(-42,23+j*11,35+rand(47),5,'#67537669',2);
          oval(0,5,6,6,'#ad4757','#6a4859',2);
          oval(-1,3,2,2,milk);
        },1,1,rand(.3)-.15);
      }
    });
  }

  function workstation(dx,reverse=false,luminous=false) {
    at(dx,0,()=>{
      r(0,490,715,143,shade('#7cbabb','#5493ab',490,103),17,ink);
      r(3,497,709,8,'#b8dcd7');
      for(const x of [70,632]){
        r(x,579,21,129,'#cbdedb',5,ink);
        r(x-9,698,39,12,ink,4);
      }
      r(28,569,652,44,'#495f83b8');
      stroke('M171 595Q221 681 302 600Q346 671 386 608','#494469',5);
      r(0,557,715,28,'#d78d6a',5,'#865978');
      r(3,562,709,6,milk);
      r(516,586,152,117,'#7c94b0',4,ink);
      for(const h of [591,628,664]){
        r(521,h,142,33,'#cadee1',3,ink,2);
        r(568,h+8,48,7,ink,3);
      }
      for(const x of [195,460]){
        const back=!luminous && (reverse?x===195:x===460);
        display(x,557,back);
        if(!back){
          glow(x,451,139,luminous?'#68ffff9d':'#80fff63a');
          moving.push((ctx,t)=>{
            const k=(t*.46+x*.227+dx)%1;
            ctx.fillStyle=luminous?'#9cfdff9e':'#c3fff962';
            ctx.fillRect(dx+x-98,389+k*90,180,2);
            if(Math.sin(t*5+x)>.3)ctx.fillRect(dx+x+94,505,10,5);
          });
        }
      }
      cup(644,557); steam(dx+644,521);
      for(let i=0;i<3;i++){
        r(30+18*i,550-i*9,88,9,i%2?'#eec97c':'#b87883',2,'#765979',2);
        r(32+18*i,552-i*9,81,4,milk,2);
      }
      swivel(reverse?390:260,724,luminous?'#574b86':dx>500?'#9972a5':'#3f959d');
    });
  }

  function desks() {
    windows();
    floor();
    switch(variant){
      case 0:
        blinds(94,169,544,6);
        blinds(961,169,545,9);
        workstation(0); workstation(885,true);
        lamp(323,207);lamp(1277,207);
        plant(800,707,.89);
        break;
      case 1:
        cabinet(-7,443);cabinet(1156,450);
        // Лестница архива.
        at(294,702,()=>{
          for(let y=-475;y<0;y+=59)r(-86,y,170,13,'#af876b',4,'#745473');
          for(const x of [-89,77])r(x,-505,18,510,'#d5a077',7,'#785673',4);
        },1,1,.161);
        cafeTable(809);
        pendant(797,268,1.3);
        plant(1093,722,1.03);
        break;
      case 2:
        for(const x of [185,385,1320,1513])plant(x,699,1.05+rand(.45));
        for(const x of [88,290,476,1243,1463])hangingGarden(x,223+rand(74),.7+rand(.48));
        workstation(453,true);
        pendant(795,209,.81);
        break;
      case 3:
        blinds(90,168,288,16);
        pinboard(1085);
        plant(244,706,1.13);
        workstation(743);
        swivel(522,709,'#b2747e',.86);
        lamp(429,220);lamp(1123,156);
        break;
      case 4:
        for(const x of [0,1325])cabinet(x,275);
        workstation(190,true,true);workstation(944,false,true);
        for(const x of [354,1223])pendant(x,261,.91);
        break;
      case 5:
        for(const x of [665,918])r(x,162,20,526,'#536089');
        workstation(-90,false,true);workstation(975,true,true);
        for(const x of [303,1297]){
          lamp(x,203);
          glow(x,395,336,x<800?'#70fff378':'#ff9ccd79');
        }
        for(const x of [671,929])plant(x,694,.88);
        break;
    }
    glowWindows();
  }

  function tiles(x, y, w, h, size, fill, seams) {
    r(x, y, w, h, fill);
    for (let a = x; a < x + w; a += size) r(a, y, 3, h, seams);
    for (let b = y; b < y + h; b += size) r(x, b, w, 3, seams);
  }
  // Часы, вода, пар и механика рисуются поверх кэша, под игровыми объектами.
  function pulseLight(x, y, w, h, color, speed) {
    const halo = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    halo.addColorStop(0, color);
    halo.addColorStop(1, color.slice(0, 7) + '00');
    moving.push((ctx, t) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(w, h);
      ctx.globalAlpha = .58 + Math.sin(t * speed + x) * .36;
      ctx.fillStyle = halo;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    });
  }

  function ambience(tint, light) {
    r(0, 96, 1600, 660, tint);
    r(0, 96, 1600, 148, shade('#291b5559', '#24185300', 96, 148));
    for (const x of [0, 1600]) {
      r(x ? 1330 : 0, 96, 270, 660, shade('#28134b55', '#25134800', 0, 0, x, x ? -270 : 270));
    }
    moving.push((ctx, t) => {
      ctx.fillStyle = light;
      for (let i = 0; i < 29; i++) {
        const a = i * 41.1, f = (a + t * (.065 + i % 4 * .013)) % 1;
        const x = (137 + i * 571) % 1560 + 26 * Math.sin(t * .58 + a);
        const y = 257 + (i * 127) % 452 - f * 139;
        const size = i % 3 + 1.4;
        ctx.globalAlpha = .52 * Math.sin(Math.PI * f);
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
    });
  }

  function steam(x, y) {
    moving.push((ctx, t) => {
      ctx.save();
      ctx.strokeStyle = '#fff6db';
      for (let j = 0; j < 5; j++) {
        const f = (t * .52 + j * .4 + (j % 2) * .1) % 1;
        const a = x + j * 10 - 18 + Math.sin(t * 3 + j) * 8;
        const b = y - f * 61;
        ctx.globalAlpha = .51 * Math.sin(f * Math.PI);
        ctx.lineWidth = 3 + f * 6;
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.bezierCurveTo(a - 14, b - 17, a + 14, b - 20, a + 5, b - 33);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function jars(x, y, count) {
    at(x, y, () => {
      r(-41, 5, count * 58 + 28, 27, '#673d6140', 5);
      r(-45, 0, count * 58 + 28, 16, '#ce875d', 4, '#885670');
      r(-41, 1, count * 58 + 16, 5, '#ffdb91', 2);
      for (let j = 0; j < count; j++) {
        const h = 63 + rand(27), a = j * 58;
        r(a - 23, -h, 46, h, '#ffefd4', 9, '#815e71');
        r(a - 20, -h + 9, 40, h - 13, ['#b07358', '#e89e61', '#95b3a5'][j % 3], 6);
        r(a - 22, -h - 5, 44, 13, '#977176', 4, '#755967', 2);
        r(a - 16, -h + 12, 6, h - 24, '#ffeac17d', 4);
        oval(a, -h / 2, 11, 9, '#fff0bd');
      }
    });
  }

  function coffeeBar() {
    r(509, 180, 594, 218, '#613d6261', 18);
    stroke('M579 185V94M1018 185V94', '#785760', 7);
    r(500, 167, 598, 217, '#c37b55', 15, '#835766', 6);
    r(516, 182, 566, 186, shade('#2c565c', '#547677', 186, 168), 6, '#ffcf7e', 4);
    at(800, 284, () => {
      const chalk = '#ffefbd';
      path('M-282 80L-108 -103H-74L-257 80Z M132 80L267 -62V-21L171 79Z', '#d2f3ce0f');
      for (const dx of [-245, 113]) {
        for (let j = 0; j < 4; j++) {
          const y = j * 29 - 53;
          r(dx, y, j % 2 ? 85 : 63, 6, '#e3e3bb9c', 3);
          r(dx + 99, y, 29, 6, '#ffd386b5', 3);
        }
      }
      stroke('M-53 -24H49Q46 35 18 42H-21Q-49 35 -53 -24Z M48 -14C92 -35 79 16 39 15M-61 53H58', chalk, 6);
      stroke('M-21 -45Q-12 -54 -21 -65M-3 -39C12 -54 -14 -62 1 -76M18 -41Q30 -53 20 -64', '#ffe4aabf', 4);
      path('M-12 -5Q-10 -16 0 -7Q12 -16 12 -5Q11 3 0 11Q-14 3 -12 -5Z', '#ef9786');
      stroke('M-74 -44L-91 -58M-77 -19H-102M74 -45L91 -60M78 -20H103', '#ffbc77', 4);
    });
    at(823, 510, () => {
      r(-120, -72, 196, 72, shade('#304164', '#9496a6', -57, 55), 8, '#5e5370');
      r(-138, -76, 19, 76, '#c6b6a6', 4, '#715470');
      r(75, -76, 19, 76, '#c6b6a6', 4, '#715470');
      stroke('M100 -85H123V-63L139 -40', '#62657c', 7);
      stroke('M97 -86H120V-69', '#e0cfba', 3);
      r(-140, -114, 236, 59, shade('#f09b6d', '#a54847', -106, 51), 14, '#714e68');
      r(-136, -65, 228, 5, '#71375377');
      r(-130, -110, 211, 7, '#ffca95', 4);
      for (const x of [-91, -21, 48]) {
        oval(x, -84, 16, 16, '#eadab6', '#805766');
        at(x, -84, () => stroke('M0 5V-10', '#8e6864'), 1, 1, rand(2) - 1);
        r(x - 9, -55, 18, 12, '#a2a3a5', 2, '#505770');
        cup(x, -11);
      }
      r(-139, -13, 235, 13, '#b8c5c6', 5, '#666381');
    });
    oval(969, 510, 34, 3, '#4d284235');
    cup(962, 510);
    steam(961, 476);
    glow(801, 341, 215, '#ffd89447');
    pulseLight(803, 464, 138, 73, '#ffb84b67', 1.84);
  }

  function bakery() {
    for (let i = 0; i < 16; i++) {
      const red = i % 2;
      r(i * 100, 100, 100, 118, shade(red ? '#eb9571' : '#ffebc1', red ? '#b3435d' : '#eca880', 132, 85), [0, 0, 37, 37], '#b47277', 3);
      r(i * 100 + 3, 184, 94, 29, '#9a416831', [0, 0, 29, 29]);
    }
    r(0, 218, 1600, 89, shade('#72295047', '#71235000', 218, 89));
    r(0, 349, 1600, 88, '#3c6476');
    for (let i = 0; i < 40; i++) r(i * 40, 353 + i % 2 * 40, 40, 40, '#fcf2ce');
    at(795, 296, () => {
      oval(8, 11, 130, 130, '#82456a44');
      oval(0, 0, 133, 133, '#e5bd78', '#975272', 6);
      oval(0, 0, 115, 115, '#755374', '#fff5c3', 5);
      for (let i = 0; i < 24; i++) {
        at(0, 0, () => oval(0, -124, 4, 4, '#fff6c1'), 1, 1, i * Math.PI / 12);
      }
      // Крендель на эмалированной вывеске.
      const pretzel = 'M-48 54C36 9 2 -109 70 -42C149 37 15 86 -55 46C-139 11 -28 -115 -23 -40Q-20 1 43 53';
      stroke(pretzel, '#b47265', 30);
      stroke(pretzel, '#efbc80', 24);
      stroke(pretzel, '#ffdb9d', 7);
      glow(0, 0, 200, '#ffbd723b');
    });
    moving.push((ctx, t) => {
      ctx.save();
      ctx.translate(795, 296);
      for (let i = 0; i < 24; i++) {
        const f = .56 + .4 * Math.sin(t * 3 - i * Math.PI / 3);
        ctx.globalAlpha = f;
        ctx.fillStyle = '#fff8ab46';
        ctx.beginPath(); ctx.arc(0, -124, 6 + f * 5, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = '#fffbe4';
        ctx.beginPath(); ctx.arc(0, -124, 4.7, 0, 2 * Math.PI); ctx.fill();
        ctx.rotate(Math.PI / 12);
      }
      ctx.restore();
    });
    for (const x of [233, 1030]) at(x, 510, () => {
      r(0, -176, 350, 176, shade('#907481', '#6c637f', -176, 166), 12, '#8a5a70');
      r(8, -169, 334, 9, '#ffe4ad', 4);
      for (const y of [-105, -36]) {
        for (let i = 0; i < 5; i++) {
          const dx = i * 62 + 49;
          const icing = ['#fc98a2', '#ffedb9', '#7f4e62'][(i + (y < -40 ? 0 : 1)) % 3];
          oval(dx, y, 27, 4, '#42294866');
          r(dx - 23, y - 32, 46, 33, shade('#da6e53', '#f7be69', y - 29, 21), 15);
          r(dx - 23, y - 35, 46, 17, icing, 9);
          for (let k = -1; k < 2; k++) oval(dx + k * 13, y - 22, 8, 8, icing);
          r(dx - 13, y - 31, 15, 4, '#fff3ccad', 3);
        }
        r(12, y, 327, 9, '#ebbc8b', 4);
      }
      r(7, -168, 336, 145, '#9ae0ed22', 10, '#a6d9d5');
      path('M134 -165H214L116 -26H36Z M233 -165H264L167 -26H136Z', '#fbf7da44');
      r(-9, -20, 367, 20, '#ed9481', 5, '#a56572');
    });
  }

  function kitchenWindow(fish) {
    r(433, 149, 734, 304, '#6d6c80', 38, '#53607c', 5);
    r(441, 157, 718, 288, '#99cfd4', 32, '#f5e3b2', 4);
    c.save();
    const pane = new Path2D();
    pane.roundRect(457, 171, 686, 259, 18);
    c.clip(pane);
    if (fish) {
      r(450, 160, 700, 280, shade('#87eadb', '#396d9c', 169, 248));
      for (let i = 0; i < 52; i++) {
        const x = 440 + rand(720);
        at(x, 447, () => {
          path('M0 0Q-40 -46 -11 -78Q2 -95 -4 -125Q35 -92 11 -72Q-9 -45 15 0Z', i % 2 ? '#28678786' : '#37868693');
        }, .27 + rand(.59));
      }
      for (let i = 0; i < 18; i++) oval(452 + i * 42, 430, 40, rand(25), '#73b5af');
      at(981, 407, () => {
        path('M-41 0V-63H-53L-30 -92L-6 -63H-18V-44H18V-63H6L29 -92L53 -63H41V0Z', '#588e9f');
        path('M-52 -63H-6L-30 -92Z M6 -63H53L29 -92Z', '#e59881');
        path('M-29 0V-51M28 0V-51M-8 0V-11A8 8 0 0 1 8 -11V0', null, '#386a8b', 9);
      });
      for (const x of [522, 645, 871, 1085]) at(x, 412, () => {
        stroke('M0 0Q-16 -23 -9 -52M-8 -19L-29 -32V-41M-10 -25L8 -38L11 -66M11 -47L23 -52', '#e88f82', 9);
      }, .6 + rand(.46));
      for (let i = 0; i < 26; i++) oval(461 + i * 28, 420, 10 + rand(16), 6 + rand(10), i % 2 ? '#a4d5ba' : '#739aac');
      path('M517 170H630L722 416H575Z M744 163H760L876 402H830Z', shade('#fff8c25f', '#dfefb100', 169, 236));
      const body = new Path2D('M-21 0Q0 -30 29 0Q1 28 -21 0L-42 14Q-35 0 -42 -13Z');
      moving.push((ctx, t) => {
        ctx.save();
        ctx.clip(pane);
        for (let i = 0; i < 7; i++) {
          const f = (t * (.022 + .003 * i) + .38 * i) % 1;
          const x = i % 2 ? 1190 - f * 788 : 401 + f * 788;
          ctx.save();
          ctx.translate(x, 234 + (i * 54) % 151 + 6 * Math.sin(f * 20 + i));
          ctx.scale((i % 2 ? -1 : 1) * (.93 + .07 * Math.sin(t * 9 + i)), .85);
          ctx.fillStyle = i % 2 ? '#f6c288' : '#d8edc2';
          ctx.fill(body);
          ctx.fillStyle = '#ec733e88';
          ctx.fillRect(-7, -10, 6, 20);
          ctx.fillStyle = '#417389';
          ctx.fillRect(13, -3, 4, 4);
          ctx.restore();
        }
        ctx.strokeStyle = '#d6ffff77';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 22; i++) {
          const f = (t * .18 + .21 * i) % 1;
          const x = 517 + i % 4 * 183 + Math.sin(17 * f + i) * 10;
          const y = 428 - f * 265, radius = 2 + i % 5;
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, 2 * Math.PI);
        }
        ctx.stroke();
        ctx.restore();
      });
    } else {
      at(0, -160, skyline);
      r(440, 159, 720, 276, shade('#829fc677', '#b9ddd378', 170, 235));
      for (const x of [673, 928]) r(x, 163, 13, 284, '#8db4c4', 2, '#536f8b');
      moving.push((ctx, t) => {
        ctx.save();
        ctx.clip(pane);
        ctx.strokeStyle = '#ecffff98';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 44; i++) {
          const x = 450 + (i * 217) % 703;
          const y = 154 + (t * (142 + i % 5 * 36) + i * 73) % 312;
          ctx.moveTo(x, y);
          ctx.lineTo(x - 6, y + 20);
        }
        ctx.stroke();
        ctx.restore();
      });
    }
    r(446, 168, 711, 42, shade('#172c694a', '#172c6900', 169, 39));
    r(460, 425, 672, 8, '#d3ffff77');
    path('M625 170H705L530 432H450Z M727 170H750L576 432H552Z M1082 170H1137L964 432H905Z', '#ffffff29');
    c.restore();
  }

  function noodleBar() {
    r(391, 116, 817, 355, '#784d67', 9, '#68465e', 7);
    for (let i = 0; i < 10; i++) r(400 + i * 81, 113, 12, 354, '#dc846b59');
    for (let i = 0; i < 5; i++) {
      const x = 420 + i * 152;
      r(x + 6, 126, 146, 252, '#50355471', [0, 0, 12, 12]);
      r(x, 120, 146, 244, shade('#963859', '#d97565', 144, 193), [0, 0, 12, 12], '#9c4a59', 3);
      r(x + 2, 342, 142, 6, '#ffd597bb', 1);
    }
    at(795, 255, () => {
      oval(0, 0, 79, 79, '#fcd697');
      oval(0, 0, 68, 68, null, '#b85e54', 4);
      path('M-54 -5H54Q36 38 19 38H-19Q-36 38 -54 -5ZM-16 42H16V48H-16Z', '#bf6352');
      stroke('M-17 -12Q-27 -22 -18 -33M-4 -12Q-14 -22 -4 -33M8 -12Q-1 -24 7 -33M-33 -30L50 -50M-30 -37L45 -57', '#bf6352', 4);
    });
    for (const x of [348, 1252]) {
      at(x, 245, () => {
        stroke('M0 -88V-155M0 81V164', '#ad6567', 7);
        r(-18, -103, 36, 206, '#885462', 6, '#764e67');
        r(-68, -92, 136, 184, shade('#f98153', '#f99164', -94, 186), 63, '#97515b');
        oval(0, 0, 50, 88, '#ffb55e');
        for (let j = -6; j <= 6; j++) {
          const s = 65 - Math.max(0, Math.abs(j) - 3) ** 2 * 2.8;
          r(-s, j * 13, s * 2, 4, '#a9585680', 2);
        }
        glow(0, 0, 153, '#ffec8a89');
        pulseLight(x, 244, 215, 287, '#ffbe4d77', 2.2);
      });
    }
    for (const x of [605, 973]) at(x, 510, () => {
      r(-85, -61, 170, 61, shade('#efcfac', '#bc9192', 0, 0, -67, 140), 14, '#845873');
      r(-109, -50, 28, 12, '#a97579', 6, '#79536b');
      r(81, -50, 28, 12, '#a97579', 6, '#79536b');
      r(-88, -66, 176, 12, '#eed4bf', 4, '#79536b');
      r(-67, -50, 8, 41, '#ffe6d2', 4);
      r(-51, -50, 4, 41, '#ffe6d2', 2);
      r(-82, -11, 164, 6, '#ac6a7382', 3);
      steam(x, 441);
    });
  }

  function kitchen() {
    const [tile, oak, cabinet, wash] = [
      ['#b2cec3', '#b57253', '#568988', '#ffc5811f'],
      ['#77c6cf', '#bf7282', '#ec9a82', '#fff4bd22'],
      ['#7abbcf', '#769ab2', '#addbd7', '#accde52e'],
      ['#d3a090', '#bd8472', '#88bdab', '#ffd49a2b'],
      ['#db997d', '#924e4c', '#9c5761', '#ffbc8233'],
      ['#5ca3ac', '#64949f', '#abddc6', '#9de6e532']
    ][variant];
    tiles(0, 96, 1600, 430, 50, tile, '#ffeed453');
    for (let x = 0; x < 1600; x += 50) {
      for (let y = 96; y < 510; y += 50) {
        if (rand(1) < .3) r(x + 3, y + 3, 47, 47, '#fffed821');
      }
    }
    floor(variant === 2 || variant === 5 ? '#a4cdcd' : '#f5cb97', '#635978');
    for (let x = 86; x < 1600; x += 320) {
      at(x, 691, () => path('M-42 0H44L-33 65H-157Z', '#fff9b736'));
    }
    r(0, 528, 1600, 163, '#6d5775');
    for (let x = 0; x < 1600; x += 160) {
      r(x, 532, 158, 143, oak, 5, '#855a66');
      r(x + 7, 573, 143, 92, shade('#ffdbb846', '#ffdbb815', 593, 73), 3, '#4d344634', 2);
      r(x + 11, 576, 136, 4, '#63325959');
      r(x + 12, 663, 135, 4, '#ffd38e61');
      r(x + 5, 544, 148, 25, '#ffdcbc14', 3);
      r(x + 54, 554, 56, 9, '#6a375a6c', 4);
      r(x + 52, 550, 56, 9, '#ffefbf', 4, '#6c525c', 2);
    }
    r(0, 535, 1600, 148, shade('#44255691', '#52336006', 535, 86));
    r(0, 676, 1600, 10, '#40214f79');
    r(0, 681, 1600, 4, variant === 2 || variant === 5 ? '#74dce577' : '#ffc88589');
    r(0, 510, 1600, 29, '#f1ccac', 5, '#85516c');
    r(0, 513, 1600, 7, '#fff4c9');
    r(0, 495, 1600, 14, '#63416445');
    if (variant !== 1) {
      for (const x of [0, 192, 1216, 1408]) {
        r(x, 98, 191, 246, cabinet, 8, '#5e5e71');
        r(x + 12, 110, 167, 224, shade('#fff9d937', '#fff9d901', 0, 0, x + 17, 179), 4, '#59426155');
        r(x + 13, 114, 6, 219, '#43305633', 2);
        r(x + 15, 326, 163, 4, '#fff9d933', 2);
        r(x + 16, 113, 156, 5, '#fff9c542', 2);
        const a = x + (x % 1216 ? 28 : 148);
        r(a + 3, 270, 15, 58, '#60405866', 7);
        r(a, 264, 15, 58, '#f5e1ab', 7, '#726378', 2);
      }
      for (const x of [0, 1216]) {
        r(x, 345, 384, 9, '#feefb3', 4);
        r(x, 352, 384, 147, shade('#fff0a38f', '#ffdba000', 352, 147));
      }
    }
    if (!variant) coffeeBar();
    if (variant === 1) bakery();
    if (variant === 2 || variant === 5) kitchenWindow(variant === 5);
    if (variant === 4) noodleBar();
    if (variant === 3) {
      lobbyClock(800, 246, 1.02);
      jars(492, 316, 3);
      jars(996, 316, 3);
      r(420, 356, 742, 8, '#756376', 3);
      for (const x of [478, 548, 620, 1040, 1103]) at(x, 355, () => {
        stroke('M-4 -4L0 55', '#758094', 7);
        if (x === 620) r(-18, 35, 36, 42, '#d6d6c7', 5, '#757389');
        else oval(0, 55, 14, 21, '#d6d6c7', '#757389');
      });
    }
    if (variant === 2 || variant === 3) {
      at(780, 501, () => {
        stroke('M-39 4V-50A42 42 0 0 1 45 -50V-39', '#536180', 20);
        stroke('M-39 4V-50A42 42 0 0 1 45 -50V-39', '#cedcda', 13);
        r(-109, 0, 255, 12, '#deece3', 3, '#667587');
      });
      cup(969, 510);
    }
    if (variant === 0 || variant === 3) {
      const x = variant ? 111 : 1221;
      at(x, 0, () => {
        r(0, 216, 282, 494, '#7291a5', 23, '#63566f');
        for (const [y, h] of [[218, 172], [398, 301]]) {
          r(3, y, 255, h, shade('#f4eed2', '#abbfc7', y, h, 0, 177), 19, '#6c6271');
          r(19, y + 22, 14, 86, '#94b0bb', 7, ink);
          r(231, y + 19, 9, h - 40, '#fff7de', 4);
        }
        for (const [a, y, color, angle] of [[126, 281, '#f7b990', .13], [173, 435, '#f7d574', -.22], [83, 480, milk, .16]]) {
          at(a, y, () => {
            r(-31, 0, 62, 67, color, 2, '#b69587', 2);
            oval(0, 1, 8, 8, '#d57369', '#ab6e76');
            for (let i = 0; i < 3; i++) r(-22, i * 9 + 21, 40 - i * 5, 4, '#92747c99', 2);
          }, 1, 1, angle);
        }
      });
      plant(variant ? 1381 : 202, 726, 1.17);
    } else if (variant !== 1) {
      if (variant === 2) {
        for (let i = 0; i < 6; i++) {
          const y = 499 - 8 * i;
          r(1011, y, 147, 11, '#cee1ce', 7, '#7898a3', 2);
        }
        moving.push((ctx, t) => {
          const f = (t * .57) % 1;
          const y = 460 + Math.min(f * f * 112, 41);
          ctx.fillStyle = '#d1f6fc';
          ctx.beginPath(); ctx.ellipse(825, y, 4, 3 + f * 6, 0, 0, 2 * Math.PI);
          ctx.globalAlpha = Math.min(1, (1 - f) * 2.5);
          ctx.fill();
          ctx.globalAlpha = 1;
        });
      }
      if (variant !== 2) jars(152, 500, 3);
      jars(1308, 500, 3);
      plant(variant === 4 ? 1458 : 153, 712, 1.02);
    }
    if (variant !== 4) {
      for (const x of [391, 1209]) {
        if (variant === 5) hangingGarden(x + (x < 800 ? -93 : 93), 213, .78);
        else {
          glow(x, 282, 200, '#fff1aa62');
          pendant(x, 235, .88);
        }
      }
    }
    if (variant === 5) {
      pulseLight(800, 293, 512, 231, '#77ebf847', .94);
      glow(800, 433, 343, '#4cecfe57');
      path('M462 435H1143L1285 687H340Z', shade('#80ffed75', '#86dfec00', 439, 216));
    } else if (variant === 2) {
      glow(800, 332, 377, '#a0ebff52');
      path('M453 427H1146L1311 756H373Z', shade('#aae8ff41', '#aae8ff16', 431, 305));
    } else {
      path('M0 96H683L195 756H0Z M699 96H766L318 756H240Z', shade('#fff7ab36', '#ffe8a005', 121, 572));
    }
    r(0, 520, 1600, 236, shade('#49245300', '#301a564d', 515, 187));
    ambience(wash, '#fff2a1');
  }

  function briefing() {
    woodPanel(310, 980);
    r(409, 211, 815, 313, '#5022425e', 7);
    r(395, 190, 815, 313, '#96acac', 10, '#7b5462', 4);
    r(406, 201, 793, 290, shade('#cedada', '#ffefc6', 199, 282), 5, ink);
    // На доске нарисован план полёта в космос.
    at(842, 361, () => {
      const pen = '#6f8eab';
      for (let i = 0; i < 3; i++) r(-173, -90 + i * 60, 476, 2, '#5771942b');
      for (let i = 0; i < 4; i++) {
        r(-136 + i * 58, 15 - i * 26, 34, 79 + i * 26, '#76b4aa91', 4, '#73a6a6', 4);
      }
      stroke('M-174 -121V96H307M-149 -12L-107 -48L-51 -29L58 -124M60 -91V-124H26', pen, 5);
      stroke('M-391 -81H-273M-390 -57H-315M-390 -34H-250M-390 -10H-334', '#8a989c', 6);
      at(220, -36, () => {
        path('M-27 21Q-38 -53 0 -87Q36 -60 27 21L19 37H-19Z', '#f7eccd', pen, 5);
        stroke('M-26 7L-46 36V58L-17 37M26 7L46 36V58L17 37M-21 -48H21M-17 46H17', pen, 5);
        oval(0, -13, 14, 14, '#80c3c6', pen, 5);
        stroke('M-9 57V99M3 62V79M15 54V89', '#e58d6d', 5);
      }, 1, 1, .61);
      for (const [x, y, color, a] of [[-347, 69, '#facc61', .11], [-292, 57, '#ffb290', -.18], [-241, 85, '#80c7ce', .11]]) {
        at(x, y, () => {
          r(-27, -27, 55, 55, '#58487854');
          r(-30, -30, 55, 55, color);
          r(-30, -30, 55, 10, '#6d424a1a');
          r(-21, -6, 32, 4, '#79507080', 2);
          r(-21, 4, 24, 4, '#79507080', 2);
        }, 1, 1, a);
      }
    });
    r(692, 484, 216, 18, '#b8c8bc', 4, ink);
    r(802, 477, 65, 8, '#b64b54', 4);
    r(730, 477, 65, 8, ink, 4);
    path('M440 205H636L447 486H408V257Z M664 205H716L529 486H477Z', '#ffffff40');
    lamp(425, 157);
    lamp(1175, 157);
    glow(425, 218, 234, '#ffbe6e7c');
    glow(1175, 218, 234, '#ffbe6e7c');
  }

  function exchange() {
    r(0, 100, 1600, 172, '#433c69', 5, '#533657', 6);
    r(0, 248, 1600, 14, '#ce9771');
    r(0, 255, 1600, 5, '#ffdf95');
    for (let i = 0; i < 8; i++) {
      const x = 16 + i * 200, col = (i % 3) ? '#80cfb9' : '#f89b87';
      r(x, 108, 168, 126, shade('#242652', '#433562', 108, 120), 8, '#75627c');
      glow(x + 78, 201, 114, col + '35');
      for (let j = 0; j < 5; j++) {
        const h = 9 + rand(59), dx = x + 16 + j * 28;
        r(dx, 192 - h, 22, h, col + 'be', 3);
        r(dx, 192 - h, 22, 4, '#e8ffff79', 2);
      }
      for (let j = 0; j < 4; j++) r(x + 14 + j * 35, 205, 28, 9, j ? '#a695c767' : col, 3);
    }
    moving.push((ctx, t) => {
      ctx.fillStyle = '#fff4bd';
      for (let i = 0; i < 8; i++) {
        const n = Math.floor(t * 1.8 + i * 1.63) % 4;
        ctx.fillRect(30 + i * 200 + n * 35, 205, 28, 9);
      }
    });
  }

  function conferenceCall() {
    r(0, 96, 1600, 592, shade('#34315e', '#595192', 90, 490));
    glow(790, 367, 644, '#5ccfff86');
    r(315, 174, 977, 361, '#28265579', 16);
    r(0, 100, 1600, 42, '#232045', 5);
    for (const x of [154, 1441]) {
      r(x - 106, 154, 212, 506, '#484672', 12, '#2b305c');
      r(x - 92, 161, 184, 496, '#403b6e', 10, '#686199');
      r(x - 103, 134, 212, 8, '#7bddf4', 4);
      glow(x, 144, 151, '#8ee5fa7d');
    }
    r(307, 135, 977, 6, '#79d8f6', 3);
    r(307, 158, 977, 361, '#4b4c85', 16, '#363464', 6);
    r(321, 172, 949, 331, shade('#2e427d', '#486692', 175, 316), 9, '#919ed1');
    tiles(326, 176, 938, 323, 54, '#273e7211', '#69a3c22a');
    for (const x of [154, 1441]) {
      lobbyClock(x, 242, .72, x < 800 ? 8 : 3);
      lobbyClock(x, 380, .72, x < 800 ? 11 : 5);
      for (const y of [308, 446]) r(x - 31, y - 4, 62, 6, '#8ec7e4ba', 3);
    }
    at(791, 342, () => {
      const land = shade('#85dfd6', '#53a7bd', -120, 239);
      path('M-384 -90L-346 -122L-310 -111L-262 -129L-251 -119L-282 -95L-250 -72L-209 -91L-212 -69L-242 -39L-256 -15L-281 -25L-283 -6L-249 12L-225 -3L-160 26L-170 61L-187 68L-211 122L-219 96L-217 63L-239 43L-242 22L-266 16L-296 -4L-325 -52L-329 -87L-372 -71Z M-209 -120L-159 -143L-113 -137L-148 -109L-181 -88Z', land);
      path('M-83 -36L-92 -53L-54 -70L-51 -92L-16 -125L4 -106L-11 -86L17 -102L54 -109L78 -92L170 -128L213 -116L229 -128L279 -111L342 -94L361 -74L294 -78L277 -47L252 -59L231 -30L194 -12L192 7L174 8L154 -4L115 41L93 -2L66 -13L35 -7L7 -45L-28 -44L-2 -26L-62 -43L-82 -27L-30 -25L15 14L41 6L20 39L17 58L-15 109L-35 106L-47 43L-90 35L-107 8L-105 -6Z M-91 -63L-103 -85L-90 -89L-77 -67Z M252 -13L285 -44L277 -23L254 -2Z', land);
      path('M199 97L225 62L291 55L320 91L289 114L258 93L217 113Z M130 29L234 36L258 51L182 39Z', land);
      stroke('M-259 -48Q-119 -164 6 -68Q117 -138 205 -45L253 81M-259 -48L-197 63Q-126 -43 6 -68', '#ffea9bba', 3);
    });
    pulseLight(789, 325, 534, 294, '#5ecdfa53', 1.19);
    const nodes = [[532, 294], [594, 405], [797, 274], [996, 297], [1044, 423]];
    for (const [x, y] of nodes) {
      glow(x, y, 80, '#7aeaffd8');
      oval(x, y, 8, 8, '#fff5cb');
    }
    path('M560 175H665L458 501H353Z M703 175H729L522 501H496Z M1134 175H1242L1035 501H927Z', '#cbf6fb1d');
    const links = new Path2D('M532 294Q672 178 797 274Q908 204 996 297L1044 423M532 294L594 405Q665 299 797 274');
    moving.push((ctx, t) => {
      ctx.save();
      ctx.strokeStyle = '#fffccf';
      ctx.lineWidth = 5;
      ctx.setLineDash([6, 126]);
      ctx.lineDashOffset = -t * 64;
      ctx.stroke(links);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#d5ffee';
      ctx.lineWidth = 3;
      for (const [x, y] of nodes) {
        const f = (t * .57 + x * .014) % 1;
        ctx.beginPath();
        ctx.arc(x, y, f * 35 + 8, 0, Math.PI * 2);
        ctx.globalAlpha = .7 * (1 - f);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function curtains() {
    for (const x of [0, 1600]) at(x, 94, () => {
      path('M0 4H466Q416 230 146 341L237 615H0Z', shade('#64365a', '#685095', 4, 600), '#553d68', 5);
      for (let i = 0; i < 5; i++) {
        const a = i * 90, b = i * 29, d = i * 45;
        path('M'+a+' 8h79Q'+(a*.84+90)+' 174 '+(b+25)+' 340L'+(d+42)+' 613h-29L'+b+' 340Q'+(a*.78+50)+' 161 '+a+' 8Z',
          shade('#b96597', '#563969', 117, 207));
        stroke('M'+(b+4)+' 355L'+(d+21)+' 611', '#c186b852', 7);
      }
      stroke('M461 8Q416 230 146 341L237 615', '#df9b96', 7);
      path('M0 0H463Q364 169 213 98Q63 189 0 124Z', shade('#6c406d', '#a06594', 0, 91), '#65476f', 4);
      stroke('M0 108Q65 170 213 82Q372 150 453 24', '#dda879', 6);
      r(-3, 326, 167, 28, '#d59a70', 7, '#75547c');
      r(0, 330, 152, 8, '#ffe4a3', 4);
      stroke('M150 343Q193 356 197 421', '#df9b96', 6);
      path('M185 419Q206 397 221 459L191 468Z', '#d09077', '#774866', 3);
      oval(197, 415, 11, 11, '#eaba79', '#9d6474');
    }, x ? -1 : 1, 1);
    glow(791, 293, 356, '#e5c4ff45');
    pulseLight(798, 266, 206, 166, '#d8eaff6d', 1.05);
    moving.push((ctx, t) => {
      ctx.fillStyle = '#fefcff';
      for (let i = 0; i < 28; i++) {
        const x = 472 + i * 268 % 654, y = 182 + i * 73 % 103;
        const size = 1.1 + (1 + Math.sin(t * 2.6 + i * 8)) * 1.8;
        ctx.globalAlpha = size / 6;
        ctx.fillRect(x - size, y - .74, 2 * size, 1.48);
        ctx.fillRect(x - .74, y - size, 1.48, 2 * size);
      }
      ctx.globalAlpha = 1;
    });
    path('M1033 98L625 688H306L904 97Z M1131 98L723 688H672L1080 98Z', '#b0dcff22');
  }

  function directorsOffice() {
    r(0, 95, 1600, 595, shade('#682f55', '#d1634a', 100, 572));
    for (const x of [0, 1097]) {
      r(x, 628, 506, 60, '#724055', 4, '#4d2847');
      r(x, 657, 506, 5, '#d38764');
      for (let y = 110; y < 630; y += 132) {
        r(x, y, 506, 129, shade('#482545', '#8f474e', y, 130), 4, '#602f46', 5);
        let dx = x + 7;
        while (dx < x + 445) {
          const w = 17 + rand(26), h = 65 + rand(54);
          const col = ['#7d495c', '#9c574c', '#a7625f', '#594765', '#60758a'][Math.floor(rand(5))];
          r(dx, y + 124 - h, w, h, col, 4, '#562942', 2);
          r(dx + 3, y + 139 - h, w - 6, 11, '#f4bd8982', 2);
          r(dx + 3, y + 99, w - 6, 5, '#f4bd8994', 2);
          dx += w + 2;
        }
        r(x, y + 123, 506, 12, '#a35f48', 3, '#69324b');
        r(x, y + 123, 506, 4, '#f5ae74');
      }
    }
    glow(813, 428, 369, '#ffaa51ab');
    pulseLight(803, 361, 326, 395, '#fdae527b', 1.72);
    for (let i = 0; i < 29; i++) at(803, 382, () => {
      path('M-4 -99L-30 -402L16 -402L3 -99Z', '#ffd6842d');
    }, 1, 1, i * Math.PI * 2 / 29);
    for (const x of [445, 1083]) {
      r(x, 111, 77, 584, '#a65c4c', 6, '#582d49', 6);
      r(x + 3, 112, 71, 573, shade('#ffda81', '#995449', 0, 0, x + 7, 68));
      for (let i = 0; i < 3; i++) r(x + 15 + i * 19, 186, 9, 468, '#894441a1', 4);
      r(x - 21, 116, 121, 55, '#cb8048', 9, '#794251');
      r(x - 12, 129, 100, 9, '#ffe087', 5);
      glow(x + 40, 205, 170, '#ffb64b84');
    }
    for (const x of [589, 1019]) at(x, 96, () => {
      path('M-56 4H56V308L0 375L-56 308Z', shade('#a42943', '#6c2c51', 130, 224), '#fcc26a', 6);
      stroke('M-45 22V298L0 356L45 298V22', '#ffbf78', 3);
      // Знак кота на штандартах.
      path('M-24 172Q0 130 24 172Q39 200 3 193Q-39 202 -24 172Z', '#eeb66c');
      for (const a of [-29, -10, 10, 29]) oval(a, Math.abs(a) > 20 ? 149 : 133, 8, 12, '#eeb66c');
    });
    for (const x of [251, 1341]) {
      pendant(x, 238, .83);
      glow(x, 278, 230, '#ffb4496b');
    }
  }

  function boardroom() {
    const nightRoom = variant === 3 || variant === 4;
    if (variant !== 3 && variant !== 5) windows();
    floor(nightRoom ? '#8974ae' : '#d79183', nightRoom ? '#514069' : '#883f5d');
    if (!variant) briefing();
    if (variant === 1) {
      for (const x of [100, 1119]) blinds(x, 166, 380, 7);
      path('M864 167H998L391 756H147Z M1041 167H1080L520 756H469Z', '#fff0bd31');
      lamp(327, 172);
      lamp(1273, 172);
      glow(327, 196, 254, '#fff4ae69');
      glow(1273, 196, 254, '#fff4ae69');
    }
    if (variant === 2) exchange();
    if (variant === 3) conferenceCall();
    if (variant === 4) curtains();
    if (variant === 5) directorsOffice();
    if (variant === 0 || variant === 1 || variant === 3) {
      for (const x of [151, 1450]) plant(x, 716, variant === 3 ? .91 : 1.25);
    }
    if (variant === 1 || variant === 4) {
      for (const x of [360, 1237]) {
        at(x, 709, () => sofa(-242, 0), .86);
      }
    } else {
      for (const x of [458, 762, 1066]) swivel(x, 697, nightRoom ? '#524979' : '#945a61', .94);
      r(306, 582, 988, 30, nightRoom ? '#28284b' : '#713d54', 9);
      for (const x of [344, 1172]) r(x, 591, 82, 120, '#a6796c', 5, '#855f69');
      r(261, 568, 1078, 29, nightRoom ? '#766794' : '#bf7257', 9, '#583954');
      r(271, 573, 1058, 6, nightRoom ? '#9eb6df' : '#ffd89d', 4);
      for (const x of [516, 1126]) {
        r(x, 556, 96, 11, '#744c63', 3);
        r(x + 4, 558, 87, 5, '#f1dedb');
        r(x + 6, 549, 90, 8, '#60849f', 2);
      }
      cup(481, 568);
      laptop(959, 568);
      cup(1250, 568);
      if (!variant) steam(1251, 531);
      if (variant !== 5) for (const x of [362, 1115]) swivel(x, 731, nightRoom ? '#585887' : '#6995a2');
    }
    const tints = ['#f785601c', '#fff4be14', '#f2a0a223', '#6546a928', '#422f843b', '#b03a5629'];
    r(0, 351, 1600, 405, shade('#361c5900', nightRoom ? '#17144273' : '#3f21575c', 390, 345));
    ambience(tints[variant], nightRoom ? '#a8ebff' : '#ffeb99');
  }

  function serverRack(x, y, w, h, light) {
    const frame = '#30315b', face = '#616695';
    r(x + 13, y, w, h, '#272654', 8, frame, 5);
    r(x, y, w, h, shade('#718fbb', '#494880', y, h), 8, frame, 4);
    r(x + 6, y + 6, w - 12, 5, '#accae2', 2);
    r(x + w - 6, y + 19, 3, h - 54, light, 2);
    for (let j = 0; j < 5; j++) r(x + 21 + j * 13, y + 15, 9, 5, j < 4 ? frame : light, 1);
    r(x + 12, y + 25, w - 24, h - 47, '#2b305c', 5);
    const rows = Math.floor((h - 48) / 46), spacing = (h - 52) / rows;
    for (let j = 0; j < rows; j++) {
      const row = y + 30 + spacing * j;
      r(x + 16, row, w - 32, spacing - 5, j % 3 ? face : '#515883', 4);
      r(x + 22, row + 7, w - 111, 28, frame, 4);
      for (let a = 28; a < w - 98; a += 11) r(x + a, row + 11, 5, 20, '#757fad', 2);
      r(x + w - 77, row + 8, 42, 4, '#afbdd7', 1);
      r(x + w - 77, row + 16, 29, 4, '#373359', 1);
      for (const a of [72, 53, 34]) {
        const col = rand(1) > .52 ? (a === 72 ? '#ffbd7d' : light) : frame;
        oval(x + w - a, row + 30, 4, 4, col);
        if (col !== frame) glow(x + w - a, row + 30, 13, col + '62');
      }
    }
    at(x, y, () => {
      path('M17 27H205L17 322Z M17 363L209 63V116L17 414Z', '#c4efff1f');
      r(5, 209, 12, 61, '#a7aecc', 3, frame);
      r(30, h - 11, w - 64, 6, light, 3);
    });
    glow(x + w / 2, y + h, 163, light + '78');
    pulseLight(x + w / 2, y + h - 6, 166, 47, light + '71', 1.77);
    moving.push((ctx, t) => {
      ctx.fillStyle = light;
      ctx.globalAlpha = .82;
      for (let j = 0; j < rows; j++) {
        const a = Math.floor(t * (2 + j % 3) + x * 1.56 + j * 7.79) % 3;
        ctx.fillRect(x + w - 75 + a * 19, y + 57 + spacing * j, 6, 6);
      }
      ctx.globalAlpha = 1;
    });
  }

  function mirrorHall(light) {
    // Кромки холодного света сходятся в зеркальном коридоре.
    r(307, 90, 986, 613, shade('#273d68', '#598ab5', 170, 459));
    for (const x of [0, 1600]) at(x, 0, () => {
      path('M270 96H436L733 368V487L250 708Z', '#294a72');
      path('M279 648L714 445V492L245 725Z', '#495589');
      path('M257 142L713 371V383L262 196Z M267 620L719 464V476L237 679Z', light + '8a');
      stroke('M249 174L690 378M239 665L717 472', '#befff8', 5);
      const panels = [238, 381, 497, 579, 636, 680, 714];
      for (let i = 1; i < panels.length; i++) {
        const a = panels[i - 1], b = panels[i];
        const point = (x, slope) => x + ' ' + (432 + (800 - x) * slope);
        for (let j = 0; j < 9; j++) {
          const slope = j * .078 - .38;
          path('M' + point(a, slope) + 'L' + point(b, slope) + 'L' + point(b, slope + .057) +
            'L' + point(a, slope + .057) + 'Z', '#517bb1');
          const size = (800 - a) * .013;
          r(a + (b - a) * .68, 432 + (820 - b) * (slope + .016), size, size, j % 3 ? light : '#ffc7a6', 1);
        }
        const w = (800 - b) * .069;
        r(b - w, 432 - (800 - b) * .69, w, (800 - b) * 1.24, '#273664');
        r(b - w * .6, 432 - (800 - b) * .68, w * .34, (800 - b) * 1.22, '#5694be');
      }
    }, x ? -1 : 1, 1);
    for (const scale of [1, .7, .49, .34]) {
      at(800, 432, () => {
        path('M-150 -236H150L118 -188H-118Z', '#243761', '#7dc9f7', 2);
        path('M-129 -229H129L108 -197H-108Z', '#bcfffa');
      }, scale);
    }
    r(695, 347, 210, 170, '#8ee5ee', 5);
    r(701, 353, 198, 155, shade('#5274a0', '#323a71', 353, 153));
    path('M713 353H753L700 429V372Z M800 353H814L711 505H701Z M848 353H895L797 505H749Z', '#8ee2e94b');
    for (const x of [459, 521, 617, 929, 1061, 1146]) {
      const start = 800 + (x - 800) * (517 - 427) / (703 - 427);
      stroke('M' + start + ' 517L' + x + ' 703', '#fff8ec2e', 2);
    }
    stroke('M800 351V503', '#475d8d', 4);
    glow(799, 407, 335, light + 'ad');
    pulseLight(800, 230, 303, 159, '#9dfff480', 1.14);
    path('M679 516H925L1250 754H315Z', shade('#91e4f346', '#578bd538', 517, 190));
  }

  function tapeLibrary(light) {
    r(458, 201, 686, 451, shade('#9787b5', '#61567f', 210, 424), 29, '#37305d', 6);
    r(474, 208, 656, 7, '#f4a8d7', 3);
    r(477, 220, 649, 293, '#353466', 18, '#b7a3d8', 5);
    r(478, 522, 647, 118, shade('#8d7fa9', '#534474', 521, 121), 14, '#39396b');
    for (const x of [604, 992]) {
      glow(x, 365, 167, light + '6f');
      oval(x, 365, 124, 124, '#615982', '#211e50', 5);
      oval(x, 365, 115, 115, shade('#d8abc6', '#625a9d', 262, 193, x - 42, 151), '#d2c2f3', 5);
      oval(x, 365, 108, 108, null, '#765a87', 4);
      oval(x, 365, 48, 48, '#453a6f', '#7e6a99', 3);
      oval(x, 365, 33, 33, '#beb0d5', '#383062', 4);
      oval(x, 365, 14, 14, '#7f77a0');
      oval(x, 365, 6, 6, light);
      const slot = new Path2D('M-29 -93Q1 -104 29 -93Q37 -89 32 -77L21 -61Q19 -56 10 -58H-10Q-19 -56 -21 -61L-32 -77Q-37 -89 -29 -93Z');
      moving.push((ctx, t) => {
        ctx.save();
        ctx.translate(x, 365);
        ctx.rotate(t * 1.08);
        ctx.fillStyle = '#584b7c';
        for (let j = 0; j < 6; j++) {
          ctx.fill(slot);
          ctx.rotate(Math.PI / 3);
        }
        ctx.restore();
      });
      r(x - 109, 543, 193, 57, '#433b6e', 6);
      for (let j = 0; j < 11; j++) r(x - 96 + j * 16, 555, 10, 34, j < 7 ? light : '#665584', 2);
    }
    stroke('M681 461L788 490L916 461', '#a386a8', 6);
    pulseLight(801, 279, 276, 179, '#e188eb6f', 1.29);
    for (const y of [265, 348, 431]) {
      oval(796, y, 23, 23, '#8889b0', '#57447c', 3);
      oval(796, y, 13, 13, y === 265 ? '#f4d38b' : light, '#bbaadc');
      glow(796, y, 43, y === 265 ? '#ffad6e91' : light + '9d');
    }
  }

  function powerGrid(light) {
    r(530, 190, 540, 415, shade('#52698d', '#2f3765', 186, 409), 36, '#304265', 4);
    r(558, 196, 483, 5, '#819bc4', 2);
    r(554, 213, 492, 366, shade('#28465f', '#406782', 201, 375), 26, '#7198ab', 5);
    r(657, 291, 276, 150, '#2d4466', 13, '#94b0cb', 9);
    r(935, 326, 16, 76, '#94b0cb', 6);
    for (let i = 0; i < 5; i++) r(674 + i * 49, 308, 41, 115, i < 3 ? light : '#37597a', 6);
    glow(733, 359, 212, light + '7d');
    for (let i = 0; i < 13; i++) {
      const x = 672 + i * 19;
      r(x, 500, 10, 31, '#27375a', 5);
      r(x, 502, 10, 5, '#7599a3', 3);
    }
    path('M576 216H721L554 423V247Z M742 216H761L554 478V451Z', '#b9fff118');
    pulseLight(810, 346, 235, 206, '#89ffbc45', 2.4);
    moving.push((ctx, t) => {
      ctx.fillStyle = light;
      ctx.globalAlpha = .38 + .29 * Math.sin(t * 2.4);
      ctx.beginPath();
      ctx.roundRect(821, 308, 41, 115, 6);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
    for (const x of [0, 1600]) at(x, 0, () => {
      for (let i = 0; i < 5; i++) at(0, -26 * i, () => {
        stroke('M302 412H419Q463 412 480 443L548 521H647', '#243452', 16);
        stroke('M302 412H419Q463 412 480 443L548 521H647', i % 2 ? '#80bdb2' : '#697fa9', 7);
      });
      r(588, 395, 61, 143, '#6c8bac', 8, '#364971', 4);
      for (let i = 0; i < 5; i++) r(598, 410 + i * 26, 42, 9, light, 3);
    }, x ? -1 : 1, 1);
  }

  function ventilation(light) {
    for (const x of [688, 776, 864]) {
      r(x, 194, 51, 494, '#302857', 3);
      r(x + 4, 194, 44, 475, shade('#5d699c', '#7868a5', 0, 0, x + 10, 22));
      for (let i = 0; i < 12; i++) r(x + 3, 203 + i * 41, 46, 7, '#49396b', 2);
    }
    for (const x of [451, 1150]) {
      r(x - 208, 206, 416, 434, '#706b9c', 26, '#443662', 6);
      r(x - 199, 215, 398, 409, shade('#b2a1ce', '#625a94', 215, 400), 19);
      r(x - 174, 218, 350, 5, '#e4d6ef', 2);
      r(x - 162, 628, 328, 5, light, 2);
      oval(x, 418, 189, 189, shade('#655385', '#b4a1dd', 305, 206), '#464071', 8);
      oval(x, 418, 168, 168, '#393266', light, 4);
      for (const dx of [-169, 169]) {
        for (const y of [243, 588]) oval(x + dx, y, 7, 7, '#493767');
      }
      glow(x, 418, 234, light + '54');
      glow(x, 639, 181, light + '55');
    }
    const blade = new Path2D('M-16 -23C-92 -118 -22 -171 42 -146Q67 -136 43 -112Q10 -76 24 -19Z');
    const grille = new Path2D();
    const vane = shade('#aea2db', '#6261a3', -143, 111);
    for (const a of [55, 87, 118, 148]) {
      grille.moveTo(a, 0);
      grille.arc(0, 0, a, 0, Math.PI * 2);
    }
    moving.push((ctx, t) => {
      for (const x of [451, 1150]) {
        ctx.save();
        ctx.translate(x, 418);
        ctx.rotate(x > 800 ? -t * .91 : t * 1.15);
        ctx.fillStyle = vane;
        for (let j = 0; j < 6; j++) {
          ctx.fill(blade);
          ctx.rotate(Math.PI / 3);
        }
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#4d426ecc';
        ctx.stroke(grille);
        ctx.fillStyle = '#ada8d9';
        ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#645a97'; ctx.fill();
        ctx.fillStyle = '#9188bf'; ctx.fillRect(-8, -2, 16, 4);
        ctx.restore();
      }
    });
  }

  function vault(light) {
    for (let i = 0; i < 4; i++) {
      const a = 264 - i * 24;
      oval(804, 429, a, a, i % 2 ? '#305574' : shade('#8aa39c', '#586583', 212, 382), '#29455f', 6);
    }
    at(804, 429, () => {
      oval(0, 0, 260, 260, null, '#afd7e566', 3);
      oval(0, 0, 203, 203, null, '#a6d9cd', 3);
      for (let i = 0; i < 24; i++) at(0, 0, () => {
        oval(0, -252, 5, 5, '#314265');
        r(-8, -231, 16, 14, i % 3 ? '#7a98ad' : light, 3);
        r(-5, -179, 10, 26, '#28465f', 4);
      }, 1, 1, i * Math.PI / 12);
      oval(0, 0, 115, 115, '#4b7387', '#284360', 5);
      for (let i = 0; i < 8; i++) at(0, 0, () => {
        stroke('M0 0V-101', '#254567', 27);
        stroke('M0 0V-101', '#748eaa', 17);
      }, 1, 1, i * Math.PI / 4);
      oval(0, 0, 114, 114, null, '#8ab2b8', 15);
      oval(0, 0, 46, 46, '#437388', '#305779', 6);
    });
    for (const x of [523, 1002]) {
      for (const y of [304, 483]) {
        r(x, y, 81, 80, shade('#90bac5', '#476d8f', y, 80), 9, '#354b75', 5);
        r(x + 28, y - 10, 23, 100, '#6f8fa5', 7, '#495677', 4);
      }
    }
    glow(795, 292, 274, light + '51');
    moving.push((ctx, t) => {
      ctx.strokeStyle = light;
      ctx.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        const start = t * .34 + i * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.arc(804, 429, 221, start, start + .78);
        ctx.stroke();
      }
    });
  }

  function reactor(light) {
    for (const x of [0, 1600]) at(x, 0, () => {
      for (let i = 0; i < 4; i++) at(0, i * 51, () => {
        const pipe = 'M230 263H451Q501 263 530 286L608 350H697';
        stroke(pipe, '#2e2653', 41);
        stroke(pipe, '#815884', 33);
        stroke(pipe, '#d58c9a', 9);
      });
      r(548, 198, 136, 446, '#543565', 16, '#442153', 5);
      for (let i = 0; i < 10; i++) {
        r(558, 210 + i * 43, 112, 33, '#886397', 7);
        r(561, 213 + i * 43, 106, 6, '#df8d9d', 3);
      }
    }, x ? -1 : 1, 1);
    r(670, 197, 260, 442, shade('#8e4575', '#ff9778', 0, 0, 672, 124), 6, '#5e3865', 5);
    r(756, 203, 86, 433, '#ffd89e');
    r(845, 203, 72, 433, shade('#ffa577', '#8e4575', 0, 0, 845, 72));
    for (const y of [158, 609]) {
      r(587, y, 426, 69, shade('#644578', '#a67691', y, 69), 15, '#402657', 6);
      r(604, y + 19, 392, 29, '#4a3068', 8);
      for (let x = 620; x < 989; x += 32) r(x, y + 25, 16, 18, light, 3);
    }
    path('M682 228H763L682 361Z M799 228H831L681 448V412Z M916 477V559L874 607H819Z', '#ffffdc51');
    glow(802, 386, 379, '#ff704782');
    pulseLight(800, 390, 276, 389, '#ffc35eb1', 2.87);
    moving.push((ctx, t) => {
      ctx.fillStyle = '#ffefab89';
      for (let i = 0; i < 18; i++) {
        const x = 684 + (i * 43) % 228;
        const y = 566 - (t * (85 + 39 * (i % 3)) + i * 144) % 333;
        ctx.fillRect(x, y, 3 + i % 3, 9 + i % 5 * 7);
      }
    });
  }

  function serverRoom() {
    const light = ['#83f3ff', '#d2a6ff', '#89ffd4', '#b6e4ff', '#6af2cc', '#ffc68a'][variant];
    const hue = ['#5bb1e3', '#ba5dce', '#57a4c7', '#986ee8', '#56bebf', '#dc5495'][variant];
    const frame = '#37375d';
    tiles(0, 96, 1600, 605, 149, '#424678', '#36396b');
    for (let x = 14; x < 1600; x += 149) {
      for (let y = 110; y < 680; y += 149) oval(x, y, 4, 4, '#32375d');
    }
    floor('#6674a4', '#313462');
    for (const y of [106, 133, 160]) {
      r(0, y, 1600, 23, '#566693', 0, frame);
      r(0, y + 3, 1600, 6, '#a7b3cd');
    }
    for (const x of [133, 455, 745, 1111, 1426]) {
      r(x, 101, 41, 90, '#7882aa', 4, frame);
      r(x + 6, 105, 5, 75, '#b9c9e8');
    }
    for (const x of [0, 1600]) at(x, 0, () => {
      stroke('M120 179C120 351 543 129 536 316', '#252448', 15);
      stroke('M73 181C100 394 461 98 437 302', hue, 10);
      stroke('M26 166C28 357 329 184 337 293', light, 7);
      r(17, 158, 18, 14, frame, 4);
      r(61, 170, 24, 18, frame, 4);
      r(104, 170, 31, 20, frame, 4);
    }, x ? -1 : 1, 1);
    [mirrorHall, tapeLibrary, powerGrid, ventilation, vault, reactor][variant](light);
    const wide = variant === 0 || variant === 3;
    const w = wide ? 237 : 218;
    const positions = wide ? [0, 1363] : [0, 227, 1146, 1374];
    const led = ['#7df7ff', '#fbbb8a', '#79ffdd', '#89cffe', '#75ffdd', '#72e0fb'][variant];
    for (const x of positions) {
      const y = x > 0 && x < 1350 ? 267 : 235;
      serverRack(x, y, w, 701 - y, led);
      at(x + w * .5, 702, () => {
        path('M-80 0H80L101 53H-101Z', shade(led + '86', led + '00', 0, 54));
      });
    }
    glow(303, 275, 393, hue + '69');
    glow(1372, 564, 431, hue + '5e');
    r(0, 511, 1600, 245, shade('#351f5900', '#2717536e', 535, 197));
    ambience(hue + '16', light);
  }

  function airUnit(x,y,s) {
    const line='#544d78';
    at(x,y,()=>{
      oval(138,0,162,9,'#29275477');
      r(12,-32,219,32,'#685d8d',3,line);
      r(0,-169,268,152,shade('#776897','#574d7a',-169,150),6,line);
      r(0,-169,231,152,shade('#bc9cb4','#786e9d',-169,152),7,line);
      r(5,-164,257,6,'#ffcbad',4);
      r(158,-138,52,18,'#8c7c97',4);
      for(let i=0;i<5;i++){
        r(158,-97+i*12,52,5,line,2);
        r(158,-92+i*12,52,2,'#d7b6bd');
      }
      oval(80,-92,63,63,'#514268',line);
      for(const i of [9,220])for(const j of [-150,-30])oval(i,j,3,3,line);
    },s);
    const blade=new Path2D('M-2 -4Q-34 -43 -2 -57Q23 -58 8 -4Z');
    moving.push((ctx,t)=>{
      ctx.save();
      ctx.translate(x+80*s,y-92*s);
      ctx.scale(s,s);
      ctx.rotate(t*(s+1.4));
      ctx.fillStyle=moon?'#826e9c':'#a48daf';
      for(let i=0;i<5;i++){
        ctx.fill(blade);
        ctx.rotate(Math.PI*.4);
      }
      ctx.fillStyle='#bc98ac';
      ctx.strokeStyle='#51447396';ctx.lineWidth=2;
      for(const d of [13,29,44,59]){
        ctx.beginPath();ctx.arc(0,0,d,0,Math.PI*2);
        if(d===13)ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function dish(x,scale=1) {
    at(x,660,()=>{
      const line='#594e7e';
      path('M-58 0H50L23 -21H-35Z','#9185a4',line);
      stroke('M0 -21V-133L-82 -219',line,16);
      stroke('M-95 -165L47 -247L18 -85',line,6);
      path('M-139 -241L64 -46C-40 -35 -166 -114 -139 -241Z',shade('#a88ba9','#766699',-241,200),line);
      stroke('M-137 -237L64 -46','#ffbcaf',7);
      oval(47,-247,14,14,'#eab9b1',line);
    },scale,Math.abs(scale));
    moving.push((ctx,t)=>{
      ctx.save();
      ctx.translate(x+47*scale,660-247*Math.abs(scale));
      ctx.scale(scale,Math.abs(scale));
      ctx.strokeStyle='#fff4c4';ctx.lineWidth=4;
      for(let i=0;i<3;i++){
        const f=(t*.43+i/8)%1;
        ctx.globalAlpha=.6*(1-f);
        ctx.beginPath();ctx.arc(0,0,26+74*f,-1.34,-.24);ctx.stroke();
      }
      ctx.restore();
    });
  }

  function radioTower(x,y,s){
    at(x,y,()=>{
      stroke('M-64 0L-14 -300H14L64 0M0 -300V-400M-36 -333H36','#554373',11);
      stroke('M-60 -7L48 -61L-41 -122L32 -178L-23 -243L14 -296M57 -7L-46 -61L40 -122L-32 -178L23 -243L-14 -296','#806284',6);
      stroke('M-61 -11L-12 -300','#ef8a8b',5);
      for(const b of [-61,-122,-178,-243,-296])r(-42,b-4,84,8,'#5e497f',3);
      for(let i=0;i<4;i++)r(-5,-321-i*23,10,12,'#ffc193');
      oval(0,-403,9,9,'#ff7867','#7d4860');
      glow(0,-403,52,'#ff8b669e');
    },s);
    moving.push((ctx,t)=>{
      ctx.fillStyle=Math.sin(4*t)>0?'#fffbb0':'#ff5169';
      ctx.beginPath();ctx.arc(x,y-403*s,5*s,0,Math.PI*2);ctx.fill();
    });
  }

  function stringLights(){
    const bulbs=['#ff9886','#ffdb76','#6bffed','#ffb8ff'];
    for(let i=0;i<3;i++){
      const x=i*590-80;
      at(x,120,()=>{
        stroke('M0 0Q295 172 590 0','#372b56',5);
        for(let j=0;j<10;j++){
          const f=(j+.5)/10;
          const px=f*590,py=344*f*(1-f);
          const col=bulbs[(i+j)%4];
          r(px-5,py,10,17,'#48365c',2);
          glow(px,py+20,47,col+'ac');
          if(j%2)pulseLight(x+px,140+py,43,43,col+'a9',2.4);
          oval(px,py+20,9,12,col);
          oval(px-2,py+18,3,6,'#fff7dd');
        }
      });
    }
  }

  function roof() {
    skyline();
    if(variant===1)pennants(102,23);
    if(variant===2){
      radioTower(217,621,1.08);radioTower(1455,621,.96);
      stroke('M-101 126Q25 323 217 239Q743 440 1455 270Q1579 335 1750 126','#574575',6);
    }
    if(variant===3)radioTower(1339,651,1.14);
    if(variant===4){
      for(const i of [1,-1])at(800-i*635,262,()=>{
        stroke('M0 415V-32M-70 2L0 83L70 2','#403368',12);
        r(-103,-67,206,125,'#655182',8,'#38305d',5);
        for(let j=-1;j<=1;j++)for(const y of [-34,24]) {
          oval(j*64,y,24,24,'#ffcb98','#433164',4);
          oval(j*64,y,19,19,milk);
        }
        path('M-95 34H97L547 472H114Z',shade('#ffedac77','#ecabd300',47,469));
        glow(0,0,206,'#ffedaec7');
      },i,1,i*.21);
    }
    if(variant===5)stringLights();
    for(let x=-76;x<1660;x+=163){
      r(x,563,13,71,'#564a80');
      r(x,564,4,69,'#d994a2');
    }
    r(0,554,1600,15,'#655983',0,'#574575');
    r(0,554,1600,5,'#ffb296');
    r(0,626,1600,67,shade('#594777','#856797',626,67));
    r(0,615,1600,21,'#ad80a1',0,'#554475');
    r(0,619,1600,5,'#ffd2ad');
    r(0,637,1600,9,'#584873');
    for(let x=0;x<1600;x+=200)r(x,620,4,65,'#53427295');
    floor(moon?'#7868aa':'#ce93a2','#584676');
    if(variant===0||variant===3){
      dish(variant===0?1229:724);
      airUnit(-22,709,1.14);airUnit(1318,713,1.1);airUnit(1116,700,.7);
    }else if(variant===1){
      dish(240,-.85);airUnit(1350,701,1);
    }else if(variant===2){
      for(const x of [100,1483])crest(x,509,.94);
      airUnit(30,710,.8);airUnit(1387,710,.8);
    }else if(variant===4){
      airUnit(-107,710,1.5);airUnit(1327,710,1.43);
    }else{
      dish(1362,.81);airUnit(31,710,.92);
      for(let i=0;i<8;i++){
        const x=i*215+38;
        r(x,650,40,17,'#413665',5);
        r(x+4,653,32,8,'#a1f2ff',2);
        glow(x+22,659,92,'#38d9ff72');
      }
    }
    r(0,589,1600,167,shade('#2b205a00','#2b205a70',589,167));
    r(0,96,1600,102,shade('#17153a5e','#291d7000',96,102));
    if(!moon&&!rainy){
      glow(sunX,sunY,330,'#ffb45654');
      pulseLight(sunX,sunY+24,218,162,'#fff2a45c',1.4);
    }
    else r(0,96,1600,660,shade('#36195413','#26185059',96,660));
  }

  [lobby, desks, kitchen, boardroom, serverRoom, roof][theme]();
  if(theme<2||dusk)ambience('#00000000',moon||rainy?'#ccfcff':'#fff7b4');
  c.restore();
  return function paintOffice(ctx, t, playerX) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 1600, 756);
    ctx.clip();
    if (panorama) {
      ctx.save();
      ctx.translate(-34 + (800 - playerX) * .039, -16);
      ctx.scale(1.043, 1.043);
      ctx.drawImage(panorama, 0, 0, 1600, 756);
      outside(ctx, t);
      ctx.restore();
    }
    ctx.drawImage(c.canvas, 0, 0, 1600, 900);
    for (const animate of moving) animate(ctx, t);
    ctx.restore();
  };
};
