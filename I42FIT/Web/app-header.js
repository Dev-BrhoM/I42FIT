'use strict';

document.getElementById('app-header').innerHTML = `<header class="app-header">
    <div class="brand">
      <img class="logo" src="icon.png?v=23" width="40" height="40" alt="">
      <h1 class="word">I42<span>FIT</span></h1>
    </div>
    <div class="tools">
      <span class="pill" id="netPill" hidden data-i18n="offline"></span>
      <button type="button" class="header-icon" id="headSearch" aria-label="ابحث عن تمرين" data-i18n-aria="searchEx"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>
      <label class="header-icon" id="headDate"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="4" y="5.5" width="16" height="15" rx="3"/><path d="M4 10.5h16M8.5 3v4M15.5 3v4"/></svg><input type="date" id="foodDate" aria-label="اختر اليوم" data-i18n-aria="chooseDay"></label>
      <button type="button" class="header-icon" id="navAdd" aria-expanded="false" aria-controls="quickGrid"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg><span class="nav-hidden" id="navAddLabel" data-i18n="quickAdd">إضافة</span></button>
    </div>
  </header>`;

// A hen for protein, a slice of bread for carbs, half an avocado for fat. Used as <use href="#food-…">.
document.getElementById('app-header').insertAdjacentHTML('afterend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <symbol id="food-pro" viewBox="0 0 48 48"><path d="M21 38v6m8-6v6m-11 0h5m3 0h5" fill="none" stroke="#e8890c" stroke-width="2.4" stroke-linecap="round"/><circle cx="29.500" cy="8" r="3" fill="#e5383b"/><circle cx="34" cy="6.500" r="3.200" fill="#e5383b"/><circle cx="38" cy="9" r="2.600" fill="#e5383b"/><path d="M40.500 14.500l5.500 2.800-5.500 2.700z" fill="#f59e0b"/><path d="M4 17c-1.500 13 6 22.500 19 22.500 12 0 18.500-8 18.500-19C41.500 13 39 8.500 34 8.500c-5.500 0-7.500 4-8.700 8.300-1.500 5-5.300 6.200-9.800 4.900C11.500 20.500 8 17.500 4 17z" fill="#fffaf3" stroke="#e7b98f" stroke-width="1.500" stroke-linejoin="round"/><path d="M15 27.500c2 6.500 11 8 16.500 2.500-1.500-5.500-9.500-7-16.500-2.500z" fill="#f3cfa6"/><circle cx="36" cy="15" r="1.700" fill="#2b2140"/><ellipse cx="39.500" cy="22.500" rx="1.900" ry="2.800" fill="#e5383b"/></symbol>
  <symbol id="food-carb" viewBox="0 0 48 48"><path d="M13 7h22c10 0 11.500 12 4 14.500V38a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V21.500C1.500 19 3 7 13 7z" fill="#b8691f"/><path d="M14 11h20c5.500 0 6.500 6.500 1 8v17.500a1.500 1.500 0 0 1-1.500 1.500h-19a1.500 1.500 0 0 1-1.500-1.500V19c-5.500-1.500-4.500-8 1-8z" fill="#fbdc9d"/><path d="M19 18v5m6-7v5m6-3v5m-9 5v4m7-3v4" stroke="#dca24f" stroke-width="2.200" stroke-linecap="round"/></symbol>
  <symbol id="food-fat" viewBox="0 0 48 48"><path d="M24 3.500c5.500 0 7.500 5.500 9.300 11.500C35.500 21.500 40 24.500 40 31c0 8.500-7 13.500-16 13.500S8 39.500 8 31c0-6.500 4.500-9.500 6.700-16C16.500 9 18.500 3.500 24 3.500z" fill="#3f8f3c"/><path d="M24 7.500c3.300 0 4.700 4.500 6.200 9.500C32 23 36 25.500 36 31c0 6-5.300 9.500-12 9.500S12 37 12 31c0-5.500 4-8 5.800-14C19.300 12 20.700 7.500 24 7.500z" fill="#e6f0a0"/><circle cx="24" cy="30" r="6.800" fill="#8a5427"/><circle cx="21.800" cy="27.800" r="1.900" fill="#c08a55"/></symbol>
</defs></svg>`);
const navigationIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
const navigationTab = (name, label, text, path) => `<a class="tab" href="gym-app.html?tab=${name}" data-t="${name}">${navigationIcon(path)}<span data-i18n="${label}">${text}</span></a>`;
const DUMBBELL_PATH = 'M3 9.500v5M6.500 7v10M17.500 7v10M21 9.500v5M6.500 12h11', FORK_PATH = 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2.500 0-3-2-3-5 0-3.500 1.500-6 3-6z';
document.getElementById('app-bottom-navigation').innerHTML = `
  <div class="quick-veil" id="quickVeil"></div>
  <div class="quick-grid" id="quickGrid" role="group" aria-labelledby="navAddLabel">
    <button type="button" class="t-leaf" data-go="meal">${navigationIcon(FORK_PATH)}<span data-i18n="qaMeal">وجبة</span></button>
    <button type="button" class="t-ember" data-go="set">${navigationIcon(DUMBBELL_PATH)}<span data-i18n="qaSet">مجموعة تمرين</span></button>
    <a href="activity.html#activity" class="t-violet" data-go="activity">${navigationIcon('M3 13h4l3-8 4 14 3-6h4')}<span data-i18n="qaActivity">نشاط</span></a>
  </div>
  <nav class="bottom-nav" id="app-navigation" aria-label="التنقل الرئيسي" data-i18n-aria="navigation">
    ${navigationTab('home', 'home', 'الرئيسية', 'M4 11l8-7 8 7v8a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 19zM9.500 20v-6h5v6')}
    ${navigationTab('workout', 'workouts', 'التمارين', DUMBBELL_PATH)}
    ${navigationTab('nutrition', 'nutrition', 'التغذية', FORK_PATH)}
    ${navigationTab('progress', 'progress', 'التقدّم', 'M4 20h16M7 16v-4M12 16V8M17 16V4')}
    <a class="tab" id="accountTab" href="activity.html#settings">${navigationIcon('M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4.5 20.5c.8-4 3.6-6 7.5-6s6.7 2 7.5 6')}<span data-i18n="account">حسابي</span></a>
  </nav>`;

// The add button, on every page: a meal, a set or an activity.
(() => {
  const add = document.getElementById('navAdd'), grid = document.getElementById('quickGrid');
  const open = on => {
    document.body.classList.toggle('quick-open', on);
    add.setAttribute('aria-expanded', on);
  };
  const isOpen = () => document.body.classList.contains('quick-open');
  add.onclick = () => { open(!isOpen()); if (isOpen()) grid.querySelector('button').focus({preventScroll: true}); };
  document.getElementById('quickVeil').onclick = () => open(false);
  addEventListener('keydown', event => { if (event.key === 'Escape' && isOpen()) { open(false); add.focus({preventScroll: true}); } });
  document.getElementById('app-navigation').addEventListener('click', event => { if (event.target.closest('.tab')) open(false); });
  grid.addEventListener('click', event => {
    const go = event.target.closest('[data-go]')?.dataset.go;
    if (!go) return;
    open(false);
    if (go === 'activity') return;
    if (window.i42Go) window.i42Go(go);
    else location.href = 'gym-app.html?go=' + go;
  });
})();

if (document.body.dataset.page === 'activity') {
  function selectActivityView() {
    const hash = location.hash.slice(1);
    const view = hash === 'settings' ? 'settings' : 'activity';
    document.body.dataset.view = view;
    const account = document.getElementById('accountTab');
    account.classList.toggle('on', view === 'settings');
    if (view === 'settings') account.setAttribute('aria-current', 'page'); else account.removeAttribute('aria-current');
  }
  selectActivityView();
  addEventListener('hashchange', () => {
    selectActivityView();
    scrollTo(0, 0);
  });
}
