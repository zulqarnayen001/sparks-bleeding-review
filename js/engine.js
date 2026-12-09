/* S.P.A.R.K.S. module kit: shared helpers and screen builders for the HTML review builds.
   A module supplies js/module.js (window.MODULE: number, title, groups, cover, job aid) and its screens in
   the three slide files (js/slides-1.js, js/slides-2.js, js/slides-3.js), which call the builders here (window.E).
   Layouts follow the J&J paneling system on a 1280 x 720 grid with 56 px margins. Type always sits on a solid panel.
   Each slide builds its objects, then hands them to the narration timeline: cue keys are sentence numbers in the clip
   ('pre' = before the narration, 'last' = the last sentence, 'end' = when it finishes).
   Keep on-screen text above y 650: captions sit over the bottom of the slide. */
(function () {
  'use strict';
  const { h, ICON } = UI;
  const M = window.MODULE || {};
  const S = window.SLIDES = [];
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = (n) => `url("assets/img/${/\.\w{3,4}$/.test(n) ? n : n + '.jpg'}")`;
  const G = M.groups || {};
  const VO = () => window.POV_VO_TEXT || {};

  window.POV_COURSE = { cover: M.cover || {} };
  /* the page chrome takes the module's name */
  (function chrome() {
    const full = `Module ${M.n}: ${M.title}`;
    document.title = `S.P.A.R.K.S. Module ${M.n} · ${M.title} (review build)`;
    const t = document.getElementById('plTitle'); if (t) t.textContent = 'S.P.A.R.K.S. · ' + full;
    const st = document.getElementById('plSideTtl'); if (st) st.textContent = M.title || '';
    const a = document.getElementById('bAid'); if (a && M.jobaid) { a.href = M.jobaid; a.hidden = false; a.textContent = M.jobaidLabel || 'Job aid'; }
  })();

  /* ---------- helpers ---------- */
  const at = (el, l, t, w, hgt) => { Object.assign(el.style, { position: 'absolute', left: l + 'px', top: t + 'px' }); if (w != null) el.style.width = w + 'px'; if (hgt != null) el.style.height = hgt + 'px'; return el; };
  const pnl = (kind, l, t, w, hgt, from, ...kids) => at(h('div', { class: `pnl ${kind} from-${from || 'l'}` }, ...kids), l, t, w, hgt);
  const photoPnl = (name, pos, l, t, w, hgt, from, alt) => pnl('photo', l, t, w, hgt, from, h('div', { class: 'photo kb', role: alt ? 'img' : null, 'aria-label': alt || null, 'aria-hidden': alt ? null : 'true', style: { backgroundImage: IMG(name), backgroundPosition: pos || 'center' } }));
  const dh = (lines, size, extra) => h('h2', { class: 'dh' + (extra ? ' ' + extra : ''), style: size ? { fontSize: size + 'px' } : null }, lines.flatMap(([t, cls], i) => [i ? ' ' : null, h('span', { class: cls || '' }, t)]).filter(Boolean));  // the space keeps the words apart for screen readers
  const head = (eyebrow, eyeCls, lines, size, x, y, w, extra) => at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow ' + eyeCls }, eyebrow), dh(lines, size, extra)), x, y, w);
  const doneMark = () => h('div', { 'aria-hidden': 'true', html: '<svg class="done-mark" viewBox="0 0 92 92"><circle cx="46" cy="46" r="42"/><path d="M27 47l13 13 25-27"/></svg>' });
  const svg = (vb, inner, cls, label) => h('div', { class: 'svgbox ' + (cls || ''), role: label ? 'img' : null, 'aria-label': label || null, 'aria-hidden': label ? null : 'true', html: `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>` });
  const fine = (t, x, y, w, cls) => at(h('p', { class: 'fine abs ' + (cls || '') }, t), x, y, w);
  /* a key-line row: optional numeral, a bold lead and a line of detail */
  const krow = (n, lead, sub, cls) => h('div', { class: 'krow ' + (cls || '') }, n != null ? h('span', { class: 'kn', 'aria-hidden': 'true' }, n) : null, h('div', null, h('b', null, lead), sub ? h('span', null, sub) : null));
  const ckrow = (text) => h('div', { class: 'ckrow' }, h('span', { class: 'ck', 'aria-hidden': 'true', html: ICON.check }), h('p', { html: text }));
  /* a credited image: { src (file in assets/img), alt, cap, credit, w, h, contain }. Clinical images always carry their credit. */
  const fig = (o) => h('figure', { class: 'fig', style: { margin: '0' } },
    h('div', { class: 'frame' + (o.contain ? ' contain' : ''), style: { width: (o.w || 384) + 'px', height: (o.h || 288) + 'px' } }, h('img', { src: 'assets/img/' + o.src, alt: o.alt || '' })),
    o.cap ? h('figcaption', { class: 'cap' }, o.cap) : null, o.credit ? h('p', { class: 'credit' }, o.credit) : null);
  const pips = (n, cur, done) => h('div', { class: 'cpips', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => h('span', { class: 'pip' + (done && done[i] === true ? ' on' : done && done[i] === false ? ' half' : '') + (i === cur ? ' now' : '') })));
  const shuffle = (a) => { a = a.slice(); for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };

  function isolate(ctx, keep) {
    const others = [...ctx.stage.children].filter(c => c !== keep);
    others.forEach(c => { c.inert = true; });
    const trap = (e) => { // Tab cycles inside the layer, as in a Storyline modal layer
      if (e.key !== 'Tab') return;
      const f = [...keep.querySelectorAll('button:not([disabled]), [href], input, video[controls], [tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    keep.addEventListener('keydown', trap);
    return () => { keep.removeEventListener('keydown', trap); others.forEach(c => { c.inert = false; }); };
  }
  /* feedback card over the slide; its narration plays on its own timeline, as a Storyline layer does.
     o: { kind: 'ok' | 'no' | 'info', title, vo (clip key; its text is the card's text), text (when there is no clip),
          buttons: [[label, fn, ghost]], right } */
  function feedback(ctx, o) {
    const body = () => { // the narration repeats the title ("That's right. ..."); on screen it reads once
      const t = VO()[o.vo] || o.text || '', m = t.match(/^([^.!?]+)[.!?]\s+/);
      const n = (x) => x.trim().toLowerCase().replace(/’/g, "'");
      return m && n(m[1]) === n(String(o.title)) ? t.slice(m[0].length) : t;
    };
    const ic = o.kind === 'ok' ? ICON.check : o.kind === 'no' ? ICON.cross : ICON.arrow;
    const btns = o.buttons.map(([label, fn, ghost]) => {
      const b = h('button', { class: 'btn sm' + (ghost ? ' ghost' : ''), type: 'button' }, label);
      b.addEventListener('click', () => { close(); fn && fn(); });
      return b;
    });
    const card = h('div', { class: 'fbcard ' + o.kind, role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'fbT', 'aria-describedby': 'fbD' },
      h('div', { class: 'tt', id: 'fbT' }, h('span', { class: 'ic', 'aria-hidden': 'true', html: ic }), o.title),
      h('p', { id: 'fbD' }, body()),
      h('div', { class: 'row' }, btns));
    const wrap = h('div', { class: 'fbx' + (o.right ? ' right' : '') }, card);
    ctx.stage.append(wrap);
    const release = isolate(ctx, wrap);
    if (o.vo) ctx.layerVO(o.vo);
    setTimeout(() => btns[0].focus(), 60);
    function close() { ctx.endLayerVO(); release(); wrap.remove(); }
    return close;
  }
  /* a Storyline-style layer: panel over the slide, Escape closes it, focus goes back to the opener */
  function layer(ctx, panel, opener, onClose) {
    const L = h('div', { class: 'pv-layer', role: 'dialog', 'aria-modal': 'true', 'aria-label': panel.getAttribute('aria-label') || 'Details' }, h('div', { class: 'scrim' }), panel);
    ctx.stage.append(L);
    const release = isolate(ctx, L);
    const hide = () => { ctx.hold(false); release(); L.remove(); opener && opener.focus(); onClose && onClose(); };
    L.layerApi = { hide };
    L.querySelector('.scrim').addEventListener('click', hide);
    ctx.hold(true);
    setTimeout(() => { const f = L.querySelector('[data-focus]') || L.querySelector('button'); f && f.focus(); }, 60);
    return hide;
  }
  /* a reference card the learner can open while working (a scale, a scoring table, a checklist). Returns the button.
     ref: { label (button), title, eyebrow, head: [column headings], rows: [[cell, ...]], note, w (button width) }
     The first cell of a row is set in bold. Keep it to what fits one panel: about 7 rows of one or two lines. */
  function refButton(ctx, ref) {
    const b = h('button', { class: 'btn sm ghost refbtn abs', type: 'button', html: ICON.eye + (ref.label || 'Reference card') });
    b.addEventListener('click', () => {
      const x = h('button', { class: 'x', type: 'button', 'aria-label': 'Close', html: ICON.close });
      const done = h('button', { class: 'btn sm', type: 'button', 'data-focus': '' }, 'Close');
      const table = h('table', { class: 'reft' },
        ref.head ? h('thead', null, h('tr', null, ref.head.map(t => h('th', { scope: 'col' }, t)))) : null,
        h('tbody', null, ref.rows.map(r => h('tr', null, r.map((t, i) => h(i ? 'td' : 'th', i ? null : { scope: 'row' }, t))))));
      const panel = h('div', { class: 'lay-panel ref', 'aria-label': ref.title || ref.label || 'Reference card' },
        h('div', { class: 'vhead' }, h('p', { class: 'eyebrow red' }, ref.eyebrow || 'Reference'), h('h3', null, ref.title || ref.label)),
        table, h('div', { class: 'vfoot' }, h('p', { class: 'fine' }, ref.note || ''), done), x);
      const hide = layer(ctx, panel, b);
      x.addEventListener('click', hide); done.addEventListener('click', hide);
    });
    return b;
  }
  /* the player's volume and mute also apply to videos on the slide */
  const tuneVideo = (v) => { const P = (window.POV_PLAYER || {}).P; if (P) { v.volume = P.vol; v.muted = P.muted; } };
  const EDU = 'Illustrative example for educational purposes only.';
  /* a video in a layer: the slide's narration waits while it is open */
  function videoLayer(ctx, o, opener, onClose) {
    const v = h('video', { src: `assets/video/${o.src}.mp4`, poster: `assets/img/poster-${o.src}.jpg`, controls: true, playsinline: true, preload: 'metadata', 'aria-label': o.title });
    const x = h('button', { class: 'x', type: 'button', 'aria-label': 'Close', html: ICON.close });
    const done = h('button', { class: 'btn sm', type: 'button', 'data-focus': '' }, 'Close');
    const panel = h('div', { class: 'lay-panel vid', 'aria-label': o.title },
      h('div', { class: 'vhead' }, h('p', { class: 'eyebrow red' }, o.eyebrow || 'Video'), h('h3', null, o.title)),
      h('div', { class: 'vframe' }, v),
      h('div', { class: 'vfoot' }, h('p', { class: 'fine' }, o.note || EDU), done), x);
    const hide = layer(ctx, panel, opener, onClose);
    x.addEventListener('click', hide); done.addEventListener('click', hide);
    v.addEventListener('play', () => tuneVideo(v));
    setTimeout(() => { tuneVideo(v); v.play().catch(() => {}); }, 350);
    return hide;
  }
  function countUp(el) {
    const n = el.querySelector('.n') || el, to = +n.dataset.to, suf = n.dataset.suf || '', pre = n.dataset.pre || '';
    // decimals follow the target value (7.8 counts up as 7.8); thousands get a separator
    const dp = ((n.dataset.to || '').split('.')[1] || '').length;
    const fmt = (x) => x >= 10000 ? x.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp }) : x.toFixed(dp);
    if (reduced) { n.textContent = pre + fmt(to) + suf; return; }
    const t0 = performance.now(), dur = 1100, p = Math.pow(10, dp);
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); n.textContent = pre + fmt(Math.round(to * e * p) / p) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const add = (s) => { s.idx = S.length; s.title = s.title || s.menu; s.menu = (s.sb ? s.sb + '  ' : '') + s.menu; S.push(s); };
  const voList = (first, more) => [['Narration', first]].concat(more || []).filter(([, k]) => k);

  /* =====================================================================================================
     STRUCTURE SCREENS
     ===================================================================================================== */

  /* a section opener: the section number and title on red, a photo, and what the section covers
     o: { id, sb, grp, menu, vo, n: '01', eyebrow, lines, size, photo, pos, items: [..], ph, notes } */
  function divider(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, vo: [['Narration', o.vo]],
      build(ctx) {
        const ph = o.ph || (o.items.length > 4 ? 330 : o.items.length > 3 ? 360 : 410);
        const red = pnl('red', 0, 0, 700, 720, 'l',
          at(h('p', { class: 'eyebrow white abs' }, o.eyebrow), 56, 56, 580),
          at(h('div', { class: 'sec-n abs', 'aria-hidden': 'true' }, o.n), 46, 100),
          at(h('h1', { class: 'dh white abs', style: { fontSize: (o.size || 62) + 'px' } }, o.lines.flatMap(([t, c], i) => [i ? ' ' : null, h('span', { class: c || '' }, t)]).filter(Boolean)), 56, 356, 610));
        const pic = photoPnl(o.photo, o.pos, 700, 0, 580, ph, 'r');
        const gray = pnl('gray', 700, ph, 580, 720 - ph, 'b');
        const list = at(h('div', { class: 'abs sec-list' + (o.items.length > 4 ? ' tight' : '') }, h('p', { class: 'eyebrow red dk' }, o.listTitle || 'In this section'),
          o.items.map((t, i) => h('div', { class: 'sec-item' }, h('span', { class: 'kn', 'aria-hidden': 'true' }, String(i + 1)), h('span', null, t)))), 756, ph + 30, 468);
        ctx.stage.append(red, pic, gray, list);
        ctx.timeline(o.vo, { pre: [[red, 0.05], [pic, 0.3], [gray, 0.55]], 0: [[list, 0.9]] });
      },
      notes: o.notes
    });
  }

  /* learning objectives. o: { id, sb, grp, menu, vo, items: [..], at: [sentence numbers], lead, notes } */
  function objectives(o) {
    add({
      id: o.id || 'objectives', sb: o.sb, grp: o.grp, menu: o.menu || 'Learning objectives', vo: [['Narration', o.vo]],
      build(ctx) {
        const red = pnl('red', 0, 0, 500, 720, 'l',
          at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, 'What you will learn'), dh([['Learning'], ['objectives', 'in1']], 64, 'white')), 56, 56, 420),
          at(h('p', { class: 'lead abs', style: { color: '#fff' } }, o.lead || 'By the end of this module, you will be able to:'), 56, 520, 380));
        const slim = o.items.length > 4;
        const rows = o.items.map((t, i) => h('div', { class: 'krow ' + (slim ? 'slim big' : 'big') }, h('span', { class: 'kn', 'aria-hidden': 'true' }, '0' + (i + 1)), h('div', null, h('p', null, t))));
        const list = at(h('div', { class: 'abs' }, rows), 560, slim ? 40 : 56, 664);
        ctx.stage.append(red, list);
        const cues = { pre: [[red, 0.05]] };
        rows.forEach((r, i) => { const k = o.at ? o.at[i] : i + 1; (cues[k] = cues[k] || []).push(r); });
        ctx.timeline(o.vo, cues);
      },
      notes: o.notes
    });
  }

  /* =====================================================================================================
     ACTIVITIES
     ===================================================================================================== */

  /* Predict, then see: an opening question with no penalty; the learner commits to a guess, then the answer is shown.
     o: { id, sb, grp, menu, vo, voReveal, eyebrow, lines, size, q, opts: [..], ans, big: { to, suf, pre, label } | null,
          reveal (text shown with the answer), source (fine print), notes } */
  function predict(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: voList(o.vo, [['The answer', o.voReveal]]),
      build(ctx) {
        const st = ctx.stage;
        const red = pnl('red', 0, 0, 480, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, o.eyebrow || 'What do you think?'), dh(o.lines, o.size || 56, 'white')), 56, 56, 380),
          at(h('div', { class: 'bigq abs', 'aria-hidden': 'true', style: { fontSize: '300px' } }, '?'), 290, 320));
        const q = h('h2', { class: 'qtext', id: 'pq' }, o.q);
        let done = false;
        const opts = o.opts.map((t, i) => {
          const b = h('button', { class: 'qopt', type: 'button' }, h('span', { class: 'badge', 'aria-hidden': 'true' }, 'ABCD'[i]), h('span', null, t));
          b.addEventListener('click', () => pick(i));
          return b;
        });
        const box = h('div', { class: 'qopts', role: 'group', 'aria-labelledby': 'pq' }, opts);
        const out = h('div', { class: 'pv-reveal', role: 'status', hidden: true });
        const flow = at(h('div', { class: 'abs dflow' }, q, box, out), 540, 64, 684);
        st.append(red, flow);
        ctx.lock('Choose an answer to go on.');
        function pick(i) {
          if (done) return; done = true;
          ctx.answer({ type: 'choice', response: 'ABCD'[i], correct: ['ABCD'[o.ans]], ok: i === o.ans, text: o.q });
          opts.forEach((b, j) => { b.disabled = true; b.classList.add(j === o.ans ? 'right' : 'dim'); if (j === i) b.setAttribute('aria-checked', 'true'); });
          const n = o.big ? h('p', { class: 'kn n', 'data-to': o.big.to, 'data-suf': o.big.suf || '', 'data-pre': o.big.pre || '' }, (o.big.pre || '') + '0' + (o.big.suf || '')) : null;
          out.append(...[h('p', { class: 'eyebrow red' }, i === o.ans ? 'You were right' : 'The answer'),
            o.big ? h('div', { class: 'pv-big' }, n, h('p', null, o.big.label)) : null,
            h('p', { class: 'body' }, o.reveal), o.source ? h('p', { class: 'fine' }, o.source) : null].filter(Boolean));
          opts.forEach((b, j) => { if (j !== o.ans && j !== i) b.hidden = true; });
          out.hidden = false; out.classList.add('reveal');
          if (n) countUp(n);
          red.querySelector('.bigq').classList.add('gone');
          ctx.unlock();
          if (o.voReveal) ctx.timeline(o.voReveal, {});
        }
        ctx.timeline(o.vo, { pre: [[red, 0.05]], 0: [q], last: [box] });
      },
      notes: o.notes
    });
  }

  /* Explore: tiles that each open a layer with its own narration. Next unlocks when every tile has been opened.
     o: { id, sb, grp, menu, vo, eyebrow, lines, size, intro, items: [{ big, word, hint, vo, sections: [[heading, text or [bullets]]],
          img: { src, alt, cap, credit, contain, gate } }], lockMsg, notes } */
  function explore(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: voList(o.vo, o.items.map(it => [it.word, it.vo])),
      build(ctx) {
        const st = ctx.stage, n = o.items.length, gap = 24, w = Math.floor((1168 - (n - 1) * gap) / n), seen = new Set();
        const hd = head(o.eyebrow, 'red', o.lines, o.size || 54, 56, 40, 1100);
        const intro = o.intro ? at(h('p', { class: 'abs body' }, o.intro), 56, 150, 900) : null;
        const prog = h('span', { class: 'counter', 'aria-live': 'polite' }, `0 of ${n} opened`);
        const progW = at(h('div', { class: 'abs prog' }, prog), 56, 612, 600);
        ctx.lock(o.lockMsg || `Open all ${n} to go on.`);
        const tiles = o.items.map((it, i) => {
          const b = at(h('button', { class: 'tile ' + (i % 2 ? 'gray' : 'red') + (String(it.big).length > 2 ? ' wordy' : '') + (n > 5 ? ' many' : ''), type: 'button' },
            h('span', { class: 'big', 'aria-hidden': 'true' }, it.big), h('span', { class: 'word' }, it.word),
            h('span', { class: 'hint', html: (it.hint || 'Open') + ICON.arrow })), 56 + i * (w + gap), 216 + (i % 2 ? 22 : 0), w, 350);
          b.addEventListener('click', () => open(i, b));
          return b;
        });
        function open(i, b) {
          const it = o.items[i];
          const x = h('button', { class: 'x', type: 'button', 'aria-label': 'Close', html: ICON.close });
          const done = h('button', { class: 'btn sm', type: 'button', 'data-focus': '' }, 'Close');
          let figure = null;
          if (it.img) {
            figure = fig(it.img);
            if (it.img.gate) { // a graphic clinical photo waits behind a button
              const show = h('button', { class: 'btn sm ghost', type: 'button', html: ICON.eye + 'Show the photo' });
              const gate = h('div', { class: 'gate' }, h('p', null, it.img.gate), show);
              show.addEventListener('click', () => gate.remove());
              figure.querySelector('.frame').append(gate);
            }
          }
          const secs = (it.sections || []).map(([hd2, body]) => h('div', null, h('h3', null, hd2), Array.isArray(body) ? h('ul', null, body.map(t => h('li', null, t))) : h('p', null, body)));
          const panel = h('div', { class: 'lay-panel', 'aria-label': it.word },
            h('div', { class: 'side' }, h('div', { class: 'big' + (String(it.big).length > 2 ? ' wordy' : ''), 'aria-hidden': 'true' }, it.big), h('div', { class: 'word' }, it.word)),
            h('div', { class: 'body' + (figure ? '' : ' noimg') }, h('div', { class: 'txt' }, it.tag ? h('p', { class: 'eyebrow red dk ltag' }, it.tag) : null, secs), figure, h('div', { class: 'foot' }, done)), x);
          const hide = layer(ctx, panel, b, () => {
            seen.add(i); b.classList.add('seen');
            if (!b.querySelector('.done')) b.append(h('span', { class: 'done chip ' + (i % 2 ? 'ok' : 'white'), html: ICON.check + 'Seen' }));
            prog.textContent = `${seen.size} of ${n} opened`;
            if (seen.size === n) ctx.unlock();
          });
          x.addEventListener('click', hide); done.addEventListener('click', hide);
          if (it.vo) ctx.layerVO(it.vo);
        }
        st.append(hd, ...(intro ? [intro] : []), ...tiles, progW);
        const cues = { 0: [hd].concat(intro ? [[intro, 0.4]] : []), last: tiles.map((t, i) => [t, i * 0.18]).concat([[progW, 0.9]]) };
        ctx.timeline(o.vo, cues);
      },
      notes: o.notes
    });
  }

  /* Hotspots: numbered markers on a picture or diagram; selecting one shows its card. Next unlocks when all are seen.
     o: { id, sb, grp, menu, vo, eyebrow, lines, size, w (art width, default 600), photo, pos, alt, art(ctx, panel) -> element,
          credit, creditTop (default 582), dots: [{ x, y (percent of the art panel), title, body, tag }], prompt, lockMsg, notes } */
  function hotspots(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage, W = o.w || 600, n = o.dots.length, seen = new Set();
        const artEl = o.art ? o.art(ctx) : h('div', { class: 'photo', role: 'img', 'aria-label': o.alt || '', style: { backgroundImage: IMG(o.photo), backgroundPosition: o.pos || 'center' } });
        const art = pnl(o.art ? 'gray' : 'photo', 0, 0, W, 720, 'l', artEl);
        const x0 = W + 56, w = 1280 - x0 - 56;
        const hd = head(o.eyebrow, 'red', o.lines, o.size || 46, x0, 40, w);
        const count = h('p', { class: 'counter', 'aria-live': 'polite' }, `0 of ${n} explored`);
        const cat = h('p', { class: 'cat' }, o.prompt || 'Select each marker'), body = h('p', { class: 'body' }, o.promptBody || 'Select the numbered markers on the picture, one at a time.');
        const tag = h('p', { class: 'eyebrow red dk', style: { margin: '0' } }, '');
        const card = at(h('div', { class: 'abs lcard hcard' }, tag, cat, body), x0, o.cardTop || 200, w);
        const countW = at(h('div', { class: 'abs' }, count), x0, 612, w);
        ctx.lock(o.lockMsg || `Explore all ${n} markers to go on.`);
        const dots = o.dots.map((d, i) => {
          const b = h('button', { class: 'hdot', type: 'button', 'aria-pressed': 'false', 'aria-label': `${i + 1}: ${d.title}`, style: { left: d.x + '%', top: d.y + '%' } }, String(i + 1));
          b.addEventListener('click', () => {
            dots.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            seen.add(i); b.classList.add('seen');
            card.classList.add('swap');
            ctx.after(reduced ? 0 : 200, () => { tag.textContent = d.tag || `${i + 1} of ${n}`; cat.textContent = d.title; body.innerHTML = ''; body.append(...[].concat(d.body).map((t, k) => k ? h('span', { class: 'p2' }, t) : t)); card.classList.remove('swap'); });
            count.textContent = `${seen.size} of ${n} explored`;
            if (o.onPick) o.onPick(i, artEl);
            if (seen.size === n) ctx.unlock();
          });
          return b;
        });
        art.append(...dots);
        const cr = o.credit ? fine(o.credit, x0, o.creditTop || 582, w) : null;  // above the counter, clear of the captions
        const note = o.note ? at(h('p', { class: 'abs hnote' }, o.note), x0, o.noteTop || 520, w) : null;
        st.append(art, hd, card, countW, ...(cr ? [cr] : []), ...(note ? [note] : []));
        dots.forEach(d => d.classList.add('wait'));
        const on = (d) => () => { d.classList.remove('wait'); d.classList.add('reveal'); };
        ctx.timeline(o.vo, { pre: [[art, 0.05]], 0: [hd].concat(cr ? [cr] : []), last: [card, countW].concat(note ? [[note, 0.3]] : [], dots.map((d, i) => [on(d), i * 0.15])) });
      },
      notes: o.notes
    });
  }

  /* Step through: a track of stops (phases, days, steps); each stop shows its card and picture. Next unlocks when
     every stop has been visited.
     o: { id, sb, grp, menu, vo, eyebrow, lines, size, stops: [{ label, title, body, vo (optional clip for this stop), img: { src, alt, credit } }],
          art(i, box) (draws the picture for stop i into the box), lockMsg, notes } */
  function stepper(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: voList(o.vo, o.stops.map(x => [x.label, x.vo])),
      build(ctx) {
        const st = ctx.stage, n = o.stops.length, seen = new Set();
        let touched = false;
        const hd = head(o.eyebrow, 'red', o.lines, o.size || 50, 56, 36, 1168);
        const cat = h('p', { class: 'cat' }), body = h('div', { class: 'sbody' });
        const card = at(h('div', { class: 'abs lcard scard' }, cat, body), 56, 300, 560);
        const box = at(h('div', { class: 'abs sart' }), 664, 286, 560, 330);
        ctx.lock(o.lockMsg || `Visit all ${n} steps to go on.`);
        const btns = o.stops.map((s, i) => {
          const b = h('button', { class: 'tstep sbtn', type: 'button', 'aria-pressed': 'false' }, h('span', { class: 'n', 'aria-hidden': 'true' }, s.n || '0' + (i + 1)), h('span', null, s.label));
          b.addEventListener('click', () => go(i, true));
          return b;
        });
        const track = at(h('div', { class: 'abs ttrack', style: { gridTemplateColumns: `repeat(${n}, 1fr)` }, role: 'group', 'aria-label': o.trackLabel || 'Steps' }, btns), 56, 172, 1168);
        function go(i, user) {
          const s = o.stops[i];
          btns.forEach((b, j) => { b.setAttribute('aria-pressed', String(j === i)); b.classList.toggle('on', j === i); b.classList.toggle('past', j !== i && seen.has(j)); });
          seen.add(i);
          cat.textContent = s.title; body.innerHTML = '';
          [].concat(s.body).forEach(t => body.append(h('p', { class: 'body' }, t)));
          box.innerHTML = '';
          if (o.art) o.art(i, box, ctx);
          else if (s.img) box.append(h('img', { src: 'assets/img/' + s.img.src, alt: s.img.alt || '' }), s.img.credit ? h('p', { class: 'fine' }, s.img.credit) : null);
          if (user) { card.classList.remove('reveal'); void card.offsetWidth; card.classList.add('reveal'); touched = true; if (s.vo) ctx.timeline(s.vo, {}); }
          if (seen.size === n) ctx.unlock();
        }
        st.append(hd, track, card, box);
        go(0, false);
        /* a stop may have its own clip (stop.vo): it plays when the stop is selected; the first stop's clip follows the screen's narration */
        ctx.timeline(o.vo, { 0: [hd], 1: [track, [card, 0.3], [box, 0.5]] }, () => { if (!touched && o.stops[0].vo) ctx.timeline(o.stops[0].vo, {}); });
      },
      notes: o.notes
    });
  }

  /* Sort: drag each card to a column, or use the buttons (the keyboard and touch alternative).
     o: { id, sb, grp, menu, vo, eyebrow, lines, size, cols: ['Before', ..] (2 or 3), colSub: [..], items: [[text, col, why]],
          noun ('action'), doneTitle, doneText, lockMsg, notes } */
  function sortActivity(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage, PH = o.cols, n = PH.length, gap = 20, w = Math.floor((1168 - (n - 1) * gap) / n), noun = o.noun || 'item';
        const ITEMS = o.shuffle === false ? o.items : shuffle(o.items);
        const hd = head(o.eyebrow || 'Put it into practice', 'red', o.lines, o.size || 50, 56, 34, 1100);
        const lists = PH.map(p => h('div', { role: 'list', 'aria-label': p }));
        const cols = PH.map((p, i) => at(h('div', { class: 'abs dropcol' }, h('div', { class: 'hd' }, h('span', { class: 'kn', 'aria-hidden': 'true' }, '0' + (i + 1)), h('b', null, p)), lists[i]), 56 + i * (w + gap), 136, w, 290));
        const pile = at(h('div', { class: 'abs' }), 290, 444, 700);
        const live = h('p', { class: 'pl-sr', 'aria-live': 'polite' });
        st.append(hd, ...cols, pile, live);
        ctx.lock(o.lockMsg || `Sort all ${ITEMS.length} ${noun}s to go on.`);
        let i = 0;
        function card() {
          pile.innerHTML = '';
          if (i >= ITEMS.length) {
            pile.append(h('div', { class: 'sortfin reveal', role: 'status' }, doneMark(), h('div', null, h('p', { class: 'big' }, o.doneTitle || 'All sorted'), h('p', null, o.doneText || ''))));
            ctx.unlock(); return;
          }
          const [txt, ans, why] = ITEMS[i];
          const msg = h('p', { class: 'msg', hidden: true });
          const btns = PH.map((p, j) => { const b = h('button', { type: 'button' }, p); b.addEventListener('click', () => choose(j)); return b; });
          const grip = h('span', { class: 'grip', 'aria-hidden': 'true', html: '<svg viewBox="0 0 16 24" fill="currentColor"><circle cx="4" cy="5" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="4" cy="19" r="2"/><circle cx="12" cy="19" r="2"/></svg>' });
          const label = `${noun[0].toUpperCase() + noun.slice(1)} ${i + 1} of ${ITEMS.length}`;
          const c = h('div', { class: 'sortcard drag', role: 'group', 'aria-label': label },
            h('p', { class: 'counter' }, label), h('div', { class: 'dragrow' }, grip, h('p', { class: 'txt' }, txt)),
            h('div', { class: 'col3', style: { gridTemplateColumns: `repeat(${n}, 1fr)` } }, btns), msg);
          function choose(pick) {
            const ok = pick === ans;
            ctx.answer({ type: 'choice', response: PH[pick], correct: [PH[ans]], ok, text: txt });
            if (!ok) { msg.hidden = false; msg.textContent = 'Not quite. ' + why; c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); live.textContent = 'Not quite. ' + why; return; }
            lists[ans].append(h('div', { class: 'placed', role: 'listitem' }, h('span', { class: 'ck', 'aria-hidden': 'true', html: ICON.check }), h('span', null, txt)));
            live.textContent = 'Correct: ' + PH[ans] + '.';
            i++; card();
            const nb = pile.querySelector('.sortcard button'); nb && nb.focus();
          }
          // dragging: the card follows the pointer and drops on the column under it
          let drag = null;
          c.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY, moved: false }; c.setPointerCapture(e.pointerId); });
          c.addEventListener('pointermove', (e) => {
            if (!drag || !(e.buttons & 1)) return;
            const k = ctx.scale(), dx = (e.clientX - drag.x) / k, dy = (e.clientY - drag.y) / k;
            if (!drag.moved && Math.hypot(dx, dy) < 6) return;
            drag.moved = true; c.classList.add('dragging'); c.style.transform = `translate(${dx}px, ${dy}px) rotate(-1.5deg)`;
            cols.forEach(col => { const r = col.getBoundingClientRect(); col.classList.toggle('over', e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom); });
          });
          const drop = () => {
            if (!drag) return;
            const was = drag.moved; drag = null; c.classList.remove('dragging'); c.style.transform = '';
            const hit = cols.findIndex(col => col.classList.contains('over')); cols.forEach(col => col.classList.remove('over'));
            if (was && hit >= 0) choose(hit);
          };
          c.addEventListener('pointerup', drop); c.addEventListener('pointercancel', drop);
          pile.append(c);
        }
        card();
        ctx.timeline(o.vo, { 0: [hd], 1: cols.map((c, k) => [c, 0.2 + k * 0.3]).concat([[pile, 1.4]]) });
      },
      notes: o.notes
    });
  }

  /* Put the steps in order: the learner picks the next step each time; a wrong pick gives a short reason.
     o: { id, sb, grp, menu, vo, eyebrow, lines, size, steps: [[text, why-it-comes-here]] in the right order (4 to 6),
          prompt, doneTitle, doneText, lockMsg, notes } */
  function sequence(o) {
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage, n = o.steps.length;
        const hd = head(o.eyebrow || 'Put it into practice', 'red', o.lines, o.size || 50, 56, 34, 1100);
        const slots = o.steps.map((_, i) => h('div', { class: 'qslot', role: 'listitem' }, h('span', { class: 'kn', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'tx' }, '')));
        const left = at(h('div', { class: 'abs seqcol', role: 'list', 'aria-label': 'Your order' }, h('p', { class: 'colhd' }, 'The order'), slots), 56, 140, 560);
        const msg = h('p', { class: 'msg', role: 'status' }, o.prompt || 'Which step comes first?');
        let order = shuffle(o.steps.map((_, i) => i)); if (order.every((v, i) => v === i)) order.reverse();
        let next = 0;
        const btns = order.map(i => {
          const b = h('button', { class: 'term seqbtn', type: 'button' }, h('span', { class: 'tx' }, h('b', null, o.steps[i][0])));
          b.addEventListener('click', () => {
            const ok = i === next;
            ctx.answer({ type: 'sequencing', response: o.steps[i][0], correct: [o.steps[next][0]], ok, text: `Step ${next + 1}` });
            if (!ok) { msg.textContent = 'Not yet. ' + (o.steps[next][1] || 'Another step comes before this one.'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
            slots[next].classList.add('on'); slots[next].querySelector('.tx').textContent = o.steps[i][0];
            b.hidden = true; next++;
            if (next === n) { msg.hidden = true; fin.hidden = false; fin.classList.add('reveal'); ctx.unlock(); }
            else { msg.textContent = next === n - 1 ? 'And the last step?' : 'Which step comes next?'; const f = btns.find(x => !x.hidden); f && f.focus(); }
          });
          return b;
        });
        const fin = h('div', { class: 'sortfin', role: 'status', hidden: true }, doneMark(), h('div', null, h('p', { class: 'big' }, o.doneTitle || 'That is the right order'), h('p', null, o.doneText || '')));
        const right = at(h('div', { class: 'abs seqpick' }, h('p', { class: 'colhd' }, 'The steps'), msg, btns, fin), 664, 140, 560);
        st.append(hd, left, right);
        ctx.lock(o.lockMsg || 'Put all the steps in order to go on.');
        ctx.timeline(o.vo, { 0: [hd], 1: [left, [right, 0.4]] });
      },
      notes: o.notes
    });
  }

  /* =====================================================================================================
     PATIENT CASES: an introduction, decision points with consequences, and a debrief.
     A case object is shared by its screens:
       const john = E.newCase({ key: 'john', name: 'John', age: 58, line: 'Open right hemicolectomy', photo: 'case-john',
                                 facts: [['Surgery', 'Open bowel resection, 3 hours'], ...] });
     ===================================================================================================== */
  function newCase(c) { c.first = []; c.count = 0; c.facts = c.facts || []; return c; }

  /* the case panel at the left of a decision or scoring screen */
  function casePanel(c, o, width) {
    const w = width || 400;
    const facts = (o && o.chart) || c.facts;
    const rows = facts.map(([k, v, isNew]) => h('div', { class: 'crow' + (isNew ? ' new' : '') }, h('b', null, k), h('span', null, v)));
    const face = c.photo ? h('div', { class: 'cface', role: 'img', 'aria-label': c.alt || `${c.name}, the patient in this case`, style: { backgroundImage: IMG(c.photo) } }) : null;
    const inner = h('div', { class: 'abs cpanel' + (face ? ' hasface' : '') },
      h('p', { class: 'eyebrow red dk' }, (o && o.caseLabel) || 'Patient case'),
      h('div', { class: 'cwho' }, face, h('div', null, h('p', { class: 'cname' }, c.age ? `${c.name}, ${c.age}` : c.name), h('p', { class: 'cline' }, (o && o.line) || c.line))),
      h('div', { class: 'cchart', role: 'group', 'aria-label': 'Patient chart' }, rows));
    at(inner, 40, 40, w - 80);
    const panel = pnl('gray', 0, 0, w, 720, 'l', inner);
    if (o && o.step != null && c.count > 1) panel.append(at(h('div', { class: 'abs cstep' }, h('p', { class: 'counter' }, `Decision ${o.step + 1} of ${c.count}`), pips(c.count, o.step, c.first)), 40, 616, w - 80));
    return panel;
  }

  /* o: { case, id, sb, grp, menu, vo, eyebrow, lines, size, photo, pos, alt, text: [..paragraphs], role, notes } */
  function caseIntro(o) {
    const c = o.case;
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage;
        const pic = photoPnl(o.photo, o.pos, 0, 0, 470, 720, 'l', o.alt);
        const hd = head(o.eyebrow || 'Patient case', 'red', o.lines, o.size || 56, 526, 40, 698);
        const paras = [].concat(o.text || []).map(t => h('p', { class: 'body' }, t));
        const txt = at(h('div', { class: 'abs cintro' }, paras), 526, o.textTop || 190, 698);
        const rows = c.facts.map(([k, v]) => h('div', { class: 'crow' }, h('b', null, k), h('span', null, v)));
        const chart = at(h('div', { class: 'abs cchart wide' }, rows), 526, o.chartTop || 330, 698);
        const role = o.role ? at(h('p', { class: 'abs keyline strong' }, o.role), 526, o.roleTop || 560, 698) : null;
        st.append(pic, hd, txt, chart, ...(role ? [role] : []));
        const cues = { pre: [[pic, 0.05]], 0: [hd, [txt, 0.5]], 1: [chart] };
        if (role) cues.last = [role];
        ctx.timeline(o.vo, Object.assign(cues, o.cues || {}));
      },
      notes: o.notes
    });
  }

  /* A decision point. The learner chooses; every option has its own narrated consequence. A wrong choice explains what
     would happen and why, then the learner chooses again. Next unlocks on the best choice.
     o: { case (optional), id, sb, grp, menu, vo, when (eyebrow), text (on-screen situation, a string or paragraphs),
          q, opts: [[text, 'best' | 'no' | 'ok', feedback clip key]], chart: [[label, value, isNew]] (replaces the case facts
          on this screen), side: { eyebrow, lines, size, photo, pos, alt } (when there is no case), shuffle, notes }
     Feedback clips start with the card title so it is not shown twice: "That's right." (best), "Not quite." (no),
     "Not the best choice." (ok). */
  const VERDICT = { best: ['ok', "That's right"], no: ['no', 'Not quite'], ok: ['no', 'Not the best choice'] };
  function decision(o) {
    const c = o.case; let step = null;
    if (c) { step = c.count; c.count++; }
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: voList(o.vo, o.opts.map(([, , k], i) => ['Feedback ' + 'ABCD'[i], k])),
      build(ctx) {
        const st = ctx.stage, W = 400;
        let left;
        if (c) left = casePanel(c, { chart: o.chart, step, line: o.line }, W);
        else if (o.side && o.side.photo) left = photoPnl(o.side.photo, o.side.pos, 0, 0, W, 720, 'l', o.side.alt);
        else left = pnl('red', 0, 0, W, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, (o.side || {}).eyebrow || 'Your decision'), dh((o.side || {}).lines || [['What would'], ['you do?', 'in1']], (o.side || {}).size || 52, 'white')), 48, 56, W - 80));
        const eye = h('p', { class: 'eyebrow red' }, o.when || 'Decision point');
        const sit = [].concat(o.text || []).map(t => h('p', { class: 'sit' }, t));
        const q = h('h2', { class: 'mcq', id: 'dq' }, o.q);
        const order = o.shuffle === false ? o.opts.map((_, i) => i) : shuffle(o.opts.map((_, i) => i));
        let tries = 0, solved = false;
        const btns = order.map((oi, k) => {
          const [txt, verdict, fb] = o.opts[oi];
          const b = h('button', { class: 'qopt', type: 'button' }, h('span', { class: 'badge', 'aria-hidden': 'true' }, 'ABCD'[k]), h('span', null, txt));
          b.addEventListener('click', () => {
            if (solved || b.classList.contains('tried')) return;
            tries++;
            const best = verdict === 'best', [kind, title] = VERDICT[verdict] || VERDICT.no;
            ctx.answer({ type: 'choice', response: txt, correct: [o.opts.find(x => x[1] === 'best')[0]], ok: best, text: o.q });
            if (c && tries === 1) c.first[step] = best;
            if (best) { solved = true; b.classList.add('right'); btns.forEach(x => { if (x !== b) { x.disabled = true; x.classList.add('dim'); } }); }
            else { b.classList.add('tried'); b.setAttribute('aria-disabled', 'true'); }
            feedback(ctx, { kind, title, vo: fb, right: true, buttons: best ? [['Continue', () => { refreshPips(); ctx.unlock(); }]] : [['Try again', () => { const f = btns.find(x => !x.classList.contains('tried')); f && f.focus(); }]] });
          });
          return b;
        });
        const box = h('div', { class: 'qopts', role: 'group', 'aria-labelledby': 'dq' }, btns);
        const flow = at(h('div', { class: 'abs dflow' }, eye, ...sit, q, box), W + 56, 44, 1280 - W - 112);
        function refreshPips() { const old = left.querySelector('.cpips'); if (old && c) old.replaceWith(pips(c.count, step, c.first)); }
        st.append(left, flow);
        ctx.lock('Choose the best action to go on.');
        ctx.timeline(o.vo, Object.assign({ pre: [[left, 0.05]], 0: [eye, ...sit.map((s, i) => [s, 0.2 + i * 0.5])], last: [q, [box, 0.5]] }, o.cues || {}));
      },
      notes: o.notes
    });
  }

  /* o: { case, id, sb, grp, menu, vo, eyebrow, lines, size, points: [[lead, sub]], at: [sentence numbers], close, notes } */
  function caseDebrief(o) {
    const c = o.case;
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage;
        const got = c ? c.first.filter(x => x === true).length : 0, played = c && c.first.filter(x => x != null).length === c.count && c.count > 0;
        const score = played ? at(h('div', { class: 'abs cscore' }, h('p', { class: 'score' }, String(got), h('small', null, ' / ' + c.count)), h('p', { class: 'lead' }, 'best choices on your first try')), 56, 372, 380) : null;
        const red = pnl('red', 0, 0, 480, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, o.eyebrow || 'Case debrief'), dh(o.lines, o.size || 54, 'white')), 56, 56, 380), score);
        const rows = o.points.map(([lead, sub], i) => krow('0' + (i + 1), lead, sub, o.points.length > 3 ? 'slim' : ''));
        const list = at(h('div', { class: 'abs' }, rows), 540, 56, 684);
        const close = o.close ? at(h('p', { class: 'abs keyline strong' }, o.close), 540, o.closeTop || 560, 684) : null;
        const aid = o.aid && M.jobaid ? at(h('a', { class: 'btn sm abs', href: M.jobaid, target: '_blank', rel: 'noopener', html: (typeof o.aid === 'string' ? o.aid : 'Open the job aid (PDF)') + ICON.arrow }), 540, o.aidTop || 600) : null;
        st.append(red, list, ...(close ? [close] : []), ...(aid ? [aid] : []));
        const cues = { pre: [[red, 0.05]] };
        rows.forEach((r, i) => { const k = o.at ? o.at[i] : i + 1; (cues[k] = cues[k] || []).push(r); });
        if (close) { const k = o.closeAt != null ? o.closeAt : 'last'; cues[k] = (cues[k] || []).concat([close]); }
        if (aid) { const k = o.aidAt != null ? o.aidAt : 'last'; cues[k] = (cues[k] || []).concat([[aid, 0.3]]); }
        ctx.timeline(o.vo, cues);
      },
      notes: o.notes
    });
  }

  /* Grade or classify: several rows, each with a set of choices (a score, a grade, a category). A wrong pick gives a
     hint and can be tried again. Next unlocks when every row is right.
     o: { case (optional) with chart, id, sb, grp, menu, vo, eyebrow, lines, size, intro, side: { photo, pos, alt, img: { src, alt, cap, credit } },
          rows: [{ label, sub, opts: [..], ans (index), why }], doneTitle, doneText, voDone, lockMsg, notes } */
  function gradeCheck(o) {
    const c = o.case;
    add({
      id: o.id, sb: o.sb, grp: o.grp, menu: o.menu, title: o.title, vo: voList(o.vo, [['When complete', o.voDone]]),
      build(ctx) {
        const st = ctx.stage, W = c || o.side ? 400 : 0;
        let left = null;
        if (c) left = casePanel(c, { chart: o.chart, line: o.line, caseLabel: o.caseLabel }, W);
        else if (o.side && o.side.photo) left = photoPnl(o.side.photo, o.side.pos, 0, 0, W, 720, 'l', o.side.alt);
        else if (o.side && o.side.img) left = pnl('gray', 0, 0, W, 720, 'l', at(h('div', { class: 'abs' }, fig(Object.assign({ w: 320, h: 300 }, o.side.img))), 40, 56, 320));
        const x0 = W + 56, w = 1280 - x0 - 56;
        const hd = head(o.eyebrow || 'Your turn', 'red', o.lines, o.size || 44, x0, 36, w);
        const intro = o.intro ? h('p', { class: 'body gintro' }, o.intro) : null;
        const solved = new Set();
        const done = h('div', { class: 'gdone', role: 'status', hidden: true }, h('span', { class: 'chip ok', html: ICON.check + (o.doneTitle || 'All correct') }), h('span', null, o.doneText || ''));
        const rows = o.rows.map((r, ri) => {
          const res = h('span', { class: 'res', 'aria-live': 'polite' });
          const btns = r.opts.map((t, j) => {
            const b = h('button', { type: 'button', 'aria-pressed': 'false' }, t);
            b.addEventListener('click', () => {
              if (solved.has(ri)) return;
              const ok = j === r.ans;
              ctx.answer({ type: 'choice', response: t, correct: [r.opts[r.ans]], ok, text: r.label });
              btns.forEach(x => { if (x.classList.contains('wrong') && x !== b) return; x.setAttribute('aria-pressed', 'false'); });
              b.setAttribute('aria-pressed', 'true'); b.classList.add(ok ? 'right' : 'wrong');
              res.textContent = ok ? (r.right || '') : (r.why || 'Look at the findings again.');
              res.classList.toggle('ok', ok);
              if (ok) { solved.add(ri); btns.forEach(x => { if (x !== b) x.disabled = true; }); row.classList.add('solved'); }
              if (solved.size === o.rows.length) { done.hidden = false; done.classList.add('reveal'); ctx.unlock(); if (o.voDone) ctx.timeline(o.voDone, {}); }
            });
            return b;
          });
          const stack = r.stack != null ? r.stack : (o.stack != null ? o.stack : r.opts.join('').length > 34); // long options sit on their own line under the label
          const row = h('div', { class: 'grow' + (stack ? ' stack' : ''), role: 'group', 'aria-label': r.label }, h('div', null, h('b', null, r.label), r.sub ? h('span', { class: 'src' }, r.sub) : null, res), h('div', { class: 'seg' + (r.opts.some(t => String(t).length > 2) ? ' wide' : '') }, btns));
          return row;
        });
        const body = at(h('div', { class: 'abs gbody' }, intro, rows, done), x0, o.bodyTop || 150, w);
        const refB = o.ref ? at(refButton(ctx, o.ref), 1280 - 56 - (o.ref.w || 230), 34, o.ref.w || 230) : null;
        st.append(...(left ? [left] : []), hd, body, ...(refB ? [refB] : []));
        ctx.lock(o.lockMsg || 'Complete every row to go on.');
        ctx.timeline(o.vo, Object.assign({ pre: left ? [[left, 0.05]] : [], 0: [hd], last: [body] }, o.cues || {}));
      },
      notes: o.notes
    });
  }

  /* =====================================================================================================
     ASSESSMENT AND CLOSE
     ===================================================================================================== */

  /* Post-test: questions drawn by group from the bank in js/questions.js (window.POV_QUIZ). A question may carry a
     short case ("stem") shown above it. o: { id, sb, grp, menu, vo, drawnFrom, notes } */
  function postTest(o) {
    const QUIZ = window.POV_QUIZ || { groups: [], questions: [], pass: 8 };
    function drawSet() {
      const out = [];
      QUIZ.groups.forEach((g, gi) => { out.push(...shuffle(QUIZ.questions.filter(q => q.g === gi)).slice(0, g.draw).sort((a, b) => a.n - b.n)); });
      return out;
    }
    add({
      id: o.id || 'post-test', sb: o.sb, grp: o.grp, menu: o.menu || 'Post-test', vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage;
        const total = QUIZ.groups.reduce((a, g) => a + g.draw, 0), need = QUIZ.pass;
        const view = h('div', { style: { position: 'absolute', inset: '0' } });
        st.append(view);
        ctx.lock('Finish the post-test to go on.');
        let set = [], n = 0, picks = [];
        function intro(first) {
          view.innerHTML = '';
          const red = pnl('red', 0, 0, 520, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, 'Check your understanding'), dh([['Post-test']], 84, 'white')), 56, 56, 420), at(h('div', { class: 'sec-n abs', 'aria-hidden': 'true' }, String(total)), 46, 380));
          const rows = [krow('01', `${total} questions`, o.drawnFrom || 'drawn from across the module, including short patient cases.'), krow('02', 'One answer per question', 'Choose the best answer for each one.'), krow('03', `${need} correct answers to pass`, `That is ${Math.round(need / total * 100)}%.`)];
          const list = at(h('div', { class: 'abs' }, rows), 580, 96, 644);
          const go = h('button', { class: 'btn', type: 'button', html: 'Start the post-test' + ICON.arrow });
          go.addEventListener('click', start);
          const goW = at(h('div', { class: 'abs' }, go), 580, 520);
          view.append(red, list, goW);
          if (first) ctx.timeline(o.vo, { pre: [[red, 0.05]], 1: [rows[0]], 2: [rows[1]], 3: [rows[2], [goW, 1.2]] });
        }
        function start() { ctx.endLayerVO(); const a = window.POV_PLAYER && window.POV_PLAYER.active(); if (a && a.playing) a.pause(); set = drawSet(); n = 0; picks = []; question(); }
        function question() {
          view.innerHTML = '';
          const q = set[n];
          let pick = -1;
          const sub = h('button', { class: 'btn sm', type: 'button', disabled: true }, n === set.length - 1 ? 'Submit and see my result' : 'Submit answer');
          const opts = q.opts.map((t, i) => {
            const b = h('button', { class: 'qopt', type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: i ? '-1' : '0' }, h('span', { class: 'badge', 'aria-hidden': 'true' }, 'ABCD'[i]), h('span', null, t));
            const choose = () => { pick = i; opts.forEach((x, j) => { x.setAttribute('aria-checked', String(j === i)); x.tabIndex = j === i ? 0 : -1; }); sub.disabled = false; };
            b.addEventListener('click', choose);
            b.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const j = (i + d + opts.length) % opts.length; opts[j].focus(); opts[j].click(); } });
            return b;
          });
          const pp = set.map((_, i) => h('span', { class: 'pip' + (i < n ? ' on' : i === n ? ' now' : ''), 'aria-hidden': 'true' }));
          const top = at(h('div', { class: 'abs qtop' }, h('p', { class: 'eyebrow red' }, `Question ${n + 1} of ${set.length}`), h('div', null, pp)), 56, 36, 1168);
          const stem = q.stem ? h('p', { class: 'qstem' }, h('b', null, 'Case: '), q.stem) : null;
          const qt = h('h2', { class: 'qtext' + (q.stem ? ' tight' : ''), id: 'mcq' }, q.q);
          const box = h('div', { class: 'qopts' + (q.stem ? ' tight' : ''), role: 'radiogroup', 'aria-labelledby': 'mcq' }, opts);
          const flow = at(h('div', { class: 'abs qflow' }, stem, qt, box), 56, 80, 1168);
          const foot = at(h('div', { class: 'abs' }, sub), 0, 640);
          foot.style.left = 'auto'; foot.style.right = '56px';
          view.append(top, flow, foot);
          view.classList.remove('reveal'); void view.offsetWidth; view.classList.add('reveal');
          sub.addEventListener('click', () => {
            picks[n] = pick;
            ctx.answer({ type: 'choice', response: 'ABCD'[pick], correct: ['ABCD'[q.ans]], ok: pick === q.ans, text: q.q });
            n++; if (n < set.length) question(); else results();
          });
          setTimeout(() => opts[0].focus({ preventScroll: true }), 60);
        }
        function results() {
          view.innerHTML = '';
          const score = set.filter((q, i) => picks[i] === q.ans).length, pass = score >= need;
          const red = pnl(pass ? 'red' : 'gray', 0, 0, 520, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow ' + (pass ? 'white' : 'red dk') }, 'Your result'), h('p', { class: 'score' }, String(score), h('small', null, ' / ' + set.length)), h('p', { class: 'lead' }, `Pass mark: ${need} of ${set.length}`)), 56, 56, 420));
          const again = h('button', { class: 'btn' + (pass ? ' ghost' : ''), type: 'button', html: ICON.restart + (pass ? 'Take it again' : 'Try again with new questions') });
          again.addEventListener('click', start);
          let body;
          if (pass) {
            const next = h('button', { class: 'btn', type: 'button', html: 'Continue' + ICON.arrow });
            next.addEventListener('click', () => ctx.go(ctx.slide.idx + 1));
            body = h('div', { role: 'status' }, h('div', { class: 'resline' }, doneMark(), h('p', { class: 'restitle' }, o.passTitle || 'You passed')), h('p', { class: 'lead' }, `You scored ${score} out of ${set.length}. You have completed this module.`), h('div', { class: 'resbtns' }, next, again));
          } else {
            const missed = [...new Set(set.filter((q, i) => picks[i] !== q.ans).map(q => q.sb))];
            const links = missed.map(sb => { const s = S.find(x => x.sb === sb); const b = h('button', { class: 'revlink', type: 'button' }, h('span', null, s ? s.menu : sb), h('span', { class: 'go', html: 'Review' + ICON.arrow })); b.addEventListener('click', () => s && ctx.go(s.id)); return b; });
            body = h('div', { role: 'status' }, h('p', { class: 'restitle' }, 'Not yet'), h('p', { class: 'lead' }, `You scored ${score} out of ${set.length}. You need ${Math.round(need / set.length * 100)}% to pass. Review the topics below, then try again with a new set of questions.`), h('div', { class: 'revlist' }, links), h('div', { class: 'resbtns' }, again));
          }
          view.append(red, at(h('div', { class: 'abs resbody' }, body), 580, 64, 644));
          view.classList.remove('reveal'); void view.offsetWidth; view.classList.add('reveal');
          ctx.unlock();
          setTimeout(() => { const f = view.querySelector('.resbtns button'); f && f.focus({ preventScroll: true }); }, 60);
        }
        intro(true);
        /* for reviewers and testing: POV_TEST.finish(8) answers the test with that many correct; POV_TEST.show(n) shows question n of the bank */
        window.POV_TEST = {
          finish(k) { set = drawSet(); picks = set.map((q, i) => i < k ? q.ans : (q.ans + 1) % 4); n = set.length; results(); },
          show(num) { set = QUIZ.questions.filter(q => q.n === num); n = 0; picks = []; question(); },
          bank: QUIZ.questions.map(q => q.n)
        };
      },
      notes: o.notes
    });
  }

  /* o: { id, sb, grp, refs: [..], pending, notes } */
  function references(o) {
    add({
      id: o.id || 'references', sb: o.sb, grp: o.grp, menu: 'References',
      build(ctx) {
        const red = pnl('red', 0, 0, 400, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, 'Sources'), dh([['References']], 60, 'white')), 56, 56, 320));
        const list = at(h('ol', { class: 'abs reflist', tabindex: '0', 'aria-label': 'References' }, o.refs.map(r => h('li', null, r)), o.pending ? h('li', { class: 'pending' }, o.pending) : null), 456, 40, 768, 600);
        ctx.stage.append(red, list);
        ctx.timeline(null, { pre: [[red, 0.05], [list, 0.4]] });
      },
      notes: o.notes
    });
  }

  /* o: { id, sb, grp, vo, text, photo, pos, aidLabel, notes } */
  function thankYou(o) {
    add({
      id: o.id || 'thank-you', sb: o.sb, grp: o.grp, menu: 'Thank you', vo: [['Narration', o.vo]],
      build(ctx) {
        const st = ctx.stage;
        const red = pnl('red', 0, 0, 760, 720, 'l');
        const hd = head(`Module ${M.n} complete`, 'white', [['Thank you']], 96, 56, 60, 660, 'white');
        const txt = at(h('p', { class: 'lead abs', style: { color: '#fff' } }, o.text), 56, 270, 600);
        let aidW = null;
        if (M.jobaid) {
          const aid = h('a', { class: 'btn on-red', href: M.jobaid, target: '_blank', rel: 'noopener', html: (o.aidLabel || 'Open the job aid (PDF)') + ICON.arrow });
          aidW = at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white', style: { marginBottom: '14px' } }, 'Take this with you'), aid), 56, 468);
        }
        const pic = photoPnl(o.photo, o.pos, 760, 0, 520, 380, 'r');
        const again = h('button', { class: 'btn ghost', type: 'button', html: ICON.restart + 'Replay the module' });
        again.addEventListener('click', () => ctx.go(0));
        const doneBox = at(h('div', { class: 'abs', role: 'status' }, h('div', { style: { display: 'flex', alignItems: 'center', gap: '18px', marginBottom: '22px' } }, doneMark(), h('p', { style: { font: '400 38px/1.05 "Johnson Display", Georgia, serif' } }, 'Module complete')), again), 808, 416, 420);
        const fp = fine('Review build of the storyboard. Content to be confirmed by J&J Medical Affairs.', 808, 606, 420);
        st.append(red, hd, txt, ...(aidW ? [aidW] : []), pic, doneBox, fp);
        ctx.timeline(o.vo, { pre: [[red, 0.05], [pic, 0.3], [fp, 0.6]], 0: [hd], 1: [txt], last: (aidW ? [aidW] : []).concat([doneBox]) });
      },
      notes: o.notes
    });
  }

  window.E = { h, ICON, S, G, M, reduced, IMG, at, pnl, photoPnl, dh, head, doneMark, svg, fine, krow, ckrow, fig, pips, shuffle, isolate, feedback, layer, refButton, videoLayer, tuneVideo, EDU, countUp, add,
    divider, objectives, predict, explore, hotspots, stepper, sortActivity, sequence, newCase, casePanel, caseIntro, decision, caseDebrief, gradeCheck, postTest, references, thankYou };
})();
