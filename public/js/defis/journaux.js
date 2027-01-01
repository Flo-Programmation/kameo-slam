// Analyse de journaux : repérer les lignes suspectes et nommer l'attaque.
import { $, $$, app, clic, esc, peindre } from '../noyau/dom.js';
import { son, vibrer } from '../noyau/sons.js';
import { humeur } from '../composants/kameo.js';
import { boutonContinuer, bulleKameo, cadre, effacerVerdict, verdict } from '../composants/cadre.js';

export function journaux(theme, d, { quitter, reussi }) {
  const lignes = new Set();
  let attaque = -1, indices = 0;
  const gain = () => 50 - indices * 10;
  peindre(cadre({
    avance: 75, info: '<span class="gain" id="gain">50 XP</span>',
    corps: `<h1>Analyse de journaux</h1>${bulleKameo(theme.id, esc(d.e))}
      <div class="options">${d.lines.map(([texte], i) => `<button class="opt mono" data-i="${i}" aria-pressed="false">${esc(texte)}</button>`).join('')}</div>
      <h2>${esc(d.ask)}</h2><div class="options deux">${d.opts.map((o, i) => `<button class="opt" data-o="${i}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><div id="indices"></div>`,
    pied: '<button id="hint">Indice, −10 XP</button><button class="btn" id="run">Analyser</button>',
  }));
  clic('#quit', quitter);
  $$('[data-i]', app).forEach((b, i) => {
    b.onclick = () => { lignes.has(i) ? lignes.delete(i) : lignes.add(i); b.setAttribute('aria-pressed', lignes.has(i)); effacerVerdict(); son('tap'); };
  });
  $$('[data-o]', app).forEach((b, i, tous) => {
    b.onclick = () => { attaque = i; tous.forEach(x => x.setAttribute('aria-pressed', x === b)); effacerVerdict(); son('tap'); };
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
    verdict(gagne, gagne ? esc(d.why) : '<b>Pas encore.</b> Vérifie les lignes choisies et le type d\'attaque.');
    son(gagne ? 'ok' : 'ko');
    vibrer(gagne ? 30 : [60, 40, 60]);
    humeur(gagne ? 'happy' : 'sad');
    if (gagne) boutonContinuer(() => reussi(gain()));
  });
}
