// ===================== UPPER LIMB CASES (the "Upper limb" tab) =====================
// One object per patient, in the order they appear in the menu. See EDITING.md for every field.
// Shared "why not" texts used by more than one case are defined just below.

// set: 'classic' (one lesion, textbook story), 'variant' (a lesion already seen, at another severity or stage,
// or on the other side), 'double' (two lesions, or one on both sides), 'messy' (vague history or limited examination).
// answer.side and answer2.side: 'R', 'L' or 'both'. Left-arm lesions go in `left`. A lesion's own `weeks` overrides
// the case's (an old lesion beside a new one). `motorOnly` lesions spare the sensory fibres (multifocal motor neuropathy).
// miss: for two-lesion cases, what shows each lesion when the student misses it.
// start: the arm the study opens on, when the answer has no side (a normal study).

// Teaching additions for the answer panel.
//   pattern: the one-line finding-to-lesion rule to remember (the recall summary).
//   wrong:   for each tempting wrong localisation (ids from LOCS), why the findings in this case argue against it.
const LT_WHY = 'Lower trunk or medial cord: the ulnar SNAP and the dorsal ulnar cutaneous and MABC SNAPs would be low (postganglionic), median C8–T1 muscles (APB, FPL) would be involved, and there would be no focal slowing across the elbow.';
const UT_WRONG = { // a partial upper trunk lesion, judged against the other side
    avul: 'A root avulsion is preganglionic: the SNAPs would be normal, and the rhomboids, serratus anterior and cervical paraspinals would be denervated. Here the SNAPs are lower than on the other side and those muscles are normal.',
    c5: 'A C5 or C6 radiculopathy is preganglionic: the SNAPs would be normal and the paraspinals and rhomboids would be involved. Here the C6 SNAPs are lower than on the other side and those muscles are normal.',
    c6: 'A C5 or C6 radiculopathy is preganglionic: the SNAPs would be normal and the paraspinals and rhomboids would be involved. Here the C6 SNAPs are lower than on the other side and those muscles are normal.',
    lc: 'A lateral cord lesion would spare supraspinatus, infraspinatus and deltoid. Here all three are denervated.',
    pc: 'A posterior cord lesion would spare biceps, supraspinatus and infraspinatus. Here all three are weak.'
};

