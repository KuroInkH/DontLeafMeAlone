// Lulu renderer: returns an SVG string for a mood, personality and time of day.
// Leaves only, no face. Personality changes amplitude/speed of motion, never the pose's meaning.

const LP = {
  95: 'M0,0 C15,-29 15,-71 0,-95 C-15,-71 -15,-29 0,0Z',
  120: 'M0,0 C18,-36 18,-90 0,-120 C-18,-90 -18,-36 0,0Z',
  105: 'M0,0 C16,-32 16,-79 0,-105 C-16,-79 -16,-32 0,0Z'
};
const ORDER = [95, 95, 120, 105, 105, 120];
// Curled, crispy leaf (very dry): the tip folds over like a hook, edges look scorched
const curlPath = L => { const f = k => Math.round(k * L * 10) / 10;
  return `M0,0 C${f(.16)},${-f(.3)} ${f(.19)},${-f(.62)} ${f(.08)},${-f(.82)} C${f(.02)},${-f(.95)} ${-f(.15)},${-f(.99)} ${-f(.2)},${-f(.88)} C${-f(.13)},${-f(.86)} ${-f(.07)},${-f(.82)} ${-f(.06)},${-f(.75)} C${-f(.13)},${-f(.56)} ${-f(.12)},${-f(.26)} 0,0Z`; };
const LPC = { 95: curlPath(95), 120: curlPath(120), 105: curlPath(105) };
// one leaf: normal or curled (o.curl), with a scorched edge when curled
function leafEl(i, color, o = {}, extra = '') {
  const d = o.curl ? LPC[ORDER[i]] : LP[ORDER[i]];
  const edge = o.curl ? ` stroke="#8C6A35" stroke-width="2.2" stroke-linejoin="round"` : '';
  return `<path ${extra} d="${d}" fill="${color}"${edge}></path>`;
}
const SC = 0.95;
const pair = (a, b) => [a, b, b, a, a, b];
const GREEN = pair('#2F7D4F', '#3A8F5C');
const GRAYY = pair('#9A9A70', '#A9A77C');
const OLIVE = pair('#879668', '#95A374');
const PALE = pair('#5E9E70', '#6BAA7C');
const MIDG = pair('#4E8F62', '#5C9C6E');
const YEL = pair('#B9AE4E', '#C6BB5C');
const CRISP = pair('#A8955A', '#B9A766');   // very dry: straw-brown, crispy
const SIPPY = pair('#6FA07A', '#7DAC86');   // a bit thirsty: slightly pale green
const BASE = [-64, 64, -40, 42, -14, 18];

export const BG = { day: '#DCEBF2', cozy: '#F6E3CF', sleepy: '#E2DEF0', night: '#2C3550' };

const SPL = 'calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1"';
const sway = (a, dur) => a ? `<animateTransform attributeName="transform" type="rotate" values="${-a};${a};${-a}" dur="${dur}s" repeatCount="indefinite" ${SPL}></animateTransform>` : '';

function spathe(tx, ty, rot, { back = false, dim = false, anim = '', stem = '#3A8F5C' } = {}) {
  let body = `<path d="M0,0 C16,-8 20,-40 0,-62 C-20,-40 -16,-8 0,0Z" fill="${dim ? '#EEEEE6' : '#FFFFFF'}" stroke="#CFDCCF" stroke-width="1.5"></path>`;
  if (!back) body += '<rect x="-3" y="-38" width="6" height="24" rx="3" fill="#EFD98A"></rect>';
  return `<path d="M0,0 Q${Math.round(tx * 0.15)},${Math.round(ty * 0.6)} ${tx},${ty}" stroke="${stem}" stroke-width="3" fill="none" stroke-linecap="round"></path>` +
    `<g transform="translate(${tx},${ty}) rotate(${rot})"><g>${anim}${body}</g></g>`;
}
function tipOf(tx, ty, rot, d = 62) {
  const r = rot * Math.PI / 180; return [110 + tx + d * Math.sin(r), 196 + ty - d * Math.cos(r)];
}
function plant(rots, colors, sp, o = {}) {
  const leaves = rots.map((r, i) => leafEl(i, colors[i], o, `transform="rotate(${r}) scale(${SC})"`));
  const fa = o.flowerSway ? sway(o.flowerSway, 4) : '';
  return `<g transform="translate(110,196)"><g>${sway(o.sw || 0, o.dur || 6)}${leaves.slice(0, 4).join('')}` +
    spathe(sp[0], sp[1], sp[2], { back: o.back, dim: o.dim, anim: fa, stem: o.stem }) + leaves.slice(4).join('') + '</g></g>';
}
// very dry: little dry bits fall from the leaves now and then
function crumbs() {
  const c = (x, y, d) => `<path d="M${x},${y} l3,-2 l2,3 l-3,2z" fill="#8C6A35" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.8;1" dur="3.2s" begin="${d}s" repeatCount="indefinite"></animate>` +
    `<animateTransform attributeName="transform" type="translate" values="0,0;-4,46" dur="3.2s" begin="${d}s" repeatCount="indefinite"></animateTransform></path>`;
  return c(52, 150, 0) + c(168, 146, 1.4) + c(74, 132, 2.3);
}
// a bit thirsty: a small water drop in a thought bubble
function wish() {
  return `<g transform="translate(172,70)"><animate attributeName="opacity" values="0.55;1;0.55" dur="3s" repeatCount="indefinite"></animate>` +
    `<circle cx="-14" cy="18" r="3" fill="#FFFFFF" stroke="#C9D6CC"></circle><circle cx="-6" cy="8" r="5" fill="#FFFFFF" stroke="#C9D6CC"></circle>` +
    `<circle cx="10" cy="-8" r="15" fill="#FFFFFF" stroke="#C9D6CC"></circle>` +
    `<path d="M10,-18 C6,-11 4,-8 4,-5 a6,6 0 0 0 12,0 C16,-8 14,-11 10,-18Z" fill="#9DC8F7" stroke="#257de0" stroke-width="1"></path></g>`;
}
const MOUND = '<ellipse cx="110" cy="200" rx="62" ry="14" fill="#7A5A43"></ellipse>';

