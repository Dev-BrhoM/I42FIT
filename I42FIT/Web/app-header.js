'use strict';

document.getElementById('app-header').innerHTML = `<header class="app-header">
    <div class="brand">
      <img class="logo" src="icon.png?v=23" width="40" height="40" alt="">
      <h1 class="word">I42<span>FIT</span></h1>
    </div>
    <div class="tools">
      <span class="pill" id="netPill" hidden data-i18n="offline"></span>
      <a class="header-icon" id="settingsLink" href="activity.html#settings" aria-label="الإعدادات" data-i18n-aria="settings">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h10m4 0h2M4 17h4m4 0h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>
      </a>
    </div>
  </header>`;

const navigationIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${path}"/></svg>`;
document.getElementById('app-bottom-navigation').innerHTML = `
  <nav class="bottom-nav" id="app-navigation" aria-label="التنقل الرئيسي" data-i18n-aria="navigation">
    <div class="bottom-nav-links">
      <a class="tab" href="gym-app.html?tab=home" data-t="home">
        ${navigationIcon('M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1Z')}<span data-i18n="home">الرئيسية</span>
      </a>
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
    </div>
  </nav>`;

if (document.body.dataset.page === 'activity') {
  const views = document.querySelectorAll('#app-navigation [data-view]');
  function selectActivityView() {
    const hash = location.hash.slice(1);
    const view = ['log', 'settings'].includes(hash) ? hash : 'activity';
    document.body.dataset.view = view;
    document.getElementById('settingsLink')?.classList.toggle('on', view === 'settings');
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

function enableLeftSwipe(row, onSwipe) {
  let gesture;
  const reset = () => {
    gesture = undefined;
    row.classList.remove('is-swiping');
    row.style.removeProperty('--swipe-x');
  };

  row.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button, a, input, select, textarea')) return;
    gesture = {id: event.pointerId, x: event.clientX, y: event.clientY, swiping: false};
  });
  row.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = Math.abs(event.clientY - gesture.y);
    if (!gesture.swiping) {
      if (Math.max(Math.abs(dx), dy) < 10) return;
      if (-dx < dy * 1.4 || dx >= 0) {
        reset();
        return;
      }
      gesture.swiping = true;
      row.setPointerCapture(event.pointerId);
      row.classList.add('is-swiping');
    }
    row.style.setProperty('--swipe-x', Math.max(-row.clientWidth, Math.min(0, dx)) + 'px');
  });
  row.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const distance = gesture.x - event.clientX;
    const threshold = Math.max(34, Math.min(88, row.clientWidth * .35));
    const shouldRemove = gesture.swiping && distance >= threshold;
    reset();
    if (shouldRemove) onSwipe();
  });
  row.addEventListener('pointercancel', reset);
  row.addEventListener('lostpointercapture', event => {
    if (event.target === row) reset();
  });
  row.addEventListener('pointerleave', () => { if (!gesture?.swiping) reset(); });
}
