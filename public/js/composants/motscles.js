// Mots importants : surlignés dans le cours. Un mot avec une définition s'ouvre au toucher.
import { $, esc } from '../noyau/dom.js';
import { son } from '../noyau/sons.js';
import { GLOSSAIRE } from '../donnees/glossaire.js';
import { colorer } from './couleurs-code.js';

const definitions = [], propre = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const utile = mot => mot.length > 3 || /^[A-Z\d]{2,}$/.test(mot);
const cache = new Map();

// Les mots connus d'une leçon : sa boîte à outils, le glossaire du thème, les mots en gras du cours.
function lexique(theme, l) {
  if (cache.has(l.id)) return cache.get(l.id);
  const mots = new Map();
  const ajouter = (mot, sens, exemple) => {
    const cle = mot.toLowerCase();
    if (!utile(mot) || mots.get(cle) >= 0) return;
    mots.set(cle, sens ? definitions.push([mot, sens, exemple, theme]) - 1 : -1);
  };
  for (const [nom, sens, exemple] of l.o) for (const mot of nom.split(/ (?:ou|et) |, /)) ajouter(mot.trim(), sens, exemple);
  for (const [nom, sens, t] of GLOSSAIRE) if (t === theme.id) ajouter(nom, sens);
  for (const [, mot] of (l.k || []).join(' ').matchAll(/\*\*(.+?)\*\*/g)) ajouter(mot);
  const liste = [...mots.keys()].sort((a, b) => b.length - a.length).map(propre);
  const r = { mots, motif: liste.length ? new RegExp(`(?<![\\p{L}\\p{N}_])(?:${liste.join('|')})s?(?![\\p{L}\\p{N}_])`, 'giu') : null };
  cache.set(l.id, r);
  return r;
}

const bouton = (texte, n, force) => n >= 0 ? `<span class="cle def" role="button" tabindex="0" data-def="${n}">${esc(texte)}</span>` : force ? `<b class="cle">${esc(texte)}</b>` : `<b>${esc(texte)}</b>`;

export function marquer(texte, theme, l) {
  const { mots, motif } = lexique(theme, l), vus = new Set();
  const numero = m => mots.get(m.toLowerCase()) ?? mots.get(m.toLowerCase().replace(/s$/, ''));
  const simple = s => {
    if (!motif) return esc(s);
    let html = '', fin = 0;
    for (const m of s.matchAll(motif)) {
      const cle = m[0].toLowerCase().replace(/s$/, '');
      if (vus.has(cle)) continue;
      vus.add(cle);
      html += esc(s.slice(fin, m.index)) + bouton(m[0], numero(m[0]), true);
      fin = m.index + m[0].length;
    }
    return html + esc(s.slice(fin));
  };
  return texte.split(/\*\*(.+?)\*\*/).map((s, i) => {
    if (i % 2 === 0) return simple(s);
    vus.add(s.toLowerCase().replace(/s$/, ''));
    return bouton(s, numero(s) ?? -1, true);
  }).join('');
}

// Les mots de la leçon, en pastilles à toucher.
export function pastilles(theme, l) {
  const { mots } = lexique(theme, l);
  const noms = l.o.filter(([nom]) => nom.length < 30).map(([nom]) => nom.split(/ (?:ou|et) |, /)[0].trim()).filter(nom => mots.get(nom.toLowerCase()) >= 0);
  // Les mots du glossaire cités dans le cours passent devant
  const texte = [...l.c, ...(l.k || [])].join(' ').toLowerCase();
  const cites = GLOSSAIRE.filter(([nom, , t]) => t === theme.id && texte.includes(nom.toLowerCase()) && mots.get(nom.toLowerCase()) >= 0).map(([nom]) => nom);
  return [...new Set([...cites, ...noms])].slice(0, 10).map(nom => `<button class="pastille-mot" data-def="${mots.get(nom.toLowerCase())}">${esc(nom)}</button>`).join('');
}

const fiche = document.createElement('dialog');
fiche.className = 'definition';
document.body.append(fiche);
fiche.onclick = e => { if (e.target === fiche || e.target.closest('button')) fiche.close(); };

// Texte avec des **mots importants**, sans définition à ouvrir.
export const enGras = texte => esc(texte).replace(/\*\*(.+?)\*\*/g, '<b class="cle">$1</b>');

export function montrer(titre, html, theme, bouton = 'Compris') {
  fiche.style.setProperty('--c', theme.couleur);
  fiche.innerHTML = `<div><h2>${esc(titre)}</h2><section>${html}</section><button class="btn">${bouton}</button></div>`;
  son('page');
  fiche.showModal();
}
function ouvrir(n) {
  const [mot, sens, exemple, theme] = definitions[n];
  montrer(mot, `<p>${esc(sens)}</p>${exemple ? `<pre${theme.texte ? ' class="prose"' : ''}>${colorer(exemple, theme.texte)}</pre>` : ''}`, theme);
}
document.addEventListener('click', e => {
  const el = e.target.closest?.('[data-def]');
  if (el) { e.stopPropagation(); ouvrir(+el.dataset.def); }
});
addEventListener('keydown', e => {
  if (fiche.open) { if (e.key !== 'Tab') e.stopImmediatePropagation(); if (e.key === 'Enter') { e.preventDefault(); fiche.close(); } return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('[data-def]')) { e.preventDefault(); e.stopImmediatePropagation(); ouvrir(+e.target.dataset.def); }
}, true);