function note(x, y, delay, two) {
  let shape = `<path d="M${x},${y} l0,-15 q6,2 9,7" stroke="#24543A" stroke-width="2.6" fill="none" stroke-linecap="round"></path><ellipse cx="${x - 3.2}" cy="${y + 0.5}" rx="4" ry="3" fill="#24543A" transform="rotate(-20 ${x - 3.2} ${y + 0.5})"></ellipse>`;
  if (two) shape = `<path d="M${x},${y} l0,-14 l10,-3 l0,13" stroke="#24543A" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"></path><ellipse cx="${x - 3.2}" cy="${y + 0.5}" rx="4" ry="3" fill="#24543A" transform="rotate(-20 ${x - 3.2} ${y + 0.5})"></ellipse><ellipse cx="${x + 6.8}" cy="${y - 2.5}" rx="4" ry="3" fill="#24543A" transform="rotate(-20 ${x + 6.8} ${y - 2.5})"></ellipse>`;
  return `<g opacity="0"><g transform="translate(${x},${y}) scale(0.75) translate(${-x},${-y})">${shape}</g>` +
    `<animateTransform attributeName="transform" type="translate" values="0,0;16,-30;34,-70" dur="3.4s" begin="${delay}s" repeatCount="indefinite"></animateTransform>` +
    `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur="3.4s" begin="${delay}s" repeatCount="indefinite"></animate></g>`;
}
function scribblePath(cx, cy, ph) {
  const pts = [];
  for (let i = 0; i < 60; i++) {
    const t = i / 59 * 5 * Math.PI + ph, r = 9 + 5 * Math.sin(t * 1.7);
    pts.push([cx + r * Math.cos(t) * 1.4 + ((i * 3 + Math.floor(ph * 10)) % 5 - 2), cy + r * Math.sin(t) * 0.8]);
  }
  return 'M' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' L');
}
function scribble(cx, cy) {
  return [[0, 0, 0], [1.3, 3, -2]].map(([ph, dx, dy], k) => {
    const b = k * 1.6;
    return `<path d="${scribblePath(cx + dx, cy + dy, ph)}" pathLength="100" stroke="#3A3A3A" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100" opacity="0">` +
      `<animate attributeName="stroke-dashoffset" values="100;0;0" keyTimes="0;0.45;1" dur="3.2s" begin="${b}s" repeatCount="indefinite"></animate>` +
      `<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.95;1" dur="3.2s" begin="${b}s" repeatCount="indefinite"></animate></path>`;
  }).join('');
}
function drops(t) {
  return [0, 1.5].map(dl => `<circle r="2.5" fill="#6aabf1" opacity="0"><animateMotion dur="3.6s" begin="${dl}s" repeatCount="indefinite" path="M110,196 Q114,160 ${t[0].toFixed(0)},${t[1].toFixed(0)}"></animateMotion><animate attributeName="opacity" values="0;0.8;0" dur="3.6s" begin="${dl}s" repeatCount="indefinite"></animate></circle>`).join('');
}
const DREAM = '<circle cx="66" cy="96" r="4" fill="#FFFFFF" stroke="#C9D6CC"></circle><circle cx="56" cy="80" r="6" fill="#FFFFFF" stroke="#C9D6CC"></circle>' +
  '<ellipse cx="44" cy="44" rx="32" ry="26" fill="#FFFFFF" stroke="#C9D6CC" stroke-width="1.5"></ellipse>' +
  '<g transform="translate(44,64) scale(0.22)">' + BASE.map((r, i) => `<path transform="rotate(${r})" d="${LP[ORDER[i]]}" fill="${GREEN[i]}"></path>`).join('') + '</g>';
