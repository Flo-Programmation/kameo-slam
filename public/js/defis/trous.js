// Code à trous : on place des morceaux dans un extrait réel.
import { $, $$, app, clic, esc, melange } from '../noyau/dom.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis } from '../noyau/effets.js';
import { humeur } from '../composants/kameo.js';
import { boutonContinuer, effacerVerdict, verdict } from '../composants/cadre.js';
import { colorer } from '../composants/couleurs-code.js';
import { gainApres, majGain, poserDefi } from './commun.js';

// [[réponse]] : le contenu va jusqu'au dernier crochet double qui ferme, pour accepter Produit[]
export const TROU = /\[\[((?:\[\]|[^\]])+(?:\[\])?)\]\]/g;
export const reponses = texte => [...texte.matchAll(TROU)].map(m => m[1]);

export function trous(theme, d, { lecon, quitter, reussi }) {
  let erreurs = 0, actif = 0, n = 0;
  const attendu = reponses(d.texte), pieces = melange([...attendu, ...d.pieges]), mis = Array(attendu.length).fill(null);
  const morceaux = d.texte.split(TROU).map((t, i) => i % 2 ? `<button class="trou" data-t="${n++}" aria-label="Trou ${n}"></button>` : colorer(t, theme.texte)).join('');
  poserDefi(theme, lecon, theme.texte ? 'Complète le texte' : 'Complète le code', `<div class="terminal"><label>${esc(d.lang)}</label><pre class="atrous${theme.texte ? ' prose' : ''}">${morceaux}</pre></div><div class="pieces" id="pieces">${pieces.map((p, i) => `<button class="piece${theme.texte ? '' : ' mono'}" data-p="${i}">${esc(p)}</button>`).join('')}</div>`, '<button class="btn" id="run" disabled>Vérifier</button>', 'code');
  clic('#quit', quitter);
  const cases = $$('.trou', app), boutons = $$('.piece', app);

  function dessiner() {
    cases.forEach((c, i) => {
      c.textContent = mis[i] === null ? '' : pieces[mis[i]];
      c.classList.toggle('actif', i === actif);
      c.classList.toggle('rempli', mis[i] !== null);
      c.classList.remove('right', 'wrong');
    });
    boutons.forEach((b, i) => { b.disabled = mis.includes(i); });
    $('#run').disabled = mis.includes(null);
    effacerVerdict();
  }
  const suivant = () => { const v = mis.findIndex((m, i) => m === null && i >= actif); actif = v >= 0 ? v : mis.indexOf(null); };
  cases.forEach((c, i) => { c.onclick = () => { const vide = mis[i] === null; mis[i] = null; actif = i; son(vide ? 'tap' : 'retire', i % 5); dessiner(); }; });
  boutons.forEach((b, i) => { b.onclick = () => { if (actif < 0) return; mis[actif] = i; son('pose'); suivant(); dessiner(); }; });
  dessiner();

  clic('#run', () => {
    const justes = mis.map((m, i) => pieces[m] === attendu[i]), gagne = justes.every(Boolean);
    cases.forEach((c, i) => { c.classList.remove('actif'); c.classList.add(justes[i] ? 'right' : 'wrong'); });
    son(gagne ? 'ok' : 'ko', 3);
    vibrer(gagne ? 30 : [60, 40, 60]);
    humeur(gagne ? 'happy' : 'sad');
    if (!gagne) { erreurs++; majGain(erreurs); return verdict(false, `<b>${justes.filter(Boolean).length} sur ${attendu.length} justes.</b> Touche un trou rouge pour le vider.`); }
    cases.forEach(c => { c.disabled = true; });
    boutons.forEach(b => { b.disabled = true; });
    confettis(40);
    verdict(true, esc(d.why || 'Tout est juste.'));
    boutonContinuer(() => reussi(gainApres(erreurs)));
  });
}
