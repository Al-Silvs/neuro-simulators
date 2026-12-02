// ===================== MODEL: brachial plexus routes (do not edit unless changing the anatomy) =====================

// Brachial plexus model: every muscle and skin patch is reached by a route
// root -> trunk -> division -> cord -> nerve segments. A lesion on any segment
// of the route removes that root's contribution.
const BP = (() => {
  const TRUNK = { C5: 'UT', C6: 'UT', C7: 'MT', C8: 'LT', T1: 'LT' };
  // nerves: cord (or cordByRoot), extra segments beyond the cord, special origins
  const N = {
    DSC: { name: 'Dorsal scapular', pre: true, segs: ['DSC'] },
    LTN: { name: 'Long thoracic', pre: true, segs: ['LTN'] },
    SSN: { name: 'Suprascapular', ut: true, segs: ['SSN'] },
    LPN: { name: 'Lateral pectoral', cord: 'LC', segs: ['LPN'] },
    MPN: { name: 'Medial pectoral', cord: 'MC', segs: ['MPN'] },
    MCN: { name: 'Musculocutaneous', cord: 'LC', segs: ['MCN'] },
    SUB: { name: 'Subscapular', cord: 'PC', segs: ['SUB'] },
    TDN: { name: 'Thoracodorsal', cord: 'PC', segs: ['TDN'] },
    AXN: { name: 'Axillary', cord: 'PC', segs: ['AXN'] },
    RADP: { name: 'Radial (axilla)', cord: 'PC', segs: ['RAD1'] },
    RAD: { name: 'Radial', cord: 'PC', segs: ['RAD1', 'RAD2'] },
    PIN: { name: 'Posterior interosseous', cord: 'PC', segs: ['RAD1', 'RAD2', 'PIN'] },
    SRN: { name: 'Superficial radial', cord: 'PC', segs: ['RAD1', 'RAD2', 'SRN'] },
    MED: { name: 'Median', cordByRoot: { C6: 'LC', C7: 'LC', C8: 'MC', T1: 'MC' }, segs: ['MED1'] },
    AIN: { name: 'Anterior interosseous', cordByRoot: { C6: 'LC', C7: 'LC', C8: 'MC', T1: 'MC' }, segs: ['MED1', 'AIN'] },
    MEDW: { name: 'Median (hand)', cordByRoot: { C6: 'LC', C7: 'LC', C8: 'MC', T1: 'MC' }, segs: ['MED1', 'MEDW'] },
    ULN: { name: 'Ulnar', cord: 'MC', segs: ['ULN1'] },
    ULNW: { name: 'Ulnar (hand)', cord: 'MC', segs: ['ULN1', 'ULNW'] },
    MABC: { name: 'Medial antebrachial cutaneous', cord: 'MC', segs: ['MABC'] },
    MBC: { name: 'Medial brachial cutaneous', cord: 'MC', segs: ['MBC'] },
    ICB: { name: 'Intercostobrachial (T2)', nonPlexus: true },
    SCL: { name: 'Supraclavicular (C3–4)', nonPlexus: true }
  };
  function route(root, nk) {
    const n = N[nk];
    if (n.nonPlexus) return [];
    const r = ['R_' + root];
    if (n.pre) return r.concat(n.segs);
    const t = TRUNK[root];
    if (n.ut) return r.concat([t], n.segs);
    const cord = (n.cordByRoot && n.cordByRoot[root]) || n.cord;
    return r.concat([t, t + (cord === 'PC' ? 'p' : 'a'), cord], n.segs);
  }
  // [name, group, contributions [root, weight, nerve], action]
  const MUSCLES = [
    ['Rhomboids', 'Shoulder girdle', [['C5', 1, 'DSC']], 'Scapular retraction'],
    ['Serratus anterior', 'Shoulder girdle', [['C5', .3, 'LTN'], ['C6', .4, 'LTN'], ['C7', .3, 'LTN']], 'Scapular protraction'],
    ['Supraspinatus', 'Shoulder girdle', [['C5', .7, 'SSN'], ['C6', .3, 'SSN']], 'Shoulder abduction 0–15°'],
    ['Infraspinatus', 'Shoulder girdle', [['C5', .7, 'SSN'], ['C6', .3, 'SSN']], 'Shoulder external rotation'],
    ['Deltoid', 'Shoulder girdle', [['C5', .7, 'AXN'], ['C6', .3, 'AXN']], 'Shoulder abduction'],
    ['Subscapularis', 'Shoulder girdle', [['C5', .5, 'SUB'], ['C6', .5, 'SUB']], 'Shoulder internal rotation'],
    ['Latissimus dorsi', 'Shoulder girdle', [['C6', .3, 'TDN'], ['C7', .5, 'TDN'], ['C8', .2, 'TDN']], 'Shoulder adduction'],
    ['Pectoralis major, clavicular', 'Shoulder girdle', [['C5', .5, 'LPN'], ['C6', .5, 'LPN']], 'Shoulder flexion/adduction'],
    ['Pectoralis major, sternal', 'Shoulder girdle', [['C7', .4, 'LPN'], ['C8', .3, 'MPN'], ['T1', .3, 'MPN']], 'Shoulder adduction'],
    ['Biceps', 'Elbow', [['C5', .5, 'MCN'], ['C6', .5, 'MCN']], 'Elbow flexion, supination'],
    ['Brachialis', 'Elbow', [['C5', .5, 'MCN'], ['C6', .5, 'MCN']], 'Elbow flexion'],
    ['Triceps', 'Elbow', [['C6', .2, 'RADP'], ['C7', .6, 'RADP'], ['C8', .2, 'RADP']], 'Elbow extension'],
    ['Brachioradialis', 'Elbow', [['C5', .4, 'RAD'], ['C6', .6, 'RAD']], 'Elbow flexion (mid-prone)'],
    ['Supinator', 'Forearm and wrist', [['C5', .3, 'RAD'], ['C6', .7, 'RAD']], 'Supination (elbow extended)'],
    ['Pronator teres', 'Forearm and wrist', [['C6', .5, 'MED'], ['C7', .5, 'MED']], 'Pronation'],
    ['ECRL', 'Forearm and wrist', [['C6', .6, 'RAD'], ['C7', .4, 'RAD']], 'Wrist extension (radial)'],
    ['ECU', 'Forearm and wrist', [['C7', .6, 'PIN'], ['C8', .4, 'PIN']], 'Wrist extension (ulnar)'],
    ['FCR', 'Forearm and wrist', [['C6', .4, 'MED'], ['C7', .6, 'MED']], 'Wrist flexion (radial)'],
    ['FCU', 'Forearm and wrist', [['C8', .7, 'ULN'], ['T1', .3, 'ULN']], 'Wrist flexion (ulnar)'],
    ['EDC', 'Fingers', [['C7', .6, 'PIN'], ['C8', .4, 'PIN']], 'Finger extension (MCP)'],
    ['EIP', 'Fingers', [['C7', .4, 'PIN'], ['C8', .6, 'PIN']], 'Index extension'],
    ['EPL', 'Fingers', [['C7', .5, 'PIN'], ['C8', .5, 'PIN']], 'Thumb IP extension'],
    ['FDS', 'Fingers', [['C7', .3, 'MED'], ['C8', .5, 'MED'], ['T1', .2, 'MED']], 'PIP flexion'],
    ['FDP 2–3', 'Fingers', [['C7', .3, 'AIN'], ['C8', .7, 'AIN']], 'DIP flexion, index/middle'],
    ['FPL', 'Fingers', [['C7', .3, 'AIN'], ['C8', .7, 'AIN']], 'Thumb IP flexion'],
    ['Pronator quadratus', 'Fingers', [['C7', .3, 'AIN'], ['C8', .7, 'AIN']], 'Pronation (elbow flexed)'],
    ['FDP 4–5', 'Fingers', [['C8', .8, 'ULN'], ['T1', .2, 'ULN']], 'DIP flexion, ring/little'],
    ['APB', 'Hand intrinsics', [['C8', .4, 'MEDW'], ['T1', .6, 'MEDW']], 'Thumb abduction'],
    ['Opponens pollicis', 'Hand intrinsics', [['C8', .4, 'MEDW'], ['T1', .6, 'MEDW']], 'Thumb opposition'],
    ['First dorsal interosseous', 'Hand intrinsics', [['C8', .4, 'ULNW'], ['T1', .6, 'ULNW']], 'Index abduction'],
    ['ADM', 'Hand intrinsics', [['C8', .4, 'ULNW'], ['T1', .6, 'ULNW']], 'Little finger abduction'],
    ['Adductor pollicis', 'Hand intrinsics', [['C8', .4, 'ULNW'], ['T1', .6, 'ULNW']], 'Thumb adduction (Froment)']
  ].map(([name, group, contrib, action]) => ({ name, group, contrib, action }));

  const REFLEXES = [
    { name: 'Biceps', roots: ['C5', 'C6'], nerve: 'MCN', label: 'C5–6' },
    { name: 'Brachioradialis', roots: ['C5', 'C6'], nerve: 'RAD', label: 'C5–6' },
    { name: 'Triceps', roots: ['C7'], nerve: 'RADP', label: 'C7' },
    { name: 'Finger flexors', roots: ['C8'], nerve: 'MED', label: 'C8' }
  ];
  const SNAPS = [
    { name: 'Lateral antebrachial cutaneous', root: 'C6', nerve: 'MCN' },
    { name: 'Median (digit 2)', root: 'C6', nerve: 'MEDW' },
    { name: 'Superficial radial', root: 'C6', nerve: 'SRN' },
    { name: 'Ulnar (digit 5)', root: 'C8', nerve: 'ULNW' },
    { name: 'Dorsal ulnar cutaneous', root: 'C8', nerve: 'ULN' },
    { name: 'Medial antebrachial cutaneous', root: 'T1', nerve: 'MABC' }
  ];

  // les: { segId: true }, sev 0..1
  function intact(les, sev, root, nk, postOnly) {
    let f = 1;
    for (const s of route(root, nk)) if (les[s] && !(postOnly && s.startsWith('R_'))) f *= 1 - sev;
    return f;
  }
  function strength(les, sev, m) { let f = 0; for (const [r, w, n] of m.contrib) f += w * intact(les, sev, r, n); return f; }
  function mrc(f) { return f >= 0.95 ? 5 : f >= 0.7 ? 4 : f >= 0.45 ? 3 : f >= 0.2 ? 2 : f >= 0.05 ? 1 : 0; }
  function reflex(les, sev, r) { let f = 0; for (const x of r.roots) f += intact(les, sev, x, r.nerve) / r.roots.length; return f; }
  function snap(les, sev, s) { return intact(les, sev, s.root, s.nerve, true); } // root lesions are preganglionic

  // ---- skin map. Arm drawn hanging in anatomical position; y in drawing units
  // (shoulder top 24, elbow 330, wrist 570, finger bases 662). t runs across the
  // limb from 0 (radial/lateral) to 1 (ulnar/medial). digit 1..5 for thumb/fingers,
  // frac = distance along the finger 0 base..1 tip, radial = point is on the radial half.
  const Y_CAP = 62, Y_ELB = 330, Y_WR = 570;
  function skin(surf, y, t, digit, frac, radial) {
    if (digit === 1) return surf === 'ant' ? ['C6', 'MEDW'] : ['C6', 'SRN'];
    if (digit) {
      const uln = digit === 5 || (digit === 4 && !radial);
      const root = digit <= 2 ? 'C6' : digit === 3 ? 'C7' : 'C8';
      if (surf === 'ant') return [root, uln ? 'ULNW' : 'MEDW'];
      if (uln) return ['C8', 'ULN'];
      if (frac > 0.5) return [root, 'MEDW'];
      return [root, 'SRN'];
    }
    if (y < Y_CAP) return ['C4', 'SCL'];
    if (y < Y_ELB) { // upper arm
      if (t < 0.5) return ['C5', y < 230 ? 'AXN' : 'RAD'];
      if (surf === 'post' && t < 0.75) return [y < 200 ? 'T2' : 'T1', y < 200 ? 'ICB' : 'RADP'];
      return y < 200 ? ['T2', 'ICB'] : ['T1', 'MBC'];
    }
    if (y < Y_WR) { // forearm
      if (surf === 'post') {
        if (t < 0.3) return ['C6', 'MCN'];
        if (t < 0.7) return ['C7', 'RAD'];
      } else if (t < 0.5) return ['C6', 'MCN'];
      return [y < 450 ? 'T1' : 'C8', 'MABC'];
    }
    // palm / dorsum of hand
    if (surf === 'ant') return t < 0.33 ? ['C6', 'MED'] : t < 0.6 ? ['C7', 'MED'] : ['C8', 'ULN'];
    return t < 0.33 ? ['C6', 'SRN'] : t < 0.55 ? ['C7', 'SRN'] : ['C8', 'ULN'];
  }
  function skinIntact(les, sev, root, nk) {
    if (N[nk].nonPlexus) return 1;
    return intact(les, sev, root, nk);
  }
  return { N, route, MUSCLES, REFLEXES, SNAPS, intact, strength, mrc, reflex, snap, skin, skinIntact };
})();
