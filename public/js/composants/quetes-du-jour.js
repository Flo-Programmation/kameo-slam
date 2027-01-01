// Les 3 quêtes du jour, et le panneau de droite du parcours sur grand écran.
import { esc } from '../noyau/dom.js';
import { statut } from '../noyau/compte.js';
import { cartesDues } from '../noyau/etat.js';
import { quetesDuJour, XP_QUETE } from '../noyau/quetes.js';
import { ICONES } from './icones.js';

export const listeQuetes = () => `<ul class="quetes-liste cascade">${quetesDuJour().map((q, i) => `<li class="${q.fait >= q.but ? 'faite' : ''}" style="--i:${i}">${ICONES[q.icone]}<div class="grow"><b>${esc(q.texte)}</b><div class="ligne"><div class="bar"><i style="width:${q.fait / q.but * 100}%"></i></div><small>${q.fait} / ${q.but}</small></div></div><span class="prix">${q.fait >= q.but ? ICONES.coche : `+${XP_QUETE}`}</span></li>`).join('')}</ul>`;

export function panneau() {
  const n = cartesDues().length, s = statut();
  return `<aside class="panneau" aria-label="Ta journée"><h2>Quêtes du jour</h2>${listeQuetes()}
    <div class="encart"><b>${n ? `${n} carte${n > 1 ? 's' : ''} à revoir` : 'Révisions à jour'}</b><small>${n ? 'Quelques minutes suffisent.' : 'Les questions reviennent juste avant l\'oubli.'}</small>${n ? '<button data-vers="entrainer">Réviser</button>' : ''}</div>
    <div class="encart"><b>${esc(s.titre)}</b><small id="etatSynchro">${esc(s.detail)}</small>${s.connecte ? '' : '<button data-vers="compte">Me connecter</button>'}</div></aside>`;
}
