# Kaméo SLAM

Application d'entraînement au BTS SIO option SLAM : cours courts, quiz et défis, avec XP, niveaux et série de jours.

Appli en ligne : https://kameo-slam.vercel.app/

## Lancer et tester

    npm install
    npm start        ouvre ensuite http://localhost:8000
    npm test         vérifie les 41 leçons et la liste hors ligne

## Organisation

    public/                 tout ce qui est publié par Vercel
      index.html
      sw.js                 mode hors ligne
      manifest.webmanifest  installation sur téléphone
      css/                  base, composants, parcours, leçon, mascotte
      img/                  icônes et personnages
      js/
        main.js             point d'entrée
        donnees/            les leçons, un fichier par thème
        ecrans/             parcours, thèmes, réviser, profil, leçon, quiz, fin
        defis/              éditeur de code, dialogue client, analyse de journaux
        composants/         mascotte, icônes, barres, cadre de leçon
        noyau/              sauvegarde, sons, confettis, navigation
    tests/                  contrôles lancés par npm test
    vercel.json             publie le dossier public

## Ajouter une leçon

Ouvre le fichier du thème dans `public/js/donnees/`, copie une leçon, change son `id`, puis lance `npm test`.

Champs : `t` titre, `c` cours, `x` exemple, `r` réflexe de pro, `q` questions, `d` défi.

Un nouveau fichier doit aussi être ajouté à la liste de `sw.js` : `npm test` le signale en cas d'oubli.

## Limites

Le JavaScript et le SQL sont exécutés. Le PHP, Java, Kotlin, HTML et CSS sont relus par des règles.
Le SQL tourne sur SQLite : la syntaxe des triggers diffère de MySQL.
