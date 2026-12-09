/* Module 2, Bleeding Management: screens 2.30 to 2.39 (patient case: John, post-test and close). */
(function () {
  'use strict';
  const E = window.E, { h, ICON, at, pnl, dh, krow, add, G, M } = E;
  const { ext } = window.M2;

  /* =============================== F. Patient case: John =============================== */

  const john = E.newCase({
    key: 'john', name: 'John', age: 67, line: 'Open right hemicolectomy',
    facts: [['Surgery', 'Open right hemicolectomy'], ['History', 'Previous abdominal surgery; atrial fibrillation'], ['Medication', 'Anticoagulant, stopped before surgery as planned'], ['Hemoglobin', '13.1 g/dL, after iron treatment']]
  });

  E.caseIntro({
    case: john, id: 'john-intro', sb: '2.30', grp: G.kase, menu: 'John: your patient this morning', vo: 'john-intro', eyebrow: 'Patient case: John',
    photo: 'circ-nurse', pos: '80% 40%', alt: 'A circulating nurse watching the team from the side of the operating room',
    lines: [['John, 67']], text: 'Open bowel resection for colon cancer', textTop: 176, chartTop: 240
  });
  ext((ctx, run) => {
    const role = at(h('p', { class: 'abs keyline strong' }, 'You are the circulating nurse. Jane is the scrub nurse.'), 526, 560, 698);
    ctx.cue(5, [role, 0.1]);
    /* the history, medication and hemoglobin lines arrive when the narration reaches them */
    const shown = [false, false, false];
    const show = (k) => () => { shown[k] = true; const r = ctx.stage.querySelectorAll('.cchart.wide .crow')[k + 1]; if (r) { r.classList.remove('wait'); r.classList.add('reveal'); } };
    ctx.cue(2, [show(0), 0.2]); ctx.cue(3, [show(1), 0.2]); ctx.cue(4, [show(2), 0.2]);
    run();
    ctx.stage.querySelectorAll('.cchart.wide .crow').forEach((r, i) => { if (i > 0 && !shown[i - 1]) r.classList.add('wait'); });
    ctx.stage.append(role);
  });

  E.decision({
    case: john, id: 'j1', sb: '2.31', grp: G.kase, menu: 'John, decision 1: The time-out', vo: 'j1', when: 'Time-out · 08:25 · OR 3',
    text: 'John, 67, asleep and draped. Surgeon: “Expected blood loss 300 mL. There may be adhesions from his last operation.” Anticoagulant stopped as planned. Group and screen valid.',
    chart: [['Expected loss', '300 mL'], ['Risk', 'Adhesions; recent anticoagulant', true], ['Blood', 'Group and screen valid']],
    q: 'What do you have ready before the incision?',
    opts: [['Set up for a larger loss than expected, with the agents unopened in the room.', 'best', 'j1-a'], ['Set up as usual, because 300 mL is a low expected loss.', 'no', 'j1-b'], ['Open a flowable agent onto the field now, so that it is ready.', 'ok', 'j1-c']]
  });

  E.decision({
    case: john, id: 'j2', sb: '2.32', grp: G.kase, menu: 'John, decision 2: Bleeding starts', vo: 'j2', when: '09:35 · Dissecting adhesions',
    text: 'Dark red blood is flowing steadily from deep in the field, and the surgeon cannot see the source. The surgeon is applying pressure with packs, and Jane is passing them. John’s pulse is 104, up from 78.',
    chart: [['Bleeding', 'Dark red, steady, source not seen', true], ['Suction', 'One line, canister half full'], ['Pulse', '104, up from 78', true]],
    q: 'What do you do first?',
    opts: [['Tell the anesthesia provider, and get a second suction and vascular instruments ready.', 'best', 'j2-a'], ['Open a topical hemostatic agent and pass it to Jane for the surgeon.', 'no', 'j2-b'], ['Start weighing the used sponges to get a blood loss figure for the team.', 'ok', 'j2-c']]
  });

  E.decision({
    case: john, id: 'j3', sb: '2.33', grp: G.kase, menu: 'John, decision 3: The hemostatic agent', vo: 'j3', when: '09:50 · The vein is sutured',
    text: 'A raw surface beside the repair still oozes. Surgeon: “Flowable agent, please.” John has no known allergies. A syringe of local anesthetic is already on Jane’s table.',
    chart: [['Bleeding', 'Slow ooze from a raw surface', true], ['Request', 'Flowable agent'], ['On the table', 'A syringe of local anesthetic', true]],
    q: 'How do you and Jane get it to the field?',
    opts: [['Check the pack before you open it, and have Jane label the syringe.', 'best', 'j3-a'], ['Open it straight away and pass it up, because the surgeon is waiting.', 'no', 'j3-b'], ['Open the flowable agent and a sealant, so that the surgeon can choose.', 'ok', 'j3-c']]
  });

  /* decision 4 is a calculation: it counts as one of John's five decisions (right first time on every row) */
  const J4 = john.count++;
  E.gradeCheck({
    case: john, id: 'j4', sb: '2.34', grp: G.kase, menu: 'John, decision 4: Measure the loss', vo: 'j4', voDone: 'j4-done', eyebrow: '09:55',
    lines: [['Measure John’s blood loss']], size: 46, caseLabel: 'Patient case', stack: false,
    chart: [['Sponges', '14 used, wet weight 700 g'], ['Dry weight', '20 g each'], ['Canister', '950 mL'], ['Irrigation used', '400 mL']],
    rows: [
      { label: 'Blood in the sponges', opts: ['280 mL', '420 mL', '700 mL'], ans: 1, right: '700 g minus 14 × 20 g (280 g) leaves 420 g, counted as 420 mL.', why: 'Subtract the dry weight of all 14 sponges (14 × 20 g) from the wet weight.' },
      { label: 'Blood in the canister', opts: ['550 mL', '950 mL', '1,350 mL'], ans: 0, right: '950 mL minus 400 mL of irrigation leaves 550 mL.', why: 'Subtract the irrigation that was used from the volume in the canister.' },
      { label: 'Measured blood loss', opts: ['550 mL', '970 mL', '1,650 mL'], ans: 1, right: '420 mL plus 550 mL is 970 mL, more than three times the expected 300 mL.', why: 'Add the blood in the sponges to the blood in the canister.' }
    ],
    doneTitle: 'Measured blood loss 970 mL', doneText: 'Expected at the time-out: 300 mL.'
  });
  ext((ctx, run) => {
    let first = true;
    const ans = ctx.answer, unl = ctx.unlock;
    ctx.answer = (r) => { if (!r.ok) first = false; ans(r); };
    ctx.unlock = () => { john.first[J4] = first; unl(); };
    run();
  });

  E.decision({
    case: john, id: 'j5', sb: '2.35', grp: G.kase, menu: 'John, decision 5: Report the blood loss', vo: 'j5', when: '09:58 · Blood loss measured',
    text: 'Measured blood loss 970 mL; expected 300 mL. Temperature 35.6 °C. The surgeon is inspecting the field. The anesthesia provider is giving fluids.',
    chart: [['Measured loss', '970 mL, expected 300', true], ['Temperature', '35.6 °C', true], ['Pulse', '98']],
    q: 'What do you do next?',
    opts: [['Say the figure aloud to both of them, and wait for an answer.', 'best', 'j5-a'], ['Write the figure on the board, where both of them can see it.', 'no', 'j5-b'], ['Tell only the anesthesia provider, so the surgeon can concentrate.', 'ok', 'j5-c']]
  });

  /* 2.36 review of John's case, and the job aid: the layout of the kit's case debrief, with John's outcome first,
     the five actions arriving one by one, and the job aid in a band below them */
  const ACTIONS = [['Anticipate:', 'ready for a larger loss at the time-out'], ['Respond:', 'anesthesia provider told, equipment ready'], ['Prepare:', 'opened on request, checked and labeled'], ['Measure:', '970 mL, more than three times the expected loss'], ['Report:', 'said aloud, answered and recorded']];
  add({
    id: 'john-debrief', sb: '2.36', grp: G.kase, menu: 'John: review of the case, and the job aid', vo: [['Narration', 'john-debrief']],
    build(ctx) {
      const st = ctx.stage;
      const got = john.first.filter(x => x === true).length, played = john.count > 0 && john.first.filter(x => x != null).length === john.count;
      const score = played ? at(h('div', { class: 'abs cscore' }, h('p', { class: 'score' }, String(got), h('small', null, ' / ' + john.count)), h('p', { class: 'lead' }, 'best choices on your first try')), 56, 372, 380) : null;
      const red = pnl('red', 0, 0, 480, 720, 'l', at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow white' }, 'Patient case: John'), dh([['Review of'], ['John’s case', 'in1']], 54, 'white')), 56, 56, 380), score);
      const o1 = h('div', { class: 'orow' }, h('b', null, 'John'), h('span', null, 'Stable, temperature above 36 °C, no transfusion'));
      const o2 = h('div', { class: 'orow' }, h('b', null, 'At sign-out'), h('span', null, '1,050 mL measured, agent recorded, hemoglobin check planned in recovery'));
      const out = at(h('div', { class: 'abs m2-out' }, o1, o2), 540, 40, 684);
      const rows = ACTIONS.map(([a, b], i) => krow('0' + (i + 1), a, b, 'slim m2-act'));
      const list = at(h('div', { class: 'abs m2-deb' }, h('p', { class: 'eyebrow red dk' }, 'What you did'), rows), 540, 176, 684);
      const gray = pnl('gray', 480, 530, 800, 190, 'b');
      const pic = at(h('img', { class: 'abs m2-card', src: 'assets/img/jobaid-card.png', alt: 'The one-page bleeding management job aid for the OR nurse' }), 540, 546, 144);
      const aidT = at(h('div', { class: 'abs' }, h('p', { class: 'eyebrow red dk' }, 'Job aid'), h('p', { class: 'm2-sm' }, 'One page, to print')), 712, 548, 230);
      const dl = h('a', { class: 'btn sm', href: M.jobaid, target: '_blank', rel: 'noopener', html: 'Open the job aid (PDF)' + ICON.arrow });
      const dlW = at(h('div', { class: 'abs' }, dl), 950, 566);
      st.append(red, out, list, gray, pic, aidT, dlW);
      ctx.timeline('john-debrief', {
        pre: [[red, 0.05]], 0: [[out, 0.3], [o1, 0.3]], 1: [[o2, 0.3]],
        2: [[list, 0], ...rows.map((r, i) => [r, 0.2 + i * 0.35]), [gray, 2.0], [pic, 2.3], [aidT, 2.3]], 3: [[dlW, 0.5]]
      });
    }
  });

  /* =============================== G. Post-test and close =============================== */

  E.postTest({ sb: '2.37', grp: G.end, vo: 'test', drawnFrom: 'drawn from across the module, including short patient cases.' });

  E.references({
    sb: '2.38', grp: G.end, refs: [
      'Moss R. Management of Surgical Hemostasis: An Independent Study Guide. Denver, CO: AORN; 2013.',
      'de Carvalho MVH, Marchi E. Mechanism of action of topical hemostatic and adhesive tissue agents. Rev Med Minas Gerais. 2013;23(4):504-509. doi:10.5935/2238-3182.20130077',
      'Camp MA. Hemostatic agents: a guide to safe practice for perioperative nurses. AORN J. 2014;100(2):131-147. doi:10.1016/j.aorn.2014.01.024',
      'Schreiber MA, Neveleff DJ. Achieving hemostasis with topical hemostats: making clinically and economically appropriate decisions in the surgical and trauma settings. AORN J. 2011;94(5):S1-S20. doi:10.1016/j.aorn.2011.09.018',
      'Chiara O, et al. A systematic review on the use of topical hemostats in trauma and emergency surgery. BMC Surg. 2018;18(1):68. doi:10.1186/s12893-018-0398-z',
      'Gale AJ. Current understanding of hemostasis. Toxicol Pathol. 2011;39(1):273-280. doi:10.1177/0192623310389474',
      'Shander A, et al. A global definition of patient blood management. Anesth Analg. 2022;135(3):476-488. doi:10.1213/ANE.0000000000005873',
      'World Health Organization. The urgent need to implement patient blood management: policy brief. Geneva: WHO; 2021. ISBN 978-92-4-003574-4.',
      'Isbister JP. The three-pillar matrix of patient blood management: an overview. Best Pract Res Clin Anaesthesiol. 2013;27(1):69-84. doi:10.1016/j.bpa.2013.02.002',
      'Althoff FC, et al. Multimodal patient blood management program based on a three-pillar strategy: a systematic review and meta-analysis. Ann Surg. 2019;269(5):794-804. doi:10.1097/SLA.0000000000003095',
      'Musallam KM, et al. Preoperative anaemia and postoperative outcomes in non-cardiac surgery: a retrospective cohort study. Lancet. 2011;378(9800):1396-1407. doi:10.1016/S0140-6736(11)61381-0',
      'Munoz M, et al. International consensus statement on the peri-operative management of anaemia and iron deficiency. Anaesthesia. 2017;72(2):233-247. doi:10.1111/anae.13773',
      'World Health Organization. Guideline on haemoglobin cutoffs to define anaemia in individuals and populations. Geneva: WHO; 2024. ISBN 978-92-4-008854-2.',
      'National Institute for Health and Care Excellence. Blood transfusion. NICE guideline NG24. Published 18 November 2015, last updated 26 February 2026. www.nice.org.uk/guidance/ng24',
      'Rothermel LD, Lipman JM. Estimation of blood loss is inaccurate and unreliable. Surgery. 2016;160(4):946-953. doi:10.1016/j.surg.2016.06.006',
      'Gerdessen L, et al. Comparison of common perioperative blood loss estimation techniques: a systematic review and meta-analysis. J Clin Monit Comput. 2021;35(2):245-258. doi:10.1007/s10877-020-00579-8',
      'American College of Obstetricians and Gynecologists. Quantitative blood loss in obstetric hemorrhage: ACOG Committee Opinion No. 794. Obstet Gynecol. 2019;134(6):e150-e156. doi:10.1097/AOG.0000000000003564',
      'Rajagopalan S, Mascha E, Na J, Sessler DI. The effects of mild perioperative hypothermia on blood loss and transfusion requirement. Anesthesiology. 2008;108(1):71-77. doi:10.1097/01.anes.0000296719.73450.52',
      'National Institute for Health and Care Excellence. Hypothermia: prevention and management in adults having surgery. Clinical guideline CG65. Published 23 April 2008, last updated 14 December 2016. www.nice.org.uk/guidance/cg65',
      'Lloyd TD, et al. Cell salvage for minimising perioperative allogeneic blood transfusion in adults undergoing elective surgery. Cochrane Database Syst Rev. 2023;9:CD001888. doi:10.1002/14651858.CD001888.pub5',
      'Klein AA, et al. Association of Anaesthetists guidelines: cell salvage for peri-operative blood conservation 2018. Anaesthesia. 2018;73(9):1141-1150. doi:10.1111/anae.14331',
      'Ker K, Edwards P, Perel P, Shakur H, Roberts I. Effect of tranexamic acid on surgical bleeding: systematic review and cumulative meta-analysis. BMJ. 2012;344:e3054. doi:10.1136/bmj.e3054',
      'Carson JL, et al. Red blood cell transfusion: 2023 AABB international guidelines. JAMA. 2023;330(19):1892-1902. doi:10.1001/jama.2023.12914',
      'World Health Organization. WHO Surgical Safety Checklist (revised 1/2009) and Implementation Manual: WHO Surgical Safety Checklist 2009. Safe Surgery Saves Lives. Geneva: WHO; 2009.',
      'Shah A, Klein AA, Agarwal S, et al. Association of Anaesthetists guidelines: the use of blood components and their alternatives 2024. Anaesthesia. 2025. doi:10.1111/anae.16542',
      'Kietaibl S, et al. Management of severe peri-operative bleeding: guidelines from the European Society of Anaesthesiology and Intensive Care: second update 2022. Eur J Anaesthesiol. 2023;40(4):226-304. doi:10.1097/EJA.0000000000001803',
      'Ahmad N, Baddiri B. Chapter 4: Control bleeding. In: Fundamental First Aid Competencies. Kota Kinabalu: Universiti Malaysia Sabah, OPENBOOK@UMS; 2026. CC BY-NC-ND 4.0.'
    ]
  });

  /* 2.39 thank you: the closing screen all the modules share */
  E.thankYou({ sb: '2.39', grp: G.end, vo: 'thanks', text: 'You have reached the end of the module.', photo: 'or-team', pos: '50% 35%' });
})();
