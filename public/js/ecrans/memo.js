// Mémo : tous les mots des leçons, à lire ou à réviser en cartes qui se retournent.
import { $, $$, app, clic, esc, melange, peindre } from '../noyau/dom.js';
import { compter, sauver } from '../noyau/etat.js';
import { bilan } from '../noyau/quetes.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { THEMES } from '../donnees/index.js';
import { MOTS } from '../donnees/mots.js';
import { ICONES } from '../composants/icones.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';

const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const couleur = id => THEMES.find(t => t.id === id).couleur;
let filtre = '', recherche = '';

export function memo() {
  peindre(pagePrincipale('memo', `<h1>Mémo</h1><label class="recherche"><span class="invisible">Chercher un mot</span><input id="cherche" type="search" placeholder="Chercher parmi ${MOTS.length} mots" value="${esc(recherche)}"></label>
    <div class="puces"><button data-f="" aria-pressed="${!filtre}">Tout</button>${THEMES.map(t => `<button data-f="${t.id}" aria-pressed="${filtre === t.id}" style="--c:${t.couleur}">${t.code}</button>`).join('')}</div>
    <button class="btn" id="cartes">Réviser en cartes</button><dl class="mots" id="mots"></dl>`));
  brancherBarres();
  const choisis = () => MOTS.filter(([mot, sens, t]) => (!filtre || t === filtre) && sansAccent(`${mot} ${sens}`).includes(sansAccent(recherche)));
  const lister = () => {
    const l = choisis();
    $('#mots').innerHTML = l.map(([mot, sens, t, titre]) => `<div style="--c:${couleur(t)}"><dt>${esc(mot)}</dt><dd>${esc(sens)}${titre ? `<small>${esc(titre)}</small>` : ''}</dd></div>`).join('') || '<p class="note">Aucun mot trouvé. Essaie une autre orthographe.</p>';
    $('#cartes').disabled = !l.length;
  };
  lister();
  $('#cherche').oninput = e => { recherche = e.target.value; lister(); };
  $$('[data-f]', app).forEach((b, i, tous) => { b.onclick = () => { filtre = b.dataset.f; son('choix', i); tous.forEach(x => x.setAttribute('aria-pressed', x === b)); lister(); }; });
  clic('#cartes', () => { son('carte'); cartes(melange(choisis()).slice(0, 15)); });
}

function cartes(paquet) {
  const total = paquet.length;
  let sus = 0;
  (function montrer() {
    if (!paquet.length) {
      const nouvelles = bilan();
      if (nouvelles.length) return aller('fin', { xp: 5, titre: 'Paquet terminé', skin: 'sql', apres: memo });
      son('quete');
      return memo();
    }
    const [mot, sens, t] = paquet[0];
    peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Quitter">${ICONES.croix}</button><div class="bar"><i style="width:${sus / total * 100}%"></i></div><small>${sus} / ${total}</small></header>
      <main class="corps table"><button class="flip" id="flip" style="--c:${couleur(t)}" aria-label="Retourner la carte ${esc(mot)}"><span class="face recto"><b>${esc(mot)}</b><small>Touche pour retourner</small></span><span class="face verso">${esc(sens)}</span></button></main>
      <footer class="pied"><div class="actions" id="choix" hidden><button id="non">À revoir</button><button class="btn ok" id="oui">Je savais</button></div></footer></div>`);
    clic('#quit', memo);
    clic('#flip', () => { $('#flip').classList.toggle('tourne'); son('carte'); if ($('#choix').hidden) { $('#choix').hidden = false; compter('memo'); sauver(); } });
    clic('#oui', () => { sus++; paquet.shift(); son('ok', Math.min(sus, 8)); montrer(); });
    clic('#non', () => { paquet.push(paquet.shift()); son('retire', 2); montrer(); });
  })();
}
