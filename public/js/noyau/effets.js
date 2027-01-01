// Effets visuels : confettis, éclats, rideau entre deux écrans, compteurs animés.
import { $ } from './dom.js';
import { son } from './sons.js';

const toile = $('#fx'), ctx = toile.getContext('2d');
const COULEURS = ['#FFC857', '#6C55E0', '#7BF0D6', '#FF7A93', '#12A07A', '#5CC3FF'];
let grains = [], image = 0;
export const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

function demarrer() {
  const d = Math.min(devicePixelRatio || 1, 2);
  if (toile.width !== innerWidth * d) { toile.width = innerWidth * d; toile.height = innerHeight * d; }
  ctx.setTransform(d, 0, 0, d, 0, 0);
  if (!image) image = requestAnimationFrame(boucle);
}
function boucle() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  grains = grains.filter(m => --m.vie > 0 && m.y < innerHeight + 30);
  for (const m of grains) {
    m.vy += m.g; m.vx *= m.f; m.vy *= m.f; m.x += m.vx; m.y += m.vy; m.r += m.vr;
    ctx.save();
    ctx.globalAlpha = Math.min(1, m.vie / 18);
    ctx.translate(m.x, m.y);
    ctx.rotate(m.r);
    ctx.fillStyle = m.c;
    if (m.forme === 'rond') { ctx.beginPath(); ctx.arc(0, 0, m.t * Math.min(1, m.vie / 20), 0, 7); ctx.fill(); }
    else if (m.forme === 'etoile') { etoile(m.t); } else { ctx.scale(1, Math.cos(m.r * 2)); ctx.fillRect(-m.t / 2, -m.t * .8, m.t, m.t * 1.6); }
    ctx.restore();
  }
  image = grains.length ? requestAnimationFrame(boucle) : 0;
  if (!image) ctx.clearRect(0, 0, innerWidth, innerHeight);
}
function etoile(t) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? t * .45 : t; ctx.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
  ctx.fill();
}
const alea = (a, b) => a + Math.random() * (b - a);

// Deux canons en bas de l'écran
export function confettis(n = 120) {
  if (calme()) return;
  for (let i = 0; i < n; i++) {
    const gauche = i % 2;
    grains.push({ x: gauche ? -10 : innerWidth + 10, y: innerHeight * .75, vx: (gauche ? 1 : -1) * alea(4, 15), vy: -alea(9, 21), g: .38, f: .985, r: alea(0, 6), vr: alea(-.2, .2), t: alea(6, 11), c: COULEURS[i % 6], forme: i % 5 ? 'papier' : 'etoile', vie: alea(110, 180) });
  }
  demarrer();
}

// Éclats autour d'un élément
export function eclats(el, n = 18, couleur) {
  if (calme() || !el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, v = alea(3, 9);
    grains.push({ x: r.left + r.width / 2 + Math.cos(a) * r.width * .35, y: r.top + r.height / 2 + Math.sin(a) * r.height * .35, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: .22, f: .94, r: 0, vr: alea(-.3, .3), t: alea(3, 7), c: couleur || COULEURS[i % 6], forme: i % 3 ? 'rond' : 'etoile', vie: alea(28, 52) });
  }
  demarrer();
}

// Attend une animation, sans jamais dépasser ms : un téléphone en veille les met en pause.
export const auPlus = (animation, ms) => Promise.race([animation.finished.catch(() => {}), new Promise(ok => { setTimeout(ok, ms); })]);

// Rideau rond qui part d'un bouton, change l'écran, puis s'ouvre
export function rideau(el, couleur, changer) {
  if (calme()) return changer();
  const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const d = document.createElement('div');
  d.className = 'rideau';
  d.style.cssText = `--rx:${x}px;--ry:${y}px;background:${couleur}`;
  document.body.append(d);
  son('lance');
  auPlus(d.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(150vmax at ${x}px ${y}px)` }], { duration: 430, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards' }), 800)
    .then(() => {
      changer();
      return auPlus(d.animate([{ transform: 'none', borderRadius: '0' }, { transform: 'translateY(-105%)', borderRadius: '0 0 50% 50%' }], { duration: 420, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' }), 800);
    }).finally(() => d.remove());
}

// Fait grimper un nombre de 0 à sa valeur
export function grimper(el, valeur, avant = '', duree = 900) {
  if (!el) return;
  if (calme()) { el.textContent = avant + valeur; return; }
  const t0 = performance.now();
  let dernier = -1;
  (function pas(t) {
    if (!el.isConnected) return;
    const p = Math.min(1, Math.max(0, (t - t0) / duree)), n = Math.round(valeur * (1 - (1 - p) ** 3));
    if (n !== dernier) { el.textContent = avant + n; if (n % Math.max(1, Math.round(valeur / 8)) === 0) son('piece', Math.min(8, Math.round(p * 8))); dernier = n; }
    if (p < 1) requestAnimationFrame(pas);
  })(t0);
}
