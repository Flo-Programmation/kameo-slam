// Ordre des thèmes dans le parcours. Chaque thème regroupe ses leçons en unités.
import cyber from './cyber.js';
import sql from './sql.js';
import frontend from './frontend.js';
import php from './php.js';
import java from './java.js';
import kotlin from './kotlin.js';
import support from './support.js';
import cejm from './cejm.js';
import cge from './cge.js';
import boiteCyber from './boites/cyber.js';
import boiteSql from './boites/sql.js';
import boiteFrontend from './boites/frontend.js';
import boitePhp from './boites/php.js';
import boiteJava from './boites/java.js';
import boiteKotlin from './boites/kotlin.js';
import boiteSupport from './boites/support.js';
import boiteCejm from './boites/cejm.js';
import boiteCge from './boites/cge.js';
import cyberPlus from './approfondir/cyber.js';
import sqlPlus from './approfondir/sql.js';
import frontendPlus from './approfondir/frontend.js';
import phpPlus from './approfondir/php.js';
import javaPlus from './approfondir/java.js';
import kotlinPlus from './approfondir/kotlin.js';
import supportPlus from './approfondir/support.js';
import cejmPlus from './approfondir/cejm.js';
import cgePlus from './approfondir/cge.js';
import coursCyber from './cours/cyber.js';
import coursSql from './cours/sql.js';
import coursFrontend from './cours/frontend.js';
import coursPhp from './cours/php.js';
import coursJava from './cours/java.js';
import coursKotlin from './cours/kotlin.js';
import coursSupport from './cours/support.js';
import coursCejm from './cours/cejm.js';
import coursCge from './cours/cge.js';
import { QUESTIONS_PLUS } from './questions.js';
import { PRESENTATIONS } from './presentations.js';

// Une ponctuation ne part jamais seule à la ligne : espace insécable avant : ; ? ! » et après «.
export const typo = s => typeof s === 'string' ? s.replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : s;
function soigner(l) {
  l.k = l.k?.map(typo);
  l.t = typo(l.t); l.r = typo(l.r); l.c = l.c.map(typo);
  l.o = l.o.map(([nom, texte, exemple]) => [nom, typo(texte), exemple]);
  l.q = l.q.map(([question, choix, bons]) => [typo(question), choix.map(typo), bons]);
  const d = l.d;
  for (const k of ['e', 'why', 'ask', 'end']) if (d[k]) d[k] = typo(d[k]);
  for (const k of ['h', 'opts', 'items']) if (d[k]) d[k] = d[k].map(typo);
  for (const k of ['steps', 'couples']) if (d[k]) d[k] = d[k].map(x => x.map(typo));
}

// Découpe les leçons de base en unités : [titre, nombre de leçons].
// Chaque leçon reçoit sa boîte à outils (lecon.o) : tout ce que le quiz et le défi utilisent,
// et son cours enrichi (lecon.k) : définition, explication, cas réel, piège.
function theme(base, decoupe, suite, boite, cours) {
  let debut = 0;
  const unites = decoupe.map(([titre, n]) => ({ titre, lecons: base.lecons.slice(debut, debut += n) })).concat(suite);
  unites.flatMap(u => u.lecons).forEach(l => { l.o = boite[l.id]; l.k = cours[l.id]; l.q.push(QUESTIONS_PLUS[l.id]); soigner(l); });
  // Présentation du thème (intro) et de chaque unité (but, acquis)
  const [intro, details] = PRESENTATIONS[base.id];
  unites.forEach((u, i) => { [u.but, u.acquis] = [typo(details[i][0]), details[i][1].map(typo)]; });
  return { ...base, intro: typo(intro), unites, lecons: unites.flatMap(u => u.lecons) };
}

export const THEMES = [
  theme(cyber, [['Les attaques à connaître', 8], ['Protéger et se relever', 4]], cyberPlus, boiteCyber, coursCyber),
  theme(sql, [['Les bases du SQL', 5], ['Structure et automatismes', 3]], sqlPlus, boiteSql, coursSql),
  theme(frontend, [['Les bases du web', 5]], frontendPlus, boiteFrontend, coursFrontend),
  theme(php, [['Du PHP à l\'API', 5]], phpPlus, boitePhp, coursPhp),
  theme(java, [['Les bases de Java', 4]], javaPlus, boiteJava, coursJava),
  theme(kotlin, [['Premiers pas', 2]], kotlinPlus, boiteKotlin, coursKotlin),
  theme(support, [['Le métier au quotidien', 5]], supportPlus, boiteSupport, coursSupport),
  theme(cejm, [['La méthode', 3]], cejmPlus, boiteCejm, coursCejm),
  theme(cge, [['Réussir l\'épreuve', 9]], cgePlus, boiteCge, coursCge),
];
export const LECONS = THEMES.flatMap(t => t.lecons.map(lecon => ({ lecon, theme: t })));
