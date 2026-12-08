/* ============ MARJONA — frontend logic (vanilla JS) ============ */
'use strict';

/* ---------- CONFIG: edit here ---------- */
const CONFIG = {
  // URL of the Cloudflare Worker endpoint. If the Worker is routed on the same
  // domain as Pages (e.g. marjona.pages.dev/api/*) keep it relative.
  // Otherwise use the full URL, e.g. 'https://marjona-api.YOURNAME.workers.dev/api/submit'
  API_URL: 'https://marjona-api.azizjon14914.workers.dev/api/submit',
  NO_MAX_CLICKS: 8,
};

/* ---------- Rizz phrases (original) ---------- */
const RIZZ = {
  ru: [
    'Ты случайно не Wi-Fi? Потому что я чувствую связь.',
    'У тебя есть карта? Кажется, я потерялся в твоих глазах.',
    'Ты не будильник, но почему-то с тобой хочется просыпаться с улыбкой.',
    'Говорят, чудес не бывает. Но потом я увидел твою улыбку.',
    'Ты случайно не кофе? Ты бодришь одним своим появлением.',
    'Если бы красота была валютой, ты бы уже владела целым банком.',
    'Я хотел сказать что-то умное, но ты улыбнулась, и всё вылетело из головы.',
    'Ты не гравитация, но я определённо к тебе притягиваюсь.',
    'У меня плохие новости: ты мне нравишься. Хорошие новости: это надолго.',
    'Ты случайно не зарядка? Рядом с тобой я полон энергии.',
    'Можно я просто постою рядом? Хочу немного погреться в твоём настроении.',
    'Ты как любимая песня: услышал один раз и теперь хочу на повтор.',
    'Я бы предложил тебе взять меня за руку, но боюсь, что тогда не отпущу.',
    'Ты случайно не фотограф? Потому что рядом с тобой хочется сохранить каждый миг.',
    'Если ты десерт, то я готов нарушить любую диету.',
    'У тебя есть пластырь? Я только что упал… в твою улыбку.',
    'Ты не календарь, но я бы хотел, чтобы у меня было много дней с тобой.',
    'Обычно я не теряю дар речи. Но обычно и ты рядом не бываешь.',
    'Ты случайно не звезда? Рядом с тобой даже вечер светлее.',
    'Слышал, что от любви не лечат. Так вот, не лечи меня, пожалуйста.',
    'Ты знаешь, что такое идеальный день? Тот, в котором есть ты.',
    'Твоё сообщение для меня как уведомление, которое хочется открыть сразу.',
    'Ты случайно не магнит? Потому что взгляд не отлипает.',
    'Мне кажется, у нас уже получается отличная команда. Для начала, команда двоих на чашку чая.',
    'Ты как первый тёплый день весны: неожиданно и очень приятно.',
    'Я не волшебник, но с тобой у меня получается быть лучшей версией себя.',
    'Ты случайно не пицца? Потому что я не могу тобой не восхищаться.',
    'Если бы я мог выбрать любое место на карте, я бы выбрал то, где ты смеёшься.',
    'Ты не интернет, но без тебя мне почему-то скучно.',
    'Говорят, дважды в одну реку не войти. А вот в твой взгляд я готов падать снова и снова.',
  ],
  en: [
    'Are you a star? Because you make my world brighter.',
    'Are you Wi-Fi? Because I\'m definitely feeling a connection.',
    'Do you have a map? I keep getting lost in your smile.',
    'Is your name Google? Because you have everything I\'ve been searching for.',
    'Are you a camera? Every time I look at you, I smile.',
    'If you were a fruit, you\'d be a fine-apple.',
    'I was going to say something clever, but then you smiled and I forgot everything.',
    'Are you gravity? Because I\'m falling for you, and it feels great.',
    'Do you believe in love at first text? Or should I message you again?',
    'You must be a charger, because I feel full of energy around you.',
    'Are you a loading bar? Because I\'d wait forever for you.',
    'Is it hot in here, or is it just your smile?',
    'I\'m not a photographer, but I can definitely picture us together.',
    'Are you a song? Because I want to put you on repeat.',
    'If beauty were a crime, you\'d be on every wanted poster.',
    'Do you have a name, or can I call you mine?',
    'Are you made of sugar? Because you\'re sweeter than anything I know.',
    'I\'d say God bless you, but it looks like He already did.',
    'Is your name Marjona? Because it sounds like my new favorite word.',
    'Are you a magician? Because whenever I look at you, everything else disappears.',
    'You must be a coffee, because you wake me up in the best way.',
    'I have bad news: I\'m officially impressed. And good news: it\'s only getting worse.',
    'Are you a time traveler? Because I see you in my future.',
    'Do you like cats? Because I think we\'d make a purr-fect pair.',
    'If kisses were snowflakes, I\'d send you a blizzard.',
    'My phone must be broken, it doesn\'t have your number in it yet.',
    'Are you a sunrise? Because you make mornings worth it.',
    'Can I borrow a kiss? I promise I\'ll give it back.',
    'You\'re like my favorite book: I can\'t put you down.',
    'Is this the Hall of Fame? Because you\'re definitely a winner to me.',
  ],
};

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (a, b) => Math.random() * (b - a) + a;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Screen manager ---------- */
const Screens = (() => {
  const screens = $$('.screen');
  const dots = $$('#progress i');
  let current = 1;

  function show(n) {
    const prev = screens.find(s => s.classList.contains('active'));
    const next = $(`#s${n}`);
    if (!next || next === prev) return;
    const go = () => {
      if (prev) prev.classList.remove('active', 'leave');
      next.classList.add('active', 'enter');
      next.scrollTop = 0;
      current = n;
      dots.forEach((d, i) => { d.classList.toggle('on', i < n); d.classList.toggle('cur', i === n - 1); });
      next.dispatchEvent(new CustomEvent('screenshow'));
      setTimeout(() => next.classList.remove('enter'), 1000);
    };
    if (prev && !reduceMotion) { prev.classList.add('leave'); setTimeout(go, 420); } else go();
  }
  dots.forEach((d, i) => { d.classList.toggle('on', i === 0); d.classList.toggle('cur', i === 0); });
  $$('[data-next]').forEach(b => b.addEventListener('click', () => show(current + 1)));
  return { show, get current() { return current; } };
})();

