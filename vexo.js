/* The page of Vexo Client. (c) 2026 Vexo, all rights reserved. */
'use strict';
{
const REPO = 'Maklejol/Vexo-Client', FILE = 'Vexo-Client-Setup.exe', ZIP = 'Vexo-Client.zip';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const make = (tag, text, name) => { const e = document.createElement(tag); if (text) e.textContent = text; if (name) e.className = name; return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const day = new Date(), winter = day.getMonth() === 11 || day.getMonth() === 0 && day.getDate() <= 6; // the same days as in the launcher
const { sin, cos, PI, floor, max, min, abs, imul, hypot, round, ceil } = Math;
const hash = (x, y = 0, s = 0) => { let h = imul(x, 374761393) + imul(y, 668265263) + imul(s, 974634777) | 0; h = imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) & 0xFFFF) / 65536; };
const frac = v => v - floor(v);

/* ---------- language ---------- */
const stored = (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
let lang = stored === 'pl' || stored === 'en' ? stored : /^pl\b/i.test(navigator.language) ? 'pl' : 'en';
const say = (en, pl) => lang === 'pl' ? pl : en, two = text => { const [en, pl = en] = text.split('|'); return say(en, pl); };
const date = d => new Date(d).toLocaleDateString(say('en-GB', 'pl'), { day: 'numeric', month: 'long', year: 'numeric' });
for (const e of $$('[data-pl]')) e.dataset.en = e.textContent;
for (const e of $$('[data-src-pl]')) e.dataset.srcEn = e.getAttribute('src');
for (const e of $$('[data-aria-pl]')) e.dataset.ariaEn = e.getAttribute('aria-label');
if (winter) $('#start').dataset.place = 'Snowy plains|Śnieżne równiny';
function speak(to) {
  lang = to;
  document.documentElement.lang = lang;
  for (const e of $$('[data-pl]')) e.textContent = e.dataset[lang];
  for (const e of $$('[data-src-pl]')) e.src = say(e.dataset.srcEn, e.dataset.srcPl);
  for (const e of $$('[data-aria-pl]')) e.setAttribute('aria-label', say(e.dataset.ariaEn, e.dataset.ariaPl));
  for (const b of $$('.lang button')) b.setAttribute('aria-pressed', b.dataset.lang === lang);
  $('#find').placeholder = say('Type to search', 'Pisz, aby szukać');
  $('#find').setAttribute('aria-label', say('Search modules', 'Szukaj modułów'));
  $('#shut').setAttribute('aria-label', say('Close', 'Zamknij'));
  nameCards(); filter(); nameWear(); showReleases(); drawHud(true);
}
for (const b of $$('.lang button')) b.onclick = () => { speak(b.dataset.lang); try { localStorage.setItem('lang', lang); } catch {} };

/* ---------- icons ---------- */
document.documentElement.style.setProperty('--icons', `url(${PICTURES.icons})`);
const icon = (e, i) => { e.dataset.i = i; e.style.setProperty('--x', i % 8); e.style.setProperty('--y', floor(i / 8)); return e; };
for (const e of $$('[data-i]')) icon(e, +e.dataset.i);

/* ---------- the menu of the game ---------- */
const CATS = [['ALL', 'All', 'Wszystkie', 30], ['HERE', 'Work here', 'Działają tutaj', 64], ['HUD', 'HUD', 'HUD', 31], ['INFO', 'World & info', 'Świat i info', 56], ['PVP', 'PvP', 'PvP', 14], ['ITEMS', 'Items', 'Przedmioty', 57], ['VISUAL', 'Visuals', 'Visuale', 42],
  ['CHAT', 'Chat', 'Czat', 40], ['GAME', 'Game & FPS', 'Gra i FPS', 22], ['COMFORT', 'Comfort', 'Wygoda', 95], ['MEDIA', 'Music & voice', 'Muzyka i głos', 39], ['COSMETIC', 'Cosmetics', 'Kosmetyki', 52]];
/** What these modules do on this page, said after they are turned on. */
const HERE = {
  fps: 'The frames of this page are counted in the corner.|W rogu liczą się klatki tej strony.', coords: 'Y tells how deep you have scrolled.|Y mówi, jak głęboko już zjechałeś.', biome: 'Every part of the page has a biome of its own.|Każda część strony ma własny biom.',
  keystrokes: 'Press W, A, S, D, Space or a mouse button.|Naciśnij W, A, S, D, spację albo przycisk myszy.', cps: 'Click fast and watch the corner.|Klikaj szybko i patrz w róg.', zoom: 'Hold C to zoom in, as in the game.|Przytrzymaj C, aby przybliżyć, tak jak w grze.',
  time: 'It is night above the ground.|Nad ziemią jest noc.', fullbright: 'The caves are lit now.|W jaskiniach zrobiło się jasno.', crosshair: 'The mouse has a crosshair now.|Myszka ma teraz celownik.', snowfall: 'Snow falls on the page.|Na stronie pada śnieg.', petals: 'Cherry petals fall on the page.|Na stronie spadają płatki wiśni.',
  fireflies: 'Fireflies are out.|Pojawiły się świetliki.', clock: 'The time is in the corner.|W rogu jest godzina.', date: 'The date is in the corner.|W rogu jest data.', session: 'This counts your time on the page.|Liczy Twój czas na stronie.',
};
const on = new Set(['fps', 'coords', 'biome', 'keystrokes', 'zoom', 'sprint', 'freelook', ...(winter ? ['snowfall'] : [])]);
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
let cat = 'ALL', byHand = new Set();
const cards = [...MODS].sort((a, b) => (b[0] in HERE) - (a[0] in HERE)).map(m => {
  const b = make('button', '', 'card'), text = make('span');
  text.append(make('b'), make('small'));
  if (m[0] in HERE) text.append(make('em'));
  b.append(icon(make('i'), m[2]), text, make('s'));
  b.onclick = () => flip(m[0]);
  b.setAttribute('aria-pressed', on.has(m[0]));
  return { id: m[0], cat: m[1], m, b };
});
$('#cards').append(...cards.map(c => c.b), make('p'));
$('#cards').lastChild.id = 'none';
$('#cats').append(...CATS.map(([id]) => {
  const b = make('button');
  b.append(make('b'), make('span', id === 'ALL' ? cards.length : id === 'HERE' ? Object.keys(HERE).length : cards.filter(c => c.cat === id).length));
  b.onclick = () => { cat = id; $('#cards').scrollTop = 0; filter(); };
  return b;
}));
function nameCards() {
  for (const { m, b } of cards) {
    $('b', b).textContent = say(m[4], m[3]);
    $('small', b).textContent = say(m[6], m[5]);
    if (m[0] in HERE) $('em', b).textContent = say('works here', 'działa tutaj');
  }
  $$('#cats button').forEach((b, i) => { b.firstChild.textContent = say(CATS[i][1], CATS[i][2]); });
  $('#none').textContent = say('There is no such module.', 'Nie ma takiego modułu.');
  $('#said').textContent = say('Click a module to turn it on or off.', 'Kliknij moduł, aby go włączyć albo wyłączyć.');
}
function filter() {
  const words = plain($('#find').value).split(/\s+/).filter(Boolean);
  let any = false;
  for (const c of cards) {
    const text = plain(c.m.slice(3).join(' ')), show = words.length ? words.every(w => text.includes(w)) : cat === 'ALL' || c.cat === cat || cat === 'HERE' && c.id in HERE;
    c.b.hidden = !show;
    any ||= show;
  }
  $('#none').hidden = any;
  $$('#cats button').forEach((b, i) => b.setAttribute('aria-pressed', !words.length && CATS[i][0] === cat));
}
$('#find').oninput = filter;
function flip(id) {
  const c = cards.find(c => c.id === id), yes = !on.has(id), name = say(c.m[4], c.m[3]);
  yes ? on.add(id) : on.delete(id);
  byHand.add(id);
  c.b.setAttribute('aria-pressed', yes);
  $('#said').textContent = !yes ? say(`${name}: off.`, `${name}: wyłączone.`) : id in HERE ? `${name}: ${two(HERE[id])}` : say(`${name}: this one works in the game.`, `${name}: ten moduł działa w grze.`);
  if (yes && id === 'keystrokes') glimpse($('#keys'));
  if (['fps', 'coords', 'biome', 'cps', 'clock', 'date', 'session'].includes(id)) glimpse($('#hud'));
  effects(id);
}
/** Shows for a moment what is put away on small screens. */
function glimpse(e, ms = 3000) { e.classList.add('now'); clearTimeout(e.timer); e.timer = setTimeout(() => e.classList.remove('now'), ms); }
function effects(id) {
  document.body.classList.toggle('night', on.has('time'));
  document.body.classList.toggle('cross', on.has('crosshair'));
  $('#keys').hidden = !on.has('keystrokes');
  drawHud(true);
  if (!id || id === 'fullbright' || id === 'time') dig();
}
const over = $('#over'), menu = $('#menu'), spot = $('.spot');
function openMenu() {
  if (over.open) return over.close();
  over.append(menu);
  $('#shut').hidden = false;
  over.showModal();
  if (matchMedia('(hover: hover)').matches) $('#find').focus();
}
over.onclose = () => { spot.append(menu); $('#shut').hidden = true; };
over.onclick = e => { if (e.target === over) over.close(); };
$('#shut').onclick = () => over.close();
$('#open').onclick = $('#all').onclick = openMenu;

/* ---------- keys, as in the game ---------- */
let mouse = { x: innerWidth * .4, y: innerHeight * .4 }, clicks = [], alone = false; // Right Shift by itself, not for a capital letter
const press = (key, yes) => { const e = $(`#keys [data-key="${key}"]`); e?.classList.toggle('down', yes); if (e && yes && key.length) glimpse($('#keys')); };
function zoom(yes) {
  const w = $('#world');
  if (yes && !w.classList.contains('near')) w.style.transformOrigin = `${mouse.x}px ${scrollY + mouse.y}px`;
  w.classList.toggle('near', yes);
}
addEventListener('keydown', e => {
  if (!e.repeat) alone = e.code === 'ShiftRight';
  if (e.target.matches?.('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  press(e.code, true);
  if (e.repeat) return;
  if (e.code === 'KeyC' && on.has('zoom') && !over.open) zoom(true);
  if (/^Digit[1-7]$/.test(e.code) && !over.open) $$('#hotbar a')[e.code.slice(5) - 1].click();
});
addEventListener('keyup', e => {
  press(e.code, false);
  if (e.code === 'KeyC') zoom(false);
  if (e.code === 'ShiftRight' && alone) { alone = false; openMenu(); }
});
addEventListener('blur', () => { zoom(false); for (const k of $$('#keys .down')) k.classList.remove('down'); });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') press(e.button, true); clicks.push(performance.now()); });
addEventListener('pointerup', e => press(e.button, false));
addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; });

/* ---------- where on the page we are ---------- */
const places = $$('[data-place]'), slots = $$('#hotbar a');
let here = places[0], depth = 64, heldTimer = 0;
function look() {
  const mid = scrollY + innerHeight / 2, ground = $('main').offsetTop, deep = max(0, mid - ground) / max(1, $('main').offsetHeight - innerHeight / 2);
  depth = mid < ground ? 64 + round((ground - mid) / 48) : 64 - round(deep * 124);
  document.body.classList.toggle('deep', scrollY > ground * .55);
  const top = places.filter(p => p.getBoundingClientRect().top <= innerHeight / 2), at = top[top.length - 1] || places[0];
  if (at !== here || !$('#hotbar [aria-current]')) {
    const first = !$('#hotbar [aria-current]');
    here = at;
    for (const a of slots) a.toggleAttribute('aria-current', a.hash === '#' + at.id);
    const a = slots.find(a => a.hash === '#' + at.id);
    if (a && !first) { // the name of what is in the hand, for a moment
      $('#held').textContent = a.getAttribute('aria-label');
      $('#held').classList.add('on');
      clearTimeout(heldTimer);
      heldTimer = setTimeout(() => $('#held').classList.remove('on'), 1500);
    }
  }
}
addEventListener('scroll', () => { look(); if (innerWidth > 900) glimpse($('#hud'), 1200); }, { passive: true });

/* ---------- the HUD ---------- */
let fps = 60, shown = '';
const began = Date.now();
function drawHud(again) {
  const now = new Date(), clock = o => now.toLocaleTimeString(say('en-GB', 'pl'), o), s = floor((Date.now() - began) / 1000);
  clicks = clicks.filter(t => performance.now() - t < 1000);
  const all = [['fps', 'FPS', fps], ['coords', 'XYZ', `${round((mouse.x - innerWidth / 2) / 48)} / ${depth} / ${round((mouse.y - innerHeight / 2) / 48)}`], ['biome', say('Biome', 'Biom'), two(here.dataset.place)],
    ['cps', 'CPS', clicks.length], ['clock', say('Time', 'Godzina'), clock({ hour: '2-digit', minute: '2-digit' })], ['date', say('Date', 'Data'), now.toLocaleDateString(say('en-GB', 'pl'), { day: 'numeric', month: 'long' })],
    ['session', say('Here for', 'Tutaj'), `${floor(s / 60)}:${String(s % 60).padStart(2, '0')}`]].filter(w => on.has(w[0]));
  const text = JSON.stringify(all);
  if (text === shown && !again) return;
  shown = text;
  $('#hud').replaceChildren(...all.map(([, name, value]) => { const d = make('div', name); d.append(make('b', String(value))); return d; }));
}

/* ---------- blocks: every picture is painted here ---------- */
const TILES = {};
function tile(name, paint) {
  const c = TILES[name] = Object.assign(document.createElement('canvas'), { width: 16, height: 16 }), g = c.getContext('2d');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const p = paint(x, y); if (p) { g.fillStyle = p; g.fillRect(x, y, 1, 1); } }
}
const pick = (cols, v) => cols[max(0, min(cols.length - 1, floor(v * cols.length)))];
/** Grains that like to lie next to a similar one. */
const grain = (x, y, s) => .5 * hash(x >> 1, y >> 1, s) + .5 * hash(x, y, s + 1);
const smear = (x, y, s) => .65 * hash(x + floor(hash(y, 0, s) * 9) >> 2, y, s) + .35 * hash(x, y, s + 2);
const DIRT = ['#5b3f2f', '#6a4a37', '#775541', '#87634b', '#97725a'], STONE = ['#666973', '#737680', '#7f828c', '#8b8e98', '#989ba4'], DEEP = ['#2b2c36', '#353641', '#40414d', '#4b4c59', '#565865'],
  GRASS = ['#4a8a38', '#57993f', '#64a948', '#74b953'], SNOW = ['#dce8f7', '#e9f1fc', '#f5f9ff', '#ffffff'], VIOLET = ['#4c2a96', '#6338b8', '#7a4bd6', '#9468ea', '#b893ff', '#dcc8ff'], CALCITE = ['#8a859b', '#9691a7', '#a39eb4', '#b1acc1'];
