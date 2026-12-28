/* Sorting Factory: build a picture rule (IF 🔴 → Bunny, ELSE → Bear), press Go, and watch the
   rule check every toy on the belt. A wrong rule really runs, so the child sees which toys
   landed in the wrong box and fixes the rule. The goal and the rule are always on screen, and
   every level names (and says) the next card to pick.
   Starter: IF, IF/ELSE on colour. Growing: any feature, then AND. Champion: AND, ELSE IF.
   Every game ends with a free round where the child invents their own rule. */
(function () {
  const $ = (id) => document.getElementById(id);
  const P = () => window.POGO;

  const HEX = { red: '#e63946', blue: '#1d7fd6', yellow: '#ffc300', grey: '#8d99ae' };
  const CONDS = {
    red: { kind: 'color', word: 'red' }, blue: { kind: 'color', word: 'blue' }, yellow: { kind: 'color', word: 'yellow' },
    ball: { kind: 'shape', word: 'ball' }, block: { kind: 'shape', word: 'block' }, star: { kind: 'shape', word: 'star' },
    big: { kind: 'size', word: 'big' }, small: { kind: 'size', word: 'small' }
  };
  const KEYS = Object.keys(CONDS);
  const BOXES = { bunny: { icon: '🐰', word: 'Bunny' }, bear: { icon: '🐻', word: 'Bear' }, frog: { icon: '🐸', word: 'Frog' } };
  // The empty places in each kind of rule, in the order the child fills them.
  const SLOTS = { if: ['c0', 'b0'], else: ['c0', 'b0', 'e'], and: ['c0', 'c1', 'b0', 'e'], chain: ['c0', 'b0', 'c1', 'b1', 'e'] };
  const PLAN = { 1: ['if', 'else', 'else'], 2: ['else', 'and', 'and'], 3: ['and', 'chain', 'chain'] };
  const FREE = { 1: 'else', 2: 'and', 3: 'chain' };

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

  /* ---------- rules (no screen code) ---------- */
  function test(cond, toy) {
    const k = CONDS[cond].kind;
    return k === 'color' ? toy.color === cond : k === 'shape' ? toy.shape === cond : toy.big === (cond === 'big');
  }
  // Which box does a rule send this toy to? null = it rolls past.
  function route(mode, p, toy) {
    if (mode === 'and') return test(p.c0, toy) && test(p.c1, toy) ? p.b0 : p.e;
    if (test(p.c0, toy)) return p.b0;
    if (mode === 'chain' && test(p.c1, toy)) return p.b1;
    return mode === 'if' ? null : p.e;
  }
  function sameSort(mode, a, b, toys) {
    return toys.every(function (t) { return route(mode, a, t) === route(mode, b, t); });
  }
  // The goal written in the order the child is building it ("red AND big" = "big AND red").
  function wanted(mode, target, prog) {
    const w = Object.assign({}, target);
    if ((mode === 'and' || mode === 'chain') && (prog.c0 === target.c1 || (!prog.c0 && prog.c1 === target.c0))) {
      w.c0 = target.c1; w.c1 = target.c0;
      if (mode === 'chain') { w.b0 = target.b1; w.b1 = target.b0; }
    }
    return w;
  }
  function allToys() {
    const out = [];
    ['red', 'blue', 'yellow'].forEach(function (c) {
      ['ball', 'block', 'star'].forEach(function (s) { [true, false].forEach(function (b) { out.push({ color: c, shape: s, big: b }); }); });
    });
    return out;
  }
  function makeTarget(R, mode, lvl) {
    const ofKind = function (k) { return KEYS.filter(function (c) { return CONDS[c].kind === k; }); };
    const boxes = R.shuffle(mode === 'chain' ? ['bunny', 'bear', 'frog'] : ['bunny', 'bear']);
    const t = { b0: boxes[0] };
    if (mode === 'and') {
      const kinds = R.sample(['color', 'shape', 'size'], 2);
      t.c0 = R.pick(ofKind(kinds[0])); t.c1 = R.pick(ofKind(kinds[1]));
    } else if (mode === 'chain') {
      const two = R.sample(ofKind(R.pick(['color', 'shape'])), 2);
      t.c0 = two[0]; t.c1 = two[1]; t.b1 = boxes[1];
    } else t.c0 = R.pick(lvl === 1 ? ofKind('color') : KEYS);
    if (mode !== 'if') t.e = boxes[boxes.length - 1];
    return t;
  }
  // Six toys that use every part of the rule, and that no different cards would sort the same way.
  function makeToys(R, mode, t) {
    const all = allToys();
    const pick = function (n, fn) { return R.sample(all.filter(fn), n); };
    let toys = [];
    for (let k = 0; k < 300; k++) {
      if (mode === 'and') {
        toys = pick(2, function (x) { return test(t.c0, x) && test(t.c1, x); })
          .concat(pick(1, function (x) { return test(t.c0, x) && !test(t.c1, x); }), pick(1, function (x) { return !test(t.c0, x) && test(t.c1, x); }),
            pick(2, function (x) { return !test(t.c0, x) && !test(t.c1, x); }));
      } else if (mode === 'chain') {
        toys = pick(2, function (x) { return test(t.c0, x); }).concat(pick(2, function (x) { return test(t.c1, x); }),
          pick(2, function (x) { return !test(t.c0, x) && !test(t.c1, x); }));
      } else {
        toys = pick(3, function (x) { return test(t.c0, x); }).concat(pick(3, function (x) { return !test(t.c0, x); }));
      }
      if (!lookalike(mode, t, toys)) break;
    }
    return R.shuffle(toys);
  }
  function lookalike(mode, t, toys) {
    return KEYS.some(function (a) {
      if (mode === 'if' || mode === 'else') return a !== t.c0 && sameSort(mode, Object.assign({}, t, { c0: a }), t, toys);
      return KEYS.some(function (b) {
        if (a === b || (a === t.c0 && b === t.c1) || (mode === 'and' && a === t.c1 && b === t.c0)) return false;
        return sameSort(mode, Object.assign({}, t, { c0: a, c1: b }), t, toys);
      });
    });
  }

  /* ---------- pictures and words ---------- */
  function shapeSVG(shape, hex, size) {
    const s = 'fill="' + hex + '" stroke="#2b2d42" stroke-width="4" stroke-linejoin="round"';
    const body = shape === 'ball' ? '<circle cx="50" cy="50" r="42" ' + s + '/><path d="M12 38 Q50 62 88 38" fill="none" stroke="#fff" stroke-width="7" opacity=".75"/>'
      : shape === 'block' ? '<rect x="10" y="10" width="80" height="80" rx="12" ' + s + '/><rect x="30" y="30" width="40" height="40" rx="6" fill="#fff" opacity=".45"/>'
        : '<path d="M50 6 L62 37 L95 39 L69 60 L78 92 L50 74 L22 92 L31 60 L5 39 L38 37Z" ' + s + '/>';
    return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true">' + body + '</svg>';
  }
  function toyHTML(t) { return shapeSVG(t.shape, HEX[t.color], t.big ? 42 : 22); }
  function condIcon(c) {
    const k = CONDS[c].kind;
    if (k === 'color') return '<span class="fa-dot" style="background:' + HEX[c] + '"></span>';
    if (k === 'shape') return shapeSVG(c, HEX.grey, 28);
    return shapeSVG('ball', HEX.grey, c === 'big' ? 34 : 15);
  }
  // One picture for the whole wish: "big red blocks" is one big red block, not three icons.
  function wishIcon(conds) {
    const by = {};
    conds.forEach(function (c) { by[CONDS[c].kind] = c; });
    if (conds.length < 2) return conds.map(condIcon).join('');
    const px = by.size === 'small' ? 16 : by.size === 'big' ? 34 : 28;
    if (by.shape) return shapeSVG(by.shape, HEX[by.color || 'grey'], px);
    return '<span class="fa-dot" style="background:' + HEX[by.color] + ';width:' + px + 'px;height:' + px + 'px"></span>';
  }
  function cardHTML(slot, v) {
    return slot[0] === 'c' ? condIcon(v) + '<b>' + CONDS[v].word + '</b>' : '<span class="fa-face">' + BOXES[v].icon + '</span><b>' + BOXES[v].word + '</b>';
  }
  function word(slot, v) { return slot[0] === 'c' ? CONDS[v].word : BOXES[v].word; }
  // "big red balls", "yellow toys", "small stars"
  function phrase(conds) {
    const by = {};
    conds.forEach(function (c) { by[CONDS[c].kind] = c; });
    return [by.size, by.color].filter(Boolean).concat(by.shape ? by.shape + 's' : 'toys').join(' ');
  }
  function question(c) { return CONDS[c].kind === 'shape' ? 'Is it a ' + c + '?' : 'Is it ' + c + '?'; }

  /* ---------- game ---------- */
  function start() {
    stop();
    P().show('factory');
    window.scrollTo(0, 0);
    const lvl = P().currentLevel();
    g = { lvl: lvl, R: window.makeRNG('factory-' + Date.now() + '-' + Math.random()), round: 0, plan: PLAN[lvl], freeStar: false };
    newRound();
  }

  function newRound() {
    const free = g.round >= g.plan.length;
    g.free = free;
    g.mode = free ? FREE[g.lvl] : g.plan[g.round];
    g.target = makeTarget(g.R, g.mode, g.lvl);
    g.toys = makeToys(g.R, g.mode, g.target);
    g.prog = {}; g.slot = SLOTS[g.mode][0]; g.fails = 0; g.running = false; g.placed = []; g.at = -1; g.done = false;
    g.boxes = g.mode === 'chain' ? ['bunny', 'bear', 'frog'] : ['bunny', 'bear'];
    g.cards = conditionCards();
    $('faTitle').textContent = '🏭 Sorting Factory (' + (g.round + 1) + '/' + (g.plan.length + 1) + ')';
    $('faFeedback').className = 'feedback'; $('faFeedback').textContent = '';
    $('faControls').innerHTML = '';
    draw();
    say(missionSpeech() + ' ' + stepSpeech());
  }

  function conditionCards() {
    if (g.free) return KEYS.slice();
    const need = [g.target.c0].concat(g.target.c1 || []);
    const kind = CONDS[g.target.c0].kind;
    let rest = KEYS.filter(function (c) { return need.indexOf(c) === -1; });
    if (g.lvl === 1 || g.mode === 'chain') rest = rest.filter(function (c) { return CONDS[c].kind === kind; });
    return g.R.shuffle(need.concat(g.R.sample(rest, g.mode === 'chain' ? 1 : 2)));
  }

  function missionRows() {
    const t = g.target;
    if (g.mode === 'if') return [[t.b0, phrase([t.c0]), [t.c0]], [null, 'The rest roll by', []]];
    if (g.mode === 'chain') return [[t.b0, phrase([t.c0]), [t.c0]], [t.b1, phrase([t.c1]), [t.c1]], [t.e, 'all the rest', []]];
    const c = g.mode === 'and' ? [t.c0, t.c1] : [t.c0];
    return [[t.b0, phrase(c), c], [t.e, 'all the rest', []]];
  }
  function missionSpeech() {
    if (g.free) return 'Now you are the boss! Make your own rule. There is no wrong answer!';
    return missionRows().map(function (r) { return r[0] ? BOXES[r[0]].word + ' wants ' + r[1] + '.' : 'The rest roll by.'; }).join(' ');
  }

  function firstWrong() {
    const w = wanted(g.mode, g.target, g.prog);
    return SLOTS[g.mode].filter(function (s) { return g.prog[s] !== w[s]; })[0] || null;
  }
  function stepSpeech() {
    if (!g.slot) return 'Your rule is ready. Press go!';
    if (g.free) return g.slot[0] === 'c' ? 'Pick any card you like.' : g.slot === 'e' ? 'Who gets all the rest?' : 'Who gets these toys?';
    const v = word(g.slot, wanted(g.mode, g.target, g.prog)[g.slot]);
    if (g.prog[g.slot]) return 'Change this card to ' + v + '.';
    if (g.slot === 'c0') return 'First, pick ' + v + '.';
    if (g.slot === 'c1') return g.mode === 'and' ? 'And now pick ' + v + '.' : 'Else if. Now pick ' + v + '.';
    if (g.slot === 'e') return 'Else means all the rest. Pick ' + v + '.';
    return 'Now pick ' + v + '.';
  }
  function stepHTML() {
    if (g.running) return '👀 Watch your rule work!';
    if (!g.slot) return 'Now press 👉 <b>Go!</b>';
    if (g.free) return g.slot[0] === 'c' ? '✨ Pick any card!' : g.slot === 'e' ? 'Who gets all the rest?' : 'Who gets these toys?';
    const v = wanted(g.mode, g.target, g.prog)[g.slot];
    const lead = g.prog[g.slot] ? 'Change it to' : g.slot === 'c0' ? 'First, pick' : g.slot === 'c1' ? (g.mode === 'and' ? 'AND pick' : 'ELSE IF pick') : g.slot === 'e' ? 'ELSE pick' : 'Now pick';
    return lead + ' 👉 <b>' + word(g.slot, v) + '</b>';
  }

  function draw() {
    $('faMission').innerHTML = g.free ? '<div class="fa-want">👑 <b>You are the boss!</b> Make your own rule.</div>'
      : missionRows().map(function (r) {
        return '<div class="fa-want">' + (r[0] ? '<span class="fa-face">' + BOXES[r[0]].icon + '</span> wants ' : '➡️ ') +
          wishIcon(r[2]) + ' <b>' + r[1] + '</b></div>';
      }).join('');
    drawBelt(); drawBoxes(); drawRule();
    $('faNext').innerHTML = g.done ? '' : stepHTML();
    drawTray();
  }
  function drawBelt() {
    $('faBelt').innerHTML = g.toys.map(function (t, i) {
      return '<span class="fa-toy' + (i === g.at ? ' now' : '') + (g.placed[i] !== undefined ? ' gone' : '') + '">' + toyHTML(t) + '</span>';
    }).join('');
  }
  function drawBoxes() {
    const showMarks = !g.free && !g.running && g.placed.length === g.toys.length;
    const list = g.boxes.concat(g.mode === 'if' ? [null] : []);
    $('faBoxes').innerHTML = list.map(function (b) {
      const inside = g.toys.map(function (t, i) {
        if (g.placed[i] === undefined || g.placed[i] !== b) return '';
        const ok = route(g.mode, g.target, t) === b;
        return '<span class="fa-in' + (showMarks && !ok ? ' bad' : '') + '">' + toyHTML(t) + '</span>';
      }).join('');
      return '<div class="fa-box' + (b ? '' : ' roll') + '"><div class="fa-lid">' + (b ? BOXES[b].icon + ' ' + BOXES[b].word : '➡️ Roll by') + '</div><div class="fa-hold">' + inside + '</div></div>';
    }).join('');
  }
  function drawRule() {
    const slot = function (s) {
      const v = g.prog[s];
      return '<button type="button" class="fa-slot' + (v ? ' full' : '') + (s === g.slot && !g.running && !g.done ? ' next' : '') + '" data-slot="' + s + '" aria-label="' + (v ? 'Change ' + word(s, v) : 'Empty card') + '">' + (v ? cardHTML(s, v) : '?') + '</button>';
    };
    const kw = function (t) { return '<span class="fa-kw">' + t + '</span>'; };
    const rows = [['yes', kw('IF') + slot('c0') + (g.mode === 'and' ? kw('AND') + slot('c1') : '') + '<i>→</i>' + slot('b0')]];
    if (g.mode === 'chain') rows.push(['yes2', kw('ELSE IF') + slot('c1') + '<i>→</i>' + slot('b1')]);
    if (g.mode !== 'if') rows.push(['no', kw('ELSE') + '<i>→</i>' + slot('e')]);
    $('faRule').innerHTML = rows.map(function (r) { return '<div class="fa-row' + (g.lit === r[0] ? ' lit' : '') + (g.mode === 'and' && r[0] === 'yes' ? ' tight' : '') + '">' + r[1] + '</div>'; }).join('');
    $('faRule').querySelectorAll('.fa-slot').forEach(function (b) {
      b.onclick = function () {
        if (g.running || g.done) return;
        g.slot = b.dataset.slot;
        draw();
        say(stepSpeech());
      };
    });
  }
  function drawTray() {
    const tray = $('faTray');
    tray.innerHTML = '';
    if (g.running || g.done) return;
    if (!g.slot) {
      const go = document.createElement('button');
      go.type = 'button'; go.id = 'faGo'; go.className = 'big-btn play-again';
      go.textContent = '▶️ Go!';
      go.onclick = run;
      tray.appendChild(go);
      return;
    }
    const isCond = g.slot[0] === 'c', other = g.slot === 'c0' ? g.prog.c1 : g.prog.c0;
    const want = g.free ? null : wanted(g.mode, g.target, g.prog)[g.slot];
    (isCond ? g.cards.filter(function (c) { return c !== other; }) : g.boxes).forEach(function (v) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fa-card' + (v === want && (g.lvl === 1 || g.fails > 0) ? ' point' : '');
      b.dataset.v = v;
      b.innerHTML = cardHTML(g.slot, v);
      b.onclick = function () { choose(v); };
      tray.appendChild(b);
    });
  }

  function choose(v) {
    if (g.running || g.done || !g.slot) return;
    const s = g.slot, asked = g.free ? v : wanted(g.mode, g.target, g.prog)[s];
    g.prog[s] = v;
    g.placed = []; g.at = -1; // the old result no longer matches this rule
    $('faFeedback').className = 'feedback'; $('faFeedback').textContent = '';
    // Next: an empty place; after a failed run, the next card that still needs fixing.
    g.slot = SLOTS[g.mode].filter(function (x) { return !g.prog[x]; })[0] || (!g.free && g.fails > 0 && v === asked ? firstWrong() : null);
    draw();
    say((v === asked ? word(s, v) + '! ' : 'You picked ' + word(s, v) + '. ') + stepSpeech());
  }

  /* ---------- running the rule, one toy at a time ---------- */
  function checks(toy) { // [condition, answer] in the order the rule asks them
    const p = g.prog, out = [[p.c0, test(p.c0, toy)]];
    if ((g.mode === 'and' && out[0][1]) || (g.mode === 'chain' && !out[0][1])) out.push([p.c1, test(p.c1, toy)]);
    return out;
  }
  function run() {
    if (g.running) return;
    g.running = true; g.placed = []; g.at = -1; g.slot = null;
    $('faFeedback').className = 'feedback'; $('faFeedback').textContent = '';
    draw();
    step(0);
  }
  function step(i) {
    if (i >= g.toys.length) { finishRun(); return; }
    const toy = g.toys[i], qs = checks(toy), last = qs[qs.length - 1];
    g.at = i;
    g.lit = !last[1] ? 'no' : g.mode === 'chain' && qs.length === 2 ? 'yes2' : 'yes';
    drawBelt(); drawRule();
    $('faAsk').innerHTML = qs.map(function (q) { return question(q[0]) + ' <b class="' + (q[1] ? 'y' : 'n') + '">' + (q[1] ? '✅ Yes' : '❌ No') + '</b>'; }).join(' &nbsp; ');
    P().speak(qs.map(function (q) { return CONDS[q[0]].word + '? ' + (q[1] ? 'Yes!' : 'No.'); }).join(' '));
    later(function () {
      g.placed[i] = route(g.mode, g.prog, toy);
      drawBelt(); drawBoxes();
      later(function () { step(i + 1); }, 450);
    }, qs.length > 1 ? 1700 : 1150);
  }
  function finishRun() {
    g.running = false; g.at = -1; g.lit = null;
    $('faAsk').innerHTML = '';
    const feed = $('faFeedback');
    if (g.free) { freeDone(); return; }
    const wrong = g.toys.filter(function (t, i) { return g.placed[i] !== route(g.mode, g.target, t); }).length;
    if (!wrong) {
      g.done = true;
      draw();
      feed.className = 'feedback good'; feed.textContent = '🎉 Your rule sorted every toy!';
      say('Hooray! Your rule sorted every toy!');
      P().addStars(1); P().burst();
      button('Next ▶️', function () { g.round++; newRound(); });
      return;
    }
    g.fails++;
    g.slot = firstWrong();
    draw();
    feed.className = 'feedback try';
    feed.textContent = '🔧 ' + wrong + (wrong === 1 ? ' toy is' : ' toys are') + ' in the wrong place. Fix the rule!';
    say('Oops! ' + wrong + (wrong === 1 ? ' toy is' : ' toys are') + ' in the wrong place. Let us fix the rule. ' + stepSpeech());
  }
  function freeDone() {
    g.done = true;
    draw();
    const counts = g.boxes.map(function (b) { return BOXES[b].icon + ' ' + g.placed.filter(function (x) { return x === b; }).length; }).join('   ');
    $('faFeedback').className = 'feedback good';
    $('faFeedback').textContent = '👑 Your own rule worked! ' + counts;
    say('Wow! You made your own rule, and it worked!');
    if (!g.freeStar) { g.freeStar = true; P().addStars(1); }
    P().burst();
    button('🔁 New rule', newRound);
    button('Play Again ▶️', start);
  }
  function button(label, fn) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'big-btn play-again'; b.textContent = label; b.onclick = fn;
    $('faControls').appendChild(b);
  }

  $('codeHubHome').onclick = function () { P().goHome(); };
  $('faBack').onclick = function () { stop(); P().show('codeHub'); };
  $('faSpeak').onclick = function () { if (speakText) P().speak(speakText); };

  window.FACTORY = { start: start, _state: function () { return g; }, _rules: { makeTarget: makeTarget, makeToys: makeToys, route: route, wanted: wanted, lookalike: lookalike } };
})();
