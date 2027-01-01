// Ordre des thèmes dans le parcours. Chaque thème regroupe ses leçons en unités.
import cyber from './cyber.js';
import sql from './sql.js';
import frontend from './frontend.js';
import php from './php.js';
import java from './java.js';
import kotlin from './kotlin.js';
import support from './support.js';
import cyberPlus from './approfondir/cyber.js';
import sqlPlus from './approfondir/sql.js';
import frontendPlus from './approfondir/frontend.js';
import phpPlus from './approfondir/php.js';
import javaPlus from './approfondir/java.js';
import kotlinPlus from './approfondir/kotlin.js';
import supportPlus from './approfondir/support.js';

// Découpe les leçons de base en unités : [titre, nombre de leçons].
function theme(base, decoupe, suite) {
  let debut = 0;
  const unites = decoupe.map(([titre, n]) => ({ titre, lecons: base.lecons.slice(debut, debut += n) })).concat(suite);
  return { ...base, unites, lecons: unites.flatMap(u => u.lecons) };
}

export const THEMES = [
  theme(cyber, [['Les attaques à connaître', 8], ['Protéger et se relever', 4]], cyberPlus),
  theme(sql, [['Les bases du SQL', 5], ['Structure et automatismes', 3]], sqlPlus),
  theme(frontend, [['Les bases du web', 5]], frontendPlus),
  theme(php, [['Du PHP à l\'API', 5]], phpPlus),
  theme(java, [['Les bases de Java', 4]], javaPlus),
  theme(kotlin, [['Premiers pas', 2]], kotlinPlus),
  theme(support, [['Le métier au quotidien', 5]], supportPlus),
];
export const LECONS = THEMES.flatMap(t => t.lecons.map(lecon => ({ lecon, theme: t })));
