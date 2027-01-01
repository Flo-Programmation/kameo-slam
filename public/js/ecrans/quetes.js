// Quêtes du jour et trophées.
import { esc, peindre } from '../noyau/dom.js';
import { etat } from '../noyau/etat.js';
import { JOKERS_MAX, quetesDuJour, TROPHEES, XP_QUETE } from '../noyau/quetes.js';
import { ICONES } from '../composants/icones.js';
import { kameo } from '../composants/kameo.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';

export function quetes() {
  const liste = quetesDuJour(), finies = liste.filter(q => q.fait >= q.but).length, minuit = new Date();
  minuit.setHours(24, 0, 0, 0);
  const heures = Math.max(1, Math.round((minuit - Date.now()) / 36e5)), gagnes = TROPHEES.filter(([c]) => etat.trophees[c]).length;
  peindre(pagePrincipale('quetes', `<div class="affiche">${kameo('web', true, finies === 3 ? 'trophee' : 'chasse')}<div class="grow"><h1>${finies === 3 ? 'Journée parfaite' : 'Quêtes du jour'}</h1><p>${finies === 3 ? 'Nouvelles quêtes' : 'Il reste'} ${finies === 3 ? 'dans' : ''} ${heures} h.</p></div></div>
    <ul class="quetes-liste cascade">${liste.map((q, i) => `<li class="${q.fait >= q.but ? 'faite' : ''}" style="--i:${i}">${ICONES[q.icone]}<div class="grow"><b>${esc(q.texte)}</b><div class="ligne"><div class="bar"><i style="width:${q.fait / q.but * 100}%"></i></div><small>${q.fait} / ${q.but}</small></div></div><span class="prix">${q.fait >= q.but ? ICONES.coche : `+${XP_QUETE}`}</span></li>`).join('')}</ul>
    <div class="jokers">${ICONES.joker}<div><b>${etat.jokers} joker${etat.jokers > 1 ? 's' : ''} sur ${JOKERS_MAX}</b><small>Les 3 quêtes finies donnent un joker. Il sauve ta série si tu manques un jour.</small></div></div>
    <h2>Trophées, ${gagnes} / ${TROPHEES.length}</h2>
    <ul class="trophees">${TROPHEES.map(([cle, nom, condition]) => `<li class="${etat.trophees[cle] ? 'gagne' : ''}"><span>${etat.trophees[cle] ? ICONES.coupe : ICONES.verrou}</span><b>${esc(nom)}</b><small>${esc(condition)}</small></li>`).join('')}</ul>`));
  brancherBarres();
}
