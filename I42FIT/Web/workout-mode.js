'use strict';
// Workout mode: one exercise at a time, with a suggested weight and automatic rest.
// It loads after the main script in gym-app.html and saves sets to the same `exercises` log.

Object.assign(T.ar, {
  wmOf:'تمرين {a} من {b}', wmSet:'المجموعة {a} من {b}', wmExtra:'مجموعة إضافية', wmDone:'تمّت المجموعة', wmPrev:'التمرين السابق', wmNext:'التمرين التالي',
  wmHistory:'آخر مرة', wmFirst:'أول مرة: اختر وزنًا ترفعه {n} مرات بأداء سليم.', wmFirstBody:'أول مرة: ابدأ بـ {n} تكرارات بأداء سليم.',
  wmUp:'+{n} كجم، لأنك أكملت كل التكرارات', wmSame:'نفس الوزن، وحاول الوصول إلى {n} تكرارات', wmRetry:'نفس الوزن حتى تكمل {n} تكرارات في كل مجموعة',
  wmDown:'أخف بنحو 10٪ بعد مرتين لم تكتمل فيهما التكرارات', wmBody:'حاول الوصول إلى {n} تكرارات', wmBodyUp:'أكملت كل التكرارات، زد تكرارًا واحدًا',
  wmRange:'الهدف {r} تكرارات', wmLess:'أقل', wmMore:'أكثر', wmRest:'راحة', wmSkipRest:'ابدأ الآن', wmUpNext:'التالي', wmUndo:'تراجع عن آخر مجموعة', wmOneMore:'مجموعة إضافية لهذا التمرين',
  wmFinished:'أنهيت التمرين', wmVolume:'كجم إجمالي', wmBack:'العودة إلى التمارين', wmFinish:'تم', wmInvalid:'تحقق من الوزن والتكرارات.', wmPerSide:'كل جهة: {p}', wmBar:'البار فقط', wmNear:'أقرب وزن بالأقراص: {n} كجم',
});
Object.assign(T.en, {
  wmOf:'Exercise {a} of {b}', wmSet:'Set {a} of {b}', wmExtra:'Extra set', wmDone:'Set done', wmPrev:'Previous exercise', wmNext:'Next exercise',
  wmHistory:'Last time', wmFirst:'First time: pick a weight you can lift {n} times with good form.', wmFirstBody:'First time: start with {n} good reps.',
  wmUp:'+{n} kg, because you hit every rep', wmSame:'Same weight, aim for {n} reps', wmRetry:'Same weight until you get {n} reps in every set',
  wmDown:'About 10% lighter after missing reps twice', wmBody:'Aim for {n} reps', wmBodyUp:'You hit every rep, so add one more',
  wmRange:'Target: {r} reps', wmLess:'Less', wmMore:'More', wmRest:'Rest', wmSkipRest:'Start now', wmUpNext:'Next', wmUndo:'Undo last set', wmOneMore:'One more set of this exercise',
  wmFinished:'Workout complete', wmVolume:'kg lifted', wmBack:'Back to exercises', wmFinish:'Done', wmInvalid:'Check the weight and reps.', wmPerSide:'Each side: {p}', wmBar:'Bar only', wmNear:'Closest with plates: {n} kg',
});

// ===== Suggested weight =====
const WEIGHT_STEP = 2.5;
const tidyWeight = value => Math.round(value * 100) / 100;

// sessions: newest first, each a list of {weight, reps, sets}. target: {min, max, sets}.
// Each session is judged on its heaviest weight, so lighter warm-up sets do not count against it.
function sessionResult(session, target) {
  const weight = Math.max(...session.map(s => s.weight));
  const top = session.filter(s => s.weight === weight);
  const lowest = Math.min(...top.map(s => s.reps));
  const sets = top.reduce((a, s) => a + s.sets, 0);
  return {weight, lowest, hit: lowest >= target.max && sets >= target.sets, missed: lowest < target.min};
}
function suggestSet(sessions, target) {
  if (!sessions.length) return {weight: 0, reps: target.min, why: 'first'};
  const last = sessionResult(sessions[0], target);
  if (!last.weight) return last.hit
    ? {weight: 0, reps: last.lowest + 1, why: 'bodyUp'}
    : {weight: 0, reps: Math.min(target.max, Math.max(target.min, last.lowest + 1)), why: 'body'};
  if (last.hit) return {weight: tidyWeight(last.weight + WEIGHT_STEP), reps: target.min, why: 'up'};
  if (last.missed) {
    const before = sessions[1] && sessionResult(sessions[1], target);
    if (before?.missed && before.weight === last.weight) {
      const lighter = Math.min(last.weight - WEIGHT_STEP, Math.round(last.weight * .9 / WEIGHT_STEP) * WEIGHT_STEP);
      if (lighter > 0) return {weight: tidyWeight(lighter), reps: target.min, why: 'down'};
    }
    return {weight: last.weight, reps: target.min, why: 'retry'};
  }
  return {weight: last.weight, reps: Math.min(target.max, last.lowest + 1), why: 'same'};
}

