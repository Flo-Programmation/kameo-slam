// Bac à sable : essayer du SQL ou du JavaScript sans consigne.
import { $, $$, app, clic, esc, peindre } from '../noyau/dom.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { ICONES } from '../composants/icones.js';
import { baseLibre } from '../defis/moteur-sql.js';
import { executerLibre } from '../defis/moteur-js.js';
import { brancherEditeur } from '../defis/editeur.js';

const DEPARTS = {
  sql: 'SELECT c.nom, COUNT(co.id) AS commandes\nFROM client c\nLEFT JOIN commande co ON co.client_id = c.id\nGROUP BY c.id;',
  js: 'const panier = [{ nom: "Clavier", prix: 45 }, { nom: "Souris", prix: 20 }]\n\nconsole.log(panier.map(p => p.nom))\nconsole.log("Total", panier.reduce((s, p) => s + p.prix, 0))',
};
const textes = { ...DEPARTS };
let base;

export function bac(mode = 'sql') {
  peindre(`<div class="lecon"><header class="haut"><button class="fermer" id="quit" aria-label="Quitter">${ICONES.croix}</button><b class="grow">Bac à sable</b><div class="bascule">${['sql', 'js'].map(m => `<button data-m="${m}" aria-pressed="${m === mode}">${m === 'sql' ? 'SQL' : 'JavaScript'}</button>`).join('')}</div></header>
    <main class="corps banc"><p class="note">${mode === 'sql' ? 'Tables : client(id, nom, ville) et commande(id, client_id, total, jour). Tes changements restent jusqu\'à la sortie.' : 'console.log affiche dans la sortie. Arrêt automatique après 2 secondes.'}</p>
    <div class="terminal"><label for="code">${mode === 'sql' ? 'SQL, moteur SQLite' : 'JavaScript'}</label><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(textes[mode])}</textarea></div><div id="sortie" role="status"></div></main>
    <footer class="pied"><div class="actions"><button id="neuf">Repartir de zéro</button><button class="btn" id="run">Exécuter</button></div></footer></div>`);
  const zone = $('#code');
  brancherEditeur(zone);
  zone.addEventListener('input', () => { textes[mode] = zone.value; });
  clic('#quit', () => { base?.close(); base = null; aller('entrainer'); });
  $$('[data-m]', app).forEach(b => { b.onclick = () => { son('tap'); bac(b.dataset.m); }; });
  clic('#neuf', () => { son('magie'); base?.close(); base = null; textes[mode] = DEPARTS[mode]; bac(mode); });
  clic('#run', async () => {
    const b = $('#run'), sortie = $('#sortie');
    b.disabled = true;
    son('execute');
    let html;
    try {
      if (mode === 'sql') { base ??= await baseLibre(); html = `<pre>${esc(base.lancer(zone.value))}</pre>`; }
      else { const r = await executerLibre(zone.value); html = `<pre>${esc(r.lignes.join('\n') || 'Aucune sortie.')}</pre>${r.erreur ? `<div class="tip rouge mono">${esc(r.erreur)}</div>` : ''}`; if (r.erreur) son('ko'); }
    } catch (e) { html = `<div class="tip rouge mono">${esc(e.message)}</div>`; son('ko'); }
    if (!sortie.isConnected) return;
    b.disabled = false;
    sortie.innerHTML = html;
  });
}
