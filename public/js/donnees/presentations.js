// Présentation des thèmes et des unités : à quoi ça sert, et ce que tu sauras faire.
// thème: [introduction, [[présentation de l'unité, [acquis, acquis, acquis]], ...]]
export const PRESENTATIONS = {
  cyber: ["La **cybersécurité** protège les données et les services contre les erreurs et les attaques. C'est un bloc entier de ton BTS, et le sujet de l'épreuve **E6**.", [
    ["Huit attaques courantes, expliquées du côté de la victime puis du développeur. Tu apprends à reconnaître le mécanisme avant de choisir la **défense**.", ["Nommer le critère touché : disponibilité, intégrité, confidentialité, preuve", "Expliquer une injection SQL, un XSS et une CSRF", "Lire un journal et repérer une intrusion"]],
    ["Une attaque réussit toujours un jour. Cette unité prépare la suite : **chiffrer**, **sauvegarder**, **reprendre**, et respecter la loi sur les données.", ["Choisir entre chiffrement symétrique et asymétrique", "Bâtir un plan de sauvegarde 3 2 1", "Citer les règles du RGPD"]],
    ["La sécurité est aussi une affaire de **droit** et de **choix**. On mesure un risque, on prévient les bonnes personnes, on agit dans les délais.", ["Noter un risque en gravité et vraisemblance", "Réagir à une violation de données en 72 heures", "Distinguer pseudonyme et anonymat"]],
    ["Qui entre, et avec quels **droits** ? Du mot de passe à la clé d'accès, tu fais le tour des portes d'une application.", ["Appliquer la règle CNIL des mots de passe", "Mettre en place MFA, SSO et jetons", "Corriger un contrôle d'accès cassé"]],
    ["On passe au code et au serveur : **OWASP**, dépendances, fichiers, secrets, journaux. C'est la liste à relire avant chaque mise en ligne.", ["Défendre un site contre le Top 10 OWASP", "Recevoir un fichier sans danger", "Réagir à un rançongiciel"]],
  ]],
  sql: ["Le **SQL** sert à interroger et à protéger des données. Il tombe à l'écrit, à l'oral, et dans presque tous les projets.", [
    ["De la feuille de papier à la première requête : tu **modélises**, tu **lis**, tu **relies** et tu **comptes**.", ["Passer d'un MCD à des tables", "Écrire SELECT, JOIN et GROUP BY", "Modifier des données sans casse"]],
    ["La base sait se défendre seule. Tu lui donnes des **contraintes**, des **déclencheurs** et de bonnes habitudes sur les dates.", ["Ajouter une contrainte utile", "Écrire un trigger et nommer OLD et NEW", "Calculer un écart entre deux dates"]],
    ["Une base mal pensée coûte des années. Ici, chaque information trouve sa **seule** place.", ["Vérifier 1FN, 2FN et 3FN", "Traduire une association porteuse", "Relier une table à elle-même"]],
    ["Les questions difficiles des sujets : les **absents**, les **classements**, les cas particuliers, et les vues qui protègent.", ["Trouver les lignes sans correspondance", "Classer avec une fonction de fenêtre", "Limiter un accès avec une vue"]],
    ["Le quotidien d'une base en production : tout ou rien, vite, et **récupérable**.", ["Protéger un virement avec une transaction", "Choisir un index et lire EXPLAIN", "Exporter et restaurer une base"]],
  ]],
  web: ["Le **front-end** est la partie visible d'un site. Un client juge ton travail en trois secondes, sur son téléphone.", [
    ["Les trois langages du navigateur : **HTML** pour le sens, **CSS** pour l'apparence, **JavaScript** pour l'action.", ["Écrire une page claire et accessible", "Aligner avec flexbox", "Appeler une API avec fetch"]],
    ["Une interface se plie à chaque écran et à chaque personne. Tu apprends à la rendre **souple**, **lisible** et vivante.", ["Construire une grille adaptable", "Tester un site au clavier", "Animer sans gêner"]],
    ["Le JavaScript des vrais projets : **valider**, **attendre**, **stocker**, **organiser**.", ["Écrire une expression régulière", "Gérer chargement, erreur et vide", "Découper un projet en modules"]],
    ["Un site livré se mesure : trouvé, **rapide**, installable. C'est ce qu'un client paie.", ["Préparer le référencement local", "Améliorer les Core Web Vitals", "Transformer un site en PWA"]],
  ]],
  php: ["**PHP** travaille côté serveur : il reçoit, vérifie, calcule et répond. Avec **Symfony**, c'est le cœur de tes projets de BTS.", [
    ["Le trajet complet d'une demande : du formulaire à la base, puis à l'**API**.", ["Lire une saisie et s'en méfier", "Écrire une requête préparée avec PDO", "Choisir le bon code HTTP"]],
    ["Du code qui marche au code qui **dure** : sessions sûres, dépendances, interfaces, erreurs claires.", ["Sécuriser une connexion", "Injecter une dépendance", "Utiliser enum, readonly et match"]],
    ["Symfony comme en entreprise : chaque outil a son rôle, et la **sécurité** est fournie.", ["Relier des entités avec Doctrine", "Éviter le piège N+1", "Écrire un voter"]],
    ["Ce qui sépare un exercice d'un produit : une API **prévisible**, des **tests**, un environnement identique pour tous.", ["Concevoir une API propre", "Comprendre une erreur CORS", "Tester avec PHPUnit et lancer Docker"]],
  ]],
  java: ["**Java** t'oblige à être précis : types, classes, erreurs. Ce que tu apprends ici se retrouve en PHP, en Kotlin et en C#.", [
    ["Les fondations de l'**objet** : décrire, hériter, ranger, réagir aux erreurs.", ["Écrire une classe et son constructeur", "Expliquer le polymorphisme", "Choisir entre List, Set et Map"]],
    ["Les notions qui font la différence à l'oral : **contrat**, **égalité**, **types**.", ["Choisir interface ou classe abstraite", "Redéfinir equals et hashCode", "Utiliser records et génériques"]],
    ["Java au travail : base de données, dates, tests, **API** et vitesse.", ["Traiter une liste avec un stream", "Écrire un DAO et un test JUnit", "Estimer la complexité d'un code"]],
  ]],
  kt: ["**Kotlin** est le langage d'**Android**. Court et sûr, il reprend Java en supprimant ses pièges.", [
    ["Un premier contact : la **syntaxe**, puis la vie d'un **écran**.", ["Choisir entre val et var", "Écrire une fonction", "Décrire le cycle de vie d'une Activity"]],
    ["Les idées fortes du langage : le **null** maîtrisé, les données **immuables**, les fonctions en paramètre.", ["Traiter une absence sans plantage", "Modéliser un état avec sealed", "Écrire une extension"]],
    ["Une interface moderne se **décrit**. L'état descend, les actions remontent.", ["Gérer l'état dans Compose", "Afficher une longue liste", "Ranger la logique dans un ViewModel"]],
    ["Les dernières briques d'une vraie application : données **hors ligne**, réseau, permissions, **publication**.", ["Garder des données avec Room", "Appeler une API avec Retrofit", "Publier sans perdre sa clé"]],
  ]],
  it: ["Un service informatique se juge aussi à sa **méthode** : répondre, prévoir, expliquer, livrer.", [
    ["Les gestes de chaque jour : **tickets**, inventaire, disponibilité, Git, tests.", ["Fixer une priorité avec impact et urgence", "Calculer un taux de disponibilité", "Travailler avec des branches"]],
    ["Comprendre ce qui relie les machines, et **dépanner** sans deviner.", ["Calculer un réseau et ses adresses", "Lire une règle de pare-feu", "Donner les bons droits sous Linux"]],
    ["Les mots et les règles d'un service bien tenu : **ITIL**, matériel, licences, supervision.", ["Distinguer incident et problème", "Choisir une licence", "Régler une alerte utile"]],
    ["Un projet rate rarement à cause du code. Il rate sur le **besoin**, le **temps** et la communication.", ["Transformer une demande en besoin", "Trouver le chemin critique", "Résoudre un conflit Git"]],
    ["Ton activité et ton examen : vendre **proprement**, transmettre, surveiller son domaine, réussir **E6**.", ["Rédiger un devis solide", "Tenir une veille utile", "Construire une réponse d'examen"]],
  ]],
  cejm: ["La **CEJM** explique pourquoi les entreprises décident ainsi, et ce que la loi leur permet. Coefficient **3**, quatre heures d'écrit.", [
    ["La façon de répondre compte autant que le cours. Commence ici : tout le reste s'appuiera sur ces trois **réflexes**.", ["Gérer les 4 heures", "Dérouler un raisonnement juridique", "Prouver un argument avec l'annexe"]],
    ["L'entreprise ne vit pas seule : **marchés**, **contrats**, attentes. Tu apprends à lire ce qui l'entoure.", ["Analyser un marché et sa concurrence", "Vérifier la validité d'un contrat", "Situer les parties prenantes"]],
    ["Pourquoi l'**État** et l'**Europe** interviennent, et ce que cela change pour une entreprise.", ["Distinguer politique budgétaire et monétaire", "Repérer une entente ou un abus", "Choisir entre brevet, marque et droit d'auteur"]],
    ["Le cœur du programme : **produire**, **diriger**, **répondre** de ses actes, **financer**.", ["Calculer un seuil de rentabilité et un BFR", "Choisir une structure juridique", "Distinguer les responsabilités"]],
    ["Le thème le plus proche de ton métier : **plateformes**, **données**, logiciels, preuve et contrats.", ["Expliquer un modèle économique", "Appliquer le RGPD à un cas", "Lire un contrat de prestation"]],
    ["Le travail change : statuts, contrats, **négociation**, motivation. Ce thème te servira aussi comme salarié.", ["Reconnaître un lien de subordination", "Choisir entre CDI et CDD", "Suivre une procédure de rupture"]],
    ["Où aller, et comment ? Tu réunis tout dans un **diagnostic**, puis tu **recommandes**.", ["Construire un SWOT utile", "Reconnaître une stratégie", "Traiter un cas complet"]],
  ]],
  cge: ["La **CGE** t'apprend à lire, à douter et à convaincre. Thème de ta session : **Le vrai du faux**. Coefficient **2**, trois heures d'écrit.", [
    ["Neuf leçons de **méthode**, dans l'ordre de la copie : lire, répondre, construire, rédiger, relire.", ["Confronter des documents", "Trouver une problématique", "Écrire un paragraphe argumenté"]],
    ["Premier axe du thème : le faux **caché**, celui qui veut nuire ou vendre. Du vocabulaire précis et des cas historiques.", ["Distinguer désinformation et mésinformation", "Analyser une propagande", "Expliquer le rôle des réseaux"]],
    ["Pourquoi des récits sans preuve séduisent tant, et comment en **parler** sans humilier.", ["Séparer complot réel et théorie", "Nommer un biais cognitif", "Réfuter avec un fait précis"]],
    ["L'image a perdu son statut de preuve. Un siècle de **retouches**, puis l'**IA**.", ["Repérer une manipulation d'image", "Expliquer une hallucination", "Réagir à un deepfake"]],
    ["Les gestes des **journalistes** et les textes de **loi**, à utiliser dans ta vie et dans ta copie.", ["Vérifier une information en quatre gestes", "Lire un graphique avec recul", "Citer les lois de 1881 et 2018"]],
    ["Deuxième axe : le faux **annoncé**. Théâtre, roman, cinéma, peinture : nous aimons être trompés.", ["Définir la mimésis", "Défendre la fiction", "Comparer 1984 et The Truman Show"]],
    ["Troisième axe : que vaut une **copie** parfaite ? De la contrefaçon aux mondes virtuels.", ["Distinguer hommage et plagiat", "Expliquer l'aura selon Benjamin", "Utiliser Lascaux IV comme exemple"]],
    ["Dernière ligne droite : tes **références**, puis deux entraînements complets.", ["Préparer six références sûres", "Rédiger une réponse organisée", "Traiter un essai de bout en bout"]],
  ]],
};