// ===== Workout state =====
const workoutMode = $('#workoutMode');
const wmBody = $('#wmBody');
let wm = null;
let wmTick;

const wmNumber = value => Number(value).toLocaleString(loc());
const wmText = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), t(key));

function wmExercises(program, index) {
  const items = program === 'fullFour'
    ? planDays[index].map(([key, min, max]) => ({entry: toEx([...planExercises[key], 2, min]), min, max}))
    : programs[program].map(row => ({entry: toEx(row), min: row[5], max: row[5]}));
  return items.map(item => ({...item, sets: item.entry.sets}));
}
const wmMatches = (saved, entry) => saved.key ? saved.key === entry.key
  : [entry.en.toLowerCase(), entry.ar].includes(String(saved.name).toLowerCase().trim());
const wmToday = item => ex.filter(saved => saved.date >= wm.day && wmMatches(saved, item.entry));
const wmCount = item => wmToday(item).reduce((a, saved) => a + (+saved.sets || 0), 0);

function wmSessions(item) {
  const days = new Map();
  for (const saved of ex) {
    if ((saved.date ?? '') >= wm.day || !wmMatches(saved, item.entry)) continue;
    const day = saved.date ?? '';
    if (!days.has(day)) days.set(day, []);
    days.get(day).push({weight: +saved.weight || 0, reps: +saved.reps, sets: +saved.sets});
  }
  const all = [...days.entries()].sort(([a], [b]) => b.localeCompare(a)).map(([day, sets]) => ({day, sets}));
  // On a machine or with free weights, an entry without a weight says nothing about the next weight.
  const weighted = all.filter(({sets}) => sets.some(s => s.weight > 0));
  return item.entry.equip !== 'bodyweight' && weighted.length ? weighted : all;
}
function wmValues(index) {
  const item = wm.items[index];
  if (wm.drafts.has(index)) return wm.drafts.get(index);
  const suggested = suggestSet(wmSessions(item).map(s => s.sets), item);
  // After the first set, keep the weight actually used today.
  const used = wmToday(item)[0];
  return {weight: used ? +used.weight || 0 : suggested.weight, reps: suggested.reps};
}
function wmNextIndex(from) {
  const open = i => wmCount(wm.items[i]) < wm.items[i].sets;
  for (let step = 0; step < wm.items.length; step++) {
    const i = (from + step) % wm.items.length;
    if (open(i)) return i;
  }
  return -1;
}
const wmResting = () => wm.view === 'rest' && restDeadline > Date.now();
const wmLoad = ({weight, reps}) => `${weight ? `${wmNumber(weight)} ${t('kg')} × ` : ''}${wmNumber(reps)}${weight ? '' : ' ' + t('repsShort')}`;

