// ===================== APP: page behaviour (patient menu, studies, needle EMG screen, report, answer panel) =====================

// ===================== state =====================
// limb: 'arm' or 'leg' (the tab); auto: tests run in full on one click (see setAuto)
const st = { ci: -1, c: null, side: 'R', mode: 'ncs', study: null, muscle: null, ncs: null, emg: null, submitted: false, selfGrade: true, limb: null, auto: false }; // selfGrade: automated needle readings hidden; you grade in the report
const solved = new Set();
let order = 0;
const LIMBWORD = () => st.limb === 'leg' ? 'leg' : 'arm';

// ===================== patients =====================
const caselist = $('caselist'); // a menu of patients; a ✓ marks those already answered
// patients are numbered within their limb
function caseNum(i) { const c = CASES[i]; return CASES.filter(x => x.limb === c.limb).indexOf(c) + 1; }
function caseLabel(i) { return `${caseNum(i)} · ${CASES[i].title}${solved.has(CASES[i].id) ? '  ✓' : ''}`; }
// indices of the patients of this limb in the chosen set; patients keep their number in every set
function inSet() { const s = $('caseset').value || 'all'; return CASES.map((_, i) => i).filter(i => CASES[i].limb === (st.tab || 'arm') && (s === 'all' || SET_LEVEL[CASES[i].set] === s)); }
// Switch the limb: muscles, figures, studies, localisations and labels
const TAB_TITLE = { arm: 'EMG Lab: Upper Limb Cases', leg: 'EMG Lab: Lower Limb Cases', body: 'EMG Lab: Full Body Cases' };
// The case set (tab): arm, leg or body. Sets the title and the localisation lists.
function setTab(tab) {
  st.tab = tab;
  for (const k of ['arm', 'leg', 'body']) $('limb-' + k).setAttribute('aria-pressed', String(k === tab));
  $('title').textContent = TAB_TITLE[tab]; document.title = TAB_TITLE[tab];
  fillLocs($('imp-loc'), 'Choose…', tab); fillLocs($('imp-loc2'), 'None: one lesion explains it', tab);
  $('bodylimb').classList.toggle('hidden', tab !== 'body');
}
// The limb on screen: muscles, figures, studies and labels. force: rebuild even if the limb is unchanged.
function setLimb(limb, force) {
  if (st.limb === limb && !force) return;
  st.limb = limb; setLimbData(limb, st.tab === 'body');
  for (const k of ['arm', 'leg']) $('bl-' + k).setAttribute('aria-pressed', String(k === limb));
  $('emg-hint').textContent = `Click a muscle on the ${LIMBWORD()} to insert the needle. Deep and axial muscles are listed below the figure.`;
  buildLimbFigures(limb); buildMuscleSelect();
}
for (const k of ['arm', 'leg', 'body']) $('limb-' + k).onclick = () => { if (st.tab !== k) { setTab(k); st.ci = -2; loadCase(inSet()[0]); } };
// a full-body patient: switch between the arms and the legs without losing the studies done
for (const k of ['arm', 'leg']) $('bl-' + k).onclick = () => { if (st.limb === k) return; setLimb(k); st.study = null; st.muscle = null; emgStop(); renderAll(); };
function renderCaseList() {
  caselist.innerHTML = '';
  const ids = inSet();
  if (st.ci < 0 || !ids.includes(st.ci)) caselist.appendChild(Object.assign(document.createElement('option'), { value: '', textContent: st.ci < 0 ? 'Lesion from the brachial plexus simulator' : 'Choose a patient from this set…' }));
  ids.forEach(i => caselist.appendChild(Object.assign(document.createElement('option'), { value: String(i), textContent: caseLabel(i) })));
  caselist.value = st.ci >= 0 && ids.includes(st.ci) ? String(st.ci) : '';
  const k = ids.indexOf(st.ci), done = ids.filter(i => solved.has(CASES[i].id)).length;
  $('casecount').textContent = st.ci < 0 ? '' : `${k >= 0 ? k + 1 + ' of ' : ''}${ids.length} · ${done} answered`;
}
caselist.onchange = () => { if (caselist.value !== '') loadCase(+caselist.value); };
function stepCase(d) { const ids = inSet(), k = ids.indexOf(st.ci); loadCase(ids[k < 0 ? (d > 0 ? 0 : ids.length - 1) : (k + d + ids.length) % ids.length]); }
$('pt-prev').onclick = () => stepCase(-1);
$('pt-next').onclick = () => stepCase(1);
$('rand').onclick = () => {
  const ids = inSet();
  const pool = ids.filter(i => i !== st.ci && !solved.has(CASES[i].id));
  const from = pool.length ? pool : ids.filter(i => i !== st.ci);
  loadCase(from.length ? from[Math.floor(Math.random() * from.length)] : ids[0]);
};
$('caseset').onchange = () => { const ids = inSet(); if (ids.includes(st.ci)) renderCaseList(); else loadCase(ids[0]); };
function loadCase(i, custom) {
  if (i === undefined) return; // a set with no patients of this limb
  st.ci = i; st.c = custom || CASES[i];
  const tab = st.c.limb || 'arm';
  if (st.tab !== tab) setTab(tab);
  setLimb(tab === 'body' ? 'arm' : tab, true);
  // over 65: by chance a very low or absent sural SNAP on both sides, normal at this age (a red herring)
  const age = +((/(\d+)-year-old/.exec(st.c.who || '') || [])[1] || 0);
  // not when the patient has a generalised neuropathy, whose own low sural SNAP the note would explain away
  const gen = [...(st.c.lesions || []), ...(st.c.left || [])].some(x => ['LEN', 'DIFF', 'DRG'].includes(x.at));
  st.c.oldSural = age > 65 && !gen && Math.random() < 0.5 ? (Math.random() < 0.5 ? 0 : 0.12 + 0.12 * Math.random()) : null;
  st.ncs = { R: {}, L: {} }; st.emg = { R: {}, L: {} };
  st.study = null; st.muscle = null; st.submitted = false; order = 0;
  renderCaseList();
  const c = st.c, wk = c.weeks;
  const onset = c.days ? `${c.days} days` : wk < 8 ? `${wk} week${wk === 1 ? '' : 's'}` : wk < 52 ? `about ${Math.round(wk / 4.35)} months` : wk < 78 ? 'about a year' : `about ${Math.round(wk / 52)} years`;
  $('referral').innerHTML = c.custom
    ? `<p class="who">Lesion from the brachial plexus simulator</p><p class="hx">${c.mystery ? 'Hidden: this is the mystery lesion. Localise it from the studies.' : c.lesions.length ? c.lesions.map(x => LESNAME[x.at] || x.at).join(', ') + `: ${Math.round(c.sev * 100)}% of axons lost.` : 'No lesion: a normal study.'}</p><p class="note">Studied ${onset} after onset. The left arm is normal, for comparison.</p>`
    : `<p class="who">Patient ${caseNum(i)} · ${c.who}${$('caseset').value === 'all' ? '' : `<span class="settag">${SETNAME[SET_LEVEL[c.set]].split(':')[0]}</span>`}</p>` +
      `<dl class="refhead"><dt>From</dt><dd>${c.from || 'Family physician'}</dd><dt>Question</dt><dd>${c.q || 'Please assess.'}</dd></dl>` +
      `<h3>History</h3><p class="hx">${c.hx} Symptoms began ${onset} ago.</p><h3>Examination by the referring doctor</h3>${examHtml(c.exam)}`;
  for (const k of ['imp-loc', 'imp-loc2']) $(k).value = '';
  $('imp-fu1').innerHTML = ''; $('imp-fu2').innerHTML = '';
  $('imp2').open = false;
  $('result-panel').classList.add('hidden');
  setSide((c.start || (c.answer && c.answer.side)) === 'L' ? 'L' : 'R', true); // start on the side the patient complains of
  emgStop();
  renderAll();
}

// ===================== side and mode =====================
function setSide(s, quiet) {
  st.side = s;
  for (const k of ['R', 'L']) $('side-' + k).setAttribute('aria-pressed', String(k === s));
  const w = s === 'R' ? 'Right' : 'Left';
  $('cap-ant').innerHTML = `<b>Anterior</b>`; $('cap-post').innerHTML = `<b>Posterior</b>`;
  $('figs').classList.toggle('left', s === 'L'); // the left arm is the right arm's mirror image
  st.muscle = null; emgStop();
  if (!quiet) renderAll();
}
$('side-R').onclick = () => setSide('R');
$('side-L').onclick = () => setSide('L');
function setMode(m) {
  st.mode = m;
  $('mode-ncs').setAttribute('aria-selected', String(m === 'ncs'));
  $('mode-emg').setAttribute('aria-selected', String(m === 'emg'));
  $('ncs-pick').classList.toggle('hidden', m !== 'ncs');
  $('emg-pick').classList.toggle('hidden', m !== 'emg');
  $('emg-chips').classList.toggle('hidden', m !== 'emg');
  $('ncs-view').classList.toggle('hidden', m !== 'ncs');
  $('emg-view').classList.toggle('hidden', m !== 'emg');
  for (const f of ['fig-ant', 'fig-post']) { $(f).classList.toggle('ncs', m === 'ncs'); $(f).classList.toggle('emg', m === 'emg'); }
  if (m !== 'emg') emgStop(); else if (st.muscle) emgStart();
  drawOverlay();
}
$('mode-ncs').onclick = () => setMode('ncs');
$('mode-emg').onclick = () => setMode('emg');
document.querySelector('[role=tablist]').addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const m = st.mode === 'ncs' ? 'emg' : 'ncs'; setMode(m); $('mode-' + m).focus();
});

function renderAll() {
  renderNcsPick(); renderChips(); syncMuscleClasses(); drawOverlay();
  drawNcs(); emgPanel(); renderReport(); renderTally();
}
function renderTally() {
  const part = s => { const n = Object.values(st.ncs[s]).filter(x => x.done.length).length, m = Object.values(st.emg[s]).filter(x => x.read).length; return `${n} nerve stud${n === 1 ? 'y' : 'ies'}, ${m} muscle${m === 1 ? '' : 's'}`; };
  const l = Object.values(st.ncs.L).some(x => x.done.length) || Object.keys(st.emg.L).length;
  $('tally').textContent = `Done so far: right ${LIMBWORD()} ` + part('R') + (l ? ` · left ${LIMBWORD()} ` + part('L') : '') + '.';
}