const PUDDLE = '<ellipse cx="110" cy="207" rx="102" ry="17" fill="#9DC8F7" opacity="0.8"><animate attributeName="rx" values="100;106;100" dur="3s" repeatCount="indefinite"></animate></ellipse><ellipse cx="70" cy="207" rx="10" ry="2" fill="#FFFFFF" opacity="0.6"></ellipse>';
const drip = (x, y) => `<path d="M${x},${y} C${x - 4},${y + 8} ${x - 4},${y + 12} ${x},${y + 14} C${x + 4},${y + 12} ${x + 4},${y + 8} ${x},${y}Z" fill="#257de0"><animateTransform attributeName="transform" type="translate" values="0,-4;0,22" dur="1.4s" repeatCount="indefinite"></animateTransform><animate attributeName="opacity" values="1;0" dur="1.4s" repeatCount="indefinite"></animate></path>`;
function bubbles([x, y]) {
  return [[-14, 0, 5.5], [10, 1, 4.5], [-3, 2, 5], [20, 2.8, 4]].map(([dx, dl, r]) => {
    const tx = x + dx * 1.6, ty = y - 34;
    return `<g opacity="0"><circle cx="${x + dx}" cy="${y}" r="${r}" fill="#FFFFFF" fill-opacity="0.35" stroke="#F6F7FB" stroke-width="0.8"></circle><circle cx="${(x + dx - r * 0.35).toFixed(1)}" cy="${(y - r * 0.35).toFixed(1)}" r="${(r * 0.22).toFixed(1)}" fill="#FFFFFF" fill-opacity="0.8"></circle>` +
      `<animateTransform attributeName="transform" type="translate" values="0,0;${Math.round(dx * 0.6)},-34" dur="2.8s" begin="${dl}s" repeatCount="indefinite"></animateTransform>` +
      `<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.15;0.8;0.81;1" dur="2.8s" begin="${dl}s" repeatCount="indefinite"></animate></g>` +
      `<g stroke="#F4F5FA" stroke-width="1.6" stroke-linecap="round" opacity="0"><path d="M${tx - r - 3},${ty} l-4,0 M${tx + r + 3},${ty} l4,0 M${tx},${ty - r - 3} l0,-4 M${tx - r},${ty - r} l-3,-3 M${tx + r},${ty - r} l3,-3"></path>` +
      `<animate attributeName="opacity" values="0;0;1;0" keyTimes="0;0.8;0.86;1" dur="2.8s" begin="${dl}s" repeatCount="indefinite"></animate></g>`;
  }).join('');
}
function zzz() {
  return [[152, 84, 0.5], [164, 68, 0.62], [178, 50, 0.75]].map(([x, y, k], i) => {
    const d = `M${x},${y} l${(12 * k).toFixed(1)},0 l${(-12 * k).toFixed(1)},${(12 * k).toFixed(1)} l${(12 * k).toFixed(1)},0`;
    return `<g opacity="0"><path d="${d}" stroke="#AEB9DD" stroke-width="${(8 * k).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"></path>` +
      `<path d="${d}" stroke="#EEF1FB" stroke-width="${(5 * k).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"></path>` +
      `<circle cx="${(x + 2 * k).toFixed(1)}" cy="${y - 0.5}" r="${(1.1 * k).toFixed(1)}" fill="#FFFFFF"></circle>` +
      `<animate attributeName="opacity" values="0;1;0" dur="3s" begin="${i * 0.8}s" repeatCount="indefinite"></animate></g>`;
  }).join('');
}
// sky decoration; in the tall home scene the sun/moon sit higher (dy < 0), up in the sky instead of beside the flower
function decor(period, dy = 0) { const d = skyBody(period); return dy ? `<g transform="translate(0,${dy})">${d}</g>` : d; }
function skyBody(period) {
  if (period === 'day') return '<circle cx="190" cy="30" r="13" fill="#F2C14E"></circle>';
  if (period === 'cozy') return '<circle cx="190" cy="40" r="13" fill="#E9965A"></circle>';
  if (period === 'sleepy') return '<circle cx="190" cy="30" r="10" fill="#FFFFFF" opacity="0.8"></circle>';
  return '<path d="M198,20 a13,13 0 1,0 6,20 a10,10 0 1,1 -6,-20Z" fill="#E8EAF6"></path>';
}

