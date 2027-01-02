// Accueil : un seul chemin qui traverse tous les thèmes, découpé en unités.
import { $, $$, app, clic, esc, peindre, toast } from '../noyau/dom.js';
import { etat, sauver } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { calme, eclats, rideau } from '../noyau/effets.js';
import { aller } from '../noyau/routeur.js';
import { THEMES } from '../donnees/index.js';
import { ICONES, coffre } from '../composants/icones.js';
import { kameo, poseDuParcours } from '../composants/kameo.js';
import { decor } from '../composants/decor.js';
import { enGras, montrer } from '../composants/motscles.js';
import { panneau } from '../composants/quetes-du-jour.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';
import { ouvrirCoffre } from './coffre.js';

const TYPES = { sql: 'défi SQL', js: 'défi JavaScript', code: 'défi de code', talk: 'cas client', pick: 'analyse', ordre: 'remise en ordre', paires: 'associations', trous: 'code à trous' };
const decalage = (i, sens) => Math.round(Math.sin(i * Math.PI / 4) * 72) * sens;
const premiere = lecons => lecons.find(l => !etat.done[l.id])?.id;
let mascottes = 0, observateur;

// Anneau en 3 segments : cours, quiz, défi.
function anneau(faits) {
  const r = 50, tour = 2 * Math.PI * r, part = tour / 3;
  return `<svg class="anneau" viewBox="0 0 112 112" aria-hidden="true">${[0, 1, 2].map(i =>
    `<circle cx="56" cy="56" r="${r}" class="${i < faits ? 'plein' : ''}" stroke-dasharray="${part - 18} ${tour}" transform="rotate(${-90 + i * 120 + 10} 56 56)"/>`).join('')}</svg>`;
}

// n : rang de la leçon dans le thème, pour dessiner la vague du chemin
function pastille(theme, t, lecon, n, aFaire, courante) {
  const sens = t % 2 ? -1 : 1, x = decalage(n, sens);
  const faite = !!etat.done[lecon.id], ouverte = faite || lecon.id === aFaire || etat.free, ici = courante === lecon.id;
  const nom = `${lecon.t}, ${faite ? 'réussie' : ouverte ? 'à faire' : 'verrouillée'}`;
  let cote = '';
  if (n % 4 === 2) cote = `<div class="ami" style="--cote:${x > 0 ? -1 : 1}">${kameo(theme.id, true, poseDuParcours(mascottes++))}</div>`;
  else if (n % 4 === 0 && n) cote = `<div class="objet" style="--cote:${n % 8 ? 1 : -1}">${decor(theme.id, n / 4)}</div>`;
  return `<div class="etape" style="--x:${x}px">${cote}
    <div class="place ${ici ? 'ici' : ''}">
      ${ici ? `<span class="commencer">${etat.etapes[lecon.id] ? 'Reprendre' : 'Commencer'}</span><span class="halo"></span>${anneau(etat.etapes[lecon.id] || 0)}` : ''}
      <button class="pastille ${faite ? 'faite' : ouverte ? 'ouverte' : 'fermee'}" data-t="${t}" data-l="${n}" aria-label="${esc(nom)}" aria-expanded="false">${ICONES[lecon.d.k]}${faite ? `<span class="valide">${ICONES.coche}</span>` : ''}</button>
    </div></div>`;
}

function boutonCoffre(theme, unite, u) {
  const cle = `${theme.id}-u${u}`, pret = unite.lecons.every(l => etat.done[l.id]), ouvert = !!etat.coffres[cle];
  return `<div class="etape"><button class="boite ${ouvert ? 'vide' : pret ? 'pret' : 'fermee'}" data-coffre="${cle}" data-pret="${pret}" aria-label="Coffre ${esc(unite.titre)}, ${ouvert ? 'déjà ouvert' : pret ? 'à ouvrir' : 'verrouillé'}">${coffre(ouvert)}</button></div>`;
}

