'use strict';
// Workout mode: one exercise on the screen, with its movement, the rest timer and every set in a table.
// Ticking a set saves it to the same `exercises` log and starts the rest. It loads after the main script in gym-app.html.

Object.assign(T.ar, {
  wmHistory:'آخر مرة', wmFirst:'أول مرة: اختر وزنًا ترفعه {n} مرات بأداء سليم.', wmFirstBody:'أول مرة: ابدأ بـ {n} تكرارات بأداء سليم.',
  wmUp:'زد {n}، لأنك أكملت كل التكرارات', wmSame:'نفس الوزن، وحاول الوصول إلى {n} تكرارات', wmRetry:'نفس الوزن حتى تكمل {n} تكرارات في كل مجموعة',
  wmDown:'أخف بنحو 10٪ بعد مرتين لم تكتمل فيهما التكرارات', wmBody:'حاول الوصول إلى {n} تكرارات', wmBodyUp:'أكملت كل التكرارات، زد تكرارًا واحدًا',
  wmRest:'راحة', wmPause:'إيقاف مؤقت', wmPlay:'تشغيل الراحة', wmAgain:'إعادة الراحة من البداية', wmAll:'كل المجموعات', wmReps:'التكرارات', wmWeight:'الوزن', wmUnit:'وحدة الوزن', wmLb:'رطل',
  wmFillReps:'التكرارات لكل المجموعات', wmFillWeight:'الوزن لكل المجموعات', wmTick:'سجّل المجموعة {n}', wmUntick:'ألغِ المجموعة {n}', wmSetReps:'تكرارات المجموعة {n}', wmSetWeight:'وزن المجموعة {n}',
  wmAdd:'إضافة مجموعة', wmRemove:'حذف مجموعة', wmComplete:'إكمال التمرين', wmPlan:'العودة إلى الخطة', wmInfo:'معلومات التمرين', wmMuscle:'العضلة', wmEquip:'الأداة', wmTarget:'الهدف', wmAdvice:'الاقتراح', wmPlates:'كل جهة من البار', wmBar:'البار فقط',
  wmFinished:'أنهيت التمرين', wmVolume:'{u} إجمالي', wmFinish:'تم', wmInvalid:'تحقق من الوزن والتكرارات.',
});
Object.assign(T.en, {
  wmHistory:'Last time', wmFirst:'First time: pick a weight you can lift {n} times with good form.', wmFirstBody:'First time: start with {n} good reps.',
  wmUp:'Add {n}, because you hit every rep', wmSame:'Same weight, aim for {n} reps', wmRetry:'Same weight until you get {n} reps in every set',
  wmDown:'About 10% lighter after missing reps twice', wmBody:'Aim for {n} reps', wmBodyUp:'You hit every rep, so add one more',
  wmRest:'Rest', wmPause:'Pause', wmPlay:'Start rest', wmAgain:'Restart rest', wmAll:'All sets', wmReps:'Reps', wmWeight:'Weight', wmUnit:'Weight unit', wmLb:'lb',
  wmFillReps:'Reps for every set', wmFillWeight:'Weight for every set', wmTick:'Log set {n}', wmUntick:'Remove set {n}', wmSetReps:'Reps, set {n}', wmSetWeight:'Weight, set {n}',
  wmAdd:'Add set', wmRemove:'Remove set', wmComplete:'Complete exercise', wmPlan:'Back to the plan', wmInfo:'Exercise info', wmMuscle:'Muscle', wmEquip:'Equipment', wmTarget:'Target', wmAdvice:'Suggestion', wmPlates:'Each side of the bar', wmBar:'Bar only',
  wmFinished:'Workout complete', wmVolume:'{u} lifted', wmFinish:'Done', wmInvalid:'Check the weight and reps.',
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
let restLeft = 0; // what remained when the rest was paused

const wmNumber = value => Number(value).toLocaleString(loc());
const wmText = (key, values = {}) => Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), t(key));