// personality: {eager:0..1, expressive:0..1}. Expressive -> bigger motion; eager -> faster.
function motion(p, sw, dur) {
  const amp = sw * (0.6 + 0.8 * (p ? p.expressive : 0.5));
  const d = dur * (1.3 - 0.6 * (p ? p.eager : 0.5));
  return [Math.round(amp * 10) / 10, Math.round(d * 10) / 10];
}

const SP = { th: [44, -44, 104], so: [42, -40, 116], sl: [14, -86, 24], re: [34, -72, 50] };

export function moodSVG(mood, period = 'day', personality = null, opts = {}) {
  const bg = BG[period] || BG.day;
  let under = '', over = '', body;
  const m = (sw, dur) => motion(personality, sw, dur);
  switch (mood) {
    case 'playful': { const [a, d] = m(3.5, 3); body = plant([-68, 68, -44, 46, -16, 20], GREEN, [12, -102, 16], { sw: a, dur: d }); over = note(146, 96, 0) + note(154, 100, 1.1, true) + note(150, 98, 2.3); break; }
    case 'thirsty': { body = plant([-108, 110, -92, 96, -74, 78], CRISP, SP.th, { stem: '#9A8A5A', curl: true, dim: true }); over = crumbs(); break; }
    case 'sippy': { const [a, d] = m(1.2, 7); body = plant([-80, 80, -58, 60, -36, 40], SIPPY, [16, -94, 26], { sw: a, dur: d }); over = wish(); break; }
    case 'grumpy': { const [a, d] = m(0.8, 5); body = plant([-84, 86, -62, 66, -42, 44], OLIVE, [-28, -78, -55], { sw: a, dur: d, back: true }); over = scribble(48, 76); break; }
    case 'tired': body = plant([-74, 74, -50, 52, -28, 30], PALE, [20, -90, 30], { flowerSway: m(5, 4)[0] }); break;
    case 'recovering': { const [a, d] = m(1, 6); body = plant([-88, 90, -66, 70, -44, 48], MIDG, SP.re, { sw: a, dur: d }); over = drops(tipOf(...SP.re, 10)) + DREAM; break; }
    case 'soggy': body = plant([-102, 104, -84, 88, -68, 72], YEL, SP.so); under = PUDDLE; over = drip(176, 170); break;
    case 'cozy': { const [a, d] = m(1.5, 8); body = plant([-42, 42, -26, 28, -8, 10], GREEN, [4, -100, 4], { sw: a, dur: d }); break; }
    case 'sleepy': { const [a, d] = m(1, 8); body = plant([-34, 34, -20, 22, -6, 8], PALE, SP.sl, { sw: a, dur: d, dim: true }); over = bubbles(tipOf(...SP.sl)); break; }
    case 'asleep': { const [a, d] = m(0.6, 9); body = plant([-20, 20, -12, 14, -4, 6], PALE, [10, -78, 40], { sw: a, dur: d, dim: true }); over = zzz(); break; }
    default: { const [a, d] = m(2, 6); body = plant(BASE, GREEN, [8, -102, 10], { sw: a, dur: d }); }
  }
  const extra = (opts.dream && mood !== 'recovering' ? (mood === 'grumpy' ? `<g transform="translate(220,0) scale(-1,1)">${DREAM}</g>` : DREAM) : '') + (opts.extra || '');
  const top = opts.tall ? 70 : 0; // tall: extra sky above the plant for the speech bubble
  return `<svg viewBox="0 ${-top} 220 ${225 + top}" preserveAspectRatio="xMidYMax meet" class="lulu-svg" role="img" aria-label="${opts.label || mood}" xmlns="http://www.w3.org/2000/svg">` +
    `<rect y="${-top}" width="220" height="${225 + top}" fill="${bg}"></rect>${opts.noDecor ? '' : decor(period, opts.tall ? SKY_DY : 0)}${under}${MOUND}${body}${over}${extra}</svg>`;
}

// Seed shown during calibration. glow 0..1 from photo brightness.
export function seedSVG(glow = 0.5, period = 'day') {
  const g = Math.max(0.15, Math.min(1, glow));
  return `<svg viewBox="0 0 220 225" class="lulu-svg" role="img" aria-label="seed" xmlns="http://www.w3.org/2000/svg"><rect width="220" height="225" fill="${BG[period] || BG.day}"></rect>` +
    `<circle cx="110" cy="150" r="${40 + 30 * g}" fill="#F7E7A8" opacity="${0.25 + 0.4 * g}"><animate attributeName="r" values="${40 + 30 * g};${46 + 30 * g};${40 + 30 * g}" dur="4s" repeatCount="indefinite"></animate></circle>` +
    `<ellipse cx="110" cy="200" rx="62" ry="14" fill="#7A5A43"></ellipse>` +
    `<g class="seed"><ellipse cx="110" cy="168" rx="20" ry="26" fill="#8A5A34"></ellipse><path d="M110,146 C104,160 104,176 110,192" stroke="#6E4527" stroke-width="2" fill="none"></path></g></svg>`;
}

