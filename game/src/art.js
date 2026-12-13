// All of Tideglass's artwork is hand-drawn vector shapes in this file:
// card glyphs, map icons, the glass fauna and the gardener. No image files,
// no fonts, nothing fetched — the conservatory is drawn from paths.

// ---- small glyphs (48x48 viewBox, stroke follows currentColor) ------------
const GLYPHS = {
  shears: '<circle cx="14" cy="36" r="6"/><circle cx="14" cy="12" r="6"/><path d="M19 32 L40 10 M19 16 L40 38"/>',
  bark: '<path d="M14 6 v36 M24 6 v36 M34 6 v36 M14 18 q5 4 10 0 M24 32 q5 4 10 0"/>',
  sprout: '<path d="M24 42 V26 M24 26 q-12 2 -14 -12 q12 -2 14 12 M24 22 q12 2 14 -12 q-12 -2 -14 12"/>',
  thorn: '<path d="M10 40 Q24 24 38 8 M20 30 l-8 -2 M28 20 l-2 -8 M24 26 l8 2"/>',
  drop: '<path d="M24 5 q12 16 12 26 a12 12 0 1 1 -24 0 q0 -10 12 -26"/>',
  seeds: '<ellipse cx="16" cy="18" rx="5" ry="8" transform="rotate(-24 16 18)"/><ellipse cx="32" cy="18" rx="5" ry="8" transform="rotate(24 32 18)"/><ellipse cx="24" cy="34" rx="5" ry="8"/>',
  kelp: '<path d="M16 44 q-6 -12 0 -22 q6 -10 0 -18 M32 44 q6 -12 0 -22 q-6 -10 0 -18"/>',
  pollen: '<circle cx="24" cy="24" r="6"/><path d="M24 6 v6 M24 36 v6 M6 24 h6 M36 24 h6 M11 11 l4 4 M33 33 l4 4 M37 11 l-4 4 M15 33 l-4 4"/>',
  root: '<path d="M24 6 v14 M24 20 q-12 2 -14 16 M24 20 q12 2 14 16 M24 20 v20 M17 30 q-6 4 -6 12 M31 30 q6 4 6 12"/>',
  cup: '<path d="M10 16 h28 q0 18 -14 18 q-14 0 -14 -18 M24 34 v8 M14 44 h20 M16 10 q4 -4 8 0 q4 -4 8 0"/>',
  tap: '<path d="M14 8 h20 M24 8 v14 M16 22 h16 l-3 14 h-10 z M24 42 q4 4 0 6"/>',
  shell: '<path d="M8 38 a18 18 0 0 1 32 0 M14 38 a12 12 0 0 1 20 0 M20 38 a6 6 0 0 1 8 0 M6 42 h36"/>',
  fan: '<path d="M24 42 L8 16 M24 42 L17 10 M24 42 V8 M24 42 L31 10 M24 42 L40 16 M10 22 q14 -8 28 0"/>',
  wave: '<path d="M4 18 q7 -8 14 0 t14 0 t12 0 M4 30 q7 -8 14 0 t14 0 t12 0 M4 42 q7 -8 14 0 t14 0"/>',
  bee: '<ellipse cx="24" cy="30" rx="9" ry="12"/><path d="M16 26 h16 M16 34 h16 M24 18 q-14 -12 -18 -4 q10 8 18 4 M24 18 q14 -12 18 -4 q-10 8 -18 4"/>',
  sun: '<circle cx="24" cy="24" r="9"/><path d="M24 4 v7 M24 37 v7 M4 24 h7 M37 24 h7 M10 10 l5 5 M33 33 l5 5 M38 10 l-5 5 M15 33 l-5 5"/>',
  flask: '<path d="M20 6 h8 M22 6 v12 L12 36 a4 4 0 0 0 4 6 h16 a4 4 0 0 0 4 -6 L26 18 V6 M16 30 h16"/>',
  mist: '<path d="M10 16 h24 M6 26 h30 M12 36 h24 M18 44 h16"/>',
  bloom: '<circle cx="24" cy="24" r="5"/><path d="M24 6 q6 8 0 13 q-6 -5 0 -13 M24 42 q-6 -8 0 -13 q6 5 0 13 M6 24 q8 -6 13 0 q-5 6 -13 0 M42 24 q-8 6 -13 0 q5 -6 13 0"/>',
  vine: '<path d="M24 44 q-14 -10 0 -20 q14 -10 0 -18 M16 32 l-7 -1 M32 20 l7 -1 M20 14 l-6 -3"/>',
  spore: '<circle cx="18" cy="18" r="7"/><circle cx="33" cy="14" r="5"/><circle cx="30" cy="32" r="8"/><circle cx="14" cy="36" r="4"/>',
  hook: '<path d="M34 6 v22 a10 10 0 1 1 -20 0 M34 6 l-8 4 M34 6 l2 9"/>',
  anchor: '<circle cx="24" cy="10" r="5"/><path d="M24 15 v27 M10 30 q2 12 14 12 q12 0 14 -12 M10 30 l-3 -8 M10 30 l8 -3 M38 30 l3 -8 M38 30 l-8 -3 M14 22 h20"/>',
  beam: '<path d="M8 40 L34 8 M18 42 L42 16 M6 28 L24 6 M30 42 l8 -14"/>',
  leaf: '<path d="M38 8 q2 26 -20 30 q-8 1 -10 -2 q0 -24 30 -28 M12 38 q8 -14 20 -22"/>',
  nova: '<path d="M24 4 l4 14 14 -6 -10 12 14 6 -15 2 6 13 -13 -8 -13 8 6 -13 -15 -2 14 -6 -10 -12 14 6 z"/>',
  prism: '<path d="M24 8 L40 38 H8 z M24 8 v30 M8 38 L24 24 L40 38"/>',
  spring: '<path d="M24 44 q-12 -8 0 -14 q12 -6 0 -12 q-10 -5 -2 -12 M14 12 q4 -6 10 -4 M34 12 q-4 -6 -10 -4"/>',
  tooth: '<path d="M14 6 q16 -2 22 8 q-10 2 -14 12 q-3 8 -8 16 q-2 -14 -6 -22 q-3 -8 6 -14"/>',
  aegis: '<path d="M24 5 l16 6 v12 q0 14 -16 20 q-16 -6 -16 -20 V11 z M24 14 v18 M15 22 h18"/>',
  noon: '<circle cx="24" cy="26" r="11"/><path d="M24 4 v6 M8 12 l4 4 M40 12 l-4 4 M14 44 h20"/>',
  grove: '<path d="M14 44 V28 M14 28 q-8 -2 -8 -12 q8 -6 14 0 q6 -6 12 0 M34 44 V32 M34 32 q-6 -2 -6 -10 q6 -5 11 0"/>',
  silt: '<path d="M8 34 q8 -6 16 0 t16 0 M12 24 q6 -5 12 0 t12 0 M18 14 q4 -4 8 0"/>',
  swords: '<path d="M10 8 l22 22 M38 8 L16 30 M8 32 l8 8 M40 32 l-8 8 M30 34 l6 6 M18 34 l-6 6"/>',
  skull: '<path d="M12 34 v-8 a12 12 0 1 1 24 0 v8 h-6 v6 h-12 v-6 z M18 28 h.1 M30 28 h.1"/>',
  camp: '<path d="M24 10 L42 40 H6 z M24 24 L34 40 H14 z"/>',
  coin: '<circle cx="24" cy="24" r="16"/><path d="M24 14 v20 M30 18 q-6 -4 -10 0 q-3 4 4 6 q8 2 5 7 q-3 4 -11 0"/>',
  chest: '<path d="M8 20 h32 v20 H8 z M8 20 q16 -12 32 0 M8 28 h32 M20 28 h8 v8 h-8 z"/>',
  lantern: '<path d="M18 8 h12 M24 8 v4 M16 14 h16 l3 22 h-22 z M24 20 q6 6 0 11 q-6 -5 0 -11 M14 42 h20"/>',
  pouch: '<path d="M18 14 q6 -8 12 0 q8 6 6 16 q-2 12 -12 12 q-10 0 -12 -12 q-2 -10 6 -16 M18 14 h12"/>',
  heart: '<path d="M24 40 q-16 -10 -16 -22 a8 8 0 0 1 16 -3 a8 8 0 0 1 16 3 q0 12 -16 22"/>',
  circlet: '<path d="M8 30 a17 13 0 0 1 32 0 M14 20 l-3 -8 M24 16 V7 M34 20 l3 -8"/>',
  magnet: '<path d="M14 8 v18 a10 10 0 0 0 20 0 V8 M14 8 h8 v10 h-8 M26 8 h8 v10 h-8"/>',
  boot: '<path d="M16 6 h14 v20 l12 6 v8 H16 z M16 32 h26"/>',
  locket: '<circle cx="24" cy="30" r="12"/><path d="M14 8 q10 8 20 0 M24 24 v12 M18 30 h12"/>',
  shield: '<path d="M24 5 l15 5 v13 q0 13 -15 20 q-15 -7 -15 -20 V10 z"/>',
  sword: '<path d="M36 6 L16 26 M36 6 l-2 12 M36 6 L24 8 M14 24 l10 10 M10 30 l8 8 M8 40 l4 -4"/>',
  up: '<path d="M24 42 V12 M12 24 L24 10 L36 24"/>',
  deck: '<rect x="12" y="8" width="24" height="34" rx="3"/><path d="M18 18 h12 M18 26 h12"/>',
  map: '<path d="M8 12 l10 -4 12 4 10 -4 v28 l-10 4 -12 -4 -10 4 z M18 8 v28 M30 12 v28"/>',
};

