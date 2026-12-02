// ===================== ANATOMY: extra muscles, the leg, length-dependent reach, motor unit size, nerve routes =====================
// Read by the cases (lesion `at:` names) and by case-logic.js.

// ===================== cases and the lesion → findings glue =====================
// A lesion sits on a segment of the brachial plexus model (a root R_C7, a trunk UT, a cord PC,
// a nerve segment such as ULN1 = ulnar at the elbow) or on one of the extra segments below.
//   axon:  fraction of axons through the segment that are lost (Wallerian degeneration complete)
//   block: fraction of the surviving axons blocked at the segment (conduction block)
//   dem:   focal demyelination: mean slowing, over `focal` mm, with `spread` between axons
// Root lesions are preganglionic: they remove motor axons but leave the sensory axons
// (and so the SNAPs) intact.
const EXTRA_MUSCLES = [
  { name: 'Cervical paraspinals, C5–6', group: 'Paraspinal and other regions', contrib: [['C5', .5, 'PPR'], ['C6', .5, 'PPR']], action: 'Posterior primary rami' },
  { name: 'Cervical paraspinals, C7–T1', group: 'Paraspinal and other regions', contrib: [['C7', .4, 'PPR'], ['C8', .4, 'PPR'], ['T1', .2, 'PPR']], action: 'Posterior primary rami' },
  { name: 'Thoracic paraspinals', group: 'Paraspinal and other regions', contrib: [['THOR', 1, 'AX']], action: 'T6–T10 posterior primary rami' },
  { name: 'Genioglossus (tongue)', group: 'Paraspinal and other regions', contrib: [['BULB', 1, 'AX']], action: 'Hypoglossal nerve (bulbar)' },
  { name: 'Tibialis anterior', group: 'Paraspinal and other regions', contrib: [['LUMB', 1, 'AX']], action: 'Deep peroneal, L4–5 (leg)' }
];
// ---- lower limb (added 2026-11-30): roots L2–S2 -> lumbar plexus (femoral, obturator) or, through the lumbosacral
// trunk, the sacral plexus (gluteal nerves, sciatic). The sciatic nerve divides into peroneal and tibial divisions in the
// thigh; the common peroneal nerve crosses the fibular head (CPN) and divides into deep (DPN) and superficial (SPN)
// branches; the tibial nerve (TIB) gives the sural nerve and passes the tarsal tunnel (TIBA) to the foot.
// Root weights below are approximate myotome shares (a modelling choice), from the usual myotome tables [P&S].
const LS = (() => {
  const N = {
    FEM: { name: 'Femoral', lp: true, segs: ['FEM'] },
    OBT: { name: 'Obturator', lp: true, segs: ['OBT'] },
    SGN: { name: 'Superior gluteal', segs: ['SGN'] },
    IGN: { name: 'Inferior gluteal', segs: ['IGN'] },
    SCIP: { name: 'Sciatic (peroneal division)', segs: ['SCI', 'SCIP'] },
    SCIT: { name: 'Sciatic (tibial division)', segs: ['SCI', 'SCIT'] },
    DPN: { name: 'Deep peroneal', segs: ['SCI', 'SCIP', 'CPN', 'DPN'] },
    SPN: { name: 'Superficial peroneal', segs: ['SCI', 'SCIP', 'CPN', 'SPN'] },
    TIB: { name: 'Tibial', segs: ['SCI', 'SCIT', 'TIB'] },
    TIBA: { name: 'Medial plantar (tibial)', segs: ['SCI', 'SCIT', 'TIB', 'TIBA'] },
    SUR: { name: 'Sural', segs: ['SCI', 'SCIT', 'TIB', 'SUR'] }
  };
  const route = (root, nk) => ['R_' + root, N[nk].lp ? 'LP' : 'SP', ...N[nk].segs];
  const MUSCLES = [
    ['Iliopsoas', 'Hip and thigh', [['L2', .4, 'FEM'], ['L3', .45, 'FEM'], ['L4', .15, 'FEM']], 'Hip flexion'],
    ['Adductor longus', 'Hip and thigh', [['L2', .3, 'OBT'], ['L3', .45, 'OBT'], ['L4', .25, 'OBT']], 'Hip adduction'],
    ['Vastus lateralis', 'Hip and thigh', [['L2', .1, 'FEM'], ['L3', .45, 'FEM'], ['L4', .45, 'FEM']], 'Knee extension'],
    ['Vastus medialis', 'Hip and thigh', [['L2', .1, 'FEM'], ['L3', .4, 'FEM'], ['L4', .5, 'FEM']], 'Knee extension'],
    ['Gluteus medius', 'Hip and thigh', [['L4', .3, 'SGN'], ['L5', .55, 'SGN'], ['S1', .15, 'SGN']], 'Hip abduction'],
    ['Tensor fasciae latae', 'Hip and thigh', [['L4', .35, 'SGN'], ['L5', .55, 'SGN'], ['S1', .1, 'SGN']], 'Hip abduction and internal rotation'],
    ['Gluteus maximus', 'Hip and thigh', [['L5', .3, 'IGN'], ['S1', .5, 'IGN'], ['S2', .2, 'IGN']], 'Hip extension'],
    ['Biceps femoris, short head', 'Hip and thigh', [['L5', .55, 'SCIP'], ['S1', .35, 'SCIP'], ['S2', .1, 'SCIP']], 'Knee flexion'],
    ['Biceps femoris, long head', 'Hip and thigh', [['L5', .2, 'SCIT'], ['S1', .5, 'SCIT'], ['S2', .3, 'SCIT']], 'Knee flexion, hip extension'],
    ['Semitendinosus', 'Hip and thigh', [['L4', .1, 'SCIT'], ['L5', .55, 'SCIT'], ['S1', .35, 'SCIT']], 'Knee flexion'],
    ['Tibialis anterior', 'Leg', [['L4', .5, 'DPN'], ['L5', .5, 'DPN']], 'Ankle dorsiflexion'],
    ['EHL', 'Leg', [['L5', .8, 'DPN'], ['S1', .2, 'DPN']], 'Great toe extension'],
    ['Peroneus longus', 'Leg', [['L5', .6, 'SPN'], ['S1', .4, 'SPN']], 'Ankle eversion'],
    ['Tibialis posterior', 'Leg', [['L4', .15, 'TIB'], ['L5', .6, 'TIB'], ['S1', .25, 'TIB']], 'Ankle inversion'],
    ['FDL', 'Leg', [['L5', .4, 'TIB'], ['S1', .5, 'TIB'], ['S2', .1, 'TIB']], 'Toe flexion'],
    ['Medial gastrocnemius', 'Leg', [['S1', .7, 'TIB'], ['S2', .3, 'TIB']], 'Ankle plantar flexion'],
    ['EDB', 'Foot', [['L5', .5, 'DPN'], ['S1', .5, 'DPN']], 'Toe extension'],
    ['Abductor hallucis', 'Foot', [['S1', .6, 'TIBA'], ['S2', .4, 'TIBA']], 'Great toe abduction'],
    ['Lumbar paraspinals, L3–4', 'Paraspinal', [['L3', .5, 'PPR'], ['L4', .5, 'PPR']], 'Posterior primary rami'],
    ['Lumbar paraspinals, L5–S1', 'Paraspinal', [['L5', .5, 'PPR'], ['S1', .5, 'PPR']], 'Posterior primary rami']
  ].map(([name, group, contrib, action]) => ({ name, group, contrib, action }));
  return { N, route, MUSCLES };
})();
// Length-dependent axon loss (lesion `at: 'LEN'`, polyneuropathy): each target loses lesion.axon (motor) or lesion.sens
// (sensory) times its reach, 0 near the cell body to 1 in the foot. Reach values are a modelling choice: foot 1, distal
// leg 0.4–0.55, thigh and paraspinals 0. Sensory studies carry their own `reach`.
const LEN_REACH = { EDB: 1, 'Abductor hallucis': 1, EHL: .55, FDL: .5, 'Medial gastrocnemius': .45, 'Tibialis anterior': .4, 'Peroneus longus': .4, 'Tibialis posterior': .4 };
// Arm muscles for the generalised neuropathies (added 2026-11-30): arm nerves are shorter, so the hand is given about the
// reach of the mid-leg and the forearm less (a modelling choice).
const ARM_REACH = { APB: .5, ADM: .5, 'First dorsal interosseous': .5, 'Opponens pollicis': .5, 'Adductor pollicis': .5, EIP: .3, EPL: .3, EDC: .25, FPL: .25, 'FDP 2–3': .25, 'FDP 4–5': .25, 'Pronator quadratus': .3 };
const REACH = name => LEN_REACH[name] !== undefined ? LEN_REACH[name] : ARM_REACH[name] || 0;
// ---- generalised disease (added 2026-11-30) ----
// DIFF: a polyradiculoneuropathy that acts on every nerve and root of both limbs (GBS, CIDP, hereditary neuropathy).
//   axon, axLen: motor axon loss; axLen (0-1) is the length-dependent share of it, the rest is uniform.
//   dem, spread: slowing in every motor segment (as `dem` of a focal lesion: 0.5 halves the mean velocity; spread 1 =
//     patchy, axons slowed unequally, which disperses the CMAP; small = uniform, as in a hereditary neuropathy).
//   eq: 0-1, every axon slowed to a similar velocity (inherited myelinopathy; see NCS eqCv).
//   dl: slowing in the distal segment (distal latency); prox: in the proximal and root segments (F waves). Default dem.
//   rblock: conduction block at the roots (F waves lost; fewer units recruited on needle EMG). nblock overrides the
//     needle's share of blocked units. block: { 'study.segment': fraction }, e.g. { 'ulnM.f': 0.5 }, a block between two sites.
//   sens: sensory axon loss in every SNAP; snap: { study: fraction } per SNAP (sural sparing); sdem / sdemBy: sensory slowing.
// DRG: loss of dorsal root ganglion neurons (sensory neuronopathy): sens and snap as above, not length-dependent.
// Case-level `myo` (a myopathy), `myoL` for the left side if it differs:
//   w: { muscle: fraction of muscle fibres lost } (other muscles: def); irr: true or [muscles] with fibrillations
//   (necrotic fibres); myot: true or [muscles] with myotonic discharges; crd: [muscles] with complex repetitive
//   discharges; neuro: { muscle: fraction of motor units lost }, a neurogenic component (inclusion body myositis).
const inList = (v, name) => v === true || (Array.isArray(v) && v.includes(name));
function myoOf(c, side, name) {
  const s = (side === 'L' && c.myoL) || c.myo;
  if (!s) return { myo: 0, irr: false, myot: false, crd: false, neuro: 0 };
  const myo = s.w && s.w[name] !== undefined ? s.w[name] : (s.def || 0);
  return { myo, irr: myo >= 0.1 && inList(s.irr, name), myot: inList(s.myot, name), crd: inList(s.crd, name), neuro: (s.neuro && s.neuro[name]) || 0 };
}
const diffSnap = (x, key) => x.snap && x.snap[key] !== undefined ? x.snap[key] : (x.sens || 0);
const ARM_MUSCLES = BP.MUSCLES.concat(EXTRA_MUSCLES), LEG_MUSCLES = LS.MUSCLES;
// The muscles of the limb on screen. Both limbs have a "Tibialis anterior" (in the arm cases it is the leg muscle
// sampled for motor neuron disease), so the table is switched with the limb (setLimbData).
let MUSCLES = ARM_MUSCLES, MBY = Object.fromEntries(MUSCLES.map(m => [m.name, m]));
// MBY holds both limbs' muscles (the current limb wins a shared name), so muscles studied on the other limb of a
// full-body patient keep their roots and nerves in the report. body: a full-body patient, whose arm list drops the
// tibialis anterior stand-in for the leg (the real leg can be studied instead).
function setLimbData(limb, body) {
  const arm = body ? ARM_MUSCLES.filter(m => m.contrib[0][0] !== 'LUMB') : ARM_MUSCLES;
  MUSCLES = limb === 'leg' ? LEG_MUSCLES : arm;
  MBY = Object.fromEntries([...(limb === 'leg' ? arm : LEG_MUSCLES), ...MUSCLES].map(m => [m.name, m]));
}
const NERVE_NAME = nk => (BP.N[nk] || LS.N[nk] || { name: nk }).name;
// Motor unit size: innervation ratio, in muscle fibres per motor unit. Only a few human muscles have been counted
// (motor axons and fibres in whole muscles). Measured, as tabulated in Karpati, Disorders of Voluntary Muscle (2010) p.7:
//   biceps 750 (774 axons, 580,000 fibres; Buchthal 1961); brachioradialis 410 (315 axons, 129,200 fibres) and first dorsal
//   interosseous 340 (119 axons, 40,500 fibres); tibialis anterior 657 (445 axons, 292,500 fibres), all Feinstein et al. 1955,
//   Acta Anat 23:127-42. Large muscles have larger units than small ones [Buchthal and Schmalbruch 1980, Physiol Rev 60:90-142].
// Gath and Stalberg (1981) found far lower values for biceps (209) and deltoid (239) by a different method (fibres within the
// range of an electrode, not whole-muscle counts), so the two sets are not comparable.
// Every other value is an ESTIMATE by analogy with the measured muscle of similar size and role; no counts were found.
const UNIT_SIZE = {
  'Biceps': [750, 'measured'], 'Brachioradialis': [410, 'measured'], 'First dorsal interosseous': [340, 'measured'], 'Tibialis anterior': [657, 'measured'],
  'Brachialis': [750, 'estimated'], 'Triceps': [700, 'estimated'], 'Deltoid': [650, 'estimated'], 'Latissimus dorsi': [700, 'estimated'],
  'Pectoralis major, clavicular': [650, 'estimated'], 'Pectoralis major, sternal': [700, 'estimated'], 'Subscapularis': [600, 'estimated'],
  'Supraspinatus': [550, 'estimated'], 'Infraspinatus': [550, 'estimated'], 'Serratus anterior': [600, 'estimated'], 'Rhomboids': [550, 'estimated'],
  'Pronator teres': [450, 'estimated'], 'ECRL': [450, 'estimated'], 'FCR': [400, 'estimated'], 'FCU': [450, 'estimated'], 'FDS': [450, 'estimated'],
  'EDC': [400, 'estimated'], 'Supinator': [350, 'estimated'], 'ECU': [350, 'estimated'], 'FDP 2–3': [400, 'estimated'], 'FDP 4–5': [400, 'estimated'],
  'FPL': [300, 'estimated'], 'EIP': [250, 'estimated'], 'EPL': [250, 'estimated'], 'Pronator quadratus': [300, 'estimated'],
  'APB': [330, 'estimated'], 'Opponens pollicis': [330, 'estimated'], 'ADM': [320, 'estimated'], 'Adductor pollicis': [330, 'estimated'],
  'Cervical paraspinals, C5–6': [800, 'estimated'], 'Cervical paraspinals, C7–T1': [800, 'estimated'], 'Thoracic paraspinals': [800, 'estimated'],
  'Genioglossus (tongue)': [150, 'estimated'],
  // leg (added 2026-11-30). Feinstein et al. 1955 also counted medial gastrocnemius; that figure was not checked here,
  // so an estimate is used.
  'Iliopsoas': [700, 'estimated'], 'Adductor longus': [650, 'estimated'], 'Vastus lateralis': [750, 'estimated'], 'Vastus medialis': [750, 'estimated'],
  'Gluteus medius': [700, 'estimated'], 'Tensor fasciae latae': [600, 'estimated'], 'Gluteus maximus': [800, 'estimated'], 'Biceps femoris, short head': [600, 'estimated'],
  'Biceps femoris, long head': [650, 'estimated'], 'Semitendinosus': [650, 'estimated'], 'EHL': [350, 'estimated'], 'Peroneus longus': [550, 'estimated'],
  'Tibialis posterior': [550, 'estimated'], 'FDL': [450, 'estimated'], 'Medial gastrocnemius': [750, 'estimated'], 'EDB': [300, 'estimated'],
  'Abductor hallucis': [350, 'estimated'], 'Lumbar paraspinals, L3–4': [800, 'estimated'], 'Lumbar paraspinals, L5–S1': [800, 'estimated']
};
const unitIR = name => (UNIT_SIZE[name] || [500])[0];
// PPR = posterior primary ramus: leaves the root just outside the foramen, before the plexus.
// AX = muscles outside the arm, reached only by the motor neuron disease case.
// MEDF and ULNF are the median and ulnar nerves in the forearm, between the elbow branches and the wrist (used for
// the conduction block of multifocal motor neuropathy). They lie on the route to the hand (MEDW, ULNW) only.
function routeOf(root, nk) {
  if (nk === 'PPR') return ['R_' + root];
  if (nk === 'AX') return [root];
  if (LS.N[nk]) return LS.route(root, nk);
  const r = BP.route(root, nk);
  if (nk === 'MEDW') r.push('MEDF');
  if (nk === 'ULNW') r.push('ULNF');
  return r;
}

