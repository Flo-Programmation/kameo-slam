// Cadre plein écran d'une leçon : croix, progression, contenu, pied collé en bas.
import { $, clic } from '../noyau/dom.js';
import { son } from '../noyau/sons.js';
import { ICONES } from './icones.js';
import { kameo } from './kameo.js';

export const cadre = ({ avance, info = '', corps, pied }) => `<div class="lecon">
  <header class="haut"><button class="fermer" id="quit" aria-label="Quitter">${ICONES.croix}</button>
  <div class="bar" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(avance)}"><i style="width:${avance}%"></i></div>${info}</header>
  <main class="corps">${corps}</main>
  <footer class="pied" id="pied"><div id="retour" role="status"></div><div class="actions" id="actions">${pied}</div></footer></div>`;

// Deux volets : la consigne et le travail. Côte à côte sur ordinateur, à la suite sur téléphone.
export const volets = (consigne, travail, nom = 'consigne') => `<section class="volet ${nom}" tabindex="-1">${consigne}</section><section class="volet travail" tabindex="-1">${travail}</section>`;

export const bulleKameo = (skin, html, pose = 'perche') => `<div class="parle">${kameo(skin, true, pose)}<div class="bulle">${html}</div></div>`;

// Bandeau vert ou rouge dans le pied.
export function verdict(ok, html) {
  $('#pied').className = `pied ${ok ? 'juste' : 'faux'}`;
  $('#retour').innerHTML = `<div class="verdict">${ICONES[ok ? 'coche' : 'croix']}<div>${html}</div></div>`;
}
export function effacerVerdict() {
  $('#pied').className = 'pied';
  $('#retour').innerHTML = '';
}
export function boutonContinuer(action) {
  $('#actions').innerHTML = '<button class="btn ok" id="suite">Continuer</button>';
  clic('#suite', () => { son('passe'); action(); });
}
