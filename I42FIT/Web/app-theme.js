(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');

  function syncTheme() {
    meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    window.webkit?.messageHandlers?.i42Theme?.postMessage({theme: root.dataset.theme || ''});
  }

  new MutationObserver(syncTheme).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  systemTheme.addEventListener('change', syncTheme);
  syncTheme();
})();
