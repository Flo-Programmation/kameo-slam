// Confettis dessinés sur un canvas au dessus de la page.
import { $ } from './dom.js';

const toile = $('#fx'), ctx = toile.getContext('2d');
const COULEURS = ['#FFC857', '#6C55E0', '#7BF0D6', '#FF7A93', '#12805C'];
let morceaux = [], image;

export function confettis(n = 120) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  toile.width = innerWidth;
  toile.height = innerHeight;
  for (let i = 0; i < n; i++) {
    morceaux.push({
      x: innerWidth / 2, y: innerHeight * .45,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 3,
      r: Math.random() * 6, c: COULEURS[i % 5], vie: 100 + Math.random() * 50,
    });
  }
  cancelAnimationFrame(image);
  boucle();
}

function boucle() {
  ctx.clearRect(0, 0, toile.width, toile.height);
  morceaux = morceaux.filter(m => --m.vie > 0 && m.y < toile.height + 20);
  for (const m of morceaux) {
    m.vy += .4; m.vx *= .98; m.x += m.vx; m.y += m.vy; m.r += .15;
    ctx.save();
    ctx.translate(m.x, m.y);
    ctx.rotate(m.r);
    ctx.scale(1, Math.cos(m.r * 2));
    ctx.fillStyle = m.c;
    ctx.fillRect(-4, -6, 8, 12);
    ctx.restore();
  }
  if (morceaux.length) image = requestAnimationFrame(boucle);
}
