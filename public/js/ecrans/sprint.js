// Sprint : 60 secondes de questions à réponse unique. Une erreur coûte 3 secondes.
import { $, $$, app, clic, esc, melange, peindre } from '../noyau/dom.js';
import { compter, etat, noterCarte, sauver } from '../noyau/etat.js';
import { son, vibrer } from '../noyau/sons.js';
import { eclats } from '../noyau/effets.js';
import { aller } from '../noyau/routeur.js';
import { ICONES } from '../composants/icones.js';
import { kameo } from '../composants/kameo.js';
import { QUESTIONS } from './entrainer.js';

const DUREE = 60;

export function sprint() {
  // d'abord les leçons déjà faites, puis le reste
  const uniques = [...QUESTIONS.values()].filter(x => x.q[2].length === 1);
  const file = [...melange(uniques.filter(x => etat.done[x.lecon.id])), ...melange(uniques.filter(x => !etat.done[x.lecon.id]))];
  let fin = 0, score = 0, combo = 0, rang = 0, horloge, seconde = DUREE;
  const sortir = () => { clearInterval(horloge); aller('entrainer'); };

  peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Quitter">${ICONES.croix}</button></header><main class="corps victoire">${kameo('kt', false, 'surf')}<h1>Prêt ?</h1><p>60 secondes. Une erreur enlève 3 secondes.</p></main><footer class="pied"><div class="actions"><button class="btn" id="go">Partir</button></div></footer></div>`);
  clic('#quit', sortir);
  clic('#go', () => {
    son('lance');
    fin = Date.now() + DUREE * 1000;
    horloge = setInterval(battre, 100);
    poser();
  });

  function battre() {
    if (!$('#temps')) return clearInterval(horloge);
    const reste = (fin - Date.now()) / 1000;
    if (reste <= 0) return arreter();
    const s = Math.ceil(reste);
    $('#temps').textContent = s;
    $('.minuteur').style.setProperty('--p', reste / DUREE);
    if (s !== seconde) { seconde = s; if (s <= 10) { son(s <= 5 ? 'urgence' : 'tic'); $('.minuteur').classList.add('presse'); } }
  }

  function poser() {
    const item = file[rang++ % file.length], [question, choix, [bon]] = item.q, options = melange(choix.map((t, i) => [t, i === bon]));
    peindre(`<div class="lecon course"><header class="haut"><button class="fermer" id="quit" aria-label="Arrêter">${ICONES.croix}</button><div class="minuteur ${seconde <= 10 ? 'presse' : ''}"><b id="temps">${seconde}</b></div><div class="score"><b>${score}</b>${combo >= 3 ? `<span class="combo">${combo} de suite</span>` : ''}</div></header>
      <main class="corps"><h1 class="question">${esc(question)}</h1><div class="options cascade">${options.map(([t], i) => `<button class="opt" data-i="${i}" style="--i:${i}">${esc(t)}</button>`).join('')}</div></main></div>`);
    clic('#quit', sortir);
    battre();
    $$('[data-i]', app).forEach((b, i) => {
      b.onclick = () => {
        $$('[data-i]', app).forEach((x, j) => { x.disabled = true; if (options[j][1]) x.classList.add('right'); });
        const juste = options[i][1];
        if (etat.cartes[item.cle]) noterCarte(item.cle, juste); else if (juste) compter('bonnes');
        if (juste) { score++; combo++; son('ok', combo); eclats(b, 10); } else { combo = 0; fin -= 3000; b.classList.add('wrong'); son('ko'); vibrer([60, 40, 60]); }
        setTimeout(() => { if (b.isConnected && Date.now() < fin) poser(); }, juste ? 260 : 900);
      };
    });
  }

  function arreter() {
    clearInterval(horloge);
    const record = score > etat.record;
    if (record) etat.record = score;
    compter('sprint');
    sauver();
    aller('fin', { xp: Math.min(40, 5 + score * 2), titre: record ? 'Nouveau record !' : 'Temps écoulé', skin: 'kt', detail: `<p>${score} bonne${score > 1 ? 's' : ''} réponse${score > 1 ? 's' : ''}. Record : ${etat.record}.</p>`, apres: () => aller('entrainer') });
  }
}
