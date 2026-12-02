// ===================== ANSWER OPTIONS: the lesion names, answer menus, follow-up questions and case sets =====================
// Edit here to add a localisation to the answer menu or rename one.

// ===================== labels =====================
const ROOTS = ['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2'];
function rootLabel(m) {
  const rs = [...new Set(m.contrib.map(c => c[0]))].filter(r => ROOTS.includes(r));
  if (!rs.length) return '';
  rs.sort((a, b) => ROOTS.indexOf(a) - ROOTS.indexOf(b));
  const a = rs[0], b = rs[rs.length - 1];
  return rs.length > 1 ? a + '–' + (a[0] === b[0] ? b.slice(1) : b) : a;
}
function nerveLabel(m) {
  if (m.contrib[0][2] === 'PPR') return 'posterior primary rami';
  if (m.contrib[0][2] === 'AX') return m.action;
  const ns = [...new Set(m.contrib.map(c => NERVE_NAME(c[2])))];
  return ns.join(' / ').replace('Radial (axilla)', 'Radial').replace('Median (hand)', 'Median').replace('Ulnar (hand)', 'Ulnar');
}
function muscleLabel(m) { const r = rootLabel(m); return (r ? r + ' · ' : '') + nerveLabel(m); }
const LESNAME = {
  R_C5: 'C5 root', R_C6: 'C6 root', R_C7: 'C7 root', R_C8: 'C8 root', R_T1: 'T1 root', UT: 'Upper trunk', PC: 'Posterior cord',
  MEDW: 'Median nerve at the carpal tunnel', ULN1: 'Ulnar nerve at the elbow', ULNW: 'Ulnar nerve at the wrist (Guyon canal)',
  RAD2: 'Radial nerve at the spiral groove', PIN: 'Posterior interosseous nerve', SSN: 'Suprascapular nerve', LTN: 'Long thoracic nerve',
  AIN: 'Anterior interosseous nerve', THOR: 'Thoracic anterior horn cells', BULB: 'Bulbar (hypoglossal) motor neurons', LUMB: 'Lumbosacral anterior horn cells',
  // other segments the brachial plexus simulator can lesion (names as on that page)
  MT: 'Middle trunk', LT: 'Lower trunk', UTa: 'Upper trunk, anterior division', UTp: 'Upper trunk, posterior division',
  MTa: 'Middle trunk, anterior division', MTp: 'Middle trunk, posterior division', LTa: 'Lower trunk, anterior division', LTp: 'Lower trunk, posterior division',
  LC: 'Lateral cord', MC: 'Medial cord', DSC: 'Dorsal scapular nerve', LPN: 'Lateral pectoral nerve', MPN: 'Medial pectoral nerve',
  MCN: 'Musculocutaneous nerve', SUB: 'Subscapular nerves', TDN: 'Thoracodorsal nerve', AXN: 'Axillary nerve', RAD1: 'Radial nerve, axilla',
  SRN: 'Superficial radial nerve', MED1: 'Median nerve, elbow', MABC: 'Medial antebrachial cutaneous nerve', MBC: 'Medial brachial cutaneous nerve',
  MEDF: 'Median nerve, forearm (motor fibres)', ULNF: 'Ulnar nerve, forearm (motor fibres)',
  // lower limb
  R_L2: 'L2 root', R_L3: 'L3 root', R_L4: 'L4 root', R_L5: 'L5 root', R_S1: 'S1 root', R_S2: 'S2 root',
  LP: 'Lumbar plexus', SP: 'Sacral plexus (with the lumbosacral trunk)', FEM: 'Femoral nerve', OBT: 'Obturator nerve',
  SGN: 'Superior gluteal nerve', IGN: 'Inferior gluteal nerve', SCI: 'Sciatic nerve', SCIP: 'Sciatic nerve, peroneal division',
  SCIT: 'Sciatic nerve, tibial division', CPN: 'Common peroneal nerve at the fibular head', DPN: 'Deep peroneal nerve',
  SPN: 'Superficial peroneal nerve', TIB: 'Tibial nerve (knee and leg)', TIBA: 'Tibial nerve at the ankle (tarsal tunnel)', SUR: 'Sural nerve',
  LEN: 'Length-dependent loss in every nerve, worst in the feet',
  DIFF: 'Every nerve and root', DRG: 'Dorsal root ganglia (sensory neurons)'
};
const LOCS_LEG = [
  ['', [['', 'Choose…']]],
  ['Normal', [['normal', 'Normal study']]],
  ['Single nerve', [['per-fh', 'Common peroneal neuropathy at the fibular head'], ['dpn', 'Deep peroneal neuropathy'], ['tib-tt', 'Tibial neuropathy at the ankle (tarsal tunnel)'], ['sci', 'Sciatic neuropathy'], ['fem', 'Femoral neuropathy']]],
  ['Root', [['l3', 'L3 radiculopathy'], ['l4', 'L4 radiculopathy'], ['l5', 'L5 radiculopathy'], ['s1', 'S1 radiculopathy']]],
  ['Plexus', [['ls-plex', 'Lumbosacral plexopathy']]]
];
const LOCS = [
  ['', [['', 'Choose…']]],
  ['Normal', [['normal', 'Normal study']]],
  ['Single nerve', [['med-wrist', 'Median neuropathy at the wrist'], ['ain', 'Anterior interosseous neuropathy'], ['uln-elbow', 'Ulnar neuropathy at the elbow'], ['uln-wrist', 'Ulnar neuropathy at the wrist (Guyon canal)'], ['rad-sg', 'Radial neuropathy at the spiral groove'], ['pin', 'Posterior interosseous neuropathy'], ['axn', 'Axillary neuropathy'], ['ssn', 'Suprascapular neuropathy'], ['mcn', 'Musculocutaneous neuropathy']]],
  ['Root', [['c5', 'C5 radiculopathy'], ['c6', 'C6 radiculopathy'], ['c7', 'C7 radiculopathy'], ['c8', 'C8 radiculopathy'], ['avul', 'C5–C6 root avulsion']]],
  ['Plexus', [['ut', 'Upper trunk plexopathy'], ['lt', 'Lower trunk plexopathy'], ['lc', 'Lateral cord plexopathy'], ['pc', 'Posterior cord plexopathy'], ['mc', 'Medial cord plexopathy']]]
];
// Multifocal or diffuse: one localisation choice, then a Diagnosis question (changed 2026-11-30). The diagnosis id
// is what is graded, so it is the case's answer.loc. Each tab lists only the diagnoses its cases can show.
const DIFFUSE_DX = [
  ['pn', 'Length-dependent polyneuropathy'],
  ['cmt', 'Hereditary demyelinating neuropathy (Charcot–Marie–Tooth type 1)'],
  ['gbs', 'Guillain–Barré syndrome (acute inflammatory polyradiculoneuropathy)'],
  ['cidp', 'Chronic inflammatory demyelinating polyradiculoneuropathy (CIDP)'],
  ['mmn', 'Multifocal motor neuropathy'],
  ['na', 'Several separate nerves (neuralgic amyotrophy pattern)'],
  ['gangl', 'Sensory neuronopathy (dorsal root ganglia)'],
  ['mnd', 'Motor neuron disease (ALS spectrum)'],
  ['sbma', 'Spinal and bulbar muscular atrophy (Kennedy disease)']
];
const DIFFUSE_BY_TAB = { arm: ['na', 'mmn', 'mnd', 'pn'], leg: ['pn', 'mnd'], body: DIFFUSE_DX.map(d => d[0]) };
const IS_DIFFUSE = new Set(DIFFUSE_DX.map(d => d[0]));
const LOCNAME = Object.fromEntries([...LOCS, ...LOCS_LEG].flatMap(g => g[1]).concat(DIFFUSE_DX, [['myo', 'Myopathy']]));
const PATHS = [['', 'Choose…'], ['axonal', 'Axon loss'], ['demy', 'Demyelination: focal slowing or conduction block'], ['both', 'Demyelination and axon loss'], ['none', 'None (normal study)']];
const PATHNAME = Object.fromEntries(PATHS);
const SIDES = [['', 'Choose…'], ['R', 'Right'], ['L', 'Left'], ['both', 'Both sides']];
const SIDENAME = { R: 'right', L: 'left', both: 'both sides' };
function fillSelect(sel, opts) { for (const [v, t] of opts) sel.appendChild(Object.assign(document.createElement('option'), { value: v, textContent: t })); }
function fillLocs(sel, first, limb) {
  sel.innerHTML = '';
  let groups = limb === 'leg' ? LOCS_LEG : LOCS;
  if (limb === 'body') { // both lists, each localisation once
    const by = new Map(), seen = new Set();
    for (const [g, opts] of [...LOCS, ...LOCS_LEG]) { if (!by.has(g)) by.set(g, []); for (const o of opts) if (!seen.has(o[0])) { seen.add(o[0]); by.get(g).push(o); } }
    groups = [...by].filter(([g, o]) => !g || o.length);
  }
  for (const [g, opts] of groups) {
    if (!g) { fillSelect(sel, [['', first]]); continue; }
    const parent = Object.assign(document.createElement('optgroup'), { label: g });
    fillSelect(parent, opts.filter(([v]) => !(first !== 'Choose…' && v === 'normal')));
    sel.appendChild(parent);
  }
  const more = Object.assign(document.createElement('optgroup'), { label: limb === 'body' ? 'Multifocal, diffuse or muscle' : 'Multifocal or diffuse' });
  fillSelect(more, [['diffuse', 'Multifocal or diffuse']].concat(limb === 'body' ? [['myo', 'Myopathy']] : []));
  sel.appendChild(more);
}

