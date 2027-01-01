// Hors ligne : réseau d'abord, copie locale en secours.
// Change VERSION quand la liste des fichiers change.
const VERSION = 'kameo-v12';
const FICHIERS = [
  './',
  'css/base.css',
  'css/composants.css',
  'css/kameo.css',
  'css/lecon.css',
  'css/ordinateur.css',
  'css/parcours.css',
  'img/icones/icon-192.png',
  'img/icones/icon.svg',
  'img/personnages/hoarau.svg',
  'img/personnages/payet-inquiete.svg',
  'img/personnages/payet.svg',
  'img/personnages/sarah.svg',
  'index.html',
  'js/composants/aide.js',
  'js/composants/barres.js',
  'js/composants/cadre.js',
  'js/composants/couleurs-code.js',
  'js/composants/decor.js',
  'js/composants/icones.js',
  'js/composants/kameo.js',
  'js/composants/quetes-du-jour.js',
  'js/defis/commun.js',
  'js/defis/dialogue.js',
  'js/defis/editeur.js',
  'js/defis/index.js',
  'js/defis/journaux.js',
  'js/defis/moteur-js.js',
  'js/defis/moteur-sql.js',
  'js/defis/ordre.js',
  'js/defis/paires.js',
  'js/defis/regles.js',
  'js/defis/trous.js',
  'js/donnees/approfondir/cejm.js',
  'js/donnees/approfondir/cge.js',
  'js/donnees/approfondir/cyber.js',
  'js/donnees/approfondir/frontend.js',
  'js/donnees/approfondir/java.js',
  'js/donnees/approfondir/kotlin.js',
  'js/donnees/approfondir/php.js',
  'js/donnees/approfondir/sql.js',
  'js/donnees/approfondir/support.js',
  'js/donnees/boites/bases.js',
  'js/donnees/boites/cejm.js',
  'js/donnees/boites/cge.js',
  'js/donnees/boites/cyber.js',
  'js/donnees/boites/frontend.js',
  'js/donnees/boites/java.js',
  'js/donnees/boites/kotlin.js',
  'js/donnees/boites/php.js',
  'js/donnees/boites/sql.js',
  'js/donnees/boites/support.js',
  'js/donnees/cejm.js',
  'js/donnees/cge.js',
  'js/donnees/cyber.js',
  'js/donnees/frontend.js',
  'js/donnees/glossaire.js',
  'js/donnees/index.js',
  'js/donnees/java.js',
  'js/donnees/kotlin.js',
  'js/donnees/outils.js',
  'js/donnees/php.js',
  'js/donnees/sql.js',
  'js/donnees/support.js',
  'js/ecrans/bac.js',
  'js/ecrans/coffre.js',
  'js/ecrans/compte.js',
  'js/ecrans/entrainer.js',
  'js/ecrans/examen.js',
  'js/ecrans/fiche.js',
  'js/ecrans/fin.js',
  'js/ecrans/lecon.js',
  'js/ecrans/memo.js',
  'js/ecrans/parcours.js',
  'js/ecrans/profil.js',
  'js/ecrans/quetes.js',
  'js/ecrans/quiz.js',
  'js/ecrans/sprint.js',
  'js/ecrans/themes.js',
  'js/main.js',
  'js/noyau/clavier.js',
  'js/noyau/compte.js',
  'js/noyau/dom.js',
  'js/noyau/effets.js',
  'js/noyau/etat.js',
  'js/noyau/fusion.js',
  'js/noyau/quetes.js',
  'js/noyau/reveil.js',
  'js/noyau/routeur.js',
  'js/noyau/sons.js',
  'manifest.webmanifest',
  'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)));
});

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(noms => Promise.all(noms.filter(n => n !== VERSION).map(n => caches.delete(n)))),
));

self.addEventListener('fetch', e => {
  // Les comptes passent toujours par le réseau : rien de personnel dans la copie locale.
  if (e.request.method !== 'GET' || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => {
    const copie = r.clone();
    caches.open(VERSION).then(c => c.put(e.request, copie)).catch(() => {});
    return r;
  }).catch(() => caches.match(e.request)));
});
