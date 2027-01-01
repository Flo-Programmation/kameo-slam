// Écran de victoire : XP gagnés et passage de niveau.
import { clic, peindre } from '../noyau/dom.js';
import { etat, gagner, niveau, serie, XP_NIVEAU } from '../noyau/etat.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis } from '../noyau/effets.js';
import { ICONES } from '../composants/icones.js';
import { humeur, kameo } from '../composants/kameo.js';

export function fin({ xp, titre, skin = 'home', apres }) {
  const monte = gagner(xp), reste = etat.xp % XP_NIVEAU;
  peindre(`<div class="lecon"><main class="corps victoire">${kameo(skin)}<h1 class="pop">${monte ? `Niveau ${niveau()} !` : titre}</h1>
    <dl class="chiffres"><div>${ICONES.eclair}<dd>+${xp}</dd><dt>XP</dt></div><div>${ICONES.flamme}<dd>${serie()}</dd><dt>série</dt></div><div>${ICONES.etoile}<dd>${niveau()}</dd><dt>niveau</dt></div></dl>
    <div class="ligne"><div class="bar"><i style="width:${reste / XP_NIVEAU * 100}%"></i></div><small>${reste} / ${XP_NIVEAU} XP</small></div></main>
    <footer class="pied"><div class="actions"><button class="btn" id="go">Continuer</button></div></footer></div>`);
  son(monte ? 'niveau' : 'gagne');
  vibrer([40, 40, 90]);
  humeur('party');
  confettis(monte ? 220 : 110);
  clic('#go', apres);
}
