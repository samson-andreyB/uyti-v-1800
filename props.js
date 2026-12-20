// Предметы в игровом слое. Начало координат — середина основания.
(() => {
  const ink = '#19182c', white = '#fffefa', silver = '#d5e7f6', shade = '#8b94c5';
  const night = '#494873', red = '#ff4644', ruby = '#b51b47', gold = '#ffbd23';
  const mint = '#47efac', cyan = '#4cdbfc';
  const { PI, sin, cos } = Math;
  const paths = new Map();
  const icing = [
    ['#ff98da', '#ff3b82', '#bd2659', '#ffe1f8'],
    ['#92ffe1', '#11cda8', '#137771', '#e3fff3'],
    ['#cb7749', '#702d3f', '#521b39', '#ffb17a']
  ];
  window.drawProp = function (c, type, time = 0, active = false, x = 0) {
    c.save();
    c.lineJoin = c.lineCap = 'round';
    const shake = active ? sin(time * 61) : 0;
    const phase = (time * 4) % 1;
    const pulse = .5 + .5 * sin(time * (active ? 14 : 4));
    const led = active ? red : mint;
    function fade(y0, y1, top, bottom) {
      const gradient = c.createLinearGradient(0, y0, 0, y1);
      gradient.addColorStop(0, top);
      gradient.addColorStop(1, bottom);
      return gradient;
    }
    // Светодиоды и отражения рисуются в тех же координатах, что и сам предмет.
    function glow(x, y, r, color, strength) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color + '00');
      c.save();
      c.globalAlpha *= strength;
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r*2, r*2);
      c.restore();
    }
    function glint(x, y, delay, size = 10) {
      const f = ((time + delay) % 3.4) / .56;
      if (f >= 1 || f <= 0) return;
      at(x, y, .54 * f - .27, () => {
        const s = size * sin(f * PI);
        c.scale(s, s);
        path('M0 -1Q.1 -.1 .85 0Q.1 .1 0 1Q-.1 .1 -.85 0Q-.1 -.1 0 -1Z', white);
      });
    }
    function paint(p, color, width, border = ink) {
      if (color) { c.fillStyle = color; c.fill(p); }
      if (width) { c.lineWidth = width; c.strokeStyle = border; c.stroke(p); }
    }
    function path(d, color, width = 0, border) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      paint(paths.get(d), color, width, border);
    }
    function stroke(d, color, width) { path(d, null, width, color); }
    function rect(x, y, w, h, r, color, width = 0) {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      paint(p, color, width);
    }
    function oval(x, y, rx, ry, color, width = 0) {
      const p = new Path2D();
      p.ellipse(x, y, rx, ry, 0, 0, PI * 2);
      paint(p, color, width);
    }
    function at(x, y, rotation, draw) {
      c.save();
      c.translate(x, y);
      c.rotate(rotation);
      draw();
      c.restore();
    }
    function mirror(draw) {
      draw();
      c.save();
      c.scale(-1, 1);
      draw();
      c.restore();
    }
    function ring() {
      mirror(() => {
        for (let i=0; i<2; i++) {
          const f = (time * 2.2 + i * .5) % 1;
          at(51 + 19*f, -70 - 17*f, 0, () => {
            c.scale(1 + .85*f, 1 + .8*f);
            c.globalAlpha *= sin(f * PI);
            stroke('M0 0Q10 4 9 15', ink, 6);
            stroke('M0 0Q10 4 9 15', '#ffe758', 3);
          });
        }
      });
    }
    function steam(x, y) {
      for (let i = -1; i < 2; i++) {
        const f = (time * .89 + 0.4 * i + 1) % 1;
        at(x + 15 * i + sin(time * 5 + i) * 3, y - f * 22, .1 * sin(7*time + i), () => {
          c.globalAlpha *= sin(f * PI);
          c.scale(.72 + .83 * f, .68 + .67 * f);
          stroke('M0 0 C8 -10 -8 -9 1 -21', '#685781a1', 7);
          stroke('M0 0 C8 -10 -8 -9 1 -21', white, 4);
        });
      }
    }

    switch (type) {
      case 'gate':
        rect(25, -108, 48, 101, 5, fade(-72,-9,shade,silver), 5);
        rect(55, -104, 15, 96, 1, fade(-74,-15,night,shade));
        rect(30, -101, 6, 90, 2, white);
        stroke('M60 -53H65 M60 -46H65 M60 -39H65',night,2);
        path('M27 -89H66V-54L58 -60L27 -64Z','#3c38627a');
        rect(18, -15, 61, 13, 4, night, 4);
        stroke('M24 -11H51', shade, 3);
        path('M30 -26L52 -41V-29L30 -17Z M36 -17L52 -28V-23L42 -17Z','#ffffff92');
        stroke('M60 -33H65M60 -28H65M60 -23H65',night,2.4);
        for(const x of [25,72])oval(x,-9,2.3,2.3,silver,1.3);
        rect(20, -128, 57, 34, 8, night, 5);
        stroke('M26 -123Q26 -125 31 -125H60',silver,2.4);
        rect(27, -122, 42, 18, 5, ink);
        rect(31, -118, 34, 9, 3, led);
        stroke('M39 -119V-109M48 -119V-109M57 -119V-109',ink,2);
        glow(48, -114, 30, led, .32 + .46*pulse);
        rect(33 + 21*pulse, -117, 9, 6, 2.5, white);
        rect(31, -61, 23, 31, 4, ink);
        at(3 * pulse-1.5,0,0,()=>stroke('M36 -45H49 M43 -52L49 -45L43 -38', led, 4));
        glow(43, -45, 18, led, .35 * pulse);
        oval(44, -89, 21, 21, fade(-110, -68, silver, night), 5);
        stroke('M29 -97Q34 -106 46 -106',white,2.4);
        at(44, -89, shake * 0.09, () => {
          rect(-121, -10, 124, 20, 7, fade(-10,10,'#fff56c','#ff921a'), 4.5);
          for (let i = 0; i < 4; i++) {
            at(-111 + i * 24, 0, 0, () => path('M0 9L10 -9H22L12 9Z', ink));
          }
          stroke('M-25 -6H-112', '#fff8cfbb', 3);
          stroke('M-22 6H-113', '#78343999', 3);
          const shine=(time*.85)%1;
          if(shine<.5)at(-109+shine*166,0,0,()=>{
            path('M-4 8L6 -8H13L3 8Z M6 8L16 -8H19L9 8Z','#ffffea93');
          });
          rect(-121,-10,11,20,5,night,3);
          stroke('M-117 -5V2', white, 2.3);
          oval(0, 0, 12, 12, fade(-9,11,white,shade), 3.5);
          stroke('M-9 -3Q-7 -9 -1 -9',white,2);
          stroke('M-3 3L3 -3', night, 3);
          glint(-116,-7,1.3);
        });
        if (active) {
          at(-74, -89, shake * 0.22, () => {
            glow(0,0,75,gold,.82);
            path('M-35 -22L-9 -14L-5 -43L6 -16L27 -27L14 -6L40 6L12 11L13 34L-4 18L-29 31L-15 5L-43 2L-15 -6Z', gold, 4);
            path('M-18 -9L-4 -5L-3 -21L4 -7L13 -12L7 -1L21 5L5 6L5 19L-2 9L-16 14L-7 2Z', white);
          });
        }
        break;

      case 'printer':
        rect(-55, -41, 110, 39, 6, night, 5);
        rect(-45, -31, 90, 21, 4, shade, 3);
        rect(-23, -29, 46, 7, 3, ink);
        stroke('M-47 -8H44',silver,2);
        for(let x=-32;x<=32;x+=8)rect(x-2,-19,4,7,2,night);
        at(0, -2 * Math.abs(shake), 0, () => {
          at(0, active ? 12*phase-8 : 0, .04 * shake, () => {
            path('M-51 -66L-61 -98L-4 -108L8 -78Z', silver, 4);
            path('M-36 -72L-30 -108L36 -103L31 -73Z', white, 4);
            path('M-46 -94L-34 -97L-32 -88L-45 -84Z','#8d99cd');
            stroke('M-21 -99L12 -96 M-22 -91L22 -87', shade, 3);
            at(20,-94,-.32,()=>{
              rect(-8,-8,17,14,2,'#ffe7be',1.8);
              stroke('M-5 -2L-1 2L5 -4',red,2.8);
            });
          });
          rect(-58, -87, 116, 46, 9, shade, 5);
          rect(-48,-84,97,8,4,night);
          rect(-34 + 55 * (active ? phase : .5 + .5*sin(2*time)), -83, 13, 6, 2, active ? cyan : silver);
          rect(-66, -76, 132, 46, 10, fade(-76,-30,white,'#a4b7df'), 5);
          path('M-63 -56V-67Q-63 -73 -55 -73H51L43 -55Z', white);
          path('M46 -72H55Q63 -72 63 -66V-40Q63 -33 56 -33H46Z', shade);
          stroke('M51 -59H58 M51 -52H58 M51 -45H58',night,2.8);
          rect(-56, -68, 34, 15, 4, ink);
          rect(-52, -64, active ? 6 + 20*phase : 26, 7, 2, led);
          oval(33, -61, 6, 6, led, 3);
          glow(33,-61,18,led,.42+.54*pulse);
          oval(31,-63,2,2,white);
          for(let i=0;i<3;i++){
            rect(-17+i*13,-65,9,8,2,night,1.6);
            rect(-15+i*13,-63,5,3,1,active&&i===Math.floor(phase*3)?gold:silver);
          }
          stroke('M-56 -51H40',shade,1.5);
          rect(-49, -47, 93, 12, 4, ink);
          path('M-39 -41H32Q29 -29 13 -25H-58Q-44 -29 -39 -41Z', white, 3);
          path('M-38 -40H30L26 -34H-42Z',silver);
          stroke('M-31 -35H10 M-36 -30H-10', shade, 2.5);
          at(16,-33,.2,()=>{
            oval(0,0,7,6,ruby,1.3);
            stroke('M0 -3V0 M0 3V3.1',white,2);
          });
          glint(57,-72,.6);
        });
        if (active) {
          at(-55 - 66 * phase, -40 - 37 * phase, -0.5 + phase * 0.9, () => {
            c.globalAlpha *= 1 - phase ** 3;
            path('M-30 -17H22L30 -9V17H-30Z', white, 3);
            path('M22 -17V-9H30', shade, 2);
            stroke('M-22 -7H11 M-22 0H20 M-22 7H-4', shade, 3);
          });
        }
        break;

      case 'plant':
        at(0, -42, sin(time * 2.7) * .043 + .045*shake, () => {
          mirror(() => {
            at(0,0,.06 * sin(3*time),()=>{
              path('M0 -3C-4 -52 23 -73 55 -67C52 -36 38 -34 26 -31L35 -43L19 -33L8 -3Z', fade(-66,-20,'#64f695','#028075'), 4);
              path('M4 -23Q32 -59 48 -63Q14 -61 4 -23Z','#b5ff84');
              stroke('M8 -24Q20 -51 39 -56 M21 -44L23 -53 M24 -46L39 -48', '#177861', 2.7);
              stroke('M21 -56Q32 -65 51 -64','#e1ffad',2.7);
            });
            at(0,0,.07 * sin(4.5*time + 2),()=>{
              path('M4 -2Q29 -47 57 -22Q48 5 23 -9Z', fade(-29,-4,'#adff4c','#0da453'), 4);
              stroke('M10 -7Q27 -21 42 -18 M34 -18L40 -11', '#146766', 2.4);
              stroke('M29 -22Q39 -27 50 -22','#e5ff78',3);
            });
          });
          if (!active) {
            at(0,0,.045*cos(time*2.7),()=>{
              path('M0 -1C-5 -52 -41 -46 -10 -97Q30 -80 18 -53L7 -63L16 -45Q6 -29 7 -2Z', fade(-92,-15,'#cbff4e','#09ac5b'), 4);
              path('M-10 -92Q17 -79 16 -59L5 -68L12 -46L3 -32Z', '#199e5396');
              path('M-15 -64Q-15 -78 -10 -88Q-9 -73 -2 -57Z', '#f9ff9d');
              stroke('M1 -20Q0 -48 -5 -68 M-1 -48L-11 -57 M-4 -60L4 -74', '#178b61', 3);
              oval(-14,-72,4,5,'#b4ffff',1.8);
              oval(-15,-74,1.6,1.6,white);
              glint(-15,-74,1.7);
            });
          } else {
            const bite = .045 + .38 * Math.abs(sin(time * 8));
            stroke('M1 -14Q24 -41 7 -59', ink, 17);
            stroke('M1 -14Q24 -41 7 -59', '#81e247', 9);
            oval(-4, -66, 30, 30, ink);
            oval(-14,-60,14,7,'#ff4979');
            at(18, -66, bite, () => {
              path('M-6 2L-15 16L-25 3L-38 17L-43 3L-54 15L-62 -5Z', white, 2.8);
              path('M-67 0Q-48 -40 -20 -35Q7 -32 10 0Z', fade(-34,0,'#ff7b32','#df1740'), 4);
              stroke('M-58 -4H2', '#ffae55', 4);
              stroke('M-49 -18Q-42 -26 -35 -28','#ffefa0',3);
              oval(-37,-14,4,4,'#ffe792');
              oval(-29,-10,2,2,'#ffe792');
              oval(-14, -17, 8, 10, white, 3);
              oval(-17, -16, 3, 5, ink);
              stroke('M-28 -29L-5 -19', ink, 5);
            });
            at(18, -65, -bite, () => {
              path('M-7 2L-17 -11L-28 1L-41 -12L-48 1L-56 -10L-63 7Z', white, 3);
              path('M-66 0Q-43 37 -9 23Q7 17 10 0Z', fade(1,24,red,ruby), 4);
              stroke('M-56 4H1','#ff9560',3);
              oval(-36,13,4,3,'#ffaf5d');
              oval(-26,18,2,2,'#ffaf5d');
            });
          }
        });
        path('M-36 -45L-27 -7Q-26 -2 -20 -2H22Q27 -2 28 -8L36 -45Z', fade(-32,-3,'#f87834','#ffb549'), 4);
        path('M-32 -36L-30 -28H15L11 -5H24L32 -36Z', '#d34747');
        path('M-12 -22L-13 -27L-6 -23H2L9 -27L8 -19Q9 -12 -2 -12Q-12 -12 -12 -22Z','#d45735');
        stroke('M-6 -20V-18 M2 -20V-18','#ffdb80',2);
        stroke('M-23 -24L-20 -11', '#ffdb88', 4);
        rect(-40, -52, 80, 18, 5, fade(-50,-37,'#ffbb4a','#f47935'), 4);
        rect(16,-49,21,12,3,'#df5039');
        stroke('M-34 -46H-8 M-2 -46H4', '#ffed99', 3);
        break;

      case 'mug':
        if (!active) steam(0, -80);
        at(0, 0, active ? shake * .06 : sin(time * 2.8) * .037, () => {
          path('M-29 -68L-21 -6Q-21 -2 -16 -2H16Q21 -2 21 -6L29 -68Z', white, 4);
          path('M10 -65L6 -5H18L26 -65Z', shade);
          path('M-22 -14H19L17 -10H-21Z','#71516e85');
          stroke('M-17 -6H7','#cfbbc0',2);
          path('M-29 -57H29L24 -16H-24Z', fade(-55,-18,'#ffe84a','#ffa225'), 3.5);
          path('M12 -55H27L22 -18H8Z', '#ff7c37');
          for(let x=-22;x<26;x+=5){
            at(x,-35,-x*.004,()=>stroke('M0 -18V16','#ad472730',1.7));
          }
          path('M-25 -57L21 -56L12 -50L-16 -51Z','#c638295c');
          stroke('M-24 -51H8M-23 -46L-21 -32','#fff8a0',2.5);
          if (active) {
            mirror(()=>{
              path('M4 -41L19 -47Q19 -31 4 -41Z',white,2.2);
              oval(10,-41,2,2.6,ink);
              stroke('M4 -40L18 -48', ink, 3.3);
            });
            path('M-12 -32Q0 -37 12 -32Q9 -19 0 -21Q-9 -19 -12 -32Z',ink,2);
            oval(0, -26, 6, 3, red);
            path('M-10 -31L-6 -26L-4 -32Z M4 -32L6 -26L10 -31Z',white);
            at(0,-67,0,()=>{
              c.transform(1,0,.098 * cos(time*10),.83 + .17*pulse,0,0);
              c.translate(0,67);
              path('M-29 -67C-56 -69 -74 -115 -47 -116Q-39 -118 -35 -100C-27 -98 -27 -152 -8 -130C-2 -122 -14 -107 0 -99Q17 -135 32 -119C46 -107 14 -94 27 -67Z', fade(-132,-68,'#ed862e','#742837'), 4);
              path('M-29 -70Q-45 -77 -50 -88L-33 -80Q-20 -77 -12 -97Q-3 -86 9 -87Q24 -93 26 -108Q18 -76 24 -70Z','#632239');
              stroke('M-32 -78Q-48 -91 -46 -105 M-19 -98L-13 -119 M14 -104L23 -113', '#ffcf79', 4);
              path('M-27 -70Q-32 -80 -19 -86Q-7 -74 5 -87Q11 -84 19 -87L17 -70Z','#c45725');
              path('M-24 -67Q-26 -80 -18 -78Q-12 -76 -7 -79Q-2 -83 4 -78Q10 -83 21 -73L23 -67Z','#ffe3aa',2.4,'#853527');
              oval(-14,-119,2.4,3.8,white);
            });
            path('M-30 -69Q-22 -73 -7 -66Q11 -70 30 -69V-62Q20 -60 24 -48Q16 -44 16 -56Q14 -62 5 -58Q-2 -54 -14 -59L-26 -61Z',fade(-69,-50,'#c45724','#612033'),2.6);
            stroke('M-24 -65L-14 -63M17 -64L22 -65','#ffdb84',2);
            for(let i=0; i<3; i++){
              const f = (time * 1.8 + i / 3) % 1;
              const side = i === 1 ? -1 : 1;
              at(side * (26 + 40*f),-91 - 40 * sin(f * PI) + 32*f,side * (2.5*f-.8),()=>{
                c.globalAlpha *= sin(f*PI);
                oval(0,0,5,8,'#be5c27',3);
                oval(-1,-3,1.8,2.4,'#ffecba');
              });
            }
          } else {
            mirror(()=>{
              if ((time + .5)%3.2 < .17) stroke('M7 -38Q11 -43 15 -38',ink,3.5);
              else {
                oval(11, -40, 4.4, 6, ink);
                oval(12, -42, 1.6, 1.6, white);
              }
              oval(16,-32,4,2.6,'#ff6953');
            });
            stroke('M-7 -32Q0 -23 7 -32', ink, 3.3);
            path('M-29 -70L-25 -82H25L29 -70Z', fade(-82,-70,shade,night), 4);
            rect(-32, -74, 64, 10, 3, night, 4);
            rect(-12,-86,23,5,2,night,2.4);
            stroke('M-7 -85H5 M21 -78L22 -76',silver,1.9);
            path('M-25 -66Q-22 -57 -15 -63H24L25 -59Q-4 -60 -26 -60Z','#71517570');
            stroke('M-24 -79H-10 M-26 -70H2 M7 -70H11', silver, 2);
            glint(-24,-79,.3);
          }
        });
        break;

      case 'cooler':
        if (active) steam(0, -160);
        at(0, -108, shake * 0.055, () => {
          rect(-36, -55, 72, 59, 16, fade(-54,-33,'#f3ffff','#8ed8ff'), 5);
          const wave = 7 * sin(time * (active ? 14 : 4));
          const surface = new Path2D();
          surface.moveTo(-33,-39);
          surface.bezierCurveTo(-14,-40+wave,14,-40-wave,33,-41);
          paint(surface,null,3,active ? '#ffcb5b' : '#36c6ff');
          surface.lineTo(33,-10); surface.quadraticCurveTo(33,1,20,1);
          surface.lineTo(-20,1); surface.quadraticCurveTo(-33,1,-33,-10);
          paint(surface, active ? fade(-42,0,'#ffb321','#f44733') : fade(-42,0,'#2fd8ff','#334ed1'));
          rect(19, -48, 9, 46, 4, '#371f9959');
          for (let i = 0; i < 5; i++) {
            const f = (time * (active ? 2 : 0.48) + i * 0.2) % 1;
            const s = (1.4 + (i % 3) * 1.6) * sin(PI*f);
            const bx = 14 * sin(i * 4 + f*3), by = -3 - f * 34;
            oval(bx, by, s, s, active ? '#fff29f' : cyan);
            oval(bx - .3*s, by - .3*s, .46*s, .46*s, white);
          }
          stroke('M-25 -28V-41Q-25 -47 -15 -47H-7 M-25 -20V-15', white, 5);
          stroke('M-35 -31H35 M-35 -10H35', ink, 3);
          stroke('M-31 -28H29 M-29 -7H28', '#ffffff8a', 2);
          path('M-17 -12L-7 -28H-2L-12 -12Z M-6 -12L3 -28H14L3 -12Z','#e7ffff68');
          stroke('M-15 -51H13','#ffffffc0',2.4);
          glint(-23,-46,1.5);
        });
        rect(-42, -106, 84, 104, 6, fade(-77,-9,'#a7acdc',silver), 5);
        rect(27, -103, 12, 98, 3, shade);
        rect(-37, -103, 7, 97, 3, white);
        rect(-31, -75, 58, 49, 5, fade(-70,-37,ink,night), 3.5);
        rect(-33, -37, 62, 12, 3, shade, 3);
        stroke('M-28 -33H22',white,2);
        for(let x=-25;x<24;x+=7)rect(x,-33,3,6,1,night);
        const drip = (time * .62) % 1;
        if (drip > .48) {
          const dropY = 19 * Math.max(0, (drip - .85)/.15) ** 2;
          at(14,-60+dropY,0,()=>{
            const scale = Math.min(1,(drip-.48)*3);
            c.scale(scale,scale);
            path('M0 -3C-13 12 13 12 0 -3Z',cyan,1.8);
            oval(-1,4,1.5,1.5,white);
          });
        } else if (drip < .13) {
          at(14,-38,0,()=>{
            c.globalAlpha *= 1 - drip/.13;
            oval(0,0,5 + 46 * drip,2,cyan);
            mirror(()=>oval(3+50*drip,-5*sin(drip*24),2,2,white));
          });
        }
        for (const i of [-1, 1]) {
          rect(16 * i - 6, -80, 9, 20, 3, silver, 3);
          rect(16 * i - 11, -80, 19, 13, 3, i < 0 ? red : cyan, 3.5);
        }
        rect(-46, -106, 92, 26, 5, white, 4);
        rect(-26, -100, 52, 13, 4, ink);
        rect(-20, -96, 26, 5, 2, led);
        oval(16, -93.5, 3, 3, active ? '#ffdb57' : cyan);
        glow(16,-93.5,16,active ? gold : cyan,.45+.32*pulse);
        stroke('M-23 -16H-14 M-9 -16H0 M5 -16H14', shade, 4);
        break;

      case 'donut':
        // Цвет сохраняется при превращении несъеденного пончика в ловушку.
        const flavor = Math.max(0, Math.min(2, Math.floor(x * 3 / 1600)));
        const [top,bottom,edge,glaze] = icing[flavor];
        at(0, -38, .16 * sin(time * 2.5 + flavor * 2), () => {
          oval(0, 0, 36, 36, fade(9,36,'#ffce55','#ce633a'), 4.5);
          path('M-34 -4C-34 -24 -18 -34 0 -34Q33 -34 34 -6C34 13 27 3 21 17Q15 34 8 21Q4 14 -6 22C-15 33 -22 27 -23 15Q-22 9 -30 11Q-36 11 -34 -4Z', fade(-24,17,top,bottom), 3);
          path('M-21 12Q-15 26 -5 16Q4 11 8 18Q16 25 22 11Q14 31 9 21Q4 12 -6 20Q-17 32 -21 12Z',edge);
          oval(0, -1, 11, 12, '#ae5350', 3);
          oval(0, 1, 8, 7, ink);
          stroke('M-25 -13Q-18 -25 -8 -26 M-28 -6L-28 -4 M11 -26Q15 -25 17 -23', glaze, 4.4);
          stroke('M-21 -16L-17 -20 M16 11L17 9',white,2.5);
          for (const [x, y, a, col] of [[-21, 2, -0.7, gold], [-11, -18, 0.7, cyan], [4, -25, -0.35, gold], [23, -11, 1.05, white], [18, 4, -0.6, mint], [10, 17, 0.9, white], [-12, 16, -0.25, cyan]]) {
            at(x, y, a + .2*flavor, () => {
              stroke('M-3 1H3',edge,5.2);
              stroke('M-3 -1H3',flavor===1 && (col===mint || col===cyan) ? '#ff4b78' : col,4);
            });
          }
          glint(-25,-22,.07 + flavor,12);
        });
        break;

      case 'phone':
        const ringPower = active ? .32 + .68 * Math.max(0, sin(6*time)) : 0;
        const ringY = -Math.abs(shake * 9 * ringPower);
        const sway = .14 * shake * ringPower;
        // Телефонный провод тянется за трубкой при каждом звонке.
        at(45,-8,0,()=>{
          const endX = 43 * cos(sway) + 48 * sin(sway);
          const endY = 43 * sin(sway) - 48 * cos(sway) + ringY;
          c.transform(1,0,(45-endX)/41,(-8-endY)/41,0,0);
          const cord = 'M0 0Q27 0 14 -11C4 -20 1 -4 12 -7Q24 -10 14 -18C4 -27 1 -11 12 -14Q24 -17 14 -25C4 -34 1 -18 12 -21Q24 -24 14 -32L0 -41';
          stroke(cord,ink,5);
          stroke(cord,shade,1.9);
        });
        path('M-49 -9C-49 -26 -35 -28 -33 -54H33C35 -28 49 -26 49 -9Z', fade(-53,-12,'#fc7b46','#ed2336'), 5);
        path('M19 -50H31Q31 -32 45 -19V-10H26Z', ruby);
        path('M-34 -40L-30 -54H31L34 -40L20 -33H-20Z','#a6183b');
        rect(-51, -14, 102, 12, 5, ruby, 4);
        stroke('M-45 -10H-25 M24 -10H45','#ee5451',2.4);
        stroke('M-41 -23L-33 -34', '#ffb378', 4);
        oval(0, -30, 22, 19, fade(-46,-13,white,silver), 3.5);
        oval(0, -30, 9, 8, active ? '#fff46b' : gold, 3);
        if (active) glow(0,-30,29,gold,.82 * ringPower);
        for (let i = 0; i < 10; i++) {
          const a = i * PI/5 + .18 * sin(11 * time) * ringPower;
          oval(16 * cos(a), -30 + 13.5 * sin(a), 2.5, 2.5, ink);
        }
        at(0, ringY, sway, () => {
          path('M-51 -49Q-54 -77 -17 -80H17Q54 -77 51 -49L28 -46Q28 -61 14 -61H-14Q-28 -61 -28 -46Z', fade(-79,-51,'#ff7547','#ee173d'), 5);
          mirror(() => {
            path('M0 -63L19 -64L30 -72Q44 -68 44 -55H28L20 -61H0Z',ruby);
            path('M27 -55L51 -58L53 -47Q39 -40 26 -44Z', ruby, 4);
            stroke('M32 -50L45 -52', '#ff956a', 2);
          });
          stroke('M-38 -67Q-26 -75 -9 -74H8 M15 -74L21 -73', '#ffd4a6', 4);
          glint(-29,-73,.4);
          if (active) ring();
        });
        break;

      case 'chair':
        stroke('M3 -49V-18 M-32 -12Q3 -26 38 -12', ink, 14);
        stroke('M3 -49V-18 M-32 -12Q3 -26 38 -12', shade, 6);
        stroke('M-22 -18Q4 -26 27 -18 M1 -34V-23',silver,2.4);
        for (const x of [-34, 3, 40]) {
          oval(x, -10, 9, 8, night, 4);
          oval(x - 1, -11, 4, 4, silver,1.8);
          oval(x - 2, -12, 1.8, 1.8, white);
        }
        stroke('M21 -44Q44 -41 39 -77', ink, 14);
        stroke('M21 -44Q44 -41 39 -77', silver, 6);
        at(39,-62,.06 * sin(3.2 * time) + .05 * shake,()=>{
          c.translate(-39,62);
          path('M32 -65L19 -108Q14 -126 30 -128Q51 -128 53 -103Q56 -70 48 -62Q40 -55 32 -65Z', fade(-128,-59,'#858dff','#3e46b1'), 5);
          path('M34 -125Q47 -123 49 -105Q54 -66 43 -63Z', '#353479');
          stroke('M25 -115L31 -94 M32 -88L34 -82','#9dcbff',4);
          stroke('M25 -121Q29 -126 39 -121','#fff0ad',2.6);
          stroke('M25 -98L38 -101M29 -81L40 -84','#313174',2.2);
          glint(30,-123,.5);
        });
        rect(-53, -61, 88, 23, 11, fade(-60,-38,'#7684ff','#3e46b1'), 5);
        stroke('M-45 -55H-22 M-16 -55H-13', '#9dcbff', 4);
        stroke('M-44 -44H26','#353479',3);
        stroke('M-26 -33L-15 -39',ink,5);
        oval(-28,-32,6,3.8,red,2);
        stroke('M7 -75V-51', ink, 12);
        stroke('M7 -75V-51', silver, 5);
        rect(-20, -84, 43, 13, 6, night, 4);
        stroke('M-14 -79H9',shade,2);
        break;

      case 'bomb':
        at(0, -Math.abs(shake * 5), shake * 0.095, () => {
          rect(-9, -98, 18, 20, 4, gold, 4);
          mirror(() => {
            stroke('M20 -23L29 -6 M26 -76L32 -86', ink, 11);
            at(30, -84, 0.64, () => {
              path('M-20 1C-20 -18 20 -18 20 1Z', gold, 4);
              stroke('M-11 -5L-6 -8', white, 3);
            });
          });
          oval(0, -46, 41, 41, fade(-86,-6,'#ff734e',ruby), 5);
          stroke('M-35 -60Q-29 -77 -9 -82', '#fff196', 3);
          oval(0, -46, 32, 32, fade(-77,-15,active ? '#ffae56' : silver,white), 4);
          if (active) glow(0,-46,38,gold,.62*pulse);
          for (let i = 0; i < 12; i++) {
            at(0, -46, i * PI / 6, () => stroke('M0 -26V-22', night, 3));
          }
          stroke('M-12 -57L0 -46L6 -64', ink, 5);
          at(0, -46, time * (active ? 14 : 1.2), () => stroke('M0 -21V5', red, 2.5));
          oval(0, -46, 4, 4, gold, 2);
          glint(-22,-77,1.5);
          if (active) ring();
        });
        break;

      case 'box':
        path('M-46 -64L-49 -79L-14 -91L-8 -62Z', white, 3.5);
        path('M-38 -56L-43 -91L-24 -94L-13 -57Z', fade(-93,-62,'#9962ff','#4e43a9'), 4);
        oval(-28, -81, 4, 4, white);
        stroke('M-38 -87L-35 -74 M-34 -70V-69','#d2b5ff',2.4);
        at(0,-62,.04 * sin(time*3.1),()=>{
          c.translate(0,62);
          path('M-25 -52L-5 -101L38 -85L27 -48Z', white, 4);
          path('M-12 -61L0 -92L30 -81L18 -52Z', fade(-88,-61,'#8efaff','#27a8ff'), 2);
          path('M-8 -61L-3 -84L5 -78L14 -77L22 -80L20 -70L17 -57Z', gold, 3);
          if (time%3.8 < .18) stroke('M1 -70L5 -69 M10 -68L14 -67',ink,2.4);
          else {
            oval(3, -70, 2, 3, ink);
            oval(12, -68, 2, 3, ink);
          }
          glint(-4,-98,.84);
        });
        path('M26 -57L33 -80H49L47 -57Z', mint, 3);
        rect(-48, -63, 96, 61, 4, fade(-44,-6,'#dd8139','#fdb553'), 4.5);
        rect(31, -61, 14, 56, 1, '#ba6140');
        rect(-11, -60, 18, 55, 0, '#ffdc94');
        rect(-45,-48,90,8,1,'#963d3a66');
        path('M-47 -63H47L51 -47H-51Z', fade(-62,-46,'#ffec91','#f99f45'), 4);
        path('M-11 -61H7V-49H-11Z','#fff2c3');
        stroke('M-41 -57H-32 M32 -57H41','#a55337',2.5);
        stroke('M34 -22L42 -25 M34 -15L42 -18','#93433b',2);
        at(-15, -25, -0.11, () => {
          rect(-22, -13, 44, 26, 3, white, 3);
          stroke('M-14 -7V6 M-8 -6V4 M-2 -6V3 M5 -7V6 M13 -6V5', ink, 3);
        });
        stroke('M20 -15V-32 M14 -25L20 -32L26 -25', ink, 4);
        break;

      case 'bot':
        if(active)mirror(()=>{
          // Мусор втягивается в щётки по дуге, отдельно от шлейфа турборежима.
          for(let j=0;j<4;j++){
            const u=(time*2+j*.25)%1;
            at(82-48*u*u,-3-16*sin(PI*u),j+u*6,()=>{
              c.globalAlpha*=sin(PI*u);
              if(j%2)path('M-4 -3H2L5 2L-2 3Z',j===3?white:gold,1.3);
              else oval(0,0,2.7,2.7,silver,1.5);
            });
          }
        });
        at(0, -Math.abs(sin(time * (active ? 19 : 3))), 0, () => {
          mirror(()=>{
            at(33,-5,0,()=>{
              c.scale(1,.21);
              for (let i=0; i<5; i++) {
                at(0,0,time * (active ? 14 : 1.2) + 2 * PI * i / 5,()=>{
                  path('M0 0Q7 -11 24 -5L23 3L13 1L20 6L5 4Z',active ? gold : shade,2);
                });
              }
            });
          });
          rect(-44, -16, 88, 14, 6, night, 4);
          stroke('M-30 -6H30','#9295ba',2);
          rect(-31,-12,62,9,3,ink);
          for(let j=0;j<9;j++){
            at(-29+j*6.4+3*phase,-8,0,()=>stroke('M0 2L2 -1',active?gold:shade,2.6));
          }
          oval(0,-36,48,9,'#fe8461',4);
          rect(-15, -49, 31, 15, 5, ruby, 4);
          rect(-8, -46, 17, 5, 2, active ? gold : red);
          oval(0,-48,14,4,fade(-52,-44,'#ffd7af',red),2.6);
          oval(-3,-49,7,1.4,white);
          rect(-53, -40, 106, 31, 12, fade(-40,-9,'#ff6b39','#d31946'), 5);
          path('M-50 -22Q-49 -12 -40 -12H43Q49 -12 50 -25L43 -17H-43Z','#a21637');
          stroke('M-30 -37H25 M34 -37H40','#ffb085',2.2);
          rect(-42, -33, 75, 20, 8, ink);
          path('M-28 -31H-14L-28 -16H-38Z M-10 -31H-5L-18 -16H-22Z M22 -31H28L15 -16H9Z','#6dabe05e');
          if (active) {
            mirror(()=>{
              at(0,-21,0,()=>{
                path('M5 0L17 -6Q20 4 5 0Z','#fa5a30');
                oval(11,0,2.2,2.6,white);
              });
            });
            stroke('M-31 -27L-13 -21 M21 -27L3 -21',gold,5);
            glow(10,-23,18,gold,.36 + .42*pulse);
            glow(-20,-23,18,gold,.36 + .42*pulse);
          } else {
            stroke('M-31 -24Q-21 -18 -13 -24 M21 -24Q12 -18 3 -24',red,4);
          }
          stroke('M-45 -32L-39 -35H-33 M41 -32V-28', '#ffdb93', 3);
          rect(40, -23, 6, 5, 2, active ? gold : ruby);
          stroke('M-48 -24V-19 M36 -27V-22',ruby,1.8);
          glow(0,-44,active ? 33 : 19,active ? red : gold,.56 + .4 * pulse);
          rect(-3 + 5*sin(time * (active ? 16 : 4)), -46,7,4,2,white);
          if (active) glint(0,-44,.05,12);
        });
        break;
    }
    c.restore();
  };
})();
