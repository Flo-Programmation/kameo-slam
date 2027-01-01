// Point d'entrée : déclare les écrans et affiche le parcours.
import { aller, enregistrer } from './noyau/routeur.js';
import { animerKameo } from './composants/kameo.js';
import { parcours } from './ecrans/parcours.js';
import { themes } from './ecrans/themes.js';
import { fiche } from './ecrans/fiche.js';
import { reviser } from './ecrans/reviser.js';
import { profil } from './ecrans/profil.js';
import { lecon } from './ecrans/lecon.js';
import { fin } from './ecrans/fin.js';

enregistrer({ parcours: id => parcours(id), themes, fiche, reviser, profil, lecon, fin });
animerKameo();
aller('parcours');

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
