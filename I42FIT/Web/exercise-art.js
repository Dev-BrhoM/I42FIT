'use strict';
// A small figure that performs each exercise, drawn here so it works offline.
// A move is a start and an end: shoulder S, hip H, foot A and hand W. Knees and elbows are worked out from
// the limb lengths. A limb can also turn around a fixed joint: knee K with a shin angle, elbow E with a forearm angle.
const exerciseArt = (() => {
  const ARM = 23, LEG = 32, FRAMES = 10;
  const mix = (a, b, t) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t;
  const turn = ([x, y], angle, length) => [x + Math.cos(angle * Math.PI / 180) * length, y + Math.sin(angle * Math.PI / 180) * length];
  const bend = (a, b, length, side) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, out = Math.sqrt(Math.max(0, length * length - d * d / 4)) * side;
    return [(a[0] + b[0]) / 2 + dy / d * out, (a[1] + b[1]) / 2 - dx / d * out];
  };
  const n = v => Math.round(v * 10) / 10, points = list => list.map(p => p.map(n).join()).join(' ');

  // Things that stand still.
  const line = (d, w = 6) => `<path class="fx-gear" stroke-width="${w}" d="${d}"/>`;
  const FLOOR = line('M18 137h164', 2), SEAT = line('M66 101h44M66 98 62 46M86 101v34'), BENCH = line('M42 98h80M54 98v37m56-37v37'), LOW = line('M40 97h44M48 97v38m28-38v38');
  const seated = {S: [78, 50], H: [82, 92], K: [113, 94], shin: 88}, standing = {S: [97, 30], H: [95, 72], A: [95, 133]};
  const lying = {S: [66, 87], H: [108, 87], A: [140, 133]};
  const hinged = {S: [112, 50], H: [80, 78], A: [96, 133]};
  const move = (muscle, from, to, more = {}) => ({muscle, from, to: {...from, ...to}, load: 'none', still: FLOOR, knee: 1, elbow: -1, ...more});
  const curl = more => move('arms', {...standing, E: [98, 53], fore: 82}, {fore: -52}, more);
  const row = more => move('back', {...hinged, W: [116, 94]}, {W: [103, 71]}, more);
  const benchPress = more => move('chest', {...lying, W: [72, 75]}, {W: [68, 42]}, {still: FLOOR + BENCH, elbow: 1, ...more});
  const squat = more => move('legs', {...standing, W: [106, 36]}, {S: [99, 65], H: [75, 100], W: [107, 71]}, {load: 'bar', at: 'S', ...more});
  const legCurl = (still, from, to) => move('legs', from, to, {still: FLOOR + still, load: 'pad', at: 'A'});

  const MOVES = {
    chestPress: move('chest', {...seated, W: [98, 64]}, {W: [122, 57]}, {still: FLOOR + SEAT + line('M150 135V30h-22', 4), load: 'grip'}),
    inclineChest: move('chest', {...seated, S: [72, 53], W: [92, 54]}, {W: [107, 26]}, {still: FLOOR + line('M66 101h44M66 98 54 50M86 101v34M150 135V14h-26', 6), load: 'grip'}),
    bench: benchPress({load: 'bar'}), benchDumbbell: benchPress({load: 'bell'}),
    inclineBench: move('chest', {S: [66, 70], H: [100, 94], A: [132, 133], W: [76, 58]}, {W: [76, 28]}, {still: FLOOR + line('M112 106 50 62M92 98v37M64 74v61'), load: 'bell', elbow: 1}),
    fly: move('chest', {front: true, W: [56, 44]}, {W: [5, 54]}, {load: 'cable', from1: [14, 24], still: FLOOR + line('M14 137V10M186 137V10', 4)}),
    pecDeck: move('chest', {front: true, W: [50, 30]}, {W: [7, 40]}, {load: 'grip', still: FLOOR + line('M100 20v84M78 104h44', 6)}),
    dips: move('chest', {S: [92, 34], H: [89, 76], A: [66, 112], W: [97, 78]}, {S: [98, 56], H: [88, 96], A: [66, 128]}, {still: FLOOR + line('M70 80h58M122 80v55')}),
    pushUp: move('chest', {S: [132, 86], H: [92, 101], A: [38, 128], W: [138, 131]}, {S: [134, 114], H: [93, 121]}, {}),
    deadlift: move('back', {S: [106, 63], H: [73, 90], A: [96, 133], W: [108, 108]}, {S: standing.S, H: standing.H, W: [101, 75]}, {load: 'bar'}),
    romanian: move('legs', {...standing, W: [101, 75]}, {S: [111, 54], H: [76, 77], W: [109, 99]}, {load: 'bar'}),
    pullUp: move('back', {S: [97, 52], H: [97, 94], K: [100, 125], shin: 160, W: [102, 8]}, {S: [94, 24], H: [94, 66], K: [100, 97]}, {still: FLOOR + line('M62 8h78', 5)}),
    pulldown: move('back', {...seated, S: [82, 50], W: [97, 8]}, {W: [99, 50]}, {still: FLOOR + SEAT + line('M150 135V4H97', 4), load: 'cable', from1: [97, 4]}),
    rowBar: row({load: 'bar'}), rowDumbbell: row({load: 'bell'}), rowTbar: row({load: 'bar', still: FLOOR + line('M168 134 116 94', 0)}),
    rowMachine: move('back', {...seated, S: [84, 51], W: [122, 64]}, {S: [79, 50], W: [96, 68]}, {still: FLOOR + line('M66 101h44M86 101v34M150 135V40M106 92V60', 5), load: 'cable', from1: [150, 64], elbow: -1}),
    rowCable: move('back', {S: [78, 63], H: [70, 104], A: [124, 112], W: [120, 76]}, {S: [70, 62], W: [87, 84]}, {still: FLOOR + line('M44 112h50M54 112v24M168 136V60', 5), load: 'cable', from1: [168, 78]}),
    pullover: move('back', {...lying, W: [30, 70]}, {W: [68, 42]}, {still: FLOOR + BENCH, load: 'bell', elbow: 1}),
    squat: squat({}),
    hack: move('legs', {S: [80, 34], H: [90, 75], A: [120, 128], W: [92, 46]}, {S: [62, 64], H: [74, 104], W: [74, 76]}, {still: FLOOR + line('M112 137l22-12M50 14l34 122', 5), load: 'pad', at: 'S'}),
    split: move('legs', {S: [94, 34], H: [94, 76], A: [122, 133], A2: [60, 106], W: [96, 78]}, {S: [92, 56], H: [90, 98], W: [94, 100]}, {still: FLOOR + line('M40 112h32M46 112v24M66 112v24', 5), load: 'bell'}),
    lunge: move('legs', {S: [94, 34], H: [94, 76], A: [122, 133], A2: [66, 131], W: [96, 78]}, {S: [92, 58], H: [92, 100], W: [94, 102]}, {load: 'bell'}),
    legPress: move('legs', {S: [48, 84], H: [81, 109], A: [106, 82], W: [68, 114]}, {A: [130, 71]}, {still: FLOOR + line('M36 80 72 118h26M60 112v24', 6), load: 'plate', at: 'A'}),
    legExtension: legCurl(SEAT, {...seated, W: [90, 92], shin: 95}, {shin: -5}), seatedLegCurl: legCurl(SEAT, {...seated, W: [90, 92], shin: 5}, {shin: 105}),
    lyingLegCurl: legCurl(BENCH, {S: [54, 84], H: [96, 86], K: [128, 88], shin: 2, W: [42, 106]}, {shin: -100}),
    hipThrust: move('legs', {S: [58, 84], H: [89, 113], A: [130, 133], W: [84, 108]}, {H: [100, 84], W: [92, 78]}, {still: FLOOR + LOW, load: 'bar', at: 'H'}),
    calf: move('calf', {...standing, A: [95, 128], W: [104, 40], toe: [107, 127]}, {S: [97, 20], H: [95, 62], A: [98, 119], W: [104, 30]}, {still: FLOOR + line('M96 132h30', 8), load: 'pad', at: 'S'}),
    overhead: move('shoulders', {...seated, W: [94, 44]}, {W: [84, 7]}, {still: FLOOR + SEAT, load: 'bell'}),
    shoulderMachine: move('shoulders', {...seated, W: [94, 44]}, {W: [84, 7]}, {still: FLOOR + SEAT + line('M150 135V4H92', 4), load: 'grip'}),
    pushPress: move('shoulders', {...standing, W: [108, 26]}, {W: [99, -14]}, {load: 'bar', zoom: .76}),
    lateral: move('shoulders', {front: true, upper: 80, fore: 78}, {upper: 2, fore: 8}, {load: 'bell'}),
    facePull: move('shoulders', {...standing, W: [139, 26]}, {W: [108, 18]}, {still: FLOOR + line('M170 137V8', 4), load: 'cable', from1: [170, 24]}),
    rearFly: move('shoulders', {front: true, W: [8, 66]}, {W: [56, 42]}, {load: 'bell'}),
    shrug: move('shoulders', {...standing, S: [97, 33], W: [100, 78]}, {S: [97, 25], W: [100, 70]}, {load: 'bell'}),
    curlBar: curl({load: 'bar'}), curlDumbbell: curl({load: 'bell'}), curlCable: curl({load: 'cable', from1: [152, 130], still: FLOOR + line('M152 137V20', 4)}),
    preacher: move('arms', {S: [80, 54], H: [76, 96], K: [107, 98], shin: 92, E: [99, 68], fore: 38}, {fore: -72}, {still: FLOOR + line('M60 104h38M78 104v32M90 62l24 26M110 88v48', 6), load: 'grip'}),
    pushdown: move('arms', {...standing, E: [97, 53], fore: -38}, {fore: 76}, {still: FLOOR + line('M150 137V4h-36', 4), load: 'cable', from1: [114, 4]}),
    overheadTriceps: move('arms', {...seated, E: [84, 28], fore: 130}, {fore: 272}, {still: FLOOR + SEAT, load: 'bell'}),
    tricepsMachine: move('arms', {...seated, E: [99, 60], fore: -70}, {fore: 42}, {still: FLOOR + SEAT + line('M92 66l22 14M108 78v57', 5), load: 'grip'}),
    skull: move('arms', {...lying, E: [70, 64], fore: 186}, {fore: 268}, {still: FLOOR + BENCH, load: 'bar'}),
    plank: move('abs', {S: [130, 98], H: [89, 104], A: [30, 129], E: [131, 121], fore: 14}, {S: [130, 96], H: [89, 101]}, {}),
    crunch: move('abs', {S: [92, 57], H: [86, 98], K: [98, 129], shin: 176, W: [108, 44]}, {S: [116, 78], W: [130, 88]}, {still: FLOOR + line('M168 137V4h-44', 4), load: 'cable', from1: [124, 4]}),
    legRaise: move('abs', {S: [100, 50], H: [100, 91], K: [106, 121], shin: 150, W: [102, 7]}, {H: [98, 91], K: [129, 82], shin: 62}, {still: FLOOR + line('M62 7h78', 5)}),
    wheel: move('abs', {S: [108, 78], H: [74, 100], K: [68, 131], shin: 180, W: [112, 121]}, {S: [134, 103], H: [94, 113], W: [174, 124]}, {load: 'bell'}),
  };
  const FOR = {
    'leg press machine': 'legPress', 'leg press': 'legPress', 'machine chest press': 'chestPress', 'incline chest press machine': 'inclineChest', 'bench press': 'bench', 'dumbbell press': 'benchDumbbell',
    'incline press': 'inclineBench', 'cable fly': 'fly', 'pec deck': 'pecDeck', 'dips': 'dips', 'push up': 'pushUp', 'deadlift': 'deadlift', 'romanian deadlift': 'romanian', 'pull up': 'pullUp',
    'lat pulldown': 'pulldown', 'lat pulldown machine': 'pulldown', 'barbell row': 'rowBar', 'dumbbell row': 'rowDumbbell', 't-bar row': 'rowTbar', 'machine t-bar row': 'rowTbar', 'seated row machine': 'rowMachine',
    'seated cable row': 'rowCable', 'pullover': 'pullover', 'squat': 'squat', 'hack squat': 'hack', 'hack squat machine': 'hack', 'bulgarian split squat': 'split', 'lunge': 'lunge', 'leg extension': 'legExtension',
    'machine leg extension': 'legExtension', 'seated leg curl': 'seatedLegCurl', 'leg curl': 'lyingLegCurl', 'lying leg curl': 'lyingLegCurl', 'hip thrust': 'hipThrust', 'machine hip thrust': 'hipThrust',
    'calf raise': 'calf', 'standing machine calf raise': 'calf', 'overhead press': 'overhead', 'machine shoulder press': 'shoulderMachine', 'push press': 'pushPress', 'lateral raise': 'lateral',
    'machine lateral raise': 'lateral', 'face pull': 'facePull', 'rear delt fly': 'rearFly', 'shrug': 'shrug', 'bicep curl': 'curlBar', 'hammer curl': 'curlDumbbell', 'cable curl': 'curlCable',
    'cable reverse curl': 'curlCable', 'preacher curl': 'preacher', 'machine preacher curl': 'preacher', 'tricep pushdown': 'pushdown', 'cable triceps pushdown': 'pushdown',
    'overhead tricep extension': 'overheadTriceps', 'machine triceps extension': 'tricepsMachine', 'skull crusher': 'skull', 'plank': 'plank', 'cable crunch': 'crunch', 'cable abdominal crunch': 'crunch',
    'hanging leg raise': 'legRaise', 'ab wheel': 'wheel',
  };

  // The whole body at one moment: lines, circles and where the load is.
  function frame({from, to, knee, elbow, at, load}, t) {
    const at0 = key => from[key] === undefined ? undefined : mix(from[key], to[key], t), out = {};
    if (from.front) {
      const reach = at0('W');
      for (const side of [-1, 1]) {
        const S = [100 + 14 * side, 40], flip = angle => side > 0 ? angle : 180 - angle;
        let E, W;
        if (reach) { W = [100 + reach[0] * side, reach[1]]; E = bend(S, W, ARM, side); }
        else { E = turn(S, flip(at0('upper')), ARM); W = turn(E, flip(at0('fore')), ARM); }
        out['arm' + side] = [S, E, W]; out['up' + side] = [S, E]; out['hand' + side] = W;
        out['leg' + side] = [[100 + 7 * side, 84], [100 + 11 * side, 109], [100 + 12 * side, 134]];
      }
      Object.assign(out, {head: [100, 20], torso: [[100, 42], [100, 82]], upperTorso: [[92, 46], [108, 46]], lowerTorso: [[100, 62], [100, 80]], S: [100, 40]});
      return out;
    }
    const S = at0('S'), H = at0('H'), K0 = at0('K'), E0 = at0('E');
    const K = K0 ?? bend(H, at0('A'), LEG, knee), A = K0 ? turn(K0, at0('shin'), LEG) : at0('A');
    const E = E0 ?? bend(S, at0('W') ?? turn(S, 85, 44), ARM, elbow), W = E0 ? turn(E0, at0('fore'), ARM) : at0('W') ?? turn(S, 85, 44);
    const up = [(S[0] - H[0]) / 42, (S[1] - H[1]) / 42], along = [(A[0] - K[0]) / LEG, (A[1] - K[1]) / LEG];
    const toe = at0('toe') ?? [A[0] + along[1] * 11 + along[0] * 2, A[1] - along[0] * 11 + along[1] * 2];
    const half = mix(S, H, .5);
    Object.assign(out, {head: [S[0] + up[0] * 16 + 2, S[1] + up[1] * 16], torso: [S, H], upperTorso: [mix(S, H, .12), half], lowerTorso: [half, mix(S, H, .95)], leg: [H, K, A, toe], thigh: [H, K], shin: [K, A], arm: [S, E, W], up: [S, E], hand: W, S});
    if (from.A2) { const K2 = bend(H, from.A2, LEG, knee); out.leg2 = [H, K2, from.A2]; }
    if (at) out.held = at === 'S' ? [S[0] - 5, S[1] - 1] : at === 'H' ? [H[0], H[1] - 11] : A;
    return out;
  }
  const LOADS = {
    bar: '<circle r="13" class="fx-plate"/><circle r="3" class="fx-dot"/>', bell: '<rect x="-9" y="-5.500" width="18" height="11" rx="4" class="fx-plate"/>', grip: '<circle r="4.500" class="fx-dot"/>',
    cable: '<circle r="4.500" class="fx-dot"/>', pad: '<circle r="6.500" class="fx-plate"/>', plate: '<path class="fx-pad" d="M10-20 18 14"/>',
  };
  const WORKED = {chest: ['upperTorso'], back: ['torso'], abs: ['lowerTorso'], arms: ['up', 'up-1', 'up1'], legs: ['thigh'], calf: ['shin'], shoulders: ['S']};

  function draw(name, moving) {
    const m = MOVES[name], steps = moving ? Array.from({length: FRAMES * 2 + 1}, (_, i) => (1 - Math.cos(i / FRAMES * Math.PI)) / 2) : [name === 'squat' || name === 'romanian' ? .8 : .55];
    const all = steps.map(t => frame(m, t)), first = all[0];
    const run = (attribute, values, extra = '') => moving && new Set(values).size > 1 ? `<animate attributeName="${attribute}" dur="3.200s" repeatCount="indefinite" values="${values.join(';')}"${extra}/>` : '';
    const limb = (part, cls, width) => first[part] ? `<polyline class="${cls}" stroke-width="${width}" points="${points(first[part])}">${run('points', all.map(f => points(f[part])))}</polyline>` : '';
    const dot = (part, cls, r) => `<circle class="${cls}" r="${r}" cx="${n(first[part][0])}" cy="${n(first[part][1])}">${run('cx', all.map(f => n(f[part][0])))}${run('cy', all.map(f => n(f[part][1])))}</circle>`;
    const hands = m.at ? ['held'] : m.from.front ? ['hand-1', 'hand1'] : ['hand'];
    const cable = m.load === 'cable' ? hands.map(part => { const x = part === 'hand1' ? 200 - m.from1[0] : m.from1[0];
      return `<line class="fx-cable" x1="${x}" y1="${m.from1[1]}" x2="${n(first[part][0])}" y2="${n(first[part][1])}">${run('x2', all.map(f => n(f[part][0])))}${run('y2', all.map(f => n(f[part][1])))}</line>`; }).join('') : '';
    const load = m.load === 'none' ? '' : hands.map(part => `<g transform="translate(${points([first[part]]).replace(',', ' ')})">${moving ? `<animateTransform attributeName="transform" type="translate" dur="3.200s" repeatCount="indefinite" values="${all.map(f => points([f[part]])).join(';')}"/>` : ''}${LOADS[m.load]}</g>`).join('');
    const worked = WORKED[m.muscle].map(part => part === 'S' ? (m.from.front ? '<circle class="fx-on-dot" r="7" cx="86" cy="41"/><circle class="fx-on-dot" r="7" cx="114" cy="41"/>' : dot('S', 'fx-on-dot', 7.5)) : limb(part, 'fx-on', part.startsWith('up') && part !== 'upperTorso' ? 9 : part === 'shin' ? 9 : 12)).join('');
    const body = `${m.still}${cable}${limb('leg2', 'fx-far', 10)}${limb('leg', 'fx-body', 10)}${limb('leg-1', 'fx-body', 10)}${limb('leg1', 'fx-body', 10)}${limb('torso', 'fx-body', m.from.front ? 24 : 15)}${m.at ? load : ''}
      ${dot('head', 'fx-head', 9)}${limb('arm', 'fx-body fx-arm', 8)}${limb('arm-1', 'fx-body', 8)}${limb('arm1', 'fx-body', 8)}${worked}${m.at ? '' : load}`;
    return m.zoom ? `<g transform="translate(${n(100 * (1 - m.zoom))} ${n(137 * (1 - m.zoom))}) scale(${m.zoom})">${body}</g>` : body;
  }
  const still = new Map();
  return (key, moving = false) => {
    const name = FOR[key];
    if (!name) return '';
    moving &&= !matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!moving && !still.has(name)) still.set(name, draw(name, false));
    return `<svg class="fx" viewBox="8 -12 184 152" aria-hidden="true">${moving ? draw(name, true) : still.get(name)}</svg>`;
  };
})();
