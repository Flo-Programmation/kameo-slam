// Terminal de code : énoncé, éditeur, indices qui coûtent de l'XP.
import { $, $$, app, clic, esc, peindre } from '../noyau/dom.js';
import { etat, sauver } from '../noyau/etat.js';
import { son, vibrer } from '../noyau/sons.js';
import { confettis } from '../noyau/effets.js';
import { ICONES } from '../composants/icones.js';
import { humeur } from '../composants/kameo.js';
import { brancherRappel, mission, rappel } from '../composants/aide.js';
import { boutonContinuer, cadre, effacerVerdict, verdict, volets } from '../composants/cadre.js';
import { apercuSQL, corrigerSQL } from './moteur-sql.js';
import { corrigerJS } from './moteur-js.js';
import { corrigerRegles, nettoyer, points } from './regles.js';

const TOUCHES = ['{', '}', '(', ')', ';', "'", '"', '$', '=', '->', '<', '>', '[', ']'];

async function corriger(d, code) {
  if (d.k === 'sql') {
    const r = await corrigerSQL(d, code);
    return { gagne: r.gagne, sortie: `<pre>${esc(r.sortie)}</pre>`, message: r.gagne ? '<b>Résultat conforme.</b>' : '<b>Le résultat diffère.</b> Relis l\'énoncé.' };
  }
  if (d.k === 'js') {
    const r = await corrigerJS(d, code);
    return { gagne: r.gagne, sortie: `<div class="tests mono">${r.lignes.map(l => `<div class="${l.ok ? 'vert' : 'rouge'}">${l.ok ? 'Réussi' : 'Raté'} : ${esc(l.texte)}</div>`).join('')}</div>`, message: r.gagne ? '<b>Tous les tests passent.</b>' : `<b>${r.lignes.filter(l => !l.ok).length} test${r.lignes.filter(l => !l.ok).length > 1 ? 's' : ''} sur ${r.lignes.length} à corriger.</b> Regarde la sortie au dessus.` };
  }
  const r = corrigerRegles(d, code), n = r.manques.length;
  return { gagne: r.gagne, sortie: r.gagne ? `<p>Une solution possible :</p><pre>${esc(d.sol)}</pre>` : '', message: r.gagne ? '<b>Tout y est.</b>' : `<b>Il reste ${n} point${n > 1 ? 's' : ''}.</b> ${esc(r.manques[0])}.` };
}

// Confort de frappe : tabulation, retour à la ligne aligné, son des touches
export function brancherEditeur(zone) {
  // Remet les signes du code à la place de ceux du clavier, dans le contenu comme pendant la frappe.
  zone.addEventListener('input', e => {
    if (e.isComposing) return;
    const propre = nettoyer(zone.value);
    if (propre === zone.value) return;
    const avant = nettoyer(zone.value.slice(0, zone.selectionStart)).length;
    zone.value = propre;
    zone.setSelectionRange(avant, avant);
  });
  zone.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); zone.setRangeText('  ', zone.selectionStart, zone.selectionEnd, 'end'); }
    if (e.key === 'Escape') zone.blur();
    if (e.key === 'Enter') {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); return $('#run')?.click(); }
      const ligne = zone.value.slice(0, zone.selectionStart).split('\n').pop(), retrait = ligne.match(/^\s*/)[0] + (/[{([]\s*$/.test(ligne) ? '  ' : '');
      if (retrait) { e.preventDefault(); zone.setRangeText(`\n${retrait}`, zone.selectionStart, zone.selectionEnd, 'end'); }
    }
    son('frappe');
  });
}

