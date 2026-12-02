// ===================== CASE LOGIC: turns a case's lesions into nerve conduction and needle EMG findings =====================

// The examination as written is one paragraph; show it as labelled lines (inspection, strength, reflexes,
// sensation, other tests). Each sentence goes under the first heading whose words it contains, in this order.
const EXAM_PARTS = [
  ['Reflexes', /reflex|Hoffmann|plantar/i],
  ['Special tests', /Tinel|Phalen|Spurling|Froment|Horner|reproduc|Romberg|straight-leg|stretch test|Gowers|Beevor|myotonia|vital capacity/i],
  ['Sensation', /pinprick|sensation|numb|vibration|two-point|touch/i],
  ['Inspection', /deformity|valgus/i],
  ['Strength', /strength|abduction|flexion|extension|rotation|pronation|pinch|grip|movement|give[s]? way/i],
  ['Inspection', /./]
];
function examHtml(text) {
  const groups = new Map(EXAM_PARTS.map(([k]) => [k, []]));
  for (const s of text.match(/[^.]+(\.(?=\s|$)|$)/g).map(x => x.trim()).filter(Boolean)) {
    // "Sensation and reflexes normal" belongs in both lines
    if (/sensation/i.test(s) && /reflex/i.test(s) && s.length < 60) { groups.get('Sensation').push(s); groups.get('Reflexes').push(s); continue; }
    groups.get(EXAM_PARTS.find(([, re]) => re.test(s))[0]).push(s);
  }
  const order = ['Inspection', 'Strength', 'Reflexes', 'Sensation', 'Special tests'];
  return '<dl class="exam">' + order.filter(k => groups.get(k).length).map(k => `<dt>${k}</dt><dd>${groups.get(k).join(' ')}</dd>`).join('') + '</dl>';
}
// Why the chosen pathophysiology does not fit this case
function pathWhy(c, path) {
  const a = c.answer.path;
  if (!path) return '';
  if (a.includes('none')) return 'The study is normal: there is no axon loss and no demyelination.';
  if (path === 'none') return 'The study is abnormal: it shows ' + (a.includes('axonal') ? 'axon loss' : 'focal slowing or conduction block') + '.';
  if (path === 'axonal') return 'Axon loss alone gives low amplitudes at every site with preserved velocities. Here there is also focal slowing or conduction block.';
  if (a.includes('axonal')) return 'There is no focal slowing or block here: the amplitudes are low and the velocities are preserved, with fibrillations on needle EMG. That is axon loss.';
  return '';
}

function lesionsFor(c, side) { return side === 'L' ? (c.left || []) : c.lesions; }
// fraction of a lesion's axon loss present at the time of study (motor neuron disease accrues over a year)
function progress(c) { return c.ongoing ? Math.min(1, c.weeks / (c.span || 52)) : 1; }
function lesMap(c, side) { const L = {}; for (const x of lesionsFor(c, side)) L[x.at] = x; return L; }

// Per-muscle EMG parameters: fraction of motor units lost, fraction of the rest blocked
// A lesion may carry its own age in weeks (an old lesion beside a new one); the muscle takes the age of the
// lesion that removes most of its axons, else the case's.
const n0 = m => m.contrib[0][2]; // a muscle's (first) nerve
function muscleParams(c, side, m) {
  const L = lesMap(c, side);
  let f = 0, blk = 0, weeks = c.weeks, top = 0;
  for (const [r, w, n] of m.contrib) {
    let a = 1, b = 1;
    for (const s of routeOf(r, n)) {
      const x = L[s]; if (!x) continue; a *= 1 - (x.axon || 0); b *= 1 - (x.block || 0);
      const hit = w * ((x.axon || 0) + (x.block || 0));
      if (x.weeks !== undefined && hit > top) { top = hit; weeks = x.weeks; } else if (hit > top) { top = hit; weeks = c.weeks; }
    }
    f += w * a; blk += w * a * (1 - b);
  }
  if (L.LEN && n0(m) !== 'PPR') { const k = 1 - (L.LEN.axon || 0) * (LEN_REACH[m.name] || 0); f *= k; blk *= k; }
  const D = L.DIFF, mo = myoOf(c, side, m.name);
  if (D) { const al = D.axLen || 0, k = 1 - (D.axon || 0) * (1 - al + al * REACH(m.name)); f *= k; blk *= k; }
  if (mo.neuro) { f *= 1 - mo.neuro; blk *= 1 - mo.neuro; }
  let block = f > 0 ? blk / f : 0;
  if (D) block = 1 - (1 - block) * (1 - (D.nblock !== undefined ? D.nblock : D.rblock || 0));
  return { loss: Math.max(0, 1 - f), block, weeks, myo: mo.myo, irr: mo.irr, myot: mo.myot, crd: mo.crd };
}