// Personality "star" chart with 4 poles.
export function radarSVG(p, labels) {
  const v = [p.eager, p.expressive, 1 - p.eager, 1 - p.expressive];
  const cx = 110, cy = 100, R = 70;
  const ang = [-90, 0, 90, 180].map(a => a * Math.PI / 180);
  const pt = (i, r) => [cx + Math.cos(ang[i]) * r, cy + Math.sin(ang[i]) * r];
  const grid = [0.33, 0.66, 1].map(f => `<polygon points="${ang.map((_, i) => pt(i, R * f).join(',')).join(' ')}" fill="none" stroke="#D6DED6"></polygon>`).join('');
  const shape = v.map((x, i) => pt(i, R * (0.15 + 0.85 * x)).map(n => n.toFixed(1)).join(',')).join(' ');
  const lab = labels.map((l, i) => { const [x, y] = pt(i, R + 18); return `<text x="${x.toFixed(0)}" y="${(y + 4).toFixed(0)}" text-anchor="middle" font-size="12" font-weight="700" fill="#1F2A24">${l}</text>`; }).join('');
  return `<svg viewBox="-34 0 288 200" class="radar" role="img" aria-label="personality chart">${grid}<polygon points="${shape}" fill="#3A8F5C" fill-opacity="0.35" stroke="#2F7D4F" stroke-width="2"></polygon>${lab}</svg>`;
}

// Hatching: a crooked sprout grows from the seed, then the plant fades in.
export function hatchSVG(personality) {
  const [a, d] = motion(personality, 3.5, 3);
  const pl = plant([-68, 68, -44, 46, -16, 20], GREEN, [12, -102, 16], { sw: a, dur: d });
  return `<svg viewBox="0 0 220 225" class="lulu-svg" role="img" aria-label="sprouting" xmlns="http://www.w3.org/2000/svg"><rect width="220" height="225" fill="${BG.day}"></rect>${decor('day')}${MOUND}` +
    `<g><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.7;1" dur="3.2s" fill="freeze"></animate>` +
    `<ellipse cx="110" cy="176" rx="17" ry="20" fill="#8A5A34"></ellipse><path d="M110,158 C105,168 105,180 110,192" stroke="#6E4527" stroke-width="2" fill="none"></path>` +
    `<path d="M110,160 C100,142 124,130 107,113 C96,101 121,92 112,76" pathLength="100" stroke="#3A8F5C" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100"><animate attributeName="stroke-dashoffset" values="100;0" begin="0.3s" dur="1.6s" fill="freeze"></animate></path>` +
    `<path d="M112,78 C102,70 98,62 104,58 C110,62 113,70 112,78Z" fill="#3A8F5C" opacity="0"><animate attributeName="opacity" values="0;1" begin="1.7s" dur="0.4s" fill="freeze"></animate></path></g>` +
    `<g opacity="0"><animate attributeName="opacity" values="0;1" begin="2.3s" dur="0.9s" fill="freeze"></animate>` +
    `${pl}</g></svg>`;
}

