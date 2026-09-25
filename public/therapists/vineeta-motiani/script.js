/* =====================================================================
   VINEETA MOTIANI — script.js
   Behaviour: chapter router, dark-default theme with memory, count-up
   stats, THE RESET CHECK (six-question reflection tool), a box-breathing
   orb, booking form -> WhatsApp deep link, mobile dock + drawer.
   No frameworks. The quiz and breathing widget run fully offline.
   ===================================================================== */

/* ---------- 0. Config — the only block to edit per client ---------- */
const CONFIG = {
  name: 'Vineeta Motiani',
  // Phone publicly listed on her Docgenie profile — verify with the
  // client on the first call before this site goes live.
  whatsapp: '919818093267',
};

/* ---------- 1. Theme engine (dark is this site's native mode) ---------- */
(function initTheme() {
  const saved = localStorage.getItem('vineeta-theme');
  const theme = saved || 'dark'; // dark is the default design
  document.documentElement.setAttribute('data-theme', theme);

  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('vineeta-theme', next);
  });
})();

/* ---------- 2. Router ---------- */
(function initRouter() {
  const views = document.querySelectorAll('.view');
  const links = document.querySelectorAll('[data-nav]');
  const topnav = document.getElementById('topnav');

  function current() { return (location.hash || '#home').slice(1).split('?')[0] || 'home'; }

  function show(page) {
    let found = false;
    views.forEach((v) => {
      const match = v.dataset.view === page;
      v.classList.toggle('active', match);
      if (match) found = true;
    });
    if (!found) { show('home'); return; }
    links.forEach((l) => l.classList.toggle('active', l.dataset.nav === page));
    window.scrollTo({ top: 0, behavior: 'auto' });
    topnav.classList.remove('open');
    document.getElementById('burger').setAttribute('aria-expanded', 'false');
    /* counters animate when their page first becomes visible */
    if (page === 'home') requestAnimationFrame(runCounters);
  }

  links.forEach((l) => l.addEventListener('click', (e) => {
    e.preventDefault();
    history.pushState(null, '', '#' + l.dataset.nav);
    show(l.dataset.nav);
  }));

  window.addEventListener('popstate', () => show(current()));
  show(current());

  /* mobile drawer */
  document.getElementById('burger').addEventListener('click', () => {
    const open = topnav.classList.toggle('open');
    document.getElementById('burger').setAttribute('aria-expanded', String(open));
  });
})();