const wmExercises = (program, index) => planEntries({program, index}).map(item => ({...item, sets: item.entry.sets}));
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
function wmNextIndex(from) {
  const open = i => wmCount(wm.items[i]) < wm.items[i].sets;
  for (let step = 0; step < wm.items.length; step++) {
    const i = (from + step) % wm.items.length;
    if (open(i)) return i;
  }
  return -1;
}
// ===== Weight unit =====
// Weights are always stored in kg; lb is only how they are shown and typed.
const LB = 2.2046226;
const wmLb = () => store.get(weightUnitKey, 'kg') === 'lb';
const wmShown = kg => wmLb() ? Math.round(kg * LB * 10) / 10 : tidyWeight(kg);
const wmStored = shown => wmLb() ? Math.round(shown / LB * 100) / 100 : shown;
const wmUnit = () => t(wmLb() ? 'wmLb' : 'kg');
const wmWeight = kg => `${wmNumber(wmShown(kg))} ${wmUnit()}`;

// ===== The sets of an exercise =====
// Saved sets, oldest first. An entry of several sets fills several rows.
const wmSaved = item => ex.flatMap((saved, at) => saved.date >= wm.day && wmMatches(saved, item.entry) ? [{saved, at}] : []).reverse()
  .flatMap(({saved, at}) => Array.from({length: Math.min(+saved.sets || 1, 30)}, () => ({at, weight: +saved.weight || 0, reps: +saved.reps})));
function wmStart(item) {
  const suggested = suggestSet(wmSessions(item).map(s => s.sets), item), used = wmSaved(item).at(-1);
  // After the first set, keep the weight actually used today. In lb, suggest a weight that plates can make.
  const weight = used ? used.weight : wmLb() ? wmStored(Math.round(suggested.weight * LB / 2.5) * 2.5) : suggested.weight;
  return {weight, reps: used ? Math.max(item.min, Math.min(item.max, used.reps)) : suggested.reps};
}
// The rows still to do, with whatever was typed in them.
function wmOpen(index = wm.index) {
  const item = wm.items[index], need = Math.max(0, item.sets - wmCount(item)), rows = wm.drafts.get(index) ?? [];
  while (rows.length < need) rows.push({...(rows.at(-1) ?? wmStart(item))});
  rows.length = need;
  wm.drafts.set(index, rows);
  return rows;
}

// ===== Screens =====
function wmAdvice(item) {
  const suggested = suggestSet(wmSessions(item).map(s => s.sets), item), body = item.entry.equip === 'bodyweight';
  const key = {first: body ? 'wmFirstBody' : 'wmFirst', up: 'wmUp', same: 'wmSame', retry: 'wmRetry', down: 'wmDown', body: 'wmBody', bodyUp: 'wmBodyUp'}[suggested.why];
  return wmText(key, {n: suggested.why === 'up' ? wmWeight(WEIGHT_STEP) : wmNumber(suggested.reps)});
}
function wmLastTime(item) {
  const last = wmSessions(item)[0];
  if (!last) return '';
  const weight = Math.max(...last.sets.map(s => s.weight));
  const reps = last.sets.filter(s => s.weight === weight).reverse().flatMap(s => Array(Math.min(s.sets, 10)).fill(wmNumber(s.reps)));
  return `${weight ? `${wmWeight(weight)} × ` : ''}${reps.join(lang === 'ar' ? '، ' : ', ')}`;
}
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25], BAR_KG = 20;
function wmPlates(weight) {
  const plates = [];
  let side = (weight - BAR_KG) / 2;
  for (const plate of PLATES) while (side >= plate - .001) { plates.push(plate); side -= plate; }
  return side > .001 || side < -.001 ? '' : plates.length ? [...new Set(plates)].map(size => { const times = plates.filter(p => p === size).length; return (times > 1 ? `${wmNumber(times)}×` : '') + wmNumber(size); }).join(' + ') : t('wmBar');
}
const wmRange = item => `\u2066${item.min === item.max ? wmNumber(item.min) : `${wmNumber(item.min)}–${wmNumber(item.max)}`}\u2069`;
function wmInfoRows(item) {
  const weight = wmOpen()[0]?.weight ?? wmSaved(item).at(-1)?.weight ?? 0, last = wmSessions(item)[0], when = last && lastDateLabel(last.day);
  const plates = item.entry.equip === 'barbell' && !wmLb() && weight ? wmPlates(weight) : '';
  return [[t('wmAdvice'), wmAdvice(item)], [t('wmHistory') + (when ? ` (${when})` : ''), wmLastTime(item)], [t('wmTarget'), `${wmRange(item)} ${t('repsShort')}`],
    [t('wmMuscle'), tv(item.entry.muscle)], [t('wmEquip'), tv(item.entry.equip)], [t('wmPlates'), plates && `\u2066${plates}\u2069`]]
    .filter(([, value]) => value).map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('');
}
const wmField = (kind, row, label, value) => `<input type="number" data-field="${kind}" data-row="${row}" inputmode="${kind === 'weight' ? 'decimal' : 'numeric'}" min="${kind === 'weight' ? 0 : 1}" max="${kind === 'weight' ? 4500 : 3600}" step="${kind === 'weight' ? 'any' : 1}" value="${value || ''}" placeholder="—" aria-label="${esc(label)}" autocomplete="off">`;
const wmButton = (action, label, path, extra = '') => `<button type="button" class="wo-tool" data-wm="${action}" aria-label="${esc(t(label))}"${extra}>${icon(path)}</button>`;
const PAUSE = 'M9 6v12M15 6v12';

