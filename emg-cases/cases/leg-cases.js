// ===================== LOWER LIMB CASES (the "Lower limb" tab) =====================
// One object per patient, in menu order. See EDITING.md for every field.

// limb: 'leg'. answer.fibres (polyneuropathy): 'sens' | 'motor' | 'sm'. noFasc: ongoing loss without fasciculations.

const LEG_CASES = [
  {
    id: 'pn-ax', limb: 'leg', set: 'classic', title: 'Numb, burning feet', who: '67-year-old man', weeks: 64, ongoing: true, noFasc: true,
    from: 'Family physician', q: 'Numb, burning feet; diabetes. ?Neuropathy. Please assess.',
    hx: 'Numbness and burning in both feet, slowly creeping up towards the ankles and now the lower shins. He trips on rugs and cannot feel the floor in the dark. Type 2 diabetes for fifteen years. No back pain.',
    exam: 'Wasting of extensor digitorum brevis on both sides. Strength: hip flexion 5, knee extension 5, ankle dorsiflexion 5, ankle plantar flexion 5, great toe extension 4+, toe flexion 4+, the same on both sides. Ankle reflexes absent; knee reflexes normal. Reduced pinprick and vibration in a stocking distribution to the lower shins on both sides. Romberg sign positive.',
    lesions: [{ at: 'LEN', axon: 0.7, sens: 0.85 }], left: [{ at: 'LEN', axon: 0.7, sens: 0.85 }],
    dx: 'Length-dependent axonal sensorimotor polyneuropathy (as in diabetes).',
    answer: { loc: 'pn', path: ['axonal'], side: 'both', fibres: 'sm' },
    teach: [
      'Sural and superficial peroneal SNAPs are low or absent on both sides: sensory axon loss, worst distally.',
      'Peroneal (EDB) and tibial (abductor hallucis) CMAPs are low, with normal or near-normal distal latencies and velocities: motor axon loss, not demyelination.',
      'Needle EMG shows fibrillations and reinnervated motor units in the foot muscles, milder changes in the leg muscles, and normal thigh muscles and paraspinals: a distal-to-proximal gradient.',
      'The two legs match. A root or single-nerve lesion would be one-sided and confined to one territory.',
      'In practice an arm sensory study is added to see how far the neuropathy reaches. This tab models only the legs.'
    ],
    key: [['Sural sensory', ['ncs:sur']], ['Superficial peroneal sensory', ['ncs:spS']], ['Peroneal or tibial motor', ['ncs:perM', 'ncs:tibM']], ['Needle a foot muscle (EDB or abductor hallucis)', ['emg:EDB', 'emg:Abductor hallucis']], ['Needle a thigh muscle', ['emg:Vastus lateralis', 'emg:Vastus medialis', 'emg:Iliopsoas']], ['The other leg', ['side:L']]],
    pattern: 'Low SNAPs and CMAPs in both legs with near-normal latencies and velocities, and denervation worst in the feet and absent in the thigh: length-dependent axonal sensorimotor polyneuropathy.',
    wrong: {
      l5: 'L5 radiculopathy is one-sided and preganglionic: the superficial peroneal SNAP would be normal, and L5 muscles above the knee (gluteus medius, semitendinosus) and the paraspinals would be denervated. Here both legs are affected, the SNAPs are low and the denervation is distal.',
      s1: 'S1 radiculopathy is one-sided and preganglionic: the sural SNAP would be normal and gluteus maximus and the paraspinals would be involved. Here both sural SNAPs are low.',
      'per-fh': 'Peroneal neuropathy spares the tibial nerve and the sural SNAP, and is usually one-sided. Here the tibial and sural studies are abnormal on both sides.',
      'tib-tt': 'A tarsal tunnel lesion spares the sural and superficial peroneal SNAPs and EDB. Here all are abnormal, on both sides.',
      mnd: 'Motor neuron disease spares sensory nerves: the SNAPs would be normal. Here they are low or absent.',
      'ls-plex': 'A lumbosacral plexopathy is one-sided and involves proximal muscles (gluteals, hamstrings). Here both legs are affected equally and the thigh is normal.',
      normal: 'The study is not normal: the sural and superficial peroneal SNAPs and the distal CMAPs are low.'
    }
  },
  {
    id: 'per', limb: 'leg', set: 'classic', title: 'Foot drop after losing weight', who: '52-year-old woman', weeks: 6,
    from: 'Family physician', q: 'Right foot drop. Back or nerve? Please assess.',
    hx: 'She has lost 20 kg since bariatric surgery and often sits with her legs crossed. Six weeks ago she noticed her right foot slapping on the ground when she walked. The top of the foot feels numb. No back pain.',
    exam: 'Right-sided strength: hip flexion 5, hip abduction 5, knee flexion 5, knee extension 5, ankle dorsiflexion 2, great toe extension 2, ankle eversion 3, ankle inversion 5, ankle plantar flexion 5. Reflexes normal, including the ankle reflex. Reduced pinprick on the dorsum of the foot and the lower lateral leg; the sole is normal. Tinel sign at the right fibular head.',
    lesions: [{ at: 'CPN', axon: 0.5, block: 0.55, dem: 0.7, focal: 30, spread: 0.5 }],
    dx: 'Right common peroneal neuropathy at the fibular head: conduction block with focal slowing, and axon loss.',
    answer: { loc: 'per-fh', path: ['both', 'demy'], side: 'R' },
    teach: [
      'The peroneal CMAP (EDB and tibialis anterior) falls by more than 20% between below and above the fibular head, with slowing across it: conduction block and focal demyelination at the fibular head.',
      'The distal CMAP is also low and the superficial peroneal SNAP is lower than on the left: there is axon loss as well.',
      'The tibial motor study and the sural SNAP are normal: the tibial nerve is spared.',
      'The short head of biceps femoris is normal. Its branch leaves the peroneal division of the sciatic nerve above the knee, so the lesion is below that branch, not in the sciatic nerve.',
      'Tibialis posterior and FDL (L5, tibial nerve), gluteus medius (L5, superior gluteal) and the paraspinals are normal, and inversion is strong: not an L5 radiculopathy.',
      'Recording tibialis anterior as well as EDB helps: EDB is often small in healthy older people, and tibialis anterior is the muscle that drops the foot.'
    ],
    key: [['Peroneal motor below and above the fibular head', ['ncs:perM', 'ncs:perTA']], ['Superficial peroneal sensory', ['ncs:spS']], ['Tibial motor or sural sensory', ['ncs:tibM', 'ncs:sur']], ['Needle tibialis anterior or EHL', ['emg:Tibialis anterior', 'emg:EHL']], ['Needle short head of biceps femoris', ['emg:Biceps femoris, short head']], ['Needle tibialis posterior or FDL (L5, tibial)', ['emg:Tibialis posterior', 'emg:FDL']]],
    pattern: 'Block or slowing across the fibular head, a low superficial peroneal SNAP, denervation in deep and superficial peroneal muscles, and a normal short head of biceps and normal L5 tibial muscles: peroneal neuropathy at the fibular head.',
    wrong: {
      l5: 'L5 radiculopathy is preganglionic, so the superficial peroneal SNAP would be normal; it causes no block at the fibular head; and tibialis posterior, FDL and gluteus medius would be denervated, with weak inversion. Here inversion is strong, those muscles are normal and there is a block at the fibular head.',
      sci: 'A sciatic lesion would denervate the short head of biceps femoris (peroneal division above the knee) and usually tibial muscles too, with a low sural SNAP. Here those are normal and the block is at the fibular head.',
      dpn: 'A deep peroneal lesion spares peroneus longus (eversion) and the superficial peroneal SNAP and skin. Here eversion is weak, peroneus longus is denervated and the dorsum of the foot is numb.',
      pn: 'Polyneuropathy is symmetric and lowers the sural SNAP first. Here the sural and tibial studies are normal and the left leg is normal.',
      'ls-plex': 'A plexopathy would also involve gluteal or tibial-division muscles and the sural SNAP. Here they are normal and the block is at the fibular head.'
    }
  },
  {
    id: 'l5', limb: 'leg', set: 'classic', title: 'Back pain into the big toe', who: '45-year-old man', weeks: 8,
    from: 'Spine clinic', q: 'Low back pain with right leg pain and a weak great toe. Root or peroneal nerve?',
    hx: 'Eight weeks of low back pain running down the outside of the right leg to the top of the foot and the big toe, worse with coughing and sitting. The foot catches on stairs.',
    exam: 'Right-sided strength: hip flexion 5, hip abduction 4, knee flexion 5−, knee extension 5, ankle dorsiflexion 4, great toe extension 3, ankle eversion 4, ankle inversion 4, ankle plantar flexion 5. Knee and ankle reflexes normal. Reduced pinprick on the dorsum of the foot and the great toe. Straight-leg raise positive at 40° on the right.',
    lesions: [{ at: 'R_L5', axon: 0.55 }],
    dx: 'Right L5 radiculopathy (as from a posterolateral L4–5 disc) with active denervation.',
    answer: { loc: 'l5', path: ['axonal'], side: 'R' },
    teach: [
      'The superficial peroneal and sural SNAPs are normal despite numbness on the dorsum of the foot: the lesion is proximal to the dorsal root ganglion.',
      'Fibrillations in L5 muscles on different nerves: tibialis anterior and EHL (deep peroneal), peroneus longus (superficial peroneal), tibialis posterior (tibial), gluteus medius (superior gluteal) and the short head of biceps femoris, and in the low lumbar paraspinals.',
      'Normal vastus (L3–4) and medial gastrocnemius (S1–2) bound the lesion above and below. Tibialis anterior has a large L4 share, so EHL is more involved.',
      'Peroneal conduction across the fibular head is normal, with no block: not a peroneal neuropathy. The peroneal CMAP can fall when L5 axon loss is severe.',
      'A posterolateral L4–5 disc compresses the L5 root; a far-lateral L4–5 disc compresses L4.'
    ],
    key: [['Superficial peroneal or sural SNAP', ['ncs:spS', 'ncs:sur']], ['Peroneal motor across the fibular head', ['ncs:perM', 'ncs:perTA']], ['Needle tibialis anterior or EHL', ['emg:Tibialis anterior', 'emg:EHL']], ['An L5 muscle off the peroneal nerve', ['emg:Tibialis posterior', 'emg:FDL', 'emg:Gluteus medius', 'emg:Tensor fasciae latae', 'emg:Semitendinosus']], ['Lumbar paraspinals', ['emg:Lumbar paraspinals, L5–S1']], ['An L3–4 or S1 muscle', ['emg:Vastus lateralis', 'emg:Vastus medialis', 'emg:Medial gastrocnemius', 'emg:Abductor hallucis', 'emg:Gluteus maximus']]],
    pattern: 'Normal SNAPs despite numbness on the foot, plus denervation in L5 muscles of the peroneal, tibial and gluteal nerves and the paraspinals: L5 radiculopathy.',
    wrong: {
      'per-fh': 'A peroneal neuropathy would lower the superficial peroneal SNAP or block conduction at the fibular head, and would spare tibialis posterior, gluteus medius and the paraspinals. Here the SNAP and the fibular head segment are normal and those muscles are denervated.',
      l4: 'L4 radiculopathy weakens knee extension, reduces the knee reflex and denervates the vasti. Here knee extension, the knee reflex and the vasti are normal, and EHL (mostly L5) is worst.',
      s1: 'S1 radiculopathy weakens plantar flexion, reduces the ankle reflex and denervates gastrocnemius and abductor hallucis. Here those are normal.',
      sci: 'A sciatic lesion is postganglionic (the SNAPs would be low) and spares gluteus medius and the paraspinals. Here the SNAPs are normal and those muscles are denervated.',
      'ls-plex': 'A lumbosacral plexopathy is postganglionic, so the superficial peroneal SNAP would be low, and the paraspinals would be normal. Here the SNAP is normal and the paraspinals are denervated.',
      pn: 'Polyneuropathy is symmetric and lowers the sural SNAP. Here the SNAPs are normal and only the right L5 myotome is involved.'
    }
  },
  // ---------------- more lower limb patients (added 2026-11-30) ----------------
  {
    id: 's1', limb: 'leg', set: 'classic', title: 'Back pain into the sole of the foot', who: '39-year-old woman', weeks: 6,
    from: 'Family physician', q: 'Sciatica on the left with a weak push-off. Please assess.',
    hx: 'Six weeks of low back pain shooting down the back of the left thigh and calf to the sole and outer edge of the foot, which began after lifting a heavy box. The outer foot tingles. She cannot push off well with that foot.',
    exam: 'Left-sided strength: hip flexion 5, hip abduction 5, hip extension 4+, knee flexion 4+, knee extension 5, ankle dorsiflexion 5, great toe extension 5, ankle eversion 5−, ankle plantar flexion 4 (she cannot do ten single-leg heel raises). Left ankle reflex absent; knee reflex normal. Reduced pinprick on the lateral foot and the sole. Straight-leg raise positive at 35° on the left. The right leg is normal.',
    lesions: [], left: [{ at: 'R_S1', axon: 0.55 }],
    dx: 'Left S1 radiculopathy (as from a posterolateral L5–S1 disc) with active denervation.',
    answer: { loc: 's1', path: ['axonal'], side: 'L' },
    teach: [
      'The sural SNAP is normal despite numbness of the lateral foot: the lesion is proximal to the dorsal root ganglion.',
      'Fibrillations in S1 muscles on different nerves: medial gastrocnemius and abductor hallucis (tibial), the long head of biceps femoris (sciatic, tibial division), gluteus maximus (inferior gluteal), and the L5–S1 paraspinals.',
      'Tibialis anterior (L4–5) and the vasti (L3–4) are normal: not L4 or L5. Muscles with a smaller S1 share (tibialis posterior, EHL, gluteus medius) can show some fibrillations.',
      'The tibial CMAP can fall when S1 axon loss is severe. The H reflex (not offered in this simulator) is the most sensitive conduction test for S1 and is lost with the ankle reflex.'
    ],
    key: [['Sural SNAP', ['ncs:sur']], ['Tibial motor', ['ncs:tibM']], ['Needle medial gastrocnemius or abductor hallucis', ['emg:Medial gastrocnemius', 'emg:Abductor hallucis']], ['An S1 muscle off the tibial nerve', ['emg:Gluteus maximus', 'emg:Biceps femoris, long head']], ['Lumbar paraspinals', ['emg:Lumbar paraspinals, L5–S1']], ['An L4–5 muscle', ['emg:Tibialis anterior', 'emg:Vastus lateralis', 'emg:Vastus medialis']]],
    pattern: 'A normal sural SNAP despite lateral foot numbness, plus denervation in S1 muscles of the tibial, sciatic and inferior gluteal nerves and the paraspinals: S1 radiculopathy.',
    wrong: {
      l5: 'L5 radiculopathy weakens great toe extension, inversion and hip abduction and spares the ankle reflex. Here those movements are strong, plantar flexion is weak and the ankle reflex is lost.',
      'tib-tt': 'A tarsal tunnel lesion spares gastrocnemius, the ankle reflex and the hamstrings and paraspinals. Here they are involved.',
      sci: 'A sciatic lesion is postganglionic, so the sural SNAP would be low, and it spares gluteus maximus and the paraspinals. Here the SNAP is normal and those muscles are denervated.',
      'ls-plex': 'A sacral plexopathy is postganglionic (the sural SNAP would be low) and spares the paraspinals. Here the SNAP is normal and the paraspinals are denervated.',
      pn: 'A polyneuropathy is symmetric and lowers the sural SNAP. Here the SNAP is normal and only the left S1 myotome is involved.'
    }
  },
  {
    id: 'l4', limb: 'leg', set: 'classic', title: 'Knee gives way on the stairs', who: '63-year-old man', weeks: 8,
    from: 'Spine clinic', q: 'Right thigh pain and knee buckling; known stenosis. Which level?',
    hx: 'Two months of pain from the right buttock across the front of the thigh to the inner shin, worse when standing. The knee has given way twice going down stairs. An old scan showed lumbar spinal stenosis.',
    exam: 'Right-sided strength: hip flexion 4+, hip adduction 4+, knee extension 4−, ankle dorsiflexion 4, great toe extension 5−, ankle eversion 5, ankle plantar flexion 5. Right knee reflex reduced; ankle reflex normal. Reduced pinprick over the medial shin. Femoral stretch test positive on the right.',
    lesions: [{ at: 'R_L4', axon: 0.55 }],
    dx: 'Right L4 radiculopathy (as from foraminal stenosis) with active denervation.',
    answer: { loc: 'l4', path: ['axonal'], side: 'R' },
    teach: [
      'Denervation in the vasti (femoral nerve), adductor longus (obturator nerve) and tibialis anterior (deep peroneal nerve), and in the L3–4 paraspinals: one root, several nerves.',
      'Adductor longus separates L4 radiculopathy from femoral neuropathy; tibialis anterior separates L4 from L3.',
      'EHL (mostly L5) and medial gastrocnemius (S1) are normal.',
      'The saphenous SNAP (not offered in this simulator) would be normal in L4 radiculopathy and low in femoral neuropathy or lumbar plexopathy.'
    ],
    key: [['Needle a vastus muscle', ['emg:Vastus lateralis', 'emg:Vastus medialis']], ['Needle adductor longus', ['emg:Adductor longus']], ['Needle tibialis anterior', ['emg:Tibialis anterior']], ['Lumbar paraspinals, L3–4', ['emg:Lumbar paraspinals, L3–4']], ['An L5 or S1 muscle', ['emg:EHL', 'emg:Tibialis posterior', 'emg:Medial gastrocnemius', 'emg:Gluteus medius']], ['A sensory study', ['ncs:sur', 'ncs:spS']]],
    pattern: 'Denervation in femoral, obturator and deep peroneal muscles that share L4, with the L3–4 paraspinals, and normal SNAPs: L4 radiculopathy.',
    wrong: {
      fem: 'Femoral neuropathy spares adductor longus (obturator nerve), tibialis anterior and the paraspinals. Here all three are denervated.',
      l3: 'L3 radiculopathy spares tibialis anterior (L4–5). Here it is denervated and ankle dorsiflexion is weak.',
      l5: 'L5 radiculopathy weakens great toe extension and spares the vasti and the knee reflex. Here EHL is near normal and the vasti and knee reflex are affected.',
      'ls-plex': 'A lumbar plexopathy is below the posterior rami, so the paraspinals would be normal. Here the L3–4 paraspinals are denervated.',
      'per-fh': 'A peroneal neuropathy cannot explain weak knee extension, a reduced knee reflex or denervation of the vasti and adductor longus.'
    }
  },
  {
    id: 'fem', limb: 'leg', set: 'variant', title: 'Weak thigh after starting a blood thinner', who: '72-year-old woman', weeks: 4,
    from: 'Internal medicine', q: 'Weak right thigh after an iliacus haematoma on anticoagulation. Please assess.',
    hx: 'Four weeks ago, ten days after starting an anticoagulant for atrial fibrillation, she had sudden severe pain in the right groin and flank. CT showed a haematoma in the right iliacus muscle. Since then the right knee buckles, and the front of the thigh and the inner shin are numb.',
    exam: 'Right quadriceps wasting. Right-sided strength: hip flexion 3, hip adduction 5, knee extension 2, ankle dorsiflexion 5, great toe extension 5, ankle plantar flexion 5. Right knee reflex absent; ankle reflex normal. Reduced pinprick on the anterior thigh and the medial shin.',
    lesions: [{ at: 'FEM', axon: 0.75 }],
    dx: 'Right femoral neuropathy in the pelvis from an iliacus haematoma, axonal.',
    answer: { loc: 'fem', path: ['axonal'], side: 'R' },
    teach: [
      'Fibrillations in the vasti and iliopsoas with a normal adductor longus (obturator nerve, also L2–4) and normal L3–4 paraspinals: the femoral nerve, not the roots or the lumbar plexus.',
      'Iliopsoas is involved, so the lesion is in the pelvis, above the inguinal ligament, where the haematoma lies.',
      'Tibialis anterior (L4–5) is normal: not L4.',
      'At 4 weeks the units are still normal in shape: sprouts have not yet reached the orphaned fibres. A femoral motor study to the quadriceps (not offered here), compared with the other side, estimates how many axons are lost.'
    ],
    key: [['Needle a vastus muscle', ['emg:Vastus lateralis', 'emg:Vastus medialis']], ['Needle iliopsoas', ['emg:Iliopsoas']], ['Needle adductor longus', ['emg:Adductor longus']], ['Lumbar paraspinals, L3–4', ['emg:Lumbar paraspinals, L3–4']], ['Needle tibialis anterior', ['emg:Tibialis anterior']]],
    pattern: 'Denervation in the vasti and iliopsoas with a normal adductor longus, tibialis anterior and paraspinals: femoral neuropathy above the inguinal ligament.',
    wrong: {
      l4: 'L4 radiculopathy would also denervate adductor longus, tibialis anterior and the L3–4 paraspinals. Here they are normal.',
      l3: 'L3 radiculopathy would also denervate adductor longus and the paraspinals. Here they are normal.',
      'ls-plex': 'A lumbar plexopathy would weaken hip adduction and denervate adductor longus (obturator nerve). Here adduction is strong and adductor longus is normal.'
    }
  },
  {
    id: 'sci-hip', limb: 'leg', set: 'variant', title: 'Foot drop after a hip replacement', who: '66-year-old woman', weeks: 6,
    from: 'Orthopaedics', q: '?Peroneal nerve palsy from positioning after left hip replacement.',
    hx: 'Six weeks ago she had a left total hip replacement. Since waking from the anaesthetic her left foot has dropped, and the top and outer edge of the foot are numb. The sole feels slightly numb too.',
    exam: 'Left-sided strength: hip flexion 5, hip abduction 5, knee flexion 4, knee extension 5, ankle dorsiflexion 1, great toe extension 1, ankle eversion 2, ankle inversion 4, ankle plantar flexion 4+, toe flexion 4. Left ankle reflex reduced; knee reflex normal. Reduced pinprick on the dorsum and lateral border of the foot, patchy on the sole.',
    lesions: [], left: [{ at: 'SCIP', axon: 0.75 }, { at: 'SCIT', axon: 0.25 }],
    dx: 'Left sciatic neuropathy at the hip after hip replacement, worst in the peroneal division.',
    answer: { loc: 'sci', path: ['axonal'], side: 'L' },
    teach: [
      'The short head of biceps femoris is denervated. Its branch leaves the peroneal division in the thigh, so the lesion is above the fibular head.',
      'Tibial-division muscles (medial gastrocnemius, tibialis posterior, FDL, the long head of biceps femoris) are denervated too, though less weak, and the sural SNAP is lower than on the right: the tibial division is involved as well.',
      'Gluteus medius, gluteus maximus and the paraspinals are normal: below the gluteal nerves and the roots.',
      'The peroneal division is hurt more often and more severely in sciatic lesions, so a sciatic lesion can look like a peroneal neuropathy. There is no block across the fibular head.'
    ],
    key: [['Peroneal motor across the fibular head', ['ncs:perM', 'ncs:perTA']], ['Superficial peroneal SNAP', ['ncs:spS']], ['Sural SNAP or tibial motor', ['ncs:sur', 'ncs:tibM']], ['Needle short head of biceps femoris', ['emg:Biceps femoris, short head']], ['A tibial-division muscle', ['emg:Medial gastrocnemius', 'emg:Tibialis posterior', 'emg:FDL', 'emg:Biceps femoris, long head', 'emg:Semitendinosus']], ['A gluteal muscle', ['emg:Gluteus medius', 'emg:Gluteus maximus', 'emg:Tensor fasciae latae']], ['The right leg', ['side:R']]],
    pattern: 'Denervation of the short head of biceps femoris and of tibial-division muscles, low peroneal and sural SNAPs, normal gluteal muscles and paraspinals, and no block at the fibular head: sciatic neuropathy.',
    wrong: {
      'per-fh': 'A peroneal neuropathy at the fibular head spares the short head of biceps femoris and the tibial nerve. Here both are denervated and there is no block at the fibular head.',
      dpn: 'A deep peroneal lesion spares peroneus longus, the superficial peroneal SNAP and the tibial nerve. Here all are involved.',
      l5: 'L5 radiculopathy keeps the SNAPs normal and denervates gluteus medius and the paraspinals. Here the superficial peroneal SNAP is low and those muscles are normal.',
      'ls-plex': 'A lumbosacral plexopathy would involve the gluteal muscles. Here they are normal.'
    }
  },
  {
    id: 'dlrpn', limb: 'leg', set: 'double', title: 'Severe thigh pain, then a weak leg', who: '64-year-old man', weeks: 12,
    from: 'Endocrinology', q: 'Right thigh weakness and weight loss in a diabetic. ?Femoral neuropathy.',
    hx: 'Three months ago he had severe burning pain in the right hip and thigh that kept him awake for weeks, and he lost 10 kg without trying. As the pain eased, the right thigh became weak and he now walks with a stick. Type 2 diabetes for eight years; numb toes for two.',
    exam: 'Wasting of the right quadriceps and hip girdle. Right-sided strength: hip flexion 3, hip adduction 3, hip abduction 4, knee extension 3, knee flexion 4+, ankle dorsiflexion 4+, ankle plantar flexion 5. Left leg: hip flexion 5−, all else 5. Right knee reflex absent; both ankle reflexes absent. Reduced pinprick on the right anterior thigh and in both feet to the ankles.',
    lesions: [{ at: 'LP', axon: 0.65 }, { at: 'SP', axon: 0.15 }, { at: 'R_L3', axon: 0.2 }, { at: 'R_L4', axon: 0.2 }, { at: 'LEN', axon: 0.35, sens: 0.75 }],
    left: [{ at: 'LEN', axon: 0.35, sens: 0.75 }],
    dx: 'Diabetic lumbosacral radiculoplexus neuropathy (diabetic amyotrophy) on the right, with a background length-dependent diabetic polyneuropathy.',
    answer: { loc: 'ls-plex', path: ['axonal'], side: 'R' },
    answer2: { loc: 'pn', path: ['axonal'], side: 'both', fibres: 'sm' },
    teach: [
      'Denervation in femoral (vasti, iliopsoas) and obturator (adductor longus) muscles, and less in the gluteal muscles, on the right: lumbar more than sacral plexus. A femoral neuropathy would spare adductor longus.',
      'The right L3–4 paraspinals are mildly denervated too: the roots are involved as well as the plexus (a radiculoplexus neuropathy), as is usual in this condition.',
      'Low sural and superficial peroneal SNAPs on both sides and distal denervation in both feet: a background length-dependent polyneuropathy.',
      'Severe pain, weight loss and asymmetric proximal weakness in a person with diabetes: diabetic lumbosacral radiculoplexus neuropathy (a microvasculitis). It often spreads to the other leg and recovers slowly over months.'
    ],
    key: [['Needle iliopsoas or a vastus', ['emg:Iliopsoas', 'emg:Vastus lateralis', 'emg:Vastus medialis']], ['Needle adductor longus', ['emg:Adductor longus']], ['Needle a gluteal muscle', ['emg:Gluteus medius', 'emg:Gluteus maximus', 'emg:Tensor fasciae latae']], ['Lumbar paraspinals', ['emg:Lumbar paraspinals, L3–4', 'emg:Lumbar paraspinals, L5–S1']], ['Sural or superficial peroneal SNAP', ['ncs:sur', 'ncs:spS']], ['The left leg', ['side:L']]],
    miss: {
      'ls-plex': 'Fibrillations in the right iliopsoas, adductor longus and vasti, and less in the gluteal muscles: a right lumbosacral plexus lesion. The symmetric polyneuropathy does not reach the thigh.',
      pn: 'The sural and superficial peroneal SNAPs are low on both sides, with distal denervation in both feet: a length-dependent polyneuropathy as well.'
    },
    pattern: 'Asymmetric denervation of femoral, obturator and gluteal muscles with some paraspinal change after severe thigh pain, on a background of symmetric distal sensory and motor loss: diabetic radiculoplexus neuropathy plus polyneuropathy.',
    wrong: {
      fem: 'Femoral neuropathy spares adductor longus and the gluteal muscles. Here both are denervated.',
      l3: 'One root cannot denervate the femoral, obturator and gluteal muscles this much, and the pain, weight loss and slow course fit diabetic amyotrophy.',
      l4: 'One root cannot denervate the femoral, obturator and gluteal muscles this much, and the pain, weight loss and slow course fit diabetic amyotrophy.',
      mnd: 'Motor neuron disease spares sensation and is not painful. Here the SNAPs are low and the onset was with severe pain.'
    }
  },
  {
    id: 'per-pn', limb: 'leg', set: 'double', title: 'Sudden foot drop in a man with numb feet', who: '59-year-old man', weeks: 5,
    from: 'Family physician', q: 'Right foot drop; known diabetic neuropathy. Please assess.',
    hx: 'Five weeks ago, after a long day kneeling to lay a floor, his right foot began to slap on the ground. He has had numb, burning feet from diabetes for three years.',
    exam: 'Right-sided strength: hip and knee 5, ankle dorsiflexion 2, great toe extension 2, ankle eversion 3, ankle inversion 5, ankle plantar flexion 5. Left-sided strength: ankle dorsiflexion 5, great toe extension 4+. Ankle reflexes absent on both sides; knee reflexes normal. Reduced pinprick in both feet to the ankles, and on the right lateral shin and dorsum of the foot.',
    lesions: [{ at: 'CPN', axon: 0.3, block: 0.6, dem: 0.6, focal: 30, spread: 0.5 }, { at: 'LEN', axon: 0.4, sens: 0.7 }],
    left: [{ at: 'LEN', axon: 0.4, sens: 0.7 }],
    dx: 'Right common peroneal neuropathy at the fibular head (conduction block from kneeling), with a background diabetic length-dependent polyneuropathy.',
    answer: { loc: 'per-fh', path: ['both', 'demy'], side: 'R' },
    answer2: { loc: 'pn', path: ['axonal'], side: 'both', fibres: 'sm' },
    teach: [
      'The right peroneal CMAP falls by more than half from below to above the fibular head, with focal slowing: conduction block at the fibular head.',
      'The polyneuropathy lowers both sural and superficial peroneal SNAPs and the distal CMAPs on both sides. It does not cause a focal block.',
      'Nerves damaged by diabetes are more vulnerable to compression. Record from tibialis anterior as well as EDB, since EDB may already be small from the polyneuropathy.',
      'Gluteus medius and the L5–S1 paraspinals are normal: not L5. Tibialis posterior and the other distal muscles show some denervation on both sides from the polyneuropathy, so they cannot settle the question.'
    ],
    key: [['Peroneal motor across the fibular head', ['ncs:perM', 'ncs:perTA']], ['Sural SNAP', ['ncs:sur']], ['Tibial motor', ['ncs:tibM']], ['Needle tibialis anterior', ['emg:Tibialis anterior']], ['Needle gluteus medius or the L5–S1 paraspinals', ['emg:Gluteus medius', 'emg:Tensor fasciae latae', 'emg:Lumbar paraspinals, L5–S1']], ['The left leg', ['side:L']]],
    miss: {
      'per-fh': 'The right peroneal CMAP falls by more than half across the fibular head, with focal slowing: a focal block that a polyneuropathy does not cause.',
      pn: 'Both sural SNAPs are low and the distal foot muscles are denervated on both sides: a background polyneuropathy.'
    },
    pattern: 'Conduction block across one fibular head, on a background of symmetric low SNAPs and distal denervation: peroneal neuropathy on top of a polyneuropathy.',
    wrong: {
      l5: 'L5 radiculopathy causes no block at the fibular head and denervates gluteus medius and the paraspinals. Here those are normal and there is a block.',
      sci: 'A sciatic lesion would denervate the short head of biceps femoris and cause no block at the fibular head.',
      dpn: 'A deep peroneal lesion spares peroneus longus and the superficial peroneal skin. Here eversion is weak and the lateral shin is numb.'
    }
  }
];