// ---------- one-shot reactions to care (accept: hop + hearts; refuse: shrink, tuck flower, shake no, reopen slowly)
const POSE = {
  content: [BASE, GREEN, [8, -102, 10]], playful: [[-68, 68, -44, 46, -16, 20], GREEN, [12, -102, 16]],
  thirsty: [[-108, 110, -92, 96, -74, 78], CRISP, SP.th, { stem: '#9A8A5A', curl: true, dim: true }], sippy: [[-80, 80, -58, 60, -36, 40], SIPPY, [16, -94, 26]], grumpy: [[-84, 86, -62, 66, -42, 44], OLIVE, [-28, -78, -55], { back: true }],
  tired: [[-74, 74, -50, 52, -28, 30], PALE, [20, -90, 30]], recovering: [[-88, 90, -66, 70, -44, 48], MIDG, SP.re],
  soggy: [[-102, 104, -84, 88, -68, 72], YEL, SP.so], cozy: [[-42, 42, -26, 28, -8, 10], GREEN, [4, -100, 4]],
  sleepy: [[-34, 34, -20, 22, -6, 8], PALE, SP.sl, { dim: true }], asleep: [[-20, 20, -12, 14, -4, 6], PALE, [10, -78, 40], { dim: true }]
};
export const REACTION_MS = 6200;
const RD = REACTION_MS / 1000;
// refuse timeline: close fast (to 0.10), stay a ball with the anger mark (to 0.48), reopen slowly (to 0.92)
const KT = '0;0.04;0.10;0.48;0.92;1', KS = 'calcMode="spline" keySplines="0 0 1 1;0.3 0 0.2 1;0 0 1 1;0.45 0 0.25 1;0 0 1 1"';
function body(sp, o) {
  let b = `<path d="M0,0 C16,-8 20,-40 0,-62 C-20,-40 -16,-8 0,0Z" fill="${o.dim ? '#EEEEE6' : '#FFFFFF'}" stroke="#CFDCCF" stroke-width="1.5"></path>`;
  if (!o.back) b += '<rect x="-3" y="-38" width="6" height="24" rx="3" fill="#EFD98A"></rect>';
  return `<path d="M0,0 Q${Math.round(sp[0] * 0.15)},${Math.round(sp[1] * 0.6)} ${sp[0]},${sp[1]}" stroke="${o.stem || '#3A8F5C'}" stroke-width="3" fill="none" stroke-linecap="round"></path><g transform="translate(${sp[0]},${sp[1]}) rotate(${sp[2]})">${b}</g>`;
}
// the plant curled up into a round ball ("O"), flower hidden inside
function ball(colors) {
  const a = colors[0], b = colors[1];
  return `<circle cx="0" cy="-30" r="30" fill="${b}"></circle>` +
    `<path d="M0,0 C-30,-6 -36,-44 -8,-60 C-20,-40 -18,-14 0,0Z" fill="${a}"></path>` +
    `<path d="M0,0 C30,-6 36,-44 8,-60 C20,-40 18,-14 0,0Z" fill="${a}"></path>` +
    `<path d="M0,0 C-12,-14 -12,-44 0,-60 C12,-44 12,-14 0,0Z" fill="${b}"></path>` +
    `<path d="M0,-4 C-2,-22 -2,-40 0,-56" stroke="${a}" stroke-width="1.5" fill="none"></path>`;
}
function angerMark(x, y) {
  const d = 'M-7,-2.5 Q-2.5,-2.5 -2.5,-7 M2.5,-7 Q2.5,-2.5 7,-2.5 M7,2.5 Q2.5,2.5 2.5,7 M-2.5,7 Q-2.5,2.5 -7,2.5';
  return `<g opacity="0" transform="translate(${x},${y})"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.09;0.12;0.44;0.5;1" dur="${RD}s" fill="freeze"></animate>` +
    `<g><animateTransform attributeName="transform" type="scale" values="1;1;1.6;1.2;1.5;1.2;1.5;1.2" keyTimes="0;0.1;0.14;0.2;0.27;0.34;0.41;1" dur="${RD}s" fill="freeze"></animateTransform>` +
    `<path d="${d}" stroke="#D93A2B" stroke-width="2.6" fill="none" stroke-linecap="round"></path></g></g>`;
}
function refusePlant(rots, colors, sp, o = {}) {
  // leaves huddle tightly together (no gaps), the flower tucks inside, the whole plant shakes "no", then reopens slowly
  const L = rots.map((r, i) => { const rc = Math.round(r * 0.04 * 10) / 10;
    return `<g transform="rotate(${r})"><animateTransform attributeName="transform" type="rotate" values="${r};${r};${rc};${rc};${r};${r}" keyTimes="${KT}" dur="${RD}s" fill="freeze" ${KS}></animateTransform>${leafEl(i, colors[i], o, `transform="scale(${SC})"`)}</g>`; });
  const tuck = `<g><animateTransform attributeName="transform" type="scale" values="1;1;0.3;0.3;1;1" keyTimes="${KT}" dur="${RD}s" fill="freeze" ${KS}></animateTransform><animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="${KT}" dur="${RD}s" fill="freeze"></animate>${body(sp, o)}</g>`;
  const shrink = `<animateTransform attributeName="transform" type="scale" values="1 1;1 1;1.55 0.86;1.55 0.86;1 1;1 1" keyTimes="${KT}" dur="${RD}s" fill="freeze" ${KS}></animateTransform>`;
  const shake = `<animateTransform attributeName="transform" type="rotate" values="0;0;0;-10;9;-8;6;-4;0;0" keyTimes="0;0.12;0.15;0.2;0.25;0.3;0.35;0.4;0.45;1" dur="${RD}s" fill="freeze"></animateTransform>`;
  return `<g transform="translate(110,196)"><g>${shake}<g>${shrink}${tuck}${L.join('')}</g></g></g>${angerMark(154, 112)}`;
}
function heart(x, y, delay, s = 1) {
  return `<g opacity="0"><path transform="translate(${x},${y}) scale(${s})" d="M0,4 C-6,-2 -10,2 -10,6 C-10,11 -4,14 0,18 C4,14 10,11 10,6 C10,2 6,-2 0,4Z" fill="#E86A7E"></path>` +
    `<animateTransform attributeName="transform" type="translate" values="0,0;0,0;${Math.round(-6 + delay * 4)},-50" keyTimes="0;0.1;1" dur="${RD - 1}s" begin="${delay}s" fill="freeze"></animateTransform>` +
    `<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.1;0.25;0.7;1" dur="${RD - 1}s" begin="${delay}s" fill="freeze"></animate></g>`;
}
function acceptPlant(rots, colors, sp, o = {}) {
  const leaves = rots.map((r, i) => leafEl(i, colors[i], o, `transform="rotate(${r}) scale(${SC})"`));
  const hop = `<animateTransform attributeName="transform" type="scale" values="1 1;1.03 0.94;0.98 1.06;1 1;1 1" keyTimes="0;0.06;0.14;0.22;1" dur="${RD}s" fill="freeze"></animateTransform>`;
  return `<g transform="translate(110,196)"><g>${hop}${leaves.slice(0, 4).join('')}${body(sp, o)}${leaves.slice(4).join('')}</g></g>`;
}
// touched (real touch sensor): a ticklish giggle — quick little wiggles, leaves spread a bit, sparkles pop around her
function tickledPlant(rots, colors, sp, o = {}) {
  const L = rots.map((r, i) => { const rw = Math.round(r * 1.12 * 10) / 10;
    return `<g transform="rotate(${r})"><animateTransform attributeName="transform" type="rotate" values="${r};${rw};${r};${rw};${r};${r}" keyTimes="0;0.08;0.16;0.24;0.34;1" dur="${RD}s" fill="freeze"></animateTransform>${leafEl(i, colors[i], o, `transform="scale(${SC})"`)}</g>`; });
  const giggle = `<animateTransform attributeName="transform" type="rotate" values="0;-4;4;-4;3;-3;2;-1;0;0" keyTimes="0;0.04;0.08;0.12;0.16;0.2;0.24;0.28;0.32;1" dur="${RD}s" fill="freeze"></animateTransform>`;
  return `<g transform="translate(110,196)"><g>${giggle}${L.slice(0, 4).join('')}${body(sp, o)}${L.slice(4).join('')}</g></g>`;
}
function sparkle(x, y, delay, s = 1) {
  return `<g opacity="0" transform="translate(${x},${y}) scale(${s})"><path d="M0,-9 C1,-2 2,-1 9,0 C2,1 1,2 0,9 C-1,2 -2,1 -9,0 C-2,-1 -1,-2 0,-9Z" fill="#F2C94C" stroke="#1F2A24" stroke-width="1.2"></path>` +
    `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.6;1" dur="1.6s" begin="${delay}s" fill="freeze"></animate>` +
    `<animateTransform attributeName="transform" type="scale" additive="sum" values="0.3;1.1;0.9" dur="1.6s" begin="${delay}s" fill="freeze"></animateTransform></g>`;
}
function staticPlant(rots, colors, sp, o = {}) {
  const leaves = rots.map((r, i) => leafEl(i, colors[i], o, `transform="rotate(${r}) scale(${SC})"`));
  return `<g transform="translate(110,196)">${leaves.slice(0, 4).join('')}${body(sp, o)}${leaves.slice(4).join('')}</g>`;
}
// too dark: a light bulb blinks above her, demanding light
function bulb() {
  return `<g transform="translate(54,40)"><animate attributeName="opacity" values="0;1;0.25;1;0.25;1;1;0" keyTimes="0;0.06;0.16;0.26;0.36;0.46;0.85;1" dur="${RD}s" fill="freeze"></animate>` +
    `<g stroke="#F2B705" stroke-width="2.4" stroke-linecap="round"><path d="M-22,-6 l-7,-3 M22,-6 l7,-3 M0,-28 l0,-8 M-16,-22 l-5,-6 M16,-22 l5,-6"></path></g>` +
    `<path d="M0,-24 C-13,-24 -18,-12 -14,-3 C-11,3 -8,6 -7,12 L7,12 C8,6 11,3 14,-3 C18,-12 13,-24 0,-24Z" fill="#FFE27A" stroke="#1F2A24" stroke-width="2"></path>` +
    `<rect x="-7" y="12" width="14" height="8" rx="2" fill="#B9C1C9" stroke="#1F2A24" stroke-width="2"></rect><path d="M-4,-2 C-3,4 3,4 4,-2" stroke="#E0A000" stroke-width="1.8" fill="none"></path></g>`;
}
// too much sun: harmful red rays snake from the sun into her, and she sweats
const SKY_DY = -78;
function sunny(dy = 0) {
  const drop = (x, y, d) => `<path d="M${x},${y} C${x - 3},${y + 6} ${x - 3},${y + 9} ${x},${y + 10} C${x + 3},${y + 9} ${x + 3},${y + 6} ${x},${y}Z" fill="#9DC8F7" stroke="#257de0" stroke-width="1" opacity="0">` +
    `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.7;1" dur="1.6s" begin="${d}s" repeatCount="3"></animate>` +
    `<animateTransform attributeName="transform" type="translate" values="0,0;0,14" dur="1.6s" begin="${d}s" repeatCount="3"></animateTransform></path>`;
  // each ray: three short dashes that travel slowly along a wavy path and stop short of the plant
  const ray = (d, delay) => `<path d="${d}" pathLength="100" stroke="#E0453A" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="9 7 9 7 9 159" stroke-dashoffset="60" opacity="0">` +
    `<animate attributeName="stroke-dashoffset" values="60;-100" dur="2.4s" begin="${delay}s" repeatCount="indefinite"></animate>` +
    `<animate attributeName="opacity" values="0;0.95;0.95;0" keyTimes="0;0.1;0.85;1" dur="${RD - delay}s" begin="${delay}s" fill="freeze"></animate></path>`;
  const glow = `<ellipse cx="110" cy="138" rx="98" ry="76" fill="#F2553F" opacity="0"><animate attributeName="opacity" values="0;0.32;0.2;0.32;0.2;0" keyTimes="0;0.15;0.35;0.55;0.8;1" dur="${RD}s" fill="freeze"></animate></ellipse>`;
  const sunPulse = `<circle cx="190" cy="30" r="16" fill="#F58A3C" opacity="0"><animate attributeName="opacity" values="0;0.8;0.4;0.8;0.4;0" keyTimes="0;0.1;0.3;0.5;0.8;1" dur="${RD}s" fill="freeze"></animate><animate attributeName="r" values="14;20;14" dur="0.9s" repeatCount="indefinite"></animate></circle>`;
  return `<g transform="translate(0,${dy})">` + sunPulse +
    ray('M184,42 C172,56 184,66 168,78 C156,88 166,96 152,104', 0) +
    ray('M176,32 C158,38 164,52 146,56 C132,60 136,74 122,80', 0.6) +
    ray('M194,48 C198,66 182,74 188,92 C192,104 180,110 176,120', 1.2) + '</g>' + glow +
    drop(84, 118, 0.4) + drop(136, 110, 0.9) + drop(104, 100, 1.3);
}
// too dark: the scene dims dramatically
function darken(top) {
  return `<rect y="${-top}" width="220" height="${225 + top}" fill="#0E1526" opacity="0"><animate attributeName="opacity" values="0;0.62;0.62;0" keyTimes="0;0.12;0.85;1" dur="${RD}s" fill="freeze"></animate></rect>`;
}
export function reactionSVG(kind, mood, period = 'day', opts = {}) {
  const [rots, colors, sp, o = {}] = POSE[mood] || POSE.content;
  const top = opts.tall ? 70 : 0, bg = BG[period] || BG.day;
  const plantG = kind === 'refuse' ? refusePlant(rots, colors, sp, o) : (kind === 'accept' || kind === 'nod') ? acceptPlant(rots, colors, sp, o) : kind === 'touch' ? tickledPlant(rots, colors, sp, o) : staticPlant(rots, colors, sp, o);
  const fx = kind === 'touch' ? sparkle(62, 120, 0.1, 0.9) + sparkle(160, 106, 0.4) + sparkle(84, 78, 0.8, 0.7) + sparkle(140, 150, 1.1, 0.75) : kind === 'accept' ? heart(92, 112, 0.2) + heart(126, 104, 0.5, 0.8) + heart(110, 90, 0.8, 0.65) : kind === 'dim' ? bulb() : kind === 'bright' ? sunny(opts.tall ? SKY_DY : 0) : '';
  return `<svg viewBox="0 ${-top} 220 ${225 + top}" preserveAspectRatio="xMidYMax meet" class="lulu-svg" role="img" aria-label="${kind}" xmlns="http://www.w3.org/2000/svg">` +
    `<rect y="${-top}" width="220" height="${225 + top}" fill="${bg}"></rect>${decor(period, opts.tall ? SKY_DY : 0)}${mood === 'soggy' ? PUDDLE : ''}${MOUND}${plantG}${kind === 'dim' ? darken(top) : ''}${fx}</svg>`;
}