// Needle EMG of muscle m with the needle at (nx, ny) mm in the model cross-section.
// Returns the model state, its summary, the same position in normal muscle (so that sampling
// differences between needle positions are not mistaken for disease), and the reading.
const emgRefCache = new Map();
function emgStudy(c, side, m, nx, ny) {
  const mp = muscleParams(c, side, m);
  const M = EMG.modelFor(m.name, unitIR(m.name));
  const p = Object.assign(EMG.defaults(), { loss: mp.loss, block: mp.block, weeks: mp.weeks, ongoing: !!c.ongoing && mp.loss > 0, noFasc: !!c.noFasc, nx, ny, M,
    myo: mp.myo || 0, infl: !!mp.irr, myotonia: !!mp.myot, crd: !!mp.crd, span: c.span || 0 });
  const S = EMG.state(p), SM = EMG.summary(S);
  const key = m.name + '|' + nx.toFixed(2) + ',' + ny.toFixed(2);
  let REF = emgRefCache.get(key);
  if (!REF) {
    const RS = EMG.state(Object.assign(EMG.defaults(), { nx, ny, M }));
    REF = EMG.summary(RS); REF.S = RS;
    REF.maxVis = EMG.recruit(RS, 1).firing.filter(x => REF.vis.some(v => v.u === x.u)).length;
    emgRefCache.set(key, REF);
  }
  const same = SM.infos.map(i => EMG.unitInfo(REF.S, i.u)).filter(i => i.m);
  SM.refAmp = same.length ? same.reduce((s, i) => s + i.m.pp, 0) / same.length : REF.amp;
  SM.refDur = same.length ? same.reduce((s, i) => s + i.m.dur, 0) / same.length : REF.dur;
  SM.refPoly = same.length ? same.filter(i => i.m.phases > 4).length / same.length : REF.poly;
  return { S, SM, REF, p, mp, read: emgReading(S, SM, REF, p) };
}
// Graded reading, as an electromyographer would write it in the report
function emgReading(S, SM, REF, p) {
  const r = {};
  const noUnits = !SM.infos.length;
  r.fib = EMG.grade(SM.fibN);
  r.fasc = p.ongoing && !p.noFasc && p.loss > 0 && S.T > 0;
  r.ia = SM.fibN > 0 ? 'increased' : 'normal';
  const c = (v, ref, hi, lo) => v === null ? 'none' : v > ref * hi ? 'hi' : v < ref * lo ? 'lo' : 'ok';
  const ampC = noUnits ? 'none' : c(SM.amp, SM.refAmp, 1.4, 0.72), durC = noUnits ? 'none' : c(SM.dur, SM.refDur, 1.2, 0.75);
  r.amp = { hi: 'increased', lo: 'reduced', ok: 'normal', none: '—' }[ampC];
  r.dur = { hi: 'increased', lo: 'reduced', ok: 'normal', none: '—' }[durC];
  r.poly = noUnits ? '—' : SM.poly > Math.max(0.3, SM.refPoly + 0.2) ? 'increased' : 'normal';
  r.unstable = !noUnits && SM.unstable >= 2;
  // one summary word for the motor unit morphology
  // Early reinnervation: immature sprouts make units long, polyphasic and unstable before they grow in
  // amplitude, so a long duration in unstable units of normal amplitude reads "polyphasic, unstable", not "large".
  // Myopathic units (added 2026-11-30): short or small and stable, often polyphasic.
  const small = (ampC === 'lo' || durC === 'lo') && durC !== 'hi' && !r.unstable;
  r.muap = noUnits ? 'none' : ampC === 'hi' ? (r.unstable ? 'large, unstable' : 'large') : durC === 'hi' && !r.unstable ? 'large' : small ? (r.poly === 'increased' ? 'small, polyphasic' : 'small') : (r.unstable || r.poly === 'increased' || durC === 'hi') ? 'polyphasic, unstable' : 'normal';
  // other spontaneous activity, named in the report's comment column
  r.other = [p.myotonia && 'Myotonic discharges', EMG.crdHere(p) && 'CRDs'].filter(Boolean).join(', ');
  if (p.myotonia) r.ia = 'increased';
  const reduced = !noUnits && SM.recFreq > 12;
  // early recruitment: more units fire at low effort than in normal muscle. Counted over all units, not only those
  // big enough to read (myopathic units can be too small to stand out, yet they fire). Changed 2026-11-30.
  const early = !noUnits && (SM.lowEffortUnits >= Math.max(REF.lowEffortUnits + 2, REF.lowEffortUnits * 1.2) || SM.lowEffortAll >= Math.max(REF.lowEffortAll + 3, REF.lowEffortAll * 1.25));
  // fewer than two units left in the whole muscle: one unit fires alone, however hard the effort
  r.recruit = noUnits ? 'none' : (reduced || SM.recFreq === null) ? 'reduced' : early ? 'early' : 'normal';
  r.recFreq = SM.recFreq;
  const mx = EMG.recruit(S, 1), visIds = SM.vis.map(v => v.u), nMax = mx.firing.filter(f => visIds.includes(f.u)).length;
  r.interference = nMax === 0 ? 'none' : nMax >= 0.8 * REF.maxVis ? 'full' : nMax >= 0.3 * REF.maxVis ? 'reduced' : 'discrete';
  r.maxForce = mx.maxForce;
  return r;
}

