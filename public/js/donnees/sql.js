const base=`CREATE TABLE client(id INTEGER PRIMARY KEY, nom TEXT, ville TEXT);
CREATE TABLE commande(id INTEGER PRIMARY KEY, client_id INTEGER REFERENCES client(id), total REAL, jour TEXT);
INSERT INTO client VALUES(1,'Payet','Saint Denis'),(2,'Hoarau','Saint Pierre'),(3,'Grondin','Saint Denis');
INSERT INTO commande VALUES(1,1,120,'2026-03-02'),(2,1,80,'2026-11-15'),(3,2,45,'2026-12-20');`;
const sql=(e,sol,h,o={})=>Object.assign({k:'sql',e,setup:base,start:'-- écris ta requête ici\n',sol,h},o);

export default {
  id: 'sql',
  nom: 'Bases de données et SQL',
  code: 'SQL',
  couleur: '#6C55E0',
  fonce: '#4C38B0',
  lecons: [
{id:'s1',t:'Modélisation : MCD vers relationnel',c:['Une entité devient une table avec une clé primaire. Une association 1,n place une clé étrangère du côté 1,1.','Une association n,n devient une table avec les deux clés.'],x:'CLIENT (1,n) passe (1,1) COMMANDE\n=> commande(id, ..., #client_id)\n\nETUDIANT (0,n) suit (0,n) COURS\n=> suit(#etudiant_id, #cours_id)',r:'Lis les cardinalités avant d\'écrire les tables.',
q:[['Une commande a un client, un client a des commandes. La clé étrangère va dans',['commande','client','les deux'],[0]],['Une association n,n donne',['Une table de liaison','Une colonne liste','Rien'],[0]],['Une clé primaire est',['Unique','Non nulle','Modifiable en double'],[0,1]]],
d:{k:'sql',e:'Un livre a plusieurs auteurs et un auteur plusieurs livres. Les tables livre et auteur existent. Écris la table ecrit (livre_id, auteur_id) avec sa clé primaire composée et ses 2 clés étrangères.',setup:'CREATE TABLE livre(id INTEGER PRIMARY KEY); CREATE TABLE auteur(id INTEGER PRIMARY KEY);',start:'CREATE TABLE ecrit(\n  \n);',sol:'CREATE TABLE ecrit(livre_id INTEGER REFERENCES livre(id), auteur_id INTEGER REFERENCES auteur(id), PRIMARY KEY(livre_id, auteur_id));',check:"SELECT name, pk>0 FROM pragma_table_info('ecrit') ORDER BY name; SELECT \"table\", \"from\" FROM pragma_foreign_key_list('ecrit') ORDER BY 1",h:['La clé primaire porte sur les deux colonnes.','PRIMARY KEY(a, b) se met en fin de table.','REFERENCES livre(id) déclare une clé étrangère.']}},
{id:'s2',t:'SELECT, WHERE, ORDER BY',c:['SELECT choisit les colonnes, FROM la table, WHERE filtre les lignes, ORDER BY trie.'],x:"SELECT nom FROM client\nWHERE ville = 'Saint Denis'\nORDER BY nom;",r:'Nomme tes colonnes au lieu de mettre *.',
q:[['Quel mot filtre les lignes ?',['WHERE','ORDER BY','FROM'],[0]],["LIKE 'Pa%' trouve",['Les textes qui commencent par Pa','Qui finissent par Pa','Qui valent %'],[0]],['ORDER BY total DESC trie',['Du plus grand au plus petit','Du plus petit au plus grand','Au hasard'],[0]]],
d:sql('Affiche le nom des clients de Saint Denis, triés par nom. Table client(id, nom, ville).',"SELECT nom FROM client WHERE ville='Saint Denis' ORDER BY nom",['Une seule colonne est demandée.','Le texte se met entre apostrophes.','Termine par ORDER BY nom.'])},
{id:'s3',t:'Jointures',c:['Une jointure relie deux tables par leurs clés. INNER JOIN garde les correspondances, LEFT JOIN garde aussi les lignes de gauche sans correspondance.'],x:'SELECT c.nom, co.total\nFROM client c\nJOIN commande co ON co.client_id = c.id;',r:'La condition ON relie clé étrangère et clé primaire.',
q:[['Pour voir aussi les clients sans commande',['LEFT JOIN','INNER JOIN','DELETE'],[0]],['ON sert à',['Dire comment relier les tables','Trier','Grouper'],[0]],['Sans condition de jointure on obtient',['Toutes les combinaisons','Rien','Les doublons supprimés'],[0]]],
d:sql('Affiche le nom du client et le total de chaque commande, triés par total. Tables client(id,nom) et commande(id, client_id, total).','SELECT c.nom, co.total FROM client c JOIN commande co ON co.client_id=c.id ORDER BY co.total',['Deux tables donc un JOIN.','ON co.client_id = c.id','ORDER BY co.total'])},
{id:'s4',t:'GROUP BY et fonctions',c:['COUNT, SUM, AVG, MIN, MAX calculent sur un groupe. GROUP BY forme les groupes, HAVING les filtre.'],x:'SELECT client_id, SUM(total)\nFROM commande\nGROUP BY client_id\nHAVING SUM(total) > 100;',r:'WHERE filtre avant le groupement, HAVING après.',
q:[['Pour filtrer sur SUM(total)',['HAVING','WHERE','ORDER BY'],[0]],['COUNT(*) compte',['Les lignes','Les colonnes','Les tables'],[0]],['Fonctions de calcul',['AVG','MAX','JOIN'],[0,1]]],
d:sql('Affiche le nom de chaque client ayant commandé et son total cumulé, triés par nom.','SELECT c.nom, SUM(co.total) FROM client c JOIN commande co ON co.client_id=c.id GROUP BY c.id ORDER BY c.nom',['Joins les deux tables.','SUM(co.total)','GROUP BY c.id puis ORDER BY c.nom'])},
{id:'s5',t:'INSERT, UPDATE, DELETE',c:['INSERT ajoute, UPDATE modifie, DELETE supprime. Sans WHERE, UPDATE et DELETE touchent toute la table.'],x:"UPDATE client SET ville = 'Le Port' WHERE id = 2;\nDELETE FROM commande WHERE total < 50;",r:'Teste ton WHERE avec un SELECT avant de supprimer.',
q:[['DELETE FROM client sans WHERE',['Vide la table','Supprime la table','Ne fait rien'],[0]],['Quelle commande modifie une ligne ?',['UPDATE','ALTER','INSERT'],[0]],['INSERT INTO t VALUES ajoute',['Une ligne','Une colonne','Une base'],[0]]],
d:sql('Le client Hoarau déménage au Port. Mets à jour sa ville.',"UPDATE client SET ville='Le Port' WHERE nom='Hoarau'",['UPDATE table SET colonne = valeur','Sans WHERE tout le monde déménage.',"WHERE nom = 'Hoarau'"],{check:'SELECT * FROM client ORDER BY id'})},
{id:'s6',t:'Modifier un schéma',c:['ALTER TABLE change la structure. Les contraintes NOT NULL, UNIQUE, CHECK et DEFAULT protègent l\'intégrité.'],x:'ALTER TABLE client ADD COLUMN email TEXT;\n\nCREATE TABLE produit(\n  id INTEGER PRIMARY KEY,\n  prix REAL NOT NULL CHECK(prix > 0)\n);',r:'Une règle dans la base vaut pour toutes les applications.',
q:[['Ajouter une colonne se fait avec',['ALTER TABLE','UPDATE','SELECT'],[0]],['Pour interdire un prix négatif',['CHECK','ORDER BY','COUNT'],[0]],['UNIQUE interdit',['Les doublons','Les textes','Les dates'],[0]]],
d:sql('Ajoute à client une colonne points, entière, non nulle, avec 0 par défaut.','ALTER TABLE client ADD COLUMN points INTEGER NOT NULL DEFAULT 0',['ALTER TABLE client ADD COLUMN ...','Une colonne NOT NULL ajoutée demande un DEFAULT.','points INTEGER NOT NULL DEFAULT 0'],{check:"SELECT name, upper(type), \"notnull\", dflt_value FROM pragma_table_info('client')"})},
{id:'s7',t:'Triggers',c:['Un trigger s\'exécute seul avant (BEFORE) ou après (AFTER) un INSERT, UPDATE ou DELETE.','NEW désigne la nouvelle ligne, OLD l\'ancienne. La syntaxe SQLite utilisée ici diffère de MySQL : MySQL utilise SIGNAL pour refuser.'],x:`CREATE TRIGGER total_positif
BEFORE INSERT ON commande
WHEN NEW.total <= 0
BEGIN
  SELECT RAISE(ABORT, 'total invalide');
END;`,r:'À l\'examen, précise le moment, l\'événement et la table.',
q:[['NEW est disponible pour',['INSERT','UPDATE','DELETE'],[0,1]],['Un trigger BEFORE sert souvent à',['Refuser une donnée','Faire une sauvegarde','Dessiner'],[0]],['Qui lance un trigger ?',['La base, sur un événement','L\'utilisateur à la main','Le CSS'],[0]]],
d:sql('Écris un trigger histo : après une suppression dans commande, ajoute l\'id supprimé dans la table archive(commande_id).','CREATE TRIGGER histo AFTER DELETE ON commande BEGIN INSERT INTO archive VALUES(OLD.id); END;',['Moment : AFTER DELETE ON commande.','La ligne supprimée est dans OLD.','BEGIN INSERT INTO archive VALUES(OLD.id); END;'],{setup:base+'CREATE TABLE archive(commande_id INTEGER);',start:'CREATE TRIGGER histo\n',check:'DELETE FROM commande WHERE id=2; SELECT * FROM archive'})},
{id:'s8',t:'Manipuler les dates',c:['Les sujets testent souvent les dates. En SQLite : date, strftime, julianday. En MySQL : NOW, YEAR, DATEDIFF, DATE_ADD.'],x:"SELECT strftime('%Y', jour) FROM commande;\nSELECT date('2026-12-20', '+30 days');\n-- MySQL\nSELECT DATEDIFF(NOW(), jour) FROM commande;",r:'Stocke les dates au format AAAA-MM-JJ.',
q:[['En MySQL, l\'écart en jours se calcule avec',['DATEDIFF','SUM','CONCAT'],[0]],["date('2026-01-31','+1 day') donne",['2026-02-01','2026-01-32','2025-01-31'],[0]],['Pourquoi AAAA-MM-JJ ?',['Le tri texte suit le temps','Format sans ambiguïté','Il prend 1 octet'],[0,1]]],
d:sql('Un trigger garantie : après un INSERT dans commande, ajoute (id, jour + 30 jours) dans echeance(commande_id, fin).',"CREATE TRIGGER garantie AFTER INSERT ON commande BEGIN INSERT INTO echeance VALUES(NEW.id, date(NEW.jour,'+30 days')); END;",['AFTER INSERT ON commande','date(NEW.jour, ...) calcule la date de fin.',"'+30 days'"],{setup:base+'CREATE TABLE echeance(commande_id INTEGER, fin TEXT);',start:'CREATE TRIGGER garantie\n',check:"INSERT INTO commande VALUES(9,3,10,'2026-12-15'); SELECT * FROM echeance"})}
  ],
};
