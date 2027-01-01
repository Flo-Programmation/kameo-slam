// S'entraîner : révision espacée, sprint, examen blanc, bac à sable.
import { clic, melange, peindre } from '../noyau/dom.js';
import { cartesDues, etat, numeroJour } from '../noyau/etat.js';
import { rideau } from '../noyau/effets.js';
import { aller } from '../noyau/routeur.js';
import { LECONS } from '../donnees/index.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';
import { kameo } from '../composants/kameo.js';
import { quiz } from './quiz.js';

const PAR_SESSION = 12;
export const QUESTIONS = new Map(LECONS.flatMap(({ lecon, theme }) => lecon.q.map((q, i) => [`${lecon.id}:${i}`, { q, cle: `${lecon.id}:${i}`, skin: theme.id, lecon }])));

// Cartes à revoir pour chacun des 7 prochains jours
function prevision() {
  const auj = numeroJour(), noms = ['D', 'L', 'M', 'M', 'J', 'V', 'S'], n = Array(7).fill(0);
  for (const c of Object.values(etat.cartes)) { const d = Math.max(0, c.j - auj); if (d < 7) n[d]++; }
  const max = Math.max(1, ...n);
  return `<div class="prevision" role="img" aria-label="Cartes à revoir sur 7 jours : ${n.join(', ')}">${n.map((v, i) => `<div class="${i ? '' : 'auj'}"><small>${v || ''}</small><i style="height:${Math.max(4, v / max * 46)}px"></i><span>${i ? noms[(new Date().getDay() + i) % 7] : 'Auj.'}</span></div>`).join('')}</div>`;
}

const carte = (id, pose, skin, titre, texte, info) => `<button class="mode" id="${id}" style="--i:0">${kameo(skin, true, pose)}<span class="grow"><b>${titre}</b><span>${texte}</span>${info ? `<em>${info}</em>` : ''}</span></button>`;

export function entrainer() {
  const dues = cartesDues().filter(c => QUESTIONS.has(c)), n = Math.min(PAR_SESSION, dues.length), total = Object.keys(etat.cartes).length;
  const meilleure = etat.examens.length ? Math.max(...etat.examens.map(e => e.note)) : null;
  peindre(pagePrincipale('entrainer', `<h1>S'entraîner</h1>
    <div class="cote"><div class="revision">${kameo(dues.length ? 'php' : 'sql', true, dues.length ? 'lit' : 'dort')}<div class="grow"><h2>${dues.length ? `${dues.length} carte${dues.length > 1 ? 's' : ''} à revoir` : total ? 'Tout est à jour' : 'Aucune carte pour le moment'}</h2>
      <p>${total ? 'Chaque question revient juste avant l\'oubli : après 1, 3, 7, 16, 35 puis 90 jours.' : 'Termine une leçon : ses questions arriveront ici dès demain.'}</p></div>
      ${total ? prevision() : ''}<button class="btn" id="go" ${dues.length ? '' : 'disabled'}>${dues.length ? `Réviser ${n} carte${n > 1 ? 's' : ''}` : 'Rien à revoir'}</button></div></div><div class="cote">
    ${carte('sprint', 'surf', 'kt', 'Sprint', '60 secondes, un maximum de bonnes réponses.', etat.record ? `Record : ${etat.record}` : '')}
    ${carte('examen', 'loupe', 'cyber', 'Examen blanc', '20 questions, 20 minutes, une note sur 20.', meilleure === null ? '' : `Meilleure note : ${meilleure} / 20`)}
    ${carte('bac', 'code', 'it', 'Bac à sable', 'Un terminal SQL et JavaScript, sans consigne.', '')}</div>`));
  brancherBarres();
  clic('#go', () => quiz({
    liste: melange(dues).slice(0, PAR_SESSION).map(c => QUESTIONS.get(c)), debut: 0, fin: 100, revision: true, quitter: entrainer,
    apres: () => aller('fin', { xp: 10 + n, titre: 'Révision finie', skin: 'php', apres: entrainer }),
  }));
  for (const id of ['sprint', 'examen', 'bac']) clic(`#${id}`, e => rideau(e.currentTarget, { sprint: '#9238C6', examen: '#CF2E4C', bac: '#24709E' }[id], () => aller(id)));
}
