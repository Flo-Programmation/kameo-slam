// Examen blanc : 20 questions, 20 minutes, aucune correction avant la fin.
import { $, $$, app, clic, esc, melange, peindre } from '../noyau/dom.js';
import { etat, noterCarte, sauver } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { THEMES } from '../donnees/index.js';
import { ICONES } from '../composants/icones.js';
import { bulleKameo } from '../composants/cadre.js';
import { QUESTIONS } from './entrainer.js';

const NOMBRE = 20, MINUTES = 20;
const entete = (titre, droite = '') => `<header class="haut"><button class="fermer" id="quit" aria-label="Quitter">${ICONES.croix}</button><b class="grow">${titre}</b>${droite}</header>`;

export function examen() {
  const anciens = etat.examens.slice(-5).reverse();
  peindre(`<div class="lecon">${entete('Examen blanc')}<main class="corps">${bulleKameo('cyber', '<b>Comme le jour J.</b> 20 questions, 20 minutes, correction à la fin.', 'loupe')}
    <h2>Quel sujet ?</h2><div class="sujets"><button data-sujet="" aria-pressed="true">Tous les thèmes</button>${THEMES.map(t => `<button data-sujet="${t.id}" aria-pressed="false" style="--c:${t.couleur}">${esc(t.nom)}</button>`).join('')}</div>
    ${anciens.length ? `<h2>Tes dernières notes</h2><ul class="notes">${anciens.map(e => `<li><b>${e.note} / 20</b><span class="grow">${esc(THEMES.find(t => t.id === e.sujet)?.nom || 'Tous les thèmes')}</span><small>${new Date(e.date).toLocaleDateString('fr-FR')}</small></li>`).join('')}</ul>` : ''}</main>
    <footer class="pied"><div class="actions"><button class="btn" id="go">Commencer l'examen</button></div></footer></div>`);
  let sujet = '';
  clic('#quit', () => aller('entrainer'));
  $$('[data-sujet]', app).forEach((b, i, tous) => { b.onclick = () => { son('choix', i); sujet = b.dataset.sujet; tous.forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
  clic('#go', () => { son('lance'); composer(sujet); });
}

function composer(sujet) {
  const sac = melange([...QUESTIONS.values()].filter(x => !sujet || x.skin === sujet)).slice(0, NOMBRE);
  const copies = sac.map(item => ({ item, options: melange(item.q[1].map((t, i) => ({ t, bon: item.q[2].includes(i) }))), choisis: new Set() }));
  const limite = Date.now() + MINUTES * 60000;
  let i = 0;
  const horloge = setInterval(() => {
    const el = $('#chrono');
    if (!el) return clearInterval(horloge);
    const s = Math.max(0, Math.round((limite - Date.now()) / 1000));
    el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    el.classList.toggle('presse', s < 60);
    if (!s) rendre();
  }, 500);
  let arme = false;

  (function afficher() {
    const { item, options, choisis } = copies[i], reste = Math.max(0, Math.round((limite - Date.now()) / 1000));
    peindre(`<div class="lecon">${entete(`Question ${i + 1} / ${sac.length}`, `<span class="chrono" id="chrono">${Math.floor(reste / 60)}:${String(reste % 60).padStart(2, '0')}</span>`)}
      <main class="corps"><nav class="cases" aria-label="Questions">${copies.map((c, n) => `<button data-n="${n}" class="${n === i ? 'la' : ''} ${c.choisis.size ? 'pleine' : ''}" aria-label="Question ${n + 1}">${n + 1}</button>`).join('')}</nav>
      <h1 class="question">${esc(item.q[0])}</h1><p class="note">Une ou plusieurs réponses.</p><div class="options">${options.map((o, n) => `<button class="opt" data-i="${n}" aria-pressed="${choisis.has(n)}">${esc(o.t)}</button>`).join('')}</div></main>
      <footer class="pied"><div class="actions">${i ? '<button id="avant">Précédente</button>' : ''}<button class="btn" id="apres">${i === sac.length - 1 ? 'Rendre la copie' : 'Suivante'}</button></div></footer></div>`);
    clic('#quit', () => { if (!arme) { arme = true; $('#quit').classList.add('danger'); son('pose'); return; } clearInterval(horloge); aller('entrainer'); });
    $$('[data-i]', app).forEach((b, n) => { b.onclick = () => { const retire = choisis.delete(n); if (!retire) choisis.add(n); b.setAttribute('aria-pressed', !retire); $('.cases .la').classList.toggle('pleine', choisis.size > 0); son(retire ? 'retire' : 'choix', n); }; });
    $$('[data-n]', app).forEach((b, n) => { b.onclick = () => { i = n; son('tap'); afficher(); }; });
    clic('#avant', () => { i--; son('passe'); afficher(); });
    clic('#apres', () => { if (i === sac.length - 1) return rendre(); i++; son('passe'); afficher(); });
  })();

  function rendre() {
    clearInterval(horloge);
    const juste = c => c.options.every((o, n) => o.bon === c.choisis.has(n));
    const note = Math.round(copies.filter(juste).length / copies.length * 40) / 2;
    copies.forEach(c => noterCarte(c.item.cle, juste(c)));
    etat.examens.push({ note, sujet, date: Date.now() });
    etat.examens = etat.examens.slice(-20);
    sauver();
    corriger(copies, juste, note);
  }
}

function corriger(copies, juste, note) {
  const themes = THEMES.map(t => ({ t, c: copies.filter(c => c.item.skin === t.id) })).filter(x => x.c.length), rates = copies.filter(c => !juste(c));
  peindre(`<div class="lecon">${entete('Ta copie')}<main class="corps"><div class="copie"><b>${note}</b><span>/ 20</span></div>
    <p class="centre">${note >= 15 ? 'Solide. Garde ce rythme.' : note >= 10 ? 'La moyenne est là. Les points à reprendre sont en dessous.' : 'Chaque erreur est notée dans tes révisions, elle reviendra.'}</p>
    <div class="bilan">${themes.map(({ t, c }) => { const n = c.filter(juste).length; return `<div style="--c:${t.couleur}"><span>${esc(t.nom)}</span><div class="ligne"><div class="bar"><i style="width:${n / c.length * 100}%"></i></div><small>${n} / ${c.length}</small></div></div>`; }).join('')}</div>
    ${rates.length ? `<h2>À reprendre</h2>${rates.map(c => `<details class="memo"><summary>${esc(c.item.q[0])}</summary><p class="rouge">Ta réponse : ${[...c.choisis].map(n => esc(c.options[n].t)).join(', ') || 'aucune'}</p><p class="vert">Attendu : ${c.options.filter(o => o.bon).map(o => esc(o.t)).join(', ')}</p><p><small>Leçon : ${esc(c.item.lecon.t)}</small></p></details>`).join('')}` : ''}</main>
    <footer class="pied"><div class="actions"><button class="btn" id="go">Terminer</button></div></footer></div>`);
  son(note >= 10 ? 'quete' : 'indice');
  const suite = () => aller('fin', { xp: note >= 10 ? 40 : 20, titre: note >= 10 ? 'Examen validé' : 'Examen fini', skin: 'cyber', detail: `<p>Note : ${note} / 20</p>`, apres: () => aller('entrainer') });
  clic('#go', suite);
  clic('#quit', suite);
}
