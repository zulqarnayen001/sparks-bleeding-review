/* Module 2, Bleeding Management: screens 2.1 to 2.15 (introduction, Patient Blood Management, how the body stops
   bleeding). Shared drawing helpers for all three slide files are set up here, on window.M2. */
(function () {
  'use strict';
  const E = window.E, { h, ICON, at, pnl, photoPnl, head, dh, fine, krow, ckrow, svg, countUp, add, G, S } = E;

  /* ---------- shared helpers ---------- */
  /* extend the screen just added by a builder: fn(ctx, run) creates its own objects, queues their cues with
     ctx.cue(...), calls run() (the builder), then appends them. Cues queued before run() join the builder's
     timeline; afterwards the queue is cleared so feedback and layer clips do not replay them. */
  function ext(fn) {
    const s = S[S.length - 1], b = s.build;
    s.build = (ctx) => fn(ctx, () => { b(ctx); ctx.pending = {}; });
  }
  /* icons in place of the outlined letter on explore tiles, and in the side of the layer each tile opens.
     icons: [svg markup per tile]; figs: { word: { svg, alt } } for a drawing in the layer (instead of a picture file) */
  function tileArt(ctx, icons, figs) {
    const tiles = [...ctx.stage.querySelectorAll('.tile')];
    tiles.forEach((t, i) => { const b = t.querySelector('.big'); if (icons[i]) { b.innerHTML = icons[i]; b.classList.add('icon'); } });
    const words = tiles.map(t => t.querySelector('.word').textContent);
    const mo = new MutationObserver(() => {
      const p = ctx.stage.querySelector('.lay-panel:not(.m2done)');
      if (!p) return;
      p.classList.add('m2done');
      const i = words.indexOf(p.getAttribute('aria-label'));
      const side = p.querySelector('.side .big');
      if (side && icons[i]) { side.innerHTML = icons[i]; side.classList.add('icon'); }
      const f = figs && figs[words[i]];
      if (f) {
        const body = p.querySelector('.body');
        body.classList.remove('noimg');
        const fg = h('figure', { class: 'fig', style: { margin: '0' } }, h('div', { class: 'frame svgfig', role: 'img', 'aria-label': f.alt, html: f.svg }), f.cap ? h('figcaption', { class: 'cap' }, f.cap) : null);
        body.insertBefore(fg, body.querySelector('.foot'));
      }
    });
    mo.observe(ctx.stage, { childList: true });
  }

  /* the hemostatic cascade as four boxes and arrows (not anatomy). o: { cur, visited: Set, lit: [..], seal } */
  const STEPS = ['Vessel spasm', 'Platelet plug', 'Fibrin clot', 'Clot breakdown'];
  function cascade(o) {
    const W = 240, H = 120, B = [[16, 24], [304, 24], [304, 186], [16, 186]];
    const lit = o.lit || [], vis = o.visited || new Set();
    const state = (i) => i === o.cur || lit.includes(i) ? 'on' : vis.has(i) ? 'seen' : 'off';
    const arrow = (d, on) => `<path d="${d}" class="arr${on ? ' on' : ''}" marker-end="url(#ah${on ? 'r' : ''})"/>`;
    let s = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#564C47"/></marker>
      <marker id="ahr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#EB1700"/></marker></defs>`;
    s += arrow('M258 84 H300', o.cur === 1) + arrow('M424 146 V182', o.cur === 2) + arrow('M302 246 H262', o.cur === 3);
    B.forEach(([x, y], i) => {
      const st = state(i);
      s += `<g class="cbox ${st}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4"/>
        <text class="cn" x="${x + 20}" y="${y + 34}">0${i + 1}</text>
        <text class="cl" x="${x + 20}" y="${y + (i === 2 ? 62 : 72)}">${STEPS[i]}</text>`;
      if (i === 2) s += `<text class="cs" x="${x + 20}" y="${y + 88}">Clotting factors → thrombin</text><text class="cs" x="${x + 20}" y="${y + 109}">Fibrinogen → fibrin</text>`;
      if (st === 'seen') s += `<path class="tick" d="M${x + W - 40} ${y + 26} l7 7 l14 -14"/>`;
      s += '</g>';
    });
    return s;
  }
  /* the same flow, small: four boxes in a row for the top corner of a screen. lit: [indexes] */
  function strip(lit) {
    const L = [['Vessel', 'spasm'], ['Platelet', 'plug'], ['Fibrin', 'clot'], ['Clot', 'breakdown']];
    let s = '';
    L.forEach(([a, b], i) => {
      const x = i * 120, on = lit.includes(i);
      s += `<g class="sbox${on ? ' on' : ''}"><rect x="${x}" y="2" width="104" height="60" rx="3"/><text x="${x + 52}" y="27" text-anchor="middle">${a}</text><text x="${x + 52}" y="48" text-anchor="middle">${b}</text></g>`;
      if (i < 3) s += `<path class="sarr" d="M${x + 106} 32 H${x + 118}"/>`;
    });
    return s;
  }
  window.M2 = { ext, tileArt, cascade, strip, STEPS };

  /* =============================== A. Introduction =============================== */

  /* 2.1 welcome */
  add({
    id: 'welcome', sb: '2.1', grp: G.intro, menu: 'Welcome', title: 'Bleeding Management', vo: [['Narration', 'welcome']],
    build(ctx) {
      const st = ctx.stage;
      const p1 = pnl('red', 0, 0, 620, 340, 'l',
        at(h('p', { class: 'eyebrow white abs' }, 'S.P.A.R.K.S. · Module 2'), 56, 52, 540),
        at(h('div', { class: 't-word abs', 'aria-hidden': 'true', style: { fontSize: '104px' } }, 'Bleeding'), 50, 168));
      const p2 = photoPnl('or-team', '50% 35%', 620, 0, 660, 460, 'r', 'An operating room team at work, seen from the side');
      const p3 = pnl('red', 500, 460, 780, 170, 'b',
        at(h('div', { class: 'abs', 'aria-hidden': 'true', style: { font: '400 72px/1 "Johnson Display", Georgia, serif', letterSpacing: '-.01em', whiteSpace: 'nowrap' } }, 'management'), 52, 30),
        at(h('p', { class: 'fine white abs' }, 'Review build of the storyboard. Content to be confirmed by J&J Medical Affairs.'), 54, 120, 690));
      const h1 = h('h1', { class: 'pl-sr' }, 'Bleeding Management');
      const lead = at(h('p', { class: 'lead abs' }, 'Patient Blood Management and the OR nurse'), 56, 376, 410);
      const go = h('button', { class: 'btn', type: 'button', html: 'Begin' + ICON.arrow });
      go.addEventListener('click', () => ctx.go(1));
      const goWrap = at(h('div', { class: 'abs' }, go), 56, 500);
      const logo = at(h('img', { class: 'abs', src: 'assets/img/jnj-medtech-red.png', alt: 'Johnson & Johnson MedTech', style: { height: '38px' } }), 56, 604);
      st.append(h1, p1, p2, p3, lead, goWrap, logo);
      ctx.timeline('welcome', { pre: [[p1, 0.05], [p2, 0.3], [p3, 0.6], [logo, 0.9]], 1: [lead], 2: [goWrap] });
    }
  });

  /* 2.2 a first question about blood loss */
  E.predict({
    id: 'first-q', sb: '2.2', grp: G.intro, menu: 'A first question about blood loss', vo: 'first-q', voReveal: 'first-q-r',
    eyebrow: 'Before you start', lines: [['John, 67']], size: 56,
    q: '60 experienced OR staff estimated known amounts of blood by eye. How many were more than 25% off at least once?',
    opts: ['About 20%', 'About 50%', 'About 75%', 'About 95%'], ans: 3,
    big: { to: 95, suf: '%', label: 'were more than 25% off at least once, whatever their role or years of experience.' },
    source: 'Rothermel and Lipman, Surgery, 2016.'
  });
  ext((ctx, run) => {
    const pic = photoPnl('circ-nurse', '42% 40%', 0, 0, 480, 220, 't', 'A circulating nurse watching the team from the side of the operating room');
    const sub = at(h('p', { class: 'abs m2-sub white' }, 'Open bowel surgery. One hour into the operation.'), 56, 352, 368);
    const obs = ['The used sponges are heavier than before', 'The suction canister is filling', 'No blood loss figure has been reported'].map(t => h('li', null, t));
    const list = at(h('ul', { class: 'abs m2-obs white' }, obs), 56, 438, 368);
    ctx.cue('pre', [pic, 0.25]); ctx.cue(0, [sub, 0.8]); ctx.cue(2, [list, 0.1]);
    ctx.cue(2, [obs[0], 2.2], [obs[1], 4.8], [obs[2], 7.1]);
    /* the study, as the narration describes it; it gives way to the answer */
    const study = at(h('div', { class: 'abs m2-study' }, h('p', { class: 'eyebrow red dk' }, 'The study'), h('p', null, 'Published in the journal Surgery in 2016. Each estimate by eye was compared with the known amount of blood.')), 540, 500, 684);
    ctx.cue(4, [study, 1.0]);
    run();
    ctx.stage.append(study);
    ctx.stage.querySelector('.qopts').addEventListener('click', (e) => { if (e.target.closest('.qopt')) study.remove(); });
    const red = ctx.stage.querySelector('.pnl.red');
    red.querySelector('.abs').style.top = '248px';
    red.querySelector('.bigq').style.display = 'none';
    ctx.stage.append(pic, sub, list);
  });

  /* 2.3 learning objectives */
  E.objectives({
    sb: '2.3', grp: G.intro, vo: 'objectives', lead: 'By the end of this module you will be able to:', at: [0, 1, 2, 2],
    items: ['Explain how the body stops bleeding, and what can disturb it', 'Recognize the kind of bleeding, and anticipate the method of hemostasis the surgeon will need', 'Prepare and handle topical hemostatic agents safely', 'Carry out the nurse’s part of Patient Blood Management, especially in the OR']
  });

  /* =============================== B. Patient Blood Management =============================== */

  E.divider({
    id: 'sec-1', sb: '2.4', grp: G.pbm, menu: 'Section 1: Patient Blood Management', vo: 'sec-1', n: '01', eyebrow: 'Section 1',
    lines: [['Patient Blood'], ['Management', 'in1']], size: 64, photo: 'or-nurse', pos: '50% 30%',
    items: ['Benefits of careful hemostasis', 'Anemia before surgery', 'The three pillars', 'Patient case: Ruth, the day before surgery']
  });

  /* 2.5 benefits of careful hemostasis: a flow from the five benefits to the three outcomes */
  const BENEFITS = ['Improves visualization of the surgical field', 'Decreases operating time', 'Minimizes blood loss', 'Reduces the need for transfusion', 'Fewer hematomas, which can interfere with wound healing'];
  const OUTCOMES = ['Fewer severe adverse events', 'Shorter hospital stay', 'Lower mortality'];
  add({
    id: 'why-hemostasis', sb: '2.5', grp: G.pbm, menu: 'Benefits of careful hemostasis', vo: [['Narration', 'why-hemostasis']],
    build(ctx) {
      const st = ctx.stage;
      const pic = pnl('photo', 0, 0, 330, 520, 'l', h('div', { class: 'photo', role: 'img', 'aria-label': 'Portrait of Dr. William S. Halsted', style: { backgroundImage: E.IMG('halsted'), backgroundPosition: '50% 20%' } }));
      const name = pnl('red', 0, 520, 330, 200, 'b', at(h('p', { style: { font: '400 30px/1.12 "Johnson Display", Georgia, serif' } }, 'William S. Halsted, M.D.'), 32, 28, 270));
      const hd = head('Patient Blood Management', 'red', [['Careful hemostasis']], 50, 386, 40, 838);
      const lead = at(h('p', { class: 'body abs' }, 'One of Dr. Halsted’s seven principles of tissue handling'), 386, 142, 838);
      const rows = BENEFITS.map(t => h('div', { class: 'm2-bbox' }, h('span', { class: 'ck', 'aria-hidden': 'true', html: ICON.check }), h('p', null, t)));
      const list = at(h('div', { class: 'abs m2-bflow' }, rows), 386, 206, 470);
      const brk = at(svg('0 0 60 384', '<path d="M2 2 H22 V382 H2"/><path d="M22 192 H52 M42 180 L54 192 L42 204"/>', 'm2-brk'), 866, 206, 60, 384);
      const outs = OUTCOMES.map(t => h('div', { class: 'orow' }, h('span', { class: 'dn', 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="M12 4 V19 M5 12 L12 19 L19 12"/></svg>' }), h('p', null, t)));
      const out = pnl('red', 936, 206, 288, 384, 'r', at(h('div', { class: 'm2-outs' }, h('p', { class: 'eyebrow white' }, 'Together'), outs), 26, 26, 236));
      st.append(pic, name, hd, lead, list, brk, out);
      ctx.timeline('why-hemostasis', {
        pre: [[pic, 0.1], [name, 0.4]], 0: [hd], 1: [[lead, 0.3]],
        2: [[list, 0], [rows[0], 3.3], [rows[1], 6.5], [rows[2], 9.1], [rows[3], 11.6]], 3: [[rows[4], 1.9]],
        4: [[brk, 0], [out, 0.5], [outs[0], 2.7], [outs[1], 4.5], [outs[2], 6.6]]
      });
    }
  });

  /* 2.6 anemia before surgery */
  E.predict({
    id: 'anemia-q', sb: '2.6', grp: G.pbm, menu: 'Anemia before surgery', vo: 'anemia-q', voReveal: 'anemia-r',
    lines: [['Anemia before'], ['surgery', 'in1']], size: 54,
    q: 'Out of 100 patients coming for major surgery, how many are already anemic?',
    opts: ['About 5', 'About 15', 'About 30', 'About 50'], ans: 2,
    big: { to: 30, suf: '%', label: 'had anemia before major non-cardiac surgery.' },
    reveal: 'They had more complications and a higher risk of death in the 30 days after surgery.',
    source: 'Musallam et al., The Lancet, 2011.'
  });
  ext((ctx, run) => {
    const def = at(h('p', { class: 'abs body m2-def' }, h('b', null, 'Anemia: '), 'too little hemoglobin, the protein that carries oxygen'), 56, 250, 368);
    ctx.cue(1, [def, 0.2]);
    run();
    ctx.stage.append(def);
  });

  /* 2.7 the three pillars */
  E.explore({
    id: 'pbm', sb: '2.7', grp: G.pbm, menu: 'Patient Blood Management: the three pillars', vo: 'pbm', eyebrow: 'The three pillars',
    lines: [['Patient Blood Management (PBM)']], size: 44,
    intro: 'A patient-centered, systematic, evidence-based approach to improve patient outcomes by managing and preserving the patient’s own blood',
    lockMsg: 'Open all three pillars to go on.',
    items: [
      { big: '1', word: 'Find and treat anemia', hint: 'Select this pillar', vo: 'pbm-1', sections: [['What it means', ['Anemia and iron deficiency treated before planned surgery']], ['Your part', ['Recent hemoglobin in the chart; a low result reported early']]] },
      { big: '2', word: 'Minimize blood loss', hint: 'Select this pillar', vo: 'pbm-2', sections: [['What it means', ['Hemostasis, warming, measured blood loss, cell salvage, tranexamic acid, fewer blood samples']], ['Your part', ['Most of this pillar happens in the OR']]] },
      { big: '3', word: 'Help the patient tolerate anemia', hint: 'Select this pillar', vo: 'pbm-3', sections: [['What it means', ['Oxygen delivery supported, cause treated, transfusion decided patient by patient']], ['Your part', ['Observe, report signs of bleeding, transfusion checks']]] }
    ]
  });
  ext((ctx, run) => {
    const roof = at(svg('0 0 1168 34', '<path class="roof" d="M4 32 L584 3 L1164 32 Z"/>', 'm2-roof'), 56, 208, 1168);
    const base = at(h('div', { class: 'abs m2-base', 'aria-hidden': 'true' }), 56, 586, 1168, 10);
    /* the outline of each pillar arrives when the narration names what it does; the tiles then take their places */
    const ghosts = [0, 1, 2].map(i => at(h('div', { class: 'abs m2-ghost', 'aria-hidden': 'true' }, h('span', null, String(i + 1))), 56 + i * 397, 244, 373, 338));
    ctx.cue(1, [ghosts[0], 1.2], [ghosts[1], 3.0], [ghosts[2], 4.6]);
    ctx.cue(2, [roof, 0.3], [base, 0.3]);
    run();
    const st = ctx.stage;
    st.prepend(...ghosts);
    const intro = st.querySelector('p.abs.body'); intro.style.width = '1168px'; intro.style.top = '132px';
    st.querySelectorAll('.tile').forEach((t) => { t.style.top = '244px'; t.style.height = '338px'; });
    const t2 = st.querySelectorAll('.tile')[1];
    t2.append(h('span', { class: 'chip m2-or' }, 'OR'));
    st.append(roof, base);
  });

  /* 2.8 what PBM programs have shown */
  add({
    id: 'pbm-evidence', sb: '2.8', grp: G.pbm, menu: 'What PBM programs have shown', vo: [['Narration', 'pbm-evidence']],
    build(ctx) {
      const st = ctx.stage;
      const hd = head('What PBM programs have shown', 'red', [['Hospitals that'], ['brought in all', 'in1'], ['three pillars']], 50, 56, 52, 540);
      const sub = at(h('p', { class: 'abs lead' }, '17 studies, 235,779 surgical patients'), 56, 266, 520);
      const gray = pnl('gray', 0, 400, 600, 320, 'b',
        at(h('p', { class: 'keyline strong' }, 'A transfusion can save a life. It also carries risks.'), 56, 44, 490),
        at(h('p', { class: 'fine' }, 'Althoff et al., Annals of Surgery, 2019.'), 56, 206, 490));
      const red = pnl('red', 640, 0, 640, 720, 'r');
      const row = (to, label) => h('div', { class: 'bigrow dim' }, h('div', { class: 'n', 'data-to': to, 'data-suf': '%' }, to + '%'), h('div', { class: 'l' }, label));
      const r1 = row(39, 'fewer patients transfused'), r2 = row(20, 'fewer complications'), r3 = row(11, 'lower mortality');
      const r4 = h('div', { class: 'bigrow dim' }, h('div', { class: 'n m2-arrow', html: '<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M10 45 H100 M76 18 L104 45 L76 72" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="rotate(90 57 45)"/></svg>' }), h('div', { class: 'l' }, 'Shorter hospital stay'));
      const list = at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, 'After the programs started'), r1, r2, r3, r4), 696, 64, 528);
      st.append(hd, sub, gray, red, list);
      const cu = (el) => () => { el.classList.remove('dim'); countUp(el); };
      ctx.timeline('pbm-evidence', {
        pre: [[red, 0.1]], 0: [hd, [sub, 3.9], [list, 6.0]], 1: [[cu(r1), 1.9]],
        2: [[cu(r2), 1.2], [cu(r3), 3.5], [() => r4.classList.remove('dim'), 5.3]], 3: [gray]
      });
    }
  });

  /* 2.9 which pillar is it? */
  E.sortActivity({
    id: 'pbm-sort', sb: '2.9', grp: G.pbm, menu: 'Which pillar is it?', vo: 'pbm-sort', eyebrow: 'Which pillar is it?',
    lines: [['Sort each action into its pillar']], size: 46,
    cols: ['Find and treat anemia', 'Minimize blood loss', 'Help the patient tolerate anemia'], noun: 'action',
    items: [
      ['Check that a recent hemoglobin result is in the chart', 0, 'Finding anemia early gives time to treat it before surgery.'],
      ['Give iron treatment as prescribed before surgery', 0, 'Treating iron deficiency builds up the patient’s own red cells.'],
      ['Report a low hemoglobin before the day of surgery', 0, 'The team can still decide to treat first.'],
      ['Warm the patient before and during surgery', 1, 'A cold patient clots less well and bleeds more.'],
      ['Weigh the used sponges and report the blood loss', 1, 'A measured loss tells the team when to act; an estimate by eye is often wrong by more than 25%.'],
      ['Set up cell salvage when it is ordered', 1, 'The patient’s own red cells are collected, washed and returned.'],
      ['Give oxygen as ordered when the hemoglobin is low', 2, 'It supports oxygen delivery while the cause is treated.'],
      ['Reassess the patient after each unit of red cells', 2, 'One unit, then reassess, avoids giving more blood than the patient needs.'],
      ['Report dizziness, breathlessness or a fast pulse in an anemic patient', 2, 'These signs show how well the patient is tolerating the low hemoglobin.']
    ],
    doneTitle: 'All nine actions sorted', doneText: 'Most of the second pillar happens in the OR.'
  });

  /* 2.10 and 2.11 Ruth (the ids and clip keys keep the first draft's name, mary) */
  const mary = E.newCase({
    key: 'mary', name: 'Ruth', age: 68, line: 'Planned hip replacement tomorrow',
    facts: [['Surgery', 'Total hip replacement, first on the list'], ['History', 'Osteoarthritis; says she has felt tired for months'], ['Hemoglobin', '10.4 g/dL, taken 3 weeks ago'], ['Since then', 'No repeat test, no treatment recorded']]
  });
  E.caseIntro({
    case: mary, id: 'mary-intro', sb: '2.10', grp: G.pbm, menu: 'Ruth: the day before surgery', vo: 'mary-intro', eyebrow: 'Patient case: Ruth',
    photo: 'chart-review', pos: '30% 40%', alt: 'A nurse reading a patient chart at the nurses’ station',
    lines: [['Ruth, 68']], text: 'Planned hip replacement tomorrow.', textTop: 176, chartTop: 250
  });
  ext((ctx, run) => {
    const role = at(h('p', { class: 'abs keyline strong' }, 'You are the OR nurse preparing tomorrow’s list.'), 526, 540, 698);
    ctx.cue(1, [role, 0.2]);
    ctx.cue(2, [() => { const r = ctx.stage.querySelectorAll('.cchart .crow')[2]; if (r) r.classList.add('new'); }, 4.2]); // the hemoglobin line, when it is named
    run();
    ctx.stage.append(role);
  });

  E.decision({
    case: mary, id: 'mary-d', sb: '2.11', grp: G.pbm, menu: 'Ruth: your decision', vo: 'mary-d', when: 'The day before surgery · 15:30 · OR office',
    text: 'Ruth, 68. Hip replacement tomorrow at 08:00. Hemoglobin 10.4 g/dL three weeks ago. No repeat test and no treatment recorded.',
    chart: [['Hemoglobin', '10.4 g/dL, 3 weeks ago', true], ['Treatment', 'None recorded', true], ['Surgery', 'Elective, tomorrow 08:00']],
    q: 'What do you do?',
    opts: [['Tell the surgeon and the anesthesia provider today.', 'best', 'mary-a'], ['Raise it at the time-out tomorrow morning.', 'ok', 'mary-b'], ['Ask the ward to have two units of blood ready.', 'no', 'mary-c']]
  });

  /* =============================== C. How the body stops bleeding =============================== */

  E.divider({
    id: 'sec-2', sb: '2.12', grp: G.body, menu: 'Section 2: How the body stops bleeding', vo: 'sec-2', n: '02', eyebrow: 'Section 2',
    lines: [['How the body'], ['stops bleeding', 'in1']], size: 62, photo: 'or-team', pos: '60% 40%',
    items: ['The hemostatic cascade, step by step', 'Factors contributing to surgical bleeding', 'Sorting factors by the step they disturb']
  });

  /* 2.13 the hemostatic cascade */
  let seenC = new Set();
  E.stepper({
    id: 'cascade', sb: '2.13', grp: G.body, menu: 'The hemostatic cascade', vo: 'cascade', eyebrow: 'Select each of the four steps',
    lines: [['The hemostatic cascade']], size: 50, trackLabel: 'The four steps', lockMsg: 'Visit all four steps to go on.',
    stops: [
      { label: 'Vessel spasm', title: 'Vessel spasm', body: 'The injured vessel narrows (vasoconstriction). Less blood reaches the injury.', vo: 'cascade-1' },
      { label: 'Platelet plug', title: 'Platelet plug', body: 'Platelets stick to the exposed collagen, become activated and clump into a loose plug.', vo: 'cascade-2' },
      { label: 'Fibrin clot', title: 'Fibrin clot (coagulation)', body: 'Clotting factors activate one another and produce thrombin. Thrombin turns fibrinogen into fibrin. The fibrin mesh holds the plug.', vo: 'cascade-3' },
      { label: 'Clot breakdown', title: 'Clot breakdown (fibrinolysis)', body: 'After healing, plasmin dissolves the fibrin clot.', vo: 'cascade-4' }
    ],
    art(i, box) {
      box.append(svg('0 0 560 330', cascade({ cur: i, visited: seenC }), 'm2-casc', `The hemostatic cascade in four steps: vessel spasm, platelet plug, fibrin clot and clot breakdown. Step ${i + 1}, ${STEPS[i].toLowerCase()}, is lit.`));
      seenC.add(i);
    }
  });
  ext((ctx, run) => { seenC = new Set(); run(); });

  /* 2.14 factors contributing to surgical bleeding: two lists, the examples marked as they are said, then the
     medications placed on the cascade (which prepares the sorting on 2.15) */
  const PROC = ['Type of procedure', 'Patient position', 'Surgical incisions, exposed bone', 'Large surfaces of bleeding', 'Tissues that cannot be sutured', 'Adhesions stripped during surgery'];
  const PAT = ['Platelet dysfunction or deficiency', 'Coagulation factor deficiencies', 'Medications, such as anticoagulants and antiplatelet drugs', 'Comorbidities, such as kidney or liver disease', 'Nutritional status', 'Fibrinolytic activity'];
  function medStrip() {
    let s2 = '';
    STEPS.forEach((t, i) => {
      const x = i * 216;
      s2 += `<g class="sbox b${i}"><rect x="${x + 1}" y="2" width="174" height="54" rx="3"/><text x="${x + 88}" y="36" text-anchor="middle">${t}</text></g>`;
      if (i < 3) s2 += `<path class="sarr" d="M${x + 182} 29 H${x + 208} M${x + 200} 22 L${x + 209} 29 L${x + 200} 36"/>`;
    });
    s2 += '<g class="lab l1"><path d="M304 60 V76"/><text x="304" y="98" text-anchor="middle">Antiplatelet drugs</text></g>';
    s2 += '<g class="lab l2"><path d="M520 60 V76"/><text x="520" y="98" text-anchor="middle">Anticoagulants</text></g>';
    return s2;
  }
  add({
    id: 'factors', sb: '2.14', grp: G.body, menu: 'Factors contributing to surgical bleeding', vo: [['Narration', 'factors']],
    build(ctx) {
      const st = ctx.stage;
      const hd = head('How the body stops bleeding', 'red', [['Factors contributing to surgical bleeding']], 44, 56, 34, 1168);
      const col = (title, items) => h('div', null, h('p', { class: 'colhd' }, title), h('ul', { class: 'm2-frows' }, items.map(t => h('li', null, t))));
      const left = pnl('gray', 0, 138, 580, 384, 'l');
      const right = pnl('red', 580, 138, 700, 384, 'r');
      const lc = at(col('Procedural factors', PROC), 56, 162, 468), rc = at(col('Patient factors', PAT), 636, 162, 588);
      lc.classList.add('abs'); rc.classList.add('abs', 'white');
      const ll = [...lc.querySelectorAll('li')], rl = [...rc.querySelectorAll('li')];
      const lab = at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow red dk' }, 'Medications'), h('p', { class: 'm2-sm' }, 'Where they act on the cascade')), 56, 548, 320);
      const strip = at(svg('0 0 824 104', medStrip(), 'm2-meds', 'The four steps of the cascade. Antiplatelet drugs act at the platelet plug. Anticoagulants act at the fibrin clot.'), 400, 540, 824);
      st.append(hd, left, right, lc, rc, lab, strip);
      const hl = (els, on) => () => els.forEach(e => e.classList.toggle('hl', on));
      const mark = (sel) => () => strip.querySelectorAll(sel).forEach(e => e.classList.add('on'));
      ctx.timeline('factors', {
        0: [hd], 1: [left, [lc, 0.2], ...ll.map((e, i) => [e, 0.5 + i * 0.5]), [hl([ll[0]], true), 3.9]],
        2: [[hl([ll[0]], false), 1.6], [hl([ll[2]], true), 2.0]],
        3: [right, [rc, 0.2], ...rl.map((e, i) => [e, 0.5 + i * 0.4])],
        4: [[hl([rl[0], rl[3]], true), 1.9]],
        5: [[hl([rl[0], rl[3]], false), 0], [hl([rl[2]], true), 0.1], [lab, 0.6], [strip, 0.9]],
        6: [[mark('.b2, .l2'), 0.2], [mark('.b1, .l1'), 2.9]]
      });
    }
  });

  /* 2.15 which step does it disturb? */
  E.sortActivity({
    id: 'disturb', sb: '2.15', grp: G.body, menu: 'Which step does it disturb?', vo: 'disturb', eyebrow: 'Sort each factor by the step it mainly disturbs',
    lines: [['Platelet plug or fibrin clot?']], size: 44, cols: ['The platelet plug', 'The fibrin clot (coagulation)'], noun: 'factor',
    items: [
      ['Aspirin', 0, 'Aspirin makes platelets less able to clump together.'],
      ['Clopidogrel', 0, 'Clopidogrel is an antiplatelet drug; it blocks platelet activation.'],
      ['A low platelet count', 0, 'There are too few platelets to build the plug.'],
      ['Chronic kidney disease', 0, 'Chronic kidney disease can make platelets work poorly.'],
      ['Warfarin', 1, 'Warfarin lowers the clotting factors that depend on vitamin K.'],
      ['Heparin', 1, 'Heparin blocks thrombin and other clotting factors.'],
      ['Hemophilia', 1, 'In hemophilia, a clotting factor is missing or low.'],
      ['Rivaroxaban or apixaban', 1, 'These are direct oral anticoagulants; they block a clotting factor.']
    ],
    doneTitle: 'All eight factors sorted', doneText: 'Antiplatelet drugs, a low platelet count and kidney disease weaken the plug; anticoagulants and hemophilia weaken the clot.'
  });
  ext((ctx, run) => {
    const s = at(svg('0 0 464 64', strip([1, 2]), 'm2-strip', 'The four steps of the cascade, with the platelet plug and the fibrin clot lit'), 760, 40, 464);
    ctx.cue(0, [s, 1.0]);
    run();
    ctx.stage.append(s);
  });
})();
