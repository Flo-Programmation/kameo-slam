// Fiche d'un thème : l'exemple, la boîte à outils et le réflexe de chaque leçon.
import { clic, esc, peindre } from '../noyau/dom.js';
import { aller } from '../noyau/routeur.js';
import { ICONES } from '../composants/icones.js';
import { outils } from '../composants/aide.js';
import { colorer } from '../composants/couleurs-code.js';
import { bulleKameo } from '../composants/cadre.js';

export function fiche(theme) {
  peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Retour au parcours">${ICONES.croix}</button><b>Fiche du thème</b></header>
    <main class="corps">${bulleKameo(theme.id, `<h1>${esc(theme.nom)}</h1><small>Exemple, boîte à outils et réflexe de chaque leçon.</small>`, 'lit')}
    ${theme.unites.map(u => `<h2>${esc(u.titre)}</h2>${u.lecons.map(l => `<details class="memo"><summary>${esc(l.t)}</summary><pre${theme.texte ? ' class="prose"' : ''}>${colorer(l.x, theme.texte)}</pre>${outils(l.o, theme.texte)}<p><b>Réflexe de pro :</b> ${esc(l.r)}</p></details>`).join('')}`).join('')}</main></div>`);
  clic('#quit', () => aller('parcours', theme.id));
}