// ===================== patient figure =====================
const MPOS = { ant: {}, post: {} }; // muscle name -> [x, y] in display coordinates
const shapes = {}; // muscle name -> [path elements]
// G: the limb's geometry (ARM_G or LEG_G). mini: draw a small, non-interactive copy for the answer panel,
// colouring each graded muscle with mini.fill(name) and giving it the tooltip mini.tip(name).
function buildFigure(svgEl, defs, surf, G = ARM_G, mini = null) {
  const id = (mini ? mini.id : '') + surf;
  const d = E('defs', {}, svgEl);
  const cb = E('clipPath', { id: 'cb-' + id }, d), cl = E('clipPath', { id: 'cl-' + id }, d);
  const BODY = (surf === 'post' && G.BODY_D_POST) || G.BODY_D, LIMBO = (surf === 'post' && G.LIMB_D_POST) || G.LIMB_D;
  for (const dd of BODY) E('path', { d: dd }, cb);
  for (const dd of LIMBO) E('path', { d: dd }, cl);
  const g = E('g', { transform: surf === 'post' ? `translate(${AW} 0) scale(-1 1)` : null }, svgEl);
  const og = E('g', { fill: 'none', stroke: 'var(--outline)', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, g);
  for (const dd of BODY) E('path', { d: dd }, og);
  const sg = E('g', { fill: '#f7f1ec' }, g);
  for (const dd of BODY) E('path', { d: dd }, sg);
  const dg = E('g', { fill: 'none', stroke: DETAIL_INK, 'stroke-width': 1.1, 'stroke-linecap': 'round', 'pointer-events': 'none' }, g);
  for (const dd of G.DETAIL[surf].lines) E('path', { d: dd }, dg);
  for (const dd of G.DETAIL[surf].nails) E('path', { d: dd, fill: 'rgba(255,250,246,.6)' }, dg);
  const gb = E('g', { 'clip-path': `url(#cb-${id})` }, g), gl = E('g', { 'clip-path': `url(#cl-${id})` }, g);
  if (surf === 'post' && G === ARM_G) E('path', { d: 'M 150 30 C 200 40 280 58 340 70', stroke: '#e9e2d6', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' }, gb);
  for (const [name, pts, clip] of defs) {
    const kind = name[0];
    const p = E('path', { d: smooth(pts) }, clip === 'body' ? gb : gl);
    if (mini) {
      if (kind === '=') { p.setAttribute('class', 'n tendon'); continue; }
      p.setAttribute('class', kind === '~' ? 'n off' : 'm');
      if (kind === '~') { p.style.fill = '#ebe4de'; p.style.stroke = 'rgba(70,40,40,.25)'; p.style.strokeWidth = '.6'; continue; } // not modelled: neutral, so it is not read as weak
      p.style.fill = mini.fill(name);
      p.addEventListener('pointermove', e => showTip(e, mini.tip(name)));
      p.addEventListener('pointerleave', hideTip);
      continue;
    }
    if (kind === '~' || kind === '=') {
      p.setAttribute('class', kind === '=' ? 'n tendon' : 'n off');
      p.setAttribute('stroke', 'rgba(70,40,40,.28)'); p.setAttribute('stroke-width', .6);
      const tip = kind === '=' ? `<b>${name.slice(1)}</b>` : `<b>${name.slice(1)}</b><br>Not tested in this simulator`;
      p.addEventListener('pointermove', e => { if (st.mode === 'emg') showTip(e, tip); });
      p.addEventListener('pointerleave', hideTip);
      continue;
    }
    p.setAttribute('class', 'm');
    (shapes[name] = shapes[name] || []).push(p);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    if (clip === 'limb' && cy > 84) cx = Math.max(interp(G.XL, cy) + 9, Math.min(interp(G.XR, cy) - 9, cx));
    if (clip === 'limb' && name === 'Deltoid') { cx = 112; cy = 110; }
    MPOS[surf][name] = [surf === 'post' ? AW - cx : cx, cy];
    p.addEventListener('pointerenter', () => { if (st.mode === 'emg') hl(name, true); });
    p.addEventListener('pointermove', e => { if (st.mode === 'emg') showTip(e, `<b>${name}</b><br>${muscleLabel(MBY[name])}`); });
    p.addEventListener('pointerleave', () => { hl(name, false); hideTip(); });
    p.addEventListener('click', () => { if (st.mode === 'emg') selectMuscle(name); });
  }
  // bony relief (kneecap, malleoli): soft shading lit from above, no outline
  if (G.RELIEF && G.RELIEF[surf].length) {
    const rg = E('radialGradient', { id: 'rel-' + id, cx: '50%', cy: '50%', r: '50%', fx: '46%', fy: '26%' }, d);
    for (const [o, c, a] of [[0, '#ffffff', .6], [.4, '#ffffff', .18], [.62, '#7a5040', 0], [.86, '#7a5040', .1], [1, '#7a5040', 0]]) E('stop', { offset: o, 'stop-color': c, 'stop-opacity': a }, rg);
    const rl = E('g', { 'pointer-events': 'none', 'aria-hidden': 'true' }, g);
    for (const [cx, cy, rx, ry] of G.RELIEF[surf]) E('ellipse', { cx, cy, rx: rx * 1.4, ry: ry * 1.4, fill: `url(#rel-${id})` }, rl);
  }
  // faint landmarks, drawn over the muscles so front and back are obvious at a glance:
  // the scapula and its spine on the back view (the captions above the drawings say Front and Back)
  const lm = E('g', { 'aria-hidden': 'true' }, g);
  if (G !== ARM_G) { for (const [dd, soft] of G.LANDMARKS[surf]) E('path', { d: dd, class: 'landmark' + (soft ? ' soft' : '') }, lm); }
  else if (surf === 'post') {
    E('path', { d: 'M 180 36 C 222 24 292 28 338 58 C 340 100 334 150 308 192 C 276 182 238 152 212 112 C 198 90 188 62 180 36 Z', class: 'landmark' }, lm);   // scapula outline
    E('path', { d: 'M 184 46 C 232 50 292 58 338 70', class: 'landmark' }, lm);                                                                          // spine
    E('path', { d: 'M 184 46 C 178 52 176 60 180 66', class: 'landmark soft' }, lm);                                                                     // acromion
  }
  if (!mini) E('g', { id: 'ov-' + surf }, svgEl);
}
function hl(name, on) { for (const p of shapes[name] || []) p.classList.toggle('hl', on); }
// deep and axial muscles that the figure does not draw: needle targets on the skin
const TARGETS = {
  arm: {
    Supinator: ['post', ...P2(356, .16)], EIP: ['post', ...P2(522, .62)], EPL: ['post', ...P2(492, .46)],
    'FDP 4–5': ['post', ...P2(392, .96)], 'FDP 2–3': ['post', ...P2(436, .93)], 'Pronator quadratus': ['post', ...P2(552, .5)],
    FPL: ['ant', ...P2(486, .2)],
    'Cervical paraspinals, C5–6': ['post', 366, 2], 'Cervical paraspinals, C7–T1': ['post', 366, 48], 'Thoracic paraspinals': ['post', 366, 300]
  },
  leg: {
    'Tibialis posterior': ['post', ...LPI(1262, .55)], FDL: ['post', ...LPI(1300, .82)],
    'Lumbar paraspinals, L3–4': ['post', fx(470), fy(700)], 'Lumbar paraspinals, L5–S1': ['post', fx(470), fy(738)]
  }
};
// Draw the figures of one limb (on start and when the limb tab changes)
const VIEWBOX = { arm: { post: '0 -14 318 784', ant: '62 -14 318 784' }, leg: { post: '-30 0 210 796', ant: '200 0 210 796' } };
function buildLimbFigures(limb) {
  for (const k in shapes) delete shapes[k];
  for (const s of ['ant', 'post']) { MPOS[s] = {}; const el = $('fig-' + s); el.innerHTML = ''; el.setAttribute('viewBox', VIEWBOX[limb][s]); el.setAttribute('aria-label', `${limb === 'leg' ? 'Leg' : 'Arm'}, ${s === 'ant' ? 'anterior' : 'posterior'} view`); }
  const G = limb === 'leg' ? LEG_G : ARM_G;
  $('fig-ant').closest('.figs').classList.toggle('leg', limb === 'leg');
  buildFigure($('fig-ant'), G.MUS_ANT, 'ant', G);
  buildFigure($('fig-post'), G.MUS_POST, 'post', G);
  const T = TARGETS[limb];
  for (const n in T) { const [s, x, y] = T[n]; MPOS[s][n] = [s === 'post' ? AW - x : x, y]; }
}
// Simplified course of each study's nerve, drawn on the front or back view where it runs.
// Points are in the anterior frame like the study positions (P2(y, t): t = 0 radial edge, 1 ulnar edge);
// each list passes through that study's stimulation and recording sites.
// One unbroken line per study, on the view that holds its sites; stretches hidden behind bone, the clavicle
// or the other side of the limb (as seen in that view) are dotted.
// Each entry: [view, [runs]], a run being [points, behind, view?]; consecutive runs share their joining point.
// A run that names the other view adds a stretch on that figure as well.
const NV = (() => {
  const ax = [200, 126];                                                        // axilla
  const plexus = [[262, 6], [240, 46], [218, 92], ax];                          // Erb's point to the axilla, behind the clavicle (deep)
  const medArm = [ax, P2(200, .82), P2(270, .76), [160, 326]];                 // medial arm with the brachial artery; cubital fossa medial to the biceps tendon
  const medFore = [P2(400, .55), P2(480, .47), [136, 552], [133, 586]];        // between FDS and FDP; carpal tunnel
  const ulnArm = [ax, P2(200, .93), [192, 282], [196, 326], [190, 372]];       // medial arm; behind the medial epicondyle; under FCU
  const ulnFore = [P2(450, .9), [163, 552], [171, 584]];                       // forearm under FCU; Guyon canal
  // radial: from the axilla it spirals down behind the humerus from medial to lateral, pierces the lateral
  // septum in the lower third of the arm and passes in front of the lateral epicondyle; there it splits into
  // the posterior interosseous nerve (through supinator to the back of the forearm) and the superficial
  // branch (under brachioradialis down the lateral forearm, onto the back of the wrist to the snuffbox).
  // spiral groove: middle third of the humerus, from the lower border of teres major to just below the deltoid insertion
  // (t: 0 = lateral skin, 1 = medial skin; the humerus is the middle band, about t 0.3-0.65)
  const radAx = [ax, P2(138, .8), P2(150, .66)];
  const radGroove = [P2(150, .66), P2(182, .53), P2(212, .4), P2(240, .28)];   // across the back of the shaft, medial to lateral
  const radLow = [P2(240, .28), P2(262, .2), P2(295, .17)];                    // through the lateral septum, between brachialis and brachioradialis
  const radSpiral = [...radAx, ...radGroove.slice(1), ...radLow.slice(1)];
  const radElbow = [P2(295, .17), P2(318, .18), P2(338, .2), P2(365, .22)];   // in front of the lateral epicondyle
  const pin = [P2(365, .22), P2(395, .28), P2(430, .33), P2(470, .35), [146, 528]]; // supinator, then the back of the forearm to EIP
  const srnFront = [P2(365, .22), P2(400, .12), P2(450, .07), P2(505, .06)]; // under brachioradialis, lateral forearm
  const srnBack = [P2(505, .06), P2(540, .08), [112, 580]];                    // onto the back of the wrist, snuffbox
  const solid = pts => [pts, false], deep = pts => [pts, true]; // deep = behind something in this view: dotted
  const backLine = pts => [pts, false, 'post'], backDot = pts => [pts, true, 'post'];
  const frontLine = pts => [pts, false, 'ant'], frontDot = pts => [pts, true, 'ant'];
  // ulnar: medial arm in front, through the medial septum at mid-arm to the back, behind the medial epicondyle,
  // then under FCU on the front of the forearm
  const ulnUp = [ax, P2(200, .93)], ulnBack = [P2(200, .93), [192, 282], [196, 326], [190, 372]];
  const uln = (hand, palmDeep) => {
    const fore = [[190, 372], ...ulnFore, ...hand];
    const r = [solid(ulnUp), deep(ulnBack), solid(fore), backDot(ulnUp), backLine(ulnBack), backDot(fore)];
    if (palmDeep) r.push(deep(palmDeep), backDot(palmDeep));
    return r;
  };
  const mcn = [ax, [196, 134], P2(175, .62), [142, 228]];
  const labc = [ax, [196, 134], P2(175, .62), P2(240, .47), P2(300, .38), [132, 330], P2(390, .2), [112, 452]];
  const axQ = [ax, P2(140, .5), P2(128, .2)], axD = [P2(128, .2), [108, 112]];
  const mabc = [ax, P2(220, .9), P2(290, .84), [176, 322], P2(390, .8), [176, 452]];
  return {
    // every nerve is drawn on both figures: solid where that view sees it, dotted where it runs behind
    medM: ['ant', [solid([...medArm, ...medFore, [124, 596], [116, 610]]), backDot([...medArm, ...medFore, [124, 596], [116, 610]])]], // recurrent thenar branch to APB
    medS: ['ant', [solid([...medArm, ...medFore, [128, 614], [118, 650], [113, 706]]), backDot([...medArm, ...medFore, [128, 614], [118, 650], [113, 706]])]],
    medP: ['ant', [solid([...medArm, ...medFore, [132, 628]]), backDot([...medArm, ...medFore, [132, 628]])]],
    ulnM: ['ant', uln([[180, 600], [186, 622]])],
    ulnFDI: ['ant', uln([[158, 604]], [[158, 604], [136, 622], [120, 628]])], // deep branch across the palm to FDI
    ulnS: ['ant', uln([[180, 610], [187, 690]])],
    ulnP: ['ant', uln([[170, 632]])],
    duc: ['post', [deep(ulnUp), solid(ulnBack), deep([[190, 372], P2(450, .92), P2(495, .94)]), solid([P2(495, .94), [180, 520], [178, 560], [176, 606]]), // dorsal branch winds round the ulna
      frontLine(ulnUp), frontDot(ulnBack), frontLine([[190, 372], P2(450, .92), P2(495, .94)]), frontDot([P2(495, .94), [180, 520], [178, 560], [176, 606]])]],
    radM: ['post', [solid(radSpiral), deep(radElbow), deep(pin.slice(0, 2)), solid(pin.slice(1)),
      frontLine(radAx), frontDot(radGroove), frontLine(radLow), frontLine([...radElbow, ...pin.slice(1, 2)])]],
    radS: ['post', [solid(radSpiral), deep([...radElbow, ...srnFront.slice(1)]), solid(srnBack),
      frontLine(radAx), frontDot(radGroove), frontLine(radLow), frontLine([...radElbow, ...srnFront.slice(1)])]],
    mcnM: ['ant', [deep(plexus), solid(mcn), backDot(plexus), backDot(mcn)]], // through coracobrachialis to biceps
    labc: ['ant', [solid(labc), backDot(labc)]],
    axnM: ['ant', [deep(plexus), deep(axQ), solid(axD), backDot(plexus), backLine(axQ), backDot(axD)]], // through the quadrilateral space, behind the surgical neck of the humerus, to the deltoid
    mabc: ['ant', [solid(mabc), backDot(mabc)]]
  };
})();
Object.assign(NV, LEG_NV);
const NV_NAME = { perM: 'peroneal (deep branch)', perTA: 'peroneal (deep branch)', tibM: 'tibial', sur: 'sural', spS: 'superficial peroneal', medM: 'median', medS: 'median', medP: 'median', ulnM: 'ulnar', ulnFDI: 'ulnar', ulnS: 'ulnar', ulnP: 'ulnar', duc: 'ulnar (dorsal cutaneous branch)', radM: 'radial (posterior interosseous)', radS: 'radial (superficial branch)', mcnM: 'musculocutaneous', labc: 'musculocutaneous (lateral antebrachial cutaneous)', axnM: 'axillary', mabc: 'medial antebrachial cutaneous' };
function nervePath(pts, s) { const P = pts.map(([x, y]) => [s === 'post' ? AW - x : x, y]); let d = `M ${P[0][0]} ${P[0][1]}`; for (let i = 1; i < P.length; i++) { const [x0, y0] = P[i - 1], [x1, y1] = P[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2; d += i === 1 ? ` L ${mx} ${my}` : ` Q ${x0} ${y0} ${mx} ${my}`; } return d + ` L ${P[P.length - 1][0]} ${P[P.length - 1][1]}`; }
// muscles picked from chips or the list (not on the arm drawing)
const CHIP_MUSCLES = {
  arm: ['Subscapularis', 'Supinator', 'EIP', 'EPL', 'FDP 2–3', 'FDP 4–5', 'FPL', 'Pronator quadratus', ...EXTRA_MUSCLES.map(m => m.name)],
  leg: ['Tibialis posterior', 'FDL', 'Lumbar paraspinals, L3–4', 'Lumbar paraspinals, L5–S1']
};
function renderChips() {
  const ch = $('chips'); ch.innerHTML = '<span class="lab">Deep and axial muscles</span>';
  for (const n of CHIP_MUSCLES[st.limb || 'arm']) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (st.emg && st.emg[st.side][n] && st.emg[st.side][n].read ? ' done' : '');
    b.textContent = n; b.setAttribute('aria-pressed', String(st.muscle === n)); b.title = muscleLabel(MBY[n]);
    b.onclick = () => selectMuscle(n);
    ch.appendChild(b);
  }
}
function buildMuscleSelect() {
  const sel = $('musc-select'); sel.innerHTML = '';
  sel.appendChild(Object.assign(document.createElement('option'), { value: '', textContent: 'Muscle…' }));
  let grp = null, last = '';
  for (const m of MUSCLES) {
    if (m.group !== last) { last = m.group; grp = Object.assign(document.createElement('optgroup'), { label: m.group }); sel.appendChild(grp); }
    grp.appendChild(Object.assign(document.createElement('option'), { value: m.name, textContent: `${m.name} (${muscleLabel(m)})` }));
  }
  sel.onchange = () => { if (sel.value) selectMuscle(sel.value); };
}
function syncMuscleClasses() {
  for (const n in shapes) for (const p of shapes[n]) {
    p.classList.toggle('done', !!(st.emg && st.emg[st.side][n] && st.emg[st.side][n].read));
    p.classList.toggle('sel', st.muscle === n);
  }
}
// overlay: electrodes for the chosen conduction study, or the needle in the chosen muscle
function drawOverlay() {
  const ov = { ant: $('ov-ant'), post: $('ov-post') };
  ov.ant.innerHTML = ''; ov.post.innerHTML = '';
  const at = (pos) => { const [s, x, y] = pos; return [s, s === 'post' ? AW - x : x, y]; };
  const label = (g, x, y, text, s) => { const right = s === 'ant'; /* labels point away from the trunk */ E('text', { x: x + (right ? 19 : -19), y: y + 6, 'text-anchor': right ? 'start' : 'end', class: 'elab' }, g, text); };
  $('figkey').innerHTML = st.mode === 'emg'
    ? ''
    : '';
  if (st.mode === 'ncs' && st.study && NV[st.study]) {
    const [s, runs] = NV[st.study];
    // stretches that run behind bone or the far side of the limb are drawn faded, as if seen through it
    for (const [pts, isDeep, v = s] of runs) if (!isDeep) E('path', { d: nervePath(pts, v), class: 'nerve', stroke: 'var(--panel)', 'stroke-width': 6.5, opacity: .9 }, ov[v]);
    for (const [pts, isDeep, v = s] of runs) E('path', { d: nervePath(pts, v), class: 'nerve', stroke: '#d99a00', 'stroke-width': 3.2, opacity: isDeep ? .45 : 1 }, ov[v]);
  }
  if (st.mode === 'ncs' && st.study) {
    const S = NCS.STUDIES[st.study], cur = ncsEntry(st.study);
    const [rs, rx, ry] = at(S.recPos);
    const rg = E('g', { 'pointer-events': 'none' }, ov[rs]);
    E('rect', { x: rx - 9, y: ry - 9, width: 18, height: 18, rx: 4, fill: '#18202b', stroke: '#fff', 'stroke-width': 2 }, rg);
    label(rg, rx, ry, 'Record: ' + S.rec, rs);
    const sites = S.kind === 'motor' ? S.sites.map((s, i) => [s.pos, s.name, i]) : [[S.stimPos, S.stim, 0]];
    for (const [pos, name, i] of sites) {
      const [s, x, y] = at(pos);
      const g = E('g', { class: 'stim' + (cur.done.includes(i) ? ' done' : ''), tabindex: 0, role: 'button', 'aria-label': `Stimulate at ${name}` }, ov[s]);
      E('title', {}, g, `Stimulate at ${name}`);
      E('circle', { cx: x, cy: y, r: 14 }, g);
      E('path', { d: `M ${x + 2} ${y - 9.5} L ${x - 5} ${y + 1.5} L ${x} ${y + 1.5} L ${x - 2} ${y + 9.5} L ${x + 5} ${y - 1.5} L ${x} ${y - 1.5} Z`, fill: '#3d2b00', 'pointer-events': 'none' }, g);
      label(g, x, y, name, s);
      g.addEventListener('click', () => stimulate(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stimulate(i); } });
    }
  }
  if (st.mode === 'emg') {
    // deep and axial muscles are chosen from the list under the figure; the needle is still drawn where it goes in
    if (st.muscle) for (const s of ['ant', 'post']) {
      const p = MPOS[s][st.muscle]; if (!p) continue;
      const [x, y] = p, g = E('g', { 'pointer-events': 'none' }, ov[s]);
      E('line', { x1: x + 26, y1: y - 30, x2: x, y2: y, stroke: '#18202b', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, g);
      E('rect', { x: x + 22, y: y - 40, width: 12, height: 9, rx: 2, transform: `rotate(-49 ${x + 28} ${y - 35})`, fill: '#18202b', stroke: '#fff', 'stroke-width': 1.6 }, g);
    }
  }
}

// ===================== nerve conduction =====================
const NCS_GROUPS = {
  arm: [['Motor', [['medM', 'Median (APB)'], ['ulnM', 'Ulnar (ADM)'], ['ulnFDI', 'Ulnar (FDI)'], ['radM', 'Radial (EIP)'], ['mcnM', 'Musculocutaneous (biceps)'], ['axnM', 'Axillary (deltoid)']]],
    ['Sensory', [['medS', 'Median, digit 2'], ['ulnS', 'Ulnar, digit 5'], ['radS', 'Superficial radial'], ['labc', 'LABC'], ['mabc', 'MABC'], ['duc', 'Dorsal ulnar cutaneous'], ['medP', 'Median palmar'], ['ulnP', 'Ulnar palmar']]]],
  leg: [['Motor', [['perM', 'Peroneal (EDB)'], ['perTA', 'Peroneal (tibialis anterior)'], ['tibM', 'Tibial (abductor hallucis)']]],
    ['Sensory', [['sur', 'Sural'], ['spS', 'Superficial peroneal']]]]
};
const SHORT = Object.fromEntries([...NCS_GROUPS.arm, ...NCS_GROUPS.leg].flatMap(g => g[1]));
function renderNcsPick() {
  const el = $('ncs-pick'); el.innerHTML = '';
  for (const [g, list] of NCS_GROUPS[st.limb || 'arm']) {
    const row = document.createElement('div'); row.className = 'pgroup';
    row.innerHTML = `<span class="plab">${g}</span><div class="btns" role="group" aria-label="${g} studies"></div>`;
    for (const [k, t] of list) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn' + (st.ncs && st.ncs[st.side][k] && st.ncs[st.side][k].done.length ? ' done' : '');
      b.textContent = t; b.setAttribute('aria-pressed', String(st.study === k));
      b.onclick = () => { st.study = k; if (st.auto) { autoStudy(k); return; } renderNcsPick(); drawOverlay(); drawNcs(); };
      row.lastChild.appendChild(b);
    }
    el.appendChild(row);
  }
}
function ncsEntry(key, side = st.side) {
  const s = st.ncs[side];
  if (!s[key]) s[key] = { res: NCS.run(ncsParams(st.c, side, key), key), done: [], f: false, order: 0 };
  return s[key];
}
// display noise and the stimulus artefact (not part of the measurement)
function displayTrace(y, seed, sd, art) {
  const r = NCS.rng(seed), out = new Float64Array(y.length);
  for (let i = 0; i < y.length; i++) {
    const t = i * NCS.DT;
    // brief positive (downward) shock artifact with a small negative overshoot back to baseline
    out[i] = y[i] + sd * (r() + r() + r() - 1.5) + (t < 0.15 ? -art : t < 0.5 ? 0.3 * art * (1 - (t - 0.15) / 0.35) : 0);
  }
  return out;
}
// Auto mode: one click runs the whole study (every stimulation site, and F waves where the study has them)
function autoStudy(k) {
  const S = NCS.STUDIES[k], cur = ncsEntry(k);
  const n = S.kind === 'motor' ? S.sites.length : 1;
  for (let i = 0; i < n; i++) if (!cur.done.includes(i)) cur.done.push(i);
  if (S.F) cur.f = true;
  if (!cur.order) cur.order = ++order;
  anim = null;
  renderNcsPick(); drawOverlay(); drawNcs(); renderReport(); renderTally();
}
function setAuto(on) {
  st.auto = on;
  $('run-manual').setAttribute('aria-pressed', String(!on)); $('run-auto').setAttribute('aria-pressed', String(on));
  // auto shows the machine's needle readings; manual goes back to grading them yourself
  st.selfGrade = !on;
  if (on && st.study && st.mode === 'ncs') autoStudy(st.study);
  if (on && st.muscle) autoMuscle();
  if (st.muscle) { drawReadings(); drawMuap(); }
  renderReport();
}
$('run-manual').onclick = () => setAuto(false);
$('run-auto').onclick = () => setAuto(true);
let anim = null;
function stimulate(i) {
  if (!st.study) return;
  const cur = ncsEntry(st.study);
  if (!cur.done.includes(i)) cur.done.push(i);
  if (!cur.order) cur.order = ++order;
  anim = { i, t0: performance.now(), dur: REDUCED ? 0 : 380 };
  drawNcs(); drawOverlay(); renderNcsPick(); renderTally();
  requestAnimationFrame(stepAnim);
}
function stepAnim() {
  if (!anim) return;
  const fr = anim.dur ? Math.min(1, (performance.now() - anim.t0) / anim.dur) : 1;
  const row = rowEls[anim.i];
  if (row) row.path.setAttribute('d', row.draw(fr));
  if (fr < 1) { requestAnimationFrame(stepAnim); return; }
  anim = null; drawNcs(); renderReport();
}
let rowEls = [];
function drawNcs() {
  const live = !!(st.c && st.study);
  $('ncs-empty').classList.toggle('hidden', live);
  $('ncs-live').classList.toggle('hidden', !live);
  if (!live) { $('ncs-sub').textContent = ''; return; }
  const S = NCS.STUDIES[st.study], cur = ncsEntry(st.study), res = cur.res, side = st.side === 'R' ? 'right' : 'left';
  $('h-mach').textContent = S.name + (S.kind === 'motor' ? '' : ' (SNAP)');
  $('ncs-sub').textContent = S.kind === 'motor' ? `recording ${S.rec} · ${side}` : `${S.stim.toLowerCase()} → ${S.rec.toLowerCase()} · ${S.len / 10} cm · ${S.ortho ? 'orthodromic' : 'antidromic'} · ${side}`;
  // stimulate buttons
  const bt = $('ncs-btns'); bt.innerHTML = '';
  const sites = S.kind === 'motor' ? S.sites.map(s => s.name) : [S.stim];
  sites.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.innerHTML = ICON.bolt; b.append(n); b.onclick = () => stimulate(i); bt.appendChild(b); });
  if (S.F) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = 'F waves'; b.onclick = () => { cur.f = true; if (!cur.order) cur.order = ++order; drawNcs(); renderReport(); renderTally(); }; bt.appendChild(b); }
  // traces
  const svg = $('ncs-plot'); svg.innerHTML = ''; rowEls = [];
  const motor = S.kind === 'motor';
  const rows = motor ? res.sites.map((s, i) => ({ y: s.y, m: s.m, name: s.site.name, i })) : [{ y: res.y, m: res.m, name: S.stim, i: 0 }];
  const X0 = 124, W = 466, win = motor ? (res.win || S.window) : 10, ppm = W / win, rowH = motor ? 84 : 150, top = 8, div = motor ? 22 : 30;
  const H = top + rows.length * rowH + 26;
  svg.setAttribute('viewBox', `0 0 600 ${H}`);
  let mx = 0; for (const r of rows) for (const v of r.y) mx = Math.max(mx, v);
  const g = motor ? pickGain(mx, [0.5, 1, 2, 5, 10], 2.7) : pickGain(mx, [5, 10, 20, 50], 3.3);
  const step = motor ? (win > 40 ? 5 : 3) : 1;
  for (let t = 0; t <= win + 1e-9; t += step) E('line', { x1: X0 + t * ppm, x2: X0 + t * ppm, y1: top, y2: top + rows.length * rowH, stroke: 'var(--grid)' }, svg);
  for (const r of rows) {
    const base = top + r.i * rowH + rowH - 14, rt = top + r.i * rowH;
    E('line', { x1: X0, x2: X0 + W, y1: base, y2: base, stroke: 'var(--line)' }, svg);
    for (let d = 1; d * div < rowH - 16; d++) E('line', { x1: X0, x2: X0 + W, y1: base - d * div, y2: base - d * div, stroke: 'var(--grid)', 'stroke-dasharray': '2 4' }, svg);
    const done = cur.done.includes(r.i), animating = anim && anim.i === r.i;
    const lab = E('g', { class: 'stimlab', tabindex: 0, role: 'button', 'aria-label': `Stimulate at ${r.name}` }, svg);
    E('rect', { x: 0, y: base - 50, width: X0 - 6, height: 54, fill: 'transparent' }, lab);
    E('path', { d: BOLT_D, transform: `translate(4 ${base - 42}) scale(.8)`, fill: '#e0a000', stroke: '#7a5a00', 'stroke-width': 1 }, lab);
    E('text', { x: 21, y: base - 30, 'font-size': 13.5, 'font-weight': 600, fill: 'var(--ink)', class: 'sl' }, lab, r.name);
    E('text', { x: 4, y: base - 12, 'font-size': 12.5, fill: 'var(--muted)', 'font-family': 'var(--font-mono)' }, lab,
      !done || animating ? 'not stimulated' : !r.m ? 'no response' : motor ? `${fmt(r.m.onset)} ms ${fmt(r.m.amp)} mV` : `${fmt(r.m.peakLat, 2)} ms ${fmt(r.m.amp)} µV`);
    lab.addEventListener('click', () => stimulate(r.i));
    lab.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stimulate(r.i); } });
    if (!done) continue;
    const yd = displayTrace(r.y, hashStr(st.c.id + st.side + st.study + r.i), motor ? 0.012 : 0.5, 0.12 * g);
    const draw = fr => pathFrom(fr >= 1 ? yd : yd.slice(0, Math.max(2, Math.round(yd.length * fr))), NCS.DT, X0, ppm, base, div / g, rt + 2, base + 12, 2);
    const path = E('path', { d: draw(animating ? 0 : 1), fill: 'none', stroke: 'var(--trace)', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, svg);
    rowEls[r.i] = { path, draw };
    if (r.m && !animating) {
      const xo = X0 + r.m.onset * ppm;
      E('line', { x1: xo, x2: xo, y1: base + 2, y2: base + 10, stroke: 'var(--accent)', 'stroke-width': 2 }, svg);
      E('circle', { cx: X0 + r.m.peakLat * ppm, cy: Math.max(rt + 2, base - r.m.amp * div / g), r: 3.2, fill: 'var(--accent)' }, svg);
    }
  }
  E('text', { x: X0, y: H - 6, 'font-size': 12, fill: 'var(--muted)', 'font-family': 'var(--font-mono)' }, svg, `${g} ${motor ? 'mV' : 'µV'}/div · ${step} ms/div`);
  ncsTable(S, cur);
  const R = S.ref;
  $('ncs-ref').textContent = motor
    ? `Reference: ${R.amp ? `amplitude ≥${R.amp} mV · ` : 'amplitude: compare with the other side · '}${S.sites.length > 1 ? 'distal ' : ''}latency ≤${R.dl} ms${R.cv ? ` · velocity ≥${R.cv} m/s` : ''}${R.f ? ` · F ≤${R.f} ms` : ''}`
    : `Reference: amplitude ≥${R.amp} µV · peak latency ≤${R.pl} ms${st.study === 'mabc' ? ' · compare with the other side' : ''}${S.ortho ? ' · median minus ulnar palmar peak latency <0.4 ms' : ''}`;
  $('fw').classList.toggle('hidden', !cur.f);
  if (S.sites && S.sites.length) $('fw-h').textContent = `F waves (12 stimuli at the ${S.sites[0].name.toLowerCase()})`;
  if (cur.f) drawF(S, res);
}
// segment rows between consecutive stimulated sites
function motorRows(S, cur, side) {
  const res = cur.res, idx = cur.done.slice().sort((a, b) => a - b), out = [];
  let prev = null;
  for (const i of idx) {
    const s = res.sites[i], m = s.m, row = { site: s.site.name, m, i };
    if (prev !== null) {
      const a = res.sites[prev], len = S.segs.slice(a.site.k, s.site.k).reduce((t, x) => t + x.len, 0);
      row.seg = `${a.site.name} → ${s.site.name}`; row.len = len;
      row.cv = a.m && m && m.onset > a.m.onset ? len / (m.onset - a.m.onset) : null;
      row.drop = a.m ? (m ? 1 - m.amp / a.m.amp : 1) : null;
    }
    out.push(row); prev = i;
  }
  return out;
}
function flags(S, key, side, r) { // r: {m, i, cv, drop}
  const R = S.ref, f = {};
  const other = (() => { const o = st.ncs[side === 'R' ? 'L' : 'R'][key]; if (!o || !o.done.includes(r.i)) return null; const m = S.kind === 'motor' ? o.res.sites[r.i].m : o.res.m; return m ? m.amp : 0; })();
  if (S.kind === 'motor') {
    f.lat = r.i === 0 && r.m && r.m.onset > R.dl;
    f.amp = !r.m || (r.i === 0 && R.amp && r.m.amp < R.amp) || (!R.amp && other !== null && r.m.amp < 0.5 * other);
    f.cv = r.cv !== null && r.cv !== undefined && R.cv && r.cv < R.cv;
    f.drop = r.drop !== null && r.drop !== undefined && r.drop >= 0.2;
  } else {
    f.lat = r.m && r.m.peakLat > R.pl;
    f.amp = !r.m || r.m.amp < R.amp || (other !== null && r.m.amp < 0.5 * other);
  }
  return f;
}
// a value cell, red when abnormal; with ref, the reference limit follows an abnormal value in grey italics
const B = (on, t, ref) => `<td class="n${on ? ' bad' : ''}">${t}${on && ref ? ` <span class="ref">${ref}</span>` : ''}</td>`;
function ncsTable(S, cur) {
  const t = $('ncs-tab');
  if (!cur.done.length) { t.innerHTML = ''; return; }
  if (S.kind === 'motor') {
    t.innerHTML = '<thead><tr><th>Site</th><th>Latency</th><th>Amplitude</th><th>Segment</th><th>Distance</th><th>Velocity</th><th>Amp. change</th></tr></thead><tbody>' +
      motorRows(S, cur, st.side).map(r => { const f = flags(S, st.study, st.side, r); return `<tr><td>${r.site}</td>${B(f.lat, r.m ? fmt(r.m.onset) + ' ms' : 'NR')}${B(f.amp, r.m ? fmt(r.m.amp) + ' mV' : '—')}<td>${r.seg || ''}</td><td class="n">${r.len ? fmt(r.len / 10, 0) + ' cm' : ''}</td>${B(f.cv, r.seg ? (r.cv ? fmt(r.cv, 0) + ' m/s' : '—') : '')}${B(f.drop, r.seg && r.drop !== null ? (r.drop > 0 ? '−' : '+') + Math.abs(Math.round(r.drop * 100)) + '%' : '')}</tr>`; }).join('') + '</tbody>';
  } else {
    const m = cur.res.m, f = flags(S, st.study, st.side, { m, i: 0 });
    t.innerHTML = `<thead><tr><th>Stimulate</th><th>Record</th><th>Peak latency</th><th>Amplitude</th><th>Distance</th><th>Velocity (onset)</th></tr></thead><tbody><tr><td>${S.stim}</td><td>${S.rec}</td>${B(f.lat, m ? fmt(m.peakLat, 2) + ' ms' : 'NR')}${B(f.amp, m ? fmt(m.amp) + ' µV' : 'absent')}<td class="n">${S.len / 10} cm</td><td class="n">${m ? fmt(m.cv, 0) + ' m/s' : '—'}</td></tr></tbody>`;
  }
}
function drawF(S, res) {
  const svg = $('f-plot'), f = res.f; svg.innerHTML = '';
  const X0 = 8, W = 314, win = 60, ppm = W / win, rowH = 20.5, top = 8, g = 0.1, div = 14, FAMP = 2.5;
  for (let i = 0; i <= win; i += 5) E('line', { x1: X0 + i * ppm, x2: X0 + i * ppm, y1: top, y2: top + f.n * rowH, stroke: 'var(--grid)' }, svg);
  const M = res.sites[0].y, dt = 0.05, N = Math.round(win / dt), mmax = Math.max(1e-6, ...M);
  f.trials.forEach((tr, k) => {
    const base = top + k * rowH + 14, y = new Float64Array(N), mw = new Float64Array(N);
    for (let i = 0; i < N; i++) { const j = Math.round(i * dt / NCS.DT); mw[i] = j < M.length ? M[j] / mmax : 0; }
    for (const [L, a] of tr) for (let i = Math.max(0, Math.floor(L / dt)); i < N && i * dt - L < 14; i++) y[i] += FAMP * a * NCS.motorUnitWave(i * dt - L);
    const iM = Math.round(18 / dt);
    E('path', { d: pathFrom(mw.slice(0, iM), dt, X0, ppm, base, 11), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1 }, svg);
    E('path', { d: pathFrom(y.slice(iM), dt, X0 + 18 * ppm, ppm, base, div / g, base - rowH + 1, base + 6), fill: 'none', stroke: 'var(--trace)', 'stroke-width': 1.3 }, svg);
  });
  if (f.min !== null) { const mx = X0 + f.min * ppm; E('line', { x1: mx, x2: mx, y1: top, y2: top + f.n * rowH, stroke: 'var(--accent)', 'stroke-width': 1.5 }, svg); }
  E('text', { x: X0, y: 296, 'font-size': 12, fill: 'var(--muted)', 'font-family': 'var(--font-mono)' }, svg, `${g} mV/div · 5 ms/div · M wave grey`);
  $('fkv').innerHTML = `<dt>Minimum latency</dt><dd class="${f.min === null || f.min > S.ref.f ? 'bad' : ''}">${f.min === null ? 'absent' : fmt(f.min) + ' ms'}</dd><dt>Persistence</dt><dd class="${f.persist < f.n / 2 ? 'bad' : ''}">${f.persist}/${f.n}</dd><dt>Reference</dt><dd>≤${S.ref.f} ms</dd>`;
}

