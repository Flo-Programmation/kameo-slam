// Enchaîne cours, quiz et défi, et reprend à l'étape atteinte.
import { clic, esc, peindre } from '../noyau/dom.js';
import { etat, sauver } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { bulleKameo, cadre } from '../composants/cadre.js';
import { defi } from '../defis/index.js';
import { quiz } from './quiz.js';

const quitter = () => aller('parcours');

function avancer(lecon, etape) {
  if (etat.done[lecon.id]) return;
  etat.etapes[lecon.id] = etape;
  sauver();
}

export function lecon(theme, l) {
  const etape = etat.done[l.id] ? 0 : etat.etapes[l.id] || 0;
  [cours, lancerQuiz, lancerDefi][etape](theme, l);
}

function cours(theme, l) {
  peindre(cadre({
    avance: 6,
    corps: `<small class="surtitre" style="color:${theme.couleur}">Cours rapide</small><h1>${esc(l.t)}</h1>${l.c.map(p => `<p>${esc(p)}</p>`).join('')}<pre>${esc(l.x)}</pre>${bulleKameo(theme.id, `<b>Réflexe de pro :</b> ${esc(l.r)}`)}`,
    pied: '<button class="btn" id="go">Passer au quiz</button>',
  }));
  clic('#quit', quitter);
  clic('#go', () => { son('tap'); avancer(l, 1); lancerQuiz(theme, l); });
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
      aller('fin', { xp: nouvelle ? 20 + xp : 5, titre: 'Leçon réussie', skin: theme.id, apres: quitter });
    },
  });
}
