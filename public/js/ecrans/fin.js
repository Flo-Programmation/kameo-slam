// Écran de victoire : XP, série, niveau, puis quêtes et trophées gagnés.
import { $, $$, app, clic, esc, peindre } from '../noyau/dom.js';
import { etat, gagner, niveau, serie, XP_NIVEAU } from '../noyau/etat.js';
import { bilan } from '../noyau/quetes.js';
import { son, vibrer } from '../noyau/sons.js';
import { calme, confettis, grimper } from '../noyau/effets.js';
import { ICONES } from '../composants/icones.js';
import { humeur, kameo } from '../composants/kameo.js';

export function fin({ xp, titre, skin = 'home', apres, detail = '' }) {
  const avant = niveau(), serieAvant = etat.days.length;
  gagner(xp);
  const nouvelles = bilan(), monte = niveau() > avant, premierDuJour = etat.days.length > serieAvant, reste = etat.xp % XP_NIVEAU;
  peindre(`<div class="lecon ${monte ? 'sacre' : ''}"><div class="rayons"></div><main class="corps victoire">${monte ? `<div class="medaille"><span>${niveau()}</span></div>` : kameo(skin, false, 'trophee')}
    <h1 class="titre">${[...(monte ? `Niveau ${niveau()} !` : titre)].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('')}</h1>${detail}
    <dl class="chiffres cascade"><div style="--i:0">${ICONES.eclair}<dd id="gagne">+${xp}</dd><dt>XP</dt></div><div style="--i:1" class="${premierDuJour ? 'chaud' : ''}">${ICONES.flamme}<dd>${serie()}</dd><dt>${premierDuJour ? 'série, +1 jour' : 'série'}</dt></div><div style="--i:2">${ICONES.etoile}<dd>${niveau()}</dd><dt>niveau</dt></div></dl>
    <div class="ligne"><div class="bar"><i id="jauge" style="width:${calme() ? reste / XP_NIVEAU * 100 : 0}%"></i></div><small>${reste} / ${XP_NIVEAU} XP</small></div>
    ${nouvelles.length ? `<ul class="gains">${nouvelles.map((n, i) => `<li style="--i:${i}">${ICONES[n.type === 'trophee' ? 'coupe' : 'quetes']}<div><b>${esc(n.texte)}</b><small>${n.type === 'trophee' ? 'Trophée : ' : ''}${esc(n.detail)}</small></div></li>`).join('')}</ul>` : ''}</main>
    <footer class="pied"><div class="actions"><button class="btn" id="go">Continuer</button></div></footer></div>`);
  son(monte ? 'niveau' : 'gagne');
  vibrer([40, 40, 90]);
  humeur('party');
  confettis(monte ? 240 : 120);
  grimper($('#gagne'), xp, '+');
  setTimeout(() => { const j = $('#jauge'); if (j) j.style.width = `${reste / XP_NIVEAU * 100}%`; }, 350);
  $$('.gains li', app).forEach((li, i) => setTimeout(() => { if (li.isConnected) son(nouvelles[i].type === 'trophee' ? 'trophee' : 'quete'); }, 1300 + i * 650));
  clic('#go', () => { son('tap'); apres(); });
}
