// ===================== ALL CASES: joins the three lists and fills in defaults =====================
// You should not need to edit this file to add or change a case.

const CASES = [...ARM_CASES, ...LEG_CASES, ...BODY_CASES];
// A case with no `limb` is an upper limb case.
CASES.forEach(c => { c.limb = c.limb || 'arm'; });
// Full body (added 2026-11-30): motor neuron disease involves every limb, so these patients can be studied in the arms
// and the legs. The lumbosacral anterior horn loss (LUMB, which the arm view samples through one leg muscle) is applied
// to the L2-S2 motor roots, so the leg muscles show it; root lesions spare the SNAPs, as anterior horn loss does.
for (const c of CASES.filter(x => x.limb === 'body')) {
  for (const list of [c.lesions, c.left || []]) {
    const lumb = list.find(x => x.at === 'LUMB');
    if (lumb) for (const r of ['L2', 'L3', 'L4', 'L5', 'S1', 'S2']) list.push({ at: 'R_' + r, axon: lumb.axon, legRoot: true });
  }
}
// Defaults: a case with no `set` is in the classic (easy) set; an answer with no `side` is on the right
// (a normal study has no side).
CASES.forEach(c => { c.set = c.set || 'classic'; c.answer.side = c.answer.side || (c.answer.loc === 'normal' ? undefined : 'R'); });
