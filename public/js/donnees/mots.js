// Tous les mots du mémo : le glossaire, puis la boîte à outils de chaque leçon, sans doublon.
import { LECONS, typo } from './index.js';
import { GLOSSAIRE } from './glossaire.js';

const cle = mot => mot.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const vus = new Set(GLOSSAIRE.map(([mot]) => cle(mot)));
// [mot, définition, thème, titre de la leçon]
export const MOTS = GLOSSAIRE.map(([mot, sens, t]) => [mot, typo(sens), t, '']);
for (const { lecon, theme } of LECONS) for (const [nom, sens] of lecon.o) {
  if (nom.length > 34 || vus.has(cle(nom))) continue;
  vus.add(cle(nom));
  MOTS.push([nom, sens, theme.id, lecon.t]);
}
// Les mots d'abord, les signes comme ?? ou => à la fin
const signe = mot => !/^\p{L}/u.test(mot);
MOTS.sort((a, b) => signe(a[0]) - signe(b[0]) || cle(a[0]).localeCompare(cle(b[0]), 'fr'));

// Jeu des définitions : le mot principal est caché, trois autres mots du thème servent de pièges.
const GRAS = /\*\*(.+?)\*\*/;
const fiches = LECONS.filter(({ lecon }) => GRAS.test(lecon.k?.[0])).map(({ lecon, theme }) => ({ lecon, theme, mot: lecon.k[0].match(GRAS)[1] }));
export function questionsDefinition(choisies, melange) {
  return choisies.map(f => {
    const phrase = f.lecon.k[0].split(GRAS).join(''), 
      // L'article trahirait le genre du mot : il est caché aussi
      cache = phrase.replaceAll(f.mot, '_____').replace(/^(?:L'|Les? |La |Une? )_____/, '_____');
    const pieges = melange(fiches.filter(x => x.theme === f.theme && cle(x.mot) !== cle(f.mot) && !cle(phrase).includes(cle(x.mot))));
    const noms = [...new Map(pieges.map(x => [cle(x.mot), x.mot])).values()].slice(0, 3);
    return { q: [cache, [f.mot, ...noms], [0]], cle: `def:${f.lecon.id}`, titre: 'Retrouve le mot manquant', skin: f.theme.id, lecon: f.lecon };
  });
}
export { fiches as FICHES };
