// Accueil : un seul chemin qui traverse tous les thèmes.
import { $, $$, app, clic, esc, peindre, toast } from '../noyau/dom.js';
import { etat, sauver, gagner } from '../noyau/etat.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis } from '../noyau/effets.js';
import { aller } from '../noyau/routeur.js';
import { THEMES } from '../donnees/index.js';
import { ICONES, coffre } from '../composants/icones.js';
import { kameo } from '../composants/kameo.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';

const XP_COFFRE = 30;
const TYPES = { sql: 'Défi SQL', js: 'Défi JavaScript', code: 'Défi de code', talk: 'Cas client', pick: 'Analyse de journaux' };
const decalage = (i, sens) => Math.round(Math.sin(i * Math.PI / 4) * 72) * sens;
const premiere = theme => theme.lecons.findIndex(l => !etat.done[l.id]);

// Anneau en 3 segments : cours, quiz, défi.
function anneau(faits) {
  const r = 50, tour = 2 * Math.PI * r, part = tour / 3;
  return `<svg class="anneau" viewBox="0 0 112 112" aria-hidden="true">${[0, 1, 2].map(i =>
    `<circle cx="56" cy="56" r="${r}" class="${i < faits ? 'plein' : ''}" stroke-dasharray="${part - 18} ${tour}" transform="rotate(${-90 + i * 120 + 10} 56 56)"/>`).join('')}</svg>`;
}

function pastille(theme, t, lecon, i, courante) {
  const sens = t % 2 ? -1 : 1, x = decalage(i, sens);
  const faite = !!etat.done[lecon.id], ouverte = faite || i === premiere(theme) || etat.free;
  const ici = courante === lecon.id;
  const nom = `${lecon.t}, ${faite ? 'réussie' : ouverte ? 'à faire' : 'verrouillée'}`;
  const mascotte = i % 4 === 2 || (i === 1 && theme.lecons.length === 2);
  return `<div class="etape" style="--x:${x}px">
    ${mascotte ? `<div class="ami" style="--cote:${x > 0 ? -1 : 1}">${kameo(theme.id, true)}</div>` : ''}
    <div class="place ${ici ? 'ici' : ''}">
      ${ici ? `<span class="commencer">${etat.etapes[lecon.id] ? 'Reprendre' : 'Commencer'}</span>${anneau(etat.etapes[lecon.id] || 0)}` : ''}
      <button class="pastille ${faite ? 'faite' : ouverte ? 'ouverte' : 'fermee'}" data-t="${t}" data-l="${i}" aria-label="${esc(nom)}" aria-expanded="false">${ICONES[lecon.d.k]}${faite ? `<span class="valide">${ICONES.coche}</span>` : ''}</button>
    </div></div>`;
}

function boutonCoffre(theme, t, i, moitie) {
  const cle = `${theme.id}-${moitie ? 'milieu' : 'fin'}`;
  const pret = theme.lecons.slice(0, moitie ? i : undefined).every(l => etat.done[l.id]), ouvert = !!etat.coffres[cle];
  return `<div class="etape"><button class="boite ${ouvert ? 'vide' : pret ? 'pret' : 'fermee'}" data-coffre="${cle}" data-pret="${pret}" aria-label="Coffre ${esc(theme.nom)}, ${ouvert ? 'déjà ouvert' : pret ? 'à ouvrir' : 'verrouillé'}">${coffre(ouvert)}</button></div>`;
}

function section(theme, t, courante) {
  const faites = theme.lecons.filter(l => etat.done[l.id]).length, milieu = theme.lecons.length >= 8 ? theme.lecons.length / 2 : 0;
  const chemin = theme.lecons.map((l, i) => (milieu && i === milieu ? boutonCoffre(theme, t, i, true) : '') + pastille(theme, t, l, i, courante)).join('');
  return `<section id="theme-${theme.id}" style="--c:${theme.couleur};--cd:${theme.fonce}" aria-label="${esc(theme.nom)}">
    <div class="banniere"><div class="intitule"><small>Thème ${t + 1}, ${faites} / ${theme.lecons.length} leçons</small><h2>${esc(theme.nom)}</h2></div>
    <button data-fiche="${t}" aria-label="Fiche du thème ${esc(theme.nom)}">${ICONES.cahier}</button></div>
    <div class="chemin">${chemin}${boutonCoffre(theme, t, 0, false)}</div></section>`;
}