export function glyph(name, size = 40) {
  const body = GLYPHS[name] ?? GLYPHS.bloom;
  return `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// ---- the fauna -------------------------------------------------------------
// Each beast is a few layered shapes in its own hue, with pale glass eyes.
function beast(art, hue) {
  const dark = 'rgba(8,20,26,0.55)';
  const pale = '#eaf6f2';
  const bodies = {
    pup: `<ellipse cx="100" cy="118" rx="56" ry="38" fill="${hue}"/>
      <circle cx="52" cy="92" r="30" fill="${hue}"/>
      <path d="M34 70 q-16 -22 -4 -34 q20 6 22 28" fill="${hue}"/>
      <path d="M66 66 q4 -26 20 -30 q8 18 -6 34" fill="${hue}"/>
      <ellipse cx="38" cy="104" rx="16" ry="11" fill="${dark}"/>
      <circle cx="46" cy="88" r="6" fill="${pale}"/><circle cx="46" cy="88" r="3" fill="#12262e"/>
      <path d="M150 104 q30 -18 34 -44 q14 26 -8 50" fill="${hue}"/>
      <rect x="66" y="142" width="14" height="26" rx="6" fill="${hue}"/>
      <rect x="118" y="142" width="14" height="26" rx="6" fill="${hue}"/>
      <circle cx="96" cy="106" r="7" fill="${pale}" opacity=".5"/><circle cx="124" cy="126" r="5" fill="${pale}" opacity=".5"/>`,
    crab: `<path d="M34 118 a66 48 0 0 1 132 0 l-10 22 H44 z" fill="${hue}"/>
      <path d="M52 96 a50 34 0 0 1 96 0" fill="none" stroke="${pale}" stroke-width="5" opacity=".55"/>
      <path d="M100 62 v66 M66 74 l12 54 M134 74 l-12 54" stroke="${dark}" stroke-width="4" fill="none"/>
      <circle cx="82" cy="58" r="10" fill="${hue}"/><circle cx="118" cy="58" r="10" fill="${hue}"/>
      <circle cx="82" cy="56" r="5" fill="${pale}"/><circle cx="118" cy="56" r="5" fill="${pale}"/>
      <path d="M30 128 q-28 4 -30 -24 q22 -8 34 12 M170 128 q28 4 30 -24 q-22 -8 -34 12" fill="${hue}"/>
      <path d="M44 148 l-22 18 M76 152 l-12 20 M124 152 l12 20 M156 148 l22 18" stroke="${hue}" stroke-width="9" stroke-linecap="round"/>`,
    eel: `<path d="M24 150 q44 -64 92 -58 q44 6 40 -34 q-3 -30 -34 -30" fill="none" stroke="${hue}" stroke-width="30" stroke-linecap="round"/>
      <circle cx="120" cy="28" r="17" fill="#ffe9a8"/>
      <circle cx="120" cy="28" r="26" fill="#ffe9a8" opacity=".25"/>
      <circle cx="52" cy="116" r="6" fill="${pale}"/><circle cx="52" cy="116" r="3" fill="#12262e"/>
      <path d="M30 136 q10 8 22 4" stroke="${dark}" stroke-width="4" fill="none"/>
      <path d="M84 96 q14 16 8 34 M116 84 q16 12 14 32" stroke="${pale}" stroke-width="5" fill="none" opacity=".6"/>`,
    hound: `<ellipse cx="104" cy="112" rx="58" ry="36" fill="${hue}"/>
      <circle cx="50" cy="88" r="28" fill="${hue}"/>
      <path d="M36 66 q-20 -6 -18 -28 q22 0 28 20 M64 62 q2 -24 18 -30 q10 16 -2 32" fill="${hue}"/>
      <path d="M28 96 q-14 8 -6 18 q14 4 24 -6" fill="${dark}"/>
      <circle cx="46" cy="84" r="6" fill="#ffe9a8"/><circle cx="46" cy="84" r="3" fill="#12262e"/>
      <path d="M70 84 q-8 30 4 52 M104 80 q-6 34 6 58 M138 86 q-4 28 6 48" stroke="${pale}" stroke-width="6" fill="none" opacity=".45"/>
      <rect x="68" y="138" width="14" height="30" rx="6" fill="${hue}"/>
      <rect x="124" y="138" width="14" height="30" rx="6" fill="${hue}"/>
      <path d="M158 98 q30 -26 24 -52 q20 20 4 54" fill="${hue}"/>`,
    moth: `<ellipse cx="58" cy="84" rx="46" ry="30" fill="${hue}" opacity=".85" transform="rotate(-28 58 84)"/>
      <ellipse cx="142" cy="84" rx="46" ry="30" fill="${hue}" opacity=".85" transform="rotate(28 142 84)"/>
      <ellipse cx="66" cy="132" rx="34" ry="20" fill="${hue}" opacity=".6" transform="rotate(24 66 132)"/>
      <ellipse cx="134" cy="132" rx="34" ry="20" fill="${hue}" opacity=".6" transform="rotate(-24 134 132)"/>
      <circle cx="52" cy="78" r="11" fill="${pale}" opacity=".8"/><circle cx="148" cy="78" r="11" fill="${pale}" opacity=".8"/>
      <ellipse cx="100" cy="108" rx="17" ry="44" fill="${dark}"/>
      <circle cx="100" cy="62" r="16" fill="${dark}"/>
      <circle cx="94" cy="60" r="4" fill="#ffe9a8"/><circle cx="106" cy="60" r="4" fill="#ffe9a8"/>
      <path d="M92 50 q-16 -22 -32 -24 M108 50 q16 -22 32 -24" stroke="${hue}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    urchin: `<circle cx="100" cy="106" r="46" fill="${hue}"/>
      ${Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        const x1 = 100 + Math.cos(a) * 42, y1 = 106 + Math.sin(a) * 42;
        const x2 = 100 + Math.cos(a) * 74, y2 = 106 + Math.sin(a) * 74;
        return `<line x1="${x1.toFixed(0)}" y1="${y1.toFixed(0)}" x2="${x2.toFixed(0)}" y2="${y2.toFixed(0)}" stroke="${hue}" stroke-width="7" stroke-linecap="round"/>`;
      }).join('')}
      <circle cx="84" cy="98" r="7" fill="${pale}"/><circle cx="116" cy="98" r="7" fill="${pale}"/>
      <circle cx="84" cy="98" r="3.5" fill="#12262e"/><circle cx="116" cy="98" r="3.5" fill="#12262e"/>
      <ellipse cx="100" cy="126" rx="12" ry="8" fill="${dark}"/>`,
    revenant: `<path d="M100 22 q34 10 32 52 l6 78 q-20 -12 -38 0 q-18 -12 -38 0 l6 -78 q-2 -42 32 -52" fill="${hue}" opacity=".92"/>
      <circle cx="100" cy="58" r="24" fill="${pale}"/>
      <circle cx="91" cy="56" r="5" fill="#12262e"/><circle cx="109" cy="56" r="5" fill="#12262e"/>
      <path d="M90 74 q10 6 20 0" stroke="#12262e" stroke-width="4" fill="none"/>
      <path d="M66 96 q-30 14 -34 44 M134 96 q30 14 34 44" stroke="${hue}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M78 118 q22 10 44 0" stroke="${pale}" stroke-width="5" fill="none" opacity=".6"/>`,
    jelly: `<path d="M36 104 a64 56 0 0 1 128 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 0" fill="${hue}" opacity=".9"/>
      <path d="M100 48 v52 M64 60 q10 22 6 44 M136 60 q-10 22 -6 44" stroke="${pale}" stroke-width="5" fill="none" opacity=".65"/>
      <circle cx="82" cy="88" r="6" fill="${pale}"/><circle cx="118" cy="88" r="6" fill="${pale}"/>
      <path d="M58 116 q-8 30 4 48 M84 118 q-6 34 4 54 M116 118 q6 34 -4 54 M142 116 q8 30 -4 48" stroke="${hue}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
    pruner: `<path d="M100 18 q36 12 34 56 l8 84 q-22 -14 -42 0 q-20 -14 -42 0 l8 -84 q-2 -44 34 -56" fill="${hue}"/>
      <circle cx="100" cy="56" r="25" fill="${pale}"/>
      <circle cx="91" cy="54" r="5" fill="#7a1f1a"/><circle cx="109" cy="54" r="5" fill="#7a1f1a"/>
      <path d="M88 74 h24" stroke="#7a1f1a" stroke-width="5"/>
      <path d="M64 92 q-36 10 -44 40 M136 92 q36 10 44 40" stroke="${hue}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M22 132 l34 -34 M22 98 l34 34" stroke="#d9e6e2" stroke-width="7" stroke-linecap="round"/>
      <circle cx="18" cy="140" r="9" fill="none" stroke="#d9e6e2" stroke-width="6"/>
      <path d="M74 116 q26 12 52 0" stroke="${dark}" stroke-width="6" fill="none"/>`,
    leviathan: `<path d="M16 108 q30 -52 92 -54 q58 -2 76 40 q-24 44 -84 46 q-56 2 -84 -32" fill="${hue}"/>
      <path d="M52 70 q14 34 6 66 M92 56 q16 40 8 84 M132 62 q14 34 6 72" stroke="${pale}" stroke-width="5" fill="none" opacity=".55"/>
      <circle cx="150" cy="92" r="8" fill="${pale}"/><circle cx="150" cy="92" r="4" fill="#12262e"/>
      <path d="M158 116 q14 6 24 -2" stroke="${dark}" stroke-width="5" fill="none"/>
      <path d="M20 104 q-18 -26 -6 -48 q24 14 26 40 M96 140 q10 24 34 28 q-22 12 -40 -8" fill="${hue}"/>`,
    warden: `<path d="M100 30 q44 14 42 66 l10 66 q-26 -16 -52 0 q-26 -16 -52 0 l10 -66 q-2 -52 42 -66" fill="${hue}"/>
      <path d="M100 6 q10 18 0 30 q-10 -12 0 -30 M66 18 q16 10 14 26 q-14 -6 -14 -26 M134 18 q-16 10 -14 26 q14 -6 14 -26" fill="#ffb3c2"/>
      <circle cx="100" cy="74" r="28" fill="${pale}"/>
      <circle cx="90" cy="72" r="5.5" fill="#5c1224"/><circle cx="110" cy="72" r="5.5" fill="#5c1224"/>
      <path d="M88 92 q12 8 24 0" stroke="#5c1224" stroke-width="5" fill="none"/>
      <circle cx="100" cy="128" r="17" fill="#ffd166"/>
      <circle cx="100" cy="128" r="27" fill="#ffd166" opacity=".3"/>
      <path d="M56 104 q-34 16 -38 48 M144 104 q34 16 38 48" stroke="${hue}" stroke-width="16" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg class="beast" viewBox="0 0 200 190" aria-hidden="true">${bodies[art] ?? bodies.pup}</svg>`;
}

