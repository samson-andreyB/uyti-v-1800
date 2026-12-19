// Синтезируем короткие реплики предметов при первом использовании.
(() => {
  'use strict';
  const rate = 24000;
  const { sin, exp, PI } = Math;
  const chip = p => sin(p) + 0.29 * sin(3 * p) + 0.12 * sin(5 * p);
  const reed = p => sin(p) + 0.43 * sin(2 * p) + 0.22 * sin(3 * p);
  const bell = p => sin(p) + 0.25 * sin(2.77 * p) + 0.13 * sin(4.13 * p);
  const slide = (a, b) => t => b + (a - b) * (1 - t) ** 2;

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
        rustle(0, 0.063, 0.102, 280, 2900);
        tone(0, 0.073, 0.088, slide(203, 86));
        break;
      case 'press':
        clack(0, 0.29, 820);
        clack(0.047, 0.23, 415);
        tone(0.046, 0.112, 0.21, slide(160, 95));
        break;
      case 'take':
        pop(0, 0.21, 340);
        tone(0.046, 0.251, 0.137, 1260, bell);
        break;
      case 'open':
        clack(0, 0.17);
        rustle(0.012, 0.41, 0.38, 430, 4800, 0.058);
        tone(0.028, 0.28, 0.049, slide(447, 642));
        clack(0.221, 0.24, 317);
        clack(0.25, 0.17, 824);
        break;
      case 'pass':
        // Лифтовый звонок.
        clack(0, 0.12);
        tone(0, 0.43, 0.2, 825, bell);
        tone(0.008, 0.34, 0.083, 829);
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
        for (const t of [0, 0.124]) tone(t, 0.117, 0.214, 740, chip);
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
    return data.subarray(0, length);
  }

  let context, output, muted = false, volume = 0.68;
  const buffers = new Map(), last = new Map();
  // Обычные аудиоэлементы позволяют играть MP3 и при запуске через file://.
  let tracks, theme = 'menu', musicLevel = 0, foreground = true, fade;
  // Порядок прослушивания из «Авторов». В игре грузим только текущую фразу.
  const catLines = [
    'cat-309', 'cat-310', 'cat-003', 'cat-004', 'cat-005', 'cat-010', 'cat-011', 'cat-012', 'cat-017',
    'cat-020', 'cat-022', 'cat-023', 'cat-024', 'cat-030', 'cat-033', 'cat-034', 'cat-036', 'cat-037',
    'cat-324', 'cat-043', 'cat-047', 'cat-049', 'cat-052', 'cat-054', 'cat-313', 'cat-060', 'cat-062',
    'cat-064', 'cat-066', 'cat-067', 'cat-069', 'cat-074', 'cat-076', 'cat-078', 'cat-084', 'cat-085',
    'cat-090', 'cat-325', 'cat-092', 'cat-095', 'cat-098', 'cat-100', 'cat-104', 'cat-111', 'cat-113',
    'cat-116', 'cat-124', 'cat-125', 'cat-129', 'cat-131', 'cat-133', 'cat-137', 'cat-315', 'cat-317',
    'cat-318', 'cat-327', 'cat-328', 'cat-151', 'cat-153', 'cat-155', 'cat-161', 'cat-162', 'cat-163',
    'cat-164', 'cat-175', 'cat-176', 'cat-179', 'cat-182', 'cat-185', 'cat-186', 'cat-190', 'cat-196',
    'cat-198', 'cat-205', 'cat-331', 'cat-209', 'cat-211', 'cat-212', 'cat-215', 'cat-219', 'cat-223',
    'cat-228', 'cat-230', 'cat-231', 'cat-233', 'cat-239', 'cat-243', 'cat-244', 'cat-246', 'cat-251',
    'cat-253', 'cat-332', 'cat-255', 'cat-256', 'cat-260', 'cat-267', 'cat-268', 'cat-269', 'cat-320',
    'cat-321', 'cat-322', 'cat-279', 'cat-280', 'cat-285', 'cat-290', 'cat-291', 'cat-294', 'cat-301',
    'cat-323', 'cat-308', 'cat-333',
    'carpet', 'exit', 'print', 'lawyers', 'salary'
  ];
  const lastLine = new Map();
  let voice, voiceId, preview = false, pending = [];

  function syncVoice() {
    if (!voice) return;
    voice.volume = volume;
    if (!foreground || !theme || muted) voice.pause();
    else if (voice.paused) {
      const current = voice;
      current.play().catch(error => {
        if (voice === current && error.name !== 'AbortError') stopVoice();
      });
    }
  }
  function stopVoice() {
    if (!voice) return;
    voice.onended = voice.onerror = null;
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
      voice.onended = voice.onerror = null;
      voice.pause();
    }
    voiceId = pending.shift();
    if (!preview) lastLine.set(voiceId, performance.now());
    const file = voiceId.startsWith('cat-') ? 'voice/' + voiceId : 'cat-' + voiceId;
    voice = new Audio(file + '.mp3');
    voice.onended = nextLine;
    voice.onerror = nextLine;
    syncVoice();
  }
  function speak(id) {
    if (!tracks || !id || muted) return stopVoice();
    if (id === 'preview') {
      preview = true;
      pending = [...catLines];
      nextLine();
      syncMusic();
      return;
    }
    if (id === voiceId || pending.includes(id) || performance.now() - lastLine.get(id) < 10000) return;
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
  function syncMusic() {
    if (!tracks) return;
    const next = foreground && !muted && musicLevel ? tracks[theme] : null;
    cancelAnimationFrame(fade);
    if (!next) {
      for (const track of Object.values(tracks)) {
        track.pause();
        track.volume = 0;
      }
      return;
    }
    // Если браузер запретил запуск, повторим при следующем вводе.
    if (next.paused && !next.error) next.play().catch(() => {});
    const other = next === tracks.menu ? tracks.game : tracks.menu;
    const from = next.volume, tail = other.volume;
    const target = volume * musicLevel * (voice ? 0.22 : 0.36);
    const start = performance.now();
    function mix(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 350));
      next.volume = from + (target - from) * t;
      other.volume = tail * (1 - t);
      if (t < 1) fade = requestAnimationFrame(mix);
      else other.pause();
    }
    fade = requestAnimationFrame(mix);
  }
  function setTheme(name) {
    if (theme === name) return;
    theme = name;
    if (name === 'menu') {
      stopVoice();
      lastLine.clear();
    }
    else syncVoice();
    syncMusic();
  }
  function setMusicVolume(level) {
    musicLevel = level;
    syncMusic();
  }
  function setForeground(active) {
    foreground = active;
    syncVoice();
    syncMusic();
  }
  function unlock() {
    if (!tracks && window.Audio) {
      tracks = {menu: new Audio('636347_1797709829_2.mp3'), game: new Audio('636347_1797709829_1.mp3')};
      for (const track of Object.values(tracks)) {
        track.loop = true;
        track.volume = 0;
      }
    }
    if (tracks?.[theme]?.paused && !muted && musicLevel) syncMusic();
    try {
      if (!context) {
        context = new (window.AudioContext || window.webkitAudioContext)();
        output = context.createGain();
        output.gain.value = muted ? 0 : volume;
        output.connect(context.destination);
      }
      if (context.state !== 'running') context.resume().catch(() => {});
    } catch { /* Игра работает и без доступа к звуку. */ }
  }

  function mute(isMuted) {
    muted = isMuted;
    if (output) output.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.006);
    if (muted) stopVoice();
    else syncVoice();
    syncMusic();
  }

  function play(name, variation = 0) {
    if (name === 'voice') return speak(variation);
    // У короткой реакции есть смысл лишь пока кот в кадре. Не ставим её в очередь.
    if (name === 'reaction') {
      if (!voice) speak(variation);
      return;
    }
    if (muted || !output || context.state === 'closed') return;
    const now = context.currentTime;
    const interval = name === 'step' ? 0.085 : name === 'type' ? 0.041 : 0.024;
    if (now - last.get(name) < interval) return;
    const variant = name === 'death' ? Math.abs(variation | 0) % 5 : 0;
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
    node.connect(output);
    node.start();
  }
  function setVolume(level, silent = level === 0){
    volume = 0.68 * level;
    mute(silent);
  }
  window.sfx = { unlock, mute, play, setVolume, setTheme, setMusicVolume, setForeground,
    get speaking() { return !!voice; }
  };
})();
