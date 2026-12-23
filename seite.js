const WELTEN = [["Neon District", "Neon District", "#35d6e6", "8 9 20", 0.8, 0.55], ["Industriesektor", "Industrial Sector", "#f2a44e", "8 9 20", 0.9, 0.6], ["Datenwüste", "Data Wastes", "#e8c34c", "8 9 20", 1, 0.7], ["Blutmond", "Blood Moon", "#ff4469", "16 5 16", 1, 0.55], ["Lianenpfad", "Vine Trail", "#45e08e", "4 14 14", 1, 0.75], ["Die Teilung", "The Parting", "#9aabff", "6 9 34", 0.9, 0.75], ["Atlantis", "Atlantis", "#86e4ea", "5 13 24", 1.1, 0.85], ["Geode", "Geode", "#55efb2", "5 12 16", 1.25, 0.9], ["Magma", "Magma", "#ff7142", "16 7 8", 0.9, 0.6], ["Polarlicht", "Aurora", "#66ffc4", "6 14 24", 1.2, 0.95], ["Stratos", "Stratos", "#ffdcb6", "22 20 62", 1.35, 1.05], ["Gewitterfront", "Storm Front", "#c3cde0", "8 9 22", 1.05, 0.75]];
const html = document.documentElement, $ = s => document.querySelector(s);

// Sprache: #de oder #en in der Adresse, sonst die Sprache des Browsers. Gespeichert wird nichts.
const TITEL = { de: 'Neon Ahead – Endless Runner für iPhone und iPad', en: 'Neon Ahead – Endless Runner for iPhone and iPad' };
function sprache(s) { html.lang = s; document.title = TITEL[s]; }
const ausAdresse = () => ({ '#de': 'de', '#en': 'en' })[location.hash];
sprache(ausAdresse() || ((navigator.language || 'de').toLowerCase().startsWith('de') ? 'de' : 'en'));
addEventListener('hashchange', () => { const s = ausAdresse(); if (s) sprache(s); });
$('#sprache').addEventListener('click', () => { const s = html.lang === 'de' ? 'en' : 'de'; history.replaceState(null, '', '#' + s); sprache(s); });

// Bühne: dieselbe Strecke, eine andere Welt
const buehne = $('#buehne'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const bilder = [buehne.querySelector('picture')];
let welt = 0, laeuft = !ruhig.matches, uhr = 0, sichtbar = true;
function bild(i) {
  if (bilder[i]) return bilder[i];
  const p = bilder[0].cloneNode(true); p.className = '';
  p.querySelector('source').srcset = `bilder/welt-${i + 1}-hoch.jpg`; p.querySelector('img').src = `bilder/welt-${i + 1}-quer.jpg`;
  p.style.setProperty('--ton', WELTEN[i][3]); p.style.setProperty('--quer', WELTEN[i][4]); p.style.setProperty('--hoch', WELTEN[i][5]);
  bilder[0].after(p); return bilder[i] = p;
}
async function zeige(i) {
  i = (i + 12) % 12; welt = i;
  const p = bild(i);
  try { await p.querySelector('img').decode(); } catch (e) {}
  if (welt !== i) return;                       // inzwischen weitergewischt
  bilder.forEach(b => b && b.classList.toggle('da', b === p));
  html.style.setProperty('--welt', WELTEN[i][2]);
  document.querySelectorAll('.gruppen button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.w === i)));
  const n = $('#weltname'); n.children[0].textContent = WELTEN[i][0]; n.children[1].textContent = WELTEN[i][1]; n.children[2].textContent = `${i + 1} / 12`;
  bild((i + 1) % 12);                           // die nächste schon laden
}
function takt() { clearInterval(uhr); if (laeuft && sichtbar && !document.hidden) uhr = setInterval(() => zeige(welt + 1), 4200); $('#wechsel').classList.toggle('steht', !laeuft); }
function selbst(i) { laeuft = false; takt(); zeige(i); }
document.querySelectorAll('.gruppen button').forEach(b => b.addEventListener('click', () => selbst(+b.dataset.w)));
$('#zurueck').addEventListener('click', () => selbst(welt - 1));
$('#weiter').addEventListener('click', () => selbst(welt + 1));
$('#wechsel').addEventListener('click', () => { laeuft = !laeuft; takt(); });
addEventListener('keydown', e => { if (!sichtbar || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight') selbst(welt + 1); if (e.key === 'ArrowLeft') selbst(welt - 1); });
let start = null;
buehne.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; });
buehne.addEventListener('pointerup', e => {
  if (!start) return; const dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) selbst(welt + (dx < 0 ? 1 : -1));
});
buehne.addEventListener('pointercancel', () => { start = null; });
new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; takt(); }, { threshold: .3 }).observe(buehne);
document.addEventListener('visibilitychange', takt);
addEventListener('load', () => bild(1)); takt();

// Filme laufen stumm, solange sie zu sehen sind; der Knopf hält sie an
document.querySelectorAll('.film').forEach(f => {
  const v = f.querySelector('video'), k = f.querySelector('.pause'); let will = !ruhig.matches;
  const zeigen = () => k.classList.toggle('steht', v.paused);
  v.addEventListener('play', zeigen); v.addEventListener('pause', zeigen);
  k.addEventListener('click', () => { will = v.paused; will ? v.play() : v.pause(); });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && will) v.play().catch(() => {}); else v.pause(); }, { threshold: .35 }).observe(f);
});
