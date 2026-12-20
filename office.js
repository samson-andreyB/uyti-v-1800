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

  function windowFrames(base=688) {
    for (const x of [115, 923, 1550]) {
      at(x, 0, () => {
        path('M30 142H152L-114 645H-236Z M175 142H203L-63 645H-91Z M229 142H245L-21 645H-37Z', '#fffef83c');
        path('M385 142H512L246 645H119Z M524 142H546L280 645H258Z', '#ffffff28');
      });
    }
    r(0, base-109, 1600, 60, '#93d3dc40');
    const trim=theme<2?'#456689':ink;
    const frames=theme===0&&[1,2,4].includes(variant)?[0,433,1167,1600]:[0,324,639,961,1276,1600];
    for (const x of frames) {
      r(x-17,137,34,519,shade('#6188a1','#384976',147,502),2,trim);
      r(x-11,138,20,513,shade('#b5cfd7','#73a3b8',162,480));
      r(x+(x<sunX?8:-11),140,4,504,'#fff1c6');
      r(x+17,143,6,510,'#39356640');
      r(x-12,166,24,107,shade('#35336f91','#572f6600',166,107));
      for(const y of [187,base-79])oval(x-2,y,3,3,trim);
    }
    r(0, 78, 1600, 93, '#a8d5d5', 0, ink);
    r(0, 156, 1600, 7, '#def3e9');
    r(0, 173, 1600, 15, '#588b9c3d');
    r(0, base-53, 1600, 60, '#96bfc6', 0, ink);
    r(0, base-59, 1600, 18, '#d7e8dd', 0, ink);
    r(0, base-57, 1600, 5, '#fff4cb');
    r(0, base-40, 1600, 10, '#7aa4b6');
    r(0, base-11, 1600, 12, ink);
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
      for(let j=0;j<3;j++)r(x-3,base-98+j*10,103,7,'#6a8da4');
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

  // Фирменный знак с проходной повторяется на фото, технике и документах.
  function catMark(fill, line) {
    path('M-42 -34L-18 -24Q0 -30 18 -24L42 -34L38 4Q36 28 0 34Q-36 28 -38 4Z',fill);
    path('M-30 -9L-6 -4Q-22 8 -30 -9M30 -9L6 -4Q22 8 30 -9M-6 7H6L0 13Z',line);
    stroke('M-14 16Q-8 22 0 13Q8 22 14 16M-36 9L-48 6M-36 13L-48 17M36 9L48 6M36 13L48 17',line,3);
  }
  function pawPrint(color) {
    path('M-24 8Q0 -34 24 8Q39 36 3 29Q-39 38 -24 8Z',color);
    for (const a of [-29,-10,10,29]) oval(a,Math.abs(a)>20?-15:-31,8,12,color);
  }
  function crest(x,y,s) {
    at(x,y,()=>{
      oval(0,0,66,66,'#454468','#b77862',5);
      oval(0,0,60,60,null,'#ffcf77',4);
      catMark(shade('#ffe299','#e89363',-34,64),'#64506e');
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
    skyline();
    // Улица заканчивается за окном. Проход внутри холла занимает полосу
    // пола от плинтуса до мебели, перед всеми рамами и бликами стекла.
    const base=584;
    const interior=officeStamp(0,90,1600,670,()=>{
      windowFrames(base);
      r(0,base,1600,756-base,shade('#7fa0b0','#cad8c6',base,90));
      for(let x=-100;x<1750;x+=210){
        const end=x+(x-800)*.64;
        stroke('M'+x+' '+base+'L'+end+' 756','#6389a484',2.4);
        stroke('M'+(x+3)+' '+base+'L'+(end+3)+' 756','#e6efe2aa',2);
      }
      for(const y of [620,672,738]){
        r(0,y,1600,2,'#597b9c68');
        r(0,y+2,1600,2,'#eef5df8c');
      }
      for(const x of [126,454,778,1095,1413]){
        at(x,base,()=>path('M0 0H224L-30 172H-252Z','#ffedb648'));
      }
      r(0,base,1600,41,shade('#38417366','#39467500',base,41));
      if(!variant)for(const x of [639,961])r(x-7,150,14,375,'#ffcc7b72');
    });
    const first=[1004,753,492,746,723,435][variant];
    const walk=visitor(first,1,[0,3,2,1,3,2][variant],1.29,variant===4?127:91,658);
    // В «Близнецах» пара в одинаковых рюкзаках идёт нога в ногу.
    const behind=variant===1?visitor(first+100,1,3,1.29,91,658):
      visitor([808,0,1074,1040,968,700][variant],-1,variant===5?3:1,1.09,79,624);
    lobbyInterior=(ctx,t)=>{
      interior(ctx);
      behind(ctx,t);
      walk(ctx,t);
    };
    switch(variant){
      case 0:
        sofa(365,710);
        cafeTable(1096);
        plant(166,710,1.08); plant(1372,719,.96); plant(1458,726,.61);
        pendant(227,258); pendant(1363,284); pendant(1252,221,.67);
        // Крылья часов повторяют силуэт ускользающей премии.
        r(796,105,8,108,'#685472');
        for(const side of [-1,1])at(800,211,()=>{
          path('M48 -18Q122 -5 186 -34Q175 4 144 6L156 6Q146 30 115 30L123 33Q106 54 49 37Z',
            shade('#fff8c5','#eca967',-25,58),'#976479',4);
          stroke('M62 7Q117 15 150 -3M62 22Q96 31 122 19','#c6826d',4);
          stroke('M52 -10Q117 0 172 -23',milk,5);
        },side,1);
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
        // На двух снимках сотрудников один и тот же кот, второй в маскировке.
        for (const side of [-1,1]) at(800+side*111,302,()=>{
          stroke('M-44 -61V-170M44 -61V-170','#806982',4);
          r(-72,-64,144,157,'#83577942',6);
          r(-75,-69,144,156,'#ffe7b7',5,'#aa7678');
          r(-63,-57,120,112,side>0?'#ab7992':'#648ca6',3);
          path('M-50 55Q-46 17 0 18Q44 19 47 55Z','#50567b');
          path('M-18 25L0 55L18 25Z','#ffebbb');
          catMark('#ffc27e','#684261');
          if (side>0) {
            stroke('M-32 -11H33M-30 -10Q-25 16 -7 0L-5 -9M5 -9L7 0Q25 16 30 -10','#534261',6);
            path('M0 13Q12 10 24 23Q12 27 0 20Q-12 27 -24 23Q-12 10 0 13','#534261');
          }
          r(-39,65,75,8,'#be9180',4);
        },1,1,side*.075);
        break;
      case 2:
        for(const x of [0,325,1275,1600])plant(x,705,1.43);
        reception(804);
        // Носки, обувь и лапы вытирать на входе.
        for(const [x,y,a] of [[662,318,-.2],[752,355,.08],[843,318,.2],[935,355,.38]])
          at(x,y,()=>pawPrint('#547d9ea1'),.84,.84,1.22+a);
        at(555,535,()=>{
          stroke('M0 -46V-32M-9 -46H9','#876370',6);
          path('M-31 -5A31 31 0 0 1 31 -5Z',shade('#ffe396','#ca8656',-33,28),'#87566b');
          r(-37,-6,74,7,'#705471',3);
          stroke('M-18 -22L-23 -13',milk,5);
        });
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
            // Два ключа от запасного выхода. Зубцы смотрят в разные стороны.
            at(0,271,()=>{
              stroke('M0 19V115M2 91H26M2 111H18','#ffca7f',13);
              oval(0,-8,32,32,null,'#ffca7f',10);
              path('M-17 1L0 -16L17 1L0 11Z','#ffca7f');
              stroke('M-22 -15Q-11 -37 11 -30M-3 32V104',milk,3);
            },x<800?1:-1,1);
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
        // Механический указатель этажей в правой шахте.
        at(1334,387,()=>{
          path('M-118 0A118 118 0 0 1 118 0Z','#5d496a','#edb371',7);
          stroke('M-99 -6A99 99 0 0 1 99 -6','#d59068',4);
          for(let i=-4;i<=4;i++)at(0,0,()=>r(-4,-91,8,i%2?13:24,'#ffda99',4),1,1,i*.33);
          r(-133,0,266,16,'#a85e60',6,'#ffd899',4);
        });
        moving.push((ctx,t)=>{
          ctx.save();ctx.translate(1334,383);ctx.rotate(.93*Math.sin(t*.85));
          ctx.strokeStyle='#ffb778';ctx.lineWidth=7;
          ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-65);ctx.stroke();
          ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fillStyle='#ffe2aa';ctx.fill();
          ctx.restore();
        });
        pendant(800,266,1.43);
        break;
      case 5:
        woodPanel(1030,570);
        reception(1205);
        for(let i=0;i<4;i++){
          at(1178+i%2*228,292+Math.floor(i/2)*126,()=>{
            r(-110,-63,220,125,'#454468',8,'#7d7388');
            r(-100,-53,200,104,shade('#347891','#66b0bb',-52,103),4);
            if(i===0) {
              // Сканер опознаёт рыбный скелет в багаже.
              stroke('M-64 0H44M-71 -25L-53 0L-71 25Z M-28 -20L-12 0L-28 20M0 -20L16 0L0 20','#abf0dc',7);
              path('M33 -24Q65 -24 78 0Q65 24 33 24Z','#abf0dc');
              oval(52,-6,5,5,'#427389');
            }
            else if(i===3)crest(0,0,.61);
            else for(let j=0;j<8;j++)r(-83,-40+j*10,rand(96)+43,5,j%2?'#78e0d1':'#adddd4',2);
            for(let j=0;j<12;j++)r(-100,-49+j*8,200,2,'#273e6a30');
            oval(90,56,3,3,'#a4ffd7');
          });
        }
        moving.push((ctx,t)=>{
          ctx.fillStyle='#ebffce85';
          ctx.fillRect(1178+89*Math.sin(t*1.35),242,5,101);
        });
        glow(1304,337,333,'#4bfdff4d');
        plant(172,709,1.15); plant(911,708,.89);
        lamp(334,212); lamp(1268,175);
        break;
    }
    glowWindows();
  }

  // Запекаем сложные детали на маленькие холсты один раз при входе.
  // В петле анимации двигаются только суставы и уже готовые рисунки.
  function officeStamp(x,y,w,h,draw){
    const target=c, layer=document.createElement('canvas');
    const k=target.canvas.width/1600;
    layer.width=Math.ceil(w*k);layer.height=Math.ceil(h*k);
    try{
      c=layer.getContext('2d');
      c.setTransform(k,0,0,k,-x*k,-y*k);
      c.lineCap=c.lineJoin='round';
      draw();
    }finally{c=target;}
    return (ctx,dx=0,dy=0)=>ctx.drawImage(layer,x+dx,y+dy,w,h);
  }

  let lobbyInterior;
  function visitor(start,dir,style,scale,pace,ground){
    const edge=rainy?'#494e76':'#56567a',dark='#484d71';
    const coat=['#7386a5','#9d7489','#718b96','#7d7197'][style];
    const skin=style===2?'#ce9581':'#edb68f',hair=style%2?'#735065':'#484b6d';
    const roller=style===2,pack=style===3;
    const body=officeStamp(-48,-180,86,120,()=>{
      path('M-16 -123Q8 -135 16 -113L23 -72Q8 -66 -23 -73Z',coat,edge,3.8);
      path('M-6 -125L16 -98L14 -121Z','#f4e3c3');
      stroke('M-18 -89L-15 -109Q-12 -123 -4 -123','#b1bcc9',2.4);
      path('M-10 -119V-132Q-21 -146 -11 -157Q6 -170 17 -157L19 -148L25 -142L19 -139L18 -130L10 -128V-117L3 -113Z',skin,edge);
      if(style%2)oval(-16,-158,11,11,hair,edge);
      path('M-11 -129Q-27 -142 -16 -160Q-9 -170 6 -166L17 -169L14 -164Q29 -162 21 -153L10 -155L5 -143L-2 -144L-4 -132Z',hair,edge,2.4);
      stroke('M-13 -154Q-10 -161 -2 -161','#aa8e9e',2.8);
      oval(-4,-140,4,5,skin);
      if(style%2===0){
        r(9,-149,13,9,'#b4d2da',3,edge,2.8);
        stroke('M-2 -146H8',edge,2.6);
      }else{
        oval(14,-146,1.9,2.6,dark);
        oval(-5,-135,2.7,2.7,'#ffde84');
      }
      stroke('M14 -135H18','#ad746f',1.8);
      if(pack){
        r(-36,-115,28,47,'#ad7778',9,edge);
        r(-40,-99,18,24,'#dda36b',4,edge);
        stroke('M-19 -114Q10 -132 9 -98',edge,5);
      }else{
        stroke('M-4 -117L15 -98L15 -113','#e5ae68',3);
        r(10,-97,11,14,'#efe3c1',2,edge,1.8);
        r(12,-94,7,4,coat);
      }
    });
    const luggage=!pack&&officeStamp(-76,-10,113,99,()=>{
      if(roller){
        stroke('M0 0L-34 46',edge,5);
        r(-64,31,42,45,'#a4717c',8,edge);
        for(const x of [-55,-43,-31])r(x,38,3,28,'#db9c86',2);
        for(const x of [-55,-30])oval(x,77,5,5,dark);
      }else{
        r(-10,1,20,13,null,4,edge,4);
        r(-24,9,54,34,edge,6);
        r(-21,12,48,13,coat,4);
        r(-2,20,9,7,'#e6b18a',2);
      }
    });
    // В опорной фазе скорость подошвы относительно пола равна нулю.
    // Дальняя нога и рука всегда находятся за корпусом.
    function walk(ctx,t){
      const distance=t*pace, phase=(distance/(112*scale)+start*.03)%1;
      const x=dir>0?(distance+start+200)%2000-200:1800-(distance+1800-start)%2000;
      if(x<-128||x>1728)return;
      const bob=2.7*Math.cos(4*Math.PI*phase),swing=Math.cos(2*Math.PI*phase);
      ctx.save();
      ctx.translate(x,ground);ctx.scale(dir*scale,scale);
      ctx.lineCap=ctx.lineJoin='round';
      function ovalAt(x,y,w,h,fill){
        ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
      }
      function limb(x,y,kx,ky,ex,ey,width,color){
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(kx,ky);ctx.lineTo(ex,ey);
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      }
      ovalAt(4,0,54,7,'#30365e46');
      if(roller)ovalAt(-66+3*swing,0,22,4,'#30365e58');
      for(let j=0;j<2;j++){
        const f=(phase+j*.5)%1, q=(f-.5)*Math.PI*2;
        const foot=f<.5?28-112*f:-28*Math.cos(q);
        const lift=f<.5?0:14*Math.sin(q);
        const knee=foot*.48+10+lift*.77;
        if(!lift)ovalAt(foot+5,0,19,3,'#2d305a78');
        limb(0,-75+bob,knee,-41+bob-lift*.27,foot,-7-lift,14,j?edge:dark);
        limb(foot-2,-5-lift,foot+3,-6-lift,foot+12,-5-lift,10,dark);
        limb(foot-4,-2-lift,foot+6,-2-lift,foot+13,-2-lift,2.3,'#c9bec2');
      }
      ctx.translate(0,bob);
      limb(3,-113,15-12*swing,-89,22-20*swing,-77,12,edge);
      ovalAt(22-20*swing,-77,5,6,skin);
      body(ctx);
      const hand=roller?-23+3*swing:15*swing, wrist=roller?-82-bob:-65-3*swing*swing;
      limb(-6,-111,hand*.67-7,-87,hand,wrist,15,edge);
      limb(-6,-111,hand*.67-7,-87,hand,wrist,9,coat);
      if(luggage)luggage(ctx,hand,wrist);
      ovalAt(hand,wrist,6,5,skin);
      ctx.restore();
    }
    return walk;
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
        if (theme===1 && variant===4) {
          // Весь рабочий стол занят окнами, закроешь одно — под ним ещё три.
          for(let j=0;j<4;j++)at(-88+24*j,-164+10*j,()=>{
            r(0,0,113,68,'#b4d7de',5,'#4d6482');
            r(1,1,111,18,j===3?'#ac7194':'#7687c4',[4,4,0,0]);
            stroke('M97 5L105 13M97 13L105 5',milk,3);
            r(11,30,87,7,'#7291ab',3);
            r(11,44,55,7,'#7291ab',3);
          });
          path('M60 -94L87 -74L76 -72L80 -61L73 -59L67 -69L59 -62Z',milk,'#435c83',2);
        } else if (theme===1 && variant===5) {
          // На соседних экранах дублёр подсвечен разными цветами.
          const tint=x===195?'#9ae2da':'#f6b1c6';
          at(0,-114,()=>{
            catMark(tint,'#53638a');
            for(let j=-4;j<=4;j++)r(-61,9*j,122,3,'#485a8682');
            stroke('M-80 -21V-37H-64M64 -37H80V-21M-80 21V37H-64M64 37H80V21',tint,4);
          },x===195?1:-1,1);
        } else for (let i = 0; i < 9; i++) {
          r(-97 + (i % 4) * 11, -162 + i * 11, 40 + rand(82), 5, ['#8ad6cb', '#c4d1ec', '#f7d494'][i % 3], 2);
        }
        path('M30 -171H96L23 -59H-43Z M103 -165V-123L61 -59H34Z', '#fff8e21c');
        r(39, -52, 18, 7, '#456b7d', 3);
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
        if (i%4<2) continue;
        const color=[milk,'#ffb987','#83cecb','#fed379'][i%4];
        at(-220+(i%4)*144,-90+(i>>2)*93,()=>{
          r(-54,5,111,85,'#75445c46',3);
          r(-55,0,110,85,color,2);
          for(let j=0;j<4;j++)r(-42,23+j*11,35+rand(47),5,'#67537669',2);
          oval(0,5,6,6,'#ad4757','#6a4859',2);
          oval(-1,3,2,2,milk);
        },1,1,rand(.3)-.15);
      }
      // Проект служебного кресла с реактивным двигателем.
      at(-145,0,()=>{
        const pen='#538398';
        r(-136,-91,278,190,'#79435655',3);
        r(-140,-96,278,190,'#dbead6',3);
        for(let i=-6;i<=6;i++)r(i*20,-95,2,188,'#88b6b942');
        for(let i=-4;i<=4;i++)r(-138,i*20,274,2,'#88b6b942');
        stroke('M-13 22H71M13 21V55M-26 60L13 48L59 60M-34 -12L-11 0H63',pen,8);
        for(const x of [-26,59])oval(x,63,9,9,'#b4d2cc',pen,5);
        r(-15,1,93,19,'#9cc8c7',9,pen,5);
        at(-24,-34,()=>r(-15,-43,32,89,'#9cc8c7',12,pen,5),1,1,-.28);
        path('M-47 -40L-44 -9L-66 -1L-71 -43Z','#aaceca',pen,4);
        path('M-76 -37L-115 -48L-101 -31L-127 -24L-105 -16L-118 -3L-76 -10Z','#f4be6c','#ca7a5d',4);
        stroke('M33 -37H104L84 -52M104 -37L84 -21M11 -37H17',pen,5);
        for(const a of [-122,122])oval(a,-83,6,6,'#ad4757','#6a4859',2);
      },1,1,-.055);
    });
  }

  // Сосед за столом. Кресло и ноги в статическом слое, поверх него —
  // короткие серии печати, пауза на письмо и взгляд обратно в монитор.
  function colleague(x,y,dir,size,kind,delay){
    const files=variant===1;
    const edge=moon?'#53547b':'#59617e', hair=['#655975','#825c73','#595b7d'][kind];
    const skin=['#edbc9c','#d49c88','#edbd9e'][kind];
    const shirt=['#8eb6cb','#e2a99d','#91bec1'][kind];
    const cloth=moon?'#766992':'#66869f';
    at(x,y,()=>{
      oval(-1,152,91,9,'#35497455');
      stroke('M-3 50V129M-62 141L-3 127L61 141',edge,13);
      for(const wheel of [-62,-4,61])oval(wheel,145,9,10,cloth,edge);
      for(const d of [23,0])at(d,0,()=>{
        path('M-28 15Q-11 0 54 20Q74 22 74 39L78 132H52L39 57H-15Z',d?edge:cloth,edge,4);
        path('M51 130H78Q105 132 98 144H50Z',edge);
        stroke('M55 139H91','#abaabc',3);
      });
      path('M-41 27Q-47 46 -32 51H40L45 26Z',cloth,edge,4);
      r(-75,47,122,23,cloth,10,edge,4);
      at(-56,-46,()=>{
        r(-21,-28,39,119,cloth,19,edge,4);
        r(-13,-12,7,82,'#a8b8cd',4);
      },1,1,-.15);
      if(!files){
        r(57,-12,95,11,edge,5);
        for(let key=0;key<7;key++)r(64+12*key,-15,9,6,'#bbc7ce',2);
      }
    },dir*size,size);
    const torso=officeStamp(-50,-109,118,159,()=>{
      path('M-40 38Q-44 -9 -34 -64Q-29 -91 11 -84Q44 -81 42 -35L46 39Z',shade(shirt,cloth,-70,119),edge,4);
      path('M-6 -86L25 -45L33 -80Z','#eae1c9',edge,3);
      path('M18 -62L27 -68L36 -60L35 -51L45 -31L37 1L27 -35L26 -53Z','#ac7483');
      stroke('M-30 -8Q-21 -31 -28 -52','#cee8dc',5);
      r(-12,-99,32,25,skin,6,edge,3);
    });
    const face=officeStamp(-76,-78,154,149,()=>{
      if(kind===1){
        oval(-40,-31,28,30,hair,edge,4);
        stroke('M-59 -32Q-55 -49 -41 -50','#c18d96',4);
        oval(-24,-21,8,15,'#edc586',edge);
      }
      path('M-29 12Q-44 -16 -18 -33C10 -53 42 -35 42 -3L51 7L42 11Q43 39 15 38L-14 32Z',skin,edge,4);
      path('M-31 16Q-55 0 -43 -27L-50 -43L-33 -39Q-12 -61 14 -49L10 -62L26 -49Q59 -47 51 -17Q30 -14 10 -27Q10 -15 -3 -12L-11 10Z',hair,edge,4);
      stroke('M-27 -30Q-18 -39 3 -39','#a592ab',5);
      oval(-13,10,10,12,skin,edge,3);
      stroke('M-16 7L-10 12M29 24L39 22',edge,3);
      oval(25,13,7,3,'#cf7c80');
      if(kind!==1){
        r(14,-12,32,24,'#cce2df',7,edge,3);
        stroke('M-7 -4H14M19 -4L24 -8',edge,3);
      }
      if(kind===2){
        stroke('M-19 4Q-36 -50 4 -48','#8fb6c3',8);
        oval(-20,5,16,19,cloth,edge,3);
        stroke('M-17 10Q-4 32 19 27',edge,4);
        oval(19,27,6,4,edge);
      }
    });
    const page=files&&officeStamp(-35,-95,75,111,()=>{
      r(-26,-79,57,79,'#c09279',4,edge,3);
      r(-30,-86,55,72,'#efe7c9',3,edge,3);
      for(let j=0;j<4;j++)r(-23,-70+j*11,35-j%2*13,4,'#aaa292',2);
      r(-34,-24,67,35,'#d7ad79',3,edge,3);
    });
    moving.push((ctx,t)=>{
      const u=t+delay, waves=Math.sin(6*u);
      const look=Math.max(0,Math.sin(1.25*u))**4;
      const lean=8-12*look+1.6*waves;
      const work=files?0:1-look, beat=work*Math.sin(u*19);
      ctx.save();ctx.translate(x,y);ctx.scale(dir*size,size);
      ctx.lineCap=ctx.lineJoin='round';
      function type(near){
        const reach=files?84:near?85:121;
        const h=files?-44-look*11:(near?-20:-27)-(near?beat:-beat)*3-2*work;
        const elbow=near?29:64;
        ctx.beginPath();ctx.moveTo((near?-12:21)+lean,-59);ctx.lineTo(elbow,-17+beat*2);ctx.lineTo(reach,h);
        ctx.strokeStyle=edge;ctx.lineWidth=28;ctx.stroke();
        ctx.strokeStyle=near?shirt:'#9caac0';ctx.lineWidth=21;ctx.stroke();
        ctx.strokeStyle=skin;ctx.lineWidth=14;ctx.beginPath();
        ctx.moveTo(reach,h);ctx.lineTo(reach+14,h+3);ctx.stroke();
      }
      type(false);
      // Наклон от пояса, бёдра остаются на сиденье.
      ctx.save();ctx.translate(0,33);ctx.rotate(lean/105);
      torso(ctx,0,-33);
      ctx.restore();
      if(files){
        ctx.save();ctx.translate(102,-24);ctx.rotate(.2+.14*look);page(ctx);ctx.restore();
      }
      type(true);
      ctx.save();ctx.translate(5+lean*1.6,-117+waves*1.8-4*look);
      ctx.rotate((files?.21:.07)+.03*waves-.19*look);
      face(ctx);
      const blink=Math.cos(u*2.35)>.994;
      ctx.fillStyle=edge;ctx.beginPath();
      ctx.ellipse(34,-1,blink?6:3,blink?1.5:6,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
      ctx.restore();
    });
  }

  function mail(x,delay){
    const notice=officeStamp(-2,-3,94,48,()=>{
      r(1,2,86,36,'#64728e',7);
      r(0,0,86,35,'#d8e5e3',7,'#44647d',2.4);
      r(7,8,27,19,'#7292ac',4);
      stroke('M8 10L20 19L32 10','#c4e6e8',2.5);
      r(40,10,31,5,'#8ba4b5',2);
      r(40,19,19,5,'#8ba4b5',2);
      oval(79,6,6,6,'#dc8972','#f9debc',2);
    });
    moving.push((ctx,t)=>{
      const f=((t+delay)*1.25+.83)%(2*Math.PI);
      const a=Math.max(0,Math.min(1,f*3,(3.25-f)*2.5));
      if(!a)return;
      ctx.save();ctx.globalAlpha=a*.88;
      notice(ctx,x-96,392-6*a);
      ctx.restore();
    });
  }

  function workstation(dx,{reverse=false,luminous=false,sideSeat=false}={}) {
    const delay=(dx>500?2.36:0)+variant*.67;
    at(dx,0,()=>{
      r(0,490,715,143,shade('#7cbabb','#5493ab',490,103),17,ink);
      r(3,497,709,8,'#b8dcd7');
      for(const x of [70,632]){
        r(x,579,21,129,'#cbdedb',5,ink);
        r(x-9,698,39,12,ink,4);
      }
      r(28,569,652,44,'#495f83b8');
      stroke('M171 578C180 665 271 681 302 578Q343 688 386 578','#494469',5);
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
          if(x===(reverse?460:195))mail(dx+x,delay);
          glow(x,451,139,luminous?'#68ffff44':'#80fff63a');
          moving.push((ctx,t)=>{
            // Левый стол «Дублёра» начинается за краем кадра.
            const k=(t*.46+x*.227)%1;
            ctx.fillStyle=luminous?'#9cfdff9e':'#c3fff962';
            ctx.fillRect(dx+x-98,389+k*84,180,2);
            if(Math.sin(t*5+x)>.3)ctx.fillRect(dx+x+42,506,12,4);
          });
        }
      }
      cup(644,557); steam(dx+644,521);
      const books=sideSeat?278:30;
      for(let i=0;i<3;i++){
        r(books+18*i,550-i*9,88,9,i%2?'#eec97c':'#b87883',2,'#765979',2);
        r(books+2+18*i,552-i*9,81,4,milk,2);
      }
    });
    colleague(dx+(sideSeat?60:327),557,reverse||sideSeat?1:-1,.93,(variant+Number(dx>500))%3,delay);
  }

  function desks() {
    skyline();
    windowFrames();
    floor();
    switch(variant){
      case 0:
        blinds(94,169,544,6);
        blinds(961,169,545,9);
        // Перфолента принтера уже зацепилась за жалюзи.
        for(const [x,y,a] of [[455,246,.13],[1375,286,-.08]])at(x,y,()=>{
          path('M-76 0H76L64 73L89 97H-62L-87 73Z','#cdbbb3','#73698a');
          path('M-76 0H76L64 73H-87Z','#fff2c9','#958196');
          path('M-62 97H89L68 139H-84Z','#fae6bd','#958196');
          for(const j of [-63,63])for(let i=0;i<4;i++)oval(j-i*2,12+i*16,4,4,'#a69095');
          for(let i=0;i<3;i++)r(-44,15+i*15,89-i*16,6,'#92a3ae',2);
          for(let i=0;i<11;i++)r(-62+i*13,103,7,3,'#ae8490');
        },.86,.86,a);
        workstation(0); workstation(885,{reverse:true});
        lamp(323,207);lamp(1277,207);
        plant(800,707,.89);
        break;
      case 1:
        cabinet(-7,443);cabinet(1156,450);
        // Эмалированная табличка в архиве.
        at(1378,296,()=>{
          oval(0,7,106,106,'#553e6288');
          oval(0,0,106,106,'#f1dea8','#77516c',6);
          oval(0,0,93,93,null,'#c4676c',11);
          path('M-59 -23H-36L-6 -51V51L-36 23H-59Z','#514e78');
          stroke('M18 -21Q38 0 18 21M39 -39Q76 0 39 39','#514e78',9);
          stroke('M-65 -65L65 65','#c4676c',13);
        },.92,.92,.07);
        // Лестница архива.
        at(294,702,()=>{
          for(let y=-475;y<0;y+=59)r(-86,y,170,13,'#af876b',4,'#745473');
          for(const x of [-89,77])r(x,-505,18,510,'#d5a077',7,'#785673',4);
        },1,1,.161);
        cafeTable(809);
        colleague(520,589,1,.85,1,.3);
        pendant(797,268,1.3);
        plant(1093,722,1.03);
        break;
      case 2:
        // Вьюнок забрался к потолку по оконным переплётам.
        for(const x of [639,961])at(x,165,()=>{
          stroke('M0 0C-84 53 73 82 0 134Q-45 164 -12 222','#458477',7);
          for(const [dx,y,a] of [[-21,23,-1],[-12,62,.87],[18,102,-1],[3,126,1],[-20,166,-1],[-21,194,1]])
            at(dx,y,()=>{
              path('M0 0Q24 -35 67 0Q45 41 0 0Z',shade('#9dd961','#4e9974',-20,44),'#447e73');
              stroke('M2 0L45 4','#c7de79',4);
            },a,1,.28*a);
          for(let i=0;i<5;i++)at(-14,224,()=>oval(0,-16,11,15,'#f49288','#b6787c',2),1,1,i*Math.PI*.4);
          oval(-14,224,10,10,'#ffe79d');
        },x>800?-1:1,1);
        for(const x of [185,385,1320,1513])plant(x,699,1.05+rand(.45));
        for(const x of [88,290,476,1243,1463])hangingGarden(x,223+rand(74),.7+rand(.48));
        workstation(728,{reverse:true});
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
        workstation(159,{reverse:true,luminous:true});
        workstation(885,{luminous:true,sideSeat:true});
        for(const x of [354,1223])pendant(x,261,.91);
        break;
      case 5:
        for(const x of [665,918])r(x,162,20,526,'#536089');
        workstation(-90,{luminous:true});workstation(975,{reverse:true,luminous:true});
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
      // Четыре порции и ни одного тормоза.
      for (const x of [-33,-11,11,33]) at(x,-35,()=>{
        stroke('M0 0C14 -18 -14 -21 1 -42','#ffe4aabf',4);
      });
      path('M-12 -5Q-10 -16 0 -7Q12 -16 12 -5Q11 3 0 11Q-14 3 -12 -5Z', '#ef9786');
      stroke('M-75 -18H-111M-65 4H-94M-57 26H-79M80 33H99M88 13H114', '#ffbc77', 4);
      for(const x of [-35,35])oval(x,58,11,11,'#486869',chalk,5);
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
        stroke('M'+(x-10)+' -88q10 -15 20 0','#dc9a71',3);
        r(x - 9, -55, 18, 9, '#a2a3a5', 2, '#505770');
        at(x,-11,()=>cup(0,0),.72);
      }
      r(-139, -13, 235, 13, '#b8c5c6', 5, '#666381');
    });
    // Три группы набирают давление по очереди. Через мгновение
    // струя истончается и за ней остаётся последняя капля.
    moving.push((ctx,t)=>{
      ctx.save();
      ctx.lineCap='round';
      for(let j=0;j<3;j++){
        const x=732+j*70-(j===2?1:0), f=(t+6-j*.68)%5;
        const pressure=Math.min(1,f*1.7,Math.max(0,3.8-f)*1.6);
        const a=-1.24+2.56*pressure+.04*Math.sin(21*t);
        ctx.strokeStyle='#975365';ctx.lineWidth=3.5;
        ctx.beginPath();ctx.moveTo(x,426);ctx.lineTo(x+11*Math.sin(a),426-11*Math.cos(a));ctx.stroke();
        ctx.fillStyle=pressure>.7?'#fff5b4':'#d49777';
        ctx.fillRect(x+19,424,5,5);
        if(f>.45&&f<2.8){
          const stream=Math.min(1,(f-.45)*5,(2.8-f)*4);
          ctx.fillStyle='#88534e';ctx.fillRect(x-2,464,4*stream,12*stream);
          ctx.fillStyle='#e99f56';ctx.fillRect(x-1,464,2,11*stream);
          ctx.fillStyle='#a26a53';ctx.fillRect(x-8,475,16,2);
        }else if(f>=2.8&&f<3.36){
          ctx.fillStyle='#a96b48';ctx.beginPath();
          ctx.arc(x,464+35*(f-2.8)**2,2.4,0,Math.PI*2);ctx.fill();
        }
      }
      ctx.restore();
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
      // До вывески тоже добрались. Следы зубов и крошки на эмали.
      const bite='M9 -90A90 90 0 1 0 90 -3Q58 -1 61 -28Q27 -19 34 -53Q9 -49 9 -90Z';
      at(0,7,()=>path(bite,'#d08161','#673958',6));
      path(bite,shade('#ffc6a5','#ea7982',-74,142),'#ffdf97',6);
      oval(-2,3,33,33,'#755374','#ffdb95',8);
      stroke('M-67 -14Q-58 -50 -25 -59','#ffe4b2',9);
      for(const [x,y,a] of [[-60,26,.1],[-28,55,.8],[9,66,-.3],[56,36,.55],[65,11,-.8],[-15,-68,.94]])
        at(x,y,()=>r(-4,-11,8,22,'#fff2c2',4),1,1,a);
      glow(0, 0, 200, '#ffbd723b');
    });
    moving.push((ctx, t) => {
      ctx.save();
      ctx.translate(795, 296);
      for(let j=0;j<3;j++){
        const q=(t*.57+j*.32)%1;
        ctx.globalAlpha=Math.min(1,5*(1-q),q*6);
        ctx.fillStyle='#ffc49a';ctx.beginPath();
        ctx.arc(33+j*13+q*28,-70+j*14-43*q+70*q*q,6-j*.8,0,2*Math.PI);ctx.fill();
      }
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
      r(-9, -20, 367, 20, '#ed9481', 5, '#a56572');
    });
    const glint=new Path2D('M0 345H76L-14 484H-90Z M91 345H116L26 484H1Z');
    moving.push((ctx,t)=>{
      for(let i=0;i<2;i++){
        ctx.save();ctx.translate(i?1030:233,0);
        ctx.beginPath();ctx.rect(10,345,330,139);ctx.clip();
        ctx.translate(-122+580*((t*.142+.32+i*.53)%1),0);
        ctx.fillStyle='#f5fbff43';ctx.fill(glint);
        ctx.restore();
      }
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
      // Рыбный патруль с капитаном в иллюминаторе.
      const submarine=officeStamp(-136,-82,246,145,()=>{
        const rim='#397994';
        stroke('M-25 -37V-67H8M-87 2H-126',rim,14);
        stroke('M-25 -40V-67H8','#f8bf79',7);
        r(-102,-47,204,96,shade('#ffed9e','#e48e67',-41,80),48,rim,5);
        stroke('M-90 24H-34M33 24H90','#bf7067',7);
        for(const x of [-61,61])oval(x,-5,13,13,'#6eb6c4',rim,5);
        oval(0,0,42,42,'#517798',rim,4);
        oval(0,0,36,36,'#416c83','#a6dfdf',4);
        at(0,1,()=>catMark('#ffc27f','#784d5c'),.6);
      });
      path('M517 170H630L722 416H575Z M744 163H760L876 402H830Z', shade('#fff8c25f', '#dfefb100', 169, 236));
      const body = new Path2D('M-21 0Q0 -30 29 0Q1 28 -21 0L-42 14Q-35 0 -42 -13Z');
      moving.push((ctx, t) => {
        ctx.save();
        ctx.clip(pane);
        ctx.save();
        ctx.translate(761+64*Math.sin(t*.52),294+13*Math.sin(t*1.35));
        ctx.rotate(.058*Math.sin(t*1.35+.9));
        ctx.globalAlpha=.78;
        submarine(ctx);
        ctx.beginPath();ctx.ellipse(-124,2,7,6+25*Math.abs(Math.cos(t*10)),0,0,Math.PI*2);
        ctx.fillStyle='#ffcb79';ctx.fill();
        ctx.strokeStyle='#397994';ctx.lineWidth=3;ctx.stroke();
        for(let i=0;i<5;i++){
          const age=(i/5+t*.79)%1;
          ctx.globalAlpha=.8*(1-age);
          ctx.beginPath();ctx.arc(-136-65*age,2+Math.sin(age*10+i)*7-36*age*age,2+5*age,0,Math.PI*2);
          ctx.strokeStyle='#deffff';ctx.lineWidth=2;ctx.stroke();
        }
        ctx.restore();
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
      // Нарисованная пальцем на запотевшем стекле семейка утят.
      for(const [x,y,size] of [[565,301,.58],[790,344,.46],[1031,297,.94]])at(x,y,()=>{
        const mist='#efffffca';
        path('M60 -11Q108 -8 70 2Q68 23 43 23Q44 67 -8 62Q-71 59 -72 0Q-35 22 7 11Q-14 -12 8 -34Q48 -61 60 -11Z',
          '#ecfaff33',mist,7);
        oval(42,-18,5,5,mist);
        stroke('M-38 28Q-17 58 11 31M-84 72H51M-57 87H-8M8 87H40',mist,6);
      },size);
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
    // У супа на вывеске выросли курьерские крылья.
    for (const sign of [-1,1]) at(795,252,()=>{
      const cream='#fcd697';
      path('M94 -11Q169 -8 215 -38Q220 -1 177 2L205 4Q193 29 152 27L178 34Q146 54 94 32Z',cream);
      stroke('M103 8L156 5M103 23L130 24','#c36559',5);
      stroke('M248 -11H322M245 11H291M240 33H312',cream,8);
    },sign,1);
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
    const lid=officeStamp(-94,-48,188,57,()=>{
      r(-21,-37,42,22,'#ac6571',9,'#744d65',4);
      path('M-82 0Q-73 -27 0 -27T82 0Z',shade('#ffe4b4','#d19983',-30,30),'#936375',3);
      stroke('M-49 -10Q-42 -16 -22 -18',milk,4);
      r(-86,-4,172,8,'#f8d2a4',4,'#96616e',3);
    });
    for (const x of [605, 973]) at(x, 510, () => {
      r(-85, -61, 170, 61, shade('#efcfac', '#bc9192', 0, 0, -67, 140), 14, '#845873');
      r(-109, -50, 28, 12, '#a97579', 6, '#79536b');
      r(81, -50, 28, 12, '#a97579', 6, '#79536b');
      r(-88, -66, 176, 12, '#eed4bf', 4, '#79536b');
      r(-67, -50, 8, 41, '#ffe6d2', 4);
      r(-51, -50, 4, 41, '#ffe6d2', 2);
      r(-82, -11, 164, 6, '#ac6a7382', 3);
      steam(x, 417);
      moving.push((ctx,t)=>{
        const q=Math.max(0,Math.sin(t*3.2+x)),hop=q*q*(.72+.28*Math.sin(t*1.6+x));
        ctx.save();ctx.translate(x,445-hop*12);
        ctx.rotate(hop*(x<800?-.127:.127));
        lid(ctx);
        ctx.restore();
      });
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
      // Кухонный таймер. Деления превращаются в дуги разогрева.
      for(const side of [-1,1])at(800,246,()=>{
        path('M19 -70Q48 -119 89 -87Q116 -62 73 -33Z','#bd5e65','#855169',4);
        stroke('M40 -80Q57 -99 76 -86','#ffb686',6);
        stroke('M99 -34Q116 -20 113 -1M115 -51Q145 -24 137 6','#ac6073',6);
      },side,1);
      lobbyClock(800, 246, 1.02);
      jars(492, 316, 3);
      jars(996, 316, 3);
      r(420, 356, 742, 8, '#756376', 3);
      const cutlery=[478,548,620,1040,1103];
      const tools=[false,true].map(flat=>officeStamp(-24,-9,48,92,()=>{
        stroke('M0 0V55', '#758094', 7);
        if(flat){
          r(-18,35,36,42,'#d6d6c7',5,'#757389');
          for(const dx of [-9,0,9])r(dx-2,44,4,23,'#9b97a2',2);
        }else oval(0,55,14,21,'#d6d6c7','#757389');
        stroke('M-7 54V49L-5 45',milk,4);
        oval(0,0,5,5,'#d6d6c7','#757389',2);
      }));
      moving.push((ctx,t)=>{
        // Звон таймера отдаётся по рейке и раскачивает приборы по очереди.
        for(let i=0;i<cutlery.length;i++){
          const q=(t+5-i*.1)%5;
          ctx.save();ctx.translate(cutlery[i],356);
          ctx.rotate(Math.sin(q*7)*(.34*Math.exp(-q*1.2)+.026));
          ctx.globalAlpha=.84;tools[i===2?1:0](ctx);ctx.restore();
        }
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
        oval(825,504,79,4,'#77abc2');
        moving.push((ctx,t)=>{
          // Под носиком растёт капля, затем падает и разбивается о мойку.
          const f=(t*.76)%1;
          ctx.save();ctx.fillStyle='#ccf5fb';ctx.strokeStyle='#508ba9';ctx.lineWidth=1.8;
          if(f<.76){
            const drop=Math.max(0,(f-.51)/.25), size=Math.min(1,f*3);
            ctx.beginPath();ctx.ellipse(825,468+size*5+27*drop*drop,5*size,9*size,0,0,2*Math.PI);
            ctx.fill();ctx.stroke();
          }else{
            const splash=(f-.76)/.24;
            ctx.strokeStyle='#d5feff';ctx.globalAlpha=1-splash;
            ctx.beginPath();ctx.ellipse(825,503,7+39*splash,2+3*splash,0,0,Math.PI*2);ctx.stroke();
            for(const dir of [-1,1]){
              ctx.beginPath();ctx.arc(825+dir*(6+22*splash),499-58*splash*(1-splash),3.7,0,Math.PI*2);ctx.fill();
            }
          }
          ctx.restore();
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
      // Три хлопка начальства записаны в план мероприятй.
      at(-303,-49,()=>{
        for(const [x,y,a] of [[-54,-13,-.42],[0,6,.1],[54,-13,.48]])
          at(x,y,()=>pawPrint('#bf6557'),.76,.76,a);
        stroke('M-94 36H93M-69 49H64M-17 -40L-30 -57M0 -46V-70M18 -40L32 -59',pen,5);
      });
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
    // Первый слайд — уже нарисованный график. Дальше ракета берёт
    // с собой шефа, а на Луне появляется его фирменная печать.
    const pages=[0,1].map(landing=>officeStamp(0,0,530,250,()=>{
      const pen='#795e78', blue='#658da6', red='#c46f62';
      r(0,0,530,250,shade('#d6d5bd','#f2d6ac',0,250));
      for(let y=18;y<250;y+=28)r(0,y,530,2,'#94608616');
      for(let x=14;x<530;x+=28)r(x,0,2,250,'#94608612');
      for(const [x,y] of [[74,164],[450,58],[215,94],[104,47],[299,41],[309,195],[465,133]]) {
        r(x-9,y,18,3,blue);
        r(x-1,y-7,3,17,blue);
      }
      c.setLineDash([9,11]);
      stroke('M22 211Q137 202 156 150C194 45 87 90 158 126Q209 146 290 107',blue,4);
      c.setLineDash([]);
      at(410,145,()=>{
        oval(0,0,65,65,'#efbb7f',pen,4);
        for(const [x,y,d] of [[-32,-27,14],[19,-27,9],[18,33,16],[-26,17,7]])oval(x,y,d,d,'#d49573');
        if(landing) {
          stroke('M-12 -61V-139',pen,5);
          path('M-9 -138Q24 -150 65 -131V-89Q27 -108 -9 -95Z',red,pen,3);
          at(25,-117,()=>pawPrint('#ffe0a6'),.46);
        }
      });
      at(landing?289:278,landing?124:108,()=>{
        path('M-27 21Q-38 -53 0 -87Q36 -60 27 21L19 37H-19Z','#f4e3bf',pen,5);
        path('M-22 -48L0 -84L22 -48Z M-24 0L-45 35V54L-19 34M24 0L45 35V54L19 34',red,pen,4);
        oval(0,-13,23,23,blue,pen,4);
        at(0,-12,()=>catMark('#f9c17b',pen),.45);
        stroke('M-14 49V82M1 51V105M14 46V69',red,5);
      },.94,.94,landing?-.23:1.04);
    }));
    moving.push((ctx,t)=>{
      const p=t/3.65%3, k=p%1;
      if(p<1)return;
      ctx.save();
      if(p>=2&&k<1/9)pages[0](ctx,655,218);
      ctx.globalAlpha=Math.min(1,k*9,(3-p)*9);
      pages[Math.floor(p)-1](ctx,655,218);
      ctx.restore();
    });
  }

  function exchange() {
    r(0, 100, 1600, 172, '#433c69', 5, '#533657', 6);
    r(0, 248, 1600, 14, '#ce9771');
    r(0, 255, 1600, 5, '#ffdf95');
    const quotes=[];
    for (let i = 0; i < 8; i++) {
      const x = 16 + i * 200, col = (i % 3) ? '#80cfb9' : '#f89b87';
      r(x, 108, 168, 126, shade('#242652', '#433562', 108, 120), 8, '#75627c');
      glow(x + 78, 201, 114, col + '35');
      for (let j = 0; j < 5; j++) {
        const h = 9 + rand(59), dx = x + 16 + j * 28;
        if(i%3!==0 && i!==7)quotes.push([dx,h,i+j*.62]);
        else {
          r(dx, 192 - h, 22, h, col + 'be', 3);
          r(dx, 192 - h, 22, 4, '#e8ffff79', 2);
        }
      }
      // Курс падает на красных табло. Последнее, наоборот, оптимистично растёт.
      if(i%3===0 || i===7) at(x+84,153,()=>{
        const chart='M-67 -29L-29 5L-9 -16L25 16L38 4L66 32M66 8V32H41';
        stroke(chart,'#412f55',11);
        stroke(chart,i===7?'#b8f2cd':'#ffaf84',6);
      },1,i===7?-1:1);
      for (let j = 0; j < 4; j++) r(x + 14 + j * 35, 205, 28, 9, j ? '#a695c767' : col, 3);
    }
    moving.push((ctx, t) => {
      // Индексы по очереди растут и проваливаются, как волна по табло.
      for (const [x,height,delay] of quotes){
        const h=12+height*.68+17*Math.sin(t*1.52-delay)+7*Math.cos(t*2.9-delay);
        const top=192-Math.max(9,h);
        ctx.fillStyle='#78bdafaa';ctx.fillRect(x,top,22,192-top);
        ctx.fillStyle='#c2e9dbb9';ctx.fillRect(x,top,22,4);
      }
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
    // Участники созвона. Кто-то опять забыл включить микрофон.
    for (const [x,y,muted] of [[420,371,false],[702,239,true],[1173,340,false]]) at(x,y,()=>{
      const tone=muted?'#eda7a6':'#9de2d4';
      r(-63,-48,126,96,'#344978',13,tone,4);
      at(-7,1,()=>catMark(tone,'#344978'),.87);
      oval(49,33,23,23,'#354874',tone,3);
      r(45,19,8,17,tone,4);
      stroke('M39 30A10 10 0 0 0 59 30M49 40V46',tone,3);
      if(muted)stroke('M34 19L64 47','#f7a4aa',5);
    });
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
      // Микрофон в центре выключен. На других двух по очереди
      // появляется живая диаграмма голоса.
      const speaker=t%6<3;
      ctx.globalAlpha=.84;ctx.fillStyle='#baf9e8';
      for(let j=0;j<5;j++){
        const h=3+Math.abs(Math.sin(j*1.5+t*10)*Math.sin(t*Math.PI/3))*13;
        ctx.fillRect((speaker?371:1124)+8*j,(speaker?406:375)-h/2,4,h);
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
    // Ночной мобиль за портьерами: звёзды и спящие полумесяцы.
    for (const side of [-1,1]) at(800,150,()=>{
      const gold='#f5cb92';
      stroke('M305 -54V124M397 -54V178M255 -54V87',gold,3);
      path('M328 124A49 49 0 1 0 344 202Q267 213 328 124Z',gold);
      stroke('M280 165Q286 174 294 165','#8f6682',4);
      for (const [x,y,k] of [[397,189,1],[255,98,.62]])at(x,y,()=>{
        path('M0 -34L10 -10L36 -9L15 7L22 32L0 18L-21 32L-14 6L-36 -9L-10 -10Z',gold);
      },k);
    },side,1);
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
      at(0,164,()=>pawPrint('#eeb66c'));
    });
    for (const x of [251, 1341]) {
      // Пара призовых печатей в витринах начальника.
      at(x<800?122:1478,365,()=>{
        r(-105,-119,210,119,'#552f4b',4,'#b36d52');
        r(-88,-115,176,107,shade('#4c2644','#b35a45',-113,103),3);
        path('M-19 -58Q-10 -68 -25 -82Q-34 -107 0 -107Q34 -107 25 -82Q10 -68 19 -58Z',
          shade('#ffc978','#a65237',-100,34),'#7a4346');
        r(-60,-58,120,28,'#ffb557',9,'#904143');
        stroke('M-16 -96Q-4 -105 12 -98M-48 -49H26',milk,5);
        r(-65,-35,130,11,'#8e4044',4,'#6c2f47');
        r(-76,-21,152,21,'#e28b52',4,'#6e3443');
        r(-45,-15,90,8,'#ffdc84',2);
      },.91);
      pendant(x, 238, .83);
      glow(x, 278, 230, '#ffb4496b');
    }
    // Позолота на наградных печатях ловит свет по очереди.
    const glint=new Path2D('M0 -21L4 -4L17 0L4 4L0 21L-4 4L-17 0L-4 -4Z');
    moving.push((ctx,t)=>{
      const k=(t*.42+.33)%2, s=Math.sin((k%1)*Math.PI)**8;
      if(s<.03)return;
      ctx.save();ctx.translate(k<1?114:1471,278);
      ctx.rotate(k*2);ctx.scale(s,s);ctx.fillStyle='#ffefb6';ctx.fill(glint);
      ctx.restore();
    });
  }

  function delegates(nightRoom,sofaSeat) {
    // Начало координат — таз. Высота сиденья определяет положение
    // стоп на полу, край стола проходит перед коленями и пиджаком.
    const asleep=variant===4,reading=variant===1;
    const left=[535,246,553,546,391,593][variant];
    const right=[1084,1338,925,925,1128,957][variant];
    const bottom=sofaSeat?626:588, size=sofaSeat?.82:.97;
    const edge=nightRoom?'#383156':'#61415c', pants=nightRoom?'#514c7d':'#615775';
    const hair=nightRoom?'#423965':'#64475d', skin=nightRoom?'#ba94aa':'#dfaa90';
    const rim=nightRoom?'#c3bee0':'#ffe0ae', blush=nightRoom?'#9f7696':'#c37e78';
    const shadow=nightRoom?'#211d4d70':'#68375061';
    for(const dir of [1,-1]){
      const x=dir>0?left:right, bun=dir<0;
      const jacket=nightRoom?(bun?'#756192':'#5c5780'):(bun?'#ad7182':'#737696');
      const light=nightRoom?'#9b93bf':bun?'#dca4a7':'#abb3c6';
      if(!sofaSeat)swivel(x-dir*24,697,nightRoom?'#524979':'#945a61',.94);
      at(x,bottom,()=>{
        oval(12,21,76,10,shadow);
        oval(60,102,53,7,shadow);
        // Более дальняя нога выдвинута вперёд. Обе ступни стоят на полу.
        path('M7 -13L62 -11Q79 -10 78 7L77 82H56L51 14L3 15Z',edge,edge,4);
        path('M56 81H77L79 89Q98 90 98 99H56Z',edge,edge,3);
        stroke('M80 91L88 93',light,3);
        path('M-34 -11L40 -10Q61 -11 60 8L51 84H26L31 19L-19 18Q-38 15 -34 -11Z',pants,edge,4);
        stroke('M8 -2H40Q50 -2 50 9L46 36M31 74L49 74',light,3);
        path('M28 82H50L52 90Q70 91 71 102H24Z',hair,edge,4);
        stroke('M51 92L59 94M26 101H70',light,3);
        // Рука за корпусом и кисть на дальнем колене.
        stroke('M17 -70Q30 -55 35 -34L57 -27',edge,24);
        stroke('M17 -70Q30 -55 35 -34L57 -27',jacket,17);
        if(!reading)oval(61,-24,13,9,skin,edge,3);
        path('M-37 0Q-42 -34 -35 -64Q-31 -86 -9 -88L10 -87Q36 -83 33 -45L29 -8Z',
          shade(light,jacket,-86,65),edge,4);
        r(-9,-107,23,26,skin,5,edge,3);
        path('M-15 -88L7 -79L17 -87L25 -42Z',rim,edge,3);
        path('M-14 -84L-3 -61L4 -61L-3 -54L21 -25Z',jacket,edge,3);
        if(!bun)path('M6 -77L13 -78L17 -69L23 -49L15 -59L13 -68Z','#ae586e');
        stroke('M-32 -11L-13 -13',light,3);
        if(reading)at(57,-28,()=>{
          r(-11,-60,42,58,'#b07571',4,edge,4);
          r(-6,-56,32,49,'#efd5ae',3);
          r(0,-60,19,7,edge,3);
          for(let i=0;i<4;i++)r(-1,-45+i*7,i%2?15:21,3,'#ac8380');
          path('M7 1Q8 -11 15 -9L27 -7Q33 -1 28 4L13 6Z',skin,edge,3);
          stroke('M15 -4L24 -3',blush,2);
        },1,1,.25);
      },dir*size,size);
      const head=officeStamp(-58,-54,106,98,()=>{
        if(bun){
          oval(-34,-26,20,20,hair,edge,4);
          stroke('M-47 -29Q-43 -41 -30 -38',light,4);
          stroke('M-31 -19L-22 -35',rim,5);
        }
        path('M-24 11Q-36 -16 -12 -30Q30 -44 32 -5L41 6L33 10Q34 34 14 33L-10 27Z',skin,edge,4);
        path(bun?
          'M-14 20Q-39 14 -35 -16Q-31 -41 -1 -43Q29 -43 34 -20Q10 -17 3 -27Q4 -8 -9 -1Z':
          'M-14 20Q-35 16 -34 -10L-42 -22L-31 -23L-41 -38Q-22 -31 -7 -42L-12 -51Q2 -50 12 -42L20 -46Q42 -39 37 -18Q24 -10 6 -17L-6 5Z',hair,edge,4);
        stroke('M-26 -21Q-19 -32 0 -33',light,4);
        oval(-10,9,9,10,skin,edge,3);
        stroke('M-12 6L-7 11M22 22L30 21',edge,3);
        oval(14,14,6,3,blush);
        if(bun)oval(-11,19,4,4,rim,edge,2);
        else{
          r(10,-10,27,19,shade('#d7dbe2','#a5b8cc',-10,20),6,edge,3);
          stroke('M-4 -5H10M14 -4L18 -7',edge,3);
        }
        if(asleep)stroke('M17 0Q22 6 27 0',edge,3);
        else oval(23,0,3,5,edge);
      });
      const palm=officeStamp(-12,-16,35,34,()=>{
        path('M-8 -7L2 -13Q8 -15 7 -8L16 -7Q25 -2 17 7Q11 12 -8 7Z',skin,edge,3);
        stroke('M12 1L18 2',blush,2);
      });
      moving.push((ctx,t)=>{
        const phase=t*(asleep?1.27:2.55)+dir*1.6;
        const nod=Math.sin(phase),turn=Math.sin(phase*.47);
        const vote=!sofaSeat&&Math.max(0,Math.sin(.86*t+dir*1.57+variant*.84))**2;
        ctx.save();ctx.translate(x,bottom);ctx.scale(dir*size,size);
        ctx.save();
        ctx.translate(asleep?12:5,-120+nod*2+(asleep?7:0));
        ctx.rotate(asleep?.43+nod*.11:reading?.17+turn*.09:turn*.11+.08*nod-vote*.21);
        head(ctx);ctx.restore();
        // Локоть опирается на бедро или стол. При чтении кисть держит
        // планшет, во сне обе руки лежат на коленях.
        const elbow=sofaSeat?1:13, y=sofaSeat?-23:-35;
        const angle=reading?-.42+.03*nod:asleep?.02+.028*nod:-.14-1.11*vote;
        ctx.lineCap=ctx.lineJoin='round';
        ctx.beginPath();ctx.moveTo(-19,-66);ctx.quadraticCurveTo(-22,y-4,elbow,y);
        ctx.lineTo(elbow+42*Math.cos(angle),y+42*Math.sin(angle));
        ctx.lineWidth=28;ctx.strokeStyle=edge;ctx.stroke();
        ctx.lineWidth=21;ctx.strokeStyle=jacket;ctx.stroke();
        ctx.translate(elbow,y);ctx.rotate(angle);
        ctx.fillStyle=light;ctx.fillRect(31,-10,8,20);
        palm(ctx,49,0);ctx.restore();
      });
    }
  }

  function boardroom() {
    const nightRoom = variant === 3 || variant === 4;
    if (variant !== 3 && variant !== 5) {
      skyline();
      windowFrames();
    }
    floor(nightRoom ? '#8974ae' : '#d79183', nightRoom ? '#514069' : '#883f5d');
    if (!variant) briefing();
    if (variant === 1) {
      for (const x of [100, 1119]) blinds(x, 166, 380, 7);
      // К жалюзи прищепками прикреплены обе версии договора.
      for(const side of [-1,1])at(800+side*493,357,()=>{
        r(-80,-89,182,214,'#73426442',6);
        r(-91,-96,182,214,'#f9e3b9',5,'#b08c82',4);
        r(-25,-109,50,24,'#647892',5);
        for(let i=0;i<6;i++)r(-67,-62+i*16,i%3===2?90:133,6,'#858491',3);
        stroke('M-70 85H57','#ab8276',3);
        stroke('M-75 79Q-5 -7 -32 70Q-37 85 -12 54L-10 73L65 56','#6788a6',5);
        at(40,57,()=>{
          oval(0,0,39,39,null,'#bf6174',5);
          pawPrint('#bf6174');
        },.73,.73,side*.4);
      },.91,.91,side*.13);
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
    const sofaSeat=variant===1||variant===4;
    if(sofaSeat) {
      at(360,709,()=>sofa(-242,0),.86);
      at(variant===1?1240:1200,709,()=>sofa(-242,0),-.86,.86);
    }else swivel(762,697,nightRoom?'#524979':'#945a61',.94);
    delegates(nightRoom,sofaSeat);
    if(!sofaSeat) {
      r(306, 582, 988, 30, nightRoom ? '#28284b' : '#713d54', 9);
      for (const x of [344, 1172]) r(x, 591, 82, 120, '#a6796c', 5, '#855f69');
      r(261, 568, 1078, 29, nightRoom ? '#766794' : '#bf7257', 9, '#583954');
      r(271, 573, 1058, 6, nightRoom ? '#9eb6df' : '#ffd89d', 4);
      // Ближние спинки закрывают край стола, чашки и бумаги, но не
      // сидящих по другую сторону стола. Кэшируем этот план целиком.
      const desk=officeStamp(252,476,1070,268,()=>{
        for (const x of [516, 1126]) {
          r(x, 556, 96, 11, '#744c63', 3);
          r(x + 4, 558, 87, 5, '#f1dedb');
          r(x + 6, 549, 90, 8, '#60849f', 2);
        }
        cup(481,568);laptop(variant===5?818:variant===0?959:1041,568);
        cup(variant===5?1250:846,568);
        if(variant!==5)for(const x of [362,1210])swivel(x,731,nightRoom?'#585887':'#6995a2');
        c.globalCompositeOperation='source-atop';
        r(252,476,1070,268,shade('#361c5900',nightRoom?'#17144273':'#3f21575c',390,345));
      });
      moving.push(ctx=>desk(ctx));
      if (!variant) steam(846, 531);
    }
    const tints = ['#f785601c', '#fff4be14', '#f2a0a223', '#6546a928', '#422f843b', '#b03a5629'];
    r(0, 351, 1600, 405, shade('#361c5900', nightRoom ? '#17144273' : '#3f21575c', 390, 345));
    ambience(tints[variant], nightRoom ? '#a8ebff' : '#ffeb99');
  }

  // Дефлекторы стоек, общие для всего зала. Обод остаётся неподвижным,
  // ротор и блик вращаются вместе. Место под монитор шефа свободно.
  function rackCooling(light,centers) {
    if(!centers.length)return;
    const rotor=officeStamp(-34,-34,68,68,()=>{
      const vane=shade('#afc8dd','#6d79a5',-29,29);
      for(let j=0;j<5;j++)at(0,0,()=>{
        path('M-3 -5C-21 -23 -6 -32 10 -28Q14 -27 10 -20Q4 -15 5 -4Z',vane);
        stroke('M-5 -12Q-10 -25 4 -27',light+'8e',2);
      },1,1,j*Math.PI*.4);
      oval(0,0,8,8,'#8195bb','#303766');
      stroke('M-3 0H3','#283662',3);
    });
    const fans=[];
    for (const x of centers) {
      const y=306;
      r(x-92,y-42,184,86,'#3f4873',6,'#272e55',4);
      for(const sign of [-1,1]){
        const cx=x+42*sign;
        oval(cx,y,36,36,'#20264f','#7d94b2',4);
        oval(cx,y,32,32,null,light+'95',2);
        oval(x+83*sign,y-32,3,3,'#9bacca');
        oval(x+83*sign,y+33,3,3,'#9bacca');
        fans.push([cx,y,sign*(x<800?2.36:2.81)]);
      }
    }
    moving.push((ctx,t)=>{
      for(const [x,y,speed] of fans){
        ctx.save();ctx.translate(x,y);
        ctx.rotate(t*speed+.19*Math.sin(1.7*t+x));rotor(ctx);ctx.restore();
      }
    });
  }

  function serverRack(x, y, w, h, light, cooled) {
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
    const topRows=cooled?2:0;
    moving.push((ctx, t) => {
      ctx.fillStyle = light;
      ctx.globalAlpha = .82;
      for (let j = topRows; j < rows; j++) {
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
    // След из двух зеркальных профилей на матовом стекле. Свет расходится к краям.
    for (const sign of [-1,1]) at(800,427,()=>{
      path('M17 38L42 34V22Q24 23 25 8L12 6L23 -13L18 -24L24 -56L42 -38Q74 -43 78 -12V9L62 25V35L85 44V58H17Z','#8bdde7');
      stroke('M29 -13L43 -10M22 8L9 12M29 12L16 21','#38608c',4);
    },sign,1);
    path('M713 353H753L700 429V372Z M800 353H814L711 505H701Z M848 353H895L797 505H749Z', '#8ee2e94b');
    for (const x of [459, 521, 617, 929, 1061, 1146]) {
      const start = 800 + (x - 800) * (517 - 427) / (703 - 427);
      stroke('M' + start + ' 517L' + x + ' 703', '#fff8ec2e', 2);
    }
    stroke('M800 351V503', '#475d8d', 4);
    glow(799, 407, 335, light + 'ad');
    pulseLight(800, 230, 303, 159, '#9dfff480', 1.14);
    path('M679 516H925L1250 754H315Z', shade('#91e4f346', '#578bd538', 517, 190));
    // Сканирующая полоса расходится из шва между зеркальными профилями.
    const reflection=officeStamp(0,0,30,155,()=>{
      r(0,0,30,155,shade('#d3ffff00','#d3ffff9c',0,0,0,30));
      r(26,0,3,155,'#e1ffffc9');
    });
    moving.push((ctx,t)=>{
      const k=(t*.36+.25)%1;
      ctx.save();ctx.translate(800,353);ctx.globalAlpha=.78*Math.sin(Math.PI*k);
      reflection(ctx,68*k);ctx.scale(-1,1);reflection(ctx,68*k);ctx.restore();
    });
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
    // Магнитная лента проходит через два ролика и головку записи.
    stroke('M681 461L721 487H875L916 461','#2c2153',13);
    stroke('M681 461L721 487H875L916 461','#d1acc2',4);
    for (const x of [725,871]) {
      oval(x,472,15,15,'#9777a2','#353057',4);
      oval(x,472,6,6,'#ffd9b7');
    }
    const tape=new Path2D('M682 461L721 487H875L916 461');
    moving.push((ctx,t)=>{
      ctx.save();ctx.strokeStyle='#ffdfb6';ctx.lineWidth=5;
      ctx.setLineDash([17,63]);ctx.lineDashOffset=-t*85;ctx.stroke(tape);
      ctx.restore();
    });
    // На катушках одна и та же метка архива.
    for(const x of [604,992])at(x,365,()=>{
      oval(0,0,38,38,'#4e4875','#cfafce',5);
      pawPrint('#e9c2e3');
    },.73);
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
    // Батарея клюёт носом. Элементы заряда остаются видны через спящую мордочку.
    path('M665 292L649 240L719 289M875 289L941 240L925 292',light,'#426386',5);
    stroke('M687 355Q706 377 726 355M761 355Q780 377 800 355M732 387Q744 397 756 387','#2c4966',8);
    stroke('M962 331H981L962 351H981M988 293H1016L988 321H1016',light,6);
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
    const wires=new Path2D('M458 421Q471 426 480 443L548 521H584');
    for (const x of [0, 1600]) at(x, 0, () => {
      for (let i = 0; i < 5; i++) at(0, -26 * i, () => {
        stroke('M302 412H419Q463 412 480 443L548 521H647', '#243452', 16);
        stroke('M302 412H419Q463 412 480 443L548 521H647', i % 2 ? '#80bdb2' : '#697fa9', 7);
      });
      r(588, 395, 61, 143, '#6c8bac', 8, '#364971', 4);
      for (let i = 0; i < 5; i++) r(598, 410 + i * 26, 42, 9, light, 3);
    }, x ? -1 : 1, 1);
    moving.push((ctx,t)=>{
      ctx.save();
      ctx.setLineDash([21,252]);ctx.strokeStyle='#c2ffdf';ctx.lineWidth=4;
      for(let sign=1;sign>=-1;sign-=2){
        if(sign<0){ctx.translate(1600,0);ctx.scale(-1,1);}
        for(let i=0;i<5;i+=2){
          ctx.save();ctx.translate(0,-26*i);
          ctx.lineDashOffset=-t*97-i*40-sign*23;ctx.stroke(wires);
          ctx.restore();
        }
      }
      ctx.restore();
    });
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
    // После «уборки» в решётке застрял полосатый носок.
    const sock=officeStamp(-48,-93,142,184,()=>{
      const seam='#514678';
      path('M-34 -73H28V17L65 35C98 48 73 97 38 81L-15 60Q-34 51 -34 26Z',
        shade('#f2b2c3','#c879a0',-66,135),seam,5);
      r(-46,-88,86,30,'#e1c4bf',8,seam,4);
      for (const y of [-44,-18,8])r(-31,y,57,12,'#f2d6c6');
      path('M-31 22Q-3 19 -3 62Q-33 49 -31 22ZM58 35Q95 48 65 77L42 81Z','#f1ceb2');
    });
    const rush=new Path2D('M52 -45L86 -58M55 -22H108M51 2L83 11');
    const blade = new Path2D('M-16 -23C-92 -118 -22 -171 42 -146Q67 -136 43 -112Q10 -76 24 -19Z');
    const grille = new Path2D();
    const vane = shade('#aea2db', '#6261a3', -143, 111);
    for (const a of [55, 87, 118, 148]) {
      grille.moveTo(a, 0);
      grille.arc(0, 0, a, 0, Math.PI * 2);
    }
    moving.push((ctx, t) => {
      ctx.save();
      ctx.translate(787,260);ctx.scale(.86,.86);
      ctx.rotate(-.19-.14*Math.sin(t*3)-.04*Math.sin(t*6));
      ctx.translate(0,77);sock(ctx);
      ctx.globalAlpha=.54+.35*Math.cos(t*3);
      ctx.strokeStyle=light;ctx.lineWidth=5;ctx.stroke(rush);
      ctx.restore();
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
    // У хранилища два считывателя — для отпечатка лапы и для ключа.
    for(const x of [501,1099])at(x,430,()=>{
      r(-67,-75,134,157,'#344166',17,'#7192a6',6);
      r(-52,-60,104,126,'#245069',9,'#65aeac',3);
      if(x<800){
        at(0,7,()=>pawPrint(light),.87);
        for(let i=0;i<5;i++)r(-34,-29+i*14,68,4,'#245069');
      }else{
        oval(0,-18,22,22,null,light,9);
        stroke('M0 4V42H18M1 21H16',light,9);
      }
    },.71);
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
      // Контроль двух факторов идёт по очереди, от отпечатка к ключу.
      const read=t*.48%2, k=read%1, x=read<1?501:1099;
      ctx.save();ctx.globalAlpha=.88*Math.sin(Math.PI*k);
      ctx.fillStyle='#b9ffeb';ctx.fillRect(x-34,388+84*k,68,4);
      ctx.globalAlpha*=.28;ctx.fillRect(x-34,379+84*k,68,10);ctx.restore();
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
    // Нить накаливания реактора складывается в знак питания.
    const power='M771 271A54 54 0 1 0 829 271M800 251V305';
    stroke(power,'#af4b6c',22);
    stroke(power,'#fff6af',12);
    for (const x of [606,994]) for(const y of [277,320,363,492,535,578])
      at(x,y,()=>stroke('M-31 4L0 -6L31 4','#f2ba8b',6));
    glow(802, 386, 379, '#ff704782');
    pulseLight(800, 390, 276, 389, '#ffc35eb1', 2.87);
    const inlet=new Path2D('M454 263Q501 263 530 286L540 294');
    moving.push((ctx, t) => {
      ctx.save();ctx.lineWidth=6;ctx.strokeStyle='#ffcf91';
      ctx.setLineDash([23,184]);
      for(let j=0;j<4;j++){
        ctx.save();ctx.translate(0,51*j);
        ctx.lineDashOffset=-t*77-j*43;ctx.stroke(inlet);
        ctx.translate(1600,0);ctx.scale(-1,1);ctx.stroke(inlet);
        ctx.restore();
      }
      ctx.restore();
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
    const data=new Path2D('M120 179C120 351 543 129 536 316');
    const returnLine=new Path2D('M73 181C100 394 461 98 437 302');
    for (const x of [0, 1600]) at(x, 0, () => {
      paint(data,null,'#252448',15);
      paint(returnLine,null,hue,10);
      stroke('M26 166C28 357 329 184 337 293', light, 7);
      r(17, 158, 18, 14, frame, 4);
      r(61, 170, 24, 18, frame, 4);
      r(104, 170, 31, 20, frame, 4);
    }, x ? -1 : 1, 1);
    [mirrorHall, tapeLibrary, powerGrid, ventilation, vault, reactor][variant](light);
    const wide = variant === 0 || variant === 3;
    // Учитываем, где провод уходит за шкаф или стену зеркального зала.
    const visible=new Path2D();
    visible.rect(0,191,wide?235:218,42);
    if(!wide)visible.rect(219,192,variant===1?237:310,72);
    moving.push((ctx,t)=>{
      for(const sign of [-1,1]){
        ctx.save();
        if(sign<0){ctx.translate(1600,0);ctx.scale(-1,1);}
        ctx.clip(visible);
        const offset=t*(88+5*variant)+sign*91;
        ctx.setLineDash(wide?[16,79]:[23,237]);ctx.lineWidth=6;
        ctx.strokeStyle=light;ctx.lineDashOffset=-offset;ctx.stroke(data);
        ctx.setLineDash(wide?[11,93]:[14,322]);ctx.lineWidth=4;
        ctx.strokeStyle='#e3faff';ctx.lineDashOffset=offset*1.14;ctx.stroke(returnLine);
        ctx.restore();
      }
    });
    const w = wide ? 237 : 218;
    const positions = wide ? [0, 1363] : [0, 227, 1146, 1374];
    const led = ['#7df7ff', '#fbbb8a', '#79ffdd', '#89cffe', '#75ffdd', '#72e0fb'][variant];
    const fans=[];
    for (const x of positions) {
      const y = x > 0 && x < 1350 ? 267 : 235;
      const cooled=variant!==3&&(x===0||x>1350&&variant!==0&&variant!==5);
      if(cooled)fans.push(x+w*.5);
      serverRack(x, y, w, 701 - y, led, cooled);
      at(x + w * .5, 702, () => {
        path('M-80 0H80L101 53H-101Z', shade(led + '86', led + '00', 0, 54));
      });
    }
    rackCooling(led,fans);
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

  function holidayCorner(){
    // Уголок отдыха устроен прямо на соседней крыше.
    at(1424,504,()=>{
      const shadeColor='#59446e';
      r(-164,0,390,69,'#67557a',3);
      r(-170,-6,401,13,'#956075',5);
      stroke('M-159 -6H209','#f1b484',4);
      stroke('M-63 -16L-25 -174',shadeColor,9);
      at(-29,-149,()=>{
        path('M-120 0Q-96 -62 0 -62Q90 -62 120 0Z','#e17975',shadeColor,4);
        path('M-75 0Q-64 -46 0 -62Q-30 -45 -26 0ZM75 0Q64 -46 0 -62Q30 -45 26 0Z','#ffdfae');
        for(let i=0;i<5;i++)r(-120+i*48,0,48,18,i%2?'#f2cd99':'#b96275',[0,0,16,16]);
      },1,1,.23);
      stroke('M-74 -9L64 -49L106 -100M-62 -54L68 -7',shadeColor,12);
      path('M-89 -63L57 -54L97 -101H117L70 -38H-87Z','#efb67e',shadeColor,4);
    });
  }

  function interviewBird(x,y,dir,angle) {
    const coat='#4b3b6b';
    at(x,y,()=>{
      stroke('M-8 -27V0M7 -28V0','#ab5f62',6);
      path('M-20 -30L-71 -26L-34 -58L-42 -82L0 -66Z',coat);
      oval(0,-46,34,32,coat);
      if(dir>0) {
        path('M13 -55H27L22 -48L30 -34L23 -25L14 -33L18 -48Z','#f59278');
        stroke('M10 -58L16 -47L23 -52L31 -48','#ffdea0',4);
      }
    },dir*.91,.91,angle);
    const head=officeStamp(-26,-27,69,55,()=>{
      oval(0,0,23,24,coat);
      path('M20 -7L39 2L20 7Z','#f3ac6f');
      oval(8,-7,6,6,'#ffe7b0');oval(10,-7,3,3,coat);
    });
    const paper=dir<0&&officeStamp(-6,-2,48,54,()=>{
      r(-4,0,41,48,'#eed7bd',2,'#674776');
      for(let i=0;i<3;i++)r(4,10+i*8,24-3*i,4,coat);
      oval(23,36,6,6,null,'#bd6474',3);
    });
    const wing=new Path2D('M0 0Q-7 34 -52 18Q-28 -14 0 0Z');
    moving.push((ctx,t)=>{
      // Начальник задаёт вопрос. Соискатель кланяется вместе с резюме.
      const active=Math.max(0,dir*Math.sin(t*1.65));
      const nod=active*(.22+.14*Math.sin(t*10));
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(dir*.91,.91);
      ctx.save();ctx.translate(-5,-54);ctx.rotate(.1+nod);
      ctx.fillStyle='#79638f';ctx.fill(wing);ctx.restore();
      ctx.translate(14,-60);ctx.rotate(nod-.06);ctx.translate(7,-17);head(ctx);
      if(paper){
        ctx.translate(33,2);ctx.rotate(-.27+.09*Math.sin(t*3)-nod*.56);paper(ctx);
      }else{
        ctx.translate(18,3);ctx.rotate(nod*1.3);
        ctx.fillStyle='#ef965e';ctx.beginPath();
        ctx.moveTo(0,0);ctx.lineTo(19,0);ctx.lineTo(3,5);ctx.fill();
      }
      ctx.restore();
    });
  }

  function fireworks(){
    // Короткие дуги на дальнем плане. Ни белых вспышек, ни случайных частиц.
    const rays=new Path2D();
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,x=Math.cos(a),y=Math.sin(a),s=i%2?70:97;
      rays.moveTo((s-19)*x,(s-19)*y);rays.lineTo(s*x,s*y+3);
    }
    moving.push((ctx,t)=>{
      for (let i=0;i<2;i++){
        const k=(t*.27+.11+i*.32)%1;
        if(k>.76)continue;
        const s=.26+.89*(1-(1-k)**3);
        ctx.save();
        ctx.translate(i?1124:520,280+84*k*k);
        ctx.scale(s,s);
        ctx.rotate(i*.26);
        ctx.globalAlpha=.95*Math.sin(Math.PI*k/.76);
        ctx.strokeStyle=i?'#88f4f2':'#ffce87';
        ctx.lineWidth=7;ctx.stroke(rays);
        ctx.scale(.51,.51);ctx.rotate(.25);
        ctx.lineWidth=7;ctx.stroke(rays);
        ctx.restore();
      }
    });
  }

  // Дальняя полоса полёта движется вместе с городом, за антеннами,
  // игровыми платформами, огнями и праздничными растяжками.
  let skyTraffic;
  function paperwork() {
    const sheet=officeStamp(-27,-34,54,68,()=>{
      const line=rainy?'#685982':'#a6687a';
      path('M-21 -31H10L21 -19V27Q0 21 -20 31Z',rainy?'#e1d3d9':'#ffe0b9',line,3);
      path('M10 -31L9 -16L21 -19Z','#c28e9a',line,2);
      stroke('M-14 -8H13M-13 0H5M-13 8H-2',line,3);
      oval(9,12,7,7,null,'#c86471',3);
    });
    const count=rainy?4:3;
    return (ctx,t)=>{
      for(let j=0;j<count;j++){
        const k=(t*(.074+j*.008)+.17+j*.237)%1;
        const gust=t*2.35+j*8, s=.58+j*.092;
        const x=rainy?1661-1720*k:1720*k-62;
        const y=(rainy?184+k*179:343-k*123)+41*Math.sin(gust*.6);
        ctx.save();ctx.translate(x,y);
        ctx.rotate((rainy?1:-1)*(.38+.81*Math.sin(gust)+.3*Math.sin(gust*2)));
        ctx.transform(s,.19*Math.sin(gust),0,s*Math.cos(gust*.93),0,0);
        ctx.globalAlpha=.76;sheet(ctx);ctx.restore();
      }
    };
  }

  function charterFlight() {
    // Днём над пляжем буксируют рекламу отпуска, ночью в город
    // прилетает рейс с горящими бортовыми огнями.
    const line=moon?'#393869':'#825773';
    const aircraft=officeStamp(-97,-55,202,105,()=>{
      if(moon){
        path('M-85 -42H-70L-41 -11H33Q84 -11 91 5Q83 14 35 14H-49L-72 7Z',line);
        path('M22 8L-26 -45H-46L-18 6L-56 46H-33L26 11M-55 1L-89 16H-69L-40 6Z',line);
        stroke('M-69 -20L-60 -10H52L71 -6','#a18cc1',3);
        for(let x=-42;x<50;x+=10)r(x,-4,5,4,'#ffd7af',2);
        r(57,-4,11,4,'#ffecb6',2);
        for(const y of [-26,23])r(-31,y,29,9,line,4);
      }else{
        path('M-87 -4L-83 -42Q-66 -49 -55 -13L-11 -15Q-7 -36 21 -33L48 -16H62V18Q39 35 -83 7Z',
          '#ec805d',line,4);
        path('M-8 -15Q-4 -35 20 -31L43 -15Z','#a0e2e7',line,4);
        stroke('M16 -29V-15',line,3);
        path('M-77 -5H53V8Z M-78 -33H-69L-62 -22H-79Z','#ffdf9a');
        r(49,-18,20,37,'#ffd583',6,line,4);
        r(67,-4,21,10,line,5);
        path('M-2 2H36L-16 31H-47Z','#ffd28b',line,4);
        stroke('M-86 -4L-57 -6',line,6);
        oval(30,26,8,8,line);oval(30,26,3,3,'#fce5a4');
      }
    });
    const banner=!moon&&officeStamp(-214,-28,216,57,()=>{
      stroke('M0 0L-58 -21V22Z',line,3);
      path('M-58 -23Q-86 -12 -130 -22T-210 -21L-190 1L-210 23Q-172 13 -130 23T-58 21Z','#fceaac',line,3);
      at(-132,0,()=>pawPrint('#c95d60'),.51);
      stroke('M-173 -4L-161 -3M-174 4L-161 5M-102 0L-77 2M-102 9H-88','#cd7e66',4);
    });
    return (ctx,t)=>{
      const k=(t*(moon?.058:.052)+(moon?.5:.23))%1;
      const x=-130+k*2000, y=moon?317-108*k:333+12*Math.sin(t*.83);
      ctx.save();ctx.translate(x,y);ctx.rotate(moon?-.05:.06*Math.cos(t*.83));
      ctx.scale(moon?.68:.75,moon?.68:.75);
      if(moon){
        ctx.fillStyle='#87e4ff63';ctx.fillRect(-316,-7,246,2);ctx.fillRect(-242,6,175,2);
        aircraft(ctx);
        ctx.fillStyle='#ffc49f';ctx.globalAlpha=.55+.45*Math.sin(t*5);
        ctx.fillRect(-83,-44,8,6);ctx.fillRect(-46,41,9,6);
      }else{
        aircraft(ctx);
        const blade=4+39*Math.abs(Math.sin(t*14));
        ctx.fillStyle=line;ctx.fillRect(76,-blade,5,2*blade);
        ctx.translate(-82,0);ctx.rotate(.09*Math.sin(t*2.6));banner(ctx);
      }
      ctx.restore();
    };
  }

  function pigeonRace() {
    const plumage='#564173',rim='#ffcc9b';
    const body=officeStamp(-54,-24,104,50,()=>{
      path('M-8 -5Q14 -9 19 -16Q38 -24 39 -4Q30 19 9 16L-22 8L-50 13L-37 -2Z',plumage);
      path('M38 -10L48 -4L37 0Z',rim);
      oval(32,-10,3,3,rim);
      stroke('M-41 -1Q-9 4 17 -13',rim,3);
    });
    const shoulder=new Path2D('M8 -2Q-8 -31 -34 -21L-29 1Q-16 16 8 -2Z');
    const tips=new Path2D('M0 -12Q-15 -28 -52 -20L-31 -6L-37 -4Q-25 8 1 11Z');
    return (ctx,t)=>{
      for(let j=0;j<3;j++){
        const phase=t*7.5+j*4, flap=Math.sin(phase), s=.73-j*.12;
        const x=(t*131+841)%2100-108-j*115+j*26*Math.sin(t*1.41);
        const y=196+j*38+12*Math.sin(t*2.6+j)+4*Math.cos(phase);
        ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(-.07);
        for(const side of [1,-1]){
          if(side<0)body(ctx);
          ctx.save();ctx.translate(5*side,2);
          ctx.rotate(.9*flap+.29*side);
          ctx.fillStyle=side>0?plumage:'#795784';ctx.fill(shoulder);
          ctx.translate(-27,-11);
          ctx.rotate(.55*Math.sin(phase-.9)-.19);ctx.fill(tips);
          ctx.restore();
        }
        ctx.restore();
      }
    };
  }

  function roof() {
    skyline();
    if(variant===0){
      // Бумажная авиапочта оставляет петлю над крышами.
      skyTraffic=paperwork();
      at(884,219,()=>{
        c.setLineDash([12,12]);
        stroke('M-524 -29C-463 -10 -334 128 -233 56C-136 -21 -256 -42 -245 19Q-239 92 -62 25','#ffefc4b8',5);
        c.setLineDash([]);
      },.86);
      const mail=officeStamp(-106,-35,201,87,()=>{
        path('M-102 -21L89 -31L-45 47L-53 11Z','#ffe8bd','#a96b7f',4);
        path('M-53 11L87 -31L-34 25L-45 47Z','#d58e83');
        stroke('M-34 25L-44 46','#a96b7f',3);
      });
      moving.push((ctx,t)=>{
        ctx.save();ctx.translate(894+19*Math.sin(t*1.4),218+13*Math.cos(t*2.1));
        ctx.rotate(-.1*Math.sin(t*2.1));ctx.scale(.86,.86);mail(ctx);ctx.restore();
      });
    }
    if(variant===1){
      skyTraffic=charterFlight();
      pennants(102,23);
      holidayCorner();
    }
    if(variant===2){
      radioTower(217,621,1.08);radioTower(1455,621,.96);
      stroke('M-101 126Q25 323 217 239Q743 440 1455 270Q1579 335 1750 126','#574575',6);
      interviewBird(457,310,1,.21);
      interviewBird(1151,327,-1,-.13);
    }
    if(variant===3){
      // Даже туча ещё не закончила фразу.
      skyTraffic=paperwork();
      at(931,239,()=>{
        path('M-111 30C-181 28 -168 -48 -105 -44Q-51 -118 16 -62Q88 -82 97 -33C159 -41 177 30 100 30H52L16 65L21 30Z',
          shade('#b6add1','#716697',-73,100),'#b6b1d1',4);
        stroke('M-81 -45Q-48 -75 -18 -57','#e4c8d6',4);
      },.92);
      moving.push((ctx,t)=>{
        ctx.fillStyle='#534679';
        for(let i=0;i<3;i++){
          const bounce=Math.max(0,Math.sin(t*4.2-i*.94))**4;
          ctx.beginPath();ctx.arc(888+43*i,231-10*bounce,11,0,Math.PI*2);ctx.fill();
        }
      });
      radioTower(1339,651,1.14);
    }
    if(variant===4){
      skyTraffic=pigeonRace();
      // Клетчатые флаги на опорах стадиона.
      for(const side of [-1,1])at(800+side*630,351,()=>{
        stroke('M-15 -19V135','#564574',8);
        for(let i=0;i<8;i++)for(let j=0;j<4;j++){
          r(16*i-14,16*j+9*Math.sin(i*.86),17,17,(i+j)%2?'#604876':'#f1cbad');
        }
      },-side,1);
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
    if(variant===5){
      skyTraffic=charterFlight();
      fireworks();
      stringLights();
    }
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
  return function paintOffice(ctx, t, playerX, behindRail) {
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
      skyTraffic?.(ctx,t);
      ctx.restore();
    }
    if (lobbyInterior) lobbyInterior(ctx,t);
    behindRail?.();
    ctx.drawImage(c.canvas, 0, 0, 1600, 900);
    for (const animate of moving) animate(ctx, t);
    ctx.restore();
  };
};
