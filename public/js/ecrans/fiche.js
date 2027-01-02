// Fiche d'un thème : le cours complet, l'exemple, la boîte à outils et le réflexe de chaque leçon.
import { clic, esc, peindre } from '../noyau/dom.js';
import { aller } from '../noyau/routeur.js';
import { ICONES } from '../composants/icones.js';
import { outils } from '../composants/aide.js';
import { colorer } from '../composants/couleurs-code.js';
import { bulleKameo } from '../composants/cadre.js';
import { enGras, marquer } from '../composants/motscles.js';

export function fiche(theme) {
  peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Retour au parcours">${ICONES.croix}</button><b>Fiche du thème</b></header>
    <main class="corps">${bulleKameo(theme.id, `<h1>${esc(theme.nom)}</h1><small>Le cours complet de chaque leçon. Touche un mot surligné pour sa définition.</small>`, 'lit')}
    <p class="presentation" style="--c:${theme.couleur}">${enGras(theme.intro)}</p>
    ${theme.unites.map(u => `<h2>${esc(u.titre)}</h2><p class="presentation" style="--c:${theme.couleur}">${enGras(u.but)}</p>${u.lecons.map(l => `<details class="memo"><summary>${esc(l.t)}</summary>${l.k ? `<p class="retenu" style="--c:${theme.couleur}">${marquer(l.k[0], theme, l)}</p>` : ''}${[...l.c, ...(l.k ? [l.k[1]] : [])].map(p => `<p style="--c:${theme.couleur}">${marquer(p, theme, l)}</p>`).join('')}<pre${theme.texte ? ' class="prose"' : ''}>${colorer(l.x, theme.texte)}</pre>${outils(l.o, theme.texte)}${l.k ? `<p><b>En vrai :</b> ${marquer(l.k[2], theme, l)}</p><p><b>Le piège :</b> ${marquer(l.k[3], theme, l)}</p>` : ''}<p><b>Réflexe de pro :</b> ${esc(l.r)}</p></details>`).join('')}`).join('')}</main></div>`);
  clic('#quit', () => aller('parcours', theme.id));
}
