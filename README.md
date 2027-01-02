# Kaméo SLAM

Application d'entraînement au BTS SIO option SLAM : cours courts, quiz et défis, avec XP, niveaux et série de jours.

Appli en ligne : https://kameo-slam.vercel.app/

## Lancer et tester

    npm install
    npm start        ouvre ensuite http://localhost:8000
    npm test         vérifie les 244 leçons, la liste hors ligne et les animations

## Contenu

244 leçons, 9 thèmes, 45 unités, 1 070 mots de glossaire. Chaque leçon : cours, quiz, défi, source officielle.

Modes : révision espacée, sprint de 60 secondes, examen blanc sur 20, bac à sable SQL et JavaScript, cartes mémo, quêtes et trophées.

## Organisation

    public/                 tout ce qui est publié par Vercel
      index.html            page et écran de chargement
      sw.js                 mode hors ligne
      css/                  base, composants, parcours, leçon, mascotte
      img/                  icônes, personnages, écrans de démarrage iPhone
      js/
        main.js             point d'entrée
        donnees/            leçons de base, un fichier par thème
          approfondir/      unités avancées
          boites/           boîte à outils de chaque leçon
          cours/            cours enrichi : définition, explication, cas réel, piège, **mots importants**
          presentations.js  but de chaque thème et de chaque unité
          questions.js      une question d'application par leçon
          mots.js           tous les mots du mémo et le jeu des définitions
          outils.js         fabriques de leçons et sources
          glossaire.js      mots du mémo
        ecrans/             un fichier par écran
        defis/              un fichier par type de défi
        composants/         mascotte et ses poses, décors, icônes, barres
        noyau/              sauvegarde, sons, effets, quêtes, navigation
    tests/                  contrôles lancés par npm test
    api/                    fonctions Vercel : auth, progression, secours
    serveur/                connexion à la base, comptes, schéma SQL
    vercel.json             publie public/ et api/

## Comptes et synchronisation

L'app marche sans compte et hors ligne. Avec un compte, la progression part dans Postgres (Neon) :

1. L'appareil enregistre d'abord chez lui, puis envoie après 3 secondes, au retour du réseau ou à la fermeture.
2. Chaque envoi porte un numéro de version. Si un autre appareil a écrit entre temps, le serveur répond 409 avec sa version.
3. `public/js/noyau/fusion.js` réunit les deux, puis l'envoi recommence. Le plus grand total d'XP est gardé.

Comptes : Better Auth, mots de passe hachés, cookie HttpOnly, limite d'essais, code de secours à usage unique.
Variable requise : `DATABASE_URL`, fournie par Vercel. Les tables se préparent à chaque publication (`serveur/schema.sql`).

En local : `DATABASE_URL=postgres://... node serveur/migrer.js`, puis `DATABASE_URL=postgres://... npm run dev`.

## Ajouter une leçon

Dans `public/js/donnees/approfondir/`, ajoute un appel à `lecon` dans une unité, puis lance `npm test` :

    lecon('s23', 'Titre', ['Idée 1', 'Idée 2'], 'exemple de code', 'Réflexe de pro',
      [q('Question', 'bonne | bonne', 'mauvaise | mauvaise')],
      ordre('Consigne', ['étape 1', 'étape 2', 'étape 3', 'étape 4'], 'Explication'), 'mysql')

Ajoute ensuite sa boîte à outils dans `public/js/donnees/boites/`, avec la même clé :

    s23: [
      ['nom', 'explication en une ou deux phrases', `mini exemple, différent de la réponse du défi`],
    ],

Règle : un défi ou un quiz n'utilise rien d'absent du cours. `tests/programme.test.js` bloque chaque fonction, mot clé ou signe sans explication.

Défis possibles : `ordre`, `paires`, `trous`, `pick`, `talk`, `js`, `sql`, `code`.

Un nouveau fichier s'ajoute aussi à la liste de `sw.js` : `npm test` le signale en cas d'oubli.

## Limites

Le JavaScript et le SQL sont exécutés. Le PHP, Java, Kotlin, HTML et CSS sont relus par des règles.
Le SQL tourne sur SQLite : la syntaxe des triggers diffère de MySQL.
