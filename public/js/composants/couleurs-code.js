// Coloration légère du code affiché dans les cours. En « texte » (CEJM, CGE), pas de couleurs.
import { esc } from '../noyau/dom.js';

const MOTIF = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|<!--[\s\S]*?-->|(?:^|\s)--\s[^\n]*|(?:^|\n)\s*#\s[^\n]*|[ \t]{2,}#\s[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)|\b(SELECT|FROM|WHERE|JOIN|LEFT|ON|GROUP|ORDER|BY|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|VIEW|TRIGGER|INDEX|GRANT|REVOKE|AND|OR|NOT|NULL|AS|CASE|WHEN|THEN|ELSE|END|IF|function|return|const|let|var|val|fun|class|interface|enum|record|new|if|else|for|while|try|catch|finally|throw|async|await|import|export|from|public|private|protected|static|final|abstract|extends|implements|void|int|double|boolean|String|use|namespace|match|switch|readonly|suspend|data|sealed|object|override|true|false|null)\b|(\$\w+|@\w+|#\[[^\]]*\])|\b(\d+(?:[.,]\d+)?)\b/g;
const CLASSES = ['', 'c-com', 'c-txt', 'c-mot', 'c-var', 'c-nb'];

export function colorer(code, texte) {
  if (texte) return esc(code);
  let fin = 0, html = '';
  for (const m of code.matchAll(MOTIF)) {
    const i = m.slice(1).findIndex(x => x !== undefined) + 1;
    html += esc(code.slice(fin, m.index)) + `<span class="${CLASSES[i]}${i === 1 && m[0].length < 34 && !m[0].includes('\n') ? ' bloque' : ''}">${esc(m[0])}</span>`;
    fin = m.index + m[0].length;
  }
  return (html + esc(code.slice(fin))).replace(/-&gt;|=&gt;/g, '<span class="bloque">$&</span>');
}