tile('dirt', (x, y) => pick(DIRT, grain(x, y, 1)));
tile('stone', (x, y) => pick(STONE, smear(x, y, 5)));
tile('deep', (x, y) => pick(DEEP, smear(x, y, 9)));
tile('grassTop', (x, y) => pick(GRASS, grain(x, y, 12)));
tile('snowTop', (x, y) => pick(SNOW, .25 + .75 * grain(x, y, 14)));
for (const [name, cols, s] of [['grassSide', GRASS, 21], ['snowSide', SNOW, 23]]) tile(name, (x, y) => { const h = 3 + floor(hash(x, 0, s) * 3.4); return y < h ? pick(cols, .2 + .8 * grain(x, y, s)) : y === h ? DIRT[0] : pick(DIRT, grain(x, y, 1)); });
tile('logSide', (x, y) => pick(['#3c2a1c', '#4b3523', '#5c422c', '#6d5036'], .7 * hash(x, y >> 3, 31) + .3 * hash(x, y, 32)));
tile('logTop', (x, y) => { const r = max(abs(x - 7.5), abs(y - 7.5)); return r > 6.6 ? '#4b3523' : pick(['#a67d4f', '#8d6640'], frac(r / 3 + .1 * hash(x, y, 33))); });
tile('leaves', (x, y) => hash(x, y, 41) > .86 ? null : pick(['#1f4a2c', '#2a5e37', '#377544', '#478a52'], grain(x, y, 42)));
tile('needles', (x, y) => pick(['#17402e', '#1f5139', '#2a6646', '#387b55'], grain(x, y, 44)));
tile('violet', (x, y) => { const v = .55 * hash(x + y >> 2, x - y + 32 >> 2, 51) + .45 * hash(x + y >> 1, x - y + 32 >> 3, 52); return pick(VIOLET, v * .95 + (x === 0 || y === 0 ? .1 : x === 15 || y === 15 ? -.12 : 0)); });
tile('calcite', (x, y) => pick(CALCITE, smear(x, y, 61)));
tile('bed', (x, y) => pick(['#0b0b10', '#17171e', '#2c2c36', '#464652', '#686875'], .8 * hash(x + floor(hash(y >> 1, 1, 71) * 4) >> 1, y >> 1, 72) + .2 * hash(x, y, 73)));
const BLOBS = [[3, 3, 2], [10, 2, 1.6], [6, 8, 2.1], [12, 9, 2], [3, 12, 1.7], [10, 13, 1.7]];
for (const [name, base, cols] of [['coal', 'stone', ['#1d1e24', '#2c2d35', '#44464f']], ['gold', 'stone', ['#d9971f', '#f5c33b', '#fff0a0']], ['emerald', 'stone', ['#0f9d54', '#22d07a', '#a4ffcf']], ['diamond', 'deep', ['#1fa9b8', '#4fe3e6', '#d4ffff']], ['redstone', 'deep', ['#a3121b', '#e3262f', '#ff8d83']], ['shard', 'deep', ['#6338b8', '#9468ea', '#dcc8ff']]])
  tile(name, (x, y) => {
    for (const [bx, by, r] of BLOBS) { const d = abs(x - bx) + abs(y - by) + hash(x, y, 81) * .9; if (d < r) return x + y < bx + by ? cols[2] : x + y > bx + by + 1 ? cols[0] : cols[1]; if (d < r + 1 && x + y > bx + by) return base === 'stone' ? '#53555e' : '#1d1e26'; }
    return base === 'stone' ? pick(STONE, smear(x, y, 5)) : pick(DEEP, smear(x, y, 9));
  });
