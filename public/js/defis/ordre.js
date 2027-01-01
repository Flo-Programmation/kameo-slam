// Remettre des étapes dans l'ordre : une touche place, une touche retire.
import { $, $$, app, clic, esc, melange } from '../noyau/dom.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis } from '../noyau/effets.js';
import { humeur } from '../composants/kameo.js';
import { boutonContinuer, effacerVerdict, verdict } from '../composants/cadre.js';
import { gainApres, glisser, majGain, poserDefi } from './commun.js';

export function ordre(theme, d, { lecon, quitter, reussi }) {
  let erreurs = 0, depart;
  do depart = melange(d.items.map((t, i) => [t, i])); while (depart.every(([, i], n) => i === n));
  poserDefi(theme, lecon, 'Remets dans l\'ordre', `<ol class="places" id="places" aria-label="Ton ordre"></ol><div class="reserve" id="reserve">${depart.map(([t, i]) => `<button class="opt etiquette" data-p="${i}"><span class="rang"></span><span>${esc(t)}</span></button>`).join('')}</div>`, '<button class="btn" id="run" disabled>Vérifier</button>', 'loupe');
  clic('#quit', quitter);
  const places = $('#places'), reserve = $('#reserve'), tous = $$('.etiquette', app);

  function numeroter() {
    tous.forEach(b => b.classList.remove('wrong', 'right'));
    [...places.children].forEach((li, n) => { $('.rang', li).textContent = n + 1; });
    $('#run').disabled = reserve.children.length > 0;
    effacerVerdict();
  }
  tous.forEach(b => {
    b.onclick = () => {
      const placee = places.contains(b);
      glisser(tous, () => {
        if (placee) { const li = b.parentElement; reserve.append(b); li.remove(); $('.rang', b).textContent = ''; }
        else { const li = document.createElement('li'); li.append(b); places.append(li); }
        numeroter();
      });
      son(placee ? 'retire' : 'choix', places.children.length - 1);
    };
  });
  clic('#run', () => {
    const suite = $$('.etiquette', places), justes = suite.map((b, n) => +b.dataset.p === n), gagne = justes.every(Boolean);
    suite.forEach((b, n) => b.classList.add(justes[n] ? 'right' : 'wrong'));
    son(gagne ? 'ok' : 'ko', 3);
    vibrer(gagne ? 30 : [60, 40, 60]);
    humeur(gagne ? 'happy' : 'sad');
    if (!gagne) { erreurs++; majGain(erreurs); return verdict(false, `<b>${justes.filter(Boolean).length} sur ${suite.length} à la bonne place.</b> Touche une étape pour la reprendre.`); }
    tous.forEach(b => { b.disabled = true; });
    confettis(40);
    verdict(true, esc(d.why || 'Bon ordre.'));
    boutonContinuer(() => reussi(gainApres(erreurs)));
  });
}
