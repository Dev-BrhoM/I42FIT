'use strict';
// Motion that carries meaning: numbers count up or down from their last value.
// Everything is drawn in its final state first, so nothing depends on an animation running.
const stillMotion = matchMedia('(prefers-reduced-motion: reduce)');
const lastSeen = new Map(); // last shown value per number, so only real changes move

function tween(from, to, ms, draw) {
  const start = performance.now();
  const frame = now => {
    const t = Math.min(1, (now - start) / ms), eased = 1 - (1 - t) ** 3;
    if (draw(from + (to - from) * eased, t === 1) !== false && t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Plays what changed since the last time it was on screen. Hidden parts wait until they are shown.
function playMotion(root = document) {
  const still = stillMotion.matches;
  for (const el of root.querySelectorAll('[data-count]')) {
    if (!el.getClientRects().length) continue;
    const to = Number(el.dataset.count), key = el.dataset.key, from = lastSeen.get(key) ?? 0, digits = Number(el.dataset.digits ?? 0);
    lastSeen.set(key, to);
    if (still || from === to || !Number.isFinite(to)) continue;
    const final = el.textContent, goal = el.dataset.count;
    tween(from, to, 750, (value, done) => {
      if (!el.isConnected || el.dataset.count !== goal) return false;
      el.textContent = done ? final : value.toLocaleString(loc(), {maximumFractionDigits: digits, minimumFractionDigits: digits});
    });
  }
}

// A short burst of sparks when a workout is finished.
const sparks = () => stillMotion.matches ? '' : `<span class="sparks" aria-hidden="true">${Array.from({length: 16}, (_, i) => {
  const angle = (i / 16) * Math.PI * 2, reach = 46 + (i % 3) * 18;
  return `<i style="--x:${Math.round(Math.cos(angle) * reach)}px;--y:${Math.round(Math.sin(angle) * reach)}px;--d:${900 + (i % 4) * 60}ms"></i>`;
}).join('')}</span>`;
