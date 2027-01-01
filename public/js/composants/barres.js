// Barre de statistiques en haut et navigation (en bas sur téléphone, à gauche sur ordinateur).
import { $$, app } from '../noyau/dom.js';
import { cartesDues, etat, niveau, serie, joueAujourdhui } from '../noyau/etat.js';
import { aller } from '../noyau/routeur.js';
import { son } from '../noyau/sons.js';
import { THEMES } from '../donnees/index.js';
import { ICONES } from './icones.js';

const ONGLETS = [['parcours', 'Parcours'], ['entrainer', 'S\'entraîner'], ['quetes', 'Quêtes'], ['memo', 'Mémo'], ['profil', 'Profil']];

function stats() {
  const theme = THEMES.find(t => t.id === etat.theme) || THEMES[0];
  const s = serie();
  return `<header class="stats">
    <button class="stat" data-vers="themes" aria-label="Thème en cours : ${theme.nom}. Changer de thème"><span class="puce" style="background:${theme.couleur}">${theme.code}</span></button>
    <button class="stat ${joueAujourdhui() ? '' : 'eteint'}" data-vers="profil" aria-label="Série de ${s} jours">${ICONES.flamme}<span>${s}</span></button>
    <button class="stat" data-vers="profil" aria-label="${etat.xp} XP">${ICONES.eclair}<span>${etat.xp}</span></button>
    <button class="stat" data-vers="profil" aria-label="Niveau ${niveau()}">${ICONES.etoile}<span>${niveau()}</span></button>
  </header>`;
}

const pastille = id => id === 'entrainer' && cartesDues().length ? `<em>${Math.min(99, cartesDues().length)}</em>` : '';
const navigation = actif => `<nav class="onglets" aria-label="Navigation"><b class="marque">Kaméo</b>${ONGLETS.map(([id, nom]) =>
  `<button data-vers="${id}" ${id === actif ? 'aria-current="page"' : ''}>${ICONES[id]}${pastille(id)}<span>${nom}</span></button>`).join('')}</nav>`;

export const pagePrincipale = (actif, contenu) => `${navigation(actif)}<div class="page">${stats()}<main class="contenu ${actif}">${contenu}</main></div>`;

export function brancherBarres() {
  $$('[data-vers]', app).forEach((b, i) => { b.onclick = () => { son('onglet', i % 5); aller(b.dataset.vers); }; });
}