function wmTable(item) {
  const saved = wmSaved(item), open = wmOpen(), fill = open[0];
  const rows = [...saved.map((set, i) => ({...set, done: true, row: i})), ...open.map((set, i) => ({...set, row: saved.length + i}))];
  const n = i => wmNumber(i + 1);
  return `<div class="set-row set-names"><span aria-hidden="true">#</span><span>${esc(t('wmReps'))} <bdi>${wmRange(item)}</bdi></span>
      <span class="set-unit">${esc(t('wmWeight'))}<span class="unit" role="group" aria-label="${esc(t('wmUnit'))}">${['kg', 'lb'].map(unit => `<button type="button" data-unit="${unit}" aria-pressed="${wmLb() === (unit === 'lb')}">${esc(t(unit === 'lb' ? 'wmLb' : 'kg'))}</button>`).join('')}</span></span></div>
    ${fill && open.length > 1 ? `<div class="set-row set-fill"><span>${icon('m12 4 8 4-8 4-8-4Zm-8 8 8 4 8-4M4 16l8 4 8-4')}</span>${wmField('reps', 'all', t('wmFillReps'), fill.reps)}${wmField('weight', 'all', t('wmFillWeight'), wmShown(fill.weight))}</div>` : ''}
    <ol>${rows.map(set => `<li class="set-row${set.done ? ' done' : ''}${set.row === wm.fresh ? ' fresh' : ''}"><b>${n(set.row)}</b>${wmField('reps', set.row, wmText('wmSetReps', {n: n(set.row)}), set.reps)}${wmField('weight', set.row, wmText('wmSetWeight', {n: n(set.row)}), wmShown(set.weight))}
      <button type="button" class="tick" data-tick="${set.row}" aria-pressed="${Boolean(set.done)}" aria-label="${esc(wmText(set.done ? 'wmUntick' : 'wmTick', {n: n(set.row)}))}"><i>${icon('m6 12.5 4 4L18 8')}</i></button></li>`).join('')}</ol>`;
}
function wmDrawSets() {
  const item = wm.items[wm.index], open = wmOpen().length;
  $('#wmTable').innerHTML = wmTable(item);
  $('#wmAddSet').disabled = Math.max(item.sets, wmCount(item)) >= SET_GOAL_MAX;
  $('#wmRemoveSet').hidden = !open || item.sets <= 1;
  $('#wmDone').textContent = t(open ? 'wmPlan' : 'wmComplete');
  $('#wmDone').classList.toggle('quiet', open > 0);
  if (!$('#wmInfo').hidden) $('#wmInfo').innerHTML = wmInfoRows(item);
}
function wmSetScreen() {
  const item = wm.items[wm.index];
  return `<div class="stage">${exerciseArt(item.entry.key, true) || gear('dumb')}
      <button type="button" class="wo-x" data-wm="close" aria-label="${esc(t('close'))}">${icon('M6 6l12 12M18 6 6 18')}</button>${videoButton(vidFor(item.entry.name, item.entry.key, ''))}</div>
    <div class="move-title"><h2 tabindex="-1" id="wmHeading">${esc(exerciseLabel(item.entry))}</h2>${wmButton('info', 'wmInfo', 'M12 11v5M12 8v.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', ' aria-expanded="false" aria-controls="wmInfo"')}</div>
    <dl class="move-info" id="wmInfo" hidden></dl>
    <button type="button" class="swap" data-wm="swap">${icon('M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4')}${esc(t('swapExercise'))}</button>
    <section class="rest-card" id="wmRestCard" aria-labelledby="wmRestName"><div><span id="wmRestName">${esc(t('wmRest'))}</span><b id="wmClock" dir="ltr"></b></div>
      <select id="wmRestTime" aria-label="${esc(t('restDuration'))}">${[...$('#restDuration').options].map(option => `<option value="${option.value}"${option.selected ? ' selected' : ''}>${esc(option.textContent)}</option>`).join('')}</select>
      ${wmButton('rest', 'wmPlay', PLAY, ' id="wmRestPlay"')}${wmButton('again', 'wmAgain', 'M19 8a8 8 0 1 0 1 6M20 3v5h-5')}<i id="wmRestBar" aria-hidden="true"></i></section>
    <h3 class="sets-title">${esc(t('wmAll'))}</h3>
    <div class="sets-table" id="wmTable"></div>
    <p class="wm-error" id="wmError" role="alert"></p>
    <div class="set-more"><button type="button" id="wmAddSet" data-wm="add">${icon('M12 8v8M8 12h8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z')}${esc(t('wmAdd'))}</button><button type="button" id="wmRemoveSet" data-wm="remove">${esc(t('wmRemove'))}</button></div>
    <div class="wo-foot"><button type="button" class="btn" id="wmDone" data-wm="done"></button></div>`;
}
function wmDoneScreen() {
  const all = wm.items.flatMap(wmToday), volume = all.reduce((a, saved) => a + (+saved.weight || 0) * saved.reps * saved.sets, 0);
  const did = wm.items.filter(item => wmCount(item)).length, sets = setCount(all.map(e => ({e})));
  const stat = (value, label) => `<div class="stat"><b>${esc(wmNumber(value))}</b><span>${esc(label)}</span></div>`;
  return `<div class="wm-finish"><div class="wm-ring"><svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="180"/><path d="m140 206 42 42 80-90"/></svg>${sparks()}</div>
      <h2 tabindex="-1" id="wmHeading">${esc(t('wmFinished'))}</h2>
      <div class="stats">${stat(did, t('exercisesN'))}${stat(sets, t('setsN'))}${volume ? stat(Math.round(wmShown(volume)), wmText('wmVolume', {u: wmUnit()})) : ''}</div></div>
    <div class="wo-foot"><button type="button" class="btn quiet" data-wm="close">${esc(t('wmPlan'))}</button><button type="button" class="btn" data-wm="finish">${esc(t('wmFinish'))}</button></div>`;
}
const clockText = seconds => Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
function wmClock() {
  if (wm?.view !== 'set') return;
  const full = Number($('#restDuration').value) * 1000, ms = restDeadline - Date.now(), running = ms > 0;
  if (running) restLeft = 0;
  const left = running ? ms : restLeft, over = !left && restDeadline > 0 && ms > -15_000;
  $('#wmClock').textContent = clockText(Math.ceil((left || (over ? 0 : full)) / 1000));
  $('#wmRestName').textContent = t(over ? 'restDone' : 'wmRest');
  $('#wmRestBar').style.width = (left ? Math.min(1, left / full) * 100 : 0) + '%';
  $('#wmRestCard').classList.toggle('on', running);
  const play = $('#wmRestPlay'), label = t(running ? 'wmPause' : 'wmPlay');
  if (play.getAttribute('aria-label') !== label) { play.setAttribute('aria-label', label); play.innerHTML = icon(running ? PAUSE : PLAY); }
}
function wmRender(focus = true) {
  workoutMode.dataset.view = wm.view;
  wmBody.innerHTML = wm.view === 'done' ? wmDoneScreen() : wmSetScreen();
  if (wm.view === 'set') { wmDrawSets(); wmClock(); $('#wmRestPlay').setAttribute('aria-label', t(restDeadline > Date.now() ? 'wmPause' : 'wmPlay')); $('#wmRestPlay').innerHTML = icon(restDeadline > Date.now() ? PAUSE : PLAY); }
  workoutMode.scrollTop = 0;
  workoutMode.classList.remove('scrolled');
  if (focus) $('#wmHeading').focus({preventScroll: true});
  window.i42SyncTop?.();
}

