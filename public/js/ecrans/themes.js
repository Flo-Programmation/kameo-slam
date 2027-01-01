// Liste des thèmes, pour sauter directement dans le parcours.
import { $$, app, esc, peindre } from '../noyau/dom.js';
import { etat, sauver } from '../noyau/etat.js';
import { son } from '../noyau/sons.js';
import { aller } from '../noyau/routeur.js';
import { THEMES } from '../donnees/index.js';
import { decor } from '../composants/decor.js';
import { brancherBarres, pagePrincipale } from '../composants/barres.js';

export function themes() {
  peindre(pagePrincipale('themes', `<h1>Choisis un thème</h1>${THEMES.map((t, i) => {
    const n = t.lecons.filter(l => etat.done[l.id]).length;
    return `<button class="theme" data-t="${i}" style="--c:${t.couleur};--cd:${t.fonce}"><span class="vignette">${decor(t.id, 0)}</span>
      <span class="grow"><span>${esc(t.nom)}</span><span class="ligne"><span class="bar"><i style="width:${n / t.lecons.length * 100}%"></i></span><small>${n} / ${t.lecons.length}</small></span></span></button>`;
  }).join('')}`));
  brancherBarres();
  $$('.theme', app).forEach(b => {
    b.onclick = () => {
      son('tap');
      etat.theme = THEMES[b.dataset.t].id;
      sauver();
      aller('parcours', etat.theme);
    };
  });
}