const ARM_CASES = [
  {
    id: 'cts', title: 'Night-time hand tingling', who: '54-year-old woman', weeks: 35,
    from: 'Family physician', q: 'Numb hand, dropping things. ?Nerve entrapment. Please do nerve conduction studies.',
    hx: 'Eight months of tingling in the right thumb, index and middle fingers that wakes her at night; she shakes the hand to relieve it. Lately she drops things. No neck pain.',
    exam: 'Mild thenar wasting. Strength 5 for shoulder abduction, elbow flexion, elbow extension, wrist flexion, wrist extension, finger flexion and finger abduction. Reduced pinprick on the tips of digits 1–3; the skin over the thenar eminence is normal. Reflexes normal. Tinel and Phalen signs positive at the wrist.',
    lesions: [{ at: 'MEDW', axon: 0.45, dem: 0.68, focal: 35, spread: 0.25, block: 0.1 }], // 0.45 (was 0.25): enough loss for APB to show the reinnervated units the teaching describes
    dx: 'Right median neuropathy at the wrist (carpal tunnel syndrome), moderate: focal demyelination with secondary axon loss.',
    answer: { loc: 'med-wrist', path: ['both', 'demy'] },
    teach: [
      'Prolonged median distal motor latency and median sensory peak latency, with a normal forearm velocity: the slowing lies between the wrist and the hand.',
      'Ulnar motor and sensory studies are normal, so the slowing is focal, not a polyneuropathy.',
      'The median CMAP is low and APB shows large, reinnervated motor units: there is axon loss as well as slowing. Pronator teres and FCR (C6–7, median nerve above the wrist) are normal, which excludes a C6–7 radiculopathy and a proximal median lesion.',
      'The palmar comparison (median minus ulnar peak latency ≥0.4 ms) earns its place in mild cases, when the routine studies are borderline.'
    ],
    key: [['Median motor (APB)', ['ncs:medM']], ['Median sensory', ['ncs:medS', 'ncs:medP']], ['An ulnar study for comparison', ['ncs:ulnM', 'ncs:ulnS', 'ncs:ulnP', 'ncs:ulnFDI']], ['Needle APB', ['emg:APB']], ['A C6–7 muscle outside the median hand territory', ['emg:Pronator teres', 'emg:FCR', 'emg:Triceps', 'emg:Biceps', 'emg:Brachioradialis', 'emg:EDC']]],
    pattern: 'Prolonged median distal motor and sensory latencies, normal forearm velocity, normal ulnar studies and normal proximal median muscles: median neuropathy at the wrist.',
    wrong: {
      c6: 'C6 radiculopathy is preganglionic, so the median SNAP would be normal, and C6 muscles (biceps, brachioradialis, pronator teres) would be denervated. Here the median SNAP is abnormal, the slowing sits between wrist and hand, and pronator teres and FCR are normal.',
      c8: 'A C8 root or lower trunk lesion would also thin the thenar muscles, but median digit-2 fibres (C6–7) are spared in both, so the median SNAP would be normal, and a root lesion causes no focal slowing. Here the median SNAP and distal latencies are abnormal.',
      lt: 'A C8 root or lower trunk lesion would also thin the thenar muscles, but median digit-2 fibres (C6–7) are spared in both, so the median SNAP would be normal. Here the median SNAP and distal latencies are abnormal.',
      pn: 'A polyneuropathy would lower or slow other nerves too. The ulnar motor and sensory studies are normal, so the problem is confined to the median nerve.',
      normal: 'The study is not normal: the median distal latencies are prolonged and the palmar median–ulnar difference is increased.'
    }
  },
  {
    id: 'une', title: 'Numb little finger and a clumsy hand', who: '61-year-old man', weeks: 26,
    from: 'Family physician', q: 'Numb ring and little fingers with a clumsy hand. Please assess.',
    hx: 'Six months of numbness in the right ring and little fingers and on the back of the hand on that side. Trouble with buttons and keys. He drives long distances with his elbow on the window ledge.',
    exam: 'Wasting of the first dorsal interosseous. Strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 5−, wrist extension 5, finger flexion 4+, finger abduction 4−. Froment sign positive. Reduced pinprick on the little finger, the ulnar half of the ring finger and the dorsal ulnar hand; medial forearm normal. Tinel sign at the elbow.',
    lesions: [{ at: 'ULN1', axon: 0.6, dem: 0.65, focal: 40, spread: 0.6, block: 0.35 }],
    dx: 'Right ulnar neuropathy at the elbow: focal demyelination (slowing and partial conduction block across the elbow) with axon loss.',
    answer: { loc: 'uln-elbow', path: ['both', 'demy'] },
    teach: [
      'Ulnar velocity across the elbow is slowed (below 50 m/s, and more than 10 m/s slower than the forearm segment), and the CMAP is smaller above the elbow than below it: the lesion is at the elbow.',
      'The dorsal ulnar cutaneous SNAP is reduced. Its branch leaves the ulnar nerve in the forearm, so the lesion is proximal to the wrist. (In real ulnar neuropathy at the elbow it is often spared, so a normal DUC does not exclude it.)',
      'A normal MABC SNAP and normal APB, EIP and FPL on needle EMG argue against a C8 root or lower trunk lesion.',
      'In real cubital tunnel lesions FCU is often spared (its fascicles are less exposed). This model involves it.'
    ],
    key: [['Ulnar motor with stimulation below and above the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Dorsal ulnar cutaneous or MABC', ['ncs:duc', 'ncs:mabc']], ['A median study', ['ncs:medM', 'ncs:medS']], ['Needle FDI or ADM', ['emg:First dorsal interosseous', 'emg:ADM']], ['A C8 muscle outside the ulnar nerve', ['emg:APB', 'emg:EIP', 'emg:FPL', 'emg:Opponens pollicis', 'emg:EPL']]],
    pattern: 'Slowing and a CMAP drop across the elbow, low ulnar responses, and normal median and C8 muscles outside the ulnar nerve: ulnar neuropathy at the elbow.',
    wrong: {
      c8: 'C8 radiculopathy is preganglionic: the ulnar and dorsal ulnar cutaneous SNAPs would be normal despite the numbness, there would be no focal slowing, and C8 muscles outside the ulnar nerve (APB, EIP, FPL) would be denervated. Here the slowing and block are across the elbow and those muscles are normal.',
      lt: LT_WHY, mc: LT_WHY,
      'uln-wrist': 'A lesion at the wrist would leave the elbow segment normal and spare FCU and FDP 4–5. Here the velocity is slow and the CMAP smaller across the elbow.'
    }
  },
  {
    id: 'c7', title: 'Neck pain into the back of the arm', who: '47-year-old woman', weeks: 7,
    from: 'Family physician', q: 'Neck and arm pain with finger tingling. ?Pinched nerve. Please assess.',
    hx: 'Seven weeks of neck pain radiating down the back of the right arm into the middle finger, worse looking up. Tingling in the middle finger.',
    exam: 'Strength: shoulder abduction 5, elbow flexion 5, elbow extension 4, wrist flexion 4+, wrist extension 4+, finger flexion 5, finger abduction 5. Triceps reflex reduced; biceps and brachioradialis reflexes normal. Reduced pinprick on the middle finger. Spurling sign positive.',
    lesions: [{ at: 'R_C7', axon: 0.55 }],
    dx: 'Right C7 radiculopathy with active denervation.',
    answer: { loc: 'c7', path: ['axonal'] },
    teach: [
      'All conduction studies are normal. Sensory loss with normal SNAPs places the lesion proximal to the dorsal root ganglion.',
      'Fibrillations in triceps, FCR, pronator teres and the finger extensors span the radial and median nerves but share the C7 root.',
      'Fibrillations in the low cervical paraspinals support a root lesion. Paraspinal innervation overlaps several levels, so it does not identify which root.',
      'Normal C5–6 muscles (deltoid, biceps) and C8–T1 muscles (FDI, APB) bound the lesion above and below.'
    ],
    key: [['Median and ulnar studies (motor and sensory)', ['ncs:medM', 'ncs:ulnM', 'ncs:medS', 'ncs:ulnS']], ['Needle triceps', ['emg:Triceps']], ['Another C7 muscle on a different nerve', ['emg:FCR', 'emg:Pronator teres', 'emg:EDC', 'emg:ECU', 'emg:Latissimus dorsi']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1', 'emg:Cervical paraspinals, C5–6']], ['A C5–6 muscle and a C8–T1 muscle', ['emg:Deltoid', 'emg:Biceps', 'emg:First dorsal interosseous', 'emg:APB', 'emg:ADM']]],
    pattern: 'Normal conduction studies and SNAPs despite sensory loss, plus denervation in C7 muscles of different nerves and in the paraspinals: C7 radiculopathy.',
    wrong: {
      c6: 'C6 radiculopathy would weaken biceps, brachioradialis and deltoid and reduce the biceps and brachioradialis reflexes. Here those are normal, and the triceps and wrist and finger extensors are involved with a reduced triceps reflex.',
      c8: 'C8 radiculopathy would weaken the hand intrinsics and finger flexors with ulnar-border numbness. Here the hand is normal and the numbness is in the middle finger.',
      pc: 'A posterior cord lesion is postganglionic, so the superficial radial SNAP would be low, and deltoid would be weak. Here the SNAPs are normal and deltoid is normal.',
      'rad-sg': 'A single radial lesion cannot explain denervation in the median-innervated FCR and pronator teres, or in the paraspinals.'
    }
  },
  {
    id: 'c8', title: 'Weak grip and a numb little finger', who: '58-year-old man', weeks: 12,
    from: 'Spine clinic', q: 'Hand weakness and numbness after neck pain. Root or ulnar nerve?',
    hx: 'Three months of neck and medial scapular pain, then numbness of the right ring and little fingers and weakness gripping and turning keys.',
    exam: 'Strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 4+, wrist extension 5−, finger flexion 4, finger abduction 4. Finger flexor reflex reduced. Reduced pinprick on the little and ring fingers, the ulnar border of the hand and the distal medial forearm. No Tinel sign at the elbow.',
    lesions: [{ at: 'R_C8', axon: 0.6 }],
    dx: 'Right C8 radiculopathy.',
    answer: { loc: 'c8', path: ['axonal'] },
    teach: [
      'Ulnar sensory and dorsal ulnar cutaneous SNAPs are normal despite numbness in their territory: the lesion is proximal to the dorsal root ganglion.',
      'Denervation extends beyond the ulnar nerve to median (APB, FPL) and radial (EIP, EDC) C8 muscles, and to the low cervical paraspinals.',
      'Normal ulnar velocity across the elbow, with no block, argues against ulnar neuropathy at the elbow.',
      'CMAP amplitudes can stay in the normal range: one root supplies only part of each hand muscle.'
    ],
    key: [['Ulnar motor across the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Dorsal ulnar cutaneous or MABC', ['ncs:duc', 'ncs:mabc']], ['Needle an ulnar hand muscle', ['emg:First dorsal interosseous', 'emg:ADM']], ['A C8 muscle on the median or radial nerve', ['emg:APB', 'emg:FPL', 'emg:EIP', 'emg:EPL', 'emg:EDC', 'emg:ECU']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1']]],
    pattern: 'Normal SNAPs despite ulnar-border numbness, plus denervation in C8 muscles of the ulnar, median and radial nerves and the paraspinals: C8 radiculopathy.',
    wrong: {
      'uln-elbow': 'Ulnar neuropathy at the elbow would slow conduction or block across the elbow and spare muscles outside the ulnar nerve. Here conduction across the elbow is normal, and the median (APB, FPL) and radial (EIP) C8 muscles and the paraspinals are denervated.',
      lt: 'A lower trunk or medial cord lesion is postganglionic, so the ulnar and dorsal ulnar cutaneous SNAPs would be low. Here they are normal despite the numbness, which puts the lesion proximal to the dorsal root ganglion.',
      mc: 'A lower trunk or medial cord lesion is postganglionic, so the ulnar and dorsal ulnar cutaneous SNAPs would be low. Here they are normal despite the numbness, which puts the lesion proximal to the dorsal root ganglion.',
      c7: 'C7 radiculopathy would weaken triceps, FCR and pronator teres, with numbness in the middle finger. Here the weakness is in the C8–T1 hand muscles and the numbness is on the ulnar border.',
      'uln-wrist': 'A lesion at the wrist would give a low ulnar SNAP and spare muscles outside the ulnar nerve. Here the SNAP is normal, and APB and EIP are involved.'
    }
  },
  {
    id: 'ut', title: 'Cannot lift the arm after a bike crash', who: '24-year-old man', weeks: 6,
    from: 'Orthopaedics (trauma)', q: 'Arm weakness after a bicycle crash. Please localise and assess severity.',
    hx: 'Six weeks ago he went over the handlebars of his mountain bike and landed on the right shoulder with his head forced to the left. Since then he cannot lift the arm or bend the elbow well. The outer arm and forearm and the thumb feel numb.',
    exam: 'Strength: shoulder abduction 2, elbow flexion 2, elbow extension 4+, wrist flexion 4+, wrist extension 4, finger flexion 5, finger abduction 5. No scapular winging. Biceps and brachioradialis reflexes absent. Reduced sensation over the lateral arm, lateral forearm and thumb.',
    lesions: [{ at: 'UT', axon: 0.8 }],
    dx: 'Right upper trunk brachial plexopathy, axonal (postganglionic).',
    answer: { loc: 'ut', path: ['axonal'] },
    teach: [
      'Low LABC, superficial radial and median digit-2 SNAPs: the lesion is distal to the dorsal root ganglion, in the plexus.',
      "Low musculocutaneous and axillary CMAPs from Erb's point measure the axon loss; compare them with the other side.",
      'Rhomboids (dorsal scapular nerve), serratus anterior (long thoracic nerve) and the cervical paraspinals are normal. Their nerves leave the roots before the trunk forms, so the lesion is at or below the upper trunk.',
      'Supraspinatus and infraspinatus are denervated. The suprascapular nerve arises from the upper trunk itself, so the lesion is at the trunk, not the lateral or posterior cord.'
    ],
    key: [['LABC SNAP', ['ncs:labc']], ['Another C6 SNAP (superficial radial or median digit 2)', ['ncs:radS', 'ncs:medS']], ['Needle deltoid or biceps', ['emg:Deltoid', 'emg:Biceps']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle rhomboids or serratus anterior', ['emg:Rhomboids', 'emg:Serratus anterior']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6']]],
    pattern: 'Low LABC, superficial radial and median digit-2 SNAPs, with denervated C5–6 muscles including supra- and infraspinatus but normal rhomboids, serratus anterior and paraspinals: upper trunk.',
    wrong: {
      avul: 'A root avulsion is preganglionic: the SNAPs would be normal, and the rhomboids, serratus anterior and cervical paraspinals would be denervated. Here the SNAPs are low and those muscles are normal.',
      c5: 'A C5 or C6 radiculopathy is preganglionic: the SNAPs would be normal and the paraspinals, rhomboids and serratus anterior would be involved. Here the SNAPs are low and those muscles are normal.',
      c6: 'A C5 or C6 radiculopathy is preganglionic: the SNAPs would be normal and the paraspinals, rhomboids and serratus anterior would be involved. Here the SNAPs are low and those muscles are normal.',
      lc: 'A lateral cord lesion would weaken biceps and the median-innervated muscles (pronator teres) but would spare supraspinatus, infraspinatus and deltoid. Here all three are denervated.',
      pc: 'A posterior cord lesion would spare biceps, supraspinatus and infraspinatus. Here all three are weak.',
      ssn: 'A single nerve cannot explain weakness across suprascapular, axillary, musculocutaneous and radial (brachioradialis) territories with low SNAPs.',
      axn: 'A single nerve cannot explain weakness across suprascapular, axillary, musculocutaneous and radial (brachioradialis) territories with low SNAPs.',
      mcn: 'A single nerve cannot explain weakness across suprascapular, axillary, musculocutaneous and radial (brachioradialis) territories with low SNAPs.'
    }
  },
  {
    id: 'avul', title: 'Flail shoulder after a motorcycle crash', who: '22-year-old man', weeks: 5,
    from: 'Plastic surgery (brachial plexus clinic)', q: 'Flail shoulder after a motorcycle crash. Please localise before surgical planning.',
    hx: 'Five weeks ago he was thrown from a motorcycle onto his head and right shoulder. The shoulder and elbow have not moved since. The outer arm is numb and he has burning pain in the hand.',
    exam: 'Strength: shoulder abduction 0, elbow flexion 0, elbow extension 4, wrist flexion 4, wrist extension 3, finger flexion 5, finger abduction 5. Mild scapular winging. Biceps and brachioradialis reflexes absent. No sensation over the lateral arm, lateral forearm and thumb. No Horner syndrome.',
    lesions: [{ at: 'R_C5', axon: 0.95 }, { at: 'R_C6', axon: 0.9 }],
    dx: 'Right C5 and C6 root avulsion (preganglionic).',
    answer: { loc: 'avul', path: ['axonal'] },
    teach: [
      'The LABC, superficial radial and median digit-2 SNAPs are normal although the skin they supply is numb. The dorsal root ganglion and its peripheral axons are intact, so the lesion is proximal to the ganglion: root avulsion.',
      'Fibrillations in the cervical paraspinals, rhomboids and serratus anterior place the lesion at the roots, proximal to the dorsal scapular and long thoracic nerves.',
      'Compare with the upper trunk case: the weakness looks the same, but the SNAPs and the proximal muscles separate them. Avulsed roots do not regenerate, so repair needs nerve transfers.'
    ],
    key: [['LABC SNAP', ['ncs:labc']], ['Another C6 SNAP (superficial radial or median digit 2)', ['ncs:radS', 'ncs:medS']], ['Needle deltoid or biceps', ['emg:Deltoid', 'emg:Biceps']], ['Needle rhomboids or serratus anterior', ['emg:Rhomboids', 'emg:Serratus anterior']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6']]],
    pattern: 'Dense C5–6 weakness and numbness with normal SNAPs, plus denervated rhomboids, serratus anterior and paraspinals: root avulsion.',
    wrong: {
      ut: 'An upper trunk lesion gives the same weakness, but it is postganglionic: the LABC, superficial radial and median digit-2 SNAPs would be low, and the rhomboids, serratus anterior and paraspinals would be normal. Here the SNAPs are normal despite no sensation, and those muscles are denervated.',
      c5: 'A compressive single-root radiculopathy rarely causes complete loss of strength and sensation. Complete C5–6 loss after high-energy trauma, with normal SNAPs, means both roots have been pulled from the cord.',
      c6: 'A compressive single-root radiculopathy rarely causes complete loss of strength and sensation. Complete C5–6 loss after high-energy trauma, with normal SNAPs, means both roots have been pulled from the cord.'
    }
  },
  {
    id: 'rad', title: 'Wrist drop after a night out', who: '35-year-old man', weeks: 3,
    from: 'Emergency department', q: 'Wrist drop. Please assess.',
    hx: 'Three weeks ago he woke after a heavy night of drinking with his right arm hooked over the back of a chair. He could not lift the wrist or fingers. The back of the hand near the thumb is numb. Slowly improving.',
    exam: 'Strength: shoulder abduction 5, elbow flexion 4+, elbow extension 5, wrist flexion 5, wrist extension 2, finger flexion 5. With the wrist passively supported, finger abduction is 5. Brachioradialis reflex reduced, triceps reflex normal. Reduced sensation over the dorsal first web space.',
    lesions: [{ at: 'RAD2', axon: 0.08, block: 0.8 }],
    dx: 'Right radial neuropathy at the spiral groove: mainly conduction block (neurapraxia), with minor axon loss.',
    answer: { loc: 'rad-sg', path: ['demy', 'both'] },
    teach: [
      'The radial CMAP is near normal from the forearm and elbow, but most of it disappears with stimulation above the spiral groove: conduction block.',
      'Most of the weakness comes from the block, which usually recovers over weeks to a few months.',
      'The superficial radial SNAP is normal or only slightly reduced: it is stimulated distal to a lesion that has blocked conduction without destroying most axons.',
      'Brachioradialis is involved and triceps is spared: the lesion is below the triceps branches and above the brachioradialis branch, at the spiral groove.',
      'Needle EMG shows reduced recruitment out of proportion to the few fibrillations, the needle sign of conduction block.'
    ],
    key: [['Radial motor with stimulation above and below the spiral groove', ['ncs:radM']], ['Superficial radial SNAP', ['ncs:radS']], ['Needle a radial forearm muscle', ['emg:EDC', 'emg:EIP', 'emg:ECRL', 'emg:ECU', 'emg:EPL']], ['Needle brachioradialis', ['emg:Brachioradialis']], ['Needle triceps', ['emg:Triceps']]],
    pattern: 'A CMAP that falls with stimulation above the spiral groove, triceps spared, brachioradialis involved, a near-normal superficial radial SNAP and reduced recruitment with few fibrillations: radial neuropathy at the spiral groove (conduction block).',
    wrong: {
      pin: 'A posterior interosseous lesion spares brachioradialis, ECRL (wrist extension) and the superficial radial sensory territory. Here brachioradialis is weak, the wrist drops and the dorsal first web space is numb.',
      pc: 'A posterior cord lesion would also weaken deltoid and latissimus dorsi and lower the superficial radial SNAP. Here deltoid and triceps are normal and the conduction block is at the spiral groove.',
      c7: 'C7 radiculopathy would weaken triceps, FCR and pronator teres and reduce the triceps reflex. Here triceps and its reflex are normal and the motor study shows a block above the spiral groove.',
      ut: 'An upper trunk lesion would weaken deltoid and the other shoulder muscles and lower the lateral forearm and thumb SNAPs. Here deltoid is normal, triceps is normal and the block is at the spiral groove.'
    }
  },
  {
    id: 'pin', title: 'Fingers that will not straighten', who: '45-year-old man', weeks: 14,
    from: 'Family physician', q: 'Cannot straighten the fingers. Tendon or nerve? Please assess.',
    hx: 'Over three months he has lost the ability to straighten the fingers and thumb of the right hand. He can still lift the wrist, though it drifts towards the thumb. Aching at the outer elbow. No numbness.',
    exam: 'Strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 4 with radial deviation, finger flexion 5, finger abduction 5 with the fingers supported. Sensation normal. Reflexes normal.',
    lesions: [{ at: 'PIN', axon: 0.75 }],
    dx: 'Right posterior interosseous neuropathy, axonal.',
    answer: { loc: 'pin', path: ['axonal'] },
    teach: [
      'The radial CMAP (EIP) is low from every site with no block: axon loss, not localised by the motor study alone.',
      'The superficial radial SNAP is normal. The sensory branch leaves the radial nerve at the elbow, before the PIN enters the supinator, so a normal SNAP fits a PIN lesion (or a root lesion).',
      'Denervation in EDC, EIP, ECU and EPL with normal brachioradialis and ECRL, whose branches leave above the PIN, and normal triceps.',
      'Wrist extension survives through ECRL and pulls radially because ECU is weak.'
    ],
    key: [['Radial motor (EIP)', ['ncs:radM']], ['Superficial radial SNAP', ['ncs:radS']], ['Needle a PIN muscle', ['emg:EDC', 'emg:EIP', 'emg:ECU', 'emg:EPL']], ['Needle brachioradialis or ECRL', ['emg:Brachioradialis', 'emg:ECRL']], ['Needle triceps', ['emg:Triceps']]],
    pattern: 'A low radial motor amplitude without block, a normal superficial radial SNAP, denervation of the finger and thumb extensors and ECU, and normal brachioradialis, ECRL and triceps: posterior interosseous neuropathy.',
    wrong: {
      'rad-sg': 'A lesion at the spiral groove would also weaken brachioradialis and ECRL (the wrist would drop) and numb the dorsal first web space. Here brachioradialis is normal, wrist extension is preserved and sensation is normal.',
      c7: 'C7 radiculopathy would also weaken triceps, FCR and pronator teres and reduce the triceps reflex. Here triceps and the reflexes are normal.',
      c8: 'C8 radiculopathy would also weaken the hand intrinsics and finger flexors and usually causes sensory symptoms. Here the weakness is confined to the extensors supplied by the posterior interosseous nerve, with no sensory loss.'
    }
  },
  {
    id: 'pc', title: 'Weak arm after a shoulder dislocation', who: '68-year-old woman', weeks: 6,
    from: 'Orthopaedics (fracture clinic)', q: 'Weak arm after a shoulder dislocation. Please assess the nerves.',
    hx: 'Six weeks ago she fell and dislocated her right shoulder forwards. After it was reduced she could not lift the arm sideways or straighten the wrist and fingers. There is a numb patch on the outer shoulder and on the back of the hand.',
    exam: 'Strength: shoulder abduction 2, elbow flexion 4+, elbow extension 3, wrist flexion 5, wrist extension 2, finger flexion 5, finger abduction 5. Triceps reflex reduced. Reduced sensation over the lateral shoulder and the dorsoradial hand.',
    lesions: [{ at: 'PC', axon: 0.7 }],
    dx: 'Right posterior cord brachial plexopathy, axonal.',
    answer: { loc: 'pc', path: ['axonal'] },
    teach: [
      'Denervation in axillary (deltoid), thoracodorsal (latissimus dorsi) and radial (triceps, brachioradialis, wrist and finger extensors) territories: the posterior cord.',
      'Supraspinatus, infraspinatus, biceps and serratus anterior are normal: the lesion is below the trunks and spares the lateral cord.',
      'The superficial radial SNAP is low; LABC, median and ulnar SNAPs are normal.',
      'Latissimus dorsi separates a posterior cord lesion from separate axillary and radial neuropathies.'
    ],
    key: [['Axillary motor', ['ncs:axnM']], ['Radial motor or superficial radial SNAP', ['ncs:radM', 'ncs:radS']], ['Needle deltoid', ['emg:Deltoid']], ['Needle latissimus dorsi', ['emg:Latissimus dorsi']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle biceps', ['emg:Biceps', 'emg:Brachialis']]],
    pattern: 'Denervation in axillary, radial and thoracodorsal muscles with a low superficial radial SNAP, and normal supra- and infraspinatus and biceps: posterior cord.',
    wrong: {
      ut: 'An upper trunk lesion would weaken supraspinatus, infraspinatus and biceps and spare triceps and the wrist and finger extensors. Here the pattern is the reverse.',
      axn: 'An axillary nerve lesion would affect deltoid only. Here triceps, brachioradialis, the wrist and finger extensors and latissimus dorsi are involved too.',
      'rad-sg': 'A radial lesion at the spiral groove spares triceps and deltoid. Here deltoid, triceps and latissimus dorsi are weak, which a single radial lesion cannot explain.',
      c7: 'C7 radiculopathy would spare deltoid and the SNAPs would be normal. Here deltoid is weak and the superficial radial SNAP is low.',
      lc: 'A lateral cord lesion would weaken biceps and the median-innervated muscles. Here biceps is normal and the weakness is in axillary and radial muscles.'
    }
  },
  {
    id: 'na', title: 'Shoulder pain, then weakness', who: '38-year-old man', weeks: 5,
    from: 'Sports medicine', q: 'Shoulder weakness after a spell of severe pain. Please assess.',
    hx: 'Five weeks ago, a week after a flu-like illness, he woke with severe right shoulder pain that kept him awake for ten days. As the pain settled he found he could not lift the arm overhead or pinch with the thumb and index finger.',
    exam: "Strength: shoulder abduction 4+, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 4+, finger abduction 5. Scapular winging. He cannot make an 'OK' sign: the pinch is flat. Sensation normal. Reflexes normal.",
    lesions: [{ at: 'SSN', axon: 0.75 }, { at: 'LTN', axon: 0.6 }, { at: 'AIN', axon: 0.8 }],
    dx: 'Neuralgic amyotrophy (Parsonage–Turner syndrome): right suprascapular, long thoracic and anterior interosseous neuropathies.',
    answer: { loc: 'na', path: ['axonal'] },
    teach: [
      'Routine conduction studies are normal. None of the affected nerves is tested by the median, ulnar or radial studies, and they carry almost no skin sensation.',
      'Denervation is patchy: supraspinatus, infraspinatus, serratus anterior, FPL, FDP 2–3 and pronator quadratus, with normal deltoid, biceps, pronator teres, FCR and paraspinals. No single root, trunk or cord explains it.',
      'Pronator teres and FCR (median nerve above the AIN branch) are normal, so the median lesion is in the AIN.',
      'Severe pain followed by weakness as the pain settles is the typical history.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle serratus anterior', ['emg:Serratus anterior']], ['Needle FPL, FDP 2–3 or pronator quadratus', ['emg:FPL', 'emg:FDP 2–3', 'emg:Pronator quadratus']], ['Needle pronator teres or FCR', ['emg:Pronator teres', 'emg:FCR']], ['Needle deltoid', ['emg:Deltoid']]],
    pattern: 'Normal routine conduction studies, with patchy denervation in suprascapular, long thoracic and anterior interosseous muscles that fit no single root, trunk or cord, after a painful onset: neuralgic amyotrophy.',
    wrong: {
      ut: 'An upper trunk lesion would weaken deltoid and biceps and lower the SNAPs. Here deltoid and biceps are normal, sensation is normal, and the anterior interosseous muscles (FPL, index FDP) lie outside the trunk pattern.',
      c6: 'No single root explains it: supraspinatus, serratus anterior and the anterior interosseous muscles are involved while deltoid, biceps, pronator teres and the paraspinals are normal.',
      c7: 'No single root explains it: supraspinatus, serratus anterior and the anterior interosseous muscles are involved while deltoid, biceps, pronator teres and the paraspinals are normal.',
      ain: 'An anterior interosseous lesion explains the FPL, index FDP and pronator quadratus weakness, but not the denervation of supraspinatus, infraspinatus and serratus anterior.',
      ssn: 'A suprascapular lesion explains supraspinatus and infraspinatus, but not the serratus anterior winging or the weakness of FPL and index FDP.',
      mnd: 'Motor neuron disease is progressive and painless, and spreads over months. Here the onset was a few weeks ago with severe pain, after an illness, and sensation is normal.'
    }
  },
  {
    id: 'guyon', title: 'Weak hand after a cycling tour', who: '42-year-old man', weeks: 9,
    from: 'Family physician', q: 'Weak hand after a cycling trip. Please assess.',
    hx: 'Two months ago he rode a week-long cycling tour leaning on the handlebars. Since then the right hand has been weak and the palm side of the little finger numb. The back of the hand feels normal.',
    exam: 'Strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 5, finger abduction 3. Froment sign positive. Reduced pinprick on the palmar little finger and the ulnar half of the ring finger; dorsal ulnar hand normal. No Tinel sign at the elbow.',
    lesions: [{ at: 'ULNW', axon: 0.6 }],
    dx: 'Right ulnar neuropathy at the wrist (Guyon canal), axonal.',
    answer: { loc: 'uln-wrist', path: ['axonal'] },
    teach: [
      'Low ulnar CMAP and digit-5 SNAP with a normal dorsal ulnar cutaneous SNAP. The dorsal branch leaves the ulnar nerve in the forearm, so a normal DUC places the lesion at the wrist.',
      'No slowing or block across the elbow.',
      'Denervation in FDI and ADM with normal FCU and FDP 4–5, whose branches arise near the elbow.',
      'Recording from FDI as well as ADM helps: lesions of the deep motor branch can spare ADM.'
    ],
    key: [['Ulnar motor across the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Dorsal ulnar cutaneous SNAP', ['ncs:duc']], ['Needle FDI or ADM', ['emg:First dorsal interosseous', 'emg:ADM']], ['Needle FCU or FDP 4–5', ['emg:FCU', 'emg:FDP 4–5']]],
    pattern: 'A low ulnar CMAP and digit-5 SNAP with a normal dorsal ulnar cutaneous SNAP, normal FCU and FDP 4–5, and a normal elbow segment: ulnar neuropathy at the wrist.',
    wrong: {
      'uln-elbow': 'An elbow lesion would slow or block conduction across the elbow, involve FCU and FDP 4–5, and reduce sensation on the dorsal ulnar hand. Here the dorsal ulnar hand is normal, FCU and FDP are 5, and the elbow segment is normal.',
      c8: 'C8 radiculopathy is preganglionic: the digit-5 SNAP would be normal, and C8 muscles outside the ulnar nerve would be denervated. Here the SNAP is low.',
      lt: 'A lower trunk lesion also lowers the ulnar SNAP, but the dorsal ulnar cutaneous and MABC SNAPs would be low and median C8–T1 muscles (APB, FPL) would be weak. Here the dorsal branch is normal.',
      mc: 'A medial cord lesion also lowers the ulnar SNAP, but the dorsal ulnar cutaneous and MABC SNAPs would be low and median C8–T1 muscles (APB, FPL) would be weak. Here the dorsal branch is normal.'
    }
  },
  {
    id: 'normal', title: 'Tingling in all the fingers', who: '33-year-old woman', weeks: 16,
    from: 'Occupational health', q: 'Tingling fingers with computer work. ?Carpal tunnel syndrome.',
    hx: 'Four months of intermittent tingling in all five fingers of the right hand and an ache in the forearm after long days of typing. No weakness and no night waking. No neck pain.',
    exam: 'Strength normal throughout. Pinprick and vibration normal. Reflexes normal and symmetric. Tinel sign negative at the wrist and elbow; Phalen sign equivocal.',
    lesions: [],
    dx: 'Normal study.',
    answer: { loc: 'normal', path: ['none'] },
    teach: [
      'All motor and sensory studies are within reference limits, including a comparison study (median versus ulnar palmar latency) that picks up mild carpal tunnel syndrome missed by the routine studies.',
      'Needle EMG of muscles from several roots and nerves is normal.',
      'A normal study does not exclude a problem too mild to change conduction, but it does exclude axon loss and focal demyelination at the sites tested. The report should say what was tested.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['Ulnar motor and sensory', ['ncs:ulnM', 'ncs:ulnS']], ['A sensitive comparison study (palmar)', ['ncs:medP']], ['Needle at least one hand muscle', ['emg:APB', 'emg:First dorsal interosseous', 'emg:ADM']]],
    pattern: 'Normal motor and sensory studies including the palmar comparison, and normal needle EMG across several roots and nerves: a normal study. The report should say what was tested.',
    wrong: {
      'med-wrist': 'Carpal tunnel syndrome would prolong the median distal motor and sensory latencies or the palmar median–ulnar difference (≥0.4 ms). Here all are within limits.',
      c6: 'Radiculopathy would show fibrillations or reinnervated units on needle EMG in the muscles of the affected root. These muscles are normal.',
      c7: 'Radiculopathy would show fibrillations or reinnervated units on needle EMG in the muscles of the affected root. These muscles are normal.',
      c8: 'Radiculopathy would show fibrillations or reinnervated units on needle EMG in the muscles of the affected root. These muscles are normal.',
      'uln-elbow': 'Ulnar neuropathy at the elbow would slow conduction or reduce the CMAP across the elbow. Both are normal.',
      pn: 'A polyneuropathy would lower the SNAP amplitudes, usually first and most. All SNAPs are normal.'
    }
  },
  // ---------------- classic: one lesion, textbook story ----------------
  {
    id: 'c6', set: 'classic', title: 'Neck pain into the thumb', who: '44-year-old man', weeks: 5,
    from: 'Family physician', q: 'Neck pain radiating into the left arm. Please assess.',
    hx: 'Five weeks of left neck and shoulder pain radiating down the outer forearm into the thumb and index finger, worse turning his head to the left. Tingling in the thumb.',
    exam: 'Left-sided strength: shoulder abduction 5−, elbow flexion 4, elbow extension 5−, forearm pronation 4+, wrist flexion 5, wrist extension 4+, finger flexion 5, finger abduction 5. Biceps and brachioradialis reflexes reduced on the left; triceps reflex normal. Reduced pinprick on the left thumb and index finger. Spurling sign positive on the left. Right-sided strength 5 throughout.',
    lesions: [], left: [{ at: 'R_C6', axon: 0.6 }],
    dx: 'Left C6 radiculopathy with active denervation.',
    answer: { loc: 'c6', path: ['axonal'], side: 'L' },
    teach: [
      'The LABC, superficial radial and median digit-2 SNAPs, all carrying C6 fibres, are normal despite numbness of the thumb: the lesion is proximal to the dorsal root ganglion.',
      'Fibrillations in biceps (musculocutaneous), brachioradialis (radial) and pronator teres (median): C6 muscles on three different nerves.',
      'Fibrillations in the C5–6 paraspinals support a root lesion. Deltoid and triceps, which take only part of their supply from C6, show milder changes.',
      'Normal hand muscles (FDI, APB) and normal ulnar studies bound the lesion below.'
    ],
    key: [['LABC or superficial radial SNAP', ['ncs:labc', 'ncs:radS']], ['Median sensory (digit 2)', ['ncs:medS']], ['Needle biceps or brachioradialis', ['emg:Biceps', 'emg:Brachioradialis']], ['A C6 muscle on another nerve', ['emg:Pronator teres', 'emg:FCR', 'emg:ECRL', 'emg:Supinator']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6']], ['A hand muscle', ['emg:First dorsal interosseous', 'emg:APB', 'emg:ADM']]],
    pattern: 'Normal C6 SNAPs despite thumb numbness, with denervation of C6 muscles on the musculocutaneous, radial and median nerves and in the paraspinals: C6 radiculopathy.',
    wrong: {
      ut: 'An upper trunk lesion is postganglionic: the LABC, superficial radial and median digit-2 SNAPs would be low, and the paraspinals would be normal. Here the SNAPs are normal and the paraspinals are denervated.',
      c5: 'C5 radiculopathy would mainly weaken deltoid, supraspinatus, infraspinatus and the rhomboids, with numbness over the lateral shoulder. Here pronator teres and the wrist extensors are involved and the thumb is numb.',
      c7: 'C7 radiculopathy would weaken triceps and FCR and reduce the triceps reflex, with numbness of the middle finger. Here the biceps and brachioradialis reflexes are reduced and the thumb is numb.',
      'med-wrist': 'Carpal tunnel syndrome would lower or slow the median SNAP and spare biceps, brachioradialis and pronator teres. Here the median SNAP is normal and those muscles are denervated.',
      lc: 'A lateral cord lesion is postganglionic: the LABC and median digit-2 SNAPs would be low, and brachioradialis (posterior cord) and the paraspinals would be normal. Here the SNAPs are normal and brachioradialis and the paraspinals are denervated.'
    }
  },
  {
    id: 'c5', set: 'classic', title: 'Arm will not lift after neck surgery', who: '62-year-old man', weeks: 6,
    from: 'Neurosurgery', q: 'New right arm weakness after cervical decompression. Please assess.',
    hx: 'Six weeks ago he had a posterior cervical decompression for myelopathy. Two days later he found he could not lift the right arm. There was aching over the shoulder but little numbness. The hand symptoms he had before surgery have improved.',
    exam: 'Right-sided strength: shoulder abduction 3, shoulder external rotation 4−, elbow flexion 4, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 5, finger abduction 5. Biceps reflex reduced on the right; the other arm reflexes are brisk, as before surgery. Slightly reduced pinprick over the lateral shoulder.',
    lesions: [{ at: 'R_C5', axon: 0.55 }],
    dx: 'Right C5 radiculopathy (postoperative C5 palsy) with active denervation.',
    answer: { loc: 'c5', path: ['axonal'], side: 'R' },
    teach: [
      'All the routine SNAPs are normal. None of them carries C5 fibres, so they do not separate a C5 root lesion from a plexus lesion on their own; the proximal muscles do.',
      'Fibrillations in the rhomboids (dorsal scapular nerve) and the C5–6 paraspinals, whose nerves leave the root before the plexus: the lesion is at the root.',
      'Deltoid, supraspinatus, infraspinatus and biceps are denervated; pronator teres, triceps and the hand muscles are normal.',
      'C5 palsy is a recognised complication of cervical decompression. Most patients recover over months.'
    ],
    key: [['LABC or superficial radial SNAP (against an upper trunk lesion)', ['ncs:labc', 'ncs:radS']], ['Needle deltoid', ['emg:Deltoid']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle rhomboids', ['emg:Rhomboids']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6']], ['A C7 or C8 muscle', ['emg:Triceps', 'emg:FCR', 'emg:First dorsal interosseous', 'emg:EDC']]],
    pattern: 'Denervation of deltoid, the spinati and biceps, plus the rhomboids and paraspinals, with normal SNAPs: C5 radiculopathy. The rhomboids and paraspinals put it at the root.',
    wrong: {
      ut: 'An upper trunk lesion would lower the LABC and superficial radial SNAPs and spare the rhomboids and paraspinals. Here the SNAPs are normal and the rhomboids and paraspinals are denervated.',
      axn: 'An axillary neuropathy would affect deltoid only. Here supraspinatus, infraspinatus, biceps and the rhomboids are also denervated.',
      ssn: 'A suprascapular neuropathy would affect supraspinatus and infraspinatus only. Here deltoid, biceps and the rhomboids are also denervated.',
      c6: 'C6 radiculopathy would involve pronator teres, brachioradialis and the wrist extensors, with numbness in the thumb. Here those are normal, and the rhomboids (C5 only) are denervated.',
      avul: 'Avulsion follows high-energy traction and gives dense, complete loss. Here the weakness is partial and followed a decompression.'
    }
  },
  {
    id: 'ain', set: 'classic', title: 'Cannot pinch', who: '29-year-old woman', weeks: 10,
    from: 'Family physician', q: 'Weak pinch in the left hand. Please assess.',
    hx: 'Ten weeks ago she found she could not do up earrings or pinch with the left thumb and index finger. A week before that she had an ache in the left forearm. No numbness. No neck pain.',
    exam: "Left-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger abduction 5, thumb abduction 5. Thumb IP flexion 2 and index DIP flexion 2; flexion of the other fingers 5. Pronation with the elbow flexed 4. She cannot make an 'OK' sign: the pinch is flat. No scapular winging. Sensation normal. Reflexes normal.",
    lesions: [], left: [{ at: 'AIN', axon: 0.8 }],
    dx: 'Left anterior interosseous neuropathy, axonal.',
    answer: { loc: 'ain', path: ['axonal'], side: 'L' },
    teach: [
      'Median motor (APB) and sensory studies are normal: the anterior interosseous nerve supplies no skin and does not reach APB.',
      'Fibrillations in FPL, FDP 2–3 and pronator quadratus, with normal pronator teres and FCR (median branches above the AIN) and normal APB.',
      'Needle supraspinatus, infraspinatus and serratus anterior too. Many isolated AIN palsies are a limited form of neuralgic amyotrophy, and denervation elsewhere changes the diagnosis.',
      'The model treats the AIN as one nerve. In real neuralgic amyotrophy the AIN fascicles of the median nerve in the upper arm can be hit, giving the same picture.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['Needle FPL, FDP 2–3 or pronator quadratus', ['emg:FPL', 'emg:FDP 2–3', 'emg:Pronator quadratus']], ['Needle pronator teres or FCR', ['emg:Pronator teres', 'emg:FCR']], ['Needle APB', ['emg:APB']], ['A shoulder girdle muscle (supraspinatus, infraspinatus or serratus anterior)', ['emg:Supraspinatus', 'emg:Infraspinatus', 'emg:Serratus anterior']]],
    pattern: 'Weak thumb IP and index DIP flexion without sensory loss, normal median conduction, and denervation confined to FPL, FDP 2–3 and pronator quadratus: anterior interosseous neuropathy.',
    wrong: {
      'med-wrist': 'Carpal tunnel syndrome would slow the median distal latencies, lower the median SNAP and denervate APB. Here the median studies and APB are normal.',
      na: 'Neuralgic amyotrophy is the main differential and can look exactly like this. Here supraspinatus, infraspinatus and serratus anterior are normal, so only one nerve is involved: name the nerve. An isolated AIN palsy may still be a limited form of neuralgic amyotrophy.',
      c8: 'C8 radiculopathy would also involve APB, the ulnar hand muscles and EIP, with ulnar-border numbness. Here APB and the ulnar muscles are normal and sensation is normal.',
      c7: 'C7 radiculopathy would weaken triceps, FCR and pronator teres. Here those are normal.'
    }
  },
  {
    id: 'axn', set: 'classic', title: 'Weak shoulder after a dislocation', who: '34-year-old man', weeks: 6,
    from: 'Orthopaedics (fracture clinic)', q: 'Persistent shoulder weakness after a dislocation. Please assess.',
    hx: 'Six weeks ago he dislocated his right shoulder forwards playing hockey; it was reduced in the emergency department. Since then he cannot lift the arm out to the side. A patch on the outer upper arm is numb.',
    exam: 'Deltoid wasting on the right. Right-sided strength: shoulder abduction 2 (the movement starts, then stalls), shoulder external rotation 5−, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 5, finger abduction 5. Reflexes normal. Reduced pinprick over the lateral upper arm.',
    lesions: [{ at: 'AXN', axon: 0.8 }],
    dx: 'Right axillary neuropathy, axonal.',
    answer: { loc: 'axn', path: ['axonal'], side: 'R' },
    teach: [
      "The axillary CMAP, recorded from deltoid with stimulation at Erb's point, is much smaller than on the left: axon loss. There is no fixed lower limit, so compare sides.",
      'Fibrillations in deltoid only. Supraspinatus, infraspinatus, biceps, triceps and latissimus dorsi are normal.',
      'The LABC and superficial radial SNAPs are normal. The axillary nerve has no routine sensory study, so the SNAPs only argue against a wider plexus lesion.',
      'The axillary nerve is the nerve most often injured in anterior shoulder dislocation. Teres minor, also supplied by it, is not in this model.'
    ],
    key: [['Axillary motor', ['ncs:axnM']], ['The other arm, for comparison', ['side:other']], ['Needle deltoid', ['emg:Deltoid']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle triceps or latissimus dorsi', ['emg:Triceps', 'emg:Latissimus dorsi', 'emg:Brachioradialis']], ['LABC or superficial radial SNAP', ['ncs:labc', 'ncs:radS']]],
    pattern: 'A low axillary CMAP against the other side and denervation of deltoid alone, with normal spinati, triceps and latissimus dorsi: axillary neuropathy.',
    wrong: {
      pc: 'A posterior cord lesion would also denervate triceps, latissimus dorsi and the wrist and finger extensors and lower the superficial radial SNAP. Here only deltoid is involved.',
      c5: 'C5 radiculopathy would also involve supraspinatus, infraspinatus, biceps, the rhomboids and the paraspinals. Here only deltoid is involved.',
      ut: 'An upper trunk lesion would also denervate supraspinatus, infraspinatus and biceps and lower the LABC and superficial radial SNAPs. Here those are normal.',
      ssn: 'A suprascapular neuropathy weakens supraspinatus and infraspinatus and spares deltoid. Here it is the reverse.'
    }
  },
  {
    id: 'ssn', set: 'classic', title: 'Deep shoulder ache and weak rotation', who: '27-year-old man', weeks: 16,
    from: 'Sports medicine', q: 'Shoulder pain, weakness and wasting. Please assess.',
    hx: 'Four months of a deep ache at the back of the right shoulder. He works as a roofer, lifting overhead all day. He has trouble reaching high shelves and his shoulder tires quickly. No numbness. No neck pain.',
    exam: 'Wasting above and below the spine of the right scapula. Right-sided strength: shoulder abduction 4 (weakest at the start of the movement), shoulder external rotation 3, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 5, finger abduction 5. No scapular winging. Sensation normal. Reflexes normal.',
    lesions: [{ at: 'SSN', axon: 0.7 }],
    dx: 'Right suprascapular neuropathy at or above the suprascapular notch, axonal.',
    answer: { loc: 'ssn', path: ['axonal'], side: 'R' },
    teach: [
      'Routine conduction studies and SNAPs are normal. The suprascapular nerve has no routine sensory study.',
      'Fibrillations in supraspinatus and infraspinatus; deltoid, biceps, the rhomboids and the paraspinals are normal.',
      'Both spinati are involved, so the lesion is at or above the suprascapular notch. A lesion at the spinoglenoid notch (as in volleyball players) spares supraspinatus; this model cannot show that.',
      'Normal deltoid and biceps argue against upper trunk and C5 lesions. A normal serratus anterior makes neuralgic amyotrophy less likely, though it can affect a single nerve.'
    ],
    key: [['Needle supraspinatus', ['emg:Supraspinatus']], ['Needle infraspinatus', ['emg:Infraspinatus']], ['Needle deltoid', ['emg:Deltoid']], ['Needle rhomboids or cervical paraspinals', ['emg:Rhomboids', 'emg:Cervical paraspinals, C5–6']], ['Needle serratus anterior', ['emg:Serratus anterior']], ['LABC or superficial radial SNAP', ['ncs:labc', 'ncs:radS']]],
    pattern: 'Denervation of supraspinatus and infraspinatus only, with normal deltoid, biceps, rhomboids, paraspinals and SNAPs: suprascapular neuropathy.',
    wrong: {
      c5: 'C5 radiculopathy would also involve deltoid, biceps, the rhomboids and the paraspinals. Here those are normal.',
      ut: 'An upper trunk lesion would also involve deltoid and biceps and lower the LABC and superficial radial SNAPs. Here those are normal.',
      axn: 'An axillary neuropathy affects deltoid and spares the spinati. Here it is the reverse.',
      na: 'Neuralgic amyotrophy often involves the suprascapular nerve, but usually after severe pain and often with other nerves. Here the onset was gradual without severe pain, and only one nerve is involved: name the nerve.'
    }
  },
  {
    id: 'mcn', set: 'classic', title: 'Weak elbow bend after weightlifting', who: '31-year-old man', weeks: 8,
    from: 'Sports medicine', q: 'Weak elbow flexion after weight training; biceps tendon intact on ultrasound. Please assess.',
    hx: 'Eight weeks ago, after a hard session of heavy curls and bench press, he noticed the left arm was weak bending the elbow and the outer forearm had gone numb. No neck pain.',
    exam: 'Left biceps wasting. Left-sided strength: shoulder abduction 5, elbow flexion 3 with the forearm supinated and 4 in mid-pronation, elbow extension 5, forearm pronation 5, wrist flexion 5, wrist extension 5, finger flexion 5, finger abduction 5. Biceps reflex absent on the left; brachioradialis reflex normal. Reduced pinprick over the lateral forearm.',
    lesions: [], left: [{ at: 'MCN', axon: 0.75 }],
    dx: 'Left musculocutaneous neuropathy, axonal.',
    answer: { loc: 'mcn', path: ['axonal'], side: 'L' },
    teach: [
      'The LABC SNAP, the sensory end of the musculocutaneous nerve, is lower than on the right: the lesion is postganglionic.',
      'The musculocutaneous CMAP from biceps is smaller than on the right.',
      'Fibrillations in biceps and brachialis with normal brachioradialis (radial C5–6), deltoid and pronator teres: the lesion is in the nerve, not the C5–6 roots or the upper trunk.',
      'Elbow flexion in mid-pronation is relatively preserved by brachioradialis.'
    ],
    key: [['LABC SNAP', ['ncs:labc']], ['Musculocutaneous motor', ['ncs:mcnM']], ['The other arm, for comparison', ['side:other']], ['Needle biceps or brachialis', ['emg:Biceps', 'emg:Brachialis']], ['Needle brachioradialis', ['emg:Brachioradialis']], ['Needle deltoid or pronator teres', ['emg:Deltoid', 'emg:Pronator teres']]],
    pattern: 'A low LABC SNAP and musculocutaneous CMAP, with denervation of biceps and brachialis but normal brachioradialis, deltoid and pronator teres: musculocutaneous neuropathy.',
    wrong: {
      c6: 'C6 radiculopathy is preganglionic, so the LABC SNAP would be normal, and brachioradialis and pronator teres would be denervated. Here the LABC is low and those muscles are normal.',
      ut: 'An upper trunk lesion would also denervate deltoid, the spinati and brachioradialis and lower the superficial radial SNAP. Here those are normal.',
      lc: 'A lateral cord lesion would also denervate pronator teres and FCR and lower the median digit-2 SNAP. Here those are normal.',
      c5: 'C5 radiculopathy would spare the LABC SNAP and involve deltoid and the spinati. Here the LABC is low and deltoid is normal.'
    }
  },
  {
    id: 'lt', set: 'classic', title: 'Hand weak after heart surgery', who: '67-year-old man', weeks: 7,
    from: 'Cardiac surgery', q: 'Left hand weakness and numbness since bypass surgery. Please assess.',
    hx: 'Seven weeks ago he had coronary bypass surgery through a median sternotomy. When he woke, the left hand was weak and the ring and little fingers and the inner forearm were numb. It has improved a little.',
    exam: 'Left-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5−, wrist flexion 4+, wrist extension 4+, finger extension 4, finger flexion 4, finger abduction 3, thumb abduction 3. Finger flexor reflex reduced on the left. Reduced pinprick on the little and ring fingers, the ulnar border of the hand and the medial forearm. No Horner syndrome.',
    lesions: [], left: [{ at: 'LT', axon: 0.6 }],
    dx: 'Left lower trunk brachial plexopathy after median sternotomy, axonal.',
    answer: { loc: 'lt', path: ['axonal'], side: 'L' },
    teach: [
      'Low ulnar, dorsal ulnar cutaneous and MABC SNAPs: the lesion is postganglionic and reaches the MABC, which leaves the plexus at the medial cord, so it is above the ulnar nerve.',
      'The median digit-2 SNAP is normal: its fibres come from C6–7 through the upper and middle trunks.',
      'The median (APB) and ulnar CMAPs are both low. Denervation in ulnar hand muscles, in median C8–T1 muscles (APB, FPL) and in radial C8 muscles (EIP, EDC): all three cords carry these fibres, so the lesion is in the lower trunk.',
      'The paraspinals are normal, which fits a lesion beyond the root. Sternal retraction can stretch the lower plexus over the first rib.'
    ],
    key: [['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['MABC SNAP', ['ncs:mabc']], ['Median sensory (digit 2)', ['ncs:medS']], ['Median and ulnar motor', ['ncs:medM', 'ncs:ulnM', 'ncs:ulnFDI']], ['A radial C8 muscle (EIP, EDC, EPL or ECU)', ['emg:EIP', 'emg:EDC', 'emg:EPL', 'emg:ECU']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1']]],
    pattern: 'Low ulnar, dorsal ulnar and MABC SNAPs with a normal median SNAP, low median and ulnar CMAPs, and denervation of C8–T1 muscles on the median, ulnar and radial nerves with normal paraspinals: lower trunk.',
    wrong: {
      c8: 'C8 radiculopathy is preganglionic: the ulnar, dorsal ulnar cutaneous and MABC SNAPs would be normal, and the paraspinals would be denervated. Here the SNAPs are low and the paraspinals are normal.',
      mc: 'A medial cord lesion spares the posterior cord, so the radial C8 muscles (EIP, EDC) would be normal. Here they are denervated.',
      'uln-elbow': 'An ulnar neuropathy would spare the MABC SNAP and the median and radial muscles, and would usually slow conduction across the elbow. Here the MABC SNAP is low, APB and EIP are denervated and the elbow segment is normal.',
      'med-wrist': 'Carpal tunnel syndrome would lower or slow the median SNAP. Here it is normal.'
    }
  },
  {
    id: 'mc', set: 'classic', title: 'Numb inner arm after a procedure', who: '71-year-old woman', weeks: 5,
    from: 'Cardiology', q: 'Right hand weakness after a catheter procedure. Please assess.',
    hx: 'Five weeks ago she had a cardiac catheterisation through the right axillary artery. A large bruise formed in the armpit. That evening the right hand became weak and the inner forearm and the ring and little fingers went numb.',
    exam: 'Right-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 4+, wrist extension 5, finger extension 5, finger flexion 4−, finger abduction 3, thumb abduction 3. Finger flexor reflex reduced. Reduced pinprick on the ring and little fingers, the ulnar border of the hand and the medial forearm.',
    lesions: [{ at: 'MC', axon: 0.7 }],
    dx: 'Right medial cord brachial plexopathy (compression by an axillary haematoma), axonal.',
    answer: { loc: 'mc', path: ['axonal'], side: 'R' },
    teach: [
      'Low ulnar, dorsal ulnar cutaneous and MABC SNAPs with a normal median digit-2 SNAP: postganglionic, at the medial cord or lower trunk.',
      'Low median (APB) and ulnar CMAPs, with denervation of the ulnar muscles and the median C8–T1 muscles (APB, FPL).',
      'The radial C8 muscles (EIP, EDC) and the radial motor study are normal: the posterior cord is spared, so the lesion is in the medial cord, not the lower trunk.',
      'A haematoma after axillary arterial puncture can compress the cords within the medial brachial fascial compartment; when recognised early it is treated by urgent decompression.'
    ],
    key: [['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['MABC SNAP', ['ncs:mabc']], ['Median sensory (digit 2)', ['ncs:medS']], ['Median motor (APB)', ['ncs:medM']], ['A radial C8 muscle or the radial motor study', ['emg:EIP', 'emg:EDC', 'emg:EPL', 'ncs:radM']], ['Needle an ulnar hand muscle', ['emg:First dorsal interosseous', 'emg:ADM']]],
    pattern: 'Low ulnar, dorsal ulnar and MABC SNAPs, a normal median SNAP, denervation of ulnar and median C8–T1 muscles, and normal radial C8 muscles: medial cord.',
    wrong: {
      lt: 'A lower trunk lesion also involves the posterior division, so EIP, EDC and the radial CMAP would be affected. Here they are normal.',
      'uln-elbow': 'An ulnar neuropathy would spare the MABC SNAP and the median muscles (APB, FPL). Here the MABC SNAP is low and APB is denervated.',
      c8: 'C8 radiculopathy is preganglionic: the SNAPs would be normal, and the radial C8 muscles and paraspinals would be denervated. Here the SNAPs are low and EIP is normal.'
    }
  },
  {
    id: 'lc', set: 'classic', title: 'Weak arm after a stab wound', who: '26-year-old man', weeks: 8,
    from: 'General surgery (trauma)', q: 'Arm weakness after a stab wound below the clavicle. Please localise.',
    hx: 'Eight weeks ago he was stabbed below the right collarbone. The wound was repaired. Since then he has trouble bending the elbow and turning the palm down, and the outer forearm, thumb and index finger are numb.',
    exam: 'Right-sided strength: shoulder abduction 5, elbow flexion 3, elbow extension 5, forearm pronation 3, wrist flexion 4 (weakest with radial deviation), wrist extension 5, finger flexion 5, finger abduction 5, thumb abduction 5. Biceps reflex absent; brachioradialis and triceps reflexes normal. Reduced pinprick on the lateral forearm, thumb and index finger.',
    lesions: [{ at: 'LC', axon: 0.7 }],
    dx: 'Right lateral cord brachial plexopathy, axonal.',
    answer: { loc: 'lc', path: ['axonal'], side: 'R' },
    teach: [
      'Low LABC and median digit-2 SNAPs: postganglionic. The superficial radial SNAP, also C6 but carried by the posterior cord, is normal.',
      'Denervation in biceps (musculocutaneous) and in pronator teres and FCR (median C6–7 fibres, which travel in the lateral cord).',
      'Deltoid, supraspinatus, brachioradialis and triceps are normal: the upper trunk and posterior cord are spared.',
      'APB, supplied by median C8–T1 fibres from the medial cord, and the median motor study are normal.'
    ],
    key: [['LABC SNAP', ['ncs:labc']], ['Median sensory (digit 2)', ['ncs:medS']], ['Superficial radial SNAP', ['ncs:radS']], ['Needle biceps', ['emg:Biceps', 'emg:Brachialis']], ['Needle pronator teres or FCR', ['emg:Pronator teres', 'emg:FCR']], ['Needle deltoid, brachioradialis or supraspinatus', ['emg:Deltoid', 'emg:Brachioradialis', 'emg:Supraspinatus']]],
    pattern: 'Low LABC and median digit-2 SNAPs with a normal superficial radial SNAP, and denervation of biceps, pronator teres and FCR with normal deltoid, spinati and brachioradialis: lateral cord.',
    wrong: {
      ut: 'An upper trunk lesion would also lower the superficial radial SNAP and denervate deltoid, the spinati and brachioradialis. Here those are normal.',
      c6: 'C6 radiculopathy is preganglionic: the LABC and median SNAPs would be normal, and brachioradialis and the paraspinals would be denervated. Here the SNAPs are low and brachioradialis is normal.',
      mcn: 'A musculocutaneous neuropathy would spare pronator teres, FCR and the median SNAP. Here they are abnormal.',
      'med-wrist': 'Carpal tunnel syndrome would spare pronator teres, FCR, biceps and the LABC SNAP. Here they are abnormal.'
    }
  },
  {
    id: 'mmn', set: 'classic', title: 'Slowly weakening hand, no numbness', who: '41-year-old man', weeks: 78,
    from: 'Family physician', q: 'Progressive right hand weakness. Please assess.',
    hx: 'Eighteen months of slowly worsening weakness of the right hand: he fumbles coins and cannot spread his fingers. Occasional cramps and twitching in the hand. No numbness, no pain, no change in speech or swallowing.',
    exam: 'Wasting of the right first dorsal interosseous. Right-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 5 (including ring and little DIP), finger abduction 3, thumb abduction 5. Froment sign positive. A few fasciculations in the hand. Reflexes normal; no Hoffmann sign. Sensation normal, including vibration.',
    lesions: [{ at: 'ULNF', axon: 0.25, block: 0.7, motorOnly: true }],
    dx: 'Multifocal motor neuropathy: partial motor conduction block in the right ulnar nerve in the forearm, away from the entrapment sites, with normal sensory conduction through the same segment.',
    answer: { loc: 'mmn', path: ['demy', 'both'], side: 'R' },
    teach: [
      'The ulnar CMAP is normal at the wrist but falls by about two thirds with stimulation below the elbow, with no further drop across the elbow: conduction block in the forearm, not at the elbow or the wrist.',
      'The ulnar digit-5 and dorsal ulnar cutaneous SNAPs are normal. The sensory fibres run through the same forearm segment, so the block spares sensory axons: a motor neuropathy.',
      'Needle FDI shows reduced recruitment with few or no fibrillations: most of the weakness is block, not axon loss.',
      'FCU and FDP 4–5, whose branches leave above the block, are normal. Real MMN is often multifocal: test other nerves and the other side, and check anti-GM1 antibodies. It responds to IVIG.'
    ],
    key: [['Ulnar motor at the wrist, below and above the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Dorsal ulnar cutaneous SNAP', ['ncs:duc']], ['Needle FDI or ADM', ['emg:First dorsal interosseous', 'emg:ADM']], ['Needle FCU or FDP 4–5', ['emg:FCU', 'emg:FDP 4–5']], ['Another motor nerve (median)', ['ncs:medM']]],
    pattern: 'Motor conduction block in a segment away from entrapment sites, normal SNAPs across the same segment, and reduced recruitment out of proportion to fibrillations: multifocal motor neuropathy.',
    wrong: {
      'uln-elbow': 'Ulnar neuropathy at the elbow would slow or block conduction across the elbow and lower the ulnar SNAP. Here the elbow segment is normal, the block is in the forearm and the SNAPs are normal.',
      'uln-wrist': 'A lesion at the wrist would prolong the distal latency or lower the CMAP from the wrist. Here the wrist response is normal and the drop is between the wrist and the elbow.',
      mnd: 'Motor neuron disease causes no conduction block and gives fibrillations and fasciculations in many muscles, often with upper motor neuron signs. Here there is a focal block, few fibrillations and no upper motor neuron signs.',
      c8: 'C8 radiculopathy causes no conduction block along the nerve and would involve APB, EIP and the paraspinals. Here there is a focal block and those muscles are normal.'
    }
  },

  // ---------------- same lesion, different picture: severity, stage or side ----------------
  {
    id: 'cts-mild', set: 'variant', title: 'Tingling hand at night', who: '38-year-old woman', weeks: 20,
    from: 'Family physician', q: 'Night-time hand tingling. Please assess.',
    hx: 'Five months of tingling in the left hand at night, mostly in the thumb, index and middle fingers. It wakes her two or three nights a week and settles when she shakes the hand. She works as a dental hygienist. No weakness.',
    exam: 'Strength 5 throughout both arms. Pinprick and vibration normal. Reflexes normal. Phalen sign positive at 40 seconds on the left; Tinel sign negative.',
    lesions: [], left: [{ at: 'MEDW', dem: 0.45, focal: 35, spread: 0.25 }],
    dx: 'Left median neuropathy at the wrist (carpal tunnel syndrome), mild: focal slowing only, shown by the palmar comparison.',
    answer: { loc: 'med-wrist', path: ['demy', 'both'], side: 'L' },
    teach: [
      'The median distal motor latency and digit-2 sensory peak latency are at the upper end of normal.',
      'The palmar comparison shows it: the median palmar peak latency is 0.4 ms or more longer than the ulnar over the same 8 cm. Comparing two nerves in the same hand cancels out temperature and age.',
      'APB is normal on needle EMG: no axon loss.',
      'When the routine median studies are normal and the story is typical, do a comparison study before calling the study normal.'
    ],
    key: [['Median motor (APB)', ['ncs:medM']], ['Median sensory', ['ncs:medS']], ['Median palmar', ['ncs:medP']], ['Ulnar palmar, for the comparison', ['ncs:ulnP']], ['Needle APB', ['emg:APB']]],
    pattern: 'Borderline routine median latencies with a median–ulnar palmar difference of 0.4 ms or more and a normal APB: mild carpal tunnel syndrome.',
    wrong: {
      normal: 'The routine studies are within limits, but the median palmar peak latency is at least 0.4 ms longer than the ulnar: that difference is abnormal.',
      c6: 'C6 radiculopathy would leave the median sensory and palmar studies normal, because the lesion is proximal to the dorsal root ganglion.',
      pn: 'A polyneuropathy would affect the ulnar studies too. Here the ulnar palmar latency is normal and the slowing is confined to the median nerve at the wrist.'
    }
  },
  {
    id: 'cts-severe', set: 'variant', title: 'Numb, wasted hand', who: '74-year-old man', weeks: 60,
    from: 'Plastic surgery', q: 'Thenar wasting. Please grade severity before surgery.',
    hx: 'More than a year of constant numbness of the right thumb, index and middle fingers. The night waking he had for years has stopped, but he cannot do up buttons and has noticed the base of the thumb wasting.',
    exam: 'Marked right thenar wasting. Right-sided strength: shoulder, elbow and wrist 5, finger flexion 5, finger abduction 5, thumb abduction 3, thumb opposition 3. Reduced pinprick and two-point discrimination on the tips of digits 1–3; the skin over the thenar eminence is normal. Reflexes normal. Tinel sign positive at the wrist.',
    lesions: [{ at: 'MEDW', axon: 0.92, dem: 0.62, focal: 35, spread: 0.3 }],
    dx: 'Right median neuropathy at the wrist (carpal tunnel syndrome), severe: marked axon loss with focal slowing.',
    answer: { loc: 'med-wrist', path: ['both', 'demy'], side: 'R' },
    teach: [
      'The median CMAP from APB is very low with a prolonged distal latency, and the digit-2 SNAP is barely recordable: severe, with axon loss.',
      'The median forearm velocity is normal or only slightly slowed, which fits loss of the fastest fibres, not a lesion above the wrist.',
      'APB shows fibrillations and large reinnervated units. Pronator teres, FCR and the ulnar studies are normal.',
      'Night symptoms often fade as carpal tunnel syndrome becomes severe. Severe changes predict slower and less complete recovery after release.'
    ],
    key: [['Median motor (APB)', ['ncs:medM']], ['Median sensory', ['ncs:medS', 'ncs:medP']], ['An ulnar study for comparison', ['ncs:ulnM', 'ncs:ulnS', 'ncs:ulnP']], ['Needle APB', ['emg:APB']], ['A median muscle above the wrist (pronator teres or FCR)', ['emg:Pronator teres', 'emg:FCR']], ['A C8–T1 muscle outside the median nerve', ['emg:First dorsal interosseous', 'emg:ADM', 'emg:EIP']]],
    pattern: 'Very low median CMAP and SNAP with a prolonged distal latency, normal ulnar studies, and denervation of APB only: severe carpal tunnel syndrome.',
    wrong: {
      c8: 'C8 radiculopathy can waste the thenar muscles, but the median digit-2 SNAP carries C6–7 fibres and would be normal, and the ulnar hand muscles would be involved. Here the median SNAP is nearly absent and FDI is normal.',
      lt: 'A lower trunk lesion would lower the ulnar and MABC SNAPs and denervate the ulnar hand muscles. Here they are normal, and the median SNAP, which the lower trunk does not carry, is nearly absent.',
      mnd: 'Motor neuron disease spares the SNAPs. Here the median SNAP is nearly absent and the changes are confined to the median nerve below the wrist.',
      pn: 'A polyneuropathy would affect the ulnar nerve too. Here the ulnar studies are normal.'
    }
  },
  {
    id: 'une-mild', set: 'variant', title: 'Tingling little finger on the phone', who: '45-year-old man', weeks: 12,
    from: 'Family physician', q: 'Intermittent tingling of the ring and little fingers. Please assess.',
    hx: 'Three months of tingling in the left ring and little fingers that comes on when he holds his phone to his ear or sleeps with the arm bent, and settles when he straightens the elbow. No weakness.',
    exam: 'Strength 5 throughout, including finger abduction. Froment sign negative. Sensation normal at rest. Reflexes normal. Tinel sign at the left cubital tunnel; holding the elbow flexed reproduces the tingling within a minute.',
    lesions: [], left: [{ at: 'ULN1', dem: 0.45, focal: 40, spread: 0.4, block: 0.12 }],
    dx: 'Left ulnar neuropathy at the elbow, mild: focal slowing across the elbow without axon loss.',
    answer: { loc: 'uln-elbow', path: ['demy', 'both'], side: 'L' },
    teach: [
      'Ulnar velocity across the elbow is below 50 m/s and more than 10 m/s slower than the forearm segment; the forearm velocity, distal latency and amplitudes are normal.',
      'The CMAP falls by less than 20% across the elbow: slowing without significant block.',
      'The ulnar SNAP and needle FDI are normal: no axon loss.',
      'Recording from FDI as well as ADM raises the yield. The elbow should be flexed during the study so the measured distance matches the nerve.'
    ],
    key: [['Ulnar motor with stimulation below and above the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Needle FDI', ['emg:First dorsal interosseous']], ['A median study', ['ncs:medM', 'ncs:medS']]],
    pattern: 'Ulnar velocity across the elbow below 50 m/s and more than 10 m/s slower than the forearm, with normal amplitudes and needle EMG: mild ulnar neuropathy at the elbow.',
    wrong: {
      normal: 'The across-elbow velocity is below 50 m/s and more than 10 m/s slower than the forearm segment: that is abnormal focal slowing.',
      c8: 'C8 radiculopathy causes no focal slowing along the nerve. Here the slowing is confined to the elbow segment.',
      'uln-wrist': 'A lesion at the wrist would leave the elbow segment normal. Here the slowing is across the elbow.'
    }
  },
  {
    id: 'une-ax', set: 'variant', title: 'Clawed hand years after an elbow fracture', who: '69-year-old man', weeks: 40,
    from: 'Orthopaedics', q: 'Hand wasting and numbness; old elbow fracture. Please localise.',
    hx: 'He broke his right elbow as a child, and it has never straightened fully. Over nine months the ring and little fingers have gone numb, including on the back of the hand, and the hand has become weak and thin.',
    exam: 'Right elbow valgus with a fixed flexion deformity. Wasting of the first dorsal interosseous and hypothenar muscles; clawing of the ring and little fingers. Right-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 4 (weakest with ulnar deviation), finger flexion 4 (ring and little DIP 3), finger abduction 2, thumb abduction 5. Froment sign positive. Reduced pinprick on the little finger, the ulnar half of the ring finger and the dorsal ulnar hand; medial forearm normal.',
    lesions: [{ at: 'ULN1', axon: 0.85 }],
    dx: 'Right ulnar neuropathy at the elbow (tardy ulnar palsy), severe and axonal: no focal slowing or block, localised by the muscles and the dorsal ulnar cutaneous SNAP.',
    answer: { loc: 'uln-elbow', path: ['axonal'], side: 'R' },
    teach: [
      'Ulnar CMAPs are low from every site, the ulnar and dorsal ulnar cutaneous SNAPs are very low, and the velocity across the elbow is normal: pure axon loss, which does not localise by itself.',
      'The dorsal ulnar cutaneous SNAP is low and FCU and FDP 4–5 are denervated: the lesion is above their branches, at or above the elbow.',
      'A normal MABC SNAP and normal APB, FPL and EIP exclude the medial cord, lower trunk and C8 root.',
      'When axon loss is severe, the focal slowing that would localise the lesion may not be measurable. The old elbow fracture and imaging point to the elbow; short-segment (inching) studies sometimes find a residual focal change.'
    ],
    key: [['Ulnar motor across the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Dorsal ulnar cutaneous SNAP', ['ncs:duc']], ['MABC SNAP', ['ncs:mabc']], ['Needle FCU or FDP 4–5', ['emg:FCU', 'emg:FDP 4–5']], ['A C8 muscle outside the ulnar nerve', ['emg:APB', 'emg:EIP', 'emg:FPL']]],
    pattern: 'Low ulnar motor and sensory responses without focal slowing, a low dorsal ulnar cutaneous SNAP, and denervated FCU and FDP 4–5 with normal median and radial C8 muscles: severe axonal ulnar neuropathy at or above the elbow.',
    wrong: {
      'uln-wrist': 'A lesion at the wrist would spare the dorsal ulnar cutaneous SNAP, FCU and FDP 4–5. Here all three are abnormal.',
      lt: 'A lower trunk or medial cord lesion would lower the MABC SNAP and denervate the median C8–T1 muscles (APB, FPL). Here the MABC SNAP, APB and FPL are normal.',
      mc: 'A lower trunk or medial cord lesion would lower the MABC SNAP and denervate the median C8–T1 muscles (APB, FPL). Here the MABC SNAP, APB and FPL are normal.',
      c8: 'C8 radiculopathy is preganglionic: the ulnar and dorsal ulnar cutaneous SNAPs would be normal, and APB, EIP and the paraspinals would be denervated. Here the SNAPs are very low and those muscles are normal.',
      mnd: 'Motor neuron disease spares the SNAPs and spreads beyond one nerve. Here the ulnar SNAPs are very low and the changes are confined to the ulnar nerve.'
    }
  },
  {
    id: 'c7-chronic', set: 'variant', title: 'Old neck problem, still weak', who: '59-year-old man', weeks: 104,
    from: 'Family physician', q: 'Old neck problem with residual arm weakness. Is there ongoing nerve damage?',
    hx: 'Two years ago he had severe right neck pain running down the back of the arm into the middle finger. The pain settled within three months without surgery, but the arm has stayed a little weak pushing up from a chair. Nothing new.',
    exam: 'Mild right triceps wasting. Right-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 4+, wrist flexion 5−, wrist extension 5−, finger flexion 5, finger abduction 5. Triceps reflex reduced on the right. Sensation normal. Spurling sign negative.',
    lesions: [{ at: 'R_C7', axon: 0.5 }],
    dx: 'Right C7 radiculopathy, chronic and stable: reinnervated motor units without active denervation.',
    answer: { loc: 'c7', path: ['axonal'], side: 'R' },
    teach: [
      'Conduction studies and SNAPs are normal, as in any radiculopathy.',
      'Triceps, FCR and pronator teres show large, long-duration motor units without fibrillations: chronic reinnervation without ongoing axon loss.',
      'The paraspinals are often normal at this stage because they reinnervate early, so normal paraspinals do not exclude an old radiculopathy.',
      'The distribution (C7 muscles on the radial and median nerves, with normal C5–6 and C8–T1 muscles) still localises the old lesion. No fibrillations answers the referral question: no active denervation.'
    ],
    key: [['Median and ulnar studies', ['ncs:medM', 'ncs:ulnM', 'ncs:medS', 'ncs:ulnS']], ['Needle triceps', ['emg:Triceps']], ['Another C7 muscle on a different nerve', ['emg:FCR', 'emg:Pronator teres', 'emg:EDC', 'emg:Latissimus dorsi']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1']], ['A C5–6 muscle and a C8–T1 muscle', ['emg:Deltoid', 'emg:Biceps', 'emg:First dorsal interosseous', 'emg:APB']]],
    pattern: 'Normal conduction studies, and large stable motor units without fibrillations in C7 muscles of different nerves: chronic C7 radiculopathy without active denervation.',
    wrong: {
      normal: 'Normal conduction studies do not make a normal study: the needle EMG shows large, long-duration motor units in C7 muscles, the trace of old axon loss.',
      mnd: 'Motor neuron disease shows active denervation (fibrillations, fasciculations) in many roots and regions and progresses. Here the changes are chronic, confined to C7 and stable for two years.',
      'rad-sg': 'A radial lesion cannot explain changes in FCR and pronator teres, which are median-innervated.',
      c6: 'C6 radiculopathy would involve biceps, brachioradialis and deltoid. Here those are normal and triceps is involved.'
    }
  },
  {
    id: 'c8-early', set: 'variant', title: 'Neck pain and a clumsy left hand', who: '51-year-old woman', weeks: 4,
    from: 'Spine clinic', q: 'Neck pain and left hand weakness. Please assess.',
    hx: 'Four weeks of left neck and inner shoulder-blade pain after lifting a heavy box, then tingling along the ulnar border of the left hand and forearm and a weak grip.',
    exam: 'Left-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5−, wrist flexion 5−, wrist extension 5, finger extension 4+, finger flexion 4+, finger abduction 4, thumb abduction 4+. Finger flexor reflex reduced on the left. Reduced pinprick on the little finger, the ulnar border of the hand and the distal medial forearm. No Tinel sign at the elbow.',
    lesions: [], left: [{ at: 'R_C8', axon: 0.5 }],
    dx: 'Left C8 radiculopathy, early: fibrillations before reinnervation.',
    answer: { loc: 'c8', path: ['axonal'], side: 'L' },
    teach: [
      'At four weeks, fibrillations and positive sharp waves are present but the motor units are still normal in size: collateral sprouting has not yet begun. Reduced recruitment of normal units is the other early sign.',
      'The ulnar, dorsal ulnar cutaneous and MABC SNAPs are normal despite numbness in their territory: preganglionic.',
      'Denervation in ulnar (FDI), median (APB, FPL) and radial (EIP) C8 muscles and the low cervical paraspinals.',
      'In the first two weeks fibrillations may not have appeared yet, and a study can look normal apart from reduced recruitment.'
    ],
    key: [['Ulnar motor across the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Dorsal ulnar cutaneous or MABC', ['ncs:duc', 'ncs:mabc']], ['Needle an ulnar hand muscle', ['emg:First dorsal interosseous', 'emg:ADM']], ['A C8 muscle on the median or radial nerve', ['emg:APB', 'emg:FPL', 'emg:EIP', 'emg:EPL', 'emg:EDC', 'emg:ECU']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1']]],
    pattern: 'Normal SNAPs despite ulnar-border numbness, with fibrillations but normal-sized motor units in C8 muscles of several nerves and the paraspinals: early C8 radiculopathy.',
    wrong: {
      'uln-elbow': 'Ulnar neuropathy at the elbow would slow conduction or block across the elbow, lower the ulnar SNAP, and spare muscles outside the ulnar nerve. Here conduction is normal, the SNAP is normal, and APB, EIP and the paraspinals are denervated.',
      lt: 'A lower trunk or medial cord lesion is postganglionic, so the ulnar, dorsal ulnar cutaneous and MABC SNAPs would be low. Here they are normal despite the numbness.',
      mc: 'A lower trunk or medial cord lesion is postganglionic, so the ulnar, dorsal ulnar cutaneous and MABC SNAPs would be low. Here they are normal despite the numbness.',
      c7: 'C7 radiculopathy would weaken triceps, FCR and pronator teres, with numbness of the middle finger. Here the weakness is in the hand and the numbness is on the ulnar border.'
    }
  },
  {
    id: 'rad-fx', set: 'variant', title: 'Wrist drop after a broken arm', who: '19-year-old man', weeks: 10,
    from: 'Orthopaedics (fracture clinic)', q: 'Wrist drop after a humeral fracture, no recovery at 10 weeks. Please assess.',
    hx: 'Ten weeks ago he broke the shaft of his left humerus snowboarding; it was treated in a brace. Since the injury he cannot lift the left wrist or fingers, and the back of the hand near the thumb is numb. No improvement so far.',
    exam: 'Left-sided strength: shoulder abduction 5, elbow flexion 4+ in mid-pronation, elbow extension 5, wrist flexion 5, wrist extension 1, finger extension 0. With the wrist supported, finger abduction 5. Brachioradialis reflex absent; triceps reflex normal. Reduced pinprick over the dorsal first web space.',
    lesions: [], left: [{ at: 'RAD2', axon: 0.75 }],
    dx: 'Left radial neuropathy at the spiral groove after a humeral shaft fracture, axonal.',
    answer: { loc: 'rad-sg', path: ['axonal'], side: 'L' },
    teach: [
      'The radial CMAP is low from every site with no drop above the spiral groove: axon loss, not block. Compare the right side.',
      'The superficial radial SNAP is low: the sensory axons are interrupted too, distal to the dorsal root ganglion.',
      'Brachioradialis, ECRL and the finger extensors are denervated and triceps is normal: the lesion lies between the triceps branches and the brachioradialis branch, at the spiral groove.',
      'Compare the patient who woke with a wrist drop after a night out: same site, but there the motor study showed conduction block and the outlook was better. Axon loss recovers by regrowth, so the study is repeated to look for reinnervation, which appears in brachioradialis first.'
    ],
    key: [['Radial motor with stimulation above and below the spiral groove', ['ncs:radM']], ['Superficial radial SNAP', ['ncs:radS']], ['Needle a radial forearm muscle', ['emg:EDC', 'emg:EIP', 'emg:ECRL', 'emg:ECU', 'emg:EPL']], ['Needle brachioradialis', ['emg:Brachioradialis']], ['Needle triceps', ['emg:Triceps']], ['The other arm, for comparison', ['side:other']]],
    pattern: 'A low radial CMAP from every site without block, a low superficial radial SNAP, denervated brachioradialis and wrist extensors and a normal triceps: axonal radial neuropathy at the spiral groove.',
    wrong: {
      pin: 'A posterior interosseous lesion spares brachioradialis, ECRL and the superficial radial SNAP. Here all three are abnormal.',
      pc: 'A posterior cord lesion would also involve deltoid, latissimus dorsi and triceps. Here they are normal.',
      c7: 'C7 radiculopathy would spare the superficial radial SNAP and involve triceps and FCR. Here the SNAP is low and triceps is normal.'
    }
  },
  {
    id: 'ut-ruck', set: 'variant', title: 'Arm weak after a long hike', who: '23-year-old woman', weeks: 4,
    from: 'Sports medicine', q: 'Left arm weakness after a hiking trip. Please assess.',
    hx: 'Four weeks ago she carried a heavy pack with thin straps for two days on a hiking trip. Afterwards the left arm was weak lifting and bending, and the outer arm and thumb felt numb. No neck pain.',
    exam: 'Left-sided strength: shoulder abduction 3, shoulder external rotation 4, elbow flexion 3, elbow extension 5, wrist flexion 5, wrist extension 4+, finger flexion 5, finger abduction 5. No scapular winging. Biceps and brachioradialis reflexes reduced on the left. Reduced pinprick over the lateral arm, lateral forearm and thumb.',
    lesions: [], left: [{ at: 'UT', axon: 0.55 }],
    dx: 'Left upper trunk brachial plexopathy (rucksack palsy), axonal.',
    answer: { loc: 'ut', path: ['axonal'], side: 'L' },
    teach: [
      'The LABC, superficial radial and median digit-2 SNAPs are about half the size of the right: postganglionic. A partial lesion can leave SNAPs inside the normal range, so compare sides.',
      'Fibrillations in deltoid, the spinati, biceps and brachioradialis with normal-sized motor units: four weeks is too early for reinnervation.',
      'Normal rhomboids, serratus anterior and paraspinals place the lesion below the roots.',
      'Rucksack palsy is compression of the upper trunk by the strap. Most patients recover over weeks to months.'
    ],
    key: [['LABC SNAP', ['ncs:labc']], ['The right arm, for comparison', ['side:other']], ['Needle deltoid or biceps', ['emg:Deltoid', 'emg:Biceps']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle rhomboids or serratus anterior', ['emg:Rhomboids', 'emg:Serratus anterior']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6']]],
    pattern: 'C6 SNAPs lower than on the other side, denervation of C5–6 muscles including the spinati, and normal rhomboids, serratus anterior and paraspinals: upper trunk.',
    wrong: UT_WRONG
  },
  {
    id: 'na-l', set: 'variant', title: 'Winging after severe shoulder pain', who: '45-year-old woman', weeks: 8,
    from: 'General surgery', q: 'Left shoulder weakness and winging after surgery. Please assess.',
    hx: 'Eight weeks ago, ten days after an uncomplicated operation, she woke with severe left shoulder and neck pain that lasted two weeks and needed opioids. As the pain eased, the shoulder became weak and the shoulder blade began to stick out.',
    exam: 'Left-sided strength: shoulder abduction 3, shoulder external rotation 4, elbow flexion 5, elbow extension 5, wrist and hand 5. Marked medial scapular winging when she pushes against a wall. Deltoid wasting. A small numb patch over the lateral shoulder. Reflexes normal.',
    lesions: [], left: [{ at: 'LTN', axon: 0.8 }, { at: 'AXN', axon: 0.6 }, { at: 'SSN', axon: 0.4 }],
    dx: 'Neuralgic amyotrophy (Parsonage–Turner syndrome): left long thoracic, axillary and suprascapular neuropathies.',
    answer: { loc: 'na', path: ['axonal'], side: 'L' },
    teach: [
      'The routine conduction studies are normal; the axillary CMAP is lower than on the right.',
      'Fibrillations in serratus anterior, deltoid, supraspinatus and infraspinatus, with normal biceps, brachioradialis, rhomboids and paraspinals: three nerves, not one root or trunk.',
      'Normal LABC and superficial radial SNAPs argue against an upper trunk lesion.',
      'Surgery, infection, vaccination and childbirth are recognised triggers. The long thoracic nerve is among the nerves most often involved.'
    ],
    key: [['Axillary motor', ['ncs:axnM']], ['LABC or superficial radial SNAP', ['ncs:labc', 'ncs:radS']], ['Needle serratus anterior', ['emg:Serratus anterior']], ['Needle deltoid', ['emg:Deltoid']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle biceps or rhomboids', ['emg:Biceps', 'emg:Rhomboids']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6']]],
    pattern: 'Patchy denervation of serratus anterior, deltoid and the spinati that fits no single root or trunk, with normal SNAPs, after severe pain: neuralgic amyotrophy.',
    wrong: {
      ut: 'An upper trunk lesion would also denervate biceps and brachioradialis, lower the LABC and superficial radial SNAPs, and spare serratus anterior. Here biceps and the SNAPs are normal and serratus anterior is denervated.',
      c5: 'C5 radiculopathy would also involve the rhomboids, biceps and paraspinals. Here they are normal.',
      axn: 'An axillary neuropathy explains deltoid, not the winging or the spinati.',
      ssn: 'A suprascapular neuropathy explains the spinati, not deltoid or the winging.'
    }
  },

  // ---------------- two lesions, or one lesion on both sides ----------------
  {
    id: 'cts-c7', set: 'double', title: 'Night tingling, then neck pain', who: '56-year-old woman', weeks: 10,
    from: 'Family physician', q: 'Hand tingling, and now neck and arm pain. Please assess.',
    hx: 'Two years of tingling in the right thumb, index and middle fingers that wakes her at night. Ten weeks ago new neck pain started, running down the back of the right arm, and the arm now feels weak pushing up from a chair.',
    exam: 'Mild right thenar wasting. Right-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 4, wrist flexion 4+, wrist extension 4+, finger flexion 5, finger abduction 5, thumb abduction 4+. Triceps reflex reduced. Reduced pinprick on the tips of digits 1–3; the thenar eminence is normal. Phalen and Spurling signs positive.',
    lesions: [{ at: 'MEDW', axon: 0.5, dem: 0.65, focal: 35, spread: 0.25, block: 0.05, weeks: 104 }, { at: 'R_C7', axon: 0.55 }],
    dx: 'Two lesions on the right: carpal tunnel syndrome (focal slowing with axon loss) and a recent C7 radiculopathy with active denervation.',
    answer: { loc: 'med-wrist', path: ['both', 'demy'], side: 'R' },
    answer2: { loc: 'c7', path: ['axonal'], side: 'R' },
    teach: [
      'Prolonged median distal latencies with normal ulnar studies: carpal tunnel syndrome. It explains the thenar wasting and night tingling, but not weak triceps or a reduced triceps reflex.',
      'Fibrillations in triceps, FCR, pronator teres and the low cervical paraspinals: C7 radiculopathy. The median SNAP is abnormal because of the wrist lesion; a root lesion would have left it normal, so only the needle EMG shows the root.',
      'APB shows chronic reinnervation (large units) while the C7 muscles show active denervation: the two lesions are of different ages.',
      'Whether a root lesion makes the same nerve more vulnerable at the wrist ("double crush") is debated. The practical point: when one lesion does not explain the examination, look for a second.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS', 'ncs:medP']], ['An ulnar study for comparison', ['ncs:ulnM', 'ncs:ulnS', 'ncs:ulnP']], ['Needle APB', ['emg:APB']], ['Needle triceps', ['emg:Triceps']], ['A median C7 muscle above the wrist (FCR or pronator teres)', ['emg:FCR', 'emg:Pronator teres']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1']]],
    miss: {
      'med-wrist': 'The median distal motor and sensory latencies are prolonged with normal ulnar studies and a normal median forearm velocity: focal slowing at the wrist, which a root lesion cannot cause.',
      c7: 'Triceps, FCR, pronator teres and the low cervical paraspinals show fibrillations. Those muscles are above the wrist, so carpal tunnel syndrome cannot explain them; they share the C7 root.'
    },
    pattern: 'Focal median slowing at the wrist, plus fibrillations in C7 muscles of the radial and median nerves above the wrist and in the paraspinals: carpal tunnel syndrome and C7 radiculopathy together.',
    wrong: {
      c6: 'C6 radiculopathy would involve biceps and brachioradialis and reduce their reflexes. Here those are normal and triceps is involved.',
      'rad-sg': 'A radial lesion cannot explain denervation in FCR and pronator teres (median) or slowing at the wrist.',
      pn: 'A polyneuropathy would lower the ulnar SNAP too and would not denervate the paraspinals. Here the ulnar studies are normal.',
      lt: 'A lower trunk lesion would lower the ulnar and MABC SNAPs. Here they are normal.'
    }
  },
  {
    id: 'cts-une', set: 'double', title: 'Whole hand numb', who: '63-year-old man', weeks: 40,
    from: 'Family physician', q: 'Numb left hand. ?Polyneuropathy. Please assess.',
    hx: 'Nine months of numbness and tingling in the whole left hand, worse at night and when driving. He leans on his elbows at his desk. Buttons and coins have become hard. He does not have diabetes, and his feet feel normal.',
    exam: 'Wasting of the left first dorsal interosseous and mild thenar wasting. Left-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 5, wrist extension 5, finger flexion 5− (ring and little DIP 4+), finger abduction 4−, thumb abduction 4. Froment sign positive. Reduced pinprick on all five fingertips and the dorsal ulnar hand; the thenar eminence, dorsal first web space and medial forearm are normal. Ankle reflexes and vibration at the toes normal. Tinel sign at the wrist and at the elbow.',
    lesions: [], left: [{ at: 'MEDW', axon: 0.3, dem: 0.62, focal: 35, spread: 0.25, block: 0.08 }, { at: 'ULN1', axon: 0.6, dem: 0.6, focal: 40, spread: 0.5, block: 0.3 }],
    dx: 'Two lesions on the left: carpal tunnel syndrome and ulnar neuropathy at the elbow, each with focal demyelination and axon loss.',
    answer: { loc: 'med-wrist', path: ['both', 'demy'], side: 'L' },
    answer2: { loc: 'uln-elbow', path: ['both', 'demy'], side: 'L' },
    teach: [
      'The median slowing is confined to the wrist (prolonged distal latencies, normal forearm velocity). The ulnar slowing and CMAP drop are confined to the elbow (normal forearm velocity and distal latency).',
      'The superficial radial and LABC SNAPs are normal: there is no generalised neuropathy, so the two focal lesions are not one diffuse process.',
      'Each lesion has its own muscles: APB for the median, FDI, ADM and FCU for the ulnar. FPL, EIP and the paraspinals are normal, so no C8 root or lower trunk lesion links them.',
      'Before calling two entrapments, test a nerve that crosses no entrapment site. If it is abnormal too, think of a polyneuropathy, or of hereditary neuropathy with liability to pressure palsies when several entrapment sites are slow.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['Ulnar motor with stimulation below and above the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['A nerve without an entrapment site (superficial radial or LABC)', ['ncs:radS', 'ncs:labc']], ['Needle APB', ['emg:APB']], ['Needle FDI or ADM', ['emg:First dorsal interosseous', 'emg:ADM']], ['A C8 muscle outside both nerves (EIP, EPL or ECU)', ['emg:EIP', 'emg:EPL', 'emg:ECU']]],
    miss: {
      'med-wrist': 'The median distal motor and sensory latencies are prolonged with a normal median forearm velocity: focal slowing at the wrist. An ulnar lesion does not touch the median nerve.',
      'uln-elbow': 'The ulnar velocity across the elbow is slow with a CMAP drop, the dorsal ulnar cutaneous SNAP is low, and FDI and FCU show neurogenic changes: an ulnar lesion at the elbow. Carpal tunnel syndrome does not reach the ulnar nerve.'
    },
    pattern: 'Median slowing at the wrist and ulnar slowing across the elbow, with normal radial and LABC SNAPs and normal forearm segments: two entrapments, not a polyneuropathy.',
    wrong: {
      pn: 'A polyneuropathy would also lower or slow nerves without entrapment sites (superficial radial, LABC) and slow the forearm segments. Here the slowing is confined to the wrist and the elbow and the other SNAPs are normal.',
      c8: 'C8 radiculopathy would leave the SNAPs normal and cause no focal slowing. Here the median and ulnar SNAPs are abnormal and the slowing is focal at two entrapment sites.',
      lt: 'A lower trunk lesion would lower the MABC SNAP and spare the median digit-2 SNAP, and would not slow conduction focally. Here the MABC SNAP is normal and the median SNAP is abnormal.',
      mc: 'A medial cord lesion would lower the MABC SNAP and spare the median digit-2 SNAP, and would not slow conduction focally. Here the MABC SNAP is normal and the median SNAP is abnormal.'
    }
  },
  {
    id: 'cts-bilat', set: 'double', title: 'Both hands tingle at night', who: '49-year-old woman', weeks: 30,
    from: 'Occupational health', q: 'Hand tingling at night, worse on the right. Please assess.',
    hx: 'Seven months of tingling in both hands at night, worse on the right, in the thumb, index and middle fingers. She works on an assembly line. Her hypothyroidism is treated.',
    exam: 'Strength 5 throughout, except thumb abduction 4+ on the right. No wasting. Reduced pinprick on the tips of digits 1–3 on the right; normal on the left. Reflexes normal. Phalen sign positive on both sides.',
    lesions: [{ at: 'MEDW', axon: 0.2, dem: 0.66, focal: 35, spread: 0.25, block: 0.05 }],
    left: [{ at: 'MEDW', dem: 0.5, focal: 35, spread: 0.25 }],
    dx: 'Bilateral carpal tunnel syndrome: moderate on the right (focal slowing with some axon loss), mild on the left (focal slowing only).',
    answer: { loc: 'med-wrist', path: ['demy', 'both'], side: 'both' },
    teach: [
      'Prolonged median distal latencies on the right, with normal ulnar studies on both sides.',
      'On the left the routine latencies are borderline, and the palmar comparison settles it.',
      'Carpal tunnel syndrome is often bilateral even when symptoms are one-sided, so many labs study both hands.',
      'One lesion on both sides is one localisation: answer it with "Both sides", not as two lesions.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['The left hand', ['side:L']], ['Palmar comparison', ['ncs:medP', 'ncs:ulnP']], ['An ulnar study', ['ncs:ulnM', 'ncs:ulnS']], ['Needle APB', ['emg:APB']]],
    pattern: 'Median slowing at the wrist on both sides with normal ulnar studies: bilateral carpal tunnel syndrome.',
    wrong: {
      pn: 'A polyneuropathy would affect the ulnar nerves too. Here they are normal on both sides.',
      c6: 'Radiculopathy spares the SNAPs and causes no focal slowing. Here the median latencies are prolonged at the wrist on both sides.'
    }
  },
  {
    id: 'c8-une', set: 'double', title: 'Neck pain, sore elbow, weak grip', who: '57-year-old carpenter', weeks: 14,
    from: 'Family physician', q: 'Hand weakness. Neck or elbow? Please assess.',
    hx: 'For a year the right little finger has gone numb on and off, and his right elbow is sore from leaning on it. Three months ago, after a heavy lifting job, new neck pain started, running into the inner forearm and the ring and little fingers, and his grip became weak.',
    exam: 'Wasting of the right first dorsal interosseous. Right-sided strength: shoulder abduction 5, elbow flexion 5, elbow extension 5, wrist flexion 4+, wrist extension 5−, finger extension 4+, finger flexion 4, finger abduction 3, thumb abduction 4. Finger flexor reflex reduced. Reduced pinprick on the little and ring fingers, the ulnar hand (palm and back) and the distal medial forearm. Tinel sign at the elbow. Spurling sign positive.',
    lesions: [{ at: 'ULN1', axon: 0.5, dem: 0.55, focal: 40, spread: 0.5, block: 0.3, weeks: 60 }, { at: 'R_C8', axon: 0.5 }],
    dx: 'Two lesions on the right: a C8 radiculopathy with active denervation, and a longer-standing ulnar neuropathy at the elbow.',
    answer: { loc: 'c8', path: ['axonal'], side: 'R' },
    answer2: { loc: 'uln-elbow', path: ['both', 'demy'], side: 'R' },
    teach: [
      'Ulnar slowing and a CMAP drop across the elbow, with a low ulnar SNAP: ulnar neuropathy at the elbow.',
      'Fibrillations in APB, FPL and EIP (median and radial C8 muscles) and in the low cervical paraspinals: a C8 root lesion as well. The ulnar lesion cannot reach those muscles.',
      'The MABC SNAP is normal although the medial forearm is numb: that numbness comes from the root (preganglionic), and the lower trunk and medial cord are spared.',
      'A C8 root lesion alone leaves the ulnar SNAP normal. In a combined case the SNAPs and focal slowing localise the nerve lesion, and the needle EMG outside that nerve localises the root.'
    ],
    key: [['Ulnar motor with stimulation below and above the elbow', ['ncs:ulnM', 'ncs:ulnFDI']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['MABC SNAP', ['ncs:mabc']], ['A C8 muscle on the median or radial nerve', ['emg:APB', 'emg:FPL', 'emg:EIP', 'emg:EPL', 'emg:EDC']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C7–T1']], ['Needle FDI or ADM', ['emg:First dorsal interosseous', 'emg:ADM']]],
    miss: {
      c8: 'APB, FPL and EIP, outside the ulnar nerve, and the low cervical paraspinals show fibrillations, and the MABC SNAP is normal despite medial forearm numbness: there is a C8 root lesion as well.',
      'uln-elbow': 'The ulnar velocity across the elbow is slowed with a CMAP drop, and the ulnar SNAP is low. A root lesion causes neither: there is an ulnar lesion at the elbow as well.'
    },
    pattern: 'Focal ulnar slowing at the elbow with a low ulnar SNAP, plus fibrillations in median and radial C8 muscles and the paraspinals with a normal MABC SNAP: ulnar neuropathy at the elbow and C8 radiculopathy.',
    wrong: {
      lt: 'A lower trunk or medial cord lesion would lower the MABC SNAP, spare the paraspinals and cause no focal slowing at the elbow. Here the MABC SNAP is normal, the paraspinals are denervated and the elbow segment is slow.',
      mc: 'A lower trunk or medial cord lesion would lower the MABC SNAP, spare the paraspinals and cause no focal slowing at the elbow. Here the MABC SNAP is normal, the paraspinals are denervated and the elbow segment is slow.',
      'uln-wrist': 'A wrist lesion would spare the dorsal ulnar cutaneous SNAP and the elbow segment. Here the elbow segment is slow.',
      mnd: 'Motor neuron disease spares the SNAPs and causes no focal slowing. Here the ulnar SNAP is low and the elbow segment is slow.'
    }
  },
  {
    id: 'axn-ssn', set: 'double', title: 'Shoulder weak after a fall', who: '72-year-old woman', weeks: 7,
    from: 'Orthopaedics (fracture clinic)', q: 'Shoulder weakness after a dislocation. Please assess the nerves.',
    hx: 'Seven weeks ago she tripped and dislocated her left shoulder; it was reduced under sedation. The shoulder has not recovered: she cannot lift the arm or reach behind her head. The outer upper arm is numb. X-rays showed no fracture and an ultrasound showed an intact rotator cuff.',
    exam: 'Wasting of the deltoid and above and below the spine of the left scapula. Left-sided strength: shoulder abduction 2, shoulder external rotation 3, elbow flexion 5, elbow extension 5, wrist and hand 5. No winging. Reduced pinprick over the lateral upper arm. Reflexes normal.',
    lesions: [], left: [{ at: 'AXN', axon: 0.75 }, { at: 'SSN', axon: 0.6 }],
    dx: 'Two nerves injured by the dislocation: left axillary and suprascapular neuropathies.',
    answer: { loc: 'axn', path: ['axonal'], side: 'L' },
    answer2: { loc: 'ssn', path: ['axonal'], side: 'L' },
    teach: [
      'The axillary CMAP is low compared with the right, and deltoid is denervated: axillary neuropathy.',
      'Supraspinatus and infraspinatus are denervated too: a suprascapular neuropathy as well. Deltoid alone cannot explain weak external rotation.',
      'Biceps, brachioradialis, triceps and latissimus dorsi are normal, and the LABC and superficial radial SNAPs are normal: the upper trunk and posterior cord are spared.',
      'In older patients a dislocation can injure the axillary and suprascapular nerves together, and a rotator cuff tear can coexist. EMG separates nerve injury from a torn tendon.'
    ],
    key: [['Axillary motor', ['ncs:axnM']], ['The right arm, for comparison', ['side:other']], ['Needle deltoid', ['emg:Deltoid']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle biceps or brachioradialis', ['emg:Biceps', 'emg:Brachioradialis']], ['Needle triceps or latissimus dorsi', ['emg:Triceps', 'emg:Latissimus dorsi']], ['LABC SNAP', ['ncs:labc']]],
    miss: {
      axn: 'Deltoid is denervated and the axillary CMAP is lower than on the right. The suprascapular nerve does not supply deltoid.',
      ssn: 'Supraspinatus and infraspinatus are denervated. The axillary nerve does not supply them.'
    },
    pattern: 'Denervation of deltoid and of both spinati, with normal biceps, triceps, latissimus dorsi and SNAPs: axillary and suprascapular neuropathies, not a trunk or cord lesion.',
    wrong: {
      ut: 'An upper trunk lesion would also denervate biceps and brachioradialis and lower the LABC and superficial radial SNAPs. Here those are normal.',
      pc: 'A posterior cord lesion would denervate triceps, latissimus dorsi and the wrist extensors and spare the spinati. Here it is the reverse.',
      c5: 'C5 radiculopathy would also involve biceps, the rhomboids and the paraspinals. Here they are normal.',
      na: 'Neuralgic amyotrophy can affect these two nerves, but it follows severe pain, not trauma. Here a dislocation explains both: name the two nerves.'
    }
  },

  // ---------------- real-world referrals: vague history, limited examination ----------------
  {
    id: 'vague-numb', set: 'messy', title: '"My hand feels numb sometimes"', who: '58-year-old man', weeks: 56,
    from: 'Family physician', q: '?Left carpal tunnel syndrome.',
    hx: 'He says his left hand "feels numb sometimes", mostly when doing up buttons or picking up coins. Asked to describe it, he says the thumb feels "dead" and will not do what he wants. No tingling, no night waking, no pain. It has slowly worsened over a year.',
    exam: 'Mild left thenar wasting. Left-sided strength: thumb abduction 3, thumb opposition 3, finger abduction 5, finger flexion 5, wrist, elbow and shoulder 5. Pinprick, light touch and two-point discrimination normal on all fingers. Reflexes normal. Phalen and Tinel signs negative. A few fasciculations over the thenar eminence.',
    lesions: [], left: [{ at: 'MEDF', axon: 0.2, block: 0.65, motorOnly: true }],
    dx: 'Multifocal motor neuropathy: partial motor conduction block in the left median nerve in the forearm, with normal sensory conduction. Not carpal tunnel syndrome.',
    answer: { loc: 'mmn', path: ['demy', 'both'], side: 'L' },
    teach: [
      'To a patient, "numb" often means weak, clumsy or "dead". Normal sensation on examination with a weak, wasted muscle points to a motor problem.',
      'The median distal motor latency is normal, and the median digit-2 and palmar studies are normal: no carpal tunnel syndrome.',
      'The median CMAP falls by about two thirds between wrist and elbow stimulation: conduction block in the forearm, away from the carpal tunnel.',
      'Needle APB shows reduced recruitment with few fibrillations. Look for block in other nerves and on the other side, and check anti-GM1 antibodies.'
    ],
    key: [['Median motor with wrist and elbow stimulation', ['ncs:medM']], ['Median sensory or palmar', ['ncs:medS', 'ncs:medP']], ['An ulnar study', ['ncs:ulnM', 'ncs:ulnS']], ['Needle APB', ['emg:APB']], ['A median muscle above the forearm (pronator teres or FCR)', ['emg:Pronator teres', 'emg:FCR']]],
    pattern: 'A "numb" hand with normal sensation and SNAPs, a normal distal latency, and a motor conduction block in the forearm: multifocal motor neuropathy, not carpal tunnel syndrome.',
    wrong: {
      'med-wrist': 'Carpal tunnel syndrome prolongs the median distal latency and slows or lowers the median SNAP first. Here the distal latency and all median sensory studies are normal, and the amplitude falls between wrist and elbow.',
      mnd: 'Motor neuron disease causes no conduction block. Here the median CMAP falls by two thirds over the forearm with normal sensory conduction.',
      ain: 'An anterior interosseous neuropathy weakens FPL and index FDP, not APB, and leaves the median CMAP from APB normal.',
      c8: 'A C8 radiculopathy would involve the ulnar hand muscles and cause no conduction block. Here FDI is normal and there is a forearm block.'
    }
  },
  {
    id: 'frozen', set: 'messy', title: 'Painful stiff shoulder and a weak arm', who: '61-year-old woman', weeks: 24,
    from: 'Family physician', q: 'Whole left arm weak; known frozen shoulder. ?Radiculopathy or plexopathy.',
    hx: 'Six months of left shoulder pain and stiffness; her family doctor diagnosed a frozen shoulder. She has type 2 diabetes. She says "the whole arm is weak", and the hand tingles at night.',
    exam: 'Left shoulder: active and passive abduction limited to 70° and external rotation to 10° by pain and stiffness; shoulder strength cannot be tested. Elbow flexion and extension 5, with effort limited by shoulder pain. Wrist flexion 5, wrist extension 5, finger flexion 5, finger abduction 5, thumb abduction 4+. No wasting. Reflexes symmetric. Reduced pinprick on the tips of digits 1–3 on the left. Phalen sign positive on the left. Vibration normal at the toes.',
    lesions: [], left: [{ at: 'MEDW', axon: 0.15, dem: 0.6, focal: 35, spread: 0.25, block: 0.05 }],
    dx: 'Left carpal tunnel syndrome. The shoulder weakness comes from the frozen shoulder (pain and stiffness), not from a nerve lesion.',
    answer: { loc: 'med-wrist', path: ['demy', 'both'], side: 'L' },
    teach: [
      'Median slowing at the wrist with normal ulnar, superficial radial and LABC studies: carpal tunnel syndrome. The normal SNAPs in other nerves also argue against a diabetic polyneuropathy.',
      'Deltoid, supraspinatus, infraspinatus and biceps have no fibrillations and normal motor units: no neurogenic cause for the shoulder weakness.',
      'When pain limits effort, the examination cannot grade strength. On needle EMG a patient who cannot contract fully shows a few normal units firing at normal, slow rates (poor activation), not few units firing fast (reduced recruitment). The model always gives full effort, so it cannot show this.',
      'Diabetes is associated with both frozen shoulder and carpal tunnel syndrome.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['An ulnar study', ['ncs:ulnM', 'ncs:ulnS']], ['A nerve away from entrapment sites (superficial radial or LABC)', ['ncs:radS', 'ncs:labc']], ['Needle deltoid', ['emg:Deltoid']], ['Needle supraspinatus or infraspinatus', ['emg:Supraspinatus', 'emg:Infraspinatus']], ['Needle APB', ['emg:APB']]],
    pattern: 'Median slowing at the wrist with normal shoulder muscles on needle EMG: carpal tunnel syndrome, and shoulder weakness that is not neurogenic.',
    wrong: {
      ut: 'An upper trunk lesion would lower the LABC and superficial radial SNAPs and denervate deltoid and the spinati. Here those are normal.',
      c5: 'C5 radiculopathy would denervate deltoid, the spinati and the paraspinals. Here they are normal.',
      ssn: 'A suprascapular neuropathy would denervate supraspinatus and infraspinatus. Here they are normal.',
      pn: 'A diabetic polyneuropathy would lower the ulnar and superficial radial SNAPs too, and usually starts in the feet. Here those SNAPs are normal.',
      na: 'Neuralgic amyotrophy causes pain followed by denervation of shoulder girdle muscles. Here the shoulder muscles are normal on needle EMG.'
    }
  },
  {
    id: 'giveway', set: 'messy', title: 'Whole arm weak after a fall at work', who: '42-year-old man', weeks: 12, start: 'R',
    from: 'Workplace insurer', q: 'Right arm weakness after a fall at work. Please assess.',
    hx: 'Twelve weeks ago he slipped at work and caught himself with the right arm. Since then the whole arm has been weak and numb "from the shoulder down", with pain everywhere in the arm, worse with any movement. He has not been able to return to work.',
    exam: 'No wasting. Right-sided strength: every movement gives way after a brief normal contraction, grading 3 to 4 at best, with good strength at moments. Reflexes 2+ and symmetric. Reduced pinprick over the whole right arm, ending sharply at the shoulder and including the axilla; vibration at the fingers is normal. Tone normal.',
    lesions: [],
    dx: 'Normal study. No evidence of a lesion of the roots, plexus or peripheral nerves of the right arm.',
    answer: { loc: 'normal', path: ['none'] },
    teach: [
      'All motor and sensory studies are normal. Numbness this dense across several nerve territories would lower their SNAPs if the lesion were in the plexus or nerves; a root lesion that large would denervate the arm muscles and paraspinals.',
      'Needle EMG of muscles from C5 to T1 on several nerves shows no fibrillations and normal motor units.',
      'Give-way weakness and sensory loss with a sharp border at the shoulder fit no anatomical lesion. Give-way weakness has many causes, including pain and fear of pain; the report describes the findings and what was tested, not a motive.',
      'In real muscle, poor effort shows as a few normal units firing slowly (poor activation). The model always gives full effort.'
    ],
    key: [['Median and ulnar motor and sensory', ['ncs:medM', 'ncs:ulnM', 'ncs:medS', 'ncs:ulnS']], ['A C6 SNAP (LABC or superficial radial)', ['ncs:labc', 'ncs:radS']], ['MABC SNAP', ['ncs:mabc']], ['Needle a C5–6 muscle', ['emg:Deltoid', 'emg:Biceps']], ['Needle a C7 muscle', ['emg:Triceps', 'emg:FCR', 'emg:EDC']], ['Needle a C8–T1 muscle', ['emg:First dorsal interosseous', 'emg:APB']]],
    pattern: 'Normal SNAPs in the numb territory and normal needle EMG across C5–T1: no lesion of the roots, plexus or nerves, whatever the examination suggested.',
    wrong: {
      ut: 'An upper trunk lesion would lower the LABC and superficial radial SNAPs and denervate deltoid and biceps. All are normal.',
      lt: 'A lower trunk lesion would lower the ulnar and MABC SNAPs and denervate the hand muscles. All are normal.',
      avul: 'Root avulsion leaves the SNAPs normal but heavily denervates the arm muscles and paraspinals. The needle EMG is normal.',
      c7: 'Radiculopathy would show fibrillations or reinnervated units in the muscles of the affected root. These are normal.',
      c6: 'Radiculopathy would show fibrillations or reinnervated units in the muscles of the affected root. These are normal.'
    }
  },
  {
    id: 'tos-normal', set: 'messy', title: 'Arm goes heavy overhead', who: '24-year-old woman', weeks: 52, start: 'L',
    from: 'Vascular surgery', q: '?Thoracic outlet syndrome; small left cervical rib. Please assess for a neurogenic cause.',
    hx: 'A year of heaviness, aching and tingling in the whole left arm when she works with her arms raised (she is a hairdresser) or carries bags. The hand sometimes goes pale and cold. The symptoms settle within minutes of lowering the arm. A chest X-ray showed a small left cervical rib.',
    exam: 'Strength 5 throughout both arms, with no wasting of the thenar or hypothenar muscles. Sensation and reflexes normal. Holding the arms overhead reproduces the heaviness and tingling within a minute.',
    lesions: [],
    dx: 'Normal study. No neurogenic thoracic outlet syndrome.',
    answer: { loc: 'normal', path: ['none'] },
    teach: [
      'True neurogenic thoracic outlet syndrome is a chronic lower trunk lesion, usually T1 more than C8: low MABC and ulnar SNAPs, a low median CMAP with a normal median SNAP, and chronic changes in the hand muscles with thenar wasting. All of those are normal here.',
      'Positional symptoms with a normal study fit the much commoner non-specific ("disputed") thoracic outlet syndrome, or a vascular cause. A normal study does not exclude a vascular problem.',
      'A cervical rib is common and usually causes no symptoms; on its own it does not make the diagnosis.',
      'Compare the MABC SNAP with the other side: it is one of the most sensitive tests for a lower trunk lesion.'
    ],
    key: [['MABC SNAP', ['ncs:mabc']], ['Ulnar sensory (digit 5)', ['ncs:ulnS']], ['Median motor (APB)', ['ncs:medM']], ['Median sensory (digit 2)', ['ncs:medS']], ['Needle APB or FDI', ['emg:APB', 'emg:First dorsal interosseous', 'emg:ADM']], ['The right arm, for comparison', ['side:R']]],
    pattern: 'Normal MABC and ulnar SNAPs, a normal median CMAP and normal hand muscles on needle EMG: no neurogenic thoracic outlet syndrome.',
    wrong: {
      lt: 'Neurogenic thoracic outlet syndrome (a lower trunk lesion) would lower the MABC and ulnar SNAPs and the median CMAP and show chronic changes in the hand muscles. All are normal.',
      c8: 'C8 radiculopathy would show fibrillations or reinnervated units in C8 muscles. These are normal.',
      'uln-elbow': 'Ulnar neuropathy at the elbow would slow conduction across the elbow. It is normal.',
      'med-wrist': 'Carpal tunnel syndrome would prolong the median distal latencies. They are normal.'
    }
  },
  {
    id: 'fx-wrist', set: 'messy', title: 'Numb fingers after a wrist fracture', who: '66-year-old woman', weeks: 6,
    from: 'Orthopaedics (fracture clinic)', q: 'Numb fingers after a distal radius fracture; she also hurt her neck. Wrist or neck?',
    hx: 'Six weeks ago she fell on her outstretched right hand and broke the distal radius; it was set and put in a cast, which came off last week. Since the fall the thumb, index and middle fingers have been numb all the time. She also hurt her neck in the fall.',
    exam: 'The right wrist is swollen and stiff; grip, wrist and thumb strength cannot be tested because of pain. Elbow flexion and extension 5, shoulder abduction 5. Reduced pinprick on digits 1–3 including the tips; the thenar eminence is normal. Reflexes normal. Neck movements mildly painful; Spurling sign negative.',
    lesions: [{ at: 'MEDW', axon: 0.55, dem: 0.6, focal: 35, spread: 0.3, block: 0.1 }],
    dx: 'Right median neuropathy at the wrist after a distal radius fracture: axon loss with focal slowing. No cervical radiculopathy.',
    answer: { loc: 'med-wrist', path: ['both', 'demy'], side: 'R' },
    teach: [
      'The median SNAP is low and the distal latencies are prolonged with a normal forearm velocity: the lesion is at the wrist. A root lesion would leave the SNAP normal.',
      'APB shows fibrillations: there is axon loss at the wrist, not only transient compression.',
      'Pronator teres, FCR, triceps and the cervical paraspinals are normal: no C6–7 radiculopathy.',
      'When pain, a cast or swelling prevents strength testing, the study has to localise on its own: the SNAPs separate pre- from postganglionic lesions, and the needle EMG maps which muscles are involved.'
    ],
    key: [['Median motor and sensory', ['ncs:medM', 'ncs:medS']], ['An ulnar study (the ulnar nerve can be hurt at the wrist too)', ['ncs:ulnM', 'ncs:ulnS']], ['Needle APB', ['emg:APB']], ['A C6–7 muscle above the wrist', ['emg:Pronator teres', 'emg:FCR', 'emg:Triceps', 'emg:Biceps']], ['Cervical paraspinals', ['emg:Cervical paraspinals, C5–6', 'emg:Cervical paraspinals, C7–T1']]],
    pattern: 'A low median SNAP with slowing at the wrist and denervation of APB only, with normal C6–7 muscles and paraspinals: median neuropathy at the wrist, not the neck.',
    wrong: {
      c6: 'C6 or C7 radiculopathy is preganglionic: the median SNAP would be normal, and muscles above the wrist and the paraspinals would be denervated. Here the SNAP is low and those muscles are normal.',
      c7: 'C6 or C7 radiculopathy is preganglionic: the median SNAP would be normal, and muscles above the wrist and the paraspinals would be denervated. Here the SNAP is low and those muscles are normal.',
      ain: 'The anterior interosseous nerve carries no skin sensation. Here digits 1–3 are numb and the median SNAP is low.',
      pn: 'A polyneuropathy would affect the ulnar nerve too. It is normal.'
    }
  }
];
