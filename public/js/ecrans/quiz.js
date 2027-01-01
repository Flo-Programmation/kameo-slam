// Quiz à une ou plusieurs réponses. Une question ratée revient à la fin.
import { $, $$, app, clic, esc, melange, peindre } from '../noyau/dom.js';
import { etat, sauver } from '../noyau/etat.js';
import { son, vibrer } from '../noyau/sons.js';
import { humeur } from '../composants/kameo.js';
import { bulleKameo, cadre, verdict } from '../composants/cadre.js';

// debut et fin : bornes de la barre de progression, en pourcentage.
export function quiz({ liste, debut, fin, apres, quitter }) {
  const file = melange(liste), total = file.length;
  let justes = 0;
  suivante();

  function suivante() {
    if (!file.length) return apres();
    const item = file.shift(), [question, choix, bons] = item.q;
    const options = melange(choix.map((texte, i) => ({ texte, bon: bons.includes(i) }))), choisis = new Set();
    peindre(cadre({
      avance: debut + justes / total * (fin - debut),
      corps: `<h1>Choisis la ou les bonnes réponses</h1>${bulleKameo(item.skin, esc(question))}
        <div class="options">${options.map((o, i) => `<button class="opt" data-i="${i}" aria-pressed="false">${esc(o.texte)}</button>`).join('')}</div>`,
      pied: '<button class="btn" id="check" disabled>Vérifier</button>',
    }));
    clic('#quit', quitter);
    const boutons = $$('[data-i]', app);
    boutons.forEach((b, i) => {
      b.onclick = () => {
        choisis.has(i) ? choisis.delete(i) : choisis.add(i);
        b.setAttribute('aria-pressed', choisis.has(i));
        $('#check').disabled = !choisis.size;
        son('tap');
      };
    });
    clic('#check', () => {
      const gagne = options.every((o, i) => o.bon === choisis.has(i));
      boutons.forEach((b, i) => {
        b.disabled = true;
        if (options[i].bon) b.classList.add('right');
        else if (choisis.has(i)) b.classList.add('wrong');
      });
      if (gagne) { justes++; delete etat.errors[item.cle]; } else { etat.errors[item.cle] = 1; file.push(item); }
      sauver();
      son(gagne ? 'ok' : 'ko');
      vibrer(gagne ? 30 : [60, 40, 60]);
      humeur(gagne ? 'happy' : 'sad');
      verdict(gagne, gagne ? '<b>Bien joué !</b>' : `<b>Bonne réponse :</b> ${options.filter(o => o.bon).map(o => esc(o.texte)).join(', ')}. La question reviendra.`);
      const b = $('#check');
      b.textContent = 'Continuer';
      b.classList.add(gagne ? 'ok' : 'ko');
      b.onclick = suivante;
    });
  }
}
