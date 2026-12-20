// Синтезируем короткие реплики предметов при первом использовании.
(() => {
  'use strict';
  const rate = 24000;
  const { sin, exp, PI } = Math;
  const chip = p => sin(p) + 0.29 * sin(3 * p) + 0.12 * sin(5 * p);
  const reed = p => sin(p) + 0.43 * sin(2 * p) + 0.22 * sin(3 * p);
  const bell = p => sin(p) + 0.25 * sin(2.77 * p) + 0.13 * sin(4.13 * p);
  const slide = (a, b) => t => b + (a - b) * (1 - t) ** 2;
  // Удар и гибель обычно звучат одновременно. Оставляем запас для обоих
  // и выравниваем пять вариантов гибели, сохраняя различия материалов шагов.
  const effectGain = {slam: .53, win: .5, stamp: .7, spring: .76, sneeze: .76, zap: .87};
  const deathGain = [.62, .79, .63, .74, .81];

  function render(name, variant) {
    const data = new Float32Array(rate);
    let length = 0;
    function layer(start, duration, volume, sample, attack = 0.003) {
      const offset = Math.round(start * rate);
      const n = Math.round(duration * rate);
      length = Math.max(length, offset + n);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const envelope = Math.min(1, i / (rate * attack)) * (1 - t) ** 2;
        data[offset + i] += sample(t) * volume * envelope;
      }
    }

    function tone(start, duration, volume, pitch, wave = sin) {
      let phase = 0;
      layer(start, duration, volume, t => {
        const hz = typeof pitch === 'function' ? pitch(t) : pitch;
        phase += hz * 2 * PI / rate;
        return wave(phase);
      });
    }

    // Полоса шума между двумя сглаживающими фильтрами.
    function rustle(start, duration, volume, low, high, attack) {
      let slow = 0, fast = 0;
      const a = 1 - exp(-2 * PI * low / rate);
      const b = 1 - exp(-2 * PI * high / rate);
      layer(start, duration, volume, () => {
        const white = 2 * Math.random() - 1;
        slow += (white - slow) * a;
        fast += (white - fast) * b;
        return fast - slow;
      }, attack);
    }

    function clack(start, volume, pitch = 620) {
      rustle(start, 0.036, volume, 700, 6200, 0.0007);
      tone(start, 0.052, volume * 0.66, slide(pitch, pitch / 2), bell);
    }
    function pop(start, volume, pitch) {
      tone(start, 0.115, volume, slide(pitch, pitch * 3), reed);
    }
    // Восходящая квинта отмечает разрешённое действие и его успех.
    function confirm(start, volume, pitch = 660) {
      tone(start, .142, volume, pitch, bell);
      tone(start + .081, .246, volume * .91, pitch * 1.5, bell);
    }

    switch (name) {
      case 'jump':
        rustle(0, 0.096, 0.13, 300, 2400);
        tone(0, 0.188, 0.19, slide(215, 730), reed);
        break;
      case 'land':
        rustle(0, 0.117, 0.29, 100, 2400);
        tone(0, 0.128, 0.22, slide(152, 55));
        clack(0.026, 0.074, 330);
        break;
      case 'step':
        switch (variant) {
          case 'carpet':
            rustle(0, .107, .135, 120, 1240, .012);
            tone(0, .074, .043, slide(138, 64));
            break;
          case 'wood':
            tone(0, .088, .079, slide(224, 122), reed);
            tone(.018, .072, .043, 355);
            clack(0, .061, 480);
            break;
          case 'metal':
            clack(0, .095, 1140);
            tone(.005, .119, .032, 639, bell);
            tone(.007, .112, .045, 241);
            break;
          case 'roof':
            rustle(0, .091, .101, 440, 5200);
            rustle(.034, .068, .059, 930, 7300);
            tone(0, .076, .065, slide(170, 72));
            break;
          default: // Плитка
            rustle(0, .063, .102, 280, 2900);
            tone(0, .073, .088, slide(203, 86));
            clack(.021, .055, 820);
        }
        break;
      case 'press':
        clack(0, 0.29, 820);
        clack(0.047, 0.23, 415);
        tone(0.046, 0.112, 0.21, slide(160, 95));
        break;
      case 'take':
        pop(0, .148, 340);
        confirm(.035, .117, 830);
        break;
      case 'open':
        clack(0, .133);
        rustle(.012, .36, .239, 430, 4800, .058);
        clack(.221, .137, 317);
        if (!variant) confirm(.044, .123, 554);
        break;
      case 'pass':
        // Лифтовый звонок.
        clack(0, 0.12);
        confirm(0, .176, 550);
        tone(.087, .4, .078, 829);
        break;
      case 'zap':
        rustle(0, 0.176, 0.238, 1200, 8000);
        tone(0, 0.192, 0.223, t => 91 + 1470 * exp(-6 * t), chip);
        tone(0.023, 0.14, 0.135, slide(500, 60), reed);
        break;
      case 'slam':
        tone(0, 0.33, 0.384, t => 56 + 180 * exp(-16 * t), reed);
        rustle(0, 0.225, 0.425, 80, 3300);
        clack(0.064, 0.24, 493);
        clack(0.142, 0.16, 711);
        clack(0.187, 0.103, 553);
        break;
      case 'alert':
        // Резкий нисходящий сигнал: отличается от подтверждения уже атакой.
        tone(0, .103, .218, slide(570, 508), chip);
        tone(.093, .163, .211, slide(403, 309), chip);
        rustle(0, .068, .099, 980, 5300);
        break;
      case 'success':
        confirm(0, .191);
        break;
      case 'sneeze':
        // В «Зоне тишины» чих разрешает движение по ковру.
        rustle(0, .31, .315, 1200, 7100, .016);
        rustle(.054, .49, .24, 390, 3200, .039);
        tone(.042, .295, .128, slide(382, 148), reed);
        confirm(0, .133);
        break;
      case 'spring':
        tone(0, 0.417, 0.27, t => 180 + 500 * t + 93 * sin(43 * t), reed);
        break;
      case 'paper':
        rustle(0, 0.14, 0.19, 1100, 8200, 0.024);
        rustle(0.068, 0.26, 0.25, 490, 5300, 0.041);
        rustle(0.139, 0.12, 0.095, 1400, 8100);
        break;
      case 'type':
        clack(0, 0.161, 604);
        clack(0.051, 0.075, 990);
        break;
      case 'death':
        switch (variant) {
          case 0: // Лопнувшая резиновая утка
            tone(0, 0.18, 0.28, slide(247, 620), reed);
            tone(0.082, 0.318, 0.29, slide(469, 72), reed);
            break;
          case 1: // Системная ошибка
            tone(0, 0.176, 0.241, 391, chip);
            tone(0.108, 0.292, 0.252, t => 208 - 95 * t, chip);
            break;
          case 2: // Ведро на голове
            clack(0, 0.216, 458);
            tone(0, 0.4, 0.315, t => 192 + 22 * sin(40 * t), bell);
            tone(0, 0.26, 0.119, 567, bell);
            break;
          case 3: // Сдувшийся шарик
            tone(0, 0.4, 0.255, t => 452 - 378 * t + 54 * sin(80 * t), reed);
            rustle(0, 0.36, 0.158, 500, 2900);
            break;
          case 4: // Последние пузыри
            pop(0, 0.269, 310);
            pop(0.083, 0.248, 175);
            pop(0.193, 0.243, 107);
            tone(0.21, 0.19, 0.184, slide(128, 52));
            break;
        }
        break;
      case 'respawn':
        pop(0, 0.115, 231);
        rustle(0, 0.138, 0.074, 330, 5400, 0.025);
        break;
      case 'win':
        // Хлопушка и рассыпающееся конфетти.
        tone(0, 0.21, 0.434, slide(218, 48));
        rustle(0, 0.39, 0.439, 150, 4900);
        for (let i = 0; i < 9; i++) {
          const t = 0.065 + 0.074 * i;
          rustle(t, 0.13, 0.105, 1000, 7900);
          if (i % 2) pop(t, 0.1, 200 + i * 23);
          else tone(t, 0.32, 0.078, 820 + (i * 417) % 725, bell);
        }
        break;
      case 'badge':
        clack(0,.1,840);
        tone(.035,.22,.11,784,bell);
        tone(.13,.41,.095,1175,bell);
        break;
      case 'stamp':
        rustle(0, .13, .29, 300, 4500);
        tone(0, .24, .39, slide(215, 54));
        clack(.091, .19, 650);
        break;
      case 'flip':
        rustle(0, .14, .21, 200, 3200);
        rustle(.052, .135, .12, 700, 4200);
        break;
      case 'select':
        tone(0, .059, .081, slide(530,655));
        break;
      case 'click':
        clack(0, 0.167, 1070);
        break;
      default:
        return null;
    }
    const gain = name === 'death' ? deathGain[variant] : effectGain[name] ?? 1;
    if (gain !== 1) for (let i = 0; i < length; i++) data[i] *= gain;
    return data.subarray(0, length);
  }

  let context, output, muted = false, volume = 0.68;
  const buffers = new Map(), last = new Map();
  let roomTone = null, ambience = null, pickup;

  // Секундные заготовки звучат только пока ловушка движется. Скорость,
  // громкость и панораму меняем у уже играющего источника.
  function motionBuffer(kind) {
    if (buffers.has(kind)) return buffers.get(kind);
    const buffer = context.createBuffer(1, rate, rate);
    const data = buffer.getChannelData(0);
    let low = 0, mid = 0, high = 0, energy = 0;
    for (let i = 0; i < rate; i++) {
      const t = 2 * PI * i / rate, noise = Math.random() * 2 - 1;
      low += .054 * (noise - low);
      mid += .31 * (noise - mid);
      high += .76 * (noise - high);
      const air = mid - low, hiss = high - mid;
      let v;
      switch (kind) {
        case 'wheels': {
          const tick = ((1 + sin(12 * t + .3 * sin(3 * t))) / 2) ** 6;
          v = low + .32 * air + tick * (.36 * hiss + .24 * sin(241 * t) + .1 * sin(512 * t));
          break;
        }
        case 'motor':
          v = .66 * air + .2 * sin(156 * t + 2 * sin(4 * t)) + .07 * sin(468 * t);
          break;
        case 'paper': {
          const flap = sin(6 * t + 1.3 * sin(2 * t) + .35 * sin(5 * t));
          v = .85 * low + (.62 + .24 * flap) * air + .12 * hiss;
          v += .16 * flap * sin(312 * t + 1.8 * sin(13 * t));
          break;
        }
        case 'buzz':
          v = .25 * air + .23 * reed(226 * t + 2 * sin(7 * t)) * (1 + .25 * sin(29 * t));
          break;
        case 'electric':
          v = .42 * hiss + .18 * chip(118 * t + .55 * sin(390 * t)) + .12 * sin(474 * t);
          break;
        case 'heavy':
          v = low + .4 * air + .24 * sin(97 * t + .42 * sin(15 * t)) + .14 * sin(194 * t);
          break;
        case 'paws': {
          const phase = (i * 6 / rate) % 1;
          const step = Math.min(1, phase * 25) * exp(-6 * phase);
          v = .25 * low + step * (.57 * air + .37 * sin(2 * PI * (42 * phase - 22 * phase ** 2)));
          break;
        }
        case 'bell':
          v = .16 * air + .22 * bell(805 * t) * (.58 + .42 * sin(11 * t));
          break;
        case 'fly':
          v = .64 * air + low + .15 * sin(605 * t + 5 * sin(3 * t));
          break;
        default:
          v = air;
      }
      data[i] = v * Math.min(1, i / 80, (rate - 1 - i) / 80);
      energy += data[i] ** 2;
    }
    const level = kind === 'motor' || kind === 'heavy' ? .076 : .064;
    const gain = level / Math.sqrt(energy / rate);
    for (let i = 0; i < rate; i++) data[i] *= gain;
    buffers.set(kind, buffer);
    return buffer;
  }

  function fadeOut(channel) {
    if (!channel.source) return;
    const now = context.currentTime;
    channel.level.gain.setTargetAtTime(0, now, .012);
    channel.source.stop(now + .075);
    channel.source = null;
  }

  function startMotion(path, pan) {
    const source = context.createBufferSource(), level = context.createGain();
    const stereo = context.createStereoPanner?.();
    source.buffer = motionBuffer(path.kind);
    source.loop = true;
    level.gain.value = 0;
    source.connect(level);
    if (stereo) {
      stereo.pan.value = pan;
      level.connect(stereo);
      stereo.connect(output);
    } else level.connect(output);
    Object.assign(path, {source, level, stereo});
    source.start();
  }

  function follow(path, player, dt) {
    const {x, y, hidden} = path.object;
    const dx = x - player.x, distance = Math.hypot(dx, y - player.y);
    const speed = dt > 0 ? Math.hypot(x - path.x, y - path.y) / dt : 0;
    const closing = dt > 0 ? (path.distance - distance) / dt : 0;
    path.x = x; path.y = y; path.distance = distance;
    // Отсекаем перестановку реквизита и мелкую дрожь перед стартом.
    if (hidden || !dt || speed < 80 || speed > 4200 || distance > 790) {
      fadeOut(path);
      path.fromX = x; path.fromY = y;
      return;
    }
    if (!path.source && Math.hypot(x - path.fromX, y - path.fromY) < 16) return;
    const now = context.currentTime;
    const pan = .87 * Math.tanh(dx / 225);
    if (!path.source) startMotion(path, pan);
    const near = 1 - distance / 790;
    const speedRatio = Math.min(1, speed / 1050);
    const approach = Math.tanh(closing / 570);
    const gain = near * (.64 + .36 * speedRatio) * (1 + .24 * approach);
    path.stereo?.pan.setTargetAtTime(pan, now, .014);
    path.level.gain.setTargetAtTime(gain * (voice || aside ? .72 : 1), now, .022);
    path.source.playbackRate.setTargetAtTime(.82 + .25 * speedRatio + .15 * approach, now, .033);
    if (gain > .22) hushAmbience();
  }

  // Встроенные MP3 работают и через file://. Декодирование не запускает
  // воспроизведение, поэтому уход с уровня до загрузки безопасен.
  const decoded = new Map();
  function loadSounds(bank) {
    if (!bank || decoded.has(bank) || !context.decodeAudioData) return;
    decoded.set(bank, null);
    const raw = atob(bank.mp3);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    context.decodeAudioData(bytes.buffer).then(buffer => decoded.set(bank, buffer))
      .catch(() => decoded.delete(bank));
  }

  function hushAmbience() {
    if (!ambience) return;
    ambience.next = Math.max(ambience.next, context.currentTime + 1.2);
    fadeOut(ambience);
  }

  const details = {
    office: ['keys', 'paper', 'mug'],
    server: ['drive', 'reel'],
    roof: ['flag', 'pigeon']
  };
  // Поправки по максимальной громкости за 400 мс. В тишине фон тише,
  // с музыкой различимы и негромкие детали вроде воркования.
  const detailGain = {
    keys: [.156, .117, .113, .124], paper: [.085, .09], mug: [.19, .18],
    drive: [.12, .105], reel: [.13, .14, .135],
    flag: [.104, .098], pigeon: [.125, .155, .14]
  };
  function playDetail(a, room) {
    const buffer = decoded.get(a.bank);
    const now = context.currentTime;
    if (!buffer || a.source || voice || aside || now < a.next) return;
    // В этих комнатах бумага и клавиши сами служат подсказками.
    const kinds = details[a.place].filter(kind =>
      !(kind === 'paper' && [7,11,14,24].includes(room)) &&
      !(kind === 'keys' && [16,19].includes(room)));
    if (!a.remaining.some(k => kinds.includes(k) && k !== a.last)) a.remaining = kinds;
    const choices = a.remaining.filter(k => kinds.includes(k) && k !== a.last);
    const kind = choices[Math.floor(Math.random() * choices.length)];
    a.remaining = a.remaining.filter(k => k !== kind);
    a.last = kind;
    const clips = a.bank[kind];
    const index = a.previous[kind] === undefined ? Math.floor(Math.random() * clips.length)
      : (a.previous[kind] + 1 + Math.floor(Math.random() * (clips.length - 1))) % clips.length;
    a.previous[kind] = index;
    const [offset, duration] = clips[index];
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(a.level);
    const gain = detailGain[kind][index] * (1 + musicLevel);
    a.level.gain.setTargetAtTime(gain, now, .012);
    source.start(now, offset, duration);
    a.source = source;
    source.onended = () => { if (a.source === source) a.source = null; };
    a.next = now + duration + 5 + Math.random() * 4;
  }

  // Один замер после всех шагов физики кадра. Новая попытка получает
  // новые объекты, даже если комната и музыкальная тема не изменились.
  function updateScene(g) {
    const a = ambience;
    if (!a || context.state !== 'running') return;
    const room = g.index + 1;
    if (g.movers !== a.movers) {
      a.paths.forEach(fadeOut);
      if (a.movers) hushAmbience();
      a.movers = g.movers;
      a.paths = g.movers.map(({kind, object}) => ({kind, object}));
      a.time = g.time;
    }
    if (g.dead || g.pass || g.won || room === 8 || room === 23) {
      a.paths.forEach(fadeOut);
      hushAmbience();
      return;
    }
    for (const path of a.paths) {
      if (path.x === undefined || g.time !== a.time) follow(path, g.p, g.time - a.time);
    }
    a.time = g.time;
    playDetail(a, room);
  }

  function syncAmbience() {
    if (!output || context.state === 'closed') return;
    const place = foreground && !muted ? roomTone : null;
    if ((ambience?.place ?? null) === place) return;
    if (ambience) {
      fadeOut(ambience);
      ambience.paths.forEach(fadeOut);
      ambience = null;
    }
    if (!place) return;
    const bank = place === 'office' ? window.officeSounds : window.locationSounds;
    loadSounds(bank);
    const level = context.createGain();
    level.gain.value = 0;
    level.connect(output);
    ambience = {place, bank, level, next: context.currentTime + 1.5, remaining: [], previous: {}, paths: []};
  }
  // Обычные аудиоэлементы позволяют играть MP3 и при запуске через file://.
  const soundtrack = [
    {file:'just-one-more-task_2', scene:'Меню и финал', title:'17:59 — Just One More Task'},
    {file:'just-one-more-task_1', scene:'Холл', title:'17:59 — Just One More Task'},
    {file:'office', scene:'Рабочие места', title:'17:59 — Paper Jam Session'},
    {file:'kitchen', scene:'Кухня', title:'17:59 — Four Espressos'},
    {file:'meeting', scene:'Переговорная', title:'Desk Caper Loop'},
    {file:'server', scene:'Серверная', title:'Insert Coin Mirage'},
    {file:'roof', scene:'Крыша', title:'Rooftop Token Run'},
    {file:'hr', scene:'Отдел кадров', title:'Polite Elevator Loop'}
  ];
  const musicFiles = {
    menu: soundtrack[0].file,
    game: soundtrack.slice(1,-1).map(track => track.file),
    audit: soundtrack[soundtrack.length-1].file
  };
  const tracks = new Map();
  let unlocked = false, theme = musicFiles.menu, musicLevel = 0, foreground = true, fade;
  function musicTrack(file) {
    if (!tracks.has(file)) {
      const track = new Audio('music/' + file + '.mp3');
      track.preload = 'metadata';
      track.loop = true;
      track.volume = 0;
      tracks.set(file, track);
    }
    return tracks.get(file);
  }
  // Все записи, кроме пяти исходных фрагментов в корне, лежат в voice/.
  const rootLines = new Set(['carpet', 'exit', 'print', 'lawyers', 'salary']);
  const voiceFile = id => (rootLines.has(id) ? 'cat-' : 'voice/') + id + '.mp3';
  let bank;
  const lastLine = new Map();
  let voice, voiceId, preview = false, pending = [], aside;
  function recent(id) {
    return id !== 'cat-333' && id !== 'call-reply' && performance.now() - lastLine.get(id) < 10000;
  }
  function recording(id, remember = true) {
    const line = bank ? bank.clip(id) : new Audio(voiceFile(id));
    // Загрузка может оборваться до первого звука. Такая попытка не считается повтором.
    if (remember) {
      const started = () => {
        lastLine.set(id, performance.now());
        line.onplaying = null;
      };
      if ('onplaying' in line) line.onplaying = started;
      else started();
    }
    return line;
  }

  function balanceVoice() {
    const line = aside || voice;
    const id = aside ? aside.line : voiceId;
    if (!line || !window.voiceLines?.endings?.[id]) return;
    const level = Math.min(1, volume * window.voiceLines.gain(id, line.currentTime));
    if (line.volume !== level) line.volume = level;
  }
  function syncVoice() {
    const current = aside || voice;
    if (!current) return;
    hushAmbience();
    current.volume = Math.min(1, volume * (window.voiceLines?.gain?.(aside ? aside.line : voiceId, current.currentTime) ?? 1));
    if (!foreground || (!theme && !aside) || muted) current.pause();
    else if (current.paused) {
      current.play().catch(error => {
        if (error.name === 'AbortError') return;
        if (aside === current || voice === current) current.onerror?.();
      });
    }
  }
  // Ловушки паузы имеют свою реплику. Замороженный диалог комнаты не трогаем.
  function stopAside() {
    if (!aside) return;
    aside.onplaying = aside.onended = aside.onerror = null;
    aside.pause();
    aside = null;
    syncMusic();
  }
  function playAside(id) {
    if (id && (aside?.line === id || recent(id))) return;
    stopAside();
    if (!id || !unlocked || muted) return;
    if (theme) stopVoice();
    aside = recording(id);
    aside.line = id;
    aside.onended = aside.onerror = stopAside;
    syncVoice();
    syncMusic();
  }
  function stopVoice() {
    if (!voice) return;
    voice.onplaying = voice.onended = voice.onerror = null;
    voice.pause();
    voice = null;
    voiceId = null;
    preview = false;
    pending = [];
    syncMusic();
  }
  function nextLine() {
    if (!pending.length) return stopVoice();
    if (voice) {
      voice.onplaying = voice.onended = voice.onerror = null;
      voice.pause();
    }
    voiceId = pending.shift();
    voice = recording(voiceId, !preview);
    voice.onended = nextLine;
    voice.onerror = nextLine;
    syncVoice();
    if (preview) bank?.preview(pending);
  }
  function speak(id) {
    if (!unlocked || !id || muted) return stopVoice();
    if (id === 'preview') {
      preview = true;
      pending = [...window.voiceLines.ids];
      nextLine();
      syncMusic();
      return;
    }
    // Звонок можно повторить вручную сразу после выбора финала.
    if (id === voiceId || pending.includes(id) || recent(id)) return;
    // Галочку можно выбить за 1,47 с. Договариваем «выход справа»
    // и в естественной паузе заменяем устаревший совет реакцией.
    if (id === 'lawyers' && pending.includes('print')) {
      pending[pending.indexOf('print')] = id;
      return;
    }
    // Успеваем договорить короткие пары («Я всё сказал!» / «А нет.»).
    // При частых событиях не копим устаревшие подсказки.
    if (pending.length >= 2) pending.pop();
    pending.push(id);
    if (id === 'exit') pending.push('print');
    if (voice) return;
    nextLine();
    syncMusic();
  }
  // Кадр ждёт только свою запись. Следующая реплика в очереди его не удерживает.
  function followReaction(line, id) {
    if (!line) return;
    let position = 0, stalled = 0;
    return {
      progress(dt) {
        // Браузер выставляет ended раньше, чем отправляет само событие.
        // Только обработчик nextLine переключает или освобождает запись.
        if (voice !== line) return;
        const now = line.currentTime || 0;
        stalled = now === position ? stalled + dt : 0;
        position = now;
        // Если загрузка или воспроизведение зависли, не блокируем переход.
        // На паузе игра не вызывает progress и время ожидания не расходуется.
        if (stalled >= 2) return stopVoice();
        return Math.min(1, now / (line.duration || window.voiceLines?.duration(id) || 1));
      }
    };
  }
  // В «Авторах» выбираем только запись. Тема комнаты управляет ещё и
  // фоновыми шумами и голосом, которые от кнопок плеера зависеть не должны.
  let sample = null;
  function previewTrack(index, playing) {
    sample = index == null ? null : {file:soundtrack[index].file, playing};
    syncMusic();
  }
  function musicSelection() {
    if (!foreground || muted) return null;
    return sample ? sample.playing && sample.file : musicLevel && theme;
  }
  function syncMusic() {
    // В начале комикса одновременно звучат щелчок, гибель и сама ловушка.
    // Оставляем атаку удара и быстро убираем его хвост под голос.
    if (output) {
      const gain = muted || !foreground ? 0 : volume * (aside ? .26 : voice ? .55 : 1);
      output.gain.setTargetAtTime(gain, context.currentTime, !gain ? .006 : voice || aside ? .024 : .055);
    }
    if (!unlocked) return;
    cancelAnimationFrame(fade);
    const file = musicSelection();
    if (!file) {
      for (const track of tracks.values()) {
        track.pause();
        track.volume = 0;
      }
      return;
    }
    const next = musicTrack(file);
    // Если браузер запретил запуск, повторим при следующем вводе.
    if (next.paused && !next.error) next.play().catch(() => {});
    // Быстрая смена отдела или реплика кота могут прервать предыдущий переход.
    const tails = [];
    for (const track of tracks.values()) {
      if (track !== next && !track.paused) tails.push([track, track.volume]);
    }
    const from = next.volume;
    // При нулевой громкости музыки явный запуск действует только до выхода из плеера.
    const target = volume * (musicLevel || .6) * (voice || aside ? .14 : .36);
    // Быстро освобождаем место началу фразы. При смене отдела сохраняем
    // суммарную мощность двух разных треков даже при прерванном переходе.
    const duration = (voice || aside) && !tails.length && target < from ? 85 : 350;
    const start = performance.now();
    function mix(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      next.volume = tails.length ? Math.sqrt(from * from * (1 - t) + target * target * t)
        : from + (target - from) * t;
      for (const [track, level] of tails) {
        track.volume = level * Math.sqrt(1 - t);
        if (t === 1) track.pause();
      }
      if (t < 1) fade = requestAnimationFrame(mix);
    }
    fade = requestAnimationFrame(mix);
  }
  function setTheme(name, department = 0) {
    const file = name === 'game' ? musicFiles.game[department] : musicFiles[name] || null;
    if (theme === file) return;
    theme = file;
    roomTone = name === 'game' ? ['office', 'office', 'office', 'office', 'server', 'roof'][department] : null;
    syncAmbience();
    if (name === 'menu') {
      // Звонок шефа встаёт в очередь сразу за последней реакцией на побег.
      if (voiceId !== 'win-36' || voice.paused) stopVoice();
      lastLine.clear();
    }
    else syncVoice();
    syncMusic();
    // Проверки бывают короче трёх секунд. Готовим их тему ещё в отделе,
    // а во время проверки начинаем загружать музыку следующего отдела.
    if (unlocked && foreground && !muted && musicLevel) {
      if (name === 'game' && musicFiles.game[department + 1]) musicTrack(musicFiles.audit);
      if (name === 'audit') musicTrack(musicFiles.game[department]);
    }
  }
  function rewindAudit() {
    const track = tracks.get(musicFiles.audit);
    if (track) track.currentTime = 0;
  }
  function setMusicVolume(level) {
    musicLevel = level;
    syncMusic();
  }
  function setForeground(active) {
    foreground = active;
    syncAmbience();
    syncVoice();
    syncMusic();
  }
  function preloadMenu() {
    if (window.Audio) musicTrack(musicFiles.menu);
  }
  // Создание устройства может занять несколько кадров. На заставке
  // только готовим декодер. Выход подключаем после жеста пользователя.
  function prepareContext() {
    if (context) return;
    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
      bank = window.makeVoiceBank?.(context, voiceFile);
    } catch { /* Если браузер требует жест, повторим при входе. */ }
  }
  function unlock() {
    if (!unlocked && window.Audio) {
      unlocked = true;
      if (!muted && musicLevel) {
        preloadMenu();
        musicTrack(musicFiles.game[0]);
      }
    }
    const file = musicSelection();
    if (unlocked && file && musicTrack(file).paused) syncMusic();
    try {
      prepareContext();
      if (!context) return;
      if (!output) {
        output = context.createGain();
        output.gain.value = muted || !foreground ? 0 : volume;
        output.connect(context.destination);
      }
      if (context.state !== 'running') context.resume().catch(() => {});
      syncAmbience();
    } catch { /* Игра работает и без доступа к звуку. */ }
  }

  function mute(isMuted) {
    muted = isMuted;
    syncAmbience();
    if (muted) {bank?.cancelQueue();stopAside();stopVoice();}
    else syncVoice();
    syncMusic();
  }

  function play(name, variation = 0, optional = false) {
    if (name === 'voice') return speak(variation);
    if (name === 'aside') return playAside(variation);
    // В момент удара прежняя подсказка уже не актуальна. Ответ звучит сразу.
    if (name === 'reaction') {
      // Общая шутка никогда не обрывает авторскую фразу этой комнаты.
      if (voiceId === variation || (optional && voice) || recent(variation)) return;
      stopVoice();
      speak(variation);
      return followReaction(voice, variation);
    }
    if (muted || !foreground || !output || context.state === 'closed') return;
    const now = context.currentTime;
    const interval = name === 'step' ? 0.085 : name === 'type' ? 0.041 : 0.024;
    if (now - last.get(name) < interval) return;
    if (['alert','success','death','pass','take','zap','paper','type','slam'].includes(name)) hushAmbience();
    let variant = 0;
    if (name === 'death') variant = Math.abs(variation | 0) % 5;
    if (name === 'step') variant = variation || 'tile';
    // У ложного выхода только шум механизма. При совпадении нескольких
    // событий (пропуск, камера, дверь) предупреждение звучит первым планом.
    if (name === 'open' && (variation === 'decoy' ||
        ['alert', 'zap', 'take', 'success'].some(event => now - last.get(event) < .24))) variant = 1;
    if (pickup && now - last.get('take') < .065 && ['alert', 'zap', 'death'].includes(name)) {
      pickup.gain.setTargetAtTime(0, now, .012);
    }
    const key = name + variant;
    let buffer = buffers.get(key);
    if (!buffer) {
      const data = render(name, variant);
      if (!data) return;
      buffer = context.createBuffer(1, data.length, rate);
      buffer.getChannelData(0).set(data);
      buffers.set(key, buffer);
    }
    last.set(name, now);
    const node = context.createBufferSource();
    node.buffer = buffer;
    const spread = name === 'step' || name === 'type' ? 0.21 : 0.047;
    node.playbackRate.value = 1 + spread * (Math.random() - 0.5);
    if (name === 'take') {
      pickup = context.createGain();
      node.connect(pickup);
      pickup.connect(output);
    } else node.connect(output);
    node.start();
  }
  function setVolume(level, silent = level === 0){
    volume = 0.68 * level;
    mute(silent);
  }
  window.sfx = { preloadMenu, unlock, mute, play, setVolume, setTheme, setMusicVolume, setForeground, rewindAudit, updateScene,
    soundtrack, previewTrack, prepareContext, prepareVoices:(g,m)=>bank?.prepare(g,m), balanceVoice,
    get musicProgress() {
      const track = tracks.get(sample ? sample.file : theme);
      return track?.duration ? track.currentTime / track.duration : 0;
    },
    get speaking() { return !!(aside || voice); },
    get comicVoice() { return (aside?.line || voiceId)?.startsWith('menu-'); },
    get asideRemaining() {
      if (!aside) return 0;
      const duration = aside.duration || window.voiceLines?.duration(aside.line) || 0;
      return Math.max(0, duration - (aside.currentTime || 0));
    },
    get mouth() {
      const current = aside || voice;
      if (!current || current.paused) return 0;
      return window.voiceLines?.level(aside ? aside.line : voiceId, current.currentTime) || 0;
    }
  };
})();
