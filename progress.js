'use strict';
// My progress: strength, workouts, food and steps over a week, month or year, from saved data only.
Object.assign(T.ar, {
  rangeWeek:'أسبوع', rangeMonth:'شهر', rangeYear:'سنة', pgLift:'أقصى وزن تقديري · {x}', pgSince:'منذ {d}', pgOne:'سجّله مرة أخرى ليظهر الخط.', pgNoLift:'سجّل تمارين بأوزان في هذه الفترة لتظهر قوتك هنا.',
  pgDays:'أيام تمرين', pgSets:'مجموعات', pgKcal:'سعرة في اليوم', pgSteps:'خطوة في اليوم', pgVs:'{n} عن السابقة',
  pgOther:'تمارين أخرى', pgMore:'تفاصيل أكثر', pgMuscles:'المجموعات لكل عضلة', pgNoSets:'لا توجد تمارين في هذه الفترة.', pgBadges:'إنجازاتك', pgStreak:'أيام متتالية', pgTotal:'يوم تمرين', pgStepGoal:'هدف الخطوات', pgFoodGoal:'هدف السعرات',
});
Object.assign(T.en, {
  rangeWeek:'Week', rangeMonth:'Month', rangeYear:'Year', pgLift:'Estimated max · {x}', pgSince:'since {d}', pgOne:'Log it again to draw the line.', pgNoLift:'Log exercises with weights in this period to see your strength here.',
  pgDays:'Workout days', pgSets:'Sets', pgKcal:'kcal per day', pgSteps:'Steps per day', pgVs:'{n} vs previous',
  pgOther:'Other exercises', pgMore:'More details', pgMuscles:'Sets per muscle', pgNoSets:'No workouts in this period.', pgBadges:'Achievements', pgStreak:'Day streak', pgTotal:'Workout days', pgStepGoal:'Step goals', pgFoodGoal:'Calorie goals',
});

const RANGES = {week: {days: 7, buckets: 7}, month: {days: 30, buckets: 10}, year: {days: 365, buckets: 12}};
let progressRange = 'week';
const signed = n => (n >= 0 ? '+' : '−') + fmt(Math.abs(n));
const shortDate = key => new Date(key + 'T12:00').toLocaleDateString(loc(), {day: 'numeric', month: 'short'});
const dayRange = (from, count) => Array.from({length: count}, (_, i) => dayKeyOf(daysAgo(from + count - 1 - i)));