// ===== Screens =====
function wmReason(item, weight) {
  const suggested = suggestSet(wmSessions(item).map(s => s.sets), item);
  // The reason explains the suggestion, so hide it once another weight is in use.
  if (weight !== suggested.weight) return '';
  const body = item.entry.equip === 'bodyweight';
  const key = {first: body ? 'wmFirstBody' : 'wmFirst', up: 'wmUp', same: 'wmSame', retry: 'wmRetry', down: 'wmDown', body: 'wmBody', bodyUp: 'wmBodyUp'}[suggested.why];
  return wmText(key, {n: wmNumber(suggested.why === 'up' ? WEIGHT_STEP : suggested.reps)});
}
function wmLastTime(item) {
  const last = wmSessions(item)[0];
  if (!last) return '';
  const weight = Math.max(...last.sets.map(s => s.weight));
  const reps = last.sets.filter(s => s.weight === weight).reverse().flatMap(s => Array(Math.min(s.sets, 10)).fill(wmNumber(s.reps)));
  const when = lastDateLabel(last.day);
  return `${t('wmHistory')}${when ? ` (${when})` : ''}: ${weight ? `${wmNumber(weight)} ${t('kg')} × ` : ''}${reps.join(lang === 'ar' ? '، ' : ', ')}`;
}
// ===== The plate =====
// Weight, colour, height and thickness on the bar, close to the colours of Olympic plates.
const PLATES = [[25, '#e0455a', 72, 14], [20, '#4a7ff0', 72, 13], [15, '#ecbd45', 64, 12], [10, '#33ad70', 54, 11], [5, '#d9d7ea', 40, 9], [2.5, '#7a72f5', 32, 7], [1.25, '#8f8ca8', 26, 6]];
const BAR_KG = 20;
function platesFor(weight) {
  const plates = [];
  let side = (weight - BAR_KG) / 2;
  for (const plate of PLATES) while (side >= plate[0] - .001) { plates.push(plate); side -= plate[0]; }
  return {plates, rest: Math.max(0, side)};
}
// What the plate counts: weight, or reps when there is no weight to load.
const dialOf = item => item.entry.equip === 'bodyweight' ? {name: 'reps', step: 1, turn: 18, max: 3600, min: 1} : {name: 'weight', step: WEIGHT_STEP, turn: 9, max: 2000, min: 0};

// A ring cut into equal parts, the first `done` of them lit. Sets around the dial, exercises at the finish.
function partsRing(done, total, r, width) {
  const parts = Math.max(1, Math.min(24, Math.max(done, total))), each = 360 / parts, gap = parts === 1 ? 0 : Math.min(22, each * .4);
  return Array.from({length: parts}, (_, i) => `<circle class="part${i < done ? ' lit' : ''}${i === done - 1 ? ' last' : ''}" cx="200" cy="200" r="${r}" pathLength="360" stroke-width="${width}" stroke-dasharray="${each - gap} 360" transform="rotate(${i * each - 90 + gap / 2} 200 200)"/>`).join('');
}
const plateSvg = (done, total) => `<svg class="plate" id="wmPlate" viewBox="0 0 400 400" aria-hidden="true"><g id="wmParts">${partsRing(done, total, 188, 16)}</g>
    <circle class="plate-body" cx="200" cy="200" r="166"/>
    <g class="plate-spin"><circle class="plate-hit" cx="200" cy="200" r="166"/>${Array.from({length: 40}, (_, i) => `<path class="tick" transform="rotate(${i * 9} 200 200)" d="M200 ${i % 5 ? 46 : 44}v${i % 5 ? 12 : 22}" stroke-width="${i % 5 ? 2.500 : 4}"/>`).join('')}</g>
    <circle class="plate-face" cx="200" cy="200" r="122"/><path class="plate-pointer" d="m200 94-13-22h26Z"/></svg>`;

function barSvg(plates) {
  let x = 0;
  const loaded = plates.map(([, colour, height, width]) => { const at = x; x += width + 2; return `<rect x="${at}" y="${40 - height / 2}" width="${width}" height="${height}" rx="3" fill="${colour}"/><rect x="${at}" y="${40 - height / 2}" width="3" height="${height}" rx="1.500" fill="#fff" opacity=".35"/>`; }).join('');
  const side = `<rect x="-8" y="28" width="7" height="24" rx="2" class="collar"/><rect x="-1" y="35" width="${Math.max(96, x + 14)}" height="10" rx="3" class="sleeve"/>${loaded}`;
  return `<svg viewBox="0 0 342 80" aria-hidden="true"><rect x="96" y="37.500" width="150" height="5" class="shaft"/><g transform="translate(243 0)">${side}</g><g transform="matrix(-1 0 0 1 99 0)">${side}</g></svg>`;
}
const wmInput = (name, label, value, max) => `<input name="${name}" type="number" inputmode="${name === 'weight' ? 'decimal' : 'numeric'}" min="${name === 'weight' ? 0 : 1}" max="${max}" step="${name === 'weight' ? 'any' : 1}" value="${value || ''}" placeholder="—" aria-label="${esc(label)}">`;
const wmStep = (name, by, label) => `<button type="button" class="wm-round" data-wm-step="${name}" data-by="${by}" aria-label="${esc(t(by < 0 ? 'wmLess' : 'wmMore') + ' · ' + label)}">${icon(by < 0 ? 'M5 12h14' : 'M12 5v14M5 12h14')}</button>`;

