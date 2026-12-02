// ===================== MODEL: needle EMG (muscle fibres, motor units, signals) =====================

// Needle EMG model: a 2.4 x 1.6 mm cross-section of muscle with ~1200 fibres
// belonging to 40 motor units in a mosaic. Lesions act on units (axon loss, block)
// or fibres (myopathic loss, necrosis, membrane instability). Collateral sprouting
// re-innervates orphaned fibres over weeks from neighbouring surviving units.
// MUAPs are summed from single-fibre potentials weighted by distance from the needle.
const EMG = (() => {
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
// ---------- where the numbers come from ----------
// [P&S]  Preston DC, Shapiro BE. Electromyography and Neuromuscular Disorders, 4th ed. Elsevier, 2020
//        (normal-value tables; spontaneous-activity and recruitment chapters). Same lower/upper limits in
//        Katirji B, Preston DC, Shapiro BE. Continuum 2017;23(4):1024-49.
// [Kr72] Kraft GH. Axillary, musculocutaneous and suprascapular nerve latency studies. Arch Phys Med Rehabil 1972;53:383-7.
// [Bu09] Buschbacher RM et al. Normal motor NCS ... supraspinatus, infraspinatus, deltoid and biceps. PM R 2009;1:101-6. doi:10.1016/j.pmrj.2008.08.002
// [Kr90] Kraft GH. Fibrillation potential amplitude and muscle atrophy following peripheral nerve injury.
//        Muscle Nerve 1990;13:814-21. doi:10.1002/mus.880130907 (max fib amplitude: 612 uV in months 1-2,
//        512 uV months 3-4, 320 uV months 5-6, none >100 uV after the first year)
// [Bu54] Buchthal F, Pinelli P, Rosenfalck P. Action potential parameters in normal human muscle and their
//        physiological determinants. Acta Physiol Scand 1954;32:219-29 (MUAP duration by muscle and age).
// [Pe91] Petajan JH. AAEM minimonograph #3: motor unit recruitment. Muscle Nerve 1991;14:489-502.
// [Du02] Dumitru D, Amato AA, Zwarts MJ. Electrodiagnostic Medicine, 2nd ed. Hanley & Belfus, 2002.
// Anything marked "fitted" was tuned by eye to give the published output, not taken from a paper.
  // D0: 55 um fibre diameter (adult limb muscle fibres 40-80 um [Du02]). NU, W, H: a 2.4 x 1.6 mm patch
  // with ~1200 fibres from 40 units is a modelling choice, not a measured figure.
  const W = 2.4, H = 1.6, D0 = 0.055, NU0 = 40, IR0 = 500;
  const FS = 20000;          // samples/s for synthesised signals
  const PICKUP = 0.45;       // mm: fibres beyond this contribute nothing useful

  // Muscle size. The patch holds ~1140 fibres whatever the muscle, so a muscle with larger units (more fibres
  // per unit, the innervation ratio ir) has fewer units reaching the patch, each with more fibres in it.
  // Units in the patch = 40 * (500/ir)^0.5, limited to 24-64 (the exponent is fitted, not measured). Fewer, larger units
  // would otherwise give bigger and longer MUAPs in big muscles, which is not what is reported (duration is similar,
  // 8-14 ms, in most limb muscles). So each fibre's contribution is scaled by 1.15 * (units/40)^1.5 (TUNE.gk, TUNE.ge,
  // fitted): the MUAP then stays near 0.5-1 mV and 6-10 ms in every muscle, and unit size shows as the number of units.
  function unitCount(ir) { return ir ? Math.max(24, Math.min(64, Math.round(NU0 * Math.pow(IR0 / ir, 0.5)))) : NU0; }

  function build(seed, ir) {
    const r = rng(seed), rs = rng((seed ^ 0x5bd1e995) >>> 0), NU = unitCount(ir);
    const gauss = () => { let s = 0; for (let k = 0; k < 6; k++) s += rs(); return (s - 3) * Math.SQRT2; };
    const fibres = [];
    const dx = 0.062, dy = dx * 0.866;
    for (let j = 0; dy * j < H - 0.02; j++) for (let i = 0; dx * i < W - 0.02; i++) {
      const x = 0.03 + dx * i + (j % 2 ? dx / 2 : 0) + (r() - 0.5) * 0.012;
      const y = 0.03 + dy * j + (r() - 0.5) * 0.012;
      if (x > W - 0.025) continue;
      fibres.push({ x, y, d0: D0 * (0.88 + 0.24 * r()), ze: (r() + r() + r() + r() - 2), rMyo: r(), rSize: r(), rInfl: r(), rAdopt: r(), rSprout: r(), rFib: r(), rMyot: r(), rBr: rs() });
    }
    // Unit centres lie on a jittered grid over the patch and a 0.5 mm margin, so the units (and the small units
    // recruited first) are spread over the whole patch, not clustered on one side. Each unit's fibres lie in an
    // elongated cloud of random width and direction, with a few scattered beyond it: territories are 5-10 mm across
    // [Du02], far larger than the patch, so the patch sees only part of each. Unit size varies (log-normal weight).
    const mg = 0.5, GW = W + 2 * mg, GH = H + 2 * mg;
    const cols = Math.ceil(Math.sqrt(NU * GW / GH)), rows = Math.ceil(NU / cols), cells = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) cells.push([i, j]);
    for (let k = cells.length - 1; k > 0; k--) { const m = Math.floor(rs() * (k + 1)); [cells[k], cells[m]] = [cells[m], cells[k]]; }
    const units = [];
    for (let u = 0; u < NU; u++) {
      const ax = 1.2 + rs() * 1.6;
      units.push({ id: u, cx: -mg + (cells[u][0] + rs()) * GW / cols, cy: -mg + (cells[u][1] + rs()) * GH / rows, ax, ay: ax * (0.35 + 0.65 * rs()), th: rs() * Math.PI, w: Math.exp(0.5 * gauss()),
        type: rs() < 0.5 ? 1 : 2, rLoss: r(), rBlock: r(), rFasc: r(), hue: (u * 137.5) % 360, n: 0 });
    }
    for (const f of fibres) {
      let tot = 0;
      const wt = units.map(u => {
        const ddx = f.x - u.cx, ddy = f.y - u.cy, c = Math.cos(u.th), s = Math.sin(u.th), a = (ddx * c + ddy * s) / u.ax, b = (-ddx * s + ddy * c) / u.ay;
        const v = u.w * (0.25 + 0.75 * Math.exp(-0.5 * (a * a + b * b))); tot += v; return v;
      });
      let t = r() * tot, k = 0;
      while (k < NU - 1 && t > wt[k]) { t -= wt[k]; k++; }
      f.u0 = k; units[k].n++;
    }
    // recruitment order: small units first, type 1 before type 2
    const order = units.slice().sort((a, b) => a.n * (a.type === 2 ? 1.6 : 1) * (0.8 + 0.4 * a.rFasc) - b.n * (b.type === 2 ? 1.6 : 1) * (0.8 + 0.4 * b.rFasc));
    order.forEach((u, k) => { u.rank = k; });
    for (const u of units) u.type = u.rank < NU * 0.45 ? 1 : 2;
    // Which units are lost or blocked in a lesion is decided by rLoss and rBlock. They are spread evenly along the
    // recruitment order (golden-ratio spacing, random start), not drawn independently, so a given fraction lost is spread
    // across small and large units. With independent draws the first two units, which set the recruitment frequency, were
    // lost or kept by chance, and recruitment looked normal in muscles that had lost half their axons.
    const o1 = rs(), o2 = rs();
    for (const u of units) { u.rLoss = ((u.rank * 0.6180339887 + o1 + (rs() - 0.5) * 0.5 / NU) % 1 + 1) % 1; u.rBlock = ((u.rank * 0.7548776662 + o2 + (rs() - 0.5) * 0.5 / NU) % 1 + 1) % 1; }
    // Unit-to-unit variety in MUAP shape (modelling choices, not measured): fibre size (type 2 larger, so
    // taller and faster), the spread of end-plates along the fibres (duration), spike width (sharpness), and
    // in about a third of units a thin branch whose fibres arrive 0.7-2.5 ms late (a satellite or notch).
    for (const u of units) {
      u.dm = u.type === 2 ? 1.05 + 0.2 * rs() : 0.95 + 0.1 * rs();
      u.zsp = 0.85 + 0.7 * rs();
      u.sgm = 0.85 + 0.35 * rs();
      u.br = rs() < 0.3 ? { frac: 0.1 + 0.18 * rs(), off: 0.7 + 1.8 * rs() } : null;
    }
    // neighbours within 0.14 mm for collateral sprouting
    for (const f of fibres) f.nb = [];
    for (let a = 0; a < fibres.length; a++) for (let b = a + 1; b < fibres.length; b++) {
      const fa = fibres[a], fb = fibres[b];
      if (Math.abs(fa.x - fb.x) < 0.14 && Math.hypot(fa.x - fb.x, fa.y - fb.y) < 0.14) { fa.nb.push(b); fb.nb.push(a); }
    }
    return { fibres, units };
  }
  // One model per muscle, built on first use. The seed comes from the muscle name, so every muscle has its own
  // layout of units; ir (fibres per unit) sets how many units reach the patch.
  const MODELS = new Map();
  function modelFor(name, ir) {
    let m = MODELS.get(name);
    if (!m) { let h = 2166136261; for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); m = build((h >>> 0) || 1119, ir); m.name = name; m.ir = ir; calibrate(m); MODELS.set(name, m); }
    return m;
  }
  const DEFAULT = build(1119);

  function defaults() {
    // span: weeks over which ongoing axon loss is spread (52 if not given; a slow disease such as Kennedy disease
    // spreads it over its whole course). crd: complex repetitive discharges at some needle positions.
    return { loss: 0, ongoing: false, block: 0, weeks: 0, myo: 0, infl: false, myotonia: false, crd: false, span: 0, nx: 1.2, ny: 0.8 };
  }

  // ---------- pathology over time ----------
  // Collateral sprouts reach orphaned fibres from 6 weeks (was 4.5), so motor units stay normal in the
  // first weeks after an acute lesion: fibrillations with reduced recruitment of normal units.
  // weeks. FIB_ON: fibrillations from 10-14 days after axon loss, later when the lesion is far from the muscle
  // [P&S]. DEATH: denervated fibres not reinnervated by ~18-24 months degenerate [P&S, Du02].
  // ADOPT_MIN/SPAN (sprouting from ~6 weeks, spread to ~18) and MATURE (14 weeks for a sprout to stabilise)
  // are fitted to the textbook course: unstable polyphasic units from weeks to a few months, large stable
  // units after months [P&S]; no single paper gives these numbers.
  const ADOPT_MIN = 6, ADOPT_SPAN = 12, MATURE = 14, DEATH = 80, FIB_ON = 2;
  function state(p) {
    const M = p.M || DEFAULT, { fibres, units } = M, NU = units.length;
    const lostAt = units.map(u => {
      if (!p.loss || u.rLoss >= p.loss) return Infinity;
      return p.ongoing ? (u.rLoss / p.loss) * (p.span || 52) : 0; // MND: losses spread over the first year (or p.span weeks)
    });
    const blocked = units.map(u => p.block > 0 && u.rBlock < p.block && !(lostAt[u.id] <= p.weeks));
    const F = fibres.map(f => ({ owner: f.u0, since: null, re: null, dead: false, myoDead: f.rMyo < p.myo, necrotic: false }));
    const cap = units.map(u => u.n * 5);
    const size = units.map(u => u.n);
    const T = p.weeks;
    const events = [...new Set(lostAt.filter(x => x <= T))];
    if (p.loss) {
      for (let w = 0; w <= T + 1e-9; w += 0.5) {
        for (let u = 0; u < NU; u++) if (lostAt[u] > w - 0.5 && lostAt[u] <= w) {
          F.forEach(s => { if (s.owner === u && s.since === null && !s.dead) { s.since = lostAt[u]; s.owner = -1; s.re = null; size[u]--; } });
        }
        for (let i = 0; i < F.length; i++) {
          const s = F[i];
          if (s.owner !== -1 || s.dead || s.myoDead) continue;
          if (w - s.since >= DEATH) { s.dead = true; continue; }
          if (w - s.since < ADOPT_MIN + ADOPT_SPAN * fibres[i].rAdopt) continue;
          // adopt from an innervated neighbour whose unit still survives and has capacity
          let best = -1;
          for (const j of fibres[i].nb) {
            const o = F[j].owner;
            if (o >= 0 && lostAt[o] > w && size[o] < cap[o]) { best = o; break; }
          }
          if (best >= 0) { s.owner = best; s.re = w; s.since = null; size[best]++; }
        }
      }
    }
    if (p.infl) F.forEach((s, i) => { if (!s.myoDead && fibres[i].rInfl < 0.03 + 0.12 * p.myo) s.necrotic = true; });
    // per-fibre derived properties
    const out = F.map((s, i) => {
      const f = fibres[i];
      let d = f.d0;
      if (p.myo) d *= Math.max(0.35, 1 + p.myo * 1.9 * (f.rSize - 0.5));
      // denervation atrophy (fitted): diameter falls to 55% over 16 weeks. Kraft's guinea pigs lost ~half their
      // type I fibre diameter in 17 weeks [Kr90]; human atrophy, and so fib amplitude, falls more slowly.
      if (s.owner === -1 && !s.dead) d *= Math.max(0.4, 1 - 0.45 * Math.min(1, (T - s.since) / 16));
      const mature = s.re === null ? 1 : Math.min(1, (T - s.re) / MATURE);
      if (s.re !== null) d *= 1 + 0.15 * mature; // reinnervated fibres hypertrophy (was 8%; raised so chronic units are clearly large)
      return {
        owner: s.owner, denervated: s.owner === -1 && !s.dead && !s.myoDead, since: s.since, dead: s.dead || s.myoDead, myoDead: s.myoDead,
        reinn: s.re !== null, mature, d, necrotic: s.necrotic,
        fib: (s.owner === -1 && !s.dead && !s.myoDead && T - s.since >= FIB_ON) || s.necrotic
      };
    });
    return { F: out, lostAt, blocked, T, p, events, M };
  }

  // ---------- potentials ----------
  const mexhat = (t, sg) => { const z = t / sg; return (1 - z * z) * Math.exp(-0.5 * z * z); };
  // single-fibre potential: a sharp near-field spike plus a broad, slowly decaying far-field
  // component; the far-field parts of distant fibres set the MUAP's initial and terminal phases
  // Single-fibre potential shape and size (fitted): chosen so normal MUAPs measure ~0.2-1.5 mV peak to peak
  // and mostly 5-12 ms with <=4 phases, as with a concentric needle in proximal limb muscles of adults
  // [Bu54, P&S, Du02]. Muscle fibre conduction velocity 3.8 m/s (3-5 m/s [Du02]).
  // mf, mn (fitted, 2026-11-30): in myopathy the unit loses fibres and its distant, slow components fall below the
  // baseline, so the MUAP is short and small [P&S, Du02]. Each surviving fibre's far-field part is scaled by
  // 1 - mf * myo and the spike of fibres more than 0.4 mm away by 1 - mn * myo (less for nearer fibres); chosen so a moderately affected muscle reads short, small, polyphasic units.
  const TUNE = { gk: 1.2, ge: 1.5, a: 0.6, r0: 0.16, s0: 0.14, s1: 0.55, fa: 0.0022, fr: 1.4, fs: 2.5, zs: 1.8, sc: 0.6, ve: 1.4, mf: 2, mn: 2 };
  function sfapParams(r, d) {
    const k = Math.pow(d / D0, 1.6);
    return { amp: TUNE.a * k / (1 + Math.pow(r / TUNE.r0, 2)), sg: TUNE.s0 + TUNE.s1 * r, famp: TUNE.fa * k / (1 + Math.pow(r / TUNE.fr, 2)), fsg: TUNE.fs };
  }
  // fibre contributions of unit u: [latency ms, amp mV, sigma ms, jitter sd ms, block prob]
  function unitFibres(S, u) {
    const out = [], M = S.M, U = M.units[u], gc = TUNE.gk * Math.pow(M.units.length / NU0, TUNE.ge);
    const myo = S.p.myo || 0, mfa = 1 - Math.min(0.9, TUNE.mf * myo), mna = 1 - Math.min(0.85, TUNE.mn * myo);
    for (let i = 0; i < M.fibres.length; i++) {
      const s = S.F[i];
      if (s.owner !== u || s.dead || s.necrotic) continue;
      const f = M.fibres[i];
      const r = Math.hypot(f.x - S.p.nx, f.y - S.p.ny);
      if (r > 1.6) continue;
      const dd = s.d * U.dm;
      const sf = sfapParams(r, dd), amp = sf.amp * gc * (1 - (1 - mna) * Math.min(1, r / 0.4)), sg = sf.sg, famp = sf.famp * gc * mfa, fsg = sf.fsg;
      const v = 3.8 * Math.pow(dd / D0, TUNE.ve);
      // collateral sprouts: long, thin and slow while immature; once mature they still add
      // endplate scatter, which widens the unit's temporal spread (longer duration)
      const sprout = s.reinn ? (1 - s.mature) * (1.2 + 3.5 * f.rSprout) + TUNE.sc * (f.rSprout - 0.3) : 0;
      const lat = 1.0 + Math.abs(ZN - f.ze * TUNE.zs * U.zsp) / v + sprout + (U.br && f.rBr < U.br.frac ? U.br.off : 0);
      out.push([lat, amp, sg * U.sgm, s.reinn ? 0.02 + (1 - s.mature) * 0.35 : 0.02, s.reinn ? (1 - s.mature) * 0.35 : 0, i, famp, fsg]);
    }
    return out;
  }
  const MUAP_WIN = 30, MDT = 0.05, ZN = 9;
  function muapTrace(fl, r) {
    const n = Math.round(MUAP_WIN / MDT), y = new Float64Array(n);
    for (const [lat, amp, sg, jit, bp, , famp, fsg] of fl) {
      if (r && r() < bp) continue;
      const t0 = lat + (r ? (r() + r() + r() - 1.5) * 2 * jit : 0) + 4;
      let i0 = Math.max(0, Math.floor((t0 - 5 * sg) / MDT)), i1 = Math.min(n, Math.ceil((t0 + 5 * sg) / MDT));
      for (let k = i0; k < i1; k++) y[k] += amp * mexhat(k * MDT - t0, sg);
      i0 = Math.max(0, Math.floor((t0 - 4 * fsg) / MDT)); i1 = Math.min(n, Math.ceil((t0 + 4 * fsg) / MDT));
      for (let k = i0; k < i1; k++) y[k] += famp * mexhat(k * MDT - t0, fsg);
    }
    return y;
  }
  function measureMuap(y) {
    let mx = -1e9, mn = 1e9;
    for (const v of y) { if (v > mx) mx = v; if (v < mn) mn = v; }
    const pp = mx - mn;
    if (pp < 0.03) return null;
    const th = 0.012;
    let a = 0, b = y.length - 1;
    while (a < y.length && Math.abs(y[a]) < th) a++;
    while (b > a && Math.abs(y[b]) < th) b--;
    // phases = baseline crossings + 1, counting only excursions > 20 µV
    let phases = 1, sign = 0;
    for (let k = a; k <= b; k++) {
      const v = y[k];
      if (Math.abs(v) < 0.02) continue;
      const s = v > 0 ? 1 : -1;
      if (sign && s !== sign) phases++;
      sign = s;
    }
    return { pp, dur: (b - a) * MDT, phases, a: a * MDT, b: b * MDT };
  }
  function unitInfo(S, u, seed) {
    const fl = unitFibres(S, u);
    const y = muapTrace(fl, null);
    const m = measureMuap(y);
    const r = rng(seed || (u * 7919 + 13));
    const sweeps = [];
    for (let k = 0; k < 6; k++) sweeps.push(muapTrace(fl, r));
    // instability: mean absolute difference between consecutive sweeps relative to amplitude
    let diff = 0;
    if (m) {
      for (let k = 1; k < sweeps.length; k++) { let s = 0; for (let i = 0; i < y.length; i++) s += Math.abs(sweeps[k][i] - sweeps[k - 1][i]); diff += s / y.length; }
      diff = diff / (sweeps.length - 1) / m.pp;
    }
    return { u, y, m, sweeps, fl, unstable: diff > 0.012, instab: diff, rise: m ? riseTime(y) : null };
  }
  function riseTime(y) { // time from preceding positive peak to main negative peak (displayed upward)
    let ipk = 0; for (let i = 0; i < y.length; i++) if (y[i] > y[ipk]) ipk = i;
    let j = ipk; while (j > 0 && y[j - 1] < y[j]) j--;
    return (ipk - j) * MDT;
  }

  // ---------- recruitment ----------
  // Recruitment: a unit starts firing at ~5-7 Hz and the next unit joins when the first reaches ~10 Hz;
  // recruitment frequency over ~15-20 Hz, or a firing-rate/unit ratio over 5, is reduced recruitment [Pe91, P&S].
  // RMIN 6 Hz and DELTA 3.2 give a recruitment frequency of 9.2 Hz. RMAX 45 Hz: maximal voluntary firing in
  // limb muscles is ~30-50 Hz [Du02].
  const RMIN = 6, RMAX = 45, KAPPA = 1, DELTA = 3.2;
  function unitForce(S, u, rate) {
    let n = 0;
    const dm = S.M.units[u].dm;
    for (let i = 0; i < S.M.fibres.length; i++) { const s = S.F[i]; if (s.owner === u && !s.dead && !s.necrotic) n += (s.d * dm / D0) * (s.d * dm / D0); }
    return n * (1 - Math.exp(-rate / 14));
  }
  function available(S) { return S.M.units.filter(u => S.lostAt[u.id] > S.T && !S.blocked[u.id]); }
  function recruit(S, effort) {
    const av = available(S);
    const fu = new Map(av.map(u => [u.id, unitForce(S, u.id, 1000)]));
    const rateAt = (u, D) => D < u.rank * DELTA ? 0 : Math.min(RMAX, RMIN + KAPPA * (D - u.rank * DELTA));
    const total = D => { let s = 0; for (const u of av) { const r = rateAt(u, D); if (r) s += fu.get(u.id) * (1 - Math.exp(-r / 14)); } return s; };
    const FMAX = S.M.fmax, NU = S.M.units.length;
    const target = effort * FMAX;
    const Dmax = NU * DELTA + (RMAX - RMIN) / KAPPA;
    let lo = 0, hi = Dmax;
    if (total(hi) <= target) lo = hi;
    else for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (total(mid) < target) lo = mid; else hi = mid; }
    const D = effort <= 0 ? -1 : effort >= 0.99 ? Dmax : lo;
    const firing = av.map(u => ({ u: u.id, rate: rateAt(u, D) })).filter(x => x.rate > 0);
    // recruitment frequency: rate of the first available unit when the second is recruited
    const sorted = av.slice().sort((a, b) => a.rank - b.rank);
    let recFreq = null;
    if (sorted.length >= 2) recFreq = rateAt(sorted[0], sorted[1].rank * DELTA);
    const weak = total(Dmax) < FMAX * 0.999 && effort >= total(Dmax) / FMAX;
    return { firing, recFreq, maxForce: total(Dmax) / FMAX, weak, D };
  }

  // ---------- signals ----------
  function fibWave(t, amp, sg) { // initial positive (down) phase then negative (up)
    return amp * (-0.45 * Math.exp(-0.5 * ((t - 0.35) / 0.18) ** 2) + 1.0 * Math.exp(-0.5 * ((t - 0.85) / (0.22 + sg)) ** 2) - 0.35 * Math.exp(-0.5 * ((t - 1.6) / (0.4 + sg)) ** 2));
  }
  function pswWave(t, amp) { // sharp positive (down) then slow return
    if (t < 0) return 0;
    const fall = t < 0.6 ? -t / 0.6 : -Math.exp(-(t - 0.6) / 3.2);
    return amp * fall + (t > 0.6 ? 0.12 * amp * Math.exp(-((t - 6) ** 2) / 8) : 0);
  }
  function addWave(buf, t0, fn) {
    const D = buf.length * 1000 / FS; t0 = ((t0 % D) + D) % D; // wrap: the 2 s buffer loops
    const i0 = Math.max(0, Math.floor((t0 - 1) * FS / 1000)), i1 = Math.min(buf.length, Math.ceil((t0 + 25) * FS / 1000));
    for (let i = i0; i < i1; i++) buf[i] += fn(i * 1000 / FS - t0);
  }
  function addMuap(buf, t0, y) {
    const step = MDT * FS / 1000;
    const i0 = Math.floor(t0 * FS / 1000);
    for (let k = 0; k < y.length * step; k++) { const i = i0 + k; if (i < 0 || i >= buf.length) continue; const j = k / step, j0 = Math.floor(j); buf[i] += y[j0] + (y[Math.min(y.length - 1, j0 + 1)] - y[j0]) * (j - j0); }
  }
  function noise(buf, r, sd) { for (let i = 0; i < buf.length; i++) buf[i] += sd * (r() + r() + r() - 1.5); }

  // Rest: fibrillations, positive sharp waves, fasciculations. With insAt (ms), adds the burst of
  // insertional activity from needle movement at that time, and any myotonic discharges it provokes.
  // The rest of the signal is identical with or without insAt, so the two can be swapped seamlessly.
  // chunk (0, 1, 2, …) continues the same recording when the needle is left in: fibrillations keep their
  // regular rhythm from one chunk to the next, and fasciculations fall at new random times.
  function restSignal(S, dur, lib, insAt, chunk = 0) {
    const n = Math.round(dur * FS), buf = new Float64Array(n), r = rng(99 + Math.round(S.T * 10)), ev = [];
    const rc = chunk ? rng(7001 + chunk * 7919 + Math.round(S.p.nx * 1000 + S.p.ny * 100)) : r, off = chunk * dur * 1000;
    noise(buf, r, 0.004); // same draw order in every chunk, so the fibrillation phases below match
    const near = [], M = S.M;
    for (let i = 0; i < M.fibres.length; i++) {
      const f = M.fibres[i], dist = Math.hypot(f.x - S.p.nx, f.y - S.p.ny);
      if (dist < 0.4) near.push([dist, i]);
    }
    near.sort((a, b) => a[0] - b[0]);
    if (lib) return librarySignal(S, lib, buf, r, ev, near, dur);
    const fibs = near.filter(([, i]) => S.F[i].fib).slice(0, 14);
    for (const [dist, i] of fibs) {
      const f = M.fibres[i], s = S.F[i];
      // Fibrillations: 1-5 ms, regular, 0.5-15 Hz, usually 20-200 uV [P&S]; the largest early after injury
      // (up to ~600 uV in months 1-2) and shrinking with atrophy [Kr90]. Here up to ~250 uV beside the needle,
      // smaller with distance and atrophy; PSWs a little larger, as seen when the needle injures the fibre.
      const amp = 0.16 * Math.pow(s.d / D0, 1.6) / (1 + (dist / 0.06) ** 2);
      const rate = 1 + 13 * f.rFib, ph = r() * 1000 / rate, per = 1000 / rate;
      const psw = dist < 0.07;
      const t0 = chunk ? ph + Math.ceil((off - ph) / per) * per - off : ph; // same rhythm, carried on from the last chunk
      for (let t = t0; t < dur * 1000; t += per * (1 + 0.01 * (r() - 0.5))) {
        if (psw) addWave(buf, t, x => pswWave(x, amp * 1.4)); else addWave(buf, t, x => fibWave(x, amp, dist * 0.6));
        ev.push([t, [i], psw ? 'psw' : 'fib']);
      }
    }
    if (S.p.ongoing && S.p.loss && !S.p.noFasc) { // noFasc: ongoing axon loss without fasciculations (polyneuropathy)
      const vis = visibleUnits(S).filter(v => !S.blocked[v.u]);
      // irregular: 0–2 per 2 s once the needle is left in. Fasciculations fire slowly and irregularly [P&S];
      // this rate (~0.5 Hz at one spot) is not taken from a measured series.
      const k = Math.min(vis.length, chunk ? Math.floor(rc() * 3) : 2);
      for (let j = 0; j < k; j++) {
        const v = vis[Math.floor(rc() * vis.length)], t = 150 + rc() * (dur * 1000 - 300);
        addMuap(buf, t - 4, v.y); ev.push([t, v.fibres, 'fasc']);
      }
    }
    // complex repetitive discharges: at about half the needle positions in a muscle that has them (which positions is
    // fixed by the needle position); they run through the whole recording at a fixed rate
    if (crdHere(S.p) && near.length > 6) crdLoop(S, buf, ev, near, 60, dur * 1000 - 60, 18 + Math.round(60 * crdHash(S.p)));
    let insLen = 0;
    if (insAt !== undefined) {
      insLen = insertionBurst(S, buf, ev, near, insAt);
      if (S.p.myotonia) { myotonicBurst(buf, rng(5 + Math.round(insAt)), ev, near, dur, insAt + 40); insLen = Math.max(insLen, 1700); }
    }
    return { buf, ev, insLen };
  }
  // Needle movement injures fibres and fires a brief burst of spikes. Prolonged when fibres are
  // denervated or necrotic (unstable membranes), reduced when fibres are replaced by connective tissue.
  function insertionBurst(S, buf, ev, near, t0) {
    const r = rng(7 + Math.round(t0)), D = buf.length * 1000 / FS;
    const live = near.filter(([, i]) => !S.F[i].dead);
    const nn = Math.max(1, near.length);
    const unstable = near.filter(([, i]) => S.F[i].denervated || S.F[i].necrotic).length / nn;
    const deadFrac = near.filter(([, i]) => S.F[i].dead).length / nn;
    if (!live.length) return 20;
    // normal insertional activity lasts <300 ms [P&S]; longer with denervated or necrotic fibres
    const len = (140 + 100 * r() + 700 * unstable) * (1 - 0.6 * deadFrac);
    let t = 0;
    while (t < len) {
      const [dist, i] = live[Math.floor(r() * Math.min(14, live.length))];
      const a = ((0.08 + 0.3 * r()) / (1 + (dist / 0.12) ** 2) + 0.03) * (t < 12 ? 2.2 : 1) * (1 - 0.6 * deadFrac);
      const T = (t0 + t) % D, sign = r() < 0.5 ? 1 : -1;
      if (t > 30 && r() < 0.15 + 0.5 * unstable) addWave(buf, T, x => pswWave(x, a * 1.2));
      else addWave(buf, T, x => sign * fibWave(x, a, 0.05));
      ev.push([T, [i], 'ins']);
      t += 1.2 + 16 * Math.pow(t / len, 1.6) * (0.4 + r());
    }
    return len;
  }
  function myotonicBurst(buf, r, ev, near, dur, start) {
    const src = near.slice(0, 18).filter((_, k) => k % 3 === 0).slice(0, 4);
    src.forEach(([dist, i], k) => {
      const amp = 0.14 / (1 + (dist / 0.06) ** 2) + 0.03, len = 1500 - 250 * k, t0 = start + 90 * k;
      let t = t0;
      while (t < t0 + len) {
        const ph = (t - t0) / len, env = Math.sin(Math.PI * Math.min(1, ph * 1.1)) ** 0.8;
        const rate = 18 + 70 * Math.sin(Math.PI * Math.min(1, ph * 1.4)) ** 1.5; // waxing and waning, ~20-80 Hz [P&S]
        const a = amp * (0.25 + 0.75 * env);
        if (dist < 0.07) addWave(buf, t, x => pswWave(x, a * 1.3)); else addWave(buf, t, x => fibWave(x, a, 0.05));
        ev.push([t % (dur * 1000), [i], 'myot']);
        t += 1000 / rate;
      }
    });
  }
  const crdHash = p => Math.abs(Math.sin(p.nx * 12.9898 + p.ny * 78.233) * 43758.5453) % 1;
  function crdHere(p) { return !!p.crd && crdHash(p) < 0.5; }
  // a CRD from a loop of adjacent fibres: the same complex repeats at a fixed rate (5-100 Hz) [P&S]
  function crdLoop(S, buf, ev, near, t0, t1, hz) {
    const chain = [near[0][1]];
    while (chain.length < 5) { const last = S.M.fibres[chain[chain.length - 1]]; const nx = last.nb.find(j => !chain.includes(j) && !S.F[j].dead); if (nx === undefined) break; chain.push(nx); }
    const comp = chain.map((i, k) => [k * 0.9 + 0.3 * (k % 2), 0.08 + 0.16 * ((k * 37) % 5) / 5, i]);
    for (let t = t0; t < t1; t += 1000 / hz) comp.forEach(([dt, a, i], k) => { addWave(buf, t + dt, x => fibWave(x, a * (k % 2 ? -1 : 1) * 0.9, 0.04)); ev.push([t + dt, [i], 'crd']); });
  }
  function librarySignal(S, lib, buf, r, ev, near, dur) {
    const D = dur * 1000;
    const nf = near[3][1], dist = near[3][0];
    if (lib === 'fib') {
      const amp = 0.12; for (let t = 30; t < D; t += 1000 / 8) { addWave(buf, t, x => fibWave(x, amp, 0.05)); ev.push([t, [nf], 'fib']); }
      const f2 = near[9][1]; for (let t = 77; t < D; t += 1000 / 3.1) { addWave(buf, t, x => fibWave(x, 0.06, 0.1)); ev.push([t, [f2], 'fib']); }
    } else if (lib === 'psw') {
      const f0 = near[0][1]; for (let t = 40; t < D; t += 1000 / 6) { addWave(buf, t, x => pswWave(x, 0.3)); ev.push([t, [f0], 'psw']); }
    } else if (lib === 'fasc') {
      const vis = visibleUnits(S);
      const times = [180, 830, 1460];
      times.forEach((t, k) => { const v = vis[(k * 3) % vis.length]; addMuap(buf, t - 4, v.y); ev.push([t, v.fibres, 'fasc']); });
    } else if (lib === 'myot') {
      myotonicBurst(buf, r, ev, near, dur, 80);
    } else if (lib === 'crd') {
      // ephaptic loop: a chain of adjacent fibres re-excite one another; identical complex repeats
      const chain = [near[0][1]];
      while (chain.length < 6) { const last = S.M.fibres[chain[chain.length - 1]]; const nx = last.nb.find(j => !chain.includes(j)); if (nx === undefined) break; chain.push(nx); }
      // CRDs fire at a fixed 5-100 Hz with abrupt start and stop [P&S]. The pacemaker fibre's spike drives each neighbour in turn; the last re-excites the pacemaker,
      // so the loop time sets the (fixed) rate. Midway one fibre drops out of the loop: the complex
      // changes shape abruptly and the shorter loop fires slightly faster, as real CRDs can.
      const comp = chain.map((i, k) => [k * 0.9 + 0.3 * (k % 2), 0.08 + 0.18 * ((k * 37) % 5) / 5, i]);
      const phases = [[250, 950, comp, 36], [950, 1650, comp.filter((_, k) => k !== 3), 41]];
      for (const [t0, t1, cc, hz] of phases) for (let t = t0; t < t1; t += 1000 / hz) {
        cc.forEach(([dt, a, i], k) => { addWave(buf, t + dt, x => fibWave(x, a * (chain.indexOf(i) % 2 ? -1 : 1) * 0.9, 0.04)); ev.push([t + dt, [i], 'crd']); });
      }
    } else if (lib === 'myok') {
      const vis = visibleUnits(S), v = vis[1];
      // myokymia: grouped bursts of one unit, bursts ~0.1-10 Hz, 5-60 Hz within a burst [P&S]
      for (let b = 120; b < D - 100; b += 520) {
        const nb = 4 + Math.floor(r() * 4);
        for (let k = 0; k < nb; k++) { const t = b + k * 25 * (1 + 0.15 * r()); addMuap(buf, t - 4, v.y); ev.push([t, v.fibres, 'myok']); }
      }
    }
    return { buf, ev };
  }

  // units the needle hears: pp > 50 µV
  function visibleUnits(S) {
    const out = [];
    for (const u of S.M.units) {
      if (S.lostAt[u.id] <= S.T) continue;
      const fl = unitFibres(S, u.id);
      if (!fl.length) continue;
      const y = muapTrace(fl, null), m = measureMuap(y);
      if (m && m.pp > 0.05) out.push({ u: u.id, y, m, fl, fibres: fl.filter(x => x[1] > 0.01).map(x => x[5]) });
    }
    return out;
  }

  // Voluntary activation at a given effort: sum of MUAP trains
  function activeSignal(S, effort, dur) {
    const n = Math.round(dur * FS), buf = new Float64Array(n), r = rng(31 + Math.round(effort * 100));
    noise(buf, r, 0.004);
    const rec = recruit(S, effort), ev = [];
    const cache = new Map();
    for (const { u, rate } of rec.firing) {
      const fl = unitFibres(S, u);
      if (!fl.length) continue;
      let t = r() * 1000 / rate;
      const unstable = fl.some(x => x[4] > 0.02);
      const base = cache.get(u) || muapTrace(fl, null); cache.set(u, base);
      const fibres = fl.filter(x => x[1] > 0.01).map(x => x[5]);
      while (t < dur * 1000) {
        const y = unstable ? muapTrace(fl, r) : base;
        addMuap(buf, t - 4, y);
        if (fibres.length) ev.push([t, fibres, 'muap', u]);
        t += (1000 / rate) * (1 + 0.15 * (r() + r() - 1));
      }
    }
    return { buf, ev, rec };
  }

  function calibrate(M) {
    const S = state(Object.assign(defaults(), { M }));
    let s = 0;
    for (const u of M.units) s += unitForce(S, u.id, 1000);
    M.fmax = s * (1 - Math.exp(-RMAX / 14));
  }
  calibrate(DEFAULT);

  // summary across visible units
  function summary(S) {
    const vis = visibleUnits(S).filter(v => !S.blocked[v.u]);
    const near = vis.filter(v => riseTime(v.y) <= 0.5 || v.m.pp > 0.2);
    const set = (near.length >= 3 ? near : vis).slice().sort((a, b) => S.M.units[a.u].rank - S.M.units[b.u].rank).slice(0, 10);
    const infos = set.map(v => unitInfo(S, v.u));
    const mean = k => infos.length ? infos.reduce((a, x) => a + x.m[k], 0) / infos.length : null;
    const poly = infos.length ? infos.filter(x => x.m.phases > 4).length / infos.length : null;
    const unstable = infos.filter(x => x.unstable).length;
    let fibN = 0, fibAny = 0;
    for (let i = 0; i < S.M.fibres.length; i++) {
      const f = S.M.fibres[i]; if (Math.hypot(f.x - S.p.nx, f.y - S.p.ny) < 0.4 && S.F[i].fib) fibN++;
    }
    for (const s of S.F) if (s.fib) fibAny++;
    const lo = recruit(S, 0.08);
    return { infos, amp: mean('pp'), dur: mean('dur'), phases: mean('phases'), poly, unstable, fibN, fibAny, lowEffortUnits: lo.firing.filter(x => vis.some(v => v.u === x.u)).length, lowEffortAll: lo.firing.length, recFreq: lo.recFreq, vis };
  }

  function grade(n) { return n === 0 ? '0' : n <= 3 ? '1+' : n <= 12 ? '2+' : n <= 40 ? '3+' : '4+'; }

  // flat baseline: amplifier noise only, as when the needle has just been placed and nothing has been moved or fired
  function blankSignal() { const buf = new Float64Array(2 * FS); noise(buf, rng(4242), 0.004); return { buf, ev: [], insLen: 0 }; }

  return { crdHere, TUNE, blankSignal, modelFor, unitCount, DEFAULT, W, H, D0, FS, PICKUP, defaults, state, unitInfo, unitFibres, muapTrace, measureMuap, recruit, restSignal, activeSignal, visibleUnits, summary, grade, MDT, MUAP_WIN, riseTime, rng };
})();