function sparkline(values) {
  if (values.length < 2) return '<span></span>';
  const min = Math.min(...values), span = Math.max(...values) - min || 1;
  return `<svg viewBox="0 0 80 26" aria-hidden="true"><polyline points="${values.map((v, i) => `${(i / (values.length - 1) * 76 + 2).toFixed(1)},${(22 - (v - min) / span * 18).toFixed(1)}`).join(' ')}"/></svg>`;
}
// Best estimated one-rep max per exercise and day inside the period, oldest first.
function liftsIn(entries) {
  const groups = new Map();
  for (const e of entries) {
    const max = estimatedMax(e);
    if (!max) continue;
    const id = exerciseId(e), g = groups.get(id) ?? {label: exerciseLabel(e), days: new Map()};
    g.days.set(e.date, Math.max(g.days.get(e.date) ?? 0, max));
    groups.set(id, g);
  }
  return [...groups.values()].map(g => {
    const points = [...g.days].sort(([a], [b]) => a.localeCompare(b));
    return {label: g.label, points, now: points.at(-1)[1], change: Math.round(points.at(-1)[1] - points[0][1])};
  }).sort((a, b) => (b.points.length > 1) - (a.points.length > 1) || b.change - a.change || b.points.length - a.points.length);
}
function liftChart(points) {
  const W = 320, H = 130, L = 34, R = 12, top = 14, bottom = 104;
  const values = points.map(([, v]) => v), pad = Math.max(1, (Math.max(...values) - Math.min(...values)) * .15);
  const min = Math.min(...values) - pad, max = Math.max(...values) + pad;
  const start = Date.parse(points[0][0]), span = Date.parse(points.at(-1)[0]) - start;
  const x = key => L + (Date.parse(key) - start) / span * (W - L - R), y = v => bottom - (v - min) / (max - min) * (bottom - top);
  const line = points.map(([d, v]) => `${x(d).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const dots = points.length > 12 ? [points[0], points.at(-1)] : points;
  return `<svg class="lift-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(points.map(([d, v]) => `${shortDate(d)}: ${fmt(v)} ${t('kg')}`).join(lang === 'ar' ? '، ' : ', '))}">
    ${[max - pad, min + pad].map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${fmt(v)}</text>`).join('')}
    <polygon class="fill" points="${L},${bottom} ${line} ${W - R},${bottom}"/><polyline class="line" points="${line}" pathLength="1"/>
    ${dots.map(([d, v]) => `<circle cx="${x(d)}" cy="${y(v)}" r="4.5"/>`).join('')}
    <text x="${L}" y="124">${esc(shortDate(points[0][0]))}</text><text x="${W - R}" y="124" text-anchor="end">${esc(shortDate(points.at(-1)[0]))}</text></svg>`;
}
// Days in a row, ending today or yesterday, with a workout, meal or activity logged.
function currentStreak(all) {
  const active = new Set(all.map(e => e.date));
  for (const s of store.get(activitySessionsKey, [])) if (s?.started) active.add(dayKeyOf(new Date(s.started)));
  const on = n => { const key = dayKeyOf(daysAgo(n)); return active.has(key) || store.get('log-' + key, []).length > 0; };
  let n = on(0) ? 0 : 1, streak = 0;
  while (on(n)) { n++; streak++; }
  return streak;
}
function storedDays(prefix) {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); if (key.startsWith(prefix) && /\d{4}-\d{2}-\d{2}$/.test(key)) keys.push(key); }
  return keys;
}