// ===================== needle EMG =====================
// sensitivity in mV/div: 50 uV/div at rest, as usually used for spontaneous activity [P&S]; 200 uV/div for
// voluntary activity and MUAP analysis
const em = { eff: 0, sound: false, paused: REDUCED, cur: null, ui: 0, gainRest: 0.05, gainAct: 0.2, blank: false, lastT: 0 };
let restSig = null, actSig = null, curSig = null, ins = null;
function emgEntry() { return st.muscle ? st.emg[st.side][st.muscle] : null; }
function selectMuscle(name) {
  if (!st.c) return;
  if (st.mode !== 'emg') setMode('emg');
  st.muscle = name;
  let e = st.emg[st.side][name];
  if (!e) {
    const r = EMG.rng(hashStr(st.c.id + st.side + name));
    e = st.emg[st.side][name] = { nx: 0.45 + r() * (EMG.W - 0.9), ny: 0.4 + r() * (EMG.H - 0.8), act: false, order: ++order, user: {} };
    // first insertion lands beside a fibre of the first unit to be recruited, so minimal effort shows one close unit
    const S0 = emgStudy(st.c, st.side, MBY[name], e.nx, e.ny).S;
    const first = EMG.recruit(S0, 1).firing.map(f => f.u).sort((a, b) => S0.M.units[a].rank - S0.M.units[b].rank);
    for (const u of first) if (placeNear(S0, e, u)) break;
  }
  em.eff = 0; syncEff();
  // The first time a muscle is needled the monitor is blank: no spontaneous activity or insertional burst is shown
  // until the needle is moved (Space or the pad) or the patient is asked to contract.
  em.blank = !e.read && !st.auto;
  $('musc-select').value = name;
  emgCompute(true);
  if (st.auto) autoMuscle();
  syncMuscleClasses(); renderChips(); drawOverlay(); renderReport(); renderTally();
}
// Auto mode: the muscle is examined at rest and with effort at once, and the machine's readings are shown
function autoMuscle() {
  const e = emgEntry(); if (!e) return;
  if (em.blank) { em.blank = false; emgCompute(true); }
  e.act = true; e.read = em.cur.read;
  drawReadings(); drawMuap();
}
// Amplitude trigger, as on the machine: a firing unit is captured when its main (negative, drawn upward) peak
// crosses the red trigger line (0.2 mV, one division at 200 µV/div) and its rise time is 0.5 ms or less, the
// usual acceptance criterion for a unit close enough to measure. A 0.6 mV line missed most small myopathic
// units (in this model about half of needle spots in an affected muscle had none above it). Large reinnervated
// units cross it more easily, as on a real machine.
const TRIG = 0.2, RISE_MAX = 0.5; // mV, ms
// The normal range drawn on the triggered-unit panel keeps the earlier, stricter 0.6 mV criterion, which samples
// only units with the needle close to them. At 0.2 mV normal muscle also yields some distant, short units
// (~4 ms), which would widen the normal range enough to hide short myopathic units.
const NORM_TRIG = 0.6;
const peakOf = y => { let m = 0; for (const v of y) if (v > m) m = v; return m; };
function computeTrig(target) {
  const keep = em.trig && em.trig.length ? em.trig[em.ui % em.trig.length].u : undefined;
  em.trig = null; em.ui = 0;
  if (!em.cur || em.eff <= 0 || !actSig) return;
  const S = em.cur.S, out = [];
  for (const { u } of actSig.rec.firing) { const ui = EMG.unitInfo(S, u); if (ui.m && peakOf(ui.y) >= TRIG && ui.rise <= RISE_MAX) out.push(ui); }
  out.sort((a, b) => a.rise - b.rise || b.m.pp - a.m.pp); // sharpest (closest) first
  em.trig = out;
  const want = target !== undefined ? target : keep, k = out.findIndex(x => x.u === want);
  if (k >= 0) em.ui = k;
}
// Put the needle beside a muscle fibre of unit u (0.01-0.03 mm away), away from the edges of the model patch,
// at the spot (of up to 10 tried, in random order) where the unit's peak is highest, as when the needle is
// adjusted for the sharpest unit. Returns false if the unit cannot be made to cross the trigger line.
function placeNear(S, e, u) {
  const m = 0.3, fib = [];
  S.M.fibres.forEach((f, i) => { const s = S.F[i]; if (s.owner === u && !s.dead && !s.necrotic && f.x > m && f.x < EMG.W - m && f.y > m && f.y < EMG.H - m) fib.push(f); });
  for (let i = fib.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [fib[i], fib[j]] = [fib[j], fib[i]]; }
  const ox = S.p.nx, oy = S.p.ny;
  let best = null;
  for (const f of fib.slice(0, 10)) {
    const a = Math.random() * Math.PI * 2, d = 0.01 + Math.random() * 0.02, x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d;
    S.p.nx = x; S.p.ny = y;
    const pk = peakOf(EMG.muapTrace(EMG.unitFibres(S, u), null));
    if (!best || pk > best[0]) best = [pk, x, y];
  }
  S.p.nx = ox; S.p.ny = oy;
  if (!best || best[0] < TRIG) return false;
  e.nx = best[1]; e.ny = best[2];
  return true;
}
function emgCompute(insert, target) {
  const e = emgEntry(); if (!e) return;
  const r = emgStudy(st.c, st.side, MBY[st.muscle], e.nx, e.ny);
  em.cur = r; if (!em.blank) e.read = r.read; // nothing is graded until the needle has been moved or the patient asked to contract
  em.lastT = clock.now(); // a new needle position starts a new recording
  restSig = em.blank ? EMG.blankSignal() : EMG.restSignal(r.S, 2, null);
  actSig = em.eff > 0 ? EMG.activeSignal(r.S, em.eff, 2) : null;
  computeTrig(target);
  drawPad();
  ins = null;
  if (insert && em.eff === 0 && !em.blank) {
    const t = (clock.now() + 15) % 2000, sig = EMG.restSignal(r.S, 2, null, t);
    ins = { sig, left: sig.insLen + 60, last: clock.now() };
    useSignal(sig);
  } else useSignal(em.eff ? actSig : restSig);
  emgPanel();
}
function emgPanel() {
  const live = !!(st.c && st.muscle && em.cur);
  $('emg-empty').classList.toggle('hidden', live);
  $('emg-live').classList.toggle('hidden', !live);
  if (!live) { $('emg-sub').textContent = ''; return; }
  const m = MBY[st.muscle];
  $('emg-sub').textContent = `${st.side === 'R' ? 'Right' : 'Left'} ${st.muscle} · ${muscleLabel(m)}`;
  drawMuap(); drawReadings();
}
// effort slider: 0–100 % of maximal voluntary force; the model recruits units in size order to meet it
const effWord = v => v === 0 ? 'At rest' : v < 12 ? 'Minimal' : v < 50 ? 'Moderate' : v < 90 ? 'Strong' : 'Maximal';
function syncEff() { const v = Math.round(em.eff * 100); $('eff').value = v; $('eff-out').textContent = v ? `${v}% · ${effWord(v)}` : 'At rest'; syncGainSel(); syncInsBtn(); }
let effPending = false;
function applyEffort() {
  effPending = false;
  if (!em.cur) return;
  const e = emgEntry();
  if (em.eff > 0) { e.act = true; actSig = EMG.activeSignal(em.cur.S, em.eff, 2); ins = null; computeTrig(); useSignal(actSig); }
  else useSignal(restSig);
  drawPad(); drawMuap(); drawReadings(); renderReport();
}
$('eff').addEventListener('input', () => {
  const wasRest = em.eff === 0;
  em.eff = +$('eff').value / 100; syncEff();
  if (!em.cur) return;
  if (em.blank && em.eff > 0) { unblank(); emgCompute(false); applyEffort(); renderReport(); return; }
  if (wasRest !== (em.eff === 0) || !effPending) { effPending = true; requestAnimationFrame(applyEffort); }
});
// sensitivity (per vertical division). Fixed, not auto-scaled, so a large or small unit looks large or small.
// Rest and activity keep separate settings, as on a machine: 50 µV/div at rest, 200 µV/div for voluntary activity.
const GAINS = [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2];
const gainText = g => g < 1 ? Math.round(g * 1000) + ' µV/div' : g + ' mV/div';
$('gain-sel').innerHTML = GAINS.map(g => `<option value="${g}">${gainText(g)}</option>`).join('');
function syncGainSel() { $('gain-sel').value = String(em.eff > 0 ? em.gainAct : em.gainRest); }
$('gain-sel').onchange = () => { const g = +$('gain-sel').value; if (em.eff > 0) em.gainAct = g; else em.gainRest = g; if (curSig) useSignal(curSig); drawMuap(); };
function unblank() { if (!em.blank) return; em.blank = false; setTimeout(() => { syncMuscleClasses(); renderChips(); renderTally(); }); }
function insertNeedle() {
  const e = emgEntry(); if (!e) return;
  unblank();
  const a = Math.random() * Math.PI * 2, d = 0.12 + Math.random() * 0.12;
  e.nx = Math.max(0.25, Math.min(EMG.W - 0.25, e.nx + Math.cos(a) * d));
  e.ny = Math.max(0.25, Math.min(EMG.H - 0.25, e.ny + Math.sin(a) * d));
  emgCompute(true); renderReport();
}
// During voluntary effort: move the needle beside a fibre of a unit that is firing, so that unit is close
// and sharp. Each press takes the next firing unit in recruitment order, so repeated presses sample
// different units, as when the needle is adjusted to find units at minimal effort.
function findUnit() {
  const e = emgEntry(); if (!e || !em.cur || em.eff <= 0) return;
  const S = em.cur.S, firing = EMG.recruit(S, em.eff).firing.map(f => f.u).sort((a, b) => S.M.units[a].rank - S.M.units[b].rank);
  const start = firing.indexOf(em.lastFound) + 1;
  for (let k = 0; k < firing.length; k++) {
    const u = firing[(start + k) % firing.length];
    if (placeNear(S, e, u)) { em.lastFound = u; emgCompute(false, u); renderReport(); return; }
  }
  $('sc-lbl').textContent = `${Math.round(em.eff * 100)}% effort · no firing unit to find`;
}
function spaceAction() { if (em.eff > 0) findUnit(); else insertNeedle(); }
function syncInsBtn() { $('ins').innerHTML = em.eff > 0 ? 'Find a new unit <kbd>Space</kbd>' : 'Move needle <kbd>Space</kbd>'; $('ins').title = em.eff > 0 ? 'Move the needle beside another firing motor unit (Space)' : 'Move the needle to sample another spot (Space)'; }
$('ins').onclick = () => spaceAction();
$('nextunit').onclick = () => { if (!em.trig || !em.trig.length) return; em.ui = (em.ui + 1) % em.trig.length; drawMuap(); };
// needle pad: the 2.4 x 1.6 mm patch of muscle the model holds, seen end-on. Units are not shown: you find them
// by moving the needle until a unit crosses the trigger line, as at the machine.
const PADK = 100; // pad units per mm
function drawPad() {
  const svg = $('pad'), e = emgEntry(); svg.innerHTML = '';
  for (let x = 40; x < 240; x += 40) E('line', { x1: x, x2: x, y1: 0, y2: 160, stroke: '#21352a' }, svg);
  for (let y = 40; y < 160; y += 40) E('line', { x1: 0, x2: 240, y1: y, y2: y, stroke: '#21352a' }, svg);
  if (!e) return;
  const hit = !!(em.trig && em.trig.length && em.eff > 0);
  const cx = e.nx * PADK, cy = e.ny * PADK;
  E('circle', { cx, cy, r: 0.45 * PADK, fill: 'none', stroke: 'rgba(126,240,162,.25)', 'stroke-dasharray': '3 4' }, svg); // pick-up radius
  E('circle', { cx, cy, r: 7, fill: hit ? '#e5483b' : '#7ef0a2', stroke: '#fff', 'stroke-width': 1.5 }, svg);
  svg.setAttribute('aria-valuetext', `${e.nx.toFixed(2)} mm across, ${e.ny.toFixed(2)} mm down${hit ? ', unit triggered' : ''}`);
  const stt = $('pad-st');
  stt.classList.toggle('hit', hit);
  stt.textContent = em.eff <= 0 ? 'Drag the dot, or use the arrow keys, to move the needle in small steps. Ask for effort to look for units.'
    : hit ? `Measuring ${em.trig.length} unit${em.trig.length === 1 ? '' : 's'}.`
    : 'No unit crosses the red trigger line. Move the needle closer to one.';
}
let padBusy = false, padDrag = false;
function padMove(nx, ny, done) {
  const e = emgEntry(); if (!e) return;
  if (done) unblank();
  e.nx = Math.max(0.25, Math.min(EMG.W - 0.25, nx)); e.ny = Math.max(0.25, Math.min(EMG.H - 0.25, ny));
  if (em.eff > 0 || done) { // live while the patient contracts; at rest, recompute when the needle stops (insertional burst)
    if (padBusy && !done) return;
    padBusy = true;
    requestAnimationFrame(() => { padBusy = false; emgCompute(em.eff === 0); if (done) renderReport(); });
  } else drawPad();
}
function padPoint(ev) { const r = $('pad').getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * 2.4, (ev.clientY - r.top) / r.height * 1.6]; }
$('pad').addEventListener('pointerdown', ev => { if (!emgEntry()) return; padDrag = true; $('pad').setPointerCapture(ev.pointerId); padMove(...padPoint(ev), false); });
$('pad').addEventListener('pointermove', ev => { if (padDrag) padMove(...padPoint(ev), false); });
$('pad').addEventListener('pointerup', ev => { if (!padDrag) return; padDrag = false; padMove(...padPoint(ev), true); });
$('pad').addEventListener('keydown', ev => {
  const e = emgEntry(); if (!e) return;
  const d = ev.shiftKey ? 0.1 : 0.03, mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[ev.key];
  if (!mv) return;
  ev.preventDefault(); ev.stopPropagation();
  padMove(e.nx + mv[0], e.ny + mv[1], true);
});
const isTyping = t => t && (t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !['range', 'checkbox'].includes(t.type)));
document.addEventListener('keydown', e => {
  if (st.mode !== 'emg' || !st.muscle || e.key !== ' ' || isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey || $('guide').open) return;
  if (e.target && e.target.closest && e.target.closest('.stim, .stimlab, .tgt')) return;
  e.preventDefault();
  if (!e.repeat) spaceAction();
}, true);
document.addEventListener('keyup', e => { if (st.mode === 'emg' && st.muscle && e.key === ' ' && !isTyping(e.target) && !$('guide').open) e.preventDefault(); }, true);
function emgStop() { audio.stop(true); em.cur = st.muscle ? em.cur : null; curSig = st.muscle ? curSig : null; }
function emgStart() { if (em.sound && curSig) audio.start(curSig); }