export function enemyArt(kind, hue) {
  return beast(kind, hue);
}

export function gardenerArt() {
  return `<svg class="beast gardener" viewBox="0 0 200 190" aria-hidden="true">
    <path d="M100 34 q34 10 34 50 l8 78 q-21 -13 -42 0 q-21 -13 -42 0 l8 -78 q0 -40 34 -50" fill="#2e6f6a"/>
    <path d="M100 20 q26 4 28 30 q-14 -10 -28 -10 q-14 0 -28 10 q2 -26 28 -30" fill="#1d4a47"/>
    <circle cx="100" cy="62" r="21" fill="#e8c39a"/>
    <circle cx="93" cy="60" r="3.4" fill="#20302c"/><circle cx="107" cy="60" r="3.4" fill="#20302c"/>
    <path d="M92 74 q8 5 16 0" stroke="#20302c" stroke-width="3.5" fill="none"/>
    <path d="M70 96 q26 12 60 0 l4 18 q-34 12 -68 0 z" fill="#c96f4a"/>
    <path d="M64 100 q-30 12 -36 42 M136 100 q28 8 34 34" stroke="#2e6f6a" stroke-width="15" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="152" r="15" fill="#ffd166"/><circle cx="26" cy="152" r="24" fill="#ffd166" opacity=".28"/>
    <path d="M16 138 h20 M26 138 v-8" stroke="#8a6f4d" stroke-width="5"/>
    <path d="M170 134 l-26 -26 M170 108 l-26 26" stroke="#d9e6e2" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}