/** Crystals that grow from the lower edge. */
tile('crystal', (x, y) => {
  let c = null;
  for (const [from, to, top, w] of [[4, 1, 7, 1.7], [11, 14, 6, 1.7], [7.5, 7.5, 1, 2.3], [6, 4, 4, 1.4], [9.5, 11, 3, 1.5]]) {
    const t = (15 - y) / (15 - top), d = x - (from + (to - from) * t), half = w * (t > .72 ? (1 - t) / .28 : 1);
    if (t <= 1.02 && abs(d) <= half + .1) c = d < -half * .3 ? VIOLET[5] : d > half * .35 ? VIOLET[2] : VIOLET[4];
  }
  return c;
});
tile('tuft', (x, y) => y > 15 - floor(hash(x, 0, 91) * 10) - 1 && hash(x, 1, 91) > .28 ? pick(winter ? ['#86a890', '#a9c6b2', '#d9ebe2'] : ['#3f7a30', '#569a40', '#74b953'], (15 - y) / 11) : null);
tile('flower', (x, y) => { const d = hypot(x - 7.5, y - 5); return d < 1.2 ? '#ffd75e' : d < 3.4 && (abs(x - 7.5) + abs(y - 5) < 4 || hash(x, y) > .5) ? pick(['#b06df2', '#d9a8ff', '#f3e0ff'], hash(x, y, 95)) : (x === 7 || x === 8) && y > 7 ? '#3f7a30' : null; });
tile('lamp', (x, y) => x < 1 || y < 1 || x > 14 || y > 14 || (x === 7 || x === 8) && (y < 4 || y > 11) ? '#5a3a16' : pick(['#ffb13b', '#ffcf66', '#fff0b5'], 1.15 - hypot(x - 7.5, y - 7.5) / 9 + .2 * hash(x, y, 99)));
tile('gift', (x, y) => abs(x - 7.5) < 2 || abs(y - 7.5) < 2 ? pick(['#ffd75e', '#fff0a8'], hash(x, y, 101)) : pick(['#b3182c', '#cf2740', '#e24459'], grain(x, y, 102)));
tile('present', (x, y) => abs(x - 7.5) < 2 || abs(y - 7.5) < 2 ? '#f5f0ff' : pick(['#5a30b4', '#7146d4', '#8a62ea'], grain(x, y, 104)));
tile('plank', (x, y) => y % 4 === 3 || (x + (y >> 2) * 7) % 16 === 0 ? '#5d3d1f' : pick(['#9c6b3b', '#ab7846', '#ba8753'], .7 * hash(x >> 2, y, 111) + .3 * hash(x, y, 112)));
tile('chest', (x, y) => x === 0 || y === 0 || x === 15 || y === 15 || y === 6 ? '#3d2511' : (x === 7 || x === 8) && y > 4 && y < 9 ? '#e6e9f2' : pick(['#8f5c2a', '#a56d35', '#b67d42'], .6 * hash(x >> 2, y, 121) + .4 * hash(x, y, 122)));
tile('ladder', (x, y) => x === 2 || x === 3 || x === 12 || x === 13 ? pick(['#6f4a26', '#8c6035'], hash(x, y >> 1, 131)) : y % 5 === 2 || y % 5 === 3 ? y % 5 === 2 ? '#a97a48' : '#6f4a26' : null);
tile('lantern', (x, y) => (x === 7 || x === 8) && y < 5 ? '#4a4c58' : y >= 5 && y < 7 && x > 4 && x < 11 ? '#5c5e6b' : y >= 7 && y < 15 && x > 3 && x < 12 ? x === 4 || x === 11 || y === 14 ? '#3a3c47' : pick(['#ffa42e', '#ffcf66', '#fff3c4'], 1.1 - hypot(x - 7.5, y - 10.5) / 5) : null);
tile('white', () => '#ffffff');
tile('disc', (x, y) => hypot(x - 7.5, y - 7.5) < 7.6 ? '#ffffff' : null);