// ===== Actions =====
const wmTap = kind => window.webkit?.messageHandlers?.i42Tick?.postMessage({kind});
// Any workout can be opened without changing the program the user follows. The plan stays open underneath.
function openWorkoutMode(index = planDay, start, program = prog) {
  if (program === 'fullFour' && prog === program) { planDay = index; renderProg(); }
  ex = store.get('exercises', []);
  if (!workoutSheet.open || planId(sheetPlan) !== `${program}-${program === 'fullFour' ? index : 0}`) openWorkoutSheet(`${program}-${program === 'fullFour' ? index : 0}`);
  wm = {day: today(), program, planDay: index, items: wmExercises(program, index), index: 0, view: 'set', drafts: new Map(), fresh: -1};
  const next = start ?? wmNextIndex(0);
  if (next < 0) wm.view = 'done';
  else wm.index = next;
  wmRender(false);
  if (!workoutMode.open) workoutMode.showModal();
  window.i42SyncTop?.();
  $('#wmHeading').focus({preventScroll: true});
  clearInterval(wmTick);
  wmTick = setInterval(wmClock, 250);
}
const wmValid = ({weight, reps}) => Number.isFinite(weight) && weight >= 0 && weight <= 2000 && Number.isInteger(reps) && reps >= 1 && reps <= 3600;
const wmFail = key => { $('#wmError').textContent = t(key); wmTap('edge'); };
function wmKeepLog(next) {
  if (!store.set('exercises', next)) { wmFail('quickSaveFailed'); return false; }
  ex = next;
  renderEx();
  refreshPlanHistory();
  return true;
}
// Takes one set out of an entry, which may hold several.
function wmWithout(at) {
  const next = store.get('exercises', []), entry = next[at];
  if (+entry.sets > 1) next[at] = {...entry, sets: +entry.sets - 1};
  else next.splice(at, 1);
  return next;
}
function wmTickSet(row) {
  const item = wm.items[wm.index], saved = wmSaved(item), open = wmOpen(), done = saved[row];
  $('#wmError').textContent = '';
  if (done) {
    if (!wmKeepLog(wmWithout(done.at))) return;
    if (item.sets - saved.length >= 0) open.unshift({weight: done.weight, reps: done.reps});
    if (restDeadline > Date.now()) $('#stopRest').onclick();
    wm.fresh = -1;
  } else {
    const set = open[row - saved.length];
    if (!wmValid(set)) { wmFail('wmInvalid'); wmBody.querySelector(`[data-row="${row}"][data-field="reps"]`).focus(); return; }
    restLeft = 0;
    if (!addProgramEntries([{...item.entry, weight: set.weight ? String(set.weight) : '', sets: 1, reps: set.reps}], wm.program, wm.planDay)) { wmFail('programSaveFailed'); return; }
    open.splice(row - saved.length, 1);
    wm.fresh = saved.length;
    wmTap('step');
  }
  wmDrawSets();
  wm.fresh = -1;
  wmClock();
  wmBody.querySelector(`[data-tick="${row}"]`)?.focus({preventScroll: true});
}
function wmChangeSets(by) {
  const item = wm.items[wm.index], done = wmCount(item);
  if (!changeSetGoals([{key: item.entry.key, sets: Math.max(item.sets, by > 0 ? done : 0)}], by)) return;
  item.sets = item.entry.sets = chosenSets(item.entry.key);
  wmDrawSets();
  wmTap('step');
}
function wmLeave() {
  // The last exercise of the workout ends it; otherwise the plan shows what is next.
  if (!wmOpen().length && wmNextIndex(wm.index) < 0) { if (restDeadline > 0) $('#stopRest').onclick(); wm.view = 'done'; wmRender(); }
  else workoutMode.close();
}

