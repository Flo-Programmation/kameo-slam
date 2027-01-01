// Relier deux colonnes : une touche à gauche, une touche à droite.
import { $$, app, clic, esc, melange } from '../noyau/dom.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis, eclats } from '../noyau/effets.js';
import { humeur } from '../composants/kameo.js';
import { boutonContinuer, effacerVerdict, verdict } from '../composants/cadre.js';
import { gainApres, majGain, poserDefi } from './commun.js';

export function paires(theme, d, { lecon, quitter, reussi }) {
  let erreurs = 0, faits = 0, choix = null;
  const cote = (c, n) => melange(d.couples.map((p, i) => [p[c], i])).map(([t, i]) => `<button class="opt" data-c="${n}" data-p="${i}" aria-pressed="false">${esc(t)}</button>`).join('');
  poserDefi(theme, lecon, 'Relie les paires', `<div class="colonnes"><div>${cote(0, 0)}</div><div>${cote(1, 1)}</div></div>`, '', 'chasse');
  clic('#quit', quitter);
  const libre = () => $$('[data-p]:not(:disabled)', app);
  libre().forEach(b => {
    b.onclick = () => {
      effacerVerdict();
      libre().forEach(x => x.classList.remove('wrong'));
      if (!choix || choix.dataset.c === b.dataset.c) {
        const meme = choix === b;
        choix?.setAttribute('aria-pressed', 'false');
        choix = meme ? null : b;
        b.setAttribute('aria-pressed', !meme);
        return son('choix', +b.dataset.p);
      }
      const autre = choix;
      choix = null;
      autre.setAttribute('aria-pressed', 'false');
      if (autre.dataset.p === b.dataset.p) {
        [autre, b].forEach(x => { x.classList.add('right', `lien${faits}`); x.disabled = true; eclats(x, 8); });
        son('relie', faits++);
        if (faits === d.couples.length) {
          humeur('happy');
          confettis(40);
          verdict(true, esc(d.why || 'Toutes les paires sont reliées.'));
          boutonContinuer(() => reussi(gainApres(erreurs)));
        }
      } else {
        erreurs++;
        majGain(erreurs);
        [autre, b].forEach(x => x.classList.add('wrong'));
        son('ko');
        vibrer([60, 40, 60]);
        humeur('sad');
      }
    };
  });
}