function leconCourante() {
  const ordre = [THEMES.find(t => t.id === etat.theme), ...THEMES].filter(Boolean);
  const theme = ordre.find(t => premiere(t) >= 0);
  return theme && theme.lecons[premiere(theme)].id;
}

function fermerCarte() {
  $('.carte')?.remove();
  $$('.pastille[aria-expanded=true]', app).forEach(b => b.setAttribute('aria-expanded', 'false'));
}

function ouvrirCarte(bouton) {
  const deja = bouton.getAttribute('aria-expanded') === 'true';
  fermerCarte();
  if (deja) return;
  const theme = THEMES[bouton.dataset.t], i = +bouton.dataset.l, lecon = theme.lecons[i];
  const faite = etat.done[lecon.id], fermee = bouton.classList.contains('fermee');
  const action = faite ? 'Refaire, +5 XP' : etat.etapes[lecon.id] ? 'Reprendre, +70 XP' : 'Commencer, +70 XP';
  bouton.setAttribute('aria-expanded', 'true');
  bouton.closest('.etape').insertAdjacentHTML('beforeend', `<div class="carte ${fermee ? 'grise' : ''}"><h3>${esc(lecon.t)}</h3>
    <p>${fermee ? 'Termine les leçons au dessus pour ouvrir celle ci.' : `Leçon ${i + 1} sur ${theme.lecons.length}. Cours, quiz, puis ${TYPES[lecon.d.k].replace(/^./, c => c.toLowerCase())}.`}</p>
    ${fermee ? '' : `<button id="lancer">${action}</button>`}</div>`);
  clic('#lancer', () => {
    son('tap');
    etat.theme = theme.id;
    sauver();
    aller('lecon', theme, lecon);
  });
  $('.carte').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function ouvrirCoffre(bouton) {
  const cle = bouton.dataset.coffre;
  if (etat.coffres[cle]) return;
  if (bouton.dataset.pret !== 'true') { son('ko'); return toast('Termine les leçons au dessus pour ouvrir ce coffre'); }
  etat.coffres[cle] = 1;
  const monte = gagner(XP_COFFRE);
  son(monte ? 'niveau' : 'gagne');
  vibrer([40, 40, 90]);
  confettis(90);
  const y = scrollY;
  parcours();
  scrollTo(0, y);
  toast(monte ? `+${XP_COFFRE} XP, tu passes un niveau !` : `+${XP_COFFRE} XP dans le coffre`);
}

export function parcours(versTheme) {
  const courante = leconCourante();
  peindre(pagePrincipale('parcours', THEMES.map((t, i) => section(t, i, courante)).join('')));
  brancherBarres();
  $$('.pastille', app).forEach(b => { b.onclick = e => { e.stopPropagation(); son('tap'); ouvrirCarte(b); }; });
  $$('[data-coffre]', app).forEach(b => { b.onclick = () => ouvrirCoffre(b); });
  $$('[data-fiche]', app).forEach(b => { b.onclick = () => { son('tap'); aller('fiche', THEMES[b.dataset.fiche]); }; });
  $('.contenu').onclick = e => { if (!e.target.closest('.carte')) fermerCarte(); };
  if (versTheme) $(`#theme-${versTheme}`).scrollIntoView();
  else {
    // La page reste en haut si la leçon en cours est déjà bien visible.
    const ici = $('.ici');
    if (ici && ici.getBoundingClientRect().bottom > innerHeight * .6) ici.scrollIntoView({ block: 'center' });
  }
}