wmBody.addEventListener('input', event => {
  const {field, row} = event.target.dataset;
  if (!field) return;
  $('#wmError').textContent = '';
  const saved = wmSaved(wm.items[wm.index]).length, open = wmOpen(), raw = event.target.value, value = field === 'weight' ? wmStored(+raw || 0) : raw === '' ? NaN : +raw;
  if (row === 'all') {
    for (const set of open) set[field] = value;
    for (const input of wmBody.querySelectorAll(`li:not(.done) [data-field="${field}"]`)) input.value = raw;
  } else if (+row >= saved) open[row - saved][field] = value;
});
// A saved set is corrected when its field is left.
wmBody.addEventListener('change', event => {
  const {field, row} = event.target.dataset, item = wm.items[wm.index], set = field && row !== 'all' && wmSaved(item)[row];
  if (event.target.id === 'wmRestTime') { $('#restDuration').value = event.target.value; restLeft = 0; if (restDeadline > Date.now()) startRest(); wmClock(); return; }
  if (!set) return;
  const changed = {weight: set.weight, reps: set.reps, [field]: field === 'weight' ? wmStored(+event.target.value || 0) : +event.target.value};
  if (!wmValid(changed)) { wmDrawSets(); wmFail('wmInvalid'); return; }
  const next = store.get('exercises', []), entry = next[set.at], one = {...entry, sets: 1, weight: changed.weight ? String(changed.weight) : '', reps: changed.reps};
  next.splice(set.at, 1, ...(+entry.sets > 1 ? [one, {...entry, sets: +entry.sets - 1}] : [one]));
  if (wmKeepLog(next)) setTimeout(() => { if (wm?.view === 'set' && !wmBody.contains(document.activeElement?.closest('input'))) wmDrawSets(); });
});
// Typing replaces the suggested number. iOS moves the cursor after focus, so select on the next tick.
wmBody.addEventListener('focusin', event => { if (event.target.dataset.field) { setTimeout(() => event.target.select()); wmSettle(); } });
// The keyboard takes half the screen. iPhone scrolls the page underneath and then puts it back, so wait until it is still.
let wmStill;
function wmSettle() { clearTimeout(wmStill); if (wm) wmStill = setTimeout(wmReveal, 250); }
function wmReveal() {
  const field = document.activeElement;
  if (!wm || !field?.dataset.field) return;
  const {top, bottom} = field.getBoundingClientRect(), height = window.visualViewport?.height ?? innerHeight;
  if (top < 90 || bottom > height - 12) workoutMode.scrollBy({top: top - height * .45});
}
for (const type of ['resize', 'scroll']) { window.visualViewport?.addEventListener(type, wmSettle); addEventListener(type, wmSettle, {passive: true}); }
wmBody.addEventListener('keydown', event => { if (event.key === 'Enter' && event.target.dataset.field) event.target.blur(); });
wmBody.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {tick, unit, wm: action} = button.dataset;
  if (tick !== undefined) wmTickSet(Number(tick));
  else if (unit) { store.set(weightUnitKey, unit); wmDrawSets(); wmBody.querySelector(`[data-unit="${unit}"]`).focus({preventScroll: true}); }
  else if (action === 'close') workoutMode.close();
  else if (action === 'finish') { workoutMode.close(); workoutSheet.close(); }
  else if (action === 'done') wmLeave();
  else if (action === 'add' || action === 'remove') wmChangeSets(action === 'add' ? 1 : -1);
  else if (action === 'info') {
    const info = $('#wmInfo');
    info.hidden = !info.hidden;
    button.setAttribute('aria-expanded', String(!info.hidden));
    if (!info.hidden) info.innerHTML = wmInfoRows(wm.items[wm.index]);
  } else if (action === 'again') { restLeft = 0; startRest(); wmClock(); }
  else if (action === 'rest') {
    const ms = restDeadline - Date.now();
    if (ms > 0) { $('#stopRest').onclick(); restLeft = ms; }
    else { startRest(restLeft || undefined); restLeft = 0; }
    wmClock();
  } else if (action === 'swap') openSwap();
});
workoutMode.addEventListener('scroll', () => workoutMode.classList.toggle('scrolled', workoutMode.scrollTop > (wmBody.querySelector('.stage')?.offsetHeight ?? 0) - 40), {passive: true});
workoutMode.addEventListener('close', () => {
  if (workoutMode.open) return; // reopened before this event ran
  clearInterval(wmTick);
  wm = null;
  wmBody.replaceChildren();
  if (!workoutSheet.open) return;
  renderWorkoutSheet();
  $('#sheetTitle').focus({preventScroll: true});
  $('#planList .now')?.scrollIntoView({block: 'center'});
});
$('#wmStart').onclick = () => openWorkoutMode();

