// Vérifie chaque leçon : la solution passe, le code de départ échoue, les quiz sont cohérents.
import initSqlJs from 'sql.js/dist/sql-asm.js';
import { LECONS } from '../public/js/donnees/index.js';
import { corrigerRegles } from '../public/js/defis/regles.js';

// trous.js dépend de la page : on relit ici la même règle pour les trous
const TROU = /\[\[((?:\[\]|[^\]])+(?:\[\])?)\]\]/g;
const ids = new Set();
const SQL = await initSqlJs();
const erreurs = [];

function sql(d, code) {
  const db = new SQL.Database();
  db.run(d.setup);
  const r = db.exec(code);
  return JSON.stringify((d.check ? db.exec(d.check) : r).map(x => x.values));
}
const js = (d, code) => d.tests.every(([x, attendu]) => {
  try { return JSON.stringify(new Function(`${code}\nreturn ${x}`)()) === JSON.stringify(attendu); } catch { return false; }
});

for (const { lecon: { id, q, d } } of LECONS) {
  const verifier = (ok, message) => { if (!ok) erreurs.push(`${id} : ${message}`); };
  verifier(!ids.has(id), 'id en double');
  ids.add(id);
  q.forEach(([, choix, bons], i) => verifier(bons.length && bons.every(b => b < choix.length), `quiz ${i + 1}`));
  if (d.k === 'ordre') verifier(d.items.length >= 4 && new Set(d.items).size === d.items.length, 'étapes');
  if (d.k === 'paires') verifier([0, 1].every(c => new Set(d.couples.map(p => p[c])).size === d.couples.length), 'paires en double');
  if (d.k === 'trous') {
    const r = [...d.texte.matchAll(TROU)].map(m => m[1]);
    verifier(r.length >= 3 && !d.texte.replace(TROU, '').includes('[['), 'trous');
    verifier(d.pieges.every(p => !r.includes(p)), 'piège identique à une réponse');
  }
  if (d.k === 'pick') verifier(d.lines.some(l => l[1]) && d.opts[d.good] && d.h.length === 3, 'analyse');
  if (d.k === 'talk') verifier(d.steps.every(s => s.length === 6), 'dialogue');
  if (d.h) verifier(d.h.length === 3, 'il faut 3 indices');
  if (d.k === 'sql') {
    const attendu = sql(d, d.sol);
    let depart;
    try { depart = sql(d, d.start); } catch { depart = 'erreur'; }
    verifier(attendu !== '[]' && attendu !== depart, 'défi SQL');
  }
  if (d.k === 'js') { verifier(js(d, d.sol), 'solution JS'); verifier(!js(d, d.start), 'départ JS'); }
  if (d.k === 'code') { verifier(corrigerRegles(d, d.sol).gagne, 'solution'); verifier(!corrigerRegles(d, d.start).gagne, 'départ'); }
}
// Écritures valables qui ne doivent pas être refusées
const c2 = LECONS.find(x => x.lecon.id === 'c2').lecon.d;
const juste = `$login = $_POST['login'];\n$req = $pdo->prepare("SELECT * FROM user WHERE login = :login");\n$req->execute(['login' => $login]);`;
const variantes = {
  exact: juste, 'flèche du clavier': juste.replaceAll('->', '\u2192'), 'tiret du clavier': juste.replaceAll('->', '\u2013>'),
  'guillemets du clavier': juste.replaceAll("'", '\u2019'), majuscules: juste.replace('prepare', 'Prepare').replace('execute', 'Execute'),
  'ancien code commenté': `${juste}\n# $sql = "SELECT * FROM user WHERE login = '$login'";`,
};
for (const [nom, c] of Object.entries(variantes)) if (!corrigerRegles(c2, c).gagne) erreurs.push(`c2 refuse : ${nom}`);
if (corrigerRegles(c2, c2.start).gagne) erreurs.push('c2 accepte la faille');

console.log(erreurs.length ? erreurs.join('\n') : `${LECONS.length} leçons OK`);
process.exit(erreurs.length ? 1 : 0);
