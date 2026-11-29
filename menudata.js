/* ========== SETTINGS ========== */
const BASE = '';   // images kisi folder me hon to likhiye: 'images/'
const DUR  = 1500; // page flip speed (ms) - badhane par aur slow

// screenshot ki upar-niche ki kaali patti crop karne ke liye
const CROP = { top: 246/2576, h: 2084/2576 };

const S = t => `Screenshot_2026-11-26-${t}_99c04817c0de5652397fc8b56c3b3817.jpg`;

const HOME = S('20-04-41-66');

const SECTIONS = {
  starters:     { name:'Starters',     pages:[S('19-59-43-25'), S('19-59-49-65'), S('19-59-54-97')] },
  main:         { name:'Main Course',  pages:[S('19-58-48-55'), S('19-59-06-87'), S('19-59-16-95')] },
  desserts:     { name:'Desserts',     pages:[S('19-57-05-58'), S('19-57-20-82'), S('19-57-29-07')] },
  refreshments: { name:'Refreshments', pages:[S('19-57-48-01'), S('19-58-11-95'), S('19-58-27-36')] }
};

// home image ke 4 buttons ki upar se position (%)
const PILLS = [[42.32,'starters'],[54.23,'main'],[66.19,'desserts'],[78.1,'refreshments']];

/* ========== CODE ========== */
const $ = id => document.getElementById(id);
const home = $('home'), book = $('book'), hs = $('hs'), bs = $('bs');

function pic(src, alt){
  const w = document.createElement('div'); w.className = 'pg';
  const i = new Image(); i.alt = alt || ''; i.draggable = false; i.src = BASE + src;
  i.style.top = (-CROP.top / CROP.h * 100) + '%';
  i.style.height = (100 / CROP.h) + '%';
  w.appendChild(i); return w;
}
function shade(){ const d = document.createElement('div'); d.className = 'shade'; return d; }

// home page
hs.appendChild(pic(HOME, 'Spice Route Bistro menu'));
PILLS.forEach(([top, k]) => {
  const b = document.createElement('button');
  b.className = 'pill'; b.style.top = top + '%';
  b.setAttribute('aria-label', SECTIONS[k].name);
  b.onclick = () => openSec(k);
  hs.appendChild(b);
});

let leaves = [], n = 0, idx = 0, locked = false;

function openSec(k){
  const sec = SECTIONS[k];
  n = sec.pages.length; idx = 0; locked = false;
  bs.querySelectorAll('.leaf').forEach(x => x.remove());
  leaves = sec.pages.map((src, i) => {
    const l = document.createElement('div'); l.className = 'leaf'; l.style.zIndex = n - i;
    const f = document.createElement('div'); f.className = 'face front';
    f.append(pic(src, sec.name + ' page ' + (i + 1)), shade());
    const b = document.createElement('div'); b.className = 'face back';
    b.append(pic(src, ''), shade());
    l.append(f, b); bs.appendChild(l); return l;
  });
  home.classList.remove('on'); book.classList.add('on');
}

function setDur(l, ms){ l.style.transitionDuration = ms + 'ms'; }

function next(){
  if (locked || idx >= n - 1) return; locked = true;
  const l = leaves[idx]; l.style.zIndex = n + idx; setDur(l, DUR); l.style.setProperty('--p', 1);
  idx++; setTimeout(() => locked = false, DUR);
}
function prev(){
  if (locked || idx <= 0) return; locked = true;
  const i = idx - 1, l = leaves[i]; l.style.zIndex = n + i; setDur(l, DUR); l.style.setProperty('--p', 0);
  idx--; setTimeout(() => { l.style.zIndex = n - i; locked = false; }, DUR);
}

// exit
$('bExit').onclick = () => { book.classList.remove('on'); home.classList.add('on'); };

// keyboard
addEventListener('keydown', e => {
  if (!book.classList.contains('on')) return;
  if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowLeft') prev();
  else if (e.key === 'Escape') $('bExit').click();
});

// swipe / drag (flipbook motion)
let g = null;
bs.addEventListener('pointerdown', e => {
  if (locked || e.target.closest('#bExit')) return;
  g = { x: e.clientX, t: performance.now(), d: null, p: 0 };
  bs.setPointerCapture(e.pointerId);
});
bs.addEventListener('pointermove', e => {
  if (!g) return;
  const dx = e.clientX - g.x, W = bs.clientWidth * .9;
  if (!g.d){
    if (Math.abs(dx) < 8) return;
    if (dx < 0 && idx < n - 1) g.d = { i: idx, dir: 1 };
    else if (dx > 0 && idx > 0) g.d = { i: idx - 1, dir: -1 };
    else { g = null; return; }
    g.l = leaves[g.d.i]; g.l.classList.add('drag'); g.l.style.zIndex = n + g.d.i;
  }
  g.p = g.d.dir === 1 ? Math.min(1, Math.max(0, -dx / W)) : 1 - Math.min(1, Math.max(0, dx / W));
  g.l.style.setProperty('--p', g.p);
});
function endDrag(e){
  if (!g) return;
  const s = g; g = null; if (!s.d) return;
  const v = (e.clientX - s.x) / Math.max(1, performance.now() - s.t);
  const { i, dir } = s.d, l = s.l, fwd = dir === 1;
  const commit = fwd ? (s.p > .25 || v < -.5) : (s.p < .75 || v > .5);
  const target = fwd ? (commit ? 1 : 0) : (commit ? 0 : 1);
  l.classList.remove('drag'); locked = true;
  const ms = Math.max(350, Math.abs(target - s.p) * DUR);
  setDur(l, ms); void l.offsetWidth; l.style.setProperty('--p', target);
  if (commit) idx += fwd ? 1 : -1;
  setTimeout(() => { l.style.zIndex = target === 1 ? n + i : n - i; locked = false; }, ms);
}
bs.addEventListener('pointerup', endDrag);
bs.addEventListener('pointercancel', endDrag);