/* ---------- 3. Count-up stats (home) ---------- */
let countersDone = false;
function runCounters() {
  if (countersDone) return;
  const nodes = document.querySelectorAll('.counter strong[data-count]');
  if (!nodes.length) return;
  countersDone = true;
  nodes.forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const t0 = performance.now();
    const dur = 1400;
    function tick(t) {
      const p = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ---------- 4. THE RESET CHECK ------------------------------------------------
   Six statements, each answered never(0) / sometimes(1) / often(2) /
   almost always(3). Result bands are deliberately gentle and always
   route toward a conversation — never a diagnosis.                    */
(function initCheck() {
  const QUESTIONS = [
    { q: 'Sleep that doesn’t restore you — however many hours you get', },
    { q: 'Sunday-evening dread that now starts earlier in the day', },
    { q: 'Snapping at people you love, then feeling awful about it', },
    { q: 'Trouble holding focus for twenty minutes at a stretch', },
    { q: 'Things you used to enjoy now feel flat or pointless', },
    { q: 'Feeling drained by mid-week — every single week', },
  ];
  const OPTIONS = [
    { label: 'never', value: 0 },
    { label: 'sometimes', value: 1 },
    { label: 'often', value: 2 },
    { label: 'almost always', value: 3 },
  ];
  const BANDS = [
    {
      max: 6, title: 'Holding steady — for now',
      body: 'Your buffers are doing their job. Protect them the way you protect deadlines: sleep you can name, movement you enjoy, and people you don’t perform for. A check-in like this once a month costs a minute — cheaper than the alternative.',
    },
    {
      max: 11, title: 'Running hot',
      body: 'This is the zone where “fine” starts doing a lot of heavy lifting. It’s also the zone where a handful of structured sessions tend to work best — before the tank is properly empty. One conversation, this month, would be a reasonable bet on yourself.',
    },
    {
      max: 18, title: 'Running on empty',
      body: 'You already know this isn’t about willpower. Reaching out now isn’t weakness — it’s maintenance, the same kind you’d give anything you relied on this heavily. Sessions at Emoneeds South City-1 or over video, starting with one honest conversation.',
    },
  ];

  const quiz = document.getElementById('checkQuiz');
  const result = document.getElementById('checkResult');
  if (!quiz) return; // (defensive: only exists on the check page)

  let answers = new Array(QUESTIONS.length).fill(null);
  let step = 0;

  function bar() {
    const el = document.getElementById('checkBar');
    el.className = 'check-progress-bar p' + Math.min(Math.max(step, 1), 6);
    document.getElementById('checkStep').textContent = `q.0${Math.min(step + 1, 6)} / 06`;
  }

  function render() {
    bar();
    if (step >= QUESTIONS.length) { finish(); return; }
    const answered = answers[step] !== null;
    quiz.innerHTML = `
      <div class="q-card">
        <p class="mono-label">// question 0${step + 1} of 06</p>
        <h2>${QUESTIONS[step].q}</h2>
        <div class="q-opts" role="group" aria-label="Choose one answer">
          ${OPTIONS.map((o) => `
            <button type="button" class="q-opt ${answered && answers[step] === o.value ? 'sel' : ''}" data-value="${o.value}">${o.label}</button>`).join('')}
        </div>
        ${step > 0 ? `<div class="q-back"><button type="button" id="qPrev">← previous question</button></div>` : ''}
      </div>`;
    quiz.querySelectorAll('.q-opt').forEach((b) => {
      b.addEventListener('click', () => {
        answers[step] = parseInt(b.dataset.value, 10);
        b.parentElement.querySelectorAll('.q-opt').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel');
        setTimeout(() => { step += 1; render(); }, 260);
      });
    });
    const prev = quiz.querySelector('#qPrev');
    if (prev) prev.addEventListener('click', () => { step -= 1; render(); });
  }

  function finish() {
    const score = answers.reduce((a, b) => a + b, 0);
    const band = BANDS.find((b) => score <= b.max);
    quiz.innerHTML = '';
    document.getElementById('resultNum').textContent = score;
    document.getElementById('resultTitle').textContent = band.title;
    document.getElementById('resultBody').textContent = band.body;
    result.hidden = false;
    document.getElementById('checkReset').addEventListener('click', () => {
      answers = new Array(QUESTIONS.length).fill(null);
      step = 0;
      result.hidden = true;
      render();
    }, { once: true });
  }

  render();
})();

/* ---------- 5. Box-breathing orb (method page) ---------- */
(function initBreath() {
  const orb = document.getElementById('breathOrb');
  const btn = document.getElementById('breathBtn');
  const phaseEl = document.getElementById('breathPhase');
  const countEl = document.getElementById('breathCount');
  if (!orb || !btn) return; // only on method page

  const PHASES = [
    { name: 'breathe in', scale: 1.28 },
    { name: 'hold',       scale: 1.28 },
    { name: 'breathe out', scale: 0.82 },
    { name: 'hold',       scale: 0.82 },
  ];
  const HOLD = 4000; // 4s per side — classic box breathing
  let running = false, timer = null, i = 0;

  function setPhase() {
    const p = PHASES[i];
    phaseEl.textContent = p.name;
    /* duration matches the count; easing is linear so the count feels honest */
    orb.style.transitionDuration = (HOLD / 1000) + 's';
    orb.style.transform = `scale(${p.scale})`;
    i = (i + 1) % PHASES.length;
    timer = setTimeout(setPhase, HOLD);
  }

  btn.addEventListener('click', () => {
    running = !running;
    if (running) {
      btn.textContent = 'Pause';
      countEl.textContent = '4-4-4-4';
      i = 0;
      setPhase();
    } else {
      btn.textContent = 'Begin';
      clearTimeout(timer);
      phaseEl.textContent = 'paused';
      orb.style.transitionDuration = '.8s';
      orb.style.transform = 'scale(1)';
    }
  });
})();

/* ---------- 6. Booking form -> WhatsApp ---------- */
(function initForm() {
  const form = document.getElementById('bookForm');
  const toast = document.getElementById('toast');
  let toastTimer;

  function say(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3800);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const focus = form.focus.value;
    const mode = form.mode.value;

    if (!name || !focus || !mode) {
      say('Please add your name, main concern, and mode.');
      if (!name) form.name.classList.add('invalid');
      return;
    }
    form.name.classList.remove('invalid');

    const lines = [
      `Hello ${CONFIG.name},`,
      `I'd like to book a session.`,
      '',
      `Name: ${name}`,
      `Concern: ${focus}`,
      `Mode: ${mode}`,
    ];
    if (form.phone.value.trim()) lines.push(`Phone: ${form.phone.value.trim()}`);
    if (form.when.value.trim()) lines.push(`Preferred time: ${form.when.value.trim()}`);
    if (form.msg.value.trim()) lines.push(`Note: ${form.msg.value.trim()}`);

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    say('Opening WhatsApp with your details…');
    form.reset();
  });
})();

try {
  var sysTheme = window.matchMedia('(prefers-color-scheme: dark)');
  var followSystem = function (e) {
    if (!localStorage.getItem('vineeta-theme')) document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
  };
  if (typeof sysTheme.addEventListener === 'function') sysTheme.addEventListener('change', followSystem);
  else if (typeof sysTheme.addListener === 'function') sysTheme.addListener(followSystem);
} catch (err) { /* theme-follow is progressive enhancement — must never break the page */ }