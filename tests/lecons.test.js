// Vérifie chaque leçon : la solution passe, le code de départ échoue, les quiz sont cohérents.
import initSqlJs from 'sql.js/dist/sql-asm.js';
import { LECONS } from '../public/js/donnees/index.js';
import { corrigerRegles } from '../public/js/defis/regles.js';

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
  q.forEach(([, choix, bons], i) => verifier(bons.length && bons.every(b => b < choix.length), `quiz ${i + 1}`));
  if (d.k === 'sql') {
    const attendu = sql(d, d.sol);
    let depart;
    try { depart = sql(d, d.start); } catch { depart = 'erreur'; }
    verifier(attendu !== '[]' && attendu !== depart, 'défi SQL');
  }
  if (d.k === 'js') { verifier(js(d, d.sol), 'solution JS'); verifier(!js(d, d.start), 'départ JS'); }
  if (d.k === 'code') { verifier(corrigerRegles(d, d.sol).gagne, 'solution'); verifier(!corrigerRegles(d, d.start).gagne, 'départ'); }
}
console.log(erreurs.length ? erreurs.join('\n') : `${LECONS.length} leçons OK`);
process.exit(erreurs.length ? 1 : 0);
