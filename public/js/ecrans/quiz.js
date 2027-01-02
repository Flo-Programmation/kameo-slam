// Quiz à une ou plusieurs réponses. Une question ratée revient à la fin.
import { $, $$, app, clic, esc, melange, peindre } from '../noyau/dom.js';
import { compter, etat, noterCarte, sauver } from '../noyau/etat.js';
import { son, vibrer } from '../noyau/sons.js';
import { eclats } from '../noyau/effets.js';
import { humeur, NOMS_POSES } from '../composants/kameo.js';
import { bulleKameo, cadre, verdict } from '../composants/cadre.js';

const BRAVOS = ['Bien joué !', 'Exact !', 'Dans le mille !', 'Propre !', 'Tu maîtrises !', 'Oui !'];
const POSES = NOMS_POSES.filter(p => !['trophee', 'dort', 'camouflage'].includes(p));

// debut et fin : bornes de la barre de progression, en pourcentage.
export function quiz({ liste, debut, fin, apres, quitter, revision = false }) {
  const file = melange(liste), total = file.length, poses = melange(POSES);
  let justes = 0, combo = 0, fautes = 0, vues = 0;
  suivante();

  function suivante() {
    if (!file.length) {
      if (!fautes && !revision) { etat.stats.parfaites++; compter('parfaites'); sauver(); }
      return apres({ fautes });
    }
    const item = file.shift(), [question, choix, bons] = item.q;
    const options = melange(choix.map((texte, i) => ({ texte, bon: bons.includes(i) }))), choisis = new Set();
    peindre(cadre({
      avance: debut + justes / total * (fin - debut),
      info: combo >= 2 ? `<span class="combo">${combo} de suite</span>` : '',
      corps: `<h1>${item.titre ? item.titre : bons.length > 1 ? 'Choisis les bonnes réponses' : 'Choisis la ou les bonnes réponses'}</h1>${bulleKameo(item.skin, esc(question), poses[vues++ % poses.length])}
        <div class="options cascade">${options.map((o, i) => `<button class="opt" data-i="${i}" aria-pressed="false" style="--i:${i}">${esc(o.texte)}</button>`).join('')}</div>`,
      pied: '<button class="btn" id="check" disabled>Vérifier</button>',
    }));
    clic('#quit', quitter);
    const boutons = $$('[data-i]', app);
    boutons.forEach((b, i) => {
      b.onclick = () => {
        const retire = choisis.delete(i);
        if (!retire) choisis.add(i);
        b.setAttribute('aria-pressed', !retire);
        $('#check').disabled = !choisis.size;
        son(retire ? 'retire' : 'choix', i);
      };
    });
    clic('#check', () => {
      const gagne = options.every((o, i) => o.bon === choisis.has(i));
      boutons.forEach((b, i) => {
        b.disabled = true;
        if (options[i].bon) { b.classList.add('right'); if (gagne) eclats(b, 14); } else if (choisis.has(i)) b.classList.add('wrong');
      });
      noterCarte(item.cle, gagne);
      if (revision) compter('cartes');
      if (gagne) { justes++; combo++; } else { combo = 0; fautes++; file.push(item); }
      sauver();
      son(gagne ? 'ok' : 'ko', combo);
      if (combo === 3 || combo === 5 || combo === 8) setTimeout(() => son('combo', combo), 260);
      vibrer(gagne ? 30 : [60, 40, 60]);
      humeur(gagne ? 'happy' : 'sad');
      if (gagne) $('.bar i').style.width = `${debut + justes / total * (fin - debut)}%`;
      verdict(gagne, gagne ? `<b>${combo >= 3 ? `${combo} de suite, continue !` : BRAVOS[vues % BRAVOS.length]}</b>` : `<b>Bonne réponse :</b> ${options.filter(o => o.bon).map(o => esc(o.texte)).join(', ')}. La question reviendra.`);
      const b = $('#check');
      b.textContent = 'Continuer';
      b.classList.add(gagne ? 'ok' : 'ko');
      b.onclick = () => { son('passe'); suivante(); };
    });
  }
}