// ---- follow-up questions (added 2026-11-30) ----
// After a localisation is chosen, only the questions that make sense for it appear:
//   path    lesions the conduction studies cross (entrapments, conduction block): axon loss, demyelination or both
//   stage   lesions only needle EMG can see (roots, plexus, nerves the studies do not cross): how old the denervation is
//   nerves  the several-nerve pattern (neuralgic amyotrophy): which nerves
//   regions motor neuron disease: which body regions show lower motor neuron signs
//   fibres, pnpath  polyneuropathy: which fibres, and axonal or demyelinating
const STAGES = [['acute', 'Active denervation only: fibrillations, motor units not yet remodelled'], ['subacute', 'Active denervation and reinnervation: fibrillations with polyphasic or large units'], ['chronic', 'Chronic reinnervation only: large units, no fibrillations']];
const QDEF = {
  side: { label: 'Side', opts: SIDES.slice(1) },
  path: { label: 'Pathophysiology at the lesion', opts: PATHS.slice(1, 4), note: 'The conduction studies cross this site, so they can separate block and slowing from axon loss.' },
  stage: { label: 'Age of the denervation', opts: STAGES, note: 'The conduction studies cannot cross this lesion. Needle EMG shows how old it is.' },
  nerves: { label: 'Nerves involved', multi: true, opts: [['SSN', 'Suprascapular'], ['LTN', 'Long thoracic'], ['AXN', 'Axillary'], ['MCN', 'Musculocutaneous'], ['AIN', 'Anterior interosseous'], ['PIN', 'Posterior interosseous']] },
  regions: { label: 'Regions with lower motor neuron signs', multi: true, opts: [['bulbar', 'Bulbar'], ['cervical', 'Cervical'], ['thoracic', 'Thoracic'], ['lumbosacral', 'Lumbosacral']] },
  fibres: { label: 'Fibres involved', opts: [['sens', 'Sensory only'], ['motor', 'Motor only'], ['sm', 'Sensory and motor']] },
  pnpath: { label: 'Pathophysiology', opts: [['axonal', 'Axonal: low amplitudes, velocities normal or mildly slow'], ['demy', 'Demyelinating: marked slowing, prolonged latencies, block or dispersion']] },
  // added 2026-11-30; the answer is the case's answer[key]
  gbs: { label: 'Subtype', key: 'sub', opts: [['aidp', 'AIDP (acute inflammatory demyelinating)'], ['aman', 'AMAN (acute motor axonal)'], ['amsan', 'AMSAN (acute motor and sensory axonal)'], ['mfs', 'Miller Fisher syndrome']],
    why: 'AIDP: slowing, prolonged distal and F latencies, block or dispersion, often with sural sparing. AMAN: low CMAPs with normal SNAPs and no slowing. AMSAN: low CMAPs and SNAPs, no slowing. Miller Fisher: ophthalmoplegia, ataxia and areflexia, with low SNAPs and normal motor studies.' },
  cidp: { label: 'Variant', key: 'sub', opts: [['typical', 'Typical: symmetric, proximal and distal'], ['distal', 'Distal: distal latencies most prolonged, symmetric, legs and hands'], ['multifocal', 'Multifocal: asymmetric, multifocal block with sensory involvement'], ['motor', 'Motor: normal sensory studies'], ['sensory', 'Sensory: sensory symptoms, motor studies still demyelinating']],
    why: 'Typical CIDP is symmetric and involves proximal as well as distal muscles. Distal CIDP prolongs the distal latencies most. Multifocal CIDP (Lewis–Sumner) is asymmetric with focal block, and unlike multifocal motor neuropathy it affects sensory fibres. Motor and sensory CIDP are named for the fibres the symptoms come from.' },
  myodx: { label: 'Diagnosis', key: 'dx', opts: [['imnm', 'Immune-mediated necrotising myopathy'], ['ibm', 'Inclusion body myositis'], ['pompe', 'Pompe disease (acid maltase deficiency)'], ['dm1', 'Myotonic dystrophy type 1'], ['dm2', 'Myotonic dystrophy type 2'], ['fshd', 'Facioscapulohumeral muscular dystrophy'], ['dysf', 'Dysferlinopathy (Miyoshi myopathy)'], ['lgmd', 'Limb-girdle muscular dystrophy'], ['becker', 'Becker muscular dystrophy']],
    why: 'The pattern of weakness and of abnormal muscles on needle EMG, the spontaneous activity and the history narrow the cause. Necrotising myopathy: subacute symmetric proximal weakness, very high CK, many fibrillations. Inclusion body myositis: over 50, finger flexors and quadriceps, asymmetric. Pompe disease: axial and breathing weakness, myotonic discharges in the paraspinals. Myotonic dystrophy type 1: face, neck and distal limb weakness with myotonic discharges. Type 2: proximal weakness, less obvious myotonia. Facioscapulohumeral: face, shoulder blades and upper arm, often asymmetric, deltoid spared. Dysferlinopathy: calf weakness in a young adult with a very high CK. Limb-girdle and Becker: slowly progressive symmetric proximal weakness (Becker: X-linked, calf enlargement, cardiomyopathy).' },
  myospont: { label: 'Spontaneous activity', key: 'spont', multi: true, opts: [['fib', 'Fibrillations and positive sharp waves'], ['myot', 'Myotonic discharges'], ['crd', 'Complex repetitive discharges']],
    why: 'Fibrillations in a myopathy mean necrotic or split muscle fibres (inflammatory and necrotising myopathies, some dystrophies, Pompe disease). Myotonic discharges wax and wane in rate and amplitude (myotonic dystrophy, Pompe disease in the paraspinals). Complex repetitive discharges fire at a fixed rate and start and stop abruptly; they mean chronicity.' }
};
const NCS_CROSSED = ['med-wrist', 'uln-elbow', 'uln-wrist', 'rad-sg', 'mmn', 'per-fh', 'tib-tt'];
function FOLLOW(loc) {
  if (!loc || loc === 'normal') return [];
  if (NCS_CROSSED.includes(loc)) return ['side', 'path'];
  if (loc === 'na') return ['side', 'nerves'];
  if (loc === 'mnd') return ['side', 'regions'];
  if (loc === 'pn') return ['side', 'fibres', 'pnpath'];
  if (loc === 'gbs') return ['gbs'];
  if (loc === 'cidp') return ['cidp'];
  if (loc === 'myo') return ['myodx', 'myospont'];
  if (loc === 'sbma') return ['regions'];
  if (loc === 'cmt' || loc === 'gangl') return [];
  return ['side', 'stage'];
}
// n: 1 or 2 (the second lesion)
// HTML counterpart of E (which makes SVG elements)
function HE(tag, attrs, parent, text) {
  const e = document.createElement(tag);
  for (const k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
function renderFollowUps(n) {
  const loc0 = $(n === 1 ? 'imp-loc' : 'imp-loc2').value, box = $('imp-fu' + n), keep = readPick(n);
  box.innerHTML = '';
  let loc = loc0;
  if (loc0 === 'diffuse') { // diagnosis first; its own follow-ups appear once it is chosen
    const l = HE('label', {}, box, 'Diagnosis'), sel = HE('select', { id: `imp${n}-dx`, 'data-q': 'dx' }, l);
    fillSelect(sel, [['', 'Choose…'], ...DIFFUSE_DX.filter(d => DIFFUSE_BY_TAB[st.tab].includes(d[0]))]);
    sel.value = keep.dx || '';
    sel.onchange = () => renderFollowUps(n);
    loc = sel.value;
  }
  for (const k of FOLLOW(loc)) {
    const q = QDEF[k];
    if (q.multi) {
      const fs = HE('fieldset', { class: 'qmulti' }, box);
      HE('legend', {}, fs, q.label);
      for (const [v, t] of q.opts) { const l = HE('label', {}, fs); const cb = HE('input', { type: 'checkbox', 'data-q': k, value: v }, l); cb.checked = (keep[k] || []).includes(v); l.append(' ' + t); }
    } else {
      const l = HE('label', {}, box, q.label), sel = HE('select', { id: `imp${n}-${k}`, 'data-q': k }, l);
      fillSelect(sel, [['', 'Choose…'], ...q.opts]); sel.value = keep[k] || '';
    }
    if (q.note) HE('span', { class: 'qnote' }, box, q.note);
  }
}
function readPick(n) {
  const p = { loc: $(n === 1 ? 'imp-loc' : 'imp-loc2').value };
  for (const el of $('imp-fu' + n).querySelectorAll('[data-q]')) {
    const k = el.dataset.q;
    if (el.type === 'checkbox') { p[k] = p[k] || []; if (el.checked) p[k].push(el.value); } else p[k] = el.value;
  }
  if (p.loc === 'diffuse') { p.loc = p.dx || ''; p.needDx = !p.dx; } // the diagnosis is what is graded
  return p;
}
$('imp-loc').onchange = () => renderFollowUps(1);
$('imp-loc2').onchange = () => renderFollowUps(2);

// Case sets: each patient belongs to one. They group the cases by what they train, not by difficulty.
// Each case's `set` names what it is (classic, variant, double, messy); SET_LEVEL groups those into three levels.
const SETS = [
  ['all', 'All patients'],
  ['easy', 'Easy: single lesion, textbook story'],
  ['moderate', 'Moderate: single lesion, more complex cases'],
  ['advanced', 'Advanced: multiple lesions and confusing exams']
];
const SET_LEVEL = { classic: 'easy', variant: 'moderate', double: 'advanced', messy: 'advanced' };
const SETNAME = Object.fromEntries(SETS);
fillSelect($('caseset'), SETS);

