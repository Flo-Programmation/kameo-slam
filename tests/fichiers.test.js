// Vérifie que chaque fichier du site est dans la liste hors ligne de sw.js, et inversement.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const racine = new URL('../public/', import.meta.url);
const tous = (d = '') => readdirSync(new URL(d, racine)).flatMap(f => statSync(new URL(d + f, racine)).isDirectory() ? tous(`${d}${f}/`) : [d + f]);
const liste = [...readFileSync(new URL('sw.js', racine), 'utf8').matchAll(/^ {2}'([^':]+)',$/gm)].map(m => m[1]).filter(f => f !== './');
const IGNORES = ['sw.js', 'img/icones/icon-512.png', 'img/icones/icon-maskable-512.png'];
const erreurs = [
  ...tous().filter(f => !liste.includes(f) && !IGNORES.includes(f) && !f.startsWith('img/demarrage/')).map(f => `absent de sw.js : ${f}`),
  ...liste.filter(f => !existsSync(new URL(f, racine))).map(f => `introuvable : ${f}`),
];
console.log(erreurs.length ? erreurs.join('\n') : `${liste.length} fichiers hors ligne OK`);
process.exit(erreurs.length ? 1 : 0);
