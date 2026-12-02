// ===================== FULL BODY CASES (the "Full body" tab) =====================
// One object per patient, in menu order. See EDITING.md for every field.

// Generalised neuropathies (lesion DIFF), sensory neuronopathy (DRG) and myopathies (case-level myo) studied in the
// arms and the legs. Values are modelling choices meant to reproduce the textbook electrodiagnostic pattern of each
// disease [P&S]; they are not measurements.
const scaleW = (w, k) => Object.fromEntries(Object.entries(w).map(([n, v]) => [n, +(v * k).toFixed(3)]));
const PROX_W = {
  Deltoid: .3, Supraspinatus: .28, Infraspinatus: .28, Biceps: .27, Brachialis: .25, Triceps: .2, 'Pectoralis major, clavicular': .22, 'Pectoralis major, sternal': .2,
  'Serratus anterior': .2, Rhomboids: .2, 'Latissimus dorsi': .2, Subscapularis: .22, Brachioradialis: .12, 'Pronator teres': .08, ECRL: .06, FCR: .06,
  'Cervical paraspinals, C5–6': .3, 'Cervical paraspinals, C7–T1': .3, 'Thoracic paraspinals': .32, 'Genioglossus (tongue)': .05,
  Iliopsoas: .34, 'Adductor longus': .3, 'Vastus lateralis': .28, 'Vastus medialis': .28, 'Gluteus medius': .3, 'Tensor fasciae latae': .26, 'Gluteus maximus': .28,
  'Biceps femoris, long head': .18, Semitendinosus: .18, 'Biceps femoris, short head': .15, 'Lumbar paraspinals, L3–4': .3, 'Lumbar paraspinals, L5–S1': .3,
  'Tibialis anterior': .08, 'Medial gastrocnemius': .08, 'Peroneus longus': .05, 'Tibialis posterior': .05
};
const AIDP_SNAP = { medS: .65, ulnS: .6, radS: .2, labc: .3, mabc: .35, duc: .45, medP: .6, ulnP: .55, sur: 0, spS: .1 };
const BODY_CASES = [
  // ---------------- motor neuron disease (moved here from the arm list; studied in arms and legs) ----------------
  {
    id: 'als', limb: 'body', title: 'Progressive hand weakness and twitching', who: '63-year-old man', weeks: 44, ongoing: true,
    from: 'Neurology clinic', q: 'Progressive hand weakness with twitching. Please assess.',
    hx: 'Ten months of progressive weakness and wasting of the right hand, now spreading up the arm. Cramps, and twitching in both arms and the chest. No numbness or pain. The left hand has recently started to feel weak.',
    exam: 'Wasting of the right first dorsal interosseous and thenar eminence. Right-sided strength: shoulder abduction 4+, elbow flexion 4+, elbow extension 4+, wrist flexion 4, wrist extension 4, finger flexion 4, finger abduction 3. Left-sided strength: finger abduction 4+, all other movements 5. Fasciculations in both arms and the chest wall. Brisk arm reflexes (triceps 3+) and a right Hoffmann sign. Tongue looks normal. Sensation normal.',
    lesions: [{ at: 'R_C5', axon: 0.35 }, { at: 'R_C6', axon: 0.4 }, { at: 'R_C7', axon: 0.5 }, { at: 'R_C8', axon: 0.75 }, { at: 'R_T1', axon: 0.75 }, { at: 'THOR', axon: 0.4 }, { at: 'BULB', axon: 0.3 }, { at: 'LUMB', axon: 0.35 }],
    left: [{ at: 'R_C5', axon: 0.2 }, { at: 'R_C6', axon: 0.2 }, { at: 'R_C7', axon: 0.25 }, { at: 'R_C8', axon: 0.4 }, { at: 'R_T1', axon: 0.4 }, { at: 'THOR', axon: 0.4 }, { at: 'BULB', axon: 0.3 }, { at: 'LUMB', axon: 0.35 }],
    dx: 'Motor neuron disease (amyotrophic lateral sclerosis), upper limb onset.',
    answer: { loc: 'mnd', path: ['axonal'], side: 'both' },
    teach: [
      'Sensory studies are normal while motor amplitudes are low: pure motor axon loss, at the anterior horn cell or motor root.',
      'Fibrillations and positive sharp waves, fasciculations and reinnervated motor units (large, long, unstable, with reduced recruitment) across many roots and nerves on both sides, in the thoracic paraspinals, the tongue and the leg.',
      'Thoracic paraspinals are rarely denervated by spondylosis, so changes there argue against a cervical radiculomyelopathy. Lower motor neuron changes in two or more body regions (bulbar, cervical, thoracic, lumbosacral) support ALS when the course is progressive and mimics are excluded.',
      'No conduction block on the motor studies, which argues against multifocal motor neuropathy, the main treatable mimic.',
      'Real ALS often shows a split hand (APB and FDI weaker than ADM). Every hand muscle has the same root weights in this model, so it cannot show that.'
    ],
    key: [['Motor and sensory studies in two nerves', ['ncs:medM', 'ncs:ulnM']], ['A sensory study', ['ncs:medS', 'ncs:ulnS', 'ncs:radS']], ['Needle several C5–T1 muscles on different nerves', ['emg:First dorsal interosseous', 'emg:APB', 'emg:Biceps', 'emg:Deltoid', 'emg:Triceps', 'emg:EDC']], ['Thoracic paraspinals', ['emg:Thoracic paraspinals']], ['Another region: tongue or leg', ['emg:Genioglossus (tongue)', 'emg:Tibialis anterior']], ['The other arm', ['side:L']]],
    pattern: 'Normal SNAPs with low motor amplitudes, plus fibrillations, fasciculations and reinnervation in several body regions (cervical, thoracic, bulbar, lumbosacral) and no conduction block: motor neuron disease.',
    wrong: {
      c7: 'A radiculopathy involves one or two roots in one region and usually causes sensory symptoms. Here denervation spans several cervical roots, the thoracic paraspinals, the tongue and the leg, on both sides, with no sensory loss.',
      c8: 'A radiculopathy involves one or two roots in one region and usually causes sensory symptoms. Here denervation spans several cervical roots, the thoracic paraspinals, the tongue and the leg, on both sides, with no sensory loss.',
      mmn: 'Multifocal motor neuropathy shows conduction block on the motor studies and causes no upper motor neuron signs. Here there is no block, the reflexes are brisk with a Hoffmann sign, and the denervation reaches the thoracic paraspinals, tongue and leg.',
      pn: 'A polyneuropathy is usually sensory and length-dependent. Here the SNAPs and sensation are normal and the denervation is widespread in several regions.',
      na: 'Neuralgic amyotrophy has a painful, abrupt onset and a monophasic course within one limb girdle. Here the course is slow and progressive, with fasciculations, brisk reflexes and spread to the other arm, chest and tongue.',
      sbma: 'Kennedy disease (spinal and bulbar muscular atrophy) also loses sensory neurons, so the SNAPs are low in the arms and legs. Here the SNAPs are normal, and Kennedy disease causes no upper motor neuron signs such as the brisk reflexes and Hoffmann sign here.'
    }
  },
  {
    id: 'als-flail', limb: 'body', set: 'variant', title: 'Both arms hanging weak', who: '64-year-old man', weeks: 60, ongoing: true,
    from: 'Neurology clinic', q: 'Weakness of both shoulders. Please assess.',
    hx: 'Fourteen months of slowly progressive weakness of both shoulders, worse on the right, so that he can no longer lift his arms to shave. Twitching in the upper arms. No numbness or pain, no trouble swallowing or breathing. His legs feel normal.',
    exam: 'Wasting of the shoulder girdles and upper arms on both sides, more on the right. Right-sided strength: shoulder abduction 2, elbow flexion 3, elbow extension 4, wrist extension 4+, finger flexion 4+, finger abduction 4+. Left: shoulder abduction 3, elbow flexion 4, other movements 5. Fasciculations in both deltoids and biceps. Arm reflexes reduced; knee reflexes brisk with flexor plantar responses. Tongue normal. Sensation normal.',
    lesions: [{ at: 'R_C5', axon: 0.75 }, { at: 'R_C6', axon: 0.75 }, { at: 'R_C7', axon: 0.5 }, { at: 'R_C8', axon: 0.3 }, { at: 'R_T1', axon: 0.3 }, { at: 'THOR', axon: 0.35 }, { at: 'BULB', axon: 0.15 }, { at: 'LUMB', axon: 0.25 }],
    left: [{ at: 'R_C5', axon: 0.55 }, { at: 'R_C6', axon: 0.55 }, { at: 'R_C7', axon: 0.3 }, { at: 'R_C8', axon: 0.2 }, { at: 'R_T1', axon: 0.2 }, { at: 'THOR', axon: 0.35 }, { at: 'BULB', axon: 0.15 }, { at: 'LUMB', axon: 0.25 }],
    dx: 'Motor neuron disease, flail arm (brachial amyotrophic diplegia) presentation.',
    answer: { loc: 'mnd', path: ['axonal'], side: 'both' },
    teach: [
      'Sensory studies are normal while motor responses from proximal muscles are low on both sides: pure motor axon loss.',
      'Active and chronic denervation with fasciculations across C5–T1 muscles of both arms, worst proximally, and also in the thoracic paraspinals and the leg: more than one body region.',
      'The flail arm presentation keeps the weakness in the arms, proximal more than distal, for a long time; it is commoner in men and progresses more slowly than typical ALS.',
      'Bilateral proximal arm weakness without sensory loss also raises MMN (look for block), bilateral C5–6 radiculopathy (the thoracic paraspinals and leg separate it) and neuralgic amyotrophy (painful, patchy, not progressive).'
    ],
    key: [['Motor and sensory studies', ['ncs:medM', 'ncs:ulnM', 'ncs:medS', 'ncs:ulnS', 'ncs:radS']], ['Axillary or musculocutaneous motor', ['ncs:axnM', 'ncs:mcnM']], ['Needle deltoid or biceps', ['emg:Deltoid', 'emg:Biceps']], ['Needle a hand muscle', ['emg:First dorsal interosseous', 'emg:APB']], ['Thoracic paraspinals', ['emg:Thoracic paraspinals']], ['Another region: tongue or leg', ['emg:Genioglossus (tongue)', 'emg:Tibialis anterior']], ['The left arm', ['side:L']]],
    pattern: 'Normal SNAPs, low proximal motor responses on both sides, and active plus chronic denervation with fasciculations in more than one region: motor neuron disease, flail arm presentation.',
    wrong: {
      sbma: 'Kennedy disease (spinal and bulbar muscular atrophy) also loses sensory neurons, so the SNAPs are low in the arms and legs. Here the SNAPs are normal, and Kennedy disease causes no upper motor neuron signs.',
      c5: 'Radiculopathy causes pain and sensory symptoms and stays within one or two roots. Here both arms, the thoracic paraspinals and the leg are involved, painlessly and progressively.',
      c6: 'Radiculopathy causes pain and sensory symptoms and stays within one or two roots. Here both arms, the thoracic paraspinals and the leg are involved, painlessly and progressively.',
      mmn: 'Multifocal motor neuropathy gives motor conduction block and is usually distal and asymmetric. Here there is no block, the weakness is proximal and the knee reflexes are brisk.',
      na: 'Neuralgic amyotrophy starts with severe pain and does not progress over a year. Here the onset was painless and the course progressive.',
      ut: 'An upper trunk lesion lowers the C6 SNAPs and affects one side. Here the SNAPs are normal and both sides are involved.'
    }
  },
  {
    id: 'als-cts', limb: 'body', set: 'double', title: 'Referred for carpal tunnel, both hands weak', who: '66-year-old man', weeks: 60, ongoing: true,
    from: 'Family physician', q: 'Bilateral carpal tunnel syndrome, worse on the right. Please confirm before surgical referral.',
    hx: 'Over a year both hands have become weak and thin, the right more. He mentions cramps in the arms and calves. He has had numb fingertips at night in the right hand for years.',
    exam: 'Wasting of the thenar eminences and first dorsal interossei on both sides. Right-sided strength: shoulder abduction 4+, elbow flexion 5, elbow extension 4+, wrist extension 4+, finger flexion 4, finger abduction 3, thumb abduction 3. Left: finger abduction 4, thumb abduction 4, other movements 5. Fasciculations in the forearms at rest. Arm reflexes brisk. Reduced pinprick on the tips of digits 1–3 on the right only. Tinel sign positive at the right wrist.',
    lesions: [{ at: 'R_C5', axon: 0.3 }, { at: 'R_C6', axon: 0.3 }, { at: 'R_C7', axon: 0.45 }, { at: 'R_C8', axon: 0.65 }, { at: 'R_T1', axon: 0.65 }, { at: 'THOR', axon: 0.35 }, { at: 'BULB', axon: 0.2 }, { at: 'LUMB', axon: 0.3 }, { at: 'MEDW', axon: 0.1, dem: 0.6, focal: 35, spread: 0.25 }],
    left: [{ at: 'R_C5', axon: 0.15 }, { at: 'R_C6', axon: 0.15 }, { at: 'R_C7', axon: 0.25 }, { at: 'R_C8', axon: 0.45 }, { at: 'R_T1', axon: 0.45 }, { at: 'THOR', axon: 0.35 }, { at: 'BULB', axon: 0.2 }, { at: 'LUMB', axon: 0.3 }],
    dx: 'Two diagnoses: motor neuron disease, and an incidental right carpal tunnel syndrome.',
    answer: { loc: 'mnd', path: ['axonal'], side: 'both' },
    answer2: { loc: 'med-wrist', path: ['demy', 'both'], side: 'R' },
    teach: [
      'The right median distal latencies are prolonged with focal slowing at the wrist: carpal tunnel syndrome, which explains the numb fingertips.',
      'Carpal tunnel syndrome cannot explain wasting of FDI (ulnar), weakness on the left without median slowing, fasciculations, or denervation in the thoracic paraspinals, tongue or leg.',
      'Low motor amplitudes with normal ulnar and superficial radial SNAPs, and active and chronic denervation in several regions on both sides: motor neuron disease.',
      'A common trap: an abnormal median study explains part of the picture and the study stops there. Ask whether the lesion you have found explains all of the weakness.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['An ulnar study', ['ncs:ulnM', 'ncs:ulnS']], ['Needle FDI', ['emg:First dorsal interosseous']], ['Needle a proximal arm muscle', ['emg:Deltoid', 'emg:Biceps', 'emg:Triceps']], ['Thoracic paraspinals', ['emg:Thoracic paraspinals']], ['Another region: tongue or leg', ['emg:Genioglossus (tongue)', 'emg:Tibialis anterior']], ['The left arm', ['side:L']]],
    miss: {
      mnd: 'FDI, the proximal arm muscles, the thoracic paraspinals and the tongue or leg show fibrillations and fasciculations on both sides, with normal ulnar and radial SNAPs. Carpal tunnel syndrome explains none of that.',
      'med-wrist': 'The right median distal latencies and median sensory latency are prolonged with focal slowing at the wrist. Motor neuron disease does not slow sensory conduction.'
    },
    pattern: 'Focal median slowing at the wrist, plus widespread active and chronic denervation with fasciculations and normal ulnar and radial SNAPs: carpal tunnel syndrome and motor neuron disease.',
    wrong: {
      sbma: 'Kennedy disease (spinal and bulbar muscular atrophy) also loses sensory neurons, so the SNAPs are low in the arms and legs. Here the SNAPs are normal, and Kennedy disease causes no upper motor neuron signs.',
      pn: 'A polyneuropathy would lower the SNAPs. Here the ulnar and superficial radial SNAPs are normal.',
      mmn: 'Multifocal motor neuropathy gives conduction block outside entrapment sites. Here there is none, and the reflexes are brisk.',
      c8: 'A radiculopathy stays within one or two roots on one side. Here both arms, the thoracic paraspinals and other regions are involved.'
    }
  },
  // ---------------- easy ----------------
  {
    id: 'imnm', limb: 'body', set: 'classic', title: 'Weak thighs and shoulders on a statin', who: '58-year-old man', weeks: 12,
    from: 'Rheumatology', q: 'Proximal weakness, CK 9,400, on a statin. Please assess for myopathy.',
    hx: 'Three months of steadily worsening trouble climbing stairs, rising from a chair and lifting boxes onto shelves. His thighs and upper arms ache. He has taken atorvastatin for five years. No numbness, double vision or trouble swallowing. CK 9,400 U/L.',
    exam: 'Mild wasting of the thighs. Strength (both sides): neck flexion 4, shoulder abduction 4−, elbow flexion 4, elbow extension 4+, finger abduction 5, hip flexion 3+, hip abduction 4, knee extension 4, ankle dorsiflexion 5, ankle plantar flexion 5. Reflexes normal. Sensation normal.',
    lesions: [], myo: { def: .03, w: PROX_W, irr: true },
    dx: 'Necrotising myopathy, as in statin-associated immune-mediated necrotising myopathy (anti-HMGCR): a proximal, irritable myopathy.',
    answer: { loc: 'myo', side: 'both', dx: 'imnm', spont: ['fib'] },
    teach: [
      'Motor and sensory conduction studies are normal. CMAPs are recorded from distal muscles, which a proximal myopathy spares.',
      'In proximal muscles (deltoid, iliopsoas, the vasti, the paraspinals) the motor units are short, small and polyphasic, and many fire at low effort (early recruitment), with a full interference pattern.',
      'Fibrillations and positive sharp waves mean necrotic or inflamed muscle fibres: an irritable myopathy (inflammatory and necrotising myopathies, some toxic myopathies and dystrophies).',
      'The paraspinals are often the most irritable muscles. To choose a biopsy site, pick an affected muscle on the side not needled.',
      'Statin-associated anti-HMGCR myopathy keeps progressing after the statin is stopped and needs immunotherapy.'
    ],
    key: [['Motor studies in an arm and a leg', ['ncs:medM', 'ncs:ulnM', 'ncs:perM', 'ncs:tibM']], ['A sensory study', ['ncs:medS', 'ncs:ulnS', 'ncs:sur', 'ncs:spS']], ['Needle a proximal arm muscle', ['emg:Deltoid', 'emg:Biceps', 'emg:Infraspinatus', 'emg:Supraspinatus']], ['Needle a proximal leg muscle', ['emg:Iliopsoas', 'emg:Vastus lateralis', 'emg:Vastus medialis', 'emg:Gluteus medius']], ['Paraspinals', ['emg:Thoracic paraspinals', 'emg:Lumbar paraspinals, L3–4', 'emg:Lumbar paraspinals, L5–S1', 'emg:Cervical paraspinals, C5–6']], ['A distal muscle for comparison', ['emg:First dorsal interosseous', 'emg:APB', 'emg:Tibialis anterior', 'emg:EDB']]],
    pattern: 'Normal conduction studies, short small polyphasic units with early recruitment in proximal muscles and paraspinals, and fibrillations: an irritable proximal myopathy.',
    wrong: {
      mnd: 'Motor neuron disease gives large, long units with reduced recruitment, and fasciculations. Here the units are small and short and recruit early.',
      cidp: 'CIDP slows conduction, prolongs F waves and lowers the SNAPs. Here the conduction studies are normal.',
      gbs: 'Guillain–Barré syndrome reaches its worst within 4 weeks and slows or blocks conduction or lowers the CMAPs. Here the studies are normal and the units are myopathic.',
      pn: 'A polyneuropathy is distal and lowers the SNAPs. Here the weakness is proximal and the SNAPs are normal.',
      normal: 'The study is not normal: proximal muscles show fibrillations and short, small, early-recruiting units.'
    }
  },
  {
    id: 'aidp', limb: 'body', set: 'classic', title: 'Tingling feet, then legs giving way', who: '34-year-old woman', weeks: 1.5, days: 10,
    from: 'Emergency department', q: 'Ascending weakness and areflexia over 10 days. ?GBS.',
    hx: 'Ten days ago, two weeks after a chest cold, her feet and hands began to tingle. Since then her legs have become weak, and today she could not climb the stairs at home. Aching low back pain. Her breathing feels normal and her bladder works normally.',
    exam: 'Mild weakness of both sides of the face. Strength (both sides): shoulder abduction 4, elbow flexion 4, elbow extension 4, finger abduction 4, hip flexion 3, knee extension 4−, ankle dorsiflexion 4−, ankle plantar flexion 4. All reflexes absent. Vibration mildly reduced at the toes; pinprick normal. Forced vital capacity 2.6 L.',
    lesions: [{ at: 'DIFF', axon: .1, dem: .5, spread: .4, dl: .7, prox: .6, rblock: .85, nblock: .5, block: { 'medM.f': .35, 'ulnM.f': .3, 'perM.f': .4, 'tibM.f': .45 }, snap: AIDP_SNAP, sdemBy: { medS: .25, ulnS: .25, medP: .25, ulnP: .25 } }],
    left: [{ at: 'DIFF', axon: .1, dem: .5, spread: .4, dl: .7, prox: .6, rblock: .85, nblock: .5, block: { 'medM.f': .25, 'ulnM.f': .4, 'perM.f': .3, 'tibM.f': .35 }, snap: AIDP_SNAP, sdemBy: { medS: .25, ulnS: .25, medP: .25, ulnP: .25 } }],
    dx: 'Guillain–Barré syndrome, acute inflammatory demyelinating polyradiculoneuropathy (AIDP).',
    answer: { loc: 'gbs', side: 'both', sub: 'aidp' },
    teach: [
      'Prolonged distal motor latencies, slowed velocities, prolonged or absent F waves, and partial conduction block (the CMAP falls between the distal and proximal sites) in several nerves: acquired demyelination.',
      'Sural sparing: the median and ulnar SNAPs are low while the sural SNAP is normal. That is the reverse of a length-dependent polyneuropathy and is typical of AIDP.',
      'F waves are often the first abnormality because the roots are affected early.',
      'At 10 days needle EMG shows normal-looking units in a reduced interference pattern (blocked axons cannot fire the muscle) and no fibrillations. If axons are lost, fibrillations appear after 2–3 weeks.',
      'The studies can be normal in the first days. Repeat them after 1–2 weeks if the clinical picture fits.'
    ],
    key: [['Median and ulnar motor with F waves', ['ncs:medM', 'ncs:ulnM']], ['Peroneal or tibial motor', ['ncs:perM', 'ncs:tibM']], ['Median or ulnar SNAP', ['ncs:medS', 'ncs:ulnS']], ['Sural SNAP', ['ncs:sur']], ['Needle a weak muscle', ['emg:Tibialis anterior', 'emg:Vastus lateralis', 'emg:Iliopsoas', 'emg:Deltoid', 'emg:First dorsal interosseous']]],
    pattern: 'Slowing, prolonged distal and F latencies, partial block and dispersion in several nerves, and low arm SNAPs with a normal sural SNAP, within weeks of onset: AIDP.',
    wrong: {
      cidp: 'CIDP looks the same on the studies but progresses for more than 8 weeks. Here the weakness came on over 10 days.',
      pn: 'A length-dependent polyneuropathy lowers the sural SNAP first and does not block conduction. Here the sural SNAP is normal, the arm SNAPs are low and there is block and slowing.',
      cmt: 'A hereditary neuropathy slows conduction evenly, without block or dispersion, and develops over years. Here the slowing is patchy with block, after an acute onset.',
      mnd: 'Motor neuron disease spares the SNAPs and does not slow or block conduction. Here both are abnormal.',
      myo: 'A myopathy leaves the conduction studies normal. Here they show slowing and block.',
      gangl: 'A sensory neuronopathy spares motor fibres. Here motor conduction is slowed and blocked.'
    }
  },
  {
    id: 'cidp', limb: 'body', set: 'classic', title: 'Weak and numb for most of a year', who: '52-year-old man', weeks: 40, ongoing: true, noFasc: true, span: 40,
    from: 'Neurology clinic', q: 'Progressive weakness and numbness for 9 months. Please assess.',
    hx: 'Nine months of slowly worsening weakness: trouble climbing stairs, rising from low chairs and opening jars. His feet and hands are numb and he is unsteady in the dark. No pain. He does not have diabetes.',
    exam: 'Strength (both sides): shoulder abduction 4, elbow flexion 4+, finger abduction 4, hip flexion 4−, knee extension 4, ankle dorsiflexion 4−, ankle plantar flexion 4+. All reflexes absent. Vibration reduced to the knees and wrists; joint position reduced at the toes. Romberg sign positive.',
    lesions: [{ at: 'DIFF', axon: .35, axLen: .6, dem: .55, spread: .5, dl: .62, prox: .55, rblock: .4, nblock: .15, block: { 'ulnM.f': .4, 'medM.f': .25, 'perM.f': .45 }, sens: .7, snap: { sur: .75, spS: .75 }, sdem: .3 }],
    left: [{ at: 'DIFF', axon: .35, axLen: .6, dem: .55, spread: .5, dl: .62, prox: .55, rblock: .4, nblock: .15, block: { 'medM.f': .4, 'tibM.f': .35 }, sens: .7, snap: { sur: .75, spS: .75 }, sdem: .3 }],
    dx: 'Chronic inflammatory demyelinating polyradiculoneuropathy (CIDP), typical form.',
    answer: { loc: 'cidp', side: 'both', sub: 'typical' },
    teach: [
      'Motor velocities around 30 m/s (below 70% of the lower limit), distal latencies more than 50% above the upper limit, prolonged F waves, and partial conduction block and dispersion. The EAN/PNS 2021 criteria ask for such changes in at least two nerves.',
      'The SNAPs are low or absent, including the sural.',
      'Symmetric weakness of proximal as well as distal muscles, with areflexia, progressing for more than 8 weeks: typical CIDP. A length-dependent polyneuropathy would leave the hips and shoulders strong.',
      'Needle EMG: reduced recruitment, with fibrillations and reinnervated units mainly in distal muscles from secondary axon loss.',
      'Look for a paraprotein (IgM with anti-MAG antibodies, or a lambda paraprotein suggesting POEMS), diabetes and other mimics before calling it CIDP.'
    ],
    key: [['Median and ulnar motor with F waves', ['ncs:medM', 'ncs:ulnM']], ['Peroneal or tibial motor', ['ncs:perM', 'ncs:tibM']], ['An arm SNAP', ['ncs:medS', 'ncs:ulnS', 'ncs:radS']], ['A leg SNAP', ['ncs:sur', 'ncs:spS']], ['Needle a proximal muscle', ['emg:Vastus lateralis', 'emg:Iliopsoas', 'emg:Deltoid', 'emg:Biceps']], ['Needle a distal muscle', ['emg:Tibialis anterior', 'emg:EDB', 'emg:First dorsal interosseous', 'emg:APB']]],
    pattern: 'Demyelinating slowing with block, dispersion and prolonged F waves in several nerves, low SNAPs, and symmetric proximal and distal weakness for more than 8 weeks: typical CIDP.',
    wrong: {
      gbs: 'Guillain–Barré syndrome reaches its worst within 4 weeks. Here the weakness has progressed for 9 months.',
      pn: 'A length-dependent axonal polyneuropathy keeps velocities near normal and spares proximal strength. Here velocities are about 30 m/s with block, and the hips and shoulders are weak.',
      cmt: 'A hereditary neuropathy slows conduction evenly, without block or dispersion, and starts in childhood. Here the slowing is patchy with block and the illness began 9 months ago.',
      mmn: 'Multifocal motor neuropathy is motor only and asymmetric. Here the SNAPs are low and the weakness is symmetric.',
      myo: 'A myopathy leaves the conduction studies normal. Here they are markedly slow.'
    }
  },
  // ---------------- moderate ----------------
  {
    id: 'aman', limb: 'body', set: 'variant', title: 'Weak all over after food poisoning', who: '27-year-old man', weeks: 3,
    from: 'Intensive care', q: 'Acute flaccid weakness after gastroenteritis. Please assess.',
    hx: 'A week after a bout of bloody diarrhoea, his legs and then his arms became weak over four days. The weakness peaked on day 5 and has not improved since. No numbness or tingling.',
    exam: 'Strength (both sides): neck flexion 4, shoulder abduction 3, elbow flexion 3, finger abduction 2, hip flexion 3, knee extension 3, ankle dorsiflexion 2, ankle plantar flexion 3. Reflexes absent in the legs and reduced in the arms. Sensation normal to all modalities.',
    lesions: [{ at: 'DIFF', axon: .7, axLen: .4, rblock: .2, nblock: .1 }], left: [{ at: 'DIFF', axon: .7, axLen: .4, rblock: .2, nblock: .1 }],
    dx: 'Guillain–Barré syndrome, acute motor axonal neuropathy (AMAN), as after Campylobacter jejuni infection.',
    answer: { loc: 'gbs', side: 'both', sub: 'aman' },
    teach: [
      'Low CMAPs in every nerve with normal distal latencies and velocities, and normal SNAPs: motor axon loss, without demyelination.',
      'Fibrillations at 3 weeks in weak muscles mean the axons have degenerated; recovery will be slow.',
      'In some patients with AMAN the antibodies (anti-GM1, anti-GD1a) block conduction at the nodes without cutting the axon. A repeat study then shows the CMAPs recovering quickly without the slowing of remyelination. This model does not show that.',
      'Motor neuron disease also gives low CMAPs with normal SNAPs, but it develops over months with fasciculations and reinnervated units. Here the onset was over days.'
    ],
    key: [['Motor studies in an arm and a leg', ['ncs:medM', 'ncs:ulnM', 'ncs:perM', 'ncs:tibM']], ['Sensory studies', ['ncs:medS', 'ncs:ulnS', 'ncs:sur', 'ncs:spS']], ['Needle a weak muscle', ['emg:Tibialis anterior', 'emg:First dorsal interosseous', 'emg:Deltoid', 'emg:Vastus lateralis']]],
    pattern: 'Low CMAPs with normal latencies, velocities and SNAPs, and fibrillations after 2–3 weeks, following an acute illness: AMAN.',
    wrong: {
      mnd: 'Motor neuron disease develops over months, with fasciculations and large reinnervated units. Here the weakness came on in four days and the units are normal in shape.',
      myo: 'A myopathy gives small, short units that recruit early. Here the units are normal in shape but few (reduced recruitment) and the CMAPs are low.',
      cidp: 'CIDP is demyelinating and chronic. Here the latencies and velocities are normal and the onset was acute.',
      pn: 'A polyneuropathy lowers the SNAPs first. Here the SNAPs are normal.',
      gangl: 'A sensory neuronopathy affects the SNAPs only. Here the SNAPs are normal and the CMAPs are low.'
    }
  },
  {
    id: 'mfs', limb: 'body', set: 'variant', title: 'Double vision and unsteady walking', who: '45-year-old woman', weeks: 1, days: 6,
    from: 'Ophthalmology', q: 'Acute bilateral ophthalmoplegia and unsteady gait. ?Neuromuscular cause.',
    hx: 'Six days ago, a week after a sore throat, she developed double vision, and since then she cannot walk straight. Her fingers feel slightly numb. She has no weakness of the arms or legs.',
    exam: 'Ptosis and limited eye movements in all directions on both sides. Strength 5 throughout the limbs. All reflexes absent. Vibration and joint position mildly reduced in the fingers and toes; pinprick normal. Marked gait and limb ataxia; Romberg sign positive.',
    lesions: [{ at: 'DIFF', sens: .5, snap: { sur: .35, spS: .35 } }], left: [{ at: 'DIFF', sens: .5, snap: { sur: .35, spS: .35 } }],
    dx: 'Miller Fisher syndrome (anti-GQ1b antibodies), part of the Guillain–Barré spectrum.',
    answer: { loc: 'gbs', side: 'both', sub: 'mfs' },
    teach: [
      'Motor studies and needle EMG are normal. The SNAPs are reduced in the arms as much as or more than in the legs: not length-dependent.',
      'The diagnosis is clinical (ophthalmoplegia, ataxia and areflexia), supported by anti-GQ1b antibodies. Nerve conduction studies are often near normal; low SNAPs recover over weeks without slowing.',
      'Eye movements and the facial nerve are not tested in this model. Facial CMAPs and blink reflexes can be abnormal.',
      'Miller Fisher syndrome can overlap with limb weakness (GBS) or with drowsiness and upper motor neuron signs (Bickerstaff brainstem encephalitis).'
    ],
    key: [['An arm SNAP', ['ncs:medS', 'ncs:ulnS', 'ncs:radS']], ['A leg SNAP', ['ncs:sur', 'ncs:spS']], ['Motor studies', ['ncs:medM', 'ncs:ulnM', 'ncs:perM', 'ncs:tibM']], ['Needle a limb muscle', ['emg:Deltoid', 'emg:First dorsal interosseous', 'emg:Tibialis anterior', 'emg:Vastus lateralis']]],
    pattern: 'Low SNAPs without a length gradient, normal motor studies and needle EMG, with acute ophthalmoplegia, ataxia and areflexia: Miller Fisher syndrome.',
    wrong: {
      gangl: 'A sensory neuronopathy (Sjögren syndrome, paraneoplastic, cisplatin) is subacute or chronic and does not cause ophthalmoplegia. Here it came on in days after an infection, with ophthalmoplegia.',
      pn: 'A length-dependent polyneuropathy lowers the sural SNAP more than the arm SNAPs and develops over months.',
      normal: 'The study is not normal: the SNAPs are low in the arms and legs.',
      cidp: 'CIDP is chronic and slows motor conduction. Here the onset was acute and motor conduction is normal.'
    }
  },
  {
    id: 'cidp-distal', limb: 'body', set: 'variant', title: 'Numb feet, shaky hands, unsteady walking', who: '71-year-old man', weeks: 104, ongoing: true, noFasc: true, span: 104,
    from: 'Neurology clinic', q: 'Distal sensory loss, unsteady gait and tremor. Please assess.',
    hx: 'Two years of numb feet, then numb fingertips, unsteady walking especially in the dark, and a tremor of both hands. His toes now catch on the carpet. No back pain. He does not have diabetes.',
    exam: 'Mild wasting of the feet. Strength (both sides): shoulder abduction 5, elbow flexion 5, finger abduction 4+, hip flexion 5, knee extension 5, ankle dorsiflexion 4, great toe extension 4−, ankle plantar flexion 5. Reflexes absent at the ankles and reduced at the knees and in the arms. Vibration absent at the toes and ankles and reduced at the fingers; joint position reduced at the toes. Romberg sign positive. Fine postural tremor of both hands.',
    lesions: [{ at: 'DIFF', axon: .35, axLen: 1, dem: .3, spread: .35, dl: .8, prox: .3, sens: .6, snap: { sur: .9, spS: .9, medS: .7, ulnS: .65 }, sdem: .25 }],
    left: [{ at: 'DIFF', axon: .35, axLen: 1, dem: .3, spread: .35, dl: .8, prox: .3, sens: .6, snap: { sur: .9, spS: .9, medS: .7, ulnS: .65 }, sdem: .25 }],
    dx: 'Distal CIDP (formerly distal acquired demyelinating symmetric neuropathy, DADS).',
    answer: { loc: 'cidp', side: 'both', sub: 'distal' },
    teach: [
      'The distal motor latencies are prolonged far more than the forearm and leg velocities are slowed: the demyelination is worst at the nerve terminals.',
      'No conduction block; low or absent SNAPs; symmetric, legs more than arms.',
      'The same distal pattern is typical of anti-MAG neuropathy with an IgM paraprotein. Test for it: anti-MAG neuropathy is not classed as CIDP and responds poorly to CIDP treatment.',
      'A length-dependent axonal polyneuropathy keeps the distal latencies near normal. Here they are more than 50% above the upper limit.'
    ],
    key: [['Median or ulnar motor (distal latency)', ['ncs:medM', 'ncs:ulnM']], ['Peroneal or tibial motor (distal latency)', ['ncs:perM', 'ncs:tibM']], ['A sensory study', ['ncs:medS', 'ncs:ulnS', 'ncs:sur', 'ncs:spS']], ['Needle a distal muscle', ['emg:Tibialis anterior', 'emg:EDB', 'emg:First dorsal interosseous']]],
    pattern: 'Distal motor latencies prolonged out of proportion to the velocities, no block, low SNAPs, symmetric and distal: distal CIDP (or anti-MAG neuropathy).',
    wrong: {
      pn: 'An axonal polyneuropathy keeps the distal latencies near normal. Here they are more than 50% above the upper limit, which means demyelination.',
      cmt: 'A hereditary neuropathy slows the whole nerve evenly from childhood, with high arches and a family history. Here the slowing is mostly distal and began at 69.',
      gbs: 'Guillain–Barré syndrome reaches its worst within 4 weeks. Here the course is two years.',
      gangl: 'A sensory neuronopathy spares the motor nerves. Here the motor distal latencies are markedly prolonged.'
    }
  },
  {
    id: 'pompe', limb: 'body', set: 'variant', title: 'Breathless lying flat and weak at the hips', who: '41-year-old woman', weeks: 156,
    from: 'Respirology', q: 'Orthopnoea with proximal weakness. ?Neuromuscular cause of respiratory failure.',
    hx: 'Three years of trouble climbing stairs and getting up from the floor. For a year she has woken with headaches and become breathless lying flat. A slightly raised CK was found years ago. No muscle pain, cramps or numbness. Her brother has "weak hips".',
    exam: 'Lumbar hyperlordosis and mild scapular winging. Strength (both sides): neck flexion 4, shoulder abduction 4+, elbow flexion 5, finger abduction 5, hip flexion 3, hip abduction 4−, knee extension 4+, ankle dorsiflexion 5. Gowers sign present. Reflexes reduced at the knees. Sensation normal. Forced vital capacity 58% of predicted, falling to 41% lying flat.',
    lesions: [], myo: {
      w: { 'Thoracic paraspinals': .38, 'Lumbar paraspinals, L3–4': .36, 'Lumbar paraspinals, L5–S1': .34, 'Cervical paraspinals, C5–6': .2, 'Cervical paraspinals, C7–T1': .2, Iliopsoas: .34, 'Adductor longus': .34, 'Gluteus medius': .28, 'Gluteus maximus': .28, 'Tensor fasciae latae': .24, 'Vastus lateralis': .15, 'Vastus medialis': .15, Semitendinosus: .2, 'Biceps femoris, long head': .2, 'Serratus anterior': .2, Rhomboids: .15, Deltoid: .14, Supraspinatus: .14, Infraspinatus: .14, Biceps: .1, 'Latissimus dorsi': .12 },
      irr: ['Thoracic paraspinals', 'Lumbar paraspinals, L3–4', 'Lumbar paraspinals, L5–S1', 'Iliopsoas', 'Adductor longus'],
      myot: ['Thoracic paraspinals', 'Lumbar paraspinals, L3–4', 'Lumbar paraspinals, L5–S1'],
      crd: ['Thoracic paraspinals', 'Lumbar paraspinals, L5–S1', 'Iliopsoas']
    },
    dx: 'Late-onset Pompe disease (acid maltase deficiency, glycogen storage disease type II).',
    answer: { loc: 'myo', side: 'both', dx: 'pompe', spont: ['fib', 'myot', 'crd'] },
    teach: [
      'Conduction studies are normal.',
      'Myopathic units (short, small, early recruitment) in the hip girdle and, most of all, the paraspinals.',
      'Myotonic discharges without clinical myotonia, with fibrillations and complex repetitive discharges, are most frequent in the paraspinals. Sampling only limb muscles can miss them.',
      'Axial weakness and breathing failure (orthopnoea, morning headaches, a fall in vital capacity lying flat) out of proportion to limb weakness point to Pompe disease. Confirm it with acid alpha-glucosidase activity in a dried blood spot; enzyme replacement treatment exists.',
      'It mimics motor neuron disease (weakness with breathing failure), but the units are small, not large, and there are no fasciculations.'
    ],
    key: [['Motor and sensory studies', ['ncs:medM', 'ncs:perM', 'ncs:tibM', 'ncs:sur', 'ncs:medS']], ['Thoracic paraspinals', ['emg:Thoracic paraspinals']], ['Lumbar paraspinals', ['emg:Lumbar paraspinals, L3–4', 'emg:Lumbar paraspinals, L5–S1']], ['Needle a hip girdle muscle', ['emg:Iliopsoas', 'emg:Adductor longus', 'emg:Gluteus medius']], ['Needle a shoulder girdle muscle', ['emg:Deltoid', 'emg:Serratus anterior', 'emg:Infraspinatus']]],
    pattern: 'Normal conduction studies, myopathic units worst in the paraspinals and hip girdle, with myotonic discharges, fibrillations and CRDs in the paraspinals, and early breathing failure: Pompe disease.',
    wrong: {
      mnd: 'Motor neuron disease gives large, long units with reduced recruitment, and fasciculations. Here the units are small and short and recruit early.',
      cidp: 'CIDP slows conduction and lowers the SNAPs. Here the conduction studies are normal.',
      'ls-plex': 'A plexopathy is one-sided and lowers the SNAPs, and spares the paraspinals. Here both sides and the paraspinals are involved and the SNAPs are normal.',
      normal: 'The study is not normal: the paraspinals and hip muscles show myopathic units and abnormal spontaneous activity.'
    }
  },
  {
    id: 'dm1', limb: 'body', set: 'variant', title: 'Cannot let go of the door handle', who: '36-year-old man', weeks: 520,
    from: 'Family physician', q: 'Hand stiffness and weakness, foot drop. Please assess.',
    hx: 'For years he has had trouble letting go of tools after gripping them, worse in the cold. Now his hands are weak and his feet slap when he walks. He had cataract surgery at 34. His mother had a pacemaker fitted at 50.',
    exam: 'Frontal balding, ptosis on both sides, temporal wasting and a long, thin face. Weak eye closure. Strength (both sides): neck flexion 4, shoulder abduction 5, elbow flexion 5−, wrist extension 4, finger flexion 4−, finger abduction 4, hip flexion 5, knee extension 5−, ankle dorsiflexion 4−, ankle plantar flexion 4+. Grip myotonia and percussion myotonia of the thenar muscles. Reflexes reduced. Sensation normal.',
    lesions: [], myo: {
      def: .05,
      w: { 'First dorsal interosseous': .3, APB: .28, ADM: .26, 'Opponens pollicis': .26, 'Adductor pollicis': .26, 'FDP 2–3': .32, 'FDP 4–5': .32, FPL: .28, FDS: .25, EDC: .28, EIP: .28, EPL: .25, ECU: .22, ECRL: .2, FCR: .15, FCU: .18, 'Pronator quadratus': .2, Brachioradialis: .12, 'Tibialis anterior': .34, EHL: .3, EDB: .28, 'Peroneus longus': .26, 'Medial gastrocnemius': .25, FDL: .22, 'Tibialis posterior': .18, 'Abductor hallucis': .22, Deltoid: .06, Biceps: .08, Triceps: .08, Iliopsoas: .05, 'Vastus lateralis': .1, 'Vastus medialis': .1, 'Genioglossus (tongue)': .1 },
      myot: true
    },
    dx: 'Myotonic dystrophy type 1.',
    answer: { loc: 'myo', side: 'both', dx: 'dm1', spont: ['myot'] },
    teach: [
      'Myotonic discharges, waxing and waning in rate and amplitude, in nearly every muscle, most of all in the hand and leg muscles.',
      'Short, small, polyphasic units in distal muscles, with proximal muscles near normal: a distal myopathy.',
      'The distal CMAPs (APB, ADM, EDB) may be low because the recording muscles themselves are wasted. Conduction velocities and SNAPs are normal.',
      'Cataracts, frontal balding, ptosis, cardiac conduction disease (his mother\'s pacemaker) and dominant inheritance: myotonic dystrophy type 1 (CTG repeat in DMPK). Arrange an ECG.',
      'Myotonic dystrophy type 2 is proximal and often painful, with less obvious myotonic discharges. Myotonia congenita gives myotonia without dystrophy.'
    ],
    key: [['Motor and sensory studies', ['ncs:medM', 'ncs:ulnM', 'ncs:perM', 'ncs:medS', 'ncs:sur']], ['Needle a hand or forearm muscle', ['emg:First dorsal interosseous', 'emg:APB', 'emg:EDC', 'emg:FDP 2–3']], ['Needle tibialis anterior', ['emg:Tibialis anterior']], ['Needle a proximal muscle for comparison', ['emg:Deltoid', 'emg:Biceps', 'emg:Vastus lateralis', 'emg:Iliopsoas']]],
    pattern: 'Myotonic discharges in nearly every muscle, distal myopathic units, normal conduction, with ptosis, cataracts and cardiac disease in the family: myotonic dystrophy type 1.',
    wrong: {
      pn: 'Distal weakness and foot drop suggest a polyneuropathy, but the SNAPs are normal, the units are small and there are myotonic discharges.',
      mnd: 'Motor neuron disease gives large units with reduced recruitment, and fasciculations, not myotonic discharges.',
      cmt: 'Hereditary neuropathy slows conduction and lowers the SNAPs. Here conduction and the SNAPs are normal.'
    }
  },
  {
    id: 'fshd', limb: 'body', set: 'variant', title: 'Shoulder blades sticking out, and a weak smile', who: '29-year-old man', weeks: 260,
    from: 'Orthopaedics', q: 'Bilateral scapular winging. ?Long thoracic nerve palsy.',
    hx: 'Since his early twenties he has had trouble lifting his arms above his head, and his shoulder blades stick out. He cannot whistle or drink through a straw. His right foot has started to catch. His father has similar shoulders.',
    exam: 'Weak eye closure and a horizontal smile. Scapular winging on both sides, worse on the right, with high-riding scapulae. Wasted biceps and triceps with bulky deltoids. Beevor sign positive. Strength: shoulder abduction 3 right, 4 left; elbow flexion 4− right, 4 left; elbow extension 4 on both sides; wrist and hand 5; hip flexion 5; knee extension 5; ankle dorsiflexion 3 right, 4+ left. Biceps reflexes reduced. Sensation normal.',
    lesions: [],
    myo: { w: { 'Serratus anterior': .34, Rhomboids: .28, 'Pectoralis major, sternal': .34, 'Pectoralis major, clavicular': .22, Biceps: .32, Brachialis: .25, Triceps: .3, Infraspinatus: .15, 'Latissimus dorsi': .15, Brachioradialis: .12, Supraspinatus: .1, 'Thoracic paraspinals': .15, 'Tibialis anterior': .34, EHL: .22, 'Peroneus longus': .18, EDB: .1, 'Vastus lateralis': .05 } },
    myoL: { w: scaleW({ 'Serratus anterior': .34, Rhomboids: .28, 'Pectoralis major, sternal': .34, 'Pectoralis major, clavicular': .22, Biceps: .32, Brachialis: .25, Triceps: .3, Infraspinatus: .15, 'Latissimus dorsi': .15, Brachioradialis: .12, Supraspinatus: .1, 'Thoracic paraspinals': .15, 'Tibialis anterior': .34, EHL: .22, 'Peroneus longus': .18, EDB: .1, 'Vastus lateralis': .05 }, .55) },
    dx: 'Facioscapulohumeral muscular dystrophy (FSHD).',
    answer: { loc: 'myo', side: 'both', dx: 'fshd', spont: [] },
    teach: [
      'Myopathic units in serratus anterior, the pectorals, biceps, triceps and tibialis anterior, with a normal deltoid; asymmetric, worse on the right.',
      'Conduction studies are normal. Fibrillations are uncommon in FSHD.',
      'Scapular winging from FSHD differs from a long thoracic nerve palsy: both sides are affected, other shoulder muscles are myopathic, and serratus anterior shows small units, not denervation.',
      'Facial weakness, a spared deltoid, the Beevor sign (weak lower abdominal muscles) and dominant inheritance: FSHD (contraction of the D4Z4 repeat on chromosome 4q35 in FSHD1).'
    ],
    key: [['Needle serratus anterior', ['emg:Serratus anterior']], ['Needle biceps or triceps', ['emg:Biceps', 'emg:Triceps']], ['Needle deltoid', ['emg:Deltoid']], ['Needle tibialis anterior', ['emg:Tibialis anterior']], ['A motor and sensory study', ['ncs:medM', 'ncs:perTA', 'ncs:perM', 'ncs:medS', 'ncs:sur']], ['The left side', ['side:L']]],
    pattern: 'Myopathic units in the scapular fixators, pectorals, biceps, triceps and tibialis anterior with a spared deltoid, asymmetric, with facial weakness: FSHD.',
    wrong: {
      na: 'Neuralgic amyotrophy follows severe pain and shows denervation in the affected nerves. Here the course is years, both sides are involved and the units are myopathic.',
      mnd: 'Motor neuron disease gives large units with reduced recruitment, and fasciculations. Here the units are small and recruit early.',
      c5: 'A C5 radiculopathy would weaken deltoid and denervate the paraspinals. Here deltoid is spared and the changes are myopathic.',
      'per-fh': 'Peroneal neuropathy would cause denervation, not small units, and would not explain the shoulders.'
    }
  },
  {
    id: 'miyoshi', limb: 'body', set: 'variant', title: 'Cannot stand on tiptoe', who: '24-year-old man', weeks: 104,
    from: 'Sports medicine', q: 'Calf weakness and wasting in a runner. ?S1 radiculopathy.',
    hx: 'Two years ago, when he was a keen runner, he noticed he could no longer push off or stand on tiptoe. His calves have shrunk. No pain, numbness or cramps. A blood test at the sports clinic showed a CK of 14,000 U/L, put down to running.',
    exam: 'Marked wasting of both calves, more on the right. Strength (both sides): shoulder abduction 5, elbow flexion 5, finger abduction 5, hip flexion 5, hip extension 4+, knee flexion 4+, knee extension 5, ankle dorsiflexion 5, ankle plantar flexion 3 (he cannot rise on his toes). Ankle reflexes absent; other reflexes normal. Sensation normal.',
    lesions: [],
    myo: { w: { 'Medial gastrocnemius': .38, FDL: .25, 'Tibialis posterior': .22, 'Abductor hallucis': .12, 'Biceps femoris, long head': .18, Semitendinosus: .18, 'Gluteus maximus': .12, 'Biceps femoris, short head': .12, 'Adductor longus': .12, Biceps: .08, Deltoid: .05 }, irr: true },
    myoL: { w: scaleW({ 'Medial gastrocnemius': .38, FDL: .25, 'Tibialis posterior': .22, 'Abductor hallucis': .12, 'Biceps femoris, long head': .18, Semitendinosus: .18, 'Gluteus maximus': .12, 'Biceps femoris, short head': .12, 'Adductor longus': .12, Biceps: .08, Deltoid: .05 }, .8), irr: true },
    dx: 'Dysferlinopathy, Miyoshi (distal posterior) phenotype.',
    answer: { loc: 'myo', side: 'both', dx: 'dysf', spont: ['fib'] },
    teach: [
      'Myopathic units with fibrillations in medial gastrocnemius and the deep calf muscles, with a normal tibialis anterior: a distal myopathy of the posterior calf.',
      'Normal sural and tibial studies and normal paraspinals argue against S1 radiculopathy and tibial neuropathy.',
      'Very high CK (often more than 10 times normal) with calf wasting in a young adult: dysferlinopathy (Miyoshi myopathy). Mutations in the same gene cause limb-girdle muscular dystrophy R2.',
      'Calf weakness is easily missed at the bedside; repeated single-leg heel raises test it.'
    ],
    key: [['Needle medial gastrocnemius', ['emg:Medial gastrocnemius']], ['Needle tibialis anterior', ['emg:Tibialis anterior']], ['Sural SNAP and tibial motor', ['ncs:sur', 'ncs:tibM']], ['Lumbar paraspinals', ['emg:Lumbar paraspinals, L5–S1']], ['The left leg', ['side:L']]],
    pattern: 'Myopathic units with fibrillations in the posterior calf on both sides, a normal tibialis anterior and normal conduction, with a very high CK: Miyoshi distal myopathy.',
    wrong: {
      s1: 'S1 radiculopathy is one-sided and painful, denervates the paraspinals and gives large or polyphasic units with reduced recruitment. Here both calves are involved, the paraspinals are normal and the units are small.',
      'tib-tt': 'A tarsal tunnel lesion affects the foot muscles, not the calf.',
      sci: 'A sciatic lesion would lower the sural SNAP and denervate the peroneal muscles. Here the SNAP and tibialis anterior are normal.',
      mnd: 'Motor neuron disease gives large units with reduced recruitment and fasciculations. Here the units are small and recruit early.',
      pn: 'A polyneuropathy lowers the sural SNAP and weakens the toe extensors first. Here the SNAPs are normal.'
    }
  },
  // ---------------- advanced ----------------
  {
    id: 'kennedy', limb: 'body', set: 'messy', title: 'Weak for years, with a twitching chin', who: '54-year-old man', weeks: 520, ongoing: true, span: 520,
    from: 'Neurology clinic', q: 'Slowly progressive limb and bulbar weakness. ?ALS.',
    hx: 'Ten years of slowly progressive weakness, first in the legs, then the arms, with muscle cramps. Recently his speech has become nasal and he chokes on thin liquids. His hands shake when he holds a cup. Years ago he was told his testosterone was low, and his breasts have been enlarged since his forties. His mother\'s brother walked with sticks.',
    exam: 'Gynaecomastia. Wasting and fasciculations of the tongue; fasciculations around the chin when he purses his lips. Proximal limb wasting. Strength (both sides): neck flexion 4, shoulder abduction 4−, elbow flexion 4, finger abduction 4+, hip flexion 3+, knee extension 4, ankle dorsiflexion 4+. All reflexes reduced or absent; plantar responses flexor. Vibration mildly reduced at the toes. Postural tremor of both hands.',
    lesions: [{ at: 'R_C5', axon: .55 }, { at: 'R_C6', axon: .55 }, { at: 'R_C7', axon: .45 }, { at: 'R_C8', axon: .4 }, { at: 'R_T1', axon: .4 }, { at: 'THOR', axon: .3 }, { at: 'BULB', axon: .6 }, { at: 'LUMB', axon: .55 }, { at: 'DRG', sens: .65 }],
    left: [{ at: 'R_C5', axon: .55 }, { at: 'R_C6', axon: .55 }, { at: 'R_C7', axon: .45 }, { at: 'R_C8', axon: .4 }, { at: 'R_T1', axon: .4 }, { at: 'THOR', axon: .3 }, { at: 'BULB', axon: .6 }, { at: 'LUMB', axon: .55 }, { at: 'DRG', sens: .65 }],
    dx: 'Spinal and bulbar muscular atrophy (Kennedy disease): lower motor neuron loss with a sensory neuronopathy. X-linked, from a CAG repeat expansion in the androgen receptor gene.',
    answer: { loc: 'sbma', path: ['axonal'], side: 'both' },
    teach: [
      'Low or absent SNAPs in the arms and legs, no worse in the feet than the hands: a sensory neuronopathy. ALS spares the SNAPs, so this is the clue to Kennedy disease.',
      'Chronic reinnervation (large, long units with reduced recruitment) with fasciculations and few fibrillations in bulbar, cervical, thoracic and lumbosacral muscles: very slow lower motor neuron loss.',
      'No upper motor neuron signs, gynaecomastia, fasciculations around the chin, tremor and an affected maternal uncle (X-linked): spinal and bulbar muscular atrophy. CK is often mildly raised.',
      'It is one of the main ALS mimics. The course is decades, not years.'
    ],
    key: [['A sensory study in the arm', ['ncs:medS', 'ncs:ulnS', 'ncs:radS']], ['A sensory study in the leg', ['ncs:sur', 'ncs:spS']], ['Motor studies', ['ncs:medM', 'ncs:ulnM', 'ncs:perM', 'ncs:tibM']], ['Needle the tongue', ['emg:Genioglossus (tongue)']], ['Needle an arm muscle and a leg muscle', ['emg:Deltoid', 'emg:Biceps', 'emg:First dorsal interosseous', 'emg:Iliopsoas', 'emg:Vastus lateralis', 'emg:Tibialis anterior']], ['Thoracic paraspinals', ['emg:Thoracic paraspinals']]],
    pattern: 'Chronic lower motor neuron loss in bulbar, cervical, thoracic and lumbosacral muscles, plus low SNAPs everywhere, over many years, with gynaecomastia: Kennedy disease.',
    wrong: {
      mnd: 'ALS spares the sensory neurons, so the SNAPs stay normal. Here they are low or absent in the arms as well as the legs, with no length gradient: a sensory neuronopathy as well as lower motor neuron loss. With no upper motor neuron signs, gynaecomastia, a ten-year course and an affected maternal uncle, this is Kennedy disease.',
      gangl: 'There is a sensory neuronopathy (low SNAPs everywhere, no length gradient), but it does not explain the motor findings: large, long units with reduced recruitment and fasciculations in the tongue, arms, thoracic paraspinals and legs. Lower motor neuron loss plus a sensory neuronopathy is Kennedy disease.',
      pn: 'A length-dependent polyneuropathy leaves the arm SNAPs better than the sural and does not denervate the tongue and proximal muscles.',
      myo: 'A myopathy gives small units that recruit early and leaves the SNAPs normal. Here the units are large with reduced recruitment and the SNAPs are low.',
      cidp: 'CIDP slows conduction and blocks it. Here velocities and latencies are normal.',
      gbs: 'Guillain–Barré syndrome is acute. Here the course is ten years.'
    }
  },
  {
    id: 'ibm', limb: 'body', set: 'messy', title: 'Knees giving way and a weak grip', who: '68-year-old man', weeks: 208, ongoing: true, noFasc: true, span: 208,
    from: 'Family physician', q: 'Asymmetric weakness and wasting of the thighs and forearms. ?Motor neuron disease.',
    hx: 'Four years of falls when his knees buckle, and trouble gripping golf clubs and turning keys. Lately some choking on solids. No pain. Referred with "?motor neuron disease" because of asymmetric wasting. CK 650 U/L.',
    exam: 'Wasting of the quadriceps, right more than left, and of the medial forearms, left more than right. Strength: finger flexion 4 right, 3 left; thumb flexion 4 right, 3+ left; wrist flexion 4+ on both sides; shoulder abduction 5; elbow flexion 4+; hip flexion 4+; knee extension 3 right, 4− left; ankle dorsiflexion 4 on both sides. Knee reflexes reduced; other reflexes normal. No fasciculations seen. Sensation normal.',
    lesions: [],
    myo: { w: { 'FDP 2–3': .26, 'FDP 4–5': .26, FPL: .24, FDS: .2, FCU: .12, 'Vastus lateralis': .34, 'Vastus medialis': .36, Iliopsoas: .15, 'Adductor longus': .12, 'Tibialis anterior': .25, EHL: .15, Deltoid: .06, Biceps: .12, 'Genioglossus (tongue)': .06 }, irr: true,
      neuro: { 'FDP 2–3': .3, 'FDP 4–5': .3, FPL: .25, 'Vastus lateralis': .3, 'Vastus medialis': .3, 'Tibialis anterior': .2 } },
    myoL: { w: { 'FDP 2–3': .34, 'FDP 4–5': .34, FPL: .32, FDS: .26, FCU: .15, 'Vastus lateralis': .26, 'Vastus medialis': .28, Iliopsoas: .12, 'Adductor longus': .1, 'Tibialis anterior': .25, EHL: .15, Deltoid: .06, Biceps: .12 }, irr: true,
      neuro: { 'FDP 2–3': .35, 'FDP 4–5': .35, FPL: .3, 'Vastus lateralis': .2, 'Vastus medialis': .2, 'Tibialis anterior': .2 } },
    dx: 'Inclusion body myositis.',
    answer: { loc: 'myo', side: 'both', dx: 'ibm', spont: ['fib'] },
    teach: [
      'Fibrillations with short, small, polyphasic units in FDP, FPL and the vasti: a myopathy. In the worst muscles recruitment is reduced as well, because whole units are lost; with the asymmetric wasting this is what leads to a wrong diagnosis of motor neuron disease.',
      'Real IBM often adds long, large units beside the small ones (fibre splitting and regeneration, and some neurogenic change). This model shows the small units and the reduced recruitment, not the mixed sizes.',
      'Look at the pattern: deep finger flexors and quadriceps, asymmetric, deltoid spared, in a man over 50, with trouble swallowing: inclusion body myositis.',
      'No fasciculations, no upper motor neuron signs, a normal tongue and normal thoracic paraspinals argue against ALS.',
      'IBM does not respond to steroids. CK is normal or mildly raised. Anti-cN1A antibodies support the diagnosis; biopsy shows rimmed vacuoles with inflammation.'
    ],
    key: [['Needle FDP or FPL', ['emg:FDP 2–3', 'emg:FDP 4–5', 'emg:FPL']], ['Needle a vastus', ['emg:Vastus lateralis', 'emg:Vastus medialis']], ['Needle deltoid', ['emg:Deltoid']], ['Thoracic paraspinals or tongue', ['emg:Thoracic paraspinals', 'emg:Genioglossus (tongue)']], ['Motor and sensory studies', ['ncs:medM', 'ncs:ulnM', 'ncs:medS', 'ncs:sur']], ['The left side', ['side:L']]],
    pattern: 'Fibrillations with small, short units in the deep finger flexors and quadriceps, asymmetric, sparing deltoid, without fasciculations: inclusion body myositis.',
    wrong: {
      mnd: 'Motor neuron disease gives fasciculations and large units with reduced recruitment across regions, including the thoracic paraspinals and tongue. Here the units are small and short, there are no fasciculations, the thoracic paraspinals are normal, and the pattern is finger flexors and quadriceps.',
      c8: 'C8 radiculopathy is one-sided, involves the hand intrinsics and the paraspinals, and gives no myopathic units. Here both sides and the quadriceps are involved.',
      'uln-elbow': 'Ulnar neuropathy would slow conduction across the elbow and spare FPL and the quadriceps.',
      cidp: 'CIDP slows conduction and lowers the SNAPs. Here the conduction studies are normal.'
    }
  },
  {
    id: 'cmt1a', limb: 'body', set: 'messy', title: 'Clumsy feet since school, sent for IVIG', who: '38-year-old woman', weeks: 1300,
    from: 'Neurology clinic', q: '?CIDP. Please confirm demyelination before IVIG.',
    hx: 'She was always the slowest runner at school and has sprained her ankles many times. Over the last few years her hands have become clumsy with buttons, and her feet are numb. Referred as "?CIDP, for IVIG". Her father had high arches and "weak ankles".',
    exam: 'High arches and hammer toes; thin lower legs. Strength (both sides): shoulder abduction 5, elbow flexion 5, finger abduction 4, hip flexion 5, knee extension 5, ankle dorsiflexion 4−, great toe extension 3, ankle plantar flexion 4+. All reflexes absent. Vibration and pinprick reduced to mid-shin and at the fingertips. Romberg sign positive.',
    lesions: [{ at: 'DIFF', axon: .45, axLen: 1, dem: .58, spread: .08, eq: .75, sens: .6, snap: { sur: .85, spS: .85 }, sdem: .45 }],
    left: [{ at: 'DIFF', axon: .45, axLen: 1, dem: .58, spread: .08, eq: .75, sens: .6, snap: { sur: .85, spS: .85 }, sdem: .45 }],
    dx: 'Charcot–Marie–Tooth disease type 1A (PMP22 duplication): a hereditary demyelinating neuropathy.',
    answer: { loc: 'cmt', side: 'both' },
    teach: [
      'Velocities are uniformly slow (about 20–25 m/s) in every nerve and every segment, arms as well as legs, with no conduction block and no temporal dispersion: even demyelination, the mark of an inherited myelin disorder.',
      'Acquired demyelination (CIDP) is patchy: velocities differ between nerves and segments, with block and dispersion.',
      'Childhood onset, high arches and hammer toes, and an affected father (dominant inheritance): CMT1A, the commonest form, from duplication of PMP22.',
      'X-linked CMT (GJB1) can slow conduction unevenly and is a CIDP mimic in men. Hereditary neuropathy with liability to pressure palsies (PMP22 deletion) gives slowing at entrapment sites.',
      'IVIG does not help. Avoid neurotoxic drugs such as vincristine.'
    ],
    key: [['Median or ulnar motor at two sites', ['ncs:medM', 'ncs:ulnM']], ['Peroneal or tibial motor', ['ncs:perM', 'ncs:tibM', 'ncs:perTA']], ['A sensory study', ['ncs:medS', 'ncs:ulnS', 'ncs:sur']], ['The other side', ['side:L']]],
    pattern: 'Uniform slowing to about 20 m/s in every nerve and segment, without block or dispersion, symmetric, from childhood, with high arches and an affected parent: CMT1A.',
    wrong: {
      cidp: 'CIDP slows conduction patchily, with block and dispersion, and starts in adult life. Here the slowing is even everywhere with no block or dispersion, it began in childhood and the father is affected.',
      pn: 'In an axonal polyneuropathy velocities stay above about 70–75% of the lower limit. Here they are about 20–25 m/s.',
      gbs: 'Guillain–Barré syndrome is acute and patchy. Here the course is lifelong and the slowing is even.'
    }
  },
  {
    id: 'madsam', limb: 'body', set: 'messy', title: 'Right hand weak and numb, then the left foot', who: '47-year-old woman', weeks: 60, ongoing: true, noFasc: true, span: 60,
    from: 'Neurology clinic', q: 'Asymmetric hand weakness, now left foot drop. ?Multifocal motor neuropathy.',
    hx: 'Over a year the right hand has become weak and numb, first the thumb and index finger, then the ring and little fingers. In the last three months the left foot has started to drop, and the top of it feels numb. No neck or back pain. Referred as "?multifocal motor neuropathy".',
    exam: 'Right-sided strength: shoulder abduction 5, elbow flexion 5, wrist flexion 4, finger flexion 4, finger abduction 3, thumb abduction 3. Left arm 5 throughout. Left ankle dorsiflexion 3, great toe extension 3, ankle eversion 4; right leg 5. Reflexes reduced in the right arm and at the left ankle; others normal. Reduced pinprick and vibration in the right fingers and on the dorsum of the left foot.',
    lesions: [{ at: 'MEDF', axon: .3, block: .6, dem: .45, focal: 60, spread: .6 }, { at: 'ULNF', axon: .3, block: .5, dem: .4, focal: 60, spread: .6 }],
    left: [{ at: 'DPN', axon: .3, block: .55, dem: .45, focal: 80, spread: .6 }, { at: 'SPN', axon: .45 }],
    dx: 'Multifocal CIDP (Lewis–Sumner syndrome; multifocal acquired demyelinating sensory and motor neuropathy).',
    answer: { loc: 'cidp', side: 'both', sub: 'multifocal' },
    teach: [
      'Partial motor conduction block with focal slowing in the right median and ulnar nerves in the forearm and the left peroneal nerve in the leg, away from the usual entrapment sites.',
      'The right median and ulnar SNAPs and the left superficial peroneal SNAP are low: sensory fibres are involved. Multifocal motor neuropathy spares the SNAPs, which separates the two.',
      'Asymmetric, multifocal, sensory and motor: multifocal CIDP. Unlike multifocal motor neuropathy it can respond to steroids as well as IVIG, and anti-GM1 antibodies are usually absent.',
      'The nerves between the lesions (the left arm, the right leg) conduct normally.'
    ],
    key: [['Right median and ulnar motor at several sites', ['ncs:medM', 'ncs:ulnM']], ['Right median or ulnar SNAP', ['ncs:medS', 'ncs:ulnS']], ['Left peroneal motor', ['ncs:perM', 'ncs:perTA']], ['Left superficial peroneal SNAP', ['ncs:spS']], ['The other side', ['side:L']]],
    pattern: 'Asymmetric multifocal conduction block and focal slowing outside entrapment sites, with low SNAPs in the same nerves: multifocal CIDP (Lewis–Sumner).',
    wrong: {
      mmn: 'Multifocal motor neuropathy is motor only: the SNAPs stay normal through the blocked segments. Here the median, ulnar and superficial peroneal SNAPs are low and the fingers and foot are numb.',
      'med-wrist': 'Carpal tunnel syndrome slows conduction between the wrist and the hand. Here the block is in the forearm and the ulnar and peroneal nerves are involved too.',
      'uln-elbow': 'Ulnar neuropathy at the elbow blocks across the elbow. Here the ulnar block is in the forearm, and other nerves are involved.',
      'per-fh': 'A peroneal neuropathy at the fibular head blocks across the knee, not in the leg, and cannot explain the arm.',
      na: 'Neuralgic amyotrophy follows severe pain and is axonal, without conduction block.',
      cmt: 'A hereditary neuropathy is symmetric with even slowing. Here it is asymmetric with focal block.'
    }
  },
  {
    id: 'gbs-early', limb: 'body', set: 'messy', title: 'Pins and needles and heavy legs since the weekend', who: '61-year-old man', weeks: 0.6, days: 4,
    from: 'Emergency department', q: 'Tingling hands and feet, heavy legs. ?Anxiety; CT spine normal.',
    hx: 'Four days ago his feet and then his hands began to tingle, and since yesterday his legs feel heavy on the stairs. He had diarrhoea two weeks ago. His back aches between the shoulder blades. Referred from the emergency department: "?anxiety, CT spine normal".',
    exam: 'Strength (both sides): shoulder abduction 5, elbow flexion 5, finger abduction 5−, hip flexion 4, knee extension 4+, ankle dorsiflexion 4+. Knee and ankle reflexes absent; arm reflexes reduced. Pinprick normal; vibration slightly reduced at the toes.',
    lesions: [{ at: 'DIFF', dem: .12, spread: .8, dl: .2, prox: .5, rblock: .97, nblock: .35, snap: { medS: .55, ulnS: .45, medP: .45, ulnP: .4, sur: 0, spS: .05 } }],
    left: [{ at: 'DIFF', dem: .12, spread: .8, dl: .2, prox: .5, rblock: .97, nblock: .35, snap: { medS: .55, ulnS: .45, medP: .45, ulnP: .4, sur: 0, spS: .05 } }],
    dx: 'Early Guillain–Barré syndrome (AIDP): so far only the F waves and the arm SNAPs are abnormal.',
    answer: { loc: 'gbs', side: 'both', sub: 'aidp' },
    teach: [
      'Distal latencies, velocities and CMAPs are normal or nearly so, but the F waves are absent or impersistent and prolonged in several nerves: demyelination at the roots, the earliest sign of GBS.',
      'Absent F waves with normal distal studies, in a patient with ascending weakness and areflexia, must not be reported as a normal study.',
      'The median SNAP is lower than the sural (sural sparing): an early clue to AIDP.',
      'Needle EMG at 4 days: normal units in a reduced interference pattern in weak muscles, and no fibrillations.',
      'Check the vital capacity now and repeat the study in 1–2 weeks. The CSF protein can still be normal in the first week.'
    ],
    key: [['F waves in two or more nerves', ['ncs:medM', 'ncs:ulnM', 'ncs:perM', 'ncs:tibM']], ['Median or ulnar SNAP', ['ncs:medS', 'ncs:ulnS']], ['Sural SNAP', ['ncs:sur']], ['Needle a weak muscle', ['emg:Iliopsoas', 'emg:Vastus lateralis', 'emg:Tibialis anterior']]],
    pattern: 'Absent or prolonged F waves in several nerves with near-normal distal studies, and low arm SNAPs with a normal sural SNAP, days after onset: early GBS.',
    wrong: {
      normal: 'The F waves are absent or prolonged in several nerves and the median SNAP is low while the sural is normal. With ascending weakness and areflexia that is early GBS, not a normal study.',
      pn: 'A length-dependent polyneuropathy lowers the sural SNAP first and develops over months. Here the sural is normal and the onset was days ago.',
      cidp: 'CIDP progresses for more than 8 weeks. Here the onset was 4 days ago.',
      l5: 'A radiculopathy is one-sided and would not explain tingling hands, absent F waves in the arms and absent knee reflexes.',
      'ls-plex': 'A plexopathy is one-sided and would not explain the hands.'
    }
  }
];