// ===== Swapping an exercise =====
const swapDialog = $('#swapDialog');
function openSwap() {
  const item = wm.items[wm.index], [, , muscle] = EXERCISES.get(item.base), taken = new Set(wm.items.filter(other => other !== item).map(other => other.entry.key));
  // The library and the program name some machines differently, so the same movement on the same equipment is listed once.
  const seen = new Set(), fresh = key => { const id = exerciseArt(key) + EXERCISES.get(key)[3]; return !seen.has(id) && seen.add(id); };
  const keys = [item.base, item.entry.key, ...[...EXERCISES.values()].filter(row => row[2] === muscle && !taken.has(row[1])).map(row => row[1])].filter(fresh);
  $('#swapNote').textContent = t('swapNote').replace('{m}', tv(muscle));
  $('#swapList').innerHTML = keys.map(key => {
    const entry = toEx([...EXERCISES.get(key).slice(0, 4), 1, 1, EXERCISES.get(key)[6]]), now = key === item.entry.key;
    return `<li class="${now ? 'now' : ''}"><button type="button" data-swap="${esc(key)}"${now ? ' aria-current="true"' : ''}>${moveArt(entry)}<span class="move-text"><b>${esc(entry.name)}</b><small>${esc([tv(entry.equip), key === item.base && t('swapOriginal'), now && t('swapNow')].filter(Boolean).join(' · '))}</small></span></button></li>`;
  }).join('');
  swapDialog.showModal();
  swapDialog.scrollTop = 0;
}
$('#swapClose').onclick = () => swapDialog.close();
$('#swapList').onclick = event => {
  const key = event.target.closest('[data-swap]')?.dataset.swap, item = wm?.items[wm.index];
  if (!key || !item) return;
  if (key !== item.entry.key) {
    const id = planId(sheetPlan), all = {...swaps()}, plan = {...all[id]};
    if (key === item.base) delete plan[item.base]; else plan[item.base] = key;
    if (Object.keys(plan).length) all[id] = plan; else delete all[id];
    if (!store.set(swapsKey, all)) { showToast(t('quickSaveFailed')); return; }
    renderProg();
    wm.items = wmExercises(wm.program, wm.planDay);
    wm.drafts.delete(wm.index);
  }
  swapDialog.close();
  wmRender();
};
