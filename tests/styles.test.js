// Deux animations du même nom se remplacent sans prévenir : on l'interdit.
import { readdirSync, readFileSync } from 'node:fs';

const dossier = new URL('../public/css/', import.meta.url);
const noms = readdirSync(dossier).flatMap(f => [...readFileSync(new URL(f, dossier), 'utf8').matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1]));
const doubles = noms.filter((n, i) => noms.indexOf(n) !== i);
// Les animations de la mascotte restent dans la mascotte.
const fuites = readFileSync(new URL('kameo.css', dossier), 'utf8').split('@keyframes')[0].match(/(^|\} )\.(?!kameo|kbox|pose-)[\w-]+/gm) || [];
console.log(doubles.length || fuites.length ? `À renommer : ${[...doubles, ...fuites].join(', ')}` : `${noms.length} animations OK`);
process.exit(doubles.length || fuites.length ? 1 : 0);
