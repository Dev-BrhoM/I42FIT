'use strict';

document.getElementById('app-header').innerHTML = `<header class="app-header">
    <div class="brand">
      <img class="logo" src="icon.png?v=23" width="40" height="40" alt="">
      <h1 class="word">I42<span>FIT</span></h1>
    </div>
    <div class="tools">
      <a class="quick-add-trigger" id="quick-add-trigger" href="gym-app.html?tab=nutrition&amp;add=1">
        <span aria-hidden="true">＋</span><span data-i18n="quickAdd">إضافة</span>
      </a>
      <span class="pill" id="netPill" hidden data-i18n="offline"></span>
    </div>
  </header>`;

const navigationIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
document.getElementById('app-bottom-navigation').innerHTML = `
  <nav class="bottom-nav" id="app-navigation" aria-label="التنقل الرئيسي" data-i18n-aria="navigation">
    <div class="bottom-nav-links">
      <a class="tab" href="gym-app.html?tab=workout" data-t="workout">
        ${navigationIcon('M3 8v8m4-11v14m10-14v14m4-11v8M7 12h10')}<span data-i18n="workouts">التمارين</span>
      </a>
      <a class="tab" href="gym-app.html?tab=nutrition" data-t="nutrition">
        ${navigationIcon('M5 3v5a3 3 0 0 0 6 0V3M8 3v18m11-9h-4V8a5 5 0 0 1 4-5v18')}<span data-i18n="nutrition">التغذية</span>
      </a>
      <a class="tab" href="activity.html#activity" data-view="activity">
        ${navigationIcon('M2 12h5l3-7 4 14 3-7h5')}<span data-i18n="activity">النشاط</span>
      </a>
      <a class="tab" href="activity.html#log" data-view="log">
        ${navigationIcon('M7 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm1 5h8m-8 4h8m-8 4h5')}<span data-i18n="log">السجل</span>
      </a>
      <a class="tab" href="activity.html#settings" data-view="settings">
        ${navigationIcon('M4 7h16M4 17h16M9 4v6m6 4v6')}<span data-i18n="settings">الإعدادات</span>
      </a>
    </div>
  </nav>`;

if (document.body.dataset.page === 'activity') {
  const views = document.querySelectorAll('#app-navigation [data-view]');
  function selectActivityView() {
    const hash = location.hash.slice(1);
    const view = ['log', 'settings'].includes(hash) ? hash : 'activity';
    document.body.dataset.view = view;
    for (const tab of views) {
      const selected = tab.dataset.view === view;
      tab.classList.toggle('on', selected);
      if (selected) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    }
  }
  selectActivityView();
  addEventListener('hashchange', () => {
    selectActivityView();
    scrollTo(0, 0);
  });
}
