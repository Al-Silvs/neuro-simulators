// ===================== MODEL: nerve conduction studies (the studies, their reference values and waveforms) =====================

// Nerve conduction model, generalised from the EMG & NCS simulator. Each study has a population
// of motor or sensory axons with their own conduction velocities. A study's nerve is split into
// segments (distal to proximal); a lesion can remove axons (axon loss), block them in one segment
// (conduction block) or slow them over a focal length of one segment (demyelination).
// CMAPs and SNAPs are sums of single-unit waveforms shifted by each axon's arrival time, so
// dispersion, phase cancellation, block and slowing come from the same arithmetic.
const NCS = (() => {
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Axon populations (fitted): motor CV 42-59 m/s and sensory 40-60 m/s, so the fastest fibres give normal
  // conduction velocities of ~57-60 m/s (lower limits 49 motor, 50 sensory [P&S]). Amplitudes are scaled so
  // each study's normal response equals its `target` (below).
  const NM = 160, NSN = 200, DT = 0.02;
  function build(seed) {
    const r = rng(seed);
    const motor = [];
    for (let i = 0; i < NM; i++) {
      const u = r();
      motor.push({
        cv: 42 + 17 * Math.pow(u, 0.7), rank: 0,
        amp: (0.5 + 1.1 * u) * (0.75 + 0.5 * r()),
        rLoss: r(), rInj: r(), rDeg: r(), rF: r(),
        rPatch: Array.from({ length: 6 }, r), rBlock: Array.from({ length: 6 }, r), rTerm: r()
      });
    }
    const sens = [];
    for (let i = 0; i < NSN; i++) {
      const u = r();
      sens.push({ cv: 40 + 20 * Math.pow(u, 0.8), amp: (0.6 + 0.8 * u) * (0.8 + 0.4 * r()), rLoss: r(), rInj: r(), rDeg: r(), rPatch: r(), rBlock: r() });
    }
    return { motor, sens };
  }
  const POP = build(20261119);

  // unit waveforms, negative-up (EMG display convention). Shapes fitted so the normal CMAP negative phase
  // lasts ~4.5 ms and the SNAP negative phase ~1.3 ms with onset-to-peak ~0.65 ms, as in normal studies [P&S].
  const gam = (t, tau) => t <= 0 ? 0 : (t / tau) * (t / tau) * Math.exp(2 * (1 - t / tau));
  const gamk = (t, tau, k) => t <= 0 ? 0 : Math.pow(t / tau, k) * Math.exp(k * (1 - t / tau));
  const motorUnitWave = t => gamk(t, 1.5, 1.2) - 0.42 * gam(t - 2.2, 2.8);
  const sensUnitWave = t => gam(t, 0.42) - 0.55 * gam(t - 0.55, 0.6);

  // Studies. Motor: segments distal to proximal, lengths in mm; a site with k = n stimulates at
  // the proximal end of segment n-1, so its impulse crosses segments 0..n-1. `bp` lists the
  // brachial plexus model's segments that lie inside a study segment (where a block or focal
  // slowing at that lesion acts). `muscle` names the BP muscle whose axons make up the CMAP.
  // Sensory: antidromic or orthodromic over `len` mm; `root`/`nerve` give the BP route.
  // pos: [surface, x, y] in the anterior drawing frame of the arm figure.
  // ref: lower limits of amplitude (mV motor, uV sensory) and CV, upper limits of distal/peak latency and
  // minimum F latency, from the [P&S] normal-value tables at their standard distances (motor 7 cm wrist-APB/ADM,
  // sensory antidromic 14 cm median D2, radial snuffbox 10 cm, LABC and MABC 12 cm, DUC 8 cm, palmar 8 cm).
  // ulnFDI (>=7 mV, <=4.5 ms) matches commonly used lab limits; I could not confirm its source.
  // mcnM and axnM latencies: mean + 2 SD from Erb's point [Kr72]; no amplitude limit (see [Bu09]).
  // target: the model's normal amplitude, about 2x the lower limit (a typical mean); fitted, not from a table.
  // Segment lengths are typical adult distances, not measured.
  const STUDIES = {
    medM: {
      kind: 'motor', name: 'Median motor', rec: 'APB', muscle: 'APB', residual: 2.1, window: 30, target: 8.5, F: true,
      segs: [{ id: 'd', len: 70, bp: ['MEDW'] }, { id: 'f', len: 230, bp: ['MEDF'] }, { id: 'a', len: 150, mult: 1.05, bp: ['MED1'] }, { id: 'p', len: 220, mult: 1.1 }, { id: 'r', len: 70, mult: 1.1 }],
      sites: [{ name: 'Wrist', k: 1, pos: ['ant', 136, 552] }, { name: 'Elbow', k: 2, pos: ['ant', 160, 326] }],
      recPos: ['ant', 116, 610], ref: { amp: 4.0, dl: 4.4, cv: 49, f: 31 }
    },
    ulnM: {
      kind: 'motor', name: 'Ulnar motor', rec: 'ADM', muscle: 'ADM', residual: 1.6, window: 30, target: 10, F: true,
      segs: [{ id: 'd', len: 70, bp: ['ULNW'] }, { id: 'f', len: 200, bp: ['ULNF'] }, { id: 'e', len: 100, bp: ['ULN1'] }, { id: 'a', len: 100, mult: 1.05 }, { id: 'p', len: 220, mult: 1.1 }, { id: 'r', len: 70, mult: 1.1 }],
      sites: [{ name: 'Wrist', k: 1, pos: ['ant', 163, 552] }, { name: 'Below elbow', k: 2, pos: ['ant', 190, 372] }, { name: 'Above elbow', k: 3, pos: ['ant', 192, 282] }],
      recPos: ['ant', 186, 622], ref: { amp: 6.0, dl: 3.3, cv: 49, f: 32 }
    },
    ulnFDI: {
      kind: 'motor', name: 'Ulnar motor', rec: 'FDI', muscle: 'First dorsal interosseous', residual: 2.0, window: 30, target: 11,
      segs: [{ id: 'd', len: 90, bp: ['ULNW'] }, { id: 'f', len: 200, bp: ['ULNF'] }, { id: 'e', len: 100, bp: ['ULN1'] }, { id: 'a', len: 100, mult: 1.05 }, { id: 'p', len: 220, mult: 1.1 }, { id: 'r', len: 70, mult: 1.1 }],
      sites: [{ name: 'Wrist', k: 1, pos: ['ant', 163, 552] }, { name: 'Below elbow', k: 2, pos: ['ant', 190, 372] }, { name: 'Above elbow', k: 3, pos: ['ant', 192, 282] }],
      recPos: ['post', 114, 632], ref: { amp: 7.0, dl: 4.5, cv: 49 }
    },
    radM: {
      kind: 'motor', name: 'Radial motor', rec: 'EIP', muscle: 'EIP', residual: 1.4, window: 30, target: 4.5,
      segs: [{ id: 'd', len: 60 }, { id: 'f', len: 110, bp: ['PIN'] }, { id: 'e', len: 100 }, { id: 's', len: 100, bp: ['RAD2'] }, { id: 'p', len: 250, mult: 1.1 }, { id: 'r', len: 70, mult: 1.1 }],
      sites: [{ name: 'Forearm', k: 1, pos: ['post', 131, 470] }, { name: 'Elbow', k: 2, pos: ['ant', 117, 338] }, { name: 'Below spiral groove', k: 3, pos: ['post', 120, 278] }, { name: 'Above spiral groove', k: 4, pos: ['post', 178, 140] }],
      recPos: ['post', 146, 528], ref: { amp: 2.0, dl: 2.9, cv: 49 }
    },
    mcnM: {
      kind: 'motor', name: 'Musculocutaneous motor', rec: 'Biceps', muscle: 'Biceps', residual: 1.0, window: 30, target: 7,
      segs: [{ id: 'd', len: 240, mult: 1.2 }, { id: 'r', len: 70, mult: 1.1 }],
      sites: [{ name: "Erb's point", k: 1, pos: ['ant', 262, 6] }],
      recPos: ['ant', 142, 228], ref: { amp: null, dl: 5.7 }
    },
    axnM: {
      kind: 'motor', name: 'Axillary motor', rec: 'Deltoid', muscle: 'Deltoid', residual: 1.2, window: 30, target: 9,
      segs: [{ id: 'd', len: 170, mult: 1.2 }, { id: 'r', len: 70, mult: 1.1 }],
      sites: [{ name: "Erb's point", k: 1, pos: ['ant', 262, 6] }],
      recPos: ['ant', 108, 112], ref: { amp: null, dl: 4.9 }
    },
    medS: {
      kind: 'sensory', name: 'Median sensory', rec: 'Digit 2', stim: 'Wrist', root: 'C6', nerve: 'MEDW', len: 130, target: 38, bp: ['MEDW'],
      stimPos: ['ant', 136, 552], recPos: ['ant', 113, 706], ref: { amp: 20, pl: 3.5 }
    },
    ulnS: {
      kind: 'sensory', name: 'Ulnar sensory', rec: 'Digit 5', stim: 'Wrist', root: 'C8', nerve: 'ULNW', len: 110, target: 30, bp: ['ULNW'],
      stimPos: ['ant', 163, 552], recPos: ['ant', 187, 690], ref: { amp: 17, pl: 3.1 }
    },
    radS: {
      kind: 'sensory', name: 'Superficial radial sensory', rec: 'Snuffbox', stim: 'Forearm', root: 'C6', nerve: 'SRN', len: 100, target: 30,
      stimPos: ['post', 112, 470], recPos: ['post', 112, 580], ref: { amp: 15, pl: 2.9 }
    },
    labc: {
      kind: 'sensory', name: 'Lateral antebrachial cutaneous', rec: 'Lateral forearm', stim: 'Elbow', root: 'C6', nerve: 'MCN', len: 120, target: 20,
      stimPos: ['ant', 132, 330], recPos: ['ant', 112, 452], ref: { amp: 10, pl: 3.0 }
    },
    mabc: {
      kind: 'sensory', name: 'Medial antebrachial cutaneous', rec: 'Medial forearm', stim: 'Elbow', root: 'T1', nerve: 'MABC', len: 120, target: 12,
      stimPos: ['ant', 176, 322], recPos: ['ant', 176, 452], ref: { amp: 5, pl: 3.2 }
    },
    duc: {
      kind: 'sensory', name: 'Dorsal ulnar cutaneous', rec: 'Dorsal hand', stim: 'Forearm', root: 'C8', nerve: 'ULN', len: 80, target: 18,
      stimPos: ['post', 180, 500], recPos: ['post', 176, 606], ref: { amp: 8, pl: 2.5 }
    },
    medP: {
      kind: 'sensory', name: 'Median palmar (mixed)', rec: 'Wrist', stim: 'Palm', root: 'C6', nerve: 'MEDW', len: 80, target: 80, bp: ['MEDW'], ortho: true,
      stimPos: ['ant', 132, 628], recPos: ['ant', 136, 552], ref: { amp: 50, pl: 2.2 }
    },
    ulnP: {
      kind: 'sensory', name: 'Ulnar palmar (mixed)', rec: 'Wrist', stim: 'Palm', root: 'C8', nerve: 'ULNW', len: 80, target: 25, bp: ['ULNW'], ortho: true,
      stimPos: ['ant', 170, 632], recPos: ['ant', 163, 552], ref: { amp: 12, pl: 2.2 }
    },
    // ---- lower limb (added 2026-11-30). Reference limits as recalled from the [P&S] lower-limb table: peroneal EDB
    // >=2 mV, <=6.5 ms, >=44 m/s, F <=56 ms; peroneal TA >=3 mV, <=6.7 ms, >=44 m/s; tibial AH >=4 mV, <=5.8 ms,
    // >=41 m/s, F <=56 ms; sural and superficial peroneal >=6 uV, peak <=4.4 ms at 14 cm. Only the tibial limits were
    // confirmed against a published table on 2026-11-30; check the others against the book.
    // Leg nerves conduct more slowly than arm nerves: mult 0.85 brings the fastest fibres to ~50 m/s.
    // Stimulation and recording positions are set with the leg figure (pos: null here).
    perM: {
      kind: 'motor', name: 'Peroneal motor', rec: 'EDB', muscle: 'EDB', residual: 2.6, window: 30, target: 6, F: true,
      segs: [{ id: 'd', len: 80, mult: .85 }, { id: 'f', len: 300, mult: .85, bp: ['DPN'] }, { id: 'k', len: 100, mult: .85, bp: ['CPN'] }, { id: 'p', len: 450, mult: .95, bp: ['SCI', 'SCIP'] }, { id: 'r', len: 150 }],
      sites: [{ name: 'Ankle', k: 1, pos: null }, { name: 'Below fibular head', k: 2, pos: null }, { name: 'Popliteal fossa', k: 3, pos: null }],
      recPos: null, ref: { amp: 2.0, dl: 6.5, cv: 44, f: 56 }
    },
    perTA: {
      kind: 'motor', name: 'Peroneal motor', rec: 'Tib ant', muscle: 'Tibialis anterior', residual: 2.0, window: 30, target: 6,
      segs: [{ id: 'd', len: 100, mult: .85, bp: ['DPN'] }, { id: 'k', len: 100, mult: .85, bp: ['CPN'] }, { id: 'p', len: 450, mult: .95, bp: ['SCI', 'SCIP'] }, { id: 'r', len: 150 }],
      sites: [{ name: 'Below fibular head', k: 1, pos: null }, { name: 'Popliteal fossa', k: 2, pos: null }],
      recPos: null, ref: { amp: 3.0, dl: 6.7, cv: 44 }
    },
    tibM: {
      kind: 'motor', name: 'Tibial motor', rec: 'AH', muscle: 'Abductor hallucis', residual: 2.5, window: 30, target: 12, F: true,
      segs: [{ id: 'd', len: 100, mult: .85, bp: ['TIBA'] }, { id: 'f', len: 400, mult: .85, bp: ['TIB'] }, { id: 'p', len: 450, mult: .95, bp: ['SCI', 'SCIT'] }, { id: 'r', len: 150 }],
      sites: [{ name: 'Ankle', k: 1, pos: null }, { name: 'Popliteal fossa', k: 2, pos: null }],
      recPos: null, ref: { amp: 4.0, dl: 5.8, cv: 41, f: 56 }
    },
    sur: {
      kind: 'sensory', name: 'Sural sensory', rec: 'Lateral ankle', stim: 'Calf', root: 'S1', nerve: 'SUR', len: 140, mult: .85, target: 18, reach: 1,
      stimPos: null, recPos: null, ref: { amp: 6, pl: 4.4 }
    },
    spS: {
      kind: 'sensory', name: 'Superficial peroneal sensory', rec: 'Ankle', stim: 'Lateral leg', root: 'L5', nerve: 'SPN', len: 140, mult: .85, target: 14, reach: 1,
      stimPos: null, recPos: null, ref: { amp: 6, pl: 4.4 }
    }
  };

  function defaults() { return { motorLoss: 0, sensLoss: 0, dem: {}, block: {}, sdem: null, sblock: 0 }; }

  // speed factor for an axon in a demyelinated stretch: d sets the mean slowing, spread how much
  // axons differ from one another (1 = patchy, as in the EMG & NCS simulator; small = uniform)
  function demF(dm, r) { const s = dm.spread === undefined ? 1 : dm.spread; return 1 - dm.d * (1 - s / 2 + s * r); }
  // eq (0-1, added 2026-11-30): pulls each axon's velocity toward 50 m/s before it is slowed. In an inherited myelinopathy
  // (CMT1A) all fibres are slowed to a similar velocity, so the CMAP is not dispersed; without this, slowing every axon by
  // the same factor stretches the normal spread of arrival times and fakes a conduction block. Fitted, not measured.
  const eqCv = (cv, dm) => dm && dm.eq ? cv + (50 - cv) * dm.eq : cv;
  function segTime(len, cv, dm, r) {
    if (!dm) return len / cv;
    const f = demF(dm, r);
    if (f < 0.18) return Infinity; // too slow to conduct: blocked
    const fr = Math.min(1, dm.len / len);
    return (len / cv) * (1 - fr + fr / f);
  }
  function motorAxon(p, st, ax) {
    if (ax.rLoss < p.motorLoss) return null;
    const seg = st.segs.map((s, si) => {
      if ((p.block[s.id] || 0) > ax.rBlock[si]) return Infinity;
      return segTime(s.len, eqCv(ax.cv, p.dem[s.id]) * (s.mult || 1), p.dem[s.id], ax.rPatch[si]);
    });
    // terminal latency lengthens when the distal segment is demyelinated
    const dm = p.dem[st.segs[0].id];
    let resid = st.residual;
    if (dm) { const f = Math.max(0.18, demF(dm, ax.rPatch[0])); resid *= 1 + 0.3 * (1 / f - 1); }
    return { seg, resid };
  }
  function sensAxon(p, st, ax) {
    if (ax.rLoss < p.sensLoss) return null;
    if ((p.sblock || 0) > ax.rBlock) return null;
    return segTime(st.len, eqCv(ax.cv, p.sdem) * (st.mult || 1), p.sdem, ax.rPatch);
  }
  function traceFrom(arrivals, wave, window) {
    const n = Math.round(window / DT) + 1, y = new Float64Array(n);
    for (const [t0, a] of arrivals) {
      const i0 = Math.max(0, Math.floor(t0 / DT));
      for (let i = i0; i < n; i++) { const t = i * DT - t0; if (t > 16) break; y[i] += a * wave(t); }
    }
    return y;
  }
  function measure(y, onset, minAmp) {
    let pk = 0, ipk = 0;
    for (let i = 0; i < y.length; i++) if (y[i] > pk) { pk = y[i]; ipk = i; }
    if (pk < minAmp || onset === null) return null;
    let iz = ipk;
    while (iz < y.length - 1 && y[iz] > 0) iz++;
    return { onset, amp: pk, peakLat: ipk * DT, dur: iz * DT - onset };
  }
  const scale = {};
  function run(p, key, raw) {
    // ampMul: muscle fibre loss in a myopathy shrinks every unit's contribution to the CMAP without slowing it
    const st = STUDIES[key], sc = raw ? 1 : scale[key] * (p.ampMul === undefined ? 1 : p.ampMul);
    if (st.kind === 'sensory') {
      const arr = []; let on = null;
      for (const ax of POP.sens) {
        const L = sensAxon(p, st, ax);
        if (L === null || L === Infinity) continue;
        arr.push([L, ax.amp * sc]); if (on === null || L < on) on = L;
      }
      const y = traceFrom(arr, sensUnitWave, 10);
      const m = measure(y, on, raw ? 0 : 2); // below about 2 µV a SNAP is lost in noise
      if (m) m.cv = st.len / m.onset;
      return { key, st, y, m, n: arr.length };
    }
    const axons = POP.motor.map(ax => ({ ax, s: motorAxon(p, st, ax) }));
    // the sweep: st.window ms, lengthened in 10 ms steps when slow conduction puts the response beyond it (added 2026-11-30)
    let win = st.window;
    for (const { s } of axons) {
      if (!s) continue;
      let L = s.resid;
      for (let j = 0; j < st.sites[st.sites.length - 1].k; j++) { if (s.seg[j] === Infinity) break; L += s.seg[j]; }
      if (L + 14 > win) win = Math.ceil((L + 14) / 10) * 10;
    }
    win = Math.min(win, 100);
    const sites = st.sites.map(site => {
      const arr = []; let on = null;
      for (const { ax, s } of axons) {
        if (!s) continue;
        let L = s.resid, ok = true;
        for (let j = 0; j < site.k; j++) { if (s.seg[j] === Infinity) { ok = false; break; } L += s.seg[j]; }
        if (!ok) continue;
        arr.push([L, ax.amp * sc]); if (on === null || L < on) on = L;
      }
      const y = traceFrom(arr, motorUnitWave, win);
      return { site, y, n: arr.length, m: measure(y, on, raw ? 0 : 0.04) };
    });
    const segCv = [];
    for (let k = 1; k < sites.length; k++) {
      const a = sites[k - 1].m, b = sites[k].m;
      let len = 0; for (let j = sites[k - 1].site.k; j < sites[k].site.k; j++) len += st.segs[j].len;
      segCv.push({ from: sites[k - 1].site, to: sites[k].site, len, cv: a && b && b.onset > a.onset ? len / (b.onset - a.onset) : null,
        drop: a && b ? 1 - b.amp / a.amp : (a && !b ? 1 : null), durInc: a && b ? b.dur / a.dur - 1 : null });
    }
    let f = null;
    if (st.F) { // 12 stimuli at the wrist: antidromic to the cord, 1 ms turnaround, back to the muscle
      const fr = rng(7 + Math.round(p.motorLoss * 1000)), FN = 12, fAx = [], trials = [];
      for (const { ax, s } of axons) {
        if (!s || s.seg.some(v => v === Infinity)) continue;
        let L = s.resid;
        for (let j = 0; j < st.segs.length; j++) L += s.seg[j];
        for (let j = 1; j < st.segs.length; j++) L += s.seg[j];
        fAx.push([L + 1.0, ax.amp * sc]);
      }
      let fMin = null, persist = 0;
      for (let t = 0; t < FN; t++) {
        const fired = [];
        for (const a of fAx) if (fr() < 0.025) fired.push([a[0] + 0.3 * fr(), a[1] * (0.8 + 0.4 * fr())]);
        if (fired.length) { persist++; const mn = Math.min(...fired.map(x => x[0])); if (fMin === null || mn < fMin) fMin = mn; }
        trials.push(fired);
      }
      f = { trials, min: fMin, persist, n: FN };
    }
    return { key, st, sites, segCv, f, win };
  }
  for (const k in STUDIES) {
    const r = run(defaults(), k, true), st = STUDIES[k];
    scale[k] = st.target / (st.kind === 'sensory' ? r.m.amp : r.sites[0].m.amp);
  }
  return { STUDIES, POP, DT, defaults, run, motorUnitWave, sensUnitWave, rng };
})();
