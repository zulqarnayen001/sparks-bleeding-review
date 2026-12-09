/* Module 2, Bleeding Management: screens 2.16 to 2.29 (kinds of bleeding and methods, best nursing practices). */
(function () {
  'use strict';
  const E = window.E, { h, ICON, at, pnl, photoPnl, head, fine, krow, ckrow, svg, countUp, add, G } = E;
  const { ext, tileArt } = window.M2;

  /* ---------- icons (our own drawings; nothing anatomical) ---------- */
  const I = (inner) => `<svg viewBox="0 0 210 150" class="ico" aria-hidden="true">${inner}</svg>`;
  const drop = (cx, cy, r) => `<path d="M${cx} ${cy - r * 1.7} C ${cx + r * 0.9} ${cy - r * 0.6}, ${cx + r} ${cy - r * 0.2}, ${cx + r} ${cy + r * 0.25} A ${r} ${r} 0 0 1 ${cx - r} ${cy + r * 0.25} C ${cx - r} ${cy - r * 0.2}, ${cx - r * 0.9} ${cy - r * 0.6}, ${cx} ${cy - r * 1.7} Z"/>`;
  const dots = (pts, r) => pts.map(([x, y]) => `<circle class="fl" cx="${x}" cy="${y}" r="${r}"/>`).join('');
  const ICONS = {
    arterial: I('<polyline points="0,96 46,96 64,96 80,18 100,134 116,96 150,96 164,96 180,18 198,134 210,110"/>'),
    venous: I('<path d="M0 78 C 40 64, 70 92, 105 78 S 170 64, 210 78" style="stroke-width:26"/>'),
    capillary: I('<path d="M6 128 H204" class="thin"/>' + dots([[40, 112], [88, 104], [132, 114], [172, 106], [64, 86], [150, 88]], 7)),
    coag: I(dots([[18, 20], [70, 14], [124, 26], [182, 16], [40, 62], [96, 58], [152, 66], [200, 56], [16, 104], [70, 100], [124, 110], [180, 100], [44, 140], [100, 138], [158, 142]], 7)),
    mech: I('<path d="M40 112 A 66 66 0 0 1 170 112"/><path d="M170 112 l-10 -22 M170 112 l 20 -12" class="thin"/><path d="M40 112 C 30 140, 0 120, 8 96" class="thin"/>'),
    energy: I('<path d="M0 75 C 17 15, 35 15, 52 75 S 87 135, 105 75 S 140 15, 157 75 S 192 135, 210 75"/>'),
    chem: I('<rect x="52" y="34" width="58" height="104" rx="8"/><path d="M58 34 V18 H104 V34" class="thin"/><path d="M52 84 H110" class="thin"/>' + drop(160, 104, 22)),
    passive: I('<path d="M30 40 L170 22 L190 110 L50 128 Z"/><path d="M60 64 L176 50 M66 92 L182 78 M80 34 L100 124 M126 28 L146 118" class="thin"/>'),
    active: I(drop(105, 92, 44) + '<text x="105" y="118" text-anchor="middle">T</text>'),
    flowable: I('<rect x="10" y="56" width="110" height="38" rx="4"/><path d="M0 75 H10 M120 66 H150 V84 H120 M150 75 H168 C 190 75, 196 92, 204 112" /><path d="M36 56 V94 M62 56 V94 M88 56 V94" class="thin"/>'),
    sealant: I('<path d="M10 30 C 70 30, 90 75, 120 75 M10 120 C 70 120, 90 75, 120 75 H204"/>'),
    salvage: I('<path d="M60 40 A 52 52 0 1 0 150 40"/><path d="M150 40 l-6 -26 M150 40 l -26 4"/>' + drop(105, 82, 18)),
    vial: I('<rect x="76" y="36" width="58" height="104" rx="8"/><path d="M82 36 V18 H128 V36" class="thin"/><path d="M76 84 H134" class="thin"/>'),
    bag: I('<path d="M60 22 H150 V104 C 150 124, 130 134, 105 134 C 80 134, 60 124, 60 104 Z"/><path d="M105 134 V150 M80 46 H130 M80 68 H118" class="thin"/>')
  };

  /* a small cascade for the layers of 2.20: lit steps in red; seal adds the synthetic seal beside the flow */
  function cascadeMini(lit, seal) {
    const L = [['Vessel', 'spasm'], ['Platelet', 'plug'], ['Fibrin', 'clot'], ['Clot', 'breakdown']];
    const B = [[16, 14], [204, 14], [204, 134], [16, 134]], W = 164, H = 86;
    let s = `<svg viewBox="0 0 384 288" class="m2-casc"><defs><marker id="mh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#564C47"/></marker></defs>`;
    s += '<path class="arr" d="M182 57 H200" marker-end="url(#mh)"/><path class="arr" d="M286 102 V130" marker-end="url(#mh)"/><path class="arr" d="M202 177 H184" marker-end="url(#mh)"/>';
    B.forEach(([x, y], i) => {
      s += `<g class="cbox ${lit.includes(i) ? 'on' : 'seen'}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4"/><text class="cn" x="${x + 14}" y="${y + 26}">0${i + 1}</text><text class="cl" x="${x + 14}" y="${y + 52}">${L[i][0]}</text><text class="cl" x="${x + 14}" y="${y + 75}">${L[i][1]}</text></g>`;
    });
    if (seal) s += '<g class="seal"><text x="16" y="250">Synthetic sealant: a mechanical seal</text><rect x="16" y="260" width="352" height="12" rx="2"/></g>';
    return s + '</svg>';
  }

  /* =============================== D. Kinds of bleeding and methods =============================== */

  E.divider({
    id: 'sec-3', sb: '2.16', grp: G.methods, menu: 'Section 3: Kinds of bleeding and methods of hemostasis', vo: 'sec-3', n: '03', eyebrow: 'Section 3',
    lines: [['Kinds of bleeding'], ['and methods of', 'in1'], ['hemostasis']], size: 56, photo: 'circ-nurse', pos: '62% 40%',
    items: ['Kinds of surgical bleeding', 'Mechanical, energy-based and chemical methods', 'Topical hemostatic agents by class', 'What to have ready']
  });

  /* 2.17 kinds of surgical bleeding */
  E.explore({
    id: 'bleed-types', sb: '2.17', grp: G.methods, menu: 'Kinds of surgical bleeding', vo: 'bleed-types', eyebrow: 'Kinds of bleeding and methods',
    lines: [['Kinds of surgical bleeding']], intro: 'Select each one.', lockMsg: 'Open all four to go on.',
    items: [
      { big: '', word: 'Arterial', hint: 'Select', vo: 'bleed-art', sections: [['Looks like', ['Bright red, in spurts with the heartbeat']], ['Expect', ['Pressure, then a clamp, tie, clip or suture']]] },
      { big: '', word: 'Venous', hint: 'Select', vo: 'bleed-ven', sections: [['Looks like', ['Darker red, a steady flow']], ['Expect', ['Pressure or packing, then a suture or clip']]] },
      { big: '', word: 'Capillary', hint: 'Select', vo: 'bleed-cap', sections: [['Looks like', ['A slow ooze from a raw surface']], ['Expect', ['Pressure, energy or a topical agent']]] },
      { big: '', word: 'Oozing from many sites (coagulopathy)', hint: 'Select', vo: 'bleed-coag', sections: [['Looks like', ['Wound edges, suture lines, IV sites']], ['What you do', ['Tell the surgeon and the anesthesia provider. Check the temperature.']]] }
    ]
  });
  ext((ctx, run) => { run(); tileArt(ctx, [ICONS.arterial, ICONS.venous, ICONS.capillary, ICONS.coag]); });

  /* 2.18 what to notice about bleeding */
  const NOTICE = [
    ['Degree of bleeding', 'Ooze, steady flow or spurt', I(drop(40, 100, 14) + drop(100, 92, 22) + drop(170, 82, 32))],
    ['Tissue type', 'Solid organ, soft tissue, vessel, bone', I('<rect x="20" y="20" width="170" height="30" rx="4"/><rect x="20" y="60" width="170" height="30" rx="4" class="thin"/><rect x="20" y="100" width="170" height="30" rx="4"/><path d="M40 75 H90 M110 75 H170" class="thin"/>')],
    ['Access to the bleeding site', 'Open or laparoscopic; deep or narrow site', I('<rect x="8" y="30" width="100" height="90" rx="6"/><circle cx="160" cy="75" r="20"/><path d="M160 30 V55 M160 95 V120" class="thin"/>')],
    ['Patient factors', 'Medications, conditions and a low temperature that weaken clotting', I('<rect x="50" y="18" width="110" height="128" rx="6"/><path d="M80 18 V8 H130 V18" class="thin"/><path d="M72 52 H138 M72 80 H138 M72 108 H118" class="thin"/>')]
  ];
  add({
    id: 'notice', sb: '2.18', grp: G.methods, menu: 'What to notice about bleeding', vo: [['Narration', 'notice']],
    build(ctx) {
      const st = ctx.stage;
      const hd = head('Kinds of bleeding and methods', 'red', [['What to notice about bleeding']], 50, 56, 40, 1100);
      const cards = NOTICE.map(([t, b, ic], i) => at(h('div', { class: 'abs m2-ncard ' + (i % 2 ? 'gray' : 'red') },
        h('div', { class: 'ic', 'aria-hidden': 'true', html: ic }), h('span', { class: 'kn', 'aria-hidden': 'true' }, '0' + (i + 1)), h('b', null, t), h('p', null, b)), 56 + i * 298, 176 + (i % 2 ? 24 : 0), 274, 420));
      st.append(hd, ...cards);
      ctx.timeline('notice', { 0: [hd], 1: [[cards[0], 0.6]], 2: [[cards[1], 0.6]], 3: [[cards[2], 0.4]], 4: [[cards[3], 1.0]] });
    }
  });

  /* 2.19 methods to achieve hemostasis */
  E.explore({
    id: 'methods', sb: '2.19', grp: G.methods, menu: 'Methods to achieve hemostasis', vo: 'methods', eyebrow: 'Kinds of bleeding and methods',
    lines: [['Methods to achieve surgical hemostasis']], size: 50, intro: 'Select each one.', lockMsg: 'Open all three to go on.',
    items: [
      { big: '', word: 'Mechanical', hint: 'Select', vo: 'm-mech', sections: [['Methods', ['Direct pressure', 'Sponges and packing', 'Sutures and ties, ligating clips, staplers']], ['You prepare', ['Sponges counted in and out; clip applier checked, with the right clip size; ties and sutures loaded']]],
        img: { src: 'tie-suture.jpg', alt: 'Drawing of a tie and a suture', contain: true } },
      { big: '', word: 'Energy-based', hint: 'Select', vo: 'm-energy', sections: [['Methods', ['Electrosurgery: monopolar, bipolar', 'Advanced bipolar vessel sealing', 'Ultrasonic', 'Argon-enhanced coagulation, laser']], ['More', ['More on energy devices: Module 5']]] },
      { big: '', word: 'Chemical', hint: 'Select', vo: 'm-chem', sections: [['Methods', ['Pharmacological agents, given as ordered: epinephrine, vitamin K, protamine, desmopressin, tranexamic acid', 'Topical hemostatic agents: passive, active, flowable, sealants']]],
        img: { src: 'chem-icon.jpg', alt: 'Icon of a drug vial and a syringe', contain: true } }
    ]
  });
  ext((ctx, run) => {
    run();
    tileArt(ctx, [ICONS.mech, ICONS.energy, ICONS.chem], { 'Energy-based': { svg: `<svg viewBox="0 0 384 288" class="m2-wave"><path d="M20 144 C 50 40, 80 40, 110 144 S 170 248, 200 144 S 260 40, 290 144 S 350 248, 364 190"/><path d="M20 144 H364" class="base"/></svg>`, alt: 'A waveform, the symbol used here for energy-based methods' } });
  });

  /* 2.20 topical hemostatic agents by class */
  E.explore({
    id: 'topical', sb: '2.20', grp: G.methods, menu: 'Topical hemostatic agents by class', vo: 'topical', eyebrow: 'Select each class',
    lines: [['Topical hemostatic agents']], size: 50, intro: 'All classes: check allergies and beliefs about bovine, porcine and human-derived products.', lockMsg: 'Open all four classes to go on.',
    items: [
      { big: '', word: 'Passive agents', hint: 'Select', vo: 't-passive', tag: 'Acts at: the platelet plug',
        sections: [['How it works', ['Collagen, cellulose, gelatin, plant starch: sponges, sheets, pads, powders', 'Provide a matrix for platelet adhesion and aggregation']], ['When you handle it', ['Need the patient’s own clotting. For minimal bleeding.', 'Many swell: the smallest amount needed']]] },
      { big: '', word: 'Active agents', hint: 'Select', vo: 't-active', tag: 'Acts at: the fibrin clot',
        sections: [['How it works', ['Contain thrombin', 'Aid fibrin clot formation']], ['When you handle it', ['Need fibrinogen in the patient’s blood', 'Topical use only. Never into a vessel. Label the syringe.']]] },
      { big: '', word: 'Flowable agents', hint: 'Select', vo: 't-flow', tag: 'Acts at: the platelet plug and the fibrin clot',
        sections: [['How it works', ['A gelatin matrix, usually with thrombin, through a syringe and applicator']], ['When you handle it', ['For deep, narrow or uneven spaces', 'Prepared at the sterile field, as the instructions for use say']]] },
      { big: '', word: 'Sealants', hint: 'Select', vo: 't-seal', tag: 'Acts at: the fibrin clot, or a mechanical seal',
        sections: [['How it works', ['Fibrin sealants: provide all the components necessary for fibrin clot formation', 'Synthetic sealants: provide a mechanical seal']], ['When you handle it', ['Some must be thawed or mixed: the request needs to come early']]] }
    ]
  });
  ext((ctx, run) => {
    /* the four steps arrive at the top when the narration says that each class acts at a different step */
    const s4 = at(svg('0 0 464 64', window.M2.strip([1, 2]), 'm2-strip', 'The four steps of the cascade, with the platelet plug and the fibrin clot lit'), 760, 40, 464);
    ctx.cue(2, [s4, 0.6]);
    run();
    ctx.stage.append(s4);
    ctx.stage.querySelector('p.abs.body').style.width = '1168px';
    const alt = (w) => `The four steps of the cascade, with ${w} lit`;
    tileArt(ctx, [ICONS.passive, ICONS.active, ICONS.flowable, ICONS.sealant], {
      'Passive agents': { svg: cascadeMini([1]), alt: alt('the platelet plug') },
      'Active agents': { svg: cascadeMini([2]), alt: alt('the fibrin clot') },
      'Flowable agents': { svg: cascadeMini([1, 2]), alt: alt('the platelet plug and the fibrin clot') },
      'Sealants': { svg: cascadeMini([2], true), alt: 'The four steps of the cascade, with the fibrin clot lit for fibrin sealants, and a separate bar for the mechanical seal of a synthetic sealant' }
    });
  });

  /* 2.21 what should be ready? */
  const CH = ['Mechanical', 'Passive', 'Active', 'Flowable', 'Sealant'];
  E.gradeCheck({
    id: 'ready', sb: '2.21', grp: G.methods, menu: 'What should be ready?', vo: 'ready', eyebrow: 'Kinds of bleeding and methods',
    lines: [['What should be ready?']], size: 46, intro: 'For each situation, choose what the surgeon is most likely to ask for.', stack: false, bodyTop: 120,
    rows: [
      { label: 'A small artery is spurting, in clear view', opts: CH, ans: 0, right: 'A vessel you can see is clamped, then tied, clipped or sutured. A topical agent is not for a spurting vessel.', why: 'The vessel can be seen and reached, so the surgeon closes it directly.' },
      { label: 'A slow ooze from a raw surface; the patient clots normally', opts: CH, ans: 1, right: 'A passive agent gives the patient’s own platelets a matrix. It suits minimal bleeding.', why: 'The bleeding is slow and the patient’s clotting works, so a matrix for the platelets is enough.' },
      { label: 'An ooze that will not stop; the patient was on an anticoagulant', opts: CH, ans: 2, right: 'Thrombin acts at the end of the cascade, so it can help when the earlier steps are weak.', why: 'The earlier steps of the cascade are weak, so the agent needs to act at the end of it.' },
      { label: 'Bleeding deep in a narrow cavity, where a sponge cannot sit', opts: CH, ans: 3, right: 'A flowable agent reaches and fills spaces where a sponge cannot sit.', why: 'A sheet or a sponge cannot reach this space. The agent has to flow into it.' },
      { label: 'A sutured vessel join oozes at the needle holes', opts: CH, ans: 4, right: 'A sealant closes off the needle holes along the line.', why: 'The blood comes from the needle holes along a suture line, which need to be closed off.' }
    ],
    doneTitle: 'All five ready', doneText: ''
  });
  ext((ctx, run) => { run(); ctx.stage.classList.add('m2-ready'); }); // five rows with long answers: compact rows, the done chip beside the heading
  /* =============================== E. Best nursing practices =============================== */

  E.divider({
    id: 'sec-4', sb: '2.22', grp: G.practice, menu: 'Section 4: Best nursing practices', vo: 'sec-4', n: '04', eyebrow: 'Section 4',
    lines: [['Best nursing'], ['practices', 'in1']], size: 64, photo: 'handover', pos: '50% 35%',
    items: ['Nursing assessment before surgery', 'The Surgical Safety Checklist', 'Preparing a topical hemostatic agent', 'Measuring blood loss, warming the patient, reporting the blood loss']
  });

  /* 2.23 before surgery: nursing assessment. Six markers on our own drawing of a pre-operative chart (boxes and lines,
     no patient data); each part lights up when the narration names it. */
  const CHECKS = [
    ['Medical history', 'Assess baseline risk of bleeding: clotting disorders, sepsis, hematologic malignancies, kidney or liver disease'],
    ['Medication list', 'Anticoagulants, antiplatelet drugs, herbal products'],
    ['Blood results', 'Check the latest hemoglobin, and that blood is available if it has been ordered'],
    ['Allergies', 'Screen for allergies to hemostatic agents or their components'],
    ['Beliefs', 'Consider religious, social, cultural, or emotional beliefs associated with animal-derived products'],
    ['Package inserts', 'Check product inserts for other contraindications']
  ];
  const cellXY = (i) => [40 + (i % 2) * 270, 60 + Math.floor(i / 2) * 124];
  function chartArt() {
    let s = '<text class="ct" x="40" y="40">Pre-operative chart</text>';
    CHECKS.forEach(([t], i) => {
      const [x, y] = cellXY(i);
      s += `<g class="cell c${i}"><rect x="${x}" y="${y}" width="250" height="112" rx="4"/><text x="${x + 18}" y="${y + 34}">${t}</text>`;
      [58, 78, 98].forEach((dy, k) => { s += `<path class="ln${k ? '' : ' key'}" d="M${x + 18} ${y + dy} H${x + (k === 2 ? 110 : 168 - k * 26)}"/>`; });
      s += '</g>';
    });
    return s;
  }
  E.hotspots({
    id: 'assess', sb: '2.23', grp: G.practice, menu: 'Before surgery: nursing assessment', vo: 'assess', eyebrow: 'Best nursing practices',
    lines: [['Before surgery:'], ['nursing assessment', 'in1']], size: 46, w: 600, cardTop: 196,
    art() {
      return h('div', { class: 'm2-chartart' },
        h('div', { class: 'ph', role: 'img', 'aria-label': 'A nurse with a clipboard listening to an older patient on a trolley before surgery', style: { backgroundImage: E.IMG('preop-talk') } }),
        svg('0 0 600 490', chartArt(), 'm2-chart', 'A pre-operative chart with six parts: medical history, medication list, blood results, allergies, beliefs and package inserts'));
    },
    dots: CHECKS.map(([title, body], i) => { const [x, y] = cellXY(i); return { x: (x + 214) / 6, y: (230 + y + 62) / 7.2, title, body }; }),
    promptBody: 'Select the numbered markers on the chart, one at a time.',
    note: 'Tell the surgeon what you find before the operation starts.', noteTop: 500,
    onPick(i, art) { const c = art.querySelector('.c' + i); if (c) c.classList.add('on'); }
  });
  ext((ctx, run) => {
    const lit = (k) => () => { const c = ctx.stage.querySelector('.m2-chart .c' + k); if (c) c.classList.add('on'); };
    ctx.cue(0, [lit(0), 1.3], [lit(1), 3.9]); ctx.cue(1, [lit(2), 0.3]); ctx.cue(2, [lit(3), 5.3], [lit(5), 7.8], [lit(4), 10.8]);
    run();
  });

  /* 2.24 the Surgical Safety Checklist */
  const PH = [['Sign-in', 'Before', 'induction'], ['Time-out', 'Before', 'the incision'], ['Sign-out', 'Before leaving', 'the OR']];
  function checklistArt(cur) {
    let s = '';
    PH.forEach(([a, b, c], i) => {
      const x = 16 + i * 180;
      s += `<g class="ph ph${i}"><rect class="col" x="${x}" y="14" width="168" height="226" rx="4"/><rect class="hb" x="${x}" y="14" width="168" height="88" rx="4"/>
        <text class="pa" x="${x + 16}" y="42">${a}</text><text class="pb" x="${x + 16}" y="66">${b}</text><text class="pb" x="${x + 16}" y="87">${c}</text>`;
      [128, 160, 192, 224].forEach((y, k) => { s += `<rect class="bx" x="${x + 16}" y="${y - 14}" width="18" height="18" rx="2"/><path class="ln${k === 1 ? ' key' : ''}" d="M${x + 46} ${y - 5} H${x + (k === 1 ? 150 : 130 - k * 6)}"/>`; });
      s += '</g>';
    });
    return `<svg viewBox="0 0 560 330" class="m2-cl" data-cur="${cur}" role="img" aria-label="The three phases of the Surgical Safety Checklist: sign-in, time-out and sign-out. ${PH[cur][0]} is marked.">${s}</svg>`;
  }
  E.stepper({
    id: 'checklist', sb: '2.24', grp: G.practice, menu: 'The Surgical Safety Checklist', vo: 'checklist', eyebrow: 'Step through the three phases',
    lines: [['Surgical Safety Checklist']], size: 50, trackLabel: 'The three phases', lockMsg: 'Visit all three phases to go on.',
    stops: [
      { label: 'Sign-in', title: 'Sign-in: before induction of anesthesia', body: ['Risk of more than 500 mL blood loss (7 mL/kg in children)?', 'If yes: two IVs or central access, fluids planned, blood available'] },
      { label: 'Time-out', title: 'Time-out: before the incision', body: ['Surgeon: critical steps, how long, anticipated blood loss. Anesthesia: patient-specific concerns.', 'You add: warming on, scale ready, hemostatic agents in the room'] },
      { label: 'Sign-out', title: 'Sign-out: before the patient leaves the OR', body: ['Surgeon, anesthesia provider and nurse review the key concerns for recovery', 'You add: measured blood loss said aloud and recorded; any packing left in place; what to watch for'] }
    ],
    art(i, box) {
      box.insertAdjacentHTML('beforeend', checklistArt(i));
      if (i < PH.length - 1) {
        const nb = h('button', { class: 'btn sm m2-next', type: 'button', html: 'Next step' + ICON.arrow });
        nb.addEventListener('click', () => { const t = box.parentNode.querySelectorAll('.ttrack button')[i + 1]; if (t) t.click(); });
        box.append(nb);
      }
    }
  });
  ext((ctx, run) => {
    const mark = (k) => () => { const s = ctx.stage.querySelector('.m2-cl'); if (s) s.dataset.cur = k; };
    const back = () => { const b = [...ctx.stage.querySelectorAll('.ttrack button')].findIndex(x => x.getAttribute('aria-pressed') === 'true'); mark(Math.max(0, b))(); };
    /* the sentence cues for "Sign-in", "Time-out" and "Sign-out" start about half a second after the word (the word timings
       split a hyphenated word in two), so the marks are set back by that much */
    ctx.cue(1, [mark(0), -0.5]); ctx.cue(3, [mark(1), -0.5]); ctx.cue(5, [mark(2), -0.6]); ctx.cue(6, [back, 0]);
    run();
  });

  /* 2.25 preparing a topical hemostatic agent */
  E.sequence({
    id: 'prep', sb: '2.25', grp: G.practice, menu: 'Preparing a topical hemostatic agent', vo: 'prep', eyebrow: 'Put the steps in order',
    lines: [['Preparing a topical hemostatic agent']], size: 44, prompt: 'Which step comes first?',
    steps: [
      ['Hear the surgeon’s request and repeat it back: which agent, how much', 'An opened agent cannot be returned to stock, so repeat the request back before opening anything.'],
      ['Check the patient: allergies, and beliefs about animal or human products', 'Some agents come from bovine, porcine or human sources.'],
      ['Check the package: right product, intact, in date', 'Do this before the agent goes to the sterile field.'],
      ['Inform the surgeon, then open it onto the sterile field', 'The surgeon confirms before the pack is opened.'],
      ['Prepare it as the instructions for use say; label the syringe or container', 'Mixing, thawing and working times differ by agent; an unlabeled syringe of thrombin can be mistaken for another solution.'],
      ['Inform the surgeon when it is ready; record what was used', 'Record the agent, the amount and where it was applied.']
    ],
    doneTitle: 'That is the right order', doneText: 'Request, patient, package, open, prepare and label, then say it is ready and record it.'
  });

  /* 2.26 measuring blood loss: a worked example */
  const SCALE = `<rect class="o" x="20" y="150" width="190" height="46" rx="8"/><rect class="w" x="62" y="160" width="106" height="28" rx="3"/><text x="115" y="181" text-anchor="middle" class="rd">480 g</text>
    <path class="o" d="M106 150 V134 H124 V150"/><rect class="o" x="30" y="124" width="170" height="10" rx="3"/>
    <rect class="sp" x="52" y="98" width="126" height="26" rx="3"/><rect class="sp" x="58" y="72" width="116" height="26" rx="3"/><rect class="sp" x="48" y="46" width="130" height="26" rx="3"/>
    <path class="ln" d="M72 46 V72 M96 46 V72 M120 46 V72 M144 46 V72 M80 72 V98 M104 72 V98 M128 72 V98 M152 72 V98 M74 98 V124 M98 98 V124 M122 98 V124 M146 98 V124"/>`;
  const CAN = (() => {
    let s = '<rect class="lv" x="34" y="72" width="92" height="138" rx="2"/><rect class="o" x="30" y="16" width="100" height="196" rx="10"/><rect class="o" x="22" y="6" width="116" height="16" rx="4"/>';
    for (let v = 0; v <= 1000; v += 100) { const y = 210 - v * 0.196; s += `<path class="tk" d="M112 ${y} H${v % 500 ? 122 : 128}"/>`; }
    s += '<path class="lvl" d="M18 72 H142"/><text x="148" y="78" class="sm">700 mL</text>';
    return s;
  })();
  add({
    id: 'measure', sb: '2.26', grp: G.practice, menu: 'Measuring blood loss', vo: [['Narration', 'measure']],
    build(ctx) {
      const st = ctx.stage;
      const hd = head('Best nursing practices', 'red', [['Measuring blood loss']], 50, 56, 36, 1100);
      const L = pnl('gray', 56, 152, 568, 346, 'l'), R = pnl('gray', 656, 152, 568, 346, 'r');
      const sc = at(svg('0 0 230 200', SCALE, 'm2-draw', 'A scale with a stack of dry, clean sponges, reading 480 grams'), 76, 230, 230);
      const ca = at(svg('0 0 220 220', CAN, 'm2-draw', 'A suction canister with a scale of 100 milliliter marks, filled to 700 milliliters'), 680, 222, 220);
      const s1 = h('p', { class: 'm2-rule' }, 'Wet weight minus dry weight'), s2 = h('p', { class: 'm2-rule' }, '1 gram counts as 1 milliliter');
      const sx = h('div', { class: 'm2-ex' }, h('p', { class: 'eyebrow red dk' }, 'Example'), h('p', null, '10 sponges weigh 480 g.'), h('p', null, 'Dry, 20 g each = 200 g.'), h('p', { class: 'res' }, 'Blood: 280 mL'));
      const sCol = at(h('div', { class: 'abs m2-mcol' }, h('p', { class: 'colhd' }, 'Sponges'), s1, s2, sx), 330, 176, 270);
      const sTitle = sCol.firstChild;
      const c1 = h('p', { class: 'm2-rule' }, 'Volume in the canister minus the irrigation used');
      const cx = h('div', { class: 'm2-ex' }, h('p', { class: 'eyebrow red dk' }, 'Example'), h('p', null, '700 mL minus 300 mL'), h('p', { class: 'res' }, '= 400 mL'));
      const cCol = at(h('div', { class: 'abs m2-mcol' }, h('p', { class: 'colhd' }, 'Suction canister'), c1, cx), 930, 176, 270);
      const tot = pnl('red', 0, 520, 1280, 200, 'b');
      const time = h('span', { class: 'chip white m2-time' }, 'at 10:40');
      const t1 = at(h('p', { class: 'm2-total' }, 'Measured blood loss: 280 + 400 = 680 mL ', time), 56, 540, 1168);
      const t2 = at(h('p', { class: 'm2-sub white' }, 'Keep a running total, with the time beside each reading'), 56, 600, 1168);
      st.append(hd, L, R, sc, ca, sCol, cCol, tot, t1, t2);
      ctx.timeline('measure', {
        0: [hd], 1: [L, [sc, 0.3], [sTitle, 0.3], [R, 2.9], [ca, 3.2], [cCol.firstChild, 3.2]],
        2: [[s1, 2.7], [s2, 4.4], [sx, 6.9]], 3: [[c1, 1.4], [cx, 3.3]], 4: [tot, [t1, 0.4]], 5: [[t2, 0.9], [time, 2.5]]
      });
    }
  });

  /* 2.27 keep the patient warm */
  E.predict({
    id: 'warm-q', sb: '2.27', grp: G.practice, menu: 'Keep the patient warm', vo: 'warm-q', voReveal: 'warm-r',
    lines: [['Keep the'], ['patient warm', 'in1']], size: 56,
    q: 'The core temperature drops by a little less than 1 °C. What happens to the blood loss?',
    opts: ['It stays the same', 'It rises by about 5%', 'It rises by about 16%', 'It falls a little'], ans: 2,
    big: { to: 16, suf: '%', label: 'more blood loss' },
    source: 'Rajagopalan et al., Anesthesiology, 2008; NICE CG65.'
  });
  ext((ctx, run) => {
    run();
    const st = ctx.stage;
    const pic = photoPnl('warming', '45% 40%', 0, 0, 480, 236, 't', 'A nurse tucking a warming blanket around an awake patient on the operating table before induction');
    const panel = pnl('gray', 0, 236, 480, 484, 'b');
    const acts = ['Start warming before induction', 'Forced-air warmer during surgery', 'Warm the irrigation fluid', 'Temperature before induction, then every 30 minutes', '36.0 °C or above before induction and before transfer to the ward'].map(t => ckrow(t));
    const list = at(h('div', { class: 'abs m2-warm' }, h('p', { class: 'colhd' }, 'Keep the patient warm'), acts), 48, 262, 392);
    let big2 = null;
    const add22 = () => {
      const out = st.querySelector('.pv-reveal'); if (!out) return;
      const n = h('p', { class: 'kn n', 'data-to': 22, 'data-suf': '%' }, '0%');
      big2 = h('div', { class: 'pv-big' }, n, h('p', null, 'higher risk of transfusion'));
      const b1 = out.querySelector('.pv-big'); b1.after(big2); big2.classList.add('reveal'); countUp(n);
    };
    // these cues join the answer's narration (warm-r), which starts when the learner answers
    ctx.cue(0, [add22, 4.8]);
    ctx.cue(2, [pic, 0], [panel, 0.2], [list, 0.6], [acts[0], 0.6], [acts[1], 2.2], [acts[2], 3.0], [acts[3], 4.6]);
    ctx.cue(3, [acts[4], 3.0]);
    st.append(pic, panel, list);
    [pic, panel, list, ...acts].forEach(x => x.classList.add('wait'));
  });

  /* 2.28 blood-saving measures you support */
  E.explore({
    id: 'saving', sb: '2.28', grp: G.practice, menu: 'Blood-saving measures you support', vo: 'saving', eyebrow: 'Best nursing practices',
    lines: [['Blood-saving measures you support']], size: 50, intro: 'Select each one.', lockMsg: 'Open all three to go on.',
    items: [
      { big: '', word: 'Cell salvage', hint: 'Select', vo: 's-cell', sections: [['What it is', ['The patient’s own blood is collected, washed and returned']], ['Your part', ['Set up before the incision. Its suction is for blood only.', 'Topical hemostatic agents and antiseptics: ordinary suction']]] },
      { big: '', word: 'Tranexamic acid', hint: 'Select', vo: 's-txa', sections: [['What it is', ['Slows the breakdown of clots', 'About one third fewer surgical patients transfused (129 trials)', 'Prescribed by the anesthesia provider or the surgeon']], ['Your part', ['Ask at the time-out whether it is planned']]] },
      { big: '', word: 'If a transfusion is needed', hint: 'Select', vo: 's-tx', sections: [['What it is', ['The doctors decide, from the patient’s condition and the hemoglobin', 'Stable adult, not bleeding: considered below 7 g/dL', 'One unit, then reassess']], ['Your part', ['The bedside check, right blood to the right patient']]] }
    ]
  });
  ext((ctx, run) => { run(); tileArt(ctx, [ICONS.salvage, ICONS.vial, ICONS.bag]); });

  /* 2.29 reporting the measured blood loss */
  add({
    id: 'say', sb: '2.29', grp: G.practice, menu: 'Reporting the measured blood loss', vo: [['Narration', 'say']],
    build(ctx) {
      const st = ctx.stage;
      const pic = photoPnl('speak-up', '50% 40%', 0, 0, 640, 420, 'l', 'A circulating nurse speaking to the anesthesia provider at the head of the operating table');
      const card = pnl('red', 0, 420, 640, 300, 'b');
      const quote = at(h('p', { class: 'abs m2-quote' }, '“Measured blood loss is 600 milliliters and rising.”'), 56, 450, 528);
      const proto = at(h('p', { class: 'abs m2-proto' }, 'Find out where your major hemorrhage protocol is kept, and what your tasks are in it.'), 56, 548, 528);
      const hd = head('Best nursing practices', 'red', [['Reporting the'], ['measured blood loss', 'in1']], 44, 696, 36, 528);
      const acts = [['Say it aloud,', 'to the surgeon and the anesthesia provider'], ['Wait for an answer', ''], ['Record it,', 'with the time']].map(([a, b], i) => krow('0' + (i + 1), a, b || null, 'slim m2-act'));
      const actsW = at(h('div', { class: 'abs' }, acts), 696, 176, 528);
      const when = ['At regular intervals in a long operation', 'When the loss passes the amount expected at the time-out', 'At once if the bleeding suddenly increases'].map(t => h('li', null, t));
      const whenW = at(h('div', { class: 'abs' }, h('p', { class: 'colhd' }, 'When to report'), h('ul', { class: 'm2-when' }, when)), 696, 400, 528);
      st.append(pic, card, quote, proto, hd, actsW, whenW);
      ctx.timeline('say', {
        pre: [[pic, 0.05], [card, 0.3]], 0: [hd], 1: [actsW, [acts[0], 0], [acts[1], 2.9]],
        2: [whenW, [when[0], 0.5], [when[1], 3.6], [when[2], 7.4]], 3: [[quote, 2.6]], 4: [[acts[2], 0.5]], 5: [[proto, 5.3]]
      });
    }
  });
})();