function renderProgress() {
  const {days: length, buckets} = RANGES[progressRange];
  const all = store.get('exercises', []).filter(e => e.date);
  const now = dayRange(0, length), before = dayRange(length, length);
  const pick = days => { const set = new Set(days); return all.filter(e => set.has(e.date)); };
  const inRange = pick(now), previous = pick(before);
  const sets = list => list.reduce((a, e) => a + (+e.sets || 0), 0), workoutDays = list => new Set(list.map(e => e.date)).size;
  const kcalOf = day => store.get('log-' + day, []).reduce((a, e) => a + (+e.kcal || 0), 0);
  const average = values => { const some = values.filter(v => v > 0); return some.length ? some.reduce((a, v) => a + v, 0) / some.length : 0; };
  const bucket = values => Array.from({length: buckets}, (_, i) => values.slice(Math.floor(i * length / buckets), Math.floor((i + 1) * length / buckets)));
  const setsByDay = new Map();
  for (const e of inRange) setsByDay.set(e.date, (setsByDay.get(e.date) ?? 0) + (+e.sets || 0));
  const daySets = bucket(now.map(d => setsByDay.get(d) ?? 0)), kcals = now.map(kcalOf), steps = now.map(day => stepsOn(day) ?? 0), hasSteps = steps.some(Boolean) || healthOn();
  const sum = list => list.reduce((a, v) => a + v, 0);
  const versus = (a, b) => b ? t('pgVs').replace('{n}', signed(a - b)) : '';

  const lifts = liftsIn(inRange), top = lifts[0];
  const change = lift => lift.points.length > 1 ? `${signed(lift.change)} ${t('kg')}` : '';
  $('#progressLift').innerHTML = top ? `<p class="field-label">${esc(t('pgLift').replace('{x}', top.label))}</p>
    <p class="giant"><b data-count="${Math.round(top.now)}" data-key="lift">${fmt(top.now)}</b> <span>${t('kg')}</span></p>
    ${top.points.length > 1 ? `<p class="change">${change(top)} ${esc(t('pgSince').replace('{d}', shortDate(top.points[0][0])))}</p>${liftChart(top.points)}` : `<p>${t('pgOne')}</p>`}` : `<p class="field-empty">${t('pgNoLift')}</p>`;

  const daysNow = workoutDays(inRange), setsNow = sets(inRange);
  const tiles = [
    {tone: 'ember', icon: 'days', wide: true, value: fmt(daysNow), count: daysNow, label: t('pgDays'), note: [`${fmt(setsNow)} ${t('setsN')}`, versus(daysNow, workoutDays(previous))].filter(Boolean).join(' · '), bars: daySets.map(sum)},
    {tone: 'leaf', icon: 'eaten', value: fmt(average(kcals)), count: Math.round(average(kcals)), label: t('pgKcal'), bars: bucket(kcals).map(average)},
    {tone: 'sky', icon: 'steps', value: hasSteps ? fmt(average(steps)) : '—', count: hasSteps ? Math.round(average(steps)) : undefined, label: t('pgSteps'), note: hasSteps ? '' : t('connectHealth'), bars: bucket(steps).map(average)},
  ];

  const others = lifts.slice(1, 6);
  const muscles = MUSCLES.map(m => [m, sets(inRange.filter(e => e.muscle === m))]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);

  const goal = store.get('target', null)?.kcal;
  const badges = [
    ['sun', TILE_ICONS.burned, currentStreak(all), 'pgStreak'], ['ember', 'M3 8v8m4-11v14m10-14v14m4-11v8M7 12h10', workoutDays(all), 'pgTotal'],
    ['sky', TILE_ICONS.steps, Object.values(store.get('stepDays', null) ?? {}).filter(n => n >= STEP_GOAL).length, 'pgStepGoal'],
    // A calorie goal counts when the day ends within 10% of it.
    ['leaf', 'm12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8-4.2-4.1 5.9-.9Z', goal > 0 ? storedDays('log-').filter(k => k !== 'log-' + today() && Math.abs(kcalOf(k.slice(4)) - goal) <= goal * .1).length : 0, 'pgFoodGoal'],
  ];

  $('#progressRange').innerHTML = Object.keys(RANGES).map(key => `<button type="button" data-range="${key}" aria-pressed="${key === progressRange}">${t('range' + key[0].toUpperCase() + key.slice(1))}</button>`).join('');
  const moreOpen = Boolean($('#progressMore')?.open);
  $('#progressBody').innerHTML = `<div class="tiles">${tiles.map(tile).join('')}</div>
    <details class="card workout-disclosure" id="progressMore"${moreOpen ? ' open' : ''}><summary><h3>${t('pgMore')}</h3></summary>
    <div class="tiles">${burnCard()}</div>
    <div class="row-head"><h3>${t('pgBadges')}</h3></div>
    <ul class="badges">${badges.map(([tone, icon, n, label]) => `<li class="t-${tone}${n ? '' : ' none'}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg></span><b>${fmt(n)}</b><small>${t(label)}</small></li>`).join('')}</ul>
    <section class="plain"><h3>${t('pgMuscles')}</h3>${muscles.length ? `<ul class="muscle-list">${muscles.map(([m, n]) => `<li><span>${esc(t(m))}</span><span class="track"><i style="width:${n / muscles[0][1] * 100}%"></i></span><b>${fmt(n)}</b></li>`).join('')}</ul>` : `<p class="home-empty">${t('pgNoSets')}</p>`}</section>
    ${others.length ? `<section class="plain"><h3>${t('pgOther')}</h3><ul class="strength-list">${others.map(lift => `<li><div><b>${esc(lift.label)}</b><small class="${lift.change < 0 ? 'down' : ''}">${change(lift)}</small></div>${sparkline(lift.points.map(([, v]) => v))}<span class="kg">${fmt(lift.now)} ${t('kg')}</span></li>`).join('')}</ul></section>` : ''}</details>`;
  playMotion($('#progress'));
  window.i42SyncTop?.();
}
TILE_ICONS.days = 'M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm4 9 2 2 4-4';

$('#progressRange').onclick = event => {
  const button = event.target.closest('[data-range]');
  if (!button) return;
  progressRange = button.dataset.range;
  renderProgress();
  $(`[data-range="${progressRange}"]`).focus({preventScroll: true});
};
// The page may open straight on this tab.
if ($('#progress').classList.contains('on')) renderProgress();