/* ---------- the ground under the page, dug out where the text is ---------- */
const ROCK = { mine: ['dirt', 'stone', 'coal', 'gold'], stone: ['stone', 'stone', 'coal', 'emerald', 'gold'], geode: ['calcite', 'violet', 'violet', 'violet'], deep: ['deep', 'deep', 'diamond', 'redstone', 'shard'], bed: ['bed', 'deep', 'bed', 'shard'] };
const GLOW = { mine: '255,176,84', stone: '176,140,255', geode: '186,120,255', deep: '88,214,230', bed: '255,140,70' };
function dig() {
  const main = $('main'), wide = document.documentElement.clientWidth, b = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--b')), up = 7;
  if ($('#world').classList.contains('near')) return;
  const cols = 2 * ceil(wide / b / 2), rows = up + ceil(main.offsetHeight / b), c = $('#ground'), mid = cols / 2;
  c.width = cols * 16; c.height = rows * 16;
  c.style.width = cols * b + 'px'; c.style.height = rows * b + 'px'; c.style.top = -up * b + 'px';
  const g = c.getContext('2d'), base = main.getBoundingClientRect(), row = y => up + (y - base.top) / b, col = x => mid + (x - wide / 2) / b;
  const zones = $$('section', main).map(s => ({ rock: s.dataset.rock, top: row(s.getBoundingClientRect().top) })), rooms = $$('.room', main).map(r => { const q = r.getBoundingClientRect(); return { x: floor(col(q.left) + .01), y: floor(row(q.top) + .01), x2: ceil(col(q.right) - .01), y2: ceil(row(q.bottom) - .01), rock: r.closest('section').dataset.rock }; });
  const air = new Uint8Array(cols * rows), open = (x, y) => { if (x >= 0 && x < cols && y >= 0 && y < rows) air[y * cols + x] = 1; }, isAir = (x, y) => x < 0 || x >= cols || y >= rows ? 0 : air[y * cols + x];
  const top = x => up - 1 - (x > mid - 4 && x < mid + 3 ? 0 : max(0, floor(1.1 + .9 * sin(x * .33 + 1) + .5 * sin(x * .9)))); // hills
  // caves with uneven walls
  for (const r of rooms) {
    for (let y = r.y; y < r.y2; y++) for (let x = r.x; x < r.x2; x++) open(x, y);
    for (let y = r.y; y < r.y2; y++) { if (hash(y >> 1, r.x, 3) > .6) open(r.x - 1, y); if (hash(y >> 1, r.x2, 4) > .6) open(r.x2, y); }
    for (let x = r.x; x < r.x2; x++) { if (hash(x >> 1, r.y, 6) > .62) open(x, r.y - 1); if (hash(x >> 1, r.y2, 7) > .62) open(x, r.y2); }
  }
  const last = rooms[rooms.length - 1], shaft = y => (y < last.y) && [mid - 1, mid];
  for (let y = 0; y < last.y; y++) for (const x of shaft(y)) if (y >= top(x)) open(x, y);
  const rockAt = (x, y) => {
    const at = y + (hash(x, y, 8) - .5) * 2.6 + sin(x * .8) * .7;
    let z = zones[0];
    for (const q of zones) if (at >= q.top) z = q;
    return z.rock;
  };
  const kind = (x, y, wall) => {
    const under = y - top(x);
    if (under === 0) return winter ? 'snowSide' : 'grassSide';
    if (under < 3 + hash(x, 0, 11) * 2) return 'dirt';
    const rock = rockAt(x, y), list = ROCK[rock], v = hash(x, y, 13), near = hash(x >> 1, y >> 1, 15);
    if (rock === 'mine') return hash(x >> 1, y >> 1, 17) < .75 - under * .035 ? 'dirt' : !wall && near > .84 && v > .3 ? list[2 + (hash(x >> 1, y >> 1, 16) > .7)] : 'stone';
    if (rock === 'geode') return v > .45 ? 'violet' : 'calcite';
    if (rock === 'bed') return v > .3 ? 'bed' : 'deep';
    return !wall && near > .82 && v > .25 ? list[2 + floor(hash(x >> 1, y >> 1, 16) * (list.length - 2))] : list[0];
  };
  const bright = on.has('fullbright');
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (y < top(x)) continue;
    const wall = isAir(x, y), X = x * 16, Y = y * 16;
    g.drawImage(TILES[kind(x, y, wall)], X, Y);
    if (!wall) { // the deeper, the darker
      const dark = min(.34, max(0, y - up) / rows * .5) * (bright ? .3 : 1) + hash(x, y, 19) * .07;
      g.fillStyle = `rgb(8 6 18 / ${dark})`;
      g.fillRect(X, Y, 16, 16);
      continue;
    }
    g.fillStyle = `rgb(12 9 22 / ${bright ? .66 : .83})`;
    g.fillRect(X, Y, 16, 16);
    // shade where the wall meets the rock
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (!isAir(x + dx, y + dy) && y + dy >= top(x + dx)) for (let i = 0; i < 4; i++) {
      g.fillStyle = `rgb(3 2 8 / ${.3 - i * .06})`;
      const s = 2 * i + (dy < 0 ? 2 : 0); // more under a ceiling
      if (dx) g.fillRect(dx < 0 ? X + 2 * i : X + 14 - 2 * i, Y, 2, 16); else g.fillRect(X, dy < 0 ? Y + s : Y + 14 - 2 * i, 16, 2);
    }
  }
  for (let y = 0; y < last.y; y++) if (isAir(mid - 1, y) && !rooms.some(r => mid - 1 >= r.x && mid - 1 < r.x2 && y >= r.y && y < r.y2) || y === top(mid - 1) - 1) g.drawImage(TILES.ladder, (mid - 1) * 16, y * 16);
  // light and what grows in it, only under the ground
  g.save(); g.beginPath(); g.rect(0, up * 16, c.width, c.height); g.clip();
  const shine = (x, y, r, rgb, a) => {
    const l = g.createRadialGradient(x, y, 0, x, y, r);
    l.addColorStop(0, `rgb(${rgb.replaceAll(',', ' ')} / ${a})`); l.addColorStop(1, `rgb(${rgb.replaceAll(',', ' ')} / 0)`);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = l;
    g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalCompositeOperation = 'source-over';
  };
  for (const r of rooms) {
    const put = (name, x, y) => g.drawImage(TILES[name], x * 16, y * 16), rgb = GLOW[r.rock];
    if (r.rock === 'geode') {
      for (const x of [r.x, r.x + 1, r.x2 - 2, r.x2 - 1]) { let y = r.y2; while (isAir(x, y)) y++; put('crystal', x, y - 1); }
      for (let i = 0; i < 4; i++) { const y = r.y + 3 + i * floor((r.y2 - r.y - 4) / 4); for (const [x, turn] of [[r.x, 1], [r.x2 - 1, -1]]) if (hash(i, x, 23) > .3) { let X = x; while (isAir(X - turn, y)) X -= turn; g.save(); g.translate(X * 16 + 8, y * 16 + 8); g.rotate(turn * PI / 2); g.drawImage(TILES.crystal, -8, -8); g.restore(); } }
      for (const x of [r.x, r.x2]) for (const y of [r.y, r.y2]) shine(x * 16, y * 16, 150 * b / 48, rgb, .28);
    } else for (const x of [r.x, r.x2 - 1]) if (x < mid - 2 || x > mid + 1) {
      let y = r.y;
      if (isAir(x, y - 1)) y--;
      shine(x * 16 + 8, y * 16 + 10, 130 * b / 48, rgb, .26);
      put('lantern', x, y);
    }
  }
  g.restore();
  for (let x = 0; x < cols; x++) if (abs(x - mid + .5) > 2 && hash(x, 3, 25) > .55) g.drawImage(TILES[hash(x, 4, 25) > .6 ? winter ? 'tuft' : 'flower' : 'tuft'], x * 16, (top(x) - 1) * 16);
  if (on.has('time')) { // at night only what lies on top gets dark
    const dusk = g.createLinearGradient(0, 0, 0, (up + 6) * 16);
    dusk.addColorStop(.4, 'rgb(12 14 52 / .62)'); dusk.addColorStop(1, 'rgb(12 14 52 / 0)');
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = dusk;
    g.fillRect(0, 0, c.width, (up + 6) * 16);
    g.globalCompositeOperation = 'source-over';
  }
  document.body.classList.add('dug');
}

/* ---------- a small 3D engine ---------- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], scale = s => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1];
const spinY = a => [cos(a), 0, -sin(a), 0, 0, 1, 0, 0, sin(a), 0, cos(a), 0, 0, 0, 0, 1], spinX = a => [1, 0, 0, 0, 0, cos(a), sin(a), 0, 0, -sin(a), cos(a), 0, 0, 0, 0, 1];
const lens = (fov, aspect, x, y) => { const f = 1 / Math.tan(fov / 2), n = .5, r = 160; return [f / aspect, 0, 0, 0, 0, f, 0, 0, -x, -y, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; };
const WHITE = [1, 1, 1], SKIN = [0, 232], CAPE = [72, 232], at = {};
let atlas = null, slim = false;
const fetchPicture = src => new Promise((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = fail; i.src = src; });

class Mesh {
  constructor() { this.v = []; }
  /** Four corners, round from the top left of the picture; ls is the light in each. A negative a shines at night too. */
  quad(ps, [u, v, u2, v2], ls, c = WHITE, a = 1) {
    const e = .03, us = [u + e, u2 - e, u2 - e, u + e], vs = [v + e, v + e, v2 - e, v2 - e]; // a bit inside, so nothing of the picture next to it shows
    for (const i of ls[0] + ls[2] >= ls[1] + ls[3] ? [0, 1, 2, 0, 2, 3] : [1, 2, 3, 1, 3, 0]) { const p = ps[i], l = ls[i]; this.v.push(p[0], p[1], p[2], us[i] / 1024, vs[i] / 512, c[0] * l, c[1] * l, c[2] * l, a); }
  }
  /** A box between two corners with one picture on every side. */
  rod([x, y, z], [x2, y2, z2], name, a = 1, dim = 1, c = WHITE, whole = false) {
    const [u, v] = at[name], w = x2 - x, h = y2 - y, d = z2 - z, uv = (p, q) => whole ? [u, v, u + 16, v + 16] : [u, v, u + min(16, p * 16), v + min(16, q * 16)], l = s => { s = a < 0 ? 1 : s * dim; return [s, s, s, s]; };
    this.quad([[x, y2, z], [x2, y2, z], [x2, y2, z2], [x, y2, z2]], uv(w, d), l(1), c, a);
    this.quad([[x, y, z2], [x2, y, z2], [x2, y, z], [x, y, z]], uv(w, d), l(.6), c, a);
    this.quad([[x, y2, z2], [x2, y2, z2], [x2, y, z2], [x, y, z2]], uv(w, h), l(.88), c, a);
    this.quad([[x2, y2, z], [x, y2, z], [x, y, z], [x2, y, z]], uv(w, h), l(.76), c, a);
    this.quad([[x2, y2, z2], [x2, y2, z], [x2, y, z], [x2, y, z2]], uv(d, h), l(.72), c, a);
    this.quad([[x, y2, z], [x, y2, z2], [x, y, z2], [x, y, z]], uv(d, h), l(.8), c, a);
  }
  /** Two crossed pictures, for grass and crystals. */
  cross(x, y, z, name, s = 1, l = 1, a = 1, down = false) {
    const [u, v] = at[name], r = s * .46, y1 = down ? y - s : y + s, q = [l, l, l, l];
    for (const k of [1, -1]) this.quad([[x - r, y1, z - r * k], [x + r, y1, z + r * k], [x + r, y, z + r * k], [x - r, y, z - r * k]], [u, v, u + 16, v + 16], q, WHITE, a);
  }
}

