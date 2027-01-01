// Révision : 10 questions tirées des erreurs, sinon des leçons réussies.
import { clic, melange, peindre } from '../noyau/dom.js';
import { etat } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { LECONS } from '../donnees/index.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';
import { bulleKameo } from '../composants/cadre.js';
import { quiz } from './quiz.js';

const XP_REVISION = 15;

function questions() {
  const toutes = LECONS.flatMap(({ lecon, theme }) => lecon.q.map((q, i) => ({ q, cle: `${lecon.id}:${i}`, skin: theme.id, faite: !!etat.done[lecon.id] })));
  const ratees = toutes.filter(x => etat.errors[x.cle]);
  return { ratees, liste: ratees.length ? ratees : toutes.filter(x => x.faite) };
}

export function reviser() {
  const { ratees, liste } = questions(), n = ratees.length;
  const texte = n ? `${n} question${n > 1 ? 's' : ''} à revoir. On les reprend ?` : liste.length ? 'Aucune erreur en attente. On révise au hasard ?' : 'Termine une première leçon, ses questions arriveront ici.';
  peindre(pagePrincipale('reviser', `<h1>Réviser</h1>${bulleKameo('php', texte)}
    <button class="btn" id="go" ${liste.length ? '' : 'disabled'}>Lancer la révision, +${XP_REVISION} XP</button>`));
  brancherBarres();
  clic('#go', () => {
    son('tap');
    quiz({
      liste: melange(liste).slice(0, 10), debut: 0, fin: 100,
      apres: () => aller('fin', { xp: XP_REVISION, titre: 'Révision terminée', apres: reviser }),
      quitter: reviser,
    });
  });
}