function section(theme, t, courante) {
  const faites = theme.lecons.filter(l => etat.done[l.id]).length;
  let n = 0;
  const chemin = theme.unites.map((unite, u) => {
    const aFaire = premiere(unite.lecons), ok = unite.lecons.filter(l => etat.done[l.id]).length;
    return `<div class="unite"><button data-unite="${t}-${u}" aria-label="Présentation : ${esc(unite.titre)}">${esc(unite.titre)}<i aria-hidden="true">?</i></button><small>${ok} / ${unite.lecons.length}</small></div>${unite.lecons.map(l => pastille(theme, t, l, n++, aFaire, courante)).join('')}${boutonCoffre(theme, unite, u)}`;
  }).join('');
  return `<section id="theme-${theme.id}" style="--c:${theme.couleur};--cd:${theme.fonce}" aria-label="${esc(theme.nom)}">
    <svg class="vaguelette" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40V22C150 -6 300 -6 450 16S800 46 950 20 1130 4 1200 16V40z"/></svg>
    <div class="banniere"><div class="intitule"><small>Thème ${t + 1}, ${faites} / ${theme.lecons.length} leçons</small><h2>${esc(theme.nom)}</h2><div class="jauge"><i style="width:${faites / theme.lecons.length * 100}%"></i></div></div>
    <button data-fiche="${t}" aria-label="Fiche du thème ${esc(theme.nom)}">${ICONES.cahier}</button></div>
    <div class="chemin"><svg class="trace" aria-hidden="true"></svg>${chemin}</div></section>`;
}

function leconCourante() {
  const ordre = [THEMES.find(t => t.id === etat.theme), ...THEMES].filter(Boolean);
  return ordre.map(t => premiere(t.lecons)).find(Boolean);
}

// Sentier en pointillés qui relie les pastilles, plein jusqu'où tu es allé.
function tracer() {
  for (const chemin of $$('.chemin', app)) {
    const svg = $('.trace', chemin), cadre = chemin.getBoundingClientRect();
    const points = $$('.pastille, .boite', chemin).map(b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2 - cadre.left, y: r.top + r.height / 2 - cadre.top, fait: b.matches('.faite, .vide, .pret') }; });
    const courbe = pts => pts.map((p, i) => { if (!i) return `M${p.x} ${p.y}`; const a = pts[i - 1], m = (a.y + p.y) / 2; return `C${a.x} ${m} ${p.x} ${m} ${p.x} ${p.y}`; }).join('');
    svg.setAttribute('viewBox', `0 0 ${cadre.width} ${cadre.height}`);
    let faits = '';
    for (let i = 1; i < points.length; i++) if (points[i - 1].fait) faits += courbe([points[i - 1], points[i]]);
    const ici = $('.ici .pastille', chemin), rang = ici ? $$('.pastille, .boite', chemin).indexOf(ici) : -1;
    const luciole = rang > 0 && !calme() ? `<circle r="5" class="luciole"><animateMotion dur="2.600s" repeatCount="indefinite" path="${courbe(points.slice(rang - 1, rang + 1))}"/></circle>` : '';
    svg.innerHTML = `<path class="tout" d="${courbe(points)}"/><path class="fait" d="${faits}"/>${luciole}`;
  }
}

// Les éléments rebondissent en entrant dans l'écran, et se mettent en pause en sortant.
function observer() {
  observateur?.disconnect();
  observateur = new IntersectionObserver(liste => {
    for (const { target: el, isIntersecting: visible } of liste) {
      el.classList.toggle('dehors', !visible);
      if (visible) el.classList.add('vu');
      if (el.contains($('.ici'))) $('#retourner')?.classList.toggle('montre', !visible);
    }
  }, { rootMargin: '40px 0px' });
  $$('.etape', app).forEach(el => observateur.observe(el));
}

function fermerCarte() {
  $('.carte')?.remove();
  $$('.pastille[aria-expanded=true]', app).forEach(b => b.setAttribute('aria-expanded', 'false'));
}

