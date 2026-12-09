'use strict';

// Custom app background: a photo, GIF or video picked from the library.
// The media bytes are kept in IndexedDB as an ArrayBuffer (too large for localStorage).
// A Blob would be stored by WebKit as a separate file, which is not kept for the app's
// file:// origin, so the background vanished after a restart. Display options (dim level,
// slow motion for stills) live in localStorage.
(() => {
  const DB = 'i42fit-media', STORE = 'media', KEY = 'background';
  const SETTINGS_KEY = 'bgSettings';
  const MAX_BYTES = 150 * 1024 * 1024;
  let objectUrl = null;

  const readSettings = () => {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
      return {
        dim: Number.isFinite(s.dim) ? Math.min(.85, Math.max(0, s.dim)) : .55,
        motion: s.motion !== false,
        glass: Number.isFinite(s.glass) ? Math.min(.85, Math.max(0, s.glass)) : .2,
        active: s.active === true
      };
    } catch {
      return {dim: .55, motion: true, glass: .2, active: false};
    }
  };
  const writeSettings = patch => {
    const next = {...readSettings(), ...patch};
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch {}
    return next;
  };

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  async function tx(mode, run) {
    const db = await openDb();
    try {
      return await new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const result = run(t.objectStore(STORE));
        t.oncomplete = () => resolve(result?.result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      });
    } finally {
      db.close();
    }
  }

  const layer = document.createElement('div');
  layer.id = 'app-bg';
  layer.setAttribute('aria-hidden', 'true');

  function applySettings() {
    const s = readSettings();
    const root = document.documentElement.style;
    root.setProperty('--bg-dim', String(s.dim));
    // Menu transparency: how much of the background shows through cards and the tab bar.
    root.setProperty('--panel-alpha', Math.round((1 - s.glass) * 100) + '%');
    root.setProperty('--panel-blur', Math.round(4 + 14 * (1 - s.glass)) + 'px');
    layer.classList.toggle('drift', s.motion);
  }

  function show(record) {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    layer.replaceChildren();
    const blob = record?.data ? new Blob([record.data], {type: record.type}) : record?.blob;
    if (!blob) {
      document.body.classList.remove('has-bg');
      layer.remove();
      return;
    }
    objectUrl = URL.createObjectURL(blob);
    let media;
    if (record.kind === 'video') {
      media = document.createElement('video');
      Object.assign(media, {muted: true, loop: true, autoplay: true, playsInline: true, defaultMuted: true});
      media.setAttribute('muted', '');
      media.setAttribute('playsinline', '');
      media.src = objectUrl;
      media.play?.().catch(() => {});
    } else {
      media = document.createElement('img');
      media.alt = '';
      media.src = objectUrl;
    }
    media.className = 'app-bg-media' + (record.kind === 'video' ? ' is-video' : '');
    const shade = document.createElement('div');
    shade.className = 'app-bg-shade';
    layer.append(media, shade);
    applySettings();
    if (!layer.isConnected) document.body.prepend(layer);
    document.body.classList.add('has-bg');
  }

  async function load() {
    if (!readSettings().active) return show(null);
    try {
      show(await tx('readonly', store => store.get(KEY)));
    } catch {
      show(null);
    }
  }

  async function set(file) {
    if (!file) throw Error('none');
    const kind = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : '';
    if (!kind) throw Error('type');
    if (file.size > MAX_BYTES) throw Error('size');
    const record = {data: await file.arrayBuffer(), kind, type: file.type, name: file.name, saved: Date.now()};
    await tx('readwrite', store => store.put(record, KEY));
    writeSettings({active: true});
    show(record);
    return record;
  }

  async function clear() {
    writeSettings({active: false});
    show(null);
    try { await tx('readwrite', store => store.delete(KEY)); } catch {}
  }

  async function current() {
    if (!readSettings().active) return null;
    try {
      const record = await tx('readonly', store => store.get(KEY));
      return record?.data ? {...record, blob: new Blob([record.data], {type: record.type})} : record;
    } catch { return null; }
  }

  // Resume a paused background video when the app comes back to the front.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) layer.querySelector('video')?.play?.().catch(() => {});
  });
  addEventListener('storage', event => {
    if (event.key === SETTINGS_KEY) load();
  });

  window.I42Background = {
    set, clear, current, load,
    settings: readSettings,
    update(patch) { writeSettings(patch); applySettings(); },
    MAX_MB: MAX_BYTES / 1024 / 1024
  };
  applySettings();
  load();
})();
