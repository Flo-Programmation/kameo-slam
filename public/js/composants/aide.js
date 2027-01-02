// Aide affichée en haut de chaque défi : la mission, la façon de faire, le rappel du cours.
import { $, esc } from '../noyau/dom.js';
import { etat, sauver } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { bulleKameo } from './cadre.js';
import { colorer } from './couleurs-code.js';
import { ICONES } from './icones.js';
import { marquer } from './motscles.js';

const COMMENT = {
  sql: ['Regarde les tables, puis ce que tu dois obtenir.', 'Écris ta requête, puis touche Exécuter.', 'Compare ton résultat et corrige.'],
  js: ['Lis les exemples : ta fonction doit donner ces résultats.', 'Complète le code entre les accolades.', 'Touche Exécuter pour lancer les tests.'],
  code: ['Lis la liste des points à écrire.', 'Modifie le code : chaque point se coche pendant la frappe.', 'Quand tout est coché, touche Vérifier.'],
  ordre: ['Touche les étapes, de la première à la dernière.', 'Touche une étape placée pour la reprendre.', 'Quand tout est placé, touche Vérifier.'],
  paires: ['Touche un élément à gauche.', 'Touche celui de droite qui va avec.', 'Une erreur coûte 10 XP, prends ton temps.'],
  trous: ['Le trou violet est le prochain à remplir.', 'Touche un morceau pour le placer.', 'Touche un trou rempli pour le vider.'],
  pick: ['Touche toutes les lignes concernées.', 'Réponds à la question du bas.', 'Touche Analyser.'],
  talk: ['Lis ce que dit le client.', 'Choisis la réponse d\'un bon professionnel.', 'Une mauvaise réponse coûte 10 XP, puis tu réessaies.'],
};

// Le premier paragraphe va dans la bulle, le reste (du code) en dessous.
export function mission(theme, d, pose) {
  const [texte, ...lignes] = (d.e || (theme.texte ? 'Réponds avec les notions du cours.' : 'Aide ce client jusqu\'à résoudre son problème.')).split('\n');
  return `<section class="mission" style="--c:${theme.couleur}"><h2>Ta mission</h2>${d.k === 'talk' ? `<p>${esc(texte)}</p>` : bulleKameo(theme.id, esc(texte), pose)}
    ${lignes.length ? `<pre>${colorer(lignes.join('\n'))}</pre>` : ''}<ol class="comment">${COMMENT[d.k].map(t => `<li>${esc(t)}</li>`).join('')}</ol></section>`;
}

// La boîte à outils : chaque fonction, mot clé ou fait utilisé par le quiz et le défi.
const pre = (code, prose) => `<pre${prose ? ' class="prose"' : ''}>${colorer(code, prose)}</pre>`;
const detail = ([, texte, exemple], prose) => `${esc(texte)}${exemple ? pre(exemple, prose) : ''}`;
export const outils = (liste, prose) => `<dl class="outils${prose ? ' prose' : ''}">${liste.map(o => `<div><dt>${esc(o[0])}</dt><dd>${detail(o, prose)}</dd></div>`).join('')}</dl>`;
// Version courte pour le défi : on touche un nom pour lire son explication.
const outilsPlies = (liste, prose) => `<div class="plies${prose ? ' prose' : ''}">${liste.map(o => `<details><summary>${esc(o[0])}</summary><div>${detail(o, prose)}</div></details>`).join('')}</div>`;

const GRAND = matchMedia('(min-width: 1000px)');
// Le cours de la leçon, ouvert ou fermé selon le dernier choix du joueur.
export const rappel = (theme, lecon) => `<details class="rappel" id="rappel" style="--c:${theme.couleur}" ${etat.rappelOuvert ?? GRAND.matches ? 'open' : ''}><summary>${ICONES.cahier}<span class="grow">Rappel du cours</span></summary>
  <h3>${esc(lecon.t)}</h3>${lecon.k ? `<p class="retenu">${marquer(lecon.k[0], theme, lecon)}</p>` : ''}<ul>${lecon.c.map(p => `<li>${marquer(p, theme, lecon)}</li>`).join('')}</ul><b>Exemple</b>${pre(lecon.x, theme.texte)}<b>Boîte à outils</b> <small>Touche un nom pour le revoir.</small>${outilsPlies(lecon.o, theme.texte)}<p><b>Réflexe de pro :</b> ${esc(lecon.r)}</p></details>`;

export function brancherRappel() {
  $('#rappel summary').onclick = () => { etat.rappelOuvert = !$('#rappel').open; sauver(); son('page'); };
}
