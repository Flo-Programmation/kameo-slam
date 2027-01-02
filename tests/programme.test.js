// Vérifie le lien entre le cours et la suite : rien dans un défi ou un quiz sans explication dans la leçon.
import { LECONS } from '../public/js/donnees/index.js';

const erreurs = [];
const MOTS = /[#@]?[\p{L}_$][\p{L}\p{N}_$]*/gu;
const TROU = /\[\[((?:\[\]|[^\]])+(?:\[\])?)\]\]/g;
// Signes expliqués dans une boîte à outils dès qu'un défi les demande
const SIGNES = ['=>', '->', '??', '?.', '?:', '::', '&&', '||', '**', '...', '===', '!==', '+=', '()'];
const NEUTRES = ['faux', 'vrai', 'fonctionne', 'impossible'];
const sansAccent = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const mots = s => (s.replace(/\b\d[\d_]*/g, ' ').match(MOTS) || []).map(sansAccent);
const sansTextes = s => s.replace(/"[^"\n]*"|'[^'\n]*'|(^|\s)(\/\/|#(?!\[)).*$/gm, ' ');
// Noms choisis par l'auteur de la solution : variables, paramètres et alias SQL
const noms = code => [
  ...code.matchAll(/(?:const|let|var|val|int|double|float|String|bool|boolean|function|fun|class|interface)\s+\$?([\p{L}_]\w*)/gu),
  ...code.matchAll(/\$([a-z]\w*)\s*=/g), ...code.matchAll(/\b([a-z]\w*)\s*=>/g), ...code.matchAll(/\(\(?([a-z]\w*), ?([a-z]\w*)\)? ?=>/g),
  ...code.matchAll(/\b(?:client|commande|employe)\s+(c|co|e)\b/g), ...code.matchAll(/\bAS\s+(\w+)/g),
].flatMap(m => m.slice(1).filter(Boolean)).map(sansAccent);

for (const { lecon: l, theme } of LECONS) {
  if (!l.o?.length || l.o.some(([nom, texte]) => !nom || !texte)) { erreurs.push(`${l.id} : boîte à outils absente ou incomplète`); continue; }
  if (l.k?.length !== 4 || l.q.length < 4) erreurs.push(`${l.id} : cours enrichi ou question d'application absente`);
  const cours = [...l.c, l.x, l.r, ...l.o.flat(), ...(l.k || [])].filter(Boolean).join('\n');
  const d = l.d, trous = d.k === 'trous' ? [...d.texte.matchAll(TROU)].map(m => m[1]) : [];
  const donne = [d.e, d.start, d.setup, d.texte?.replace(TROU, ' '), ...(d.tests || []).flat().map(x => typeof x === 'string' ? x : JSON.stringify(x))].filter(Boolean).join('\n');
  const connus = new Set([...mots(cours), ...mots(donne), ...noms(d.sol || '')].flatMap(m => [m, m.replace(/^[$@#]/, '')]));
  const reponse = trous.join('\n') || sansTextes(d.sol || '');
  const absents = [...new Set(mots(reponse).filter(m => !connus.has(m) && !connus.has(m.replace(/^[$@#]/, ''))))];
  if (absents.length) erreurs.push(`${l.id} : le défi utilise ${absents.join(', ')}, absent du cours`);
  const signes = SIGNES.filter(s => reponse.includes(s) && !cours.includes(s) && !donne.includes(s));
  if (signes.length) erreurs.push(`${l.id} : le défi utilise ${signes.join(' ')}, absent du cours`);

  // Une bonne réponse partage au moins un mot avec le cours (sauf nombres et oui, non)
  const radicaux = new Set(mots(cours).map(m => m.slice(0, 5)));
  // « Faux », « Impossible »... n'apportent aucune notion
  const lie = (texte, aussi = '') => { const m = mots(texte).filter(x => x.length > 3); return !m.length || NEUTRES.includes(sansAccent(texte)) || m.some(x => radicaux.has(x.slice(0, 5)) || mots(aussi).includes(x)); };
  for (const [question, choix, bons] of l.q) for (const i of bons) if (!lie(choix[i], /[(){}>]/.test(choix[i]) ? question : '')) erreurs.push(`${l.id} : quiz « ${question} », réponse « ${choix[i]} » absente du cours`);
  // En CEJM et CGE, une paire relie une notion du cours à une situation nouvelle : un seul côté vient du cours
  for (const [a, b] of d.couples || []) if (theme.texte ? !lie(a) && !lie(b) : !lie(a) || !lie(b)) erreurs.push(`${l.id} : paire « ${a} / ${b} » absente du cours`);
  for (const [, bonne] of d.steps || []) if (!lie(bonne)) erreurs.push(`${l.id} : dialogue « ${bonne} » absent du cours`);
}
console.log(erreurs.length ? erreurs.join('\n') : `${LECONS.length} leçons : défis et quiz couverts par le cours`);
process.exit(erreurs.length ? 1 : 0);
