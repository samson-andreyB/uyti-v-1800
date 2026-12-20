// Герой разложен на детали, чтобы позы менялись плавно при любом темпе игры.
(() => {
  const ink = '#15142d', skin = '#ffcd91', blush = '#fa8564', white = '#fffef5';
  const paths = new Map();
  const { sin, cos, PI, max, min, abs } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const unit = n => min(1, max(0, n));
  const ease = n => {const a = unit(n); return a*a*(3-2*a);};
  const rimLight = ['#ffec92','#fff6c1','#ffd584','#ffce83','#70ffff','#ffcf54'];

  // Во время крупного плана симуляция стоит, поэтому используем время вставки.
  // На последних 15% все позы сходятся к стойке перед уходом в дверь.
  function victory(kind, progress) {
    const pulse = (t, duration) => sin(PI * unit((progress-t)/duration));
    const flight = unit((progress-.11)/.54);
    const arc = 4 * flight * (1-flight);
    const pose = ease((progress-.08)/.17) * ease((.79-progress)/.18);
    const airborne = ease(flight/.3) * ease((1-flight)/.23);
    const star = kind === 0 ? airborne : 0;
    const pump = kind === 1 ? pose : 0;
    const fist = pump * (pulse(.09,.28) + pulse(.38,.31));
    const dab = kind === 2 ? pose * (1 + .064*sin(progress*24)) : 0;
    const flip = kind === 3 ? airborne : 0;
    return {
      star, pump, fist, dab, flip,
      rise: kind === 3 ? 74 * arc : kind === 0 ? 39 * arc : 0,
      turn: kind === 3 && flight < 1 ? 2 * PI * ease(flight) : 0,
      bend: pulse(0,.11) + pulse(.65,.18) + .64 * dab + .28*(pump-fist),
      tilt: -.09 * star - .18 * fist + .38 * dab + .21 * flip,
      lean: -5 * star + 6 * fist + 8 * dab + 7 * flip
    };
  }

  window.drawHero = function (c, pose) {
    const { time: t = 0, air, vy = 0, crouch, dead = 0, win, carry, theme = 0, wind = 0 } = pose;
    const run = air || dead || win ? 0 : (pose.run || 0);
    const rim = rimLight[theme] || rimLight[0];
    const step = t * 2 * PI * (crouch ? 1.65 : 2.7);
    const swing = sin(step) * run;
    const breath = sin(t * 3.8) * (1 - run);
    const jump = air && !dead && !win;
    const fall = jump ? unit(.5 + vy / 1420) : 0;
    const tuck = sin(fall * PI);
    const down = crouch && !dead && !win;
    const finale = win && Number.isFinite(pose.progress) && Number.isInteger(pose.celebration)
      ? victory(pose.celebration, pose.progress) : null;
    const bounce = win && !finale ? abs(sin(8 * t)) : 0;
    const shock = sin(dead * PI);
    // У самого героя, отражения и снимка одна фаза прыжка и приземления.
    const impulse = (event, duration) => {
      const age = event ? (t - event.t) / duration : 1;
      return age > 0 && age < 1 ? sin(PI * Math.sqrt(age)) : 0;
    };
    const land = down || jump || dead || win ? 0 : impulse(pose.touchdown, .175) * (pose.touchdown?.force || 0);
    const launch = jump ? impulse(pose.takeoff, .16) : 0;
    const gust = min(1, max(-1, wind * (pose.face || 1) / 340));
    // У каждого жеста есть замах, контакт и возврат. Отсчёт от событий
    // физики сохраняет фазу при замедлении и перемотке повтора.
    const {badge, glance=0, missAge=Infinity, special=0} = pose;
    const scare = abs(glance);
    const freeHand = !dead && !win && (!carry || badge);
    const landed = pose.touchdown ? t - pose.touchdown.t : Infinity;
    const wipe = freeHand ? ease((missAge-.21)/.2) * ease((.93-missAge)/.22) : 0;
    const sweep = ease((missAge-.43)/.28);
    const adjust = freeHand && !down && !jump && missAge>.94
      ? ease((landed-.045)/.15) * ease((.46-landed)/.16) : 0;
    const push = adjust * ease((landed-.16)/.092);
    const slip = adjust * (1-ease((landed-.16)/.092));
    const flinch = scare * (1-wipe) * (1-adjust);
    const stagger = special===10 ? ease(dead/.24)*ease((1-dead)/.26) : 0;
    const surrender = special===50 ? ease(dead/.22) : 0;
    const angel = special===100 ? ease(dead/.29) : 0;
    const idle = !run && !jump && !down && !win && !dead && !carry && !wind;
    // В ожидании сверяется с часами. Фаза зависит только от игровых часов, как и в повторах.
    const watch = idle && !land && !adjust && !wipe && !scare ? unit((.86 - abs(t % 8.5 - 5.2)) * 3.6) : 0;
    const hipY = down ? -14 : -29 - 3 * run * cos(2 * step) - 4 * shock - 10 * bounce;
    const lean = (down ? 6 : 7 * run + (jump ? 4 : 0) - 6 * shock + 3 * land + 2 * gust + (finale?.lean || 0))
      - 4*glance + 3*adjust + 4*(badge?.reach || 0) + stagger*5*sin(dead*24);
    const shoulderY = down ? -19 : hipY - 19 + 1.5 * breath - launch + land;
    // В приседе руки выходят вперёд из-под подбородка. Дальняя ладонь
    // поддерживает дно предмета либо сгиб крыла, ближняя держит край.
    const holding = carry && pose.item && !badge && !win && !dead;
    const plane = holding && pose.drawHeld;
    const tilt = plane ? .063*sin(9*t) + (jump ? .32*fall-.22 : -.04) : 0;
    const gripY = (down ? -14 : shoulderY+18) + (plane ? 1.3*sin(11*t)-3*tuck : 0);

    c.save();
    c.lineJoin = c.lineCap = 'round';
    if (finale) {
      c.translate(0, -finale.rise);
      if (finale.turn) {
        c.translate(0, -55);
        c.rotate(finale.turn);
        c.translate(0, 55);
      }
      c.scale(1 + .095 * finale.bend, 1 - .16 * finale.bend);
    }
    if (land || launch) c.scale(1 + .11 * land - .07 * launch, 1 - .16 * land + .10 * launch);
    // В кэш попадают только неизменные контуры. Поза задаётся преобразованиями.
    function contour(d) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      return paths.get(d);
    }
    function path(d, fill, width = 0, line = ink) {
      const p = contour(d);
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (width) { c.lineWidth = width; c.strokeStyle = line; c.stroke(p); }
    }
    function fade(y, h, top, bottom) {
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      return g;
    }
    function oval(x, y, rx, ry, fill, width = 0) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
      c.fillStyle = fill;
      c.fill();
      if (width) { c.strokeStyle = ink; c.lineWidth = width; c.stroke(); }
    }
    function line(color, width, x, y, ...points) {
      c.beginPath();
      c.moveTo(x, y);
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }

    function leg(side) {
      const s = swing * side;
      const lift = max(0, cos(step) * side) * run;
      let x = side * (11 - 9 * run + 2 * land) + 25 * s;
      let y = -8 - 15 * lift - 8 * bounce;
      let angle = .69 * lift - .26 * s;
      if (down) {
        x = side * (13 + 8 * swing) - 2;
        y = -8 - 4 * lift;
        angle = .35 * lift;
      } else if (jump) {
        x = side * (17 + 7 * tuck) + 4 * (1 - fall);
        y = side > 0 ? -15 - 9 * tuck + 7 * fall : -13 - 15 * tuck + 2 * fall;
        angle = side > 0 ? -.35 + .29 * fall : .9 + .42 * tuck - .62 * fall;
      } else if (dead) {
        x = side * (15 + 10 * shock);
        y -= (side > 0 ? 13 : 7) * shock;
        angle = -side * .7 * shock;
      } else if (finale) {
        const {star, pump, fist, dab, flip} = finale;
        x += side * (19 * star + 15 * dab) + (side > 0 ? 17 : 0) * pump + 7 * flip;
        y -= 3 * star + (side > 0 ? 14 * pump + 4 * fist : 0) + 18 * flip;
        angle = -side * (.5 * star + .12 * dab) + (side > 0 ? -.38 * pump : 0) + .85 * flip;
      }
      // Точка опоры перекатывается с пятки на носок, не проваливаясь в пол.
      if (!dead && !jump) y -= (angle > 0 ? 10 : 8) * abs(sin(angle)) * (1 - lift);
      const hx = side * 6;
      const knee = finale ? 14 * finale.flip + (side > 0 ? 7 * finale.pump + 6 * finale.dab : 0) : 0;
      const kx = (x + hx) * .5 + 2 + 12 * lift + (jump || down ? 10 : 0) + land * 4 + knee;
      const ky = (y + hipY) * .5 - max(s, 0) * 5 - (jump ? 3 : 0);
      line(ink, 18, hx, hipY, kx, ky, x, y);
      line(side > 0 ? '#292d60' : '#424888', 11, hx, hipY, kx, ky, x, y);
      line('#20214d', 3.3, kx+3, ky, x+3, y);
      line(side > 0 ? '#6469a7' : '#8595e2', 2.4, kx-3, ky+1, kx+2, ky-2);
      if (side < 0) {
        line('#808bea', 3, hx-3, hipY, kx-3, ky, x-3, y-1);
        line(rim, 1.8, kx-5, ky, x-5, y-1);
      }
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      path('M-10 5V-5 Q-8 -9 -5 -7 Q-2 -5 1 -8 L6 -5 Q15 -4 15 3 Q12 7 -10 6 Z', side < 0 ? white : '#d8dffe', 3.5);
      path('M-9 -5 L-3 -2 L1 -6 L5 -3 L1 0 H-8Z', '#fe473b');
      path('M-9 2 Q7 3 14 0 V3 Q9 6 -9 5Z', '#706483');
      line('#292145', 1.5, -9, 2, 4, 2, 13, .5);
      path('M0 -3L2 -6M3 -2L5 -5',null,1.45,ink);
      line(rim, 1.8, -8,-5, -8,0);
      c.restore();
    }

    // Предмет находится между дальней рукой и пальцами ближней руки.
    function heldItem(x,y) {
      const item=pose.item;
      c.save();
      if(plane){
        c.translate(x,y);
        c.rotate(tilt);
        c.save();
        pose.drawHeld();
        c.restore();
        // Большой палец дальней руки зажимает складку сверху.
        path('M35 4Q38 -3 32 -5Q26 -7 25 -3Q24 0 29 1L30 4',skin,2.4);
        c.restore();
        return;
      }
      c.translate(x+17,y+(down?-6:.7*sin(2*step)*run));
      c.rotate(-.11+.076*run*cos(step)+.12*fall);
      if(item==='ЛЕЙКА'){
        path('M7 0L27 -12L31 -9L10 9Z','#5bc4fc',2.8);
        path('M-9 -6Q-27 -12 -19 6L-8 9',null,4);
        path('M-12 -9H11V9Q9 13 -10 12Z','#406bfa',3);
        line('#79eaff',3,-10,-6,9,-6);
        path('M0 -3Q-9 8 0 8Q9 8 0 -3Z',white);
      }else if(pose.pickup){
        if(item==='ВИЛКА')c.translate(-3,-8);
        c.scale(.31,.31);
        pose.pickup(item,true);
      }
      c.restore();
    }

    // У карты есть собственная точка хвата на левом крае. При касании
    // считывателя палец остаётся на карте, сигнал расходится от другого края.
    function showBadge(x,y) {
      const {age,reach,tap}=badge;
      const draw=ease(age/.13), flick=sin(PI*unit(age/.32));
      c.save();
      c.translate(x,y);
      c.rotate(-.16-.46*flick+.13*reach+.055*run*cos(step));
      c.scale(.55+.45*draw,.55+.45*draw);
      c.translate(17,0);
      if(tap){
        c.save();
        c.globalAlpha*=tap;
        oval(12,0,31,25,'#57ffe487');
        for(let i=0;i<3;i++){
          c.translate(7,0);
          const wave='M19 -10Q27 0 19 10';
          path(wave,null,5,ink);
          path(wave,null,2.7,'#53ffcd');
        }
        c.restore();
      }
      c.save();
      const scale=.33+.07*flick+.045*reach;
      c.scale(scale,scale);
      pose.pickup(pose.item,true);
      c.restore();
      if(flick>.05||tap>.05){
        c.translate(17,-13);
        c.rotate(t*4);
        const k=max(flick,tap);
        c.scale(k,k);
        path('M0 -12L3 -3L10 0L3 3L0 12L-3 3L-10 0L-3 -3Z',white,1.3);
      }
      c.restore();
    }

    function flag(x,y) {
      c.save();
      c.translate(x,y);
      c.rotate(.31+.21*sin(dead*16));
      c.scale(surrender,surrender);
      line(ink,7,0,18,0,-68);
      line('#f8b13f',3,0,17,0,-68);
      oval(0,-69,5,5,'#ffde47',2.4);
      c.translate(0,-64);
      c.transform(1,.13*sin(dead*19-1),0,1,0,0);
      path('M1 0Q15 -11 36 -6Q55 -1 75 -7L67 14L74 32Q53 41 35 35Q16 30 1 40Z',white,4);
      path('M3 2L15 -2L8 9L15 30L3 35Z M46 -2L70 -4L62 13L69 29L57 34Q66 14 46 -2Z','#a0acdf');
      c.translate(35,14);
      c.scale(pose.face||1,1);
      // Нарисованные цифры читаются при любом направлении героя.
      path('M-3 -10H-16V-1Q-2 -5 -3 5Q-4 14 -17 9 M16 0C16 -15 3 -15 3 0S16 15 16 0',null,5.4,'#e01641');
      c.restore();
    }

    function arm(side) {
      const x = lean + 12 * side;
      const y = shoulderY + 2;
      const phase = -side * swing;
      let ex = x + 5 * side + phase * 12 - 7 * run;
      let ey = y + 12 - run * 3;
      let hx = x + 5 * side + 24 * phase + 1 + side * 4 * land;
      let hy = y + 20 - run * 9 - max(phase, 0) * 11 + side * breath - 5 * land;
      if (jump) {
        ex = x + side * (13 + 3 * tuck);
        ey = y + 9 - 13 * fall;
        hx = x + side * (24 + 6 * tuck + 4 * fall);
        hy = y + 14 - 34 * fall - 7 * side + 3 * sin(15 * t);
      }
      if (carry && !win && !dead && !badge) {
        ex = x + 4;
        ey = y + 11;
        hx = x + 19;
        hy = y + 8;
      }
      if (down) {
        ex = x + side * 9;
        ey = y + 7;
        hx = x + side * 14 + phase * 6;
        hy = y + 10 - max(0, phase * 5);
      }
      if (holding && (down || plane)) {
        const span=side<0 ? 0 : plane ? 28 : 16;
        hx=lean+(down?38:29)+span*cos(tilt);
        hy=gripY+span*sin(tilt)+(side>0?2:0);
        ex=(x+hx)/2-4;
        ey=down ? -9 : y+20;
      }
      if (badge && side>0) {
        const take=ease(badge.age/.17);
        const flick=sin(PI*unit(badge.age/.34));
        const reach=ease(badge.reach);
        hx=mix(lean+9,mix(lean+31+10*flick,badge.x||0,reach),take);
        hy=mix(y+9,mix(y+(down?1:10)-14*flick+2*sin(2*step)*run,badge.y||0,reach),take);
        ex=(x+hx)/2-5*(1-reach);
        ey=(y+hy)/2+12-9*reach;
      }
      if (finale) {
        const {star, pump, fist, dab, flip} = finale;
        // Развести руки в прыжке, дважды вскинуть кулак, спрятать лицо в локоть, сгруппироваться.
        ex += side * (13 * star + 15 * dab + 7 * flip);
        ey -= 24 * star + 26 * dab + 6 * flip;
        hx += side * (34 * star + 8 * flip) + (side > 0 ? -13 : -53) * dab;
        hy -= 55 * star + (side > 0 ? 46 : 54) * dab + 23 * flip;
        if (side < 0) {
          ex -= 17 * pump + 3 * fist;
          ey -= 16 * pump + 17 * fist;
          hx -= 19 * pump + 15 * fist;
          hy -= 37 * pump + 43 * fist;
        } else {
          ex += 13 * pump;
          ey -= 14 * pump;
          hx += 17 * pump;
          hy -= 28 * pump;
        }
      } else if (win || dead) {
        ex = x + side * 16;
        ey = y - bounce * 8 + shock * 4;
        hx = x + side * (29 + 4 * shock);
        hy = y - (win ? 15 + 9 * bounce : 10 - 14 * shock);
        if(stagger){
          ex=mix(ex,x+side*22,stagger);
          ey=mix(ey,y-4,stagger);
          hx=mix(hx,lean+7+side*32,stagger);
          hy=mix(hy,y-17,stagger);
        }else if(surrender){
          ex=mix(ex,x+side*15,surrender);
          ey=mix(ey,y+11,surrender);
          hx=mix(hx,x+side*(side>0?40:10),surrender);
          hy=mix(hy,y+(side>0?-7+7*sin(dead*16):23),surrender);
        }else if(angel){
          ex=mix(ex,x+side*11,angel);
          ey=mix(ey,y+16,angel);
          hx=mix(hx,lean+5+side*6,angel);
          hy=mix(hy,y+10,angel);
        }
      }
      if (side < 0 && watch) {
        ex = mix(ex, -15, watch);
        ey = mix(ey, -28, watch);
        hx = mix(hx, 16, watch);
        hy = mix(hy, -32 + breath, watch);
      }
      if(side<0 && (adjust||wipe)){
        const f=adjust+wipe;
        ex=mix(ex,lean-(down?24:31),f);
        ey=mix(ey,y-3-13*wipe,f);
        hx=mix(hx,lean+(wipe?16-45*sweep:-23),f);
        hy=mix(hy,y+(wipe?(down?-26:-42)-5*sin(PI*sweep):-12-8*push),f);
      }
      line(ink, 15, x, y, ex, ey, hx, hy);
      line(blush, 8.5, x, y, ex, ey, hx, hy);
      line(side > 0 ? '#ffb679' : skin, 6, x, y-1, ex, ey-1, hx, hy-1);
      // Подвёрнутый рукав с кантом смотрит вдоль плеча, в том числе в верхней точке прыжка.
      c.save();
      c.translate(x,y);
      c.rotate(Math.atan2(ey-y,ex-x)-PI/2);
      const length = Math.hypot(ex-x,ey-y);
      c.scale(1, .7 + .025 * length);
      path('M-8 9Q-11 -7 -1 -8 Q11 -8 8 9Z',side < 0 ? white : '#d1d1f6',3.3);
      path('M-8 2L-2 7L4 0L1 7L7 5L7 10H-7Z', '#a098cf');
      path('M-9 5Q-1 8 9 5L10 10Q1 14 -10 10Z', side < 0 ? '#fff3ec' : '#b0b0df',2.2);
      path('M-8 6L-3 10H-8Z M6 7L8 9L2 11Z','#9687b8');
      if(side < 0)path('M6 4Q8 -5 0 -7',null,2.4,rim);
      c.restore();
      if (side < 0 && watch) {
        const wx = mix(ex,hx,.53), wy = mix(ey,hy,.53);
        c.save();
        c.globalAlpha *= watch;
        line(ink, 6, wx-1,wy-7, wx+1,wy+7);
        oval(wx,wy,6,6,'#ffd44a',2.2);
        oval(wx,wy,4.2,4.2,white);
        line(ink,1.8,wx,wy-3,wx,wy,wx+2,wy);
        c.restore();
      }
      if (side<0 && holding)heldItem(hx,hy);
      if (side>0 && badge)showBadge(hx,hy);
      if (side>0 && surrender)flag(hx,hy);
      const spread = finale ? finale.star + finale.dab : surrender || angel || adjust || wipe ? 0
        : win || dead ? 1 : jump && !carry ? unit((fall - .2) * 5) : 0;
      c.save();
      c.translate(hx,hy);
      if(side<0 && adjust){
        line(ink,8,2,-1,5,-4,4+7*adjust,-3-10*adjust);
        line(skin,4,2,-1,5,-4,4+7*adjust,-3-10*adjust);
      }
      if(side<0 && wipe){
        c.rotate(.44-.95*sweep);
        c.save();
        c.scale(wipe,wipe);
        path('M-8 -11L4 -14L13 -8L10 3L14 12L4 9L-4 12Z',white,2.4);
        path('M-5 -9L3 -11L8 -8M5 6L10 8L8 3',null,2,'#44b9f4');
        c.restore();
      }
      c.scale(side,1);
      if (finale) {
        c.rotate((side > 0 ? -2.05 : .32) * finale.dab + .42 * finale.star);
        const size = 1 + (side < 0 ? .4 * finale.fist : 0) + .16 * finale.star;
        c.scale(size,size);
      }
      oval(0,0,7.6,7.7,skin,3.35);
      if (spread) {
        for (let i=0; i<4; i++) {
          const angle = (i - 1.5) * (.69 - .34 * (finale?.dab || 0)) + .92;
          const fx = cos(angle), fy = -sin(angle);
          const len = 6 + spread * (i === 1 || i === 2 ? 8 : 5);
          line(ink,6.4,fx*6,fy*6,fx*len,fy*len);
          line(skin,3.6,fx*3,fy*3,fx*len,fy*len);
        }
        path('M-5 1Q0 -4 5 0Q-1 -2 -5 3Z','#ce5a47');
        path('M-5 3 Q1 7 6 1 Q4 10 -5 6Z',blush);
      } else {
        path('M-7 -2Q-4 3 2 2L7 0Q6 8 -1 7Q-7 6 -7 -2Z',blush);
        path('M-6 2Q-8 -4 -4 -4H2Q5 -4 4 0Q3 2 -1 1L-3 3',skin,1.5,'#c45b42');
        path('M0 4L1 6M4 3L5 4',null,1.6,'#a8443b');
        path('M-4 -5Q0 -8 4 -5',null,1.8,rim);
      }
      c.restore();
    }

    function shirt() {
      c.save();
      c.translate(0, hipY);
      if (down) c.scale(1, .53);
      path('M-14 -7 L14 -7 L14 3 Q0 8 -14 3Z', '#33396e', 4);
      line(ink,4,-13,0,13,0);
      path('M1 -1H10V4H1Z', ink, 1.8, '#ffd86a');
      c.transform(1, 0, -lean / 20, 1, 0, 0);
      path('M-17 -3 Q-15 -8 -14 -18 Q-14 -25 0 -26 Q13 -26 15 -18 L17 -3 Q7 0 -17 -3Z', white, 3.6);
      path('M-15 -5 L-13 -19 L13 -18 L3 -11 L-9 -15 L-5 -8 L-12 -11 L-10 -5Z M15 -11L15 -4H10Z', '#b4b1dc');
      path('M-10 -4L5 -8L-1 -3Z M6 -9L10 -7L12 -12Z','#d4c7e9');
      path('M-8 -23 L5 -18 L12 -24 L11 -11 L5 -16 L-1 -11 Z', white, 2);
      path('M10 -10V-15 M14 -10V-16',null,2.5,ink);
      line('#35c7ff',1.45,14,-14,14,-16);
      path('M8 -10L16 -11V-6L12 -4L8 -6Z','#fdf7ff',1.1,'#686d9a');
      c.translate(6, -17);
      const flap = jump ? 1 - 1.8 * fall : run * (.92 + .16 * cos(step * 2 - .7));
      c.rotate(flap + .07 * breath + .56 * gust + .8 * shock - .55 * land + (finale ? .78 * finale.star - .85 * finale.fist + finale.dab + 1.3 * finale.flip : 0));
      c.transform(1, 0, .11 * sin(17 * t) * (run + tuck + abs(gust)), 1, 0, 0);
      if (down) c.scale(.83,.78);
      path('M-3 2 C-2 11 -9 14 -7 21 L-1 26 L5 21 Q6 12 3 2Z', '#ed0637', 2.6);
      path('M2 5Q5 13 4 21L-1 24Q2 18 2 5Z', '#960133');
      path('M-5 14L3 10L3 13L-6 18Z', '#ff8264');
      path('M-5 -3H5L3 4H-3Z', '#ff3b32', 2.4);
      c.restore();
    }

    function hair() {
      const flutter = .7 * run * sin(step - .5) + .56 * gust + (jump ? .7 - 1.5 * fall : 0)
        + (finale ? .7 * finale.fist - finale.bend - .8 * finale.flip : 0);
      c.save();
      c.translate(-15,-32);
      c.transform(1, .081 * flutter, .12 * flutter, 1 + .043 * breath + .06 * launch - .12 * land, 0, 0);
      c.translate(15,32);
      // Пряди на затылке запаздывают за движением головы.
      path('M-25 -15 Q-33 -14 -34 -27 Q-41 -25 -44 -18 Q-45 -30 -37 -34 Q-43 -34 -48 -30 Q-46 -40 -37 -41 Q-43 -45 -44 -52 Q-33 -44 -24 -54 Q-32 -58 -40 -56 Q-30 -65 -12 -59 L-18 -66 Q-3 -65 2 -57 Q7 -65 16 -67 L12 -59 Q26 -67 34 -61 L26 -55 Q36 -55 41 -60 Q42 -51 35 -47 Q43 -43 43 -37 L36 -40 Q37 -31 32 -27 Q30 -42 22 -45 Q14 -48 8 -40 L2 -44 Q-12 -46 -16 -37 L-19 -22Z',fade(-65,42,'#263477','#121124'),3.5);
      path('M-36 -40Q-31 -47 -20 -49Q-29 -46 -32 -37Q-21 -48 -5 -48Q-20 -44 -21 -25L-25 -33L-30 -22L-31 -33L-39 -29Z M-29 -56Q-18 -57 -10 -47L6 -54L-10 -55L-18 -58L-16 -54Z M15 -48Q34 -55 39 -56L32 -48L26 -49L32 -42Z','#0a0c21');
      path('M-42 -36Q-33 -49 -19 -49L-23 -46Q-13 -53 -5 -51Q-25 -45 -33 -33L-31 -39Z M-29 -55Q-18 -60 -7 -51L-15 -54L-13 -50Z M23 -53Q27 -55 36 -56L29 -53L31 -52Z',fade(-56,20,'#127bf6','#322f82'));
      path('M-32 -36L-25 -43L-28 -37Z M-29 -44L-21 -49L-23 -46Z M26 -55L33 -55L24 -52Z', '#65c9ff');
      path('M-45 -34Q-43 -39 -37 -41 M-43 -50Q-36 -46 -29 -51L-25 -54 M-36 -57Q-25 -62 -12 -58L-16 -64Q-5 -64 2 -57 M4 -59Q7 -64 14 -65 M13 -59Q25 -65 33 -61 M28 -55Q36 -54 40 -59',null,2.1,rim);
      path('M-43 -21Q-43 -32 -33 -35L-37 -31L-34 -32Z M37 -50L41 -58Q42 -53 37 -50Z',rim);
      // Чёлка с отдельной синей прядью спускается между бровей.
      path('M-14 -34 Q-13 -56 7 -60 L4 -56 Q18 -62 24 -48 Q16 -52 10 -47 Q5 -42 9 -36 Q1 -38 -1 -43 L0 -35 Q-6 -37 -6 -43Z',fade(-57,23,'#284594','#11122c'),2.2);
      path('M-12 -42Q-7 -55 6 -59L3 -55Q15 -60 22 -50Q12 -56 3 -48L4 -52Q-4 -51 -12 -42Z',fade(-59,18,'#08c6ff','#2661ca'));
      path('M-13 -38L-10 -46L-7 -48L-9 -44Z M6 -56L13 -56L8 -54Z','#7fcbff');
      c.restore();
      if ((run > .5 || jump || wind) && !down && !win && !dead && !wipe && !scare) {
        const f = (t * 1.94) % 1;
        c.save();
        c.translate(-35 - f*24, -23 + 4*f - 12*sin(PI*f));
        c.rotate(1.1 * f);
        const scale = 1 - f * f;
        c.scale(scale,scale);
        path('M0 -9 Q-11 5 0 6 Q11 5 0 -9Z', '#69d3ff', 2);
        oval(-1.6, .2, 1.8, 2.8, white);
        c.restore();
      }
    }

    function face() {
      const blink = !dead && !win && !jump && !scare && ((t + .42) % 4.1 < .12 || land > .75);
      const gaze = run || jump ? 3.5 : watch ? -.8 : 2 - 4 * unit((.47 - abs(t % 6.7 - 2.9)) * 8);
      const panic = !down && !win && !dead && (jump || run) && wipe<.35;
      const wink = finale && (finale.pump > .4 || finale.dab > .6);
      c.save();
      c.translate(lean + (down ? 2 : 0), down ? -11 + run : shoulderY - 4);
      c.rotate((down ? .08 : .035 * breath + .083 * run + .05 * swing - .18 * shock + (jump ? -.14 + .26 * fall : 0) + watch * .25 + .09 * land + (finale?.tilt || 0))
        -.14*glance-.19*push+.1*slip-.18*wipe+.33*surrender+.21*stagger*sin(dead*23));
      if (down) c.scale(.83, .78);
      else c.scale(.97, .98);
      if (dead) c.scale(1 + .11 * shock, 1 - .13 * shock);
      // Щёки и ухо
      path('M-27 -25 Q-29 -48 1 -49 Q32 -51 32 -29 L32 -16 Q34 0 17 3 Q-6 4 -20 -10Z', fade(-40,40,'#ff9752','#ffe2ad'), 4);
      path('M-22 -26L-11 -27Q-17 -12 7 0Q-12 -4 -18 -12Z', blush);
      path('M-21 -29Q-9 -6 1 -8L13 -12L-11 -30Z M21 -19L24 -7L31 -9L31 -20Z', '#e96650');
      hair();
      path('M-18 -24 C-22 -32 -35 -26 -30 -17 Q-27 -10 -18 -13', skin, 4);
      path('M-29 -19Q-30 -26 -23 -25',null,2.6,rim);
      line('#c96352', 2.6, -26, -21, -23, -21, -21, -18);
      oval(-6, -10, 7.5, 3.2, '#ff805b');
      oval(27, -10, 4, 2.9, '#ff805b');
      path('M-9 -11L-11 -8M-5 -11L-7 -7M-1 -11L-3 -7 M24 -11L26 -8M27 -11L29 -8',null,1.25,'#ce453d');
      if (panic || scare || surrender) {
        c.save();
        c.translate(-14,-10 + 2.3*sin(7*t));
        path('M0 -6Q-8 4 -1 4Q4 4 0 -6Z','#e7fbff',1.45,'#522139');
        c.restore();
      }
      if(angel || wipe>.35){
        path('M7 -6Q11 -1 18 -6',null,2.7);
        if(angel)path('M-16 -21Q-13 -2 0 -3M28 -17Q30 -9 25 -4',null,2.4,'#ffec93');
      }else if(stagger || flinch>.42){
        oval(12,-5,6.8,7.5,'#761231',2.4);
        oval(12,-2,4.7,3.3,'#ff6684');
        path('M8 -10Q12 -14 16 -10L15 -8H9Z',white);
      }else if (dead) {
        path('M5 -7 Q14 -13 21 -7 L18 -3 L7 -3Z', ink, 2);
        path('M11 -5 Q16 -8 18 -5 Q22 3 19 5 Q12 9 11 -5Z', '#ff677c', 2.5);
        line('#bb405b', 1.8, 15, -3, 16, 1);
      } else if (win) {
        if(wink)path('M2 -6Q12 -4 23 -10Q23 -2 14 -1Q6 0 2 -6Z',white,2.4);
        else {
          path('M1 -10 Q11 -8 24 -11 Q24 -1 14 1 Q6 2 1 -10Z','#781735',2.45);
          path('M4 -9L21 -10Q16 -5 5 -6Z',white);
          path('M9 -2 Q13 -6 19 -3Q15 1 9 -2Z','#ff687f');
        }
      } else if (panic) {
        c.save();
        c.translate(12,-5);
        c.scale(jump ? .82 + .28 * fall : 1, jump ? .78 + .45 * fall : .9 + .09 * cos(2*step));
        path('M-11 5 Q-11 -7 -3 -7 L5 -8 Q11 -8 11 4 Q10 6 6 5 Q-2 4 -8 6 Q-11 7 -11 5Z', '#611020', 2.35);
        path('M-8 -2Q-8 -6 -3 -6L5 -7Q7 -7 8 -4Q1 -6 -8 -2Z',white);
        path('M-9 5Q-4 -3 2 -2Q7 -2 10 4Z','#ff5269');
        path('M-8 5 Q0 0 9 4L9 5Q0 3 -8 5Z', white);
        c.restore();
      } else if (down) {
        path('M5 -4Q8 -8 11 -4Q14 -8 19 -5',null,2.6);
      } else {
        path('M7 -4 Q12 -7 18 -5', null, 2.9);
      }
      // Линзы, зрачки и брови
      c.save();
      if(stagger){
        for(const x of [1,27]){
          oval(x,-21,8.5,9.3,white,2.8);
          oval(x+2*sin(29*dead),-23,3.1,4,ink);
        }
      }
      c.translate(-3 * shock + 3*slip, -8 * shock + 1.5 * land - launch - fall * 2 + .75 * run * sin(2 * step)
        - (panic ? 2 : 0) + 5.8*slip-2.2*push-27*stagger+7*angel+4*surrender);
      c.rotate(.18 * shock - .045 * fall + .14*slip - .25*stagger*cos(dead*19) - .17*angel);
      line(ink, 5, -24, -27, -16, -24, 15, -24, 18, -25, 21, -24);
      path('M14 -15Q18 -21 21 -15',null,1.65,'#8e3833');
      const lenses = 'M-18 -32 Q-4 -35 12 -33 Q16 -32 15 -23 L14 -12 Q0 -10 -14 -11Z M20 -29 Q21 -35 39 -34 L41 -13 Q34 -11 24 -12 Q20 -19 20 -29Z';
      path(lenses, fade(-32,21,'#fff8f1','#e3f2ff'), 4.4);
      path('M-15 -28 L-6 -31 Q-15 -22 -12 -13Z M-10 -13Q-1 -12 9 -16L13 -20L12 -14Z M30 -32L37 -32L38 -18L35 -27Z M27 -14Q34 -14 39 -23L39 -15Z', '#9cc3ed');
      path('M-15 -26L-11 -31L-8 -32L-14 -22Z M-11 -21L-4 -31L-1 -31L-10 -18Z M32 -19L37 -27L38 -23L34 -18Z',white);
      if (!scare && !wipe && (down || (!jump && !win && !dead && !run))) {
        path('M-14 -30 L12 -30 L12 -26 L-13 -26Z M23 -30 L37 -30 L37 -26 L23 -26Z', '#ffc389');
        line(ink, 2.9, -14, -26, 12, -26);
        line(ink, 2.9, 23, -26, 37, -26);
      }
      for (const x of [1, 29]) {
        if(stagger){
          line(white,3.4,x-5,-17,x+5,-30);
        }else if(angel||wipe>.35){
          path(x<10?'M-8 -24Q0 -15 9 -24':'M24 -24Q29 -16 35 -24',null,3.8);
        }else if(surrender){
          line(ink,3.6,x-5,-22,x+5,-22);
          line(ink,2.7,x-5,-27,x+5,-27);
        }else if (dead) {
          line(ink, 4, x - 5, -27, x + 5, -17);
          line(ink, 4, x + 5, -27, x - 5, -17);
        } else if (wink && x > 10) {
          oval(x+1,-22,3.8,5.1,ink);
          oval(x+2,-24,1.45,1.45,white);
        } else if (win) {
          path(x < 10 ? 'M-7 -20 Q0 -32 7 -20' : 'M25 -20 Q30 -32 35 -20', null, 3.8);
        } else if (blink) {
          line(ink, 3, x-5, -21, x+5, -21);
        } else {
          const px = x + (x > 1 ? (panic ? -1 : .7 * gaze) : gaze + (panic ? 1.2 : 0))*(1-scare)
            + (x>1?4.7:8)*glance;
          const py = (jump ? -24 + 5 * fall : -22 + 3 * watch)+2*scare;
          oval(px, py, scare?3.2:panic ? 3.25 : 3.9, scare?4.8:panic ? 4.3 : 5, ink);
          oval(px + 1.2, py - 1.7, 1.25, 1.25, white);
        }
      }
      if (!win && !dead) {
        if(flinch>.3)path('M-14 -36Q-5 -48 10 -39M20 -39Q29 -47 38 -36',null,4);
        else if (jump) path('M-10 -32Q-6 -42 10 -36 M19 -38Q28 -42 34 -35',null,3.5,'#0c0a1c');
        else if (run || down) path('M-11 -34Q-3 -40 13 -28L12 -33Q0 -44 -11 -34Z M18 -30Q29 -41 36 -35Q31 -44 19 -35Z','#0c0a1c',2.1,'#0c0a1c');
        const glint = push ? unit((landed-.2)*5) : unit((t % 4.8 - 1.9) * 2.1);
        if (glint > 0 && glint < 1 && !scare && !wipe) {
          c.save();
          c.clip(contour(lenses));
          c.translate(79 * glint - 30,0);
          path('M0 -10L15 -34H22L7 -10Z M12 -10L27 -34H29L14 -10Z', '#ffffff91');
          c.restore();
        }
      }
      path('M-17 -25L-18 -32L-8 -33M23 -32L29 -34 M39 -18L40 -13L35 -12',null,1.6,rim);
      c.restore();
      c.restore();
    }

    function wings(){
      for(const s of [-1,1]){
        c.save();
        c.translate(s*8,-37);
        c.scale(s*angel,angel);
        c.rotate(.28*sin(PI*dead*5));
        path('M0 4Q9 -22 35 -28Q68 -36 84 -59Q94 -46 78 -25Q88 -29 92 -34Q93 -16 74 -8Q83 -9 86 -11Q79 7 56 7Q63 10 69 10Q51 25 31 12Q18 7 0 16Z',fade(-35,58,white,'#51e1fd'),4);
        path('M21 5Q19 -14 46 -20Q71 -26 81 -44Q75 -20 56 -15Q66 -15 76 -19Q69 -8 49 -6L65 -5Q54 3 39 1Q35 8 21 5Z',white,2.1,'#699fe1');
        path('M12 -3Q23 -23 44 -18Q36 -11 30 -9Q35 -9 38 -7Q29 5 12 -3Z',white,2.1,'#7eb9de');
        path('M42 -28Q72 -39 83 -54',null,2.1,'#ffec82');
        c.restore();
      }
    }

    function accents(){
      if(stagger){
        for(let i=0;i<3;i++){
          const a=dead*11+i*2*PI/3;
          c.save();
          c.translate(lean+63*cos(a),-119+14*sin(a));
          c.rotate(a);
          c.scale(stagger,stagger);
          path('M0 -15L4 -5L15 -4L7 3L9 14L0 8L-10 14L-7 3L-15 -4L-4 -5Z','#ffdb26',3);
          path('M-7 -3L-1 -5L0 -9L2 -3Z',white);
          c.restore();
        }
      }else if(angel){
        c.save();
        c.translate(lean,-135-6*sin(dead*PI*4));
        c.rotate(-.16+.1*sin(dead*14));
        c.scale(angel,angel);
        c.beginPath();c.ellipse(0,0,31,8,0,0,PI*2);
        for(const [w,color] of [[11,ink],[6,'#ffbf00'],[2,white]]){
          c.strokeStyle=color;c.lineWidth=w;c.stroke();
        }
        c.translate(24,-6);
        path('M0 -12L3 -3L12 0L3 3L0 12L-3 3L-12 0L-3 -3Z',white,1.9,'#ffaf13');
        c.restore();
      }
      if(flinch>.1){
        c.save();
        c.translate(lean,down?-55:-104);
        c.scale(Math.sign(glance)*flinch,flinch);
        path('M31 -7L43 -27L53 -22L38 -6Z M44 -2L65 -11L65 0L45 4Z','#ffdf36',3);
        c.restore();
      }
      if(wipe&&missAge>.57){
        const k=unit((missAge-.57)/.35);
        for(let i=0;i<3;i++){
          c.save();
          c.translate(lean-31-(16+15*i)*k,shoulderY-(down?23:41)-(25-i*9)*sin(k*PI)+18*k*k);
          c.rotate(-.8-k*1.6);
          c.scale(1-k,1-k);
          path('M0 -11Q-12 6 0 7Q12 6 0 -11Z','#45caff',2.4);
          oval(-1,-1,1.7,3,white);
          c.restore();
        }
      }
    }
    if(angel)wings();
    const rightFront = angel || (finale && finale.dab>.08);
    const leftFront = adjust || wipe || stagger || angel || (finale && finale.fist>.07);
    if(!rightFront && !badge && !stagger)arm(1);
    leg(1);
    leg(-1);
    shirt();
    if(badge || stagger)arm(1);
    if(!leftFront)arm(-1);
    face();
    if(rightFront)arm(1);
    if(leftFront)arm(-1);
    accents();
    c.restore();
  };
})();