// Conduction study parameters for one study on one side
function ncsParams(c, side, key) {
  const st = NCS.STUDIES[key], L = lesMap(c, side), p = NCS.defaults(), pr = progress(c);
  const ax = s => (L[s] && L[s].axon || 0) * pr;
  if (st.kind === 'motor') {
    let f = 0;
    for (const [r, w, n] of MBY[st.muscle].contrib) { let a = 1; for (const s of routeOf(r, n)) a *= 1 - ax(s); f += w * a; }
    if (L.LEN) f *= 1 - (L.LEN.axon || 0) * (LEN_REACH[st.muscle] || 0) * pr;
    const D = L.DIFF, mo = myoOf(c, side, st.muscle);
    if (D) {
      const al = D.axLen || 0;
      f *= 1 - (D.axon || 0) * pr * (1 - al + al * REACH(st.muscle));
      st.segs.forEach(s => {
        const d = s.id === 'd' ? (D.dl !== undefined ? D.dl : D.dem) : s.id === 'p' || s.id === 'r' ? (D.prox !== undefined ? D.prox : D.dem) : D.dem;
        if (d) p.dem[s.id] = { d, len: s.len, spread: D.spread, eq: D.eq };
        const b = (D.block || {})[key + '.' + s.id]; if (b) p.block[s.id] = b;
      });
      if (D.rblock) p.block.r = 1 - (1 - (p.block.r || 0)) * (1 - D.rblock);
    }
    if (mo.neuro) f *= 1 - mo.neuro;
    if (mo.myo) p.ampMul = Math.max(0.2, 1 - 1.2 * mo.myo); // fibres lost in the recording muscle
    p.motorLoss = 1 - f;
    st.segs.forEach(s => {
      for (const id of s.bp || []) {
        const x = L[id]; if (!x) continue;
        if (x.block) p.block[s.id] = x.block;
        if (x.dem) p.dem[s.id] = { d: x.dem, len: x.focal || s.len, spread: x.spread };
      }
    });
  } else {
    let a = 1;
    // preganglionic roots spare the SNAP; so do motor-only lesions (multifocal motor neuropathy)
    for (const s of routeOf(st.root, st.nerve)) if (!s.startsWith('R_') && !(L[s] && L[s].motorOnly)) a *= 1 - ax(s);
    if (L.LEN) a *= 1 - (L.LEN.sens || 0) * (st.reach || 0) * pr;
    for (const x of [L.DIFF, L.DRG]) {
      if (!x) continue;
      a *= 1 - diffSnap(x, key) * pr;
      const sd = x.sdemBy && x.sdemBy[key] !== undefined ? x.sdemBy[key] : x.sdem;
      if (sd) p.sdem = { d: sd, len: st.len, spread: x.spread, eq: x.eq };
    }
    p.sensLoss = 1 - a;
    // over 65 the sural SNAP is often very low or absent in healthy people; c.oldSural (set at random when the patient
    // is loaded) is the fraction left, on both sides
    if (key === 'sur' && c.oldSural != null) p.sensLoss = 1 - (1 - p.sensLoss) * c.oldSural;
    for (const id of st.bp || []) {
      const x = L[id]; if (!x) continue;
      if (x.block) p.sblock = x.block;
      if (x.dem) p.sdem = { d: x.dem, len: x.focal || st.len, spread: x.spread };
    }
  }
  return p;
}
