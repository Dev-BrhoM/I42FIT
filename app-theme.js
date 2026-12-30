(() => {
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  let sent = '';

  // The colours touching the top edge, bottom layer first: the open workout or the page itself,
  // then the shade that a sheet or the quick-add grid lays over it.
  function topColours() {
    const style = getComputedStyle(root);
    // The exercise picture is indigo up to the edge until it is scrolled away.
    const layers = [style.getPropertyValue(document.querySelector('#workoutMode[open][data-view=set]:not(.scrolled)') ? '--fill' : '--bg').trim()];
    if (document.querySelector('.sheet-up[open], .quick-open')) layers.push(style.getPropertyValue('--veil').trim());
    return layers;
  }
  const paint = document.createElement('canvas').getContext('2d', {willReadFrequently: true});
  function rgb(colours) {
    paint.clearRect(0, 0, 1, 1);
    for (const colour of colours) {
      paint.fillStyle = colour;
      paint.fillRect(0, 0, 1, 1);
    }
    return [...paint.getImageData(0, 0, 1, 1).data].slice(0, 3).join(',');
  }
  function syncTop() {
    const theme = root.dataset.theme || '', top = rgb(topColours()), state = theme + top;
    if (state === sent) return;
    sent = state;
    meta.content = `rgb(${top})`;
    window.webkit?.messageHandlers?.i42Theme?.postMessage({theme, top});
  }

  let queued = false;
  window.i42SyncTop = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; syncTop(); });
  };
  new MutationObserver(window.i42SyncTop).observe(root, {attributes: true, attributeFilter: ['data-theme']});
  new MutationObserver(window.i42SyncTop).observe(root, {attributes: true, attributeFilter: ['open', 'class'], subtree: true});
  systemTheme.addEventListener('change', window.i42SyncTop);
  addEventListener('scroll', window.i42SyncTop, {passive: true});
  addEventListener('hashchange', window.i42SyncTop);
  syncTop();

  // Large iPhone text sizes get wider, single-column layouts (.big-text).
  const syncText = () => root.classList.toggle('big-text', parseFloat(getComputedStyle(root).fontSize) >= 20);
  addEventListener('focus', syncText);
  document.addEventListener('visibilitychange', syncText);
  // The size can change while the app is open; a 1rem ruler reports it at once.
  if ('ResizeObserver' in window) {
    const ruler = document.createElement('i');
    ruler.setAttribute('aria-hidden', 'true');
    ruler.style.cssText = 'position:absolute;top:0;width:1px;height:1rem;visibility:hidden;pointer-events:none';
    document.body.append(ruler);
    new ResizeObserver(syncText).observe(ruler);
  }
  syncText();
})();

// Number fields drop the digits of the Arabic keyboard without a word, so they are typed as 0–9 instead.
// iPhone empties them before `beforeinput`; only the older `textInput` still carries the digit.
for (const type of ['textInput', 'beforeinput']) document.addEventListener(type, event => {
  if (!event.data || !event.target.matches?.('input[type=number]')) return;
  const text = event.data.replace(/[٠-٩۰-۹]/g, digit => digit.charCodeAt(0) % 16).replace(/[٫،,]/g, '.');
  if (text === event.data) return;
  event.preventDefault();
  document.execCommand('insertText', false, text);
});