/* ---------- Background floating hearts ---------- */
(function floaters() {
  if (reduceMotion) return;
  const box = $('#floaters');
  const symbols = ['❤', '♡', '✦', '❥', '·'];
  const count = matchMedia('(max-width: 600px)').matches ? 12 : 20;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'floater';
    el.textContent = symbols[i % symbols.length];
    el.style.left = rand(0, 100) + '%';
    el.style.fontSize = rand(12, 30) + 'px';
    el.style.animationDuration = rand(12, 26) + 's';
    el.style.animationDelay = -rand(0, 26) + 's';
    el.style.setProperty('--dx', rand(-60, 60) + 'px');
    el.style.setProperty('--rot', rand(-40, 40) + 'deg');
    el.style.color = ['#f78fb3', '#ffb8d0', '#e8648f', '#ffc9d9'][i % 4];
    box.appendChild(el);
  }
})();

/* ---------- Particle FX (canvas) ---------- */
const FX = (() => {
  const canvas = $('#fx');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], running = false;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();

  function heartPath(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * .35);
    ctx.bezierCurveTo(x - s, y - s * .3, x - s * .5, y - s * 1.1, x, y - s * .5);
    ctx.bezierCurveTo(x + s * .5, y - s * 1.1, x + s, y - s * .3, x, y + s * .35);
    ctx.closePath();
  }

  function burst(x, y, n = 36, opts = {}) {
    if (reduceMotion) n = Math.min(n, 10);
    const colors = ['#ff6f9f', '#ffa3c2', '#e8648f', '#ffc9d9', '#fff', '#ffb347'];
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(2, opts.power || 8);
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rand(1, 4),
        s: rand(6, 16), life: 1, decay: rand(.006, .014), g: .12,
        rot: rand(-.5, .5), c: colors[(Math.random() * colors.length) | 0],
        spark: Math.random() < .25,
      });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function rain(duration = 2500) {
    const end = performance.now() + duration;
    const id = setInterval(() => {
      if (performance.now() > end) return clearInterval(id);
      burst(rand(W * .1, W * .9), rand(H * .1, H * .5), 18, { power: 7 });
    }, 260);
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.life -= p.decay;
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.c;
      if (p.spark) { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * .22, 0, 6.3); ctx.fill(); }
      else { heartPath(p.x, p.y, p.s); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }
  return { burst, rain };
})();

