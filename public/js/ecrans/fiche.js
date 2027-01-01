// Fiche d'un thème : l'exemple et le réflexe de chaque leçon.
import { clic, esc, peindre } from '../noyau/dom.js';
import { aller } from '../noyau/routeur.js';
import { ICONES } from '../composants/icones.js';
import { bulleKameo } from '../composants/cadre.js';

export function fiche(theme) {
  peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Retour au parcours">${ICONES.croix}</button><b>Fiche du thème</b></header>
    <main class="corps">${bulleKameo(theme.id, `<h1>${esc(theme.nom)}</h1>`)}
    ${theme.lecons.map(l => `<details class="memo"><summary>${esc(l.t)}</summary><pre>${esc(l.x)}</pre><p><b>Réflexe de pro :</b> ${esc(l.r)}</p></details>`).join('')}</main></div>`);
  clic('#quit', () => aller('parcours', theme.id));
}