class View {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) throw new Error('no 3D here');
    this.canvas = canvas;
    const p = gl.createProgram(), part = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(p, s); };
    part(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec2 t;attribute vec4 c;uniform mat4 m;varying vec2 v;varying vec4 k;void main(){gl_Position=m*vec4(p,1.);v=t;k=c;}');
    part(gl.FRAGMENT_SHADER, `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;varying vec4 k;uniform sampler2D s;uniform vec3 d;uniform vec4 f;void main(){vec4 a=texture2D(s,v);if(a.a<.5)discard;vec3 c=a.rgb*k.rgb;if(k.a>0.)c=mix(c*d,f.rgb,f.a);float o=abs(k.a);gl_FragColor=vec4(c*o,o);}`);
    ['p', 't', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    for (let i = 0; i < 3; i++) gl.enableVertexAttribArray(i);
    [this.m, this.d, this.f] = ['m', 'd', 'f'].map(n => gl.getUniformLocation(p, n));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.live = gl.createBuffer();
    this.light([1, 1, 1]);
    new IntersectionObserver(e => { this.seen = e[e.length - 1].isIntersecting; }).observe(canvas);
    this.seen = true;
  }
  keep(mesh) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh.v), gl.STATIC_DRAW); return { b, n: mesh.v.length / 9 }; }
  light(d) { this.gl.uniform3fv(this.d, d); }
  start(most = 1.6) {
    const { gl, canvas } = this, s = min(most, devicePixelRatio), w = canvas.clientWidth, h = canvas.clientHeight, W = max(1, round(w * s)), H = max(1, round(h * s));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    return { w, h };
  }
  draw(what, m, fog = [0, 0, 0, 0]) {
    const gl = this.gl;
    let n = what.n;
    if (what instanceof Mesh) { gl.bindBuffer(gl.ARRAY_BUFFER, this.live); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(what.v), gl.DYNAMIC_DRAW); n = what.v.length / 9; } else gl.bindBuffer(gl.ARRAY_BUFFER, what.b);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 12);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 20);
    gl.uniformMatrix4fv(this.m, false, m);
    gl.uniform4fv(this.f, fog);
    gl.drawArrays(gl.TRIANGLES, 0, n);
  }
  cape(picture) { const gl = this.gl; gl.texSubImage2D(gl.TEXTURE_2D, 0, CAPE[0], CAPE[1], gl.RGBA, gl.UNSIGNED_BYTE, picture); }
}

/* ---------- land made of blocks, with light and shade ---------- */
const SIDES = [ // where a side faces, its top left corner, what is right and what is down on its picture, and how much light it gets
  [[0, 1, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1], 1], [[0, -1, 0], [0, 0, 1], [1, 0, 0], [0, 0, -1], .5], [[0, 0, 1], [0, 1, 1], [1, 0, 0], [0, -1, 0], .86],
  [[0, 0, -1], [1, 1, 0], [-1, 0, 0], [0, -1, 0], .7], [[1, 0, 0], [1, 1, 1], [0, 0, -1], [0, -1, 0], .68], [[-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, -1, 0], .78]];
const FACES = { grass: ['grassTop', 'dirt', 'grassSide'], snow: ['snowTop', 'dirt', 'snowSide'], log: ['logTop', 'logTop', 'logSide'] };
const SUN = (([x, y, z]) => { const l = hypot(x, y, z); return [x / l, y / l, z / l]; })([-.55, 1, .62]);
class Land {
  constructor() { this.b = new Map(); }
  put(x, y, z, name) { this.b.set(`${x},${y},${z}`, name); }
  has(x, y, z) { return this.b.has(`${x},${y},${z}`); }
  /** Blocks are centered on whole numbers across, and stand on them in height. */
  mesh() {
    const m = new Mesh();
    for (const [key, name] of this.b) {
      const [x, y, z] = key.split(',').map(Number);
      for (const [n, o, r, d, base] of SIDES) {
        if (this.has(x + n[0], y + n[1], z + n[2])) continue;
        const [u, v] = at[(FACES[name] || [name, name, name])[n[1] > 0 ? 0 : n[1] < 0 ? 1 : 2]], ps = [], ls = [];
        for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          const p = [0, 1, 2].map(k => o[k] + r[k] * i + d[k] * j), a = i ? 1 : -1, b = j ? 1 : -1, near = (s, t) => this.has(x + n[0] + r[0] * s + d[0] * t, y + n[1] + r[1] * s + d[1] * t, z + n[2] + r[2] * s + d[2] * t);
          const s1 = near(a, 0), s2 = near(0, b), corner = s1 && s2 ? 3 : s1 + s2 + near(a, b);
          // does the sun reach this place, measured a bit inside of the corner
          const q = [0, 1, 2].map(k => [x, y, z][k] + o[k] + r[k] * (.15 + .7 * i) + d[k] * (.15 + .7 * j) + n[k] * .03);
          let lit = n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2] > 0;
          for (let s = .15; lit && s < 9; s += .17) if (this.has(floor(q[0] + SUN[0] * s), floor(q[1] + SUN[1] * s), floor(q[2] + SUN[2] * s))) lit = false;
          ps.push([x + p[0] - .5, y + p[1], z + p[2] - .5]);
          ls.push(base * (1 - corner * .15) * (lit ? 1.06 : .84));
        }
        m.quad(ps, [u, v, u + 16, v + 16], ls);
      }
    }
    return m;
  }
}
/** An island in the sky: round on top, narrow at the bottom. */
function island(seed, r, deep, inside) {
  const land = new Land(), R = ceil(r) + 1;
  for (let y = 0; y < deep; y++) for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    const size = r * (1 - (y / deep) ** 1.7) + (hash(x + 20, z + 20, seed) - .5) * .9;
    if (hypot(x, z) <= size) land.put(x, -1 - y, z, y === 0 ? winter ? 'snow' : 'grass' : y === 1 && hash(x, z, seed + 1) > .2 ? 'dirt' : inside(x, y, z));
  }
  return land;
}

