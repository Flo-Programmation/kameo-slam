// Ouverture d'un coffre : il tremble, s'ouvre, et la récompense sort dans la lumière.
import { $ } from '../noyau/dom.js';
import { etat, gagner, sauver } from '../noyau/etat.js';
import { JOKERS_MAX } from '../noyau/quetes.js';
import { son, vibrer } from '../noyau/sons.js';
import { calme, confettis, grimper } from '../noyau/effets.js';
import { ICONES, coffre } from '../composants/icones.js';

const XP_COFFRE = 40;

export function ouvrirCoffre(cle, apres) {
  etat.coffres[cle] = 1;
  const joker = etat.jokers < JOKERS_MAX && Object.keys(etat.coffres).length % 3 === 0;
  if (joker) etat.jokers++;
  const monte = gagner(XP_COFFRE);
  sauver();
  document.body.insertAdjacentHTML('beforeend', `<div class="scene" role="dialog" aria-modal="true" aria-label="Coffre ouvert"><div class="rayons"></div><div class="gros">${coffre(false)}</div>
    <div class="butin" hidden><div>${ICONES.eclair}<b id="butin"></b><span>XP</span></div>${joker ? `<div>${ICONES.joker}<b>+1</b><span>joker de série</span></div>` : ''}</div>
    <p class="annonce" hidden>${monte ? 'Et tu passes un niveau !' : 'Unité terminée, bien joué.'}</p><button class="btn" id="prendre" hidden>Récupérer</button></div>`);
  const scene = $('.scene'), attente = calme() ? 0 : 750;
  if (attente) { son('coffreTremble'); vibrer([30, 40, 30, 40, 30, 40, 60]); scene.classList.add('tremble'); }
  setTimeout(() => {
    scene.classList.replace('tremble', 'ouvert') || scene.classList.add('ouvert');
    $('.gros', scene).innerHTML = coffre(true);
    son(monte ? 'niveau' : 'coffre');
    vibrer(120);
    confettis(110);
    for (const el of scene.querySelectorAll('[hidden]')) el.hidden = false;
    grimper($('#butin'), XP_COFFRE, '+', 800);
    const b = $('#prendre');
    b.focus({ preventScroll: true });
    b.onclick = () => { son('tap'); scene.remove(); apres(); };
  }, attente);
}
