// Boîte à outils de chaque leçon SQL.
const JOINTURE = ["JOIN ... ON", "Relie deux tables. Un alias est un nom court donné à la table. Après ON, on écrit la clé étrangère égale à la clé primaire.", `SELECT p.titre, v.date\nFROM vente v\nJOIN produit p ON v.produit_id = p.id`];
const TRI = ["ORDER BY", "Trie le résultat final, du plus petit au plus grand. Avec DESC, du plus grand au plus petit.", `ORDER BY prix DESC`];
const GROUPE = ["GROUP BY", "Fait un groupe par valeur. Grouper sur l'id évite de mélanger deux personnes du même nom.", `SELECT p.titre, SUM(v.montant)\nFROM produit p JOIN vente v ON v.produit_id = p.id\nGROUP BY p.id`];

export default {
  s1: [
    ["Lire (1,n) et (1,1)", "Le 2e chiffre est le maximum. Une commande a 1 client au plus : la clé étrangère va dans commande."],
    ["CREATE TABLE", "Ajoute une table. Entre parenthèses, chaque colonne avec son type. INTEGER est un nombre entier.", `CREATE TABLE salle(\n  id INTEGER PRIMARY KEY,\n  places INTEGER\n);`],
    ["REFERENCES", "Déclare une clé étrangère : la table visée, puis sa colonne entre parenthèses.", `salle_id INTEGER REFERENCES salle(id)`],
    ["PRIMARY KEY sur deux colonnes", "Une clé composée s'écrit à la fin, après les colonnes. Une clé primaire est unique et non nulle.", `CREATE TABLE inscrit(\n  eleve_id INTEGER REFERENCES eleve(id),\n  club_id INTEGER REFERENCES club(id),\n  PRIMARY KEY(eleve_id, club_id)\n);`],
  ],
  s2: [
    ["WHERE avec un texte", "Le texte se met entre apostrophes, avec les mêmes majuscules.", `WHERE ville = 'Le Tampon'`],
    ["LIKE et %", "% remplace n'importe quelle suite de lettres. Placé à la fin, il cherche un début.", `LIKE 'Ho%'   -- Hoarau, Hoareau\nLIKE '%et'   -- finit par et`],
    TRI,
    ["Ordre des mots", "SELECT, FROM, WHERE, ORDER BY. Toujours dans cet ordre."],
  ],
  s3: [
    JOINTURE,
    ["alias.colonne", "Le nom court dit de quelle table vient la colonne.", `v.montant   -- montant de la table vente v`],
    ["LEFT JOIN", "Garde toutes les lignes de gauche, même sans correspondance.", `FROM produit p LEFT JOIN vente v ON v.produit_id = p.id`],
    ["Oublier ON", "La base associe chaque ligne à toutes les autres : toutes les combinaisons sortent. 10 clients et 20 commandes donnent 200 lignes."],
    TRI,
  ],
  s4: [
    ["SUM et COUNT", "SUM additionne une colonne. COUNT(*) compte les lignes. AVG fait la moyenne, MAX garde le plus grand.", `SELECT COUNT(*), AVG(prix) FROM produit`],
    JOINTURE, GROUPE,
    ["L'ordre complet", "SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY.", `SELECT p.titre, MAX(v.montant)\nFROM produit p JOIN vente v ON v.produit_id = p.id\nGROUP BY p.id\nORDER BY p.titre`],
  ],
  s5: [
    ["UPDATE ... SET ... WHERE", "La table, puis la colonne et sa nouvelle valeur, puis les lignes visées.", `UPDATE produit SET prix = 12 WHERE ref = 'A7'`],
    ["INSERT INTO ... VALUES", "Ajoute une ligne. Les valeurs suivent l'ordre des colonnes.", `INSERT INTO produit VALUES(9, 'Lampe', 25)`],
    ["DELETE sans WHERE", "Vide la table : toutes les lignes partent, la table reste."],
  ],
  s6: [
    ["ALTER TABLE ... ADD COLUMN", "La table, puis la nouvelle colonne avec son type.", `ALTER TABLE produit ADD COLUMN couleur TEXT`],
    ["NOT NULL", "La case ne reste jamais vide.", `prix REAL NOT NULL`],
    ["DEFAULT", "La valeur mise si on ne donne rien. Obligatoire avec NOT NULL quand la table a déjà des lignes.", `stock INTEGER NOT NULL DEFAULT 10`],
    ["CHECK et UNIQUE", "CHECK refuse une valeur hors règle. UNIQUE refuse les doublons.", `CHECK(prix > 0)`],
  ],
  s7: [
    ["Les 3 informations", "Le moment (BEFORE ou AFTER), l'événement (INSERT, UPDATE ou DELETE), la table (après ON).", `CREATE TRIGGER alerte\nAFTER UPDATE ON produit`],
    ["BEGIN et END", "Entourent les ordres à exécuter. Chaque ordre finit par un point virgule.", `BEGIN\n  INSERT INTO historique VALUES(NEW.prix);\nEND;`],
    ["NEW et OLD", "NEW.colonne lit la ligne qui arrive : INSERT et UPDATE. OLD.colonne lit la ligne d'avant : UPDATE et DELETE.", `OLD.prix   -- l'ancien prix`],
    ["BEFORE pour refuser", "Le contrôle se fait avant l'écriture : une donnée fausse n'entre jamais."],
  ],
  s8: [
    ["date(jour, '+N days')", "Ajoute des jours à une date, et passe au mois suivant si besoin.", `date('2026-03-30', '+5 days')   -- 2026-04-04`],
    ["DATEDIFF (MySQL)", "Donne l'écart en jours entre deux dates.", `DATEDIFF('2026-05-10', '2026-05-01')   -- 9`],
    ["Trigger AFTER INSERT", "Se lance après chaque ajout. NEW contient la ligne ajoutée.", `CREATE TRIGGER suivi\nAFTER INSERT ON colis\nBEGIN\n  INSERT INTO trace VALUES(NEW.id, NEW.poids);\nEND;`],
    ["AAAA-MM-JJ", "L'année d'abord : trier le texte revient à trier dans le temps, et personne ne confond le jour et le mois."],
  ],
  s9: [
    ["Casser la 1FN", "Une case avec plusieurs valeurs, comme « rouge, bleu »."],
    ["Casser la 2FN", "La clé a deux colonnes, et une colonne dépend d'une seule des deux."],
    ["Casser la 3FN", "Une colonne dépend d'une autre colonne qui n'est pas la clé, comme ville_client."],
    ["Dénormaliser", "Recopier exprès une donnée pour lire plus vite. C'est un choix, pas un oubli."],
  ],
  s10: [
    ["La quantité", "Elle dépend du produit et de la commande ensemble : elle va dans la table de liaison."],
    ["NULL", "L'absence de valeur. Le directeur n'a pas de chef : son chef_id vaut NULL."],
    ["Joindre une table à elle même", "On écrit la table deux fois, avec deux alias. Chaque alias joue un rôle.", `SELECT p.nom, parent.nom\nFROM categorie p\nJOIN categorie parent ON p.parent_id = parent.id`],
    TRI,
  ],
  s11: [
    ["AVG", "Calcule la moyenne d'une colonne.", `SELECT AVG(prix) FROM produit`],
    ["Comparer à une sous requête", "La sous requête se place entre parenthèses, après le signe. Elle renvoie une seule valeur.", `SELECT nom FROM eleve\nWHERE age < (SELECT AVG(age) FROM eleve)`],
    ["IN", "Compare à une liste de valeurs.", `WHERE ville IN ('Le Port', 'Saint Paul')`],
  ],
  s12: [
    ["LEFT JOIN", "Garde toutes les lignes de gauche. Sans correspondance, les colonnes de droite valent NULL.", `FROM produit p LEFT JOIN vente v ON v.produit_id = p.id`],
    ["IS NULL", "Garde les lignes sans correspondance. Le signe = ne marche pas avec NULL.", `WHERE v.id IS NULL   -- produits jamais vendus`],
    ["NOT EXISTS", "Vrai si la sous requête ne trouve rien.", `SELECT p.nom FROM produit p\nWHERE NOT EXISTS\n  (SELECT 1 FROM vente v WHERE v.produit_id = p.id)`],
  ],
  s13: [
    ["COALESCE", "Renvoie la première valeur non nulle de la liste.", `COALESCE(NULL, 'inconnu')   -- inconnu`],
    ["CASE", "Commence par CASE, finit par END. Sans ELSE, le résultat est NULL.", `CASE WHEN stock = 0 THEN 'rupture' ELSE 'dispo' END`],
    ["SUM avec LEFT JOIN", "LEFT JOIN garde aussi les lignes sans correspondance. Leur somme donne NULL, et COALESCE la remplace.", `SELECT p.nom, COALESCE(SUM(v.montant), 0)\nFROM produit p LEFT JOIN vente v ON v.produit_id = p.id\nGROUP BY p.id`],
    TRI,
  ],
  s14: [
    ["UNION", "Deux SELECT complets, avec UNION entre les deux. Même nombre de colonnes.", `SELECT nom FROM eleve\nUNION\nSELECT nom FROM prof`],
    ["ORDER BY à la fin", "Un seul tri, après le dernier SELECT. Il porte sur tout le résultat.", `SELECT nom FROM eleve\nUNION\nSELECT nom FROM prof\nORDER BY nom`],
    ["UNION ALL", "Même chose, en gardant les doublons."],
  ],
  s15: [
    ["RANK() OVER (...)", "Donne un rang à chaque ligne. L'ordre du classement s'écrit dans la parenthèse. DESC met le plus grand en 1.", `SELECT nom, note,\n  RANK() OVER (ORDER BY note DESC) AS place\nFROM eleve`],
    ["AS", "Donne un nom à une colonne calculée. On s'en sert ensuite pour trier.", `SELECT prix * 2 AS double FROM produit ORDER BY double`],
    ["Cumul", "SUM(x) OVER (ORDER BY jour) additionne au fil des lignes.", `-- 10, 5, 20 donne 10, 15, 35`],
  ],
  s16: [
    ["CREATE VIEW ... AS", "Le nom de la vue, puis la requête à enregistrer. AS sert aussi à nommer les colonnes.", `CREATE VIEW stock_bas AS\nSELECT titre AS nom, stock FROM produit WHERE stock < 5`],
    ["COUNT(*)", "Compte les lignes de chaque groupe.", `SELECT ville, COUNT(*) AS nb FROM client GROUP BY ville`],
    JOINTURE, GROUPE,
    ["GRANT SELECT ON", "Donne le droit de lire la vue à un compte.", `GRANT SELECT ON stock_bas TO 'vendeur'@'localhost'`],
  ],
  s17: [
    ["START TRANSACTION", "Ouvre la transaction. Rien n'est définitif avant la fin."],
    ["COMMIT et ROLLBACK", "COMMIT valide tout. ROLLBACK annule tout et revient au départ."],
    ["UPDATE et INSERT INTO", "UPDATE change une ligne, INSERT INTO en ajoute une.", `UPDATE compte SET solde = solde - 50 WHERE id = 1;\nINSERT INTO virement(compte_id, montant) VALUES (1, 50);`],
    ["Les 4 lettres", "Atomicité : tout ou rien. Cohérence : les règles tiennent. Isolation : deux transactions ne se gênent pas. Durabilité : une donnée validée survit à une panne."],
  ],
  s18: [
    ["CREATE INDEX", "Le nom de l'index, puis la table et la colonne entre parenthèses.", `CREATE INDEX idx_produit_ref ON produit(ref)`],
    ["Bons candidats", "Une clé étrangère, une colonne souvent filtrée. Une colonne avec deux valeurs possibles ne gagne rien."],
    ["LIKE '%yet'", "Le début est inconnu : la base lit toutes les lignes, comme chercher un mot du dictionnaire par sa fin."],
    ["Le coût", "Chaque INSERT et chaque UPDATE met aussi l'index à jour."],
  ],
  s19: [
    ["FOR EACH ROW", "Obligatoire en MySQL : le trigger s'exécute pour chaque ligne touchée.", `CREATE TRIGGER age_valide\nBEFORE INSERT ON eleve\nFOR EACH ROW`],
    ["NEW et OLD", "NEW : la ligne qui arrive, pour INSERT et UPDATE. OLD : l'ancienne, pour UPDATE et DELETE.", `NEW.age   -- l'âge demandé`],
    ["SIGNAL SQLSTATE", "Refuse l'opération avec un message. Il se place dans un IF, et le trigger est BEFORE : l'écriture n'a pas encore eu lieu.", `SIGNAL SQLSTATE '45000'`],
  ],
  s20: [
    ["CREATE FUNCTION", "Le nom, puis les paramètres avec leur type. DECIMAL(10,2) : 10 chiffres dont 2 après la virgule.", `CREATE FUNCTION remise(prix DECIMAL(10,2))`],
    ["RETURNS et RETURN", "RETURNS annonce le type renvoyé, en haut. RETURN renvoie la valeur, à la fin.", `RETURNS DECIMAL(10,2)\n...\nRETURN total;`],
    ["DECLARE et SET", "DECLARE prépare une variable avec son type. SET lui donne une valeur.", `DECLARE total DECIMAL(10,2);\nSET total = prix * 0.9;`],
    ["SELECT ou CALL", "Une fonction s'utilise dans un SELECT. Une procédure se lance avec CALL."],
  ],
  s21: [
    ["Ordre après une perte", "Arrêter les écritures, trouver une sauvegarde saine, restaurer sur une base de test, contrôler, remettre en production, rouvrir."],
    ["Pourquoi une base de test", "Si la sauvegarde est abîmée, la base de production n'a pas bougé."],
    ["Un fichier sensible", "L'export contient les mêmes données personnelles : il se protège comme la base."],
  ],
  s22: [
    ["MySQL", "Base relationnelle : données liées et cohérentes, comme des clients et leurs factures."],
    ["Redis", "Garde des valeurs en mémoire. Il sert de cache : une réponse déjà calculée revient tout de suite."],
    ["MongoDB", "Stocke des documents JSON, avec des champs qui varient."],
    ["Neo4j", "Stocke des relations : qui connaît qui."],
    ["Elasticsearch", "Moteur de recherche de texte : il retrouve des mots dans des milliers de pages."],
  ],
};
