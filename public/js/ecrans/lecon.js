// Enchaîne cours, quiz et défi, et reprend à l'étape atteinte.
import { $, $$, app, clic, esc, peindre } from '../noyau/dom.js';
import { ajouterCarte, compter, etat, sauver } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { ICONES } from '../composants/icones.js';
import { bulleKameo, cadre, volets } from '../composants/cadre.js';
import { outils } from '../composants/aide.js';
import { marquer, pastilles } from '../composants/motscles.js';
import { colorer } from '../composants/couleurs-code.js';
import { SOURCES } from '../donnees/outils.js';
import { defi } from '../defis/index.js';
import { quiz } from './quiz.js';

const quitter = () => { son('passe'); aller('parcours'); };
const SOURCE_THEME = { cyber: 'anssi', sql: 'mysql', web: 'mdn', php: 'php', java: 'java', kt: 'kotlin', it: 'rncp', cejm: 'cejm', cge: 'boCge' };

function avancer(lecon, etape) {
  if (etat.done[lecon.id]) return;
  etat.etapes[lecon.id] = etape;
  sauver();
}

export function lecon(theme, l) {
  const etape = etat.done[l.id] ? 0 : etat.etapes[l.id] || 0;
  [cours, lancerQuiz, lancerDefi][etape](theme, l);
}

const PAR_BLOC = 3, GRAND = matchMedia('(min-width: 1000px)');

// Le cours se dévoile bloc par bloc : définition, idées, explication, exemple, boîte à outils, réflexe.
function cours(theme, l) {
  const [nom, url] = SOURCES[l.s || SOURCE_THEME[theme.id]];
  const boites = [];
  for (let i = 0; i < l.o.length; i += PAR_BLOC) boites.push(l.o.slice(i, i + PAR_BLOC));
  const m = p => marquer(p, theme, l), [def, pourquoi, reel, piege] = l.k || [];
  const idees = [
    def && `<div class="bloc retenir" style="--c:${theme.couleur}"><h2>${ICONES.signet}À retenir</h2><p>${m(def)}</p></div>`,
    ...l.c.map((p, i) => `<div class="bloc idee" style="--c:${theme.couleur}"><span class="numero">${i + 1}</span><p>${m(p)}</p></div>`),
    pourquoi && `<div class="bloc notion" style="--c:${theme.couleur}"><h2>${ICONES.ampoule}Comprendre</h2><p>${m(pourquoi)}</p></div>`,
  ].filter(Boolean);
  const exemples = [
    reel && `<div class="bloc notion reel"><h2>${ICONES.valise}En vrai</h2><p>${m(reel)}</p></div>`,
    `<div class="bloc"><h2 class="petit">Exemple</h2><pre class="exemple${theme.texte ? ' prose' : ''}" style="--c:${theme.couleur}">${colorer(l.x, theme.texte)}</pre></div>`,
    ...boites.map((b, i) => `<div class="bloc boite-outils" style="--c:${theme.couleur}"><h2>Boîte à outils${boites.length > 1 ? ` ${i + 1} / ${boites.length}` : ''}</h2>${i ? '' : '<p class="note">Tout ce qui sert au quiz et au défi est ici.</p>'}${outils(b, theme.texte)}</div>`),
    piege && `<div class="bloc notion piege"><h2>${ICONES.alerte}Le piège</h2><p>${m(piege)}</p></div>`,
  ].filter(Boolean);
  const reflexe = `<div class="bloc reflexe">${bulleKameo(theme.id, `<b>Réflexe de pro :</b> ${m(l.r)}`, 'lit')}<div class="mots-lecon" style="--c:${theme.couleur}"><h2 class="petit">Les mots de la leçon</h2><div>${pastilles(theme, l)}</div></div><a class="source" href="${url}" target="_blank" rel="noopener">${ICONES.lien} ${esc(nom)}</a></div>`;
  peindre(cadre({ avance: 4, corps: volets(`<small class="surtitre" style="color:${theme.couleur}">Cours rapide</small><h1>${esc(l.t)}</h1>${idees.join('')}${reflexe}`, exemples.join(''), 'etude'), pied: '<button class="btn" id="go">Continuer</button>' }));
  clic('#quit', quitter);
  // Le réflexe arrive en dernier. Sur ordinateur, les idées et l'exemple sont là dès le départ.
  const tous = [...$$('.bloc:not(.reflexe)', app), $('.reflexe')];
  let vus = GRAND.matches ? idees.length + 1 : 1;
  tous.slice(vus).forEach(b => { b.hidden = true; });
  clic('#go', () => {
    if (vus === tous.length) { son('passe'); avancer(l, 1); return lancerQuiz(theme, l); }
    const b = tous[vus++];
    b.hidden = false;
    b.classList.add('arrive');
    son(vus === tous.length ? 'page' : 'choix', vus);
    b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    $('.bar i').style.width = `${4 + vus / tous.length * 11}%`;
    if (vus === tous.length) $('#go').textContent = 'Passer au quiz';
  });
}

function lancerQuiz(theme, l) {
  quiz({
    liste: l.q.map((q, i) => ({ q, cle: `${l.id}:${i}`, skin: theme.id })), debut: 15, fin: 65, quitter,
    apres: () => { avancer(l, 2); lancerDefi(theme, l); },
  });
}

function lancerDefi(theme, l) {
  defi(theme, l, {
    quitter,
    reussi: xp => {
      const nouvelle = !etat.done[l.id];
      etat.done[l.id] = 1;
      delete etat.etapes[l.id];
      compter('lecons');
      l.q.forEach((_, i) => ajouterCarte(`${l.id}:${i}`));
      aller('fin', { xp: nouvelle ? 20 + xp : 5, titre: 'Leçon réussie', skin: theme.id, apres: () => aller('parcours') });
    },
  });
}