/* ---------- the player ---------- */
/** Goes to a point and turns there, in the order the game does it. Three rows and a place. */
function turn(m, x, y, z, rx = 0, ry = 0, rz = 0) {
  const a = sin(rx), b = sin(ry), c = sin(rz), d = cos(rx), e = cos(ry), f = cos(rz);
  const r = [f * e, f * b * a - c * d, f * b * d + c * a, c * e, c * b * a + f * d, c * b * d - f * a, -b, e * a, e * d], out = [];
  for (let i = 0; i < 9; i += 3) for (let j = 0; j < 3; j++) out.push(m[i] * r[j] + m[i + 1] * r[j + 3] + m[i + 2] * r[j + 6]);
  for (let i = 0; i < 9; i += 3) out.push(m[i] * x + m[i + 1] * y + m[i + 2] * z + m[9 + i / 3]);
  return out;
}
const spot3 = (m, x, y, z) => [m[0] * x + m[1] * y + m[2] * z + m[9], m[3] * x + m[4] * y + m[5] * z + m[10], m[6] * x + m[7] * y + m[8] * z + m[11]];
/** A box of the game's kind: the corner of its picture is at u, v, and k points of the picture make one unit. */
function box(mesh, m, [ax, ay], k, u, v, x, y, z, w, h, d, grow = 0, shines = false) {
  const X = x - grow, Y = y - grow, Z = z - grow, W = w + grow * 2, H = h + grow * 2, D = d + grow * 2, long = hypot(m[0], m[3], m[6]);
  for (const [o, a, b, pu, pv, pw, ph, n] of [
    [[X, Y, Z], [W, 0, 0], [0, H, 0], u + d, v + d, w, h, [0, 0, -1]], [[X + W, Y, Z + D], [-W, 0, 0], [0, H, 0], u + d * 2 + w, v + d, w, h, [0, 0, 1]],
    [[X, Y, Z + D], [0, 0, -D], [0, H, 0], u, v + d, d, h, [-1, 0, 0]], [[X + W, Y, Z], [0, 0, D], [0, H, 0], u + d + w, v + d, d, h, [1, 0, 0]],
    [[X, Y, Z + D], [W, 0, 0], [0, 0, -D], u + d, v, w, d, [0, -1, 0]], [[X, Y + H, Z + D], [W, 0, 0], [0, 0, -D], u + d + w, v, w, d, [0, 1, 0]]]) {
    const l = shines ? 1 : .6 + .5 * max(0, [0, 1, 2].reduce((s, i) => s + (m[i * 3] * n[0] + m[i * 3 + 1] * n[1] + m[i * 3 + 2] * n[2]) * SUN[i], 0) / long);
    mesh.quad([spot3(m, ...o), spot3(m, o[0] + a[0], o[1] + a[1], o[2] + a[2]), spot3(m, o[0] + a[0] + b[0], o[1] + a[1] + b[1], o[2] + a[2] + b[2]), spot3(m, o[0] + b[0], o[1] + b[1], o[2] + b[2])],
      [ax + pu * k, ay + pv * k, ax + (pu + pw) * k, ay + (pv + ph) * k], [l, l, l, l], WHITE, shines ? -1 : 1);
  }
}
/** A hat from the mod, piece by piece. */
function hatOn(mesh, m, n, t) {
  const [k, shines, root] = WEAR.hats[n], place = [n * 128, 0];
  const piece = (m, [pose, boxes, kids]) => { if (pose) m = turn(m, ...pose); for (const b of boxes) box(mesh, m, place, k, ...b, 0, !!shines); for (const c of kids || []) piece(m, c); };
  piece(m, root);
}
/** @param p turn of the whole body, yaw and pitch of the head, hop 0-1 */
function player(mesh, t, p, wear) {
  const k = .9375 / 16, c = cos(p.turn), s = sin(p.turn), jump = sin(PI * p.hop), all = [-k * c, 0, k * s, 0, -k, 0, k * s, 0, k * c, 0, k * 24 + jump * .8, 0], wide = slim ? 3 : 4, sway = sin(t * 1.3) * .05;
  const part = (m, u, v, u2, v2, ...b) => { box(mesh, m, SKIN, 1, u, v, ...b); box(mesh, m, SKIN, 1, u2, v2, ...b, .27); };
  for (const side of [-1, 1]) {
    const arm = turn(all, side * 5, slim ? 2.5 : 2, 0, side * sway * 1.2, 0, -side * (.07 + cos(t * 1.7) * .03 + jump * 1.9)), leg = turn(all, side * 1.95, 12, 0, side * jump * .35, 0, 0), x = side < 0 ? 1 - wide : -1;
    if (side < 0) { part(arm, 40, 16, 40, 32, x, -2, -2, wide, 12, 4); part(leg, 0, 16, 0, 32, -2, 0, -2, 4, 12, 4); } else { part(arm, 32, 48, 48, 48, x, -2, -2, wide, 12, 4); part(leg, 16, 48, 0, 48, -2, 0, -2, 4, 12, 4); }
  }
  part(all, 16, 16, 16, 32, -4, 0, -2, 8, 12, 4);
  const head = turn(all, 0, 0, 0, p.pitch, p.yaw);
  box(mesh, head, SKIN, 1, 0, 0, -4, -8, -4, 8, 8, 8);
  box(mesh, head, SKIN, 1, 32, 0, -4, -8, -4, 8, 8, 8, .5);
  if (wear.hat >= 0) hatOn(mesh, head, wear.hat, t);
  if (wear.cape >= 0) { // cloth in the wind, bent more and more to its end
    const [u, v] = CAPE, rows = 16;
    let y = .1, z = 2.45, last = null;
    for (let i = 0; i <= rows; i++) {
      const bend = .1 + .1 * (1 + sin(t * 1.1)) * i / rows + .13 * sin(t * 2.3 - i * .42) * (.25 + i / rows) + jump * .7, l = .84 + sin(bend * 3 - .3) * .3, now = [spot3(all, 5, y, z), spot3(all, -5, y, z), l];
      if (last) mesh.quad([last[0], last[1], now[1], now[0]], [u, v + (i - 1) * 4, u + 40, v + i * 4], [last[2], last[2], now[2], now[2]]);
      last = now;
      y += cos(bend) * 16 / rows; z += max(.02, sin(bend)) * 16 / rows;
    }
  }
  if (wear.wings >= 0) for (const left of [true, false]) {
    const bent = .56 + sin(t * 2.2) * .17 - jump * .3, m = turn(all, left ? .8 : -.8, 2.5, wear.cape >= 0 ? 3 : 2.5, 0, left ? -bent : PI + bent, 0), u = wear.wings * 104, a = WEAR.glow[wear.wings] ? -1 : 1, l = a < 0 ? 1 : left ? .92 : 1.02;
    mesh.quad([spot3(m, 0, -9, 0), spot3(m, 25, -9, 0), spot3(m, 25, 17, 0), spot3(m, 0, 17, 0)], [u + .7, 128.7, u + 99.3, 231.3], [l, l, l, l], WHITE, a);
  }
  const r = .62 - jump * .15, [u, v] = at.disc;
  mesh.quad([[-r, .015, -r], [r, .015, -r], [r, .015, r], [-r, .015, r]], [u, v, u + 16, v + 16], [0, 0, 0, 0], WHITE, .34 - jump * .15);
}

