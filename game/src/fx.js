// Floating combat feedback: damage numbers, ward pings, heal motes and a
// brief shake when something heavy lands. Pure DOM over the stage, removed
// as soon as each animation finishes.

const layer = () => document.getElementById('fx');

export function floatText(anchorEl, text, cls = 'dmg') {
  if (!anchorEl) return;
  const stage = document.getElementById('stage');
  const a = anchorEl.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = `float-num ${cls}`;
  el.textContent = text;
  el.style.left = `${a.left - s.left + a.width / 2 + (Math.random() * 36 - 18)}px`;
  el.style.top = `${a.top - s.top + a.height * 0.28}px`;
  layer().appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

export function shakeStage(strong = false) {
  const stage = document.getElementById('stage');
  stage.classList.remove('shake', 'shake-strong');
  // Restart the animation even if the class was already present.
  void stage.offsetWidth;
  stage.classList.add(strong ? 'shake-strong' : 'shake');
  setTimeout(() => stage.classList.remove('shake', 'shake-strong'), 420);
}

export function flashEl(el, cls = 'hit-flash') {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 380);
}

export function burstMotes(anchorEl, count = 10) {
  if (!anchorEl) return;
  const stage = document.getElementById('stage');
  const a = anchorEl.getBoundingClientRect();
  const s = stage.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'burst-mote';
    el.style.left = `${a.left - s.left + a.width / 2}px`;
    el.style.top = `${a.top - s.top + a.height / 2}px`;
    el.style.setProperty('--dx', `${Math.random() * 160 - 80}px`);
    el.style.setProperty('--dy', `${Math.random() * -120 - 20}px`);
    layer().appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

export function seedBackdropMotes() {
  const host = document.getElementById('motes');
  if (!host || host.childElementCount) return;
  for (let i = 0; i < 42; i++) {
    const el = document.createElement('span');
    el.style.left = `${Math.random() * 100}%`;
    el.style.top = `${Math.random() * 100}%`;
    el.style.animationDelay = `${Math.random() * 9}s`;
    el.style.animationDuration = `${7 + Math.random() * 8}s`;
    const size = 2 + Math.random() * 4;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    host.appendChild(el);
  }
}
