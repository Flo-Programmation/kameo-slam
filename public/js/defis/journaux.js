// Analyse de document : repérer les bonnes lignes, puis conclure.
import { $, $$, app, clic, esc, peindre } from '../noyau/dom.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis } from '../noyau/effets.js';
import { humeur } from '../composants/kameo.js';
import { brancherRappel, mission, rappel } from '../composants/aide.js';
import { boutonContinuer, cadre, effacerVerdict, verdict, volets } from '../composants/cadre.js';

export function journaux(theme, d, { lecon, quitter, reussi }) {
  const lignes = new Set();
  let attaque = -1, indices = 0;
  const gain = () => 50 - indices * 10;
  peindre(cadre({
    avance: 75, info: '<span class="gain" id="gain">50 XP</span>',
    corps: volets(`<h1>${esc(d.titre || 'Analyse de journaux')}</h1>${mission(theme, d, 'loupe')}${rappel(theme, lecon)}`, `<div class="options">${d.lines.map(([texte], i) => `<button class="opt${theme.texte ? '' : ' mono'}" data-i="${i}" aria-pressed="false">${esc(texte)}</button>`).join('')}</div>
      <h2>${esc(d.ask)}</h2><div class="options deux">${d.opts.map((o, i) => `<button class="opt" data-o="${i}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><div id="indices"></div>`),
    pied: '<button id="hint">Indice, −10 XP</button><button class="btn" id="run">Analyser</button>',
  }));
  brancherRappel();
  clic('#quit', quitter);
  $$('[data-i]', app).forEach((b, i) => {
    b.onclick = () => { const retire = lignes.delete(i); if (!retire) lignes.add(i); b.setAttribute('aria-pressed', !retire); effacerVerdict(); son(retire ? 'retire' : 'choix', i); };
  });
  $$('[data-o]', app).forEach((b, i, tous) => {
    b.onclick = () => { attaque = i; tous.forEach(x => x.setAttribute('aria-pressed', x === b)); effacerVerdict(); son('choix', i + 3); };
  });
  clic('#hint', () => {
    $('#indices').insertAdjacentHTML('beforeend', `<div class="tip pop">${esc(d.h[indices++])}</div>`);
    son('indice');
    $('#gain').textContent = `${gain()} XP`;
    if (indices >= 3) $('#hint').disabled = true;
    $('#indices').lastElementChild.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });
  clic('#run', () => {
    const gagne = attaque === d.good && d.lines.every(([, suspecte], i) => suspecte === lignes.has(i));
    verdict(gagne, gagne ? esc(d.why) : '<b>Pas encore.</b> Vérifie les lignes choisies et ta réponse.');
    son(gagne ? 'ok' : 'ko');
    vibrer(gagne ? 30 : [60, 40, 60]);
    humeur(gagne ? 'happy' : 'sad');
    if (gagne) confettis(40);
    if (gagne) boutonContinuer(() => reussi(gain()));
  });
}