/* ---------- what is worn ---------- */
const CAPES = [['Aurora', 'Zorza'], ['Galaxy', 'Galaktyka'], ['Fire', 'Ogień'], ['Christmas', 'Święta'], ['Vexo', 'Vexo'], ['Neon', 'Neon'], ['Ocean', 'Ocean'], ['Matrix', 'Matrix'], ['Sakura', 'Wiśnia'], ['Storm', 'Burza'], ['Rainbow', 'Tęcza'], ['Crystal', 'Kryształ'], ['Lava', 'Lawa'], ['Nebula', 'Mgławica'], ['Circuit', 'Obwód'], ['Sunset', 'Zachód'], ['Ice', 'Lód'], ['Gold', 'Złoto'], ['Toxic', 'Toksyczny'], ['Hearts', 'Serca'], ['Black hole', 'Czarna dziura'], ['Fireworks', 'Fajerwerki'], ['Glitch', 'Glitch'], ['Forest', 'Las'], ['Dragon scales', 'Smocze łuski'], ['Candy', 'Cukierki'], ['Poland', 'Polska'], ['Saturn', 'Saturn'], ['Clockwork', 'Mechanizm']];
const HATS = [['Santa hat', 'Czapka Mikołaja'], ['Crown', 'Korona'], ['Horns', 'Rogi'], ['Wizard', 'Czarodziej'], ['Viking', 'Wiking'], ['Unicorn', 'Jednorożec'], ['Pirate', 'Pirat'], ['Headphones', 'Słuchawki']];
const WINGS = [['Angel', 'Anioł'], ['Dragon', 'Smok'], ['Butterfly', 'Motyl'], ['Bat', 'Nietoperz'], ['Crystal', 'Kryształ'], ['Rainbow', 'Tęcza']];
let chosen = false;
const wear = { cape: 1, hat: winter ? 0 : 1, wings: -1 }, ROWS = [['cape', CAPES, '#capes', '#capeName'], ['hat', HATS, '#hats', '#hatName'], ['wings', WINGS, '#wings', '#wingName']];
const cloth = Object.assign(document.createElement('canvas'), { width: Capes.W, height: Capes.H });
function weave(canvas, n, t) {
  const g = canvas.getContext('2d'), img = g.createImageData(Capes.W, Capes.H);
  for (let y = 0, i = 0; y < Capes.H; y++) for (let x = 0; x < Capes.W; x++, i += 4) { const c = Capes.color(n, x, y, t); img.data[i] = c >> 16 & 255; img.data[i + 1] = c >> 8 & 255; img.data[i + 2] = c & 255; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
}
for (const [what, names, where] of ROWS) $(where).append(...[null, ...names].map((name, i) => {
  const b = make('button');
  if (name) b.append(Object.assign(document.createElement('canvas'), what === 'cape' ? { width: Capes.W, height: Capes.H } : { width: 100, height: 100 })); else b.append(icon(make('i'), 29));
  b.onclick = () => { wear[what] = i - 1; chosen ||= what === 'wings'; nameWear(); };
  return b;
}));
const small = $$('#capes canvas');
small.forEach((c, i) => weave(c, i, 3));
function nameWear() {
  const own = i => i[lang === 'pl' ? 1 : 0], none = say('none', 'brak');
  for (const [what, names, where, label] of ROWS) {
    $(label).textContent = wear[what] < 0 ? none : own(names[wear[what]]);
    [...$(where).children].forEach((b, i) => { b.setAttribute('aria-label', i ? own(names[i - 1]) : none); b.title = i ? own(names[i - 1]) : none; b.setAttribute('aria-pressed', i - 1 === wear[what]); });
  }
}

/* ---------- the two scenes ---------- */
let sky = null, room = null, night = 0;
/** Turning with the mouse or a finger. A short press is a hop. */
function drag(canvas, pose) {
  let from = null;
  canvas.addEventListener('pointerdown', e => { from = { x: e.clientX, spin: pose.spin, far: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (from) { from.far = max(from.far, abs(e.clientX - from.x)); pose.spin = from.spin + (e.clientX - from.x) * .011; } });
  canvas.addEventListener('pointerup', () => { if (from && from.far < 5) pose.hop ||= .001; from = null; });
  canvas.addEventListener('pointercancel', () => { from = null; });
}
function build() {
  try {
    sky = new View($('#scene'));
    // the island of the player
    const land = island(3, 2.75, 4, (x, y, z) => { const v = hash(x + 9, z + 9, y); return y > 1 ? v > .4 ? 'violet' : 'stone' : v > .8 ? 'gold' : v > .64 ? 'coal' : 'stone'; });
    for (const [x, z] of [[-2, -1], [-2, -2], [-1, -2]]) land.put(x, 0, z, winter ? 'snow' : 'grass');
    land.put(-2, 0, -2, 'dirt'); land.put(-2, 1, -2, winter ? 'snow' : 'grass');
    const m = land.mesh();
    m.rod([1.82, 0, -1.68], [2.06, 2.1, -1.44], 'logSide'); m.rod([1.3, 1.86, -1.66], [2.06, 2.06, -1.46], 'logSide'); m.rod([1.16, 1.2, -1.8], [1.64, 1.72, -1.32], 'lamp', -1, 1, WHITE, true); m.rod([1.37, 1.72, -1.59], [1.43, 1.88, -1.53], 'logSide');
    if (winter) { m.rod([-1.75, 0, .7], [-1.05, .66, 1.4], 'gift', 1, 1.04, WHITE, true); m.rod([-1.05, 0, 1.25], [-.6, .42, 1.7], 'present', 1, 1.04, WHITE, true); } else m.rod([-1.85, 0, .7], [-1.05, .74, 1.5], 'chest', 1, 1.04, WHITE, true);
    for (const [x, z, n, s] of [[1.7, 1.2, 'tuft', .8], [.2, -1.9, 'tuft', .9], [2.2, -.3, winter ? 'tuft' : 'flower', .7], [-.4, 2.1, winter ? 'tuft' : 'flower', .62]]) m.cross(x, 0, z, n, s, 1);
    m.cross(-2, 2, -2, 'crystal', .95, 1, -1); m.cross(-1, 1, -2, 'crystal', .7, 1, -1);
    for (const [x, z, y] of [[0, 0, -4], [1, 0, -3], [-1, 1, -3], [0, -1, -3], [-1, 0, -4], [0, 1, -3], [1, 1, -3]]) if (land.has(x, y, z) && !land.has(x, y - 1, z)) m.cross(x, y, z, 'crystal', .9, 1, -1, true);
    sky.land = sky.keep(m);
    // others, far away
    const other = island(8, 3.3, 5, (x, y, z) => hash(x + 9, z + 9, y) > .8 ? 'coal' : 'stone'), leaf = winter ? 'needles' : 'leaves';
    for (let y = 0; y < 5; y++) other.put(1, y, 0, 'log');
    for (const [y, r] of winter ? [[2, 2], [3, 1], [4, 2], [5, 1], [6, 0]] : [[3, 2], [4, 2], [5, 1], [6, 1]]) for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (abs(x) + abs(z) < r * 2 || !r) if (!other.has(1 + x, y, z)) other.put(1 + x, y, z, leaf);
    sky.other = sky.keep(other.mesh());
    const clouds = new Mesh();
    for (let i = 0; i < 9; i++) { const x = -42 + i * 10.4 + hash(i, 1) * 4, y = i < 6 ? 10 + hash(i, 2) * 5 : 1 + hash(i, 2) * 12, z = -34 - hash(i, 3) * 22; for (let k = 0; k < 3; k++) { const w = 3 + hash(i, 4 + k) * 5, d = 2 + hash(i, 8 + k) * 4, dx = (hash(i, 12 + k) - .5) * 7, dz = (hash(i, 16 + k) - .5) * 4; clouds.rod([x + dx - w / 2, y + k * .004, z + dz - d / 2], [x + dx + w / 2, y + 1.15 + k * .004, z + dz + d / 2], 'white', 1, 1.02); } }
    sky.clouds = sky.keep(clouds);
    sky.pose = { spin: 0, turn: PI + .42, yaw: 0, pitch: 0, hop: 0 };
    drag(sky.canvas, sky.pose);
  } catch (e) { console.warn(e.message); sky = null; $('#scene').remove(); }
  try {
    room = new View($('#dress'));
    const land = new Land();
    for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { land.put(x, -1, z, x && z ? 'violet' : 'calcite'); if (!x || !z) land.put(x, -2, z, 'violet'); }
    const m = land.mesh();
    for (const [x, z, s] of [[-1.05, -1, .95], [1.1, -1.05, .7], [1.1, 1.1, .55], [-1.15, .9, .5]]) m.cross(x, 0, z, 'crystal', s, 1, -1);
    for (const [x, z] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) m.cross(x, -2, z, 'crystal', .9, 1, -1, true);
    room.land = room.keep(m);
    room.pose = { spin: 0, turn: .5, yaw: 0, pitch: 0, hop: 0 };
    drag(room.canvas, room.pose);
    // small pictures for the buttons
    const c = room.canvas;
    $$('#hats canvas').forEach((to, i) => {
      const m = new Mesh();
      hatOn(m, [-1 / 16, 0, 0, 0, -1 / 16, 0, 0, 0, 1 / 16, 0, 0, 0], i, 0);
      let low = 9, high = -9, side = 0;
      for (let k = 0; k < m.v.length; k += 9) { low = min(low, m.v[k + 1]); high = max(high, m.v[k + 1]); side = max(side, abs(m.v[k]), abs(m.v[k + 2])); }
      c.width = c.height = 200;
      room.gl.viewport(0, 0, 200, 200);
      room.gl.clearColor(0, 0, 0, 0);
      room.gl.clear(room.gl.COLOR_BUFFER_BIT | room.gl.DEPTH_BUFFER_BIT);
      const far = max(high - low, side * 2.1) * 2.6;
      room.draw(m, mul(lens(.44, 1, 0, 0), mul(move(0, 0, -far), mul(spinX(.3), mul(spinY(PI + .6), move(0, -(low + high) / 2, 0))))));
      to.getContext('2d').drawImage(c, 0, 0, 100, 100);
    });
  } catch (e) { console.warn(e.message); room = null; $('#dress').remove(); $('.fit').style.gridTemplateColumns = 'minmax(0, 1fr)'; }
  $$('#wings canvas').forEach((to, i) => { const g = to.getContext('2d'); g.imageSmoothingEnabled = false; for (const way of [1, -1]) { g.save(); g.translate(50, 24); g.scale(way * .5, .5); g.drawImage(atlas, i * 104, 128, 100, 104, 0, 0, 100, 104); g.restore(); } });
}
/** The head follows the mouse. */
function follow(p, canvas, x, y, dt, front) {
  const r = canvas.getBoundingClientRect(), ease = 1 - Math.exp(-dt * 6), dx = max(-1, min(1, (mouse.x - r.left - x) / 600)), dy = max(-1, min(1, (mouse.y - r.top - y) / 500));
  p.yaw += ((front ? -dx * .7 : 0) - p.yaw) * ease;
  p.pitch += (dy * .45 - p.pitch) * ease;
  if (p.hop) { p.hop = min(1, p.hop + dt / .55); if (p.hop === 1) p.hop = 0; }
}
function skyFrame(t, dt) {
  const { w, h } = sky.start(), low = w <= 900, p = sky.pose, block = low ? min(w / 6.3, 84) : min(h * .128, w * .073), fov = .36, far = h / block / (2 * Math.tan(fov / 2));
  night += ((on.has('time') ? 1 : 0) - night) * min(1, dt * 3);
  const mist = [.62 - .45 * night, .8 - .6 * night, .98 - .6 * night], d = [1 - .62 * night, 1 - .57 * night, 1 - .32 * night];
  sky.light(d);
  const eye = mul(lens(.5, w / h, 0, 0), mul(spinX(.1), move(0, 0, -14)));
  sky.draw(sky.clouds, mul(eye, move(sin(t * .02) * 9, 0, 0)), [...mist, .34 - .1 * night]);
  if (!low) for (const [x, y, z, a, s] of w > 1500 ? [[-2.5, -15, -52, 1, 1], [33, .5, -66, 2.4, 1], [-5, 6, -90, 4, 1]] : [[30, 1.8, -70, 2.4, 1]]) sky.draw(sky.other, mul(eye, mul(move(x, y + sin(t * .6 + a) * .25, z), mul(spinY(a + t * .02), scale(s)))), [...mist, .42]);
  const x = low ? 0 : .45, y = low ? -1 + 2 * (block * 4.9) / h : .06, view = mul(lens(fov, w / h, x, y), mul(move(0, 0, -far), mul(spinX(.25), move(0, -.55 + sin(t * .9) * .06, 0))));
  follow(p, sky.canvas, w * (1 + x) / 2, h * (1 - y) / 2 - block * 1.4, dt, cos(p.spin + sin(t * .33) * .28) > .1);
  const all = mul(view, spinY(p.spin + .1 + sin(t * .33) * .28));
  sky.draw(sky.land, all);
  const m = new Mesh();
  player(m, t, p, chosen ? wear : { ...wear, wings: 4 }); // until something is chosen, the wings of the season
  sky.draw(m, all);
  if (on.has('snowfall') && !byHand.has('snowfall')) { // snow of the season stays behind the words
    const snow = new Mesh(), [u, v] = at.white;
    for (let i = 1, n = min(150, w / 10); i <= n; i++) {
      const z = .35 + .65 * hash(i, 1, 200), X = 2 * frac(hash(i, 3, 203) + t * .006 * z + sin(t * .9 * z + i) * .012) - 1, Y = 1.05 - 2.1 * frac(hash(i, 2, 203) + t * 46 * z / h), s = round(2 + z * 5), W = s / w, H = s / h;
      snow.quad([[X - W, Y + H, -.9], [X + W, Y + H, -.9], [X + W, Y - H, -.9], [X - W, Y - H, -.9]], [u, v, u + 16, v + 16], [1, 1, 1, 1], WHITE, -(.35 + .6 * z));
    }
    sky.draw(snow, scale(1));
  }
}
function roomFrame(t, dt) {
  const { w, h } = room.start(), p = room.pose, block = min(h / 5.2, w / 4.3), fov = .36, far = h / block / (2 * Math.tan(fov / 2)), all = mul(lens(fov, w / h, 0, 0), mul(move(0, 0, -far), mul(spinX(.2), mul(move(0, .1, 0), spinY(p.spin + sin(t * .4) * .5)))));
  room.light([.92, .86, 1.06]);
  follow(p, room.canvas, w / 2, h * .3, dt, false);
  room.draw(room.land, all);
  const m = new Mesh();
  player(m, t, p, wear);
  room.draw(m, all);
}

/* ---------- snow, petals and fireflies ---------- */
const airy = $('#air');
let wet = false;
function weather(t) {
  const kinds = ['snowfall', 'petals', 'fireflies'].filter(k => on.has(k) && (k !== 'snowfall' || byHand.has(k))), g = airy.getContext('2d');
  if (!kinds.length && !wet) return;
  const w = innerWidth, h = innerHeight;
  if (airy.width !== w || airy.height !== h) { airy.width = w; airy.height = h; } else g.clearRect(0, 0, w, h);
  wet = kinds.length > 0;
  for (const kind of kinds) for (let i = 1, n = min(130, w / (kind === 'fireflies' ? 26 : 13)); i <= n; i++) {
    const z = .35 + .65 * hash(i, 1, 200), lift = scrollY * z * .35;
    if (kind === 'fireflies') {
      const x = frac(hash(i, 2, 201) + sin(t * .11 * z + i) * .06) * w, y = frac((hash(i, 3, 201) * h - lift) / h + sin(t * .17 + i * 2) * .05) * h, a = max(0, sin(t * (1 + z) + i * 2.4));
      g.fillStyle = `rgb(206 255 120 / ${a * .18})`; g.fillRect(x - 6, y - 6, 16, 16); g.fillStyle = `rgb(236 255 170 / ${a})`; g.fillRect(x, y, 4, 4);
      continue;
    }
    const fall = kind === 'petals' ? 34 : 52, y = frac(hash(i, 2, 203) + (t * fall * z - lift) / h) * (h + 24) - 12, x = frac(hash(i, 3, 203) + t * .006 * z) * w + sin(t * .9 * z + i) * 22, s = round(kind === 'petals' ? 4 + z * 4 : 2 + z * 5);
    g.fillStyle = kind === 'petals' ? `rgb(255 ${170 + (i % 4) * 14} 212 / ${.45 + .5 * z})` : `rgb(255 255 255 / ${.35 + .6 * z})`;
    g.fillRect(x, y, s, kind === 'petals' ? max(2, s * abs(cos(t * 2 * z + i))) : s);
  }
}

/* ---------- time ---------- */
let last = 0, frames = 0, since = 0, turnOf = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = min(.1, (now - last) / 1000), t = calm.matches ? 3 : now / 1000 + 40;
  last = now;
  frames++;
  if (now - since > 500) { fps = min(999, round(frames * 1000 / (now - since))); frames = 0; since = now; }
  if (frames % 6 === 0) drawHud();
  const a = sky?.seen, b = room?.seen;
  if ((a || b) && frames % 2 === 0 && wear.cape >= 0) { weave(cloth, wear.cape, t); if (a) sky.cape(cloth); if (b) room.cape(cloth); }
  if (a) skyFrame(t, dt);
  if (b) roomFrame(t, dt);
  if (b && !calm.matches) { weave(small[turnOf], turnOf, t); turnOf = (turnOf + 1) % small.length; } // one small cape each time keeps the page light
  weather(t);
}

/* ---------- versions, from the releases on GitHub ---------- */
let releases = null, failed = false;
function notes(text) {
  const box = make('div');
  const mine = (lang === 'pl' ? /^## +Polski *$/m : /^## +English *$/m).exec(text || ''); // notes in two languages: only the one of the page
  if (mine) text = text.slice(mine.index + mine[0].length).split(/^## /m)[0];
  for (const raw of (text || '').split(/\r?\n/)) {
    const line = raw.replace(/\*\*|`/g, '').trim(), item = /^[-*+] +(.*)/.exec(line);
    if (!line) continue;
    if (item) {
      if (box.lastChild?.tagName !== 'UL') box.append(make('ul'));
      box.lastChild.append(make('li', item[1]));
    } else box.append(/^#+ /.test(line) ? make('b', line.replace(/^#+ /, '')) : make('p', line));
  }
  return box;
}
function button(text, href) {
  for (const b of $$('[data-download]')) {
    $('[data-text]', b).textContent = text;
    if (href) { b.href = href; b.removeAttribute('aria-disabled'); } else { b.removeAttribute('href'); b.setAttribute('aria-disabled', 'true'); }
  }
}
function showReleases() {
  const get = say('Download for Windows', 'Pobierz dla Windows');
  // GitHub limits how often one address may ask; the file itself is still there
  if (failed) return button(get, `https://github.com/${REPO}/releases/latest/download/${FILE}`);
  if (!releases) return;
  const file = x => x.assets.find(a => a.name === FILE) || x.assets.find(a => a.name === ZIP), now = releases.find(file), f = now && file(now); // releases from before the installer only have the zip
  if (!f) return button(say('Coming soon', 'Wkrótce'));
  const version = now.tag_name.replace(/^v/, ''), size = round(f.size / 1048576), packed = f.name === ZIP;
  button(get, f.browser_download_url);
  $('#menu header small').textContent = version;
  for (const e of $$('#install [data-zip]')) e.hidden = !packed;
  for (const e of $$('#install [data-exe]')) e.hidden = packed;
  for (const e of $$('.fact')) e.textContent = say(`Version ${version}, ${date(now.published_at)}, ${size} MB, free`, `Wersja ${version} z ${date(now.published_at)}, ${size} MB, za darmo`);
  $('#releases').replaceChildren(...releases.slice(0, 5).map((x, i) => {
    const row = make('details', '', 'release'), head = make('summary'), when = make('time', date(x.published_at));
    row.open = i === 0;
    when.dateTime = x.published_at;
    head.append(make('b', x.tag_name.replace(/^v/, '')), when);
    row.append(head, notes(x.body));
    return row;
  }));
}

/* ---------- go ---------- */
speak(lang);
effects();
look();
let digging = 0;
new ResizeObserver(() => { cancelAnimationFrame(digging); digging = requestAnimationFrame(() => { dig(); look(); }); }).observe($('main'));
addEventListener('resize', () => { cancelAnimationFrame(digging); digging = requestAnimationFrame(() => { dig(); look(); }); });
requestAnimationFrame(frame);
(async () => {
  try {
    const [worn, skin] = await Promise.all([PICTURES.wear, PICTURES.skin].map(fetchPicture));
    atlas = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 });
    const g = atlas.getContext('2d', { willReadFrequently: true });
    g.drawImage(worn, 0, 0);
    g.drawImage(skin, ...SKIN);
    slim = !g.getImageData(SKIN[0] + 54, SKIN[1] + 20, 1, 1).data[3]; // thin arms leave this place empty
    Object.keys(TILES).forEach((n, i) => { const x = i % 56 * 18 + 1, y = 304 + floor(i / 56) * 18; for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 0]]) if (p || q ? !/crystal|tuft|flower|disc|lantern|ladder|leaves/.test(n) : true) g.drawImage(TILES[n], x + p, y + q); at[n] = [x, y]; });
    build();
  } catch (e) { console.warn(e.message); }
})();
(async () => {
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=10`);
    if (!r.ok) throw new Error(r.status);
    releases = (await r.json()).filter(x => !x.draft && !x.prerelease);
  } catch { failed = true; }
  showReleases();
})();
}
