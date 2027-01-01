// Point d'entrée : déclare les écrans, ferme l'écran de chargement, affiche le parcours.
import { toast } from './noyau/dom.js';
import { demarrerSynchro, statut, surSynchro } from './noyau/compte.js';
import { etat, utiliserJoker } from './noyau/etat.js';
import { aller, enregistrer } from './noyau/routeur.js';
import { ecouterClavier } from './noyau/clavier.js';
import { veillerAuxTouches } from './noyau/reveil.js';
import { ambiance } from './noyau/sons.js';
import { auPlus, calme } from './noyau/effets.js';
import { animerKameo } from './composants/kameo.js';
import { parcours } from './ecrans/parcours.js';
import { themes } from './ecrans/themes.js';
import { fiche } from './ecrans/fiche.js';
import { entrainer } from './ecrans/entrainer.js';
import { sprint } from './ecrans/sprint.js';
import { examen } from './ecrans/examen.js';
import { bac } from './ecrans/bac.js';
import { quetes } from './ecrans/quetes.js';
import { memo } from './ecrans/memo.js';
import { profil } from './ecrans/profil.js';
import { compte } from './ecrans/compte.js';
import { lecon } from './ecrans/lecon.js';
import { fin } from './ecrans/fin.js';

enregistrer({ parcours: id => parcours(typeof id === 'string' ? id : undefined), themes, fiche, entrainer, sprint, examen, bac: () => bac(), quetes, memo, profil, compte, lecon, fin });
animerKameo();
veillerAuxTouches();
ecouterClavier();
const jokerUtilise = utiliserJoker();
aller('parcours');
// Une progression arrive d'un autre appareil : l'onglet affiché se met à jour, jamais une leçon en cours.
surSynchro(recu => {
  const onglet = document.querySelector('.onglets [aria-current]'), texte = document.getElementById('etatSynchro');
  if (recu && onglet) { const y = scrollY; aller(onglet.dataset.vers); scrollTo(0, y); } else if (texte) texte.textContent = statut().detail;
});
demarrerSynchro();

// Le son attend un premier geste : règle des navigateurs.
addEventListener('pointerdown', () => { if (etat.ambiance) ambiance(true); }, { once: true });

// L'écran de chargement se referme sur l'œil de Kaméo.
(async () => {
  const ecran = document.getElementById('splash');
  if (!ecran) return;
  let deja = false;
  try { deja = sessionStorage.getItem('vu'); sessionStorage.setItem('vu', '1'); } catch { /* stockage bloqué */ }
  const attente = ms => new Promise(ok => { setTimeout(ok, ms); });
  await Promise.all([attente(calme() || deja ? 150 : 1900), Promise.race([document.fonts.ready, attente(2500)])]);
  clearTimeout(window.secours);
  ecran.classList.add('plein');
  if (!calme()) {
    await attente(260);
    const r = ecran.querySelector('.eye').getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    await auPlus(ecran.animate([{ clipPath: `circle(150vmax at ${x}px ${y}px)` }, { clipPath: `circle(46px at ${x}px ${y}px)`, offset: .72 }, { clipPath: `circle(0 at ${x}px ${y}px)` }], { duration: 720, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }), 1200);
  }
  ecran.remove();
  if (jokerUtilise) toast('Un joker a sauvé ta série');
})();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