/* Wrap title text in a gradient span; emoji stay outside the clipped text */
$$('.title').forEach(t => {
  [...t.childNodes].forEach(n => {
    if (n.nodeType === 3 && n.textContent.trim()) {
      const s = document.createElement('span');
      s.className = 'grad'; s.textContent = n.textContent;
      n.replaceWith(s);
    }
  });
});

/* ---------- Pointer sparkles + card tilt (desktop / touch) ---------- */
(function polish() {
  if (reduceMotion) return;
  let lastSpark = 0;
  const glyphs = ['✦', '♡', '❤', '✧'];
  function spark(x, y) {
    const now = performance.now();
    if (now - lastSpark < 70) return;
    lastSpark = now;
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
    s.style.left = x + 'px'; s.style.top = y + 'px';
    s.style.setProperty('--sx', rand(-24, 24) + 'px');
    s.style.setProperty('--sy', rand(10, 44) + 'px');
    s.style.fontSize = rand(10, 18) + 'px';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
  addEventListener('pointermove', e => {
    spark(e.clientX, e.clientY);
    const card = $('.screen.active .card');
    if (card && e.pointerType === 'mouse') {
      const dx = (e.clientX / innerWidth - .5) * 2, dy = (e.clientY / innerHeight - .5) * 2;
      card.style.transform = `perspective(900px) rotateY(${dx * 3}deg) rotateX(${-dy * 3}deg)`;
    }
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.target.closest('button, input, textarea, label')) return;
    for (let i = 0; i < 4; i++) setTimeout(() => spark(e.clientX + rand(-12, 12), e.clientY + rand(-12, 12)), i * 80);
  });
  $$('.letter-inner > *').forEach((el, i) => el.style.setProperty('--i', i));
})();

/* ---------- SCREEN 1: the question ---------- */
(function question() {
  const yes = $('#btn-yes'), no = $('#btn-no');
  const hint = $('#q-hint'), emoji = $('#q-emoji');
  const row = $('#q-buttons');
  const hints = [
    'Только честно',
    'Ты уверена? 🥺',
    'Подумай ещё разок…',
    'Кнопка NO уже боится 😳',
    'Смотри, как YES подрос!',
    'Ну пожалуйста? 🥺',
    'Остался последний шанс…',
    'Ладно, выбора у тебя почти нет 😌',
  ];
  const faces = ['🥺', '😢', '😭', '😳', '😭', '😳', '💔', '😏'];
  let n = 0;

  no.addEventListener('click', () => {
    n++;
    const noScale = Math.max(0.12, Math.pow(0.72, n));
    const yesFont = 1 + n * 0.28;
    no.style.transform = `scale(${noScale})`;
    yes.style.fontSize = `${yesFont}rem`;
    yes.style.padding = `${1 + n * 0.08}em ${1.8 + n * 0.25}em`;
    yes.classList.add('pulse');
    emoji.textContent = faces[Math.min(n, faces.length - 1)];
    hint.textContent = hints[Math.min(n, hints.length - 1)];
    row.style.minHeight = '70px';
    if (n >= CONFIG.NO_MAX_CLICKS) {
      no.style.opacity = '0'; no.style.pointerEvents = 'none';
      setTimeout(() => (no.style.display = 'none'), 450);
    }
  });

  yes.addEventListener('click', e => {
    const r = yes.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, 60, { power: 11 });
    setTimeout(() => FX.burst(innerWidth / 2, innerHeight / 3, 40), 250);
    yes.disabled = true; no.disabled = true;
    setTimeout(() => Screens.show(2), 900);
  });
})();