const grille = (colonnes, lignes) => `<div class="defile"><table><thead><tr>${colonnes.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => `<tr>${l.map(v => `<td>${v === null ? 'NULL' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

async function montrerTables(d) {
  const zone = $('#apercu');
  let html;
  try {
    const { tables, attendu } = await apercuSQL(d);
    html = `<h2>Tables disponibles</h2>${tables.map(t => `<p class="nom-table">${esc(t.nom)}</p>${grille(t.colonnes, t.lignes)}`).join('') || '<p class="note">Aucune pour le moment.</p>'}
      ${attendu ? `<h2>Résultat attendu</h2>${grille(attendu.colonnes, attendu.lignes)}` : '<p class="note">Ta commande change la base. Le contrôle se fait après Exécuter.</p>'}`;
  } catch (e) { html = `<p class="note">${esc(e.message)}</p>`; }
  if (zone.isConnected) zone.innerHTML = html;
}

// Coche les points au fil de la frappe
function suivrePoints(d, zone) {
  let avant = null;
  const dessiner = () => {
    const { aFaire, aRetirer } = points(d, zone.value), n = aFaire.filter(p => p.ok).length;
    $('#compte').textContent = `${n} / ${aFaire.length}`;
    $('#liste').innerHTML = aFaire.map(p => `<li class="${p.ok ? 'ok' : ''}"><i>${p.ok ? ICONES.coche : ''}</i><span>${esc(p.texte)}<span class="invisible">${p.ok ? ', fait' : ', à faire'}</span></span></li>`).join('')
      + aRetirer.map(t => `<li class="stop"><i>${ICONES.croix}</i><span>À corriger : ${esc(t)}</span></li>`).join('');
    if (avant !== null && n > avant) son('choix', n);
    avant = n;
  };
  zone.addEventListener('input', dessiner);
  $$('[data-k]', app).forEach(b => b.addEventListener('click', dessiner));
  dessiner();
}

export function editeur(theme, d, { lecon, quitter, reussi }) {
  let indices = 0, solution = false;
  const gain = () => solution ? 0 : 50 - indices * 10;
  const langage = { sql: 'SQL', js: 'JavaScript' }[d.k] || d.lang;
  peindre(cadre({
    avance: 75, info: '<span class="gain" id="gain">50 XP</span>',
    corps: volets(`<h1>Défi ${esc(langage)}</h1>${mission(theme, d, 'code')}${rappel(theme, lecon)}
      ${d.k === 'js' ? `<div class="attendu"><h2>Ta fonction doit donner</h2><div class="tests mono">${d.tests.map(([x, v]) => `<div>${esc(x)} → ${esc(JSON.stringify(v))}</div>`).join('')}</div></div>` : ''}
      ${d.k === 'sql' ? '<div class="attendu" id="apercu"><p class="note">Chargement des tables...</p></div>' : ''}
      ${d.k === 'code' ? '<div class="attendu"><h2>À écrire dans ton code <span id="compte"></span></h2><ul class="liste" id="liste"></ul></div>' : ''}`, `<div class="terminal"><label for="code">${esc(langage)}</label><textarea id="code" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off">${esc(etat.brouillon?.id === lecon.id && etat.brouillon.enonce?.replaceAll('\u00a0', ' ') === d.e.replaceAll('\u00a0', ' ') ? etat.brouillon.code : d.start)}</textarea>
      <div class="touches">${TOUCHES.map(k => `<button data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
      ${d.k === 'code' ? '<p class="note">Ici le code est relu par des règles, il n\'est pas exécuté.</p>' : ''}
      <div id="sortie"></div><div id="indices"></div>`),
    pied: `<button id="hint">Indice, −10 XP</button><button class="btn" id="run">${d.k === 'code' ? 'Vérifier' : 'Exécuter'}</button>`,
  }));
  clic('#quit', quitter);
  const zone = $('#code');
  $$('[data-k]', app).forEach(b => { b.onclick = () => { zone.setRangeText(b.dataset.k, zone.selectionStart, zone.selectionEnd, 'end'); zone.focus(); son('frappe'); }; });
  brancherEditeur(zone);
  zone.addEventListener('input', () => { effacerVerdict(); etat.brouillon = { id: lecon.id, enonce: d.e, code: zone.value }; sauver(); });
  brancherRappel();
  if (d.k === 'sql') montrerTables(d);
  if (d.k === 'code') suivrePoints(d, zone);

  clic('#hint', () => {
    son('indice');
    const bouton = $('#hint');
    if (indices < 3) {
      $('#indices').insertAdjacentHTML('beforeend', `<div class="tip pop">${esc(d.h[indices++])}</div>`);
      if (indices === 3) bouton.textContent = 'Solution, 0 XP';
    } else {
      solution = true;
      $('#indices').insertAdjacentHTML('beforeend', `<pre class="pop">${esc(d.sol)}</pre>`);
      bouton.disabled = true;
    }
    $('#gain').textContent = `${gain()} XP`;
    $('#indices').lastElementChild.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  clic('#run', async () => {
    const bouton = $('#run'), sortie = $('#sortie');
    bouton.disabled = true;
    son('execute');
    let r;
    try { r = await corriger(d, zone.value); } catch (e) { r = { gagne: false, sortie: '', message: `<b>Erreur :</b> <span class="mono">${esc(e.message)}</span>` }; }
    if (!sortie.isConnected) return;
    bouton.disabled = false;
    sortie.innerHTML = r.sortie;
    verdict(r.gagne, r.message);
    if (r.sortie) sortie.scrollIntoView({ block: 'center', behavior: 'smooth' });
    son(r.gagne ? 'ok' : 'ko', 3);
    vibrer(r.gagne ? 30 : [60, 40, 60]);
    humeur(r.gagne ? 'happy' : 'sad');
    if (r.gagne) { confettis(40); zone.readOnly = true; delete etat.brouillon; sauver(); boutonContinuer(() => reussi(gain())); }
  });
}
