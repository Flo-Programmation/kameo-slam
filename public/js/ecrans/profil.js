// Profil : niveau, semaine, chiffres et réglages.
import { $, clic, peindre, toast } from '../noyau/dom.js';
import { etat, sauver, remettreAZero, niveau, serie, cleJour, XP_NIVEAU } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { LECONS } from '../donnees/index.js';
import { ICONES } from '../composants/icones.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';
import { kameo } from '../composants/kameo.js';

function semaine() {
  const auj = new Date(), lundi = new Date(auj);
  lundi.setDate(auj.getDate() - (auj.getDay() + 6) % 7);
  return ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((nom, i) => {
    const d = new Date(lundi);
    d.setDate(lundi.getDate() + i);
    const joue = etat.days.includes(cleJour(d));
    return `<li class="${joue ? 'joue' : ''} ${cleJour(d) === cleJour() ? 'auj' : ''}"><small>${nom}</small><span>${joue ? ICONES.coche : ''}</span></li>`;
  }).join('');
}

const reglage = (id, nom, aide, actif) => `<button class="reglage" id="${id}" role="switch" aria-checked="${actif}"><span class="grow"><span>${nom}</span><small>${aide}</small></span><i></i></button>`;

export function profil() {
  const reste = etat.xp % XP_NIVEAU, lecons = Object.keys(etat.done).length, s = serie();
  peindre(pagePrincipale('profil', `<div class="tete">${kameo('home', true)}<div class="grow"><h1>Niveau ${niveau()}</h1>
      <div class="ligne"><div class="bar"><i style="width:${reste / XP_NIVEAU * 100}%"></i></div><small>${reste} / ${XP_NIVEAU} XP</small></div></div></div>
    <h2>Ta semaine</h2><ul class="semaine">${semaine()}</ul>
    <h2>Tes chiffres</h2><dl class="chiffres"><div>${ICONES.flamme}<dd>${s}</dd><dt>jour${s > 1 ? 's' : ''} de série</dt></div><div>${ICONES.eclair}<dd>${etat.xp}</dd><dt>XP au total</dt></div><div>${ICONES.etoile}<dd>${lecons} / ${LECONS.length}</dd><dt>leçons</dt></div></dl>
    <h2>Réglages</h2>${reglage('sons', 'Sons', 'Effets pendant les leçons', !etat.mute)}${reglage('libre', 'Mode libre', 'Ouvre toutes les leçons', etat.free)}
    <button id="reset">Remettre à zéro</button>`));
  brancherBarres();
  clic('#sons', () => { etat.mute = !etat.mute; sauver(); son('tap'); garderPlace(); });
  clic('#libre', () => { etat.free = !etat.free; sauver(); son('tap'); garderPlace(); });
  let arme = false;
  clic('#reset', () => {
    if (!arme) { arme = true; $('#reset').textContent = 'Touche encore pour tout effacer'; return; }
    remettreAZero();
    profil();
    toast('Progression effacée');
  });
}

function garderPlace() {
  const y = scrollY, actif = document.activeElement?.id;
  profil();
  scrollTo(0, y);
  if (actif) $(`#${actif}`)?.focus({ preventScroll: true });
}