const wmCountText = (item, done = wmCount(item)) => done < item.sets ? wmText('wmSet', {a: wmNumber(done + 1), b: wmNumber(item.sets)}) : t('wmExtra');
const wmSetsStep = by => `<button type="button" class="wm-round" data-wm-sets="${by}" aria-label="${esc(t(by < 0 ? 'setsLess' : 'setsMore'))}"${wm.items[wm.index].sets === (by < 0 ? 1 : SET_GOAL_MAX) ? ' disabled' : ''}>${icon(by < 0 ? 'M5 12h14' : 'M12 5v14M5 12h14')}</button>`;
// Changes how many sets this exercise has, without redrawing the dial under the user's hand.
function wmChangeSets(by) {
  const item = wm.items[wm.index];
  if (!changeSetGoals([item.entry], by)) return;
  item.sets = item.entry.sets = chosenSets(item.entry.key);
  const done = wmCount(item);
  $('#wmSets').textContent = wmNumber(item.sets);
  $('#wmCountText').textContent = wmCountText(item, done);
  $('#wmParts').innerHTML = partsRing(done, item.sets, 188, 16);
  $('[data-wm-sets="-1"]').disabled = item.sets === 1;
  $('[data-wm-sets="1"]').disabled = item.sets === SET_GOAL_MAX;
  $('#wmBar').style.width = wm.items.filter(each => wmCount(each) >= each.sets).length / wm.items.length * 100 + '%';
  wmDraw();
  wmTap(item.sets === 1 || item.sets === SET_GOAL_MAX ? 'edge' : 'step');
}

