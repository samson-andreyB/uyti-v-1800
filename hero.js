// Герой разложен на детали, чтобы позы менялись плавно при любом темпе игры.
(() => {
  const ink = '#15142d', skin = '#ffcd91', blush = '#fa8564', white = '#fffef5';
  const paths = new Map();
  const { sin, cos, PI, max, min, abs } = Math;
  const mix = (a, b, t) => a + (b - a) * t;
  const unit = n => min(1, max(0, n));
  const rimLight = ['#ffec92','#fff6c1','#ffd584','#ffce83','#70ffff','#ffcf54'];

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
    const bounce = win ? abs(sin(8 * t)) : 0;
    const shock = sin(dead * PI);
    const land = down || jump || dead || win ? 0 : pose.land || 0;
    const launch = jump ? pose.launch || 0 : 0;
    const gust = min(1, max(-1, wind * (pose.face || 1) / 340));
    const idle = !run && !jump && !down && !win && !dead && !carry && !wind;
    // В ожидании сверяется с часами. Фаза зависит только от игровых часов, как и в повторах.
    const watch = idle && !land ? unit((.86 - abs(t % 8.5 - 5.2)) * 3.6) : 0;
    const hipY = down ? -14 : -29 - 3 * run * cos(2 * step) - 4 * shock - 10 * bounce;
    const lean = down ? 6 : 7 * run + (jump ? 4 : 0) - 6 * shock + 3 * land + 2 * gust;
    const shoulderY = down ? -19 : hipY - 19 + 1.5 * breath - launch + land;

    c.save();
    c.lineJoin = c.lineCap = 'round';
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
      }
      // Точка опоры перекатывается с пятки на носок, не проваливаясь в пол.
      if (!dead && !jump) y -= (angle > 0 ? 10 : 8) * abs(sin(angle)) * (1 - lift);
      const hx = side * 6;
      const kx = (x + hx) * .5 + 2 + 12 * lift + (jump || down ? 10 : 0) + land * 4;
      const ky = (y + hipY) * .5 - max(s, 0) * 5 - (jump ? 3 : 0);
      line(ink, 18, hx, hipY, kx, ky, x, y);
      line(side > 0 ? '#33396e' : '#474e9b', 11, hx, hipY, kx, ky, x, y);
      if (side < 0) {
        line('#808bea', 3, hx-3, hipY, kx-3, ky, x-3, y-1);
        line(rim, 1.8, kx-5, ky, x-5, y-1);
      }
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      path('M-9 4 L-9 -4 Q-5 -9 3 -7 L6 -4 Q15 -3 14 4 Q10 7 -9 6 Z', side < 0 ? white : '#d8dffe', 3.7);
      path('M-7 0V-4L-3 -5L2 -1L8 -3L3 1Z', '#ff3438');
      line('#726d98', 1.7, -7, 2, 11, 2);
      line(rim, 1.6, -7,-4, -7,0);
      c.restore();
    }

    // Предмет находится между дальней рукой и пальцами ближней руки.
    // У супа и конверта собственная анимация в сценарии комнаты.
    function heldItem(x,y) {
      const item=pose.item;
      if (!item || item==='КОНВЕРТ') return;
      c.save();
      c.translate(x+17,y+.7*sin(2*step)*run);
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
      if (carry) {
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
      if (win || dead) {
        ex = x + side * 16;
        ey = y - bounce * 8 + shock * 4;
        hx = x + side * (29 + 4 * shock);
        hy = y - (win ? 15 + 9 * bounce : 10 - 14 * shock);
      }
      if (side < 0 && watch) {
        ex = mix(ex, -15, watch);
        ey = mix(ey, -28, watch);
        hx = mix(hx, 16, watch);
        hy = mix(hy, -32 + breath, watch);
      }
      line(ink, 15, x, y, ex, ey, hx, hy);
      line(side > 0 ? blush : skin, 7.5, x, y, ex, ey, hx, hy);
      const sx = mix(x, ex, .48), sy = mix(y, ey, .48);
      line(ink, 19, x, y, sx, sy);
      line(side > 0 ? '#a4b1df' : '#afb8e1', 12, x, y, sx, sy);
      if (side < 0) {
        line(rim, 9.5, x-1, y-2, sx-1, sy-2);
        line(white, 8, x, y-1, sx, sy-1);
        if (watch) {
          const wx = mix(ex,hx,.53), wy = mix(ey,hy,.53);
          c.save();
          c.globalAlpha *= watch;
          line(ink, 6, wx-1,wy-7, wx+1,wy+7);
          oval(wx,wy,6,6,'#ffd44a',2.2);
          oval(wx,wy,4.2,4.2,white);
          line(ink,1.8,wx,wy-3,wx,wy,wx+2,wy);
          c.restore();
        }
      }
      if (side<0 && carry && !win && !dead && !down)heldItem(hx,hy);
      oval(hx, hy, 7, 7.5, skin, 3.6);
      line(blush, 2.5, hx - 3, hy + 2, hx - 1, hy + 4, hx + 2, hy + 4);
      line(rim, 2, hx - 4,hy-2, hx-2,hy-4);
      const spread = win || dead ? 1 : jump && !carry ? unit((fall - .2) * 5) : 0;
      if (spread) {
        for (let i=0; i<3; i++) {
          const angle = i * .72 + .13;
          const fx = side * cos(angle), fy = -sin(angle);
          const len = 6 + spread * (i === 1 ? 6 : 4);
          line(ink,6.1,hx+fx*6,hy+fy*6,hx+fx*len,hy+fy*len);
          line(skin,3.2,hx+fx*3,hy+fy*3,hx+fx*len,hy+fy*len);
        }
      }
    }

    function shirt() {
      c.save();
      c.translate(0, hipY);
      if (down) c.scale(1, .53);
      path('M-14 -7 L14 -7 L14 3 Q0 8 -14 3Z', '#33396e', 4);
      line(ink,4,-13,0,13,0);
      path('M4 0H11V4H4Z', ink, 1.8, '#ffd86a');
      c.transform(1, 0, -lean / 20, 1, 0, 0);
      path('M-16 -3 Q-15 -8 -14 -18 Q-14 -25 0 -26 Q13 -26 15 -18 L16 -3 Q7 1 -16 -3Z', white, 4);
      path('M-14 -5 L-12 -19 L13 -18 L3 -11 L-5 -14 L-7 -4Z M14 -11L13 -3H9Z', '#b4bde9');
      path('M-8 -23 L6 -18 L12 -24 L11 -11 L6 -16 L0 -10 Z', white, 2);
      c.translate(6, -17);
      const flap = jump ? 1 - 1.8 * fall : run * (.92 + .16 * cos(step * 2 - .7));
      c.rotate(flap + .07 * breath + .56 * gust + .8 * shock - .55 * land);
      c.transform(1, 0, .11 * sin(17 * t) * (run + tuck + abs(gust)), 1, 0, 0);
      if (down) c.scale(.83,.78);
      path('M-3 2Q-2 10 -7 18L-3 26L5 22Q7 16 3 2Z', '#fa153b', 2.8);
      path('M2 9Q5 16 4 21L-3 24Q1 19 2 9Z', '#a40839');
      path('M-4 14L3 10L4 13L-5 18Z', '#ff8264');
      path('M-5 -3H5L3 4H-3Z', '#ff3b32', 2.4);
      c.restore();
    }

    function hair() {
      const flutter = .7 * run * sin(step - .5) + .56 * gust + (jump ? .7 - 1.5 * fall : 0);
      c.save();
      c.translate(-15,-32);
      c.transform(1, .081 * flutter, .12 * flutter, 1 + .043 * breath + .06 * launch - .12 * land, 0, 0);
      c.translate(15,32);
      // Пряди на затылке запаздывают за движением головы.
      path('M-25 -14Q-31 -14 -34 -26L-42 -19Q-42 -30 -34 -37Q-41 -37 -46 -45Q-37 -42 -30 -48Q-39 -50 -42 -56Q-30 -53 -21 -56L-25 -62Q-12 -62 -7 -55Q-4 -65 10 -65L5 -58Q24 -65 34 -55L27 -53Q37 -50 38 -34L31 -29Q30 -37 22 -41Q18 -36 2 -33Q7 -38 7 -43Q-6 -38 -14 -41L-17 -25L-22 -26Z', fade(-64,45,'#253b82','#15132e'), 4);
      path('M-41 -45Q-36 -41 -23 -49Q-13 -50 1 -47Q-23 -45 -33 -28L-29 -38Z M-17 -55Q-2 -50 6 -51L-10 -58Z', '#171731');
      path('M-31 -31Q-25 -44 -12 -47L-16 -44Q0 -58 17 -54L11 -52L21 -52Q12 -50 9 -46L10 -50Q6 -50 -4 -45L-2 -49L-22 -39L-19 -43Z', fade(-55,18,'#0eb4fa','#2a58c3'));
      path('M-32 -36L-27 -43L-22 -46L-25 -42Z M-17 -46L-9 -50L-13 -46Z M25 -51Q32 -48 34 -41L29 -47L30 -44Z', '#8ebcfc');
      path('M-45 -44Q-35 -42 -31 -47L-28 -49L-32 -51Q-23 -52 -20 -56L-24 -61Q-13 -61 -8 -55 M-6 -56Q0 -65 9 -64 M7 -58Q22 -64 31 -56', null, 2, rim);
      path('M-40 -24Q-40 -36 -31 -39L-34 -35L-32 -36Z M-35 -51L-41 -55L-29 -54Z', rim);
      c.restore();
      if ((run > .5 || jump || wind) && !down && !win && !dead) {
        const f = (t * 1.94) % 1;
        c.save();
        c.translate(-29 - f*f*16, -33 + 4*f - 5*sin(PI*f));
        c.rotate(1.1 * f);
        const scale = 1 - f * f;
        c.scale(scale,scale);
        path('M0 -8 Q-9 4 0 5 Q9 4 0 -8Z', '#60dfff', 2);
        oval(-1, .2, 1.4, 1.4, white);
        c.restore();
      }
    }

    function face() {
      const blink = !dead && !win && !jump && ((t + .42) % 4.1 < .12 || land > .75);
      const gaze = run || jump ? 3.5 : watch ? -.8 : 2 - 4 * unit((.47 - abs(t % 6.7 - 2.9)) * 8);
      c.save();
      c.translate(lean + (down ? 2 : 0), down ? -11 + run : shoulderY - 4);
      c.rotate(down ? .08 : .035 * breath + .083 * run + .05 * swing - .18 * shock + (jump ? -.14 + .26 * fall : 0) + watch * .25 + .09 * land);
      if (down) c.scale(.83, .78);
      else c.scale(.97, .98);
      if (dead) c.scale(1 + .11 * shock, 1 - .13 * shock);
      // Щёки и ухо
      path('M-27 -25 Q-29 -48 1 -49 Q32 -51 32 -29 L32 -16 Q34 0 17 2 Q-6 4 -20 -10Z', fade(-40,40,'#ff994d','#ffe2ad'), 4.5);
      path('M-22 -26 L-11 -27 Q-13 -10 8 0 Q-12 -4 -18 -12Z', blush);
      path('M-21 -23Q-14 -7 -4 -6L13 -12L-11 -30Z M21 -23L24 -6L31 -10L31 -20Z', '#e3604e');
      hair();
      path('M-18 -24 C-22 -32 -35 -26 -30 -17 Q-27 -10 -18 -13', skin, 4);
      path('M-29 -19Q-30 -26 -23 -25',null,2.6,rim);
      line('#c96352', 2.6, -26, -21, -23, -21, -21, -18);
      oval(-7, -9, 6, 2.6, '#ff805b');
      path('M-9 -10L-11 -8M-5 -10L-7 -7M-1 -10L-3 -7',null,1.3,'#cf423e');
      oval(28, -9, 3, 2.2, '#ff805b');
      if (dead) {
        path('M5 -7 Q14 -13 21 -7 L18 -3 L7 -3Z', ink, 2);
        path('M11 -5 Q16 -8 18 -5 Q22 3 19 5 Q12 9 11 -5Z', '#ff677c', 2.5);
        line('#bb405b', 1.8, 15, -3, 16, 1);
      } else if (win) {
        path('M2 -9 Q11 -8 24 -10 Q22 0 14 0 Q7 1 2 -9Z', white, 2.5);
      } else if (jump) {
        c.save();
        c.translate(13,-6);
        c.scale(.63 + .4 * fall, .59 + .52 * fall);
        path('M-10 5Q-10 -6 0 -6Q10 -7 10 5Q3 3 -10 5Z', '#7a1630', 2.6);
        path('M-6 -1Q-1 -3 8 0Q1 -7 -6 -1Z', white);
        path('M-8 4Q-4 -1 4 3Z', '#ff5269');
        c.restore();
      } else if (run && !down) {
        path('M3 -4Q7 -11 21 -7L23 -3Q18 -4 5 -2Z',white,2.3);
      } else if (down) {
        path('M5 -4Q8 -8 11 -4Q14 -8 19 -5',null,2.6);
      } else {
        path('M7 -4 Q12 -7 18 -5', null, 2.9);
      }
      // Линзы, зрачки и брови
      c.save();
      c.translate(-3 * shock, -8 * shock + 1.5 * land - launch - fall * 2 + .75 * run * sin(2 * step));
      c.rotate(.18 * shock - .045 * fall);
      line(ink, 5, -24, -27, -16, -24, 21, -24);
      const lenses = 'M-17 -30 Q-17 -33 -13 -33 H11 Q15 -33 15 -29 L14 -18 Q13 -11 7 -11 H-7 Q-14 -11 -15 -17Z M20 -30 Q20 -33 23 -33 H37 Q41 -33 40 -29 L39 -18 Q39 -12 34 -12 H27 Q21 -12 21 -18Z';
      path(lenses, fade(-32,21,'#c7e9ff',white), 4.5);
      path('M-13 -20 Q-8 -14 11 -17 Q10 -13 -3 -13 Q-11 -13 -13 -20Z M23 -19 Q28 -16 36 -18 Q36 -14 30 -14 Q25 -14 23 -19Z', '#8fc2ef');
      if (down || (!jump && !win && !dead && !run)) {
        path('M-14 -30 L12 -30 L12 -26 L-13 -26Z M23 -30 L37 -30 L37 -26 L23 -26Z', '#ffc389');
        line(ink, 2.9, -14, -26, 12, -26);
        line(ink, 2.9, 23, -26, 37, -26);
      }
      for (const x of [1, 29]) {
        if (dead) {
          line(ink, 4, x - 5, -27, x + 5, -17);
          line(ink, 4, x + 5, -27, x - 5, -17);
        } else if (win) {
          path(x < 10 ? 'M-7 -20 Q0 -32 7 -20' : 'M25 -20 Q30 -32 35 -20', null, 3.8);
        } else if (blink) {
          line(ink, 3, x-5, -21, x+5, -21);
        } else {
          const px = x + gaze * (x > 1 ? .7 : 1), py = jump ? -24 + 5 * fall : -22 + 3 * watch;
          oval(px, py, jump ? 3.1 : 3.9, jump ? 4.2 : 5, ink);
          oval(px + 1.2, py - 1.7, 1.25, 1.25, white);
        }
      }
      if (!win && !dead) {
        if (jump) path('M-10 -32Q-6 -42 10 -36 M24 -36Q31 -41 37 -34',null,3.5);
        else if (run || down) path('M-13 -32L12 -26L11 -31Z M22 -26L38 -32L23 -31Z',ink,2.1);
        const glint = unit((t % 4.8 - 1.9) * 2.1);
        if (glint > 0 && glint < 1) {
          c.save();
          c.clip(contour(lenses));
          c.translate(79 * glint - 30,0);
          path('M0 -10L15 -34H22L7 -10Z M12 -10L27 -34H29L14 -10Z', '#ffffff91');
          c.restore();
        }
      }
      path('M-16 -26V-32H-6 M22 -32H28',null,1.8,rim);
      path('M-13 -30L-10 -30L-13 -22Z M23 -30H26L23 -25Z',white);
      c.restore();
      c.restore();
    }

    arm(1);
    leg(1);
    leg(-1);
    shirt();
    arm(-1);
    face();
    c.restore();
  };
})();