function ouvrirCarte(bouton) {
  const deja = bouton.getAttribute('aria-expanded') === 'true';
  fermerCarte();
  if (deja) return son('tap');
  const theme = THEMES[bouton.dataset.t], lecon = theme.lecons[bouton.dataset.l];
  const unite = theme.unites.find(u => u.lecons.includes(lecon)), i = unite.lecons.indexOf(lecon);
  const faite = etat.done[lecon.id], fermee = bouton.classList.contains('fermee');
  son(fermee ? 'pose' : 'ouvre');
  const action = faite ? 'Refaire, +5 XP' : etat.etapes[lecon.id] ? 'Reprendre, +70 XP' : 'Commencer, +70 XP';
  bouton.setAttribute('aria-expanded', 'true');
  bouton.closest('.etape').insertAdjacentHTML('beforeend', `<div class="carte ${fermee ? 'grise' : ''}"><h3>${esc(lecon.t)}</h3>
    ${lecon.k ? `<p class="apercu">${esc(lecon.k[0].replaceAll('**', ''))}</p>` : ''}    <p>${fermee ? 'Termine la leçon au dessus pour ouvrir celle ci.' : `Leçon ${i + 1} sur ${unite.lecons.length}. Cours, quiz, puis ${TYPES[lecon.d.k]}.`}</p>
    ${fermee ? '' : `<button id="lancer">${action}</button>`}</div>`);
  clic('#lancer', () => {
    etat.theme = theme.id;
    sauver();
    rideau(bouton, theme.couleur, () => aller('lecon', theme, lecon));
  });
  $('.carte').scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
}

export function parcours(versTheme) {
  mascottes = 0;
  const courante = leconCourante();
  peindre(pagePrincipale('parcours', `${THEMES.map((t, i) => section(t, i, courante)).join('')}<button id="retourner" aria-label="Revenir à ma leçon">${ICONES.fleche}</button>${panneau()}`));
  brancherBarres();
  $$('.pastille', app).forEach(b => { b.onclick = e => { e.stopPropagation(); ouvrirCarte(b); }; });
  $$('[data-coffre]', app).forEach(b => {
    b.onclick = () => {
      if (etat.coffres[b.dataset.coffre]) return son('pose');
      if (b.dataset.pret !== 'true') { son('pose'); return toast('Termine les leçons au dessus pour ouvrir ce coffre'); }
      const y = scrollY;
      ouvrirCoffre(b.dataset.coffre, () => { parcours(); scrollTo(0, y); });
    };
  });
  $$('[data-fiche]', app).forEach(b => { b.onclick = () => { son('page'); aller('fiche', THEMES[b.dataset.fiche]); }; });
  $$('[data-unite]', app).forEach(b => {
    b.onclick = e => {
      e.stopPropagation();
      const [t, u] = b.dataset.unite.split('-'), theme = THEMES[t], unite = theme.unites[u];
      montrer(unite.titre, `<p>${enGras(unite.but)}</p><h3>À la fin, tu sauras</h3><ul class="acquis">${unite.acquis.map(a => `<li>${ICONES.coche}<span>${esc(a)}</span></li>`).join('')}</ul><h3>${unite.lecons.length} leçons</h3><ol class="sommaire">${unite.lecons.map(l => `<li class="${etat.done[l.id] ? 'faite' : ''}">${esc(l.t)}</li>`).join('')}</ol>`, theme, 'C\'est parti');
    };
  });
  $$('.objet', app).forEach(o => { o.onclick = () => { son('bulle'); eclats(o, 12); }; });
  $('.contenu').onclick = e => { if (!e.target.closest('.carte')) fermerCarte(); };
  clic('#retourner', () => { son('balance'); $('.ici').scrollIntoView({ block: 'center', behavior: calme() ? 'auto' : 'smooth' }); });
  if (versTheme) $(`#theme-${versTheme}`).scrollIntoView();
  else {
    // La page reste en haut si la leçon en cours est déjà bien visible.
    const ici = $('.ici');
    if (ici && ici.getBoundingClientRect().bottom > innerHeight * .6) ici.scrollIntoView({ block: 'center' });
  }
  tracer();
  observer();
}
addEventListener('resize', () => { if ($('.chemin')) tracer(); });