/* ---------- SCREEN 3: Rizz Up ---------- */
(function rizz() {
  const tabs = $$('.tab'), pill = $('#tab-pill');
  const card = $('#rizz-card'), text = $('#rizz-text'), tag = $('#rizz-tag');
  const btn = $('#btn-rizz'), copy = $('#btn-copy'), counter = $('#rizz-counter');
  let lang = 'ru', count = 0, last = '';
  const bags = { ru: [], en: [] };

  function placePill() {
    const t = $('.tab.active');
    pill.style.width = t.offsetWidth + 'px';
    pill.style.transform = `translateX(${t.offsetLeft - 4}px)`;
  }
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.toggle('active', x === t));
    lang = t.dataset.lang; placePill(); next();
  }));
  $('#s3').addEventListener('screenshow', placePill);
  addEventListener('resize', placePill);
  document.fonts && document.fonts.ready.then(placePill);

  function next() {
    // shuffle-bag: no repeats until every phrase was shown
    if (!bags[lang].length) {
      bags[lang] = RIZZ[lang].map((_, i) => i).sort(() => Math.random() - .5);
    }
    const phrase = RIZZ[lang][bags[lang].pop()];
    card.classList.remove('flip-in'); void card.offsetWidth;
    text.textContent = phrase; last = phrase;
    tag.textContent = lang.toUpperCase();
    text.lang = lang;
    card.classList.add('flip-in');
    copy.disabled = false; copy.textContent = 'Копировать';
    count++; counter.textContent = `Фраз прочитано: ${count}`;
  }
  btn.addEventListener('click', e => {
    next();
    const r = btn.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top, 8, { power: 5 });
  });

  copy.addEventListener('click', async () => {
    if (!last) return;
    let ok = false;
    try { await navigator.clipboard.writeText(last); ok = true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = last; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch {}
      ta.remove();
    }
    copy.textContent = ok ? 'Скопировано ✓' : 'Не удалось скопировать';
    setTimeout(() => (copy.textContent = 'Копировать'), 1800);
  });
})();

/* ---------- SCREEN 4: envelope ---------- */
(function envelope() {
  const env = $('#envelope'), hint = $('#env-hint'), after = $('#btn-after-letter');
  env.addEventListener('click', () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    env.setAttribute('aria-expanded', 'true');
    hint.textContent = 'Это письмо только для тебя';
    const r = env.getBoundingClientRect();
    FX.burst(r.left + r.width / 2, r.top + r.height / 2, 24, { power: 6 });
    // after the flap opens, lay the letter out as a readable sheet
    setTimeout(() => {
      const sheet = $('#letter-sheet');
      sheet.innerHTML = $('#letter-body').innerHTML;
      [...sheet.children].forEach((el, i) => el.style.setProperty('--i', i));
      env.classList.add('gone');
      $('.envelope-wrap').classList.add('read');
      sheet.classList.remove('hidden');
      hint.textContent = 'Это письмо только для тебя';
    }, 1500);
    setTimeout(() => after.classList.remove('hidden'), 4200);
  });
})();

/* ---------- SCREEN 5: final surprise + voluntary answers ---------- */
(function finale() {
  const stars = $('.stars');
  for (let i = 0; i < 26; i++) {
    const s = document.createElement('span');
    s.style.left = rand(2, 98) + '%'; s.style.top = rand(2, 98) + '%';
    s.style.animationDelay = -rand(0, 3) + 's'; s.style.animationDuration = rand(2, 4.5) + 's';
    stars.appendChild(s);
  }
  $('#btn-surprise').addEventListener('click', () => {
    $('#final-reveal').classList.add('hidden');
    $('#final-content').classList.remove('hidden');
    FX.rain(3000);
    $('#s5').scrollTop = 0;
  });

  const form = $('#answers-form'), msg = $('#form-msg'), send = $('#btn-send');
  const setMsg = (t, ok = false) => { msg.textContent = t; msg.classList.toggle('ok', ok); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fd = new FormData(form);
    if (!$('#consent').checked) return setMsg('Поставь галочку согласия, если хочешь отправить ответы 💗');
    const payload = {
      date: fd.get('date') || '',
      time: fd.get('time') || '',
      sweet: (fd.get('sweet') || '').trim(),
      message: (fd.get('message') || '').trim(),
      name: (fd.get('name') || '').trim(),
      consent: true,
      website: fd.get('website') || '', // honeypot
    };
    if (!payload.date && !payload.time && !payload.sweet && !payload.message) {
      return setMsg('Ответь хотя бы на один вопрос 🌸');
    }
    send.disabled = true; setMsg('Отправляю…');
    try {
      const res = await fetch(CONFIG.API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      form.classList.add('hidden');
      $('#sent').classList.remove('hidden');
      FX.rain(2200);
    } catch (err) {
      console.error(err);
      setMsg('Не получилось отправить. Попробуй ещё раз чуть позже 😢');
      send.disabled = false;
    }
  });
})();