function wmSetScreen() {
  const item = wm.items[wm.index], done = wmCount(item), values = wmValues(wm.index), dial = dialOf(item);
  const range = item.min === item.max ? wmNumber(item.min) : `${wmNumber(item.min)}–${wmNumber(item.max)}`;
  const last = wmLastTime(item), sets = wmToday(item);
  const labels = {weight: t('weightKg'), reps: t('reps')}, max = {weight: 2000, reps: 3600};
  const main = dial.name, side = main === 'weight' ? 'reps' : 'weight';
  const nav = (by, key, path) => `<button type="button" class="wm-nav" data-wm-go="${by}" aria-label="${esc(t(key))}"${wm.items[wm.index + by] ? '' : ' disabled'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;
  const today = [...sets].reverse().flatMap(saved => Array(Math.min(+saved.sets || 1, 6)).fill(wmLoad({weight: +saved.weight || 0, reps: +saved.reps}))).join(lang === 'ar' ? '، ' : ', ');
  return `<div class="wm-title">
      ${nav(-1, 'wmPrev', 'm15 5-7 7 7 7')}
      <div><h2 tabindex="-1" id="wmHeading">${esc(exerciseLabel(item.entry))}</h2><p class="meta">${esc(today ? `${t('todayLabel')}: ${today}` : last || `${tv(item.entry.equip)} · ${wmText('wmRange', {r: `\u2066${range}\u2069`})}`)}</p></div>
      ${nav(1, 'wmNext', 'm9 5 7 7-7 7')}
    </div>
    <form class="wm-lift" id="wmForm" novalidate>
      <div class="plate-stage" data-dial="${main}">
        ${plateSvg(done, item.sets)}
        <label class="plate-read">${wmInput(main, labels[main], values[main], max[main])}<span>${esc(main === 'weight' ? t('kg') : t('reps'))}</span></label>
        ${wmStep(main, -1, labels[main])}${wmStep(main, 1, labels[main])}${videoButton(vidFor(item.entry.name, item.entry.key, ''))}
      </div>
      ${item.entry.equip === 'barbell' ? '<div class="wm-bar" id="wmBarbell"></div>' : ''}
      <p class="wm-why" id="wmWhy"></p>
      <div class="wm-pair">
        <div class="wm-side">${wmStep(side, -1, labels[side])}<label>${wmInput(side, labels[side], values[side], max[side])}<span>${esc(labels[side])}</span></label>${wmStep(side, 1, labels[side])}</div>
        <div class="wm-side" role="group" aria-label="${esc(t('sets'))}">${wmSetsStep(-1)}<div class="wm-sets"><b id="wmSets" aria-live="polite">${wmNumber(item.sets)}</b><span>${esc(t('sets'))}</span></div>${wmSetsStep(1)}</div>
      </div>
      <p class="wm-error" id="wmError" role="alert"></p>
      <div class="wm-foot"><span class="wm-count" id="wmCountText">${esc(wmCountText(item, done))}</span>
        <button class="btn wm-main" type="submit">${esc(t('wmDone'))}</button></div>
    </form>`;
}
// Draws the plate and the bar for the numbers in the form. `at` keeps the plate under a moving finger.
function wmDraw(at) {
  const form = $('#wmForm');
  if (!form) return;
  const item = wm.items[wm.index], dial = dialOf(item), value = +form.elements.namedItem(dial.name).value || 0, weight = +form.elements.namedItem('weight').value || 0;
  const plate = $('#wmPlate');
  plate.querySelector('.plate-spin').style.transform = `rotate(${(at ?? value) / dial.step * dial.turn}deg)`;
  plate.classList.toggle('held', at !== undefined);
  const barbell = item.entry.equip === 'barbell', {plates, rest} = platesFor(weight);
  if (barbell) {
    const count = size => plates.filter(([s]) => s === size).length, sizes = [...new Set(plates.map(([size]) => size))];
    const text = weight && weight < BAR_KG || rest > .001 ? wmText('wmNear', {n: wmNumber(weight < BAR_KG ? BAR_KG : weight - rest * 2)})
      : plates.length ? wmText('wmPerSide', {p: sizes.map(size => (count(size) > 1 ? `${wmNumber(count(size))}×` : '') + wmNumber(size)).join(' + ')}) : t('wmBar');
    $('#wmBarbell').innerHTML = `${barSvg(plates)}<p><bdi>${esc(text)}</bdi></p>`;
  }
  $('#wmWhy').textContent = wmReason(item, weight);
}
const wmTap = kind => window.webkit?.messageHandlers?.i42Tick?.postMessage({kind});

// Turning the plate: clockwise adds, one click per step, with a tap you can feel on iPhone.
(() => {
  let held = null;
  const angle = (event, box) => Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180 / Math.PI;
  wmBody.addEventListener('pointerdown', event => {
    const plate = event.target.closest('#wmPlate');
    if (!plate) return;
    const dial = dialOf(wm.items[wm.index]), input = $('#wmForm').elements.namedItem(dial.name), box = plate.getBoundingClientRect();
    document.activeElement?.matches?.('#wmForm input') && document.activeElement.blur();
    held = {id: event.pointerId, dial, input, box, last: angle(event, box), raw: +input.value || 0};
    try { plate.setPointerCapture(event.pointerId); } catch {}
  });
  wmBody.addEventListener('pointermove', event => {
    if (!held || event.pointerId !== held.id) return;
    const {dial, input, box} = held, now = angle(event, box), by = (now - held.last + 540) % 360 - 180;
    held.last = now;
    const free = held.raw + by / dial.turn * dial.step;
    held.raw = Math.min(dial.max, Math.max(dial.min, free));
    const value = Math.min(dial.max, Math.max(dial.min, tidyWeight(Math.round(held.raw / dial.step) * dial.step)));
    if (value !== (+input.value || 0)) {
      input.value = value || '';
      wmTap(value === dial.min || value === dial.max ? 'edge' : 'step');
      wmKeep();
    }
    wmDraw(held.raw);
  });
  for (const type of ['pointerup', 'pointercancel']) wmBody.addEventListener(type, event => {
    if (!held || event.pointerId !== held.id) return;
    held = null;
    wmDraw(); // settle on the nearest step
  });
})();
function wmRestScreen() {
  const item = wm.items[wm.index], detail = wmCountText(item);
  return `<div class="wm-card wm-rest">
      <h2 tabindex="-1" id="wmHeading">${esc(t('wmRest'))}</h2>
      <div class="wm-ring"><svg viewBox="0 0 400 400" aria-hidden="true"><circle class="part" cx="200" cy="200" r="186" stroke-width="18"/><circle class="part lit" id="wmDial" cx="200" cy="200" r="186" stroke-width="18" pathLength="360" transform="rotate(-90 200 200)"/></svg><output class="wm-clock" id="wmClock" dir="ltr" aria-live="off"></output></div>
      <div class="chips" role="group" aria-label="${esc(t('restDuration'))}">${[...$('#restDuration').options].map(option => `<button type="button" class="chip${option.selected ? ' on' : ''}" aria-pressed="${option.selected}" data-wm-rest="${option.value}">${esc(option.textContent)}</button>`).join('')}</div>
      <div class="wm-upnext glow t-ember"><span class="meta">${esc(t('wmUpNext'))}</span><b>${esc(exerciseLabel(item.entry))}</b><span>${esc(detail)} · <bdi>${esc(wmLoad(wmValues(wm.index)))}</bdi></span></div>
      <button class="btn wm-main" type="button" data-wm-skip>${esc(t('wmSkipRest'))}</button>
    </div>
    <div class="wm-more">${wm.index !== wm.lastIndex ? `<button type="button" class="ghost" data-wm-again>${esc(t('wmOneMore'))}</button>` : ''}
      <button type="button" class="ghost" data-wm-undo>${esc(t('wmUndo'))}</button></div>`;
}
function wmDoneScreen() {
  const all = wm.items.flatMap(wmToday);
  const volume = all.reduce((a, saved) => a + (+saved.weight || 0) * saved.reps * saved.sets, 0);
  const did = wm.items.filter(item => wmCount(item)).length, sets = setCount(all.map(e => ({e})));
  const stat = (value, label) => `<div class="stat"><b>${esc(wmNumber(value))}</b><span>${esc(label)}</span></div>`;
  return `<div class="wm-card wm-finish">
      <div class="wm-ring"><svg viewBox="0 0 400 400" aria-hidden="true">${partsRing(did, wm.items.length, 186, 18)}<path class="wm-tick" d="m140 206 42 42 80-90"/></svg>${sparks()}</div>
      <h2 tabindex="-1" id="wmHeading">${esc(t('wmFinished'))}</h2>
      <div class="stats">${stat(did, t('exercisesN'))}${stat(sets, t('setsN'))}${volume ? stat(Math.round(volume), t('wmVolume')) : ''}</div>
      <button class="btn wm-main" type="button" data-wm-close>${esc(t('wmFinish'))}</button>
    </div>
    <div class="wm-more"><button type="button" class="ghost" data-wm-back>${esc(t('wmBack'))}</button>
      ${wm.added ? `<button type="button" class="ghost" data-wm-undo>${esc(t('wmUndo'))}</button>` : ''}</div>`;
}
function wmClock() {
  if (!wm || wm.view !== 'rest') return;
  if (!wmResting()) { wm.view = 'set'; wmRender(); return; }
  const left = Math.ceil((restDeadline - Date.now()) / 1000);
  const part = Math.min(1, (restDeadline - Date.now()) / Number($('#restDuration').value) / 1000);
  $('#wmDial').setAttribute('stroke-dasharray', `${Math.max(.01, part * 360)} 360`);
  $('#wmClock').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
}
function wmRender(focus = true) {
  const total = wm.items.length, complete = wm.items.filter(item => wmCount(item) >= item.sets).length;
  workoutMode.dataset.view = wm.view;
  $('#wmName').textContent = wm.title;
  $('#wmPlace').textContent = wm.view === 'done' ? '' : wmText('wmOf', {a: wmNumber(wm.index + 1), b: wmNumber(total)});
  $('#wmBar').style.width = complete / total * 100 + '%';
  $('#wmClose').setAttribute('aria-label', t('close'));
  wmBody.innerHTML = {set: wmSetScreen, rest: wmRestScreen, done: wmDoneScreen}[wm.view]();
  wmDraw();
  wmClock();
  workoutMode.scrollTop = 0;
  if (focus) $('#wmHeading')?.focus({preventScroll: true});
  window.i42SyncTop?.();
}

// ===== Actions =====
// Any workout can be opened without changing the program the user follows.
function openWorkoutMode(index = planDay, start, program = prog) {
  if (program === 'fullFour' && prog === program) { planDay = index; renderProg(); }
  ex = store.get('exercises', []);
  wm = {day: today(), program, planDay: index, items: wmExercises(program, index), index: 0, lastIndex: -1, view: 'set', drafts: new Map(), added: null,
    title: planTitle(program, index)};
  const next = wmNextIndex(0);
  if (start !== undefined) wm.index = wm.lastIndex = start;
  else if (next < 0) wm.view = 'done';
  else {
    wm.index = wm.lastIndex = next;
    // Coming back during a rest shows the time that is left.
    if (restDeadline > Date.now() && wm.items.some(item => wmCount(item))) wm.view = 'rest';
  }
  wmRender(false);
  workoutMode.showModal();
  window.i42SyncTop?.();
  $('#wmHeading').focus({preventScroll: true});
  clearInterval(wmTick);
  wmTick = setInterval(wmClock, 250);
}
function wmSaveSet(form) {
  const weight = form.elements.namedItem('weight'), reps = form.elements.namedItem('reps');
  if (!weight.validity.valid || !reps.validity.valid || !reps.value) {
    $('#wmError').textContent = t('wmInvalid');
    (weight.validity.valid ? reps : weight).focus();
    return;
  }
  const item = wm.items[wm.index];
  const entry = {...item.entry, weight: +weight.value ? String(+weight.value) : '', sets: 1, reps: +reps.value};
  if (!addProgramEntries([entry], wm.program, wm.planDay)) { $('#wmError').textContent = t('programSaveFailed'); return; }
  wm.added = JSON.stringify(ex[0]);
  wm.drafts.delete(wm.index);
  wm.lastIndex = wm.index;
  const next = wmCount(item) < item.sets ? wm.index : wmNextIndex(wm.index);
  if (next < 0) { $('#stopRest').onclick(); wm.view = 'done'; }
  else { wm.index = next; wm.view = 'rest'; }
  wmRender();
}
function wmUndo() {
  const next = store.get('exercises', []);
  const at = next.findIndex(saved => JSON.stringify(saved) === wm.added);
  if (at >= 0) {
    next.splice(at, 1);
    if (!store.set('exercises', next)) { alert(t('quickSaveFailed')); return; }
    ex = next;
    renderEx();
    refreshPlanHistory();
  }
  wm.added = null;
  $('#stopRest').onclick();
  wm.index = Math.max(0, wm.lastIndex);
  wm.view = 'set';
  wmRender();
}

// Keep edited numbers while moving between exercises.
function wmKeep() {
  const form = $('#wmForm');
  wm.drafts.set(wm.index, {weight: +form.elements.namedItem('weight').value || 0, reps: +form.elements.namedItem('reps').value || 0});
}

wmBody.addEventListener('submit', event => { event.preventDefault(); wmSaveSet(event.target); });
wmBody.addEventListener('input', event => {
  if (!event.target.closest('#wmForm')) return;
  wmKeep();
  wmDraw();
  $('#wmError').textContent = '';
});
// Typing replaces the suggested number. iOS moves the cursor after focus, so select on the next tick.
wmBody.addEventListener('focusin', event => {
  if (event.target.matches('#wmForm input')) setTimeout(() => event.target.select());
});
wmBody.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const data = button.dataset;
  if (data.wmStep) {
    const input = $('#wmForm').elements.namedItem(data.wmStep), weight = data.wmStep === 'weight';
    input.value = Math.min(+input.max, Math.max(+input.min, tidyWeight((+input.value || 0) + data.by * (weight ? WEIGHT_STEP : 1))));
    input.dispatchEvent(new Event('input', {bubbles: true}));
    wmTap('step');
  } else if (data.wmSets) wmChangeSets(Number(data.wmSets));
  else if (data.wmGo) { wm.index += Number(data.wmGo); wmRender(); }
  else if (data.wmRest) { $('#restDuration').value = data.wmRest; startRest(); wmRender(false); wmBody.querySelector('.chip.on')?.focus({preventScroll: true}); }
  else if (data.wmSkip !== undefined) { $('#stopRest').onclick(); wm.view = 'set'; wmRender(); }
  else if (data.wmAgain !== undefined) { wm.index = wm.lastIndex; wmRender(); }
  else if (data.wmUndo !== undefined) wmUndo();
  else if (data.wmBack !== undefined) { wm.index = Math.max(0, wm.lastIndex); wm.view = 'set'; wmRender(); }
  else if (data.wmClose !== undefined) workoutMode.close();
});
$('#wmClose').onclick = () => workoutMode.close();
workoutMode.addEventListener('close', () => {
  if (workoutMode.open) return; // reopened before this event ran
  clearInterval(wmTick);
  wm = null;
  wmBody.replaceChildren();
  renderHome();
});
$('#wmStart').onclick = () => openWorkoutMode();
