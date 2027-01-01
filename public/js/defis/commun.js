// Partagé par les défis à manipuler : ordre, paires, trous.
import { $, esc, peindre } from '../noyau/dom.js';
import { calme } from '../noyau/effets.js';
import { bulleKameo, cadre } from '../composants/cadre.js';

// Chaque erreur coûte 10 XP, avec un minimum de 10.
export const gainApres = erreurs => Math.max(10, 50 - erreurs * 10);

export function poserDefi(theme, titre, enonce, corps, pied, pose) {
  const [texte, ...lignes] = enonce.split('\n');
  peindre(cadre({
    avance: 75, info: '<span class="gain" id="gain">50 XP</span>', pied,
    corps: `<h1>${titre}</h1>${bulleKameo(theme.id, esc(texte), pose)}${lignes.length ? `<pre>${esc(lignes.join('\n'))}</pre>` : ''}${corps}`,
  }));
}
export const majGain = erreurs => { $('#gain').textContent = `${gainApres(erreurs)} XP`; };

// Anime le déplacement des éléments après un changement dans la page (technique FLIP).
export function glisser(elements, changer) {
  const avant = new Map(elements.map(e => [e, e.getBoundingClientRect()]));
  changer();
  if (calme()) return;
  for (const [e, a] of avant) {
    if (!e.isConnected) continue;
    const b = e.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px) scale(1.04)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  }
}
