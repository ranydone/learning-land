/* Fruit Factory (Think & Code): the simplest IF game. One fruit at a time rides down the belt.
   IF it is an apple, tap RIGHT. IF it is an orange, tap LEFT. The fruit waits for the child, so
   there is no rush. The rule is always on screen, and every fruit is named and spoken.
   Starter: the right button always glows. Higher levels: it glows after a wrong tap, and there
   are a few more fruits. The rule itself never changes. */
(function () {
  const $ = (id) => document.getElementById(id);
  const P = () => window.POGO;
  const FRUIT = {
    apple: { icon: '🍎', word: 'Apple', a: 'an apple', side: 'right' },
    orange: { icon: '🍊', word: 'Orange', a: 'an orange', side: 'left' }
  };

  let speakText = '', sayTimer = null, timers = [], g = null;
  // Speak a moment later: some browsers drop speech that starts right after a cancel.
  function say(t) {
    speakText = t;
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { P().speak(t); }, 120);
  }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function stop() {
    timers.forEach(clearTimeout); timers = [];
    clearTimeout(sayTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  // Half apples, half oranges, never more than three of the same in a row.
  function makeFruits(R, n) {
    const all = [];
    for (let i = 0; i < n; i++) all.push(i % 2 ? 'apple' : 'orange');
    let out = R.shuffle(all);
    while (out.some(function (f, i) { return i > 2 && f === out[i - 1] && f === out[i - 2] && f === out[i - 3]; })) out = R.shuffle(all);
    return out;
  }

  function start() {
    stop();
    P().show('factory');
    window.scrollTo(0, 0);
    const lvl = P().currentLevel();
    const R = window.makeRNG('fruit-' + Date.now() + '-' + Math.random());
    g = { lvl: lvl, fruits: makeFruits(R, [8, 10, 12][lvl - 1]), i: -1, el: null, ready: false, missed: false, done: false };
    $('faLeftHold').innerHTML = ''; $('faRightHold').innerHTML = '';
    $('faBelt').querySelectorAll('.fa-fruit').forEach(function (e) { e.remove(); });
    $('faFeedback').className = 'feedback'; $('faFeedback').textContent = '';
    $('faControls').innerHTML = '';
    nextFruit('Apple, tap right. Orange, tap left. ');
  }

  function nextFruit(intro) {
    g.i++; g.missed = false;
    if (g.i >= g.fruits.length) { finish(); return; }
    const f = FRUIT[g.fruits[g.i]];
    const el = document.createElement('div');
    el.className = 'fa-fruit';
    el.textContent = f.icon;
    $('faBelt').appendChild(el);
    void el.offsetWidth; // start at the top, then ride down the belt
    el.classList.add('down');
    g.el = el; g.ready = true;
    $('faTitle').textContent = '🏭 Fruit Factory (' + (g.i + 1) + '/' + g.fruits.length + ')';
    guide();
    say((intro || '') + f.word + '! Tap ' + f.side + '.');
  }

  function guide() {
    const f = g.ready ? FRUIT[g.fruits[g.i]] : null;
    $('faNext').innerHTML = f ? f.icon + ' ' + f.word + ' 👉 tap <b>' + f.side.toUpperCase() + '</b>' : '';
    const glow = f && (g.lvl === 1 || g.missed) ? f.side : '';
    $('faLeft').classList.toggle('glow', glow === 'left');
    $('faRight').classList.toggle('glow', glow === 'right');
  }

  function tap(side) {
    if (!g || g.done || !g.ready) return;
    const f = FRUIT[g.fruits[g.i]], feed = $('faFeedback'), el = g.el;
    if (side !== f.side) { // wrong side: the fruit wobbles and stays on the belt
      g.missed = true;
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      guide();
      feed.className = 'feedback try'; feed.textContent = 'This is ' + f.a + '. Tap ' + f.side + '!';
      say('This is ' + f.a + '. Tap ' + f.side + '!');
      return;
    }
    g.ready = false;
    el.classList.remove('shake');
    el.classList.add('fall-' + side);
    feed.className = 'feedback good'; feed.textContent = '✅ Yes!';
    later(function () {
      el.remove();
      const s = document.createElement('span');
      s.textContent = f.icon;
      $(side === 'left' ? 'faLeftHold' : 'faRightHold').appendChild(s);
      nextFruit();
    }, 600);
  }

  function finish() {
    g.done = true; g.ready = false;
    guide();
    const n = g.fruits.length / 2;
    $('faTitle').textContent = '🎉 Great sorting!';
    $('faFeedback').className = 'feedback good';
    $('faFeedback').textContent = '🎉 All sorted! 🍊 ' + n + ' and 🍎 ' + n;
    say('Hooray! You sorted all the fruit! ' + n + ' oranges and ' + n + ' apples!');
    P().addStars(2); P().burst();
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'big-btn play-again'; b.textContent = 'Play Again ▶️'; b.onclick = start;
    $('faControls').appendChild(b);
  }

  $('faLeft').onclick = function () { tap('left'); };
  $('faRight').onclick = function () { tap('right'); };
  document.addEventListener('keydown', function (e) {
    if (!$('factory').classList.contains('active') || e.repeat) return;
    if (e.key === 'ArrowLeft') tap('left'); else if (e.key === 'ArrowRight') tap('right'); else return;
    e.preventDefault();
  });
  $('codeHubHome').onclick = function () { P().goHome(); };
  $('faBack').onclick = function () { stop(); P().show('codeHub'); };
  $('faSpeak').onclick = function () { if (speakText) P().speak(speakText); };

  window.FACTORY = { start: start, _state: function () { return g; } };
})();