// scope
const sweepC = $('sweep'), sctx = sweepC.getContext('2d'), stripC = $('strip'), tctx = stripC.getContext('2d');
let gain = 0.05, stripBase = null;
function useSignal(sig) {
  curSig = sig;
  if (!sig) return;
  gain = em.eff === 0 ? em.gainRest : em.gainAct;
  const gl = gainText(gain);
  $('sc-gain').textContent = gl + ' · 10 ms/div'; $('sc-gain2').textContent = gl + ' · 200 ms/div';
  if (em.eff > 0) {
    const r = sig.rec, vis = em.cur ? em.cur.SM.vis.map(v => v.u) : [];
    const nvis = r.firing.filter(f => vis.includes(f.u)).length;
    const topu = r.firing.slice().sort((a, b) => b.rate - a.rate)[0];
    const lvl = `${Math.round(em.eff * 100)}% effort`;
    $('sc-lbl').textContent = r.firing.length ? `${lvl} · ${nvis} unit${nvis === 1 ? '' : 's'} firing near the needle` : `${lvl} · no voluntary units`;
  } else if (em.blank) $('sc-lbl').textContent = 'Needle in the muscle · move the needle (Space) or ask for effort to start recording';
  else $('sc-lbl').textContent = ins && sig === ins.sig ? 'At rest · needle just moved' : 'At rest';
  const c = document.createElement('canvas'); c.width = stripC.width; c.height = stripC.height;
  const ctx = c.getContext('2d');
  drawGrid(ctx, c.width, c.height, 10, 4);
  plotMinMax(ctx, sig.buf, 0, sig.buf.length, c.width, c.height, gain, '#7ef0a2', 4);
  stripBase = c;
  if (em.sound && st.mode === 'emg') audio.start(sig);
}
function drawGrid(ctx, w, h, nx, ny) {
  ctx.fillStyle = '#0f1a14'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#21352a'; ctx.lineWidth = 1;
  for (let i = 1; i < nx; i++) { ctx.beginPath(); ctx.moveTo(i * w / nx, 0); ctx.lineTo(i * w / nx, h); ctx.stroke(); }
  for (let j = 1; j < ny; j++) { ctx.beginPath(); ctx.moveTo(0, j * h / ny); ctx.lineTo(w, j * h / ny); ctx.stroke(); }
  ctx.strokeStyle = '#2f4a3a'; ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
}
function plotMinMax(ctx, buf, i0, i1, w, h, g, col, divsY, xmax) {
  const n = i1 - i0, per = n / w, mid = h / 2, k = (h / divsY) / g;
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
  const xm = xmax === undefined ? w : xmax;
  for (let x = 0; x < xm; x++) {
    const a = i0 + Math.floor(x * per), b = Math.min(i1, i0 + Math.floor((x + 1) * per) + 1);
    let mn = 1e9, mx = -1e9;
    for (let i = a; i < b; i++) { const v = buf[i]; if (v < mn) mn = v; if (v > mx) mx = v; }
    if (mn > mx) continue;
    const y1 = Math.max(1, Math.min(h - 1, mid - mx * k)), y2 = Math.max(1, Math.min(h - 1, mid - mn * k));
    if (x === 0) ctx.moveTo(x, y1); else ctx.lineTo(x, y1);
    ctx.lineTo(x, y2);
  }
  ctx.stroke();
}
function drawScope(play) {
  if (!curSig) return;
  const W = sweepC.width, H = sweepC.height, buf = curSig.buf, FS = EMG.FS;
  drawGrid(sctx, W, H, 10, 8);
  const sw = Math.floor(play / 100), x = (play % 100) / 100 * W;
  const prev = ((sw + 19) % 20) * 100, cur = sw * 100, n = 100 * FS / 1000;
  sctx.save(); sctx.beginPath(); sctx.rect(x + 14, 0, W, H); sctx.clip();
  plotMinMax(sctx, buf, prev * FS / 1000, prev * FS / 1000 + n, W, H, gain, 'rgba(126,240,162,.35)', 8);
  sctx.restore();
  plotMinMax(sctx, buf, cur * FS / 1000, cur * FS / 1000 + n, W, H, gain, '#7ef0a2', 8, Math.floor(x));
  if (em.eff > 0) { // amplitude trigger level
    const ty = H / 2 - TRIG * (H / 8) / gain;
    if (ty > 2) {
      sctx.strokeStyle = '#e5483b'; sctx.lineWidth = 2.5; sctx.beginPath(); sctx.moveTo(0, ty); sctx.lineTo(W, ty); sctx.stroke();
      sctx.fillStyle = '#e5483b';
    }
  }
  if (stripBase) {
    tctx.drawImage(stripBase, 0, 0);
    const px = play / 2000 * stripC.width;
    tctx.fillStyle = 'rgba(255,255,255,.12)'; tctx.fillRect(px - 0.05 * stripC.width, 0, 0.05 * stripC.width, stripC.height);
    tctx.strokeStyle = 'rgba(255,255,255,.7)'; tctx.lineWidth = 2; tctx.beginPath(); tctx.moveTo(px, 0); tctx.lineTo(px, stripC.height); tctx.stroke();
  }
}
const clock = {
  t0: performance.now(), held: 600, paused: REDUCED,
  now() { if (audio.on && audio.ctx) return ((audio.ctx.currentTime - audio.t0) * 1000) % 2000; return this.paused ? this.held : (performance.now() - this.t0) % 2000; },
  pause() { this.held = this.now(); this.paused = true; if (audio.on) audio.stop(true); },
  resume() { this.t0 = performance.now() - this.held; this.paused = false; if (em.sound) audio.start(curSig); }
};
const audio = {
  ctx: null, src: null, on: false, t0: 0,
  start(sig) {
    if (!sig) return;
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.stop(true);
    const b = this.ctx.createBuffer(1, sig.buf.length, EMG.FS), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.tanh(sig.buf[i] / 0.25) * 0.8;
    const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.connect(this.ctx.destination);
    const off = (clock.paused ? clock.held : clock.now()) / 1000;
    if (clock.paused) return;
    s.start(0, off); this.t0 = this.ctx.currentTime - off; this.src = s; this.on = true;
  },
  stop() {
    if (this.src) { const t = clock.now(); try { this.src.stop(); } catch (e) {} this.src = null; if (this.on) clock.t0 = performance.now() - t; }
    this.on = false;
  }
};
$('snd').onclick = () => {
  em.sound = !em.sound;
  $('snd').setAttribute('aria-pressed', String(em.sound)); $('snd').innerHTML = em.sound ? ICON.soundOn + 'Sound on' : ICON.soundOff + 'Sound off';
  if (em.sound) audio.start(curSig); else audio.stop(true);
};
$('pause').onclick = () => {
  if (clock.paused) clock.resume(); else clock.pause();
  $('pause').setAttribute('aria-pressed', String(clock.paused)); $('pause').textContent = clock.paused ? 'Play' : 'Pause';
};
if (REDUCED) { $('pause').setAttribute('aria-pressed', 'true'); $('pause').textContent = 'Play'; }
function frame() {
  if (st.mode === 'emg' && st.muscle && curSig) {
    const t = clock.now();
    if (ins && curSig === ins.sig) { // after the insertion burst, fall back to the plain loop
      ins.left -= (t - ins.last + 2000) % 2000; ins.last = t;
      if (ins.left <= 0) { ins = null; useSignal(restSig); }
    }
    em.lastT = t;
    drawScope(t);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Normal range for a triggered unit in this muscle: 10th to 90th centile of amplitude and duration of the units
// that cross the trigger line in normal muscle, over 16 fixed needle spots at light effort. Computed once per
// muscle with a fixed seed, so it stays the same as the needle moves. It comes from this model, not from a
// published normal-values table.
const muapNormCache = new Map();
function muapNormRange(name) {
  if (muapNormCache.has(name)) return muapNormCache.get(name);
  const M = EMG.modelFor(name, unitIR(name)), pp = [], dur = [];
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 16; k++) {
    const S = EMG.state(Object.assign(EMG.defaults(), { nx: 0.45 + rnd() * (EMG.W - 0.9), ny: 0.4 + rnd() * (EMG.H - 0.8), M }));
    for (const { u } of EMG.recruit(S, 0.3).firing) { const i = EMG.unitInfo(S, u); if (i.m && peakOf(i.y) >= NORM_TRIG) { pp.push(i.m.pp); dur.push(i.m.dur); } }
  }
  const q = (a, f) => { a = a.slice().sort((x, y) => x - y); return a[Math.floor(f * (a.length - 1))]; };
  const r = pp.length >= 10 ? { pp: [q(pp, .1), q(pp, .9)], dur: [q(dur, .1), q(dur, .9)] } : null;
  muapNormCache.set(name, r);
  return r;
}
function drawMuap() {
  const svg = $('muplot'); svg.innerHTML = '';
  const X0 = 40, W = 430, win = EMG.MUAP_WIN, ppm = W / win, base = 130, div = 24, NJ = 4, TOP = base - NJ * div, BOT = base + NJ * div;
  const g = em.gainAct; // same fixed sensitivity as the scope, so unit size compares across muscles and patients
  for (let i = 0; i <= win; i += 3) E('line', { x1: X0 + i * ppm, x2: X0 + i * ppm, y1: TOP, y2: BOT, stroke: 'var(--grid)' }, svg);
  for (let j = -NJ; j <= NJ; j++) E('line', { x1: X0, x2: X0 + W, y1: base + j * div, y2: base + j * div, stroke: j ? 'var(--grid)' : 'var(--line)' }, svg);
  // scale: µV on the left (up is positive on the screen's trace), ms along the bottom
  const axis = { 'font-size': 10, fill: 'var(--muted)', 'font-family': 'var(--font-mono)' };
  E('text', Object.assign({ x: X0 - 5, y: TOP - 8, 'text-anchor': 'end' }, axis), svg, 'µV');
  for (let j = -NJ; j <= NJ; j++) { const v = Math.round(-j * g * 1000); E('text', Object.assign({ x: X0 - 5, y: base + j * div + 3.5, 'text-anchor': 'end' }, axis), svg, (v < 0 ? '−' : '') + Math.abs(v)); }
  for (let i = 0; i <= win; i += 3) E('text', Object.assign({ x: X0 + i * ppm, y: BOT + 14, 'text-anchor': i === win ? 'end' : 'middle' }, axis), svg, i === win ? i + ' ms' : String(i));
  const e = emgEntry(), infos = em.trig || [];
  if (!e || !e.act || !em.trig) { E('text', { x: X0 + W / 2, y: base - 8, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--muted)' }, svg, 'Raise the effort slider to trigger on a unit'); $('mukv').innerHTML = ''; return; }
  if (!infos.length) {
    E('text', { x: X0 + W / 2, y: base - 16, 'text-anchor': 'middle', 'font-size': 15, fill: 'var(--muted)' }, svg, 'No unit crosses the trigger line');
    E('text', { x: X0 + W / 2, y: base + 8, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' }, svg, 'Move the needle on the pad, or press Space to find one');
    $('mukv').innerHTML = ''; return;
  }
  const ui = infos[em.ui % infos.length];
  const lo = TOP - 4, hi = BOT + 4, yAt = v => base - v * div / g;
  // the same unit in normal muscle, for comparison (hidden while you grade by hand)
  const nu = EMG.unitInfo(em.cur.REF.S, ui.u), nm = nu && nu.m ? nu : null;
  if (nm && !st.selfGrade) E('path', { d: pathFrom(nm.y, EMG.MDT, X0, ppm, base, div / g, lo, hi), fill: 'none', stroke: 'var(--muted)', 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }, svg);
  for (const y of ui.sweeps) E('path', { d: pathFrom(y, EMG.MDT, X0, ppm, base, div / g, lo, hi), fill: 'none', stroke: 'var(--trace2)', 'stroke-width': 1, opacity: .45 }, svg);
  E('path', { d: pathFrom(ui.y, EMG.MDT, X0, ppm, base, div / g, lo, hi), fill: 'none', stroke: 'var(--trace)', 'stroke-width': 1.8 }, svg);
  if (!st.selfGrade) { // the measurement itself: duration (onset to return to baseline) and peak-to-peak amplitude
    let mx = -1e9, mn = 1e9; for (const v of ui.y) { if (v > mx) mx = v; if (v < mn) mn = v; }
    const xa = X0 + ui.m.a * ppm, xb = X0 + ui.m.b * ppm, yd = TOP - 12, cl = v => Math.max(lo, Math.min(hi, v));
    const mk = { stroke: 'var(--accent)', 'stroke-width': 1.5 }, guide = { stroke: 'var(--accent)', 'stroke-width': 1, 'stroke-dasharray': '2 3', opacity: .6 };
    E('line', Object.assign({ x1: xa, x2: xa, y1: yd, y2: BOT }, guide), svg); E('line', Object.assign({ x1: xb, x2: xb, y1: yd, y2: BOT }, guide), svg);
    E('line', Object.assign({ x1: xa, x2: xb, y1: yd, y2: yd }, mk), svg);
    E('line', Object.assign({ x1: xa, x2: xa, y1: yd - 4, y2: yd + 4 }, mk), svg); E('line', Object.assign({ x1: xb, x2: xb, y1: yd - 4, y2: yd + 4 }, mk), svg);
    E('text', { x: (xa + xb) / 2, y: yd - 6, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 600, fill: 'var(--accent)', 'font-family': 'var(--font-mono)' }, svg, `duration ${fmt(ui.m.dur)} ms`);
    const xr = Math.min(X0 + W - 8, xb + 16), yt = cl(yAt(mx)), yb = cl(yAt(mn)), right = xr < 380;
    E('line', Object.assign({ x1: X0, x2: xr, y1: yAt(mx), y2: yAt(mx) }, guide), svg); E('line', Object.assign({ x1: X0, x2: xr, y1: yAt(mn), y2: yAt(mn) }, guide), svg);
    E('line', Object.assign({ x1: xr, x2: xr, y1: yt, y2: yb }, mk), svg);
    E('line', Object.assign({ x1: xr - 4, x2: xr + 4, y1: yt, y2: yt }, mk), svg); E('line', Object.assign({ x1: xr - 4, x2: xr + 4, y1: yb, y2: yb }, mk), svg);
    E('text', { x: right ? xr + 7 : xr - 7, y: (yt + yb) / 2 + 4, 'text-anchor': right ? 'start' : 'end', 'font-size': 12, 'font-weight': 600, fill: 'var(--accent)', 'font-family': 'var(--font-mono)' }, svg, `${fmt(ui.m.pp, 2)} mV`);
  }
  E('text', { x: X0, y: 257, 'font-size': 12, fill: 'var(--muted)', 'font-family': 'var(--font-mono)' }, svg, `${g < 1 ? Math.round(g * 1000) + ' µV' : g + ' mV'}/div · 3 ms/div · unit ${em.ui % infos.length + 1} of ${infos.length}`);
  E('text', { x: X0, y: 272, 'font-size': 12, fill: 'var(--muted)' }, svg, st.selfGrade ? 'blue: 6 discharges superimposed · dark: average' : 'blue: 6 discharges · dark: average · dashed: normal muscle');
  const nr = st.selfGrade ? null : muapNormRange(st.muscle);
  const nref = (r, d, u) => r ? ` <span class="nref">normal ${fmt(r[0], d)}–${fmt(r[1], d)} ${u}</span>` : '';
  $('mukv').innerHTML = st.selfGrade ? '' :
    `<dt>Amplitude</dt><dd>${fmt(ui.m.pp, 2)} mV${nref(nr && nr.pp, 2, 'mV')}</dd><dt>Duration</dt><dd>${fmt(ui.m.dur)} ms${nref(nr && nr.dur, 1, 'ms')}</dd><dt>Phases</dt><dd>${ui.m.phases}</dd><dt>Stability</dt><dd>${ui.unstable ? 'unstable' : 'stable'}</dd>`;
}
const P = (t, bad) => `<span class="pill ${bad ? 'bad' : 'good'}">${t}</span>`;
function drawReadings() {
  const e = emgEntry(), box = $('readbox');
  if (!e) return;
  if (em.blank) { box.innerHTML = '<h3>Readings</h3><p class="note">Nothing is recorded yet. Move the needle (Space) to look at the muscle at rest, or ask the patient to contract.</p>'; return; }
  const tog = `<button class="btn sm" type="button" id="auto-tog" aria-pressed="${!st.selfGrade}">${st.selfGrade ? 'Show automated readings' : 'Hide automated readings'}</button>`;
  if (st.selfGrade) {
    // the same grades as the EMG table of the report; either place can be used and both stay in step
    const NAMES = { ia: 'Insertional activity', fib: 'Fibrillations / PSWs', fasc: 'Fasciculations', amp: 'MUAP amplitude', dur: 'MUAP duration', poly: 'Polyphasia', recruit: 'Recruitment', interference: 'Interference pattern' };
    const rows = GKEYS.map(k => {
      const off = ACT_KEYS.includes(k) && !e.act;
      return `<label class="grow"><span>${NAMES[k]}</span><select data-k="${k}"${off ? ' disabled title="Ask for effort first"' : ''}><option value="">—</option>${GRADES[k].map(([v, l]) => `<option value="${v}"${e.user[k] === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
    }).join('');
    box.innerHTML = `<div class="row between"><h3>Your grading</h3><span class="row"><button class="btn sm" type="button" id="all-normal" title="Fill in the normal grade for every finding of this muscle">All normal</button>${tog}</span></div><div class="gradeform">${rows}</div><p class="note">${e.act ? 'Saved to the EMG table of the report.' : 'Motor unit grades open once you ask for effort.'}</p>`;
    $('auto-tog').onclick = toggleAuto;
    $('all-normal').onclick = () => allNormal(st.side, st.muscle);
    for (const s of box.querySelectorAll('select[data-k]')) s.onchange = () => { e.user[s.dataset.k] = s.value; renderReport(); };
    return;
  }
  const r = e.read, a = e.act;
  box.innerHTML = `<div class="row between"><h3>Automated readings at this needle position</h3>${tog}</div><dl class="kv" id="readkv"></dl>`;
  $('auto-tog').onclick = toggleAuto;
  $('readkv').innerHTML =
    `<dt>Insertional activity</dt><dd>${P(r.ia, r.ia !== 'normal')}</dd>` +
    `<dt>Fibrillations / PSWs</dt><dd>${P(r.fib, r.fib !== '0')}</dd>` +
    `<dt>Fasciculations</dt><dd>${P(r.fasc ? 'present' : 'none', r.fasc)}</dd>` +
    (r.other ? `<dt>Other discharges</dt><dd>${P(r.other.toLowerCase(), true)}</dd>` : '') +
    (a ? `<dt>Motor units</dt><dd>${P(r.muap, r.muap !== 'normal')}</dd><dt>Amplitude</dt><dd>${r.amp}</dd><dt>Duration</dt><dd>${r.dur}</dd><dt>Polyphasia</dt><dd>${r.poly}</dd>` +
      `<dt>Recruitment</dt><dd>${P(r.recruit, r.recruit !== 'normal')}${r.recFreq ? ` <span class="note">${Math.round(r.recFreq)} Hz</span>` : ''}</dd><dt>Interference</dt><dd>${P(r.interference, r.interference !== 'full')}</dd>`
      : '<dt>Motor units</dt><dd class="note">ask for effort</dd>');
}
function toggleAuto() { st.selfGrade = !st.selfGrade; drawReadings(); drawMuap(); renderReport(); }

// ===================== report =====================
// Manual grading fields, in report column order: [internal value (as the model reports it), Natus label]
const NID = [['normal', 'Nml'], ['increased', 'Incr'], ['reduced', 'Decr']];
const GRADES = {
  ia: NID, fib: [['0', 'None'], ['1+', '1+'], ['2+', '2+'], ['3+', '3+'], ['4+', '4+']], fasc: [['none', 'None'], ['present', 'Present']],
  amp: NID, dur: NID, poly: [['normal', 'Nml'], ['increased', 'Incr']],
  recruit: [['normal', 'Nml'], ['reduced', 'Reduced'], ['early', 'Early'], ['none', 'None']],
  interference: [['full', 'Full'], ['reduced', 'Reduced'], ['discrete', 'Discrete'], ['none', 'None']]
};
const GKEYS = ['ia', 'fib', 'fasc', 'amp', 'dur', 'poly', 'recruit', 'interference'], ACT_KEYS = ['amp', 'dur', 'poly', 'recruit', 'interference'];
// "All normal": fills in the normal grade for every finding of one muscle (the motor unit findings only once it has been activated)
const NORMAL_GRADE = { ia: 'normal', fib: '0', fasc: 'none', amp: 'normal', dur: 'normal', poly: 'normal', recruit: 'normal', interference: 'full' };
function allNormal(side, name) {
  const e = st.emg[side][name]; if (!e) return;
  for (const k of GKEYS) if (e.act || !ACT_KEYS.includes(k)) e.user[k] = NORMAL_GRADE[k];
  renderReport(); if (side === st.side && name === st.muscle) drawReadings();
}
const GLABEL = (k, v) => { const x = GRADES[k].find(g => g[0] === v); return x ? x[1] : v; };
function modelGrade(r) { return { ia: r.ia, fib: r.fib, fasc: r.fasc ? 'present' : 'none', amp: r.amp, dur: r.dur, poly: r.poly, recruit: r.recruit, interference: r.interference }; }
function renderReport() {
  if (!st.c) return;
  const sides = ['R', 'L'], sname = s => s === 'R' ? 'R' : 'L';
  const byOrder = (obj) => Object.entries(obj).sort((a, b) => a[1].order - b[1].order);
  let mot = '', sen = '', fw = '', emgRows = '';
  const nerveOf = S => S.name.replace(/ (motor|sensory)$/, '').replace(/ \(mixed\)$/, '');
  const rec = r => r.replace(/^Digit (\d)$/, (_, d) => 'Dig ' + ['', 'I', 'II', 'III', 'IV', 'V'][d]);
  for (const s of sides) {
    let palm = ''; // median and ulnar palmar studies share one heading, as on the machine report
    for (const [k, cur] of byOrder(st.ncs[s])) {
      const S = NCS.STUDIES[k];
      if (S.kind === 'motor' && cur.done.length) {
        mot += `<tr class="nh"><td colspan="6">${sname(s)} ${nerveOf(S)} - ${S.rec}</td></tr>`;
        let prevSite = null;
        motorRows(S, cur, s).forEach(r => {
          const f = flags(S, k, s, r), first = prevSite === null, site = S.sites[r.i];
          // distal row: recording segment and its distance; later rows: segment from the previous site, its distance and velocity
          const seg = first ? `${site.name} - ${S.rec}` : `${site.name} - ${prevSite}`;
          const dist = first ? S.segs.slice(0, site.k).reduce((t, x) => t + x.len, 0) : r.len;
          // amplitude is flagged when low, or when it falls ≥20% from the previous site (possible conduction block)
          const R = S.ref;
          const ampRef = f.amp ? (R.amp && first ? `(≥${R.amp})` : !R.amp ? '(<50% of other side)' : '') : f.drop && r.drop !== null ? `(${Math.round(r.drop * 100)}% drop; nl <20%)` : '';
          mot += `<tr><td class="site">${r.site}</td>${B(f.lat, r.m ? fmt(r.m.onset) : 'NR', `(≤${R.dl})`)}${B(f.amp || f.drop, r.m ? fmt(r.m.amp) : 'NR', ampRef)}<td class="sg">${seg}</td><td class="n">${fmt(dist, 0)}</td>${first ? '<td class="n"></td>' : B(f.cv, r.cv ? fmt(r.cv, 1) : '—', R.cv ? `(≥${R.cv})` : '')}</tr>`;
          prevSite = site.name;
        });
      }
      if (S.kind === 'motor' && cur.f) { const f = cur.res.f; fw += `<tr class="nh"><td colspan="3">${sname(s)} ${nerveOf(S)} - ${S.rec}</td></tr><tr><td class="site">${S.sites[0].name}</td>${B(f.min === null || f.min > S.ref.f, f.min === null ? 'NR' : fmt(f.min), `(≤${S.ref.f})`)}${B(f.persist < f.n / 2, Math.round(100 * f.persist / f.n) + '', '(≥50)')}</tr>`; }
      if (S.kind === 'sensory' && cur.done.length) {
        const m = cur.res.m, f = flags(S, k, s, { m, i: 0 });
        const isPalm = k === 'medP' || k === 'ulnP', site = isPalm ? `${nerveOf(S).split(' ')[0]} Palm` : S.stim;
        const lowAbs = !m || m.amp < S.ref.amp;
        const row = `<tr><td class="site">${site}</td>${B(f.lat, m ? fmt(m.peakLat, 1) : 'NR', `(≤${S.ref.pl})`)}${B(f.amp, m ? fmt(m.amp) : 'NR', lowAbs ? `(≥${S.ref.amp})` : '(<50% of other side)')}<td class="sg">${site} - ${rec(S.rec)}</td><td class="n">${S.len}</td><td class="n">${m ? fmt(m.cv, 1) : '—'}</td></tr>`;
        if (isPalm) palm += row;
        else sen += `<tr class="nh"><td colspan="6">${sname(s)} ${nerveOf(S)} - ${rec(S.rec)}</td></tr>` + row;
      }
    }
    if (palm) {
      const mp = st.ncs[s].medP, up = st.ncs[s].ulnP, names = [mp && mp.done.length && 'Median', up && up.done.length && 'Ulnar'].filter(Boolean).join(', ');
      sen += `<tr class="nh"><td colspan="6">${sname(s)} ${names} - Palmar</td></tr>` + palm;
      if (mp && up && mp.done.length && up.done.length && mp.res.m && up.res.m) {
        const d = mp.res.m.peakLat - up.res.m.peakLat;
        sen += `<tr><td class="site">Median − Ulnar</td>${B(d >= 0.4, fmt(d, 1), '(<0.4)')}<td></td><td class="sg">peak latency difference</td><td></td><td></td></tr>`;
      }
    }
    for (const [n, e] of byOrder(st.emg[s])) {
      const r = e.read; if (!r) continue;
      const a = e.act;
      const lead = `<td>${sname(s)}</td><td>${n}</td><td>${nerveLabel(MBY[n])}</td><td>${rootLabel(MBY[n])}</td>`;
      if (st.selfGrade) {
        const sel = (k) => `<td class="c"><select data-m="${n}" data-s="${s}" data-k="${k}" aria-label="${n}, ${k}"><option value="">—</option>${GRADES[k].map(([v, l]) => `<option value="${v}"${e.user[k] === v ? ' selected' : ''}>${l}</option>`).join('')}</select></td>`;
        emgRows += `<tr>${lead}${['ia', 'fib', 'fasc'].map(sel).join('')}${a ? ACT_KEYS.map(sel).join('') : '<td class="c">—</td>'.repeat(5)}<td>${a ? '' : 'Not activated '}<button class="btn sm" type="button" data-allnormal="${n}" data-s="${s}">All normal</button></td></tr>`;
      } else {
        // Natus shorthand: Nml / Incr / Decr, grades for spontaneous activity
        const c = (v, bad) => `<td class="c${bad ? ' bad' : ''}">${v}</td>`;
        const nid = v => ({ normal: 'Nml', increased: 'Incr', reduced: 'Decr' }[v] || v);
        const cap = v => v.charAt(0).toUpperCase() + v.slice(1);
        const comment = [r.other, !a ? 'Not activated' : r.unstable ? 'Unstable MUAPs' : r.muap === 'none' ? 'No MUAPs' : ''].filter(Boolean).join('; ');
        emgRows += `<tr>${lead}${c(nid(r.ia), r.ia !== 'normal')}${c(r.fib === '0' ? 'None' : r.fib, r.fib !== '0')}${c(r.fasc ? 'Present' : 'None', r.fasc)}` +
          (a ? c(nid(r.amp), r.amp !== 'normal') + c(nid(r.dur), r.dur !== 'normal') + c(nid(r.poly), r.poly !== 'normal') + c(r.recruit === 'normal' ? 'Nml' : cap(r.recruit), r.recruit !== 'normal') + c(cap(r.interference), r.interference !== 'full')
            : '<td class="c">—</td>'.repeat(5)) + `<td>${comment}</td></tr>`;
      }
    }
  }
  let h = '';
  if (mot) h += '<h3>Motor NCS</h3><div class="repwrap"><table class="ncsrep"><thead><tr><th>Nerve / Sites</th><th>Latency <span class="u">ms</span></th><th>Amplitude <span class="u">mV</span></th><th>Segments</th><th>Distance <span class="u">mm</span></th><th>CV <span class="u">m/s</span></th></tr></thead><tbody>' + mot + '</tbody></table></div>';
  if (fw) h += '<h3>F Wave</h3><div class="repwrap"><table class="ncsrep fw"><thead><tr><th>Nerve / Sites</th><th>F-Lat (min) <span class="u">ms</span></th><th>Persistence <span class="u">%</span></th></tr></thead><tbody>' + fw + '</tbody></table></div>';
  if (sen) h += '<h3>Sensory NCS</h3><div class="repwrap"><table class="ncsrep"><thead><tr><th>Nerve / Sites</th><th>Peak Lat <span class="u">ms</span></th><th>Amplitude <span class="u">µV</span></th><th>Segments</th><th>Distance <span class="u">mm</span></th><th>CV <span class="u">m/s</span></th></tr></thead><tbody>' + sen + '</tbody></table></div>';
  if (emgRows) h += '<h3>EMG</h3><div class="repwrap"><table class="ncsrep emgrep"><thead><tr><th>Side</th><th>Muscle</th><th>Nerve</th><th>Root</th><th>Ins Act</th><th>Fibs / PSW</th><th>Fasc</th><th>Amp</th><th>Dur</th><th>Poly</th><th>Recrt</th><th>Int Pat</th><th>Comment</th></tr></thead><tbody>' + emgRows + '</tbody></table></div>' +
    (st.selfGrade ? '<p class="note">Automated readings are hidden: enter your own grades above. Muscles you have not activated have no motor unit columns.</p>' : '');
  const pc = st.c, nN = sides.reduce((t, s) => t + Object.values(st.ncs[s]).filter(x => x.done.length).length, 0), nM = sides.reduce((t, s) => t + Object.values(st.emg[s]).filter(x => x.read).length, 0);
  const head = `<h1>Nerve Conduction and EMG Report</h1><div class="ptline">${pc.custom ? `<span><b>${pc.title}</b></span>` : `<span><b>Patient ${caseNum(CASES.indexOf(pc))}</b> · ${pc.who}</span><span>Referral: ${pc.title}</span>`}<span>Symptoms ${pc.days ? pc.days + ' days' : pc.weeks >= 104 ? Math.round(pc.weeks / 52) + ' years' : pc.weeks + ' weeks'}</span></div>`;
  $('report').innerHTML = head + (h || '<p class="note">No results yet. Stimulate a nerve or needle a muscle, then come back here.</p>') + (h ? '<p class="note" style="margin-top:12px">Red: outside the reference range, or a fall in amplitude of 20% or more from the previous site.</p>' : '');
  $('rep-sum').textContent = nN || nM ? `${nN} nerve stud${nN === 1 ? 'y' : 'ies'} and ${nM} muscle${nM === 1 ? '' : 's'} so far.` : 'Results go into the report as you test.';
  for (const b of $('report').querySelectorAll('button[data-allnormal]')) b.onclick = () => allNormal(b.dataset.s, b.dataset.allnormal);
  for (const s of $('report').querySelectorAll('select[data-m]')) s.onchange = () => { st.emg[s.dataset.s][s.dataset.m].user[s.dataset.k] = s.value; if (s.dataset.s === st.side && s.dataset.m === st.muscle) drawReadings(); };
}

// ===================== answer =====================
function lesionText(x) {
  const parts = [], pc = v => Math.round(v * 100) + '%';
  if (x.at === 'DIFF' || x.at === 'DRG') {
    if (x.axon) parts.push(`${pc(x.axon)} of motor axons lost${x.axLen ? ' (worst in the longest nerves)' : ''}`);
    if (x.dem) parts.push(`conduction slowed by about ${pc(x.dem)} along every motor nerve${x.spread >= 0.6 ? ', unevenly (patchy)' : x.spread <= 0.2 ? ', evenly (uniform)' : ''}`);
    if (x.dl !== undefined && x.dl !== x.dem) parts.push(`distal segments slowed by ${pc(x.dl)}`);
    if (x.prox !== undefined && x.prox !== x.dem) parts.push(`roots and proximal segments slowed by ${pc(x.prox)}`);
    if (x.rblock) parts.push(`${pc(x.rblock)} of motor axons blocked at the roots`);
    if (x.block) parts.push('block in ' + Object.entries(x.block).map(([k, v]) => `${NCS.STUDIES[k.split('.')[0]].name.toLowerCase()} (${pc(v)})`).join(', '));
    const sn = x.snap ? Object.entries(x.snap) : [];
    if (x.sens || sn.length) parts.push(`sensory axons lost: ${x.sens ? pc(x.sens) + ' in every nerve' : ''}${sn.length ? (x.sens ? '; ' : '') + sn.map(([k, v]) => `${NCS.STUDIES[k].name.replace(/ sensory$/, '').toLowerCase()} ${pc(v)}`).join(', ') : ''}`);
    return `${LESNAME[x.at]}: ${parts.join('; ')}`;
  }
  if (x.axon) parts.push(`${Math.round(x.axon * 100)}% of axons lost`);
  if (x.block) parts.push(`${Math.round(x.block * 100)}% of the remaining axons blocked`);
  if (x.dem) parts.push(`focal slowing over ${fmt((x.focal || 0) / 10, 1)} cm`);
  if (x.weeks !== undefined) parts.push(`${x.weeks >= 78 ? 'about ' + Math.round(x.weeks / 52) + ' years' : x.weeks + ' weeks'} old`);
  return `${LESNAME[x.at] || x.at}: ${parts.join(', ')}`;
}
// ---- answers to the follow-up questions, worked out from the case (added 2026-11-30) ----
// The plexus or nerve segments that each localisation names
const LOC_SEGS = {
  'med-wrist': ['MEDW'], ain: ['AIN'], 'uln-elbow': ['ULN1'], 'uln-wrist': ['ULNW'], 'rad-sg': ['RAD2'], pin: ['PIN'], axn: ['AXN'], ssn: ['SSN'], mcn: ['MCN'],
  c5: ['R_C5'], c6: ['R_C6'], c7: ['R_C7'], c8: ['R_C8'], avul: ['R_C5', 'R_C6'], ut: ['UT'], lt: ['LT'], lc: ['LC'], pc: ['PC'], mc: ['MC'], mmn: ['MEDF', 'ULNF'],
  'per-fh': ['CPN'], dpn: ['DPN'], 'tib-tt': ['TIBA'], sci: ['SCI'], fem: ['FEM'], l3: ['R_L3'], l4: ['R_L4'], l5: ['R_L5'], s1: ['R_S1'], 'ls-plex': ['LP', 'SP'], pn: ['LEN']
};
// Age of the denervation, from the model's most affected muscle supplied through the lesion: fibrillating fibres
// (active denervation) and reinnervated fibres (collateral sprouting). A muscle reached only through this lesion is
// preferred, so a second lesion of another age does not decide it.
function stageOf(c, t) {
  const side = t.side === 'L' ? 'L' : 'R', les = lesionsFor(c, side), segs = LOC_SEGS[t.loc] || les.map(x => x.at);
  const mine = les.filter(x => segs.includes(x.at)), others = les.filter(x => !segs.includes(x.at)).map(x => x.at);
  if (!mine.length) return null;
  const reach = m => m.contrib.some(([r, , n]) => routeOf(r, n).some(s => segs.includes(s))) || (segs.includes('LEN') && LEN_REACH[m.name]);
  const cand = MUSCLES.filter(reach).map(m => ({ m, mp: muscleParams(c, side, m), pure: !m.contrib.some(([r, , n]) => routeOf(r, n).some(s => others.includes(s))) })).filter(x => x.mp.loss >= 0.1);
  if (!cand.length) return null;
  const pool = cand.some(x => x.pure) ? cand.filter(x => x.pure) : cand;
  const best = pool.sort((a, b) => b.mp.loss - a.mp.loss)[0];
  // what the needle shows at six positions in that muscle: fibrillations, and remodelled (polyphasic, long or large) units
  const W = EMG.W, H = EMG.H, reads = [];
  for (const fx of [.3, .5, .7]) for (const fy of [.35, .65]) reads.push(emgStudy(c, side, best.m, W * fx, H * fy).read);
  const fib = reads.filter(r => r.fib && r.fib !== '0').length / reads.length;
  const re = reads.filter(r => [r.poly, r.dur, r.amp].includes('increased')).length / reads.length;
  // active denervation at most positions; remodelled units at half or more of them. Between none and half, both answers count.
  const stage = fib >= .5 ? (re >= .5 ? 'subacute' : 'acute') : (fib > 0 ? 'subacute' : 'chronic');
  const accept = fib >= .5 && re > 0 && re < .5 ? ['acute', 'subacute'] : [stage];
  return { stage, accept, muscle: best.m.name, weeks: best.mp.weeks, fib, re };
}
const STAGE_WHY = {
  acute: w => `Fibrillations appear about 2–3 weeks after axon loss, but collateral sprouts do not reach the orphaned muscle fibres until about 6 weeks. At ${w} weeks the motor units are still normal in shape; only their number (recruitment) is reduced.`,
  subacute: w => `At ${w} weeks some orphaned fibres still fibrillate while sprouts have reinnervated others, so fibrillations sit beside polyphasic, unstable or large motor units.`,
  chronic: w => `At ${w >= 78 ? 'about ' + Math.round(w / 52) + ' years' : w + ' weeks'} the orphaned fibres have been reinnervated (large, stable motor units) or have degenerated, so fibrillations have gone.`
};
function regionsOf(c) {
  const r = new Set();
  for (const x of [...c.lesions, ...(c.left || [])]) {
    if (x.at === 'BULB') r.add('bulbar'); else if (x.at === 'THOR') r.add('thoracic');
    else if (x.at === 'LUMB' || /^R_[LS]/.test(x.at)) r.add('lumbosacral'); else if (/^R_[CT]/.test(x.at)) r.add('cervical');
  }
  return [...r];
}
function nervesOf(c, t) {
  const sides = t.side === 'both' ? ['R', 'L'] : [t.side === 'L' ? 'L' : 'R'], keys = QDEF.nerves.opts.map(o => o[0]);
  return [...new Set(sides.flatMap(s => lesionsFor(c, s).map(x => x.at)).filter(a => keys.includes(a)))];
}
// One chip (and a "why" note when wrong) per follow-up question of a correctly localised lesion
function followUpHtml(c, t, p, chip) {
  let chips = '', why = '';
  const optName = (k, v) => (QDEF[k].opts.find(o => o[0] === v) || [, v])[1];
  for (const k of FOLLOW(t.loc)) {
    if (k === 'side') continue;
    const q = QDEF[k], mine = p[k];
    if (k === 'path') {
      const ok = t.path.includes(mine);
      chips += chip(ok, `${q.label}: ${ok ? '✓ ' + PATHNAME[mine] + (mine !== t.path[0] ? ` (accepted; best fit: ${PATHNAME[t.path[0]]})` : '') : `${mine ? 'you chose ' + PATHNAME[mine] + '; ' : ''}the answer is ${PATHNAME[t.path[0]]}`}`);
      if (!ok && mine) { const pw = pathWhy({ answer: t }, mine); if (pw) why += `<p class="why"><b>Why not ${PATHNAME[mine].split(':')[0].toLowerCase()}?</b> ${pw}</p>`; }
    } else if (k === 'stage') {
      const s = stageOf(c, t); if (!s) continue;
      const ok = s.accept.includes(mine), nm = v => optName(k, v).split(':')[0].toLowerCase();
      chips += chip(ok, `${q.label}: ${ok ? '✓ ' + nm(mine) + (s.accept.length > 1 ? ' (either answer accepted)' : '') : (mine ? 'you chose ' + nm(mine) + '; ' : '') + 'the answer is ' + nm(s.stage)}`);
      why += `<p class="why" style="border-left-color:${ok ? 'var(--ok)' : 'var(--warn)'};background:${ok ? 'var(--ok-soft)' : 'var(--warn-soft)'}"><b>Dating the lesion (${s.muscle}).</b> ${STAGE_WHY[s.stage](Math.round(s.weeks))}${s.accept.length > 1 ? ' Here reinnervation has only begun: a few needle positions show polyphasic units and most do not, so either answer is accepted.' : ''}</p>`;
    } else if (q.multi) {
      const truth = q.key ? (t[q.key] || []) : k === 'regions' ? regionsOf(c) : nervesOf(c, t), you = mine || [];
      const ok = truth.length === you.length && truth.every(v => you.includes(v));
      const names = vs => vs.map(v => optName(k, v)).join(', ') || 'none';
      chips += chip(ok, `${q.label}: ${ok ? '✓ ' + names(truth) : `you chose ${names(you)}; the answer is ${names(truth)}`}`);
      if (!ok) {
        const miss = truth.filter(v => !you.includes(v)), extra = you.filter(v => !truth.includes(v));
        why += `<p class="why">${miss.length ? `<b>Missed:</b> ${names(miss)}. ` : ''}${extra.length ? `<b>Not ${q.key ? 'present' : 'involved'}:</b> ${names(extra)}. ` : ''}${q.why || (k === 'regions' ? 'A region counts when one of its muscles shows fibrillations, fasciculations or reinnervated units: tongue (bulbar), arm (cervical), thoracic paraspinals, leg (lumbosacral).' : 'Each involved nerve shows denervation in its own muscles; the nerves between them are normal.')}</p>`;
      }
    } else if (q.key) {
      const truth = t[q.key], ok = mine === truth, nm = v => optName(k, v).split(':')[0].split(' (')[0];
      chips += chip(ok, `${q.label}: ${ok ? '✓ ' + nm(truth) : `${mine ? 'you chose ' + nm(mine) + '; ' : ''}the answer is ${nm(truth)}`}`);
      if (!ok && q.why) why += `<p class="why"><b>${q.label}.</b> ${q.why}</p>`;
    } else {
      const truth = k === 'fibres' ? (t.fibres || 'sm') : (t.path[0] === 'axonal' ? 'axonal' : 'demy');
      const ok = mine === truth;
      chips += chip(ok, `${q.label}: ${ok ? '✓ ' : (mine ? 'you chose ' + optName(k, mine).split(':')[0].toLowerCase() + '; ' : '') + 'the answer is '}${optName(k, truth).split(':')[0].toLowerCase()}`);
      if (!ok && k === 'fibres') why += '<p class="why"><b>Fibres.</b> Low SNAPs show sensory axon loss; low CMAPs with denervation on needle EMG show motor axon loss.</p>';
      if (!ok && k === 'pnpath') why += `<p class="why"><b>Axonal or demyelinating?</b> ${truth === 'axonal' ? 'Amplitudes are low while distal latencies and velocities stay normal or near normal. Demyelination would slow conduction well below the lower limit (below about 75%), prolong distal latencies and F waves, and cause block or dispersion.' : 'Velocities are well below the lower limit with prolonged distal latencies and F waves: demyelination.'}</p>`;
    }
  }
  return { chips, why };
}
// the follow-up answers in words, shown when the localisation was wrong
function trueFollowUps(c, t) {
  const optName = (k, v) => ((QDEF[k].opts.find(o => o[0] === v) || [, v])[1] || '').split(':')[0].toLowerCase();
  const out = [];
  for (const k of FOLLOW(t.loc)) {
    if (k === 'side') continue;
    const q = QDEF[k];
    if (q.key) { const v = t[q.key], vs = [].concat(v || []); out.push(`${q.label.toLowerCase()} ${vs.map(x => optName(k, x).split(' (')[0]).join(', ') || 'none'}`); continue; }
    if (k === 'path') out.push(`${QDEF.path.label.toLowerCase()} ${PATHNAME[t.path[0]].split(':')[0].toLowerCase()}`);
    else if (k === 'stage') { const s = stageOf(c, t); if (s) out.push(`${QDEF.stage.label.toLowerCase()} ${optName(k, s.stage)}`); }
    else if (k === 'regions') out.push(`regions ${regionsOf(c).map(v => optName(k, v)).join(', ')}`);
    else if (k === 'nerves') out.push(`nerves ${nervesOf(c, t).map(v => optName(k, v)).join(', ')}`);
    else if (k === 'fibres') out.push(`${QDEF.fibres.label.toLowerCase()} ${optName(k, t.fibres || 'sm')}`);
    else if (k === 'pnpath') out.push(`${QDEF.pnpath.label.toLowerCase()} ${optName(k, t.path[0] === 'axonal' ? 'axonal' : 'demy')}`);
  }
  return out.join('; ');
}

// ---- the lesion drawn on a plexus diagram, and the weakness it causes (added 2026-11-30) ----
// Brachial plexus geometry from the brachial plexus simulator (the median and ulnar forearm stretches MEDF and ULNF
// split off the hand segments here). [id, path, label, labelPos, anchor, style, halo]
const PLEX = {
  arm: {
    name: 'brachial plexus', aria: 'Brachial plexus schematic',
    GEO: [
      ['R_C5', 'M 44 70 L 120 70 L 160 100', 'C5', [34, 75], 'end', 'root'], ['R_C6', 'M 44 130 L 120 130 L 160 100', 'C6', [34, 135], 'end', 'root'],
      ['R_C7', 'M 44 190 L 160 190', 'C7', [34, 195], 'end', 'root'], ['R_C8', 'M 44 250 L 120 250 L 160 280', 'C8', [34, 255], 'end', 'root'],
      ['R_T1', 'M 44 310 L 120 310 L 160 280', 'T1', [34, 315], 'end', 'root'],
      ['UT', 'M 160 100 L 240 100', 'Upper', [200, 90], 'middle', 'part'], ['MT', 'M 160 190 L 240 190', 'Middle', [200, 180], 'middle', 'part'], ['LT', 'M 160 280 L 240 280', 'Lower', [200, 270], 'middle', 'part'],
      ['UTa', 'M 240 100 L 320 100'], ['UTp', 'M 240 100 L 320 190'], ['MTa', 'M 240 190 L 320 100'], ['MTp', 'M 240 190 L 320 190'], ['LTa', 'M 240 280 L 320 280'], ['LTp', 'M 240 280 L 320 190'],
      ['LC', 'M 320 100 L 400 100', 'Lateral', [348, 90], 'middle', 'part'], ['PC', 'M 320 190 L 400 190', 'Posterior', [360, 209], 'middle', 'part'], ['MC', 'M 320 280 L 400 280', 'Medial', [360, 270], 'middle', 'part'],
      ['DSC', 'M 80 70 L 80 34', 'Dorsal scapular', [80, 26], 'middle', 'branch'],
      ['LTN', 'M 100 70 L 100 392', 'Long thoracic (C5–7)', [100, 410], 'middle', 'branch', 'M 100 238 L 100 262 M 100 298 L 100 322'],
      ['SSN', 'M 220 100 L 238 52', 'Suprascapular', [240, 44], 'middle', 'branch'], ['LPN', 'M 380 100 L 380 62', 'Lat. pectoral', [380, 54], 'middle', 'branch'],
      ['SUB', 'M 336 190 L 336 158', 'Subscap.', [336, 151], 'middle', 'branch'], ['TDN', 'M 378 190 L 378 142', 'Thoracodorsal', [380, 134], 'middle', 'branch'],
      ['MPN', 'M 334 280 L 318 330', 'Med. pectoral', [328, 346], 'end', 'branch'], ['MBC', 'M 362 280 L 366 330', 'MBC', [368, 346], 'middle', 'branch'], ['MABC', 'M 388 280 L 418 330', 'MABC', [422, 346], 'middle', 'branch'],
      ['MCN', 'M 400 100 L 440 64 L 660 64', 'Musculocutaneous', [668, 68], 'start', 'nerve'], ['AXN', 'M 400 190 L 430 182 L 660 182', 'Axillary', [668, 186], 'start', 'nerve'],
      ['RAD1', 'M 400 190 L 440 222 L 530 222', 'Radial', [470, 208], 'middle', 'nerve'], ['RAD2', 'M 530 222 L 590 222'],
      ['SRN', 'M 590 222 L 620 208 L 660 208', 'Superficial radial', [668, 212], 'start', 'nerve'], ['PIN', 'M 590 222 L 620 236 L 660 236', 'PIN', [668, 240], 'start', 'nerve'],
      ['MED1', 'M 400 100 L 450 136 M 400 280 L 450 136 M 450 136 L 560 136', 'Median', [500, 128], 'middle', 'nerve', 'M 417.4 230 L 438.2 170'],
      ['AIN', 'M 560 136 L 590 118 L 660 118', 'AIN', [668, 122], 'start', 'nerve'], ['MEDF', 'M 560 136 L 590 152 L 600 152'], ['MEDW', 'M 600 152 L 660 152', 'Median', [668, 156], 'start', 'nerve'],
      ['ULN1', 'M 400 280 L 450 300 L 560 300', 'Ulnar', [480, 292], 'middle', 'nerve'], ['ULNF', 'M 560 300 L 605 300'], ['ULNW', 'M 605 300 L 660 300', 'Ulnar', [668, 304], 'start', 'nerve']
    ],
    SITES: [['MED1', 538, 136, 'elbow'], ['MEDW', 612, 152, 'carpal tunnel'], ['RAD1', 478, 222, 'axilla'], ['RAD2', 562, 222, 'spiral groove'], ['ULN1', 530, 300, 'elbow'], ['ULNW', 625, 300, 'Guyon canal']],
    COLS: [['Roots', 80], ['Trunks', 200], ['Div.', 280], ['Cords', 360], ['Branches', 560]], colY: 446, mark: { LTN: .12, MED1: .82 }, LEN: []
  },
  leg: {
    name: 'lumbosacral plexus', aria: 'Lumbosacral plexus schematic',
    GEO: [
      ['R_L2', 'M 44 50 L 120 50 L 160 100', 'L2', [34, 55], 'end', 'root'], ['R_L3', 'M 44 100 L 160 100', 'L3', [34, 105], 'end', 'root'],
      ['R_L4', 'M 44 150 L 120 150 L 160 100 M 120 150 L 180 270', 'L4', [34, 155], 'end', 'root'], ['R_L5', 'M 44 210 L 120 210 L 180 270', 'L5', [34, 215], 'end', 'root'],
      ['R_S1', 'M 44 270 L 180 270', 'S1', [34, 275], 'end', 'root'], ['R_S2', 'M 44 330 L 120 330 L 180 270', 'S2', [34, 335], 'end', 'root'],
      ['LP', 'M 160 100 L 260 100', 'Lumbar', [214, 90], 'middle', 'part'], ['SP', 'M 180 270 L 330 270', 'Sacral', [262, 292], 'middle', 'part'],
      ['FEM', 'M 260 100 L 290 70 L 420 70', 'Femoral', [428, 74], 'start', 'nerve'], ['SAPH', 'M 380 70 L 410 40 L 660 40', 'Saphenous', [668, 44], 'start', 'branch'], ['OBT', 'M 260 100 L 290 130 L 400 130', 'Obturator', [408, 134], 'start', 'nerve'],
      ['SGN', 'M 230 270 L 250 190 L 400 190', 'Superior gluteal', [408, 194], 'start', 'branch'], ['IGN', 'M 290 270 L 310 220 L 400 220', 'Inferior gluteal', [408, 224], 'start', 'branch'],
      ['SCI', 'M 330 270 L 430 270', 'Sciatic', [380, 262], 'middle', 'nerve'],
      ['SCIP', 'M 430 270 L 460 250 L 520 250', 'Peroneal div.', [490, 240], 'middle', 'branch'], ['CPN', 'M 520 250 L 580 250'],
      ['DPN', 'M 580 250 L 610 230 L 660 230', 'Deep peroneal', [668, 234], 'start', 'nerve'], ['SPN', 'M 580 250 L 610 266 L 660 266', 'Superficial peroneal', [668, 270], 'start', 'nerve'],
      ['SCIT', 'M 430 270 L 460 320 L 520 320', 'Tibial div.', [488, 340], 'middle', 'branch'], ['TIB', 'M 520 320 L 600 320', 'Tibial', [556, 312], 'middle', 'nerve'],
      ['TIBA', 'M 600 320 L 660 320', 'Tibial (foot)', [668, 324], 'start', 'nerve'], ['SUR', 'M 560 320 L 590 350 L 660 350', 'Sural', [668, 354], 'start', 'nerve']
    ],
    SITES: [['CPN', 550, 250, 'fibular head'], ['TIBA', 625, 320, 'tarsal tunnel', -12]],
    COLS: [['Roots', 80], ['Plexus', 245], ['Nerves', 540]], colY: 400, mark: {}, LEN: ['DPN', 'SPN', 'TIBA', 'SUR', 'SAPH']
  }
};
LESNAME.SAPH = LESNAME.SAPH || 'Saphenous nerve';
// Lesioned segments, and segments downstream of a lesion (fibres that pass through it), for one side of a case
function plexusState(c, side, limb) {
  const les = lesionsFor(c, side).filter(x => (x.axon || 0) + (x.block || 0) + (x.dem || 0) > 0), at = new Set(les.map(x => x.at)), down = new Set();
  if (at.has('LEN')) PLEX[limb].LEN.forEach(s => at.add(s));
  if (at.has('DIFF')) PLEX[limb].GEO.forEach(g => { if (g[2] || !/^(UT|MT|LT)[ap]$/.test(g[0])) at.add(g[0]); }); // every root and nerve
  const pairs = new Set();
  for (const m of MUSCLES) for (const [r, , n] of m.contrib) if (n !== 'PPR' && n !== 'AX') pairs.add(r + '|' + n);
  for (const k of NCS_GROUPS[limb].flatMap(g => g[1].map(x => x[0]))) { const S = NCS.STUDIES[k]; if (S.kind === 'sensory') pairs.add(S.root + '|' + S.nerve); }
  for (const pr of pairs) {
    const [r, n] = pr.split('|');
    let route = routeOf(r, n).slice();
    for (const [f, w] of [['MEDF', 'MEDW'], ['ULNF', 'ULNW']]) if (route.includes(f)) { route = route.filter(s => s !== f); route.splice(route.indexOf(w), 0, f); } // forearm before hand
    const i = route.findIndex(s => at.has(s));
    if (i >= 0) route.slice(i + 1).forEach(s => down.add(s));
  }
  return { at, down, les };
}
function drawPlexus(svg, limb, ps) {
  const P = PLEX[limb], L = E('g', {}, svg);
  for (const [t, x] of P.COLS) E('text', { x, y: P.colY, class: 'col', 'text-anchor': 'middle' }, L, t.toUpperCase());
  const marks = [];
  for (const [id, d, lab, lp, anc, sty, halo] of P.GEO) {
    const g = E('g', {}, svg), isLes = ps.at.has(id), isDown = !isLes && ps.down.has(id);
    if (halo) E('path', { d: halo, fill: 'none', stroke: 'var(--panel)', 'stroke-width': 11 }, g);
    const p = E('path', { d, fill: 'none', stroke: isLes ? 'var(--lesion)' : isDown ? '#e7a19a' : 'var(--line)', 'stroke-width': isLes ? 6 : 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    if (isDown) p.setAttribute('stroke-dasharray', '7 4');
    if (lab) E('text', { x: lp[0], y: lp[1], 'text-anchor': anc, class: 'lab ' + sty + (isLes ? ' les' : '') }, g, lab);
    if (isLes) marks.push([p, P.mark[id] || .5]);
    E('title', {}, g, LESNAME[id] || id);
  }
  for (const [id, x, y, t, dy] of P.SITES) {
    E('path', { d: `M ${x} ${y - 8} L ${x} ${y + 8}`, stroke: 'var(--muted)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, svg);
    E('text', { x, y: y + (dy || 23), 'text-anchor': 'middle', class: 'site' }, svg, t);
  }
  for (const [p, f] of marks) {
    const pt = p.getPointAtLength(p.getTotalLength() * f);
    E('circle', { cx: pt.x, cy: pt.y, r: 9, fill: 'var(--lesion)' }, svg);
    E('path', { d: `M ${pt.x - 4} ${pt.y - 4} L ${pt.x + 4} ${pt.y + 4} M ${pt.x + 4} ${pt.y - 4} L ${pt.x - 4} ${pt.y + 4}`, stroke: '#fff', 'stroke-width': 2.2 }, svg);
  }
  const bb = svg.getBBox(), pad = 6; svg.setAttribute('viewBox', `${bb.x - pad} ${bb.y - pad} ${bb.width + 2 * pad} ${bb.height + 2 * pad}`);
}
// share of a muscle's motor axons lost or blocked by the case's lesions on one side
const weakOf = (c, side, m) => { const mp = muscleParams(c, side, m); return 1 - (1 - mp.loss) * (1 - mp.block) * (1 - Math.min(1, 1.5 * (mp.myo || 0))); };
function drawLesionFigures(c, box) {
  const H = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent.appendChild(e); return e; };
  const limb = st.limb || 'arm', W = LIMBWORD(), G = limb === 'leg' ? LEG_G : ARM_G;
  const AXIAL = { THOR: 'thoracic', BULB: 'bulbar (tongue)', LUMB: 'lumbosacral (leg)' };
  let sides = ['R', 'L'].filter(s => lesionsFor(c, s).some(x => !AXIAL[x.at]));
  if (!sides.length) sides = [c.start === 'L' ? 'L' : 'R'];
  for (const side of sides) {
    const ps = plexusState(c, side, limb), sname = side === 'R' ? 'Right' : 'Left';
    const wrap = document.createElement('div'); wrap.className = 'lesfig'; box.appendChild(wrap);
    const left = H('div', '', wrap), right = H('div', '', wrap);
    if (sides.length > 1) H('h4', '', left, `${sname} ${W}`);
    const svg = E('svg', { class: 'plexsvg', viewBox: '0 0 845 455', role: 'img', 'aria-label': `${PLEX[limb].aria}, ${sname.toLowerCase()} side, lesion marked` }, left);
    drawPlexus(svg, limb, ps);
    left.insertAdjacentHTML('beforeend', `<p class="lkey"><span><i style="background:var(--lesion)"></i>Lesion</span><span><i style="background:repeating-linear-gradient(90deg,#e7a19a 0 7px,transparent 7px 11px)"></i>Downstream</span></p>`);
    // the limb with each muscle shaded by how much of its motor supply is lost or blocked
    const figs = H('div', 'minifigs' + (limb === 'leg' ? ' leg' : ''), right);
    const fill = name => { const m = MBY[name]; if (!m) return 'var(--musc-off)'; const w = weakOf(c, side, m); return w < 0.05 ? 'var(--musc-off)' : `color-mix(in srgb, var(--lesion) ${Math.round(30 + 70 * w)}%, #f6e9e4)`; };
    const tip = name => { const m = MBY[name]; const w = m ? weakOf(c, side, m) : 0, my = m ? myoOf(c, side, name).myo : 0; return `<b>${name}</b><br>${m ? muscleLabel(m) : ''}<br>${w < 0.05 ? 'Not affected' : my >= 0.05 ? Math.round(my * 100) + '% of muscle fibres lost (myopathy)' : Math.round(w * 100) + '% of motor axons lost or blocked'}`; };
    for (const s of ['ant', 'post']) {
      const f = H('div', '', figs);
      const sv = E('svg', { viewBox: VIEWBOX[limb][s], class: 'body', role: 'img', 'aria-label': `${sname} ${W}, ${s === 'ant' ? 'anterior' : 'posterior'}, muscles shaded by weakness` }, f);
      if (side === 'L') sv.style.transform = 'scaleX(-1)';
      buildFigure(sv, s === 'ant' ? G.MUS_ANT : G.MUS_POST, s, G, { id: `mini${side}${Math.random().toString(36).slice(2, 7)}`, fill, tip });
    }
    right.insertAdjacentHTML('beforeend', `<p class="lkey"><span><i class="sq" style="background:color-mix(in srgb, var(--lesion) 95%, #f6e9e4)"></i>Severe</span><span><i class="sq" style="background:color-mix(in srgb, var(--lesion) 40%, #f6e9e4)"></i>Partial</span><span><i class="sq" style="background:var(--musc-off)"></i>Spared</span></p>`);
  }
}

$('submit').onclick = () => {
  if (!st.c) return;
  const c = st.c, flash = id => { $(id).focus(); $(id).style.outline = '2px solid var(--lesion)'; setTimeout(() => $(id).style.outline = '', 1200); };
  const pick1 = readPick(1), pick2 = readPick(2);
  if (!pick1.loc) return flash(pick1.needDx ? 'imp1-dx' : 'imp-loc');
  if (pick2.needDx) return flash('imp2-dx');
  if (FOLLOW(pick1.loc).includes('side') && !pick1.side) return flash('imp1-side');
  // A lesion named once per side is the same as one lesion on both sides.
  let picks = [pick1].concat(pick2.loc ? [pick2] : []);
  if (picks.length === 2 && picks[0].loc === picks[1].loc && picks[0].side !== picks[1].side && picks[0].side && picks[1].side) picks = [Object.assign({}, picks[0], { side: 'both' })];
  const truths = [c.answer].concat(c.answer2 ? [c.answer2] : []);
  const used = new Set();
  const match = truths.map(t => { const k = picks.findIndex((p, j) => !used.has(j) && p.loc === t.loc); if (k >= 0) used.add(k); return { t, p: k >= 0 ? picks[k] : null }; });
  const extras = picks.filter((_, j) => !used.has(j));
  const did = id => {
    const [kind, name] = id.split(':'), main = c.answer.side === 'L' ? 'L' : 'R', other = main === 'R' ? 'L' : 'R';
    const sides = c.answer.side === 'both' || (c.answer2 && c.answer2.side !== c.answer.side) ? ['R', 'L'] : [main];
    if (kind === 'ncs') return sides.some(s => { const x = st.ncs[s][name]; return !!(x && (x.done.length || x.f)); });
    if (kind === 'emg') return sides.some(s => !!(st.emg[s][name] && st.emg[s][name].read));
    if (kind === 'side') { const s = name === 'other' ? other : name; return Object.values(st.ncs[s]).some(x => x.done.length) || Object.values(st.emg[s]).some(x => x.read); }
    return false;
  };
  const chip = (ok, txt) => `<span class="v ${ok ? 'ok' : 'no'}">${txt}</span>`;
  const sideTxt = s => SIDENAME[s] || 'not chosen';
  const W = LIMBWORD();
  // follow-up questions are graded only for a correctly localised lesion; the answers depend on the localisation
  const fu = (t, p) => followUpHtml(c, t, p, chip);
  const sideChip = (t, p) => t.side && FOLLOW(t.loc).includes('side') ? chip(p.side === t.side, `Side: ${p.side === t.side ? '✓ ' + sideTxt(t.side) : `you chose ${sideTxt(p.side)}; the answer is ${sideTxt(t.side)}`}`) : '';
  const whySide = (t, p) => !t.side || !FOLLOW(t.loc).includes('side') || p.side === t.side ? '' : `<p class="why"><b>Why ${sideTxt(t.side)}?</b> ${t.side === 'both' ? `The same abnormality is present on the right and the left ${W}: compare the two sides in the report.` : `The abnormal studies are on the ${sideTxt(t.side)} ${W}; the ${t.side === 'R' ? 'left' : 'right'} ${W} is normal${c.answer2 && c.answer2.side !== t.side ? ' for this lesion' : ''}.`}</p>`;
  const whyLoc = loc => (c.wrong && c.wrong[loc]) || 'That localisation would predict a different set of findings. Check which of the tests below it would have changed.';
  let h = '';
  if (truths.length === 1 && picks.length === 1) {
    // one lesion, one answer: localisation, side and pathophysiology
    const t = truths[0], p = picks[0], locOk = p.loc === t.loc, f = locOk ? fu(t, p) : { chips: '', why: '' };
    h += `<div class="verdict">${chip(locOk, `${IS_DIFFUSE.has(t.loc) && IS_DIFFUSE.has(p.loc) ? 'Diagnosis' : 'Localisation'}: ${locOk ? '✓ ' + LOCNAME[p.loc] : `you chose ${LOCNAME[p.loc]}; the answer is ${LOCNAME[t.loc]}`}`)}${sideChip(t, p)}${f.chips}</div>`;
    if (!locOk) h += `<p class="why"><b>Why not ${LOCNAME[p.loc]}?</b> ${whyLoc(p.loc)}</p>`;
    h += whySide(t, p) + f.why;
    if (!locOk) { const tf = trueFollowUps(c, t); if (tf) h += `<p class="note">For the correct localisation the follow-up answers are: ${tf}.</p>`; }
  } else {
    // two lesions in the case, or two in the answer: mark each real lesion, then any extra one
    match.forEach(({ t, p }, k) => {
      const name = `${LOCNAME[t.loc]}${t.side ? ', ' + sideTxt(t.side) : ''}`, f = p ? fu(t, p) : { chips: '', why: '' };
      h += `<div class="verdict">${chip(!!p, `${truths.length > 1 ? `Lesion ${k + 1}` : 'Lesion'}: ${p ? '✓ ' : 'missed: '}${name}`)}${p ? sideChip(t, p) + f.chips : ''}</div>`;
      if (p) h += whySide(t, p) + f.why;
      else if (c.miss && c.miss[t.loc]) h += `<p class="why"><b>What shows the ${LOCNAME[t.loc].replace(/^[A-Z][a-z]/, m => m.toLowerCase())}?</b> ${c.miss[t.loc]}</p>`;
    });
    for (const p of extras) {
      h += `<div class="verdict">${chip(false, `Not present: ${LOCNAME[p.loc]}`)}</div>`;
      h += `<p class="why"><b>Why not ${LOCNAME[p.loc]}?</b> ${truths.length === 1 && p === pick2 ? 'One lesion explains every finding here. ' : ''}${whyLoc(p.loc)}</p>`;
    }
  }
  if (c.oldSural != null && !(c.answer && c.answer.loc === 'pn')) h += `<p class="why" style="border-left-color:var(--ok);background:var(--ok-soft)"><b>The low sural SNAPs are normal here.</b> In this patient (over 65) the sural SNAP was ${c.oldSural === 0 ? 'absent' : 'very low'} on both sides. Above about 60–65 years the sural SNAP is often low or absent in healthy people, so on its own it does not mean a neuropathy; look for other evidence (the superficial peroneal SNAP, symptoms, the arms).</p>`;
  h += `<p class="dx">${c.dx}</p><ul>${c.teach.map(t => `<li>${t}</li>`).join('')}</ul>`;
  if (c.pattern) h += `<div class="recall"><span class="rl">Pattern to remember</span>${c.pattern}</div>`;
  h += `<h3>Tests that settle it</h3><ul class="keylist">${c.key.map(([lab, ids]) => `<li class="${ids.some(did) ? 'y' : 'x'}">${lab}</li>`).join('')}</ul>`;
  { // the lesions on each arm; axial segments (thoracic, bulbar, leg) are listed once, with the right arm
    const AXIAL = ['THOR', 'BULB', 'LUMB'], L = (c.left || []).filter(x => !(AXIAL.includes(x.at) && c.lesions.some(y => y.at === x.at)));
    const parts = [];
    // a full-body patient: list the lesions that belong to the limb on screen
    const shown = x => !(st.limb === 'arm' && x.legRoot) && !(st.limb === 'leg' && x.at === 'LUMB'), txt = xs => xs.filter(shown).map(lesionText).join('<br>');
    if (c.lesions.length) parts.push((L.length ? `<b>Right ${W}</b><br>` : '') + txt(c.lesions));
    if (L.length) parts.push((c.lesions.length ? `<b>Left ${W}</b><br>` : `Left ${W}: `) + txt(L));
    // a myopathy: the most affected muscles of the limb on screen
    for (const [s, sp] of [['R', c.myo], ['L', c.myoL]]) {
      if (!sp) continue;
      const top = MUSCLES.map(m => [m.name, myoOf(c, s, m.name)]).filter(([, o]) => o.myo >= 0.1).sort((a, b) => b[1].myo - a[1].myo);
      const extra = [sp.irr && 'fibrillations from necrotic fibres', sp.myot && 'myotonic discharges', sp.crd && 'complex repetitive discharges in ' + sp.crd.join(', ').toLowerCase(), sp.neuro && 'some loss of motor units in the worst muscles'].filter(Boolean);
      parts.push(`${c.myoL ? `<b>${s === 'R' ? 'Right' : 'Left'} ${W}</b><br>` : ''}Myopathy: ${top.length ? top.map(([n, o]) => `${n} ${Math.round(o.myo * 100)}%`).join(', ') + ' of muscle fibres lost' : `no muscle of the ${W} affected`}${extra.length ? '; ' + extra.join('; ') : ''}.`);
    }
    h += `<h3>Lesion in the model</h3><p class="note" style="margin-top:0">${parts.length ? parts.join('<br>') + (c.ongoing && !c.span ? '<br>Axon loss is ongoing: these are the losses reached at one year.' : c.ongoing ? '<br>Axon loss has been steady over the whole course.' : '') : 'No lesion.'}</p>`;
    h += `<div id="lesfigs"></div>`;
  }
  { // compare any grades entered by hand with the model's readings
    // One block per muscle; each finding is a row with your grade and the model's reading in separate, labelled columns.
    const FN = { ia: 'Insertional activity', fib: 'Fibrillations / PSWs', fasc: 'Fasciculations', amp: 'MUAP amplitude', dur: 'MUAP duration', poly: 'Polyphasia', recruit: 'Recruitment', interference: 'Interference pattern' };
    const blocks = [], fi = v => GRADES.fib.findIndex(g => g[0] === v);
    for (const s of ['R', 'L']) for (const [n, e] of Object.entries(st.emg[s])) {
      if (!e.read || !GKEYS.some(k => e.user[k])) continue;
      const mg = modelGrade(e.read), u = e.user;
      let graded = 0, agree = 0;
      const rows = GKEYS.filter(k => e.act || !ACT_KEYS.includes(k)).map(k => {
        const m = mg[k], none = m === '—', yours = u[k];
        let cls = 'skip', res = 'Not graded';
        if (yours) {
          graded++;
          const exact = yours === m, near = k === 'fib' && !exact && !none && Math.abs(fi(yours) - fi(m)) <= 1;
          if (exact || near) { agree++; cls = 'hit'; res = exact ? '<span aria-hidden="true">✓</span> Agrees' : '<span aria-hidden="true">✓</span> Within one step'; }
          else { cls = 'miss'; res = '<span aria-hidden="true">✗</span> Differs'; }
        } else if (!none) res = 'Not graded';
        return `<tr class="${cls}"><th scope="row">${FN[k]}</th><td class="you">${yours ? GLABEL(k, yours) : '—'}</td><td class="mod">${none ? 'No unit to grade' : GLABEL(k, m)}</td><td class="res">${res}</td></tr>`;
      }).join('');
      blocks.push(`<div class="gcmp"><div class="gh"><span>${n} · ${s === 'R' ? 'right' : 'left'}</span><span class="gs">${agree} of ${graded} graded agree${e.act ? '' : ' · motor units not examined'}</span></div>` +
        `<table><thead><tr><th>Finding</th><th>Your grade</th><th class="mod">Model's reading</th><th>Result</th></tr></thead><tbody>${rows}</tbody></table></div>`);
    }
    if (blocks.length) h += `<h3>Your needle grades against the model's</h3><p class="note" style="margin-top:0">The model's reading is the correct answer for this needle position. Fibrillation grades within one step count as agreeing.</p>${blocks.join('')}`;
  }
  h += `<div class="row" style="margin-top:12px"><button class="btn primary" type="button" id="next">Next patient</button></div>`;
  $('result').innerHTML = `<div class="result">${h}</div>`;
  $('result-panel').classList.remove('hidden');
  try { drawLesionFigures(c, $('lesfigs')); } catch (err) { console.error(err); $('lesfigs').textContent = 'The diagram could not be drawn.'; }
  $('next').onclick = () => $('rand').onclick();
  st.submitted = true; solved.add(c.id);
  renderCaseList();
  $('result-panel').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  $('result-panel').focus({ preventScroll: true });
};

// ===================== guide =====================
(() => {
  const rows = Object.entries(NCS.STUDIES).map(([k, S]) => S.kind === 'motor'
    ? `<tr><td>${S.name} (${S.rec})</td><td>${S.ref.amp ? '≥' + S.ref.amp + ' mV' : 'compare sides'}</td><td>≤${S.ref.dl} ms</td><td>${S.ref.cv ? '≥' + S.ref.cv + ' m/s' : '—'}</td><td>${S.ref.f ? '≤' + S.ref.f + ' ms' : '—'}</td></tr>`
    : `<tr><td>${S.name} (${S.stim.toLowerCase()} → ${S.rec.toLowerCase()}, ${S.len / 10} cm)</td><td>≥${S.ref.amp} µV</td><td>≤${S.ref.pl} ms (peak)</td><td>—</td><td>—</td></tr>`).join('');
  const meas = Object.entries(UNIT_SIZE).filter(([, v]) => v[1] === 'measured').map(([n, v]) => `${n} ${v[0]}`).join(', ');
  $('g-units').innerHTML = `only four muscles have published counts of muscle fibres per motor unit (innervation ratio): ${meas}. These come from whole-muscle counts of motor axons and fibres (Feinstein and colleagues 1955; Buchthal 1961), as tabulated by Karpati (2010). Gath and Stålberg (1981) estimated much lower values for biceps (209) and deltoid (239) by a different method, so the figures do not agree across methods. Every other muscle here uses an estimate between 150 and 800 chosen by analogy with the measured muscle of similar size and role (large proximal muscles about 550–750, forearm muscles 250–450, hand muscles 320–340, tongue 150): these are not measurements. Larger units mean fewer units in the needle's reach. The size of a single MUAP is kept in the usual range in every muscle, because reported amplitudes and durations do not change much with innervation ratio.`;
  $('g-refs').innerHTML = `<div class="repwrap"><table><thead><tr><th>Study</th><th>Amplitude</th><th>Latency</th><th>Velocity</th><th>F wave</th></tr></thead><tbody>${rows}</tbody></table></div>`;
})();
const guideEl = $('guide');
const repEl = $('repdlg');
$('open-rep').onclick = () => { renderReport(); if (repEl.showModal) repEl.showModal(); else repEl.setAttribute('open', ''); };
$('r-close').onclick = () => { if (repEl.close) repEl.close(); else repEl.removeAttribute('open'); };
repEl.addEventListener('click', e => { if (e.target === repEl) $('r-close').onclick(); });
$('open-guide').onclick =() => { if (guideEl.showModal) guideEl.showModal(); else guideEl.setAttribute('open', ''); };
$('g-close').onclick = () => { if (guideEl.close) guideEl.close(); else guideEl.removeAttribute('open'); };
guideEl.addEventListener('click', e => { if (e.target === guideEl) $('g-close').onclick(); });

// Embedded in the brachial plexus simulator: ../emg-cases/?embed=1&les=UT,R_C5&sev=0.8&weeks=6&mystery=0
// The lesion is pure axon loss at the given severity on each segment, as in that simulator; the left arm is normal.
const QS = new URLSearchParams(location.search);
if (QS.get('embed') === '1') {
  document.documentElement.classList.add('embed');
  const sev = Math.min(1, Math.max(0.05, +QS.get('sev') || 1));
  const weeks = Math.min(260, Math.max(0, Math.round(+QS.get('weeks') || 0)));
  const les = (QS.get('les') || '').split(',').filter(id => Object.prototype.hasOwnProperty.call(LESNAME, id));
  const mystery = QS.get('mystery') === '1';
  loadCase(-1, { id: 'custom', custom: true, mystery, sev, weeks, title: mystery ? 'Mystery lesion (brachial plexus simulator)' : 'Lesion from the brachial plexus simulator',
    lesions: les.map(at => ({ at, axon: sev })) });
  document.querySelector('header h1').textContent = 'EMG lab: study this lesion';
} else loadCase(0);
setMode('ncs');
