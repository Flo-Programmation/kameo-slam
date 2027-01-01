// Cas client : un personnage parle, le joueur choisit sa réponse.
import { $, $$, app, clic, esc, melange, peindre } from '../noyau/dom.js';
import { son, vibrer } from '../noyau/sons.js';
import { eclats } from '../noyau/effets.js';
import { brancherRappel, mission, rappel } from '../composants/aide.js';
import { boutonContinuer, cadre, verdict, volets } from '../composants/cadre.js';

const IMG = 'img/personnages/';
const QUI = {
  payet: { nom: 'Mme Payet, cabinet comptable', img: 'payet.svg', inquiet: 'payet-inquiete.svg' },
  hoarau: { nom: 'M. Hoarau, commerçant', img: 'hoarau.svg' },
  sarah: { nom: 'Sarah, cheffe d\'équipe', img: 'sarah.svg' },
};

export function dialogue(theme, d, { lecon, quitter, reussi }) {
  const qui = QUI[d.who];
  let n = 0, erreurs = 0, frappe;
  peindre(cadre({
    avance: 70, info: '<span class="gain" id="etape"></span>',
    corps: volets(`<h1>Réponds au client</h1>${mission(theme, d)}${rappel(theme, lecon)}`, `<div class="parle client"><img class="who" id="who" src="${IMG}${qui.img}" alt=""><div class="bulle"><small>${esc(qui.nom)}</small><p id="replique" aria-live="polite"></p></div></div><div class="options cascade" id="reponses"></div>`),
    pied: '',
  }));
  brancherRappel();
  clic('#quit', () => { clearInterval(frappe); quitter(); });

  function dire(texte) {
    clearInterval(frappe);
    const bulle = $('#replique');
    let i = 0;
    frappe = setInterval(() => {
      bulle.textContent = texte.slice(0, i += 2);
      if (i % 6 === 2 && /\p{L}/u.test(texte[i] || '')) son('voix', d.who);
      if (i >= texte.length || !bulle.isConnected) clearInterval(frappe);
    }, 22);
  }

  function etape() {
    $('.bar i').style.width = `${70 + n / d.steps.length * 30}%`;
    if (n >= d.steps.length) {
      $('#etape').textContent = 'Résolu';
      $('#reponses').innerHTML = '';
      dire(d.end);
      verdict(true, '<b>Client satisfait.</b>');
      return boutonContinuer(() => reussi(Math.max(20, 50 - erreurs * 10)));
    }
    const [question, bonne, faux1, retour1, faux2, retour2] = d.steps[n];
    const options = melange([[bonne, ''], [faux1, retour1], [faux2, retour2]]);
    $('#etape').textContent = `${n + 1} / ${d.steps.length}`;
    dire(question);
    $('#reponses').innerHTML = options.map(([t], i) => `<button class="opt" data-a="${i}" style="--i:${i}">${esc(t)}</button>`).join('');
    $$('[data-a]', app).forEach(b => {
      b.onclick = () => {
        const retour = options[b.dataset.a][1], image = $('#who');
        image.classList.remove('sad');
        if (!retour) { image.src = IMG + qui.img; son('ok', n + 1); eclats(image, 16); n++; return etape(); }
        erreurs++;
        b.classList.add('wrong');
        b.disabled = true;
        dire(retour);
        son('ko');
        vibrer([60, 40, 60]);
        if (qui.inquiet) image.src = IMG + qui.inquiet;
        void image.offsetWidth;
        image.classList.add('sad');
      };
    });
  }
  etape();
}
