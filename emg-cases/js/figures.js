// ===================== FIGURES: arm and leg drawing geometry (coordinates only) =====================

// ===================== arm figure geometry (from the brachial plexus simulator) =====================
// Drawn in the anterior frame: right arm, anatomical position, lateral (radial) side
// on the left, trunk on the right. The posterior view is the mirror image.
const AW = 380, AH = 770;
const XL = [[84, 86], [110, 87], [150, 92], [195, 101], [230, 103], [280, 103], [320, 101], [345, 96], [385, 96], [440, 104], [500, 111], [545, 114], [575, 113], [605, 108], [640, 104], [662, 104]];
const XR = [[118, 205], [150, 199], [220, 193], [290, 194], [328, 199], [352, 196], [420, 186], [480, 174], [545, 167], [575, 168], [605, 186], [640, 193], [662, 191]];
function interp(Pt, y) {
  const n = Pt.length;
  if (y <= Pt[0][0]) return Pt[0][1];
  if (y >= Pt[n - 1][0]) return Pt[n - 1][1];
  let i = 0; while (Pt[i + 1][0] < y) i++;
  const [y0, x0] = Pt[i], [y1, x1] = Pt[i + 1];
  const m = k => { const a = Pt[Math.max(0, k - 1)], b = Pt[Math.min(n - 1, k + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
  const h = y1 - y0, u = (y - y0) / h, m0 = m(i) * h, m1 = m(i + 1) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * x0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * x1 + (u3 - u2) * m1;
}
const ARM_D = (() => {
  let d = 'M 205 118 C 196 80 178 40 150 24 C 118 22 92 44 86 84';
  for (let y = 86; y <= 662; y += 2) d += ` L ${interp(XL, y).toFixed(1)} ${y}`;
  d += ' L 108 670 L 186 668'; // web of the fingers
  for (let y = 662; y >= 118; y -= 2) d += ` L ${interp(XR, y).toFixed(1)} ${y}`;
  return d + ' Z';
})();
const TORSO_D = 'M 330 -10 C 328 10 300 18 250 22 C 210 25 175 22 150 24 L 205 118 C 215 160 222 250 226 350 C 270 357 320 357 372 350 L 372 -10 Z';
const DIG = {
  1: { b: [112, 598], t: [82, 672], rb: 15, rt: 10.5 },
  2: { b: [116, 650], t: [111, 733], rb: 10, rt: 8.5 },
  3: { b: [138, 652], t: [138, 744], rb: 10.5, rt: 8.8 },
  4: { b: [160, 650], t: [164, 736], rb: 10, rt: 8.5 },
  5: { b: [181, 645], t: [190, 710], rb: 9, rt: 7.6 }
};
function capsuleD(c) {
  const [bx, by] = c.b, [tx, ty] = c.t, L = Math.hypot(tx - bx, ty - by), dx = (tx - bx) / L, dy = (ty - by) / L, nx = -dy, ny = dx, k = 4 / 3;
  const p = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);
  const B1 = [bx + nx * c.rb, by + ny * c.rb], T1 = [tx + nx * c.rt, ty + ny * c.rt], T2 = [tx - nx * c.rt, ty - ny * c.rt], B2 = [bx - nx * c.rb, by - ny * c.rb];
  return `M ${p(...B1)} L ${p(...T1)} C ${p(T1[0] + dx * c.rt * k, T1[1] + dy * c.rt * k)} ${p(T2[0] + dx * c.rt * k, T2[1] + dy * c.rt * k)} ${p(...T2)} L ${p(...B2)} C ${p(B2[0] - dx * c.rb * k, B2[1] - dy * c.rb * k)} ${p(B1[0] - dx * c.rb * k, B1[1] - dy * c.rb * k)} ${p(...B1)} Z`;
}
function capsuleHit(c, x, y) {
  const [bx, by] = c.b, vx = c.t[0] - bx, vy = c.t[1] - by;
  const u = Math.max(0, Math.min(1, ((x - bx) * vx + (y - by) * vy) / (vx * vx + vy * vy)));
  const px = bx + vx * u, py = by + vy * u;
  return { dist: Math.hypot(x - px, y - py), r: c.rb + (c.rt - c.rb) * u, cross: vx * (y - by) - vy * (x - bx) };
}
const LIMB_D = [ARM_D, ...[1, 2, 3, 4, 5].map(k => capsuleD(DIG[k]))];
const BODY_D = [TORSO_D, ...LIMB_D];
// surface details that tell palm from dorsum: creases on the front; nails, knuckles and the olecranon on the back
function detailD(surf) {
  const lines = [], nails = [];
  const at = (c, u) => { const dx = c.t[0] - c.b[0], dy = c.t[1] - c.b[1], L = Math.hypot(dx, dy); return { x: c.b[0] + dx * u, y: c.b[1] + dy * u, ux: dx / L, uy: dy / L, r: c.rb + (c.rt - c.rb) * u }; };
  const across = (c, u, k, bow) => { const q = at(c, u), nx = -q.uy, ny = q.ux, w = q.r * k; return `M ${(q.x - nx * w).toFixed(1)} ${(q.y - ny * w).toFixed(1)} Q ${(q.x + q.ux * bow).toFixed(1)} ${(q.y + q.uy * bow).toFixed(1)} ${(q.x + nx * w).toFixed(1)} ${(q.y + ny * w).toFixed(1)}`; };
  const fu = k => (y => (y - DIG[k].b[1]) / (DIG[k].t[1] - DIG[k].b[1])); // finger fraction from a y value
  if (surf === 'ant') {
    lines.push('M 118 572 Q 141 578 166 572', 'M 119 582 Q 142 588 168 583');           // wrist creases
    lines.push('M 108 626 C 122 618 132 602 137 584');                                    // thenar crease
    lines.push('M 112 628 C 132 624 154 624 178 632');                                    // proximal palmar crease
    lines.push('M 192 628 C 172 630 152 638 132 650');                                    // distal palmar crease
    lines.push('M 120 330 Q 150 340 182 331');                                            // elbow crease
    for (const k of [2, 3, 4, 5]) { const f = fu(k); for (const y of [672, 0]) { if (y) lines.push(across(DIG[k], f(y), .85, 1.5)); } lines.push(across(DIG[k], .58, .8, 1.5), across(DIG[k], .8, .75, 1.5)); }
    lines.push(across(DIG[1], .74, .8, 1.5));
  } else {
    lines.push('M 138 342 Q 150 330 162 342');                                            // olecranon
    for (const k of [2, 3, 4, 5]) {
      const q = at(DIG[k], fu(k)(660)); lines.push(`M ${q.x - 7} ${q.y + 2} Q ${q.x} ${q.y - 6} ${q.x + 7} ${q.y + 2}`); // knuckle
      lines.push(across(DIG[k], .56, .5, -2), across(DIG[k], .6, .45, -2));               // PIP wrinkles
    }
    for (const k of [1, 2, 3, 4, 5]) { // nails
      const c = DIG[k], q = at(c, 1 - (c.rt * 1.15) / Math.hypot(c.t[0] - c.b[0], c.t[1] - c.b[1])), nx = -q.uy, ny = q.ux, a = c.rt * .62, b = c.rt * 1.05;
      const p1 = [q.x - q.ux * b, q.y - q.uy * b], p2 = [q.x + q.ux * b, q.y + q.uy * b];
      nails.push(`M ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} C ${(p1[0] + nx * a * 1.33).toFixed(1)} ${(p1[1] + ny * a * 1.33).toFixed(1)} ${(p2[0] + nx * a * 1.33).toFixed(1)} ${(p2[1] + ny * a * 1.33).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} C ${(p2[0] - nx * a * 1.33).toFixed(1)} ${(p2[1] - ny * a * 1.33).toFixed(1)} ${(p1[0] - nx * a * 1.33).toFixed(1)} ${(p1[1] - ny * a * 1.33).toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Z`);
    }
  }
  return { lines, nails };
}
const DETAIL = { ant: detailD('ant'), post: detailD('post') };
const DETAIL_INK = 'rgba(95,62,50,.6)';
// ---------- muscle view (SVG) ----------
function smooth(pts) {
  const n = pts.length; let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += ` C ${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d + ' Z';
}
// Point helpers: P2(y, t) places a point on the limb at height y, fraction t across it
// (0 = lateral/radial edge, 1 = medial/ulnar edge). band() builds a muscle between a
// lateral and a medial keyframed boundary, so limb muscles always fit the outline.
const P2 = (y, t) => { const xl = interp(XL, y), xr = interp(XR, y); return [+(xl + (xr - xl) * t).toFixed(1), y]; };
function lin(K, y) { if (y <= K[0][0]) return K[0][1]; for (let i = 0; i < K.length - 1; i++) if (y <= K[i + 1][0]) { const [y0, a] = K[i], [y1, b] = K[i + 1]; return a + (b - a) * (y - y0) / (y1 - y0); } return K[K.length - 1][1]; }
function band(L, R) {
  const side = (K, rev) => { const y0 = K[0][0], y1 = K[K.length - 1][0], n = Math.max(2, Math.round((y1 - y0) / 14)), out = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; out.push(P2(y, lin(K, y))); } return rev ? out.reverse() : out; };
  return side(L, false).concat(side(R, true));
}
const T = pts => pts.map(([y, t]) => P2(y, t));
// [muscle name from BP.MUSCLES ('~Label' = ungraded, '=Label' = tendon/fascia), points, clip: 'body' | 'limb']
const MUS_ANT = [
  ['Serratus anterior', [[216, 200], [236, 222], [258, 246], [270, 262], [252, 270], [270, 292], [248, 296], [266, 320], [242, 324], [262, 346], [228, 350], [225, 290], [220, 240]], 'body'],
  ['Pectoralis major, sternal', [[374, 84], [376, 200], [376, 300], [340, 304], [292, 278], [256, 242], [226, 200], [206, 176], [180, 166], [150, 156], [154, 132], [220, 112], [300, 96]], 'body'],
  ['Pectoralis major, clavicular', [[200, 40], [250, 36], [310, 32], [376, 30], [376, 84], [300, 94], [220, 110], [156, 132], [150, 118], [170, 88], [186, 60]], 'body'],
  ['~Coracobrachialis', band([[130, .6], [215, .72]], [[130, .82], [215, .84]]), 'limb'],
  ['Brachialis', band([[215, -.1], [300, -.05], [352, .2]], [[215, .3], [262, .9], [300, .9], [352, .72]]), 'limb'],
  ['Triceps', band([[150, .84], [230, .86], [308, .92]], [[150, 1.1], [308, 1.1]]), 'limb'],
  ['Biceps', band([[148, .36], [180, .24], [240, .19], [290, .27], [320, .42]], [[148, .62], [180, .72], [240, .8], [290, .76], [320, .6]]), 'limb'],
  ['=Biceps tendon', band([[312, .44], [352, .47]], [[312, .57], [352, .55]]), 'limb'],
  ['Deltoid', band([[20, -.4], [215, -.1]], [[20, 1.0], [60, .8], [100, .6], [150, .38], [190, .18], [215, .04]]), 'limb'],
  ['FDS', band([[395, .3], [470, .3], [545, .34]], [[395, .86], [470, .84], [545, .8]]), 'limb'],
  ['FCU', band([[332, .82], [400, .86], [480, .82], [522, .83]], [[332, 1.15], [522, 1.12]]), 'limb'],
  ['=FCU tendon', band([[512, .84], [574, .86]], [[512, .97], [574, .95]]), 'limb'],
  ['~Palmaris longus', band([[338, .86], [400, .64], [455, .55]], [[338, .97], [400, .78], [455, .64]]), 'limb'],
  ['=PL tendon', band([[450, .57], [574, .5]], [[450, .62], [574, .55]]), 'limb'],
  ['FCR', band([[338, .78], [400, .5], [472, .35]], [[338, .9], [400, .67], [472, .46]]), 'limb'],
  ['=FCR tendon', band([[466, .36], [574, .29]], [[466, .44], [574, .36]]), 'limb'],
  ['Pronator teres', band([[328, .9], [380, .55], [428, .24]], [[342, 1.02], [392, .68], [442, .3]]), 'limb'],
  ['Brachioradialis', band([[255, -.2], [566, -.1]], [[255, .16], [300, .22], [350, .32], [400, .32], [460, .24], [500, .16], [530, .1]]), 'limb'],
  ['=BR tendon', band([[522, .0], [568, .03]], [[522, .12], [568, .12]]), 'limb'],
  ['=Palmar aponeurosis', [[136, 584], [166, 584], [176, 650], [132, 652]], 'limb'],
  ['Adductor pollicis', [[112, 642], [124, 650], [140, 646], [154, 632], [154, 622], [140, 628], [124, 636]], 'limb'],
  ['Opponens pollicis', [[104, 582], [97, 600], [95, 620], [101, 637], [110, 632], [108, 612], [108, 594]], 'limb'],
  ['APB', [[112, 578], [104, 596], [104, 618], [112, 636], [124, 640], [132, 622], [128, 598], [120, 582]], 'limb'],
  ['ADM', [[172, 584], [184, 590], [194, 610], [196, 640], [188, 654], [178, 644], [172, 612]], 'limb']
];
const MUS_POST = [
  ['Rhomboids', [[342, 50], [376, 18], [378, 200], [340, 226], [310, 236], [318, 190], [330, 120]], 'body'],
  ['Infraspinatus', [[176, 48], [230, 54], [290, 64], [336, 74], [332, 120], [322, 170], [300, 184], [268, 170], [236, 140], [210, 110], [192, 80]], 'body'],
  ['Supraspinatus', [[178, 32], [220, 24], [270, 28], [320, 40], [340, 50], [336, 66], [290, 58], [240, 48], [195, 44]], 'body'],
  ['~Teres minor (axillary)', [[198, 118], [230, 138], [252, 160], [242, 172], [218, 152], [196, 130]], 'body'],
  ['~Teres major', [[250, 170], [290, 190], [306, 206], [290, 222], [250, 200], [214, 166], [202, 144], [222, 150]], 'body'],
  ['Latissimus dorsi', [[378, 196], [378, 364], [300, 364], [230, 364], [224, 300], [220, 250], [214, 200], [206, 150], [220, 170], [250, 205], [290, 236], [320, 236], [350, 220]], 'body'],
  ['Triceps', band([[140, .55], [200, .04], [250, -.06], [300, .0], [334, .28]], [[120, 1.1], [300, 1.1], [322, .86], [338, .72]]), 'limb'],
  ['=Triceps tendon', band([[286, .38], [338, .4]], [[286, .66], [338, .64]]), 'limb'],
  ['Deltoid', band([[20, -.4], [215, -.1]], [[20, 1.05], [60, .95], [110, .72], [160, .42], [200, .2], [215, .04]]), 'limb'],
  ['FCU', band([[330, .8], [400, .88], [562, .88]], [[330, 1.15], [562, 1.12]]), 'limb'],
  ['~Anconeus', T([[326, .42], [330, .68], [372, .72], [362, .56]]), 'limb'],
  ['ECU', band([[340, .52], [400, .66], [470, .7], [548, .72]], [[340, .62], [400, .82], [470, .84], [548, .82]]), 'limb'],
  ['=ECU tendon', band([[540, .73], [574, .75]], [[540, .8], [574, .82]]), 'limb'],
  ['~Extensor digiti minimi', band([[345, .44], [400, .58], [470, .6], [545, .6]], [[345, .5], [400, .65], [470, .67], [545, .66]]), 'limb'],
  ['EDC', band([[335, .3], [380, .38], [450, .4], [540, .42]], [[335, .42], [380, .56], [450, .58], [540, .56]]), 'limb'],
  ['~ECRB', band([[340, .18], [400, .25], [470, .24], [512, .22]], [[340, .3], [400, .36], [470, .34], [512, .3]]), 'limb'],
  ['=ECRB tendon', band([[505, .23], [574, .23]], [[505, .29], [574, .28]]), 'limb'],
  ['ECRL', band([[285, .04], [340, .1], [400, .14], [500, .13]], [[285, .14], [340, .2], [400, .25], [480, .22], [505, .19]]), 'limb'],
  ['=ECRL tendon', band([[498, .14], [574, .15]], [[498, .19], [574, .2]]), 'limb'],
  ['Brachioradialis', band([[255, -.2], [470, -.1]], [[255, .14], [340, .12], [400, .13], [470, .09]]), 'limb'],
  ['~APL / EPB', T([[466, .42], [478, .5], [505, .36], [535, .16], [552, .04], [546, -.04], [520, .12], [490, .3]]), 'limb'],
  ['First dorsal interosseous', [[114, 600], [108, 616], [106, 634], [108, 650], [114, 660], [122, 654], [124, 634], [121, 612]], 'limb'],
  ['ADM', [[174, 588], [186, 594], [195, 614], [196, 642], [188, 654], [178, 640], [174, 612]], 'limb']
];
const DEEP = ['Subscapularis', 'Supinator', 'EIP', 'EPL', 'FDP 2–3', 'FDP 4–5', 'FPL', 'Pronator quadratus'];
const ARM_G = { BODY_D, LIMB_D, DETAIL, XL, XR, MUS_ANT, MUS_POST };

// ===================== leg figure geometry (redrawn 2026-11-30) =====================
// Traced from the anterior plate of Gray's Anatomy muscles collaged by Mikael Häggström
// ("Muscles anterior.png", Wikimedia Commons, public domain: Gray's Anatomy, 20th US edition, 1918).
// EDG holds the outline of the right leg measured on that image in pixels: [y, lateral x, medial x]; above the
// crotch the medial edge is the midline (x 481). Muscle borders were placed over the same plate by eye.
// The posterior plate in that collage is a deep dissection (gluteus maximus removed), so the back view reuses the
// front outline mirrored, and the gluteal and posterior muscles are drawn from standard anatomy.
// Frame: as for the arm, right leg in anatomical position, lateral side on the left, midline at x = 372;
// the posterior view is the mirror image. 1 image pixel = 0.85 units; image y 670 (waist) = 0.
const IMG_Y0 = 670, IMG_K = 0.85;
const fy = Y => +((Y - IMG_Y0) * IMG_K).toFixed(1), fx = X => +(372 - (481 - X) * IMG_K).toFixed(1);
const pI = pts => pts.map(([X, Y]) => [fx(X), fy(Y)]);
const EDG = [[650, 347, 481], [670, 345, 481], [690, 343, 481], [710, 337, 481], [730, 335, 481], [750, 332, 481], [770, 327, 481], [790, 325, 481],
  [810, 325, 481], [826, 322, 481], [834, 322, 478], [840, 322, 473], [850, 321, 469], [860, 321, 467], [880, 323, 464], [900, 326, 463], [920, 327, 462],
  [940, 332, 459], [960, 336, 456], [980, 340, 459], [1000, 346, 463], [1020, 353, 467], [1040, 360, 468], [1060, 366, 465], [1080, 367, 462],
  [1100, 366, 460], [1120, 366, 456], [1140, 363, 447], [1160, 357, 443], [1180, 349, 446], [1200, 345, 451], [1220, 344, 453], [1240, 344, 452],
  [1260, 350, 446], [1280, 356, 444], [1300, 361, 443], [1320, 366, 438], [1340, 371, 433], [1360, 376, 431], [1380, 380, 434], [1400, 382, 437],
  [1420, 382, 442], [1440, 383, 442], [1460, 381, 445], [1480, 377, 447], [1500, 372, 449], [1520, 367, 451], [1540, 364, 452]];
const LXL = EDG.map(([Y, l]) => [fy(Y), fx(l)]);
const LXR = EDG.map(([Y, , m]) => [fy(Y), fx(m)]);
const LP2 = (y, t) => { const xl = interp(LXL, y), xr = interp(LXR, y); return [+(xl + (xr - xl) * t).toFixed(1), y]; };
// a point at image height Y, fraction t across the leg (0 lateral, 1 medial)
const LPI = (Y, t) => LP2(fy(Y), t);
function bandL(L, R) {
  const side = (K, rev) => { const y0 = K[0][0], y1 = K[K.length - 1][0], n = Math.max(2, Math.round((y1 - y0) / 12)), out = []; for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; out.push(LP2(y, lin(K, y))); } return rev ? out.reverse() : out; };
  return side(L, false).concat(side(R, true));
}
// the same, with keyframes given as [image y, fraction]
const bandI = (L, R) => bandL(L.map(([Y, t]) => [fy(Y), t]), R.map(([Y, t]) => [fy(Y), t]));
const LEG_G = (() => {
  // outline: down the lateral edge, across the bases of the toes, up the medial edge and the midline
  let d = `M ${fx(481)} ${fy(650)} L ${fx(347)} ${fy(650)}`;
  for (let y = fy(650); y <= fy(1506); y += 2) d += ` L ${interp(LXL, y).toFixed(1)} ${y.toFixed(1)}`;
  d += ` C ${fx(370)} ${fy(1516)} ${fx(410)} ${fy(1522)} ${fx(451)} ${fy(1520)}`;
  for (let y = fy(1518); y >= fy(650); y -= 2) d += ` L ${interp(LXR, y).toFixed(1)} ${y.toFixed(1)}`;
  const LEG_D = d + ' Z';
  // from behind: the same leg ending in the heel
  let dp = `M ${fx(481)} ${fy(650)} L ${fx(347)} ${fy(650)}`;
  for (let y = fy(650); y <= fy(1462); y += 2) dp += ` L ${interp(LXL, y).toFixed(1)} ${y.toFixed(1)}`;
  dp += ` C ${fx(378)} ${fy(1486)} ${fx(392)} ${fy(1508)} ${fx(412)} ${fy(1508)} C ${fx(432)} ${fy(1508)} ${fx(445)} ${fy(1486)} ${fx(445)} ${fy(1462)}`;
  for (let y = fy(1460); y >= fy(650); y -= 2) dp += ` L ${interp(LXR, y).toFixed(1)} ${y.toFixed(1)}`;
  const LEG_POST_D = dp + ' Z';
  // toes, measured on the plate: base and tip (image px), radii in frame units
  const toe = (b, t, rb, rt) => ({ b: [fx(b[0]), fy(b[1])], t: [fx(t[0]), fy(t[1])], rb, rt });
  const TOE = { 1: toe([438, 1512], [439, 1552], 10, 9.4), 2: toe([419, 1516], [420, 1551], 7, 6.4), 3: toe([403, 1515], [403, 1546], 6.5, 6), 4: toe([388, 1512], [387, 1540], 6, 5.5), 5: toe([374, 1507], [372, 1532], 5.5, 5) };
  const LIMB = [LEG_D, ...[1, 2, 3, 4, 5].map(k => capsuleD(TOE[k]))];
  const nail = c => { const dx = c.t[0] - c.b[0], dy = c.t[1] - c.b[1], L = Math.hypot(dx, dy), qx = c.t[0] - dx / L * c.rt * .55, qy = c.t[1] - dy / L * c.rt * .55, a = (c.rt * .55).toFixed(1), b = (c.rt * .62).toFixed(1);
    return `M ${(qx - a).toFixed(1)} ${qy.toFixed(1)} A ${a} ${b} 0 1 0 ${(qx + +a).toFixed(1)} ${qy.toFixed(1)} A ${a} ${b} 0 1 0 ${(qx - a).toFixed(1)} ${qy.toFixed(1)} Z`; };
  const P = (X, Y) => `${fx(X)} ${fy(Y)}`;
  const DET = {
    ant: { lines: [`M ${P(392, 1418)} Q ${P(412, 1424)} ${P(432, 1416)}`], nails: [1, 2, 3, 4, 5].map(k => nail(TOE[k])) },  // ankle crease, toenails
    post: { lines: [`M ${P(392, 1100)} Q ${P(412, 1106)} ${P(436, 1098)}`], nails: [] } // popliteal crease
  };
  // bony relief, drawn as soft shading over the skin and muscles: [cx, cy, rx, ry] in image px
  const RELIEF = { ant: [[413, 1074, 18, 21], [386, 1444, 6, 9], [437, 1428, 6, 9]], post: [[386, 1444, 6, 9], [437, 1428, 6, 9]] };
  // muscle ends taper (left and right keyframes meet), as the bellies do on the plate
  const MUS_ANT = [
    ['Tensor fasciae latae', bandI([[703, .06], [740, .01], [800, 0]], [[703, .1], [740, .17], [790, .14], [800, .06]]), 'limb'],
    ['=Iliotibial band', bandI([[795, 0], [1062, -.02]], [[795, .06], [1000, .09], [1062, .08]]), 'limb'],
    ['Vastus lateralis', bandI([[790, .06], [1000, .06], [1058, .14]], [[790, .12], [850, .26], [960, .3], [1040, .27], [1058, .18]]), 'limb'],
    ['~Rectus femoris', bandI([[730, .22], [760, .2], [850, .27], [950, .32], [1016, .42]], [[730, .26], [760, .32], [850, .5], [950, .56], [1016, .48]]), 'limb'],
    ['=Quadriceps tendon', bandI([[1008, .38], [1056, .4]], [[1008, .52], [1056, .6]]), 'limb'],
    ['Vastus medialis', bandI([[920, .8], [960, .66], [1030, .6], [1066, .62]], [[920, .86], [960, .92], [1000, .98], [1066, .86]]), 'limb'],
    ['Iliopsoas', bandI([[766, .44], [842, .5]], [[766, .62], [842, .62]]), 'limb'],
    ['~Pectineus', bandI([[790, .62], [855, .66]], [[790, .78], [855, .76]]), 'limb'],
    ['Adductor longus', bandI([[808, .78], [880, .7], [965, .74]], [[808, .92], [880, .92], [965, .8]]), 'limb'],
    ['~Gracilis', bandI([[840, .9], [1000, .96], [1100, .9]], [[840, 1.02], [1100, .98]]), 'limb'],
    ['~Sartorius', bandI([[703, .07], [800, .23], [900, .55], [1000, .82], [1080, .9], [1150, .84]], [[703, .11], [800, .35], [900, .67], [1000, .95], [1080, 1.0], [1150, .88]]), 'limb'],
    ['=Patellar tendon', bandI([[1090, .41], [1146, .46]], [[1090, .6], [1146, .58]]), 'limb'],
    ['~Soleus', bandI([[1280, .8], [1340, .74], [1410, .86]], [[1280, 1.02], [1410, 1.02]]), 'limb'],
    ['Medial gastrocnemius', bandI([[1150, .85], [1200, .7], [1260, .7], [1315, .88]], [[1150, 1.02], [1315, 1.02]]), 'limb'],
    ['=Tibia', bandI([[1150, .46], [1300, .5], [1410, .62]], [[1150, .64], [1300, .68], [1410, .74]]), 'limb'],
    ['Peroneus longus', bandI([[1135, 0], [1340, 0]], [[1135, .06], [1200, .14], [1340, .04]]), 'limb'],
    ['~EDL', bandI([[1175, .12], [1300, .12], [1420, .22]], [[1175, .14], [1300, .26], [1420, .3]]), 'limb'],
    ['Tibialis anterior', bandI([[1140, .3], [1170, .15], [1250, .17], [1350, .33]], [[1140, .44], [1170, .46], [1250, .45], [1350, .43]]), 'limb'],
    ['EHL', bandI([[1300, .29], [1430, .42]], [[1300, .31], [1360, .36], [1430, .48]]), 'limb'],
    ['=TA tendon', bandI([[1340, .34], [1468, .7]], [[1340, .44], [1468, .8]]), 'limb'],
    ['EDB', pI([[384, 1474], [394, 1469], [403, 1476], [403, 1489], [395, 1496], [386, 1492]]), 'limb'],
    ['Abductor hallucis', pI([[442, 1466], [448, 1476], [452, 1504], [450, 1530], [443, 1528], [440, 1500]]), 'limb']
  ];
  // gluteals last, so gluteus maximus covers the tops of the hamstrings as it does on the body
  const MUS_POST = [
    ['~Adductor magnus', bandI([[860, .74], [990, .9]], [[860, 1.02], [990, 1.0]]), 'limb'],
    ['~Semimembranosus', bandI([[900, .8], [960, .73], [1040, .76], [1100, .86]], [[900, .84], [960, .94], [1040, 1.02], [1100, .94]]), 'limb'],
    ['Semitendinosus', bandI([[860, .46], [980, .5], [1070, .68]], [[860, .68], [980, .72], [1070, .74]]), 'limb'],
    ['Biceps femoris, long head', bandI([[860, .16], [980, .1], [1085, .04]], [[860, .36], [980, .44], [1085, .12]]), 'limb'],
    ['Biceps femoris, short head', bandI([[975, 0], [1092, -.02]], [[975, .02], [1040, .13], [1092, .08]]), 'limb'],
    ['~Soleus', bandI([[1200, .02], [1300, .14], [1400, .34]], [[1200, .98], [1300, .86], [1400, .66]]), 'limb'],
    ['Peroneus longus', bandI([[1135, -.03], [1360, -.02]], [[1135, .04], [1220, .1], [1360, .04]]), 'limb'],
    ['~Lateral gastrocnemius', bandI([[1092, .22], [1130, .08], [1180, .04], [1250, .12], [1300, .36]], [[1092, .38], [1130, .48], [1180, .49], [1300, .46]]), 'limb'],
    ['Medial gastrocnemius', bandI([[1088, .58], [1130, .52], [1200, .51], [1330, .56]], [[1088, .76], [1130, .92], [1200, 1.02], [1280, .94], [1330, .6]]), 'limb'],
    ['=Achilles tendon', bandI([[1340, .4], [1475, .44]], [[1340, .62], [1475, .58]]), 'limb'],
    // gluteus medius: iliac crest down to the greater trochanter, its lower part under gluteus maximus
    ['Gluteus medius', pI([[340, 716], [352, 704], [380, 694], [415, 689], [446, 692], [456, 700], [436, 716], [404, 738], [372, 764], [348, 796], [336, 790], [332, 760]]), 'limb'],
    // gluteus maximus: sacrum and coccyx to the iliotibial band and gluteal tuberosity, lower border at the gluteal fold
    ['Gluteus maximus', pI([[452, 706], [466, 716], [474, 740], [478, 780], [480, 820], [478, 846], [462, 864], [436, 878], [408, 882], [378, 878], [354, 866], [340, 850], [342, 820], [346, 790], [370, 758], [402, 733], [434, 712]]), 'limb']
  ];
  const LANDMARKS = {
    ant: [[`M ${P(357, 702)} Q ${P(400, 760)} ${P(452, 812)}`, true]],     // inguinal ligament, ASIS to pubic tubercle
    post: [[`M ${P(338, 706)} Q ${P(400, 680)} ${P(460, 694)}`, true]] // iliac crest
  };
  const rel = a => a.map(([x, y, rx, ry]) => [fx(x), fy(y), rx * IMG_K, ry * IMG_K]);
  return { BODY_D: LIMB, LIMB_D: LIMB, BODY_D_POST: [LEG_POST_D], LIMB_D_POST: [LEG_POST_D], DETAIL: DET, XL: LXL, XR: LXR, MUS_ANT, MUS_POST, LANDMARKS, RELIEF: { ant: rel(RELIEF.ant), post: rel(RELIEF.post) } };
})();
// Stimulation and recording sites of the leg studies, in the same anterior frame (image px through LPI)
{
  const S = NCS.STUDIES, A = (Y, t) => ['ant', ...LPI(Y, t)], Pp = (Y, t) => ['post', ...LPI(Y, t)];
  S.perM.recPos = ['ant', fx(396), fy(1484)];
  [S.perM.sites[0].pos, S.perM.sites[1].pos, S.perM.sites[2].pos] = [A(1425, .42), A(1152, -.02), Pp(1096, .3)];
  S.perTA.recPos = A(1225, .3);
  [S.perTA.sites[0].pos, S.perTA.sites[1].pos] = [A(1152, -.02), Pp(1096, .3)];
  S.tibM.recPos = ['ant', fx(446), fy(1498)];
  [S.tibM.sites[0].pos, S.tibM.sites[1].pos] = [A(1432, .95), Pp(1098, .5)];
  S.sur.stimPos = Pp(1314, .3); S.sur.recPos = Pp(1450, .02);
  S.spS.stimPos = A(1314, .1); S.spS.recPos = A(1445, .38);
}
// Courses of the leg nerves (same format as NV below)
const LEG_NV = (() => {
  const solid = pts => [pts, false];
  const backLine = pts => [pts, false, 'post'], backDot = pts => [pts, true, 'post'];
  const frontDot = pts => [pts, true, 'ant'];
  const L = pts => pts.map(([Y, t]) => LPI(Y, t));
  const sci = L([[880, .45], [980, .44], [1060, .42], [1096, .4]]);                       // sciatic down the back of the thigh to the popliteal fossa
  const cpn = L([[1096, .4], [1110, .24], [1135, .06], [1152, -.02]]);                     // along the biceps tendon to the fibular neck
  const dp = L([[1152, -.02], [1170, .12], [1230, .3], [1330, .38], [1425, .42]]);        // deep peroneal in the anterior compartment
  const edb = [LPI(1425, .42), [fx(396), fy(1484)]];
  const ta = L([[1152, -.02], [1170, .14], [1225, .3]]);
  const sp = L([[1152, -.02], [1200, .08], [1314, .1], [1390, .22], [1445, .38]]);
  const tib = L([[1096, .4], [1110, .5], [1180, .55], [1300, .6], [1390, .78], [1432, .95]]);
  const ah = [LPI(1432, .95), [fx(446), fy(1498)]];
  const sur = L([[1180, .5], [1314, .3], [1400, .12], [1450, .02]]).concat([[fx(380), fy(1474)]]);
  return {
    perM: ['ant', [frontDot(sci), frontDot(cpn), solid(dp), solid(edb), backLine(sci), backLine(cpn), backDot(dp)]],
    perTA: ['ant', [frontDot(sci), frontDot(cpn), solid(ta), backLine(sci), backLine(cpn), backDot(ta)]],
    tibM: ['ant', [frontDot(sci), frontDot(tib), solid(ah), backLine(sci), backDot(tib), backDot(ah)]],
    sur: ['post', [solid(sur), frontDot(sur)]],
    spS: ['ant', [solid(sp), backDot(sp)]]
  };
})();
